<!-- devkit-stage evidence result=passed attempt=2 commit=e5dd3e32e07f0ec37e77d87fceb6cbf8cf37e438 -->
Commit: e5dd3e32e07f0ec37e77d87fceb6cbf8cf37e438

# Evidence: load-and-machines-stale-texts

## Verification

Verified on branch `load-and-machines-stale-texts`, with `origin/main` `b95450bf` merged in (no fetch in this verification). The verifier ran no test file and no suite: the test results come from the runs saved under `proof/` by the implementation and the conducting session. No file under `plugins/`, `docs/` or `scripts/` changed after `fb5740f3`, the last test edit, which was committed before the gate output.

### Gates

| Gate | Command | Result |
|---|---|---|
| Own files (1.12) | `env TMPDIR=/var/tmp/lamst node scripts/test-suite.mjs --own-files --concurrency=3` | pass: exit 0, `suite: 88 files, 5952 tests, 5952 pass, 0 fail, 1413.6s, concurrency 3`; run by the conducting session after the merge of `b95450bf`; `proof/own-files.txt` holds the 88 `selected` lines and the suite line |
| Names, links, language | `python3 scripts/check.py` | train: proven by the train record |
| Marketplace | `claude plugin validate .` | pass: exit 0, "Validation passed" |
| Change is valid | `openspec validate load-and-machines-stale-texts --type change --strict` | pass: exit 0, "Change 'load-and-machines-stale-texts' is valid" |

Notes:

- `python3 scripts/check.py` is a part of `devkit.delivery.train`, so its row is left to the train record. The verifier also ran it once at this commit: exit 0, "all checks passed".

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `machines-description-says-what-the-list-does`: the description no longer says `/devkit roadmap` may open changes on the listed machines; it says the list places no change and names what reads it; the setting test pins the new text | Old sentence gone: grep of `may open changes on` and `Empty runs every change` in `plugin.json` prints 0. Places no change and names the readers: read back from the JSON, "The list places no change: /devkit status lists what is open on each, and the checkout verb reaches a change claimed on one. Empty lists none", as "Other machines." of `docs/openspec-flow.md` says. Title `Machines`, type `string` and default `[]` unchanged; the diff is one line and holds no `version`. Pinned: `roadmap-loop setting: the load_limit user setting` failed on the old code (`proof/red.txt`) and passes with the change (`proof/green.txt`, followups file 83 of 83) | pass |
| AC-2 | `unordered-held-line-offers-no-start-anyway`: with the load at or above the limit, the `conduct` line for an item not yet ordered and the `compozy-tick` held line name the item, the load and the limit and offer no start anyway, in en and pt-BR | Both new texts rendered by the verifier (`a`, 95%, 80%): each names the three and ends "and then it starts by itself" / "e então ela começa sozinha". `conduct`, en and pt-BR, above the limit: test `AC-2 conduct`, red in `proof/red.txt`, caught mutation M3 (`proof/mutations.txt`). `conduct` at the limit: `sessions T-19` (en), with `sessions T-45` for the line beside an unreadable one (M6). `compozy-tick`, en and pt-BR, above the limit (it holds only above): test `AC-2 compozy-tick`, red in `proof/red.txt`, caught M4. The key in each language: M1-en and M1-pt. All green in the whole-file runs of `proof/green.txt` (sessions 196 of 196, followups 83 of 83) and in gate 1.12 | pass |
| AC-3 | `next-tick-held-line-unchanged`: the `next`/`tick` decision still prints `roadmap-held` with its offer to start anyway | `roadmap-held` rendered by the verifier keeps "Tell me to start anyway and it starts now." and "Se quiser começar mesmo assim, é só dizer."; the diff of `change-loop.mjs` only adds two lines. The one `'roadmap-held'` left in `roadmap-loop.mjs` is in `decideRoadmap`, the decision `next` prints. Tests `AC-3 key` and `AC-3 next`, en and pt-BR, caught M2-en, M2-pt and M5 (`proof/mutations.txt`); green in `proof/green.txt` and gate 1.12. The `tick` verb of a run that records a task prints no held line (read in the code, as the proposal states; not a separate variant of the decision) | pass |
| AC-4 | `troubleshooting-row-true`: the held-start row no longer tells the reader that start anyway starts an item not yet ordered | `grep -c "or tell the session to start anyway" docs/openspec-flow.md` prints 0; the new fix column is found once: "Wait: the start begins by itself when the load falls; or raise the `load_limit` option above 100 to force it. Start anyway reaches only a change that holds `load` ("The load." above), never an item not yet ordered". It agrees with "The load." (line 325); the diff of the file is one line | pass |
| AC-5 | `spec-scenario-true`: the scenario "The machine loaded" no longer requires the offer, and `openspec validate --specs --strict` passes with the delta applied | Delta: the old THEN phrase 0 times, "the line does not offer to start anyway" once, 9 scenarios, `SHALL` on 2 lines. The verifier applied the delta on a scratch copy of `openspec/` (`openspec archive`, exit 0, 1 requirement modified) and ran `openspec validate --specs --strict` there: exit 0, 29 passed, 0 failed | pass |

The plan's other checks, run at this commit: `git diff --numstat origin/main` gives `change-loop.mjs` 2/0, `roadmap-loop.mjs` 2/2, `plugin.json` 1/1 and `docs/openspec-flow.md` 1/1; outside the change folder only the six planned files differ; `scripts/test-map.json`, `openspec/specs/`, `.compozy`, `plugins/compozy` and the skills are untouched; no home path is in `proof/`.

Outcome: verified
