/**
 * Revision notes: one Markdown file per topic at content/notes/<subject>/<topic id>.md.
 * An empty file means "not written yet". To mark a note as checked, put this on its first line:
 *   <!-- reviewed: Mrs Khan, 2026-12-01 -->
 */
import type { Subject } from "@/types/mobic";

export type NoteStatus = "blank" | "draft" | "reviewed";
export interface Note {
  status: NoteStatus;
  /** the Markdown, without the review marker */
  body: string;
  reviewedBy?: string;
}

const cache = new Map<string, Note>();

export function parseNote(raw: string): Note {
  const text = raw.trim();
  if (!text) return { status: "blank", body: "" };
  const m = /^<!--\s*reviewed:\s*(.+?)\s*-->\s*/.exec(text);
  if (m) return { status: "reviewed", body: text.slice(m[0].length).trim(), reviewedBy: m[1] };
  return { status: "draft", body: text };
}

export async function loadNote(subject: Subject, topicId: string): Promise<Note> {
  const k = `${subject}/${topicId}`;
  const hit = cache.get(k);
  if (hit) return hit;
  let note: Note;
  try {
    const mod = await import(`@/content/notes/${subject}/${topicId}.md`);
    note = parseNote(String(mod.default ?? mod));
  } catch {
    note = { status: "blank", body: "" };
  }
  cache.set(k, note);
  return note;
}

export const NOTE_LABEL: Record<NoteStatus, string> = { blank: "Coming soon", draft: "Draft", reviewed: "Checked by a teacher" };
