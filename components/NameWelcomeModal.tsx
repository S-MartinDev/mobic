"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

export interface NameWelcomeModalProps {
  onSave: (name: string) => void;
}

type Stage = "welcome" | "name" | "features";

interface Feature {
  title: string;
  description: string;
  iconClass: string;
  dotClass: string;
  icon: ReactNode;
}

const STORAGE_KEY = "mobic_student_name";
const MAX_NAME_LENGTH = 24;
const FADE_MS = 180;

const FEATURES: Feature[] = [
  {
    title: "AI Examiner & Mark-Scheme Feedback",
    description:
      "Paste any question or upload a photo of handwritten working for instant AQA/Edexcel marking and examiner trap alerts.",
    iconClass: "border-sky-400/30 bg-sky-400/10 text-[#38BDF8]",
    dotClass: "bg-[#38BDF8]",
    icon: (
      <>
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
      </>
    ),
  },
  {
    title: "Custom Exam Papers & Grade Predictor",
    description:
      "Generate 1–20 question topic papers across Biology, Chemistry, and Maths with mark schemes and live A*–U averages.",
    iconClass: "border-emerald-400/30 bg-emerald-400/10 text-emerald-400",
    dotClass: "bg-emerald-400",
    icon: (
      <>
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <path d="M14 2v6h6M8 18v-3M12 18v-6M16 18v-4" />
      </>
    ),
  },
  {
    title: "Speed Blitz Arcade",
    description:
      "High-speed 60s Sprint & 3-Lives Sudden Death recall across Biology, Chemistry, and Maths with 1-click AI explanations on missed questions.",
    iconClass: "border-amber-400/30 bg-amber-400/10 text-amber-400",
    dotClass: "bg-amber-400",
    icon: <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  },
];

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1017]";

const PRIMARY_BUTTON = `rounded-lg bg-[#38BDF8] px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#38BDF8] ${FOCUS_RING}`;

const GHOST_BUTTON = `rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:text-slate-100 ${FOCUS_RING}`;

const cleanName = (value: string): string =>
  value.trim().replace(/\s+/g, " ").slice(0, MAX_NAME_LENGTH).trim();

const storeName = (value: string): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage can be unavailable (e.g. blocked site data); onboarding still works.
  }
};

