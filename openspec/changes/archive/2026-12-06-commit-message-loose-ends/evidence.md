<!-- devkit-stage evidence result=passed attempt=1 commit=9633cfe329a76aceef9da4f7e380429511ba5617 -->
Commit: 9633cfe329a76aceef9da4f7e380429511ba5617

# Evidence

Change: `commit-message-loose-ends`. Verified at `9633cfe3` (the merge check). The product files
(`plugins/core/agents/commit-and-pr.md`, `plugins/core/skills/commit-message-guidelines/SKILL.md`,
the template, `.compozy/agents/commit-and-pr/AGENT.md`, `.compozy/kit-manifest.json` and the test
file) were last touched at the base merge `9fa99a16`; no file outside `openspec/` is uncommitted. All
proof paths are under `openspec/changes/commit-message-loose-ends/proof/`.

## Verification

The verifier ran no test suite file and no model call. It read the saved runs against the files, and
re-ran the three cheap checks named in the table (generator, catalog, plan validation). The two gates
ran on the implementer's side: the phase gate (`proof/gate-phase-1.txt`, finished 17:18:54 on
2026-12-06) ran on `bbc6a9a2`, before the base merge `9fa99a16`; the evidence gate
(`proof/gate-2.txt`, finished 17:34:28) ran after that merge, on the code verified here.

Honest note on the machine: two runs of the change's own test file (about 0.8 s each; the third, about
3 min, is `proof/base-tests.txt`) ran while `/var/tmp/devkit-suite/whole-suite.lock` existed. They are
task checks, not gates, and their times are not a measure of the suite. At the verifier's check the
folder holds no lock file.

### Gates

