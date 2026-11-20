"use server";

import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { logTransition } from "@/lib/transition-logger";

// Looks up the local User row by clerkId, creating it on first sight.
// Plans and subscriptions live in Clerk, not here.
export async function checkUser() {
  logTransition("AUTH_VERIFICATION_STARTED");
  const clerkUser = await currentUser();
  if (!clerkUser) {
    logTransition("AUTH_VERIFICATION_FAILED_NO_SESSION");
    return null;
  }

  const existing = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  });

  if (existing) {
    logTransition("AUTH_VERIFICATION_COMPLETED", { userId: existing.id, isNew: false });
    return existing;
  }

  const email = clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) return null;

  const created = await prisma.user.create({
    data: {
      clerkId: clerkUser.id,
      email,
      name: `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim() || null,
      imageUrl: clerkUser.imageUrl,
    },
  });
  logTransition("AUTH_VERIFICATION_COMPLETED", { userId: created.id, isNew: true });
  return created;
}
