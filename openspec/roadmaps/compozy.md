# Roadmap: compozy

**CompozyOS.** Devkit running on CompozyOS instead of Claude Code.

## Round 21b: the CompozyOS driver's dogfood
- [x] compozy-driver-gaps (after: compozy-driver) — carries on the CompozyOS driver what `compozy-driver` left out (see `docs/compozy-kit.md`, "Not carried yet"): the delivery train steps and the `train` verb, the stage models with the retry one model up, and the dispatch of the `requirements-triage` seat; each gets its own proof on a real run

## Round 21c: follow-ups of compozy-driver-gaps
- [x] real-run-forced-failure-recipe (after: compozy-driver-gaps) — found by compozy-driver-gaps' real run (2026-11-29): a same-user seat with Bash undoes `chmod u+w` and `chflags nouchg`, so a forced failure by file permission cannot work; the recipe is a prerequisite broken outside the change's scope (a second top-level `context:` key in the scratch config, restored after the case); write it into the kit's real-run guide and the plan template.
- [x] guard-adrs-line-pin-order (after: compozy-driver-gaps) — found by compozy-driver-gaps' merges of main (2026-11-29): the `guard.test.mjs` pin "multi-roadmaps D-14 config" (and the `release-note.test.mjs` AC-14 tail) require the multi-roadmaps entry to be the last of the `ADRs:` line of `openspec/config.yaml`, so every later change that adds an ADR entry fails on a merge; make the pins find their entry by name, not by position.
- [x] claude-md-four-loops (after: compozy-driver-gaps) — found by compozy-driver-gaps' retro (2026-11-29): `CLAUDE.md` lines 63-64 name three CompozyOS loops; `.compozy/loops` holds four (`devkit-train` added); the owner edits `CLAUDE.md`.

## Round 42: follow-ups of commit-trailer-block
- [x] kit-manifest-stale-digest (after: commit-trailer-block) — found by commit-trailer-block's spec review (2026-12-05): the digest is stale on main since this change: .compozy/kit-manifest.json records sha256:8f543499 for agents/commit-and-pr/AGENT.md while .compozy/agents/commit-and-pr/AGENT.md is sha256:cd70bdd0; a change that regenerates an agent template and copies it into .compozy by hand leaves that digest stale, so a later template change before an installer run reports the unedited file as edited by the owner; the generator or its check keeps the manifest in step.
