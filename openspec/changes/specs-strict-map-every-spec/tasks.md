<!-- devkit-stage tasks result=passed attempt=1 commit=c49e52b2806cea2e741c6787093f51981ab86f3e -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `specs-strict-map-every-spec` · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md),
[the spec delta](specs/stage-deliverables/spec.md)). Script: `devkit-lite` (no `design.md`: the how is
below, H-1 to H-10). Plan base: `c49e52b2` on `main` `9e941496` (train 136).

After the owner's plan approval, the plan files (`proposal.md`, `tasks.md`, `release.md`, the spec delta,
`.openspec.yaml`) are not edited but for ticks. Each task's box is ticked in this `tasks.md` when the task
is done, and the loop reads the ticks here. A tick does not make the approval stale; any other edit of a
plan file does (ADR 0052 decision 3). Result notes go to `evidence.md` and `proof/`, never into this file.

Work only in this change's worktree, on its branch. Outside `openspec/changes/specs-strict-map-every-spec/`
the files edited are exactly: `scripts/test-map.json` (H-1, H-2);
`plugins/openspec/hooks/test-map-skills.test.mjs` (H-3); `plugins/openspec/hooks/test-map-documents.test.mjs`
(H-4); `CONTRIBUTING.md` and `plugins/openspec/hooks/test-suite.test.mjs` (H-5);
`plugins/core/agents/change-planner.md`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and the
three files `node plugins/compozy/kit/scripts/gen-agents.mjs` writes from the agent,
`plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `.compozy/agents/change-planner/AGENT.md`
and `.compozy/kit-manifest.json` (H-6, H-7); `plugins/openspec/skills/ship-change/SKILL.md` and
`plugins/openspec/hooks/guard.test.mjs` (H-8); `openspec/config.yaml` (H-9). `scripts/test-suite.mjs`,
every canonical spec, every other key of the map, `plugins/core/agents/pr-verifier.md`, `CLAUDE.md` and the
ADRs are never edited. No test file is added or moved, so no map key is added for one. No task bumps a
version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release.
Every edit below is named by file and function, key, row or test name; no line number is used.

Test runs. The tdd-implementer runs no test file: every task whose check runs a test file is the conducting
session's (`Conductor:`), and the implementer's brief leaves it out. A mutation is an edit the implementer
applies and restores with its edit tool, never with a git command; the session runs the test between the
two. The selection commands of 1.1 and 1.6 and the measures of 2.7 run no test file. Every suite run:

- is written with its prefix, `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --concurrency=3 ...`, and
  runs only after `mkdir -p /var/tmp/sm` (task 1.1 creates it; a run on a fresh machine creates it again);
- runs as a background command of the tool, never with a shell `&` and never as a bare `node --test`;
- runs on the fake git (no `DEVKIT_SUITE_GIT`);
- checks before the run that `/var/tmp/devkit-suite/whole-suite.lock` does not exist and waits while it
  does; it checks again after the run, and runs the step again once the lock is gone if the lock appeared
  meanwhile;
- for a named test file run (1.5, 1.7, 1.9, 1.11, 1.13, 1.15, 2.2, 2.6), starts only while the Mac's
  1-minute load (`sysctl -n vm.loadavg`, first number) is under 12;
- for a gate (1.17, 2.11), starts only after the session has told the coordinator `WAITING SLOT` and the
  coordinator has granted the slot (1.16, 2.10).

On this Mac `/var/tmp/sm` resolves to `/private/var/tmp/sm`, 19 bytes: the run root fits its 71-byte limit,
and a run that selects `plugins/openspec/hooks/test-suite.test.mjs` prints one `nested run root:` line and
runs on unchanged, which no task counts as a failure (H-5 states why no folder there is shorter).

Proof files go under `openspec/changes/specs-strict-map-every-spec/proof/`. Each one keeps the command,
`git rev-parse HEAD` and the extracted lines only: the `selected` lines, the `suite:` line, the failing test
names with their assertion lines, and the exit line. No raw log goes there. Before any commit,
`grep -rnF "$HOME" openspec/changes/specs-strict-map-every-spec/proof/` prints nothing. Scratch output
lives in the session's scratchpad, never in the tree. End every task with `git status --short`.

## The how

Each predicate below is a rule in words with its test rows, odd inputs included, never a code block: the
implementer writes the code (H-7 is that rule).

**H-1 The spec keys** (`scripts/test-map.json`, `files`). The 15 exact keys `openspec/specs/<capability>/spec.md`
(`change-coordination`, `change-delivery`, `change-stages`, `change-state`, `commit-attribution`,
`compozy-driver`, `coordination-locks`, `delivery-train`, `devkit-panel`, `project-definition`,
`project-setup`, `reviews-check`, `roadmap-conductor`, `roadmap-coordination`, `verdict-files`) are removed,
and one folder key `openspec/specs/` listing only `plugins/openspec/hooks/specs-strict.test.mjs` takes their
place (byte order puts it where the first of them was). Rule S4 of `scripts/test-suite.mjs#selectTests`
takes the longest folder key that is a prefix of a path when no exact key matches (`coveringKey`), so every
path under `openspec/specs/`, a new spec included, selects the test in both tiers; the key is no `direct`
key (M8 of `mapProblems` allows a `direct` entry only on an exact key), so the direct tier selects the same.
A folder key `openspec/specs/` is a document key under `isDocumentKey` of `test-suite.test.mjs`, and
`specs-strict.test.mjs` is in no `slow` list, so the hub-links rule holds. Invariant: every canonical spec
selects the strict validation. Layer: the data of the map, read by rule S4. Suite: `test-map-skills` (T-2).

