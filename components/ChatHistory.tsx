"use client";

import { useMemo, useState } from "react";
import { SUBJECT_LIST } from "@/lib/subjects";
import type { Subject } from "@/types/mobic";

export type HistoryChat = { id: string; title: string; subject: Subject; updatedAt: number };

/** An old saved chat can name a subject that no longer exists, so never throw on it. */
const subjectOf = (id: string) => SUBJECT_LIST.find((s) => s.id === id) ?? { name: "Chat", colour: "#6B7280" };

const DAY = 86_400_000;
const startOfDay = (t: number) => new Date(t).setHours(0, 0, 0, 0);

/** Today / Yesterday / Earlier, newest first (the list arrives newest first already). */
function group(chats: HistoryChat[], now: number) {
  const today = startOfDay(now);
  const out: { label: string; items: HistoryChat[] }[] = [];
  for (const c of chats) {
    const d = startOfDay(c.updatedAt);
    const label = d >= today ? "Today" : d >= today - DAY ? "Yesterday" : "Earlier";
    const last = out[out.length - 1];
    if (last && last.label === label) last.items.push(c);
    else out.push({ label, items: [c] });
  }
  return out;
}

const when = (t: number, now: number) => {
  const d = new Date(t);
  return startOfDay(t) >= startOfDay(now) - DAY && startOfDay(t) <= startOfDay(now)
    ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

/**
 * The saved chats, grouped by day, with search. Used as a column beside the conversation on wide screens
 * and inside a bottom sheet on phones. It scrolls inside its own box, so the page never gets a second scroller.
 */
export default function ChatHistory({
  chats,
  activeId,
  onOpen,
  onDelete,
  onNew,
  headingId,
  sheet,
  onClose,
}: {
  chats: HistoryChat[];
  activeId: string | null;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
  headingId: string;
  sheet?: boolean;
  onClose?: () => void;
}) {
  const [q, setQ] = useState("");
  const now = Date.now();
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return needle ? chats.filter((c) => c.title.toLowerCase().includes(needle) || subjectOf(c.subject).name.toLowerCase().includes(needle)) : chats;
  }, [chats, q]);
  const groups = useMemo(() => group(shown, now), [shown, now]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={`flex shrink-0 items-center justify-between gap-2 px-4 pb-2 ${sheet ? "pt-3" : "pt-4"}`}>
        <h2 id={headingId} className="text-[15px] font-bold text-[color:var(--m-heading)]">
          Chats
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={onNew} className="min-h-8 whitespace-nowrap rounded-lg border border-[color:var(--m-border)] px-3 py-1 text-xs font-semibold text-[color:var(--m-text)] transition hover:bg-[color:var(--m-track)]">
            New chat
          </button>
          {sheet && (
            <button autoFocus onClick={onClose} className="min-h-8 rounded-lg px-2.5 py-1 text-xs font-semibold text-[color:var(--m-muted)] transition hover:text-[color:var(--m-text)]">
              Close
            </button>
          )}
        </div>
      </div>

      {chats.length > 0 && (
        <div className="shrink-0 px-4 pb-2">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search your chats"
            placeholder="Search chats"
            className="w-full rounded-[10px] border border-[color:var(--m-border)] bg-transparent px-3 py-2 text-[13px] text-[color:var(--m-text)] outline-none placeholder:text-[color:var(--m-faint)] focus:border-primary/70 focus:ring-2 focus:ring-primary/20"
          />
        </div>
      )}

      <div tabIndex={0} role="region" aria-labelledby={headingId} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3">
        {chats.length === 0 ? (
          <p className="px-4 py-3 text-[13px] leading-relaxed text-[color:var(--m-faint)]">Your conversations are saved here. Ask the tutor a question to start one.</p>
        ) : shown.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-[color:var(--m-faint)]">No chats match “{q.trim()}”.</p>
        ) : (
          groups.map((g) => (
            <section key={g.label} aria-label={g.label}>
              <div className="px-4 pb-1 pt-3 text-xs font-semibold text-[color:var(--m-faint)]">{g.label}</div>
              <ul>
                {g.items.map((c) => {
                  const s = subjectOf(c.subject);
                  return (
                    <li key={c.id} className="group relative">
                      <button
                        onClick={() => onOpen(c.id)}
                        aria-current={c.id === activeId ? "true" : undefined}
                        className={`w-full border-l-[3px] py-2 pl-[13px] pr-10 text-left transition ${
                          c.id === activeId ? "border-primary bg-primary/10" : "border-transparent hover:bg-[color:var(--m-track)]"
                        } ${sheet ? "py-2.5" : ""}`}
                      >
                        <span className={`block truncate text-[color:var(--m-text)] ${sheet ? "text-[15px]" : "text-[13.5px]"}`}>{c.title}</span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[color:var(--m-faint)]">
                          <span aria-hidden className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: s.colour }} />
                          <span className="truncate">
                            {s.name} · {when(c.updatedAt, now)}
                          </span>
                        </span>
                      </button>
                      <button
                        onClick={() => onDelete(c.id)}
                        aria-label={`Delete chat: ${c.title}`}
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[color:var(--m-faint)] transition hover:bg-[color:var(--m-track)] hover:text-[color:var(--m-text)] focus:opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                          <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
