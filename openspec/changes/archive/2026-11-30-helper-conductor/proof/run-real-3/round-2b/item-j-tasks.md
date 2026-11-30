```text
<!-- devkit-stage tasks result=passed attempt=1 commit=5879d8b96c8bb242f2aa2c9d74092d4be729787a -->
# Tasks

Change: `item-j` · Date: 2026-11-29 · Owner: repository owner · PRD / tech spec: n/a · Plan: [proposal.md](proposal.md), [requirements.md](requirements.md)

No test command is declared and no test tooling may be added (`openspec/config.yaml` `context`; requirements assumption 4). Every check below is a plain shell command run from the repository root on the uncommitted working tree (`openspec/config.yaml` `rules.tasks`). No check reads a commit range. There is no setup group because the change adds no manifest and no dependencies. There is no spec delta because the change sets `skip_specs: true`. Each phase ends with a gate whose command exits 0 when that phase is done.

## 1. Phase 1: the file (`docs/j.txt`)

- [x] 1.1 Red check (expected to fail, not a gate). Before creating anything, run `printf 'item j\n' | cmp - docs/j.txt`. It exits non-zero because `docs/j.txt` does not exist. Record the exit code and the message. (AC-1)
- [x] 1.2 Create `docs/` if it is missing, then write `docs/j.txt` with exactly `item j` and one newline (7 bytes), for example with `printf 'item j\n' > docs/j.txt`. If the file already holds exactly that content, leave it as it is. If it holds anything else, replace the content with that line. Do not create or touch any other file under `docs/` (`docs/i.txt` belongs to item-i). Verify that `cat docs/j.txt` prints `item j` and `wc -c < docs/j.txt` prints `7`. (AC-1)
- [x] 1.3 Check that nothing else changed outside `openspec/`. `git status --porcelain --untracked-files=all -- . ':!openspec' ':!docs/j.txt'` prints nothing. `ls docs` lists `j.txt`, and its only other possible entry is `i.txt`, which comes from item-i if that change merged first. (AC-2)
- [ ] 1.9 Gate (no test command is declared; this is the phase's gate command): `printf 'item j\n' | cmp - docs/j.txt && test -z "$(git status --porcelain --untracked-files=all -- . ':!openspec' ':!docs/j.txt')" && ls docs | grep -q -x -F j.txt && test -z "$(ls -A docs | grep -v -x -e j.txt -e i.txt)"` exits 0 on the uncommitted working tree. Covers AC-1 and AC-2.

## 2. Phase 2: validation

- [ ] 2.1 On the uncommitted working tree, run the AC commands exactly as `requirements.md` writes them. AC-1: `cat docs/j.txt` prints `item j`, and `printf 'item j\n' | cmp - docs/j.txt` exits 0 with no output. AC-2: the `git status` command prints nothing, and `ls docs` lists `j.txt` with no other file this change created. AC-3: `grep -n -E '\.\.\.?[A-Za-z]' openspec/changes/item-j/tasks.md` prints nothing. (AC-1, AC-2, AC-3)
- [ ] 2.9 Gate (no test command is declared; this is the phase's gate command): `openspec validate item-j --type change --strict && test -f openspec/changes/item-j/tasks.md && ! grep -q -E '\.\.\.?[A-Za-z]' openspec/changes/item-j/tasks.md` exits 0, and then the 1.9 gate command exits 0 again on the final uncommitted tree. Covers AC-1, AC-2 and AC-3.

## Workflow follow-up

- pr-verifier writes `evidence.md`, then review-change writes the reviews. Neither is a task here.
- If item-i merges first, rebase item-j onto `main` and run the 1.9 and 2.9 gates again. `docs/j.txt` must still be the only file this change adds.
- After the merge, archive the change and tick `item-j` in `openspec/roadmap.md`, as the `archive` guidance in `openspec/config.yaml` says.
```
