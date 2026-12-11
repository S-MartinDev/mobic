"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Subject } from "@/types/mobic";
import { readEvidence, readRatings, type Evidence, type Rating } from "@/lib/evidence";
import { computeStrengths, predictGrade, rank, type TopicStrength } from "@/lib/strengths";
import { allTopics, topicsFor } from "@/lib/topics";
import { loadGlossary, loadSequences } from "@/lib/gameContent";
import { loadQuestions } from "@/lib/content";
import { loadNote, type Note } from "@/lib/notes";
import type { TopicContent } from "@/lib/nextSteps";

/** Everything the Progress, Notes and Topic pages need for one course, read on the client. */
export function useProgress(subject: Subject, year: 12 | 13) {
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const [content, setContent] = useState<Record<string, TopicContent> | null>(null);
  const [notes, setNotes] = useState<Record<string, Note> | null>(null);
  const [terms, setTerms] = useState<{ term: string; definition: string; topic?: string }[]>([]);

  const refresh = useCallback(() => {
    setEvidence(readEvidence(subject));
    setRatings(readRatings());
  }, [subject]);
  useEffect(refresh, [refresh]);

  useEffect(() => {
    let live = true;
    setContent(null);
    setNotes(null);
    const topics = allTopics(subject);
    Promise.all([loadGlossary(subject), loadSequences(subject), loadQuestions(subject), Promise.all(topics.map((t) => loadNote(subject, t.id)))]).then(([g, s, q, n]) => {
      if (!live) return;
      const nm: Record<string, Note> = {};
      topics.forEach((t, i) => (nm[t.id] = n[i]));
      const c: Record<string, TopicContent> = {};
      for (const t of topics)
        c[t.id] = {
          terms: g.filter((x) => x.topic === t.id).length,
          sequences: s.filter((x) => x.topic === t.id).length,
          questions: q.filter((x) => x.topic === t.name).length,
          hasNote: nm[t.id].status !== "blank",
        };
      setTerms(g);
      setNotes(nm);
      setContent(c);
    });
    return () => {
      live = false;
    };
  }, [subject]);

  const strengths: TopicStrength[] = useMemo(() => computeStrengths(subject, year, evidence, ratings), [subject, year, evidence, ratings]);
  const ranked = useMemo(() => rank(strengths), [strengths]);
  const grade = useMemo(() => predictGrade(subject, strengths, evidence), [subject, strengths, evidence]);
  return { evidence, ratings, strengths, ranked, grade, content, notes, terms, refresh, topics: topicsFor(subject, year) };
}
