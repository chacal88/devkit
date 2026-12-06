<!-- devkit-stage tasks result=passed attempt=1 commit=75cf95b888db1e0c37de49f14f2ab3af9dce4301 -->
# Tasks

Change: `test-map-skill-files` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `75cf95b8` on `main` `5cd90fd8`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The only files edited outside
`openspec/changes/test-map-skill-files/` are the new `plugins/openspec/hooks/test-map-skills.test.mjs`
and `scripts/test-map.json`, and the conductor commits the two together (CLAUDE.md working rule). No
product script, skill text, existing test file, `CONTRIBUTING.md` or `CLAUDE.md` is edited. No task
bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the
release (`packs: []`).

Every suite run goes through `scripts/test-suite.mjs` (never a bare `node --test`), as a background
command of the tool (never with a shell `&`), on the fake git (no `DEVKIT_SUITE_GIT`), with
`TMPDIR=/var/tmp` on this machine. No run starts while a whole suite runs on the machine; `uptime` is
recorded beside each gate. Each gate's output is saved, as printed, under
`openspec/changes/test-map-skill-files/proof/`; scratch output lives in the session's scratchpad.
End every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `every-skill-mapped` | 1.2, 1.3, 1.4, 1.5 |
| AC-2 | `unmapped-skill-refused` | 1.1, 1.2, 1.5 |
| AC-3 | `one-test-selected` | 1.2, 1.5, 2.1, 2.2 |

## The how

**H-1 The unmapped skill files, at the plan base.** `git ls-files 'plugins/*SKILL.md'` lists 32 files
(`find plugins -name SKILL.md -not -path '*/node_modules/*'` finds the same 32). Seven are exact
`files` keys today (`adr-authoring`, `commit-message-guidelines`, `plan-readiness-review`,
`requirements-grill` and `review-change` of `plugins/core/skills/`; `devkit` and `ship-change` of
`plugins/openspec/skills/`). No folder key covers any of the other 25. They are:
`plugins/ai-engineering/skills/{agent-friendly-cli,agent-tool-design,context-compression,llm-evaluation,multi-agent-patterns,skill-scanner}/SKILL.md`,
`plugins/compozy/skills/{screen-demo,screen-design}/SKILL.md`,
`plugins/core/skills/{e2e-testing,retro,screen-mockup,systematic-debugging,test-and-coverage,test-driven-development}/SKILL.md`,
`plugins/design/skills/{ddd-strategic-design,design-architecture,design-business-discovery,design-domain-model,design-implementation-plan}/SKILL.md`,
`plugins/stack/skills/{neon-postgres,postgres,react-performance,saas-multi-tenant,threat-model,vitest}/SKILL.md`.
`requirements.md` says 26; 25 is the count, and the plan uses it.

