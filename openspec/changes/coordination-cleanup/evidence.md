<!-- devkit-stage evidence result=passed attempt=6 commit=9077ed00d911ebb124966091eacc41f7c3a27625 -->
Commit: 9077ed00d911ebb124966091eacc41f7c3a27625

# Evidence: coordination-cleanup

Base: the first verification ran on the base `origin/main` at `f46dd08d042567cb039b1aaccc856cfd9811d514`,
the merge base of the branch then. The branch merged `origin/main` at `ab067ce6e06b88a214f80494d999571694c34248`
(train 61) in `cb38690d`, after review round 1; the merge base is now `ab067ce6`. The evidence gate, the
panel pack run, the mutation proofs, the searches and the train head were run again on the merged tree (section
"Review round 1 fix" and the train head row).

## Verification

### Gates

Every suite run here is on the fake git. A phase gate's row is a run on that phase's tree, not on the
final one. The evidence gate (`proof/gate-phase-5.txt`) ran at `0bc712f2`; between that commit and the
verified one only `proof/gate-phase-5.txt` and `tasks.md` differ.

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 (1.9) | `node scripts/test-suite.mjs --own-files --direct` | pass: tier direct, 36 `selected` lines in `proof/gate-phase-1.txt`; `suite: 36 files, 2164 tests, 2164 pass, 0 fail, 323.4s, concurrency 10`; exit 0 |
| phase 2 (2.9) | `node scripts/test-suite.mjs --own-files --direct` | pass: `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/hooks/conduct-check-fixtures.mjs, plugins/openspec/hooks/conduct-check.mjs`; `suite: 86 files, 5056 tests, 5052 pass, 0 fail, 455.3s, concurrency 10`; exit 0 (`proof/gate-phase-2.txt`) |
| phase 3 (3.5) | `node scripts/test-suite.mjs --own-files --direct` | pass: `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/hooks/conduct-check-fixtures.mjs, plugins/openspec/hooks/conduct-check.mjs`; `suite: 86 files, 5078 tests, 5074 pass, 0 fail, 492.8s, concurrency 10`; exit 0 (`proof/gate-phase-3.txt`) |
| phase 4 (4.7) | `node scripts/test-suite.mjs --own-files --direct` | pass: `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/hooks/conduct-check-fixtures.mjs, plugins/openspec/hooks/conduct-check.mjs`; `suite: 86 files, 5078 tests, 5074 pass, 0 fail, 450.5s, concurrency 10`; exit 0 (`proof/gate-phase-4.txt`) |
| phase 4 (4.7) | `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel` | pass: run again by the verifier at the verified commit with binary 2.1.335: 348 pass, 0 fail, 348 tests across 3 files, exit 0 (`proof/verify-panel.txt`; the phase run is in `proof/gate-phase-4.txt`) |
| phases 1 to 5 | `python3 scripts/check.py` | train: proven by the train record |
| phases 3 and 5 (3.5, 5.10) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, run again by the verifier at the verified commit (`proof/verify-checks.txt`; also `proof/gate-phase-5.txt`) |
| phases 4 and 5 (4.7, 5.10) | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run again by the verifier at the verified commit (`proof/verify-checks.txt`; also `proof/gate-phase-5.txt`) |
| evidence gate (5.10) | `node scripts/test-suite.mjs --own-files` | pass: `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/hooks/conduct-check-fixtures.mjs, plugins/openspec/hooks/conduct-check.mjs`; `suite: 86 files, 5092 tests, 5088 pass, 0 fail, 437.2s, concurrency 10`; exit 0; not run again (`proof/gate-phase-5.txt`) |
| evidence gate (5.10) | `claude plugin validate .` | pass: `Validation passed`, exit 0, run by the verifier at the verified commit with the folder of the bundled binary 2.1.335 first on `PATH` (`proof/verify-panel.txt`; also `proof/gate-phase-5.txt`) |
| train head | `node scripts/test-suite.mjs --own-files` | pass: result `passed`, exit 0, 441 s wall, run as `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/coordination-cleanup/proof/train-head.txt`; `proof/train-head.txt` holds the run's output and no numbering line, so the number the simulated join gave the record is not in it; `docs/adr/0048-push-after-refused-commit.md` is now taken on origin/main, so the record cannot have been numbered 0048 as in the first run; `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/hooks/conduct-check-fixtures.mjs, plugins/openspec/hooks/conduct-check.mjs`; `suite: 87 files, 5111 tests, 5107 pass, 0 fail, 435.9s, concurrency 10` (`proof/train-head.txt`) (base ab067ce6e06b88a214f80494d999571694c34248, branch cfac2184099d3908701466b14bb7967da81e5e2e) |

