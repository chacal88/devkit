<!-- devkit-stage requirements result=passed attempt=1 commit=9d096d96bcbe39f2fe409a219dc7470dc53349fc -->
# Requirements

## Request

> archive-home-path-scrub: declared by the retro of check-py-home-path-in-changes (2026-12-08): files under openspec/changes/archive/ hold an absolute home path, the owner's own name among them, in a public repository; scrub them to $HOME (their proof files and reviews are extracted lines, so a replacement keeps their meaning), then drop the archive exclusion from the home-path check of scripts/check.py, so that every file under openspec/changes/ is covered; its test: a file under the archive that holds a home path fails the check, red when the exclusion is back

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Confirmed by the owner's coordinator (delegated), 2026-12-10; the scope below (path rule only) is
  option A of the coordinator's question, confirmed by the coordinator the same day: dashed project-folder names are a candidate follow-up line for the retro, and `Kaue (chacal88)` is the owner line of every change and stays.
- Recount on main today under `openspec/changes/archive/`: 572 files hold `/Users/` or `/home/` (205 and
  380 files by the two prefixes, some hold both); 534 of them hold the owner's folder on either machine,
  the others hold short fixture names after the folder (such as `me` or `x`)
  that the check also refuses once the exclusion is dropped.
- Replacement rule: a home folder (`/Users/<name>` or `/home/<name>`, a name is letters, digits, `_`
  and `-`) becomes the literal `$HOME`; nothing else in the line changes (a path after it, quotes,
  line breaks, the file's bytes elsewhere stay). One script run from the scratchpad does it, reading and
  writing bytes so an undecodable byte stays.
- Then the `archive` exclusion leaves `check_changes_home_path` in `scripts/check.py` (and its
  docstring and the module docstring bullet): every file under `openspec/changes/` is covered. A change
  folder named `archive-notes` is read as before.
- The scrub and the check edit are separate commits, so a review reads the code diff apart from the
  text diff of about 570 files.
- Not changed: dashed Claude project-folder names (`-home-<name>-repos-...`), the owner's first name in
  prose and a user name that is not part of a home path; the check does not flag them. After the scrub
  the whole archive is searched for the owner's name and the count is reported in `evidence.md` by form
  (text name, ssh user, dashed project slugs, bare); it is not zero for those reasons.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: after the scrub, no file under `openspec/changes/archive/` holds a home folder followed by a name
  (`python3 scripts/check.py` ends with `all checks passed` with the exclusion dropped).
- AC-2: each replaced line differs from its old line only by the home folder becoming `$HOME`
  (a script check over the diff: removing the replacement from the new line gives the old line).
- AC-3: a file under the archive that holds a home folder fails the check with its path and line, one
  case per form; red when the exclusion is back.
- AC-4: a folder under `openspec/changes/` whose name starts with `archive` but is not `archive` is
  still read (the existing `archive-notes` test keeps passing).
- AC-5: the evidence reports the count of the owner's name left in the archive and where it stays.

## Out of scope

- Rewriting dashed project-folder names, the owner's first name in prose, or any text that is not a home path.
- The case-insensitive and anchored pattern: the line `check-py-home-path-boundary`.
