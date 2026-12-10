<!-- devkit-stage tasks result=passed attempt=1 commit=6c52fde84ab603b08f8b545cc84188d3e16d29f8 -->
# Tasks

Change: `test-map-documents-scanner` · Date: 2026-12-10 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, `release.md`). Script: `devkit-lite` (no `design.md`: the how is
below, H-1 to H-4). Plan base: `fa134c42` on `main`.

After the plan approval, the plan files (`proposal.md`, `release.md` and this `tasks.md`) are not
edited but for ticks: each task's box is ticked in this `tasks.md` when the task is done, the loop reads
the ticks here, and a tick does not make the approval stale, while any other edit of a plan file does.

Work only in the change's own worktree, on branch `test-map-documents-scanner`. The only files edited
outside `openspec/changes/test-map-documents-scanner/` are `scripts/test-map.json` and
`plugins/openspec/hooks/test-suite.test.mjs`, committed together. No code of `scripts/test-suite.mjs`
changes, no test is added, and no document, `CONTRIBUTING.md` or `CLAUDE.md` is edited. No task bumps a
version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release
(`packs: []`). No whole-suite run.

## Test table

One row per variant of each acceptance criterion.

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | the map's `scanners` names the documents test | the pin, test `fast-suite AC-8 the repository's map lists the scanners, the live files' readers and every agent file` (`test-suite.test.mjs:2382`), green after 1.3: run 1.4 (`proof/green-pin.txt`) and gates 1.7 and 1.8 |
| AC-1 | the edited pin passes | the same pin, the same runs (one test asserts both variants: its `deepEqual` holds the six names only when the map lists the entry) |
| AC-2 | the pin is red when the entry is dropped | real run 1.5 on a scratch map without the entry (`proof/mutation.txt`), and run 1.2, the edited pin on the base map, which lacks it (`proof/red-pin.txt`) |
| AC-3 | `--own-files --direct` selects the documents test because the map changed | gate 1.7 (`proof/gate-direct.txt`): its line `selected plugins/openspec/hooks/test-map-documents.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json` |

| AC | Tasks |
|---|---|
| AC-1 | 1.3, 1.4, 1.7, 1.8 |
| AC-2 | 1.1, 1.2, 1.5 |
| AC-3 | 1.7 |

## The how

- H-1 The edits. `scripts/test-map.json`: in `scanners` (line 2024 at the plan base), insert
  `"plugins/openspec/hooks/test-map-documents.test.mjs",` between the `guard.test.mjs` line and the
  `test-suite.test.mjs` line: 1 line added, 0 removed. `plugins/openspec/hooks/test-suite.test.mjs`:
  the `deepEqual(map.scanners, [...])` line of the pin (line 2387) lists
  `${HOOKS}/test-map-documents${TEST_EXT}` third, between `guard` and `test-suite`; the comment line 2371
  reads "lists the six scanners" instead of "lists the three scanners", a stale count (five today):
  2 lines added, 2 removed. Nothing else in either file.
- H-2 The pins searched, by path and by key. `grep -rn "map.scanners\|unnumbered-adr-citations"` over
  the `*.test.mjs` files of `plugins/` and `scripts/` finds one line that pins the list,
  `test-suite.test.mjs:2387`, the line H-1 edits, besides the run-line comment on line 1 of
  `unnumbered-adr-citations.test.mjs` itself and line 1587 of `test-suite.test.mjs`, a name in the
  readers list of `deliver-check.mjs`, which does not read `scanners`; the S8 tests of `test-suite.test.mjs` (lines 2297 to
  2352) build their own maps and do not read the repository's. `CONTRIBUTING.md` describes `scanners`
  without naming or counting them, and ADR 0037 names no list.
- H-3 Gate selection. The own files outside the change's folder are `scripts/test-map.json` (S4: its
  `files` key lists `test-map-documents`, `test-map-skills` and `test-suite`; no `direct` entry) and
  `plugins/openspec/hooks/test-suite.test.mjs` (S1, and S8: the six scanners of the edited map). Both
  tiers select the same seven files: `git-seam`, `guard`, `test-map-documents`, `test-map-skills`,
  `test-suite`, `test-tmp` and `unnumbered-adr-citations`, all `.test.mjs` under
  `plugins/openspec/hooks/`. The documents test is selected by both own files: by `scripts/test-map.json`
  through S4, and by `test-suite.test.mjs` through S8 only because the map lists it as a scanner.
