# ADR [round-29-link-and-criteria-fixes]: The numbering of an unnumbered ADR also rewrites its citations in the folder of the change being delivered

- Status: accepted
- Accepted by: the owner, on 2026-11-29, in the approval of the plan of change round-29-link-and-criteria-fixes (openspec/changes/round-29-link-and-criteria-fixes/approval.md)
- Date: 2026-11-29
- Change: round-29-link-and-criteria-fixes
- Amends: ADR 0034 (0034-release-at-merge.md), decision 3's sentences "rewrites every citation in a tracked text file outside `openspec/changes/`. Every change folder, the archive included, keeps its citations as written, so no plan file, approval, review or evidence of this change changes", decision 5's "the citations the step rewrites outside `openspec/changes/`", the Positive consequence "A rename at merge touches no file under `openspec/changes/`", and the header sentence "The change's own folder cites it by the change's id, before and after"
- Builds on: ADR 0034 decisions 1 (who writes the numbers, and when) and 5 (release-class files and release edits), otherwise unchanged; ADR 0035 (0035-release-at-merge-step-record.md), whose step record and give-back read the rewritten citations as lines the step wrote, unchanged; ADR 0025 (0025-a-base-merge-stales-only-on-the-changes-own-files.md) and ADR 0038 (0038-fast-suite-own-files-by-content.md), whose staleness rules are unchanged; ADR 0022 (0022-reviewed-changes-leave-on-a-delivery-train.md), whose train join runs the numbering; amends none of them

This record was written without a number; the delivery of its change gives it one, together with
the change's release.

## Context

ADR 0034 decision 3 has the step that gives a change its version (the train's join,
`release-merge.mjs --merge`, or the `assign-release` step of a branch with no train) rename an
unnumbered ADR `docs/adr/<slug>.md` to `docs/adr/<NNNN>-<slug>.md` and rewrite its citations in
every tracked text file outside `openspec/changes/`. Every change folder keeps its citations as
written, so that no plan file, approval, review or evidence changes and no approved plan is edited.

The change's own folder, though, links to its record by path (`decisions.md` lists
`docs/adr/<slug>.md`, and `proposal.md`, `design.md` and `tasks.md` link to it). After the rename
those links point at a file that no longer exists, so `python3 scripts/check.py` fails on the
train's head for the change's own files. Change multi-roadmaps hit it: its record was numbered by
hand in commit `1fcd12d9`, the roadmap line `train-renumber-links` records the defect, and the
installed delivery would hit it again on every change whose plan links its own record.

The reason ADR 0034 gave for leaving the folders alone holds for two of its three parts: another
change's folder holds a plan its owner approved, and the archive holds the record of delivered
changes, so neither may be edited by a third change's delivery. The third part, the change's own
folder, is edited by the same step that already edits the change's release, and the step's edits
are release edits that ADR 0034 decision 5 keeps from staling anything.

## Decision

1. **The rewrite reaches the folder of the change being numbered.** The step that numbers a change's
   unnumbered ADR rewrites its citations in every tracked text file outside `openspec/changes/`, as
   before, and also in `openspec/changes/<id>/` of the change whose release it is numbering, and in
   no other folder under `openspec/changes/`: another change's folder and everything under
   `openspec/changes/archive/` keep their citations as written. The forms rewritten are the two of
   ADR 0034 decision 3 (`ADR [<slug>]` to `ADR <NNNN>`, and `<slug>.md` naming a file of an ADR
   folder to `<NNNN>-<slug>.md`), which covers the target of a Markdown link. Outside
   `openspec/changes/` the slugs rewritten are those ADR 0034 decision 3 rewrites (the change's own
   records and a foreign slug that has landed on the base). Three things of the change's own folder
   stay as written:
   - the `- ADR:` lines of `decisions.md`, because every later run of the delivery finds the
     change's own records from them (a numbered path there cannot be told from a record the change
     amends) and they are the source of decision 2's mask;
   - `release.md`, because a later run reads it again and its hash is the plan approval's
     release-note line; its citations reach `CHANGELOG.md`, where the step rewrites them;
   - a citation of another change's record, because decision 2's mask knows only the change's own
     records, so a foreign number written in the plan would stale the approval.
   Neither of the first two holds a Markdown link that `scripts/check.py` reads. The same rule holds
   on the train's join and on the `assign-release` step.
2. **The rewritten citations in the change's own folder are release edits.** They join the
   release-class edits of ADR 0034 decision 5: the readiness verdict, the plan approval (its plan
   digest and its release-note line), the evidence and the reviews of the change read them with the
   numbers masked back to the slug, so a change the step numbered is judged current exactly as
   before the step ran, and the owner is not asked again. Any other edit of those files in the same
   commit stays an edit of the plan.
3. **`openspec/config.yaml` is covered like any other tracked text file.** Its citations already
   follow the number under ADR 0034 decision 3; a test pins it.

## Consequences

- Positive: a change's own links to its record resolve on the train's head and after the merge, so
  `scripts/check.py` passes there and no record is numbered by hand again; the archived folder of a
  delivered change cites its record by number, as the rest of the repository does, but in the three
  places decision 1 keeps as written (the `- ADR:` lines of `decisions.md`, `release.md` and a
  citation of another change's record), for the reasons it gives.
- Positive: the plan files of other changes and the archive stay as approved and as delivered, the
  boundary ADR 0034 drew for them.
- Negative: the step now edits files of the change's plan, which ADR 0034 avoided so that the gates
  needed no masking there (Mitigated: decision 2 reads them with the numbers masked, the same mask
  ADR 0034 decision 5 applies to release edits, and the plan proves that the approval, the readiness,
  the evidence and the reviews stay current after a join and after an `assign-release` run).
- Negative: another open change whose folder cites the record by its slug keeps that text after the
  record lands, and its own delivery does not rewrite it either, since decision 1 keeps a citation
  of another change's record as written (Accepted: `scripts/check.py` reports the link on that
  change's branch, where its session sees it and edits its plan).
- Negative: the step record of ADR 0035 now covers paths under `openspec/changes/<id>/` too
  (Accepted: the give-back reads every path the step wrote, whatever its folder).

### Review trigger

A join or an `assign-release` run stales an approval, a readiness verdict, an evidence or a review
of the change it numbered; a file of another change's folder or of the archive changes at a join;
or a link of a change's own folder to its record is broken on the base after a delivery.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| Keep ADR 0034 decision 3 as it is and number by hand when a link breaks | No change to the step or the gates | The train's head fails `scripts/check.py` for every change that links its own record; a hand edit is what ADR 0034 set out to remove (commit `1fcd12d9`) | low |
| Rewrite every folder under `openspec/changes/`, the archive included | One rule for every file | Edits other changes' approved plans and the delivered record, the boundary ADR 0034 and release-at-merge D-18 keep; would stale other changes' gates | high |
| Rewrite the change's folder at its archive instead of at the join | No plan file of an open change is touched | The train's head and the merged base keep broken links until the archive, so `scripts/check.py` fails there (AC-1) | low |
| Have `scripts/check.py` skip the links of `openspec/changes/<id>/` | No rewrite at all | Hides real broken links in every plan; the archive keeps dead links | low |
| Cite the record only by slug inside a change folder, never by path | No link to break | Changes what every stage agent writes and loses the clickable link the reviews follow; existing folders still hold paths | medium |
