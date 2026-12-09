<!-- devkit-stage tasks result=passed attempt=1 commit=9fdf9bfdf529d4589fd06eda6aa8a1e2449a6d71 -->
# Tasks

Change: `compozy-record-triage-close` · Date: 2026-12-08 · Owner: the devkit owner · PRD / tech spec: n/a ·
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-3) · Requirements: [requirements.md](requirements.md)
attempt 1 · Proposal: [proposal.md](proposal.md) · Spec delta: none (`skip_specs: true`) ·
Release note: [release.md](release.md) · Plan base: the branch at `9fdf9bfd` on `main` `3784d582`. Two phases: the
work (gate on the direct tier), then the evidence (gate on the full own-files tier).

Work only in this change's worktree, on its branch. Edited: `plugins/compozy/kit/scripts/loop-templates.test.mjs`
(one new test, one retitled test with a comment line), `docs/compozy-kit.md` (one paragraph). Not edited:
`plugins/openspec/hooks/change-loop.mjs`, every file under `plugins/compozy/kit/templates/` (task 1.2 edits
`devkit-change/loop.yaml` only as a scratch and reverts it in the same task), every file under `.compozy/`,
`scripts/test-map.json` (task 1.5 checks it), every other test file, ADR and `openspec/specs/`. No task bumps a
version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034
decision 2).

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a background
command of the tool, never with a shell `&`. Every test command, the red runs included, takes the machine's test
slot, which the coordinator grants; in a conducted roadmap run that is
`node plugins/openspec/hooks/roadmap-loop.mjs test-run --change compozy-record-triage-close --kind gate -- '<command>'`.
Before each run check `pgrep -fa "[s]cripts/test-suite.mjs"`: while another suite runs, start nothing. Every run
uses `env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`) and `--concurrency=3`. Record `/proc/loadavg` next to
each run. Save each run's output under `openspec/changes/compozy-record-triage-close/proof/`, every home path written
`$HOME` and the scratch folder `<scratch>`. End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.6, 2.2 |
| AC-2 | 1.1, 1.2, 1.3, 1.6, 2.2 |
| AC-3 | 1.4, 1.6, 2.2 |

## The how

**H-1 The new test** (`plugins/compozy/kit/scripts/loop-templates.test.mjs`, placed right after the test
`compozy-driver-gaps AC-6 devkit-change: record_triage passes the triage source ...`, in the `devkit-change` part of
the file). Title:
`compozy-record-triage-close AC-1 devkit-change: no record-answer check passes --close; the change-coordinator closes the grill itself`.
A comment above it names the invariant, the layer and the suite (CLAUDE.md working rules): invariant "no node of the
kit's `devkit-change` loop records an answer with `--close`: one grill turn returns one question, a record node sees
only that question, and the `change-coordinator` seat sets the header of `requirements.md` to `passed` itself when
the owner answered the last one (`plugins/openspec/agents/change-coordinator.md:24`)"; layer: the kit's loop
templates; suite: `loop-templates`. Body, with the file's existing helpers only (`change`, `nodeIds`, `block`,
`checksOf`), no new import:
- `records` = the node ids of `change()`, in template order, whose `checksOf(block(...))` has a check containing
  ` change-loop record-answer `;
- `grill` = the ids of `records` whose check carries `--gate grill`;
- `assert.deepEqual(grill, ['record_triage', 'record_grill', 'record_grill_triaged', 'record_grill_untriaged'])`
  (the four AC-1 names; a fifth grill record node makes the test fail until it is named here, so it cannot escape
  the next assertion);
- for every id of `records` (the `--gate approval` and `--gate retro` nodes included) and every one of its checks:
  `assert.doesNotMatch(check, /(^|\s)--close(\s|$)/, id)`.

**H-2 The retitled pin** (same file, the test now titled
`compozy-driver-gaps AC-6 devkit-change: record_triage passes the triage source with --source, and every new runtime value is shellQuoted`).
New title:
`compozy-driver-gaps AC-6 compozy-record-triage-close AC-2 devkit-change: record_triage passes the triage source with --source and never --close (one triage answer does not end the grill), and every new runtime value is shellQuoted`.
One comment line above it names the decision and its source (`openspec/changes/compozy-record-triage-close/requirements.md`,
Assumptions). The body is unchanged: its `assert.deepEqual(checksOf(rec), [...])` keeps the exact check string, which
holds no `--close`. No other file names this title (searched outside `openspec/changes/archive/` with
`grep -rn "record_triage passes the triage source"`: only this test file).

