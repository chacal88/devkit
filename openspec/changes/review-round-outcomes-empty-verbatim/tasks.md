<!-- devkit-stage tasks result=passed attempt=1 commit=abeb23aa2660f7bc780331948b8289bb66d5df5e -->
# Tasks

Change: `review-round-outcomes-empty-verbatim` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
`abeb23aa`, cut from `origin/main` at `3784d582` (train 105). Script: `devkit-lite` (no `design.md`: the how is
H-1 to H-3 below). No spec delta: `openspec/specs/review-round/spec.md` names no line of the block, and the
change's `.openspec.yaml` sets `skip_specs: true`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the code.** In `plugins/core/skills/review-change/scripts/review-round.workflow.js`, `writerPrompt`
  (line 377) computes `withoutSummary(outcome.sections)` once into a local constant and adds the two pieces
  `'then a blank line, then this text, verbatim:\n'` and `<that text> + '\n'` (lines 391 and 392 today) only
  when that text is not the empty string (`=== ''`, no trim: the requirement names the empty string). Every
  other piece of the returned string stays byte for byte, in its order. The function keeps to the rules
  section's limits (no module loading, clock, randomness, process or fs use), so the static test
  `review round: the script holds no module loading, clock, randomness, process or fs use, and a literal meta`
  stays green.
- **H-2, the tests.** In `plugins/core/skills/review-change/scripts/review-round.test.mjs`, right after the test
  `review-writer-text AC-4 the writer prompt asks for the round's summary as the last section` (line 1868),
  three new tests, each with its `// Invariant: ... Layer: ... Suite: ...` comment, built with the file's own
  helpers (`baseArgs`, `stage1Of`, `finding`, `validateStage1`, `outcomeOf`, `cq`, `tc`, `harness`,
  `responder`, `cli`):
  - **T-A** `review-round-outcomes-empty-verbatim AC-1 a writer prompt drops the verbatim block when sections
    hold only the summary`. For each `sections` of `'### Summary\n- 2 findings; F1 is open'`,
    `'## SUMMARY\n### Detail\nGone.\n'` and `''`, with one `nit` finding: (a) the prompt does not include
    `then this text, verbatim:`; (b) the line right after the last finding line is
    `then a blank line, then the line: ### Summary`; (c) no line of the prompt but its trailing one is empty;
    (d) the prompt equals the prompt of the same outcome with `sections: 'Some section.'` with the substring
    `'then a blank line, then this text, verbatim:\nSome section.\n'` removed (no other line changes).
  - **T-B** `review-round-outcomes-empty-verbatim AC-2 a writer prompt keeps the verbatim block when sections
    hold text besides the summary`. For `sections` `'### Notes\nKept.\n\n### Summary\n- x'`: the prompt
    includes `'then a blank line, then this text, verbatim:\n' + withoutSummary(sections) + '\nthen a blank
    line, then the line: ### Summary\n'`. It is green on the base too (a regression guard); the existing
    tests that pin the block, `review round: writerPrompt holds every line verbatim and the commit line`
    (line 226), `PROMPT_BEFORE_ROUTE` (line 946, holding the block with `Some section.`, compared at line 990)
    and `review-writer-text AC-3 the writer prompt holds the rest of sections verbatim and not the reviewer's
    summary` (line 1840), keep `stage1Of`'s default `sections: 'Some section.'` or text besides the summary,
    so they stay as they are.
  - **T-C** `review-round-outcomes-empty-verbatim AC-3 both paths drop the empty block and keep the block with
    text`. Bench `cq`, `tc`; `cq`'s `sections` is `'### Summary\n- 0 findings'`, `tc`'s is
    `'### Notes\nKept.\n\n### Summary\n- x'`. Run the Workflow script under `harness` (`path: 'workflow'`) and
    `cli('outcomes', ...)` (`path: 'agents'`), as the test `review-writer-isolated-worktree AC-2 ...`
    (line 1043) does. On each path: `cq`'s writer prompt does not include `then this text, verbatim:`;
    `tc`'s includes `'then a blank line, then this text, verbatim:\n### Notes\nKept.\n'`; the `outcomes`
    command exits 0.
