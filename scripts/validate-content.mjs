#!/usr/bin/env node
/**
 * Checks everything under /content before it can ship. Runs automatically before `npm run build`.
 * Exits non-zero (and lists every problem) if anything is wrong.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const errors = [];
const bad = (where, msg) => errors.push(`${where}: ${msg}`);
const str = (v) => typeof v === "string" && v.trim().length > 0;

// ---- subjects
const subjects = read("content/subjects.json");
const ids = subjects.map((s) => s.id);
if (new Set(ids).size !== ids.length) bad("subjects.json", "duplicate ids");

// the TypeScript Subject type must list exactly the same ids
const typeSrc = fs.readFileSync(path.join(root, "types/mobic.ts"), "utf8");
const union = /export type Subject =([^;]+);/.exec(typeSrc)?.[1] ?? "";
const typed = [...union.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
for (const id of ids) if (!typed.includes(id)) bad("types/mobic.ts", `Subject type is missing "${id}" (add it to the union)`);
for (const id of typed) if (!ids.includes(id)) bad("types/mobic.ts", `Subject type lists "${id}" but content/subjects.json has no record for it`);

for (const s of subjects) {
  const w = `subjects.json[${s.id}]`;
  for (const k of ["id", "name", "fullName", "code", "specLabel"]) if (!str(s[k])) bad(w, `"${k}" is missing`);
  if (!/^#[0-9A-Fa-f]{6}$/.test(s.colour ?? "")) bad(w, `"colour" must be a #RRGGBB value`);
  for (const y of ["12", "13"]) if (!str(s.examTitle?.[y])) bad(w, `examTitle.${y} is missing`);
  const b = s.boundaries;
  if (!Array.isArray(b) || b.length < 3) bad(w, "boundaries must list the grades, highest first");
  else {
    for (let i = 0; i < b.length; i++) {
      if (!str(b[i][0]) || typeof b[i][1] !== "number" || b[i][1] < 0 || b[i][1] > 100) bad(w, `boundaries[${i}] must be ["grade", percentage 0-100]`);
      if (i && b[i][1] >= b[i - 1][1]) bad(w, `boundaries must fall from one grade to the next (${b[i - 1][0]} then ${b[i][0]})`);
    }
  }
  if (typeof s.boundariesProvisional !== "boolean") bad(w, `"boundariesProvisional" must be true or false`);
  if (!str(s.game?.word) || !str(s.game?.scene)) bad(w, `game.word and game.scene are required`);
}

// ---- prompts
const prompts = read("content/prompts.json");
for (const id of ids) {
  const list = prompts[id];
  if (!Array.isArray(list) || list.length < 8) bad(`prompts.json[${id}]`, "needs at least 8 starter prompts");
  else if (list.some((p) => !str(p))) bad(`prompts.json[${id}]`, "has an empty prompt");
  else if (new Set(list).size !== list.length) bad(`prompts.json[${id}]`, "has a duplicate prompt");
}
for (const id of Object.keys(prompts)) if (!ids.includes(id)) bad("prompts.json", `unknown subject "${id}"`);

// ---- questions
const seen = new Set();
const counts = {};
for (const id of ids) {
  const file = `content/questions/${id}.json`;
  if (!fs.existsSync(path.join(root, file))) {
    bad(file, "missing (every subject needs a question file, even if empty)");
    continue;
  }
  const qs = read(file);
  if (!Array.isArray(qs)) {
    bad(file, "must be a list");
    continue;
  }
  counts[id] = qs.length;
  qs.forEach((q, i) => {
    const w = `${file}[${i}${q?.id ? ` ${q.id}` : ""}]`;
    if (!str(q.id)) bad(w, "id is missing");
    else if (seen.has(q.id)) bad(w, `duplicate id "${q.id}"`);
    else seen.add(q.id);
    if (!str(q.topic)) bad(w, "topic is missing");
    if (!str(q.question)) bad(w, "question text is missing");
    if (!str(q.modelAnswer)) bad(w, "modelAnswer is missing");
    if (![12, 13].includes(q.year)) bad(w, "year must be 12 or 13");
    if (!Number.isInteger(q.marks) || q.marks < 1 || q.marks > 30) bad(w, "marks must be a whole number from 1 to 30");
    if (!Array.isArray(q.markScheme) || q.markScheme.length === 0 || q.markScheme.some((m) => !str(m))) bad(w, "markScheme needs at least one non-empty point");
    for (const k of ["question", "modelAnswer"]) {
      const dollars = (String(q[k] ?? "").replace(/\\\$/g, "").match(/\$/g) ?? []).length;
      if (dollars % 2) bad(w, `${k} has an unmatched $ (maths delimiter)`);
    }
  });
}

// ---- games
const games = read("content/games.json");
const gids = games.map((g) => g.id);
if (new Set(gids).size !== gids.length) bad("games.json", "duplicate ids");
for (const g of games) {
  const w = `games.json[${g.id}]`;
  for (const k of ["id", "title", "blurb", "minutes", "mode"]) if (!str(g[k])) bad(w, `"${k}" is missing`);
  if (!["available", "soon"].includes(g.status)) bad(w, `status must be "available" or "soon"`);
  if (g.subjects !== "all" && !(Array.isArray(g.subjects) && g.subjects.every((x) => ids.includes(x)))) bad(w, `subjects must be "all" or a list of subject ids`);
}

if (errors.length) {
  console.error(`\nContent check FAILED (${errors.length} problem${errors.length === 1 ? "" : "s"}):\n`);
  for (const e of errors.slice(0, 60)) console.error("  - " + e);
  if (errors.length > 60) console.error(`  ...and ${errors.length - 60} more`);
  process.exit(1);
}
console.log(`Content OK: ${ids.length} subjects, ${Object.values(counts).reduce((a, b) => a + b, 0)} questions (${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", ")}), ${games.length} games.`);
