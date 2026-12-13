<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> A package of two open lines of openspec/roadmaps/suite.md on which tests a file's edit selects, delivered as one change.
>
> 1. ship-change-skill-reader-map: "scripts/test-map.json's key plugins/openspec/skills/ship-change/SKILL.md does not list plugins/openspec/hooks/guard.test.mjs, which reads the skill, so an edit of the skill does not select it; list it, and make a test fail when a suite test reads the skill and the key leaves it out." List the readers through the exported helpers that read the skill and their callers too, not only literal paths. State on main at f87627a4: specs-strict-map-every-spec already lists guard.test.mjs in the key and test-map-documents.test.mjs fails when a reader is left out; that test knows one exported helper, shipSkill(), by a hardcoded name.
>
> 2. live-reader-guard-outside-families: "the live-reader guard of plugins/openspec/hooks/guard.test.mjs covers only the split test families; find the live reads of openspec/roadmap.md, openspec/config.yaml and docs/adr in the other test files and guard them, or state that there is none. Test: a live read added to a test outside the families, whose map key misses it, fails a test."
>
> Constraints: devkit-lite, no ADR, no screen, no rule reversal. Sibling changes tick-leftover-code-removal and guard-other-modes-crash edit guard.mjs and guard.test.mjs and land first.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
