# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## the planner and the verifier prove each variant a criterion names

- **devkit-core**: the `change-planner` agent treats each alternative an acceptance criterion names
  (a change or an archive, a list of states, types or sources) as a variant and names in the plan's
  test table, for each variant, the test or the real run that covers it; one test serves several
  variants only when it asserts each, and a variant no test can cover takes a real run or a named
  command, never reading the code. The `pr-verifier` agent proves each variant with a test or a run
  that exercises it: a variant left to reading that the environment could have proven makes the
  criterion's row `fail:` and the outcome `defect-found`, and a variant the environment cannot
  produce reads `no proof: <variant>: <reason>`. A criterion keeps one row, with the worst result of
  its variants in the last cell.
- **devkit-compozy**: the generated `change-planner` and `pr-verifier` seats carry the agents' new
  text.
- Repository: tests in `deliver-check-records.test.mjs`.
