<!-- devkit-stage requirements result=passed attempt=1 commit=5ec7e752f6bc5486dd37cb78968710eaf4618a76 -->
# Requirements

## Request

> - [ ] flow-readout-openspec-only (after: train-draft-boarding) — found by the reviews of train-draft-boarding (2026-12-05): `flow-check.mjs` reads a conducted run's openspec/-only pull request as `draft-pr` or `boarded` although it boards no train, and no flow-check test pins that a draft with auto-merge on reads `disable-auto-merge` first. The readout follows the checker, with a test for each. Tests: the openspec/-only readout and the draft with auto-merge in `plugins/openspec/hooks/flow-check.test.mjs`, beside `flow-check delivery train: a draft change waits for the owner`.

Classification: domain=process type=bug flags=[] (confirmed)

## Assumptions

The conducting session's coordinator answered the grill and confirmed these (2026-12-05).

- The predicate "this pull request's every file is under `openspec/`, in a conducted run of a train project" (today the closure `openspecOnly` inside `plugins/openspec/hooks/deliver-check.mjs#collectState`) has one owner: one function exported from `plugins/openspec/hooks/deliver-check.mjs`, called by the checker in production and by `plugins/openspec/hooks/flow-check.mjs`.
- No code is moved inside `deliver-check.mjs`: sibling changes edit other functions of that file.
- The checker's step order and `plugins/openspec/hooks/train-loop.mjs#boardedSet` do not change.
- No spec delta: the specs already say such a pull request boards no train and that a draft changes no step of it.
- The change carries a `release.md` with a patch release of the openspec pack.

## Acceptance criteria

- AC-1: For an open pull request whose every file is under `openspec/`, of a change in a conducted run of a project with a delivery train, `flow-check` reads none of `draft-pr`, `boarded`, `on-train` and `left-train`; it reads the path of a project with no train (`check-failing`, `checks-pending`, and by ship mode `owner-merges`, `enable-auto-merge` or `auto-merge-on`), draft or not.
- AC-2: Outside a conducted run, or for a pull request with a file outside `openspec/`, an empty file list or an unreadable one, `flow-check` keeps the train readout of today.
- AC-3: A `flow-check` test pins that a train project's draft pull request with auto-merge on reads `disable-auto-merge` first (test only; the behaviour is already right).

## Out of scope

- Any change to the checker's next step, to the boarding set or to the train departure.
- The readout of an archived change and of a change after its pull request merged: neither reaches the train rows.

## Answered by triage

1. [scope] Only the flow readout changes? → Yes; the checker already gives such a pull request no train facts (source: `openspec/roadmaps/train.md:31`)
2. [end effect] What does the readout say instead? → The path of a project with no train; a draft changes no step (source: `openspec/specs/roadmap-conductor/spec.md:608`)
3. [edges] Are `on-train` and `left-train` skipped too? → Yes, the checker omits the train facts (source: `plugins/openspec/hooks/deliver-check.mjs:3572`)
4. [edges] Unreadable or empty file list? → It stays on the train path (source: `plugins/openspec/hooks/deliver-check.mjs:3446`)
5. [edges] Outside a conducted run? → It boards as before (source: `openspec/specs/roadmap-conductor/spec.md:610`)
6. [end effect] Is the draft with auto-merge on test-only? → Yes (source: `plugins/openspec/hooks/flow-check.mjs:277`)
8. [scope] Archive pull requests and merged changes out of scope? → Yes, neither reaches the train rows (source: `plugins/openspec/hooks/flow-check.mjs:308`)
9. [project rules] Release note and spec delta? → A `release.md`, no manual bump, no spec delta (source: `CONTRIBUTING.md:74`)

## Questions asked

7. [project rules] One exported predicate, or a copy in `flow-check.mjs`? → The coordinator: ``Um dono só: exporte o predicado de `deliver-check.mjs` e use o mesmo no `flow-check.mjs`; o exportado tem de ser o que a produção chama.`` One test per condition of the predicate, negatives included.
