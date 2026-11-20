"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { CURTAIN_LAYERS, type TransitionStatus } from "./PageTransitionContext";

interface CurtainOverlayProps {
  status: TransitionStatus;
  targetPath?: string | null;
  onEntranceComplete: () => void;
  onExitComplete: () => void;
}

function getDestinationLabel(path?: string | null): string {
  if (!path) return "Entering Workspace";
  const clean = path.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";

  if (clean === "/" || clean === "") return "Entering Home";
  if (clean === "/dashboard") return "Entering Dashboard";
  if (clean === "/workspaces") return "Entering Workspaces";
  if (clean.startsWith("/workspace/")) return "Entering Workspace";
  if (clean.startsWith("/shared/")) return "Entering Shared View";
  if (clean.startsWith("/sign-in")) return "Entering Sign In";
  if (clean.startsWith("/sign-up")) return "Entering Sign Up";

  const segment = clean.split("/").filter(Boolean).pop() || "Workspace";
  const formatted = segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return `Entering ${formatted}`;
}

export function CurtainOverlay({
  status,
  targetPath,
  onEntranceComplete,
  onExitComplete,
}: CurtainOverlayProps) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [showSlowLoader, setShowSlowLoader] = useState(false);

  const isVisible = status !== "idle";
  const isEntering = status === "entering";
  const isWaiting = status === "waiting";
  const isExiting = status === "exiting";

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // When waiting for destination page to finish mounting/syncing, show branded Outpost loading pulse promptly
  useEffect(() => {
    if (isWaiting) {
      const timer = setTimeout(() => {
        setShowSlowLoader(true);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setShowSlowLoader(false);
    }
  }, [isWaiting]);

  if (!isVisible) return null;

  // Reduced motion: graceful fade
  if (reduceMotion) {
    return (
      <div
        className="fixed inset-0 z-10000 w-screen h-screen pointer-events-auto bg-background transition-opacity duration-300"
        style={{ opacity: isExiting ? 0 : 1 }}
        onTransitionEnd={() => {
          if (isExiting) onExitComplete();
        }}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-10000 w-screen h-screen pointer-events-auto overflow-hidden"
      aria-hidden={!isVisible}
    >
      <motion.div
        className="relative size-full"
        initial={{ opacity: 1 }}
        animate={{ opacity: isExiting ? 0 : 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        onAnimationComplete={() => {
          if (isExiting) {
            onExitComplete();
          }
        }}
      >
        {CURTAIN_LAYERS.map((layer, index) => {
          const isFinalLayer = index === CURTAIN_LAYERS.length - 1;

          return (
            <motion.div
              key={layer.id}
              className="fixed inset-0 w-screen h-screen"
              style={{
                backgroundColor: layer.color,
                zIndex: 10001 + index,
                willChange: "transform",
              }}
              initial={{ x: "100%" }}
              animate={{
                x: isEntering || isWaiting || isExiting ? "0%" : "100%",
              }}
              transition={{
                duration: 0.65,
                ease: [0.76, 0, 0.24, 1], // Smooth cinematic curve
                delay: isEntering ? index * 0.075 : 0,
              }}
              onAnimationComplete={() => {
                // When the final (5th) curtain reaches 0%, the screen is 100% covered!
                if (isFinalLayer && isEntering) {
                  onEntranceComplete();
                }
              }}
            >
              {/* On the final curtain (App Background layer), show refined branded badge if page is slow */}
              {isFinalLayer && (
                <div
                  className={`flex size-full items-center justify-center transition-all duration-500 ease-out ${
                    showSlowLoader
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-95"
                  }`}
                >
                  <div className="flex flex-col items-center gap-5">
                    {/* Ambient warm glow + surveyor badge */}
                    <div className="relative flex items-center justify-center">
                      <div className="absolute size-32 rounded-full bg-primary/20 blur-3xl animate-pulse" />

                      {/* Survey-framed emblem card */}
                      <div className="survey-frame relative flex size-16 items-center justify-center rounded-2xl border border-white/12 bg-card/90 shadow-2xl shadow-black/80 backdrop-blur-xl">
                        <Image
                          src="/brand/mascot-dark.png"
                          alt="Loading"
                          width={32}
                          height={32}
                          className="size-8 opacity-95 transition-transform duration-700 animate-pulse"
                        />
                      </div>
                    </div>

                    {/* Typographic status + amber pulse beacon */}
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className="relative flex size-2">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
                          <span className="relative inline-flex size-2 rounded-full bg-primary" />
                        </span>
                        <span className="font-mono text-[11px] font-semibold tracking-[0.25em] text-foreground/80 uppercase">
                          {getDestinationLabel(targetPath)}
                        </span>
                      </div>

                      {/* Ambient progress shimmer track */}
                      <div className="relative h-1.5 w-48 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/15">
                        <motion.div
                          className="absolute inset-y-0 w-24 rounded-full bg-linear-to-r from-transparent via-primary to-transparent"
                          style={{
                            boxShadow: "0 0 14px oklch(0.74 0.16 55 / 0.8)",
                          }}
                          animate={{
                            x: ["-100%", "200%"],
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 1.4,
                            ease: "easeInOut",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
