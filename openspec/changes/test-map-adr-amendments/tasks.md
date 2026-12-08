<!-- devkit-stage tasks result=passed attempt=1 commit=1327c7ab9366248f76aad9f8e09542927eb6cb88 -->
# Tasks

Change: `test-map-adr-amendments` · Date: 2026-12-07 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`, `proposal.md`, `release.md`). Script: `devkit-lite` (no `design.md`: the how is
below, H-1 to H-6). Plan base: `1327c7ab` on `main` `9d6ed0cc` (train 88).

Work only in `/Users/kauesantos/Documents/devkit/.claude/worktrees/test-map-adr-amendments`, on branch
`test-map-adr-amendments`. The edited files outside `openspec/changes/test-map-adr-amendments/` are
`scripts/test-map.json` and `plugins/openspec/hooks/test-suite.test.mjs`. No code of
`scripts/test-suite.mjs` changes (`selectTests`, `sharedUses`, `readTestMap` and `mapProblems` are
read, not edited). No file under `docs/adr/` is edited. No test file is added or moved, so the map gets
only the key of 1.2. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR:
`release.md` carries the release (`packs: []`). No whole-suite run.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.9 |
| AC-2 | 1.1, 1.2, 1.9 |
| AC-3 | 1.1, 1.2 |
| AC-4 | 1.3, 1.9 |

## The how

- H-1 The gap. Rule S6 of `selectTests` (`scripts/test-suite.mjs:198`) takes a `.md` path outside
  `plugins/` that no `files` key covers (S4 comes first, `:190`) and selects nothing. No key covers
  `docs/adr/0017-a-change-state-is-derived-in-one-place.md` today, while
  `plugins/openspec/hooks/roadmap-board.test.mjs:1094` (T-21, `ADR 0017's header is amended by the
  coordination-panels record ...`) reads that file's header by its name (`:1095`).
  `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs:355` reads it too, but that file is in
  `slow`, and the `test-map-hub-links AC-1 AC-2 AC-3 AC-4` case of `test-suite.test.mjs` (`:1434`,
  through `slowDocumentLinks`, `:1401`) refuses a slow test under a document key other than
  `openspec/roadmap.md` and `openspec/config.yaml`: it stays unlisted, and the train's whole suite runs
  it. The other suite files that name `0017` use it as a scratch file name or a citation string
  (`delivery-row.test.mjs`, `delivery-row-release.test.mjs`, `guard.test.mjs:2585`), not as a read of
  the repository's ADR.
- H-2 The key. In `scripts/test-map.json`, `files` gets, between
  `docs/adr/0010-openspec-as-the-harness.md` and
  `docs/adr/0021-a-roadmap-run-opens-every-change-at-its-start.md` (the keys are sorted), the key
  `"docs/adr/0017-a-change-state-is-derived-in-one-place.md"` with the one-item list
  `["plugins/openspec/hooks/roadmap-board.test.mjs"]`, written one test per line as every list of the
  file. `direct` is not edited: the path has no `direct` entry, so under `--direct` rule S4 takes the
  key's `files` list (`scripts/test-suite.mjs:192`), and the `direct` entries M8 checks name only exact
  keys of scripts. `roadmap-board.test.mjs` is not in `slow`.
- H-3 The case. In `plugins/openspec/hooks/test-suite.test.mjs`, a new section right after the case
  `test-map-named-roadmaps AC-3 roadmap-named.test.mjs sits in the tier its measure alone gives` (ends at
  `:2571`) and before the `// ---- fast-suite: where the gates run (D-16) ----` section, so it follows
  the `realSelection` helper (`:2514`). Its header comment names the invariant (an edit of ADR 0017
  selects the fast test that reads its `Amended by` lines, in both tiers; without the key it selects
  none), the layer (the data of `scripts/test-map.json`, read through the pure `selectTests` and
  `sharedUses` of `scripts/test-suite.mjs`) and the suite (test-suite). Two constants:
  `ADR_0017 = 'docs/adr/0017-a-change-state-is-derived-in-one-place.md'` and `ROADMAP_BOARD`, the path
  `plugins/openspec/hooks/roadmap-board.test.mjs` built from `HOOKS`, `'/roadmap-board'` and `TEST_EXT`
  as the file builds its other test paths. One case, named
  `test-map-adr-amendments AC-1 AC-2 AC-3 an edit of ADR 0017 selects roadmap-board.test.mjs in the full and the direct tier, and none without its key`,
  which in this order:
  1. reads the map with `suiteScript.readTestMap(REPO_ROOT)` (no `error`) and `suiteFiles(REPO_ROOT)`;
  2. for `tier` of `'full'` and `'direct'`, asserts `realSelection(map, listed, [ADR_0017], tier)`
     deep-equals `{ kind: 'files', files: [{ file: ROADMAP_BOARD, by: [ADR_0017] }] }`, the message
     naming the tier (AC-2, both variants);
  3. asserts `map.files[ADR_0017]` deep-equals `[ROADMAP_BOARD]` and `map.slow` does not include
     `ROADMAP_BOARD` (AC-1);
  4. asserts the source of `roadmap-board.test.mjs` (read with `readFileSync(join(REPO_ROOT, ROADMAP_BOARD), 'utf8')`)
     includes `'0017-a-change-state-is-derived-in-one-place.md'`, so the key names a test that reads
     the file;
  5. builds `without`, the same map with `files` minus the key `ADR_0017` (a copy, the read map is not
     mutated), and for `tier` of `'full'` and `'direct'` asserts
     `realSelection(without, listed, [ADR_0017], tier)` deep-equals `{ kind: 'none', count: 1 }`
     (AC-3, both tiers).
  The case passes `base` to nothing: `realSelection` leaves it `null`, and the ADR exists on disk, so the
  deleted-path rule of ADR 0050 does not apply.
