<!-- devkit-stage requirements result=passed attempt=1 commit=80779a4de90f4be0a3101263829f0c85e711ed4d -->
# Requirements

## Request

> citation-scan-oversized-file (after: train-citation-scan-added-lines) — left open by train-citation-scan-added-lines (2026-12-12): `citationsOf` in `plugins/openspec/hooks/deliver-check.mjs` skips without a word a head file that `git show` cannot read (over the 64 MiB buffer), so an added citation in it is never checked; make that read block with an error, with a test.

Classification: domain=process type=bug flags=[] (confirmed)

## Assumptions

- Scope widened on 2026-12-13 by the roadmap coordinator, relaying the owner's decision: `your change becomes a package of the open lines on plugins/openspec/hooks/deliver-check.mjs`; `one plan, one gate set, one review for all`; `If one of them turns out not small (needs an ADR, or reverses one), drop it from the package and tell me which`; `tick your own line through the loop and tick each absorbed line by hand in the same archive commit, adding (delivered by citation-scan-oversized-file)`; `a nit is fixed inside this package or written as a note in the retro; propose a new roadmap line only for a real defect a person would hit`. The absorbed lines of `openspec/roadmaps/coordinator.md` are `content-touched-diff-flags`, `wrapped-citation-one-added-line`, `citation-scan-inter-hunk-context`, `conventions-git-diff-and-blocking-check-rules` and `merge-setup-release-note-nits`.
- `wrapped-citation-one-added-line` is closed by reading the neighbouring line, not by stating the limit: `conventions-git-diff-and-blocking-check-rules` says a check that blocks lists no way to pass it unread as an accepted limit. A citation counts when at least one of its lines is added; one that stands whole on the base's lines does not.
- The read that changes is the head-text read in `plugins/openspec/hooks/deliver-check.mjs#citationsOf` (today `reader.file(head, path)` answering `null` drops the file). `repoReader`, `citedAt`, `textAt` and the citation rewrite of `plugins/openspec/hooks/release-merge.mjs` are not changed.
- A changed path that does not exist at the head (deleted, or the old name of a rename) stays skipped and does not block.
- A changed gitlink (submodule pointer) stays skipped and does not block.
- A head file that can be read and holds a NUL byte stays skipped, as today.
- The spec delta is on `openspec/specs/change-delivery/spec.md`, requirement `A citation lives in every text file but tests and fixtures`.
- The fake git of the suite does not apply the `maxBuffer` limit, so the test of the oversized file runs on real git.

## Acceptance criteria

- AC-1 `unreadable-head-file-blocks` — when the branch adds a line to a changed head file over 64 MiB, the release state is an error that starts `cannot read the ADR citations:` and names that file, and the delivery checker answers `blocked` with it.
- AC-2 `step-and-join-refuse` — with the same file, `--assign` and the train's join exit 2 with that error, commit nothing and leave the worktree as it was.
- AC-3 `binary-over-buffer-blocks` — a binary file (holds a NUL byte) over 64 MiB that the branch changes blocks in the same way; the spec delta says so.
- AC-4 `other-skips-unchanged` — a deleted or renamed-away path, a gitlink and a binary file under the buffer do not block.
- AC-5 `content-touched-reads-past-diff-settings` — with a user's `diff.external` or textconv setting that empties `git diff` output, `contentTouched` still answers touched for a merge that changes lines the branch changed, and a failing `git` answers touched.
- AC-6 `wrapped-citation-one-added-line` — a citation of another change's unlanded ADR wrapped between the word and the bracket is refused when only one of its two lines is added, the `ADR` line or the bracket line; one whose two lines the base already holds is not.
- AC-7 `inter-hunk-context-pinned` — with `diff.interHunkContext` set, two added lines of different hunks are not read as one wrapped citation.
- AC-8 `diff-reading-rules-in-conventions` — `docs/conventions.md` holds the two rules of the line `conventions-git-diff-and-blocking-check-rules`, in its words.
- AC-9 `merge-setup-release-note-nits` — the change-delivery spec says the merge setup row lets the change pass only with item 5 not blocked; a test holds that a noted change whose pull request head is not in local history keeps `stop-merge-setup`; the assertion of the T10 walk test that cannot fail is gone.

## Out of scope

- The "still cited" check (`citedAt`), which also reads an unreadable file as empty text: proposed as a roadmap line in the retro.
- Every roadmap line not named above.

### Answered by triage

1. [edges] A changed path absent at the head: stay skipped? → Yes: citations are read on the lines the branch adds, and such a path adds none (source: `openspec/specs/change-delivery/spec.md:1008`)
2. [edges] A changed gitlink: stay skipped? → Yes: the files that hold citations are tracked text files (source: `openspec/specs/change-delivery/spec.md:1006`)
3. [scope] Other readers of head texts over the buffer: out of this change? → Yes: the request asks only for the read in `citationsOf` (source: `openspec/roadmaps/coordinator.md:97`)

### Questions asked

Answered by the roadmap coordinator, delegated as routine, on 2026-12-13.

4. [edges] A binary file over the buffer the branch changes: block too? → `Yes: any head file the branch changes that git show cannot read blocks, binary or not.`
5. [end effect] Same path as a failing `git diff`, naming the file? → `Yes, and the message names the file. One test per caller that must refuse.`
