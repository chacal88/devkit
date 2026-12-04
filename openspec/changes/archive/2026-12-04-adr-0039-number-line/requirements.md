<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] adr-0039-number-line (after: git-seam-tests) — found by git-seam-tests' readiness (2026-11-29): `docs/adr/0039-multi-roadmaps.md` still says `Number: none ... the delivery gives it the next free number` under its title `ADR 0039`; state the number and how it was given, as `docs/adr/0041-git-seam-tests.md` does.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Classification: domain=process type=bug flags=[] (confirmed).
- Only the `- Number:` item of `docs/adr/0039-multi-roadmaps.md` changes. Its text becomes: `Number: 0039,
  given by hand before the delivery train, in commit 1fcd12d9 of change multi-roadmaps (2026-11-29),
  because the train renumbers a record at the join and the links of the change's files did not follow`.
- `1fcd12d994c13791f54ceaa672d8cb88122fee7b` is an ancestor of `origin/main` and is the commit that renamed
  `docs/adr/multi-roadmaps.md` to `docs/adr/0039-multi-roadmaps.md`.
- The record is accepted and normally not edited: this edit corrects a fact the record states wrong (its
  number and how it was given), changes no decision, and the adr-reviewer judges it.
- No test pins the `Number:` item (`plugins/openspec/hooks/guard.test.mjs` pins the ADRs line of
  `openspec/config.yaml` only), and no test is added.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `number-line-states`: the `Number:` item of `docs/adr/0039-multi-roadmaps.md` states 0039, that it
  was given by hand before the delivery train, the commit, the date and the reason.
- AC-2: `no-other-line`: no other line of any record under `docs/adr/` changes.
- AC-3: `check-passes`: `python3 scripts/check.py` passes.

## Questions asked

1. [scope | end effect] Replace only the `Number: none ...` item of ADR 0039 with the text above, with AC-1 to
   AC-3, no new test, and the same stale item in other records left out? -> Yes. Given by the coordinator's
   session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-04.

## Out of scope

- The same `Number: none` item in ADRs 0036, 0037, 0038 and 0044: one roadmap line proposed in the retro,
  after checking that each was numbered and still says none.