The `train:` row follows the rule for a part of the project's `delivery.train` command. This change is
delivered alone, not boarded on a train (`proposal.md`, Delivery), so the observed runs of
`python3 scripts/check.py` are named here too: exit 0 in the five phase gate files, and a run by the
verifier after this file was written (under AC-7).

### Acceptance criteria

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `old-panel-gone`: old panel files and dead members gone, a search by name finds no reference, panel tests pass, the new panel opens in a real run | The verifier listed `plugins/panel/hooks` and its fixtures: none of the 15 files of D-11 is there (the diff against the base shows them as deleted). Searches S-2, S-3, S-4 run again at the verified commit: S-2 hits only `plugins/panel/hooks/fixtures/proposal.ts:5`, S-3 nothing (exit 1), S-4 only `plugins/panel/hooks/register.tsx:16`, all allowed entries of D-12 (`proof/verify-checks.txt`). Panel pack: 348 pass, 0 fail (`proof/verify-panel.txt`). Real run: headless at `dc8ae604`, with no path outside `openspec/` changed since; the host lists the pane `devkit-panel`, and `/devkit-panel status change` printed the change panel of this change with its stages, subagents and documents; a read landed after 60.8 s (`proof/live-panel.md`). The search is read as the approved plan reads it: it also leaves out the whole `openspec/changes/` tree, the roadmap history lines and the canonical `openspec/specs/` (deviations 3 and 4) | pass |
| AC-2 | `conduct-check-gone`: `conduct-check.mjs`, round mode, child-session rows, CLI and fixtures gone, no reference, the live delivery part runs from `delivery-row.mjs` | At the verified commit `ls plugins/openspec/hooks/conduct-check*` finds nothing. S-1 hits only the seven allowed files of D-12: lines of `docs/coordination-design.md` that say it was removed, negative guard tests, the captured proposal fixture and two lines of `panel.test.tsx` that assert absence. `delivery-row.mjs` exports `ADR_DIRS actorOf deliveryRow deliveryStep stateOf trainRejoin`; `change-loop.mjs:47` imports `deliveryRow` from it (`proof/verify-checks.txt`) | pass |
| AC-3 | `no-behaviour-change`: nothing changes in what `change-loop.mjs next` decides; a real run on a scratch change covers the first step and a `deliveryRow` step; moved tests pass with unchanged assertions | The verifier ran R-1 again, base (`git archive` of `f46dd08d`) against the branch at the verified commit, since the last merge of the base came after the phase's run. Cases `first` (grill, requirements), `implement` (`devkit-core:tdd-implementer`) and `adr-clash` (`renumber-adr`): both builds exit 0, equal scratch SHAs, byte-equal outputs after the one substitution (`proof/verify-next.txt`; earlier runs in `proof/next-diff.txt`). The diff of `change-loop.mjs` is import lines and comment lines only. Moved tests compared by block, comment and blank lines left out: of 124 tests in the three conduct files on the base, the two new files hold 46; 41 are identical to their source, 1 differs by the dropped `selectDispatch` assertion, 2 are the renamed splits of D-4 whose dispatch and `app` host assertions were dropped with the removed code (read side by side by the verifier), and 2 are the new G-1 and G-19 tests (`proof/verify-moved-tests.txt`). They pass in the evidence gate | pass |
| AC-4 | `guards-that-stay`: each guard that stays or moves has a test, negatives included, with a mutation proof | `proof/mutations.md` holds 21 mutation rows for G-1 to G-15, G-18 and G-19, each naming the mutation, the file, the failing test and exit 1; the panel parity comparisons and `NOT_IDS` are G-10 to G-13. R-6 on the real tree: `scripts/check.py` exit 1 with the `NOT_IDS` line, exit 0 once restored (`proof/parity-mutation.txt`). The tests pass in the evidence gate. G-16 and G-17 are existing unchanged guards that the approved D-13 does not mutate. The verifier read the mutation records and did not repeat the mutations | pass |
| AC-5 | `kit-without-conduct-check`: no `conduct-check` subcommand, manifest hash matches, `gen-agents.mjs --check` passes | At the verified commit: no `conduct` in the template or in `.compozy/bin/devkit-kit`, the two are identical, sha256 `2aa87aad7838acd087555f91b595e77402b1ffdcd29c69c9bb85224b4e510cb2` equals the manifest entry, `gen-agents.mjs --check` exit 0 (`proof/verify-checks.txt`, `proof/kit.txt`). `compozy-resolver subcommands: conduct-check is unknown and exits 3` passes in the evidence gate | pass |
| AC-6 | `panel-description-read-only`: both manifests and `docs/catalog.md` describe read-only panels naming no button that fills the prompt; catalog check and plugin validation pass | The three descriptions read `Read-only side panels in the Claude desktop app: ... It starts no session and fills no prompt.`; the search for `prompt box` or `buttons` in the three files finds nothing; `gen-catalog.py --check` exit 0 (`proof/verify-checks.txt`); `claude plugin validate .` passed (`proof/verify-panel.txt`) | pass |
| AC-7 | `design-docs-finished`: no document in scope says a removed thing exists, ships or stays until round 24, stale claims corrected, `check.py` passes | The verifier searched the design page, the flow page, the kit page, `CONTRIBUTING.md`, `CLAUDE.md` and the pack READMEs: the lines naming round 24 say the pieces were removed in it, the ticket-lock row reads removed with the session per change, section 10 says there is no session per change, and no line says the panel reads `conduct-check` (`proof/verify-checks.txt`). The ADR diff outside the new record adds only Note paragraphs and the `Amended by` line of ADR 0024; no Status line changes. `scripts/check.py` run by the verifier after this file was written: `all checks passed`, exit 0 (`proof/verify-check-py.txt`) | pass |
| AC-8 | `consumer-ci-unaffected`: the three files consumer CI downloads keep their names and none imports the deleted file | `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` exist under those names and name neither `conduct-check` nor `delivery-row` (`proof/verify-checks.txt`); the dynamic imports and the workflow template lines are in `proof/consumer-ci.txt`; the G-14 test passes in the evidence gate | pass |

