<!-- devkit-stage tasks result=passed attempt=1 commit=20996c7bd8ee8b4b2528da11686e2acd0bac2b27 -->
# Tasks

Change: `test-map-named-roadmaps` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `20996c7b` on `main` `0c9f6b57` (train 64).
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-7).

Work only in `/home/kaue/repos/devkit/.claude/worktrees/test-map-named-roadmaps`, on branch
`test-map-named-roadmaps`. The edited files outside `openspec/changes/test-map-named-roadmaps/` are
`scripts/test-map.json` and `plugins/openspec/hooks/test-suite.test.mjs`, and, only in the MOVE branch
of H-5, line 2 of `plugins/openspec/hooks/roadmap-named.test.mjs` (a comment). No code of
`scripts/test-suite.mjs` changes (`selectTests`, `mapProblems`, `selectOwn` and `sharedUses` are read,
not edited). No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR:
`release.md` carries the release (`packs: []`). `CLAUDE.md` is never edited. No whole-suite run.

Every run is a background command of the tool (never a shell `&`), on the fake git (no
`DEVKIT_SUITE_GIT`), with `TMPDIR=/var/tmp` on this machine (the Avell's `/tmp` inodes), and every
single-file run passes `--concurrency=3`. Before each run, `uptime` and
`node -p "require('os').availableParallelism()"` are written at the head of its proof file; no run
starts while another suite of this machine runs (`pgrep -fa '[s]cripts/test-suite.mjs'` prints nothing).
Proof files are saved, as printed, under `openspec/changes/test-map-named-roadmaps/proof/`, each headed
`# <command> at <git rev-parse HEAD>` and ended `# exit <code>`; scratch output lives in the session's
scratchpad. The implementer never commits; every check reads the working tree (`git status --short`,
`git diff origin/main`). End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.9 |
| AC-2 | 1.2, 1.3, 1.9, 2.9, 3.9 |
| AC-3 | 2.1, 2.2, 2.3, 2.4, 2.9 |
| AC-4 | 1.1, 1.2, 3.1 |

## The how

**H-1 The template's readers.** A search of the suite for the template's path (`templates/config.yaml`,
or `'templates', 'config.yaml'` in a `join`) finds four test files:
`plugins/openspec/hooks/deliver-check-cli.test.mjs:610`, `plugins/openspec/hooks/guard.test.mjs:1651`
and `:2355`, `plugins/openspec/skills/devkit/scripts/github-setup.test.mjs:347` and
`plugins/openspec/skills/devkit/scripts/setup-block.test.mjs:19`. The one product script that reads the
template, `plugins/openspec/skills/devkit/scripts/setup-block.mjs:23`, has its own key, which lists
`git-seam.test.mjs`, `guard.test.mjs` and `setup-block.test.mjs`; the two that run it are among the four.
`deliver-check-cli.test.mjs` is in `slow`; a `slow` mark only changes rule S3 (a shared helper's
importers), so it does not keep the file out of an S4 key or a `direct` entry (`deliver-check.mjs`'s
`direct` entry already lists it). Today the template has no key: rule S7 selects the whole suite.

**H-2 The map's new entries (phase 1).** In `scripts/test-map.json`, whose `files` and `direct` keys
and every list are sorted:

- `files` gets, between `plugins/openspec/skills/devkit/scripts/ship-entry.mjs` and
  `plugins/openspec/skills/ship-change/SKILL.md`:
  `"plugins/openspec/skills/devkit/templates/config.yaml": ["plugins/openspec/hooks/deliver-check-cli.test.mjs", "plugins/openspec/hooks/guard.test.mjs", "plugins/openspec/skills/devkit/scripts/github-setup.test.mjs", "plugins/openspec/skills/devkit/scripts/setup-block.test.mjs"]`
  (one test per line, as the file writes every list).
- `direct` gets the same key with the same four tests, as its last entry (after
  `plugins/openspec/hooks/train-loop.mjs`).

The key is an exact file key, not a folder key, so `mapProblems` M8 accepts the `direct` entry, and
M1 (the path exists), M2 (each test is a suite file) and M6 hold; M5 does not apply (the template is
outside the suite folders).

**H-3 Test T-1 (AC-1, the selection half of AC-4).** In `plugins/openspec/hooks/test-suite.test.mjs`:

- Just before `const DIRECT_ENTRIES` (the `fast-suite: the direct entries (D-15)` section), two
  constants: `TEMPLATE` = `'plugins/openspec/skills/devkit/templates/config.yaml'` and
  `TEMPLATE_READERS`, the four paths of H-1, sorted. They sit before the D-15 test because T-0 below
  reads them.
- A new section after the D-15 test, headed
  `// ---------------------------------------------------------------- test-map-named-roadmaps: the devkit template and roadmap-named (AC-1 to AC-4)`,
  with the comment `Invariant: the devkit template selects exactly the four suite tests that read it
  from the checkout, in the full and the direct tier, never the whole suite; roadmap-named.test.mjs sits
  in the tier its measure alone gives. Layer: the data of scripts/test-map.json, read through the pure
  functions selectTests and sharedUses of scripts/test-suite.mjs. Suite: test-suite.`
- A helper `realSelection(map, listed, own, tier)`: `suiteScript.selectTests` over the repository's
  map with the defaults `selectOwn` merges (`{ slow: [], shared: {}, files: {}, scanners: [], direct: {}, ...map }`),
  `suite: listed`, `exists: (path) => existsSync(join(REPO_ROOT, path))`,
  `uses: suiteScript.sharedUses(REPO_ROOT, { shared: {}, ...map }, listed)` and `tier`: the selection
  `node scripts/test-suite.mjs --own-files [--direct]` makes for those own paths.
- Test `test-map-named-roadmaps AC-1 AC-4 the devkit template selects exactly its four readers in the full and the direct tier, never the whole suite`:
  reads the map with `suiteScript.readTestMap(REPO_ROOT)` (no error) and `suiteFiles(REPO_ROOT)`;
  asserts `map.files[TEMPLATE]` and `map.direct[TEMPLATE]` each deep-equal `TEMPLATE_READERS`; for
  `tier` of `'full'` and `'direct'`, `realSelection(map, listed, [TEMPLATE], tier)` deep-equals
  `{ kind: 'files', files: TEMPLATE_READERS.map((file) => ({ file, by: [TEMPLATE] })) }`; and the suite
  files other than `test-suite.test.mjs` (which names the path itself) whose text matches
  `/templates\/config\.yaml|['"]templates['"],\s*['"]config\.yaml['"]/` are exactly `TEMPLATE_READERS`,
  so a new reader of the template fails the test until the key lists it.

**H-4 Test T-0, the existing direct-entries test.** The test
`fast-suite AC-8 the repository's map gives each hook script its direct entry` builds its expected
`direct` from `DIRECT_ENTRIES` (hook script names, prefixed with `plugins/openspec/hooks/`) and
deep-equals `map.direct`, so the template's entry fails it. It gains
`const OTHER_DIRECT_ENTRIES = { [TEMPLATE]: TEMPLATE_READERS }` (a key outside the hooks folder, by its
full path) beside `NO_DIRECT`, and its `expected` becomes `{ ...<the hook entries>, ...OTHER_DIRECT_ENTRIES }`;
its invariant comment adds "and the devkit template's entry (test-map-named-roadmaps)". Nothing else in
the test changes. In the MOVE branch of H-5, `'roadmap-named'` joins the six `DIRECT_ENTRIES` lists of
`change-loop.mjs`, `deliver-check.mjs`, `delivery-row.mjs`, `guard.mjs`, `roadmap-loop.mjs` and
`status-line.mjs`.

**H-5 The placement of `roadmap-named.test.mjs` (phase 2).** Task 2.1 measures the file alone; `S` is
the seconds of its `pass <S>s plugins/openspec/hooks/roadmap-named.test.mjs` line. A measure counts only
when `uptime`'s one-minute load is under `availableParallelism()` both before and after the run; the
first measure, `proof/roadmap-named-alone.txt` (303.9 s at concurrency 6, load 19 to 27 on 8 cores),
does not count and stays as the loaded record.

- **MOVE (`S` <= 120.0, fast-suite's per-file bound, ADR 0037):** in `scripts/test-map.json` the path
  leaves `slow`, and joins, in sorted place, the `direct` entries of the exact keys whose `files` list
  it and that have a `direct` entry: `plugins/openspec/hooks/change-loop.mjs` (after
  `change-state-stages.test.mjs`), `deliver-check.mjs` (after `release-tags.test.mjs`),
  `delivery-row.mjs` (after `delivery-row.test.mjs`), `guard.mjs` (after `guard.test.mjs`),
  `roadmap-loop.mjs` (after `roadmap-loop.test.mjs`) and `status-line.mjs` (first). The other exact keys
  that list it (`change-loop-fixtures.mjs`, `delivery-train-fixtures.mjs`, `roadmap-loop-fixtures.mjs`,
  `stage-models-fixtures.mjs`, `run-file.mjs` and `plugins/openspec/skills/ship-change/SKILL.md`) have no
  `direct` entry: their direct tier is already their whole `files` list (D-R2, G7 false), which lists it,
  and giving them a `direct` entry would narrow it, so they get none. Line 2 of
  `plugins/openspec/hooks/roadmap-named.test.mjs` becomes
  ``// alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs`. Git fixtures; measured alone at <S> s (test-map-named-roadmaps), so a fast file of scripts/test-map.json, in the direct entries of the scripts it runs.``
- **STAY (`S` > 120.0):** no map data changes and the test file is not edited; the measure is the evidence.

Test T-2, in the section of H-3: constants `ROADMAP_NAMED` (`${HOOKS}/roadmap-named${TEST_EXT}`),
`ROADMAP_NAMED_SECONDS` (`S`, one decimal, with a comment naming the proof file, the load and the core
count of task 2.1) and `FAST_FILE_LIMIT = 120`; `moved = ROADMAP_NAMED_SECONDS <= FAST_FILE_LIMIT`. Test
`test-map-named-roadmaps AC-3 roadmap-named.test.mjs sits in the tier its measure alone gives`:

- `map.slow.includes(ROADMAP_NAMED)` equals `!moved`;
- the exact keys (not ending in `/`) whose `files` list it and that have a `direct` entry deep-equal the
  six of MOVE (so a new such key needs a decision), and the ones whose `direct` entry names it are all six
  when `moved` and none otherwise;
- when `moved`, `realSelection(map, listed, [key], 'direct')` selects it for every exact key whose
  `files` list it; when not, it selects it for none of the six;
- `realSelection(map, listed, ['plugins/openspec/hooks/test-fixtures.mjs'], 'full')` selects it exactly
  when `moved` (rule S3 skips `slow` importers; no `shared` entry links it).

**H-6 Tests that read the repository's map, and whether they change** (the config's "Existing tests"
rule; found by `grep -n "readTestMap\|test-map.json\|map.slow\|map.direct" plugins/openspec/hooks/*.test.mjs`):

| Test (file) | Pins | Change |
|---|---|---|
| `fast-suite AC-8 the repository's map gives each hook script its direct entry` (test-suite) | `map.direct` deep-equal | H-4 |
| `selective-tests-by-map-2 AC-9 AC-2 T-16 the repository's own map has no problem, ...` (test-suite) | `mapProblems` gives `[]`; `slow` non-empty | none; it is AC-2's check |
| `test-map-hub-links AC-1 AC-2 AC-3 AC-4 the repository's map links no slow test to a document, ...` (test-suite) | document keys list no slow test | none: the template key is under `plugins/`, not a document key |
| `test-map-hub-links AC-3`/`AC-4 the map links <hub> to exactly its kept readers` (test-suite) | `files` of two hubs | none: no `files` list of a hub changes |
| `fast-suite AC-8 the six hub keys keep their direct tests and leave out the dropped ones` (test-suite) | `files` of six hubs | none |
| `fast-suite AC-8 the repository's map lists the scanners, the live files' readers and every agent file` (test-suite) | `scanners`, two live keys, agents | none |
| `git-seam-tests M-1 the map links git-seam.test.mjs from every production script ...` (git-seam) | `files` of `.mjs` scripts | none: the template is no script |
| `conductor AC-22 live-check: every file of this repository's delivery.live command exists and is mapped ...` (guard) | `slow` holds every `delivery.live` file | none: `roadmap-named.test.mjs` is not in `delivery.live` |

**H-7 The AC-4 probe (task 3.1).** A scratch clone holds the plan's map as its base and one commit that
touches only the template, so `--own-files` sees one own path. In the session's scratchpad `P`:
`git clone -q /home/kaue/repos/devkit/.claude/worktrees/test-map-named-roadmaps P/clone`; copy the
worktree's `scripts/test-map.json`, `plugins/openspec/hooks/test-suite.test.mjs` and (MOVE)
`plugins/openspec/hooks/roadmap-named.test.mjs` over the clone's; in the clone `git commit -qam base`,
`git update-ref refs/remotes/origin/probe-base HEAD`, `git switch -qc probe`,
`chmod +x plugins/openspec/skills/devkit/templates/config.yaml`, `git commit -qam probe` (a mode change:
an own path whose content the readers see unchanged); `git diff --name-only origin/probe-base HEAD`
must then print only the template. Then, in the
clone, `GITHUB_BASE_REF=probe-base node scripts/test-suite.mjs --own-files --concurrency=3` and the same
with `--direct`. If the mode change is not seen (`selected no test file`), the probe commit appends the
line `# probe` to the template instead, and a reader that fails on that line is named in `evidence.md`
as the probe's, not the change's. The clone is removed after the runs.

## 1. The template's key (AC-1, AC-2, AC-4)

- [x] 1.1 Red: add `TEMPLATE`, `TEMPLATE_READERS`, `realSelection` and test T-1 (H-3) and the T-0 edit
  (H-4, without the MOVE lines) to `plugins/openspec/hooks/test-suite.test.mjs`; run
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs --concurrency=3 --test-name-pattern="^(test-map-named-roadmaps AC-1|fast-suite AC-8 the repository's map gives each hook script)"`,
  saved as `proof/red-1.txt`. Check: exit 1, the `suite:` line reads 2 tests, 0 pass, 2 fail, and T-1's
  failure shows `kind: 'whole'` for the full tier.
- [x] 1.2 Green: add the `files` and `direct` entries of H-2 to `scripts/test-map.json`; run the command
  of 1.1, saved as `proof/green-1.txt`. Check: exit 0, 2 tests, 2 pass; `python3 -c "import json;json.load(open('scripts/test-map.json'))"`
  exits 0 and the `files` and `direct` keys stay sorted.
- [x] 1.3 The touched test file alone: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs --concurrency=3`,
  saved as `proof/test-suite-alone-1.txt`. Check: exit 0, `fail 0`.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1, AC-2); output saved as `proof/gate-1.txt`, whose `tier:`, `selected` and `suite:` lines are this gate's own `pass` row in `evidence.md` (expected selection: `test-suite.test.mjs` by `scripts/test-map.json` and by itself, and the scanners `git-seam`, `guard`, `test-suite`, `test-tmp` by `test-suite.test.mjs`).