**H-2 The keys and their lists.** A test reads a skill's text when its code opens that `SKILL.md`; a
test that only names the skill (a flow's `skills:` array, a stage id, a package script) does not read
it. Grepping every `*.mjs` of the four suite folders for each skill name and for `SKILL.md` at the
plan base finds three readers:

| Skill file(s) | Listed tests | Where the text is read |
|---|---|---|
| `plugins/core/skills/screen-mockup/SKILL.md`, `plugins/core/skills/e2e-testing/SKILL.md` | `plugins/openspec/hooks/change-loop-compozy.test.mjs` | `NEW_SKILLS`, line 629, through `assetOf` |
| `plugins/core/skills/retro/SKILL.md` | `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` | `retroSkill`, line 293 |
| the five `plugins/design/skills/*/SKILL.md` | `plugins/openspec/hooks/project-loop-rounds.test.mjs` | `DESIGN_SKILLS` and `designSkill`, lines 375 to 376 |

The other 17 keys list `["plugins/openspec/hooks/test-map-skills.test.mjs"]`. The three readers are
slow files (`slow` of the map); a key under `plugins/` may list a slow test (the document-key invariant
of `test-suite.test.mjs` reads only keys outside `plugins/`). Names that are not reads, checked and
left out: `systematic-debugging`, `test-and-coverage`, `test-driven-development`, `e2e-testing` and
`screen-mockup` as `skills:` values in `change-loop-compozy.test.mjs` and `flow-check.test.mjs`;
`design-domain-model` and `ddd-strategic-design` in `project-loop-next.test.mjs` line 85;
`threat-model` as a stage id in `version-pin.test.mjs`; `vitest` as a package script in
`setup-block.test.mjs`; `screen-design` as a stubbed `scripts/screens-check.mjs` in
`plugins/compozy/kit/scripts/devkit-kit.test.mjs`. Every key is inserted in the sorted order the
`files` object already keeps. Two existing lists also gain `plugins/openspec/hooks/test-map-skills.test.mjs`,
in sorted position: `scripts/test-map.json` (today `[test-suite.test.mjs]`; the new test reads the map)
and `scripts/test-suite.mjs` (the new test imports it; D-4 links a script by its code lines). No
`direct` entry is added.

**H-3 The test file.** `plugins/openspec/hooks/test-map-skills.test.mjs` opens with the suite's header
comment lines: how it runs (`node scripts/test-suite.mjs plugins/openspec/hooks/test-map-skills.test.mjs`),
the invariant, layer and suite as `proposal.md` states them, and the two rules it leans on (S4 sends an
empty list to the whole suite, so a skill no test reads lists this file). It imports `tmpFolder` from
`./test-tmp.mjs` (no `mkdtempSync` or `tmpdir()` call, which `test-tmp.test.mjs` refuses) and
`selectTests`, `sharedUses`, `suiteFiles` and `readTestMap` from `../../../scripts/test-suite.mjs`.
It holds:

- `unmappedSkills(root, map)`, a function of the file (a suite test file cannot be imported:
  `testImports` refuses it, so the function is not exported). It walks `<root>/plugins`, skipping
  `node_modules`, takes every file named `SKILL.md` and returns, sorted by path, `{ path, why }` for each
  path (relative, `/`-separated) that is not an own key of `map.files` (`why`: `no exact key of files`)
  or whose list is empty (`why`: `an empty list selects the whole suite`). A folder key that covers the
  path does not count: the criterion is an exact key. A missing `plugins/` folder gives `[]`.
- `test-map-skills AC-2 a skill file with no key, with only a folder key or with an empty list is
  refused, and a mapped one passes`: a fixture tree from `tmpFolder('devkit-test-map-skills-')` with
  `plugins/a/skills/x/SKILL.md` (mapped to one test), `plugins/b/skills/y/SKILL.md` (no key),
  `plugins/b/skills/z/SKILL.md` (covered only by the folder key `plugins/b/`),
  `plugins/c/skills/w/SKILL.md` (empty list) and `plugins/a/node_modules/m/SKILL.md` (no key, skipped).
  It asserts `deepEqual` of the result with the three refusals for `y`, `z` and `w`, and `[]` once
  those three are mapped.
- `test-map-skills AC-1 every SKILL.md under plugins/ of the repository is an exact files key listing
  suite tests`: `unmappedSkills(REPO_ROOT, map)` is `[]`, and every test listed by a `SKILL.md` key is in
  `suiteFiles(REPO_ROOT)`. The failure message names the refused paths and the fix: add an exact key
  to `scripts/test-map.json` listing the tests that read the file, else this test file.
- `test-map-skills AC-3 a skill no test reads selects this test file alone`: for every `SKILL.md` key
  whose list is exactly this file, `selectTests({ own: [path], map, suite, exists, uses })`, with
  `suite = suiteFiles(REPO_ROOT)`, `exists` over `REPO_ROOT`, `uses = sharedUses(REPO_ROOT, map, suite)`,
  gives `kind: 'files'` and files `[this file]`, in the default tier and with `tier: 'direct'`. The case
  also asserts that at least one such key exists, so it cannot pass on an empty set.

The test reads no git history and calls no git (the "Test history" rule of `openspec/config.yaml`).

**H-4 Tests that pin the edited map.** `git grep -n "test-map.json" -- plugins scripts` at the plan
base finds the readers of the real map: `test-suite.test.mjs` T-16 (line 1269, `mapProblems` of the
repository's map is `[]`; the `scripts/test-suite.mjs` list holds `test-suite.test.mjs` and not
`ship-entry.test.mjs`), its document-key cases from line 1285 (keys outside `plugins/` only) and its hub
cases from line 1445 (six `plugins/openspec/hooks/*.mjs` keys, none edited); `git-seam.test.mjs` M-1
(line 506, the `scripts/test-suite.mjs` list holds `git-fake.test.mjs`); `guard.test.mjs` line 2295
(the `delivery.live` files are mapped). None compares a whole list or a key count, and the edit adds a
link to the `scripts/test-suite.mjs` list without removing any, so all stay green. `test-suite.test.mjs`
and `git-seam.test.mjs` are both selected by both gates (S8 scanners), so they prove it.

**H-5 Estimate and risks.** Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h, of which about
25 minutes are runs (the gates select the new test and the four scanners; `guard.test.mjs` is the
largest).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| test file with the red run (1.1, 1.2) | 0.8 | Testing | LOW |
| map keys and links (1.3) | 0.4 | Core | LOW |
| green run and phase gate (1.4, 1.5) | 0.5 | Testing | LOW |
| AC-3 real run (2.1) | 0.4 | Testing | MEDIUM |
| evidence gate (2.2) | 0.4 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A base merge adds or moves a `SKILL.md`, or a test that reads one, before review | MEDIUM × LOW | the new AC-1 case fails on a new unmapped skill; the conductor merges `origin/main` before the readiness round and the task 1.3 grep runs again on the merged head, as CLAUDE.md asks of a base merge that supersedes a plan statement |
| A reader is missed, so an edit of that skill skips a test that reads it | LOW × MEDIUM | H-2's grep is redone in 1.3 and saved under `proof/`; the train's whole suite still runs every test |
| The scratch clone of 2.1 does not see the branch's map, or its `origin/main` points elsewhere | MEDIUM × LOW | 2.1 sets `refs/remotes/origin/main` of the clone to the clone's `HEAD`, so the only own path is the edited skill; the clone lives in the scratchpad and is removed after the run |
| The machine is loaded or a whole suite holds the machine | MEDIUM × LOW | the wait and `uptime` before each run; no criterion here is a time |

Assumptions: `selectTests` and `suiteFiles` keep their exported signatures at the merged base (H-3,
read at `scripts/test-suite.mjs` lines 86 and 138); rule S4's empty-list branch stays as
`requirements.md` states it; no `SKILL.md` lives in a suite folder (none does at the plan base), so M5
of `mapProblems` does not apply to them.

## 1. The guard test and the map keys (phase 1)

- [ ] 1.1 Write `plugins/openspec/hooks/test-map-skills.test.mjs` as H-3 states: the header lines,
  `unmappedSkills`, and the AC-2, AC-1 and AC-3 cases (AC-2). Check: `git status --short` lists the new
  file; `grep -nE "mkdtempSync|tmpdir\(" plugins/openspec/hooks/test-map-skills.test.mjs` prints nothing.
- [ ] 1.2 Record the red run before the map edit (AC-1, AC-2, AC-3): `node scripts/test-suite.mjs
  plugins/openspec/hooks/test-map-skills.test.mjs`, saved as
  `openspec/changes/test-map-skill-files/proof/red-before-map.txt` with a first line
  `# before the map edit, at <git rev-parse HEAD>` and a last line `# exit <code>`. This run is
  expected to fail; it is no gate. Check: the AC-2 case passes. The AC-1 case fails and names the 25
  paths of H-1. The AC-3 case fails on its "at least one such key" assertion.
- [ ] 1.3 Edit `scripts/test-map.json` as H-2 states: the 25 exact keys (8 with their readers, 17 with
  the new test file) and the new test file added to the `scripts/test-map.json` and
  `scripts/test-suite.mjs` lists (AC-1). Before editing, rerun the reader grep of H-2 (`grep -ln
  "SKILL.md"` and each skill's name over the `*.mjs` files of the four suite folders) and save it as
  `openspec/changes/test-map-skill-files/proof/readers.txt`. A reader it finds beyond H-2's table is
  listed too and reported to the conductor. Check: `python3 -c` over the map prints 0 tracked
  `SKILL.md` paths without an exact key and 0 empty lists; `git diff -- scripts/test-map.json` shows
  only added keys and the two added list items.
- [ ] 1.4 The green run (AC-1, AC-2, AC-3): `node scripts/test-suite.mjs
  plugins/openspec/hooks/test-map-skills.test.mjs plugins/openspec/hooks/test-suite.test.mjs
  plugins/openspec/hooks/git-seam.test.mjs`, saved as `proof/green-after-map.txt` (same first and last
  lines). Check: it ends `# exit 0` with no failing test.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green
  (AC-1, AC-2, AC-3); output saved as `proof/gate-phase-1.txt`; its `tier: direct`, `selected` and
  `suite:` lines are their own `pass` row in `evidence.md` (the selection is the new test file and the
  four `scanners` of H-4).

## 2. The real-run proof and the evidence gate (phase 2)

- [ ] 2.1 Conductor: after the commit that holds the test file and the map, prove AC-3 on a branch that
  edits only a skill no test reads. Clone the worktree into the scratchpad (`git clone --quiet --branch
  test-map-skill-files <worktree> <scratchpad>/clone`), run `git update-ref refs/remotes/origin/main
  HEAD` in the clone, append one line to `plugins/stack/skills/vitest/SKILL.md` there, then run `node
  scripts/test-suite.mjs --own-files` and `node scripts/test-suite.mjs --own-files --direct` in the clone.
  Save both outputs with their commands and exit codes as `openspec/changes/test-map-skill-files/proof/ac-3-one-skill.txt`,
  then remove the clone. Check: each run prints exactly one `selected
  plugins/openspec/hooks/test-map-skills.test.mjs by plugins/stack/skills/vitest/SKILL.md` line, no
  `selected the whole suite` line, and exits 0.
- [ ] 2.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1,
  AC-2, AC-3); output saved as `proof/gate-evidence.txt`; its `selected` and `suite:` lines are their
  own `pass` row in `evidence.md`, and the row is made again after every base merge that stales the
  evidence.

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (no fetch was made for this plan). A
  merge that adds, moves or newly reads a `SKILL.md` redoes 1.3 to 1.5 on the merged head, and
  `proposal.md` and this file are edited in the same commit when a count or path changes.
- The pr-verifier writes `evidence.md`. AC-1 comes from `proof/green-after-map.txt` and the gates, AC-2
  from the AC-2 case in both runs, AC-3 from `proof/ac-3-one-skill.txt` and the AC-3 case. Each gate
  is its own `pass` row with its `selected` and `suite:` lines.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
