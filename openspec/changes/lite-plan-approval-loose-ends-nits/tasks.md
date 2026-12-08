<!-- devkit-stage tasks result=passed attempt=1 commit=d7ebeca4428460573808ca58bde416eea4f02070 -->
# Tasks

Change: `lite-plan-approval-loose-ends-nits` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech
spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)).
Plan base: `d7ebeca4` on `origin/main` `39107512`. Script: `devkit-lite`, flow 3 (no `design.md`: the
how is below, H-1 to H-3).

Work only in this change's worktree, on its branch. The files edited outside
`openspec/changes/lite-plan-approval-loose-ends-nits/` are exactly:
`plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and
`plugins/openspec/hooks/change-loop-compozy-record.test.mjs`. `change-loop.mjs`, `flow-check.mjs`,
`guard.mjs`, every fixtures module, `deliver-check-items.test.mjs`, every other test file, every
`flow.json` and `flows/<n>.json` and `scripts/test-map.json` are never edited. No file is added under the
suite's folders, so the map needs no edit (task 1.1 checks it). No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release.

Every run is a background command of the tool (never a shell `&`), on the fake git (no
`DEVKIT_SUITE_GIT`), through `node scripts/test-suite.mjs` (never a bare `node --test`), prefixed
`TMPDIR=/var/tmp` where the machine's notes ask it; it starts only when
`pgrep -f "[s]cripts/test-suite.mjs"` finds no other suite and records `uptime` beside it. The gate is
written without the prefix. Proof files are saved, as printed and with home paths redacted, under
`openspec/changes/lite-plan-approval-loose-ends-nits/proof/`, each section headed
`# <command> at <git rev-parse HEAD>` and ended `# exit <code>`. End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.4, 1.5 |
| AC-2 | 1.2, 1.4, 1.5 |
| AC-3 | 1.3, 1.4, 1.5 |
| AC-4 | 1.1, 1.4, 1.5 |

## The how

**The callers and the pins (searched at the plan base).** `grep -rn "changeApproval\|readsByPlan"
plugins scripts --include=*.mjs` finds:

| Caller | Site | Reads | After this change |
|---|---|---|---|
| `change-loop.mjs` facts of the decide call | line 1811, `approval: changeApproval(found.root, dir, { flow, release })` | `decide` reads named fields only: `release`, `readiness` (1352-1354), `ok` (1440), `status`, `recordedPlan`, `recorded` (1608) | gains `kind`, unread; not edited |
| `change-loop.mjs` `acceptDecisions` | lines 2128-2129 | `ok`, `readsByPlan(approval)`, `status`, `recorded`, `noteMoved` | `readsByPlan` reads the kind; not edited |
| `change-loop.mjs` `recordApproval` | lines 3402-3408 | `readiness`, `readsByPlan(approval)` twice, `release` | same; not edited |
| `deliver-check.mjs` `collectState` | line 3887 | stores the answer as `state.approval`; `nextStep` (3510-3529) and `buildReport` (3949) read it | drops `kind` before storing (H-1) |
| `deliver-check-records.test.mjs` | base lines 1041-1076, the two `lite-plan-approval-loose-ends AC-3` tests | deep-equal to `approvalState`, `Object.keys` against `PLAN_KEYS` and `READINESS_KEYS`, `readsByPlan` | five assertions gain `kind` (H-2) |

Tests that pin the answer's keys, searched by key name (`PLAN_KEYS`, `recordedPlan`,
`Object.keys(...approval)`, `readsByPlan`, `.approval`): `deliver-check-records.test.mjs` 71-99
(`approvalState` and `state().approval`, line 77) and 953-1031 (`PLAN_KEYS`, the T4 tests on
`approvalState`), `deliver-check-items.test.mjs` 1632 (`j.approval` deep-equal), 1719
(`Object.keys(report.approval)`) and 1784 (`s.approval` null). None calls `changeApproval`; each reads
`approvalState` or `collectState`'s `state.approval`, which keeps its keys (H-1), so none is edited (AC-4).
Hand-built approval objects (`change-loop-compozy.test.mjs` 953, 954 and 1621,
`change-loop-guard-modes.test.mjs` 611, `change-loop-next.test.mjs` 504, `delivery-models-fixtures.mjs`
69, `delivery-train-archives.test.mjs` 368, `deliver-check-records.test.mjs` 550) feed `decide` or
`nextStep`, which never call `readsByPlan`; `change-loop-compozy-fixtures.mjs`, `roadmap-loop-fixtures.mjs`,
`train-head-scratch-fixtures.mjs` and `train-head.test.mjs` call `approvalState` directly. None is read as
readiness by the new rule, and none is edited.

