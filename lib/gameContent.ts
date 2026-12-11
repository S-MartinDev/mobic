/** Loads the per-subject game content (glossary, step sequences) on demand, and small helpers the games share. */
import type { Subject } from "@/types/mobic";

export interface Term {
  term: string;
  definition: string;
  /** topic id from content/topics */
  topic?: string;
}
export interface Sequence {
  id: string;
  title: string;
  steps: string[];
  topic?: string;
}

const glossaries = new Map<Subject, Term[]>();
const sequences = new Map<Subject, Sequence[]>();

export async function loadGlossary(subject: Subject): Promise<Term[]> {
  const hit = glossaries.get(subject);
  if (hit) return hit;
  const mod = await import(`@/content/glossary/${subject}.json`);
  const list = (mod.default ?? mod) as Term[];
  glossaries.set(subject, list);
  return list;
}

export async function loadSequences(subject: Subject): Promise<Sequence[]> {
  const hit = sequences.get(subject);
  if (hit) return hit;
  const mod = await import(`@/content/sequences/${subject}.json`);
  const list = (mod.default ?? mod) as Sequence[];
  sequences.set(subject, list);
  return list;
}

/* ---------- random helpers ---------- */

export type Rng = () => number;

/** Same string in, same sequence out: lets everyone on a course get the same Daily Challenge. */
export function seededRng(seed: string): Rng {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = (h = Math.imul(h ^ (h >>> 16), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(list: readonly T[], rng: Rng = Math.random): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- typed answers ---------- */

/** Lower-case, no accents or punctuation, single spaces. */
export const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const distance = (a: string, b: string) => {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
};

/** Right answer, ignoring case and punctuation, allowing one slip in a long word (so "osmosys" counts). */
export const isCloseEnough = (typed: string, term: string) => {
  const a = normalise(typed);
  const b = normalise(term);
  if (!a) return false;
  if (a === b) return true;
  return b.length >= 7 && distance(a, b) <= 1;
};

/** The items for one topic if there are at least `min` of them, otherwise all of them. `narrowed` says which happened. */
export function forTopic<T extends { topic?: string }>(items: T[], topicId: string | undefined, min: number): { items: T[]; narrowed: boolean } {
  if (!topicId) return { items, narrowed: false };
  const mine = items.filter((i) => i.topic === topicId);
  return mine.length >= min ? { items: mine, narrowed: true } : { items, narrowed: false };
}
