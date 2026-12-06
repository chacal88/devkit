<!-- devkit-stage retro result=passed attempt=1 commit=8bfb36cd0ccf983ad8d2f1f6aa556d7ff830d4d5 -->
## Retro: checker-fence-reader

1. Went wrong: the plan changed the fence rule of the delivery checker (an unclosed fence now hides the rest of the file) without searching the other readers of the same rule; the round-1 review found the `devkit-panel` spec still requiring the old reading (the panel keeps it in `plugins/panel/hooks/phases.ts`), which cost a spec delta and the roadmap line `panel-fence-reader`. One T7 assertion, `train-head-gate.test.mjs:164`, pinned the old unclosed-fence reading and had to change. After the PR was boarded a merge of the base conflicted on a test import line, and the evidence and two reviews went stale (about 1 h). Gate runs with `TMPDIR=/var/tmp/devkit-suite` gave 13 false failures because the nested run root exceeds 71 bytes. The guard let `evidence.md` through only from `pr-verifier` and reviewer verdicts only from the reviewers themselves, so the conducting session could not patch either file.
2. Better next time: before changing a rule that a checker reads, search the repository for every other reader of that rule (specs, scripts, tests by the rule's literal behaviour) and put each in the plan; run gates with a short `TMPDIR` such as `/var/tmp/ds`; merge the base before the evidence gate so a conflict lands before the evidence and reviews it would stale; hand `evidence.md` and verdict files to their own writers at once.
3. Remember: a rule changed in one reader is a contradiction in every other reader until each is changed or named in a roadmap line.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A second reader of the fence rule (the panel) was found only by the round-1 review | doc-gap | followup | project |
| 2 | A test pinned the old behaviour in one assertion | bug-class | memory-only | project |
| 3 | A base merge conflicting after boarding staled the evidence and two reviews | process-friction | followup | project |
| 4 | A `TMPDIR` of 21 bytes or more made nested run roots exceed 71 bytes and gave 13 false failures | environment | doc-update | project |
| 5 | The guard allows `evidence.md` only from `pr-verifier` and verdicts only from the reviewers | tooling | memory-only | project |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
New roadmap line: a gate run under a long `TMPDIR` fails on nested run roots over 71 bytes, with no message that names the cause.
- before: Round 52 is the last round of `openspec/roadmaps/train.md` on `main`; sibling changes hold Rounds 52 and 53 in other roadmaps or open PRs.
+ after: `## Round 55: follow-ups of checker-fence-reader` with the line `- [ ] suite-tmpdir-nested-root: `node scripts/test-suite.mjs` checks the 71-byte limit on the nested run roots of a test too, and prints one line naming the `TMPDIR` to shorten when a run would exceed it`.
- Answer: approved
Answered by the coordinator session on the owner's delegation in `openspec/standing-answers.md:7` ("the coordinator answers every retro proposal of a coordinated change"): `delegated to the coordinator session in openspec/standing-answers.md:7: approved`.
- Applied: yes


### `CONTRIBUTING.md` (doc-update)
One sentence in the `scripts/test-suite.mjs` paragraph: name a short `TMPDIR` for gate runs.
- before: Run a whole-suite gate with no other suite on the machine and a load average under about 20 (`uptime`).
+ after: Run a whole-suite gate with no other suite on the machine and a load average under about 20 (`uptime`), with a short `TMPDIR` such as `/var/tmp/ds`: a longer one (`/var/tmp/devkit-suite`) puts nested run roots over the 71 bytes and fails tests that bind a Unix socket.
- Answer: rejected: the cause stated in the sentence (a Unix socket) is not proven
Answered by the coordinator session on the owner's delegation in `openspec/standing-answers.md:7` ("the coordinator answers every retro proposal of a coordinated change"): `delegated to the coordinator session in openspec/standing-answers.md:7: rejected: the cause stated in the sentence (a Unix socket) is not proven`.

