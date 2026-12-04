<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] project-archive-rewrite-links (after: round-29-link-and-criteria-fixes) — found by round-29-link-and-criteria-fixes' plan (2026-11-29): the archive of a /devkit project slice calls `openspec archive` from `project-loop.mjs` and does not run `hooks/archive-links.mjs`, so the relative links of the moved slice folder break as a change's did. Run the link rewrite after that call, with a test.

Classification: domain=process type=bug flags=[] (confirmed)

## Assumptions

- `plugins/openspec/hooks/project-loop.mjs#archiveCommand` runs the exported `rewriteArchivedLinks(root, slice)` of `plugins/openspec/hooks/archive-links.mjs` after `openspec archive <slice> --yes` has moved the folder; no second copy of the rewrite is written.
- The output of `plugins/openspec/hooks/project-loop.mjs archive <slice>` stays as it is: no new field in the JSON body and the same `archived-slice` reply.
- Any failure of the rewrite after the folder moved ends as the command's usage error (exit 3); the command does not undo the move.
- The change states its release in `openspec/changes/project-archive-rewrite-links/release.md` (`devkit-openspec`); the delivery train writes the version lines.

## Acceptance criteria

- AC-1 `slice-archive-rewrites-links` — after `project-loop.mjs archive <slice>` exits 0, a relative link of a Markdown file of the archived slice folder that left the folder and resolved from `openspec/changes/<slice>/` has one more `../` and resolves from the archived folder.
- AC-2 `other-links-stay` — after the same run, a link that stays inside the folder and an `http` link of those files are as written before.
- AC-3 `archive-output-unchanged` — the successful run prints the same JSON keys (`version`, `slice`, `result`, `reply`) and the same reply text as before the change.
- AC-4 `failed-rewrite-exits-3` — when the rewrite fails after `openspec archive` moved the folder (two archived folders of the slice id), the command exits 3 and its message holds the helper's message and says the slice folder was already moved.

## Out of scope

- Links in files outside the moved slice folder.
- Repairing slices archived before this change.

## Answered by triage

1. [scope] Is the rewrite limited to the relative links inside the moved slice folder? → Yes; only the Markdown files of the archived folder, and only links that left it. (source: `openspec/roadmaps/train.md:8`, `openspec/specs/change-delivery/spec.md:1214`, `plugins/openspec/hooks/archive-links.mjs:2`)
2. [project rules] What release steps do the rules require? → `release.md` written with the plan; no version line or ADR number edited by the change. (source: `CONTRIBUTING.md:64`, `openspec/config.yaml:48`)
3. [project rules] Does an ADR constrain what the slice archive step writes? → No conflict found. (source: `docs/adr/0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md:35`, `docs/adr/0040-round-29-link-and-criteria-fixes.md:36`)

## Questions asked

Answered by the coordinator's session on the owner's standing delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-04.

1. [end effect] Should the output of `project-loop.mjs archive <slice>` stay unchanged or list the rewritten links? → It stays as it is.
2. [edges] If the rewrite fails after `openspec archive` moved the folder, fail or succeed silently? → Fail: exit 3 with the helper's message, saying the folder was already moved, with a test for that path.
3. [scope] Repair slices archived before this change too? → No, out of scope.
