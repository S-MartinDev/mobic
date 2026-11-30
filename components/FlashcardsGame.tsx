"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";

/* ────────────────────────────────────────────────────────────────────────────
   Types
──────────────────────────────────────────────────────────────────────────── */

export interface FlashcardsGameProps {
  onClose?: () => void;
}

type Subject = "Biology" | "Chemistry" | "Mathematics";
type ShapeId = "rounded" | "sharp" | "notched" | "pill" | "tabbed";
type ViewId = "decks" | "editor" | "study";

interface Card {
  id: string;
  front: string;
  back: string;
  frontImage?: string;
  backImage?: string;
  shape: ShapeId;
  themeId: string;
}

interface Deck {
  id: string;
  subject: Subject;
  title: string;
  cards: Card[];
}

interface EditorState {
  deckId: string | null;
  subject: Subject;
  title: string;
  cards: Card[];
}

interface Draft {
  editingId: string | null;
  front: string;
  back: string;
  frontImage?: string;
  backImage?: string;
  shape: ShapeId;
  themeId: string;
}

interface StudyState {
  deckId: string;
  title: string;
  subject: Subject;
  all: Card[];
  queue: Card[];
  index: number;
  mastered: Card[];
  review: Card[];
}

interface CardTheme {
  id: string;
  name: string;
  bg: string;
  border: string;
  text: string;
  accent: string;
}

/* ────────────────────────────────────────────────────────────────────────────
   Constants
──────────────────────────────────────────────────────────────────────────── */

const STORAGE_KEY = "mobic_flashcard_decks_v1";
const SUBJECTS: Subject[] = ["Biology", "Chemistry", "Mathematics"];

const C = {
  bg: "#090B10",
  panel: "#0D1017",
  panel2: "#121723",
  line: "#1C2433",
  line2: "#243049",
  text: "#E6EAF2",
  muted: "#8A94A8",
  accent: "#38BDF8",
  green: "#22C55E",
  red: "#F87171",
};

const SUBJECT_COLOR: Record<Subject, string> = {
  Biology: "#34D399",
  Chemistry: "#38BDF8",
  Mathematics: "#FBBF24",
};

const THEMES: CardTheme[] = [
  { id: "midnight", name: "Midnight Slate", bg: "#141B2D", border: "#3B4A6B", text: "#E6ECF8", accent: "#8FA6DA" },
  { id: "cobalt", name: "Cobalt Sky", bg: "#0F2A55", border: "#3B82F6", text: "#EAF2FF", accent: "#93C5FD" },
  { id: "emerald", name: "Emerald Lab", bg: "#053B2C", border: "#10B981", text: "#E8FFF6", accent: "#6EE7B7" },
  { id: "amber", name: "Amber Gold", bg: "#3A2A06", border: "#F59E0B", text: "#FFF7E0", accent: "#FCD34D" },
  { id: "violet", name: "Royal Violet", bg: "#2A1654", border: "#8B5CF6", text: "#F3EEFF", accent: "#C4B5FD" },
  { id: "crimson", name: "Crimson Rose", bg: "#4A0F23", border: "#F43F5E", text: "#FFEDF1", accent: "#FDA4AF" },
  { id: "teal", name: "Deep Teal", bg: "#0A3A3F", border: "#14B8A6", text: "#E6FFFC", accent: "#5EEAD4" },
  { id: "indigo", name: "Indigo Night", bg: "#1B1850", border: "#6366F1", text: "#EEF0FF", accent: "#A5B4FC" },
  { id: "copper", name: "Copper Bronze", bg: "#3B2113", border: "#C2763E", text: "#FFF0E4", accent: "#E9A875" },
  { id: "forest", name: "Forest Moss", bg: "#1F2E14", border: "#6B8E23", text: "#F0F7E4", accent: "#B5D37A" },
  { id: "obsidian", name: "Obsidian Charcoal", bg: "#16171A", border: "#52555C", text: "#EDEEF0", accent: "#A0A4AD" },
  { id: "arctic", name: "Arctic Ice", bg: "#E6F4FB", border: "#38A3D1", text: "#0B2A3A", accent: "#1D6F96" },
  { id: "parchment", name: "Warm Parchment", bg: "#F4E9D0", border: "#B08A4B", text: "#3A2A12", accent: "#8A6420" },
  { id: "neon", name: "Neon Cyan", bg: "#031418", border: "#22D3EE", text: "#D9FBFF", accent: "#22D3EE" },
];

const SHAPES: { id: ShapeId; label: string }[] = [
  { id: "rounded", label: "Rounded" },
  { id: "sharp", label: "Sharp" },
  { id: "notched", label: "Notched" },
  { id: "pill", label: "Pill" },
  { id: "tabbed", label: "Tabbed" },
];

