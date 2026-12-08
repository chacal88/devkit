<!-- devkit-stage tasks result=passed attempt=1 commit=43ebc2e493b7f1189a7c51829cfe30ac74ad3fbd -->
# Tasks

Change: `review-round-route-prompt-wording` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
`43ebc2e4`, cut from `origin/main` at `39107512` (train 96). Script: `devkit-lite` (no `design.md`: the how is
H-1 to H-3 below). No spec delta: `openspec/specs/review-round/spec.md` already states the wording, and the
change's `.openspec.yaml` sets `skip_specs: true`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the code.** In `plugins/core/skills/review-change/scripts/review-round.workflow.js`, `routeLine(file)`
  (line 373, in the rules section) returns one string whose words `one quoted heredoc to that same path, `
  become `one heredoc whose delimiter is quoted and whose redirection target is that same path, unquoted, `.
  Everything before them (`If the Write tool refuses that path, write the same file, with the same content,
  through the Bash tool: `) and after them (`cat > ` + `file` + ` <<'DEVKIT_VERDICT_EOF', then the file's
  lines, then DEVKIT_VERDICT_EOF alone on its line; never write it to another folder.`) stays byte for byte,
  in the same double-quoted JavaScript strings. No other line of the file changes; the function adds no token
  the static test of line 292 refuses.
