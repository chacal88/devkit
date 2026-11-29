<!-- devkit-stage specs result=passed attempt=1 commit=0a0e155581db762729f5ab7960604b34e588499b -->
# Spec Delta

## ADDED Requirements

### Requirement: A repository holds named roadmaps beside the default one
A named roadmap SHALL be the file `openspec/roadmaps/<name>.md`, read in the format of
`openspec/roadmap.md`, which SHALL stay the default roadmap and be named `default` in every output. A
name SHALL match `^[a-z0-9][a-z0-9-]*$` and SHALL NOT be `stop`, `round`, `default` or only digits; a
file under `openspec/roadmaps/` with any other name, or that cannot be read, SHALL never run. What this
capability says of `openspec/roadmap.md` SHALL hold for the roadmap a run names.

#### Scenario: A named roadmap runs alone
- **WHEN** `openspec/roadmap.md` and `openspec/roadmaps/alpha.md` each hold one ready line and `/devkit roadmap alpha` is typed
- **THEN** only the line of `alpha` is started, and the default roadmap's line is not

#### Scenario: No name runs the default roadmap
- **WHEN** the same project gets `/devkit roadmap` with no name, or `/devkit roadmap default`
- **THEN** only the line of `openspec/roadmap.md` is started

#### Scenario: A file with a reserved or malformed name
- **WHEN** `openspec/roadmaps/` holds `stop.md`, `round.md`, `default.md`, `12.md` and `Beta.md`
- **THEN** no command runs any of them, and `/devkit status` lists each as invalid

#### Scenario: A repository without named roadmaps
- **WHEN** a project has `openspec/roadmap.md` and no `openspec/roadmaps/` folder
- **THEN** `/devkit roadmap`, `/devkit roadmap <n>` and `/devkit roadmap stop` reply, write and start what they did before this change, and a word that is no number and no `stop` gets the reply it got before

### Requirement: The roadmap command names a roadmap and a round
`/devkit roadmap` SHALL read `[<name>] [round <k>] [<n>|stop]` in that order; `<n>` keeps its meaning.
`<k>` SHALL be a round label, the text between `Round ` and the first `:` of a `## Round <k>: ...` title,
compared without case; every round with that label belongs to it. With a named roadmap present, a name
with no file, or a label no round has, SHALL write nothing, start nothing and be answered with the
names, or that roadmap's labels, that exist.

#### Scenario: A round and a number
- **WHEN** `/devkit roadmap alpha round 2 3` is typed and round 2 of `alpha` holds four ready lines
- **THEN** three changes of round 2 are started and the fourth stays in the queue

#### Scenario: A number for a whole named roadmap
- **WHEN** `/devkit roadmap alpha 2` is typed and `alpha` holds three ready lines in two rounds
- **THEN** two changes of `alpha` are started, in the order of its file

#### Scenario: An unknown roadmap
- **WHEN** `openspec/roadmaps/alpha.md` exists and `/devkit roadmap nosuch` is typed
- **THEN** no run file is written, nothing starts, and the reply names `nosuch` and lists `default` and `alpha`

#### Scenario: An unknown round
- **WHEN** `alpha` has rounds labelled `1` and `2` and `/devkit roadmap alpha round 9` is typed
- **THEN** no run file is written, nothing starts, and the reply names round 9 and lists the labels `1` and `2`

#### Scenario: A label compared without case
- **WHEN** the default roadmap has `## Round 18c: live checks` and `/devkit roadmap round 18C` is typed
- **THEN** the run is the run of that round of the default roadmap

### Requirement: A round label has one form
A round label SHALL be a letter or a digit followed by letters, digits, `_`, `.` or `-`. A round whose
title text before the first `:` is not such a label SHALL have no label: it SHALL belong to no round run
and be listed among no labels, and a typed label of another form SHALL be answered as an invalid word.

#### Scenario: A round title with no label
- **WHEN** `alpha` has `## Round 1: a` and `## Round 2/3: b` and `/devkit roadmap alpha round 9` is typed
- **THEN** nothing starts, and the reply lists the label `1` only

