<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> suite-tmpdir-symlink (after: train-head-gate) — found by train-head-gate's merge of trains 42 and 43 (2026-12-05): the case `change-budget AC-1 next at the cap` of `change-loop-remote-state-budget.test.mjs` compares `/var/...` with the resolved `/private/var/...` and fails in a lone run with `TMPDIR=/var/tmp/devkit-suite`; compare resolved paths; its test: `change-budget AC-1 next at the cap` of `change-loop-remote-state-budget.test.mjs`, run alone with the symlinked `TMPDIR`

Classification: domain=process type=bug flags=[] (confirmed by the roadmap line)

### Answered by triage

1. [scope] Is the fix test-only, leaving what `change-loop.mjs` reports unchanged? → Yes: the line names the comparison in the test case and prescribes comparing resolved paths; it asks for no change to the reported path (source: `openspec/roadmaps/train.md:38`)
4. [project rules] Does a test-only edit under `plugins/openspec/hooks/` need a version or release line? → No version or CHANGELOG line is edited; the change's `release.md` states `packs: []` (source: `openspec/specs/change-delivery/spec.md:852`)

## Assumptions

- The fix is test-only: `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` compares resolved paths; what `plugins/openspec/hooks/change-loop.mjs` reports does not change.
- `openspec/changes/suite-tmpdir-symlink/release.md` states `packs: []`.
- The proof is a direct `node --test` run of the file, because `scripts/test-suite.mjs` already gives each file a resolved `TMPDIR`; no run starts while `/var/tmp/devkit-suite/whole-suite.lock` exists.

## Acceptance criteria

- AC-1 `symlinked-tmpdir-case` — the case `change-budget AC-1 next at the cap prints the run line and the end line and exits 1`, run alone with `node --test` and `TMPDIR=/var/tmp/devkit-suite` (a path through the `/var` symbolic link), passes.
- AC-2 `real-tmpdir-case` — the same case, run alone with `node --test` and `TMPDIR=/private/var/tmp/devkit-suite` (a resolved path), passes.
- AC-3 `whole-file-both-tmpdirs` — the whole file `change-loop-remote-state-budget.test.mjs`, run alone with `node --test`, has no case failing because of a `/var` against `/private/var` comparison, under either `TMPDIR`.
- AC-4 `no-behaviour-change` — no product behaviour changes: the loop reports the same paths as before.

## Out of scope

- Cases of other test files that fail the same way: each becomes a follow-up line in the retro.
- A second guard test that builds its own symbolic link so the Linux CI covers it: not now; the retro may propose it as a line.

## Questions asked

Answered by the roadmap coordinator on 2026-12-05.

1. [scope] Other cases that fail the same way? → Fixed here only in the same file; other files become a follow-up line in the retro.
2. [end effect] Done under the symlinked and under a real `TMPDIR`? → Yes, both, with a direct `node --test`, outside the whole-suite lock.
3. [edges] A second guard test for the Linux CI? → Not now; the retro may propose it as a line.
