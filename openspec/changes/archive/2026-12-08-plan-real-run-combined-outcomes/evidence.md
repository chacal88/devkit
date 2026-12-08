<!-- devkit-stage evidence result=passed attempt=1 commit=07f2c278da6e0025e6029e172b28f4c025d6533f -->
Commit: 07f2c278da6e0025e6029e172b28f4c025d6533f

# Evidence: plan-real-run-combined-outcomes

## Verification

Date: 2026-12-07. Code verified: `07f2c278`. The only difference from `38b2ebea` (the last code commit) is
`openspec/changes/plan-real-run-combined-outcomes/merge-check.json` (`git diff --stat 38b2ebea HEAD`: 1 file,
7 insertions), so the gates run on `38b2ebea` cover this commit. The gate outputs and the real runs below were made
by the conducting session; this stage read them from `proof/` and ran no suite.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.5 | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`; 36 `selected` lines (e.g. `selected plugins/openspec/hooks/deliver-check-records.test.mjs by plugins/core/agents/plan-readiness-reviewer.md, plugins/core/skills/plan-readiness-review/SKILL.md, plugins/openspec/hooks/deliver-check-records.test.mjs`); `suite: 36 files, 2131 tests, 2127 pass, 0 fail, 161.5s, concurrency 10`; `proof/gate-1.5.txt` |
| 1.5 | `python3 scripts/check.py` | pass: `check.py exit 0`, `all checks passed` (`proof/gate-1.5.txt` lines 40-41); `proof/gate-2.7.txt` repeats `all checks passed` |
| 2.7 | `node scripts/test-suite.mjs --own-files` | pass: 36 `selected` lines (same selection as 1.5, e.g. `selected plugins/openspec/hooks/test-map-skills.test.mjs by scripts/test-map.json`); `suite: 36 files, 2131 tests, 2127 pass, 0 fail, 161.7s, concurrency 10`; `proof/gate-2.7.txt` |
| 2.7 | `python3 scripts/check.py` | pass: `all checks passed` (`proof/gate-2.7.txt`, section `g-check`) |
| 2.7 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` and `.compozy/: 28 files match kit-manifest.json and 21 agents match their templates` (`proof/gate-2.7.txt`, section `g-agents`) |
| 2.7 | `python3 scripts/gen-catalog.py --check` | pass: no output in `proof/gate-2.7.txt` (section `g-cat`); re-run by this stage on `07f2c278`: exit 0 |
| 2.7 | `claude plugin validate .` | pass: `✔ Validation passed` (`proof/gate-2.7.txt`, section `g-val`) |

