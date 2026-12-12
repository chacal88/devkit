<!-- devkit-stage tasks result=passed attempt=1 commit=14a4f4b6f97e2d6c00e1f30653b4bcab3389f769 -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `overlap-mediator-adr` · Date: 2026-12-12 · Owner: the coordinator, for the owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`). Plan base: `14a4f4b6` on `main` `5728575d`.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each
task's box is ticked here when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Result notes go to `evidence.md` or
`proof/`, never here.

`docs/adr/0057-overlap-mediator-adr.md` and `decisions.md` exist before the approval, so the owner reads the
record's text when approving. The owner's approval, in the owner's own words, accepts the record: the
loop's `accept-decisions` step then sets its status to `accepted` with an `Accepted by` line. No task
rewrites the record, sets its status, numbers it or bumps a version: the delivery numbers it at the merge
(ADR 0034). If a check below finds a statement of the record untrue, the task fails and the plan goes
back to the owner; the record is not edited to fit.

A file under `proof/` keeps the commands and the lines they print, with no home path and no raw log.
Every command runs from the change's worktree. The change adds no test, so no grep below can match a
test name of its own; the greps leave out `*.test.mjs` files and `scripts/test-map.json`, which name the
existing test file `plugins/openspec/hooks/roadmap-overlaps.test.mjs`.

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | the record exists, unnumbered, with its title | task 1.1 (`sed -n 1,4p`) |
| AC-1 | status `proposed` before the approval, or `accepted` with the `Accepted by: the owner` line `accept-decisions` writes after it | task 1.1 (`sed -n 1,4p`), `proof/adr-form.txt` |
| AC-1 | `decisions.md` lists it | task 1.1 (`grep -c`) |
| AC-1 | it states where the map is kept | task 1.1 (decision 1 heading), task 1.2 D1 |
| AC-1 | it states the run file's list stays closed | task 1.1 (decision 3 heading), task 1.2 D3 |
| AC-1 | it states the map is advice only | task 1.1 (decision 4 heading), task 1.2 D4 |
| AC-2 | decision 1: the file name, the default and a named roadmap, the folder, no run listing | task 1.2 D1 |
| AC-2 | decision 2: its own lock | task 1.2 D2 |
| AC-2 | decision 2: the entry's fields and the 4000-character map | task 1.2 D2 |
| AC-2 | decision 2: written only through `overlaps` and `overlap-record` | task 1.2 D2 |
| AC-2 | decision 3: no overlap field, in a new run and in a run file read with an `overlaps` key | task 1.2 D3 (one command prints each of the two values) |
| AC-2 | decision 4: what reads the map, the prior map, the mediator writes nothing | task 1.2 D4 |
| AC-2 | decision 5: no command deletes the file; the two commands prune | task 1.2 D5 |
| AC-2 | the spec states the same | task 1.2 D6 |
| AC-3 | no product, script, spec, standing-answers or `CLAUDE.md` file changes, and no accepted record | task 1.3 |
| AC-4 | `python3 scripts/check.py` | task 1.4, gate 1.9 |
| AC-4 | `python3 scripts/gen-catalog.py --check` | task 1.4 |
| AC-4 | `claude plugin validate .` | task 1.4 |
| AC-4 | `openspec validate overlap-mediator-adr --strict` | task 1.4 |

The existing tests of `plugins/openspec/hooks/roadmap-overlaps.test.mjs` pin the same facts (`overlap
AC-4 overlaps file: overlapFilePath puts ...`, `overlap AC-4 run file: emptyRun and a run read ...`,
`overlap AC-4 overlaps file: updateOverlaps writes the map whole under its own lock ...`, `overlap AC-4 one
writer: run-file.mjs locks the overlaps file ...`). The change edits neither that file nor the code it
tests, and the gate below selects no test file for the change's paths (rules S5 and S6 of
`selectTests` in `scripts/test-suite.mjs`: the change's own records and a Markdown file outside
`plugins/` run no test), so those tests run on the train, not here.

## 1. The record checked against the code

- [x] 1.1 The record's form (AC-1): `sed -n 1,4p docs/adr/0057-overlap-mediator-adr.md` prints the title line starting `# ADR 0057:` and `- Status: proposed`, or, after the approval, `- Status: accepted` followed by `- Accepted by: the owner, on <date>, in the approval of the plan of change overlap-mediator-adr`; `grep -c '^- ADR: .docs/adr/overlap-mediator-adr\.md. ' openspec/changes/overlap-mediator-adr/decisions.md` prints `1`; `grep -n '^[1-5]\. \*\*' docs/adr/0057-overlap-mediator-adr.md` prints exactly five decisions, among them `Where the map lives`, `The run file stays closed` and `The map is advice only`; `ls docs/adr | grep -c '^[0-9]\{4\}-overlap-mediator-adr\.md$'` prints `0`. Output saved as `proof/adr-form.txt`.
- [x] 1.2 Each decision against the code (AC-2), outputs saved as `proof/adr-vs-code.txt`, one heading per decision:
  - D1: `grep -n "'devkit', roadmap\|roadmap-run-(\|replace(/^roadmap-run/" plugins/openspec/hooks/run-file.mjs` prints the line of `runFilePath` that joins the git common directory with `devkit`, the `runFiles` pattern `^roadmap-run-(.+)\.json$`, and the line of `overlapFilePath` that turns `roadmap-run` into `roadmap-overlaps` in the run file's folder.
  - D2: `grep -n "OVERLAP_MAP_MAX = 4000\|lock: runLockPath(file)\|export const runLockPath\|return { members" plugins/openspec/hooks/run-file.mjs` prints the 4000-character limit, the entry `{ members, fingerprints, map, at }`, `runLockPath` (the file's name with `.lock` for `.json`) and the lock of `updateOverlaps` taken on the overlaps file itself; `grep -rn "updateOverlaps(" plugins scripts --include='*.mjs' | grep -v '\.test\.mjs:'` prints exactly three lines: its definition in `run-file.mjs` and its calls in `roadmap-loop.mjs` inside `overlapsCmd` and `overlapRecordCmd`.
  - D3: `env TMPDIR=/var/tmp/ds node --input-type=module -e "import { writeFileSync, mkdtempSync } from 'node:fs'; import { join } from 'node:path'; const m = await import('./plugins/openspec/hooks/run-file.mjs'); const f = join(mkdtempSync(join(process.env.TMPDIR, 'oma-')), 'roadmap-run.json'); writeFileSync(f, JSON.stringify({ overlaps: { 'a+b': {} } })); console.log('emptyRun overlaps:', 'overlaps' in m.emptyRun(), 'readRun overlaps:', 'overlaps' in m.readRun(f))"` prints `emptyRun overlaps: false readRun overlaps: false`; its `oma-` folder is removed afterwards.
  - D4: `grep -rln 'roadmap-overlaps\|readOverlaps\|overlapFilePath\|updateOverlaps' plugins scripts .compozy | grep -v '\.test\.mjs$' | grep -v '^scripts/test-map\.json$'` prints exactly `plugins/openspec/hooks/run-file.mjs` and `plugins/openspec/hooks/roadmap-loop.mjs`; `grep -n "readOverlaps(\|prior:" plugins/openspec/hooks/roadmap-loop.mjs` prints one `readOverlaps` call, in `overlapState`, and the `prior` fields of the groups `overlapsCmd` prints; `sed -n 4p plugins/openspec/agents/overlap-mediator.md` prints `tools: Read, Glob, Grep`.
  - D5: `grep -n "rmSync\|unlinkSync" plugins/openspec/hooks/run-file.mjs plugins/openspec/hooks/roadmap-loop.mjs` prints only the two import lines and the two removals of a temporary file (`rmSync(temporary, ...)`), and D4's first command names no other module; `grep -n "staleOverlaps(" plugins/openspec/hooks/roadmap-loop.mjs` prints its definition and its calls in `overlapsCmd` and `overlapRecordCmd`.
  - D6: `grep -n "^### Requirement: The overlap map is kept in a file beside the run file\|^### Requirement: A superseded overlap entry\|^### Requirement: The mediator's proposal decides nothing\|^#### Scenario: The run file holds no overlap field\|^#### Scenario: The overlaps file is no run" openspec/specs/roadmap-conductor/spec.md` prints the five lines.
- [x] 1.3 No behaviour change (AC-3): `git diff origin/main --name-status -- docs plugins scripts openspec/specs .compozy CLAUDE.md openspec/standing-answers.md` and `git status --porcelain --untracked-files=all -- docs plugins scripts openspec/specs .compozy CLAUDE.md openspec/standing-answers.md` together name only `docs/adr/0057-overlap-mediator-adr.md`. Output saved as `proof/diff-check.txt`.
- [x] 1.4 The checks of AC-4, each its own command and its own exit line in `proof/checks.txt`: `python3 scripts/check.py` prints `all checks passed`; `python3 scripts/gen-catalog.py --check` exits 0; `claude plugin validate .` exits 0 (the `claude` binary by its path when the shell function fails in the worktree); `openspec validate overlap-mediator-adr --strict` prints that the change is valid.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` green (AC-1, AC-2, AC-3, AC-4), the suite part run as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3` under the coordinator's slot, never while `/var/tmp/devkit-suite/whole-suite.lock` exists; each part is its own `pass` row in `evidence.md` with the literal command above, the flags in the result column; the suite part is expected to read `pass: selected no test file (<n> own files)` with its `suite:` line; extracted lines saved as `proof/gate-own-files.txt`; made again after any later base merge that stales the evidence.

## Workflow follow-up

- Archive the change after the review bench approves it and the train merges it; the delivery numbers
  the record then.
