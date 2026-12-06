<!-- devkit-stage proposal result=passed attempt=1 commit=6cd37bc13df4bfd97467943437a428b648d71056 -->
# Proposal

Change: `conductor-real-run-write-refused` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), [release.md](release.md); the how is in
[tasks.md](tasks.md), devkit-lite has no design stage). Plan base: the branch at `6cd37bc1`, opened on
`origin/main` at `5cd90fd8` (train 66); no fetch was made for this plan.

## Why

helper-conductor's design D-38 (c) made a stage whose write the guard refused end `blocked`
`write-refused`, naming the file, instead of the silent `no-progress` of its defect 17: the guard
(`plugins/openspec/hooks/guard.mjs`, `recordRefusal`) appends `{ at, session, file, reason }` to
`<git common dir>/devkit/tick-refusals.jsonl` for a tick's session, and `helper-next`
(`plugins/openspec/hooks/roadmap-loop.mjs`, `refusedEnd` inside `helperNext`) turns a `no-progress` end
into `write-refused` when that file holds a line of the tick's session at or after the claim's `at`.
Only unit tests cover it: the real run of round 5 refused nothing and never created the file
(`openspec/changes/archive/2026-11-30-helper-conductor/proof/real-run-summary.md`, row "Defect 17";
the roadmap line still cites the path before the archive). This change runs it for real, on both
paths, so the next conducted runs can rely on it or get a defect line for it.

## What Changes

- **A real run on a scratch project**, never this repository: `~/devkit-proof/wrefused-scratch` with a
  local bare origin `~/devkit-proof/wrefused-origin.git`, the packs of this branch installed at
  project scope from a local marketplace `devkit-wrefused` (`~/devkit-proof/wrefused-market`,
  symlinks to this worktree's `plugins/core` and `plugins/openspec`), the run started with
  `roadmap-loop.mjs run` and recorded as installed with no scheduled task created, each tick a
  `claude -p` (`~/.nvm/versions/node/v22.22.0/bin/claude`, `CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`)
  whose prompt is the stored prompt of `tick-gate.mjs` `promptOf`, after one short login probe.
- **The failure path**: the item `wr-refused`, whose seeded plan has its one implement phase write
  `openspec/standing-answers.md` (the owner's file, refused to a tick's session by `writerViolation`);
  the refusal in the transcript, the line in `tick-refusals.jsonl`, and the `blocked` `write-refused`
  end in `helper-next`, the reply and the run file's hold.
- **The success path**: the item `wr-allowed`, in the same scratch, whose phase writes only
  `notes/allowed.md`: it passes, no new refusal line, no `write-refused`.
- **Proof** under `openspec/changes/conductor-real-run-write-refused/proof/` and `evidence.md` (written
  by `devkit-core:pr-verifier`) quoting every output before the first review round.
- **Only if the run finds a defect**: one new line in `openspec/roadmaps/coordinator.md` naming it,
  never its fix.
- **Release note**: `packs: []` ([release.md](release.md)); no pack changes.

Non-goals (requirements.md, Out of scope): fixing any defect the run finds; the typed `/devkit roadmap`
command and a real scheduled task's envelope; any push to `main`, any whole-suite run, any review
beyond two rounds. The sibling proof setup under `~/devkit-proof/preopen-*` is read for its form only,
never reused or edited.

## Acceptance criteria

- AC-1: In a real run on the scratch project, a tick's session that writes `openspec/standing-answers.md` for the item's stage is refused by the guard, and the transcript of that session holds the refusal text.
- AC-2: That refusal makes `<git common dir>/devkit/tick-refusals.jsonl` exist, with a line `{ at, session, file, reason }` whose `session` is the tick's session and whose `file` is `openspec/standing-answers.md`.
- AC-3: When the stage then returns with nothing changed, the tick's `helper-next` ends the item `blocked` with `params.why: 'write-refused'`, the reply names the file, and the run file's hold for the item is `blocked` (failure path).
- AC-4: In the same scratch project, a stage that writes only an allowed file passes: no new line in `tick-refusals.jsonl`, and the item goes on with no `write-refused` (success path).
- AC-5: Every output of the real run is under `proof/` and quoted in `evidence.md` before the first review round; the probe of the `claude -p` login is among them.
- AC-6: A defect the run finds is a new line of `openspec/roadmaps/coordinator.md` and no fix; the scheduled tasks the run created are none, and `evidence.md` says so.
- AC-7: No behaviour changes: the diff of the change holds no file under `plugins/`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is a proof change: no behaviour changes, so no spec delta is written and `.openspec.yaml`
sets `skip_specs: true`. The behaviour proven is already specified in
`openspec/specs/roadmap-conductor/spec.md` ("The standing answers are the owner's file", "The next tick
goes on from the files") and decided in helper-conductor's design D-38 (c).

## Impact

- **Packs** (`devkit-core`, `devkit-openspec`, the others): none; the diff holds no file under
  `plugins/` (AC-7).
- **Repository files**: `openspec/changes/conductor-real-run-write-refused/` only (`proof/`,
  `evidence.md`, the plan files), plus at most one line of `openspec/roadmaps/coordinator.md` (AC-6).
- **Tests and the map**: no script or test is added or moved, so `scripts/test-map.json` is not edited;
  the evidence gate's `--own-files` run is expected to select no test file.
- **Outside the repository**: `~/devkit-proof/wrefused-origin.git`, `~/devkit-proof/wrefused-scratch`,
  `~/devkit-proof/wrefused-market`, `~/devkit-proof/wrefused-log`; removed after the archive. No
  GitHub repository, no scheduled task.
- **Cost**: the probe and two ticks of `claude -p` on the `~/.claude-ultra` login, each tick driving
  at most one implement stage; the run is stopped after the success path's stage passes.
- **Dependencies**: helper-conductor (archived, `openspec/changes/archive/2026-11-30-helper-conductor/`),
  the line's `after:`, which delivered D-38 (c).

## Exit criteria

`node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exits 0 (the evidence gate;
the selective part reads `pass: selected no test file (<n> own files)` when it selects nothing), run on
the Mac with `env TMPDIR=/var/tmp/devkit-suite` and `--concurrency=3`, with its own row in
`evidence.md`; `openspec validate conductor-real-run-write-refused --type change --strict` exits 0;
`git diff origin/main --stat -- plugins/` prints nothing. Every proof file is committed before the
first review round. No whole-suite run.

## Decisions cited

ADR 0044 (`docs/adr/0044-helper-conductor.md`): a roadmap run conducted by one scheduled task, each
tick driving one change from its own session; helper-conductor's design D-38 (c) (the refusal record
and `write-refused` end), D-8, D-11 and D-17 (the standing answers are the owner's file), D-22 (the
`precheck` reuse of a branch that holds the change's folder). ADR 0034 (the release note), ADR 0036
and ADR 0037 decision 5 (the selective gate). No new ADR. Open decisions inherited: none (the
repository keeps no open-decisions log; requirements.md has no open question).
