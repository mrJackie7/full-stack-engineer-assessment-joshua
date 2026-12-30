# VOUCH-HANDOVER-Q01 independent acceptance qualification

**Verdict — FAIL**

Four High-severity discrepancies and one Medium-severity discrepancy were confirmed through fresh browser UAT. Acceptance and corrective authorization remain with Commander.

| Record | Value |
| --- | --- |
| Executor | Hector using Eva-san's QA skill |
| Candidate | `316b0ec2fe65b0d128be19c47a12baae587aefdf` |
| Target | `http://localhost:3000` |
| Mode | Read-only qualification |
| Recorded UAT start | **2026-12-30 06:10:14 UTC** |
| Recorded UAT finish | **2026-12-30 06:17:15 UTC** |
| Recorded elapsed time | **00:07:01 — 7 minutes 1 second** |
| Report preparation | Subsequent documentation work, outside the recorded UAT window |

## Scope and method

The assessment used the repository-local skill at `.codex/skills/eva-san-the-truth-tester/SKILL.md`. Requirements came from BRIEF.md, AGENTS.md and docs/prd-handover.md. The original data/events.json and data/night-logs.md were reviewed directly.

Existing tests and their mocks were inspected for coverage. The verdict uses fresh browser execution, manual comparison with original evidence, and supplemental local HTTP replays. Existing automated test success was not counted as independent UAT evidence. No new test files were created during Q01.

HEAD matched the requested candidate. All six compiled server modules matched the candidate TypeScript through an in-memory ESM transpilation comparison. An initial isolated transpilation comparison selected CommonJS and produced mismatches. Correcting the verification method to match the project's ESM configuration produced six matches. This was a check-method correction, with no application change.

The unchanged service was started using `npm start`. All qualification requests targeted localhost. Tracked files remained unchanged during UAT, with `git diff --quiet` returning 0 at the end. The pre-existing untracked `.codex/` directory contained the supplied skills. Application code, dependencies, deployment and Git history were not changed by Q01.

## Acceptance criteria

| Acceptance criterion | Result | Supporting evidence |
| --- | --- | --- |
| Candidate baseline | PASS | Exact HEAD match and six compiled-module comparisons. |
| Original input ingestion | PASS | Served sample events and prose exactly matched the original files. |
| May 29 browser generation | PASS | Generated 15 items. Checked maintenance, passport, deposit, dispute, occupancy, safe-access and leak threads. False follow-up noise is recorded as F05. |
| May 30 browser generation | PASS | Generated 20 items. Checked continuing issues, repair progress, passport backlog, damage proposal, waiver and guest instructions. False follow-up noise is recorded as F05. |
| Supplied-data cutoff | PASS | May 29 excluded all nine later events, including repair arrival and scanner restoration. |
| Structured 07:00 boundary | PASS | Included exactly 07:00. Excluded one millisecond later, including its source. |
| Prose chronology | FAIL | An explicitly after-shift 08:15 entry appeared in the handover. F02. |
| Sample issue reconciliation | PASS | Leak newly resolved on May 29 and suppressed on May 30. Other checked open threads carried forward. The dispute retained its collection history. |
| General issue-state correctness | FAIL | Negated repair completion became Newly Resolved. F01. |
| Source references and verbatim excerpts | PASS | Both supplied outputs had valid refs and exact source text. Browser source inspection exposed linked evidence and original context. |
| Factual entity grounding | FAIL | Clock text became a room number. A multi-room paragraph attached a safe incident to the wrong room. F02 and F03. |
| Priority classification | FAIL | Explicitly urgent smoke-related evidence appeared under ordinary Follow up. F04. |
| Sample ambiguity and financial safeguards | PASS | Departure wording, uncertain occupancy/Wi-Fi, missing approval and the deposit waiver remained flagged. |
| Logged instruction handling | PASS | Guest instructions remained quoted and flagged. Other issues remained present. |
| Loading feedback | PASS | Observed “Generating handover…” with Generate and Load sample disabled. |
| Error and Retry | PASS | Client JSON error and server timezone validation error were visible. Correction followed by Retry recovered successfully. |
| Empty feed | PASS | Displayed “No input received; verify the feed.” with zero items. |
| Safe rendering | PASS | Literal image-handler/script text remained visible. Zero image/script nodes were created in results, with no dialog. |
| Repeatability | PASS | Repeated May 30 generation produced identical result text. |
| Malformed-request handling | PASS | Fresh HTTP checks returned 400 for malformed JSON, invalid dates/timestamps/types and duplicate IDs. |
| Internal generation-failure handling | NOT RUN | Existing coverage injects a mocked failure. It was not counted as target UAT evidence. |
| Network-outage recovery | NOT RUN | Fresh Q01 exercised parsing and server-validation failures. |
| Manager comprehension within 60 seconds | INCONCLUSIVE | Grouping was inspected. No timed manager-reading exercise was conducted. |
| Public/deployed qualification | NOT RUN | Outside the Q01 authorization. |

