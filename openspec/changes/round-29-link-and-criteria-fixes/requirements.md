<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> Deliver one OpenSpec change, id `round-29-link-and-criteria-fixes`, that fixes the four roadmap lines `train-renumber-links`, `archive-rewrite-links`, `acceptance-ids-from-list-items` and `status-roadmap-of-open-change` (read each line in `openspec/roadmap.md` on origin/main for its exact statement), and ticks the four lines at its archive. Acceptance criteria, one per defect: (1) when the delivery train renumbers an ADR, every link and reference to it in the change's own files follows, and check.py passes on the train head; (2) `openspec archive` (or the archive step of the loop) rewrites relative links of the moved change folder so check.py passes on the archive branch; (3) `deliver-check` reads acceptance-criterion ids only from the criteria list items, not from a test name quoted inside a criterion's text; (4) `/devkit status` names the roadmap that holds each open change instead of listing it under "Outside the roadmap". Each fix has a test that fails before it.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
