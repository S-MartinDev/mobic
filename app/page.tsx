"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type DragEvent,
  type ReactNode,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/contrib/mhchem";
import {
  SUBJECT_LABEL,
  type ChatMessage,
  type GradedEntry,
  type GradedHistory,
  type Subject,
} from "@/types/mobic";

type Year = 12 | 13;
type UIMsg = ChatMessage & { images?: string[] };
type Theme = "dark" | "light";
type SavedChat = {
  id: string;
  title: string;
  subject: Subject;
  messages: UIMsg[];
  createdAt: number;
  updatedAt: number;
};

const SUBJECTS: { id: Subject; label: string }[] = [
  { id: "aqa-biology", label: "Biology" },
  { id: "aqa-chemistry", label: "Chemistry" },
  { id: "edexcel-maths", label: "Maths" },
];
const SPEC: Record<Subject, string> = {
  "aqa-biology": "AQA Specification",
  "aqa-chemistry": "AQA Specification",
  "edexcel-maths": "Edexcel Specification",
};
/** 30 starter prompts per subject (Year 12 and Year 13); four are sampled at a time. */
const PROMPT_BANK: Record<Subject, string[]> = {
  "aqa-biology": [
    "Explain how the structure of a mitochondrion relates to ATP production",
    "Compare competitive and non-competitive inhibition",
    "Describe the induced-fit model of enzyme action [4 marks]",
    "Why do phospholipids form bilayers but triglycerides do not?",
    "Describe how a protein's primary structure determines its tertiary structure [5 marks]",
    "Teach me semi-conservative replication and the evidence from Meselson and Stahl",
    "Explain what happens to plant and animal cells in solutions of different water potential",
    "Describe how glucose is absorbed by co-transport in the ileum [5 marks]",
    "Catalase released 12 cm³ of oxygen in the first 30 s and 18 cm³ in total by 60 s. Calculate the mean rate for each 30 s interval and explain the change",
    "A root tip sample has 18 cells in mitosis out of 120. Calculate the mitotic index and explain why root tips are used",
    "Explain the roles of T cells and B cells in the immune response [6 marks]",
    "How do monoclonal antibodies work in a pregnancy test?",
    "Explain how the structure of the alveoli increases the rate of gas exchange",
    "Teach me the oxyhaemoglobin dissociation curve and the Bohr effect",
    "Explain the cohesion-tension theory of water transport in the xylem [5 marks]",
    "Why might a base substitution mutation leave a protein unchanged?",
    "Explain how PCR amplifies DNA and why each temperature is used",
    "Explain how antibiotic resistance spreads through natural selection [4 marks]",
    "A habitat has three species with 10, 20 and 30 individuals. Calculate the index of diversity and explain what it shows",
    "Give me a 6 mark question on the light-dependent reaction",
    "Explain how the Calvin cycle uses ATP and reduced NADP",
    "Compare oxidative phosphorylation and substrate-level phosphorylation",
    "Why is net primary production lower than gross primary production?",
    "Describe transmission across a cholinergic synapse [6 marks]",
    "Explain how an action potential travels along a myelinated axon",
    "Teach me the sliding filament theory of muscle contraction",
    "Explain how insulin, glucagon and adrenaline control blood glucose concentration",
    "Explain the role of ADH in osmoregulation [5 marks]",
    "In a population, 16% show a recessive phenotype. Use Hardy-Weinberg to find the frequency of heterozygotes",
    "Explain how transcription factors and epigenetics control gene expression",
  ],
  "aqa-chemistry": [
    "Explain the mechanism for nucleophilic substitution of bromoethane with hydroxide ions",
    "Give me a 6 mark question on Le Chatelier's principle",
    "How would I convert propan-1-ol into propylamine?",
    "Explain the trend in first ionisation energy across Period 3, including the exceptions",
    "Magnesium is 79% ²⁴Mg, 10% ²⁵Mg and 11% ²⁶Mg. Calculate its relative atomic mass and explain how TOF mass spectrometry measures abundance",
    "Predict and explain the shapes and bond angles of NH₃, BF₃ and SF₆",
    "Explain why water has a higher boiling point than hydrogen sulfide [3 marks]",
    "25.0 cm³ of NaOH is neutralised by 21.40 cm³ of 0.100 mol dm⁻³ HCl. Calculate the NaOH concentration",
    "Teach me Hess's law using an enthalpy cycle",
    "Burning 0.40 g of ethanol raised the temperature of 100 g of water by 21.0 °C. Calculate the enthalpy of combustion and explain why it differs from the data book value",
    "Explain how a catalyst increases reaction rate using a Maxwell-Boltzmann distribution [4 marks]",
    "Explain the trend in reducing power of halide ions with concentrated sulfuric acid",
    "How do I test for sulfate, halide and ammonium ions?",
    "Explain the free-radical substitution of methane with chlorine",
    "Explain why 2-bromopropane is the major product when HBr reacts with propene [5 marks]",
    "How can I distinguish primary, secondary and tertiary alcohols in the lab?",
    "Teach me E/Z isomerism using but-2-ene",
    "Compare substitution and elimination when halogenoalkanes react with potassium hydroxide",
    "Explain how a Born-Haber cycle is used to find lattice enthalpy",
    "Why does Gibbs free energy decide whether a reaction is feasible?",
    "Doubling [A] doubles the rate and doubling [B] quadruples it. Deduce the rate equation and the units of k",
    "Explain how to find activation energy from an Arrhenius plot",
    "Give me a 5 mark Kp calculation",
    "Calculate the pH of 0.100 mol dm⁻³ ethanoic acid (Ka = 1.74 × 10⁻⁵ mol dm⁻³) and state your assumptions",
    "Explain how a buffer solution resists changes in pH [4 marks]",
    "How do standard electrode potentials predict whether a redox reaction is feasible?",
    "Why are transition metal complexes coloured?",
    "Plan a synthesis of phenylamine from benzene, giving reagents and conditions",
    "Explain why KCN and dilute acid react with ethanal to give a racemic product [5 marks]",
    "An ester C₄H₈O₂ has ¹H NMR peaks at δ 1.3 (triplet, 3H), δ 2.0 (singlet, 3H) and δ 4.1 (quartet, 2H). Identify it and explain why",
  ],
  "edexcel-maths": [
    "Find the stationary point of y = x² ln x and determine its nature",
    "Prove by contradiction that √2 is irrational",
    "Solve 2x² − 5x − 3 > 0, giving your answer in set notation",
    "Find the values of k for which x² + kx + 9 = 0 has two distinct real roots [3 marks]",
    "Teach me how to complete the square and use it to sketch a quadratic",
    "Use the factor theorem to fully factorise x³ − 4x² + x + 6",
    "Find the tangent to the circle x² + y² = 25 at the point (3, 4) [4 marks]",
    "Expand (2 + 3x)⁵ in ascending powers of x up to the x³ term",
    "Solve 2sin²x + cos x − 1 = 0 for 0° ≤ x < 360°",
    "Solve 3²ˣ − 10(3ˣ) + 9 = 0",
    "Differentiate x³ − 2x from first principles [4 marks]",
    "Find the area enclosed between the curve y = 4x − x² and the x-axis",
    "How do logarithms turn y = abˣ into a straight-line graph?",
    "Given a = 3i − 4j and b = i + 5j, find the magnitude and direction of a + 2b",
    "A ball is thrown vertically upwards at 14.7 m s⁻¹. Find its maximum height and the time taken to return",
    "Masses of 3 kg and 5 kg hang over a smooth pulley. Find the acceleration and the tension [5 marks]",
    "Given X ~ B(20, 0.3), find P(X ≤ 4) and explain the method",
    "Teach me how to carry out a binomial hypothesis test with an example",
    "Heights are modelled by N(170, 8²) in cm. Find P(X > 182) and explain how to standardise",
    "Give me a 5 mark integration by parts question",
    "Use the substitution u = 1 + x² to find ∫ x√(1 + x²) dx",
    "Write (5x + 1) / ((x − 1)(x + 2)) in partial fractions and integrate it",
    "Solve dy/dx = xy given that y = 2 when x = 0 [5 marks]",
    "A curve has parametric equations x = t², y = 2t. Find the equation of the normal at t = 2",
    "Find dy/dx for x² + xy + y² = 7 at the point (1, 2)",
    "Explain the Newton-Raphson method and when it can fail",
    "Write 3 sin θ + 4 cos θ in the form R sin(θ + α) and state its maximum value [4 marks]",
    "A geometric series has first term 12 and common ratio 2/3. Find the sum to infinity and explain why it converges",
    "Use the first three terms of the expansion of √(1 + 4x) to estimate √1.04",
    "P(A) = 0.4, P(B) = 0.5 and P(A ∪ B) = 0.7. Find P(A | B) and test whether A and B are independent",
  ],
};
const PROMPTS_SHOWN = 4;
/** Random sample (Fisher-Yates), avoiding the prompts currently on screen. Client-side only. */
const samplePrompts = (bank: string[], avoid: string[]): string[] => {
  const pool = bank.filter((p) => !avoid.includes(p));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, PROMPTS_SHOWN);
};
const IMAGE_ONLY_PROMPT = "Here is my image. Answer the question in it, or mark my work if it shows my own attempt.";
const KEY = "mobic.history.v1";
const CHATS_KEY = "mobic.chats.v1";
const SETTINGS_KEY = "mobic.settings.v1";
const MAX_CHATS = 50;
const MAX_IMAGES = 4;
const MAX_IMAGE_SIDE = 1400;
const JPEG_QUALITY = 0.78;

