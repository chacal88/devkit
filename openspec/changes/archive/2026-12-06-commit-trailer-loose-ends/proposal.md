<!-- devkit-stage proposal result=passed attempt=1 commit=775968366e4cd31981a7ccd7783b00cf7e906bc9 -->
# Proposal

Change: `commit-trailer-loose-ends` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, passed, the owner's answers in it; the review nits of `commit-trailer-block`,
`openspec/changes/archive/2026-12-05-commit-trailer-block/reviews/code-quality-reviewer.md` and
`.../reviews/test-coverage-reviewer.md`; `release.md`). Script: `devkit-lite` (no `design.md`: the how is
in `tasks.md`, H-1 to H-7). Plan base: `7759683` (`main` at `0c9f6b5`; `origin/main` at `a2dc26d`
touches none of the files below).

## Why

Review round 1 of `commit-trailer-block` left three nits on `devkit-core:commit-and-pr`, none blocking.
The agent text says a body footer goes before the trailer block, but its example shows only
`BREAKING CHANGE:`, so a footer of trailer form (`Refs:`, `Closes:`) is left to the model. The Returns
block offers no PR value for an ordinary or archive call refused before a PR exists, and real runs c9 and
c10 each made one up (`none (creation failed)`, `none (`gh pr create` failed: ...)`). And three clauses of
the shipped text have no test: removing them leaves every test green.

## What Changes

- `plugins/core/agents/commit-and-pr.md`:
  - `## Attribution`, the `**The shape.**` paragraph: one sentence after the `BREAKING CHANGE:` sentence
    says that a body footer of trailer form (`Refs: #<n>`, `Closes: #<n>`) also goes in that paragraph
    before the block, never in it, so git reads only the attribution lines as trailers. The fenced example
    shows a `Refs: #<n>` line under the `BREAKING CHANGE:` line, before the block. This states the
    owner's answer (requirements): body footers stay out of the block and git does not read them as
    trailers.
  - `## Returns`: the `PR:` line gets a third value, `none (refused)`, and a paragraph under the block
    says when each value applies. An ordinary or archive call refused before a PR is opened gives
    `none (refused)`. A commit-only call keeps `none (commit only)` whether it is refused or not. A URL is
    written only when `gh` printed it, and no other `none` value is used. The `Outcome:` line is
    unchanged (`refused — <reason>`).
- `plugins/core/skills/commit-message-guidelines/SKILL.md`: the `**Attribution trailers**` bullet of
  `## Rules for both`, which repeats the footer rule, names `Refs:` and `Closes:` along with
  `BREAKING CHANGE:`.
- The generated copies, produced by their generators and never edited by hand.
  `node plugins/compozy/kit/scripts/gen-agents.mjs` writes
  `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`.
  `node plugins/compozy/kit/scripts/install-kit.mjs <worktree>` writes
  `.compozy/agents/commit-and-pr/AGENT.md` and that file's digest line in `.compozy/kit-manifest.json`.
  At the plan base a dry run on a copy of `.compozy/` reports every file `same` and leaves the manifest
  byte-equal, so after the edit only those two files change.
- `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`: five new tests (L1 to L5), one per
  acceptance criterion, in the `commit-trailer-block` section after T14. Each test also checks a
  negative case: the same text with the clause removed or moved does not pass. No existing test is
  edited and no test file is added, so `scripts/test-map.json` is unchanged. A simulation of the
  selection at the plan base covers every own file and selects 37 test files, in both tiers.

Non-goals: the loop (`change-loop.mjs`, `ship-change`, `conduct-check`), which reads no `PR:` line (a grep
of `plugins/` and `scripts/` finds no parser of it); `docs/openspec-flow.md`; the `Commit:` line of a
call refused before its commit; the reply of a two-PR call or a test-branch archive call; making git read
body footers as trailers; any new ADR; the full `devkit` script.

## Acceptance criteria

- AC-1 `footer-before-block`: the agent text says a body footer of trailer form goes in a paragraph before the attribution block, and a real run with a `Refs:` footer gives a message whose `git interpret-trailers --parse` lists only the attribution lines.
- AC-2 `refused-pr-value`: the Returns block gives `PR: none (refused)` for a refused ordinary or archive call, and a real run of each refusal returns it and no URL.
- AC-3 `pin-whatever-its-result`: a test fails when step 3 loses `whatever its result`.
- AC-4 `pin-printed-path`: a test fails when step 3 loses `use the path it prints`.
- AC-5 `pin-escalate-show`: a test fails when the Escalate bullet loses `show the sha and each missing line`.

Since the grill, `push-after-refused-commit` (`7cb5528b`) merged
`plugins/openspec/hooks/refused-commit.test.mjs` T12. T12 compares the whole Escalate bullet, so it
already fails when the bullet loses the AC-5 clause. L5 still lands as the requirements ask: it pins
only the clause, inside the section's own suite. The mutation proof of L5 shows both tests red.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `commit-attribution` (`specs/commit-attribution/spec.md`):
  - MODIFIED: "The commit agent ends the message with a separated trailer block". Its text names body
    footers of trailer form, and a new scenario "A body footer of trailer form" is added.
  - ADDED: "The commit agent's reply names no pull request it did not open", which covers the PR value of
    a refused call.

## Impact

- devkit-core: the commit agent's text and the commit message skill (`release.md`: patch).
- devkit-compozy: the generated `commit-and-pr` seat under `plugins/compozy/kit/templates/`
  (`release.md`: patch).
- devkit-openspec: one test file only, so there is no release line.
- Repository: `.compozy/agents/commit-and-pr/AGENT.md` and `.compozy/kit-manifest.json`, both written by
  the installer.
- Projects: a commit with a `Refs:` or `Closes:` footer keeps it as body text. A caller that reads the
  agent's reply now gets `PR: none (refused)` in place of an improvised value. No hook or script reads
  that line.

Dependencies: none open. `commit-trailer-block` (archived 2026-12-05) and `push-after-refused-commit`
(archived 2026-12-06) delivered the text this change edits.

Exit criteria: the gates of `tasks.md` (`node scripts/test-suite.mjs --concurrency=3 --own-files --direct`
at phase 1, `node scripts/test-suite.mjs --concurrency=3 --own-files` at the evidence gate, the touched
test file alone, `python3 scripts/check.py`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
`python3 scripts/gen-catalog.py --check`, `claude plugin validate .`), the real-run proof of task 2.1 under
`proof/` before review round 1, and `openspec validate commit-trailer-loose-ends --type change --strict`.

Decisions cited:
- ADR 0034: the release note; no task bumps a version.
- ADR 0016: stage roles write their own files, so `evidence.md` is the verifier's.
- ADR 0036 and ADR 0037: the selective gates and the map.
- ADR 0041: the suite's fake git. The new tests read files only.

No new ADR: the change states a reply value and a footer placement inside one agent. Open decisions
inherited: none.