export default function NameWelcomeModal({ onSave }: NameWelcomeModalProps) {
  const [stage, setStage] = useState<Stage>("welcome");
  const [slide, setSlide] = useState(0);
  const [name, setName] = useState("");
  const [isVisible, setIsVisible] = useState(true);

  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cleanedName = cleanName(name);
  const feature = FEATURES[slide];
  const isLastSlide = slide === FEATURES.length - 1;

  const fadeTo = (update: () => void) => {
    if (timerRef.current) return;
    setIsVisible(false);
    timerRef.current = setTimeout(() => {
      update();
      setIsVisible(true);
      timerRef.current = null;
    }, FADE_MS);
  };

  const saveAndClose = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    storeName(cleanedName);
    onSave(cleanedName);
  };

  const handleNameSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cleanedName || timerRef.current) return;
    storeName(cleanedName);
    fadeTo(() => {
      setName(cleanedName);
      setStage("features");
    });
  };

  const handleSkip = () => {
    fadeTo(() => {
      setName("");
      setStage("features");
    });
  };

  const goToSlide = (index: number) => {
    if (index === slide) return;
    fadeTo(() => setSlide(index));
  };

  const handleBack = () => {
    if (slide > 0) {
      goToSlide(slide - 1);
    } else {
      fadeTo(() => setStage("name"));
    }
  };

  // Escape closes the modal; Tab keeps focus inside it.
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      saveAndClose();
      return;
    }

    if (event.key !== "Tab" || !dialogRef.current) return;

    const focusable = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        "button:not([disabled]), input:not([disabled])"
      )
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  // Clear any pending transition on unmount.
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  // Lock background scrolling while the modal is open.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Move focus to the right place whenever the stage or slide changes.
  useEffect(() => {
    if (stage === "name") {
      inputRef.current?.focus({ preventScroll: true });
    } else {
      dialogRef.current?.focus({ preventScroll: true });
    }
  }, [stage, slide]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobic-onboarding-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="relative flex aspect-square w-full max-w-[420px] flex-col justify-between rounded-2xl border border-slate-800 bg-[#0D1017] p-7 shadow-2xl focus:outline-none"
      >
        <button
          type="button"
          onClick={saveAndClose}
          aria-label="Close"
          className={`absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-sm text-slate-500 transition-colors hover:bg-slate-800/60 hover:text-slate-100 ${FOCUS_RING}`}
        >
          ✕
        </button>

        <div
          className={`flex min-h-0 flex-1 flex-col transition-all duration-200 ease-out motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          {stage === "welcome" && (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Mobic <span className="text-[#38BDF8]">AI</span>
              </p>

              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <div className="my-auto py-3 text-center">
                  <div className="mb-5 flex justify-center gap-2" aria-hidden="true">
                    <span className="h-1.5 w-8 rounded-full bg-emerald-400" />
                    <span className="h-1.5 w-8 rounded-full bg-[#38BDF8]" />
                    <span className="h-1.5 w-8 rounded-full bg-amber-400" />
                  </div>
                  <h2
                    id="mobic-onboarding-title"
                    className="text-2xl font-semibold leading-tight tracking-tight text-slate-50 sm:text-[28px]"
                  >
                    Welcome to Mobic, let&apos;s get you started.
                  </h2>
                  <p className="mt-3 text-[13px] text-slate-400">
                    A-Level Biology, Chemistry &amp; Mathematics revision.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => fadeTo(() => setStage("name"))}
                className={`w-full ${PRIMARY_BUTTON}`}
              >
                Let&apos;s Go →
              </button>
            </>
          )}

          {stage === "name" && (
            <form onSubmit={handleNameSubmit} className="flex min-h-0 flex-1 flex-col">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                About you
              </p>

              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-1">
                <div className="my-auto py-3">
                  <h2
                    id="mobic-onboarding-title"
                    className="text-2xl font-semibold tracking-tight text-slate-50"
                  >
                    <label htmlFor="mobic-first-name">What is your name?</label>
                  </h2>
                  <p className="mt-2 text-sm text-slate-400">
                    Just your first name is perfect.
                  </p>
                  <input
                    ref={inputRef}
                    id="mobic-first-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={MAX_NAME_LENGTH}
                    autoComplete="given-name"
                    autoCapitalize="words"
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="First name"
                    className="mt-5 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3 text-base text-slate-100 placeholder:text-slate-600 transition-colors focus:border-[#38BDF8] focus:outline-none focus:ring-1 focus:ring-[#38BDF8]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button type="button" onClick={handleSkip} className={GHOST_BUTTON}>
                  Skip
                </button>
                <button type="submit" disabled={!cleanedName} className={PRIMARY_BUTTON}>
                  Continue →
                </button>
              </div>
            </form>
          )}

          {stage === "features" && (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Feature {slide + 1} of {FEATURES.length}
              </p>

              <div
                className="flex min-h-0 flex-1 flex-col overflow-y-auto"
                aria-live="polite"
              >
                <div className="my-auto py-2 text-center">
                  {slide === 0 && (
                    <p className="mb-2 break-words text-sm font-medium text-[#38BDF8]">
                      {cleanedName
                        ? `Nice to meet you, ${cleanedName}!`
                        : "Nice to meet you!"}
                    </p>
                  )}
                  <div
                    className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl border ${feature.iconClass}`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      {feature.icon}
                    </svg>
                  </div>
                  <h2
                    id="mobic-onboarding-title"
                    className="mt-3 text-lg font-semibold leading-snug tracking-tight text-slate-50"
                  >
                    {feature.title}
                  </h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                    {feature.description}
                  </p>
                </div>
              </div>

              <div className="mb-2 flex justify-center">
                {FEATURES.map((item, index) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => goToSlide(index)}
                    aria-label={`Go to feature ${index + 1}: ${item.title}`}
                    aria-current={index === slide ? "step" : undefined}
                    className={`group flex h-6 items-center rounded-full px-1 ${FOCUS_RING}`}
                  >
                    <span
                      className={`block h-2 rounded-full transition-all duration-200 ${
                        index === slide
                          ? `w-6 ${item.dotClass}`
                          : "w-2 bg-slate-700 group-hover:bg-slate-500"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <button type="button" onClick={handleBack} className={GHOST_BUTTON}>
                  ← Back
                </button>
                {isLastSlide ? (
                  <button
                    key="start"
                    type="button"
                    onClick={saveAndClose}
                    className={`rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-300 ${FOCUS_RING}`}
                  >
                    Start Revising ✓
                  </button>
                ) : (
                  <button
                    key="next"
                    type="button"
                    onClick={() => goToSlide(slide + 1)}
                    className={PRIMARY_BUTTON}
                  >
                    Next Feature →
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
