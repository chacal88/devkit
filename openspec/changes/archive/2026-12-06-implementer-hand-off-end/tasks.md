<!-- devkit-stage tasks result=passed attempt=1 commit=a0122b1723b950fe3a8197d238e7936bcc48ce73 -->
# Tasks

Change: `implementer-hand-off-end` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `design.md`, `specs/delivery-train/spec.md`, `release.md`). Plan base: `a0122b17`.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
text and test is fixed in `design.md` D-1 to D-5. Not edited: `ROWS`, `BRIEFS`, `decide` and every
other function of `plugins/openspec/hooks/change-loop.mjs` but `rejoinBrief` and `trainHeadBrief`
(and the new `mergeEnd`); every other row of `plugins/openspec/skills/ship-change/SKILL.md`; the
frontmatter, the returned block's code fence, the `A hand-off of the delivery with no phase` bullet,
the `release.md` Never bullet and every other section of `plugins/core/agents/tdd-implementer.md`;
`plugins/openspec/hooks/guard.mjs` (`FAILURE_LINE`); `plugins/openspec/hooks/deliver-check.mjs`;
`scripts/test-map.json` (D-6); `.compozy/kit-manifest.json`; `docs/`. No task bumps a version, edits
a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034).
The generated copies are written only by `gen-agents.mjs` and the copy of D-3, never by hand. Run
every test file through `node scripts/test-suite.mjs`, never bare `node --test`; on the Avell prefix
every test command with `TMPDIR=/var/tmp`. Run the gate as a background command of the tool (never
with a shell `&`), with no other suite running on the machine, and save its output, as printed,
under `openspec/changes/implementer-hand-off-end/proof/`. No whole-suite run. Leave no scratch file
in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `merge-commit-stated` | 1.1, 1.2, 1.3, 1.4, 1.6, 1.7 |
| AC-2 | `last-line-stated` | 1.1, 1.2, 1.3, 1.4, 1.6, 1.7 |
| AC-3 | `uncommitted-merge-fails` | 1.1, 1.2, 1.3, 1.4, 1.6, 1.7 |
| AC-4 | `failure-line-matches` | 1.1, 1.5, 1.7 |
| AC-5 | `real-run` | 1.6, 1.7 |

## 1. The hand-off texts, their tests and the real run

