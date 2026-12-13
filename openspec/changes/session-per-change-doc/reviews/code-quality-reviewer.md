Verdict: rejected
Commit: 3aa8ec812815ae29dd0bae32509b99c7820eab49

## Quality review — session-per-change-doc (round 1)

### Findings

- [blocking] docs/openspec-flow.md:325 ("The load.") — The new claim that after start anyway the held changes "are ordered by its next `conduct` whatever the load" is false for a ready item never ordered: it has no `load` hold, so `next --start-anyway` records `anyway: []` and the next `conduct` still holds it (reproduced on a scratch project with --load-limit 1); fix: say start anyway reaches only a change whose drive recorded a `load` hold (the next `conduct` wakes it) and that an item not yet ordered waits for the load to fall.
- [important] docs/openspec-flow.md:331 ("Other machines."); plugins/openspec/README.md:28 — The edited paragraph still says a loaded machine sends new changes elsewhere and a change opens on the machine with the fewest open changes, which is false for a typed run (ADR 0044 decision 10, ADR 0054 decision 8, `helperNext` opens always on this machine) and contradicts the new sentence after it; the same edited README row says a roadmap run may open changes on the listed machines; fix: state that a typed run opens nothing elsewhere and holds a loaded start, and scope the placement sentences to the path that still places.
- [nit] docs/openspec-flow.md:337 ("The locks.") — After the split, "an item's session writes none, and never writes `openspec/standing-answers.md`" reads as if only the item's session is barred from that file, while the guard bars the tick's session too; say "neither ever writes".
- [nit] docs/openspec-flow.md:319 ("Where you answer.") — "An item's session and a tick never ask: ... neither writes `approval.md` ..., except for a gate you delegated" reads as if an item's session may write a delegated gate, which "The locks." and the guard deny; name the run's session or the tick as the writer in the exception.
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:1640 — The AC-5 test drives all four refusal paths of `conductedAgent` through the real decision function, asserts each `why` and both driver names, and was red before the strings changed.

### Notes

- F1 reproduction: scratch repository with one roadmap line `a`, `run` and `started`, then `conduct --load-limit 1` ("I hold the start until it eases"), `next --start-anyway --load-limit 1`, run file `orders: {}`, `holds: {}`, `queued: {}`, `anyway: []`, then `conduct` again gives no action and the same held line.
- Behind F1 there is a code gap that predates this change and is out of its scope (no behaviour change): `recordStartAnyway` reads only `load` holds and `load` queue entries, while `conductCmd` holds an unordered item without recording either, and its line tells the owner to say start anyway. Note it in the retro.
- The sentence of F1 is quoted by H-1 of `tasks.md`, so fixing it touches the plan as well as the page.
- `approval.md` records a delegated approval by the coordinator session, stated as not typed by the owner in this session. I did not verify the delegation; the caller should confirm it.

### Acceptance

- AC-4 to AC-8 are shown by `evidence.md` and `proof/` (red run, three mutation runs, `suite: 84 files, 5743 tests, 5743 pass, 0 fail`). AC-1 to AC-3 rest on greps and diff reads, which show that the phrases are present, not that they are true; F1 and F2 are where they are not.
- No test suite was run in this review.

### Summary
- 4 findings (1 blocking, 1 important, 2 nit) + 1 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
