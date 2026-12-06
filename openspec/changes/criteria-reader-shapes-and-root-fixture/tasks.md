<!-- devkit-stage tasks result=passed attempt=1 commit=feed1711110f1cd5f0973f9ace1136b426f2cba0 -->
# Tasks

Change: `criteria-reader-shapes-and-root-fixture` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD /
tech spec: n/a (`proposal.md`, `requirements.md`)

Work only in this change's worktree, on its branch. devkit-lite has no `design.md`: the tests' names,
inputs and assertions are fixed in "The how" below, and the implementer copies them and makes no
design choice. No product script changes: `plugins/openspec/hooks/deliver-check.mjs`,
`roadmap-loop.mjs` and `change-loop.mjs` end the phase as they are on the plan base (`git diff
--quiet origin/main -- <file>` exits 0 for each, after the base merge). Run test files only through
`scripts/test-suite.mjs` (never a bare `node --test`), with `TMPDIR=/var/tmp` on this machine, and
save each run's output under `proof/`.

## The how

**H-1 (AC-1), the reader's shapes.** In `plugins/openspec/hooks/deliver-check-items.test.mjs`, add
`criteriaIds` to the import list from `./deliver-check.mjs` and add one test right after `item 4: an
unterminated fence hides every later line, and with no id before it the item is blocked` (inside the
"Fix 3 (round-29-link-and-criteria-fixes D-4)" block, whose invariant comment already covers it), named
exactly `item 4: criteriaIds reads no id from a numbered item, an indented item or a table row outside
any fence`. It holds five assertions, each `assert.deepEqual`, with no fence in any input:

- `criteriaIds('1. AC-3: x')` is `[]`;
- `criteriaIds('  - AC-4: y')` is `[]`;
- `criteriaIds('| AC-5 | x |')` is `[]`;
- `criteriaIds('- AC-1: real')` is `['AC-1']`;
- `criteriaIds(['1. AC-3: x', '  - AC-4: y', '| AC-5 | x |', '- AC-1: real'].join('\n'))` is
  `['AC-1']`.

**H-2 (AC-1), the test bites.** With the test in place, edit the pattern of `criteriaIds` in
`deliver-check.mjs` three times, one at a time, run the file through
`node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs
--test-name-pattern="criteriaIds reads no id"`, and see the new test fail each time, on the shape
the edit admits: (a) `^[ \t]*[-*]` in place of `^[-*]` (the indented item), (b) `^(?:[-*]|\d+\.)` in
place of `^[-*]` (the numbered item), (c) `^[-*|]` in place of `^[-*]` with `[ \t]*` in place of
`[ \t]+` (the table row). Restore the file after each run; the task ends with `git diff --quiet --
plugins/openspec/hooks/deliver-check.mjs` exiting 0. The three failing outputs go to
`proof/mutation-criteria-ids.txt`.

**H-3 (AC-2), the directory fixture.** In `plugins/openspec/hooks/roadmap-named.test.mjs`, test
`round-29 AC-4 an alpha change whose action cannot be read stays under "Outside the roadmap" and the
board still prints`, replace the `chmodSync(..., 0o000)` line by two lines: `unlinkSync` of
`join(root, 'openspec/changes/a1/.openspec.yaml')`, then `mkdirSync` of the same path, with the comment
`// a directory where the file was: the read fails with EISDIR for any uid (root included), not
"missing": nextAction throws LoopUsageError`. In the `node:fs` import of the file, add `unlinkSync`
and remove `chmodSync` (no other line of the file uses it; `grep -c chmodSync` on the file prints
`0`). Keep `realGit(t)`; its comment becomes `// R-unreadable: .openspec.yaml is a directory; <the
reason the test keeps real git>`, where the reason is the one observed by running the test once on
the fake git (the `realGit(t)` line removed for that run only, then put back): either the fake's
refusal or the outcome it gives, copied from that run's output into `proof/fake-git-probe.txt`. The
four assertions of the test do not change. Fallback, only if the test fails on real git with the
directory (the real git reacting to a tracked file replaced by a directory): restore the
`chmodSync(..., 0o000)` line and its import, give the test the option `{ skip: process.getuid?.() ===
0 && 'a root runner reads a mode 000 file, so the action would be readable' }`, save the failing
real-git output to `proof/directory-fixture-real-git.txt`, and say so in `evidence.md`; AC-2 is then
proved by the skip, not by H-5's root run of the assertions.

**H-4 (AC-2), the fixture is what keeps the change outside.** With H-3 in place, drop the `mkdirSync`
line for one run (the file is then missing, which `settingsText` reads as empty, so the action is
readable) and see the test fail on its `Outside the roadmap` assertion; put the line back. The
failing output goes to `proof/mutation-root-fixture.txt`.

**H-5 (AC-2), the root run.** The conducting session runs the test as uid 0, by the first of these
that works on the machine: `sudo -n`, `unshare -r` (a user namespace mapping the session's uid to
0), or `docker run --rm --user 0` on an image with `node` and `git` mounting the worktree. The command
is `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs
--test-name-pattern="action cannot be read"`, once on the plan base's version of the test (expected
to fail or to read the file, proving the gap) and once on the edited one (expected to pass). Both
outputs, with the `id -u` line of the runner, go to `proof/root-run.txt`. When none of the three
works on the machine, `proof/root-run.txt` records each command tried and its refusal, and the
`evidence.md` row for AC-2 names that and cites H-3's uid-independent fixture and H-4's run.

## 1. The reader's shapes, the directory fixture and the evidence gate

- [ ] 1.1 Add the `criteriaIds` test of H-1 to `plugins/openspec/hooks/deliver-check-items.test.mjs` (AC-1); check: `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs --test-name-pattern="criteriaIds reads no id"` passes and its output names the new test.
- [ ] 1.2 Run the three mutations of H-2 against `plugins/openspec/hooks/deliver-check.mjs` and restore it (AC-1); check: `proof/mutation-criteria-ids.txt` holds three failing runs of the new test and `git diff --quiet -- plugins/openspec/hooks/deliver-check.mjs` exits 0.
- [ ] 1.3 Replace the `chmod 000` fixture of the unreadable-action test in `plugins/openspec/hooks/roadmap-named.test.mjs` by the directory of H-3, with its import and comment edits and the fake-git probe (AC-2); check: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="action cannot be read"` passes, `grep -c chmodSync plugins/openspec/hooks/roadmap-named.test.mjs` prints `0` (or, on the H-3 fallback, `proof/directory-fixture-real-git.txt` exists and the skip names its reason), and `proof/fake-git-probe.txt` exists.
- [ ] 1.4 Run the mutation of H-4 and put the `mkdirSync` line back (AC-2); check: `proof/mutation-root-fixture.txt` holds the failing run and the test passes again with the line restored.
- [ ] 1.5 Conductor: run the test as uid 0 as H-5 states (AC-2); check: `proof/root-run.txt` holds the `id -u` line `0` with the base run and the edited run, or the three refused commands, and `evidence.md` has its AC-2 row.
- [ ] 1.6 Gate: `env TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; covers AC-1 and AC-2. Each part is its own `pass` row in `evidence.md`, the suite part copying the run's `selected` lines (the two edited test files and the scanners of `scripts/test-map.json`) and its `suite:` line.

## Workflow follow-up

- Merge `origin/main` into the branch before the first readiness round (the base moved past the
  branch point `0c9f6b57`; no file this change touches differs, as read at `a2dc26d0`).
- Archive the change after the review bench approves the delivery.
