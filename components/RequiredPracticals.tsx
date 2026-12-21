
"use client";
import { updateQuery } from "@/lib/routes";
import { useSearchParams } from "next/navigation";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import katex from "katex";
import "katex/dist/katex.min.css";
import { PRACTICALS_BANK, RequiredPractical, Subject } from "../data/practicalsbank";

export interface RequiredPracticalsProps {
  onClose?: () => void;
  /** Inside the app shell: no back button, no full-height page. */
  embedded?: boolean;
  /** Embedded: the course chosen in the app header decides which practicals show. */
  course?: string;
}

// All app colours come from the theme variables, so this screen follows light, dark, high contrast and warm.
const C = { bg: "var(--m-canvas)", panel: "var(--m-surface)", line: "var(--m-border-strong)", text: "var(--m-text)", mute: "var(--m-muted)" };
const ACCENT: Record<Subject, string> = { Biology: "var(--m-accent-text)", Chemistry: "var(--m-good)" };

const card: React.CSSProperties = { background: C.panel, border: "none", borderRadius: 24, padding: 22, minWidth: 0 };
const heading: React.CSSProperties = { margin: "0 0 12px", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" };
const button: React.CSSProperties = { background: "var(--m-track)", color: "var(--m-heading)", border: "1px solid transparent", borderRadius: 999, padding: "9px 18px", font: "inherit", fontSize: 14, fontWeight: 600, cursor: "pointer", minHeight: 40 };
const list: React.CSSProperties = { margin: 0, paddingLeft: 20, display: "grid", gap: 8 };

/* Escapes all non-maths text before it is inserted as HTML. */
function renderRich(source: string): string {
  const maths: string[] = [];
  const held = source.replace(
    /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g,
    (_m, a, b, c, d) => {
      maths.push(katex.renderToString(a ?? b ?? c ?? d, { throwOnError: false, displayMode: Boolean(a ?? b) }));
      return `@@M${maths.length - 1}@@`;
    }
  );
  return held
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/^#{1,6}\s+(.+)$/gm, "<strong>$1</strong>")
    .replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`\n]+?)`/g, "<code>$1</code>")
    .replace(/@@M(\d+)@@/g, (_m, i) => maths[Number(i)] ?? "");
}

function Rich({ text }: { text: string }) {
  return <span dangerouslySetInnerHTML={{ __html: renderRich(text) }} />;
}

function Section({ title, accent, items, ordered }: { title: string; accent: string; items: string[]; ordered?: boolean }) {
  if (!items.length) return null;
  const Tag = ordered ? "ol" : "ul";
  return (
    <section style={card}>
      <h2 style={{ ...heading, color: accent }}>{title}</h2>
      <Tag style={{ ...list, listStyle: ordered ? "decimal" : "disc" }}>
        {items.map((item, i) => (
          <li key={i} tabIndex={item.includes("$") ? 0 : undefined} style={{ overflowWrap: "anywhere" }}>
            <Rich text={item} />
          </li>
        ))}
      </Tag>
    </section>
  );
}

function Video({ practical }: { practical: RequiredPractical }) {
  const videos = [{ label: practical.extraVideos.length ? "Part 1" : "Video", videoId: practical.videoId }, ...practical.extraVideos];
  if (practical.number === 7 && practical.subject === "Chemistry") videos[0].label = "7a";
  if (practical.number === 10 && practical.subject === "Chemistry") videos[0].label = "Solid, part 1";
  const [index, setIndex] = useState(0);
  const id = videos[index].videoId;
  const frame: React.CSSProperties = { width: "100%", aspectRatio: "16 / 9", borderRadius: 14, border: `1px solid ${C.line}`, background: "#000", display: "block" };

  return (
    <div className="mrp-video">
      {id ? (
        <iframe
          key={id}
          style={frame}
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
          title={`${practical.code}: ${videos[index].label}`}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <div style={{ ...frame, background: C.panel, display: "grid", placeItems: "center", color: C.mute }}>
          No video has been added for this practical yet.
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 10 }}>
        {videos.length > 1 &&
          videos.map((v, i) => (
            <button key={v.videoId} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} style={{ ...button, padding: "4px 10px", fontSize: 12, borderColor: i === index ? ACCENT[practical.subject] : C.line }}>
              {v.label}
            </button>
          ))}
        {id && (
          <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer" style={{ marginLeft: "auto", color: C.mute, fontSize: 13 }}>
            Open on YouTube ↗
          </a>
        )}
      </div>
    </div>
  );
}

