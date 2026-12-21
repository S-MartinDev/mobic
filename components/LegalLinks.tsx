"use client";

import { useEffect, useId, useRef, useState } from "react";

const notices = [
  {
    label: "Privacy",
    title: "Privacy Policy",
    sections: [
      ["Who runs Mobic AI?", "Omar Hawamda runs Mobic AI and is responsible for how the app uses personal information. You can skip the name question or use a nickname."],
      ["On your device", "Your browser remembers your name, courses, preferences, chat text, flashcards and revision results so you can pick up where you left off. Anyone using the same browser profile may see them. Chat history excludes the attached photos, but replies may repeat details from them."],
      ["When you use AI", "Mobic sends your request through its server to Google Gemini to generate feedback. This may include the last ten chat messages, attached images, subject, year, questions, your answers, marking criteria and a model answer. Cover names, school details and candidate numbers before uploading. Keep private information about yourself and others out of prompts."],
      ["Hosting and security", "Vercel hosts the app and receives technical information such as your IP address and request details. Mobic uses temporary IP-based counters to limit abuse, with limits measured over a minute and a day. Hosting logs and AI requests may be processed outside the UK. Provider retention and use for service improvement depend on the service plan and settings."],
      ["Why we use data", "We rely on legitimate interests in providing the revision features you choose, keeping the service secure and preventing misuse. You can object to this processing. You can use offline study materials without sending a question to the tutor."],
      ["Your choices and rights", "Saved browser data can remain until you delete it, the app replaces older records or your browser clears it. Delete individual chats in History or clear site data to remove local records. This does not erase requests already sent to providers."],
      ["Get help", "Email us to ask for access, correction, deletion, restriction or a copy of your data, or to object. Some rights depend on the circumstances. You can also complain to the UK Information Commissioner’s Office at ico.org.uk."],
    ],
  },
  {
    label: "Terms",
    title: "Terms of Service",
    sections: [
      ["Using Mobic AI", "Mobic is a study aid for A-Level learners. Use it for learning and practice. If you are under 18 and unsure about these terms, ask a parent, carer or teacher to go through them with you."],
      ["Academic integrity", "Follow your school’s and exam board’s rules on AI. Do not use Mobic during assessments where help is prohibited, submit generated work as your own or share confidential exam material."],
      ["Your content", "You keep your rights to your work. Only submit content you have permission to share. By asking for feedback, you allow Mobic to process that material and send it to its AI provider to answer your request."],
      ["Fair use", "Do not bypass usage limits, disrupt the service or try to access anyone else’s data. We may limit access to protect the service. Features can change or become unavailable. Save separate copies of important work."],
      ["Your legal rights", "Nothing in these terms excludes liability that cannot legally be excluded or limits your statutory consumer rights."],
    ],
  },
  {
    label: "Disclaimer",
    title: "Educational Disclaimer",
    sections: [
      ["Check your answers", "AI can misunderstand handwriting, make calculation errors or include material outside your course. Check important answers against your current specification, official mark schemes and teacher guidance."],
      ["Marks and grades", "Practice papers, suggested marks, grade boundaries and progress estimates are revision guides. They cannot predict or guarantee your exam result. Your school or exam board decides official marks."],
      ["Independent resource", "Mobic AI is independent of AQA, Pearson Edexcel, OCR and Ofqual. Their names identify courses and qualifications. They have not approved or endorsed Mobic AI."],
      ["Practical safety", "Use practical guides for revision. Only carry out experiments under appropriate supervision and follow your school’s safety instructions."],
    ],
  },
  {
    label: "Cookies",
    title: "Cookies and Device Storage",
    sections: [
      ["What the app stores", "Mobic uses browser storage to remember your settings, courses and study history. Its offline cache saves site files so parts of the app can work without a connection. The offline cache skips AI requests. The app does not set advertising or analytics cookies."],
      ["Other services", "Hosting and security services may use their own cookies. Practical videos use YouTube’s privacy-enhanced player. Loading or playing a video can share technical data with Google and may store information on your device."],
      ["How to clear it", "Open your browser’s site settings, find Mobic AI and clear its cookies and site data. This can permanently remove your saved chats, decks, progress and offline files on this device. Blocking storage may prevent the app from remembering your choices."],
    ],
  },
];

