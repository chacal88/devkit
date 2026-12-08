<!-- devkit-stage tasks result=passed attempt=3 commit=f3a762378ec77b818120b26a9fe356f74165cbab -->
# Tasks

Change: `refused-folder-not-staged` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, `specs/commit-attribution/spec.md`; ADR 0055
(`docs/adr/0055-refused-marker-unwritable.md`), decision 1). Plan base: the branch at `8c90f4bb`
(`origin/main` at `39107512`); amended after review round 1 at `f704d6c4` (`origin/main` merged at
`a6beec3a`). Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

## Review round 1 amendment

Review round 1 (`review.md`, F1 of `code-quality-reviewer` and `test-coverage-reviewer`) rejected the
index-only rule: the index is read when the command starts, so `git add -f <marker> && git commit`,
`git commit -a` with a tracked marker and `git commit -- <marker>` passed. The coordinator chose to fix
the rule (2026-12-08; `requirements.md`, "Answered after review round 1"). This plan replaces H-1 to
H-5 and adds AC-7 to AC-12; a later coordinator edit of the same day adds AC-13 (a plainly quoted
pathspec is read as its content, T14).

- Still true and still ticked: 1.1 (the base merge) and 1.2 (T1 to T6 written, their red run in
  `proof/1.2-red.txt`). T1 to T6 are not edited.
- Done once on the index-only rule and redone here, so unticked: 1.3 to 1.9 and 2.1 to 2.9. The first
  delivery's runs (`proof/1.3-green.txt`, `proof/1.4-S1.txt` to `proof/1.4-S7.txt`,
  `proof/1.4-seams.txt`, `proof/gate-1.txt`, `proof/2.1-after-merge.txt`, `proof/2.2-real-git.txt`,
  `proof/gate-2.txt`, `proof/real-run-hook.txt`) judge that rule; they stay in the folder as its
  record and are not evidence of this plan. Every run of phases 1 and 2 is made again, saved under a
  new name starting `r2-`, and `evidence.md` is written again from them.
- The test `refused-folder-not-staged T7` of the first delivery (an accepted limit) is already removed
  from `guard.test.mjs` (committed in `f3a76237`); the new T7 below is another test.

## Working rules

- Work only in this change's worktree, `$HOME/repos/devkit/.claude/worktrees/refused-folder-not-staged`,
  on branch `refused-folder-not-staged`, with absolute paths. The implementer makes no design choice:
  every name, text and test is fixed below; a case the plan does not settle stops the task and goes to
  the coordinator.
- Not edited: `plugins/core/agents/commit-and-pr.md` and its generated copies, `deliver-check.mjs`,
  `scripts/git-fake.mjs`, `scripts/test-map.json`, `.gitignore`, `openspec/config.yaml`, ADR 0055; in
  `guard.mjs` `GIT_RULES`, `gitViolation`, `testBranchViolation`, `sanitize`, `withoutHeredocs`,
  `gitOut`, `declareViolation`, the dispatch and every existing message, and `commandSegments` beyond
  H-2's one optional parameter; in `guard.test.mjs` T1 to T6 and the
  helpers `MARKER`, `MARKER2`, `markerRepo`.
- No test file is added, so `scripts/test-map.json` is not edited (its `direct` entry for `guard.mjs`
  already holds `guard.test.mjs`). No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or
  numbers an ADR: `release.md` carries the release (ADR 0034).
- Tests go first: no line of `guard.mjs` changes before task 1.3's red run is saved. Every test run
  happens in the machine slot the coordinator grants.
- Every new test's name starts `refused-folder-not-staged T<n>`. Run every test file through
  `node scripts/test-suite.mjs`, never bare `node --test`, always with `env TMPDIR=/var/tmp/ds` before
  it and `--concurrency=3` after it (`mkdir -p /var/tmp/ds` first). Never run the whole suite.
- Run each gate as a background command of the tool, never with a shell `&`, with no other suite
  running on the machine. Save its output, as printed, under
  `openspec/changes/refused-folder-not-staged/proof/`. Each selective gate part is its own `pass` row
  of `evidence.md`, its summary copying the run's `selected` lines and its `suite:` line (or naming the
  `proof/` file that holds them); a run that selected nothing reads
  `pass: selected no test file (<n> own files)`. Each AC row of `evidence.md` cites only `r2-` runs.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `staged-marker-refused` | 1.2, 1.4, 1.5, 1.9, 2.2, 2.3, 2.9 |