**H-1 The kind (AC-1, AC-4).** In `plugins/openspec/hooks/deliver-check.mjs`:

- `changeApproval` keeps its signature and its `askedOnly` `null`; otherwise it returns
  `{ ...approvalState(dir, { release, byPlan: asksPlan }), kind: asksPlan ? 'plan' : 'readiness' }`, so
  `kind` is the last key and `approvalState`'s keys keep their order. Its comment gains one sentence: the
  answer names its reading in `kind`.
- `readsByPlan = (answer) => answer?.kind === 'plan'`; its comment says it reads the kind
  `changeApproval` set, never a field of `approvalState`'s answer (an answer with no `kind`, as
  `approvalState` returns, reads `false`).
- `collectState`: `const asked = changeApproval(root, dir, { release: releaseFacts(root, id, facts).applies,
  askedOnly: true });` then `const approval = asked && Object.fromEntries(Object.entries(asked).filter(([k]) => k !== 'kind'));`
  with a comment that the state and the report keep `approvalState`'s keys (AC-4). The rest of the
  function (`approval,`, `plan: approval ? planRevision(dir) : null`) is unchanged.
- `approvalState`, `planApprovalReason`, `noteMoved` and `nextStep` are not edited.

**H-2 The `changeApproval` tests (AC-1, AC-2).** In `plugins/openspec/hooks/deliver-check-records.test.mjs`.
Invariant: `changeApproval`'s answer is `approvalState`'s plus the kind of its reading, `'plan'` exactly
when the flow is the short script's with an approval (`isLiteApprovalFlow`), whatever else the flow
declares, and `readsByPlan` reads that kind only. Layer: the checker's approval reader
(`deliver-check.mjs`). Suite: deliver-check-records.

- Edited, in the two `lite-plan-approval-loose-ends AC-3` tests (names unchanged), exactly five
  assertions, base lines 1046, 1047, 1054, 1055 and 1062: `approvalState(dir, { byPlan: true })` becomes
  `{ ...approvalState(dir, { byPlan: true }), kind: 'plan' }`; `PLAN_KEYS` becomes `[...PLAN_KEYS, 'kind']`;
  `approvalState(dir)` becomes `{ ...approvalState(dir), kind: 'readiness' }`; `READINESS_KEYS` (twice)
  becomes `[...READINESS_KEYS, 'kind']`. The block's `//` header gains one line naming the kind. No
  other line of the file is removed or changed.
