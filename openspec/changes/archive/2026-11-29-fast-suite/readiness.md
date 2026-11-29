<!-- devkit-stage readiness result=passed attempt=10 commit=10882599876154e27463c9bc3ac9ba01e48df139 -->
# Readiness review: fast-suite (round 10)

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 9 approved the plan with tasks 3.1 to 3.8 done. Since then task 3.9 (the direct probe) ran and
coordinator decision 10 (`requirements.md` item 10) changed the plan: AC-3 is restated as measured, 3.9
is ticked, task 3.10 is new (the `slow-files-split-2` roadmap line), the old 3.10 to 3.15 are now 3.11 to
3.16, and the ADR sentences follow. `openspec validate fast-suite --strict` passes. No test file was run.
Judged: whether the plan is still ready for the open tasks 3.10 to 3.16, not whether the implementation
is right.

## 2. Scope validation
Classification: correct. Decision 10 removes a stop rule (the 300 s stop of decision 8) and adds one
documentation line on the roadmap; it adds no code behaviour. The proposal (lines 10, 53 to 57, 127, 160),
`design.md` (revision note, D-7, D-10, D-16, risks, effort), `tasks.md` (header note, AC table, 3.9 to
3.16) and `docs/adr/fast-suite.md` (lines 166 and 183) all carry the same decision. `release.md` is
unchanged in meaning and still reads. No spec delta is needed: the specs name no figure of AC-3.

## 3. Proposal review
No finding. AC-3 states the measured figures plainly (direct 394.9 s and 428.9 s, full 1001.9 s and
1261.4 s) and that the owner's 120 s is not met, with the reason (a run cannot end before its largest
selected file). They match `proof/gate-pair.txt` lines 168, 194, 202 and 212.

## 4. Design review
Claims re-derived:
- `proof/gate-pair.txt` holds both direct and both full sections with their `suite:` lines, as 3.9's check
  asks; its last line still says "the change stops before 3.10", which is the history that 3.14's closing
  section replaces (D-10 writes that section). Not a finding.
- D-16's minutes: 394.9 s rounds up to 7 and 1001.9 s to 17, as 3.11 and 3.14 state.
- D-7's roadmap line for `slow-files-split-2` is one fenced line; `openspec/roadmap.md` has the "Round 29"
  heading (line 237) and the `fast-suite` line (238), and has no `slow-files-split-2` line yet, as 3.10
  expects (the check prints `1` after the edit).
- 3.10's four tests exist, one per pattern, in the three files it names:
  `change-loop-post-merge.test.mjs:496`, `change-loop-compozy.test.mjs:338` and `:1137`,
  `change-loop-remote-state.test.mjs:381`. The `change-loop docs: the design records the answers` name also
  exists in `deliver-check-archive-summary.test.mjs`, which the command leaves out, so the count of 4 holds.
- D-16 table: the `Gates:` line is `openspec/config.yaml:43`, the `Test command:` line stays, and T-33 is
  defined at `design.md:575`. 3.11 runs the search for other pinning tests first, as the repository rule asks.
- 3.14 depends on `git rev-list --merges 97478afd..HEAD`, the head 3.9 measured (`gate-pair.txt`), and
  writes the closing section either way. A decision is written for both outcomes, so two developers do not
  diverge.

## 5. Specs
No finding. The three spec deltas are untouched; each outcome row of the decision tables kept its scenario.

## 6. Tasks
Ordered and executable. 3.9 is ticked and its note says 3.14 does not stop on 300 s. No task stops on 300 s
(the remaining mentions are history or "does not stop"). The AC table (`tasks.md:55` to `60`) maps AC-3 to
3.10, 3.11, 3.14 and 3.16 and AC-7 to 3.10, 3.11, 3.14 to 3.16; AC-3 is provable before the PR merges
(`proof/gate-pair.txt`), so none needs the archive. The release rule holds: no task bumps a version, edits a
CHANGELOG line or a CI pin, or numbers an ADR. The gate on the base: `python3 scripts/check.py` and
`openspec validate` are green; the test gates are long and run by the caller.

## 7. Omissions
No finding. The one open risk is that AC-3's 120 s stays unmet; decision 10 accepts it and routes the work
to `slow-files-split-2`.

## 8. Mandatory questions
1. Problem objectively defined: yes. 2. Measurable: yes, as measured seconds in `proof/gate-pair.txt`.
3. Error behaviours: a pair that exits non-zero fails 3.14's check. 4. Edge cases: a merge of the base
after 3.9 or none, both written. 5. Dependencies: clear (3.10 before 3.11 and 3.12 reads). 6. Contracts:
D-16 and D-7 give the texts verbatim. 7. Two developers differing: no. 8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes. 10. Discovered late: whether a merge of the base moves the minutes;
3.14 covers it.

## 9. Findings
No findings. Blockers: 0.
