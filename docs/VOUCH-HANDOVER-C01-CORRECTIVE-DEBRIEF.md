# VOUCH-HANDOVER-C01 corrective qualification

**PASS for the bounded F01–F05 corrective scope and checked preservation gates.** Commander retains final acceptance/release authority. Local qualification does not verify deployed behavior or arbitrary natural-language correctness.

Executor: Hector applying the repository-local Eva-san change-verification workflow. No delegated agent was used. The same executor corrected and verified the code; this is not an independent human or agent audit.

Baseline: `316b0ec2fe65b0d128be19c47a12baae587aefdf`. Start: **2026-12-30 08:13:53.734 UTC**. Completion is recorded separately in DECISIONS.md. The first GO specified five minutes; Commander subsequently authorized continued GO after five minutes. The original 40-minute target was retained. No Git reset was performed.

## Baseline and setup

Read BRIEF.md, docs/prd-handover.md, both datasets, the corrective handoff, Q01 debrief, DECISIONS.md and Eva-san's skill. HEAD matched. Existing documentation modifications, untracked phase records and skills were preserved. The root PRD path was absent; the actual docs/ path was read. No service initially listened on port 3000.

Initial typecheck/test build could not start TypeScript because dependencies were missing. Initial lint passed. Sandbox npm ci failed with “Exit handler never called”; an early npx attempt failed DNS for registry.npmjs.org. Authorized `npm ci --no-audit --no-fund` exited 0, restoring 117 locked packages. No package/lockfile changed.

After setup, typecheck, lint and build passed. Baseline `npx vitest run tests/handover.test.ts tests/api.test.ts` ran 47 tests: 41 engine checks passed; six HTTP checks were blocked by loopback EACCES. These were environmental blocks, not confirmed regressions. Baseline `npx vitest run tests/corrective.test.ts` ran 24 cases: **18 failed, six passed**, reproducing all five Q01 findings before source edits.

## Corrections and qualification

| Finding | General correction | Evidence |
| --- | --- | --- |
| F01 | Negated contractions, intervening been/yet/fully wording and outstanding work prevent closure. | Original isn't-fixed case, curly apostrophe, has-not-been, outstanding and unconfirmed variants stay active. Affirmative fixed/resolved remains newly resolved. |
| F02 | Leading clocks inherit dated shift/hotel offset and are filtered before interpretation. Clock digits cannot be rooms. Invalid clocks are uncertain and cannot close. Adjacent timed lines are segmented. | Original 08:15 excluded; exact 07:00 included; seconds, one-digit hours, AM/PM, 23:45, late and invalid forms, and undated clocks checked. |
| F03 | A new explicit English room subject after a sentence/semicolon boundary starts a separate verbatim excerpt. Residual multiple explicit rooms clear the derived room, prevent closure and flag review. | Original rooms 603/604, reversed categories, unseen rooms and semicolon variants separate correctly. Ambiguous multi-room sentence retained with null room and warning. |
| F04 | Explicit urgency plus smoke/spark/fire cues survive unsupported category interpretation. | Original smoke/urgent case and unseen immediate-assistance/sparks cases are Act first and review flagged. Ordinary unfamiliar requests remain pending. |
| F05 | Bounded recording/cover/history scaffolding becomes non_operational coverage with exact source retained. Entities, recognized incidents, urgency, instructions and fault cues prevent suppression. | Both supplied mornings lose two false follow-ups. Unseen metadata retains provenance. Greetings containing known incidents or an unfamiliar jammed-lift incident remain operational evidence. |

Application edits are restricted to src/semantics.ts, src/prose.ts and the prose uncertainty input in src/handover.ts. No redesign, dependency/UI change, runtime model, database or dataset edit.

## Commands and results

| Command | Result |
| --- | --- |
| `npm run typecheck` | PASS, exit 0; strict application TypeScript. |
| `npm run lint` | PASS, exit 0; existing scoped any/assertion, browser DOM safety and JavaScript syntax checks. Not a general semantic linter. |
| `npm run build` | PASS, exit 0. |
| `npx vitest run tests/corrective.test.ts tests/handover.test.ts` | PASS, 79 tests in two files after final application edits. |
| `npm test` with authorized loopback access | PASS, exit 0; **85 tests in three files**: existing 47 plus 38 corrective tests. Includes malformed HTTP input and safe injected generation failure HTTP 500. |
| `node .qualification/c01-http-check.mjs` with loopback access | PASS, exit 0; actual POSTs to localhost:3000 for both mornings, correlation headers, full engine equality, exact sources, exclusions and repeatability. Supplemental script/output remains ignored local material. |
| `git diff --exit-code 316b0ec2fe65b0d128be19c47a12baae587aefdf -- data/events.json data/night-logs.md package.json package-lock.json public` | PASS, exit 0: datasets, dependencies and UI assets unchanged. |
| `git diff --check` | PASS, exit 0. Existing line-ending warnings do not represent failed checks. |

