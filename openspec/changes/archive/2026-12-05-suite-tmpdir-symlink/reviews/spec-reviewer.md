Verdict: approved
Commit: 1d9e2d248c3eb6427021b51227c30e18510c78b7

## Spec review — suite-tmpdir-symlink

### Findings

In-scope specs: openspec/specs/change-coordination/spec.md (the token budget requirements, whose stop at the cap the edited case exercises), openspec/specs/change-delivery/spec.md (release note requirements). The change sets `skip_specs: true` and has no delta; the acceptance criteria of its `requirements.md` are the change-level baseline. ADR 0026 decision 4 (a resolved `TMPDIR` per file) was read as the cited decision.

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1 `symlinked-tmpdir-case` | covered (`proof/verify-lone-case.txt`, first section; red run in `proof/before-symlinked.txt`) |
| AC-2 `real-tmpdir-case` | covered (`proof/verify-lone-case.txt`, second section) |
| AC-3 `whole-file-both-tmpdirs` | covered (`proof/verify-whole-file-symlinked.txt` and `proof/verify-whole-file-resolved.txt`: 165 of 165) |
| AC-4 `no-behaviour-change` | covered (over `plugins` and `scripts` the diff is the one test file) |
| change-coordination: The loop stops at the budget between hand-offs | covered, unchanged (the case still asserts exit 1, the two first output lines, the end state and its reason) |
| change-coordination: The budget stop says how to go on | covered, unchanged (the reported path stays the absolute one the loop already gave) |
| change-delivery: A change with neither a note nor a bump of its own is refused (scenario "A note that releases nothing") | covered (`release.md` states `packs: []`) |
| change-delivery: A change with a release note leaves the release lines as the base has them | covered (no release line in the diff) |

Spec review — pass. Full coverage; no scope creep.

### Checks made
- The diff outside the change folder is one comment line and one assertion line in `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, as H-2 of `tasks.md` states; `realpathSync` was already imported; `locate` of `change-loop.mjs` resolves the root of a worktree and of the current checkout, as the new comment says.
- `git diff --name-only 1355d22b HEAD` over `change-loop.mjs` and `scripts/test-map.json` lists nothing, as `evidence.md` claims.
- The selective gate has its own `pass` row with the `suite:` line and names the proof file that holds the `selected` lines.
- The deviations in `evidence.md` agree with `proof/planner-deviation.md`; the acceptance rows rest on the verification runs at `da11c887`.
- No test was run in this review, as the round requires. The long proof outputs were read through their headers, summary, failure and exit lines, not line by line.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
