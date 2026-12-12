<!-- devkit-stage requirements result=passed attempt=1 commit=417c464190695a5758e37f4a7a22bb07e1eadb7f -->
# Requirements

## Request

> unreadable-action-fake-git (after: criteria-reader-shapes-and-root-fixture) — found by its review (2026-12-06), a nit: the unreadable-action test of roadmap-named.test.mjs keeps realGit(t) although its probe shows the fake git gives the same outcome; drop the line or state why the test needs real git.

## Assumptions

- Of the two ways the request offers, the line is dropped: in `plugins/openspec/hooks/roadmap-named.test.mjs`, the line `realGit(t); // R-unreadable: ...` of the test `round-29 AC-4 an alpha change whose action cannot be read stays under "Outside the roadmap" and the board still prints` goes away, with that test's then unused `t` parameter. The `realGit` import stays: three other tests of the file use it.
- No other test, no production script and no document changes. No behaviour changes.

## Acceptance criteria

- AC-1: `unreadable-action-on-both-gits` — that test holds no `realGit` call, keeps its name and assertions, and passes on the default git of the suite (the fake) and with `DEVKIT_SUITE_GIT=real`.
- AC-2: `unreadable-action-still-goes-red` — on the fake git the test fails when the `.openspec.yaml` of the change stays a readable file, so it still tells an unreadable action from a readable one.

## Answered by triage

1. [scope] Drop the line, or keep it and state why the test needs real git? → Drop it: the test reads no repository for real, and the recorded probe shows the fake gives the same outcome (source: `openspec/specs/test-suite/spec.md:100`)
2. [edges] Does the test still run on real git anywhere? → Yes: `DEVKIT_SUITE_GIT=real` runs the same tests on real git, in the train and on a push to `main` (source: `openspec/specs/test-suite/spec.md:57`)

## Out of scope

- The other `realGit(t)` lines of the file and of other files.
- Splitting `roadmap-named.test.mjs` (the change `roadmap-named-split`).
