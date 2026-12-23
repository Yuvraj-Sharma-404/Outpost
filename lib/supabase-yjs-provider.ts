import * as Y from "yjs";
import {
  Awareness,
  applyAwarenessUpdate,
  encodeAwarenessUpdate,
  removeAwarenessStates,
} from "y-protocols/awareness";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { fromBase64, toBase64 } from "@/lib/base64";

const PEER_SYNC_WAIT_MS = 250;
// Leading + trailing coalesce windows: single edits/moves go out at 0ms, bursts batch cleanly.
const DOC_BATCH_MS = 25;
const AWARENESS_BATCH_MS = 33;

// Syncs a Yjs document between everyone viewing the same doc, over a Supabase Realtime channel.
// Three broadcast events: "update" (doc changes), "awareness" (cursors/names) and "sync-request"
// (a newcomer asking peers for deltas since its state vector, to catch up on unsaved edits).
//
// Tutorial scope: this is a public channel, so anyone with the anon key and the doc id could join.
// For production, use a private channel with Supabase Realtime Authorization (RLS on
// realtime.messages) and sign clients in with their Clerk session token.
export class SupabaseYjsProvider {
  readonly awareness: Awareness;
  private channel: RealtimeChannel;
  private subscribed = false;
  private destroyed = false;
  private isReady = false;
  private readyTimeout?: ReturnType<typeof setTimeout>;

  private pendingDocUpdates: Uint8Array[] = [];
  private docFlushTimer?: ReturnType<typeof setTimeout>;
  private lastDocSentAt = -DOC_BATCH_MS;

  private pendingAwarenessIds = new Set<number>();
  private awarenessFlushTimer?: ReturnType<typeof setTimeout>;
  private lastAwarenessSentAt = -AWARENESS_BATCH_MS;

  // onReady fires once, shortly after joining (giving peers a moment to send unsaved edits),
  // or right away if Realtime can't connect, so the editor still opens with the saved state.
  constructor(
    private doc: Y.Doc,
    roomId: string,
    private onReady: () => void
  ) {
    this.awareness = new Awareness(doc);
    this.channel = supabase.channel(`doc:${roomId}`, { config: { broadcast: { self: false } } });

    this.channel
      .on("broadcast", { event: "update" }, ({ payload }) => {
        if (this.destroyed || !payload?.update) return;
        Y.applyUpdate(this.doc, fromBase64(payload.update), this);
      })
      .on("broadcast", { event: "awareness" }, ({ payload }) => {
        if (this.destroyed || !payload?.update) return;
        applyAwarenessUpdate(this.awareness, fromBase64(payload.update), this);
      })
      .on("broadcast", { event: "sync-request" }, ({ payload }) => {
        if (this.destroyed) return;
        this.sendDeltaState(payload?.stateVector);
      })
      .subscribe((status) => {
        if (this.destroyed) return;
        if (status !== "SUBSCRIBED") {
          this.subscribed = false;
          this.markReady();
          return;
        }
        this.subscribed = true;
        this.send("awareness", {
          update: toBase64(encodeAwarenessUpdate(this.awareness, [this.doc.clientID])),
        });
        this.send("sync-request", {
          stateVector: toBase64(Y.encodeStateVector(this.doc)),
        });
        this.readyTimeout ??= setTimeout(this.markReady, PEER_SYNC_WAIT_MS);
      });

    this.doc.on("update", this.handleDocUpdate);
    this.awareness.on("update", this.handleAwarenessUpdate);
  }

  private scheduleLeadingCoalesce(
    intervalMs: number,
    lastSentAt: number,
    currentTimer: ReturnType<typeof setTimeout> | undefined,
    flush: () => void
  ): ReturnType<typeof setTimeout> | undefined {
    if (currentTimer) return currentTimer;
    const elapsed = performance.now() - lastSentAt;
    if (elapsed >= intervalMs) {
      flush();
      return undefined;
    }
    return setTimeout(flush, Math.max(0, intervalMs - elapsed));
  }

  // Remote updates are applied with `this` as the origin, so they aren't echoed back out.
  private handleDocUpdate = (update: Uint8Array, origin: unknown) => {
    if (origin === this || this.destroyed) return;
    this.pendingDocUpdates.push(update);
    this.docFlushTimer = this.scheduleLeadingCoalesce(
      DOC_BATCH_MS,
      this.lastDocSentAt,
      this.docFlushTimer,
      this.flushDocUpdates
    );
  };

  private handleAwarenessUpdate = (
    { added, updated, removed }: { added: number[]; updated: number[]; removed: number[] },
    origin: unknown
  ) => {
    if (origin === this || this.destroyed) return;
    for (const id of [...added, ...updated, ...removed]) {
      this.pendingAwarenessIds.add(id);
    }
    this.awarenessFlushTimer = this.scheduleLeadingCoalesce(
      AWARENESS_BATCH_MS,
      this.lastAwarenessSentAt,
      this.awarenessFlushTimer,
      this.flushAwarenessUpdates
    );
  };

  private flushDocUpdates = () => {
    clearTimeout(this.docFlushTimer);
    this.docFlushTimer = undefined;
    if (this.pendingDocUpdates.length === 0) return;
    const merged =
      this.pendingDocUpdates.length === 1
        ? this.pendingDocUpdates[0]
        : Y.mergeUpdates(this.pendingDocUpdates);
    this.pendingDocUpdates = [];
    this.lastDocSentAt = performance.now();
    this.send("update", { update: toBase64(merged) });
  };

  private flushAwarenessUpdates = () => {
    clearTimeout(this.awarenessFlushTimer);
    this.awarenessFlushTimer = undefined;
    if (this.pendingAwarenessIds.size === 0) return;
    const clients = Array.from(this.pendingAwarenessIds);
    this.pendingAwarenessIds.clear();
    this.lastAwarenessSentAt = performance.now();
    this.send("awareness", {
      update: toBase64(encodeAwarenessUpdate(this.awareness, clients)),
    });
  };

  private markReady = () => {
    clearTimeout(this.readyTimeout);
    if (this.isReady || this.destroyed) return;
    this.isReady = true;
    this.onReady();
  };

  private sendDeltaState(remoteStateVector?: string) {
    const delta = remoteStateVector
      ? Y.encodeStateAsUpdate(this.doc, fromBase64(remoteStateVector))
      : Y.encodeStateAsUpdate(this.doc);
    // An empty Yjs update is 2 zero bytes ([0, 0]); skip redundant broadcasts when already in sync.
    if (delta.byteLength > 2) {
      this.send("update", { update: toBase64(delta) });
    }
    this.send("awareness", {
      update: toBase64(encodeAwarenessUpdate(this.awareness, [this.doc.clientID])),
    });
  }

  private send(event: string, payload: Record<string, unknown>) {
    if (!this.subscribed || this.destroyed) return;
    this.channel.send({ type: "broadcast", event, payload });
  }

  destroy() {
    clearTimeout(this.readyTimeout);
    this.flushDocUpdates();
    // Tell peers our cursor is gone before tearing down the channel.
    removeAwarenessStates(this.awareness, [this.doc.clientID], "destroy");
    this.flushAwarenessUpdates();

    this.destroyed = true;
    this.isReady = true;
    this.doc.off("update", this.handleDocUpdate);
    this.awareness.off("update", this.handleAwarenessUpdate);
    this.awareness.destroy();
    supabase.removeChannel(this.channel);
  }
}
