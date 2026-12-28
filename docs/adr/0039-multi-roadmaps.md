# ADR 0039: A repository holds several named roadmaps, each run on its own bookkeeping file, all runs sharing one pool

- Status: accepted
- Accepted by: the owner, on 2026-11-28, in the approval of the plan of change multi-roadmaps (openspec/changes/multi-roadmaps/approval.md)
- Amended by ADR [panel-readable-roadmap] (panel-readable-roadmap.md)
- Date: 2026-11-28
- Change: multi-roadmaps
- Number: 0039, given by hand before the delivery train, in commit 1fcd12d9 of change multi-roadmaps
  (2026-11-29), because the train renumbers a record at the join and the links of the change's files
  did not follow
- Relies on: ADR 0020 (0020-a-change-can-run-on-another-machine.md), decisions 2 and 3, the
  person's `machines` setting and the places of each machine; ADR 0021
  (0021-a-roadmap-run-opens-every-change-at-its-start.md), decision 6, the fields of the run's
  bookkeeping, which this record leaves unchanged
- Amends: ADR 0010 (0010-openspec-as-the-harness.md), decision 2, "A roadmap coordinator reads
  `openspec/roadmap.md`": it reads the one roadmap its run names. ADR 0013
  (0013-the-roadmap-coordinator-is-the-owners-session.md), decision 3: the run the locks follow is
  the run of the roadmap the session's newest `/devkit roadmap` names; decision 4: "one run's
  bookkeeping ... one file" becomes one file per roadmap, its fields unchanged; and the negative
  consequence accepted as "one roadmap run per repository", which becomes one run per roadmap. ADR
  0003 (0003-auto-merge-the-archive-pr.md), the exemption list of the archive pull request's file
  rule (the rule ADR 0027 describes in `unnamedFiles`): it admits the tick of an item in a named
  roadmap file as it admits `openspec/roadmap.md`

## Context

Note (panel-readable-roadmap, 2026-12-28): decision 1's format gains an optional title per line and an optional name and sentence per roadmap; `parseRoadmap` is unchanged.

ADR 0010 decision 2 has the roadmap coordinator read `openspec/roadmap.md`, the one roadmap of a
repository. ADR 0013 decision 4 keeps what the files cannot say about a run in one bookkeeping file
in the repository's git directory, and its consequences accept "one roadmap run per repository":
two sessions running `/devkit roadmap` share that file. ADR 0013 decision 3 detects a run from the
newest `/devkit roadmap` typed in the session and the run line the roadmap loop printed after it;
`roadmapRunOf` (`plugins/openspec/hooks/guard.mjs`) reads that one run.