### Release assignment at 5692fc7e

This commit assigns the release of the merged change (ADR numbered 0049, pack versions, marketplace,
CHANGELOG, citations, the re-rendered kit manifest, pack 0.8.0). Only what went stale is refreshed here;
every other row above stands.

| Gate | Command | Result |
| --- | --- | --- |
| release assignment (own files) | `node scripts/test-suite.mjs --own-files` | pass: 8 `selected` lines in `proof/gate-release-assignment.txt` (`adoption.test.mjs` and `install-kit.test.mjs` under `plugins/compozy/kit/scripts/`, `kit-installer.test.mjs` under `plugins/openspec/skills/devkit/scripts/`, `review-round.test.mjs` under `plugins/core/skills/review-change/scripts/`, and `guard.test.mjs`, `refused-commit.test.mjs`, `status-line.test.mjs`, `train-head-gate.test.mjs` under `plugins/openspec/hooks/`); `suite: 8 files, 661 tests, 661 pass, 0 fail, 40.7s, concurrency 10`; exit 0 (same file: `check.py`, `gen-catalog.py --check`, `gen-agents.mjs --check` and `plugin validate .` each exit 0) |
| wrapped citations at 6f8533a4 (own files) | `node scripts/test-suite.mjs --own-files` | pass: 8 `selected` lines in `proof/gate-wrapped-citations.txt` (`adoption.test.mjs` and `install-kit.test.mjs` under `plugins/compozy/kit/scripts/`, `kit-installer.test.mjs` under `plugins/openspec/skills/devkit/scripts/`, `review-round.test.mjs` under `plugins/core/skills/review-change/scripts/`, and `guard.test.mjs`, `refused-commit.test.mjs`, `status-line.test.mjs`, `train-head-gate.test.mjs` under `plugins/openspec/hooks/`); `suite: 8 files, 661 tests, 661 pass, 0 fail, 40.5s, concurrency 10`; `gate exit: 0` |
| wrapped citations at 6f8533a4 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run at this head |

