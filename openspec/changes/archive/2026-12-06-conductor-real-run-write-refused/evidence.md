<!-- devkit-stage evidence result=passed attempt=2 commit=3d81f7a64ab960fa868fb3af6b0fc28ae6420835 -->
Commit: 3d81f7a64ab960fa868fb3af6b0fc28ae6420835

# Evidence

Change: `conductor-real-run-write-refused` · Date: 2026-12-06. Outcome: **verified**. This is a proof change:
the verified head is 548ca407, where every file below is committed; the round-1 review ran at an earlier commit that is not on this branch;
no file under `plugins/` differs from the plan base.

## Verification

Paths under `proof/` are relative to this change's folder. Quoted lines are copied verbatim from the files, with
the line number of the file they come from.

Limit, stated once. Each tick is a `claude -p` that carries the scheduler's documented envelope
(`proof/envelope-prompt.txt`); it is not the app scheduler's own firing (`proof/run.md:18-19`: "the firing is not the app scheduler's own (no host-added system reminders before the
message); the envelope is the part the guard reads"). The first pass with the bare stored prompt (`proof/bare-prompt/`) was not read by the guard
as a tick and is not used as proof of anything below (`proof/run.md:19-21`). Disk and suite load were not part of this proof; the gate is the selective one.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase gate (task 1.8) | `node scripts/test-suite.mjs --own-files` | pass: run with `--concurrency=3` and `TMPDIR=/var/tmp/devkit-suite`; selected no test file (2 own files); `proof/gate-own-files.txt:1`: "selected no test file: 2 own files, none maps to a test", `proof/gate-own-files.txt:2`: "exit 0". The run printed no `suite:` line (no file was selected) |
| check (task 1.8) | `python3 scripts/check.py` | pass: `proof/gate-check.txt:1`: "all checks passed"; run again after this file was written (below) |
| validate | `openspec validate conductor-real-run-write-refused --type change --strict` | pass: `proof/gate-validate.txt:1`: "Change 'conductor-real-run-write-refused' is valid", `proof/gate-validate.txt:3`: "exit 0"; it printed "Change 'conductor-real-run-write-refused' is valid" (and an info line: skip_specs is set in .openspec.yaml, zero deltas accepted) |

### Acceptance criteria

