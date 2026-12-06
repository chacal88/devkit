<!-- devkit-stage requirements result=passed attempt=1 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Requirements

## Request

> coordination-cleanup (after: coordination-panels, compozy-driver) — remove what the new coordination replaced: the old next-step scripts, the child-session code and the old panel, and finish the documentation (D-11) Carried from coordination-panels' archive (2026-11-30): the description of `devkit-panel` in `plugins/panel/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` still names buttons that fill the prompt, and the panels are read-only now: rewrite it here (coordination-panels edited no manifest so that its pull request could ride the train). In the panel pack, `grammar.ts` stays, or its two expressions `SECTION_RE` and `TASK_RE` with their parity check, because `phases.ts` reads them; `lines.ts` and `look.ts` hold the helpers the old files re-export; `pane.tsx`, `commands.ts`, `conducted.ts`, `report.test.tsx` and the old fixtures go with the old pane.

## Classification

domain=process type=feature flags=[architecture, contract] (confirmed: coordinator's delegated answer, session message of 2026-12-05)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The answers below are the coordinator's, under the owner's delegation (`Você tem que responder. Eu não vou responder.`); none is a typed owner approval.
- The old panel files removed are `plugins/panel/hooks/pane.tsx`, `commands.ts`, `conducted.ts`, `report.test.tsx`, `detail.ts`, `steps.ts`, `report.ts`, `sessions.ts` and `fixtures/change.ts`, `fixtures/deliver.ts`, `fixtures/deliver-open.ts`, `fixtures/messages.ts`, `fixtures/sessions.ts`, `fixtures/tasks.ts`, `fixtures/worktrees.ts`.
- The dead members of kept panel files go too (`grammar.ts#OWNER_RUN_RE`, `look.ts#paneColor` and `PANE_COLOR`, the old words of `i18n.ts`, the old exports of `project.ts`, the old types of `types/index.d.ts`). A file or a member goes only with proof that nothing live imports or names it, searched by name and by key across suites (including tables that render every message key), scripts, skills, agents, hooks, `scripts/test-map.json`, `scripts/check.py`, `scripts/gen-catalog.py` and the documents.
- `plugins/openspec/hooks/conduct-check.mjs` is deleted; its live delivery part (`deliveryRow`, the `listWorktrees` re-export where still needed, the release-conflict, ADR-clash, assign-release and train-rejoin overrides) moves to `plugins/openspec/hooks/delivery-row.mjs` with identical behaviour. The move is not into `deliver-check.mjs`. The plan lists every importer of the old file and every place that names it (train loop, CompozyOS kit, manifest hashes, CI workflows, documents, `scripts/test-map.json`). Live tests change file with no changed assertion; each deleted test is listed by name with the invariant it kept and why that invariant no longer exists.
- `plugins/openspec/hooks/deliver-check.mjs` stays whole, with no mode removed; only the documents explain it, and the D-8 sentence of `docs/coordination-design.md` is corrected.
- `scripts/check.py#check_panel_parity` stays. `SECTION_RE` and `TASK_RE` are compared with `deliver-check.mjs` as today; `CHANGE_ID_RE` is compared with `plugins/openspec/hooks/guard.mjs#isChangeId`. Other live copies of the `NOT_IDS` rule exist after the removal (`plugins/openspec/hooks/deliver-check.mjs:544`, `plugins/compozy/skills/screen-design/scripts/screens-check.mjs:210`), so the `NOT_IDS` comparison is not dropped: it compares with one of those live copies, and the plan says which, with its path.
- The `devkit-kit conduct-check` subcommand is removed from `plugins/compozy/kit/templates/bin/devkit-kit`, `.compozy/bin/devkit-kit`, the hash in `.compozy/kit-manifest.json` and its tests; the evidence holds the manifest hash and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` green.
- No ADR changes its Status line. Whether a Note on an accepted record or a new record is right is decided by `adr-author` at the decisions stage, by the convention the repository's records follow; a new record takes the next free number on `origin/main` when the base is merged.
- The documents in scope (D-11): `docs/coordination-design.md` (D-8, "What stays shipped until its round", section 10, D-11, the ticket-lock row), the `conduct-check` section of `docs/openspec-flow.md`, `plugins/openspec/README.md`, the other pages that name a removed thing, `openspec/specs/change-stages/spec.md`, `openspec/specs/coordination-locks/spec.md`, Notes of ADRs as the decisions stage settles, and the `devkit-panel` description in `plugins/panel/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` with the generated `docs/catalog.md`. `CLAUDE.md` is not edited; if it names something removed, the coordinator is told in one line.
- No compatibility layer for consumer projects. The plan proves, with path and line, that consumer CI downloads only `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` and that none of them imports the deleted file.
- Delivery: the change goes in a pull request of its own with auto-merge, not boarded on a train (the manifest description edit can trip the train's join). The release numbers come from the loop's own step; if the loop insists on boarding or a guard refuses, the coordinator is told and nothing is worked around.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `old-panel-gone` — the listed old panel files and dead members are gone, and a search by name over every tracked file outside `openspec/changes/archive/`, `openspec/trains/`, `CHANGELOG.md` and `docs/adr/` finds no reference to a removed file, export or message key; the panel pack's tests pass and the new panel opens in a real run.
- AC-2 `conduct-check-gone` — `conduct-check.mjs`, its round mode, child-session rows, CLI and fixtures are gone, the same search finds no reference to them, and the live delivery part runs from `delivery-row.mjs`.
- AC-3 `no-behaviour-change` — no behaviour changes in what `change-loop.mjs next` decides: a real run on a scratch change covers the first step and a step decided through `deliveryRow`, and the moved tests pass with unchanged assertions.
- AC-4 `guards-that-stay` — each guard that stays or moves (including the three panel parity comparisons and the `NOT_IDS` one) has a test, negatives included, with a mutation proof that the test fails when the guard is broken.
- AC-5 `kit-without-conduct-check` — the kit resolver has no `conduct-check` subcommand, its manifest hash matches, and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` passes.
- AC-6 `panel-description-read-only` — both manifests and `docs/catalog.md` describe `devkit-panel` as read-only panels, naming no button that fills the prompt; `python3 scripts/gen-catalog.py --check` and `claude plugin validate .` pass.
- AC-7 `design-docs-finished` — no document in scope says a removed thing exists, ships or stays until round 24, and the stale claims found (the panel reading `conduct-check`, the ticket lock marked as existing, a session per change in section 10) are corrected; `python3 scripts/check.py` passes.
- AC-8 `consumer-ci-unaffected` — the three files consumer CI downloads keep their names and none imports the deleted file.

## Out of scope

- Removing any mode of `deliver-check.mjs`, the `ship-change` skill or the review Workflow script.
- A compatibility layer for older installed kits or CI pins.
- Editing `CLAUDE.md`.
- Behaviour changes of the change loop, the roadmap loop, the train loop or the new panels.
