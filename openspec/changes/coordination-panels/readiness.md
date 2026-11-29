<!-- devkit-stage readiness result=failed attempt=1 commit=e8caf4fadeb43f6d42b0bcb914bd96aa00307da9 -->
# Readiness review: coordination-panels

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

Four narrow Mandatory findings (section 9). All four can be fixed in the plan files without changing the scope. The caller's message suggested no verdict, and none was taken from it. The facts it gave (HEAD, the merge of `1ec70d1e`, the widened ADR decision 3) were checked against the tree.

Checks run at `e8caf4fa` on the branch (origin/main `1ec70d1e` merged, `git merge-base --is-ancestor 1ec70d1e HEAD` exits 0):
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid, 0 errors.
- `python3 scripts/check.py`: all checks passed.
- `node scripts/test-suite.mjs --own-files --direct` (TMPDIR=/var/tmp/devkit-suite): `selected no test file: 18 own files, none maps to a test`.
- The bundled binary (`2.1.331`): `plugin test --help` prints `Run a mod's tests`. `plugin test plugins/panel` gives 170 pass, 0 fail, 2 files.
- `node plugins/openspec/hooks/roadmap-loop.mjs status --lang en` on the merged tree took 12.95 s (default board only).
- `flow-check.mjs coordination-panels --json` and `change-loop.mjs state --change coordination-panels` print the keys design.md Context names: 17 stages against 15 `stages`, with `role`, `skills`, `attempt`, `file` and `result` present.

## 2. Scope validation
Classification: correct

The five screens, the JSON board with one placing function, the undrawn old pane and the removed panel scenarios match requirements.md and the approved mock. The non-goals (proposal.md:39-43) are tight. Nothing in support docs adds scope.

## 3. Proposal review
- proposal.md:134-137 still says that ADR [coordination-panels] decision 3 "does not list" the reads of the proposal summary and `openspec/config.yaml`, and calls that reading provisional. After the widening, the ADR lists both (docs/adr/coordination-panels.md:55-62), and design.md:460-466 calls them settled. The proposal contradicts the record and the design, and the review reads the proposal as claims (CLAUDE.md). This is Mandatory 3.
- Everything else: no findings. Problem, ACs, capabilities (one new, two modified) and impact are explicit.

## 4. Design review
Verified against live code (all anchors read at the merged HEAD; the merge touched no code):
- `roadmap-loop.mjs`: `boardOf` :597, `boardRows` :613 (blocks :643-655, waiting row :650, unresolved :651), `stateRow` :702 (held to `queue` :707), `classifyLines` :188, `entriesOf` :224, `collectRoadmap` :809 (phaseTotals :891-900), `roadmapRows` :1675, `statusJson` :1638, `statusCmd` :1687. All hold.
- `HELD_TEXT` (`change-loop.mjs:930`) has exactly `held-place`, `held-load` and `held-after`, as D-2's table assumes. `archivedOnDefault` is `new Set(archivedDates(...).keys())` (`change-loop.mjs:2025`), so D-1's "its keys are the `archived` set it reads today" holds.
- `listRoadmaps` (`guard.mjs:1697`), `roundLabelOf` (:1667), `parseRoadmap` (:1754) and `runFilePath` (`run-file.mjs:23`) hold. With no `openspec/roadmap.md`, `roadmapsFrom` leaves the default out, which fits the spec's "Only named roadmaps" scenario.
- Panel: `locateChecker` `project.ts:84`; `MOCK`/`paneColor` `pane.tsx:70-92`; bar `pane.tsx:1211-1213`; `runProcess` with `env`/`timeoutMs` `register.tsx:66`; `$.ui.open({ focus, closeOnEscape })` `register.tsx:488`; `$.ui.panes()`, `e.agentId`, `e.props.hasSurvey` used today. `summaryOf` and `clip` are in `detail.ts`. `isRateLimited`, `checkerError` and `CheckerRun` are in `report.ts`. All hold.
- Map and suite: `scripts/test-map.json:1442-1447` (`plugins/panel/`, 4 tests) and `:1614-1620` (5 direct tests) hold; `TEST_FILE` `scripts/test-suite.mjs:37` holds. `check_panel_parity` `scripts/check.py:211` holds. `guard.test.mjs:2276` anchors `\)$` and the `ADRs:` line of `openspec/config.yaml:37` ends with the multi-roadmaps entry, so task 5.3's anchor change is needed and planned.

