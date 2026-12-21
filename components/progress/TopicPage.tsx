"use client";

import { useEffect, useRef, useState } from "react";
import Md from "@/components/games/Md";
import { writeRating, type Rating } from "@/lib/evidence";
import { NOTE_LABEL, setNoteRead } from "@/lib/notes";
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

export default function TopicPage({ subject, year, topicId, from, onBack, actions, embedded = false, onChange, next }: { subject: Subject; year: 12 | 13; topicId: string; from: "progress" | "notes"; onBack: () => void; actions: ProgressActions; embedded?: boolean; onChange?: () => void; next?: { name: string; go: () => void } }) {
  const { strengths, content, notes, terms, refresh, counts } = useProgress(subject, year);
  const noteRef = useRef<HTMLDivElement>(null);
  const topic = getTopic(subject, topicId);
  const s = strengths.find((x) => x.topic.id === topicId);
  const [saidSaved, setSaid] = useState("");
  const [outline, setOutline] = useState<{ id: string; text: string }[]>([]);
  const [activeSec, setActiveSec] = useState("");
  const noteBody = notes?.[topicId]?.body ?? "";

  // "On this page": the note's section headings, with the one being read highlighted
  useEffect(() => {
    const root = noteRef.current;
    if (!root) {
      setOutline([]);
      return;
    }
    const hs = Array.from(root.querySelectorAll<HTMLElement>("h2"));
    hs.forEach((h, i) => {
      h.id = `sec-${i}`;
      h.tabIndex = -1;
    });
    setOutline(hs.map((h, i) => ({ id: `sec-${i}`, text: h.textContent ?? "" })));
    setActiveSec(hs[0] ? "sec-0" : "");
    if (hs.length < 2 || typeof IntersectionObserver === "undefined") return;
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? seen.add : seen.delete).call(seen, e.target.id);
        // the heading nearest the top of the screen that has been passed
        const above = hs.filter((h) => h.getBoundingClientRect().top < window.innerHeight * 0.35);
        const cur = above.length ? above[above.length - 1] : hs[0];
        setActiveSec(cur.id);
      },
      { root: root.closest(".m-scroll"), rootMargin: "0px 0px -65% 0px", threshold: [0, 1] },
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [noteBody, topicId]);
  if (!topic)
    return (
      <div className="m-page space-y-3">
        <h1 className="text-2xl font-bold text-[color:var(--m-heading)]">That topic isn't in this course</h1>
        <button type="button" onClick={onBack} className="min-h-11 rounded-full border-2 border-[color:var(--m-field)] px-4 text-sm font-semibold text-[color:var(--m-text)]">
          Go back
        </button>
      </div>
    );
  if (!s) return null;

  const note = notes?.[topicId];
  const steps = content ? stepsFor(s, content[topicId]).filter((st) => st.kind !== "notes") : [];
  const topicTerms = terms.filter((t) => t.topic === topicId);
  const rule = "border-[color:var(--m-border)]";

  const rate = (r: Rating) => {
    writeRating(subject, topicId, s.rating === r ? null : r);
    setSaid(s.rating === r ? "Rating cleared." : `Saved: you feel ${r === "ok" ? "OK" : r} about this topic.`);
    refresh();
  };

  // Wide layout: the notes on the left and a column that stays in view on the right. Inside the Notes page (which already has the
  // topic tree beside it) there is only room for that from 1700px; below that a one-line status strip sits above the notes instead.
  const wideGrid = embedded ? "min-[1700px]:grid-cols-[minmax(0,1fr)_20rem] min-[1700px]:gap-x-10" : "xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-x-12";
  const span2 = embedded ? "min-[1700px]:col-span-2" : "xl:col-span-2";
  const onlyNarrow = embedded ? "min-[1700px]:hidden" : "xl:hidden";
  const onlyWide = embedded ? "max-[1699px]:hidden" : "max-xl:hidden";
  const mainCol = embedded ? "min-[1700px]:col-start-1 min-[1700px]:row-start-2" : "xl:col-start-1 xl:row-start-2";
  const sideCol = embedded
    ? "min-[1700px]:col-start-2 min-[1700px]:row-start-2 min-[1700px]:sticky min-[1700px]:top-2 min-[1700px]:max-h-[calc((100dvh-1.5rem)/var(--zoom))] min-[1700px]:self-start min-[1700px]:overflow-y-auto min-[1700px]:pr-1"
    : "xl:col-start-2 xl:row-start-2 xl:sticky xl:top-2 xl:max-h-[calc((100dvh-1.5rem)/var(--zoom))] xl:self-start xl:overflow-y-auto xl:pr-1";

  const jump = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
    setActiveSec(id);
  };
  const outlineList = (
    <ol className="space-y-0.5">
      {outline.map((o) => (
        <li key={o.id}>
          <a
            href={`#${o.id}`}
            onClick={(e) => jump(e, o.id)}
            aria-current={activeSec === o.id ? "location" : undefined}
            className={`block rounded-lg border-l-2 py-1.5 pl-3 pr-2 text-sm leading-snug transition-colors ${activeSec === o.id ? "border-[color:var(--m-accent-text)] font-semibold text-[color:var(--m-heading)]" : "border-transparent text-[color:var(--m-muted)] hover:text-[color:var(--m-heading)]"}`}
          >
            {o.text}
          </a>
        </li>
      ))}
    </ol>
  );

  const chips = (
    <div role="group" aria-label="How do you feel about this topic?" className="flex flex-wrap gap-2">
      {RATINGS.map((r) => (
        <button
          key={r.id}
          onClick={() => rate(r.id)}
          aria-pressed={s.rating === r.id}
          className={`min-h-11 rounded-full px-4 text-sm font-medium ${s.rating === r.id ? "bg-primary text-white" : "bg-[color:var(--m-track)] text-[color:var(--m-heading)] hover:brightness-95"}`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className={`grid gap-y-6 ${embedded ? "" : "m-page"} ${wideGrid}`}>
      <div className={span2}>
        {!embedded && <button onClick={onBack} className="-ml-2 min-h-11 px-2 text-sm font-semibold text-[color:var(--m-accent-text)] underline underline-offset-4 hover:no-underline">
          &larr; Back to {from === "notes" ? "Notes" : "Progress"}
        </button>}
        <h1 className="mt-1 text-3xl font-bold leading-tight text-[color:var(--m-heading)]">{topic.name}</h1>
        <p className="mt-1 text-sm text-[color:var(--m-muted)]">{topic.unit} · {topic.year === 12 ? "Year 12 and Year 13" : "Year 13"}</p>
      </div>

      <section aria-label="Your progress on this topic" className={`flex flex-wrap items-center gap-x-5 gap-y-2 border-t py-3 print:hidden ${rule} ${onlyNarrow}`}>
        <p className="text-base">
          <StateText s={s} />
          {s.pct !== null && <span className="ml-2 tabular-nums text-[color:var(--m-muted)]">{s.pct}%</span>}
        </p>
        <div className="w-24">
          <StrengthBar s={s} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-sm font-semibold text-[color:var(--m-muted)]">How do you feel?</span>
          {chips}
        </div>
        <p role="status" className="basis-full text-xs text-[color:var(--m-muted)] empty:hidden">{saidSaved}</p>
      </section>

      {outline.length > 1 && (
        <details className={`group -mt-4 print:hidden ${onlyNarrow}`}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold text-[color:var(--m-heading)] [&::-webkit-details-marker]:hidden">
            Jump to a section
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-[color:var(--m-muted)] transition-transform group-open:rotate-90">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </summary>
          <div className="pb-1 pt-1">{outlineList}</div>
        </details>
      )}

      <div className={`space-y-8 ${mainCol}`}>
      <section id="tp-notes" aria-labelledby="tp-notes-h" className="scroll-mt-4">
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="tp-notes-h" className="text-sm font-semibold text-[color:var(--m-muted)]">
            Revision notes
          </h2>
          {note && note.status !== "blank" && (
            <span className="text-sm text-[color:var(--m-muted)]">
              {note.status === "reviewed" ? NOTE_LABEL.reviewed : NOTE_LABEL[note.status]}
            </span>
          )}
        </div>
        {!note ? (
          <p role="status" className="border-y py-4 text-[15px] text-[color:var(--m-muted)] border-[color:var(--m-border)]">
            Loading...
          </p>
        ) : note.status === "blank" ? (
          <div className={`border-y py-5 ${rule}`}>
            <p className="font-semibold text-[color:var(--m-heading)]">Notes for this topic are on the way.</p>
            <p className="mt-1 text-[15px] text-[color:var(--m-text)]">In the meantime, the key terms and next steps on this page cover the essentials. You can also ask the tutor to teach it.</p>
            <button onClick={() => actions.onStep("tutor", topicId)} className="mt-3 inline-flex min-h-11 items-center rounded-full bg-[color:var(--m-track)] px-4 text-sm font-semibold hover:brightness-95">
              Ask the tutor to teach this topic
            </button>
          </div>
        ) : (
          <div className={`border-b pb-5 pt-2 ${rule}`}>
            {(note.writtenBy || note.reviewedBy || note.updated || note.status === "draft") && (
              <p className="mb-4 text-sm text-[color:var(--m-muted)]">
                {note.writtenBy && <>Written by <strong className="font-semibold text-[color:var(--m-text)]">{note.writtenBy}</strong>. </>}
                {note.reviewedBy && <>Reviewed by <strong className="font-semibold text-[color:var(--m-text)]">{note.reviewedBy}</strong>. </>}
                {note.updated && <>Updated {note.updated}. </>}
                {note.status === "draft" && <>Not yet checked by a teacher.</>}
              </p>
            )}
            <div ref={noteRef}>
              <Md className="notes-md">{note.body}</Md>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 print:hidden">
              <button
                onClick={() => {
                  const sel = window.getSelection()?.toString().trim();
                  const inNote = sel && noteRef.current?.contains(window.getSelection()?.anchorNode ?? null);
                  actions.onAsk(
                    inNote
                      ? `I'm revising "${topic.name}". Help me understand this part of my notes, with a simple example:\n\n"${sel!.slice(0, 600)}"`
                      : `I'm reading my revision notes on "${topic.name}". Help me understand the trickiest parts, then ask me one exam-style question on it.`,
                  );
                }}
                className="btn-chunk !px-4 !py-2 !text-sm"
              >
                Help me understand
              </button>
              <button
                onClick={() => {
                  setNoteRead(subject, topicId, !counts[topicId]?.read);
                  refresh();
                  onChange?.();
                }}
                aria-pressed={!!counts[topicId]?.read}
                className="inline-flex min-h-11 items-center rounded-full bg-[color:var(--m-track)] px-4 text-sm font-semibold hover:brightness-95"
              >
                {counts[topicId]?.read ? "✓ Read" : "Mark as read"}
              </button>
              <button onClick={() => window.print()} className="inline-flex min-h-11 items-center rounded-full bg-[color:var(--m-track)] px-4 text-sm font-semibold hover:brightness-95">
                Download PDF
              </button>
            </div>
            <p className="mt-2 text-xs text-[color:var(--m-muted)] print:hidden">Select a sentence first and "Help me understand" will explain just that part.</p>
            {next && (
              <button
                type="button"
                onClick={next.go}
                className="group mt-6 flex w-full max-w-[46rem] items-center justify-between gap-4 border-t py-4 text-left print:hidden border-[color:var(--m-border)]"
              >
                <span>
                  <span className="block text-sm text-[color:var(--m-muted)]">Next topic</span>
                  <span className="block text-lg font-bold leading-snug text-[color:var(--m-heading)]">{next.name}</span>
                </span>
                <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-[color:var(--m-accent-text)] transition-transform group-hover:translate-x-1">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            )}
          </div>
        )}
      </section>

      {topicTerms.length > 0 && (
        <section aria-labelledby="tp-terms" className="print:hidden">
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

      <div className={`space-y-8 print:hidden ${sideCol}`}>
      {outline.length > 1 && (
        <nav aria-label="On this page" className={onlyWide}>
          <h2 className="mb-1 text-sm font-semibold text-[color:var(--m-muted)]">On this page</h2>
          {outlineList}
        </nav>
      )}
      <section aria-labelledby="tp-where" className={`max-w-3xl border-t pt-5 ${rule} ${onlyWide}`}>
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
          <div className="mt-2">{chips}</div>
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
              <li key={st.kind} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <span className="w-5 shrink-0 text-sm font-semibold tabular-nums text-[color:var(--m-muted)]" aria-hidden>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 basis-44">
                  <p className="font-semibold leading-snug text-[color:var(--m-heading)]">{st.label}</p>
                  <p className="text-sm text-[color:var(--m-muted)]">{st.detail}</p>
                </div>
                {st.kind === "notes" ? (
                  <a href="#tp-notes" className="inline-flex min-h-11 items-center rounded-full bg-[color:var(--m-track)] px-4 text-sm font-semibold hover:brightness-95">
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

    </div>
  );
}
