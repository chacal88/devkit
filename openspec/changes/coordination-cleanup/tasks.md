<!-- devkit-stage tasks result=passed attempt=5 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Tasks

Change: `coordination-cleanup` · Date: 2026-12-05 · Owner: Kaue (chacal88) · Base: `origin/main` at
`34c1fdf5` (train 49), branch opened at `e6493c37` · PRD / tech spec: n/a (`proposal.md`,
`design.md` D-1 to D-15, `decisions.md`, `release.md`, the record `docs/adr/coordination-cleanup.md`
cited ADR [coordination-cleanup], spec deltas under `specs/`).

Every name, text, test and line is in `design.md`; the implementer copies them and makes no design
choice. A case the design does not settle stops the task and goes to the coordinator; a moved test that
fails with its assertions unchanged stops the phase (D-4). No task bumps a version, edits a
`CHANGELOG.md` line, a CI pin or the `ADRs:` line of `openspec/config.yaml`, or numbers an ADR: the
delivery writes them from `release.md`. `CLAUDE.md` is never edited. Every check reads the working tree
(`git diff origin/main`, `git status --short`), never a commit. End every task with
`git status --short`.

Every suite command runs as a background command of the tool (never with a shell `&`), on the fake git,
prefixed `env TMPDIR=/var/tmp/devkit-suite` on this machine (the gate tasks write the command without
the prefix); `df -h /` shows free space first, and while `/var/tmp/devkit-suite/whole-suite.lock`
exists with another holder's id no suite file runs. "Run alone" means
`node scripts/test-suite.mjs <file>` for one test file. The panel tests run with the desktop app's
bundled binary, written below as `"$CLAUDE_BIN"`:
`CLAUDE_BIN="$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")"`.
Proof files go under `openspec/changes/coordination-cleanup/proof/`; scratch projects live under
`/private/tmp`, never in the tree. Each gate part is its own `pass` row in `evidence.md` (the
verifier's), copying the run's `selected` lines and its `suite:` line.

| AC | Tasks |
| --- | --- |
| AC-1 `old-panel-gone` | 4.1, 4.2, 4.3, 4.7, 5.5, 5.9 |
| AC-2 `conduct-check-gone` | 1.1, 1.2, 2.1, 2.2, 2.4, 5.5 |
| AC-3 `no-behaviour-change` | 1.3, 1.5, 1.6, 5.6 |
| AC-4 `guards-that-stay` | 1.8, 2.5, 2.6, 2.7, 3.3 |
| AC-5 `kit-without-conduct-check` | 3.1, 3.2, 3.3, 5.6 |
| AC-6 `panel-description-read-only` | 4.4, 5.6 |
| AC-7 `design-docs-finished` | 2.4, 3.4, 4.5, 5.1, 5.2, 5.3, 5.4 |
| AC-8 `consumer-ci-unaffected` | 2.6, 5.5 |

## 1. The delivery row module and its moved tests (phase 1; `conduct-check.mjs` still present)

- [x] 1.1 Create `plugins/openspec/hooks/delivery-row.mjs` as `design.md` D-1 and D-3 say (header, the
  blocks in order, the host branch of `actorOf` and `case 'session':` of `stateOf` removed). Check:
  `node --input-type=module -e "import('$PWD/plugins/openspec/hooks/delivery-row.mjs').then((m) => console.log(Object.keys(m).sort().join(' ')))"`
  prints `ADR_DIRS actorOf deliveryRow deliveryStep stateOf trainRejoin` (plus any export D-1 lets
  through, named in the task's note); `grep -n "fetch" plugins/openspec/hooks/delivery-row.mjs` shows
  only the header comment; `const step = ` is in the file; `proof/resolve.txt` holds the mechanical
  resolution of D-1 (each name the copied blocks use, with where it is declared or imported) and
  names no unresolved identifier.
- [x] 1.2 `plugins/openspec/hooks/change-loop.mjs`: the import of D-2 and its five comments. Check:
  `grep -n "conduct-check" plugins/openspec/hooks/change-loop.mjs` prints nothing;
  `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` shows only the import lines and
  comment lines.
- [x] 1.3 Write `openspec/changes/coordination-cleanup/proof/scratch-project.sh` (D-14 R-1: arguments
  `<dir> <case> <checkout>`, cases `first`, `implement`, `adr-clash`, the base and change files D-14
  lists, the fixed author, committer and dates) and run R-1 base against branch, early, as D-14 says:
  a fresh build of `/private/tmp/cc-r1-<case>` before each run, the base checkout at
  `/private/tmp/cc-r1-base` (removed after), each run
  `env -i HOME="$HOME" PATH="$PATH" TMPDIR=/private/tmp node <checkout>/plugins/openspec/hooks/change-loop.mjs next --change scratch-<case> --lang en`
  from `<dir>/scratch-<case>`, the checkout root the only substitution. Check: the six files
  `proof/next-<case>-base.txt` and `-branch.txt` each end `exit: 0`; `proof/next-diff.txt` holds, per
  case, the two builds' `HEAD` and `origin/main` SHAs (equal) and `cmp` of the two substituted outputs
  (equal); `first` shows `"kind": "grill"` and `"stage": "requirements"`, `implement` shows
  `"step": "implement"` and `"agent": "devkit-core:tdd-implementer"`, `adr-clash` shows
  `"step": "renumber-adr"`. A non-zero exit, a difference or a missing value stops the phase (AC-3).
- [x] 1.4 Create `plugins/openspec/hooks/delivery-row-fixtures.mjs` (D-4: the copied helpers and the
  `roundRepo` wrapper with `state()`). Check: `node --check` on it; it imports nothing from
  `./change-loop.mjs` or `./conduct-check.mjs` (`grep -n "change-loop\|conduct-check"` prints
  nothing).
- [x] 1.5 Move the 44 tests of D-4 into `plugins/openspec/hooks/delivery-row.test.mjs` (29) and
  `plugins/openspec/hooks/delivery-row-release.test.mjs` (15) with the file-local helpers D-4 lists,
  deleting them from the three conduct files; the three splits as D-4 says; only comment lines
  reworded (D-4: the comments naming `conduct-check`), never a string, a name or an assertion; and
  the G-1 and G-19 tests (D-13) added to `delivery-row.test.mjs` (31 tests in all). Check: each moved test, compared with `diff` against
  the same test cut from `git show origin/main:<its source file>`, differs only in the split lines D-6
  lists, the two renamed names of D-4 and reworded comment lines;
  `grep -n "conduct" plugins/openspec/hooks/delivery-row*.mjs | grep -v "^[^:]*:[0-9]*: *//"` hits only
  the allowed lines of D-4 (kept test names holding `conduct:`, `conduct pin:`, `AC-4 conduct:` or
  `AC-10 conduct:`; `conductor-task`; `'the conductor wrote nothing'`;
  `'phase 2 has tasks the conducting session does: 2.1, 2.3'`), and
  `grep -n "conduct-check" plugins/openspec/hooks/delivery-row*.mjs` hits no comment line;
  `grep -n "roundRepo.*from './test-fixtures.mjs'" plugins/openspec/hooks/delivery-row*.test.mjs` prints
  nothing and both new test files import `roundRepo` from `./delivery-row-fixtures.mjs`; run alone
  each of the two new files and each of the three trimmed conduct files: all pass, the G-1 and G-19
  tests included (AC-3, AC-4).
- [x] 1.6 Retarget the importers of D-5 marked phase 1 in `design.md` ("The existing tests each phase
  changes"): `change-loop-guard-modes`, `change-loop-next` (`:15`, `:560`, `:584`),
  `delivery-models-archive`, `delivery-models-rows`, `delivery-train-archives` (`deliveryRow`,
  `actorOf` only), `delivery-train-boarding`, `delivery-train-after` (`conductRow` with `ROW_SCRIPT`),
  `release-note` (`:14`, `:301`), `release-tags` (`:16`), `train-head-gate`, and in
  `change-loop-release-note.test.mjs` `fresh-base-check 9` the header loop over `delivery-row.mjs` and
  the G-9 assertion (the conduct spawn stays until 2.2). Check: run each edited file alone: all pass;
  `git diff origin/main` on them shows import lines, the named test names, the helper and the G-9
  lines only.
- [x] 1.7 `scripts/test-map.json` and `plugins/openspec/hooks/test-suite.test.mjs`: add the keys,
  lists and pins of D-7 for `delivery-row.mjs`, `delivery-row-fixtures.mjs` and the two new tests
  beside the conduct ones (both sets listed). Check: `test-suite.test.mjs` and
  `node scripts/test-suite.mjs --own-files --direct` accept the map (no missing-file refusal).
- [x] 1.8 Mutation proofs G-1 to G-9, G-18 and G-19 (D-13; G-19's two mutations, `const step` and
  `changeAdrs`) into `proof/mutations.md`. G-1 is failed by its own new test (`release-merge-conflict
  13` passes under it); G-9 runs only its test, `node --test --test-name-pattern 'fresh-base-check 9:'
  plugins/openspec/hooks/change-loop-release-note.test.mjs`, never the whole file (D-13). Check: each row names
  the mutation, the file run, the failing test and exit 1; `git diff origin/main --stat` shows no
  leftover mutation (AC-4).
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; covers AC-2 (the live part runs from `delivery-row.mjs`), AC-3, AC-4 for the moved guards.

## 2. Removing `conduct-check.mjs` (phase 2)

- [x] 2.1 Delete `plugins/openspec/hooks/conduct-check.mjs`, `conduct-check-rows.test.mjs`,
  `conduct-check-sessions.test.mjs`, `conduct-check-release.test.mjs` and `conduct-check-fixtures.mjs`;
  edit `test-fixtures.mjs` as D-7 says (import, `roundRepo.state`, two comments). Check:
  `ls plugins/openspec/hooks/conduct-check*` finds nothing; `grep -n "conduct" plugins/openspec/hooks/test-fixtures.mjs`
  prints nothing.
- [x] 2.2 Delete the dead tests of D-6 outside the conduct files (`delivery-train-archives.test.mjs:335`
  with `archiveRows`, `atArchive` and the `conductState` import, `flow-check.test.mjs:387` with its import,
  `roadmap-named.test.mjs` six tests with `import * as CC`, `version-pin.test.mjs` four tests (`:288`, `:337`,
  `:344`, `:560`) with `conductor()` and its three constants); drop the conduct spawn of `fresh-base-check 9`; reword the `release-tags.test.mjs:625`
  message and rename `deliver-check-archive-summary.test.mjs:356` (D-5). Check: each file run alone
  passes; `grep -n "conduct-check\|conductState" plugins/openspec/hooks/*.test.mjs` hits only
  `change-loop-next.test.mjs:113`, `change-loop-compozy.test.mjs:221-222`, and
  `test-suite.test.mjs` and `guard.test.mjs`, which 2.3 and 2.4 edit (AC-2).
- [x] 2.3 `scripts/test-map.json` and `test-suite.test.mjs`: remove every conduct entry and pin, as D-7
  says (`SPLIT_PARTS`, `ran` count 28, the `dropped` list, `KEPT_HUB_READERS`, `HUB_DROPPED`,
  `HUB_OWN`, `DIRECT_ENTRIES`, the hub list). Check: `grep -n "conduct-check" scripts/test-map.json plugins/openspec/hooks/test-suite.test.mjs`
  prints nothing; `test-suite.test.mjs` run alone passes.
- [x] 2.4 Comments and pages of D-12 for the openspec pack: `deliver-check.mjs:25`, `:238`,
  `flow-check.mjs:364`, `:559`, `guard.mjs:658`, `:2007`, `release-merge.mjs:226`,
  `change-loop-fixtures.mjs:58`; `plugins/openspec/README.md` (`:21`, the new row for `:39`) with the
  `guard.test.mjs:1147-1156` pins (the filter at `:1147-1149` selects `delivery-row` rows); `CONTRIBUTING.md:50`, `:54`. Check: `git diff origin/main` on the
  hooks shows comment lines only; `guard.test.mjs` and `test-suite.test.mjs` run alone pass;
  `grep -n "conduct-check" CONTRIBUTING.md plugins/openspec/README.md plugins/openspec/hooks/*.mjs`
  hits only the two negative guards of 2.2 (AC-2, AC-7).
- [x] 2.5 `scripts/check.py#check_panel_parity` and its docstrings as D-8 says, and the tests G-10 to
  G-13 in `guard.test.mjs`'s `scripts/check.py` section. Check: `python3 scripts/check.py` exits 0;
  `guard.test.mjs` run alone passes with the new tests listed in its output (AC-4).
- [x] 2.6 The G-14 test in `release-note.test.mjs` beside `:818` (D-13). Check: run alone, it passes;
  `grep -n "import(" plugins/openspec/hooks/guard.mjs plugins/openspec/hooks/deliver-check.mjs plugins/openspec/hooks/merge-setup.mjs`
  saved to `proof/consumer-ci.txt` with `sed -n 20,24p plugins/openspec/skills/devkit/templates/devkit-reviews.yml`
  (AC-8).
- [x] 2.7 Mutation proofs G-10 to G-14 into `proof/mutations.md`, the same shape as 1.8. Check: as 1.8
  (AC-4).
- [x] 2.8 Run alone every test file this phase touched and save the lines to `proof/phase-2-alone.txt`.
  Check: every file passes.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; covers AC-2, AC-4 (parity and consumer guards), AC-8.

## 3. The CompozyOS kit without `conduct-check` (phase 3)

- [x] 3.1 `plugins/compozy/kit/templates/bin/devkit-kit`: `:8`, `:15`, `:145`, `:147` as D-10 says.
  Check: `grep -n "conduct" plugins/compozy/kit/templates/bin/devkit-kit` prints nothing (AC-5).
- [x] 3.2 Re-render the repository's kit: `node plugins/compozy/kit/scripts/install-kit.mjs .`. Check:
  `diff plugins/compozy/kit/templates/bin/devkit-kit .compozy/bin/devkit-kit` prints nothing;
  `shasum -a 256 .compozy/bin/devkit-kit` equals the `bin/devkit-kit` entry of
  `.compozy/kit-manifest.json`; `git diff origin/main --stat -- .compozy` shows only those two files
  (the manifest also takes the two agent digests and the `pack` version the merged base left stale,
  `design.md` D-10) (AC-5).
- [x] 3.3 `plugins/compozy/kit/scripts/devkit-kit.test.mjs` as D-10 says, with G-15 and its mutation
  (into `proof/mutations.md`). Check: run alone, it passes; the mutation row shows exit 1 (AC-4, AC-5).
- [x] 3.4 `docs/compozy-kit.md:28` and `plugins/compozy/README.md:22` (D-10). Check:
  `grep -n "conduct-check" docs/compozy-kit.md plugins/compozy/README.md` prints nothing;
  `change-loop-declared-ends.test.mjs` run alone passes (AC-7).
- [x] 3.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check` green; covers AC-5.

## 4. The panel pack without the old pane (phase 4)

- [x] 4.1 Before any deletion, run the searches S-2, S-3 and S-4 of D-12 (the exact commands written
  there) and save them to `proof/panel-members.txt`. Check: every hit is in one of the 15 files 4.2
  deletes, in a definition 4.3 removes, in a comment 4.3 rewrites (`look.ts:1`, `lines.ts:1-2`,
  `types/index.d.ts:5-7`), or an allowed hit of D-12 (`fixtures/proposal.ts`, `register.tsx:16`);
  any other hit stops the task (AC-1).
- [x] 4.2 Delete the 15 files of D-11. Check:
  `ls plugins/panel/hooks plugins/panel/hooks/fixtures` lists none of them (AC-1).
- [x] 4.3 Remove the dead members of `grammar.ts` (with the D-8 comments), `look.ts`, `i18n.ts`,
  `project.ts` and `types/index.d.ts` (`:5-186`), and rewrite the comments D-11 gives the text of
  (`look.ts:1`, `lines.ts:1-2`, `i18n.ts:1-3`, `types/index.d.ts:320`). Check:
  `"$CLAUDE_BIN" plugin test plugins/panel` passes; `python3 scripts/check.py` exits 0 (the parity
  reads the trimmed `grammar.ts`); S-2, S-3 and S-4 of D-12 hit only their allowed entries (AC-1).
- [x] 4.4 The `devkit-panel` description of D-11 in `plugins/panel/.claude-plugin/plugin.json` and
  `.claude-plugin/marketplace.json`, then `python3 scripts/gen-catalog.py`. Check:
  `python3 scripts/gen-catalog.py --check` exits 0; `grep -n "prompt box\|buttons" plugins/panel/.claude-plugin/plugin.json .claude-plugin/marketplace.json docs/catalog.md`
  prints nothing (at the base it hits only the three `devkit-panel` descriptions) (AC-6).
- [x] 4.5 `plugins/panel/README.md:38` (D-11). Check: `grep -n "conduct-check" plugins/panel/README.md`
  prints nothing (AC-7).
- [x] 4.6 Run alone `guard.test.mjs` (it reads the marketplace and the pack READMEs). Check: it passes.
- [x] 4.7 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py && python3 scripts/gen-catalog.py --check` green; covers AC-1 (files and members), AC-6.

## 5. Documents, records, proofs and the evidence gate (phase 5)

- [x] 5.1 `docs/coordination-design.md` as D-12 says (Tense, the grouped child sessions sentence of
  `:163-166`, D-8 sentence, ticket-lock row, section 10, section 11, the table under
  `## What stays shipped until its round`). Check: run alone
  `change-loop-compozy.test.mjs`, `change-loop-declared-ends.test.mjs`,
  `change-loop-remote-state-budget.test.mjs`, `delivery-models-archive.test.mjs`,
  `project-loop-documents.test.mjs`, `roadmap-loop-followups.test.mjs`,
  `roadmap-loop-upfront-board.test.mjs`, `stage-models-spend.test.mjs`: all pass (AC-7).
- [x] 5.2 `docs/openspec-flow.md` as D-12 says (`:200`, `:234`, the section renamed and trimmed, the
  kept lines verbatim but for the override 4 bullet, whose "the conductor" becomes "the delivery row",
  and the fetch rule of `:279` kept as the section's first paragraph, worded for `deliver-check`).
  Check: run alone each reader of the page that `design.md` lists, all passing,
  `fresh-base-check 11` included and unchanged:
  - `plugins/core/skills/review-change/scripts/review-round.test.mjs`;
  - in `plugins/openspec/hooks/`, each as `<name>.test.mjs`: `change-loop-compozy`,
    `change-loop-declared-ends`, `change-loop-post-merge`, `change-loop-release-note`,
    `change-loop-remote-state-budget`, `change-loop-remote-state-locate`,
    `deliver-check-archive-review-fix`, `deliver-check-archive-summary`, `deliver-check-cli`,
    `deliver-check-items`, `deliver-check-records`, `delivery-models-archive`, `delivery-row`,
    `delivery-train-after`, `delivery-train-boarding`, `guard`, `project-loop-documents`,
    `release-merge`, `release-note`, `release-tags`, `roadmap-board`, `roadmap-loop-followups`,
    `stage-models-spend`, `status-line`, `test-suite`, `tick-gate`, `train-head-gate`.

  `grep -n "conduct-check\|the conductor first" docs/openspec-flow.md` prints nothing (AC-7).
- [x] 5.3 The five ADR Notes and ADR 0024's `Amended by` line (D-12); no Status line changes. Check:
  `git diff origin/main -- docs/adr ':!docs/adr/coordination-cleanup.md'` shows only added Note
  paragraphs and the one header line (the new record is the decisions stage's, not this task's), and
  the ADR readers of D-12's file list run alone pass (AC-7).
- [x] 5.4 `python3 scripts/check.py`. Check: exit 0 (AC-7).
- [x] 5.5 The searches S-1 to S-4 of D-12, each run from the worktree root with the exact command
  written there (`git grep ... --untracked ...` with the full exclusion list), into
  `proof/search.txt`: each command, its whole output, and for each hit the allowed entry it matches;
  then `proof/consumer-ci.txt` of 2.6 re-run on this tree. Check: S-1 hits only the seven allowed files
  of D-12 on the named lines, S-2 only `plugins/panel/hooks/fixtures/proposal.ts`, S-3 nothing, S-4
  only `plugins/panel/hooks/register.tsx:16`; any other hit fails the task (AC-1, AC-2, AC-8).
- [x] 5.6 Real runs R-1 (again, on the final tree), R-3, R-4, R-5 and R-6 of D-14, each into its proof
  file. Check: as 1.3 (every run `exit: 0`, the expected values of each case, the three pairs equal); R-3 and R-4 exit 0; R-5's `--check` exits 0 and the two hashes
  are equal; R-6 shows exit 1 with the `NOT_IDS` line, then exit 0 (AC-3, AC-5, AC-6, AC-4).
- [x] 5.7 Compare the file list of `design.md` (20 removed, 4 new, 51 edited) with
  `git diff origin/main --stat` and `git status --short` into `proof/files.txt`. Check: every
  difference is named and explained; an unexplained one stops the task.
- [x] 5.8 The two whole-suite runs CONTRIBUTING.md asks of a change to a fixtures module, before the
  first review round: `node scripts/test-suite.mjs` once with no `TMPDIR` override in the machine's
  default environment, once from this Claude Code session with its `DEVKIT_*` and
  `CLAUDE_PLUGIN_OPTION_*` settings left set; under the whole-suite lock, holder id
  `coordination-cleanup`. Check: `proof/whole-suite-default.txt` and `proof/whole-suite-session.txt`
  end with a `suite:` line with no failure.
- [x] 5.9 Conductor: R-2 of D-14, the panel's headless real run, after one `claude -p` probe. Check:
  `proof/live-panel.md` holds the messages sent and the screens printed, the change panel among them
  (AC-1).
- [ ] 5.10 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate .` green; the evidence gate; covers AC-1 to AC-8 before the verifier's run.

## Workflow follow-up

- Delivery: a pull request of its own with auto-merge, not boarded on a train (`design.md` D-15,
  CONTRIBUTING.md step 5); the release comes from `release.md` at `assign-release`; the `train head`
  row of ADR 0046 is the verifier's, handed by the loop. If the loop hands `board-train` or a guard
  refuses the pull request, the conducting session tells the coordinator and works nothing around.
- The pull request's `check` and `devkit-reviews` checks green (proven only by the pull request's CI).
- After the archive: the search of D-12 run over `openspec/specs/` finds no `conduct-check` and no
  `devkit-session`, and `openspec/specs/change-coordination/spec.md` holds no requirement headed
  "The conductor numbers" or "The conductor classifies" (the deltas of `change-stages`,
  `coordination-locks`, `devkit-panel`, `change-delivery`, `verdict-files` and `change-coordination`
  applied).
- Roadmap follow-up for the coordinator: `guard.mjs#listRoadmapsAt` has no production reader after the
  removal (`design.md`, Open Questions).
