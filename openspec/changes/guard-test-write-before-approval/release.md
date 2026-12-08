# Release note

packs: []

## The guard's refusal of a test file before the plan approval is pinned

- Repository: new cases of `plugins/openspec/hooks/guard.test.mjs` pin that, on a flow 3 `devkit-lite`
  change, a write to a product test file is refused to the main session, `tdd-implementer`,
  `e2e-tester` and a shell redirect while `approval.md` is missing or not APPROVED, and allowed after
  `- Status: APPROVED`; the change's own folder and the adr-author's record stay open before the
  approval. No hook's behaviour changes. No pack changes.
