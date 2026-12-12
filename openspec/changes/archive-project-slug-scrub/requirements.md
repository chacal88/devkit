<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> archive-project-slug-scrub (after: archive-home-path-scrub) — declared by the retro of archive-home-path-scrub (2026-12-10): 431 archive lines hold the owner's login in a dashed Claude project-folder name (`-home-<user>-repos-...`, `-Users-<owner>-...`), which the home-path check does not flag and the scrub left; rewrite them to a neutral slug and extend the check to flag the dashed form; its test: an archive file holding a dashed slug fails the check, red when the extension is removed; the 84 bare lines are reviewed in the same change and rewritten only where they name the owner

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
