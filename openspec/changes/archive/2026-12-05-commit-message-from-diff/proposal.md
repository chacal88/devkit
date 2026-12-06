<!-- devkit-stage proposal result=passed attempt=2 commit=330bb1cb1c627a6ba7b22bb1bf14ad9662a47677 -->
# Proposal

Change: `commit-message-from-diff` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: `requirements.md`; the roadmap line in `openspec/roadmaps/train.md`; `release.md`).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-7). Plan base: `330bb1c`.
The sibling change `commit-trailer-block` edited the same agent, skill, generated copy and test file
and is on `origin/main` (`b99a1524`); task 1.1 merged it before implementation, and every place this
plan names is named by section and sentence, never by line number.

## Why

`devkit-core:commit-and-pr` wrote the body of project-archive-rewrite-links' pre-review commit
`c78fc4fe` from the change id, describing release notes and ADR citations the change never touched.
Its `## Receives` lets it "derive" the body "from the diff and the change's `proposal.md`", and
`## Method` step 3 never says to read the staged diff before writing, so a message can state what a
plan promises instead of what the commit holds.

## What Changes

- `plugins/core/agents/commit-and-pr.md`:
  - `## Method` step 3 gains a first bullet: before the title or body, read the whole staged list
    (`git diff --cached --stat`) and the staged content (`git diff --cached`), however large; a log
    file under a `proof/` folder may be named; its content is not described.
  - Every statement of the title or body about what changed is found in the staged diff; the
    change's `proposal.md` is read for the why only; the change id and the branch name give the
    title's scope only.
  - A commit that stages only files of the change's own folder (its evidence, `proof/` logs, plan)
    says so and nothing more: its type is neither `feat` nor `fix`, and it claims no product change.
  - `## Receives`: the 1–2 sentence why summary is motivation only. A new optional **caller's
    body** is told apart by a literal signal: the line `Commit body (from the caller):`, the body,
    and the line `End of commit body (from the caller).`, placed before the attribution block, which
    stays the last lines of the prompt. The body is written byte for byte (committed with
    `git commit --cleanup=verbatim -F <file>` on the message file), followed only by the attribution lines that `## Attribution`
    gives; the agent writes only the title. Without the two lines nothing the caller writes is a
    body; Receives names precondition 5 as the check of the two lines.
  - `## Preconditions (check without mutating)` gains item 5, **A caller's body is whole**: when the
    prompt holds either label line, the two lines are checked before any command that changes the
    index, the files or the remote. A start line with no end line, an end line with no start line,
    or an empty body is refused (`Outcome: refused — commit body: no end line` | `no start line` |
    `empty`); a refusal runs no `git add` and no `git restore`, so the index, the files and the
    remote stay as they are and nothing is committed.
  - `## Never` gains two bullets: no statement the staged diff does not hold, and no fact taken
    from the change id, the branch name or `proposal.md`; never rewrite, rewrap or trim a caller's
    body.
- `plugins/core/skills/commit-message-guidelines/SKILL.md`: a new section `## Write from the staged
  diff`, between `## Rules for both` and `## Instructions for AI assistants`.
- Generated copies, never edited or merged by hand:
  `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` (`gen-agents.mjs`) and
  `.compozy/agents/commit-and-pr/AGENT.md` (that template copied over it; `.compozy/kit-manifest.json`
  is not edited, `tasks.md` H-6).
- Seven new tests in `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`, after the
  commit-attribution tests, one per new rule, each with its negative side and a mutation proof. No new
  test file; no existing test is edited.

Non-goals (requirements.md, Out of scope): the pull-request body (`## Method` step 5; the same defect
seen there in the real run becomes a roadmap line at the retro); `plugins/openspec/skills/ship-change/SKILL.md`
and `plugins/openspec/hooks/change-loop.mjs` (no dispatch sentence hands a body yet); the attribution
lines and their shape (the sibling change); rewriting pushed commits.

## Acceptance criteria

