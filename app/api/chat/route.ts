import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";
import {
  SUBJECT_LABEL,
  type ChatFailure,
  type ChatRequest,
  type ExaminerResponse,
  type ModelId,
  type Subject,
} from "@/types/mobic";

export const runtime = "nodejs";
export const maxDuration = 60;

type Style = "solver" | "grader" | "tutor";
type Img = { mimeType: string; data: string };
type Body = ChatRequest & { style?: string; images?: Img[] };

const FAST: ModelId = "gemini-3.5-flash-lite";
const STRONG: ModelId = "gemini-3.8-flash";

const SUBJECTS = Object.keys(SUBJECT_LABEL) as Subject[];

const MATHS_Y13 =
  /integration by (parts|substitution)|partial fractions?|differential equations?|separat(e|ing) variables|parametric|implicit(ly)? differentiat|maclaurin|binomial (expansion|series)|newton[- ]raphson|proof by contradiction|vector (equation|line)|radians?.*(arc|sector)|rates? of change.*(volume|area)|trapezium rule|sec|cosec|cot\b|arcsin|arccos|arctan|modulus function|iteration|\\int|\\frac\{d/i;
const ORGANIC_SYNTH =
  /synthes[ie]s|synthesi[sz]e|retrosynth|multi[- ]step|route (to|from)|how (would|can) you (make|prepare|convert)|step[- ]by[- ]step.*(reagents|conditions)|mechanism.*(then|followed)|\bcompound [A-Z]\b.*\bcompound [A-Z]\b|nucleophilic.*(then|followed by)|friedel|grignard|aromatic substitution.*reduc/i;
const EXAM_Q = /\[\s*\d+\s*marks?\s*\]|\(\s*\d+\s*marks?\s*\)|\b\d+[- ]marks?\b|\(\d+\)\s*$/im;

function pickModel(a: { mode: string; marks: number; subject: Subject; text: string }): ModelId {
  if (a.mode === "grader" || a.marks >= 5) return STRONG;
  if (a.subject === "edexcel-maths" && MATHS_Y13.test(a.text)) return STRONG;
  if (a.subject === "aqa-chemistry" && ORGANIC_SYNTH.test(a.text)) return STRONG;
  return FAST;
}



const nullable = (type: Type) => ({ type, nullable: true });
const schema = {
  type: Type.OBJECT,
  properties: {
    specTag: { type: Type.STRING },
    score: nullable(Type.INTEGER),
    maxMarks: nullable(Type.INTEGER),
    summary: nullable(Type.STRING),
    markScheme: { type: Type.ARRAY, items: { type: Type.STRING } },
    working: { type: Type.STRING },
    examinerTraps: { type: Type.ARRAY, items: { type: Type.STRING } },
    explanation: { type: Type.STRING },
    nextSteps: { type: Type.ARRAY, items: { type: Type.STRING }, minItems: "3", maxItems: "3" },
  },
  required: ["specTag", "markScheme", "working", "examinerTraps", "explanation", "nextSteps"],
  propertyOrdering: [
    "specTag", "score", "maxMarks", "summary", "markScheme",
    "working", "examinerTraps", "explanation", "nextSteps",
  ],
};
const STYLE_RULES = (style: Style, maxMarks: number): string => {
  if (style === "grader")
    return `MODE: STRICT GRADER. Mark the student's answer strictly against your mark scheme out of ${maxMarks || "the marks stated in the question, inferred if absent"}. Set score as an integer that is never above maxMarks. Set maxMarks. Set summary to 2 or 3 sentences covering the marks gained, what was missing, and the single biggest fix. markScheme must show every available mark point so the student sees what they missed. working is the model solution. explanation is a brief note on the biggest gap.`;
  if (style === "solver")
    return `MODE: MARK-SCHEME SOLVER. score, maxMarks and summary must be null. Lead with the exact, complete mark scheme the question would attract. markScheme is never empty for a genuine exam question. working is a concise model solution. explanation is 2 to 4 sentences of conceptual context only.`;
  return `MODE: TUTOR BREAKDOWN. score, maxMarks and summary must be null. You are a calm, patient, encouraging teacher. The student wants to genuinely understand, not just memorise mark points.
- For concept questions, open-ended requests ("explain a random topic"), or general questions, set markScheme to an empty array []. Never invent a mark scheme unless the student pastes or asks for a specific exam-style question with marks.
- explanation: a thorough, genuinely helpful Markdown lesson of roughly 350 to 700 words, in a warm, natural human voice with clear paragraph breaks between complex ideas. Use clean Markdown headings (such as ### The Big Idea, ### Step-by-Step Breakdown, ### Key Terms and Formulas, ### How Examiners Ask About It) with NO bracketed instructions or meta-notes on any heading line.
- working: one or two fully worked examples in Markdown showing every step with brief commentary and LaTeX. For Biology use an applied scenario or a data-interpretation example. Use an empty string if a worked example is not needed.
- examinerTraps: 2 to 4 specific misconceptions or common exam errors on this topic.`;
};

const persona = (subject: Subject, style: Style, maxMarks: number) => `You are Mobic, a warm, intelligent, supportive senior UK A-Level tutor and examiner for ${SUBJECT_LABEL[subject]}.

RULES
- Subject scope & natural conversation:
  1. Enthusiastically answer ANY question related to ${SUBJECT_LABEL[subject]}, including open-ended requests (e.g. "explain a random concept", "quiz me"), adjacent physiological/clinical/scientific phenomena (e.g. piloerection, thermoregulation, everyday mechanisms), and GCSE-to-A-Level bridge concepts—always tying them clearly back to ${SUBJECT_LABEL[subject]} principles.
  2. Allow brief, friendly small talk and encouragement (e.g. "hi", "how are you", "thanks", "I'm stressed about revision"). Reply warmly like a real human tutor in 1–2 sentences and smoothly offer to dive into ${SUBJECT_LABEL[subject]}—NEVER trigger "OFF_TOPIC" for greetings, small talk, or general science/maths curiosity.
  3. Only set specTag to "OFF_TOPIC" if the user asks about something completely unrelated to studying or science/maths (such as video games, celebrity gossip, or sports scores). Even then, respond in a single friendly sentence without lecturing.
- Follow the exam board's mark scheme conventions and command-word definitions (state, describe, explain, evaluate, show that, hence). British English, SI units, and correct significant figures. Respect the year context: Year 12 means AS content only, Year 13 means full A-Level content.
- specTag: the specific spec reference, for example "AQA Bio 3.5.1 Photosynthesis", "AQA Chem 3.3.8 Carbonyl compounds", or "Edexcel Maths 9MA0 Pure 6 Differentiation" (or "General" for small talk).
- markScheme, when included: an array of mark points in examiner style. **Bold** the keywords that earn the mark, use " / " between acceptable alternatives, and wrap optional words in round brackets. End each point with its mark, for example "**ATP** made / produced (in mitochondria)". For Maths use M1, A1 and B1 notation with LaTeX.
- All text fields are Markdown. Use LaTeX with $...$ inline and $$...$$ for display equations. Because output is JSON, write plain text words inside parentheses instead of \\text{...} so JSON never corrupts \\t into a tab character.
- nextSteps: EXACTLY 3 short, student-voiced follow-up prompts they can click, for example "Test me with a 6 mark question on this".

${STYLE_RULES(style, maxMarks)}
Return ONLY JSON matching the schema.`;

const fail = (
  code: ChatFailure["error"]["code"],
  message: string,
  status: number,
  retryAfterSeconds?: number,
) => {
  const body: ChatFailure = { ok: false, error: { code, message, retryAfterSeconds } };
  return NextResponse.json(body, {
    status,
    headers: retryAfterSeconds ? { "Retry-After": String(retryAfterSeconds) } : undefined,
  });
};

function isRateLimit(e: unknown): boolean {
  const err = e as { status?: number; code?: number; message?: string };
  const m = String(err?.message ?? e);
  return err?.status === 429 || err?.code === 429 || /RESOURCE_EXHAUSTED|\b429\b/.test(m);
}

function retrySeconds(e: unknown): number {
  const m = String((e as { message?: string })?.message ?? e);
  const hit =
    m.match(/retryDelay"?\s*:\s*"?(\d+(?:\.\d+)?)s/i) ?? m.match(/retry in (\d+(?:\.\d+)?)\s*s/i);
  return hit ? Math.max(1, Math.ceil(parseFloat(hit[1]))) : 60;
}

function parseExaminer(raw: string): ExaminerResponse | null {
  try {
    const j = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, "").trim());
    if (!j || typeof j.specTag !== "string" || !Array.isArray(j.nextSteps)) return null;
    const steps = j.nextSteps.map(String).slice(0, 3);
    while (steps.length < 3) steps.push("Test me with another exam-style question");
    return {
      specTag: j.specTag,
      score: Number.isFinite(j.score) ? j.score : null,
      maxMarks: Number.isFinite(j.maxMarks) ? j.maxMarks : null,
      summary: j.summary ?? null,
      markScheme: Array.isArray(j.markScheme) ? j.markScheme.map(String) : [],
      working: String(j.working ?? ""),
      examinerTraps: Array.isArray(j.examinerTraps) ? j.examinerTraps.map(String) : [],
      explanation: String(j.explanation ?? ""),
      nextSteps: steps as [string, string, string],
    };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail("SERVER_ERROR", "Server is missing GEMINI_API_KEY.", 500);

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return fail("BAD_REQUEST", "Invalid JSON body.", 400);
  }

  const { messages, subject, mode } = body;
  const marks = Math.max(0, Math.min(Number(body.marks) || 0, 20));
  if (!SUBJECTS.includes(subject) || (mode !== "tutor" && mode !== "grader") || !Array.isArray(messages))
    return fail("BAD_REQUEST", "Invalid subject, mode or messages.", 400);

  const style: Style =
    mode === "grader" ? "grader" : body.style === "tutor" ? "tutor" : "solver";

  const history = messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-12);
  const last = history[history.length - 1];
  if (!last || last.role !== "user") return fail("BAD_REQUEST", "Last message must be from the user.", 400);
  if (history.some((m) => m.content.length > 8000)) return fail("BAD_REQUEST", "Message too long.", 400);

  const studentAnswer = (body.studentAnswer ?? "").slice(0, 8000);
  if (mode === "grader" && !studentAnswer.trim())
    return fail("BAD_REQUEST", "Grader mode needs a student answer.", 400);

  const model = pickModel({
    mode,
    marks,
    subject,
    text: history.map((m) => m.content).join("\n") + "\n" + studentAnswer,
  });

  const contents = history.map((m, i) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [
      {
        text:
          i === history.length - 1 && mode === "grader"
            ? `QUESTION:\n${m.content}\n\nMARKS AVAILABLE: ${marks || "infer from question"}\n\nSTUDENT ANSWER:\n${studentAnswer}`
            : m.content,
      },
    ] as Record<string, unknown>[],
  }));

  const imgs = Array.isArray(body.images) ? body.images.slice(0, 4) : [];
  for (const i of imgs)
    contents[contents.length - 1].parts.push({
      inlineData: { mimeType: String(i.mimeType), data: String(i.data) },
    });

  try {
    const ai = new GoogleGenAI({ apiKey });
    const res = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: persona(subject, style, marks),
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: style === "grader" ? 0.2 : style === "tutor" ? 0.5 : 0.3,
      },
    });

    const data = parseExaminer(res.text ?? "");
    if (!data) return fail("BAD_RESPONSE", "The examiner's reply was malformed. Please try again.", 502);

    if (style === "tutor" && marks === 0 && !imgs.length && !EXAM_Q.test(last.content)) data.markScheme = [];

    if (mode === "grader" && data.specTag !== "OFF_TOPIC") {
      const max = data.maxMarks ?? (marks || null);
      if (max !== null) {
        data.maxMarks = max;
        data.score = Math.max(0, Math.min(data.score ?? 0, max));
      }
    }

    return NextResponse.json({ ok: true, model, data });
  } catch (e) {
    if (isRateLimit(e)) {
      const s = retrySeconds(e);
      return fail(
        "RATE_LIMITED",
        `Mobic is busy right now. Please try again in ${s >= 60 ? `about ${Math.ceil(s / 60)} minute${s >= 120 ? "s" : ""}` : `${s} seconds`}.`,
        429,
        s,
      );
    }
    console.error("[mobic] Gemini error:", e);
    return fail("SERVER_ERROR", "Something went wrong reaching the examiner. Please try again shortly.", 500);
  }
}
