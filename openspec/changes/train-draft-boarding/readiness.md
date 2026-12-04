<!-- devkit-stage readiness result=passed attempt=2 commit=f95c6e5f4943cd8398540ea8b3ee72438c8996a1 -->
# Readiness review: train-draft-boarding

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. The proposal, requirements, spec delta, design, tasks and ADR draft cover the same two behaviours (a draft does not board; `depart --leave`). The pull request that boards no train (a conducted run, every file under `openspec/`) is now carved out in the requirement, the acceptance criteria and the non-goals.

Checks run at `f95c6e5f` (the revision `72c95f97` plus the merge of `origin/main`, train 37), working tree clean before this file: `openspec validate train-draft-boarding --type change --strict` passes (0 errors); `python3 scripts/check.py` exits 0; the phase gate `node scripts/test-suite.mjs --own-files --direct` exits 0 and selects no test file (10 own files). The whole suite and the evidence gate were not run. No fetch was made.

The merge changed nothing the plan rests on: outside the change folders, `git diff 72c95f97 HEAD` holds `docs/adr/0039-multi-roadmaps.md` and `openspec/trains/37.md`.

## 3. Proposal review
No findings. `release.md` reads, no task bumps a version or numbers an ADR, `decisions.md` lists the record unnumbered, and AC-1 to AC-11 each appear in a task of `tasks.md` with a test of `design.md` D-11.

## 4. Design review
Claims re-derived against the merged tree (paths under `plugins/openspec/hooks/`):
- `PR_FIELDS` and `MERGE_FIELDS` (`deliver-check.mjs:839-840`) and `archivePrList`'s own field list (`:1925`) lack `isDraft`; `collectState` passes `mergeFields: merge || trainOn` (`:3268`).
- `openspec/`-only pull requests get `openspecOnly` and no `train` fact (`deliver-check.mjs:3334-3335`, `:3389-3390`).
- Change rows `on-train` then `boarded` (`deliver-check.mjs:3214-3215`); archive rows `wait-train`, `red`, `rejoin-archive`, `on-train`, `boarded` (`:2798-2802`) and `enable-auto-merge` (`:2806`); the `train?.left` branch (`:3113-3117`).
- The parser refuses any `Why` but `conflict` and `red` (`deliver-check.mjs:1332`); a grep of the tests finds no pin of that message or of the archive field list.
- `boardedSet` drops every step but `boarded`, and `departTrain` builds the whole boarded set (`train-loop.mjs:349-380`).
- `readDelivery` returns on `on-train`/`boarded` right after the auto-merge line (`flow-check.mjs:276-278`) and reads `mergeFields` for a train project (`:330`).
- `tag-elsewhere` is a branch before the switch (`change-loop.mjs:1497-1499`), `BLOCKED_STEP` maps `stop-archive` to `archive-failed` (`:1166`), `render` throws on a missing parameter, and a blocked end's params reach the roadmap's blocked lines (`roadmap-loop.mjs:245`, `:345`, `:372`).
- A new owner wait takes the generic `owner` view (`change-loop.mjs:3107-3108`) and, in a conducted run, an owner line with its gate (`roadmap-loop.mjs`, `helperEnd`).
- No file under `plugins/` outside tests holds `gh pr ready` or `'pr', 'ready'` today, so T26 starts from a clean set.
- With D-10's entry applied in memory to the real `ADRs:` line, both T29 patterns match; the new 0044 anchor also matches today's line.
- Every script, skill and live document D-13 names has a key in `scripts/test-map.json`.

Metadata, roadmap and current-state artifacts: `.openspec.yaml` and the line of `openspec/roadmaps/train.md:12`; no finding.

## 5. Specs review
No blocking finding. `openspec validate` passes; each refusal row of D-4 has a scenario, and so do the held archive's reply and the conducted `openspec/`-only archive.

## 6. Tasks review
No blocking finding. Phases are ordered readers then writer, each ends with a gate, every test file named by a check exists, and the phase gate is green on the merged tree.

## 7. Omission detection
No material omission. Validation, refusals, record format, the empty departure, rollback, compatibility, the pinned test tables and the real-run proof (D-12) are written.

The six mandatory findings of round 1 are closed: the ADR anchor (D-10, T29, task 1.7); the on-train precedence in the readout (D-2, T27, task 1.4); the held archive's reply (D-8, T30, task 1.5, the held archive scenario); the "not a number" and "twice" scenarios (spec delta, AC-7); the `openspec/`-only carve-out (non-goals, AC-3, spec delta, T11); the scanned set of T26 (D-11, task 1.6).

## 8. Execution risks (top 5 failures)
1. Cause: a sibling (`train-head-gate`) edits `nextStep`, `ROWS` or the `ADRs:` pin. Impact: a merge conflict or a lost pin. Prevention: D-14; the second to land merges `main` and keeps both.
2. Cause: a field list without `isDraft` while the simulated GitHub returns it anyway. Impact: step tests pass and real drafts board. Prevention: T6 pins the change list; the implementer asserts the archive list's call in T11 or T16.
3. Cause: a new blocked reason rendered by a table that samples every key. Impact: red tests outside the train suites. Prevention: the three sample tables named in task 1.5.
4. Cause: `make` still called on an empty kept set. Impact: a train worktree for a departure that should build nothing. Prevention: D-5 and T20.
5. Cause: the session quoting the owner's reason wrongly. Impact: shell expansion in the recorded reason. Prevention: the single-quote rule of D-9 and task 2.4.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, nice to have: `tasks.md:4` says test IDs T1 to T29; `design.md` D-11 goes to T30.
- [ ] Low, fix during implementation: D-2 gives no pt-BR text for `waiting-draft` and `gate.draft`, and no text for the readout's `draft-pr`; the implementer writes them, saying the same as the English `waiting-draft`.
- [ ] Low, fix during implementation: D-4 orders the refusals of `parseDepart` by argument, but not `--update` against a content refusal in `leaveProblem`; no acceptance criterion depends on it.
- [ ] Low, nice to have: the emptied departure with held plus red entries (D-6, T21) has no scenario of its own in the spec delta.
- [ ] Low, nice to have: a grep of `ADRs:` also lists the `conduct-check-release`, `deliver-check-records` and `release-merge` tests, which build their own lines and do not read `openspec/config.yaml`; task 1.7 can note them.

## 11. Explicitly out of scope
- [ ] `--leave` on the CompozyOS train loop and the roadmap tick, taking a pull request off a departed train, `trainCheck` and the `reviews-check` spec, a failure section in the record, a draft that boards no train.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, AC-1 to AC-11.
3. Are error behaviors defined? Yes: the refusal table of D-4, the held cycle of D-8.
4. Are edge cases covered? Yes: draft on an open train, emptied departure, no train, `openspec/`-only pull request.
5. Are dependencies clear? Yes: `train-ci-citation-allowlist` before delivery; the shared `ADRs:` pin with `train-head-gate`.
6. Are contracts defined? Yes: flags, refusal texts, record rows, the new reply keys.
7. Can two developers interpret this differently? Only in the wording of untranslated messages (section 10).
8. Are any decisions implicit instead of written? None that changes behaviour or scope.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing identified.

## 13. Final conclusion
- Can we start? Yes, with phase 1, task 1.1.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? A merge with a sibling that edits the same functions and the `ADRs:` line (D-14).
