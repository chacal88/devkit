Verdict: approved
Commit: f2512f34f87bf8ea27727155d286fc66d503adb5

## ADR review — tick-skips-unreadable-line

### Findings
- [important] openspec/changes/tick-skips-unreadable-line/proposal.md:54 (Decisions cited) and release.md:8 — The plan rested on ADR 0044 decision 3, which ADR 0054 decision 9 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) reverses for a typed run, and never cited ADR 0054 (decisions 1 and 10), while the release note announced the fix as a tick of a conducted roadmap run; fix: cite ADR 0054 and state that the fix reaches only runs that still record a scheduled task. · fixed in 44954c6c
- [important] plugins/openspec/hooks/roadmap-loop.mjs, conductCmd and itemTurnCmd; openspec/changes/tick-skips-unreadable-line/requirements.md, Out of scope — A typed run still orders and claims an unreadable line, against the intent of ADR 0054 decision 4 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), with no statement that this is the only path a typed run takes and no follow-up line; fix: record a follow-up roadmap line for `conduct` and `item-turn` and tell the plan's approver. · fixed in 44954c6c
- [nit] openspec/changes/tick-skips-unreadable-line/proposal.md:39 (Limit) — A run whose only ready item is unreadable lets every firing reach the model, which drifts from the cost-free empty tick of ADR 0044 decision 2 (`docs/adr/0044-helper-conductor.md`); the Limit bullet declares it but cites no record; fix: name ADR 0044 decision 2 there, or carry it to the tick-code deletion line of ADR 0054 decision 10.

ADRs reviewed: ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0020 (`docs/adr/0020-a-change-can-run-on-another-machine.md`), ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 decision 5 (`docs/adr/0037-fast-suite.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0051 (`docs/adr/0051-tick-firing-in-another-folder.md`, context only), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`).

Round 2 re-review, limited to the previous findings and the lines changed since 0b4a6add. F1: proposal.md (Reach, Decisions cited), release.md and the three tick scenarios of the spec delta now state that only a run that records its task is reached, and cite ADR 0054 where the plan states the reach. F2: proposal.md states that `conduct` and `item-turn` are unchanged, and `openspec/roadmaps/coordinator.md` carries `item-claim-skips-unreadable-line` under Round 82. The approval was recorded again after that commit, and its release note hash matches the current release.md (ADR 0052 decision 3). F3 is unchanged and stays open as a nit.

The change's code, test and skill files did not change since the previous round; the changes under `plugins/` and `scripts/` since the evidence gate come from the base merge and are not the change's own files (ADR 0025). No locked ADR is violated, no new ADR is needed, and no open-decisions log was found. No tests were run.

### Notes

- Outside the ADR remit, not counted as a finding: evidence.md says that `git diff --stat 7b685b8e HEAD` lists nothing under `plugins/` or `scripts/`; that held when it was written, and after the base merge the command also lists three base files there.

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 0 praise; open: F3; fixed: F1, F2; refuted: none
