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

const failures: string[] = [];
let figures = 0, expressions = 0;
for (const file of readdirSync("content/questions").filter(f => f.endsWith(".json"))) {
  const questions: ExamQuestion[] = JSON.parse(readFileSync("content/questions/" + file, "utf8"));
  for (const q of questions) {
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
console.log(`Checked ${expressions} rendered expressions and ${figures} diagrams.`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
