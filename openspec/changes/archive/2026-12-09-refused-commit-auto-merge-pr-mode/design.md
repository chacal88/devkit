# Design

Change: `refused-commit-auto-merge-pr-mode` · Date: 2026-12-09 · Owner: the owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/change-delivery/spec.md`, `release.md`). Plan base: the branch at
`cd68dc4a` (`origin/main` at `68a56f0f`, train 107). Line numbers are those of that base.

## Context

`collectState(root, id, ...)` in `plugins/openspec/hooks/deliver-check.mjs` (line 3781) reads the change
pull request through `deliveryOf` (line 3794):

```js
const merge = ship === 'merge';
const delivery = deliveryOf(gh, root, id, { ship, branch, env, located, number: prNumber, mergeFields: merge || trainOn, ...(trainOn ? { trainSuite } : {}), ...(two ? { base: configuredBase } : {}) });
```

and builds the state's `pr` with `prFacts` (lines 3840-3842):

```js
const prFacts = (f) => (f.pr
  ? { number: f.pr.number, url: f.pr.url, state: f.pr.state, headRefOid: f.pr.headRefOid, mergeable: f.pr.mergeable ?? null, ...(merge || trainOn ? { autoMerge: f.pr.autoMergeRequest != null, mergeStateStatus: f.pr.mergeStateStatus ?? null, ...(trainOn ? { isDraft: f.pr.isDraft === true } : {}) } : {}) }
  : null);
```

What `mergeFields` does: `deliveryOf` (line 1389) passes it to `findChangePr` and nowhere else;
`findChangePr` (line 1137) passes it to `fetchPr` (line 1017: `const fields = mergeFields ? MERGE_FIELDS : PR_FIELDS`, used by
`gh pr view` and by `listFound`), to `mergedOnBranch` (line 1128, the `--json` of its open-PR list) and
uses it for the `light` field list of the merged-PR search (line 1149). It only chooses the `--json`
fields of the change pull request's reads: `MERGE_FIELDS` (line 1005) is `PR_FIELDS` plus
`autoMergeRequest,mergeStateStatus,isDraft`. It does not change the lookup (`merge` and `list` decide
that) nor any other read.

The refused commits are read after the pull request (line 3807), because the heads they are read on
depend on the post-merge phase, which comes from the delivery read (line 3800):

```js
const refused = refusedCommits(root, ['HEAD', ...(two && !postMerge ? [`refs/heads/${id}-${testBranch}`] : [])]);
```

`refusedCommits` (line 378) is a git read only: two `rev-parse` calls, and when a marker folder holds a
name `rev-parse` of each ref, one `for-each-ref` and one `rev-list`. It throws when a marker folder
cannot be listed. Its result for a set of refs holds the result for any subset (the unpushed range grows
with the tips, line 390).

R0 of `nextStep` (lines 3469-3481) reads `state.pr.autoMerge === true` before the merge. In `pr` mode
without a train `prFacts` gives `state.pr` no `autoMerge` key, so R0 answers `blocked` whatever the
owner set on GitHub. R0 itself is right and is not edited here (PR 515, `refused-commit-auto-merge-test-archive-pr`,
edits its two lines).

The JSON report: `buildReport` (line 3942) writes `pr: state.pr && { number: state.pr.number, url: state.pr.url }`
(line 3954) and the `merge` object, the one place that copies `state.pr.autoMerge` (line 3966), only
when `state.ship === 'merge'` (line 3962). `archiveReport` (line 4025) copies `a.pr.autoMerge` of the
archive pull request, read in every mode already. `describeNext` (line 4040) writes `PR #<number>:
<reason>` for a `disable-auto-merge` in any mode.

The loop: `deliveryRow` (delivery-row.mjs line 275) returns a `disable-auto-merge` row before any
override, and `buildPart` keys `refusedOff` on `step` and `why` (change-loop.mjs line 1541); neither
reads the ship mode. refused-commit-auto-merge-on L-3 (change-loop-next.test.mjs line 596) pins that
chain for a `merge`-mode change.

### The ADR scope sentence, and the side this change is on

ADR 0048, decision 2: "while one names a commit that is not yet on a remote and is reachable from the
HEAD of the branch the loop judges, the next step is the existing `blocked`, with a `why` and a message
key of its own, ahead of every other step, `verify` and `review` included." Its Note of
refused-commit-auto-merge-on (2026-12-08), first paragraph of `## Context`: "decision 2's hold has one
step ahead of it: while the pull request the loop judges (the change's, or the archive's after the
merge) is open with auto-merge on, the next step is the existing `disable-auto-merge`, naming the
refused commit; once it is off, the hold answers `blocked` as before. Decisions 1, 3 and 4 are
unchanged." ADR 0055, decision 3, amendment line: "the hold now lives in the Note of ADR 0048 dated
2026-12-08, where the disable-auto-merge step comes ahead of it for an open pull request with
auto-merge on." ADR 0002, Decision: "In that mode, and only there, `ship-change` enables GitHub's
auto-merge when `deliver-check` reports 8/8, pinned to the head it checked, and disables it as soon as
the contract drops below 8/8."

