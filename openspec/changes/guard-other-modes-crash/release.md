# Release note

packs:
- devkit-openspec: patch

## The guard blocks its own crash on edits and hand-offs, and reads shell destinations and merge commands more exactly

- **devkit-openspec**: when the `edit` or `agent` hook of `guard.mjs` fails on an error of its own (a
  rejection of the hand-off lock included), it writes one line `devkit guard: <error message>` and now
  blocks the call (exit 2) in a project that chose devkit, or when the guard cannot tell whether it did;
  in a folder with no project, or a project that selects neither devkit schema, it still exits 1. The
  `ask` hook keeps letting the question through on its own error, and the locks still let an action
  through when their own reads fail. `DEVKIT_BYPASS=1` still lets every call through.
- **devkit-openspec**: the shell hook reads the destination of `cp`, `mv`, `install`, `touch`,
  `truncate`, `sed -i` and `perl -i` from the command's own words, so `2>/dev/null`, `2>&1`, `| cat`,
  `&`, a comment or a continued line is no longer judged as a file in the checkout, and a command after
  a `|` or `&` is read as a command of its own. A command it cannot read exactly (a `\` escape, a
  substitution or an expansion, a quote it cannot pair, a `&>`, `>|` or `>&` redirection to a file) is
  still judged by its last word as written too.
- **devkit-openspec**: a checkout with no active change is no longer held by a sibling worktree's
  unapproved change when it is on its own `chore/archive-<id>` branch with `<id>` archived, and the
  refusal names the path it judged.
- **devkit-openspec**: the release rule of `gh pr merge` reads `-R`/`--repo` written before `merge` and
  an inline `GH_REPO=` (after `then` or `{` too), leaves `--help`, `-h`, an `echo` or `printf` of the
  words and a comment alone in a command it can read exactly (no `\` escape, substitution, expansion,
  function or alias definition, or quote it cannot pair; any other command has every merge judged), reads
  a remote written `host:owner/name` or ending in `/`, and bounds all the pull request views of one
  command by one 6 s limit.
- Repository: ADR [guard-edit-agent-crash-fails-closed] records the crash decision;
  `docs/openspec-flow.md` states the new rules, and its broken link to ADR 0058 is repaired.
