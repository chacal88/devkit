<!-- devkit-stage tasks result=passed attempt=4 commit=ed398aab8aa2d3eeb215b3f39bf63d8568b9653e -->
# Tasks

Change: `push-after-refused-commit` · Date: 2026-12-05 · Owner: Kaue (chacal88) · Base: the branch at
`ed398aab` (`main` at `4cdd24e1`) · PRD / tech spec: n/a (`proposal.md`, `design.md`, `decisions.md`,
`release.md`, the three deltas under `specs/`; the record `docs/adr/push-after-refused-commit.md`, cited
`ADR [push-after-refused-commit]`)

Every name, text, command and test is in `design.md` (D-1 to D-11; the tests T1 to T19 of D-10, the
real runs R1 to R8 of D-11). The implementer copies them and makes no design choice; a case the design
does not settle stops the task and goes to the coordinator. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or numbers an ADR: the delivery writes them from `release.md`
(ADR 0034). Run every test file through `node scripts/test-suite.mjs`, never bare `node --test`; on the
Avell prefix every test command with `TMPDIR=/var/tmp` and put fnm v26's `bin` first on `PATH` for
`openspec`. Run each gate as a background command of the tool (never with a shell `&`), with no other
suite running on the machine, and save its output, as printed, under
`openspec/changes/push-after-refused-commit/proof/`. No whole-suite run. Leave no scratch file in the
tree, and end every task with `git status --short`.

