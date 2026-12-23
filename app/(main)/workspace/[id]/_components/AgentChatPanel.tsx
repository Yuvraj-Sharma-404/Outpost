"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Send, Square, Wand2, X } from "lucide-react";
import { isToolUIPart, isDynamicToolUIPart } from "ai";
import type { WorkspaceAgentChat } from "@/hooks/use-workspace-agent-chat";
import { Button } from "@/components/ui/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { MicButton } from "@/components/MicButton";
import { useUpgradeDialog } from "@/components/UpgradeDialog";
import { PROMPT_LIMIT_ERROR, UPGRADE_REASONS } from "@/lib/plan-limits";
import { submitOnEnter } from "@/lib/utils";
import TextType from "@/components/TextType/TextType";

const PLACEHOLDER_PROMPTS = [
  "Design a blog database and document each table",
  "Map out a user onboarding flow",
  "Plan the architecture for a chat app",
];

const MIN_INPUT_HEIGHT = 38;
const MAX_INPUT_HEIGHT = 128;

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function AgentChatPanel({
  chat,
  isReady,
  isOpen = true,
  onClose,
}: {
  chat: WorkspaceAgentChat;
  isReady: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientMounted,
    getServerMounted,
  );
  const [input, setInput] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, stop, status, error } = chat;
  const openUpgrade = useUpgradeDialog();

  const isBusy = status === "submitted" || status === "streaming";

  // Smooth auto-resize on input change
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.max(
      MIN_INPUT_HEIGHT,
      Math.min(el.scrollHeight, MAX_INPUT_HEIGHT),
    );
    el.style.height = `${nextHeight}px`;
  }, [input]);

  // Clean up typing timer on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  const handleInputChange = (val: string) => {
    setInput(val);
    setIsTyping(true);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => setIsTyping(false), 380);
  };

  const handleSend = () => {
    const trimmed = input.trim();
    // Enter must not send mid-response either: a second request running alongside the first
    // makes the SDK re-add the in-progress assistant message, duplicating its id.
    if (!trimmed || !isReady || isBusy) return;
    sendMessage({ text: trimmed });
    setInput("");
    setIsTyping(false);
  };

  return (
    // A resizable group of its own, laid over the workspace below the header, so opening the chat
    // doesn't resize the doc and canvas. The empty left panel lets clicks through to the editors;
    // only the handle and the chat itself take them. Sizes are in px.
    <div
      className="pointer-events-none fixed inset-x-0 top-14 bottom-0 z-30 overflow-hidden"
      aria-hidden={!isOpen}
    >
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel />
        <ResizableHandle
          className={`pointer-events-auto transition-opacity duration-200 ${
            isOpen ? "opacity-100 delay-150" : "opacity-0 pointer-events-none"
          }`}
        />
        <ResizablePanel
          defaultSize={360}
          minSize={280}
          maxSize={640}
          className={`pointer-events-auto flex flex-col border-l border-white/10 bg-card shadow-2xl ${
            mounted
              ? "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              : ""
          } ${isOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/6 px-4 text-sm font-medium">
            <div className="flex items-center gap-2">
              <Image
                src="/brand/mascot-dark.png"
                alt=""
                width={18}
                height={18}
                className="size-4.5"
              />
              Outpost Agent
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
                aria-label="Close agent chat"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Ask the agent to draw a diagram, write or edit the doc, or both.
                Say &ldquo;in the doc&rdquo; or &ldquo;on the canvas&rdquo; to
                keep it to one side.
              </p>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[85%] space-y-1.5 rounded-lg px-3 py-2 text-sm ${
                    message.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "bg-white/5 text-foreground"
                  }`}
                >
                  {message.parts.map((part, i) => {
                    if (part.type === "reasoning") {
                      const isStreaming = part.state === "streaming";
                      return (
                        <div key={i}>
                          <div className="mb-1 flex items-center gap-1.5">
                            <Wand2
                              className={`h-3 w-3 shrink-0 text-blue-400/60 ${isStreaming ? "animate-pulse" : ""}`}
                            />
                            <span className="text-[10px] font-medium uppercase tracking-wider text-blue-400/50">
                              {part.text ? "Agent reasoning" : "Thinking..."}
                            </span>
                          </div>
                          {part.text && (
                            <p className="text-[12px] leading-relaxed text-white/35">
                              {part.text}
                              {isStreaming && (
                                <span className="ml-0.5 inline-block h-3 w-0.5 animate-pulse align-middle bg-blue-400/60" />
                              )}
                            </p>
                          )}
                        </div>
                      );
                    }
                    if (part.type === "text")
                      return <span key={i}>{part.text}</span>;
                    if (isToolUIPart(part) || isDynamicToolUIPart(part)) {
                      const toolName = isDynamicToolUIPart(part)
                        ? part.toolName
                        : part.type.replace(/^tool-/, "");
                      return (
                        <div
                          key={i}
                          className="rounded-md bg-black/20 px-2 py-1 text-xs text-muted-foreground"
                        >
                          {part.state === "output-available" ? "✓" : "…"}{" "}
                          {toolName}
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              ))
            )}
            {isBusy && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="inline-flex gap-0.5">
                  <span className="size-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                  <span className="size-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                  <span className="size-1 animate-bounce rounded-full bg-muted-foreground" />
                </span>
                Thinking...
              </p>
            )}
            {error && (
              <p className="rounded-md border border-white/10 bg-white/3 px-3 py-2 text-xs text-muted-foreground">
                {error.message.includes(PROMPT_LIMIT_ERROR) ? (
                  <>
                    You&apos;re out of agent prompts this month.{" "}
                    <button
                      type="button"
                      onClick={() => openUpgrade(UPGRADE_REASONS.prompts)}
                      className="font-medium text-primary hover:underline"
                    >
                      Upgrade
                    </button>
                  </>
                ) : (
                  "Something went wrong. Try sending that again."
                )}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-end gap-2 border-t border-white/6 p-3">
            <div
              className={`relative flex-1 rounded-md border transition-all duration-200 ${
                isTyping
                  ? "border-primary/70 ring-2 ring-primary/20 bg-white/2"
                  : "border-white/10 focus-within:border-primary/45 focus-within:ring-2 focus-within:ring-primary/10"
              }`}
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={submitOnEnter(handleSend)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => {
                  setInputFocused(false);
                  setIsTyping(false);
                }}
                rows={1}
                disabled={!isReady}
                className={`max-h-32 min-h-9.5 w-full resize-none bg-transparent px-3 py-2 text-sm outline-none transition-[height] duration-150 ease-out disabled:opacity-50 ${
                  !input ? "caret-transparent" : "caret-primary"
                }`}
              />
              {/* Animated typing placeholder — softly fades out when user types */}
              <div
                className={`pointer-events-none absolute inset-x-3 top-2 overflow-hidden text-sm text-muted-foreground/50 select-none transition-all duration-200 ${
                  input
                    ? "opacity-0 invisible scale-[0.99]"
                    : "opacity-100 visible scale-100"
                }`}
              >
                <TextType
                  text={PLACEHOLDER_PROMPTS}
                  as="span"
                  className="whitespace-nowrap"
                  typingSpeed={60}
                  deletingSpeed={40}
                  pauseDuration={2000}
                  deleteMode="backspace"
                  typeEffect="fade"
                  cursorStyle="bar"
                  cursorGlide
                  showCursor={!inputFocused}
                />
              </div>
            </div>
            <MicButton
              value={input}
              onChange={handleInputChange}
              disabled={!isReady}
            />
            {isBusy ? (
              <Button size="icon" variant="secondary" onClick={stop}>
                <Square className="size-3.5" />
              </Button>
            ) : (
              <Button
                size="icon"
                onClick={handleSend}
                disabled={!input.trim() || !isReady}
                className={`transition-all duration-200 ${
                  input.trim()
                    ? "scale-100 shadow-md shadow-primary/25 opacity-100"
                    : "scale-95 opacity-50"
                }`}
              >
                <Send className="size-4" />
              </Button>
            )}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