Wrapped citations at 6f8533a4: a re-review found two citations that break the line after `ADR` and kept the
unnumbered slug on the next line, in `docs/adr/0009-compozy-loop-as-a-second-driver.md` (lines 10-11) and
`docs/adr/0042-coordination-panels.md` (lines 18-19). `git show --stat 6f8533a4` lists three files, one
line each: those two ADR files and `openspec/changes/coordination-cleanup/design.md` (lines 791-792). The
live numbered files are the two ADR files, ADR 0009 and ADR 0042, and both now read `ADR` then `0049`. The
`design.md` hunk was reverted in the commit at HEAD (`9077ed00`, `git show --stat HEAD`: one file, one line):
an edit of `design.md` after the owner's approval makes the plan stale for the flow readout (step 9 read
`desatualizada`), so `design.md` stays as approved and its wrapped `ADR [coordination-cleanup]` at lines
791-792 stays as a record of what the design said, like the other records. The whole-repository scan
(`scanwrap.py`, read-only) for any `[coordination-cleanup]` or wrapped form at this head prints six hits, all
records of what a change did and none a live citation: `design.md` (line 792), `evidence.md` (lines 69 and 90,
the quoted rewrite), `release.md` (line 28) and two hits in `proof/verify-checks.txt` (a captured diff). No
file of the docs, ADRs or plugins still carries one.

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `old-panel-gone`: old panel files and dead members gone, a search by name finds no reference, panel tests pass, the new panel opens in a real run | The verifier listed `plugins/panel/hooks` and its fixtures: none of the 15 files of D-11 is there (the diff against the base shows them as deleted). Searches S-2, S-3, S-4 run again at the verified commit: S-2 hits only `plugins/panel/hooks/fixtures/proposal.ts:5`, S-3 nothing (exit 1), S-4 only `plugins/panel/hooks/register.tsx:16`, all allowed entries of D-12 (`proof/verify-checks.txt`). Panel pack: 348 pass, 0 fail (`proof/verify-panel.txt`). Real run: headless at `dc8ae604`, with no path outside `openspec/` changed since; the host lists the pane `devkit-panel`, and `/devkit-panel status change` printed the change panel of this change with its stages, subagents and documents; a read landed after 60.8 s (`proof/live-panel.md`). The search is read as the approved plan reads it: it also leaves out the whole `openspec/changes/` tree, the roadmap history lines and the canonical `openspec/specs/` (deviations 3 and 4) | pass |
| AC-2 | `conduct-check-gone`: `conduct-check.mjs`, round mode, child-session rows, CLI and fixtures gone, no reference, the live delivery part runs from `delivery-row.mjs` | At the verified commit `ls plugins/openspec/hooks/conduct-check*` finds nothing. S-1 hits only the seven allowed files of D-12: lines of `docs/coordination-design.md` that say it was removed, negative guard tests, the captured proposal fixture and two lines of `panel.test.tsx` that assert absence. `delivery-row.mjs` exports `ADR_DIRS actorOf deliveryRow deliveryStep stateOf trainRejoin`; `change-loop.mjs:47` imports `deliveryRow` from it (`proof/verify-checks.txt`) | pass |
| AC-3 | `no-behaviour-change`: nothing changes in what `change-loop.mjs next` decides; a real run on a scratch change covers the first step and a `deliveryRow` step; moved tests pass with unchanged assertions | The verifier ran R-1 again, base (`git archive` of `f46dd08d`) against the branch at the verified commit, since the last merge of the base came after the phase's run. Cases `first` (grill, requirements), `implement` (`devkit-core:tdd-implementer`) and `adr-clash` (`renumber-adr`): both builds exit 0, equal scratch SHAs, byte-equal outputs after the one substitution (`proof/verify-next.txt`; earlier runs in `proof/next-diff.txt`). The diff of `change-loop.mjs` is import lines and comment lines only. Moved tests compared by block, comment and blank lines left out: of 124 tests in the three conduct files on the base, the two new files hold 46; 41 are identical to their source, 1 differs by the dropped `selectDispatch` assertion, 2 are the renamed splits of D-4 whose dispatch and `app` host assertions were dropped with the removed code (read side by side by the verifier), and 2 are the new G-1 and G-19 tests (`proof/verify-moved-tests.txt`). They pass in the evidence gate | pass |
| AC-4 | `guards-that-stay`: each guard that stays or moves has a test, negatives included, with a mutation proof | `proof/mutations.md` holds 21 mutation rows for G-1 to G-15, G-18 and G-19, each naming the mutation, the file, the failing test and exit 1; the panel parity comparisons and `NOT_IDS` are G-10 to G-13. R-6 on the real tree: `scripts/check.py` exit 1 with the `NOT_IDS` line, exit 0 once restored (`proof/parity-mutation.txt`). The tests pass in the evidence gate. G-16 and G-17 are existing unchanged guards that the approved D-13 does not mutate. The verifier read the mutation records and did not repeat the mutations | pass |
| AC-5 | `kit-without-conduct-check`: no `conduct-check` subcommand, manifest hash matches, `gen-agents.mjs --check` passes | At the verified commit: no `conduct` in the template or in `.compozy/bin/devkit-kit`, the two are identical, sha256 `2aa87aad7838acd087555f91b595e77402b1ffdcd29c69c9bb85224b4e510cb2` equals the manifest entry, `gen-agents.mjs --check` exit 0 (`proof/verify-checks.txt`, `proof/kit.txt`). `compozy-resolver subcommands: conduct-check is unknown and exits 3` passes in the evidence gate | pass |
| AC-6 | `panel-description-read-only`: both manifests and `docs/catalog.md` describe read-only panels naming no button that fills the prompt; catalog check and plugin validation pass | The three descriptions read `Read-only side panels in the Claude desktop app: ... It starts no session and fills no prompt.`; the search for `prompt box` or `buttons` in the three files finds nothing; `gen-catalog.py --check` exit 0 (`proof/verify-checks.txt`); `claude plugin validate .` passed (`proof/verify-panel.txt`) | pass |
| AC-7 | `design-docs-finished`: no document in scope says a removed thing exists, ships or stays until round 24, stale claims corrected, `check.py` passes | The verifier searched the design page, the flow page, the kit page, `CONTRIBUTING.md`, `CLAUDE.md` and the pack READMEs: the lines naming round 24 say the pieces were removed in it, the ticket-lock row reads removed with the session per change, section 10 says there is no session per change, and no line says the panel reads `conduct-check` (`proof/verify-checks.txt`). The ADR diff outside the new record adds only Note paragraphs and the `Amended by` line of ADR 0024; no Status line changes. `scripts/check.py` run by the verifier after this file was written: `all checks passed`, exit 0 (`proof/verify-check-py.txt`) | pass |
| AC-8 | `consumer-ci-unaffected`: the three files consumer CI downloads keep their names and none imports the deleted file | `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` exist under those names and name neither `conduct-check` nor `delivery-row` (`proof/verify-checks.txt`); the dynamic imports and the workflow template lines are in `proof/consumer-ci.txt`; the G-14 test passes in the evidence gate | pass |

