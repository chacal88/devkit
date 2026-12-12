<!-- devkit-stage tasks result=passed attempt=1 commit=195137e278529221712e728f94589e0073e45f1d -->
# Tasks

Change: `request-file-test-barrier-bound` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `195137e2` on `main` `fdc8897b`. Script: `devkit-lite` (no `design.md`: the how is
below, H-1 to H-5). One phase.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

Work only in this change's worktree, on its branch. The implementer makes no design choice: the edit is fixed
below (H-2). Not edited: `plugins/openspec/hooks/request-file.mjs` and every other product file, every other
test file, `scripts/test-map.json` (no file is added or moved), every document, ADR and `openspec/specs/`. No
task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the
release, `packs: []` (ADR 0034).

**How every test run is made.** Every task whose check runs a test is the conducting session's
(`Conductor:`), never the implementer's. Before each run check `pgrep -fa "[s]cripts/test-suite.mjs"` and the
whole-suite lock: while another suite run holds them, start nothing. A run of the file alone (tasks 1.2 to 1.5)
starts only while `sysctl -n vm.loadavg` shows a 1-minute load under 12; the `--own-files` gate (task 1.8)
starts only on a slot the coordinator grants. Each run is one `env` command with a plain redirect, as a
background command of the tool, never with a shell `&`, after `mkdir -p /private/tmp/rfb`, in the form
`env TMPDIR=/private/tmp/rfb node scripts/test-suite.mjs <arguments>`, and the gate adds `--concurrency=3`
(a short folder of this change's own). `--own-files` selects seven test files here, all by
`request-file.test.mjs`: `git-seam`, `guard`, `request-file`, `test-map-documents`, `test-suite`, `test-tmp` and
`unnumbered-adr-citations` (each `.test.mjs`); since `test-suite.test.mjs` is one of them, the run prints a
`nested run root:` line for this 16-byte `TMPDIR`, over its 11. A
gate's command is written below without the `env` prefix and `--concurrency=3`; its `evidence.md` row copies
the literal command and names the prefix and the flag in its result column. Record `sysctl -n vm.loadavg` as
the first line of each proof file. Save under `openspec/changes/request-file-test-barrier-bound/proof/` only the
lines each task names (the tests' `✔`/`✖` lines with their durations, the `ℹ tests`, `ℹ pass` and `ℹ fail`
lines, the `selected` lines, the `suite:` line and an `# exit <n>` line), never the raw log, with every home
path replaced by `~`. End every task with `git status --short`.

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | the waiting child stops at the bound and exits non-zero (2) when its sibling exits before its ready file | the new test, `bound: 500`, run with the file (H-3) | 1.1, 1.2 |
| AC-1 | the bound is the 10 s default | `grep` of `bound = 10_000` (1.1) and the recorded run of the new test at the default (H-4 R-10) | 1.1, 1.3 |
| AC-1 | the run ends with a failure, never a hang, when the bound is missing | mutation M1 (H-5): the bound check removed, the new test red in about 21 s, the parent's kill ending the child | 1.4 |
| AC-2 | both race tests assert both exit codes are 0 | the `grep` of 1.1 and mutation M2 (H-5): every barrier child exits 1, both race tests red on the codes assertion | 1.1, 1.4 |
| AC-2 | both race tests keep their assertions over 15 rounds and pass | the file run of H-3 (both tests' `✔` lines) | 1.2 |
| AC-3 | no product code changes | the scope check of 1.6 | 1.6 |

## The how

**H-1 The base.** Task 1.7 merges `origin/main` right before the evidence gate when it moved. If a merge moves
or rewrites `race()`, `runAt` or the race tests, the same merge commit corrects `proposal.md` and `tasks.md`
(CLAUDE.md, the base-merge rules) and tasks 1.1 to 1.5 run again, their proof files replaced.

**H-2 The edit (`plugins/openspec/hooks/request-file.test.mjs`).**

- Invariant the race tests keep: two processes writing a request at once get distinct numbers (1 and 2) and
  keep both request files, whatever their gates. Layer: `request-file.mjs#writeRequest`, its exclusive claim
  create and request create. Suite: `plugins/openspec/hooks/request-file.test.mjs`, the `direct` entry of
  `request-file.mjs` in `scripts/test-map.json`. Added for the harness: a barrier wait ends, at `bound` in the
  child and at `bound + 20_000` by the parent's kill, so a lost sibling fails a test instead of hanging the file.
- Why this design: the bound is a parameter so one fast permanent test (500 ms) proves the timeout path with no
  10 s cost on every run, while the two race tests keep the 10 s default, the ceiling for a sibling's process
  start under load. The child measures the bound from its own ready file, so a slow start of the child itself
  never trips it. The parent kill uses `spawn`'s own `timeout` option (Node 22 on CI), so no timer code is
  added, and a killed child reports code `null`, which every codes assertion refuses: that turns a missing
  bound into a failure, not a hang (M1). The quitting sibling is a one-statement script, the smallest child
  that dies before its ready file.

`runAt` (lines 201 to 207 at the plan base) becomes:

```js
// Spawns `node --input-type=module -e <script> <args>` and resolves with its trimmed stdout and its exit code (null when killed).
// `kill` (ms, optional) ends a child still running by then with SIGTERM, so a child that never stops fails its test instead of hanging.
const runAt = (script, args, kill) => new Promise((resolve) => {
  let out = '';
  const child = spawn(process.execPath, ['--input-type=module', '-e', script, ...args], { stdio: ['ignore', 'pipe', 'inherit'], ...(kill ? { timeout: kill } : {}) });
  child.stdout.on('data', (d) => { out += d; });
  child.on('close', (code) => resolve({ out: out.trim(), code }));
});
```

In the answer race test, `const run = ...` ends `runAt(script, [MODULE, change, by, String(start)]).then((r) => r.out);`;
nothing else of that test changes. `race()` and its comment (lines 241 to 258) become:

```js
// Two children write a request each, leaving a barrier together: each drops a ready file and waits for the other's, so the overlap
// does not depend on how fast either process starts. They print the number they got. A child that has not seen the other's ready
// file `bound` ms after writing its own (10 s, the ceiling for a sibling's process start) prints `barrier-timeout` and exits 2; the
// parent kills a child still running `bound` + 20 s after its spawn. With `quits`, the second child exits 3 before its ready file.
async function race(change, drafts, gates, round, { bound = 10_000, quits = false } = {}) {
  const script = `
    const [module, change, gate, file, mine, theirs, bound] = process.argv.slice(1);
    const { writeFileSync, existsSync } = await import('node:fs');
    const { writeRequest } = await import(module);
    writeFileSync(mine, '');
    const until = Date.now() + Number(bound);
    while (!existsSync(theirs) && Date.now() <= until) { /* wait for the other child, at most bound ms */ }
    if (existsSync(theirs)) console.log(writeRequest({ change, gate, file }).n);
    else { console.log('barrier-timeout'); process.exitCode = 2; }`;
  const dir = join(change, '..', `barrier-${round}`);
  mkdirSync(dir);
  const [a, b] = [join(dir, 'a'), join(dir, 'b')];
  const kill = bound + 20_000;
  const runs = await Promise.all([
    runAt(script, [MODULE, change, gates[0], drafts[0], a, b, String(bound)], kill),
    runAt(quits ? 'process.exit(3);' : script, [MODULE, change, gates[1], drafts[1], b, a, String(bound)], kill),
  ]);
  return { printed: runs.map((r) => r.out).sort(), codes: runs.map((r) => r.code) };
}
```

In each of the two race tests, `const printed = await race(` becomes `const { printed, codes } = await race(`
(the rest of that line unchanged), and the line `assert.deepEqual(codes, [0, 0], `round ${round}`);` is added
right after it. After the second race test, one blank line and this test are added:

```js
test('request write race: a barrier child whose sibling exits before its ready file stops at the bound and exits 2', async () => {
  const { change, put, requests } = fixture();
  const { printed, codes } = await race(change, [put(draft()), put(draft())], ['merge', 'merge'], 0, { bound: 500, quits: true });
  assert.deepEqual(codes, [2, 3]);
  assert.deepEqual(printed, ['', 'barrier-timeout']);
  assert.equal(existsSync(requests), false);
});
```

The timed-out child sets `process.exitCode` and ends on its own instead of calling `process.exit(2)`, so its
`barrier-timeout` line is flushed: on macOS a pipe is written asynchronously and `process.exit` can drop it.

Recomputed from the planned diff: 33 lines added and 16 removed (`runAt` 5 and 4, the answer race line 1 and
1, `race()` 15 and 9 (its first comment line unchanged), the two callers 4 and 2, the new test 8 and 0).
`existsSync(theirs)` goes from 1 line to 2; `await race(` from 2 lines to 3; `assert.deepEqual(codes, [0, 0]`
is on 2 lines.

**H-3 The file run (AC-1, AC-2).** `node scripts/test-suite.mjs plugins/openspec/hooks/request-file.test.mjs`.
Expected: the `✔` lines of the two `request write race: two processes ...` tests, of the new
`... a barrier child ...` test and of the answer race test, `ℹ fail 0`, a `suite:` line with `0 fail` and exit
0; the new test's `✔` line shows a duration under 10000 ms (500 ms of wait plus two process starts).

**H-4 The recorded run at the default (R-10, AC-1).** The conducting session removes by Edit `, bound: 500` from
the new test's `race(` call, so it runs at the 10 s default, and runs
`node scripts/test-suite.mjs plugins/openspec/hooks/request-file.test.mjs --test-name-pattern="a barrier child"`.
Expected: the new test's `✔` line with a duration between 10000 and 30500 ms, `ℹ tests 1`, `ℹ pass 1`, exit 0.
It then puts `, bound: 500` back by Edit, never by a git command, and checks it with the 1.1 checks.

**H-5 The mutations (AC-1, AC-2).** Each a scratch Edit on the edited file, run, then restored by Edit and
checked again with the 1.1 checks.

- M1, the bound missing: replace the `while` line of the barrier script by the plan base's
  `while (!existsSync(theirs)) { /* wait for the other child */ }`; run the H-4 command with `bound: 500` in place.
  Expected red, not a hang: the new test's `✖` line after about 20500 ms (the parent's kill), its message
  showing `null` for the first code, `ℹ fail 1`, a non-zero exit.
- M2, a child that does not exit 0: append ` process.exitCode = 1;` to the `else` line of the barrier script,
  before its closing backtick, so every barrier child ends with code 1; run `node scripts/test-suite.mjs plugins/openspec/hooks/request-file.test.mjs --test-name-pattern="two processes writing"`.
  Expected red: both race tests' `✖` lines, each failing on the codes assertion (`[1, 1]` against `[0, 0]`,
  round 0), `ℹ fail 2`, a non-zero exit.

