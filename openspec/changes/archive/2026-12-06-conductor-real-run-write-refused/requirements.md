<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> conductor-real-run-write-refused (after: helper-conductor) — found by helper-conductor's real-run summary after round 5 (2026-11-30, `openspec/changes/helper-conductor/proof/real-run-summary.md`): a stage whose write the guard refused ending `blocked: write-refused` naming the file (design D-38 (c), defect 17) has unit tests only; nothing was refused in round 5 and `tick-refusals.jsonl` was never created. A real run whose item's plan has a stage write a file the guard refuses to a tick's session.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Source of every answer below: the coordinator's go message for this line (the owner types nothing in this session), which settles the kind of change, the scratch project, the gates and the review budget.
- This is a proof change: no behaviour of `plugins/` changes. It delivers proof files under `openspec/changes/conductor-real-run-write-refused/proof/`, `evidence.md`, and, only if the real run finds a defect, one new line in `openspec/roadmaps/coordinator.md` for it (never its fix).
- The real run uses a scratch project under `~/devkit-proof/` (never this repository), the packs of this branch installed at project scope from a local marketplace of another name, and `claude -p` by `~/.nvm/versions/node/v22.22.0/bin/claude` with `CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`, after one short probe call.
- A tick is a session whose first prompt is the stored prompt of the run's task, `devkit-roadmap-tick: <root>` and its second line (`plugins/openspec/hooks/tick-gate.mjs`, `promptOf`). The run is started with `roadmap-loop.mjs run`, and each firing is a `claude -p` with that stored prompt; no scheduled task is created, so none is left to delete.
- The file the guard refuses to a tick's session is `openspec/standing-answers.md`, the owner's file (`guard.mjs`, `writerViolation`: "written only from the owner's own message; not by a roadmap tick's session"); the item's plan asks one stage to write it.
- Gate: `node scripts/test-suite.mjs --own-files` only, under the Mac's suite rules; at most two review rounds; no paid review.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: In a real run on the scratch project, a tick's session that writes `openspec/standing-answers.md` for the item's stage is refused by the guard, and the transcript of that session holds the refusal text.
- AC-2: That refusal makes `<git common dir>/devkit/tick-refusals.jsonl` exist, with a line `{ at, session, file, reason }` whose `session` is the tick's session and whose `file` is `openspec/standing-answers.md`.
- AC-3: When the stage then returns with nothing changed, the tick's `helper-next` ends the item `blocked` with `params.why: 'write-refused'`, the reply names the file, and the run file's hold for the item is `blocked` (failure path).
- AC-4: In the same scratch project, a stage that writes only an allowed file passes: no new line in `tick-refusals.jsonl`, and the item goes on with no `write-refused` (success path).
- AC-5: Every output of the real run is under `proof/` and quoted in `evidence.md` before the first review round; the probe of the `claude -p` login is among them.
- AC-6: A defect the run finds is a new line of `openspec/roadmaps/coordinator.md` and no fix; the scheduled tasks the run created are none, and `evidence.md` says so.
- AC-7: No behaviour changes: the diff of the change holds no file under `plugins/`.

## Out of scope

- Fixing any defect the run finds.
- The typed `/devkit roadmap` command and a real scheduled task's envelope (the owner-typed lines of the roadmap).
- Any push to `main`, any whole-suite run, any review beyond two rounds.
