"use client";
import type { ReactNode } from "react";
import type { Subject } from "@/types/mobic";
import { inkOn, type DesignStyle } from "@/lib/designStyle";
import type { CourseSummary } from "./useSummaries";

export interface HomeCourse {
  id: Subject;
  name: string;
  code: string;
  colour: string;
  yearLabel: string;
  papers: { n: number; avg: number; grade: string };
}

export function Ring({ pct, colour, size = 76, stroke = 9, label, ink }: { pct: number; colour: string; size?: number; stroke?: number; label?: ReactNode; ink?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={ink ? ink : "var(--m-track)"} strokeOpacity={ink ? 0.25 : 1} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={ink ?? colour} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, pct)) / 100)} />
      </svg>
      <span className="absolute text-sm font-bold tabular-nums" style={{ color: ink ?? "var(--m-heading)" }}>{label ?? `${Math.round(pct)}%`}</span>
    </span>
  );
}

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function WeekStrip({ week, variant }: { week: number[]; variant: DesignStyle }) {
  const max = Math.max(1, ...week);
  const today = new Date().getDay();
  const total = week.reduce((a, b) => a + b, 0);
  return (
    <div role="img" aria-label={`${total} ${total === 1 ? "result" : "results"} in the last 7 days`} className="flex items-end gap-1.5">
      {week.map((n, i) => (
        <span key={i} className="flex flex-col items-center gap-1">
          <span
            className={`block w-3.5 ${variant === "tonal" ? "rounded-full" : "rounded-full"}`}
            style={{ height: 6 + (n / max) * 26, background: n ? "var(--m-heading)" : "var(--m-track)" }}
          />
          <span className="text-[10px] font-semibold text-[color:var(--m-muted)]">{DAYS[(today - 6 + i + 14) % 7]}</span>
        </span>
      ))}
    </div>
  );
}

const tint = (c: string, pct: number) => `color-mix(in srgb, ${c} ${pct}%, var(--m-canvas))`;

