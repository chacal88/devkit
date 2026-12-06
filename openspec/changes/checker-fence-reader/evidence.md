<!-- devkit-stage evidence result=passed attempt=2 commit=bc815a78f5dc8d672f45ef1a5ccb69e4ee86efd5 -->
Commit: bc815a78f5dc8d672f45ef1a5ccb69e4ee86efd5

# Evidence: checker-fence-reader

## Verification

Gate runs are recorded as saved under `openspec/changes/checker-fence-reader/proof/`; the gate rows below
are the implementer's runs, and the `Merge of origin/main` section holds the gates run on the merged tree
(`d5a7e4a4`). The verifier re-ran no gate and no suite at `bc815a78`: `git diff d5a7e4a4 HEAD --stat` shows
only `evidence.md` and two files under `proof/`, so the code of `bc815a78` is the code those gates ran on. The
per-AC runs below were run again at `bc815a78` as one `node` script of `import()`s of
`plugins/openspec/hooks/deliver-check.mjs` (`fencedLines`, `fenceBlocks`, `parseTasks`, `trainHeadRow`,
`parseTrainRecord`) and `plugins/openspec/hooks/train-loop.mjs` (`readFailureDetails`, `writeTrainRecord`); its
output is `proof/head-bc815a78-ac-runs.txt`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.5 (phase 1) | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/phase1-own-direct.txt`: 20 `selected` lines (all under `plugins/openspec/hooks/`, each selected by `deliver-check.mjs` or `deliver-check-items.test.mjs`/`deliver-check-archive-summary.test.mjs`, e.g. `deliver-check-items.test.mjs`, `deliver-check-archive-summary.test.mjs`, `delivery-train-after.test.mjs`); 20 files read one by one, 20 `pass`, none `FAIL` or `LEFT`; `suite: 20 files, 1505 tests, 1505 pass, 0 fail, 1542.8s, concurrency 6` |
| 1.5 (phase 1) | `python3 scripts/check.py` | pass: `proof/phase1-check.txt`: `all checks passed`, `exit=0` |
| 2.4 (phase 2) | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/phase2-own-direct.txt`: 25 `selected` lines (incl. `plugins/openspec/hooks/train-head-gate.test.mjs`, `plugins/openspec/hooks/train-head.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`, `plugins/openspec/hooks/test-tmp.test.mjs`); the saved file holds the `selected` lines and the `suite:` line only, no per-file status lines; `suite: 25 files, 1793 tests, 1793 pass, 0 fail, 686.4s, concurrency 3` |
| 2.4 (phase 2) | `python3 scripts/check.py` | pass: `proof/phase2-check.txt`: `all checks passed`, `exit 0` |
| 3.3 (evidence gate) | `node scripts/test-suite.mjs --own-files` | pass: `proof/phase3-own.txt`: 63 `selected` lines (each file selected by `deliver-check.mjs`, `train-loop.mjs` or a changed test file, e.g. `change-loop-compozy-record.test.mjs`, `deliver-check-items.test.mjs`, `delivery-train-after.test.mjs`); 63 files read one by one, 63 `pass`, none `FAIL` or `LEFT`; `suite: 63 files, 4262 tests, 4262 pass, 0 fail, 1922.3s, concurrency 3` |
| 3.3 (evidence gate) | `python3 scripts/check.py` | pass: `proof/phase3-check.txt`: `all checks passed` |
| round 1 fix | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/round1-fix-own-direct.txt`: 25 `selected` lines, `suite: 25 files, 1828 tests, 1828 pass, 0 fail, 762.6s, concurrency 3` (run after the `devkit-panel` spec delta, which changes no code)|
| round 1 fix | `python3 scripts/check.py` | pass: `proof/round1-fix-check.txt`: `all checks passed` |

Note: the last commit, `d1f17726`, adds `proof/phase3-check.txt`, `proof/phase3-own.txt` and edits `tasks.md` only (`git diff d1f17726~1 d1f17726 --stat`: 3 files), so no code changed after the merge `15604e11`, and the saved gate runs cover the code of this commit as the implementer recorded it; the verifier did not re-run them. `proof/phase2-check.txt` ends with `exit 0`; `proof/phase3-check.txt` holds `all checks passed` and `done` and no numeric exit.

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `unclosed-runs-to-end` | Re-run at `bc815a78` on four readers (`proof/head-bc815a78-ac-runs.txt`, section `AC-1`). (a) `tasks.md` text `- [ ] 1.1 before` / `` ```text `` / `- [ ] 1.2 after the unclosed fence` / `- [ ] 1.3 last`: `fenceBlocks` = `[{open:1,close:null}]`, `fencedLines` = `[2,3,4]`, `parseTasks` ids = `["1.1"]` (1.2 and 1.3 hidden). (b) Gates: text opening with an unclosed `` ``` `` line followed by a `### Gates` table with a `train head` row `pass`: `trainHeadRow` = `{"row":"missing","paths":[]}`; a table whose row is `fail: x (base abcdef1, branch 1234567)` followed by `` ``` `` and a `pass` row: `{"row":"red","paths":[],"ranOn":{"baseSha":"abcdef1","branchHead":"1234567"}}` (the later `pass` is hidden). (c) a train record with `` ``` `` / `x` before `## Boarded`: `parseTrainRecord` = `{"error":"a fenced block opens at line 9 of the train record and never closes"}`. (d) `readFailureDetails` on `## Failure of \`a\``, `` ``` ``, `out`, `## Failure of \`b\``, `` ``` ``, `x`, `` ``` ``, `tail b`: `fenceBlocks` = `[{open:1,close:4},{open:6,close:null}]`, result `{"byId":{"a":"x\n```\ntail b"},"runs":[]}` (the `## Failure of b` heading inside the first block is no heading, and the later ``` ``` ``` lines open and run on); the closed counterpart gives `{"byId":{"a":"kept tail"},"runs":["## Failure of run 1\nrun text"]}`. | pass |
| AC-2 | `closing-rules` | Re-run at `bc815a78` (`proof/head-bc815a78-ac-runs.txt`, section `AC-2`). Opening ```` ````js ````, a body line, one candidate closing line, then `- [ ] 9.9 after`. Does not close (`fencedLines` = `[1,2,3,4]`, block `{open:0,close:null}`, `parseTasks` ids `[]`): ```` ```` text ```` (text after the run); ```` ``` ```` (shorter, 3 < 4); `~~~~` (other character); 4 spaces then ```` ```` ```` (indent 4). Closes (`fencedLines` = `[1,2,3]`, block `{open:0,close:2}`, ids `["9.9"]`): ```` ````` ```` (longer, 5); 3 spaces then ```` ```` ````; ```` ```` ```` plus two trailing spaces. | pass |
| AC-3 | `opening-rules` | Re-run at `bc815a78` (`proof/head-bc815a78-ac-runs.txt`, section `AC-3`). `parseTasks` on `- [ ] 3.x` lines: an opening line of 4 spaces then three backticks: `fenceBlocks` `[]`, ids `["3.1","3.2"]` (opens none); 3 spaces then three backticks, `- [ ] 3.1 hidden`, three backticks, `- [ ] 3.2 visible`: block `{open:0,close:2}`, ids `["3.2"]` (opens); three backticks then `js` and a backtick-quoted `x` (backtick in a backtick info string): `fenceBlocks` `[]`, ids `["3.1"]` (opens none); a tilde fence with `js` and a backtick-quoted `x`, `- [ ] 3.1 hidden`, `~~~`, `- [ ] 3.2 visible`: block `{open:0,close:2}`, ids `["3.2"]` (a tilde info may hold a backtick). | pass |
| AC-4 | `one-rule` | At `bc815a78`: `grep -c "FENCE_LINE\|closeOf" plugins/openspec/hooks/train-loop.mjs` prints 0; `grep -n "const FENCE" plugins/openspec/hooks/deliver-check.mjs` prints nothing; the fence helpers are `fenceOpening` (line 633), `closesFence` (640), `fenceBlocks` (647) and `fencedLines` (665) of `deliver-check.mjs`, and the writer's length rule in `train-loop.mjs` is `fenceFor`/`fenceAround` (lines 308 and 311). Writer/reader agreement (`proof/head-bc815a78-ac-runs.txt`, section `AC-4`): `writeTrainRecord` with a left entry whose failure tail is `x`, a line of three backticks plus `inner`, a line of four backticks, `y` writes a five-backtick fence (`` `````text ``); `parseTrainRecord` reports no error and returns the tail byte for byte (`equal: true`); the same for a tail with `~~~`, a 4-space ```` ```` ```` line and a ```` ```` text ```` line (five-backtick fence, `equal: true`) and a tail with a five-backtick line (six-backtick fence, `equal: true`). `fenceBlocks` of each record finds one block, closed at the writer's closing line (`{open:22,close:27}`, `{open:22,close:28}`, `{open:22,close:26}`). | pass |
| AC-5 | `kept-cases` | The T7 cases of `train-head-gate.test.mjs` are in the selected files of `proof/phase2-own-direct.txt` (25 files, 1793 pass, 0 fail), `proof/phase3-own.txt` (63 files, 0 fail) and `proof/merge-d5a7e4a4-own-files.txt` (63 files, 4269 pass, 0 fail); the merged-tree run of the file alone is `suite: 1 files, 67 tests, 67 pass, 0 fail` (row `merge-test-train-head-gate`). At `bc815a78`, `git diff $(git merge-base HEAD origin/main) HEAD -U0 -- plugins/openspec/hooks/train-head-gate.test.mjs` shows one changed assertion at line 164, which now expects `MISSING` (`{ row: 'missing', paths: [] }`, defined at line 137). `deliver-check-items.test.mjs` (80 lines changed in `--stat`: 79 insertions, 2 deletions over both test files) holds the new cases, e.g. `checker-fence-reader AC-1 F3 trainHeadRow reads no row after an unclosed fence, and no Gates heading inside one` (line 1891), and passes in the merged-tree run (188 tests, 0 fail). | pass |

