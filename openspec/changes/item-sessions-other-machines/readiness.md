<!-- devkit-stage readiness result=passed attempt=3 commit=b4b19916207230db10d021f827ee81f6c73443b0 -->
# Readiness review: item-sessions-other-machines (round 3)

Base read: `origin/main` has not moved (`git log HEAD..origin/main` is empty); head `b4b19916` holds the revised plan, committed (the tree is clean but for this file). No suite was run (the caller's instruction). `openspec validate item-sessions-other-machines --type change --strict` passes. `release.md` reads and no task bumps a version, edits a CHANGELOG line or numbers an ADR. The four open questions of `proposal.md` and the escalations E-1 and E-2 are the owner's by design and are not findings.

## History
- Round 1 (attempt 1, NEEDS-REVISION): M1 phase order, M2 restart of a remote item, M3 ordering rules without a combined real-run case, M4 spec gaps, M5 `machine` against `remote`, M6 call kinds without a real-run column, M7 test-map keys. All closed in round 2.
- Round 2 (attempt 2, NEEDS-REVISION): N1 task checks naming tests whose code arrives in a later task; N2 an ordering rule (kept session over a silent host) without a combined real-run case or scenarios. Verdict on each below.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

N1 and N2 are closed, and the new material (D-6 `refused` field, the claim deletion rule T-41, R-I wording, the `localSsh` count, the shortened proposal) has no defect that blocks.

## 2. N1 closed: every task's named tests exist by that task
New order of phase 1 (`tasks.md:48-55`): 1.5 run-file helpers, 1.6 probe verbs, 1.7 the loop's two verbs, 1.8 message keys, 1.9 `itemPlaceOf` and the restart drop, 1.10 `remoteAnswersOf` and the remote start, 1.11 board rows, 1.12 green run. I walked each check against what the earlier tasks build:
- 1.6 checks T-19 and T-37. T-19 is decided by the probe's installation and version check (D-6, `design.md:196-204`) before any inner call, so it needs no loop verb. T-37 is `askMachine` only. T-18 moved to 1.7 (`tasks.md:50`), where `item-facts` exists.
- 1.7 checks T-18, T-20 to T-22, T-40, T-41. All need only the probe (1.6) and the two verbs (1.7). T-40's unknown-verb case is the probe's rule of 1.6.
- 1.8 checks T-36 (keys only). The keys come before every task that renders them.
- 1.9 checks T-1 to T-5, T-8, T-14. T-8 and T-14 render `-unlisted` and `-unnamed` (1.8 done), T-8 and T-14 need no remote start; T-5 has no machines setting, so nothing reaches `remoteAnswersOf`. T-38 moved to 1.10 (`tasks.md:53`), where the remote start is built; the unchanged `sessions T-8 run again` check stays at 1.9.
- 1.10 checks T-6, T-7, T-9 to T-13, T-15, T-38: `-pack-missing` and `-pack-version` exist since 1.8.
- 1.11 checks T-35; T-34 is declared to pass at 1.12 (`tasks.md:48`), when `#runCmd` records `remote`.
- Phase 2: 2.3 (T-16, T-17), 2.4 (T-32, T-33), 2.5 (T-23 to T-31, T-39) each rest on earlier tasks. Counts: 1.2 holds 27 tests, 2.1 adds 14, total 41 as the `grep -c` of 2.1 says.
One residual, Low: T-2 (`design.md:353`) is asserted "one by one" at 1.9 only if it calls `itemPlaceOf` directly (a pure function, D-1); through `run` it would need 1.10. The implementer can read this from D-1's signature; no question changes behavior.

## 3. N2 closed
R-E (`design.md:450`) now has the typed-again step after R-A's session exists: `--live` naming it, `H` unreachable, pass condition "not in `noSession`, no `machine-silent` line names it, session kept, no new start". The spec delta gains `A kept remote session with the machine silent` and `A machine silent while the owner said to start anyway`; T-15's fourth variant asserts the kept case. Both outcomes of the ordering rule are in one real-run case with the winner named.

## 4. New material
- D-6 `refused` field: the probe tells the loop's own exit-3 failure (`{ version, error, reply }`, `roadmap-loop.mjs:3223-3228`, no `refused`) from D-7's refusals (`refused`), so an unknown verb reads `pack-version` and a refusal reads `code: "refused"`. Consistent with D-7 (`design.md:224-229`) and T-40. Verified against `failure()`.
- Claim deletion rule (D-7, T-41, spec scenario `The old session's claim there`): `run.claims` is keyed by change id with `{ session, at, heartbeat }` (`run-file.mjs:228,236`), and `itemTurnCmd` holds a session as `claimed` while another session's live claim stands (`roadmap-loop.mjs:1654-1658`), so the deletion is needed and the rule is sound; the spec's requirement text, D-7, T-41 and R-I agree.
- R-I wording, the `localSsh` count and the shortened proposal (125 lines): the non-goals and impact keep every item the earlier version held; no scope added.

## 5. Spec, release and other checks
Every design decision-table row has a spec scenario (the two N2 rows added). `release.md` reads. The map task (1.2) lists the ten keys. No ordering rule lacks a combined real-run case (the kept-over-silent rule is R-E; the restart rule is R-I; earlier rules as in round 2).

## 6. Top failures
1. The host refuses `target: "ssh"` or does not deliver `SendMessage` to an SSH session: real run R-A before review (3.1, 3.2).
2. The host refuses `set_session_title` there: rename column of R-A and roadmap line `remote-item-renames-live`.
3. A run typed on the other machine leaves `session` set: D-7 names the file and the way to clear it; R-G proves it.

## 7. Mandatory fixes before implementation
None.

## 8. Optional improvements
- Low, Fix during implementation: say in T-2's row whether it calls `itemPlaceOf` directly.
