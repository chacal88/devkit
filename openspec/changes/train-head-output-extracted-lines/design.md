# Design

Change: `train-head-output-extracted-lines` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/delivery-train/spec.md](specs/delivery-train/spec.md),
[release.md](release.md)). Plan base: the branch at `aa6d6b0b` (`main` at `3784d582`, train 105). Line numbers
are those of that base.

## Context

`plugins/openspec/hooks/train-head.mjs`:

- Header comment, lines 8-10: "`--output` gets the command's whole output; when the command never started and
  the answer is a conflict or an error (a usage error apart), it gets the JSON."
- `runDeclared` (lines 108-142): opens `output` with `openSync(output, 'w')` (line 114) and, for each of
  `child.stdout` and `child.stderr`, writes every chunk raw to that fd (`writeFileSync(file, chunk)`, line 122)
  while a `StringDecoder` per stream feeds the 80-line `tail` (line 123). The fd is closed in `finally`
  (line 140). `progress.started` is set on `spawn` (line 131). Its comment (lines 108-111) says "`output`, when
  given, gets all of both".
- `onHead` (lines 165-198): after `runDeclared` (line 192) it sets `report.tail`, then returns
  `interrupted()` (line 194), `end(3, 'error', ...)` for a command ended by a signal the step did not receive
  (line 196), or `end(0, 'passed')` / `end(1, 'failed')` (line 197). `end` writes `result` into `report`.
- `keepAnswer` (lines 234-245) and `main` (lines 322-329) write the JSON to `output` only when
  `progress.started` is false and the answer is a conflict or an error. This change leaves both as they are.

The caller: `trainHeadOf` in `plugins/openspec/hooks/deliver-check.mjs` (line 3452) hands the step
`--output openspec/changes/<id>/proof/train-head.txt`. The readers of that file: `pr-verifier`
(`plugins/core/agents/pr-verifier.md` line 41: the `pass` summary names "the run's summary lines (for
`node scripts/test-suite.mjs`, its `selected` lines and its `suite:` line)"; a `fail:` row names "failing tests
from the output") and the `fix-train-head` hand-off (`plugins/openspec/skills/ship-change/SKILL.md` line 102 and
`trainHeadBrief` in `plugins/openspec/hooks/change-loop.mjs` line 1148: "the step's output is in
openspec/changes/<id>/proof/train-head.txt").

What `scripts/test-suite.mjs` prints at column 0: `selected ...` (lines 807-809), one `<status> <seconds>s <file>`
line per file with status `pass`, `FAIL` or `LEFT` (lines 761-768) and `suite: ...` (line 770). Each file's own
output is framed by `=== <file>` and `=== <file>: <status> <seconds>s` (line 687), which start `===` and are
dropped.

