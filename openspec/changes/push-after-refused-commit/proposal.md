<!-- devkit-stage proposal result=passed attempt=4 commit=ed398aab8aa2d3eeb215b3f39bf63d8568b9653e -->
# Proposal

Change: `push-after-refused-commit` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, `decisions.md`, the record `docs/adr/push-after-refused-commit.md`, cited
`ADR [push-after-refused-commit]`; `release.md`). Script: `devkit` (reason `contract`). Plan base: the
branch at `ed398aab` (`main` at `4cdd24e1`, train 53).

## Why

`devkit-core:commit-and-pr` answers `refused` when git reads no trailer line after its own commit
(change `commit-trailer-block`), but that answer lives only in its reply: the loop's `next` decides from
git and the change's files, so its next step is `push` and the refused commit reaches the remote. This is
the gap `commit-trailer-block` accepted on 2026-12-05.

## What Changes

- The commit agent, when its confirmation after a commit misses a trailer line, writes the marker
  `<git common dir>/devkit-refused/<full sha>`, one missing line per line, with one fixed shell command,
  then stops as before: no push, no amend, `Outcome: refused`.
- The delivery checker reads the markers on every run. While one names a commit that is reachable from
  the checkout's `HEAD` (or, in a `two-prs` change, from the support branch) and from no remote-tracking
  ref, its next step is `blocked`, with `why` `refused-commit`, ahead of every other row, in the change
  phase and in the archive phase. A marker of a commit already pushed, rewritten away or on another
  branch holds nothing.
- The loop ends the run blocked with a reason of its own, `refused-commit`, ahead of every action of its
  build part; its reply is one plain line in `en` or `pt-BR` naming the commit, with no command.
- The loop never amends, resets, pushes the commit or deletes the marker; the owner lifts the hold.

Every file and function this change edits:

- `plugins/openspec/hooks/deliver-check.mjs`: adds the exported constant `REFUSED_DIR` and the exported
  function `refusedCommits(root, refs)`; edits `collectState` (one `refused` field in its `common`
  object, present only when non-empty) and `nextStep` (one new first row). Its `import` lines are not
  edited. `archiveNext`, `prItem`, `supportState`, the rows `push`, `commit`, `open-archive-pr`,
  `rejoin-archive` and `push-support`, and the header comments are not edited.
- `plugins/openspec/hooks/change-loop.mjs`, edited narrowly since `coordination-cleanup` also edits it
  (no code moved): the `MESSAGES.en` and `MESSAGES['pt-BR']` tables gain the key
  `blocked-why.refused-commit`; `decide`'s inner `buildPart` gains one guard after its first line. Not
  edited: `ROWS` (the `handOff` table), `BLOCKED_STEP` (the `blocked` → `pr-problem` mapping stays),
  `OWNER_STEP`, `CHECK_BEFORE`, `BRIEFS`, the `import` lines, `claimOnOrigin`, `placeChange`.
- `plugins/core/agents/commit-and-pr.md`: `## Method` step 3 (the "Confirm after the commit" bullet) and
  `## Escalate` (its trailer bullet).
- Generated and installed copies: `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` (by
  `node plugins/compozy/kit/scripts/gen-agents.mjs`), `.compozy/agents/commit-and-pr/AGENT.md` (byte-equal
  copy) and its one digest line in `.compozy/kit-manifest.json`.
- `plugins/openspec/skills/ship-change/SKILL.md`: one bullet in `## Stops`.
- `docs/openspec-flow.md`: one sentence at the end of the `**Attribution.**` paragraph.
- `docs/adr/0017-a-change-state-is-derived-in-one-place.md`: one `- Amended by` header line.
- Tests: the new `plugins/openspec/hooks/refused-commit.test.mjs`; new tests in
  `plugins/openspec/hooks/change-loop-next.test.mjs`; one case in the table of "change-state AC-3 state:
  each blocked reason decide gives ..." in `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`.
- `plugins/openspec/hooks/roadmap-board.test.mjs` (found while fixing the train head failure, red on the
  branch since the ADR 0017 line was added): the test "T-21 ADR
  0017's header is amended by the coordination-panels record ..." no longer requires the 0042 and 0044
  `- Amended by` lines to be the header's last two; it requires the 0042 line after at least two earlier
  ones, the 0044 line right after it, and every line below them numbered above 0044 or still in its slug
  form, as this change's line is.
