Verdict: rejected
Commit: 35ba5682d5de713d40d6704a012c7a45dd7af411

## Security audit — guard-other-modes-crash (round 1)

### Findings
- [important] plugins/openspec/hooks/guard.mjs:1253 — groupsAsWords treats an escaped or unbalanced opener as a group that takes the rest, and beforeComment treats an escaped space before # as a comment, so writes origin/main judged are now missed: `cp \`x src/a.ts`, `cp \${x src/a.ts`, `cp ${f%(*} src/a.ts` give no target and `cp a\ #1 src/a.ts` gives `a\` (reproduced with bashWrites, base vs head); contrived spellings, no capability beyond the documented python -c limit; fix: skip backslash-escaped characters in both readers and keep the last word when a group does not close.
- [important] plugins/openspec/hooks/guard.mjs:924 — joinContinued joins a line that ends in an escaped backslash (`echo a\\` then `cp x src/a.ts` on the next line gives no target, origin/main judged src/a.ts; by the same code a following gh pr merge falls under the echo exemption) and joins with a space where the shell joins with nothing (`cp x /w/src\` then `/a.ts` is judged as `/a.ts`); fix: join only an odd run of backslashes, with the empty string.
- [nit] plugins/openspec/hooks/guard.mjs:1232 — REPO_OPT still has two readings of `-R=x` (`=` as separator or as part of the value), so a failing match backtracks exponentially (`gh`, repeated `-R=a`, then `pr view`: 14 options 1 ms, 18 23 ms, 22 349 ms), and enough of them outlive the 10 s hook, which lets the command run; deliberate input only; fix: give `=` one reading, so a value after `-R` cannot start with `=`.
- [nit] plugins/openspec/hooks/guard.mjs:836 — The archive exemption accepts any archived id, so `git switch -c chore/archive-<old-id>` in a checkout with no active change lifts the sibling rule; it is the approved AC-3 wording and resolveChange already lets such a branch name drop the checkout's own change, so it is recorded only as a known way around the gate.
- [praise] plugins/openspec/hooks/guard.mjs:2711 — The crash dispatch closes the fail-open exit 1 of edit and agent with one shared path that keeps the bypass first, and the shared gh deadline spawns nothing at zero and refuses the merge, so both new failure paths fail closed.

Triaged scope: high `plugins/openspec/hooks/guard.mjs`; medium the two guard test files; low `docs/openspec-flow.md`, the ADR and the change folder.

Categories walked: injection (the new readers only classify command text; the only spawn is `gh` with an argument array, no shell), authn/authz/IDOR (the gate's own bypass surface: destination reader, merge reader, sibling exemption, crash exits), exposure (the crash line prints the error message only, the new `Judged:` path is relative to the checkout; no personal path seen in `proof/`), crypto (none), secret (none committed), config (fail-open versus fail-closed: `edit` and `agent` move to closed, `ask` and the locks' own catches stay open as the ADR records).

Discarded false positives: config - `ask` failing open is the accepted ADR's decision and gates no write; authz - `echo`/`printf` exemption with `$(`, backticks, `<(` or a following pipe still judges the merge (`commandBefore`); authz - `--help`/`-h` consumed as an option value (`-sb --help`, `--body -h`) is still judged; injection - `GH_REPO`/`-R` values reach `gh` as one argv element and a quoted, variable or substituted value is refused before the call.

How this was checked: no test or suite was run. The exported readers of `origin/main` and of the head were imported from copies in a scratch folder and compared on crafted commands; the recorded runs under `proof/` were read, not repeated.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 1 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
