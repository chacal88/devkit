<!-- devkit-stage requirements result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Requirements

## Request

> declared by the retro of auto-merge-requirement-openspec-only (2026-12-08): `openspec validate --specs --strict` exits 1 on `main` (36 "Requirement text is very long" warnings in 12 canonical specs at `fa3f560d`, 35 at `9d6ed0cc`), so no change can use it as a gate; split each long requirement into requirements that each state one behaviour, keeping every scenario. Test: the strict run exits 0 and the specs' own tests stay green.

## Assumptions

- Grill: answered by the coordinator, who holds the owner's delegation for routine choices in this round; the owner typed the request today.
- The count is measured again on `main` at `88c6e65b` with the pinned CLI (`@fission-ai/openspec@2.0.0`, `npx --no-install openspec`): `openspec validate --specs --strict` exits 1, 15 of 29 specs fail, 44 warnings, every one "Requirement text is very long (>500 characters)"; no error, no other warning. The line's 36 in 12 specs is stale. The plan lists each warning by spec file, requirement index and header.
- A split keeps the behaviour: every long requirement becomes two or more requirements that each state one behaviour and carry `SHALL`; every existing scenario stays, under the requirement it belongs to, word for word; no behaviour is added or removed. The long text is the rule's statement (the body before the first scenario); the limit is 500 characters of that body.
- In the change's deltas a split is `REMOVED` under the old header plus `ADDED` under each new header (`MODIFIED` cannot drop or move a scenario).
- The pin is a new test, `plugins/openspec/hooks/specs-strict.test.mjs`, that runs `openspec validate --specs --strict` and fails on exit 1, with the CLI the repository's other tests use (on `PATH`; CI installs 2.0.0 before the suite). `scripts/check.py` has no `repo:openspec-cli` check to extend (it holds no CLI step, and CI runs it before the CLI is installed), so a test is the pin; `scripts/test-map.json` maps the 15 spec files to it so an edit of a spec runs it under `--own-files`.
- Tests that read a canonical spec and the text they pin are listed in the plan before any delta is written; the one whose pinned header is split (`change-coordination`, "A change archived on the default branch is not unfinished", read by `plugins/openspec/hooks/change-loop-declared-ends.test.mjs`) is edited in the same commit.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `openspec validate --specs --strict` exits 0 on the branch, with no warning; its output lines are in `proof/`.
- AC-2: Every one of the 44 requirements the plan lists is gone from the canonical specs after the change is applied, replaced by requirements of 500 characters or fewer; every scenario of each old requirement appears, unchanged, under exactly one new requirement.
- AC-3: The new test fails on `main` (exit 1, the 44 warnings) and passes on the branch.
- AC-4: The specs' own tests (the files that read a canonical spec) stay green, the pin edited where a header is split.

## Out of scope

- Any change to what a requirement says (no behaviour, scenario or wording change beyond the split and the sentence each new requirement needs to state its own `SHALL`).
- Changing the CLI's limit or version, or the CLI's other validation.
- Specs that already pass.
