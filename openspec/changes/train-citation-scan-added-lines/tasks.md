<!-- devkit-stage tasks result=passed attempt=1 commit=152509db24219de229a45babdf64675e1c83f0c0 -->
# Tasks

Change: `train-citation-scan-added-lines` · Date: 2026-12-11, revised 2026-12-12 after review round 1 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, `specs/change-delivery/spec.md`, `release.md`, `review.md`). Script: `devkit-lite` (no
`design.md`: the how is below, H-1 to H-6; the tests that pin the scan are listed in `proposal.md`). Plan base:
`152509db` on `main`; phase 2 starts at `b0282647` on the branch (main merged at `e06cb94e`).

After the plan approval, the plan files (`proposal.md`, the spec delta, `release.md` and this `tasks.md`) are not
edited but for ticks: each task's box is ticked in this `tasks.md` when the task is done, the loop reads the ticks
here, and a tick does not make the approval stale, while any other edit of a plan file does.

Two phases. Phase 1 (section 1, ticked) delivered the added-line scan and passed its gates; review round 1 rejected
it because the porcelain `git diff` of the scan honours git's diff settings and so fails open (`review.md`). Phase 2
(section 2) is the fix the coordinator decided: the scan's diff passes `--no-ext-diff`, `--no-textconv`, `--text`
and `--literal-pathspecs` with colour off, decides binary from the head text, fails closed when git fails, and the
fake git learns those flags. Phase 2's exit gate is 2.14 with 2.15 and 2.16, the evidence gate of the change; phase
1's gate (1.15) ran the full `--own-files` tier, so it stands as that phase's exit gate.

Work only in the change's own worktree, on branch `train-citation-scan-added-lines`. The only files edited outside
`openspec/changes/train-citation-scan-added-lines/` are `plugins/openspec/hooks/deliver-check.mjs`,
`docs/openspec-flow.md` (phase 1 only), `scripts/git-fake.mjs` (phase 2 only) and the test files of H-2:
`deliver-check-own-files.test.mjs`, `delivery-train-boarding.test.mjs`, `release-merge.test.mjs`,
`release-note.test.mjs` and, in phase 2, `git-fake.test.mjs`, all under `plugins/openspec/hooks/`. No canonical spec,
no ADR and no doc holding an illustrative citation is edited; `scripts/test-map.json` and `release-merge.mjs` are
not edited (no test file is added or moved). No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or
writes an ADR: `release.md` carries the release. A task marked `Conductor:` is the conducting session's; the
implementer gets only the unmarked ones, writes no proof, runs no test file and commits nothing; every check of an
unmarked task reads the working tree (`git status --short`, `git diff`). Before changing a test, name its
invariant, the layer that owns it and the suite it lives in: no existing test changes here; each new test carries
that header comment, as its neighbours do. No comment, string or doc line this plan asks for holds `ADR [`
followed by a letter or digit, outside the test files.

## Test table

One row per variant of each acceptance criterion. N4-a to R-a are the phase-1 tests of H-2, S-ext to F-a its
phase-2 tests; E1 to E20 are the existing tests of `proposal.md`; M1 to M12 the mutations of H-5.

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | the delivery checker does not block (no train) | N4-a, red on the base (1.5), green after 1.6 (1.9, 1.10, gate 1.15; again 2.7, 2.8, gate 2.14) |
| AC-1 | no unlanded citation (`citations.unlanded` is empty) | N4-a: one test asserts both variants, the step that is not `blocked` and the empty `unlanded` list |
| AC-1 | the step (`release-merge.mjs --assign`) does not refuse | A-a, red on the base |
| AC-1 | the join (`release-merge.mjs --merge`) does not refuse | J-a, red on the base |
| AC-1 | `main` moves on after the branch point: a base line it removes, and one it rewords, in files the branch also edits, are not read as added | S-main, real git: one test asserts both (two files); guard of phase 1; M11 turns it red |
| AC-2 | the delivery checker blocks, with `ADR [other] is cited but has not landed on main`, a line added to a file the base holds | N4-b (green on the base: a guard of today) |
| AC-2 | the same for a file the branch adds | E1 (checker), E7 and E8 (step), unchanged |
| AC-2 | the join refuses a line added to a file the base holds | J-b (guard of today) |
| AC-2 | the join refuses a file the head adds | E3, unchanged |
| AC-2 | an added line whose own text starts with `++` is read | N4-d (guard of today); mutation M2 turns it red |
| AC-2 | read with `diff.external` set (repository config) | S-ext, real git; red on phase 1 (2.3); M5 turns it red |
| AC-2 | read with `GIT_EXTERNAL_DIFF` set (environment) | S-env, real git; red on phase 1; M5 turns it red |
| AC-2 | read through a textconv driver (`diff=<driver>` attribute, `diff.<driver>.textconv`) | S-tc, real git; red on phase 1; M6 turns it red |
| AC-2 | read with `color.ui=always` | S-col, real git; green on phase 1 (its `-c color.diff=false`); M7 turns it red |
| AC-2 | read in a file with the `-diff` attribute | S-attr, real git; red on phase 1; M8 turns it red |
| AC-2 | read in a file binary on the base and text on the head | S-bin, fake git (and real git in 2.8); red on phase 1; M8 turns it red |
| AC-2 | read in a top-level file whose name starts with `:` | S-colon, fake git (and real git in 2.8); red on phase 1; M12 turns it red |
| AC-2 | a file whose head text holds a NUL byte holds no citation | E14, unchanged; M9 turns it red |
| AC-2 | the checker, the step and the join read the same state, so each refuses under every setting | the setting tests read `releaseState`, which the checker (`collectState`) and the step and the join (`releaseStateAt` in `numberRelease`) both build; the wiring of each consumer to `citations.unlanded` is N4-b (checker), E7 (step) and J-b (join) |
| AC-2 | the fake answers the scan's new flags as git does | F-a, the differential test (both sides compared); red on phase 1's fake |
| AC-3 | a citation only on a removed line is not read | N4-c (guard of today); mutation M1 turns it red |
| AC-4 | the citation still standing reads whole files | R-a (guard of today) |
| AC-4 | the rewrite reads whole files: the change's own record in a file the branch never changed | A-w (guard of today) |
| AC-4 | the rewrite of a landed slug the base cites on a line the branch did not write | A-l (guard of today) |
| AC-4 | the numbers given back read whole files | `release-merge.test.mjs:1277` (the give-back of a citation the base brought), unchanged; tasks 1.13 and 2.11 show `release-merge.mjs` unchanged |
| AC-4 | the existing scanner tests stay green (the four files) | run 1.9 (fake git), run 1.10 (real git), gate 1.15; again 2.7, 2.8, gate 2.14 |
| AC-5 | the requirement names the added lines and keeps the four scenarios word for word | `specs/change-delivery/spec.md`; task 1.14 and 2.12 (byte comparison with the canonical scenarios); gates 1.17 and 2.16 |
| AC-5 | new scenario: the base's illustrative citation | the delta; N4-a, A-a, J-a |
| AC-5 | new scenario: the diff settings | the delta; S-ext, S-env, S-tc, S-col, S-attr |
| AC-5 | new scenario: a failing diff | the delta; S-fail, S-fail-c, S-fail-sj |
| AC-5 | the body stays within 500 characters and the archived spec validates | task 2.12: the body prints 498; the delta applied to the canonical spec in a scratch copy passes `openspec validate --specs --strict` |
| AC-6 | the release state is an error naming git's failure, not an empty scan | S-fail, real git (`diff.orderFile` naming a missing file); red on phase 1; M10 turns it red |
| AC-6 | the delivery checker answers `blocked` with it, with no train and in a train project | S-fail-c, fake git: one test asserts both projects |
| AC-6 | the step refuses | S-fail-sj, real git: one test asserts the step and the join (`numberRelease`, `merging` false then true); red on phase 1; M10 turns it red |
| AC-6 | the join refuses | S-fail-sj (the same test, its second assertion block) |

