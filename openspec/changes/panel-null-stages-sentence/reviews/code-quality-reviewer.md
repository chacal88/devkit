Verdict: approved
Commit: 73a54384be8e40661c307f3572f49e610c10d067

## Quality review — panel-null-stages-sentence (round 1)

### Findings
- [nit] plugins/openspec/hooks/project-loop.mjs:187 — Outside this diff and pre-existing: a real run shows `next` on a previous-script slice fails with "Cannot read properties of null (reading 'state')", `next` on a marker-missing slice replies 'unknown step', and `status` fails on both with "reading 'id'", so only `archive` now gives the cause; suggested follow-up: a roadmap line in openspec/roadmaps/coordinator.md.
- [nit] plugins/openspec/hooks/project-loop.mjs:575 — The refusal tells the owner of a slice to finish it with /ship-change, which finishes a change and not a slice; declared as a known limit in proposal.md and already queued for the retro in tasks.md, so nothing to do in this change.
- [nit] scripts/test-map.json (direct entry of scripts/check.py) — The `direct` entry still lists only check-home-path.test.mjs, so a phase gate (`--own-files --direct`) of a later change to check_local_identity does not run its only own test; optionally add check-local-identity.test.mjs there and to OTHER_DIRECT_ENTRIES in test-suite.test.mjs.
- [praise] plugins/panel/hooks/screens.test.tsx:1486 — expectCause asserts, on both screens and in both languages, that the cause's sentence is drawn and none of the other four, so a wrong or duplicated branch of noStagesLine cannot pass, and the `toString` code pins the switch over an object lookup.
- [praise] scripts/check.py:464 — check_local_identity reads the config only when the root is its own git toplevel, so a scratch root inside another repository or with a fake .git is not judged, and its problem line carries no path and no address.

### Demonstrations run in this review (real output, scratch repositories, no test runner)

- AC-1: the output of `change-loop.mjs state` for four real scratch changes was fed through the panel's `parseState` and `noStagesLine`: `blocked`/`marker-missing` gave the lost-first-line sentence, `blocked`/`previous-script` the previous-script one, `archived` (empty code) the archived one, `blocked`/`wrong-branch` on branch `other` the other-branch one; `stages` was null in all four and both languages matched tasks.md H-1. The drawing of the row itself is covered by the plugin tests' rendered lines (proof/panel.txt, not rerun); the panel was not opened live.
- AC-2: `project-loop.mjs archive billing --lang en` on a `devkit-project` slice with a headerless `business.md` exited 2 with `archive-refused`, both with the flow pin (names `openspec/changes/billing/business.md` and the restore) and without it ("it began under the previous script"); `openspec/changes/billing` stayed and the archive folder stayed empty.
- AC-3: `scripts/check.py --root` on a scratch repository with a local `user.email` of `proof@example.com` printed the one line with both `--unset-all` commands and exited 1; `python3 scripts/check.py` in this worktree printed `all checks passed`.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise; open: F1, F2, F3; fixed: none; refuted: none