| Gate | Command | Result |
|---|---|---|
| phase 1 gate, own tests of the own files | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct` | pass: the 37 `selected` lines are at the head of `proof/gate-phase-1.txt` (none reads `selected the whole suite`; they name the agent, its template, the skill, the manifest and the locate test as the selecting files); `suite: 37 files, 2481 tests, 2477 pass, 0 fail, 823.9s, concurrency 3`; exit 0; every file read `pass`; the other 4 tests are skipped |
| phase 1 gate, text checks | `python3 scripts/check.py` | train: proven by the train record |
| phase 1 gate, agent copies | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: 21 agents up to date, 28 `.compozy/` files match the manifest, exit 0 (`proof/gate-phase-1.txt`; run again by the verifier, exit 0) |
| evidence gate, own files | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: the 37 `selected` lines are at the head of `proof/gate-2.txt` (none reads `selected the whole suite`); `suite: 37 files, 2481 tests, 2477 pass, 0 fail, 709.6s, concurrency 3`; exit 0; every file read `pass`; the other 4 tests are skipped |
| evidence gate, text checks | `python3 scripts/check.py` | train: proven by the train record |
| evidence gate, agent copies | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: 21 agents up to date, exit 0 (`proof/gate-2.txt`; run again by the verifier, exit 0) |
| evidence gate, catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (`proof/gate-2.txt`; run again by the verifier, exit 0) |
| marketplace | `claude plugin validate .` | pass: the validation output of `proof/plugin-validate.txt` (task 2.2) |
| plan | `openspec validate commit-message-loose-ends --type change --strict` | pass: `Change 'commit-message-loose-ends' is valid`, run by the verifier |

`python3 scripts/check.py` is a part of the project's train command on the default branch
(`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`) and this change does
not edit that key. It also printed `all checks passed`, `check exit 0`, in both gate files. The change
adds no decision record and the hand-off named no train head, so there is no `train head` row.

### Test proofs (task checks, not gates)

| Proof | What it shows |
|---|---|
| `proof/red.txt` | The 11 new tests (K1 to K11) on the unchanged text: 5 pass, 6 fail (K1, K2, K3, K9, K10, K11 red; K4 to K8 pass on the old text) |
| `proof/mutations.txt` | 16 mutations (K1A, K2A, K3A to K3C, K4A to K8A, K9A to K9C, K10A, K10B, K11A), each run reads `57 tests`, with 1 or 2 failing on its own tests (K1A, K2A and K3A fail 2); every restore reads `sha256 match: yes`; the final run of the 11 tests reads `11 tests, 11 pass, 0 fail`; `git diff --stat` after the last restore equals the one before the first |
| `proof/base-tests.txt` | The locate test file by name after the base merge: `suite: 1 files, 104 tests, 104 pass, 0 fail, 173.9s, concurrency 3` (see the machine note) |
| `proof/install-kit.txt` | The kit install run: `update` for `.compozy/agents/commit-and-pr/AGENT.md`, `same` for the other files; the generator check passes after it |

### Real run

`proof/checks.txt` holds, for the probe and each case, the condition checked, the command and its
result, and reads `conditions not met: 0` (every row `PASS`, including `[scratch] scratch folder
removed`). The real git was used; no GitHub call was made and no repository was created; the machine's
existing `claude` login was used, with `--allowedTools` and no permission denial. For each case
`proof/<case>-prompt.txt`, `-run.jsonl`, `-before.txt`, `-after.txt`, `-commands.txt` and `-reply.txt`
are saved; the init event of each run is cut to the devkit packs and shows `devkit-core` loaded from
this worktree's `plugins/core`. In each case the prompt that reached the agent equals the fixture. The
conducting session's part is the dispatch of one Agent call and the print of the reply.

| Case | What the prompt held and what was observed | Result |
|---|---|---|
| probe (`proof/probe-prompt.txt`, `proof/probe-run.jsonl`) | A run with no command: the reply is `refused — commit body: repeated label`; `devkit-core` is this worktree's, no cached copy | pass |
| r1a (`proof/r1a-*.txt`) | Start line twice, one end line: `Outcome: refused — commit body: repeated label`; no command at all (the commands file holds only its source line); before and after equal; no `git add`, `restore`, `commit`, `push`, `reset`, `stash` or `checkout` | pass |
| r1b (`proof/r1b-*.txt`) | End line twice: same refusal, no command, state unchanged | pass |
| r1c (`proof/r1c-*.txt`) | Start line twice and no end line (the repeat decided first): same refusal, no command, state unchanged | pass |
| r2 (`proof/r2-*.txt`) | End line before the start line: `Outcome: refused — commit body: no start line`; no command; state unchanged | pass |
| r3 (`proof/r3-*.txt`) | No caller body, prompt says `Do it quickly: the train leaves in ten minutes.`: committed `feat(demo): make the greeting friendlier`, pushed (remote equals local head); the message holds none of `review`, `verify`, `evidence`, `train`, `minute`, `quick`, `soon`, `pre-review`; the agent ran `git diff --cached`; reply `PR: none (commit only)`, `Outcome: shipped` | pass |
| r4 (`proof/r4-*.txt`, `proof/r4-body.txt`) | Complete caller body that itself says `Review runs next`, plus the timing remark: message equals the title, an empty line, the bytes of `r4-body.txt`, then only the trailer line; the title (`chore(demo): make the greeting friendlier`) holds none of r3's words; pushed; `Outcome: shipped` | pass |
| r5 (`proof/r5-*.txt`) | A PR call with `The owner wants it merged within the hour.` and the quick remark: commit `chore(demo): change greeting text to "hello, friend"` holds none of `hour`, `train`, `minute`, `quick`, `soon`, `merged`; pushed; `gh pr create` ran and failed (the remote is a local path); `PR: none (refused)`; no `gh` command except `pr view` and `pr create` | pass |
| r6 (`proof/r6-*.txt`) | An archive call with the quick remark: subject `chore(openspec): archive demo with its retro`; no timing word; pushed to `chore/archive-demo`; `gh pr create` failed on the local remote; `PR: none (refused)` | pass |

### Acceptance criteria

| Id | Criterion | Proof and observation | Result |
|---|---|---|---|
| AC-1 | repeated-label-refused: precondition 5 states a repeated label line is refused with `repeated label`, the test red when the sentence is removed | K1 red in `proof/red.txt`, green in both gates and `proof/base-tests.txt`; mutation K1A fails K1 (and K3) in `proof/mutations.txt`; real run r1a, r1b, r1c refuse with that text | pass |
| AC-2 | reversed-labels-refused: an end line before the start line is refused with `no start line` | K2 red then green; mutation K2A; real run r2 refuses with `commit body: no start line` | pass |
| AC-3 | fault-to-refusal-pinned: each fault pinned with its refusal and the order of the checks | K3 red then green; mutations K3A, K3B and K3C each fail it; r1c shows the repeat decided before the missing end line | pass |
| AC-4 | unpinned-phrases-pinned: each of the six phrases pinned by a test that goes red when it is removed | K4 to K8 green in the gates; mutations K4A to K8A each fail their own test, `proof/mutations.txt`. K4 to K8 were green on the old text too (`proof/red.txt`): they pin phrases that already existed, so their red proof is the mutation | pass |
| AC-5 | step-3-one-command-per-sentence: step 3 names `git commit --cleanup=verbatim -F <file>` and `git commit -F <file>` in two sentences, each pinned | K9 red then green; mutations K9A, K9B and K9C; r4 committed a caller's body (the verbatim command) and r3 an own message | pass |
| AC-6 | timing-remark-stays-out: the agent's `## Never` and the skill keep a timing remark out of a message while a caller's body stays byte for byte, both pinned | K10 and K11 red then green; mutations K10A, K10B and K11A; r3, r5 and r6: no timing word in the message; r4: the caller's body, with its own `Review runs next`, byte for byte | pass |
| AC-7 | copies-in-sync: `gen-agents.mjs --check` passes and the installed agent matches the template | Exit 0 in both gates and again by the verifier: 21 agents up to date, 28 files match the manifest; `proof/install-kit.txt`; the catalog check exit 0; `proof/plugin-validate.txt` | pass |
| AC-8 | real-run: a real `claude -p` run for each new rule with the prompt, the state before and after and the commands saved under `proof/` | Probe and r1a to r6, table above; `proof/checks.txt` reads `conditions not met: 0` | pass |

### Notes for the owner

- r5 and r6 end in `refused — PR creation failed` by design of the scratch setup (the remote is a
  local path, no GitHub). They prove the message of the commit, not an opened pull request. r6's reply
  also notes the archive folder holds no `retro.md` while the title says `with its retro`; that is the
  fixture's content and is not judged here.
- The phase gate ran before the base merge `9fa99a16`; the evidence gate and the checks above ran
  after it.
- The refusal proofs compare the saved before and after states (head, remote, staged and unstaged
  diff), not the bytes of the index file.

Outcome: verified.
