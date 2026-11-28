<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> multi-roadmaps: a repository holds several named roadmaps (files under `openspec/roadmaps/<name>.md`, each with rounds as phases and items as tasks; `openspec/roadmap.md` stays the default one); `/devkit roadmap <name>` runs that roadmap, with no name the default one; the owner picks the whole roadmap, one round (`round <k>`) or up to `<n>` changes at once, and `stop`; `/devkit status` lists every roadmap with its counts. See the roadmap item for the points the grill must settle.

## Classification

domain=process type=feature flags=[architecture, contract] (strict-assumed; confirmed by the coordinator's session on the owner's delegation of 2026-11-28)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- A named roadmap is the file `openspec/roadmaps/<name>.md`, in the same format `parseRoadmap` (`plugins/openspec/hooks/guard.mjs:1506`) reads today: `## <title>` opens a round, `- [ ] <id> (after: ...)` is an item. `openspec/roadmap.md` stays the default roadmap and is named `default` in every output.
- A roadmap name matches `^[a-z0-9][a-z0-9-]*$`. The words `stop`, `round` and `default`, and a name made only of digits, are not valid file names for a named roadmap; a file under `openspec/roadmaps/` with such a name is shown as invalid by `/devkit status` and never run.
- The command reads `/devkit roadmap [<name>] [round <k>] [<n>|stop]`, in that order. No name runs the default roadmap; `default` also names it. `<n>` keeps today's meaning (1 to 99 places, empty is 1).
- `<k>` is the round label: the text between `Round ` and the first `:` of a `## Round <k>: ...` title, compared without case (labels such as `18c` exist). `round <k>` works on the default roadmap too.
- A round run starts only the items of that round. An item whose `after:` dependency lies outside the round waits until that dependency is archived; the round run never starts an item of another round. A round run ends as a whole run does, when nothing of the round can start and nothing of it runs.
- Each roadmap has its own run file and lock in `<git-common-dir>/devkit/`: the default keeps `roadmap-run.json` and `roadmap-run.lock`; a named roadmap uses `roadmap-run-<name>.json` and `roadmap-run-<name>.lock`. The fields of a run file do not change.
- Runs of two different roadmaps may be under way at once, each in its own session. One session runs one roadmap: the newest `/devkit roadmap` typed in the session names it. A run of the same roadmap typed in another session behaves as a second run of the one roadmap does today.
- Places and load are one shared pool: each run's `<n>` caps the open changes of that run only; the load hold (`load_limit`) reads the one machine's load for every run; the per-machine places of the person's `machines` setting count the changes of every run that occupy that machine.
- `after:` accepts a bare id or `<roadmap>/<id>` (`default/<id>` for the default roadmap). A bare id resolves across every roadmap, since a change id is unique in the repository. A `<roadmap>/<id>` whose roadmap does not exist, or whose roadmap does not hold that id, makes the line blocked with that reason; it is never started.
- An id that appears on lines of two roadmaps is shown blocked on both, naming the other roadmap, and no run starts it.
- `/devkit roadmap <name>` with no file for `<name>` writes no run file and replies with the names of the roadmaps that exist. `round <k>` with no round of that label replies with the labels of that roadmap.
- `/devkit roadmap [<name>] stop` stops only the run of that roadmap.
- The stop hook and the locks of a roadmap run (`roadmapRunOf`, `plugins/openspec/hooks/guard.mjs:1302`) follow the roadmap the session runs; the marker line the roadmap loop prints names the roadmap. A run of one roadmap never holds the session of another.
- A `/devkit project` slice still appends its rounds to `openspec/roadmap.md`; the slice-diff check of `guard.mjs:387-398` stays as is.
- The readers that decide whether a roadmap item is done or tick it read every roadmap: ship-change `tick-roadmap` ticks the line in the roadmap file that holds the id; the archive-record allowlist and the train's allowed files admit that tick in `openspec/roadmaps/<name>.md`; `conduct-check`'s `doneIds` reads every roadmap.
- The change carries a new ADR that amends ADR 0013 decision 4 and its consequence "one roadmap run per repository" (one run per roadmap, a run file per roadmap, one shared pool); ADR 0021 decision 6 is amended only if a field changes.
- How sessions are opened (tickets, `devkit-session`, the start of change sessions) is unchanged: each run uses today's start mechanism.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `named-roadmap-runs-alone`: with `openspec/roadmap.md` and `openspec/roadmaps/alpha.md` each holding a ready item, `/devkit roadmap alpha` starts only the item of `alpha`, and `/devkit roadmap` with no name starts only the item of the default roadmap.
- AC-2 `round-run`: `/devkit roadmap alpha round 2` starts only items of `## Round 2: ...` of `alpha`; an item of another round is never started, and an item of round 2 whose `after:` points outside the round waits until that dependency is archived. `round <k>` also works on the default roadmap.
- AC-3 `round-and-places`: `/devkit roadmap alpha round 2 3` runs up to 3 changes of that round at once; `/devkit roadmap alpha 2` runs up to 2 changes of the whole roadmap at once.
- AC-4 `stop-one-roadmap`: with runs of `alpha` and of the default roadmap under way, `/devkit roadmap alpha stop` stops the `alpha` run and leaves the default run's file unchanged.
- AC-5 `run-file-per-roadmap`: a run of `alpha` writes `<git-common-dir>/devkit/roadmap-run-alpha.json` under the lock `roadmap-run-alpha.lock`; a run of the default roadmap still writes `roadmap-run.json` under `roadmap-run.lock`; neither file is committed.
- AC-6 `shared-pool`: with the load above `load_limit`, starts of both runs are held; with a `machines` setting giving a machine 2 places and each run asking 2, at most 2 changes of the two runs together occupy that machine.
- AC-7 `status-lists-every-roadmap`: `/devkit status` prints one line per roadmap, `default` first, then the named roadmaps by name, each with its name and its done and total item counts; an invalid roadmap file name is listed as invalid.
- AC-8 `cross-roadmap-after`: an item with `after: default/x` waits until change `x` is archived and then may start; `after: beta/x` with no `beta` roadmap, or with `x` not in `beta`, shows the line blocked with the reason and never starts it.
- AC-9 `duplicate-id-blocked`: an id on lines of two roadmaps is shown blocked on both, each naming the other roadmap, and no run starts it.
- AC-10 `unknown-name-or-round`: `/devkit roadmap nosuch` writes no run file and replies with the existing roadmap names; `/devkit roadmap alpha round 9` with no round 9 replies with the round labels of `alpha`.
- AC-11 `hooks-follow-the-roadmap`: the stop hook of a session running `alpha` holds it on `alpha`'s open changes only, and a session running the default roadmap is not held by `alpha`'s run.
- AC-12 `tick-in-named-roadmap`: after the archive of a change listed in `openspec/roadmaps/alpha.md`, the `tick-roadmap` step ticks its line in that file, and the archive pull request's allowlist accepts that edit.
- AC-13 `project-slice-default`: a `/devkit project` slice still appends its rounds to `openspec/roadmap.md` only.
- AC-14 `default-unchanged`: a repository with only `openspec/roadmap.md` behaves as before the change: same run file, same replies to `/devkit roadmap`, `/devkit roadmap <n>` and `/devkit roadmap stop`, and the existing roadmap tests pass.

