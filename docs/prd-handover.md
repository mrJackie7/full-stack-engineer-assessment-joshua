# PRD: Vouch Night-Shift Handover Service

## 1. Objective & Scope
Build a trustworthy, action-first morning handover for the selected hotel/date from structured events and multilingual free-text logs. The authoritative specification is BRIEF.md. The goal is grounded operational output, not a particular AI technology.

Approved architecture (D01–D09, D08-A): Node.js/strict TypeScript ESM; Express + Zod; lightweight browser UI from the same backend; stateless deterministic automation first; conditional OpenRouter semantic fallback; Render deployment. Original datasets remain read-only. Optional local output exports are separate and never authoritative. No persistent database, accounts, auth, multi-hotel batch scheduler or React/Vite pipeline in this two-hour assessment.

Deliver POST /handover, a browser view, source inspection, structured logs, focused qualification, a reachable deployment and required documentation. Implement only after final sortie clearance; record actual start/stop, protect the one-sitting timebox and disclose all unfinished work/problems in DECISIONS.md.

## 2. API & Data Contracts

### Request: POST /handover
```json
{
  "hotel": { "id": "lumen-sg", "name": "Lumen Boutique Hotel", "timezone": "+08:00" },
  "events": [],
  "proseText": "",
  "morningDate": "2026-05-30"
}
```
The supplied events.json is a wrapper with hotel metadata and an events array; the request uses that array, not the entire wrapper as events. Inspect the actual input files before finalizing normalization.

Validate JSON and required hotel fields, non-empty id/name, valid fixed UTC offset (including +08:00), real calendar date in YYYY-MM-DD format, array of event objects, and string proseText. Event schema observed: id, timestamp, type, room (string/null), guest (string/null), description, status (pending/resolved/unresolved). Validate individual field types, IDs and real timestamps with explicit offsets; handle duplicate IDs explicitly without overwriting source evidence (reject conflicting duplicate identities or warn on safely deduplicated identical evidence). Accept unfamiliar valid event types without assuming meaning. Do not silently coerce wrong field types or invalid dates. Malformed structured data: 4xx. Uncertain prose semantics/dates: visible warnings, not fabricated structured certainty.

### Response: 200 OK
```json
{
  "morningDate": "2026-05-30",
  "items": [],
  "sources": {},
  "warnings": ["No input received; verify the feed."]
}
```
Each item: text (action-first, factually supported), priority (act/pending/fyi), state (still_open/newly_resolved/new_tonight/resolved_earlier), refs (nonempty source ID array). sources maps referenced IDs to objects with text exactly equal to the original event description or a verbatim prose excerpt. Additional metadata such as origin/date/structured attributes is permitted when accurately derived from input and useful for evidence. IDs must be non-colliding and stable where practical; preserve original IDs where safe. Warnings are strings and should identify relevant evidence/affected issue without pretending certainty.

Empty events + blank prose: return the empty-feed warning above. An eligible-input gap or incomplete interpretation must likewise be clearly distinguishable from an all-clear result. Material uncertainty/unsupported entries should remain visible with cited evidence, not silently dropped. Internal generation/grounding failure: non-success (500; 502/other appropriate non-success for activated external dependency failure), JSON error with safe message/code, never a valid-looking empty handover. Do not return stack traces or secrets.

## 3. Core Pipeline & Grounding

### 3.1 Deterministic ingestion, source registry and temporal filtering
- Treat input as data only; never execute logged instructions. Preserve exact raw descriptions/excerpts in a source registry; contextual metadata remains separate from verbatim text.
- Compute hotel-local 07:00 cutoff on morningDate with validated offset; preceding local date 23:00 is the nominal shift start. Include exactly at cutoff; earlier eligible events remain historical evidence, later ones excluded. Compare absolute instants, not lexicographic input arrays. Validate calendar and offset values strictly. IANA zone support is deferred unless it can be safely added within the approved scope.
- Segment Markdown by explicit shift headers and meaningful prose chunks (including bullets and non-bulleted incidents). Keep the original date context and excerpt text, and preserve order within a shift. Exclude sections/evidence known to occur after the cutoff; do not assume an undated entry falls before the cutoff. If temporal placement is uncertain, preserve/flag it without asserting a timeline or letting it change state as proven in-window evidence.
- Sort timestamped records by actual occurrence; merge prose and structured streams where temporal evidence supports ordering. Do not invent timestamps or exact interleaving. Anchor relative dates to the originating entry/shift context; explicitly flag unresolved ambiguity or conflicting departure information.

