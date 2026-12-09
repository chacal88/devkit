<!-- devkit-stage retro result=passed attempt=1 commit=9b2e752c3cbfe287227a5cab67e5fb25b2b96aeb -->
## Retro: merge-setup-timeout-test-load

**What went wrong.** U7 counted the calls a fake `gh` process logged after it started, with a 300 ms timeout. Under
load a start slower than the timeout was killed before it logged, so the count fell short and train 95 left the PR.
The load runs did not reproduce it: the old U7 also passed on the base, at 631.6 ms against its 300 ms bound, so the
margin was thin but not crossed in this run. The proof of the cause therefore rests on the red-at-base mutation and on
the injected spawner, not on a red load run.

**How to do it better.** A test of a timeout path gets the spawner as a seam (`makeGh`'s fourth parameter, default
`spawnSync`) and a fake that returns the timeout result, so the call count does not depend on the clock. The new U7
takes about 0.3 ms.

**What to remember.** A test that bounds a real child process by a timeout and then counts what the child itself
wrote measures the machine's load, not the code.

## Proposed updates

### `docs/conventions.md` (project-rule)
A test of a timeout path injects the spawner and a fake timeout result.
- before: the test rules do not say how a timeout path is tested
+ after: one sentence in the test rules: a test of a timeout path injects the spawner and a fake timeout result; it never runs a real child process with a short timeout, and never counts what the child logs on its own.
- Answer: approved
- Applied: yes