The roadmap of this repository has grown into many rounds of unrelated work, and the owner wants
several roadmaps in one repository, each run on its own: a whole roadmap, one round of it, or up to
`<n>` changes at once, and `stop` per roadmap, with `/devkit status` listing every roadmap and its
counts (item `multi-roadmaps` of `openspec/roadmap.md`). The grill of this change (2026-11-28,
answered by the coordinating session on the owner's delegation) settled the names, the command, the
round run, the files of each run, how two runs share places and load, cross-roadmap `after:` and
which readers see the named roadmaps. The opening of change sessions is out of scope: the item
`roadmap-run-opens-sessions` takes it up after this change.

Every one-run assumption is a contract several readers rely on: the run file's path, the lock, the
marker line, the stop hook, the archive check's exemption list, the train's allowed files and
`conduct-check`'s `doneIds`. Changing them together is hard to undo once named roadmaps hold items.

## Decision

1. **Named roadmaps.** A repository may hold named roadmaps, one file each,
   `openspec/roadmaps/<name>.md`, in the format `parseRoadmap` reads today: `## <title>` opens a
   round, `- [ ] <id> (after: ...)` is an item. `openspec/roadmap.md` stays the default roadmap and
   is named `default` in every output. A name matches `^[a-z0-9][a-z0-9-]*$`; `stop`, `round`,
   `default` and a name made only of digits are reserved, and a file under `openspec/roadmaps/` with
   such a name is shown as invalid by `/devkit status` and never run.
2. **The command.** `/devkit roadmap [<name>] [round <k>] [<n>|stop]`, in that order. No name, or
   `default`, runs the default roadmap. `<n>` keeps its meaning (1 to 99 places, empty is 1).
   `<k>` is the label between `Round ` and the first `:` of a `## Round <k>: ...` title, compared
   without case, on any roadmap. An unknown name writes no run file and replies with the names
   that exist; an unknown round replies with that roadmap's labels.
3. **A round run** starts only the items of that round; an item whose `after:` lies outside the
   round waits until that dependency is archived; no item of another round is started. It ends as
   a whole run does, when nothing of the round can start and nothing of it runs.
4. **One run per roadmap.** Each roadmap has its own run file and lock in `<git-common-dir>/devkit/`:
   the default keeps `roadmap-run.json` and `roadmap-run.lock`; a named roadmap uses
   `roadmap-run-<name>.json` and `roadmap-run-<name>.lock`. The fields ADR 0013 decision 4 and ADR
   0021 decision 6 name do not change. Runs of two different roadmaps may be under way at once, each
   in its own session; one session runs one roadmap, the one its newest typed `/devkit roadmap`
   names; a second run of the same roadmap behaves as a second run of the one roadmap does today.
   `/devkit roadmap [<name>] stop` stops only that roadmap's run.
5. **One shared pool.** Each run's `<n>` caps that run's open changes only; the load hold
   (`load_limit`) reads the one machine's load for every run; the per-machine places of the
   `machines` setting (ADR 0020) count the changes of every run that occupy that machine.
6. **The locks follow the session's roadmap.** The run line the roadmap loop prints names the
   roadmap; the stop hook and the locks of ADR 0013 decision 3 hold a session only on the open
   changes of the roadmap it runs, and a run of one roadmap never holds the session of another.
7. **Ids across roadmaps.** A change id is unique in the repository. `after:` accepts a bare id,
   resolved across every roadmap, or `<roadmap>/<id>` (`default/<id>` for the default). A
   `<roadmap>/<id>` whose roadmap does not exist or does not hold that id blocks the line, with that
   reason, and it is never started. An id on lines of two roadmaps is blocked on both, each naming
   the other roadmap, and no run starts it.
8. **The readers that decide or tick an item done read every roadmap.** `ship-change`
   `tick-roadmap` ticks the line in the roadmap file that holds the id; the archive pull request's
   file rule (ADR 0003) and the train's allowed files admit that tick in
   `openspec/roadmaps/<name>.md` as they admit `openspec/roadmap.md`; `conduct-check`'s `doneIds`
   reads every roadmap. `/devkit status` prints one line per roadmap, `default` first, then the
   named roadmaps by name, each with its done and total item counts.
9. **What stays on the default roadmap.** A `/devkit project` slice appends its rounds to
   `openspec/roadmap.md`, and its slice-diff check is unchanged. The session-start `[devkit]
   Roadmap:` line, the roadmap draft and the CompozyOS `devkit-roadmap` loop read the default
   roadmap only. How change sessions are opened (tickets, `devkit-session`) is unchanged. A
   repository with only `openspec/roadmap.md` behaves as before.

## Consequences

- Positive: unrelated streams of work live in roadmaps of their own and run independently, one
  session each; a round can run on its own; the default roadmap, its run file and every reply of
  `/devkit roadmap` stay as they are, so a repository that adds no named roadmap sees no change; the
  run file's fields are untouched, so ADR 0021's readers need no new field.
- Negative: two runs compete for the same places and load (Accepted: one pool, so a machine is
  never over-filled; each `<n>` stays a per-run cap the owner sets). Every reader that ticks or
  counts an item must now look in more than one file (Mitigated: one shared reader of every roadmap
  for `tick-roadmap`, the archive rule, the train and `doneIds`). A bare `after:` id can point into
  another roadmap unseen (Mitigated: ids are unique; a duplicate id is blocked on both lines and
  named). Readers left on the default roadmap (session-start line, draft, CompozyOS loop) do not
  show named roadmaps (Accepted: out of scope, named in the requirements).
- Neutral: two sessions running the same roadmap still share one file, as ADR 0013 accepts for the
  default today.

### Review trigger

The owner wants one session to run two roadmaps at once; a project slice needs to append to a named
roadmap; a run needs a field of its own per roadmap; the shared pool starves one run behind another
in real use; the item `split-roadmaps` moves the default's open items and the default stops being
the one roadmap that the session-start line and the draft should read.

## Alternatives considered

| Option | Pros | Cons | Cost to undo |
|---|---|---|---|
| One file `openspec/roadmap.md` with named sections | No new folder; one reader | Every run and every tick still edits one file, the conflict source ADR 0022 names; a section header becomes a second syntax beside rounds | medium |
| One run file holding every roadmap's run, keyed by name | One lock, one file to read | Every run's write takes the one lock and rewrites the others' state; a stop of one run must not touch another's fields; the fields of ADR 0021 decision 6 would change | medium |
| A pool per run, each run counting only its own changes | Runs never wait on each other | Two runs of `<n>` each fill a machine with `2n` changes, past the places the `machines` setting gives and past the load limit | low |
| One session runs several roadmaps | One place to answer every gate | The locks of ADR 0013 decision 3 follow one run per session; a session busy with one roadmap's gate holds the other's; out of scope by the grill | high |
| Move the default to `openspec/roadmaps/default.md` | One folder for every roadmap | Breaks every reader of `openspec/roadmap.md`, the project slice and consumer projects at once; the item `split-roadmaps` takes up moving items later | high |
| `after:` scoped to its own roadmap, bare ids only | No new syntax | A change that waits on work of another roadmap could not say so; a bare id would mean different changes in different files | low |
