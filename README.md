# Full Stack Engineer Technical Assessment

Build a reliable night-shift handover service from structured events and free-text hotel logs.
Include a simple browser view to select a morning and inspect the evidence behind each item.

Start with [BRIEF.md](BRIEF.md). Allow about two hours of focused work.

## Current qualification and handoff

Latest Q02 verdict: **FAIL**. Fresh typecheck, lint, build and all 85 regression tests passed, but unseen variants still produced two unsafe repair closures and inappropriate urgency for negated/historical hazards. These findings remain unresolved. Active-runtime and deployed-revision parity were not established. This is a bounded assessment implementation, not a claim of general semantic correctness or production acceptance.

See [DECISIONS.md](DECISIONS.md), the [Q02 acceptance matrix and reproductions](docs/VOUCH-HANDOVER-Q02-FINAL-UAT-DEBRIEF.md), and the [Phase 2 conversation record](docs/AI-CONVERSATION-EXECUTION-PHASE-02.md). Commander has ended development and owns assessment submission.

The sample inputs are:

- [data/events.json](data/events.json) — structured front-desk events.
- [data/night-logs.md](data/night-logs.md) — the relief staff's free-text night log.

Send the deliverables listed in the brief to **hr@vouch-technologies.com**.
If you received an invitation, follow any additional instructions in that email.

## Run the service

The deployed browser is https://vouch-night-handover-joshua.onrender.com and the API is `POST https://vouch-night-handover-joshua.onrender.com/handover`. Free-instance cold starts can require waiting and retrying.

Use Node.js 24. The app has no runtime API credentials or database requirements.

```sh
npm ci
npm run build
npm start
```

Open http://localhost:3000. Load the sample, choose a morning, and generate. Input can be replaced in the expandable editor. Each item exposes its original evidence. Dates and relative wording retain their original source context. The API accepts the same complete request on every call.

```sh
node scripts/sample-request.mjs 2026-05-30 > request.json
curl --fail-with-body -X POST http://localhost:3000/handover -H "Content-Type: application/json" --data-binary @request.json
```

On Windows PowerShell, use `curl.exe`. Run `npm run dev` to build and restart when generated server files change. Rebuild TypeScript after edits.

## Verify

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx vitest run tests/handover.test.ts tests/api.test.ts
```

Tests exercise the compiled application through Vitest's native module runner. Build before running a targeted test directly. This avoids Vite's module-import failure on the existing Windows path containing `#`. Local HTTP integration tests need loopback access. The dependency-free lint checks explicit TypeScript `any` and assertions, unsafe browser rendering APIs, and browser JavaScript syntax. It is deliberately scoped, and typecheck supplies the compiler checks.

## Deploy

`render.yaml` describes one free Node web service. Build with `npm ci && npm run build`, start with `npm start`, and use `/health` for readiness. The server respects `PORT` and binds to `0.0.0.0`. Build tooling must be installed during the build. No persistent disk is used. Deployment triggers depend on the service's Git integration, linked branch and Auto-Deploy setting; pushing or merging to the linked branch can trigger deployment. Q02 did not verify the live revision. Historical live verification and remaining limitations are recorded in DECISIONS.md.

Generate a request from the provided assessment fixtures, then call the deployed API with a cold-start allowance.

```sh
node scripts/sample-request.mjs 2026-05-30 > request.json
curl --fail-with-body --max-time 90 -X POST https://vouch-night-handover-joshua.onrender.com/handover -H "Content-Type: application/json" --data-binary @request.json
```

Semantic rules cover selected English and Chinese operational patterns. Unknown content remains quoted and flagged for human review. Review flags require operator attention, and incomplete interpretation must never be read as an all-clear. See DECISIONS.md for qualification scope and the conditional model decision.
