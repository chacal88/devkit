# Review: coordination-panels, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | d103352 |
| spec-reviewer | rejected | 0 | 2 | 2 | 0 | d103352 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | d103352 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | d103352 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | d103352 |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] docs/adr/0042-coordination-panels.md:7 (Number); openspec/changes/coordination-panels/decisions.md:6; release.md; plugins/openspec/hooks/roadmap-board.test.mjs:840-848 (T-21) — The record is numbered 0042 by hand, against ADR 0034 decision 3 (a change names its ADR unnumbered and the delivery numbers it) and decision 1 (no change author writes a number); ADR 0034's review trigger 'a change merges with an ADR number written by hand' fires, and ADR 0034 is not superseded or amended. The reason (test files are outside the citation rewrite, CITATION_PATHSPEC excludes them) is true, and the exception is written in decisions.md, requirements.md and the approval, but only the coordinator's delegation records it; the owner confirms it before merge. It is avoidable: T-21 could match the config line and ADR 0017 header by number pattern or by the slug file name instead of the literal 0042.
- spec-reviewer — [important] devkit-panel spec, Requirement: The help panel lists the commands that work, Scenario: The commands; plugins/panel/hooks/text.ts:294-295,459-460; design.md:450 — The spec names `/devkit roadmap [<name>] [<n>]` as one of seven commands; the panel draws two lines for it (`[<name>]` and `[<name>] <n>`), eight command lines, a choice from the mock that the design records but the spec never states. Fix the spec wording or draw one line.
- spec-reviewer — [important] devkit-panel spec, Requirement: The help panel lists the commands that work (This project); plugins/panel/hooks/help-panel.ts:70, text.ts:319,484 — Scope creep against the spec delta: "This project" also draws a Jira line (`Jira tasks: through the session's connector`); the requirement lists only driver, delivery, files' language and E2E command. requirements.md (assumption on the help panel) names the Jira setting, so extend the spec delta or drop the line.
- test-coverage-reviewer — [important] plugins/panel/hooks/fixtures/flow.ts, fixtures/state.ts — [5] Only fixtures/board.ts is pinned to its producer (roadmap-board.test.mjs T-20); the flow-check --json capture (fixtures/flow.ts) and the standalone state capture (fixtures/state.ts) have no producer-side key-path test, so a rename of a flow-check --json field (e.g. titleText/reasonText) leaves the panel suite green while the change panel draws nothing. Write in: plugins/openspec/hooks/flow-check.test.mjs, in the T-20 style (key paths of the fixture equal those of cli(--json) output).

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).
# Review: coordination-panels, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | a695644 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | a695644 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | a695644 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | a695644 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | a695644 |

Consensus: FAIL (round 2/2)

## Open findings
- adr-reviewer — [important] docs/adr/0042-coordination-panels.md:4,7; openspec/changes/coordination-panels/decisions.md; release.md — Still open: the record keeps its hand number 0042, against ADR 0034 decisions 1 and 3; the exception is now written, with a reason and an end (roadmap line train-ci-citation-allowlist), but it is accepted by the coordinator's session, not by the owner, and ADR 0034 is not amended or superseded, so its review trigger on a hand-written ADR number still fires. The owner's delegation is recorded, but the owner confirms the exception before merge. Not a REQUIRES SUPERSEDER: the change does not inherently need the hand number.

## Refuted by verification
None.

## Notes
None.

## Next
Consensus deadlock after round 2: the owner decides.
# Review: coordination-panels, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | e83eee6 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | e83eee6 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | e83eee6 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | e83eee6 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | e83eee6 |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- This is the third review round of the change, counted by the loop as round 1 of a new cycle: the edit of ADR 0042's `Accepted by` line made every verdict's Commit line stale, so all five reviewers were summoned, the four that had approved on the range since a6956446 only.
- The owner's word for this round, typed by the owner in the coordinating session on 2026-11-29 and relayed by it. The coordinator's question, verbatim: `Se você concordar, basta mandar esta frase, ou a sua versão dela: "Aceito os ADRs 0041 a 0044 numerados à mão até a train-ci-citation-allowlist entrar, e autorizo a rodada 3 de review do coordination-panels."`. The owner's reply, verbatim, the whole message: `sim`. It confirms the hand numbers of ADR 0041 to ADR 0044 until the roadmap line `train-ci-citation-allowlist` lands and authorizes this round; adr-reviewer closed its finding on it (fixed in 7b842279).
- No finding needed verification: no blocking or important finding was left without a disposition. The range a6956446..HEAD holds no product code and no test; the evidence gate of b8e6fff4 stands (proof/gate-evidence.txt).

## Next
Ready to ship.
# Review: coordination-panels, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | ee732ab |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | ee732ab |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | ee732ab |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | ee732ab |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | ee732ab |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- A stale-only round, counted by the loop as round 1 and consuming no round budget: the merge of the base at bf5f6d07 (origin/main e2c33cab, train 34) made every verdict's Commit line stale; no finding was open after the last round. Each reviewer re-checked the range since e83eee6b: the two hand-resolved joins (README.md pack table, openspec/config.yaml ADRs line) and what git merged by itself.
- No finding needed verification. The evidence gate was re-run on the merge: 417 panel tests and 64 own-files test files (4406 tests) pass (proof/gate-evidence.txt).

## Next
Ready to ship.
