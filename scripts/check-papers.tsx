import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, readdirSync } from "node:fs";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/contrib/mhchem";
import { fixTex, katexOpts } from "../lib/tex";
import ExamDiagram from "../components/ExamDiagram";
import type { ExamQuestion } from "../types/exam";
import { BLITZ_BANK } from "../data/blitzbank";
import { PRACTICALS_BANK } from "../data/practicalsbank";
import daily from "../content/daily.json";

const failures: string[] = [];
let prompts = 0;

// Papers shuffle individual questions. A reference must travel with its question.
function checkContext(id: string, text: string, diagram?: string) {
  prompts++;
  if (/\b(?:[Ee]xtract|[Ss]ource) (?:[A-Z]|[0-9]+)\b/.test(text) || /\b(?:previous|preceding) question\b|\bsee (?:the )?insert\b/i.test(text)) {
    failures.push(id + " check for a detached source or question reference");
  }
  if (!diagram && /\b(?:figure|fig\.|diagram|graph) (?:[0-9]+|above|below)\b/i.test(text)) {
    failures.push(id + " references a missing diagram");
  }
  if (/\btable (?:[0-9]+|above|below)\b/i.test(text) && !/\|[-: ]+\|/.test(text)) {
    failures.push(id + " references a missing table");
  }
  for (const match of text.matchAll(/\bpart \(([a-h])\)/gi)) {
    if (!text.slice(0, match.index).includes('(' + match[1] + ')')) failures.push(id + " missing " + match[0]);
  }
}

for (const q of BLITZ_BANK) checkContext(q.id, q.question);
for (const p of PRACTICALS_BANK) p.quiz.forEach((q, i) => checkContext(p.id + "/" + i, q.question));
for (const [subject, rows] of Object.entries(daily)) rows.forEach((q, i) => checkContext(subject + "/daily/" + i, q.prompt));

let figures = 0, expressions = 0;
for (const file of readdirSync("content/questions").filter(f => f.endsWith(".json"))) {
  const questions: ExamQuestion[] = JSON.parse(readFileSync("content/questions/" + file, "utf8"));
  for (const q of questions) {
    checkContext(q.id, q.question, q.diagram);
    if (q.diagram) {
      const figure = renderToStaticMarkup(<ExamDiagram id={q.diagram} />);
      if (!figure.includes("not to scale") || !figure.includes("<svg") || /NaN|Infinity/.test(figure)) failures.push(q.id + " invalid drawing");
      if (q.markScheme.length !== q.marks) failures.push(q.id + " mark allocation");
      figures++;
    }
    for (const field of [q.question, q.modelAnswer, ...q.markScheme]) {
      if (/<svg\b/i.test(field)) failures.push(q.id + " embedded SVG");
      if (!field.includes("$")) continue;
      const text = fixTex(fixTex(field));
      const html = renderToStaticMarkup(<ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, katexOpts]]}>{text}</ReactMarkdown>);
      const count = html.match(/class="katex"/g)?.length ?? 0;
      expressions += count;
      if (html.includes("katex-error") || count !== (field.match(/(?<!\\)\$\$?/g)?.length ?? 0) / 2) {
        failures.push(q.id + " " + (html.match(/katex-error[^>]+/)?.[0] ?? text).slice(0,155));
      }
    }
  }
}
console.log(`Checked ${prompts} prompts, ${expressions} rendered expressions and ${figures} diagrams.`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
