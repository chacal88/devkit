<!-- devkit-stage retro result=passed attempt=1 commit=413ec1dbdb7c13155eaece98aa8e8399fb8672fe -->
## Retro: train-pr-typed-and-roadmap-line

**What went wrong.** A draft of the guard code was written before the plan, against the rule that no code comes before the plan is approved. The coordinator caught it; the plan disclosed it in one sentence and the implementer then showed each test red without the guard code before green.

**What went well.** The rename test found a real bypass the plan had not named: `git diff --name-only` without `--no-renames` shows only the new path of a file renamed into a roadmap file. `-z --no-renames` and a three-dot (merge-base) comparison closed it, and each choice has a test that fails without it.

**What to remember.** A rule that lets a PR through by the files it changes reads the diff against the merge-base, with NUL separation and no rename detection, and falls back to today's judgement when the diff is empty or unreadable. Both are already covered by the nine `roadmap line pr` tests and the clause in `docs/openspec-flow.md`.

## Proposed updates

None. The rules these lessons touch already exist (no code before the plan; red before green), and the diff reading is pinned by tests, so no document or rule needs a new line.
