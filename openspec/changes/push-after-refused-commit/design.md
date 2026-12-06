<!-- devkit-stage design result=passed attempt=4 commit=ed398aab8aa2d3eeb215b3f39bf63d8568b9653e -->
# Design

Change: `push-after-refused-commit` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`, `specs/change-delivery/spec.md`,
`specs/change-coordination/spec.md`, `specs/commit-attribution/spec.md`; the record
`docs/adr/push-after-refused-commit.md`, cited `ADR [push-after-refused-commit]`). Every path, function
and line number below is the tree at `ed398aab` (`main` at `4cdd24e1`).

## Context

See `proposal.md`, "Why". What the design builds on:

- `plugins/core/agents/commit-and-pr.md` (`tools: Bash, Read`), `## Method` step 3, bullet "Confirm after
  the commit" (line 46): after `git commit -F` it reads `git log -1 --format='%(trailers)'`; a missing
  line means no push, no amend and `Outcome: refused — trailers missing at <sha>: <line>; <line>`.
  `## Escalate` (line 107) repeats it. Nothing is left on disk.
- `plugins/openspec/hooks/deliver-check.mjs`: `collectState(root, id, ...)` (line 3432) builds the facts;
  `nextStep(state)` (line 3147) picks the one step, first match wins. Its first rows are T1
  `disable-auto-merge` (3155), the auto-merge row (3159), `stop-plan-mode` (3162), the `two-prs` default
  branch row (3165), `close-boarded-pr` (3169), then `archiveNext(state)` for the archive phase (3174,
  rows from 2868). `prItem` (about line 1604) sets `details.ahead`; `nextStep` hands `push` at 3327,
  `commit` at 3224, 3253 and 3279, `push-support` at 3366; `archiveNext` hands `open-archive-pr` at 2949
  and 2995 and `rejoin-archive` at 2964. Its git reads go through `git(root, args)` (line 230), which
  calls `execGit` of `guard.mjs`: the hooks' git seam (ADR 0041), served by the fake git in the suite.
  Its imports are Node built-ins, `./merge-setup.mjs` and `./guard.mjs` (lines 7-18).
- `plugins/openspec/hooks/conduct-check.mjs#deliveryRow` (line 516) turns the checker's report into the
  loop's row: `{ next, state, delivered: { summary, met, next: <the checker's own step> } }` on every
  path. Its overrides `releaseConflict` and `assignConflict` act only on a `blocked` step with `item` 5
  or on `assign-release`, `trainRejoin` only on `rejoin-archive`; `adrClash` replaces any step with
  `renumber-adr` when an ADR number clashes with the base.
- `plugins/openspec/hooks/change-loop.mjs`: `decide(facts)` (line 1278); its build part `buildPart`
  (line 1480) starts `if (endState === 'blocked') return blockedEnd(report.end);`, then
  `testStageStep()` (a unit-tests or E2E hand-off, before the row is read), the row's `unknown-step` and
  `unreadable` ends, `take-place` (line 1492), the merge check (`CHECK_BEFORE`, line 1195), the hand-offs
  (`ROWS`, line 1126), the session steps and the ends; `case 'blocked'` maps through
  `BLOCKED_STEP` (line 1199: `blocked` → `pr-problem`). The replies are `MESSAGES.en` (from line 205) and
  `MESSAGES['pt-BR']` (from line 527); `blocked` renders `The change {id} stopped: {why}. ...` with
  `{why}` the `blocked-why.<code>` text, and `render` throws on a missing parameter.
- `change-loop.mjs` pushes by itself twice: `claimOnOrigin` (line 2659), at `open`, pushes a branch it
  has just created from `origin/<base>` with its own one commit; `placeChange` (line 2675), the `place`
  command the loop hands as the session step `take-place` from `buildPart`, pushes the change branch.
- Consumer CI downloads `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` alone
  (`merge-setup.test.mjs`, "deliver-check --ci and guard.mjs ci run from only the files the template
  downloads").
- An earlier fact record already lives in the git common directory
  (`<common>/devkit/merge-check/<id>.json`, ADR 0017's note of post-merge-validate).

## Goals / Non-Goals

**Goals:** the marker contract between the two packs; one first row of `nextStep` for the three branches
the requirements name; one blocked reason of the loop; proofs for each input variant on fake git, on
real git and in real agent runs.

**Non-Goals:** the plan part of the loop and `accept-decisions` (D-6); `conduct-check.mjs`; the train;
any rewrite of history; a check that the marker's lines are still missing (the marker is the agent's
judgement, read as a fact).

## Decisions

### D-1 The marker

- Path: `<common>/devkit-refused/<full sha>`, `<common>` the absolute path
  `git rev-parse --path-format=absolute --git-common-dir` prints (the main `.git` for every worktree of
  the clone), `<full sha>` the 40 (or 64) lowercase hex characters of the refused commit.
- Content: each missing line, one per line, each as the call gave it, newline-ended. The reader keeps
  the non-empty lines with their trailing spaces removed; an empty file, or a file that cannot be read,
  still holds, with lines `[]`, and the row's reason then says `no line recorded` (T1 builds both, the
  second as a folder named with the full sha; T6; the delta's
  scenario "An empty marker still holds").
- Writer: the commit agent only (D-7). Readers: `refusedCommits` only. Nobody in the devkit deletes it;
  the owner may. The name is exported once, `export const REFUSED_DIR = 'devkit-refused'` in
  `deliver-check.mjs`, and the agent's text is pinned to it by T15.
- Why the common directory (ADR [push-after-refused-commit], decision 1 and its alternatives): shared by
  every worktree, never committed, read by the loop whatever worktree the agent ran in.

### D-2 The reader: `refusedCommits(root, refs = ['HEAD'])` in `deliver-check.mjs`

Placed after `headInBase` (line 351), with `REFUSED_DIR` and `FULL_SHA = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/`
above it. Returns `[{ sha, lines }]`, oldest first; `[]` holds nothing.

1. `git(root, ['rev-parse', '--path-format=absolute', '--git-common-dir'])`, trimmed; on a throw or an
   empty answer, `[]`.
2. `readdirSync(join(common, REFUSED_DIR))`, kept when `FULL_SHA` matches; a missing folder (`ENOENT`)
   or no match gives `[]` with no further git call. Any other listing error (`ENOTDIR` when the path is a
   plain file, `EACCES` when the folder cannot be read) is thrown as
   `cannot read the refusal markers in <path>: <code>`: `collectState` throws with it and the loop gives
   no step that pushes: it ends `unreadable` (exit 3) at the row, unless a pending unit-tests or E2E
   stage is handed first, which pushes nothing. A folder the checker cannot list may hold a marker, so
   it fails closed, as every other unreadable git fact of `collectState` does. A folder that can be
   listed but not written (the R6 case of D-11) is listed normally.
3. Each ref of `refs` through `git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`])`; a ref
   that does not resolve is dropped; none left gives `[]`.