This change is **inside** the Note: the Note names "the change's" pull request with no ship mode, and in
`pr` mode the checker could not see an auto-merge the owner enabled on it. The change makes the checker
read that auto-merge while the hold applies, so the Note holds in `pr` mode too; once it is off, the hold
answers `blocked` as before. It is **outside** ADR 0002's sentence: nothing here enables auto-merge in
`pr` mode, and the turning off it adds is keyed on the refused hold, not on the contract (ADR 0002's
8/8 rule stays `merge` mode's alone; the `merge` object of the report stays `merge` mode's alone). ADR
0018 decision 2 ("devkit enables auto-merge on neither") and ADR 0003's "In `pr` mode the owner merges
the archive PR" are unchanged. The hold, its `why`, its place, its message and "only the owner lifts the
hold" (ADR 0048 decision 4) are unchanged, and the marker reading (ADR 0055 decision 3) is the same
function on the same refs. No decision of an ADR is edited and no new ADR is proposed (D-4 names the one
Consequences example the change makes historical).

## Decisions

**D-1 The rule, inside `collectState`.** The refused commits are read once before `deliveryOf`, on the
heads the change phase judges; one predicate decides both the fields of the change pull request's read
and the keys `prFacts` adds; after the delivery read, the post-merge `two-prs` case narrows the refused
read to `HEAD` as today. Three places of `collectState` change, nothing else of `deliver-check.mjs`:

1. After `const merge = ship === 'merge';` (line 3793), before `deliveryOf`:

   ```js
   // refused-commit-auto-merge-pr-mode D-1: the refused commits are read before the change pull request, on every head the change phase judges,
   // so that while one is held a pr-mode pull request is read with its auto-merge (`readAutoMerge`); after the merge a two-prs change judges its
   // HEAD alone, so the read is narrowed below.
   const refusedEarly = refusedCommits(root, ['HEAD', ...(two ? [`refs/heads/${id}-${testBranch}`] : [])]);
   const readAutoMerge = (held) => merge || trainOn || (ship === 'pr' && held.length > 0);
   ```

2. In the `deliveryOf` call (line 3794), `mergeFields: merge || trainOn` becomes
   `mergeFields: readAutoMerge(refusedEarly)`; the rest of the call is unchanged.

3. The refused read (line 3807) becomes, its comment kept:

   ```js
   const refused = two && postMerge && refusedEarly.length ? refusedCommits(root, ['HEAD']) : refusedEarly;
   ```

   and in `prFacts` (line 3841) `...(merge || trainOn ? {` becomes `...(readAutoMerge(refused) ? {`; the
   object it spreads (`autoMerge`, `mergeStateStatus`, and `isDraft` under `trainOn`) is unchanged.

Why it is equivalent where it must be: without `two-prs` both reads are `['HEAD']`, so `refused` is
today's; in `two-prs` before the merge both are `HEAD` and the support branch, today's; in `two-prs`
after the merge today reads `['HEAD']`, and the narrowed read gives exactly that (an empty early read
holds the empty `HEAD` read, so it is not repeated). `merge` and `trainOn` keep `readAutoMerge` true, so
`merge` mode and a train project ask the same fields and get the same keys (AC-4). In `pr` mode with no
held commit `readAutoMerge` is false: the same `PR_FIELDS`, no `autoMerge` or `mergeStateStatus` key
(AC-3). In `plan` mode it is false with or without a held commit: plan mode is not the line's and keeps
today's read. `refused` is a subset of `refusedEarly`, so whenever `prFacts` adds `autoMerge` the read
asked `autoMergeRequest`.

