<!-- devkit-stage tasks result=passed attempt=1 commit=5b8ac7b5a64dbba7ad6411035f7af7dbb584e886 -->
# Tasks

Change: `run-gate-saves-output` · Date: 2026-12-12 · Owner: the repository owner (the coordinator session as
delegate) · PRD / tech spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1,
[specs/compozy-driver/spec.md](specs/compozy-driver/spec.md), [release.md](release.md)). Script:
`devkit-lite` (no `design.md`: the how is below, H-1 to H-8). Plan base: the branch at `5b8ac7b5` on `main`
`719ab3d5`; `origin/main` as last fetched is `719ab3d5`. Two phases.

The plan files (`proposal.md`, `specs/compozy-driver/spec.md`, `release.md` and this `tasks.md`) are not
edited after the plan approval but for ticks: each task's box is ticked in this `tasks.md` when the task is
done, the loop reads the ticks here, and a tick does not make the approval stale, while any other edit of a
plan file does. Notes on a task's result go to `evidence.md` or `proof/`, never onto a task line.

Work only in this change's worktree, on branch `run-gate-saves-output`. The implementer makes no design
choice: every function, test and fixture edit is fixed below. Outside
`openspec/changes/run-gate-saves-output/` the files edited are `plugins/openspec/hooks/change-loop.mjs`
(H-2 to H-5) and `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` (H-6), nothing else: not
`scripts/test-suite.mjs` or its tests (two siblings own them), not the `MESSAGES` table or any other
function of `change-loop.mjs` (two siblings edit them), not `scripts/test-map.json` (no test file is added or
moved), not the CompozyOS loop templates, `CLAUDE.md`, `openspec/standing-answers.md`, an ADR or a document.
No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the
release (ADR 0034 decision 2).

