<!-- devkit-stage retro result=passed attempt=1 commit=9534776ea3a8f328f8a3e921a6c9d65f3d3319bd -->
## Retro: multi-roadmaps

1. Went wrong: the delivery train failed three times on a change that was green on its own branch. First the D-14 pin in `guard.test.mjs` matched the literal `[multi-roadmaps]` placeholder of the ADR line in `openspec/config.yaml`, which the train rewrites to a number at its join; the test passed on the branch and failed only on the train's head. Then, with the pin fixed, `scripts/check.py` failed on the train's head because the train renumbered the ADR file but did not rewrite the links to it inside the change's own files (`proposal.md`). Giving the ADR its number by hand on the branch fixed both, at the price of a new readiness round, a plan re-approval, new evidence and a scoped re-review. The first `--own-files` gate selected the whole suite because `scripts/test-map.json` has no entry for the `devkit` template `config.yaml`, which turned a selective gate into about 20 minutes. Review ended with nits only: a malformed `after:` token dropped silently, a per-id re-read of the run files, long literal text pins, and a hand-written copy of the empty run file in a test.
2. Better next time: a test that pins text the train rewrites (an ADR number, a release version) accepts both the placeholder and the number from its first commit. A change with an ADR takes its number at the plan, not at the join, when no sibling is in flight. A change that touches a file no map entry names adds the entry in the same commit, before its first gate.
3. Remember: whatever the train rewrites at its join is a place a branch-green test can go red.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The train renumbers an ADR but leaves links in the change's own files broken | tooling | followup | project |
| 2 | The status board does not name the roadmap that holds an open change | doc-gap | followup | project |
| 3 | The test map misses the template `config.yaml` and has `roadmap-named.test.mjs` outside the `direct` tier | tooling | followup | project |
| 4 | Review nits: silent `after:` drop, per-id re-read, long text pins, hand-written default run file | process-friction | followup | project |
| 5 | `openspec archive` does not rewrite relative links of the moved folder | tooling | followup | project |
| 6 | A pin on text the train rewrites accepts placeholder and number | bug-class | memory-only | project |

## Proposed updates

### `openspec/roadmap.md` (tooling)
Add five follow-up lines under Round 29, each `after: multi-roadmaps`: `train-renumber-links` (the train rewrites the links and citations of a renumbered ADR in the change's folder and in `openspec/config.yaml` at its join, with a test), `status-roadmap-of-open-change` (the status board names the roadmap of an open change), `test-map-named-roadmaps` (map the `config.yaml` template and place `roadmap-named.test.mjs` in its tier) `roadmap-named-nits` (the review nits) and `archive-rewrite-links` (the archive moves the folder one level deeper and leaves its relative links broken; found when the archive PR's `check` failed). The train's tick of a change from a named roadmap file stays with `helper-conductor`.
- before: no line for them
+ after: five `- [ ] <id> (after: multi-roadmaps) — found by multi-roadmaps ...` lines before `split-roadmaps`
- Answer: approved
- Applied: yes
