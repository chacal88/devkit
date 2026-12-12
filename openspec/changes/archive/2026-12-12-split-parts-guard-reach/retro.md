<!-- devkit-stage retro result=passed attempt=1 commit=fa93685176b173d0c4ded1a99accc2f835469469 -->
## Retro: split-parts-guard-reach

1. Went wrong: review round 1 found a proof file cited by `evidence.md` without the section a ticked task said it
   saved, plus untested guard conditions. The fix for it widened a pattern whose match then ran on and swallowed the
   reader declared after it, while `evidence.md` said a run-on could only turn the test red. Round 2 caught it, and the
   change needed a third round with the owner's allowance.
2. Better next time: read a proof file back against the task's text before ticking it. When a fix widens a pattern
   read with `matchAll`, add the case with two declarations in a row, and state no failure direction without a case
   that shows it.
3. Remember: a wider `matchAll` pattern can consume the next declaration and miss it silently; keep everything after
   the captured name in a lookahead.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A widened pattern can consume the next match and hide it | bug-class | memory-only | user |
| 2 | A ticked proof task needs the file read back, not only present | process-friction | memory-only | user |
| 3 | A fix made after a rejected last round leaves no way to declare the extra round | tooling | followup | project |
| 4 | The root-constant pattern misses a root declared after another declaration on its line | tooling | followup | project |

## Roadmap follow-ups

The coordinator writes these as Round 75. No round block is added by this change's archive PR: the lines land with the
archive PR of `plan-short-tmpdir`, which carries every round of this train.

Line for `openspec/roadmaps/coordinator.md`:

```
- [ ] review-round-limit-record (after: split-parts-guard-reach) — found by split-parts-guard-reach (2026-12-12): `declare review-round` is accepted only while the loop is at the review deadlock, so a fix committed after the second round failed stales the verdicts, the declare is refused and the loop hands the next round as round 1 of 2 again, with no record of the limit or of the owner's allowance; make the loop keep the round count across such a fix, hand no further round without the owner's words and record them.
```

Line for `openspec/roadmaps/suite.md`:

```
- [ ] root-constant-same-line (after: split-parts-guard-reach) — found by split-parts-guard-reach (2026-12-12): `ROOT_CONSTANT` of `plugins/openspec/hooks/guard.test.mjs` misses a root declared after another declaration on the same line: as a second declarator (`const HERE = here(), ROOT = join(HERE, '..', '..', '..')`) no root is found, and after `const HERE = join(x, 'a');` the match runs on and names `HERE`, so the live reads through `ROOT` are missed silently; find each root by its own declaration, with a test for both forms.
```

## Proposed updates

### user memory (memory-only)
A widened pattern read with `matchAll` needs a case with two declarations in a row: a match that runs on hides the
second one, and the test stays green.
- Answer: approved
  (by the coordinator session, delegated in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")
- Applied: yes

### user memory (memory-only)
Before ticking a task that saves a proof, read the file back against the task's text: every section it names is there.
- Answer: approved
  (by the coordinator session, delegated in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")
- Applied: yes