Chosen over a pre-read of `['HEAD']` alone: that misses a commit held on the support branch of a
`two-prs` change before its merge (ADR 0048 decision 2 judges it), and in `two-prs` the delivery model
ships as `pr`, so the owner's auto-merge on the change pull request would stay on in exactly the case
the line closes. Chosen over moving the whole refused read earlier with no narrowing: after the merge a
`two-prs` change would then hold on a support-branch commit, a behaviour change the line does not ask
(P-5 pins it). The accepted cost: in `two-prs` after the merge, a marked commit unpushed only on the
support branch makes the change pull request's read ask the merge fields once, with no key added to the
state (P-5); every other case reads git as today, once.

One order changes: a marker folder that cannot be listed now throws before the GitHub reads instead of
after them. The answer is the same error (spec scenario "A marker folder that cannot be listed"), and no
test counts GitHub calls before that error (searched: `cannot read the refusal markers` appears only in
refused-commit.test.mjs T1 and refused-marker-unwritable T1, which call `refusedCommits` directly).

`nextStep`, `digestPlan`, the train-number read of a record file name, `refusedCommits`, `deliveryOf`,
`findChangePr`, `fetchPr` and every other function are not touched (other sessions edit those parts).

**D-2 The report gains no field.** In `pr` mode the held read adds `autoMerge` and `mergeStateStatus` to
`state.pr` only; `buildReport` copies `state.pr.number` and `url` alone into `pr`, and writes the `merge`
object only in `merge` mode, so the JSON report of a `pr`-mode change has the same keys with and without
the held read. The step itself carries `number`, as every `disable-auto-merge` does. P-1 pins it on the
CLI's JSON, P-3 with no held commit.

**D-3 No documentation edit.** `grep -n "refused\|disable-auto-merge\|without a train" docs/openspec-flow.md plugins/openspec/skills/ship-change/SKILL.md`
finds no sentence saying a `pr`-mode change pull request is not read:

- `docs/openspec-flow.md` line 238 (`**Attribution.**`): "while the pull request it judges is open with
  auto-merge on, it first answers `disable-auto-merge`"; names no mode, now true in `pr` mode too.
- line 464 (merge-mode `**Steps**`, "merge mode only"): the list of `merge` mode's steps; it says
  nothing of `pr` mode, where line 238 covers the refused case.
- line 836 (Troubleshooting): "in `merge` mode the loop enables auto-merge again at 8/8, otherwise
  enable it again yourself, except a delivery train's change pull request, whose auto-merge stays off".
  Checked against every setup the rule now covers (the retro of refused-commit-auto-merge-on, item 2):
  in `pr` mode without a train the owner enabled that auto-merge by hand and enables it again by hand,
  so "otherwise enable it again yourself" is the right advice.
- `ship-change/SKILL.md` line 69 (`disable-auto-merge` row): names no mode.

So no sentence is edited, and refused-commit-auto-merge-on R-8 and push-after-refused-commit T14 (which
pin them) are unchanged.

**D-4 No ADR edit; one Consequences example becomes historical.** ADR 0048's Consequences bullet ends
"(Mitigated: ... a pull request whose auto-merge the checker does not read, a change's in `pr` mode
without a train, keeps the limit)". After this change its rule stays true (a `two-prs` change's own
pull request to the test branch is still not read, and a `plan`-mode pull request is not read), but its
example names the case this change closes. The plan does not edit ADR 0048: an edit of an accepted ADR
is an amendment the owner words (as the header line of refused-commit-auto-merge-on shows), the
requirements ask none, and refused-commit-auto-merge-on R-7 pins the bullet's text. It is named to the
coordinator for the plan approval; if the owner asks the amendment, it is a plan revision (ADR 0048 and
R-7 in one task), not a task of this plan.

