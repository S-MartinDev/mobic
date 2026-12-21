import daily from "@/content/daily.json";
import { getTopic } from "./topics";
import { seededRng, shuffled } from "./gameContent";
import type { Subject } from "@/types/mobic";

export const ROUND_SIZE = 5;
export const QUESTION_SECONDS = 40;

/** Use two disjoint hands per shuffle so a ten-question course does not just alternate two fixed sets. */
export function buildDaily(subject: Subject, year: 12 | 13, day: string) {
  const ordinal = Math.floor(Date.parse(day + "T00:00:00Z") / 86400000);
  const seed = subject + "|" + year + "|";
  const deck = shuffled(daily[subject].filter(q => getTopic(subject,q.topic)!.year <= year),
    seededRng(seed + Math.floor(ordinal / 2)));
  const rng = seededRng(seed + day);
  const start = (ordinal % 2) * ROUND_SIZE;
  const hand = [...deck, ...deck].slice(start, start + ROUND_SIZE);
  return shuffled(hand, rng).map(q => {
    const options = shuffled([q.correct, ...q.distractors], rng);
    return { ...q, options, answer: options.indexOf(q.correct) };
  });
}
