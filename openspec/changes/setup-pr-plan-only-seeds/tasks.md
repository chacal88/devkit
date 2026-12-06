<!-- devkit-stage tasks result=passed attempt=1 commit=a2b72891d56d2ab9972de6c526331d85e2e2f53d -->
# Tasks

Change: `setup-pr-plan-only-seeds` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, `specs/reviews-check/spec.md`). Plan base: `a2b72891`
on `main` `0c9f6b57`; `origin/main` is at `a2dc26d0` (see Workflow follow-up). Script: `devkit-lite`
(no `design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: the code
(H-1), the tests (H-2) and the doc text (H-3) are fixed below. The only edited files outside
`openspec/changes/setup-pr-plan-only-seeds/` are `plugins/openspec/hooks/deliver-check.mjs`,
`plugins/openspec/hooks/deliver-check-cli.test.mjs` and `docs/openspec-flow.md`. No test file is added,
removed or moved, so `scripts/test-map.json` is not edited (`deliver-check-cli.test.mjs` is already in
it). No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md`
carries the release. `CLAUDE.md` is never edited. The implementer never commits; every check below
reads the working tree.

Suite runs on this machine (macOS), for every run of this plan:

- `df -h /` first: low space fails tests once with `ENOSPC`.
- No suite file runs while `/var/tmp/devkit-suite/whole-suite.lock` exists: check before each run and
  again after it (`while [ -e /var/tmp/devkit-suite/whole-suite.lock ]; do sleep 30; done`).
- A run starts only while the 1-minute load average (`uptime`) is under 8.
- Every run gets `env TMPDIR=/var/tmp/devkit-suite` before the command and `--concurrency=3`
  (the gates below are written without the prefix; the `--own-files` gate takes `--concurrency=3` too
  on this machine). Each run is a background command of the tool, never with a shell `&`, on the fake
  git (no `DEVKIT_SUITE_GIT`). No whole-suite run.
- Proof files are saved, as printed, under `openspec/changes/setup-pr-plan-only-seeds/proof/`; scratch
  repositories live in the session's scratchpad, never in the tree. End every task with
  `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `seeds-sentence` | 1.1, 1.2, 1.3, 1.5, 1.6 |
| AC-2 | `today-text-otherwise` | 1.1, 1.3, 1.5, 1.6 |
| AC-3 | `flow-page-says-how` | 1.4, 1.6 |
| AC-4 | `no-other-behaviour` | 1.1, 1.3, 1.6, 2.1, 2.2 |

## The how

**H-1 The code.** In `plugins/openspec/hooks/deliver-check.mjs` (`runSeveral` starts at line 4265 at
the plan base, 4279 on `origin/main` `a2dc26d0`; `roadmapFacts` at 2025 on both), add one module
constant beside `runSeveral`:

`const ROADMAP_SEEDS = 'these plan-only changes are open lines of a roadmap (roadmap seeds); a pull request of seeds alone is refused: add them to the pull request of a change that delivers';`

and, in the branch `if (!judged.length && plans.length)`, compute
`const seeds = plans.every((n) => { const r = roadmapFacts(root, n.change); return r.listed && !r.ticked; });`
and build the message as today's text, unchanged, followed by `; ${ROADMAP_SEEDS}` only when `seeds`
is true. The `fail: ${message}` line, the note lines, the header, exit 1 and the `--json` object
(`error: message`) keep their shape. Nothing is exported and nothing is imported: `roadmapFacts` is a
function of the same module, and the reader is unchanged (no second parser). Inputs, as the reader
decides them today: a change listed in no roadmap, or in an empty or absent roadmap file, is not a
seed; a change listed in several roadmaps takes the first listing (the default roadmap, then the named
ones by name); a line marked `[x]` or `[X]` is ticked, so not a seed. A touched change on another
schema is a note in either case and does not enter the predicate. The single-change path (`checkOne`)
is not touched.

**H-2 The tests.** All in `plugins/openspec/hooks/deliver-check-cli.test.mjs`, beside `severalRepo`
(line 1123), in the suite `node scripts/test-suite.mjs`; layer: the checker's CI entries run as
processes (`deliver-check --ci` through `runCi`, and `guard.mjs ci` too where `bothEntries` is named)
on a fixture repository on the fake git. `severalRepo` gains an option `files = {}` merged into the
base commit's files after `'src/a.ts'` (`files: { 'src/a.ts': 'a\n', ...files }`); no existing caller
passes it. The tests hold their roadmap text as fixture constants and never read the live roadmaps.
Changes `next` (schema `devkit`) and `later` (schema `devkit-lite`) use `PLAN_TASKS`. Each test is
named `setup-pr-plan-only-seeds AC-<n> ...`:

| Test | Fixture roadmap (base files) | Invariant | Expected |
|---|---|---|---|
| T1 seeds in the default roadmap (AC-1) | `openspec/roadmap.md`: an open line for `next` and one for `later` | every plan-only change open in the default roadmap adds the sentence | both entries: exit 1; last line equals today's line followed by `; ` and the sentence, byte for byte |
| T2 seeds in a named roadmap (AC-1) | `openspec/roadmaps/seeds.md` with the same two lines; no `openspec/roadmap.md` | a named roadmap counts as the default does (ADR 0039) | as T1 |
| T3 no roadmap line (AC-2) | `openspec/roadmap.md` listing only `other` | a roadmap that lists neither leaves today's text | both entries: exit 1; last line equals today's line, byte for byte |
| T4 mix (AC-2) | `openspec/roadmap.md` with an open line for `next` only | one plan-only change that is no seed leaves today's text | as T3 |
| T5 ticked line (AC-2) | `openspec/roadmap.md`: `next` ticked (`[x]`), `later` open | a ticked line is no seed | as T3 |
| T6 `--json` (AC-1) | as T1 | `error` carries the same text as the `fail:` line | both entries with `--json`: exit 1, `pass` false, `changes` `[]`, `notes` the two plan-only notes as today, `error` equals T1's text without `fail: ` |
| T7 seed beside a delivered change (AC-4) | `openspec/roadmap.md` with an open line for `next`; `a` delivered and proven | a seed beside a delivered change stays a note | both entries: exit 0, the note line `next holds only a plan (no ticked task in tasks.md); not checked`, last line `pass`, no `roadmap seeds` anywhere |
| T8 one plan-only seed (AC-4) | `openspec/roadmap.md` with an open line for `next`, the only touched change | the single-change path is untouched | exit 1, first line `devkit-reviews: next (schema devkit`, last line matches `fail: .*item 1`, no `roadmap seeds` |

The expected lines are literals in the test file (today's line:
`fail: this PR delivers no change: later, next hold only a plan (no ticked task in tasks.md)`), never
read from the code's constant.

**H-3 The doc text.** In `docs/openspec-flow.md` (lines 776 and 814 at the plan base, 777 and 815 on
`origin/main`):

- Rule 3 of "Which change is checked": after the sentence ending
  `` `this PR delivers no change: <ids> hold only a plan (no ticked task in tasks.md)`. `` and before
  `` With `--json` ``, insert: When every one of those plan-only changes is an open line of a roadmap
  (`openspec/roadmap.md` or a file under `openspec/roadmaps/`), the message goes on:
  `` `; these plan-only changes are open lines of a roadmap (roadmap seeds); a pull request of seeds alone is refused: add them to the pull request of a change that delivers` ``.
  Seeds land in the pull request of a change that delivers: the check judges that change and prints
  each seed as a note. A new project whose ruleset is not applied yet may push its setup commit, seeds
  included, to the base branch before it applies the ruleset that requires `devkit-reviews`; once that
  ruleset is on, seeds land only through the pull request of a change that delivers.
- The error-table row `` `devkit-reviews` fails: `this PR delivers no change` ``: the cause column
  becomes "The PR touches devkit changes and none has a ticked task in `tasks.md` at its head; the
  message adds `(roadmap seeds)` when every one is an open roadmap line"; the fix column becomes "Tick a
  finished task in the change the PR delivers, or add the plan-only folders, roadmap seeds included, to
  the pull request of a change that delivers, where they are notes. A new project may push its setup
  commit to the base branch before it applies the ruleset that requires `devkit-reviews`, never past a
  ruleset that is on". The old advice "or move the plan-only folders to their own PR" goes: such a pull
  request fails the same way. The row keeps three columns and no `|` inside a cell.

**H-4 Tests that pin what this change touches (grep of every test file).** `delivers no change`,
`hold only a plan`, `holds only a plan`, `Tick a finished task` and `move the plan-only folders`:
the only asserting tests are in `plugins/openspec/hooks/deliver-check-cli.test.mjs`, and each stays
byte for byte as it is:

| Lines | Test | Pins | After this change |
|---|---|---|---|
| 1181-1194 | `a plan and a change on another schema ride along as notes and fail nothing` | the plan-only note beside a delivered change | unchanged, passes (no roadmap in its fixture) |
| 1204-1210 | `one plan-only change is judged as before and fails on its unticked tasks` | the single-change path | unchanged, passes |
| 1212-1219 | `several plan-only changes fail saying the pull request delivers no change, naming both` | today's text with `$`, both entries | unchanged, passes (no roadmap in its fixture) |
| 1221-1231 | `a pull request touching only changes on other schemas passes with one note each` | the other-schema pass | unchanged, passes |

No test reads rule 3 or the error-table row of `docs/openspec-flow.md`. The change-planner agent files
use `plan-only` in another sense and are not touched.

**H-5 Estimate, risks, assumptions.** Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-2 tests and the red run | 0.75 | Testing | LOW |
| H-1 code | 0.25 | Core | LOW |
| H-3 doc text | 0.25 | Documentation | LOW |
| Real-run proof (1.5) | 0.5 | Testing | LOW |
| Gates and evidence (1.6, 2.1, 2.2) | 0.75 | Testing | MEDIUM |

- R-1 A base merge moves the lines named here (probability MEDIUM, impact LOW): every place is also
  named by function, test name or heading; after a merge the implementer finds them by name.
- R-2 The `--own-files` gate is long (about 5 minutes on the fake git for a hub such as
  `deliver-check.mjs`) and flakes under load (MEDIUM × LOW): the load and lock rules above; a lone
  failure is re-run as its file alone before it is called a defect.
- R-3 The new-project sentence is read as leave to push past a ruleset (LOW × MEDIUM): its wording says
  "before it applies" and "never past a ruleset that is on", and the checker's message names only the
  pull request of a change that delivers.
- Assumption: in CI the working tree is the PR head (`deliver-check --ci` refuses any other checkout,
  `docs/openspec-flow.md` "What the checkout must be"), so `roadmapFacts` reads the roadmaps the pull
  request carries.
- Dependencies: none beyond the base; ADR 0012 decision 2 stays true.

## 1. The seeds sentence, its tests and the flow page

- [x] 1.1 Extend `severalRepo` with `files` and add T1 to T8 of H-2 in
  `plugins/openspec/hooks/deliver-check-cli.test.mjs`, before any code change. Check:
  `git diff -U0 plugins/openspec/hooks/deliver-check-cli.test.mjs` shows no removed line other than
  the one `severalRepo` signature line and its `gitRepo` call line, and eight new `test(` names starting
  `setup-pr-plan-only-seeds AC-`.
- [x] 1.2 Red run: `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/deliver-check-cli.test.mjs`
  (with the machine prefix) fails exactly T1, T2 and T6, each on the missing sentence, and passes every
  other test of the file. Save its output as `proof/red-run.txt`.
- [x] 1.3 Write H-1 in `plugins/openspec/hooks/deliver-check.mjs`. Check: the same run as 1.2 passes
  every test of the file, T1 to T8 and the four tests of H-4 included; `git diff
  plugins/openspec/hooks/deliver-check.mjs` touches only `runSeveral` and the one constant beside it,
  and adds no `import` line.
- [x] 1.4 Write H-3 in `docs/openspec-flow.md`. Check: `grep -c "roadmap seeds" docs/openspec-flow.md`
  prints 2; `grep -c "move the plan-only folders to their own PR" docs/openspec-flow.md` prints 0;
  `grep -n "never past a ruleset that is on" docs/openspec-flow.md` finds the error-table row; `python3
  scripts/check.py` exits 0.
- [x] 1.5 Real-run proof on real git, in a scratch repository under the session's scratchpad: a `main`
  with `openspec/config.yaml` (`schema: devkit-lite`), two plan-only changes `seed-a` and `seed-b`
  (`.openspec.yaml`, `proposal.md`, a `tasks.md` with no ticked task) and an `openspec/roadmap.md` with
  an open line for each; `refs/remotes/origin/main` set to `main`; a branch `setup` with one commit
  touching both folders. Run `node <worktree>/plugins/openspec/hooks/deliver-check.mjs --ci` and the
  same with `--json`, with `GITHUB_BASE_REF=main`, `GITHUB_HEAD_REF=setup` and
  `DEVKIT_CHANGE`, `DEVKIT_BRANCH`, `GITHUB_EVENT_PATH` empty; save both outputs and exit codes as
  `proof/real-run-seeds.txt` (exit 1, the sentence). Then remove the line of `seed-b` from the roadmap,
  commit, run again and save as `proof/real-run-mix.txt` (exit 1, today's text with no sentence).
- [ ] 1.6 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py && openspec validate setup-pr-plan-only-seeds --type change --strict`
  exits 0 on each part (AC-1 to AC-4); run with the machine prefix and rules above. The run's
  `selected` lines and `suite:` line go in `evidence.md` as their own `pass` row. The file
  `deliver-check-cli.test.mjs` also passes alone (step 1.2's command, green now), as the lean-gates
  check of the coordinator; it is a second row, not a replacement of the gate.

## 2. Evidence gate

- [ ] 2.1 Scope check: `git diff --name-only $(git merge-base HEAD origin/main)` together with
  `git status --short` lists only `plugins/openspec/hooks/deliver-check.mjs`,
  `plugins/openspec/hooks/deliver-check-cli.test.mjs`, `docs/openspec-flow.md` and files under
  `openspec/changes/setup-pr-plan-only-seeds/` (AC-4); save the output as `proof/scope.txt`.
- [ ] 2.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate setup-pr-plan-only-seeds --type change --strict`
  exits 0 on each part (AC-1 to AC-4); on this machine the first part runs as
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=3`, once, under
  the rules above. The pr-verifier records the `--own-files` part as its own `pass` row in
  `evidence.md`, with its `selected` lines (or the file under `proof/` that holds them) and its
  `suite:` line; the `python3 scripts/check.py` part and the validation as their own rows.

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (`a2dc26d0`, merged into this branch before the readiness round; it brings
  `merge-setup-at-base`, which edits `deliver-check.mjs` and `docs/openspec-flow.md` elsewhere); the
  line numbers above move by the amounts H-1 and H-3 give, and nothing else in this plan changes.
- The pr-verifier writes `evidence.md`: AC-1 from T1, T2, T6 and `proof/real-run-seeds.txt`, with
  `proof/red-run.txt` as the red run; AC-2 from T3 to T5, the 1212-1219 test and
  `proof/real-run-mix.txt`; AC-3 from the 1.4 greps and `python3 scripts/check.py`; AC-4 from T7, T8,
  the tests of H-4 and `proof/scope.txt`.
- The delivery reads `release.md` (`devkit-openspec: patch`) and writes the version, the changelog entry
  and the CI pins at the merge.
- The train runs the whole suite on real git at the merge.
- The archive ticks the `setup-pr-plan-only-seeds` line of `openspec/roadmaps/coordinator.md`.