**D-5 The spec delta.** `change-delivery` MODIFIES "A commit the commit agent refused holds the delivery
checker", copied whole from `openspec/specs/change-delivery/spec.md` at the plan base (line 1297). One
sentence is added after "SHALL give that `blocked` step.": while such a commit is held the checker reads
the change pull request's auto-merge in `pr` mode as in `merge` mode and with a train; with none held it
asks GitHub for no auto-merge of a `pr`-mode change pull request without a train, as before; in `plan`
mode it asks for none either way; the JSON report of a `pr`-mode change carries no auto-merge field in
either case. The scenario "A pull request that is not open, or an auto-merge not read" keeps its text but
its example becomes "(a change's pull request in `plan` mode)". Four scenarios are added after it: a
`pr`-mode change pull request with auto-merge on (AC-1), off or not open (AC-2), a held support-branch
commit in `pr` mode (AC-1), and no held commit in `pr` mode or `plan` mode (AC-3). `merge` mode and a
train keep their scenarios ("Ahead of the first row", "A delivery train"; AC-4). Every other scenario is
kept as it is. PR 515 modifies the same requirement; the base is merged before the evidence gate and the
delta is re-copied from the requirement as the base then holds it (`tasks.md` "Workflow follow-up").

**D-6 The places checked, each with what holds it.**

| Place | What happens | Proof |
|---|---|---|
| `pr` mode, no train, held, change PR open with auto-merge on | read with `MERGE_FIELDS`; `state.pr.autoMerge` true; `disable-auto-merge` 12; report keys unchanged | P-1, L-4 |
| `pr` mode, held, auto-merge off; PR closed with auto-merge recorded | read with `MERGE_FIELDS`; `blocked` | P-2, L-4 (off) |
| `pr` mode, no held commit | `PR_FIELDS`; no `autoMerge`/`mergeStateStatus` key; the answer does not depend on auto-merge | P-3; "plan and pr modes" test of deliver-check-merge-mode.test.mjs unchanged |
| `two-prs` before the merge, commit held on the support branch only, change PR to the base with auto-merge on | read with `MERGE_FIELDS`; `disable-auto-merge` with that number | P-4 |
| `two-prs` after the merge, commit held on the support branch only | no `refused` key, no `autoMerge` key, same step as without the marker | P-5 |
| `plan` mode, held | `PR_FIELDS`; no `autoMerge` key; `blocked` | P-6 |
| `merge` mode, with and without a held commit | `MERGE_FIELDS`, same `state.pr` keys | P-7, R-6 |
| a train project | `MERGE_FIELDS` with `isDraft` | delivery-train P3 fields (delivery-train-boarding.test.mjs), R-4, unchanged |
| R0, `nextStep`, `buildReport`, loop | not edited | `git diff` in task 1.2 |

No real run on GitHub: the read this change adds in `pr` mode is the `gh pr view --json` / `gh pr list
--json` call `merge` mode already makes with the same fields, and the loop's handling of the step is the
one refused-commit-auto-merge-on proved; the CLI's own JSON is observed in P-1 (`runCli`).

## Tests

Every new test's name starts `refused-commit-auto-merge-pr-mode <id>`. Layer of P-1 to P-3, P-6, P-7:
`deliver-check.mjs#collectState` and `nextStep` on the fake `gh` of `test-fixtures.mjs` (`shipRepo`,
`driveToReady`), and for P-1 the CLI's JSON (`runCli`). Layer of P-4 and P-5: `collectState` and
`nextStep` on the GitHub simulator (`scenario()`, `archiving()`), real git (`realGit(t)`). Suite:
`refused-commit` (`plugins/openspec/hooks/refused-commit.test.mjs`), in a new block after
refused-commit-auto-merge-on R-8, at the end of the file (PR 515 inserts its block after R-5). Layer of
L-4: `collectState` -> `buildReport` -> `deliveryRow` -> `decide`; suite `change-loop-next`
(`plugins/openspec/hooks/change-loop-next.test.mjs`), right after refused-commit-auto-merge-on L-3.

Imports added in `refused-commit.test.mjs`: `shipRepo` and `archiving` to the import line of
`./test-fixtures.mjs`; `driveToReady`, `PR_FIELDS` and `MERGE_FIELDS` to the import line of
`./deliver-check-fixtures.mjs`. Reused: `LINES`, `commit`, `mark`, `pushed`, `head`, `prJson`, `PR_BODY`,
`mergeReady`, `scenario`, `realGit`, `runCli`, `REFUSED`.

