<!-- devkit-stage evidence result=passed attempt=1 commit=a2d116199e91b8572732367cdbbe1beb50c7935d -->
Commit: a2d116199e91b8572732367cdbbe1beb50c7935d

# Evidence: train-draft-boarding

## Verification

The code verified is that of `a7f41080ac0368b4d553be682041640e8abaf8c4`, the merge of `origin/main` `ed2bbf2a`. The two commits above it, up to the sha of the `Commit:` line, change only `tasks.md` and files under `proof/` of this change. After a `git fetch` in this verification `origin/main` was still `ed2bbf2a`. The whole-suite command and the two gates were not run again in this verification: the gate rows below read the recorded runs.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.8 phase 1 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: selective run on the phase 1 code (recorded by `c5014dc0`, before the phase 2 code and the later base merges; the file names no sha of its own). Its 48 `selected` lines and 48 per-file `pass` lines are in `proof/gate-1.8.txt`; `suite: 48 files, 3784 tests, 3784 pass, 0 fail, 860.3s, concurrency 3`, exit 0. It was not run again on the final head |
| 1.8 and 2.7 gates, second part | `python3 scripts/check.py` | train: proven by the train record |
| 2.7 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: selective run at `a7f41080`. Its 62 `selected` lines are in `proof/gate-2.7.txt`; `suite: 62 files, 4301 tests, 4301 pass, 0 fail, 1012.8s, concurrency 3`, exit 0; load 1.02 before and 2.30 after (one-minute figure). The file keeps no per-file status lines; the runner's exit 0 with 0 fail is what it records |

`devkit.delivery.train` on `origin/main` has `python3 scripts/check.py` as its second part and this change does not edit that key, hence the `train:` row. For information, both gate files also end `all checks passed` with exit 0.

### Other checks