**H-2 The `ship-change` skill key** (`files["plugins/openspec/skills/ship-change/SKILL.md"]`). These 12 suite
tests, all under `plugins/openspec/hooks/`, are added in byte order: `change-loop-compozy`,
`change-loop-declared-ends`, `change-loop-declared-rounds`, `change-loop-release-note`,
`change-loop-remote-state-locate`, `deliver-check-cli`, `delivery-models-archive`, `delivery-train-after`,
`guard`, `release-tags`, `roadmap-loop-conductor`, `roadmap-overlaps` (each `.test.mjs`). They are the readers
the H-4 rule finds on the tree that the key does not list; 10 of them are in `slow`, as 5 of the 8 already
listed are. `test-suite.test.mjs` holds the skill's path only as a key of its `ROADMAP_NAMED_FILES` fixture
and reads no text of the skill, so it is excluded with that reason (H-4) and not added. The key keeps its 8
entries, `deliver-check-archive-phase` and `deliver-check-archive-review-fix` among them; the rule finds the
second by its `shipSkill(` call and does not find the first, which stays: a key may list more than its
readers. The last entry stays `train-head-gate.test.mjs`, so no comma moves. With H-1 the diff
of the map is 13 lines added and 43 removed. `scripts/test-suite.test.mjs#ROADMAP_NAMED_FILES` asserts the
key holds no `roadmap-named` part, which stays true.