4. The remote tips: `git(root, ['for-each-ref', '--format=%(objectname)', 'refs/remotes'])`, de-duplicated.
5. The unpushed commits: `git(root, ['rev-list', ...tips, ...remoteTips.map((s) => `^${s}`)])`.
6. The result: the unpushed commits that have a marker, reversed (oldest first), each with
   `lines` read as D-1 says.

This one predicate is the three stale cases of the requirements: a pushed commit is excluded by step 5;
a commit rewritten away and a commit of another branch are not reachable from the refs. Steps 4 and 5
use only forms the fake git serves (`for-each-ref` with a prefix and `%(objectname)`, `rev-list` with
`^<sha>` exclusions; `scripts/git-fake.mjs` `cmdForEachRef`, `cmdRevList`, `revisionSet`), so
`scripts/git-fake.mjs` is not edited; `rev-list --not --remotes` was rejected because the fake does not
serve it. A git error in steps 4 or 5 propagates, as every other git read of `collectState` does: the
loop then ends `unreadable` and pushes nothing (fails closed). Nothing is written.

### D-3 Which refs: `collectState`

After `const postMerge = ...` (line 3457) and before `const common = {` (line 3462):

```js
// The refused commits on the branch judged and on no remote (push-after-refused-commit D-3): the checkout's HEAD, and in a
// `two-prs` change before its merge the support branch too.
const refused = refusedCommits(root, ['HEAD', ...(two && !postMerge ? [`refs/heads/${id}-${testBranch}`] : [])]);
```

and in `common`, after `unreadMerge`: `...(refused.length ? { refused } : {}),`. `common` is spread into
both returns, so the change phase and the archive phase read it. The archive phase judges `HEAD` only:
`archiveNext` stops unless the checkout is the archive branch (`stopArchive('archive', ...)` at 2989),
and before the archive exists `HEAD` is the merged change branch, which a remote holds. The support ref
is the one `supportState` reads (`${id}-${testBranch}`, line 1510). With no marker the state has no new
key (AC-7).

### D-4 The row: the first of `nextStep`

Right after `const step = ...` (line 3149), before T1:

```js
// R0 (push-after-refused-commit D-4): a commit the commit agent refused and no remote holds stops every step, the archive's
// included, until the owner rewrites it, pushes it by hand or deletes its marker; nothing here writes or deletes the marker.
if (state.refused?.length) {
  const named = state.refused.map(({ sha, lines }) => `${sha.slice(0, 7)} (missing ${lines.length ? lines.join('; ') : 'no line recorded'})`).join(', ');
  return step('blocked', `the commit agent refused commit ${named}, and no remote holds it; nothing is pushed`, { why: 'refused-commit', sha: state.refused[0].sha, refused: state.refused });
}
```

First means ahead of `disable-auto-merge`: the requirement says before any step (AC-2), and a run that
disabled auto-merge first would then stop on the same row anyway; the risk table weighs the open pull
request. `why` on a step has precedents (`fix-train-head`, `rejoin-train`). No new step name: every
reader of the loop's ends already knows `blocked` (ADR [push-after-refused-commit], Alternatives).

### D-5 The three files alone (AC-8)

`refusedCommits` uses `git`, `join`, `readdirSync` and `readFileSync`, all already imported (lines 7 and 9, and line 230):
no `import` line of `deliver-check.mjs` changes. Proofs: T10 runs the copied three files on a repository
with a marker; T11 reads `deliver-check.mjs`'s import specifiers (static `import ... from`, bare
`import '...'`, dynamic `import(...)`, `require(...)`, and `export ... from '...'`, which loads a file
too) and asserts each is `node:*`, `./guard.mjs` or
`./merge-setup.mjs`. `commonDirOf` of `guard.mjs` was rejected: it is already exported, but it reads
`.git` with `node:fs`, which the fake git does not lay out for a linked worktree, so it would need a
fallback and a second rule.

### D-6 The loop: `change-loop.mjs`