const SUBJECT_CARDS: { id: Subject; name: string; code: string }[] = [
  { id: "aqa-biology", name: "Biology", code: "AQA 7402" },
  { id: "aqa-chemistry", name: "Chemistry", code: "AQA 7405" },
  { id: "edexcel-maths", name: "Maths", code: "Edexcel 9MA0" },
];

/** Public contact details shown in Settings. Delete a line to stop showing it. */
const CONTACTS = [
  { label: "Email", value: "omarhawamda009@gmail.com", href: "mailto:omarhawamda009@gmail.com" },
  { label: "Phone", value: "+44 7448 495324", href: "tel:+447448495324" },
];

/** Every neutral colour in the app comes from these variables. */
const THEMES: Record<Theme, Record<string, string>> = {
  dark: {
    colorScheme: "dark",
    "--m-canvas": "#212121",
    "--m-sidebar": "#171717",
    "--m-surface": "#2F2F2F",
    "--m-text": "#ECECEC",
    "--m-heading": "#FFFFFF",
    "--m-muted": "#BDBDBD",
    "--m-faint": "#9E9E9E",
    "--m-border": "rgba(255,255,255,0.10)",
    "--m-border-strong": "rgba(255,255,255,0.25)",
    "--m-divider": "rgba(255,255,255,0.08)",
    "--m-box": "rgba(255,255,255,0.03)",
    "--m-track": "rgba(255,255,255,0.10)",
    "--m-code-bg": "#171717",
    "--m-btn": "#ECECEC",
    "--m-btn-text": "#212121",
    "--m-error-bg": "#2A1414",
    "--m-error-border": "#5B2626",
    "--m-error-text": "#FCA5A5",
  },
  light: {
    colorScheme: "light",
    "--m-canvas": "#FFFFFF",
    "--m-sidebar": "#F9FAFB",
    "--m-surface": "#F3F4F6",
    "--m-text": "#111827",
    "--m-heading": "#111827",
    "--m-muted": "#374151",
    "--m-faint": "#5F6673",
    "--m-border": "rgba(17,24,39,0.14)",
    "--m-border-strong": "rgba(17,24,39,0.35)",
    "--m-divider": "rgba(17,24,39,0.10)",
    "--m-box": "#F9FAFB",
    "--m-track": "rgba(17,24,39,0.10)",
    "--m-code-bg": "#F3F4F6",
    "--m-btn": "#111827",
    "--m-btn-text": "#FFFFFF",
    "--m-error-bg": "#FEF2F2",
    "--m-error-border": "#FECACA",
    "--m-error-text": "#991B1B",
  },
};

