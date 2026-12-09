<!-- devkit-stage proposal result=passed attempt=1 commit=9fdf9bfdf529d4589fd06eda6aa8a1e2449a6d71 -->
# Proposal

Change: `compozy-record-triage-close` · Date: 2026-12-08 · Owner: the devkit owner · Script: `devkit-lite`
(no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-3) · PRD / tech spec: n/a ·
Requirements: [requirements.md](requirements.md) attempt 1 · Release note: [release.md](release.md) ·
Plan base: the branch at `9fdf9bfd` on `main` `3784d582` (merge of #494).

## Why

The retro of `grill-answer-closes-requirements-header` (2026-12-08) left one question: should the
`record_triage` node of the kit's `devkit-change` loop pass the new `--close` flag of
`change-loop.mjs record-answer` when the triage answers a question? The grill decided no (requirements,
Assumptions): a node sees one question and one triage verdict, never whether the grill has another, so
`--close` there would pass the requirements stage after the first answered question; the
`change-coordinator` seat already ends the grill itself. Nothing in the kit names that decision today: the
`record_triage` pin compares one exact string, and a later edit that adds `--close` to any of the four
grill record nodes would break the grill on CompozyOS with no test saying why. This change pins the
decision and writes it down.

## What Changes

- `plugins/compozy/kit/scripts/loop-templates.test.mjs`: one new test, red when any `record-answer`
  check of the `devkit-change` loop carries `--close`. It first pins that the loop's grill record nodes
  are exactly `record_triage`, `record_grill`, `record_grill_triaged` and `record_grill_untriaged`, so a
  new grill record node is caught by the same test instead of escaping it.
- The same file: the existing `record_triage` pin (`compozy-driver-gaps AC-6 devkit-change: record_triage
  passes the triage source with --source, ...`) gets a title that names the decision and this change's
  AC id; its exact-string assertion is unchanged, so it still pins the check without `--close`.
- `docs/compozy-kit.md`: one paragraph after "The grill has a triage node.": the loop never passes
  `--close`; a grill turn returns one question and the triage node sees that one question; the
  `change-coordinator` seat sets the stage header of `requirements.md` to `passed` itself when the owner
  answered the last question (`plugins/openspec/agents/change-coordinator.md:24`); `--close` is the
  Claude Code session's call (`requirements-grill`, step 2b).
- Not changed: `plugins/openspec/hooks/change-loop.mjs` (`recordAnswer` and its `--close` stay as they
  are), every loop template under `plugins/compozy/kit/templates/`, every file under `.compozy/` (so
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check` stays green), `scripts/test-map.json` (task
  1.5 checks that it covers the touched files), the canonical specs and every ADR.

## Acceptance criteria

- AC-1 `no-close-in-loop`: a test in `plugins/compozy/kit/scripts/loop-templates.test.mjs` is red if any `record-answer` check of the `devkit-change` loop (`record_triage`, `record_grill`, `record_grill_triaged`, `record_grill_untriaged`) carries `--close`.
- AC-2 `triage-pin-says-why`: the existing `record_triage` pin names the decision in its title and still pins the exact check without `--close`.
- AC-3 `doc-states-decision`: `docs/compozy-kit.md` says the loop never passes `--close` and that the grill's role ends the grill by setting the header.

## Capabilities

### New Capabilities

### Modified Capabilities

None. The behaviour pinned here is already specified in `openspec/specs/compozy-driver/spec.md`: the
requirement "The grill's questions reach the owner in CompozyOS one at a time" says "the requirements
stage SHALL pass only after the owner answered every question passed on to the owner", and the
requirement "A grill answer closes the requirements stage only when asked" says the record step changes
`requirements.md` only when given `--close`. A loop that never passes `--close` is how the kit meets
both; no requirement text changes, so the change sets `skip_specs: true` in its `.openspec.yaml` and
writes no spec delta.

## Impact

- devkit-compozy: one test file of the kit (`loop-templates.test.mjs`): one new test, one retitled test.
  No file the kit installs into a project changes (no template, no agent, no script), so no pack is
  released: `release.md` reads `packs: []`, as the test-only change `train-head-h25-root-skip` did
  (`openspec/changes/archive/2026-12-08-train-head-h25-root-skip/release.md`).
- Docs: `docs/compozy-kit.md`, one paragraph. The only test that reads this page
  (`plugins/openspec/hooks/change-loop-declared-ends.test.mjs`, "the ADR 0024 sentence stays" and "the
  page points at the Note") checks two sentences this change does not touch.
- Test map: `scripts/test-map.json` is not edited. The test file selects itself (rule S1 of
  `scripts/test-suite.mjs`) and, as a test file under `plugins/`, adds the map's `scanners` (rule S8);
  `docs/compozy-kit.md` is a Markdown page outside `plugins/`, which runs no test (rule S6). No file is
  added or moved.
- Decisions cited: ADR 0024 decision 4 ("The owner's gates (the grill, the mock-up approval, the plan
  approval, the retro answers) are CompozyOS human requests; their answers are recorded by scripts"): the
  loop's record nodes stay scripts that record one answer each, and the judgement that the grill is over
  stays with the role that writes `requirements.md`. ADR 0010 decision 3 (every stage leaves a file whose
  fixed header carries its status, its attempt and its commit): the `change-coordinator` writes that
  header itself. ADR 0034 decision 2 (the release note) and ADR 0036 decision 1 (the test map). No new
  ADR. Open decisions inherited: none.
- Exit: `openspec validate compozy-record-triage-close --type change --strict`;
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct` (phase gate);
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files` (evidence gate);
  `python3 scripts/check.py`; `node plugins/compozy/kit/scripts/gen-agents.mjs --check`.
