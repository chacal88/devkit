<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> kit-manifest-stale-digest (after: commit-trailer-block) — found by commit-trailer-block's spec review (2026-12-05): the digest is stale on main since this change: .compozy/kit-manifest.json records sha256:8f543499 for agents/commit-and-pr/AGENT.md while .compozy/agents/commit-and-pr/AGENT.md is sha256:cd70bdd0; a change that regenerates an agent template and copies it into .compozy by hand leaves that digest stale, so a later template change before an installer run reports the unedited file as edited by the owner; the generator or its check keeps the manifest in step.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
