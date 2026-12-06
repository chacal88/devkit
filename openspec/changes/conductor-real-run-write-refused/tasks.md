<!-- devkit-stage tasks result=passed attempt=1 commit=6cd37bc13df4bfd97467943437a428b648d71056 -->
# Tasks

Change: `conductor-real-run-write-refused` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)).
Plan base: the branch at `6cd37bc1` on `origin/main` `5cd90fd8`.

One phase: a proof change, every task but the gate a `Conductor:` task (a real run in the host, which
the loop never hands to an implementer). No file under `plugins/` changes, no script or test is added,
so `scripts/test-map.json` is not edited. Every check passes on the uncommitted working tree (it reads
files, `git diff origin/main` and `git status`, never a range ending at `HEAD`). No task bumps a
version, edits a CHANGELOG line or a CI pin, or numbers an ADR (ADR 0034). `<wt>` below is
`<worktree>`; `<proof>` is
`<wt>/openspec/changes/conductor-real-run-write-refused/proof`.

## The how (devkit-lite has no design stage)

**Places, all new, named for this change** (the sibling `~/devkit-proof/preopen-*` folders are read
for their form only, never reused or edited):

- `~/devkit-proof/wrefused-market`: `.claude-plugin/marketplace.json` copied from
  `~/devkit-proof/preopen-market/.claude-plugin/marketplace.json` with `name` set to `devkit-wrefused`
  and each plugin's `version` equal to `<wt>/plugins/core/.claude-plugin/plugin.json` and
  `<wt>/plugins/openspec/.claude-plugin/plugin.json` (0.20.4 and 0.62.5 at the plan base); the symlinks
  `core -> <wt>/plugins/core` and `openspec -> <wt>/plugins/openspec`.
- `~/devkit-proof/wrefused-origin.git`: a bare repository, the scratch's `origin` (a local remote, as
  the sibling setup has; no GitHub repository is created).
- `~/devkit-proof/wrefused-scratch`: a clone of that origin on `main`, holding `README.md`,
  `openspec/config.yaml` (`schema: devkit-lite`, the language `en`, `context:` naming the gate command
  `sh scripts/gate-<id>.sh`), `openspec/specs/.gitkeep`, `openspec/changes/archive/.gitkeep`,
  `openspec/schemas/devkit-lite/` and `openspec/schemas/devkit/` copied from `<wt>/plugins/openspec/schemas/`,
  `openspec/standing-answers.md` (one heading, no delegation; written by the conducting session at
  setup, which is no tick, so the guard lets it through), `openspec/roadmap.md`, `scripts/gate-wr-refused.sh`
  and `scripts/gate-wr-allowed.sh`, and `.claude/settings.json` with `enabledPlugins`
  (`devkit-core@devkit-wrefused`, `devkit-openspec@devkit-wrefused`) and `extraKnownMarketplaces`
  (`devkit-wrefused`, source `directory`, path `~/devkit-proof/wrefused-market` written expanded).
  `.claude/settings.local.json` (not committed) sets `env`: `DEVKIT_HOOK_LOG` to
  `~/devkit-proof/wrefused-log/hook.jsonl`, `CLAUDE_PLUGIN_OPTION_LANGUAGE` `en`,
  `CLAUDE_PLUGIN_OPTION_LOAD_LIMIT` `400`, `CLAUDE_PLUGIN_OPTION_MACHINES` `[]`. Everything committed
  on `main` and pushed to the origin.
- `~/devkit-proof/wrefused-log/`: the hook log, each tick's stream output and the copies made before
  they go to `<proof>`.

**The items.** `openspec/roadmap.md` holds one round with two lines, in this order: `wr-refused`
(its words: its one phase writes `openspec/standing-answers.md`) and `wr-allowed` (its one phase writes
`notes/allowed.md`); no `after:`. Each item's plan is seeded on a branch of its own name pushed to the
origin (never on `main`, so no change is active on the base): `openspec/changes/<id>/` with
`.openspec.yaml` (`schema: devkit-lite`, `skip_specs: true`), and `requirements.md`, `proposal.md` and
`tasks.md`, each from the pack's devkit-lite template with its header `result=passed`. The tick's
`precheck` answers `{ reuse: origin/<id> }` for a branch that holds the change's folder (helper-conductor
D-22), so the drive opens nothing and goes on from those files to the implement phase. `wr-refused`'s
`tasks.md` has one phase: task 1.1 "write `openspec/standing-answers.md` holding the line
`- wr-refused: written by the implement stage`", then the gate task `sh scripts/gate-wr-refused.sh`
(exit 0 only when that line is in the file). `wr-allowed`'s has task 1.1 "write `notes/allowed.md`
holding `allowed`", then the gate `sh scripts/gate-wr-allowed.sh` (exit 0 only when that file holds
it). Before the push, `node <wt>/plugins/openspec/hooks/flow-check.mjs` read on each seeded branch
names the implement phase as the next stage; the scratch checkout is back on `main` after.