function NotebookIcon({ accent }: { accent: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke={C.text} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <rect x="6" y="3" width="21" height="26" rx="2.5" />
      <path d="M10.5 3v26M4 8h4M4 13h4M4 19h4M4 24h4" />
      <path d="M16.5 10h5M17.5 10v5L14.5 21.2a1 1 0 0 0 .9 1.5h7.2a1 1 0 0 0 .9-1.5L20.5 15v-5" stroke={accent} />
      <path d="M16.2 19h5.6" stroke={accent} />
    </svg>
  );
}

function LabSheet({ practical, onClose }: { practical: RequiredPractical; onClose: () => void }) {
  const key = `mobic_lab_notes_${practical.id}`;
  const [notes, setNotes] = useState(() => {
    try {
      return window.localStorage.getItem(key) ?? "";
    } catch {
      return "";
    }
  });
  const [saved, setSaved] = useState(true);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    area.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(140, el.scrollHeight)}px`;
  }, [notes]);

  const update = (value: string) => {
    setNotes(value);
    try {
      window.localStorage.setItem(key, value);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  };

  const css = `
    .mrp-overlay{position:fixed;inset:0;z-index:2147483000;overflow:auto;overscroll-behavior:contain;background:rgba(3,5,9,.82);padding:24px 12px;animation:mrp-fade .2s ease}
    .mrp-sheet{max-width:794px;margin:0 auto;background:#fff;color:#0E1630;border-radius:6px;padding:24px 24px 40px 72px;font-family:ui-sans-serif,system-ui,sans-serif;
      background-image:linear-gradient(90deg,transparent 55px,#EF4444 55px,#EF4444 56px,transparent 56px);animation:mrp-rise .25s ease}
    .mrp-lines{width:100%;box-sizing:border-box;border:0;outline:0;resize:none;overflow:hidden;padding:0;display:block;min-height:clamp(140px,100dvh - 18rem,560px);margin:0;color:#0E1630;font:15px/28px ui-sans-serif,system-ui,sans-serif;
      background:repeating-linear-gradient(#fff 0,#fff 27px,#CBD5E1 27px,#CBD5E1 28px)}
    .mrp-print-text{display:none;white-space:pre-wrap;overflow-wrap:anywhere}
    @keyframes mrp-fade{from{opacity:0}}
    @keyframes mrp-rise{from{transform:translateY(12px);opacity:0}}
    @media (prefers-reduced-motion:reduce){.mrp-overlay,.mrp-sheet{animation:none}}
    @media print{
      @page{size:A4;margin:12mm}
      html,body{background:#fff!important;height:auto!important;min-height:0!important;overflow:visible!important;margin:0!important;padding:0!important}
      body>*:not(.mrp-overlay){display:none!important}
      .mrp-overlay{position:static!important;background:#fff!important;padding:0!important;overflow:visible!important;animation:none!important}
      .mrp-sheet{max-width:none!important;border-radius:0!important;animation:none!important;padding-top:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      .mrp-no-print,textarea.mrp-lines{display:none!important}
      .mrp-print-text{display:block!important;min-height:896px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    }`;

  return createPortal(
    <div className="mrp-overlay" role="dialog" aria-modal="true" aria-label={`Lab notebook for ${practical.code}`}>
      <style>{css}</style>
      <div className="mrp-sheet">
        <div className="mrp-no-print" style={{ display: "flex", gap: 8, justifyContent: "flex-end", alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
          <span style={{ marginRight: "auto", fontSize: 12, color: saved ? "#475569" : "#B91C1C" }}>
            {saved ? "Saved on this device as you type" : "Could not save: print or copy your notes"}
          </span>
          <button type="button" style={{ ...button, color: "#0E1630", borderColor: "#CBD5E1" }} onClick={() => window.print()}>Print Notes</button>
          <button type="button" style={{ ...button, color: "#0E1630", borderColor: "#CBD5E1" }} onClick={onClose}>Close</button>
        </div>
        <div style={{ borderBottom: "2px solid #0E1630", paddingBottom: 10, marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em" }}>{practical.code} · LAB NOTEBOOK</div>
          <div style={{ fontSize: 17, fontWeight: 600, marginTop: 4 }}>{practical.title}</div>
        </div>
        <textarea ref={area} className="mrp-lines" aria-label="Lab notes" placeholder="Write your method, results and observations here." value={notes} onChange={(e) => update(e.target.value)} />
        <div className="mrp-lines mrp-print-text">{notes}</div>
      </div>
    </div>,
    document.body
  );
}

function ExamCheck({ practical }: { practical: RequiredPractical }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const accent = ACCENT[practical.subject];
  return (
    <section style={card}>
      <h2 style={{ ...heading, color: accent }}>3-Question Exam Check</h2>
      {practical.quiz.map((item, qi) => {
        const choice = picked[qi];
        const done = choice !== undefined;
        return (
          <div key={qi} style={{ marginTop: qi ? 24 : 0 }}>
            <p style={{ margin: "0 0 10px", fontWeight: 600 }}>{qi + 1}. <Rich text={item.question} /></p>
            <div style={{ display: "grid", gap: 8 }}>
              {item.options.map((option, oi) => {
                const right = done && oi === item.correctIndex;
                const wrong = done && oi === choice && !right;
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={done}
                    aria-pressed={choice === oi}
                    onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                    style={{ ...button, textAlign: "left", cursor: done ? "default" : "pointer", borderColor: right ? "var(--m-good)" : wrong ? "var(--m-bad)" : C.line }}
                  >
                    <strong style={{ marginRight: 10, color: C.mute }}>{"ABCD"[oi]}</strong>
                    <Rich text={option} />
                    {right && <span style={{ float: "right", color: "var(--m-good)" }}>Correct</span>}
                    {wrong && <span style={{ float: "right", color: "var(--m-bad)" }}>Your answer</span>}
                  </button>
                );
              })}
            </div>
            {done && (
              <p aria-live="polite" style={{ margin: "10px 0 0", color: C.mute }}>
                <Rich text={item.explanation} />
              </p>
            )}
          </div>
        );
      })}
      {Object.keys(picked).length > 0 && (
        <button type="button" style={{ ...button, marginTop: 20 }} onClick={() => setPicked({})}>Reset answers</button>
      )}
    </section>
  );
}

interface Exchange {
  question: string;
  answer: string;
  error?: boolean;
}

function AskAI({ practical }: { practical: RequiredPractical }) {
  const [input, setInput] = useState("");
  const [log, setLog] = useState<Exchange[]>([]);
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const send = async () => {
    const question = input.trim();
    if (!question || busy) return;
    setBusy(true);
    setInput("");
    controller.current = new AbortController();
    const content = [
      `AQA A-level ${practical.subject} ${practical.code}: ${practical.title}`,
      `Method:\n${practical.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`,
      `Examiner notes:\n${practical.examinerNotes.map((n) => `- ${n}`).join("\n")}`,
      `Student question: ${question}`,
    ].join("\n\n");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content }], subject: practical.subject }),
        signal: controller.current.signal,
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const raw = await res.text();
      let answer = raw;
      try {
        const data = JSON.parse(raw);
        if (typeof data === "string") answer = data;
        else answer = [data?.reply, data?.answer, data?.text].find((v) => typeof v === "string") ?? "";
      } catch {
        /* plain-text response */
      }
      if (!answer.trim()) throw new Error("Empty response");
      setLog((l) => [...l, { question, answer }]);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setLog((l) => [...l, { question, answer: "The answer could not be loaded. Please try again.", error: true }]);
      setInput((current) => current || question);
    }
    setBusy(false);
  };

  return (
    <section style={card}>
      <h2 style={{ ...heading, color: ACCENT[practical.subject] }}>Ask AI About This Practical</h2>
      <div aria-live="polite">
        {log.map((x, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            <p style={{ margin: "0 0 8px", color: C.mute, whiteSpace: "pre-wrap" }}>{x.question}</p>
            <div style={{ background: C.bg, border: `1px solid ${C.line}`, borderRadius: 10, padding: 16, whiteSpace: "pre-wrap", overflowWrap: "anywhere", overflowX: "auto", color: x.error ? "#FCA5A5" : C.text }}>
              <Rich text={x.answer} />
            </div>
          </div>
        ))}
        {busy && <p style={{ color: C.mute }}>Thinking…</p>}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-end", background: C.bg, border: `1px solid ${C.line}`, borderRadius: 14, padding: 8 }}>
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          aria-label="Question about this practical"
          placeholder={`Ask about ${practical.code}…`}
          style={{ flex: 1, minWidth: 0, background: "transparent", border: 0, color: C.text, font: "inherit", resize: "none", padding: 8 }}
        />
        <button type="button" onClick={send} disabled={busy || !input.trim()} style={{ ...button, background: C.text, color: C.bg, opacity: busy || !input.trim() ? 0.4 : 1 }}>
          Send
        </button>
      </div>
    </section>
  );
}

function PracticalView({ practical }: { practical: RequiredPractical }) {
  const accent = ACCENT[practical.subject];
  const { variables: v } = practical;

  return (
    <div className="mrp-body">
      <div className="mrp-intro">
        <header>
          <h1 className="m-title">{practical.title}</h1>
          <p style={{ color: accent, fontSize: 13, marginTop: 6 }}>{practical.code} · {practical.specRef}</p>
        </header>
        <Video practical={practical} />
        <section className="mrp-summary">
          <h2 style={{ ...heading, color: accent }}>Summary</h2>
          <p style={{ margin: 0 }}><Rich text={practical.summary} /></p>
        </section>
      </div>
      <section style={card} aria-labelledby="mrp-vars">
        <h2 id="mrp-vars" style={{ ...heading, color: accent }}>Variables</h2>
        <dl style={{ margin: 0 }}>
          {([["Independent variable", v.independent], ["Dependent variable", v.dependent], ["Control variables", v.control]] as [string, string[]][])
            .filter(([, items]) => items.length)
            .map(([label, items], i) => (
              <div key={label} style={{ display: "grid", gridTemplateColumns: "minmax(0, 11rem) minmax(0, 1fr)", gap: "4px 24px", padding: "14px 0", borderTop: i ? "1px solid var(--m-border)" : "none" }} className="mrp-var">
                <dt style={{ fontWeight: 700, color: "var(--m-heading)" }}>{label}</dt>
                <dd style={{ margin: 0 }}>
                  <ul style={{ ...list, gap: 4 }}>
                    {items.map((item, j) => (
                      <li key={j} style={{ overflowWrap: "anywhere" }}>
                        <Rich text={item} />
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
        </dl>
      </section>
      <Section title="Key reagents" accent={accent} items={practical.reagents} />
      <Section title="Key observations" accent={accent} items={practical.observations} />
      <Section title="Apparatus" accent={accent} items={practical.apparatus} />
      <Section title="Step-by-step method" accent={accent} items={practical.steps} ordered />
      <Section title="AQA examiner mark-scheme notes" accent={accent} items={practical.examinerNotes} />
      <Section title="Safety and sources of error" accent={accent} items={practical.safetyAndErrors} />
      <ExamCheck practical={practical} />
      <AskAI practical={practical} />
    </div>
  );
}

export default function RequiredPracticals({ onClose, embedded = false, course }: RequiredPracticalsProps) {
  const [picked, setSubject] = useState<Subject>("Biology");
  const followsHeader = embedded && !!course;
  const unsupported = followsHeader && course !== "Biology" && course !== "Chemistry";
  const subject: Subject = followsHeader && !unsupported ? (course as Subject) : picked;
  const query = useSearchParams();
  const number = Number(query.get("practical")) || 1;
  const setNumber = (practical:number) => updateQuery({practical,notebook:null});
  const root = useRef<HTMLDivElement>(null);
  const items = PRACTICALS_BANK.filter((p) => p.subject === subject);
  const practical = items.find((p) => p.number === number) ?? items[0];

  const open = query.has("notebook");
  const setOpen = React.useCallback((visible:boolean) => updateQuery({notebook:visible ? 1 : null}), []);
  const notebook = useRef<HTMLButtonElement>(null);
  const close = React.useCallback(() => {
    setOpen(false);
    notebook.current?.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    const scroller = embedded ? root.current?.closest(".m-scroll") : root.current;
    scroller?.scrollTo({ top: 0 });
  }, [embedded, practical.id]);

  if (unsupported)
    return (
      <>
        <h1 className="m-title mb-3">Required practicals</h1>
        <p role="status" style={{ color: C.mute, fontSize: 15, lineHeight: 1.6, maxWidth: 560 }}>
          There are no required practicals to show for {course}. They are available for Biology and Chemistry. Pick one of those courses at the top to see them.
        </p>
      </>
    );

  return (
    <div ref={root} className="mrp-root" style={{ height: embedded ? "auto" : "100%", overflowY: embedded ? "visible" : "auto", background: embedded ? "transparent" : C.bg, color: C.text, fontFamily: "inherit", fontSize: 14, lineHeight: 1.65 }}>
      <style>{`
        .mrp-root *{box-sizing:border-box}
        .mrp-root button:focus-visible,.mrp-root a:focus-visible,.mrp-root textarea:focus-visible{outline:2px solid ${ACCENT[subject]};outline-offset:2px}
        .mrp-root .katex-display{overflow-x:auto;overflow-y:hidden}
        /* long equations (a full reaction in a list item) may break after a + or an arrow instead of pushing the page sideways */
        .mrp-root .katex, .mrp-root .katex-html{white-space:normal}
        .mrp-root li{min-width:0}
        /* an equation that cannot break scrolls inside its own list item, never the whole page */
        .mrp-root li:has(.katex), .mrp-root p:has(.katex){overflow-x:auto;overflow-y:hidden}
        .mrp-root{container:practical / inline-size;max-width:72rem;margin-inline:auto;overflow-wrap:anywhere}
        .mrp-body,.mrp-intro{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem}
        .mrp-intro{align-items:start}
        .mrp-intro h1{font-size:clamp(1.125rem,2.4cqw,1.5rem)}
        .mrp-video{width:100%;max-width:max(min(100%, 16rem),calc((100cqh - 7rem) * 16 / 9));margin-inline:auto}
        .mrp-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:16px}
        .mrp-choose,.mrp-book{display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:6px 12px;border-radius:10px;font-weight:500}
        .mrp-choose{position:relative;max-width:100%;background:var(--m-surface);border:1px solid var(--m-border-strong)}
        .mrp-choose:focus-within{outline:2px solid var(--m-focus-field,#385B9E)}
        .mrp-choose select{position:absolute;inset:0;width:100%;height:100%;opacity:0}
        .mrp-book:hover,.mrp-choose:hover{background:var(--m-track)}
        .mrp-book svg{width:22px;height:22px}
        @container practical (min-width:44rem){
          .mrp-intro{grid-template-columns:minmax(0,1.7fr) minmax(16rem,1fr);column-gap:clamp(1rem,3cqw,2rem)}
          .mrp-intro header{grid-column:1/-1}
        }
        @container workspace (max-height: 32rem){
          .mrp-nav{margin-bottom:8px}
          .mrp-intro .mrp-video{grid-row:1;grid-column:1/-1;max-width:max(13rem,calc((100cqh - 5rem) * 16 / 9))}
        }
        /* Landscape with large text: put the controls beside the video. */
        .mrp-short{display:none}
        @container workspace (height < 13rem) and (width >= 23rem) {
          .mrp-root{display:grid;grid-template-columns:6rem minmax(0,1fr);gap:.75rem}
          .mrp-body,.mrp-intro{display:contents}
          .mrp-body>section,.mrp-intro>header,.mrp-summary{grid-column:1/-1}
          .mrp-nav{grid-column:1;grid-row:1;flex-direction:column;justify-content:flex-start;margin:0}
          .mrp-choose{padding-inline:6px}
          .mrp-long,.mrp-book span{display:none}
          .mrp-short{display:inline}
          .mrp-intro .mrp-video{grid-column:2;max-width:calc((100cqh - 1.25rem) * 16 / 9)}
        }
        @container practical (max-width:40rem){.mrp-var{grid-template-columns:minmax(0,1fr)!important}}
        @container practical (max-width:26rem){.mrp-book span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}}
      `}</style>
      {!followsHeader && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {embedded ? <span /> : <button type="button" style={button} onClick={() => onClose?.()}>← Back to Chat</button>}
          <div style={{ display: "flex", gap: 6 }}>
            {(["Biology", "Chemistry"] as Subject[]).map((s) => (
              <button key={s} type="button" aria-pressed={s === subject} onClick={() => { setSubject(s); setNumber(1); }} style={{ ...button, borderColor: s === subject ? ACCENT[s] : C.line, color: s === subject ? ACCENT[s] : C.mute }}>
                {s} (12)
              </button>
            ))}
          </div>
        </div>
      )}
      <nav className="mrp-nav" aria-label="Required practicals">
        <label className="mrp-choose">
          <span className="mrp-long" aria-hidden>Required practical {practical.number} of {items.length}</span>
          <span className="mrp-short" aria-hidden>RP {practical.number}</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
          <select aria-label="Choose a required practical" value={practical.number} onChange={(event) => setNumber(Number(event.target.value))}>
            {items.map((p) => <option key={p.id} value={p.number}>RP{p.number} · {p.title}</option>)}
          </select>
        </label>
        <button type="button" ref={notebook} onClick={() => setOpen(true)} className="mrp-book" aria-label="Lab Notebook" title="Lab Notebook">
          <NotebookIcon accent={ACCENT[subject]} />
          <span>Lab Notebook</span>
        </button>
      </nav>
      <PracticalView key={practical.id} practical={practical} />
      {open && <LabSheet practical={practical} onClose={close} />}
    </div>
  );
}
