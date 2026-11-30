```text
<!-- devkit-stage tasks result=passed attempt=1 commit=b4fa90b4e6568ef68d3ea493fd1f34f3cff56366 -->
# Tasks

Change: `item-i` · Date: 2026-11-29 · Owner: repository owner · PRD / tech spec: n/a · Plan: [proposal.md](proposal.md), [requirements.md](requirements.md)

No test command is declared, and no test tooling may be added (`openspec/config.yaml` `context`; requirements assumption 4). Every check below is a plain POSIX shell command run from the repository root. There is no setup group because the change adds no manifest and no dependencies. There is no spec delta because the change sets `skip_specs: true`.

Every task and gate runs on the uncommitted working tree (`openspec/config.yaml` `rules.tasks`). None needs a commit, and none uses a commit range such as `origin/main...HEAD`. `git diff --name-only origin/main` compares the working tree with the local `origin/main` ref, and `git ls-files --others --exclude-standard` lists the file while it is untracked. Do not fetch. Each phase ends with a gate whose command exits 0 when that phase is done.

## 1. Phase 1: the file (`docs/i.txt`)

- [x] 1.1 Red check (expected to fail, not a gate). Before creating anything, run `printf 'item i\n' | cmp -s - docs/i.txt`. It exits non-zero because `docs/` and `docs/i.txt` do not exist at the base. Record the exit code. (AC-1, AC-2)
- [x] 1.2 Create the folder `docs/` and the file `docs/i.txt`, whose whole content is the 7 bytes `item i\n` (the line `item i`, no quotes, then one newline), for example with `mkdir -p docs && printf 'item i\n' > docs/i.txt`. Add no other file to `docs/`. Verify with `cat docs/i.txt`: it prints exactly `item i`. Then `wc -c < docs/i.txt` prints `7` and `wc -l < docs/i.txt` prints `1`. (AC-1, AC-2)
- [x] 1.3 Check that nothing else changed outside `openspec/`: `{ git diff --name-only origin/main; git ls-files --others --exclude-standard; } | grep -v '^openspec/' | sort -u` prints only `docs/i.txt`. (AC-3)
- [x] 1.9 Gate: `printf 'item i\n' | cmp -s - docs/i.txt && test "$(cat docs/i.txt)" = 'item i' && test "$(wc -c < docs/i.txt | tr -d ' ')" = 7 && test "$(wc -l < docs/i.txt | tr -d ' ')" = 1 && test "$({ git diff --name-only origin/main; git ls-files --others --exclude-standard; } | grep -v '^openspec/' | sort -u)" = docs/i.txt` exits 0 on the uncommitted working tree. Covers AC-1, AC-2 and AC-3.

## 2. Validation

- [ ] 2.1 On the uncommitted working tree, run the AC commands exactly as written in `requirements.md`. AC-1: `cat docs/i.txt` prints `item i`. AC-2: `wc -c < docs/i.txt` prints `7` and `wc -l < docs/i.txt` prints `1`. AC-3: `git diff --name-only origin/main` and `git ls-files --others --exclude-standard` together list no path outside `openspec/` but `docs/i.txt`. Record each output. (AC-1, AC-2, AC-3)
- [ ] 2.9 Gate: `openspec validate item-i --type change --strict` exits 0, and the 1.9 gate command exits 0 again on the final uncommitted working tree. Covers AC-1, AC-2 and AC-3.

## Workflow follow-up

- pr-verifier writes `evidence.md`, then review-change writes the reviews. Neither is a task here. Any check over a commit range belongs to pr-verifier (`openspec/config.yaml` `rules.tasks`).
- If `item-j` merges first and the local `origin/main` ref moves, rebase `item-i` onto it and re-run the 1.9 and 2.9 gates. `docs/i.txt` must still be the only path this branch adds outside `openspec/`.
- After the merge, archive the change and tick `item-i` in `openspec/roadmap.md`, as the `archive` guidance in `openspec/config.yaml` says.
```
