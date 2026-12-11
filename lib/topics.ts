/**
 * The topic map: the spine that ties questions, terms, processes, games, notes and progress together.
 * Defined in content/topics/<subject>.json.
 */
import type { Subject } from "@/types/mobic";
import bio from "@/content/topics/aqa-biology.json";
import chem from "@/content/topics/aqa-chemistry.json";
import maths from "@/content/topics/edexcel-maths.json";
import phys from "@/content/topics/aqa-physics.json";
import fm from "@/content/topics/edexcel-further-maths.json";
import cs from "@/content/topics/ocr-computer-science.json";
import econ from "@/content/topics/edexcel-economics.json";

export interface Topic {
  id: string;
  /** Matches the `topic` on the exam questions. */
  name: string;
  /** The first year it is taught: 12 or 13. */
  year: 12 | 13;
  /** Other names the games and the tutor use for it (Blitz topics, specification tags). */
  aliases: string[];
}

const ALL: Record<Subject, Topic[]> = {
  "aqa-biology": bio as Topic[],
  "aqa-chemistry": chem as Topic[],
  "edexcel-maths": maths as Topic[],
  "aqa-physics": phys as Topic[],
  "edexcel-further-maths": fm as Topic[],
  "ocr-computer-science": cs as Topic[],
  "edexcel-economics": econ as Topic[],
};

/** Topics a student of this year has met (Year 13 students have met them all). */
export const topicsFor = (subject: Subject, year: 12 | 13 = 13): Topic[] => ALL[subject].filter((t) => t.year <= year);
export const allTopics = (subject: Subject): Topic[] => ALL[subject];
export const getTopic = (subject: Subject, id: string): Topic | undefined => ALL[subject].find((t) => t.id === id);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Finds a topic from loose text: its id, its name, a Blitz topic name, or a specification number such as "3.4". */
export function resolveTopic(subject: Subject, text: string | null | undefined): string | null {
  if (!text) return null;
  const list = ALL[subject];
  const t = norm(text);
  if (!t) return null;
  const byId = list.find((x) => x.id === text);
  if (byId) return byId.id;
  const exact = list.find((x) => norm(x.name) === t || x.aliases.some((a) => norm(a) === t));
  if (exact) return exact.id;
  const num = /^(\d+(?:\.\d+)?)\b/.exec(text.trim())?.[1];
  if (num) {
    const hit = list.find((x) => new RegExp(`^${num.replace(".", "\\.")}\\b`).test(x.name));
    if (hit) return hit.id;
  }
  const loose = list.find((x) => norm(x.name).includes(t) || t.includes(norm(x.name)) || x.aliases.some((a) => t.includes(norm(a)) && norm(a).length > 4));
  return loose?.id ?? null;
}