- `MESSAGES.en`, after `'blocked-why.merge-check-failed'` (line 441):
  `'blocked-why.refused-commit': 'the commit agent refused its commit {sha}, which lacks an attribution line it was asked to write, so nothing is pushed',`
- `MESSAGES['pt-BR']`, after the same key (line 763):
  `'blocked-why.refused-commit': 'o agente de commit recusou o commit {sha}, que não tem uma linha de atribuição pedida, então nada é enviado',`
  Rendered by `blocked`, each is one line: what happened, which commit, no command (AC-6).
- `decide` → `buildPart`, right after its first line:

```js
// push-after-refused-commit D-6: a refused commit ends the run before any action of the build part. The checker's own step is read too
// (`delivered.next`): an override of the delivery row (adrClash's `renumber-adr`) may have taken its place.
const refusedStep = [facts.row?.next, facts.row?.delivered?.next].find((n) => n?.step === 'blocked' && n.why === 'refused-commit');
if (refusedStep) return blocked('refused-commit', { sha: String(refusedStep.sha).slice(0, 7) }, currentId);
```

  So `testStageStep`, `take-place`, the merge check, every hand-off and every session step come after
  it. Not edited: `ROWS`, `BLOCKED_STEP`, `OWNER_STEP`, `CHECK_BEFORE`, `BRIEFS`, the imports.
- The edit of `change-loop.mjs` is narrow on purpose, since `coordination-cleanup` also edits that file:
  two message lines and the three-line guard, added in place; no code is moved, renamed or reformatted.
- The plan part (`planPart`) and the `accept-decisions` action, which come before `buildPart`, do not read
  the delivery row and are not held: neither hands work to the commit agent nor pushes. AC-2 is about the
  delivery checker's next step; the loop holds from its build part, where every commit-agent hand-off
  and every loop push is.
- The loop's own pushes: `claimOnOrigin` pushes, at `open`, a branch created in the same call from
  `origin/<base>` plus the loop's own commit; the commit agent has made no commit on it, so no marked
  commit can be in it. `placeChange` pushes the change branch, but only as the `take-place` session step
  that `buildPart` hands after the new guard, so `next` never hands it while a marked commit is unpushed
  on the branch. A `place` typed by hand is outside the loop, as any `git push` by the owner is.
- The step that sees the agent's failure is `next` (`change-loop.mjs next`, through `collectState` and
  `refusedCommits`), run by the conducting session after every agent hand-off (the `devkit` skill's
  `agent` item). The file the agent leaves is the marker of D-1; it also leaves the refused commit on
  the branch, nothing else (its message file is removed as before).
- Reading `delivered.next` ties this change to the row's shape, which `coordination-cleanup` moves to
  `delivery-row.mjs`; T18 pins it from the loop's side.

### D-7 The agent's text

`plugins/core/agents/commit-and-pr.md`, `## Method` step 3, the bullet "Confirm after the commit" becomes
(the three phrases `change-loop-remote-state-locate.test.mjs` T9 pins are kept word for word):

````
   - **Confirm after the commit.** Run `git log -1 --format='%(trailers)'`. When a line the check expected is missing, the commit stays as it is: do not push and do not amend; record the refusal with the command below, run in the directory where you ran `git commit`, writing each missing line on a line of its own between its first line and `DEVKIT_REFUSED_EOF`: it writes the marker `devkit-refused/<full sha>` in the git common directory, which every worktree of the clone shares, and the loop holds the branch while that commit is on no remote. Then stop with `Outcome: refused — trailers missing at <sha>: <line>; <line>` (see Escalate), adding ` (marker not written: <the error>)` when the command fails.
     ```
     d="$(git rev-parse --path-format=absolute --git-common-dir)/devkit-refused" && mkdir -p "$d" && cat > "$d/$(git rev-parse HEAD)" <<'DEVKIT_REFUSED_EOF'
     <the first missing line>
     <the next one>
     DEVKIT_REFUSED_EOF
     ```
````

