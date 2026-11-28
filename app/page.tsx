"use client";

import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/contrib/mhchem";
import {
  SUBJECT_LABEL,
  type ChatMessage,
  type GradedEntry,
  type GradedHistory,
  type Mode,
  type Subject,
} from "@/types/mobic";

type Style = "solver" | "grader" | "tutor";
type Year = 12 | 13;
type UIMsg = ChatMessage & { images?: string[] };
type SavedChat = {
  id: string;
  title: string;
  subject: Subject;
  mode: Style;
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
const STYLES: { id: Style; label: string; desc: string }[] = [
  { id: "solver", label: "Mark-Scheme Solver", desc: "Exact mark scheme first, brief working" },
  { id: "grader", label: "Strict Grader", desc: "Mark your attempt like an examiner" },
  { id: "tutor", label: "Tutor Breakdown", desc: "Calm, step-by-step teaching of the idea" },
];
const STARTERS: Record<Subject, string[]> = {
  "aqa-biology": [
    "Explain how the structure of a mitochondrion relates to ATP production",
    "Give me a 6 mark question on the light-dependent reaction",
    "Compare competitive and non-competitive inhibition",
  ],
  "aqa-chemistry": [
    "Explain the mechanism for nucleophilic substitution of bromoethane with hydroxide ions",
    "Give me a 6 mark question on Le Chatelier's principle",
    "How would I convert propan-1-ol into propylamine?",
  ],
  "edexcel-maths": [
    "Find the stationary points of y = x^2 ln x",
    "Give me a 5 mark integration by parts question",
    "Prove by contradiction that root 2 is irrational",
  ],
};
const KEY = "mobic.history.v1";
const CHATS_KEY = "mobic.chats.v1";
const SETTINGS_KEY = "mobic.settings.v1";
const MAX_CHATS = 50;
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

const Bar = ({ pct }: { pct: number }) => (
  <div className="h-[3px] w-full rounded-full bg-white/10">
    <div className="h-full rounded-full bg-ok" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
  </div>
);

const Label = ({ children }: { children: ReactNode }) => (
  <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-faint">{children}</div>
);

const Heading = ({ children }: { children?: ReactNode }) => (
  <h4 className="!mb-3 !mt-8 !text-[20px] font-semibold leading-snug !text-white first:!mt-0">{children}</h4>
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
  <div className={`md space-y-5 font-normal !text-[17px] !leading-[1.8] !text-[#ECECEC] ${className}`}>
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
  <div className="border-t border-white/[0.08] pt-6">
    <div className="mb-3 text-[11px] font-medium uppercase tracking-wider text-faint">{title}</div>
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
        <span className="inline-block max-w-full truncate rounded-full border border-white/10 px-3 py-1 text-xs text-muted">
          {d.specTag}
        </span>
      )}
      {pct !== null && (
        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold">{d.score}</span>
            <span className="text-[15px] text-muted">/ {d.maxMarks} marks</span>
            <span className="ml-auto text-[15px] text-muted">{pct}%</span>
          </div>
          <Bar pct={pct} />
          {d.summary && <Md>{d.summary}</Md>}
        </div>
      )}
      {d.markScheme.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4">
          <div className="mb-3 text-[11px] font-medium uppercase tracking-wider text-faint">Mark scheme</div>
          <ul className="space-y-5">
            {d.markScheme.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-[13px] h-1 w-1 shrink-0 rounded-full bg-faint" />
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
                <span className="mt-[15px] h-px w-2 shrink-0 bg-faint" />
                <Md className="min-w-0 flex-1">{t}</Md>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {!exFirst && explanation && <div className="border-t border-white/[0.08] pt-6">{explanation}</div>}
      {d.nextSteps.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {d.nextSteps.map((s, i) => (
            <button
              key={i}
              disabled={busy}
              onClick={() => onStep(s)}
              className="rounded-full border border-white/10 px-3.5 py-2 text-left text-[13px] leading-snug text-muted transition hover:border-ice/50 hover:text-ink disabled:opacity-40"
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
      on ? "border-ice/50 bg-ice/10 text-ink" : "border-white/10 text-muted hover:border-white/25 hover:text-ink"
    } ${className}`}
  >
    {children}
  </button>
);

export default function Page() {
  const [subject, setSubject] = useState<Subject>("aqa-biology");
  const [year, setYear] = useState<Year>(13);
  const [style, setStyle] = useState<Style>("tutor");
  const [marks, setMarks] = useState(0);
  const [msgs, setMsgs] = useState<UIMsg[]>([]);
  const [input, setInput] = useState("");
  const [attempt, setAttempt] = useState("");
  const [attemptOpen, setAttemptOpen] = useState(true);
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
  const grader = style === "grader";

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
        if (STYLES.some((x) => x.id === s.style)) setStyle(s.style);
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
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ subject, year, style, marks }));
    } catch {}
  }, [subject, year, style, marks, ready]);
  useEffect(() => {
    const last = msgs[msgs.length - 1];
    if (!last) return;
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

  const saveChat = (id: string, messages: UIMsg[], subj: Subject, mode: Style) =>
    setChats((prev) => {
      const old = prev.find((c) => c.id === id);
      const chat: SavedChat = {
        id,
        title: old?.title ?? titleFrom(messages),
        subject: subj,
        mode,
        messages: stripImages(messages),
        createdAt: old?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      };
      return [chat, ...prev.filter((c) => c.id !== id)].slice(0, MAX_CHATS);
    });

  const addFiles = (files: File[]) =>
    files
      .filter((f) => f.type.startsWith("image/") && f.size <= 4e6)
      .slice(0, 4)
      .forEach((f) => {
        const r = new FileReader();
        r.onload = () => setImgs((p) => (p.length < 4 ? [...p, String(r.result)] : p));
        r.readAsDataURL(f);
      });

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

  const reset = () => {
    setMsgs([]);
    setInput("");
    setAttempt("");
    setImgs([]);
    setError(null);
    setActive(null);
  };

  const goHome = () => {
    setStyle("tutor");
    reset();
    setNav(false);
  };

  const pick = (s: Subject) => {
    if (s === subject) return;
    setSubject(s);
    reset();
  };

  const openChat = (c: SavedChat) => {
    setSubject(c.subject);
    setStyle(c.mode);
    setMsgs(c.messages);
    setInput("");
    setAttempt("");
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
    setSubject(e.subject);
    setStyle("grader");
    setAttemptOpen(true);
    setAttempt(e.studentAnswer);
    setNav(false);
    setError(null);
    setActive(null);
    setMsgs([
      { id: uid(), role: "user", content: e.question, createdAt: e.timestamp },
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
    if (loading || (!q && !im.length)) return;
    const g = grader && !chip;
    const st: Style = g ? "grader" : style === "grader" ? "tutor" : style;
    const att = g ? attempt.trim() || (im.length ? "(Student's attempt is in the attached image.)" : "") : "";
    if (g && !att) {
      setError("Add your attempt in the Your Attempt box (or attach a photo of it) so it can be marked.");
      setAttemptOpen(true);
      return;
    }
    const text = q || "Please answer the question in the attached image.";
    const user: UIMsg = { id: uid(), role: "user", content: text, images: im, createdAt: Date.now() };
    const next = [...msgs, user];
    const chatId = activeRef.current ?? uid();
    const subj = subject;
    const mode = style;
    setActive(chatId);
    setMsgs(next);
    saveChat(chatId, next, subj, mode);
    if (!chip) {
      setInput("");
      setImgs([]);
    }
    if (g) setAttempt("");
    setError(null);
    setLoading(true);

    const ctx = `[Context: ${year === 12 ? "Year 12 (AS) student, keep to AS content." : "Year 13 student, full A-Level content allowed."}]\n`;
    const payload = next.map((m, i) => ({ role: m.role, content: i === next.length - 1 ? ctx + m.content : m.content }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payload,
          subject,
          mode: (g ? "grader" : "tutor") as Mode,
          style: st,
          marks,
          studentAnswer: att,
          images: im.map(toInline).filter(Boolean),
        }),
      });
      const r = await res.json();
      if (!r.ok) {
        if (activeRef.current === chatId) setError(r.error.message);
        return;
      }
      const d = r.data;
      const { score, maxMarks } = d;
      const reply: UIMsg = {
        id: uid(),
        role: "assistant",
        content: `${d.specTag}\n${d.summary ?? d.explanation}`.slice(0, 1500),
        data: d,
        model: r.model,
        createdAt: Date.now(),
      };
      const final = [...next, reply];
      saveChat(chatId, final, subj, mode);
      if (activeRef.current === chatId) setMsgs(final);
      if (g && d.specTag !== "OFF_TOPIC" && score !== null && maxMarks) {
        setHistory((h) => [
          { id: uid(), timestamp: Date.now(), subject, question: text, studentAnswer: att, score, maxMarks, summary: d.summary ?? "", specTag: d.specTag, model: r.model },
          ...h,
        ]);
      }
    } catch {
      if (activeRef.current === chatId) setError("Network problem. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const sidebar = (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-[300px] flex-col border-r border-white/[0.08] bg-[#171717] transition-transform md:static md:translate-x-0 ${
        nav ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="px-5 py-4">
        <button onClick={goHome} className="flex cursor-pointer items-center gap-2.5 text-left" aria-label="Mobic AI home, start a new chat">
          <Logo />
          <span className="text-[17px] font-semibold tracking-tight">Mobic AI</span>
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
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-muted">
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
          <Label>Mode</Label>
          <div className="space-y-2">
            {STYLES.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setStyle(s.id);
                  if (s.id === "grader") setAttemptOpen(true);
                }}
                className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                  style === s.id ? "border-ice/50 bg-ice/10" : "border-white/10 hover:border-white/25"
                }`}
              >
                <div className={`text-[13px] ${style === s.id ? "text-ink" : "text-muted"}`}>{s.label}</div>
                <div className="text-[11px] text-faint">{s.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="text-[11px] font-medium uppercase tracking-wider text-faint">Recent chats</div>
            <button
              onClick={() => {
                reset();
                setNav(false);
              }}
              className="text-[11px] text-faint hover:text-muted"
            >
              New chat
            </button>
          </div>
          {chats.length === 0 ? (
            <div className="text-xs text-faint">Your conversations will appear here.</div>
          ) : (
            <ul className="max-h-64 space-y-1.5 overflow-y-auto">
              {chats.map((c) => (
                <li key={c.id} className="group relative">
                  <button
                    onClick={() => openChat(c)}
                    className={`w-full rounded-lg border px-3 py-2 pr-8 text-left transition ${
                      c.id === activeId ? "border-ice/50 bg-ice/10" : "border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="truncate text-[13px] text-ink">{c.title}</div>
                    <div className="truncate text-[11px] text-faint">
                      {SUBJECTS.find((s) => s.id === c.subject)?.label} ·{" "}
                      {new Date(c.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </div>
                  </button>
                  <button
                    onClick={() => deleteChat(c.id)}
                    aria-label="Delete chat"
                    className="absolute right-1.5 top-1.5 rounded p-1 text-faint transition hover:text-ink focus:opacity-100 md:opacity-0 md:group-hover:opacity-100"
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
          <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#212121] p-3">
            {stats.map((s) => (
              <div key={s.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-ink">{s.label}</span>
                  <span className="text-muted">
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
            <div className="text-[11px] font-medium uppercase tracking-wider text-faint">Graded history</div>
            {history.length > 0 && (
              <button onClick={() => confirm("Clear all graded history?") && setHistory([])} className="text-[11px] text-faint hover:text-muted">
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="text-xs text-faint">Questions you grade will appear here.</div>
          ) : (
            <ul className="space-y-2">
              {history.slice(0, 30).map((h) => {
                const pct = Math.round((h.score / h.maxMarks) * 100);
                return (
                  <li key={h.id}>
                    <button onClick={() => openEntry(h)} className="w-full space-y-1.5 rounded-lg border border-white/10 p-2.5 text-left transition hover:border-white/25">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-ink">{h.question.replace(/\s+/g, " ")}</span>
                        <span className="shrink-0 text-muted">
                          {h.score}/{h.maxMarks}
                        </span>
                      </div>
                      <div className="truncate text-[11px] text-faint">{h.summary || h.specTag}</div>
                      <div className="h-[2px] w-full rounded-full bg-white/10">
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

      <div className="border-t border-white/[0.08] px-5 py-3 text-[11px] text-faint">Built by Omar Hawamda</div>
    </aside>
  );

  return (
    <div className="flex h-dvh bg-[#212121]">
      {sidebar}
      {nav && <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setNav(false)} />}

      <main className="flex min-w-0 flex-1 flex-col" onPaste={onPaste}>
        <header className="flex h-12 shrink-0 items-center gap-3 border-b border-white/[0.08] px-4">
          <button onClick={() => setNav(true)} className="text-muted md:hidden" aria-label="Open menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="min-w-0 truncate text-sm">{SUBJECT_LABEL[subject]}</div>
          <span className="hidden text-xs text-faint sm:inline">
            {year === 12 ? "Year 12 (AS)" : "Year 13 (Full A-Level)"} · {STYLES.find((s) => s.id === style)!.label}
          </span>
          <button onClick={reset} className="ml-auto rounded-lg border border-white/10 px-3 py-1 text-xs text-muted transition hover:text-ink">
            New chat
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-8">
          <div className="mx-auto flex max-w-3xl flex-col gap-7">
            {msgs.length === 0 && (
              <div className="pt-[8vh] text-center">
                <div className="mx-auto mb-4 flex justify-center">
                  <Logo />
                </div>
                <h1 className="text-xl font-semibold tracking-tight">Mobic AI</h1>
                <p className="mt-1 text-sm text-muted">
                  {SUBJECT_LABEL[subject]} · {SPEC[subject]}
                </p>
                <div className="mx-auto mt-6 grid max-w-xl gap-2">
                  {STARTERS[subject].map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-xl border border-white/10 bg-[#2F2F2F] px-4 py-3 text-left text-[15px] leading-relaxed text-muted transition hover:border-ice/50 hover:text-ink">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {msgs.map((m) => (
              <div key={m.id} id={`msg-${m.id}`} className="scroll-mt-4">
                {m.role === "user" ? (
                  <div className="flex justify-end">
                    <div className="max-w-[85%] space-y-2 rounded-2xl border border-white/10 bg-[#2F2F2F] px-4 py-3">
                      {!!m.images?.length && (
                        <div className="flex flex-wrap gap-2">
                          {m.images.map((u, i) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={i} src={u} alt="Attachment" className="h-24 rounded-lg border border-white/10 object-cover" />
                          ))}
                        </div>
                      )}
                      <div className="whitespace-pre-wrap text-[17px] font-normal leading-relaxed text-[#ECECEC]">{m.content}</div>
                    </div>
                  </div>
                ) : m.data ? (
                  <Reply m={m} busy={loading} onStep={send} />
                ) : null}
              </div>
            ))}

            {loading && (
              <div role="status" className="flex items-center gap-3 text-[15px] text-muted">
                <span className="flex gap-1" aria-hidden>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-white/60 [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-white/60 [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-white/60 [animation-delay:0s]" />
                </span>
                {grader ? "Marking..." : "Thinking..."}
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="shrink-0 border-t border-white/[0.08] px-4 py-3">
          <div className="mx-auto max-w-3xl space-y-2.5">
            {error && <div className="rounded-lg border border-[#3A1D1D] bg-[#140A0A] px-3 py-2 text-sm text-[#F1A9A9]">{error}</div>}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] uppercase tracking-wider text-faint">Marks</span>
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  onClick={() => setMarks(n)}
                  className={`rounded-full border px-2.5 py-1 text-xs transition ${
                    marks === n ? "border-ice/50 bg-ice/10 text-ink" : "border-white/10 text-muted hover:text-ink"
                  }`}
                >
                  {n === 0 ? "Auto" : `${n}m`}
                </button>
              ))}
            </div>

            {grader && (
              <div className="rounded-xl border border-white/10 bg-[#2F2F2F]">
                <button onClick={() => setAttemptOpen((o) => !o)} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm">
                  <span>Your Attempt</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`text-muted transition ${attemptOpen ? "rotate-180" : ""}`} aria-hidden>
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                {attemptOpen && (
                  <textarea
                    value={attempt}
                    onChange={(e) => setAttempt(e.target.value)}
                    rows={4}
                    placeholder="Type or paste your answer here. A photo of handwritten work also works."
                    className="w-full resize-y rounded-b-xl border-t border-white/[0.08] bg-transparent px-3 py-2 text-[15px] leading-relaxed text-ink outline-none placeholder:text-faint"
                  />
                )}
              </div>
            )}

            {!!imgs.length && (
              <div className="flex flex-wrap gap-2">
                {imgs.map((u, i) => (
                  <div key={i} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u} alt="Attachment preview" className="h-16 rounded-lg border border-white/10 object-cover" />
                    <button
                      onClick={() => setImgs((p) => p.filter((_, j) => j !== i))}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-[#2F2F2F] text-xs text-muted hover:text-ink"
                      aria-label="Remove image"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-[#2F2F2F] p-2 focus-within:border-white/25">
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
              <button onClick={() => fileRef.current?.click()} className="rounded-lg p-2 text-muted transition hover:text-ink" aria-label="Attach image" title="Attach image (or Ctrl+V a screenshot)">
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
                placeholder={grader ? "Paste or type the exam question being marked..." : "Ask a question, or paste an exam question..."}
                className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-1 py-2 text-[15px] leading-relaxed text-ink outline-none placeholder:text-faint"
              />
              <button
                onClick={() => send()}
                disabled={loading || (!input.trim() && !imgs.length)}
                className="rounded-lg border border-white/10 bg-ink px-4 py-2 text-sm font-medium text-[#212121] transition hover:bg-white disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-faint"
              >
                {grader ? "Mark" : "Send"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
