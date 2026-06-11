# next-stage-ai

Job-search copilot for tech job seekers: track applications, tailor resumes with AI, and follow learning paths.

## Stack
Vite + React 19 + TypeScript · TanStack Router/Query/Table/Form · shadcn/ui + Tailwind v4 · Firebase (Auth, Firestore, Functions) · Genkit + Gemini (Phase 2+)

## Local development

```bash
npm install
npm run emulators   # Firebase Auth + Firestore emulators (needs Java: brew install openjdk@21)
npm run dev         # Vite dev server → http://localhost:5173
```

In dev the app talks to local emulators by default — no real Firebase project needed. Sign-in uses the Auth emulator's fake Google account picker.

If `java` is not on your PATH:
```bash
PATH="/opt/homebrew/opt/openjdk@21/bin:$PATH" npm run emulators
```

## Connecting a real Firebase project
1. Copy `.env.example` → `.env.local` and fill in the web app config from Firebase Console.
2. Set `VITE_USE_EMULATORS=false` to hit production services from dev.
3. Update `.firebaserc` with your project ID.

## Project structure
```
src/
  routes/          TanStack Router file routes (thin shells, auth guard in _authed.tsx)
  features/        jobs/ auth/ profile/ dashboard/ — components, hooks, api per feature
  components/ui/   shadcn components
  components/layout/  AppShell, ThemeProvider
  lib/             firebase.ts (emulator-gated init), queryClient.ts
functions/         Cloud Functions + Genkit flows (Phase 2)
firebase/          firestore.rules, indexes
```

Realtime data uses the onSnapshot → Query-cache bridge (`staleTime: Infinity`); routes import features, never the reverse.

## AI agents
Genkit flows in `functions/src/flows/`, exposed as callable Functions (`onCallGenkit`, auth-required, streaming). The Gemini key lives in `functions/.env` locally (never in client code); for deploy: `firebase functions:secrets:set GEMINI_API_KEY`.

- Models: `gemini-3.5-flash` primary with automatic fallback to `gemini-2.5-flash` on capacity errors (`generateResilient` in `functions/src/genkit.ts`); guide agent runs on `gemini-3.1-flash-lite`
- **resumeFlow** modes: `parse` (upload → structured JSON), `build` (conversational), `tailor` (per-JD rewrite), `gap` (skills gap analysis)
- **learningFlow**: tracked job's JD or free-form role → milestone roadmap (real resources, hour estimates), personalized against the base resume; progress persists in Firestore
- **guideFlow**: app-aware helper (knows the feature map, current route, and the user's data counts) — floating panel on every page
- **Self-evaluation loop:** a critic model scores every tailored resume (truthfulness 40%, JD coverage 30%, impact 20%, ordering 10%) and lists fabricated claims; the flow auto-revises up to twice until the score clears 75 AND no fabrications remain. Match score is surfaced in the UI.
- Smoke test: `cd functions && node test-flow.js` (needs Firestore emulator running)

## Testing (agents-loop)
Everything runs headless so a coding agent can verify the app end-to-end:

```bash
npm run test:e2e:full   # self-contained: boots emulators, seeds demo data, runs Playwright
npm run test:e2e        # against already-running emulators + dev server
RUN_AGENT_TESTS=1 npm run test:e2e   # also runs live-Gemini tests (guide answer, tailor match score)
npm run seed            # (re)seed demo user demo@next-stage.ai with 5 jobs + base resume
```

Tests authenticate via `window.__signInForTests`, a hook that exists only when the app is connected to local emulators. LLM-calling tests are skipped unless `RUN_AGENT_TESTS=1` (cost/latency).

## Roadmap
- **Phase 1 (done):** auth, job tracker (kanban + table), dashboard, settings, onboarding
- **Phase 2 (done):** Resume Studio — resumeFlow (parse/build/tailor/gap) with self-eval critic, PDF export
- **Phase 3 (done):** Learning Paths (milestone roadmaps with progress) + global Guide agent panel
- **Phase 4 (done):** dashboard funnel + AI next-move card, error screens, responsive sidebar, emulator seed data, Playwright smoke suite

## Deploying (when ready)
1. Create a real Firebase project (Blaze), update `.firebaserc`, fill `.env.local`
2. `npx firebase functions:secrets:set GEMINI_API_KEY`
3. `npx firebase deploy` (add Firebase Hosting via `firebase init hosting` → `dist/`)