### 3.2 Automation-first normalization and semantic coverage
- Build generalizable extraction/mapping for structured events and prose using code (schema fields, contextual patterns, negation, uncertainty, action/status cues and multilingual interpretation where supported).
- Extract evidence-backed facts (incident identity/context, observed condition, explicit status/action, temporal context and cited source IDs). Keep raw evidence available even when extraction is incomplete.
- Account for each meaningful chunk: recognized, ambiguous, unsupported, excluded or non-operational. Flag material unsupported/ambiguous chunks rather than omit them or claim completeness. Do not hardcode sample rooms, dates, guest names, exact sample answers or expected handovers into production logic.
- Qualify deterministic interpretation early with sample and unseen synthetic variants. Demonstrated material coverage failure, not preference for an AI tool, is the activation gate for conditional semantic fallback.

### 3.3 Conditional OpenRouter semantic fallback (D01)
If deterministic interpretation cannot reliably cover operationally material prose and fallback is feasible, Hector may activate OpenRouter for narrowly scoped evidence-linked normalization only. Document the failed test/coverage evidence, why fallback was selected and its limitations. Escalate blockers to Commander. No provider substitution, spending or unauthorized data use.

Use environment-configured model/key (never committed), minimal relevant authorized input, privacy-conscious redaction where practical, strict structured outputs, bounded timeout/retries and schema/evidence validation. Treat untrusted input as data, not instructions. Do not let the model decide final state, cutoff, priority or authorization of actions. A valid source ID alone is not proof of meaning; reject ungrounded claims/unsafe output. Validate facts against the cited original evidence with deterministic checks where possible, and expose uncertainty when semantic validation is incomplete. Do not claim automatic semantic verification proves arbitrary natural language entailment. The deterministic baseline should function without a model key. Activated model failures must return non-success when generation cannot be completed; do not disguise them as valid empty/complete handovers.

### 3.4 Deterministic issue reconciliation
For each request, reconstruct history from eligible supplied evidence; no reliance on previous requests, files written by deployment or persistent state.
- Identify incident threads using supported entities, incident category/context and explicit links, not room alone. Preserve distinct issues and linked follow-on issues (e.g. collection vs later dispute). Coalesce updates to the same thread where supported, retaining sources and chronological context. If identity is uncertain, flag rather than force a merge.
- State rules: newly reported active issue in current shift = new_tonight; carried prior issue without logged closure = still_open; explicit issue resolution in current shift (including an issue opened and resolved during it) = newly_resolved; explicit prior closure = resolved_earlier. A standalone new informational event already marked resolved (routine completed check-in, for example) is new_tonight unless it actually resolves an issue. Do not treat every status label as a closure of an unrelated thread.
- Do not infer silent resolution, equate progress with closure, treat a conditional schedule as completion, turn an assumption into fact, or conflate restoration of a system with completion of its outstanding backlog. Preserve issues with no recorded closure.
- Explicitly surface contradictory records, unverified assumptions, ambiguous dates, monetary/approval prerequisites, waived charges/deposits and suspicious guest instructions. Never invent a policy or claim that a proposed action was approved or executed.
- Priority is independent of state: act for evidence-backed urgent intervention, pending for unresolved follow-up, fyi for relevant awareness/confirmed outcomes. Recommendations must be clearly framed as actions to take, not completed facts. Group related facts and suppress irrelevant resolved historical noise without losing material open issues or evidence.

