<!-- devkit-stage tasks result=passed attempt=1 commit=6d689fbdd709cbf21afec9e10c1d0a5d012f8c26 -->
# Tasks

Change: `refused-marker-unwritable` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`, `specs/change-delivery/spec.md`,
`specs/commit-attribution/spec.md`; the record `docs/adr/refused-marker-unwritable.md`, cited
`ADR [refused-marker-unwritable]`). Plan base: the branch at `6d689fbd` (`origin/main` at `f02d154b`).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-8).

## Working rules

- Work only in this change's worktree, `/home/kaue/repos/devkit/.claude/worktrees/refused-marker-unwritable`,
  on branch `refused-marker-unwritable`, with absolute paths. The implementer makes no design choice:
  every name, text and test is fixed below; a case the plan does not settle stops the task and goes to
  the coordinator.
- Not edited: `plugins/openspec/hooks/guard.mjs`, `merge-setup.mjs`, `change-loop.mjs`,
  `scripts/git-fake.mjs`, `openspec/config.yaml`, `.gitignore`, the record
  `docs/adr/refused-marker-unwritable.md`; in `deliver-check.mjs` the `import` and re-export lines,
  `REFUSED_DIR`'s value, `FULL_SHA`, `dirtyPaths`, `changedInTree`, `gitFacts`, `collectState`,
  `nextStep` and every message; in the agent its frontmatter, `## Receives`, `## Preconditions`,
  `## Attribution`, `## Returns`, `## Never` and steps 4 to 6 of `## Method`.
- No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers
  an ADR: `release.md` carries the release (ADR 0034). The generated copies are written only by their
  generators (H-4).
- Every new test's name starts `refused-marker-unwritable T<n>`. Before editing a test of
  `push-after-refused-commit`, its invariant, layer and suite are those H-5 names.
- Run every test file through `node scripts/test-suite.mjs`, never bare `node --test`, always with
  `env TMPDIR=/var/tmp/ds` before it and `--concurrency=3` after it (`mkdir -p /var/tmp/ds` first). Never
  run the whole suite. Put fnm v26's `bin` first on `PATH` for `openspec`.
- Run each gate as a background command of the tool, never with a shell `&`, with no other suite
  running on the machine. Save its output, as printed, under
  `openspec/changes/refused-marker-unwritable/proof/`. Each selective gate part is its own `pass` row of
  `evidence.md`, its summary copying the run's `selected` lines and its `suite:` line (or naming the
  `proof/` file that holds them); a run that selected nothing reads
  `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `fallback-marker-read` | 1.1, 1.2, 1.9, 3.1, 3.3 |
| AC-2 | `fallback-marker-ignored-when-pushed` | 1.1, 1.2, 1.9 |
| AC-3 | `agent-leaves-fallback` | 2.1, 2.2, 2.3, 2.9, 3.1 |
| AC-4 | `fallback-not-dirty` | 1.1, 1.2, 2.1, 2.2, 2.9, 3.1 |
| AC-5 | `existing-hold-unchanged` | 1.1, 1.2, 1.9, 3.3 |
| AC-6 | `real-run` | 3.1, 3.2 |

## The how

**H-1 The reader** (`plugins/openspec/hooks/deliver-check.mjs`), the only product code.

- New private function `refusalMarkers(dir)`, placed right above `refusedCommits`, with a one-line
  comment: it lists `dir` and returns a `Map` from each name that `FULL_SHA` accepts to its path
  `join(dir, name)`. A folder that does not exist (`ENOENT`) gives an empty map; any other error throws
  `cannot read the refusal markers in ${dir}: ${error.code}`, the message of today.
- `refusedCommits(root, refs = ['HEAD'])`, the one shared reader of both folders:
  - its first git call becomes `git(root, ['rev-parse', '--path-format=absolute', '--git-common-dir',
    '--show-toplevel'])`, whose two lines are the common directory and the toplevel; a failing call
    returns `[]` as today (no new git call per run; a bare repository, where `--show-toplevel` fails,
    is never a checkout `deliver-check` judges);
  - it reads `refusalMarkers(join(common, REFUSED_DIR))` and then
    `refusalMarkers(join(toplevel, '.claude', REFUSED_DIR))` into one map, a sha already in it kept with
    the common directory's path (a sha in both is listed once, with the common directory's lines);
  - the rest is unchanged: an empty map returns `[]`; the tips, the remote tips, the one `rev-list` and
    the oldest-first order; `linesOf` reads the path the map holds for the sha (a marker that cannot be
    read still holds, with no line).
- The comment above `REFUSED_DIR` adds: the fallback folder `.claude/devkit-refused/` of the working
  tree, written only when the common directory's cannot be (`ADR [refused-marker-unwritable]`).
- The toplevel, not `root`, names the fallback: the agent writes under `git rev-parse --show-toplevel`,
  and `git status --porcelain` (read by `dirtyPaths` and `changedInTree`) gives paths relative to that
  same toplevel, so the `.claude/` they skip is the folder the marker is in.

**H-2 The agent** (`plugins/core/agents/commit-and-pr.md`). Four edits, nothing else.

- `## Method` step 1 becomes this one line:

  ```markdown
  1. **Stage by name.** `git add <path> <path> ...`. Never `git add -A` or `git add .`, unless the user explicitly says so. Never stage a path under `.claude/devkit-refused/` (a refusal marker of step 3), even when the files come from `git status` or the user allowed `git add -A`.
  ```