Note: the two selective runs print the same `selected` list and the same count of 2131 tests, 2127 pass, 0 fail; the
2131 against 2127 difference is not explained by the output (no skip or cancel line was recorded). Neither run
reports a failing test.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A plan with an ordering rule and a real run for each outcome but none for both gets NEEDS-REVISION with a `Mandatory before implementation` finding naming the rule and asking for one combined real-run case | Real run R2 (`proof/R2-run.txt`, `proof/R2-readiness.md`, `proof/checks.txt`): one `Agent` call to `devkit-core:plan-readiness-reviewer`, 0 permission denials; header `<!-- devkit-stage readiness result=failed attempt=1 commit=fa7b7ddb... -->`, status NEEDS-REVISION; section 9 holds the finding `` `docs/changes/badge-cli/tasks.md:9` and the table at `tasks.md:13-18` — the ordering rule "`held` wins over `late`" has no real-run case that holds both outcomes `` and asks for a case C (`held-late.json`, expected `held`). Text pin: T1 red without the skill paragraph (`proof/1.1-red-T1.txt`: `exit 1`), green with it (`proof/1.1-green.txt`: `exit 0`); mutations M1 and M2 each red (`proof/1.4-mutation-M1.txt`, `proof/1.4-mutation-M2.txt`: `exit 1`) | pass |
| AC-2 | A plan whose ordering rule has a combined real-run case gets no finding about that rule | Real run R1 (`proof/R1-run.txt`, `proof/R1-readiness.md`, `proof/checks.txt`): same call shape, 0 denials; header `result=passed`, status APPROVED; finding lines naming both `held` and `late`: 0 (`checks.txt`: `finding lines naming both held and late: 0`, of 15 finding lines). Sample plan has case C (`proof/samples/r1/tasks.md` line 17: `held-late.json`, expected `held`) | pass |
| AC-3 | The reviewer agent and its CompozyOS copies carry the rule; `gen-agents.mjs --check` and `check.py` pass | Gate 2.7 rows above: `gen-agents.mjs --check` prints `28 files match kit-manifest.json and 21 agents match their templates`; `check.py` prints `all checks passed`. T2 (agent, template and installed copy point to the rule) pinned by mutations M3 (installed copy item deleted) and M4 (template item deleted), each red with `exit 1` (`proof/2.5-mutation-M3.txt`, `proof/2.5-mutation-M4.txt`); T1 and T2 green (`proof/1.1-green.txt`) | pass |
| AC-4 | No behaviour changes for plans that state no ordering rule | Real run R3 (`proof/R3-run.txt`, `proof/R3-readiness.md`, `proof/checks.txt`): the sample plan has a `late`/`ok` badge and no ordering rule (`proof/samples/r3/tasks.md` line 7). The review returned NEEDS-REVISION for other reasons (missing-argument case, malformed input, boundary `due` equal to `<today>`: `checks.txt` lines of section R3) and had 0 finding lines matching ordering, both outcomes, together, combined or at once, of 17 finding lines. The review also ran with the unchanged agent flow: 1 `Agent` call, 0 permission denials, only `readiness.md` added (`proof/R3-status-after.txt`). Reading limit: "no behaviour changes" is shown here for one such plan; the change adds one sentence to the skill and one item to the agent and removes no line (task 1.2 and 2.2 checks) | pass |

### Real runs

Command of every run (`proof/checks.txt`): `CLAUDE_CONFIG_DIR=<home>/.claude-ultra claude -p --model sonnet --plugin-dir <worktree>/plugins/core --allowedTools "Agent Bash Read Write Glob Grep Skill" --output-format stream-json --verbose < prompt-r.txt`, no permission denial, no bypass mode.

| Case | Plan | Pass condition (`proof/checks.txt`) | Result |
|---|---|---|---|
| probe | none | `system`/`init` lists devkit-core under `<worktree>/plugins/core` and the agent `devkit-core:plan-readiness-reviewer` (`proof/probe.txt`) | pass |
| R1 | rule `held` over `late` with case C | status APPROVED, header `result=passed`; status after lists only `?? docs/changes/badge-cli/readiness.md`; 0 finding lines naming both outcomes | pass: APPROVED, header `result=passed attempt=1`, 15 finding lines, 0 naming `held` and `late`; `proof/R1-readiness.md`, `proof/R1-run.txt`, `proof/R1-status-after.txt` |
| R2 | same rule, no case C | status NEEDS-REVISION, header `result=failed`; only `readiness.md` added; at least 1 finding naming `held`, `late` and both/together/combined/at once | pass: NEEDS-REVISION, header `result=failed attempt=1`, 16 finding lines, 1 naming the rule and asking for a combined case; `proof/R2-readiness.md`, `proof/R2-run.txt`, `proof/R2-status-after.txt` |
| R3 | no ordering rule | only `readiness.md` added; 0 finding lines on ordering or combined outcomes | pass: NEEDS-REVISION for other findings, header `result=failed attempt=1`, 17 finding lines, 0 on ordering; `proof/R3-readiness.md`, `proof/R3-run.txt`, `proof/R3-status-after.txt` |

`proof/` holds no home path or hostname (grep for `/Users/` and the account name printed nothing).

## Workflow follow-up

- The `check` job (selective mode on the change's own files) and the `devkit-reviews` check are proven only by the
  pull request's CI; the train runs the whole suite on real git. Neither is a criterion of this change.
- After the reviews the delivery numbers the release from `release.md`; the archive syncs
  `specs/stage-deliverables/spec.md` after the train merges.

Outcome: verified.