- H-4 Runs. Every suite run waits for the coordinator's machine slot, runs as a background command of
  the tool, never with a shell `&`, with `TMPDIR=/var/tmp/ds` before the command and `--concurrency=3`
  after `scripts/test-suite.mjs`; the `evidence.md` row keeps the command as written in the task and
  names the prefix and the flag in its result column. The pin runs use
  `node scripts/test-suite.mjs --test-name-pattern="^fast-suite AC-8 the repository.s map lists the scanners" plugins/openspec/hooks/test-suite.test.mjs`
  (the pin command). Each run's output is saved under `openspec/changes/test-map-documents-scanner/proof/`
  as the extracted lines only (the `selected` lines, the `suite:` line, the exit line, and for a red
  run the failing test's name and its assertion diff), headed with `uptime` and the command, home paths
  written `$HOME`; never the raw log. The implementer writes no proof and runs no test file; every check
  reads the working tree (`git status --short`, `git diff origin/main`).

## 1. The scanner entry and its pin

- [x] 1.1 Edit the pin of `plugins/openspec/hooks/test-suite.test.mjs` as H-1 states (the `deepEqual` line and the comment line, before the map); check: `git diff --numstat origin/main -- plugins/openspec/hooks/test-suite.test.mjs` prints `2	2`, `node --check plugins/openspec/hooks/test-suite.test.mjs` exits 0 and `git diff origin/main -- scripts/test-map.json` prints nothing (AC-2).
- [ ] 1.2 Conductor: the red run, the pin command of H-4 under H-4 on the base map: exactly one failing test, the pin, its diff showing `test-map-documents.test.mjs` missing from `map.scanners`; saved as `proof/red-pin.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-2).
- [ ] 1.3 Edit `scripts/test-map.json` as H-1 states; check: `python3 -c "import json;json.load(open('scripts/test-map.json'))"` exits 0 and `git diff --numstat origin/main -- scripts/test-map.json` prints `1	0` (AC-1).
- [ ] 1.4 Conductor: the green run, the pin command of H-4 under H-4: every selected test passes, 0 fail; saved as `proof/green-pin.txt` (AC-1).
- [ ] 1.5 Conductor: the mutation. Record `sha256sum scripts/test-map.json`, drop the entry from a scratch edit of the map, run the pin command of H-4 under H-4: the pin fails as in 1.2; restore the map and check its sha256 equals the recorded one; the run and both sums saved as `proof/mutation.txt` (AC-2).
- [ ] 1.6 No behaviour change: `git diff origin/main -- scripts/test-suite.mjs` prints nothing and `git diff --name-status origin/main` lists only `scripts/test-map.json` (M), `plugins/openspec/hooks/test-suite.test.mjs` (M) and files under `openspec/changes/test-map-documents-scanner/`; output saved as `proof/diff-check.txt`.
- [ ] 1.7 Gate: `node scripts/test-suite.mjs --own-files --direct` green under H-4: the seven files of H-3 selected, among them the line `selected plugins/openspec/hooks/test-map-documents.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json`; saved as `proof/gate-direct.txt`; its own `pass` row in `evidence.md` with its `selected` lines and its `suite:` line (AC-1, AC-3).
- [ ] 1.8 Gate: `node scripts/test-suite.mjs --own-files` green under H-4, the evidence gate, right after the last merge of the base: the seven files of H-3 selected; saved as `proof/gate-own-files.txt`; its own `pass` row in `evidence.md` with its `selected` lines and its `suite:` line, made again after any later base merge that stales the evidence (AC-1).
- [ ] 1.9 Gate: `python3 scripts/check.py` green; its own `pass` row in `evidence.md` (exit criterion of `proposal.md`).

## Workflow follow-up

- Archive the change after the review bench approves it and the train merges it.
