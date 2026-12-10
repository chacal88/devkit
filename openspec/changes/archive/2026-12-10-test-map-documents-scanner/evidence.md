<!-- devkit-stage evidence result=passed attempt=1 commit=b18e848d059ec35aaa9611ef2c59cf65ffff83da -->
Commit: b18e848d059ec35aaa9611ef2c59cf65ffff83da
# Evidence

Change `test-map-documents-scanner` (devkit-lite script). The runs below were made by the coordinator
under the machine slot (with `TMPDIR=/var/tmp/ds` and `--concurrency=3`) and saved under
`openspec/changes/test-map-documents-scanner/proof/`; this stage read each proof file against its claim
and ran no test and no suite. The working tree was clean at the verified commit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0, `proof/gate-direct.txt`; load average 0.34 at the start. Seven files selected, the documents test among them. `suite: 7 files, 518 tests, 518 pass, 0 fail, 69.1s, concurrency 3` |
| 1.8 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: exit 0, `proof/gate-own-files.txt`; load average 0.98 at the start. The same seven files selected. `suite: 7 files, 518 tests, 518 pass, 0 fail, 70.0s, concurrency 3` |
| 1.9 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the conductor |

Exact `selected` lines of `proof/gate-direct.txt` (the `--own-files` run selects the same seven, with the same reasons):

- `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`
- `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`
- `selected plugins/openspec/hooks/test-map-documents.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json`
- `selected plugins/openspec/hooks/test-map-skills.test.mjs by scripts/test-map.json`
- `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json`
- `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`
- `selected plugins/openspec/hooks/unnumbered-adr-citations.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`
- `suite: 7 files, 518 tests, 518 pass, 0 fail, 69.1s, concurrency 3`

### Runs of the plan

| Run | Command | Result |
|---|---|---|
| 1.2 red on the base | pin command (`node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^fast-suite AC-8 the repository.s map lists the scanners" plugins/openspec/hooks/test-suite.test.mjs`) on the base map | pass: red on the base as the plan expects: `suite: 1 files, 1 tests, 0 pass, 1 fail`, exit 1; the diff shows `- 'plugins/openspec/hooks/test-map-documents.test.mjs'` missing from `map.scanners` (`test-suite.test.mjs:2387`); `proof/red-pin.txt` |
| 1.4 green | the same pin command with the entry added | pass: `suite: 1 files, 1 tests, 1 pass, 0 fail`, exit 0; `proof/green-pin.txt` |
| 1.5 mutation | the same pin command on a scratch map without the entry | pass: the pin fails as in 1.2 (`suite: 1 files, 1 tests, 0 pass, 1 fail`, exit 1); `sha256` of `scripts/test-map.json` before and after the restore both `3c0b9c6915cab29201f43059ea859feafe4a755d24674db851caab79d21657df`, "sums equal"; `proof/mutation.txt` |
| 1.6 no behaviour change | `git diff origin/main -- scripts/test-suite.mjs` | pass: 0 bytes (`proof/diff-check.txt`); read again at this commit with `git diff origin/main --name-status`: only `scripts/test-map.json` (M), `plugins/openspec/hooks/test-suite.test.mjs` (M) and files under `openspec/changes/test-map-documents-scanner/` |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `scanners` in `scripts/test-map.json` names `plugins/openspec/hooks/test-map-documents.test.mjs`, and the edited pin passes. | Variant "the map names the entry": the pin's `deepEqual` holds the six names only when the map lists it; the green run passes (`proof/green-pin.txt`, 1 pass, 0 fail) and the two gates select and pass `test-suite.test.mjs` (518 pass, 0 fail in each, `proof/gate-direct.txt`, `proof/gate-own-files.txt`). Variant "the edited pin passes": the same runs. The map diff against the base is a change of `scripts/test-map.json` and the pin only (`proof/diff-check.txt`). | pass |
| AC-2 | The pin is red when that entry is dropped from the map (shown once by a scratch edit under the slot). | Real run on a scratch map without the entry: the pin fails, the diff names the missing `test-map-documents.test.mjs`, exit 1; the map's sha256 is equal before and after the restore (`proof/mutation.txt`). The edited pin on the base map, which lacks the entry, fails the same way (`proof/red-pin.txt`). | pass |
| AC-3 | `node scripts/test-suite.mjs --own-files --direct` on the branch selects the documents test because the map changed. | `proof/gate-direct.txt` holds the line `selected plugins/openspec/hooks/test-map-documents.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json`; exit 0, 7 files, 518 pass, 0 fail. | pass |

Outcome notes: no defect found. No test suite was run by this stage; every number above was read from the proof files, and the changed-file set was read from `git diff origin/main --name-status` at the verified commit.
