"use client";

import { useState } from "react";
import type { TopicStrength, UnitStrength, State } from "@/lib/strengths";
import { STATE_LABEL } from "@/lib/strengths";
import { unitLabel } from "@/lib/unitNames";

export interface TreeCounts {
  questions: number;
  notes: boolean;
  read: boolean;
}

const RING: Record<State, string> = { none: "var(--m-track)", thin: "var(--m-faint)", needs: "var(--m-bad)", getting: "#B45309", strong: "var(--m-good)" };

/** A small progress ring: the arc is the topic's score, the colour its state. The state is also in the accessible name. */
export function Ring({ s, size = 22 }: { s: { state: State; pct: number | null; n?: number }; size?: number }) {
  const r = size / 2 - 2.5;
  const c = 2 * Math.PI * r;
  const frac = s.pct !== null ? s.pct / 100 : s.n ? 0.12 : 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--m-track)" strokeWidth="3" />
      {frac > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={RING[s.state]} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${c * frac} ${c}`} />}
    </svg>
  );
}

/** With a checkbox beside it, a ring would be a second circle to decode: show the topic's state as a small dot instead. */
function Dot({ s }: { s: { state: State } }) {
  return <span aria-hidden className="mx-1 size-2 shrink-0 rounded-full" style={{ background: s.state === "none" ? "transparent" : RING[s.state] }} />;
}

/**
 * The course's units and topics as one list with progress rings. Used by Notes and Practice.
 * mode "single": pick one topic. mode "multi": tick several (and whole units).
 */
export default function TopicTree({
  units,
  mode,
  selected,
  onPick,
  onToggle,
  counts,
  countLabel,
  activeUnit,
  heading,
}: {
  units: UnitStrength[];
  mode: "single" | "multi";
  selected: string[];
  onPick?: (id: string) => void;
  onToggle?: (ids: string[], on: boolean) => void;
  counts?: Record<string, TreeCounts>;
  countLabel?: "questions" | "notes";
  activeUnit?: string;
  heading?: string;
}) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const term = query.trim().toLowerCase();
  const matches = units.map((unit) => ({
    ...unit,
    topics: unit.topics.filter(({ topic }) => !term || unit.unit.toLowerCase().includes(term) || topic.name.toLowerCase().includes(term)),
  })).filter((unit) => unit.topics.length);
  const isOpen = (u: UnitStrength) => openMap[u.unit] ?? (units.length <= 4 || u.topics.some((t) => selected.includes(t.topic.id)) || u.unit === activeUnit);
  return (
    <nav aria-label={heading ?? "Topics"} className="space-y-1.5 [overflow-wrap:anywhere]">
      <input className="m-search mb-2" type="search" placeholder="Find a topic" aria-label="Find a topic"
        value={query} onChange={(event) => { setQuery(event.target.value); setFolded({}); }} />
      {term && <p role="status" className="pb-2 text-sm text-[color:var(--m-muted)]">
        {matches.length ? `Matching topics: ${matches.reduce((sum, u) => sum + u.topics.length, 0)}` : "No topics found. Try a different name or number."}
      </p>}
      {matches.map((u) => {
        const open = term ? !folded[u.unit] : isOpen(u);
        const toggleUnit = () => {
          if (term) setFolded((m) => ({ ...m, [u.unit]: open }));
          else setOpenMap((m) => ({ ...m, [u.unit]: !open }));
        };
        const ids = u.topics.map((t) => t.topic.id);
        const allOn = ids.every((id) => selected.includes(id));
        const someOn = ids.some((id) => selected.includes(id));
        const total = counts ? u.topics.reduce((n, t) => n + (countLabel === "notes" ? (counts[t.topic.id]?.notes ? 1 : 0) : counts[t.topic.id]?.questions ?? 0), 0) : 0;
        return (
          <section key={u.unit} className="border-t border-[color:var(--m-border)]">
            <div className="flex items-center gap-1">
              {mode === "multi" && (
                <input
                  type="checkbox"
                  checked={allOn}
                  ref={(el) => {
                    if (el) el.indeterminate = !allOn && someOn;
                  }}
                  onChange={(e) => onToggle?.(ids, e.target.checked)}
                  aria-label={`Select every ${term ? "matching " : ""}topic in ${u.unit}`}
                  className="m-check"
                />
              )}
              <button onClick={toggleUnit} aria-expanded={open} className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1 py-2 text-left transition-colors hover:bg-[color:var(--m-track)]">
                {mode === "multi" ? <Dot s={u} /> : <Ring s={u} size={26} />}
                <span className="min-w-0 flex-1">
                  <span title={u.unit} className="block font-semibold leading-snug text-[color:var(--m-heading)]">{unitLabel(u.unit)}</span>
                  <span className="block text-xs text-[color:var(--m-muted)]">
                    {u.topics.length} {u.topics.length === 1 ? "topic" : "topics"}
                    {counts ? ` · ${total} ${countLabel === "notes" ? "notes written" : "questions"}` : ""}
                  </span>
                </span>
                <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-[color:var(--m-muted)] transition-transform ${open ? "rotate-90" : ""}`}>
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            </div>
            {open && (
              <ul className="pb-2 pl-1">
                {u.topics.map((t: TopicStrength) => {
                  const on = selected.includes(t.topic.id);
                  const c = counts?.[t.topic.id];
                  const label = `${t.topic.name}. ${STATE_LABEL[t.state]}${t.pct !== null ? `, ${t.pct} percent` : ""}${c?.notes ? (c.read ? ". Notes read" : ". Notes written") : ""}`;
                  return (
                    <li key={t.topic.id} className="flex items-center gap-1">
                      {mode === "multi" && (
                        <input type="checkbox" checked={on} onChange={(e) => onToggle?.([t.topic.id], e.target.checked)} aria-label={label} className="m-check" />
                      )}
                      <button
                        onClick={() => (mode === "multi" ? onToggle?.([t.topic.id], !on) : onPick?.(t.topic.id))}
                        aria-current={mode === "single" && on ? "true" : undefined}
                        aria-label={mode === "multi" ? undefined : label}
                        className={`flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg py-1.5 pl-2.5 pr-2 text-left text-[14.5px] leading-snug transition ${
                          mode === "single" && on ? "bg-primary/10 font-semibold text-[color:var(--m-heading)]" : "text-[color:var(--m-text)] hover:bg-[color:var(--m-surface)]"
                        }`}
                      >
                        {mode === "multi" ? <Dot s={t} /> : <Ring s={t} />}
                        <span className="min-w-0 flex-1">{t.topic.name}</span>
                        {c && countLabel === "questions" && c.questions > 0 && <span className="shrink-0 text-xs tabular-nums text-[color:var(--m-muted)]">{c.questions}</span>}
                        {c?.read && (
                          <span aria-hidden className="shrink-0 text-xs font-bold text-[color:var(--m-good)]">
                            ✓
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}
