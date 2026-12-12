<!-- devkit-stage tasks result=passed attempt=1 commit=321c15036e185c0b1fd4eab4988e548c85d902f0 -->
# Tasks

Change: `rewrite-citations-wrapped-adr` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, `specs/change-delivery/spec.md`, `release.md`). Script: `devkit-lite` (no
`design.md`: the how is below, H-1 to H-6). Plan base: `321c1503` on `main`.

After the plan approval, the plan files (`proposal.md`, the spec delta, `release.md` and this `tasks.md`) are not
edited but for ticks: each task's box is ticked in this `tasks.md` when the task is done, the loop reads the ticks
here, and a tick does not make the approval stale, while any other edit of a plan file does.

Work only in the change's own worktree, on branch `rewrite-citations-wrapped-adr`. The only files edited outside
`openspec/changes/rewrite-citations-wrapped-adr/` are `plugins/openspec/hooks/deliver-check.mjs`,
`plugins/openspec/hooks/release-merge.mjs`, `plugins/openspec/hooks/release-note.test.mjs` and
`plugins/openspec/hooks/delivery-train-after-citations.test.mjs`. No canonical spec, ADR, doc,
`scripts/test-map.json` or `scripts/git-fake.mjs` is edited. No task bumps a version, edits a `CHANGELOG.md` line
or a CI pin, or writes an ADR: `release.md` carries the release. A task marked `Conductor:` is the conducting
session's; the implementer gets only the unmarked ones, writes no proof, runs no test file and commits nothing;
every check of an unmarked task reads the working tree (`git status --short`, `git diff origin/main`).

## Test table

