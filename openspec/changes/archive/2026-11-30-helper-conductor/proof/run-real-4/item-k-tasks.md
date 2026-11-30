```text
<!-- devkit-stage tasks result=passed attempt=1 commit=23a9b53caf88dd151663ffed70798b6f01899651 -->
# Tasks

Change: `item-k` · Date: 2026-11-29 · Owner: repository owner · PRD / tech spec: n/a · Plan: [proposal.md](proposal.md), [requirements.md](requirements.md)

No test command is declared and no test tooling may be added (`openspec/config.yaml` `context`; requirements assumption 4). Every check below is a plain shell command run from the repository root on the uncommitted working tree; no check reads a commit range. There is no setup group (no manifest, no dependencies) and no spec delta (the change sets `skip_specs: true`). The plan has one phase only, and its gate exits 0 when the phase is done.

## 1. Phase 1: the k file (`docs/k.txt`)

- [x] 1.1 Red check (expected to fail, not a gate). Before creating anything, run `test -e docs/k.txt; echo $?`: it prints `1`, and `sh scripts/gate-k.sh` exits non-zero. Record both outputs. If `docs/k.txt` already exists with content other than `item k` and one newline, do not overwrite it: stop and report. (AC-1)
- [x] 1.2 Create the folder `docs/` and the file `docs/k.txt` holding exactly `item k` followed by one newline (7 bytes, no other line). Verify with `printf 'item k\n' | cmp - docs/k.txt`: it exits 0 and prints nothing. (AC-1)
- [x] 1.3 Check that nothing outside `openspec/` but `docs/k.txt` changed and that `scripts/gate-k.sh` is untouched: `git status --porcelain --untracked-files=all -- . ':!openspec' ':!docs/k.txt'` prints nothing. (AC-2)
- [x] 1.4 Check the plan's shape: `grep -c '^## [0-9]' openspec/changes/item-k/tasks.md` prints `1`, and `grep -c 'sh scripts/gate-k.sh' openspec/changes/item-k/tasks.md` prints at least `1`. (AC-3)
- [x] 1.9 Gate: `sh scripts/gate-k.sh` exits 0. Covers AC-1; AC-2 and AC-3 are proven by 1.3 and 1.4 before it.

## Workflow follow-up

- pr-verifier writes `evidence.md`, then review-change writes the reviews. Neither is a task here.
- After the merge, archive the change and tick `item-k` in `openspec/roadmap.md`, as the `archive` guidance in `openspec/config.yaml` says.
```
