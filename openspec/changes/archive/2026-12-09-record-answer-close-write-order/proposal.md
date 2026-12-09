<!-- devkit-stage proposal result=passed attempt=1 commit=a000586a83deb1da5ddf494ad0a0e08fabd04d67 -->
# Proposal

Change: `record-answer-close-write-order` · Date: 2026-12-08 · Owner: the devkit owner · Script: `devkit-lite`
(no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-4) · PRD / tech spec: n/a ·
Requirements: [requirements.md](requirements.md) attempt 1 · Spec delta:
[specs/compozy-driver/spec.md](specs/compozy-driver/spec.md) · Release note: [release.md](release.md) ·
Plan base: the branch at `a000586a` on `main` `3784d582` (merge of #494).

## Why

`change-loop.mjs record-answer --gate grill --close` writes the closed `requirements.md` header and only then
calls `updateRunRecord`. When the run record cannot be written (its folder unwritable, its lock held past the
wait), the command fails with the header already `result=passed` and no answer recorded, so the loop moves past
the grill on an answer it never kept. Both reviewers of `grill-answer-closes-requirements-header` raised it as a
nit, and that change's retro (2026-12-08) declared it as this item.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs`, `recordAnswer` only (A1): the header is still written first (A2);
  when `updateRunRecord` throws after the header was rewritten (`closed: true`), the text `requirements.md` held
  before the call is written back and the record's error is rethrown. A header already `passed`
  (`closed: false`) was not written, so nothing is written back. A write-back that fails itself is swallowed in
  its own `catch`, and the record's error, the same object, is the one rethrown.
- `recordAnswer` takes one more option, `write` (default `writeFileSync`), the writer of both `requirements.md`
  writes, so a test can make the write-back fail; the command line never passes it.
- Without a failure nothing changes (A3): the output, `closed: true`/`false`, the other gates and `tasks.md`
  ticks are as today.
- Record-first is rejected (A2): `applyAnswer` appends to `answers.grill`, so a retry after a failing header write
  would record the answer twice.
- Tests: new cases in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, written red first.

## Acceptance criteria

- AC-1: When the run record cannot be written, `record-answer --gate grill --close` exits non-zero, `requirements.md` is byte for byte what it was (header still `result=pending`) and no answer is recorded.
- AC-2: When the run record is written, `--close` still turns the pending header to `passed` and records the answer (the success path).
- AC-3: A test for AC-1 makes the run record folder unwritable and guards itself as root (early return with a `t.diagnostic` line, no `skip`), as `docs/conventions.md` states.

## Capabilities

### New Capabilities

### Modified Capabilities
- `compozy-driver`: the requirement "A grill answer closes the requirements stage only when asked" gains one
  SHALL and one scenario: when the answer cannot be recorded, the step fails and leaves `requirements.md` as it
  was. Today's text makes the step atomic only for a header it refuses ("SHALL make the step fail with nothing
  recorded"); what a failing record write leaves is unspecified, and the header a failed step leaves is what the
  next turn reads, so the guarantee is spec-level behavior, not an implementation detail.

## Impact

- devkit-openspec: `change-loop.mjs`, `recordAnswer` (one `try`/`catch` around `updateRunRecord`, the `write`
  option, its one-line comment). `updateRunRecord`, `applyAnswer`, `closeRequirementsHeader`, `stateFor`,
  `headOf`, `runRecord` and `USAGE` are not edited. No output field, message or usage text changes.
- Tests: `change-loop-compozy-record.test.mjs`, new cases only. `scripts/test-map.json` is not edited: the test
  file exists and is in `slow`, and `change-loop.mjs` already maps to it in `files` and `direct`.
- Docs: none. `docs/openspec-flow.md` (`**Answering a grill.**`) describes the success path and the refusals,
  which do not change.
- Decisions cited: ADR 0024 decision 4 ("their answers are recorded by scripts"): the record step stays the one
  writer of the grill's answer and header. ADR 0010 decision 3 ("Every stage leaves a file whose fixed header
  carries its status ..."): the header the next turn reads after a failed step is the one the step found.
  ADR 0026 (via `docs/conventions.md`: a test under `plugins/` that cannot hold as root returns early with
  `t.diagnostic`, never `skip`). ADR 0034 decision 2 (the release note), ADR 0036 decision 1 and ADR 0037
  decision 5 (the test map and the two gate tiers), ADR 0052 (the plan approval of the short script). No new ADR.
  Open decisions inherited: none.
- Exit: `openspec validate record-answer-close-write-order --type change --strict`;
  `node scripts/test-suite.mjs --own-files --direct`; `node scripts/test-suite.mjs --own-files`;
  `python3 scripts/check.py`.