| AC-2 | `unstaged-marker-allowed` | 1.2, 1.4, 1.5, 1.9, 2.2, 2.3, 2.9 |
| AC-3 | `opt-out-allowed` | 1.2, 1.4, 1.5, 1.9, 2.2, 2.9 |
| AC-4 | `bypass-allowed` | 1.2, 1.4, 1.9, 2.2, 2.3, 2.9 |
| AC-5 | `unreadable-allowed` | 1.2, 1.3, 1.4, 1.5, 1.9, 2.2, 2.9 |
| AC-6 | `reason-names-path` | 1.2, 1.3, 1.4, 1.5, 1.6, 1.9, 2.3, 2.9 |
| AC-7 | `same-command-add-refused` | 1.3, 1.4, 1.5, 1.9, 2.2, 2.3, 2.9 |
| AC-8 | `folder-pathspec-refused` | 1.3, 1.4, 1.5, 1.6, 1.9, 2.2, 2.3, 2.9 |
| AC-9 | `commit-pathspec-refused` | 1.3, 1.4, 1.5, 1.9, 2.2, 2.3, 2.9 |
| AC-10 | `commit-all-tracked-refused` | 1.3, 1.4, 1.5, 1.6, 1.9, 2.2, 2.3, 2.9 |
| AC-11 | `add-alone-allowed` | 1.3, 1.4, 1.5, 1.9, 2.2, 2.3, 2.9 |
| AC-12 | `unparsed-pathspec-allowed` | 1.3, 1.4, 1.5, 1.9, 2.2, 2.3, 2.9 |
| AC-13 | `plain-quoted-pathspec-refused` | 1.3, 1.4, 1.5, 1.6, 1.9, 2.2, 2.3, 2.9 |

## The how

**H-1 The predicate** (`plugins/openspec/hooks/guard.mjs`), the only product code. It replaces the
first delivery's comment, `REFUSED_MARKERS` and `stagedMarkerViolation` (right after
`testBranchViolation`) with this block; `REFUSED_MARKERS` keeps its name and value:

