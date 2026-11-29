<!-- devkit-stage readiness result=passed attempt=20 commit=f27b3d18c563d90066d1b6edaffd6e81edf0f94b -->
# Readiness review: helper-conductor (round 20, task 7.5b revision)

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Blockers: 0. The HEAD commit (`f27b3d18`) adds D-29's case of a change no checkout holds, task 7.5b, D-15 rows, one edited and one new roadmap-coordination scenario, and one proposal sentence. Each claim was re-derived against the code at HEAD.

## 2. Scope validation
Classification: correct. The revision closes a hole 7.5's own implementation found (`helper-next` exits 3 and keeps the claim for an id only `origin/<base>` holds). It stays inside the requirement "The roadmap's decisions are judged from a freshly fetched base", which already counts a change as open or done by the fetched base's folder or archive.

## 3. Proposal review
The new sentence (`proposal.md:81-82`: archived, or blocked naming its folder on `origin/<base>`, claim released) matches D-29 and the two scenarios. No finding.

## 4. Design review
Claims about internals, checked at HEAD:
- `helperNext` (`roadmap-loop.mjs:1546-1588`): `known` is true when `open.has(id)`, `knownChange` is non-null, `ls-tree refs/remotes/origin/<base> openspec/changes/<id>` is non-empty, or `archivedOnDefault` has the id. For an id only the base holds, `opening` is null and `nextAction` is called. `knownChange` is null for it (`change-loop.mjs:2045-2052`) and `unplacedAction` returns null (`:2055-2057`). `flow-check.mjs:307` throws `no change named ... active or archived`. So the exit 3 and the live claim are real, and the "red at 0d8c4764" claim holds.
- `helperEnd` (`roadmap-loop.mjs:1422-1455`): the `archived` row calls `hold('archived')`, which writes the hold and deletes the claim. The `blocked` row writes the hold with `params: { why }`, sets `ownerWaits[id]` to a `decision` line with `questions: [action.reply]`, and deletes the claim. The design's description of both rows is exact.
- `archivedOnDefault` (`change-loop.mjs:2006`) reads `refs/remotes/origin/<base>:openspec/changes/archive`, so after `refreshBase` it sees an archive that only the fetched base holds. `archivedStandIn` (`:2111`) has the shape D-29 reuses.
- `exitCodeOf` (`:1151-1155`): a blocked end gives 2 unless `why` is `unreadable`, so `base-only` exits 2 as D-29 says. `loopOutput` (`:3269`) needs only `end.state`.
- `render(l, 'blocked', { id, why: 'base-only', base })` resolves `{why}` to `blocked-why.base-only` (`:841-850`, `BLOCKED_WHY_KEYS`). `{base}` is supplied in both the reply and the `declared` params. `entriesOf` (`roadmap-loop.mjs:216-218`) and `classifyLines` (`:187`) list a `declared` line as blocked with the same words, and `open` has precedence over `declared`, so a later main-checkout update lifts the block.
- `roadmap-loop.test.mjs:519-528` renders every `blocked-why.` key with `BLOCKED_PARAMS` (it holds `id` and `base`), so the K row is true. The `project-loop-rounds` K row holds: `base-only` is not in `NEW_KEYS`.
- `scripts/test-map.json`: `change-loop.mjs` selects `roadmap-loop.test.mjs`, `project-loop-rounds.test.mjs` and `change-loop-release-note.test.mjs`, and not the conductor file (`files` section). `roadmap-loop.mjs` selects the conductor file. The new sentence in D-15 is accurate. No file is added or moved, so no map edit.
- D-15 rows against `0d8c4764`: every test name in the rows exists in that commit's test diff (AC-19 helper-next, AC-21 `aa` rename at `roadmap-loop-conductor.test.mjs:1128-1129`, `x-devkit-flow: 2` at `:1465`, `fresh-base-check 21` at `roadmap-loop.test.mjs:1674`). The current `item-b` half asserts only `kind !== 'start'` and no `request` (`:1033-1041`), as the row says, so the edited row is a real red-first change.