**How every test run is made.** Every task whose check runs a test (1.2, 1.4, 1.5, 1.7) is the conducting
session's (`Conductor:`), never the implementer's, and runs only on the machine slot the coordinator hands
out; the implementer runs no test. Before each run: `df -h /` shows free space, `pgrep -fa "[s]cripts/test-suite.mjs"`
shows no other suite run, and `/var/tmp/devkit-suite/whole-suite.lock` does not exist; while either holds,
start nothing. Check the lock again after the run and run the step again once it is gone if it appeared
during the run. Each run is one `env` command with a plain redirect of its raw output to a file outside the
repository, as a background command of the tool, never with a shell `&`, after `mkdir -p /var/tmp/d`. A
hand run is `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs <arguments> --concurrency=3`. A gate is run
by this worktree's own `run-gate`, never the installed plugin's (which writes no proof file):
`env TMPDIR=/var/tmp/d DEVKIT_TEST_CONCURRENCY=3 node plugins/openspec/hooks/change-loop.mjs run-gate --change run-gate-saves-output --lang en`
(`DEVKIT_TEST_CONCURRENCY` caps the suite's pool, `scripts/test-suite.mjs` line 446 at the plan base); it
ticks the gate task and writes `proof/gate-<task>.txt` itself. A hand run's proof file under
`openspec/changes/run-gate-saves-output/proof/` holds extracted lines only (CONTRIBUTING.md): a first line
`# <command> at <git rev-parse HEAD>`, the failing test names, the `ℹ tests`, `ℹ pass` and `ℹ fail`
lines, the `suite:` line and a last line `# exit <code>`, with the home folder written `~`, never the raw
log. The `evidence.md` row of a gate copies the gate's literal command and names the `env` prefix, the
`run-gate` route and the proof file in its result column. End every task with `git status --short`.

## Test table

Tests P1 to P10 run `run-gate` through `main` on a `gateChange` fixture (the fake git, ADR 0041 decision 3);
H1 to H6 call the exported helpers. Every name starts `change-loop compozy run-gate proof: ` (H-6).

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | a green gate writes `proof/gate-<task>.txt` (`gate-1.2.txt` for task 1.2) | P1 asserts the file's whole text | 1.1, 1.4 |
| AC-1 | per part, in order: two parts, each with its header `# <part> at <HEAD>`, its `selected` and `suite:` lines and `# exit 0` | P1 asserts each (exact text, HEAD read from the fixture) | 1.1, 1.4 |
| AC-1 | nothing else of the output: `start`, `tier:`, `deleted`, `pass` lines, a stderr line, `selected` in mid-line, an indented `suite:` | P1 asserts each (exact text); M1 drops the anchors and P1 goes red | 1.1, 1.4, 1.5 |
| AC-1 | a part with no `selected` or `suite:` line keeps its header and exit line | P2 | 1.1, 1.4 |
| AC-1 | the green reply and the tick are unchanged | P1 asserts the whole reply object and the tick | 1.1, 1.4 |
| AC-1 | the real host: a suite gate run by `run-gate` | the real run of gate 1.7, its `proof/gate-1.7.txt` read by task 2.1 | 1.7, 2.1 |
| AC-1 | the real host: a part that prints neither line (`check.py`) | the real run of gate 2.4, its `proof/gate-2.4.txt` read at the evidence stage | 2.4 |
| AC-2 | red at a middle part: the earlier part and the red one, the last line `# exit 3` | P3 asserts each (exact text) | 1.1, 1.4 |
| AC-2 | no later part is listed | P3 (no `sh b.sh` line) | 1.1, 1.4 |
| AC-2 | no task is ticked | P3 compares `tasks.md` before and after | 1.1, 1.4 |
| AC-2 | the JSON body is as before | P3 asserts the whole reply object (its six fields and values) | 1.1, 1.4 |
| AC-2 | red at the first part | P4 | 1.1, 1.4 |
| AC-2 | a part ended by a signal (a plan decision) | P5 (`# exit SIGTERM`) | 1.1, 1.4 |
| AC-3 | a second run of the same task, red then green, leaves only the second run's lines | P6 | 1.1, 1.4 |
| AC-4 | `selected` and `suite:` lines inside a `=== <file>` block are left out, through `run-gate` | P7; M2 turns blocks off and P7 goes red | 1.1, 1.4, 1.5 |
| AC-4 | lines after the block's closing line are kept; another file's closing line does not close it | P7 and H1 assert each | 1.1, 1.4 |
| AC-4 | a block that never closes drops the rest of its stream (a plan decision) | H1 | 1.1, 1.4 |
| AC-4 | standard output and standard error are read each on its own (a plan decision) | H2 | 1.1, 1.4 |
| AC-4 | the real host: the gate's output holds the suite's `=== <file>` blocks | task 2.1 checks that `proof/gate-1.7.txt` holds one `suite:` line and as many `selected` lines as the files that line counts | 2.1 |
| AC-5 | a path under the root as the run sees it is written relative | P8 (the root as given) and H3 | 1.1, 1.4 |
| AC-5 | a path under the root's real path is written relative | H3 (two explicit forms); H5 proves `pathForms` gives both forms with a symbolic link, on every OS, and M5 drops the real path and H5 goes red; P8 prints the real path too, but the root `run-gate` gets is already a real path, so P8 does not tell the two apart | 1.1, 1.4, 1.5 |
| AC-5 | the root alone is written `.` | P8 and H3 | 1.1, 1.4 |
| AC-5 | a home path outside the root is not written | P8 (`homedir()`), H3 (an explicit folder), H4 (`HOME` and `homedir()` in the list); M3 drops the home entries and P8 and H4 go red | 1.1, 1.4, 1.5 |
| AC-5 | a temporary-folder path outside the root is not written | P8 (`tmpRoot()`, the run's temporary folder), H4 (`TMPDIR`, `/tmp`, `/var/tmp`, `/var/folders` and the three `/private` forms); M4 drops the temporary entries and H4 goes red; the `/private` form of a macOS folder is its real path (M5) | 1.1, 1.4, 1.5 |
| AC-5 | a folder beside the root whose name starts with the root's is not made relative | P8 (dropped, being under the temporary folder) and H3 (kept as it is, being under no machine folder) | 1.1, 1.4 |
| AC-5 | a folder name that only starts like a machine folder, or holds one after a path character, is kept | H3 | 1.1, 1.4 |
| AC-5 | a line holding a root path and a home path is not written | P8 and H3 | 1.1, 1.4 |
| AC-5 | the file holds no such absolute path | P8 asserts the text holds none of the four paths; the real host: task 2.1's `grep`, and `scripts/check.py` at gate 2.4 reads `proof/gate-1.7.txt` | 1.1, 1.4, 2.1, 2.4 |
| decision | a run-gate refused (the run asks for no gate) writes no proof file | P9, green at the base (a pin); M6 makes the folder first and P9 goes red | 1.1, 1.2, 1.5 |
| decision | a proof folder that cannot be made fails the step (exit 3) and ticks nothing | P10 | 1.1, 1.4 |
| decision | a task id character outside letters, digits, `.`, `_` and `-` becomes `-` in the file name | H6 | 1.1, 1.4 |

## The how

**H-1 The base and its merges.** The plan base is `origin/main` at `719ab3d5` plus the open commit
`5b8ac7b5`. Two sibling changes in flight edit other functions and the `MESSAGES` table of
`change-loop.mjs`. Task 1.6 merges `origin/main` right before the gate when it moved. If the merge moves
`runGate`, `tickTask` or the `// Runs the argv the checker built` comment, or splits
`change-loop-compozy-record.test.mjs`, the same merge commit corrects `proposal.md` and `tasks.md` to the
new places (CLAUDE.md, the base-merge rules; `openspec/config.yaml`, Base renames), tasks 1.4 and 1.5 run
again on the merged text (proof files replaced), and every test file the merge touched is run alone once
before the commit.

**H-2 The stream reader (`plugins/openspec/hooks/change-loop.mjs`, a new block between `tickTask` and the
comment above `runGate`).** It starts with the comment line
`// ---- the gate's proof file (run-gate-saves-output): the lines run-gate keeps of each part, and where it writes them.`

```js
const GATE_KEPT = /^(?:selected |suite: )/;
const BLOCK_OPEN = /^=== (\S+)$/;

// The lines of one stream of a gate part that its proof keeps: those starting `selected ` or `suite: `, outside a test
// file's block (`=== <file>` up to its `=== <file>: <status>` line). A block that never closes drops the rest of the stream.
export function gateLines(text) {
  const kept = [];
  let block = null;
  for (const line of String(text ?? '').split(/\r?\n/)) {
    if (block !== null) {
      if (line.startsWith(`=== ${block}: `)) block = null;
      continue;
    }
    const open = BLOCK_OPEN.exec(line);
    if (open) { block = open[1]; continue; }
    if (GATE_KEPT.test(line)) kept.push(line);
  }
  return kept;
}
```

The runner prints `=== <file>`, the file's output, then `=== <file>: <status> <seconds>s`
(`scripts/test-suite.mjs` line 687 at the plan base); its `selected` lines come before the first block and
its `suite:` line after the last (lines 853, 881 and 918). A closing line has spaces, so it never opens a
block; inside a block only that file's closing line ends it.

**H-3 The path rule (same block, after `gateLines`).**

```js
const PATH_CHAR = /[A-Za-z0-9._~-]/;
// What ends a path in running text: after a folder's `/` no name follows, and after a sentence's `.` the folder stood whole.
const PATH_BREAK = /[\s"'`,:;)\]}>\/]/;
const SENTENCE_DOT = /^\.(?:$|[\s"'`,:;)\]}>])/;
const TEMP_FOLDERS = ['/tmp', '/var/tmp', '/var/folders', '/private/tmp', '/private/var/tmp', '/private/var/folders'];

// Where `folder` stands in `text` as a whole path: not right after a path character or a single `/` (the `//` of a URL
// counts as a start), and followed by `/`, a character no path name holds, a sentence's `.`, or the end. The indexes, in order.
function folderStarts(text, folder) {
  const at = [];
  for (let i = text.indexOf(folder); i !== -1; i = text.indexOf(folder, i + 1)) {
    const before = i === 0 ? '' : text[i - 1];
    const after = text[i + folder.length] ?? '';
    if ((before === '/' && !text.slice(0, i).endsWith('//')) || PATH_CHAR.test(before)) continue;
    if (PATH_CHAR.test(after) && !SENTENCE_DOT.test(text.slice(i + folder.length))) continue;
    at.push(i);
  }
  return at;
}

// `path` and its real path, each once, without a trailing slash, the longest first; `/` and an empty path give none.
export function pathForms(path) {
  const forms = [];
  const add = (p) => { const f = String(p ?? '').replace(/\/+$/, ''); if (f && !forms.includes(f)) forms.push(f); };
  add(path);
  try { add(realpathSync(path)); } catch { /* a folder that does not exist has no real path */ }
  return forms.sort((a, b) => b.length - a.length);
}

// The folders of this machine a shared line must not name: the home folder and the temporary folders, by `env` and by
// the process, each with its real path, the longest first.
export function machineFolders(env = process.env) {
  const all = [];
  for (const folder of [env.HOME, homedir(), env.TMPDIR, tmpdir(), ...TEMP_FOLDERS]) {
    for (const form of pathForms(folder)) if (!all.includes(form)) all.push(form);
  }
  return all.sort((a, b) => b.length - a.length);
}

// `line` with every path under a form of the root (`roots`) written relative to it and the root itself written `.`;
// null when it then still names a folder of `machine`.
export function sharedLine(line, { roots = [], machine = [] } = {}) {
  let out = String(line);
  for (const root of roots) {
    for (const i of folderStarts(out, root).reverse()) {
      const end = i + root.length;
      const rest = out[end] === '/' && end + 1 < out.length && !PATH_BREAK.test(out[end + 1]);
      out = rest ? `${out.slice(0, i)}${out.slice(end + 1)}` : `${out.slice(0, i)}.${out.slice(out[end] === '/' ? end + 1 : end)}`;
    }
  }
  return machine.some((folder) => folderStarts(out, folder).length > 0) ? null : out;
}
```

The `node:os` import line gains `homedir` (it becomes `import { availableParallelism, homedir, hostname, tmpdir } from 'node:os';`);
`realpathSync`, `mkdirSync` and `writeFileSync` are imported already. The roots are made relative before the
machine folders are judged, so a root under the home folder or a temporary folder (every real checkout, every
test fixture) keeps its lines. A home folder of `/` (or an empty `HOME`) adds no folder.

**H-4 The file's text and name (same block, after `sharedLine`).**

```js
// The text of proof/gate-<task>.txt for the parts run, in order: per part `# <part> at <head>`, its kept lines of standard
// output then of standard error (each stream read on its own), and `# exit <code>`, `# exit <signal>` or `# exit error`.
export function gateProof(runs, { head, roots = [], machine = [] } = {}) {
  const lines = [];
  for (const run of runs) {
    lines.push(`# ${run.part} at ${head}`);
    for (const stream of [run.stdout, run.stderr]) {
      for (const line of gateLines(stream)) {
        const shared = sharedLine(line, { roots, machine });
        if (shared !== null) lines.push(shared);
      }
    }
    lines.push(`# exit ${run.status ?? run.signal ?? 'error'}`);
  }
  return `${lines.join('\n')}\n`;
}

// The file name of a gate task's proof: `gate-<task>.txt`, any character of the id outside letters, digits, `.`, `_` and
// `-` written `-`, so the name never leaves the proof folder.
export const gateProofName = (task) => `gate-${String(task).replace(/[^A-Za-z0-9._-]/g, '-')}.txt`;
```

**H-5 `runGate` (its body replaced; its comment gains one sentence).** The comment above it becomes
`// { code, body }: 0 when every \`&&\` part of the gate is green (the task is ticked), 1 at the first red part (nothing ticked).`
followed by the new line
`// Either way it first writes proof/gate-<task>.txt of the change (gateProof); a proof that cannot be written throws, so nothing is ticked.`
The body:

```js
  const st = stateFor(cwd, id, 'gate', { env, lang, openspec, gh });
  const { command, task } = st.action.detail;
  const root = st.action.root;
  const partEnv = { ...process.env, ...env };
  const head = headOf(root);
  const runs = [];
  let red = null;
  for (const part of String(command).split(/\s+&&\s+/)) {
    const r = spawnSync('/bin/sh', ['-c', part], { cwd: root, env: partEnv, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    runs.push({ part, stdout: r.stdout ?? '', stderr: r.stderr ?? '', status: r.status, signal: r.signal ?? null });
    if (r.status !== 0) { red = { part, r }; break; }
  }
  const dir = changeFolder(st.action, id);
  mkdirSync(join(dir, 'proof'), { recursive: true });
  writeFileSync(join(dir, 'proof', gateProofName(task)), gateProof(runs, { head, roots: pathForms(root), machine: machineFolders(partEnv) }));
  if (red) {
    const tail = `${red.r.stdout ?? ''}${red.r.stderr ?? ''}`.trim().split('\n').slice(-20).join('\n');
    return { code: 1, body: { version: 1, change: id, task, green: false, failed: red.part, output: tail } };
  }
  tickTask(join(dir, 'tasks.md'), task);
  return { code: 0, body: { version: 1, change: id, task, green: true } };
```

The parts, their working folder, their environment, the red test (`status !== 0`, so a signal or a spawn
error is red), the tail and both reply bodies are those of the plan base. `headOf` (`git rev-parse HEAD`
through the seam, `none` on failure) is read once, before the first part. A write that fails (a file named
`proof`, a full disk) throws, which `main` returns as exit 3 with `{ version, error, reply }` (`failure`), before
any tick. The CLI branch (`sub === 'run-gate'`), the usage line and `RECORD_STEPS` are unchanged. No message
key is added.

**H-6 The tests (`plugins/openspec/hooks/change-loop-compozy-record.test.mjs`).**

- The fixture `gateChange(command)` (line 352 at the plan base) becomes `gateChange(command, files = {})`;
  its `put` call becomes `put(wt, { ...(typeof files === 'function' ? files(wt) : files), 'openspec/changes/feat/tasks.md': <as now> });`,
  so the files are committed with `tasks.md`; a new comment line after its existing one says
  `// \`files\` (an object, or a function of the worktree path) is committed with tasks.md: the scripts a gate part runs.`
  Invariant: a short-script change whose checker hands the gate of task 1.2, with nothing uncommitted. Layer:
  the fixture of the record steps. Suite: this file, under `slow` in `scripts/test-map.json`. Its seven
  callers at the plan base (lines 361, 370, 393, 404, 417, 491 and 499) pass one argument and get the same
  fixture.
- The `node:fs` import (line 6) gains `realpathSync` and `symlinkSync`; a new line
  `import { homedir } from 'node:os';` follows it. The `./test-tmp.mjs` import (line 8) becomes
  `import { tmpFolder, tmpRoot } from './test-tmp.mjs';`: no test calls `tmpdir()` or `mkdtempSync()` itself,
  which `test-tmp.test.mjs` refuses. The helpers are called as `changeLoopModule.<name>`, so the file still
  loads at the base, where they do not exist. Recomputed from the planned diff: four lines are replaced (the
  two import lines, the `gateChange` signature and its `put` line) and none is removed outright, so the
  second column of `git diff --numstat` is `4`.
- At the end of the file, a section
  `// ---------------------------------------------------------------- run-gate-saves-output (H-6)` with the
  comment lines `// Invariant: run-gate writes proof/gate-<task>.txt with each part's header, its kept selected and suite: lines and its exit line, and no path of the machine; its reply and tick are unchanged.`
  and `// Layer: change-loop.mjs#runGate through main on the fake git, and its exported helpers. Suite: change-loop-compozy-record (the \`slow\` list of scripts/test-map.json).`
  then 16 tests, each named `change-loop compozy run-gate proof: <name>`. `H` is
  `git(wt, 'rev-parse', 'HEAD').trim()` after `gateChange`; `proofOf(wt)` (a new `const` of the section) reads
  `openspec/changes/feat/proof/gate-1.2.txt`.

| Test | Name (after the prefix) | Gate and what it asserts |
|---|---|---|
| P1 | `a green gate saves each part's header, selected and suite lines and exit 0, in order, and nothing else` | `sh a.sh && sh b.sh`; `a.sh` prints on stdout `start plugins/a.test.mjs`, `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`, `deleted plugins/gone.mjs: named by tests at origin/main`, `selected plugins/a.test.mjs by plugins/a.mjs`, `the run selected 3 files`, `  suite: indented`, `pass 0.1s plugins/a.test.mjs`, `suite: 1 files, 2 tests, 2 pass, 0 fail, 0.1s, concurrency 3`, and `warning: noise` on stderr; `b.sh` prints `selected plugins/b.test.mjs by plugins/b.mjs` and `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.1s, concurrency 3`. Exit 0; the reply deep-equals `{ version: 1, change: 'feat', task: '1.2', green: true }`; task 1.2 is ticked; the file is exactly the eight lines `# sh a.sh at H`, a's `selected` and `suite:` lines, `# exit 0`, `# sh b.sh at H`, b's two lines, `# exit 0` |
| P2 | `a part that prints no selected or suite line keeps its header and exit line` | `sh b.sh && echo all checks passed`; the file is b's four lines then `# echo all checks passed at H` and `# exit 0` |
| P3 | `a gate red at a middle part ends with that part's exit code, lists no later part, ticks nothing and keeps the reply` | `sh a.sh && sh red.sh && sh b.sh` (P1's `a.sh` and `b.sh`); `red.sh` prints `selected plugins/r.test.mjs by plugins/r.mjs` and `suite: 1 files, 1 tests, 0 pass, 1 fail, 0.1s, concurrency 3`, then `exit 3`. Exit 1; the reply deep-equals `{ version: 1, change: 'feat', task: '1.2', green: false, failed: 'sh red.sh', output: <red.sh's two lines joined by a newline> }`; `tasks.md` is byte for byte as before; the file is a's four lines, `# sh red.sh at H`, red's two lines, `# exit 3`, and holds no `sh b.sh` |
| P4 | `a gate red at its first part saves that part alone` | `false && sh b.sh`; exit 1; the file is exactly `# false at H` and `# exit 1` |
| P5 | `a part ended by a signal ends the file with the signal's name` | `kill -TERM $$`; exit 1; the file is exactly `# kill -TERM $$ at H` and `# exit SIGTERM`; the reply's `failed` is `kill -TERM $$` |
| P6 | `a second run of the same task leaves only its own lines` | `sh again.sh`; `again.sh` prints `suite: second` when `openspec/changes/feat/proof/gate-1.2.txt` exists, else `selected only-first by x` and `suite: first` and exits 1. The first run exits 1; the second exits 0 and ticks task 1.2; the file is then exactly `# sh again.sh at H`, `suite: second`, `# exit 0` |
| P7 | `lines inside a test file's === block are left out and lines after its closing line are kept` | `sh blocks.sh`, printing `selected plugins/a.test.mjs by plugins/a.mjs`, `start plugins/x.test.mjs`, `=== plugins/x.test.mjs`, `selected plugins/inner.test.mjs by plugins/inner.mjs`, `=== plugins/other.test.mjs: pass 0.1s`, `suite: 9 files, 9 tests, 9 pass, 0 fail, 1.0s, concurrency 1`, `=== plugins/x.test.mjs: pass 1.0s`, `pass 1.0s plugins/x.test.mjs`, `suite: 1 files, 3 tests, 3 pass, 0 fail, 1.0s, concurrency 3`; the file is the header, the first and the last of those lines, `# exit 0` |
| P8 | `a path under the root is written relative to it and a line naming a home or temporary folder is not written` | `sh paths.sh`, its text made by `files(wt)` with `R = realpathSync(wt)`, printing `selected ${wt}/plugins/a.test.mjs by ${R}/plugins/a.mjs`, `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.1s, concurrency 3, root ${wt}`, `selected ${wt}-other/plugins/z.test.mjs by plugins/z.mjs`, `selected ${homedir()}/devkit-proof-probe/a.test.mjs by plugins/a.mjs`, `selected plugins/b.test.mjs by ${wt}/plugins/b.mjs and ${homedir()}/x`, `suite: ${tmpRoot()}/devkit-proof-probe`; the file is exactly the header, `selected plugins/a.test.mjs by plugins/a.mjs`, `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.1s, concurrency 3, root .`, `# exit 0`, and it holds none of `wt`, `R`, `homedir()` and `tmpRoot()` |
| P9 | `a refused run-gate writes no proof file` | on `planChange({ have: ['requirements'] })`, `run-gate --change feat` exits 3 and `openspec/changes/feat/proof` does not exist. Green at the base: it pins that a refusal writes nothing (`refusal` in `change-loop.mjs`) |
| P10 | `a proof folder that cannot be made fails the step and ticks nothing` | `true`, with `files` holding `openspec/changes/feat/proof` as a file (`not a folder`); exit 3; `tasks.md` is byte for byte as before; that file still reads `not a folder` |
| H1 | `gateLines keeps the selected and suite lines at a line start outside the === blocks, and a block that never closes drops the rest` | the text `selected a by b\r\n=== plugins/x.test.mjs\nselected inner by x\n=== plugins/y.test.mjs: pass 0.1s\nsuite: inner\n=== plugins/x.test.mjs: FAIL 0.2s\nthe run selected 3 files\n suite: indented\nselected the whole suite: no map\nselected no test file: no own file\n=== \nsuite: 2 files\n=== plugins/z.test.mjs\nsuite: never closed\n` gives `['selected a by b', 'selected the whole suite: no map', 'selected no test file: no own file', 'suite: 2 files']`; `gateLines('')` and `gateLines(undefined)` give `[]` |
| H2 | `gateProof reads standard output and standard error each on its own and names an exit by code, signal or error` | runs `{ part: 'p1', stdout: 'selected a by b\nselected /devkit-home/x by y\n=== plugins/x.test.mjs\n', stderr: 'suite: from stderr\n', status: 0, signal: null }`, `{ part: 'p2', stdout: '', stderr: '', status: null, signal: 'SIGKILL' }`, `{ part: 'p3', stdout: '', stderr: '', status: null, signal: null }`, head `abc`, machine `['/devkit-home']`, give exactly `# p1 at abc\nselected a by b\nsuite: from stderr\n# exit 0\n# p2 at abc\n# exit SIGKILL\n# p3 at abc\n# exit error\n` |
| H3 | `sharedLine makes a path under a root form relative, writes the root alone as a dot, and drops a line naming a machine folder` | roots `['/devkit-r/real/wt', '/devkit-r/wt']`, machine `['/devkit-home', '/devkit-tmp']`: `selected /devkit-r/wt/plugins/a.test.mjs by /devkit-r/real/wt/plugins/a.mjs` gives `selected plugins/a.test.mjs by plugins/a.mjs`; `suite: at /devkit-r/wt` gives `suite: at .`; `suite: at /devkit-r/wt/ end` gives `suite: at . end`; `selected /devkit-r/wt-other/x by y` is unchanged; `selected /devkit-home/x by y` gives null; `suite: TMPDIR=/devkit-tmp` gives null; `selected /devkit-tmpfoo/x by y` is unchanged; `selected x/devkit-home/y by z` is unchanged; `selected /devkit-r/wt/a by /devkit-home/b` gives null |
| H4 | `machineFolders holds the home, the temporary folders and their private forms, without a trailing slash, never empty or the filesystem root` | `machineFolders({ HOME: '/devkit-h/', TMPDIR: '/devkit-t' })` includes `/devkit-h`, `/devkit-t`, each of `TEMP_FOLDERS`' six paths, `homedir()` and `tmpRoot()` (each without a trailing slash), holds no `''`, no `/` and no `/devkit-h/`, and each entry is at least as long as the next; `machineFolders({ HOME: '/', TMPDIR: '' })` holds no `''` and no `/` |
| H5 | `pathForms gives a folder and its real path once each, without a trailing slash` | `dir = tmpFolder('devkit-proof-forms-')`, `link = join(tmpFolder('devkit-proof-links-'), 'link')` made by `symlinkSync(dir, link)` (both folders go when the test ends): `pathForms(link)` holds `link` and `realpathSync(dir)` and no other entry; `pathForms(\`${dir}/\`)` holds `dir` and no form ending `/`; `pathForms('/devkit-missing')` is `['/devkit-missing']`; `pathForms('/')` and `pathForms(undefined)` are `[]` |
| H6 | `gateProofName keeps a task id of letters, digits, dots, dashes and underscores and turns any other character into a dash` | `1.7` gives `gate-1.7.txt`, `a_b-2` gives `gate-a_b-2.txt`, `1/7` gives `gate-1-7.txt`, `a b` gives `gate-a-b.txt`, `..` gives `gate-...txt` |

Each emitter script is plain `echo` lines (`>&2` for stderr), committed by `gateChange` at the worktree
root, so the worktree has nothing uncommitted when the gate is handed. The paths of P8 are computed when the
test runs; no test or plan file writes a home path literally.

**H-7 The tests that pin what run-gate returns, writes or leaves.** Searched at the plan base by the command,
the function, the reply's fields (`green`, `failed`, `output`, `task`), the fixture names (`gateChange`,
`handedAs`, `tasksOf`), `proof/` and `gate-`: under `plugins/` and `scripts/` only these pin it, and each stays
green unchanged.

| File | Test | What it pins | What happens |
|---|---|---|---|
| `change-loop-compozy-record.test.mjs` | `change-loop compozy run-gate: the gate runs part by part in the root and a green one ticks its task` | the gate view, exit 0, the tick | unchanged; the run also leaves `proof/gate-1.2.txt` in its temporary fixture, which it does not read |
| same | `change-loop compozy run-gate: a red part exits 1 and ticks nothing, and it refuses when the view is not the gate` | exit 1, `tasks.md` byte for byte, exit 3 on a refusal | unchanged: the proof is another file; a refusal writes none (P9) |
| same | `change-loop compozy handed key: run-gate runs the gate and ticks its task when the record holds the key of the gate` | exit 0, `green: true`, the tick | unchanged |
| same | `change-loop compozy handed key: a red run-gate still exits 1 with the part that failed and the output tail, and ticks nothing` | `[green, task, failed, output]` of the reply | unchanged: the reply's fields and values are those of the base |
| same | `change-loop compozy handed key: confirm records the gate as handed, and run-gate then runs it, as the live run does` | the run record's handed key, the tick | unchanged: the proof file is not in the run record |
| same | `change-loop compozy usage: the usage line names every new subcommand` | `run-gate` in the usage text | unchanged: `USAGE` is not edited |
| `plugins/compozy/kit/scripts/loop-templates.test.mjs` | `compozy-loops devkit-change: the errors of run_role and run_review and the failed result of phase_gate ask the owner, and a failed run_step goes to the next turn` | the `phase_gate` check command and routes | unchanged: no template is edited |

The two other callers of `gateChange` (`change-loop compozy handed key: next --view compozy with the key of
the gate and nothing changed is still blocked with no-progress` and `change-loop compozy handed key: confirm
still refuses a view that differs from the guarded one, and records nothing`) read the gate view and never run
the gate, so no proof file is written there. No test compares the worktree's status or lists the change folder
after a gate. The step after a gate does
not change: `deliver-check.mjs#nextStep` judges uncommitted paths through `dirtyPaths`, which leaves out
`openspec/`, and the plan digest (`planDigest`) reads the plan files and spec deltas, not `proof/`. The specs
that describe the gate (`openspec/specs/compozy-driver/spec.md`, `The phase gate is checked by the run`;
`openspec/specs/change-coordination/spec.md`, the scenario `A phase gate`) stay true; the delta adds two
requirements beside the first. `openspec/specs/file-writers/spec.md` (`The verifier writes its evidence and its
proof folder`) judges agents' writes, not a script the loop runs, and is unchanged.

**H-8 The runs, the selection, the estimate and the risks.** The own files are
`plugins/openspec/hooks/change-loop.mjs` and `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` (the
change's own folder is left out, ADR 0036 decision 2). `--own-files` selects the `files` entry of
`change-loop.mjs`, the test file itself and the six scanners of the map; the evidence row copies the run's own
`selected` lines from `proof/gate-1.7.txt`. This plan has one selective gate, at the one product state (task
1.7, the evidence gate, ADR 0036 decision 4); phase 2 only verifies, so its gate is `python3 scripts/check.py`
alone. Each gate is one command: `run-gate` runs the first gate task of a phase, and each part needs its own
`evidence.md` row.

- The red run (task 1.2) and the green run (task 1.4) are both
  `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs --test-name-pattern="^change-loop compozy run-gate proof: " --concurrency=3`.
  These are task checks, not gates, so the config's rule for name-selecting gates (no file argument) does not
  apply; with a file argument a pattern that matches no test fails the run. Read from the code, at the base 15
  of the 16 tests fail (the helpers are missing, or no proof file is written, or P10's run-gate ticks) and P9
  passes: `ℹ tests 16`, `ℹ pass 1`, `ℹ fail 15`, exit 1. After task 1.3: `ℹ tests 16`, `ℹ pass 16`, exit 0.
- The mutations (task 1.5), each by Edit on the worktree's `change-loop.mjs`, each run with the same command,
  each restored by Edit byte for byte, never by `git checkout` or any destructive Git: M1 `GATE_KEPT` becomes
  `/(?:selected |suite: )/` (red: P1, P3, which runs P1's `a.sh`, and H1); M2 the line
  `if (open) { block = open[1]; continue; }` becomes `if (open) continue;` (red: P7, H1); M3, the home form:
  the list of `machineFolders` loses `env.HOME, homedir(), ` (red: P8, H4); M4, the temporary form: the same list
  loses `env.TMPDIR, tmpdir(), ...TEMP_FOLDERS` (red: H4; P8 too where the run's temporary folder or the
  worktree's sibling then escapes the drop, which the proof names); M5, the real-path form, which gives the
  `/private` form of a macOS home or temporary folder and of the root: the line
  `try { add(realpathSync(path)); } catch { /* a folder that does not exist has no real path */ }` of `pathForms`
  is removed (red: H5; P8 stays green, the root `run-gate` gets being a real path already); M6 a first line
  `mkdirSync(join(findRoot(cwd), 'openspec', 'changes', id, 'proof'), { recursive: true });` in `runGate`
  (red: P9). A mutation run must fail with those tests and no other, P8 under M4 being the one that may stay
  green. The three `/private` literals of `TEMP_FOLDERS` are also what `realpathSync` gives on macOS, so no
  mutation of the literals alone turns a test red there.

| Estimate | Hours |
|---|---|
| Optimistic | 3 |
| Likely | 5 |
| Pessimistic | 8 |

| Component | Hours | Type | Risk |
|---|---|---|---|
| Tests P1 to P10, H1 to H6 and the fixture edit (task 1.1) | 1.5 | Testing | LOW |
| Helpers and `runGate` (task 1.3) | 1 | Core | LOW |
| Red, green and mutation runs (tasks 1.2, 1.4, 1.5) | 1 | Testing | LOW |
| Base merge, the gate by `run-gate` and its proof check (tasks 1.6, 1.7, 2.1) | 1 | Integration | MEDIUM |
| Scope check, validation and the `check.py` gate (tasks 2.2 to 2.4) | 0.5 | Documentation | LOW |

| Risk | P × I | Mitigation |
|---|---|---|
| A sibling merged first edits `change-loop.mjs` near `runGate` or its `node:os` import line, and the merge conflicts | MEDIUM × LOW | H-1: task 1.6 merges before the gate, resolves by keeping both sides' lines, corrects the plan's places in the same commit and reruns tasks 1.4 and 1.5 |
| A real suite line keeps a machine path the tests did not foresee | LOW × MEDIUM | the drop rule judges every kept line after the root is made relative; task 2.1 greps the real proof; `scripts/check.py` at gate 2.4 reads it |
| `kill -TERM $$` behaves differently in another `/bin/sh` (P5) | LOW × LOW | the test reads the signal name from the file only; on CI (`ubuntu-latest`, dash) and macOS (bash as sh) the shell dies by SIGTERM |
| The root `run-gate` gets is already a real path, so P8 does not tell the two root forms apart | HIGH × LOW | H3 gives two explicit forms and H5 a symbolic link, on every OS |
| A proof write fails mid-loop (a full disk) and hides a red reply | LOW × LOW | exit 3 with the error and nothing ticked; the CompozyOS loop routes any non-zero `run-gate` to the owner's retry-or-stop request |
| A suite run of this change overlaps another session's | MEDIUM × LOW | the lock and `pgrep` checks before and after each run (preamble) |

Assumptions: `run-gate` is handed only when the checker's next step is the gate (`stateFor`, H-5), so the
conducting session's run of task 1.7 needs every other task of phase 1 ticked; the root `run-gate` sees came out as a real path when it was asked through a symbolic link (task 1.5), and both forms are still made relative;
the suite's line formats are those of `scripts/test-suite.mjs` at the plan base (H-2), which this change does
not edit. Dependencies: none undelivered (`guard-adrs-line-pin-order`, which found the gap, is archived at
`openspec/changes/archive/2026-12-06-guard-adrs-line-pin-order/`).

## 1. run-gate saves its proof lines (the product phase)

- [x] 1.1 Write the tests and the fixture edit of H-6 in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, nothing else, and run no test (AC-1 to AC-5); check: `grep -c "^test('change-loop compozy run-gate proof: " plugins/openspec/hooks/change-loop-compozy-record.test.mjs` prints `16`, `grep -c "^test('change-loop compozy run-gate: " plugins/openspec/hooks/change-loop-compozy-record.test.mjs` prints `2`, `grep -cE "\b(tmpdir|mkdtempSync)\s*\(" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` prints `0`, `node --check plugins/openspec/hooks/change-loop-compozy-record.test.mjs` exits 0, and the second column of `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop-compozy-record.test.mjs` is `4` (H-6).
- [x] 1.2 Conductor: the red run of H-8 at the base code, after task 1.1 and before task 1.3 (AC-1 to AC-5); check: it ends with `ℹ tests 16`, `ℹ pass 1`, `ℹ fail 15` and exit 1, P9 the one passing test; its lines saved as `proof/red-base.txt` with the 15 failing test names; its `evidence.md` row reads `pass: red on the base as the plan expects` with those numbers.
- [x] 1.3 Make the edits of H-2 to H-5 in `plugins/openspec/hooks/change-loop.mjs`, nothing else, and run no test (AC-1 to AC-5); check: `node --check plugins/openspec/hooks/change-loop.mjs` exits 0; `grep -cE "^export (function (gateLines|sharedLine|machineFolders|pathForms|gateProof)\(|const gateProofName = )" plugins/openspec/hooks/change-loop.mjs` prints `6`; `grep -c "^import { availableParallelism, homedir, hostname, tmpdir } from 'node:os';$" plugins/openspec/hooks/change-loop.mjs` prints `1`; `git diff -U0 origin/main -- plugins/openspec/hooks/change-loop.mjs` shows hunks only at the `node:os` import line and between the line `// Ticks the gate task` and the line `// Runs the argv the checker built`.
- [x] 1.4 Conductor: the green run of H-8 (AC-1 to AC-5); check: it ends with `ℹ tests 16`, `ℹ pass 16`, `ℹ fail 0` and exit 0, saved as `proof/green-new.txt`, its own `pass` row in `evidence.md`.
- [x] 1.5 Conductor: the mutations M1 to M6 of H-8, one at a time, each restored before the next (AC-1, AC-4, AC-5); check: each mutated run fails with exactly the tests H-8 names for it and exit 1, their names and counts saved in `proof/mutations.txt` under one `# M<n>: <the edit>` line each; after the last restore `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` equals the diff task 1.3 left (compared with a copy saved outside the repository before M1), and one `evidence.md` row reads `pass: each mutation red on its named tests as the plan expects`.
- [x] 1.6 Conductor: right before the gate, merge `origin/main` again when it moved since the plan base, as H-1 states (correcting `proposal.md` and `tasks.md` in the same commit if the merge moves a place they name, and running tasks 1.4 and 1.5 again if it brought a change to either own file); check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files` green, run by this worktree's `run-gate` as the preamble states (AC-1 to AC-5); it ticks this task and writes `proof/gate-1.7.txt`, its own `pass` row in `evidence.md` copying that file's `selected` and `suite:` lines.

## 2. The real proof and the scope (verification only)

- [x] 2.1 Conductor: read the real proof `openspec/changes/run-gate-saves-output/proof/gate-1.7.txt` (AC-1, AC-4, AC-5); check: `head -1` prints `# node scripts/test-suite.mjs --own-files at <sha>` with `git merge-base --is-ancestor <sha> HEAD` exiting 0; `tail -1` prints `# exit 0`; `grep -cvE "^(# |selected |suite: )"` prints `0`; `grep -c "^suite: "` prints `1`; `grep -c "^selected "` prints the number of files the `suite:` line counts; `grep -cE "/(Users|home)/[A-Za-z0-9]|/var/folders|/private/|/tmp/"` prints `0`; the `evidence.md` row of AC-1 names the file.
- [x] 2.2 Conductor: the scope check (AC-2, AC-5); check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` and `openspec/changes/run-gate-saves-output/`; `git diff --quiet origin/main -- scripts/ plugins/compozy/ CLAUDE.md openspec/standing-answers.md openspec/specs/ docs/` exits 0; `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs | grep -cE "^[-+] +'[a-z][a-z0-9.-]*': '"` prints `0` (no `MESSAGES` line); `grep -rlE "/(Users|home)/[A-Za-z0-9]" openspec/changes/run-gate-saves-output/` prints nothing.
- [x] 2.3 Conductor: validate the plan; check: `openspec validate run-gate-saves-output --type change --strict` exits 0.
- [x] 2.4 Gate: `python3 scripts/check.py` prints `all checks passed`, run by this worktree's `run-gate` as the preamble states (AC-1, AC-5); it ticks this task and writes `proof/gate-2.4.txt`, which then holds exactly `# python3 scripts/check.py at <sha>` and `# exit 0`; its own `pass` row in `evidence.md`.

## Workflow follow-up

- No real run of a stage agent: the change alters what a script writes, not what an agent writes, and no plan
  rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply). The real host runs are gates 1.7
  and 2.4, made by the changed `run-gate` itself.
- No CI-only criterion: every criterion is proven by the runs above; the train's whole-suite run on real git
  runs the new tests again.
- Commit `proof/gate-1.7.txt` and `proof/gate-2.4.txt` with the ticks they come with, before the evidence
  stage; the verifier cites them for the two gate rows instead of running the gates again.
- Archive the change after the review bench approves and the train merges it.
