<!-- devkit-stage evidence result=passed attempt=1 commit=b716935630a99f668455cc87c2947e7ce61d780d -->
Commit: b716935630a99f668455cc87c2947e7ce61d780d

# Evidence: round-29-link-and-criteria-fixes

Verified at HEAD b7169356. The evidence gate (task 5.9) ran once on this tree in the conducting session; its output is `proof/gate-5.9.txt`. The cheap checks below were re-run at HEAD in this verification. Files under `proof/` are all outputs of runs the change recorded.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 5.9 | `node scripts/test-suite.mjs --own-files` | pass: `selected the whole suite: no entry of scripts/test-map.json covers plugins/core/skills/requirements-grill/SKILL.md`; every file `pass`; `suite: 72 files, 4390 tests, 4387 pass, 0 fail, 1199.6s, concurrency 6`; exit 0 (`proof/gate-5.9.txt`, load before: 5 users, load average 5.46, 7.50, 7.66). Selective run that selected the whole suite; not the train's whole-suite gate. |
| 5.9 | `python3 scripts/check.py` | train: proven by the train record (`node scripts/test-suite.mjs && python3 scripts/check.py` in `devkit.delivery.train`). Also `all checks passed` in `proof/gate-5.9.txt` and re-run at HEAD b7169356: `all checks passed`, exit 0 |
| 1.9 / 2.9 / 3.9 / 4.9 | `node scripts/test-suite.mjs --own-files --direct` | pass: this is the 4.9 run by the conducting session, on the tree of the four fixes, before the phase 5 proof files and commit b7169356 (`proof/gate-4.9.txt`): `tier: direct`, `selected the whole suite: no entry of scripts/test-map.json covers plugins/core/skills/requirements-grill/SKILL.md`; all 72 files `pass`; `suite: 72 files, 4390 tests, 4387 pass, 0 fail, 1149.7s, concurrency 6`; `all checks passed`; exit 0. Gates 1.9, 2.9 and 3.9 were run green by the conducting session on the earlier phases with no saved output. A verifier re-run at HEAD was stopped by its own 560s timeout (exit 124) and is not counted. |
| 5.1 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (`proof/validation.txt`) |
| 5.1 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 (`proof/validation.txt`) |
| 5.1 | `claude plugin validate .` | pass: `Validation passed`, exit 0 (`proof/validation.txt`) |
| 5.1 | `openspec validate round-29-link-and-criteria-fixes --strict` | pass: `Change 'round-29-link-and-criteria-fixes' is valid`, exit 0; re-run at HEAD with the same result |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The train's numbering step rewrites the links and citations of a placeholder ADR in the change's own folder and `openspec/config.yaml`, keeps `- ADR:` lines and `release.md`, touches no other change or the archive, keeps approval, evidence and plan current | Red: `proof/red-1.txt` (`suite: 3 files, 227 tests, 218 pass, 9 fail`; six `release-note AC-5` tests fail: rewrite scope, `- ADR:` lines kept, digest equal, renumber with and without a merge, citation scope). Green: those tests pass in `proof/gate-5.9.txt` (0 fail). Real run `proof/numbering-real-run.txt` in a scratch repo with a bare origin: `--assign` numbered `scratch-a` to 0040, rewrote 4 files of the change folder (`decisions.md`, `design.md`, `proposal.md`, `readiness.md`) and `docs/scratch-use.md`; a second assign (0041) and a `--merge` on a train branch (0042) each renumbered them; `check.py` exit 0 each time; approval `APPROVED` ok and plan `changed: false` before and after; the other change and the archived folder are identical (empty diff). | pass |
| AC-2 | After the archive step, every relative link leaving the moved folder has one more `../`; inside links unchanged; a second run changes nothing; `check.py` finds no broken link in the archived folder | Red: `proof/red-2.txt` (`archive-links.test.mjs` fails to load; the archive step does not name `archive-links`; the ship-change archive row does not run it; 3 fail). Green: pass in `proof/gate-5.9.txt`. Real run `proof/archive-links-real-run.txt` on the archived `multi-roadmaps`: `check.py` named the broken link in `proposal.md` before (exit 1); `archive-links.mjs --change multi-roadmaps --json` rewrote it with exit 0; after, no `broken link` line remains; `proposal.md` equals the hand fix byte for byte; a second run `rewritten: []`; `--change nosuch` exit 2. Note (not a defect): the run's note says the link in `design.md` sits on a line `check_links` does not read, so the script leaves it, while the hand fix edited it; no checker reads that link. The `check.py` exit 1 after the run is the unrelated unnumbered-ADR line of this change's own record, which the delivery numbers. | pass |
| AC-3 | `deliver-check` takes criterion ids only from the list items of the "Acceptance criteria" section; a quoted test name asks no proof row and no body mention; each item's own id is still asked | Red: `proof/red-3.txt` (`deliver-check-items.test.mjs`, 174 tests, 4 fail: item 4 quoted name, item 4 fence and table row, item 4 unterminated fence, item 8 quoted id not asked in the body). Green: that file passes in `proof/gate-5.9.txt` (0 fail). No real run exists for this criterion; the proof is the tests. | pass |
| AC-4 | `/devkit status` lists a named roadmap's unfinished change in its state's block on a line naming the roadmap; default-roadmap line unchanged; a change no roadmap holds stays under "Outside the roadmap" | Red: `proof/red-4.txt` (`roadmap-loop.test.mjs` and `roadmap-named.test.mjs`, 405 tests, 4 fail: the en and pt-BR named-roadmap rows, in two test layers). Green: pass in `proof/gate-5.9.txt`. Real run `proof/status-real-run.txt`: `a1` under "Under way" ends `· roadmap alpha` (en) and `· do roadmap alpha` (pt-BR); `d1` (default roadmap) under "Waiting for you" with no roadmap name; `loose` under "Outside the roadmap"; `status --json` has the fields of today (`id`, `where`, `icon`, `waitsForPlace`), exit 0. | pass |

## Notes

- `proof/no-outside-links.txt` is empty (task 5.2) and `proof/roadmap-lines.txt` lists the four roadmap lines once each, still unticked (task 5.3, the archive ticks them).
- No defect found. The `--direct` phase gate is proven by `proof/gate-4.9.txt` (see its row). AC-3 has no real run: its proof is its tests (`proof/red-3.txt` red, `proof/gate-5.9.txt` green).
