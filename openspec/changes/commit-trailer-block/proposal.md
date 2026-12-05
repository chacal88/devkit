<!-- devkit-stage proposal result=passed attempt=1 commit=bf779904fcdba7268af72952557a25329b013791 -->
# Proposal

Change: `commit-trailer-block` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the roadmap line found by `adr-0039-number-line`'s retro; `release.md`).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-8). Plan base: `bf77990`
(`main` at `34c1fdf`).

## Why

`devkit-core:commit-and-pr` ends a commit message with the attribution lines, but nothing says they
must be a paragraph of their own: commit `28d81045` has its `Co-Authored-By` line directly under the
body's last line, so `git log -1 --format='%(trailers)' 28d81045` prints nothing and the commit names
no co-author for git or GitHub. Nothing checks the trailers either, before or after the commit, so the
loss is found only by hand, after the push.

## What Changes

- `plugins/core/agents/commit-and-pr.md`:
  - `## Attribution` states the message's shape: the attribution lines of trailer form (`Token: value`)
    are its last paragraph, after a blank line, one per line with no blank line between them; a line not
    of trailer form goes byte for byte in a paragraph of its own before that block; a body footer such as
    `BREAKING CHANGE:` goes in a paragraph before the block; the order is kept within each group. The
    same shape holds for the caller's lines and for the environment's. A fenced example shows it. The
    bullet "The block gives lines" places the caller's commit-trailer lines as that shape states.
  - `## Method` step 3: the message is written through a quoted heredoc to a file outside the repository
    (`mktemp`); `git interpret-trailers --parse --no-divider <file>` checks it before `git commit -F
    <file>`, and a missing line is fixed in the message; after the commit `git log -1
    --format='%(trailers)'` confirms, and a missing line means no push, no amend and `Outcome: refused`
    naming the sha and the lines. With `none` no trailer is written; a message with no attribution line of
    trailer form, as with `none`, takes neither check. Otherwise the checks apply to every commit whose
    message the agent writes (an ordinary, a commit-only or an archive call); a call that writes no
    message runs none. The body bullet of step 3 is not edited (change
    `commit-message-from-diff` edits it next).
  - `## Escalate`: one bullet for the confirmation that misses a line.
- `plugins/core/skills/commit-message-guidelines/SKILL.md`: the "Attribution trailers" bullet of `## Rules
  for both` states the separation.
- `docs/openspec-flow.md`: one sentence in the `**Attribution.**` paragraph, which scopes the refusal
  after a missing line to the call that made the commit.
- The generated `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` (written by
  `gen-agents.mjs`, which copies the body unchanged) and its installed copy
  `.compozy/agents/commit-and-pr/AGENT.md` (made byte-equal to it, as `adoption.test.mjs` pins).
  `.compozy/kit-manifest.json` is not edited: `gen-agents.mjs` does not write it, and no test reads its
  digests (`pr-verifier`'s digest already differs from its file at the plan base).
- `scripts/test-map.json`: one `files` key, `plugins/core/skills/commit-message-guidelines/SKILL.md`,
  linked to `change-loop-remote-state-locate.test.mjs`. Without it `--own-files` selects the whole suite
  (`selected the whole suite: no entry of scripts/test-map.json covers ...`: ADR 0036 decision 2, a
  file under `plugins/` that no key covers), which no gate of this change may run.
- Fourteen new tests in `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`, the suite that owns
  the agent's text (T20 of `commit-attribution`); no existing test is edited and no test file is added.

Non-goals: rewriting commit `28d81045` or any other commit; the block's format and the loops' request
for it; the commit body's content (change `commit-message-from-diff`); `ship-change/SKILL.md`,
`change-loop.mjs`, `conduct-check.mjs`; a check on a push of commits the agent did not write in the
same call.

## Acceptance criteria

- AC-1: `trailer-block-separated`: the attribution lines of trailer form are the message's last paragraph, one per line with no blank line between them, after a blank line, so git reads each as a trailer.
- AC-2: `caller-line-wins`: with a caller's block, git reads exactly the caller's `Commit trailer:` lines of trailer form and no line of the agent's own model.
- AC-3: `no-block-environment-lines`: with no block, the attribution lines of the environment or the user follow the same shape.
- AC-4: `none-writes-nothing`: with `Attribution (from the caller): none`, the message holds no attribution trailer and no trailer check runs.
- AC-5: `other-lines-before-block`: an attribution line that is not of trailer form is written byte for byte in a paragraph of its own before the trailer block, order kept within each group.
- AC-6: `body-footers-before-block`: a body footer such as `BREAKING CHANGE:` is in a paragraph before the trailer block, never in it.
- AC-7: `check-before-commit`: before committing, the agent reads the message file with `git interpret-trailers --parse` and commits only when every expected line is read; otherwise it fixes the message.
- AC-8: `confirm-after-commit`: after committing, the agent reads `git log -1 --format='%(trailers)'`; when an expected line is missing it neither pushes nor amends and returns `refused` with the sha and the lines.
- AC-9: `documents-state-the-rule`: the commit message skill and `docs/openspec-flow.md` state the separation, and the generator and catalog checks pass.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `commit-attribution`: the requirement "The commit agent writes the caller's attribution lines over its
  own" (MODIFIED: its "The caller gives lines" scenario places the lines not of trailer form before the
  block), and two ADDED requirements, "The commit agent ends the message with a separated trailer block"
  and "The commit agent checks the trailer block before and after the commit"
  (`specs/commit-attribution/spec.md`).

## Impact

- devkit-core: the commit agent's text and the commit message skill (`release.md`: patch).
- devkit-compozy: the generated commit-and-pr seat under `plugins/compozy/kit/templates/` (`release.md`:
  patch).
- devkit-openspec: one test file only; no release line (as `slow-files-split-2`, a test-only change, had
  `packs: []`).
- Repository: `docs/openspec-flow.md`, `.compozy/agents/commit-and-pr/AGENT.md`, `scripts/test-map.json`.
- Projects: the agent writes one temporary file outside the repository per commit and runs two read-only
  git commands; a commit-msg hook that joins the block to the body now ends the call `refused`, with
  nothing pushed.

Dependencies: none open. `commit-attribution` (archived 2026-11-23) delivered the block this change
shapes. The sibling `commit-message-from-diff` edits the same agent file after this one.

Exit criteria: the gates of `tasks.md` (`node scripts/test-suite.mjs --own-files`, the touched test file
alone, `python3 scripts/check.py`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`,
`python3 scripts/gen-catalog.py --check`), the real-run proof of task 2.1 under `proof/`, and
`openspec validate commit-trailer-block --type change --strict`.

Decisions cited: ADR 0034 (the release note; no task bumps a version), ADR 0035 (the `Release-` trailers
are written only by the release step; the commit agent writes none, and this change does not touch
them), ADR 0036 and ADR 0037 (the selective gates and the map), ADR 0041 (the suite's fake git and its
real-git layer), ADR 0016 (stage roles write their own files: `evidence.md` is the verifier's). No new
ADR: the change states a git format rule inside one agent. Open decisions inherited: none.
