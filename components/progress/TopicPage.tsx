"use client";

import { useState } from "react";
import Md from "@/components/games/Md";
import { writeRating, type Rating } from "@/lib/evidence";
import { NOTE_LABEL } from "@/lib/notes";
import { stepsFor } from "@/lib/nextSteps";
import { why } from "@/lib/strengths";
import { getTopic } from "@/lib/topics";
import type { Subject } from "@/types/mobic";
import { StateText, StrengthBar, type ProgressActions } from "./ProgressView";
import { useProgress } from "./useProgress";

const RATINGS: { id: Rating; label: string }[] = [
  { id: "shaky", label: "Shaky" },
  { id: "ok", label: "OK" },
  { id: "confident", label: "Confident" },
];

export default function TopicPage({ subject, year, topicId, from, onBack, actions }: { subject: Subject; year: 12 | 13; topicId: string; from: "progress" | "notes"; onBack: () => void; actions: ProgressActions }) {
  const { strengths, content, notes, terms, refresh } = useProgress(subject, year);
  const topic = getTopic(subject, topicId);
  const s = strengths.find((x) => x.topic.id === topicId);
  const [saidSaved, setSaid] = useState("");
  if (!topic || !s) return null;

  const note = notes?.[topicId];
  const steps = content ? stepsFor(s, content[topicId]) : [];
  const topicTerms = terms.filter((t) => t.topic === topicId);
  const rule = "border-[color:var(--m-border)]";

  const rate = (r: Rating) => {
    writeRating(subject, topicId, s.rating === r ? null : r);
    setSaid(s.rating === r ? "Rating cleared." : `Saved: you feel ${r === "ok" ? "OK" : r} about this topic.`);
    refresh();
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-y-8 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-x-12 2xl:max-w-6xl">
      <div className="xl:col-span-2">
        <button onClick={onBack} className="-ml-2 min-h-11 px-2 text-sm font-semibold text-[color:var(--m-accent-text)] underline underline-offset-4 hover:no-underline">
          &larr; Back to {from === "notes" ? "Notes" : "Progress"}
        </button>
        <h1 className="mt-1 text-3xl font-bold leading-tight text-[color:var(--m-heading)]">{topic.name}</h1>
        <p className="mt-1 text-sm text-[color:var(--m-muted)]">{topic.unit} · {topic.year === 12 ? "Year 12 and Year 13" : "Year 13"}</p>
      </div>

      <div className="space-y-8 xl:col-start-2 xl:row-start-2 xl:self-start">
      <section aria-labelledby="tp-where" className={`border-y py-5 ${rule}`}>
        <h2 id="tp-where" className="text-sm font-semibold text-[color:var(--m-muted)]">
          Where you are
        </h2>
        <p className="mt-1 text-xl">
          <StateText s={s} />
          {s.pct !== null && <span className="ml-2 tabular-nums text-[color:var(--m-muted)]">{s.pct}%</span>}
        </p>
        <div className="mt-2 max-w-sm">
          <StrengthBar s={s} />
        </div>
        <p className="mt-2 text-[15px] text-[color:var(--m-text)]">{why(s)}</p>
        {s.mismatch === "under" && <p className="mt-1 text-sm text-[color:var(--m-muted)]">You said this feels shaky, but your results are strong. Nice work.</p>}

        <fieldset className="mt-4">
          <legend className="text-sm font-semibold text-[color:var(--m-muted)]">How do you feel about this topic?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {RATINGS.map((r) => (
              <button
                key={r.id}
                onClick={() => rate(r.id)}
                aria-pressed={s.rating === r.id}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium ${s.rating === r.id ? "border-primary bg-primary/10 text-[color:var(--m-heading)]" : "border-[color:var(--m-field)] text-[color:var(--m-muted)] hover:border-primary"}`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <p role="status" className="mt-1 min-h-[1.25rem] text-xs text-[color:var(--m-muted)]">
            {saidSaved}
          </p>
        </fieldset>
      </section>

      <section aria-labelledby="tp-steps">
        <h2 id="tp-steps" className="mb-1 text-xl font-bold text-[color:var(--m-heading)]">
          Next steps
        </h2>
        {!content ? (
          <p role="status" className="text-[15px] text-[color:var(--m-muted)]">
            Loading...
          </p>
        ) : (
          <ol className={`divide-y border-y ${rule} divide-[color:var(--m-border)]`}>
            {steps.map((st, i) => (
              <li key={st.kind} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3.5">
                <span className="w-5 shrink-0 text-sm font-semibold tabular-nums text-[color:var(--m-muted)]" aria-hidden>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-semibold leading-snug text-[color:var(--m-heading)]">{st.label}</p>
                  <p className="text-sm text-[color:var(--m-muted)]">{st.detail}</p>
                </div>
                {st.kind === "notes" ? (
                  <a href="#tp-notes" className="inline-flex min-h-11 items-center rounded-lg border border-[color:var(--m-field)] px-4 text-sm font-semibold hover:border-primary">
                    Jump to notes
                  </a>
                ) : (
                  <button onClick={() => actions.onStep(st.kind, topicId)} className="btn-chunk shrink-0 !px-4 !py-2 !text-sm" aria-label={`${st.label}: start`}>
                    Start
                  </button>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      </div>

      <div className="space-y-8 xl:col-start-1 xl:row-start-2">
      <section id="tp-notes" aria-labelledby="tp-notes-h" className="scroll-mt-4">
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="tp-notes-h" className="text-xl font-bold text-[color:var(--m-heading)]">
            Revision notes
          </h2>
          {note && <span className="text-sm text-[color:var(--m-muted)]">{note.status === "reviewed" ? `${NOTE_LABEL.reviewed}: ${note.reviewedBy}` : NOTE_LABEL[note.status]}</span>}
        </div>
        {!note ? (
          <p role="status" className="border-y py-4 text-[15px] text-[color:var(--m-muted)] border-[color:var(--m-border)]">
            Loading...
          </p>
        ) : note.status === "blank" ? (
          <div className={`border-y py-5 ${rule}`}>
            <p className="font-semibold text-[color:var(--m-heading)]">Notes for this topic are on the way.</p>
            <p className="mt-1 text-[15px] text-[color:var(--m-text)]">In the meantime, the key terms and next steps on this page cover the essentials. You can also ask the tutor to teach it.</p>
            <button onClick={() => actions.onStep("tutor", topicId)} className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-[color:var(--m-field)] px-4 text-sm font-semibold hover:border-primary">
              Ask the tutor to teach this topic
            </button>
          </div>
        ) : (
          <div className={`border-y py-5 text-[16px] ${rule}`}>
            {note.status === "draft" && <p className="mb-3 text-sm font-semibold text-[color:var(--m-muted)]">Draft: not yet checked by a teacher.</p>}
            <Md>{note.body}</Md>
          </div>
        )}
      </section>

      {topicTerms.length > 0 && (
        <section aria-labelledby="tp-terms">
          <h2 id="tp-terms" className="mb-1 text-xl font-bold text-[color:var(--m-heading)]">
            Key terms
          </h2>
          <dl className={`divide-y border-y ${rule} divide-[color:var(--m-border)]`}>
            {topicTerms.map((t) => (
              <div key={t.term} className="py-3">
                <dt className="font-semibold text-[color:var(--m-heading)]">{t.term}</dt>
                <dd className="mt-0.5 text-[15px] text-[color:var(--m-text)]">{t.definition}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      </div>
    </div>
  );
}
