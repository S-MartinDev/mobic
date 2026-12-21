# Games

The Games page (sidebar: Practise > Games) asks which course the student is revising (the open course is already chosen), then lists the games. The list is `content/games.json`.

| Game | Content it uses | What it practises |
|---|---|---|
| Daily Challenge | `daily.json` | Five applied questions per day, drawn by subject and year. Each has 40 seconds plus configured extra time. Feedback pauses the clock. The deadline survives a reload. |
| Speed Blitz | `data/blitzbank.ts`, `data/blitzextra.ts` | Timed multiple choice with personal bests and optional public rankings |
| Match | glossary | Pair six terms with definitions; timed, +1 s per wrong pair, best time saved |
| Gravity | glossary | Definitions fall; type the term. 3 lives, 20 terms, pace setting, Pause, extra-time setting applied, forgiving spelling, missed terms listed at the end |
| Key Term Hangman | glossary | Guess the term from its definition, 8 terms, 6 lives, optional hint |
| Mark Scheme Match | `questions/<subject>.json` | Pick the statements that earn marks from an exam question; decoys come from other questions |
| Order the Steps | `sequences/<subject>.json` | Put a process or method in order with up/down buttons |
| Revision Chess | `data/blitzbank.ts` | Answer questions to unlock moves or play classic chess on one device or online |

Daily history and content game scores stay on the device in `mobic.games.v1`. Blitz has separate local records and a device leaderboard. Shared Blitz rankings and online chess use the [game database](../README.md#blitz-rankings-and-friend-chess).

## Accessibility notes

- Nothing needs a mouse or drag: Order uses buttons, Hangman accepts the keyboard, Gravity is typed.
- Gravity offers Relaxed/Normal/Fast, Pause and Extra time. With reduced motion on, definitions move in one-second steps and show a countdown number.
- Match and Blitz share the subject scenes. Reduced motion freezes the scenery and high contrast hides it.

## Adding a game

1. Add a record to `content/games.json` (`kind: "content"`).
2. Write the component taking `GameProps` (see `components/games/GameHost.tsx`), wrap it in `GameShell`, add one line to `GAME_COMPONENTS`, and add its id to `ContentGameId` in `lib/games.ts`.
3. If it needs new content, add a folder under `content/`, a loader in `lib/gameContent.ts`, and a check in `scripts/validate-content.mjs`.

## Content status

All glossary terms and step sequences are DRAFT for review by a subject teacher. Definitions were written for this app from the specifications.