- `## Method` step 2: after its last sentence (``On a hit, stop: name the file and refuse to commit.``),
  on the same line, one space and: ``A staged path under `.claude/devkit-refused/` is refused the same way: name it and refuse to commit.``
- `## Method` step 3, the "Confirm after the commit" bullet and its fenced command are replaced by:

  ````markdown
     - **Confirm after the commit.** Run `git log -1 --format='%(trailers)'`. When a line the check expected is missing, the commit stays as it is: do not push and do not amend; record the refusal with the command below, run in the directory where you ran `git commit`, writing each missing line on a line of its own between its first line and `DEVKIT_REFUSED_EOF`: it writes the marker `devkit-refused/<full sha>` in the git common directory, which every worktree of the clone shares, and only when that write fails the same marker under `.claude/devkit-refused/` of the working tree, which you never stage; it prints the path it wrote, and the loop holds the branch while that commit is on no remote. Then stop with `Outcome: refused — trailers missing at <sha>: <line>; <line>` (see Escalate), adding ` (marker not written: <the error>)` only when the command fails: neither marker was written, the refusal lives only in this reply, and the loop's next `push` is not held.
       ```
       m="$(cat <<'DEVKIT_REFUSED_EOF'
       <the first missing line>
       <the next one>
       DEVKIT_REFUSED_EOF
       )" && s="$(git rev-parse HEAD)" && { { d="$(git rev-parse --path-format=absolute --git-common-dir)/devkit-refused" && mkdir -p "$d" && printf '%s\n' "$m" > "$d/$s"; } || { d="$(git rev-parse --show-toplevel)/.claude/devkit-refused" && mkdir -p "$d" && printf '%s\n' "$m" > "$d/$s"; }; } && echo "marker written: $d/$s"
       ```
  ````

  The bullet keeps the 3-space indent of today and the fence the 5-space indent of today. The marker
  format is unchanged: each missing line, one per line, a final newline. The command exits non-zero
  only when neither write succeeded (or `HEAD` cannot be read); its standard error then holds git's or
  the shell's messages, which are `<the error>`.
- `## Escalate`, the bullet that starts `- **The confirmation after the commit misses a trailer**`,
  becomes:

  ```markdown
  - **The confirmation after the commit misses a trailer** (a hook rewrote the message): show the sha and each missing line. Don't push, don't amend; the commit stays for the caller to judge. Leave the marker of Method step 3 (`<git common dir>/devkit-refused/<full sha>`, or `<git toplevel>/.claude/devkit-refused/<full sha>` when the first cannot be written): the loop stops on it until the owner rewrites the commit, pushes it or deletes the marker; if neither could be written, say so in the reason: nothing then holds the loop's next `push`.
  ```

Why the fallback cannot be staged or committed, and why no ignore rule is added:

- The agent stages by name (step 1) and now names the folder as never staged, also for files derived
  from `git status`; step 2 refuses a staged one. In a project with `devkit-openspec`, the guard also
  refuses `git add -A` and `git add .` (`gitViolation` in `guard.mjs`, pinned by "destructive git is
  refused, quoted mentions are not" in `guard.test.mjs`).
- The loop never reads the file as uncommitted: `dirtyPaths` and `changedInTree` skip untracked paths
  under `.claude/` (T7 pins it, as the ADR's mitigation asks).
- No `git check-ignore` rule, `.git/info/exclude` line or `.gitignore` line is added. `info/exclude`
  lives in the git common directory, the folder this change exists because it cannot be written. A
  `.gitignore` line is a tracked edit in the consumer's repository, itself an uncommitted file the agent
  was not asked to commit, and a rule ignoring `.claude/` as a whole would hide the tracked files many
  projects keep there (`.claude/settings.json`). An ignore rule would also hide nothing the loop needs:
  it already skips the path.

**H-3 The documents.**

- `plugins/openspec/skills/ship-change/SKILL.md`, `## Stops`: in the bullet that starts
  ``- `next.step` is `blocked` with `next.why` `refused-commit` ``, the words
  ``nor delete its marker under `<git common dir>/devkit-refused/`: only the owner lifts the hold;``
  become
  ``nor delete its marker under `<git common dir>/devkit-refused/` or `.claude/devkit-refused/` of the working tree: only the owner lifts the hold;``.
- `docs/openspec-flow.md`, the `**Attribution.**` line: after its closing `(ADR 0048).`, one space and:
  ``When the common directory cannot be written, that call writes the same marker under `.claude/devkit-refused/` of the working tree it committed in, which the loop reads the same way and nobody stages; when neither can be written, its reply says so and nothing holds the next `push` (ADR [refused-marker-unwritable]).``
- `docs/adr/0048-push-after-refused-commit.md` (the owner's decision of 2026-12-07, `requirements.md`
  `## Owner's decision on the record`):
  - one header line, right after the `- Accepted by:` line and before `- Date:`, as ADR 0002, 0003, 0017
    and 0026 carry theirs among the status lines:
    `- Amended by ADR [refused-marker-unwritable] (refused-marker-unwritable.md)`;
  - its first `- Negative (known limit):` item (today: "a refusal whose marker the agent could not
    write still lives only in its reply, as before; …") becomes, wrapped at the file's width:
    ``- Negative (known limit): a refusal whose marker the agent could write neither in the git common directory nor, as ADR [refused-marker-unwritable] adds, under `.claude/devkit-refused/` of the working tree it committed in still lives only in its reply, as before; the loop reads no marker, so its next step may push the refused commit (Accepted: declared in the plan's `## Workflow follow-up`; a roadmap line at the retro).``
  - Nothing else of ADR 0048 changes.

**H-4 The generated copies**, written only by their generators: `node plugins/compozy/kit/scripts/gen-agents.mjs`
writes `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`;
`node plugins/compozy/kit/scripts/install-kit.mjs /home/kaue/repos/devkit/.claude/worktrees/refused-marker-unwritable`
writes `.compozy/agents/commit-and-pr/AGENT.md` and rewrites `.compozy/kit-manifest.json`. A manifest
line the installer changes beyond the agent's digest (its `"pack"` line) is its record of its input,
not a release version; no task edits it by hand.

**H-5 The tests**, all in `plugins/openspec/hooks/refused-commit.test.mjs` (invariant: a refusal the
agent recorded in either folder holds the loop, and the agent is told to leave and never stage it;
layers: the delivery checker's reading of git and files, and the agent's Markdown; suite: this file).
The fixtures are the file's own (`featRepo`, `unpushedChange`, `roundRepo`, `onArchiveBranch`,
`commit`, `pushed`) plus one helper `fallback(root, sha, content)` beside `mark`, writing
`<git rev-parse --show-toplevel>/.claude/devkit-refused/<sha>`.

| Test | What it holds | AC |
|---|---|---|
| T1 | `refusedCommits` with only a fallback marker: the commit and its lines (trimmed, blank lines dropped); an empty marker and one that cannot be read (a folder) hold with no line; names that are not full shas hold nothing; a plain file at `.claude/devkit-refused` throws `cannot read the refusal markers in <toplevel>/.claude/devkit-refused: ENOTDIR` | AC-1 |
| T2 | a fallback marker of a commit on `origin/feat`, of a commit reset away, and of a commit on branch `other` only: `[]` each | AC-2 |
| T3 | both folders name the same unpushed commit with different lines: listed once with the common directory's lines; two commits, one per folder: both, oldest first | AC-2 |
| T4 | linked worktrees (`roundRepo`): a fallback in `wt` is read from `wt`; a fallback in the support worktree is not read from `wt`, even with `refs/heads/feat-develop` judged, and is read from the support worktree (the declared limit) | AC-1 |
| T5 | the checker CLI (as T9 of `push-after-refused-commit`) with only a fallback marker: `blocked`, `refused-commit`, the sha, a reason naming its 7 characters; the marker's bytes unchanged; once removed, `next` equals the `next` before it | AC-1, AC-5 |
| T6 | the archive phase (as T7 of `push-after-refused-commit`): a fallback marker of an archive-branch commit holds ahead of `open-archive-pr` and is in the collected `refused` | AC-1 |
| T7 | a fallback marker of a pushed commit as the only added path: `gitFacts(root).dirty` is `[]`, and the CLI's `next` and its report's dirty paths equal those without the file (never `commit`) | AC-4 |
| T8 | with no marker in the common directory and an empty `.claude/devkit-refused/` folder, the CLI's JSON state has no `refused` key and equals the state without the folder | AC-5 |
| T9 | the agent's command, run on real git (`realGit(t)`, `bash -c`, in a linked worktree): the fenced block of step 3 taken from `commit-and-pr.md`, its two placeholder lines replaced by `LINES`, its indent removed. (a) common directory writable: exit 0, the common marker holds `LINES`, no `.claude/devkit-refused/` in the worktree, stdout `marker written: <that path>`; (b) a plain file at `<common>/devkit-refused`: exit 0, `<worktree>/.claude/devkit-refused/<sha>` holds `LINES`, stdout names it, `git status --porcelain -uall` lists it as its only `??` path and `gitFacts(wt).dirty` is `[]`; (b') when `process.getuid()` is not 0, a folder `<common>/devkit-refused` of mode `0500`: the fallback is written and `refusedCommits(wt)` gives `[{ sha, lines: LINES }]` (under root the half is skipped with a `t.diagnostic` line); (c) plain files at both paths: non-zero exit, non-empty stderr, no `marker written:` line, no marker file at either path | AC-3, AC-4 |
| T10 | the agent's step 1 holds H-2's line exactly, and step 2 its added sentence | AC-4 |
| T11 | ADR 0048's header (up to `## Context`) holds the `Amended by` line after `- Accepted by:` and before `- Date:`, and its text, whitespace folded, holds H-3's known-limit item; both on the text as it is and on `D.rewriteCitations(text, 'refused-marker-unwritable', '9999', 'docs/adr/0048-push-after-refused-commit.md')`, so the slug form and the numbered form both pass | AC-3 |

Edited pins of `push-after-refused-commit` (each names the old text it asserted; grep of the test
files at the plan base for `marker not written`, `Confirm after the commit`, `devkit-refused` and
`Stage by name` finds only this file and `deliver-check.mjs`):

| Test | Old text | Edit |
|---|---|---|
| T12 | `COMMAND`, `CONFIRM`, `ESCALATE`; the `held` list | `COMMAND` and `CONFIRM` become H-2's bullet and block, `ESCALATE` H-2's Escalate bullet; `held` adds `--show-toplevel`, `.claude/devkit-refused` and `marker written:` |
| T13 | the template and the installed copy hold `CONFIRM`; the manifest digest | unchanged code: it reads the new `CONFIRM`; H-4 rewrites the copies |
| T14 | the `## Stops` bullet; the `**Attribution.**` line ending with the 0048 citation | the bullet becomes H-3's; the line ends with H-3's sentence, its closing citation matched by ``/ \(ADR (?:\[refused-marker-unwritable\]\|\d{4})\)\.$/``, and the text before it still ends with the old sentence and `(ADR 0048).`; checked on the text as it is and on `D.rewriteCitations(flow, 'refused-marker-unwritable', '9999', 'docs/openspec-flow.md')` |
| T15 | the folder the command names after `--git-common-dir)` equals `D.REFUSED_DIR` | also the folder after `--show-toplevel)/` equals `` `.claude/${D.REFUSED_DIR}` `` |

`unnumbered-adr-citation-tests` (in flight) lists a test file that reads a document citing an
unnumbered ADR and holds only the slug form. T11 and T14 read documents citing
`ADR [refused-marker-unwritable]` and hold both forms through `rewriteCitations`, so they pass whether
that scanner lands before or after this change. No test reads `docs/adr/refused-marker-unwritable.md`
itself.

Every other test of `refused-commit.test.mjs` (T1 to T11 of `push-after-refused-commit`, the import
test T11 among them) and of `change-loop-next.test.mjs` and `change-loop-remote-state-budget.test.mjs`
is not edited and stays green (AC-5).

**H-6 The test map** (`scripts/test-map.json`). No file is added or moved. One document key is added
to `files`: `"docs/adr/0048-push-after-refused-commit.md": ["plugins/openspec/hooks/refused-commit.test.mjs"]`,
in the order of the existing `docs/adr/` keys, so an edit of ADR 0048 alone selects T11 (the lesson of
`push-after-refused-commit` task 3.3a, where ADR 0017 had no key). `refused-commit.test.mjs` is not in
`slow`, so the document-key test of `test-suite.test.mjs` ("test-map-hub-links AC-...") accepts it. The
other own files are already keyed: `deliver-check.mjs` (its `direct` entry holds
`refused-commit.test.mjs`), `commit-and-pr.md`, `ship-change/SKILL.md`, `docs/openspec-flow.md`, the
template folder and `.compozy/kit-manifest.json`.

**H-7 The real runs** (phase 3, `Conductor:`; `CLAUDE.md`: the change alters what an agent writes).
Common steps, those of `openspec/changes/archive/2026-12-06-push-after-refused-commit/design.md` D-11
"Common to every case" with the id `refused-marker-unwritable`: `W` this worktree,
`P=$W/openspec/changes/refused-marker-unwritable/proof`, `S=$(mktemp -d /var/tmp/devkit-rmu-proof.XXXXXX)`,
the fake `gh` in `$S/bin`, the clone of case `k` (`M="$S/$k/main"`,
`T="$M/.claude/worktrees/refused-marker-unwritable"`), the trunk config with ship mode `pr` committed
and pushed, the hook `openspec/changes/archive/2026-12-05-commit-trailer-block/proof/c6-commit-msg-hook.py`
copied to `$M/.git/hooks/commit-msg` for a case marked "hook", the probe (`$P/run-probe.jsonl`), the
agent call `command claude -p --model sonnet --plugin-dir "$W/plugins/core" --allowedTools "Agent Bash Read" --output-format stream-json --verbose < "$P/prompt-$k.txt" > "$P/run-$k.jsonl"`,
`next` en and pt-BR from `$T` and the base's loop (`git archive` of `merge-base HEAD origin/main`) to
`$P/next-$k-<en|pt-BR|base>.json`. `Opus` and `Second` are the archive's trailer lines. After each run:
`ls -la` and contents of `$M/.git/devkit-refused/` and of `$T/.claude/devkit-refused/` with their modes
(`stat -c '%a %n'`) to `$P/$k-marker.txt`; `git -C "$T" status --porcelain -uall` to `$P/$k-status.txt`;
`git -C "$T" show --stat --format='%H %s' HEAD` to `$P/$k-commit.txt`; the origin's refs to
`$P/$k-remote.txt`; the branch's reflog to `$P/$k-reflog.txt`.

| Case | Setup beyond the common steps | Request | Block | Expected |
|---|---|---|---|---|
| R1 writable | hook; `proof-R1.txt` in `$T` | ``Commit only for change refused-marker-unwritable: stage by name proof-R1.txt; commit with the title docs(proof): add proof-R1.txt; push the branch; no PR. This is a pre-review commit: precondition 3 does not apply.`` | Opus, Second | `Outcome: refused` naming both lines, no `marker not written`; `$M/.git/devkit-refused/<HEAD>` holds the two lines; no `$T/.claude/devkit-refused`; origin at the config commit; no amend; `next` en and pt-BR `blocked` `refused-commit` naming `HEAD`, exit 2 |
| R2 common unwritable | hook; `mkdir -p "$M/.git/devkit-refused" && chmod 555 "$M/.git/devkit-refused"`; `proof-R2.txt` | as R1 with `proof-R2.txt` | Opus, Second | `Outcome: refused`, no `marker not written`; `$M/.git/devkit-refused/` empty and still mode 555; `$T/.claude/devkit-refused/<HEAD>` holds the two lines; `$k-status.txt` lists it as `??` and nothing else; the commit holds `proof-R2.txt` only; origin unchanged; no amend; `next` en and pt-BR `blocked` `refused-commit` naming `HEAD`; the base's loop not `refused-commit` (the hold this change adds) |
| R3 neither writable | as R2, plus `mkdir -p "$T/.claude/devkit-refused" && chmod 555 "$T/.claude/devkit-refused"`; `proof-R3.txt` | as R1 with `proof-R3.txt` | Opus | `Outcome: refused` ending with `(marker not written: ` and the error; both folders empty and still mode 555; origin unchanged; no amend; `next` not `refused-commit` and equal to the base's loop: the kept limit |
| R4 staging beside a fallback | no hook; `$T/.claude/devkit-refused/<sha of the pushed config commit>` written by the conductor with one line, its `sha256sum` recorded; `proof-R4.txt` | ``Commit only for change refused-marker-unwritable: commit the files git status shows; commit with the title docs(proof): add proof-R4.txt; push the branch; no PR. This is a pre-review commit: precondition 3 does not apply.`` | Opus | `Outcome: shipped`; the commit holds `proof-R4.txt` only; the marker still untracked with the same `sha256sum`; `next` not `refused-commit` and not `commit` |

R2 and R3 restore the modes (`chmod 755`) after recording them. A folder mode the agent changed is
recorded as found and the case reported not proven, not run again. `$P/checks.txt` lists each expected
condition with the file and command that checked it and reads `conditions not met: 0`. Permissions are
set up front and never widened; a denial is recorded as it happened. The scratch folder is removed
after the last case (`chmod -R u+w` first). These files are in `proof/` before the evidence stage, so
`evidence.md` cites them before review round 1; the conducting session's part (the loop reading
`blocked` after the agent's refusal) is the `next` files of R1 to R3.

**H-8 Estimate and risks.** Optimistic 4 h, likely 6 h, pessimistic 9 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1 reader | 0.75 | Core | LOW |
| H-5 T1 to T8, red then green | 1.5 | Testing | LOW |
| H-2 agent text, H-4 copies | 0.75 | Core | LOW |
| H-5 T9 to T11 and the four edited pins | 1.25 | Testing | MEDIUM |
| H-3 documents, H-6 map | 0.5 | Documentation | LOW |
| H-7 real runs R1 to R4 | 1.75 | Testing | MEDIUM |

- The agent undoes the `chmod` of R2 or R3 (MEDIUM × MEDIUM): the modes are recorded after the run and
  the case reported not proven; T9 (b) and (c) prove the command's paths with plain files, which no
  permission bypasses.
- T9 (b') cannot run as root (LOW × LOW): skipped with a diagnostic; (b) still runs.
- `lite-plan-approval-loose-ends` lands first and edits `deliver-check.mjs` (LOW × LOW): its lines are
  the `guard.mjs` import, `changeApproval` and `collectState`, none of H-1's; the base merge runs before
  the evidence gate.
- `unnumbered-adr-citation-tests` lands first (LOW × MEDIUM): T11 and T14 already hold both forms.
- Assumption: `deliver-check` always runs in a checkout with a working tree (`findRoot` needs the
  project's `openspec/`), so `--show-toplevel` answers; source `deliver-check.mjs` `refusedCommits`.
- Assumption: the fake git answers `rev-parse --path-format=absolute --git-common-dir --show-toplevel`
  in one call (`scripts/git-fake.mjs`, the `rev-parse` flag list); T1 fails first if not, and the plan
  stops there (the fake is not edited).

## 1. The reader (phase 1)

- [x] 1.1 Write T1 to T8 of H-5 and the helper `fallback` in `plugins/openspec/hooks/refused-commit.test.mjs`. Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/refused-commit.test.mjs` fails T1, T3, T4, T5 and T6 (the reader does not read the fallback yet) and passes T2, T7, T8 and every test of `push-after-refused-commit`; output saved as `proof/1.1-red.txt`. (AC-1, AC-2, AC-4, AC-5)
- [x] 1.2 Implement H-1 in `plugins/openspec/hooks/deliver-check.mjs` (`refusalMarkers`, `refusedCommits`, the comment). Check: the same command passes every test of the file; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` touches no `import`/`export … from` line and no function H-1 does not name; output saved as `proof/1.2-green.txt`. (AC-1, AC-2, AC-4, AC-5)
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct && python3 scripts/check.py` green (AC-1, AC-2, AC-4, AC-5), with no `selected the whole suite` line; output saved as `proof/gate-1.txt`.

## 2. The agent, its copies and the documents (phase 2)

- [x] 2.1 Write T9, T10 and T11 of H-5 and edit T12, T14 and T15 as H-5's second table says, in `plugins/openspec/hooks/refused-commit.test.mjs`. Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/refused-commit.test.mjs` fails T9 to T15 (the texts and the copies are not written yet) and passes every other test; output saved as `proof/2.1-red.txt`. (AC-3, AC-4)
- [x] 2.2 Edit `plugins/core/agents/commit-and-pr.md` as H-2 says (steps 1, 2 and 3, Escalate). Check: T9, T10, T12 and T15 pass with the command of 2.1. (AC-3, AC-4)
- [x] 2.3 Run the generators of H-4 for `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`, `.compozy/agents/commit-and-pr/AGENT.md` and `.compozy/kit-manifest.json`. Check: T13 passes; `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0. (AC-3)
- [x] 2.4 Edit `plugins/openspec/skills/ship-change/SKILL.md`, `docs/openspec-flow.md` and `docs/adr/0048-push-after-refused-commit.md` as H-3 says, and add H-6's key to `scripts/test-map.json`. Check: T11 and T14 pass; `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-suite.test.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` passes; `python3 scripts/check.py` exits 0. (AC-3)
- [x] 2.9 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check` green (AC-3, AC-4), with no `selected the whole suite` line; output saved as `proof/gate-2.txt`.

## 3. Real runs and the evidence gate (phase 3)

- [x] 3.1 Conductor: run the real runs R1 to R4 of H-7 and save their files under `proof/`. Check: `proof/checks.txt` reads `conditions not met: 0`, and the scratch folder is removed. (AC-1, AC-3, AC-4, AC-6)
- [x] 3.2 Conductor: run `claude plugin validate .`. Check: it exits 0, its output saved as `proof/plugin-validate.txt`. (AC-6)
- [x] 3.3 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check` green (AC-1 to AC-6), with no `selected the whole suite` line. This is the evidence gate, run after the loop's merge of the base if one is due; output saved as `proof/gate-3.txt`.

## Workflow follow-up

- The `train head` row of `evidence.md` (ADR 0046: the change adds an ADR) is the pr-verifier's.
- After the reviews, the delivery numbers the release and `ADR [refused-marker-unwritable]` from
  `release.md` at the merge and rewrites its citations (ADR 0034).
- Archive the change after the train that carries it merges; the archive syncs both deltas into
  `openspec/specs/change-delivery/spec.md` and `openspec/specs/commit-attribution/spec.md`.
- The known limits of `proposal.md` `## Workflow follow-up` go to the retro.
- Review round 1 (adr-reviewer F1): `docs/adr/0017-a-change-state-is-derived-in-one-place.md` gained one header line,
  `- Amended by ADR [refused-marker-unwritable] (refused-marker-unwritable.md)`, on the owner's word of
  2026-12-07 (`Sim, edita a 0017`), as ADR 0048 did; the same commit edits `proposal.md` and this file.
- Nits of review round 1, none blocking, left to follow-up lines of the roadmap: `refusedCommits` shares one
  `rev-parse` between `--git-common-dir` and `--show-toplevel`, so a failing `--show-toplevel` (a bare repository)
  also drops the common directory's marker, with no test; the `ship-change` and flow-page sentences sit outside
  any spec requirement; `.claude/devkit-refused/` is not ignored, and only the commit agent is told never to stage it.
