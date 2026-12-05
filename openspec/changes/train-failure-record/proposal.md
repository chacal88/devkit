<!-- devkit-stage proposal result=passed attempt=6 commit=00a80403d978007ccc795146e1d4485bf6c252e4 -->
# Proposal

Change: `train-failure-record` · Date: 2026-12-04, revised 2026-12-05 · Owner: Kaue (chacal88) · PRD /
tech spec: n/a (sources: `requirements.md`, `decisions.md`, `release.md`). Base: the branch was cut from
`ab50de69`, merged `origin/main` at `02f69625` (no code) and merges `origin/main` at `d2ca7f80`, which
holds trains 41, 42 and 44; the merge keeps both sides of `scripts/test-map.json` and of the pins in
`test-suite.test.mjs` (the union). The record is `docs/adr/train-failure-record.md`, cited
`ADR [train-failure-record]`, the adr-author's draft that `decisions.md` lists; the delivery numbers it
at the merge (`release.md`, ADR 0034), and `openspec/config.yaml`'s `ADRs:` list stays as the base holds
it.

**Order with the siblings and the base.** The three siblings are on `main` at `d2ca7f80`:
`train-ci-citation-allowlist` (train 41), `train-draft-boarding` (train 42) and `train-head-gate`
(train 44). This change lands after them, the last of the four, and owes the tests that join its rules
to theirs. Phases 1 and 2 (the runner's report and the departure's helpers) are done; phases 3 and 4
are released and start from the merge of `d2ca7f80`. They build on the landed shapes
(`proof/sibling-shape.md`): `departTrain` with its `held` and `kept` split, `left` starting with the
held entries and the closure `emptied()` reached both when every boarded pull request is held and when
the run list empties; `trainOwnAccepts` with six items, each with the words `says` that `trainCheck`'s
refusal is built from, to which this change adds one item right after `record`; and the simulated train
head, which asks this change, as a branch that adds a decision record, for a `train head` row in its
evidence. The `reviews-check` delta adds a requirement of its own and does not modify "The train's own
commits change only releases, the roadmap and its record". It does modify "The train's citation
rewrites are judged line by line", which the first sibling's archive put in `openspec/specs/` on
`main`: its last scenario states the refusal in full, and the new item adds `its folder
openspec/trains/<n>/` to it, so the delta copies that requirement whole as it stands at `d2ca7f80`
with that one line changed. `design.md` ("The siblings, as landed") lists the functions per phase.

## Why

Train 32 went red on one test of `git-seam.test.mjs`, and its record kept only the last 80 lines of the
suite's output: the failing file's name and a count. The failing test's name, its error and the file's
TAP were found only by rebuilding the train's head by hand. The suite runs each file in its own process
in parallel (ADR 0026) and prints its summary last, so a longer tail would not fix it, and the train's
command is the project's, so the departure cannot parse one runner's output (ADR [train-failure-record],
Context).

## What Changes

- **A report folder for every suite run of a departure.** The departure creates an empty folder per run
  and passes it in `DEVKIT_TRAIN_REPORT_DIR` to the train's command; a suite may write a versioned
  report there (failing tests with file, name and error, and the TAP of each failing file). A run that
  writes none keeps today's record; the report never changes the run's result.
- **devkit's runner writes that report when asked.** `scripts/test-suite.mjs` writes it only when the
  variable is set, through two more reporters per file, and removes the variable from every test file's
  environment.
- **The record names the failing tests; the TAP lives beside it.** A change taken off red gets, under
  its `## Failure of` section, each failing test of the smallest red prefix's run, and each failing
  file's TAP is committed in `openspec/trains/<n>/` with the record. A red `depart --update` does the
  same in its commit and keeps the details the record already held.
- **The ends that commit nothing keep the same details outside the checkout.** An emptied train keeps
  its TAP files in `<git common dir>/devkit-trains/<n>/` beside its record; a `base-red` end writes a
  record there too, listing no left entry (not even a held one) and only the base run's failure, and
  names it in its output and its reply. Each such end removes a folder of its number first and makes
  one only for a TAP file it keeps, so a train emptied by held entries alone leaves none; a departure
  that boards nothing (drafts only) ends `nothing` and touches no file there.
- **Held entries stay as they are.** A pull request the owner held, and one that left for a conflict,
  have no run: they get no failing tests and no TAP file at any end, and a rewrite by `depart --update`
  keeps their rows and every failure section the record held.
- **Bounded size, with what was left out said**: 20 lines of error per test, 50 failing tests named,
  256 KB per TAP file (the end kept), 20 TAP files, 40,000 characters of failing-test text per
  record (which keeps that text, the bulk of a red record, within the 65,536 characters of a pull
  request body; the output tails and the TAP lists are not counted in it), and 4,000 characters per
  owner for each list of TAP files not kept or reports not read. A kept TAP file's name takes at most 200 bytes and is unique (cut
  and ended with 8 hex digits of its path's SHA-256 when needed), and a TAP file that cannot be copied
  is named as not kept without stopping the departure or the update (phase 6, after review round 1).
- **`devkit-reviews` accepts the train's own folder.** On a train's pull request `deliver-check --ci`
  accepts train commits that add or edit files under `openspec/trains/<n>/` of the train's own number,
  names that folder right after the record in its refusal, and still refuses another train's folder, a
  folder whose name only starts with the number and a sibling of the record such as
  `openspec/trains/<n>.md.bak`. A later join's rewrite of a placeholder ADR citation in an earlier
  train's TAP file is accepted by the landed citation rules (`design.md` D-15).