- **H-2, the tests.** In `plugins/core/skills/review-change/scripts/review-round.test.mjs`:
  - In `review-round-route-wording AC-3 the test file holds no copy of the route sentence` (line 997), delete
    the two lines that define `f` and assert `routeLine(f)` equals `loadRules().routeLine(f)` (lines 1002 and
    1003). Its invariant comment (line 995) drops the clause "it reads the one shared routeLine of the rules
    section" and keeps "the test file holds no copy of the route sentence and declares no routeLine of its
    own"; its two remaining assertions stay. That `routeLine` is the rules section's function stays pinned by
    the import (line 12) and by `review round: the rules section loads and exports every name` (line 40).
  - Right after it, a new test T-C, `review-round-route-prompt-wording AC-1 AC-2 the route line says the
    delimiter is quoted and the target unquoted, the heredoc opening once before its closing`, with its
    `// Invariant: ... Layer: ... Suite: ...` comment. For `f = 'openspec/changes/demo/reviews/code-quality-reviewer.md'`
    and `route = routeLine(f)`, each assertion with its own message: (a) the opening
    `` `cat > ${f} <<'DEVKIT_VERDICT_EOF'` `` occurs exactly once (split count); (b) the closing instruction
    `then DEVKIT_VERDICT_EOF alone on its line` occurs exactly once; (c) the closing's index is after the end
    of the opening; (d) `route` includes `whose delimiter is quoted`; (e) `route` includes
    `whose redirection target is that same path, unquoted`, and that phrase's index is before the opening's;
    (f) `route` does not include `one quoted heredoc` (AC-1's old wording). The test holds none of the words
    T-A refuses: it never writes the phrase T-A builds from pieces, and declares no `routeLine`.
  - No other test changes. The position test `review-round-route-wording AC-3 routeLine is the line right
    after the verdict path line of a writer prompt` (line 1008) stays as it is.
- **H-3, files checked and left as they are** (grep at the plan base of `one quoted heredoc`,
  `that same path`, `quoted heredoc`, `delimiter is quoted`, `DEVKIT_VERDICT_EOF` and `routeLine` over
  `plugins/`, `scripts/`, `.compozy/`, `docs/`, `openspec/` outside the archive and `CHANGELOG.md`):
  - `one quoted heredoc`: the production line (changed by H-1), `openspec/roadmaps/train.md` (two roadmap
    lines quoting the nits, not edited) and this change's `requirements.md`. No test file holds it.
  - `quoted heredoc` in other test files (`guard.test.mjs`, `roadmap-loop-followups.test.mjs`,
    `change-loop-remote-state-locate.test.mjs`, `change-loop-remote-state-budget.test.mjs`,
    `project-loop-rounds.test.mjs`, `change-loop-declared-rounds.test.mjs`, `change-loop-next.test.mjs`,
    `change-loop-compozy.test.mjs`): each pins another heredoc (`DEVKIT_ARGS`, `DEVKIT_SETUP`, a commit
    message), never this line; their unquoted-heredoc scans read Markdown, not `review-round.workflow.js`.
  - `DEVKIT_VERDICT_EOF` and `routeLine`: only `review-round.workflow.js`, `review-round.test.mjs` (lines 968
    to 1056, every route test a row of the table below), the spec's scenario (not edited), the roadmap lines,
    `requirements.md` and `CHANGELOG.md` (release records, not edited). `PROMPT_BEFORE_ROUTE` (line 990) is
    compared with the route line removed through `routeLine`, so it does not pin the words.
  - `scripts/test-map.json`: no script or test file is added or moved; `files` of
    `review-round.workflow.js` (line 536) lists `review-round.test.mjs`, and `direct` has no entry for it, so
    the map is not edited.
  - The catalog and the CompozyOS agents: no agent or skill text changes, so nothing regenerates.

One phase: the map has no `direct` entry for either changed file, so `--own-files --direct` would select the
same tests as `--own-files`; the only gate is the evidence gate, run once on the final product state. Every
suite run below holds the coordinator's machine slot and runs with `env TMPDIR=/var/tmp/devkit-suite`; proof
files hold extracted lines only (the `selected`, `suite:`, `# pass`/`# fail` and failing assertion lines), with
home paths redacted.

## Tests

| Test or run | Invariant | Layer | Suite | AC (variant) |
| --- | --- | --- | --- | --- |
| T-C `review-round-route-prompt-wording AC-1 AC-2 ...` (new), assertions (d), (e), (f) | the line says the delimiter is quoted and the target is that same path, unquoted, and no longer says "one quoted heredoc"; asserts each of the three | `routeLine` | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 (new wording), AC-1 (old wording gone) |
| T-C, assertions (a), (b), (c) | the opening occurs once, the closing instruction once and after it; asserts each | `routeLine` | same | AC-2 (structural check) |
| Run 1.2, T-C on the base wording | T-C fails at (d) before H-1 | `routeLine` at the base | real run, `proof/red.txt` | AC-2 (the check is red on today's wording) |
| Run 1.5 M1, the opening mutated (`<<'DEVKIT_VERDICT_EOF'` made `<<DEVKIT_VERDICT_EOF`) | T-C fails at (a) | `routeLine`, scratch edit | real run, `proof/mutation-opening.txt` | AC-2 (red when the heredoc opening changes) |
| Run 1.5 M2, the closing mutated (`alone on its line` made `on its own line`) | T-C fails at (b) | `routeLine`, scratch edit | real run, `proof/mutation-closing.txt` | AC-2 (red when the closing instruction changes) |
| `review-round-route-wording AC-3 the test file holds no copy of the route sentence` (existing, line 997, self-comparison deleted) | no route phrase and no own `routeLine` declaration in the test file | the test file's text | `review-round.test.mjs` | AC-2 (self-comparison gone, test green), AC-3 |
| `review-round-route-wording AC-3 routeLine is the line right after the verdict path line of a writer prompt` (existing, line 1008) | the route line follows the path line, for `reviews` and `reviews/resolution` | `writerPrompt`, `routeLine` | same | AC-3 (position test green) |
| `review-writer-isolated-worktree AC-1 AC-3 the writer prompt gives the heredoc route right after the verdict path, for every outcome` (existing, line 968) | route line after the path line once, for approved, rejected, declined and a resolution folder; the rest equals `PROMPT_BEFORE_ROUTE` | `writerPrompt`, `check-file` | same | AC-3 (every other test green) |
| `review-writer-isolated-worktree AC-2 the workflow write stage and the outcomes jobs carry the same heredoc route, with and without a preamble` (existing, line 1028) | both paths carry `routeLine(file)` | the harness, `outcomes` | same | AC-3 (every other test green) |
| `review round: the rules section loads and exports every name` (line 40) and `review round: the script holds no module loading, clock, randomness, process or fs use, and a literal meta` (line 292) | `routeLine` is still exported; the reworded string adds no refused token | `loadRules`, the script's source | same | AC-3 (every other test green) |
| Run 1.4, the whole file | every test of `review-round.test.mjs` passes | the file | real run, `proof/green.txt` | AC-1, AC-2, AC-3 (every test of the file green) |
| Check 1.6, `git diff --stat origin/main -- openspec/specs/` | prints nothing | the canonical spec | command | AC-3 (the spec file is not edited) |

## 1. The route line carries the spec's wording, under a structural test (one phase; its gate is the evidence gate)

- [x] 1.1 Edit the test file as H-2 says: delete the self-comparison from the AC-3 test and its comment clause, add T-C right after it (AC-2). Check: `grep -c "loadRules().routeLine" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `0`; `grep -c "^test('review-round-route-prompt-wording" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `1`; `grep -c "refuses that path" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `0`.
- [x] 1.2 Conductor: red run of T-C on today's wording, before H-1, under the machine slot (AC-2). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^review-round-route-prompt-wording" plugins/core/skills/review-change/scripts/review-round.test.mjs` exits non-zero with one failing test, T-C, failing at assertion (d); the extracted lines saved as `openspec/changes/review-round-route-prompt-wording/proof/red.txt`, recorded in `evidence.md` as "pass: red on the base as the plan expects" with the measured counts.
- [x] 1.3 Reword `routeLine` as H-1 says (AC-1). Check: `grep -c "one quoted heredoc" plugins/core/skills/review-change/scripts/review-round.workflow.js` prints `0`; `grep -c "whose delimiter is quoted and whose redirection target is that same path, unquoted" plugins/core/skills/review-change/scripts/review-round.workflow.js` prints `1`; `git diff --numstat origin/main -- plugins/core/skills/review-change/scripts/review-round.workflow.js` prints `1	1`.
- [x] 1.4 Conductor: the whole test file green after H-1, under the machine slot (AC-1, AC-2, AC-3). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs` exits 0 with no failing test, T-C, T-A, the position test and every row of the table included; the extracted lines saved as `openspec/changes/review-round-route-prompt-wording/proof/green.txt`.
- [x] 1.5 Conductor: mutation proof of T-C, under the machine slot (AC-2). Copy `review-round.workflow.js` to a folder outside the repository under `/var/tmp`. M1: in `routeLine`, change `<<'DEVKIT_VERDICT_EOF'` to `<<DEVKIT_VERDICT_EOF`, run the command of 1.2: it exits non-zero with T-C failing at (a); copy the saved file back. M2: change `alone on its line` to `on its own line`, run the same command: it exits non-zero with T-C failing at (b); copy the saved file back. Check: each run's extracted lines saved as `proof/mutation-opening.txt` and `proof/mutation-closing.txt` in `openspec/changes/review-round-route-prompt-wording/`, each recorded once in `evidence.md`; after the last restore, `cmp` of the saved copy and the file prints nothing and the command of 1.2 exits 0 (its lines appended to `proof/mutation-closing.txt` as the restore check).
- [x] 1.6 Scope check (AC-3). Check: `git diff --stat origin/main -- openspec/specs/ scripts/test-map.json` prints nothing, and `git diff --name-only origin/main -- plugins/` lists exactly `review-round.test.mjs` and `review-round.workflow.js`; output saved as `openspec/changes/review-round-route-prompt-wording/proof/scope.txt`.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, run under the machine slot with `env TMPDIR=/var/tmp/devkit-suite`, output (the `selected` lines, the `suite:` line and the check's result) saved as `openspec/changes/review-round-route-prompt-wording/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2 and AC-3.

## Estimate and risks

Estimate: optimistic 0.5 h, likely 1 h, pessimistic 2 h (the slot waits and the gate's run included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| Test edits, T-C and the deleted assertion (1.1) | 0.2 | Testing | LOW |
| Red run (1.2) | 0.1 | Testing | LOW |
| `routeLine` reworded (1.3) | 0.05 | Core | LOW |
| Green run and mutations (1.4, 1.5) | 0.3 | Testing | LOW |
| Scope check and the gate (1.6, 1.7) | 0.35 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| H-1 changes a byte outside the reworded words (a quote, the space before `cat`) and the prompt drifts | LOW × MEDIUM | T-C (a), (b), (c) and the position test pin the rest of the line; 1.3's `--numstat` shows one line changed |
| A mutation is left in the file after 1.5 | LOW × HIGH | the restore is a copy back from the saved file, checked by `cmp` and a green run of T-C; 1.6 and the gate run after it |
| T-C's text trips T-A's own-file checks | LOW × LOW | T-C never writes T-A's refused phrase or a `routeLine` declaration; 1.1's third grep reads the file |
| The base moves after `43ebc2e4` and touches the route line or its tests | LOW × MEDIUM | a merge that touches either file runs 1.4 and 1.7 again on the merged head |

Assumptions: `node scripts/test-suite.mjs` takes a test file together with `--test-name-pattern` (its usage
line); the map's `files` entry of `review-round.workflow.js` lists `review-round.test.mjs` and `direct` has no
entry for it (`scripts/test-map.json` read at the plan base).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: the `--own-files` gate part is its own `pass` row with its `selected`
  and `suite:` lines; `proof/red.txt`, `proof/mutation-opening.txt` and `proof/mutation-closing.txt` are rows
  of their own, the red rows worded "pass: red ... as the plan expects".
- The delivery reads `release.md` (`devkit-core: patch`): the version, the `CHANGELOG.md` entry and the pins
  are written at the merge; no task bumps them. The train runs the whole suite on real git.
