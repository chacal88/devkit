Verdict: approved
Commit: 6dd2316d0aaa794c3019b54a970cb8fc4f2c658f

## ADR review — boarded-pr-body-ac-ids

ADRs reviewed: ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0045 (`docs/adr/0045-train-draft-boarding.md`), ADR 0047 (`docs/adr/0047-train-failure-record.md`)

### Findings
None blocking or important.
- [nit] `openspec/changes/boarded-pr-body-ac-ids/proposal.md` § Impact — the cites of ADR 0022 decision 2 and ADR 0045 decision 1 are correct. Add that ADR 0045 decision 1 fixes the draft reason text, which this change keeps unchanged, even for a draft with an incomplete body.

### Summary
- ADR review — pass. 1 finding (0 blocking, 0 important, 1 nit).
- ADR 0022 decision 2: the body is part of the boarding contract, so an incomplete body keeping a change off the train conforms. Listing it in `skipped` adds visibility only.
- ADR 0045 decision 1: a draft keeps its single entry with the exact reason `its pull request is a draft`. `plugins/openspec/hooks/train-loop.mjs` checks the draft first, so a draft with an incomplete body gets only the draft entry.
- ADR 0047: the train record files and the `## Left` reasons are untouched. The new entry lives in `skipped`, not in the record's `Why` column.
- No open decision touched. No ADR contradicted. No superseder needed.