function getTheme(id: string): CardTheme {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function makeSeed(): Deck[] {
  return [
    {
      id: uid(),
      subject: "Biology",
      title: "Biological Molecules",
      cards: [
        {
          id: uid(),
          shape: "rounded",
          themeId: "emerald",
          front: "What is the difference between α-glucose and β-glucose?",
          back: "In α-glucose the –OH group on carbon 1 is **below** the ring; in β-glucose it is **above** the ring. This changes how monomers join: α-glucose forms starch and glycogen (helical / branched), whereas β-glucose (alternate units inverted) forms straight cellulose chains.",
        },
        {
          id: uid(),
          shape: "tabbed",
          themeId: "cobalt",
          front: "Describe the induced-fit model of enzyme action.",
          back: "The active site is not initially perfectly complementary. Substrate binding causes the active site to change shape slightly so it becomes complementary, forming an enzyme–substrate complex. This puts strain on bonds in the substrate, lowering the activation energy.",
        },
        {
          id: uid(),
          shape: "sharp",
          themeId: "amber",
          front: "Name the bond that joins adjacent nucleotides in a polynucleotide strand and how it forms.",
          back: "A **phosphodiester bond**, formed by a condensation reaction (releasing water) between the phosphate group of one nucleotide and the 3' carbon (pentose sugar) of the next nucleotide.",
        },
      ],
    },
    {
      id: uid(),
      subject: "Chemistry",
      title: "Organic Mechanisms",
      cards: [
        {
          id: uid(),
          shape: "notched",
          themeId: "violet",
          front: "Describe the S$_N$2 mechanism for bromoethane reacting with aqueous hydroxide ions.",
          back: "1. The nucleophile OH$^-$ attacks the δ+ carbon from the side opposite the bromine (backside attack).\n2. A single concerted step: a curly arrow from the OH$^-$ lone pair to carbon, and a curly arrow from the C–Br bond to Br.\n3. One transition state; Br$^-$ leaves. Product: ethanol. Rate = $k[\\text{RBr}][\\text{OH}^-]$. Inversion of configuration occurs at a chiral centre.",
        },
        {
          id: uid(),
          shape: "pill",
          themeId: "teal",
          front: "Define a nucleophile.",
          back: "An electron-pair donor: a species with a lone pair that attacks an electron-deficient (δ+) carbon, forming a new covalent bond (e.g. OH$^-$, CN$^-$, NH$_3$).",
        },
        {
          id: uid(),
          shape: "rounded",
          themeId: "crimson",
          front: "Electrophilic addition of HBr to propene: what is the major product and why?",
          back: "**2-bromopropane**. The more stable secondary carbocation $(CH_3)_2CH^+$ forms in preference to the primary carbocation (alkyl groups are electron-donating through the inductive effect), and Br$^-$ then attacks it.",
        },
      ],
    },
    {
      id: uid(),
      subject: "Mathematics",
      title: "Differentiation & Integration",
      cards: [
        {
          id: uid(),
          shape: "sharp",
          themeId: "indigo",
          front: "Differentiate $y = x^n$ with respect to $x$.",
          back: "$$\\frac{dy}{dx} = nx^{n-1}$$ Multiply by the power, then reduce the power by 1.",
        },
        {
          id: uid(),
          shape: "tabbed",
          themeId: "amber",
          front: "State the result for $\\int x^n\\,dx$ and the restriction on $n$.",
          back: "$$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C, \\quad n \\neq -1$$ Don't forget the constant of integration $C$.",
        },
        {
          id: uid(),
          shape: "rounded",
          themeId: "neon",
          front: "Use the chain rule to differentiate $y = \\sin(3x^2)$.",
          back: "Let $u = 3x^2$, so $\\frac{du}{dx} = 6x$.\n$$\\frac{dy}{dx} = \\cos(3x^2)\\times 6x = 6x\\cos(3x^2)$$",
        },
      ],
    },
  ];
}

function emptyDraft(shape: ShapeId = "rounded", themeId: string = "midnight"): Draft {
  return { editingId: null, front: "", back: "", frontImage: undefined, backImage: undefined, shape, themeId };
}

/* ────────────────────────────────────────────────────────────────────────────
   Helpers: maths rendering, API parsing, image compression
──────────────────────────────────────────────────────────────────────────── */

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatPlain(s: string): string {
  return escapeHtml(s)
    .replace(/^#{1,6}\s*(.*)$/gm, "<strong>$1</strong>")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br/>");
}

function normalizeMath(s: string): string {
  return s
    .replace(/\\\[([\s\S]+?)\\\]/g, (_m: string, inner: string) => "$$" + inner + "$$")
    .replace(/\\\(([\s\S]+?)\\\)/g, (_m: string, inner: string) => "$" + inner + "$");
}

function mathToHtml(src: string): string {
  const text = normalizeMath(src || "");
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);
  return parts
    .map((p) => {
      if (p.length > 4 && p.startsWith("$$") && p.endsWith("$$")) {
        try {
          return katex.renderToString(p.slice(2, -2).trim(), { displayMode: true, throwOnError: false });
        } catch {
          return escapeHtml(p);
        }
      }
      if (p.length > 2 && p.startsWith("$") && p.endsWith("$") && !p.startsWith("$$")) {
        try {
          return katex.renderToString(p.slice(1, -1).trim(), { displayMode: false, throwOnError: false });
        } catch {
          return escapeHtml(p);
        }
      }
      return formatPlain(p);
    })
    .join("");
}

function Rich({ text, style }: { text: string; style?: React.CSSProperties }) {
  const html = useMemo(() => mathToHtml(text), [text]);
  return <div className="mfc-math" style={style} dangerouslySetInnerHTML={{ __html: html }} />;
}

function pickText(d: unknown): string | null {
  if (typeof d === "string") return d;
  if (d && typeof d === "object") {
    const o = d as Record<string, unknown>;
    for (const k of ["reply", "answer", "text", "content", "message", "response"]) {
      const v = o[k];
      if (typeof v === "string") return v;
      if (v && typeof v === "object") {
        const n = pickText(v);
        if (n) return n;
      }
    }
  }
  return null;
}

function parseChatPayload(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const data = JSON.parse(trimmed);
    return pickText(data) ?? trimmed;
  } catch {
    return trimmed;
  }
}

async function callChat(prompt: string, subject: Subject): Promise<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: prompt }], subject }),
  });
  const raw = await res.text();
  if (!res.ok) throw new Error("The AI request failed (" + res.status + ").");
  const out = parseChatPayload(raw);
  if (!out) throw new Error("The AI returned an empty response.");
  return out;
}

function fixNewlines(s: string): string {
  return s.replace(/\\n(?![a-zA-Z])/g, "\n").trim();
}

