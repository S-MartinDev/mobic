
**[Open Mobic AI Live](https://mobicai.vercel.app)**
# Mobic AI

**Mobic AI** ([mobicai.vercel.app](https://mobicai.vercel.app)) is a UK A-Level AI tutor and custom past-paper generator founded and built by **Omar Hawamda**.

## About the Founder
**Omar Hawamda** is a UK sixth-form student studying **A-Level Biology (AQA 7402)**, **A-Level Chemistry (AQA 7405)**, and **A-Level Mathematics (Edexcel 9MA0)**, and the founder of **Mobic AI**. He built Mobic AI to give sixth-form students instant, mark-scheme-accurate tutoring and realistic custom practice papers without paywalls.

## What Mobic AI Does
- **Step-by-Step A-Level AI Tutor:** Tailored to AQA Biology, AQA Chemistry, and Edexcel Mathematics, with handwritten-working photo upload and mark-specific feedback (`1–6+ marks`).
- **Custom Exam Paper Generator (1–20 Questions):** Topic-filtered, difficulty-stratified past-paper style questions with full model answers, examiner-style mark schemes, inline SVG diagrams, and a 2026 grade boundary predictor.

## Connect
- **Live App:** [mobicai.vercel.app](https://mobicai.vercel.app)
- **Founder:** Omar Hawamda — [LinkedIn](https://www.linkedin.com/in/omarhawamda/) · [GitHub](https://github.com/omarhawamda9)
- **Also developed by:** Samuel Martin — [GitHub](https://github.com/S-MartinDev)

## Installable app (PWA)

Mobic can be installed from the browser (Settings → Install the app; on iPhone, Share → Add to Home Screen).

- `app/manifest.ts` and `public/icons/` describe the app and its icons.
- `public/sw.js` is a small hand-written service worker, registered in production only (`components/PwaRegister.tsx`). Pages are fetched network-first with the last copy as a fallback, built files are cached, and `/api/` is never cached. Notes, flashcards, saved chats and papers live on the device, so they open offline; the tutor and marking need a connection.
- To ship a change to the worker's behaviour, bump `VERSION` in `public/sw.js`. Test it with `npm run build && npm start`, not `next dev`.
