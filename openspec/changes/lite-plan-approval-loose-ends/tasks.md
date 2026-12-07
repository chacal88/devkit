<!-- devkit-stage tasks result=passed attempt=1 commit=b0b4daa47d0033ad1dac094df0f81402eb5e09e1 -->
# Tasks

Change: `lite-plan-approval-loose-ends` · Date: 2026-12-07 · Owner: the repository owner · PRD / tech
spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)).
Plan base: `b0b4daa4`, equal to `origin/main` when written. Script: `devkit-lite`, flow 3 (no
`design.md`: the how is below, H-1 to H-4).

Work only in this change's worktree, on its branch. The files edited outside
`openspec/changes/lite-plan-approval-loose-ends/` are exactly:
`plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/change-loop.mjs`,
`plugins/openspec/schemas/devkit-lite/schema.yaml`, `openspec/schemas/devkit-lite/schema.yaml`,
`plugins/openspec/hooks/deliver-check-records.test.mjs`, `plugins/openspec/hooks/guard.test.mjs` and
`plugins/openspec/hooks/change-loop-compozy.test.mjs`. `guard.mjs`, `flow-check.mjs`, every `flow.json`
and `flows/<n>.json`, `scripts/released-flows.json`, `scripts/test-map.json`, every fixtures module and
every other test file are never edited. No file is added under the suite's folders, so the map needs no
edit (task 1.1 checks it). No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an
ADR: `release.md` carries the release.

Every run is a background command of the tool (never a shell `&`), on the fake git (no
`DEVKIT_SUITE_GIT`), through `node scripts/test-suite.mjs` (never a bare `node --test`). On the Avell
each run is prefixed `TMPDIR=/var/tmp`, starts only when `pgrep -f "[s]cripts/test-suite.mjs"` finds no
other suite, and records `uptime` beside it. The gates are written without the prefix. Proof files are
saved, as printed, under `openspec/changes/lite-plan-approval-loose-ends/proof/`, each section headed
`# <command> at <git rev-parse HEAD>` and ended `# exit <code>`. End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 2.1, 2.5 |
| AC-2 | 1.3, 1.4, 1.5, 2.5 |
| AC-3 | 1.2, 1.3, 1.4, 1.5, 2.4, 2.5 |
| AC-4 | 2.2, 2.5 |
| AC-5 | 2.3, 2.5 |

## The how

**H-1 The helper (AC-2, AC-3).** In `plugins/openspec/hooks/deliver-check.mjs`, right after
`noteMoved` (below `approvalState` and `planApprovalReason`), two exports with a `//` header each:

- `changeApproval(root, dir, { flow, release, askedOnly = false } = {})`: `byPlan` is
  `isLiteApprovalFlow(flow)` when the caller passes `flow` (not `undefined`), else
  `asksLiteApproval(root, dir)`. With `askedOnly`, when `byPlan` is false and
  `changeDeclares(root, dir, 'readiness')` is false, it returns `null` (the flow asks no approval).
  Otherwise it returns `approvalState(dir, { release, byPlan })`, passing `release` through as given
  (`undefined` keeps `approvalState`'s own default, the project's `devkit.release_tag`). This call is the
  only `byPlan:` of both files.
- `readsByPlan(answer)`: true when `answer` is not null and has its own `plan` key. `approvalState`'s
  header already states that only a `byPlan` answer carries `plan` and `recordedPlan`; the T4 test
  `approvalState: the default call keeps its four keys` pins that the readiness answer has none.

`guard.mjs` is imported for `isLiteApprovalFlow` too (`asksLiteApproval` and `changeDeclares` are
imported already). `approvalState`'s signature, header and output are not changed. The four sites:

| Site | Today | After |
|---|---|---|
| `change-loop.mjs` facts of `next` (line 1805) | `approvalState(dir, { release: namesReleaseTag(found.root), byPlan: isLiteApprovalFlow(flow) })` | `changeApproval(found.root, dir, { flow, release: namesReleaseTag(found.root) })` |
| `change-loop.mjs` `acceptDecisions` (2122-2124) | `const byPlan = asksLiteApproval(root, located.dir)`, `approvalState(located.dir, { byPlan })`, the refusal branches on `byPlan` | `const approval = changeApproval(root, located.dir)`; the refusal branches on `readsByPlan(approval)`, its reasons unchanged |
| `change-loop.mjs` `recordApproval` (3397-3404) | `const byPlan = asksLiteApproval(st.action.root, dir)`, `approvalState(dir, { release: namesReleaseTag(st.action.root), byPlan })`; `!byPlan && !hash` and `readiness: byPlan ? null : hash` | `changeApproval(st.action.root, dir, { release: namesReleaseTag(st.action.root) })`; both conditions read `readsByPlan(approval)` |
| `deliver-check.mjs` `collectState` (3696-3707) | `const byPlan = !needsReadiness && asksLiteApproval(root, dir)`; `approval:` readiness answer, plan answer or `null`; `plan: needsReadiness \|\| byPlan ? planRevision(dir) : null` | `const approval = changeApproval(root, dir, { release: releaseFacts(root, id, facts).applies, askedOnly: true })`; `approval,`; `plan: approval ? planRevision(dir) : null`; `needsReadiness` kept for its own field |

