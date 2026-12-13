<!-- devkit-stage tasks result=passed attempt=1 commit=331ed714ace1eb2242e63beb651ed1a9cde3fb52 -->
# Tasks

Change: `conductor-owner-line-by-hand-request` · Script: `devkit-lite` (no `design.md`: the how is
below, H-1 to H-4 and R-1 to R-5) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, ADR 0044). Plan base: `331ed714` on `main` `154ba186`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/roadmap-conductor/spec.md`, `tasks.md`, `release.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
this `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the
approval stale, while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/conductor-owner-line-by-hand-request/`
the files edited are `plugins/openspec/hooks/request-file.mjs` (H-1) and three existing test files
(H-2): `plugins/openspec/hooks/request-file.test.mjs`, `plugins/openspec/hooks/roadmap-loop.test.mjs`
and `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`. Not edited: `standing-answers.mjs`,
`roadmap-loop.mjs`, `change-loop.mjs`, `plugins/openspec/skills/devkit/SKILL.md` (the sibling change
mediator-from-item-session may edit it), `docs/`. No test file is added or moved, so
`scripts/test-map.json` is not edited (H-4). No version, `CHANGELOG.md` line, catalog line or CI pin is
written and no ADR is written or numbered (ADR 0034: the delivery reads `release.md`).

Test runs. Every task whose check runs a test (1.3, 1.4, 1.5, 2.8) is the conducting session's
(`Conductor:`); the tdd-implementer runs no test. Before the first run, `mkdir -p /var/tmp/obh`. Every
run is `env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs ... --concurrency=3`, a background command
of the tool, never a shell `&`, never bare `node --test`, and none runs while a train's whole suite runs
on the machine; the machine's load is recorded beside each run. A run's output saved under `proof/`
keeps the extracted lines only (each `selected` line, each failing test's name, the `suite:` line and
the exit line), never the raw log. Before the first commit of a proof file,
`grep -rn "/Users/\|/home/\|-home-" openspec/changes/conductor-owner-line-by-hand-request/proof/` prints
nothing: every home path is written `<home>`.

No test was run while this plan was written, and no test is claimed red or green at the base: the new
tests import `REQUEST_GATE_IDS`, which the base lacks, so their files cannot load before H-1. Task 1.4's
mutation is the proof that the AC-2 pin fails when an owner wait's gate is not a request gate.

## How

