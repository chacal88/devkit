<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> found by evidence-variant-needs-test's review (2026-12-06): a change that edits `plugins/core/agents/*.md` regenerates the CompozyOS templates and the `.compozy/agents` copies, but `.compozy/kit-manifest.json` keeps the old digests of the agents, so `install-kit` reports them edited; the generator or a check refreshes the digests, or the gate fails when they differ.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Confirmed by the coordinator, who holds the owner's delegation for this batch: the fix is in `plugins/compozy/kit/scripts/gen-agents.mjs`. Its write mode (no `--check`), when the root holds `.compozy/kit-manifest.json`, refreshes each installed `.compozy/agents/<role>/AGENT.md` and its entry in `files` of the manifest.
- A copy the project edited (present, different from its template and from its recorded digest) is left in place and named; the manifest keeps its old digest, so `install-kit` still reports it `edited`.
- `--check` keeps its behaviour: it writes nothing and fails on a stale digest or a differing copy (already pinned by the `kit-manifest-stale-digest` tests).
- The existing test file `plugins/compozy/kit/scripts/gen-agents.test.mjs` is extended; no new test file.
- A root with no `.compozy/` or no manifest is written as before: nothing under `.compozy/`.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: After a source agent is edited, `gen-agents.mjs` (no flag) on a root whose `.compozy/` matches its manifest rewrites that agent's installed copy and its manifest digest; `gen-agents.mjs --check` then exits 0 and `install-kit.mjs` on that root reports no agent `edited`.
- AC-2: An installed agent the project edited is not overwritten and its manifest digest is not changed; the run names it.
- AC-3: A root with no `.compozy/` gets no `.compozy/` and a run on this repository's own root leaves `--check` green.
- AC-4: `--check` still writes nothing under `.compozy/`.

## Out of scope

- Loops, `config.toml`, `README.md` and `bin/devkit-kit` digests: only the agents the generator owns.
- Changing `install-kit.mjs`.
