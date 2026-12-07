<!-- devkit-stage evidence result=passed attempt=3 commit=73f80ad70c7d41e0fc564d7af2c888872c9217c0 -->
Commit: 73f80ad70c7d41e0fc564d7af2c888872c9217c0

# Evidence

Change: `tick-firing-in-another-folder` · Date: 2026-12-06 · Outcome: **verified**. The verified head is
73f80ad7 (`docs(adr): record the owner's acceptance of the tick folder-mismatch ADR`). Since the previous evidence
(attempt 2, head 4d450807) that commit changed one file, `docs/adr/0051-tick-firing-in-another-folder.md` (Status
`proposed` to `accepted`, plus an Accepted-by line); the product code and the tests are unchanged, so every
criterion row and every proof file below stands as recorded (`git diff 4d450807 HEAD --stat -- plugins scripts` is
what holds that claim; the review-round commits between them touched only the change folder). Only the train head
was run again, lean: no suite was re-run besides it, and the other suite rows cite the runs under `proof/`.

## Verification

Paths under `proof/` are relative to this change's folder.

### Gates

`devkit.delivery.train` on `origin/main` is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`;
this change does not edit that key. The `python3 scripts/check.py` part is therefore proven by the train. It
also ran green inside both gate runs below (`all checks passed`, `proof/gate-1-direct.txt` and
`proof/gate-own-files.txt`).

| Gate | Command | Result |
| --- | --- | --- |
| phase gate (task 1.9, phase 1 record) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `proof/gate-1-direct.txt`, exit 0. 12 `selected` lines, each file `pass` (none `FAIL` or `LEFT`): `plugins/core/skills/review-change/scripts/review-round.test.mjs`, `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, `change-loop-compozy-triage.test.mjs`, `change-loop-compozy.test.mjs`, `git-seam.test.mjs`, `guard.test.mjs`, `refused-commit.test.mjs`, `status-line.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, `tick-gate.test.mjs` (by `tick-gate.mjs` and `tick-gate.test.mjs`) and `train-head-gate.test.mjs` (the hooks files all under `plugins/openspec/hooks/`); `suite: 12 files, 1053 tests, 1053 pass, 0 fail, 147.7s, concurrency 3` |
| phase gate (task 1.9) | `python3 scripts/check.py` | train: proven by the train record |
| evidence gate (task 2.9) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `proof/gate-own-files-2.txt`, final tree (head 4d450807). 13 `selected` lines, each file `pass` (none `FAIL` or `LEFT`): `plugins/core/skills/review-change/scripts/review-round.test.mjs` (by `docs/openspec-flow.md`); `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, `change-loop-compozy-triage.test.mjs`, `change-loop-compozy.test.mjs` (each by `plugins/openspec/README.md`); `git-seam.test.mjs` (by `tick-gate.mjs`, `tick-gate.test.mjs`); `guard.test.mjs` (by `docs/openspec-flow.md`, `tick-gate.test.mjs`); `refused-commit.test.mjs` (by `docs/openspec-flow.md`); `roadmap-loop-conductor.test.mjs` (by `tick-gate.mjs`); `status-line.test.mjs` (by `docs/openspec-flow.md`); `test-suite.test.mjs` (by `plugins/openspec/README.md`, `tick-gate.test.mjs`); `test-tmp.test.mjs` (by `tick-gate.test.mjs`); `tick-gate.test.mjs` (by `tick-gate.mjs`, `tick-gate.test.mjs`); `train-head-gate.test.mjs` (by `docs/openspec-flow.md`), the hooks files all under `plugins/openspec/hooks/`; `suite: 13 files, 1249 tests, 1249 pass, 0 fail, 212.1s, concurrency 3`, then `all checks passed` from `check.py`. The first run, `proof/gate-own-files.txt` (head 46dffdc6, `suite: 13 files, 1213 tests, 1213 pass, 0 fail, 204.2s, concurrency 3`), is history: it ran before the nits and the ADR |
| evidence gate (task 2.9) | `python3 scripts/check.py` | train: proven by the train record (it also ran green here, `all checks passed`, exit 0, at head 4d450807, and inside `proof/gate-own-files-2.txt`) |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt`, exit 0, `result` `passed`, `head` 3a48a20d, `numbered` `docs/adr/0051-tick-firing-in-another-folder.md` to `docs/adr/0051-tick-firing-in-another-folder.md`, no conflict. 13 `selected` lines, each file `pass` (the same 13 files as the evidence gate row above); `suite: 13 files, 1249 tests, 1249 pass, 0 fail, 149.4s, concurrency 10` (base 5cd90fd80310e7dffa28f77b5cfc852bac15586e, branch 73f80ad70c7d41e0fc564d7af2c888872c9217c0) |
| validate (task 2.1) | `openspec validate tick-firing-in-another-folder --type change --strict` | pass: `Change 'tick-firing-in-another-folder' is valid`, exit 0, run again at head 4d450807; `proof/validate.txt` holds the earlier run (it records the command as `openspec validate --strict`) |
| validate (task 2.1) | `claude plugin validate .` | pass: `proof/validate.txt`: the first try, through a wrapper named `claude`, exited 126 (`permission denied`); the rerun by the binary's full path exited 0, `Validation passed with warnings` (one warning, `plugins[5] plugin.json → types: Unknown field 'types'`, a file this change does not touch) |
| validate (task 2.1) | `python3 scripts/gen-catalog.py --check` | pass: `proof/validate.txt`, `exit 0` |
| touched test file alone (task 2.4) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/tick-gate.test.mjs` | pass: `proof/tick-gate-nits.txt`, final tree: `suite: 1 files, 82 tests, 82 pass, 0 fail, 13.7s, concurrency 3`; the F1 to F6 tests and the new symlinked-alias test (one per prompt form) are among the 82. History: `proof/tick-gate-alone.txt` (79 tests, before the nits) |
| ADR (tasks 2.3) | `git diff origin/main --stat -- docs/adr` | pass: names only `docs/adr/0051-tick-firing-in-another-folder.md` (112 insertions); the file exists (its status is now `accepted`, see Documents); `decisions.md` of the change lists it on its line 4; ADR 0004 and ADR 0044 are not in the diff, so unedited |
| check (task 2.3) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, with the ADR in the tree (the train also proves this part) |

