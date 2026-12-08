<!-- devkit-stage readiness result=passed attempt=2 commit=179a065b157ae6729f46a2109390b1ad8873b291 -->
# Readiness review: auto-merge-requirement-openspec-only

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Blockers: 0. Round 2 re-checked only the round-1 blocker (section 9), as the coordinator asked; the
fix is in the working tree of `tasks.md` (uncommitted at `179a065b`, which the header names), and
`openspec validate auto-merge-requirement-openspec-only --type change --strict` still passes. The
plan's author must commit that `tasks.md` before the approval is recorded. The AC-2 wording (`openspec validate --specs` plus a strict-warning count
not above the base's 35) was taken as settled, as the caller asked; it was checked, not reopened.

## 2. Scope validation
Classification: correct

A spec-text delta of one `delivery-train` requirement plus one text test; non-goals name the
conductor spec, `docs/openspec-flow.md` and `ship-change`. No scope added by any artifact.

## 3. Proposal review
No findings. Anchors checked:
- `openspec/specs/delivery-train/spec.md:91` is the requirement "Auto-merge is never enabled on a
  boarded pull request" with the three scenarios the delta copies unchanged (lines 91-106).
- `openspec/specs/roadmap-conductor/spec.md:548` is "A pull request of openspec files only boards
  no train"; its scenario "An archive in a conducted run" enables auto-merge (line 554-556).
- ADR 0044 decision 13 (`docs/adr/0044-helper-conductor.md:376`) holds the quoted scope sentence
  (line 383-385); the Amends entry on ADR 0022 "Decisions 2 and 5, in a conducted run" is at lines
  82-86. ADR 0022 decision 10 says "Auto-merge is never enabled on a boarded change's own pull
  request" (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md:82`).
- The code already follows the conductor: `plugins/openspec/hooks/delivery-train-next.test.mjs:738-755`
  gives `enable-auto-merge` under `trunk-auto` for a conducted openspec-only archive.

## 4. Design review
`devkit-lite`, no `design.md`; the How section of `tasks.md` carries it. Claims re-derived:
- The test file imports `existsSync`, `readFileSync` (line 9), `dirname`, `join` (line 10),
  `fileURLToPath` (line 11): no import needed. The file has 813 lines; its last test ends at 813.
- The header (line 6) says test names start `delivery-train ` except the `train AC-22 openspec-only `
  ones: the planned name fits.
- H-3: `selectTests` (`scripts/test-suite.mjs:139-213`) takes the test file by S1 (line 183), the
  five `scanners` (`scripts/test-map.json:2008-2014`) by S8 (line 203), the change folder by S5
  (line 196; no `files` key covers `openspec/changes/`). `direct` has no entry for the file, so both
  tiers select the same set. Confirmed.
- The delta's requirement text is 468 characters (measured), under the 500 strict threshold.

## 5. Specs review
`openspec validate auto-merge-requirement-openspec-only --type change --strict` passes.
`openspec validate --specs` exits 0; `--specs --strict` exits 1 with exactly 35 "Requirement text is
very long" warnings and nothing else on the branch head `179a065b` (same as base `9d6ed0cc`), as AC-2
states. The new scenario matches the code path at `delivery-train-next.test.mjs:738-755`.

- Low, Nice to have: the kept scenarios "Auto-merge left on from before" and "Auto-merge on an
  archive pull request" (delta lines 14-24) carry no "outside a conducted run" qualifier, so read
  alone they still cover a conducted openspec-only archive; the exception paragraph settles it. Left
  as is because the plan deliberately keeps them unchanged.

## 6. Tasks review
Tasks 1.1-1.5, 2.2 and 2.3 are executable as written; the red runs R1-R3 each break one assertion
of H-2 and the name pattern selects only the new test. `release.md` reads (`packs: []`, a `##`
title and body); no task bumps a version or numbers an ADR. Base gate commands run here:
`python3 scripts/check.py` exit 0; `node scripts/test-suite.mjs --own-files --direct` exit 0
("selected no test file: 6 own files"); both validations as in section 5.

Round 1 finding (section 9), resolved in round 2: task 2.1's refusal branch now stops and goes to
the coordinator as a plan question (`tasks.md:114-116`), and the Workflow follow-up says no check runs
the H-2 test on the archive pull request, so 2.1 is AC-1's only after-archive proof
(`tasks.md:134-136`). No other artifact keeps the old fallback (`proposal.md`, `requirements.md` and
`release.md` searched).

## 7. Omission detection
No findings beyond section 9. Rollback, migration, permissions and observability do not apply to a
spec-text and test change.

## 8. Execution risks (top 5 failures)
1. Cause: a hook refuses `openspec archive` in the scratch tree (2.1). Impact: the run stops for a
   plan question. Prevention: 2.1's revised refusal branch; the precedent
   `openspec/changes/archive/2026-11-24-release-merge-leftovers` ran a scratch archive.
2. Cause: the sibling change appends to the same test file first. Impact: 1.1's "after the last line
   on origin/main" check fails until 2.2. Prevention: 2.2 already redoes 1.1-1.5 when the merge
   touches the file.
3. Cause: a later change modifies this requirement and is archived in a conducted run. Impact: the
   H-2 test turns red on `main`, seen only by the next train's whole suite (CI `--own-files` selects
   nothing for `openspec/` paths, `scripts/test-suite.mjs:196`). Prevention: out of this scope; known
   cost of a spec-text pin.
4. Cause: a base merge adds a long requirement to a canonical spec. Impact: the strict count exceeds
   35. Prevention: 2.3 names base `9d6ed0cc`; after 2.2 the count row must name the merged base and
   its count (2.2 already asks to edit counts that change).
5. Cause: whitespace normalization differs between the constant and the file (backticks, quotes).
   Impact: false red. Prevention: 1.3 green run catches it.

## 9. Mandatory fixes before implementation
None open. Round 1's only item is closed:
- [x] Medium — `tasks.md:114-116` and `tasks.md:134-136` — the fallback moved AC-1's after-archive
  proof to the archive pull request, where no check runs the H-2 test (CI `--own-files` selects
  nothing for `openspec/` paths, `scripts/test-suite.mjs:196`; `openspec/config.yaml:33` does not list
  the file). Fixed: the refusal stops and goes to the coordinator; the follow-up no longer claims a
  check runs H-2 there.

## 10. Optional improvements (within scope)
- [ ] 2.3: state that after a base merge the strict-count row names the merged base's count, not
  `9d6ed0cc`'s 35, if they differ.

## 11. Explicitly out of scope
- [ ] Splitting the 35 long requirements (follow-up in `retro.md`, per proposal.md:83-88).
- [ ] Any change to the conductor, train hooks or `roadmap-conductor` spec.

## 12. Mandatory review questions
1. Yes: one requirement's text contradicts `roadmap-conductor` and the code.
2. Yes: AC-1 to AC-4 each have a command or test.
3. Yes: the test message names the file read; 2.1's refusal stops for a plan question.
4. Yes: before/after archive read, sibling appends, base merge.
5. Yes: `helper-conductor`, `flow-readout-openspec-only` are archived on `main`.
6. Yes: the exact sentence, the four scenario names, the test name.
7. No.
8. No other implicit decision found.
9. Yes.
10. Only whether a hook refuses the scratch archive, and 2.1 now stops on that.

## 13. Final conclusion
- Can we start? Yes, once the revised `tasks.md` is committed and the owner approves the plan.
- What must be fixed? Nothing mandatory; section 10 is optional.
- Main risk if ignored: none open; risk 2 of section 8 (the sibling's appends) is handled by 2.2.