- **H-1 The request gates, in `plugins/openspec/hooks/request-file.mjs`.**
  - After `export const APPROVAL_WORDS_MAX = 200;`, a comment and
    `export const REQUEST_GATE_IDS = [...GATE_IDS, 'dispute', 'stage', 'by-hand', 'pause', 'draft'];`.
    The comment says: the gates a request may name, every gate a delegation may name (`GATE_IDS` of
    `standing-answers.mjs`) and then the gates of the owner waits that no delegation names (the values of
    `GATE_OF_WHY` in `change-loop.mjs` but `train`, whose change is held `boarded` before any owner
    line); a pin in `roadmap-loop.test.mjs` fails when an owner wait's gate is missing here.
  - `parseRequest`: `if (!GATE_IDS.includes(gate)) return { ok: false, code: 'unknown-gate' };` checks
    `REQUEST_GATE_IDS` instead.
  - `writeRequest`: its first line checks `REQUEST_GATE_IDS` and its refusal reads
    `` `${gate} is not a gate id (${REQUEST_GATE_IDS.join(', ')})` ``; the code (`unknown-gate`), the exit
    (3) and the order of the checks are unchanged, so nothing is read or written before the refusal.
  - Kept: the import `import { GATE_IDS } from './standing-answers.mjs';`, every regex (`REQUEST_HEADER`,
    `REQUEST_FILE` and `ANSWER_FILE` take `[\w-]+`, so `1-by-hand.md` and `1-by-hand.answer.md` are read),
    `middleOf` (the five gates take `## Facts`), `writeAnswer`, `readAnswer`, `listRequests`.
  - Why nothing else changes: `requestCmd` in `roadmap-loop.mjs` calls `writeRequest` then `parseRequest`
    and reads its delegation from `readStandingAnswers(...).delegations[gate]`, which keeps only `GATE_IDS`
    gates, so a request for one of the five always takes the `else` branch: the owner line
    (`ownerWaits[id]`, kept fields of a line `helper-next` wrote, with `request: <n>-<gate>`) and the
    `owner` hold (AC-1, AC-3). `answerCmd` reaches the request through `listRequests`, which reads any
    gate (AC-5's case 3). `owner-wait` keeps its own `GATE_IDS` check (out of scope).
- **H-2 The tests, seven new, none edited.** Every name starts with `owner-line-by-hand AC-`.
  - `plugins/openspec/hooks/request-file.test.mjs` (invariant: a request's gate is checked against the
    request gates, on write and on read; layer: the request file's own gate check, `request-file.mjs`;
    suite: this file). The import of `./request-file.mjs` gains `REQUEST_GATE_IDS`, and a new line imports
    `GATE_IDS` from `./standing-answers.mjs`. After `request AC-14 parse: a text with no header or a gate
    that is not one reads as not ok`:
    - T-1 `owner-line-by-hand AC-2 request gates: REQUEST_GATE_IDS is GATE_IDS then dispute, stage, by-hand, pause and draft, and a request of each is written and read back with its gate`:
      `REQUEST_GATE_IDS` deep-equals `[...GATE_IDS, 'dispute', 'stage', 'by-hand', 'pause', 'draft']`; in
      one fixture, for each id in order, `writeRequest` (the draft's middle section `Summary` for
      `approval`, `Facts` for every other gate) returns `n` = its place from 1 and the file
      `requests/<n>-<gate>.md`, `parseRequest` of that file's text is `ok` with that `gate`, and
      `listRequests` gives the fifteen gates in order. It asserts each of the fifteen gates.
    - T-2 `owner-line-by-hand AC-3 delegable gates: GATE_IDS still holds the ten ids of the plan base, in order`:
      `GATE_IDS` deep-equals `['grill', 'mockup', 'approval', 'retro', 'review-round', 'pr-decision', 'merge', 'decision', 'budget', 'task-left']`.
    - T-3 `owner-line-by-hand AC-4 unknown gate: train and coffee are refused unknown-gate with exit 3 naming every request gate, nothing is written, and parseRequest reads each as unknown-gate`:
      for `train` and for `coffee`, the refusal's `{ code, exit, message }` is
      `{ 'unknown-gate', 3, `${gate} is not a gate id (${REQUEST_GATE_IDS.join(', ')})` }`, the
      `requests/` folder does not exist, and `parseRequest` of a text whose header names the gate is
      `{ ok: false, code: 'unknown-gate' }`. It asserts both gates.
  - `plugins/openspec/hooks/roadmap-loop.test.mjs` (invariant: every gate an owner wait records, the
    train's aside, and the grill's, is a request gate; layer: the gate table of the owner waits,
    `GATE_OF_WHY` and `gateOf`; suite: this file). The import of `./change-loop.mjs` gains `GATE_OF_WHY`,
    and a new line imports `REQUEST_GATE_IDS` and `parseRequest` from `./request-file.mjs`. Right after
    `roadmap-loop replies: every owner wait has a gate`:
    - T-4 `owner-line-by-hand AC-2 every owner wait's gate is a request gate: each value of GATE_OF_WHY but train, and grill, is in REQUEST_GATE_IDS and reads back from a request text`:
      the set of `Object.values(GATE_OF_WHY)` without `train`, plus `grill`, is computed in the test
      (twelve gates at the plan base: approval, retro, merge, decision, dispute, stage, by-hand, mockup,
      budget, pause, draft, grill; the count is not asserted, so a new owner wait joins the set); each is
      in `REQUEST_GATE_IDS` (the failure message names the gate), and `parseRequest` of a request text
      with that gate in its header and the sections `Question`, `Facts`, `Summary` and `Recommendation` is
      `ok` with that gate; `REQUEST_GATE_IDS` does not include `train`; `gateOf` of a `waiting-by-hand`
      end is `by-hand`. It asserts each gate of the set.
  - `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` (invariant: `request` records a line for
    the owner naming its request for every request gate, a delegated hold only for a gate a delegation
    may name, and writes nothing for a refused gate; layer: the `request` command of `roadmap-loop.mjs`
    and the run file it writes; suite: this file). No import changes. After `conductor AC-14 request: a
    missing heading is refused naming it, and a gate the standing answers delegate gets the delegated hold
    and no line`, with the helpers `claimedChange`, `patchFile`, `lineOf`, `draftOf`, `REQUEST`,
    `requestOf` and `fileOf`:
    - T-5 `owner-line-by-hand AC-1 request: a by-hand request on the line helper-next left exits 0, writes requests/1-by-hand.md and names it on the owner line`:
      `claimedChange()`, then `patchFile` sets `ownerWaits.a` to `lineOf({ gate: 'by-hand' })` (the line
      with `request: null` the drive leaves); `requestOf(root, 'by-hand', draftOf(REQUEST()))` exits 0 with
      `{ version: 1, change: 'a', gate: 'by-hand', request: '1-by-hand', delegated: false }`;
      `openspec/changes/a/requests/1-by-hand.md` starts with `<!-- devkit-request gate=by-hand at=` and
      `# Request 1: which cache?`; `ownerWaits.a` has gate `by-hand`, request `1-by-hand`, the two
      questions and the `at` of the seeded line; `holds.a.kind` is `owner` and `claims.a` is gone.
    - T-6 `owner-line-by-hand AC-3 request: dispute, stage, by-hand, pause and draft stay lines for the owner when the standing answers list each under Delegations`:
      `openspec/standing-answers.md` holds `## Delegations` and one line `- <gate>: delegated to Kaue: "settle <gate>"`
      for each of the five; for each gate in that order, `requestOf` exits 0 with `delegated: false` and
      `request` `<n>-<gate>` (n from 1 to 5), `ownerWaits.a` has that gate and that request, and
      `holds.a.kind` is `owner`. It asserts each of the five gates.
    - T-7 `owner-line-by-hand AC-4 request: train exits 3 naming every gate a request accepts, and writes no request and no line`:
      `claimedChange()`; `requestOf(root, 'train', draftOf(REQUEST()))` exits 3 and its stdout holds
      `unknown-gate: train is not a gate id (grill, mockup, approval, retro, review-round, pr-decision, merge, decision, budget, task-left, dispute, stage, by-hand, pause, draft)`;
      `openspec/changes/a/requests/` does not exist, `ownerWaits.a` is undefined and `claims.a` is kept.
  - Counts after H-2 (`grep -c "^test("`): `request-file.test.mjs` 29 → 32,
    `roadmap-loop.test.mjs` 124 → 125, `roadmap-loop-conductor.test.mjs` 172 → 175.
- **The test table, one row per variant of each criterion.**

  | AC | Variant | Proof |
  | --- | --- | --- |
  | AC-1 | `request --gate by-hand` exits 0, writes `requests/1-by-hand.md`, the owner line names it | T-5 (command); T-1 writes and reads `by-hand` among its fifteen; case 1 of the real run (task 2.2) |
  | AC-2 | each of the twelve gates (the eleven of the owner waits, `train` aside, and `grill`) is written and read back | T-1 asserts each of the fifteen request gates on write and read; T-4 asserts each gate of the set it derives from `GATE_OF_WHY` |
  | AC-2 | a new owner wait whose gate a request refuses fails a test | T-4, red under task 1.4's mutation (`proof/mutation.txt`) |
  | AC-3 | `GATE_IDS` holds the same ten ids | T-2 |
  | AC-3 | a request for `dispute`, `stage`, `by-hand`, `pause`, `draft` is an owner line, never a delegated hold | T-6 asserts each of the five, with each listed under `## Delegations` |
  | AC-4 | a gate in neither list is refused `unknown-gate`, on write and on read | T-3 asserts `train` and `coffee` (write and read); T-7 asserts `train` (command) |
  | AC-4 | the refusal names every gate a request accepts | T-3 (the joined list); T-7 (the fifteen ids, literally) |
  | AC-4 | nothing is written | T-3 (no `requests/` folder); T-7 (no `requests/` folder, no owner line, the claim kept) |
  | AC-5 | the tick's request file and the owner line that names it | case 1, task 2.2 |
  | AC-5 | `owner-waits` lists it | case 2, task 2.3 |
  | AC-5 | `answer` writes the answer file | case 3, task 2.4 |

- **H-3 The existing tests that pin what changes.** `grep -rn "unknown-gate\|is not a gate id\|GATE_IDS" --include='*.test.mjs' plugins scripts`
  finds one line: `request AC-14 write: an unknown gate, a missing draft and a draft with no title are
  refused, with exit 3` in `request-file.test.mjs` (gate `coffee`, the code only). `request AC-14 parse: a
  text with no header or a gate that is not one reads as not ok` reads gate `coffee` as not ok. Both stay
  true, and no test pins the ten ids or the refusal's list. `grep -rn "'by-hand'\|gate=by-hand\|1-by-hand" --include='*.test.mjs' plugins`
  finds, at the plan base, the `waiting-by-hand` row of two gate tables (`roadmap-loop replies: every
  owner wait has a gate` in `roadmap-loop.test.mjs`, and a table of `change-loop-remote-state-budget.test.mjs`)
  and a branch named `by-hand` in `release-note.test.mjs`; none writes or reads a request, and none is
  edited. The check of task 1.1 counts T-1 to T-7 by their prefix `owner-line-by-hand AC-`, which no test
  uses at the plan base (`grep -rn "owner-line-by-hand" --include='*.test.mjs' plugins` prints nothing).
- **H-4 The map and the selection.** `scripts/test-map.json` keeps `files` and `direct` entries for
  `plugins/openspec/hooks/request-file.mjs`; every edited test file selects itself (rule S1 of
  `selectTests`) and, being a test file under `plugins/`, selects the map's six `scanners`. Both gates are
  expected to select the same nine files: the three edited test files, `git-seam.test.mjs`,
  `guard.test.mjs`, `test-map-documents.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` and
  `unnumbered-adr-citations.test.mjs`; the gates' own `selected` lines are the proof.

Risks: (1) the sibling mediator-from-item-session merges first and moves a line this change's tests sit
beside (LOW × LOW): the tests are placed by test name, and a base merge re-reads H-2's anchors. (2) The real
tick ends elsewhere than `waiting-by-hand` (the seeded change's stage, a login failure) (MEDIUM × MEDIUM):
task 2.1 checks `flow-check` before the tick and the login probe is run first; a tick that ends elsewhere
is saved as found and reported to the owner, never counted. (3) The guard refuses the conducting
session's edit of `request-file.mjs` for the mutation (LOW × LOW): the tdd-implementer applies and
restores it, and the session only runs the tests. Estimate: 3 / 5 / 8 hours (the real run takes most).

## Real run (AC-5), the conducting session's

The recipe is `openspec/changes/archive/2026-12-06-conductor-real-run-write-refused/proof/setup.md`,
`proof/run.md` and that change's `tasks.md` ("The run"), on this machine, with these differences.

- **R-1 Places.** Under `~/devkit-proof/`, all new and named for this change: `obh-market` (marketplace
  `devkit-obh`; its `core` and `openspec` folders symlinks to this worktree's `plugins/core` and
  `plugins/openspec`, versions copied from their `plugin.json`), `obh-origin.git` (a local bare origin; no
  GitHub repository is created), `obh-scratch` (the project), `obh-seed` and `obh-log` (raw streams, never
  committed). Before creating them, `ls -d ~/devkit-proof/obh-* 2>/dev/null` prints nothing, and the
  session creates and removes `~/devkit-proof/obh-probe` to show it can delete what it creates. The packs
  are installed with `claude plugin marketplace add` and `claude plugin install ... --scope project` in the
  scratch only.
- **R-2 The project.** The scratch's `openspec/config.yaml` has `schema: devkit-lite`, the language `en`
  and **no `ship:` key** for the whole run (a project that declares no ship mode delivers by hand);
  `.claude/settings.local.json` (not committed) sets `DEVKIT_HOOK_LOG` to `~/devkit-proof/obh-log/hook.jsonl`,
  the plugin options language `en`, load limit `400`, machines `[]`. One roadmap line `[ ] obh-item`, its
  change seeded on branch `obh-item` as the recipe seeded `wr-permitted` (`requirements.md`, `proposal.md`,
  `tasks.md`, each `result=passed`, one task writing `notes/by-hand.md` and its gate), with the plan
  approval its flow version asks for, pushed to the bare origin; this worktree's
  `plugins/openspec/hooks/flow-check.mjs obh-item`, read on that branch, names the implementation stage
  next (the stage the recipe's first pass ended `waiting-by-hand` at, `bare-prompt/setup-tick-result.txt`).
- **R-3 The run and the tick.** The run is started with `roadmap-loop.mjs run` and answered with
  `--after task=installed:<id>`, as the recipe's `tasks.md` says; no scheduled task is created. The login
  probe (`ready`) runs first. One tick is one `claude -p` from the scratch with the envelope form of the
  stored prompt (the recipe's `proof/envelope-prompt.txt`, with this scratch's root and task name),
  `--permission-mode acceptEdits`, `--allowedTools "Bash,Read,Write,Edit,Glob,Grep,Agent,Skill,ToolSearch"`,
  `--output-format stream-json --verbose`, on this machine's logged-in `claude`.
- **R-4 The three cases, exactly.** Case 1, the tick's: its drive ends `waiting-for-owner` /
  `waiting-by-hand` and its session runs `roadmap-loop.mjs request --change obh-item --gate by-hand --file <draft>`.
  Case 2, the conducting session's: `roadmap-loop.mjs owner-waits --session <the conducting session's id> --lang en --load-limit 400`
  in the scratch. Case 3, the conducting session's: `roadmap-loop.mjs answer --change obh-item --request 1 --by owner --words "Delivered by hand in the scratch run."`
  in the scratch. Cases 2 and 3 run the scratch's installed `roadmap-loop.mjs` (this worktree's, through
  the marketplace symlink). Then the run is stopped with `roadmap stop` as the recipe's `tasks.md` says,
  and no further tick is fired.
- **R-5 The proof files.** Under `openspec/changes/conductor-owner-line-by-hand-request/proof/`:
  `setup.md` and `run.md` (the places, the versions, the date, the machine, each case and the file that
  proves it), `plugins.txt`, `flow-check.txt`, `probe.txt`, `envelope-prompt.txt`, `no-task.txt`,
  `tick-result.txt`, `request-call.txt`, `1-by-hand.md`, `run-file-after-tick.json`, `owner-waits.json`
  and `answer.txt`. Only extracted lines and copied files; the raw streams stay in `obh-log`.

## 1. The request gates (phase 1)

- [x] 1.1 Write H-2's seven tests T-1 to T-7 and their import lines, before H-1 is made; check: `grep -c "^test('owner-line-by-hand AC-" plugins/openspec/hooks/request-file.test.mjs` prints 3, the same in `plugins/openspec/hooks/roadmap-loop.test.mjs` prints 1 and in `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` prints 3; `grep -c "^test(" ` on the three files prints 32, 125 and 175; `git diff origin/main -- plugins/openspec/hooks/request-file.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` removes no line but the two import lines H-2 extends (the `./request-file.mjs` import of `request-file.test.mjs`, the `./change-loop.mjs` import of `roadmap-loop.test.mjs`) (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 Make H-1 in `plugins/openspec/hooks/request-file.mjs`; check: `grep -c "^export const REQUEST_GATE_IDS = \[\.\.\.GATE_IDS, 'dispute', 'stage', 'by-hand', 'pause', 'draft'\];$" plugins/openspec/hooks/request-file.mjs` prints 1, `grep -c "REQUEST_GATE_IDS.includes(gate)" plugins/openspec/hooks/request-file.mjs` prints 2, `grep -c "!GATE_IDS.includes" plugins/openspec/hooks/request-file.mjs` prints 0, and `git diff --stat origin/main -- plugins/openspec/hooks/standing-answers.mjs plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/hooks/change-loop.mjs plugins/openspec/skills/devkit/SKILL.md scripts/test-map.json` prints nothing (AC-1, AC-2, AC-3, AC-4)
- [x] 1.3 Conductor: run `env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs plugins/openspec/hooks/request-file.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs --test-name-pattern="^owner-line-by-hand AC-" --concurrency=3`; check: it exits 0 with the seven tests T-1 to T-7 passing, extracted lines and the load in `proof/green.txt` (AC-1, AC-2, AC-3, AC-4)
- [x] 1.4 Conductor: the mutation. Save `git diff origin/main -- plugins/openspec/hooks/request-file.mjs | sha256sum`, remove `'draft'` from `REQUEST_GATE_IDS` (the tdd-implementer does the edit and its undo if the guard refuses the session's), run the command of task 1.3, then restore the line; check (red, expected to fail): the run exits 1 with T-4 (`owner-line-by-hand AC-2 every owner wait's gate is a request gate: ...`) among the failing tests and its failure naming `draft`, the failing names and the exit line in `proof/mutation.txt`, and the sha256 after the restore equals the saved one; its `evidence.md` row reads "pass: red under the mutation as the plan expects" with the measured numbers (AC-2)
- [x] 1.5 Gate: `env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs --own-files --direct --concurrency=3` green, run by the session, its `selected` lines (H-4), `suite:` line and exit line saved in `proof/direct.txt` and copied into its own `pass` row of `evidence.md`; `python3 scripts/check.py` exits 0, its own row; each run again after any later merge of the base that stales it; covers AC-1, AC-2, AC-3, AC-4

## 2. The real run, the release note and validation (phase 2, the evidence gate)

- [x] 2.1 Conductor: set up R-1 and R-2; check: `claude plugin list` run in `~/devkit-proof/obh-scratch` shows `devkit-core@devkit-obh` and `devkit-openspec@devkit-obh` enabled at this worktree's versions (`proof/plugins.txt`), `grep -c "ship:" ~/devkit-proof/obh-scratch/openspec/config.yaml` prints 0, and `flow-check.mjs obh-item` names the implementation stage next (`proof/flow-check.txt`); `proof/setup.md` written (AC-5)
- [x] 2.2 Conductor: R-3 and case 1, the tick's `request --gate by-hand`; check: the tick's last `helper-next` reads `end.state` `waiting-for-owner` and `end.why` `waiting-by-hand` (`proof/tick-result.txt`), its session's `request --change obh-item --gate by-hand --file <draft>` printed `{"version":1,"change":"obh-item","gate":"by-hand","request":"1-by-hand","delegated":false}` (the call and its output, `proof/request-call.txt`), the scratch's `openspec/changes/obh-item/requests/1-by-hand.md` exists in the item's worktree (copied to `proof/1-by-hand.md`), and the run file's `ownerWaits["obh-item"]` has gate `by-hand` and request `1-by-hand` with `holds["obh-item"].kind` `owner` (`proof/run-file-after-tick.json`); no `create_scheduled_task` call in any transcript (`proof/no-task.txt`). A `request` that exits 3 and is written again in the same drive, as the tick rule of SKILL.md says, passes, with both calls recorded: this change's claim is that the request accepts the `by-hand` gate, shown by the call with a well-formed draft, and the missing title line is a gap of the tick rule's text, not touched here. A tick that ends elsewhere, or a `request` whose refusal is not written again in the same drive, is saved as found and reported to the owner, and the case has no pass row (AC-1, AC-5)
- [x] 2.3 Conductor: case 2, the conducting session's `owner-waits`; check: its JSON's `lines` hold one line with `change` `obh-item`, `gate` `by-hand`, `request` `1-by-hand` and `new` `true` (`proof/owner-waits.json`) (AC-5)
- [x] 2.4 Conductor: case 3, the conducting session's `answer`, then `roadmap stop`; check: `answer` exits 0 and its `file` is the item's `requests/1-by-hand.answer.md`, whose first line matches `^<!-- devkit-answer by=owner line=none at=\S+ -->$` and second line is `## Answer` (stdout and file in `proof/answer.txt`); `proof/run.md` names each case and its file; the AC-5 rows of `evidence.md` (cases 1, 2 and 3, each its own row) are written by the pr-verifier before review round 1 (AC-5)
- [x] 2.5 Check the release note written with the plan; check: `openspec/changes/conductor-owner-line-by-hand-request/release.md` has `packs:` followed by the one line `- devkit-openspec: patch`, no `marketplace:` or `release:` line, one `## ` title line and no code fence, and `git diff --stat origin/main -- plugins/openspec/.claude-plugin/plugin.json .claude-plugin/marketplace.json CHANGELOG.md docs/adr` prints nothing
- [x] 2.6 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only `plugins/openspec/hooks/request-file.mjs`, the three test files of H-2 and files under `openspec/changes/conductor-owner-line-by-hand-request/` (AC-3)
- [x] 2.7 Check the proof folder; check: `grep -rn "/Users/\|/home/\|-home-" openspec/changes/conductor-owner-line-by-hand-request/proof/` prints nothing, and `ls openspec/changes/conductor-owner-line-by-hand-request/proof/` lists the files of R-5, `green.txt`, `mutation.txt` and `direct.txt` (and `own-files.txt` after 2.8) (AC-5)
- [x] 2.8 Gate: `env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs --own-files --concurrency=3` green, run by the session after the last merge of the base (the evidence gate; run again after any later merge that stales it), its `selected` lines (H-4), `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; `python3 scripts/check.py` exits 0, its own row; `openspec validate conductor-owner-line-by-hand-request --type change --strict` exits 0, its own row; covers AC-1, AC-2, AC-3, AC-4, AC-5

## Workflow follow-up

- At the retro, decide whether `~/devkit-proof/obh-*` is removed; no GitHub repository was created.
- At the retro, the out-of-scope finding of `requirements.md` (a delegation of `review-round` never
  applied to an end of gate `dispute`) becomes a line of `openspec/roadmaps/coordinator.md` if the owner
  wants it.
- Archive the change after the review bench and the merge, then tick
  `conductor-owner-line-by-hand-request` in `openspec/roadmaps/coordinator.md`.
