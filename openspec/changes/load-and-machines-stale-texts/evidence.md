<!-- devkit-stage evidence result=passed attempt=3 commit=228ab697d183ebe1580fdf668c625d8451867233 -->
Commit: 228ab697d183ebe1580fdf668c625d8451867233

# Evidence: load-and-machines-stale-texts

## Verification

Verified on branch `load-and-machines-stale-texts` after review round 1 and its fix (`d45d1228`), against the revised plan approved as `sha256:55f5498a8b6d` (`approval.md`), with `origin/main` `b3470f61` merged in (no fetch in this verification). `merge-check.json` reads `green` for the merge `640e1bef`. The verifier ran no test file and no suite: the test results come from the runs saved under `proof/` by the implementation and the conducting session. The commits after `d45d1228` change only `merge-check.json` and `proof/own-files.txt` of this change.

### Gates

| Gate | Command | Result |
|---|---|---|
| Own files (1.12) | `env TMPDIR=/var/tmp/lamst node scripts/test-suite.mjs --own-files --concurrency=3` | pass: exit 0, `suite: 88 files, 5932 tests, 5932 pass, 0 fail, 1768.4s, concurrency 3`. The run used `TMPDIR=/var/tmp/d` in place of the plan's `/var/tmp/lamst`; the script and its flags are the same. Run by the conducting session at `d45d1228`; `proof/own-files.txt` holds the head, the command as run, the 88 `selected` lines, the suite line and the exit line |
| Names, links, language | `python3 scripts/check.py` | train: proven by the train record |
| Marketplace | `claude plugin validate .` | pass: exit 0, "Validation passed" |
| Change is valid | `openspec validate load-and-machines-stale-texts --type change --strict` | pass: exit 0, "Change 'load-and-machines-stale-texts' is valid" |

Notes:

- `python3 scripts/check.py` is a part of `devkit.delivery.train`, so its row is left to the train record. The verifier also ran it on this file once written: exit 0. Its run before the rewrite exited 1 on one line of the replaced `evidence.md` (non-English text) and on nothing else.

### Test runs of the plan and of the review fix

- Red on the unchanged code (task 1.3): pass: red on the base as the plan expects, 6 tests failing (4 of 6 in the followups file, 2 of 2 in the sessions file), 2 passing (`proof/red.txt`).
- Red of the review fix, the edited tests against the old texts (`proof/red.txt`, "review round 1 fix"): 285 tests, 284 pass, 1 fail (the AC-2 key test, which holds the literal new texts).
- Mutations M1-en, M1-pt, M2-en, M2-pt, M3, M4, M5 and M6 (`proof/mutations.txt`), each caught by its named test. They ran before the review fix reworded the new key.
- Mutation of the review fix: `orderReady` of `run-file.mjs` changed so that a load equal to the limit is not held: 285 tests, 4 fail, `sessions T-19` among them; reverted.
- Green after the review fix (`proof/green.txt`): the two touched test files, 285 tests, 285 pass, exit 0.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `machines-description-says-what-the-list-does`: the description no longer says `/devkit roadmap` may open changes on the listed machines; it says the list places no change and names what reads it; the setting test pins the new text | Old sentence gone: grep of `may open changes on` and `Empty runs every change` in `plugin.json` prints 0. The new sentence, found once, says the list places no change, that `/devkit status` lists what is open on each machine and that the `checkout` verb reaches a change claimed on one; empty lists none. The diff of the file is one line (`title`, `type` and `default` unchanged) and holds no `version`. Pinned by `roadmap-loop setting: the load_limit user setting`: red on the base (`proof/red.txt`), green in `proof/green.txt` and gate 1.12 | pass |
| AC-2 | `unordered-held-line-offers-no-start-anyway`: with the load at or above the limit, the `conduct` line for an item not yet ordered and the `compozy-tick` held line name the item, the load and the limit and offer no start anyway, in en and pt-BR | Both languages of `roadmap-held-unordered` rendered by the verifier (`a`, 95%, 80%): each names the three, says the session starts the item once it looks again with the load below the limit, and offers no start anyway; neither says it starts by itself. Key, en and pt-BR: test `AC-2 key`, red with the old texts, mutations M1-en and M1-pt. `conduct` above the limit, en and pt-BR: test `AC-2 conduct`, red on the base, M3. `conduct` at the limit (en): `sessions T-19`, which now runs at load 80 with limit 80 and fails when a load equal to the limit is not held; `sessions T-45` pins the same key beside an unreadable line (M6, load 95). `compozy-tick`, en and pt-BR, above the limit: test `AC-2 compozy-tick`, red on the base, M4. `compozy-tick` holds only above the limit, so at the limit it prints no held line (kept condition, stated in the proposal). All green in `proof/green.txt` and gate 1.12 | pass |
| AC-3 | `next-tick-held-line-unchanged`: the decision `next` prints still says `roadmap-held` with its offer to start anyway (the second verb in the criterion's id has since been removed, as the proposal states) | `roadmap-held` rendered by the verifier keeps its offer to start anyway in both languages; the diff of `change-loop.mjs` only adds two lines. The one `'roadmap-held'` left in `roadmap-loop.mjs` is the `holdNow` line of `decideRoadmap`. Tests `AC-3 key` and `AC-3 next`, en and pt-BR, caught M2-en, M2-pt and M5; green in `proof/green.txt` and gate 1.12 | pass |
| AC-4 | `troubleshooting-row-true`: the held-start row no longer tells the reader that start anyway starts an item not yet ordered | `grep -c "or tell the session to start anyway" docs/openspec-flow.md` prints 0; the new fix column is found once: a later turn of the run's session starts it once the load is below the limit (a message from the reader gives it a turn), or raise `load_limit` above 100 to force it; start anyway reaches only a change that holds `load`, never an item not yet ordered. It agrees with "The load." of the same file (ordered by `conduct` on a later turn); the diff of the file is one line | pass |
| AC-5 | `spec-scenario-true`: the scenario "The machine loaded" no longer requires the offer, and `openspec validate --specs --strict` passes with the delta applied | Delta: the old THEN phrase 0 times, "the line does not offer to start anyway" once, 9 scenarios, `SHALL` 3 times. The verifier applied it on a scratch copy of `openspec/` (`openspec archive`, exit 0, 1 requirement modified) and ran `openspec validate --specs --strict` there: exit 0, 29 passed, 0 failed. The applied scenario says `a` gets no order, is held by the load with the load and the limit, starts once the session looks again with the load below the limit, and that the line does not offer to start anyway | pass |

The plan's other checks, run at this commit: `git diff --numstat origin/main` gives `change-loop.mjs` 2/0, `roadmap-loop.mjs` 2/2, `plugin.json` 1/1 and `docs/openspec-flow.md` 1/1; outside the change folder only the six planned files differ; `scripts/test-map.json`, `openspec/specs/`, `.compozy`, `plugins/compozy` and the skills are untouched; no CompozyOS loop, kit template or skill quotes the held line; the followups file holds 4 new tests and the sessions file 1, and no test was removed; no home path is in `proof/`.

Outcome: verified
