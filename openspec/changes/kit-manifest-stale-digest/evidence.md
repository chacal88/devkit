<!-- devkit-stage evidence result=passed attempt=2 commit=5c0bef68af08811a0c4174077931b8502dd990ad -->
Commit: 5c0bef68af08811a0c4174077931b8502dd990ad

# Evidence: kit-manifest-stale-digest

## Verification

### Gates

The gate of task 1.6 ran as one `&&` chain, exit 0, saved in `proof/gate.txt`. Load at its start was
19.32 18.49 16.22 with other sessions' test-suite runs in progress (load at its end 21.08 19.54 16.99),
so its seconds are not a timing; `--concurrency=3`, `TMPDIR=/var/tmp`.

| Gate | Command | Result |
| --- | --- | --- |
| selective tests | `node scripts/test-suite.mjs --own-files` | pass: `selected` lines in `proof/gate.txt`: `plugins/compozy/kit/scripts/gen-agents.test.mjs` (by `gen-agents.mjs`, `gen-agents.test.mjs`), `plugins/openspec/hooks/git-seam.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`, `plugins/openspec/hooks/test-tmp.test.mjs`; every file `pass`; `suite: 5 files, 395 tests, 395 pass, 0 fail, 156.7s, concurrency 3` |
| selective tests, after the merge of train 67 | `node scripts/test-suite.mjs --own-files` | pass: `selected` lines in `proof/gate-merge67.txt`: `plugins/compozy/kit/scripts/adoption.test.mjs` (by `.compozy/kit-manifest.json`), `plugins/compozy/kit/scripts/gen-agents.test.mjs` (by `gen-agents.mjs`, `gen-agents.test.mjs`), `plugins/compozy/kit/scripts/install-kit.test.mjs` (by `.compozy/kit-manifest.json`), `plugins/openspec/hooks/git-seam.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`, `plugins/openspec/hooks/test-tmp.test.mjs`, `plugins/openspec/skills/devkit/scripts/kit-installer.test.mjs` (by `.compozy/kit-manifest.json`); every file `pass`; `suite: 8 files, 483 tests, 483 pass, 0 fail, 72.3s, concurrency 3`; load 13.1 at its start, so the seconds are not a timing; `check.py`, `gen-agents --check` and `openspec validate` also green in that file |
| names and links | `python3 scripts/check.py` | pass: `all checks passed` (in `proof/gate.txt`; run again here, exit 0) |
| agents up to date | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` and `.compozy/: 28 files match kit-manifest.json and 21 agents match their templates`; exit 0 (also run again here) |
| map and kit unchanged | `git diff --exit-code -- scripts/test-map.json .compozy` | pass: exit 0 in `proof/gate.txt` |
| change valid | `openspec validate kit-manifest-stale-digest --type change --strict` | pass: `Change 'kit-manifest-stale-digest' is valid` |

Re-run in this verification: `TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 plugins/compozy/kit/scripts/gen-agents.test.mjs`
exit 0, `pass` on the file, `suite: 1 files, 34 tests, 34 pass, 0 fail, 30.7s, concurrency 3` (load average 24.72 at the end). The nine
`kit-manifest-stale-digest` tests all passed. The whole selective gate was not re-run.

After the merge of origin/main (train 67, merge 60df7b2b), which left the real `.compozy/kit-manifest.json` stale after PR 287 changed three agents, the new check caught it. `install-kit.mjs .` was run (only `.compozy/kit-manifest.json` changed) and `copyOfKit()` in `gen-agents.test.mjs` now starts its copies consistent (installed agents equal the templates, every manifest digest recomputed), so the AC-2 whole-output tests no longer depend on the real repo's state; the two real-repo tests (`the repository is up to date` and AC-3) stay as the guard on the real `.compozy/`. The coordinator ran it with one real manifest digest corrupted: the AC-2 tests still passed and only those two real-repo guards failed. That run is not saved as a file; this line reports it as told, not as seen here.

Re-run in this verification (attempt 2): `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exit 0 (`21 CompozyOS agents are up to date`; `.compozy/: 28 files match kit-manifest.json and 21 agents match their templates`); `TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 plugins/compozy/kit/scripts/gen-agents.test.mjs` exit 0, `pass` on the file, `suite: 1 files, 34 tests, 34 pass, 0 fail, 10.0s, concurrency 3` (load average 9.7 at its end).

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | stale-digest-refused | Test "a stale digest exits 1 naming the file, both digests and the installer, and writes nothing" passes (`proof/green.txt`, re-run). Real run on a scratch copy with one digest set to a stale value: exit 1, stderr names `.compozy/agents/commit-and-pr/AGENT.md`, the recorded digest, the actual digest and `run: node plugins/compozy/kit/scripts/install-kit.mjs .` (`proof/real-run.txt`). Also a missing listed file and a missing or unreadable manifest each exit 1 naming it (own tests; guards L1, L2, L3 each make their test fail, `proof/mutations.txt`). | pass |
| AC-2 | agent-differs-from-template | Tests: differing installed agent, template with no installed agent, agent with no manifest entry, each exit 1 naming the role and the installer; mutations L5, L6, L7 each fail their own test (`proof/mutations.txt`). The test "the named repair repairs" passes, and in the real run the installer made `--check` exit 0. | pass |
| AC-3 | clean-repo-passes | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` on this repository: exit 0, two lines as above (run here and in `proof/gate.txt`). Test "this repository passes and says its installed kit matches" passes; the existing `compozy-agents` tests still pass (34 of 34). | pass |
| AC-4 | check-only-reads | Real run: sha256 of every file under the scratch `.compozy/` equal before and after the failing `--check` (`proof/real-run.txt`); the stale-digest test asserts no write; test "a root with no .compozy/ passes as before and gets none" passes. | pass |
| AC-5 | one-test-per-guard | Seven guards L1 to L7, each removed in turn, each failing its own test (`proof/mutations.txt`); red half in `proof/red.txt` (8 of 9 failing before the implementation, `suite: 1 files, 9 tests, 1 pass, 8 fail`); green in `proof/green.txt` (9 of 9). `node scripts/test-suite.mjs --own-files` passes and `git diff --exit-code -- scripts/test-map.json` is clean. | pass |
| AC-6 | docs-state-it | `docs/compozy-kit.md` line 47 names the files that differ and the repair `node plugins/compozy/kit/scripts/install-kit.mjs .`; `grep -F kit-manifest.json` prints 2 lines; `python3 scripts/check.py` passes. | pass |

No criterion lacks proof. Preview, UI and deploy surfaces: none touched.

Outcome: verified