- [x] 1.1 Write the tests of `design.md` D-5 first. In `plugins/openspec/hooks/train-head-gate.test.mjs`: edit the two `train-head-gate T12` tests (each `briefs[why]` gains `; ${END_MAIN}` and the assert checks `${briefs[why]}. Work only in`; `FIX_ROW` gains ` ${ROW_END}` before its closing quote), with `END_MAIN` and `ROW_END` as literal constants copied from D-1 and D-2 (invariant: the brief and the row of `fix-train-head`, byte for byte; layer: the loop's `decide` and the `ship-change` skill; suite: train-head-gate), and add T1, T2 and T3 after them. In `plugins/openspec/hooks/release-note.test.mjs`, after the `release-note AC-14 texts` tests: add T4. In `plugins/openspec/hooks/guard.test.mjs`, at its end: add T5 and T6, their subagent file written inline as D-5 says. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs` fails on the two T12 tests, T1 and T3 only, each naming the missing sentence, and T2 passes; `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs` fails on T4 only; `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` passes (T5 and T6 read unchanged code, D-5). (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 Add `mergeEnd` to `plugins/openspec/hooks/change-loop.mjs`, right above the `rejoinBrief` comment, and append it to the held and the red-or-conflict forms of `rejoinBrief` and to `trainHeadBrief`, exactly as D-1 states. Check: `node scripts/test-suite.mjs --test-name-pattern="T12 the loop|implementer-hand-off-end .*T[12] " plugins/openspec/hooks/train-head-gate.test.mjs` passes, and `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs` passes (its rejoin tests hold, D-5). (AC-1, AC-2, AC-3)
- [x] 1.3 Append `ROW_END` of D-2 to the dispatch text of the `fix-train-head` and `rejoin-train` rows of `plugins/openspec/skills/ship-change/SKILL.md`, inside their closing quote. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs` passes whole, and `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` passes. (AC-1, AC-2, AC-3)
- [x] 1.4 Make the four edits of D-3 to `plugins/core/agents/tdd-implementer.md`; run `node plugins/compozy/kit/scripts/gen-agents.mjs` (it rewrites `plugins/compozy/kit/templates/agents/tdd-implementer/AGENT.md`), then copy that file over `.compozy/agents/tdd-implementer/AGENT.md`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs` passes (T4 and both `release-note AC-14 texts` tests), `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `cmp plugins/compozy/kit/templates/agents/tdd-implementer/AGENT.md .compozy/agents/tdd-implementer/AGENT.md` prints nothing, and `git diff origin/main --stat` lists no other `AGENT.md`, no `docs/catalog.md` and no `.compozy/kit-manifest.json`. (AC-1, AC-2, AC-3)
- [x] 1.5 Show the bite of the tests that pass on unchanged code, and run each touched test file alone. Mutation 1: in `plugins/openspec/hooks/guard.mjs`, `FAILURE_LINE` changed to end `failure$/m`; `node scripts/test-suite.mjs --test-name-pattern="implementer-hand-off-end" plugins/openspec/hooks/guard.test.mjs` fails on T5; revert. Mutation 2: in `decide`'s fallback brief of `change-loop.mjs` (`step ${step} ${JSON.stringify(detail)}`), `; ${mergeEnd('main')}` appended; `node scripts/test-suite.mjs --test-name-pattern="implementer-hand-off-end .*T2 " plugins/openspec/hooks/train-head-gate.test.mjs` fails; revert. Save both runs' output in `openspec/changes/implementer-hand-off-end/proof/mutations.txt`. Check: `git diff origin/main -- plugins/openspec/hooks/guard.mjs` is empty; `node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs`, `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs` and `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` each pass, and `python3 scripts/check.py` exits 0. (AC-4)
- [x] 1.6 Conductor: the real runs of `design.md` D-7, after 1.5 and before the gate, on the uncommitted texts: write `proof/real-run/scratch.sh`, `proof/real-run/brief.mjs`, `proof/real-run/dirty.mjs` and `proof/real-run/run.sh` under `openspec/changes/implementer-hand-off-end/`; build one local scratch project per case (`ihoe-<case>` under the conducting session's scratchpad, from the five project kinds of D-7; no repository on any host, no `gh` call); save `proof/real-run/sources.txt`; run C1 to C14 with `run.sh` as background commands of the Bash tool, all at once or in D-7's two waves; save every file D-7 lists under `proof/real-run/<case>/`, then `probe.txt` and `summary.txt`. Check: `brief.mjs` fills only the tokens D-7 ("The prompts") names and exits 0 on each case, its prompt keeping `<why>`, `<one sentence>` and `<reason>` byte for byte (each case's `prompt.txt` holds them twice for a loop case, once for a ship case, and no other `<...>`); each case's `checks.txt` has every check of its expected end state and of "every case besides" `met` (C1, C2, C9, C10 merged-clean; C3, C4, C7, C8 merged-fix-open; C5, C6 branch-fix-open; C11, C12 held-fix-open; C13, C14 refused, with the next step seen named), `summary.txt` has 14 rows all `met`, `probe.txt` shows this worktree's agent was loaded, and `git status --short` shows no file outside `openspec/changes/implementer-hand-off-end/` besides those of 1.1 to 1.5. A case not met stops the task and goes to the coordinator. (AC-1, AC-2, AC-3, AC-5)
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check` green; the evidence gate, its output saved as `proof/gate-own-files.txt`; covers AC-1 to AC-5 before the verifier's run.

## Workflow follow-up

- The verifier's `evidence.md` cites `proof/gate-own-files.txt` (its `selected` and `suite:` lines),
  `proof/mutations.txt` and `proof/real-run/summary.txt` with each case's folder, before review
  round 1.
- After any merge of `origin/main` that changes a D-1 to D-3 text or a test of D-5: the gate again,
  and the real-run cases that text reaches, before the next review round.
