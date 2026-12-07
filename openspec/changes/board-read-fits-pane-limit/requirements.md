<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> board-read-fits-pane-limit (after: panels-board-extras) — found by panels-board-extras' retro (2026-12-06): the roadmap board read that the pane runs took 221 s by hand, 26 s of it CPU, against the panel's 120 s limit, so the live pane cannot draw the board and the counts, the machine on each card and the Open link of panels-board-extras were proven only on the panel's own render of the real board. Measure the read, cut the part that waits rather than computes so it fits inside the limit, and prove it on the live pane.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