Failed against the merged tree:
- **The first board is no longer where the work is.** Mandatory 1. On the merged tree `openspec/roadmap.md` has 1 open line out of 74 (`jira-entry-live`). The other 12 open lines are in five named roadmaps (`compozy` 1, `coordinator` 3, `panels` 2, `suite` 4, `train` 2). `status` prints `coordination-panels`, `helper-conductor` and `compozy-driver-gaps` under the default board's "Outside the roadmap". Several elements read "the first board" or "the default board" only:
  - the Now box text's in-progress count (design.md:237, D-7 #7);
  - the band's roadmap line (design.md:335, D-11 #2);
  - the change panel's "› Roadmap" count (design.md:279, D-8 #15; spec `devkit-panel`, "The change panel shows the change and its stages", "› Roadmap with the default board's count").

  On this repository's real run (AC-17) the band would read `◐ roadmap · 0 em andamento · … · 69 de 74 arquivadas` while 12 lines are open. The change panel of `coordination-panels` would count a roadmap the change is not on. `actingCount` already spans every board (D-13), so the Now box would count changes its own text says are not in progress. mockup.md:160-163 foresaw this split ("once it merges the default roadmap keeps only done rounds"), but the design never decides it, and design.md:8-10 says the merge touches "no file this design names".
- Timing: design.md:484 and :544 measure `collectRoadmap` once (12.7 s, now 12.95 s on the merged tree). They do not say what happens if the six-roadmap `status --board` measured in task 1.4 is above the 120 s limit. A "follow-up" leaves AC-17 unprovable. This is a non-blocking finding (section 10).
- Record: ADR decision 3 (docs/adr/coordination-panels.md:57-60) covers `openspec/config.yaml` only "for its 'This project' lines" (the help panel). Decision 4 then says "No other source". D-8 #6 (design.md:269) also reads the config for the change panel's "driver and ship mode" header, and design.md:462-464 says so. That read has no line in the record. This is part of Mandatory 3.

## 5. Specs review
- The deltas are normative, every requirement has scenarios, the REMOVED/ADDED pair of `change-coordination` keeps the three non-panel scenarios word for word, and the base header "The conduct command is no longer shipped" (`openspec/specs/change-coordination/spec.md:503`) matches. No test pins the removed scenarios' names (git grep: none).
- `devkit-panel` spec, "The change panel shows the change and its stages" (lines 93-97) and "The band shows one line" (lines 144-147) inherit Mandatory 1: they name the default board, or "the roadmap", with no rule for several boards.
- Outside Mandatory 1: no findings.

## 6. Tasks review
- Every AC has a task (tasks.md:22-40). Every phase ends with a gate task that names the commands config.yaml asks for. `release.md` reads (two `minor` packs, a title and a body). No task bumps a version or numbers the record, and decisions.md lists the record unnumbered.
- **Test table.** Mandatory 2. Design.md:414-420, the table tasks.md:13-15 makes binding ("An existing test changes only where design.md's table … says changed or retired"), misnames the old `panel.test.tsx` groups and leaves one out:
  - it names "AC-9 `child-sessions`" (the real group is `AC-5 child-sessions-with-icons`; AC-9 is another group);
  - it names "AC-10 buttons" (no AC-10 test exists; the fill tests are `AC-8 buttons-visibly-fill`, 8 tests, `panel.test.tsx:1323-1409`);
  - it has no row for `AC-9 band-shows-conducted-change` (3 tests, `panel.test.tsx:1805`, `:1830`, `:1881`). Those tests pin the band's conducted-change line and its toggle to `Fechar painel`. The new spec replaces that toggle ("the pane is open after each press"), a behaviour change of a pinned test.

  The implementer of task 1.5 must name each retired group in the commit message, and the band group has no fate to name.
