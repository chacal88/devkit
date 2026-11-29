<!-- devkit-stage readiness result=passed attempt=22 commit=3babc5e79f71d9054026f544eb61b2497f99206d -->
# Readiness review: coordination-panels

Round 22, on HEAD `3babc5e7`, the plan revision of attempt 17. It follows the phase 5 implementation in
`d3366733` (5.1, 5.2 and 5.4 ticked). What is left: 5.3's suite runs, the new task 5.5, the 5.9 gate and
phase 6.

What I read:
- `git diff d3366733 HEAD -- openspec/changes/coordination-panels`.
- The test rule at `tasks.md:9-23`, the AC table, and tasks 5.3 to 6.9 (`tasks.md:351-440`).
- D-5's subject, D-8 #13, D-20 #3, and D-15's phase 5 text (`design.md:690-698`, `:805-811`).
- The devkit-panel spec delta's agents scenario (`:153-155`) and the character-cut scenario (`:193-195`).
- `release.md`, and `openspec/config.yaml` (`rules`, `rules.readiness`).

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid, no errors.
- `python3 scripts/check.py`: "all checks passed".
- `python3 scripts/gen-catalog.py --check`: exit 0.

The caller said another change holds the suite lock, so I ran no test of any kind: no `plugin test`, no
`scripts/test-suite.mjs` and no `node --test`. The caller gave facts and suggested no verdict.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes. What remains: 5.3's runs, 5.5, the 5.9 gate, and phase 6.

## 2. Scope validation
Classification: correct.

The revision writes phase 5 as it was built and adds one small wording task, 5.5, to the same screen. It
adds no new read, write, screen or file. No findings.

## 3. Proposal review
No findings. Only the stage header changed.

## 4. Design review
I checked each as-built claim against the code at HEAD:
- **D-5's document subject** (`design.md:289`) is `{ kind: 'document', file, path, from, text?, isCut?, error? }`.
  It matches `plugins/panel/types/index.d.ts:293`. `register.tsx:269` builds it, and the press kind at
  `rows.tsx:28` carries `file` and `from` only, as D-5 says.
- **D-20 #3** (`design.md:611`): the 400-line and 90,000-character cut, the final newline, and every
  control character dropped except tab and newline.
  - The code matches it: `document-screen.ts:11` (`BODY_LINES`), `:17` (`BODY_CHARS = 90_000`), `:20`
    (`CONTROL_RE` keeps `\t` and `\n` and drops `\r`), and `:23-30` (`documentBody`, which cuts by lines,
    then by characters).
  - Round 21's Low note on room under the host's limit is settled: the body now stops 10,000 characters
    short of it.
- **The new as-built test entries** (`design.md:805-811`):
  - `panel.test.tsx:1778` `BODY_LIMIT`, its two cases at `:1780` and `:1787`, and the control-character
    case at `:1794` are all present.
  - So are `screens.test.tsx:1063` and its `between` check at `:1066`, which reads the specs folder's path.
- **D-8 #13** (`design.md:362`) now gives the Portuguese fold in both forms. The English form is
  unchanged.

One Low note on anchors (see 10).

## 5. Specs review
Valid under `--strict`.
- **The agents scenario** (`specs/devkit-panel/spec.md:153-155`) now has both Portuguese forms, "2 que já
  entregaram" and "1 que já entregou". It agrees with D-8 #13 and with task 5.5.
- **"A document over the host's Markdown limit"** (`:193-195`) now reads 90,000 characters, and it says the
  whole drawing stays within 100,000. This matches `BODY_CHARS`.

No findings.

## 6. Tasks review
**Task 5.5** (`tasks.md:403-414`): I re-derived each claim.
- `text.ts:257` is `foldDelivered: n => \`› ${n} que já entregou\``, and `:422` is the English form. The
  signature is `(n: number) => string` (`text.ts:99`). It is called once, at `change-panel.ts:158`, with
  `rest.length`.
- I grepped `plugins/`, `docs/` and `scripts/` for `que já entreg`, `that already delivered` and
  `foldDelivered`. The only test hits are `screens.test.tsx:763`, `:767` and `:782` (Portuguese) and
  `:776` and `:787` (English), in the tests at `:757`, `:771` and `:780`. These are exactly the lines the
  task names, so the config rule on pinned texts is met.
