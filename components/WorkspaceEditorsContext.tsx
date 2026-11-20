"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Editor } from "tldraw";
import type { BlockNoteEditor } from "@blocknote/core";
import { usePageTransition } from "./PageTransition";

type ViewMode = "doc" | "canvas" | "both";

// Shares the live canvas (tldraw) and doc (BlockNote) editors with header UI that lives outside
// their panels — the agent chat panel drives the canvas, and the Share dialog exports both.
// Each editor is null while its panel isn't mounted (e.g. the Document-only view has no canvas).
const WorkspaceEditorsContext = createContext<{
  canvasEditor: Editor | null;
  setCanvasEditor: (editor: Editor | null) => void;
  docEditor: BlockNoteEditor | null;
  setDocEditor: (editor: BlockNoteEditor | null) => void;
} | null>(null);

export function WorkspaceEditorsProvider({
  children,
  view = "both",
}: {
  children: ReactNode;
  view?: ViewMode;
}) {
  const [canvasEditor, setCanvasEditor] = useState<Editor | null>(null);
  const [docEditor, setDocEditor] = useState<BlockNoteEditor | null>(null);
  const { markPageReady, status } = usePageTransition();
  const markedReadyRef = useRef(false);

  // Synchronize page transition readiness with actual editor availability
  useEffect(() => {
    if (markedReadyRef.current) return;

    const needsDoc = view === "doc" || view === "both";
    const needsCanvas = view === "canvas" || view === "both";

    const isDocReady = !needsDoc || docEditor !== null;
    const isCanvasReady = !needsCanvas || canvasEditor !== null;

    if (isDocReady && isCanvasReady) {
      markedReadyRef.current = true;
      // Wait for next animation frame to guarantee layout and paint have occurred
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          markPageReady();
        });
      });
    }
  }, [view, docEditor, canvasEditor, markPageReady]);

  // Safety fallback: if an editor takes too long to connect, don't trap the user behind the curtain
  useEffect(() => {
    if (status !== "entering" && status !== "waiting") return;
    const safetyTimer = setTimeout(() => {
      if (!markedReadyRef.current) {
        markedReadyRef.current = true;
        markPageReady();
      }
    }, 4500);

    return () => clearTimeout(safetyTimer);
  }, [status, markPageReady]);

  return (
    <WorkspaceEditorsContext.Provider
      value={{ canvasEditor, setCanvasEditor, docEditor, setDocEditor }}
    >
      {children}
    </WorkspaceEditorsContext.Provider>
  );
}

export function useWorkspaceEditors() {
  const ctx = useContext(WorkspaceEditorsContext);
  if (!ctx) {
    throw new Error(
      "useWorkspaceEditors must be used within a WorkspaceEditorsProvider"
    );
  }
  return ctx;
}
