export type Subject =
  | "aqa-biology"
  | "aqa-chemistry"
  | "edexcel-maths"
  | "aqa-physics"
  | "edexcel-further-maths"
  | "ocr-computer-science"
  | "edexcel-economics";
export type Mode = "tutor" | "grader";
export type Role = "user" | "assistant";
export type ModelId = "gemini-3.5-flash-lite" | "gemini-3.8-flash";

export const SUBJECT_LABEL: Record<Subject, string> = {
  "aqa-biology": "AQA A-Level Biology (7402)",
  "aqa-chemistry": "AQA A-Level Chemistry (7405)",
  "edexcel-maths": "Edexcel A-Level Mathematics (9MA0)",
  "aqa-physics": "AQA A-Level Physics (7408)",
  "edexcel-further-maths": "Edexcel A-Level Further Mathematics (9FM0)",
  "ocr-computer-science": "OCR A-Level Computer Science (H446)",
  "edexcel-economics": "Edexcel A-Level Economics A (9EC0)",
};

export interface ExaminerResponse {
  specTag: string;
  score: number | null;
  maxMarks: number | null;
  summary: string | null;
  markScheme: string[];
  working: string;
  examinerTraps: string[];
  explanation: string;
  nextSteps: [string, string, string];
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  data?: ExaminerResponse;
  model?: ModelId;
  createdAt: number;
}

export interface ChatRequest {
  messages: Pick<ChatMessage, "role" | "content">[];
  subject: Subject;
  mode: Mode;
  marks?: number;
  studentAnswer?: string;
}

export interface ChatSuccess {
  ok: true;
  model: ModelId;
  data: ExaminerResponse;
}

export interface ChatFailure {
  ok: false;
  error: {
    code: "RATE_LIMITED" | "BAD_REQUEST" | "BAD_RESPONSE" | "SERVER_ERROR";
    message: string;
    retryAfterSeconds?: number;
  };
}

export type ChatResult = ChatSuccess | ChatFailure;

export interface GradedEntry {
  id: string;
  timestamp: number;
  subject: Subject;
  question: string;
  studentAnswer: string;
  score: number;
  maxMarks: number;
  summary: string;
  specTag: string;
  model: ModelId;
}

export type GradedHistory = GradedEntry[];
