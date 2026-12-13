<!-- devkit-stage tasks result=passed attempt=1 commit=23b7188853f337c5c05b685375396ffdec105956 -->
# Tasks

Change: `merge-unreadable-messages` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `23b71888` on `main` `d628bd47`; `origin/main` as last fetched is `d628bd47`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4). One phase.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is
fixed below (H-2, H-3). Not edited: every function of `plugins/openspec/hooks/roadmap-loop.mjs` but
`boardPlaces` and `tickCmd` (`conductCmd`, `helperNext`, `endTitleForItem`, `replyCmd` and `boardJsonOf`
among them), every other key of the message tables, `scripts/test-map.json` (no file is added or moved),
every other test, hook, skill, agent, document, ADR and `openspec/specs/`. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034 decision 2).

**How every test run is made.** The implementer runs no test. Every task whose check runs a test is the
conducting session's, and it starts only after the session says it holds the machine's suite slot. Before
the run check `pgrep -fa "[s]cripts/test-suite.mjs"` and the whole-suite lock: while another suite run holds
them, start nothing. The run is one `env` command with a plain redirect, as a background command of the
tool, never with a shell `&`, after `mkdir -p /var/tmp/m`, in the form
`env TMPDIR=/var/tmp/m node scripts/test-suite.mjs --own-files --concurrency=3` (a short `TMPDIR`, since
the selection holds `test-suite.test.mjs`, `CONTRIBUTING.md`). The gate's command is
written below without the `env` prefix and `--concurrency=3`; the `evidence.md` row copies the gate's
literal command and names the prefix and the flag in its result column. Record `sysctl -n vm.loadavg` as the
first line of the proof file. Save under `openspec/changes/merge-unreadable-messages/proof/` only the
extracted lines (the `selected` lines, the `suite:` line and an `# exit <n>` line),
never the raw log, with every home path replaced by `~`. End every task with `git status --short`.

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | `MESSAGES.en` holds no `line.unreadable` | new test `merge-unreadable AC-1 ...` of `roadmap-board.test.mjs` (H-3), which asserts each of the four AC-1 variants; the grep of task 1.1 | 1.1, 1.2, 1.5 |
| AC-1 | `MESSAGES['pt-BR']` holds no `line.unreadable` | the same new test; the grep of task 1.1 | 1.1, 1.2, 1.5 |
| AC-1 | `blocked-why.unreadable` reads as before in `en` | the same new test (literal text); the diff check of task 1.1 | 1.1, 1.2, 1.5 |
| AC-1 | `blocked-why.unreadable` reads as before in `pt-BR` | the same new test (literal text); the diff check of task 1.1 | 1.1, 1.2, 1.5 |
| AC-2 | `status --board --lang en`, stuck reason, LoopUsageError | `unreadable-line AC-1 status --board survives a LoopUsageError of an own line, in en and pt-BR` (asserts en and pt-BR) | 1.2, 1.5 |
| AC-2 | `status --board --lang pt-BR`, stuck reason | the same test | 1.2, 1.5 |
| AC-2 | `status --board --lang en`, stuck reason, FlowUsageError | `unreadable-line AC-2 status --board survives a FlowUsageError of an own line whose script cannot be read here` | 1.2, 1.5 |
| AC-2 | text `status --lang en`, blocked block, LoopUsageError | `unreadable-line AC-3 status lists a line with a LoopUsageError in the blocked block, in en and pt-BR` (asserts en and pt-BR) | 1.2, 1.5 |
| AC-2 | text `status --lang pt-BR`, blocked block | the same test | 1.2, 1.5 |
| AC-2 | text `status --lang en`, blocked block, FlowUsageError | `unreadable-line AC-3 status lists a line with a FlowUsageError in the blocked block` | 1.2, 1.5 |
| AC-2 | the place itself (`boardPlaces`: block, group, reason, text, the machine tag) | `unreadable-line AC-1 boardPlaces files a recorded unreadable line in blocked and stuck, its row tagged when machines show and its reason not` | 1.2, 1.5 |
| AC-2 | the literal sentence in `en` and in `pt-BR` | new test `merge-unreadable AC-1 ...` (asserts each language) | 1.2, 1.5 |
| AC-3 | tick `lines`, `en` and `pt-BR`, LoopUsageError and FlowUsageError | the four tests `unreadable-line AC-1 a tick leaves a line that fails with ${Failure.name} and claims the next one, the reason in ${lang}` of `roadmap-loop-conductor.test.mjs` (one per pair) | 1.2, 1.5 |
| AC-3 | tick `lines` with the unreadable line the only ready one | `unreadable-line AC-2 a tick whose only ready line cannot be read claims nothing and says why` | 1.2, 1.5 |
| AC-3 | tick `lines` for a line taken over from its pushed branch | `unreadable-line AC-1 a tick leaves a line it has just taken over from its pushed branch and cannot read` | 1.2, 1.5 |
| AC-3 | the tick's entry equals the board's reason (pt-BR) | `unreadable-line AC-1 status --board and the tick give the same reason for the same unreadable line` (unchanged) | 1.5 |
| AC-4 | blocked, claimed and started lines as before | unchanged: `unreadable-line AC-6 status --board prints every other board and line as with the line readable`, `unreadable-line AC-5 decideRoadmap gives a recorded unreadable line its place, no action and one blocked line` (roadmap-board), `unreadable-line AC-5 next with one place ...` and `... with two places ...` (roadmap-loop), `unreadable-line AC-1 a tick keeps the hold a line it leaves already had`, `unreadable-line AC-5 a conducted run and its tick with an unreadable line work as with it readable`, and the claim and hold assertions of the AC-3 tick tests above | 1.5 |
| AC-4 | every other message as before | the diff checks of task 1.1 (only the two `line.unreadable` lines leave `change-loop.mjs`; only two lines of `roadmap-loop.mjs` change); unchanged: the `renderings`, parity and translation tests of `change-loop-next.test.mjs` | 1.1, 1.5 |
| AC-4 | every exit code as before | unchanged: `unreadable-line AC-4 status --board stops ...` and `unreadable-line AC-4 status stops ...` (roadmap-board), `unreadable-line AC-4 next stops ...` (roadmap-loop), `unreadable-line AC-3 a tick stops with another error ...` (conductor), and the exit 0 each AC-2 and AC-3 test asserts | 1.5 |

