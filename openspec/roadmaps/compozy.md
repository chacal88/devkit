# Roadmap: compozy

## Round 21b: the CompozyOS driver's dogfood
- [x] compozy-driver-gaps (after: compozy-driver) — carries on the CompozyOS driver what `compozy-driver` left out (see `docs/compozy-kit.md`, "Not carried yet"): the delivery train steps and the `train` verb, the stage models with the retry one model up, and the dispatch of the `requirements-triage` seat; each gets its own proof on a real run

## Round 21c: follow-ups of compozy-driver-gaps
- [ ] real-run-forced-failure-recipe (after: compozy-driver-gaps) — found by compozy-driver-gaps' real run (2026-11-29): a same-user seat with Bash undoes `chmod u+w` and `chflags nouchg`, so a forced failure by file permission cannot work; the recipe is a prerequisite broken outside the change's scope (a second top-level `context:` key in the scratch config, restored after the case); write it into the kit's real-run guide and the plan template.
- [ ] guard-adrs-line-pin-order (after: compozy-driver-gaps) — found by compozy-driver-gaps' merges of main (2026-11-29): the `guard.test.mjs` pin "multi-roadmaps D-14 config" (and the `release-note.test.mjs` AC-14 tail) require the multi-roadmaps entry to be the last of the `ADRs:` line of `openspec/config.yaml`, so every later change that adds an ADR entry fails on a merge; make the pins find their entry by name, not by position.
- [ ] claude-md-four-loops (after: compozy-driver-gaps) — found by compozy-driver-gaps' retro (2026-11-29): `CLAUDE.md` lines 63-64 name three CompozyOS loops; `.compozy/loops` holds four (`devkit-train` added); the owner edits `CLAUDE.md`.
