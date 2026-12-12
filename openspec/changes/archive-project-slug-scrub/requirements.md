<!-- devkit-stage requirements result=passed attempt=1 commit=51df832df91f5163576597f64bcb31dbf799c389 -->
# Requirements

## Request

> archive-project-slug-scrub (after: archive-home-path-scrub) — declared by the retro of archive-home-path-scrub (2026-12-10): 431 archive lines hold the owner's login in a dashed Claude project-folder name (`-home-<user>-repos-...`, `-Users-<owner>-...`), which the home-path check does not flag and the scrub left; rewrite them to a neutral slug and extend the check to flag the dashed form; its test: an archive file holding a dashed slug fails the check, red when the extension is removed; the 84 bare lines are reviewed in the same change and rewritten only where they name the owner

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Grilled from the files under the coordinator's go (2026-12-12): no question was asked of the owner and no
  triage agent ran; the coordinator reads these assumptions at the plan stop, before any product code.
- Classification: domain=process, type=feature, flags=[] (strict-assumed).
- "Dashed form" is the Claude project-folder name of a home path: `-Users-<name>` or `-home-<name>`, `<name>`
  starting with a letter or a digit, at the start of a name (line start, space, tab, quote, backtick, `=`,
  `:`, `(`, `/`) or right after a letter or digit followed by `-` (a slug inside a slug). A word like
  `archive-home-path-scrub` is not one.
- The neutral slug is the literal `$HOME` in place of the leading `-Users-<name>` or `-home-<name>`
  (`-home-<name>-repos-devkit` becomes `$HOME-repos-devkit`), the written form the path rule already asks for.
- A bare line "names the owner" when the login is a system account name: the owner and group columns of
  `ls -l` output (rewritten to `user`), the handle in two retros, and one quoted search pattern. The first
  name written as a person (`Kaue (chacal88)`, `delegated to Kaue`) and the full name of the manifests and
  LICENSE stay, as the previous scrub decided for the owner line.
- The rewrite edits files at HEAD only; no history is rewritten.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `dashed-slug-refused` — a file under `openspec/changes/`, the archive included, that holds a dashed
  home folder name makes `python3 scripts/check.py` fail with the file's path and line; its test fails when the
  extension is removed.
- AC-2: `words-with-home-pass` — a name such as `archive-home-path-scrub`, a CLI flag such as `--home-dir` and
  `$HOME-repos` pass the check.
- AC-3: `archive-has-no-dashed-slug` — no file under `openspec/changes/` holds a dashed home folder name.
- AC-4: `archive-has-no-account-login` — no file under `openspec/changes/` holds the owner's login as a system
  account name.
- AC-5: `no-other-text-changed` — every rewritten line differs from the plan base only by the stated
  replacements, and no file under the archive gains or loses a line; shown by a proof that quotes no login.

## Out of scope

- Rewriting Git history.
- The person's name in prose, manifests and LICENSE.
- Login-bearing text outside `openspec/changes/` (`openspec/specs/` and test fixtures): a follow-up if wanted.