type NoticeData = typeof notices[number];

/** One notice in a modal dialog. It opens when `open` becomes true and reports when it is closed. */
function NoticeDialog({ notice, open, onClose }: { notice: NoticeData; open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={dialog} aria-labelledby={id} onKeyDown={e => e.stopPropagation()} onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      className="m-auto w-[min(36rem,92vw)] overflow-hidden rounded-2xl border border-[color:var(--m-border)] bg-[color:var(--m-sidebar)] p-0 text-left text-[color:var(--m-text)] shadow-2xl backdrop:bg-black/60">
      <div className="flex max-h-[80dvh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--m-divider)] px-5 py-3">
          <h2 id={id} className="text-lg font-bold">{notice.title}</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-10 px-2 text-sm font-semibold text-[color:var(--m-accent-text)]">Close</button>
        </div>
        <div tabIndex={0} className="space-y-5 overflow-y-auto overscroll-contain p-5 text-sm leading-relaxed">
          {notice.sections.map(([heading, body]) => (
            <section key={heading}>
              <h3 className="mb-1 font-bold">{heading}</h3>
              <p>{body}</p>
            </section>
          ))}
          <p>Contact <a className="break-all underline" href="mailto:omarhawamda009@gmail.com">omarhawamda009@gmail.com</a></p>
        </div>
      </div>
    </dialog>
  );
}

const linkClass = "min-h-8 text-xs text-[color:var(--m-muted)] underline-offset-4 hover:underline focus-visible:underline";

/**
 * The four notices. Normally four small links in a row. With `compact` (the narrow icon rail) they become a single "Legal"
 * button that opens a short list, so four words do not have to be squeezed into the rail.
 */
export default function LegalLinks({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const menuId = useId();
  return (
    <>
      {compact ? (
        <>
          {/* Styled exactly like the other rail buttons: the same icon tile, no visible label */}
          <button type="button" aria-haspopup="dialog" title="Legal" onClick={() => menu.current?.showModal()} className="flex w-full cursor-pointer items-center justify-center rounded-xl py-2 font-medium text-[color:var(--m-muted)] transition hover:bg-primary/10 hover:text-[color:var(--m-text)]">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[color:var(--m-box)] text-[color:var(--m-accent-text)]">
              <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M12 3l7 3v5.5c0 4.3-2.9 7.7-7 9.5-4.1-1.8-7-5.2-7-9.5V6z" /><path d="M9.5 12l2 2 3.5-4" /></svg>
            </span>
            <span className="sr-only">Legal</span>
          </button>
          <dialog ref={menu} aria-labelledby={menuId} onKeyDown={e => e.stopPropagation()}
            onClick={e => { if (e.target === e.currentTarget) menu.current?.close(); }}
            className="m-auto w-[min(20rem,92vw)] overflow-hidden rounded-2xl border border-[color:var(--m-border)] bg-[color:var(--m-sidebar)] p-0 text-left text-[color:var(--m-text)] shadow-2xl backdrop:bg-black/60">
            <div className="flex items-center justify-between gap-3 border-b border-[color:var(--m-divider)] px-5 py-3">
              <h2 id={menuId} className="text-lg font-bold">Legal</h2>
              <button type="button" onClick={() => menu.current?.close()} className="min-h-10 px-2 text-sm font-semibold text-[color:var(--m-accent-text)]">Close</button>
            </div>
            <ul className="p-2">
              {notices.map(n => (
                <li key={n.label}>
                  <button type="button" onClick={() => { menu.current?.close(); setOpen(n.label); }} className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold hover:bg-[color:var(--m-track)]">{n.title}</button>
                </li>
              ))}
            </ul>
          </dialog>
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3">
          {notices.map(n => (
            <button key={n.label} type="button" aria-haspopup="dialog" onClick={() => setOpen(n.label)} className={linkClass}>{n.label}</button>
          ))}
        </div>
      )}
      {notices.map(n => <NoticeDialog key={n.label} notice={n} open={open === n.label} onClose={() => setOpen(cur => (cur === n.label ? null : cur))} />)}
    </>
  );
}
