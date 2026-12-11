"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import GameShell, { btn2, Loading, Result, useContent } from "./GameShell";
import { loadGlossary, shuffled, type Term } from "@/lib/gameContent";
import { getBest, submitBest } from "@/lib/gameStats";
import type { GameProps } from "./GameHost";

const PAIRS = 6;
const PENALTY_S = 1; // seconds added per wrong pair

type Tile = { id: string; pair: number; kind: "term" | "def"; text: string };

const deal = (terms: Term[]): Tile[] => {
  const pick = shuffled(terms).slice(0, PAIRS);
  return shuffled(
    pick.flatMap((t, i) => [
      { id: `t${i}`, pair: i, kind: "term" as const, text: t.term },
      { id: `d${i}`, pair: i, kind: "def" as const, text: t.definition },
    ]),
  );
};

export default function MatchGame({ subject, courseName, onClose }: GameProps) {
  const { data: terms, failed } = useContent(() => loadGlossary(subject), subject);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<{ time: number; best: boolean } | null>(null);
  const [say, setSay] = useState("");
  const t0 = useRef(0);

  const start = useCallback(() => {
    if (!terms) return;
    setTiles(deal(terms));
    setSel(null);
    setMatched([]);
    setWrong([]);
    setMistakes(0);
    setElapsed(0);
    setRunning(false);
    setDone(null);
    setSay("");
  }, [terms]);
  useEffect(start, [start]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed((Date.now() - t0.current) / 1000), 100);
    return () => clearInterval(id);
  }, [running]);

  const click = (tile: Tile) => {
    if (done || matched.includes(tile.pair) || wrong.length) return;
    if (!running) {
      t0.current = Date.now();
      setRunning(true);
    }
    if (sel === null) {
      setSel(tile.id);
      return;
    }
    if (sel === tile.id) {
      setSel(null);
      return;
    }
    const first = tiles.find((t) => t.id === sel)!;
    if (first.pair === tile.pair && first.kind !== tile.kind) {
      const next = [...matched, tile.pair];
      setMatched(next);
      setSel(null);
      const name = first.kind === "term" ? first.text : tile.text;
      if (next.length === PAIRS) {
        const raw = (Date.now() - t0.current) / 1000;
        const total = Math.round((raw + mistakes * PENALTY_S) * 10) / 10;
        setRunning(false);
        setElapsed(raw);
        setDone({ time: total, best: submitBest("match", subject, total, true) });
        setSay(`All matched. Your time is ${total} seconds.`);
      } else setSay(`Matched ${name}. ${PAIRS - next.length} pairs to go.`);
    } else {
      setMistakes((m) => m + 1);
      setWrong([first.id, tile.id]);
      setSay("Not a match.");
      setTimeout(() => {
        setWrong([]);
        setSel(null);
      }, 700);
    }
  };

  const best = getBest("match", subject);
  return (
    <GameShell title="Match" course={courseName} onClose={onClose}>
      <p className="mt-1 text-[15px] text-[color:var(--m-muted)]">Tap a term, then its definition. The clock starts on your first tap. Each wrong pair adds {PENALTY_S} second.</p>
      {!terms ? (
        <Loading failed={failed} what="terms" />
      ) : (
        <>
          <div className="mt-4 flex items-baseline justify-between text-sm text-[color:var(--m-muted)]" aria-hidden>
            <span>
              Matched <strong className="tabular-nums text-[color:var(--m-text)]">{matched.length}</strong> of {PAIRS}
            </span>
            <span className="text-lg font-semibold tabular-nums text-[color:var(--m-heading)]">{elapsed.toFixed(1)}s</span>
          </div>
          <div role="group" aria-label="Terms and definitions" className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {tiles.map((t) => {
              const isMatched = matched.includes(t.pair);
              const isSel = sel === t.id;
              const isWrong = wrong.includes(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => click(t)}
                  aria-pressed={isSel}
                  disabled={isMatched}
                  className={`min-h-[5.5rem] rounded-lg border-2 p-2.5 text-left text-[13.5px] leading-snug sm:p-3 sm:text-[15px] transition ${
                    isMatched
                      ? "border-transparent bg-[color:var(--m-box)] text-[color:var(--m-muted)] line-through opacity-60"
                      : isWrong
                        ? "border-[color:var(--m-bad)] bg-[color:var(--m-error-bg)] text-[color:var(--m-text)]"
                        : isSel
                          ? "border-primary bg-primary/10 text-[color:var(--m-heading)]"
                          : "border-[color:var(--m-field)] bg-[color:var(--m-surface)] text-[color:var(--m-text)] hover:border-primary"
                  } ${t.kind === "term" ? "font-semibold" : ""}`}
                >
                  <span className="sr-only">{t.kind === "term" ? "Term: " : "Definition: "}</span>
                  {t.text}
                  {isMatched && <span className="sr-only"> (matched)</span>}
                  {isWrong && <span className="sr-only"> (not a match)</span>}
                </button>
              );
            })}
          </div>
          <p role="status" aria-live="polite" className="sr-only">
            {say}
          </p>
          {done && (
            <Result
              headline={`${done.time.toFixed(1)} seconds`}
              detail={`${raw1(elapsed)} plus ${mistakes} wrong ${mistakes === 1 ? "pair" : "pairs"} (${mistakes * PENALTY_S}s). ${done.best ? "New best time!" : best !== null ? `Your best is ${best.toFixed(1)}s.` : ""}`}
            >
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={start} className="btn-chunk">
                  Play again
                </button>
                <button onClick={onClose} className={btn2}>
                  Back to Games
                </button>
              </div>
            </Result>
          )}
          {!done && best !== null && <p className="mt-3 text-xs text-[color:var(--m-muted)]">Your best: {best.toFixed(1)}s</p>}
        </>
      )}
    </GameShell>
  );
}

const raw1 = (s: number) => `${s.toFixed(1)}s`;