Vitest warns about # in the Windows path, but its existing native runner collected and executed the full suite successfully. No relocation was required.

## Fresh browser and HTTP evidence

All browser/API destinations were localhost. Browser controls drove requests; read-only DOM inspection checked results/loading/safety. No guest-related fixture was sent publicly.

| Check | Result |
| --- | --- |
| May 29 supplied morning | PASS: 13 items, priorities 5 act / 7 pending / 1 fyi, 12 warnings, nine later records excluded. Three-source newly resolved leak inspected with original prose header. Part arrival/scheduled repair absent. |
| May 30 supplied morning | PASS: 18 items, priorities 7 act / 7 pending / 4 fyi, 17 warnings. Open maintenance, separate deposit/booking, Chinese collection/dispute linkage, scanner/backlog separation, occupancy/Wi-Fi uncertainty, relative timing, waiver, charge prerequisites and untrusted instructions preserved. Earlier resolved leak suppressed. |
| Q01 F01–F04 combined replay | PASS: four cards; room 601 active, room 602 late evidence excluded in coverage, room 603 aircon and room 604 safe separated, room 605 unsupported smoke under Act first. |
| Unseen browser variants | PASS: curly contraction at 06:15 keeps room 817 active; reversed safe/aircon rooms 819/927 correct; unfamiliar immediate-assistance evidence Act first. |
| Hostile HTML/source inspection | PASS: literal img/onerror and script markup in card and expanded source; zero img/script nodes in results; no JavaScript dialog. |
| Client/server errors and Retry | PASS: malformed JSON removes stale cards; invalid offset displays validation error; correction and Retry recover. |
| Empty feed | PASS: zero cards with explicit verify-feed warning. |
| Loading | PASS with controlled local 1500 ms delay: “Generating handover…” and Generate/Load sample disabled. |
| Generation failure/retry | PASS with local failure injection: visible failure, no result cards; removing injection condition and Retry recovers. This verifies failure plumbing, not a naturally occurring engine failure. |
| Real network outage/retry | PASS: stop local harness, generate, observe “Failed to fetch”; restart harness, Retry, observe successful synthetic handover. |
| Final compiled service | PASS: restarted after final source changes and both supplied mornings rechecked. Actual POSTs returned May 29 HTTP 200/13 items/9 exclusions and May 30 HTTP 200/18 items/0 exclusions; repeated responses identical and equal to engine. |

Delay/failure checks wrapped createApp and the final compiled engine in local-only middleware on port 3001 (`.qualification/c01-browser-harness.mjs`, ignored). Ordinary sample/Q01 checks used port 3000. The harness is not part of the application or deployment. Services are stopped during completion cleanup.

## Evidence limits and remaining work

- Arbitrary-language normalization remains unqualified. French and other unfamiliar text may remain unsupported. Urgency cues are conservative; they cannot identify every emergency or distinguish all negated/historical hazards.
- Multi-incident splitting handles fresh explicit English room subjects at sentence/semicolon boundaries. Pronouns, complex clauses, multiple categories without explicit boundaries and structured multi-incident descriptions remain limited. Detected residual multiple rooms are flagged, not exhaustively interpreted.
- Clock dates use the nominal convention: 23:xx on the preceding night, other hours on the labelled morning. Inline times, multiple clocks inside one sentence and complex relative chronology remain unqualified. Invalid supported forms are flagged; arbitrary formats still require review.
- Context recognition is bounded. Unknown metadata may remain review noise, and fault guards are not arbitrary-language entailment verification.
- Existing recurrence, room-reuse, partial-closure and broader identity limitations remain. Exact refs/quotes do not alone prove semantic correctness.
- No timed manager-comprehension exercise, load test, public POST, Render cold-start test, redeployment, push or submission was run. Release remains prohibited pending acceptance. No OpenRouter call or integration.

Verified AI-produced code: the proposed F05 recognizer initially failed on trailing CRLF whitespace and punctuation in a filename. The unchanged two-morning assertions exposed this. Trimming before sentence segmentation and accommodating punctuation in the bounded history sentence corrected it. Focused tests then passed 24/24; expanded final tests passed 85/85. The final implementation and regression tests are retained together in the local corrective commit; no intermediate corrective commit is invented.
