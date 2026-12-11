"use client";

import CoursePicker from "@/components/CoursePicker";
import type { Course } from "@/lib/courses";
import { NOTE_LABEL } from "@/lib/notes";
import type { Subject } from "@/types/mobic";
import { StateText } from "./ProgressView";
import { useProgress } from "./useProgress";

/** The list of revision notes for a course, one per topic. */
export default function NotesView({ courses, subject, year, onSubject, onOpenTopic }: { courses: Course[]; subject: Subject; year: 12 | 13; onSubject: (s: Subject) => void; onOpenTopic: (id: string) => void }) {
  const { strengths, units, notes } = useProgress(subject, year);
  const rule = "border-[color:var(--m-border)]";
  const written = notes ? strengths.filter((s) => notes[s.topic.id]?.status !== "blank").length : 0;
  return (
    <div className="mx-auto max-w-5xl space-y-8 2xl:max-w-6xl">
      <header>
        <h1 className="text-3xl font-bold leading-tight text-[color:var(--m-heading)]">Revision notes</h1>
        <p className="mt-1 text-[15px] text-[color:var(--m-muted)]">One page for every topic: your results, what to do next, the notes and the key terms.</p>
      </header>
      <CoursePicker courses={courses} subject={subject} onSubject={onSubject} label="Which course?" />
      <section aria-labelledby="notes-list">
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="notes-list" className="text-xl font-bold text-[color:var(--m-heading)]">
            Topics
          </h2>
          {notes && <span className="text-sm text-[color:var(--m-muted)]">{written === 0 ? "Notes are being written, topic by topic" : `${written} of ${strengths.length} written`}</span>}
        </div>
        <div className="space-y-2">
          {units.map((u) => (
            <details key={u.unit} open={units.length <= 5} className={`group border-t ${rule}`}>
              <summary className="flex min-h-12 cursor-pointer flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5">
                <span className="flex items-baseline gap-2 font-semibold leading-snug text-[color:var(--m-heading)]"><span aria-hidden className="inline-block text-xs text-[color:var(--m-muted)] transition-transform group-open:rotate-90">▶</span>{u.unit}</span>
                <span className="text-sm text-[color:var(--m-muted)]">
                  {u.topics.length} {u.topics.length === 1 ? "topic" : "topics"}
                  {notes ? ` · ${u.topics.filter((t) => notes[t.topic.id]?.status !== "blank").length} notes written` : ""}
                </span>
              </summary>
              <ul className={`border-t xl:grid xl:grid-cols-2 xl:gap-x-12 ${rule}`}>
                {u.topics.map((s) => {
                  const n = notes?.[s.topic.id];
                  return (
                    <li key={s.topic.id} className={`border-b ${rule}`}>
                      <button onClick={() => onOpenTopic(s.topic.id)} className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5 text-left hover:bg-[color:var(--m-surface)]">
                        <span className="min-w-0 flex-1 basis-64 font-medium leading-snug text-[color:var(--m-heading)]">{s.topic.name}</span>
                        <span className="flex shrink-0 items-center gap-4 text-sm">
                          <span className="text-[color:var(--m-muted)]">{n ? NOTE_LABEL[n.status] : ""}</span>
                          <StateText s={s} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
