<!-- devkit-stage proposal result=passed attempt=1 commit=97f9470dc213b9d589d5a6c9f27467c23fb589a0 -->
# Proposal: say why a change's stages cannot be read

Change: `panel-null-stages-sentence` · Script: `devkit-lite` · Date: 2026-12-13 · Owner: the project owner ·
PRD / tech spec: n/a (`requirements.md`; the how is in `tasks.md`). Plan base: `97f9470d` on `origin/main` `9e941496`.

## Why

When a change's state has `stages: null`, the change panel and the stage detail say "its worktree's branch is
not its id" (`noStages` in `plugins/panel/hooks/text.ts`), whatever the cause: a change begun under the
previous script, a stage file that lost its marker and an archived change read as a branch problem (retro of
`stage-marker-missing-reply`). The owner's decision of 2026-12-13 to group small roadmap lines by area adds two
lines of `openspec/roadmaps/coordinator.md`: `slice-archive-lost-marker` (`project-loop.mjs archive` archives a
slice whose stage check reads no stages) and `test-leaks-git-author` (a placeholder author in the repository's
local git config reached commits on `main`).

## What Changes

- **devkit-panel**: the one `noStages` label becomes five, in both tables: a folder on a branch with another
  name, a change begun under the previous script, a stage file that lost its marker, an archived change, and
  a sentence that names no cause. The panel picks one from fields it already reads (`state`, `branch`,
  `change`, `reason.code`, `stages`): an archived change (state `archived`, or branch `chore/archive-<id>`) is
  judged before the reason code, and any other code takes the sentence with no cause, never the branch one. The
  stage detail takes the same sentence, and the sentence with no cause when the state lists stages but not the
  current one. No new screen element, no new field read, no change to `state` or the board.
- **devkit-openspec**: `archiveCommand` (`plugins/openspec/hooks/project-loop.mjs`) refuses, before
  `openspec archive`, a slice whose stage check reads it as begun under the previous script or ends
  `marker-missing`: exit 2, result `archive-refused`, a reply rendered from the existing message keys
  (`blocked` with why `previous-script`, or `marker-missing` with the file), the folder left active.
- **Repository**: `scripts/check.py` gains `check_local_identity`: on a root that is a git checkout, a local
  `user.name` or `user.email` with an example address (a domain `example`, `example.<tld>` or a subdomain of
  either) fails the check with one line holding the command that removes the local identity. A real-looking
  address, the fixtures' `test@devkit.invalid` and no local value pass. A new test file,
  `plugins/openspec/hooks/check-local-identity.test.mjs`, mapped in `scripts/test-map.json`.

## Not changed

`changeState`, `stateEntryOf` and every output of `change-loop.mjs`; `computeFlow` and the message tables of
`flow-check.mjs` and `change-loop.mjs`; the panel's types, parsers and readers (`plugins/panel/types/index.d.ts`,
`model.ts`, `reads.ts`); the fixtures of `plugins/panel/hooks/fixtures/`; the git config of any machine; any
commit already made (requirements, Out of scope).

## Acceptance criteria

- AC-1: the change panel and the stage detail say, in pt-BR and en, a sentence for each cause of an absent stage list: folder on another branch, previous script, lost stage marker, archived change; with no known cause, a sentence that names none.
- AC-2: `project-loop.mjs archive <slice>` on a slice whose stage check ends `marker-missing` or reads the previous script exits 2 with `archive-refused`, its reply gives the checker's reason, and the slice's folder stays where it was.
- AC-3: `python3 scripts/check.py` fails on a checkout whose local git config names a `user.name` or `user.email` with an example address, printing the command that removes it; a real-looking address and no local value pass.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `devkit-panel`: the requirement "The change panel shows the change and its stages" names the sentence of
  each cause of an absent stage list, in the change panel and the stage detail.
- `project-definition`: an added requirement, "The slice archive is refused while the stage check cannot read
  the slice's stages".

`scripts/check.py` is repository tooling that no spec covers (`openspec/specs/openspec-cli/spec.md` covers only
its `--type change` rule), so AC-3 has no delta.

## Impact

- **devkit-panel** (patch): `plugins/panel/hooks/text.ts`, `change-panel.ts`, `stage-detail.ts`,
  `screens.test.tsx`.
- **devkit-openspec** (patch): `plugins/openspec/hooks/project-loop.mjs`, `project-loop-rounds.test.mjs`.
- **Repository**: `scripts/check.py`, `scripts/test-map.json`, the new
  `plugins/openspec/hooks/check-local-identity.test.mjs`.
- Release: `release.md` (ADR 0034: the delivery writes the versions and the changelog at the merge). No ADR:
  the change applies ADR 0042 (the panels read the change state) and ADR 0017 decision 1 (the state is derived
  in one place; the panel only picks a label from it) and supersedes none.
- Dependencies: `stage-marker-missing-reply` (archived 2026-12-12) delivered the `marker-missing` end and its
  `blocked-why.marker-missing` key. No open decision is touched.
- Known limit: the reply of a refused slice says `/ship-change`, as the existing `blocked-why.previous-script`
  and `blocked-why.marker-missing` texts say for a change; no new key is written (AC-2 asks for the existing
  keys).
