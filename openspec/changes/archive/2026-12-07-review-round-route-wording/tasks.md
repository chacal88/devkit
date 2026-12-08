<!-- devkit-stage tasks result=passed attempt=1 commit=afb46cf2622a85948b5ca127fc5d3b0d6805555b -->
# Tasks

Change: `review-round-route-wording` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/review-round/spec.md](specs/review-round/spec.md),
[release.md](release.md)). Plan base: `afb46cf2`, cut from `origin/main` at `9d6ed0cc` (train 88). Script:
`devkit-lite` (no `design.md`: the how is H-1 to H-4 below).

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How (H-1 to H-4)

- **H-1, the one home of the route line.** In `plugins/core/skills/review-change/scripts/review-round.workflow.js`,
  inside the section between `// ---- rules: begin` and `// ---- rules: end` (lines 3 to 444 at the plan
  base), add a function `routeLine(file)` right before `writerPrompt` (line 372). It returns, with no
  trailing newline, the string `writerPrompt` builds today on line 377, unchanged byte for byte:
  the text `If the Write tool refuses that path, write the same file, with the same content, through the Bash tool: one quoted heredoc to that same path, cat > `,
  then `file`, then the text ` <<'DEVKIT_VERDICT_EOF', then the file's lines, then DEVKIT_VERDICT_EOF alone on its line; never write it to another folder.`
  (keep line 377's double-quoted JavaScript strings, which hold the single quotes as they are). `writerPrompt`'s
  line 377 becomes `+ routeLine(file) + '\n'`; every other line of `writerPrompt` stays as it is. The function
  uses no token the static test refuses (`import `, `require(`, `Date.now`, `Math.random`, `process.`, `fs.`).
- **H-2, the loader and the exports.** In `plugins/core/skills/review-change/scripts/review-round.mjs`, add
  `'routeLine'` to `NAMES` (line 12) right after `'writerPrompt'`, and `routeLine` to the destructured export
  list (line 36) at the same place. `loadRules` already refuses a section that lacks a name of `NAMES`
  (`review usage: rules section not found in <file>`), so the new name is checked on every load. Nothing else
  of `review-round.mjs` changes; the `outcomes` and `check-file` subcommands keep their output.
- **H-3, the test file.** In `plugins/core/skills/review-change/scripts/review-round.test.mjs`: import
  `routeLine` from `./review-round.mjs` (the import block, lines 10 to 15); delete the copy (line 946, the
  `const routeLine = ...` line) and its comment (line 945, `// The contract text of the route line ...`); the
  four uses (lines 985, 986, 992, 1021) keep their text and now call the imported function; add `'routeLine'`
  to the name list of `review round: the rules section loads and exports every name` (line 42). Two new tests,
  each with its `// Invariant: ... Layer: ... Suite: ...` comment, placed after the `review-writer-isolated-worktree AC-2`
  test (line 999):
  - T-A `review-round-route-wording AC-3 the test file holds no copy of the route sentence`: reads its own
    file (`readFileSync(fileURLToPath(import.meta.url), 'utf8')`) and asserts it does not include the phrase
    built from pieces (`['refuses', 'that', 'path'].join(' ')`), and that no line declares a `routeLine` of its
    own (a `RegExp` built from pieces, `'\\b(?:const|let|var|function)\\s+' + 'route' + 'Line\\b'`), so the
    assertion's own text matches neither; and that `routeLine(f)` equals `loadRules().routeLine(f)` for
    `f = 'openspec/changes/demo/reviews/code-quality-reviewer.md'` (the import is the rules section's function).
  - T-B `review-round-route-wording AC-3 routeLine is the line right after the verdict path line of a writer prompt`:
    for the approved outcome of line 973 (`reviews`) and of line 976 (`reviews/resolution`), with `file` that
    case's verdict path, the line after `Write your verdict file <file>, overwriting it, and write nothing else.`
    in `writerPrompt(args, o)` equals `routeLine(file)`; and, the structural checks the route tests keep,
    `routeLine(file)` includes `` `cat > ${file} <<'DEVKIT_VERDICT_EOF'` `` once and `then DEVKIT_VERDICT_EOF alone on its line`,
    holds no path but `file` (with `reviews/resolution`, it does not include `demo/reviews/code-quality-reviewer.md`),
    and names neither `Verdict:` nor `Commit:`.
- **H-4, files checked and left as they are** (the grep of every suite and document for the reworded spec
  text, `written unquoted` and `quoted heredoc to that same path`, and for the route text, `refuses that path`,
  `DEVKIT_VERDICT_EOF` and `routeLine`, over `plugins/`, `scripts/`, `docs/`, `openspec/` outside the archive,
  `.compozy/`, `CHANGELOG.md`, `CONTRIBUTING.md`, `CLAUDE.md` and `README.md`, at the plan base):
  - `written unquoted`: `openspec/specs/review-round/spec.md` (line 477, changed only through this change's
    delta, at the archive), `openspec/roadmaps/train.md` (this change's own roadmap line, quoting the nit) and
    this change's `requirements.md`. No test file holds it.
  - `quoted heredoc to that same path`: the production line (`review-round.workflow.js` line 377, moved into
    `routeLine` unchanged), the test copy (`review-round.test.mjs` line 946, deleted by H-3), the spec (line
    477), the roadmap line and `requirements.md`.
  - `refuses that path`: the production line, the test copy, the spec, `requirements.md` and `CHANGELOG.md`
    line 68 (the 0.74.1 entry, a release record, not edited).
  - `DEVKIT_VERDICT_EOF`: the production line, the test file (the copy and the uses), the spec's scenario
    (kept) and `requirements.md`.
  - `routeLine`: the test file, the roadmap line and `requirements.md`; no other test file.
  - `scripts/test-map.json`: no script or test file is added or moved; `files` of `review-round.mjs` (line
    522) and of `review-round.workflow.js` (line 530) already list `review-round.test.mjs`, and `direct` (line
    2015) has no entry for either, so it is not edited. The other tests those entries map to
    (`plugins/compozy/kit/scripts/devkit-kit.test.mjs`, `deliver-check-items.test.mjs`,
    `deliver-check-merge-mode.test.mjs`, `deliver-check-records.test.mjs`, `git-seam.test.mjs`) name
    `review-round.mjs` only as a path to resolve or copy, never its exports or a prompt line.
  - The catalog (`scripts/gen-catalog.py`) and the generated CompozyOS agents (`.compozy/agents/`,
    `plugins/compozy/kit/templates/agents/`): no agent or skill text changes, so nothing regenerates;
    `commit-and-pr`'s "quoted heredoc" is its own commit message route, not this line. `scripts/check.py`:
    reads the Markdown of this change (English, links); no rule names the route text.
  - `plugins/core/skills/review-change/SKILL.md`: does not quote the route line; not edited.

## Tests

Every test of `plugins/core/skills/review-change/scripts/review-round.test.mjs` that reads the route line is a
row (the grep of H-4); no other test file reads it.

| Test or run | Invariant | Layer | Suite | AC (variant) |
| --- | --- | --- | --- | --- |
| Real run 1.4, the byte comparison of the `outcomes` jobs before and after, input A | the prompt of each of the three jobs (`code-quality-reviewer` approved, `test-coverage-reviewer` rejected, `security-reviewer` declined) has the same sha256 before and after; the row asserts each of the three outcomes on its own line | `review-round.mjs outcomes`, whose `jobs` are `writerPrompt`'s output | real run, `proof/ac1-bytes.txt` | AC-1 (approved), AC-1 (rejected), AC-1 (declined) |
| Real run 1.4, input B | the same three outcomes with `verdictDir: 'reviews/resolution'` and `preamble: 'PRE'`, each job's sha256 equal before and after, one line per outcome | same | same | AC-1 (resolution folder and preamble, for each outcome) |
| `review-writer-prompt AC-1 cli outcomes gives one writer job per outcome, in order, equal to the workflow write calls` (existing, line 1069) | the `jobs` prompts equal the Workflow script's write calls, so the byte comparison of the jobs covers the `workflow` path too | `outcomes`, the harness | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 (workflow path) |
| `review-writer-isolated-worktree AC-1 AC-3 the writer prompt gives the heredoc route right after the verdict path, for every outcome` (existing, line 970) | with the route line taken out, the prompt equals `PROMPT_BEFORE_ROUTE`; the route line follows the path line once, for approved, rejected, declined and a resolution folder (each asserted in its loop) | `writerPrompt`, `check-file` | same | AC-1, AC-3 (existing route tests green) |
| `review-writer-isolated-worktree AC-2 the workflow write stage and the outcomes jobs carry the same heredoc route, with and without a preamble` (existing, line 999) | both paths carry `routeLine(file)` after the path line, with and without `PRE` | the harness, `outcomes` | same | AC-3 (existing route tests green) |
| `review round: the rules section loads and exports every name` (existing, line 40, `'routeLine'` added to its list) | `loadRules` returns `routeLine` | `loadRules` | same | AC-3 (one shared `routeLine`) |
| `review round: loadRules names the file when a marker or a name is missing` (existing, line 49) | a section without the names still throws the same message | `loadRules` | same | AC-3 (the loader still refuses a missing name) |
| `review round: the script holds no module loading, clock, randomness, process or fs use, and a literal meta` (existing, line 292) | `routeLine` adds no refused token | the script's source | same | AC-1 |
| T-A `review-round-route-wording AC-3 the test file holds no copy of the route sentence` (new) | no route phrase and no own `routeLine` declaration in the test file; the import equals the rules section's function | the test file's text, `loadRules` | same | AC-3 (no copy), AC-3 (reads the shared `routeLine`) |
| T-B `review-round-route-wording AC-3 routeLine is the line right after the verdict path line of a writer prompt` (new) | `routeLine(file)` is the line after the path line, for `reviews` and `reviews/resolution`, and holds the heredoc's opening and closing instructions | `writerPrompt`, `routeLine` | same | AC-3 (reads the shared `routeLine`), AC-1 |
| `openspec validate review-round-route-wording --type change --strict` and the scenario comparison of task 1.5 | the delta's requirement says the delimiter is quoted and the target unquoted, has no `written unquoted`, and its four scenarios equal the canonical ones line for line | the spec delta | command | AC-2 (reworded), AC-2 (keeps all scenarios) |

## 1. One home for the route line, the spec reworded (one phase; its gate is the evidence gate)

- [x] 1.1 Before any code edit, record the writer prompts at the plan base (AC-1). Write two inputs of
  `review-round.mjs outcomes` in `openspec/changes/review-round-route-wording/proof/`: `ac1-input-a.json`, with
  `args` `{ change: 'demo', changeDir: 'openspec/changes/demo', round: 1, path: 'agents', range: 'origin/main..HEAD', structural: 'PASS', preamble: '', head: <40 a>, dirty: [], bench: [code-quality-reviewer, test-coverage-reviewer, security-reviewer] }`
  (each bench entry `{ reviewer, previous: null, range: null }`), `stage1` as the test file's `stage1Of`
  builds it (code-quality-reviewer with one `nit` finding, test-coverage-reviewer with one `important` finding
  `F1`, security-reviewer with `declined: true`), `votes` `{ 'test-coverage-reviewer#F1': [three { refuted: false, evidence: '' }] }`;
  and `ac1-input-b.json`, the same with `verdictDir: 'reviews/resolution'` and `preamble: 'PRE'`. Check: for
  each input, `node plugins/core/skills/review-change/scripts/review-round.mjs outcomes --input <input>`
  piped to `node -e "const c=require('crypto');const o=JSON.parse(require('fs').readFileSync(0,'utf8'));o.jobs.forEach((j,i)=>console.log(j.reviewer,o.outcomes[i].verdict,c.createHash('sha256').update(j.prompt).digest('hex')))"`
  prints three lines, with the verdicts `approved`, `rejected` and `declined`; the six lines, each prefixed
  `before a:` or `before b:`, are saved in `openspec/changes/review-round-route-wording/proof/ac1-bytes.txt`
  (hashes only, no prompt text).
- [x] 1.2 Add `routeLine(file)` to the rules section and call it from `writerPrompt` (H-1), and add
  `routeLine` to `NAMES` and the exports of `review-round.mjs` (H-2) (AC-1, AC-3). Check: `node -e "import('./plugins/core/skills/review-change/scripts/review-round.mjs').then((m)=>console.log(typeof m.routeLine))"` prints `function`.
- [x] 1.3 Edit the test file as H-3 says: import `routeLine`, delete the copy and its comment, add
  `'routeLine'` to the line-42 list, add T-A and T-B (AC-3). Check: `grep -c "refuses that path"
  plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `0`, and `node scripts/test-suite.mjs
  plugins/core/skills/review-change/scripts/review-round.test.mjs` passes every test of the file, T-A, T-B and
  the existing rows of the table included, output saved as
  `openspec/changes/review-round-route-wording/proof/green.txt`.
- [x] 1.4 Byte comparison after the edit (AC-1). Check: the two commands of 1.1, run again on the edited tree,
  print the same six lines; they are appended to `proof/ac1-bytes.txt` prefixed `after a:` and `after b:`,
  followed by one line `equal: 6 of 6` written only when every `after` hash equals its `before` hash
  (reviewer and verdict in the same order).
- [x] 1.5 Spec delta check (AC-2). Check: `openspec validate review-round-route-wording --type change --strict`
  passes; `grep -c "written unquoted" openspec/changes/review-round-route-wording/specs/review-round/spec.md`
  prints `0`; the delta holds `delimiter is quoted` and `redirection target is that` once each; and
  `sed -n 480,495p openspec/specs/review-round/spec.md` (the blank line and the four scenarios of the canonical
  requirement at the plan base) equals `sed -n 13,28p` of the delta (`diff` prints nothing), four
  `#### Scenario:` lines each. The outputs are
  saved as `openspec/changes/review-round-route-wording/proof/ac2-spec.txt`.
- [x] 1.6 Scope check (H-4). Check: `git diff --name-only origin/main` and `git status --short` list no file
  outside `plugins/core/skills/review-change/scripts/review-round.workflow.js`,
  `plugins/core/skills/review-change/scripts/review-round.mjs`,
  `plugins/core/skills/review-change/scripts/review-round.test.mjs` and
  `openspec/changes/review-round-route-wording/` (a file a later merge of `origin/main` brought is read from
  that merge); `git diff origin/main -- plugins/core/skills/review-change/scripts/review-round.workflow.js`
  touches only the rules section (the new `routeLine` and `writerPrompt`'s route line).
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check` green, output saved as `openspec/changes/review-round-route-wording/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2 and AC-3.

## Estimate and risks

Estimate: optimistic 0.75 h, likely 1.25 h, pessimistic 2.5 h (the gate's run included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| Inputs and the before hashes (1.1) | 0.25 | Testing | LOW |
| `routeLine` in the rules section, `NAMES` and exports (1.2) | 0.15 | Core | LOW |
| Test file edits, T-A and T-B (1.3) | 0.35 | Testing | LOW |
| After hashes and the spec check (1.4, 1.5) | 0.15 | Testing | LOW |
| Scope check and the gate (1.6, 1.7) | 0.35 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| Moving the string changes a byte (a quote, a space, the trailing `\n`) and every writer prompt drifts, with no test pinning the sentence any more | LOW × MEDIUM | the before and after hashes of 1.1 and 1.4, per outcome and per input; `PROMPT_BEFORE_ROUTE` still pins every other line |
| `routeLine` missing from `NAMES` or from the exports: `loadRules` throws or the import is `undefined` | LOW × HIGH | the check of 1.2 and the line-40 test; `loadRules` refuses a missing name with its own message |
| T-A matches its own assertion text and fails | MEDIUM × LOW | the phrase and the declaration pattern are built from pieces (H-3); 1.3's `grep -c` reads the same file |
| 1.1 runs after the code edit, so the "before" hashes are not the base's | LOW × MEDIUM | 1.1 is first; if missed, the hashes are taken from a scratch copy of the three scripts at `afb46cf2` (each written by `git show afb46cf2:<path>` into a folder under the scratch directory) and the row says so |
| The base moves after `afb46cf2` | MEDIUM × LOW | a merge that touches one of the three scripts or `scripts/test-map.json` runs 1.4 and 1.7 again on the merged head |

Assumptions: the `outcomes` subcommand is pure (no clock, no randomness: the static test of line 292), so
its output is the same bytes on two runs; the `jobs` list follows the order of `outcomes`
(`openspec/specs/review-round/spec.md`, "The outcomes command gives the writer prompts"); the test map needs
no edit (`scripts/test-map.json` read at the plan base).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: the selective gate part (`--own-files`) is its own `pass` row with its
  `selected` lines and `suite:` line; `proof/ac1-bytes.txt` and `proof/ac2-spec.txt` are rows of their own.
- After the archive, `grep -c "written unquoted" openspec/specs/review-round/spec.md` prints `0` (AC-2 on the
  canonical spec).
- The delivery reads `release.md` (`devkit-core: patch`): the version, the `CHANGELOG.md` entry and the pins
  are written at the merge; no task bumps them. The train runs the whole suite on real git.
