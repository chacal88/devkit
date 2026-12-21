<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of guard-failure-blocks-or-opens (2026-12-12): only the bash mode of guard.mjs blocks on its own crash; an uncaught crash of the edit, agent or ask mode still exits 1, which lets the tool call run unguarded; decide for each of the three whether it fails open or closed, keeping the run locks' fail-open reads of ADR 0011, and pin it with a test.

## Assumptions

- The package of this change was widened by the owner's decision of 2026-12-13 to group small open roadmap lines by area into one change each, relayed by the coordinator: it holds the lines `guard-shell-var-target-sibling-change`, `guard-archive-branch-sibling-change` and `merge-guard-reader-edges` of `openspec/roadmaps/coordinator.md`.
- The request above (line `guard-other-modes-crash` of `openspec/roadmaps/train.md`) is delivered by this change too: the owner said yes on 2026-12-13, relayed by the coordinator. The question put to them: "The guard crashing in the other modes: (a) yes, the same rule as the shell for file edits and agent calls, with a new ADR that comes to you to read before the implementation (recommended); (b) leave it for later." Their typed answer, verbatim: `vou pelo que voce recomenda`.
- `plugins/openspec/hooks/guard.mjs`, the `isMain()` dispatch: an uncaught crash of the `edit` or `agent` mode exits as a crash of `bash` does (ADR 0058's rule, `bashCrashExit`) and writes one line `devkit guard: <err>`; `ask` stays as today (it catches its own error and lets the question through), stated as a decision of the new ADR; the fail-open reads of ADR 0011 stay; ADR 0058 is not reversed. The `session`, `stop`, `subagent-stop` and `ci` modes are unchanged.
- The owner's yes covers the direction, not the record: the ADR's acceptance and the plan approval are their own words on the text.
- `plugins/openspec/hooks/guard.mjs#bashWrites`: the destination of `cp`, `mv`, `install`, `touch`, `truncate`, `sed -i` and `perl -i` is the last word of the command itself, without redirections, without what follows a pipe, a `&` or a comment; a continued line is one line. A target that holds a variable or a quote stays unjudged, as today.
- `plugins/openspec/hooks/guard.mjs#siblingApprovalViolation`: the refusal names the path it judged. The only new exemption is a checkout on a branch `chore/archive-<id>` whose `openspec/changes/archive/` holds that `<id>`; every other checkout with no active change is judged as today.
- `plugins/openspec/hooks/guard.mjs#prMergeCall`: `-R`/`--repo` before or after `pr` and an inline `GH_REPO=` name the repository (a `-R`/`--repo` of the command wins over `GH_REPO=`); a `GH_REPO` exported by an earlier command is not read, as today.
- The `gh pr merge --admin` rule of `GIT_RULES` is not part of these lines and is not changed.

## Acceptance criteria

- AC-1 `trailing-syntax-is-no-target`: with a sibling worktree's change unapproved, `sed -i` or `cp` whose destination is outside the repository and is followed by `2>/dev/null`, `2>&1`, `| cat`, `&`, a comment or a continued line is not refused; the same command with a product-code destination inside the checkout is refused.
- AC-2 `refusal-names-the-path`: the refusal for a sibling worktree's unapproved change names the path it judged.
- AC-3 `archive-branch-writes`: in a checkout on `chore/archive-<id>` with `<id>` in its archive and no active change, a write to product code is not refused because of a sibling's change; on a `chore/archive-<id>` branch whose archive lacks `<id>`, and on any other branch with `<id>` archived, it is refused as today.
- AC-4 `repo-forms-are-judged`: `gh -R o/r pr merge <n>`, `gh pr -R o/r merge <n>` (and `--repo`) and `GH_REPO=o/r gh pr merge <n>` are judged by the release rule against `o/r`.
- AC-5 `words-that-merge-nothing`: `gh pr merge --help` (and `-h`), an `echo` or `printf` of the words, and the words in a comment are not judged as a merge; a merge followed by a comment, after a `;` that follows an `echo`, inside `$( )` of an `echo`, or echoed into a pipe is still judged.
- AC-6 `remote-forms-are-read`: a remote written `host:owner/name` without `git@`, or with a trailing slash, names its repository, so the clone's own pull request is judged.
- AC-7 `one-time-bound`: all `gh pr view` calls of one command share one 6 s bound; a merge whose view does not fit in it is refused as timed out.
- AC-8 `edit-crash-blocks`: an uncaught crash of `guard.mjs edit` exits 2 when the session's project adopted devkit or adoption cannot be told, exits 1 when it clearly did not, and writes one line `devkit guard: <err>`.
- AC-9 `agent-crash-blocks`: the same for `guard.mjs agent`, a rejection included; an error the lock catches itself still lets the hand-off through.
- AC-10 `ask-stays-open`: `guard.mjs ask` given a payload that makes it fail lets the question through (exit 0).
- AC-11 `crash-rule-recorded`: a new ADR under `docs/adr/`, drafted as `proposed` and accepted by the owner's own words, records the rule for `edit` and `agent`, `ask` left open and the fail-open reads of ADR 0011 kept.

## Out of scope

- What `session`, `stop`, `subagent-stop` and `ci` do on a crash.
- A hook timeout and a `guard.mjs` that fails to load.
- `gh pr merge` run through `xargs`, `env`, `sudo`, a script or the web UI.