## 1. Barrier bound

- [x] 1.1 Apply the H-2 edit to `plugins/openspec/hooks/request-file.test.mjs` (AC-1, AC-2, AC-3); check:
  `git diff --numstat origin/main -- plugins/openspec/hooks/request-file.test.mjs` prints `33`, `16` and the
  path; on the file, `grep -c "existsSync(theirs)"` prints `2`, `grep -c "bound = 10_000"` prints `1`,
  `grep -c "await race("` prints `3` (the two race tests and the new test `a barrier child whose sibling exits
  before its ready file`), `grep -c "assert.deepEqual(codes, \[0, 0\]"` prints `2` and
  `grep -c "process.exit(3);"` prints `1`.
- [x] 1.2 Conductor: the H-3 file run (AC-1, AC-2); check: exit 0 with the H-3 lines, saved as
  `proof/file-run.txt`, its own `pass` row in `evidence.md`.
- [x] 1.3 Conductor: the H-4 recorded run at the 10 s default, then the restore (AC-1); check: the H-4 lines
  saved as `proof/default-bound-run.txt`; after the restore every check of 1.1 holds again.
- [x] 1.4 Conductor: mutations M1 and M2 of H-5, each restored (AC-1, AC-2); check: each run red as H-5 expects,
  saved as `proof/mutation-m1.txt` and `proof/mutation-m2.txt`, each with a comment line naming the mutated
  line; after each restore every check of 1.1 holds again; one `evidence.md` row each.
