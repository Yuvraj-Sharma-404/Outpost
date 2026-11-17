"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { createWorkspace } from "@/actions/workspace";
import { useFetch } from "@/hooks/use-fetch";
import { Button } from "@/components/ui/button";
import { MicButton } from "@/components/MicButton";
import { useUpgradeDialog } from "@/components/UpgradeDialog";
import { UPGRADE_REASONS } from "@/lib/plan-limits";
import { submitOnEnter } from "@/lib/utils";
import TextType from "@/components/TextType/TextType";
import { useTransitionRouter } from "@/components/PageTransition";

const MAX_NAME_LENGTH = 48;
const MIN_TEXTAREA_HEIGHT = 56; // 3.5rem (min-h-14)
const MAX_TEXTAREA_HEIGHT = 240; // 15rem (max-h-60)

const EXAMPLE_PROMPTS = [
  "Design a blog database and document each table",
  "Map out a user onboarding flow",
  "Plan the architecture for a chat app",
];

// "design a blog schema: users, posts..." -> "Design a blog schema: users, posts", cut on a word.
function nameFromPrompt(prompt: string) {
  const firstLine = prompt.trim().split("\n")[0];
  const name =
    firstLine.length <= MAX_NAME_LENGTH
      ? firstLine
      : firstLine.slice(0, MAX_NAME_LENGTH).replace(/\s+\S*$/, "");
  const clean = name.replace(/[\s.,:;!?-]+$/, "");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

// Creates a workspace from the prompt and opens it; the workspace's agent sends the prompt
// as its first message (see AgentToggleButton).
export function DashboardPrompt() {
  const [prompt, setPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const router = useTransitionRouter();
  const { fn: createWorkspaceFn, loading } = useFetch(createWorkspace);
  const openUpgrade = useUpgradeDialog();
  const busy = loading ?? false;

  // Smooth auto-resize: adjusts height smoothly without sudden snapping
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.max(
      MIN_TEXTAREA_HEIGHT,
      Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT),
    );
    el.style.height = `${nextHeight}px`;
  }, [prompt]);

  // Clean up typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  const handlePromptChange = (val: string) => {
    setPrompt(val);
    setIsTyping(true);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => setIsTyping(false), 380);
  };

  const handleSubmit = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || busy) return;
    const result = await createWorkspaceFn(nameFromPrompt(trimmed), trimmed);
    if (!result) return;
    if ("limit" in result) return openUpgrade(UPGRADE_REASONS[result.limit]);
    router.push(
      `/workspace/${result.workspace.id}?prompt=${encodeURIComponent(trimmed)}`,
    );
  };

  return (
    <section className="topo-bg mx-auto mb-14 w-full max-w-4xl px-6 py-10 text-center">
      <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
        What are we planning today?
      </h2>
      <p className="mt-2 text-muted-foreground">
        Describe it, and the agent drafts the doc and the canvas for you.
      </p>

      {/* Input container with reactive typing energy glow */}
      <div
        className={`mx-auto mt-7 max-w-3xl rounded-3xl border bg-card/80 p-3 text-left shadow-2xl backdrop-blur transition-all duration-300 ease-out ${
          isTyping
            ? "border-primary/70 ring-4 ring-primary/20 shadow-primary/10"
            : "border-white/12 shadow-black/40 focus-within:border-primary/45 focus-within:ring-4 focus-within:ring-primary/10"
        }`}
      >
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => handlePromptChange(e.target.value)}
            onKeyDown={submitOnEnter(handleSubmit)}
            onBlur={() => setIsTyping(false)}
            rows={2}
            disabled={busy}
            autoFocus
            className={`max-h-60 min-h-14 w-full resize-none bg-transparent px-2 pt-1 text-base leading-6 outline-none transition-[height] duration-150 ease-out ${
              !prompt ? "caret-transparent" : "caret-primary"
            }`}
          />
          {/* Animated typing placeholder with soft cross-fade */}
          <div
            className={`pointer-events-none absolute inset-x-0 top-0 px-2 pt-1 text-base leading-6 text-muted-foreground/70 select-none transition-all duration-200 ${
              prompt ? "opacity-0 invisible scale-[0.99]" : "opacity-100 visible scale-100"
            }`}
          >
            <TextType
              text={EXAMPLE_PROMPTS}
              prefix="e.g. "
              typingSpeed={60}
              pauseDuration={2000}
              deletingSpeed={35}
              deleteMode="backspace"
              typeEffect="fade"
              cursorStyle="bar"
              cursorGlide
              showCursor
            />
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 pl-2">
          <span className="text-xs text-muted-foreground/70">
            Shift + Enter for a new line
          </span>
          <div className="flex items-center gap-1.5">
            <MicButton value={prompt} onChange={handlePromptChange} disabled={busy} />
            <Button
              size="icon"
              onClick={handleSubmit}
              disabled={!prompt.trim() || busy}
              aria-label="Create workspace"
              className={`rounded-full transition-all duration-200 ${
                prompt.trim()
                  ? "scale-100 shadow-lg shadow-primary/30 opacity-100"
                  : "scale-95 opacity-50"
              }`}
            >
              <ArrowUp className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2">
        {EXAMPLE_PROMPTS.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => handlePromptChange(example)}
            disabled={busy}
            className="rounded-full border border-white/10 bg-white/3 px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            {example}
          </button>
        ))}
      </div>
    </section>
  );
}