- **H-3, files checked and left as they are** (`git grep` at the plan base of `this text, verbatim`,
  `withoutSummary` and `writerPrompt` outside `openspec/changes/archive/`):
  - `this text, verbatim`: the production line (H-1), `PROMPT_BEFORE_ROUTE` in the test file (unchanged, its
    `sections` is not empty), `openspec/roadmaps/train.md` (the roadmap line, ticked by the delivery) and this
    change's `requirements.md`. No other test file, agent, skill text, doc or spec holds it.
  - `plugins/core/skills/review-change/SKILL.md` (line 119) says the writer prompt leaves out the reviewer's
    own summary and asks for the round's summary line; it does not describe the verbatim block, so it is not
    edited.
  - `scripts/test-map.json`: no script or test file is added or moved; `files` maps
    `review-round.workflow.js` (line 536) to `review-round.test.mjs`, `deliver-check-items.test.mjs`,
    `deliver-check-merge-mode.test.mjs` and `git-seam.test.mjs`, and `direct` has no entry for it, so
    `--own-files --direct` selects what `--own-files` selects; the map is not edited.
  - The catalog and the CompozyOS agents: no agent or skill text changes, so nothing regenerates.

Every suite run below holds the coordinator's machine slot and runs with `env TMPDIR=/var/tmp/devkit-suite`;
proof files hold extracted lines only (the `selected`, `suite:`, `# pass`/`# fail` and failing assertion
lines), with home paths redacted.

## Tests

| Test or run | Invariant | Layer | Suite | AC |
| --- | --- | --- | --- | --- |
| T-A (new) | an empty remainder of `sections` gives no verbatim block and no empty line; the rest of the prompt is the prompt with text minus the block | `writerPrompt`, `withoutSummary` | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 |
| T-B (new) | a remainder with text keeps the block, with that text, right before the round's summary | `writerPrompt` | same | AC-2 |
| T-C (new) | both paths apply the two rules to each reviewer | the Workflow script under the harness, the `outcomes` CLI | same | AC-3 |
| `review round: writerPrompt holds every line verbatim and the commit line` (line 226), the `PROMPT_BEFORE_ROUTE` comparison (line 990), `review-writer-text AC-3 ...` (line 1840), `review-writer-text AC-4 ...` (line 1868) (existing) | the block with text stays as the base built it | `writerPrompt` | same | AC-2 |
| Run 1.2, T-A, T-B, T-C on the base | T-A and T-C fail, T-B passes | `writerPrompt` at the base | real run, `proof/red.txt` | AC-1, AC-3 (red before H-1) |
| Run 2.1, `review-round.mjs outcomes` on the two inputs | the summary-only reviewer's job prompt has no block; the other's has it with its text | the CLI, real process | real run, `proof/real-run-outcomes.txt` | AC-1, AC-2, AC-3 |

## 1. The block is dropped when empty, under tests (phase 1)

- [x] 1.1 Add T-A, T-B and T-C as H-2 says (AC-1, AC-2, AC-3). Check: `grep -c "^test('review-round-outcomes-empty-verbatim" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `3`.
- [x] 1.2 Red run of the three tests on the base code, before H-1 (AC-1, AC-3). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^review-round-outcomes-empty-verbatim" plugins/core/skills/review-change/scripts/review-round.test.mjs` exits non-zero with T-A and T-C failing and T-B passing; the extracted lines saved as `openspec/changes/review-round-outcomes-empty-verbatim/proof/red.txt`.
- [x] 1.3 Drop the empty block in `writerPrompt` as H-1 says (AC-1, AC-2). Check: `git diff --stat origin/main -- plugins/core/skills/review-change/scripts/review-round.workflow.js` shows that one file changed, and `grep -c "then a blank line, then this text, verbatim:" plugins/core/skills/review-change/scripts/review-round.workflow.js` prints `1`.
- [x] 1.4 Green run of the whole test file after H-1 (AC-1, AC-2, AC-3). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs` exits 0 with no failing test; the extracted lines saved as `openspec/changes/review-round-outcomes-empty-verbatim/proof/green.txt`.
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct` green, run with `env TMPDIR=/var/tmp/devkit-suite`, its `tier:`, `selected` and `suite:` lines saved as `openspec/changes/review-round-outcomes-empty-verbatim/proof/phase-1-gate-direct.txt`; covers AC-1, AC-2 and AC-3.

## 2. Real-run proof and the evidence gate (phase 2)

