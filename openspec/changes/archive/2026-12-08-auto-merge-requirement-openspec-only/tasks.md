<!-- devkit-stage tasks result=passed attempt=1 commit=1e8aea47fbbc3bcf8ce37a6edd71c470c70a8e77 -->
# Tasks

Change: `auto-merge-requirement-openspec-only` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [proposal.md](proposal.md),
[the delta](specs/delivery-train/spec.md), [release.md](release.md)).

## How

- H-1 The delta, already written at the plan's `specs` stage:
  `openspec/changes/auto-merge-requirement-openspec-only/specs/delivery-train/spec.md`, a MODIFIED
  copy of the requirement "Auto-merge is never enabled on a boarded pull request"
  (`openspec/specs/delivery-train/spec.md`, line 91) with its text and its three scenarios unchanged,
  one exception paragraph after the text and one scenario, "An archive of openspec files only in a
  conducted run", after the three. Nobody edits it in implementation; a fix to it is a plan revision
  (readiness and the owner's approval again).
- H-2 The pin, appended after the last line of `plugins/openspec/hooks/delivery-train-next.test.mjs`
  (today the end of the test `train AC-22 openspec-only: with no run file, a run file with no task,
  ...`, line 813; a sibling change appends to the same file, so the test goes after whatever is last
  when it is written, and nothing above it changes). Its comment block, in the file's style:
  invariant: the `delivery-train` requirement "Auto-merge is never enabled on a boarded pull request"
  states the conducted run's `openspec/`-only exception and keeps its scenarios (AC-1, AC-3); layer:
  the `delivery-train` capability's spec text (the change's delta while the change is active, the
  canonical spec after archive); suite: `delivery-train-next.test.mjs`, one process of
  `node scripts/test-suite.mjs` (ADR 0026). Name: `delivery-train auto-merge-requirement-openspec-only
  T1: the never-enable-auto-merge requirement states the conducted run's openspec/-only exception and
  keeps its scenarios` (the file's header says every test name starts `delivery-train `). The test:
  - takes the repository root as `join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')`;
  - reads the delta
    `openspec/changes/auto-merge-requirement-openspec-only/specs/delivery-train/spec.md` when it exists,
    else the canonical `openspec/specs/delivery-train/spec.md`. Before archive the delta exists and
    holds the sentence, so the test is green on the branch and on `main` after the change's merge;
    `openspec archive` moves the folder to `openspec/changes/archive/<date>-auto-merge-requirement-openspec-only/`
    and writes the requirement into the canonical spec in the same commit, so from then on the
    canonical spec is read and holds it. The delta branch of the choice is dead after archive and is
    left as is;
  - cuts the block from `### Requirement: Auto-merge is never enabled on a boarded pull request` to
    the next `\n### Requirement:` (or the end of the file), asserts the heading was found, and turns
    every run of whitespace into one space;
  - asserts the block includes, as one constant `EXCEPTION`, the sentence: ``In a conducted run, a
    ready pull request whose every changed file is under `openspec/` boards no train and is exempt: it
    merges on its required checks as in a project with no train (`roadmap-conductor`, "A pull request
    of openspec files only boards no train"). Outside a conducted run the rule holds.``, with a
    message naming the file it read;
  - asserts the block includes `#### Scenario: <name>` for each of `Auto-merge left on from before`,
    `Auto-merge on in a trunk project`, `Auto-merge on an archive pull request` and
    `An archive of openspec files only in a conducted run`.
  The file already imports `existsSync`, `readFileSync`, `join`, `dirname` and `fileURLToPath`; no
  import is added and no other line of the file changes.
- H-3 The map. `delivery-train-next.test.mjs` is a suite test listed in `scripts/test-map.json`
  (`slow`, and in several `files` entries); no test file is added or moved, so the map is not edited
  (CLAUDE.md working rule). Both gate tiers select the same files here: the test file by its own path
  (rule S1 of `scripts/test-suite.mjs#selectTests`), the five `scanners` of the map because a test
  file under `plugins/` changed (rule S8: `git-seam`, `guard`, `test-suite`, `test-tmp` and
  `unnumbered-adr-citations` `.test.mjs` under `plugins/openspec/hooks/`), and nothing for the
  `openspec/` paths (rule S5). `--direct` narrows only an exact `files` key with a `direct` entry,
  which no own path of this change is.
- H-4 Every suite run (1.2, 1.3, 2.1, 2.2) runs as a background command of the tool, never with a
  shell `&`, never while another suite runs on the machine and never while
  `/var/tmp/devkit-suite/whole-suite.lock` exists (CLAUDE.md, the suite's command row). On the Avell
  the runs take `TMPDIR=/var/tmp` and the `openspec` CLI comes from the fnm v26 `bin` put first on
  `PATH`; on macOS they take `env TMPDIR=/var/tmp/devkit-suite`. The `evidence.md` row keeps the
  command as written here and names the prefix in its result column.
- H-5 The scratch worktree of 1.2 and 2.1: `git worktree add --detach
  /var/tmp/devkit-red-auto-merge-requirement-openspec-only HEAD` from this worktree (HEAD holds the
  committed plan and the delta), then a copy of this worktree's
  `plugins/openspec/hooks/delivery-train-next.test.mjs` over the scratch one. A file of the scratch
  tree is restored with `git -C <scratch> show HEAD:<path> > <scratch>/<path>`, never with
  `checkout --`; the tree is removed at the end with `git worktree remove --force <scratch>`. Nothing
  of the scratch tree is committed or pushed.

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | the delta keeps the three scenarios and adds the exception and one scenario | H-2 test in gates 1.5 and 2.3; red run R3 of 1.2; `openspec validate auto-merge-requirement-openspec-only --strict` |
| AC-1 | the canonical spec after archive | scratch archive run 2.1 (the H-2 test green on the canonical spec, `openspec validate --specs` green, the strict warnings no more than the base's count at the named base commit, the requirement block saved) |
| AC-2 | both validations | gates 1.5 and 2.3 |
| AC-3 | the sentence missing from the requirement (no delta, canonical read) | red run R1 of 1.2 |
| AC-3 | the sentence missing from the change delta | red run R2 of 1.2 |
| AC-4 | no other file under `plugins/` | task 1.4 |

## 1. The pin (phase 1)

- [x] 1.1 The pin (AC-1, AC-3): append the H-2 test to the end of
  `plugins/openspec/hooks/delivery-train-next.test.mjs`. Check: `git diff origin/main --
  plugins/openspec/hooks/delivery-train-next.test.mjs` shows only added lines, all after the file's
  last line on `origin/main`.
- [x] 1.2 Conductor: red first (AC-3, AC-1), in the H-5 scratch worktree, three runs of
  `node scripts/test-suite.mjs --test-name-pattern="^delivery-train auto-merge-requirement-openspec-only T1" plugins/openspec/hooks/delivery-train-next.test.mjs`
  from the scratch tree (H-4): R1 with the scratch delta file deleted (the canonical spec is read);
  R2 with the delta restored and its exception paragraph (the four lines from `In a conducted run,` to
  `run the rule holds.`) removed; R3 with the delta restored and the scenario `Auto-merge on an archive
  pull request` (its heading and two bullets) removed. Check: each run exits non-zero with exactly
  one failing test, the H-2 test, whose message names the file it read (R1 the canonical spec, R2 and
  R3 the delta); the three commands, exit codes and outputs, home folder redacted, saved as
  `openspec/changes/auto-merge-requirement-openspec-only/proof/red.txt`; the scratch tree removed.
- [x] 1.3 Green: the 1.2 command from this worktree. Check: exits 0, the H-2 test passes reading the
  delta; output saved as `openspec/changes/auto-merge-requirement-openspec-only/proof/green.txt` with
  the command and exit code (H-4).
- [x] 1.4 Only the test file under `plugins/` (AC-4). Check: `git diff --name-only origin/main --
  plugins/` and `git status --short -- plugins/` list only
  `plugins/openspec/hooks/delivery-train-next.test.mjs`.
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && openspec validate --specs && openspec validate auto-merge-requirement-openspec-only --strict && python3 scripts/check.py` green (AC-1, AC-2, AC-3); the suite part selects the H-3 files (`tier: direct`, then the test file and the five scanners); output saved as `openspec/changes/auto-merge-requirement-openspec-only/proof/gate-phase-1.txt`; its `selected` and `suite:` lines are their own `pass` row in `evidence.md`, and each validation and `check.py` its own row (H-4).

## 2. Validation (evidence gate)

- [x] 2.1 Conductor: the canonical spec after archive (AC-1), in a fresh H-5 scratch worktree at the
  committed head that holds the pin: run `openspec archive auto-merge-requirement-openspec-only --yes`
  there, then the 1.2 command and `openspec validate --specs`, and `openspec validate --specs --strict` counted for warnings (the "very long" lines of the named base commit: 35 on `9d6ed0cc`, 36 on `fa3f560d`; no other warning), there (H-4). Check: the archive
  exits 0 and moves the change folder; the H-2 test passes reading `openspec/specs/delivery-train/spec.md`;
  the validation exits 0 and the strict run adds no warning beyond the base's count at the named base commit; the commands, exit codes, outputs and the requirement block of the scratch
  canonical spec saved as `openspec/changes/auto-merge-requirement-openspec-only/proof/after-archive.txt`;
  the scratch tree removed. If a hook refuses `openspec archive` in the scratch tree, the file records
  the refusal word for word, the run stops and the refusal goes to the coordinator as a plan question;
  no other path is tried.
- [x] 2.2 Conductor: merge `origin/main` right before the evidence gate (no fetch was made for this
  plan). Check: `git status --short` is clean after the merge; if the merge touched
  `openspec/specs/delivery-train/spec.md`'s requirement "Auto-merge is never enabled on a boarded pull
  request", `plugins/openspec/hooks/delivery-train-next.test.mjs` or the map entries of H-3, 1.1 to
  1.5 are redone on the merged head, and `proposal.md` and this file are edited in the same commit
  when a line number, path or count they state changes.
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files && openspec validate --specs && openspec validate auto-merge-requirement-openspec-only --strict && python3 scripts/check.py` green (AC-1, AC-2, AC-3, AC-4 by 1.4 on the same tree); output saved as `openspec/changes/auto-merge-requirement-openspec-only/proof/gate-evidence.txt`; its `selected` and `suite:` lines are their own `pass` row in `evidence.md`, and each validation and `check.py` its own row (the strict `--specs` count row names base `9d6ed0cc`), made again after every base merge that stales the evidence (H-4).

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md`: AC-1 from the gates, red run R3 and `proof/after-archive.txt`;
  AC-2 from the gates; AC-3 from `proof/red.txt` (R1, R2) and `proof/green.txt`; AC-4 from 1.4. Each
  selective gate part is its own `pass` row with its `selected` and `suite:` lines.
- No real run of an agent: the change alters no agent's output and no hook.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge; the test reads no git.
- The archive pull request applies the delta to `openspec/specs/delivery-train/spec.md`; no check
  runs the H-2 test there (CI's `--own-files` selects no test for `openspec/` paths), so task 2.1
  is the only proof of AC-1 after archive.
