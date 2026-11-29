<!-- devkit-stage readiness result=passed attempt=15 commit=c03ee7bc06cb454ff0e20ea49e77fcab3372128b -->
# Readiness review: helper-conductor

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phase 6). No blocker. Two Low notes remain, both for implementation.

Round 15, on c03ee7b, after round 14 (5912aa2, APPROVED). Changed since: phases 4 and 5 (delivered, gates `proof/gate-4.7.txt` and `proof/gate-5.8.txt`, the latter `suite: 76 files, 4473 tests, 4470 pass, 0 fail`), the merge of `origin/multi-roadmaps` (`ce6a9466`, which split several test files) and the plan upkeep `c03ee7bc`. `proposal.md`, the spec deltas, `release.md` and `decisions.md` are unchanged in scope. `openspec validate helper-conductor --strict` passes. `openspec/config.yaml` was re-read: the merge changed the Gates rule (a phase gate names `--own-files --direct`, except the last phase's evidence gate, which names `--own-files`) and the grill rule (a roadmap run answers from `standing-answers.md`). Phase 6 is the last phase and task 6.8 names `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`, as the rule asks; task 6.3 covers the grill rule. The `--direct` gates of phases 1 to 5 are already run and ticked.

## 2. Scope validation
Classification: correct. The edits since round 14 are the delivery of phases 4 and 5, the base merge and bookkeeping; no behavior, scope or criterion changed.

## 3. Proposal review
No findings. Unchanged.

## 4. Design review
Claims re-derived against the code at HEAD:
- Phase 5's removals hold: `grep -rn 'devkit-start:\|ticket-unknown\|devkit-roadmap-check:\|roadmap-session-\|roadmap-waits-turn\|roadmap-check-\|session-held-owner\|roadmap-woken' plugins/` and `grep -rln 'devkit-session' plugins/` print nothing (the 5.5 greps that 6.6 reuses). The board keys `queue.turn` and `running.no-session` are gone from non-test code (round 14's L2 is done).
- M1 of round 14 is closed: `running.next-tick` exists in both languages (`change-loop.mjs:391`, `:700`), is used by the board (`roadmap-loop.mjs:508`) and is in D-9's key list (`design.md:749-752`).
- Round 14's L4 is closed: task 6.4 names the `live-check` step and `liveChecked` (`tasks.md:668-672`); the code gives them (`roadmap-loop.mjs:1455`, `run-file.mjs` `liveChecked`).
- `DEVKIT_CLAIM_STALE_MS` (task 6.2) exists in `run-file.mjs:28-32`.
- Round 14's L5 is closed: `proof/gate-5.8.txt` names its three skips (the `compozy-loops` validate tests, no daemon).
- The checks of task 6.6 were run by me on HEAD: `python3 scripts/gen-catalog.py --check` exit 0, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` "21 CompozyOS agents are up to date", `python3 scripts/check.py` "all checks passed", `claude plugin validate .` passed. They are green on the branch.

## 5. Specs review
No findings. The roadmap-coordination scenario for the board row that goes on at the next tick now has its key and words (M1 closed).

## 6. Tasks review
Tasks 1.1 to 5.8 are ticked; 6.1 to 6.8 are open. Tasks 6.1 to 6.5 and 6.7 are conductor tasks (scheduled tasks run on the owner's Mac; the whole suite runs alone, in the background) and say so. Each names its proof file (`proof/run-1.md` to `run-5.md`, `p5-empty-tick.md`) and its failure path with the hook that sees it and the files left; 6.1 holds the stop-and-revise case for a scheduled firing that skips `UserPromptSubmit`, and sends the plan back to the planner, the readiness review and the owner's approval before 6.2. Every AC from 1 to 22 appears in a task. No task bumps a version, edits a CHANGELOG line or numbers an ADR; `release.md` exists. Every task path falls under a real directory. The verifier writes `evidence.md` after 6.8, in line with the pr-verifier ordering rule. I did not run the whole suite (the long command, 6.7).

## 7. Omissions
No blocker. Two Low notes below.

## 8. Notes
- L1. Low, Fix during implementation: `design.md:22-27` and `:279-285` still cite base-time anchors for code phases 5 and 2 have since moved or removed (`updateRun (:742)` and `LOCK (:728)` at `:25-26`, now `roadmap-loop.mjs:541` and `:527`; `limitOf` read "at `roadmap-loop.mjs:723`", which still holds). They read as "today at `6f03a57`" in the Context part, so they mislead only a reader who takes them as HEAD. Re-point or date them in the commit of the next base merge (CLAUDE.md).
- L2. Low, Fix during implementation: the tasks header (`tasks.md:3-7`) is dated by merges and is fine; but 6.7's whole-suite `suite:` line must be taken after the last merge of the base. If the base moves again before the delivery, 6.7 and the `--own-files` row of 6.8 are taken again (config Gates rule: "a passing row after every base merge that stales the evidence"). The conductor should merge `origin/main` once, before 6.7, and not after.

## 9. Mandatory questions
1. Problem defined: yes. 2. Measurable: yes, 22 criteria, each with a test or a proof file. 3. Error behaviors: yes (each conductor task names the hook that sees the failure and the files left). 4. Edge cases: yes (stale claim, refused schedule, missing notification tool, machine split). 5. Dependencies: clear; phases 1 to 5 are delivered and gated. 6. Contracts: yes. 7. Two developers differing: no material point. 8. Implicit decisions: none found. 9. Tasks deliver the outcome: yes. 10. Discovered too late: the host's handling of a scheduled firing (held by 6.1's stop case) and a base move after 6.7 (L2).

## 10. Top 5 likely production failures
1. A scheduled firing skips `UserPromptSubmit` and costs a model call. Prevention: 6.1's stop case before 6.2.
2. The host refuses `*/5 * * * *`; 6.1 records it in `decision.md` and the owner decides.
3. A tick's stage agent loses its session and leaves no stage file; the next tick must take the claim over. Prevention: 6.2 with `DEVKIT_CLAIM_STALE_MS`.
4. An archive pull request merges before its live documents' tests pass. Prevention: the `live-check` step, proved in 6.4.
5. The whole suite is run while another suite or the train's gate runs, so the `suite:` line is not alone. Prevention: 6.7 alone, `uptime` beside it.

## 11. False-completeness check
None found for phase 6. Each task names the file, the observation and the check.

## 12. Final conclusion
- Can we start? Yes, phase 6, in order: 6.1 first (its stop-and-revise case gates 6.2 onward), 6.6 can run any time, 6.7 after the last base merge.
- What must be fixed? Nothing before implementation. L1 and L2 in the next base-merge commit.
- Main risk if ignored? L2: a stale whole-suite row after a late base merge.
