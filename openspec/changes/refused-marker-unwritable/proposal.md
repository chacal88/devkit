<!-- devkit-stage proposal result=passed attempt=1 commit=6d689fbdd709cbf21afec9e10c1d0a5d012f8c26 -->
# Proposal

Change: `refused-marker-unwritable` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, `decisions.md`, the record `docs/adr/refused-marker-unwritable.md`, cited
`ADR [refused-marker-unwritable]`; ADR 0048; `release.md`). Script: `devkit-lite` (no `design.md`: the
how is in `tasks.md`, H-1 to H-7). Plan base: the branch at `6d689fbd` (`origin/main` at `f02d154b`,
train 85).

## Why

ADR 0048 declared a known limit: when the commit agent refuses a commit and cannot write
`<git common dir>/devkit-refused/<full sha>` (a sandbox that grants only the working tree), the refusal
lives only in its reply, and the loop's next `push` sends the refused commit to the remote. The owner
accepted `ADR [refused-marker-unwritable]` on 2026-12-07: a fallback marker in the working tree the agent
just committed in, read by the loop beside the first.

## What Changes

- The commit agent's refusal command (`## Method` step 3) writes the common directory's marker as today
  and, only when that write fails, the same marker at `<git toplevel>/.claude/devkit-refused/<full sha>`,
  one missing line per line. One command does both and prints the path it wrote. `Outcome: refused` adds
  ` (marker not written: <the error>)` only when both writes failed, as today's suffix; the agent's
  text says what the hold does then: nothing (the refusal lives only in the reply, and the loop's next
  `push` is not held).
- The agent never stages a path under `.claude/devkit-refused/`: step 1 says so (files derived from
  `git status` included), and step 2 refuses a staged one as it refuses a secret.
