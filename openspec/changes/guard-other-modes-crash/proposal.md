<!-- devkit-stage proposal result=passed attempt=1 commit=0712f742614410be23ea95100314a1acdedcd430 -->
# Proposal

Change: `guard-other-modes-crash` · Date: 2026-12-13, revised 2026-12-14 for review round 1 and 2026-12-15 for the finding of task 1.12 · Owner: the project owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [decisions.md](decisions.md), ADR
[guard-edit-agent-crash-fails-closed] in `docs/adr/guard-edit-agent-crash-fails-closed.md`,
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-8). Plan base: the branch at `0712f742`, opened on `main` at `9e941496` (train 136); no fetch
was made for this plan.

## Why

The guard (`plugins/openspec/hooks/guard.mjs`) has four gaps, all in one file. First, an uncaught
crash of its `edit` or `agent` mode exits 1, so the write or hand-off it was judging runs unguarded.
Only `bash` blocks on its own crash (ADR 0058). Second, the shell rule reads shell syntax (`2>/dev/null`,
`| cat`, a comment, a trailing `\`) as the destination of `cp` or `sed -i`. That junk path lands in the
checkout and is refused by a sibling worktree's unapproved change. Third, that sibling rule refuses a
checkout on its own archive branch, and its reason does not say which path it judged. Fourth, the
release rule of `gh pr merge` misses `-R`/`--repo` before `merge` and `GH_REPO=`. It judges echoed,
commented and `--help` words as merges, misses two remote forms and gives each `gh pr view` its own 6 s
inside a 10 s hook.

## What Changes

- **Crash rule (AC-8 to AC-11).** The `isMain()` dispatch runs `edit` and `agent` as it runs `bash`:
  in a promise chain, one stderr line `devkit guard: <err>`, then the exit `crashExit(input)` gives
  (renamed from `bashCrashExit`). That is 2 where the session's project adopted devkit or adoption
  cannot be told, and 1 where it clearly did not. `ask`, `session`, `stop`, `subagent-stop` and `ci`
  are unchanged, and so are the locks' own fail-open catches (ADR 0011). The new record is ADR
  [guard-edit-agent-crash-fails-closed], drafted by the adr-author. Its scope sentence: "it covers an
  error that reaches the dispatch of the `edit` and `agent` modes, and the `ask` mode's own catch".
  ADR 0058's scope sentence ("The other modes (`edit`, `agent`, `ask`, ...) are outside it and keep
  what they do on a crash today") is a statement of scope, not a decision. The new record applies
  ADR 0058's rule and does not amend it.
- **Shell destinations (AC-1).** `bashWrites` reads the destination of `cp`, `mv`, `install`, `touch`,
  `truncate`, `sed -i` and `perl -i` as the last of the command's own words. Redirections and their
  targets do not count, the words stop at a `#` that starts a word, and an unescaped `|` or `&` ends
  one command's words, the command after it read as a command of its own. A `|`, `&` or `#` inside `$( )`, backticks, `<( )`, `>( )` or `${ }` ends no word. Continued
  lines are joined after the here-documents are removed, and never inside a comment.
  The redirection and `tee` captures are unchanged. A line continues only on an odd number of `\`,
  joined with nothing between. A command that holds a `\` escape, a substitution, an expansion, a
  quote the guard cannot pair or a `&>`, `>|` or `>&` redirection to a file is judged by the base's last
  words as well (tasks.md H-9).
- **Sibling rule (AC-2, AC-3).** The reason of `siblingApprovalViolation` ends with `Judged: <path>.`
  The rule also adds one exemption: a checkout whose own branch is `chore/archive-<id>`, with `<id>`
  in its `openspec/changes/archive/`, is not refused.
- **Release rule of `gh pr merge` (AC-4 to AC-7).** `-R`/`--repo` (in every form) between `gh` and
  `merge` names the repository, and so does an inline `GH_REPO=`. The command's own option after
  `merge` wins, then the one before it, then `GH_REPO=`. A `$( )` or backtick substitution as that value
  before `merge` is unreadable, like a quoted or variable one; one holding `;`, `&&`, `||`, a new line or,
  after `-R`/`--repo`, a parenthesis is not read (tasks.md H-4). These are no merge: `--help`/`-h`, a match
  whose simple command starts with `echo` or `printf` (unless a `|` follows it), and a match inside
  a comment. `REMOTE_URL` reads `host:owner/name` with or without `user@`, and a trailing slash. All
  `gh pr view` calls of one command share one 6 s bound (`boundedGhRunner`). The `--help`, `echo`,
  `printf` and comment readings apply only to a command the guard reads exactly (no `\` escape,
  substitution, expansion, function or alias definition, or quote it cannot pair); any other command is
  read as the base read it, with every merge judged. A reserved word such as `then` or `{` before
  `GH_REPO=` or `echo` is skipped (tasks.md H-9).
- **Docs.** `docs/openspec-flow.md`: the release-rule row of "The gates", the "Where the hooks act"
  crash sentence, its Troubleshooting row and the shell-writes bullet of the limits. The one broken
  ADR 0058 link, in "Where the hooks act", is repaired; the Troubleshooting row's link was already well
  formed. The hooks row of `plugins/openspec/README.md` stays
  true, and no other document states these rules (checked with `grep`).

Non-goals: `gh pr merge --admin` (`GIT_RULES`); `gh pr merge` through `xargs`, `env`, `sudo`, a script
or the web UI; a `GH_REPO` exported earlier; the crash of `session`, `stop`, `subagent-stop`, `ci`; a
hook timeout or a `guard.mjs` that fails to load; the redirection capture's miss of `>|` (noted for the
retro).

## Acceptance criteria

- AC-1 `trailing-syntax-is-no-target`: with a sibling worktree's change unapproved, `sed -i` or `cp` whose destination is outside the repository and is followed by `2>/dev/null`, `2>&1`, `| cat`, `&`, a comment or a continued line is not refused; the same command with a product-code destination inside the checkout is refused; a `|`, `&` or `#` inside a substitution or an expansion does not end the command's words; a command after an unescaped `|` or `&` is read as a command of its own, so `touch a & touch src/x.ts` judges `src/x.ts`; a command that holds a `\` escape, a substitution, an expansion, a quote the guard cannot pair or a `&>`, `>|` or `>&` redirection to a file is judged by its last word as written as well.
- AC-2 `refusal-names-the-path`: the refusal for a sibling worktree's unapproved change names the path it judged.
- AC-3 `archive-branch-writes`: in a checkout on `chore/archive-<id>` with `<id>` in its archive and no active change, a write to product code is not refused because of a sibling's change; on a `chore/archive-<id>` branch whose archive lacks `<id>`, and on any other branch with `<id>` archived, it is refused as today.
- AC-4 `repo-forms-are-judged`: `gh -R o/r pr merge <n>`, `gh pr -R o/r merge <n>` (and `--repo`) and `GH_REPO=o/r gh pr merge <n>` are judged by the release rule against `o/r`; a `$( )` or backtick substitution as that value is unreadable, but for the limits of H-4 in tasks.md; a `GH_REPO=` after a reserved word that starts the simple command (`then`, `{`) is read too.
- AC-5 `words-that-merge-nothing`: `gh pr merge --help` (and `-h`), an `echo` or `printf` of the words, and the words in a comment are not judged as a merge; a merge followed by a comment, after a `;` that follows an `echo`, inside `$( )` of an `echo`, or echoed into a pipe is still judged; these readings apply only to a command with no `\` escape, substitution, expansion, function or alias definition, or quote the guard cannot pair, and an `echo` after a reserved word (`then`, `{`) is an echo too.
- AC-6 `remote-forms-are-read`: a remote written `host:owner/name` without `git@`, or with a trailing slash, names its repository, so the clone's own pull request is judged.
- AC-7 `one-time-bound`: all `gh pr view` calls of one command share one 6 s bound; a merge whose view does not fit in it is refused as timed out.
- AC-8 `edit-crash-blocks`: an uncaught crash of `guard.mjs edit` exits 2 when the session's project adopted devkit or adoption cannot be told, exits 1 when it clearly did not, and writes one line `devkit guard: <err>`.
- AC-9 `agent-crash-blocks`: the same for `guard.mjs agent`, a rejection included; an error the lock catches itself still lets the hand-off through.
- AC-10 `ask-stays-open`: `guard.mjs ask` given a payload that makes it fail lets the question through (exit 0).
- AC-11 `crash-rule-recorded`: a new ADR under `docs/adr/`, drafted as `proposed` and accepted by the owner's own words, records the rule for `edit` and `agent`, `ask` left open and the fail-open reads of ADR 0011 kept.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `shell-writes`: adds the destination rule of copy, move and in-place edits, the join of a continued
  line, and the words as written of a command the hook cannot read exactly (AC-1).
- `change-stages`: modifies "The product-code gate looks at the sibling worktrees" (the reason names the path, the archive-branch exemption: AC-2, AC-3). Adds the crash rule of the edit hook (AC-8).
- `coordination-locks`: adds the crash rule of the hand-off hook (AC-9) and the open failure of the ask hook (AC-10).
- `change-delivery`: adds seven requirements to the release rule of `gh pr merge` (AC-4 to AC-7): the
  repository forms, the reserved word, the words that merge nothing, the command it cannot read
  exactly, the continued lines, the remote forms and the one bound.

## Impact

- `devkit-openspec` (patch): `plugins/openspec/hooks/guard.mjs` only. Every `edit` and `agent` hook call
  in a devkit project reaches the new dispatch. Every Bash call with a destination command or
  `gh ... pr ... merge` reaches the new readers.
- Tests: `plugins/openspec/hooks/guard.test.mjs` and `plugins/openspec/hooks/guard-pr-merge.test.mjs`,
  new `describe` blocks only, plus eight `Layer:` comment lines that name `bashCrashExit` and, in review
  round 1, the negative assertion of T20, a line this change itself added. No test
  file is added, so `scripts/test-map.json` is not edited. Both files are `direct` entries of
  `guard.mjs` in the map.
- Docs: `docs/openspec-flow.md`, the ADR file (the adr-author's). CI, schemas, other packs: none.
- Dependencies: ADR 0058 (the `bash` rule reused), ADR 0004 (adoption test, unamended), ADR 0011 (the
  locks' fail-open reads, untouched), ADR 0034 (the delivery numbers the ADR and writes the release
  from `release.md`), ADR 0046 (a change that adds an ADR records the `train head` row), ADR 0036 (the
  `--own-files` gate). Open decisions inherited: none; the owner's acceptance of the ADR is given in
  the plan approval.
- Exit criteria: `env TMPDIR=/var/tmp/gp node scripts/test-suite.mjs --own-files --concurrency=3`,
  `python3 scripts/check.py`, `openspec validate guard-other-modes-crash --type change --strict`.
