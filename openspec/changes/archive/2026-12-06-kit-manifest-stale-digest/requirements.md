<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> kit-manifest-stale-digest (after: commit-trailer-block) — found by commit-trailer-block's spec review (2026-12-05): the digest is stale on main since this change: .compozy/kit-manifest.json records sha256:8f543499 for agents/commit-and-pr/AGENT.md while .compozy/agents/commit-and-pr/AGENT.md is sha256:cd70bdd0; a change that regenerates an agent template and copies it into .compozy by hand leaves that digest stale, so a later template change before an installer run reports the unedited file as edited by the owner; the generator or its check keeps the manifest in step.

## Classification

domain=process type=fix flags=[] (confirmed: coordinator's delegated answer, session message of 2026-12-06)

## Assumptions

- The answers below are the coordinator's, 2026-12-06, "as you recommend" for each question; none is a typed owner approval.
- On current `main` the digest is no longer stale: `.compozy/kit-manifest.json`, `.compozy/agents/commit-and-pr/AGENT.md` and `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` all read `sha256:5e60521a`. What is missing is the guard: nothing compares this repository's own `.compozy/` with its manifest or with the templates.
- The guard lives in `plugins/compozy/kit/scripts/gen-agents.mjs --check`, the check a change that regenerates a template already runs; no new command enters the table of `CLAUDE.md`.
- `--check` only reads. When it finds a difference it names the file and the repair, `node plugins/compozy/kit/scripts/install-kit.mjs .`, which rewrites `.compozy/` and the manifest together. The generator writes nothing under `.compozy/`.
- The scope is every file listed under `files` in `.compozy/kit-manifest.json` (digest recomputed from the file on disk, a missing file named), plus each `.compozy/agents/<role>/AGENT.md` against its template under `templates/agents/<role>/AGENT.md` (agents are installed verbatim).
- The script stays `devkit-lite`: no screen, no new contract, no ADR.

## Acceptance criteria

- AC-1 `stale-digest-refused` — with a manifest digest that differs from the file on disk, `gen-agents.mjs --check` exits 1 and names the file, the recorded digest, the actual digest and the repair command.
- AC-2 `agent-differs-from-template` — with a `.compozy/agents/<role>/AGENT.md` that differs from its template, `--check` exits 1 and names the role and the repair command; a missing installed agent or manifest entry is named too.
- AC-3 `clean-repo-passes` — on this repository as merged, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, and the existing checks (templates against sources) behave as before.
- AC-4 `check-only-reads` — `--check` writes no file, and a project with no `.compozy/` (a `--root` without one) is not refused by the new part.
- AC-5 `one-test-per-guard` — each guard of AC-1 and AC-2 has a test in `gen-agents.test.mjs` that fails when the guard is removed, and `scripts/test-map.json` stays consistent (`node scripts/test-suite.mjs --own-files` passes).
- AC-6 `docs-state-it` — `docs/compozy-kit.md` says what `--check` now verifies and what repairs it.

## Out of scope

- Changing `install-kit.mjs`, the manifest format or the digests of any other file.
- Making the generator write `.compozy/`.
- Editing `CLAUDE.md`.

## Answers

- Coordinator, 2026-12-06: (1) extend `gen-agents.mjs --check`, not `scripts/check.py`; (2) `--check` reads and names the repair, the generator does not write `.compozy/`; (3) every manifest file against the disk plus the agents against their templates, one test per guard.
