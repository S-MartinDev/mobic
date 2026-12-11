"use client";

import { getSubject } from "@/lib/subjects";
import type { Course } from "@/lib/courses";
import type { Subject } from "@/types/mobic";

/** The "which course?" buttons used on the Games, Progress and Notes pages. */
export default function CoursePicker({ courses, subject, onSubject, label = "Which course are you revising?" }: { courses: Course[]; subject: Subject; onSubject: (s: Subject) => void; label?: string }) {
  const info = getSubject(subject);
  return (
    <section aria-labelledby="course-pick-h">
      <h2 id="course-pick-h" className="mb-2 text-sm font-semibold text-[color:var(--m-muted)]">
        {label}
      </h2>
      <div role="group" aria-labelledby="course-pick-h" className="flex flex-wrap gap-2">
        {courses.map((c) => {
          const s = getSubject(c.subject);
          const on = c.subject === subject;
          return (
            <button
              key={c.subject}
              onClick={() => onSubject(c.subject)}
              aria-pressed={on}
              className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${
                on ? "border-primary bg-primary/10 text-[color:var(--m-heading)]" : "border-[color:var(--m-border)] text-[color:var(--m-muted)] hover:border-[color:var(--m-border-strong)] hover:text-[color:var(--m-text)]"
              }`}
            >
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: s.colour }} />
              {s.name}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-[color:var(--m-muted)]">{info.fullName}</p>
    </section>
  );
}
