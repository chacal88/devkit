<!-- devkit-stage tasks result=passed attempt=1 commit=0712f742614410be23ea95100314a1acdedcd430 -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `guard-other-modes-crash` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to
H-8) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a ([proposal.md](proposal.md),
[requirements.md](requirements.md), [release.md](release.md), [decisions.md](decisions.md), ADR
[guard-edit-agent-crash-fails-closed]). Plan base: `0712f742` on `main` `9e941496` (train 136). Revised on
2026-12-14 for the findings of review round 1 (H-9, tasks 1.12 to 1.17), on the branch at `ef8fdf1f`,
which holds `main` at `0390a133` (train 148). Revised again on 2026-12-15 for the finding of the
implementer of 1.12 (the second revision of H-9, task 1.18), on the branch at `186554f0`.

The plan files (`proposal.md`, the four `specs/*/spec.md`, `tasks.md`, `release.md`, `decisions.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks. Each task's box is ticked in
this `tasks.md` when the task is done, and the loop reads the ticks here. A tick does not make the
approval stale; any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/guard-other-modes-crash/`
the files edited are `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/guard.test.mjs`,
`plugins/openspec/hooks/guard-pr-merge.test.mjs` and `docs/openspec-flow.md`. The ADR file
`docs/adr/guard-edit-agent-crash-fails-closed.md` and `decisions.md` are the adr-author's. These
tasks do not write them, and none numbers the record: the delivery does that at the merge (ADR 0034).
No test file is added or moved, so `scripts/test-map.json` is not edited (`guard.mjs` maps both test
files as `direct` entries; checked). No task bumps a version or edits a `CHANGELOG.md` line or a CI pin:
`release.md` carries the release. Another change is adding tests to `guard.test.mjs`. So every new test
goes in a `describe` block of its own, at the end of the area named in H-7, and the one import line
gains `describe` (`import { test, describe } from 'node:test';`, in both test files).

Test runs. Every task that runs a test (1.3, 1.5, 1.6, 1.9, 1.13 to 1.16) is the conducting session's. It runs only
after a suite slot is granted to the session. The tdd-implementer runs no test and leaves those tasks
to the session. Every run is `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs ... --concurrency=3`,
after `mkdir -p /var/tmp/gp`. It runs on the fake git, as a background command of the tool, never with
a shell `&` and never as a bare `node --test`. Before a run, the session checks that
`/var/tmp/devkit-suite/whole-suite.lock` does not exist and waits while it does. It checks again after
the run, and runs the step again once the lock is gone if the lock appeared meanwhile. A filtered run
below is `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs <file> --test-name-pattern="^guard-other-modes-crash" --concurrency=3`.
A run's output saved under `proof/` keeps only the command, `git rev-parse HEAD` and the extracted
lines: each `selected` line, each failing test's name with its assertion line, the `suite:` line and
the exit line. No raw log goes there. Before the first commit, `grep -rn "/Users/\|/home/" proof/`
prints nothing. No test was run while this plan was written. Every "red at the base" below is read
from the code, and task 1.3 proves it.

## The how

**H-1 The crash rule** (`guard.mjs`, AC-8 to AC-10). The function `bashCrashExit(input)` is renamed
`crashExit(input)`, with the same body. Its comment becomes: "The exit code of a crash of `bash`, `edit`
or `agent` (docs/adr/0058-guard-bash-crash-fails-closed.md, docs/adr/guard-edit-agent-crash-fails-closed.md):
2, which blocks the call, in a session's project that opted in or where that cannot be told; 1 where it
clearly did not. It never throws." In the `isMain()` dispatch, the `edit` line and the `bash` block become
one branch over a table defined just above the dispatch:
`const CRASH_GUARDED = { edit: guardEdit, bash: guardBash, agent: (input) => lock('agent', input) };`.
The branch is `else if (Object.hasOwn(CRASH_GUARDED, mode)) { const input = readStdin(); Promise.resolve().then(() => CRASH_GUARDED[mode](input)).then(() => process.exit(process.exitCode || 0)).catch((err) => { process.stderr.write(`devkit guard: ${err?.message ?? err}\n`); process.exit(crashExit(input)); }); }`.
It stands where the `edit` line stood, after the `DEVKIT_BYPASS` line, so the bypass still exits first.
`agent` never reaches the `LOCKS` line again; `stop` and `subagent-stop` still do, unchanged. `ask`,
`session` and `ci` are unchanged. The chain awaits `lock`'s promise, so a refusal after the loop's
dynamic import still exits 2 through `block`. The inner catches of `lock`, `ask` and
`siblingApprovalViolation` are untouched (ADR 0011). The header paragraph's last sentence ("A crash of
`bash` itself exits 2 ...") becomes: "A crash of `bash`, `edit` or `agent` itself exits 2 unless the
session's project clearly did not opt in (docs/adr/0058-guard-bash-crash-fails-closed.md,
docs/adr/guard-edit-agent-crash-fails-closed.md); `ask` lets the question through on any error of its
own." In `guard.test.mjs`, the eight `Layer:` comment lines that say `bashCrashExit` say `crashExit`.
No test asserts the old name or the header sentence (checked with `grep -rn bashCrashExit` and
`grep -rn "A crash of \`bash\`"` over `plugins` and `scripts`). Invariant: a crash the guard did not
catch never lets an edit or a hand-off run unguarded in a devkit project. Layer: the dispatch of
`guard.mjs`. Suite: `guard`.

**H-2 Shell destinations** (`guard.mjs#bashWrites`, AC-1). Two edits, the redirection and `tee`
captures unchanged:

- `bashWrites` calls `commandSegments(cmd, cwd, (c) => joinContinued(sanitize(c)))`. The new
  module-level `joinContinued(text)` joins each `\` that ends a line to the next line.
  A line that holds a `#` starting a word before that `\` is left as it is. A here-document body is
  gone before the join (`sanitize` removes it), so a body line ending in `\` never swallows its
  terminator. A comment ending in `\` does not continue in the shell, so it is not joined either.
  (Correction of the brief: joining before segmenting with no comment check would hide the command
  after such a comment; and joining the raw text, as `prMergeCalls` does today, breaks here-document
  detection.)
- The destination words are `destinationWords(text)`: `groupsAsWords(text).replace(REDIRECTION, ' ')`,
  cut at the first `|` or `&` not after a `\`, cut at the first word that starts with `#`, then split on
  white space. `words[0]` and `words[words.length - 1]` come from them; the `inPlace` test reads them too.
  `REDIRECTION` is the file's existing pattern, and it removes `>|` whole.
- The new module-level `groupsAsWords(text)`, beside `substitutionsAsWords`, gives each group the
  word part `$`: from `$(`, `<(` or `>(` to its matching `)`, from `${` to its matching `}` (one depth
  count over `(`, `{` and `)`, `}`, so `$((1|2))` and `$(cat <(ls | head))` are one group), and from a
  backtick to the next one; an unclosed group takes the rest, as in `substitutionsAsWords`. A `|`, `&`
  or `#` inside a group so ends no word, and `REDIRECTION` never reads `<(` or `>(`. The word `$` is no
  destination: the final filter drops a target holding `$`. `ownWords` keeps `substitutionsAsWords`,
  unchanged. (Correction of the approved H-2, found by the implementer: cutting the raw text cut inside
  a group, so eight commands whose `src/a.ts` the base judged gave no destination or a junk word; the
  base split on white space only.)

A word "starts" with `#` when the `#` is at the start of the text or follows white space or one of
`;&|()`. That one predicate, `COMMENT_START = /(^|[\s;&|()])#/`, is shared by H-2 and H-5. Invariant: a
destination is a path the command itself writes. Layer: `bashWrites`. Suite: `guard`. Revised in review
round 1 by H-9: the quotes are blanked by `blankQuotes`, a line continues only on an odd number of `\`,
joined with nothing between, and a command the reader is not sure of gets the base's destinations as well.
Revised again by H-9 (task 1.18): the words are not cut at the first `|` or `&` but split there, and each
piece is read as a command of its own; a segment that holds `&>`, `>|` or a `>&` before a word is unsure.

**H-3 The sibling reason and the archive exemption** (`guard.mjs#siblingApprovalViolation`, AC-2,
AC-3). The returned reason becomes `${why} The change is in the sibling worktree ${path}. Judged: ${rel}.`
`rel` is the target's path under `root`. For the unreadable patch the call already passes the phrase
`the files this patch writes`, so it reads `Judged: the files this patch writes.` After the
`adr-author` line and before the worktree listing, the function adds:
`const archiving = archiveBranchChange(root, gitBranch(root)); if (archiving !== null && archivedIds(root).includes(archiving)) return null;`.
This reuses the existing anchored pattern `^chore\/archive-(.+)$`, and the second test makes the
exemption hold only for an archived id when the function is called directly. The branch is the
checkout's own git branch, not `DEVKIT_BRANCH`. The `$` of that pattern cannot be pinned by a test:
`(.+)` is greedy and a branch name holds no newline, so the pattern matches the same without it.
`sibRefusal` (in `guard.test.mjs`) still matches, because its tail `in the sibling worktree \S*/feat\b`
is followed by `.`. No other test or document pins the reason (checked with
`grep -rn "sibling worktree"`). Invariant: a checkout archiving its own change is not held by another
change's plan. Layer: `siblingApprovalViolation`. Suite: `guard`.

