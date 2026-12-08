<!-- devkit-stage evidence result=passed attempt=1 commit=a540868886d7cabfe505df67d02366cc87eb144b -->
Commit: a540868886d7cabfe505df67d02366cc87eb144b

# Evidence

Change: `boarded-pr-body-ids-nits` · Date: 2026-12-08 · Verified at `a5408688` (product commit `4d6e2a7f`, which is the merge of `origin/main` at `bc03c9b4`; the commits after it touch only `openspec/changes/boarded-pr-body-ids-nits/`).

The suite runs were made by the conducting session, which holds the machine's suite slot, as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs ...`. The verifier did not run any suite or test file: it read the lines below from the files under `proof/`. The verifier itself ran `python3 scripts/check.py`, `openspec validate`, `git diff origin/main --name-only` and `git status --short`. Every selective run below is a selective run, not a whole-suite pass.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.1 red base | `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-"` | pass: red on the base of `train-loop.mjs` as the plan expects (T1 failed with `cannot read its state: Cannot read properties of undefined (reading 'join')`, T2 and the two `boarded-pr-body-ac-ids` tests green); `suite: 1 files, 4 tests, 3 pass, 1 fail, 28.3s, concurrency 10`; read from `proof/red-base-t1.txt` |
| 1.4 M1 | `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-"` | pass: red under M1 (the `\|\| []` guard removed) as the plan expects: T1 failed, the other three green; `suite: 1 files, 4 tests, 3 pass, 1 fail, 27.6s, concurrency 10`; the green run before it read `4 pass, 0 fail`; read from `proof/mutation-m1.txt` |
| 1.4 M2a | `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-"` | pass: red under M2a (`boardedSet` sends an archive to the `edit-pr-body` branch) as the plan expects: T2 failed with `skipped gained the archive entry` (`chore/archive-gamma`); `suite: 1 files, 4 tests, 3 pass, 1 fail, 27.4s, concurrency 10`; read from `proof/mutation-m2a.txt` |
| 1.4 M2b | `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-"` | pass: red under M2b (the post-merge item 8 reads the body) as the plan expects: T2 failed with `item 8: actual ['open', ...], expected ['met', []]`; `suite: 1 files, 4 tests, 3 pass, 1 fail, 24.0s, concurrency 10`; read from `proof/mutation-m2b.txt` |
| 1.5 | `node scripts/test-suite.mjs --own-files --direct` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`, exit 0; read from `proof/gate-direct.txt`: 13 `selected` lines (the delivery-train-after-citations, -after-real-run, -after, -archives, -depart-failures, -depart and -next tests, train-head by `train-loop.mjs`; git-seam, guard, test-suite, test-tmp and unnumbered-adr-citations by `delivery-train-next.test.mjs`); `suite: 13 files, 795 tests, 795 pass, 0 fail, 180.1s, concurrency 10`. A selective run, not a whole-suite pass |
| 1.5 | `python3 scripts/check.py` | train: proven by the train record (the train's command ends with this part and `devkit.delivery.train` is not edited by this change); the verifier also ran it at `a5408688`: `all checks passed` |
| 2.1 | `openspec validate boarded-pr-body-ids-nits --type change --strict` | pass: `Change 'boarded-pr-body-ids-nits' is valid` (run by the verifier; info line: `skip_specs is set in .openspec.yaml`) |
| 2.2 real git | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-ids-nits "` | pass: T1 and T2 on real git; `suite: 1 files, 2 tests, 2 pass, 0 fail, 9.0s, concurrency 10`; read from `proof/real-git-t1-t2.txt` |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/devkit-suite` after the last merge of `origin/main` (`bc03c9b4`, an ancestor of `HEAD`); read from `proof/gate-own-files.txt`: 13 `selected` lines (the same 13 files as the direct gate, git-seam now also by `train-loop.mjs`); `suite: 13 files, 797 tests, 797 pass, 0 fail, 211.4s, concurrency 10`. A selective run, not a whole-suite pass |
| 2.3 | `python3 scripts/check.py` | train: proven by the train record (as above); the verifier also ran it at `a5408688`: `all checks passed` |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | A pull request whose next step is `edit-pr-body` with no `missing` field is listed in `skipped` with the reason `its next step is edit-pr-body: its body is missing ` and does not throw; red when the `\|\| []` guard is removed | T1 (`boarded-pr-body-ids-nits T1`) is red on the base (`proof/red-base-t1.txt`: `cannot read its state: Cannot read properties of undefined (reading 'join')`) and red under M1 (`proof/mutation-m1.txt`); green with the guard in the real-git run (`proof/real-git-t1-t2.txt`, 2 pass) and in the direct and `--own-files` gates (795 and 797 tests, 0 fail). The only product line changed is the `edit-pr-body` line of `boardedSet` (`git diff origin/main` of `train-loop.mjs`: one line out, one in, `next.missing.join` to `(next.missing \|\| []).join`) | pass |
| AC-2 | An archive pull request whose body names neither an acceptance criterion id nor the `evidence.md` link never reaches `edit-pr-body`: it is in `boarded` and not in `skipped`, beside a change pull request whose body gap is in `skipped`; red when an archive's body is judged, in `boardedSet` or in the archive's state | Variant in `boardedSet`: T2 red under M2a, `skipped gained the archive entry` (`proof/mutation-m2a.txt`). Variant in the archive's state: T2 red under M2b, item 8 `open` instead of `met` (`proof/mutation-m2b.txt`). Green on the unmutated tree in the real-git run, the direct gate and the `--own-files` gate; T2 was green in `proof/red-base-t1.txt` too, as it pins existing behaviour, and the existing `boarded-pr-body-ac-ids T1`, `T2` stay green in every run | pass |

`git diff origin/main --name-only` lists only `plugins/openspec/hooks/delivery-train-next.test.mjs`, `plugins/openspec/hooks/train-loop.mjs` and files under `openspec/changes/boarded-pr-body-ids-nits/`; `scripts/test-map.json` is untouched, as the plan says. `git status --short` printed nothing before this file was written.

No defect found. Outcome: verified.
