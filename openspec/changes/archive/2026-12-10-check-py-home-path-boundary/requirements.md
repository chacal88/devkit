<!-- devkit-stage requirements result=passed attempt=1 commit=51c9529e83b3512d971e6211a146649cad49bac9 -->
# Requirements

## Request

> check-py-home-path-boundary: make HOME_PATH in scripts/check.py case-insensitive and anchored at a path start (declared by the retro of check-py-home-path-in-changes, 2026-12-08: it is case-sensitive, so a lowercase users folder is missed, and unanchored, so a path segment in the middle of a longer path is refused), each with its test, red when the change is removed

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Confirmed by the owner's coordinator (delegated), 2026-12-10.
- Only `HOME_PATH` in `scripts/check.py` changes (and the one check that uses it); the line report,
  the files read and the archive exclusion stay as they are.
- Case-insensitive: `/users/`, `/USERS/`, `/Home/` and a lower-case drive letter (`c:\users\`) are
  refused like their usual spelling.
- Anchored at a path start: the slash (or the `C:` drive) of the home folder must come after the start
  of the line, a space or tab, a quote (`"` or `'`), a backtick, `=`, a colon (a `<host>:` prefix) or
  `file://` (a stack-trace URL). A home folder in the middle of a longer path (a folder name, then the users or home
  folder, then a name) is not refused.
- The colon and `file://` anchors are added to the coordinator's list because a run of the new pattern
  over the repository on main showed that without them 2087 archived stack-trace lines
  (`file:///Users/<name>/...`) and three `avel:/home/...` lines stop being reported.
- The same run: the new pattern newly reports no line anywhere, and stops reporting one line (a
  mid-path match in `openspec/changes/archive/2026-11-24-stage-models/proof/fix-run.jsonl`).
- A name still starts with a letter or digit, so `$HOME`, `~` and a placeholder in angle brackets pass.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: a file under an active change that holds `/users/<name>/x`, `/HOME/<name>/x` or
  `c:\users\<name>\x` fails the check with the usual line, one case per spelling.
- AC-2: a file holding the home folder after each anchor (line start, space, quote, backtick, `=`,
  colon, `file://`, and a `C:` drive after a space) fails the check, one case per anchor.
- AC-3: a file whose only match is in the middle of a longer path (a path whose users or
  home segment follows another folder name) passes, one case per example.
- AC-4: the tests of AC-1 and AC-3 are red when the matching change (case flag, anchor) is removed,
  proven once per half.
- AC-5: `python3 scripts/check.py` on this repository ends with `all checks passed`.

## Out of scope

- Scrubbing the archive: the line `archive-home-path-scrub`.
- Other public-repo rules (hostnames, other projects' names).
