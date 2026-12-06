# Design: label-kinds

- Change id: `label-kinds`
- Date: 2026-12-05
- Owner: Scratch
- PRD / tech spec: n/a
- Proposal: [proposal.md](proposal.md)

## Context

`src/label.mjs` currently holds a single export:

- `label(kind)` returns `'D'` when `kind === 'draft'` and `'?'` otherwise.

The repo has no ADRs, no capability specs, no `package.json` and no tests yet. `CLAUDE.md` names the check command: `node --test`.

## Approach

1. In `src/label.mjs`, add a `'published' -> 'P'` branch to `label`. Keep `'draft' -> 'D'` and the `'?'` fallback for any other value. The implementer chooses the form (a chained conditional or a small lookup map). The contract stays the same: `label(kind: string) => string`, a named ES module export.
2. Add `src/label.test.mjs`, which uses `node:test` and `node:assert/strict`. Node's test runner finds `**/*.test.mjs` by default, so a bare `node --test` picks the file up with no extra config.

## Contract

| Input `kind`  | Output |
|---------------|--------|
| `'draft'`     | `'D'`  |
| `'published'` | `'P'`  |
| anything else | `'?'` (unchanged, non-goal) |

## Test table

AC-1 names two alternatives (a draft or a published item), so it has two variants. Each one gets its own test that asserts it.

| Variant | Proof |
|---------|-------|
| AC-1a: a draft gives `D` | `src/label.test.mjs`, test `label gives D for a draft`, asserts `label('draft') === 'D'` |
| AC-1b: a published item gives `P` | `src/label.test.mjs`, test `label gives P for a published item`, asserts `label('published') === 'P'` |
| Regression guard (not an AC): an unknown kind still gives `?` | `src/label.test.mjs`, test `label gives ? for an unknown kind`, asserts `label('archived') === '?'` |

All three tests run under `node --test` from the repo root.

## Alternatives considered

- **Return `'P'` for every kind that isn't a draft.** Rejected because it silently changes the label for unknown kinds, which is out of scope.
- **Take a boolean `isPublished` parameter.** Rejected because it changes the signature, and AC-1 is about kinds.

## Assumptions

- The kind string for a published item is `'published'`, in the same style as the existing `'draft'`. If callers use another spelling, the branch and AC-1b's test change together.
- Node's built-in test runner is the test framework, because `CLAUDE.md` says `node --test` and the local Node is v26.

## Rollback

Revert the commit. No data, configuration or callers are involved: the repo has no other importer of `label`.

## Implementation plan

Waived: this is a single-function change on one surface.
