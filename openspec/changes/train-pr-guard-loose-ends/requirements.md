<!-- devkit-stage requirements result=passed attempt=1 commit=87c9eec4957b2a0e74d7874332adb6846396b4c9 -->
# Requirements

## Request

> train-pr-guard-loose-ends (after: train-pr-guard-several-changes) — review nits of train-pr-guard-several-changes (2026-12-06), none blocking: `judgeTrainHeads` returns a promise the dispatch of `guard.mjs` does not await (the pending import keeps the process alive); the `commonDirOf` null branch of `trainRecordProblem` has no test; the `roadmap-conductor` spec has no scenario for the refusal when `deliver-check.mjs` cannot be loaded beside `guard.mjs`. Test: in `plugins/openspec/hooks/guard.test.mjs`, a root outside a git repository is refused with the unreadable-record message.

## Assumptions

- Source of every answer: the roadmap line, `plugins/openspec/hooks/guard.mjs` (`guardBash`, `judgeTrainHeads`, `trainRecordProblem`, `commonDirOf`, the dispatch at the end of the file) and the `roadmap-conductor` spec (the train pull request requirement). The owner delegated the grill to the files.
- The dispatch line `else if (mode === 'bash') guardBash(readStdin());` in `plugins/openspec/hooks/guard.mjs` drops the promise `guardBash` returns for a `train/<n>` head. The change makes the dispatch wait for it (as `ci` already does with `.then(() => process.exit(process.exitCode || 0))`), so the verdict no longer depends on a pending import keeping the process alive. Behaviour is unchanged: a refusal still exits 2 through `block`, an allowed command still exits 0.
- "The unreadable-record message" of the roadmap line is, in the code, the message `trainRecordProblem` returns for a root with no readable `.git` (`commonDirOf` null): `the pull request of train/<n> needs its train record: the branch train/<n> holds no openspec/trains/<n>.md`. The test asserts that message; no new message is added.
- The `deliver-check.mjs` load failure is already pinned by a test in `guard.test.mjs` (message `... could not be loaded beside guard.mjs (`); only the spec scenario is missing. The change adds the scenario to the `roadmap-conductor` spec delta, with the refusal text the code gives.
- No product behaviour changes, no new message key, no ADR. Script stays `devkit-lite`.

## Acceptance criteria

- AC-1: `guard.mjs bash` run on a `gh pr create --head train/<n>` input whose root is a folder outside any git repository exits 2 with the message `the pull request of train/<n> needs its train record: the branch train/<n> holds no openspec/trains/<n>.md` (test in `plugins/openspec/hooks/guard.test.mjs`, covering the `commonDirOf` null branch).
- AC-2: the dispatch of `guard.mjs` for `bash` mode waits for the promise `guardBash` returns, so the process ends by an explicit exit after the verdict; a refused train head still exits 2 with its message and an allowed one exits 0 (the existing train pull request tests stay green).
- AC-3: the `roadmap-conductor` spec has a scenario saying that, when `deliver-check.mjs` cannot be loaded beside `guard.mjs`, the hook refuses the train pull request with a message saying so.

## Out of scope

- Any change to the train record rules, the claim rule or the other refusal messages.
- Moving `deliver-check.mjs` or adding a static import of it to `guard.mjs` (D-39).