- New, after the second of those tests, one test named `lite-plan-approval-loose-ends-nits AC-1 AC-2
  changeApproval: a flow with both a readiness and the short script's approval reads by plan; a readiness
  answer with a plan field still reads as readiness`, with a `//` header stating the invariant, layer and
  suite above. On `approvedLite()` pinned `devkit-lite` 3: (a) `both` is `keptFlow(3)` with a stage
  `{ id: 'readiness', role: 'plan-readiness-reviewer', source: 'artifact', file: 'readiness.md', part:
  'plan' }` inserted right before its `approval` stage; `DC.changeApproval(t.root, dir, { flow: both })`
  deep-equals `{ ...approvalState(dir, { byPlan: true }), kind: 'plan' }`, its `ok` is true,
  `readsByPlan` is true, and the same with `askedOnly: true`; (b) pinned `devkit` 2, `full =
  DC.changeApproval(t.root, dir)` has `kind` `'readiness'`, and `DC.readsByPlan({ ...full, plan:
  'sha256:0123456789ab' })` is false; (c) `DC.readsByPlan(approvalState(dir, { byPlan: true }))` is false
  (no `kind`: the rule reads no key of `approvalState`'s answer) and `DC.readsByPlan(undefined)` is false.
  On the old code (a) fails on `kind` and (b) on the key-presence rule.

**H-3 The `recordApproval` refusal test (AC-3).** In
`plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, right after the test `change-loop compozy
record-approval: refused while the readiness review is due, with approval.md absent or unchanged`, one test
named `lite-plan-approval-loose-ends-nits AC-3 record-approval: a full-script approval asked with no
readiness.md is refused and writes no approval.md`. `//` header: Invariant: `record-approval` on a change
read by readiness (`changeApproval`'s `kind` `'readiness'`) writes nothing when `readiness.md` is absent,
even when the loop asks the approval (ADR 0052 decision 3's other side: only the short script's approval
needs no `readiness.md`). Layer: the loop's record steps (`recordApproval`). Suite:
change-loop-compozy-record. Fixture: `planChange({ have: ['requirements', 'proposal', 'specs', 'design',
'tasks'] })` (the full script, no `readiness.md`) and an `openspec` runner built from `makeOpenspec(root,
cleanEnv)` (a new import from `./flow-check.mjs`) that passes every call through and, for `status`,
rewrites the `readiness` artifact's `status` to `skipped` in the JSON it returns. Steps: (1)
`DC.changeApproval(root, join(root, 'openspec', 'changes', 'feat')).kind` is `'readiness'` (red on the
old code); (2) `main(['next', '--change', 'feat', '--lang', 'en', '--view', 'compozy'], { cwd: root, env:
cleanEnv, openspec })` parses to `kind` `approval` and `stage` `approval` (the run asks it); (3)
`main(['record-approval', '--change', 'feat', '--words', 'go', '--lang', 'en'], { cwd: root, env: cleanEnv,
openspec })` exits 3 and its stdout and stderr match `/the plan has no readiness\.md to approve/`; (4)
`approval.md` does not exist and `treeOf(root)` equals the tree taken before step 3. A scratch run of
steps 2 to 4 at the plan base gave exit 3, that error and no `approval.md`.

Risks: (1) a consumer of `state.approval` or the report sees `kind` (LOW × MEDIUM): `collectState`
drops it and the unedited AC-4 pins (`deliver-check-records.test.mjs` 77, `deliver-check-items.test.mjs`
1632 and 1719) fail if it leaks. (2) A caller passes a hand-built answer to `readsByPlan` and now reads
readiness (LOW × MEDIUM): the grep above finds no such caller; H-2 (c) pins the rule. (3) The loop stops
asking the approval in H-3's fixture after a later base merge (LOW × LOW): step 2 asserts the view first,
so the test fails at its fixture, not at the refusal. Estimate: 1.5 / 2.5 / 4 hours (code 0.5, tests 1,
gate and evidence 1).

## 1. The kind, its readers and the two tests (phase 1)

- [x] 1.1 Check the map and the base (AC-4): `node -e` over `scripts/test-map.json` shows `files` and
  `direct` keys for `plugins/openspec/hooks/deliver-check.mjs` whose `direct` list holds
  `deliver-check-records.test.mjs` and `deliver-check-items.test.mjs`, and both edited test files are
  suite test files (each selects itself); save it, with `grep -rn "changeApproval\|readsByPlan"
  plugins scripts --include=*.mjs`, in `proof/base.txt`. Check: every key is present and
  `git diff --quiet -- scripts/test-map.json` exits 0.
- [x] 1.2 Red half of H-2 (AC-1, AC-2): edit the five assertions and write the new test in
  `plugins/openspec/hooks/deliver-check-records.test.mjs` as H-2 states, then run
  `node scripts/test-suite.mjs --test-name-pattern="^lite-plan-approval-loose-ends"
  plugins/openspec/hooks/deliver-check-records.test.mjs`, saved in `proof/red-records.txt`. This run is
  expected to fail; it is no gate. Check: the section ends `# exit 1`, the failures name `kind` and the
  `readsByPlan` of the readiness answer with a `plan` field; `git diff -U0 origin/main --
  plugins/openspec/hooks/deliver-check-records.test.mjs` removes exactly the five base lines H-2 names.
- [x] 1.3 Red half of H-3 (AC-3): write the test of H-3 in
  `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, then run `node scripts/test-suite.mjs
  --test-name-pattern="^lite-plan-approval-loose-ends-nits"
  plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, saved in `proof/red-record-approval.txt`.
  This run is expected to fail; it is no gate. Check: the section ends `# exit 1` on step 1's `kind`;
  `git diff -U0 origin/main -- plugins/openspec/hooks/change-loop-compozy-record.test.mjs` shows added
  lines only.
- [x] 1.4 The kind and `collectState` (AC-1, AC-2, AC-3, AC-4): edit
  `plugins/openspec/hooks/deliver-check.mjs` as H-1 states. Check: the runs of 1.2 and 1.3 again, saved in
  `proof/green-records.txt` and `proof/green-record-approval.txt`, end `# exit 0`; `grep -n
  "hasOwn(answer, 'plan')" plugins/openspec/hooks/deliver-check.mjs` prints nothing; `git diff --quiet
  origin/main -- plugins/openspec/hooks/change-loop.mjs plugins/openspec/hooks/deliver-check-items.test.mjs`
  exits 0; all saved in `proof/greps.txt`.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1, AC-2,
  AC-3, AC-4), run right after a merge of `origin/main`; its output saved as `proof/gate-phase-1.txt`, and
  its `selected` and `suite:` lines are its own `pass` row in `evidence.md`.

## Workflow follow-up

- The delivery reads `release.md` (`devkit-openspec: patch`): it writes the version, the `CHANGELOG.md`
  entry and the CI pins at the merge.
- The train runs the whole suite on real git at the merge.
