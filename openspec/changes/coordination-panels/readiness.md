<!-- devkit-stage readiness result=failed attempt=20 commit=ca5c15cf4358015ff08f81747a371065b60bbf40 -->
# Readiness review: coordination-panels

Round 20, on HEAD `ca5c15cf` (the plan revision of attempt 15: documents open in the second pane, D-20;
the back link clears the subject itself; three "as built" notes). Read: `git diff 5055356b HEAD` of the
change's files and the ADR, the whole of D-4, D-5, D-6, D-8, D-9, D-12, D-15, D-16, D-20, tasks 5.1 to 5.4
and 5.9, the devkit-panel spec delta, `release.md`, and `openspec/config.yaml`'s `context` and `rules`. In
the code: the committed `screens.test.tsx`, `change-panel.ts`, `stage-detail.ts`, `rows.tsx`, `reads.ts`,
and the uncommitted `register.tsx` (presses, `closeDetail`, the `ui.close` hook), plus the host kit's
`LinkProps`, `MarkdownProps`, `$.ui.open` and `$.ui.close` declarations
(`plugins/panel/.claude-plugin/types/claude-code/index.d.ts`). No suite file and no panel test was run;
`python3 scripts/check.py` ("all checks passed") and `python3 scripts/gen-catalog.py --check` (exit 0)
were run on the worktree. The caller gave facts only and suggested no verdict.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no (two narrow edits to the plan, then phase 5)

## 2. Scope validation
Classification: correct. D-20 replaces one element's mechanism (a `file://` Link becomes a press that opens
the second pane). It adds one read at a press and no new write, tool or session call. The proposal's AC-5
and AC-6, the requirements' coordinator decision, ADR decision 3 and a new spec requirement all carry it.
No scope findings.

## 3. Proposal review
No findings. AC-5 and AC-6 match `requirements.md:47-48` word for word.

## 4. Design review
Re-derived against the code:
- The host claim at `design.md:55-58` holds. The kit's `LinkProps.href` (`index.d.ts:7568-7577`) draws
  plain text on a remote surface for anything but `https:`. `MarkdownProps` (`:7624-7660`) exists on every
  surface, which supports D-20 #3.
- D-20's read: `$.fs.read` under `<root>/openspec/changes/<id>/` is already how `tasks.md` and
  `proposal.md` are read (`reads.ts:162`, `:171`), so the path rule "under the shown change's root" has a
  model to copy. `$.fs.read` is not on 5.2's forbidden `calls:` list.
- The file links D-20 removes are where task 5.2 says they are: `change-panel.ts:163-168` (`link:
  file://...`), `stage-detail.ts:108`, and `rows.tsx:184-189` (the `Link` branch of `line`).
- D-6's back link and close hook, as built: `register.tsx:257-264` (`closeDetail` clears, then calls
  `$.ui.close`) and `:397-402` (the hook clears on a close the person raises). The kit's text
  (`index.d.ts:3109`) says every close raises `ui.close`. The plan's "the panel's own hook does not hear its
  own call" is an observation from the run. The design works either way, because clearing an already-empty
  subject does nothing.
- D-15 and D-20 disagree once (Low, see 10). `design.md` D-15 says both back links are tested as "it
  clears the subject and closes the pane", but D-20 #1 says a document opened from the stage detail goes
  back to the detail.
- The test table goes stale. Row `design.md:732` still says the invariant kept for 4.1 is "documents as
  `file://` Links". This is part of Mandatory fix 1.

## 5. Specs review
`openspec validate coordination-panels --type change --strict --no-interactive`: "Change
'coordination-panels' is valid", no errors.
- The new requirement "A document opens in the second pane" has scenarios for every row of D-20 that
  produces an outcome: the body, the cut, an unreadable file, from the stage detail, and no read without a
  press.
- One finding. The stage detail requirement was not edited and contradicts D-9 #14 and the new
  requirement. `specs/devkit-panel/spec.md:161` still says "the stage's file as a link", and its scenario
  at `:165` says "a link to `tasks.md`". See Mandatory fix 2.