The block's helpers (new):

```js
// refused-commit-auto-merge-pr-mode (design D-1, D-2): while a refused commit is held, a pr-mode change pull request is read with the merge
// fields and its auto-merge decides R0; with none held, and in plan mode, the read is today's. Suite: this file.
const ON = { enabledAt: '2026-12-09T00:00:00Z' };
const viewFields = (t, from) => t.gh.calls().slice(from).filter((c) => c[0] === 'pr' && c[1] === 'view').map((c) => c[c.indexOf('--json') + 1]);
const changeReads = (log) => log.filter((c) => c[0] === 'pr' && c[1] === 'list' && c[c.indexOf('--head') + 1] === 'feat' && c[c.indexOf('--base') + 1] === 'main').map((c) => c[c.indexOf('--json') + 1]);
// A change at 8/8 whose pull request #12 is at the pushed head, then a commit above it, marked unless `marked` is false; `ship: 'plan'`
// rewrites the config to plan mode first, as the "plan and pr modes" test of deliver-check-merge-mode.test.mjs does.
function prModeChange({ marked = true, ship = 'pr' } = {}) {
  const t = shipRepo();
  driveToReady(t);
  if (ship === 'plan') writeFileSync(join(t.root, 'openspec/config.yaml'), 'schema: devkit-lite\nship:\n  devkit-lite: plan\n');
  const pushedHead = head(t.root);
  pushed(t.root, 'ship/feat');
  const sha = commit(t.root, 'work');
  if (marked) mark(t.root, sha);
  const collect = (pr = {}) => {
    t.gh.set('pr-view', { stdout: prJson({ headRefOid: pushedHead, body: PR_BODY, ...pr }) });
    const from = t.gh.calls().length;
    const state = D.collectState(t.root, 'feat', { env: t.env });
    return { state, next: D.nextStep(state), fields: viewFields(t, from) };
  };
  return { t, sha, collect };
}
```

The fake `gh` answers `pr view` with the same JSON whatever `--json` asks (it holds `autoMergeRequest`
always), and the simulator's `view()` (test-fixtures.mjs line 533) does the same; so each test that
proves the read also asserts the `--json` fields asked, not only the state.