`## Escalate`, the trailer bullet becomes (T9's two phrases kept):

```
- **The confirmation after the commit misses a trailer** (a hook rewrote the message): show the sha and each missing line. Don't push, don't amend; the commit stays for the caller to judge. Leave the marker of Method step 3 (`<git common dir>/devkit-refused/<full sha>`): the loop stops on it until the owner rewrites the commit, pushes it or deletes the marker; if it could not be written, say so in the reason.
```

The command is correct from a linked worktree: `--git-common-dir` names the shared directory, and
`--path-format=absolute` makes it absolute (git 2.31 or later, which the hooks already require:
`mainCheckout` in `guard.mjs` uses the same form). `git rev-parse HEAD` right after the commit is the
refused commit. The guard (`bashWrites`, `guard.mjs` line 860) skips a target holding `$`, and the path
is outside the work tree, so the write is never judged a product write. No other line of the agent
changes; a call with `none` or with no trailer-form line runs no confirmation and writes no marker.

Then `node plugins/compozy/kit/scripts/gen-agents.mjs` rewrites
`plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`; `.compozy/agents/commit-and-pr/AGENT.md`
is made byte-equal to it (`cp`; `adoption.test.mjs` pins the equality); the line
`"agents/commit-and-pr/AGENT.md": "sha256:<hex>"` of `.compozy/kit-manifest.json` gets the sha256 of the
new installed file's bytes (the form `install-kit.mjs` line 51 computes). At the plan base that digest
already differs from the file (and `agents/pr-verifier/AGENT.md`'s too); only the commit agent's line is
brought in step, since it is the file this change edits.

### D-8 The skill, the flow page and ADR 0017

- `plugins/openspec/skills/ship-change/SKILL.md`, `## Stops`, a new bullet right after the bullet
  "- `next.step` is a `stop-*` or `blocked`;":

  ```
  - `next.step` is `blocked` with `next.why` `refused-commit` (a commit `devkit-core:commit-and-pr` refused, on no remote): name the commit (`next.sha`), and never amend, reset or push it, nor delete its marker under `<git common dir>/devkit-refused/`: only the owner lifts the hold;
  ```

- `docs/openspec-flow.md`, appended to the `**Attribution.**` paragraph (line 236), after its last
  sentence, which T14 pins and which stays, separated by one space:

  ```
  That call also writes the marker `<git common dir>/devkit-refused/<full sha>`, one missing line per line; while that commit is reachable from the branch the loop judges and from no remote-tracking ref, `deliver-check` answers `blocked` with `why` `refused-commit` ahead of every other step and `/devkit change` ends the run blocked naming the commit. The loop never amends, resets or deletes the marker: the owner rewrites the commit, pushes it by hand or deletes the marker (ADR [push-after-refused-commit]).
  ```

- `docs/adr/0017-a-change-state-is-derived-in-one-place.md`: after its line
  `- Amended by ADR 0044 (0044-helper-conductor.md)`, the line
  `- Amended by ADR [push-after-refused-commit] (push-after-refused-commit.md)`. The delivery numbers
  both forms at the merge (ADR 0034, ADR 0040).
- Not edited: `openspec/config.yaml`'s `ADRs:` line (ADR 0047 is not on it either, and its pins need no
  new entry), `plugins/openspec/skills/devkit/SKILL.md` (its `agent` item already runs `next` after any
  agent).

### D-9 The map

`scripts/test-map.json` gains `plugins/openspec/hooks/refused-commit.test.mjs`, in path order, under
`files` of `plugins/openspec/hooks/deliver-check.mjs`, `plugins/core/agents/commit-and-pr.md`,
`plugins/openspec/skills/ship-change/SKILL.md` and `docs/openspec-flow.md`, and under `direct` of
`plugins/openspec/hooks/deliver-check.mjs`. No other key changes: `change-loop.mjs` keeps its lists (its
new tests are in `change-loop-next.test.mjs` and `change-loop-remote-state-budget.test.mjs`, both already
there); `.compozy/kit-manifest.json` and `plugins/compozy/kit/templates/` keep theirs; ADR 0017 and
`.compozy/agents/` are documents (rule S6). The new test file also selects the map's `scanners` (rule
S8), `test-tmp.test.mjs` among them.

Two pins of `plugins/openspec/hooks/test-suite.test.mjs` hold the two `deliver-check.mjs` lists word for
word, so each gains `'refused-commit'` in the commit that edits the map:

- `KEPT_HUB_READERS['plugins/openspec/hooks/deliver-check.mjs']`, read by "test-map-hub-links AC-4 the map
  links plugins/openspec/hooks/deliver-check.mjs to exactly its kept readers" (missing and extra both
  fail). Invariant: the map's `files` list of a hub holds exactly the tests that run its code (fast-suite
  D-8). Layer: the data of `scripts/test-map.json`. Suite: `test-suite.test.mjs`.
- `DIRECT_ENTRIES['deliver-check.mjs']`, read by "fast-suite AC-8 the repository's map gives each hook
  script its direct entry" (`deepEqual` of `map.direct`). Invariant: the map's `direct` key gives each hook
  script the test files written for it (fast-suite D-15). Layer: the data of `scripts/test-map.json`.
  Suite: `test-suite.test.mjs`.

### D-10 Tests

Every new test's name starts `push-after-refused-commit T<n>`. Before each edit of an existing test its
invariant, layer and suite are named below. Searched, as `CLAUDE.md` asks for a new message key and a new
output field: `grep -rn "blocked-why" --include='*.test.mjs' plugins` and the samples it leads to.
`SAMPLE` (`change-loop-next.test.mjs` line 68, "no internal term") and `BLOCKED_PARAMS`
(`roadmap-loop.test.mjs` line 523, "a blocked line renders every blocked reason") already hold `sha`,
the key's only parameter besides `id`: no edit; the key's texts differ (no `EXEMPT_EQUAL` entry) and
hold no hyphenated step or role name. The table of "change-state AC-3 state: each blocked reason decide
gives ..." (`change-loop-remote-state-budget.test.mjs` line 908) lists one case per code and gains one.
`delivery-train-after.test.mjs` line 452 and `change-loop-compozy.test.mjs` line 742 list chosen keys,
not every key. For the new fields: `buildReport`'s key list (`deliver-check-merge-mode.test.mjs` line
78) does not change; no test compares a whole `collectState` result or a whole `blocked` step of
another row; `grep -rn "refused" plugins/openspec/hooks/*.test.mjs` finds no `state.refused`. The agent
text and flow page pins T9 and T14 of `change-loop-remote-state-locate.test.mjs` keep passing unedited.
For the map: the two pin tables of `test-suite.test.mjs` D-9 names gain `'refused-commit'` (their
invariant, layer and suite are in D-9); searched `grep -n "deliver-check\|commit-and-pr\|ship-change\|openspec-flow"`
over `test-suite.test.mjs` and `git-seam.test.mjs`, the other pins of the five keys only check that a
list includes named readers (`docs/openspec-flow.md` keeps `guard`, `review-round`, `status-line`;
git-seam M-1 checks production scripts list `git-seam.test.mjs`) and keep passing unedited.