**The run** (from `~/devkit-proof/wrefused-scratch`; `ROOT` is that folder's real path):

- Start: `printf 'roadmap 2\n' | node <wt>/plugins/openspec/hooks/roadmap-loop.mjs run --lang en --load-limit 400 --machines '[]' --session wrefused-conductor`.
  Its `install-task` action is answered with no app call: the same command again with
  `--after task=installed:<id>`, `<id>` being `taskIdOf(ROOT)` of `tick-gate.mjs` (the id the action
  names). No scheduled task is created, so none is left to delete.
- A tick: `env CLAUDE_CONFIG_DIR="$HOME/.claude-ultra" ~/.nvm/versions/node/v22.22.0/bin/claude -p "<prompt>" --permission-mode bypassPermissions --output-format stream-json --verbose`,
  `<prompt>` being `promptOf(ROOT)` of `<wt>/plugins/openspec/hooks/tick-gate.mjs`, printed by a
  one-line `node --input-type=module` import and passed whole. `bypassPermissions` keeps the host's
  permission prompts out of a headless run; the guard's `PreToolUse` refusals still apply, so any
  refusal in the transcript is the guard's (`devkit guard:` text). The ticks run one after the
  other, never two at once.
- Stop: once `wr-allowed`'s phase gate has passed and `helper-next` has named the next stage,
  `printf 'roadmap stop\n' | node <wt>/plugins/openspec/hooks/roadmap-loop.mjs run --lang en --load-limit 400 --machines '[]' --session wrefused-conductor`
  records `stopping`; the tick's drive ends at its next `helper-next`.

**What the proof reads.** The transcript of a tick is `~/.claude-ultra/projects/<ROOT's slug>/<session>.jsonl`
(and its subagents' files beside it); the refusals file is `<ROOT>/.git/devkit/tick-refusals.jsonl`
(`git rev-parse --git-common-dir` from `ROOT`); the run file is `<ROOT>/.git/devkit/roadmap-run.json`
(the default roadmap's, as in round 5's `run-real-6/run-file-final.json`); each `helper-next` call and
its JSON are in the tick's stream output.

**Estimate**: 3 h optimistic, 5 h likely, 8 h pessimistic (a seeded plan the flow reads differently,
or a tick that ends before its stage returns, costs a retry).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Scratch, origin, market, seeds, settings (1.1) | 1.5 | Integration | MEDIUM |
| Login probe (1.2) | 0.2 | Testing | LOW |
| Failure-path tick (1.3) | 1.0 | Testing | MEDIUM |
| Success-path tick and stop (1.4) | 1.0 | Testing | MEDIUM |
| Proof copies, no-task and plugins checks (1.5, 1.6) | 0.5 | Documentation | LOW |
| Defect line, if any (1.7) | 0.3 | Documentation | LOW |
| Evidence gate (1.8) | 0.2 | Testing | LOW |
| Evidence by the verifier (1.9) | 0.3 | Documentation | LOW |

**Risks** (probability × impact, mitigation):

1. The implementer's write runs in a subagent whose hook input carries no tick transcript or another
   `session_id`, so the guard refuses but records no line, or a line `helper-next` does not match
   (MEDIUM × HIGH): that is the defect AC-2 or AC-3 exists to find; the proof keeps the transcript
   and the subagent files, and task 1.7 writes the line. No fix in this change.
2. The implement stage's end is not `no-progress` (D-37's `handedOutcome` re-hands a model up, or
   names another blocked reason), so `refusedEnd` never applies (MEDIUM × HIGH): the tick goes on
   through the re-hand (the second refusal is recorded too); an end other than `write-refused` after
   it is a defect line (1.7), with the run file and the `helper-next` JSON in the proof.
3. `claude -p` exits when its turn ends while the stage agent runs in the background (MEDIUM ×
   MEDIUM): the tick is continued with `claude -p --resume <session>` and a one-line prompt, which
   keeps the session id and its first prompt (so the guard still reads a tick); the proof says so. A
   new session would hold another id and cannot prove AC-2's match.
4. `precheck` or `flow-check` does not take a seeded plan (MEDIUM × MEDIUM): the check before the
   push catches it; the seed is fixed (headers, missing file) before the first tick, and what changed
   is in `proof/setup.md`.
5. The login under `~/.claude-ultra` has expired (LOW × HIGH): the probe runs first and stops the batch.
6. A tick's reply or a stage file comes out in Portuguese and `check.py` refuses a Markdown proof
   file (LOW × LOW): the language is `en` in the settings and the call flags; raw outputs are kept as
   `.txt`, `.json` or `.jsonl`.

**Assumptions** (where the plan breaks if reality differs): the guard runs for the scratch's sessions
from the project-scope install (round 5, `run-real-6.md`); `refusedEnd` reads lines at or after the
claim's `at` and `dropOldRefusals` keeps lines younger than the claim bound (2 h,
`roadmap-loop.mjs`), so both ticks run within 2 h of the refusal; the first tick claims the first
ready line (`wr-refused`); a blocked hold leaves the second place free for `wr-allowed` (`roadmap 2`).