### Release assignment at 5692fc7e

This commit assigns the release of the merged change (ADR numbered 0049, pack versions, marketplace,
CHANGELOG, citations, the re-rendered kit manifest, pack 0.8.0). Only what went stale is refreshed here;
every other row above stands.

| Gate | Command | Result |
| --- | --- | --- |
| release assignment (own files) | `node scripts/test-suite.mjs --own-files` | pass: 8 `selected` lines in `proof/gate-release-assignment.txt` (`adoption.test.mjs` and `install-kit.test.mjs` under `plugins/compozy/kit/scripts/`, `kit-installer.test.mjs` under `plugins/openspec/skills/devkit/scripts/`, `review-round.test.mjs` under `plugins/core/skills/review-change/scripts/`, and `guard.test.mjs`, `refused-commit.test.mjs`, `status-line.test.mjs`, `train-head-gate.test.mjs` under `plugins/openspec/hooks/`); `suite: 8 files, 661 tests, 661 pass, 0 fail, 40.7s, concurrency 10`; exit 0 (same file: `check.py`, `gen-catalog.py --check`, `gen-agents.mjs --check` and `plugin validate .` each exit 0) |
| wrapped citations at 6f8533a4 (own files) | `node scripts/test-suite.mjs --own-files` | pass: 8 `selected` lines in `proof/gate-wrapped-citations.txt` (`adoption.test.mjs` and `install-kit.test.mjs` under `plugins/compozy/kit/scripts/`, `kit-installer.test.mjs` under `plugins/openspec/skills/devkit/scripts/`, `review-round.test.mjs` under `plugins/core/skills/review-change/scripts/`, and `guard.test.mjs`, `refused-commit.test.mjs`, `status-line.test.mjs`, `train-head-gate.test.mjs` under `plugins/openspec/hooks/`); `suite: 8 files, 661 tests, 661 pass, 0 fail, 40.5s, concurrency 10`; `gate exit: 0` |
| wrapped citations at 6f8533a4 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run at this head |