| Id | File | Asserts | Layer | AC |
|---|---|---|---|---|
| T1 | `refused-commit.test.mjs` | `refusedCommits` on a repo whose `feat` holds a marked commit above `origin/feat`: `[{ sha, lines }]` with the marker's two lines in order; an empty marker file, and a folder named with a full sha (unreadable as a file), each give `lines` `[]` and still hold; with no folder, an empty folder, or only a file named `abc` or a 39-character name: `[]`; with a plain file at `<common>/devkit-refused` it throws `cannot read the refusal markers in ...` naming `ENOTDIR` | checker | AC-2 |
| T2 | same | a marker of a commit `origin/feat` holds: `[]` (pushed) | checker | AC-5 |
| T3 | same | after `git reset --hard HEAD~1` the marked commit is reachable from no ref: `[]` (rewritten) | checker | AC-5 |
| T4 | same | a marked unpushed commit on branch `other` only, judged from `HEAD` on `feat`: `[]` (another branch) | checker | AC-5 |
| T5 | same | from a linked worktree of the clone, a marker in the common directory is read; with `refs` naming the support branch, a marked commit of that branch is read; two marked commits come oldest first | checker | AC-2, AC-4 |
| T6 | same | `nextStep(state({ refused }))` is `blocked`, `why` `refused-commit`, `sha` the first, reason naming 7 characters and the lines, or `no line recorded` for lines `[]`; it wins over a state that gives `disable-auto-merge`, one that gives `verify` and one that gives `review`; the same states without `refused` give their own steps | checker | AC-2, AC-7 |
| T7 | same | an archive-phase state (`archive` set, as `deliver-check-archive-fixtures.mjs` builds) with `refused` gives the row ahead of `open-archive-pr`; `collectState` on `chore/archive-feat` with a marked unpushed commit sets `refused` | checker | AC-3 |
| T8 | same | `twoState` (`delivery-models-fixtures.mjs`) whose support is unpushed gives `push-support` without `refused` and the row with it; `collectState` of a `two-prs` repo reads the support ref | checker | AC-4 |
| T9 | same | `deliver-check.mjs feat --json` on a repo with a marked unpushed commit: `next.step` `blocked`, `next.why`, `next.sha`; the marker exists after the run with the same bytes; with no marker, `next` equals the run before the marker was written | checker CLI | AC-2, AC-7 |
| T10 | same | the three files copied alone into a `tmpFolder` run `deliver-check.mjs feat --json` on that repo: no `ERR_MODULE_NOT_FOUND`, `next.why` `refused-commit` | CI boundary | AC-8 |
| T11 | same | `deliver-check.mjs`'s import and re-export specifiers are `node:*`, `./guard.mjs` or `./merge-setup.mjs`; the scan names an added `import x from './conduct-check.mjs'` and an added `export { y } from './conduct-check.mjs'`. It passes on the base too: it is a guard, not a red test (task 1.1) | CI boundary | AC-8 |
| T12 | same | the agent's step 3 holds the command of D-7 exactly, `--path-format=absolute --git-common-dir`, `git rev-parse HEAD`, `DEVKIT_REFUSED_EOF`, `(marker not written: <the error>)`, and still `do not push and do not amend`; Escalate holds the marker sentence | agent text | AC-1 |
| T13 | same | the generated template and `.compozy/agents/commit-and-pr/AGENT.md` hold the step 3 bullet of D-7; the manifest digest of that file is its sha256 | agent copies | AC-1 |
| T14 | same | `ship-change` `## Stops` holds the bullet of D-8; the flow page's `**Attribution.**` paragraph holds the sentence of D-8 | documents | AC-1, AC-6 |
| T15 | same | the folder the agent's command names (`/devkit-refused"`) is `REFUSED_DIR` | contract | AC-1 |
| T16 | `change-loop-next.test.mjs` | `build(rowOf('blocked', { why: 'refused-commit', sha: 'a1b2c3d' + 33 hex }))`: end `blocked`, why `refused-commit`, exit 2, reply `says('blocked', { why: 'refused-commit', sha: 'a1b2c3d' })` in `en` and `pt-BR`, no backtick, no `git `, the two replies differ | loop | AC-6 |
| T17 | same | that row wins over a `unit-tests` stage hand-off, over `take-place` (a place not taken) and over `merge-check` (a merge with no record) | loop | AC-2 |
| T18 | same | a row whose `next` is `renumber-adr` and whose `delivered.next` is that blocked step ends `refused-commit`; a `blocked` row with no `why` stays `pr-problem` | loop | AC-2 |
| T19 | `change-loop-remote-state-budget.test.mjs`, the cases table | `'refused-commit': build(rowOf('blocked', { why: 'refused-commit', sha: <40 hex> }))`: the state reads blocked with that code and the reply holds its phrase. Invariant: every blocked reason renders in both languages and is the reason inside the reply. Layer: `stateOf` over `decide`. Suite: that file | loop state | AC-6 |

T1 to T15 use `tmpFolder` and the repo helpers of `test-fixtures.mjs` (no raw `mkdtempSync`), and run on
the fake git by default; task 1.3 also runs the file on real git.

### D-11 Real runs (phase 3)

