<!-- devkit-stage tasks result=passed attempt=1 commit=152509db24219de229a45babdf64675e1c83f0c0 -->
# Tasks

Change: `train-citation-scan-added-lines` · Date: 2026-12-11 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, `specs/change-delivery/spec.md`, `release.md`). Script: `devkit-lite` (no
`design.md`: the how is below, H-1 to H-6; the tests that pin the scan are listed in `proposal.md`). Plan base:
`152509db` on `main`.

After the plan approval, the plan files (`proposal.md`, the spec delta, `release.md` and this `tasks.md`) are not
edited but for ticks: each task's box is ticked in this `tasks.md` when the task is done, the loop reads the ticks
here, and a tick does not make the approval stale, while any other edit of a plan file does.

Work only in the change's own worktree, on branch `train-citation-scan-added-lines`. The only files edited outside
`openspec/changes/train-citation-scan-added-lines/` are `plugins/openspec/hooks/deliver-check.mjs`,
`docs/openspec-flow.md` and the four test files of H-2. No canonical spec, no ADR and no doc holding an
illustrative citation is edited; `scripts/test-map.json`, `scripts/git-fake.mjs` and `release-merge.mjs` are not
edited. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries
the release. A task marked `Conductor:` is the conducting session's; the implementer gets only the unmarked ones,
writes no proof, runs no test file and commits nothing; every check of an unmarked task reads the working tree
(`git status --short`, `git diff origin/main`). Before changing a test, name its invariant, the layer that owns it
and the suite it lives in: no existing test changes here; each new test carries that header comment, as its
neighbours do.

## Test table

One row per variant of each acceptance criterion. N4-a to R-a are the new tests of H-2; E1 to E20 are the existing
tests of `proposal.md`.

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | the delivery checker does not block (no train) | N4-a, red on the base (1.5), green after 1.6 (1.9, 1.10, gate 1.15) |
| AC-1 | no unlanded citation (`citations.unlanded` is empty) | N4-a: one test asserts both variants, the step that is not `blocked` and the empty `unlanded` list |
| AC-1 | the step (`release-merge.mjs --assign`) does not refuse | A-a, red on the base |
| AC-1 | the join (`release-merge.mjs --merge`) does not refuse | J-a, red on the base |
| AC-2 | the delivery checker blocks, with `ADR [other] is cited but has not landed on main`, a line added to a file the base holds | N4-b (green on the base: a guard of today) |
| AC-2 | the same for a file the branch adds | E1 (checker), E7 and E8 (step), unchanged |
| AC-2 | the join refuses a line added to a file the base holds | J-b (guard of today) |
| AC-2 | the join refuses a file the head adds | E3, unchanged |
| AC-2 | an added line whose own text starts with `++` is read | N4-d (guard of today); mutation M2 turns it red |
| AC-3 | a citation only on a removed line is not read | N4-c (guard of today); mutation M1 turns it red |
| AC-4 | the citation still standing reads whole files | R-a (guard of today) |
| AC-4 | the rewrite reads whole files: the change's own record in a file the branch never changed | A-w (guard of today) |
| AC-4 | the rewrite of a landed slug the base cites on a line the branch did not write | A-l (guard of today) |
| AC-4 | the numbers given back read whole files | `release-merge.test.mjs:1277` (the give-back of a citation the base brought), unchanged; task 1.13 shows `release-merge.mjs` unchanged |
| AC-4 | the existing scanner tests stay green (the four files) | run 1.9 (fake git), run 1.10 (real git), gate 1.15 |
| AC-5 | the requirement names the added lines, keeps the four scenarios word for word, adds one | `specs/change-delivery/spec.md`; gate 1.17; task 1.14 (the body is 500 characters or fewer) |

| AC | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.5, 1.6, 1.9, 1.10, 1.11, 1.15 |
| AC-2 | 1.1, 1.2, 1.6, 1.9, 1.11, 1.15 |
| AC-3 | 1.1, 1.6, 1.9, 1.11 |
| AC-4 | 1.3, 1.4, 1.9, 1.10, 1.13, 1.15 |
| AC-5 | 1.14, 1.17 |

## The how

