"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Chess } from "chess.js";
import type { Move, PieceSymbol, Square } from "chess.js";
import katex from "katex";
import "katex/dist/katex.min.css";
import { BLITZ_BANK } from "@/data/blitzbank";
import type { BlitzQuestion, BlitzSubject } from "@/data/blitzbank";

export interface ChessRevisionGameProps {
  onAskAI?: (prompt: string) => void;
  onClose?: () => void;
}

/* ================================================================== */
/*  Types and constants                                               */
/* ================================================================== */

type Screen = "lobby" | "arena" | "summary";
type Phase = "ready" | "promotion" | "question" | "resolving" | "bot" | "over";
type BotLevel = 1 | 2 | 3;
type PromotionPiece = "q" | "r" | "b" | "n";
type SoundName = "select" | "move" | "capture" | "check" | "correct" | "wrong" | "win" | "lose";
type OutcomeKind = "win" | "loss" | "stalemate" | "draw" | "resign" | "lives";

interface ArenaQuestion {
  id: string;
  subject: BlitzSubject;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
}

interface Deck {
  subject: BlitzSubject;
  queue: ArenaQuestion[];
  lastId: string | null;
}

interface PendingMove {
  from: Square;
  to: Square;
  promotion?: PieceSymbol;
  san: string;
}

interface MissedRecord {
  key: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  pickedIndex: number;
  correctIndex: number;
  moveLabel: string;
}

interface Outcome {
  kind: OutcomeKind;
  title: string;
  detail: string;
}

const MUTE_KEY = "mobic_chess_muted";
const MAX_LIVES = 3;
const LETTERS = ["A", "B", "C", "D"] as const;
const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const PROMOTION_CHOICES: readonly PromotionPiece[] = ["q", "r", "b", "n"];
const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
const SUBJECTS: readonly BlitzSubject[] = ["Biology", "Chemistry", "Mathematics"];

const SUBJECT_THEME: Record<BlitzSubject, { accent: string; icon: string; blurb: string }> = {
  Biology: { accent: "#34d399", icon: "🧬", blurb: "Cells, genetics, physiology and ecology" },
  Chemistry: { accent: "#a78bfa", icon: "⚗️", blurb: "Physical, inorganic and organic chemistry" },
  Mathematics: { accent: "#facc15", icon: "∑", blurb: "Pure, statistics and mechanics" },
};

const BOTS: Record<BotLevel, { name: string; elo: number; blurb: string; color: string }> = {
  1: { name: "Easy", elo: 400, blurb: "Mostly random moves. Great for beginners.", color: "#4ade80" },
  2: { name: "Medium", elo: 1000, blurb: "Solid club beginner. Looks two plies ahead.", color: "#fbbf24" },
  3: { name: "Hard", elo: 1500, blurb: "Punishes hanging pieces and finds short tactics.", color: "#f87171" },
};

const C = {
  bg: "#090B10",
  panel: "#0D1017",
  raised: "#131824",
  border: "#1f2637",
  text: "#e8edf7",
  muted: "#8b95ab",
  blue: "#38bdf8",
  red: "#f87171",
  green: "#4ade80",
};

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/* ================================================================== */
/*  Question bank adapter                                             */
/* ================================================================== */

const FALLBACK_QUESTIONS: Record<BlitzSubject, ArenaQuestion[]> = {
  Biology: [
    {
      id: "fallback-bio-1",
      subject: "Biology",
      topic: "DNA replication",
      question: "Which enzyme joins adjacent DNA nucleotides during semi-conservative replication?",
      options: ["DNA polymerase", "DNA helicase", "RNA polymerase", "Restriction endonuclease"],
      correctIndex: 0,
    },
    {
      id: "fallback-bio-2",
      subject: "Biology",
      topic: "Photosynthesis",
      question: "Where does the light-independent reaction of photosynthesis take place?",
      options: ["Stroma", "Thylakoid membrane", "Mitochondrial matrix", "Cytoplasm"],
      correctIndex: 0,
    },
    {
      id: "fallback-bio-3",
      subject: "Biology",
      topic: "Biological molecules",
      question: "Which bond joins two amino acids in a polypeptide?",
      options: ["Peptide bond", "Glycosidic bond", "Ester bond", "Phosphodiester bond"],
      correctIndex: 0,
    },
    {
      id: "fallback-bio-4",
      subject: "Biology",
      topic: "Respiration",
      question: "What is the net yield of ATP from glycolysis per molecule of glucose?",
      options: ["2", "4", "32", "0"],
      correctIndex: 0,
    },
  ],
  Chemistry: [
    {
      id: "fallback-chem-1",
      subject: "Chemistry",
      topic: "Bonding",
      question: "What is the shape of a $\\text{CH}_4$ molecule?",
      options: ["Tetrahedral", "Trigonal planar", "Square planar", "Pyramidal"],
      correctIndex: 0,
    },
    {
      id: "fallback-chem-2",
      subject: "Chemistry",
      topic: "Amount of substance",
      question: "Which expression gives the amount of substance, $n$?",
      options: [
        "$n = \\dfrac{m}{M_r}$",
        "$n = mM_r$",
        "$n = \\dfrac{M_r}{m}$",
        "$n = m + M_r$",
      ],
      correctIndex: 0,
    },
    {
      id: "fallback-chem-3",
      subject: "Chemistry",
      topic: "Redox",
      question: "What is the oxidation state of sulfur in $\\text{SO}_4^{2-}$?",
      options: ["$+6$", "$+4$", "$-2$", "$+2$"],
      correctIndex: 0,
    },
    {
      id: "fallback-chem-4",
      subject: "Chemistry",
      topic: "Acids and bases",
      question: "What is the pH of $0.010\\ \\text{mol dm}^{-3}$ hydrochloric acid?",
      options: ["$2.00$", "$1.00$", "$12.00$", "$0.01$"],
      correctIndex: 0,
    },
  ],
  Mathematics: [
    {
      id: "fallback-maths-1",
      subject: "Mathematics",
      topic: "Differentiation",
      question: "Find $\\dfrac{d}{dx}\\left(x^3\\right)$.",
      options: ["$3x^2$", "$x^2$", "$3x^3$", "$\\dfrac{x^4}{4}$"],
      correctIndex: 0,
    },
    {
      id: "fallback-maths-2",
      subject: "Mathematics",
      topic: "Integration",
      question: "Find $\\displaystyle\\int \\frac{1}{x}\\,dx$ for $x \\neq 0$.",
      options: ["$\\ln|x| + C$", "$-\\dfrac{1}{x^2} + C$", "$x^{-2} + C$", "$e^x + C$"],
      correctIndex: 0,
    },
    {
      id: "fallback-maths-3",
      subject: "Mathematics",
      topic: "Trigonometry",
      question: "Simplify $\\sin^2\\theta + \\cos^2\\theta$.",
      options: ["$1$", "$0$", "$\\tan^2\\theta$", "$2$"],
      correctIndex: 0,
    },
    {
      id: "fallback-maths-4",
      subject: "Mathematics",
      topic: "Logarithms",
      question: "Evaluate $\\log_2 32$.",
      options: ["$5$", "$16$", "$4$", "$6$"],
      correctIndex: 0,
    },
  ],
};

function shuffle<T>(items: readonly T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function adaptQuestion(source: BlitzQuestion): ArenaQuestion | null {
  const options: readonly string[] = source.options ?? [];
  const correct = Number(source.correctIndex);
  if (options.length !== 4 || !Number.isInteger(correct) || correct < 0 || correct > 3) return null;
  return {
    id: String(source.id),
    subject: source.subject,
    topic: String(source.topic ?? "General"),
    question: String(source.question),
    options: [options[0], options[1], options[2], options[3]],
    correctIndex: correct,
  };
}

function getSubjectPool(subject: BlitzSubject): ArenaQuestion[] {
  const bank: readonly BlitzQuestion[] = Array.isArray(BLITZ_BANK) ? BLITZ_BANK : [];
  const real: ArenaQuestion[] = [];
  bank.forEach((entry) => {
    if (entry.subject !== subject) return;
    const adapted = adaptQuestion(entry);
    if (adapted) real.push(adapted);
  });
  if (real.length >= 4) return real;
  return real.concat(FALLBACK_QUESTIONS[subject].slice(0, 4 - real.length));
}

/** Draws without repeats until the deck is empty, then reshuffles. Mutates the deck. */
function drawFromDeck(deck: Deck): ArenaQuestion {
  if (deck.queue.length === 0) {
    const fresh = shuffle(getSubjectPool(deck.subject));
    const top = fresh.length - 1;
    if (fresh.length > 1 && fresh[top].id === deck.lastId) {
      const temp = fresh[0];
      fresh[0] = fresh[top];
      fresh[top] = temp;
    }
    deck.queue = fresh;
  }
  const base = deck.queue.pop() ?? FALLBACK_QUESTIONS[deck.subject][0];
  deck.lastId = base.id;
  const order = shuffle([0, 1, 2, 3]);
  return {
    ...base,
    options: [
      base.options[order[0]],
      base.options[order[1]],
      base.options[order[2]],
      base.options[order[3]],
    ],
    correctIndex: order.indexOf(base.correctIndex),
  };
}

/* ================================================================== */
/*  KaTeX text renderer                                               */
/* ================================================================== */

const MATH_SPLIT = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$(?:\\.|[^$\\])+?\$)/g;

