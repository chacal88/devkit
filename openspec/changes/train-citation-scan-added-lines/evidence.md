<!-- devkit-stage evidence result=passed attempt=1 commit=e5a5849aff52bba3cddcb3eee49d176b8006c869 -->
Commit: e5a5849aff52bba3cddcb3eee49d176b8006c869

# Evidence: train-citation-scan-added-lines

## Verification

The verifier ran no test file, no suite and no train head. The test, check and validate results below are read from the conducting session's saved outputs in `proof/`, each of which holds extracted lines, not the raw log. The verifier itself ran read-only checks (git diff, git grep, `sha256sum`, a comparison of the spec delta with the canonical spec), marked "verifier" below.

The gate runs were made at `6de821b2`. `git diff --name-only 6de821b2 HEAD` lists only files under `openspec/changes/train-citation-scan-added-lines/` (verifier). The four-file runs and the mutations were made at `a556e640`. `git diff --stat a556e640 HEAD -- plugins docs scripts` prints nothing (verifier).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.15 own files | `node scripts/test-suite.mjs --own-files` | pass: run with `TMPDIR=/var/tmp/ds` and `--concurrency=3` at `6de821b2`; `proof/gate-own-files.txt` holds the 68 `selected` lines; `suite: 68 files, 4842 tests, 4842 pass, 0 fail, 1345.4s, concurrency 3`; exit 0 |
| 1.16 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, at `6de821b2` (`proof/gate-check-py.txt`) |
| 1.17 validate | `npx --no-install openspec validate train-citation-scan-added-lines --type change --strict` | pass: `Change 'train-citation-scan-added-lines' is valid`, exit 0, at `6de821b2` (`proof/gate-validate.txt`) |

An earlier run of the own-files gate failed and is kept in `proof/gate-own-files-red.txt`: at `5271052c`, `suite: 68 files, 4842 tests, 4841 pass, 1 fail, 1136.1s, concurrency 3`, exit 1. The one failure was `change-loop retire: /conduct is not shipped and nothing points at it` (`change-loop-compozy.test.mjs`). It came from the base: since PR 577 (`5728575d`), `openspec/specs/change-coordination/spec.md` had a line naming `/conduct` without `/devkit change`. PR 578 (`e06cb94e`) put both on one line and was merged into this branch (`dd9aef63`) before the green gate. The verifier confirmed the two versions of the line with `git grep`.

### Runs and checks

| Run | What was run and observed | Result |
|---|---|---|
| 1.5 red run | The four test files with the new tests and the base's `deliver-check.mjs`, at `6b460046`: `suite: 4 files, 368 tests, 365 pass, 3 fail, 61.3s, concurrency 3`, exit 1. Failing: `train-citation-scan-added-lines AC-1 row N4: a citation the base already holds in a file the branch edits does not block the delivery`; `train-citation-scan-added-lines AC-1 join: a citation the base already holds in a file the head edits does not refuse the join`; `train-citation-scan-added-lines AC-1 assign: a citation the base already holds in a file the branch edits does not refuse the step` (`proof/red-new-tests.txt`) | pass: red on the base as the plan expects, 3 of 368 |
| 1.9 four files, fake git | `deliver-check-own-files`, `delivery-train-boarding`, `release-merge` and `release-note` test files at `a556e640`: `suite: 4 files, 368 tests, 368 pass, 0 fail, 63.4s, concurrency 3`, exit 0 (`proof/green-four-files.txt`) | pass |
| 1.10 four files, real git | The same four files with `DEVKIT_SUITE_GIT=real` at `a556e640`: `suite: 4 files, 368 tests, 368 pass, 0 fail, 67.9s, concurrency 3`, exit 0 (`proof/green-four-files-real.txt`) | pass |
| 1.11 mutations | M1 (removed lines read too) turned the AC-3 row N4 test red. M2 (every `+++` line skipped) turned the `++` row N4 test red. M3 (whole file read) turned the three AC-1 tests red. M4 (binary filter removed) turned `release-note AC-5 rewrite: a binary file...` and `release-note AC-7 citation: a citation in a changed source file...` red. The `sha256` after each restore equals the one recorded before, and equals `deliver-check.mjs` at this commit (verifier) (`proof/mutation.txt`) | pass |
| 1.8 and 1.14 own-files grep | `git grep` for a literal citation over `deliver-check.mjs`, `docs/openspec-flow.md` and `release.md`: no match before the first commit, after the first merge and after the second merge (`proof/own-grep.txt`); no match at this commit (verifier) | pass |
| 1.12 base examples | Citations at `152509db` with no record, outside tests, fixtures and `openspec/changes/` (`proof/base-examples.txt`; the verifier counted the same): `reviews-check` spec 31, `change-delivery` spec 18, `change-stages` spec 3, `delivery-train` spec 2, `openspec/trains/70.md` 1 | pass |
| 1.13 diff scope | `proof/diff-check.txt` was taken at `a556e640`, before the second merge of main. At this commit, `git diff --name-status origin/main...HEAD` (`origin/main` at `e06cb94e`, not fetched) lists `docs/openspec-flow.md`, `deliver-check.mjs` and the four test files as M, and otherwise only added files under this change's folder. `release-merge.mjs`, `scripts/test-map.json` and `scripts/git-fake.mjs` are not in it. The one code hunk is `addedLinesOf`, `citationsOf` and its comment (verifier) | pass |