Why behaviour is unchanged: `isLiteApprovalFlow` is true only for a `devkit-lite` flow with an
`approval` stage, and no `devkit-lite` flow declares `readiness` (flows 1 to 3), so the full script never
reads by plan, as `collectState`'s `!needsReadiness` guard made sure; `collectState` gets `null` exactly
when the flow declares neither `readiness` nor the lite approval (lite flows 1 and 2, `devkit-project`);
the `release` value each site passed is passed unchanged. `change-loop.mjs` drops `approvalState` and
`asksLiteApproval` from its imports (no other use; `isLiteApprovalFlow` stays, used at lines 1355 and
1602) and imports `changeApproval` and `readsByPlan`; the facts comment at line 1318 says
`(deliver-check's changeApproval)`.

The helper test, in `plugins/openspec/hooks/deliver-check-records.test.mjs` after the T4 tests, named
`lite-plan-approval-loose-ends AC-3 ...`. Invariant: `changeApproval` reads a flow 3 `devkit-lite` change
by its plan digest, a full-script change by its readiness, and a flow 1 or 2 `devkit-lite` change never
by plan (null with `askedOnly`); a `flow` the caller passes decides over the pin; `readsByPlan` tells the
two answers apart. Layer: the checker's approval reader (`deliver-check.mjs`). Suite:
deliver-check-records. Cases, on a `shipRepo()` fixture whose `openspec/changes/feat/.openspec.yaml` is
rewritten per case and whose `approval.md` is `planApproval(DC.planDigest(dir))` (the T4 helpers):
(a) `schema: devkit-lite` + `x-devkit-flow: 3`: deep-equal to `approvalState(dir, { byPlan: true })`,
keys `PLAN_KEYS`, `ok` true, `readsByPlan` true; (b) `schema: devkit` + `x-devkit-flow: 2`: deep-equal
to `approvalState(dir)`, keys `['status', 'recorded', 'readiness', 'ok']`, `readsByPlan` false, and the
same with `askedOnly`; (c) `devkit-lite` flow 2 and flow 1: keys `['status', 'recorded', 'readiness',
'ok']`, `readsByPlan` false, and `null` with `askedOnly`; (d) a `flow` passed decides over the pin: on the flow 3 change, `{ flow }` set to the `JSON.parse` of
`plugins/openspec/schemas/devkit-lite/flows/2.json` (read relative to the test file with
`new URL('../schemas/devkit-lite/flows/2.json', import.meta.url)`) reads not by plan, and on the flow 2
change `{ flow }` set to `flows/3.json` read the same way reads by plan; (e) `readsByPlan(null)` is false.

**H-2 The schema version (AC-1).** Line 2 of `plugins/openspec/schemas/devkit-lite/schema.yaml` and of
`openspec/schemas/devkit-lite/schema.yaml` goes from `version: 2` to `version: 3`; nothing else in either
file. At the plan base no test pins `version: 2` of that file (searched: `grep -rn "version: 2"` over the
test files of `plugins/` and `scripts/` finds only unrelated JSON fixtures).

**H-3 The guard test (AC-4).** In `plugins/openspec/hooks/guard.test.mjs`, right after the test
`lite-plan-approval T7 guard: after the approval the main session, tdd-implementer and e2e-tester write
code`, one test named `lite-plan-approval-loose-ends AC-4 guard: an APPROVED approval with a stale or no
Plan line keeps code open`, with a `//` header: Invariant: on a flow 3 `devkit-lite` change the guard
reads only `- Status: APPROVED` from `approval.md` (ADR 0052 decision 2); a `- Plan:` that is not the
plan digest, or none, is the loop's and the checkers' to read (decision 3, the comment of
`liteApprovalViolation`), so it does not close code. Layer: the guard (`liteApprovalViolation`,
`violationFor`). Suite: guard. Two fixtures from the T7 constants: `{ ...lite3, 'approval.md': '#
Plan approval: feat\n\n- Status: APPROVED\n- Plan: sha256:ffffffffffff\n- Date: 2026-12-06\n' }` (a
digest no plan has; T7's `liteApproved` digest `sha256:0123456789ab` is not the digest of that change
either, so the new case names the staleness in its label) and the same with no `- Plan:` line. For each,
for actors `''`, `tdd-implementer` and `e2e-tester`, `edit(root, 'src/a.ts', actor).code` is 0, and the
shell redirect `cat > src/a.js` is 0. This pins existing behaviour, so it has no red half.