- H-1 The code (`plugins/openspec/hooks/deliver-check.mjs`, `citationsOf` at line 2936 and its comment at lines
  2933 to 2935). The name list stays as it is (`diff --name-only -z --no-renames <mergeBase> <head>`, filtered by
  `holdsCitations(p)`). A local `diff(args)` runs `spawnGit(['-C', root, '-c', 'color.diff=false', 'diff', ...args],
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })` and gives its `stdout`. For each listed path: a path whose
  `diff(['--numstat', '--no-renames', mergeBase, head, '--', path])` matches `/^-\t-\t/m` is binary and skipped, in a
  `.filter((path) => !/^-\t-\t/m.test(diff(['--numstat', '--no-renames', mergeBase, head, '--', path])))` call; any
  other path gives `addedLinesOf(diff(['-U0', '--no-renames', mergeBase, head, '--', path])).join('\n')`, and a text
  that holds a NUL byte is dropped. The texts read are those, then `noteText`, unchanged; the match, `own`,
  `landed` and the return value are unchanged. A new unexported helper `addedLinesOf(patch)`, between `stepRecord` and the
  comment above `citationsOf`, walks `patch.split('\n')` with a boolean `inHunk`: a line starting `diff --git ` sets it false, a
  line starting `@@` sets it true, and a line for which `inHunk && line.startsWith('+')` holds is kept without its
  first character. So the `--- a/` and `+++ b/` header lines (before the first `@@` of each file), the removed
  lines and the `\ No newline at end of file` lines are not read, and an added line whose text starts with `++`
  is (the requirement's "`+` but not `+++`", resolved at the hunk header so such a line is not lost). The comment
  above `citationsOf` says the added lines of each changed file that holds citations; no comment or string added
  to the file holds `ADR [` followed by a letter or digit (the comment writes `ADR [<x>]`, as today). `-U0` and
  not `--unified=0`: the fake git (`scripts/git-fake.mjs`) holds `-U<n>` and refuses any other form (ADR 0041
  decision 3); `--numstat`, `--no-renames`, pathspecs after `--` and a global `-c` are in its table too, as the
  precedent `contentTouched` (lines 536 to 538) uses them. Declared limits, shared with that precedent: a
  `diff.external` or textconv setting of the repository is honoured by `git diff`; a NUL byte beyond git's first
  8000 bytes leaves the file text, so its added lines are read unless they hold the NUL.
- H-2 The new tests, ten, in four existing files (no new test file, so `scripts/test-map.json` is not edited).
  Each takes a header comment naming its invariant, its layer and its suite, as its neighbours do. The slug
  `feat` is foreign wherever a test reads it as an example: `noteShip`, `notedRepo` take `adr: false`, and the
  join's changes are `alpha` and `beta`.
  - `deliver-check-own-files.test.mjs`, appended after the N4 section (line 525), fake git, layer
    `collectState`/`nextStep`:
    - N4-a `train-citation-scan-added-lines AC-1 row N4: a citation the base already holds in a file the branch edits does not block the delivery`:
      `noteShip({ adr: false, files: { ...releaseLayout(), 'docs/spec.md': 'Example: ADR [feat].\n' } })`, the
      branch writes `docs/spec.md` as `'Example: ADR [feat].\nA new line.\n'`, commits, `tickAll`; `relNext(t).step`
      is not `blocked`, its reason does not match `/has not landed/`, and
      `collectState(t.root, 'feat', { env: t.env }).release.state.citations.unlanded` deep-equals `[]`.
    - N4-b `train-citation-scan-added-lines AC-2 row N4: a line the branch adds to a file the base holds, citing an ADR the base has not numbered, blocks the delivery`:
      base `docs/spec.md` `'Keep.\n'`, branch `'Keep.\nThis amends ADR [other].\n'`; step `blocked`, reason
      matches `/^ADR \[other\] is cited but has not landed on main/`. Green on the base.
    - N4-c `train-citation-scan-added-lines AC-3 row N4: a citation only on a line the branch removes is not read`:
      base `'Keep.\nThis amends ADR [other].\n'`, branch `'Keep.\n'`; step not `blocked`, `unlanded` `[]`. Green on
      the base (the head's whole text lacks the line too); M1 turns it red.
    - N4-d `train-citation-scan-added-lines AC-2 row N4: an added line whose text starts with ++ is read`:
      base `'Keep.\n'`, branch `'Keep.\n++ amends ADR [third]\n'`; step `blocked`, reason matches
      `/^ADR \[third\] is cited but has not landed on main/`. Green on the base; M2 turns it red.
  - `delivery-train-boarding.test.mjs`, after the test at line 647, real git (`realGit(t)`), layer the join
    (`release-merge.mjs --merge`, label `the train`):
    - J-a `train-citation-scan-added-lines AC-1 join: a citation the base already holds in a file the head edits does not refuse the join`:
      `notedJoinRepo({ beta: { 'openspec/changes/beta/release.md': noteOf('beta'), 'docs/spec.md': 'Example: ADR [feat].\nA new line.\n' } }, { initial: { 'docs/spec.md': 'Example: ADR [feat].\n' } })`;
      `run(root, '--merge', heads.beta, '--json')` exits 0 and `docs/spec.md` reads as beta wrote it.
    - J-b `train-citation-scan-added-lines AC-2 join: a line the head adds to a file the base holds, citing an ADR the base has not numbered, refuses the join`:
      `initial` `docs/spec.md` `'Keep.\n'`, beta writes `'Keep.\nAmends ADR [other].\n'`; exit 2, `out.error`
      matches `/^ADR \[other\] is cited but has not landed on the train; it lands with its own change/`, HEAD is the
      train's tip and the status is clean. Green on the base.
  - `release-merge.test.mjs`, after the test at line 1062, layer the step (`--assign`, `assign(root)`):
    - A-a `train-citation-scan-added-lines AC-1 assign: a citation the base already holds in a file the branch edits does not refuse the step`:
      `notedRepo({ adr: false, main: { 'docs/spec.md': 'Example: ADR [feat].\n' }, files: { 'docs/spec.md': 'Example: ADR [feat].\nA new line.\n' } })`;
      exit 0 and `docs/spec.md` reads as the branch wrote it.
    - A-w `train-citation-scan-added-lines AC-4 assign: the change's own ADR is numbered in a file the branch never changed`:
      `notedRepo({ main: { 'docs/spec.md': 'Example: ADR [feat].\n' } })` (the change numbers its own `feat`);
      exit 0, `docs/spec.md` reads `'Example: ADR 0002.\n'` and `r.out.citations` includes `docs/spec.md`. Green
      on the base.
    - A-l `train-citation-scan-added-lines AC-4 assign: a landed citation on a line the base holds takes the base's number through the merge`:
      `notedRepo({ adr: false, main: { 'docs/spec.md': 'Example: ADR [other].\nb\nc\nd\nend\n' }, files: { 'docs/spec.md': 'Example: ADR [other].\nb\nc\nd\nend\nA new line.\n' } })`,
      then `mainReleases(root, 'feat', { 'docs/spec.md': 'Example: ADR 0002.\nb\nc\nd\nend\n' })` (the landing
      numbers `other` 0002 and rewrites the base's line, as a join does; the lines between keep the merge free of
      an adjacent-edit conflict); exit 0 and `docs/spec.md` reads `'Example: ADR 0002.\nb\nc\nd\nend\nA new line.\n'`.
      Green on the base.
  - `release-note.test.mjs`, after the test at line 266, fake git, layer `releaseState` (`citedAt` through
    `adrValue`):
    - R-a `train-citation-scan-added-lines AC-4 state: a citation still standing on a line the base holds keeps the numbered ADR hand`:
      `noteRepo({ files: { ...releaseLayout(), 'docs/spec.md': 'Example: ADR [feat].\n' } })`, `stepCommit(root)`;
      `[stateOf(root).kind, stateOf(root).paths]` deep-equals `['hand', ['docs/adr/feat.md']]`. Green on the base.
- H-3 Gate selection, by the rules of `scripts/test-suite.mjs` (`selectTests`; no dry-run flag) on the map at the
  plan base: the own files are `plugins/openspec/hooks/deliver-check.mjs` (S4: the 65 files of its `files` key;
  the gate is the full tier, so its `direct` entry of 16 files is not read), `docs/openspec-flow.md` (S4: five
  files, one of them beyond the 65, `plugins/core/skills/review-change/scripts/review-round.test.mjs`), the four
  test files of H-2 (S1, each among the 65; S8: the six scanners, two of them beyond the 65,
  `test-map-documents.test.mjs` and `test-tmp.test.mjs`) and the change's own folder (S5: none). The gate selects
  68 files, among them the four of H-2 and `delivery-train-after-citations.test.mjs` (E20). The map needs no edit:
  no test file is added or moved.
- H-4 Runs. Every suite run waits for the machine slot (the conductor sends `SLOT?`), runs as a background command
  of the tool, never with a shell `&`, with `TMPDIR=/var/tmp/ds` before the command and `--concurrency=3` after
  `scripts/test-suite.mjs`; the `evidence.md` row keeps the command as the task writes it and names the prefix and
  the flag in its result column. Test files run through `node scripts/test-suite.mjs <file>...`, never a bare
  `node --test`. THE FOUR is `plugins/openspec/hooks/deliver-check-own-files.test.mjs
  plugins/openspec/hooks/delivery-train-boarding.test.mjs plugins/openspec/hooks/release-merge.test.mjs
  plugins/openspec/hooks/release-note.test.mjs`. Each run's output is saved under
  `openspec/changes/train-citation-scan-added-lines/proof/` as the extracted lines only: first line
  `# <command> at <git rev-parse HEAD>`, then `# load <the three load averages of uptime>`, the failing test names
  (for a red run), the `selected` lines, the `suite:` line, last line `# exit <code>`; never the raw log, home paths
  written `$HOME`, no host name.
- H-5 Mutations (a floor; each on a scratch edit of `deliver-check.mjs`, its `sha256sum` recorded before and checked
  equal after the restore). M1, in `addedLinesOf`: `inHunk && line.startsWith('+')` becomes
  `inHunk && /^[+-]/.test(line)`; expected red: N4-c. M2, in `addedLinesOf`: the same text becomes
  `line.startsWith('+') && !line.startsWith('+++')`; expected red: N4-d. M3, in `citationsOf`:
  `addedLinesOf(diff(['-U0', '--no-renames', mergeBase, head, '--', path])).join('\n')` becomes
  `reader.file(head, path) ?? ''`; expected red: N4-a, J-a and A-a. M4, in `citationsOf`: the numstat `.filter(...)`
  call of H-1 is removed; expected red on the fake git: `release-note AC-5 rewrite: a binary file that holds the
  citation bytes is skipped` and `release-note AC-7 citation: a citation in a changed source file is refused while
  unlanded and rewritten once landed` (the fake refuses a patch of a binary file).
- H-6 Risks. The fake's patch and real git's differ (MEDIUM × MEDIUM): run 1.10 runs THE FOUR on real git. The old
  scanner joins this change's own pull request (LOW × HIGH: a refusal at the join): tasks 1.8 and 1.14 grep every
  own file that holds citations, `release.md` included. A sibling lands near `citationsOf` (LOW × MEDIUM): the
  merge of task 1.14 comes right before the evidence gate, and a moved line is re-read before the gate. Two git
  calls per changed file instead of one read (LOW × LOW): the gate's `suite:` line shows the time. Estimate: 3 h
  likely (2 optimistic, 5 pessimistic) for the implementer's tasks; the conductor's runs as measured.

## 1. The added-line scan

- [x] 1.1 Add N4-a, N4-b, N4-c and N4-d of H-2 to `plugins/openspec/hooks/deliver-check-own-files.test.mjs`, after line 525, each with its header comment; N4-b, N4-c and N4-d are green on the base (guards of today), N4-a is the red one. Check: `node --check plugins/openspec/hooks/deliver-check-own-files.test.mjs` exits 0 and the deleted column of `git diff --numstat origin/main -- plugins/openspec/hooks/deliver-check-own-files.test.mjs` is `0` (AC-1, AC-2, AC-3).
- [x] 1.2 Add J-a and J-b of H-2 to `plugins/openspec/hooks/delivery-train-boarding.test.mjs`, after the test at line 647; J-b is green on the base, J-a is red. Check: `node --check` on the file exits 0 and the deleted column of its `git diff --numstat origin/main` is `0` (AC-1, AC-2).
- [x] 1.3 Add A-a, A-w and A-l of H-2 to `plugins/openspec/hooks/release-merge.test.mjs`, after the test at line 1062; A-w and A-l are green on the base, A-a is red. Check: `node --check` on the file exits 0 and the deleted column of its `git diff --numstat origin/main` is `0` (AC-1, AC-4).
- [x] 1.4 Add R-a of H-2 to `plugins/openspec/hooks/release-note.test.mjs`, after the test at line 266; green on the base. Check: `node --check` on the file exits 0 and the deleted column of its `git diff --numstat origin/main` is `0` (AC-4).
- [x] 1.5 Conductor: the red run, `node scripts/test-suite.mjs` THE FOUR (H-4) with the tests of 1.1 to 1.4 and the base's `deliver-check.mjs`: exactly three tests fail, N4-a, J-a and A-a by their names in H-2, and every other test of THE FOUR passes; saved as `proof/red-new-tests.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the failing names (AC-1).
- [x] 1.6 Edit `citationsOf` in `plugins/openspec/hooks/deliver-check.mjs`, add `addedLinesOf` and reword the comment above `citationsOf`, as H-1 states; nothing else in the file. Check: `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0, and every hunk header of `git diff -U0 origin/main -- plugins/openspec/hooks/deliver-check.mjs` names an old-side range within lines 2932 to 2943 of the plan base (the blank line after `stepRecord` to the end of `citationsOf`) (AC-1, AC-2, AC-3).
- [x] 1.7 In `docs/openspec-flow.md` line 299, replace `Citations are read in the same files, binary files skipped, and in the note's changelog title and body: a test file or a fixture` with `Citations are read in the same files, binary files skipped, and in the note's changelog title and body; the citations of the change itself, which the step refuses while their ADR has not landed, are read only on the lines its branch adds to those files since the merge base, so an illustrative citation the base already holds in a file the branch edits is none of the change's, while the check of a citation still standing, the rewrite and the give-back read the whole files. A test file or a fixture`. No test pins the sentence (`grep -rn "Citations are read" plugins/ scripts/` finds none). Check: `git diff --numstat origin/main -- docs/openspec-flow.md` prints `1	1` (AC-4).
- [x] 1.8 Conductor: before the first commit of `deliver-check.mjs` or `docs/openspec-flow.md`, `git grep -nE 'ADR \[[A-Za-z0-9]' -- plugins/openspec/hooks/deliver-check.mjs docs/openspec-flow.md openspec/changes/train-citation-scan-added-lines/release.md` prints nothing (the old scanner's pattern over the own files that hold citations and the note it reads; the test files are not among them); saved as `proof/own-grep.txt`.
- [x] 1.9 Conductor: the green run, `node scripts/test-suite.mjs` THE FOUR (H-4): 0 fail, the ten tests of H-2 and E1 to E19 among the passing; saved as `proof/green-four-files.txt` (AC-1, AC-2, AC-3, AC-4).
- [x] 1.10 Conductor: the same run on real git, `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` THE FOUR: 0 fail; saved as `proof/green-four-files-real.txt` (AC-1, AC-4).
- [x] 1.11 Conductor: the mutations M1 to M4 of H-5, each run with `node scripts/test-suite.mjs --test-name-pattern=<the expected red tests' names> <their files>`: each turns red exactly the tests H-5 names; after each restore the `sha256sum` equals the recorded one; the runs and the sums saved as `proof/mutation.txt` (AC-1, AC-2, AC-3).
- [x] 1.12 Conductor: the lines the scan stops reading for a branch that edits their file (docs/conventions.md, the rule on a narrowed detection): `git grep -nE 'ADR \[[A-Za-z0-9][A-Za-z0-9._-]*\]' 152509db -- . ':(exclude)openspec/changes' ':(exclude,glob)**/*.test.*' ':(exclude,glob)**/*-fixtures.*' ':(exclude,glob)**/test/**' ':(exclude,glob)**/tests/**'`, the hits whose slug has no `docs/adr/<NNNN>-<slug>.md` at that commit, counted per file; none is newly read (added lines are lines of the head's text); saved as `proof/base-examples.txt`.
- [x] 1.13 Conductor: no other reader changed: `git diff --name-status origin/main` lists only `plugins/openspec/hooks/deliver-check.mjs`, `docs/openspec-flow.md`, the four test files of H-2 (all M) and files under `openspec/changes/train-citation-scan-added-lines/`, and `git diff origin/main -- plugins/openspec/hooks/release-merge.mjs scripts/test-map.json scripts/git-fake.mjs` prints nothing; saved as `proof/diff-check.txt` (AC-4).
- [x] 1.14 Conductor: right before the evidence gate, `git fetch origin main` and merge `origin/main`; after the merge, the grep of 1.8 prints nothing (appended to `proof/own-grep.txt`), the delta's requirement body is 500 characters or fewer (`python3 -c "t=open('openspec/changes/train-citation-scan-added-lines/specs/change-delivery/spec.md').read(); b=t.split('### Requirement: ')[1].split('#### Scenario:')[0].split('\n',1)[1].strip(); print(len(b))"` prints 498), and the canonical requirement's four scenarios still read as the delta copies them (a sibling that changed them is a plan revision) (AC-5).
- [ ] 1.15 Gate: `node scripts/test-suite.mjs --own-files` green under H-4, the evidence gate, after the merge of 1.14: the 68 files of H-3 selected unless the merge moved the map; saved as `proof/gate-own-files.txt`; its own `pass` row in `evidence.md` with its `selected` lines and its `suite:` line (AC-1, AC-2, AC-4).
- [ ] 1.16 Gate: `python3 scripts/check.py` green; its own `pass` row in `evidence.md`.
- [ ] 1.17 Gate: `npx --no-install openspec validate train-citation-scan-added-lines --type change --strict` green; its own `pass` row in `evidence.md` (AC-5).

## Workflow follow-up

- Archive the change after the review bench approves it and the train merges it; the archive writes the delta into
  `openspec/specs/change-delivery/spec.md`, whose new lines hold no citation token.