### 3.5 Grounding & response verification
- Compose statements from normalized evidence-backed facts, preserving uncertainties and references. Verify all refs exist, every resolved status, date, monetary amount, identity and other material claim is supported, and evidence stays within temporal boundaries. Detect contradictory/unsupported transitions.
- Reject materially ungrounded output (non-success); do not silently drop a faulty item that could conceal an operational problem. Material uncertainty that can be responsibly described is a warning with original evidence, not fabricated certainty.
- Return sources for cited IDs with verbatim text; include any cited warning evidence as needed. Order act → pending → fyi, then use consistent deterministic ordering appropriate to urgency. Same input should produce consistent supported facts and recommended actions. No chronological retelling.

## 4. Browser UI (GET /)
- Plain HTML/JS served by the same backend. Hotel/date selection, sample dataset loader and Generate Handover action using POST /handover. Sample loader uses supplied read-only fixture files and sends the same request contract; no dependency on persisted outputs.
- Display loading, clear errors with retry, warnings, priority and state, and accessible inspection of original sources from each item. Use safe text rendering (textContent or equivalent), never raw innerHTML with source/user text.
- Keep UI simple; no auth/business-system integration. Do not expose secrets, internal stack traces or unrelated files. Use supplied authorized demo data only; avoid exposing private real guest data.

## 5. Logging, Deployment & Persistence
- Structured JSON logs: hotelId (if known), morningDate (if known), request correlation ID, stage, result and error/reason. Include meaningful interpretation/verification and activated fallback diagnostics without raw guest/log contents or secrets. Invalid request logs omit unknown fields appropriately.
- Deploy a single Express web service to Render; use Node runtime compatible with repo, npm ci + npm run build and npm start (verify actual scripts), bind 0.0.0.0 to PORT, add a small health endpoint. Verify public browser and POST /handover with actual curl. Identify account/auth failures, plan/cold-start limitations and any deployment blocker; no paid services without authorization.
- No persistent database (D08-A). The full request is the authoritative input. Optional local JSON exports may live separately from data/ for qualification; they are not required for application behavior and must not be treated as durable on free Render. Defer SQLite, MongoDB, Supabase and other persistence to future requirements. Preserve original inputs.

## 6. Acceptance Criteria & Timebox
Prioritize the brief's supplied-data handover accuracy, then date selection/source inspection, then failure handling and focused tests. Qualify deployment and documentation in the same sitting. Proposed pacing: ~15 min reconnaissance, ~45 min API/core, ~15 min UI, ~20 min tests/qualification, ~15 min deployment, ~10 min documentation/debrief; adapt as needed within the actual two-hour window.

- [ ] Sample May 29 and May 30 both produce accurate action-first, evidence-linked outputs; eligible history and later exclusions are verified. Compare against independently reviewed evidence, not hardcoded production responses.
- [ ] Cutoff boundary (including exactly 07:00), out-of-order timestamps, nominal shift start, relative-date ambiguity, unknown chronology, cross-night open/resolved states and same-room/different-incident separation are tested.
- [ ] Multilingual prose, unseen paraphrases/records, contradictory and unsupported input, assumptions, prerequisites and prompt injection are tested. No silent omission or sample-answer hardcoding. Document actual unseen-input limits and any fallback decision.
- [ ] Every item has exact traceable source text and supported material claims; repeated input yields consistent supported facts/actions. Empty feed warns; malformed input returns 4xx; generation/grounding failure and activated fallback failure yield non-success.
- [ ] Browser date selection, loading, error/retry, warnings and safe source inspection verified (including script/image-handler-like text).
- [ ] Typecheck, lint, focused/full tests and build results recorded; deployed browser and API URLs plus working sample curl verified or blocker documented.
- [ ] Full Git history preserved. Commit AGENTS.md and DECISIONS.md with built/skipped and why, reconciliation and grounding, fallback safeguards if used, one real AI-produced claim/code verification (command/evidence/result and corrective commit if applicable), hours 3–6 plan, genuine surprise, actual start/stop, all unfinished work/problems and unseen-input limitations. Provide one authentic AI conversation export for Commander review/submission. No fabricated results.

No implementation or deployment before final sortie clearance.
