<!-- devkit-stage design result=passed attempt=1 commit=34449c21f3372b87abd95204484aff04ff7b87f9 -->
# Design

Change: `loop-place-and-evidence-followups` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`, the spec deltas under `specs/`). Base: `origin/main`
at `6f03a57c`. Every line number below is at that commit. `fast-suite` and `forced-merge-release-edit` have not
merged, and task 1.1 checks them again (D-12).

## Context

See `proposal.md` (Why). The state at `6f03a57c`:

- `scripts/test-suite.mjs` (ADR 0026, ADR 0036). `parseArgs()` (line 279) keeps the two pattern flags in
  `options.patterns` and the file arguments in `options.only`. `runFile()` (line 383) spawns
  `node --test --test-reporter=<r> <patterns> <file>` with a TMPDIR of its own (`<runRoot>/<NN>`). `finish()`
  (line 395) sets the status `FAIL` (exit code or signal), `LEFT` (something left in the TMPDIR) or `pass`.
  `summary()` (line 458) prints one `<status> <s>s <file>` line per file and the `suite:` line. `main()` (line 506)
  returns 0 for an `--own-files` selection of `none` (line 531) and 1 when any file is not `pass` (line 587).
  `counts()` (line 307) reads the `tests`, `pass` and `fail` lines of the spec and tap reporters.
- How `node --test` reports a file where a name pattern leaves nothing to run. I probed this on Node 22.19.0 (CI's
  major, `.github/workflows/ci.yml` line 13) and 24.22.2, with a file of four tests, the spec and tap reporters
  and a custom reporter that prints every `test:pass` and `test:fail` event:
  - `--test-name-pattern=^nomatch` and `--test-skip-pattern=.` both print `✔ <file>`, `tests 1`, `pass 1`,
    `fail 0`, and exit 0. The runner reports the file itself as one passing test. Its event has `nesting: 0` and
    `name` equal to the file argument as given (`sub/dir/a.test.mjs`, not a basename).
  - When a pattern matches, only the matched tests are reported, and no event is named after the file.
  - A test marked `skip` or `todo` is a `test:pass` event with `skip: true` or `todo: true`.
  - A file that fails to load is one `test:fail` event named after the file.

  So `pass + fail = 0` in `counts()`, the reading `requirements.md` gives, never holds: the empty file counts as
  `tests 1, pass 1`. This is the retro's "ran 1 test" on the emptied `guard.test.mjs`. The design reads the events
  instead (D-1).
- `plugins/openspec/hooks/guard.mjs`: `bashWrites()` (line 772) finds the targets of `>`, `>>`, `tee`, `sed -i`,
  `perl -i`, `cp`, `mv`, `install`, `touch` and `truncate` from the command text alone. `guardBash()` (line 1365)
  judges each target: the run rule (`mainInRun`, `runCodeReason`), the archived rule, the ambiguous-change rule and
  `writeViolation()` (line 675). Each refusal ends `(Writing it through the shell is gated the same way.)`.
  `writeViolation` computes `classify()` (line 624) and its `rel` and refuses by kind and actor. Its code branch
  (lines 699-716) holds the ADR author, the readiness gate, the E2E tester and the implementer. `patch` is in none
  of this.
- `plugins/core/skills/review-change/scripts/review-round.mjs`: `stage1Command` (line 91) gives
  `{ reviewer, agentType, prompt }` jobs. `verifyCommand` (line 96) and `outcomesCommand` (line 103) read
  `stage1` through `readStage1()` (line 75), where each value is an object, a text with a fenced `json` block
  (`valueOf`, line 65) or null. A bad value is `failedReview()` (line 72). The prompts come from the rules section of
  `review-round.workflow.js`, which the Workflow path runs too. `reviewerPrompt` (line 261 there) says
  `write no file: a later stage writes your verdict file`. The CompozyOS review loop
  (`.compozy/loops/devkit-review/loop.yaml` lines 135 and 204) collects its own saved stage-1 files and passes them
  inline as `stage1`.
- The six reviewer agents (`plugins/core/agents/{adr,spec,code-quality,test-coverage,security,architecture}-reviewer.md`)
  have the tools `Read, Glob, Grep, Bash, Write`. Each holds the line
  `- **Stage 1 (review):** review as usual but write no file.` Their CompozyOS seats under
  `plugins/compozy/kit/templates/agents/<role>/AGENT.md` are generated from them by
  `plugins/compozy/kit/scripts/gen-agents.mjs`. This repository's `.compozy/agents/` and `.compozy/kit-manifest.json`
  are installed from the seats by `plugins/compozy/kit/scripts/install-kit.mjs`, and `adoption.test.mjs` holds them
  byte for byte.

## Goals / Non-Goals

**Goals:** the three fixes of `proposal.md`, each with the tests of its spec delta, and the AC-8 real run.

**Non-Goals (design level):** no new status word in the suite's summary (D-4). No change to `bashWrites()`'s
output or to any existing guard message (D-7). No change to the rules section of `review-round.workflow.js`, so the
Workflow path and the CompozyOS loop see the same prompts as before (D-9). No edit of
`plugins/openspec/hooks/deliver-check.mjs`.

## Decisions

### D-1 "No test ran" is read from the runner's events, through a second reporter

A judged file (D-3) runs with two reporters. One is the run's own (`--reporter=`, spec by default), written to
stdout as today. The other is `scripts/test-suite-ran.mjs`, written to `<runRoot>/<NN>.ran`. The child's arguments
become `--test --test-reporter=<r> --test-reporter-destination=stdout
--test-reporter=<file URL of scripts/test-suite-ran.mjs> --test-reporter-destination=<runRoot>/<NN>.ran <patterns> <file>`.
The module's URL is `new URL('./test-suite-ran.mjs', import.meta.url)`, so a copy of the script finds the copy next
to it.

`scripts/test-suite-ran.mjs` imports nothing. Its default export is an async generator over the runner's events.
For each `test:pass` or `test:fail` event whose `data.details.type` is `test`, and that is neither `skip` nor
`todo`, it yields one line, `JSON.stringify({ name: data.name, nesting: data.nesting })`.

`scripts/test-suite.mjs` exports `testsRan(text, file)`, the one counter. It counts the JSON lines of `text` that
parse, leaving out a line with `nesting` 0 and `name` equal to `file` (the runner's stand-in for the file, Context).
Empty or unreadable text counts 0. `finish()` reads the `.ran` file with `readFileSync` (a read error is an empty
text) and calls it.

The file sits beside the file's TMPDIR folder, not in it, so the leftover check (ADR 0026 decision 4) is unchanged.
`removeTree(runRoot)` removes it with the run root.

Alternatives rejected:
- Reading `counts()` and subtracting the stand-in: one real test and the stand-in both read `tests 1`.
- Parsing the spec or tap lines for `✔ <file>`: this breaks under `--reporter=dot` or `junit`, which the script
  passes through.
- Counting `test:plan` events: on Node 24 the empty file's plan is present, but a matched file has no plan event at
  nesting 0, so the count is inconsistent.
- The reporter excluding the stand-in itself through an env variable: that splits the rule across two files and
  leaves it untestable in-process.
- A `data:` URL reporter: it saves a file but is unreadable in a diff.

### D-2 The reporter module is a script of the repository, mapped

`scripts/test-suite-ran.mjs` is outside the suite's folders, so `mapProblems` (M5) does not ask for it. But an own
file that no key covers selects the whole suite (S7, `selectTests` line 134). `scripts/test-map.json` therefore gets
the key `"scripts/test-suite-ran.mjs": ["plugins/openspec/hooks/test-suite.test.mjs"]`, in the same commit
(CLAUDE.md working rule). `test-suite.test.mjs`'s `tree()` (line 60) copies the module next to the script copy, as
it copies `scripts/test-suite.mjs` (line 63).

### D-3 Which files are judged

The rule applies only when `options.patterns` is not empty. A judged file is then one of `options.only` (the file
arguments), or one of a `files` selection of `--own-files` (`selection.kind === 'files'`). No other file is judged:

- A filtered run with no file argument and no `--own-files` runs the whole suite. `openspec/config.yaml`'s `Gates:`
  line names exactly this form, so that a split that moves tests keeps them selected. Judging every file there would
  fail every such gate on the files that hold none of the named tests.
- An `--own-files` run that selects the whole suite is judged the same way, for the same reason.
- A `none` selection returns before any file runs (line 531), so it keeps its line and exit 0 (CLAUDE.md, ADR 0036
  decision 4).

`runFile` gets one more parameter, `judged` (a boolean), computed in `main()` from these rules. Only a judged file
gets the second reporter, so every other child runs with exactly the arguments it has today (AC-4).

### D-4 A judged file where no test ran is `FAIL`, with a reason on its summary line

In `finish()`, a judged file with `testsRan(...) === 0` gets the status `FAIL`, whatever its exit code. The result
gains `none: true`. `summary()` adds ` no test ran under <options.patterns joined by a space>` to that file's line,
before any ` left: ...` part. For example:
`FAIL 0.4s plugins/openspec/hooks/guard.test.mjs no test ran under --test-name-pattern=^lpe`. The
`=== <file>: FAIL <s>s` line keeps its format. `main()`'s exit rule (line 587) then exits 1 unchanged.

A file that fails to load also counts 0 and gets the reason too. That is true, and it was `FAIL` already.

Why `FAIL` and not a new status: `plugins/core/agents/pr-verifier.md` line 38 reads a suite's file statuses as
`pass`, `FAIL` or `LEFT`. A fourth word would need that agent, its two generated copies and the panel to learn it.

### D-5 The texts that state the suite's rule

- `openspec/config.yaml`, the `Gates:` line. Its last parenthesis, `(a pattern that matches nothing in a named file
  passes with no test run)`, becomes `(a pattern that matches no test in a named file fails the run and names the
  file; over the whole suite a pattern that matches nothing passes)`. The sentence
  `--test-name-pattern="^<name>"`, which T-30 (`test-suite.test.mjs` line 1521) pins, stays.
- `CONTRIBUTING.md`, the suite paragraph (line 42): after "`--test-name-pattern="^<name>"` to run only the tests
  whose name matches", add one sentence: with file arguments or a selection of `--own-files`, a file where the
  pattern leaves no test to run fails the run, and its summary line says so.

### D-6 The guard reads a `patch` call's files: `patchWrites(cmd, cwd)`

A new export of `guard.mjs`, next to `bashWrites`. It returns one entry per `patch` call,
`{ dir, targets: [absolute paths], unreadable: null | <why> }`.

Finding the calls. For each `{ text, dir }` of `commandSegments(cmd, cwd)` (quotes and here-document bodies already
removed), split `text` on a single `|` into pipeline parts. A part is a call when its first word, after any leading
`NAME=value` words, has the basename `patch` or `gpatch`. Calls through `xargs`, `env`, `sudo` or `command` are not
seen, the same limit `sed -i` has today.

Reading the words of a call:

| Word | Meaning |
|---|---|
| `-pN`, `-p N`, `--strip=N`, `--strip N` | strip N leading components |
| `-i F`, `-iF`, `--input=F`, `--input F` | the diff file |
| `-d D`, `-dD`, `--directory=D`, `--directory D` | the folder the names are read from (against `dir`) |
| `-o F`, `--output=F`, `--output F`, `-r F`, `--reject-file=F`, `--reject-file F` | one more target, `F` |
| `-B`, `-Y`, `-z`, `-V`, `-D`, `-F`, `-g` and their long forms | an option that takes a value (skipped) |
| any other word starting with `-` | a flag (skipped) |
| first other word | the file operand: the one target, and the headers are not read |
| second other word | the diff file |
| `<F` or `< F` in the part (not `<<`, not `<(`) | the diff file |

`unreadable` is set, with its `<why>`, when:
- the part is not the first of its pipeline and no diff file is given: `its diff comes from a pipe`;
- the part holds `<<`: `its diff comes from a here-document`;
- no diff file is given and there is no file operand: `its diff comes from standard input`;
- a word that names a file or a folder holds `$`, a backtick, `''` or `""` (what `sanitize` leaves of a quote) or
  `<(`: `the path <word> holds a variable or a quote`;
- the diff file cannot be read: `<path> cannot be read (<code>)`;
- the diff names no file: `<path> names no file`.

With a file operand, the targets are that operand (and `-o`/`-r`), and the diff is not read.

Reading the diff (with `readFileSync`, the one disk read). The names are taken from:
- a `--- ` line directly followed by a `+++ ` line (unified): both names;
- a `*** ` line directly followed by a `--- ` line (context): both names;
- after a `diff --git` line, its `rename from `, `rename to `, `copy from ` and `copy to ` lines.

A `--- ` or `*** ` line followed by digits is a hunk range, not a header. Pairing keeps a removed line that reads
`-- x` (shown as `--- x`) from being taken as a name. A name ends at its first tab. A name starting with `"` is
unquoted for `\"`, `\\`, `\t` and `\n`; any other escape makes the call unreadable. `/dev/null` is skipped.

Strip: with `-pN`, each name loses N leading `/`-separated components (a name with fewer is judged by its
basename). With no `-p`, each name is judged three times: as written, without its first component, and as its
basename. GNU and BSD `patch` differ on the default, so every reading is judged, and a refusal on any reading
refuses the call. Each candidate resolves against `-d` (resolved against `dir`), else `dir`.

`--dry-run` and `-C`/`--check` are judged like any call: the guard does not special-case a read-only `patch`.

Alternatives rejected:
- Folding `patch` into `bashWrites`: `bashWrites` reads only the command text, and its tests
  (`guard.test.mjs` line 90) pin it as pure. Reading a file inside it would change what a pure helper does.
- Applying the diff with `--dry-run` to list the files: it runs a program from a hook, and it needs the tree in the
  state the diff expects.
- Judging the header names without pairing: over-refuses a doc patch that removes a `-- ` line.

### D-7 `guardBash` judges the calls; one rule set for readable and unreadable targets

Inside `guardBash`, the body of the `bashWrites` loop (lines 1382-1401) becomes a local function `judge(t, prefix)`.
The `bashWrites` loop calls it with `prefix` `''`, so every existing message is unchanged. After that loop, for each
entry of `patchWrites(cmd, cwd)`:

- each target `t` is `judge(t, \`patch writes ${relative(root, t)}: \`)`. A refusal then reads, for example,
  `patch writes src/a.ts: change "feat" has no approved readiness ... (Writing it through the shell is gated the same way.)`
  (AC-5). The prefix uses the target's own root; for a target outside any root it is the absolute path;
- an `unreadable` entry is judged at `root = findRoot(entry.dir) ?? sessionRoot`. When there is no root or the
  root has not opted in, it is allowed. Otherwise it is judged as a write to a product-code file, with
  `UNREADABLE = 'patch: the guard cannot read the files this patch writes'` and the hint
  `Write the diff to a file and pass it with -i, or edit with the Edit tool.`:
  1. the run rule: `mainInRun(input)`, refused with
     `${UNREADABLE} (${why}). ${runCodeReason(run)}. (Writing it through the shell is gated the same way.)`;
  2. `changeAt(root)`: no change allows it; several changes refuse it with
     `${UNREADABLE} (${why}). several active OpenSpec changes (...) ...`, as an edit of product code is refused;
  3. else `violationFor(root, ch, role(input), { kind: 'code' }, 'the files this patch writes')`, refused with
     `${UNREADABLE} (${why}): ${v} ${hint} (Writing it through the shell is gated the same way.)` when it gives a
     reason (AC-6).

`violationFor(root, ch, actor, c, rel)` is `writeViolation`'s body after its `classify` and `rel` lines (675-716).
`writeViolation(root, ch, actor, file)` becomes `violationFor(root, ch, actor, classify(root, ch.name, file),
relative(root, resolve(root, file)))`, so it gives the same answers as today and there is still one rule set. The
pr-verifier and reviewer sentences, the ADR author's and the E2E tester's then name `the files this patch writes`.
Past the approved readiness, the implementer is allowed, as it is for a product file.

### D-8 The texts that state the guard's rule

- `docs/openspec-flow.md` line 917: the list of detected writes gains `patch`. A second sentence says the guard
  reads a patch's files from its diff file, and refuses a patch whose files it cannot read while product code is
  closed. `python -c` and `node -e` stay "not resolved".
- `plugins/openspec/README.md` line 58: the parenthesis `(and shell writes: ...)` gains `patch`.

### D-9 The `agents` path reads stage-1 answers from files

`review-round.mjs` only. The rules section of `review-round.workflow.js` does not change.

- `stage1Command({ args, answerDir })`. When `answerDir` is not `undefined`, it must be a non-empty absolute path
  (`isAbsolute`), else `invalid('answerDir must be an absolute folder')`. Each job then gains
  `answerFile: join(answerDir, \`${reviewer}.json\`)`. Its prompt is `reviewerPrompt(a, entry)` followed by the
  line `ANSWER_LINE(answerFile)`:
  `On this path the round reads your stage-1 object from a file: before you reply, write the same object, as JSON alone, to <answerFile> with the Write tool; it is the one file you write in this stage.`
  Without `answerDir`, the jobs are exactly today's.
- `verifyCommand` and `outcomesCommand` take `stage1Files` as an alternative to `stage1`. When both are given:
  `invalid('give stage1 or stage1Files, not both')`. `stage1Files` must be a plain object whose values are absolute
  paths, else `invalid('stage1Files must map each reviewer to an absolute path')`. `readStage1Files(stage1Files)`
  turns it into a `stage1` object, which goes through `readStage1()` unchanged. For each key, it does
  `readFileSync(path, 'utf8')`, then `JSON.parse` of the whole text, then `lastJsonBlock(text)`. A read error, or a
  text neither reading parses, gives `null`, and `readStage1` makes that `failedReview(reviewer)`. A bench reviewer
  missing from the map is `undefined`, which `valueOf` reads as `null`, the same failure. The same answers therefore
  give the same output by construction (AC-7).
- The answer folder is in the scratch or temp folder, never in the repository (`SKILL.md` line 94). The script does
  not check where it is. In a devkit project the guard refuses a reviewer's write to any repository path but its own
  verdict file (`writeViolation` line 696), so a misplaced answer file is refused at the write.

`plugins/core/skills/review-change/SKILL.md`, the `agents` path (lines 94-100):
- Line 94 adds: the answers of stage 1 are files too. Make one new empty folder per round in the scratch or temp
  folder.
- Step 1 becomes `stage1 --input <json>` with `{ args, answerDir }`. Each job's prompt asks the reviewer to write
  its object to the job's `answerFile`.
- Steps 2 and 3 pass `stage1Files: { <reviewer>: <its answerFile> }` instead of `stage1`. The session never retypes
  an answer.
- Line 100: the re-run of a reviewer in `failed` sends the same job again, and its `answerFile` is overwritten.

Two more texts state that stage 1 writes no file, and both repeat the fact this change corrects
(`openspec/config.yaml`: a task that corrects a stated fact names every file that repeats it):
- `plugins/core/skills/review-change/SKILL.md` line 67 (stage 1, **review**): `It writes no file.` becomes
  ``It writes no file except its stage-1 answer file on the `agents` path.``
- `docs/openspec-flow.md` line 445 (stage 1, **review**, in "The review round"): the same words get the same
  replacement. The rest of the line is unchanged.

`grep -rn "It writes no file\|returns its findings" scripts plugins --include='*.mjs' --include='*.js' --include='*.py'`
prints nothing, so no test pins either sentence (a wider `grep -rn "writes no file"` over the same files finds only
`changes-under-way.test.mjs` line 120, a test name about another script). The text tests that read these two
documents (`review-round.test.mjs` lines 1040-1135 and 1304-1316) pin other substrings, none in either line.

The texts that `review-round.test.mjs` line 1040 pins stay: `` `agents` path ``,
`subagent_type: devkit-core:<reviewer>`, `one message per stage`, `check-file` and each `review-round.mjs <sub>`.

The six reviewer agents. The words `review as usual but write no file.` become
`review as usual and write no file but the stage-1 answer file the caller names, if it names one: your stage-1 object as JSON alone.`
The rest of the line is unchanged. Then `node plugins/compozy/kit/scripts/gen-agents.mjs` writes the six seats, and
`node plugins/compozy/kit/scripts/install-kit.mjs .` updates `.compozy/agents/<role>/AGENT.md` and
`.compozy/kit-manifest.json`, the same way `coordinator-loop-fixes` task 3.3 did. The prompt line `write no file`,
which `review-round.test.mjs` lines 199, 553, 867 and 872 pin, is the rules' and stays.

Alternatives rejected:
- Editing `reviewerPrompt` in the rules: that changes the Workflow path's prompts, which `requirements.md` keeps
  unchanged.
- One `stage1Dir` input in place of a map: a map lets a re-run point one reviewer at a new file, and keeps the
  bench, not the folder listing, the source of truth.
- Leaving the agents' "write no file" line as it is: then each agent's own instructions contradict its prompt, and
  the AC-8 run would test an agent that may refuse.

### D-10 The tests

Every new test name starts `loop-place-and-evidence-followups AC-<n>`, and each has an invariant comment (layer,
suite), as the files do today.

| Test | File | Pins |
|---|---|---|
| AC-1 a pattern that matches no test of a named file fails it, naming the file; a matching pattern passes | `plugins/openspec/hooks/test-suite.test.mjs` | D-3, D-4 |
| AC-2 one empty file among two named files fails the run and only its line says no test ran | same | D-4 |
| AC-3 a skip pattern that skips every test of a named file fails it the same way | same | D-4 |
| AC-1 a named file whose only matching tests are skip or todo fails | same | D-1 |
| AC-1 `--reporter=tap` with a judged file still writes the tap lines to stdout | same | D-1 |
| AC-1 under `--own-files`, a selected file where the pattern runs no test fails the run | same | D-3 |
| AC-4 an unfiltered run over a file with no test passes, with no `.ran` reporter in its child's arguments | same | D-3 |
| AC-4 `--own-files` with a pattern and a `none` selection exits 0 with its `selected no test file` line | same | D-3 |
| AC-1 `testsRan` leaves out the file's stand-in and skip/todo lines, counts nested tests, and reads an empty or broken text as 0 | same | D-1 |
| AC-5 `patchWrites` reads `-p1 < x.diff`, `-p1 -i x.diff`, `--input=`/`--strip=`, `-d`, a file operand, a second operand, no `-p` (three readings), `/dev/null`, the pairing rule, a context diff, git rename lines and a quoted name | `plugins/openspec/hooks/guard.test.mjs` | D-6 |
| AC-6 `patchWrites` marks a pipe, a here-document, bare standard input, a variable or quoted path, a missing file and a diff that names no file | same | D-6 |
| AC-5 the hook refuses `patch -p1 < x.diff` and `patch -p1 -i x.diff` on a diff that changes `src/a.ts` before readiness, the reason starting `patch writes src/a.ts:`, and allows them on a diff of the change folder only | same | D-7 |
| AC-5 the implementer past the approved readiness may patch `src/a.ts` | same | D-7 |
| AC-6 the hook refuses `git diff main \| patch -p1`, `patch -p1 -i "$DIFF"` and `patch -p1 < missing.diff` before readiness, saying it cannot read the files; it allows them for the implementer past the approved readiness, and with no active change | same | D-7 |
| AC-6 with several active changes, an unreadable patch is refused with the several-changes reason | same | D-7 |
| AC-7 `stage1` with an absolute `answerDir` gives each job its `answerFile` and the answer line; without it the jobs equal today's; a relative or empty `answerDir` exits 3 | `plugins/core/skills/review-change/scripts/review-round.test.mjs` | D-9 |
| AC-7 `verify` and `outcomes` with `stage1Files` give the same output as with the same answers inline (an object file and a fenced text file) | same | D-9 |
| AC-7 a missing file, an unparseable file and a reviewer missing from the map are `review stage failed: <reviewer> review`; both inputs, or a relative path, exit 3 | same | D-9 |
| AC-7 the Workflow script's stage-1 prompts name no answer file | same | D-9 |
| AC-7 `SKILL.md` names `answerDir`, `answerFile` and `stage1Files`; each of the six reviewer agents names the stage-1 answer file | same | D-9 |

Existing tests this change touches (found with `grep -n "pattern" plugins/openspec/hooks/test-suite.test.mjs` and
`grep -rn "write no file" plugins --include=*.mjs --include=*.js`):

| Test | File | Why | What changes |
|---|---|---|---|
| `selective-tests-by-map-2 AC-1 T-26 under --own-files, the reporter and a name pattern reach the selected children` (line 1420) | `test-suite.test.mjs` | Its `skipped` run (`--own-files --test-name-pattern=beta`, where `E_A` holds no `beta` test) asserts exit 0. That is the replaced rule. | That run expects exit 1 and `E_A`'s line ending `no test ran under --test-name-pattern=beta`. The rest of the test stays. |
| `suite-speed AC-1 file arguments, the reporter and name patterns reach the children; a pattern that matches nothing is not an error` (line 239) | `test-suite.test.mjs` | Its pattern runs have no file argument. | Unchanged. It now also pins D-3's whole-suite form (spec: "A filtered run over the whole suite"). |
| `selective-tests-by-map-2 AC-5 T-30 the config names the selective command ...` (line 1513) | `test-suite.test.mjs` | It reads the `Gates:` line D-5 edits. | Unchanged. The pinned substrings stay. |
| `tree()` helper (line 60) | `test-suite.test.mjs` | The script copy needs its reporter (D-2). | It copies `scripts/test-suite-ran.mjs` too. |
| `bashWrites finds redirections, tee, sed -i, cp/mv` (line 90) | `guard.test.mjs` | `bashWrites` is unchanged. | Unchanged. |
| the `write no file` assertions (lines 189-199, 553, 867-872) | `review-round.test.mjs` | The rules' prompt keeps the words. | Unchanged. |
| the text tests on `SKILL.md` and `docs/openspec-flow.md` (`review-round.test.mjs` lines 1040-1135, 1304-1316) | `review-round.test.mjs` | D-9 edits `SKILL.md` line 67 and `docs/openspec-flow.md` line 445; no test pins either sentence (the `grep` in D-9). | Unchanged. They pass after task 3.2. |
| `AC-9 repo-adopts: the <role> agent is the shipped template, byte for byte` | `plugins/compozy/kit/scripts/adoption.test.mjs` | The six seats and copies change. | Unchanged. It passes after the regeneration and install (task 3.3). |

### D-11 The AC-8 real run (a `Conductor:` task, before the first review round)

The proof covers the conductor's part (passing paths only), each reviewer's part (writing its file), and the failure
path the plan states.

1. Probe the login of `claude -p` once with a short run. Make a scratch clone of this worktree at its head, outside
   the repository: `git clone --no-hardlinks <worktree> <scratch>/lpe-clone`, then check out the head's sha in it.
2. In the clone, start one `claude -p` session with `--plugin-dir <scratch>/lpe-clone/plugins/core` (the edited
   reviewer agents and skill), and keep its stream. The session's `init` event names the plugin source (memory
   "verify a plugin update by a session"). The session runs the `agents` path of review-change on the clone's copy
   of this change. The bench is `code-quality-reviewer` and `test-coverage-reviewer`, and `answerDir` is
   `<scratch>/lpe-answers/r1`. If the host refuses a second `devkit-core`, the run uses the installed agents. The
   record then says so, and AC-8 is not met until a run with the edited agents passes.
3. Saved under `openspec/changes/loop-place-and-evidence-followups/proof/agents-path/`:
   - the `stage1` input and output (each job's `answerFile`);
   - `ls -l` of the answer folder after stage 1 (two files);
   - the `verify` and `outcomes` inputs, which hold `stage1Files` and no `stage1` key
     (`grep -c '"stage1"'` prints 0);
   - their outputs, and the clone's `reviews/<reviewer>.md` with each `check-file` result.
4. The failure path. The script sees the failure (`verify`'s `failed`); no hook does. The files the agent leaves
   are none, or a broken `<reviewer>.json`. Run `verify` again with one answer file removed, then with that file
   holding `not json`. Each output lists that reviewer in `failed` as `review stage failed: <reviewer> review`. Then
   send that reviewer's job once more and run `verify` again. `failed` is empty, and its jobs equal the first
   run's.
5. The clone is removed after the record is saved. Nothing of the run lands in this change's `reviews/` or
   `review.md`.

`pr-verifier` records the run in `evidence.md` from these files, before the first review round (CLAUDE.md).

### D-12 The siblings and the base

Before phase 1, `git fetch origin` and `git log --oneline HEAD..origin/main`. If `fast-suite` or
`forced-merge-release-edit` has merged, merge `origin/main`. Then re-read `runFile`, `finish`, `summary`, `main`
and `parseArgs` of `scripts/test-suite.mjs`, and `tree()`, T-26 and the pattern tests of `test-suite.test.mjs`,
against D-1 to D-4 and D-10. When a merge moved or renamed what the plan names, the same commit edits
`proposal.md`, `design.md` and `tasks.md` (CLAUDE.md), and the revised plan goes back to its gates (ADR 0032).
When `fast-suite` replaced the per-file child process, this plan stops and goes back to the planner, because D-1
needs a `node --test` child per judged file. This change edits nothing in `deliver-check.mjs`, so
`forced-merge-release-edit` can only reach it through `test-suite.mjs`'s import of `deliver-check.mjs`
(`selectOwn`, line 485). A last merge of the base comes before the evidence and the review (task 4.1).

## Implementation plan

Dependency order: the suite first (its gate runs the other phases' tests), then the guard, then the review round
and its generated copies, then the proofs.

Per surface:
- Repository scripts: `scripts/test-suite.mjs` (`runFile`'s `judged` parameter and arguments, `finish`'s count and
  status, `summary`'s reason, `main`'s `judged` choice, the exported `testsRan`), the new `scripts/test-suite-ran.mjs`,
  and the `scripts/test-map.json` key.
- devkit-openspec: `plugins/openspec/hooks/guard.mjs` (`patchWrites`, `violationFor`, the `judge` function and
  the patch loop in `guardBash`) and `plugins/openspec/README.md`.
- devkit-core: `plugins/core/skills/review-change/scripts/review-round.mjs`,
  `plugins/core/skills/review-change/SKILL.md` and the six reviewer agents.
- devkit-compozy and `.compozy/`: generated, not edited by hand.
- Docs: `openspec/config.yaml`, `CONTRIBUTING.md`, `docs/openspec-flow.md`.

File structure:
- Create: `scripts/test-suite-ran.mjs`.
- Modify: `scripts/test-suite.mjs`, `scripts/test-map.json`, `plugins/openspec/hooks/test-suite.test.mjs`,
  `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/guard.test.mjs`,
  `plugins/core/skills/review-change/scripts/review-round.mjs`,
  `plugins/core/skills/review-change/scripts/review-round.test.mjs`,
  `plugins/core/skills/review-change/SKILL.md`, `plugins/core/agents/{adr,spec,code-quality,test-coverage,security,architecture}-reviewer.md`,
  `plugins/compozy/kit/templates/agents/<the six>/AGENT.md`, `.compozy/agents/<the six>/AGENT.md`,
  `.compozy/kit-manifest.json`, `openspec/config.yaml`, `CONTRIBUTING.md`, `docs/openspec-flow.md`,
  `plugins/openspec/README.md`.
- Delete: none.

Estimate: optimistic 9 h, likely 14 h, pessimistic 22 h (the pessimistic case: a sibling's merge reshapes
`runFile`, or the AC-8 run needs a second attempt).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Base check and merge (D-12) | 1 | Integration | MEDIUM |
| Second reporter, `testsRan`, judged files, summary reason (D-1 to D-4) | 2.5 | Core | MEDIUM |
| Suite tests and T-26 (D-10) | 2 | Testing | LOW |
| Suite texts (D-5) | 0.5 | Documentation | LOW |
| `patchWrites` (D-6) | 2.5 | Core | MEDIUM |
| `guardBash` loop and `violationFor` (D-7) | 1 | Core | MEDIUM |
| Guard tests (D-10) | 2 | Testing | LOW |
| Guard texts (D-8) | 0.5 | Documentation | LOW |
| `review-round.mjs` answer files (D-9) | 1 | Core | LOW |
| Review-round tests (D-10) | 1 | Testing | LOW |
| `SKILL.md`, six agents, regeneration and install (D-9) | 1 | Documentation | LOW |
| AC-8 real run (D-11) | 2 | Integration | MEDIUM |
| Last base merge, gates at the head | 1 | Integration | MEDIUM |

## Risks / Trade-offs

- [A Node release changes the stand-in event: its `name`, its `nesting`, or no stand-in at all] Probability LOW,
  impact MEDIUM. Mitigation: the `testsRan` unit test holds the event shape seen on Node 22 and 24. The AC-1 script
  tests run the real runner on CI's Node 22, so a change shows as a red test, not as a silent pass. With no stand-in
  the count is still 0 for an empty file.
- [`fast-suite` replaces or reshapes `runFile`] Probability MEDIUM, impact HIGH. Mitigation: task 1.1 (D-12)
  checks before any code, and a reshaped child run sends the plan back to the planner.
- [`patch`'s default strip differs between GNU and BSD] Probability HIGH, impact LOW. Mitigation: with no `-p` every
  reading is judged (D-6). The cost is a rare refusal of a patch whose basename reading lands on product code.
- [A legitimate `patch` in the change folder from a here-document or a pipe is refused while product code is
  closed] Probability MEDIUM, impact LOW. Mitigation: the reason names the way out (a diff file with `-i`, or the
  Edit tool). This is the conservative reading the grill chose (question 2).
- [A diff written earlier in the same command (`git diff > x.diff && patch -p1 < x.diff`) is unreadable at hook
  time] Probability MEDIUM, impact LOW. Mitigation: it is refused as unreadable only while product code is closed,
  with the same hint. A guard test holds this case.
- [A subagent cannot write the scratch folder] Probability LOW, impact MEDIUM. Mitigation: the AC-8 run proves it.
  `SKILL.md` lets the folder be the temp folder (`mktemp -d`) as well as the scratch one.
- [The `claude -p --plugin-dir` run loads the installed `devkit-core`, not the clone's] Probability MEDIUM, impact
  MEDIUM. Mitigation: D-11 step 2 reads the `init` event, and AC-8 is not met on the installed agents.
- [`review-writer-text` edits `review-round.mjs` in parallel] Probability MEDIUM, impact LOW. Mitigation: this change
  touches only the input reading of `stage1`, `verify` and `outcomes`. The order is asked of the coordinator
  (`proposal.md`, Dependencies).

Rollback: revert the change's commits. No data or state outside the repository is written. A reviewer's answer
files live in a scratch folder per round.

## Assumptions

- The runner's events are as probed on Node 22.19.0 and 24.22.2 (Context). This breaks if CI moves to a Node whose
  runner names the stand-in differently. Source: the probe; `.github/workflows/ci.yml` line 13.
- `node --test` takes two `--test-reporter` flags with a `--test-reporter-destination` each. This was probed on
  Node 22.19.0. Source: the probe.
- The reviewer agents have the Write tool. Source: each agent's `tools:` line.
- A reviewer's write outside any repository is not gated (`classify` gives `outside`, line 627; `guardEdit`
  returns when no root is found, line 1343).
- The CompozyOS review loop passes `stage1` inline. Source: `.compozy/loops/devkit-review/loop.yaml` lines 135
  and 204.

## Dependencies

- `fast-suite` and `forced-merge-release-edit` merged first, or found not merged at task 1.1
  (`requirements.md`, "Decided by the coordinator" 1).
- ADR 0026 (the one command), ADR 0036 (the selective mode), ADR 0011 decision 2 and ADR 0016 decision 2 (shell
  writes gated as edits), ADR 0008 decisions 4 and 5 (the round's files and two paths), all accepted (`decisions.md`).

## Open Questions

None.