**H-4 The CompozyOS ask-path test (AC-5).** In `plugins/openspec/hooks/change-loop-compozy.test.mjs`,
after the test `change-loop compozy view: an empty, cut short or non-JSON record reads as an empty
record`, a local fixture `liteThreeView()` and one test named `lite-plan-approval-loose-ends AC-5
compozy view: a flow 3 lite plan asks the approval, a stale approval asks again, a current one hands the
implementer`, with a `//` header: Invariant: `next --view compozy` on a flow 3 `devkit-lite` change with
its plan written gives `kind: approval` and no agent until `approval.md` records the current plan digest,
then hands `tdd-implementer` (ADR 0052 decision 4). Layer: the CompozyOS view of the loop
(`compozyView` over `next`). Suite: change-loop-compozy. The fixture repeats `liteThreePlan` of
`change-loop-guard-modes.test.mjs` (no fixtures module is edited) with the helpers this file imports
already (`gitRepo`, `git`, `put`, `commitAll`, `head`), `PR_CONFIG` added to its import list from
`./change-loop-fixtures.mjs` and a new line `import { planDigest } from './deliver-check.mjs';`: config
`PR_CONFIG`, files `{ 'package.json': '{ "name": "x", "version": "1.0.0" }\n' }`, branch `feat` switched
to after the first commit, `openspec/changes/feat/.openspec.yaml` `schema: devkit-lite\nx-devkit-flow: 3\n`,
`requirements.md`, `proposal.md`, `specs/s/spec.md` and `tasks.md` (`- [ ] 1.1 a`) each with a passed
header, committed. Steps: (1) no `approval.md`: `viewOf(root)` parses to `kind` `approval`, `stage`
`approval`, `agent` `''`, and `question` starting with `render('en', 'short-plan-written', { id: 'feat'
})`; (2) `approval.md` `- Status: APPROVED` with `- Plan: sha256:000000000000`, committed: `kind`
`approval`, `agent` `''`, `question` starting with `render('en', 'waiting-approval-again', { id: 'feat'
})`; (3) `- Plan:` the current `planDigest(dir)`, committed: `kind` `agent` and `agent` matching
`/tdd-implementer$/`. No run record is written between the steps (`recFile(root)` absent), so no step
reads as a handed key. The first two steps are the cases real-run case 8a of `lite-plan-approval` covered
by hand; this pins existing behaviour, so it has no red half.

Risks: (1) a site's `release` default shifts when the helper forwards it (LOW × MEDIUM): the helper passes
`release` through untouched and `acceptDecisions` keeps passing none; the unedited T9 and release-note
tests cover both. (2) `collectState`'s `null` widens or narrows (LOW × MEDIUM): case (c) of H-1 and the
unedited `deliver-check-items.test.mjs` cover it. (3) The compozy fixture reads another stage than
`approval` because a plan file is missing (MEDIUM × LOW): step (1) asserts `stage` `approval` first.

## 1. The helper and its four call sites (phase 1)

- [ ] 1.1 Check the map and the base: `node -e` over `scripts/test-map.json` shows `files` and `direct`
  keys for `plugins/openspec/hooks/deliver-check.mjs` and `plugins/openspec/hooks/change-loop.mjs`, a
  `files` key for `plugins/openspec/schemas/devkit-lite/schema.yaml`, and the three test files edited
  are suite test files (each selects itself); `openspec/schemas/devkit-lite/schema.yaml` lies outside the
  suite folders and selects nothing. Save the command and output, with `grep -n "byPlan"` of both hooks,
  in `proof/base.txt`. Check: every key is present; no map edit is needed; `git diff --quiet --
  scripts/test-map.json` exits 0.
- [ ] 1.2 Red half of the helper test (AC-3): write the test of H-1 in
  `plugins/openspec/hooks/deliver-check-records.test.mjs` (invariant, layer and suite in its `//`
  header as H-1 states), then run `node scripts/test-suite.mjs
  --test-name-pattern="^lite-plan-approval-loose-ends AC-3"
  plugins/openspec/hooks/deliver-check-records.test.mjs`, saved in `proof/red-helper.txt`. This run is
  expected to fail; it is no gate. Check: the section ends `# exit 1` and the failure names
  `changeApproval` (not exported yet); `git diff -U0 -- plugins/openspec/hooks/deliver-check-records.test.mjs`
  shows added lines only.