- The test goes first in the existing `model.test.tsx`, which already imports `EN` and `PT_BR` (`:32`). No
  new file means no `test-map.json` edit.
- The red run is real: the case for 3 fails on today's code.
- The test rule at `tasks.md:14-17` now names every table and the tasks that name their own checks
  (5.4, 5.5). This settles round 21's second Low note.
- The AC table adds 5.5 to AC-16 (both languages), which is right.

**Task 5.3** is left unticked with its edits made. I checked those edits:
- `openspec/config.yaml:37` ends with the `ADR [coordination-panels]` entry.
- ADR 0017's header has the `Amended by ADR [coordination-panels]` line (`:6`).
- T-21 is at `roadmap-board.test.mjs:540`.
- The Done-when names the runs that are still owed. No plan finding.

**Gates:** the 5.9 and 6.9 parts that can run without a test (`check.py`, `gen-catalog.py --check`,
`openspec validate`) are green. The `plugin test` and `--own-files` parts were not run, because of the
caller's lock. They are the implementer's gate runs.

**Release note:** `release.md` is unchanged and still reads correctly, with two `minor` packs. No task
bumps a version or numbers the record.

**Phase 6** is unchanged from the approved plan.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. **The plural lands in only one place.**
   - Cause: 5.5 changes `text.ts` but misses one of the three Portuguese checks.
   - Impact: `plugin test plugins/panel` goes red at 5.9.
   - Prevention: the task names all three lines, and the grep above finds no others.
2. **The English fold is changed by accident.**
   - Cause: the English form is edited along with the Portuguese one.
   - Impact: `:776` and `:787` fail.
   - Prevention: 5.5 says both English checks stay, and its model case pins `› 1 that already delivered`.
3. **The 5.9 gate runs under load.**
   - Cause: the gate starts while another change's timed proofs hold the machine.
   - Impact: watch-test flakes give a false red.
   - Prevention: wait until the lock frees, as the caller already does.
4. **Phase 6's run B measures a busy machine.**
   - Cause: the 15 s bound is read while other suites run.
   - Impact: a false miss.
   - Prevention: 6.1 records `uptime` and the core count, and allows one re-run on a calmer machine.
5. **A control character survives in the text form.**
   - Cause: `documentBody` is the only place that cleans the text.
   - Impact: if another path drew raw text, the Markdown element would refuse it.
   - Prevention: `register.tsx:269` is the only builder of the subject, and it goes through
     `documentBody`.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] **Low, Nice to have.** `design.md:696-697` and `tasks.md:379-383` say their anchors are "at
  `b0f7134f`", but they mix two commits:
  - `:291` and `:773` are `b0f7134f` lines.
  - `:614` and `:625` are lines at `d3366733` and HEAD. At `b0f7134f` the same test and check are at `:601`
    and `:612`.

  Task 5.4 is already done, so nobody is misled. The smallest fix is to give `:614` and `:625` their own
  commit, or to use `:601` and `:612`.

## 11. Explicitly out of scope
- [ ] A person's Escape, or the close mark, which the test engine cannot raise (D-15).
- [ ] How the panes look on the desktop surface (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes. For 5.5, one Portuguese form is used for every count (`text.ts:257`).
2. Is the result measurable? Yes: by 5.5's model case and the three named `screens.test.tsx` checks.
3. Are error behaviors defined? Yes, unchanged: D-20 #5 and D-4.
4. Are edge cases covered? Yes. The fold for 1 against 3, both languages, and a body of exactly 90,000
   characters.
5. Are dependencies clear? Yes: 5.3's runs and 5.5, then 5.9, then phase 6.
6. Are contracts defined? Yes. `foldDelivered(n)`, D-5's subject (matching `types/index.d.ts:293`), and
   `documentBody`.
7. Can two developers interpret this differently? No.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing this review can see. The
    desktop look is a known follow-up.

## 13. Final conclusion
- Can we start? Yes: 5.3's runs, 5.5, the 5.9 gate, and phase 6.
- What must be fixed? Nothing is mandatory. There is one Low note on anchors.
- Main risk if ignored? None that changes behaviour.