## 5. Specs review
`openspec validate helper-conductor --strict`: valid. Two scenarios, "A change whose folder is only on the fetched base" (now blocked, hold plus owner's line plus released claim) and the new "A change archived only on the fetched base" (archived, hold, claim released), cover both stand-ins and agree with the requirement text (`spec.md:404-410`) and D-29. Each is testable.

## 6. Tasks review
- 7.5b is test first: the two rows (the edited `item-b` half, the new `item-c` test) are written before `helperNext` and `MESSAGES` change. Each assertion is concrete (exit code, `[kind, end, params.base]`, reply text, hold, owner's line, `declared`, claim). It names the files, and its check command runs the four files that hold the rows and the K rows.
- It is testable against HEAD: the fixture exists (`bareOrigin`, a second clone pushing the folder, `freshClaim`, `patchFile`). The archived case needs `openspec/changes/archive/<date>-item-c/`, which `archivedDates` reads from `origin/<base>`.
- 7.7 and 7.8 now say "after 7.5b", and 7.8 reruns 6.6 and 6.7 after the last commit. Order in the file (7.6 before 7.5b) is odd but harmless: 7.5b is open and 7.6 is done.
- Release rules: `release.md` is in place and no task bumps a version, edits a CHANGELOG line or numbers an ADR. No check line carries a count or an anchor that nobody ran.
- Gates on the base: `openspec validate helper-conductor --strict` valid; `python3 scripts/check.py` all checks passed.

## 7. Omission detection
No findings. Validation, error path (the exit 3 it removes), idempotency (the claim is released in the same `updateRun`), stop handling (`run.stopping` is checked before the stand-ins as for the opening) and observability (owner's line, `declared` entry) are covered.

## 8. Execution risks (top 5 failures)
1. An implementer calls `sessionFacts` or `nextAction` for the stand-ins and throws again. Prevention: the task and D-29 both say no `nextAction`, `sessionFacts` or `sessionDecide`.
2. The blocked stand-in sets no `declared` entry, and the tick claims the line again. Prevention: the edited test asserts `declared` and that a tick claims no `item-b`.
3. The owner answers `answered --gate decision` but the main checkout is not brought up. The line stays blocked through `declared`. Prevention: the reply text says to bring the checkout up to `{base}`.
4. A key added to one `MESSAGES` table only. Prevention: `project-loop start` (same keys in both languages) and `roadmap-loop replies` are in the check.
5. 6.1 to 6.4 rerun on a base that moved. Prevention: 7.8.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low: D-29 says the archive is checked first when an id's archive and active folder are both on the base. No scenario pins that tie-break; add one only if the implementer finds it ambiguous.
- [ ] Low: after the owner's answer the `declared` entry keeps the line blocked until the main checkout holds the folder. D-29 says so; the status text could name it later.
- [ ] Carried: the hand-typed ADR number 0040 (the delivery renumbers it at the merge) and the base-time anchors.

## 11. Explicitly out of scope
- [ ] Fast-forwarding the main checkout from a tick (D-29 rejects it).
- [ ] A host fix for the project-scope options (D-30).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: an exit 3 with a live claim for an id only the fetched base holds, with `file:line`.
2. Is the result measurable? Yes: exit codes, hold, owner's line, `declared`, claim, reply text.
3. Are error behaviors defined? Yes: blocked `base-only` (exit 2), archived (exit 0), failed fetch judged locally.
4. Are edge cases covered? Yes, except the archive-first tie-break, which has no scenario (Low).
5. Are dependencies clear? Yes: 7.5 done, 7.7 and 7.8 follow 7.5b.
6. Are contracts defined? Yes: the stand-in shapes, the key and both texts.
7. Can two developers interpret this differently? Not materially.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late? Nothing found; the real-run re-run (7.7, 7.8) is the remaining proof.

## 13. Final conclusion
- Can we start? Yes, task 7.5b, test first.
- What must be fixed? Nothing.
- Main risk if ignored? Starvation of the queue by a claim that `helper-next` cannot release (defect 2 again).