| Id | AC | Condition (guard side) | Expected | Red at the base | Mutation that turns it red |
|---|---|---|---|---|---|
| P-1 | AC-1 | `prModeChange()`; `collect({ autoMergeRequest: ON })`; then, with the same `pr-view` answer, `report = JSON.parse(runCli(t, ['feat', '--json']).out)` | `state.refused` deep-equals `[{ sha, lines: LINES }]`; `state.pr.autoMerge === true`; `fields` non-empty, each `MERGE_FIELDS`; `[next.step, next.number, next.why, next.sha]` is `['disable-auto-merge', 12, 'refused-commit', sha]`; the CLI's report: `next.step` `disable-auto-merge`, `next.number` 12, `Object.keys(report)` is `['version', 'change', 'schema', 'ship', 'host', 'head', 'pr', 'phases', 'items', 'met', 'summary', 'next']` and `Object.keys(report.pr)` is `['number', 'url']` | yes (`blocked`, `PR_FIELDS`) | M1, M2 |
| P-2 | AC-2 | `prModeChange()`; `collect({ autoMergeRequest: null })`; `collect({ state: 'CLOSED', autoMergeRequest: ON })` | each: `[next.step, next.why, next.sha]` `['blocked', 'refused-commit', sha]`, `next.number` undefined, `fields` each `MERGE_FIELDS`; `state.pr.autoMerge` is `false`, then `true` with `state.pr.state` `CLOSED` | yes (no `autoMerge` key) | M1, M2 |
| P-3 | AC-3 | `prModeChange({ marked: false })`; `on = collect({ autoMergeRequest: ON })`; `off = collect({ autoMergeRequest: null })` | `on.state.refused` undefined; `Object.hasOwn(on.state.pr, 'autoMerge')` and `Object.hasOwn(on.state.pr, 'mergeStateStatus')` false; `on.fields` non-empty, each `PR_FIELDS`; `on.next` deep-equals `off.next`, and `on.next.step` is not `disable-auto-merge`; `D.buildReport(on.state, t.env)` has no `merge` key and its `pr` keys are `['number', 'url']` | no | M6 |
| P-4 | AC-1 | `realGit(t)`; `s = scenario()`; `{ base } = s.openBoth()`; `s.sim.setAutoMerge(base, 'merge')`; `support = s.addWt('feat-develop', { from: 'feat' })`; `sha = commit(support, 'resolution')`; `mark(support, sha)`; `from = s.sim.calls().length`; `st = s.state()` | `st.refused` deep-equals `[{ sha, lines: LINES }]`; `st.pr.number === base` and `st.pr.autoMerge === true`; `changeReads(s.sim.calls().slice(from))` non-empty, each `MERGE_FIELDS`; `D.nextStep(st)`: `[step, number, why, sha]` `['disable-auto-merge', base, 'refused-commit', sha]` | yes (`blocked`) | M1, M2, M4 |
| P-5 | (D-1) | `realGit(t)`; `s = archiving()`; `before = s.next()`; `support = s.addWt('feat-develop', { from: 'feat' })`; `sha = commit(support, 'resolution')`; `mark(support, sha)`; `after = s.state()` | `after.refused` undefined; `Object.hasOwn(after.pr ?? {}, 'autoMerge')` false; `D.nextStep(after)` deep-equals `before` | no | M5, M6 |
| P-6 | AC-3 | `prModeChange({ ship: 'plan' })`; `collect({ autoMergeRequest: ON })` | `state.ship` `plan`; `state.refused` deep-equals `[{ sha, lines: LINES }]`; `Object.hasOwn(state.pr, 'autoMerge')` false; `fields` non-empty, each `PR_FIELDS`; `[next.step, next.why, next.sha]` `['blocked', 'refused-commit', sha]` | no | M3 |
| P-7 | AC-4 | `t = mergeReady()`; `from = t.gh.calls().length`; `a = D.collectState(t.root, 'feat', { env: t.env })`; `fieldsA = viewFields(t, from)`; then `pushed(t.root, 'feat')`, `sha = commit(t.root, 'work')`, `mark(t.root, sha)`, `from2 = t.gh.calls().length`, `b = D.collectState(t.root, 'feat', { env: t.env })`, `fieldsB = viewFields(t, from2)` | `fieldsA` and `fieldsB` each non-empty, each `MERGE_FIELDS`; `Object.keys(b.pr)` deep-equals `Object.keys(a.pr)`; `a.refused` undefined, `b.refused` deep-equals `[{ sha, lines: LINES }]` | no | M7 |
| L-4 | AC-1, AC-2 | refused-commit-auto-merge-on L-3's body with `shipRepo()` (`pr` mode) instead of `shipRepo({ ship: 'merge' })`, everything else as L-3 | `on`: `[kind, step, stage, detail.number, exit code]` `['session', 'disable-auto-merge', 'delivery', 12, 0]`; `heldBy(pass(null), 'auto-merge off')` | yes (the `on` case) | M2 |

P-1's report keys: the list is the one the "plan and pr modes" test of
`deliver-check-merge-mode.test.mjs` pins for the same fixture (line 78). If the CLI's report of
`prModeChange()` holds another key that is not an auto-merge field (an `approval` key, say), the test
compares with the keys of the CLI's report of `prModeChange({ marked: false })` instead and asserts
`'merge'` is not among them; any other difference stops the task and goes to the coordinator.

The red run of task 1.1 fails exactly P-1, P-2, P-4 (refused-commit.test.mjs) and L-4
(change-loop-next.test.mjs); P-3, P-5, P-6, P-7 and every existing test pass at the base.

Mutations, each applied alone to `collectState` in `plugins/openspec/hooks/deliver-check.mjs` after D-1,
run with `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs`
(M8 with `plugins/openspec/hooks/delivery-train-boarding.test.mjs` instead), then restored:

- M1: in the `deliveryOf` call, `mergeFields: merge || trainOn` (the fetch not widened). Red: P-1, P-2,
  P-4.
