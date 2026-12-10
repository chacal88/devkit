<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> archive-home-path-scrub: declared by the retro of check-py-home-path-in-changes (2026-12-08): files under openspec/changes/archive/ hold an absolute home path, the owner's own name among them, in a public repository; scrub them to $HOME (their proof files and reviews are extracted lines, so a replacement keeps their meaning), then drop the archive exclusion from the home-path check of scripts/check.py, so that every file under openspec/changes/ is covered; its test: a file under the archive that holds a home path fails the check, red when the exclusion is back

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