- `scripts/test-map.json`: the new test file under five keys (`design.md` D-9).
- `plugins/openspec/hooks/test-suite.test.mjs`: `'refused-commit'` added to two pin tables of the map,
  `KEPT_HUB_READERS['plugins/openspec/hooks/deliver-check.mjs']` (test "test-map-hub-links AC-4 ...") and
  `DIRECT_ENTRIES['deliver-check.mjs']` (test "fast-suite AC-8 the repository's map gives each hook script
  its direct entry"), which pin the two `deliver-check.mjs` lists D-9 edits (`design.md` D-9, D-10).

Not edited: `plugins/openspec/hooks/conduct-check.mjs` (the delivery row code, `deliveryRow` and its
overrides), `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/merge-setup.mjs`,
`scripts/git-fake.mjs`, `plugins/openspec/skills/devkit/SKILL.md`, `openspec/config.yaml`.

Non-goals (from `requirements.md`): detecting a refusal the agent did not record; any other reason the
agent answers `refused`; the train's departure; rewriting, amending or resetting a commit.

## Acceptance criteria

- AC-1: `refusal-leaves-a-marker`: when its confirmation after a commit misses a trailer, the commit agent writes `<git common dir>/devkit-refused/<full sha>` with each missing line, and neither pushes nor amends.
- AC-2: `change-held-before-any-step`: while such a commit is unpushed and reachable from the change branch's HEAD, the loop's next step is `blocked`, before any other step, `verify` and `review` included.
- AC-3: `archive-held`: the same holds in the archive phase for a refused commit of the archive branch.
- AC-4: `push-support-held`: in a `two-prs` project the same holds for a refused commit of the support branch before `push-support`.
- AC-5: `stale-marker-ignored`: a marker whose commit is already on a remote, was rewritten away or belongs to another branch holds nothing, with a test for each of the three.
- AC-6: `message-says-what-and-which`: the blocked reply says in one plain line, in `pt-BR` and `en`, what happened and which commit, with no recipe of commands.
- AC-7: `accepted-commit-as-today`: a commit the agent accepted, with no marker, gets the same steps as before.
- AC-8: `three-files-alone`: `deliver-check.mjs` imports no file outside `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` that it did not import before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: ADDED "A commit the commit agent refused holds the delivery checker", "A stale
  refusal marker holds nothing" and "The refusal markers are read with the three downloaded files
  alone" (`specs/change-delivery/spec.md`).
- `change-coordination`: ADDED "A refused commit ends the run blocked with its own reason" and "A
  refused commit is held before any action of the build part" (`specs/change-coordination/spec.md`).
- `commit-attribution`: ADDED "A refusal after the commit leaves a marker the loop reads"
  (`specs/commit-attribution/spec.md`).

## Impact

- devkit-openspec: the delivery checker and the loop hold on a refused commit; `ship-change` names the
  stop (`release.md`: patch).
- devkit-core: the commit agent writes the marker (`release.md`: patch).
- devkit-compozy: the generated `commit-and-pr` seat carries the agent's new text (`release.md`: patch).
- Repository: `docs/openspec-flow.md`, ADR 0017's header, `.compozy/`, `scripts/test-map.json`.
- Projects: one folder `devkit-refused/` in the git common directory, written only on a refusal; every
  delivery checker run lists it (one `git rev-parse`, plus up to four git reads only when a full-sha marker
  is there).
  Consumer CI downloads no new file and finds no marker in its fresh checkout.

Dependencies: none open. `commit-trailer-block` (archived 2026-12-05) delivered the refusal this change
records. The in-flight `coordination-cleanup` moves `deliveryRow` out of `conduct-check.mjs` and edits
`change-loop.mjs`'s imports, comments of `deliver-check.mjs`, `scripts/test-map.json` and tests of
`change-loop-remote-state-locate.test.mjs`; this change edits none of those lines, reads only the
`delivered.next` field of the delivery row (`design.md` D-6), and the change that lands second merges
the base (`requirements.md`).

Exit criteria: the gates of `tasks.md` (`node scripts/test-suite.mjs --own-files --direct` and
`python3 scripts/check.py` at phases 1 and 2; `node scripts/test-suite.mjs --own-files`,
`python3 scripts/check.py`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
`python3 scripts/gen-catalog.py --check` and `claude plugin validate .` at phase 3), the real runs of
phase 3 under `proof/`, the `train head` row (ADR 0046: the change adds an ADR), and
`openspec validate push-after-refused-commit --type change --strict`. No whole-suite run.

Decisions cited: ADR [push-after-refused-commit] (this change's record); ADR 0017 (the state derived on
every read; amended by it); ADR 0010 decision 3 (the loop's ends, each with its reason); ADR 0041 (the
git seam and the fake git); ADR 0034 (the release note; no task bumps a version or numbers the ADR);
ADR 0036 and ADR 0037 (the selective gates and the map); ADR 0046 (the simulated train head); ADR 0016
(`evidence.md` is the verifier's). Open decisions inherited: none.

## Workflow follow-up

- Known limit, accepted (ADR [push-after-refused-commit], Consequences): when the commit agent refuses
  and cannot write the marker (the common directory not writable, the command failing), the refusal
  exists only in its reply, as before this change. That happens at the hand-off to
  `devkit-core:commit-and-pr` of a step whose call writes a commit message (`commit`, `open-pr`,
  `push`, `open-archive-pr`, `open-prs`), in its Method step 3; the next `next` then reads no marker and
  hands `push` (or `open-archive-pr`), which pushes the refused commit. The agent's reply says the
  marker was not written (`design.md` D-7); phase 3's real run R6 records this path.
- Known limit, accepted (ADR [push-after-refused-commit], Consequences): the hold stops only what the
  loop hands. An auto-merge already enabled on the change's pull request stays on (the hold is ahead of
  `disable-auto-merge`), so GitHub can still merge the head the pull request already has, without the
  refused commit.
- Both known limits become roadmap lines at the retro.
- Scope of AC-2: "before any other step" means every step of the delivery checker (`nextStep`) and every
  action of the loop's build part, from the implementation to the archive, where every commit-agent
  hand-off and every push of the loop is. The plan part and `accept-decisions` come before the build
  part, hand no work to the commit agent and push nothing; they are not held (`design.md` D-6).
- `coordination-cleanup` lands in either order; the second to land merges `main` and re-runs its
  evidence gate.
