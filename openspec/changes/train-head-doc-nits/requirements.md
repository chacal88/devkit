<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> train-head-doc-nits (after: train-head-gate) — review nits of train-head-gate (2026-12-05), none blocking: the verifier's bullet does not say that in a conducted run the step takes the test slot of ADR 0044; ADR 0046 does not name the rule that sets a failing row aside after a base merge, nor the base merge of a red run the base caused; the canonical delivery-train spec says a change the owner holds waits, while a held change that lacks the row is handed `verify`; its tests: the T14 text pins of `train-head-gate.test.mjs` for the verifier bullet and the flow page, `scripts/check.py` for the records

## Assumptions

- A: three documentation nits only; no behaviour of `deliver-check.mjs`, `train-head.mjs` or `change-loop.mjs` changes.
- B: the verifier's bullet lives in three copies (`plugins/core/agents/pr-verifier.md:40`, `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md:62`, `.compozy/agents/pr-verifier/AGENT.md:62`); all three change in one commit, and `gen-agents.mjs --check` stays green.
- C: the sentence for the slot is the one the ADR reviewer proposed: in a conducted run the whole step runs through `roadmap-loop.mjs test-run --kind gate` (ADR 0044 decision 13; `plugins/openspec/skills/devkit/SKILL.md` step 5).
- D (allowed by the owner, whose words `Pode editar a 0046` were typed in the coordinator session on 2026-12-06 and relayed by the coordinator before any review round): ADR 0046 gets its two additions inside decisions 5 and 6 (the set-aside rule of the spec requirement "A failing row is set aside once the branch merged its base"; the base merge of a red run whose failure comes from what the base brought, as the `fix-train-head` brief and the ship-change row have it since e5f56ffa). The record stays `accepted`; no decision is reversed.
- E: the canonical spec (`openspec/specs/delivery-train/spec.md`, requirement "A change taken off returns to its own cycle", scenario "Held by the owner") says what a held change that needs the simulated-head row and lacks it gets (`verify` first, since committing the new evidence moves the head and ends the held entry); done as a MODIFIED delta in this change, archived with it.
- F: the flow page (`docs/openspec-flow.md`) needs no new text unless a pin below asks for it.

## Acceptance criteria

- AC-1: each of the three copies of the verifier's bullet says that in a conducted run the whole `trainHead` step runs through `roadmap-loop.mjs test-run --kind gate`; a T14 case of `train-head-gate.test.mjs` pins the sentence in all three.
- AC-2: ADR 0046 decision 5 names the rule that sets a failing `train head` row aside once the branch merged its base, and decision 6 names the base merge of a red run whose failure the base brought; the record stays `accepted`, no other line of it changes; a T14 case pins both phrases.
- AC-3: the delta of `delivery-train` states that a held change that needs the row and lacks it is handed `verify` and waits only once the row is current; `openspec validate --strict` passes, and a test pins the scenario text.
- AC-4: `python3 scripts/check.py`, `gen-agents.mjs --check` and `gen-catalog.py --check` pass; the change's own-files gate passes.

## Out of scope

- The other two follow-up lines of train-head-gate (`train-head-step-nits`, `train-head-selection-nits`), including the red row after a fix confined to `openspec/`.
- Any code change.
