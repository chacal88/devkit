<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] commit-trailer-block (after: adr-0039-number-line) — found by adr-0039-number-line's delivery (2026-12-04): commit `28d81045`, written by `devkit-core:commit-and-pr`, has its `Co-Authored-By` line directly under the body's last paragraph, so git reads no trailer. The commit agent separates the caller's trailers with a blank line and checks them with `git log --format=%(trailers)`, with a test of the rule in the suite that owns the agent's text.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Classification: domain=process type=bug flags=[] (confirmed).
- Script `devkit-lite`, reason `small`.
- Files: `plugins/core/agents/commit-and-pr.md` (`## Method` step 3 and the confirmation after the commit,
  `## Attribution`, one bullet under `## Escalate (stop and surface the error)`);
  `plugins/core/skills/commit-message-guidelines/SKILL.md` (the "Attribution trailers" bullet of
  `## Rules for both`); `docs/openspec-flow.md` (one sentence in the `**Attribution.**` paragraph);
  `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` (the suite that owns the agent's text);
  the change folder, with a spec delta of `commit-attribution` and `release.md`.
- The generated `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`,
  `.compozy/agents/commit-and-pr/AGENT.md` and `.compozy/kit-manifest.json` are in scope: they are written by
  the generator only, and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and
  `python3 scripts/gen-catalog.py --check` pass.
- `scripts/test-map.json` is edited only if `node scripts/test-suite.mjs --own-files` refuses the map, and then
  only in the entry it needs.
- Not touched: `plugins/openspec/skills/ship-change/SKILL.md`, `plugins/openspec/hooks/change-loop.mjs`,
  `plugins/openspec/hooks/conduct-check.mjs`, `CLAUDE.md`.
- A line is of trailer form when it is `Token: value`: a token of letters, digits and hyphens, a colon, a space
  and a value.
- Amending stays forbidden, and commit `28d81045` is not rewritten.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `trailer-block-separated`: the attribution lines of trailer form are the message's last paragraph, one
  per line with no blank line between them, after a blank line, so git reads each as a trailer.
- AC-2: `caller-line-wins`: with a caller's block, git reads exactly the caller's `Commit trailer:` lines of
  trailer form and no line of the agent's own model.
- AC-3: `no-block-environment-lines`: with no block, the attribution lines of the environment or the user follow
  the same shape.
- AC-4: `none-writes-nothing`: with `Attribution (from the caller): none`, the message holds no attribution
  trailer and no trailer check runs.
- AC-5: `other-lines-before-block`: an attribution line that is not of trailer form is written byte for byte in a
  paragraph of its own before the trailer block, order kept within each group.
- AC-6: `body-footers-before-block`: a body footer such as `BREAKING CHANGE:` is in a paragraph before the
  trailer block, never in it.
- AC-7: `check-before-commit`: before committing, the agent reads the message file with `git interpret-trailers
  --parse` and commits only when every expected line is read; otherwise it fixes the message.
- AC-8: `confirm-after-commit`: after committing, the agent reads `git log -1 --format='%(trailers)'`; when an
  expected line is missing it neither pushes nor amends and returns `refused` with the sha and the lines.
- AC-9: `documents-state-the-rule`: the commit message skill and `docs/openspec-flow.md` state the separation,
  and the generator and catalog checks pass.

## Questions asked

Each answer given by the coordinator's session on the owner's delegation (the owner answers nothing
routine in this run), 2026-12-05.

1. [scope] Scope as listed and script `devkit-lite`? -> Yes, with the generated agent files added to the scope,
   and `scripts/test-map.json` only if the selection refuses it.
2. [edges] What happens when the trailer check fails? -> The main check runs before the commit, on the message
   file; a failure is fixed in the message. The check after the commit confirms: a missing line means no push,
   no amend, `refused` with the sha and the lines.
3. [edges] A `Commit trailer:` line that is not of trailer form? -> Byte for byte in its own paragraph before the
   block; the caller's trailer always wins, as the owner's choice.
4. [scope] Which variants does the rule cover? -> The caller's block and the no-block case; with `none`, no
   trailer and no check.
5. [edges] Body footers such as `BREAKING CHANGE:`? -> In an earlier paragraph; a text may say that a mixed
   paragraph reads as nothing only if a real git proves it in the evidence.
6. [scope] Rewrite commit `28d81045`? -> No: history is not rewritten.

## Out of scope

- Rewriting existing commits.
- The attribution block's format and the request the loops send for it.
- The commit body's content and what the agent reads to write it (change `commit-message-from-diff`).
