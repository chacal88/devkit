<!-- devkit-stage requirements result=passed attempt=1 commit=466782280719d598f42f1cac7b7905b5fb8e5f3a -->
# Requirements

## Request

> Roadmap line load-and-machines-stale-texts of openspec/roadmaps/coordinator.md (left out by session-per-change-doc, 2026-12-13): three texts a person reads still say what docs/openspec-flow.md "The load." and "Other machines." no longer do.
>
> 1. The `machines` userConfig description of plugins/openspec/.claude-plugin/plugin.json ("Other machines /devkit roadmap may open changes on"), pinned by the test `roadmap-loop setting: the load_limit user setting`. The list places no change: it names the machines `/devkit status` asks and the one the `checkout` verb reaches.
> 2. The troubleshooting row of the held start in docs/openspec-flow.md ("or tell the session to start anyway").
> 3. The `roadmap-held` message (en and pt-BR) of plugins/openspec/hooks/change-loop.mjs ("Tell me to start anyway and it starts now").
>
> Texts 2 and 3 are false for an item not yet ordered, which is the only case the message is said for: start anyway reaches only changes that already hold `load`. Only texts and the tests that pin them change; no behaviour changes.
>
> The second line of the package, evidence-writer-isolated-worktree, is left out: specs-strict-map-every-spec (AC-9) already delivered it.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- `roadmap-held` of `plugins/openspec/hooks/change-loop.mjs` keeps its text, en and pt-BR, for the `next`/`tick` decision (`roadmap-loop.mjs#decide`), where start anyway does lift the load.
- A second message key, en and pt-BR, with no offer to start anyway, is used by the `conduct` line of `roadmap-loop.mjs` (an item not yet ordered) and by its `compozy-tick`; the planner names it.
- The `roadmap-conductor` scenario "The machine loaded" changes as a MODIFIED delta of its requirement, keeping every SHALL, within specs-strict's 500-character limit per requirement. The `roadmap-coordination` scenario "Loaded with nothing open" is unchanged.
- The `machines` description of `plugins/openspec/.claude-plugin/plugin.json` says what "Other machines." of `docs/openspec-flow.md` says: the list places no change; `/devkit status` asks the listed machines and `checkout` reaches one; empty lists none. Its title, type and default are unchanged.
- That manifest edit rides the train: `release-merge.mjs` applies a change's manifest fields beyond the version onto the base, and refuses only when the base edited the same field or the same lines.
- No ADR and no screen.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `machines-description-says-what-the-list-does`: the `machines` description no longer says `/devkit roadmap` may open changes on the listed machines; it says the list places no change and names what reads it, and `roadmap-loop setting: the load_limit user setting` pins the new text.
- AC-2 `unordered-held-line-offers-no-start-anyway`: with the load at or above the limit, the `conduct` line for a ready item not yet ordered and the `compozy-tick` held line name the item, the load and the limit and do not offer to start anyway, in en and pt-BR.
- AC-3 `next-tick-held-line-unchanged`: the `next`/`tick` decision still prints `roadmap-held` with its offer to start anyway.
- AC-4 `troubleshooting-row-true`: the held-start row of `docs/openspec-flow.md` no longer tells the reader that start anyway starts an item not yet ordered.
- AC-5 `spec-scenario-true`: the `roadmap-conductor` scenario "The machine loaded" no longer requires the offer to start anyway, and `openspec validate --specs --strict` passes with the delta applied.

## Out of scope

- Making start anyway reach an item not yet ordered (a behaviour change).
- `evidence-writer-isolated-worktree`: delivered by specs-strict-map-every-spec (AC-9).
- The `roadmap-machine-silent` troubleshooting row and the `load_limit` description ("above" for "at or above"): seen by the triage, noted in the retro.

## Answered by triage

1. [end effect] What must the `machines` description say the list does, given it places no change? → It names the machines `/devkit status` asks and the one `checkout` reaches; empty lists none (source: `docs/openspec-flow.md:331`)
2. [scope] Are SKILL.md step 8, ADR 0010's line about other machines, or `load_limit`'s description in scope? → No, the line names three texts only (source: `openspec/roadmaps/coordinator.md:180`)
3. [project rules] Does any accepted ADR require or forbid the wording? → None found; ADR 0054 decision 4 settles the behaviour, not the wording (source: `docs/adr/0054-roadmap-run-preopens-sessions.md`)

## Questions asked

1. [project rules] The `roadmap-conductor` spec requires the held line to offer start anyway, which the code does not honor for an item not yet ordered: may the change edit that scenario? → The coordinator, for the owner, chose a second key without the offer and a MODIFIED delta of that scenario, on devkit-lite with no ADR; `roadmap-held` keeps its text for `next`/`tick`.
