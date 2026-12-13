<!-- devkit-stage evidence result=passed attempt=1 commit=1ecdb1ae0cfcb02b8e89bcce8d35fa33931838b2 -->
Commit: 1ecdb1ae0cfcb02b8e89bcce8d35fa33931838b2

# Evidence: tick-folder-mismatch-nits

## Verification

The test suite and the gate were not run again for this file (machine slots are rationed). The rows rest on the saved output under `proof/`, checked against the tree with read-only commands (`git diff`, `grep`, reading the tests). The gate ran at `538b8b64` with main `719ab3d5` merged; `git diff --stat 538b8b64 HEAD` lists files under `openspec/changes/tick-folder-mismatch-nits/` only. The local `origin/main` is `719ab3d5` (not fetched).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 3.1 own files | `env TMPDIR=/var/tmp/tf node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `suite: 9 files, 904 tests, 904 pass, 0 fail, 176.2s, concurrency 3`; the nine `selected` lines and each file's `pass` are in `proof/gate-own-files.txt`, which ends `gate-exit 0`. The command header saved in that file reads `TMPDIR=/var/tmp/t`, not the `/var/tmp/tf` of `tasks.md` |
| 3.1 check | `python3 scripts/check.py` | train: proven by the train record |
| 3.1 validate change | `openspec validate tick-folder-mismatch-nits --type change --strict` | pass: `Change 'tick-folder-mismatch-nits' is valid` (`proof/gate-own-files.txt`) |
| 3.1 validate marketplace | `claude plugin validate .` | pass: `Validation passed`, `gate-exit 0` (`proof/gate-own-files.txt`) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | A firing naming an opted-in root with no run file, from another project and from a folder in no project, gets the folder-mismatch block | Test `a root with no run file, fired from another project or a folder in no project, gets the folder-mismatch block` in `plugins/openspec/hooks/tick-gate.test.mjs`, in the form loop (envelope, real firing, stored prompt). Variant "another project": asserts `MISMATCH` from the other project's `src` for the main root, and from the main root's folder for the other root. Variant "folder in no project": asserts `MISMATCH` from the base folder for both roots. `tick-gate.test.mjs` passes in the gate run and alone, 88 of 88 (`proof/tick-gate-green.txt`). The test can fail: with the folder block moved after the run-file listing the three forms fail with `actual: null`, 82 of 85 (`proof/tick-gate-mutation2.txt`) | pass |
| AC-2 | A payload whose `cwd` is the empty string gives the same output as one with no `cwd` | Test `an empty-string payload cwd blocks naming the hook's own folder ...`, three forms. Variant "folder in no project": asserts `MISMATCH` of the hook's own folder. Variant "root's own folder": asserts the tick note `devkit tick note: session sess-1.` Red before the fix, the three forms failing with a reason that names an empty folder, 85 of 88 (`proof/tick-gate-red.txt`); green after it, 88 of 88 (`proof/tick-gate-green.txt`). The diff of `tick-gate.mjs` is one line: `payload.cwd` is taken only when it is a non-empty string | pass |
| AC-3 | ADR 0051 has the heading `## Alternatives considered` and no other line differs from the base | `git diff origin/main --numstat` on the file reads 1 added, 1 removed; the `-U0` diff is `## Alternatives` to `## Alternatives considered` at line 105 (`proof/records.txt`, numstat run again here with the same result). The owner's word for this heading is recorded in `approval.md` | pass |
| AC-4 | No line of the archived `design.md` or `proposal.md` calls its ADR `proposed` without saying it was accepted on 2026-12-06 | Variant `design.md`: 2 lines name `proposed`, both with the acceptance. Variant `proposal.md`: 3 lines name `proposed`, all with it. `grep -n proposed` over both, filtered of lines holding `accepted by the owner on 2026-12-06`, leaves 0 lines (run here; full grep in `proof/records.txt`) | pass |

### Named items

1. Line 109 of the archived `openspec/changes/archive/2026-12-06-tick-firing-in-another-folder/proposal.md` had its last sentence changed, from "The owner's acceptance of the ADR is still to come and is not recorded here." to "The owner's acceptance of the ADR was still to come when this revision was written." This wording fix was required by the plan's addition: the added "accepted by the owner" note on the same line would otherwise contradict it.
2. The no-run-file test is wider than the plan's case: besides the git root it also covers an opted-in root with no git folder. A git root always lists the default run file, so with the git root alone the mutation task 1.1 asks for did not turn the test red (85 of 85 passed on the first try, as the change's conductor reported; no output of that first try is saved under `proof/`). With the root that has no git folder the mutation turns it red (`proof/tick-gate-mutation2.txt`).
