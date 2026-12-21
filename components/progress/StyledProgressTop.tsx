"use client";
import { inkOn } from "@/lib/designStyle";

const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, var(--m-canvas))`;

/** Grade ladder: every grade a step, the estimate lit, the target marked. */
function Ladder({ order, lo, hi, target, fill, onFill, label }: { order: string[]; lo: string | null; hi: string | null; target: string | null; fill: string; onFill: string; label: string }) {
  const grades = order.filter((g) => g !== "U").slice().reverse();
  const a = hi ? order.indexOf(hi) : -1;
  const b = lo ? order.indexOf(lo) : -1;
  return (
    <ol className="flex w-full max-w-sm items-end gap-1.5" aria-label="Grade ladder">
      {grades.map((g, i) => {
        const idx = order.indexOf(g);
        const lit = a >= 0 && idx <= b && idx >= a;
        const h = 28 + i * 14;
        const hPhone = 22 + i * 9;
        return (
          <li key={g} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            {target === g && <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: label }}>Target</span>}
            <span className="grid h-[var(--hp)] w-full place-items-end rounded-t-lg pb-1.5 text-sm font-semibold sm:h-[var(--hd)]" style={{ ["--hp" as string]: `${hPhone}px`, ["--hd" as string]: `${h}px`, background: lit ? fill : "var(--m-track)", color: lit ? onFill : "var(--m-text)", outline: target === g ? `3px solid ${label}` : undefined, outlineOffset: 2 }}>
              <span className="w-full text-center">{g}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function StyledProgressTop({
  colour, courseName, grade, target, results, touched, total, pct,
}: {
  colour: string;
  courseName: string;
  grade: { ready: true; range: string; lo: string; hi: string; order: string[]; n: number } | { ready: false; have: number; need: number };
  target: string | null;
  results: number;
  touched: number;
  total: number;
  pct: number | null;
}) {
  const order = grade.ready ? grade.order : ["A*", "A", "B", "C", "D", "E", "U"];
  return (
    <section
      aria-label="Your grade"
      className="rounded-2xl border border-[color:var(--m-divider)] p-4 sm:p-6"
      style={{ background: tint(colour, 8) }}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 sm:gap-y-6">
        <div className="min-w-0 flex-1 basis-56">
          <h2 className="text-sm font-semibold text-[color:var(--m-muted)]">{courseName} · Grade estimate</h2>
          {grade.ready === true ? (
            <>
              <p className="mt-2 text-5xl font-semibold leading-none tracking-tight text-[color:var(--m-heading)] sm:text-6xl">{grade.range.replace(" to ", "–")}</p>
              <p className="mt-3 text-sm text-[color:var(--m-muted)]">Based on {grade.n} exam-style results. Your estimate can change.</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl font-semibold text-[color:var(--m-heading)]">{grade.have >= grade.need ? "Practise more topics" : `${grade.have} of ${grade.need} questions`}</p>
              <p className="mt-2 max-w-sm text-sm text-[color:var(--m-muted)]">Complete at least {grade.need} marked exam questions across {Math.min(3, total)} topics for a grade estimate.</p>
            </>
          )}
        </div>
        <Ladder order={order} lo={grade.ready ? grade.lo : null} hi={grade.ready ? grade.hi : null} target={target} fill={colour} onFill={inkOn(colour)} label="var(--m-heading)" />
      </div>
      <dl className={`mt-5 grid grid-cols-3 gap-2 sm:gap-5 border-t pt-4 border-[color:var(--m-border)]`}>
        {[
          ["Topics", `${touched}/${total}`],
          ["Results", String(results)],
          ["Average", pct === null ? "–" : `${pct}%`],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-medium text-[color:var(--m-muted)]">{k}</dt>
            <dd className={`mt-1 font-semibold tabular-nums leading-tight text-[color:var(--m-heading)] text-xl sm:text-2xl`}>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