### Acceptance criteria

The new tests passed in the four-file runs on fake and real git (1.9, 1.10). The own-files gate (1.15) selects and passes the same four files.

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A branch that edits a file already holding `ADR [feat]` on the base, adding only an unrelated line, has no unlanded citation (the step does not block, the join does not refuse) | Checker does not block and `citations.unlanded` is empty: test `... AC-1 row N4` in `deliver-check-own-files.test.mjs`. Join does not refuse: test `... AC-1 join` in `delivery-train-boarding.test.mjs` (exit 0, file as the head wrote it). `--assign` step does not refuse: test `... AC-1 assign` in `release-merge.test.mjs` (exit 0, file as the branch wrote it). All three are red on the base (1.5), green after the edit (1.9, 1.10) and red again under mutation M3 | pass |
| AC-2 | A branch that adds a line citing `ADR [other]`, with no record on the base, is still refused with `ADR [other] is cited but has not landed on main` | Checker, line added to a file the base holds: `... AC-2 row N4` (blocked with that message). Checker, added line starting with `++`: `... AC-2 row N4: ... starts with ++` (slug `third`), red under M2. Join, line added to a file the base holds: `... AC-2 join` (exit 2, HEAD and tree unchanged; the join's message says "on the train" instead of "on main"). File the branch adds: the existing checker, step and join refusal tests (E1, E3, E7, E8 of `proposal.md`) are in the four files, which pass whole (1.9) | pass |
| AC-3 | A citation only on a line the branch removes is not read | `... AC-3 row N4` in `deliver-check-own-files.test.mjs`: not blocked, `unlanded` empty; green in 1.9 and 1.10, red under mutation M1 | pass |
| AC-4 | `citedAt`, the rewrite and the numbers given back still read whole files; the existing scanner tests stay green (the four test files) | `citedAt`: `... AC-4 state` in `release-note.test.mjs` (a citation on a base line keeps the numbered ADR `hand`). Rewrite: `... AC-4 assign: the change's own ADR is numbered in a file the branch never changed` and `... a landed citation on a line the base holds takes the base's number through the merge` in `release-merge.test.mjs`. Give-back: existing test `release-note AC-4 assign: a citation the base brought with the step's old number keeps its number when the step gives its own back`, in a file that passes whole (1.9, 1.10); `release-merge.mjs` is unchanged (verifier). Existing tests: the four files, 368 of 368 on fake and real git, with no line deleted from any of them in the diff (verifier) | pass |
| AC-5 | The `change-delivery` requirement names the added lines and keeps every scenario, with one new scenario | Verifier compared the delta with the canonical requirement at `origin/main`: all 4 canonical scenarios are kept word for word, the delta has 5, the added one is "An illustrative citation the base already holds", and the body reads "They SHALL be read on the lines a branch adds for its citations, whole for a citation still standing" (498 characters). Strict validate passes (1.17) | pass |