## 2. The placement of roadmap-named.test.mjs (AC-3)

- [x] 2.1 Measure (H-5): wait until the one-minute load is under the core count
  (`node -e "const o=require('os');process.exit(o.loadavg()[0]<o.availableParallelism()?0:1)"` exits 0,
  polled every 60 s from a background command), then run
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --concurrency=3`, saved as
  `proof/roadmap-named-alone-idle.txt` with `uptime` and the core count before and after the run. Check:
  exit 0; both loads under the core count (else the measure is retaken); the file's last line is
  `# branch MOVE` when `S` <= 120.0 and `# branch STAY` otherwise. The pr-verifier copies `S`, the
  loads, the core count and the branch into `evidence.md`.
- [x] 2.2 Red: add `ROADMAP_NAMED`, `ROADMAP_NAMED_SECONDS` (`S` of 2.1), `FAST_FILE_LIMIT` and test T-2
  (H-5) to `plugins/openspec/hooks/test-suite.test.mjs`, and, in MOVE, `'roadmap-named'` in the six
  `DIRECT_ENTRIES` lists (H-4); run
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs --concurrency=3 --test-name-pattern="^(test-map-named-roadmaps AC-3|fast-suite AC-8 the repository's map gives each hook script)"`,
  saved as `proof/red-2.txt`. Check: MOVE: exit 1, 2 tests, 2 fail; STAY: exit 0, 2 tests, 2 pass (the
  map already holds the placement T-2 pins; the file says `# STAY: no red run`).