function MathText({ text }: { text: string }) {
  const parts = text.split(MATH_SPLIT);
  return (
    <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
      {parts.map((part, index) => {
        if (!part) return null;
        let tex: string | null = null;
        let display = false;
        if (part.length > 4 && part.startsWith("$$") && part.endsWith("$$")) {
          tex = part.slice(2, -2);
          display = true;
        } else if (part.startsWith("\\[") && part.endsWith("\\]")) {
          tex = part.slice(2, -2);
          display = true;
        } else if (part.startsWith("\\(") && part.endsWith("\\)")) {
          tex = part.slice(2, -2);
        } else if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) {
          tex = part.slice(1, -1);
        }
        if (tex === null) return <span key={index}>{part.replace(/\\\$/g, "$")}</span>;
        const html = katex.renderToString(tex, {
          displayMode: display,
          throwOnError: false,
          strict: "ignore",
        });
        return (
          <span
            key={index}
            style={
              display
                ? { display: "block", overflowX: "auto", overflowY: "hidden", padding: "4px 0" }
                : undefined
            }
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}

/* ================================================================== */
/*  Fast search engine (root moves are always validated by chess.js)  */
/* ================================================================== */

type Side = 1 | -1;

const PAWN = 1;
const KNIGHT = 2;
const BISHOP = 3;
const ROOK = 4;
const QUEEN = 5;
const KING = 6;

const FLAG_NORMAL = 0;
const FLAG_EP = 1;
const FLAG_CASTLE_K = 2;
const FLAG_CASTLE_Q = 3;
const FLAG_DOUBLE = 4;

const INF = 1000000;
const MATE = 100000;

interface EngineMove {
  from: number;
  to: number;
  piece: number;
  captured: number;
  promo: number;
  flag: number;
  order: number;
}

interface EnginePosition {
  board: Int8Array;
  side: Side;
  castling: number;
  ep: number;
  kings: [number, number];
}

interface Undo {
  castling: number;
  ep: number;
}

const PIECE_CODE: Record<PieceSymbol, number> = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 };
const MATERIAL = [0, 100, 320, 330, 500, 900, 0];

/* Piece-square tables, listed from a8 to h1 from the point of view of White. */
const PST_PAWN = [
  0, 0, 0, 0, 0, 0, 0, 0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5, 5, 10, 27, 27, 10, 5, 5,
  0, 0, 0, 25, 25, 0, 0, 0,
  5, -5, -10, 0, 0, -10, -5, 5,
  5, 10, 10, -22, -22, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];
const PST_KNIGHT = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -30, 0, 10, 15, 15, 10, 0, -30,
  -30, 5, 15, 22, 22, 15, 5, -30,
  -30, 0, 15, 22, 22, 15, 0, -30,
  -30, 5, 12, 15, 15, 12, 5, -30,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
];
const PST_BISHOP = [
  -20, -10, -10, -10, -10, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 5, 10, 10, 5, 0, -10,
  -10, 5, 5, 12, 12, 5, 5, -10,
  -10, 0, 12, 12, 12, 12, 0, -10,
  -10, 10, 10, 10, 10, 10, 10, -10,
  -10, 8, 0, 0, 0, 0, 8, -10,
  -20, -10, -10, -10, -10, -10, -10, -20,
];
const PST_ROOK = [
  0, 0, 0, 0, 0, 0, 0, 0,
  5, 10, 10, 10, 10, 10, 10, 5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  0, 0, 0, 5, 5, 0, 0, 0,
];
const PST_QUEEN = [
  -20, -10, -10, -5, -5, -10, -10, -20,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -10, 0, 5, 5, 5, 5, 0, -10,
  -5, 0, 5, 7, 7, 5, 0, -5,
  0, 0, 5, 7, 7, 5, 0, -5,
  -10, 5, 5, 5, 5, 5, 0, -10,
  -10, 0, 5, 0, 0, 0, 0, -10,
  -20, -10, -10, -5, -5, -10, -10, -20,
];
const PST_KING_MIDDLE = [
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -20, -30, -30, -40, -40, -30, -30, -20,
  -10, -20, -20, -20, -20, -20, -20, -10,
  20, 20, 0, 0, 0, 0, 20, 20,
  20, 30, 10, 0, 0, 10, 30, 20,
];
const PST_KING_END = [
  -50, -40, -30, -20, -20, -30, -40, -50,
  -30, -20, -10, 0, 0, -10, -20, -30,
  -30, -10, 20, 30, 30, 20, -10, -30,
  -30, -10, 30, 40, 40, 30, -10, -30,
  -30, -10, 30, 40, 40, 30, -10, -30,
  -30, -10, 20, 30, 30, 20, -10, -30,
  -30, -30, 0, 0, 0, 0, -30, -30,
  -50, -30, -30, -30, -30, -30, -30, -50,
];
const PST_BY_PIECE: number[][] = [[], PST_PAWN, PST_KNIGHT, PST_BISHOP, PST_ROOK, PST_QUEEN];

function buildLeaperTargets(offsets: ReadonlyArray<readonly [number, number]>): number[][] {
  return Array.from({ length: 64 }, (_, sq) => {
    const targets: number[] = [];
    offsets.forEach(([dr, dc]) => {
      const r = (sq >> 3) + dr;
      const c = (sq & 7) + dc;
      if (r >= 0 && r < 8 && c >= 0 && c < 8) targets.push(r * 8 + c);
    });
    return targets;
  });
}

const KNIGHT_TARGETS = buildLeaperTargets([
  [-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1],
]);
const KING_TARGETS = buildLeaperTargets([
  [-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1],
]);
/* Directions 0-3 are orthogonal and 4-7 are diagonal. */
const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1],
];
const RAYS: number[][][] = Array.from({ length: 64 }, (_, sq) =>
  DIRECTIONS.map(([dr, dc]) => {
    const ray: number[] = [];
    let r = (sq >> 3) + dr;
    let c = (sq & 7) + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      ray.push(r * 8 + c);
      r += dr;
      c += dc;
    }
    return ray;
  }),
);

const CASTLE_MASK: number[] = Array.from({ length: 64 }, (_, sq) => {
  if (sq === 60) return 12;
  if (sq === 63) return 14;
  if (sq === 56) return 13;
  if (sq === 4) return 3;
  if (sq === 7) return 11;
  if (sq === 0) return 7;
  return 15;
});

function squareToIndex(square: string): number {
  return (8 - Number(square[1])) * 8 + (square.charCodeAt(0) - 97);
}

function parseFen(fen: string): EnginePosition {
  const [placement, turn, castle, ep] = fen.split(" ");
  const board = new Int8Array(64);
  const kings: [number, number] = [60, 4];
  let index = 0;
  for (let i = 0; i < placement.length; i += 1) {
    const ch = placement[i];
    if (ch === "/") continue;
    if (ch >= "1" && ch <= "8") {
      index += Number(ch);
      continue;
    }
    const type = "pnbrqk".indexOf(ch.toLowerCase()) + 1;
    const sign = ch === ch.toUpperCase() ? 1 : -1;
    board[index] = type * sign;
    if (type === KING) kings[sign === 1 ? 0 : 1] = index;
    index += 1;
  }
  let castling = 0;
  if (castle.includes("K")) castling |= 1;
  if (castle.includes("Q")) castling |= 2;
  if (castle.includes("k")) castling |= 4;
  if (castle.includes("q")) castling |= 8;
  return {
    board,
    side: turn === "w" ? 1 : -1,
    castling,
    ep: ep && ep !== "-" ? squareToIndex(ep) : -1,
    kings,
  };
}

function isAttacked(board: Int8Array, sq: number, by: Side): boolean {
  const row = sq >> 3;
  const col = sq & 7;
  const pawnRow = row + by;
  if (pawnRow >= 0 && pawnRow < 8) {
    if (col > 0 && board[pawnRow * 8 + col - 1] === by * PAWN) return true;
    if (col < 7 && board[pawnRow * 8 + col + 1] === by * PAWN) return true;
  }
  const knights = KNIGHT_TARGETS[sq];
  for (let i = 0; i < knights.length; i += 1) {
    if (board[knights[i]] === by * KNIGHT) return true;
  }
  const neighbours = KING_TARGETS[sq];
  for (let i = 0; i < neighbours.length; i += 1) {
    if (board[neighbours[i]] === by * KING) return true;
  }
  for (let d = 0; d < 8; d += 1) {
    const ray = RAYS[sq][d];
    for (let i = 0; i < ray.length; i += 1) {
      const piece = board[ray[i]];
      if (piece === 0) continue;
      if (piece * by > 0) {
        const type = Math.abs(piece);
        if (type === QUEEN || type === (d < 4 ? ROOK : BISHOP)) return true;
      }
      break;
    }
  }
  return false;
}

function inCheck(pos: EnginePosition): boolean {
  return isAttacked(pos.board, pos.kings[pos.side === 1 ? 0 : 1], pos.side === 1 ? -1 : 1);
}

function generatePseudoMoves(pos: EnginePosition, noisyOnly: boolean): EngineMove[] {
  const { board, side } = pos;
  const enemy: Side = side === 1 ? -1 : 1;
  const moves: EngineMove[] = [];
  const add = (from: number, to: number, captured: number, flag = FLAG_NORMAL, promo = 0) => {
    moves.push({ from, to, piece: board[from], captured, promo, flag, order: 0 });
  };

  for (let from = 0; from < 64; from += 1) {
    const piece = board[from];
    if (piece * side <= 0) continue;
    const type = Math.abs(piece);

    if (type === PAWN) {
      const forward = side === 1 ? -8 : 8;
      const startRow = side === 1 ? 6 : 1;
      const promoRow = side === 1 ? 0 : 7;
      const to = from + forward;
      if (to < 0 || to > 63) continue;
      const promotes = to >> 3 === promoRow;
      if (board[to] === 0) {
        if (promotes) {
          for (let p = QUEEN; p >= KNIGHT; p -= 1) add(from, to, 0, FLAG_NORMAL, p);
        } else if (!noisyOnly) {
          add(from, to, 0);
          if (from >> 3 === startRow && board[to + forward] === 0) {
            add(from, to + forward, 0, FLAG_DOUBLE);
          }
        }
      }
      for (let dc = -1; dc <= 1; dc += 2) {
        const col = (from & 7) + dc;
        if (col < 0 || col > 7) continue;
        const target = to + dc;
        if (board[target] * side < 0) {
          if (promotes) {
            for (let p = QUEEN; p >= KNIGHT; p -= 1) add(from, target, board[target], FLAG_NORMAL, p);
          } else {
            add(from, target, board[target]);
          }
        } else if (target === pos.ep && board[target] === 0) {
          add(from, target, enemy * PAWN, FLAG_EP);
        }
      }
    } else if (type === KNIGHT || type === KING) {
      const targets = type === KNIGHT ? KNIGHT_TARGETS[from] : KING_TARGETS[from];
      for (let i = 0; i < targets.length; i += 1) {
        const occupant = board[targets[i]];
        if (occupant * side > 0 || (noisyOnly && occupant === 0)) continue;
        add(from, targets[i], occupant);
      }
      const home = side === 1 ? 60 : 4;
      if (type === KING && !noisyOnly && from === home && !isAttacked(board, home, enemy)) {
        const kingRight = side === 1 ? 1 : 4;
        const queenRight = side === 1 ? 2 : 8;
        if (
          pos.castling & kingRight &&
          board[home + 1] === 0 &&
          board[home + 2] === 0 &&
          board[home + 3] === side * ROOK &&
          !isAttacked(board, home + 1, enemy)
        ) {
          add(from, home + 2, 0, FLAG_CASTLE_K);
        }
        if (
          pos.castling & queenRight &&
          board[home - 1] === 0 &&
          board[home - 2] === 0 &&
          board[home - 3] === 0 &&
          board[home - 4] === side * ROOK &&
          !isAttacked(board, home - 1, enemy)
        ) {
          add(from, home - 2, 0, FLAG_CASTLE_Q);
        }
      }
    } else {
      const first = type === BISHOP ? 4 : 0;
      const last = type === ROOK ? 4 : 8;
      for (let d = first; d < last; d += 1) {
        const ray = RAYS[from][d];
        for (let i = 0; i < ray.length; i += 1) {
          const occupant = board[ray[i]];
          if (occupant * side > 0) break;
          if (!noisyOnly || occupant !== 0) add(from, ray[i], occupant);
          if (occupant !== 0) break;
        }
      }
    }
  }
  return moves;
}

function makeMove(pos: EnginePosition, move: EngineMove): Undo {
  const undo: Undo = { castling: pos.castling, ep: pos.ep };
  const { board, side } = pos;
  board[move.to] = move.promo ? side * move.promo : move.piece;
  board[move.from] = 0;
  if (move.flag === FLAG_EP) {
    board[move.to + side * 8] = 0;
  } else if (move.flag === FLAG_CASTLE_K) {
    board[move.to - 1] = board[move.to + 1];
    board[move.to + 1] = 0;
  } else if (move.flag === FLAG_CASTLE_Q) {
    board[move.to + 1] = board[move.to - 2];
    board[move.to - 2] = 0;
  }
  if (Math.abs(move.piece) === KING) pos.kings[side === 1 ? 0 : 1] = move.to;
  pos.ep = move.flag === FLAG_DOUBLE ? (move.from + move.to) >> 1 : -1;
  pos.castling &= CASTLE_MASK[move.from] & CASTLE_MASK[move.to];
  pos.side = side === 1 ? -1 : 1;
  return undo;
}

function unmakeMove(pos: EnginePosition, move: EngineMove, undo: Undo): void {
  pos.side = pos.side === 1 ? -1 : 1;
  const { board, side } = pos;
  board[move.from] = move.piece;
  if (move.flag === FLAG_EP) {
    board[move.to] = 0;
    board[move.to + side * 8] = move.captured;
  } else {
    board[move.to] = move.captured;
  }
  if (move.flag === FLAG_CASTLE_K) {
    board[move.to + 1] = board[move.to - 1];
    board[move.to - 1] = 0;
  } else if (move.flag === FLAG_CASTLE_Q) {
    board[move.to - 2] = board[move.to + 1];
    board[move.to + 1] = 0;
  }
  if (Math.abs(move.piece) === KING) pos.kings[side === 1 ? 0 : 1] = move.from;
  pos.castling = undo.castling;
  pos.ep = undo.ep;
}