### Scope of the branch

At `bc815a78`, `git diff $(git merge-base HEAD origin/main) HEAD --name-only` (merge base `60df7b2b`, equal to `origin/main`), outside `openspec/changes/checker-fence-reader/`: `openspec/roadmaps/train.md` (1 line added), `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs`, `deliver-check-items.test.mjs`, `deliver-check.mjs`, `delivery-train-archives.test.mjs`, `train-head-gate.test.mjs`, `train-loop.mjs`. None of `CLAUDE.md`, `AGENTS.md`, `openspec/specs/`, `plugins/panel/`, `scripts/test-map.json` is among them (`git diff origin/main --stat -- CLAUDE.md openspec/specs plugins/panel scripts/test-map.json` prints nothing). `git diff origin/main --stat`: 31 files changed, 15241 insertions(+), 71 deletions(-) (24 files in the change folder, proof files included, plus the 7 above). `git status --short` showed only `proof/head-bc815a78-ac-runs.txt` as new before this file was edited.

### Merge of origin/main (`d5a7e4a4`)

`origin/main` (`60df7b2b`) was merged into the branch at `d5a7e4a4`. The one conflict was the import list of `plugins/openspec/hooks/deliver-check-items.test.mjs`, resolved by keeping both sides; `deliver-check.mjs` and `train-loop.mjs` were not touched by `main`. The gates below ran at `d5a7e4a4`, with `TMPDIR=/var/tmp/ds`.

| Gate | Command | Result |
| --- | --- | --- |
| merge-test-items | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/deliver-check-items.test.mjs` | pass: `suite: 1 files, 188 tests, 188 pass, 0 fail, 11.9s, concurrency 3`, exit 0 |
| merge-test-archive-summary | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` | pass: `suite: 1 files, 84 tests, 84 pass, 0 fail, 12.5s, concurrency 3`, exit 0 |
| merge-test-train-archives | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/delivery-train-archives.test.mjs` | pass: `suite: 1 files, 61 tests, 61 pass, 0 fail, 13.9s, concurrency 3`, exit 0 |
| merge-test-train-head-gate | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head-gate.test.mjs` | pass: `suite: 1 files, 67 tests, 67 pass, 0 fail, 2.2s, concurrency 3`, exit 0 |
| merge-own-files | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3` | pass: the 63 `selected` lines and the 63 file statuses (all `pass`, none `FAIL` or `LEFT`) are in `proof/merge-d5a7e4a4-own-files.txt`; `suite: 63 files, 4269 tests, 4269 pass, 0 fail, 1138.0s, concurrency 3` |
| merge-check | `python3 scripts/check.py` | pass: `all checks passed` (`proof/merge-d5a7e4a4-check.txt`) |