## The how

**H-1 The base.** The plan base is `origin/main` at `d628bd47` plus the open commit `23b71888`. Task 1.4
merges `origin/main` again right before the evidence gate when it moved. If a merge moves or rewrites a
line or test this plan names (sibling changes in flight edit other tests of `roadmap-board.test.mjs` and
`roadmap-loop-conductor.test.mjs`, and other functions of `roadmap-loop.mjs`), the same merge commit corrects
`proposal.md` and `tasks.md` to the new path and lines (CLAUDE.md, the base-merge rules; `openspec/config.yaml`,
Base renames), and tasks 1.1 to 1.3 are checked again on the merged text.

**H-2 The production edits.** Lines at `origin/main` `f40d5f4c` (train 130, merged before the gate).

- `plugins/openspec/hooks/change-loop.mjs`: remove line 316 (`'line.unreadable': '{id} cannot be read here
  ({error}): it stays blocked until it can be read',` in `MESSAGES.en`) and line 664 (its `MESSAGES['pt-BR']`
  twin, `'line.unreadable': '{id} não pode ser lida aqui ...'`). Nothing else. `git diff --numstat` gives
  0 added, 2 removed.
- `plugins/openspec/hooks/roadmap-loop.mjs#boardPlaces`, line 463, becomes
  `      const text = say('roadmap-blocked', { id: l.id, why: 'unreadable', error: e.params.error });`
  (the next line, which places the row and the `reason`, stays).
- `plugins/openspec/hooks/roadmap-loop.mjs#tickCmd`, line 1741, becomes
  `        if (error !== undefined) { lines.push(say('roadmap-blocked', { id, why: 'unreadable', error })); continue; }`.
- `roadmap-loop.mjs`: `git diff --numstat` gives 2 added, 2 removed. `render` expands `{why}` of
  `roadmap-blocked` (a `BLOCKED_WHY_KEYS` key) through `blocked-why.unreadable`, so the en text is
  `x stopped: the change cannot be read (<error>). The changes after it wait.` and the pt-BR text
  `x parou: não foi possível ler a change (<error>). As que dependem dela esperam.`

**H-3 The test edits.** Invariant of the changed tests: an own open line that cannot be read is filed blocked
and in `stuck` with one reason, and a tick that leaves it prints that same reason; only the words of the
reason change, from `line.unreadable` to `roadmap-blocked` with `why: 'unreadable'`. Layer:
`change-loop.mjs#MESSAGES` and `#render`, as `roadmap-loop.mjs#boardPlaces` and `#tickCmd` call them, through
`#main` for the commands. Suites: `roadmap-board` and `roadmap-loop-conductor`, each file in a process of
its own (`scripts/test-map.json`, `direct` of `roadmap-loop.mjs` for the first, `files` for both).