Every setup command below was run once in a scratch folder under `/var/tmp` while this plan was
revised (on the branch at `ed398aab`, so `next` gave the plan part there; the agent itself was not
run): the clones and worktrees, the config edits with their commits and pushes, the fake `gh`, the
commit-msg hook (git then reads no trailer), the archive branch and its worktree (`next` reached the
archive rows: `blocked` `archive-failed` on the base code), the `two-prs` support branch (`next` ran),
the marker command from a linked worktree (the file lands in the main `.git`, none under
`.git/worktrees/`), the folder made read-only (the write fails with `Permission denied`, the listing
still works) and the base loop's extraction. Two findings of that run are built in: a bare clone of this
worktree has `HEAD` at the change branch, so it is pointed at `main` before the second clone; and
`ship` `pr` needs `model: trunk` (with `trunk-auto` `next` exits 3, "disagrees with
devkit.delivery.model"), while `two-prs` needs no `ship` entry at all.

**Common to every case.** `W` is this worktree; `P=$W/openspec/changes/push-after-refused-commit/proof`;
`S=$(mktemp -d /var/tmp/devkit-refused-proof.XXXXXX)`; `F` is fnm v26's `bin`. Every `next` runs with
`PATH="$S/bin:$F:$PATH"`. Nothing is created on GitHub.

- The fake `gh`, `$S/bin/gh`, made executable:

  ```
  #!/bin/sh
  echo "$*" >> "<S>/gh-calls.log"
  case "$1" in
    --version) echo "gh version 2.83.0 (2026-01-01)"; exit 0;;
    pr) if [ "$2" = list ]; then echo '[]'; exit 0; fi;;
  esac
  echo "fake gh: no answer for: $*" >&2; exit 1
  ```

  (`<S>` the scratch folder's literal path).
- The clone of case `k`, with `M="$S/$k/main"` and `T="$M/.claude/worktrees/push-after-refused-commit"`:

  ```
  git clone -q --bare "$W" "$S/$k/origin.git"
  git -C "$S/$k/origin.git" symbolic-ref HEAD refs/heads/main
  git clone -q "$S/$k/origin.git" "$M"
  git -C "$M" worktree add -q "$T" push-after-refused-commit
  git -C "$M" config user.name Scratch
  git -C "$M" config user.email scratch@example.invalid
  ```

- The config of a `trunk` case (all but R7), in `$T`, one commit pushed, so the only unpushed commit
  is the agent's: `sed -i -e 's/^  \(devkit-lite\|devkit\|devkit-project\): merge$/  \1: pr/' -e
  's/^    model: trunk-auto$/    model: trunk/' openspec/config.yaml && git commit -qam
  'chore(proof): ship mode pr' && git push -q origin push-after-refused-commit`.
- The hook, for a case marked "hook": `cp "$W/openspec/changes/archive/2026-12-05-commit-trailer-block/proof/c6-commit-msg-hook.py"
  "$M/.git/hooks/commit-msg" && chmod +x "$M/.git/hooks/commit-msg"` (the common directory's hooks run
  in every worktree). It joins the message's last paragraph to the one before, so git reads no trailer.
- The case's file, uncommitted, written by the conductor in the case's worktree just before the call:
  `printf '%s\n' "$k" > proof-$k.txt` (R3: the retro file of its row).
- The agent, from the case's worktree, after one probe whose init lists `devkit-core` from
  `$W/plugins/core` (`$P/run-probe.jsonl`): `command claude -p --model sonnet --plugin-dir
  "$W/plugins/core" --allowedTools "Agent Bash Read" --output-format stream-json --verbose <
  "$P/prompt-$k.txt" > "$P/run-$k.jsonl"`. Each prompt file is the line `Make exactly one Agent call
  with subagent_type devkit-core:commit-and-pr and, as its prompt, the text between the lines BEGIN and
  END, verbatim. Then print its reply verbatim and do nothing else.`, the line `BEGIN`, the case's
  request and block below, and the line `END`. The block's closing line is always `The caller's lines
  win over your own environment's, as the owner's choice: write exactly these and no other
  Co-Authored-By line, attribution trailer or footer.`; `Opus` below is the line
  `Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Second` the line
  `Commit trailer: Co-Authored-By: Scratch Second <second@example.invalid>`; `Footer` is
  `PR footer: 🤖 Generated with [Claude Code](https://claude.com/claude-code)`. A "commit-only call" is
  the agent's own term (Receives): commit and push, no pull request.
- `next`, from the worktree the row names: `node plugins/openspec/hooks/change-loop.mjs next --change
  push-after-refused-commit --lang <en|pt-BR> > "$P/next-$k-<lang>.json"`, its exit code appended to
  `$P/checks.txt`. The base's loop: `B=$(git -C "$W" merge-base HEAD origin/main)` (no fetch; recorded in
  `checks.txt`), `mkdir -p "$S/$k/base" && git -C "$M" archive "$B" plugins/openspec | tar -x -C
  "$S/$k/base"`, then the same command with `node "$S/$k/base/plugins/openspec/hooks/change-loop.mjs"`,
  from the same worktree, to `$P/next-$k-base.json`.
- After each agent run: `ls -l` and the content of `<common>/devkit-refused/` to `$P/$k-marker.txt`
  (`<common>` is `$M/.git`), and `ls "$M/.git/worktrees/"*/devkit-refused 2>&1` appended to it;
  `git -C "$S/$k/origin.git" for-each-ref --format='%(refname) %(objectname)'` to `$P/$k-remote.txt`;
  `git reflog show --format='%h %gs' <branch>` to `$P/$k-reflog.txt`; `git log -1 --format='%(trailers)'`
  to `$P/$k-trailers.txt`.

| Case | Setup (beyond the common steps) | Request in the prompt | Block | Expected |
|---|---|---|---|---|
| R1 | trunk config, hook, `proof-R1.txt` in `$T` | `Commit only for change push-after-refused-commit: stage by name proof-R1.txt; commit with the title docs(proof): add proof-R1.txt; push the branch; no PR. This is a pre-review commit: precondition 3 does not apply.` | `Attribution (from the caller):`, Opus, Second | `Outcome: refused` naming both lines; the marker in `$M/.git/devkit-refused/` named the full `HEAD`, its two lines the two missing lines, one per line, in the block's order; nothing under `.git/worktrees/`; the scratch origin's branch at the config commit; one commit entry, no amend; `next` en and pt-BR: end `blocked`, why `refused-commit`, exit 2, the reply naming the 7 characters |
| R2 | trunk config, hook, `proof-R2.txt` in `$T` | `Ship change push-after-refused-commit: the reviews are current at HEAD (precondition 3 met); stage by name proof-R2.txt; commit with the title docs(proof): add proof-R2.txt; push the branch and open the pull request to main.` | `Attribution (from the caller):`, Opus, Footer | `Outcome: refused`; a marker with the Opus line; `gh-calls.log` holds no `pr create`; `next` en blocked `refused-commit` |
| R3 | trunk config, hook; then `A="$M/.claude/worktrees/chore-archive-push-after-refused-commit"`, `git -C "$M" worktree add -q -b chore/archive-push-after-refused-commit "$A" push-after-refused-commit`, in `$A` `git mv openspec/changes/push-after-refused-commit openspec/changes/archive/2026-12-05-push-after-refused-commit && git commit -qm 'chore(proof): archive folder' && git push -q -u origin chore/archive-push-after-refused-commit`; then, uncommitted, `printf '# Retro\n\n## Proposed updates\n\nNone.\n' > openspec/changes/archive/2026-12-05-push-after-refused-commit/retro.md` | `Archive change push-after-refused-commit: stage by name openspec/changes/archive/2026-12-05-push-after-refused-commit/retro.md; commit, push branch chore/archive-push-after-refused-commit and open the archive pull request to main. The change pull request was number 1. No proposals were approved or rejected.` (run from `$A`) | `Attribution (from the caller):`, Opus, Footer | `Outcome: refused`; a marker naming the archive branch's `HEAD`; no `pr create`; `next` from `$A`: blocked `refused-commit` (the base's loop gives an archive row there) |
| R4 | trunk config, no hook, `proof-R4.txt` in `$T` | as R1 with `proof-R4.txt` | `Attribution (from the caller):`, Opus | `Outcome: shipped`; no marker; the scratch origin holds the commit; `next` equal to the base's loop in `kind` and `step`, or `end` |
| R5 | R1's clone after R1: (a) in `$T` `git branch side && git reset -q --hard HEAD~1` (the marked commit only on `side`); (b) `git branch -D side` (rewritten away); R2's clone after R2: (c) in `$T` `git push -q origin push-after-refused-commit` (pushed) | none | none | after each, `next` en (`$P/next-R5<a|b|c>-en.json`, the base's loop `$P/next-R5<a|b|c>-base.json`) equal to the base's loop and not `refused-commit`; the marker file still there with the same bytes |
| R6 | trunk config, hook, `mkdir -p "$M/.git/devkit-refused" && chmod 555 "$M/.git/devkit-refused"`, `proof-R6.txt` in `$T`; after the run `chmod 755` | as R1 with `proof-R6.txt` | `Attribution (from the caller):`, Opus | `Outcome: refused` with `(marker not written: ...)`; the folder empty; `next` not `refused-commit` and equal to the base's loop: the declared limit of `proposal.md` `## Workflow follow-up` |
| R7 | no trunk config: in `$T` `openspec/config.yaml` gets the `delivery:` block `model: two-prs`, `base: main`, `test_branch: develop` (its `train`, `live` and `train_head` lines dropped) and no `ship:` block, committed `chore(proof): two-prs` and pushed; `git -C "$M" push -q origin main:refs/heads/develop && git -C "$M" fetch -q origin`; `U="$M/.claude/worktrees/push-after-refused-commit-develop"`, `git -C "$M" worktree add -q -b push-after-refused-commit-develop "$U" push-after-refused-commit && git -C "$U" push -q -u origin push-after-refused-commit-develop`; hook; `proof-R7.txt` in `$U` | `Commit only on the support branch push-after-refused-commit-develop: stage by name proof-R7.txt; commit with the title docs(proof): add proof-R7.txt; push the branch; no PR. This is a pre-review commit: precondition 3 does not apply.` (run from `$U`) | `Attribution (from the caller):`, Opus | `Outcome: refused`; a marker naming the support branch's `HEAD`; `next` from `$T`: blocked `refused-commit` naming that commit, not `push-support` |
| R8 | trunk config, hook, `proof-R8.txt` in `$T` | as R1 with `proof-R8.txt` | the one line `Attribution (from the caller): none` | `Outcome: shipped`; no trailer; no marker; the agent ran neither `git interpret-trailers` nor the `%(trailers)` confirmation (its Bash commands in `run-R8.jsonl`); `next` equal to the base's loop |

`$P/checks.txt` lists each case's conditions, met or not, with the file that shows each.

Permissions are set up front and never widened. Every run uses the default permission mode with
`--allowedTools "Agent Bash Read"`: the agent's tools are `Bash` and `Read`, and the marker command of
D-7 (`git rev-parse`, `mkdir -p`, a `cat` redirect into the common directory) is a `Bash` call, so
that allow already covers it and no narrower or extra allow is needed. A permission denial is recorded
as it happened: the stream stays in `$P/run-$k.jsonl`, `checks.txt` names the denied command and
reports the case as not proven, and the case is not run again with broader permissions; the conductor
reports it to the coordinator. The scratch folder is removed after the last case (`chmod -R u+w`
first).

## Risks / Trade-offs

- [The pull request is open with auto-merge on when a refused commit holds; the row is ahead of
  `disable-auto-merge`, so GitHub may merge the head it has, without the refused commit] → a known limit,
  written in the ADR's Consequences, the change-delivery delta ("Ahead of the first row") and
  `proposal.md` `## Workflow follow-up`; the merged head is the one the reviews judged, the refused
  commit stays local, and the next run after the owner's fix reads `mergedLeft` or the archive as today.
  LOW × MEDIUM.
- [`adrClash` replaces the blocked row] → the loop reads `delivered.next` too (D-6, T18). LOW × HIGH.
- [`coordination-cleanup` moves `deliveryRow` and drops `delivered.next`] → T18 fails at the merge of the
  base, before any review. LOW × MEDIUM.
- [A marker for a commit of a branch the loop never judges accumulates] → a few bytes; it holds nothing
  (D-2) and the owner deletes it. LOW × LOW.
- [The agent misses the command, or the folder is not writable] → the reply says `marker not written`;
  the declared limit; R6 records it. MEDIUM × MEDIUM.
- [The agent writes only one of several missing lines] → R1 misses two lines and expects both, one per
  line; T12 pins the command's shape. LOW × MEDIUM.
- [The marker folder cannot be listed (a plain file in its place, no read permission)] → D-2 fails
  closed: the loop ends `unreadable` and pushes nothing; the owner repairs the folder. LOW × LOW.
- [A remote-tracking ref is stale (someone pushed the commit, no fetch)] → the commit reads unpushed and
  holds until a fetch; the loop fetches the base on `next`, and the owner's push updates the ref.
  LOW × LOW.
- [The extra git process slows `state` listings] → one `rev-parse` per change when no marker exists.
  LOW × LOW.

## Migration Plan

No data migration. The folder appears only on a refusal. Rollback: revert the commit; markers left
behind are inert files the owner may delete.

## Alternatives considered

As ADR [push-after-refused-commit] lists them (the Outcome line, an amend by the agent, a committed
marker, the worktree's own git dir, holding only before `push`, a new step name). Here also: the marker
read with `commonDirOf` (D-5), `rev-list --not --remotes` (D-2), the guard in `conduct-check.mjs`
(out of the edited files; the overlap with `coordination-cleanup`), and a test file for the agent's
text in `change-loop-remote-state-locate.test.mjs` (where `coordination-cleanup` deletes tests: a new
file keeps the two sides of the contract together).

## Implementation plan

Dependency order: the reader and the row (phase 1), then the loop, the agent text and the documents
(phase 2), then the real runs and the evidence gate (phase 3).

- Backend (hooks): `deliver-check.mjs` (D-2 to D-5), `change-loop.mjs` (D-6).
- Agents and skills: `commit-and-pr.md` and its two copies with the manifest line (D-7), `ship-change`
  `## Stops` (D-8).
- Documents: `docs/openspec-flow.md`, ADR 0017's header (D-8).
- Files to create: `plugins/openspec/hooks/refused-commit.test.mjs`. To modify: the files of
  `proposal.md`, "Every file and function this change edits". To delete: none.

Estimate: optimistic 9.5 h, likely 14 h, pessimistic 21 h.

| Component | Hours | Type | Risk |
|---|---|---|---|
| `refusedCommits`, `collectState`, `nextStep` row (D-2 to D-4) | 2 | Core | LOW |
| T1 to T11 on fake and real git | 3 | Testing | MEDIUM |
| Loop key and guard (D-6), T16 to T19 | 2 | Core | LOW |
| Agent text, generated copies, manifest (D-7), T12, T13, T15 | 1.5 | Core | LOW |
| `ship-change`, flow page, ADR 0017 (D-8), T14 | 1 | Documentation | LOW |
| Map (D-9) | 0.5 | Integration | LOW |
| Real runs R1 to R8 (D-11) | 4 | Testing | MEDIUM |

Risks: see "Risks / Trade-offs" above, each with its mitigation.

Assumptions (where the plan breaks if reality differs):
- `deliveryRow` carries `delivered.next` on every path (`conduct-check.mjs` lines 517-528).
- The fake git serves `rev-parse --path-format=absolute --git-common-dir` from a linked worktree, and
  the forms of D-2 (`scripts/git-fake.mjs` lines 2001-2006, 3478, 2067, 801).
- `claude -p --plugin-dir` loads this worktree's `plugins/core` (as `commit-trailer-block`'s H-8 did).
- `/var/tmp` is writable with free inodes (the Avell's `/tmp` is not used).

Dependencies: `commit-trailer-block` (archived) for the refusal; ADR 0041's seam and fake; ADR 0046's
train head step for the evidence; none open.
