Verdict: approved
Commit: 0b4a6add98b5247378367bade3dd5b9848bb742c

## Quality review — tick-skips-unreadable-line (round 1)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1769 — When the only ready line is unreadable the tick prints `claim: null, why: "ready"` (proof/real-run.txt, lone-line run), a reason that says the opposite of what happened; no code reads `why` here and the skill keys on `claim` and `lines`, so optionally print `nothing-ready` when `lines` is not empty.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1737-1745 — A line taken over and then left unread keeps its new worktree with no claim, so later ticks find it `open` here and skip `remoteVerdict` even if another machine has claimed the released branch meanwhile; the open-folder skip predates this change, so optionally note it in the proposal's limits or a follow-up.
- [nit] docs/openspec-flow.md:333 — The description of what `tick` prints (a sweep action, an end, a claim, or nothing to claim) does not mention that it leaves a line it cannot read and names it in `lines`; add one clause.
- [nit] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:508 — The spec delta promises one `lines` entry for each line left, but every test leaves exactly one line; a case with two unreadable lines would pin the accumulation.
- [nit] openspec/changes/tick-skips-unreadable-line/evidence.md:35-36 — AC-3 and AC-4 carry test-only proof; this review ran both for real on scratch projects (output in the sections below) and they behave as claimed, so the rows could cite that kind of run.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:718-732 — `readNext`/`readAction` state the usage-error rule once and replace three hand-written try/catch copies in `collectRoadmap`, so the board and the tick cannot disagree on what unreadable means, with behaviour kept at each former call site (including no unplaced stand-in for other roadmaps' lines).
- [praise] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:483-551 — The tests cover both error classes in both languages, a pre-existing hold, the take-over path, the non-usage error and the equality of the board's and the tick's reason, with a guard that the injected openspec was really called.

### Architecture and tasks
- Owner of the rule: `roadmap-loop.mjs`, one place; no new message key (`line.unreadable` reused).
- Tasks checked against code: 1.1 to 1.3 present in the diff; 1.4: the files are in the 81-file own-files run except `tick-gate.test.mjs` and `request-file.test.mjs`, which this review ran alone (82/82 and 28/28 pass); 1.5: `proof/real-run.txt`; 1.6: `proof/own-files.txt` (81 files, 5503 pass, `check.py` exit 0). `git diff --stat 7b685b8e HEAD` lists only files of the change folder, as `evidence.md` says.
- No suite and no `--own-files` gate was run by this review.

### Acceptance with real output
- AC-1, AC-2: `proof/real-run.txt` (unreadable line first and alone, `en` and `pt-BR`, two tick sessions).
- AC-3: run by this review on a scratch project (`x` first, its `requirements.md` a directory): `{"version":1,"error":"EISDIR: illegal operation on a directory, read", ...}`, `exit=3`, run file `"claims":{}`.
- AC-4: same two readable lines, `tick` from `origin/main` and from this branch print the same JSON (`claim.change` `a`, no `lines` key, `exit=0`). With `x` broken as above but queued behind `a`, the tick claims `a` with `exit=0` and no `lines`, so `x` was not read (read first, it exits 3).
- AC-5: the step 1 sentence in `plugins/openspec/skills/devkit/SKILL.md` and the two tick sessions of the real run.

### Summary
- 5 findings (0 blocking, 0 important, 5 nit) + 2 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