- H-4 Red first. Before 1.2, step 2 of the case fails on the full tier: the repository's map has no key,
  so the selection is `{ kind: 'none', count: 1 }` (rule S6). That failing run is task 1.1's own check,
  not a gate. Steps 3 to 5 are not reached in that run; step 5 alone would pass on either map, which is
  why AC-3's "fails without the key" is proven by the red run of 1.1 as well as by step 5.
- H-5 The tests that pin the map, searched by path, by `files`, `slow`, `direct`, document key and key
  count (`grep` of `test-map`, `map.files`, `Object.keys`/`Object.entries` of `files`, `docs/adr` in
  every suite folder; `scripts/check.py` reads no map; no document states a count of map keys). Each
  stays green unedited with the new key:
  - `test-suite.test.mjs:1366` `selective-tests-by-map-2 AC-9 AC-2 T-16`: `mapProblems` of the
    repository's map is empty. The key exists on disk (M1), its test is a suite file (M2, linked: M6),
    the key is not a suite test (it would select itself) and not a `shared` key.
  - `test-suite.test.mjs:1411` and `:1423` (`test-map-hub-links AC-1`, `isDocumentKey` and
    `slowDocumentLinks` on literal maps): read no repository map.
  - `test-suite.test.mjs:1434` `test-map-hub-links AC-1 AC-2 AC-3 AC-4`: the new key is a document key
    (D-1) and lists no slow test, the eight named documents' readers and the hubs' dropped links do not
    involve it, and its list is not empty.
  - `test-suite.test.mjs:1382` `train-head-selection-nits T-2`: reads only the `release-merge.mjs`,
    `train-loop.mjs` and `train-head.mjs` keys.
  - `test-suite.test.mjs:2491` `fast-suite AC-8`: `map.direct` deep-equals `DIRECT_ENTRIES` plus
    `OTHER_DIRECT_ENTRIES`; `direct` is not edited.
  - `test-suite.test.mjs:2525` and `:2551` (`test-map-named-roadmaps AC-1 AC-4` and `AC-3`): read the
    template key and the keys that list `roadmap-named.test.mjs`; the new key lists neither.
  - `test-map-skills.test.mjs` (AC-1 to AC-3): only `SKILL.md` keys under `plugins/`.
  - `git-seam.test.mjs:506` `git-seam-tests M-1`: only production scripts' keys and the seam copy.
  - `guard.test.mjs:2308` (`conductor AC-22`, the `slow` list against `delivery.live`) and `:2336`
    (`split-parts-loose-ends AC-3`, the split fixtures modules' keys): neither reads document keys.
  - `roadmap-named.test.mjs` and `git-fake.test.mjs` write their own scratch maps.
- H-6 Runs. Every suite run (1.1, 1.2, 1.9) waits for the coordinator's slot, runs as a background
  command of the tool, never with a shell `&`, and never while `/var/tmp/devkit-suite/whole-suite.lock`
  exists (CLAUDE.md, the suite's command row). On macOS a run takes `env TMPDIR=/var/tmp/devkit-suite`
  before the command; the `evidence.md` row keeps the command as written here and names the prefix in
  its result column. Each run's output is saved, as printed, under
  `openspec/changes/test-map-adr-amendments/proof/`, headed with `uptime` and the command, with home
  paths redacted. The implementer never commits; every check reads the working tree (`git status
  --short`, `git diff origin/main`). The map key and the case land in the same commit.

### Gate selection

The change's own files outside its folder are `scripts/test-map.json` (S4: its key lists
`test-map-skills.test.mjs` and `test-suite.test.mjs`, no `direct` entry) and
`plugins/openspec/hooks/test-suite.test.mjs` (S1, and S8: the five `scanners`, `git-seam`, `guard`,
`test-suite`, `test-tmp` and `unnumbered-adr-citations`). The `--direct` tier selects the same six files
(neither own file has a `direct` entry), so the change has one product state and one selective gate: the
last phase's gate, `node scripts/test-suite.mjs --own-files`, which is the evidence gate (CLAUDE.md).

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | the key lists `roadmap-board.test.mjs` | H-3 case, step 3 (asserts the exact list) |
| AC-1 | the key lists no slow test | H-3 case, step 3 (`map.slow` does not hold it); existing `test-map-hub-links AC-1 AC-2 AC-3 AC-4` (`slowDocumentLinks`) |
| AC-2 | the full tier selects it | H-3 case, step 2, tier `full` (asserts the whole selection) |
| AC-2 | the `direct` tier selects it | H-3 case, step 2, tier `direct` (asserts the whole selection) |
| AC-3 | the case fails on the map without the key | run 1.1, `proof/red.txt` (the case fails at step 2, the actual selection `{ kind: 'none', count: 1 }` in the output) |
| AC-3 | without the key the own path selects no test, in each tier | H-3 case, step 5 (asserts `none` for `full` and for `direct`, each) |
| AC-4 | `scripts/test-suite.mjs` unchanged | task 1.3 (`git diff origin/main -- scripts/test-suite.mjs` prints nothing) |
| AC-4 | the existing cases pass unedited | task 1.3 (the case file's diff adds lines only); the H-5 cases in gate 1.9 |

## 1. The key and its case

- [x] 1.1 Red: add the H-3 section and case to `plugins/openspec/hooks/test-suite.test.mjs` (no other line of the file changes), then run `node scripts/test-suite.mjs --test-name-pattern=test-map-adr-amendments plugins/openspec/hooks/test-suite.test.mjs` under H-6; the case fails at step 2 on the `full` tier with the actual selection `{ kind: 'none', count: 1 }`, saved as `proof/red.txt` (AC-2, AC-3).
- [x] 1.2 Green: add the H-2 key to `files` of `scripts/test-map.json` (no other line of the file changes), then run `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` under H-6; the whole file passes, the new case and every case of H-5 in it included, saved as `proof/green.txt` (AC-1, AC-2, AC-3).
- [x] 1.3 No behaviour change: `git diff origin/main -- scripts/test-suite.mjs` prints nothing, and `git diff origin/main --numstat -- scripts/test-map.json plugins/openspec/hooks/test-suite.test.mjs` shows 0 deleted lines for each file; output saved as `proof/diff-check.txt` (AC-4).
- [ ] 1.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, run under H-6 (AC-1, AC-2, AC-3, AC-4); output saved as `proof/gate-own-files.txt`; the `--own-files` part is its own `pass` row in `evidence.md` with its `selected` lines (the six files of the gate selection) and its `suite:` line, made again after any later base merge that stales the evidence.

## Workflow follow-up

- Archive the change after the review bench approves it and the train merges it.
