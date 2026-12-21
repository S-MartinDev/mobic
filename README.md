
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

## Blitz rankings and friend chess

Run `npm install` and `npm run dev` to test locally. A single Node server stores game data in `mobic-games.db`, outside the public directory. For a multi-instance or serverless deployment, set both server-side environment variables and redeploy.

| Variable | Value |
| --- | --- |
| `TURSO_DATABASE_URL` | URL of a private persistent libSQL database, such as `libsql://your-db.turso.io` |
| `TURSO_AUTH_TOKEN` | Database token with read and write access, including initial table creation |

Use separate databases for production and previews. Never prefix the variables with `NEXT_PUBLIC_`. The first request creates the tables and indexes. Without shared storage Vercel retains device-only records and pass-and-play chess. A local file needs a persistent writable volume and regular backups.

* Blitz keeps local scores under the current Mobic name. Public participation is optional. Each browser gets a random player key on joining. The public board stores a hash of the key, nickname, best score and streak for that run. Identical nicknames from different browsers remain separate. Answers and elapsed times are checked during submission and discarded. The game trusts client timings and is intended for casual play.
* Ranked scores have no scheduled reset. Use **Leave leaderboard** before clearing browser storage to remove public entries. Clearing site data loses access to the player key. **Reset local bests** only clears this browser’s results.
* An online chess invitation grants the second seat to the first browser that joins. Only the two seat holders can read or play the match. Rooms expire after 24 hours without a move or other game action. Creating a room purges expired records. Position links in revision mode still share a snapshot.
* Run `npm test` for game and safety regression checks plus a Markdown and KaTeX render of the question bank. The game tests use an isolated in-memory database. Run `npm run build` for the content checks and production build.
