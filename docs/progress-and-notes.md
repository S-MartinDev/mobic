# Progress, topics and revision notes

## The idea
Every scored thing a student does is a small **result** against a **topic**. From those results the Progress page works out strengths, suggests next steps, and links to the revision notes for that topic. Notes are the "fix it" step of: measure, diagnose, recommend, revise, re-measure.

## The topic map
`content/topics/<subject>.json` lists every topic (id, name, first year, aliases). Questions, key terms, step sequences, notes, Blitz questions and tutor tags all resolve to these ids (`lib/topics.ts`). Chemistry and Maths currently have only 3 topics each, because that is how their exam questions are tagged. Finer topics are a content job: add topics to the file, retag the questions, and everything else follows.

## Where results come from
| Source | Result recorded | Weight |
|---|---|---|
| Exam papers (when the score is saved) | each marked question: marks got out of marks available | 1.0 |
| Tutor-marked answers | the score and spec tag the tutor returns | 1.0 |
| Mark Scheme Match | points found out of points available | 1.0 |
| Order the Steps | steps in the right place | 0.7 |
| Daily Challenge, Blitz, Chess | right or wrong per question | 0.6 |
| Match, Gravity, Hangman | right or wrong per term | 0.4 |

Stored on this device only (`mobic.evidence.v1`, newest 6,000). Saving the same paper again replaces its results.

## How strengths are worked out (`lib/strengths.ts`)
- Recent results count more (half-life 21 days) and exam-style work counts more than quick games.
- A topic needs **5 results** before it gets a label: Needs work (under 50%), Getting there (50 to 74%), Strong (75% and over). Fewer shows "Early days".
- "Due a refresh": getting there or strong, but not practised for 14 days.
- The student's own rating (Shaky, OK, Confident) is shown next to the results, with a gentle note where they disagree.
- **Early grade estimate**: only from exam-style work (papers, tutor marking, Mark Scheme Match), at least 12 results across 3 topics. Shown as a range from the course's grade boundaries, with a note when those boundaries are estimates.

## Next steps (`lib/nextSteps.ts`)
Chosen by state and by what content exists for the topic: read the notes, learn the terms (Match), recall them (Hangman), learn what earns marks (Mark Scheme Match), put processes in order, practise questions, ask the tutor. Games started from a topic use that topic's content when there is enough of it, and return to the topic page.

## Revision notes
One Markdown file per topic: `content/notes/<subject>/<topic id>.md`. All are blank for now, so every topic shows "Notes for this topic are on the way". When a file has text it is shown on the topic page (maths and chemistry supported). Add `<!-- reviewed: Name, date -->` on the first line once a teacher has checked it; without that the page says "Draft: not yet checked by a teacher". `npm run validate` checks every topic has a notes file and no file is orphaned.
