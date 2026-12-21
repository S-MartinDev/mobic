"use client";
import { useRound } from "./useRound";

import { useCallback, useEffect, useRef, useState } from "react";
import GameShell, { RoundMeter, useBackLabel, btn2, Loading, Result, useContent } from "./GameShell";
import { forTopic, loadGlossary, scopeText, shuffled, type Term } from "@/lib/gameContent";
import { recordEvidence } from "@/lib/evidence";
import { getBest, submitBest } from "@/lib/gameStats";
import type { GameProps } from "./GameHost";

const PAIRS = 6; // pairs per board when there are enough terms
const PENALTY_S = 1; // seconds added per wrong pair

type Tile = { id: string; pair: number; kind: "term" | "def"; text: string; topic?: string };

const deal = (terms: Term[]): Tile[] => {
  const pick = shuffled(terms).slice(0, PAIRS);
  return shuffled(
    pick.flatMap((t, i) => [
      { id: `t${i}`, pair: i, kind: "term" as const, text: t.term, topic: t.topic },
      { id: `d${i}`, pair: i, kind: "def" as const, text: t.definition, topic: t.topic },
    ]),
  );
};

export default function MatchGame({ subject, courseName, onClose, topicId }: GameProps) {
  const backLabel = useBackLabel();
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
  const feedback = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(feedback.current), []);
  const slipped = useRef<Set<number>>(new Set());

  const start = useCallback(() => {
    if (!terms) return;
    window.clearTimeout(feedback.current);
    slipped.current = new Set();
    setTiles(deal(forTopic(terms, topicId, 4, subject).items));
    setSel(null);
    setMatched([]);
    setWrong([]);
    setMistakes(0);
    setElapsed(0);
    setRunning(false);
    setDone(null);
    setSay("");
  }, [terms, topicId, subject]);
  useRound("match", subject, topicId, !!terms, () => ({tiles, sel, matched, mistakes, running, done, start:t0.current,slipped:[...slipped.current]}), data => {
    if (!data) return start();
    setTiles(data.tiles);
    setSel(data.sel);
    setMatched(data.matched);
    setMistakes(data.mistakes);
    setRunning(data.running);
    setDone(data.done);
    t0.current = data.start;
    slipped.current = new Set(data.slipped);
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed((Date.now() - t0.current) / 1000), 100);
    return () => clearInterval(id);
  }, [running]);

  const click = (tile: Tile) => {
    if (done || matched.includes(tile.pair)) return;
    if (wrong.length) {
      window.clearTimeout(feedback.current);
      setWrong([]);
    }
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
    if (first.kind === tile.kind) {
      setSel(tile.id);
      return;
    }
    if (first.pair === tile.pair) {
      const next = [...matched, tile.pair];
      setMatched(next);
      setSel(null);
      const name = first.kind === "term" ? first.text : tile.text;
      if (next.length === tiles.length / 2) {
        const raw = (Date.now() - t0.current) / 1000;
        const total = Math.round((raw + mistakes * PENALTY_S) * 10) / 10;
        setRunning(false);
        setElapsed(raw);
        setDone({ time: total, best: submitBest("match", subject, total, true) });
        setSay(`All matched. Your time is ${total} seconds.`);
        recordEvidence(
          tiles
            .filter((t) => t.kind === "term")
            .map((t) => ({ subject, topic: t.topic, src: "match" as const, got: slipped.current.has(t.pair) ? 0 : 1, max: 1 })),
        );
      } else setSay(`Matched ${name}. ${tiles.length / 2 - next.length} pairs to go.`);
    } else {
      setMistakes((m) => m + 1);
      slipped.current.add(first.pair);
      slipped.current.add(tile.pair);
      setWrong([first.id, tile.id]);
      setSay("Not a match.");
      setSel(null);
      feedback.current = window.setTimeout(() => setWrong([]), 420);
    }
  };

  const best = getBest("match", subject);
  return (
    <GameShell subject={subject} game="match" title="Match" course={courseName} onClose={onClose}>
      <p className="mt-1 text-[15px] text-[color:var(--m-muted)]">
        Tap a term, then its definition. The clock starts on your first tap. Each wrong pair adds {PENALTY_S} second.
        {terms ? ` ${scopeText(subject, topicId, forTopic(terms, topicId, 4, subject).scope, "Terms")}` : ""}
      </p>
      {!terms ? (
        <Loading failed={failed} what="terms" />
      ) : (
        <>
          <div className="mt-4 flex items-baseline justify-between text-sm text-[color:var(--m-muted)]" aria-hidden>
            <span>
              Matched <strong className="tabular-nums text-[color:var(--m-text)]">{matched.length}</strong> of {tiles.length / 2}
            </span>
            <span className="ml-auto mr-2 text-[color:var(--m-bad)]">{mistakes > 0 && `+${mistakes * PENALTY_S}s`}</span>
            <span className="text-lg font-semibold tabular-nums text-[color:var(--m-heading)]">{elapsed.toFixed(1)}s</span>
          </div>
          <RoundMeter count={tiles.length / 2} filled={matched.length} />
          <div role="group" aria-label="Terms and definitions" className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {tiles.map((t, index) => {
              const isMatched = matched.includes(t.pair);
              const isSel = sel === t.id;
              const isWrong = wrong.includes(t.id);
              return (
                <button
                  key={t.id}
                  onPointerDown={event => {
                    const rect = event.currentTarget.getBoundingClientRect();
                    event.currentTarget.style.setProperty("--press-x", (event.clientX - rect.left) + "px");
                    event.currentTarget.style.setProperty("--press-y", (event.clientY - rect.top) + "px");
                  }}
                  onClick={() => click(t)}
                  aria-pressed={isSel}
                  disabled={isMatched}
                  data-result={isMatched ? "good" : isWrong ? "bad" : undefined}
                  className={`match-tile min-h-[5.5rem] rounded-xl border p-3 text-left text-[13.5px] leading-snug sm:p-4 sm:text-[15px] transition ${
                    isMatched
                      ? "border-transparent bg-[color:var(--m-good-bg)] text-[color:var(--m-good)] line-through"
                      : isWrong
                        ? "border-[color:var(--m-bad)] bg-[color:var(--m-error-bg)] text-[color:var(--m-text)]"
                        : isSel
                          ? "border-primary bg-primary/10 text-[color:var(--m-heading)] ring-1 ring-primary/40"
                          : "border-[color:var(--m-field)] bg-[color:var(--m-surface)] text-[color:var(--m-text)] hover:border-primary"
                  } ${t.kind === "term" ? "font-semibold" : ""}`}
                >
                  <span className="match-deal block" style={{ "--order": index } as React.CSSProperties}>
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[color:var(--game-tone)]">
                      {isMatched ? "✓ Matched" : isWrong ? "Try again" : t.kind === "term" ? "Term" : "Definition"}
                    </span>
                    {t.text}
                  </span>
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
                  {backLabel}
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