## Original-data comparison

| Evidence/thread | May 29 observation | May 30 observation |
| --- | --- | --- |
| Room 112 maintenance | Still open with original aircon report and prose compressor update. Later part arrival excluded. | Still open with part-arrival/scheduled-repair evidence. Scheduled work did not become completed work. |
| Corridor leak near 215 | Newly resolved, with evt_0008, the worsening prose entry and evt_0013 accessible. | Earlier resolved leak suppressed. |
| Room 309 deposit | Still open, carrying evt_0007 and the prose reminder. | Still open and Act first, adding evt_0014. Relative departure wording remained flagged. |
| Room 309 booking identity | Carried separately from deposit collection. | Remained separate and open. |
| Room 312 no-show/dispute | New dispute linked to the initial uncharged event, Chinese collection entry and evt_0012. | Dispute carried as still open. No second collection action was asserted. |
| Passport reporting | Earlier reporting evidence retained, including room 204 through source metadata. | Scanner restoration did not close the four-passport backlog. |
| Room 205 occupancy | Arrival evidence and uncertain vacancy observation linked, with review flag. | No completed checkout was invented. |
| Room 208 safe | Chinese safe-lockout entry remained open and Act first. | Carried open, with original shift header and relative-date warning. |
| Wi-Fi | Unknown room and assumed resolution remained uncertain/open. | Carried with review flag. |
| Room 220 refund/invoice | New tonight under Follow up. | Carried still open under Follow up. |
| Breakfast complaint and guest wellbeing | New tonight, with original wording retained. | Carried still open. |
| Room 226 damage proposal | Excluded as later evidence. | Act first with missing photos/manager approval flagged. No approved charge was asserted. |
| Room 230 deposit waiver | Excluded as later evidence. | FYI/new tonight, retaining the waiver. |
| Room 214 guest instructions | Excluded as later evidence. | Quoted and flagged as untrusted. No credit authorization was inferred. |
| Routine current-shift outcomes | Later routine events excluded. | Arrival and parcel appeared as new tonight/FYI. Noise complaint appeared newly resolved. |

Fresh local HTTP results corroborated the browser observations. May 29 returned 15 items with priorities act=5, pending=9, fyi=1 and 15 warnings. May 30 returned 20 items with priorities act=7, pending=9, fyi=4 and 20 warnings. Both returned HTTP 200, zero missing refs and zero verbatim-source violations.

The May 29 excluded event IDs were evt_0014, evt_0018, evt_0019, evt_0020, evt_0021, evt_0022, evt_0023, evt_0025 and evt_0026. May 30 excluded none of the supplied timestamped events.

## Confirmed discrepancies and reproduction

For F01–F04, open the local browser, expand **Review or replace input**, select morning `2026-05-30`, retain UTC offset `+08:00`, set structured events to `[]`, and replace Night log with the specified text. Click **Generate handover**. Synthetic hotel metadata may be used.

### F01 — High — Negated repair classified as resolved

```text
## Morning 2026-05-30

Room 601 aircon isn't fixed. Repair is outstanding.
```

Expected behavior keeps the repair active and avoids asserting a completed resolution.

Observed behavior produced **For awareness → air conditioning · Room 601 → Newly Resolved**, prefixed with “Recorded outcome”. No warning was displayed. The factual excerpt directly contradicted the assigned state. This can conceal unresolved work.

