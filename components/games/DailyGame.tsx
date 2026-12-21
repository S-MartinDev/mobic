"use client";

import { useEffect, useMemo, useState } from "react";
import GameShell, { RoundMeter, useBackLabel, btn2, Result } from "./GameShell";
import { buildDaily, QUESTION_SECONDS, ROUND_SIZE as N } from "@/lib/daily";
import { loadAppearance } from "@/lib/appearance";
import { getTopic } from "@/lib/topics";
import { dailyStreak, getDaily, saveDaily, todayKey } from "@/lib/gameStats";
import { recordEvidence } from "@/lib/evidence";
import type { GameProps } from "./GameHost";

const dayLabel = (day: string) => new Date(day + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function DailyGame({ subject, year, courseName, subjectName, onClose }: GameProps) {
  const backLabel = useBackLabel();
  const [day] = useState(() => todayKey());
  const [duration] = useState(() => QUESTION_SECONDS * (1 + loadAppearance().extraTime / 100));
  const qs = useMemo(() => buildDaily(subject, year, day), [subject, year, day]);
  const key = "mobic.daily.round." + subject;
  const [prior, setPrior] = useState(() => getDaily(subject, day));
  const [streak, setStreak] = useState(() => dailyStreak());
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [round, setRound] = useState<{ marks: boolean[]; chosen: number | null; end: number }>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved?.day === day && saved.year === year && Array.isArray(saved.marks) &&
        saved.marks.length < N && Number.isFinite(saved.end)) return saved;
    } catch {}
    return { marks: [], chosen: null, end: 0 };
  });
  const { marks, chosen, end } = round;
  const i = marks.length;
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((end - now) / 1000));
  const finished = prior;
  const q = qs[i];

  function update(next: typeof round) {
    setRound(next);
    try { localStorage.setItem(key, JSON.stringify({ ...next, day, year })); } catch {}
  }
  function start(m: boolean[]) {
    const time = Date.now();
    setNow(time);
    document.getElementById("dq")?.closest(".game-stage")?.scrollTo(0, 0);
    update({ marks: m, chosen: null, end: time + duration * 1000 });
  }
  function choose(k: number) {
    if (!end || chosen !== null || finished) return;
    update({ ...round, chosen: Date.now() >= end ? -1 : k });
  }
  useEffect(() => {
    if (!end || chosen !== null || finished) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= end) choose(-1);
    };
    const keys = (e: KeyboardEvent) => {
      if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && /^[1-4]$/.test(e.key)) choose(Number(e.key)-1);
    };
    tick();
    const timer = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("keydown", keys);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("keydown", keys);
    };
    // A round changes only on start, answer or advance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, finished]);
  const next = () => {
    const m = [...marks, chosen === q.answer];
    if (m.length < N) return start(m);
    const score = m.filter(Boolean).length;
    saveDaily(subject, score, m, day);
    recordEvidence(qs.map((item, k) => ({ subject, topic: item.topic, src: "daily" as const, got: m[k] ? 1 : 0, max: 1, ref: `daily:${day}:${subject}:${k}` })));
    try { localStorage.removeItem(key); } catch {}
    setPrior({ score, marks: m });
    setStreak(dailyStreak());
  };

  const shareText = finished
    ? `Mobic Daily · ${dayLabel(day)} · ${subjectName}\n${finished.marks.map((m) => (m ? "🟩" : "🟥")).join("")} ${finished.score}/${N}${streak > 1 ? `\n${streak} day streak` : ""}`
    : "";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };

  return (
    <GameShell subject={subject} game="daily" title="Daily Challenge" course={courseName} onClose={onClose}>
      {!finished && !end ? (
        <div className="mt-6 space-y-4">
          <p className="text-sm font-semibold text-[color:var(--m-accent-text)]">{dayLabel(day)} · Year {year} · {subjectName}</p>
          <h2 className="text-2xl font-bold">5 questions · {duration}s each</h2>
          <p>Have a calculator ready. Choose an answer or press 1–4. The clock stops while you review each solution.</p>
          <button className="btn-chunk" onClick={() => start([])}>Start challenge</button>
        </div>
      ) : finished ? (
        <Result headline={`${finished.score} out of ${N} today`} detail={streak > 0 ? `${streak} day streak. Come back tomorrow for a new set.` : "Come back tomorrow for a new set."}>
          <ol className="mt-4 divide-y divide-[color:var(--m-border)] border-y border-[color:var(--m-border)]" aria-label="Your answers">
            {finished.marks.map((m, k) => (
              <li key={k} className="flex items-center justify-between py-2 text-[15px]">
                <span>Question {k + 1}</span>
                <span className={`font-semibold ${m ? "text-[color:var(--m-good)]" : "text-[color:var(--m-bad)]"}`}>{m ? "✓ Correct" : "✗ Wrong"}</span>
              </li>
            ))}
          </ol>
          <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-[color:var(--m-border)] bg-[color:var(--m-surface)] p-3 font-sans text-[15px] text-[color:var(--m-text)]">{shareText}</pre>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button onClick={copy} className="btn-chunk">
              Copy to share
            </button>
            <button onClick={onClose} className={btn2}>
              {backLabel}
            </button>
            <span role="status" className="text-sm text-[color:var(--m-muted)]">
              {copied === "yes" ? "Copied." : copied === "no" ? "Couldn't copy. Select the text above instead." : ""}
            </span>
          </div>
        </Result>
      ) : (
        q && (
          <>
            <p className="mt-1 text-[15px] text-[color:var(--m-muted)]">
              Question {i + 1} of {N} · {dayLabel(day)}
              {streak > 0 ? ` · ${streak} day streak` : ""}
            </p>
            <RoundMeter count={N} filled={i + 1} results={chosen === null ? marks : [...marks, chosen === q.answer]} />
            <div className="mt-4 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[color:var(--m-muted)]">{getTopic(subject, q.topic)?.name}</p>
              <span role="timer" className={`text-xl font-bold tabular-nums ${seconds <= 10 ? "text-[color:var(--m-bad)]" : ""}`}>{chosen === null ? seconds + "s" : ""}</span>
            </div>
            <progress aria-label="Time remaining" value={chosen === null ? seconds : 0} max={duration} className="h-1.5 w-full accent-indigo-500" />
            <h2 id="dq" className="mt-3 text-[19px] font-semibold leading-snug text-[color:var(--m-heading)]">{q.prompt}</h2>
            <ul aria-labelledby="dq" className="mt-4 space-y-2">
              {q.options.map((o, k) => {
                const done = chosen !== null;
                const right = k === q.answer;
                const mine = chosen === k;
                return (
                  <li key={k}>
                    <button
                      onClick={() => choose(k)}
                      aria-disabled={done}
                      data-result={done && mine ? (right ? "good" : "bad") : undefined}
                      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-[15px] leading-snug transition ${
                        done
                          ? right
                            ? "border-[color:var(--m-good)] bg-[color:var(--m-good-bg)]"
                            : mine
                              ? "border-[color:var(--m-bad)] bg-[color:var(--m-error-bg)]"
                              : "border-[color:var(--m-border)] opacity-70"
                          : "border-[color:var(--m-field)] bg-[color:var(--m-surface)] hover:border-primary"
                      }`}
                    >
                      <span aria-hidden className="w-5 shrink-0 font-bold text-[color:var(--m-muted)]">
                        {"ABCD"[k]}
                      </span>
                      <span className="min-w-0 flex-1">
                        {o}
                        {done && right && <span className="mt-1 block text-xs font-semibold text-[color:var(--m-good)]">Correct answer</span>}
                        {done && mine && !right && <span className="mt-1 block text-xs font-semibold text-[color:var(--m-bad)]">Your answer</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {chosen !== null && (
              <div role="status" className="mt-4 rounded-xl bg-[color:var(--m-surface)] p-4">
              <p className="mb-1 font-bold">{chosen === -1 ? "Time’s up" : chosen === q.answer ? "Correct" : "Check your reasoning"}</p>
              <p>{q.explanation}</p>
              <button onClick={next} className="btn-chunk mt-4">
                {i + 1 < N ? "Next question" : "See my result"}
              </button>
              </div>
            )}
          </>
        )
      )}
    </GameShell>
  );
}