- The task numbering 1.7 → 1.9 is deliberate (the gate is `.9`). No findings.

## 7. Omission detection
- Validation and error handling: D-4 defines a failed run, version above 1, the usage error and the rate limit. Covered.
- Parsers: Mandatory 4. config.yaml `Parsers` asks the plan to decide what unterminated input does. Three new parsers miss that:
  - `readPhases` (design.md:153): D-15 (design.md:399-400) covers the real fixture, a file with no `Gate:` and a task before any heading, but not an empty file, a fenced block holding checkbox lines, or an unclosed fence;
  - `readProject` (design.md:159, :322-328): only "per key present and absent", nothing on an empty or malformed config;
  - `summaryOf` moves unchanged, so it is out of this finding.
- Idempotency, permissions, rollback, migration: covered (D-12 one read at a time; read-only spec; Migration Plan).
- Observability: the footer and error lines. Covered.
- Not stated: unfinished changes on no roadmap (`git-seam-tests`, `release-merge-live-check`, `roadmap-live-checks` on the merged tree) appear on no board, since D-2 gives them no group. This is a Low finding (section 10).

## 8. Execution risks (top 5 failures)
1. Cause: band, Now box and "› Roadmap" count only the default board / Impact: the owner reads "0 in progress" during a run of 12 open lines; AC-17's real run records a misleading screen / Prevention: Mandatory 1.
2. Cause: `status --board` runs `collectRoadmap` six times, each one reading `unfinished`, `archivedDates` and `remoteClaims` again / Impact: a read near or past the 120 s limit shows only the error line / Prevention: a stop rule in task 1.4 (section 10).
3. Cause: the `boardRows` refactor onto `boardPlaces` changes a padded row or block order / Impact: `/devkit status` text drifts / Prevention: T-9's golden text from the base and the five board test files in task 1.3 (planned).
4. Cause: `readPhases` counts checkbox lines inside a fenced block differently from how `deliver-check` and `flow-check` count them / Impact: the stage detail's "d of t tasks" disagrees with the delivery checker / Prevention: Mandatory 4.
5. Cause: the host refuses an element the design assumes (`Link file://`, percentage-width Box, `ui.open` options) / Impact: screens drawn wrong after the screens are built / Prevention: live skeleton of task 1.7 before phase 2 (planned).