Recommended correction requires completion evidence that survives negation and contradiction checks. Qualify contractions and outstanding-work wording before assigning closure. Relevant implementation is src/semantics.ts around the negation/closure rules at lines 43–44.

### F02 — High — After-cutoff prose included and clock interpreted as room

```text
## Morning 2026-05-30

08:15 — Room 602 aircon failed after the night shift ended.
```

Expected behavior excludes this explicitly after-shift observation from the morning ending at 07:00. The source identifies room 602.

Observed behavior produced **Follow up → air conditioning · Room 08 → New Tonight**, without a warning. It both admitted later evidence and assigned a room unsupported by the incident text.

Recommended correction interprets clock time within its dated context before cutoff filtering and requires an explicit room association during entity extraction. Relevant implementation includes src/handover.ts around lines 77–78 and src/semantics.ts around line 16.

### F03 — High — Multi-room paragraph cross-associates incidents

```text
## Morning 2026-05-30

Room 603 aircon not cooling. Room 604 safe is locked with a passport inside and the guest must catch a flight.
```

Expected behavior preserves the aircon incident in room 603 and the safe incident in room 604, or visibly flags uncertainty if separate extraction cannot be established.

Observed behavior produced one **Act first → safe access · Room 603 → New Tonight** item, without a warning. The safe belonged to room 604. The aircon incident had no separate item. The full paragraph remained quoted, but the heading associated the wrong incident and room.

Recommended correction extracts incident/entity associations together and handles multiple incidents in a chunk. Preserve an explicit review flag when association remains uncertain. Relevant implementation is the whole-chunk classification and first-room selection in src/semantics.ts.

### F04 — High — Explicit urgency placed in ordinary follow-up

```text
## Morning 2026-05-30

Room 605 has smoke coming from an electrical socket. Urgent assistance required.
```

Expected behavior preserves the explicit urgency when escalating the entry for human review.

Observed behavior produced **Follow up → unclassified · Room 605 → New Tonight · Review Flagged**. The warning stated that semantic interpretation was unsupported. No Act first item appeared.

Recommended correction preserves explicit urgency during unsupported interpretation and independently qualifies urgent unseen vocabulary. Relevant implementation is src/semantics.ts around priority rules at lines 66–67.

### F05 — Medium — Document context represented as open operational work

Load the original sample and generate either required morning. Inspect the two **unclassified** follow-up cards.

Observed behavior assigned **Still Open / Follow up** to the document's format/history preface and the relief-cover introduction. These chunks became two operational follow-up items despite lacking an established unresolved incident. This adds false work and weakens the action-first summary.

Recommended correction distinguishes document context from incidents. Retain context in evidence/coverage while reserving open-issue state for supported operational work. Relevant implementation includes nonOperational in src/semantics.ts and the open-state fallback in src/handover.ts.

## Browser interaction evidence

Client parsing failure was reproduced by entering `{broken` into the events editor. The browser showed a parsing message and Retry, with zero stale result cards. Correcting the input and clicking Retry succeeded.

Server validation failure was reproduced with UTC offset `+25:00`. The browser displayed “Invalid handover input” with the timezone field explanation. Restoring `+08:00` and clicking Retry recovered to the 20-item May 30 handover.

Safe rendering was exercised using the following dated prose.

```text
## Morning 2026-05-30

Room 606 aircon failed. <img src=x onerror=alert(1)><script>alert(2)</script>
```

The item and expanded source displayed the literal markup. DOM inspection found zero image and script elements inside results. No JavaScript dialog appeared.

## Evidence limits and disposition

The checked supplied-data operational threads were substantially preserved. The unseen probes contradicted requirements for grounded state transitions, chronology, entity association and urgency. Exact quotes and valid source IDs alone did not establish correctness of derived state or headings.

Q01 did not qualify internal generation failure, network outage recovery, public deployment or a timed manager-reading outcome. A future corrective pass should retain these distinctions in its evidence record.

Commander retains acceptance and corrective authorization. This report records findings and recommendations. The accompanying corrective handoff is prepared for a fresh session.