| Check | What it showed | Result |
| --- | --- | --- |
| Each test file the change or the merge touched, alone, at `a7f41080` (`proof/touched-alone-merged.txt`) | 11 files, each exit 0 with 0 fail: delivery-train-boarding 92, delivery-train-archives 39, delivery-train-depart 23, delivery-train-after 85, flow-check 210, guard 202, roadmap-loop 119, change-loop-next 100, change-loop-remote-state 243, project-loop-rounds 35, release-note 104 tests | pass |
| `claude plugin validate .`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check`, `openspec validate train-draft-boarding --type change --strict` at `a7f41080` (`proof/checks-2.6.txt`) | `Validation passed`; `21 CompozyOS agents are up to date`; catalog check printed nothing; `Change 'train-draft-boarding' is valid`; each exit 0 | pass |
| The tests that pin the criteria, selected by name, run in this verification (`proof/ac-tests.txt`) | `suite: 7 files, 32 tests, 32 pass, 0 fail, 24.6s, concurrency 3` and `suite: 1 files, 5 tests, 5 pass, 0 fail, 0.3s, concurrency 3`, each exit 0. A name-pattern subset, not a gate row | pass |
| Read-only live call of `isDraft` on `gh pr list` and `gh pr view` of this repository, in this verification (`proof/live-isdraft.txt`) | both exit 0; `isDraft` came back as a boolean on pull requests 229, 228 and 227; all three read `false`, so no real draft was observed | pass |

### Acceptance criteria

Test names are those of `proof/ac-tests.txt` unless another file is named. T numbers are those of `design.md`. The step and departure tests run on fixtures: git repositories (real or the suite's fake) and a simulated GitHub, not GitHub itself.

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | In a train project a draft change that meets every other boarding item is not boarded; its next step waits for the owner to mark it ready; no command marks it ready | `delivery-train draft T1` (step `draft-pr` with the number, no gh write), `T3` (failing check still gives `fix-checks`), `T4` (carried by an open train stays `on-train`), `T13` (owner end with gate `draft` and its reply in en and pt-BR), `flow-check delivery train: a draft change waits for the owner...`, `roadmap-loop replies: every owner wait has a gate`, and `delivery-train docs: no script marks a pull request ready, and every document that names the command says never` (text scan of `plugins/`): all passed | pass |
| AC-2 | In a train project a draft archive that meets every other boarding item is not boarded, and its run ends the same way | Both tests named `delivery-train draft T11` (archive gets `draft-pr` in ship `merge` and `pr`; a failing check, auto-merge on or a carrying train keep their own row), `delivery-train draft fields` (the archive list asks `isDraft` and the facts carry it) and `T13` (the owner end): all passed | pass |
| AC-3 | A non-draft that meets every item still boards, change and archive; with no train, and for a pull request that boards no train, a draft changes no step | `delivery-train draft T2` and `P3 T9: a change with all its items met boards` (change boards), `T11` (a non-draft archive boards; without a train a draft archive keeps the step of a non-draft, and the conducted `openspec/`-only draft archive gets `enable-auto-merge`), `T5` (without the train key a draft change gets the step of a non-draft), the three `P3 fields` tests, `T16` (the ready change departs). The conducted `openspec/`-only draft has a test on the archive side only; on the change side it rests on the code path, where `collectState` gives such a pull request no train facts and `draft-pr` requires them | pass |
| AC-4 | A departure lists an otherwise boardable draft in `skipped` with the reason `its pull request is a draft` and does not join it | `delivery-train draft T16`: a draft change and a draft archive are listed in `skipped` with that reason, only the ready change is in `boarded` and in the record on the train branch. Simulated GitHub; no real departure | pass |
| AC-5 | `depart --leave <n> --why <reason>` does not join `<n>`, joins the others and records `<n>` in `## Left` as `held` with the reason; two pairs take two off | `delivery-train draft T17` (one pair), `T18` (two pairs, an archive among them, each with its reason, in boarding order), `T15` (record with `held` rows parses back unchanged), `T10` (parser reads `held`, refuses an unknown why). Simulated GitHub; no real departure | pass |
| AC-6 | `depart --leave <n>` with `<n>` not boarded refuses before any branch, worktree or commit, naming `<n>` | `delivery-train draft T19`: a number outside the set, a skipped draft and an empty set are each refused with exit 2 and the number in the error; local branches, worktree list and status are unchanged, no lock, no record folder, no suite run. Fixture only: this refusal needs a boarded set and was not in the real-command run | pass |
| AC-7 | An empty reason, a reason with a vertical bar, a backtick or a line break, an unpaired `--leave` or `--why`, a value that is no pull request number and a number given twice are each refused, naming what is wrong, and nothing is built | `delivery-train draft T22` (each case in en and pt-BR, exit 2, no gh call, the lock of another departure left alone) and `delivery-train loop: the new train replies exist in both languages`. Real command line in this repository at `87fe9423` (`proof/leave-refusals.txt`): not a number, twice, no why, no leave, empty, bar, backtick and line break each printed `result: refused` with its error, exit 2, lock absent; afterwards no local `train/*` branch and no worktree on one. `train-loop.mjs` is unchanged between `87fe9423` and the verified head; the base merge did change `deliver-check.mjs` | pass |
| AC-8 | `depart --update` with `--leave` is refused | `delivery-train draft T23` (refused, the open train unchanged). Real command line at `87fe9423` (`proof/leave-refusals.txt`, the `update` case): `result: refused`, exit 2, lock absent | pass |
| AC-9 | A departure whose every boarded pull request is held ends `empty`, creates no train branch, and its reply says they stay boarded | `delivery-train draft T20` (no train worktree and no suite run, refs and status unchanged, record written under the git common dir with the `held` rows, reply with the stay sentence in en and pt-BR, both still in the next boarded set) and `T21` (one held and the other red: `empty`, the stay sentence names the held one only). Fixture only | pass |
| AC-10 | A change held at its head waits while that train's pull request is open; once merged or closed it goes to the implementer to merge the base and address the reason; at a new head the entry no longer applies | `delivery-train held T7` (`wait-train`), `T8` (merged and closed both give `rejoin-train` with the reason, no paths, no failure), `T9` (entry at an older head: `boarded`), `T14` (the implementer's brief carries the reason). Fixture only | pass |
| AC-11 | An archive held at its head waits while that train is open, is never reported boarded at that head, and afterwards stops for the owner with the reason | `delivery-train held T12` (waits for the open train, then stops with the reason) and `T30` (run ends blocked `archive-held` naming the train and the reason; a red one stays `archive-failed`). Fixture only | pass |

### Real runs and their limits

- `proof/real-next.txt` (at `87fe9423`, `origin/main` `281e70bc`, before the later base merges): `deliver-check.mjs train-draft-boarding --json` reported next step `conductor-task` with no pull request, and `train-loop.mjs next --lang en` ended `waiting-on-github` / `train-auto-merge-on` for train 39, pull request #224. It shows the scripts running on the real state; it exercises neither a draft nor a held entry.
- No train departure was dispatched on GitHub from this session, with or without `--leave`. No real draft pull request was created, skipped or marked ready. No held entry of a real train record was read.
- The suite on real git (the train command) was not run for this change; the gate rows above are selective runs.
- The CompozyOS train loop was not exercised; `--leave` there is out of scope.

### Defects

None found.
