<!-- devkit-stage proposal result=passed attempt=1 commit=8b94aa6e56fab6487d147763a1b9801215c3f9e9 -->
# Proposal

Change: `kit-manifest-stale-digest` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, with the coordinator's delegated answers of 2026-12-06; the roadmap line
found by `commit-trailer-block`'s spec review; `release.md`). Script: `devkit-lite` (no `design.md`: the
how is in `tasks.md`, H-1 to H-6). Plan base: `8b94aa6` (`main` at `0c9f6b5`). `origin/main` has since
moved to `a2dc26d` (train 65); that range edits none of the files this plan names
(`git diff --stat 0c9f6b5 a2dc26d` touches no path under `plugins/compozy/`, `.compozy/`,
`docs/compozy-kit.md`, `scripts/test-map.json` or `openspec/specs/compozy-kit-setup/`).

## Why

This repository installs its own CompozyOS kit under `.compozy/`, and `.compozy/kit-manifest.json`
records the sha256 of every file the installer wrote so that a later installer run can tell a file the
project edited from one it did not. When a change regenerates an agent template and copies it into
`.compozy/` by hand, the copy is right but its recorded digest is not (as `commit-trailer-block` left
`agents/commit-and-pr/AGENT.md`); the next template change after that, before an installer run, then
reports the unedited file as `edited` by the owner. Today nothing compares `.compozy/` with its manifest
or with the templates on every pull request: `gen-agents.mjs --check`, the CI step that a template
change already passes, looks only at the templates.

## What Changes

- `plugins/compozy/kit/scripts/gen-agents.mjs --check` gains a second part, run only when the root holds
  `.compozy/`, and still writing nothing:
  - every file listed under `files` in `.compozy/kit-manifest.json` exists and its sha256 equals the
    recorded digest; a difference names the file, the recorded digest and the actual one; a missing file
    is named;
  - each `.compozy/agents/<role>/AGENT.md` equals `plugins/compozy/kit/templates/agents/<role>/AGENT.md`
    (the installer writes agents verbatim) and has a manifest entry; a differing agent, a missing
    installed agent and a missing entry are each named;
  - a missing or unreadable manifest is named;
  - any line of this part makes `--check` exit 1 and print the repair
    `run: node plugins/compozy/kit/scripts/install-kit.mjs .` on stderr, next to the generator's own
    `run:` line when the templates are stale too. On success a second line follows the existing one.
- The generator without `--check` is unchanged: it never writes `.compozy/`.
- `plugins/compozy/kit/scripts/gen-agents.test.mjs`: one test per guard, one for a root with no
  `.compozy/`, one that the named repair repairs, and one for the success output on this repository.
- `docs/compozy-kit.md` states what `--check` verifies and what repairs it.

Non-goals: changing `install-kit.mjs`, the manifest format or any recorded digest; making the generator
write `.compozy/`; an installed agent folder that no template has (`adoption.test.mjs` already pins this
repository's set); the manifest's `pack` and `inputs` fields; `CLAUDE.md`, `.github/workflows/ci.yml`
and `plugins/compozy/kit/templates/README.md` (editing that template would rewrite `.compozy/README.md`).

## Acceptance criteria

- AC-1: `stale-digest-refused`: with a manifest digest that differs from the file on disk, `gen-agents.mjs --check` exits 1 and names the file, the recorded digest, the actual digest and the repair command.
- AC-2: `agent-differs-from-template`: with a `.compozy/agents/<role>/AGENT.md` that differs from its template, `--check` exits 1 and names the role and the repair command; a missing installed agent or manifest entry is named too.
- AC-3: `clean-repo-passes`: on this repository as merged, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, and the existing checks (templates against sources) behave as before.
- AC-4: `check-only-reads`: `--check` writes no file, and a project with no `.compozy/` (a `--root` without one) is not refused by the new part.
- AC-5: `one-test-per-guard`: each guard of AC-1 and AC-2 has a test in `gen-agents.test.mjs` that fails when the guard is removed, and `scripts/test-map.json` stays consistent (`node scripts/test-suite.mjs --own-files` passes).
- AC-6: `docs-state-it`: `docs/compozy-kit.md` says what `--check` now verifies and what repairs it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `compozy-kit-setup`: one ADDED requirement, the check of the generated agents also holds this
  repository's installed kit to its manifest and to the templates, reading only and naming the
  installer as the repair (`specs/compozy-kit-setup/spec.md`). The existing requirement "The kit's
  agents are generated from the Claude agents" is unchanged.

## Impact

- devkit-compozy: `plugins/compozy/kit/scripts/gen-agents.mjs` (the `--check` path of `main`, a new
  exported `installedKitProblems`, the header comment) and its test file. No shipped template, loop or
  agent changes, so no installed `.compozy/` file of a project changes.
- Repository: `docs/compozy-kit.md`; CI's existing step `CompozyOS agents are up to date` now also fails
  on a stale `.compozy/`, with no edit to `.github/workflows/ci.yml`.
- `scripts/test-map.json`: no edit. No file is added or moved; `gen-agents.mjs` already maps to
  `gen-agents.test.mjs` and `git-seam.test.mjs`, the test file selects itself and the map's `scanners`,
  and `docs/compozy-kit.md` selects no test (ADR 0036 decision 2).
- Decisions cited: ADR 0036 decision 4 (`gen-agents.mjs --check` stays a whole check, never selective:
  this change keeps it so); ADR 0041 (no script of the suite's folders spawns git outside the seam: the
  new part spawns nothing); ADR 0034 (the release note carries the release). No ADR is added or amended.
- Open decisions inherited: none.
- Exit criteria: `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`,
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and
  `openspec validate kit-manifest-stale-digest --type change --strict` pass.