### Acceptance criteria

The red run is `proof/red-1.txt` (the new tests against the unfixed hook, before the nits: `tests 79`, `pass 69`, `fail 10`;
`suite: 1 files, 79 tests, 69 pass, 10 fail`): F1, F2 and F5 fail in each of their three forms (envelope,
real firing, stored prompt) and F3 fails; F4, F6 and every older test pass. The green run is
`proof/green-1.txt` (`tests 79`, `pass 79`, `fail 0`); the final tree, with the nits, is `proof/tick-gate-nits.txt` (82 tests, 82 pass, 0 fail). The hook is `plugins/openspec/hooks/tick-gate.mjs`,
function `gate`, whose line `if (found === null || !sameFolder(found, root) || !optedIn(root)) return null`
is split: a root that does not hold the session's folder is refused when it is opted in, and stays silent when
it is not. The tests are in `plugins/openspec/hooks/tick-gate.test.mjs`; the names start `tick-gate folder-mismatch`.
The real hook run is `proof/real-hook.txt` (the repository's own config, payload `cwd` `/private/tmp`, a
folder in no project: `ls -d /private/tmp/openspec` fails).

| Id | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | a firing whose prompt names an opted-in root, fired from a folder inside another project, prints a block whose reason contains both folders and `/devkit roadmap` | Test F1 `AC-1 hook (<form>): a firing of an opted-in root inside another project's folder blocks naming both folders and /devkit roadmap, whatever that project chose, and from a linked worktree of the same clone`, in the envelope, real-firing and stored-prompt forms: it fires from another project's folder (schemas `devkit-lite` and `spec-driven`) and from a linked worktree, and asserts the exact block `MISMATCH(folder, root)` with `deepEqual`. Red in `proof/red-1.txt` (three `✖`), green in `proof/green-1.txt` and `proof/tick-gate-alone.txt`; on the final tree the file is 82 of 82 green (`proof/tick-gate-nits.txt`), including the symlinked-alias test per prompt form. Real hook (`proof/real-hook.txt`, command 1): one JSON line, `"decision":"block"`, reason `devkit roadmap: this scheduled task runs in /private/tmp, not in the project its prompt names (<this worktree's root>); delete it in the app and type /devkit roadmap in a session of <this worktree's root>`, both folders named. Read in `tick-gate.mjs`: the reason interpolates `cwd` and `root` and carries `/devkit roadmap` | pass |
| AC-2 | the same firing fired from a folder in no project prints that block too, naming the folder it fired in | Test F2 `AC-2 hook (<form>): a firing of an opted-in root from a folder in no project blocks naming that folder, from the payload's cwd or, with none, the hook's own folder`, three forms: asserts the block for `world.base` (no project) with a `cwd` in the payload and with none (the hook process's own folder). Red then green as above. Real hook, command 1: payload `cwd` `/private/tmp` gave the block naming `/private/tmp`. In `tick-gate.mjs`, `found === null` enters the same branch and the local `cwd` (payload `cwd`, else `process.cwd()`) is what the reason names | pass |
| AC-3 | the block is the same for the envelope form and the bare form of the prompt | Test F3 `AC-3 hook: the envelope, the real firing and the bare stored prompt give the same block from another project and from no project`: builds the prompt with `ENVELOPE`, `FIRING` and `STORED`, fires each from another project's folder and from a folder in no project, and asserts the three outputs are deep-equal to the one `MISMATCH`. Red in `proof/red-1.txt`, green in `proof/green-1.txt` and `proof/tick-gate-alone.txt`. F1, F2, F4 and F5 also run in each of the three forms. The real hook run used the real firing prompt form of `promptOf` | pass |
| AC-4 | a prompt naming a root that is not opted in prints nothing, from any folder | Test F4 `AC-4 hook (<form>): a root that is not opted in prints nothing and logs nothing from its own folder, another project's, a folder in no project, or with the hook in an opted-in project`, three forms: asserts `out === null` and no log line for each folder and each hook folder. It passes in the red run too (the old behaviour already printed nothing), which is the negative the design asks for. Real hook (`proof/real-hook.txt`, command 2): the prompt naming a scratchpad folder with no `openspec/config.yaml`, session `real-2`: output empty. In `tick-gate.mjs`, `if (!optedIn(root)) return null` comes before the log and the block | pass |
| AC-5 | with `DEVKIT_HOOK_LOG` set, the block writes one line with decision `block` and reason `folder-mismatch` | Test F5 `AC-5 hook (<form>): DEVKIT_HOOK_LOG gets one block line with why folder-mismatch per refused firing and none for a silent one`, three forms: asserts the log holds exactly `{ mode: 'prompt', session, change: null, decision: 'block', why: 'folder-mismatch' }` per refused firing (sessions `sess-a`, `sess-b`) and none for a silent one. Red then green. Real hook: the log file of command 1 holds one line, `{"at":"2026-12-06T10:55:40.760Z","mode":"prompt","session":"real-1","change":null,"decision":"block","why":"folder-mismatch"}`; command 2 added none | pass |
| AC-6 | a firing from the project's own folder, and a firing of a tag whose name is no task id of the root, behave as before | Test F6 `AC-6 hook: the project's own folder and a folder inside it answer as before, and a tag whose name is no task id keeps task-id-unread at home and nothing elsewhere`: asserts the own folder and a folder inside it give the same tick note, a run with nothing ready still blocks with `nothing-ready`, and that the tag whose name is no task id blocks with `task-id-unread` at home and prints nothing elsewhere. It passes in the red run (unchanged behaviour). The older tests of the file stay green in `proof/green-1.txt` and, on the final tree, in `proof/tick-gate-nits.txt` (82 tests, 82 pass). In the diff, the D-33 branch (`unread`) is not edited besides reading the shared `cwd`, and the code after the split is unchanged | pass |

### Documents

`docs/openspec-flow.md` (paragraph **The conductor**) and `plugins/openspec/README.md` (the `hooks/tick-gate.mjs`
row) each carry the one sentence of task 1.5, and `openspec/changes/tick-firing-in-another-folder/specs/roadmap-conductor/spec.md`
holds the added requirement. `git diff HEAD~1 --stat` names `docs/openspec-flow.md` (2 lines),
`plugins/openspec/README.md` (2), `plugins/openspec/hooks/tick-gate.mjs` (10) and
`plugins/openspec/hooks/tick-gate.test.mjs` (111) among product and document files. `python3 scripts/check.py`
passed inside both gate runs and again at head 4d450807. The ADR is `docs/adr/0051-tick-firing-in-another-folder.md`, status `accepted` (the owner's `aprovo`, recorded in the ADR
by the Accepted-by line), still unnumbered until the merge, per ADR 0034 (the train head numbers it 0051).

## Workflow follow-up

- The next real roadmap run whose task is created from a session outside the project shows the block in
  that session instead of silent ticks (dogfood; no criterion depends on it).
- Archive the change after the merge, as `ship-change` does in `merge` mode.

No criterion needs CI to prove it, so none moves to the follow-up; the follow-up above is the one `tasks.md` lists.
