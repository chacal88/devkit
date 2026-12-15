<!-- devkit-stage evidence result=passed attempt=1 commit=bfc49e638de88025a0b08ad2f6e3b88bfdb4988e -->
Commit: bfc49e638de88025a0b08ad2f6e3b88bfdb4988e

# Evidence

## Verification

The test runs below were made by the conducting session under the machine's whole-suite slot, and their
extracted lines are under `proof/`; the verifier read those files and ran no test file and no suite. The
verifier ran the static commands itself at `bfc49e63`, with a clean working tree. No real `claude -p` run
applies: the change adds no agent-written output (one documentation paragraph, five tests, no behaviour
change), so there is nothing for an agent to write in a real run.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 mutation M1 red run | `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --test-name-pattern="^dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` | pass: red under M1 (`GATE_OF_WHY` maps `waiting-review-dispute` to `review-round`) as the plan expects; `suite: 2 files, 5 tests, 1 pass, 4 fail, 0.6s, concurrency 10`; the failing tests are T-6 (`dispute-end AC-1 flow page`), T-1 (`dispute-end AC-2 helperEnd`), T-2 (`dispute-end AC-3 helperEnd`) and T-5 (`dispute-end AC-2 AC-3 gates`); the passing one is T-3 (`dispute-end AC-4 request`) (`proof/red-m1.txt`) |
| 1.6 mutation M2 red run | `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --test-name-pattern="^dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: red under M2 (`GATE_IDS` gains `dispute`) as the plan expects; `suite: 1 files, 4 tests, 2 pass, 2 fail, 0.5s, concurrency 10`; the failing tests are T-2 (`dispute-end AC-3 helperEnd`) and T-5 (`dispute-end AC-2 AC-3 gates`); the passing ones are T-1 and T-3 (`proof/red-m2.txt`) |
| 1.8 mutation M3 red run | `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --test-name-pattern="^dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: red under M3 (`requestCmd` skips the `review-round` delegation) as the plan expects; `suite: 1 files, 4 tests, 3 pass, 1 fail, 0.5s, concurrency 10`; exit 1; the failing test is T-3 (`dispute-end AC-4 request`); the passing ones are T-1, T-2 and T-5 (`proof/red-m3.txt`) |
| 1.11 green run | `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --test-name-pattern="^dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` | pass: `suite: 2 files, 5 tests, 5 pass, 0 fail, 0.6s, concurrency 10`; exit 0; T-1, T-2, T-3, T-5 and T-6 all pass (`proof/green.txt`) |
| 1.14 content check | `python3 scripts/check.py` | pass: exit 0 at `bfc49e63`, `all checks passed` (run by the verifier) |
| 1.14 strict validation | `openspec validate dispute-end-review-round-delegation --type change --strict` | pass: exit 0 at `bfc49e63`, `Change 'dispute-end-review-round-delegation' is valid` (the info line says `skip_specs` is set, zero deltas accepted) |
| 1.15 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with env TMPDIR=/var/tmp/d; the 14 `selected` lines are in `proof/own-files.txt`; `suite: 14 files, 1442 tests, 1442 pass, 0 fail, 390.6s, concurrency 10`; exit 0. Task H-4 of `tasks.md` says thirteen files and the map selected fourteen: `plugins/openspec/hooks/guard.test.mjs` is the extra one, selected by `docs/openspec-flow.md` and the two edited test files |

The other check of the change, `python3 scripts/gen-catalog.py --check`, is not a gate row of `tasks.md`; the
verifier ran it at `bfc49e63`: exit 0, no output.

### Acceptance criteria

