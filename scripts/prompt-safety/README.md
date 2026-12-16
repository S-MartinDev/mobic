# Prompt-safety checks

Tests what the AI routes (`/api/chat`, `/api/mark`) send to the model, with no real API key. A local stand-in for Gemini
records every request.

Run from the project root, each in its own terminal:

```
node scripts/prompt-safety/fake-gemini.js
GEMINI_API_KEY=test GOOGLE_GEMINI_BASE_URL=http://localhost:4010 NO_PROXY=localhost,127.0.0.1 npx next dev -p 3111
node --experimental-strip-types --no-warnings scripts/prompt-safety/checks.mjs
node scripts/prompt-safety/rate-limits.mjs        # restart the dev server first: the limiter is in memory
node scripts/prompt-safety/false-positives.mjs    # offline: runs the off-spec detectors over the app's own content
```

`checks.mjs` covers: every subject's persona and firewall, how each caller names its subject, off-spec detector hits and
misses, malformed requests, injection through the name and detector fields, images, `/api/mark` limits and framing, and
that the longest real app prompt fits the length cap. It cannot show how the real model behaves under injection.
