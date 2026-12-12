Verdict: approved
Commit: 79dc9321f24742fc7f8b22bc7db45f0b752cf38f

## Quality review — roadmap-named-split (round 1)

### Findings
- [nit] openspec/changes/roadmap-named-split/proposal.md:5 — The proposal says the how is in tasks.md 'H-1 to H-11', but tasks.md has H-1 to H-12 - fix: say H-12 at the next plan edit, or leave it (editing it moves the approval digest).
- [nit] openspec/changes/roadmap-named-split/evidence.md:43 — The part times (evidence, ROADMAP_NAMED_PARTS) were measured before the base merge, though CLAUDE.md asks for a time the documents state to be measured again after the last merge; the bound still holds (the post-merge gate took 84.8 s for all 13 files) - fix: none needed for AC-2; re-measure only if another cycle reopens the change.
- [nit] plugins/openspec/hooks/test-suite.test.mjs:1564 — The added comment clause 'A file slow-files-split-2 split is written as its part stems too, and a file roadmap-named-split split.' is hard to parse - fix: 'A file that slow-files-split-2 or roadmap-named-split split is written as its part stems too.'
- [praise] plugins/openspec/hooks/test-suite.test.mjs:2693 — The placement checker is pinned by its own negative test, one mutation per problem label, and the repository pin then removes each kept part and adds each left-out part, so a narrowed map entry cannot drift unnoticed.
- [praise] plugins/openspec/hooks/roadmap-named-fixtures.mjs:1 — A pure move: only the helpers two or more parts use are shared, single-part helpers travel with their part, and the fixtures key is pinned to exactly its importers.

## Scope and method

Round 1. Range `5d51b1f9..79dc9321`, `git status --porcelain` empty before and after. 30 files: seven test files under `plugins/openspec/hooks/`, `test-suite.test.mjs`, `scripts/test-map.json` and the change folder. No suite run and no `--own-files`, as the caller asked.

## What was checked

- **The move.** A line multiset of the base `roadmap-named.test.mjs` (`export ` stripped) against the six parts plus the fixtures module: apart from comment and import lines, nothing is lost, and the only addition is the `fakeGitFile();` call each new part needs. Matching blocks are contiguous and follow the line ranges each part header states. No comment line is lost beyond the `Suite:` names and the two old header lines. No unused import; `node --check` passes on all seven files. Each of the 15 exported helpers is imported by two or more parts.
- **Map and pin.** The `direct` entries match the `Layer:` comments of the parts, script by script (recomputed here). `slow` goes from 57 to 56 and the list sizes in the evidence notes are right. The new pin keeps the old invariant's clauses as H-6 names them, tests each decision from both sides, and has its own negative test.
- **Outside readers.** No document, spec or config names the old file in a way the split breaks; the `CHANGELOG.md` mention is history.
- **Evidence.** `git diff d3a28dd9 HEAD -- plugins scripts` is empty; the gate row has 13 `selected` lines and its `suite:` line; `python3 scripts/check.py` passes and `openspec validate --strict` reports the change valid (both run here).

## Acceptance

AC-1 to AC-4 each have saved output. AC-2's alone times predate the base merge; the post-merge gate ran all six parts inside an 84.8 s run, so no part can exceed the 120 s bound at the reviewed head.

## Verdict basis

No blocking and no important finding; three optional nits and two praises.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise; open: F1, F2, F3; fixed: none; refuted: none
