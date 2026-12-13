<!-- devkit-stage tasks result=passed attempt=1 commit=919244aec9926e02fc1487b46b0b51dd9159c0ab -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `own-pr-auto-merge-before-assign-release` · Script: `devkit-lite` (no `design.md`: the how is
below, H-1 to H-8) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a (sources:
[requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md),
[specs/change-delivery/spec.md](specs/change-delivery/spec.md)). Plan base: `919244ae` on `main`
`fa8008fd` (train 128).

After the owner's plan approval, the plan files (`proposal.md`, `specs/change-delivery/spec.md`,
`tasks.md`, `release.md`, `.openspec.yaml`) are not edited but for ticks. Each task's box is ticked in
this `tasks.md` when the task is done, and the loop reads the ticks here. A tick does not make the
approval stale; any other edit of a plan file does (ADR 0052 decision 3).

Work only in this change's worktree, on its branch. Outside `openspec/changes/own-pr-auto-merge-before-assign-release/`
the only files edited are `plugins/openspec/hooks/guard.mjs`, `docs/openspec-flow.md` (one table row,
H-5), `scripts/test-map.json` (four added lines, H-6) and `plugins/openspec/hooks/test-suite.test.mjs` (two pinned lists, H-6b), and the one file added is
`plugins/openspec/hooks/guard-pr-merge.test.mjs`. `deliver-check.mjs`, `release-merge.mjs`,
`train-loop.mjs`, `change-loop.mjs`, `merge-setup.mjs`, `hooks.json`, every skill, every fixtures module,
every other test file but those two, `CLAUDE.md`, `openspec/standing-answers.md` and the ADRs are never edited. No task
bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes or numbers an ADR: `release.md`
carries the release (`devkit-openspec: patch`).

Test runs. Every task whose check runs a test file (1.1, 1.3, 1.6, 1.7, 1.13, 1.14, 2.4; the implementer ran the new file in 2.1, 2.2 and 2.2b) belongs to the conducting
session (`Conductor:`) and runs only after the coordinator grants it a suite slot. The tdd-implementer
runs no test file. Every suite run:

- is `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --concurrency=3 ...`, after `mkdir -p /var/tmp/d`;
- runs as a background command of the tool, never with a shell `&` and never as a bare `node --test`;
- runs on the fake git (no `DEVKIT_SUITE_GIT`) unless the task names `DEVKIT_SUITE_GIT=real`;
- checks before the run that `/var/tmp/devkit-suite/whole-suite.lock` does not exist, and waits while it
  does. It checks again after the run, and runs the step again once the lock is gone if the lock
  appeared meanwhile.

The gate commands are written without the prefix. The `evidence.md` row keeps each command as written and
names the prefix in its result column. Proof files go under
`openspec/changes/own-pr-auto-merge-before-assign-release/proof/`. Each one keeps the command,
`git rev-parse HEAD` and the extracted lines only: the `selected` lines, the `suite:` line, the failing
test names with their assertion lines, and the exit line. No raw log goes there. Before any commit,
`grep -rnF "$HOME" openspec/changes/own-pr-auto-merge-before-assign-release/proof/` prints nothing.
Scratch output lives in the session's scratchpad, never in the tree. End every task with
`git status --short`.

## The how

**H-1 The segment reader** (`plugins/openspec/hooks/guard.mjs`, exported, pure, beside `prHead`).
`prMergeCall(text)` takes one segment's text as `commandSegments` gives it (quoted text blanked) and
returns null unless the segment holds `gh pr merge` (`/\bgh\s+pr\s+merge(?=\s|$)/`). The command's own words are
the text after the match, read in this order (no reader of `guard.mjs` stops at these: `commandSegments` splits on
`&&`, `||`, `;` and newlines only, and `patchWrites` strips redirections inline and keeps comments, so the cut is
part of `prMergeCall`): each `$( ... )` group becomes one word that holds `$`, and a backtick group stays one word, its inner spaces and shell characters replaced; each redirection
and its target (`2>&1`, `> file`, `&>file`, `>|file`, `< file`) is removed; the command ends before the first `|`,
`&`, `)` or a word that starts with `#`. It returns null when one of those words is `--disable-auto`. Otherwise it
returns `{ selector, repo, unreadable }`:

- the words after `merge` are read left to right. The options that take the next word are `--body`,
  `-b`, `--body-file`, `-F`, `--subject`, `-t`, `--author-email`, `-A`, `--match-head-commit` and
  `--repo`, `-R` (also as `--name=value`). A short option is read as `gh` reads it: `-Ro/r` and
  `-R=o/r` carry their value, and in a group (`-dR o/r`, `-sdt <title>`) the first letter that takes a value
  takes the rest of the word or else the next word. Every other word that starts with `-` is a flag. The first
  other word is the `selector`, else null (gh then takes the current branch's pull request);
- `repo` is the value of `--repo` or `-R`, else null;
- `unreadable` is a string when the selector or the repo is `''`, `""`, or holds `$` or a backtick:
  `the selector <word> is not plain text` (or `the repository <word> ...`). It is null otherwise.

**H-2 The one predicate** (same file, exported): `async releaseMergeProblem(root, dir, call, { gh =
ghRunner, load = () => import('./deliver-check.mjs') } = {})` returns the refusal text, or null when the
rule adds none. `ghRunner(dir, args)` is a new guard helper: `spawnSync('gh', args, { cwd: dir, encoding:
'utf8', timeout: 6000, stdio: ['ignore', 'pipe', 'pipe'] })`, the guard's only `gh` call. Git is read
through `gitRead` and `gitPasses` (the seam of ADR 0041). The steps run in this order. The first that
answers ends the judgment:

1. `call.unreadable`: refuse `pr-view` with it as the why.
2. `gh pr view [<selector>] [--repo <repo>] --json number,headRefName,headRefOid,baseRefName,url`, run in
   `dir`. Refuse `pr-view` when gh is missing (`gh is not installed`), timed out (`gh pr view timed out
   after 6 s`), exits non-zero (gh's first non-empty stderr line, else `gh pr view failed: <code or exit status>`), or prints anything but an object with
   an integer `number`, non-empty string `headRefName` and `baseRefName`, and a 40-hex `headRefOid`
   (`gh pr view printed no pull request`).
3. `headRefName` matches `^train\/\d+$`: null (A9). Also null when `url` reads as
   `https://<host>/<owner>/<name>/pull/<n>`, at least one remote URL of `root` reads as a repository
   (`git@`, `ssh://` or `https://`, `.git` cut) and none equals that owner and name, case apart. The host is not compared (an SSH alias or
   `ssh.github.com` names the same repository), so a same-named repository on another host is judged.
   The remotes come from a git read the fake git serves (`git-fake.mjs` is not edited).
4. The project sets `devkit.delivery.model: two-prs` and `baseRefName` equals its `test_branch`
   (`readDeliverySettings(root)`): null (ADR 0018: that pull request merges before the release step).
5. `gitPasses(root, ['cat-file', '-e', `${headRefOid}^{commit}`])` fails: refuse `head-not-fetched`.
6. `refs/remotes/origin/<baseRefName>` does not resolve to a commit: refuse `base-missing`.
7. `git merge-base <head> <tip>` fails: refuse the state `error` with the why `the head and
   origin/<base> have no merge base` and no change id.
8. The ids: the second segment of each path of `git diff --name-only -z --no-renames <mergeBase> <head>
   -- openspec/changes/` whose second segment is not `archive`, kept when `gitPasses(root, ['cat-file',
   '-e', `${head}:openspec/changes/<id>/release.md`])` holds and the same test at the merge base fails (a note
   already on the base was delivered), deduplicated and sorted. No step before 9
   needs `deliver-check.mjs`. None: null (A4: no note,
   or an archive pull request whose folder moved).
9. `load()` fails: refuse `load`. Each id in order: `parseReleaseNote(text)` gives an error: refuse
   `note-unparsable`. Otherwise `releaseStateAt(root, { head, tip, base: baseRefName, note, file, adrs:
   changeAdrs(root, head, id), id })`, with `file` the `devkit.release_tag` value. **The predicate:**
   the id passes only when `state.kind === 'assigned' && state.current`. Otherwise refuse with the state
   it is: `error` (`state.error`), `hand` (`state.paths`), `stale` (assigned, not current) or `unassigned`.
   The first id that does not pass is the refusal. When every id passes: null.

The reasons, written exactly as below. `<n>` is the number, `<h>` the head branch, `<sha7>` the first seven
characters of the head, `<base>` the base, `<hooks>` the folder of `guard.mjs`. With
`P = gh pr merge of pull request #<n> (<h>): `,
`S = ; run node <hooks>/release-merge.mjs --assign --base <base> in the change's worktree, push, then merge. gh pr merge <n> --disable-auto still runs.`
and `U = . gh pr merge <n> --disable-auto still runs.`:

| Label | Reason |
|---|---|
| `unassigned` | `P` + `the release of change <id> is unassigned at the pull request's head <sha7>` + `S` |
| `stale` | `P` + `the release of change <id> is stale: it was assigned before origin/<base> moved` + `S` |
| `hand` | `P` + `the release lines of change <id> are edited by hand (<paths joined by ", ">)` + `S` |
| `error` | `P` + `the release of change <id> cannot be computed (<why>)` + `S`; with no id, `P` + `the release cannot be computed (<why>)` + `S` |
| `pr-view` | `gh pr merge: the guard cannot read the pull request (<why>). gh pr merge --disable-auto still runs.` |
| `head-not-fetched` | `P` + `its head <headRefOid> is not fetched in this clone; git fetch origin <h>` + `U` |
| `note-unparsable` | `P` + `openspec/changes/<id>/release.md at the head cannot be parsed (<parse error>)` + `U` |
| `base-missing` | `P` + `origin/<base> is missing; git fetch origin <base>` + `U` |
| `load` | `gh pr merge: the guard cannot judge the release: deliver-check.mjs could not be loaded beside guard.mjs (<message>). gh pr merge --disable-auto still runs.` |

The four labels of A8 are `pr-view`, `head-not-fetched`, `note-unparsable` and `base-missing`. `load` is
the case of the train-record check (`trainRecordProblem`), a `guard.mjs` copied without its pack; it
refuses as that check does. The reasons are held in one exported table, `PR_MERGE_REASONS`, keyed by label,
so the tests pin each by its key.

In a project that sets `devkit.delivery.train` (read with `readTrainSetting`), `S` is:
`; a change that leaves on the delivery train is not merged by hand: board it (change-loop.mjs next answers boarded). A change delivered alone: run node <hooks>/release-merge.mjs --assign --base <base> in the change's worktree, push, then merge. gh pr merge <n> --disable-auto still runs.`

**H-3 The wiring in `guardBash`.** A loop over `commandSegments` of `cmd` with each backslash-newline joined into a
space. Each segment is cut before every `gh pr merge` it holds, so a second merge after a pipe is judged on its own;
then, ahead of the
`gh pr create` test: `const call = prMergeCall(piece)`; when it is not null, `root = findRoot(dir) ??
sessionRoot`. The segment is collected as `{ root, dir: dir ?? cwd, call }` when `root`, `optedIn(root)`
and `releaseTagSetting(parseDevkitBlock(<root>/openspec/config.yaml)).file` are all set. A setting the
reader refuses names nothing, as `namesReleaseTag` reads it. Then the loop continues. Every synchronous
rule (`gitViolation` with `--admin` among them, the writes, the patches, `gh pr create`) still runs
first. The end of `guardBash` becomes: when train heads or merge segments were collected, return one
async judgment that awaits `judgeTrainHeads(trainHeads)` first, then each merge's
`releaseMergeProblem`, and `block`s the first refusal. A rejection still reaches the dispatch's catch
(ADR 0058). The file's header comment, item 3, gains the rule in one sentence.

**H-4 Scope, as the spec states it.** The refusal holds only while the change's release is unassigned
or stale against `origin/<base>` (the `hand` and `error` states and the four unreadable inputs refuse
too). Once the release is assigned and current at the head, `releaseMergeProblem` returns null, and the
other rules of `guardBash` decide as they do today. It never fetches, never reads the working tree's
`release.md`, and never reads `HEAD` (A6).

**H-5 The documentation row.** `docs/openspec-flow.md`, "The gates" table, a new row after "Review and
evidence before the PR", written as one line:

```text
| Release assigned before a change's merge | Hook on `gh pr merge` (shell) | In a project that names `devkit.release_tag`, a change's pull request whose head holds `release.md` merges, with or without `--auto`, only when that release is assigned and current at the head GitHub reports (`release-merge.mjs --assign --base <base>` first); an unreadable pull request, head, note or `origin/<base>` refuses too. `--disable-auto`, a train's pull request, an archive pull request, a pull request to the two-PR test branch, a change with no note, a change whose note is already on the base and another repository's pull request pass; `gh api` and the web UI are not judged |
```

**H-6 The map entry** (`scripts/test-map.json`, same commit as the new test file). The line
`"plugins/openspec/hooks/guard-pr-merge.test.mjs",` is added to four lists, each in byte order, between
`git-seam.test.mjs` and `guard.test.mjs` (or, in the first list, between `flow-check.test.mjs` and
`merge-setup.test.mjs`):

| List | Line at the plan base | Entries before → after |
|---|---|---|
| `files` › `plugins/openspec/hooks/deliver-check-fixtures.mjs` | 889 | 17 → 18 |
| `files` › `plugins/openspec/hooks/deliver-check.mjs` | 908 | 67 → 68 |
| `files` › `plugins/openspec/hooks/guard.mjs` | 1160 | 70 → 71 |
| `direct` › `plugins/openspec/hooks/guard.mjs` | 2191 | 6 → 7 |

`git diff --numstat -- scripts/test-map.json` is `4	0`. The file is not added to `slow`, and is not a
document key. `plugins/openspec/hooks/test-fixtures.mjs` is a `shared` key, whose importers the runner
finds itself, so it needs no edit.

**H-6b The two pins of the map** (`plugins/openspec/hooks/test-suite.test.mjs`, found by the first gate run: 2 of
5389 tests failing). The stem `guard-pr-merge` is added to `KEPT_HUB_READERS['plugins/openspec/hooks/deliver-check.mjs']`
and to the `guard.mjs` entry of `DIRECT_ENTRIES`. Invariant: the repository's map links each hub to exactly its kept
readers, and each hook script to its direct entry; layer: the repository's map; suite `test-suite`. Both links stay:
the new file runs `releaseStateAt` of `deliver-check.mjs` through the guard.

**H-7 The new test file, and the tests that pin what changes.**
`plugins/openspec/hooks/guard-pr-merge.test.mjs` imports `noteRepo`, `stepCommit`, `baseReleases`,
`REL_FILE` and `REL_CONFIG` from `./deliver-check-fixtures.mjs`, and `fakeGh`, `git`, `put` and
`commitAll` from `./test-fixtures.mjs`. It makes folders only through those fixtures and `tmpFolder` of
`./test-tmp.mjs`, reaches git only through the fixtures' `git`, and imports the guard as a namespace
(`import * as GUARD from './guard.mjs'`), so a missing export fails its own tests and not the file. It
spawns `node guard.mjs bash` with the fake gh first on `PATH` and an env of its own that blanks the values
`clean` of `guard.test.mjs` blanks (`DEVKIT_BYPASS`, `DEVKIT_CHANGE`, `DEVKIT_BRANCH`, `GITHUB_HEAD_REF`,
`GITHUB_BASE_REF`, `GITHUB_EVENT_PATH`, `COMPOZY_SESSION_ID`) and `CLAUDE_CODE_SESSION_ID` (a test file
never imports another test file). The pull request on GitHub is the fake's `pr-view` (or `pr-view-<n>`) answer, its `headRefOid`
a commit the test chose. Each test opens with its invariant, layer and suite (`guard-pr-merge`). The test
names start `own-pr-auto-merge-before-assign-release AC-<n> ` and hold no apostrophe.

| Id | What it asserts (positive / negative) |
|---|---|
| T-1 | AC-1 an unassigned note at the head: `gh pr merge 7 --auto --merge --match-head-commit <head>` exits 2 with exactly the `unassigned` reason (`feat`, `release-merge.mjs --assign --base main`) / with the step's commit (`stepCommit`) as the head: exit 0 |
| T-2 | AC-1 the direct merges `gh pr merge 7 --squash` and `gh pr merge 7` exit 2 with the same reason / both exit 0 once assigned |
| T-3 | AC-2 assigned, then `baseReleases` moves `origin/main`: exit 2 with the `stale` reason / before the move: exit 0 |
| T-4 | AC-2 `REL_FILE` set to `9.9.9` by hand at the head: exit 2 with the `hand` reason naming `plugins/openspec/.claude-plugin/plugin.json` / the step's own lines: exit 0 |
| T-5 | Spec "A release that cannot be computed": a note listing `devkit-nope: patch`: exit 2 with the `error` reason quoting `release.md: packs: devkit-nope is not a pack of this project` / `NOTE_TEXT`: not that reason |
| T-6 | AC-3 the head is the step's commit and `HEAD` is a later local commit: `--auto ... --match-head-commit <head>` and `gh pr merge 7 --merge` exit 0 / with `pr-view` naming the commit before the step: exit 2 `unassigned` |
| T-7 | AC-3 the step committed locally but `pr-view` gives the pushed commit before it: exit 2 `unassigned` / `pr-view` giving the step's commit: exit 0 |
| T-8 | AC-4 `gh pr merge 7 --disable-auto` with an unassigned head: exit 0, no stderr, and the fake's `calls()` is empty / `gh pr merge 7 --auto` on the same head: exit 2 |
| T-9 | AC-4 `noteRepo({ note: null })`: exit 0 / with the note: exit 2 |
| T-10 | AC-4 a config with no `devkit.release_tag`: exit 0, `calls()` empty / with `REL_CONFIG`: exit 2 |
| T-11 | AC-4 a `spec-driven` config and a folder with no `openspec/`: exit 0, silent, `calls()` empty / `devkit-lite`: exit 2 |
| T-12 | AC-4 `pr-view` head `train/3` on a commit holding `feat`'s unassigned note: the train loop's `gh pr merge 3 --auto --merge --match-head-commit <head>` and `gh pr merge 3 --merge --match-head-commit <head> --body "Merged."` exit 0 / the same commit under head `feat`: exit 2 |
| T-13 | AC-4 an archive head `chore/archive-feat` that `git mv`s the folder under `openspec/changes/archive/`: exit 0 / the commit before the move under the same head: exit 2 |
| T-14 | Spec "The test branch of the two-PR model": `two-prs` with `test_branch: develop` and `baseRefName` `develop`: exit 0 / `baseRefName` `main`: exit 2 |
| T-15 | Spec "The admin merge": `gh pr merge 7 --admin` exits 2 with `gh pr merge --admin bypasses branch protection`, `calls()` empty / `gh pr merge 7 --auto`: the release reason |
| T-16 | AC-5 a `git worktree add` checkout on `main`: `gh pr merge 7 --auto` there gives stderr equal to the change worktree's (exit 2), and exit 0 once assigned |
| T-17 | AC-5 from the same checkout, `gh pr merge feat --auto` and `gh pr merge https://github.com/o/r/pull/7 --auto` give the T-16 verdicts, and `calls()` shows `pr view feat` and `pr view https://github.com/o/r/pull/7` / `gh pr merge --auto` with no selector calls `pr view --json ...` with no positional |
| T-18 | AC-6 `pr-view` exits 1 with `GraphQL: Could not resolve to a PullRequest`: exit 2 with the `pr-view` reason quoting that line / `--disable-auto`: exit 0 |
| T-19 | AC-6 `headRefOid` forty `f`: exit 2 with the `head-not-fetched` reason and `git fetch origin feat` / `--disable-auto`: exit 0 |
| T-20 | AC-6 a note with no `packs:` line: exit 2 with the `note-unparsable` reason starting with the file and `release.md:` / `--disable-auto`: exit 0 |
| T-21 | AC-6 `refs/remotes/origin/main` deleted: exit 2 with the `base-missing` reason and `git fetch origin main` / `--disable-auto`: exit 0 |
| T-22 | Compound commands: `git status && gh pr merge 7 --auto` exits 2, and `cd <worktree> && gh pr merge 7 --auto` run from a folder with no project is judged by the worktree's project (exit 2) / `echo "gh pr merge 7 --auto"`: exit 0, `calls()` empty |
| T-23 | `guard.mjs` copied alone: `gh pr merge 7 --auto` exits 2 with the `load` reason / `--disable-auto`: exit 0 |
| T-24 | `prMergeCall` (in process): the selector after `--auto`, after `-R o/r`, after `--match-head-commit abc`, after `--body ""`; `repo` from `-R` and `--repo=` / null for `gh pr view 7`, `gh pr mergeable`, `gh pr merge 7 --disable-auto` |
| T-24b | Shell syntax is not the selector, one line each with no selector named: `2>&1`, `\| tail -5`, `> out.txt`, `# note`, `--match-head-commit $(git rev-parse HEAD)` give a null selector, and `gh pr merge 2>&1 7 --auto` gives `7`; `--disable-auto` after a pipe and in a comment give a call, not null, and after a redirection stays an option (null). In the hook: an unassigned head with `--auto # --disable-auto`, with `--auto \| grep -- --disable-auto` and with a second merge after `--disable-auto \|` exits 2, and on a backslash-continued line `--disable-auto` passes / `--auto 2>&1 \| tail -5` on the assigned head exits 0 |
| T-25 | `prMergeCall`: `unreadable` for a selector `""`, `$PR` or a backtick, and a repo `$R` / null `unreadable` for `7`, `feat`, a URL |
| T-26 | `releaseMergeProblem` with a stub `gh`: `pr-view` for a missing gh, a timeout, non-JSON output and an object with no `headRefOid`, each with its own why / a full object goes on to the next step |
| T-27 | `releaseMergeProblem` on an orphan head (no merge base with `origin/main`): the `error` reason with no id / a head with a merge base: not that reason |
| T-28 | `releaseMergeProblem` passes `--repo o/r` and the selector to `gh pr view`, in `dir` / no repo: no `--repo` word |
| T-29 | One head changes `feat` (unassigned) and `zed` (a `packs: []` note, assigned and current): exit 2 naming `feat` and not `zed` / `zed`'s folder alone changed: exit 0 |
| T-30 | A `packs: []` note with no ADR: exit 0 while `origin/main` is in the head / `stale` once `baseReleases` moves it |

Variants that each test asserts are named in its own name, so the evidence row can cite them. The tests
that pin what this change touches, found with `git grep -nE "pr merge|'pr', 'merge'" -- 'plugins/*.test.mjs'`,
`git grep -n "'bash'" -- 'plugins/*.test.mjs'` and `git grep -n "could not be loaded\|stub reader failed" -- plugins`.
They are kept unchanged, and the gate runs each:

- `plugins/openspec/hooks/guard.test.mjs`: `destructive git is refused, quoted mentions are not` (`gitViolation('gh pr merge 3 --admin')`); `hookCases` (`gh pr merge 3 --admin` in the not-opted-in and opted-in sets: still refused by the git rule, synchronously, before the new rule, and silent outside); `the hook docs say where the hooks act (1.7)`; `conductor train pr: guard.mjs alone, without deliver-check.mjs, refuses the train's pull request naming the reader` (the train message, unchanged, judged before the merges); the ADR 0058 crash tests (`stub reader failed` reaches the dispatch's catch, exit 2).
- `plugins/openspec/hooks/delivery-train-next.test.mjs`: the train loop's `enable-auto-merge` and `merge-train` commands, pinned there exactly (T-12 uses the same words).
- `plugins/openspec/hooks/delivery-train-after-real-run.test.mjs` and `delivery-train-after-citations.test.mjs`: the train's merges through the simulated gh. They never pass through the guard.
- `plugins/openspec/hooks/deliver-check-cli.test.mjs`, `deliver-check-archive-summary.test.mjs` and `refused-commit.test.mjs`: the ship-change skill's `gh pr merge` lines, unchanged.
- `plugins/openspec/hooks/delivery-models-rows.test.mjs` (`hookIn`, the P3 git cases) and `deliver-check-items.test.mjs` (the bash hook on `git push --force`, `gh pr create --fill`, `git status`): the hook runs, with no `gh pr merge`.
- `plugins/openspec/hooks/merge-setup.test.mjs`: its `pr merge` calls through `makeGh`, which the guard does not use.
- `plugins/openspec/hooks/git-seam.test.mjs` (the guard reaches git through the seam), `test-suite.test.mjs` (`mapProblems` on the repository's map; the new file is no slow test; its two pinned lists are edited as H-6b says) and `test-map-documents.test.mjs` (the new file reads no document of the repository).

**H-8 Estimate, risks, assumptions.** Estimate: optimistic 5 h, likely 7 h, pessimistic 10 h, of which
about 50 minutes are runs (the before counts, the red and green runs of the new file, the real-git run,
the real run, the gate).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| the before counts (1.1) | 0.2 | Testing | LOW |
| the new test file and the map entry (1.2) | 2.2 | Testing | MEDIUM |
| the red run (1.3) | 0.2 | Testing | LOW |
| `prMergeCall`, `releaseMergeProblem`, the table, the wiring (1.4) | 2.0 | Core | MEDIUM |
| the documentation row (1.5) | 0.2 | Documentation | LOW |
| the green and lone-file runs, real git (1.6, 1.7) | 0.6 | Testing | LOW |
| the real run on GitHub (1.8) | 0.4 | Integration | MEDIUM |
| greps, scope, checks (1.9, 1.11, 1.12) | 0.4 | Testing | LOW |
| slot, base merge, the gate (1.10, 1.13) | 0.8 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| `gh pr view` is slow and the hook's 10-second timeout lets the command run unjudged (ADR 0058 leaves a timeout out) | LOW × MEDIUM | the guard's own 6-second bound turns a slow gh into the `pr-view` refusal before the host's timeout; the real run (1.8) records the measured time |
| The rule refuses a merge a real flow needs: a train, an archive, a two-PR test branch, a no-note change | MEDIUM × HIGH | steps 3, 4 and 8 and T-12, T-13, T-14, T-9; the real run's train case |
| A pull request that touches another change's folder is judged by that change's note too | LOW × MEDIUM | judged on purpose (each noted folder the head changes); T-29 pins the order and the name. A merge of a pull request that changes another change's folder is rare and is refused with a named reason, never silently |
| The fake git lacks a call the rule makes (`cat-file -e`, `merge-base`, `ls-tree`, three-dot `diff`) | LOW × MEDIUM | each is in `scripts/git-fake.mjs`'s verb table at the plan base; 1.7 runs the new file on real git too. A missing verb stops the change and escalates: `git-fake.mjs` is outside the scope |
| A base merge moves `releaseStateAt`, `parseReleaseNote`, `changeAdrs`, `repoReader` or a fixture this plan names | MEDIUM × MEDIUM | the conductor merges `origin/main` right before the gate (1.10). A merge that changes one of them redoes H-2 and H-7 against the new code and edits this plan and `proposal.md` in the same commit |
| The rule surprises a session that ran `gh pr merge` before | MEDIUM × LOW | the reason names the state and the command to run, and `--disable-auto` always passes |

Assumptions: `releaseStateAt` and its kinds are as at the plan base (`deliver-check.mjs` line 3012); the
fake git is the default (ADR 0041); `--own-files` reads uncommitted paths outside `openspec/` (ADR
0036); `gh pr view --json number,headRefName,headRefOid,baseRefName,url` returns those five fields for a
pull request in any state (checked by the real run, 1.8). Dependencies: `release-at-merge` (archived
2026-11-26) and `coordination-cleanup` (archived 2026-12-06), both on the base.

### Test table

| AC | Variant | Proof |
|---|---|---|
| AC-1 | with `--auto` | T-1 |
| AC-1 | without `--auto` (`--squash`, no flag) | T-2 (asserts both) |
| AC-1 | the reason names the change, the state and the command | T-1, T-2 (exact reason) |
| AC-2 | assigned, `origin/<base>` moved | T-3; T-30 for a `packs: []` note |
| AC-2 | release lines edited by hand | T-4 |
| AC-3 | assigned and current, `--auto` and direct | T-6 (asserts both) |
| AC-3 | the local HEAD differs | T-6 |
| AC-3 | the assignment only local | T-7 |
| AC-4 | `--disable-auto` | T-8 |
| AC-4 | a change with no `release.md` | T-9 |
| AC-4 | no `devkit.release_tag` | T-10 |
| AC-4 | a project that did not adopt devkit (`spec-driven`, no `openspec/`) | T-11 (asserts both) |
| AC-4 | a train's pull request, `--auto --merge --match-head-commit` | T-12; `proof/real-run.txt` (d) |
| AC-4 | a train's pull request, the direct merge | T-12 |
| AC-5 | by number from another checkout | T-16 |
| AC-5 | by branch from another checkout | T-17 |
| AC-5 | by URL from another checkout (spec scenario) | T-17 |
| AC-6 | the pull request view failed | T-18, T-26 (missing, timeout, bad JSON), T-25 (selector not plain text) and the hook cases of an unreadable selector and repository; `proof/real-run.txt` (f) |
| AC-6 | the head is not fetched | T-19 |
| AC-6 | `release.md` cannot be parsed | T-20 |
| AC-6 | `origin/<base>` missing | T-21 |
| AC-6 | `--disable-auto` in each of the four | T-18 to T-21 (each asserts it) |
| Spec | cannot be computed, no merge base, the two-PR test branch, an archive, `--admin`, compound commands, a lone guard, two noted folders | T-5, T-27, T-14, T-13, T-15, T-22, T-23, T-29 |

## 1. The release rule on gh pr merge (phase 1)

- [x] 1.1 Conductor: before any edit, run `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` into `proof/before-counts.txt`. Invariant: the file's test count; layer: the file; suite `guard`. Check: one `suite: 1 files, <n> tests, <n> pass, 0 fail` line and `# exit 0`.
- [x] 1.2 Write `plugins/openspec/hooks/guard-pr-merge.test.mjs` with T-1 to T-30 and T-24b exactly as H-7 states (AC-1 to AC-6), and, in the same working tree, the four `scripts/test-map.json` lines of H-6. Check: `node --check plugins/openspec/hooks/guard-pr-merge.test.mjs` exits 0; `grep -c "^test('own-pr-auto-merge-before-assign-release AC-" plugins/openspec/hooks/guard-pr-merge.test.mjs` prints `31`, which counts the new test names only; `grep -nE "mkdtempSync|tmpdir\(\)|execFileSync\('git'|spawnSync\('git'" plugins/openspec/hooks/guard-pr-merge.test.mjs` prints nothing; `git diff --numstat -- scripts/test-map.json` prints `4	0	scripts/test-map.json`.
- [x] 1.3 Conductor: the red half, before the guard edit: `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs` into `proof/red-new-file.txt`. It is expected to fail; it is no gate. Check: `# exit 1` and `suite: 1 files, 30 tests, 0 pass, 30 fail`: each of T-1 to T-23, T-29 and T-30 holds a refusal half the base guard does not give, and T-24 to T-28 call exports that do not exist yet.
- [x] 1.4 In `plugins/openspec/hooks/guard.mjs`, write `prMergeCall` (H-1), `ghRunner`, `PR_MERGE_REASONS` and `releaseMergeProblem` (H-2), the wiring of H-3 and the header sentence (AC-1 to AC-6). Check: `node --check plugins/openspec/hooks/guard.mjs` exits 0; `grep -n "spawnSync('gh'" plugins/openspec/hooks/guard.mjs` prints exactly one line, inside `ghRunner`; `grep -n "import .*deliver-check" plugins/openspec/hooks/guard.mjs` prints no static import line; `git diff origin/main -- plugins/openspec/hooks/guard.mjs` removes no line of `GIT_RULES`, `prHead` or `judgeTrainHeads`.
- [x] 1.5 Add the H-5 row to "The gates" of `docs/openspec-flow.md`. Check: `git diff --numstat -- docs/openspec-flow.md` prints `1	0	docs/openspec-flow.md`, and the added line starts `| Release assigned before a change's merge |`.
- [x] 1.6 Conductor: the green runs, one at a time, into `proof/after-counts.txt`: `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs`, `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard.test.mjs` and `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-tmp.test.mjs` (a new test file under `plugins/`). Check: every section ends `# exit 0`; the new file shows `31 tests, 31 pass`; `guard.test.mjs` has the count of `proof/before-counts.txt`.
- [x] 1.7 Conductor: the new file on real git: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/guard-pr-merge.test.mjs` into `proof/real-git.txt` (AC-1 to AC-6). Check: `# exit 0` and `31 tests, 31 pass`.
- [x] 1.8 Conductor: the real run on GitHub, from this worktree, with the real `gh` and no fetch. Pipe three payloads to `node plugins/openspec/hooks/guard.mjs bash`, each `{"cwd":"<worktree>","tool_name":"Bash","tool_input":{"command":"<c>"}}`. The hook only judges; no merge runs. (a) `gh pr merge 629 --auto --merge --match-head-commit <its headRefOid>`, the merged pull request of `train/128` (AC-4). (b) `gh pr merge 999999 --auto`, a number with no pull request (AC-6, `pr-view`). (c) `gh pr merge 999999 --disable-auto` (AC-6). Save each command, its exit code, its stderr and the time it took as `proof/real-run.txt`, with the worktree path written as `<worktree>`. Check: (a) exit 0 and no stderr; (b) exit 2 and stderr starts `gh pr merge: the guard cannot read the pull request (`; (c) exit 0; each took under 6 seconds; `grep -cF "$HOME" proof/real-run.txt` prints `0`.
- [x] 1.9 Conductor: the greps and the scope: the three `git grep` commands of H-7, then `git grep -n "own-pr-auto-merge-before-assign-release AC-" -- plugins scripts`, `git diff --name-only origin/main` and `git status --short`, saved with their commands as `proof/greps.txt` and `proof/scope.txt`. Check: no grep hit is a test outside H-7's list that runs the guard on a `gh pr merge` segment. The `own-pr-auto-merge-before-assign-release AC-` hits are all in `guard-pr-merge.test.mjs` (the 30 test names and their comment lines). The paths changed outside the change folder are exactly `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/guard-pr-merge.test.mjs`, `docs/openspec-flow.md` and `scripts/test-map.json`.
- [x] 1.10 Conductor: ask the coordinator for a gate slot, and merge `origin/main` right before the gate when the base moved. A merge that changes `deliver-check.mjs`'s release reader, a fixture H-7 names, `guard.mjs`'s `guardBash`, the train loop's merge commands or `scripts/test-map.json` redoes H-2, H-6 and H-7 against the new code, edits this plan and `proposal.md` in the same commit, and runs 1.6 again. Check: the slot is granted, and `git status --short` shows no unmerged path.
- [x] 1.11 Conductor: run `python3 scripts/check.py` (AC-1 to AC-6), its own `pass` row in `evidence.md`. Check: it prints `all checks passed`.
- [x] 1.12 Conductor: run `python3 scripts/gen-catalog.py --check` and then `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, one at a time. Check: each exits 0.
- [x] 1.13 Gate: `node scripts/test-suite.mjs --own-files --concurrency=3` green (AC-1 to AC-6), with the prefix of the test-run rules. It is the change's one selective gate, a `pass` row of its own in `evidence.md`. Its `selected` lines (the 76 files the plan base's map gives for `guard.mjs`, `docs/openspec-flow.md` and `scripts/test-map.json`, computed with `selectTests` (proposal, Impact), plus `guard-pr-merge.test.mjs` and the scanners the runner adds for it), its `suite:` line and its exit line are saved as `proof/gate-evidence.txt`. That file is made again after every base merge that stales the evidence.

- [x] 1.14 Make the two edits of H-6b; then Conductor: `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-suite.test.mjs` into `proof/map-pins.txt`, and the gate of 1.13 again. Check: the single file and the gate end `# exit 0`; the commit of the edit touches `test-suite.test.mjs` and no other file outside the change folder.

## 2. Review round 1 (phase 2)

The findings are in `review.md`. The test-only ones are fixed in `b53dff82` (37 tests, on the fake git).

- [x] 2.1 Add to `guard-pr-merge.test.mjs`, red first, one test each: T-31 a further pull request of a change whose `release.md` is on `main` passes, with and without an ADR; T-32 a `url` of another repository passes, while the clone's own repository in another letter case, no `url` and a clone with no remote that names a repository are judged; T-33 the exact reason in a project with `devkit.delivery.train`; T-34 `prMergeCall` on `-Ro/r`, `-R=o/r`, `-dR o/r`, `-st ""` and `-sdt "title" 7`; and `--disable-auto` passing in T-27. Invariant and layer as H-7; suite `guard-pr-merge`. Check: the run before 2.2 fails in the new tests only.
- [x] 2.2 Make the edits of H-1, H-2 and the train reason in `guard.mjs`. Check: the file ends green on the fake git and with `DEVKIT_SUITE_GIT=real`; `guard.test.mjs` keeps the count of `proof/before-counts.txt`.
- [x] 2.2b Compare owner and name only (H-2 step 3). Red first, one test each in `guard-pr-merge.test.mjs`: an SSH alias remote and an `ssh.github.com:443` remote are judged, a same-named repository on another host is judged, a different owner is not; the earlier host-differs test is replaced by the third. Check: the file ends green on the fake and on real git.
- [x] 2.3 Conductor: redo the real hook calls of 1.8 on the final code, plus a `--auto` merge with `-R` on another public repository's pull request (exit 0), and `gh pr merge <this change's pull request or train form> 2>&1 | tail -5`, into `proof/real-run.txt`; run `python3 scripts/check.py`.
- [x] 2.4 Gate: `node scripts/test-suite.mjs --own-files --concurrency=3` green, on a slot from the coordinator, into `proof/gate-evidence.txt`.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md` from the proof files: AC-1 and AC-2 from T-1 to T-5 and T-30; AC-3
  from T-6 and T-7; AC-4 from T-8 to T-14 and `proof/real-run.txt` (a); AC-5 from T-16 and T-17; AC-6
  from T-18 to T-21, T-25, T-26 and `proof/real-run.txt` (b), (c). The gate, `check.py` and the real-git
  run are each their own `pass` row.
- No whole suite in this change: the train runs the whole suite on real git at the merge.
- The delivery reads `release.md` (`devkit-openspec: patch`): no version, no `CHANGELOG.md` entry, no ADR
  number written by a task.