ADR 0046 (`docs/adr/0046-train-head-gate.md`) is the step's record. Its scope sentence, decision 1: "a change
whose branch adds an ADR file, unnumbered or already numbered, runs that command on a simulated train head
before its pull request opens." This change sits inside that scope (what the step leaves in a file) and touches
neither side of it: who runs the step, when, and what its row proves (decisions 4 and 5) are unchanged.
Decision 6 ("when the output shows the failure comes from what the base brought") reads the output; the `FAIL`
and `LEFT` lines that name the failing files stay in the file (D-1), so the decision still holds; the text of a failure (an assertion's message) is no longer in the file, and its source is the `tail` (the last 80 lines) of the step's JSON answer.
`CONTRIBUTING.md` line 23 is the rule the raw file broke: "A file under a change's `proof/` holds extracted lines
only ... never a raw transcript."

## Decisions

**D-1. The kept lines.** A line is kept when it starts with one of `selected`, `pass`, `suite:`, `FAIL`, `LEFT`
(the regular expression `/^(?:(?:selected|pass|FAIL|LEFT)\b|suite:)/`, a word at the start of the line, so `passport` is not `pass`, a module constant `KEPT_LINE` placed with the
other constants at the top of `train-head.mjs`), exactly as `requirements.md` states. No other filter: the
declared command may be any command, not only `test-suite.mjs`, so the rule does not ask for the seconds field
that `train-loop.mjs`'s `PASS_LINE` reads. A kept line is written as it came, followed by `\n`.

**D-2. Whole lines, per stream.** A new exported helper `summaryLines(write)` in `train-head.mjs`, placed right
before the comment of `runDeclared`, returns `{ push(chunk), end() }`. It holds its own `StringDecoder('utf8')`
and the text after the stream's last `\n` (the carry). `push(chunk)` decodes the chunk onto the carry, splits it
on `\n`, keeps the last piece as the new carry and calls `write(line + '\n')` for each complete line
`KEPT_LINE` matches. `end()` takes the carry plus `decoder.end()` and, when it is not empty and matches, calls
`write` with it plus `\n`; it is the flush of a last line with no newline. `runDeclared` makes one
`summaryLines` per stream when `file !== null`, whose `write` is `(text) => writeFileSync(file, text)`; the
`data` handler calls `push(chunk)` in place of the raw `writeFileSync(file, chunk)` (line 122); the `close`
handler calls both `end()` before `resolve` (the child's `close` comes after both streams ended, so no chunk
follows). The tail's own decoder and `lastLines` stay as they are: the JSON is unchanged. A `\r` before a `\n`
stays in the line (the suite prints `\n` only).

**D-3. The result fields.** A new helper `keepResult(output, report)`, placed right after `summaryLines`, appends
to `output` (`appendFileSync`) seven lines `<key>: <value>` in this order: `result`, `exit`, `command`, `base`,
`baseSha`, `branchHead`, `head`, each value `String(report[key])` (so a null `exit` reads `exit: null`). When the
append throws, it writes `train-head: cannot write the result to <output>: <message>` and a newline to stderr
and the answer stays as it is, as `keepAnswer` does for its JSON. In `onHead`, the three ends after
`runDeclared` (lines 194-197) compute their code first, then, when `output` is given, call
`keepResult(output, report)`, then return the code. So the fields follow every run whose command started:
`passed`, `failed`, `interrupted` (with `exit: null`, the line `report.exit = run.exit` coming after that
return) and `error` for a command ended by a signal the step did not receive (`exit: null`).

**D-4. The fields are the run's, written when the command ended.** They are written in `onHead`, before
`runTrainHead`'s `finally` removes the worktree. A removal that throws afterwards (the case of H11c) turns the
step's answer into an `error` on stdout while the file says `result: passed`: the file states the command's run,
the JSON states the step. Writing the fields in `main` from the final answer was rejected: a refusal thrown
after `onHead` carries only `error`, so the file would lose `base`, `baseSha`, `branchHead` and `head`, the
fields the `train head` row's tail reads.

**D-5. Copies of the old text.** `grep -rn "whole output"` over `plugins/`, `docs/`, `.compozy/` and
`plugins/compozy/kit/templates` finds the old claim in `train-head.mjs` line 9, `train-head.test.mjs` lines 397
and 757 and `docs/openspec-flow.md` line 720; the other hits (`security-reviewer` and its two copies,
`gen-agents.test.mjs` line 60) speak of something else. All four are edited (D-6). The `fix-train-head` text
"the step's output is in openspec/changes/<id>/proof/train-head.txt" (`ship-change/SKILL.md` line 102,
`change-loop.mjs` line 1148, pinned by `train-head-gate.test.mjs` lines 674 and 694) was meant to stay, but
the round-1 review (code-quality F1, three verifiers could not refute it) showed it would send the implementer
to a file that no longer holds the assertion detail. It becomes "the step's summary lines and result fields are
in openspec/changes/<id>/proof/train-head.txt (its failure detail is the `tail` of the step's JSON answer) and
its `train head` row in ...", in the three copies and the two pins, in one commit. This puts `change-loop.mjs`
among the own files, so the evidence gate selects its mapped test files (53); the cost is accepted.
`pr-verifier`'s "the run's summary lines" is already what the file holds.

**D-6. The exact texts.**

- `train-head.mjs` header, lines 9-10: replace "`--output` gets the command's whole output; when the command
  never started and the answer is a conflict or an error (a usage error apart), it gets the JSON." with
  "`--output` gets the lines of the command's output that start `selected`, `pass`, `suite:`, `FAIL` or `LEFT`
  (stdout and stderr each by whole lines, in the order they came), then one `key: value` line each for result,
  exit, command, base, baseSha, branchHead and head; when the command never started and the answer is a
  conflict or an error (a usage error apart), it gets the JSON." (rewrapped at the file's width).
- `runDeclared`'s comment, line 110: "`output`, when given, gets all of both" becomes "`output`, when given,
  gets the lines of both that `KEPT_LINE` matches, each stream by whole lines (`summaryLines`)".
- `docs/openspec-flow.md` line 720: replace "`--output` gets the command's whole output;" with "`--output` gets
  the lines of the command's output that start `selected`, `pass`, `suite:`, `FAIL` or `LEFT`, stdout and
  stderr each by whole lines and in the order they came, then one `key: value` line each for `result`, `exit`,
  `command`, `base`, `baseSha`, `branchHead` and `head`, and never the raw log;". The rest of the sentence
  stays. No test pins the replaced words (`grep -rn "whole output\|gets the command" --include=*.test.mjs`
  finds only `train-head.test.mjs`); `train-head-gate T14` (`train-head-gate.test.mjs` lines 794-811) pins
  other words of that section and stays green.
- `train-head.test.mjs` lines 757-758, the H11 block comment: "Invariant: the file of --output holds the
  extracted lines of the command's output then the run's result fields, or, when the command never started
  and the answer is a conflict or an error, the answer's JSON; no other answer writes it." The block's title
  (line 755) stays.

## Tests

All in `plugins/openspec/hooks/train-head.test.mjs` (suite: that file, run through
`node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs`). Layer: the step as a process
(`step()`, `spawnNodeSync` of `train-head.mjs`) on a scratch project with real repositories (`noted()`,
`realGit(t)`), as every H case; O4 alone is a unit test of the exported `summaryLines`, no git. New tests go in
one new section placed right after the last H11 case (line 834) and before the `J3, J4` section, titled
`// ---------------------------------------------------------------- O1 to O7: what --output keeps of a run (train-head-output-extracted-lines)`,
with its invariant comment: "the file of --output holds the lines of the command's output that start
selected, pass, suite:, FAIL or LEFT, whole and in order, then the run's result fields; the JSON and its tail
are unchanged." Scripts a test needs (`LOG`, `CHUNKS`) are string constants of that section, put in the
change's branch through `noted({ files })`.

### Tests that pin the old behaviour (rewritten)

| Test (line) | Invariant it holds | New name and assertion |
|---|---|---|
| H11a, `train-head-gate H11 --output holds the whole output of the command, and tail its last 80 lines` (397) | the file holds the raw output; `tail` holds its last 80 lines | `train-head-gate H11 --output holds no line of a log with no summary line, only the result fields, and tail its last 80 lines`: same command `seq 1 100; exit 3`; the file equals the seven fields with `result: failed` and `exit: 3`; `tail` assertion unchanged (AC-1) |
| H11b, `train-head-gate H11 stderr reaches --output and the tail, and a file that cannot be written is an error that leaves nothing` (410) | stderr reaches the file and the tail; an unwritable file is an error | `train-head-gate H11 stderr's summary lines reach --output, every line reaches the tail, and a file that cannot be written is an error that leaves nothing`: command `echo 'suite: 0 files' >&2; echo oops >&2`; `tail` is `suite: 0 files\noops`; the file is `suite: 0 files\n` then the fields with `result: passed`, `exit: 0`; the `EISDIR` half unchanged (AC-1, AC-3) |
| H11c, `train-head-gate H11 an error after the command ran leaves the command's output in --output` (806) | the output of a run that started stays in the file when the step errs after it | `train-head-gate H11 an error after the command ran leaves the command's extracted lines and the run's result in --output`: command `echo 'selected locked by pwd'; pwd; mkdir locked && touch locked/held && chmod 500 locked`; the step answers `[3, 'error']`; the file starts `selected locked by pwd\nresult: passed\nexit: 0\n` and holds no line ending `/head` (D-4; AC-1) |

No other test reads the file of a run whose command started. The H11 cases of a command that never started
(lines 762-804 and 824-833) are unchanged and are AC-4's proof.

### New tests

| Id and name (`train-head-gate ` + ...) | Invariant | AC |
|---|---|---|
| O1 `O1 a long log leaves in --output only its selected, pass and suite: lines, then the result fields` | `LOG` prints 6,500 lines: noise `ok <n> - noise`, and in between `selected plugins/a.test.mjs by plugins/a.mjs`, `pass 1.2s plugins/a.test.mjs`, `suite: 1 files, 3 tests, 3 pass, 0 fail, 1.2s, concurrency 1`, plus decoys `  pass 1.0s indented`, `# pass 3`, `=== plugins/a.test.mjs: pass 1.2s`, `not selected`; exits 0. The file equals the three lines, then `result: passed`, `exit: 0`, `command: node log.mjs`, `base: main`, `baseSha: <out.baseSha>`, `branchHead: <out.branchHead>`, `head: <out.head>`; `out.tail` is the last 80 lines of the log; nothing left | AC-1 |
| O2 `O2 a failed run keeps its FAIL and LEFT lines, and the fields say failed with the exit code` | `LOG` called with `fail` prints noise, `FAIL 0.5s plugins/b.test.mjs`, `LEFT 0.3s plugins/c.test.mjs left: devkit-x`, a `pass` line and a `suite:` line, exits 1; `[code, out.result, out.exit]` is `[1, 'failed', 1]`; the file equals the four lines in order then the fields with `result: failed`, `exit: 1` | AC-2 |
| O3 `O3 lines cut across chunks reach --output whole, stdout and stderr each` | `CHUNKS` writes `sel`, then after 100 ms `ected a by b\npa`, then `ss 1.0s b.test.mjs\n` to stdout, then to stderr `su`, 100 ms, `ite: 2 files` with no final newline, and a `selected` line whose `ï` is cut between its two bytes (two `Buffer` writes); the file equals `selected a by b`, `pass 1.0s b.test.mjs`, the `ï` line and `suite: 2 files` in that order, then the fields | AC-3 |
| O4 `O4 summaryLines writes whole kept lines whatever the chunks, and flushes the last line at end` | unit: `summaryLines(write)` fed `['sel', 'ected a\npa', 'ss 1.0s b\n# pass 3\nsu', 'ite: 1']` then `end()` collects `['selected a\n', 'pass 1.0s b\n', 'suite: 1\n']`; a UTF-8 `ç` split across two Buffers comes out whole; `end()` with an empty carry writes nothing; a chunk holding a kept line and a dropped one writes the kept one only | AC-3 |
| O5 `O5 a command ended by a signal the step did not receive leaves its lines and result: error in --output` | command `echo 'selected a by b'; kill -KILL $$`; answer `[3, 'error']`; the file is `selected a by b` then the fields with `result: error`, `exit: null` | AC-1 |
| O6 `O6 a run interrupted while the command runs leaves its lines and result: interrupted in --output` | as H9 for `SIGTERM` only, with `--output <file>` and command `echo 'selected a by b'; node wait.mjs; true`; exit 143; the file is `selected a by b` then the fields with `result: interrupted`, `exit: null`; nothing left | AC-1 |
| O7 `O7 a result that cannot be appended leaves the answer as it is, and stderr names the file` | command `echo 'selected a by b'; rm "$OUT" && mkdir "$OUT"` with `OUT` the absolute `--output` path passed in the step's env; the answer is `[0, 'passed']`; stderr holds `train-head: cannot write the result to <file>: `; `<file>` is a folder (works as root too, unlike a `chmod`) | AC-1 |

AC-4 is proven by the unchanged H11 cases named above (a conflict's and an error's JSON; no file for a usage
error, `not-needed` or a run interrupted before the command started), green at both gates.

### Mutations

Run once phase 1 is green, one at a time, each restored before the next; save `proof/mutations.txt`:

- M1: in `summaryLines`, write every complete line (drop the `KEPT_LINE` test): O1, O2, O3, H11a red.
- M2: drop the carry (write each piece of a chunk as a line): O3, O4 red.
- M3: drop the flush in `end()`: O3, O4 red (the last stderr line).
- M4: drop the `keepResult` call: O1, O2, O5, O6, H11a, H11b red.
- M5: call `keepResult` only for `passed` and `failed`: O5, O6 red.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Keep the raw file and have `pr-verifier` extract from it before committing | The step would still write a raw transcript under `proof/`; the requirement asks the script to keep the extracted lines |
| Write the raw log outside the repository and the extract to `--output` | Adds a second file nobody reads and a temporary-file lifecycle; the `tail` on stdout already gives the last 80 lines |
| Keep only `pass <seconds>s ` lines, as `train-loop.mjs`'s `PASS_LINE` | `requirements.md` fixes "starts with `pass`"; the declared command is not always `test-suite.mjs` |
| Split the whole output once at close | Holds the whole log in memory (a run of 6,500 lines and more); filtering per chunk is as simple |
| Fields from the final answer, in `main` | D-4 |
| Also reword the `fix-train-head` text | D-5 |

## Implementation plan

Dependency order: the helper and `runDeclared` (D-1, D-2), then `onHead` (D-3), then the tests, then the docs.
One phase: the work is one script, one test file and one doc sentence.

- Backend (hook): `plugins/openspec/hooks/train-head.mjs` modified (constant, two helpers, `runDeclared`'s
  `data`/`close` handlers and comment, `onHead`'s last lines, the header comment). `appendFileSync` joins the
  `node:fs` import.
- Tests: `plugins/openspec/hooks/train-head.test.mjs` modified (H11 comment, H11a-c, new O section; the import
  of `summaryLines` joins the line importing from `./train-head.mjs`).
- Docs: `docs/openspec-flow.md` modified (one sentence).
- No file created or deleted outside the change's folder; `scripts/test-map.json` needs no edit (no test file is
  added or moved; `train-head.mjs` already maps to `train-head.test.mjs` in `files` and `direct`).

Estimate: optimistic 4 h, likely 6.5 h, pessimistic 10 h (a merge with the other session's edits and gate
reruns on real git).

| Component | Hours | Type | Risk |
|---|---|---|---|
| `KEPT_LINE`, `summaryLines`, `runDeclared` (D-1, D-2) | 1 | Core | LOW |
| `keepResult` and `onHead` (D-3) | 0.5 | Core | LOW |
| O1-O8 and H11a-c (O8: the stdout and stderr lines arrive in the order they came, round-1 nit) | 2.5 | Testing | MEDIUM |
| Header, `runDeclared` comment, flow page (D-6) | 0.5 | Documentation | LOW |
| Mutations M1-M5 | 0.5 | Testing | LOW |
| Phase gate, evidence gate, proof files | 1.5 | Testing | MEDIUM |

### Risks

- R-1, another session edits `dropHead`, `sweepHeads` and H cases of the same two files (MEDIUM × LOW).
  Mitigation: this change's hunks are the header (lines 8-10), the constants, the lines from `runDeclared`'s
  comment to the end of `onHead` (108-198), H11a/H11b (397-420), the H11 comment and H11c (757-822) and the new
  section before `J3`; new tests are named `O<n>`, never `H<n>`. A conflict at the base merge is resolved by
  keeping both sides.
- R-2, O3's pauses do not force separate chunks on a loaded machine (LOW × LOW). Mitigation: O3 asserts only
  whole lines, which holds however the chunks fall; O4 is the deterministic proof of the cut.
- R-3, a declared command other than the suite prints noise starting `pass` or `selected` (LOW × LOW).
  Mitigation: those lines are kept and short; the rule is the requirement's, stated in the flow page.
- R-4, a kept line carries a home path into a public `proof/` file (LOW × MEDIUM). Mitigation: the suite's kept
  lines are repo-relative (`selected <file> by <path>`, `<status> <s>s <file>`); the session still greps
  `proof/` for the home folder before committing, as it does for every proof file.

### Assumptions

- `scripts/test-suite.mjs` prints its summary and selection lines at column 0 and frames each file's output
  with `===` lines (lines 687, 761-770, 807-809 at the plan base). If it indented them, the file would hold only
  the fields.
- The child's `close` event comes after both pipes ended (Node's `child_process` contract), so `end()` there
  flushes the last line of each stream.

### Dependencies

- None to deliver first. The parallel session (R-1) is a merge order, not a dependency.

## Rollback

Revert the change's commits: the file gets the raw output again; no data, state or contract outside the file
depends on its content.
