"use client";
import { useSearchParams } from "next/navigation";
import { getSubject, SUBJECT_LIST } from "@/lib/subjects";
import { navigate, pageUrl } from "@/lib/routes";
import type { Subject } from "@/types/mobic";
import type { SceneKey } from "@/lib/blitz";
import BlitzBoard from "./BlitzBoard";

export default function Leaderboard({subject, year}: {subject:Subject; year: number}) {
  const params = useSearchParams();
  const mode = params.get("mode") === "sudden" ? "sudden" : "sprint";
  const course = getSubject(subject);
  return <section className="m-page mx-auto max-w-2xl space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="m-title">Blitz leaderboard</h1>
      <button className="btn-chunk" onClick={() => navigate(pageUrl("blitz",subject,year,{mode}))}>Play Blitz</button>
    </div>
    <div className="flex flex-wrap gap-2">{SUBJECT_LIST.map(s =>
      <button key={s.id} aria-pressed={subject === s.id} className="min-h-11 rounded-full bg-[color:var(--m-track)] px-4 text-sm font-semibold aria-pressed:bg-primary aria-pressed:text-white"
        onClick={() => navigate(pageUrl("leaderboard",s.id,year,{mode}))}>{s.name}</button>
    )}</div>
    <BlitzBoard scene={course.game.scene as SceneKey} mode={mode} label={course.name} />
  </section>;
}
