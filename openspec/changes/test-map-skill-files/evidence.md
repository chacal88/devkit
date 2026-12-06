<!-- devkit-stage evidence result=passed attempt=1 commit=88627e3608382bee89c13b20de69847f2d358f51 -->
Commit: 88627e3608382bee89c13b20de69847f2d358f51

# Evidence: test-map-skill-files

Product code (`plugins/openspec/hooks/test-map-skills.test.mjs`, `scripts/test-map.json`) is unchanged since commit 4061d88c; the later commits touch only `openspec/changes/test-map-skill-files/`. The suite gates were not re-run in this verification: their saved output under `proof/` is the record. The two cheap checks were re-run at this commit.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-phase-1.txt`; `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`; selected `plugins/openspec/hooks/git-seam.test.mjs` and `guard.test.mjs` and `test-tmp.test.mjs` by `plugins/openspec/hooks/test-map-skills.test.mjs`; selected `plugins/openspec/hooks/test-map-skills.test.mjs` and `test-suite.test.mjs` by `plugins/openspec/hooks/test-map-skills.test.mjs, scripts/test-map.json`; `suite: 5 files, 396 tests, 396 pass, 0 fail, 226.7s, concurrency 3`; `# exit 0` |
| phase 1 | `python3 scripts/check.py` | pass: `all checks passed` in `proof/gate-phase-1.txt`; re-run at this commit: exit 0, `all checks passed` |
| evidence | `node scripts/test-suite.mjs --own-files` | pass: `proof/gate-evidence.txt`; the same five `selected` lines as phase 1 (git-seam, guard, test-tmp by `test-map-skills.test.mjs`; test-map-skills and test-suite by `test-map-skills.test.mjs, scripts/test-map.json`); `suite: 5 files, 396 tests, 396 pass, 0 fail, 121.9s, concurrency 3`; `exit 0`; no FAIL or LEFT file |
| evidence | `python3 scripts/check.py` | pass: `all checks passed` in `proof/gate-evidence.txt`; re-run at this commit: exit 0 |
| new test | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-map-skills.test.mjs` | pass: re-run at this commit: `pass 1.2s plugins/openspec/hooks/test-map-skills.test.mjs`; `suite: 1 files, 3 tests, 3 pass, 0 fail, 1.2s, concurrency 3`; exit 0 |

The train (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`) has no part equal to a selective part above, so no `train:` row applies; the whole suite on real git runs at the merge.

### Acceptance criteria

| AC | Criterion | Observed and proof | Result |
| --- | --- | --- | --- |
| AC-1 | every-skill-mapped: every tracked `SKILL.md` under `plugins/` is an exact key of `files` in `scripts/test-map.json`, each listing at least one existing suite test | `proof/red-before-map.txt` (test added, map not yet edited): `FAIL plugins/openspec/hooks/test-map-skills.test.mjs`, `suite: 1 files, 3 tests, 1 pass, 2 fail`, `# exit 1`, the AC-1 case failing. `proof/green-after-map.txt` (map edited): `suite: 3 files, 162 tests, 162 pass, 0 fail`, `# exit 0`. The AC-1 case passes in the re-run at this commit and in both gates. | pass |
| AC-2 | unmapped-skill-refused: a fixture tree with a `SKILL.md` that has no key is refused naming the path; a mapped one passes | The AC-2 case (no key, only a folder key, or an empty list refused; a mapped one passes) is the one case green in `proof/red-before-map.txt`, as the check does not depend on the map, and green in `green-after-map.txt`, both gates and the re-run at this commit (`3 pass, 0 fail`). | pass |
| AC-3 | one-test-selected: `--own-files` on a branch editing only a `SKILL.md` with no reader selects the new test and no whole suite | `proof/ac-3-one-skill.txt`, a scratch clone with one line appended to `plugins/stack/skills/vitest/SKILL.md`: `node scripts/test-suite.mjs --concurrency=3 --own-files` printed exactly `selected plugins/openspec/hooks/test-map-skills.test.mjs by plugins/stack/skills/vitest/SKILL.md`, `suite: 1 files, 3 tests, 3 pass, 0 fail, 2.3s`, exit 0; the same under `--own-files --direct` (`tier: direct ...`, `suite: 1 files, 3 tests, 3 pass, 0 fail, 2.0s`, exit 0). No `selected the whole suite` line in either. The AC-3 case in the test file passes in the re-run. | pass |

Outcome: verified
