<!-- devkit-stage tasks result=passed attempt=1 commit=97f9470dc213b9d589d5a6c9f27467c23fb589a0 -->
# Tasks

Change: `panel-null-stages-sentence` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6) ·
Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`, `requirements.md`,
`release.md`, ADR 0042, ADR 0017). Plan base: `97f9470d` on `origin/main` `9e941496`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/devkit-panel/spec.md`, `specs/project-definition/spec.md`, `tasks.md`,
`release.md`, `.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
this `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the approval stale,
while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/panel-null-stages-sentence/` the files
edited are `plugins/panel/hooks/text.ts`, `plugins/panel/hooks/change-panel.ts`, `plugins/panel/hooks/stage-detail.ts`,
`plugins/panel/hooks/screens.test.tsx` (H-1, H-2), `plugins/openspec/hooks/project-loop.mjs`,
`plugins/openspec/hooks/project-loop-rounds.test.mjs` (H-3), `scripts/check.py` (H-4), `scripts/test-map.json` (H-5),
and one new file, `plugins/openspec/hooks/check-local-identity.test.mjs` (H-4). Not edited: `plugins/panel/types/`,
`plugins/panel/hooks/model.ts`, `reads.ts`, `rows.tsx`, `plugins/panel/hooks/fixtures/`, `change-loop.mjs`,
`flow-check.mjs`, `docs/`, the canonical specs. No version, `CHANGELOG.md` line, catalog line or CI pin is written
and no ADR is written or numbered (ADR 0034: the delivery reads `release.md`). No ADR is needed: the panel picks a
label from the state ADR 0042 has it read, and ADR 0017 decision 1 (the state derived in one place) is untouched.

Test runs. Every task whose check runs a test is the conducting session's (`Conductor:`); the tdd-implementer runs
no test. Before the first run, `mkdir -p /var/tmp/pn`. On this machine every `node scripts/test-suite.mjs` run is
`env TMPDIR=/var/tmp/pn node scripts/test-suite.mjs ... --concurrency=3`, a background command of the tool, never a
shell `&`, never bare `node --test`, and none runs while a train's whole suite runs on the machine; the load is
recorded beside each run. In `evidence.md` the command cell of a gate row is the literal command of its `Gate:`
task, and the `env` prefix and the flags go in the result column. A run's output saved under `proof/` keeps the
extracted lines only (each `selected` line, each failing test's name, the `suite:` line or the panel run's summary
line, and the exit line), never the raw log. Before the first commit of a proof file,
`grep -rn "/Users/\|/home/\|-home-" openspec/changes/panel-null-stages-sentence/proof/` prints nothing: every home
path is written `<home>`.

No test was run while this plan was written. The red runs of tasks 1.2, 2.2 and 2.5 are the proof that the new
tests fail at the plan base; T-11 and T-12 are green at the base (the rule they pin is a pass), as task 2.5 says.

## How

- **H-1 The five sentences, in `plugins/panel/hooks/text.ts`.** In the `change` block of the `PanelText` type,
  `noStages: string` becomes `noStages: { branch: string; previous: string; marker: string; archived: string; unknown: string }`.
  The pt-BR table's `noStages` becomes that object with, byte for byte:
  - `branch`: `As etapas desta change não podem ser lidas: a pasta dela está num branch com outro nome.`
  - `previous`: `As etapas desta change não podem ser lidas: ela começou no roteiro anterior.`
  - `marker`: `As etapas desta change não podem ser lidas: um arquivo dela perdeu a primeira linha, o comentário devkit-stage.`
  - `archived`: `As etapas desta change não podem ser lidas: ela está arquivada.`
  - `unknown`: `As etapas desta change não podem ser lidas.`

  The en table's, byte for byte (double-quoted in the source, as the old `noStages` was):
  - `branch`: `This change's stages cannot be read: its folder is on a branch with another name.`
  - `previous`: `This change's stages cannot be read: it began under the previous script.`
  - `marker`: `This change's stages cannot be read: one of its files lost its first line, the devkit-stage comment.`
  - `archived`: `This change's stages cannot be read: it is archived.`
  - `unknown`: `This change's stages cannot be read.`

  The old sentences (`... o branch do worktree não é o id dela.` and `... its worktree's branch is not its id.`)
  are gone from every file but the archive. The test `the two label tables have the same keys` of
  `model.test.tsx` reads the five leaves of both tables and stays as it is; `no label of either table is empty`
  too.
