# ADR [overlap-mediator-adr]: A roadmap run keeps its overlap map in its own advice-only file beside the run file

- Status: accepted
- Accepted by: the owner, on 2026-12-12, in the approval of the plan of change overlap-mediator-adr (openspec/changes/overlap-mediator-adr/approval.md)
- Date: 2026-12-12
- Change: overlap-mediator-adr
- Relies on: ADR 0013 (0013-the-roadmap-coordinator-is-the-owners-session.md), decision 4 (the run
  file holds its listed fields and nothing else); ADR 0044 (0044-helper-conductor.md), decision 8
  (the run file's fields as the conductor sets them)
- Amends and supersedes: none

## Context

The change overlap-mediator (archived on 2026-12-06) added the overlap check of a roadmap run: the
queued changes whose plans edit the same function, spec requirement, test file or message key form a
group, and a read-only `overlap-mediator` agent writes a map for each group. Its first design kept
that map in the run file. Its first review round refused it, because ADR 0013 decision 4 and ADR 0044
decision 8 close the run file's field list. The map moved to a file of its own, and no record says
so. This record writes down the structure the code has today; it changes no behaviour.

## Decision

1. **Where the map lives.** The mediator's overlap map lives in `roadmap-overlaps.json`, or
   `roadmap-overlaps-<name>.json` for a named roadmap, beside the run file in the `devkit` folder of
   the git common directory, outside every working tree and in no commit. Its name has no
   `roadmap-run` prefix, so it is never listed as a run.
2. **Its own lock and its entries.** The file has its own lock (`roadmap-overlaps.lock`, or
   `roadmap-overlaps-<name>.lock`), never the run file's. It holds one entry per group, keyed by the
   group's members: the members, one fingerprint per member, the map (a text of at most 4000
   characters) and the time it was recorded. It is written only through the run's commands:
   `overlap-record` writes an entry, and `overlaps` removes entries.
3. **The run file stays closed.** The run file keeps its closed field list (ADR 0013 decision 4, as
   later records amend it) and holds no overlap field; an `overlaps` key in a run file is dropped
   when the file is read.
4. **The map is advice only.** The map text's one use is as the prior map given to the group's next
   mediator. An entry's members and fingerprints decide only whether a member's next drive starts a
   mediator again. No approval, gate, landing order or retro answer is taken from the map.
5. **The file's life.** No command deletes the file, at the run's end or at any other time. An entry
   that no current group needs is pruned by `overlaps` and by `overlap-record`.

## Consequences

- Positive: the run file's shape stays as the accepted records list it, and the overlap map can
  change its own form without touching the run's bookkeeping.
- Positive: a broken or missing overlaps file reads as no map, and nothing but the mediator's next
  start depends on it.
- Negative: a run has two files and two locks in the same folder (Accepted: the same lock mechanism
  serves both, and only the two overlap commands take the second lock).
- Neutral: the file outlives the run; its entries are pruned on the next overlap check, so a later
  run of the same roadmap starts from what is still current.

### Review trigger

A gate, an approval or a landing order starts to read the map; a command starts to delete the file;
the run file gains an overlap field.

## Alternatives considered

| Alternative | Gain | Cost | Weight |
| --- | --- | --- | --- |
| The map as a field of the run file | One file, one lock | Breaks the closed field list of ADR 0013 decision 4 and ADR 0044 decision 8; refused in overlap-mediator's first review round | high |
| The map in the change folder | Committed and visible in the pull request | A group spans several changes, so no one change owns it; a commit would carry a run's advice | medium |
| No recorded map | No file | Every drive would start a mediator again, and a changed group could not see what moved | medium |
