# ADR [deliver-check-train-head-sha]: A passing train head row goes stale when the branch commit it records does

- Status: accepted
- Accepted by: the owner, on 2026-12-21, in their own words: `aceito o ADR`
- Date: 2026-12-21
- Change: deliver-check-train-head-sha
- Number: none on the branch; the delivery train numbers it at the join (ADR 0034, 0034-release-at-merge.md, decision 3)
- Relies on: ADR 0046 (0046-train-head-gate.md), decision 4 (the proof is a `pass` row of the `## Gates`
  table naming the declared command run on the simulated head); ADR 0038
  (0038-fast-suite-own-files-by-content.md, a merge of the base stales only the change's own text); ADR
  0022 (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 2 (the base moving alone asks no
  new run of a boarded change)
- Amends: ADR 0046 (0046-train-head-gate.md), decision 5. Its last sentence, "Setting aside is not
  staleness: a `pass` row stays current while the evidence does", now holds only for a `pass` row whose
  recorded branch commit is itself current (decision 1 below). Its first sentence, "The row goes stale
  exactly when the change's evidence does by today's rules", gains the row's own recorded commit as a
  second thing those rules judge. Its failing-row exception (a `fail:` or `conflict:` row set aside once
  the branch holds the base commit the run was joined onto) is unchanged, and the text of ADR 0046 stays
  as it is.

## Context

ADR 0046 decision 4 makes the simulated train head's proof a `pass` row of `evidence.md`, and decision 5
ties its staleness to the evidence's: the row goes stale when the evidence does, and "a `pass` row stays
current while the evidence does".

The verifier copies the row from `proof/train-head.txt`, whose last cell reads
`(base <baseSha>, branch <branchHead>)`: the base commit the run was joined onto and the branch commit it
joined. When `evidence.md` is recorded again after a new product commit, the verifier can carry the old
row forward. The evidence's own `Commit:` line is then current, so by decision 5's last sentence the row
is current too, though the branch commit it proved is older than the product the pull request ships.
`plugins/openspec/hooks/deliver-check.mjs#trainHeadRow` accepted such a row, and only a reviewer caught
it: the adr-reviewer of `suite-lock-in-runner` (2026-12-15) held that it breaks decisions 4 and 5. The
roadmap line `deliver-check-train-head-sha` (`openspec/roadmaps/coordinator.md`) asks the check to
refuse it.

The change's plan sets the row aside in `judgedTrainHead` when its recorded branch commit is stale by
`staleness`, the rule that already judges the evidence's `Commit:` line. The adr-reviewer of round 1
(`openspec/changes/deliver-check-train-head-sha/reviews/adr-reviewer.md`, F1) found that this keeps
decision 5's intent and contradicts its last sentence, because the row is set aside while `evidence.md`
is current. The owner's delegate (the coordinator) approved drafting this record to settle that reading;
the owner accepts it or not in his own words at the loop's accept-decisions step, and it stays
`proposed` until then.

## Decision

1. **A passing row goes stale with the branch commit it records.** A `pass` row of the simulated train
   head that records its commits (`branch <sha>` in its last cell, the `branchHead:` of
   `proof/train-head.txt`) is stale when that sha is stale by the evidence's own staleness rules, judged
   as the evidence's `Commit:` line is: a commit after it that touches a product file, or a merge of the
   base after it that changes the change's own text (ADR 0038), with the evidence's own exemptions (files
   under `openspec/`, the release files). A stale passing row counts as missing, so the step runs again
   (the loop's `verify` hands it, as for a missing row), and the delivery check names why the row is
   stale.
2. **Every passing row must be stale.** When the Gates table holds more than one passing row for the
   command, the row counts as missing only when each of them records its commits and each recorded sha
   is stale; one current passing row, or one that records no commits, keeps the proof met.
3. **A passing row that records no commits stays accepted** (`pass: ok`, rows written before the shas
   were recorded): it names no commit to judge, and it goes stale with the evidence alone, as ADR 0046
   decision 5 reads.
4. **A sha that does not resolve counts as stale.** A recorded branch sha that is not a commit of the
   checkout, or is not an ancestor of its head, cannot prove the head, so the row is set aside.
5. **The base moving alone stays harmless.** A move of the base, and a merge of the base that changes
   none of the change's own text, leave the recorded commit current, so they ask no new run (ADR 0022
   decision 2; ADR 0046's rejected alternative "Run again whenever the base moves" stays rejected).
6. **Failing rows keep their rules.** A `fail:` or `conflict:` row is still set aside only once the
   branch holds the base commit the run was joined onto and not the branch head it recorded, or the
   branch has changed only under `openspec/` since it (ADR 0046 decision 5's exception, and its
   follow-ups); this record adds nothing for them.

## Consequences

- Positive: a train head row carried forward over a new product commit no longer passes the delivery
  check; the step runs again on the head the pull request ships, as ADR 0046 decision 4 means.
- Positive: the row and the evidence are judged by one rule (`staleness`), so the two cannot disagree on
  what a product commit or an own-text base merge is.
- Negative: a passing row can now be set aside while `evidence.md` is current, which ADR 0046 decision 5
  said it never was (Accepted: the row then proves an older commit than the one the evidence proves;
  the verifier records the row again with the evidence).
- Negative: rows without recorded commits are still trusted on the evidence alone (Accepted: the
  verifier records the shas today, so such rows only survive in older evidence; refusing them would stale
  deliveries that changed nothing).
- Neutral: CI (`devkit-reviews`) sets the simulated-head rows apart and never judges them, so CI is
  unchanged; the rule runs in a local `deliver-check.mjs`, the loop's `next` and the train's judgement of
  each open pull request, only where ADR 0046 decision 1 turns the step on.

### Review trigger

A passing row is set aside although the commit it records is the one the pull request ships, or a train
goes red on a change whose passing row recorded a branch commit older than its last product commit.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep ADR 0046 decision 5 literally (a `pass` row current while the evidence is) | No amendment | A row carried forward over a product commit passes; only a reviewer catches it, as in `suite-lock-in-runner` | low |
| Stale the row when the last commit outside `openspec/` is not an ancestor of its sha (the request's literal reading) | Simple, one `merge-base` | Sets the row aside after a base merge that changes none of the change's own text, which ADR 0038 and ADR 0022 decision 2 exempt; a second staleness rule beside the evidence's | low |
| Stale the row after every base merge | The row matches the latest merge | ADR 0046's rejected "Run again whenever the base moves"; undoes ADR 0022 decision 2 | low |
| Refuse a passing row that records no commits | Every accepted row names its commit | Stales older evidence that changed nothing; out of the request's scope | low |
| Read `proof/train-head.txt` instead of the row | The proof file is the source | The row carries the same sha; a second read the requirements put out of scope | low |