Wrapped citations at 6f8533a4: a re-review found two citations that break the line after `ADR` and kept the
unnumbered slug on the next line, in `docs/adr/0009-compozy-loop-as-a-second-driver.md` (lines 10-11) and
`docs/adr/0042-coordination-panels.md` (lines 18-19). `git show --stat 6f8533a4` lists three files, one
line each: those two ADR files and `openspec/changes/coordination-cleanup/design.md` (lines 791-792), which
now read `ADR` then `0049`. The whole-repository scan (`scanwrap.py`, read-only) for any
`[coordination-cleanup]` or wrapped form at this head prints four hits, all records of what a change did and
none a live citation: `evidence.md` (line 79, the quoted rewrite), `release.md` (line 28) and two hits in
`proof/verify-checks.txt` (a captured diff). No file of the docs, ADRs, plugins or the design still carries one.

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-5 | `kit-without-conduct-check`: manifest hash matches, `gen-agents.mjs --check` passes | `proof/verify-release-assignment.txt`: `shasum -a 256 .compozy/bin/devkit-kit` is `2aa87aad7838acd087555f91b595e77402b1ffdcd29c69c9bb85224b4e510cb2`, equal to the `bin/devkit-kit` hash in `.compozy/kit-manifest.json` (pack `0.8.0`); `gen-agents.mjs --check` printed `21 CompozyOS agents are up to date`, exit 0; `install-kit.mjs .` re-render reports `same` (idempotent), exit 0 | pass |
| AC-6 | `panel-description-read-only`: catalog check and plugin validation pass | `proof/verify-release-assignment.txt`: `gen-catalog.py --check` exit 0; `claude plugin validate .` exit 0, `Validation passed`; `openspec validate coordination-cleanup --type change --strict` exit 0 | pass |
| AC-7 | `design-docs-finished`: `check.py` passes | `proof/verify-release-assignment.txt`: `python3 scripts/check.py` exit 0, `all checks passed`; the ADR is numbered (`docs/adr/0049-coordination-cleanup.md`), so the unnumbered-record notice is gone | pass |
| AC-1 | `old-panel-gone` | The release assignment changes only the manifests' versions, the CHANGELOG, the numbered ADR file name and its citations, the flow page's citations and the kit manifest's pack field; re-read against `git diff --stat origin/main HEAD` (21 files), none is a panel file. The earlier row stands. | pass |
| AC-2 | `conduct-check-gone` | Same claim, same re-read: no file of `conduct-check` or of the delivery part changed. The earlier row stands. | pass |
| AC-3 | `no-behaviour-change` | Same claim, same re-read: no script or hook changed, so what `change-loop.mjs next` decides is untouched. The earlier row stands. | pass |
| AC-4 | `guards-that-stay` | Same claim, same re-read: no guard, test or `proof/mutations.md` changed. The earlier row stands. | pass |
| AC-8 | `consumer-ci-unaffected` | Same claim, same re-read: `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` are not in the diff. The earlier row stands. | pass |