- [x] 1.5 Conductor: after the last restore, the H-3 file run again (AC-2); check: exit 0 with the H-3 lines,
  saved as `proof/file-run-after-restore.txt`.
- [x] 1.6 The scope check (AC-3); check: `git diff --name-only origin/main` and
  `git status --short --untracked-files=all` list no path outside
  `plugins/openspec/hooks/request-file.test.mjs` and `openspec/changes/request-file-test-barrier-bound/`;
  `git diff --quiet origin/main -- plugins/openspec/hooks/request-file.mjs scripts/test-map.json` exits 0;
  `grep -rlE "/(Users|home)/" openspec/changes/request-file-test-barrier-bound/proof/` prints nothing.
- [x] 1.7 Conductor: right before the evidence gate, merge `origin/main` again when it moved since the plan
  base, as H-1 states; check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files` green, run on the coordinator's slot as
  `env TMPDIR=/private/tmp/rfb node scripts/test-suite.mjs --own-files --concurrency=3` (AC-1, AC-2, AC-3); its
  first line, `selected` lines, `suite:` line and exit line saved as `proof/gate-own-files.txt`, its own `pass`
  row in `evidence.md`.
- [x] 1.9 `python3 scripts/check.py` prints `all checks passed` and exits 0; check: its own `pass` row in
  `evidence.md`.
- [x] 1.10 Validate the plan; check: `openspec validate request-file-test-barrier-bound --type change --strict`
  exits 0.

## Workflow follow-up

- No real run of a stage agent: the change edits one test file, not what an agent writes, and no plan rule
  reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- No CI-only criterion: every criterion is proven by the local runs above; the train's whole-suite run on real
  git runs the file again.
- Archive the change after the review bench approves and the train merges it.
