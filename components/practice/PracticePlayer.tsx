"use client";
import { updateQuery } from "@/lib/routes";

import { useEffect, useRef, useState } from "react";
import { needsSupport, supportMessage } from "@/lib/studentSupport";
import ExamDiagram from "@/components/ExamDiagram";
import Md from "@/components/games/Md";
import { btn2 } from "@/components/games/GameShell";
import type { PaperQuestion } from "@/lib/content";
import { recordEvidence } from "@/lib/evidence";
import { readSaved, toggleSaved, writeTest, type Attempt, type Test } from "@/lib/practice";
import { getTopic, resolveTopic } from "@/lib/topics";
import type { MarkResponse, Subject } from "@/types/mobic";

const clean = (s: string) => s.replace(/\s*\((?:\d+)\)\s*/g, " ").replace(/\s+([.,;:])/g, "$1").replace(/\s+/g, " ").trim();

/** Turns what the server or the network said into something a student can act on. */
export function markError(code: string | undefined, message: string | undefined): string {
  if (code === "SUPPORT") return supportMessage;
  if (code === "RATE_LIMITED") return message || "The AI marker is busy. Wait a minute and try again, or mark yourself against the mark scheme.";
  if (code === "SERVER_ERROR" && /api[_ ]?key|missing/i.test(message ?? "")) return "The AI marker isn't available right now. Check against the mark scheme and mark yourself instead.";
  if (code === "BAD_REQUEST" && /too long/i.test(message ?? "")) return "That answer is too long to mark. Keep it under 4,000 characters.";
  return "Couldn't mark that just now. Try again, or mark yourself against the mark scheme.";
}

