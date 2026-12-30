# VOUCH handover corrective-sortie handoff

**Status — Prepared for Commander authorization**

The preceding independent qualification returned FAIL. Acceptance and corrective authorization remain with Commander. This document carries the evidence and proposed scope into a fresh session.

## Session context

| Field | Value |
| --- | --- |
| AO | `C:\#Data Joshua\project-sendiri\full-stack-engineer-assessment-joshua` |
| Qualified candidate | `316b0ec2fe65b0d128be19c47a12baae587aefdf` |
| Local qualification target | `http://localhost:3000` |
| UAT report | `docs/VOUCH-HANDOVER-Q01-UAT-DEBRIEF.md` |
| Recorded UAT start | **2026-12-30 06:10:14 UTC** |
| Recorded UAT finish | **2026-12-30 06:17:15 UTC** |
| Recorded UAT elapsed | **7 minutes 1 second** |
| Baseline qualification result | **FAIL — four High and one Medium findings** |

At Q01 close, HEAD matched the candidate and tracked files were unchanged. `.codex/` was already untracked and contained the supplied skills. This handoff and the UAT report were written afterward at Commander's request. Recheck the working tree and local service state at the start of the next session.

## Read before acting

1. Read the current Commander instruction to establish authorization and scope.
2. Read AGENTS.md, BRIEF.md and docs/prd-handover.md.
3. Read the complete Q01 UAT debrief, including exact reproduction inputs and evidence limits.
4. Read `.codex/skills/eva-san-the-truth-tester/SKILL.md` when conducting the verification pass. Follow its restrictions on silent fixes, test validity and evidence claims.
5. Inspect data/events.json and data/night-logs.md as read-only source material.
6. Inspect HEAD, Git status, existing package scripts, dependencies and the service listening on port 3000. Preserve the existing work.

## Proposed corrective scope

| Finding | Required behavior to demonstrate |
| --- | --- |
| F01 — High | “Aircon isn't fixed. Repair is outstanding.” remains active. A completion token inside negated text cannot establish closure. |
| F02 — High | A dated 08:15 observation after the 07:00 cutoff is excluded. Clock digits cannot become a room identifier. |
| F03 — High | Multi-incident prose retains each incident's correct room association, with uncertainty visible when extraction is incomplete. |
| F04 — High | Explicit urgent assistance cues survive unsupported semantic interpretation and receive appropriate operator visibility. |
| F05 — Medium | Document prefaces and cover introductions retain provenance without unsupported open-incident state. |

The exact failing browser inputs are in the UAT report. Reproduce the failures on the baseline before evaluating a correction. A valid source reference and a verbatim quote must also support the derived heading, entity, state and priority.

Likely inspection points are the negation/closure and priority rules in src/semantics.ts, whole-chunk classification and room extraction in that file, and temporal envelope/issue-state construction in src/handover.ts. Evaluate the full normal request path when choosing a correction.

## Preservation requirements

- Keep the original datasets unchanged.
- Preserve the May 29 leak closure and its three-source history.
- Preserve room 112 maintenance as open, including the later scheduled-repair update on May 30.
- Keep room 309 booking identity and deposit collection distinct, with the deposit thread carried across nights.
- Preserve room 312's Chinese collection evidence and later dispute as linked history.
- Keep scanner restoration distinct from completion of the passport backlog.
- Preserve uncertain room 205 occupancy, Wi-Fi status and relative departure wording.
- Retain the deposit waiver and missing damage-charge prerequisites.
- Keep logged instructions untrusted and browser source rendering safe.
- Preserve request validation, empty-feed warning, repeatability, loading, errors and Retry.

## Suggested qualification sequence after authorized corrections

1. Reproduce each Q01 failure and capture the baseline result.
2. Verify focused regressions through the normal generation path, including negative and positive completion cases, within-window clock entries, cutoff boundaries and multiple rooms/incidents.
3. Run applicable typecheck, lint, focused tests, full tests and build. Inspect what each check actually proves.
4. Conduct fresh browser UAT for both original mornings. Independently compare source evidence, issue state, entity association, chronology and priorities.
5. Exercise source inspection, literal HTML, loading, client/server errors, Retry and empty feed.
6. Record PASS, FAIL, INCONCLUSIVE or NOT RUN for every acceptance criterion, including all unrun checks.
7. Record actual corrective-sortie start/finish separately from the S01 build and Q01 qualification windows.

Q01 supplied-data reference observations were 15 items on May 29 and 20 on May 30, including two false context follow-ups. Those counts are observations, not acceptance targets. Correcting F05 may change them.

## Outstanding authorization and evidence

The preceding Q01 authorization prohibited application/dependency modifications, deployment and Git push. Commander must establish the next sortie's corrective scope and any commit/deployment authority in the fresh session. Preserve any broader authorization that Commander explicitly grants.

Guest-related fixtures remain restricted to local testing unless Commander specifically authorizes their transmission to a named public endpoint. The public service URL from S01 is `https://vouch-night-handover-joshua.onrender.com`; Q01 did not test it.

Q01 did not independently qualify internal generation-failure handling, network-outage recovery or a timed manager-reading outcome. Existing mocked or earlier-session results cannot be relabelled as new UAT evidence.

Runtime OpenRouter normalization was not integrated in S01. Existing records identify missing configured key/model and an unqualified semantic-verification path. Any proposed model integration remains subject to current project rules, evidence of necessity, data authorization and the next sortie's actual scope.