## Answered by triage

1. [edges] Does `/devkit roadmap <name> stop` stop only that roadmap's run? → yes; the item defines stop per roadmap (source: `openspec/roadmap.md:262`)
2. [project rules] Is an ADR owed? → yes; it amends ADR 0013 decision 4 and its consequence "one roadmap run per repository" (source: `openspec/roadmap.md:262`, `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md:68-104`)
3. [project rules] Is the opening of sessions in scope? → no; the item `roadmap-run-opens-sessions` takes it up after this change (source: `openspec/roadmap.md:263`)

## Questions asked

1. [scope] What may a roadmap name be, and which words are reserved? → kebab-case `^[a-z0-9][a-z0-9-]*$`; `stop`, `round`, `default` and all-digit names are reserved; `default` names `openspec/roadmap.md` (answered by the coordinator's session on the owner's delegation of 2026-11-28)
2. [scope] Does `round <k>` apply to the default roadmap, and what is `<k>`? → yes; `<k>` is the label between `Round ` and `:` of the round's title, compared without case (answered by the coordinator's session on the owner's delegation of 2026-11-28)
3. [scope] May `round <k>` combine with `<n>`, and what of dependencies outside the round? → yes, in the order `[<name>] [round <k>] [<n>|stop]`; an item whose dependency lies outside the round waits until it is archived; other rounds are never started (answered by the coordinator's session on the owner's delegation of 2026-11-28)
4. [end effect] Where do the run file and lock of each roadmap live, and may two runs be under way? → the default keeps `roadmap-run.json`/`.lock`; a named roadmap uses `roadmap-run-<name>.json`/`.lock` in the same folder; two different roadmaps may run at once, one session each (answered by the coordinator's session on the owner's delegation of 2026-11-28)
5. [end effect] How do two runs share places and the load limit? → one shared pool: each `<n>` caps its own run, the load hold and the per-machine places count every run (answered by the coordinator's session on the owner's delegation of 2026-11-28)
6. [end effect] What does `/devkit status` print per roadmap? → one line per roadmap with its name and done/total counts, `default` first, then by name (answered by the coordinator's session on the owner's delegation of 2026-11-28)
7. [edges] May `after:` name `<roadmap>/<id>`? → yes; a bare id resolves across every roadmap; an unknown roadmap or an id missing from it blocks the line with the reason (answered by the coordinator's session on the owner's delegation of 2026-11-28)
8. [edges] An id in two roadmaps? → blocked on both lines, naming the other roadmap; never started (answered by the coordinator's session on the owner's delegation of 2026-11-28)
9. [edges] An unknown roadmap name or round label? → no run file; the reply names the roadmaps or the round labels that exist (answered by the coordinator's session on the owner's delegation of 2026-11-28)
10. [edges] How do the stop hook and the locks learn which roadmap a session runs? → the marker line the roadmap loop prints names the roadmap; the newest typed `/devkit roadmap` names the session's one run; the spelling is the planner's (answered by the coordinator's session on the owner's delegation of 2026-11-28)
11. [project rules] Which roadmap does a `/devkit project` slice append to? → the default `openspec/roadmap.md`; the slice-diff check stays as is (answered by the coordinator's session on the owner's delegation of 2026-11-28)
12. [project rules] Which other readers must see the named roadmaps? → those that decide or tick an item done: `tick-roadmap`, the archive allowlist, the train's allowed files and `conduct-check` `doneIds`; the session-start line, the draft and the CompozyOS loop stay on the default (answered by the coordinator's session on the owner's delegation of 2026-11-28)

## Escalations

- REQUIRES HUMAN DECISION — none open: the new ADR amending ADR 0013 decision 4 is approved with the plan.

## Out of scope

- How change sessions are opened (tickets, `devkit-session`, starting sessions on a typed turn): the items `roadmap-run-opens-sessions` and `helper-conductor`.
- Moving the open items of `openspec/roadmap.md` into named roadmaps (the item `split-roadmaps`).
- The session-start `[devkit] Roadmap:` line, the roadmap draft (`roadmap-loop.mjs draft`) and the CompozyOS `devkit-roadmap` loop: they keep reading the default roadmap only.
- One session running two roadmaps at once.
- A `/devkit project` slice choosing a named roadmap.