#### Scenario: A malformed label typed
- **WHEN** `/devkit roadmap alpha round 2/3` is typed
- **THEN** no run file is written, nothing starts, and the reply is the one a word that is no number and no `stop` gets

### Requirement: A round run starts only the items of its round
A run given `round <k>` SHALL start only lines of that round. A line of the round whose `after:` names a
change outside it SHALL wait until that change is archived; no line of another round SHALL ever be
started or counted by that run. The run SHALL end as a whole run does, when nothing of the round can
start and nothing of it runs.

#### Scenario: Another round is never started
- **WHEN** a run of `alpha round 2` is under way and round 3 of `alpha` holds a ready line
- **THEN** that line is never started by the run

#### Scenario: A dependency outside the round
- **WHEN** a line of round 2 names `after: a`, `a` is a line of round 1 not yet archived
- **THEN** the line waits for `a`, `a` is not started by the run, and the line starts once `a` is archived

#### Scenario: The round is done
- **WHEN** every line of round 2 is archived while round 3 still has unticked lines
- **THEN** the run ends as done

#### Scenario: A round of the default roadmap
- **WHEN** `/devkit roadmap round 2` is typed in a project whose default roadmap has a round labelled `2`
- **THEN** only that round's lines of `openspec/roadmap.md` are started

### Requirement: Each roadmap's run keeps its own bookkeeping
The run of the default roadmap SHALL keep `roadmap-run.json` under `roadmap-run.lock` in
`<git-common-dir>/devkit/`; the run of a named roadmap SHALL keep `roadmap-run-<name>.json` under
`roadmap-run-<name>.lock` in the same folder, with the same fields. Runs of two roadmaps MAY be under way
at once, one session each. `/devkit roadmap [<name>] stop` SHALL stop only that roadmap's run.

#### Scenario: The file of a named run
- **WHEN** `/devkit roadmap alpha` starts a run
- **THEN** `<git-common-dir>/devkit/roadmap-run-alpha.json` is written under `roadmap-run-alpha.lock`, `roadmap-run.json` is not written, and no file of the run is in a commit

#### Scenario: The file of the default run
- **WHEN** `/devkit roadmap 2` starts a run
- **THEN** `roadmap-run.json` is written under `roadmap-run.lock`, as before this change

#### Scenario: Stopping one roadmap
- **WHEN** runs of `alpha` and of the default roadmap are under way and `/devkit roadmap alpha stop` is typed
- **THEN** `alpha`'s run is stopping and the default run's file is byte for byte what it was

#### Scenario: A change session finds its own run
- **WHEN** a change session started by the run of `alpha` asks for its next step, its place or its wait
- **THEN** it reads and writes `roadmap-run-alpha.json` only

### Requirement: The loop's commands act on the run they name
The loop's `next`, `check` and `hold` SHALL act on the run their `--roadmap <name>` names, the default
run when it is absent, and `next` and `check` on the round their `--round <k>` names. A roadmap that does
not exist, or a label no round of it has, SHALL be a usage error (exit 3) that writes no run file. A call
without `--roadmap` in a session whose newest run line names a named roadmap SHALL be the same usage
error, naming the missing flag, and SHALL never act on the default run.

#### Scenario: A forgotten roadmap flag
- **WHEN** the coordinating session's newest run line is `devkit-roadmap: alpha 2` and it runs the loop's `next` without `--roadmap`
- **THEN** the call exits 3 naming `--roadmap`, and neither `roadmap-run.json` nor `roadmap-run-alpha.json` changes

#### Scenario: No flag in a default run
- **WHEN** the coordinating session's newest run line is `devkit-roadmap: 2`, or it has no run line, and it runs the loop's `next` without `--roadmap`
- **THEN** the call acts on the default run as before this change

#### Scenario: An unknown roadmap or round on the loop's commands
- **WHEN** `next`, `check` or `hold` is given `--roadmap nosuch`, or `next` or `check` is given `--roadmap alpha --round 9` and `alpha` has no round 9
- **THEN** each call exits 3 and writes no run file

