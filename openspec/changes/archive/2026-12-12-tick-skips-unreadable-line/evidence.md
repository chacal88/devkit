<!-- devkit-stage evidence result=passed attempt=1 commit=a92bcb92842a73283f17da12d7b6ac298636f92e -->
Commit: a92bcb92842a73283f17da12d7b6ac298636f92e

# Evidence

## Verification

Change `tick-skips-unreadable-line`, base `fdc8897b`. No test file and no suite was run while writing
this file (another session held the machine's test slot). The tests and the real run are the ones
saved under `proof/`. The gate ran at `7b685b8e`; `git diff --stat 7b685b8e HEAD` lists only files of
`openspec/changes/tick-skips-unreadable-line/`, none under `plugins/` or `scripts/`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| Own files | `node scripts/test-suite.mjs --own-files --concurrency=3` | pass: exit 0 at `7b685b8e`, not a whole-suite run; the 81 `selected` lines are in `proof/own-files.txt`; `suite: 81 files, 5503 tests, 5503 pass, 0 fail, 1261.0s, concurrency 3` (load average 0.72, 0.47, 0.62 at the start and 1.98, 2.25, 1.99 at the end) |
| Names, links, language | `python3 scripts/check.py` | train: proven by the train record |
| Strict validation | `openspec validate tick-skips-unreadable-line --type change --strict` | pass: run at `a92bcb92`, exit 0, `Change 'tick-skips-unreadable-line' is valid` |

`python3 scripts/check.py` is a part of the train's command, so its row is the train's. It was also run
after the own-files gate at `7b685b8e`, and `proof/own-files.txt` ends with `all checks passed` and
`check.py exit=0`.

### Acceptance criteria

The tests named are in `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, one of the 81 selected
files of the own-files run. The real-run line numbers are those of `proof/real-run.txt`, which names
no commit.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | A tick claims nothing for an open line it cannot read: no claim, no new hold, `lines` holds the `line.unreadable` text with the line and the error, in the `--lang` language | Tests. Both error classes in both languages: `unreadable-line AC-1 a tick leaves a line that fails with ... and claims the next one, the reason in ...` (`LoopUsageError` and `FlowUsageError`, `en` and `pt-BR`: exact `lines`, claim on `a` only, no hold). A hold the line already had stays unchanged: `unreadable-line AC-1 a tick keeps the hold a line it leaves already had`. A line taken over from its pushed branch: `unreadable-line AC-1 a tick leaves a line it has just taken over from its pushed branch and cannot read`. Same reason as the board: `unreadable-line AC-1 status --board and the tick give the same reason for the same unreadable line`. Real run: lines 4-17 (`pt-BR`, `claims=["good-change"] holds=[]`, the entry names `broken-change` and the error) and lines 19-30 (`en`, `claims=[] holds=[]`). The real run used one kind of failure (a schema with no flow); it did not exercise the take-over path, a line with an earlier hold, or a second kind of error, which only the tests cover | pass |
| AC-2 | The tick goes on to the next ready item and claims it; with no other ready item it prints `claim: null` with those `lines` and exits 0 | Next item claimed: the four `... claims the next one` tests of AC-1, and the real run lines 4-17 (`claim.change` `good-change`, `exit=0`). No other ready item: `unreadable-line AC-2 a tick whose only ready line cannot be read claims nothing and says why` (exit 0, `claim: null`, `lines`, no claim or hold), and the real run lines 19-30 (`claim: null`, `why: ready`, `exit=0`). Headless tick session with the lone line, lines 34-40: it showed the entry and ended the turn (`success`, 6 turns). Session with a second line, lines 42-45: it showed the entry, then was capped at 4 turns, so the drive of `good-change` is not part of the run | pass |
| AC-3 | Any other error of that read still stops the tick with exit 3 and that error, with no claim written | Test only: `unreadable-line AC-3 a tick stops with another error of the line it is about to claim, with no claim` (a `TypeError`: exit 3, the error's text in the output, `claims` empty). The real run did not exercise this | pass |
| AC-4 | A tick that leaves no line prints the same JSON as before, with no `lines` key; an unreadable line queued behind the claimed one is not read | Test only: `unreadable-line AC-5 a conducted run and its tick with an unreadable line work as with it readable` (queue `a`, `x`: no `lines` key with `x` readable or unreadable, the same record line and claim, only `a` claimed, no hold, and the openspec double records no new read of `x` during the tick). The rest of the tick's JSON is covered by the suite's earlier tick tests, green in the own-files run; no test compares the whole reply with one of the base. The real run did not exercise a tick that leaves no line | pass |
| AC-5 | The `### A tick` part of the devkit skill says to show each entry of `lines` as printed | Test: `unreadable-line AC-5 step 1 of a tick shows each entry of lines as printed` (the rule of step 1 that names `lines` holds `each entry` and `as printed`). Real run: both headless tick sessions (lines 37 and 44) wrote the entry identical to the command's `pt-BR` text (line 13). Before the sentence said "character for character", the lone-line session rewrote part of the entry (lines 47-48). Each case has one session run after the change of wording, which does not show that a model never rephrases it | pass |

### Not exercised by the real run

- AC-3 (another error) and AC-4 (a tick that leaves no line, and a line behind the claimed one): tests only.
- The take-over path of AC-1 (a line taken over from its pushed branch): tests only.
- The drive of the claimed change after the entry is shown: outside the run.