- M2: in `prFacts`, `...(merge || trainOn ? {` (the state not widened). Red: P-1, P-2, P-4, L-4.
- M3: `const readAutoMerge = (held) => merge || trainOn || held.length > 0;` (plan mode widened too). Red:
  P-6.
- M4: `const refusedEarly = refusedCommits(root, ['HEAD']);` (the support branch dropped). Red: P-4.
- M5: `const refused = refusedEarly;` (no narrowing after the merge). Red: P-5.
- M6: `const readAutoMerge = () => merge || trainOn || ship === 'pr';` (pr mode widened with no hold).
  Red: P-3, P-5.
- M7: `const readAutoMerge = (held) => trainOn || (ship === 'pr' && held.length > 0);` (`merge` dropped).
  Red: P-7, refused-commit-auto-merge-on R-6.
- M8: `const readAutoMerge = (held) => merge || (ship === 'pr' && held.length > 0);` (`trainOn` dropped).
  Red: "delivery-train P3 fields: with the key a trunk project asks the merge fields and can see
  auto-merge on; without it, today's".

### Tests that pin the old behaviour

Searched in every suite folder (`plugins/openspec/hooks/`, `plugins/openspec/skills/devkit/scripts/`,
`plugins/core/skills/review-change/scripts/`, `plugins/compozy/kit/scripts/`) for `pr mode`, `'pr'`,
`autoMerge`, `autoMergeRequest`, `MERGE_FIELDS`, `PR_FIELDS`, `headRefOid,baseRefName,mergeable,body`,
`devkit-refused` and `refused:`. No field or key is added to an output or a message table (D-2), so no
test that compares by field lists is affected.

| Test | Invariant, layer, suite | What changes |
|---|---|---|
| `refused-commit.test.mjs` refused-commit-auto-merge-on R-3, label `'no autoMerge key (pr mode)'` | a pull request whose auto-merge was not read gives no `disable-auto-merge`; `nextStep` (pure); suite `refused-commit` | the label becomes `'no autoMerge key (an auto-merge not read)'`: the state it builds is still a valid input of `nextStep` (R0 keeps `=== true`), but `collectState` no longer gives it for a held `pr`-mode change; the assertion and the state are unchanged |
| `refused-commit.test.mjs` R-1, R-2, R-4 to R-8; push-after-refused-commit T6 to T15; refused-marker-unwritable T5 to T8 | the hold and its auto-merge step; suite `refused-commit` | unchanged (T8's support-branch read now also widens the change pull request's read; its assertions read `refused` and `why` only) |
| `deliver-check-merge-mode.test.mjs` "plan and pr modes: the PR is asked with the 0.4.0 fields, ..." (line 68) | `pr`/`plan` read `PR_FIELDS` and the report has no merge facts; suite `deliver-check-merge-mode` | unchanged: no marker, so `readAutoMerge` is false |
| `deliver-check-merge-mode.test.mjs` "merge facts: fetchPr asks for autoMergeRequest ..." (line 23); `deliver-check-items.test.mjs` "item 5: ... asks gh for the documented fields" (line 868) | `fetchPr`'s fields; suites of those files | unchanged: `fetchPr` is not edited |
| `delivery-train-boarding.test.mjs` "delivery-train P3 fields ..." (line 1221) | a train asks the merge fields, a project without it today's; suite `delivery-train-boarding` | unchanged: no marker |
| `change-loop-next.test.mjs` refused-commit-auto-merge-on L-1 to L-3 | the loop carries the step; suite `change-loop-next` | unchanged; L-4 is added after L-3 |

No test file is added, so `scripts/test-map.json` is not edited: both files are in the map's entries of
`plugins/openspec/hooks/deliver-check.mjs` (`refused-commit.test.mjs` in `direct`,
`change-loop-next.test.mjs` and `delivery-train-boarding.test.mjs` in `files`).

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| Ask `autoMergeRequest` in every `pr`-mode read | Changes the `gh` fields and the state of every `pr`-mode read for a case that needs a held commit; AC-3 forbids it |
| A second `gh pr view --json autoMergeRequest` after the refused read | One more GitHub call, and a second reader of the change pull request beside `findChangePr` (its lookup by branch, list or commit would have to be repeated) |
| Pre-read `refusedCommits(root, ['HEAD'])` alone | Misses the support branch of a `two-prs` change before its merge (D-1) |
| Move the refused read before `deliveryOf` with the pre-merge refs and no narrowing | After the merge a `two-prs` change would hold on a support-branch commit: a new behaviour (P-5) |
| Widen `plan` mode too | Not the line's; plan mode keeps today's read (P-6) |
| Add only `autoMerge` (not `mergeStateStatus`) to `state.pr` | A second shape of the spread object for one mode; `mergeStateStatus` is read by no row before R0 answers and reaches no report field in `pr` mode (D-2) |