- `docs/openspec-flow.md` (the delivery train and CI sections), `CONTRIBUTING.md` (the suite's
  environment) and the reply `train-base-red` in both languages say so.

Non-goals (`requirements.md`, Out of scope): failures of `python3 scripts/check.py` or of any part of
the command that writes no report, beyond the tail; the draft boarding, the CI citation allowlist, the
head gate and the other roadmap lines; any change to the bisection, the boarding rules or the suite's
selection; the brief `rejoin-train` hands the implementer (it keeps the record's `failure` block, the
tail, and the implementer reads the record for the rest).

## Acceptance criteria

- AC-1: when a departure takes a change off the train because the suite is red, `openspec/trains/<n>.md` names, for that change, the file, the name and the error of each failing test of the smallest red prefix's run.
- AC-2: the same departure keeps the TAP of each failing test file under `openspec/trains/<n>/`, committed on the train branch with the record, and the record names each kept file.
- AC-3: an emptied train keeps the same names, errors and TAP files beside its record under the git common dir, creating no commit and leaving the root checkout's status unchanged.
- AC-4: a `base-red` departure writes a record outside the checkout, as the emptied train does, with the same names, errors and TAP files, and its reply names where it is; no train departs and no change is taken off.
- AC-5: a red `depart --update` rewrites and commits the train record with the same names and errors, and commits the TAP files beside it.
- AC-6: `devkit-reviews` (`deliver-check --ci`) on a train accepts commits that add or edit files under `openspec/trains/<n>/` of its own number, and still refuses any path under another train's folder.
- AC-7: past each limit of the assumptions, the record says what was left out (the count of further tests, the names of further files, the cut line of a TAP file).
- AC-8: a suite command that writes no report leaves the record as today (the output tail) and the departure's result unchanged.
- AC-9: `scripts/test-suite.mjs` writes the report only when `DEVKIT_TRAIN_REPORT_DIR` is set, and the test files it runs do not inherit that variable.
- AC-10: a test shows a red departure whose record names the failing tests and keeps their files' TAP.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: added requirements: the departure hands each suite run a report folder; a change
  taken off red names its failing tests and keeps their files' TAP beside the record (a held entry
  beside it gets none); the kept details are bounded and say what they left out; an emptied train keeps
  its TAP files beside its record (none when held entries alone emptied it); a red base writes a record
  outside the checkout, listing no left entry; a red update records its failing tests, and any update
  keeps the held rows and the failure details the record held.
- `reviews-check`: added requirement: the train's own record includes its folder of the same number,
  which the refusal names, and nothing beside it; modified requirement "The train's citation rewrites
  are judged line by line": its refusal scenario names the folder after the record (the requirement
  copied whole, that line alone changed).
- `test-suite`: added requirement: the runner writes a failure report only when asked, and no test
  file sees the variable.

## Impact

- `plugins/openspec/hooks/train-loop.mjs` (devkit-openspec): the suite run, the record writer, the
  bisection's kept run, the departure, the update.
- `plugins/openspec/hooks/change-loop.mjs` (devkit-openspec): the text of `train-base-red`, both
  languages.
- `plugins/openspec/hooks/deliver-check.mjs` (devkit-openspec): one item of `trainOwnAccepts`,
  `record-folder`, whose words the refusal of `trainCheck` names after the record; no code of
  `trainCheck` changes (phase 4).
- `scripts/test-suite.mjs` and a new `scripts/test-suite-failed.mjs` (repository, in no pack); the map
  `scripts/test-map.json`.
- Tests: `test-suite.test.mjs` (phase 1), `delivery-train-depart.test.mjs`,
  `delivery-train-after.test.mjs` (with the two landed tests that pin `trainOwnAccepts`' list and the
  refusal line) and `delivery-train-archives.test.mjs` under `plugins/openspec/hooks/`, and the fixtures
  module `delivery-train-fixtures.mjs`; no new test file.
- Docs: `docs/openspec-flow.md`, `CONTRIBUTING.md`.
- Repository contents: a train with a red leaver carries `.tap` files under `openspec/trains/<n>/` to
  the base branch (ADR [train-failure-record], Consequences).

Dependencies: `git-seam-tests` (archived 2026-11-29, ADR 0041) for the seam and the real-git switch the
train's command sets; the siblings `train-ci-citation-allowlist`, `train-draft-boarding` and
`train-head-gate`, all landed on `main` at `d2ca7f80`. Decisions cited: ADR 0022 decisions 5 and 7, ADR
0026 decision 1, ADR 0034, ADR 0036, ADR 0037 decision 5, ADR 0040, ADR 0041 decision 4, ADR 0045
decisions 4 and 6 (the held rows and the emptied-by-held end), ADR 0046 (the simulated train head),
ADR [train-failure-record] (its
decision 5 bounds the record's failing-test text at 40,000 characters so the record, which is the train
pull request's body, stays under GitHub's limit; `design.md` D-9). Open decisions inherited: none.

Exit criteria: every phase gate green (`node scripts/test-suite.mjs --own-files --direct` and
`python3 scripts/check.py`; the last, `node scripts/test-suite.mjs --own-files` and
`python3 scripts/check.py`), `openspec validate train-failure-record --type change --strict`,
`claude plugin validate .`, the two whole-suite runs `CONTRIBUTING.md` asks of a change to
`scripts/test-suite.mjs` and to a fixtures module, the real runs of the departure, of `devkit-reviews`
and of the runner covering every case the plan declares, one mutation row per test of `design.md` D-14's table, new
or changed (80), in `proof/mutations.md`, and a `pass` `train head` row in `evidence.md` (`train-head.mjs`, ADR 0046), all
before the first review round.
