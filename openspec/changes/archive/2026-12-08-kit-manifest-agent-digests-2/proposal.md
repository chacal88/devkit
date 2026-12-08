<!-- devkit-stage proposal result=passed attempt=1 commit=dcb98de3c0b098994f077ed8b7eda21e2a19608d -->
# Proposal

Change: `kit-manifest-agent-digests-2` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech spec: n/a
(sources: `requirements.md`, with the coordinator's delegated answers; the roadmap line found by
`evidence-variant-needs-test`'s review of 2026-12-06; `release.md`). Script: `devkit-lite` (no
`design.md`: the how is in `tasks.md`, H-1 to H-6). Plan base: `dcb98de` (`main` at `3910751`, train 96).
On the plan base `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0 and prints
`.compozy/: 28 files match kit-manifest.json and 21 agents match their templates`.

## Why

A change that edits a Claude agent file (`plugins/core/agents/*.md` or `plugins/openspec/agents/*.md`)
runs `gen-agents.mjs`, which rewrites the template under `plugins/compozy/kit/templates/agents/`; the
installed copy under `.compozy/agents/` and its digest in `.compozy/kit-manifest.json` are then brought
along by hand, and a copy made by hand leaves the old digest, so `install-kit.mjs` later reports that
unedited agent `edited`. Since `kit-manifest-stale-digest`, `gen-agents.mjs --check` (CI's step
`CompozyOS agents are up to date`) already fails on such a stale digest, but nothing writes the right
digest short of a full installer run.

## What Changes

The roadmap line allows two remedies: the generator refreshes the digests, or the gate fails when they
differ. This change takes both, and only one of them is new work: the failing gate exists and is pinned
by the `kit-manifest-stale-digest` tests of `gen-agents.test.mjs`, so `--check` is unchanged, and the
new work is the generator's write mode.

- `plugins/compozy/kit/scripts/gen-agents.mjs` without `--check`, after it writes the templates, and only
  when the root holds `.compozy/kit-manifest.json` and that file parses with a `files` object, refreshes
  the installed agents. For each role of `PACKS` (the agents it just generated):
  - the installed `.compozy/agents/<role>/AGENT.md` absent, equal to the digest the manifest records for
    it (unedited), or already equal to the new template: the template is written to the copy (no write
    when the bytes are already equal) and `files["agents/<role>/AGENT.md"]` is set to the template's
    sha256, one line naming the copy as refreshed when its bytes or its digest changed;
  - otherwise (the project edited it): the copy and its digest are left as they are, and one line names
    it and the installer, which shows its difference.
  - The manifest is rewritten only when an entry changed, in the installer's own format (`version`,
    `pack` and `inputs` kept as they are, `files` with sorted keys, `JSON.stringify(..., null, 2)` and a
    final newline). No other file under `.compozy/` is written; the exit code stays 0.
- A root with no `.compozy/`, with no manifest, or with a manifest that cannot be read is written exactly
  as today: nothing under `.compozy/`, the same single output line.
- `--check` is unchanged: it writes nothing and still fails on a stale digest or a differing copy.
- The header comment of `gen-agents.mjs` and the section `## The agents and the seat` of
  `docs/compozy-kit.md`: the "only reads" sentence is about `--check`; the write mode refreshes the
  installed agents and their digests.
- `plugins/compozy/kit/scripts/gen-agents.test.mjs`: one test per branch of the refresh, one for the
  roots it leaves alone, one that `--check` still writes nothing after a source edit.

Non-goals: changing `install-kit.mjs` or the manifest format; the digests of `config.toml`, `README.md`,
the loops and `bin/devkit-kit` (the generator does not own them); an installed agent whose role left
`PACKS` (its template folder is removed as today, its installed copy and its entry are not touched);
the manifest's `pack` and `inputs` fields; a failure exit for an edited agent (the check already fails
on it); `plugins/compozy/kit/templates/README.md` (editing it would rewrite `.compozy/README.md`).

## Acceptance criteria

- AC-1: After a source agent is edited, `gen-agents.mjs` (no flag) on a root whose `.compozy/` matches its manifest rewrites that agent's installed copy and its manifest digest; `gen-agents.mjs --check` then exits 0 and `install-kit.mjs` on that root reports no agent `edited`.
- AC-2: An installed agent the project edited is not overwritten and its manifest digest is not changed; the run names it.
- AC-3: A root with no `.compozy/` gets no `.compozy/` and a run on this repository's own root leaves `--check` green.
- AC-4: `--check` still writes nothing under `.compozy/`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `compozy-kit-setup`: one ADDED requirement, generating the kit's agents also refreshes this
  repository's installed agents and their manifest digests, leaving an agent the project edited
  (`specs/compozy-kit-setup/spec.md`). The requirements "The kit's agents are generated from the Claude
  agents" and "The agents' check holds the installed kit to its manifest and templates" are unchanged.

## Impact

- devkit-compozy: `plugins/compozy/kit/scripts/gen-agents.mjs` (the write path of `main`, one new
  internal function, the header comment) and its test file. No template, loop or installer changes, so
  no project's installed `.compozy/` changes by installing the pack; the new writes happen only when the
  generator runs, which is in the devkit repository.
- Repository: `docs/compozy-kit.md`. CI's step `CompozyOS agents are up to date` and
  `.github/workflows/ci.yml` are unchanged. `.compozy/` is not edited by this change (it already matches
  its manifest on the plan base).
- `scripts/test-map.json`: no edit. No file is added or moved; `gen-agents.mjs` already maps to
  `gen-agents.test.mjs` and `plugins/openspec/hooks/git-seam.test.mjs`, and `docs/compozy-kit.md` has no
  key (ADR 0036 decision 2).
- Decisions cited: ADR 0036 decision 4 (`gen-agents.mjs --check` stays a whole check, never selective;
  kept); ADR 0041 decision 1 (no production script of the suite's folders spawns git outside the seam:
  the new code spawns nothing); ADR 0034 (the release note carries the release); ADR 0024 (the kit and
  its seats). No ADR is added or amended.
- Open decisions inherited: none.
- Exit criteria: `node scripts/test-suite.mjs --own-files --direct` (the phase gate),
  `node scripts/test-suite.mjs --own-files` (the evidence gate), `python3 scripts/check.py`,
  `python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`
  and `openspec validate kit-manifest-agent-digests-2 --type change --strict` pass.