- [ ] 1.3 The helper and `collectState` (AC-2, AC-3): add `changeApproval` and `readsByPlan` to
  `plugins/openspec/hooks/deliver-check.mjs` and rewrite `collectState`'s approval lines as H-1's table
  states. Check: the run of 1.2 again, saved in `proof/green-helper.txt`, ends `# exit 0`;
  `grep -n "byPlan:" plugins/openspec/hooks/deliver-check.mjs` prints one line, inside `changeApproval`.
- [ ] 1.4 The three `change-loop.mjs` sites (AC-2, AC-3): rewrite them and the import lines and the
  comment at line 1318 as H-1 states. Check: `grep -c "byPlan" plugins/openspec/hooks/change-loop.mjs`
  prints 0; `grep -n "approvalState(\|asksLiteApproval" plugins/openspec/hooks/change-loop.mjs` prints
  nothing; `git diff --quiet origin/main --
  plugins/openspec/hooks/change-loop-compozy-record.test.mjs
  plugins/openspec/hooks/change-loop-guard-modes.test.mjs
  plugins/openspec/hooks/deliver-check-items.test.mjs` exits 0. All saved in `proof/greps.txt`.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green
  (AC-2, AC-3); its output saved as `proof/gate-phase-1.txt`, and its `tier: direct`, `selected` and
  `suite:` lines are its own `pass` row in `evidence.md`.

## 2. The schema version and the two tests (phase 2)

- [x] 2.1 The schema version (AC-1): edit both `schema.yaml` copies as H-2 states. Check:
  `cmp plugins/openspec/schemas/devkit-lite/schema.yaml openspec/schemas/devkit-lite/schema.yaml` exits
  0; `sed -n 2p` of each prints `version: 3`; `git diff --stat` shows one changed line in each;
  `openspec schema validate devkit-lite` passes. Saved in `proof/schema.txt`.
- [x] 2.2 The guard test (AC-4): write the test of H-3 in `plugins/openspec/hooks/guard.test.mjs`.
  Invariant, layer, suite: H-3. Check: `node scripts/test-suite.mjs
  --test-name-pattern="^lite-plan-approval(-loose-ends AC-4| T7)"
  plugins/openspec/hooks/guard.test.mjs` ends `# exit 0` with the new test and the five T7 tests passing,
  saved in `proof/guard-test.txt`; `git diff -U0` of the file shows added lines only.
- [x] 2.3 The CompozyOS ask-path test (AC-5): write the fixture and test of H-4 in
  `plugins/openspec/hooks/change-loop-compozy.test.mjs`. Invariant, layer, suite: H-4. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^lite-plan-approval-loose-ends AC-5"
  plugins/openspec/hooks/change-loop-compozy.test.mjs` ends `# exit 0` with one test passing, saved in
  `proof/compozy-test.txt`; `git diff -U0` of the file shows added lines only, except the import list from
  `./change-loop-fixtures.mjs`, which changes only to add `PR_CONFIG`.
- [ ] 2.4 The scope proof (AC-3): `git diff --name-only origin/main -- . ':(exclude)openspec/changes'`
  and `git status --short`, saved with their commands in `proof/scope.txt`. Check: the paths listed are
  exactly the seven files named at the top of this plan; the three unedited test files of AC-3 are not
  among them.
- [ ] 2.5 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1 to
  AC-5); run after the merge of `origin/main` named in the follow-up; its output saved as
  `proof/gate-evidence.txt`, and its `selected` and `suite:` lines are its own `pass` row in
  `evidence.md`.

## Workflow follow-up

- Before the plan approval the conductor checks `origin/main`; a merge that moves any site of H-1's table,
  a T7, T8 or T9 test, or a `schema.yaml` copy edits this plan and `proposal.md` in the same commit.
- Right before task 2.5 the conductor merges `origin/main`.
- The pr-verifier writes `evidence.md`: AC-1 from `proof/schema.txt` and the evidence gate; AC-2 from
  `proof/greps.txt` and `proof/green-helper.txt`; AC-3 from `proof/red-helper.txt`,
  `proof/green-helper.txt`, `proof/scope.txt` and both gates; AC-4 from `proof/guard-test.txt`; AC-5 from
  `proof/compozy-test.txt`; each gate as its own `pass` row with its `selected` and `suite:` lines.
- The delivery reads `release.md` (`devkit-openspec: patch`): it writes the version, the `CHANGELOG.md`
  entry and the CI pins at the merge.
- The train runs the whole suite on real git at the merge.