```js
// A refusal marker of the working tree (ADR 0055 decision 1: "It never stages that file") is never committed. A command holding a
// `git commit` is refused when a commit's index holds a path under `.claude/devkit-refused/` (staged by an earlier call), when one of
// its `git add` or `git commit` segments names such a path, that folder or `.claude` (staged by the command itself), or when a
// `git commit -a` would take a tracked one. Each segment is read in its own directory (a `cd`, a `-C`), in an opted-in project;
// anything the rule cannot read (no git, no directory, a failing git call, a variable, a glob, quoted text other than a plain
// quoted token) is allowed.
export const REFUSED_MARKERS = '.claude/devkit-refused/';
// A token wholly wrapped in matching quotes whose content holds no `$`, backtick, glob character (`*?[`), whitespace, quote,
// backslash or shell operator character: `".claude"` and `'.claude/devkit-refused/<sha>'` read as their content.
const PLAIN_QUOTED = /(?<=^|\s)(?:'([^'"\s$`*?[\\;&|<>()]*)'|"([^'"\s$`*?[\\;&|<>()]*)")(?=\s|$|[;&|])/gm;
// The command as `sanitize` gives it (here-document bodies removed, quoted text blanked), except that each plain quoted token is
// kept as its content. Only `stagedMarkerViolation` reads it, through `commandSegments`'s third parameter.
export function plainQuotesKept(cmd) {
  return withoutHeredocs(cmd).replace(PLAIN_QUOTED, (_, single, double) => single ?? double)
    .replace(/'[^']*'/g, "''").replace(/"(?:[^"\\]|\\.)*"/g, '""');
}
const MARKER_CALL = /^(?:\w+=\S*\s+)*git\s+((?:-[Cc]\s+\S+\s+)*)(add|commit)(?:\s+(.*))?$/;
// The options whose value is the next word: the long ones of each verb, and `git commit`'s short letters; a letter of
// `OPTIONAL_VALUE` takes the rest of its word and never the next one.
const VALUE_LONG = {
  add: ['--pathspec-from-file'],
  commit: ['--message', '--file', '--reuse-message', '--reedit-message', '--template', '--author', '--date', '--fixup', '--squash', '--cleanup', '--trailer', '--pathspec-from-file'],
};
const VALUE_SHORT = 'mFCct';
const OPTIONAL_VALUE = 'Su';
// The pathspecs among a `git add` or `git commit` segment's words (every word after `--`; before it, every word that is no option
// and no option's value), and whether a commit takes every tracked file (`-a`, `--all`, or `a` in a folded `-am`).
function markerCallWords(verb, words) {
  const paths = [];
  let all = false;
  let skip = false;
  let ended = false;
  for (const w of words) {
    if (skip) { skip = false; continue; }
    if (ended || !w.startsWith('-')) { paths.push(w); continue; }
    if (w === '--') { ended = true; continue; }
    if (w.startsWith('--')) {
      if (verb === 'commit' && w === '--all') all = true;
      if (VALUE_LONG[verb].includes(w)) skip = true;
      continue;
    }
    if (verb !== 'commit') continue;
    for (let i = 1; i < w.length; i += 1) {
      if (OPTIONAL_VALUE.includes(w[i])) break;
      if (VALUE_SHORT.includes(w[i])) { skip = i === w.length - 1; break; }
      if (w[i] === 'a') all = true;
    }
  }
  return { paths, all };
}
// A path, relative to the repository's top, that stages a marker: `.claude`, `.claude/devkit-refused` or a path under it.
const takesMarker = (rel) => rel === '.claude' || rel === '.claude/devkit-refused' || rel.startsWith(REFUSED_MARKERS);
export function stagedMarkerViolation(cmd, cwd) {
  const calls = [];
  for (const { text, dir } of commandSegments(cmd, cwd, plainQuotesKept)) {
    const m = MARKER_CALL.exec(text);
    if (!m) continue;
    let at = dir ?? process.cwd();
    for (const c of m[1].matchAll(/-C\s+(\S+)/g)) at = resolve(at, c[1].replace(/^~(?=\/|$)/, homedir()));
    const root = findRoot(at);
    if (!root || !optedIn(root)) continue;
    calls.push({ verb: m[2], at, ...markerCallWords(m[2], (m[3] ?? '').split(/\s+/).filter(Boolean)) });
  }
  const commits = calls.filter((c) => c.verb === 'commit');
  if (!commits.length) return null;
  const rule = `a path under ${REFUSED_MARKERS} is never committed (ADR 0055)`;
  for (const c of commits) {
    const staged = gitOut(c.at, ['diff', '--cached', '--name-only']).split('\n').filter((p) => p.startsWith(REFUSED_MARKERS));
    if (staged.length) return `a refusal marker is staged: ${staged.join(', ')}; ${rule}: unstage it with git restore --staged -- <path>`;
  }
  const named = [];
  for (const c of calls) {
    const top = c.paths.length ? gitOut(c.at, ['rev-parse', '--show-toplevel']) : '';
    if (!top) continue;
    for (const p of c.paths) {
      const rel = relative(realpathSync(top), resolve(realpathSync(c.at), p)).split(sep).join('/');
      if (takesMarker(rel) && !named.includes(p)) named.push(p);
    }
  }
  if (named.length) return `a refusal marker is staged by this command: ${named.join(', ')}; ${rule}: stage the files to commit by name, outside ${REFUSED_MARKERS}`;
  for (const c of commits) {
    const top = c.all ? gitOut(c.at, ['rev-parse', '--show-toplevel']) : '';
    const tracked = top ? gitOut(top, ['ls-files', '--', REFUSED_MARKERS]).split('\n').filter(Boolean) : [];
    if (tracked.length) return `a refusal marker is staged by git commit -a: ${tracked.join(', ')}; ${rule}: name the files to commit instead of -a`;
  }
  return null;
}
```

- The three reads run in this order and the first that finds a path gives the reason; the index
  reason is the first delivery's sentence, unchanged (T6 pins it).
- The text read resolves each pathspec from its segment's directory and takes it relative to the
  repository's top, so `./.claude/devkit-refused/`, `.claude/` and `../.claude/devkit-refused/<sha>`
  from a subfolder all reach the folder; both sides go through `realpathSync` because git gives the
  top with symlinks resolved (`/private/var` on macOS). A word the guard blanked or cannot resolve
  (`""`, `$M`, `.c*`) names no folder and passes (AC-12); a glob that begins with the folder
  (`.claude/devkit-refused/*`) is refused, as its text is under it.
- Quoted pathspecs. `commandSegments` splits `sanitize(cmd)`, and `sanitize` runs `withoutHeredocs`
  and then blanks every `'...'` to `''` and every `"..."` to `""`, so the predicate never sees a quoted
  word. The predicate passes `plainQuotesKept` as `commandSegments`'s new third parameter (H-2): it
  removes here-document bodies first, as `sanitize` does, then replaces each plain quoted token (a token
  that starts after the line's start or whitespace, ends before whitespace, the end or `;`, `&`, `|`,
  and whose content holds none of `'` `"` whitespace `$` backtick `*` `?` `[` `\` `;` `&` `|` `<` `>`
  `(` `)`) by its content, and only then blanks the remaining quoted text as `sanitize` does. Since the
  content holds no operator or whitespace, unwrapping it never changes where a segment or a word ends;
  since it holds neither quote, a plain token inside a larger quoted string leaves that string paired,
  and the larger string is still blanked. So `git add ".claude"`, `git add '<marker path>'` and
  `git commit -m x -- "<marker path>"` reach the text read as `.claude` and the path, and the reason
  names the content. A quoted token holding any excluded character (`"$M"`, `".claude/a b"`,
  `".claude/devkit-refused/*"`), and a token only partly quoted (`".claude"/devkit-refused`,
  `.claude/"devkit-refused"`), are blanked as before: the declared limit (AC-12).
- Unterminated input: a quote with no closing quote matches neither `PLAIN_QUOTED` nor `sanitize`'s
  patterns, so the word keeps its opening quote (`".claude`), resolves to no folder and is allowed; the
  shell refuses such a command anyway.
- The reason names a pathspec as written in the command (`../.claude/devkit-refused/<sha>`), each once.
- `guard.mjs` already imports `relative`, `resolve`, `sep`, `realpathSync` and `homedir`; no import
  line changes. `plainQuotesKept` is exported for T14's direct assertions; no other caller uses it.
- Parsing ends at the segment's end: `commandSegments` gives whole segments with here-documents
  removed and every quoted text but a plain quoted token blanked, so `markerCallWords` reads only
  whitespace-separated words.

**H-2 The call and the comment** (`guard.mjs`).

- `commandSegments` gains one optional parameter, the function that cleans the command, defaulting to
  `sanitize`; its first two lines become

  ```js
  export function commandSegments(cmd, cwd, clean = sanitize) {
  ```

  and `for (const seg of clean(cmd).split(/&&|\|\||[;\n]/)) {`, and its comment gains the sentence
  `` `clean` (default `sanitize`) gives the text that is split; `stagedMarkerViolation` passes `plainQuotesKept`. ``
  Every other caller passes two arguments and reads exactly as before (the test
  `commandSegments: yields text and dir per segment, following cd; bashWrites output is unchanged`
  pins it, unedited).
- The `guardBash` call of the first delivery stays as it is:
  `const why = sessionRoot && optedIn(sessionRoot) ? gitViolation(cmd) ?? testBranchViolation(cmd, input.cwd) ?? stagedMarkerViolation(cmd, input.cwd) : null;`.
  The hook's whole stderr is `devkit guard: blocked: <reason>. If you really need it, ask the user to run it.`
  and its exit 2.
- The head comment's item 3 line becomes:

  ```js
  // 3. Destructive git is refused, a `git commit` that would take a path under .claude/devkit-refused/ too (ADR 0055), and so is `node ... change-loop.mjs declare` run by a subagent:
  ```

- `DEVKIT_BYPASS=1` needs no code: the dispatch exits 0 before `guardBash` (T4).

**H-3 The documents.**

- `plugins/openspec/README.md`, the `| Any Bash command |` row:
  ``, and a `git commit` while a path under `.claude/devkit-refused/` is staged. Text inside`` becomes
  ``, and a `git commit` that would take a path under `.claude/devkit-refused/` (staged before, staged or named by the same command, or tracked under `commit -a`). Text inside``.
- `docs/openspec-flow.md`, the `| No destructive git |` row:
  ``, or a `git commit` while a path under `.claude/devkit-refused/` is staged (ADR 0055) |`` becomes
  ``, or a `git commit` that would take a path under `.claude/devkit-refused/`: staged before, staged or named by the same command, or tracked under `commit -a` (ADR 0055) |``.
- Grep at `f704d6c4` (the test files and `scripts/check.py`, for `while a path under`,
  `holding a path under`, `is staged by`, `stagedMarkerViolation`, `REFUSED_MARKERS`,
  `If you really need it`, `commandSegments(`, `plainQuotesKept`): `commandSegments` is called with two
  arguments only, in `guard.mjs` and in one test of `guard.test.mjs`, which stays green unedited; no test asserts either row or the head comment
  (`deliver-check-cli.test.mjs` matches `while a path under` in another paragraph of the flow page,
  which does not change); `delivery-models-rows.test.mjs` asserts only the
  `If you really need it, ask the user to run it.` suffix; `guard.test.mjs` T6 asserts the index
  reason and `REFUSED_MARKERS`, both unchanged. No existing test is edited.

**H-4 The tests**, all in `plugins/openspec/hooks/guard.test.mjs`, right after T6 (invariant: a
command that commits never takes a refusal marker, whether the index holds it, the command stages or
names it, or `-a` takes a tracked one, in an opted-in project, and nothing else is refused by this
rule; layer: the guard's `bash` hook, spawned as its own process by the file's `bash` helper; suite:
this file). T1 to T6 stay as they are. Fixtures: the file's `bash`, `project`, `markerRepo`, `MARKER`,
`MARKER2` and the imported `gitRepo`, `put`, `gitIn`. "Refused" is exit 2 with stderr holding the
pathspec as written; "allowed" is exit 0 with empty stderr.

| Test | What it holds | AC | On the first delivery's code |
|---|---|---|---|
| T7 | `markerRepo({ staged: ['a.txt'] })`. Refused: `git add -f ${MARKER} && git commit -m x`; `git add ${MARKER}; git commit -m x`; `git add -v -- ${MARKER} && git commit -q -m x`; from `<root>/openspec`, `git add ../${MARKER} && git commit -m x`; from a second clean `gitRepo()`, `git -C ${root} add ${MARKER} && git -C ${root} commit -m x`. The first one's stderr is exactly `devkit guard: blocked: a refusal marker is staged by this command: ${MARKER}; a path under .claude/devkit-refused/ is never committed (ADR 0055): stage the files to commit by name, outside .claude/devkit-refused/. If you really need it, ask the user to run it.\n`, ASCII only. Negative, allowed: `git add a.txt && git commit -m x` | AC-7, AC-6 | red |
| T8 | `markerRepo({ staged: ['a.txt'] })` plus `.claude/settings.json` and `.claude-other` in the tree. Refused: `git add .claude && git commit -m x`, `git add .claude/ && git commit -m x`, `git add -f ./.claude && git commit -m x`, `git add .claude/devkit-refused && git commit -m x`, `git add ./.claude/devkit-refused/ && git commit -m x`. Negatives, allowed: `git add .claude/settings.json && git commit -m x`, `git add .claude-other && git commit -m x` | AC-8 | red |
| T9 | `markerRepo({ staged: ['a.txt'] })`. Refused: `git commit -m x -- ${MARKER}`, `git commit -m x ${MARKER}`, `git commit -q -m x -- a.txt ${MARKER}`. Negatives, allowed: `git commit -m x -- a.txt`, `git commit -m ${MARKER}`, `git commit -qm ${MARKER}`, `git commit --message ${MARKER}` | AC-9 | red |
| T10 | `tracked = gitRepo({ files: { [MARKER]: 'x\n', 'a.txt': 'a\n' } })` (the marker committed), then `put(tracked, { 'a.txt': 'b\n' })`. Refused: `git commit -am x`, `git commit -a -m x`, `git commit --all -m x`, `git commit -qam x`; the first one's stderr is exactly `devkit guard: blocked: a refusal marker is staged by git commit -a: ${MARKER}; a path under .claude/devkit-refused/ is never committed (ADR 0055): name the files to commit instead of -a. If you really need it, ask the user to run it.\n`. Negatives, allowed: in `tracked`, `git commit -m x` and `git commit -uall -m x`; in `markerRepo({ staged: ['a.txt'] })` (marker untracked), `git commit -am x` | AC-10, AC-6 | red |
| T11 | `markerRepo({ staged: ['a.txt'] })`. Allowed: `git add -f ${MARKER}`, `git add .claude && git status`, `git add -f ${MARKER} && git log -1`. Then `gitIn(root, 'add', MARKER)` and refused: `git commit -m x` (the index read of the next command) | AC-11, AC-1 | green |
| T12 | `markerRepo({ staged: ['a.txt'] })`. Allowed (the declared limit): `M=${MARKER}; git add $M && git commit -m x`; `git add .c* && git commit -m x`; `git add "$M" && git commit -m x`; `git add ".claude/devkit-refused/$X" && git commit -m x`; ``git add ".claude/devkit-refused/`id`" && git commit -m x``; `git add ".claude/devkit-refused/*" && git commit -m x`; `git add ".claude/devkit-refused/x y" && git commit -m x`; `git add ".claude/devkit-refused/a;b" && git commit -m x`; `git add ".claude"/devkit-refused && git commit -m x`; `git add .claude/"devkit-refused" && git commit -m x`. Negatives, refused: `git add .claude/devkit-refused/* && git commit -m x`, `git add .claude && git commit -m x` | AC-12 | red |
| T13 | `markerRepo({ staged: ['a.txt'] })`. Allowed: `git -C ${join(root, 'missing')} add .claude && git commit -m x` and `git -C ${join(root, 'missing')} commit -am x` (the directory does not exist: `rev-parse` and `ls-files` cannot run) | AC-5 | green |
| T14 | `markerRepo({ staged: ['a.txt'] })`. Refused: `git add ".claude" && git commit -m x`, whose stderr is exactly `devkit guard: blocked: a refusal marker is staged by this command: .claude; a path under .claude/devkit-refused/ is never committed (ADR 0055): stage the files to commit by name, outside .claude/devkit-refused/. If you really need it, ask the user to run it.\n`; `git add '${MARKER}' && git commit -m x`; `git add -f "${MARKER}"; git commit -m x`; `git commit -m x -- "${MARKER}"`; `git commit -m "x" '${MARKER}'`. Negatives, allowed: `git add "a.txt" && git commit -m x`; `git commit -m ".claude"`; `git commit -m '${MARKER}'`; `git add "$M" && git commit -m x`. Direct: ``plainQuotesKept(`git add ".claude" && echo "a b"`)`` equals `git add .claude && echo ""\n`, and ``plainQuotesKept(`echo "x 'y' z"`)`` equals `echo ""\n` | AC-13, AC-6 | red |

The scratch-edit red runs (task 1.5), one per guard of H-1 and H-2, each an edit of `guard.mjs` made,
run with task 1.3's command, then undone. `Red` names the tests the run must fail; it may fail more.

| Seam | Scratch edit | Red |
|---|---|---|
| S1 the call | remove ` ?? stagedMarkerViolation(cmd, input.cwd)` from `guardBash` | T1, T6, T7, T8, T9, T10 |
| S2 the commit match | `(add\|commit)` in `MARKER_CALL` becomes `(add\|commitx)` | T1, T6, T7, T8, T9, T10 |
| S3 the index's path filter | in the index read, `.filter((p) => p.startsWith(REFUSED_MARKERS))` becomes `.filter(() => false)` | T1, T6 |
| S4 the segment's directory | the `for (const c of m[1].matchAll(...))` line removed | T1, T5 |
| S5 the segment's opt-in | `if (!root \|\| !optedIn(root)) continue;` becomes `if (!root) continue;` | T3 |
| S6 the index, not the tree | `['diff', '--cached', '--name-only']` becomes `['ls-files', '--cached', '--others']` | T2 |
| S7 an unreadable index | `gitOut(c.at, ['diff', '--cached', '--name-only'])` becomes `execGit(['-C', c.at, 'diff', '--cached', '--name-only'], { encoding: 'utf8' })` | T5 |
| S8 the add segments | `(add\|commit)` in `MARKER_CALL` becomes `(commit)` | T7, T8 |
| S9 the pathspec's resolution | `relative(realpathSync(top), resolve(realpathSync(c.at), p)).split(sep).join('/')` becomes `p` | T7, T8 |
| S10 the folder and `.claude` | `takesMarker` becomes `(rel) => rel.startsWith(REFUSED_MARKERS)` | T8 |
| S11 the `.claude` boundary | `rel === '.claude'` becomes `rel.startsWith('.claude')` | T8 |
| S12 a commit in the command | `if (!commits.length) return null;` removed | T11 |
| S13 a short option's value | `skip = i === w.length - 1;` becomes `skip = false;` | T9 |
| S14 a long option's value | `if (VALUE_LONG[verb].includes(w)) skip = true;` removed | T9 |
| S15 the paths after `--` | `if (w === '--') { ended = true; continue; }` becomes `if (w === '--') break;` | T9 |
| S16 a folded `-a` | `if (w[i] === 'a') all = true;` removed | T10 |
| S17 `--all` | `w === '--all'` becomes `w === '--allx'` | T10 |
| S18 an optional value letter | `if (OPTIONAL_VALUE.includes(w[i])) break;` removed | T10 |
| S19 the tracked read | `['ls-files', '--', REFUSED_MARKERS]` becomes `['ls-files', '--others', '--', REFUSED_MARKERS]` | T10 |
| S20 an unreadable top | `if (!top) continue;` removed | T13 |
| S21 the quote-keeping text | `commandSegments(cmd, cwd, plainQuotesKept)` becomes `commandSegments(cmd, cwd)` | T14 |
| S22 the unwrap itself | `(_, single, double) => single ?? double` becomes `(m) => m` | T14 |
| S23 no glob inside | `*?[` removed from both classes of `PLAIN_QUOTED` | T12 |
| S24 no whitespace inside | `\s` removed from both classes of `PLAIN_QUOTED` (the lookarounds keep theirs) | T12 |
| S25 no `$` inside | `$` removed from both classes of `PLAIN_QUOTED` | T12 |
| S26 no backtick inside | the backtick removed from both classes of `PLAIN_QUOTED` | T12 |
| S27 no shell operator inside | `\\;&\|<>()` removed from both classes of `PLAIN_QUOTED` | T12 |
| S28 a whole token, its start | `(?<=^\|\s)` removed from `PLAIN_QUOTED` | T12 |
| S29 a whole token, its end | `(?=\s\|$\|[;&\|])` removed from `PLAIN_QUOTED` | T12 |
| S30 the rest still blanked | in `plainQuotesKept`, the two `.replace(...)` calls after the unwrap removed | T14 |

The bypass (T4) is the dispatch's, which this change does not edit, so it has no seam of its own. The
declared limit (T12) is pinned by its allowed half; each character class that keeps a quoted token
blanked is a guard with its own seam (S23 to S29). S30 is red through T14's direct assertion
(`echo "a b"` must still read `echo ""`).

**H-5 Estimate and risks.** The round-1 fix with the quoted pathspec: optimistic 3 h, likely 5 h,
pessimistic 7 h (the first delivery's 2.5 h are spent and not counted).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-4 T7 to T14, red run | 1 | Testing | LOW |
| H-1, H-2 predicate, quote-keeping text, `commandSegments` parameter, comment, green run | 1 | Core | MEDIUM |
| Seam runs S1 to S30 | 1.25 | Testing | LOW |
| H-3 documents | 0.25 | Documentation | LOW |
| Base merge, real git and real run of the hook | 0.75 | Integration | MEDIUM |
| Gates 1.9 and 2.9 | 0.75 | Testing | MEDIUM |

- The fake git answers `rev-parse --show-toplevel` from a subfolder, or `ls-files -- <folder>/`,
  differently from real git (LOW × MEDIUM): tasks 2.2 and 2.3 run T1 to T13 and the hook on real
  git; a difference stops the task (the fake is not edited).
- `PLAIN_QUOTED` reads a token the shell would read differently (LOW × MEDIUM): its content excludes
  every character that changes a word or a segment in the shell (quotes, backslash, whitespace,
  operators, `$`, backtick, globs), so the unwrapped word is the word the shell passes to git; T14's
  direct assertions and S27 to S30 pin it.
- The text read refuses a command a project needs (`git add .claude && git commit` where `.claude/`
  holds tracked settings) (MEDIUM × LOW): accepted and declared in `proposal.md`; the files are staged
  by name or with `DEVKIT_BYPASS=1`.
- A reviewer of round 2 asks for a form the plan declares as a limit (`git add -u`, `./` as the top,
  pathspec magic) (MEDIUM × LOW): each is in `proposal.md`'s accepted limits with its reason; a new
  form is a plan revision, not a fix.
- The evidence gate selects every test `guard.mjs` maps to (65 files, slow ones among them) (HIGH ×
  LOW): it runs once, in the background, in a granted slot, after the last base merge.
- `origin/main` moved to `ee5eec8f` (train 100) and changed `docs/openspec-flow.md` outside the row H-3
  edits (LOW × LOW): task 2.1 merges it before the evidence gate.
- Assumption: `gitRepo({ files })` commits the marker, so `git ls-files -- .claude/devkit-refused/` at
  the top lists it in both git modes (source: `test-fixtures.mjs` `gitRepo`; `scripts/git-fake.mjs`
  `cmdLsFiles` with pathspecs).
- Assumption: a directory that does not exist makes `git -C <dir> ...` fail, so `gitOut` gives `''`
  (source: `guard.mjs` `gitOut`; S7 and S20 prove the guards that let it through).

## 1. The rule, its tests and its documents (phase 1)

- [x] 1.1 Conductor: after the plan approval, `git fetch origin main && git merge origin/main` in the worktree (the overlap with `guard-test-write-before-approval` on `guard.mjs` and `guard.test.mjs`). Check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `git status --short` is clean; a conflict goes to the implementer before task 1.2. (AC-1 to AC-6)
- [x] 1.2 Write `MARKER`, `MARKER2`, `markerRepo` and T1 to T6 of H-4 in `plugins/openspec/hooks/guard.test.mjs`. Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^refused-folder-not-staged" plugins/openspec/hooks/guard.test.mjs` fails T1, T4 and T6 and passes T2, T3 and T5; `git diff --stat` lists only `guard.test.mjs` outside the change folder; output saved as `proof/1.2-red.txt`. (AC-1 to AC-6)
- [x] 1.3 Write T7 to T14 of H-4 in `plugins/openspec/hooks/guard.test.mjs`, after T6, with `guard.mjs` as committed at `f704d6c4` (the first delivery's index-only rule). Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^refused-folder-not-staged" plugins/openspec/hooks/guard.test.mjs` fails T7, T8, T9, T10, T12 and T14 and passes T1 to T6, T11 and T13, as H-4's last column says (T14 fails first on the missing `plainQuotesKept` export); `git diff --stat` lists only `guard.test.mjs` outside the change folder; output saved as `proof/r2-1.3-red.txt`. (AC-5 to AC-13)
- [x] 1.4 Implement H-1 and H-2 in `plugins/openspec/hooks/guard.mjs`. Check: task 1.3's command passes T1 to T14; `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` passes; `git diff origin/main -- plugins/openspec/hooks/guard.mjs` holds only H-1's block, H-2's `commandSegments` parameter (its signature, its `clean(cmd)` and one comment sentence), call and comment lines, no import line and nothing in `GIT_RULES`, `gitViolation`, `testBranchViolation`, `sanitize` or `withoutHeredocs`; output saved as `proof/r2-1.4-green.txt`. (AC-1 to AC-13)
- [x] 1.5 Run the thirty scratch-edit red runs S1 to S30 of H-4's second table, one at a time, each with task 1.3's command. Check: each run fails every test its row's `Red` column names (it may fail more); after each, `git diff -- plugins/openspec/hooks/guard.mjs | sha256sum` equals the value taken right after task 1.4; each output saved as `proof/r2-1.5-S<n>.txt` and all thirty, each under a `== S<n>` line, as `proof/r2-1.5-seams.txt`. (AC-1 to AC-3, AC-5 to AC-13)
- [x] 1.6 Edit `plugins/openspec/README.md` and `docs/openspec-flow.md` as H-3 says. Check: `python3 scripts/check.py` exits 0; ``grep -F -c 'git commit` that would take a path under `.claude/devkit-refused/`' plugins/openspec/README.md docs/openspec-flow.md`` gives 1 for each file and ``grep -F -c 'git commit` while a path under `.claude/devkit-refused/` is staged' plugins/openspec/README.md docs/openspec-flow.md`` gives 0 for each. (AC-6, AC-8, AC-10, AC-13)
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct && python3 scripts/check.py` green (AC-1 to AC-13), with no `selected the whole suite` line; output saved as `proof/r2-gate-1.txt`.

## 2. Real git and the evidence gate (phase 2)

- [x] 2.1 Conductor: merge `origin/main` (at `ee5eec8f` or later) right before task 2.9, and again whenever the loop says a base merge is due. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0; when the merge brought `guard.mjs`, `guard.test.mjs`, `plugins/openspec/README.md` or `docs/openspec-flow.md`, task 1.3's command (now green) is run again and saved as `proof/r2-2.1-after-merge.txt`, and the H-3 rows are checked again with task 1.6's greps. (AC-1 to AC-13)
- [x] 2.2 Run T1 to T14 on real git: `DEVKIT_SUITE_GIT=real env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^refused-folder-not-staged" plugins/openspec/hooks/guard.test.mjs`. Check: it passes the fourteen tests; output saved as `proof/r2-2.2-real-git.txt`. (AC-1 to AC-5, AC-7 to AC-13)
- [ ] 2.3 Run the hook by hand on real git in a scratch opted-in repository (`schema: devkit-lite`) under `/var/tmp`, created with `mktemp -d` and removed after, feeding `node plugins/openspec/hooks/guard.mjs bash` one PreToolUse JSON per case, as `proof/real-run-hook.txt` of the first delivery did: (1) marker untracked, `a.txt` staged, `git commit -m x`; (2) `git add -f <marker> && git commit -m x`; (3) `git add .claude && git commit -m x`; (4) `git commit -m x -- <marker>`; (5) the marker committed, `git commit -am x`; (6) no marker tracked, `git commit -am x`; (7) `git add -f <marker>` alone; (8) `git add ".claude" && git commit -m x`; (9) case 2 with `DEVKIT_BYPASS=1` in the hook's env; (10) `git add '<marker>' && git commit -m x`; (11) `git add "$M" && git commit -m x`. Check: exit codes 0, 2, 2, 2, 2, 0, 0, 2, 0, 2, 0 in that order, each refusal's stderr one of H-1's three sentences naming the path; `git status --porcelain` of the scratch repository recorded before each case; no `/home/` path in the file; output saved as `proof/r2-real-run-hook.txt`. (AC-1, AC-2, AC-4, AC-6 to AC-13)
- [x] 2.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files && python3 scripts/check.py` green (AC-1 to AC-13), with no `selected the whole suite` line. This is the evidence gate, run after the last merge of the base; output saved as `proof/r2-gate-2.txt`.

## Workflow follow-up

- `evidence.md` is written again by the pr-verifier from the `r2-` runs only (one row per AC-1 to
  AC-13, one per gate part), before review round 2; its rows for the first delivery's runs are
  replaced, not kept beside them.
- After the reviews, the delivery writes the release from `release.md` at the merge (ADR 0034).
- Archive the change after the train that carries it merges; the archive syncs the delta into
  `openspec/specs/commit-attribution/spec.md`.
- The accepted limits of `proposal.md` `## Workflow follow-up` go to the retro.
