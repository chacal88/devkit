<!-- devkit-stage proposal result=passed attempt=1 commit=ca841bd6f77622159f9e1042b4093452ae3bf07f -->
# Proposal

Change: `grill-answer-closes-requirements-header` · Date: 2026-12-08 · Owner: the devkit owner · Script: `devkit-lite`
(no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-5) · PRD / tech spec: n/a ·
Requirements: [requirements.md](requirements.md) attempt 1 · Release note: [release.md](release.md) ·
Plan base: the branch at `ca841bd6` on `main` `39107512` (merge of #459).

## Why

`change-loop.mjs record-answer --gate grill` appends the answer to the run record and nothing else. When a
session settles the grill from the project's files (the retro of `nested-line-main-tests`, 2026-12-07), the
stage header of `requirements.md` stays `result=pending`, so the loop keeps asking for the grill and waits for
the owner until somebody edits line 1 by hand. The session needs one call that records the last answer and
closes the header, and only when it says the grill is over.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs`, `recordAnswer`: a new boolean option `close`. With `--gate grill`
  and `close`, after the view check (`stateFor`) and **before** `updateRunRecord`, the command reads
  `requirements.md` of the change folder and its stage header (`parseStageHeader`, `guard.mjs`), as
  `recordMockup` reads `mockup.md`:
  - `result=pending` → line 1 becomes `<!-- devkit-stage requirements result=passed attempt=<same> commit=<HEAD> -->`,
    `<HEAD>` being `headOf(st.action.root)` (the change worktree's `git rev-parse HEAD`); every other byte of the
    file is kept, a `\r` ending line 1 included.
  - `result=passed` → the file is left as it is; the answer is still recorded.
  - `result=failed`, `result=not-applicable`, a malformed header, no header, a header of another stage, or an
    unreadable file → a refusal (`LoopUsageError`, exit 3, `...: nothing was written or run`); neither
    `requirements.md` nor the run record changes.
  - The run record is then written exactly as without the flag. The output gains `closed: true` (header
    rewritten) or `closed: false` (already passed) only when `--close` is given; without it the output is
    byte-identical to today's.
- `recordAnswer` refuses `close` with `--gate approval` or `retro` as a usage error
  (`record-answer takes --close only with --gate grill`), before any state is read, as it refuses `--source`.
- The command line: `changeOptions` takes a list of boolean flags, `record-answer` passes `['--close']`, and the
  `USAGE` line reads `record-answer --change <id> --gate <grill|approval|retro> --answer <text> [--question <text>] [--source <text>] [--close] --lang <l>`.
- Without `--close` nothing in `requirements.md` changes, whatever `--source` says (closing on a sourced answer
  alone is out of scope, A-1 of the requirements).
- `plugins/core/skills/requirements-grill/SKILL.md`, step 2b: one bullet telling a session whose triage settled
  every question to record the last answer with `--close`, and never to pass it while a question is left for
  the owner.
- `docs/openspec-flow.md`, paragraph "**Answering a grill.**": names `--close` and what it writes.
- Tests: new cases in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, written red first.

Drift resolved here: requirements item 3 cites `recordMockup` at `change-loop.mjs:3396`; at the plan base it
starts at line 3412 (`stateFor` is at 3393). No requirement changes because of it.

## Acceptance criteria

- AC-1: `record-answer --gate grill --close` on a change whose `requirements.md` header is `result=pending` rewrites line 1 to `result=passed`, same `attempt`, `commit=` the worktree's HEAD, leaves every other line of the file byte for byte, and records the answer in the run record; the loop's `next` then no longer asks for the grill. Red when the header stays pending.
- AC-2: without `--close` the header and the file are unchanged, whatever `--source` says.
- AC-3: with `--close` and a header already `passed` the file is unchanged and the answer is recorded; with `failed`, `not-applicable`, malformed or missing header the command refuses and records nothing.
- AC-4: `--close` with `--gate approval` or `retro` is a usage error; the usage line names the flag.
- AC-5: the `requirements-grill` skill and `docs/openspec-flow.md` name `--close` and when a session passes it.

## Capabilities

### New Capabilities

### Modified Capabilities
- `compozy-driver`: one ADDED requirement beside "An answer is recorded only for the question the run asks":
  the grill's record step closes the requirements stage header only when asked with `--close`, from `pending`
  only, keeps a passed one, refuses every other header with nothing recorded, and refuses `--close` with
  another gate.

## Impact

- devkit-openspec: `change-loop.mjs` (`recordAnswer`, one new exported pure helper `closeRequirementsHeader`,
  `changeOptions`, the `record-answer` branch of `runRecord`, `USAGE`). `applyAnswer`, `stateFor`, `headOf`,
  `updateRunRecord` and `parseStageHeader` are only called. The CompozyOS kit's `devkit-change` loop calls
  `record-answer` without `--close` (`plugins/compozy/kit/templates/loops/devkit-change/loop.yaml`, pinned by
  `plugins/compozy/kit/scripts/loop-templates.test.mjs`) and is not edited (out of scope).
- devkit-core: `requirements-grill/SKILL.md`, one bullet in step 2b.
- Docs: `docs/openspec-flow.md`, one paragraph.
- Tests: `change-loop-compozy-record.test.mjs`, new cases only. `scripts/test-map.json` already covers every
  touched file (`change-loop.mjs` in `files` and `direct`; `SKILL.md` and `docs/openspec-flow.md` in `files`;
  the test file selects itself), so the map is not edited.
- Decisions cited: ADR 0024 decision 4 ("The owner's gates (the grill, the mock-up approval, the plan approval,
  the retro answers) are CompozyOS human requests; their answers are recorded by scripts"): `--close` is such a
  script writing the grill's stage file, as `record-mockup` writes `mockup.md`'s header. ADR 0024's rejected
  alternative "A record step that also writes the mock-up's facts into `requirements.md`" was rejected because
  "Choosing which facts the mock-up settled is a judgement": `--close` writes no fact (the body is untouched) and
  the judgement that the grill is over stays the session's, which passes the flag. ADR 0010 decision 3 ("Every stage leaves
  a file whose fixed header carries its status (passed, failed, not applicable), its attempt and the commit it
  was produced at"): the closed header keeps that form, the attempt unchanged and the commit the worktree's
  HEAD, so the checker reads it as it reads a header the session wrote. ADR 0034 decision 2 (the release note) and ADR 0036 decision 1 (the
  test map). No new ADR. Open decisions inherited: none.
- Exit: `openspec validate grill-answer-closes-requirements-header --type change --strict`;
  `node scripts/test-suite.mjs --own-files --direct`; `node scripts/test-suite.mjs --own-files`;
  `python3 scripts/check.py`.
