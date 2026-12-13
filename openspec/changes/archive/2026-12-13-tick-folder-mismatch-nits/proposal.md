<!-- devkit-stage proposal result=passed attempt=1 commit=737f222b9779be21216c9800467ada00d4182972 -->
# Proposal

## Why

The review of `tick-firing-in-another-folder` left four nits, none blocking: two cases of the folder block with no test, one of which prints an empty folder name, a heading of ADR 0051 that differs from the other records, and an archived plan that still calls that record `proposed` after the owner accepted it.

## What Changes

- `plugins/openspec/hooks/tick-gate.mjs`, `gate`: an empty-string payload `cwd` counts as no `cwd`, so the block reason names the hook's own folder instead of nothing. One condition on the line that reads `payload.cwd`.
- `plugins/openspec/hooks/tick-gate.test.mjs`: two new tests in the hook's form loop, one for a root with no run file fired from another folder, one for an empty-string `cwd`.
- `docs/adr/0051-tick-firing-in-another-folder.md`: the heading `## Alternatives` becomes `## Alternatives considered`. **Waiting for the owner's word** (the record is accepted); not done without it.
- `openspec/changes/archive/2026-12-06-tick-firing-in-another-folder/design.md` (D-8) and `proposal.md` (What Changes, Decisions cited, Plan revision): each `proposed` also says the owner accepted the record on 2026-12-06.
- `release.md`: `devkit-openspec: patch`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None, so `skip_specs: true` is set in `.openspec.yaml`. The requirement "A firing in another folder is refused naming both folders" of `openspec/specs/roadmap-conductor/spec.md` already says the block's reason names the session's folder. No requirement or scenario says anything about a payload's `cwd` field. An empty `cwd` makes today's code print no folder, which falls short of that requirement; counting it as absent brings the code back to it and adds no rule.

## Impact

- Code: one line of `tick-gate.mjs`. No export, message key, log field or reason text changes.
- Tests: `tick-gate.test.mjs` only. No file is added or moved, so `scripts/test-map.json` and the map pins of `plugins/openspec/hooks/test-suite.test.mjs` (`DIRECT_ENTRIES`) do not change.
- Records: `adr-authoring` keeps an accepted record's text; the heading rename of ADR 0051 changes no text under it and waits for the owner.