### Requirement: The runs of different roadmaps share one pool
Each run's number SHALL cap only that run's changes. The hold for the load SHALL apply to every run. A
machine listed in the person's machines setting SHALL be filled by the changes of every run together up
to its places, and the machine with the fewest open changes SHALL be counted over every run.

#### Scenario: A loaded machine holds both runs
- **WHEN** runs of `alpha` and of the default roadmap each have a ready line, a free place, and the load is above the limit
- **THEN** both starts are held

#### Scenario: The places of a listed machine
- **WHEN** the machines setting gives `avel` 2 places and the runs of `alpha` and of the default roadmap each ask 2
- **THEN** at most 2 changes of the two runs together hold a place on `avel`, and the next one waits for a place

#### Scenario: Each number caps its own run
- **WHEN** the run of `alpha` has the number 1 with one change open, and the default run has the number 2 with none open
- **THEN** the default run may start two changes while `alpha` starts none

### Requirement: A dependency may name another roadmap
An `after:` entry SHALL be a bare id, resolved in every roadmap, or `<roadmap>/<id>`, `default/<id>`
naming the default. A `<roadmap>/<id>` whose roadmap does not exist, or does not list that id, SHALL show
its line blocked with that reason, and no run SHALL start it.

#### Scenario: A dependency on the default roadmap
- **WHEN** a line of `alpha` names `after: default/x` and `x` is a line of `openspec/roadmap.md`
- **THEN** the line waits while `x` is not archived, and may start once it is

#### Scenario: An unknown roadmap
- **WHEN** a line of `alpha` names `after: beta/x` and no `openspec/roadmaps/beta.md` exists
- **THEN** the line is shown blocked saying roadmap `beta` does not exist, and it is never started

#### Scenario: An id the roadmap does not list
- **WHEN** a line of `alpha` names `after: beta/x`, `beta` exists and lists no `x`
- **THEN** the line is shown blocked saying `beta` does not list `x`, and it is never started

### Requirement: An id on two roadmaps is blocked on both
A change id SHALL be unique in the repository. An id on lines of two roadmaps SHALL be shown blocked on
each, naming the other roadmap, and no run SHALL start it; a change of that id already open SHALL be left
as it is.

#### Scenario: The same id on two roadmaps
- **WHEN** `openspec/roadmap.md` and `openspec/roadmaps/alpha.md` both list `x`
- **THEN** the run of each roadmap shows `x` blocked naming the other roadmap, and neither run starts it

### Requirement: The status command lists every roadmap
When at least one named roadmap file exists, `/devkit status` SHALL print, before the board, one line per
roadmap, `default` first when `openspec/roadmap.md` exists, then the named ones by name, each with its
name and its done and total line counts, an invalid file listed as invalid. With no named roadmap file
the output SHALL be what it was before this change.

#### Scenario: Two roadmaps
- **WHEN** the default roadmap has 40 lines of which 12 are archived or ticked, and `alpha` has 3 lines of which none is done
- **THEN** the first lines read the default roadmap with 12 of 40 done, then `alpha` with 0 of 3 done, then the board of the default roadmap as before

#### Scenario: An invalid file
- **WHEN** `openspec/roadmaps/` also holds `Beta.md`
- **THEN** a line names `Beta.md` as invalid, after the named roadmaps

#### Scenario: Only the default roadmap
- **WHEN** the project has no file under `openspec/roadmaps/`
- **THEN** `/devkit status` prints what it printed before this change

### Requirement: A project slice appends to the default roadmap only
A `/devkit project` slice SHALL append its rounds to `openspec/roadmap.md` and to no named roadmap, and
its check of that file SHALL be unchanged.

#### Scenario: A slice in a repository with named roadmaps
- **WHEN** a slice's roadmap record passes in a project that holds `openspec/roadmaps/alpha.md`
- **THEN** its rounds are appended to `openspec/roadmap.md`, and `openspec/roadmaps/alpha.md` is unchanged