function parseCardJson(text: string): { front: string; back: string } | null {
  let s = text.replace(/```(?:json)?/gi, "").trim();
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  if (a === -1 || b <= a) return null;
  s = s.slice(a, b + 1);
  const repaired = s.replace(/\\(["\\/]|u[0-9a-fA-F]{4})|\\/g, (m: string, g?: string) => (g ? m : "\\\\"));
  for (const cand of [repaired, s]) {
    try {
      const o = JSON.parse(cand);
      if (o && typeof o.front === "string" && typeof o.back === "string") {
        return { front: fixNewlines(o.front), back: fixNewlines(o.back) };
      }
    } catch {
      /* try next candidate */
    }
  }
  return null;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file is not a valid image."));
      img.onload = () => {
        const max = 560;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas is not supported in this browser."));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/* ────────────────────────────────────────────────────────────────────────────
   Style helpers
──────────────────────────────────────────────────────────────────────────── */

function btn(variant: "primary" | "ghost" | "danger" | "green" | "red" = "ghost", extra?: React.CSSProperties): React.CSSProperties {
  const base: React.CSSProperties = {
    border: "1px solid " + C.line2,
    borderRadius: 10,
    padding: "9px 14px",
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    color: C.text,
    background: C.panel2,
    lineHeight: 1.2,
  };
  if (variant === "primary") {
    Object.assign(base, { background: C.accent, color: "#05222F", border: "1px solid " + C.accent });
  } else if (variant === "danger") {
    Object.assign(base, { background: "rgba(248,113,113,.08)", color: "#FCA5A5", border: "1px solid rgba(248,113,113,.3)" });
  } else if (variant === "green") {
    Object.assign(base, { background: "#16A34A", color: "#fff", border: "1px solid #22C55E" });
  } else if (variant === "red") {
    Object.assign(base, { background: "#E5484D", color: "#fff", border: "1px solid #F87171" });
  }
  return { ...base, ...extra };
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  background: "#0A0D14",
  border: "1px solid " + C.line,
  borderRadius: 10,
  color: C.text,
  padding: "10px 12px",
  fontSize: 14,
  fontFamily: "inherit",
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: C.muted,
  marginBottom: 6,
};

const panelStyle: React.CSSProperties = {
  background: C.panel,
  border: "1px solid " + C.line,
  borderRadius: 16,
  padding: 18,
};

function faceShape(shape: ShapeId, t: CardTheme): React.CSSProperties {
  const base: React.CSSProperties = {
    background: t.bg,
    color: t.text,
    border: "2px solid " + t.border,
    boxSizing: "border-box",
  };
  switch (shape) {
    case "sharp":
      return {
        ...base,
        borderRadius: 4,
        boxShadow: "inset 0 0 0 5px " + t.bg + ", inset 0 0 0 7px " + t.border,
      };
    case "notched":
      return {
        ...base,
        borderRadius: 8,
        clipPath: "polygon(0 0, calc(100% - 44px) 0, 100% 44px, 100% 100%, 0 100%)",
      };
    case "pill":
      return { ...base, borderRadius: 36 };
    case "tabbed":
      return { ...base, borderRadius: "4px 18px 18px 18px" };
    default:
      return { ...base, borderRadius: 20 };
  }
}

function miniShape(shape: ShapeId, t: CardTheme): React.CSSProperties {
  const base: React.CSSProperties = {
    width: 46,
    height: 30,
    background: t.bg,
    border: "2px solid " + t.border,
    boxSizing: "border-box",
    position: "relative",
  };
  switch (shape) {
    case "sharp":
      return { ...base, borderRadius: 2, boxShadow: "inset 0 0 0 2px " + t.bg + ", inset 0 0 0 3px " + t.border };
    case "notched":
      return { ...base, borderRadius: 3, clipPath: "polygon(0 0, calc(100% - 11px) 0, 100% 11px, 100% 100%, 0 100%)" };
    case "pill":
      return { ...base, borderRadius: 16 };
    case "tabbed":
      return { ...base, borderRadius: "2px 6px 6px 6px" };
    default:
      return { ...base, borderRadius: 9 };
  }
}

/* ────────────────────────────────────────────────────────────────────────────
   Card face + flip card
──────────────────────────────────────────────────────────────────────────── */

type CardLike = Pick<Card, "front" | "back" | "frontImage" | "backImage" | "shape" | "themeId">;

function CardFace({
  card,
  side,
  typed,
  style,
}: {
  card: CardLike;
  side: "front" | "back";
  typed?: string;
  style?: React.CSSProperties;
}) {
  const t = getTheme(card.themeId);
  const text = side === "front" ? card.front : card.back;
  const image = side === "front" ? card.frontImage : card.backImage;
  const pad = card.shape === "pill" ? "30px 48px" : card.shape === "sharp" ? "24px 28px" : "22px 26px";
  const hasTyped = side === "back" && !!typed && typed.trim().length > 0;
  const empty = !text && !image;

  return (
    <div
      style={{
        ...faceShape(card.shape, t),
        position: "relative",
        display: "flex",
        flexDirection: "column",
        padding: pad,
        ...style,
      }}
    >
      {card.shape === "tabbed" && (
        <div
          style={{
            position: "absolute",
            top: -28,
            left: 22,
            height: 28,
            minWidth: 112,
            padding: "0 16px",
            boxSizing: "border-box",
            background: t.border,
            color: t.bg,
            borderRadius: "10px 10px 0 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: ".14em",
          }}
        >
          {side === "front" ? "FRONT" : "BACK"}
        </div>
      )}
      {card.shape === "notched" && (
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 44,
            height: 44,
            background: t.border,
            clipPath: "polygon(0 0, 100% 100%, 0 100%)",
          }}
        />
      )}
      <div style={{ fontSize: 11, letterSpacing: ".16em", fontWeight: 800, color: t.accent, textTransform: "uppercase" }}>
        {side === "front" ? "Question" : "Answer"}
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", marginTop: 8 }}>
        <div style={{ margin: "auto", width: "100%", textAlign: "center" }}>
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={side === "front" ? "Question illustration" : "Answer illustration"}
              style={{ maxWidth: "100%", maxHeight: 150, borderRadius: 10, marginBottom: 10, objectFit: "contain" }}
            />
          )}
          {hasTyped && (
            <div
              style={{
                textAlign: "left",
                border: "1px dashed " + t.border,
                background: "rgba(128,128,128,.13)",
                borderRadius: 12,
                padding: "8px 12px",
                marginBottom: 12,
              }}
            >
              <div style={{ fontSize: 10.5, letterSpacing: ".14em", fontWeight: 800, color: t.accent }}>YOUR ANSWER</div>
              <Rich text={typed as string} style={{ fontSize: 14, lineHeight: 1.45, marginTop: 3 }} />
            </div>
          )}
          {hasTyped && (
            <div style={{ fontSize: 10.5, letterSpacing: ".14em", fontWeight: 800, color: t.accent, marginBottom: 4 }}>
              OFFICIAL ANSWER
            </div>
          )}
          {text ? (
            <Rich text={text} style={{ fontSize: 17, lineHeight: 1.55 }} />
          ) : empty ? (
            <div style={{ opacity: 0.55, fontSize: 14 }}>Nothing here yet</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function FlipCard({
  card,
  flipped,
  onFlip,
  typed,
  height,
}: {
  card: Card;
  flipped: boolean;
  onFlip: () => void;
  typed: string;
  height: number;
}) {
  const hidden: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
  };
  return (
    <div style={{ perspective: "1400px", width: "100%", marginTop: card.shape === "tabbed" ? 30 : 0 }}>
      <div
        onClick={onFlip}
        role="button"
        aria-label="Flip flashcard"
        style={{
          position: "relative",
          height,
          transformStyle: "preserve-3d",
          transition: "transform 450ms cubic-bezier(.4,.2,.2,1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          cursor: "pointer",
        }}
      >
        <CardFace card={card} side="front" style={hidden} />
        <CardFace card={card} side="back" typed={typed} style={{ ...hidden, transform: "rotateY(180deg)" }} />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Tutor avatar (flat editorial vector, chest-up)
──────────────────────────────────────────────────────────────────────────── */

function TutorAvatar() {
  return (
    <div
      style={{
        width: 64,
        height: 64,
        flexShrink: 0,
        borderRadius: 18,
        overflow: "hidden",
        border: "2px solid " + C.line2,
        background: "#CFE3F7",
        boxSizing: "border-box",
      }}
      aria-label="AI tutor"
      role="img"
    >
      <svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" style={{ display: "block" }}>
        <rect width="64" height="64" fill="#CFE3F7" />
        {/* sweater (deep navy) */}
        <path d="M4 64 C4 52 17 46 32 46 C47 46 60 52 60 64 Z" fill="#1E3A8A" />
        {/* neck */}
        <path d="M26.5 36 H37.5 V47 Q32 50 26.5 47 Z" fill="#D2A37E" />
        {/* shirt inside V-neck */}
        <polygon points="22,46 32,61 42,46 32,49" fill="#38BDF8" />
        <polygon points="22,46 32,61 42,46" fill="#38BDF8" />
        {/* collar lapels */}
        <polygon points="20.5,44.5 32,56 26,59 17.5,49" fill="#7DD3FC" />
        <polygon points="43.5,44.5 32,56 38,59 46.5,49" fill="#7DD3FC" />
        <polygon points="26.5,46.5 32,56 28,57.5" fill="#38BDF8" />
        <polygon points="37.5,46.5 32,56 36,57.5" fill="#38BDF8" />
        {/* ears */}
        <circle cx="18.2" cy="28.5" r="3.3" fill="#C6926B" />
        <circle cx="45.8" cy="28.5" r="3.3" fill="#C6926B" />
        {/* face: oval jaw */}
        <path
          d="M18.5 24 C18.5 14 24 10 32 10 C40 10 45.5 14 45.5 24 L45.5 30 C45.5 38 39 43.5 32 43.5 C25 43.5 18.5 38 18.5 30 Z"
          fill="#D2A37E"
        />
        {/* hair: cohesive rounded cap */}
        <path
          d="M17.4 28 C14.6 16 21.5 6 32 6 C42.5 6 49.4 16 46.6 28 C46.2 23 44.2 19.2 41.2 17.4 C37 19.6 27 19.6 22.8 17.4 C19.8 19.2 17.8 23 17.4 28 Z"
          fill="#18181B"
        />
        {/* scalloped curl contours */}
        <g fill="#18181B">
          <circle cx="22.6" cy="18" r="2.7" />
          <circle cx="27.2" cy="18.8" r="2.7" />
          <circle cx="32" cy="19" r="2.7" />
          <circle cx="36.8" cy="18.8" r="2.7" />
          <circle cx="41.4" cy="18" r="2.7" />
          <circle cx="19" cy="21.5" r="2.3" />
          <circle cx="45" cy="21.5" r="2.3" />
        </g>
        <g fill="#1E1B18">
          <circle cx="23" cy="9.6" r="3.3" />
          <circle cx="28.6" cy="7.4" r="3.3" />
          <circle cx="35.4" cy="7.4" r="3.3" />
          <circle cx="41" cy="9.6" r="3.3" />
          <circle cx="19.4" cy="14.6" r="3" />
          <circle cx="44.6" cy="14.6" r="3" />
        </g>
        {/* sunglasses */}
        <line x1="20.8" y1="28" x2="18.4" y2="27" stroke="#1E293B" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="43.2" y1="28" x2="45.6" y2="27" stroke="#1E293B" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="31.2" y1="28" x2="32.8" y2="28" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="26" cy="28" r="5.3" fill="#090B10" stroke="#1E293B" strokeWidth="1.2" />
        <circle cx="38" cy="28" r="5.3" fill="#090B10" stroke="#1E293B" strokeWidth="1.2" />
        <line x1="23.8" y1="30.2" x2="27.2" y2="25.8" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="25.6" y1="30.8" x2="28" y2="27.8" stroke="#7DD3FC" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="35.8" y1="30.2" x2="39.2" y2="25.8" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="37.6" y1="30.8" x2="40" y2="27.8" stroke="#7DD3FC" strokeWidth="0.8" strokeLinecap="round" />
        {/* calm closed lips (no nose) */}
        <path d="M28.6 37.4 Q32 38.9 35.4 37.4" fill="none" stroke="#9F6B53" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Image picker
──────────────────────────────────────────────────────────────────────────── */

function ImagePicker({
  label,
  value,
  onChange,
  onError,
}: {
  label: string;
  value?: string;
  onChange: (v: string | undefined) => void;
  onError: (msg: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={async (e) => {
          const f = e.target.files && e.target.files[0];
          e.target.value = "";
          if (!f) return;
          try {
            onError("");
            onChange(await compressImage(f));
          } catch (err) {
            onError(err instanceof Error ? err.message : "Image upload failed.");
          }
        }}
      />
      <button type="button" className="mfc-btn" style={btn("ghost", { padding: "7px 12px", fontSize: 12.5 })} onClick={() => ref.current?.click()}>
        📷 {value ? "Replace" : "Upload"} {label} Image
      </button>
      {value && (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt={label + " thumbnail"} style={{ height: 44, width: 44, objectFit: "cover", borderRadius: 8, border: "1px solid " + C.line2 }} />
          <button type="button" className="mfc-btn" style={btn("danger", { padding: "6px 10px", fontSize: 12 })} onClick={() => onChange(undefined)}>
            ✕ Remove
          </button>
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Pile stack
──────────────────────────────────────────────────────────────────────────── */

function PileStack({ count, color, label, icon }: { count: number; color: string; label: string; icon: string }) {
  const layers = Math.min(count, 3);
  return (
    <div style={{ width: 92, textAlign: "center", flexShrink: 0 }}>
      <div style={{ position: "relative", height: 78, width: 64, margin: "0 auto" }}>
        {Array.from({ length: Math.max(layers, 1) }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i * 3,
              top: 14 - i * 5,
              width: 56,
              height: 56,
              borderRadius: 12,
              border: "2px solid " + color,
              background: count === 0 ? "transparent" : "rgba(255,255,255,.03)",
              opacity: count === 0 ? 0.35 : 1 - (layers - 1 - i) * 0.0,
              borderStyle: count === 0 ? "dashed" : "solid",
              boxSizing: "border-box",
            }}
          />
        ))}
        <div
          key={count}
          style={{
            position: "absolute",
            left: 0,
            top: 14,
            width: 56,
            height: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            fontWeight: 800,
            color,
            animation: "mfcBump 350ms ease",
          }}
        >
          {count}
        </div>
      </div>
      <div style={{ fontSize: 11.5, fontWeight: 700, color, marginTop: 4 }}>
        {icon} {label}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Main component
──────────────────────────────────────────────────────────────────────────── */

export function FlashcardsGame({ onClose }: FlashcardsGameProps) {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [subject, setSubject] = useState<Subject>("Biology");
  const [view, setView] = useState<ViewId>("decks");
  const [storageWarning, setStorageWarning] = useState("");

  // editor
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [previewSide, setPreviewSide] = useState<"front" | "back">("front");
  const [aiTopic, setAiTopic] = useState("");
  const [aiStatus, setAiStatus] = useState<"idle" | "loading" | "error">("idle");
  const [aiError, setAiError] = useState("");
  const [imgError, setImgError] = useState("");
  const [formError, setFormError] = useState("");

  // study
  const [study, setStudy] = useState<StudyState | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState("");
  const [exiting, setExiting] = useState<"mastered" | "review" | null>(null);
  const [explain, setExplain] = useState<{ status: "idle" | "loading" | "done" | "error"; text: string }>({
    status: "idle",
    text: "",
  });

  const exitingRef = useRef<"mastered" | "review" | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const explainToken = useRef(0);

  /* KaTeX stylesheet */
  useEffect(() => {
    const id = "mfc-katex-css";
    if (document.getElementById(id)) return;
    const l = document.createElement("link");
    l.id = id;
    l.rel = "stylesheet";
    l.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css";
    document.head.appendChild(l);
  }, []);

  /* Load + seed */
  useEffect(() => {
    let loaded: Deck[] | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Array.isArray(parsed) &&
          parsed.every(
            (d) =>
              d &&
              typeof d.id === "string" &&
              typeof d.title === "string" &&
              SUBJECTS.includes(d.subject) &&
              Array.isArray(d.cards)
          )
        ) {
          loaded = parsed as Deck[];
        }
      }
    } catch {
      loaded = null;
    }
    setDecks(loaded ?? makeSeed());
    setHydrated(true);
  }, []);

  /* Persist */
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
      setStorageWarning("");
    } catch {
      setStorageWarning("Storage is full - your latest changes could not be saved. Remove images or delete a deck.");
    }
  }, [decks, hydrated]);

  /* Cleanup timers */
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  /* Space to flip */
  const studyActive = view === "study" && !!study && study.index < study.queue.length;
  useEffect(() => {
    if (!studyActive) return;
    const isTyping = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
    };
    const down = (e: KeyboardEvent) => {
      if (e.code !== "Space" || isTyping(e.target)) return;
      e.preventDefault();
      if (!exitingRef.current) setFlipped((f) => !f);
    };
    const up = (e: KeyboardEvent) => {
      if (e.code !== "Space" || isTyping(e.target)) return;
      e.preventDefault();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [studyActive]);

  /* Derived */
  const counts = useMemo(() => {
    const out = {} as Record<Subject, { decks: number; cards: number }>;
    SUBJECTS.forEach((s) => {
      const ds = decks.filter((d) => d.subject === s);
      out[s] = { decks: ds.length, cards: ds.reduce((n, d) => n + d.cards.length, 0) };
    });
    return out;
  }, [decks]);

  const subjectDecks = decks.filter((d) => d.subject === subject);

  /* ── Deck actions ── */

  const openNewDeck = () => {
    setEditor({ deckId: null, subject, title: "", cards: [] });
    setDraft(emptyDraft());
    setAiTopic("");
    setAiStatus("idle");
    setAiError("");
    setImgError("");
    setFormError("");
    setPreviewSide("front");
    setView("editor");
  };

  const openEditDeck = (deck: Deck) => {
    const last = deck.cards[deck.cards.length - 1];
    setEditor({ deckId: deck.id, subject: deck.subject, title: deck.title, cards: [...deck.cards] });
    setDraft(emptyDraft(last?.shape ?? "rounded", last?.themeId ?? "midnight"));
    setAiTopic("");
    setAiStatus("idle");
    setAiError("");
    setImgError("");
    setFormError("");
    setPreviewSide("front");
    setView("editor");
  };

  const deleteDeck = (deck: Deck) => {
    if (window.confirm('Delete deck "' + deck.title + '" and its ' + deck.cards.length + " cards?")) {
      setDecks((ds) => ds.filter((d) => d.id !== deck.id));
    }
  };

  /* ── Editor actions ── */

  const draftValid = (d: Draft) => !!(d.front.trim() || d.frontImage) && !!(d.back.trim() || d.backImage);

  const draftToCard = (d: Draft): Card => ({
    id: d.editingId ?? uid(),
    front: d.front.trim(),
    back: d.back.trim(),
    frontImage: d.frontImage,
    backImage: d.backImage,
    shape: d.shape,
    themeId: d.themeId,
  });

  const mergeCard = (cards: Card[], card: Card): Card[] =>
    cards.some((c) => c.id === card.id) ? cards.map((c) => (c.id === card.id ? card : c)) : [...cards, card];

  const addOrUpdateCard = () => {
    if (!editor) return;
    if (!draftValid(draft)) {
      setFormError("Add something to both the Front and the Back (text or an image) first.");
      return;
    }
    setFormError("");
    setEditor({ ...editor, cards: mergeCard(editor.cards, draftToCard(draft)) });
    setDraft(emptyDraft(draft.shape, draft.themeId));
    setPreviewSide("front");
  };

  const saveDeck = () => {
    if (!editor) return;
    let cards = editor.cards;
    if (draftValid(draft)) cards = mergeCard(cards, draftToCard(draft));
    const title = editor.title.trim() || "Untitled Deck";
    if (editor.deckId) {
      setDecks((ds) => ds.map((d) => (d.id === editor.deckId ? { ...d, title, subject: editor.subject, cards } : d)));
    } else {
      setDecks((ds) => [...ds, { id: uid(), subject: editor.subject, title, cards }]);
    }
    setSubject(editor.subject);
    setEditor(null);
    setView("decks");
  };

  const cancelEditor = () => {
    setEditor(null);
    setView("decks");
  };

  const generateWithAI = async () => {
    if (!editor || !aiTopic.trim() || aiStatus === "loading") return;
    setAiStatus("loading");
    setAiError("");
    const prompt =
      "You are an expert UK A-Level " +
      editor.subject +
      " teacher. Create ONE high-quality revision flashcard on this topic: \"" +
      aiTopic.trim() +
      "\".\nReply with ONLY valid JSON in exactly this shape and nothing else (no markdown fences, no commentary): " +
      '{"front":"...","back":"..."}\n' +
      "The front is a concise exam-style question. The back is a precise mark-scheme style answer (maximum about 70 words). " +
      "Use $...$ for inline maths/chemical notation and $$...$$ for display maths. Escape backslashes properly for JSON.";
    try {
      const reply = await callChat(prompt, editor.subject);
      const parsed = parseCardJson(reply);
      if (!parsed) throw new Error("Couldn't read the AI's card. Try rephrasing the topic.");
      setDraft((d) => ({ ...d, front: parsed.front, back: parsed.back }));
      setPreviewSide("front");
      setAiStatus("idle");
    } catch (e) {
      setAiStatus("error");
      setAiError(e instanceof Error ? e.message : "Something went wrong generating the card.");
    }
  };

  /* ── Study actions ── */

  const resetCardState = () => {
    explainToken.current += 1;
    setFlipped(false);
    setTyped("");
    setExplain({ status: "idle", text: "" });
    exitingRef.current = null;
    setExiting(null);
  };

  const beginRound = (base: StudyState, queue: Card[]) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    resetCardState();
    setStudy({ ...base, queue, index: 0, mastered: [], review: [] });
    setView("study");
  };

  const startStudy = (deck: Deck) => {
    if (deck.cards.length === 0) return;
    beginRound(
      { deckId: deck.id, title: deck.title, subject: deck.subject, all: deck.cards, queue: [], index: 0, mastered: [], review: [] },
      deck.cards
    );
  };

  const sortCard = (kind: "mastered" | "review") => {
    if (!study || exitingRef.current) return;
    const card = study.queue[study.index];
    if (!card) return;
    exitingRef.current = kind;
    setExiting(kind);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setStudy((s) =>
        s
          ? {
              ...s,
              index: s.index + 1,
              mastered: kind === "mastered" ? [...s.mastered, card] : s.mastered,
              review: kind === "review" ? [...s.review, card] : s.review,
            }
          : s
      );
      resetCardState();
    }, 380);
  };

  const explainCard = async () => {
    if (!study) return;
    const card = study.queue[study.index];
    if (!card || explain.status === "loading") return;
    const token = ++explainToken.current;
    setExplain({ status: "loading", text: "" });
    const prompt =
      "You are an expert, friendly UK A-Level " +
      study.subject +
      " tutor. Explain this flashcard step by step in mark-scheme style: the key points that earn marks, a common mistake to avoid, and a short worked example if relevant. " +
      "Use $...$ for inline maths and $$...$$ for display maths. Keep it under 220 words.\n\n" +
      "FRONT (question): " +
      (card.front || "(image only)") +
      (card.frontImage ? " [the front also includes an image]" : "") +
      "\nBACK (answer): " +
      (card.back || "(image only)") +
      (card.backImage ? " [the back also includes an image]" : "") +
      "\nSUBJECT: " +
      study.subject;
    try {
      const reply = await callChat(prompt, study.subject);
      if (token !== explainToken.current) return;
      setExplain({ status: "done", text: reply });
    } catch (e) {
      if (token !== explainToken.current) return;
      setExplain({ status: "error", text: e instanceof Error ? e.message : "Could not reach the tutor." });
    }
  };

  const backToDecks = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    resetCardState();
    setStudy(null);
    setView("decks");
  };

  /* ────────────────────────────────────────────────────────────────────────
     Render: header
  ──────────────────────────────────────────────────────────────────────── */

  const header = (
    <div
      style={{
        background: C.panel,
        borderBottom: "1px solid " + C.line,
        padding: "14px 20px",
        display: "flex",
        alignItems: "center",
        gap: 14,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: 6 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            background: C.accent,
            color: "#05222F",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 900,
            fontSize: 16,
          }}
        >
          M
        </div>
        <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-.01em" }}>Mobic Flashcards</div>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", flex: 1 }}>
        {SUBJECTS.map((s) => {
          const active = s === subject && view === "decks";
          return (
            <button
              key={s}
              type="button"
              className="mfc-btn"
              onClick={() => {
                setSubject(s);
                if (view === "study") backToDecks();
                else if (view === "editor") cancelEditor();
              }}
              style={{
                ...btn("ghost"),
                padding: "8px 12px",
                background: active ? "rgba(56,189,248,.1)" : "transparent",
                border: "1px solid " + (active ? SUBJECT_COLOR[s] : C.line),
                color: active ? C.text : C.muted,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 4, background: SUBJECT_COLOR[s], display: "inline-block" }} />
              {s}
              <span style={{ fontSize: 11.5, fontWeight: 600, color: C.muted }}>
                {counts[s].decks} deck{counts[s].decks === 1 ? "" : "s"} · {counts[s].cards} card{counts[s].cards === 1 ? "" : "s"}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="mfc-btn" style={btn("primary")} onClick={openNewDeck}>
          + New Deck
        </button>
        <button type="button" className="mfc-btn" style={btn("ghost")} onClick={() => onClose?.()}>
          ← Back to Mobic AI
        </button>
      </div>
    </div>
  );

  /* ────────────────────────────────────────────────────────────────────────
     Render: deck list
  ──────────────────────────────────────────────────────────────────────── */

  const decksView = (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: "24px 20px 60px" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: SUBJECT_COLOR[subject] }}>{subject}</h2>
        <span style={{ color: C.muted, fontSize: 14 }}>
          {counts[subject].decks} topic deck{counts[subject].decks === 1 ? "" : "s"} · {counts[subject].cards} cards
        </span>
      </div>

      {storageWarning && (
        <div style={{ ...panelStyle, borderColor: "rgba(248,113,113,.4)", color: "#FCA5A5", marginBottom: 16, padding: 12, fontSize: 13.5 }}>
          {storageWarning}
        </div>
      )}

      {hydrated && subjectDecks.length === 0 && (
        <div style={{ ...panelStyle, textAlign: "center", padding: 40 }}>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>No {subject} decks yet</div>
          <div style={{ color: C.muted, marginBottom: 16, fontSize: 14 }}>Create a topic deck and add cards manually or with one-click AI.</div>
          <button type="button" className="mfc-btn" style={btn("primary")} onClick={openNewDeck}>
            + New {subject} Deck
          </button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {subjectDecks.map((deck) => (
          <div key={deck.id} style={{ ...panelStyle, display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.3 }}>{deck.title}</div>
              <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>
                {deck.cards.length} card{deck.cards.length === 1 ? "" : "s"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {deck.cards.slice(0, 6).map((c) => {
                const t = getTheme(c.themeId);
                return <div key={c.id} style={{ width: 22, height: 14, borderRadius: 4, background: t.bg, border: "2px solid " + t.border, boxSizing: "border-box" }} />;
              })}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto" }}>
              <button
                type="button"
                className="mfc-btn"
                disabled={deck.cards.length === 0}
                style={btn("primary", { opacity: deck.cards.length === 0 ? 0.4 : 1, cursor: deck.cards.length === 0 ? "not-allowed" : "pointer" })}
                onClick={() => startStudy(deck)}
              >
                ▶ Study Deck
              </button>
              <button type="button" className="mfc-btn" style={btn("ghost")} onClick={() => openEditDeck(deck)}>
                ✎ Edit / Add Cards
              </button>
              <button type="button" className="mfc-btn" style={btn("danger")} onClick={() => deleteDeck(deck)}>
                🗑 Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  /* ────────────────────────────────────────────────────────────────────────
     Render: editor / deck studio
  ──────────────────────────────────────────────────────────────────────── */

  const editorView = editor ? (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 20px 70px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{editor.deckId ? "Edit Deck" : "New Deck"}</h2>
        <span style={{ color: C.muted, fontSize: 14 }}>Deck Studio</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <button type="button" className="mfc-btn" style={btn("ghost")} onClick={cancelEditor}>
            Cancel
          </button>
          <button type="button" className="mfc-btn" style={btn("primary")} onClick={saveDeck}>
            ✓ Save Deck
          </button>
        </div>
      </div>

      <div className="mfc-grid2">
        {/* LEFT: form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <div style={panelStyle}>
            <label style={labelStyle}>Deck Title</label>
            <input
              className="mfc-input"
              style={inputStyle}
              value={editor.title}
              placeholder="e.g. Biological Molecules"
              onChange={(e) => setEditor({ ...editor, title: e.target.value })}
            />
            <label style={{ ...labelStyle, marginTop: 14 }}>Subject Bank</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {SUBJECTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="mfc-btn"
                  onClick={() => setEditor({ ...editor, subject: s })}
                  style={btn("ghost", {
                    padding: "7px 12px",
                    border: "1px solid " + (editor.subject === s ? SUBJECT_COLOR[s] : C.line2),
                    background: editor.subject === s ? "rgba(255,255,255,.05)" : C.panel2,
                  })}
                >
                  <span style={{ width: 8, height: 8, borderRadius: 4, background: SUBJECT_COLOR[s], display: "inline-block" }} />
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* AI generator */}
          <div style={{ ...panelStyle, borderColor: "rgba(56,189,248,.35)" }}>
            <label style={{ ...labelStyle, color: C.accent }}>✨ 1-Click Generate Card with AI</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                className="mfc-input"
                style={{ ...inputStyle, flex: 1, minWidth: 200 }}
                value={aiTopic}
                placeholder="e.g. SN2 mechanism stereochemistry & nucleophile..."
                onChange={(e) => setAiTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") generateWithAI();
                }}
              />
              <button
                type="button"
                className="mfc-btn"
                disabled={aiStatus === "loading" || !aiTopic.trim()}
                style={btn("primary", { opacity: aiStatus === "loading" || !aiTopic.trim() ? 0.5 : 1 })}
                onClick={generateWithAI}
              >
                {aiStatus === "loading" ? "Generating…" : "✨ Generate Both Sides with AI"}
              </button>
            </div>
            {aiStatus === "error" && <div style={{ color: "#FCA5A5", fontSize: 13, marginTop: 8 }}>{aiError}</div>}
            <div style={{ color: C.muted, fontSize: 12.5, marginTop: 8 }}>
              Fills both sides in the {editor.subject} bank. Tweak anything, then add it to the deck.
            </div>
          </div>

          {/* Shape + colour */}
          <div style={panelStyle}>
            <label style={labelStyle}>Card Shape</label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {SHAPES.map((s) => {
                const active = draft.shape === s.id;
                const t = getTheme(draft.themeId);
                return (
                  <button
                    key={s.id}
                    type="button"
                    className="mfc-btn"
                    onClick={() => setDraft({ ...draft, shape: s.id })}
                    style={{
                      background: active ? "rgba(56,189,248,.1)" : C.panel2,
                      border: "1px solid " + (active ? C.accent : C.line2),
                      borderRadius: 12,
                      padding: "12px 10px 8px",
                      cursor: "pointer",
                      color: C.text,
                      fontFamily: "inherit",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                      minWidth: 70,
                    }}
                  >
                    <div style={{ position: "relative", marginTop: s.id === "tabbed" ? 6 : 0 }}>
                      {s.id === "tabbed" && (
                        <div style={{ position: "absolute", top: -6, left: 4, width: 18, height: 6, background: t.border, borderRadius: "3px 3px 0 0" }} />
                      )}
                      <div style={miniShape(s.id, t)} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{s.label}</span>
                  </button>
                );
              })}
            </div>

            <label style={{ ...labelStyle, marginTop: 16 }}>
              Card Colour · <span style={{ color: C.text, textTransform: "none", letterSpacing: 0 }}>{getTheme(draft.themeId).name}</span>
            </label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {THEMES.map((t) => {
                const active = draft.themeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={t.name}
                    aria-label={t.name}
                    onClick={() => setDraft({ ...draft, themeId: t.id })}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      background: t.bg,
                      border: "4px solid " + t.border,
                      boxSizing: "border-box",
                      cursor: "pointer",
                      padding: 0,
                      boxShadow: active ? "0 0 0 2px " + C.panel + ", 0 0 0 4px " + C.accent : "none",
                    }}
                  />
                );
              })}
            </div>
            {editor.cards.length > 0 && (
              <button
                type="button"
                className="mfc-btn"
                style={btn("ghost", { marginTop: 14, padding: "7px 12px", fontSize: 12.5 })}
                onClick={() =>
                  setEditor({ ...editor, cards: editor.cards.map((c) => ({ ...c, shape: draft.shape, themeId: draft.themeId })) })
                }
              >
                Apply this shape &amp; colour to all {editor.cards.length} cards
              </button>
            )}
          </div>

          {/* Front / Back */}
          <div style={panelStyle}>
            <label style={labelStyle}>Front (Question)</label>
            <textarea
              className="mfc-input"
              style={{ ...inputStyle, minHeight: 96, resize: "vertical" }}
              value={draft.front}
              placeholder="Type the question… supports $x^2$ and $$\int x\,dx$$ maths"
              onChange={(e) => setDraft({ ...draft, front: e.target.value })}
            />
            <ImagePicker label="Front" value={draft.frontImage} onChange={(v) => setDraft((d) => ({ ...d, frontImage: v }))} onError={setImgError} />

            <label style={{ ...labelStyle, marginTop: 18 }}>Back (Answer)</label>
            <textarea
              className="mfc-input"
              style={{ ...inputStyle, minHeight: 96, resize: "vertical" }}
              value={draft.back}
              placeholder="Type the answer… supports $...$ KaTeX maths"
              onChange={(e) => setDraft({ ...draft, back: e.target.value })}
            />
            <ImagePicker label="Back" value={draft.backImage} onChange={(v) => setDraft((d) => ({ ...d, backImage: v }))} onError={setImgError} />

            {imgError && <div style={{ color: "#FCA5A5", fontSize: 13, marginTop: 8 }}>{imgError}</div>}
            {formError && <div style={{ color: "#FCA5A5", fontSize: 13, marginTop: 8 }}>{formError}</div>}

            <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
              <button type="button" className="mfc-btn" style={btn("primary")} onClick={addOrUpdateCard}>
                {draft.editingId ? "✓ Update Card" : "+ Add Card to Deck"}
              </button>
              {(draft.editingId || draft.front || draft.back || draft.frontImage || draft.backImage) && (
                <button
                  type="button"
                  className="mfc-btn"
                  style={btn("ghost")}
                  onClick={() => {
                    setDraft(emptyDraft(draft.shape, draft.themeId));
                    setFormError("");
                  }}
                >
                  {draft.editingId ? "Cancel Edit" : "Clear"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: preview + card list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <div style={{ ...panelStyle }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Live Preview</label>
              <div style={{ display: "flex", gap: 6 }}>
                {(["front", "back"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="mfc-btn"
                    onClick={() => setPreviewSide(s)}
                    style={btn("ghost", {
                      padding: "5px 12px",
                      fontSize: 12.5,
                      background: previewSide === s ? "rgba(56,189,248,.12)" : C.panel2,
                      border: "1px solid " + (previewSide === s ? C.accent : C.line2),
                    })}
                  >
                    {s === "front" ? "Front" : "Back"}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginTop: draft.shape === "tabbed" ? 30 : 0 }}>
              <CardFace card={draft} side={previewSide} style={{ height: 250 }} />
            </div>
          </div>

          <div style={panelStyle}>
            <label style={labelStyle}>Cards in this deck ({editor.cards.length})</label>
            {editor.cards.length === 0 && <div style={{ color: C.muted, fontSize: 13.5 }}>No cards yet - add your first one on the left.</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {editor.cards.map((c, i) => {
                const t = getTheme(c.themeId);
                return (
                  <div
                    key={c.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: C.panel2,
                      border: "1px solid " + (draft.editingId === c.id ? C.accent : C.line),
                      borderRadius: 12,
                      padding: "8px 10px",
                    }}
                  >
                    <div style={{ width: 8, height: 34, borderRadius: 4, background: t.border, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, color: C.muted, fontWeight: 700 }}>
                        #{i + 1} · {SHAPES.find((s) => s.id === c.shape)?.label} · {t.name}
                      </div>
                      <div style={{ fontSize: 13.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {c.front || "(image question)"}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="mfc-btn"
                      style={btn("ghost", { padding: "5px 10px", fontSize: 12 })}
                      onClick={() => {
                        setDraft({ editingId: c.id, front: c.front, back: c.back, frontImage: c.frontImage, backImage: c.backImage, shape: c.shape, themeId: c.themeId });
                        setPreviewSide("front");
                        setFormError("");
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="mfc-btn"
                      style={btn("danger", { padding: "5px 10px", fontSize: 12 })}
                      onClick={() => {
                        setEditor({ ...editor, cards: editor.cards.filter((x) => x.id !== c.id) });
                        if (draft.editingId === c.id) setDraft(emptyDraft(draft.shape, draft.themeId));
                      }}
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  /* ────────────────────────────────────────────────────────────────────────
     Render: study mode
  ──────────────────────────────────────────────────────────────────────── */

  let studyView: React.ReactNode = null;
  if (study) {
    const total = study.queue.length;
    const done = study.index >= total;
    const card = done ? null : study.queue[study.index];

    studyView = (
      <div style={{ maxWidth: 980, margin: "0 auto", padding: "22px 20px 70px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
          <button type="button" className="mfc-btn" style={btn("ghost", { padding: "7px 12px" })} onClick={backToDecks}>
            ← Decks
          </button>
          <div style={{ fontSize: 18, fontWeight: 800 }}>{study.title}</div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: SUBJECT_COLOR[study.subject],
              border: "1px solid " + SUBJECT_COLOR[study.subject],
              borderRadius: 20,
              padding: "3px 10px",
            }}
          >
            {study.subject}
          </span>
          <div style={{ marginLeft: "auto", color: C.muted, fontSize: 13.5 }}>
            {done ? "Round complete" : "Card " + (study.index + 1) + " of " + total}
          </div>
        </div>

        <div style={{ height: 6, borderRadius: 3, background: C.line, overflow: "hidden", marginBottom: 20 }}>
          <div
            style={{
              height: "100%",
              width: (total === 0 ? 0 : (study.index / total) * 100) + "%",
              background: C.accent,
              transition: "width 300ms ease",
            }}
          />
        </div>

        {done ? (
          <div style={{ ...panelStyle, maxWidth: 560, margin: "30px auto 0", textAlign: "center", padding: 30, animation: "mfcFadeUp 300ms ease" }}>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Round summary</div>
            <div style={{ color: C.muted, fontSize: 14, marginBottom: 22 }}>
              {study.mastered.length === total ? "Perfect round - every card mastered! 🎉" : "Nice work. Keep drilling the ones you missed."}
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 22, marginBottom: 26 }}>
              <PileStack count={study.mastered.length} color={C.green} label="Mastered" icon="✓" />
              <PileStack count={study.review.length} color={C.red} label="Review" icon="✕" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                type="button"
                className="mfc-btn"
                disabled={study.review.length === 0}
                style={btn("red", { padding: "13px 16px", fontSize: 15, opacity: study.review.length === 0 ? 0.4 : 1, cursor: study.review.length === 0 ? "not-allowed" : "pointer" })}
                onClick={() => beginRound(study, study.review)}
              >
                Study Missed Pile Only ({study.review.length} card{study.review.length === 1 ? "" : "s"})
              </button>
              <button type="button" className="mfc-btn" style={btn("primary", { padding: "13px 16px", fontSize: 15 })} onClick={() => beginRound(study, study.all)}>
                ↻ Restart Full Deck
              </button>
              <button type="button" className="mfc-btn" style={btn("ghost", { padding: "13px 16px", fontSize: 15 })} onClick={backToDecks}>
                Back to Decks
              </button>
            </div>
          </div>
        ) : (
          card && (
            <>
              <div className="mfc-compact" style={{ justifyContent: "center", gap: 14, marginBottom: 12, fontSize: 13, fontWeight: 700 }}>
                <span style={{ color: C.red }}>✕ Review: {study.review.length}</span>
                <span style={{ color: C.green }}>✓ Mastered: {study.mastered.length}</span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div className="mfc-side">
                  <PileStack count={study.review.length} color={C.red} label="Review" icon="✕" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    key={card.id + "-" + study.index}
                    style={{
                      animation:
                        exiting === "mastered"
                          ? "mfcToMastered 380ms ease-in forwards"
                          : exiting === "review"
                          ? "mfcToReview 380ms ease-in forwards"
                          : "mfcFadeUp 260ms ease",
                    }}
                  >
                    <FlipCard card={card} flipped={flipped} onFlip={() => !exiting && setFlipped((f) => !f)} typed={typed} height={340} />
                  </div>
                  <div style={{ textAlign: "center", color: C.muted, fontSize: 12.5, marginTop: 10 }}>
                    Click the card or press <kbd style={{ background: C.panel2, border: "1px solid " + C.line2, borderRadius: 5, padding: "1px 7px", fontSize: 11.5 }}>Space</kbd> to flip
                  </div>
                </div>
                <div className="mfc-side">
                  <PileStack count={study.mastered.length} color={C.green} label="Mastered" icon="✓" />
                </div>
              </div>

              {/* Optional self-test */}
              <div style={{ maxWidth: 640, margin: "18px auto 0" }}>
                <label style={{ ...labelStyle, marginBottom: 6 }}>✍️ Write Your Answer (optional)</label>
                <input
                  className="mfc-input"
                  style={inputStyle}
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder="Type your answer to compare before flipping..."
                  disabled={!!exiting}
                />
              </div>

              {/* Tick / Cross */}
              <div style={{ display: "flex", gap: 14, maxWidth: 640, margin: "18px auto 0" }}>
                <button
                  type="button"
                  className="mfc-btn"
                  disabled={!!exiting}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sortCard("review");
                  }}
                  style={btn("red", { flex: 1, padding: "20px 12px", fontSize: 19, fontWeight: 800, borderRadius: 16, flexDirection: "column", gap: 2 })}
                >
                  <span style={{ fontSize: 30, lineHeight: 1 }}>✕</span>
                  Still Learning
                </button>
                <button
                  type="button"
                  className="mfc-btn"
                  disabled={!!exiting}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    sortCard("mastered");
                  }}
                  style={btn("green", { flex: 1, padding: "20px 12px", fontSize: 19, fontWeight: 800, borderRadius: 16, flexDirection: "column", gap: 2 })}
                >
                  <span style={{ fontSize: 30, lineHeight: 1 }}>✓</span>
                  Got It
                </button>
              </div>

              {/* Explain */}
              <div style={{ maxWidth: 640, margin: "16px auto 0", textAlign: "center" }}>
                <button
                  type="button"
                  className="mfc-btn"
                  disabled={explain.status === "loading" || !!exiting}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    explainCard();
                  }}
                  style={btn("ghost", {
                    padding: "11px 18px",
                    borderColor: "rgba(56,189,248,.5)",
                    color: C.accent,
                    opacity: explain.status === "loading" ? 0.6 : 1,
                  })}
                >
                  💡 Explain This Card with AI
                </button>
              </div>

              {explain.status !== "idle" && (
                <div style={{ maxWidth: 760, margin: "20px auto 0", display: "flex", alignItems: "flex-end", gap: 16, animation: "mfcFadeUp 300ms ease" }}>
                  <TutorAvatar />
                  <div
                    style={{
                      position: "relative",
                      flex: 1,
                      minWidth: 0,
                      background: "#101826",
                      border: "2px solid " + C.line2,
                      borderRadius: 16,
                      padding: "14px 16px",
                    }}
                  >
                    {/* tail pointing at avatar */}
                    <span
                      style={{
                        position: "absolute",
                        left: -12,
                        bottom: 20,
                        width: 0,
                        height: 0,
                        borderTop: "10px solid transparent",
                        borderBottom: "10px solid transparent",
                        borderRight: "12px solid " + C.line2,
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        left: -8,
                        bottom: 20,
                        width: 0,
                        height: 0,
                        borderTop: "10px solid transparent",
                        borderBottom: "10px solid transparent",
                        borderRight: "12px solid #101826",
                      }}
                    />
                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".14em", color: C.accent, marginBottom: 8 }}>
                      MOBIC TUTOR · A-LEVEL {study.subject.toUpperCase()}
                    </div>

                    {explain.status === "loading" && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.muted, fontSize: 14, padding: "6px 0" }}>
                        Tutor is thinking
                        <span style={{ display: "inline-flex", gap: 4 }}>
                          {[0, 1, 2].map((i) => (
                            <span
                              key={i}
                              style={{ width: 6, height: 6, borderRadius: 3, background: C.accent, animation: "mfcDots 1.2s infinite", animationDelay: i * 0.2 + "s" }}
                            />
                          ))}
                        </span>
                      </div>
                    )}
                    {explain.status === "done" && <Rich text={explain.text} style={{ fontSize: 14.5, lineHeight: 1.6, color: C.text }} />}
                    {explain.status === "error" && <div style={{ color: "#FCA5A5", fontSize: 14 }}>{explain.text}</div>}

                    <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                      {explain.status === "error" && (
                        <button type="button" className="mfc-btn" style={btn("ghost", { padding: "6px 12px", fontSize: 12.5 })} onClick={explainCard}>
                          Try again
                        </button>
                      )}
                      <button
                        type="button"
                        className="mfc-btn"
                        style={btn("ghost", { padding: "6px 12px", fontSize: 12.5 })}
                        onClick={() => {
                          explainToken.current += 1;
                          setExplain({ status: "idle", text: "" });
                        }}
                      >
                        Close Explanation
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )
        )}
      </div>
    );
  }

  /* ────────────────────────────────────────────────────────────────────────
     Root
  ──────────────────────────────────────────────────────────────────────── */

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        color: C.text,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      <style>{`
        @keyframes mfcFadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes mfcToMastered { to { transform: translate(55%, 70px) rotate(10deg) scale(.45); opacity: 0; } }
        @keyframes mfcToReview { to { transform: translate(-55%, 70px) rotate(-10deg) scale(.45); opacity: 0; } }
        @keyframes mfcBump { 0% { transform: scale(1); } 50% { transform: scale(1.3); } 100% { transform: scale(1); } }
        @keyframes mfcDots { 0%, 80%, 100% { opacity: .25; } 40% { opacity: 1; } }
        .mfc-btn { transition: transform .15s ease, filter .15s ease; }
        .mfc-btn:hover:not(:disabled) { filter: brightness(1.14); }
        .mfc-btn:active:not(:disabled) { transform: scale(.97); }
        .mfc-btn:disabled { cursor: not-allowed; }
        .mfc-input:focus { border-color: #38BDF8 !important; box-shadow: 0 0 0 3px rgba(56,189,248,.15); }
        .mfc-input::placeholder { color: #5C667A; }
        .mfc-math .katex-display { margin: .6em 0; overflow-x: auto; overflow-y: hidden; }
        .mfc-math .katex { font-size: 1.08em; }
        .mfc-grid2 { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 18px; align-items: start; }
        .mfc-side { display: block; }
        .mfc-compact { display: none; }
        @media (max-width: 860px) {
          .mfc-grid2 { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 720px) {
          .mfc-side { display: none; }
          .mfc-compact { display: flex; }
        }
      `}</style>

      {header}
      {view === "decks" && decksView}
      {view === "editor" && editorView}
      {view === "study" && studyView}
    </div>
  );
}

export default FlashcardsGame;
