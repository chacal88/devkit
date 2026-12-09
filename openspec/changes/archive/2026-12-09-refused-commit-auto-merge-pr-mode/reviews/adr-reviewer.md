Verdict: approved
Commit: e84afca8d139f5dc5612a99949717cf3af0da3bc

## ADR review — refused-commit-auto-merge-pr-mode

### Findings
- [nit] docs/adr/0048-push-after-refused-commit.md:74-78 — Consequences bullet names the pr-mode-without-train limit this change closes; design D-4 leaves it historical and does not edit the accepted ADR, which is consistent with the ADR rules; consider a Note at delivery if the owner asks.

ADRs reviewed: ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`, incl. its 2026-12-08 Note), ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), ADR 0018 (`docs/adr/0018-the-delivery-model-is-chosen-per-project.md`), ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`).

The change reads the pull request's auto-merge in pr mode only while a refused commit is held (`deliver-check.mjs` collectState). That sits inside the ADR 0048 Note, which names the change's pull request with no ship mode. It enables nothing, so ADR 0002's merge-mode-only enabling and ADR 0018 decision 2 hold. The hold, its place and the owner-only lift (ADR 0048 decisions 2 and 4) are unchanged, and the marker reading (ADR 0055 decision 3) is the same function on the same refs. No ADR needs a superseder and no open decision is touched. The design quotes the scope sentence and says which side the change is on.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