## Implementation plan

Order: tests (red first) -> `collectState` (D-1) -> mutations -> roadmap tick -> base merge -> gates.

- **Per surface.** `plugins/openspec/hooks/deliver-check.mjs` (D-1, `collectState` only);
  `openspec/roadmaps/train.md` (one tick). No loop, worker, panel, CompozyOS kit, core pack or doc file.
- **Files.** Modify: `plugins/openspec/hooks/deliver-check.mjs`,
  `plugins/openspec/hooks/refused-commit.test.mjs`, `plugins/openspec/hooks/change-loop-next.test.mjs`,
  `openspec/roadmaps/train.md`. Create: none (the `proof/` files only). Delete: none.
- **Estimate.** Optimistic 1.5 h, likely 3 h, pessimistic 5 h (PR 515 merges first: a base merge with
  the delta re-copied and a gate rerun).

| Component | Hours | Type | Risk |
|---|---|---|---|
| P-1 to P-7, L-4, R-3 label, red run | 1.25 | Testing | MEDIUM |
| `collectState` (D-1) | 0.5 | Core | LOW |
| Mutations M1-M8 | 0.75 | Testing | LOW |
| Roadmap tick, validate, check, gate | 0.5 | Testing | LOW |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| PR 515 (`refused-commit-auto-merge-test-archive-pr`) merges first: it edits R0 and the same requirement, and the same import lines of `refused-commit.test.mjs` | HIGH × MEDIUM | D-1 touches no line of R0; the loop's base merge comes before the evidence gate; an import-line conflict keeps the union of the names; the delta is re-copied from the requirement as the base then holds it (`tasks.md` "Workflow follow-up"); a moved line is corrected in `proposal.md` and `tasks.md` in the merge commit (CLAUDE.md) |
| `refused-commit-auto-merge-budget` adds tests after L-3 in `change-loop-next.test.mjs` | MEDIUM × LOW | A textual conflict keeps both blocks |
| Other sessions edit `digestPlan` or the train-number read in `deliver-check.mjs` | MEDIUM × LOW | D-1 touches three places of `collectState` only |
| P-4 or P-5: the support worktree's commit is not seen as unpushed, or `archiving()` leaves no merged change pull request | LOW × MEDIUM | Each test asserts its `refused` read first (P-4 as push-after-refused-commit T8 does); P-5 reads `after.pr ?? {}`; a fixture that differs stops the task and goes to the coordinator |
| The CLI's report of the fixture holds a key the pinned list lacks | LOW × LOW | P-1 falls back to the unmarked twin's keys, as the Tests section fixes |
| The roadmap tick conflicts with a sibling's tick in Round 97 | MEDIUM × LOW | One character of this change's own line; a conflict keeps both sides |
| A sibling takes the next devkit-openspec patch number first | HIGH × LOW | `release.md` holds no number; the delivery numbers it at the merge |

**Assumptions.** `mergeFields` chooses only the `--json` fields of the change pull request's reads
(lines 1017-1149, 1389-1390); `refusedCommits` writes nothing and its result for a set of refs holds the
result for any subset (lines 378-395); `buildReport` copies `state.pr.autoMerge` only in `merge` mode
(lines 3954, 3962-3966); the loop reads no ship mode for this step (delivery-row.mjs line 275,
change-loop.mjs line 1541). If one differs, D-1 or D-2 is wrong and the task stops.

**Dependencies.** `refused-commit-auto-merge-on` (archived, on `origin/main`); PR 515 for the base merge
only.

## Rollback

Revert the three places of D-1: `pr` mode reads no auto-merge again. No data, marker or GitHub state is
written by the change; an auto-merge it turned off stays off until the owner turns it on.