**H-3 The page** (`docs/compozy-kit.md`, a new paragraph right after the one starting "The grill has a triage
node.", before "The default agent of the workspace is `change-coordinator`"). It says, in the page's prose style:
the loop never passes `--close` to `record-answer`, in any of its record nodes; a grill turn returns one question and
the triage node sees that one question and its verdict, not whether the grill has another, so `--close` there would
pass the requirements stage after the first answered question; the grill's role, the `change-coordinator` seat, ends
the grill itself: when the owner answered the last question it sets the stage header of `requirements.md` to
`passed` and returns an empty question; `--close` is the Claude Code session's call (`requirements-grill`, step 2b;
`docs/openspec-flow.md`, "Answering a grill"). Links relative to `docs/`. The two sentences of the page that
`plugins/openspec/hooks/change-loop-declared-ends.test.mjs` reads (the one saying ADR 0024 "lists each limit" and the
one saying "the dated Note of" ADR 0032 "records this limit") are not touched.

## 1. The pin and the page

- [x] 1.1 Write the new test (H-1) and retitle the `record_triage` pin (H-2) in `plugins/compozy/kit/scripts/loop-templates.test.mjs`. Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="compozy-record-triage-close AC-" plugins/compozy/kit/scripts/loop-templates.test.mjs` selects 2 tests and both pass on the unedited loop (the loop already has no `--close`); output saved as `proof/new-tests-green.txt`.
- [x] 1.2 Red proof by scratch edits, then revert. The loop is already without `--close`, so the tests are proven red by editing the template by hand, never by `git checkout --` (CLAUDE.md: destructive Git only with authorization). (a) Append ` --close` before ` --lang` in the `check:` line of `record_triage` in `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml`; run the command of 1.1; it exits non-zero with both tests failing (the AC-1 test on `record_triage`, the AC-2 pin on its exact string); output saved as `proof/red-record-triage.txt`. Remove the ` --close` by hand. (b) The same with the `check:` line of `record_grill`; only the AC-1 test fails, naming `record_grill`; output saved as `proof/red-record-grill.txt`. Remove it by hand. Check: `git diff --quiet -- plugins/compozy/kit/templates/` exits 0 and `git status --short` lists no file under `plugins/compozy/kit/templates/`.
- [x] 1.3 Green again after the revert: the command of 1.1 passes both tests; output saved as `proof/new-tests-green-after-revert.txt`. Check: its summary reads 2 pass, 0 fail.
- [x] 1.4 The page (H-3): the new paragraph in `docs/compozy-kit.md`. Check: `python3 scripts/check.py` passes (language, links), and `grep -n -- "--close" docs/compozy-kit.md` shows the paragraph.
- [x] 1.5 The test map. Check, with no edit, that `scripts/test-map.json` needs none: the own files are `plugins/compozy/kit/scripts/loop-templates.test.mjs` (a test file of the suite: it selects itself) and `docs/compozy-kit.md` (a Markdown page outside `plugins/`: no test); no file is added or moved. Check: the `selected` lines of 1.6 name `plugins/compozy/kit/scripts/loop-templates.test.mjs` and the map's `scanners` (`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, `unnumbered-adr-citations.test.mjs`, under `plugins/openspec/hooks/`), and the run prints no `no entry of scripts/test-map.json covers` reason and no `selected the whole suite` line.
- [x] 1.6 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check` green (AC-1, AC-2, AC-3), with no `selected the whole suite` line; the run's `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, saved as `proof/gate-direct.txt` with the load in `proof/gate-direct.load`.

## 2. Evidence

- [x] 2.1 `openspec validate compozy-record-triage-close --type change --strict` passes on the working tree. Check: exit 0, output saved as `proof/validate.txt`.
- [x] 2.2 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && openspec validate compozy-record-triage-close --type change --strict` green, after the last merge of `origin/main` (AC-1, AC-2, AC-3), with no `selected the whole suite` line. This is the evidence gate; its `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, saved as `proof/gate-own-files.txt` with the load in `proof/gate-own-files.load`, handed to the pr-verifier.

## Workflow follow-up

- No real run of a stage agent: the change adds a test and a paragraph, not what an agent writes, and no plan rule
  reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- `release.md` reads `packs: []`: no version moves and no release is tagged (ADR 0034 decision 2; CONTRIBUTING.md,
  "Bump the `version` of every pack you changed": no file a pack installs changes).
- Archive the change after the review bench approves and the train merges it.
