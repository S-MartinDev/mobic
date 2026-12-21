"use client";

import { useEffect, useRef, useState } from "react";
import { readRound, saveRound } from "@/lib/roundStorage";
import { currentRoute, updateQuery } from "@/lib/routes";
import type { ContentGameId } from "@/lib/games";

// One private snapshot per history entry. Flush on navigation or refresh so
// animations and game clocks don't cause synchronous storage writes every frame.
export function useRound<T>(game: ContentGameId, subject: string, topic: string | null | undefined,
  ready: boolean, snapshot: () => T, restore: (saved: T | null) => void) {
  const [round] = useState(() => new URLSearchParams(location.search).get("round") || crypto.randomUUID());
  const key = [game,subject,topic,round].join(".");
  const latest = useRef(snapshot);
  useEffect(() => { latest.current = snapshot; });
  useEffect(() => {
    if (!ready || currentRoute().view !== game) return;
    updateQuery({round}, true);
    restore(readRound<T>(key));
    // Don't save the uninitialised state during React's development effect replay.
    const first = latest.current;
    const flush = () => { if (latest.current !== first) saveRound(key,latest.current()); };
    window.addEventListener("pagehide",flush);
    return () => {
      window.removeEventListener("pagehide",flush);
      flush();
    };
    // The first render with the bank available initialises this round exactly once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game,ready,key,round]);
}
