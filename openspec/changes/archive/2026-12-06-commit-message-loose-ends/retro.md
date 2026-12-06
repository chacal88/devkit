<!-- devkit-stage retro result=passed attempt=1 commit=31ca6385a633484dc91defc722f0a65af511c28b -->
## Retro: commit-message-loose-ends

1. Went wrong: the conducting session checked the suite lock (`/var/tmp/devkit-suite/whole-suite.lock`) in the same
   command that ran the suite file, so one 3-minute run of the locate test (and two short runs by the implementer)
   happened while another session held the lock; the lock check printed after the run had started. A first gate part
   was started on a base that `origin/main` had already passed by 569 files and had to be stopped and run again after
   the merge. Both are recorded in `evidence.md`. Review round 1 approved on all four reviewers; the nits (K4 to K8 are
   green on the old text, the timing examples exist in two copies) are left open by design.
2. Better next time: test the lock in its own command and start the run only when that command shows it absent;
   fetch and merge the base before starting a gate part, not after. The real run cases of a prose rule (each fault, with
   and without a caller's body) ran in parallel in their own fixtures, which kept the proof short.
3. Remember: a refusal text that orders its faults (repeated, no start, no end, empty) needs a test of the order, and a
   timing remark of a caller's prompt belongs to the call, not to the commit.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Lock tested in the same command as the run; a gate started before the base merge | process-friction | none | project |
| 2 | Order of refusals pinned by a test and one real run | regression-gate | none | project |

## Proposed updates

None.