This claim is about the commit 5692fc7e. `git diff --stat 5692fc7e~1 5692fc7e` lists 21 files. Besides the
claimed set (three pack manifests, marketplace, CHANGELOG, the ADR rename, `docs/openspec-flow.md`,
`.compozy/kit-manifest.json`), it lists `docs/adr/0006-phases-as-child-sessions.md`,
`docs/adr/0010-openspec-as-the-harness.md`, `docs/adr/0024-compozy-runs-the-short-loop.md`,
`docs/coordination-design.md`, and in this change's folder `design.md` (its single-line citations rewritten
by the step), `proposal.md`, `tasks.md`, three `specs/*/spec.md` files and `proof/files.txt`,
`proof/sweep-absence.mjs`, `proof/verify-checks.txt`. The diff lines read show the same edit in all of
them: `ADR [coordination-cleanup]` becomes `ADR 0049` and the ADR file name gains its number (plus the
kit manifest's pack `0.7.4` to `0.8.0`). No other content changed.

At the current HEAD, `git diff --name-only 5692fc7e~1 HEAD` lists the same non-openspec files plus two:
`docs/adr/0009-compozy-loop-as-a-second-driver.md` and `docs/adr/0042-coordination-panels.md`, which gain
only their wrapped-citation lines. Every other later difference is under this change's folder
(`evidence.md`, `proof/` files, the design left as approved). No other non-openspec file differs from the
release assignment set.

### Other proofs

- Whole-suite runs of task 5.8, both at `227c11ce` with the uncommitted work of phase 5, before the last
  merge of the base: the machine's default environment (`proof/whole-suite-default.txt`,
  `suite: 86 files, 5078 tests, 5074 pass, 0 fail, 429.4s, concurrency 10`) and from a Claude Code
  session (`proof/whole-suite-session.txt`,
  `suite: 86 files, 5078 tests, 5074 pass, 0 fail, 456.2s, concurrency 10`). The session that ran the
  second one had no `DEVKIT_*` nor `CLAUDE_PLUGIN_OPTION_*` variable set, only `CLAUDE*` ones. It
  proves that the suite passes inside a Claude Code session with those variables, and it proves nothing
  about leaked devkit plugin settings. Not run again.
- Real run of the panel: the read took about 60 s, mostly the roadmap board command, which this branch
  does not change; no criterion bounds it (`proof/live-panel.md`).
- `proof/validate.txt`, `proof/gen-catalog.txt` and `proof/kit.txt` hold the runs R-3 to R-5 of the
  implementation.
