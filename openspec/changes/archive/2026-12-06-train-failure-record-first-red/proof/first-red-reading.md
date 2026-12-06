# First red train with a report: train 67

Read from `openspec/trains/67.md` and `openspec/trains/67/change-kit-manifest-stale-digest__plugins.compozy.kit.scripts.gen-agents.test.mjs.tap` only; the head `6e804501932255ca328a37e2908139433190613a` was not checked out and nothing was rerun.

`grep -n "^not ok" openspec/trains/67/*.tap` gives four lines (39, 186, 227, 280); `67.md` line 115 reads `suite: 87 files, 5218 tests, 5210 pass, 4 fail`, and its `### Failing tests` section (line 118) names four, all in `plugins/compozy/kit/scripts/gen-agents.test.mjs`.

| # | Test name (record) | First error line (record) | TAP line | Found |
| --- | --- | --- | --- | --- |
| 1 | `compozy-agents check: the repository is up to date` | `.compozy/agents/change-planner/AGENT.md: kit-manifest.json records sha256:92e2…, the file is sha256:4e7e…` | `not ok 7` (39) | yes |
| 2 | `kit-manifest-stale-digest AC-2 an installed agent that differs from its template exits 1 naming the role and the installer` | `Expected values to be strictly equal:` with the actual output listing the three stale digests plus the spec-reviewer line | `not ok 28` (186) | yes |
| 3 | `kit-manifest-stale-digest AC-2 an installed agent with no manifest entry exits 1 naming the role` | same strict-equal error, actual output listing the three stale digests plus `kit-manifest.json has no entry for the agent adr-author` | `not ok 30` (227) | yes |
| 4 | `kit-manifest-stale-digest AC-3 this repository passes and says its installed kit matches` | the three stale-digest lines, `1 !== 0` | `not ok 34` (280) | yes |

## Verdict

Found, for all four: the record names each failing test and its error, with the file and the line of the assertion, and the TAP file holds the same four. The cause (the change's head left three installed agents with stale manifest digests) reads from the record alone.

## Gap

The record prints the run's output tail first: 79 `pass` lines (`67.md` lines 36-114) before the `suite:` line and the failing tests (line 118), so the reader scrolls past passes to reach the failures. Nothing is missing; it costs reading time. Recorded as the roadmap line `train-record-failures-first` in `openspec/roadmaps/train.md`.
