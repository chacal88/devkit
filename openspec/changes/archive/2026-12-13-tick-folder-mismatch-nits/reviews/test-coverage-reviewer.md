Verdict: approved
Commit: 2a954f4f0af87c46673e5171c302343d15f5d5b6

## Coverage analysis — tick-folder-mismatch-nits (origin/main...HEAD)

### Findings

In-scope surfaces: plugins/openspec/hooks (the tick's prompt hook and its tests). The other changed files are records and change artifacts with no runtime behavior.

Blocking gaps (8-10 without a plan): 0. No important gap and no nit.

Seams checked (mutation runs: 0; no test was run in this round, the verdict rests on reading the tests and the saved red/green proofs):

- `tick-gate.mjs:106`, empty-string `payload.cwd` falls back to `process.cwd()` -> caught by `an empty-string payload cwd blocks naming the hook's own folder ...` (three forms): with the `!== ''` condition removed, or written as `??`, the reason names an empty folder and the first `MISMATCH(world.base, world.main)` assertion fails. `proof/tick-gate-red.txt` shows that failure on the code before the fix.
- Same line, the non-empty `cwd` is still the folder judged -> caught by the symlinked-alias test, which passes `cwd` with no `processCwd` and would not get the tick note if the hook ignored the payload's folder.
- Folder block ahead of the run-file listing in `gate` -> caught by `a root with no run file, fired from another project or a folder in no project ...`: `localRunFiles` returns `[]` for a root with no common git folder, so a block moved after `listed.length === 0` yields null for `other.root`. `proof/tick-gate-mutation2.txt` shows that failure. The git-root half alone would not catch it (the default run file is always listed), and the test covers both.

The non-string `cwd` fallback (number, null) has no test of its own; that condition was there at the fork point and is not a gap of this change.

### Well covered

- AC-1: the new no-run-file test asserts the whole block object for both roots from two folders each, and pins its own preconditions (`existsSync(world.runFile)` false, `commonDirOf(other.root)` null). It runs the real hook process, no mock.
- AC-2: the empty-`cwd` test asserts both outcomes, the named folder from a folder in no project and the tick note from the root's own folder; a null output in the second would fail the `match`.
- AC-3 and AC-4 are record edits; the saved `git diff` and `grep` output is the right evidence, and no unit test is owed.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
