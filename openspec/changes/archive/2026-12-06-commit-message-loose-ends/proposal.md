<!-- devkit-stage proposal result=passed attempt=1 commit=e37404eed59e1c5dbd75505ede9b50f0b2c84f30 -->
# Proposal

Change: `commit-message-loose-ends` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: `requirements.md`; the roadmap line `commit-message-loose-ends` in
`openspec/roadmaps/train.md`; the reviews and the retro of the archived change
`openspec/changes/archive/2026-12-05-commit-message-from-diff/`; `release.md`). Script: `devkit-lite`
(no `design.md`: the how is in `tasks.md`, H-1 to H-6). Plan base: `e37404e`. Every place this plan
names is named by section and sentence, never by line number.

## Why

The delivered change `commit-message-from-diff` left review nits open, none blocking (its
`retro.md`, proposal 1). Precondition 5 of `devkit-core:commit-and-pr` decides no repeated label line
and gives two reasons to an end line placed before the start line. Six phrases that carry behaviour
are pinned by no test. Step 3 names its two commit commands in two bullets, joined only by the clause
`the check and the confirmation below still apply`. A timing remark of the caller's prompt can enter a
message body: run C2 of that change wrote `before verify and review run`.

## What Changes

- `plugins/core/agents/commit-and-pr.md`:
  - `## Preconditions (check without mutating)`, item 5: the faults are checked in a stated order,
    and the first that holds is refused. A label line that appears twice (two start lines, or two end
    lines) gives `refused — commit body: repeated label`. An end line with no start line before it,
    an end line that comes before the start line included, gives `no start line`. Then `no end line`,
    then `empty`. The trigger, the ordering clause and the no-`git add`, no-`git restore` sentence are
    kept.
  - `## Method` step 3: the caller's-body bullet no longer names a commit command and points to the
    check bullet instead. The bullet `**Check before the commit.**` gains two sentences, one command
    each: a message that holds a caller's body is committed with
    `git commit --cleanup=verbatim -F <file>`, and every other message with `git commit -F <file>`.
  - `## Never` gains one bullet: a remark of the caller's prompt about the call's timing is never
    stated in the title or body, and a caller's body is still written byte for byte, whatever it
    says.
- `plugins/core/skills/commit-message-guidelines/SKILL.md`, `## Write from the staged diff`: one
  bullet saying the same of a timing remark for any message written from the staged diff.
- The generated copies, written only by their generators.
  `node plugins/compozy/kit/scripts/gen-agents.mjs` writes
  `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`.
  `node plugins/compozy/kit/scripts/install-kit.mjs <worktree>` writes
  `.compozy/agents/commit-and-pr/AGENT.md` and that file's digest line in `.compozy/kit-manifest.json`.
  The base has moved since the grill: the manifest now holds the installed copy's digest, so a copy
  written without the installer fails `gen-agents.mjs --check` and `refused-commit.test.mjs` T13. This
  is the case where requirements.md lets the manifest be edited ("unless a gate refuses it"), and
  only the installer edits it.
- `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`: eleven new tests (K1 to K11) in
  a new section after the `commit-message-from-diff` tests. There is one test per rule, each with its
  negative side in the test and a mutation proof by hand. No test file is added and no existing test is
  edited.

Non-goals (requirements.md, Out of scope): the pull-request body (`## Method` step 5);
`plugins/openspec/skills/ship-change/SKILL.md` and `plugins/openspec/hooks/change-loop.mjs`; the
attribution lines and their shape; rewriting pushed commits; any other wording of the agent or the
skill. No ADR is written or amended.

## Acceptance criteria

