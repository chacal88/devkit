<!-- devkit-stage review result=passed attempt=1 commit=3525965fc5571e734e318b29a55b2c7d4df94e97 -->
# Review

## Round 1

Reviewers: code-quality-reviewer (approved), test-coverage-reviewer (approved). Both read the diff at 3525965fc5571e734e318b29a55b2c7d4df94e97 and the saved outputs under proof/; no blocking or important finding, six nits (rejection test passes before the change too; a `.catch` printing a `devkit guard:` line is optional; the `.git` test cannot tell the `common === null` guard from the `gitRead` catch).

Consensus: PASS