T-1 to T-6 are the `dispute-end AC-` tests: T-1 `dispute-end AC-2 helperEnd: a waiting-review-dispute end ...`,
T-2 `dispute-end AC-3 helperEnd: a dispute line under Delegations is not read ...`, T-3 `dispute-end AC-4 request:
a review-round request with the review-round delegation present ...`, T-5 `dispute-end AC-2 AC-3 gates: no owner
wait has gate review-round and no delegation may name dispute` (the four in
`plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`) and T-6 `dispute-end AC-1 flow page: the paragraph
after Where you answer says a dispute is never delegated` (in
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`). All five are green in the 1.11 run and in the 1.15 gate.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `docs/openspec-flow.md` says in one short paragraph that a dispute is never delegated | The paragraph `**A dispute is never delegated.**` is line 319 of `docs/openspec-flow.md`, between `**Where you answer.**` (line 317) and `**The end of the run and the cleanup.**` (line 321); `git diff --numstat origin/main -- docs/openspec-flow.md` prints `2 0` (two added lines, none removed); `grep -c "^\*\*A dispute is never delegated\.\*\* "` prints 1; the phrase appears only in `docs/openspec-flow.md` and `roadmap-loop-sessions.test.mjs`. T-6 pins its place and words: red under M1 (`proof/red-m1.txt`), green in `proof/green.txt` | pass |
| AC-2 | `helperEnd` on a `waiting-review-dispute` end with a `review-round` delegation records the `owner` hold, one owner line of gate `dispute` and no `delegated` field | T-1 (owner hold, one line of gate `dispute`, no `delegated` field, standing answers read from a file naming `review-round`); T-5 pins that no owner wait has gate `review-round`. Both red under M1 (`proof/red-m1.txt`), T-5 also red under M2 (`proof/red-m2.txt`), T-1 and T-5 green in `proof/green.txt` | pass |
| AC-3 | A `- dispute:` line under `## Delegations` is not read, and the same end is still held for the owner | T-2 asserts both halves (`readStandingAnswers` gives no delegation for the line; the end is the owner hold); T-5 pins that no delegation may name `dispute`. Both red under M2 (`GATE_IDS` gains `dispute`, `proof/red-m2.txt`) and under M1 (`proof/red-m1.txt`), green in `proof/green.txt` | pass |
| AC-4 | `request --gate review-round` with the delegation present still gives the `delegated` hold and `delegated: true`; an `approval` end with an `approval` delegation still delegates | `request --gate review-round`: T-3 asserts `delegated: true`, the `delegated` hold and no owner line; it passes under M1 and M2 and goes red under M3 (`requestCmd` skips the delegation, `proof/red-m3.txt`), green in `proof/green.txt`. The `approval` end with an `approval` delegation: the existing, unedited tests `conductor AC-7 helperEnd: an owner gate is one line and the owner hold; a delegated gate is the delegated hold with its quote and no line` and `conductor AC-7 helper-next: a gate the standing answers delegate ends with the delegated hold and writes no gate file`, which are in the 1.15 gate (`roadmap-loop-conductor.test.mjs` is a `selected` line; 1442 pass, 0 fail) | pass |
| AC-5 | No behaviour changes: `helperEnd`, `readStandingAnswers`, `GATE_OF_WHY` and `GATE_IDS` are not edited | `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/hooks/standing-answers.mjs plugins/openspec/hooks/change-loop.mjs openspec/standing-answers.md docs/adr scripts/test-map.json` prints nothing (0 bytes), so the three scratch mutations were put back and the three hook files match `origin/main`. Only test files and one paragraph changed; the test runs above are green with the mutations absent | pass |

### Other plan checks, run by the verifier at `bfc49e63`

- Test counts: 4 `dispute-end AC-` tests in `roadmap-loop-conductor.test.mjs` (148 `test(` lines) and 1 in
  `roadmap-loop-sessions.test.mjs` (225 `test(` lines), the counts tasks 1.1 and 1.2 name. The diff of the two test
  files against `origin/main` removes no line.
- `git diff --name-only origin/main` names `docs/openspec-flow.md`, the two test files and files under
  `openspec/changes/dispute-end-review-round-delegation/` only; `git status --porcelain` prints nothing.
  `scripts/test-map.json`, `docs/adr`, `openspec/standing-answers.md` and the three hook files have no diff.
- `release.md` holds `packs: []`, one `## ` title line, no `marketplace:` or `release:` line and no code fence;
  `git diff --stat origin/main -- plugins/openspec/.claude-plugin/plugin.json .claude-plugin/marketplace.json CHANGELOG.md`
  prints nothing.
- `grep -rn "/Users/\|/home/\|-home-"` over `proof/` prints nothing (exit 1); `proof/` holds `green.txt`,
  `own-files.txt`, `red-m1.txt`, `red-m2.txt` and `red-m3.txt`.
- No defect found.
