"use client";

import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import "katex/contrib/mhchem";
import { fixTex, katexOpts } from "@/lib/tex";

/** Markdown with maths, in the app's theme colours (the exam sheet has its own paper styling). */
export default function Md({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`break-words leading-relaxed [&_p]:my-1.5 [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 ${className}`}>
      <ReactMarkdown
        disallowedElements={["img"]}
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, katexOpts]]}
        components={{
          table: ({ children }) => (
            <div className="my-2 overflow-x-auto rounded-xl border border-[color:var(--m-border)]">
              <table className="w-full border-collapse text-[0.92em] [&_td]:border-t [&_td]:border-[color:var(--m-border)] [&_td]:px-3 [&_td]:py-2 [&_td]:text-left [&_th]:bg-[color:var(--m-track)] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left">{children}</table>
            </div>
          ),
        }}
      >
        {fixTex(children)}
      </ReactMarkdown>
    </div>
  );
}
