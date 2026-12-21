"use client";

import { useEffect, useRef, useState } from "react";
import { navigate, roomPattern } from "@/lib/routes";
import { readRound, saveRound } from "@/lib/roundStorage";
import type { Color } from "chess.js";
import { newGame, playTurn, type FriendGame } from "@/lib/friendChess";

interface Session {
  room?: string;
  color?: Color;
  state: FriendGame;
}

const seatKey = "mobic.chess.seat";
const lastRoom = "mobic.chess.room";

async function request(action: string, room?: string, version?: number, move?: string): Promise<Session> {
  const key = localStorage.getItem(seatKey) || crypto.randomUUID();
  localStorage.setItem(seatKey, key);
  const res = await fetch("/api/chess", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, action, room, version, move }),
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error("This invitation has expired.");
    if (res.status === 403) throw new Error("Both seats are taken. Ask for a new invitation.");
    if (res.status === 409) throw new Error("The board changed. Check the latest position.");
    throw new Error("Online play is unavailable. Try again or play on one device.");
  }
  return res.json();
}

export function useFriendGame(invite: string) {
  const [params] = useState(() => new URLSearchParams(location.search));
  const localId = useRef(params.get("game"));
  const [session, setSession] = useState<Session | undefined>(() => {
    if (invite || params.get("mode") !== "local") return;
    const previous = readRound<FriendGame>("local." + localId.current);
    return {state: previous ?? newGame(true)};
  });
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const [busy, setBusy] = useState(Boolean(invite));
  const [error, setError] = useState("");
  const [resume, setResume] = useState("");
  const [offline, setOffline] = useState(false);
  const writing = useRef(false);
  const room = session?.room;
  useEffect(() => {
    if (!invite) return;
    if (!roomPattern.test(invite)) { setBusy(false); setError("This invitation is invalid."); return; }
    let active = true;
    // Reading never claims a seat. New players must explicitly accept the invite.
    if (location.pathname !== "/chess/" + invite) navigate("/chess/" + invite, true);
    void request("inspect",invite).then(data => {
      if (active && data.state) setSession(data);
    }).catch(e => {
      if (active) setError(e.message);
    }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [invite]);
  useEffect(() => {
    if (session && !room && !localId.current) {
      localId.current = crypto.randomUUID();
      navigate("/chess?mode=local&game=" + localId.current,true);
    }
    if (session && !room && localId.current) saveRound("local." + localId.current,session.state);
  }, [session,room]);
  useEffect(() => {
    try { setResume(localStorage.getItem(lastRoom) || ""); } catch {}
  }, []);

  useEffect(() => {
    if (!room) return;
    let live = true;
    let timer: number;
    const poll = async () => {
      if (!document.hidden && !writing.current) {
        try {
          const fresh = await request("read", room);
          if (!live) return;
          setOffline(false);
          setSession(old => old?.room === room && old.state.version < fresh.state.version ? fresh : old);
        } catch {
          if (live) setOffline(true);
        }
      }
      if (live) timer = window.setTimeout(poll, 1800);
    };
    timer = window.setTimeout(poll, 1200);
    return () => { live = false; clearTimeout(timer); };
  }, [room]);

  async function act(action: string, move?: string) {
    if (writing.current) return;
    setError("");
    if (action === "local") {
      localId.current = crypto.randomUUID();
      navigate("/chess?mode=local&game=" + localId.current);
      setSession({ state: newGame(true) });
      return;
    }
    if (session && !room) {
      const state = session.state;
      const next = action === "rematch" ? newGame(true) : playTurn(state, state.moves.length % 2 ? "b" : "w", action, move);
      if (next) setSession({ state: next });
      return;
    }
    writing.current = true;
    setBusy(true);
    try {
      const next = await request(action, room || invite || resume, session?.state.version, move);
      if (!live.current) return;
      if (next.room && !room) {
        navigate("/chess/" + next.room);
        try { localStorage.setItem(lastRoom, next.room); } catch {}
      }
      setSession(next);
      setOffline(false);
    } catch (e) {
      setError(e instanceof Error && e.name === "Error" ? e.message : "Can’t connect. Check your network and browser storage, then try again.");
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  return { session, act, busy, error, offline, resume };
}
