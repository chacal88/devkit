# Design

Change: `specs-strict-validation` · Date: 2026-12-10 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md)).
Plan base: `88c6e65b` on `main` (the branch at `49157ee5`). Line numbers are those of that base. The
`devkit-lite` script declares no design stage; this file holds the how that `proposal.md` points to.

## Context

The CLI's strict run counts, for each `### Requirement:` of a canonical spec, the text between the header
and the first `#### Scenario:`, and warns past 500 characters; under `--strict` a warning fails the spec.
At `88c6e65b` 44 requirements of 15 specs pass the limit (`proposal.md` lists them). Each is split into
requirements of one behaviour, applied to the canonical spec by this change and recorded in its deltas.
A scratch copy of the repository with the 15 canonical specs split as below gave, at planning time:
`openspec validate --specs --strict` exit 0, `Totals: 29 passed, 0 failed (29 items)`, no warning; and
`openspec validate specs-strict-validation --type change --strict` printed `Change 'specs-strict-validation'
is valid` both on the base specs and on the split ones.

## Decisions

**D-1 How a requirement is split.** Each old body is cut at the boundaries of its behaviours; each piece
keeps the old sentences as written. A piece changes the old words only where it must state its own
`SHALL` alone: a subject the old sentence took from the one before is named again (for example "the plan
staleness check" for "this check", "the commit agent" for "it", "a `train head` row" for "a row"); a scope
phrase the old body stated once is repeated in each piece it governs ("In a run whose file records its
scheduled task, its item sessions or its end"); a clause with no `SHALL` that becomes a piece of its own
gets one (`commit-attribution` "A call that runs no confirmation writes no marker" becomes "SHALL write no
marker"; the heads and the marker of `change-delivery` 51, "are" and "is", become "SHALL be"); "Nothing
SHALL be written for either" becomes "Nothing SHALL be written for it" in each of the two pieces of
`project-setup` 4; and a pointer to text that moves ("the path above", "that read", "those places")
names what it points to. No scenario is edited, none is dropped, none moves to a requirement it does not
test. Every piece owns at least one existing scenario but the two of D-4. Each body is at most 500
characters (the longest 463; two above 450: `change-delivery` "A merge commit after a record counts the
files it brings into the branch", 463, and `delivery-train` "The lists of names of one record share one
budget", 451). Every new header is unique in its spec and differs from every existing header, the
removed ones included (the CLI refuses an `ADDED` header that a `REMOVED` one names). Checked at planning
time by the script that wrote the deltas: every scenario of each old requirement assigned exactly once,
every body with `SHALL` and at most 500 characters, no header clash.

**D-2 The canonical specs are edited by the change, and the deltas record the same split.** AC-1 and AC-3
ask the strict run to exit 0 on the branch, so the split must be in `openspec/specs/` before the merge,
while `openspec archive` applies deltas only after the delivery. The change therefore edits each
canonical spec in place (each old block replaced by the `ADDED` blocks of its delta, byte for byte, in
the same place; the one `MODIFIED` block likewise), and the deltas stay the record of the split.
Evidence that both hold:

- CLI 2.0.0 (`@fission-ai/openspec`, `dist/core/specs-apply.js`, its "early-sync pattern"): a `REMOVED`
  header absent from the canonical spec is a warning, "is not in the current spec; treating it as already
  removed", not a failure (a hard failure only when a header differing in case or spacing is present); an
  `ADDED` block whose header exists with the same text, trimmed, is skipped; a `MODIFIED` block equal to
  the canonical one is not counted; with nothing applied the archive prints `Specs already in sync; no
  files changed.`
- A dry run at planning time, in a scratch copy outside the repository holding the split canonical specs
  and this change's folder: `openspec archive specs-strict-validation -y` exited 0 with one such warning
  per removed header, `Totals: + 0, ~ 0, - 0, → 0`, `Specs already in sync; no files changed.`, and
  `git diff --stat -- openspec/specs` printed nothing.
- `openspec validate specs-strict-validation --type change --strict` reports each delta the archive would
  refuse as `[INFO] <capability>/spec.md: Archive would refuse this delta: ... already exists` (seen at
  planning when one canonical block differed from its delta), so a canonical block that drifts from its
  delta shows at every validation, the loop's `merge-check` after each merge of the base included.
- The archive step (`plugins/openspec/skills/ship-change/SKILL.md` line 76) runs `openspec archive <id>
  --yes` and stops only on a non-zero exit; the archive check (`unnamedFiles` and `canonicalSpecs`,
  `plugins/openspec/hooks/deliver-check.mjs` lines 2072-2083) exempts `openspec/specs/<capability>/spec.md`
  of each capability with a delta, and here the archive changes no canonical file at all.
- Precedent: no earlier change split a canonical requirement in place (`git log --no-merges --
  openspec/specs`, outside archive and train commits, shows only Purpose edits, `cc18869a` and
  `e953294d`, which the schema's instruction allows directly), so this change is the first; the CLI's own
  early-sync path is the documented way.

**D-3 Where the new requirements go.** In the canonical spec, the new requirements of one old requirement
take its place, in the order of its delta's `ADDED` blocks; no other requirement moves. In
`change-coordination` 16 the piece that ends "(next requirement)" is placed last, so the requirement
after it is still "A new change that reuses an archived id is unfinished", which it means.

**D-4 The two new scenarios.** Two pieces own no existing scenario; each gets one scenario that restates
its own clause of the old body, with no new behaviour (requirements.md allows no other scenario change):

- `change-coordination`, "The conflicts the release step's masked merge resolves" (the old parenthesis of
  requirement 9, which left its routing piece at 540 characters): `#### Scenario: A conflict only in the
  lines the masked merge resolves`, WHEN a change with a release note, in a project that names
  `devkit.release_tag` and sets no delivery train, has its merge with the base in conflict only in the
  release files, the CI pins, the file `devkit.release_tag` names, or a text holding its own numbers
  whose merge with those numbers masked is clean, THEN that conflict counts as one the release step's
  masked merge resolves.
- `coordination-locks`, "A conducted roadmap run's stop is judged by its sessions' rules" (the last
  sentence of requirement 7, kept apart so that "The roadmap coordinator does not stop while a run's work
  is ready" holds the whole stop rule requirement 25 cites, D-5): `#### Scenario: A run whose file records
  its task, its item sessions or its end`, WHEN a session of a roadmap run whose file records its task,
  its item sessions or its end tries to end its turn, THEN the stop is judged as "The typed session of a
  conducted run may stop" and "A tick's session does not stop while its claim's drive has no wait" say.

**D-5 Citations of a split header.** Searched with whitespace folded, over every tracked file of `docs/`,
`plugins/`, `scripts/`, `openspec/specs/`, `openspec/roadmap.md`, `openspec/roadmaps/`,
`openspec/config.yaml`, `CONTRIBUTING.md`, `README.md`, `CLAUDE.md`, `.compozy/` and `.github/`, for each
of the 44 headers:

| Where | Cites | Handling |
|---|---|---|
| `change-coordination` 26 (split) | "The auto-merge step of a held refused commit runs before the build part" (84) | its piece cites "At the budget cap the auto-merge step of a held refused commit is still handed" |
| `change-delivery` 5 (split) | "A merge of the base is judged by the change's own files" (12) | cites "A merge of the base is judged by the change's own files, line by line" |
| `coordination-locks` 7 (split) | "A conducted run's sessions stop as its ticks need" (19) | cites the two pieces of 19 (D-4) |
| `coordination-locks` 25, "The run's session holding the train's claim stops as a tick's does" (not split, 500 characters) | "The roadmap coordinator does not end its turn while work is ready" (7) | `MODIFIED`: the quoted header becomes "The roadmap coordinator does not stop while a run's work is ready", of the same 65 characters, so the body stays at 500 |
| `plugins/openspec/hooks/change-loop-declared-ends.test.mjs` line 604 and `plugins/openspec/hooks/change-loop-next.test.mjs` line 877 (comments) | "The loop does not repeat a stage that made no progress" (12) | both mean the commit rule, now "An unchanged re-hand whose tasks read a commit hands the commit" (D-8) |
| `plugins/openspec/hooks/change-loop-declared-ends.test.mjs` line 898 (the T87 pin) | "A change archived on the default branch is not unfinished" (16) | D-8 |
| `docs/adr/0046-train-head-gate.md` line 58, and `plugins/openspec/hooks/train-head-gate.test.mjs` line 913, which reads that ADR, not the spec | "A failing row is set aside once the branch merged its base" (`delivery-train` 32) | not edited: the new piece is "A failing row is set aside once the branch merged its base since the run", which starts with the cited words; the test stays green |
| `docs/adr/0047-train-failure-record.md` line 33 | "The train's own commits change only releases, the roadmap and its record" (`reviews-check` 17) | not edited: the new piece is "The train's own commits change only releases, the roadmap and its record, or number an ADR" |

Not citations: `docs/openspec-flow.md` line 446 ("The own-files rule. A merge of the base is judged by
the change's own files, ...", a sentence still true and still a prefix of the new header), the done
roadmap line `openspec/roadmap.md` line 202 (history), and the phrase "A change's own pull request" in
`delivery-train`, `reviews-check` and `test-suite` (a scenario name and prose, not the `change-delivery`
header). ADRs are records; this change edits none and writes none.

**D-6 The new test, `plugins/openspec/hooks/specs-strict.test.mjs`.** Its whole text:

```js
// node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs
// specs-strict: every canonical spec under openspec/specs/ passes `openspec validate --specs --strict`, so a change can use the strict run as a gate.
// Invariant: the strict validation of the canonical specs exits 0 and prints no warning (specs-strict-validation AC-1, AC-3).
// Layer: the canonical spec texts and the real `openspec` CLI on PATH (CI installs 2.0.0 before the suite). Suite: specs-strict, in a process of its own.
// It reads no document under docs/ (test-map-documents has nothing to map for it) and writes no file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

test('specs-strict-validation AC-3 the canonical specs pass openspec validate --specs --strict', () => {
  const run = spawnSync('openspec', ['validate', '--specs', '--strict', '--no-interactive'], { cwd: REPO, env: process.env, encoding: 'utf8' });
  assert.equal(run.error, undefined, `openspec could not run: ${run.error?.message}`);
  const output = `${run.stdout}${run.stderr}`;
  assert.equal(run.status, 0, `openspec validate --specs --strict exited ${run.status}:\n${output}`);
  assert.ok(!output.includes('[WARNING]'), `openspec validate --specs --strict printed a warning:\n${output}`);
});
```

It spawns the CLI as `validate-type.test.mjs` does (line 75, `spawnSync('openspec', ...)` with
`process.env`); it spawns no git, so it needs no `fakeGitFile()` (that seam is git's, ADR 0041), and it
makes no temporary folder (ADR 0026 decision 4: it leaves nothing in its `TMPDIR`). It is red at the base
(exit 1, the 44 warnings in its message) and green once the split is applied; it is fast, not in `slow`.
The suite grows from 101 to 102 files; `placeBytes` and `nestedTmpLimit` (`scripts/test-suite.mjs` lines
488 and 507) give the same values from 101 to 1,000 files (`test-suite.test.mjs` line 861 pins 11 at
101), so no threshold the suite's tests pin moves.

**D-7 `scripts/test-map.json`.** Fifteen `files` keys, one per spec of the table, inserted in alphabetical
order after the entry `openspec/roadmap.md` (its closing line 213) and before
`plugins/ai-engineering/skills/agent-friendly-cli/SKILL.md` (line 214), each of three lines:

```json
    "openspec/specs/<capability>/spec.md": [
      "plugins/openspec/hooks/specs-strict.test.mjs"
    ],
```

for `change-coordination`, `change-delivery`, `change-stages`, `change-state`, `commit-attribution`,
`compozy-driver`, `coordination-locks`, `delivery-train`, `devkit-panel`, `project-definition`,
`project-setup`, `reviews-check`, `roadmap-conductor`, `roadmap-coordination` and `verdict-files`: 45
lines added, none removed. These keys link the new test (every suite test must be linked to a key,
`mapProblems` in `scripts/test-suite.mjs`); a test file is never a key (it selects itself, rule S1). They
are document keys (`isDocumentKey`, `test-suite.test.mjs` line 1475) and list no slow test, as the
`test-map-hub-links` pins ask; no hub key is touched (`docs/conventions.md` line 84). Rule S4 comes before
rule S5 in `selectTests`, so a mapped file under `openspec/` selects its tests, as `openspec/config.yaml`
and `openspec/roadmap.md` already do (ADR 0036 decision 2, "for a mapped file, the test files the map
links to it"). The other 14 specs stay unmapped (requirements.md maps the 15).

**D-8 The pins edited.**

- `plugins/openspec/hooks/change-loop-declared-ends.test.mjs` line 898, test `coordinator-loop-fixes AC-14
  T87 the change-coordination requirement words the archive sources as their union`: the literal
  `'### Requirement: A change archived on the default branch is not unfinished'` becomes
  `'### Requirement: Whether a change is archived on the default branch is read from every source'`;
  the assertion on `UNION` (line 893) and everything else stay. Invariant: the change-coordination
  capability words the sources of an archived change as their union. Layer: the capability's spec text
  (the canonical spec; the delta of `coordinator-loop-fixes` it reads first is long archived). Suite:
  `change-loop-declared-ends.test.mjs`, listed in `slow` of `scripts/test-map.json`.
- The same file, line 604, and `plugins/openspec/hooks/change-loop-next.test.mjs` line 877 (comments of
  helper-conductor D-37 (b)): `"The loop does not repeat a stage that made no progress"` becomes
  `"An unchanged re-hand whose tasks read a commit hands the commit"`. No test changes.
- `git diff --numstat origin/main --` reads `2	2` for the first file and `1	1` for the second.

**D-9 The tests that read a canonical spec, and why each stays green.** Found by `grep -rnE
"openspec/specs|'openspec', 'specs'" plugins scripts` and through the readers' helpers (`docOf`,
`repoText`):

| Test | Reads | After the split |
|---|---|---|
| `change-loop-declared-ends.test.mjs` T87 (lines 893-900) | `change-coordination`, the old header of 16 up to its first scenario | edited (D-8) |
| `delivery-train-next.test.mjs` lines 877-900 | `delivery-train` "Auto-merge is never enabled on a boarded pull request" | not split; `delivery-train` indexes shift by count only |
| `train-head-gate.test.mjs` T14 (line 873) | `delivery-train` "A change taken off returns to its own cycle" | not split |
| `project-loop-documents.test.mjs` line 301 | `project-definition` header "A slice is not a change of the other commands" | not split (requirement 0 is) |
| `roadmap-loop-sessions.test.mjs` line 1350 | `roadmap-conductor` `## Purpose` | untouched |
| `guard.test.mjs` "setup AC-2 tree" (lines 2425-2490) | every tracked file; in `project-setup` it skips the blocks whose headers the archived `project-setup` change modified (4 and 10 among them) when it looks for the two removed skill names | the new headers are not skipped, and no new block names either skill (`grep -n "openspec-setup\|compozy-setup" openspec/specs/project-setup/spec.md` prints nothing at the base); task 3.4's run confirms it |

The other hits are scratch fixtures (`openspec/specs/cap|other|x|s|demo|same|feat/spec.md`, `SPEC` of
`delivery-train-fixtures.mjs`) or path lists (`deliver-check-archive-summary.test.mjs` line 469), which
read no canonical text; `roadmap-loop.mjs` line 2381 (`SIBLING_ROOTS`) is a prefix list. No script under
`scripts/` reads `openspec/specs/`.

**D-10 Selection and runs.** The own files at the gate: the 15 specs (S4: the new test), the new test
(S1, and S8: the six scanners), `scripts/test-map.json` (S4: `test-map-documents`, `test-map-skills`,
`test-suite`), the two edited test files (S1, and S8) and the change's folder (S5: none). A simulation of
`selectTests` with the planned map gives ten files, all `.test.mjs` under `plugins/openspec/hooks/`:
`change-loop-declared-ends`, `change-loop-next` (both in `slow`), `git-seam`, `guard`, `specs-strict`,
`test-map-documents`, `test-map-skills`, `test-suite`, `test-tmp` and `unnumbered-adr-citations`.
`delivery-train-next`, `train-head-gate`, `project-loop-documents` and `roadmap-loop-sessions` read a
split spec but no key maps a spec to them, so task 3.4 runs them by name.

The commands the tasks name (each suite run under the coordinator's slot, with `TMPDIR=/var/tmp/ds` before
the command and `--concurrency=3` right after `scripts/test-suite.mjs`, as a background command of the
tool, never with a shell `&`; each saved file holds the extracted lines only, home paths written `$HOME`):

- R-1, the new test alone: `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs`.
- R-2, the strict run: `npx --no-install openspec validate --specs --strict` at the worktree's root.
- R-3, the readers: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs
  plugins/openspec/hooks/delivery-train-next.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs
  plugins/openspec/hooks/project-loop-documents.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs
  plugins/openspec/hooks/guard.test.mjs`.
- R-4, the archive dry run, outside the repository: copy the worktree's `openspec/` folder into a new
  folder under `/var/tmp/ds/`, run `git init -q` there and commit the copy, run `npx --no-install openspec
  archive specs-strict-validation -y` there, then `git diff --stat -- openspec/specs` there, and delete the
  folder.
- R-5, the split check, at the worktree's root (no test; it reads files only):

```sh
python3 - <<'EOF'
import re, subprocess, collections, glob
def scen(t):
    parts = re.split(r'\n(?=#### Scenario:|### Requirement:|## )', t)
    return collections.Counter(p.strip() for p in parts if p.startswith('#### Scenario:'))
def blocks(delta, section):
    if f'## {section} Requirements\n' not in delta: return []
    text = delta.split(f'## {section} Requirements\n', 1)[1].split('\n## ', 1)[0]
    return ['### Requirement:' + b.rstrip() for b in text.split('### Requirement:')[1:]]
for d in sorted(glob.glob('openspec/changes/specs-strict-validation/specs/*/spec.md')):
    c = d.split('/')[-2]; p = f'openspec/specs/{c}/spec.md'
    now, delta = open(p).read(), open(d).read()
    old = subprocess.run(['git', 'show', f'origin/main:{p}'], capture_output=True, text=True, check=True).stdout
    kept = blocks(delta, 'ADDED') + blocks(delta, 'MODIFIED')
    removed = re.findall(r'^### Requirement: (.+)$', delta.split('## REMOVED Requirements', 1)[1], re.M)
    a, b = scen(old), scen(now)
    print(c, 'blocks', len(kept), 'blocks-missing', sum(k not in now for k in kept),
          'removed-left', sum(f'### Requirement: {h}\n' in now for h in removed),
          'scenarios-missing', sum((a - b).values()), 'scenarios-added', [k.split('\n')[0] for k in (b - a)])
EOF
```

  Expected: 15 lines, each with `blocks-missing 0 removed-left 0 scenarios-missing 0`, the `blocks`
  summing to 136 (135 `ADDED` and one `MODIFIED`), and `scenarios-added []` on all but
  `change-coordination` and `coordination-locks`, which name their one scenario of D-4.

## Alternatives considered

- **Deltas only, the canonical specs left to the archive.** The strict run would still exit 1 on the
  branch and on `main` until the archive, so AC-1 and AC-3 could not hold and the new test would be red
  at its own merge. Rejected.
- **The schema instruction's way: `MODIFIED` keeping the old header and every scenario, plus `ADDED`
  pieces.** It keeps all 413 scenarios under the 44 old headers, so the pieces would need new scenarios,
  and AC-2 asks the 44 requirements to be gone. Rejected (requirements.md names `REMOVED` plus `ADDED`).
- **Moving inline examples into scenarios instead of splitting.** No old body is long because of an
  example a scenario already states; each holds several rules. Not applicable.
- **A step in `scripts/check.py`.** It holds no CLI step, and CI runs it before the CLI is installed
  (`.github/workflows/ci.yml` lines 20-23). Rejected; a suite test is the pin.
- **Mapping all 29 specs, or a folder key `openspec/specs/`, to the new test.** Wider than the request
  (requirements.md maps the 15); left to the retro as a candidate (risk R5).
- **Editing ADR 0046 and ADR 0047 to the new headers.** ADRs record a decision at its date; the new
  headers start with the cited words (D-5). Rejected.

## Implementation plan

Dependency order: the test and its map first (red at the base), then the canonical splits and the pins,
then the proof runs and the gate. No backend, frontend or worker surface: the surfaces are the canonical
specs (`openspec/specs/`), the suite (`plugins/openspec/hooks/`) and the map (`scripts/`).

File structure:

- Create: `plugins/openspec/hooks/specs-strict.test.mjs` (D-6).
- Modify: `scripts/test-map.json` (D-7); the 15 `openspec/specs/<capability>/spec.md` of the table (D-2,
  D-3); `plugins/openspec/hooks/change-loop-declared-ends.test.mjs` and
  `plugins/openspec/hooks/change-loop-next.test.mjs` (D-8).
- Delete: none. Written by the plan already: the 15 deltas under
  `openspec/changes/specs-strict-validation/specs/`.

Estimate: optimistic 2 h, likely 3.5 h, pessimistic 6 h (a merge of the base that edits a split
requirement, or a review that asks for another split).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| The new test and the map (D-6, D-7), and the red run | 0.5 | Testing | LOW |
| The 15 canonical splits copied from the deltas (D-2, D-3) | 1 | Core | MEDIUM |
| The pin and the two comments (D-8) | 0.25 | Testing | LOW |
| R-2, R-4, R-5, the green run and the readers' run | 1 | Testing | LOW |
| The merge of the base, the gate and `check.py` | 0.75 | Integration | MEDIUM |

Risks (probability x impact):

- R1 A canonical block drifts from its delta, so the archive refuses it (LOW x HIGH). Mitigation: the
  splits are copied from the deltas, never retyped; R-5 counts `blocks-missing 0`; the change's
  validation prints no `Archive would refuse` line; R-4 shows `Specs already in sync`.
- R2 A merge of the base edits a split requirement or adds a scenario to it (LOW x MEDIUM). Mitigation:
  the merge before the gate (task 3.6); the loop's `merge-check` runs the change's validation; the
  planner copies the base's text into the delta (a plan revision, approved again) and R-5 runs again.
- R3 A change opened later modifies one of the 44 old headers; after this merge its archive fails on the
  missing header (LOW x MEDIUM). Mitigation: no other change folder is open at the base; that change's
  own validation reports it at its next merge of the base; `release.md` names the split specs.
- R4 The CLI leaves a file in the test's `TMPDIR`, and the runner fails the file as `left` (LOW x LOW).
  Mitigation: `validate-type.test.mjs` runs the same CLI under the runner today; the red run shows the
  failure is the assertion, with no `left` line.
- R5 A later edit of one of the 14 unmapped specs adds a long requirement, and only the whole suite of a
  train or of `main` catches it (MEDIUM x LOW). Mitigation: the whole suite runs the new test on every
  train and every push to `main` (ADR 0036 decisions 5 and 6); the retro weighs a folder key.
- R6 A reviewer reads a split as a change of meaning (MEDIUM x MEDIUM). Mitigation: the pieces keep the
  old sentences; D-1 lists every kind of word change; the tables below give each piece's scenarios.

Assumptions:

- CI's `check` job installs `@fission-ai/openspec@2.0.0` before the suite (`.github/workflows/ci.yml`
  line 23), and local runs use the same version (`npx --no-install openspec --version` prints `2.0.0`).
- CLI 2.0.0 keeps the early-sync behaviour D-2 cites (the installed package's
  `dist/core/specs-apply.js`); another CLI version is out of scope (requirements.md).
- The archive step runs `openspec archive <id> --yes` (`plugins/openspec/skills/ship-change/SKILL.md`
  line 76).

Dependencies: `auto-merge-requirement-openspec-only` (the roadmap line's `after:`), archived on `main` as
`openspec/changes/archive/2026-12-08-auto-merge-requirement-openspec-only/`. No open decision.

## The splits

One table per spec; each row is one new requirement, in its canonical order. "Scenarios" are the old
requirement's scenarios by position, 0-based in their order (S0 is its first). The deltas under
`specs/<capability>/spec.md` hold the full text.

### `change-coordination` (9 split, 30 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [0] The devkit command reads its verb (594) | The devkit command reads its verb and runs only its own verbs | 405 | S1-S5, S8 |
|  | Another verb of the devkit command runs nothing | 155 | S0, S7 |
|  | The setup verb outside a git repository runs nothing | 109 | S6 |
| [9] From the implementation on, the step inside the stage goes to its role (1343) | From the implementation on, each step goes to the role of its stage | 383 | S0-S9, S12-S21 |
|  | From the implementation on, the test stages come from the stage checker alone | 120 | S22-S24 |
|  | A release-note change whose conflicts the masked merge resolves goes to the release step | 361 | S10 |
|  | The conflicts the release step's masked merge resolves | 389 | one new scenario (D-4) |
|  | A release-note change with any other conflict goes to the base-conflict step | 403 | S11 |
| [12] The loop does not repeat a stage that made no progress (805) | The loop does not repeat a stage that came back unchanged or undelivered | 223 | S0-S1, S8 |
|  | An unchanged re-hand with no plain work names a mis-written gate | 314 | S4-S7 |
|  | An unchanged re-hand whose tasks read a commit hands the commit | 404 | S2-S3 |
| [14] The session waits on GitHub with no time limit (535) | The session waits on GitHub in the background with no time limit | 294 | S0, S2-S12 |
|  | A host's own pull-request monitor holds the wait on GitHub | 273 | S1 |
| [16] A change archived on the default branch is not unfinished (608) | A change on its archive branch is unfinished until its archive is on the default branch | 107 | S3 |
|  | Whether a change is archived on the default branch is read from every source | 288 | S4-S5 |
|  | A change archived on the default branch is not unfinished, whatever old checkout holds it | 289 | S0-S2, S6 |
| [26] The loop stops at the budget between hand-offs (552) | At the budget cap the loop ends the run in place of a hand-off | 419 | S0-S3, S8 |
|  | Below the budget cap the loop gives the action it gives with no cap | 95 | S4-S5, S9 |
|  | The budget cap leaves the grill and every end unchanged | 63 | S6-S7 |
| [47] Every grill asks the triage agent first (559) | Every grill asks the triage agent before anyone else | 232 | S0 |
|  | A grill question nothing written settles goes to the owner | 213 | S1-S2 |
|  | Each triage answer is recorded apart from the owner's answers | 112 | S3 |
| [64] The loop fetches the base branch before it judges a delivery step (809) | The loop fetches the base branch before it judges any delivery step | 310 | S0, S3, S5-S7 |
|  | The fetch before a delivery step writes only the base's tracking ref | 134 | S4 |
|  | From the fetched base a release-note change's step is the release step | 436 | S1-S2 |
| [84] The auto-merge step of a held refused commit runs before the build part (996) | The auto-merge step of a held refused commit goes ahead of a test stage | 370 | S0-S1, S3 |
|  | A disable-auto-merge row with no why keeps its place behind a test stage | 105 | S2 |
|  | At the budget cap the auto-merge step of a held refused commit is still handed | 225 | S4, S6 |
|  | At the budget cap every other row of a held refused commit ends the run | 298 | S5 |
|  | Below the budget cap the rows of a held refused commit are as before | 130 | S7 |

### `change-delivery` (7 split, 21 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [0] A change's own pull request (617) | A change's own pull request changes its folder and comes from no archive branch | 371 | S2-S6, S8-S10 |
|  | A head equal to the change's id is the change's own branch | 157 | S7 |
|  | A pull request that only names a change is not its own | 87 | S0-S1 |
| [5] A merge commit is judged by what it brings into the branch (664) | A merge commit after a record counts the files it brings into the branch | 463 | S0-S4, S6 |
|  | Every other commit after a record is judged by its own files | 371 | S5, S7-S9 |
| [12] A merge of the base is judged by the change's own files (562) | The change's own files are the paths its branch changed and its folder | 206 | S4-S5 |
|  | A merge of the base is judged by the change's own files, line by line | 373 | S0-S3, S6-S8 |
| [14] A plain commit on the branch keeps its rule (940) | A plain commit on the branch keeps the rule it had before the own-files rule | 283 | S0-S1 |
|  | A release edit of a change with a release note leaves its records current | 415 | S2 |
|  | The release lines a release edit may change | 288 | S3-S4 |
| [47] The commit agent writes the message from the staged diff (678) | The commit agent states only what the staged diff holds | 332 | S0-S2 |
|  | The commit agent leaves the caller's timing remarks out of the message it writes | 352 | S3-S4 |
| [50] A caller's body with a missing label or no line is refused (578) | The commit agent refuses a caller's body at its first fault | 420 | S1-S5 |
|  | A refused caller's body leaves the index, the files and the remote as they were | 204 | S0 |
| [51] A commit the commit agent refused holds the delivery checker (1967) | A commit the commit agent refused blocks the delivery checker | 372 | S0, S9 |
|  | A refused commit first turns off the auto-merge of a judged pull request | 443 | S1-S2, S8, S10 |
|  | The pull requests judged for a refused commit come in a fixed order | 372 | S11-S12, S14 |
|  | A pull request that is not open or not read gives no auto-merge step | 250 | S3, S13 |
|  | A held refused commit makes the checker read a pr-mode pull request's auto-merge | 433 | S4-S5, S7 |
|  | The heads the delivery checker judges for a refused commit | 154 | S6, S15 |
|  | A refusal marker is a file named by the commit's full sha | 154 | S16-S19 |

### `change-stages` (4 split, 14 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [9] A plan stage is stale after a plan file changes, until the work starts (893) | A plan stage is stale when a file of a stage it follows is newer | 288 | S0-S1, S4-S5 |
|  | Plan staleness stops once the work starts and after the merge | 180 | S2-S3, S9 |
|  | With a release tag the release note counts with the tasks for plan staleness | 375 | S6-S7 |
|  | Without a release tag the release note counts for nothing in plan staleness | 120 | S8 |
| [10] Attempt ceilings and no progress stop the run (790) | A stage that reaches its attempt ceiling ends the run | 162 | S0-S1 |
|  | The code review's ceiling grows by the rounds the owner authorized | 315 | S3-S6, S10 |
|  | Nothing else changes a stage's attempt ceiling | 148 | S7-S9 |
|  | A stage that comes back with nothing changed ends the run | 162 | S2 |
| [13] After a merge the walk resumes at the retro (638) | A merged pull request of a delivered change switches the checker to the walk after the merge | 407 | S1-S3 |
|  | The walk after the merge reads each stage from its header and offers the retro | 174 | S0 |
|  | A merged pull request of a change not delivered does not switch the walk | 113 | S4 |
| [30] The product-code gate follows the change's flow (629) | The product-code gate asks for a readiness exactly when the flow declares one | 311 | S0-S1, S4-S6 |
|  | A flow of another script without a readiness stage keeps product code open | 146 | S2 |
|  | An unreadable change flow leaves the product-code gate as it was | 201 | S3, S7 |

### `change-state` (1 split, 2 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [3] The roadmap run file's facts weigh on the state (501) | In a roadmap run the state follows the run file's ends, work, lines and claims | 296 | S2-S7 |
|  | A ready roadmap change with no claim is running with the reason ready | 228 | S0-S1, S8-S9 |

### `commit-attribution` (1 split, 3 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [5] A refusal after the commit leaves a marker the loop reads (622) | A refusal after the commit writes a marker in the git common directory | 359 | S0-S2 |
|  | A marker the common directory cannot hold goes to the working tree | 267 | S4-S5 |
|  | A call that runs no confirmation writes no marker | 75 | S3 |

### `compozy-driver` (1 split, 4 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [22] A grill answer closes the requirements stage only when asked (701) | The grill's record step closes the requirements header only with the close flag | 277 | S0-S2 |
|  | A requirements header the grill's record step cannot close fails the step | 146 | S3 |
|  | A grill answer that cannot be recorded leaves the requirements as they were | 274 | S4-S5 |
|  | The close flag belongs to the grill alone | 68 | S6 |

### `coordination-locks` (5 split, 14 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [0] A run is known from the session's own record (731) | A change run is known from the typed command and the loop's line | 238 | S0-S2, S12 |
|  | A started session's task counts as a command typed in it | 221 | S6-S11 |
|  | A change run's last recorded action is an end only when the end names its change | 281 | S3-S5, S13-S17 |
| [6] A roadmap run is known from the session's own record (1227) | A roadmap run is known from the typed roadmap command and the loop's line | 381 | S0, S2-S3, S14-S16 |
|  | The first message of the run's scheduled task counts as a typed tick | 282 | S4-S5, S7, S12 |
|  | A tick's tag and project are the run's own | 357 | S8-S11 |
|  | A first message of text blocks is read for the tag as their joined text | 132 | S6 |
|  | A typed status command neither starts nor ends a run | 120 | S1, S13 |
| [7] The roadmap coordinator does not end its turn while work is ready (588) | The roadmap coordinator does not stop while a run's work is ready | 447 | S0-S11 |
|  | A conducted roadmap run's stop is judged by its sessions' rules | 216 | one new scenario (D-4) |
| [8] In a roadmap run a hand-off names its change (715) | In a typed roadmap run a hand-off names an open change and goes to its script's roles | 336 | S0-S6, S8-S9 |
|  | In a conducted roadmap run only a claiming session hands work, for its claimed change | 378 | S7, S10-S14 |
| [19] A conducted run's sessions stop as its ticks need (681) | The typed session of a conducted run may stop | 315 | S0, S5 |
|  | A tick's session does not stop while its claim's drive has no wait | 443 | S1-S4, S6-S7 |

### `delivery-train` (5 split, 21 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [0] The train is switched on by one setting (553) | The train is switched on by one setting on a trunk model | 278 | S0-S2 |
|  | A quoted train setting is read as YAML reads it | 301 | S3 |
| [16] The train's pull request merges with a merge commit (1368) | The departure pushes the train branch and opens its pull request | 95 | S0-S1 |
|  | In trunk-auto devkit enables auto-merge on the train's pull request | 294 | S2, S10-S13 |
|  | A train's pull request GitHub reports clean is merged directly at that head | 251 | S3, S9 |
|  | The direct merge's body records that the merge was direct and why | 405 | S4, S6 |
|  | Nothing reaches the train branch between the clean read and the direct merge | 171 | S5 |
|  | devkit merges directly only a train's own pull request | 111 | S8 |
|  | A train's pull request in any other status keeps the auto-merge path | 193 | S7, S16 |
|  | In trunk the train's run waits for the owner's merge | 67 | S14-S15 |
| [32] A failing row is set aside once the branch merged its base (638) | A failing row is set aside once the branch merged its base since the run | 376 | S0-S1 |
|  | A failing row is set aside when the branch changed only openspec files since the run | 235 | S3-S5 |
|  | A train head row whose recorded commits cannot be read is acted on as written | 86 | S2 |
| [37] The lists of names the record holds are bounded (905) | Each list of names the record holds is bounded | 383 | S0-S1 |
|  | The lists of names of one record share one budget | 451 | S3-S4 |
|  | Every owner keeps its failure section and its row whatever the budget | 109 | S2 |
| [52] A join that numbers an ADR states the number in the record's header (909) | A join that numbers an ADR rewrites the header's Number item | 400 | S0-S1, S5 |
|  | The train's number given to a join wins over the branch | 169 | S2-S4, S7 |
|  | A train number that is not digits or not given to a join is refused | 185 | S6, S8 |
|  | A join leaves every record and header form it does not number as they are | 125 | S9-S10 |
|  | The release step does not write the join's number line | 117 | S11 |

### `devkit-panel` (1 split, 2 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [18] The roadmap panel ends with who owes the next action (535) | The roadmap panel draws who owes the next action before its help link | 243 | S0 |
|  | The who-owes line counts the owner's waits and the agents' work | 334 | S1-S4 |

### `project-definition` (1 split, 2 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [0] The project command opens a slice (580) | The project command opens a slice in a worktree of its own | 342 | S0, S8-S13 |
|  | The project command claims the slice on the remote before it replies | 261 | S1-S7 |

### `project-setup` (2 split, 5 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [4] The changes under way are listed before the schemas are replaced (534) | The setup lists the changes under way and asks once before it replaces the schemas | 251 | S0 |
|  | A slice under way is listed as continuing on the new project script | 147 | S2 |
|  | A change under way on another schema is listed as untouched by the upgrade | 163 | S1 |
| [10] The setup asks for the project's test commands (555) | The setup proposes the test commands and writes only the confirmed values | 369 | S0-S1 |
|  | A starting configuration from the template shows the test keys as an example | 203 | S2 |

### `reviews-check` (1 split, 2 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [17] The train's own commits change only releases, the roadmap and its record (578) | The train's own commits change only releases, the roadmap and its record, or number an ADR | 362 | S0-S1, S7 |
|  | The numbering of an ADR a train commit may hold | 304 | S2-S6 |

### `roadmap-conductor` (1 split, 2 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [31] The tick's session that holds the train's claim opens the train's pull request (609) | The session holding the train's claim opens the train's pull request | 256 | S0-S1 |
|  | A session without the train's claim is refused the train's pull request | 394 | S2 |

### `roadmap-coordination` (3 split, 9 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [5] Stopping a run lets each stage end (501) | Stopping a run orders nothing new and records its end once none is in flight | 447 | S0 |
|  | The roadmap command goes on from where a stop left each change | 127 | S1 |
| [28] The roadmap's decisions are judged from a freshly fetched base (684) | The roadmap's delivery decisions are judged from a freshly fetched base | 261 | S0-S1 |
|  | The helper's next judges whether its change is open or done from the fetched base | 260 | S3-S5 |
|  | A failed fetch of the base does not stop a roadmap decision | 73 | S6-S7 |
|  | The roadmap's readers never fetch the base | 123 | S2, S8 |
| [49] The JSON board lists the unfinished changes no roadmap lists (723) | The JSON board's outside array lists the unfinished changes no roadmap lists | 327 | S1-S4, S7 |
|  | An outside row of this clone carries the state command's entry | 122 | S0 |
|  | An outside row open on another machine takes its state from that machine's probe | 357 | S5-S6 |

### `verdict-files` (2 split, 4 new requirements)

| Old [index] (chars) | New requirement | Chars | Scenarios |
|---|---|---|---|
| [1] A commit of test files leaves the reviews it does not concern current (545) | A test-only commit leaves current the reviews that do not read tests | 324 | S0-S2, S6-S9 |
|  | A product commit or product work not committed makes every verdict stale | 236 | S3-S5 |
| [2] A rejected verdict goes stale after any commit outside the change's review record (551) | A verdict neither approved nor declined goes stale after a commit outside the review record | 368 | S0-S6, S9, S14-S17 |
|  | Uncommitted files and merges count for such a verdict with no own-files exemption | 249 | S7-S8, S10-S13 |