/** Legal moves, ordered with captures (MVV-LVA), promotions and checks first. */
function legalOrderedMoves(pos: EnginePosition, noisyOnly: boolean): EngineMove[] {
  const pseudo = generatePseudoMoves(pos, noisyOnly);
  const legal: EngineMove[] = [];
  const mover = pos.side;
  const enemy: Side = mover === 1 ? -1 : 1;
  for (let i = 0; i < pseudo.length; i += 1) {
    const move = pseudo[i];
    const undo = makeMove(pos, move);
    if (!isAttacked(pos.board, pos.kings[mover === 1 ? 0 : 1], enemy)) {
      let order = 0;
      if (move.captured) {
        order += 10000 + MATERIAL[Math.abs(move.captured)] * 10 - MATERIAL[Math.abs(move.piece)] / 10;
      }
      if (move.promo) order += 9000 + MATERIAL[move.promo];
      if (inCheck(pos)) order += 5000;
      move.order = order;
      legal.push(move);
    }
    unmakeMove(pos, move, undo);
  }
  return legal.sort((a, b) => b.order - a.order);
}

/** Static evaluation from the point of view of the side to move. */
function evaluate(pos: EnginePosition): number {
  let score = 0;
  let heavyMaterial = 0;
  for (let sq = 0; sq < 64; sq += 1) {
    const piece = pos.board[sq];
    if (piece === 0) continue;
    const type = Math.abs(piece);
    if (type === KING) continue;
    if (type !== PAWN) heavyMaterial += MATERIAL[type];
    const tableIndex = piece > 0 ? sq : sq ^ 56;
    score += (piece > 0 ? 1 : -1) * (MATERIAL[type] + PST_BY_PIECE[type][tableIndex]);
  }
  const kingTable = heavyMaterial <= 2600 ? PST_KING_END : PST_KING_MIDDLE;
  score += kingTable[pos.kings[0]] - kingTable[pos.kings[1] ^ 56];
  return score * pos.side;
}

/** Resolves captures and check evasions so the Hard bot does not stop mid-exchange. */
function quiescence(pos: EnginePosition, alpha: number, beta: number, ply: number, depth: number): number {
  const checked = inCheck(pos);
  let lower = alpha;
  let moves: EngineMove[];
  if (checked) {
    moves = legalOrderedMoves(pos, false);
    if (moves.length === 0) return -MATE + ply;
    if (depth <= 0) return evaluate(pos);
  } else {
    const standPat = evaluate(pos);
    if (standPat >= beta) return beta;
    if (standPat > lower) lower = standPat;
    if (depth <= 0) return lower;
    moves = legalOrderedMoves(pos, true);
  }
  for (let i = 0; i < moves.length; i += 1) {
    const undo = makeMove(pos, moves[i]);
    const score = -quiescence(pos, -beta, -lower, ply + 1, depth - 1);
    unmakeMove(pos, moves[i], undo);
    if (score >= beta) return beta;
    if (score > lower) lower = score;
  }
  return lower;
}

function alphaBeta(
  pos: EnginePosition,
  depth: number,
  alpha: number,
  beta: number,
  ply: number,
  useQuiescence: boolean,
): number {
  if (depth === 0) {
    if (useQuiescence) return quiescence(pos, alpha, beta, ply, 4);
    if (inCheck(pos) && legalOrderedMoves(pos, false).length === 0) return -MATE + ply;
    return evaluate(pos);
  }
  const moves = legalOrderedMoves(pos, false);
  if (moves.length === 0) return inCheck(pos) ? -MATE + ply : 0;
  let lower = alpha;
  for (let i = 0; i < moves.length; i += 1) {
    const undo = makeMove(pos, moves[i]);
    const score = -alphaBeta(pos, depth - 1, -beta, -lower, ply + 1, useQuiescence);
    unmakeMove(pos, moves[i], undo);
    if (score >= beta) return beta;
    if (score > lower) lower = score;
  }
  return lower;
}

function randomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function chooseBotMove(game: Chess, level: BotLevel): Move | null {
  const legal = game.moves({ verbose: true });
  if (legal.length === 0) return null;

  if (level === 1) {
    if (Math.random() < 0.25) {
      const tactical = legal.filter((m) => m.captured || m.san.includes("+") || m.san.includes("#"));
      if (tactical.length > 0) return randomItem(tactical);
    }
    return randomItem(legal);
  }

  const depth = level === 2 ? 2 : 3;
  const position = parseFen(game.fen());
  const rootMoves = shuffle(legalOrderedMoves(position, false)).sort((a, b) => b.order - a.order);
  let best: Move | null = null;
  let bestScore = -INF;

  for (let i = 0; i < rootMoves.length; i += 1) {
    const candidate = rootMoves[i];
    const match = legal.find(
      (m) =>
        squareToIndex(m.from) === candidate.from &&
        squareToIndex(m.to) === candidate.to &&
        (m.promotion ? PIECE_CODE[m.promotion] : 0) === candidate.promo,
    );
    if (!match) continue;

    game.move({ from: match.from, to: match.to, promotion: match.promotion });
    const drawn =
      !game.isCheckmate() && (game.isStalemate() || game.isThreefoldRepetition() || game.isDraw());
    game.undo();

    let score = 0;
    if (!drawn) {
      const undo = makeMove(position, candidate);
      const window = level === 3 ? -bestScore : INF;
      score = -alphaBeta(position, depth - 1, -INF, window, 1, level === 3);
      unmakeMove(position, candidate, undo);
    }
    if (level === 2) score += Math.random() * 90 - 45;
    if (score > bestScore) {
      bestScore = score;
      best = match;
    }
  }
  return best ?? legal[0];
}

function detectGameOver(game: Chess): Outcome | null {
  if (game.isCheckmate()) {
    return game.turn() === "b"
      ? { kind: "win", title: "Checkmate — Victory!", detail: "You checkmated the bot. Superb revision and superb chess." }
      : { kind: "loss", title: "Checkmate — Defeat", detail: "The bot delivered checkmate. Review and go again." };
  }
  if (game.isStalemate()) {
    return { kind: "stalemate", title: "Stalemate — Draw", detail: "No legal moves and no check." };
  }
  if (game.isInsufficientMaterial()) {
    return { kind: "draw", title: "Draw", detail: "Neither side has enough material to checkmate." };
  }
  if (game.isThreefoldRepetition()) {
    return { kind: "draw", title: "Draw", detail: "The same position occurred three times." };
  }
  if (game.isDraw()) {
    return { kind: "draw", title: "Draw", detail: "Drawn under the fifty-move rule." };
  }
  return null;
}

/* ================================================================== */
/*  Web Audio                                                         */
/* ================================================================== */

function playTone(
  ctx: AudioContext,
  frequency: number,
  offset: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  endFrequency?: number,
): void {
  const start = ctx.currentTime + offset;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playNoise(ctx: AudioContext, duration: number, volume: number, cutoff: number): void {
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
  }
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  gain.gain.value = volume;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

function synthesise(ctx: AudioContext, name: SoundName): void {
  switch (name) {
    case "select":
      playTone(ctx, 520, 0, 0.05, "sine", 0.05);
      break;
    case "move":
      playNoise(ctx, 0.06, 0.45, 1800);
      playTone(ctx, 190, 0, 0.08, "sine", 0.18, 110);
      break;
    case "capture":
      playNoise(ctx, 0.12, 0.7, 2600);
      playTone(ctx, 150, 0, 0.14, "square", 0.09, 60);
      break;
    case "check":
      playNoise(ctx, 0.05, 0.4, 2000);
      playTone(ctx, 660, 0.02, 0.12, "triangle", 0.14);
      playTone(ctx, 880, 0.1, 0.16, "triangle", 0.14);
      break;
    case "correct":
      [523.25, 659.25, 783.99].forEach((f, i) => playTone(ctx, f, i * 0.07, 0.18, "triangle", 0.13));
      break;
    case "wrong":
      playTone(ctx, 220, 0, 0.2, "sawtooth", 0.09, 160);
      playTone(ctx, 165, 0.14, 0.28, "sawtooth", 0.09, 105);
      break;
    case "win":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(ctx, f, i * 0.12, 0.3, "triangle", 0.15));
      break;
    case "lose":
      [392, 329.63, 261.63, 196].forEach((f, i) => playTone(ctx, f, i * 0.15, 0.32, "triangle", 0.13));
      break;
  }
}

function readMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MUTE_KEY) === "true";
  } catch {
    return false;
  }
}

/* ================================================================== */
/*  SVG Staunton pieces                                               */
/* ================================================================== */

function PieceDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <linearGradient id="mc-white-piece" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#f4f1e8" />
          <stop offset="100%" stopColor="#c9c4b5" />
        </linearGradient>
        <linearGradient id="mc-black-piece" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6a6864" />
          <stop offset="45%" stopColor="#3b3a37" />
          <stop offset="100%" stopColor="#161514" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function pieceBody(type: PieceSymbol, detail: string): ReactNode {
  switch (type) {
    case "p":
      return (
        <>
          <path d="M18.4 20.5 C18.2 25.5 15.5 28.5 13.5 32 H31.5 C29.5 28.5 26.8 25.5 26.6 20.5 Z" />
          <rect x="15.5" y="18.2" width="14" height="3.4" rx="1.7" />
          <circle cx="22.5" cy="13" r="6" />
        </>
      );
    case "r":
      return (
        <>
          <path d="M15.5 17.5 H29.5 L31 32 H14 Z" />
          <path d="M11.5 7.5 H16.5 V11 H20 V7.5 H25 V11 H28.5 V7.5 H33.5 V15 L30 18.5 H15 L11.5 15 Z" />
          <path d="M15.5 22 H29.5" fill="none" stroke={detail} />
        </>
      );
    case "n":
      return (
        <>
          <path d="M14 32 C14 26 18.5 24.5 21 20.5 C18.5 21.5 16 23.8 13.8 23.6 C12.5 24 11.6 25.6 10 24.4 C8.3 23 8.8 20.8 10.2 18.8 C12.2 15.8 13.8 14.2 15.2 11.8 C16.4 9.8 18 9 19.4 8.7 L20 4.8 L23.4 8.4 C29.8 9.4 33.8 15 33.8 21.8 C33.8 26 31.6 28.6 31.8 32 Z" />
          <circle cx="17.6" cy="13.8" r="1.25" fill={detail} stroke="none" />
          <path d="M23.8 11.2 C28.4 13.4 30.6 19 29 26" fill="none" stroke={detail} />
          <path d="M10.8 21.4 L12 20.6" fill="none" stroke={detail} />
        </>
      );
    case "b":
      return (
        <>
          <path d="M18 29 H27 L30.5 32 H14.5 Z" />
          <path d="M22.5 9 C17 12.5 14.2 17.5 15.3 21.8 C15.9 24.3 17.8 25.6 18.3 27 H26.7 C27.2 25.6 29.1 24.3 29.7 21.8 C30.8 17.5 28 12.5 22.5 9 Z" />
          <rect x="15.5" y="26.2" width="14" height="3.4" rx="1.7" />
          <circle cx="22.5" cy="6.6" r="2.6" />
          <path d="M25.8 14.2 L20.4 20.8" fill="none" stroke={detail} />
        </>
      );
    case "q":
      return (
        <>
          <path d="M10.5 13.5 L15.6 23.5 L16.6 11 L20.6 22.5 L22.5 9.5 L24.4 22.5 L28.4 11 L29.4 23.5 L34.5 13.5 L31.5 28.5 H13.5 Z" />
          <circle cx="10.2" cy="12" r="2.3" />
          <circle cx="16.4" cy="9.4" r="2.3" />
          <circle cx="22.5" cy="7.6" r="2.3" />
          <circle cx="28.6" cy="9.4" r="2.3" />
          <circle cx="34.8" cy="12" r="2.3" />
          <rect x="12.8" y="27.4" width="19.4" height="4.6" rx="1.8" />
          <path d="M15.5 25.4 Q22.5 23.4 29.5 25.4" fill="none" stroke={detail} />
        </>
      );
    case "k":
      return (
        <>
          <path d="M22.5 13.5 C27.2 13.5 28.4 17.2 26.8 20 C30 15.4 36.4 16.8 35.8 22 C35.4 25.4 31.8 27 30.8 29 H14.2 C13.2 27 9.6 25.4 9.2 22 C8.6 16.8 15 15.4 18.2 20 C16.6 17.2 17.8 13.5 22.5 13.5 Z" />
          <path d="M21 3.5 H24 V6.8 H27.3 V9.8 H24 V14 H21 V9.8 H17.7 V6.8 H21 Z" />
          <rect x="13" y="28" width="19" height="4" rx="1.6" />
          <path d="M22.5 20.5 V27.5" fill="none" stroke={detail} />
        </>
      );
  }
}