- `refusedCommits` in `deliver-check.mjs` reads both folders through one private reader,
  `refusalMarkers(dir)`, with the same judgement (reachable from the refs judged, on no remote-tracking
  ref), the same `{ sha, lines }` result, oldest first, a sha in both listed once (the common
  directory's lines win). A folder that cannot be listed throws as today, naming its path. The hold
  (`blocked`, `why: refused-commit`, ahead of every row) is unchanged.
- ADR 0048 gets `- Amended by ADR [refused-marker-unwritable] (refused-marker-unwritable.md)` in its
  header and its first "Negative (known limit)" line reworded (the owner's decision of 2026-12-07,
  `requirements.md`). The flow page's `**Attribution.**` paragraph and `ship-change`'s `## Stops` name
  the fallback marker.

Every file and function this change edits:

- `plugins/openspec/hooks/deliver-check.mjs`: `refusedCommits(root, refs)` (edited: one `git rev-parse`
  call now also asks `--show-toplevel`; it reads two folders); `refusalMarkers(dir)` (new, not exported);
  the comment above `REFUSED_DIR`. Not edited: the `import` and re-export lines, `REFUSED_DIR`'s value,
  `FULL_SHA`, `dirtyPaths`, `changedInTree`, `gitFacts`, `collectState`, `nextStep`, every message.
- `plugins/core/agents/commit-and-pr.md`: `## Method` steps 1, 2 and 3 (the "Confirm after the commit"
  bullet and its command) and the trailer bullet of `## Escalate`. Generated copies by their generators:
  `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`, `.compozy/agents/commit-and-pr/AGENT.md`
  and its digest line in `.compozy/kit-manifest.json`.
- `plugins/openspec/skills/ship-change/SKILL.md` (one `## Stops` bullet); `docs/openspec-flow.md` (one
  sentence of `**Attribution.**`); `docs/adr/0048-push-after-refused-commit.md` (two lines); `docs/adr/0017-a-change-state-is-derived-in-one-place.md` (one `Amended by` header line, added after review round 1 on the owner's word of 2026-12-07, `Sim, edita a 0017`: nothing else of ADR 0017 changes).
- `plugins/openspec/hooks/refused-commit.test.mjs`: new tests T1 to T10 and the edited pins T12 to T15
  of `push-after-refused-commit`; `scripts/test-map.json`: one new document key for ADR 0048 (H-6). No
  test file is added.

Not edited: `guard.mjs` (it already classifies `.claude/` as exempt, so the agent's write there is
never refused), `merge-setup.mjs`, `change-loop.mjs`, `scripts/git-fake.mjs`, `openspec/config.yaml`,
`.gitignore`, the record `docs/adr/refused-marker-unwritable.md`.

Non-goals (from `requirements.md`): an auto-merge already enabled on the pull request; the agent
amending or resetting the commit; deleting stale markers; a marker for any refusal other than missing
trailers; reading the fallback folders of other worktrees of the clone.

## Acceptance criteria

- AC-1: `fallback-marker-read` — With no marker in the git common directory and a marker `<root>/.claude/devkit-refused/<sha>` for a commit reachable from `HEAD` and on no remote, `deliver-check` reads `blocked` with `why: refused-commit` naming the commit and its missing lines, in the change phase and in the archive phase.
- AC-2: `fallback-marker-ignored-when-pushed` — A fallback marker of a commit already on a remote-tracking ref, rewritten away or on another branch holds nothing, as the common dir's marker does; a sha in both folders is listed once.
- AC-3: `agent-leaves-fallback` — The commit agent's refusal command writes the fallback marker when the common-dir write fails, and `Outcome: refused` carries `marker not written` only when both writes fail; the commit agent's text and its pinned test say so.
- AC-4: `fallback-not-dirty` — A fallback marker alone does not make the loop read `commit` for uncommitted files, and the agent's staging never takes it.
- AC-5: `existing-hold-unchanged` — With only the common dir's marker, every judgement of `push-after-refused-commit` is unchanged (its tests stay green), and with no marker the state carries no new key.
- AC-6: `real-run` — `evidence.md` holds a real run of the commit agent that refuses a commit with the common dir's marker folder unwritable (the loop then reads `blocked`) and one with it writable.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: MODIFIED "A commit the commit agent refused holds the delivery checker" and "The
  refusal markers are read with the three downloaded files alone"; ADDED "A refusal marker in the
  working tree holds as the shared one does" (`specs/change-delivery/spec.md`).
- `commit-attribution`: MODIFIED "A refusal after the commit leaves a marker the loop reads"; ADDED
  "The commit agent never stages a refusal marker" (`specs/commit-attribution/spec.md`).

## Impact

- devkit-openspec: the delivery checker reads the fallback folder; `ship-change` names it (`release.md`:
  patch).
- devkit-core: the commit agent writes the fallback and never stages it (`release.md`: patch).
- devkit-compozy: the generated `commit-and-pr` seat carries the agent's new text (`release.md`: patch).
- Repository: `docs/openspec-flow.md`, ADR 0048, `.compozy/`, `scripts/test-map.json`.
- Projects: no new git call per delivery checker run (the `rev-parse` it already makes asks one more
  flag) and one more folder listing; consumer CI downloads the same three files.

Dependencies: none open. `push-after-refused-commit` (archived 2026-12-06) delivered the hold.
Overlap with in-flight changes (read on their local branches, no fetch):
`lite-plan-approval-loose-ends` edits `deliver-check.mjs`'s `guard.mjs` import line, adds
`changeApproval` near `planApprovalReason` and edits `collectState`; this change edits none of those
lines, and T11 of `refused-commit.test.mjs` accepts any `./guard.mjs` import.
`unnumbered-adr-citation-tests` adds a scanner that fails a test file holding only the slug form of an
unnumbered ADR's citation in a document it reads: every test this change writes or edits that reads
`docs/openspec-flow.md` or ADR 0048 holds both forms through `rewriteCitations` (H-5). The change that
lands second merges the base and re-runs its evidence gate.

Exit criteria: the gates of `tasks.md` (phase 1 and 2: `node scripts/test-suite.mjs --own-files
--direct`; phase 3: `node scripts/test-suite.mjs --own-files`; each with `python3 scripts/check.py`, and
the generator checks where the agent changes), the real runs of phase 3 under `proof/`, the `train head`
row (ADR 0046: the change adds an ADR), and `openspec validate refused-marker-unwritable --type change
--strict`. No whole-suite run.

Decisions cited: `ADR [refused-marker-unwritable]` (this change's record); ADR 0048 (the hold, amended);
ADR 0017 decision 1 (the state derived on every read); ADR 0041 decision 1 (the git seam); ADR 0034
decision 3 (the release note; no task numbers the ADR or bumps a version); ADR 0036 and ADR 0037 (the
selective gates and the map); ADR 0046 (the simulated train head). Open decisions inherited: none.

## Workflow follow-up

- Known limit, accepted (`ADR [refused-marker-unwritable]`, Consequences): the fallback is per working
  tree. A loop that judges from another worktree of the clone does not read it; this includes a
  `two-prs` support branch whose agent committed in the support worktree while the loop runs in the
  change's (T4 pins it).
- Known limit, kept from ADR 0048 as reworded: when neither marker can be written the refusal lives only
  in the agent's reply and the next `push` is not held (real run R3 records it).