/** Keeps Markdown, code and KaTeX readable in both themes, whatever globals.css sets. */
const THEME_CSS = `
[data-mobic] .md :is(p, li, strong, em, del, blockquote, th, td, a, .katex) { color: var(--m-text) !important; }
[data-mobic] .md :is(h4, h5, h6) { color: var(--m-heading) !important; }
[data-mobic] .md li::marker { color: var(--m-muted); }
[data-mobic] .md a { text-decoration: underline; }
[data-mobic] .md blockquote { border-left: 3px solid var(--m-border-strong); padding-left: 14px; }
[data-mobic] .md code { background: var(--m-code-bg) !important; color: var(--m-text) !important; border: 1px solid var(--m-divider); border-radius: 6px; padding: 0.1em 0.35em; font-size: 0.88em; }
[data-mobic] .md pre { background: var(--m-code-bg) !important; border: 1px solid var(--m-divider); border-radius: 12px; padding: 14px 16px; overflow-x: auto; }
[data-mobic] .md pre code { background: transparent !important; border: 0; padding: 0; }
[data-mobic] .md .katex-display { overflow-x: auto; overflow-y: hidden; padding: 2px 0; }
`;

/**
 * Resizes to at most 1400px on the longest side and re-encodes as JPEG (quality 0.78),
 * so each photo is roughly 150-250 KB and four always fit in one request.
 */
const compressImage = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable"));
      // JPEG has no transparency: paint white first so transparent screenshots do not turn black.
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      let out = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
      // safety net for unusually detailed photos only
      if (out.length > 900_000) out = canvas.toDataURL("image/jpeg", 0.6);
      if (out.startsWith("data:image/jpeg")) resolve(out);
      else reject(new Error("Could not encode image"));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });

const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {}
  // fallback for browsers that block the Clipboard API
  const box = document.createElement("textarea");
  box.value = text;
  box.style.position = "fixed";
  box.style.opacity = "0";
  document.body.appendChild(box);
  box.select();
  const ok = document.execCommand("copy");
  box.remove();
  return ok;
};
const uid = () => crypto.randomUUID();
const toInline = (u: string) => {
  const m = /^data:(.+?);base64,(.*)$/.exec(u);
  return m ? { mimeType: m[1], data: m[2] } : null;
};
const titleFrom = (msgs: UIMsg[]) => {
  const t = (msgs.find((m) => m.role === "user")?.content ?? "New chat").replace(/\s+/g, " ").trim();
  return t.length > 60 ? t.slice(0, 57) + "..." : t || "New chat";
};
const stripImages = (msgs: UIMsg[]): UIMsg[] => msgs.map((m) => (m.images ? { ...m, images: undefined } : m));
const persistChats = (list: SavedChat[]) => {
  for (const n of [MAX_CHATS, 20, 8, 3]) {
    try {
      localStorage.setItem(CHATS_KEY, JSON.stringify(list.slice(0, n)));
      return;
    } catch {}
  }
};

/** LaTeX commands starting with "n" that must keep their backslash (not turned into a newline). */
const TEX_N =
  "eq|u|abla|e|ot|otin|i|eg|earrow|warrow|leq|geq|less|gtr|mid|parallel|subseteq|supseteq|subset|supset|sim|cong|vdash|Vdash|atural|ewline|ormalsize|o|exists|prec|succ|leftarrow|rightarrow|Leftarrow|Rightarrow|leftrightarrow|Leftrightarrow|plus";
const LITERAL_NL = new RegExp(`\\\\n(?!(?:${TEX_N})(?![a-zA-Z]))`, "g");