function ChessPiece({ type, color }: { type: PieceSymbol; color: "w" | "b" }) {
  const white = color === "w";
  const detail = white ? "#2c2b28" : "#d9d5c9";
  return (
    <svg
      viewBox="0 0 45 45"
      width="92%"
      height="92%"
      aria-hidden="true"
      style={{
        display: "block",
        position: "relative",
        zIndex: 2,
        pointerEvents: "none",
        filter: "drop-shadow(0 2px 1px rgba(0,0,0,0.32))",
      }}
    >
      <g
        fill={white ? "url(#mc-white-piece)" : "url(#mc-black-piece)"}
        stroke={white ? "#2c2b28" : "#0a0a09"}
        strokeWidth="1.35"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {pieceBody(type, detail)}
        <rect x="12" y="31.6" width="21" height="4" rx="1.6" />
        <rect x="9.2" y="35.2" width="26.6" height="5" rx="2" />
      </g>
    </svg>
  );
}

/* ================================================================== */
/*  Board, question card and promotion picker                         */
/* ================================================================== */

interface BoardProps {
  position: Chess;
  selected: Square | null;
  targets: Move[];
  lastMove: { from: Square; to: Square } | null;
  pending: PendingMove | null;
  interactive: boolean;
  onSquare: (square: Square) => void;
}

function Board({ position, selected, targets, lastMove, pending, interactive, onSquare }: BoardProps) {
  const rows = position.board();
  const checkedColor = position.inCheck() ? position.turn() : null;
  return (
    <div
      role="group"
      aria-label="Chess board"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
        gridTemplateRows: "repeat(8, minmax(0, 1fr))",
        width: "100%",
        aspectRatio: "1 / 1",
        borderRadius: 6,
        overflow: "hidden",
        boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
        userSelect: "none",
      }}
    >
      {rows.map((row, r) =>
        row.map((piece, c) => {
          const square = `${FILES[c]}${8 - r}` as Square;
          const light = (r + c) % 2 === 0;
          const labelColor = light ? "#769656" : "#EEEED2";
          const target = targets.find((m) => m.to === square);
          const highlighted =
            selected === square || lastMove?.from === square || lastMove?.to === square;
          const isPending = pending?.from === square || pending?.to === square;
          const kingInCheck = piece !== null && piece.type === "k" && piece.color === checkedColor;
          return (
            <button
              key={square}
              type="button"
              disabled={!interactive}
              onClick={() => onSquare(square)}
              aria-label={
                piece
                  ? `${square}, ${piece.color === "w" ? "white" : "black"} ${PIECE_NAMES[piece.type]}`
                  : `${square}, empty`
              }
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 0,
                minHeight: 0,
                padding: 0,
                margin: 0,
                border: "none",
                borderRadius: 0,
                background: light ? "#EEEED2" : "#769656",
                cursor: interactive && (target || piece?.color === "w") ? "pointer" : "default",
                boxShadow: isPending ? "inset 0 0 0 3px #0284c7" : "none",
              }}
            >
              {highlighted && (
                <span style={{ ...overlayStyle, background: "rgba(246, 246, 105, 0.55)" }} />
              )}
              {kingInCheck && (
                <span
                  style={{
                    ...overlayStyle,
                    background:
                      "radial-gradient(circle, rgba(255,30,30,0.95) 0%, rgba(230,0,0,0.6) 45%, rgba(200,0,0,0) 75%)",
                    animation: "mcCheck 1s ease-in-out infinite",
                  }}
                />
              )}
              {c === 0 && (
                <span style={{ ...coordStyle, top: 2, left: 3, color: labelColor }}>{8 - r}</span>
              )}
              {r === 7 && (
                <span style={{ ...coordStyle, bottom: 1, right: 3, color: labelColor }}>{FILES[c]}</span>
              )}
              {piece && <ChessPiece type={piece.type} color={piece.color} />}
              {target && !target.captured && (
                <span
                  style={{
                    position: "absolute",
                    width: "30%",
                    height: "30%",
                    borderRadius: "50%",
                    background: "rgba(0,0,0,0.2)",
                    zIndex: 3,
                    pointerEvents: "none",
                  }}
                />
              )}
              {target && target.captured && (
                <span
                  style={{
                    position: "absolute",
                    inset: "3%",
                    borderRadius: "50%",
                    border: "4px solid rgba(0,0,0,0.24)",
                    zIndex: 3,
                    pointerEvents: "none",
                  }}
                />
              )}
            </button>
          );
        }),
      )}
    </div>
  );
}

const overlayStyle: CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 };

const coordStyle: CSSProperties = {
  position: "absolute",
  fontSize: "clamp(8px, 1.5vw, 12px)",
  fontWeight: 800,
  lineHeight: 1,
  zIndex: 2,
  pointerEvents: "none",
};

interface QuestionCardProps {
  question: ArenaQuestion;
  moveLabel: string;
  picked: number | null;
  accent: string;
  onAnswer: (index: number) => void;
  onContinue: () => void;
}

function QuestionCard({ question, moveLabel, picked, accent, onAnswer, onContinue }: QuestionCardProps) {
  const answered = picked !== null;
  const wasCorrect = picked === question.correctIndex;
  return (
    <div
      role="dialog"
      aria-label="Answer to make your move"
      style={{
        gridArea: "1 / 1",
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 10,
        padding: "clamp(12px, 3vw, 24px)",
        background: C.panel,
        border: `2px solid ${accent}`,
        borderRadius: 14,
        boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
        animation: wasCorrect || !answered ? "mcFadeUp 0.22s ease-out" : "mcShake 0.4s ease-in-out",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
        <span style={{ ...pillStyle, color: accent, borderColor: accent }}>{question.topic}</span>
        <span style={{ ...pillStyle, fontFamily: MONO }}>Move: {moveLabel}</span>
      </div>
      <div style={{ fontSize: "clamp(15px, 2.2vw, 18px)", fontWeight: 700, lineHeight: 1.5, color: "#ffffff" }}>
        <MathText text={question.question} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {question.options.map((option, index) => {
          const isCorrect = answered && index === question.correctIndex;
          const isWrongPick = answered && index === picked && !wasCorrect;
          return (
            <button
              key={`${question.id}-${index}`}
              type="button"
              className="mc-btn"
              disabled={answered}
              onClick={() => onAnswer(index)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                textAlign: "left",
                padding: "10px 12px",
                borderRadius: 10,
                border: `1.5px solid ${isCorrect ? C.green : isWrongPick ? C.red : "#2c364d"}`,
                background: isCorrect ? "#0f3322" : isWrongPick ? "#3b1218" : C.raised,
                color: C.text,
                fontSize: 15,
                lineHeight: 1.45,
                cursor: answered ? "default" : "pointer",
                opacity: answered && !isCorrect && !isWrongPick ? 0.5 : 1,
              }}
            >
              <span
                style={{
                  flex: "0 0 auto",
                  width: 28,
                  height: 28,
                  borderRadius: 7,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 13,
                  background: isCorrect ? C.green : isWrongPick ? C.red : "#222b40",
                  color: isCorrect || isWrongPick ? "#05070b" : accent,
                }}
              >
                {LETTERS[index]}
              </span>
              <span style={{ minWidth: 0 }}>
                <MathText text={option} />
              </span>
            </button>
          );
        })}
      </div>
      {!answered && (
        <div style={{ textAlign: "center", fontSize: 12, color: C.muted }}>
          Press 1–4 or A–D. Correct plays your move; wrong costs one life.
        </div>
      )}
      {answered && wasCorrect && (
        <div role="status" style={{ textAlign: "center", fontWeight: 800, color: C.green }}>
          Correct — playing your move
        </div>
      )}
      {answered && !wasCorrect && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 12 }}>
          <span role="status" style={{ fontWeight: 800, color: C.red }}>
            Incorrect — you lose one life
          </span>
          <button type="button" className="mc-btn" onClick={onContinue} style={ghostButtonStyle}>
            Continue (Enter)
          </button>
        </div>
      )}
    </div>
  );
}

function PromotionPicker({ onPick, onCancel }: { onPick: (piece: PromotionPiece) => void; onCancel: () => void }) {
  return (
    <div
      role="dialog"
      aria-label="Choose a promotion piece"
      style={{
        gridArea: "1 / 1",
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(9, 11, 16, 0.82)",
        borderRadius: 6,
        padding: 16,
      }}
    >
      <div style={{ ...cardStyle, width: "100%", maxWidth: 380, textAlign: "center", animation: "mcFadeUp 0.2s ease-out" }}>
        <div style={{ fontWeight: 800, marginBottom: 12 }}>Promote your pawn</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          {PROMOTION_CHOICES.map((piece) => (
            <button
              key={piece}
              type="button"
              className="mc-btn"
              onClick={() => onPick(piece)}
              aria-label={`Promote to ${PIECE_NAMES[piece]}`}
              style={{
                aspectRatio: "1 / 1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 2,
                border: "none",
                borderRadius: 10,
                background: "#769656",
                cursor: "pointer",
              }}
            >
              <ChessPiece type={piece} color="w" />
            </button>
          ))}
        </div>
        <div style={{ fontSize: 12, color: C.muted, margin: "10px 0" }}>Keys: Q, R, B, N · Esc to cancel</div>
        <button type="button" className="mc-btn" onClick={onCancel} style={ghostButtonStyle}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Pixel-art canvases                                                */
/* ================================================================== */

const CANVAS_W = 128;
const CANVAS_H = 288;

type DrawFrame = (ctx: CanvasRenderingContext2D, time: number) => void;

function fillPixels(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function pixelDisc(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string): void {
  const x = Math.round(cx);
  const y = Math.round(cy);
  for (let dy = -radius; dy <= radius; dy += 1) {
    const half = Math.floor(Math.sqrt(radius * radius - dy * dy) + 0.35);
    fillPixels(ctx, x - half, y + dy, half * 2 + 1, 1, color);
  }
}

function pixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  size: number,
): void {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    fillPixels(ctx, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, size, size, color);
  }
}

function drawPixelFrame(ctx: CanvasRenderingContext2D, color: string, shadow: string): void {
  fillPixels(ctx, 0, 0, CANVAS_W, 4, color);
  fillPixels(ctx, 0, CANVAS_H - 4, CANVAS_W, 4, color);
  fillPixels(ctx, 0, 0, 4, CANVAS_H, color);
  fillPixels(ctx, CANVAS_W - 4, 0, 4, CANVAS_H, color);
  [
    [0, 0],
    [CANVAS_W - 4, 0],
    [0, CANVAS_H - 4],
    [CANVAS_W - 4, CANVAS_H - 4],
  ].forEach(([x, y]) => fillPixels(ctx, x, y, 4, 4, shadow));
  fillPixels(ctx, 4, 4, CANVAS_W - 8, 1, shadow);
  fillPixels(ctx, 4, 4, 1, CANVAS_H - 8, shadow);
}

const BASE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["#34d399", "#fb7185"],
  ["#fbbf24", "#22d3ee"],
  ["#fb7185", "#34d399"],
  ["#22d3ee", "#fbbf24"],
];