| AC | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.5, 1.6, 1.9, 1.10, 1.11, 1.15, 2.1, 2.7, 2.8, 2.9, 2.14 |
| AC-2 | 1.1, 1.2, 1.6, 1.9, 1.11, 1.15, 2.1, 2.2, 2.3, 2.4, 2.5, 2.7, 2.8, 2.9, 2.10, 2.14 |
| AC-3 | 1.1, 1.6, 1.9, 1.11, 2.7, 2.14 |
| AC-4 | 1.3, 1.4, 1.9, 1.10, 1.13, 1.15, 2.7, 2.8, 2.11, 2.14 |
| AC-5 | 1.14, 1.17, 2.12, 2.13, 2.16 |
| AC-6 | 2.1, 2.3, 2.5, 2.7, 2.8, 2.9, 2.10, 2.14 |

## The how

- H-1 The code. Phase 1 (task 1.6) wrote `addedLinesOf` and the added-line scan in `citationsOf`
  (`plugins/openspec/hooks/deliver-check.mjs`); phase 2 (tasks 2.4, 2.5) changes the scan's git call, its binary
  rule and its failure, and teaches the fake git the new forms. Line numbers are those of `b0282647`.
  - `addedLinesOf(patch)` (lines 2933 to 2943, unchanged in phase 2): an unexported helper between `stepRecord` and
    the comment above `citationsOf`; it walks `patch.split('\n')` with a boolean `inHunk`: a line starting
    `diff --git ` sets it false, a line starting `@@` sets it true, and a line for which `inHunk && line.startsWith('+')`
    holds is kept without its first character. So the `--- a/` and `+++ b/` header lines (before the first `@@` of
    each file), the removed lines, context lines and the `\ No newline at end of file` lines are not read, and an
    added line whose text starts with `++` is (the requirement's "`+` but not `+++`", resolved at the hunk header).
  - `citationsOf` after phase 2 (lines 2948 to 2959). The local helper becomes
    `diff(args)`: `const r = spawnGit(['-C', root, '--literal-pathspecs', '-c', 'color.diff=false', 'diff', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })`;
    when `r.error` is set or `r.status !== 0` it throws a `ReleaseError` whose message is
    `cannot read the ADR citations: git diff exited <status>: <line>`, or
    `cannot read the ADR citations: git diff failed: <r.error.code, else r.error.message>` when the spawn failed,
    `<line>` being the first non-empty line of `r.stderr` (the `: <line>` part left out when there is none);
    otherwise it gives `r.stdout`. The name list stays
    `diff(['--name-only', '-z', '--no-renames', mergeBase, head])`, filtered by `holdsCitations(p)`. Each listed path
    is kept when `reader.file(head, path)` is not `null` and holds no NUL byte (the binary rule of the plan base,
    which read that same text; `git show <rev>:<path>` applies no textconv, colour or external diff, checked), and
    gives `addedLinesOf(diff(['-U0', '--no-ext-diff', '--no-textconv', '--text', '--no-renames', mergeBase, head, '--', path])).join('\n')`.
    The phase-1 `--numstat` filter and the NUL filter on the added text are removed (an added line is a line of the
    head text, so it holds no NUL once the head text holds none). The texts read are those, then `noteText`,
    unchanged; the match, `own`, `landed` and the return value are unchanged. The comment above `citationsOf`
    (lines 2945 to 2947) says the added lines of each changed file that holds citations, read with those flags so
    that no diff setting of the repository or the environment hides one, a file whose head text holds a NUL byte
    skipped, and a failing `git diff` thrown as a `ReleaseError`; it writes `ADR [<x>]`, as today.
  - `releaseStateAt` (line 3022): `const citations = citationsOf(...)` becomes
    `let citations; try { citations = citationsOf(...); } catch (e) { if (e instanceof ReleaseError) return fail('release', e.message); throw e; }`,
    the pattern of its `computeRelease` call (lines 2989 to 2992). The checker blocks on that state
    (`deliver-check.mjs` line 3601, `if (r.kind === 'error') return step('blocked', r.error)`, train or not) and the
    step and the join refuse (`release-merge.mjs` line 490, `if (state.kind === 'error') return refuse({ error: state.error })`).
  - What each flag closes, measured with plain git 2.53.0 in a scratch repository (task 2.10 saves the transcript),
    a branch adding `Amends ADR [other].` to a file:

    | Setting | Without the guard | Guard |
    |---|---|---|
    | `diff.external` (any config level), `GIT_EXTERNAL_DIFF`, `diff.<driver>.command` with a `diff=<driver>` attribute | the tool's output instead of a patch (empty with `true`), exit 0 | `--no-ext-diff` |
    | `diff.<driver>.textconv` with a `diff=<driver>` attribute | the converted text (with `head -n1`, no hunk at all) | `--no-textconv` |
    | `color.ui=always` or `color.diff=always`, in a config file, `GIT_CONFIG_COUNT` or `GIT_CONFIG_PARAMETERS` | every line starts with an escape code, so no `@@` line is seen | `-c color.diff=false` (the command line wins over each, checked) |
    | a `-diff` or `binary` attribute (`.gitattributes`, `.git/info/attributes`, `core.attributesFile`), `diff.<driver>.binary=true`, `core.bigFileThreshold` below the file's size; a file binary on the base and text on the head | `Binary files a/<path> and b/<path> differ`, no hunk | `--text` |
    | a top-level file whose name starts with `:` | the pathspec is read as magic and selects nothing, exit 0 | `--literal-pathspecs` |
    | a name holding `*`, `?` or `[` | the pathspec also selects other changed files (an over-read, never a hidden line) | `--literal-pathspecs` |
    | `GIT_GLOB_PATHSPECS` or `GIT_ICASE_PATHSPECS` set | (with `--literal-pathspecs`) git exits 128: `global 'literal' pathspec setting is incompatible` | the status check: an error state, never a pass |
    | an invalid `diff.algorithm`, `diff.indentHeuristic`, `diff.ignoreSubmodules` or `color.diff`; a `diff.orderFile` naming a missing file | git exits 128 with empty output | the status check |
    | a patch beyond 64 MiB | the spawn fails (`ENOBUFS`) | the status check (`r.error`) |

    Checked and harmless, the added line still read: `GIT_DIFF_OPTS` (`--unified=5` wins over `-U0` and adds
    context lines, which start with a space), `diff.context`, `diff.interHunkContext` (context lines),
    `diff.noprefix`, `diff.mnemonicPrefix`, `diff.srcPrefix` and `diff.dstPrefix` (header lines, all before the first
    `@@`), a valid `diff.algorithm` (any diff marks every head line the base lacks as added), `diff.submodule` (a
    gitlink has no head text, so it is skipped), `diff.relative` (the call runs at the root through `-C`),
    `diff.renames` (`--no-renames`), `diff.wsErrorHighlight` and `diff.colorMoved` (colour only),
    `diff.suppressBlankEmpty` (context lines), `core.quotePath` (headers), `diff.dirstat` (a warning on stderr,
    exit 0), `GIT_DIFF_PATH_COUNTER` and `GIT_DIFF_PATH_TOTAL` (external diff only), a pager (git pages only to a
    terminal). `GIT_DIR` and `GIT_WORK_TREE` move every git call of the seam and are out of scope (proposal,
    non-goals); the fake refuses them.
  - The fake git, `scripts/git-fake.mjs` (phase 1 left it unedited; phase 2 edits it, ADR 0041 decision 3: "The
    fake answers only the commands a test gave it"). In `run` (lines 1286 to 1308) the leading global options take
    `--literal-pathspecs` too (no value), which sets `ctx.literalPathspecs = true`. In `pathspecs` (lines 1020 to
    1050), with `ctx.literalPathspecs` a pathspec has no magic and no glob: `{ raw, rel, glob: null, exclude: false }`,
    `rel` resolved and checked against the repository as today. In `cmdDiff` (lines 2667 to 2753) the flag table
    (line 2673) gains `'--no-ext-diff': 'bool', '--no-textconv': 'bool', '--text': 'bool'`; the first two change
    nothing (the fake runs no external diff and no textconv); `--text` with a format other than a patch is refused
    with `refuse('--text other than with a patch')`, and a patch passes `{ text: flags.has('--text') }` to
    `renderPatch`. `renderPatch(fake, list, context, { text = false } = {})` (lines 2623 to 2647) refuses a binary
    side only without `text`; with it the side's bytes are split in lines as for a text side, as `git diff --text`
    does. The `--binary` form (line 2675) is unchanged. A comment above the table says so; it holds no citation.
    No doc lists the fake's diff forms or the scan's flags (`grep -rn -- '--numstat\|--no-ext-diff' --include=*.md`
    outside `openspec/changes/` finds none), so no doc changes in phase 2; `CONTRIBUTING.md`'s rule for a new
    form ("add it to the table of `scripts/git-fake.mjs` with its case in the differential test") is followed.
  - `-U0` and not `--unified=0`: the fake holds `-U<n>` and refuses any other form (ADR 0041 decision 3). `--no-renames`,
    pathspecs after `--` and a global `-c` are in its table, as the precedent `contentTouched` (lines 521 to 548)
    uses them.
- H-2 The new tests. Each takes a header comment naming its invariant, its layer and its suite, as its neighbours
  do. The slug `feat` is foreign wherever a test reads it as an example: `noteShip`, `notedRepo` take `adr: false`,
  and the join's changes are `alpha` and `beta`; `other` and `third` are foreign everywhere.
  Phase 1, ten tests in four files:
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

  Phase 2, twelve tests in four existing files (no new test file, so `scripts/test-map.json` is not edited):
  - `release-note.test.mjs`, after R-a, layer `releaseState` (the state the checker, the step and the join build).
    Every setting test has one shape: `realGit(t)` first; `const root = noteRepo({ files: { ...releaseLayout(), 'docs/spec.md': 'Keep.\n', <base extra> } , extra: { 'docs/spec.md': 'Keep.\nAmends ADR [other].\n' } })`
    (`files` on `main`, `extra` on the branch); `const facts = D.gitFacts(root, { base: 'main' })` taken before the
    setting, so only the release state reads git under it; then the setting; then
    `D.releaseState(root, 'feat', facts).citations.unlanded` deep-equals `['other']`.
    - S-ext `train-citation-scan-added-lines AC-2 settings: an added citation is read with diff.external set`:
      setting `git(root, 'config', 'diff.external', 'true')`. Red on phase 1.
    - S-env `train-citation-scan-added-lines AC-2 settings: an added citation is read with GIT_EXTERNAL_DIFF set`:
      setting `process.env.GIT_EXTERNAL_DIFF = 'true'` around the `releaseState` call, the earlier value (or its
      absence) put back in a `finally`. Red on phase 1.
    - S-tc `train-citation-scan-added-lines AC-2 settings: an added citation is read through a textconv driver`:
      base extra `'.gitattributes': 'docs/spec.md diff=up\n'`; setting `git(root, 'config', 'diff.up.textconv', 'head -n1')`.
      Red on phase 1.
    - S-col `train-citation-scan-added-lines AC-2 settings: an added citation is read with color.ui always`:
      setting `git(root, 'config', 'color.ui', 'always')`. Green on phase 1 (a guard of today); M7 turns it red.
    - S-attr `train-citation-scan-added-lines AC-2 settings: an added citation is read in a file with the -diff attribute`:
      base extra `'.gitattributes': 'docs/spec.md -diff\n'`; no further setting. Red on phase 1.
    - S-bin `train-citation-scan-added-lines AC-2 state: an added citation is read in a file binary on the base and text on the head`:
      fake git (no `realGit`), base `docs/spec.md` `'x\0y\n'`, branch `'Keep.\nAmends ADR [other].\n'`;
      `stateOf(root).citations.unlanded` deep-equals `['other']`. Red on phase 1 (its `--numstat` row is `-\t-`).
    - S-colon `train-citation-scan-added-lines AC-2 state: an added citation is read in a top-level file whose name starts with a colon`:
      fake git, base `':spec.md'` `'Keep.\n'`, branch `':spec.md'` `'Keep.\nAmends ADR [other].\n'`;
      `stateOf(root).citations.unlanded` deep-equals `['other']`. Red on phase 1 (the fake refuses the magic
      pathspec; real git selects nothing).
    - S-fail `train-citation-scan-added-lines AC-6 state: a git diff of the scan that fails makes the release state an error`:
      `realGit(t)`, the shape above, setting `git(root, 'config', 'diff.orderFile', join(root, 'no-order-file'))`
      (a file that does not exist; it fails `git diff` only, not `log`, `merge-base`, `show` or `grep`, checked);
      `const s = D.releaseState(root, 'feat', facts)`; `[s.kind, s.why]` deep-equals `['error', 'release']` and
      `s.error` matches `/^cannot read the ADR citations: git diff exited 128: /`. Red on phase 1.
    - S-main `train-citation-scan-added-lines AC-1 state: base lines main removes or rewords after the branch point are not read as added`:
      `realGit(t)`; `noteRepo({ files: { ...releaseLayout(), 'docs/spec.md': 'Example: ADR [other].\nKeep.\n', 'docs/rule.md': 'Rule: ADR [other].\nKeep.\n' }, extra: { 'docs/spec.md': 'Example: ADR [other].\nKeep.\nA new line.\n', 'docs/rule.md': 'Rule: ADR [other].\nKeep.\nA new line.\n' } })`,
      then `baseReleases(root, { 'docs/spec.md': 'Keep.\n', 'docs/rule.md': 'Rule: reworded.\nKeep.\n' })`
      (main moves on: the line removed in one file, reworded in the other, origin/main follows);
      `stateOf(root).citations.unlanded` deep-equals `[]`, asserting both files at once (each alone would read
      `other` if the diff ran from the tip). Green on phase 1; M11 turns it red.
  - `deliver-check-own-files.test.mjs`, after N4-d, fake git, layer `nextStep`:
    - S-fail-c `train-citation-scan-added-lines AC-6 row N4: an error state of the citation scan blocks the delivery, with no train and in a train project`:
      for `noteShip()` and `noteShip({ train: 'node -e 0' })`, each `tickAll`, `const s = collectState(t.root, 'feat', { env: t.env })`;
      with `const error = 'cannot read the ADR citations: git diff exited 128: fatal: x'`,
      `nextStep({ ...s, release: { ...s.release, state: { ...s.release.state, kind: 'error', why: 'release', error } } })`
      (for the train project also `train: { error: null, left: null, onTrain: null }`, as the N3 test at line 494
      does) has `step` `blocked` and `reason` equal to `error`, for both. Green on phase 1 (the wiring exists);
      M10 does not turn it red, S-fail does.
  - `release-merge.test.mjs`, after A-l, real git (the file's own), layer `numberRelease` (in process):
    - S-fail-sj `train-citation-scan-added-lines AC-6 step and join: a git diff of the scan that fails refuses the step and the join`:
      `const { root } = notedRepo({ adr: false, files: { 'docs/spec.md': 'Amends ADR [other].\n' } })`,
      `const oldHead = sha(root)`, `const tip = sha(root, 'origin/main')`,
      `git(root, 'config', 'diff.orderFile', join(root, 'no-order-file'))`. The step:
      `R.numberRelease(root, { side: oldHead, target: tip, id: 'feat', file: D.releaseTagOf(root), label: 'main' })`
      has `code` 2 and `out.error` matching `/^cannot read the ADR citations: git diff exited 128: /`, and
      `asItWas(root, oldHead)`. The join: `git(root, 'checkout', '-q', '--detach', tip)`, then
      `R.numberRelease(root, { side: oldHead, target: tip, id: 'feat', file: D.releaseTagOf(root), merging: true, label: 'the train' })`
      has `code` 2 and the same `out.error`, `sha(root)` equals `tip` and `git status --porcelain` is empty. Red on
      phase 1; M10 turns it red.
  - `git-fake.test.mjs`, after the test at line 886, the differential world (both sides compared):
    - F-a `train-citation-scan-added-lines F-1 reads: diff -U0 with --no-ext-diff, --no-textconv, --text and --literal-pathspecs answers as git does`:
      one commit with `a.txt` `'Keep.\n'`, `bin.md` `'x\0y\n'`, `:x.md` `'k\n'`, `a[1].md` `'k\n'` and `a1.md` `'k\n'`;
      a second (after `w.tick()`) with `a.txt` `'Keep.\nAmends.\n'`, `bin.md` `'text\nAmends.\n'`, `new.bin`
      `'Amends.\0\x01'` (no final newline), `:x.md` and `a[1].md` `'k\nAmends.\n'`; then `w.git` of
      `['-C', '$R', '--literal-pathspecs', '-c', 'color.diff=false', 'diff', '-U0', '--no-ext-diff', '--no-textconv', '--text', '--no-renames', 'HEAD~1', 'HEAD', '--', <path>]`
      for each of `a.txt`, `bin.md`, `new.bin`, `:x.md` and `a[1].md`, and of the same call without `--text` for
      `a.txt`; and `w.fakeOnly(['-C', '$R', 'diff', '--numstat', '--text', 'HEAD~1', 'HEAD'])` has status 129 and a
      stderr matching `/\[--text other than with a patch\]/`. Red on phase 1's fake (it refuses the flags).
- H-3 Gate selection, by the rules of `scripts/test-suite.mjs` (`selectTests`; no dry-run flag) on the map at
  `b0282647` (main `e06cb94e`), recomputed for phase 2 by a replica of `selectTests` and `sharedUses` over the
  branch's own paths since its merge base plus `scripts/git-fake.mjs` and `git-fake.test.mjs`: the gate is the
  full tier. `plugins/openspec/hooks/deliver-check.mjs` (S4: the 65 files of its `files` key), `docs/openspec-flow.md`
  (S4: five files, one of them beyond the 65, `plugins/core/skills/review-change/scripts/review-round.test.mjs`), the
  five test files of H-2 (S1, `git-fake.test.mjs` the one beyond the 65; S8: the six scanners, two of them beyond,
  `test-map-documents.test.mjs` and `test-tmp.test.mjs`), `scripts/git-fake.mjs` (S3, a `shared` key: its entry
  `git-fake.test.mjs` and the 25 suite tests that import it through a relative import or a fixtures module, the
  slow-listed users left out; 14 of them selected by nothing else: `change-state-listing`, `change-state-since`,
  `check-home-path`, `compozy-driver`, `fixture-scripts`, `roadmap-board-gh-once`, `roadmap-board`,
  `roadmap-loop-sessions`, `roadmap-overlaps`, `test-slots`, `tick-gate`, `validate-type` (all under
  `plugins/openspec/hooks/`), `gh-version` and `project-settings` (under `plugins/openspec/skills/devkit/scripts/`))
  and the change's own folder (S5: none). The phase-2 gate selects 83 files: phase 1's 68, `git-fake.test.mjs` and
  the 14. Recomputed by the same rules in task 2.13 when the merge moves the map or the suite. The map needs no
  edit: no test file is added or moved.
- H-4 Runs. Every suite run waits for the machine slot (the conductor sends `SLOT?`), runs as a background command
  of the tool, never with a shell `&`, with `TMPDIR=/var/tmp/ds` before the command and `--concurrency=3` after
  `scripts/test-suite.mjs`; the `evidence.md` row keeps the command as the task writes it and names the prefix and
  the flag in its result column. Test files run through `node scripts/test-suite.mjs <file>...`, never a bare
  `node --test`. THE FOUR is `plugins/openspec/hooks/deliver-check-own-files.test.mjs
  plugins/openspec/hooks/delivery-train-boarding.test.mjs plugins/openspec/hooks/release-merge.test.mjs
  plugins/openspec/hooks/release-note.test.mjs`; THE FIVE is THE FOUR and `plugins/openspec/hooks/git-fake.test.mjs`.
  Each run's output is saved under `openspec/changes/train-citation-scan-added-lines/proof/` as the extracted lines
  only: first line `# <command> at <git rev-parse HEAD>`, then `# load <the three load averages of uptime>`, the
  failing test names (for a red run), the `selected` lines, the `suite:` line, last line `# exit <code>`; never the
  raw log, home paths written `$HOME`, no host name.
- H-5 Mutations (a floor; each on a scratch edit of `deliver-check.mjs`, its `sha256sum` recorded before and checked
  equal after the restore). Phase 1, on the phase-1 code (done, task 1.11): M1, in `addedLinesOf`:
  `inHunk && line.startsWith('+')` becomes `inHunk && /^[+-]/.test(line)`; expected red: N4-c. M2, in
  `addedLinesOf`: the same text becomes `line.startsWith('+') && !line.startsWith('+++')`; expected red: N4-d. M3,
  in `citationsOf`: the added-line text becomes `reader.file(head, path) ?? ''`; expected red: N4-a, J-a and A-a.
  M4, in `citationsOf`: the phase-1 `--numstat` filter removed; expected red on the fake git: the two `release-note`
  tests of the binary blob (the fake refuses a patch of a binary file); phase 2 removes that filter, so M4 has no
  phase-2 counterpart but M9. Phase 2, on the phase-2 code (task 2.9), each one removal or one replacement in
  `citationsOf`:
  - M5: `'--no-ext-diff'` removed from the `-U0` call; expected red: S-ext and S-env.
  - M6: `'--no-textconv'` removed; expected red: S-tc.
  - M7: `'-c', 'color.diff=false'` removed from the helper; expected red: S-col.
  - M8: `'--text'` removed; expected red: S-attr (real git prints `Binary files ... differ`) and S-bin (the fake
    refuses a patch of a binary file, which fails the test; real git prints `Binary files ... differ`).
  - M9: the head-text filter removed (every listed path diffed); expected red: E14,
    `release-note AC-7 citation: a citation in a changed source file is refused while unlanded and rewritten once landed`
    (with `--text` the blob's patch holds `ADR [third]`, so the refusal names `third` first). E15 stays green (its
    slug is the change's own).
  - M10: the helper's status check removed (it gives `r.stdout` whatever the status); expected red: S-fail and
    S-fail-sj. S-fail-c is not turned red by it: it pins the consumer's wiring, not the throw.
  - M11: `mergeBase` replaced by `tip` in the `-U0` call; expected red: S-main.
  - M12: `'--literal-pathspecs'` removed from the helper; expected red: S-colon.
  Every guard of phase 2 turns red by one removal or replacement; none needs two. The one guard no test of the
  scan turns red alone is the `ReleaseError` catch in `releaseStateAt`: without it the throw leaves `releaseState`
  and S-fail fails by the uncaught error rather than by its assertion, which is still a red run.
- H-6 Risks. The fake's patch and real git's differ (MEDIUM × MEDIUM): runs 1.10 and 2.8 run the files on real
  git, and F-a compares the new forms on both. The old scanner joins this change's own pull request (LOW × HIGH: a
  refusal at the join): tasks 1.8, 1.14, 2.6 and 2.13 grep every own file that holds citations, `release.md` and
  `scripts/git-fake.mjs` included. A sibling lands near `citationsOf` or the fake's diff (LOW × MEDIUM): the merge of
  task 2.13 comes right before the evidence gate, and a moved line is re-read before the gate. A setting test reads
  git under a setting that also changes a reader other than the scan (LOW × MEDIUM: a red for another reason):
  `gitFacts` is taken before the setting, and the release state reads git only through the scan, `git show`,
  `git ls-tree`, `git grep -q`, `git log` and `git merge-base`, none of which the settings change (checked for the
  `diff.orderFile` of S-fail). A user with `GIT_GLOB_PATHSPECS` or `GIT_ICASE_PATHSPECS` set is blocked (LOW × LOW):
  the error names git's refusal; that is the closed side by design (AC-6). Two git calls per changed file (LOW ×
  LOW): the gate's `suite:` line shows the time. Estimate for phase 2: 4 h likely (3 optimistic, 6 pessimistic)
  for the implementer's tasks (fake 1.5 h, code 0.5 h, twelve tests 2 h); the conductor's runs as measured (the
  83-file gate about 25 minutes at concurrency 3, from phase 1's 1345.4 s for 68 files).

## 1. The added-line scan (phase 1, done; exit gate 1.15)

- [x] 1.1 Add N4-a, N4-b, N4-c and N4-d of H-2 to `plugins/openspec/hooks/deliver-check-own-files.test.mjs`, after line 525, each with its header comment; N4-b, N4-c and N4-d are green on the base (guards of today), N4-a is the red one. Check: `node --check plugins/openspec/hooks/deliver-check-own-files.test.mjs` exits 0 and the deleted column of `git diff --numstat origin/main -- plugins/openspec/hooks/deliver-check-own-files.test.mjs` is `0` (AC-1, AC-2, AC-3).
- [x] 1.2 Add J-a and J-b of H-2 to `plugins/openspec/hooks/delivery-train-boarding.test.mjs`, after the test at line 647; J-b is green on the base, J-a is red. Check: `node --check` on the file exits 0 and the deleted column of its `git diff --numstat origin/main` is `0` (AC-1, AC-2).
- [x] 1.3 Add A-a, A-w and A-l of H-2 to `plugins/openspec/hooks/release-merge.test.mjs`, after the test at line 1062; A-w and A-l are green on the base, A-a is red. Check: `node --check` on the file exits 0 and the deleted column of its `git diff --numstat origin/main` is `0` (AC-1, AC-4).
- [x] 1.4 Add R-a of H-2 to `plugins/openspec/hooks/release-note.test.mjs`, after the test at line 266; green on the base. Check: `node --check` on the file exits 0 and the deleted column of its `git diff --numstat origin/main` is `0` (AC-4).
- [x] 1.5 Conductor: the red run, `node scripts/test-suite.mjs` THE FOUR (H-4) with the tests of 1.1 to 1.4 and the base's `deliver-check.mjs`: exactly three tests fail, N4-a, J-a and A-a by their names in H-2, and every other test of THE FOUR passes; saved as `proof/red-new-tests.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the failing names (AC-1).
- [x] 1.6 Edit `citationsOf` in `plugins/openspec/hooks/deliver-check.mjs`, add `addedLinesOf` and reword the comment above `citationsOf`, as H-1 states; nothing else in the file. Check: `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0, and every hunk header of `git diff -U0 origin/main -- plugins/openspec/hooks/deliver-check.mjs` names an old-side range within lines 2932 to 2943 of the plan base (the blank line after `stepRecord` to the end of `citationsOf`), at the end of phase 1; phase 2 edits the scan again (task 2.5, its own range check) (AC-1, AC-2, AC-3).
- [x] 1.7 In `docs/openspec-flow.md` line 299, replace `Citations are read in the same files, binary files skipped, and in the note's changelog title and body: a test file or a fixture` with `Citations are read in the same files, binary files skipped, and in the note's changelog title and body; the citations of the change itself, which the step refuses while their ADR has not landed, are read only on the lines its branch adds to those files since the merge base, so an illustrative citation the base already holds in a file the branch edits is none of the change's, while the check of a citation still standing, the rewrite and the give-back read the whole files. A test file or a fixture`. No test pins the sentence (`grep -rn "Citations are read" plugins/ scripts/` finds none). Check: `git diff --numstat origin/main -- docs/openspec-flow.md` prints `1	1` (AC-4).
- [x] 1.8 Conductor: before the first commit of `deliver-check.mjs` or `docs/openspec-flow.md`, `git grep -nE 'ADR \[[A-Za-z0-9]' -- plugins/openspec/hooks/deliver-check.mjs docs/openspec-flow.md openspec/changes/train-citation-scan-added-lines/release.md` prints nothing (the old scanner's pattern over the own files that hold citations and the note it reads; the test files are not among them); saved as `proof/own-grep.txt`.
- [x] 1.9 Conductor: the green run, `node scripts/test-suite.mjs` THE FOUR (H-4): 0 fail, the ten phase-1 tests of H-2 and E1 to E19 among the passing; saved as `proof/green-four-files.txt` (AC-1, AC-2, AC-3, AC-4).
- [x] 1.10 Conductor: the same run on real git, `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` THE FOUR: 0 fail; saved as `proof/green-four-files-real.txt` (AC-1, AC-4).
- [x] 1.11 Conductor: the mutations M1 to M4 of H-5, each run with `node scripts/test-suite.mjs --test-name-pattern=<the expected red tests' names> <their files>`: each turns red exactly the tests H-5 names; after each restore the `sha256sum` equals the recorded one; the runs and the sums saved as `proof/mutation.txt` (AC-1, AC-2, AC-3).
- [x] 1.12 Conductor: the lines the scan stops reading for a branch that edits their file (docs/conventions.md, the rule on a narrowed detection): `git grep -nE 'ADR \[[A-Za-z0-9][A-Za-z0-9._-]*\]' 152509db -- . ':(exclude)openspec/changes' ':(exclude,glob)**/*.test.*' ':(exclude,glob)**/*-fixtures.*' ':(exclude,glob)**/test/**' ':(exclude,glob)**/tests/**'`, the hits whose slug has no `docs/adr/<NNNN>-<slug>.md` at that commit, counted per file; none is newly read (added lines are lines of the head's text); saved as `proof/base-examples.txt`.
- [x] 1.13 Conductor: no other reader changed: `git diff --name-status origin/main` lists only `plugins/openspec/hooks/deliver-check.mjs`, `docs/openspec-flow.md`, the four test files of H-2 (all M) and files under `openspec/changes/train-citation-scan-added-lines/`, and `git diff origin/main -- plugins/openspec/hooks/release-merge.mjs scripts/test-map.json scripts/git-fake.mjs` prints nothing, at the end of phase 1; phase 2 edits `scripts/git-fake.mjs` and `git-fake.test.mjs` (task 2.11 checks the scope again); saved as `proof/diff-check.txt` (AC-4).
- [x] 1.14 Conductor: right before the evidence gate, `git fetch origin main` and merge `origin/main`; after the merge, the grep of 1.8 prints nothing (appended to `proof/own-grep.txt`), the delta's requirement body is 500 characters or fewer (`python3 -c "t=open('openspec/changes/train-citation-scan-added-lines/specs/change-delivery/spec.md').read(); b=t.split('### Requirement: ')[1].split('#### Scenario:')[0].split('\n',1)[1].strip(); print(len(b))"` prints 498), and the canonical requirement's four scenarios still read as the delta copies them (a sibling that changed them is a plan revision) (AC-5).
- [x] 1.15 Gate: `node scripts/test-suite.mjs --own-files` green under H-4, the evidence gate, after the merge of 1.14: the 68 files of H-3 selected unless the merge moved the map; saved as `proof/gate-own-files.txt`; its own `pass` row in `evidence.md` with its `selected` lines and its `suite:` line (AC-1, AC-2, AC-4).
- [x] 1.16 Gate: `python3 scripts/check.py` green; its own `pass` row in `evidence.md`.
- [x] 1.17 Gate: `npx --no-install openspec validate train-citation-scan-added-lines --type change --strict` green; its own `pass` row in `evidence.md` (AC-5).

## 2. The diff reads the added lines whatever git's settings say (phase 2, review round 1; exit gate 2.14, 2.15, 2.16)

- [x] 2.1 Add S-ext, S-env, S-tc, S-col, S-attr, S-bin, S-colon, S-fail and S-main of H-2 to `plugins/openspec/hooks/release-note.test.mjs` after R-a, S-fail-c to `plugins/openspec/hooks/deliver-check-own-files.test.mjs` after N4-d and S-fail-sj to `plugins/openspec/hooks/release-merge.test.mjs` after A-l, each with its header comment. Check: `node --check` on each of the three files exits 0 and the deleted column of `git diff --numstat b0282647 -- <file>` is `0` for each (AC-1, AC-2, AC-6).
- [x] 2.2 Add F-a of H-2 to `plugins/openspec/hooks/git-fake.test.mjs` after the test at line 886, with its header comment. Check: `node --check plugins/openspec/hooks/git-fake.test.mjs` exits 0 and the deleted column of `git diff --numstat b0282647 -- plugins/openspec/hooks/git-fake.test.mjs` is `0` (AC-2).
- [x] 2.3 Conductor: the red run, `node scripts/test-suite.mjs` THE FIVE (H-4) with the tests of 2.1 and 2.2 and the phase-1 `deliver-check.mjs` and `scripts/git-fake.mjs`: exactly nine tests fail, S-ext, S-env, S-tc, S-attr, S-bin, S-colon, S-fail, S-fail-sj and F-a by their names in H-2, and every other test of THE FIVE passes (S-col, S-main and S-fail-c among them); saved as `proof/red-phase-2.txt`; its `evidence.md` row reads "pass: red on phase 1 as the plan expects" with the failing names (AC-2, AC-6).
- [x] 2.4 Edit `scripts/git-fake.mjs` as H-1 states (the global `--literal-pathspecs`, literal pathspecs, the three diff flags, `--text` in a patch and its refusal elsewhere, the comment); nothing else in the file. Check: `node --check scripts/git-fake.mjs` exits 0, and every hunk header of `git diff -U0 b0282647 -- scripts/git-fake.mjs` names an old-side range within lines 1020 to 1050, 1286 to 1308 or 2623 to 2753 of `b0282647` (AC-2).
- [x] 2.5 Edit `citationsOf`, its comment and the `citationsOf` call of `releaseStateAt` in `plugins/openspec/hooks/deliver-check.mjs` as H-1 states; nothing else in the file. Check: `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0, and every hunk header of `git diff -U0 b0282647 -- plugins/openspec/hooks/deliver-check.mjs` names an old-side range within lines 2945 to 2959 or 3022 to 3023 of `b0282647` (AC-2, AC-6).
- [x] 2.6 Conductor: before the first commit of 2.4 or 2.5, `git grep -nE 'ADR \[[A-Za-z0-9]' -- plugins/openspec/hooks/deliver-check.mjs docs/openspec-flow.md scripts/git-fake.mjs openspec/changes/train-citation-scan-added-lines/release.md` prints nothing (the old scanner's pattern over the own files that hold citations and the note it reads; the test files, which hold the new tests' citations, are not among them); appended to `proof/own-grep.txt`.
- [ ] 2.7 Conductor: the green run, `node scripts/test-suite.mjs` THE FIVE (H-4): 0 fail, the 22 tests of H-2 and E1 to E19 among the passing; saved as `proof/green-five-files.txt` (AC-1, AC-2, AC-3, AC-4, AC-6).
- [ ] 2.8 Conductor: the same run on real git, `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` THE FIVE: 0 fail (S-bin and S-colon on real git here); saved as `proof/green-five-files-real.txt` (AC-1, AC-2, AC-4, AC-6).
- [ ] 2.9 Conductor: the mutations M5 to M12 of H-5, each run with `node scripts/test-suite.mjs --test-name-pattern=<the expected red tests' names> <their files>`: each turns red exactly the tests H-5 names, on the fake for S-bin, S-colon and E14 and on real git for the `realGit` tests; after each restore the `sha256sum` equals the recorded one; the runs and the sums saved as `proof/mutation-phase-2.txt` (AC-1, AC-2, AC-6).
- [ ] 2.10 Conductor: the plain-git transcript of H-1's table: in a scratch repository under `/var/tmp`, each setting of the table and each harmless one, the scan's `git diff` with and without its guard; per line the setting, the flags, the number of added lines read and the exit code, extracted lines only, no path outside the scratch folder; saved as `proof/diff-settings.txt` (AC-2, AC-6).
- [ ] 2.11 Conductor: the scope: `git diff --name-status origin/main` lists only `plugins/openspec/hooks/deliver-check.mjs`, `docs/openspec-flow.md`, `scripts/git-fake.mjs`, the five test files of H-2 (all M) and files under `openspec/changes/train-citation-scan-added-lines/`, and `git diff origin/main -- plugins/openspec/hooks/release-merge.mjs scripts/test-map.json` prints nothing; appended to `proof/diff-check.txt` (AC-4).
- [ ] 2.12 Conductor: the spec: the delta's requirement body is 500 characters or fewer (the command of 1.14 prints 498); the delta has seven scenarios, its first four byte-equal to the canonical requirement's four; the canonical spec with the delta's requirement block put in its place, in a scratch copy of `openspec/` under `/var/tmp` with the change folder removed, passes `openspec validate --specs --strict` and holds as many lines matching `ADR \[[A-Za-z0-9]` as the base's spec; saved as `proof/spec-check.txt` (AC-5).
- [ ] 2.13 Conductor: right before the evidence gate, `git fetch origin main` and merge `origin/main`; after the merge, the grep of 2.6 prints nothing (appended to `proof/own-grep.txt`), the checks of 2.12 hold again, and the selection of H-3 is recomputed when the merge moved `scripts/test-map.json` or added a suite test (a sibling that changed the canonical scenarios is a plan revision) (AC-5).
- [ ] 2.14 Gate: `node scripts/test-suite.mjs --own-files` green under H-4, the evidence gate, after the merge of 2.13: the 83 files of H-3 selected unless the merge moved the map; saved as `proof/gate-own-files-phase-2.txt`; its own `pass` row in `evidence.md` with its `selected` lines and its `suite:` line (AC-1, AC-2, AC-3, AC-4, AC-6).
- [ ] 2.15 Gate: `python3 scripts/check.py` green; its own `pass` row in `evidence.md`.
- [ ] 2.16 Gate: `npx --no-install openspec validate train-citation-scan-added-lines --type change --strict` green; its own `pass` row in `evidence.md` (AC-5).

## Workflow follow-up

- Archive the change after the review bench approves it and the train merges it; the archive writes the delta into
  `openspec/specs/change-delivery/spec.md`, whose new lines hold no citation token (task 2.12).
- `contentTouched` (`deliver-check.mjs` line 521), the other `-U0` reader, runs the porcelain `git diff` without the
  flags of H-1: a follow-up line for the coordinator to file on a named roadmap (proposal, non-goals).