**H-4 Repository forms** (`guard.mjs#PR_MERGE`, `prMergeCall`, `prMergeCalls`, AC-4). `PR_MERGE`
becomes `\bgh(?:\s+REPO_OPT)*\s+pr(?:\s+REPO_OPT)*\s+merge(?=\s|$)`, where `REPO_OPT` is
`(?:-R(?:=|\s+)?|--repo(?:=|\s+))(?:\$\([^()]*\)|`[^`]*`|`(?![^`]*`)|[^\s;&|<>()`])+`: a `$( )`
group that holds no parenthesis and a backtick group are part of the value, spaces included, so
`gh -R $(cmd) pr merge 7` and ``gh -R `git config x` pr merge 7`` match. The class excludes the
backtick and the third alternative takes only an unclosed one (no backtick after it in the text), so
each backtick has one reading: with a class that also takes the backtick, a failing match over a run of
backtick groups backtracks exponentially (measured by the conducting session on `prMergeCall`: 20
`` `a` `` groups 0.7 s, 24 empty pairs 12 s). An unclosed backtick, ``gh -R `abc pr merge 7``, is still
part of the value and not plain; a backtick that a later one closes is a group, as the shell pairs them. Every group is non-capturing,
because `prMergeCalls` splits on a lookahead built from `PR_MERGE.source`, and a capturing group would
put its text into the split's result. The new module-level `closedGroupsAsWords(text)` gives each
closed `$( )` group (nested parentheses counted) and each closed backtick group the word part `$`, and
leaves an unclosed one as written. The repository before `merge` is read by a word walk over
`closedGroupsAsWords` of the matched text (`-R`/`--repo` apart, attached or with `=`; the last one
wins), so a value with spaces is the one word `$` and a `-R` inside a substitution is no option.
`prMergeCall(text, before = '')` gains the text of the segment before the match. `commandBefore`
reads `before` through `closedGroupsAsWords` first: an unclosed group stays, so
`echo $(gh pr merge 7)` is still cut after its `$(` and judged (P10), which `substitutionsAsWords`,
taking an unclosed group whole, would hide. Then `before` is cut after the last `|`, `&`, `(`, `)`,
backtick or `$(`. Its leading `NAME=value` words are the assignments, and a `GH_REPO=<v>` among them
is the fallback repository: ``GH_REPO=`git config x` `` and `GH_REPO=$(a $(b))` read as `GH_REPO=$`
(today `commandBefore` splits `before` at the backtick or the parenthesis and finds no assignment).
The repository is the post-`merge` value, else the pre-`merge` value, else `GH_REPO`. The `notPlain`
check reads the chosen value, so a quoted, variable or substituted value stays unreadable, before
`merge` and in `GH_REPO=` as after it. Limits, left as at the base: before `merge`, a substitution
that holds `;`, `&&`, `||` or a new line is not read, because `commandSegments` splits the command
there first (with `-R` or `--repo` no merge is read, with `GH_REPO=` the merge is judged with no
repository); and a `-R` or `--repo` value before `merge` whose `$( )` holds a parenthesis (a nested
`$( )`, a `<( )`) matches no merge. (Correction of the approved H-4, found by the implementer and the
coordinator: `GH_REPO=$(cmd)` and ``GH_REPO=`cmd` `` were read as no repository, and `-R $(cmd)` or a
backtick value holding a space before `merge` matched no merge; and the first fix's class, which took
the backtick too, backtracked exponentially.)
`prMergeCalls` iterates the matches of a global copy of `PR_MERGE` over each segment. It passes
`prMergeCall(text.slice(at, next), text.slice(0, at))`. The return shape `{ selector, repo, unreadable }`
is unchanged, so the existing `AC-5 prMergeCall:` rows hold. Revised in review round 1 by H-9: `REPO_OPT` begins `-R(?:=|\s+|(?!=))`, and `commandBefore`
skips a reserved word that starts the simple command (`then`, `{`, ...) before the assignments. Invariant: the repository `gh` would merge
in is the one judged. Layer: `prMergeCall`. Suite: `guard-pr-merge`.