**H-3 The spec pin** (`plugins/openspec/hooks/test-map-skills.test.mjs`). The file is selected by an edit of
`scripts/test-map.json` (the map's key lists it), and the pin can only turn false through an edit of the map:
a new spec is covered by the folder key, and only the map can drop that key or add an exact key that
narrows one spec. So an edit of a spec need not select the pin, and the spec key keeps listing only
`specs-strict.test.mjs` (requirements.md, assumption 2, and AC-3); option (b) of the AMBIGUOUS assumption is
taken without its "added to the spec key" half, for that reason. Option (a) was rejected: it would make
every edit of the map, which sibling changes make often, run the real `openspec` CLI, whose version a
session's PATH may not match; and the pin's layer is the map's data, the layer of this file. The header gains
a second invariant: every canonical spec, and the spec of a capability not yet made, selects
`specs-strict.test.mjs` in both tiers, and an edit of the map selects this file. New constants:
`SPECS_STRICT` (the test's path) and `NOT_YET` (`openspec/specs/x-capability-not-yet/spec.md`). The imports
stay as they are (`selectTests`, `sharedUses`, `suiteFiles`, `readTestMap`, `existsSync`, `mkdirSync`,
`readdirSync`, `writeFileSync`, `tmpFolder` are already there).

- `specPaths(root)`: every file named exactly `spec.md` under `<root>/openspec/specs/`, at a depth of one
  folder or more below it, as paths relative to `root` with `/`, sorted; an empty list when the folder is
  missing.
- `specsLeftOut({ paths, map, suite, exists, uses })`: for each path in the order given, and for the tiers
  `full` then `direct`, the selection `selectTests({ own: [path], map, suite, exists, uses, tier })`; the
  pair is left out unless the selection's kind is `files` and its files hold `SPECS_STRICT` (a `whole` or a
  `none` selection is left out). It returns `<path> (<tier>)` strings in that order.

The three tests, after the last test of the file (`test-map-skills AC-3 a skill no test reads selects this
test file alone`). Each name is in single quotes and holds no apostrophe. A synthetic map has every key
`selectTests` reads: `slow: []`, `shared: {}`, `files`, `scanners: []`, `direct` (`{}` unless a row says
otherwise); its suite is `SPECS_STRICT` and `OTHER` (`plugins/openspec/hooks/test-suite.test.mjs`), `uses` an
empty `Map`, `A` `openspec/specs/a/spec.md` and `B` `openspec/specs/b/spec.md`.

| Id | Test name | Rows it asserts |
|---|---|---|
| T-1 | `specs-strict-map-every-spec AC-2 specPaths and specsLeftOut: a spec with no covering key, or whose exact key lists other tests only, is named with its tier, and a key that holds the strict test passes` | `specPaths` over a `tmpFolder('devkit-test-map-skills-')` root holding `openspec/specs/a/spec.md`, `openspec/specs/b/c/spec.md`, `openspec/specs/d/notes.md`, `openspec/specs/e/spec.md.orig`, `openspec/specs/.gitkeep` and `openspec/specs/spec.md`: exactly the `a` and `b/c` paths; over a root with no `openspec/specs/`: `[]`. `specsLeftOut` over `[A, B]`, `exists` always true: (r1) folder key `openspec/specs/` with `[SPECS_STRICT]`: `[]`; (r2) no key at all: `A (full)`, `A (direct)`, `B (full)`, `B (direct)`; (r3) r1 plus exact key `B` with `[OTHER]`: `B (full)`, `B (direct)`; (r4) r1 plus exact key `B` with `[OTHER, SPECS_STRICT]`: `[]`; (r5) r4 plus `direct` `B` with `[OTHER]`: `B (direct)` only; (r6) r1 with `exists` always false (no spec on disk): `[]`; (r7) folder key with an empty list: `A (full)`, `A (direct)` over `[A]` |
| T-2 | `specs-strict-map-every-spec AC-1 AC-2 every canonical spec of the repository, and the spec of a capability not yet made, selects specs-strict.test.mjs in the full and the direct tier` | on the real map, `suiteFiles(REPO_ROOT)`, `sharedUses` of them and `exists` on disk: `specPaths(REPO_ROOT)` is not empty and `NOT_YET` is not on disk; `specsLeftOut` over `specPaths(REPO_ROOT)` plus `NOT_YET` is `[]`, its message joining the left-out strings with `; ` and ending `: list plugins/openspec/hooks/specs-strict.test.mjs under files["openspec/specs/"] of scripts/test-map.json, and give no spec an exact key that leaves it out` |
| T-3 | `specs-strict-map-every-spec AC-2 an edit of scripts/test-map.json selects this test file in the full and the direct tier` | on the real map, for each tier, the selection of `[scripts/test-map.json]` has kind `files` and holds `THIS_FILE`, the message naming the tier |

**H-4 The reader pin of the `ship-change` skill** (`plugins/openspec/hooks/test-map-documents.test.mjs`). The
file is selected by an edit of the map (the map's key lists it) and is one of the map's `scanners`, so a test
file edited to read the skill selects it too (rule S8); an edit of the skill cannot make the key miss a
reader. The header gains a second invariant: every suite test that reads the `ship-change` skill is listed
in that skill's key, or excluded here with its reason, and no exclusion is stale. New constants: `SHIP`
(`plugins/openspec/skills/ship-change/SKILL.md`) and `EXCLUDED_READERS`, one entry,
`plugins/openspec/hooks/test-suite.test.mjs`: `names the path only as a key of its ROADMAP_NAMED_FILES fixture and reads no text of the skill`.

- `skillReaders(root, skill, tests)`: `skill` is a path ending `skills/<name>/SKILL.md`; `tests` a list of
  suite test paths. A test other than `THIS_FILE` reads the skill when its text holds one of: (f1) the run
  `skills/<name>/SKILL.md` not followed by a letter, a digit, `.`, `_` or `-`; (f2) the name as one quoted
  string, a comma, then `SKILL.md` as one quoted string, each string opened and closed by the same quote
  (single or double), spaces allowed around the comma; (f3) a call whose only argument is the name as one
  quoted string: an identifier, `(`, optional spaces, the quoted name, optional spaces, `)`. The name is
  matched whole, so `my-<name>` and `<name>-two` match nothing. (f4) for the skill named `ship-change` only,
  a call of the exported helper `shipSkill(` of `deliver-check-archive-fixtures.mjs`: the identifier
  `shipSkill`, not preceded by a letter, a digit, `_` or `$`, then optional spaces and `(`; an import of it
  with no call, `shipSkillX(` and `myshipSkill(` match nothing. It returns the readers sorted.
- `skillKeyProblems({ readers, list, excluded })`: a reader neither in `list` nor in `excluded` gives
  `<reader> reads the skill and the key leaves it out`; an excluded entry in `list` gives
  `<entry> is excluded and listed`; an excluded entry that is no reader gives
  `<entry> is excluded and reads nothing`; the strings sorted. A list may hold more than the readers.

The two tests, after the last test of the file (`test-map-document-keys AC-1 AC-4 AC-5 T-10 ...`). Each name
is in single quotes and holds no apostrophe. In T-4 the skill is `plugins/p/skills/sk/SKILL.md` (and `plugins/p/skills/ship-change/SKILL.md` for the f4 rows) and each row
is one synthetic test file under `plugins/openspec/hooks/` in a `tmpFolder('devkit-test-map-documents-')` root.

| Id | Test name | Rows it asserts |
|---|---|---|
| T-4 | `specs-strict-map-every-spec AC-4 skillReaders and skillKeyProblems: each read form of a skill is found, a near name is not, and a reader the key leaves out is named` | readers: the full path in single quotes; `../skills/sk/SKILL.md` inside a `new URL(` call; the parts `'skills', 'sk', 'SKILL.md'`; the parts in double quotes; `skill('sk')`; `skillText( "sk" )`; with the `ship-change` skill, a `shipSkill()` call. Not readers for f4: an import of `shipSkill` with no call, `shipSkillX()`, `myshipSkill()`, and `shipSkill()` with the `sk` skill. Not readers: `skills/sk/SKILL.md.orig`; `skills/my-sk/SKILL.md`; `'sk-two', 'SKILL.md'`; `skill('sk', 'x')`; a lone `'sk'`; `'sk", 'SKILL.md'` (mixed quotes); `THIS_FILE` holding the full path; an empty `tests` list gives `[]`. `skillKeyProblems`: readers `[a, b]` and list `[a]` give exactly the `b` leaves-it-out string; list `[a, b, c]` gives `[]`; `b` excluded and list `[a]` gives `[]`; `b` excluded and list `[a, b]` gives the `b` excluded-and-listed string; `z` excluded, readers `[a]`, list `[a]` gives the `z` reads-nothing string |
| T-5 | `specs-strict-map-every-spec AC-4 the ship-change skill key lists guard.test.mjs and every suite test that reads the skill, but the excluded ones` | on the real tree, `readers = skillReaders(REPO_ROOT, SHIP, suiteFiles(REPO_ROOT))`; first `skillKeyProblems({ readers, list: map.files[SHIP], excluded: EXCLUDED_READERS })` is `[]`, its message joining the strings with `; ` and ending `: list each reader under files["plugins/openspec/skills/ship-change/SKILL.md"] of scripts/test-map.json, else an EXCLUDED_READERS entry with its reason in plugins/openspec/hooks/test-map-documents.test.mjs`; then `readers` holds `guard.test.mjs` (f2), `train-head-gate.test.mjs` (f1), `release-tags.test.mjs` (f3) and `deliver-check-archive-review-fix.test.mjs` (f4), and the key lists `guard.test.mjs`; every reason of `EXCLUDED_READERS` is a non-empty string |

The new text of `test-map-documents.test.mjs` holds no literal `docs/...md` path, so its own document scan
(`documentReads`) is unchanged, and it is excluded from its own reader scan as `THIS_FILE`.

**H-5 The nested run root sentence** (`CONTRIBUTING.md`, the paragraph that holds `so the run root takes at
most 71`). Measured on this Mac (2.7): `/tmp` resolves to `/private/tmp`, 12 bytes, and `/var/tmp/ds` to
`/private/var/tmp/ds`, 19 bytes, both over the 11 bytes `nestedTmpLimit` gives for a suite of 100 or more
files; no writable folder under either is shorter. On Linux neither is a link, so `/tmp` (4 bytes) and
`/var/tmp/ds` (11) fit. The parenthesis that now reads `(`/tmp`, and `/var/tmp/ds` for gate runs, do;
`/var/tmp/devkit-suite`, 21 bytes, does not)` becomes:

> (on Linux `/tmp`, and `/var/tmp/ds` for gate runs, do; `/var/tmp/devkit-suite`, 21 bytes, does not; on macOS no folder under `/tmp` or `/var/tmp` does, since both resolve under `/private`: `/private/tmp` alone takes 12 bytes and `/private/var/tmp/ds` 19)

`suite-tmpdir-nested-root AC-3 T-5 the CONTRIBUTING.md paragraph states the nested limit and the line`
(`test-suite.test.mjs`) keeps its four assertions and gains two: the paragraph holds `on macOS no folder
under `/tmp` or `/var/tmp` does`, and it holds `` `/private/tmp` alone takes `` followed by
`Buffer.byteLength('/private/tmp')` and ` bytes`. The Invariant comment above the test gains `, and says
that no folder under /tmp or /var/tmp fits on macOS`. Its other readers (`forced-failure-recipe.test.mjs`,
`guard.test.mjs`) assert no text of this paragraph (`git grep -n "for gate runs" -- '*.test.mjs'` finds only
T-5's `/var/tmp/ds` line).

**H-6 The `TMPDIR` sentence of the planner** (`plugins/core/agents/change-planner.md`, step 4, the `tasks.md`
bullet, its last sentence). It becomes, the five parts `plan-short-tmpdir AC-1 AC-2 T1` pins kept word for
word and the sentence still right after the recount sentence:

> A `TMPDIR` the plan writes into a task's command is a short folder such as `/var/tmp/d`, never one built from the change id, since a longer prefix can push the socket paths a test makes under it past their length limit; the task creates that folder (`mkdir -p <folder>`) before the command, since a command run under a folder that does not exist fails. A folder's real path is what counts: on macOS `/tmp` and `/var/tmp` resolve under `/private`, so `/var/tmp/d` takes 18 bytes there against 10 on Linux, and no folder under `/var/tmp` on macOS fits a limit of 11 bytes, such as the one the devkit's own suite leaves a nested run root; a command the project runs with no `TMPDIR` gets none.

`plan-short-tmpdir AC-1 AC-2 T1 change-planner and its copies name a short TMPDIR and no change-id prefix`
(`deliver-check-records.test.mjs`) keeps its name, its five parts and its order check, and gains three
parts, read in each of the three copies `evntCopies('change-planner')` names: `the folder made first`,
`the task creates that folder (`mkdir -p <folder>`) before the command`; `the real path on macOS`,
`on macOS `/tmp` and `/var/tmp` resolve under `/private``; `no macOS folder within the limit`,
`no folder under `/var/tmp` on macOS fits a limit of 11 bytes`. Its Invariant comment gains `, says the task
creates the folder first, and says no folder under /var/tmp fits 11 bytes on macOS`.

**H-7 The rule bullet of the planner** (same file, step 4). A new bullet right after the bullet that starts
`   - **Each variant of a criterion has its proof.**`, at the same indent:

> **A rule, not code.** A predicate the change needs (which paths a check takes, what a reader accepts, when a guard fires) is written in the plan as a rule in words with its test rows, one row per case, odd inputs included (an empty value, a missing file, a trailing slash, an unclosed fence, a name that only begins like the one sought), never as a code block for the implementer to copy, since a pasted block carries its blind spots into the code and a fix to it moves the plan. A signature, a message text or a data shape the plan fixes is still written literally.

The bullet's source line is `   - ` followed by that text. Then `node plugins/compozy/kit/scripts/gen-agents.mjs`
writes the seat `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, the installed
`.compozy/agents/change-planner/AGENT.md` and the digest in `.compozy/kit-manifest.json` (the script's header
says it writes an installed agent that equals its recorded digest); the description is unchanged, so the
catalog is too. One new test in `deliver-check-records.test.mjs`, right after `plan-short-tmpdir AC-1 AC-2 T1`:

| Id | Test name | Rows it asserts |
|---|---|---|
| T-6 | `specs-strict-map-every-spec AC-7 change-planner and its copies ask for a predicate as a rule with its test rows, odd inputs included, never as a code block` | in each copy of `evntCopies('change-planner')` (whitespace folded by `evntText`): `**A rule, not code.**`, `is written in the plan as a rule in words with its test rows`, `odd inputs included`, `never as a code block for the implementer to copy`; a missing part names the copy and the part. In the raw source, the line that starts `   - **A rule, not code.**` is the line right after the one that starts `   - **Each variant of a criterion has its proof.**` |

Other readers of the agent's text (`git grep -ln "change-planner" -- '*.test.mjs'`, 20 files) assert parts the
edit keeps: the edit adds a bullet and extends one sentence, and removes no text; the evidence gate selects
every one of them that the map ties to the agent (H-10).

**H-8 The `verify` brief** (`plugins/openspec/skills/ship-change/SKILL.md`, the row that starts
`` | `verify` | ``). Inside the quoted prompt, right after `no PR comment`, comes the route, which follows
`routeLine` of `plugins/core/skills/review-change/scripts/review-round.workflow.js`; after the closing quote
comes the placeholder's meaning; the `next.trainHead` sentence stays as it is. The row's prompt becomes:

> "Verify change <id> on branch <branch>; write evidence.md with its Commit line, Gates table and one row per acceptance criterion; no PR comment. If the Write tool refuses evidence.md, write the same file, with the same content, through the Bash tool: one heredoc whose delimiter is quoted and whose redirection target is <worktree>/openspec/changes/<id>/evidence.md, unquoted, cat > <worktree>/openspec/changes/<id>/evidence.md <<'DEVKIT_EVIDENCE_EOF', then the file's lines, then DEVKIT_EVIDENCE_EOF alone on its line; never write it to another folder", <worktree> being the absolute path of the change's worktree.

The guard judges a shell write by the same writer rule as an edit tool's (`plugins/openspec/hooks/guard.mjs`,
and the `file-writers` spec's scenario of a `pr-verifier` redirect into `proof/`), so the route needs no hook
change. `stage-roles gates: the verify row allows no pull-request comment` (`guard.test.mjs`) and
`train-head-gate T14 the ship-change verify row hands next.trainHead ...` (`train-head-gate.test.mjs`) keep
passing: neither text they assert moves, and the row gains no `screenshot`. One new test in
`guard.test.mjs`, right after `stage-roles gates: the verify row allows no pull-request comment`, reading the
row with the file's `rowOfShip`:

| Id | Test name | Rows it asserts |
|---|---|---|
| T-7 | `specs-strict-map-every-spec AC-9 the verify row gives the evidence writer the shell route to the same evidence.md` | the row holds `If the Write tool refuses evidence.md`, `through the Bash tool: one heredoc whose delimiter is quoted`, `<worktree>/openspec/changes/<id>/evidence.md`, `<<'DEVKIT_EVIDENCE_EOF'` and `never write it to another folder`, and the first of them comes after `no PR comment` |

**H-9 The tasks rule** (`openspec/config.yaml`, `rules.tasks`), appended as its last item, a plain YAML
scalar (it holds no `: ` and no ` #`):

> A task names each edit by `file#function`, a message key or a test name, never by a line number, since a merge of the base shifts line numbers and correcting them moves the plan digest, which costs a second approval with no decision changed

No test pins the list of `rules.tasks` (`git grep -n "group per phase" -- '*.test.mjs'` finds nothing); the
proof is the real run of `openspec instructions tasks --change specs-strict-map-every-spec --json`, whose
`rules` carry the new line (2.5).

**H-10 Measured at the plan base** (scratch scripts in the session's scratchpad that import the exported
functions of `scripts/test-suite.mjs`; no test file run).

- The base map is its own `JSON.stringify(map, null, 2)` output plus a line break; the planned map written
  that way from it plus H-1 and H-2 gives `git diff --no-index --numstat` `13	43`. `mapProblems` finds
  nothing on the base map nor on the planned one.
- The spec selection (the 1.1 command): on the base map, the 15 specs of H-1 select exactly
  `specs-strict.test.mjs` in both tiers, the other 14 (`compozy-kit-setup`, `compozy-train`,
  `delivery-models`, `file-writers`, `jira-tasks`, `openspec-cli`, `release-tags`, `review-round`,
  `shell-writes`, `spend-readout`, `stage-deliverables`, `stage-models`, `status-line`, `test-suite`) and
  `NOT_YET` select nothing; on the planned map, all 30 select exactly `specs-strict.test.mjs` in both tiers.
- The readers of the skill (the H-4 rule on the tree, its f4 form included): 20 suite tests, 7 of them listed; the 12 of H-2 and
  `test-suite.test.mjs` not listed.
- The phase 1 gate, own files `scripts/test-map.json`, the two test files of H-3 and H-4 and the change
  folder, both tiers: 7 files, `git-seam`, `guard`, `test-map-documents`, `test-map-skills`, `test-suite`,
  `test-tmp`, `unnumbered-adr-citations` (`.test.mjs`): `guard`, `test-map-documents`, `test-map-skills`
  and `test-suite` by the map's key and by the edited test files, the others as `scanners`.
- The evidence gate, every own file of the scope paragraph: 54 files in both tiers (no own file has a
  `direct` entry), 32 of them in `slow`: the 7 above plus the readers of the agent, the kit templates, the
  skill, `CONTRIBUTING.md` and `openspec/config.yaml`. The 2.11 run prints them; it is the slowest run of the
  change.
- `git grep -n -e "specs-strict-map-every-spec" -e "A rule, not code" -e "DEVKIT_EVIDENCE_EOF" -- plugins scripts`
  finds nothing: the new names are free.

**Estimate, risks, assumptions.** Optimistic 3 h, likely 4.5 h, pessimistic 7 h, of which about 1 h is runs
(eleven named runs, two gates; the evidence gate selects 54 files at three at once).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| base selection (1.1) | 0.1 | Testing | LOW |
| spec pin tests (1.2) | 0.5 | Testing | LOW |
| reader pin tests (1.3) | 0.6 | Testing | MEDIUM |
| red run, map edit, green run (1.5 to 1.7) | 0.4 | Core | LOW |
| four mutations (1.8 to 1.15) | 0.6 | Testing | LOW |
| phase 1 slot and gate (1.16, 1.17) | 0.3 | Testing | LOW |
| text tests and red run (2.1, 2.2) | 0.4 | Testing | LOW |
| texts, generated copies, brief, rule (2.3 to 2.5) | 0.5 | Documentation | LOW |
| green run, measures, validation, greps (2.6 to 2.9) | 0.4 | Testing | LOW |
| evidence slot and gate (2.10, 2.11) | 0.7 | Testing | MEDIUM |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A sibling change edits `scripts/test-map.json` before the gate | HIGH × LOW | 2.10 merges `origin/main` right before the gate; a merge that touches the map redoes H-10's map figures, edits this plan and `proposal.md` in the same commit, and runs 1.7 again |
| A base merge adds a reader of the skill or a spec | MEDIUM × LOW | T-2 and T-5 read the tree; a red one after the merge is fixed by a key entry, in the same commit as the plan edit |
| The reader rule misses a read form (a helper that takes a path built elsewhere) | MEDIUM × LOW | the floor rule lets the key list more; the 8 kept entries cover the helper the rule does not see; the retro may propose a wider rule |
| The evidence gate is slow (54 files, 32 slow) or flakes under load | MEDIUM × MEDIUM | the slot, the load bound and the lock check; a lone failure under load is run again alone before it counts |
| The `nested run root:` line on this Mac reads as a failure | LOW × LOW | the preamble says it is expected; H-5 states why |

Assumptions: the selection rules of `scripts/test-suite.mjs` as they stand (AC-3); the fake git is the default
(ADR 0041); `--own-files` reads uncommitted paths outside `openspec/` (ADR 0036), so each gate sees the
edits before any commit; on Linux `/tmp` and `/var/tmp` are not links (the measure covers this Mac only;
CI's runner is Linux); the guard lets `pr-verifier` write `evidence.md` through a shell redirect as it
lets it write `proof/` (H-8). Dependencies: `specs-strict-validation`, `plan-short-tmpdir` and
`review-writer-isolated-worktree`, all archived.

### Test table

| AC | Variant | Proof |
|---|---|---|
| AC-1 | every canonical spec of the repository | T-2 (asserts each spec in each tier); `proof/selection-base.txt` (14 select nothing) and `proof/selection-planned.txt` (all select the test) |
| AC-1 | the spec of a capability not yet made | T-2 (asserts `NOT_YET` in each tier); T-1 r6 (no spec on disk); the 1.1 command prints `NOT_YET` |
| AC-1 | the full tier, the selection `--own-files` makes | T-2; `proof/selection-planned.txt` |
| AC-1 | the direct tier, the phase gates' | T-2 (asserts both tiers in one call); `proof/selection-planned.txt` |
| AC-2 | the folder key removed | T-1 r2; mutation M1, `proof/mutation-m1.txt` (T-2 red, naming every spec) |
| AC-2 | an exact key of that spec listing other tests only | T-1 r3 and r5; mutation M2, `proof/mutation-m2.txt` (T-2 red, naming `openspec/specs/test-suite/spec.md`) |
| AC-2 | the test names the spec | T-1 (asserts the strings); `proof/red-phase1.txt` (T-2 red on the base map, naming the 14) |
| AC-2 | an edit of `scripts/test-map.json` selects that test | T-3; mutation M3, `proof/mutation-m3.txt`; the `selected plugins/openspec/hooks/test-map-skills.test.mjs by ...` line of both gates |
| AC-3 | the 15 specs mapped today select what they did | `proof/selection-base.txt` against `proof/selection-planned.txt` (the 30 lines of the 15 are the same) |
| AC-3 | no behaviour of `scripts/test-suite.mjs` changes | `git diff --exit-code origin/main -- scripts/test-suite.mjs` exits 0, in `proof/scope.txt` |
| AC-4 | the key lists `guard.test.mjs` | T-5; the 1.6 key check |
| AC-4 | a reader the key leaves out fails the test | T-4 (the rows); `proof/red-phase1.txt` (T-5 red on the base map, naming the 12); mutation M4, `proof/mutation-m4.txt` |
| AC-4 | each read form (full path, relative path, parts, helper call, `shipSkill(`) | T-4 (asserts each form, and the near names); T-5 (asserts one real reader per form) |
| AC-5 | the `CONTRIBUTING.md` sentence | T-5 of `test-suite.test.mjs`, extended; `proof/red-phase2.txt`, `proof/green-phase2.txt` |
| AC-5 | the short folder the planner names | T1 of `plan-short-tmpdir`, extended (the macOS parts); `proof/red-phase2.txt` |
| AC-5 | true on macOS | `proof/macos-bytes.txt` (2.7, the real paths and bytes on this Mac) |
| AC-5 | true on Linux | assumption (no Linux machine here); the text names `/tmp` and `/var/tmp/ds`, which are no links there |
| AC-6 | the planner's sentence | T1 of `plan-short-tmpdir`, extended (asserts the part in each copy) |
| AC-6 | the generated seat and the installed copy | T1 (reads all three copies); `node plugins/compozy/kit/scripts/gen-agents.mjs --check` at both gates |
| AC-7 | the planner's text | T-6 (asserts each part in each copy, and the bullet's place) |
| AC-7 | the kit copy | T-6 (the seat and the installed copy); `gen-agents.mjs --check` |
| AC-8 | the tasks rules of `openspec/config.yaml` | `proof/config-rule.txt` (2.5: `grep -c` gives 1, and `openspec instructions tasks` carries the line) |
| AC-9 | the brief carries the route to the one path | T-7; `proof/red-phase2.txt` (T-7 red before the row edit) |
| AC-9 | for a session isolated in another worktree | T-7 asserts the text such a session reads; a refused write in a real isolated session is a workflow follow-up, as the line's refusal comes from the host |

## 1. The map and its two pins (phase 1)

- [x] 1.1 `mkdir -p /var/tmp/sm`, then the spec selection at the base map, from the worktree root (it runs no test file): `node --input-type=module -e "import { selectTests, sharedUses, suiteFiles, readTestMap } from './scripts/test-suite.mjs'; import { existsSync, readdirSync } from 'node:fs'; const map = readTestMap('.').map; const suite = suiteFiles('.'); const uses = sharedUses('.', map, suite); const specs = readdirSync('openspec/specs').filter((d) => existsSync('openspec/specs/' + d + '/spec.md')).map((d) => 'openspec/specs/' + d + '/spec.md').concat(['openspec/specs/x-capability-not-yet/spec.md']); for (const path of specs) for (const tier of ['full', 'direct']) { const r = selectTests({ own: [path], map, suite, exists: existsSync, uses, tier }); console.log(tier + ' ' + path + ' ' + r.kind + (r.files ? ' ' + r.files.map((f) => f.file).join(' ') : '')); }"`, saved as `proof/selection-base.txt` (AC-1, AC-3). Check: `test -d /var/tmp/sm` exits 0; 60 lines; `grep -c " files plugins/openspec/hooks/specs-strict.test.mjs$"` gives 30, the 15 specs of H-1 in both tiers; `grep -c " none$"` gives 30, the 14 of H-10 and `x-capability-not-yet` in both tiers.
- [x] 1.2 In `plugins/openspec/hooks/test-map-skills.test.mjs`, the H-3 header lines, constants, `specPaths`, `specsLeftOut` and tests T-1 to T-3 (AC-1, AC-2). Invariant, layer and suite: the H-3 header (suite `test-map-skills`). Check: `node --check plugins/openspec/hooks/test-map-skills.test.mjs` exits 0; `grep -c "^test('specs-strict-map-every-spec AC-" plugins/openspec/hooks/test-map-skills.test.mjs` gives 3, the three new tests and no other line; the file's import lines are unchanged in `git diff`.
- [x] 1.3 In `plugins/openspec/hooks/test-map-documents.test.mjs`, the H-4 header lines, constants, `skillReaders`, `skillKeyProblems` and tests T-4, T-5 (AC-4). Invariant, layer and suite: the H-4 header (suite `test-map-documents`). Check: `node --check plugins/openspec/hooks/test-map-documents.test.mjs` exits 0; `grep -c "^test('specs-strict-map-every-spec AC-" plugins/openspec/hooks/test-map-documents.test.mjs` gives 2, the two new tests; `git diff -U0 -- plugins/openspec/hooks/test-map-documents.test.mjs | grep -c "docs/"` gives 0.
- [x] 1.4 `git diff --stat` names, outside the change folder, only the two test files of 1.2 and 1.3. Check: that list, and `git status --short`.
- [x] 1.5 Conductor: the red half on the base map (AC-1, AC-2, AC-4): `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^specs-strict-map-every-spec" plugins/openspec/hooks/test-map-skills.test.mjs plugins/openspec/hooks/test-map-documents.test.mjs`, saved as `proof/red-phase1.txt`. It is expected to fail; it is no gate, and its evidence row reads "pass: red on the base map as the plan expects" with the counts. Check: `# exit 1`; `suite: 2 files, 5 tests, 3 pass, 2 fail`; the failing tests are T-2, whose message names the 14 specs of H-10 and `x-capability-not-yet`, each with `(full)` and `(direct)`, and T-5, whose message names the 12 tests of H-2.
- [x] 1.6 Edit `scripts/test-map.json` as H-1 and H-2 state (AC-1 to AC-4), then run the 1.1 command again, saved as `proof/selection-planned.txt`. Check: `git diff --numstat -- scripts/test-map.json` gives `13	43	scripts/test-map.json`; `node -e "const t = require('fs').readFileSync('scripts/test-map.json', 'utf8'); const m = JSON.parse(t); const s = (a) => a.every((x, i) => i === 0 || a[i - 1] < x); const k = Object.keys(m.files).filter((x) => x.startsWith('openspec/specs/')); console.log(JSON.stringify(m, null, 2) + '\n' === t && Object.values(m.files).every(s) && k.join() === 'openspec/specs/' && m.files['openspec/specs/'].join() === 'plugins/openspec/hooks/specs-strict.test.mjs' && m.files['plugins/openspec/skills/ship-change/SKILL.md'].length === 20 && m.files['plugins/openspec/skills/ship-change/SKILL.md'].includes('plugins/openspec/hooks/guard.test.mjs') ? 'ok' : 'bad')"` prints `ok`; `proof/selection-planned.txt` has 60 lines, each ending ` files plugins/openspec/hooks/specs-strict.test.mjs`, and its 30 lines of the 15 specs of H-1 equal those of `proof/selection-base.txt`.
- [x] 1.7 Conductor: the green half (AC-1, AC-2, AC-4): the 1.5 command again, saved as `proof/green-phase1.txt`. Check: `# exit 0` and `suite: 2 files, 5 tests, 5 pass, 0 fail`.
- [x] 1.8 Mutation M1 (AC-2, the folder key removed): remove the key `openspec/specs/` and its list from `scripts/test-map.json` with the edit tool, nothing else. Check: `git diff --numstat -- scripts/test-map.json` gives `12	45	scripts/test-map.json`.
- [x] 1.9 Conductor: `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^specs-strict-map-every-spec AC-1 AC-2 every canonical spec" plugins/openspec/hooks/test-map-skills.test.mjs`, saved as `proof/mutation-m1.txt`; its evidence row reads "pass: red under M1 as the plan expects". Check: `# exit 1`, `suite: 1 files, 1 tests, 0 pass, 1 fail`, and the message names all 29 specs and `x-capability-not-yet`, each with `(full)` and `(direct)`.
- [x] 1.10 Restore M1 by putting the key back with the edit tool, then apply mutation M2 (AC-2, a narrowing exact key): add the key `openspec/specs/test-suite/spec.md` listing only `plugins/openspec/hooks/test-suite.test.mjs`, in byte order, with the edit tool. Check: `git diff --numstat -- scripts/test-map.json` gives `15	42	scripts/test-map.json`.
- [x] 1.11 Conductor: the 1.9 command again, saved as `proof/mutation-m2.txt`; its evidence row reads "pass: red under M2 as the plan expects". Check: `# exit 1`, `suite: 1 files, 1 tests, 0 pass, 1 fail`, and the message names exactly `openspec/specs/test-suite/spec.md (full)` and `openspec/specs/test-suite/spec.md (direct)`.
- [x] 1.12 Restore M2 by removing that key with the edit tool, then apply mutation M3 (AC-2, the map edit's selection): remove `plugins/openspec/hooks/test-map-skills.test.mjs` from `files["scripts/test-map.json"]` with the edit tool. Check: `git diff --numstat -- scripts/test-map.json` gives `13	44	scripts/test-map.json`.
- [x] 1.13 Conductor: `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^specs-strict-map-every-spec AC-2 an edit of scripts/test-map.json" plugins/openspec/hooks/test-map-skills.test.mjs`, saved as `proof/mutation-m3.txt`; its evidence row reads "pass: red under M3 as the plan expects". Check: `# exit 1`, `suite: 1 files, 1 tests, 0 pass, 1 fail`, the message naming the tier `full`.
- [x] 1.14 Restore M3 by putting the entry back with the edit tool, then apply mutation M4 (AC-4, a reader left out): remove `plugins/openspec/hooks/guard.test.mjs` from the key `plugins/openspec/skills/ship-change/SKILL.md` with the edit tool. Check: `git diff --numstat -- scripts/test-map.json` gives `12	43	scripts/test-map.json`.
- [x] 1.15 Conductor: `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^specs-strict-map-every-spec AC-4 the ship-change skill key" plugins/openspec/hooks/test-map-documents.test.mjs`, saved as `proof/mutation-m4.txt`; its evidence row reads "pass: red under M4 as the plan expects". Then the implementer restores M4 by putting the entry back with the edit tool. Check: `# exit 1`, `suite: 1 files, 1 tests, 0 pass, 1 fail`, the message naming exactly `plugins/openspec/hooks/guard.test.mjs reads the skill and the key leaves it out`; after the restore, `git diff --numstat -- scripts/test-map.json` gives `13	43	scripts/test-map.json` and the 1.6 `node -e` check prints `ok`.
- [x] 1.16 Conductor: tell the coordinator `WAITING SLOT` and wait for its grant; merge `origin/main` right before the gate when the base moved (the risk table says what a merge that touches the map redoes). Check: the slot is granted, and `git status --short` shows no unmerged path.
- [x] 1.17 Gate: `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --own-files --direct --concurrency=3` green, then each further part as its own literal command line, `python3 scripts/check.py` (prints `all checks passed`), `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `python3 scripts/gen-catalog.py --check`, each exiting 0 (AC-1 to AC-4). Each part is its own `pass` row in `evidence.md`. The first part's `tier: direct` line, its `selected` lines (the 7 files of H-10, `test-map-skills.test.mjs` among them by `scripts/test-map.json`), its `suite:` line and its exit line are saved as `proof/gate-phase1.txt`.

## 2. The texts and their pins (phase 2)

- [x] 2.1 The tests first (AC-5, AC-6, AC-7, AC-9): in `plugins/openspec/hooks/test-suite.test.mjs`, the two assertions and the comment of H-5 in `suite-tmpdir-nested-root AC-3 T-5`; in `plugins/openspec/hooks/deliver-check-records.test.mjs`, the three parts and the comment of H-6 in `plan-short-tmpdir AC-1 AC-2 T1`, and T-6 of H-7 right after it; in `plugins/openspec/hooks/guard.test.mjs`, T-7 of H-8. Check: `node --check` exits 0 on each of the three files; `grep -c "^test('specs-strict-map-every-spec AC-"` gives 1 in `deliver-check-records.test.mjs` and 1 in `guard.test.mjs`, the new T-6 and T-7; `git diff` shows no test name of the three files changed.
- [x] 2.2 Conductor: the red half before the texts (AC-5, AC-6, AC-7, AC-9): `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^(specs-strict-map-every-spec|plan-short-tmpdir AC-1 AC-2 T1 |suite-tmpdir-nested-root AC-3 T-5 )" plugins/openspec/hooks/deliver-check-records.test.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/test-suite.test.mjs`, saved as `proof/red-phase2.txt`; its evidence row reads "pass: red before the texts as the plan expects" with the counts. Check: `# exit 1`; `suite: 3 files, 4 tests, 0 pass, 4 fail`: T1 (names the three new parts in each copy), T-6, T-7 and T-5.
- [x] 2.3 The texts of the planner and the nested run root (AC-5, AC-6, AC-7): the H-5 parenthesis in `CONTRIBUTING.md`; the H-6 sentence and the H-7 bullet in `plugins/core/agents/change-planner.md`; then `node plugins/compozy/kit/scripts/gen-agents.mjs`. Check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0; `git status --short` shows the seat, the installed copy and `.compozy/kit-manifest.json` modified and nothing else new; `grep -c "A rule, not code" plugins/compozy/kit/templates/agents/change-planner/AGENT.md .compozy/agents/change-planner/AGENT.md` gives 1 for each; `python3 scripts/gen-catalog.py --check` exits 0.
- [x] 2.4 The `verify` row of `plugins/openspec/skills/ship-change/SKILL.md` as H-8 states (AC-9). Check: `grep -c "DEVKIT_EVIDENCE_EOF" plugins/openspec/skills/ship-change/SKILL.md` gives 1 (the row holds both mentions on one line); the row still holds `no PR comment` and `next.trainHead`.
- [x] 2.5 The H-9 rule appended to `rules.tasks` of `openspec/config.yaml` (AC-8). Check: `grep -c "never by a line number" openspec/config.yaml` gives 1; `openspec instructions tasks --change specs-strict-map-every-spec --json` parses, and its `rules` hold the H-9 line, both saved with their commands as `proof/config-rule.txt`.
- [x] 2.6 Conductor: the green half (AC-5, AC-6, AC-7, AC-9): the 2.2 command again, saved as `proof/green-phase2.txt`. Check: `# exit 0` and `suite: 3 files, 4 tests, 4 pass, 0 fail`.
- [x] 2.7 The real paths on this Mac (AC-5): `node -e "const fs = require('fs'); for (const p of ['/tmp', '/var/tmp', '/var/tmp/d', '/var/tmp/ds', '/var/tmp/sm']) { let r; try { r = fs.realpathSync(p); } catch { r = fs.realpathSync('/var/tmp') + p.slice('/var/tmp'.length); } console.log(p + ' ' + r + ' ' + Buffer.byteLength(r)); }"` and `uname -s`, saved with their commands as `proof/macos-bytes.txt`. Check: `Darwin`; `/tmp /private/tmp 12`, `/var/tmp/d /private/var/tmp/d 18`, `/var/tmp/ds /private/var/tmp/ds 19`, each over 11, as H-5 and H-6 state.
- [x] 2.8 `openspec validate specs-strict-map-every-spec --type change --strict`, saved with its command as `proof/validate.txt`. Check: it exits 0.
- [x] 2.9 The greps and the scope (AC-3): `git grep -n "specs-strict-map-every-spec AC-" -- plugins scripts`, `git grep -n "for gate runs" -- '*.test.mjs'`, saved with their commands as `proof/greps.txt`; `git diff --exit-code origin/main -- scripts/test-suite.mjs` (exit 0), `git diff --name-only origin/main` and `git status --short`, saved as `proof/scope.txt`. Check: the `specs-strict-map-every-spec AC-` hits are exactly the seven new test names (three in `test-map-skills.test.mjs`, two in `test-map-documents.test.mjs`, one each in `deliver-check-records.test.mjs` and `guard.test.mjs`); the `for gate runs` hit is only T-5's line; the paths changed outside the change folder are exactly the 13 files of the scope paragraph; `grep -rnF "$HOME" openspec/changes/specs-strict-map-every-spec/proof/` prints nothing.
- [x] 2.10 Conductor: tell the coordinator `WAITING SLOT` and wait for its grant; merge `origin/main` right before the gate when the base moved. A merge that touches a file of the scope paragraph redoes H-10, edits this plan and `proposal.md` in the same commit, and runs 1.7 and 2.6 again. Check: the slot is granted, and `git status --short` shows no unmerged path.
- [x] 2.11 Gate: `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --own-files --concurrency=3` green, then each further part as its own literal command line, `python3 scripts/check.py` (prints `all checks passed`), `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `python3 scripts/gen-catalog.py --check`, each exiting 0 (AC-1 to AC-9). This is the evidence gate. Each part is its own `pass` row in `evidence.md`. The first part's `selected` lines (the 54 files of H-10), its `suite:` line and its exit line are saved as `proof/gate-evidence.txt`, and that file is made again after every base merge that stales the evidence.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md` from the test table: each gate part its own `pass` row, each red and
  mutation run its "as the plan expects" row.
- At the archive, tick the change's own line in `openspec/roadmaps/train.md` and the six absorbed lines:
  `ship-change-skill-reader-map`, `nested-run-root-macos-tmpdir`, `plan-tmpdir-folder-created` and
  `plan-rules-not-code` in `openspec/roadmaps/suite.md`; `plan-names-not-line-numbers` and
  `evidence-writer-isolated-worktree` in `openspec/roadmaps/coordinator.md`.
- The next evidence stage run from a session isolated in another worktree is the real run of the AC-9 route.
- The retro may propose a reader pin for every skill key, not only `ship-change`'s.
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at the merge.
- The delivery reads `release.md`: no version, no `CHANGELOG.md` entry, no ADR number in this change.
