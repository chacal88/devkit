<!-- devkit-stage requirements result=passed attempt=1 commit=6f1de1bbb7271cec0818c3b03e3e3f8e11dd7883 -->
# Requirements

## Request

> approval-words-cut (after: overlap-mediator-adr) — found by the review of overlap-mediator-adr (2026-12-12): `record-approval` cuts the quoted words at 200 characters (`WORDS_MAX` in `plugins/openspec/hooks/change-loop.mjs`) without saying so, and a second record is refused (also found by guard-failure-blocks-or-opens); keep the whole quote, or refuse a longer one before writing.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- `record-approval` (`plugins/openspec/hooks/change-loop.mjs#recordApproval`) refuses words longer than 200, and writes nothing: no `approval.md`, no run record change. The refusal names the limit and the length it got, and a later call with shorter words is accepted (delegated by the coordinator, 2026-12-13).
- The length is counted as the cut counts it today: UTF-16 code units (`String.length`) of the words after white space is collapsed to one space and trimmed. 200 is accepted and 201 is refused (delegated by the coordinator, 2026-12-13).
- The `ask_approval` prompt of `.compozy/loops/devkit-change/loop.yaml` and `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml` states the limit (delegated by the coordinator, 2026-12-13).
- Scope is `record-approval` only: `record-mockup` keeps its cut, and the request-file cut and the 200-character limit of the review input's `args.owner.words` stay (delegated by the coordinator, 2026-12-13).
- The change is widened, under its same id, to a package of three more roadmap lines, by the owner's decision relayed by the coordinator on 2026-12-13: "Your change keeps its id (approval-words-cut) and now also delivers these open lines" — `review-round-limit-record` and `delta-strict-canonical-length` (`openspec/roadmaps/coordinator.md`) and `gate-proof-path-edges` (`openspec/roadmaps/suite.md`). One plan, one gate set, one review. A line that turns out to need an ADR, or to reverse one, is dropped from the package and reported to the coordinator. At the archive the change's own line is ticked by the loop and each absorbed line by hand, with ` (delivered by approval-words-cut)` at its end. A review or retro nit is fixed here or written as a retro note; a new roadmap line only for a real defect a person would hit.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `record-approval` with 201 characters of words exits non-zero with a message that holds 200 and 201, and `approval.md` is absent or unchanged.
- AC-2: `record-approval` with 200 characters of words writes all of them into `approval.md`, and a call that follows a refused longer one is accepted.
- AC-3: the compozy `ask_approval` prompt tells the owner that the words hold at most 200 characters.
- AC-4: `declare review-round` keeps the round count across a fix committed after the second round failed: the loop hands no further round without the owner's words, and records them (line `review-round-limit-record`).
- AC-5: the change's own gate fails, with a test, when a requirement the delta modifies would exceed the strict length limit once applied to the canonical spec (line `delta-strict-canonical-length`).
- AC-6: the proof line written by `change-loop.mjs#sharedLine` drops a home folder followed by a run of dots and one in a `file://<host>/` URL and writes the repository root before a sentence's period as `.`, each with a row of the helper test (line `gate-proof-path-edges`).
- AC-7: a `run-gate` test whose env alone names the folder pins that `runGate` hands the run's env to `machineFolders` (line `gate-proof-path-edges`).

## Answered by triage

1. [scope] Is there anything that requires `record-mockup` to keep its 200-character limit? → the `stop-mockup-approval` row and a test pin it for the approval words (source: `plugins/openspec/skills/ship-change/SKILL.md:53`)
2. [project rules] Does a rule require the words line of `approval.md` to hold at most 200 characters outside conducted runs? → yes, as the form of `approval.md` in the `stop-plan-approval` row and both schemas (source: `plugins/openspec/skills/ship-change/SKILL.md:52`)
3. [edges] Does anything read the words back with a length bound a long quote would break? → no such reader was found, as long as the quote stays on one line (source: `plugins/openspec/hooks/change-loop.mjs:3453`)

## Questions asked

1. [scope] Keep the whole quote, or refuse a longer one before writing? → refuse, naming the limit and the length (coordinator)
2. [scope] Only `record-approval`, or also the other 200-character limits? → only `record-approval` (coordinator)

## Out of scope

- The cut of `record-mockup` words, the cut of request-file approval answers and the 200-character limit of the review input's `args.owner.words`.