One row per variant of each acceptance criterion. T1 to T14 and P are the tests of H-2; "red" means red on the
base after task 1.1 (run 1.5), green after the code tasks (run 1.8, gate 1.14).

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | plain newline | T1, red: one test asserts each of the seven forms of this column and the one-line control |
| AC-1 | newline with indentation | T1 (asserts it) |
| AC-1 | `\r\n` | T1 (asserts it) |
| AC-1 | prefix `//` | T1 (asserts it) |
| AC-1 | prefix `#` | T1 (asserts it) |
| AC-1 | prefix `*` | T1 (asserts it) |
| AC-1 | prefix `>` | T1 (asserts it) |
| AC-1 | a blank line leaves the text unchanged (empty, spaces only, `\r\n`) | T2, green on the base for these lines; mutation M1 turns it red |
| AC-1 | the left boundary, negative: a letter or a digit before `ADR`, one line and wrapped, stays as written | T14, red on the base by its one-line lines; mutation M2 turns it red |
| AC-1 | the left boundary, positive: `ADR` at the start of the text or after another character is numbered | T14 (asserts it) |
| AC-2 | outside `openspec/changes/`, a file whose only citation is wrapped | T5, red; M7 turns it red |
| AC-2 | the change's own folder, a file whose only citation is wrapped | T5 (asserts it: `design.md`) |
| AC-2 | the own folder's `- ADR:` line stays as written beside a wrapped citation | T5 (asserts it: `decisions.md`); M4 turns it red |
| AC-3 | stales no evidence (the release-edit predicate) | T6, red |
| AC-3 | stales no plan approval (the plan digest of the own folder) | T7 (asserts it, both cases) |
| AC-3 | passes the train's join check, outside and inside the boarded folder, beside a landed record | T12, red; T13 guards a wrong number and a changed word; M5 turns T12 red |
| AC-3 | given back with its break kept: the mask | T3, red |
| AC-3 | given back with its break kept: span by span | T4, red |
| AC-3 | given back with its break kept: a later run after the base took the number, with a merge and with no merge | T7, two cases, red |
| AC-4 | a wrapped foreign citation the base numbered is numbered | T8, red; M7 turns it red |
| AC-4 | a wrapped citation not landed is refused: in a file the branch adds | T9, red |
| AC-4 | a wrapped citation not landed is refused: on two lines the branch adds to a file the base holds (the sibling's added lines) | T9 (asserts it) |
| AC-4 | no citation across two hunks or a blank line of added lines | T10, green on the base; M3 and M1 turn it red |
| AC-5 | a numbered head that still holds a wrapped citation reads as still cited (`hand`, naming the record) | T11, red; M6 turns it red |

| AC | Tasks |
|---|---|
| AC-1 | 1.2, 1.5, 1.6, 1.8, 1.10 |
| AC-2 | 1.2, 1.5, 1.7, 1.8, 1.10, 1.14 |
| AC-3 | 1.2, 1.3, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 1.14 |
| AC-4 | 1.1, 1.2, 1.5, 1.6, 1.8, 1.9, 1.10, 1.14 |
| AC-5 | 1.2, 1.5, 1.6, 1.8, 1.10, 1.14 |

## The how

- H-1 The code, after the merge of task 1.1 (line numbers are the plan base's; the sibling moves `citationsOf`).
  - `deliver-check.mjs`, beside `adrNumberRe` (line 2582): a new unexported constant
    `ADR_WORD = '(?<![A-Za-z0-9])ADR( |[ \\t]*\\r?\\n[ \\t]*(?:(?://|#|\\*|>)[ \\t]*)?)'` (JS string source), with a
    comment naming its two parts and its readers. `adrNumberRe(number)` becomes
    `new RegExp(`${ADR_WORD}${esc(number)}(?![0-9])`, 'g')`, group 1 the separator. A new exported
    `adrCitationRe(slug = null)` returns `new RegExp(`${ADR_WORD}\\[(${slug === null ? '[A-Za-z0-9][A-Za-z0-9._-]*' : esc(slug)})\\]`, 'g')`,
    group 1 the separator, group 2 the slug. The literal `(?<![A-Za-z0-9])ADR` appears once in the hooks.
  - `rewriteCitations` (line 2597): `text.replace(adrCitationRe(slug), (_, sep) => `ADR${sep}${number}`)`, then
    the `adrFileRe` replace as today.
  - `maskNumbers` (line 2670): `out.replace(adrNumberRe(number), (_, sep) => `ADR${sep}[${slug}]`)`.
  - `sharedNumberMatch` (line 2800): the replace writes `ADR${sep}` before the placeholder, and the pattern part of a
    placeholder is the bracketed alternatives alone (`\\[(?:...)\\]`), so the separator is matched literally.
  - `citationLinesNumbered` (line 2735): a local `inContext(rs, prev, row)` rewrites `${prev}\n${row}` through
    `rs` and returns its last line (the row alone when `i` is 0); `byRecords` reads `inContext(records, was[i - 1], line)`,
    the landed filter reads `inContext([r], now[i - 1], now[i]) === now[i]`, and the last comparison
    `inContext(chosen, was[i - 1], byRecords)`. The rewrite keeps the `ADR` half on the line before as written, so
    a changed line is judged with the line before it and the line rule (no line added or removed, a changed
    `- ADR:` line refused in a boarded folder) is unchanged.
  - `citedAt` (line 2866): `git grep -I -l -z -F -e [<slug>] <rev> -- CITATION_PATHSPEC` through `spawnGit`
    (status other than 0: false), then each hit (`<rev>:<path>`, the prefix cut) read with `repoReader(root).file(rev, path)`
    and tested with `adrCitationRe(slug)`; true on the first match. Every flag is in the fake's grep table.
  - `addedLinesOf` (the sibling's, before `citationsOf`): a hunk header line pushes an empty line before the
    hunk's added lines, so two hunks never join into one citation (the blank line is no separator).
  - `citationsOf`: the match is `text.matchAll(adrCitationRe())`, the slug `m[2]`; the rest is the sibling's.
  - The comments above `rewriteCitations`, `maskNumbers`, `citedAt` and `citationsOf` name the wrapped form in
    words. No comment or string added to `deliver-check.mjs` or `release-merge.mjs` holds the one-line form with
    a slug, and no added line ends with the word `ADR` (task 1.12).
  - `release-merge.mjs`, `givenBackBySpan` (line 423): the number form's `back` is `(m) => `ADR${m[1]}[${slug}]``.
    `numberRelease`: the two pattern lists (lines 625 and 643) give `-e`, `[${slug}]` instead of the one-line form
    (the `${slug}.md` pattern stays); the own-folder loop (lines 647 to 658) keeps `const was = text.split('\n')`,
    rewrites the whole text for each own number, then maps the rewritten lines back to `was[i]` where
    `adrLine.test(was[i])`. The rewrite keeps the line count, so the indexes agree.
- H-2 The tests: 15 new ones (T1 to T14, T7 in two cases) and one changed literal, in two existing files (no new test file, so
  `scripts/test-map.json` is not edited). Each new test carries a header comment naming its invariant, its layer
  and its suite (the file), as its neighbours do. Names start `rewrite-citations-wrapped-adr AC-<n>`.
  - `release-note.test.mjs` (fake git but T7; suite: this file). P, the test ("no hook builds the ADR
    number pattern except adrNumberRe"): invariant, one builder of the ADR token pattern; layer, the hooks'
    source; its literal `(?<![A-Za-z0-9])ADR ` becomes `(?<![A-Za-z0-9])ADR(`, its expected list
    `['deliver-check.mjs']` unchanged. After the test `release-note AC-5 mask: adrNumberRe matches ADR <number> as a whole token, global, and escapes the number` (layer: the pure functions of `deliver-check.mjs`):
    - T1 `... AC-1 rewrite: a citation that wraps after ADR is numbered with its break, indentation and prefix kept`:
      for `feat`/`0002`, `see ADR` + each of `\n`, `\n   `, `\r\n`, `\n// `, `\n# `, `\n * `, `\n> ` + `[feat].`
      becomes `see ADR` + the same separator + `0002.`; the control `see ADR [feat].` becomes `see ADR 0002.`.
    - T2 `... AC-1 rewrite (anchors): a blank line, two spaces or two prefixes leave the text unchanged`:
      `ADR\n\n[feat]`, `ADR\n \t\n[feat]`, `ADR\r\n\r\n[feat]`, `ADR  [feat]`, `ADR\n// // [feat]` each unchanged.
    - T14 `... AC-1 rewrite (boundary): ADR glued to a letter or a digit is left as written, after anything else it is numbered`
      (invariant: `ADR` is a whole token on its left; layer: `rewriteCitations`; suite: this file): positive,
      `ADR [feat]` at the start of the text, `(ADR [feat])`, `see-ADR [feat]` and `(ADR\n[feat])` become the number form;
      negative, `xADR [feat]`, `7ADR [feat]`, `xADR\n[feat]` and `7ADR\n[feat]` each unchanged.
    - T3 `... AC-3 mask: a wrapped number masks back to the wrapped slug form, and another number or a blank line does not`:
      for each form of T1, `maskRelease` of the numbered text (`see ADR` + the separator + `0002.`) with the map
      of `feat` at `0002` equals the slug text (`see ADR` + the separator + `[feat].`), and of the text numbered
      `0003` it does not; `adrNumberRe('0002').test('ADR\n\n0002')` is false.
    - T4 `... AC-3 give-back: givenBackBySpan gives a wrapped number back with its break kept`:
      `R.givenBackBySpan({ recorded: 'Intro.\nSee ADR\n0002 here.\n', working: 'Intro, edited.\nSee ADR\n0002 here.\n', base: 'Intro.\n', path: 'docs/x.md', numbers: [{ number: '0002', slug: 'feat' }] })`
      equals `'Intro, edited.\nSee ADR\n[feat] here.\n'`.
  - `release-note.test.mjs`, appended at the end of the file (layer: the step `--assign` through `assignIn`, and
    `releaseState`):
    - T5 `... AC-2 step: a file whose only citation is wrapped is numbered, in docs and in the change's own folder, where the - ADR: line stays`:
      `noteRepo({ extra: { 'docs/z.md': 'Read the rule (ADR\n[feat]).\n', 'openspec/changes/feat/design.md': 'The rule is ADR\n  [feat].\n', 'openspec/changes/feat/decisions.md': '# Decisions\n\n- ADR: `docs/adr/feat.md`\n\nThe rule is ADR\n[feat].\n' } })`;
      exit 0; `docs/z.md` reads `'Read the rule (ADR\n0002).\n'`, `design.md` `'The rule is ADR\n  0002.\n'`,
      `decisions.md` keeps its `- ADR:` line and ends `'The rule is ADR\n0002.\n'`; `r.out.citations` includes
      `docs/z.md` and `openspec/changes/feat/design.md`.
    - T6 `... AC-3 state: the step's wrapped number is a release edit and the release reads assigned`: the repo of
      T5 with `docs/z.md` only; after `assignIn`, `docs/z.md` is numbered, `D.releaseOnlyEdit(root, oldHead, headOf(root), 'docs/z.md')`
      is true, `[stateOf(root).kind, stateOf(root).paths]` deep-equals `['assigned', []]`; a commit that then
      changes a word on the wrapped line makes `releaseOnlyEdit(root, oldHead, <that commit>, 'docs/z.md')` false.
    - T7 `... AC-3 renumber: a second assign after the base took the number gives the wrapped citations back and renumbers them, <with a merge | with no merge>`:
      two cases in a loop over `merging`, as the test looped over `merging` for the second assign, `realGit(t)`; `noteRepo({ extra: { 'docs/z.md': 'Read the rule (ADR\n[feat]).\n', 'openspec/changes/feat/design.md': 'The rule is ADR\n  [feat].\n' } })`,
      `assignIn`, `baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' })`, `mergeByHand(root)`
      when not merging, `assignIn` again: exit 0, `docs/z.md` `'Read the rule (ADR\n0003).\n'`, `design.md`
      `'The rule is ADR\n  0003.\n'`, and `D.planDigest(dir)` equals the digest before the first run.
    - T8 `... AC-4 citation: a wrapped citation of another change's ADR the base numbered is numbered too`:
      `noteRepo({ extra: { 'docs/y.md': 'Amends ADR\n[other].\n' } })`, `baseReleases` with `docs/adr/0002-other.md`;
      exit 0, `docs/y.md` `'Amends ADR\n0002.\n'`, `r.out.citations` includes `docs/y.md`.
    - T9 `... AC-4 citation: a wrapped citation of an ADR that has not landed is refused, in a file the branch adds and on two lines it adds`:
      root A `noteRepo({ extra: { 'docs/y.md': 'Amends ADR\n[other].\n' } })`; root B
      `noteRepo({ files: { ...releaseLayout(), 'docs/y.md': 'Keep.\n' }, extra: { 'docs/y.md': 'Keep.\nAmends ADR\n[other].\n' } })`;
      each exits 2, `out.error` matches `/^ADR \[other\] is cited but has not landed on main; it lands with its own change/`,
      the head is unchanged and `git status --porcelain` is empty.
    - T10 `... AC-4 citation (guard): halves on two hunks or across a blank line are no citation`: root C with
      base `docs/y.md` `'a\nb\nc\nd\ne\n'` and branch `'a\nsee ADR\nb\nc\nd\ne\n[other] here\n'`; root D with base
      `'Keep.\n'` and branch `'Keep.\nAmends ADR\n\n[other].\n'`; each exits 0 and `docs/y.md` is as the branch wrote it.
    - T11 `... AC-5 state: a numbered head that still holds a wrapped citation of the ADR is hand naming the record`:
      `noteRepo({ extra: { 'docs/z.md': 'See ADR\n[feat].\n' } })`, `stepCommit(root)`;
      `[stateOf(root).kind, stateOf(root).paths]` deep-equals `['hand', ['docs/adr/feat.md']]` (with no wrapped
      citation the same commit reads `assigned`, the existing test at line 194).
  - `delivery-train-after-citations.test.mjs`, after the test at line 206 (layer: `citationLinesNumbered`, pure;
    suite: this file), with `judged`, `withBeta`, `ALPHA`, `BETA` and `OWN_NOTES` of the file:
    - T12 `rewrite-citations-wrapped-adr AC-3 join check: the join's rewrite of a wrapped citation passes the line rule`:
      `judged('See ADR\n[alpha].\n', 'See ADR\n0001.\n')`, `judged('// see ADR\r\n// [alpha]\r\n', '// see ADR\r\n// 0001\r\n')`,
      the first pair at `OWN_NOTES`, and `withBeta('ADR [alpha] and ADR\n[beta].\n', 'ADR 0001 and ADR\n0012.\n')`, each true.
    - T13 `rewrite-citations-wrapped-adr AC-3 join check (guard): a wrapped citation with another number or a changed word is refused`:
      `judged('See ADR\n[alpha].\n', 'See ADR\n0002.\n')` and `judged('See ADR\n[alpha].\n', 'See ADR\n0001!\n')`, each false.
- H-3 Gate selection, by the rules of `scripts/test-suite.mjs` on the map at the plan base: the own files are
  `deliver-check.mjs` and `release-merge.mjs` (their map entries), the two test files (each selects itself) and
  the change's own folder (none). The count is the run's own `selected` lines; the plan states none. The map needs
  no edit: no test file is added or moved.
- H-4 Runs. Every run of `scripts/test-suite.mjs` waits until the coordinator gives the machine slot (the
  conductor asks first), and until no `/var/tmp/devkit-suite/whole-suite.lock` exists; it runs as a background
  command of the tool, never with a shell `&`, with `TMPDIR=/var/tmp/rcwa` before the command and
  `--concurrency=3` after `scripts/test-suite.mjs`. No run of `train-head.mjs`. An `evidence.md` row keeps the
  command as the task writes it and names the prefix and the flag in its result column. Test files run through
  `node scripts/test-suite.mjs <file>...`, never a bare `node --test`. THE TWO is
  `plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs`.
  Each run is saved under `openspec/changes/rewrite-citations-wrapped-adr/proof/` as the extracted lines only:
  `# <command> at <git rev-parse HEAD>`, `# load <uptime's three load averages>`, the failing test names (a red
  run), the `selected` lines, the `suite:` line, `# exit <code>`; never the raw log, no home path, no host name.
- H-5 Mutations (a floor; each a scratch edit, its file's `sha256sum` recorded before and checked equal after the
  restore). M1 the wrapped part of `ADR_WORD`, `[ \\t]*\\r?\\n[ \\t]*`, becomes `\\s+`: red T2, T3, T10. M2 the
  lookbehind `(?<![A-Za-z0-9])` is removed from `ADR_WORD`: red T14, P and `release-note AC-5 mask: adrNumberRe matches ADR <number> as a whole token, global, and escapes the number`.
  M3 the empty line `addedLinesOf` pushes is removed: red T10. M4 the put-back of the `ADR_LINES` lines in
  `numberRelease` is removed: red T5 and `release-note AC-5 rewrite: the own folder keeps the - ADR: lines of decisions.md and release.md as written, and rewrites the other lines`.
  M5 `inContext` returns `through(rs, row)` (no line before): red T12. M6 `citedAt` back to `-q` of the one-line
  text: red T11. M7 the two pattern lists of `numberRelease` back to the one-line text: red T5 and T8.
- H-6 Risks. The sibling lands with another shape (LOW × MEDIUM): task 1.1 checks `addedLinesOf` and `citationsOf`
  before any code task; another shape is a plan revision. The one definition stops rewriting a one-line citation
  glued to a letter or digit (LOW × LOW): `git grep -nE '[A-Za-z0-9]ADR \['` outside `openspec/changes/` and the
  test files prints nothing at the plan base, and task 1.11 runs it again. The wider mask also reads wrapped
  numbers already on the base (LOW × LOW): both sides of a comparison are masked alike, so an unchanged text stays
  equal; T13 and the suite's existing mask tests guard it. A Markdown link right after a wrapped `ADR` is
  rewritten as a one-line one is today (LOW × LOW): accepted, the same rule. The fake's grep and real git differ
  (LOW × MEDIUM): run 1.9 runs THE TWO on real git. Estimate: 4 h likely (2 optimistic, 6 pessimistic) for the
  implementer's tasks, the conductor's runs as measured. Assumption: the sibling's `citationsOf` reads the added
  lines through `addedLinesOf` (its branch head `5271052c`); where it does not, H-1's two sibling items change.

## 1. The wrapped citation

- [x] 1.1 Conductor: once `origin/main` holds the merge of `train-citation-scan-added-lines`, `git fetch origin main` and merge `origin/main` (before the plan approval when it has landed by then, else before task 1.2). Check: `grep -c "^function addedLinesOf" plugins/openspec/hooks/deliver-check.mjs` prints `1`, `citationsOf` reads `addedLinesOf`, and `git grep -nE '[A-Za-z0-9]ADR \[' -- . ':(exclude)openspec/changes' ':(exclude,glob)**/*.test.*' ':(exclude,glob)**/*-fixtures.*' ':(exclude,glob)**/test/**' ':(exclude,glob)**/tests/**'` prints nothing (AC-4).
- [x] 1.2 Add T1 to T4 and T14 of H-2 after the test `release-note AC-5 mask: adrNumberRe matches ADR <number> as a whole token, global, and escapes the number` of `plugins/openspec/hooks/release-note.test.mjs`, and T5 to T11 at the end of the file, each with its header comment. Check: `node --check plugins/openspec/hooks/release-note.test.mjs` exits 0 and `git diff origin/main -- plugins/openspec/hooks/release-note.test.mjs` removes only the line of task 1.3 (AC-1, AC-2, AC-3, AC-4, AC-5).
- [x] 1.3 Change P of H-2 in `plugins/openspec/hooks/release-note.test.mjs`: its literal only, with a comment naming its invariant, layer and suite. Check: `grep -cF "const lookbehind = '(?<![A-Za-z0-9])ADR(';" plugins/openspec/hooks/release-note.test.mjs` prints `1` (AC-1).
- [x] 1.4 Add T12 and T13 of H-2 after the test at line 206 of `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`. Check: `node --check` on the file exits 0 and the deleted column of `git diff --numstat origin/main -- plugins/openspec/hooks/delivery-train-after-citations.test.mjs` is `0` (AC-3).
- [x] 1.5 Conductor: the red run, `node scripts/test-suite.mjs` THE TWO (H-4) with the tests of 1.2 to 1.4 and the base's code: the tests that fail are exactly T1, T2, T3, T4, T5, T6, both cases of T7, T8, T9, T11, T12, T14 and P, by their names, and every other test of THE TWO passes; saved as `proof/red-new-tests.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the failing names (AC-1, AC-2, AC-3, AC-4, AC-5).
- [x] 1.6 Edit `plugins/openspec/hooks/deliver-check.mjs` as H-1 states: `ADR_WORD`, `adrNumberRe`, `adrCitationRe`, `rewriteCitations`, `maskNumbers`, `sharedNumberMatch`, `citationLinesNumbered`, `citedAt`, `addedLinesOf`, `citationsOf` and their comments; nothing else in the file. Check: `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0 and `grep -cF '(?<![A-Za-z0-9])ADR' plugins/openspec/hooks/deliver-check.mjs` prints `1` (the `ADR_WORD` line; no comment repeats it) (AC-1, AC-3, AC-4, AC-5).
- [x] 1.7 Edit `plugins/openspec/hooks/release-merge.mjs` as H-1 states: `givenBackBySpan` and, in `numberRelease`, the two pattern lists and the own-folder loop; nothing else. Check: `node --check plugins/openspec/hooks/release-merge.mjs` exits 0 and `grep -cF 'ADR [${slug}]' plugins/openspec/hooks/release-merge.mjs` prints `0` (the two pattern lists and the give-back no longer write the one-line form) (AC-2, AC-3, AC-4).
- [ ] 1.8 Conductor: the green run, `node scripts/test-suite.mjs` THE TWO (H-4): 0 fail, T1 to T14 and P among the passing; saved as `proof/green-two-files.txt` (AC-1, AC-2, AC-3, AC-4, AC-5).
- [ ] 1.9 Conductor: the same run on real git, `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` THE TWO (H-4): 0 fail; saved as `proof/green-two-files-real.txt` (AC-3, AC-4).
- [ ] 1.10 Conductor: the mutations M1 to M7 of H-5, each run with `node scripts/test-suite.mjs --test-name-pattern=<the expected red tests' names>` on their file (H-4): each turns red exactly the tests H-5 names; after each restore the `sha256sum` equals the recorded one; the runs and the sums saved as `proof/mutation.txt` (AC-1, AC-2, AC-3, AC-4, AC-5).
- [ ] 1.11 Conductor: no other file changed and no glued citation: `git diff --name-status origin/main` lists only the four files named above this file's first section (all M) and files under `openspec/changes/rewrite-citations-wrapped-adr/`, and the `git grep` of task 1.1 prints nothing; saved as `proof/diff-check.txt`.
- [ ] 1.12 Conductor: no citation token on an added line of a file that holds citations: `git diff -U0 origin/main -- plugins/openspec/hooks/deliver-check.mjs plugins/openspec/hooks/release-merge.mjs openspec/changes/rewrite-citations-wrapped-adr/release.md | grep -E '^\+' | grep -E '(^|[^A-Za-z0-9])ADR \[[A-Za-z0-9]|ADR[[:space:]]*$'` prints nothing (the test files are no citation files, so the new test names are not among the hits); saved as `proof/own-grep.txt`.
- [ ] 1.13 Conductor: right before the evidence gate, `git fetch origin main` and merge `origin/main`; after the merge, tasks 1.11 and 1.12 print as before (appended to their proof files), and a sibling that moved a function of H-1 is re-read before the gate.
- [ ] 1.14 Gate: `node scripts/test-suite.mjs --own-files` green under H-4, the evidence gate, after the merge of 1.13; saved as `proof/gate-own-files.txt`; its own `pass` row in `evidence.md` with its `selected` lines and its `suite:` line (AC-2, AC-3, AC-4, AC-5).
- [ ] 1.15 Gate: `python3 scripts/check.py` green; its own `pass` row in `evidence.md`.
- [ ] 1.16 Gate: `npx --no-install openspec validate rewrite-citations-wrapped-adr --type change --strict` green; its own `pass` row in `evidence.md`.

## Workflow follow-up

- Archive the change after the review bench approves it and the train merges it; the archive writes the ADDED
  requirement into `openspec/specs/change-delivery/spec.md`, whose new lines hold no citation token.
