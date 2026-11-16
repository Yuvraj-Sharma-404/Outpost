import { clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { FREE_MONTHLY_PROMPTS } from "@/lib/plan-limits";

// Paid prompt allowances come from Clerk plan features (checked in order), per member for team plans.
const PROMPT_FEATURES = [
  { feature: "agent_prompts_2000", perMember: 2000 },
  { feature: "agent_prompts_500", perMember: 500 },
];

// Everything is scoped to an "owner": a Clerk org id for org workspaces, or a Clerk user id for
// personal ones. Clerk prefixes its ids, so they can't collide.
export const workspaceOwnerSelect = { clerkOrgId: true, creator: { select: { clerkId: true } } } as const;

export function workspaceOwnerId(workspace: { clerkOrgId: string | null; creator: { clerkId: string } }) {
  return workspace.clerkOrgId ?? workspace.creator.clerkId;
}

export async function getWorkspaceOwnerId(workspaceId: string) {
  const workspace = await prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId }, select: workspaceOwnerSelect });
  return workspaceOwnerId(workspace);
}

// The owner's plan features, looked up from Clerk on the server. This works for any owner, not
// just the org selected in the viewer's switcher, and even for signed-out viewers (shared links).
export async function getEntitlements(ownerId: string) {
  const clerk = await clerkClient();
  const isOrg = ownerId.startsWith("org_");
  const features = new Set<string>();
  let hasActivePaidPlan = false;

  try {
    const subscription = isOrg
      ? await clerk.billing.getOrganizationBillingSubscription(ownerId)
      : await clerk.billing.getUserBillingSubscription(ownerId);
    for (const item of subscription.subscriptionItems) {
      // past_due keeps access while Clerk retries the payment.
      if (item.status === "active" || item.status === "past_due") {
        if (!item.plan?.isDefault) hasActivePaidPlan = true;
        item.plan?.features.forEach((feature) => features.add(feature.slug));
      }
    }
  } catch {
    // No subscription (or Clerk unreachable): treat as the free plan.
  }

  const promptFeature = PROMPT_FEATURES.find(({ feature }) => features.has(feature));
  const isPaid = !!promptFeature || hasActivePaidPlan;

  let promptLimit = FREE_MONTHLY_PROMPTS;
  if (isPaid) {
    const members = isOrg
      ? ((await clerk.organizations.getOrganization({ organizationId: ownerId, includeMembersCount: true }))
          .membersCount ?? 1)
      : 1;
    // Use the matched feature's allowance, or fall back to the smallest paid tier when the plan's
    // feature slugs haven't been configured in Clerk yet.
    const perMember = promptFeature?.perMember ?? PROMPT_FEATURES[PROMPT_FEATURES.length - 1].perMember;
    promptLimit = perMember * members;
  }

  return {
    isPaid,
    promptLimit,
    unlimitedWorkspaces: isPaid || features.has("unlimited_workspaces"),
    publicSharing: isPaid || features.has("public_sharing"),
    pdfExport: isPaid || features.has("pdf_export"),
  };
}

function startOfMonthUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

// This month's prompts against the owner's allowance.
export async function getPromptUsage(ownerId: string) {
  const [{ promptLimit, isPaid }, used] = await Promise.all([
    getEntitlements(ownerId),
    prisma.agentPrompt.count({ where: { ownerId, createdAt: { gte: startOfMonthUtc() } } }),
  ]);
  return { used, limit: promptLimit, isPaid };
}

export async function recordPrompt(ownerId: string, userId: string, workspaceId: string) {
  await prisma.agentPrompt.create({ data: { ownerId, userId, workspaceId } });
}