**H-5 Words that merge nothing** (AC-5). In `prMergeCall`: an own word (`ownWords`, not consumed as an
option's value) equal to `--help` or `-h` returns null. When the first non-assignment word of the cut
`before` (H-4) is `echo` or `printf`, and the call's own text holds no `|`, the call also returns null.
`prMergeCalls` cleans the command with
`(c) => joinContinued(withoutComments(sanitize(c)))`, replacing today's raw
`cmd.replace(/\\\r?\n/g, ' ')`. `withoutComments` cuts each line at its first `COMMENT_START` (H-2) and
keeps the matched separator. It runs after quotes are blanked and before continued lines are joined,
and `commandSegments` splits on `;` after that. A comment that ends in `\` therefore does not continue
into the next line, and a `;` inside a comment splits nothing. Revised in review round 1 by H-9: the quotes are blanked by `blankQuotes`, and the
`--help`, `-h`, `echo`, `printf` and comment readings apply only to a command the reader is sure of; any
other command is read from the base's segments with every merge judged. Invariant: only a merge the shell would
run is judged. Layer: `prMergeCall`, `prMergeCalls`. Suite: `guard-pr-merge`.

**H-6 Remote forms and one bound** (AC-6, AC-7).

- `REMOTE_URL` becomes
  `/^(?:(?:ssh|https):\/\/[^/]+\/|(?:[^@/:\s]+@)?[^/:\s]+:)([^/]+)\/([^/]+?)(?:\.git)?\/?$/`. The
  short form takes any user or none and never a `scheme://`, because the owner group cannot start
  with `/`; no lookahead is needed. The folder remote and the longer-path remote of the existing
  tests still name none.
- `boundedGhRunner(totalMs = 6000, { spawn = spawnSync, now = Date.now } = {})` is exported. It
  replaces the constant `ghRunner`. It returns `(dir, args) => ...` with a deadline fixed when the
  runner is made: each call gets `timeout: deadline - now()`. When that is `<= 0`, the call returns
  `{ error: Object.assign(new Error('gh pr view timed out'), { code: 'ETIMEDOUT' }), status: null, stdout: '', stderr: '' }`
  without spawning, because `spawnSync`'s `timeout: 0` means no bound.
- `releaseMergeProblem`'s seam stays as `{ gh = boundedGhRunner(), load }`, a fresh 6 s per direct
  call. `judgeLate` makes one runner before its loop and passes `{ gh }` to every
  `releaseMergeProblem` of the command. `viewPullRequest`'s reason
  `gh pr view timed out after 6 s` is unchanged.

Invariant: the merge rule never outlives the hook's 10 s. Layer: `namesAnotherRepository`,
`boundedGhRunner`, `judgeLate`. Suite: `guard-pr-merge`.

**H-7 The tests.** New `describe` blocks only. Every test name starts `guard-other-modes-crash AC-<n>`.

- `guard.test.mjs`, after the last `guard bash dispatch:` test (the declared limit): `describe('guard-other-modes-crash AC-8 AC-9 AC-10 edit, agent and ask dispatch')`, T9 to T19.
- `guard.test.mjs`, after `${SIB} AC-4 siblingApprovalViolation returns null for a path outside code`:
  `describe('guard-other-modes-crash AC-1 shell destinations')` (T1 to T4, T20, T21 to T26, then T29 after T26),
  `describe('guard-other-modes-crash AC-2 the sibling reason')` (T5) and
  `describe('guard-other-modes-crash AC-3 an archive branch')` (T6 to T8, T27, T28). They use `siblingWorld`,
  `sibRefusal`, `editAt` and `bashAt`. `<out>` is a `tmpFolder('devkit-out-')`, outside the repository.
- `guard-pr-merge.test.mjs`, after the remote tests (after `AC-4 a URL with ${what} cannot be read and is judged`): `describe('guard-other-modes-crash AC-6 remote forms')` (P1 to P5).
- `guard-pr-merge.test.mjs`, at the end of the file: `describe('guard-other-modes-crash AC-4 repository forms')` (P6 to P8, P14 to P16, P21, P23, P24), `describe('guard-other-modes-crash AC-5 words that merge nothing')` (P9 to P11, P17 to P20, P22) and `describe('guard-other-modes-crash AC-7 one bound')` (P12, P13).

| AC | Variant | Test (and what it asserts) |
|---|---|---|
| AC-1 | `cp` and `sed -i`, each with `2>/dev/null`, `2>&1`, `\| cat`, `&`, `# copy it`, a continued line | T1 `guard-other-modes-crash AC-1 bashWrites: shell syntax after a destination is no destination`: asserts each of the 12 commands gives `['/x/body.md']` (cwd `/r`) |
| AC-1 | the same commands, run by the hook beside a sibling's unapproved change | T4 `guard-other-modes-crash AC-1 hook: each command into an outside file passes and into src/a.ts is refused`: asserts each of the 12 exits 0 into `<out>/body.md`, and exits 2 matching `sibRefusal('missing')` into `<other>/src/a.ts` |
| AC-1 | an escaped `&` and a `#` inside a word are no cut | T2 `guard-other-modes-crash AC-1 bashWrites: an escaped & and a # inside a word stay in the destination`: asserts `cp a b#c` → `['/r/b#c']` and `touch a\&b` → `['/r/a\&b']` |
| AC-1 | a comment line or a here-document line ending in `\` | T3 `guard-other-modes-crash AC-1 bashWrites: a comment or a here-document line ending in a backslash does not swallow the next command`: asserts `cp a b # note \` then `cp c src/d.js` → `['/r/b', '/r/src/d.js']`, and the here-document command → `['/r/a.md', '/r/src/d.js']` |
| AC-1 | a `\|`, `&` or `#` inside `$( )`, backticks, `<( )`, `>( )`, nested, `$(( ))`, `${ }`; a `\|` after the group | T20 `guard-other-modes-crash AC-1 bashWrites: a pipe, an & or a # inside a substitution or an expansion ends no word`: asserts each of the 9 commands of the spec scenario (``cp `a # b` src/a.ts`` among them, by 1.11) gives `['/r/src/a.ts']` (cwd `/r`), and the negative `cp $(ls \| head -1) /x/body.md \| cat` gives `['/x/body.md', '/r/cat']`: the new reading's `/x/body.md` (a `\|` after the group still ends the words) and, as the command holds a substitution, the base's last word (H-9). Review round 1 edits this one assertion; its invariant: a `\|` after a group still ends the words, and a command with a group is judged by the base's word too; layer `bashWrites`; suite `guard` |
| AC-1 | a `\` escape before a `#`, a backtick, a `$` or a `${` | T21 `guard-other-modes-crash AC-1 bashWrites: a command with a backslash escape is judged by the base's destination too`: asserts that each of `cp a\ #1 src/a.ts`, ``cp \`x src/a.ts``, `cp \${x src/a.ts`, ``cp a\`b src/a.ts`` and `cp a\$( src/a.ts` gives a list holding `/r/src/a.ts` (cwd `/r`), and last the negative `cp a.txt /x/body.md 2>/dev/null` gives `['/x/body.md']` |
| AC-1 | a group the reader may misread: `${f%(*}`, `${x//(/_}`, an unclosed backtick, an unclosed `$(` | T22 `guard-other-modes-crash AC-1 bashWrites: a command with a substitution or an expansion is judged by the base's destination too`: asserts that each of `cp ${f%(*} src/a.ts`, `cp ${x//(/_} src/a.ts`, ``cp `x src/a.ts`` and `cp $(x src/a.ts` gives a list holding `/r/src/a.ts`, and last the negative `cp a.txt /x/body.md \| cat` gives `['/x/body.md']` |
| AC-1 | a single-quoted string that holds a `"` | T23 `guard-other-modes-crash AC-1 bashWrites: a single-quoted string holding a double quote is judged by the base's destination too`: asserts that `cp "a'b" 'c' "d # e" src/a.ts` gives a list holding `/r/src/a.ts`, and last the negative `sed -i '' 's/a/b/' /x/body.md 2>/dev/null` gives `['/x/body.md']` |
| AC-1 | a double-quoted string that holds a substitution | T24 `guard-other-modes-crash AC-1 bashWrites: a double-quoted string holding a substitution is judged by the base's destination too`: asserts that `cp "$(a "x \| y")" src/a.ts` gives a list holding `/r/src/a.ts`, and last the negative `cp "$SCRATCH"/a.js /x/body.md 2>/dev/null` gives `['/x/body.md']` |
| AC-1 | a continued line, joined with nothing | T25 `guard-other-modes-crash AC-1 bashWrites: a continued line is joined to the next with nothing between`: asserts that a line `cp x /w/src\` followed by a line `/a.ts` gives `['/w/src/a.ts']`, and a line `cp a.txt \` followed by a line `/x/body.md` gives `['/x/body.md']` |
| AC-1 | an even number of `\` at a line end | T26 `guard-other-modes-crash AC-1 bashWrites: a line ending in an escaped backslash does not continue`: asserts that a line `echo a\\` followed by a line `cp x src/a.ts` gives a list holding `/r/src/a.ts`, and last the negative, a line `echo a\` followed by a line `cp x src/a.ts`, gives `[]` (one `\` continues the line, so `cp` is a word of `echo`) |
| AC-1 | a second destination command after `&`, `\|` or `\|&`; a redirection the base's capture misses (`&>`, `>\|`, `>&` before a word) | T29 `guard-other-modes-crash AC-1 bashWrites: a command after a pipe or an & is read as a command of its own`: asserts each of the 4 commands of the first variant (cwd `/r`, deep equal): `touch a & touch src/x.ts` → `['/r/a', '/r/src/x.ts']`, and `cp a b & cp c src/d.js`, `cp a b \| cp c src/d.js` and `cp a b \|& cp c src/d.js` → `['/r/b', '/r/src/d.js']`; asserts each of the 3 commands of the second, `cp a /x/b &>src/x.ts`, `cp a /x/b >\|src/x.ts` and `cp a /x/b >&src/x.ts`, gives a list holding `/x/b` and the base's last word as written (`/r/&>src/x.ts`, `/r/>\|src/x.ts`, `/r/>&src/x.ts`); and last the negative `cp a.txt /x/body.md 2>&1 \| cat &` gives `['/x/body.md']` (AC-1's `2>&1`, `\| cat` and `&` add nothing). Invariant: a sure command is judged on every destination the base judged, but for AC-1's syntax after a destination; layer `bashWrites`; suite `guard` |
| AC-1 | the existing destinations | `bashWrites finds redirections, tee, sed -i, cp/mv` and `commandSegments: yields text and dir per segment, following cd; bashWrites output is unchanged`, unchanged |
| AC-2 | an edit, a shell write, an unreadable patch | T5 `guard-other-modes-crash AC-2 the refusal names the judged path, for an edit, a shell write and an unreadable patch`: asserts each (`Judged: src/a.ts.` twice, `Judged: the files this patch writes.`) and `sibRefusal('missing')` |
| AC-3 | on `chore/archive-old` with `old` archived | T6 `guard-other-modes-crash AC-3 on chore/archive-old with old archived an edit and a shell write of src/a.ts pass`: asserts each |
| AC-3 | on `chore/archive-old` with no `old` archived | T7 `guard-other-modes-crash AC-3 on chore/archive-old with no old archived the write is refused` |
| AC-3 | another branch with `old` archived | T8 `guard-other-modes-crash AC-3 on other and on wip/chore/archive-old with old archived the write is refused`: asserts each (the second fails without the `^` of the reused pattern) |
| AC-3 | the branch is the checkout's own git branch, not `DEVKIT_BRANCH` | T27 `guard-other-modes-crash AC-3 siblingApprovalViolation reads the checkout's own git branch, not DEVKIT_BRANCH`: a direct call with `process.env.DEVKIT_BRANCH` set and restored in a `finally`; asserts that on `other` with `old` archived and `DEVKIT_BRANCH=chore/archive-old` it returns a reason matching `sibRefusal('missing')`, and that on `chore/archive-old` with `old` archived and `DEVKIT_BRANCH=other` it returns null |
| AC-3 | `<id>` named by the branch but active, not archived | T28 `guard-other-modes-crash AC-3 siblingApprovalViolation on chore/archive-old with old active and not archived refuses`: a direct call; asserts a reason matching `sibRefusal('missing')` while `old` is an active change of the checkout, and null once `old` is archived instead |
| AC-4 | `-R x`, `-Rx`, `-R=x`, `--repo x`, `--repo=x`, before and after `pr`; the post-`merge` option wins; `GH_REPO=` with and without an option; an assignment before `GH_REPO=` | P6 `guard-other-modes-crash AC-4 prMergeCall reads every repository form and its precedence`: asserts each of its rows |
| AC-4 | `gh -R`, `gh pr -R`, `gh --repo`, `gh pr --repo=`, `GH_REPO=` | P7 `guard-other-modes-crash AC-4 the five forms are refused unassigned and ask gh with --repo acme/widgets`: asserts each command's exit and its `gh` call |
| AC-4 | a quoted or variable value | P8 `guard-other-modes-crash AC-4 a quoted repository before merge or in GH_REPO is unreadable and asks no gh`: asserts each |
| AC-4 | `GH_REPO=$(cmd)`, ``GH_REPO=`cmd` ``, ``GH_REPO=`git config x` ``; a substitution in another assignment | P14 `guard-other-modes-crash AC-4 a substituted GH_REPO is unreadable and asks no gh`: asserts each of the three exits 2 as unreadable with no `gh` call, and the negative `X=$(cmd) GH_REPO=acme/widgets gh pr merge 7 --auto` is refused unassigned and asks `gh pr view` with `--repo acme/widgets` |
| AC-4 | `gh -R $(cmd) pr merge`, `gh pr -R $(cmd) merge`, ``gh -R `git config x` pr merge``, ``gh pr -R `git config x` merge``, `gh -R $(pick -R a/b) pr merge`; a substituted `-R` with no merge | P15 `guard-other-modes-crash AC-4 a substituted -R before merge is unreadable and asks no gh`: asserts each of the five (each with ` 7 --auto`) exits 2 as unreadable with no `gh` call, and the negative `gh -R $(cmd) pr view 7` exits 0 with no `gh` call |
| AC-4 | a long run of backtick groups; an unclosed backtick in a `-R` value | P16 `guard-other-modes-crash AC-4 prMergeCall: a run of backtick groups returns at once and an unclosed backtick stays unreadable`: asserts that `prMergeCall` on `gh -R ` followed by 24 `` `a` `` groups and ` x`, and on `gh -R ` followed by 24 empty backtick pairs and ` x`, each returns null in under 2 s, and that ``gh -R `abc pr merge 7`` and ``gh pr -R `abc merge 7`` each give `unreadable` naming the repository `` `abc `` |
| AC-4 | `GH_REPO=` after a reserved word; an `echo` after one | P21 `guard-other-modes-crash AC-4 a GH_REPO after then or { is read and an echo after then is no merge`: asserts that `if true; then GH_REPO=acme/widgets gh pr merge 7 --auto; fi` and `{ GH_REPO=acme/widgets gh pr merge 7 --auto; }` are each refused unassigned and ask `gh pr view` with `--repo acme/widgets`, that `if true; then echo gh pr merge 7; fi` exits 0 with no `gh` call, and last the negative `{echo gh pr merge 7` is refused unassigned (a `{` glued to a word is no reserved word) |
| AC-4 | a nested substitution in `GH_REPO=` | P23 `guard-other-modes-crash AC-4 a GH_REPO holding a nested substitution is unreadable and asks no gh`: asserts that `GH_REPO=$(a $(b)) gh pr merge 7 --auto` exits 2 as unreadable with no `gh` call, and last the negative `GH_REPO=acme/widgets gh pr merge 7 --auto` is refused unassigned and asks `gh pr view` with `--repo acme/widgets` |
| AC-4 | a run of `-R=` options | P24 `guard-other-modes-crash AC-4 prMergeCall: a run of -R= options returns at once and -R= still names the repository`: asserts that `prMergeCall` on `gh` followed by 26 ` -R=a` and ` pr view 7` returns null in under 1 s, and that `gh -R=acme/widgets pr merge 7` gives the repository `acme/widgets` |
| AC-5 | `--help`, `-h`, `echo`, `printf`, an assignment before `echo`, a comment line, a `;` inside a comment | P9 `guard-other-modes-crash AC-5 help, echo, printf and comments are no merge`: asserts each of the 7 exits 0 with no `gh` call |
| AC-5 | a merge followed by a comment, after `echo ...;`, inside `$( )`, echoed into `\| sh`, after `a#b;`, `--body -h`, after a comment ending in `\` | P10 `guard-other-modes-crash AC-5 merges after a comment, a semicolon, a substitution or a pipe are still judged`: asserts each of the 7 is refused unassigned |
| AC-5 | `-h` as a value is no help | P11 `guard-other-modes-crash AC-5 prMergeCall: --help and -h are no merge, -h as a value is`: asserts each |
| AC-5 | a `\` escape before a `#`; an escaped `\` at a line end | P17 `guard-other-modes-crash AC-5 merges in a command with a backslash escape are judged`: asserts that `echo a\ # x; gh pr merge 7`, and a line `echo a\\` followed by a line `gh pr merge 7`, are each refused unassigned, and last the negative `echo "a\"b" gh pr merge 7` exits 0 with no `gh` call (a `\` inside quotes is no escape of the command) |
| AC-5 | a `#` inside backticks or `${ }`; a merge inside backticks | P18 `guard-other-modes-crash AC-5 merges in a command with a substitution or an expansion are judged`: asserts that ``echo `date # now`; gh pr merge 7``, ``x=`a # b` && gh pr merge 7`` and `echo ${x:- #}; gh pr merge 7` are each refused unassigned, that ``echo `gh pr merge 7` `` exits 2 (its selector is unreadable), and last the negative `echo hi # ; gh pr merge 7` exits 0 with no `gh` call |
| AC-5 | a function or an alias | P19 `guard-other-modes-crash AC-5 merges in a command that defines a function or an alias are judged`: asserts that `echo() { gh "$@"; }; echo gh pr merge 7` and `alias echo=:; echo gh pr merge 7` are each refused unassigned, and last the negative `printf gh pr merge 7` exits 0 with no `gh` call |
| AC-5 | a `\` and a new line inside double quotes | P20 `guard-other-modes-crash AC-5 a double-quoted backslash at a line end hides no merge after the string`: asserts that a line `gh pr comment 7 --body "one \` followed by a line `two" && gh pr merge 7 --auto --subject "t"` is refused unassigned, and last the negative, a line `gh pr comment 7 --body "one \` followed by a line `gh pr merge 7"`, exits 0 with no `gh` call |
| AC-5 | an `&` between an `echo` and the merge | P22 `guard-other-modes-crash AC-5 a merge after an & that follows an echo is judged`: asserts that `echo ok & gh pr merge 7` and `echo >&2 gh pr merge 7` (the declared limit of H-9) are each refused unassigned, and last the negative `echo ok gh pr merge 7` exits 0 with no `gh` call |
| AC-6 | `host:owner/name` without a user | P1 `guard-other-modes-crash AC-6 a short-form remote without a user leaves another repository alone and judges its own` |
| AC-6 | another user before the host | P2 `guard-other-modes-crash AC-6 a short-form remote with another user names its repository` |
| AC-6 | a trailing slash, https and short form | P3 `guard-other-modes-crash AC-6 a remote ending in a slash names its repository`: asserts each form |
| AC-6 | a folder path with a colon | P4 `guard-other-modes-crash AC-6 a folder remote with a colon in its path names no repository` (fails without the `^`) |
| AC-6 | a short form with a longer path | P5 `guard-other-modes-crash AC-6 a short-form remote with a longer path names no repository` (fails without the `$`) |
| AC-7 | one deadline for all calls; no spawn with no time left | P12 `guard-other-modes-crash AC-7 boundedGhRunner gives each call the time left and spawns none at zero`: fake `spawn` and `now`; asserts `timeout` 6000, then 2000 after 4000 ms, and no spawn with an ETIMEDOUT answer at exactly 6000 ms and at 7000 ms |
| AC-7 | a merge whose view does not fit is refused | P13 `guard-other-modes-crash AC-7 two 4 s views in one command: the second is refused as timed out`: fake `gh` with `sleep: 4000`, assigned release; asserts `gh pr merge 7 --auto` alone exits 0, and `gh pr merge 7 --auto; gh pr merge 7 --auto` exits 2 with `REASON.prView('gh pr view timed out after 6 s')`. A runner made per merge would let both pass |
| AC-7 | one view longer than 6 s | `own-pr-auto-merge-before-assign-release AC-6 a pull request view that takes longer than 6 s is refused as timed out`, unchanged |
| AC-8 | an adopted project, devkit and devkit-lite | T9 `guard-other-modes-crash AC-8 edit dispatch: a crash in an adopted project exits 2 with one guard line`: `{ cwd: root, tool_input: { file_path: 5 } }`; asserts each schema with `oneGuardLine` |
| AC-8 | adoption that cannot be told: `cwd` 5, a `config.yaml` folder | T10 `guard-other-modes-crash AC-8 edit dispatch: adoption that cannot be told exits 2`: asserts each |
| AC-8 | no project root, no `config.yaml`, `spec-driven` | T11 `guard-other-modes-crash AC-8 edit dispatch: a crash outside devkit stays exit 1`: asserts each |
| AC-8 | a JSON `null` payload | T12 `guard-other-modes-crash AC-8 edit dispatch: a JSON null payload exits 2 in an adopted folder and 1 outside`: asserts each |
| AC-8 | the bypass, an allowed write, a refusal | T13 `guard-other-modes-crash AC-8 edit dispatch: the bypass and the normal verdicts keep their exits`: asserts the bypass exits 0 and is silent, `edit(root, 'openspec/changes/feat/tasks.md')` exits 0 and is silent, and `edit(root, 'src/a.ts')` on a `devkit` change with no readiness exits 2 with `devkit guard: change "feat" has no approved readiness (Status: missing).` at the start |
| AC-9 | a rejection in an adopted folder, devkit and devkit-lite | T14 `guard-other-modes-crash AC-9 agent dispatch: a JSON null payload in an adopted folder exits 2 with one guard line`: asserts each schema |
| AC-9 | adoption that cannot be told | T15 `guard-other-modes-crash AC-9 agent dispatch: adoption that cannot be told exits 2`: `cwd` 5 and a `config.yaml` folder; asserts each |
| AC-9 | outside devkit | T16 `guard-other-modes-crash AC-9 agent dispatch: a crash outside devkit stays exit 1`: `null` in a folder with no root and in a `spec-driven` project; asserts each |
| AC-9 | an error the lock catches | T17 `guard-other-modes-crash AC-9 agent dispatch: a loop that fails to load is caught by the lock and lets the hand-off through`: a copy of `guard.mjs` beside a `change-loop.mjs` whose body throws, run in an adopted project; asserts exit 0 and an empty stderr |
| AC-9 | the bypass | T18 `guard-other-modes-crash AC-9 agent dispatch: the bypass exits 0 on a crashing payload` |
| AC-9 | a refusal and an allow after the awaited lock | `change-loop lock agent: a change in its own worktree, the session in the main checkout` of `change-loop-guard-modes.test.mjs`, unchanged (selected by the evidence gate through the map's `files` entry of `guard.mjs`) |
| AC-10 | a `null` payload and `cwd` 5 | T19 `guard-other-modes-crash AC-10 ask dispatch: a payload that makes it fail exits 0`: asserts each |
| AC-11 | the record | commands of task 2.1 |

**H-8 Docs** (`docs/openspec-flow.md`, four lines; no test pins them, checked with `grep -rln` over
`plugins`, `scripts` and `.github`).

- "The gates", the row `Release assigned before a change's merge`. Its last sentence gains: "the
  repository is read from `-R`/`--repo` before or after `merge` and from an inline `GH_REPO=`; `--help`,
  `-h`, an `echo` or `printf` of the words and a comment are no merge; all the pull request views of one
  command share one 6 s bound".
- "Where the hooks act", the crash sentence. It names the `bash`, `edit` and `agent` hooks. It adds that
  the `ask` hook lets the question through on its own error, and that the locks' own reads still fail
  open. The citation `ADR 0058(adr/0058-guard-bash-crash-fails-closed.md)` becomes the link
  `[ADR 0058](adr/0058-guard-bash-crash-fails-closed.md)`, followed by
  `and ADR [guard-edit-agent-crash-fails-closed] ([its record](adr/guard-edit-agent-crash-fails-closed.md))`.
- Troubleshooting, the row that starts `Every shell command refused`. It becomes `Every shell command,
  file edit or agent hand-off refused with a devkit guard: line that names an error and no rule`. Its
  cause names the `bash`, `edit` or `agent` hook, with the same two citations as above.
- "Limits", the bullet `Shell writes are detected from the command`. It gains one sentence: "The
  destination of `cp`, `mv`, `install`, `touch`, `truncate`, `sed -i` and `perl -i` is the last of the
  command's own words: a redirection, a pipe, a `&`, a comment and a continued line are not part of it."

- Revised in review round 1 (task 1.12): two of the four lines again, so the file still changes four
  lines. The "Limits" bullet gains, at its end: "A command that holds a `\` escape, a substitution or an
  expansion (`$( )`, backticks, `<( )`, `>( )`, `${ }`) or a quote the guard cannot pair is judged by its
  last word as written as well." In the gates row, "`--help`, `-h`, an `echo` or `printf` of the words
  and a comment are no merge" gains ", except in a command that holds a `\` escape, a substitution or an
  expansion, a quote the guard cannot pair or a function or alias definition, where every merge is
  judged".
- Revised again (task 1.18): the same "Limits" bullet, so the file still changes four lines. "a comment
  and a continued line are not part of it." becomes "a comment and a continued line are not part of it,
  and a command after a `|` or a `&` is read as a command of its own.", and "or a quote the guard cannot
  pair is judged" becomes "a quote the guard cannot pair, or a `&>`, `>|` or `>&` redirection to a file,
  is judged".

The citation is not written as `[ADR [<slug>]](...)`. At the last delivery that form was rewritten to
`ADR 0058(...)`, which is the broken link repaired above. That defect of the numbering's citation
rewrite is left to the retro.

**H-9 Fail-closed readers** (review round 1; `guard.mjs`, AC-1, AC-4, AC-5). The rule above the others:
the new readers never judge less than the base judged, except in the cases the acceptance criteria name.
Every parser finding of round 1 is one class: a reading hid or misread a write or a merge (a `\`
escape, a `\` and a new line inside double quotes, an escaped `\` at a line end, a `#` inside backticks or
`${ }`, a reserved word before `GH_REPO=` or `echo`, an escaped or unbalanced group opener, `${f%(*}`).
The fix does not parse those spellings better. A command that holds one of them is read as the base read
it.

- `blankQuotes(cmd)`, new, module-level, below `sanitize`: `withoutHeredocs(cmd)`, then each `'[^']*'`
  as `''`, then each `"(?:[^"\\]|\\[\s\S])*"` as `""`, so a `\` and a new line inside double quotes stay
  in the string, as in the shell. It returns `{ text, quotesSure }`. `quotesSure` is false when a
  single-quoted string holds a `"`, or a double-quoted string holds `$(`, `${` or a backtick: the two ways
  these patterns pair quotes otherwise than the shell does. `sanitize` and its other callers are unchanged.
- `joinContinued(text)` keeps its pattern and its comment check, and joins a line only when it ends in an
  odd number of `\`. The last `\` and the line break go, and nothing is put between:
  `(whole, line) => (beforeComment(line) === line && /(?:^|[^\\])(?:\\\\)*$/.test(line) ? line : whole)`.
- `plainText(t)`, new: `t` holds no `\`, no backtick and none of `$(`, `${`, `<(`, `>(`.
- `bashWrites` cleans with `(c) => joinContinued(blankQuotes(c).text)`. The command is sure when
  `quotesSure` holds and each segment's text before its comment (`beforeComment`) is plain. When it is not,
  the targets also get each target of `baseWrites(cmd, cwd)` that they do not hold yet. `baseWrites` is the
  base's body, kept as a module-level function: `commandSegments(cmd, cwd)` with `sanitize`, and the
  redirection, `tee` and last-word captures of the base. The final filter runs over the whole list.
- `prMergeCalls` cleans the command with `joinContinued(withoutComments(blankQuotes(cmd).text))`. The
  command is sure when `quotesSure` holds, the cleaned text is plain, and it defines no function or alias
  (`/\b(?:alias|function)\b|\w\s*\(\s*\)/`). A sure command is read from its cleaned segments, as H-5
  says. Any other command is read from the base's segments, `commandSegments(cmd.replace(/\\\r?\n/g, ' '), cwd)`,
  with `prMergeCall(text, before, false)`. The third parameter, `exempt` (default `true`), turns off the
  `--help`/`-h` and the `echo`/`printf` returns. The repository reads of H-4 apply to both.
- `commandBefore` skips each leading word that is one of `!`, `{`, `if`, `then`, `elif`, `else`, `do`,
  `while`, `until` and `time` (whole words), then reads the assignments.
- `REPO_OPT` begins `-R(?:=|\s+|(?!=))`, so a `=` after `-R` has one reading, the separator's, and its
  comment says so. Measured by the planner on `prMergeCall` before the revision, in a scratch copy: `gh`,
  26 ` -R=a` and ` pr view 7` took 4.8 s.

Second revision (task 1.18, the finding of the implementer of 1.12). The cut at the first `|` or `&` judged
less than the base on a sure command: `commandSegments` does not split at a single `|` or `&`, so the base
read the segment's last word, and the cut dropped the second command. `touch a & touch src/x.ts` gave
`['/r/a']`, the base `['/r/src/x.ts']`; `cp a b & cp c src/d.js`, `cp a b | cp c src/d.js` and
`cp a b |& cp c src/d.js` gave `['/r/b']`, the base `['/r/src/d.js']`. The merge reader is not touched:
`cmd & gh pr merge 7` is judged. Two fixes were weighed:

- Treating a command that holds an unescaped `|` or `&` outside quotes as unsure is rejected. The base
  word of `cp a.txt /x/body.md | cat` is `cat`, of `... &` it is `&`, and of `... 2>&1` it is `2>&1`, so
  T1, T4 and the negatives of T22 and T29 would be refused again: AC-1 itself would be undone.
- Chosen: the words are split at each `|` and `&`, and each piece is read as a command of its own.
  `destinationWords(text)` becomes `destinationPieces(text)`:
  `beforeComment(groupsAsWords(text).replace(REDIRECTION, ' ')).split(/(?<!\\)[|&]/)`, each piece split
  on white space, empty pieces dropped; it returns the list of word lists. `segmentTargets(text, dir,
  pieces)` takes the redirection and `tee` captures of `text` once, and the last-word rule (its
  `words[0]`, its `inPlace`) for each piece. `baseWrites` passes `[text.split(/\s+/).filter(Boolean)]`,
  one piece, so its reading stays the base's. The comment is cut before the split, so a `|` inside a
  comment splits nothing; a group is one word before the split, so a `|` inside it splits nothing.
- Redirections. `REDIRECTION` removes `2>&1`, `>&2`, `&>file`, `>&file` and `>|file` whole before the
  split, so their `&` and `|` split nothing, and `|&` or a trailing `&` leaves an empty piece. The base
  removed no redirection here: it read `2>&1` as a word (the junk AC-1 names) and `&>src/x.ts` as the
  junk word `/r/&>src/x.ts`, a path in the checkout. Its redirection capture misses `&>`, `>|` and `>&`
  before a word (the retro note), so the base judged those writes only through that junk word, and the
  removal would judge them less. So `const UNSURE_REDIRECTION = /&>|>\||>&(?![\d-])/;` is new,
  module-level, beside `plainText`, and `bashWrites` makes the command unsure when a segment's text
  before its comment matches it: the base's words are added, as for any unsure command. `2>&1`, `>&2`
  and `>&-` stay sure, so the cases AC-1 names are read as before.

The claim below is revised to match: the split reads each piece as the base reads a command of its own,
so a sure command loses only a word that the base took from the next command (`| cat`). Probed by the
planner from the code of the head and the base; no test was run.

Why no other spelling of the class is judged less than the base. The readings that can judge less than the
base are the split at `|` and `&` (each piece read on its own), the cut at a comment, the group reading,
the removal of a redirection, and the `--help`, `echo` and `printf` exemptions. They act alone only on a sure command. An unsure command also gets the base's targets, or is
read from the base's segments with no exemption, so it is judged on every target and every merge the base
found. That holds by construction: no parsing is trusted for it. A sure command holds no escape, no
substitution and no expansion, and its quotes pair as the shell pairs them. So each `|`, `&` and
word-start `#` left in it is the shell's operator or comment, and each word is the shell's word. The
comment cut runs before sureness is decided, but whatever makes a `#` no comment (a `\`, a group opener, a
quote) stands before it, so it stays in the text and makes the command unsure. Task 1.15 tests the claim on
the base: each row of T21 to T24, T26, P17 to P20 and P22 that asserts a judgment passes on `origin/main`'s
`guard.mjs`. The spellings above were probed by the planner in a scratch copy of the hooks (the base, the
head, and a sketch of these rules); no test was run.

Readings narrower than the base on a sure command, all declared. AC-1: the syntax after a destination,
that is a redirection the base's capture judges (`2>/dev/null`, `2>&1`), a comment, and the words of the
command after a `|` or `&`, which that command's own reading judges. So `cp a b | cat src/x.ts` and
`cp a b & sudo cp c src/d.js` no longer judge their last word, which the base judged only because the
segment began with `cp`; the base does not judge `cat src/x.ts` or `sudo cp c src/d.js` written alone
either.
AC-5: `--help`, `-h`, `echo`, `printf` (after a reserved word too) and a comment. AC-4: a repository named
by `-R`/`--repo` before `merge` or by `GH_REPO=`. And the join with nothing, which is the shell's own: a
word the base built by joining with a space is one the shell never runs (`gh pr\` and a line `merge 7`,
which the base read as `gh pr merge 7`), so no merge the shell runs is lost.

Limits left, none narrower than the base. A redirection before an echoed merge (`echo >&2 gh pr merge 7`)
leaves the merge judged, because the `&` of `>&` is a cut. A command is unsure more often than it needs to
be, and then it errs to judging: `echo $(date) gh pr merge 7` is judged, and
`cp $(ls | head -1) /x/body.md | cat` is refused for the base's word `cat`. A write or a merge that the
base's own quote blanking hides (a `$'...'` string holding `\'`) stays hidden, as at the base.

Invariant: no command is judged less than at the base, except in the cases the acceptance criteria name.
Layer: `blankQuotes`, `joinContinued`, `destinationPieces`, `bashWrites`, `prMergeCalls`, `commandBefore`, `REPO_OPT`. Suites:
`guard`, `guard-pr-merge`.

**Estimate, risks, assumptions.** Optimistic 10 h, likely 13.7 h, pessimistic 19.5 h (the revisions of
1.10, 1.11 and review round 1, and the second revision of H-9, included). About 3.6 h of that is runs (the
red and green filtered runs, thirty-six mutation runs, the base run, two gates).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| ADR acceptance (1.1) | 0.2 | Documentation | LOW |
| tests T1 to T19, P1 to P13 (1.2) | 2.0 | Testing | MEDIUM |
| revision: T20, P14, P15 and the group rules of H-2 and H-4 (1.10) | 0.9 | Core | LOW |
| revision: P16, the backtick class of H-4 and the `#` case of T20 (1.11) | 0.4 | Core | LOW |
| red run (1.3) | 0.3 | Testing | LOW |
| H-1 to H-6 in `guard.mjs` (1.4) | 2.0 | Core | MEDIUM |
| green runs and mutations (1.5, 1.6) | 1.0 | Testing | LOW |
| docs (1.7), check (1.8) | 0.5 | Documentation | LOW |
| base merge and gate (1.9), validation (2.x) | 1.0 | Testing | LOW |
| review round 1: H-9, T20's edit, T21 to T28, P17 to P24 and the two doc lines (1.12) | 2.5 | Core | MEDIUM |
| second revision of H-9: `destinationPieces`, `UNSURE_REDIRECTION`, T29 and the doc line (1.18) | 0.7 | Core | LOW |
| review round 1: green runs, twenty-two mutation runs, base run (1.13 to 1.15) | 1.8 | Testing | LOW |
| review round 1: gate and checks (1.16, 1.17) | 0.4 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| The other change adding tests to `guard.test.mjs` conflicts on the import line or near the areas of H-7 | MEDIUM × LOW | new `describe` blocks only, at named anchors; a merge of the base before the gate (1.9), with conflicts handed to the tdd-implementer at once |
| A capturing group in `PR_MERGE` breaks `prMergeCalls`'s split | LOW × HIGH | H-4 makes every group non-capturing; P7 and the existing two-merges cases run through the split |
| A double-quoted string holding a `\` at a line end mispairs the quotes (review round 1 found it hiding a merge) | LOW × HIGH | H-9: `blankQuotes` keeps a `\` and a new line inside the string; P20 pins it and M24 shows it red |
| A command the reader is not sure of is refused where the change meant to open it (a substitution before a destination and a trailing `\| cat`) | MEDIUM × LOW | declared in H-9 and in the shell-writes delta; the base refused it too |
| An existing hook test runs a command with a group or an escape whose base word is product code | LOW × MEDIUM | such a test passed at the base, whose word it now also gets; 1.13 runs both files whole |
| An existing test pins the destinations of a command with a `\|` or `&` whose later piece is a destination command, and now gets one more | LOW × LOW | the planner's grep of the `bashWrites(` calls with a `\|` or `&` found none (`cat src/a.js \| grep x`, `npm test 2>&1 \| tail -5`, `echo x \| tee -a log.txt` keep their lists); 1.13 runs both files whole |
| P24 is timing-bound | LOW × LOW | the fixed pattern answers at once against a 1 s bound; the old one took 4.8 s on 26 options |
| The dispatch's `process.exit` after `guardEdit` cuts an output still pending | LOW × MEDIUM | `guardEdit`, `recordRefusal` and `logDecision` write synchronously; T13 asserts the allowed and refused paths |
| P13 is timing-bound on a loaded machine | MEDIUM × LOW | 4 s per view leaves 2 s of margin either side; the run holds a granted slot and records the load |
| The ADR is not accepted at the plan approval | LOW × HIGH | task 1.1 checks the status first, before any code; without acceptance the session stops for the owner |

Assumptions: `gh` accepts `-R`/`--repo` between `gh` and `pr` and between `pr` and `merge` (measured by
the conducting session at the plan base); `edit` and `agent` exit 1 today on `null` and `{"cwd":5,...}`,
and `ask` exits 0 (same measurement); the fake git is the default for the suite (ADR 0041); `--own-files`
reads the uncommitted tree (ADR 0036).

## 1. Implementation

- [x] 1.1 Conductor: after the owner's plan approval and the loop's `accept-decisions` step, check the record; check: `grep -c "^- Status: accepted$" docs/adr/guard-edit-agent-crash-fails-closed.md` prints 1 and `grep -c "^- Accepted by:" docs/adr/guard-edit-agent-crash-fails-closed.md` prints 1 (AC-11)
- [x] 1.2 Write the tests of H-7 (T1 to T19 in `plugins/openspec/hooks/guard.test.mjs`, P1 to P13 in `plugins/openspec/hooks/guard-pr-merge.test.mjs`, each file's import line gaining `describe`), each test one `test(` call directly inside its `describe` (rows of a table looped inside that one test), and edit the eight `Layer:` comment lines of H-1; check: `grep -c "^  test('guard-other-modes-crash AC-\|^  test(\`guard-other-modes-crash AC-" plugins/openspec/hooks/guard.test.mjs` prints 20, the same grep on `guard-pr-merge.test.mjs` prints 16 (both counts include T20, P14 and P15 of 1.10 and P16 of 1.11), `grep -c "bashCrashExit" plugins/openspec/hooks/guard.test.mjs` prints 0, `grep -c "the bash dispatch of guard.mjs and crashExit, which decides" plugins/openspec/hooks/guard.test.mjs` prints 8, and `git diff origin/main -- plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs` removes no line but the two import lines and the eight comment lines (AC-1 to AC-10)
- [x] 1.3 Conductor: before 1.4, run the filtered run on each of the two test files; check (red, expected to fail): each exits non-zero, with T1, T3, T4, T5, T6, T9 to T12, T14 to T16, P1 to P3, P6 to P9 and P11 to P13 failing, and T2, T7, T8, T13, T17, T18, T19, P4, P5 and P10 passing (they pin what holds at the base); extracted lines in `proof/red.txt`. When 1.2 and 1.4 land in one pass, mutation M8 of 1.6 stands as the red run and `proof/red.txt` says so. T20, P14 and P15 (1.10) come after this run: their red is M9 to M14 of 1.6, and the `#` case of T20 and P16 come with 1.11 (AC-1 to AC-10)
- [x] 1.4 Make H-1 to H-6 in `plugins/openspec/hooks/guard.mjs`; check: `grep -c "bashCrashExit\|ghRunner =" plugins/openspec/hooks/guard.mjs` prints 0, `grep -c "crashExit(" plugins/openspec/hooks/guard.mjs` prints 2, `grep -c "^export function boundedGhRunner" plugins/openspec/hooks/guard.mjs` prints 1, `grep -c "docs/adr/guard-edit-agent-crash-fails-closed.md" plugins/openspec/hooks/guard.mjs` prints 2 (the header sentence and the comment above `crashExit`), and `git diff origin/main --stat -- plugins scripts` lists only `guard.mjs` and the two test files (AC-1 to AC-10)
- [x] 1.10 Before 1.5, make the revision of H-2 and H-4: `groupsAsWords` and its call in `destinationWords`, `closedGroupsAsWords` and its calls in `commandBefore` and `repositoryBeforeMerge`, and the `$( )` and backtick alternatives of `REPO_OPT` in `plugins/openspec/hooks/guard.mjs`, T20 in the `AC-1 shell destinations` block of `plugins/openspec/hooks/guard.test.mjs`, P14 and P15 in the `AC-4 repository forms` block of `plugins/openspec/hooks/guard-pr-merge.test.mjs`; check: `grep -c "^function groupsAsWords\|^function closedGroupsAsWords" plugins/openspec/hooks/guard.mjs` prints 2, `grep -c "guard-other-modes-crash AC-1 bashWrites: a pipe, an & or a # inside a substitution" plugins/openspec/hooks/guard.test.mjs` prints 1, `grep -c "guard-other-modes-crash AC-4 a substituted GH_REPO is unreadable\|guard-other-modes-crash AC-4 a substituted -R before merge is unreadable" plugins/openspec/hooks/guard-pr-merge.test.mjs` prints 2, and the counts of 1.2 print 20 and 15 before 1.11 (AC-1, AC-4)
- [x] 1.11 Before 1.5, make the H-4 backtick fix and the `#` case of T20: in `plugins/openspec/hooks/guard.mjs`, the class of `REPO_OPT` loses the backtick and an alternative takes an unclosed one (H-4); P16 in the `AC-4 repository forms` block of `plugins/openspec/hooks/guard-pr-merge.test.mjs`; T20 of `plugins/openspec/hooks/guard.test.mjs` gains ``cp `a # b` src/a.ts`` → `['/r/src/a.ts']`; check: `grep -cF '\x60(?![^\x60]*\x60)' plugins/openspec/hooks/guard.mjs` prints 1, `grep -cF '[^\s;&|<>()\x60])+' plugins/openspec/hooks/guard.mjs` prints 1, `grep -c "guard-other-modes-crash AC-4 prMergeCall: a run of backtick groups returns at once" plugins/openspec/hooks/guard-pr-merge.test.mjs` prints 1, `grep -cF 'a # b' plugins/openspec/hooks/guard.test.mjs` prints 1, and the counts of 1.2 print 20 and 16 (AC-1, AC-4)
- [x] 1.5 Conductor: run the filtered run on each of the two test files, then `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs --concurrency=3` whole; check: all three exit 0, extracted lines in `proof/green.txt` (AC-1 to AC-10)
- [x] 1.6 Conductor: fourteen mutation runs, one at a time, each the filtered run of the file named, the edit applied and restored by the tdd-implementer if the run lock refuses the session's edit: M1 the `^` of `REMOTE_URL` removed (P4 red, `guard-pr-merge.test.mjs`); M2 its `$` removed (P5 red); M3 `<= 0` of `boundedGhRunner` made `< 0` (P12 red); M4 `judgeLate` making its runner inside the loop (P13 red); M5 `COMMENT_START` made `/#/` (P10 red); M6 the `^` of `archiveBranchChange`'s pattern removed (T8 red, `guard.test.mjs`); M7 `joinContinued` joining before `sanitize` (T3 red); M8 the `edit` and `agent` entries taken out of `CRASH_GUARDED` (T9 and T14 red); M9 `destinationWords` without its `groupsAsWords` call (T20 red, `guard.test.mjs`); M10 `commandBefore` without its `closedGroupsAsWords` call (P14 red, `guard-pr-merge.test.mjs`); M11 the `$( )` alternative taken out of `REPO_OPT` (P15 red); M12 the backtick alternative taken out of `REPO_OPT` (P15 red on its two ``-R `git config x` `` forms); M13 `repositoryBeforeMerge` without its `closedGroupsAsWords` call (P15 red on `gh -R $(pick -R a/b) pr merge 7 --auto`); M14 the class of `REPO_OPT` given back the backtick (`[^\s;&|<>()]`), the unclosed-backtick alternative left (P16 red on its time bound); check: each run exits non-zero with its named test red, extracted lines in `proof/mutation-m1.txt` to `proof/mutation-m14.txt`, and after the last restore `git diff origin/main -- plugins/openspec/hooks/guard.mjs | shasum` prints the sum taken before M1, both sums in `proof/mutation-restore.txt` (AC-1, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8, AC-9)
- [x] 1.7 Write H-8 in `docs/openspec-flow.md`; check: `grep -c "ADR 0058(adr/" docs/openspec-flow.md` prints 0, `grep -c "\[ADR 0058\](adr/0058-guard-bash-crash-fails-closed.md)" docs/openspec-flow.md` prints 2, `grep -c "ADR \[guard-edit-agent-crash-fails-closed\]" docs/openspec-flow.md` prints 2, `grep -c "GH_REPO=" docs/openspec-flow.md` prints 1, and `git diff origin/main --numstat -- docs/openspec-flow.md` prints `4	4` (four lines changed, none added or removed) (AC-4, AC-5, AC-7, AC-8, AC-9, AC-10, AC-11)
- [x] 1.8 Check names, descriptions, links and language; check: `python3 scripts/check.py` exits 0 (it also checks that `decisions.md` lists the unnumbered ADR)
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs --own-files --concurrency=3` green, run by the session under a granted suite slot after the last merge of the base (run again after any later merge that stales it); its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`, whose command column is this literal command; covers AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8, AC-9, AC-10
- [x] 1.12 Make H-9 in `plugins/openspec/hooks/guard.mjs`; write T21 to T28 in `plugins/openspec/hooks/guard.test.mjs` and P17 to P24 in `plugins/openspec/hooks/guard-pr-merge.test.mjs` as H-7 says, each one `test(` directly inside the `describe` block H-7 names, at its end, each assertion passing its command as the message and each negative being its test's last assertion; edit T20's negative as its H-7 row says; edit the two lines of H-8's revision in `docs/openspec-flow.md`; run no test; check: `grep -c "^function blankQuotes\|^function baseWrites\|^function plainText\|^const plainText" plugins/openspec/hooks/guard.mjs` prints 3, `grep -cF '\\[\s\S])*"' plugins/openspec/hooks/guard.mjs` prints 1, `grep -cF -- '-R(?:=|\s+|(?!=))' plugins/openspec/hooks/guard.mjs` prints 1, `grep -cF -- '-R(?:=|\s+)?' plugins/openspec/hooks/guard.mjs` prints 0, `grep -c "^export function prMergeCall(text, before = '', exempt = true)" plugins/openspec/hooks/guard.mjs` prints 1, the two counts of 1.2 print 28 and 24, `grep -c "a substitution or an expansion" docs/openspec-flow.md` prints 2, `git diff origin/main --numstat -- docs/openspec-flow.md` prints `4	4`, `git diff origin/main --stat -- plugins scripts` lists only `guard.mjs` and the two test files, and `git diff origin/main -- plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs` removes no line but the two import lines and the eight comment lines (AC-1, AC-3, AC-4, AC-5)
- [x] 1.18 Make the second revision of H-9 in `plugins/openspec/hooks/guard.mjs` (`destinationPieces` in place of `destinationWords`, `segmentTargets` taking the pieces, `baseWrites` passing one piece, `UNSURE_REDIRECTION` and its test in `bashWrites`); write T29 in `plugins/openspec/hooks/guard.test.mjs` as its H-7 row says, one `test(` directly inside the `AC-1 shell destinations` block, after T26, each assertion passing its command as the message and the negative last; edit the "Limits" line of H-8's second revision in `docs/openspec-flow.md`; leave the code and tick of 1.12 as they are; run no test; check: `grep -c "^function destinationPieces" plugins/openspec/hooks/guard.mjs` prints 1, `grep -c "destinationWords" plugins/openspec/hooks/guard.mjs` prints 0, `grep -c "^const UNSURE_REDIRECTION = " plugins/openspec/hooks/guard.mjs` prints 1, `grep -c "UNSURE_REDIRECTION" plugins/openspec/hooks/guard.mjs` prints 2 (its definition and its test in `bashWrites`; no comment names it), `grep -c "guard-other-modes-crash AC-1 bashWrites: a command after a pipe or an & is read as a command of its own" plugins/openspec/hooks/guard.test.mjs` prints 1 (T29's name, the only hit), the count of 1.2 on `guard.test.mjs` prints 29 and on `guard-pr-merge.test.mjs` prints 24, `grep -c "is read as a command of its own" docs/openspec-flow.md` prints 1, `grep -c "a substitution or an expansion" docs/openspec-flow.md` prints 2, `git diff origin/main --numstat -- docs/openspec-flow.md` prints `4	4`, `git diff origin/main --stat -- plugins scripts` lists only `guard.mjs` and the two test files, and `git diff origin/main -- plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs` removes no line but the two import lines and the eight comment lines (AC-1)
- [x] 1.13 Conductor: after 1.12 and 1.18, run the filtered run on each of the two test files, then `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs --concurrency=3` whole; check: all three exit 0, extracted lines in `proof/green-r1.txt` (AC-1 to AC-10)
- [x] 1.14 Conductor: the mutation runs of round 1, one at a time, as in 1.6 (each the filtered run of the file named, the edit applied and restored by the tdd-implementer if the run lock refuses the session's edit): M15 `plainText` no longer refuses a `\` (T21 red in `guard.test.mjs` and P17 red in `guard-pr-merge.test.mjs`, one run of each file); M16 `plainText` no longer refuses a backtick, `$(`, `${`, `<(` or `>(` (T22 and P18 red, one run of each file); M17 `quotesSure` no longer reads a single-quoted string holding a `"` (T23 red); M18 `quotesSure` no longer reads a double-quoted string holding a group (T24 red); M19 `joinContinued` joins with a space (T25 red); M20 `joinContinued` joins after any number of `\` and `plainText` no longer refuses a `\`, the two rules that each hold an even run (T26 red); M21 the archive exemption reads `process.env.DEVKIT_BRANCH || gitBranch(root)` (T27 red); M22 the exemption without `archivedIds(root).includes(archiving)` (T28 red); M23 `prMergeCalls` without its function and alias test (P19 red); M24 the double-quoted pattern of `blankQuotes` given back `\\.` (P20 red); M25 `commandBefore` without its reserved-word skip (P21 red); M26 `&` taken out of the cut of `commandBefore` (P22 red); M27 `closingParenthesis` returning the first `)` after `open` (P23 red); M28 `REPO_OPT` given back `-R(?:=|\s+)?` (P24 red on its time bound); M29 `destinationPieces` keeping only its first piece (T29 red on its 4 commands of the first variant, `guard.test.mjs`); M30 `bashWrites` no longer reading `UNSURE_REDIRECTION` (T29 red on its 3 redirection commands); and four mutations of 1.6 again on the revised code, their files rewritten: M5 (P10 red), M7 now `joinContinued` before `blankQuotes` in `bashWrites` (T3 red), M9, now on `destinationPieces` after 1.18 (T20 red, on its negative) and M10 (P14 red); check: each run exits non-zero with its named test red, extracted lines in `proof/mutation-m15.txt` to `proof/mutation-m30.txt` (M15 and M16 each hold the runs of both files) and in the four rewritten files, and after the last restore `git diff origin/main -- plugins/openspec/hooks/guard.mjs | shasum` prints the sum taken before M15, both sums in `proof/mutation-restore-r1.txt` (AC-1, AC-3, AC-4, AC-5)
- [x] 1.15 Conductor: the base run. After the commit of 1.12, make a scratch clone outside the repository (`git clone -q <worktree> <clone>`; in it `git checkout -q <head>`, then `git checkout -q <base> -- plugins/openspec/hooks/guard.mjs`, where `<head>` is the worktree's `git rev-parse HEAD` and `<base>` its `git merge-base HEAD origin/main`), and run the filtered run of each of the two test files in the clone; check (red, expected to fail): each run exits non-zero, T5, T6, T9 and T14 are among the failing tests, and each of T21 to T24, T26, P17 to P20 and P22 passes or fails only on its last assertion, the negative, which its assertion line names; extracted lines, `<head>`, `<base>` and the clone's `git status --short` in `proof/base-run.txt`, where the clone is named `<clone>` and never by its path; the clone is deleted after the runs (AC-1, AC-2, AC-3, AC-5, AC-8, AC-9)
- [x] 1.16 Gate: `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs --own-files --concurrency=3` green, run again by the session under a granted suite slot after 1.13 to 1.15 and after the last merge of the base; its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` (rewritten) and copied into its own `pass` row of `evidence.md`, whose command column is this literal command; covers AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8, AC-9, AC-10
- [x] 1.17 Conductor: check the proof folder, the names and the change after round 1; check: `grep -rn "/Users/\|/home/\|/tmp/claude" openspec/changes/guard-other-modes-crash/proof/` prints nothing, `ls openspec/changes/guard-other-modes-crash/proof/` lists the files of 2.2 and `base-run.txt`, `green-r1.txt`, `mutation-m15.txt` to `mutation-m30.txt` and `mutation-restore-r1.txt`, `python3 scripts/check.py` exits 0, and `openspec validate guard-other-modes-crash --type change --strict` exits 0

## 2. Validation

- [x] 2.1 Check the record; check: `ls docs/adr/ | grep -c "guard-edit-agent-crash-fails-closed"` prints 1 (no numbered copy on the branch), `grep -c "docs/adr/guard-edit-agent-crash-fails-closed.md" openspec/changes/guard-other-modes-crash/decisions.md` prints 1 or more, and `grep -c "0058-guard-bash-crash-fails-closed.md\|0011-the-change-coordinator-is-the-owners-session.md" docs/adr/guard-edit-agent-crash-fails-closed.md` prints 2 or more (AC-11)
- [x] 2.2 Check the proof folder; check: `grep -rn "/Users/\|/home/" openspec/changes/guard-other-modes-crash/proof/` prints nothing, and `ls openspec/changes/guard-other-modes-crash/proof/` lists `red.txt`, `green.txt`, `mutation-m1.txt` to `mutation-m14.txt`, `mutation-restore.txt` and `own-files.txt`
- [x] 2.3 Gate: `openspec validate guard-other-modes-crash --type change --strict` exits 0 after every plan-file and proof edit; covers AC-11

## Workflow follow-up

- The `train head` row of `evidence.md` (ADR 0046: the change adds an ADR) is the pr-verifier's.
- For the retro: the numbering's rewrite of a `[ADR [<slug>]](...)` link (H-8); the redirection
  capture's miss of `>| file` and `&>file`; the `$` of `archiveBranchChange`'s pattern that no test can
  pin (H-3); the sentence "With no open change, nothing is gated" of `docs/openspec-flow.md` ("Which
  change is active"), `plugins/openspec/README.md` and the header of `guard.mjs`, untrue at the base
  since the sibling rule and left as it is here.
- For the retro, from review round 1, with no edit in this change: the two ADR nits (the `Accepted by:`
  line of ADR [guard-edit-agent-crash-fails-closed] names no commit or attempt, and its consequence for a
  project that did not adopt devkit is wider than its decision 7); the security nit that the archive
  exemption takes any archived id (`git switch -c chore/archive-<old-id>` lifts the sibling rule in a
  checkout with no active change); and the timing margin of P13, which the risk table states.