- [x] 2.1 Conductor: real run of `node plugins/core/skills/review-change/scripts/review-round.mjs outcomes --input <json>` on two inputs written under `/var/tmp` (outside the repository): args `{ change: 'demo', changeDir: 'openspec/changes/demo', round: 1, path: 'agents', range: 'origin/main..HEAD', structural: 'PASS', preamble: '', bench: [{ reviewer: 'code-quality-reviewer', previous: null, range: null }], head: <40-char sha>, dirty: [] }`, `votes: {}`, and a `stage1Files` entry pointing to a stage-1 answer with one `nit` finding whose `sections` is (case S) `'### Summary\n- 1 findings'` and (case T) `'### Notes\nKept.\n\n### Summary\n- 1 findings'` (AC-1, AC-2, AC-3). Check: both runs exit 0; case S's `jobs[0].prompt` does not include `then this text, verbatim:` and its finding line is followed by `then a blank line, then the line: ### Summary`; case T's includes `then a blank line, then this text, verbatim:` followed by `### Notes` and `Kept.`; both inputs and both prompts saved as `openspec/changes/review-round-outcomes-empty-verbatim/proof/real-run-outcomes.txt`.
- [x] 2.2 Scope check (AC-2). Check: `git diff --stat origin/main -- openspec/specs/ scripts/test-map.json plugins/core/skills/review-change/SKILL.md` prints nothing, and `git diff --name-only origin/main -- plugins/` lists exactly `plugins/core/skills/review-change/scripts/review-round.test.mjs` and `plugins/core/skills/review-change/scripts/review-round.workflow.js`; output saved as `openspec/changes/review-round-outcomes-empty-verbatim/proof/scope.txt`.
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files` green, run with `env TMPDIR=/var/tmp/devkit-suite` after the last merge of the base, its `selected` and `suite:` lines saved as `openspec/changes/review-round-outcomes-empty-verbatim/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2 and AC-3.
- [x] 2.4 Gate: `python3 scripts/check.py` clean after the last merge of the base, its exit line saved as `openspec/changes/review-round-outcomes-empty-verbatim/proof/evidence-check.txt`.

## Estimate and risks

Estimate: optimistic 1 h, likely 1.5 h, pessimistic 3 h (the slot waits and both gates' runs included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| T-A, T-B, T-C and the red run (1.1, 1.2) | 0.3 | Testing | LOW |
| `writerPrompt` condition (1.3) | 0.05 | Core | LOW |
| Green run and the phase gate (1.4, 1.5) | 0.4 | Testing | LOW |
| Real run of `outcomes` (2.1) | 0.2 | Testing | LOW |
| Scope check and the evidence gate (2.2, 2.3, 2.4) | 0.45 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| H-1 changes a byte outside the block and the prompt drifts for every reviewer | LOW × MEDIUM | T-A (d) compares the whole prompt with the block-holding one minus the block, and the `PROMPT_BEFORE_ROUTE` comparison pins the prompt with text byte for byte |
| A stage-1 `sections` made only of spaces or blank lines still gives a block with no visible text | LOW × LOW | out of scope by the requirement (the empty string); named in the proposal's non-goals, a roadmap line if a review asks for it |
| The two paths build different prompts (one path not using `writerPrompt`) | LOW × MEDIUM | T-C runs both paths on the same fixtures; 2.1 runs the real CLI |
| The base moves after `abeb23aa` and touches `writerPrompt` or its tests | LOW × MEDIUM | a merge that touches either file runs 1.4 again and the evidence gate runs on the merged head |

Assumptions: `node scripts/test-suite.mjs` takes a test file together with `--test-name-pattern` (its usage
line); `review-round.mjs outcomes` reads `stage1Files` as `{ <reviewer>: <absolute path> }` (its header comment,
line 47); the map's `files` entry of `review-round.workflow.js` lists `review-round.test.mjs` and `direct` has no
entry for it (`scripts/test-map.json` read at the plan base).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: each gate part (1.5, 2.3 and 2.4) is its own `pass` row with its `selected`
  and `suite:` lines; `proof/red.txt` is a row worded "pass: red ... as the plan expects"; the real run of 2.1
  is a row of its own, both cases named.
- The delivery reads `release.md` (`devkit-core: patch`): the version, the `CHANGELOG.md` entry and the pins
  are written at the merge; no task bumps them. The train runs the whole suite on real git.
