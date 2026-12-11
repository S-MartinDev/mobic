"use client";

import { GAMES, gameSupports } from "@/lib/games";
import { getSubject } from "@/lib/subjects";
import type { Course } from "@/lib/courses";
import type { Subject } from "@/types/mobic";

/**
 * Games landing page: choose a course (the open one is already chosen), then pick a game.
 * Which games exist, and for which subjects, comes from content/games.json.
 */
export default function GamesHub({
  courses,
  subject,
  onSubject,
  onPlay,
}: {
  courses: Course[];
  subject: Subject;
  onSubject: (s: Subject) => void;
  onPlay: (gameId: string, subject: Subject) => void;
}) {
  const info = getSubject(subject);
  const rule = "border-[color:var(--m-border)]";
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h1 className="text-3xl font-bold leading-tight text-[color:var(--m-heading)]">Games</h1>
        <p className="mt-1 text-[15px] text-[color:var(--m-muted)]">Revise by playing. Every game uses questions from the course you pick.</p>
      </header>

      <section aria-labelledby="games-course-h">
        <h2 id="games-course-h" className="mb-2 text-sm font-semibold text-[color:var(--m-muted)]">
          Which course are you revising?
        </h2>
        <div role="group" aria-labelledby="games-course-h" className="flex flex-wrap gap-2">
          {courses.map((c) => {
            const s = getSubject(c.subject);
            const on = c.subject === subject;
            return (
              <button
                key={c.subject}
                onClick={() => onSubject(c.subject)}
                aria-pressed={on}
                className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${
                  on
                    ? "border-primary bg-primary/10 text-[color:var(--m-heading)]"
                    : "border-[color:var(--m-border)] text-[color:var(--m-muted)] hover:border-[color:var(--m-border-strong)] hover:text-[color:var(--m-text)]"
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

      <section aria-labelledby="games-list-h">
        <h2 id="games-list-h" className="mb-1 text-xl font-bold text-[color:var(--m-heading)]">
          Pick a game
        </h2>
        <ul className={`divide-y border-y ${rule} divide-[color:var(--m-border)]`}>
          {GAMES.map((g) => {
            const supported = gameSupports(g, subject);
            const playable = g.status === "available" && supported;
            return (
              <li key={g.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
                <div className="min-w-0 flex-1 basis-64">
                  <h3 className="text-lg font-semibold text-[color:var(--m-heading)]">{g.title}</h3>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-[color:var(--m-text)]">{g.blurb}</p>
                  <p className="mt-1 text-xs text-[color:var(--m-muted)]">
                    {g.minutes} · {g.mode}
                  </p>
                </div>
                {playable ? (
                  <button onClick={() => onPlay(g.id, subject)} className="btn-chunk shrink-0" aria-label={`Play ${g.title} with ${info.name}`}>
                    Play
                  </button>
                ) : (
                  <p className="shrink-0 text-sm text-[color:var(--m-muted)]">{g.status === "soon" ? "Coming soon" : `Not available for ${info.name} yet`}</p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
