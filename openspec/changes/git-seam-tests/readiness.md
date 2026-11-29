<!-- devkit-stage readiness result=failed attempt=13 commit=40e9d1405c23b0e13d8480e2800c488808be953e -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: the change is built through phase 4; this round judges the plan after the hand numbering of the ADR (`7978314c`, `a8416738`, `40e9d140`). One narrow blocker, outside the code.

Blockers: 1
1. Mandatory before implementation, High. ADR 0041 is claimed by two open changes. `proposal.md:9`, `design.md:10` and `:52` and `tasks.md:40` say the number 0041 was "reserved by the coordinator; 0040 is the last on `main`". On the remote, `origin/helper-conductor` (head `9ef7b397`) also holds `docs/adr/0041-helper-conductor.md`, titled `# ADR 0041`, with its own `decisions.md` line, and cites `ADR 0041` everywhere outside its folder. Whichever change lands second leaves two records numbered 0041 on `main` and an `ADR 0041` citation that names two records. `scripts/check.py` only refuses two records sharing a slug (`check.py:14`), not a shared number, so no gate catches it. Smallest correction: the coordinator names which change keeps 0041; the plan then states that choice in `design.md:10` ("reserved by the coordinator" is a claim no artifact backs) and says what the other does, or this change moves to the next free number by hand with the same edit set the proof lists (`proof/adr-numbered.txt`). The marker test already accepts any four digits (C-12), so a renumber touches text, not the check.

Validation: `openspec validate git-seam-tests --type change --strict --no-interactive` passes.

## 2. Scope validation
Classification: correct. The commits change where the ADR number comes from and nothing else: no product behaviour, task target or acceptance criterion is added.

## 3. Proposal review
No finding beyond the blocker. `proposal.md:9` states the reason for the hand number (a train commit may not touch a change folder).

## 4. Design review
Claims re-derived against the tree:
- Record renamed: `docs/adr/0041-git-seam-tests.md` exists, titled `# ADR 0041`; `docs/adr/git-seam-tests.md` is gone; `decisions.md:3` lists the numbered path. Confirmed.
- "Relies on" cites `docs/adr/0037-fast-suite.md`: the file exists. Confirmed.
- Seam marker lines byte-equal: `guard.mjs:61`, `machine-probe.mjs:18` and `plugins/core/skills/review-change/scripts/git-seam.mjs:5` carry the same line `// ---- git seam (ADR 0041): ...`. Confirmed (text compared; I did not run the test).
- `git-seam.test.mjs:103-105` derives `MARK_START_PLACEHOLDER` from the numbered line, and C-12 at `:417-426` covers the numbered, the placeholder and a renumbered (0042) block. Confirmed.
- No placeholder form of the ADR or its path remains outside this change folder (grep over the tree, `node_modules` and `.git` excluded): only the test file's deliberate literals. Confirmed.
- `0040` is the last record on `origin/main` (local ref): confirmed. See the blocker for 0041.
- `proof/adr-numbered.txt`: the simulated join resolves with `adrs []` and `citations []`. The join's citation pass reads `CITATION_PATHSPEC`, which excludes `openspec/changes` (`deliver-check.mjs:40`), and its change-folder pass numbers only the change's own unnumbered records (`release-merge.mjs:629`), so a numbered record leaves nothing to rewrite. Plausible and consistent with the proof; I did not rerun the join.

## 5. Specs review
No finding. No spec delta changes.

## 6. Task review
Low. `tasks.md:40-43` departs from `openspec/config.yaml` (a change with `release.md` numbers no ADR). The departure is stated with its reason and was approved in `approval.md`; it is not a finding by itself. It ties to the blocker: the number must be confirmed free for this change.
`release.md` exists, reads, and bumps nothing by task.

## 7. Omissions
- Medium, Fix during implementation: `docs/adr/0041-git-seam-tests.md` still has the line `Number: none; this record follows the release-note rule ... the delivery of its change gives it the next free number on the base and rewrites its citations`. It now contradicts its own title and the plan. Replace it with the hand-numbering fact.
- Low, Nice to have: `evidence.md:20` and `reviews/test-coverage-reviewer.md:19` still write the bracketed citation form. The proof says the join leaves the change folder alone for a numbered record, so it is not a defect; spelling them as `ADR [<change id>]` removes the doubt for the next train.
- Low, Nice to have: `tasks.md:106` and `:110` and `design.md:970` say "C-1 to C-11" beside C-12 (carried from round 12).

## 8. Execution-readiness test
Doubts: 1 major (the number's owner). Under the limit of 3, but it decides the merge.

## 9. Findings
The blocker above; the Medium and the Lows in section 7.

For the conductor, not plan findings: `design.md`, `proposal.md`, `tasks.md` and `release.md` changed after the plan hash in `approval.md` (`Plan: sha256:cf9c1fbb1a5a`), so the approval and the later review rounds are stale until renewed.

## 10. Simulation and likely failures
1. Both 0041 changes merge: two ADR 0041 on `main`; later citations are ambiguous. Prevention: the blocker's correction.
2. The loser renumbers by hand after the train head exists: the three seam copies change, and C-12 passes only because it accepts four digits; the evidence stales.
3. A join that does count the change folder's bracketed text in `evidence.md:20`: a train commit touches the folder and CI refuses it again. Prevention: Low item in section 7.
4. A fourth seam copy: C-1 copy equality names it.
5. Gate times quoted before the numbering commits differ on rerun: the conductor reruns the gate parts.

## 11. False-completeness check
"Reserved by the coordinator" reads as a decision but no artifact in the package records it; the sibling's branch shows the same number taken.

## 12. Mandatory questions
1. Problem defined: yes. 2. Result measurable: yes. 3. Error behaviour: yes. 4. Edge cases: yes. 5. Dependencies: unclear for the ADR number (blocker). 6. Contracts: yes. 7. Two readings: no. 8. Implicit decisions: the number's reservation. 9. Tasks deliver the outcome: yes. 10. Found too late: the 0041 clash, at the second merge.