- AC-1 `body-from-staged-diff` — in a real run of the commit agent on a pre-review commit whose `proposal.md` promises more than the staged diff holds, the commit message states only what the staged diff holds.
- AC-2 `evidence-only-claims-no-product` — in a real run on a commit that stages only the change's evidence files, neither the title nor the body claims a product change.
- AC-3 `caller-body-kept` — in a real run where the caller hands a complete body with the signal, the committed body is that text byte for byte, followed only by the attribution lines.
- AC-4 `agent-states-the-rules` — the agent definition states the rules of AC-1 to AC-3 and the other side of the signal (a why summary without it is not a body), each pinned by a test that goes red when the sentence is removed.
- AC-5 `skill-states-the-rule` — the `commit-message-guidelines` skill states that the message is written from the staged diff, pinned by a test that goes red when the sentence is removed.
- AC-6 `copies-in-sync` — `node plugins/compozy/kit/scripts/gen-agents.mjs --check` passes and `.compozy/agents/commit-and-pr/AGENT.md` matches the template.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: four ADDED requirements on the commit agent's message: written from the staged
  diff; a commit of the change's own folder claims no product change; a caller's body between the two
  labelled lines is kept as given; a caller's body with a missing label or no line is refused
  (`specs/change-delivery/spec.md`). `commit-attribution` owns only the attribution lines and is not
  modified.

## Impact

- `plugins/core/agents/commit-and-pr.md`: `## Receives` (one bullet replaced, one added),
  `## Preconditions` (item 5 added after item 4; items 1 to 4 not edited), `## Method`
  step 3 (one bullet added, the Title and Body bullets edited, two bullets added; the step's lead and
  its attribution and check bullets are the base's), `## Never` (two bullets). `## Attribution`,
  `## Escalate` and the PR body are not edited.
- `plugins/core/skills/commit-message-guidelines/SKILL.md`: one new section; its frontmatter is not
  edited, so `docs/catalog.md` does not change.
- Existing tests that read these texts and must stay green, none edited:
  `commit-attribution AC-1 T20` (`change-loop-remote-state-locate.test.mjs`) and
  `commit-attribution AC-2 T26` to `T32` (`deliver-check-archive-review-fix.test.mjs`: Receives keeps
  the block labels, step 3 keeps "Attribution below", Method keeps no "the environment or the user
  requires"), `format: commit-and-pr has an archive call` (`deliver-check-archive-summary.test.mjs`:
  its read of `## Preconditions` keeps item 1, its slice to item 2 and item 3's archive waiver),
  `format: commit-and-pr names commit-only, an open PR, and the PR body contents`
  (`deliver-check-cli.test.mjs`; every string it matches stays),
  the agent tests of `delivery-models-archive.test.mjs`, `gen-agents.test.mjs` and the
  `AC-9 repo-adopts` tests of `adoption.test.mjs`. The grep for the replaced sentences (the Receives
  summary bullet, "`type` from the diff", "Body: the *why*, and the artifacts touched.") found no test
  that pins them.
- `scripts/test-map.json`: not edited; the base holds the skill's key.
- Release: `devkit-core` patch and `devkit-compozy` patch (`release.md`); no version, changelog line,
  CI pin or ADR number is edited by hand (ADR 0034).
- Dependencies: change `commit-trailer-block`, on `origin/main` since `b99a1524` (task 1.1). Decisions cited: ADR 0002
  (the agent never merges; unchanged), ADR 0025 (a base merge stales the evidence only when it brings
  the change's own files) and ADR 0038 (`docs/adr/0038-fast-suite-own-files-by-content.md`, which
  amends ADR 0025: only when it changes the text the change itself wrote in them), ADR 0034 (the release note), ADR 0036 and ADR 0037 (the own-files gates),
  ADR 0041 (the fake git of the suite). No ADR is amended or written, and no open decision is touched.

## Exit criteria

- `openspec validate commit-message-from-diff --type change --strict` passes.
- `node scripts/test-suite.mjs --own-files` (one phase, so the evidence gate is its only gate),
  `python3 scripts/check.py`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and
  `python3 scripts/gen-catalog.py --check` exit 0; no whole-suite run.
- The real-run proof of tasks 1.9 and 1.10 is under `proof/` and in `evidence.md` before the first
  review round; `claude plugin validate .` passes.