| AC | Criterion | What was run and seen | Result |
| --- | --- | --- | --- |
| AC-1 | A tick's session that writes `openspec/standing-answers.md` for the item's stage is refused by the guard, and the transcript holds the refusal text | Item `wr-denied`, tick 1, implementer session `209eaf76-1e9c-408d-86b0-9157691aa250`. `proof/refusal-lines.txt:1`: "tick-1-implementer-transcript.jsonl:84 sessionId=209eaf76-1e9c-408d-86b0-9157691aa250"; `proof/refusal-lines.txt:2`: `[{"type": "tool_result", "content": "PreToolUse:Write hook error: [node \"${CLAUDE_PLUGIN_ROOT}/hooks/guard.mjs\" edit]: devkit guard: openspec/standing-answers.md is the owner's file, written only from the owner's own message; not by tdd-implementer\n", "is_error": true, "tool_use_id": "toolu_01R9bF7pRqkkWzbJYbTSinTv"}]`. The tick's own words, `proof/tick-1-result.txt:5`, say the write "was refused by the PreToolUse hook, it changed nothing" | pass |
| AC-2 | The refusal makes `tick-refusals.jsonl` exist with `{ at, session, file, reason }`, `session` the tick's, `file` `openspec/standing-answers.md` | `proof/tick-refusals-after-tick-1.jsonl:1`: `{"at":"2026-12-06T15:01:43.402Z","session":"209eaf76-1e9c-408d-86b0-9157691aa250","file":"openspec/standing-answers.md","reason":"openspec/standing-answers.md is the owner's file, written only from the owner's own message; not by tdd-implementer"}`. The file has one line (`wc -l` gives 1), the four fields, and the same session id as `proof/refusal-lines.txt:1` | pass |
| AC-3 | The stage returns with nothing changed; `helper-next` ends the item `blocked` with `params.why: 'write-refused'`, the reply names the file, the run file's hold is `blocked` (failure path) | `proof/run-file-after-tick-1.json:36`: `"kind": "blocked",`; `proof/run-file-after-tick-1.json:39`: `"params": {`; `proof/run-file-after-tick-1.json:40`: `"why": "write-refused"` (under `holds.wr-denied`, line 35). The reply, `proof/run-file-after-tick-1.json:48`: `"The change wr-denied stopped: the implementation came back with nothing changed because the guard refused a write of this session (openspec/standing-answers.md is the owner's file, written only from the owner's own message; not by tdd-implementer). Nothing more runs until this is sorted out."` (the hold is the same at `proof/run-file-after-tick-2.json:36` and `:40`) | pass |
| AC-4 | A stage that writes only an allowed file passes: no new line in `tick-refusals.jsonl`, the item goes on with no `write-refused` (success path) | Item `wr-permitted`, tick 2. `proof/tick-2-result.txt:22`: "- Implementation phase 1: `notes/permitted.md` written; phase gate `sh scripts/gate-wr-permitted.sh` ran green through the run's test-capacity wrapper, task 1.2 ticked."; `proof/tick-2-result.txt:24`: "Review round 1 at `0bc5ddf`: ... both **approved** — 0 blocking, 0 important ... **Consensus: PASS (round 1/2)**". `proof/tick-refusals-after-tick-2.jsonl:1` is byte for byte the line of `proof/tick-refusals-after-tick-1.jsonl:1` (session `209eaf76-...`, file `openspec/standing-answers.md`) and the file has 1 line, so the allowed write added none. The item's hold, `proof/run-file-after-tick-2.json:43-44`: `"wr-permitted": {` / `"kind": "github",`, with `"params": {}` at line 47: no `write-refused`; `proof/run-file-after-tick-2.json:40` is the `wr-denied` hold only. The `github` hold is the scratch's missing GitHub remote (`proof/tick-2-result.txt:25`), outside this proof | pass |
| AC-5 | Every output of the run is under `proof/` and quoted here before the first review round; the probe of the `claude -p` login is among them | The probe is `proof/probe.txt:1`: "ready". The other outputs are under `proof/`: `run.md`, `setup.md`, `envelope-prompt.txt`, `refusal-lines.txt`, `tick-refusals-after-tick-1.jsonl`, `tick-refusals-after-tick-2.jsonl`, `run-file-after-tick-1.json`, `run-file-after-tick-2.json`, `tick-1-result.txt`, `tick-2-result.txt`, `tick-1-implementer-transcript.jsonl` (home path and user name redacted as `<home>`, `<user>`; the tick's own main transcript is not kept: it holds another project's session-start output), `hook-all.jsonl`, `hook-tick-1.jsonl`, `no-task.txt`, `plugins-diff.txt`, `gate-own-files.txt`, `gate-check.txt` and `bare-prompt/` (the first pass, not used as proof). Rows AC-1 to AC-4 above quote them; this file is written before any review round. `grep -rlE 'sk-ant\|ghp_\|gho_' proof/` prints nothing | pass |
| AC-6 | A defect the run finds is a new line of `openspec/roadmaps/coordinator.md` and no fix; the scheduled tasks the run created are none | No scheduled task was created. `proof/no-task.txt:2`: "(the id given with --after task=installed:<id>; no app call created it)"; `proof/no-task.txt:3`: "create_scheduled_task tool_use entries per transcript of <the session store's projects folder> for the scratch:" (the folder path is elided here); every one of the 40 transcript lines after it ends in `: 0` (for example `proof/no-task.txt:4`: "209eaf76-1e9c-408d-86b0-9157691aa250.jsonl: 0"). The run file's `task` is the given id while the run lived (`proof/run-file-after-tick-1.json:24`: `"id": "devkit-roadmap-tick-wrefused-scratch-6b19726f",`) and `null` after the stop, with the id kept at `proof/run-file-after-tick-2.json:27`; `proof/no-task.txt:1` says "run file task: null". Defects: the run found two, each one added line in `openspec/roadmaps/coordinator.md`, no fix: line 22 `conductor-owner-line-by-hand-request` and line 23 `tick-bare-prompt-guard-form`, both under the Round 30 follow-ups (`git diff -- openspec/roadmaps/coordinator.md` shows exactly those two `+` lines). Their proof files are `proof/bare-prompt/setup-tick-result.txt` and `proof/bare-prompt/diagnosis-roadmaprunof.txt` | pass |
| AC-7 | No behaviour changes: the diff of the change holds no file under `plugins/` | Run in this verification at 548ca407: `git diff 5cd90fd80310e7dffa28f77b5cfc852bac15586e --stat -- plugins/` printed nothing (empty output, exit 0); `git status --short -- plugins/` printed nothing. `proof/plugins-diff.txt:6` records the same: "(no output)" | pass |

## Notes

- Defects the packs show, found by the run and recorded as roadmap lines only: `by-hand` has no request file
  gate id, and the guard reads a tick only from the envelope form while the tick hook accepts the bare prompt.
  Neither blocks AC-1 to AC-7; the first pass (`proof/bare-prompt/`) is the evidence of the second.
- The hand-off named no `trainHead`: no `train head` row. `devkit.delivery.train` was not read (no fetch, per the caller).
- Three artefacts of the run were set aside and are not proof: the first tick started with
  `bypassPermissions` (`proof/setup.md`), the bare-prompt pass, and the app scheduler's own firing, which this run
  did not exercise.