- [x] 2.3 Green: MOVE: the `slow` and `direct` edits of H-5 in `scripts/test-map.json` and the line-2
  comment of `plugins/openspec/hooks/roadmap-named.test.mjs`; run the command of 2.2, saved as
  `proof/green-2.txt`. Check: exit 0, 2 tests, 2 pass. STAY: no edit; `git diff origin/main -- scripts/test-map.json`
  shows only the two entries of 1.2 and `git status --short plugins/openspec/hooks/roadmap-named.test.mjs`
  prints nothing, saved as `proof/green-2.txt`.
- [x] 2.4 The touched test files alone: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs --concurrency=3`
  saved as `proof/test-suite-alone-2.txt`, and in MOVE
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --concurrency=3` saved as
  `proof/roadmap-named-alone-2.txt`. Check: each exits 0 with `fail 0`.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-2, AC-3); output saved as `proof/gate-2.txt`, its own `pass` row in `evidence.md` with its `tier:`, `selected` and `suite:` lines (MOVE adds `roadmap-named.test.mjs` by itself).

## 3. Validation (AC-4, the evidence gate)

- [x] 3.1 Conductor: the AC-4 probe of H-7, both runs saved as `proof/probe-own-files.txt` and
  `proof/probe-own-files-direct.txt`, each with the `git diff --name-only origin/probe-base HEAD` line
  at its head. Check: that line names only `plugins/openspec/skills/devkit/templates/config.yaml`; the
  full run prints exactly the four lines `selected <reader> by plugins/openspec/skills/devkit/templates/config.yaml`
  for the readers of H-1 and no `selected the whole suite` line; the direct run prints the `tier: direct`
  line and the same four lines.
