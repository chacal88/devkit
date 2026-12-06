<!-- devkit-stage proposal result=passed attempt=2 commit=90a2c25ab26c4edc279c3d9b1335555b69ae1f27 -->
# Proposal

Change: `train-citation-either-rewrite` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), [decisions.md](decisions.md), roadmap line
`train-citation-either-rewrite` of `openspec/roadmaps/train.md`, and the archived change
`train-ci-citation-allowlist`: its retro's learning 1, its code-quality findings F5 and F6 and its
spec-review findings F4 and F5). Paths outside this folder are written in backticks, not linked.

## Why

Outside `openspec/changes/`, the train check's line rule (the `join-citations` item of
`plugins/openspec/hooks/deliver-check.mjs`) expects every changed line to carry the rewrite of every
record numbered before the commit, while the join rewrites only the earlier records the boarded change
cites as `ADR [<slug>]`. A line the join writes, such as `See ADR 0001, first drafted as
docs/adr/beta.md.` (beta numbered earlier and never cited), is refused, so a train's pull request can
fail its `devkit-reviews` check on a commit the join made itself. The same rule builds the list of
earlier records (one or two `git ls-tree` runs per record) for every path it judges, also where the
list is never read: 866 ms for one refused path with 44 records, as code-quality F6 measured. The
spec's main requirement on the train's own commits also lags behind the rule added last round.

## What Changes

- The line rule decides on each changed line, for each record numbered before the commit, whether it
  was rewritten (both citation forms) or left as written, and accepts a changed line that is the line
  before with the commit's records and the rewritten earlier records turned into their numbers. A line
  that carries only the commit's rewrite passes even when it quotes an earlier record's file path; a
  mixed line (one earlier record rewritten, another's path kept) passes, and so does an earlier record
  rewritten on one line and kept on another. An earlier record rewritten in one form only, a wrong
  number and any other edit still fail. The renamed record goes through the same rule. Every line the
  check accepts today it still accepts (design D-2); the rule only widens.
- The earlier records are built only when the commit numbered a record, the path is outside the change
  folders and a changed line is not the rewrite of the commit's records alone. The verdicts are the same.
- `openspec/specs/reviews-check/spec.md`, through this change's delta: the requirement "The train's own
  commits change only releases, the roadmap and its record" names the rewrite of a record numbered
  before the commit and reads "a boarded change's folder"; the requirement "The train's line rule
  follows every rewrite of the join" states the per-record rule. No behaviour is narrowed, neither by the wording nor by the rule.
- Product code changes only inside `citationLinesNumbered` and `joinCitationEdit`; no other function of
  `deliver-check.mjs` is moved or reordered, and `plugins/openspec/hooks/train-loop.mjs` is not edited.

Non-goals: the rules inside the change folders, the branch's own rules (roadmap line
`branch-numbering-line-rule`), the join itself (`plugins/openspec/hooks/release-merge.mjs`), any ADR,
and `docs/openspec-flow.md`, whose sentence on the rule stays true (design D-6).

## Acceptance criteria

- AC-1: Outside `openspec/changes/`, a changed line that carries only the rewrite of the commit's records
  passes, even when it also quotes the file path of a record numbered before the commit.
- AC-2: Outside `openspec/changes/`, a changed line that also carries the rewrite of records numbered
  before the commit passes, including a mixed line where one earlier record is rewritten and another
  earlier record's path is left as it was. Any other edit of the line is refused, also in the renamed
  record.
- AC-3: The records numbered before the commit are built only when the commit numbered a record, the path
  is outside the change folders and a changed line is not explained by the commit's records alone; the
  verdicts are the same, and a unit test proves when they are built.
- AC-4: `openspec/specs/reviews-check/spec.md`, through the change's spec delta, agrees with the two
  spec-review notes: the main requirement on the train's own commits lists the rewrite of a record
  numbered before the commit, and "that change's folder" reads "a boarded change's folder". No behaviour
  is narrowed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reviews-check`: the requirement "The train's own commits change only releases, the roadmap and its
  record" (wording aligned, one scenario added) and the requirement "The train's line rule follows every
  rewrite of the join" (the per-record rule, with a scenario for each case it adds).

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/deliver-check.mjs`): `citationLinesNumbered` and
  `joinCitationEdit` only. Only the `--ci` run on a `train/<n>` branch sees the change.
- Tests: `plugins/openspec/hooks/delivery-train-after.test.mjs`, new tests only; no existing test
  changes. `scripts/test-map.json` covers both files and is not edited (design D-8).
- Docs: none (design D-6).
- Release: [release.md](release.md), `devkit-openspec: patch`.
- Dependencies: `train-ci-citation-allowlist` (delivered and archived). ADR 0034 decision 3 and ADR 0040
  decision 1, carried out, not changed. Sibling changes edit other functions of `deliver-check.mjs`
  (design D-7).

Exit criteria: the gates of [tasks.md](tasks.md) pass (`node scripts/test-suite.mjs --own-files --direct`
and `python3 scripts/check.py` at the phase-1 gate; `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py` and
`openspec validate train-citation-either-rewrite --type change --strict` at the evidence gate).

Decisions cited: ADR 0034 decisions 3 and 5, ADR 0040 decisions 1 and 2, ADR 0036, ADR 0037 decision 5.
No new record ([decisions.md](decisions.md)). Open decisions inherited: none.
