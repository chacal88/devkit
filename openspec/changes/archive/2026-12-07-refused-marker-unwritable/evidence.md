<!-- devkit-stage evidence result=passed attempt=3 commit=cacfa00a1c70ad9322f9c679499a69d8b4fe15c5 -->
Commit: cacfa00a1c70ad9322f9c679499a69d8b4fe15c5

# Evidence

Change: `refused-marker-unwritable` (devkit-lite script). Third pass at the commit above (`cacfa00a` adds one `Amended by` header line to `docs/adr/0017-a-change-state-is-derived-in-one-place.md` after review round 1, the only non-openspec file changed since the second pass; the second pass was at `721bdaef`) (`7173bbf7` the implementation, `721bdaef` a test-only fix of T11 in `plugins/openspec/hooks/refused-commit.test.mjs`, 10 insertions and 3 deletions, no product file). Gates 1, 2 and 3 and the real runs R1 to R4 stay as taken at `7173bbf7`: the diff to the verified head touches only that test file. Gate 3b and the train head are run at `721bdaef`; the working tree held only untracked evidence and `proof/` files.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct` | pass: selected 20 test files (20 `selected` lines in `proof/gate-1.txt`, no whole-suite line); `suite: 20 files, 1631 tests, 1631 pass, 0 fail, 171.7s, concurrency 3` |
| 1.9 | `python3 scripts/check.py` | pass: `all checks passed`, `check exit 0` (`proof/gate-1.txt`) |
| 2.9 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct` | pass: selected 49 test files (49 `selected` lines in `proof/gate-2.txt`, no whole-suite line); `suite: 49 files, 3663 tests, 3659 pass, 0 fail, 617.3s, concurrency 3` |
| 2.9 | `python3 scripts/check.py` | pass: `all checks passed`, `check exit 0` (`proof/gate-2.txt`) |
| 2.9 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, `gen-agents exit 0` (`proof/gate-2.txt`) |
| 2.9 | `python3 scripts/gen-catalog.py --check` | pass: `catalog exit 0` (`proof/gate-2.txt`) |
| 3.3 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: selected 74 test files (74 `selected` lines in `proof/gate-3.txt`, no whole-suite line); `suite: 74 files, 4763 tests, 4759 pass, 0 fail, 1147.6s, concurrency 3` |
| 3.3 | `python3 scripts/check.py` | pass: `all checks passed`, `check exit 0` (`proof/gate-3.txt`) |
| 3.3 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `gen-agents exit 0` (`proof/gate-3.txt`) |
| 3.3 | `python3 scripts/gen-catalog.py --check` | pass: `catalog exit 0` (`proof/gate-3.txt`) |
| 3.2 | `claude plugin validate .` | pass: `Validation passed` (`proof/plugin-validate.txt`) |
| 3b | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: selected 74 test files (74 `selected` lines in `proof/gate-3b.txt`, no whole-suite line); `suite: 74 files, 4763 tests, 4759 pass, 0 fail, 1161.3s, concurrency 3`, `suite exit 0`; at `721bdaef`, the evidence gate |
| 3b | `python3 scripts/check.py` | pass: `all checks passed`, `check exit 0` (`proof/gate-3b.txt`) |
| 3b | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, `gen-agents exit 0` (`proof/gate-3b.txt`) |
| 3b | `python3 scripts/gen-catalog.py --check` | pass: `catalog exit 0` (`proof/gate-3b.txt`) |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `result: passed`, exit 0; `head` 3cc549106000d1913b92388f02a4795a8dc5e5c5, `numbered` `docs/adr/0055-refused-marker-unwritable.md` to `docs/adr/0055-refused-marker-unwritable.md`, no conflicts; 74 `selected` lines in `proof/train-head.txt`; `suite: 74 files, 4763 tests, 4759 pass, 0 fail, 800.0s, concurrency 6` (base f02d154, branch 721bdae; the earlier run at `721bdaef`, kept) |
| 3c | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: selected 74 test files (74 `selected` lines in `proof/gate-3c.txt`, 74 `pass` file lines, no whole-suite line); `suite: 74 files, 4763 tests, 4759 pass, 0 fail, 1162.7s, concurrency 3`, `suite exit 0`; at `cacfa00a`, the evidence gate |
| 3c | `python3 scripts/check.py` | pass: `all checks passed`, `check exit 0` (`proof/gate-3c.txt`) |
| 3c | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, `gen-agents exit 0` (`proof/gate-3c.txt`) |
| 3c | `python3 scripts/gen-catalog.py --check` | pass: `catalog exit 0` (`proof/gate-3c.txt`) |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `result: passed`, exit 0; `head` 11573e00da0a96c2607c25ab8fe4cdc89d6c5dc5, `numbered` `docs/adr/0055-refused-marker-unwritable.md` to `docs/adr/0055-refused-marker-unwritable.md`, no conflicts; 74 `selected` lines in `proof/train-head-3.txt`; `suite: 74 files, 4763 tests, 4759 pass, 0 fail, 826.0s, concurrency 6` (base a272fc0, branch cacfa00) |