- [x] 3.2 `openspec validate test-map-named-roadmaps --type change --strict` exits 0, saved as
  `proof/validate.txt`.
- [x] 3.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1 to AC-4); output saved as `proof/gate-final.txt`, its own `pass` row in `evidence.md` with its `selected` and `suite:` lines, taken again after every base merge that stales the evidence.

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (no fetch was made for this plan); a
  merge that touches `scripts/test-map.json`, `test-suite.test.mjs`, `roadmap-named.test.mjs` or a reader
  of the template redoes H-1's search and phases 1 and 2 on the merged head, and a merge that changes a
  key listing `roadmap-named.test.mjs` re-checks H-5's six keys.
- The pr-verifier writes `evidence.md`: AC-1 and AC-2 from `proof/green-1.txt` and the gates, AC-3 from
  `proof/roadmap-named-alone-idle.txt` (with `proof/roadmap-named-alone.txt` as the loaded measure that
  did not count) and `proof/green-2.txt`, AC-4 from the two probe files; each gate is its own `pass` row.
- In MOVE, the direct tier of the six scripts gains one file of at most 120 s; the minutes `CLAUDE.md`
  and `CONTRIBUTING.md` state for the `change-loop.mjs` gates are not re-measured here (no whole-suite
  run); the retro may add a roadmap line to re-measure them.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