const drawDna: DrawFrame = (ctx, time) => {
  fillPixels(ctx, 0, 0, CANVAS_W, CANVAS_H, "#0c4a6e");
  for (let y = 0; y < CANVAS_H; y += 24) fillPixels(ctx, 0, y, CANVAS_W, 12, "#0b4467");

  for (let i = 0; i < 10; i += 1) {
    const radius = 2 + (i % 4);
    const span = CANVAS_H + 24;
    const y = span - ((time * (6 + (i % 5) * 2) + i * 47) % span) - 12;
    const side = i % 2 === 0 ? 17 : CANVAS_W - 17;
    const x = side + Math.sin(time * 0.9 + i * 2) * 6;
    pixelDisc(ctx, x, y, radius, "#38bdf8");
    pixelDisc(ctx, x, y, radius - 1, "#0e5a85");
    fillPixels(ctx, x - 1, y - 1, 1, 1, "#e0f2fe");
  }

  const centre = CANVAS_W / 2;
  const amplitude = 31;
  const scroll = time * 13;
  const phaseAt = (y: number) => (y + scroll) * 0.072 + time * 1.1;

  const drawStrands = (front: boolean) => {
    for (let y = 6; y < CANVAS_H - 6; y += 1) {
      for (let strand = 0; strand < 2; strand += 1) {
        const phase = phaseAt(y) + strand * Math.PI;
        if (Math.cos(phase) >= 0 !== front) continue;
        const x = centre + Math.sin(phase) * amplitude;
        if (front) {
          fillPixels(ctx, x - 4, y, 9, 1, "#082f49");
          fillPixels(ctx, x - 3, y, 7, 1, strand === 0 ? "#bae6fd" : "#f9a8d4");
          fillPixels(ctx, x - 2, y, 2, 1, "#ffffff");
        } else {
          fillPixels(ctx, x - 2, y, 5, 1, strand === 0 ? "#2b8cc4" : "#a8558a");
        }
      }
    }
  };

  drawStrands(false);
  for (let y = 8; y < CANVAS_H - 10; y += 1) {
    const world = Math.floor(y + scroll);
    if (world % 11 !== 0) continue;
    const pair = BASE_PAIRS[Math.floor(world / 11) % BASE_PAIRS.length];
    const x = centre + Math.sin(phaseAt(y)) * amplitude;
    const mirrored = centre * 2 - x;
    const leftWidth = Math.round(Math.abs(centre - x));
    if (leftWidth < 2) continue;
    fillPixels(ctx, Math.min(x, centre), y, leftWidth, 3, pair[0]);
    fillPixels(ctx, Math.min(mirrored, centre), y, leftWidth, 3, pair[1]);
    fillPixels(ctx, centre - 1, y, 2, 3, "#082f49");
  }
  drawStrands(true);
  drawPixelFrame(ctx, "#38bdf8", "#082f49");
};

type Element = "C" | "H" | "O";

interface Molecule {
  x: number;
  y: number;
  speed: number;
  atoms: Array<{ el: Element; p: [number, number, number] }>;
  bonds: Array<[number, number, 1 | 2]>;
}

const ATOM_STYLE: Record<Element, { radius: number; base: string; dark: string; light: string }> = {
  C: { radius: 5, base: "#64748b", dark: "#334155", light: "#cbd5e1" },
  H: { radius: 3, base: "#e2e8f0", dark: "#94a3b8", light: "#ffffff" },
  O: { radius: 6, base: "#ef4444", dark: "#991b1b", light: "#fecaca" },
};

function buildBenzene(): Molecule {
  const atoms: Molecule["atoms"] = [];
  const bonds: Molecule["bonds"] = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    atoms.push({ el: "C", p: [Math.cos(a) * 18, Math.sin(a) * 18, 0] });
  }
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    atoms.push({ el: "H", p: [Math.cos(a) * 31, Math.sin(a) * 31, 0] });
    bonds.push([i, (i + 1) % 6, i % 2 === 0 ? 2 : 1]);
    bonds.push([i, i + 6, 1]);
  }
  return { x: 64, y: 48, speed: 0.55, atoms, bonds };
}

const MOLECULES: Molecule[] = [
  buildBenzene(),
  {
    x: 33,
    y: 112,
    speed: 0.9,
    atoms: [
      { el: "O", p: [0, -4, 0] },
      { el: "H", p: [-14, 7, 0] },
      { el: "H", p: [14, 7, 0] },
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
    ],
  },
  {
    x: 92,
    y: 132,
    speed: 1.1,
    atoms: [
      { el: "C", p: [0, 0, 0] },
      { el: "H", p: [11, 11, 11] },
      { el: "H", p: [-11, -11, 11] },
      { el: "H", p: [-11, 11, -11] },
      { el: "H", p: [11, -11, -11] },
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
      [0, 4, 1],
    ],
  },
  {
    x: 58,
    y: 190,
    speed: 0.7,
    atoms: [
      { el: "C", p: [0, 0, 0] },
      { el: "O", p: [-22, 0, 0] },
      { el: "O", p: [22, 0, 0] },
    ],
    bonds: [
      [0, 1, 2],
      [0, 2, 2],
    ],
  },
  {
    x: 68,
    y: 243,
    speed: 0.8,
    atoms: [
      { el: "C", p: [-9, 0, 0] },
      { el: "C", p: [9, 0, 0] },
      { el: "H", p: [-20, -13, 0] },
      { el: "H", p: [-20, 13, 0] },
      { el: "H", p: [20, -13, 0] },
      { el: "H", p: [20, 13, 0] },
    ],
    bonds: [
      [0, 1, 2],
      [0, 2, 1],
      [0, 3, 1],
      [1, 4, 1],
      [1, 5, 1],
    ],
  },
];

const drawMolecules: DrawFrame = (ctx, time) => {
  fillPixels(ctx, 0, 0, CANVAS_W, CANVAS_H, "#0b1230");
  for (let y = 10; y < CANVAS_H; y += 12) {
    for (let x = 10; x < CANVAS_W; x += 12) fillPixels(ctx, x, y, 1, 1, "#26356e");
  }
  MOLECULES.forEach((molecule, index) => {
    const spin = time * molecule.speed + index * 1.7;
    const tilt = 0.5 + Math.sin(time * 0.4 + index) * 0.25;
    const originX = molecule.x + Math.sin(time * 0.7 + index * 2.1) * 4;
    const originY = molecule.y + Math.sin(time * 1.1 + index * 1.3) * 5;
    const points = molecule.atoms.map(({ el, p }) => {
      const x = p[0] * Math.cos(spin) + p[2] * Math.sin(spin);
      const z = -p[0] * Math.sin(spin) + p[2] * Math.cos(spin);
      const y = p[1] * Math.cos(tilt) - z * Math.sin(tilt);
      const depth = p[1] * Math.sin(tilt) + z * Math.cos(tilt);
      return { el, x: originX + x, y: originY + y, depth };
    });
    molecule.bonds.forEach(([a, b, order]) => {
      const from = points[a];
      const to = points[b];
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = Math.hypot(dx, dy) || 1;
      const offsets = order === 2 ? [-2.2, 2.2] : [0];
      offsets.forEach((offset) => {
        const ox = (-dy / length) * offset;
        const oy = (dx / length) * offset;
        pixelLine(ctx, from.x + ox, from.y + oy, to.x + ox, to.y + oy, "#7dd3fc", order === 2 ? 1 : 2);
      });
    });
    points
      .slice()
      .sort((a, b) => a.depth - b.depth)
      .forEach((atom) => {
        const style = ATOM_STYLE[atom.el];
        const radius = style.radius + (atom.depth > 9 ? 1 : 0);
        pixelDisc(ctx, atom.x, atom.y, radius + 1, "#020617");
        pixelDisc(ctx, atom.x, atom.y, radius, style.dark);
        pixelDisc(ctx, atom.x - 1, atom.y - 1, radius - 1, style.base);
        fillPixels(ctx, atom.x - radius / 2, atom.y - radius / 2, 2, 2, style.light);
      });
  });
  drawPixelFrame(ctx, "#6366f1", "#1e1b4b");
};

function PixelCanvas({ draw, label }: { draw: DrawFrame; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return undefined;
    ctx.imageSmoothingEnabled = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(ctx, 0);
      return undefined;
    }
    let frame = 0;
    let previous = 0;
    const start = performance.now();
    draw(ctx, 0);
    const loop = (now: number) => {
      if (now - previous >= 45) {
        draw(ctx, Math.max(0, (now - start) / 1000));
        previous = now;
      }
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      role="img"
      aria-label={label}
      style={{
        display: "block",
        width: "100%",
        maxWidth: 256,
        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        margin: "0 auto",
        imageRendering: "pixelated",
      }}
    />
  );
}

/* ================================================================== */
/*  Pixel chalkboard calculator                                       */
/* ================================================================== */

type CalcOperator = "+" | "−" | "×" | "÷";
type CalcKey =
  | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"
  | "." | "=" | "C" | "⌫"
  | CalcOperator;

interface CalcState {
  display: string;
  stored: number | null;
  operator: CalcOperator | null;
  fresh: boolean;
  history: string;
}

const CALC_INITIAL: CalcState = { display: "0", stored: null, operator: null, fresh: true, history: "" };

const CALC_LAYOUT: ReadonlyArray<{ key: CalcKey; span?: number }> = [
  { key: "C", span: 2 }, { key: "⌫" }, { key: "÷" },
  { key: "7" }, { key: "8" }, { key: "9" }, { key: "×" },
  { key: "4" }, { key: "5" }, { key: "6" }, { key: "−" },
  { key: "1" }, { key: "2" }, { key: "3" }, { key: "+" },
  { key: "0" }, { key: "." }, { key: "=", span: 2 },
];

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  if (value === 0) return "0";
  const rounded = Number(value.toPrecision(12));
  const text = String(rounded);
  return text.length > 14 ? rounded.toExponential(6) : text;
}

function compute(a: number, b: number, operator: CalcOperator): number {
  if (operator === "+") return a + b;
  if (operator === "−") return a - b;
  if (operator === "×") return a * b;
  return b === 0 ? Number.NaN : a / b;
}

