<!-- devkit-stage evidence result=passed attempt=1 commit=421a563e8110f61877699309c930228644c645c4 -->
Commit: 421a563e8110f61877699309c930228644c645c4

# Evidence: overlap-mediator-adr

## Verification

No test file, no `scripts/test-suite.mjs` and no `plugins/openspec/hooks/train-head.mjs` was run by this verification (the machine's test slot belongs to another session). The runs of this verification are in `proof/verify-runs.txt`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 own files' tests | `node scripts/test-suite.mjs --own-files` | pass: selected no test file (12 own files). Run earlier under a granted slot as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3`, not rerun here; its line reads `selected no test file: 12 own files, none maps to a test`, exit 0, with no `suite:` line, in `proof/gate-own-files.txt` |
| 1.9 names, links, language | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, in `proof/gate-own-files.txt`, and again at this commit in `proof/verify-runs.txt` |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `adr-proposed`: the record exists, `proposed` until the owner's plan approval accepts it, and states where the map is kept, that the run file's list stays closed and that the map is advice only | Exists, unnumbered: `sed -n 1,4p` prints the title `# ADR [overlap-mediator-adr]:`, `Status: accepted` and the `Accepted by: the owner` line; `ls docs/adr` has no numbered copy (count 0); `decisions.md` lists it (count 1). Proposed until the approval: the first commit of the record (`df8e3014`) already reads `accepted`, so the earlier state is not in git history; in a local clone the record was put back to `proposed`, `accept-decisions` refused without `approval.md` (exit 3, status stays `proposed`) and with it wrote a record identical to the committed one (`proof/verify-runs.txt`). Owner's words: `approval.md` quotes `'aceito o adr'`. States the place (decision 1), the closed list (decision 3) and advice only (decision 4): five decision headings by `grep -n '^[1-5]\. \*\*'` | pass |
| AC-2 | `adr-matches-code`: every statement about the file, its name, its lock, its entries and what reads it is true of the code and the spec | Run of the two commands in a scratch repository, default and named roadmap (`proof/verify-runs.txt`). Name and folder: `.git/devkit/roadmap-overlaps.json` and `roadmap-overlaps-x.json` beside the run file, `git status` shows nothing, `runFiles` lists only `default` and `x`. Own lock: with the run file's lock held the record succeeds, with the overlaps lock held it exits 3. Entries: fields `members,fingerprints,map,at` under key `a+b`; 4000 characters accepted, 4001 refused, a longer stored map is not read. Written only by the two commands: the callers of `updateOverlaps` are `overlapsCmd` and `overlapRecordCmd` (`proof/adr-vs-code.txt` D2). Run file closed: unchanged by the record, and an `overlaps` key is dropped on read (D3 of `proof/adr-vs-code.txt`). Advice only: an unchanged plan starts no mediator, a moved plan does and gets the old map as `prior`; the `siblings` line is identical with and without a map saying `b lands first`; the only readers are `run-file.mjs` and `roadmap-loop.mjs` (D4), `overlapState` is called only by the two commands, the mediator's tools are `Read, Glob, Grep`. Life: the file remains after a member leaves the queue while its entry is pruned; no removal of it in either module (D5). Broken or missing file reads as no map. Spec: the three requirements and two scenarios of D6 are present. Context: the refusal in the first review round is finding 1 of the archived `adr-reviewer.md`. One loosely worded sentence, noted below | pass |
| AC-3 | `no-behaviour-change`: no behaviour changes | `git diff origin/main...HEAD --name-only` outside the change folder names only `docs/adr/overlap-mediator-adr.md`; the diff and status over `plugins`, `scripts`, `openspec/specs`, `.compozy`, `CLAUDE.md` and `openspec/standing-answers.md` name only that file (`proof/verify-runs.txt`, `proof/diff-check.txt`) | pass |
| AC-4 | `checks-pass`: the four commands pass | Each run at this commit, `proof/verify-runs.txt`. `python3 scripts/check.py`: `all checks passed`, exit 0. `python3 scripts/gen-catalog.py --check`: exit 0. `claude plugin validate .`: `Validation passed`, exit 0 (binary by its path). `openspec validate overlap-mediator-adr --strict`: the change is valid, exit 0 | pass |

### Note for the reviewer: decision 4, one sentence

The record says `An entry's members and fingerprints decide only whether a member's next drive starts a mediator again.` Read alone, this is wider than the code in two ways. Members also decide which entry is pruned (`staleOverlaps`, `roadmap-loop.mjs:2542`: in the run above an entry `a+b` is kept for a group `a+b+c`, and `d+e` is pruned) and which older map is handed on as `prior` (`overlapsCmd`). And the skill repeats the overlap check after a `change-planner` notice (`plugins/openspec/skills/devkit/SKILL.md:321`), so a mediator can also start again within the same drive. AC-2 is marked `pass` on the record read as a whole: decision 5 states the pruning, the `prior` choice is part of starting the next mediator, and neither lets an entry decide an approval, a gate or a landing order. The record was not edited.

## Still owed

The simulated train head of this change (it adds an ADR, ADR 0046) has not run: `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/overlap-mediator-adr/proof/train-head.txt`. The Gates table holds no row for it until it runs.
