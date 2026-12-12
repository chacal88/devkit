<!-- devkit-stage evidence result=passed attempt=1 commit=87a2cdec1e57f2e2c6453d4e9b0d94fe7b78de80 -->
Commit: 87a2cdec1e57f2e2c6453d4e9b0d94fe7b78de80
# Evidence

Change `list-roadmaps-at-unused`, verified on 2026-12-12 against `origin/main` at `96a99218` (also the merge base; nothing
was fetched). The product diff is `plugins/openspec/hooks/guard.mjs` (0 lines added, 16 removed) and
`plugins/openspec/hooks/roadmap-named.test.mjs` (0 added, 19 removed). The gates and checks 1.5 and 1.6 were run by the
implementing session before this stage and were not run again here (the machine's test slot was taken by another
session); their rows report the files under `proof/`. The searches, the diff counts, the callers and
`node --check plugins/openspec/hooks/guard.mjs` (exit 0) were checked again by the verifier with read-only commands.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 own files | `env TMPDIR=/var/tmp/l node scripts/test-suite.mjs --own-files --concurrency=3` | pass: 74 `selected` lines, listed in `proof/evidence-gate-own-files.txt`; `suite: 74 files, 5096 tests, 5096 pass, 0 fail, 1281.5s, concurrency 3`; exit 0 |
| 1.8 repository check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (`proof/evidence-check.txt`); run before this file was written |
| 1.4 AC-1 and scope | `git grep -n listRoadmapsAt -- plugins scripts` | pass: prints nothing, exit 1 on no hit as the plan expects (`proof/scope.txt`, checked again here); the changed paths are the two product files and the change folder |
| 1.5 test file alone | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs` | pass: `suite: 1 files, 111 tests, 111 pass, 0 fail, 9.7s, concurrency 10`, exit 0 (`proof/alone.txt`); on the plan base 114 tests (`proof/base-alone.txt`), three fewer now |
| 1.6 listRoadmaps | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="^D-1 listRoadmaps "` | pass: `suite: 1 files, 8 tests, 8 pass, 0 fail, 0.2s, concurrency 10`, exit 0 (`proof/list-roadmaps.txt`) |
| 1.6 readRoadmap | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="^D-1 readRoadmap"` | pass: `suite: 1 files, 3 tests, 3 pass, 0 fail, 0.1s, concurrency 10`, exit 0 (`proof/read-roadmap.txt`) |

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `listRoadmapsAt-gone`: `git grep -n listRoadmapsAt -- plugins scripts` prints nothing | Ran the command at the verified commit: no output, exit 1. Also in `proof/scope.txt` | pass |
| AC-2 | `roadmap-readers-unchanged`: no behaviour changes; the remaining tests of `roadmap-named.test.mjs` pass, `listRoadmaps` and `readRoadmap` included | Remaining tests: 111 of 111 (`proof/alone.txt`, against 114 in `proof/base-alone.txt`). `listRoadmaps`: 8 of 8 (`proof/list-roadmaps.txt`). `readRoadmap`: 3 of 3 (`proof/read-roadmap.txt`). Callers of the readers: gate 1.7, 5096 of 5096. The diff of `guard.mjs` removes only the function, its comment and one blank line | pass |

### No reader in production, and the kept helpers (asked at plan approval)

Search by the function's name, recorded in `proof/no-reader.txt` and checked again here:

- `git grep -n listRoadmapsAt -- plugins scripts` (every plugin and script): no hit.
- The same over `docs`, `README.md`, `CONTRIBUTING.md`, `CLAUDE.md`, `.compozy`, `.github`, `openspec/specs` and
  `openspec/config.yaml`: no hit.
- Over the whole checkout outside `openspec/changes/`: one hit, the roadmap line of this change in
  `openspec/roadmaps/coordinator.md`.
- Installed plugins (`~/.claude/plugins` and `~/.claude-ultra/plugins`): no skill, agent or command text names it. The
  installed copies of released packs still hold their own code: `guard.mjs` and `roadmap-named.test.mjs`, and in some
  older versions a `conduct-check.mjs`, which imports from the `guard.mjs` beside it. None reads this checkout's
  `guard.mjs` by that import, and no other installed script names the function.

The kept helpers still have their callers (`git grep -nw`, test files left out; line numbers at the verified commit):

- `listRoadmaps`: `change-loop.mjs` 2360, `deliver-check.mjs` 2090, `run-file.mjs` 106 and `roadmap-loop.mjs` (766 among
  others).
- `readRoadmap`: `guard.mjs` 2267 and `roadmap-loop.mjs` 1372 and 2995.
- `roadmapsFrom` (`guard.mjs` 2206) and `roadmapFileName` (`guard.mjs` 2200): called by `listRoadmaps`.
- `ROADMAPS_DIR` (`guard.mjs` 2160, 2188, 2200) and `DEFAULT_ROADMAP_FILE` (`guard.mjs` 2160, 2162, 2185, 2203).
- `gitRead`: the git readers of `guard.mjs` (406 to 503, 1225 and 1252).

## Defects

None found.