function calculate(previous: CalcState, key: CalcKey): CalcState {
  let state = previous;
  if (state.display === "Error") {
    if (key === "+" || key === "−" || key === "×" || key === "÷" || key === "=") return state;
    state = CALC_INITIAL;
  }
  if (key === "C") return CALC_INITIAL;
  if (key === "⌫") {
    if (state.fresh) return state;
    const next = state.display.slice(0, -1);
    return { ...state, display: next === "" || next === "-" ? "0" : next };
  }
  if (key === ".") {
    if (state.fresh) {
      return { ...state, display: "0.", fresh: false, history: state.operator ? state.history : "" };
    }
    return state.display.includes(".") ? state : { ...state, display: `${state.display}.` };
  }
  if (key >= "0" && key <= "9") {
    if (state.fresh) {
      return { ...state, display: key, fresh: false, history: state.operator ? state.history : "" };
    }
    if (state.display === "0") return { ...state, display: key };
    if (state.display.replace(/[-.]/g, "").length >= 12) return state;
    return { ...state, display: state.display + key };
  }
  const current = Number(state.display);
  if (key === "=") {
    if (state.operator === null || state.stored === null) return { ...state, fresh: true };
    return {
      display: formatNumber(compute(state.stored, current, state.operator)),
      stored: null,
      operator: null,
      fresh: true,
      history: `${formatNumber(state.stored)} ${state.operator} ${formatNumber(current)} =`,
    };
  }
  const operator = key as CalcOperator;
  let stored = current;
  if (state.operator !== null && state.stored !== null) {
    stored = state.fresh ? state.stored : compute(state.stored, current, state.operator);
  }
  if (!Number.isFinite(stored)) return { ...CALC_INITIAL, display: "Error" };
  return {
    display: formatNumber(stored),
    stored,
    operator,
    fresh: true,
    history: `${formatNumber(stored)} ${operator}`,
  };
}

function keyboardToCalcKey(key: string): CalcKey | null {
  if (/^[0-9]$/.test(key)) return key as CalcKey;
  if (key === "." || key === "+") return key;
  if (key === "-") return "−";
  if (key === "*" || key.toLowerCase() === "x") return "×";
  if (key === "/") return "÷";
  if (key === "=" || key === "Enter") return "=";
  if (key === "Backspace") return "⌫";
  if (key === "Delete" || key.toLowerCase() === "c") return "C";
  return null;
}

const GLYPHS: Record<string, string[]> = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  H: ["101", "101", "111", "101", "101"],
  B: ["110", "101", "110", "101", "110"],
};

function pixelText(text: string, x: number, y: number, color: string): ReactNode[] {
  const rects: ReactNode[] = [];
  text.split("").forEach((char, i) => {
    (GLYPHS[char] ?? []).forEach((row, r) => {
      row.split("").forEach((bit, c) => {
        if (bit === "1") {
          rects.push(<rect key={`${i}-${r}-${c}`} x={x + i * 4 + c} y={y + r} width="1" height="1" fill={color} />);
        }
      });
    });
  });
  return rects;
}

function PixelRuler() {
  return (
    <svg viewBox="0 0 128 18" width="100%" shapeRendering="crispEdges" aria-hidden="true" style={{ display: "block", imageRendering: "pixelated" }}>
      <rect x="0" y="1" width="128" height="16" fill="#854d0e" />
      <rect x="1" y="2" width="126" height="14" fill="#facc15" />
      <rect x="1" y="2" width="126" height="1" fill="#fef08a" />
      <rect x="1" y="15" width="126" height="1" fill="#ca8a04" />
      {Array.from({ length: 29 }, (_, i) => (
        <rect key={i} x={5 + i * 4} y="3" width="1" height={i % 5 === 0 ? 5 : 3} fill="#422006" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <g key={n}>{pixelText(String(n), 4 + n * 20, 9, "#422006")}</g>
      ))}
    </svg>
  );
}

function PixelPencil() {
  const tip = [10, 10, 8, 8, 6, 6];
  const lead = [4, 4, 2];
  return (
    <svg viewBox="0 0 128 14" width="100%" shapeRendering="crispEdges" aria-hidden="true" style={{ display: "block", imageRendering: "pixelated" }}>
      <rect x="2" y="2" width="12" height="10" fill="#f472b6" />
      <rect x="2" y="3" width="12" height="2" fill="#fbcfe8" />
      <rect x="14" y="1" width="9" height="12" fill="#cbd5e1" />
      <rect x="16" y="1" width="1" height="12" fill="#64748b" />
      <rect x="20" y="1" width="1" height="12" fill="#64748b" />
      <rect x="23" y="2" width="83" height="10" fill="#eab308" />
      <rect x="23" y="3" width="83" height="1" fill="#fde047" />
      <rect x="23" y="10" width="83" height="2" fill="#a16207" />
      {pixelText("HB", 80, 4, "#111827")}
      {tip.map((h, i) => (
        <rect key={`wood-${i}`} x={106 + i * 2} y={7 - h / 2} width="2" height={h} fill="#e7bd8a" />
      ))}
      {lead.map((h, i) => (
        <rect key={`lead-${i}`} x={118 + i * 2} y={7 - h / 2} width="2" height={h} fill="#475569" />
      ))}
    </svg>
  );
}

function PixelCalculator({ keyboardEnabled }: { keyboardEnabled: boolean }) {
  const [calc, setCalc] = useState<CalcState>(CALC_INITIAL);

  useEffect(() => {
    if (!keyboardEnabled) return undefined;
    const listener = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (event.key === "Enter" && target?.tagName === "BUTTON") return;
      const key = keyboardToCalcKey(event.key);
      if (!key) return;
      event.preventDefault();
      setCalc((state) => calculate(state, key));
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [keyboardEnabled]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: 12,
        backgroundColor: "#030303",
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px), radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)",
        backgroundSize: "17px 17px, 29px 29px",
        border: "6px solid #7c4a21",
        boxShadow: "inset 0 0 0 3px #3f2410, 0 0 0 3px #3f2410",
        margin: 3,
        imageRendering: "pixelated",
      }}
    >
      <PixelRuler />
      <div
        aria-live="polite"
        style={{
          background: "#a7d18a",
          border: "4px solid #334155",
          padding: "6px 10px",
          textAlign: "right",
          fontFamily: MONO,
          color: "#10240c",
        }}
      >
        <div style={{ minHeight: 16, fontSize: 12, opacity: 0.75, overflow: "hidden", whiteSpace: "nowrap" }}>
          {calc.history}
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, overflowX: "auto", whiteSpace: "nowrap" }}>{calc.display}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 7 }}>
        {CALC_LAYOUT.map(({ key, span }) => {
          const isOperator = key === "+" || key === "−" || key === "×" || key === "÷";
          const background = key === "C" ? "#dc2626" : key === "=" ? "#16a34a" : isOperator ? "#f59e0b" : key === "⌫" ? "#475569" : "#e2e8f0";
          return (
            <button
              key={key}
              type="button"
              className="mc-key"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setCalc((state) => calculate(state, key))}
              aria-label={key === "⌫" ? "Backspace" : key === "C" ? "Clear" : key}
              style={{
                gridColumn: span ? `span ${span}` : undefined,
                height: 44,
                border: "none",
                borderRadius: 0,
                background,
                color: key === "C" || key === "=" || key === "⌫" ? "#ffffff" : "#0f172a",
                fontFamily: MONO,
                fontSize: 19,
                fontWeight: 900,
                cursor: "pointer",
              }}
            >
              {key}
            </button>
          );
        })}
      </div>
      <PixelPencil />
    </div>
  );
}

function SidePanel({ subject, keyboardEnabled }: { subject: BlitzSubject; keyboardEnabled: boolean }) {
  const title =
    subject === "Biology" ? "DNA Double Helix" : subject === "Chemistry" ? "Molecule Lab" : "Pixel Calculator";
  return (
    <aside style={{ ...cardStyle, flex: "1 1 240px", maxWidth: 300, minWidth: 0, padding: 12 }}>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 13, color: SUBJECT_THEME[subject].accent, marginBottom: 10, textAlign: "center" }}>
        {title}
      </div>
      {subject === "Biology" && (
        <>
          <PixelCanvas draw={drawDna} label="Animated pixel-art DNA double helix" />
          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10, marginTop: 10, fontSize: 12, fontFamily: MONO }}>
            <span style={{ color: "#34d399" }}>■ A</span>
            <span style={{ color: "#fb7185" }}>■ T</span>
            <span style={{ color: "#fbbf24" }}>■ G</span>
            <span style={{ color: "#22d3ee" }}>■ C</span>
          </div>
        </>
      )}
      {subject === "Chemistry" && (
        <>
          <PixelCanvas draw={drawMolecules} label="Animated pixel-art molecules: benzene, water, methane, carbon dioxide and ethene" />
          <div style={{ marginTop: 10, textAlign: "center", fontSize: 13, color: C.muted, lineHeight: 1.8 }}>
            <MathText text={"$\\text{C}_6\\text{H}_6$ · $\\text{H}_2\\text{O}$ · $\\text{CH}_4$ · $\\text{CO}_2$ · $\\text{C}_2\\text{H}_4$"} />
          </div>
        </>
      )}
      {subject === "Mathematics" && (
        <>
          <PixelCalculator keyboardEnabled={keyboardEnabled} />
          <div style={{ marginTop: 10, textAlign: "center", fontSize: 12, color: C.muted }}>
            Click the keys at any time. Keyboard typing works between questions.
          </div>
        </>
      )}
    </aside>
  );
}

/* ================================================================== */
/*  Shared styles                                                     */
/* ================================================================== */

const cardStyle: CSSProperties = {
  background: C.panel,
  border: `1px solid ${C.border}`,
  borderRadius: 16,
  padding: 18,
};

const pillStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "5px 11px",
  borderRadius: 999,
  border: `1px solid ${C.border}`,
  background: C.raised,
  fontSize: 12,
  fontWeight: 700,
  color: C.text,
};

const ghostButtonStyle: CSSProperties = {
  padding: "8px 14px",
  borderRadius: 10,
  border: `1px solid ${C.border}`,
  background: C.raised,
  color: C.text,
  fontSize: 13,
  fontWeight: 700,
  cursor: "pointer",
};

const primaryButtonStyle: CSSProperties = {
  padding: "14px 26px",
  borderRadius: 12,
  border: "none",
  background: "#38bdf8",
  color: "#04121c",
  fontSize: 15,
  fontWeight: 800,
  cursor: "pointer",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 10px",
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: C.muted,
};

const choiceGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: 12,
};

const GLOBAL_CSS = `
.mc-root *, .mc-root *::before, .mc-root *::after { box-sizing: border-box; }
.mc-root button { font-family: inherit; -webkit-tap-highlight-color: transparent; }
.mc-root button:focus-visible { outline: 3px solid #38bdf8; outline-offset: 2px; }
.mc-btn { transition: transform 0.12s ease, filter 0.12s ease, border-color 0.12s ease; }
.mc-btn:hover:not(:disabled) { filter: brightness(1.15); transform: translateY(-1px); }
.mc-btn:disabled { cursor: default; }
.mc-key { box-shadow: 0 4px 0 #1e293b; }
.mc-key:hover { filter: brightness(1.08); }
.mc-key:active { transform: translateY(3px); box-shadow: 0 1px 0 #1e293b; }
@keyframes mcFadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes mcCheck { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
@keyframes mcShake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(3px); } }
@keyframes mcPulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
@keyframes mcHeart { 0% { transform: scale(1.7); } 100% { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .mc-root * { animation: none !important; transition: none !important; } }
`;

/* ================================================================== */
/*  Main component                                                    */
/* ================================================================== */