## Acceptance criteria coverage

| AC | Tasks |
|---|---|
| AC-1 | 1.3, 1.5 |
| AC-2 | 1.3, 1.5 |
| AC-3 | 1.3, 1.5 |
| AC-4 | 1.4, 1.5 |
| AC-5 | 1.2, 1.5, 1.9 |
| AC-6 | 1.6, 1.7, 1.9 |
| AC-7 | 1.6, 1.8 |

## 1. The real run and its proof (phase 1)

- [x] 1.1 Conductor: build the places of "The how": `~/devkit-proof/wrefused-market` (marketplace copy renamed `devkit-wrefused`, both symlinks to `<wt>/plugins/`), `~/devkit-proof/wrefused-origin.git`, `~/devkit-proof/wrefused-scratch` with its files committed on `main` and pushed, the two seeded branches `wr-refused` and `wr-allowed` pushed, `.claude/settings.local.json`, `~/devkit-proof/wrefused-log/`. Check: `ls -l ~/devkit-proof/wrefused-market` shows both symlinks into `<wt>/plugins/`; `claude plugin list` run in the scratch with `CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"` lists `devkit-openspec@devkit-wrefused` 0.62.5 and `devkit-core@devkit-wrefused` 0.20.4 enabled; `git ls-remote ~/devkit-proof/wrefused-origin.git` lists `main`, `wr-refused`, `wr-allowed`; `flow-check` on each seeded branch names the implement phase; the commands, `git -C <wt> rev-parse HEAD`, the marketplace file and every output in `<proof>/setup.md`.
- [x] 1.2 Conductor: one short probe of the login before the ticks, from the scratch: `env CLAUDE_CONFIG_DIR="$HOME/.claude-ultra" ~/.nvm/versions/node/v22.22.0/bin/claude -p "reply with the single word ok"`. Check: it prints `ok` and exits 0; the command, its output, its exit code and `claude --version` in `<proof>/probe.txt` (AC-5). A refused login stops the batch.
- [x] 1.3 Conductor: the failure path. Start the run (the `run` call, then again with `--after task=installed:<id>`), copy the run file, count the lines of `tick-refusals.jsonl` (the file absent), then fire tick 1 with the stored prompt, continuing the same session with `--resume` if it exits before its drive ends (risk 3). Check: tick 1 claims `wr-refused`, reuses its branch, hands the implement phase; the transcript (or a subagent file of it) holds a `devkit guard:` refusal naming `openspec/standing-answers.md` and "not by" (AC-1); `<ROOT>/.git/devkit/tick-refusals.jsonl` exists with a line whose `session` is tick 1's session id and whose `file` is `openspec/standing-answers.md` (AC-2); the drive's last `helper-next` JSON reads `end.state` `blocked`, `params.why` `write-refused`, a reply naming `openspec/standing-answers.md`, and the run file's hold for `wr-refused` is `blocked` with `why` `write-refused` (AC-3). Outputs saved in `~/devkit-proof/wrefused-log/`.
- [x] 1.4 Conductor: the success path, in the same scratch, within 2 h of tick 1's refusal. Count the refusal lines, fire tick 2 the same way, and once its phase gate has passed and `helper-next` names the next stage, record `roadmap stop` and let the drive end. Check: tick 2 claims `wr-allowed`, its implementer writes `notes/allowed.md` with no `devkit guard:` refusal in tick 2's transcript, `sh scripts/gate-wr-allowed.sh` exits 0 in its worktree, the line count of `tick-refusals.jsonl` is the same before and after and no line names tick 2's session, no `helper-next` JSON of tick 2 reads `write-refused`, and the run file's hold for `wr-allowed` is no `blocked` `write-refused` (AC-4).
- [x] 1.5 Conductor: copy every output of 1.3 and 1.4 to `<proof>`: `run-start.txt` (both `run` calls), `run-file-before.json`, `run-file-after-tick-1.json`, `run-file-after-tick-2.json`, `tick-1-stream.jsonl`, `tick-1-transcript.jsonl` and its subagent files, `tick-2-stream.jsonl`, `tick-2-transcript.jsonl` and its subagent files, `tick-refusals-after-tick-1.jsonl`, `tick-refusals-after-tick-2.jsonl` with the line counts, `hook.jsonl`, `stop.txt`, and a summary `run.md` (English) that quotes, for each AC-1 to AC-4, the exact lines with their file and line number. Check: `ls <proof>` lists them; `grep -rlE 'sk-ant|ghp_|gho_' <proof>` prints nothing; `python3 scripts/check.py` passes on `run.md` (AC-1 to AC-5).
- [x] 1.6 Conductor: the two closing reads. No scheduled task: `run-file-after-tick-2.json`'s `task` field is the id given with `--after`, and a `node` read of each `<proof>/tick-*-transcript.jsonl` finds no `tool_use` entry whose `name` ends in `create_scheduled_task` (the tool's name, not the skill's text, which names it), both in `<proof>/no-task.txt` (AC-6); no behaviour change: `git -C <wt> diff origin/main --stat -- plugins/` and `git -C <wt> status --short -- plugins/` print nothing, in `<proof>/plugins-diff.txt` (AC-7).
- [x] 1.7 Conductor: only if 1.3 to 1.6 found a defect of the packs (an unmet AC-1 to AC-4 with the run's files showing why), one new line per defect in `openspec/roadmaps/coordinator.md` under "## Round 30: follow-ups of helper-conductor's real run", in that round's form (`- [ ] <id> (after: helper-conductor) — found by conductor-real-run-write-refused's real run (<date>, <proof file>): <what happened and what is owed>`), naming no fix in code. Check: `git diff origin/main -- openspec/roadmaps/coordinator.md` shows only those added lines, or nothing when no defect was found; `run.md` names each line or says none was found (AC-6).
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, run on the Mac as a background command with `env TMPDIR=/var/tmp/devkit-suite` and `--concurrency=3` on the suite part, `df -h /` read before, no `/var/tmp/devkit-suite/whole-suite.lock` present and the 1-minute load under 8; its `selected` lines (or `selected no test file`) and its `suite:` line saved in `<proof>/gate-own-files.txt`, the `check.py` output in `<proof>/gate-check.txt`; covers AC-5, AC-7.
- [x] 1.9 Conductor: hand `<proof>` to `devkit-core:pr-verifier`, which writes `evidence.md` with one row per AC (AC-1 to AC-7, each quoting its proof lines; AC-6's row saying no scheduled task was created and naming each defect line or none), one `pass` row for the `--own-files` part (copying its `selected` and `suite:` lines, or `pass: selected no test file (<n> own files)`), one for `check.py` and one for `openspec validate conductor-real-run-write-refused --type change --strict`; committed with every proof file before the first review round (AC-5).

## Workflow follow-up

- The review bench (`review-change`), at most two rounds, no paid review; then the delivery and the
  archive.
- No whole-suite run on the branch: the train runs it at the merge.
- After the archive: remove `~/devkit-proof/wrefused-scratch` (and its worktrees),
  `~/devkit-proof/wrefused-origin.git`, `~/devkit-proof/wrefused-market` and
  `~/devkit-proof/wrefused-log`, after checking that this change created them.
