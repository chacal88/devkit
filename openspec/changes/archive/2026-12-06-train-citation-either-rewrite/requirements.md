<!-- devkit-stage requirements result=passed attempt=1 commit=90a2c25ab26c4edc279c3d9b1335555b69ae1f27 -->
# Requirements

## Request

> train-citation-either-rewrite (after: train-ci-citation-allowlist) — found by the code-quality review (2026-12-04): outside the change folders the train's line rule applies the rewrite of every record numbered before the commit to each changed line, while the join rewrites only foreign slugs cited as slug citations, so a line that also quotes an earlier record's file path is refused. Accept a changed line equal to either rewrite, build the earlier records only when a path needs them, and align the spec wording the spec review noted, with a test.

## Assumptions

Classification: domain=process type=bug flags=[contract] (confirmed)

- Product code changes only in `plugins/openspec/hooks/deliver-check.mjs#citationLinesNumbered` and
  `plugins/openspec/hooks/deliver-check.mjs#joinCitationEdit`; no other function of the file is moved or reordered,
  and no function of `plugins/openspec/hooks/train-loop.mjs` is edited.
- Outside `openspec/changes/`, a changed line is judged per record numbered before the commit: each such record is
  applied or not, both of its citation forms together, on top of the records the commit numbered.
- Inside a boarded change's folder the rule is unchanged: only the commit's records apply, and a changed `- ADR:` line
  is not accepted.
- The comparison of a record the commit renamed from `<slug>.md` to `<NNNN>-<slug>.md` goes through the same line rule,
  with the existing filter for its own slug.

## Acceptance criteria

- AC-1: Outside `openspec/changes/`, a changed line that carries only the rewrite of the commit's records passes, even
  when it also quotes the file path of a record numbered before the commit.
- AC-2: Outside `openspec/changes/`, a changed line that also carries the rewrite of records numbered before the commit
  passes, including a mixed line where one earlier record is rewritten and another earlier record's path is left as it
  was. Any other edit of the line is refused, also in the renamed record.
- AC-3: The records numbered before the commit are built only when the commit numbered a record, the path is outside the
  change folders and a changed line is not explained by the commit's records alone; the verdicts are the same, and a
  unit test proves when they are built.
- AC-4: `openspec/specs/reviews-check/spec.md`, through the change's spec delta, agrees with the two spec-review notes:
  the main requirement on the train's own commits lists the rewrite of a record numbered before the commit, and
  "that change's folder" reads "a boarded change's folder". No behaviour is narrowed.

## Out of scope

- The rules inside the change folders.
- The branch's own rules (roadmap line `branch-numbering-line-rule`).
- The join (`plugins/openspec/hooks/release-merge.mjs`).
- ADRs.

## Answered by triage

1. [scope] Is the rule inside a boarded change's folder unchanged? → Yes (source: `openspec/roadmaps/train.md:24`)
2. [edges] Does the new rule apply to the renamed record's comparison? → Yes (source: `openspec/specs/reviews-check/spec.md:570`)
3. [scope] Which spec wording, and is the code-quality finding on building `landed` part of the line? → The two open spec-review nits against the main requirement on the train's own commits, wording only; the finding on building `landed` is part of the line (source: `openspec/changes/archive/2026-12-04-train-ci-citation-allowlist/retro.md:19`)
4. [scope] Are the branch's own rules out of scope? → Yes, a separate line (source: `openspec/roadmaps/train.md:25`)
5. [project rules] Does an ADR need an exception? → No; keep the folder boundary of ADR 0040 decision 1 (source: `docs/adr/0040-round-29-link-and-criteria-fixes.md:36`)

## Questions asked

Answered by the coordinator session (`chacal88/devkit` coordinator), which answers this run's grill by the working rules it
sent; not typed by the owner in this session. 2026-12-05.

1. [scope] A mixed line (one earlier record rewritten by the join, another's path left): two whole-line candidates, or a
   decision per earlier record? → Per earlier record, with the spec scenario and one test per condition, negatives included.
2. [end effect] Is the lazy build of the earlier records done as in AC-3? → Yes.
3. [scope] AC-1 to AC-4 and the out-of-scope list? → Approved; code only in the two named functions.