- **H-2 The choice, in `plugins/panel/hooks/change-panel.ts` and `stage-detail.ts`.** A new exported pure helper
  `noStagesLine(state: PanelsState, text: PanelText): string` in `change-panel.ts`, beside `unreadLine`, with this
  order, first match wins: the state lists stages (`state.stages !== null`): `unknown`; the line
  `` if (state.state === 'archived' || state.branch === `chore/archive-${state.change}`) return n.archived `` (with
  `n` = `text.change.noStages`), so an archived change is judged before the reason code; then a `switch` on
  `state.reason.code` (a `switch`, never an object lookup, so a code such as `toString` is no key): `wrong-branch`
  gives `branch`, `previous-script` gives `previous`, `marker-missing` gives `marker`, and `default` gives
  `unknown`. `stageRowsOf` draws its `stages:none` row with `noStagesLine(state, text)` instead of
  `c.noStages`. In `stage-detail.ts`, `stageRows` imports `noStagesLine` from `./change-panel` and its
  `stages:none` row (`state.stages === null || at === undefined`) reads `noStagesLine(state, text)`, so a state
  that lists stages but not the current one takes `unknown`. The row keys, kinds and places are unchanged, and the
  header comments of both files say the line names its cause. Every field read (`stages`, `state`, `branch`,
  `change`, `reason.code`) is a field of `PanelsState` the panel already parses (`stateEntryOf` of `model.ts`); the
  reason codes are the ones `changeState` of `plugins/openspec/hooks/change-loop.mjs` gives a blocked end
  (`blockedReason`: the code is the end's `why`), pinned by `change-loop-remote-state-locate.test.mjs`
  (`wrong-branch`) and `change-loop-compozy.test.mjs` (`marker-missing`); `previous-script` is the `why` of
  `decide`'s `report.script === 'previous'` line.
- **H-3 The slice archive, in `plugins/openspec/hooks/project-loop.mjs`.** In `archiveCommand`, right after
  `const report = computeFlow(facts, flow, {});` and before the `open` filter: when `report.script === 'previous'`,
  return `{ code: 2, body: { version: 1, slice, result: 'archive-refused', reply: render(l, 'blocked', { id: slice, why: 'previous-script' }) } }`;
  when `report.end?.reasonCode === 'marker-missing'`, the same with
  `render(l, 'blocked', { id: slice, why: 'marker-missing', file: report.end.params.file })`. Nothing is read or
  run after either, so `openspec archive` never runs. `render` of `change-loop.mjs` resolves both: `blocked` is one
  of `BLOCKED_WHY_KEYS`, so `{why}` renders `blocked-why.previous-script` (needs `id`) or
  `blocked-why.marker-missing` (needs `file` and `id`), in both tables (checked while planning). `computeFlow` gives
  `script: 'previous'` also for a schema with no flow declaration (`schema-without-declaration`), so that slice is
  refused the same way. No message key is added: both texts say `/ship-change`, which finishes a change, not a slice
  (proposal, Known limit).
- **H-4 The local identity, in `scripts/check.py` and the new test file.**
  - `scripts/check.py`: a module constant `EXAMPLE_DOMAIN = re.compile(r"(^|\.)example(\.[a-z]+)?$", re.I)` and a
    new function `check_local_identity()`, called from `main()` right after `check_changes_home_path()`. It reads
    nothing unless `(ROOT / ".git").exists()` and `git_out("rev-parse", "--show-toplevel")` resolves to `ROOT` (as
    `on_base` does), so a scratch root whose `.git` is no repository (the fake git's marker folder) or that sits in
    another repository is not read. For each key of `("user.name", "user.email")` in that order it reads
    `git_out("config", "--local", "--get", key)` (a failed read is no value); a value that holds `@` is an example
    address when `EXAMPLE_DOMAIN.search` matches its domain, the text after its last `@`, stripped of spaces and of
    a trailing `>`. With one or two keys matched it appends one problem line, byte for byte:
    `git config --local: an example address in <keys>; remove the local identity with: git config --local --unset-all user.name; git config --local --unset-all user.email`,
    `<keys>` being `user.name`, `user.email` or `user.name and user.email`. The line holds no path and no value.
    The module docstring gains, after the home-path bullet: "- the checked root's local git config, when the root is
    a git checkout, names no example address (a domain `example`, `example.<tld>` or a subdomain of either) in
    `user.name` or `user.email`, so no commit takes a placeholder author;".
  - The fixtures: `setIdentity` of `plugins/openspec/hooks/test-fixtures.mjs` writes `test@devkit.invalid` into
    every `gitRepo()` scratch repository on real git, and the domain `devkit.invalid` does not match; the fake git
    leaves a `.git` folder that real git does not read, so the rule reads nothing there; `adrRepo` of
    `release-note.test.mjs` sets no local identity. This worktree's local config has neither key
    (`git config --local --get user.email` exits 1, checked while planning), so `python3 scripts/check.py` passes
    here, and CI's checkout writes no local identity.
  - `plugins/openspec/hooks/check-local-identity.test.mjs` (invariant: a checkout whose local git config names an
    example address in `user.name` or `user.email` fails `scripts/check.py` with the one line of H-4, and any other
    address, no local value, a root that is no repository and a `.git` that is none pass; layer:
    `scripts/check.py#check_local_identity`, run as a process on a scratch repository made on real git; suite:
    check-local-identity). Its header comment names the invariant, the layer and the suite, and the run line
    `node scripts/test-suite.mjs plugins/openspec/hooks/check-local-identity.test.mjs`. It imports `test`, `assert`,
    `spawnSync`, `join`, `dirname`, `fileURLToPath`, `writeFileSync`, `mkdirSync`, `tmpFolder` from `./test-tmp.mjs`,
    `git` and `GIT_ENV` from `./test-fixtures.mjs`, and `fakeGitFile`, `realGit` from `../../../scripts/git-fake.mjs`;
    it calls `fakeGitFile()` at module level and `realGit(t)` first in each test, so `git init` and `git config`
    run on real git through the fixtures' `git()` (the seam, with `GIT_CONFIG_GLOBAL` and `GIT_CONFIG_SYSTEM` set to
    `/dev/null`); it spawns no git itself (`git-seam.test.mjs`). `check.py` runs as
    `spawnSync('python3', [CHECK_PY, '--root', root], { encoding: 'utf8', env: GIT_ENV })`, so the machine's
    global identity cannot reach the check. A helper makes a `tmpFolder('devkit-check-local-identity-')`, runs
    `git(root, 'init', '-q', '-b', 'main')` and `git(root, 'config', 'user.name' | 'user.email', value)` for each
    value given. Four tests, every name starting `local-identity AC-3 `:
    - T-9 `local-identity AC-3 an example address in user.email fails check.py with the one line that removes the local identity`:
      name `devkit test` and, for each email of `proof@example.com`, `probe@example.invalid`, `a@mail.example.org`,
      `A@EXAMPLE.COM` and `a@example`, exit 1 and stdout trimmed equal to the line with `user.email`. It asserts
      each of the five.
    - T-10 `local-identity AC-3 an example address in user.name fails too, and both keys give one line naming both`:
      name `x@example.com` with email `dev@acme.test` gives the line with `user.name`; name and email
      `proof@example.com` give the one line with `user.name and user.email`.
    - T-11 `local-identity AC-3 a real-looking address, the fixtures' address and near-miss domains pass`: name
      `devkit test` and, for each email of `ana@acme.test`, `test@devkit.invalid`, `a@myexample.com`,
      `a@examples.com` and `a@example-mail.com`, exit 0 and stdout holding `all checks passed`. It asserts each of
      the five. Green at the base.
    - T-12 `local-identity AC-3 no local identity passes, and a root that is no repository or whose .git is none is not read`:
      a repository with no `git config` call, a `tmpFolder` with no `.git`, and a `tmpFolder` with a `.git` folder
      holding only one file (`devkit-git-fake`, as the fake leaves), each exit 0. It asserts each of the three.
      Green at the base.
- **H-5 The map and the selection.** `scripts/test-map.json`: `plugins/openspec/hooks/check-local-identity.test.mjs`
  joins the `files` entry of `scripts/check.py`, in sorted place right after
  `plugins/openspec/hooks/check-home-path.test.mjs`, in the same commit as the new file; the `direct` entry of
  `scripts/check.py` stays `[check-home-path.test.mjs]` (`OTHER_DIRECT_ENTRIES` of `test-suite.test.mjs` pins it),
  and no other key changes. `--own-files` selects, through the map: the `plugins/panel/` entry (ten node test files),
  the `plugins/openspec/hooks/project-loop.mjs` entry, the `scripts/check.py` entry with the new file, the
  `scripts/test-map.json` entry, and the changed test files themselves (rule S1 of `selectTests`); the gate's own
  `selected` lines are the proof. `claude plugin test plugins/panel` runs the panel's `*.test.tsx` files, which the
  node suite does not run. The suite's `*.test.mjs` count under `plugins/` and `scripts/` goes from 111 to 112
  (`find plugins scripts -name '*.test.mjs' | wc -l` at the plan base); both are above 100, so the
  `nestedTmpLimit` threshold of `docs/conventions.md` (12 up to 100 files, 11 from 101) does not move.
- **H-6 The panel tests, in `plugins/panel/hooks/screens.test.tsx`.** Invariant: the change panel and the stage
  detail draw the sentence of the cause the state tells (archived first, then the reason code) and the sentence
  with no cause otherwise, never the branch one by default, in both languages; layer: `change-panel.ts`
  (`noStagesLine`, `stageRowsOf`) and `stage-detail.ts` (`stageRows`) through `changeRows` and `stageRows`; suite:
  `claude plugin test plugins/panel`. The `NO_STAGES` fixture (the real capture of `compozy-driver-gaps`, reason
  code `ready`) is not edited; each variant is `{ ...NO_STAGES, ...fields }`. A helper `noStagesRenders(fields)`
  returns, for `changeView({ state: { at: AT, value: { ...NO_STAGES, ...fields } } })`, the four line lists
  `changeText(v)`, `stageText(v)`, `changeText(v, EN)` and `stageText(v, EN)`, and `expectCause(fields, cause)`
  asserts that the two pt-BR lists contain the cause's pt-BR sentence and none of the other four, and the two English
  lists the same for the English sentences; the sentences are literals of the test, not read from `text.ts`. Placed
  right after `D-9 a change with no stage list shows that its stages cannot be read`, every name starting
  `null-stages AC-1 `:
  - T-1 `null-stages AC-1 wrong branch: the change panel and the stage detail say the folder is on a branch with another name, in both languages`:
    `{ state: 'blocked', reason: { code: 'wrong-branch', text: 'its folder is on a branch with another name' } }`.
  - T-2 `null-stages AC-1 previous script: the change panel and the stage detail say the change began under the previous script, in both languages`:
    `{ state: 'blocked', reason: { code: 'previous-script', text: 'it began under the previous script' } }`.
  - T-3 `null-stages AC-1 lost marker: the change panel and the stage detail say a file lost its devkit-stage line, in both languages`:
    `{ state: 'blocked', reason: { code: 'marker-missing', text: 'the first line is missing' } }`.
  - T-4 `null-stages AC-1 archived: the state archived or the change's own archive branch says it is archived, before any reason code, in both languages`:
    `{ state: 'archived', reason: { code: '', text: '' } }`; `{ branch: 'chore/archive-compozy-driver-gaps', state: 'waiting-on-github', reason: { code: 'merge', text: 'x' } }`;
    `{ branch: 'chore/archive-compozy-driver-gaps', state: 'blocked', reason: { code: 'wrong-branch', text: 'x' } }`;
    `{ state: 'archived', reason: { code: 'marker-missing', text: 'x' } }`. It asserts each of the four.
  - T-5 `null-stages AC-1 no known cause: a run fact, an unknown code or another change's archive branch says only that the stages cannot be read, never the branch sentence`:
    `NO_STAGES` as captured (`ready`); `{ state: 'waiting-for-owner', reason: { code: 'waiting-approval', text: 'x' } }`;
    `{ reason: { code: 'held-place', text: 'x' } }`; `{ state: 'blocked', reason: { code: 'x', text: 'x' } }`;
    `{ state: 'blocked', reason: { code: 'toString', text: 'x' } }`; `{ branch: 'chore/archive-other', reason: { code: 'ready', text: 'x' } }`.
    It asserts each of the six.
  - T-6 `null-stages AC-1 the stage detail of a state that lists stages but not the current one says only that the stages cannot be read, in both languages`:
    `changeView({ state: { at: AT, value: { ...GAPS, stage: 'not-a-stage' } } })`; `stageText` in pt-BR holds
    `As etapas desta change não podem ser lidas.` and in English `This change's stages cannot be read.`.
  - Edited, names unchanged: `D-8 a change with no stage list draws the line that its stages cannot be read and no count, in both languages`
    (its two literals become the `unknown` sentences, pt-BR and English: `NO_STAGES`'s code is `ready`) and
    `D-9 a change with no stage list shows that its stages cannot be read` (its literal becomes the pt-BR
    `unknown` sentence). The grep `grep -rn "noStages\|branch do worktree\|worktree's branch is not" plugins/panel scripts`
    finds, at the plan base, only `text.ts` (the type and the two tables), `change-panel.ts`, `stage-detail.ts`
    and the three literal lines of those two tests in `screens.test.tsx`; `scripts/check.py#check_panel_parity`
    compares only `grammar.ts` and no other test pins the key. `D-8 #8 a change with no stage list reads its
    state's reason as the headline, once, when the owner acts` reads the Now box only and stays as it is.
  - Counts after H-6 (`grep -c "^test("`): `screens.test.tsx` 198 → 204; `model.test.tsx` stays 135.
- **H-3's tests, in `plugins/openspec/hooks/project-loop-rounds.test.mjs`.** Invariant: the slice archive refuses,
  before `openspec archive`, a slice whose stage check cannot read its stages (previous script, lost marker), with
  the checker's reason, and leaves the folder active; layer: `project-loop.mjs#archiveCommand` through `PL.main`
  (`lp`), the entry the command line calls; suite: project-loop-rounds. After
  `project-loop archive: it is refused while a stage is unsettled and leaves the folder active`, with the
  fixtures `readySlice`, `verdictFor`, `headOf2`, `rec`, `commitAll`, `lp` and `body`: a helper makes
  `readySlice(t)`, records the review (`verdictFor`, then `record-review billing` exits 0), asserts the slice's
  `.openspec.yaml` holds the line `x-devkit-flow: 1` (the pin `open` writes), rewrites `business.md` to
  `# business\n` (its header gone), drops the `x-devkit-flow:` line when asked, and commits.
  - T-7 `null-stages AC-2 archive: a slice whose first stage file lost its marker is refused archive-refused with the checker's reason and stays active`:
    `archive billing` exits 2 and its body deep-equals `{ version: 1, slice: 'billing', result: 'archive-refused', reply: CL.render('en', 'blocked', { id: 'billing', why: 'marker-missing', file: 'openspec/changes/billing/business.md' }) }`;
    the same with `--lang pt-BR` gives the pt-BR render; `openspec/changes/billing` exists and
    `openspec/changes/archive` holds nothing but `.gitkeep`.
  - T-8 `null-stages AC-2 archive: a slice begun under the previous script is refused archive-refused with the checker's reason and stays active`:
    the same with the pin dropped and `CL.render(<lang>, 'blocked', { id: 'billing', why: 'previous-script' })`.
  - Count after (`grep -c "^test("`): `project-loop-rounds.test.mjs` 30 → 32.
- **The test table, one row per variant of each criterion.**

  | AC | Variant | Proof |
  | --- | --- | --- |
  | AC-1 | folder on another branch (`wrong-branch`), change panel and stage detail, pt-BR and en | T-1 asserts the four renders |
  | AC-1 | previous script (`previous-script`), both panels, both languages | T-2 asserts the four renders |
  | AC-1 | lost stage marker (`marker-missing`), both panels, both languages | T-3 asserts the four renders |
  | AC-1 | archived: state `archived` | T-4, its first variant, four renders |
  | AC-1 | archived: the change's own `chore/archive-<id>` branch during the archive pull request | T-4, its second variant (code `merge`), four renders |
  | AC-1 | archived is judged before the reason code | T-4, its third and fourth variants (`wrong-branch` and `marker-missing` codes); M-1 turns T-4 red (task 1.4) |
  | AC-1 | no known cause: a run fact replaced the reason | T-5 (`ready`, `waiting-approval`, `held-place`); D-8 and D-9 as edited (`ready`) |
  | AC-1 | no known cause: an unknown code, never the branch sentence | T-5 (`x`, `toString`, another change's archive branch), each render without the branch sentence |
  | AC-1 | the stage detail with stages listed but the current stage not among them | T-6, both languages |
  | AC-2 | `marker-missing`: exit 2, `archive-refused`, the checker's reason, folder stays | T-7 (en and pt-BR replies, the folder, the empty archive) |
  | AC-2 | previous script: exit 2, `archive-refused`, the checker's reason, folder stays | T-8 (the same) |
  | AC-3 | an example address in `user.email` fails with the command that removes it | T-9 asserts each of its five addresses (`example.com`, `example.invalid`, a subdomain, upper case, bare `example`) |
  | AC-3 | an example address in `user.name` fails | T-10 (name only, and both keys in one line) |
  | AC-3 | a real-looking address passes | T-11 (`ana@acme.test`, `test@devkit.invalid`, three near-miss domains); M-2 and M-3 turn it red (task 2.8) |
  | AC-3 | no local value passes | T-12 (no identity, no `.git`, a `.git` that is none); `python3 scripts/check.py` in this worktree (task 2.14) |

Risks: (1) a sibling change edits `screens.test.tsx` or `archiveCommand` before this one merges (LOW × LOW): the
tests are placed by test name, and a base merge re-reads H-2, H-3 and H-6. (2) A developer's checkout that holds a
placeholder identity fails `python3 scripts/check.py` at once, and with it `validate-type.test.mjs`'s run of the
check on the repository (MEDIUM × LOW): that is the rule's point; the line says the command, and CI has no local
identity. (3) `claude plugin test plugins/panel` needs the desktop app's runtime (LOW × MEDIUM): it runs on this
machine (checked by the coordinator); a run that cannot start is reported, never counted. (4) The guard refuses the
conducting session's edits of product code for a mutation (LOW × LOW): the tdd-implementer applies and restores
each scratch edit, and the session only runs the tests. Estimate: 3 / 5 / 8 hours.

## 1. The panel's sentence (phase 1)

- [ ] 1.1 Write H-6's tests T-1 to T-6, the helpers `noStagesRenders` and `expectCause`, and the edits of the two D-8 and D-9 tests in `plugins/panel/hooks/screens.test.tsx`, before H-1 and H-2 are made; check: `grep -c "^test('null-stages AC-1 " plugins/panel/hooks/screens.test.tsx` prints 6, `grep -c "^test(" plugins/panel/hooks/screens.test.tsx` prints 204, `grep -c "branch do worktree\|worktree's branch is not" plugins/panel/hooks/screens.test.tsx` prints 0, `git diff origin/main -- plugins/panel/hooks/screens.test.tsx` removes no line but the three literal lines of the D-8 and D-9 tests, and `git diff --stat origin/main -- plugins/panel/hooks/fixtures` prints nothing (AC-1)
- [ ] 1.2 Conductor: run `claude plugin test plugins/panel` on the tests of 1.1 before H-1 and H-2; check (red, expected to fail): it exits non-zero with T-1 to T-6, `D-8 a change with no stage list draws the line that its stages cannot be read and no count, in both languages` and `D-9 a change with no stage list shows that its stages cannot be read` failing and no other test failing, the failing names, the summary line and the exit line in `proof/panel-red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-1)
- [ ] 1.3 Make H-1 in `plugins/panel/hooks/text.ts` and H-2 in `plugins/panel/hooks/change-panel.ts` and `plugins/panel/hooks/stage-detail.ts`; check: each of the ten sentences of H-1 is found once by `grep -cF` in `plugins/panel/hooks/text.ts`, `grep -rn "branch do worktree\|worktree's branch is not" plugins/panel` prints nothing, `grep -c "export const noStagesLine = (state: PanelsState, text: PanelText): string" plugins/panel/hooks/change-panel.ts` prints 1, `grep -c "noStagesLine(state, text)" plugins/panel/hooks/change-panel.ts` prints 1 and the same in `plugins/panel/hooks/stage-detail.ts` prints 1, `grep -c "noStages\." plugins/panel/hooks/stage-detail.ts` prints 0, and `git diff --stat origin/main -- plugins/panel/types plugins/panel/hooks/model.ts plugins/panel/hooks/reads.ts plugins/panel/hooks/rows.tsx plugins/panel/hooks/fixtures plugins/openspec/hooks/change-loop.mjs` prints nothing (AC-1)
- [ ] 1.4 Conductor: mutation M-1. Save `git diff origin/main -- plugins/panel/hooks/change-panel.ts | sha256sum`; the tdd-implementer replaces, in `noStagesLine`, the line `` if (state.state === 'archived' || state.branch === `chore/archive-${state.change}`) return n.archived `` with `if (false) return n.archived`; the session runs `claude plugin test plugins/panel`; the tdd-implementer restores the line; check (red, expected to fail): the run exits non-zero with T-4 (`null-stages AC-1 archived: ...`) among the failing tests, the failing names and the exit line in `proof/mutations.txt`, and the sha256 after the restore equals the saved one; its `evidence.md` row reads "pass: red under the mutation as the plan expects" with the measured numbers (AC-1)
- [ ] 1.5 Gate: `claude plugin test plugins/panel` green, run by the session after H-1 and H-2 and again after any later merge of the base that brings a file under `plugins/panel/`, its summary line and exit line in `proof/panel.txt` and in its own `pass` row of `evidence.md`; covers AC-1

## 2. The slice archive and the local identity (phase 2)

- [ ] 2.1 Write H-3's tests T-7 and T-8 and their helper in `plugins/openspec/hooks/project-loop-rounds.test.mjs`, before H-3 is made; check: `grep -c "^test('null-stages AC-2 " plugins/openspec/hooks/project-loop-rounds.test.mjs` prints 2, `grep -c "^test(" plugins/openspec/hooks/project-loop-rounds.test.mjs` prints 32, and `git diff origin/main -- plugins/openspec/hooks/project-loop-rounds.test.mjs` removes no line (AC-2)
- [ ] 2.2 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs --test-name-pattern="^null-stages AC-2"` before H-3; check (red, expected to fail): it exits 1 with T-7 and T-8 failing, the failing names, the `suite:` line and the exit line in `proof/archive-red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-2)
- [ ] 2.3 Make H-3 in `archiveCommand` of `plugins/openspec/hooks/project-loop.mjs`; check: `grep -c "if (report.script === 'previous')" plugins/openspec/hooks/project-loop.mjs` prints 1, `grep -c "report.end?.reasonCode === 'marker-missing'" plugins/openspec/hooks/project-loop.mjs` prints 1, both lines come before the line `const open = report.stages.filter(` in the file, and `git diff --stat origin/main -- plugins/openspec/hooks/change-loop.mjs plugins/openspec/hooks/flow-check.mjs` prints nothing (AC-2)
- [ ] 2.4 Write `plugins/openspec/hooks/check-local-identity.test.mjs` (H-4, T-9 to T-12) and, in the same commit, H-5's line in `scripts/test-map.json`; check: `grep -c "^test('local-identity AC-3 " plugins/openspec/hooks/check-local-identity.test.mjs` prints 4, `grep -c "realGit(t)" plugins/openspec/hooks/check-local-identity.test.mjs` prints 4, `node -e "const m=require('./scripts/test-map.json');console.log(m.files['scripts/check.py'].includes('plugins/openspec/hooks/check-local-identity.test.mjs'),JSON.stringify(m.direct['scripts/check.py']))"` prints `true ["plugins/openspec/hooks/check-home-path.test.mjs"]`, and `git diff origin/main -- scripts/test-map.json` adds one line and removes none (AC-3)
- [ ] 2.5 Conductor: run the new file alone right after the map edit, before H-4's `check.py` part: `node scripts/test-suite.mjs plugins/openspec/hooks/check-local-identity.test.mjs`; check (red, expected to fail): it exits 1 with T-9 and T-10 failing and T-11 and T-12 passing (green at the base: the rule they pin is a pass), the map refusing nothing, the failing names, the `suite:` line and the exit line in `proof/identity-red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-3)
- [ ] 2.6 Make H-4's `scripts/check.py` part: `EXAMPLE_DOMAIN`, `check_local_identity()`, its call in `main()` after `check_changes_home_path()`, and the docstring bullet; check: `grep -cF 'EXAMPLE_DOMAIN = re.compile(r"(^|\.)example(\.[a-z]+)?$", re.I)' scripts/check.py` prints 1, `grep -c "^def check_local_identity():$" scripts/check.py` prints 1, `grep -c "^    check_local_identity()$" scripts/check.py` prints 1, and `grep -c "remove the local identity with: git config --local --unset-all user.name; git config --local --unset-all user.email" scripts/check.py` prints 1 (AC-3)
- [ ] 2.7 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/check-local-identity.test.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs`; check: it exits 0 with T-7 to T-12 passing, its `selected` lines, `suite:` line and exit line in `proof/green.txt` (AC-2, AC-3)
- [ ] 2.8 Conductor: mutations M-2 and M-3, each alone. Save `git diff origin/main -- scripts/check.py | sha256sum`; the tdd-implementer replaces the pattern text `(^|\.)example(\.[a-z]+)?$` of `EXAMPLE_DOMAIN` with `(^|\.)example(\.[a-z]+)?` (M-2, the end anchor gone), the session runs `node scripts/test-suite.mjs plugins/openspec/hooks/check-local-identity.test.mjs`, the line is restored; then the same with `example(\.[a-z]+)?$` (M-3, the start boundary gone); check (red, expected to fail): each run exits 1 with T-11 (`local-identity AC-3 a real-looking address, ...`) among the failing tests, the failing names, the `suite:` line and the exit line of each in `proof/mutations.txt`, and the sha256 after the last restore equals the saved one; each `evidence.md` row reads "pass: red under the mutation as the plan expects" with the measured numbers (AC-3)
- [ ] 2.9 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/test-tmp.test.mjs` once, because the change adds a test file under `plugins/`; check: it exits 0, its `selected` line, `suite:` line and exit line in `proof/test-tmp.txt` (AC-3)
- [ ] 2.10 Conductor: after the last merge of the base, `find plugins scripts -name '*.test.mjs' | wc -l` prints the base's count plus one, and both are above 100, so the `nestedTmpLimit` threshold (11 from 101 files) does not move; the two counts and the base commit in `proof/file-count.txt` (AC-3)
- [ ] 2.11 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only the files listed at the top of this file and files under `openspec/changes/panel-null-stages-sentence/`, and `grep -rn "/Users/\|/home/\|-home-" openspec/changes/panel-null-stages-sentence/proof/` prints nothing (AC-1, AC-2, AC-3)
- [ ] 2.12 Check the release note written with the plan; check: `openspec/changes/panel-null-stages-sentence/release.md` has `packs:` followed by the two lines `- devkit-openspec: patch` and `- devkit-panel: patch`, no `marketplace:` or `release:` line, one `## ` title line and no code fence, and `git diff --stat origin/main -- plugins/openspec/.claude-plugin/plugin.json plugins/panel/.claude-plugin/plugin.json .claude-plugin/marketplace.json CHANGELOG.md docs/adr` prints nothing (AC-1, AC-2, AC-3)
- [ ] 2.13 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session after the last merge of the base (the evidence gate; run again after any later merge that stales it), on this machine with `env TMPDIR=/var/tmp/pn` and `--concurrency=3`, written in the result column; its `selected` lines (H-5), `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; covers AC-1, AC-2, AC-3
- [ ] 2.14 Gate: `python3 scripts/check.py` exits 0 with `all checks passed`, its own `pass` row; covers AC-3
- [ ] 2.15 Gate: `python3 scripts/gen-catalog.py --check` exits 0, its own `pass` row; covers AC-1, AC-2
- [ ] 2.16 Gate: `openspec validate panel-null-stages-sentence --type change --strict` exits 0, its own `pass` row; covers AC-1, AC-2

## Workflow follow-up

- The archive commit ticks, by hand, the lines `slice-archive-lost-marker` and `test-leaks-git-author` of
  `openspec/roadmaps/coordinator.md`, appending ` (delivered by panel-null-stages-sentence)` to the end of each,
  and ticks the change's own line `panel-null-stages-sentence` of `openspec/roadmaps/panels.md`.
- At the retro, the owner decides whether the replies of a refused slice get keys of their own that do not name
  `/ship-change` (proposal, Known limit); if so it becomes a line of `openspec/roadmaps/coordinator.md`.