- `proof/files.txt` compares the file list of `design.md` against the base before the last merge
  (`d6be9451`), and says so. At the verified commit the diff against `f46dd08d` over `plugins`,
  `.claude-plugin`, `.compozy`, `scripts`, `docs` and `CONTRIBUTING.md` shows 20 deleted, 5 added (the 4
  listed and the new record) and 51 modified files (`proof/verify-checks.txt`).
- `proof/search.txt`: its last two sections hold the correction of the exclusion list and S-1 to S-3 run
  again.
- `openspec validate coordination-cleanup --type change --strict`: valid, exit 0
  (`proof/verify-checks.txt`).

### Review round 1 fix

| Item | Command or proof | Result |
| --- | --- | --- |
| fix scope | `git show --stat d6fd370d`, `git show --stat cb38690d` | pass: `d6fd370d` changes 5 files (`docs/openspec-flow.md`, the comments in `plugins/openspec/hooks/deliver-check.mjs` and `plugins/openspec/hooks/release-merge.mjs`, the pinned phrase in `plugins/openspec/hooks/deliver-check-cli.test.mjs`, the panel tests restored in `plugins/panel/hooks/model.test.tsx`); `cb38690d` merges `origin/main` (kit manifest re-rendered by `node plugins/compozy/kit/scripts/install-kit.mjs .`; the T11 sample of `plugins/openspec/hooks/refused-commit.test.mjs` renamed from `./conduct-check.mjs` to `./delivery-row.mjs`) |
| evidence gate after the merge | `node scripts/test-suite.mjs --own-files` | pass: `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/hooks/conduct-check-fixtures.mjs, plugins/openspec/hooks/conduct-check.mjs`; `suite: 87 files, 5111 tests, 5107 pass, 0 fail, 439.2s, concurrency 10`; exit 0; the same run then ran `python3 scripts/check.py` (`all checks passed`, exit 0), `python3 scripts/gen-catalog.py --check` (exit 0), `node plugins/compozy/kit/scripts/gen-agents.mjs --check` (`21 CompozyOS agents are up to date`, exit 0) and `claude plugin validate .` (`Validation passed`, exit 0); gate exit 0 (`proof/gate-round-1-fix.txt`, head `cb38690d`, fake git) |
| panel pack tests | `claude plugin test plugins/panel` | pass: 353 pass, 0 fail, 353 tests across 3 files (348 before; five restored tests) (`proof/verify-panel-round-1.txt`) |
| mutation proofs of the restored tests | four mutations in `plugins/panel/hooks/project.ts` and `plugins/panel/hooks/lines.ts` | pass: each mutation makes exactly one test fail; the sources were restored and `git status` shows no product file modified by them (`proof/mutations-round-1.txt`) |
| searches S-1 to S-3 of D-12 on the merged tree | `git grep` of S-1, S-2, S-3 | pass: run again at `cb38690d` with the corrected exclusion list; S-1 7 files, S-2 1 file (`plugins/panel/hooks/fixtures/proposal.ts`), S-3 0 files; `Unexpected hits: none` (last section of `proof/search.txt`) |

### Deviations from the approved plan

All four are in `proof/deviations.md`.

1. Deviation 1: `docs/openspec-flow.md` reads "applies its overrides" where D-12 dictates "applies the
   four overrides below", which would be false there.
2. Deviation 2: the header comment of `plugins/panel/hooks/project.ts` was reworded after D-11 removed
   the change folder readers; comment lines only.
3. Deviation 3: the allowed list of search S-1 gained `docs/coordination-design.md`, whose lines D-12
   itself dictates; `design.md` and `tasks.md` 5.5 were corrected.
4. Deviation 4: after readiness attempt 8 failed, the searches of D-12 leave out the whole
   `openspec/changes/` tree; S-1 to S-3 were run again.

### Not proven here

- The pull request's `check` and `devkit-reviews` checks (Workflow follow-up; only the pull request's CI
  proves them).
- The search over `openspec/specs/` after the archive (Workflow follow-up): the canonical specs still
  hold the old text until the deltas apply.