In `plugins/openspec/hooks/roadmap-board.test.mjs` (lines at `f40d5f4c`):

- line 8 (header comment) becomes
  ``// the reason `roadmap-blocked` gives for `unreadable`, and every other line and board stays as without it (board-survives-unreadable-line).``
- line 1005 (invariant comment) becomes
  ``// is filed blocked (text) and in `stuck` (JSON) with the reason `roadmap-blocked` gives for `unreadable`, carrying the error text, and no other line or board changes; any``
- line 1015 becomes `const reasonOf = (lang, error) => render(lang, 'roadmap-blocked', { id: 'x', why: 'unreadable', error });`
  (this moves the four tests `unreadable-line AC-1 status --board survives a LoopUsageError ...`,
  `unreadable-line AC-2 status --board survives a FlowUsageError ...` and the two
  `unreadable-line AC-3 status lists a line ...`, which compare with `reasonOf`);
- line 1121 becomes `  const reason = reasonOf('en', 'boom');`
- line 1127 becomes `  assert.equal(tagged.reason, render('en', 'roadmap-blocked', { id: 'aaa', why: 'unreadable', error: 'boom' }));`
- after line 1128 (the `});` closing `unreadable-line AC-1 boardPlaces files ...`) add one blank line and
  this block:

```js
// Invariant (merge-unreadable-messages AC-1 to AC-3): an own line that cannot be read is shown by `roadmap-blocked` with the reason `unreadable`, the
// sentence a run that records no task prints for it, on the board and in a tick's `lines`; the table holds no message of its own for that line, and
// `blocked-why.unreadable` reads as before. Layer: change-loop.mjs#MESSAGES and #render, as roadmap-loop.mjs#boardPlaces and #tickCmd call them. Suite: roadmap-board.
test('merge-unreadable AC-1 an unreadable line has no message of its own, the blocked reason reads as before and the blocked sentence carries it, in en and pt-BR', () => {
  for (const lang of ['en', 'pt-BR']) assert.equal(Object.hasOwn(CL.MESSAGES[lang], 'line.unreadable'), false, lang);
  assert.deepEqual([CL.MESSAGES.en['blocked-why.unreadable'], CL.MESSAGES['pt-BR']['blocked-why.unreadable']], ['the change cannot be read ({error})', 'não foi possível ler a change ({error})']);
  assert.equal(reasonOf('en', 'boom'), 'x stopped: the change cannot be read (boom). The changes after it wait.');
  assert.equal(reasonOf('pt-BR', 'boom'), 'x parou: não foi possível ler a change (boom). As que dependem dela esperam.');
});
```

  The file already imports `* as CL` and `render` from `./change-loop.mjs`. Recomputed from the planned diff:
  `git diff --numstat` gives 15 added (5 rewritten lines, 1 blank, the 9 lines of the block) and 5 removed.

In `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` (lines at the plan base):

- line 473 (invariant comment) becomes
  ``// stage checker: it writes no claim and no hold for it, goes on to the next ready item and prints in `lines` the board's own reason, `roadmap-blocked` for `unreadable`; any``
- line 476 becomes `const leftLine = (lang, error = UNREAD) => render(lang, 'roadmap-blocked', { id: 'x', why: 'unreadable', error });`
  (this moves the four tests of the `for (const Failure ...)` loop, `unreadable-line AC-2 a tick whose only
  ready line cannot be read ...` and `unreadable-line AC-1 a tick leaves a line it has just taken over ...`).
- `git diff --numstat` gives 2 added, 2 removed.

The grep that found every pinned test, at the plan base: `git grep -n "line\.unreadable\|cannot be read here\|não pode ser lida aqui"`
outside `openspec/changes/archive/` hits only the two table lines, the two renders of H-2, the five lines of
`roadmap-board.test.mjs` and the two of `roadmap-loop-conductor.test.mjs` above, the spec's scenario titles
(no quote of the message), this change's own files, the roadmap line and an old `CHANGELOG.md` entry (not
edited, ADR 0034). The key is not built from parts anywhere: the `line.${why}` renders of `roadmap-loop.mjs`
take only the `guard.mjs` problem codes `duplicate`, `after-malformed`, `after-roadmap` and `after-missing`.