export default function ChessRevisionGame({ onAskAI, onClose }: ChessRevisionGameProps) {
  const [screen, setScreen] = useState<Screen>("lobby");
  const [subject, setSubject] = useState<BlitzSubject>("Biology");
  const [level, setLevel] = useState<BotLevel>(1);

  const [fen, setFen] = useState<string>(() => new Chess().fen());
  const [history, setHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [pending, setPending] = useState<PendingMove | null>(null);
  const [question, setQuestion] = useState<ArenaQuestion | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [lives, setLives] = useState(MAX_LIVES);
  const [attempted, setAttempted] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missed, setMissed] = useState<MissedRecord[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [notice, setNotice] = useState("");
  const [confirming, setConfirming] = useState<"resign" | "back" | null>(null);
  const [muted, setMuted] = useState<boolean>(readMuted);

  const gameRef = useRef<Chess>(new Chess());
  const deckRef = useRef<Deck | null>(null);
  const timersRef = useRef<number[]>([]);
  const answerLockRef = useRef(false);
  const audioRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(muted);
  const keyHandlerRef = useRef<(event: KeyboardEvent) => void>(() => undefined);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const position = useMemo(() => new Chess(fen), [fen]);
  const targets = useMemo<Move[]>(
    () => (selected ? position.moves({ square: selected, verbose: true }) : []),
    [position, selected],
  );
  const poolSizes = useMemo<Record<BlitzSubject, number>>(
    () => ({
      Biology: getSubjectPool("Biology").length,
      Chemistry: getSubjectPool("Chemistry").length,
      Mathematics: getSubjectPool("Mathematics").length,
    }),
    [],
  );

  const theme = SUBJECT_THEME[subject];
  const bot = BOTS[level];

  /* ---------------- timers and sound ---------------- */

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const schedule = (task: () => void, delay: number) => {
    timersRef.current.push(window.setTimeout(task, delay));
  };

  const play = (name: SoundName) => {
    if (mutedRef.current || typeof window === "undefined") return;
    try {
      if (!audioRef.current) {
        const legacy = window as Window & { webkitAudioContext?: typeof AudioContext };
        const AudioCtor = window.AudioContext || legacy.webkitAudioContext;
        if (!AudioCtor) return;
        audioRef.current = new AudioCtor();
      }
      const ctx = audioRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      synthesise(ctx, name);
    } catch {
      /* Audio is optional: the match continues silently if the browser blocks it. */
    }
  };

  const toggleMuted = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    try {
      window.localStorage.setItem(MUTE_KEY, String(next));
    } catch {
      /* Storage can be unavailable in private browsing; keep the in-memory value. */
    }
    if (!next) play("select");
  };

  useEffect(
    () => () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (audioRef.current) {
        void audioRef.current.close();
        audioRef.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    if (!confirming) return undefined;
    const id = window.setTimeout(() => setConfirming(null), 3000);
    return () => window.clearTimeout(id);
  }, [confirming]);

  useEffect(() => {
    rootRef.current?.scrollTo({ top: 0 });
  }, [screen]);

  /* ---------------- match flow ---------------- */

  const clearGate = () => {
    setPending(null);
    setQuestion(null);
    setPicked(null);
    setPromotion(null);
    setSelected(null);
  };

  const startMatch = () => {
    clearTimers();
    gameRef.current = new Chess();
    if (!deckRef.current || deckRef.current.subject !== subject) {
      deckRef.current = { subject, queue: [], lastId: null };
    }
    answerLockRef.current = false;
    clearGate();
    setFen(gameRef.current.fen());
    setHistory([]);
    setLastMove(null);
    setLives(MAX_LIVES);
    setAttempted(0);
    setCorrectCount(0);
    setMissed([]);
    setOutcome(null);
    setConfirming(null);
    setNotice("Your move. Select a White piece.");
    setPhase("ready");
    setScreen("arena");
    play("select");
  };

  const goToLobby = () => {
    clearTimers();
    clearGate();
    setConfirming(null);
    setScreen("lobby");
  };

  const finishMatch = (result: Outcome, delay: number) => {
    clearTimers();
    setPhase("over");
    setOutcome(result);
    setNotice(result.title);
    setConfirming(null);
    play(result.kind === "win" ? "win" : result.kind === "lives" ? "wrong" : "lose");
    if (delay > 0) {
      schedule(() => setScreen("summary"), delay);
    } else {
      clearGate();
      setScreen("summary");
    }
  };

  const commitToBoard = (move: Move) => {
    const game = gameRef.current;
    setFen(game.fen());
    setHistory(game.history());
    setLastMove({ from: move.from, to: move.to });
    play(game.inCheck() ? "check" : move.captured ? "capture" : "move");
  };

  const runBot = () => {
    const game = gameRef.current;
    const choice = chooseBotMove(game, level);
    if (!choice) {
      const over = detectGameOver(game);
      if (over) finishMatch(over, 1400);
      return;
    }
    const move = game.move({ from: choice.from, to: choice.to, promotion: choice.promotion });
    commitToBoard(move);
    const over = detectGameOver(game);
    if (over) {
      finishMatch(over, 1400);
      return;
    }
    setNotice(
      game.inCheck()
        ? `Bot played ${move.san}. You are in check!`
        : `Bot played ${move.san}. Your move.`,
    );
    setPhase("ready");
  };

  const openQuestion = (move: Move) => {
    if (!deckRef.current) deckRef.current = { subject, queue: [], lastId: null };
    answerLockRef.current = false;
    setSelected(null);
    setPromotion(null);
    setPicked(null);
    setPending({ from: move.from, to: move.to, promotion: move.promotion, san: move.san });
    setQuestion(drawFromDeck(deckRef.current));
    setNotice(`Answer correctly to play ${move.san}.`);
    setPhase("question");
  };

  const dismissWrongAnswer = () => {
    clearTimers();
    clearGate();
    setNotice("Move cancelled. It is still your turn.");
    setPhase("ready");
  };

  const answer = (index: number) => {
    if (phase !== "question" || !question || !pending || answerLockRef.current) return;
    answerLockRef.current = true;
    setPicked(index);
    setPhase("resolving");
    setAttempted((n) => n + 1);

    if (index === question.correctIndex) {
      setCorrectCount((n) => n + 1);
      play("correct");
      const chosen = pending;
      schedule(() => {
        const game = gameRef.current;
        const move = game.move({ from: chosen.from, to: chosen.to, promotion: chosen.promotion });
        clearGate();
        commitToBoard(move);
        const over = detectGameOver(game);
        if (over) {
          finishMatch(over, 1400);
          return;
        }
        setPhase("bot");
        setNotice(`You played ${move.san}. Bot is thinking…`);
        schedule(runBot, 300);
      }, 450);
      return;
    }

    const remaining = lives - 1;
    setLives(remaining);
    setMissed((list) => [
      ...list,
      {
        key: `${question.id}-${list.length}`,
        topic: question.topic,
        question: question.question,
        options: question.options,
        pickedIndex: index,
        correctIndex: question.correctIndex,
        moveLabel: pending.san,
      },
    ]);
    if (remaining <= 0) {
      finishMatch(
        { kind: "lives", title: "Out of Lives — Defeat", detail: "Three incorrect answers. Study the misses below and rematch." },
        0,
      );
      return;
    }
    play("wrong");
    schedule(dismissWrongAnswer, 2200);
  };

  const handleSquare = (square: Square) => {
    if (phase !== "ready") return;
    if (selected) {
      const matches = targets.filter((m) => m.to === square);
      if (matches.length > 0) {
        if (matches[0].promotion) {
          setPromotion({ from: selected, to: square });
          setPhase("promotion");
          setNotice("Choose a promotion piece.");
        } else {
          openQuestion(matches[0]);
        }
        return;
      }
    }
    const piece = position.get(square);
    if (piece && piece.color === "w" && square !== selected) {
      setSelected(square);
      play("select");
    } else {
      setSelected(null);
    }
  };

  const pickPromotion = (piece: PromotionPiece) => {
    if (!promotion) return;
    const move = position
      .moves({ square: promotion.from, verbose: true })
      .find((m) => m.to === promotion.to && m.promotion === piece);
    if (move) openQuestion(move);
  };

  const cancelPromotion = () => {
    setPromotion(null);
    setSelected(null);
    setPhase("ready");
    setNotice("Promotion cancelled. Your move.");
  };

  const resign = () => {
    if (phase === "over") return;
    if (confirming !== "resign") {
      setConfirming("resign");
      return;
    }
    finishMatch({ kind: "resign", title: "Resignation — Defeat", detail: "You resigned the match." }, 0);
  };

  const leaveArena = () => {
    if (history.length + attempted > 0 && phase !== "over" && confirming !== "back") {
      setConfirming("back");
      return;
    }
    goToLobby();
  };

  const askAI = (record: MissedRecord) => {
    const optionList = record.options.map((option, i) => `${LETTERS[i]}) ${option}`).join("\n");
    onAskAI?.(
      `I got this A-Level ${subject} question (${record.topic}) wrong in Mobic AI Chess Revision.\n\n` +
        `Question: ${record.question}\n\nOptions:\n${optionList}\n\n` +
        `My answer: ${LETTERS[record.pickedIndex]}) ${record.options[record.pickedIndex]}\n` +
        `Correct answer: ${LETTERS[record.correctIndex]}) ${record.options[record.correctIndex]}\n\n` +
        "Please explain why the correct answer is right, why my choice is wrong, and then give me one similar exam-style question to check my understanding.",
    );
  };

  /* ---------------- keyboard shortcuts ---------------- */

  useEffect(() => {
    keyHandlerRef.current = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const key = event.key.toLowerCase();
      const onButton = target?.tagName === "BUTTON";

      if (screen === "lobby") {
        if (key === "b") setSubject("Biology");
        else if (key === "c") setSubject("Chemistry");
        else if (key === "m") setSubject("Mathematics");
        else if (key === "1") setLevel(1);
        else if (key === "2") setLevel(2);
        else if (key === "3") setLevel(3);
        else if (key === "enter" && !onButton) {
          event.preventDefault();
          startMatch();
        } else if (key === "escape") onClose?.();
        return;
      }

      if (screen === "summary") {
        if (key === "r") startMatch();
        else if (key === "escape") goToLobby();
        return;
      }

      if (phase === "question") {
        let index = ["1", "2", "3", "4"].indexOf(key);
        if (index < 0) index = ["a", "b", "c", "d"].indexOf(key);
        if (index >= 0) {
          event.preventDefault();
          answer(index);
        }
      } else if (phase === "resolving") {
        const wrong = question !== null && picked !== null && picked !== question.correctIndex;
        if (wrong && (key === "enter" || key === " " || key === "escape")) {
          event.preventDefault();
          dismissWrongAnswer();
        }
      } else if (phase === "promotion") {
        const choice = PROMOTION_CHOICES.find((piece) => piece === key);
        const numbered = PROMOTION_CHOICES[Number(key) - 1];
        if (choice) pickPromotion(choice);
        else if (numbered) pickPromotion(numbered);
        else if (key === "escape") cancelPromotion();
      } else if (key === "escape") {
        setSelected(null);
      } else if (key === "m") {
        toggleMuted();
      }
    };
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => keyHandlerRef.current(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  /* ---------------- render ---------------- */

  const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 100) : null;
  const outcomeColor =
    outcome?.kind === "win" ? C.green : outcome?.kind === "draw" || outcome?.kind === "stalemate" ? "#fbbf24" : C.red;
  const playerMoves = Math.ceil(history.length / 2);
  const moveRows = Array.from({ length: playerMoves }, (_, i) =>
    `${i + 1}. ${history[i * 2]}${history[i * 2 + 1] ? ` ${history[i * 2 + 1]}` : ""}`,
  );

  return (
    <div
      ref={rootRef}
      className="mc-root"
      style={{
        position: "relative",
        width: "100%",
        height: "100dvh",
        minWidth: 0,
        overflowY: "auto",
        overflowX: "hidden",
        background: C.bg,
        color: C.text,
        textAlign: "left",
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: GLOBAL_CSS }} />
      <PieceDefs />

      {screen === "lobby" && (
        <main style={{ maxWidth: 860, margin: "0 auto", padding: "24px 16px 40px", animation: "mcFadeUp 0.3s ease-out" }}>
          <button type="button" className="mc-btn" onClick={() => onClose?.()} style={ghostButtonStyle}>
            ← Back to Mobic AI
          </button>
          <header style={{ textAlign: "center", margin: "22px 0 28px" }}>
            <div style={{ width: 74, height: 74, margin: "0 auto 8px", display: "flex", alignItems: "center", justifyContent: "center", background: "#769656", borderRadius: 18 }}>
              <ChessPiece type="n" color="w" />
            </div>
            <h1 style={{ margin: 0, fontSize: "clamp(26px, 5vw, 38px)", fontWeight: 900, color: "#ffffff" }}>
              Chess Revision Arena
            </h1>
            <p style={{ margin: "8px 0 0", color: C.muted, fontSize: 15 }}>
              Every move is earned. Answer an A-Level question correctly to play it.
            </p>
          </header>

          <section style={{ marginBottom: 24 }}>
            <h2 style={sectionTitleStyle}>1 · Choose your subject</h2>
            <div style={choiceGridStyle}>
              {SUBJECTS.map((item) => {
                const active = item === subject;
                const itemTheme = SUBJECT_THEME[item];
                return (
                  <button
                    key={item}
                    type="button"
                    className="mc-btn"
                    aria-pressed={active}
                    onClick={() => setSubject(item)}
                    style={{
                      ...cardStyle,
                      textAlign: "left",
                      cursor: "pointer",
                      color: C.text,
                      border: `2px solid ${active ? itemTheme.accent : C.border}`,
                      background: active ? C.raised : C.panel,
                      boxShadow: active ? `0 0 24px ${itemTheme.accent}40` : "none",
                    }}
                  >
                    <div style={{ fontSize: 28, color: itemTheme.accent }}>{itemTheme.icon}</div>
                    <div style={{ fontSize: 17, fontWeight: 800, marginTop: 6 }}>{item}</div>
                    <div style={{ fontSize: 13, color: C.muted, marginTop: 4, lineHeight: 1.4 }}>{itemTheme.blurb}</div>
                    <div style={{ fontSize: 12, color: itemTheme.accent, marginTop: 8, fontWeight: 700 }}>
                      {poolSizes[item]} questions
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section style={{ marginBottom: 24 }}>
            <h2 style={sectionTitleStyle}>2 · Choose your opponent</h2>
            <div style={choiceGridStyle}>
              {([1, 2, 3] as const).map((item) => {
                const active = item === level;
                const itemBot = BOTS[item];
                return (
                  <button
                    key={item}
                    type="button"
                    className="mc-btn"
                    aria-pressed={active}
                    onClick={() => setLevel(item)}
                    style={{
                      ...cardStyle,
                      textAlign: "left",
                      cursor: "pointer",
                      color: C.text,
                      border: `2px solid ${active ? itemBot.color : C.border}`,
                      background: active ? C.raised : C.panel,
                      boxShadow: active ? `0 0 24px ${itemBot.color}40` : "none",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 800, color: itemBot.color }}>
                      Level {item} · {itemBot.name}
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4, fontFamily: MONO }}>{itemBot.elo} ELO</div>
                    <div style={{ fontSize: 13, color: C.muted, marginTop: 6, lineHeight: 1.4 }}>{itemBot.blurb}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ ...pillStyle, flexWrap: "wrap", justifyContent: "center", fontSize: 13, padding: "9px 16px" }}>
              <span>⏱ No Timer — play at your own pace</span>
              <span style={{ color: C.muted }}>•</span>
              <span>
                <span style={{ color: C.red }}>♥♥♥</span> 3 Lives — 3 wrong answers = defeat
              </span>
            </div>
            <button type="button" className="mc-btn" onClick={startMatch} style={{ ...primaryButtonStyle, width: "100%", maxWidth: 340, fontSize: 17 }}>
              Start Match
            </button>
            <div style={{ fontSize: 12, color: C.muted, textAlign: "center" }}>
              Shortcuts: B / C / M subject · 1 / 2 / 3 level · Enter start · Esc back
            </div>
          </div>
        </main>
      )}

      {screen === "arena" && (
        <main style={{ maxWidth: 980, margin: "0 auto", padding: "12px 12px 32px" }}>
          <header style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 12 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <button type="button" className="mc-btn" onClick={leaveArena} style={ghostButtonStyle}>
                {confirming === "back" ? "Abandon match?" : "← Back"}
              </button>
              <span style={{ ...pillStyle, color: theme.accent, borderColor: theme.accent }}>
                {theme.icon} {subject}
              </span>
              <span style={{ ...pillStyle, color: bot.color }}>
                Bot {bot.elo} ELO · {bot.name}
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <span role="img" aria-label={`${lives} of ${MAX_LIVES} lives remaining`} style={{ ...pillStyle, fontSize: 20, lineHeight: 1, gap: 3 }}>
                {Array.from({ length: MAX_LIVES }, (_, i) => (
                  <span
                    key={`${i}-${i < lives}`}
                    style={{
                      display: "inline-block",
                      color: i < lives ? "#f43f5e" : "#3b4258",
                      animation: i === lives ? "mcHeart 0.45s ease-out" : "none",
                    }}
                  >
                    ♥
                  </span>
                ))}
              </span>
              <button type="button" className="mc-btn" onClick={toggleMuted} aria-pressed={muted} style={ghostButtonStyle}>
                {muted ? "🔇 Muted" : "🔊 Sound ON"}
              </button>
              <button
                type="button"
                className="mc-btn"
                onClick={resign}
                disabled={phase === "over"}
                style={{ ...ghostButtonStyle, color: C.red, borderColor: "#5b2530" }}
              >
                {confirming === "resign" ? "Confirm resign?" : "⚑ Resign"}
              </button>
            </div>
          </header>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start", gap: 16 }}>
            <section style={{ flex: "999 1 320px", minWidth: 0, maxWidth: "min(600px, max(320px, calc(100dvh - 190px)))" }}>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }}>
                <div style={{ gridArea: "1 / 1", alignSelf: "start" }}>
                  <Board
                    position={position}
                    selected={selected}
                    targets={targets}
                    lastMove={lastMove}
                    pending={pending}
                    interactive={phase === "ready"}
                    onSquare={handleSquare}
                  />
                </div>
                {phase === "promotion" && <PromotionPicker onPick={pickPromotion} onCancel={cancelPromotion} />}
                {(phase === "question" || phase === "resolving") && question && pending && (
                  <QuestionCard
                    key={`${question.id}-${attempted - (picked === null ? 0 : 1)}`}
                    question={question}
                    moveLabel={`${pending.from} → ${pending.to}`}
                    picked={picked}
                    accent={theme.accent}
                    onAnswer={answer}
                    onContinue={dismissWrongAnswer}
                  />
                )}
              </div>
              <div
                role="status"
                style={{
                  ...cardStyle,
                  marginTop: 10,
                  padding: "10px 14px",
                  fontSize: 14,
                  fontWeight: 700,
                  textAlign: "center",
                  animation: phase === "bot" ? "mcPulse 0.9s ease-in-out infinite" : "none",
                }}
              >
                {notice}
              </div>
              {moveRows.length > 0 && (
                <div style={{ display: "flex", flexDirection: "row-reverse", justifyContent: "flex-end", flexWrap: "wrap", gap: 6, marginTop: 8, maxHeight: 62, overflowY: "auto", fontFamily: MONO, fontSize: 12, color: C.muted }}>
                  {moveRows
                    .slice()
                    .reverse()
                    .map((row) => (
                      <span key={row.split(".")[0]} style={{ ...pillStyle, fontWeight: 500, color: C.muted }}>
                        {row}
                      </span>
                    ))}
                </div>
              )}
            </section>
            <SidePanel subject={subject} keyboardEnabled={phase === "ready" || phase === "bot"} />
          </div>
        </main>
      )}

      {screen === "summary" && outcome && (
        <main style={{ maxWidth: 760, margin: "0 auto", padding: "24px 16px 48px", animation: "mcFadeUp 0.3s ease-out" }}>
          <div style={{ ...cardStyle, textAlign: "center", border: `2px solid ${outcomeColor}`, boxShadow: `0 0 36px ${outcomeColor}33` }}>
            <div style={{ fontSize: 42 }}>{outcome.kind === "win" ? "🏆" : outcome.kind === "draw" || outcome.kind === "stalemate" ? "🤝" : "♟️"}</div>
            <h1 style={{ margin: "6px 0", fontSize: "clamp(23px, 5vw, 32px)", fontWeight: 900, color: outcomeColor }}>
              {outcome.title}
            </h1>
            <p style={{ margin: 0, color: C.muted, fontSize: 14 }}>{outcome.detail}</p>
            <p style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 700, color: theme.accent }}>{subject}</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginTop: 14 }}>
            {[
              { label: "Bot faced", value: `${bot.elo} ELO`, note: bot.name },
              { label: "Total moves", value: String(history.length), note: `You ${playerMoves} · Bot ${Math.floor(history.length / 2)}` },
              { label: "Accuracy", value: accuracy === null ? "—" : `${accuracy}%`, note: `${correctCount} of ${attempted} correct` },
              { label: "Lives left", value: `${lives} / ${MAX_LIVES}`, note: lives > 0 ? "♥".repeat(lives) : "None" },
            ].map((stat) => (
              <div key={stat.label} style={{ ...cardStyle, textAlign: "center", padding: 14 }}>
                <div style={{ ...sectionTitleStyle, marginBottom: 6, fontSize: 11 }}>{stat.label}</div>
                <div style={{ fontSize: 24, fontWeight: 900, fontFamily: MONO }}>{stat.value}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>{stat.note}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, marginTop: 18 }}>
            <button type="button" className="mc-btn" onClick={startMatch} style={primaryButtonStyle}>
              Play Again
            </button>
            <button type="button" className="mc-btn" onClick={goToLobby} style={{ ...ghostButtonStyle, padding: "14px 22px", fontSize: 15 }}>
              Change Subject / ELO
            </button>
            <button type="button" className="mc-btn" onClick={() => onClose?.()} style={{ ...ghostButtonStyle, padding: "14px 22px", fontSize: 15 }}>
              ← Back to Mobic AI
            </button>
          </div>

          <section style={{ marginTop: 28 }}>
            <h2 style={sectionTitleStyle}>Missed questions ({missed.length})</h2>
            {missed.length === 0 && (
              <div style={{ ...cardStyle, textAlign: "center", color: attempted > 0 ? C.green : C.muted, fontWeight: 700 }}>
                {attempted > 0 ? "No missed questions. Flawless recall!" : "No questions were answered in this match."}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {missed.map((record, i) => (
                <article key={record.key} style={cardStyle}>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                    <span style={{ ...pillStyle, color: theme.accent }}>
                      {i + 1}. {record.topic}
                    </span>
                    <span style={{ ...pillStyle, fontFamily: MONO, color: C.muted }}>Blocked move: {record.moveLabel}</span>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.55, marginBottom: 12 }}>
                    <MathText text={record.question} />
                  </div>
                  <div style={{ padding: "10px 12px", borderRadius: 10, background: "#2a1016", border: "1px solid #7f2a38", marginBottom: 8, lineHeight: 1.5 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: C.red, marginBottom: 3 }}>YOUR PICK · {LETTERS[record.pickedIndex]}</div>
                    <MathText text={record.options[record.pickedIndex]} />
                  </div>
                  <div style={{ padding: "10px 12px", borderRadius: 10, background: "#0c261a", border: "1px solid #1f6b43", marginBottom: 12, lineHeight: 1.5 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: C.green, marginBottom: 3 }}>CORRECT ANSWER · {LETTERS[record.correctIndex]}</div>
                    <MathText text={record.options[record.correctIndex]} />
                  </div>
                  <button
                    type="button"
                    className="mc-btn"
                    disabled={!onAskAI}
                    onClick={() => askAI(record)}
                    style={{ ...ghostButtonStyle, color: C.blue, borderColor: "#1d4f6e", opacity: onAskAI ? 1 : 0.5 }}
                  >
                    ✦ Ask AI Why
                  </button>
                </article>
              ))}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