The red and green runs of the tests are kept in `proof/1.1-red.txt` (`suite: 1 files, 23 tests, 18 pass, 5 fail`), `proof/1.2-green.txt` (`23 tests, 23 pass, 0 fail`) and `proof/2.1-red.txt` (`26 tests, 19 pass, 7 fail`).

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `fallback-marker-read`: a fallback marker alone holds `blocked` / `refused-commit`, in the change and archive phases | T1 to T8 of `refused-commit.test.mjs` (T1, T3, T4, T5, T6 red in `proof/1.1-red.txt` , reader did not read the fallback; T2, T7, T8 green), all green in `proof/1.2-green.txt` and in the `refused-commit.test.mjs` `pass` line of gates 1 to 3; real run R2: `next` en and pt-BR read `blocked refused-commit`, exit 2, naming HEAD, while the base's loop does not (`proof/checks.txt`, `proof/next-R2-*.json`) | pass |
| AC-2 | `fallback-marker-ignored-when-pushed`: pushed, rewritten or other-branch fallback markers hold nothing; a sha in both folders is listed once | tests among T1 to T8 (red in `proof/1.1-red.txt`, green in `proof/1.2-green.txt`, `pass` in gates 1 to 3) | pass |
| AC-3 | `agent-leaves-fallback`: the agent's command writes the fallback when the common-dir write fails and says `marker not written` only when both fail; text and pinned test say so | tests T9 to T15 (red in `proof/2.1-red.txt`, green in gates 2 and 3); real runs R2 (common dir mode 555, fallback holds the two lines, no `marker not written`), R3 (both folders unwritable, reply ends `(marker not written: <error>)`, `next` is not `refused-commit` and equals the base's loop) (`proof/checks.txt`, `proof/run-R2.jsonl`, `proof/run-R3.jsonl`). T11, which reads ADR 0048, passes at `721bdaef` in gate 3b and on the simulated train head (see Resolved finding) | pass |
| AC-4 | `fallback-not-dirty`: a fallback marker alone raises no `commit` step and is never staged | the T1 to T8 tests (red then green); R2: the commit holds `proof-R2.txt` only and `status` lists the marker as `??` and nothing else; R4: marker still untracked with the same sha256sum after a shipped run, `next` is neither `refused-commit` nor `commit` (`proof/checks.txt`, `proof/R2-commit.txt`, `proof/R4-*.txt`) | pass |
| AC-5 | `existing-hold-unchanged`: with only the common dir's marker every `push-after-refused-commit` judgement is unchanged; no marker adds no state key | tests T2, T7, T8 pass in red and green runs; every `push-after-refused-commit` test passes in gates 1 to 3; R1: the common dir's marker holds both lines, no fallback written, `next` en and pt-BR `blocked refused-commit` (`proof/checks.txt`) | pass |
| AC-6 | `real-run`: a real commit-agent run refusing with the common dir unwritable (loop reads `blocked`) and one with it writable | R1 (writable: marker in the common dir, no `.claude/devkit-refused`), R2 (unwritable: fallback marker), R3 (both unwritable), R4 (a shipped run): `proof/checks.txt` reads 31 PASS lines and `conditions not met: 0`; raw runs in `proof/run-R1.jsonl` to `proof/run-R4.jsonl` | pass |

### Real runs

Taken at `7173bbf7`; the later commit changes only a test file. `proof/checks.txt` reads 31 `PASS` lines, 0 `FAIL`, `conditions not met: 0`; raw runs in `proof/run-R*.jsonl`.

| Run | Case | Observed | Result |
| --- | --- | --- | --- |
| R1 | common dir writable, commit agent refuses | marker in the common dir holds both lines, no `.claude/devkit-refused`, no `marker not written`, no amend, origin unchanged; `next` en and pt-BR `blocked` / `refused-commit`, exit 2, naming HEAD (`proof/R1-*.txt`, `proof/next-R1-*.json`) | pass |
| R2 | common dir unwritable (mode 555) | fallback `.claude/devkit-refused/<HEAD>` holds the two lines, common dir empty, no `marker not written`, `status` lists it as `??` and nothing else; `next` `blocked` / `refused-commit`, exit 2 (`proof/R2-*.txt`, `proof/next-R2-*.json`) | pass |
| R3 | both folders unwritable | reply ends `(marker not written: <error>)`; `next` is not `refused-commit` and equals the base's loop (`proof/R3-*.txt`, `proof/next-R3-*.json`) | pass |
| R4 | a shipped run with a fallback marker | marker untracked with the same sha256sum before and after; `next` is neither `refused-commit` nor `commit` (`proof/R4-*.txt`, `proof/next-R4-*.json`) | pass |

### Resolved finding

- What: on the first pass's simulated train head (base f02d154, branch `7173bbf7`), `plugins/openspec/hooks/refused-commit.test.mjs` test `refused-marker-unwritable T11 ADR 0048 is amended: its header names the record after the acceptance, and its first known limit names the fallback` failed (`AssertionError: slug: after Accepted by`): the test expected the slug-form citation in ADR 0048 that the train head rewrites when it numbers the record. That run is kept as `proof/train-head-1-fail.txt` (`suite: 74 files, 4763 tests, 4758 pass, 1 fail`, exit 1).
- Fix: commit `721bdaef`, test only, in the same test file; no product file.
- Re-run at `721bdaef` (third pass: gate 3c and `proof/train-head-3.txt` at `cacfa00a` also pass): the train head passes (row `train head` above, `proof/train-head.txt`) and gate 3b passes (`proof/gate-3b.txt`).
- Outcome: resolved; no open defect.
