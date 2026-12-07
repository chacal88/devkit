# Release note

packs: []

## A real run merges a clean train pull request directly

- Repository: the proof of one real conducted run on a scratch project and its own scratch GitHub
  repository, in `openspec/changes/conductor-real-run-direct-train-merge/proof/`: a train pull request
  GitHub reported `CLEAN` at the session's read is merged by the `merge-train` step directly, its merge
  commit's body on the base holds the direct-merge text, the train head at the read, the pull request's
  `headRefOid` and the `--match-head-commit` value are one SHA, and `train-end --kind merged` releases
  the train's claim. No pack changes.