## 6. Tasks review
- The release note `release.md` reads (two `minor` packs, a title and a body). No task bumps a version or
  numbers the record.
- Gate parts that can run here are green: `check.py` and `gen-catalog.py --check`.
- Task 5.1 lists the D-20 cases in full. Task 5.2 names the files.
- One finding. The plan's own test rule (`tasks.md:14-16`) and `openspec/config.yaml` `context`
  ("Existing tests: ... every test that asserts it is a row of the plan's test table; the readiness review
  asks for the grep") apply to the `link` field D-20 removes. The grep, `git grep -n "file://" HEAD --
  'plugins/panel/hooks/*.test.tsx'`, finds four committed phase 4 cases in `screens.test.tsx` that assert
  that field. Neither the table nor 5.1 names them. See Mandatory fix 1.

## 7. Omission detection
No blocking omission. The Low notes in 10 cover what is left: how lines are counted for the cut, the
Markdown row kind, and the press kind.

## 8. Execution risks (top 5 failures)
1. **Four committed cases still assert `file://` links.**
   - Cause: the cases at `screens.test.tsx:826`, `:981`, `:1000` and `:1026` have no fate in the plan.
   - Impact: the implementer either keeps a `link` field to keep them green, which breaks the new spec
     requirement, or rewrites them without the invariant, layer and suite the rule asks for.
   - Prevention: Mandatory fix 1.
2. **A spurious cut line on a 400-line file.**
   - Cause: a file of exactly 400 lines that ends with a newline splits into 401 parts.
   - Impact: the screen draws a cut line it should not.
   - Prevention: count lines as the spec scenario does (see 10).
3. **Escape leaves the subject set.**
   - Cause: the back-link press clears the subject, but an Escape the person raises depends on the
     `ui.close` hook, which no test covers (D-15).
   - Impact: if a refactor drops the hook, nothing fails.
   - Prevention: keep the hook at `register.tsx:399`. The desktop proof is the follow-up.
4. **A document read on a refresh.**
   - Cause: the document text is held in `detail` and a refresh path calls the read again.
   - Impact: the read-only and press-only rule is broken.
   - Prevention: 5.1's "no `fs.read` of a document without its press, on a refresh or a tick" case.
5. **A pressed change in another worktree read from the session root.**
   - Cause: the read path is built from the session root, not from the state's `root`.
   - Impact: the wrong file is drawn.
   - Prevention: 5.1's "the read under the shown change's `root`" case. Copy `reads.ts:162`.

## 9. Mandatory fixes before implementation
- [ ] **Medium, test table and task 5.1.**
  - Where: `design.md:723-740` (the table "Tests that pin the rules this change touches") and task 5.1
    (`tasks.md:318-330`).
  - Problem: four committed cases of `plugins/panel/hooks/screens.test.tsx` assert the `file://` `link`
    field that D-20 removes, and no row or list item names them:
    - `:826` "D-8 #14 the documents whose stage has a result are file:// links under the change's folder,
      in both languages" (`:830-831`);
    - `:981` "D-9 #14 the implementation stage's file is tasks.md, a file:// link, in both languages"
      (`:984`);
    - `:1000` "D-9 another stage: its place, title, who, the stage results' next reason and its file"
      (`:1009`, `review.md`);
    - `:1026` "D-9 #14 the specs stage's file is the specs folder" (`:1030`, `file://.../specs`).

    Row `design.md:732` also still says "documents as `file://` Links". Under `tasks.md:14-16`, these tests
    may not be changed until they are listed.
  - Smallest correction: add one row, or a 5.1 list item, that marks these four cases **changed**:
    - the line carries the document press (the `file` and `from` of D-5's subject) and no `link`;
    - the specs case draws the folder's path as text, with no press and no link.

    Name the invariant (the builders' document rows), the layer (`change-panel.ts` and `stage-detail.ts`
    builders) and the suite (`plugin test plugins/panel`). Edit row `:732` to match.
- [ ] **Medium, stage detail spec.**
  - Where: `specs/devkit-panel/spec.md:161` and `:165`.
  - Problem: the requirement says "the stage's file as a link", and its scenario says "a link to
    `tasks.md`". D-9 #14, AC-6 and the new requirement say the stage's file is a press that opens its text,
    with no `file://` link. The spec delta is the normative text that the archive syncs.
  - Smallest correction: change `:161` to "the stage's file (a press that opens its text in the second
    pane)" and `:165` to "a press on `Tarefas`".

## 10. Optional improvements (within scope)
- [ ] **Low, Fix during implementation.** D-15 ("the back links ... are tested by their press: it clears
  the subject and closes the pane") should say that the document's back link from the stage detail shows
  the detail again (D-20 #1). Task 5.1 already says so.
- [ ] **Low, Fix during implementation.** `rows.tsx` has no `markdown` row kind, and `RowElements`
  (`rows.tsx:114-120`) has no `Markdown`. Task 5.2 names only the `change` press kind (`rows.tsx:19-26`),
  not a `document` one. D-5's subject fixes the fields, so this is a naming choice, but write it into 5.2
  so the two renders agree.
- [ ] **Low, Fix during implementation.** "400 lines" should count a final newline as ending the last
  line, not as starting a 401st, so a 400-line file has no cut line, as the spec scenario says.
- [ ] **Low, Nice to have.** In `docs/adr/coordination-panels.md:67-71`, the sentence "These are facts ...
  read on each refresh" now follows the sentence about the read at a press. Moving the document sentence
  after it reads more cleanly.
- [ ] **Low, Nice to have.** `release.md` lists what the pane reads but not the document read at a press.
  Adding it makes the note complete.
- [ ] **Low, Nice to have.** The Markdown element draws at most 100000 characters per drawing
  (`index.d.ts:7634`), and a 400-line cut does not limit characters. The largest file here is far under
  that: the first 400 lines of `design.md` are 39015 characters.
- [ ] **Low, carried from round 19.** `tasks.md:14-16` against the lists in 5.1 and 5.4. The anchors at
  `design.md:693` are still the old ones.

## 11. Explicitly out of scope
- [ ] A person's Escape, or the close mark, which the test engine cannot raise (D-15).
- [ ] The look on the desktop surface, including the document screen (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes. A `file://` Link draws as plain text on the desktop
   (`index.d.ts:7573-7575`).
2. Is the result measurable? Yes, by the five new scenarios and 5.1's cases.
3. Are error behaviors defined? Yes: an unreadable file draws one line with its path.
4. Are edge cases covered? Mostly. The specs folder, and 400 against 401 lines, are covered. The way lines
   are counted is a Low note.
5. Are dependencies clear? Yes: 5.1, then 5.2, then 5.3 and the 5.9 gate.
6. Are contracts defined? Yes: the D-5 subject, D-20's elements and the host's `Markdown`.
7. Can two developers interpret this differently? On the four existing `screens.test.tsx` cases, yes:
   keep or rewrite (fix 1).
8. Are any decisions implicit instead of written? The fate of those four tests (fix 1).
9. Do the tasks fully deliver the intended outcome? Yes, once the fixes are in.
10. What will be discovered too late if implementation starts now? The phase 4 `file://` assertions, found
    when the panel tests turn red after the links are removed, and the stale spec wording, found at review.

## 13. Final conclusion
- Can we start? Not yet. Two narrow edits to the plan first; there is no scope change.
- What must be fixed? Name the fate of the four `screens.test.tsx` cases that assert `file://` links (and
  edit `design.md:732`), and reword the stage-detail spec lines `:161` and `:165`.
- Main risk if ignored? Committed tests changed with no invariant, layer or suite recorded, against
  `tasks.md:14-16` and the project's "Existing tests" rule, and a spec delta that still asks for a link.
