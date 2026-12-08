<!-- devkit-stage retro result=passed attempt=1 commit=c9f814f6492fb93b9c8949b6571f8bb1b2fce85b -->
## Retro: panel-fence-reader

1. Went wrong: the plan ported the fence rule into `phases.ts` and tied the 21-row table to `deliver-check.mjs` by a one-time command only, naming a standing guard as a possible follow-up; review round 1 raised that as an important finding (a later checker change leaves the panel suite green), which cost a second round, a plan edit, a re-approval and a second gate. The round 2 `--own-files` run then failed two tests in `test-suite.test.mjs` that pin the readers of the `deliver-check.mjs` hub key in `scripts/test-map.json`: the implementer, told to run no test, mapped the new test under that key, and the pins ran only at the gate.
2. Better next time: when a rule is ported because it cannot be imported, plan its standing parity test in the first plan, not as a follow-up; and run `node --test plugins/openspec/hooks/test-suite.test.mjs` alone, under the slot, right after any edit of `scripts/test-map.json`, before the gate.
3. Remember: a ported rule needs a standing parity test from the first plan, and a map edit needs the map's own pin tests run before the gate.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A map edit needs the map's pin tests run before the gate, so a hub key's pinned readers are found early | process-friction | doc-update | project |
| 2 | A rule ported for lack of an import gets its standing parity test in the first plan | project-rule | memory-only | user |

## Proposed updates

### `docs/conventions.md` (process-friction)
A new test is mapped under the key of the files it reads, never under a hub key whose kept readers the map's pin test holds; the change runs the new test file alone right after the map edit.
- before: (the file has no section on tests)
+ after: ## Tests: a new test is mapped in `scripts/test-map.json` under the key of the files it reads, never under a hub key whose kept readers `plugins/openspec/hooks/test-suite.test.mjs` pins (the `plugins/openspec/hooks/deliver-check.mjs` key is one); the change runs the new test file alone, under its slot, right after the map edit.
- Answer: approved
- Scope: the paragraph goes to `docs/conventions.md`, not `CLAUDE.md`, as the owner's precedent keeps `CLAUDE.md` a map.
- Applied: yes

### user memory (memory-only)
When a rule is ported because it cannot be imported, plan its standing parity test against the source in the first plan, not as a follow-up.
- Answer: approved
- Scope: memory only, written by the coordinator.
- Applied: yes
