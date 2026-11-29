<!-- devkit-stage readiness result=passed attempt=21 commit=eedd7514059731e3450ecc4a8d5f1db1c87da4b2 -->
# Readiness review: coordination-panels

Round 21, on HEAD `eedd7514`, the plan revision of attempt 16. It answers round 20's two Medium blockers
and its Low notes.

What I read:
- `git diff ca5c15cf HEAD` of the change's files and the ADR.
- D-5's row model, D-8 #14 and D-9 #14, D-15 (the back links, and the new table "The checks of a
  `file://` link or a `link` field" at `design.md:785-805`), and D-20.
- Tasks 5.1 and 5.2 (`tasks.md:262-347`) and the test rule at `tasks.md:10-18`.
- The devkit-panel spec delta, `release.md`, ADR decision 3 (`docs/adr/coordination-panels.md:62-79`) and
  `openspec/config.yaml` (`context`, `rules`, `rules.readiness`).

In the code, I re-ran the plan's search myself. I grepped for `file://`, `link`, `href` and `Link`:
- at HEAD, with `git grep` over `screens.test.tsx`, `panel.test.tsx` and `model.test.tsx`;
- in the working tree, over the same three files;
- over `report.test.tsx` and every other `file://` hit under `plugins/panel/`.

I also checked `MarkdownProps` in the host kit (`plugins/panel/.claude-plugin/types/claude-code/index.d.ts:7630-7638`).

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- `python3 scripts/check.py`: "all checks passed".
- `python3 scripts/gen-catalog.py --check`: exit 0.

No suite file and no panel test was run, as the caller asked. The caller gave facts only and suggested no
verdict.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phase 5: tasks 5.1, 5.2, 5.3 and the 5.9 gate)

## 2. Scope validation
Classification: correct. This revision only adds detail: a test table, row and press kinds, two cut rules
and reworded lines. It adds no new read, write, tool or screen. No findings.

## 3. Proposal review
No findings. Only the release-facing sentence changed, and it matches D-20.

## 4. Design review
I re-derived each claim against the code:
- **The D-15 table matches HEAD and the working tree, line for line.**
  - `docLineOf`: `screens.test.tsx:547-549`, which is `:515-517` at HEAD.
  - "D-8 #14 the documents…": `:858`, with its checks at `:862-863`. At HEAD these are `:826` and
    `:830-831`.
  - "D-9 #14 the implementation stage's file…": `:1013`, with its check at `:1016`. At HEAD these are
    `:981` and `:984`.
  - "D-9 another stage…": `:1032`, with its check at `:1041`. At HEAD these are `:1000` and `:1009`.
  - "D-9 #14 the specs stage's file…": `:1058`, with its check at `:1062`. At HEAD these are `:1026` and
    `:1030`.
  - The working tree's `panel.test.tsx:1659-1668`, the `leaves` helper at `:266-272` (`:261` at HEAD),
    and the help, back and Jira texts it leaves unchanged.
- **The search found no case the table misses.** No other hit in those three files asserts a document
  link. The hits in `report.test.tsx` (CI `link` data, `linked: true`) are not document links, and
  `pane.tsx:1025` belongs to the old pane, which `register.tsx` no longer imports (`design.md:184`). The
  table also has a rule for any case it missed (`design.md:804-805`).
- **D-5** (`design.md:290-294`) drops the `link` field from `line` and adds a `markdown` row kind. Task 5.2
  names that kind, `RowElements` gaining `Markdown`, and the press kind
  `{ kind: 'document', file, from }`. This matches the subject at `design.md:289-290`.
- **D-8 #14 and D-9 #14** (`design.md:363`, `:405`) now say "a press that opens the document screen, no
  `file://` link". The specs folder is drawn as text with no press.
- **D-15's back links** (`design.md:622-628`) now follow D-20 #1: from the stage detail, the back link
  shows the detail again.
- **D-20 #3 and #4**: a final newline does not start a 401st line. The 100,000-character cut is backed by
  the kit's `MarkdownProps.text` comment (`index.d.ts:7634`). See the Low note in 10 for how "in all"
  should be read.
- **ADR decision 3** now groups the reads in this order: each refresh for the change shown, each refresh
  for the session's change, a press, then the config. It does not conflict with decisions 1 and 4.

## 5. Specs review
`openspec validate --strict` reports the change is valid, with no errors.
- **Round 20's spec blocker is fixed.** `specs/devkit-panel/spec.md:161` now says "the stage's file (a
  press that opens its text in the second pane)". The scenario at `:165` says "`Tasks`, a press that opens
  `tasks.md`'s text".
- **Each new D-20 row has a scenario.** The 400-line file ending in a newline is covered (`:191`). The
  character cut has its own scenario, "A document over the host's Markdown limit" (`:193-195`).
- **No `link` or `file://` wording is left in the spec delta**, except the "No `file://` link SHALL be
  drawn" rule and its scenario. The `link` words at `:210` and `:252` mean the help panel's Jira text and
  the screens' presses.

