<!-- devkit-stage requirements result=passed attempt=1 commit=14a4f4b6f97e2d6c00e1f30653b4bcab3389f769 -->
# Requirements

## Request

> overlap-mediator-adr (after: overlap-mediator) — found by overlap-mediator's retro (2026-12-06): the overlap map lives in its own advice-only file `roadmap-overlaps.json` beside the run file, which keeps its closed field list (ADR 0044 decision 8, ADR 0013 decision 4), and no ADR records that decision. Draft an ADR with status proposed for the owner; never set it accepted.

Classification: domain=process type=feature flags=[] (confirmed)

No `architecture` flag: the change records a structure the code already has and changes no structure, responsibility or boundary.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The ADR records what the code does today. The map is written by `plugins/openspec/hooks/roadmap-loop.mjs` (`overlaps --change <id>`, `overlap-record --change <id> --group <key> --file <text>`) through `plugins/openspec/hooks/run-file.mjs` (`overlapFilePath`, `readOverlaps`, `updateOverlaps`), into `roadmap-overlaps.json` or `roadmap-overlaps-<name>.json` in the run file's folder, under that file's own lock.
- The ADR is `docs/adr/overlap-mediator-adr.md`, titled `# ADR [overlap-mediator-adr]: ...`, with `Status: proposed` and no number: `openspec/config.yaml` names `devkit.release_tag`, so the delivery numbers it at the merge (ADR 0034).
- The change carries `openspec/changes/overlap-mediator-adr/release.md` with `packs: []`: no pack changes.
- The ADR relies on ADR 0013 decision 4 and ADR 0044 decision 8 and amends or supersedes no record.
- The requirement in `openspec/specs/roadmap-conductor/spec.md` already states the behaviour, so the change carries no spec delta.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `adr-proposed`: `docs/adr/overlap-mediator-adr.md` exists with status `proposed` until the owner's plan approval, which accepts it only from the owner's own words, and states where the overlap map is kept, that the run file's field list stays closed, and that the map is advice only.
- AC-2 `adr-matches-code`: every statement the ADR makes about the file, its name, its lock, its entries and what reads it is true of the code and the spec at the change's head.
- AC-3 `no-behaviour-change`: no behaviour changes.
- AC-4 `checks-pass`: `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`, `claude plugin validate .` and `openspec validate overlap-mediator-adr --strict` pass.

## Out of scope

- Moving the map into the run file, or changing the overlap check, its mediator or its spec.
- Setting the ADR `accepted` by anyone but the owner: only the owner's own words, in the plan approval, accept it (the loop's `accept-decisions` step then writes it); editing any accepted ADR.
- The live proof of the overlap check in a real tick (roadmap line `overlap-check-live-proof`).

## Questions asked

1. [project rules] Should the overlap map stay in its own advice-only file, or move into the run file? Asked by the coordinator as `Aceita as três recomendações (guarda bloqueia, mapa fica como está, sessão solta o trem)?` → owner, on 2026-12-12, relayed by the coordinator: `Aceito as três`. The map stays in `roadmap-overlaps.json` beside the run file, the run file keeps its closed field list, and no behaviour changes.
