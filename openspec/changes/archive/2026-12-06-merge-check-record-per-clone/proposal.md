<!-- devkit-stage proposal result=passed attempt=1 commit=53e29e599fd6d3b80e0043f90126837c8835d166 -->
# Proposal

Change: `merge-check-record-per-clone` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [release.md](release.md); the how is in
[tasks.md](tasks.md), devkit-lite has no design stage). Plan base: the branch at `53e29e59`, cut from
`origin/main` at `0c9f6b57`; `origin/main` has since moved to `a2dc26d0` (train 65:
merge-setup-at-base and the archive of request-file-write-race), which edits `deliver-check.mjs`
(`setupStep`) and `docs/openspec-flow.md` outside every passage this plan names. The session merges
`origin/main` before the first gate run and again before the final verify.

## Why

The `merge-check` record lives at `<git common dir>/devkit/merge-check/<id>.json`
(`mergeCheckFile` in `plugins/openspec/hooks/change-loop.mjs`), so it exists once per clone and per
machine: in helper-conductor's run, a fresh clone of the change's branch (the dispatcher's scratch) was
asked `merge-check` again while the working clone, at the same head, was already at `edit-pr-body`.
A green check of a merge is a fact about the branch, so it has to travel with the branch.

## What Changes

- **A green check is committed with the branch.** On a green result, the `merge-check` command writes
  `openspec/changes/<id>/merge-check.json` (`version` 1, `change`, `merge`, `result` `green`, `at`) and
  commits that file alone (`git add -- <file>`, then `git commit` with that path as its pathspec, message
  `chore(openspec): merge check of <id>`), following the precedent of the open and plan commits of the
  same file. The commit rides on the `push` that follows (`push` is in `CHECK_BEFORE`).
- **The loop reads green only from the committed record.** `next` reads the record from the change
  folder as committed at `HEAD`; it is green when it is whole, of the change, and its `merge` is the merge
  the branch holds. A missing, empty, truncated, foreign or uncommitted record is no record, and the step
  is asked again.
- **Red and cannot-run stay per clone.** The per-clone file keeps the fingerprint of the working tree and
  the count of reds, written for every result as today; a red or a check that cannot run commits
  nothing. The per-clone file is never read as green.
- **A record that cannot be committed is a check that could not run**, with git's message as the cause,
  so the run ends blocked `merge-check-failed` (the existing end) instead of skipping the check.
- **The record's commit stales nothing.** `evidence.md` and the stage headers already let `openspec/`
  through; the change's own review record in `deliver-check.mjs` (`reviewRecord`) gains
  `merge-check.json`, so a verdict that only that record leaves current (not approved, or approved with
  an undisposed finding) stays current too.
- **Documents.** `docs/openspec-flow.md` ("The loop" and the cannot-run Troubleshooting row),
  `plugins/openspec/README.md` (the `change-loop.mjs` row) say where each result
  lives. ADR 0017 is not edited: the committed green record is an addition to the per-clone record it
  describes, not a move.
- **Release note**: a patch of `devkit-openspec` ([release.md](release.md)).

Non-goals (requirements.md, Out of scope): the other per-clone records under `<git common dir>/devkit/`
(write-back, refusal markers, run files); the count of reds across clones; protecting the folder record
from a hand edit (the per-clone file had no such protection either); any change to `decide`'s
merge-check branch, to `CHECK_BEFORE` or to the `merge-defect` hand-off.

## Acceptance criteria

- AC-1: `green-travels-with-the-branch`: after a green check the change folder holds `merge-check.json` with the merge sha and the result `green`, committed on the change branch, and the commit holds no other file.
- AC-2: `second-clone-not-asked`: a second clone of the pushed branch, at the same head, does not get the `merge-check` step from `next`; at a head holding a new merge of the base it does.
- AC-3: `damaged-record-asks-again`: a missing, empty, truncated or foreign record in the folder reads as no record and the step is asked again.
- AC-4: `record-commit-stales-nothing`: after the record's commit, `evidence.md` and the review verdicts recorded before it are not stale.
- AC-5: `no-green-from-the-old-file`: a per-clone file saying green, with no record in the folder, does not skip the step.
- AC-6: `red-and-cannot-run-as-before`: a red check and a check that cannot run behave as today (count of reds, `merge-defect`, `merge-check-failed`) and commit nothing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-coordination`: the requirement "A green check lets the delivery go on once per merge" says
  where a green check is recorded (the change folder, committed alone), that only that committed record
  reads as green, that red and cannot-run commit nothing, that a record that cannot be committed is a
  check that could not run, and that the record's commit stales no evidence or verdict.

## Impact

- **`devkit-openspec`**: `plugins/openspec/hooks/change-loop.mjs` (the merge-check record section:
  `readMergeCheck` split into a validator and its file read, a folder-record path, a record reader and a
  commit helper; `mergeCheck`; the `const mergeCheck =` statement of `nextAction`) and
  `plugins/openspec/hooks/deliver-check.mjs` (`reviewRecord`, one more path). No message key, reason
  code, step name or JSON field of `next` changes; `merge-check`'s JSON answer keeps its fields.
- **A new commit on the change branch** after each green check; in a consumer project its pre-commit
  hooks run on it, as on the open and plan commits.
- **Tests**: `plugins/openspec/hooks/change-loop-post-merge.test.mjs` only. `scripts/test-map.json` maps
  both edited modules (`files` and `direct`) and lists the test file; no file is added or moved, so the map
  is not edited.
- **Docs**: `docs/openspec-flow.md`, `plugins/openspec/README.md`. ADR 0017 is not
  edited.
- **Siblings**: implementer-hand-off-end and lite-plan-approval edit `change-loop.mjs` too; this change
  edits only the functions named in [tasks.md](tasks.md) and merges `origin/main` before the final verify.
- **Dependencies**: helper-conductor (archived), the roadmap line's `after:`; post-merge-validate
  (archived), which made the command and its record.

## Exit criteria

Phase 1 gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`. Evidence
gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`. Also
`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs`
(the commit and the partial-commit refusal on real git) and
`openspec validate merge-check-record-per-clone --type change --strict`, each with its own row in
`evidence.md` before the first review round. No whole-suite run: the train runs it at the merge.

## Decisions cited

ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), decision 1 and its
post-merge-validate note: the record is a fact, not stored state, and a damaged one never reads green;
the note also records the owner's 2026-11-23 choice of the git common directory, which stays true: the
per-clone record stays and this change adds a committed green record in the change folder (see "Addition, not a move" in tasks.md). ADR 0048, Context: the per-clone fact
record beside the change's files. ADR 0041, decision 1: every git call goes through the seam
(`execGit`). ADR 0025 and ADR 0038 (what stales the evidence and the reviews), ADR 0034 (the release
note), ADR 0036 and ADR 0037 decision 5 (the selective gates). No new ADR. Open decisions inherited:
none (the repository keeps no open-decisions log; requirements.md has no open question).
