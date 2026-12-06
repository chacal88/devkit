<!-- devkit-stage proposal result=passed attempt=1 commit=4f7555534a61fc4869e950218b15b6274bad26ed -->
# Proposal

Change: `train-head-doc-nits` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the roadmap line in `openspec/roadmaps/train.md`; the archived reviews of
`train-head-gate`, `openspec/changes/archive/2026-12-05-train-head-gate/reviews/`; `release.md`).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`). Plan base: `4f755553` (`origin/main`
`d644faa0`, train 72, plus the commit that opened this change).

## Why

The review of `train-head-gate` (2026-12-05) left three documentation nits, none blocking. Two of them
are taken here: the verifier's `trainHead` bullet does not say that in a conducted run the step takes
the machine's test slot (ADR 0044 decision 13), and the canonical `delivery-train` spec says a change
the owner held waits, while `deliver-check.mjs` hands `verify` first to a held change that lacks the
simulated-head row it needs (`nextStep`: the `gatesOpen` line, with `simulated?.row === 'missing'`,
comes before the `train.left` branch; test J6 of `train-head-gate.test.mjs`). The spec reviewer
asked for the spec follow-up (`reviews/spec-reviewer.md`, the nit on `design.md:228`).

## What Changes

- **The verifier's bullet** (AC-1): one sentence appended to the `trainHead` bullet of
  `plugins/core/agents/pr-verifier.md` (the source), then carried to its two generated copies,
  `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md` (by
  `node plugins/compozy/kit/scripts/gen-agents.mjs`) and `.compozy/agents/pr-verifier/AGENT.md` (by
  `node plugins/compozy/kit/scripts/install-kit.mjs .`, which also records its digest in
  `.compozy/kit-manifest.json`). The sentence, exactly:
  > In a conducted run (a roadmap tick's session, whose brief carries the sentence `Tests on this machine are capped by its devkit roadmap run`), run the whole step through `node <pack>/hooks/roadmap-loop.mjs test-run --change <id> --kind gate -- <trainHead.command>`, `<pack>/hooks` being the folder that sentence names, the test slot of ADR 0044 decision 13.
- **The spec** (AC-3): a MODIFIED delta of the `delivery-train` requirement "A change taken off returns
  to its own cycle", whole, with one sentence added to its text, the "Held by the owner" scenario's
  WHEN narrowed to a change whose simulated-head row is not missing, and a new scenario: a held change
  that needs the row and has none is handed `verify` whether or not its train is open, and the commit
  of its new evidence moves its head, which ends the held entry. The behaviour is the code's since
  `train-head-gate`; no code changes.
- **The tests**: three cases appended at the end of `plugins/openspec/hooks/train-head-gate.test.mjs`:
  a T14 case pinning the sentence in the three verifier copies (red first), a T14 case pinning the new
  scenario's text in the delta (in the canonical spec once archived), and a J8 case of `nextStep` for
  the open-train half of the scenario, which J6 (train merged) does not hold.
- **Not changed**: `docs/adr/0046-train-head-gate.md` (AC-2). Nit 2, the two additions to its
  decisions 5 and 6, is held by the coordinator because it edits an accepted record, which is the
  owner's call; it stays open and becomes its own unticked roadmap line at the archive.
  `scripts/test-map.json` is not edited: no script or test file is added or moved.

Non-goals: the other two follow-up lines of `train-head-gate` (`train-head-step-nits`,
`train-head-selection-nits`); any change of `deliver-check.mjs`, `train-head.mjs`, `change-loop.mjs`
or `roadmap-loop.mjs`; `docs/openspec-flow.md` (no pin asks for new text, requirements assumption F);
what a held change with a red or conflicting row is handed (`fix-train-head`, unchanged, not stated
here).

## Acceptance criteria

- AC-1: each of the three copies of the verifier's bullet says that in a conducted run the whole `trainHead` step runs through `roadmap-loop.mjs test-run --kind gate`; a T14 case of `train-head-gate.test.mjs` pins the sentence in all three.
- AC-2: `docs/adr/0046-train-head-gate.md` is untouched by this change; nit 2 stays open as its own unticked roadmap line.
- AC-3: the delta of `delivery-train` states that a held change that needs the row and lacks it is handed `verify` and waits only once the row is current; `openspec validate --strict` passes, and a test pins the scenario text.
- AC-4: `python3 scripts/check.py`, `gen-agents.mjs --check` and `gen-catalog.py --check` pass; the change's own-files gate passes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: the requirement "A change taken off returns to its own cycle" states that a held
  change lacking the simulated-head row it needs is handed `verify` first, and its "Held by the owner"
  scenario applies to a change whose row is not missing.

## Impact

- devkit-core: `plugins/core/agents/pr-verifier.md`, one sentence (patch).
- devkit-compozy: `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md`, regenerated (patch).
- Repository: `.compozy/agents/pr-verifier/AGENT.md` and `.compozy/kit-manifest.json` (installed
  copy and its digest); `plugins/openspec/hooks/train-head-gate.test.mjs`, three test cases (a test
  file only, no release of devkit-openspec); `openspec/specs/delivery-train/spec.md` at the archive.
- Dependencies: `train-head-gate` (archived as `openspec/changes/archive/2026-12-05-train-head-gate/`); ADR 0044
  decision 13 (the test slot); ADR 0046 decisions 4 and 6 (the row, a held delivery), read, not
  edited. No open decision is inherited.
- Exit criteria: the gates of `tasks.md` (`node scripts/test-suite.mjs --own-files --direct`, then
  `node scripts/test-suite.mjs --own-files`, with `python3 scripts/check.py`,
  `python3 scripts/gen-catalog.py --check` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check`)
  and `openspec validate train-head-doc-nits --type change --strict`.