## 6. Tasks review
- **Round 20's test blocker is fixed.** Task 5.1 (`tasks.md:328-334`) lists every case in the D-15 table,
  each to be changed as the table says. The commit message must name its invariant, layer and suite. The
  table states these at `design.md:787-790`. A case the list missed follows the table's rule.
- **Row `:732` of the test table** now reads "a document opens on a press in the second pane, no `file://`
  Link (D-20)".
- **Task 5.1 has the new cases**: a 400-line file ending in a newline, and the 100,000-character cut.
- **The release note** `release.md` reads correctly: two `minor` packs, a title, and a body that now names
  the read at a press. No task bumps a version or numbers the record. `decisions.md` keeps the record
  unnumbered.
- **The gate parts that can run here are green**: `check.py` and `gen-catalog.py --check`. By the
  caller's instruction, the `plugin test` part of 5.9 and `--own-files` were not run in this round.
- One Low note on the rule's wording, below.

## 7. Omission detection
No findings. Validation, errors, read-only behaviour, refresh, the worktree root and both surfaces are
covered by D-20 and the cases in 5.1.

## 8. Execution risks (top 5 failures)
1. **The renamed tests lose their invariant.**
   - Cause: the four `screens.test.tsx` cases are renamed and rewritten together with 5.2's code.
   - Impact: one check could end up testing nothing, for example `docLineOf` returning `undefined` for every
     line.
   - Prevention: the D-15 table gives each rewritten case a positive check (the press object) and a
     negative one (no `link`). `docLineOf` must find the line by `action.kind === 'document'`.
2. **The drawing goes over the host's character limit.**
   - Cause: the body is cut at 100,000 characters, but the title, footer and cut line are drawn with it.
   - Impact: if the host's limit covers the whole drawing, the end of the body or the footer may not be
     drawn.
   - Prevention: see the Low note in 10. No file of this change is near the limit: the first 400 lines of
     `design.md` are about 39,000 characters.
3. **A document is read again on a refresh.**
   - Cause: the text is held in the subject, and a refresh path rebuilds the subject.
   - Impact: the rule "read at the press only" is broken.
   - Prevention: 5.1's case "no `fs.read` without its press, on a refresh or a tick".
4. **A file is read from the session root.**
   - Cause: the read path is built from the session root instead of the state's `root`.
   - Impact: a pressed change in another worktree shows the wrong file.
   - Prevention: 5.1's case "the read under the shown change's `root`". Copy `reads.ts`'s existing
     `tasks.md` read.
5. **Escape leaves the subject set.**
   - Cause: a person's close depends on the `ui.close` hook, which is not tested (D-15).
   - Impact: if a refactor drops the hook, no test fails.
   - Prevention: keep the hook. The desktop proof is listed in the Workflow follow-up.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] **Low, Fix during implementation.** The kit comment at `index.d.ts:7634` says "one drawing draws
  100000 characters in all". `design.md:611` reads this as a limit on the Markdown body. If the limit
  covers the whole drawing, the body cap should leave room for the title, footer and cut line. Either
  choice keeps the spec scenario's outcome: a cut line on an over-long file.
- [ ] **Low, Nice to have.** The test rule at `tasks.md:14-16` names only the table "Tests that pin the
  rules this change touches". The cases that may change are now in a second D-15 table. Task 5.1 already
  says to change them as that table says, so the meaning is clear. Naming both tables in the rule would
  make that explicit.
- [ ] **Low, carried from round 19.** The anchors at `design.md:693` are still the earlier ones.

## 11. Explicitly out of scope
- [ ] A person's Escape, or the close mark, which the test engine cannot raise (D-15).
- [ ] How the panes look on the desktop surface, including the document screen (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes. On the desktop, a `file://` Link draws as plain text
   (`design.md:55-58`, from the kit's `LinkProps`).
2. Is the result measurable? Yes: by the six scenarios of the document requirement and 5.1's cases.
3. Are error behaviors defined? Yes. An unreadable file draws one line with its path (D-20 #5).
4. Are edge cases covered? Yes: 400 against 401 lines, a final newline, the character cut, the specs
   folder, and a change in another worktree.
5. Are dependencies clear? Yes. 5.1 comes first, then 5.2, then 5.3 and the 5.9 gate.
6. Are contracts defined? Yes: D-5's subject and row kinds, the `document` press kind, D-20's elements
   and the host's `Markdown`.
7. Can two developers interpret this differently? Only on how much room to leave under the character
   limit (Low).
8. Are any decisions implicit instead of written? No. The fate of each link test is written down.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing this review can foresee. How
    the document screen looks on the desktop is a known follow-up.

## 13. Final conclusion
- Can we start? Yes, with phase 5.
- What must be fixed? Nothing is mandatory. Three Low notes are in 10.
- Main risk if ignored? A rewritten link test that checks nothing. The D-15 table's positive and negative
  checks guard against it.