export default function StyledHome({
  variant, name, greeting, courses, summaries, week, streak, papersDone, focus, lastChat, onAsk, onOpenChat, onOpenTopic, onPractise, onManageCourses, onGo,
}: {
  variant: "tonal" | "editorial";
  name: string;
  greeting: string;
  courses: HomeCourse[];
  summaries: CourseSummary[];
  week: number[];
  streak: number;
  papersDone: number;
  focus: { id: string; name: string; why: string } | null;
  lastChat: { title: string } | null;
  onAsk: () => void;
  onOpenChat: () => void;
  onOpenTopic: (id: string) => void;
  onPractise: (s: Subject) => void;
  onManageCourses: () => void;
  onGo: (v: "exam" | "games" | "notes" | "practice" | "progress") => void;
}) {
  const ed = variant === "editorial";
  const first = focus ? { eyebrow: "Today", title: focus.name, body: focus.why, cta: "See steps", run: () => onOpenTopic(focus.id) } : lastChat ? { eyebrow: "Pick up where you left off", title: lastChat.title, body: "", cta: "Continue", run: onOpenChat } : { eyebrow: "Start here", title: "Ask anything, get it marked", body: "Your tutor knows your course. Ask a question or paste an answer.", cta: "Ask a question", run: onAsk };
  const lead = courses.find((c) => summaries.find((s) => s.subject === c.id)?.next?.id === focus?.id) ?? courses[0];
  const quick: { v: "exam" | "games" | "notes" | "practice" | "progress"; label: string }[] = [
    { v: "practice", label: "Practice" }, { v: "exam", label: "Papers" }, { v: "notes", label: "Notes" }, { v: "games", label: "Games" },
  ];

  return (
    <div className={ed ? "space-y-12" : "space-y-8"}>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          {!ed && <p className="mb-1 text-sm text-[color:var(--m-muted)]">{streak > 0 ? `${streak} day streak${papersDone ? ` · ${papersDone} ${papersDone === 1 ? "paper" : "papers"} done` : ""}` : "Ready when you are"}</p>}
          <h1 className={ed ? "text-5xl font-extrabold leading-[1.02] tracking-tight text-[color:var(--m-heading)] sm:text-7xl" : "text-4xl font-bold leading-tight text-[color:var(--m-heading)]"}>
            {greeting}{name ? `, ${name}` : ""}
          </h1>
        </div>
        <div className="flex items-end gap-6">
          <WeekStrip week={week} variant={variant} />
          {ed && streak > 0 && (
            <div className="text-right">
              <p className="text-5xl font-extrabold leading-none tabular-nums text-[color:var(--m-heading)]">{streak}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-[color:var(--m-muted)]">day streak</p>
            </div>
          )}
        </div>
      </header>

      {/* One thing to do now */}
      <section
        aria-labelledby="today-h"
        className={ed ? "rounded-[2rem] px-6 py-8 sm:px-10 sm:py-12" : "rounded-3xl px-6 py-7 sm:px-9 sm:py-9"}
        style={{ background: tint(lead?.colour ?? "#6366F1", ed ? 16 : 13) }}
      >
        <p id="today-h" className={`text-sm font-bold ${ed ? "uppercase tracking-widest" : ""}`} style={{ color: "var(--m-muted)" }}>
          {first.eyebrow}{focus && lead ? ` · ${lead.name}` : ""}
        </p>
        <p className={ed ? "mt-3 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[color:var(--m-heading)] sm:text-6xl" : "mt-2 max-w-2xl text-3xl font-bold leading-tight text-[color:var(--m-heading)] sm:text-4xl"}>
          {first.title}
        </p>
        {first.body && <p className="mt-3 max-w-xl text-base text-[color:var(--m-text)]">{first.body}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={first.run} className="btn-chunk">{first.cta}</button>
          {focus && (
            <button
              onClick={() => lead && onPractise(lead.id)}
              className="inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold text-[color:var(--m-heading)] hover:brightness-95"
              style={{ background: tint(lead?.colour ?? "#6366F1", 26) }}
            >
              Practise this subject
            </button>
          )}
        </div>
      </section>

      <section aria-labelledby="subj-h">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <h2 id="subj-h" className={ed ? "text-sm font-bold uppercase tracking-widest text-[color:var(--m-heading)]" : "text-xl font-bold text-[color:var(--m-heading)]"}>Your subjects</h2>
          <button onClick={onManageCourses} className="min-h-10 text-sm font-semibold text-[color:var(--m-accent-text)] underline underline-offset-4 hover:no-underline">Add or change</button>
        </div>
        <ul className="divide-y divide-[color:var(--m-border)] border-y border-[color:var(--m-border)]">
          {courses.map((c) => {
            const s = summaries.find((x) => x.subject === c.id);
            const coverage = Math.round((s?.coverage ?? 0) * 100);
            const big = s?.grade ? s.grade.replace(" to ", "–") : c.papers.n ? c.papers.grade : null;
            const go = () => (s?.next ? onOpenTopic(s.next.id) : onPractise(c.id));
            return (
              <li key={c.id}>
                <button onClick={go} className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 rounded-2xl px-2 py-4 text-left hover:bg-[color:var(--m-surface)] sm:grid-cols-[auto_minmax(0,1fr)_7rem_minmax(0,1.2fr)_auto] sm:gap-x-6">
                  <Ring pct={coverage} colour={c.colour} size={56} stroke={7} />
                  <span className="min-w-0">
                    <span className="block text-lg font-bold leading-tight text-[color:var(--m-heading)]">{c.name}</span>
                    <span className="block text-xs text-[color:var(--m-muted)]">{c.code} · {c.yearLabel}</span>
                  </span>
                  <span className="text-right sm:text-left">
                    <span className="block text-3xl font-bold leading-none tabular-nums text-[color:var(--m-heading)]">{big ?? "–"}</span>
                    <span className="mt-1 block text-[11px] text-[color:var(--m-muted)]">{big ? (s?.target ? `target ${s.target}` : s?.grade ? "estimate" : "from papers") : "no estimate"}</span>
                  </span>
                  <span className="col-span-3 min-w-0 truncate text-sm font-semibold text-[color:var(--m-accent-text)] sm:col-span-1">{s?.next ? `Next: ${s.next.name}` : `Practise ${c.name}`}</span>
                  <span aria-hidden className="hidden text-[color:var(--m-muted)] transition group-hover:translate-x-0.5 sm:block">→</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="More to do" className="md:hidden">
        <ul className="flex flex-wrap gap-x-6">
          {quick.map((q) => (
            <li key={q.v}>
              <button onClick={() => onGo(q.v)} className="min-h-12 text-sm font-semibold text-[color:var(--m-accent-text)] underline underline-offset-4 hover:no-underline">{q.label}</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
