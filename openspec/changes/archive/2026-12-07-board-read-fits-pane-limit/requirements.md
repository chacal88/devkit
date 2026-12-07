<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> board-read-fits-pane-limit (after: panels-board-extras) — found by panels-board-extras' retro (2026-12-06): the roadmap board read that the pane runs took 221 s by hand, 26 s of it CPU, against the panel's 120 s limit, so the live pane cannot draw the board and the counts, the machine on each card and the Open link of panels-board-extras were proven only on the panel's own render of the real board. Measure the read, cut the part that waits rather than computes so it fits inside the limit, and prove it on the live pane.

## Assumptions

<!-- Each confirmed by the owner (delegated through the coordinator). Literal paths, fields, names. -->
- Measured on this clone (4 roadmaps, machine load about 12, the pane's own argv `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR` with `DEVKIT_HOST=app`): 57 s wall, 24 s CPU; the pane's 120 s limit is `READ_LIMIT_MS` in `plugins/panel/hooks/reads.ts`. A spy on `child_process` shows 1414 synchronous child runs: 35 `gh api` (16 s), 14 `gh pr` (12 s), 1134 `git -C` (15 s, mostly CPU), 6 `openspec` (7 s).
- The part that waits is GitHub: the same read-only `gh` calls (`gh api repos/{owner}/{repo}`, `.../rules/branches/main`, `.../branches/main/protection/required_status_checks`, each `.../contents/openspec/trains/<n>.md?ref=<sha>`, `gh pr list --state all`, `gh pr view`) run once per roadmap, four times each, because only `sharedReads` in `plugins/openspec/hooks/roadmap-loop.mjs` shares reads across roadmaps and these sit deeper (in the delivery and train reads `collectRoadmap` makes).
- The cut: in production `ctx.gh` is undefined and each read builds its own runner with `makeGh` (`merge-setup.mjs`), so the memo lives in that runner, open only inside a read-once scope that the `--board` dispatch of `statusCmd` opens: a read-only call (an allowlist of read shapes) already answered with exit status 0 in the same directory with the same arguments is not made again. It lives for one `status --board` process, writes nothing, an injected `gh` (tests, `OFFLINE_GH`) is never wrapped, and no other command opens the scope.
- Plan revision B (approved by the coordinator under the owner's delegation, 2026-12-07): the key above by directory (revision A) was measured on this clone with the pane's argv: the unscoped base 96.4 s, revision A 80.8 s, against the 120 s limit; the saving is small because the same repository-wide reads (`gh api repos/{owner}/{repo}`, `.../rules/branches/main`, `.../required_status_checks`, `.../contents/openspec/trains/<n>.md?ref=<sha>`, `gh pr list --state all`) repeat once per worktree. A read that cannot depend on the checkout (a `gh api repos/{owner}/{repo}...` route, `gh pr list` without `--head`, `gh pr view` or `gh pr checks` with a number) is keyed without the directory; a read that depends on the branch (`gh pr view` or `gh pr checks` with no number, `gh pr list --head`) and any shape not classified stay keyed per directory. The wider key holds only inside one scope, one board run of one clone. AC-1 and AC-4 below were reworded in this revision.
- Shared with siblings, by name: `statusBoard`, `sharedReads` and `boardJsonOf` of `roadmap-loop.mjs` (`board-change-outside-roadmaps`, PR 381, edits `statusBoard`/`boardJsonOf`; `change-state-other-machine` plans `inProgressRows`, `rowStatesOf`, `boardJsonOf`). This change edits only the `--board` dispatch line of `statusCmd` and the import line, plus new helpers in `merge-setup.mjs`; it does not touch `boardJsonOf`, the JSON shape or the panel.
- The `git` and `openspec` reads stay as they are: they compute, the request is about the part that waits.
- Proof here: the same argv run under a 120 s kill, before and after, on this machine; the live pane drawing the board is dogfood once the plugin is released (this session cannot drive the app's pane).

## Acceptance criteria

- AC-1: In one `status --board` run no clone-wide read-only `gh` call (a `gh api repos/{owner}/{repo}...` read, `gh pr list` without `--head`, `gh pr view` or `gh pr checks` of a numbered pull request) is made twice, from any directory, and no other read-only `gh` call is made twice from the same directory (tests count the calls of a fake `gh`, per class, and over a board of several roadmaps).
- AC-2: The board JSON of `status --board` is byte-for-byte the one it printed before, on a fixture of several roadmaps (the cache changes how often `gh` is asked, not what the board says).
- AC-3: A `gh` call that fails or times out is not remembered as an answer to hide a later retry within the run differently from today: the same failure is returned for the same call, and no other read is affected.
- AC-4: The real board of this repository read with the pane's own argv under a 120 s kill ends before the limit, and takes less than the unscoped base measured at the same load: two alternating before/after pairs back to back, the machine load recorded beside each run, with the `gh` call counts of both as the deterministic proof (revised 2026-12-07 on the coordinator's approval under the owner's delegation, no behaviour change: the machine's load comes from work outside this repository, so an absolute time on an idle machine could not be measured; reference readings: base 96.4 s and revision A 80.8 s at load 2-3, the grill's first reading 57 s at load 12).
- AC-5: No command other than `status --board` gets the cache (a test shows `status` and `next` still call `gh` as before).

## Out of scope

- Cutting the `git` and `openspec` reads (CPU), making the reads asynchronous, or raising `READ_LIMIT_MS`.
- Any change to the panel, its text or the board JSON shape.
- Drawing the board on the live pane (dogfood after release).