**Edited** (`proposal.md` lists every function): `deliver-check.mjs` (`REFUSED_DIR`, `refusedCommits`,
`collectState`, `nextStep`), `change-loop.mjs` (`MESSAGES.en`, `MESSAGES['pt-BR']`, `decide`'s
`buildPart`), `commit-and-pr.md` (step 3, Escalate) and its two copies with one manifest line,
`ship-change/SKILL.md` (`## Stops`), `docs/openspec-flow.md` (`**Attribution.**`), ADR 0017's header,
`scripts/test-map.json`, four existing test files (`change-loop-next`, `change-loop-remote-state-budget`, `test-suite`'s two map pins and `roadmap-board`) and one new one. **Not edited**: `conduct-check.mjs`,
`guard.mjs`, `merge-setup.mjs`, `scripts/git-fake.mjs`, `openspec/config.yaml`, the `devkit` skill, any
line `coordination-cleanup` touches.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `refusal-leaves-a-marker` | 2.3, 2.4, 3.2 |
| AC-2 | `change-held-before-any-step` | 1.1, 1.2, 2.1, 2.2, 3.2 |
| AC-3 | `archive-held` | 1.1, 1.2, 3.2 |
| AC-4 | `push-support-held` | 1.1, 1.2, 3.2 |
| AC-5 | `stale-marker-ignored` | 1.1, 1.2, 3.2 |
| AC-6 | `message-says-what-and-which` | 2.1, 2.2, 3.2 |
| AC-7 | `accepted-commit-as-today` | 1.1, 1.2, 3.2 |
| AC-8 | `three-files-alone` | 1.1, 1.2, 1.3 |

## 1. The delivery checker (phase 1)

- [x] 1.1 Tests first: create `plugins/openspec/hooks/refused-commit.test.mjs` with T1 to T11 of `design.md` D-10 (names `push-after-refused-commit T<n> ...`, `tmpFolder` and the helpers of `test-fixtures.mjs`, `deliver-check-fixtures.mjs`, `deliver-check-archive-fixtures.mjs` and `delivery-models-fixtures.mjs`; `deliver-check.mjs` read as `import * as D`, so a missing export fails each test and not the file's load), and in the same commit add the file to `scripts/test-map.json` under the five keys of D-9. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` runs T1 to T11: T1 to T10 each fail on their own assertion and none on a load error, and T11 passes (it guards the imports, which already hold on the base); output in `proof/1.1-red.txt`; `grep -c 'plugins/openspec/hooks/refused-commit.test.mjs' scripts/test-map.json` prints `5`.
- [x] 1.2 `deliver-check.mjs`: `REFUSED_DIR`, `FULL_SHA` and `refusedCommits` (D-2) after `headInBase`; the `refused` read and field in `collectState` (D-3); the first row of `nextStep` (D-4). No `import` line changes. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` green for T1 to T11; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs | grep '^[-+]import'` prints nothing.
- [x] 1.3 The same file on real git (ADR 0041). Check: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` green, output in `proof/1.3-real-git.txt`.
- [x] 1.3a The map's two pins (D-9): add `'refused-commit'` to `KEPT_HUB_READERS['plugins/openspec/hooks/deliver-check.mjs']` and to `DIRECT_ENTRIES['deliver-check.mjs']` in `plugins/openspec/hooks/test-suite.test.mjs` (invariant, layer and suite as D-9 names them). Check: `node scripts/test-suite.mjs --test-name-pattern="^(test-map-hub-links AC-4|fast-suite AC-8)" plugins/openspec/hooks/test-suite.test.mjs` green, output in `proof/1.3a-pins.txt`.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; output in `proof/gate-1.txt`.

## 2. The loop, the agent and the documents (phase 2)

- [x] 2.1 Tests first: T16 to T18 of D-10 in `plugins/openspec/hooks/change-loop-next.test.mjs`, after the test "change-loop decide: B14b ..."; T19, the `refused-commit` case, in the table of "change-state AC-3 state: each blocked reason decide gives ..." of `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, after its `'pr-problem'` case, with the comment `// push-after-refused-commit T19: the blocked reason of a refused commit.` (invariant, layer and suite as D-10 names them). Check: `node scripts/test-suite.mjs --test-name-pattern="^(push-after-refused-commit T1[678]|change-state AC-3 state: each blocked reason)" plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` shows T16 to T18 and the `refused-commit` case failing, output in `proof/2.1-red.txt`.
- [x] 2.2 `change-loop.mjs`: the key `blocked-why.refused-commit` in `MESSAGES.en` and `MESSAGES['pt-BR']`, texts of D-6, and the guard at the top of `decide`'s `buildPart` (D-6). `ROWS`, `BLOCKED_STEP`, `OWNER_STEP`, `CHECK_BEFORE`, `BRIEFS` and the imports unchanged; the edit is added in place, no code moved, renamed or reformatted (`coordination-cleanup` edits the same file). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs` green (the last runs "a blocked line renders every blocked reason" over the new key with `BLOCKED_PARAMS` unedited).
- [x] 2.3 Tests first: T12 to T15 of D-10 in `refused-commit.test.mjs`. Check: `node scripts/test-suite.mjs --test-name-pattern="^push-after-refused-commit T1[2345]" plugins/openspec/hooks/refused-commit.test.mjs` shows the four failing, output in `proof/2.3-red.txt`.
- [x] 2.4 The agent (D-7): `plugins/core/agents/commit-and-pr.md` step 3's "Confirm after the commit" bullet and Escalate's trailer bullet, as D-7 gives them; then `node plugins/compozy/kit/scripts/gen-agents.mjs`; `cp plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md .compozy/agents/commit-and-pr/AGENT.md`; the digest line of `.compozy/kit-manifest.json` set to `sha256:` and `sha256sum .compozy/agents/commit-and-pr/AGENT.md`'s hex. Check: T12, T13 and T15 green; `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0; `cmp plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md .compozy/agents/commit-and-pr/AGENT.md` exits 0; `node scripts/test-suite.mjs --test-name-pattern="^commit-trailer-block AC-" plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` green (T9 and T14 unedited).
- [x] 2.5 The documents (D-8): the `## Stops` bullet of `plugins/openspec/skills/ship-change/SKILL.md`, the sentence of the `**Attribution.**` paragraph of `docs/openspec-flow.md`, the `- Amended by` line of `docs/adr/0017-a-change-state-is-derived-in-one-place.md`. Check: T14 green; `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` green (its `## Stops` test); `python3 scripts/check.py` exits 0.
- [x] 2.6 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; output in `proof/gate-2.txt`.

## 3. Real runs and the evidence gate (phase 3)

- [x] 3.1 Conductor: have `devkit-core:commit-and-pr` commit the work of phases 1 and 2 (commit only, no push), with the session's attribution block. Check: `git status --short` lists no path outside `openspec/changes/push-after-refused-commit/`, and `git log -1 --format='%(trailers)'` names the session's line.
- [x] 3.2 Conductor: the real runs R1 to R8 of `design.md` D-11, in that order, after the probe, in the scratch folder under `/var/tmp`, with the fake `gh` and the scratch bare origins only, each with the setup, prompt file and block its row gives; their files under `openspec/changes/push-after-refused-commit/proof/` (`run-probe.jsonl`, `prompt-R<n>.txt`, `run-R<n>.jsonl`, `next-R<n>-<lang>.json`, `next-R<n>-base.json` (R5 as `next-R5a-...`, `next-R5b-...`, `next-R5c-...`, one per sub-state), `R<n>-marker.txt`, `R<n>-remote.txt`, `R<n>-reflog.txt`, `R<n>-trailers.txt`, `gh-calls.log`, `checks.txt`); then the scratch folder removed. Check: `proof/checks.txt` reads `conditions not met: 0` for R1 to R8; R1's marker holds both missing lines; R6 shows the declared limit (`marker not written`, no `refused-commit`); R8 shows no marker and no check run. No case is retried with broader permissions: a denied case stays in its stream, is named in `checks.txt` as not proven, and is reported to the coordinator.
- [x] 3.3 Conductor: have `devkit-core:commit-and-pr` commit the files of 3.2 (commit only, no push), the commit holding only `openspec/changes/push-after-refused-commit/proof/`. Check: `git status --short` is empty.
- [x] 3.3a The fix found while fixing the train head failure (the implementer ran further test files; this test was already red on the branch once D-8's ADR 0017 line was added, and the train head and gate outputs do not name it): the test "T-21 ADR 0017's header is amended by the coordination-panels record, after its other Amended by lines and before the helper-conductor one" of `plugins/openspec/hooks/roadmap-board.test.mjs` takes a later record's `- Amended by` line below the 0042 and 0044 lines (numbered above 0044, or in its slug form, as D-8's line is) instead of requiring those two to be the header's last. Invariant: ADR 0017's header keeps its earlier Amended by lines, then the coordination-panels line, then the helper-conductor line. Layer: the header of `docs/adr/0017-a-change-state-is-derived-in-one-place.md`. Suite: `roadmap-board.test.mjs`. The selective gates do not select it: `scripts/test-map.json` has no key for `docs/adr/0017-a-change-state-is-derived-in-one-place.md`, so an edit of that file selects no test in either tier (checked with `selectTests`), and the map is not edited for it. In the same commit, T14 of `refused-commit.test.mjs` holds the flow page's closing citation in both forms, `(ADR [push-after-refused-commit])` on the branch and the numbered one after the join, rather than only D-8's slug text. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` green, output in `proof/roadmap-board.txt`.
- [x] 3.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check && claude plugin validate .` green; output in `proof/gate-3.txt`; covers AC-1 to AC-8 before the verifier's run.

## Workflow follow-up

- Known limit, declared in `proposal.md` `## Workflow follow-up`: a refusal whose marker the agent could
  not write lives only in its reply; R6 records it. Not a task of this change.
- AC-2's "before any other step" is the delivery checker's next step and the loop's build part
  (`design.md` D-6); the plan part and `accept-decisions`, which hand no work to the commit agent and
  push nothing, are not held.
- The delivery's `verify` runs this change's `train head` step (ADR 0046: the change adds
  `docs/adr/push-after-refused-commit.md`); its row, the selective gate rows (each with its `selected`
  and `suite:` lines) and the real runs of 3.2 are in `evidence.md` before review round 1.
- When the installed devkit-openspec cannot read this branch's `flow.json`, `next` is asked of this
  worktree's own `plugins/openspec/hooks/change-loop.mjs` (`CLAUDE.md`).
- `coordination-cleanup` is in flight on `change-loop.mjs`, `deliver-check.mjs`'s comments,
  `scripts/test-map.json` and tests; whichever lands second merges `main` once before its final evidence
  and review, keeping both sides; after that merge T18 is run again by name.
