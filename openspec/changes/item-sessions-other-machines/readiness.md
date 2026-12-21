<!-- devkit-stage readiness result=passed attempt=4 commit=0f3f5ace0ad19288ca00fc08b3f24694c1dbca0f -->
# Readiness review: item-sessions-other-machines (round 4, the key rename only)

Scope of this round: the caller's revision (the new key `roadmap-machine-silent` collided with an existing key and is now `roadmap-order-machine-silent`) and what it touches. The whole review is not rerun. No suite was run. `openspec validate item-sessions-other-machines --type change --strict --no-interactive` passes. The revision is in the working tree (`design.md`, `tasks.md` modified, not yet committed); the base `HEAD` is `0f3f5ace`.

## History
- Round 1 (attempt 1, NEEDS-REVISION): M1 phase order, M2 restart of a remote item, M3 ordering rules without a combined real-run case, M4 spec gaps, M5 `machine` against `remote`, M6 call kinds without a real-run column, M7 test-map keys. All closed in round 2.
- Round 2 (attempt 2, NEEDS-REVISION): N1 task checks naming tests whose code arrives in a later task; N2 an ordering rule (kept session over a silent host) without a combined real-run case or scenarios.
- Round 3 (attempt 3, APPROVED): N1 and N2 closed; the new material had no blocking defect.
- Round 4 (this one): the rename, below.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

The collision is real and the rename closes it. Every other new key and every `why` code of D-5 is free in both language tables. One small test edit is left for the implementation (finding F-1); it blocks nothing.

## 2. The collision, verified in code
`plugins/openspec/hooks/change-loop.mjs:325` (en) and `:671` (pt-BR) already hold `roadmap-machine-silent` ("{machine} does not answer: no new change goes there, and its changes keep their places."). Its reader is the legacy `next` path, `plugins/openspec/hooks/roadmap-loop.mjs:363`, and `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs:625,629` pins it. Reusing the name for D-5's text would have changed that line. The plan's new text is different, so the new key had to be new.

## 3. The rename is complete
Search of the change folder (`design.md`, `tasks.md`, `proposal.md`, `requirements.md`, `specs/**`, `decisions.md`, `approval.md`, `proof/`) for `machine-silent`:
- Message key `roadmap-order-machine-silent`: `design.md:185` (D-5 table), `:261` (D-9 step 1), `:453` (R-E), `:459` (R-K); `tasks.md:65` (task 2.5). Each names the new key.
- The old key `roadmap-machine-silent` appears nowhere in the change folder.
- The bare `machine-silent` that remains is the `noSession` reason code, a different thing: `design.md:111`, `:133` (`packVerdictOf`), `:453` (R-E "first: `machine-silent`"), `proposal.md:53`. These agree with the key table: the reason code goes with `roadmap-no-session-silent`, the conduct line with `roadmap-order-machine-silent`.
- `requirements.md` and `specs/**` name no message key, so the rename leaves nothing to edit there. `tasks.md:51` (task 1.8) says "the keys of design.md D-5", which now includes the new one by its table.
- `design.md` T-27 (line 378) describes the silent-host behaviour without a key name; consistent.
- The parameters `{machine}` and `{error}` of the new text are both in `change-loop-next.test.mjs`'s `SAMPLE` (`machine: 'avel'` line 72, `error: 'timeout'` line 70), so that table needs no edit, as D-5 says.

## 4. Every other new key and reason code, checked against `change-loop.mjs`
Exact-name search in both tables (en and pt-BR) and in `roadmap-loop.mjs`:
- `roadmap-no-session-unlisted`, `-unnamed`, `-silent`, `-pack-missing`, `-pack-version`: none exist. Existing siblings are only `-tool`, `-refused`, `-elsewhere` (removed by the plan), `-lost` (`change-loop.mjs:343-350`, `689-696`). No collision. (`design-pack-missing` at `:502` has another prefix.)
- `roadmap-order-unwritten` and `roadmap-order-machine-silent`: no existing key starts with `roadmap-order-`. No collision.
- `running.item-session-on`, `running.item-no-session-on`: free; the existing `running.item-session`, `running.item-stopping`, `running.item-no-session` (`:407-409`, `753-755`) are kept as D-5 says.
- `why` codes `machine-unlisted`, `machine-unnamed`, `machine-silent`, `pack-missing`, `pack-version`: the only `noSession` reason today is `'elsewhere'` (`roadmap-loop.mjs:1563`). Other `why` values in the file (`unreadable`, `stopped`, `base-conflict`, `write-refused` and the like) belong to other objects. The one `'silent'` string at `roadmap-loop.mjs:363` is an `emit` state of the legacy path, not a `noSession` reason. No collision.

## 5. The written test (T-36) is one key behind
`plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs:480-490` (`NEW_KEYS`) omits `roadmap-order-machine-silent` and carries a comment (line 481) that still names the old key as "not here". Design T-36 (`design.md:387`) promises "the new keys in en as D-5 states", and D-5 now has nine rows, not eight. The test written before the rename does not pin the new key's text, and no other test in that file asserts it either (grep for `order-machine` finds nothing).

- F-1. Low, Fix during implementation. Artifact: `plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs:480-490`. Why it matters: the one conduct-time silent-host line has no text assertion, and the stale comment misleads the next reader. Smallest correction: add `'roadmap-order-machine-silent': '{machine} did not answer as the run needs ({error}): its items get no order and no wake-up on this turn.'` to `NEW_KEYS` (both parameters are in `PARAMS`), replace the comment with a note that the legacy `roadmap-machine-silent` is a different key, and let T-27 assert the line by that key. Task 1.8 already says T-36 must pass, so no `tasks.md` line is needed.

## 6. Other checks
- Specs, release note and ordering rules: unchanged since round 3; the rename touches none of them. R-K (silence wins over "start anyway") is still the combined real-run case and now names the right key.
- Top failures: none new. The rename removes the one failure it could have caused, a changed line in the legacy `next` path and a red `roadmap-loop-upfront-check.test.mjs:625`.

## 7. Mandatory fixes before implementation
None.

## 8. Optional improvements
F-1 above.