- AC-1 `repeated-label-refused` — precondition 5 states that a repeated label line is refused with `refused — commit body: repeated label`, and the test goes red when that sentence is removed.
- AC-2 `reversed-labels-refused` — precondition 5 states that an end line before the start line is refused with `no start line`, and the test goes red when that sentence is removed.
- AC-3 `fault-to-refusal-pinned` — a test pins each fault with its refusal (repeated label, end before start, no end line, no start line, empty), and the order in which they are checked.
- AC-4 `unpinned-phrases-pinned` — each of the six phrases of the request is pinned by a test that goes red when the phrase is removed.
- AC-5 `step-3-one-command-per-sentence` — step 3 names `git commit --cleanup=verbatim -F <file>` and `git commit -F <file>` in two separate sentences, each pinned by a test.
- AC-6 `timing-remark-stays-out` — the agent's `## Never` (and the skill's section) say that a timing remark of the caller's prompt is not stated in a message the agent writes, while a caller's body stays byte for byte; both sides are pinned by a test that goes red when the sentence is removed.
- AC-7 `copies-in-sync` — `node plugins/compozy/kit/scripts/gen-agents.mjs --check` passes and `.compozy/agents/commit-and-pr/AGENT.md` matches the template.
- AC-8 `real-run` — a real `claude -p` run of the agent for each new rule (repeated label, reversed labels, a timing remark in the prompt with and without a caller's body) shows the refusal with the index, the files and the remote untouched, or the message without the remark, with the prompt, the state before and after, and the commands the agent ran saved under `proof/`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: two MODIFIED requirements (`specs/change-delivery/spec.md`).
  - `A caller's body with a missing label or no line is refused` gains the repeated label, the end
    line before the start line and the order in which the faults are checked.
  - `The commit agent writes the message from the staged diff` gains the timing rule, with a caller's
    body kept as given.

  `commit-attribution` owns only the attribution lines and is not modified.

## Impact

- `plugins/core/agents/commit-and-pr.md`: `## Preconditions` item 5 (rewritten; items 1 to 4 not
  edited), `## Method` step 3 (one sentence of the caller's-body bullet, two sentences added to the
  check bullet), `## Never` (one bullet added). Its frontmatter, `## Receives`, `## Attribution`,
  `## Escalate`, `## Returns` and steps 1, 2, 4, 5 and 6 are not edited, so `docs/catalog.md` does not
  change.
- `plugins/core/skills/commit-message-guidelines/SKILL.md`: one bullet; frontmatter not edited.
- Existing tests that read these texts must pass unchanged; none is edited. They are listed in
  `tasks.md` H-3: `commit-trailer-block` T8 (its pinned sentence
  ``Commit with `git commit -F <file>` only when ...`` is kept, and the check still comes before the
  first `git commit -F`), `commit-trailer-loose-ends` L3, `commit-message-from-diff` M4 and M5,
  `refused-commit.test.mjs` T12 and T13, `format: commit-and-pr has an archive call`, and
  `gen-agents.test.mjs` and `adoption.test.mjs`.
- `scripts/test-map.json`: not edited. No file is added or moved. A simulation of `selectTests` at the
  plan base, with the change's own files, selects 37 test files in each tier and leaves no path
  uncovered.
- Release: `devkit-core` patch and `devkit-compozy` patch (`release.md`). No version, changelog line,
  CI pin or ADR number is edited by hand (ADR 0034).
- Dependencies: the archived change `commit-message-from-diff` (on `origin/main`); task 1.1 merges
  `origin/main` first. Decisions cited, none amended: ADR 0002 (the agent never merges; unchanged),
  ADR 0034 (the release note), ADR 0036 and ADR 0037 (the own-files gates, the direct tier), ADR 0041
  (the suite's fake git) and ADR 0048 (the refusal marker, written only after a commit; a precondition
  refusal commits nothing and writes none). No open decision is touched.

## Exit criteria

- `openspec validate commit-message-loose-ends --type change --strict` passes.
- Phase gate (task 1.8): `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct`,
  `python3 scripts/check.py` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exit 0.
- Evidence gate (task 2.3): `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files`,
  `python3 scripts/check.py`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and
  `python3 scripts/gen-catalog.py --check` exit 0. Each suite part is its own `pass` row in
  `evidence.md`, with its `selected` lines and its `suite:` line. There is no whole-suite run.
- The real-run proof of task 2.1 is under `proof/` and cited in `evidence.md` before the first review
  round. `claude plugin validate .` passes.