**H-4 Selection and the gate.** The own files are `change-loop.mjs`, `roadmap-loop.mjs`,
`roadmap-board.test.mjs` and `roadmap-loop-conductor.test.mjs` (the change's own folder is excluded,
ADR 0036 decision 2); `--own-files` selects their `files` entries of `scripts/test-map.json`, the two test
files themselves and the scanners, and the `evidence.md` row copies the run's own `selected` lines. This plan
has one selective gate, the evidence gate `node scripts/test-suite.mjs --own-files` (ADR 0036 decision 4:
its own `pass` row), plus `python3 scripts/check.py`, each its own gate task.

| Risk | P × I | Mitigation |
|---|---|---|
| A sibling's merge rewrites a line H-2 or H-3 names | MEDIUM × LOW | H-1: task 1.4 merges before the gate, the merge commit moves the plan's lines, and tasks 1.1 to 1.3 are checked again |
| A test pins the old words in a form the grep missed (built from parts) | LOW × LOW | the `--own-files` gate runs every test the two hooks map to; a missed pin fails there with the old text in its message |
| The removed key is still rendered by a path the grep did not see | LOW × MEDIUM | `render` throws `unknown reply key` on a missing key, so such a path fails its test loudly in the gate, never silently |
| A proof leaks a home path into the public repository | LOW × MEDIUM | only extracted lines are saved, redacted; task 1.3 greps every proof file |

## 1. One sentence for an unreadable line (one phase)

- [x] 1.1 Make the production edits of H-2 in `plugins/openspec/hooks/change-loop.mjs` and in `boardPlaces` and `tickCmd` of `plugins/openspec/hooks/roadmap-loop.mjs`, nothing else (AC-1, AC-4); check: `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop.mjs` prints `0`, `2` and the path; `git diff -U0 origin/main -- plugins/openspec/hooks/change-loop.mjs` shows exactly two removed lines, both starting `    'line.unreadable':`, and no added line; `git diff --numstat origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` prints `2`, `2` and the path; `grep -c "'blocked-why.unreadable'" plugins/openspec/hooks/change-loop.mjs` prints `2`; `grep -cE "say\('roadmap-blocked', \{ id(: l\.id)?, why: 'unreadable'" plugins/openspec/hooks/roadmap-loop.mjs` prints `2`.
- [x] 1.2 Make the test edits of H-3 in `plugins/openspec/hooks/roadmap-board.test.mjs` and `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, nothing else; no test is run here (AC-1, AC-2, AC-3); check: `git diff --numstat origin/main -- plugins/openspec/hooks/roadmap-board.test.mjs` prints `15`, `5` and the path; `git diff --numstat origin/main -- plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` prints `2`, `2` and the path; `grep -c "^test('merge-unreadable AC-1 " plugins/openspec/hooks/roadmap-board.test.mjs` prints `1`; `git grep -n "line\.unreadable" -- plugins scripts docs` prints exactly one line, the `Object.hasOwn(CL.MESSAGES[lang], 'line.unreadable')` assertion of that new test in `plugins/openspec/hooks/roadmap-board.test.mjs`; `git grep -nF "cannot be read here ({error})" -- plugins` and `git grep -nF "lida aqui ({error})" -- plugins` print nothing.
- [x] 1.3 The scope check (AC-4); check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside the four files of tasks 1.1 and 1.2 and `openspec/changes/merge-unreadable-messages/`; `git diff --quiet origin/main -- scripts/test-map.json openspec/specs` exits 0; `grep -rlE "/(Users|home)/" openspec/changes/merge-unreadable-messages/` prints nothing.
- [x] 1.4 Conductor: right before the evidence gate, merge `origin/main` again when it moved since the plan base, correcting `proposal.md` and `tasks.md` in the same commit as H-1 states; if the merge brought a change to an own file, check tasks 1.1 to 1.3 again on the merged text; check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files` green, run as `env TMPDIR=/var/tmp/m node scripts/test-suite.mjs --own-files --concurrency=3` by the conducting session once it says it holds the suite slot (AC-1, AC-2, AC-3, AC-4); its load line, `selected` lines, `suite:` line and exit line saved as `proof/gate-own-files.txt`, its own `pass` row in `evidence.md`.
- [ ] 1.6 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0; its own `pass` row in `evidence.md`.
- [x] 1.7 Validate the plan; check: `openspec validate merge-unreadable-messages --type change --strict` exits 0.

## Workflow follow-up

- No real run of a stage agent: the change alters a message the hooks print, not what an agent writes, and
  no plan rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply). The board, the text
  board and the tick are run for real by the tests above, through `roadmap-loop.mjs#main`.
- No CI-only criterion: every criterion is proven by the local gate; the train's whole-suite run on real git
  runs the same tests again.
- Archive the change after the review bench approves and the train merges it.