export default function PracticePlayer({
  test,
  bank,
  subject,
  onChange,
  onExit,
  onAsk,
  onOpenTopic,
}: {
  test: Test;
  bank: PaperQuestion[];
  subject: Subject;
  onChange: (t: Test) => void;
  onExit: () => void;
  onAsk: (prompt: string) => void;
  onOpenTopic: (topicId: string) => void;
}) {
  const qs = test.qids.map((id) => bank.find((q) => q.id === id)).filter((q): q is PaperQuestion => !!q);
  const [i, setI] = useState(() => {
    const item = Number(new URLSearchParams(location.search).get("item"));
    return Number.isInteger(item) && item > 0 && item <= qs.length ? item - 1 :
      Math.max(0, qs.findIndex(q => test.attempts[q.id]?.got === undefined));
  });
  const [finished, setFinished] = useState(() => new URLSearchParams(location.search).has("review"));
  useEffect(() => {
    if (new URLSearchParams(location.search).get("test") === test.id) updateQuery({item:i+1,review:finished ? 1 : null}, true);
  }, [test.id,i,finished]);
  const [showAnswer, setShowAnswer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<string[]>(() => readSaved(subject));
  const head = useRef<HTMLHeadingElement>(null);

  const q = qs[i];
  const at: Attempt = (q && test.attempts[q.id]) || { answer: "" };
  const patch = (p: Partial<Attempt>, persist = true) => {
    if (!q) return;
    const next: Test = { ...test, attempts: { ...test.attempts, [q.id]: { ...at, ...p } } };
    onChange(next);
    if (persist) writeTest(next);
  };

  useEffect(() => {
    setShowAnswer(false);
    setError("");
    head.current?.focus();
  }, [i, finished]);

  if (!q) return <p className="text-[15px] text-[color:var(--m-muted)]">These questions are no longer available.</p>;

  const total = qs.reduce((n, x) => n + (test.attempts[x.id]?.got ?? 0), 0);
  const max = qs.reduce((n, x) => n + x.marks, 0);
  const done = qs.filter((x) => test.attempts[x.id]?.got !== undefined).length;

  const record = (got: number, by: "tutor" | "self", extra: Partial<Attempt> = {}) => {
    patch({ got, by, ...extra });
    recordEvidence({ subject, topic: q.topic, src: by === "tutor" ? "practice" : "selfmark", got, max: q.marks, ref: `practice:${test.id}:${q.id}` });
  };

  const mark = async () => {
    if (!at.answer.trim() || busy) return;
    if (needsSupport(at.answer)) { setError(supportMessage); return; }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/mark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, question: q.question, marks: q.marks, markScheme: q.markScheme, modelAnswer: q.modelAnswer, answer: at.answer }),
      });
      const r = (await res.json()) as MarkResponse;
      if ("error" in r) {
        setError(markError(r.error.code, r.error.message));
        return;
      }
      record(r.score, "tutor", { selfGot: at.by === "self" ? at.got : at.selfGot, feedback: r.feedback, improve: r.improve, points: r.points.map((p) => ({ awarded: p.awarded, comment: p.comment })) });
    } catch {
      setError("You seem to be offline. Check your connection and try again, or mark yourself against the mark scheme. That works offline.");
    } finally {
      setBusy(false);
    }
  };

  const go = (n: number) => setI(Math.max(0, Math.min(qs.length - 1, n)));

  if (finished) {
    const weak = qs
      .filter((x) => test.attempts[x.id]?.got !== undefined && (test.attempts[x.id].got ?? 0) < x.marks)
      .reduce<Record<string, number>>((m, x) => ((m[x.topic] = (m[x.topic] ?? 0) + x.marks - (test.attempts[x.id].got ?? 0)), m), {});
    const lost = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return (
      <div className="space-y-6">
        <div>
          <h2 ref={head} tabIndex={-1} className="text-2xl font-bold text-[color:var(--m-heading)] outline-none">
            {total} out of {max} marks
          </h2>
          <p className="mt-1 text-[15px] text-[color:var(--m-muted)]">{done < qs.length ? `${qs.length - done} questions weren't marked.` : "Every question is marked. Your results are in Progress."}</p>
        </div>
        <ul className="divide-y divide-[color:var(--m-border)] border-y border-[color:var(--m-border)]">
          {qs.map((x, n) => {
            const a = test.attempts[x.id];
            return (
              <li key={x.id} className="flex items-center justify-between gap-4 py-3">
                <button onClick={() => (setFinished(false), go(n))} className="min-w-0 flex-1 text-left">
                  <span className="block text-sm font-semibold text-[color:var(--m-heading)]">Question {n + 1}</span>
                  <span className="block truncate text-xs text-[color:var(--m-muted)]">{x.topic}</span>
                </button>
                <span className="shrink-0 text-sm tabular-nums text-[color:var(--m-text)]">{a?.got !== undefined ? `${a.got} / ${x.marks}` : `not marked / ${x.marks}`}</span>
              </li>
            );
          })}
        </ul>
        {lost.length > 0 && (
          <div>
            <h3 className="text-lg font-bold text-[color:var(--m-heading)]">Where marks were lost</h3>
            <ul className="mt-1 divide-y divide-[color:var(--m-border)] border-y border-[color:var(--m-border)]">
              {lost.map(([name, n]) => {
                const id = resolveTopic(subject, name);
                return (
                  <li key={name} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="min-w-0 flex-1 basis-56 text-[15px] font-medium text-[color:var(--m-heading)]">
                      {name}
                      <span className="block text-xs font-normal text-[color:var(--m-muted)]">{n} {n === 1 ? "mark" : "marks"} lost</span>
                    </span>
                    {id && getTopic(subject, id) && (
                      <button onClick={() => onOpenTopic(id)} className={btn2}>
                        Notes and next steps
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <button onClick={() => (setFinished(false), go(0))} className={btn2}>
            Review answers
          </button>
          <button onClick={onExit} className="btn-chunk">
            Back to practice
          </button>
        </div>
      </div>
    );
  }

  const isSaved = saved.includes(q.id);
  const marked = at.got !== undefined;
  // the tick boxes: what the student ticked, or (once the AI has marked) nothing until they open them
  const ticked = at.ticks ?? [];
  const selfScore = Math.min(ticked.length, q.marks);
  const selfSaved = marked && at.by === "self" && at.got === selfScore;
  const toggleTick = (n: number) => patch({ ticks: ticked.includes(n) ? ticked.filter((x) => x !== n) : [...ticked, n].sort((a, b) => a - b) });
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onExit} className="-ml-2 min-h-11 px-2 text-sm font-semibold text-[color:var(--m-accent-text)] underline underline-offset-4 hover:no-underline">
          &larr; All practice
        </button>
        <p className="text-sm text-[color:var(--m-muted)]">
          {test.name} · {done} of {qs.length} marked · <span className="tabular-nums">{total}/{max}</span> marks
        </p>
      </div>

      <nav aria-label="Questions in this test" className="flex flex-wrap gap-2">
        {qs.map((x, n) => {
          const a = test.attempts[x.id];
          const state = a?.got === undefined ? "not marked" : `${a.got} out of ${x.marks}`;
          return (
            <button
              key={x.id}
              onClick={() => go(n)}
              aria-current={n === i ? "step" : undefined}
              aria-label={`Question ${n + 1}, ${state}`}
              className={`flex h-11 min-w-11 items-center justify-center rounded-lg border-2 px-2 text-sm font-bold ${
                n === i ? "border-primary bg-primary text-white" : a?.got !== undefined ? ((a.got ?? 0) >= x.marks ? "border-[color:var(--m-good)] text-[color:var(--m-good)]" : "border-[color:var(--m-field)] text-[color:var(--m-text)]") : "border-[color:var(--m-border)] text-[color:var(--m-muted)] hover:border-primary"
              }`}
            >
              {n + 1}
              {a?.got !== undefined && n !== i && <span aria-hidden className="ml-0.5 text-xs">✓</span>}
            </button>
          );
        })}
      </nav>

      <article className="border-y border-[color:var(--m-border)] py-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 ref={head} tabIndex={-1} className="text-lg font-bold text-[color:var(--m-heading)] outline-none">
            Question {i + 1} <span className="font-normal text-[color:var(--m-muted)]">· {q.marks} {q.marks === 1 ? "mark" : "marks"}</span>
          </h2>
          <span className="min-w-0 flex-1 truncate text-xs text-[color:var(--m-muted)]">{q.topic}</span>
          <button
            onClick={() => (toggleSaved(subject, q.id), setSaved(readSaved(subject)))}
            aria-pressed={isSaved}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[color:var(--m-accent-text)] hover:underline"
          >
            <span aria-hidden>{isSaved ? "★" : "☆"}</span>
            {isSaved ? "Saved" : "Save"}
          </button>
        </div>
        <div className="text-[17px] text-[color:var(--m-heading)]">
          <Md>{q.question}</Md>
          {q.diagram && <ExamDiagram id={q.diagram} />}
        </div>
      </article>

      <div>
        <label htmlFor="pp-answer" className="text-sm font-semibold text-[color:var(--m-muted)]">
          Your answer
        </label>
        <textarea
          id="pp-answer"
          value={at.answer}
          onChange={(e) => patch({ answer: e.target.value.slice(0, 4000) }, false)}
          onBlur={() => writeTest(test)}
          rows={q.marks >= 6 ? 10 : 6}
          placeholder="Write your answer here..."
          className="mt-1 w-full rounded-lg border-2 border-[color:var(--m-field)] bg-[color:var(--m-surface)] p-3 text-base leading-relaxed text-[color:var(--m-text)] outline-none focus:border-primary"
        />
      </div>

      <section aria-label="Marking" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[color:var(--m-muted)]" role="status">
            {marked ? (
              <>
                Score <span className="text-lg tabular-nums text-[color:var(--m-heading)]">{at.got} / {q.marks}</span>{" "}
                <span className="font-normal">({at.by === "tutor" ? "marked by AI" : "marked by you"})</span>
              </>
            ) : (
              <>Not marked yet <span className="tabular-nums">— / {q.marks}</span></>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => (setShowAnswer((v) => !v), patch({ viewed: true }))} aria-expanded={showAnswer} className={showAnswer || marked ? btn2 : "btn-chunk"}>
              {showAnswer ? "Hide mark scheme" : "Check against the mark scheme"}
            </button>
            <button onClick={mark} disabled={!at.answer.trim() || busy} className={btn2 + " disabled:opacity-40"}>
              {busy ? "Marking..." : at.by === "tutor" ? "Ask AI again" : "Ask AI to mark it"}
            </button>
          </div>
        </div>
        {!showAnswer && !marked && <p className="text-xs text-[color:var(--m-muted)]">Wrote it on paper? You can go straight to the mark scheme. &ldquo;Ask AI to mark it&rdquo; sends what you typed to Google&apos;s Gemini, so keep personal details out of it.</p>}
        {error && (
          <p role="alert" className="rounded-lg border border-[color:var(--m-error-border)] bg-[color:var(--m-error-bg)] px-3 py-2 text-sm text-[color:var(--m-error-text)]">
            {error}
          </p>
        )}

        {showAnswer && (
          <div className="space-y-4 border-y border-[color:var(--m-border)] py-4">
            <div>
              <h3 id="pp-scheme" className="text-base font-bold text-[color:var(--m-heading)]">
                Mark yourself
              </h3>
              <p className="mt-0.5 text-sm text-[color:var(--m-muted)]">Tick each point your answer made. Be honest: your mark feeds your Progress page.</p>
              <ul aria-labelledby="pp-scheme" className="mt-2 space-y-0.5">
                {q.markScheme.map((pt, n) => (
                  <li key={n}>
                    <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg py-2 hover:bg-[color:var(--m-surface)]">
                      <input type="checkbox" checked={ticked.includes(n)} onChange={() => toggleTick(n)} className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--m-primary-rgb))]" />
                      <span className="min-w-0 flex-1 text-[15px] leading-snug text-[color:var(--m-text)]">
                        <Md>{clean(pt)}</Md>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p aria-live="polite" className="text-sm font-semibold text-[color:var(--m-heading)]">
                  <span className="tabular-nums">{selfScore}</span> out of {q.marks}
                  {ticked.length > q.marks && <span className="font-normal text-[color:var(--m-muted)]"> (only {q.marks} marks are available)</span>}
                </p>
                <button onClick={() => record(selfScore, "self", { ticks: ticked, feedback: undefined, improve: undefined, points: undefined, selfGot: undefined })} disabled={selfSaved} className="btn-chunk !min-h-11 !px-5 !py-2 !text-sm disabled:opacity-60">
                  {selfSaved ? "Mark saved" : "Save my mark"}
                </button>
              </div>
            </div>
            {q.modelAnswer && (
              <div>
                <h3 className="text-sm font-semibold text-[color:var(--m-muted)]">Model answer</h3>
                <div className="mt-1 text-[15px] text-[color:var(--m-text)]">
                  {q.diagram === "sketch" && <ExamDiagram id="modulus" />}
                <Md>{q.modelAnswer}</Md>
                </div>
              </div>
            )}
          </div>
        )}

        {marked && at.by === "tutor" && (
          <div className="border-l-[3px] border-primary pl-4">
            {at.selfGot !== undefined && at.selfGot !== at.got && (
              <p className="mb-2 text-sm text-[color:var(--m-text)]">
                You gave <strong>{at.selfGot}</strong>, the AI gave <strong>{at.got}</strong>. The AI&apos;s mark is the one saved.{" "}
                <button onClick={() => record(at.selfGot as number, "self", { ticks: at.ticks, feedback: undefined, improve: undefined, points: undefined, selfGot: undefined })} className="min-h-11 font-semibold text-[color:var(--m-accent-text)] underline underline-offset-4 hover:no-underline">
                  Use my mark instead
                </button>
              </p>
            )}
            {at.feedback && <p className="text-[15px] leading-relaxed text-[color:var(--m-text)]">{at.feedback}</p>}
            {at.improve && (
              <p className="mt-1 text-[15px] leading-relaxed text-[color:var(--m-text)]">
                <strong className="font-semibold text-[color:var(--m-heading)]">To gain the next mark:</strong> {at.improve}
              </p>
            )}
            {at.points && (
              <ul className="mt-3 space-y-1.5">
                {q.markScheme.map((p, n) => (
                  <li key={n} className="flex gap-2 text-sm leading-snug">
                    <span aria-hidden className={`mt-0.5 font-bold ${at.points?.[n]?.awarded ? "text-[color:var(--m-good)]" : "text-[color:var(--m-bad)]"}`}>
                      {at.points?.[n]?.awarded ? "✓" : "✗"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="sr-only">{at.points?.[n]?.awarded ? "Awarded: " : "Not awarded: "}</span>
                      <Md>{clean(p)}</Md>
                      {at.points?.[n]?.comment && <span className="block text-xs text-[color:var(--m-muted)]">{at.points[n].comment}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => onAsk(`Help me with this exam question. Don't give the full answer straight away: start with a hint.\n\n${q.question}`)} className={btn2}>
            Ask about question
          </button>
        </div>
      </section>

      <div className="flex flex-wrap justify-between gap-3 border-t border-[color:var(--m-border)] pt-4">
        <button onClick={() => go(i - 1)} disabled={i === 0} className={btn2}>
          &larr; Previous
        </button>
        {i < qs.length - 1 ? (
          <button onClick={() => go(i + 1)} className="btn-chunk">
            Next question
          </button>
        ) : (
          <button onClick={() => setFinished(true)} className="btn-chunk">
            Finish test
          </button>
        )}
      </div>
    </div>
  );
}