## 9. Mandatory fixes before implementation
- [ ] High — design.md:237 (D-7 #7), :279 (D-8 #15), :335 (D-11 #2); specs/devkit-panel/spec.md:93-97 and :144-147; design.md:8-10 — On the merged tree the default roadmap holds 1 open line of 74 and the other 12 open lines are in five named roadmaps. The band, the Now box text and "› Roadmap" read only the first or default board, so on the real run they say nothing is in progress. Two implementers would pick different aggregations. — Smallest correction: state one rule in D-7 #7, D-8 #15 and D-11 #2, and the matching spec scenario. Either sum the in-progress, archived and total counts over every board, as `actingCount` already does, or name the board of the shown change's line for "› Roadmap". Add one scenario with two boards where the work is on the named one. Correct design.md:8-10's "no file this design names".
- [ ] Medium — design.md:414-420 (test table), tasks.md:13-15 and task 1.5 — The table names groups that do not exist ("AC-10 buttons", "AC-9 `child-sessions`"). It has no row for `AC-9 band-shows-conducted-change` (`panel.test.tsx:1805`, `:1830`, `:1881`), which pins the band's `Fechar painel` toggle that the new spec replaces. Task 1.5 cannot name each retired group's invariant. — Smallest correction: rename the rows to the real groups (`AC-5 child-sessions-with-icons`, `AC-8 buttons-visibly-fill`). Add a row for `AC-9 band-shows-conducted-change` with its fate (changed: the band's new line and open-only button, task 3.1 or 5.1).
- [ ] Medium — proposal.md:134-137; docs/adr/coordination-panels.md:57-60 against design.md:269 and :462-464 — The proposal still calls the summary and config reads provisional and absent from the record, which the widened ADR and the design contradict. The ADR covers the config read for the help panel only, while D-8 #6 also reads it for the change panel header, and decision 4 says "No other source". — Smallest correction: replace proposal.md:134-137 with "None", or cite decision 3. Widen decision 3's config sentence to the change panel header's driver and ship mode (and the opt-in the pane already reads), or drop the header read from D-8 #6.
- [ ] Medium — design.md:153, :159, :322-328, :399-400 (D-3, D-10, D-15) — config.yaml `Parsers` asks the plan to decide unterminated input. `readPhases` has no rule for an empty file, a fenced block with checkbox lines, or an unclosed fence. `readProject` has none for an empty or malformed config. — Smallest correction: one sentence each in D-3 and D-10 (for example, `readPhases` skips lines inside a fence as `deliver-check` does, or counts them as it does, and an unclosed fence runs to the end; an empty file gives no phases; `readProject` on an empty or unreadable file gives every default). Add the matching model cases to D-15 and task 2.2.

## 10. Optional improvements (within scope)
- [ ] Medium, Fix during implementation — design.md:484, :544; task 1.4 — Say what a measured `status --board` above the 120 s limit does. A suggested rule: it stops the phase for a plan revision, like task 1.7's host rule, so AC-17 is never recorded on an error line.
- [ ] Low — docs/adr/coordination-panels.md title and :57-58 — The record allows reading the stage header, but design.md:465-466 reads none (the attempt comes from `flow-check`). Either keep the record as the wider permission or trim it.
- [ ] Low — design.md:306 (D-9 #14) — The stage file link for a current stage whose `file` is null other than `implementation` (`open`, `delivery`) is undefined. Say "no link".
- [ ] Low — design.md:131 (D-2) — State as a non-goal that an unfinished change on no roadmap is on no board.
- [ ] Low — design.md:7-10, :558; tasks.md:44-47 — "task 1.1 merges it" is already done (`84451766`). The ancestor check of 1.1 makes it a no-op, but the Context sentence is stale.

## 11. Explicitly out of scope
- [ ] Board A extras, times in the state, stage results in the state, remote change state (proposal non-goals; Workflow follow-up).
- [ ] Deleting the old files and `check_panel_parity` (`coordination-cleanup`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (proposal "Why"; the five mocks).
2. Is the result measurable? Yes, by 17 ACs. AC-8 and AC-1's Now box are not measurable on several boards until Mandatory 1 is fixed.
3. Are error behaviors defined? Yes for runs (D-4). The parsers' edge input is not (Mandatory 4).
4. Are edge cases covered? Mostly (no roadmap, other machine, no `stages`, 20/21 archived). The work living only on named roadmaps is not covered (Mandatory 1).
5. Are dependencies clear? Yes (archived dependencies; the `helper-conductor` note).
6. Are contracts defined? Yes: the JSON board `version` 1 with a fixture contract test (T-20).
7. Can two developers interpret this differently? Yes, on which board feeds the band, the Now box text and "› Roadmap".
8. Are any decisions implicit instead of written? The several-board aggregation; the parsers' unterminated input; the fate of the band tests.
9. Do the tasks fully deliver the intended outcome? Yes once the four fixes land.
10. What will be discovered too late if implementation starts now? At the real run of task 6.1, a band and Now box that report no work on this repository's split roadmaps.

## 13. Final conclusion
- Can we start? No. Revise the plan files and run readiness again.
- What must be fixed? The four items of section 9, all in proposal.md, design.md, the `devkit-panel` spec, tasks.md 1.5/2.2 and the ADR's decision 3.
- Main risk if ignored? On this repository the panels report the default roadmap, which now holds almost no work, so the read-only view the owner asked for misleads during every run.
