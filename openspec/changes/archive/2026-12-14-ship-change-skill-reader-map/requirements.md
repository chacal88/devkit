<!-- devkit-stage requirements result=passed attempt=1 commit=7896195fd318c0531662f53c539e076604ba5694 -->
# Requirements

## Request

> A package of two open lines of openspec/roadmaps/suite.md on which tests a file's edit selects, delivered as one change.
>
> 1. ship-change-skill-reader-map: "scripts/test-map.json's key plugins/openspec/skills/ship-change/SKILL.md does not list plugins/openspec/hooks/guard.test.mjs, which reads the skill, so an edit of the skill does not select it; list it, and make a test fail when a suite test reads the skill and the key leaves it out." List the readers through the exported helpers that read the skill and their callers too, not only literal paths. State on main at f87627a4: specs-strict-map-every-spec already lists guard.test.mjs in the key and test-map-documents.test.mjs fails when a reader is left out; that test knows one exported helper, shipSkill(), by a hardcoded name.
>
> 2. live-reader-guard-outside-families: "the live-reader guard of plugins/openspec/hooks/guard.test.mjs covers only the split test families; find the live reads of openspec/roadmap.md, openspec/config.yaml and docs/adr in the other test files and guard them, or state that there is none. Test: a live read added to a test outside the families, whose map key misses it, fails a test."
>
> Constraints: devkit-lite, no ADR, no screen, no rule reversal. Sibling changes tick-leftover-code-removal and guard-other-modes-crash edit guard.mjs and guard.test.mjs and land first.

## Assumptions

Classification: domain=process, type=bug, flags=[] (confirmed by the coordinator of the round, for the owner).

- `delivery.live` in `openspec/config.yaml` stays unchanged; the existing split-family guard of `plugins/openspec/hooks/guard.test.mjs` keeps its behaviour.
- The live-read derivation stays in `plugins/openspec/hooks/guard.test.mjs`; the change adds one test there and no new module. Moving it is a possible cleanup, noted in the retro and not as a roadmap line.
- Line 1's key entry and its guard are already on `main` (change `specs-strict-map-every-spec`); only the derivation of the exported helpers is left, in `plugins/openspec/hooks/test-map-documents.test.mjs#skillReaders`, in place of the hardcoded `shipSkill(` form.
- A read built at run time (a folder listing, a file name held in a variable) is not guarded; the new test's comment and `proposal.md` state the limit.

## Acceptance criteria

- AC-1: a suite test that calls an exported helper of a non-test module that reads the `ship-change` skill, directly or through another exported helper, and is not in the skill's key of `scripts/test-map.json`, fails a test that names it; a new helper of that kind is found without editing the test (mutation proof).
- AC-2: a suite test outside the split families that reads `openspec/roadmap.md`, `openspec/config.yaml` or a `docs/adr` file and is missing from that document's key of `scripts/test-map.json` fails a test that names the test and the key; the two live files list slow tests too, and a `docs/adr` key lists none.
- AC-3: every current reader found by AC-2 is listed in its key, so the guard is green on the tree (`openspec/config.yaml` gains at least `roadmap-board.test.mjs` and `specs-strict.test.mjs`).
- AC-4: the limit on run-time-built reads is stated in the new test's comment and in `proposal.md`.

## Out of scope

- A change of `delivery.live`, a move of the live-read derivation into a module, and reads built at run time.

## Questions asked

1. [scope] What does "guard them" mean? → The document's map key lists each reader; `delivery.live` stays unchanged.
2. [project rules] Where does the guard live? → The derivation stays where it is; the one test goes in `guard.test.mjs`, because two sibling changes edit that file and land first.
3. [edges] Reads built at run time? → Stated as a limit in the test's comment and in `proposal.md`.

### Answered by triage

1. [scope] Derive the exported helpers that read the skill, or only tick line 1? → Derive them; the request asks for the readers through the exported helpers and their callers (source: `openspec/changes/ship-change-skill-reader-map/requirements.md:8`)