/** Restores LaTeX commands eaten by JSON escapes and turns literal "\n" text into real line breaks. */
const fixTex = (s: string): string =>
  s
    // control characters left behind by JSON escapes: put back the backslash AND the swallowed letter
    .replace(/\t(?=ext\{|imes|heta|ilde|riangle|au(?![a-z])|an(?![a-z])|o(?![a-z]))/g, "\\t")
    .replace(/\f(?=rac|orall|lat)/g, "\\f")
    .replace(/\x08(?=eta|ar\b|ar\{|inom|egin|ullet|oldsymbol|ig(?![a-z])|ot(?![a-z]))/g, "\\b")
    .replace(/\r(?=ightarrow|ightleftharpoons|ho(?![a-z])|ight|ceil|m\{)/g, "\\r")
    .replace(/\x07(?=lpha|pprox|ngle|rrow)/g, "\\a")
    .replace(/\n(?=eq(?![a-z])|abla)/g, "\\n")
    // broken commands, with or without a stray backslash: ext{ \ext{ rac{ \rac{ ce{
    .replace(/(^|[^a-zA-Z\\])\\*ext\{/g, "$1\\text{")
    .replace(/(^|[^a-zA-Z\\])\\*rac\{/g, "$1\\frac{")
    .replace(/(^|[^a-zA-Z\\])ce\{/g, "$1\\ce{")
    // double carets
    .replace(/\^\^/g, "^")
    // literal backslash-n text -> real newline (keeps \neq, \nu, \nabla, ...)
    .replace(LITERAL_NL, "\n")
    // headings jammed mid-paragraph: start them on a new paragraph (##-####, or a single # after punctuation)
    .replace(/([^\n#\\])[ \t]*\n?[ \t]*(?=#{2,4}[ \t])/g, "$1\n\n")
    .replace(/([.!?:])[ \t]*(?=#[ \t])/g, "$1\n\n")
    // blank line after every heading line
    .replace(/^(#{1,4}[ \t]+[^\n]+)\n(?!\n)/gm, "$1\n\n");

const katexOpts = { strict: false, throwOnError: false };

const Logo = () => (
  <svg width="44" height="32" viewBox="0 0 48 34" fill="none" aria-hidden>
    <defs>
      <linearGradient id="ice" x1="0" y1="0" x2="48" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#38BDF8" />
        <stop offset="1" stopColor="#0284C7" />
      </linearGradient>
    </defs>
    <g stroke="url(#ice)" strokeOpacity=".85" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 4H5l7 13-7 13h12" />
      <path d="M31 4v10L24.5 27c-1.5 3 .5 4 3 4h14c2.5 0 4.5-1 3-4L38 14V4M29 4h12M28 23h13" />
    </g>
  </svg>
);

/** Top-left brand: logo image, hairline divider, two-tone "Mobic AI". Lives inside a `group` button. */
const Brand = ({ theme }: { theme: Theme }) => (
  <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/logo.png" alt="Mobic AI" className="h-7 w-auto object-contain" />
    <span aria-hidden className={`h-5 w-px shrink-0 ${theme === "dark" ? "bg-white/15" : "bg-gray-300"}`} />
    <span className="text-[17px] font-semibold tracking-tight underline-offset-4 group-hover:underline">
      Mobic <span className="text-[#2997FF]">AI</span>
    </span>
  </>
);

const Bar = ({ pct }: { pct: number }) => (
  <div className="h-[3px] w-full rounded-full bg-[color:var(--m-track)]">
    <div className="h-full rounded-full bg-ok" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
  </div>
);

const Label = ({ children }: { children: ReactNode }) => (
  <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-[color:var(--m-faint)]">{children}</div>
);

const Heading = ({ children }: { children?: ReactNode }) => (
  <h4 className="!mb-3 !mt-8 !text-[20px] font-semibold leading-snug !text-[color:var(--m-heading)] first:!mt-0">{children}</h4>
);
const mdComponents: Components = {
  h1: ({ children }) => <Heading>{children}</Heading>,
  h2: ({ children }) => <Heading>{children}</Heading>,
  h3: ({ children }) => <Heading>{children}</Heading>,
  h4: ({ children }) => <Heading>{children}</Heading>,
  p: ({ children }) => <p className="!mb-0 !mt-5 font-normal first:!mt-0 [h4+&]:!mt-0">{children}</p>,
  ul: ({ children }) => <ul className="!mb-0 !mt-5 space-y-5 font-normal first:!mt-0 [h4+&]:!mt-0">{children}</ul>,
  ol: ({ children }) => <ol className="!mb-0 !mt-5 space-y-5 font-normal first:!mt-0 [h4+&]:!mt-0">{children}</ol>,
  li: ({ children }) => <li className="!mb-0 font-normal [&:not(:first-child)]:!mt-5">{children}</li>,
};

const Md = ({ children, className = "" }: { children: string; className?: string }) => (
  <div className={`md space-y-5 font-normal !text-[17px] !leading-[1.8] !text-[color:var(--m-text)] ${className}`}>
    <ReactMarkdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[[rehypeKatex, katexOpts]]}
      components={mdComponents}
    >
      {fixTex(children)}
    </ReactMarkdown>
  </div>
);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="border-t border-[color:var(--m-divider)] pt-6">
    <div className="mb-3 text-[11px] font-medium uppercase tracking-wider text-[color:var(--m-faint)]">{title}</div>
    {children}
  </div>
);

function Reply({ m, busy, onStep }: { m: UIMsg; busy: boolean; onStep: (s: string) => void }) {
  const d = m.data!;
  const off = d.specTag === "OFF_TOPIC";
  const showTag = !!d.specTag && !off && d.specTag !== "General";
  const pct = d.score !== null && d.maxMarks ? Math.round((d.score / d.maxMarks) * 100) : null;
  const exFirst = d.markScheme.length === 0;

  const explanation = d.explanation && <Md>{d.explanation}</Md>;

  return (
    <div className="w-full max-w-3xl space-y-8">
      {showTag && (
        <span className="inline-block max-w-full truncate rounded-full border border-[color:var(--m-border)] px-3 py-1 text-xs text-[color:var(--m-muted)]">
          {d.specTag}
        </span>
      )}
      {pct !== null && (
        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold">{d.score}</span>
            <span className="text-[15px] text-[color:var(--m-muted)]">/ {d.maxMarks} marks</span>
            <span className="ml-auto text-[15px] text-[color:var(--m-muted)]">{pct}%</span>
          </div>
          <Bar pct={pct} />
          {d.summary && <Md>{d.summary}</Md>}
        </div>
      )}
      {d.markScheme.length > 0 && (
        <div className="rounded-xl border border-[color:var(--m-border)] bg-[color:var(--m-box)] px-5 py-4">
          <div className="mb-3 text-[11px] font-medium uppercase tracking-wider text-[color:var(--m-faint)]">Mark scheme</div>
          <ul className="space-y-5">
            {d.markScheme.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-[13px] h-1 w-1 shrink-0 rounded-full bg-[color:var(--m-faint)]" />
                <Md className="min-w-0 flex-1">{p}</Md>
              </li>
            ))}
          </ul>
        </div>
      )}
      {exFirst && explanation}
      {d.working && (
        <Section title={exFirst && !off ? "Worked example" : "Working"}>
          <Md>{d.working}</Md>
        </Section>
      )}
      {d.examinerTraps.length > 0 && (
        <Section title="Examiner traps">
          <ul className="space-y-5">
            {d.examinerTraps.map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-[15px] h-px w-2 shrink-0 bg-[color:var(--m-faint)]" />
                <Md className="min-w-0 flex-1">{t}</Md>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {!exFirst && explanation && <div className="border-t border-[color:var(--m-divider)] pt-6">{explanation}</div>}
      {d.nextSteps.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {d.nextSteps.map((s, i) => (
            <button
              key={i}
              disabled={busy}
              onClick={() => onStep(s)}
              className="rounded-full border border-[color:var(--m-border)] px-3.5 py-2 text-left text-[13px] leading-snug text-[color:var(--m-muted)] transition hover:border-ice/50 hover:text-[color:var(--m-text)] disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const Pill = ({ on, onClick, children, className = "" }: { on: boolean; onClick: () => void; children: ReactNode; className?: string }) => (
  <button
    onClick={onClick}
    className={`rounded-lg border px-3 py-1.5 text-[13px] transition ${
      on ? "border-ice/50 bg-ice/10 text-[color:var(--m-text)]" : "border-[color:var(--m-border)] text-[color:var(--m-muted)] hover:border-[color:var(--m-border-strong)] hover:text-[color:var(--m-text)]"
    } ${className}`}
  >
    {children}
  </button>
);

const SettingsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="6.5" />
    <circle cx="12" cy="12" r="2.2" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" />
  </svg>
);

function ContactRow({ label, value, href }: { label: string; value: string; href: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[color:var(--m-border)] bg-[color:var(--m-surface)] px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="text-[11px] uppercase tracking-wider text-[color:var(--m-faint)]">{label}</div>
        <a href={href} className="block break-all text-sm text-[color:var(--m-text)] underline-offset-4 hover:underline">
          {value}
        </a>
      </div>
      <button
        onClick={async () => setCopied(await copyText(value))}
        aria-label={`Copy ${label.toLowerCase()}`}
        className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[color:var(--m-border)] bg-[color:var(--m-canvas)] px-2.5 py-1.5 text-xs text-[color:var(--m-muted)] transition hover:border-[color:var(--m-border-strong)] hover:text-[color:var(--m-text)]"
      >
        {copied && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m5 12 5 5 9-10" />
          </svg>
        )}
        <span aria-live="polite">{copied ? "Copied!" : "Copy"}</span>
      </button>
    </div>
  );
}

function SettingsModal({ theme, onTheme, onClose }: { theme: Theme; onTheme: (t: Theme) => void; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      before?.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[color:var(--m-border)] bg-[color:var(--m-canvas)] shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[color:var(--m-divider)] px-5 py-3.5">
          <h2 id="settings-title" className="text-base font-semibold text-[color:var(--m-heading)]">
            Settings
          </h2>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close settings"
            className="cursor-pointer rounded-lg p-1.5 text-[color:var(--m-muted)] transition hover:bg-[color:var(--m-surface)] hover:text-[color:var(--m-text)]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto px-5 py-5">
          <section>
            <Label>Appearance</Label>
            <div role="group" aria-label="Colour theme" className="grid grid-cols-2 gap-1 rounded-xl bg-[color:var(--m-surface)] p-1">
              {(["dark", "light"] as Theme[]).map((t) => (
                <button
                  key={t}
                  aria-pressed={theme === t}
                  onClick={() => onTheme(t)}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-sm transition ${
                    theme === t
                      ? "border-[color:var(--m-border)] bg-[color:var(--m-canvas)] font-medium text-[color:var(--m-text)] shadow-sm"
                      : "border-transparent text-[color:var(--m-muted)] hover:text-[color:var(--m-text)]"
                  }`}
                >
                  {t === "dark" ? "Dark mode" : "Light mode"}
                </button>
              ))}
            </div>
          </section>

          <section>
            <Label>About Mobic AI</Label>
            <p className="text-sm leading-relaxed text-[color:var(--m-muted)]">
              Mobic AI is an AI-powered UK A-Level revision assistant built specifically for{" "}
              <strong className="font-semibold text-[color:var(--m-text)]">AQA Biology (7402)</strong>,{" "}
              <strong className="font-semibold text-[color:var(--m-text)]">AQA Chemistry (7405)</strong> and{" "}
              <strong className="font-semibold text-[color:var(--m-text)]">Edexcel Mathematics (9MA0)</strong>. It offers step-by-step concept
              breakdowns, specification-aligned mark schemes, worked examples and photo marking of handwritten work.
            </p>
          </section>

          <section>
            <Label>Built by &amp; contact</Label>
            <p className="mb-3 text-sm leading-relaxed text-[color:var(--m-muted)]">
              Built by <strong className="font-semibold text-[color:var(--m-text)]">Omar Hawamda</strong>, a 17-year-old UK sixth-form student
              studying A-Level Biology, Chemistry, and Mathematics.
            </p>
            <div className="space-y-2">
              {CONTACTS.map((c) => (
                <ContactRow key={c.label} {...c} />
              ))}
            </div>
          </section>

          <section>
            <Label>Disclaimer</Label>
            <p className="rounded-xl border border-[color:var(--m-border)] bg-[color:var(--m-box)] px-3 py-2.5 text-xs leading-relaxed text-[color:var(--m-muted)]">
              Mobic AI is an independent student-built revision aid and is not affiliated with, endorsed by, or officially connected to AQA,
              Pearson Edexcel, or Ofqual. AI-generated explanations and mark estimates may occasionally contain errors—always verify key
              points against official exam board specifications and mark schemes.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const [subject, setSubject] = useState<Subject>("aqa-biology");
  const [year, setYear] = useState<Year>(13);
  const [marks, setMarks] = useState(0);
  const [starters, setStarters] = useState<string[]>([]);
  const [shuffle, setShuffle] = useState(0);
  const [theme, setTheme] = useState<Theme>("dark");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pending, setPending] = useState(0); // photos still being compressed
  const [msgs, setMsgs] = useState<UIMsg[]>([]);
  const [input, setInput] = useState("");
  const [imgs, setImgs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GradedHistory>([]);
  const [chats, setChats] = useState<SavedChat[]>([]);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [nav, setNav] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<string | null>(null);
  const draftRef = useRef(0); // bumps when the draft is cleared, so late photos are dropped
  const scrollRef = useRef<HTMLDivElement>(null);

  const setActive = (id: string | null) => {
    activeRef.current = id;
    setActiveIdState(id);
  };

  // Load everything from localStorage after mount (SSR-safe).
  useEffect(() => {
    try {
      const h = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(h)) setHistory(h);
    } catch {}
    try {
      const c = JSON.parse(localStorage.getItem(CHATS_KEY) ?? "[]");
      if (Array.isArray(c))
        setChats(
          c
            .filter((x) => x && typeof x.id === "string" && Array.isArray(x.messages))
            .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)),
        );
    } catch {}
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null");
      if (s) {
        if (SUBJECTS.some((x) => x.id === s.subject)) setSubject(s.subject);
        if (s.year === 12 || s.year === 13) setYear(s.year);
        if (s.theme === "dark" || s.theme === "light") setTheme(s.theme);
        if (typeof s.marks === "number" && s.marks >= 0 && s.marks <= 20) setMarks(s.marks);
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(history.slice(0, 100)));
    } catch {}
  }, [history, ready]);
  useEffect(() => {
    if (ready) persistChats(chats);
  }, [chats, ready]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ subject, year, marks, theme }));
    } catch {}
  }, [subject, year, marks, theme, ready]);
  // Match the page behind the app (visible on mobile overscroll) to the theme.
  useEffect(() => {
    document.body.style.backgroundColor = THEMES[theme]["--m-canvas"];
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  // Sampled after mount only, so server and client render the same HTML (no hydration mismatch).
  useEffect(() => {
    if (ready) setStarters((prev) => samplePrompts(PROMPT_BANK[subject], prev));
  }, [subject, shuffle, ready]);
  useEffect(() => {
    const last = msgs[msgs.length - 1];
    if (!last) {
      scrollRef.current?.scrollTo({ top: 0 });
      return;
    }
    if (last.role === "user") {
      // just sent: bring the question and loading dots into view
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    } else {
      // reply arrived (or chat opened): stop at the START of the answer
      document.getElementById(`msg-${last.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [msgs]);

  const stats = useMemo(
    () =>
      SUBJECTS.map((s) => {
        const e = history.filter((h) => h.subject === s.id);
        const sc = e.reduce((a, b) => a + b.score, 0);
        const mx = e.reduce((a, b) => a + b.maxMarks, 0);
        return { ...s, n: e.length, pct: mx ? Math.round((sc / mx) * 100) : 0, avg: e.length ? sc / e.length : 0, avgMax: e.length ? mx / e.length : 0 };
      }),
    [history],
  );

  const saveChat = (id: string, messages: UIMsg[], subj: Subject) =>
    setChats((prev) => {
      const old = prev.find((c) => c.id === id);
      const chat: SavedChat = {
        id,
        title: old?.title ?? titleFrom(messages),
        subject: subj,
        messages: stripImages(messages),
        createdAt: old?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      };
      return [chat, ...prev.filter((c) => c.id !== id)].slice(0, MAX_CHATS);
    });

  /** File picker, paste and drop all come through here: every photo is compressed BEFORE it is stored. */
  const addFiles = (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (images.length < files.length) setError("Only image files can be attached.");
    const batch = images.slice(0, Math.max(0, MAX_IMAGES - imgs.length - pending));
    if (!batch.length) return;
    const draft = draftRef.current;
    setPending((n) => n + batch.length);
    Promise.allSettled(batch.map(compressImage)).then((results) => {
      setPending((n) => n - batch.length);
      if (draft !== draftRef.current) return;
      const done = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      setImgs((p) => [...p, ...done].slice(0, MAX_IMAGES));
      if (done.length < batch.length) setError("Couldn't read that image. Try a JPG or PNG, or take a screenshot.");
    });
  };

  const onPaste = (e: ClipboardEvent) => {
    const f = Array.from(e.clipboardData.items)
      .filter((i) => i.type.startsWith("image/"))
      .map((i) => i.getAsFile())
      .filter((x): x is File => !!x);
    if (f.length) {
      e.preventDefault();
      addFiles(f);
    }
  };

  const onDragOver = (e: DragEvent) => {
    if (Array.from(e.dataTransfer.types).includes("Files")) e.preventDefault();
  };

  const onDrop = (e: DragEvent) => {
    if (!e.dataTransfer.files.length) return;
    e.preventDefault();
    addFiles(Array.from(e.dataTransfer.files));
  };

  const reset = () => {
    draftRef.current++;
    setMsgs([]);
    setInput("");
    setImgs([]);
    setError(null);
    setActive(null);
    setShuffle((n) => n + 1);
  };

  /** Back to the welcome screen. Subject, year and theme are kept. */
  const newChat = () => {
    reset();
    setNav(false);
    setSettingsOpen(false);
  };

  /** Subject cards on the welcome screen: keeps anything already typed or attached. */
  const chooseSubject = (s: Subject) => {
    setSubject(s);
    setError(null);
  };

  const pick = (s: Subject) => {
    if (s === subject) return;
    setSubject(s);
    reset();
  };

  const openChat = (c: SavedChat) => {
    draftRef.current++;
    setSubject(c.subject);
    setMsgs(c.messages);
    setInput("");
    setImgs([]);
    setError(null);
    setActive(c.id);
    setNav(false);
  };

  const deleteChat = (id: string) => {
    setChats((p) => p.filter((c) => c.id !== id));
    if (activeRef.current === id) reset();
  };

  const openEntry = (e: GradedEntry) => {
    draftRef.current++;
    setSubject(e.subject);
    setInput("");
    setImgs([]);
    setNav(false);
    setError(null);
    setActive(null);
    setMsgs([
      {
        id: uid(),
        role: "user",
        // entries saved by the old grader mode kept the attempt separately
        content: e.studentAnswer ? `${e.question}\n\nMy answer:\n${e.studentAnswer}` : e.question,
        createdAt: e.timestamp,
      },
      {
        id: uid(),
        role: "assistant",
        content: e.summary,
        model: e.model,
        createdAt: e.timestamp,
        data: {
          specTag: e.specTag,
          score: e.score,
          maxMarks: e.maxMarks,
          summary: e.summary,
          markScheme: [],
          working: "",
          examinerTraps: [],
          explanation: "",
          nextSteps: ["Test me with another question on this topic", "Explain where I lost marks", "Give me a harder version of this question"],
        },
      },
    ]);
  };

  const send = async (override?: string) => {
    const chip = override !== undefined;
    const im = chip ? [] : imgs;
    const q = (override ?? input).trim();
    if (loading || (!chip && pending > 0) || (!q && !im.length)) return;
    const text = q || IMAGE_ONLY_PROMPT;
    const user: UIMsg = { id: uid(), role: "user", content: text, images: im, createdAt: Date.now() };
    const next = [...msgs, user];
    const chatId = activeRef.current ?? uid();
    const subj = subject;
    setActive(chatId);
    setMsgs(next);
    saveChat(chatId, next, subj);
    if (!chip) {
      setInput("");
      setImgs([]);
    }
    setError(null);
    setLoading(true);

    const ctx = `[Context: ${year === 12 ? "Year 12 (AS) student, keep to AS content." : "Year 13 student, full A-Level content allowed."}]\n`;
    // Past turns are text only: photos are sent once, with the message they belong to.
    const payload = next.map((m, i) => ({ role: m.role, content: i === next.length - 1 ? ctx + m.content : m.content }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payload,
          subject,
          marks,
          images: im.map(toInline).filter(Boolean),
        }),
      });
      // Platform errors (for example Vercel's 413 for an oversized request) are not JSON: show the real status.
      if (!(res.headers.get("content-type") ?? "").includes("application/json")) {
        if (activeRef.current === chatId)
          setError(
            res.status === 413
              ? "Your photos are too large to send (HTTP 413). Remove one and try again."
              : `The server returned HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ""}. Please try again.`,
          );
        return;
      }
      const r = await res.json();
      if (!r.ok) {
        if (activeRef.current === chatId) setError(r.error?.message ?? `Server error (HTTP ${res.status}). Please try again.`);
        return;
      }
      const d = r.data;
      const { score, maxMarks } = d;
      const reply: UIMsg = {
        id: uid(),
        role: "assistant",
        // sent back as history, so follow-ups can see the question, mark scheme and working
        content: [d.specTag, d.summary, d.explanation, ...d.markScheme, d.working].filter(Boolean).join("\n").slice(0, 6000),
        data: d,
        model: r.model,
        createdAt: Date.now(),
      };
      const final = [...next, reply];
      saveChat(chatId, final, subj);
      if (activeRef.current === chatId) setMsgs(final);
      if (d.specTag !== "OFF_TOPIC" && score !== null && maxMarks) {
        setHistory((h) => [
          { id: uid(), timestamp: Date.now(), subject, question: text, studentAnswer: "", score, maxMarks, summary: d.summary ?? "", specTag: d.specTag, model: r.model },
          ...h,
        ]);
      }
    } catch (e) {
      if (activeRef.current === chatId)
        setError(
          e instanceof TypeError
            ? "Network problem. Check your connection and try again."
            : `Something went wrong (${e instanceof Error ? e.message : "unknown error"}). Please try again.`,
        );
    } finally {
      setLoading(false);
    }
  };

  const sidebar = (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-[300px] flex-col border-r border-[color:var(--m-divider)] bg-[color:var(--m-sidebar)] transition-transform md:static md:translate-x-0 ${
        nav ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="px-5 py-4">
        <button onClick={newChat} className="group flex cursor-pointer items-center gap-3 text-left" aria-label="Mobic AI home, start a new chat">
          <Brand theme={theme} />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-5 pb-6">
        <div>
          <Label>Subject</Label>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((s) => (
              <Pill key={s.id} on={subject === s.id} onClick={() => pick(s.id)}>
                {s.label}
              </Pill>
            ))}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[color:var(--m-muted)]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            {SPEC[subject]}
          </div>
        </div>

        <div>
          <Label>Year</Label>
          <div className="grid grid-cols-2 gap-2">
            {([12, 13] as Year[]).map((y) => (
              <Pill key={y} on={year === y} onClick={() => setYear(y)} className="px-2 text-center text-xs leading-tight">
                {y === 12 ? "Year 12 (AS)" : "Year 13 (Full A-Level)"}
              </Pill>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[color:var(--m-faint)]">Recent chats</div>
            <button
              onClick={newChat}
              className="text-[11px] text-[color:var(--m-faint)] hover:text-[color:var(--m-muted)]"
            >
              New chat
            </button>
          </div>
          {chats.length === 0 ? (
            <div className="text-xs text-[color:var(--m-faint)]">Your conversations will appear here.</div>
          ) : (
            <ul className="max-h-64 space-y-1.5 overflow-y-auto">
              {chats.map((c) => (
                <li key={c.id} className="group relative">
                  <button
                    onClick={() => openChat(c)}
                    className={`w-full rounded-lg border px-3 py-2 pr-8 text-left transition ${
                      c.id === activeId ? "border-ice/50 bg-ice/10" : "border-[color:var(--m-border)] hover:border-[color:var(--m-border-strong)]"
                    }`}
                  >
                    <div className="truncate text-[13px] text-[color:var(--m-text)]">{c.title}</div>
                    <div className="truncate text-[11px] text-[color:var(--m-faint)]">
                      {SUBJECTS.find((s) => s.id === c.subject)?.label} ·{" "}
                      {new Date(c.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </div>
                  </button>
                  <button
                    onClick={() => deleteChat(c.id)}
                    aria-label="Delete chat"
                    className="absolute right-1.5 top-1.5 rounded p-1 text-[color:var(--m-faint)] transition hover:text-[color:var(--m-text)] focus:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <Label>Live averages</Label>
          <div className="space-y-3 rounded-xl border border-[color:var(--m-divider)] bg-[color:var(--m-canvas)] p-3">
            {stats.map((s) => (
              <div key={s.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-[color:var(--m-text)]">{s.label}</span>
                  <span className="text-[color:var(--m-muted)]">
                    {s.n ? `${s.pct}% · ${s.avg.toFixed(1)}/${s.avgMax.toFixed(1)} marks` : "No graded work"}
                  </span>
                </div>
                <Bar pct={s.pct} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[color:var(--m-faint)]">Graded history</div>
            {history.length > 0 && (
              <button onClick={() => confirm("Clear all graded history?") && setHistory([])} className="text-[11px] text-[color:var(--m-faint)] hover:text-[color:var(--m-muted)]">
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="text-xs text-[color:var(--m-faint)]">Answers you get marked will appear here.</div>
          ) : (
            <ul className="space-y-2">
              {history.slice(0, 30).map((h) => {
                const pct = Math.round((h.score / h.maxMarks) * 100);
                return (
                  <li key={h.id}>
                    <button onClick={() => openEntry(h)} className="w-full space-y-1.5 rounded-lg border border-[color:var(--m-border)] p-2.5 text-left transition hover:border-[color:var(--m-border-strong)]">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-[color:var(--m-text)]">{h.question.replace(/\s+/g, " ")}</span>
                        <span className="shrink-0 text-[color:var(--m-muted)]">
                          {h.score}/{h.maxMarks}
                        </span>
                      </div>
                      <div className="truncate text-[11px] text-[color:var(--m-faint)]">{h.summary || h.specTag}</div>
                      <div className="h-[2px] w-full rounded-full bg-[color:var(--m-track)]">
                        <div className="h-full rounded-full bg-ok" style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-[color:var(--m-divider)] px-5 py-3 text-[11px] text-[color:var(--m-faint)]">Built by Omar Hawamda</div>
    </aside>
  );

  return (
    <div data-mobic data-theme={theme} style={THEMES[theme] as CSSProperties} className="flex h-dvh bg-[color:var(--m-canvas)] text-[color:var(--m-text)]">
      <style dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
      {sidebar}
      {nav && <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setNav(false)} />}

      <main className="flex min-w-0 flex-1 flex-col" onPaste={onPaste} onDragOver={onDragOver} onDrop={onDrop}>
        <header className="flex h-12 shrink-0 items-center gap-3 border-b border-[color:var(--m-divider)] px-4">
          <button onClick={() => setNav(true)} className="text-[color:var(--m-muted)] md:hidden" aria-label="Open menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="min-w-0 truncate text-sm">{SUBJECT_LABEL[subject]}</div>
          <span className="hidden text-xs text-[color:var(--m-faint)] sm:inline">
            {year === 12 ? "Year 12 (AS)" : "Year 13 (Full A-Level)"}
          </span>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button onClick={newChat} className="rounded-lg border border-[color:var(--m-border)] px-3 py-1 text-xs text-[color:var(--m-muted)] transition hover:text-[color:var(--m-text)]">
              New chat
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              aria-label="Settings"
              title="Settings"
              className="cursor-pointer rounded-lg border border-[color:var(--m-border)] p-1.5 text-[color:var(--m-muted)] transition hover:text-[color:var(--m-text)]"
            >
              <SettingsIcon />
            </button>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8">
          <div className={`mx-auto flex max-w-3xl flex-col gap-7 ${msgs.length === 0 ? "min-h-full justify-center" : ""}`}>
            {msgs.length === 0 && (
              <div className="text-center">
                <div className="mx-auto mb-4 flex justify-center">
                  <Logo />
                </div>
                <h1 className="text-xl font-semibold tracking-tight">Mobic AI</h1>
                <p className="mt-1 text-sm text-[color:var(--m-muted)]">
                  {SUBJECT_LABEL[subject]} · {SPEC[subject]}
                </p>
                <p className="mx-auto mt-3 max-w-md text-sm text-[color:var(--m-faint)]">
                  Ask anything, paste an exam question, or send your answer to have it marked.
                </p>
                <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-2 min-[360px]:grid-cols-3 sm:gap-3">
                  {SUBJECT_CARDS.map((c) => (
                    <button
                      key={c.id}
                      aria-pressed={subject === c.id}
                      onClick={() => chooseSubject(c.id)}
                      className={`cursor-pointer rounded-2xl border px-2 py-3 text-center transition sm:py-4 ${
                        subject === c.id
                          ? "border-ice bg-ice/10 ring-1 ring-ice"
                          : "border-[color:var(--m-border)] bg-[color:var(--m-surface)] hover:border-ice/50"
                      }`}
                    >
                      <span className="block text-[15px] font-semibold text-[color:var(--m-text)]">{c.name}</span>
                      <span className="mt-1 block text-[11px] text-[color:var(--m-muted)]">{c.code}</span>
                    </button>
                  ))}
                </div>
                <div className="mx-auto mt-4 grid max-w-xl gap-2">
                  {starters.map((s) => (
                    <button key={s} disabled={loading} onClick={() => send(s)} className="rounded-xl border border-[color:var(--m-border)] bg-[color:var(--m-surface)] px-4 py-3 text-left text-[15px] leading-relaxed text-[color:var(--m-muted)] transition hover:border-ice/50 hover:text-[color:var(--m-text)] disabled:opacity-40">
                      {s}
                    </button>
                  ))}
                </div>
                <button onClick={() => setShuffle((n) => n + 1)} className="mt-4 inline-flex items-center gap-1.5 text-xs text-[color:var(--m-faint)] transition hover:text-[color:var(--m-text)]">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6" />
                  </svg>
                  Shuffle prompts
                </button>
              </div>
            )}

            {msgs.map((m) => (
              <div key={m.id} id={`msg-${m.id}`} className="scroll-mt-4">
                {m.role === "user" ? (
                  <div className="flex justify-end">
                    <div className="max-w-[85%] space-y-2 rounded-2xl border border-[color:var(--m-border)] bg-[color:var(--m-surface)] px-4 py-3">
                      {!!m.images?.length && (
                        <div className="flex flex-wrap gap-2">
                          {m.images.map((u, i) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={i} src={u} alt="Attachment" className="h-24 rounded-lg border border-[color:var(--m-border)] object-cover" />
                          ))}
                        </div>
                      )}
                      <div className="whitespace-pre-wrap text-[17px] font-normal leading-relaxed text-[color:var(--m-text)]">{m.content}</div>
                    </div>
                  </div>
                ) : m.data ? (
                  <Reply m={m} busy={loading} onStep={send} />
                ) : null}
              </div>
            ))}

            {loading && (
              <div role="status" className="flex items-center gap-3 text-[15px] text-[color:var(--m-muted)]">
                <span className="flex gap-1" aria-hidden>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[color:var(--m-muted)] [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[color:var(--m-muted)] [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[color:var(--m-muted)] [animation-delay:0s]" />
                </span>
                Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="shrink-0 border-t border-[color:var(--m-divider)] px-4 py-3">
          <div className="mx-auto max-w-3xl space-y-2.5">
            {error && <div className="rounded-lg border border-[color:var(--m-error-border)] bg-[color:var(--m-error-bg)] px-3 py-2 text-sm text-[color:var(--m-error-text)]">{error}</div>}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] uppercase tracking-wider text-[color:var(--m-faint)]">Marks</span>
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  onClick={() => setMarks(n)}
                  className={`rounded-full border px-2.5 py-1 text-xs transition ${
                    marks === n ? "border-ice/50 bg-ice/10 text-[color:var(--m-text)]" : "border-[color:var(--m-border)] text-[color:var(--m-muted)] hover:text-[color:var(--m-text)]"
                  }`}
                >
                  {n === 0 ? "Auto" : `${n}m`}
                </button>
              ))}
            </div>

            {(imgs.length > 0 || pending > 0) && (
              <div className="flex flex-wrap items-center gap-2">
                {imgs.map((u, i) => (
                  <div key={i} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u} alt="Attachment preview" className="h-16 rounded-lg border border-[color:var(--m-border)] object-cover" />
                    <button
                      onClick={() => setImgs((p) => p.filter((_, j) => j !== i))}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[color:var(--m-border)] bg-[color:var(--m-surface)] text-xs text-[color:var(--m-muted)] hover:text-[color:var(--m-text)]"
                      aria-label="Remove image"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {pending > 0 && (
                  <span role="status" className="text-xs text-[color:var(--m-muted)]">
                    Preparing photo...
                  </span>
                )}
              </div>
            )}

            <div className="flex items-end gap-2 rounded-xl border border-[color:var(--m-border)] bg-[color:var(--m-surface)] p-2 focus-within:border-[color:var(--m-border-strong)]">
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
              <button onClick={() => fileRef.current?.click()} className="rounded-lg p-2 text-[color:var(--m-muted)] transition hover:text-[color:var(--m-text)]" aria-label="Attach image" title="Attach image (or Ctrl+V a screenshot)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="9" cy="9" r="1.5" />
                  <path d="m21 15-4.5-4.5L6 21" />
                </svg>
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={2}
                placeholder="Ask a question, paste an exam question, or add your answer to get it marked..."
                className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-1 py-2 text-[15px] leading-relaxed text-[color:var(--m-text)] outline-none placeholder:text-[color:var(--m-faint)]"
              />
              <button
                onClick={() => send()}
                disabled={loading || pending > 0 || (!input.trim() && !imgs.length)}
                className="rounded-lg border border-[color:var(--m-border)] bg-[color:var(--m-btn)] px-4 py-2 text-sm font-medium text-[color:var(--m-btn-text)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[color:var(--m-track)] disabled:text-[color:var(--m-faint)]"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </main>
      {settingsOpen && <SettingsModal theme={theme} onTheme={setTheme} onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
