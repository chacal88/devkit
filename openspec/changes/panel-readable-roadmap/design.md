<!-- devkit-stage design result=passed attempt=4 commit=9459c35a00d98fe3850df69bc1e85d27572e967d -->
# Design

- Change: `panel-readable-roadmap` · Date: 2026-12-28 · Owner: the repository owner
- PRD / tech spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [mockup.md](mockup.md), [decisions.md](decisions.md))
- Plan base: `origin/main` at `116aa349`, plus the open commit `9e83114e`

Line numbers below are of the plan base and are for the reader; the tasks name functions.

## Context

See [proposal.md](proposal.md), "Why". What the code does today:

- `classifyLines` (`plugins/openspec/hooks/roadmap-loop.mjs:177`) gives each line one class, first match
  wins: archived or archived-unticked, ticked, open or previous, elsewhere, blocked, unresolved, waiting,
  ready. `open` is tested before `elsewhere`, and `collectRoadmap` (`:758`) already leaves an id of `open`
  out of `elsewhere`; so a worktree here hides the claim.
- `boardPlaces` (`:449`) places every line for both boards. `boardJsonOf` (`:528`) prints `name`, `file`,
  `archived`, `total`, `places`, `rounds`, `groups` and `outsideLines`; `outsideJsonOf` (`:573`) prints the
  changes no roadmap lists.
- `parseRoadmap` (`plugins/openspec/hooks/guard.mjs:2523`) reads a line with one regular expression per
  file line and returns `{ id, done, after, text, notes }`; what stands before the first `## ` is ignored.
- The pane reads the board through `parseBoard` (`plugins/panel/hooks/model.ts:98`), which drops
  `outsideLines`, and shows `total` less `archived` as what is left (`text.ts`, `roadmap.count`).

Board and files at the plan base (`status --board --lang pt-BR`, exit 0, against
`grep -c '^- \[ \]'` and `grep -c '^- \[x\]'` of each file):

| Roadmap | Unticked | Ticked | Total | Archived | Ticked, no archive | "Left" today |
| --- | --- | --- | --- | --- | --- | --- |
| `default` | 1 | 73 | 74 | 69 | 4 | 5 |
| `compozy` | 0 | 5 | 5 | 4 | 1 | 1 |
| `coordinator` | 9 | 92 | 101 | 53 | 39 | 48 |
| `panels` | 3 | 14 | 17 | 11 | 3 | 6 |
| `suite` | 0 | 21 | 21 | 12 | 9 | 9 |
| `train` | 0 | 111 | 111 | 105 | 6 | 6 |

62 lines are ticked with no archive; none is archived without its tick, and none is on the previous script.

## Goals / Non-Goals

**Goals:** the criteria of [proposal.md](proposal.md), with the board as the pane's only source and a small
diff in `roadmap-loop.mjs`.

**Non-Goals:** editing `parseRoadmap`, `classifyLines` or any run decision; a title in `/devkit status`; a
check that a title or a translation exists.

## The ADR sentences this plan relies on

| Record | Sentence | This change |
| --- | --- | --- |
| ADR 0042 decision 2 | "the pane parses neither the text board nor a roadmap file nor a run file, and the roadmap panel makes this one read" | Inside it: titles, sentences and texts arrive on the board |
| ADR 0042 decision 2 | "One classifier feeds the text board and the JSON board, so a change sits in the same group in both" | Inside it: a roadmap line's placing changes once, for both; a change no roadmap lists stays in the outside block of both, and only the JSON row says its machine (D-5) |
| ADR 0042 decision 2 | "so a row's state entry and the state command's entry for that change are equal" | Outside it for a change claimed elsewhere with a worktree here; amended by ADR [panel-readable-roadmap] decision 5 |
| ADR 0042 decision 1 | "The pane draws who acts, the stage dots and the stage count from that entry alone" | Amended by decision 6: the roadmap panel draws the stage and its count, from that entry, when unfolded |
| ADR 0039 decision 1 | "in the format `parseRoadmap` reads today" | Amended by decision 3; `parseRoadmap` itself is not edited |
| ADR 0056 decision 3 | "with no press and no Open link" | Amended by decision 6: a press that unfolds, still no Open |
| ADR 0056 decision 3 | "The Now box, the counts, the line of who owes the next action and the band count only the states of this clone's rows, so a remote line never counts as waiting for the owner" | Amended by decision 6: the banner replaces the first three and counts a remote line as in progress, never as waiting for the owner; the band is unchanged |
| ADR 0059 decision 11 | "`state.title`, the board, the state command, the status line and the panels are unchanged" | Amended for the roadmap panel's label only |
| ADR 0020 decision 1 | "The branches on `origin` are the one record of which change is open where" | Inside it: the claim decides the machine |
| ADR 0010 decision 2 | a line starts when its `after:` dependencies are archived | Inside it: `left` and titles decide nothing |
| ADR 0049 decision 1 | "The replaced pieces are deleted, not deprecated." | Applied to the roadmap panel's replaced pieces (D-10) |
| ADR 0056 decision 2 | what `state` a row open on another machine carries: that machine's answer, else null | Inside it for the state; which row counts as open there is ADR [panel-readable-roadmap] decision 5 |
| ADR 0003, Decision | "no changed file that an owner-approved retro proposal does not name (exempt: `openspec/changes/**`, `openspec/roadmap.md`, the version manifests, CHANGELOG and the generated catalog)" | Outside the exemption: the data files are not in the list, and the list is not widened (D-3) |
| ADR 0039 decision 8 | "the archive pull request's file rule (ADR 0003) and the train's allowed files admit that tick in `openspec/roadmaps/<name>.md` as they admit `openspec/roadmap.md`" | Inside it for the leads, which are in those files; `titles.<lang>.json` is not one of them |

ADR 0042's rejected alternatives include the pane parsing roadmap files; this plan does not do it.

## Decisions

### D-1 The count: `left`

`left` is the number of lines not ticked in the roadmap file: the entries of `classifyLines`' result whose
`done` is false. An id a file repeats counts at its first line, as `total` counts it today; no file repeats
one now. The pane draws `left` as it comes and never subtracts. By kind of line:

| Kind | Class | In `left` | Where the panel draws it |
| --- | --- | --- | --- |
| ticked and archived | `archived` | no | delivered row |
| ticked, no archive folder | `ticked` | no | `entregues sem registro próprio`, and in the delivered number |
| archived, unticked | `archived-unticked` | yes | open lines, and `arquivada, falta marcar a linha` |
| open in a checkout | `open` | yes | open lines |
| claimed by another machine | `elsewhere` | yes | open lines |
| waiting | `waiting` | yes | open lines |
| stuck | `blocked`, `unresolved`, or an open one that stopped | yes | open lines |
| ready | `ready` | yes | open lines |
| begun under the previous script, unticked | `previous` | yes | open lines, and `começada no roteiro anterior` |

A ticked line whose change is still unfinished here has the class `ticked` and is counted as delivered, since
the file says so. *Rejected:* `total - archived` with every odd line ticked or archived by hand; the ADR's
first alternative says why.

The text `/devkit status` keeps its counts (`DONE_CLASSES`, `:2958`, already counts a ticked line as done).

### D-2 The names in the roadmap file

A line's **lead** is a bold at the start of its text; the roadmap's lead is the same at the start of one line
before the first `## `:

```markdown
**Panel.** The devkit side panel: what it shows and how long it takes to load.

## Round 40: ...
- [ ] board-read-live-pane (after: x) — **The board takes almost a minute to load.** found by ...
```

The rule, for both: the text starts with `**`; the title is what stands before the next `**`, with its white
space collapsed, trimmed, and one final `.` or `:` dropped; the rest, trimmed, is the line's text or the
roadmap's sentence. When there is no next `**` on that line, or nothing is left between the two, there is no
lead and the text is what the file has. For a roadmap, the first line before the first `## ` that has a lead
wins. A title is cut at 120 characters and a sentence or a description at 400, the cut ending in `…`.

The lead is on the line's own physical line, so there is no multi-line form and no half of a title in a diff:
a reader that takes one line takes the whole title. A bold that opens on the line and closes on a note is no
lead. No line at the plan base starts its text with `**`, so no line gains a title by accident.

**Readers.** `item.text` keeps the lead, so each reader below reads what it read plus the bold words:

| Reader | What it takes | Effect of a lead |
| --- | --- | --- |
| `guard.mjs#parseRoadmap`, `#readRoadmap`, `#listRoadmaps`, `#crossProblems`, `#roadmapReport` | id, tick, `after:`, text, notes; the session report prints ids | none |
| `roadmap-loop.mjs#classifyLines` and its callers | id, tick, `after:`; carries text and notes | none on classes |
| `roadmap-loop.mjs#requestOf`, used by the start of a line, by its helper's message and by the CompozyOS start | text and notes, as the request of the change a run opens | the request starts with the title in bold; no word is lost |
| `change-loop.mjs`, `run-file.mjs` | ids and rounds through the same functions | none |
| `project-loop.mjs` | appends rounds and compares ids | none |
| `deliver-check.mjs#roadmapFacts` and its `tick-roadmap` step | ids and ticks, and the file's line as it stands, printed as the line to tick | the printed line holds the bold words; only the tick mark is changed |
| `scripts/check.py` | every Markdown file's language and links | the leads are in English |
| Test helpers that write or parse roadmap text: `test-fixtures.mjs`, `roadmap-loop-upfront-fixtures.mjs`, `roadmap-named-fixtures.mjs`, `change-loop-remote-state-fixtures.mjs`, `delivery-train-fixtures.mjs`, `project-loop-fixtures.mjs`, `deliver-check-fixtures.mjs`, `deliver-check-archive-fixtures.mjs`, `delivery-row-fixtures.mjs`, `roadmap-loop-fixtures.mjs` | their own fixture text, with no lead | none |
| Tests that read `openspec/roadmap.md` itself: `change-loop-compozy`, `change-loop-post-merge`, `change-loop-remote-state-budget`, `guard` (`.test.mjs`; the map's four entries) | `change-loop-remote-state-budget.test.mjs` pins the `jira-entry-live` line up to its `after:` | none: the lead comes after it |

*Rejected:* a separate field line under the item (a note): a run's request would carry a `title:` note, and a
diff could hold one without the other. A front matter block: `parseRoadmap` ignores it, but every project's
reader of a roadmap would have to learn a second syntax.

### D-3 The data file of a language

`openspec/roadmaps/titles.<lang>.json`, `<lang>` being `pt-BR` or `en` as `--lang` normalizes it:

```json
{
  "version": 1,
  "roadmaps": {
    "panels": {
      "name": "Painel",
      "about": "O painel lateral do devkit: o que ele mostra e quanto demora para carregar.",
      "lines": {
        "board-read-live-pane": { "title": "...", "description": "..." }
      }
    }
  }
}
```

The default roadmap's key is `default`. `listRoadmaps` takes only `.md` files of the folder, so the file is
never a roadmap nor an invalid one. `titles.en.json` holds descriptions, and no `name` or `title`: those are
in the roadmap files.

What the board prints, first match wins: a **title** is the data file's, else the lead's, else null; a
**description** is the data file's of the language asked for, else null; a roadmap's **title** and **about**
are the data file's, else the lead's, else null. A null title is drawn as the id, a null roadmap title as the
roadmap's name.

Nobody validates the file at a gate (ADR [panel-readable-roadmap] decision 4). Hostile values:

| Value | Read as |
| --- | --- |
| file missing, a folder in its place, unreadable, empty, not JSON | absent |
| the root, `roadmaps`, a roadmap, `lines` or a line that is no object (an array, null, a text) | that part absent |
| `version` other than 1 | absent |
| a title, name, description or sentence that is no text, or is only white space | that value missing |
| a text with line breaks or tabs | white space collapsed to one space |
| a text over the limit of D-2 | cut with `…` |
| a key such as `__proto__` or `constructor`, or a line id of that name | looked up as an own key only |
| an id or a roadmap no roadmap file holds; an id under another roadmap | not read |

A line a retro adds later: its author may write the lead in the roadmap file, which the archive pull request
may change. The data file is not in that pull request's exempt list, so the line shows its English title until
a change writes the translation, or an approved retro proposal names the data file. A line with no lead shows
its id.

### D-4 The board's keys

Per roadmap, added after `total` and at the end: `left` (number), `title` and `about` (text or null), and
`openLines`, one `{ id, title, description, text }` per line `left` counts, in file order, so
`openLines.length` equals `left`. `text` is the item's text without its lead, then its notes on the next line
when it has any; it is `""` when both are empty. `name` stays the id of the roadmap.

Each row of `outside` gains `lastCommit`: `"YYYY-MM-DD"` or null. It is the day in the committer's own zone of
the commit the ref `refs/remotes/origin/<id>` holds, read with one local `git cat-file -p` through the pack's
git seam, for a row with no checkout here or away by D-5; null for a row placed here, and on any
failure. The committer line is looked for before the commit's first empty line, so a message quoting one is
not read. `git log` is not used because the suite's fake git refuses its date formats, and
`scripts/git-fake.mjs` is a shared helper this change does not edit.

`version` stays 1. An older pane ignores the new keys.

### D-5 A change another machine claims

**The rule.** An unfinished change of this clone is *away* when its claim on `origin` was read, names a
machine, that name is not this machine's, and no run file of this clone lists it in `occupied`. It is a pure
function of `board-reads.mjs`, given the claim, this machine's name and the ids the run files hold:

| Case | Away |
| --- | --- |
| claim names another machine, no place here | yes |
| claim names this machine | no |
| claim with no machine, or an empty one | no |
| no claim read | no |
| claim names another machine **and** a run file holds a place, on this roadmap or another | no: the held place wins |
| claim names another machine and the run file is missing, broken or cannot be listed | yes |
| change not unfinished here | no: it is `elsewhere` already |

A run file that cannot be read holds no place: `run-file.mjs#readRun` reads it as an empty run, and
`runFiles` leaves it out of its list, with no error either can report. So the claim wins there. This is not
detected on purpose: only the two status boards ask the rule, so no run loses a change it drives, and the
board's every other fact of that run is lost in the same way.

**Where the claim comes from.** No read is added: no `gh` call, no `git ls-remote`, no machine asked.

| Change | Board | Claim read today | When the branch's ref here is missing or not current |
| --- | --- | --- | --- |
| a line of any valid roadmap | JSON | `sharedReads`, `claims` | read through `gh`, as today; the machine it names moves the row |
| a line of any valid roadmap, in a project with `openspec/roadmap.md` | text | `collectRoadmap`'s own `remoteClaims` | the same |
| the same line, in a project with named roadmaps and no `openspec/roadmap.md` | text | none: `collectRoadmap` answers "no roadmap" before it reads a claim | not away: the reply is today's |
| a change no roadmap lists | JSON | `sharedReads`, `outsideClaims`, offline | not read: not away |
| a change no roadmap lists | text | none | not away: the row is today's |

Through `gh`, a branch past the limit of branches or of time, or whose call failed, gives no machine: not away.
With `origin` unreachable there is no claim: nothing is away.

**Which board shows what.** A roadmap line that is away is in progress on the claim's machine on the JSON
board, and on the text board of a project that has `openspec/roadmap.md`. Without that file the text of
`/devkit status` is the canonical "no roadmap" reply, which lists each unfinished change with where it stopped,
also when named roadmaps are valid: that reply stays as it is, and only the JSON board, which the panel draws,
moves the row. Moving it in the text too would change that reply and add a claim read before it.
A change no roadmap lists moves only in the JSON board's `outside` key, where the panel draws it; the text of
`/devkit status` lists it under "Outside the roadmap" with where it stopped, as today. Giving the text its
claim would add a network read to it. With no valid roadmap neither board reads a claim: the text lists the
unfinished changes with where they stopped, `roadmaps` and `outside` are empty, and nothing moves.

**Where it applies.** `collectRoadmap` gains the option `claimsPlace`, false by default. With it, an away line
leaves `open` and `unfinished` as the board reads them and joins `elsewhere`, so `classifyLines`, unedited,
gives it the class it has on a machine with no worktree. No next action is read for it. `statusBoard` and
`statusCmd` pass it; nothing else does. For a change no roadmap lists `collectRoadmap` changes nothing:
`outsideJsonOf` gets the away ids from `statusBoard` and draws those rows among the far ones. The claims
handed on as `f.claims` stay as they are, since the text board counts them on its machine rows.

| Command that reaches `collectRoadmap` or `classifyLines` | Behaviour |
| --- | --- |
| `status --board` | changes: the row is in progress on the claim's machine |
| `status` (the text) | with `openspec/roadmap.md`, changes for an away roadmap line only; without it, unchanged: "Under way", `open on <machine>` or that machine's answer |
| `status --json` (the probe) | unchanged: it does not use `collectRoadmap` |
| `next`, the run, `conduct`, the stop decision, the helper commands, the CompozyOS run | unchanged: no option, so places, declared ends, starts and drives are the same |

Side effects on the text board, stated for approval: its count of open changes drops by such a line, the
other rows name this machine (as they do whenever another machine holds a change), a line held only by that
change's place may read "ready to start", and an away line of another roadmap keeps its roadmap's name with
`open on <machine>`. ADR 0056 is the newest record of `status --board`; its decision 2 gives the row's state.

*Rejected:* testing `elsewhere` before `open` in `classifyLines`: a run would stop driving a change it holds.
*Rejected:* reading the unlisted claims for the text too: one more `git ls-remote` for each `/devkit status`.

### D-6 The rows of 2026-12-24

| Row | Cause | Verdict |
| --- | --- | --- |
| `item-sessions-other-machines`, drawn as open here | Its claim names another machine, and a worktree of it is here, in flight on its own branch (the local branch is ahead of this clone's `origin` ref, with commits of 2026-12-28); the claim is not consulted | Defect, fixed by D-5 |
| `delivery-merge-hold` | An unmerged branch with its change folder, claimed by this machine, with no checkout here; last commit 2026-11-24 | By design; "open on" said more than the board knows |
| `selective-tests-by-map` (2026-11-26), `release-merge-live-check` and `roadmap-live-checks` (2026-11-27), `lite-plan-digest-ignores-ticks` (2026-12-08) | The same, claimed by another machine | By design |
| The unfinished change of this clone that no roadmap lists (this one, today) | Its id is no line's id | By design |

The rows by design now explain themselves: `branch sem mescla · <machine> · parado desde <date>` under one
line that says why they are there. Deleting the branches is the owner's.

### D-7 The pane's state and the choice

- A new action `{ kind: 'pick', name }` and a new atom `picked` (a roadmap's name or null), beside `shown`,
  `unfolded` and `detail` in `register.tsx`. A press on a choice writes `picked`; opening the pane sets it to
  null. Nothing is written outside `$.state`.
- `picked` holds over a refresh and a failed board read, and goes back to null when the pane is opened again or
  when a board that was read no longer lists its roadmap, so the roadmap's return does not bring the pick back.
  `register.tsx#readOnce` clears it, right after it stores the view of that read; `selectedOf` stays pure.
- The selection is computed at each drawing, first match wins: `picked`, when the board has it; the first
  roadmap that lists the session's change (among its groups, `openLines` or `outsideLines`); the first choice
  with `left` over 0; `default`; the first choice.
- The choices are in descending `left`, ties in the board's order. The mock draws the three at zero as Testes,
  Entregas, CompozyOS; the rule gives CompozyOS, Testes, Entregas.
- Unfolded rows stay in `unfolded`, by the keys `line:<roadmap>:<id>`, `outside:<id>`, `ticked:<roadmap>`,
  `archived-unticked:<roadmap>`, `previous:<roadmap>` and `archived:<roadmap>`.
- `/devkit-panel status roadmap` and, with the roadmap panel shown, `/devkit-panel status` and the `status`
  tool print the same rows: the banner, one line with every choice and its count, the selected roadmap, the
  outside block, help and footer.
- `/devkit-panel status roadmap <name>` prints the same rows with that roadmap in the place of the selected one,
  its choice with `⌄`. The name is the board's `name` (`default`, `panels`), not the drawn one. It writes no
  atom and runs nothing, so the pane stays as it was. By case, first match wins:

  | Words after `status` | Answer |
  | --- | --- |
  | a name after a word other than `roadmap`, or a word after the name | the usage line, now `/devkit-panel [status [roadmap [<name>]\|change\|stage\|help]]` |
  | `roadmap <name>`, nothing read yet, no board in the last read, or a board that lists no roadmap | what `status roadmap` answers there; with no roadmap, the screen that says so |
  | `roadmap <name>`, the board has it | the screen of that roadmap |
  | `roadmap <name>`, the board has not | one line: `Nenhum roadmap se chama “<name>”. Os deste projeto: default, beta.` / `No roadmap is called “<name>”. This project has: default, beta.`, the name cut at 40 characters |

### D-8 The screen, element by element

In drawing order; labels are `pt-BR` / `en`. *n* is a number.

| # | Element of [mockup.md](mockup.md) | Row kind | Text |
| --- | --- | --- | --- |
| 1 | Title and refresh | `title`, its button no longer `plain` | `devkit · roadmaps`; `› Atualizar` / `› Refresh` |
| 2 | Read error, invalid files, no roadmap | as today | as today; a line's own state error stays right above that line |
| 3 | Banner | `box` with one `text` | D-9 |
| 4 | Choices | new `choices` | `› Painel 3`, the selected `⌄ Coordenação 9` |
| 5 | Sentence, when there is one | `text` | the board's `about` |
| 6 | Count and file | `heading`, `right` the file's name | `Faltam 9 de 101` / `9 left of 101`; `Falta 1 de 74` / `1 left of 74`; `Tudo entregue · 21 de 21` / `All delivered · 21 of 21`; with a total of 0 `Nenhuma linha ainda` / `No line yet` |
| 7 | Nothing open | `caption` | `Nada em aberto neste roadmap.` / `Nothing open on this roadmap.` |
| 8 | Open lines | new `press`, its state under it | title or id; the words below |
| 9 | Unfolded line | `text`, `caption`, `press` | description; `Etapa: <title> · 2 de 15 etapas feitas` / `Stage: <title> · 2 of 15 stages done`, the phase after the title when known; `› Abrir a change` / `› Open the change`; `Texto completo da linha:` / `Full text of the line:` and the text, both left out when `text` is `""`; `id: <id>` |
| 10 | Ticked with no archive | `press`, then `caption` rows | `38 entregues sem registro próprio`, `1 entregue sem registro próprio` / `38 delivered with no record of their own`, `1 delivered with no record of its own` |
| 11 | Archived, unticked | the same | `1 arquivada, falta marcar a linha`, `2 arquivadas, falta marcar a linha` / `1 archived, its line not ticked yet`, `2 archived, their lines not ticked yet` |
| 12 | Previous script | the same | `1 começada no roteiro anterior`, `2 começadas no roteiro anterior` / `1 begun under the previous script`, the same with 2 |
| 13 | Delivered | `press`, then `caption` rows | `Ver as 92 já entregues`, `Ver a 1 já entregue` / `See the 92 delivered`, `See the 1 delivered` |
| 14 | Outside block | `heading`, `caption`, then `press` or a plain `line` | `Fora dos roadmaps` / `Outside the roadmaps`; `Changes começadas que nenhum roadmap lista: o branch existe e ainda não foi mesclado.` / `Changes begun that no roadmap lists: the branch exists and is not merged yet.` |
| 15 | Help | `press`, `right` its hint | as today |
| 16 | Footer | `foot` | as today |

Rows 5, 7 and 10 to 14 are drawn only when they have something to say. No round, no group heading and no
empty group is drawn.

**State words of an open line**, first match wins, and the order the lines are drawn in (file order inside each):

| Order | When | Words |
| --- | --- | --- |
| 6 | its kind in `outsideLines` is `previous` | `começada no roteiro anterior` / `begun under the previous script` |
| 6 | its kind is `archived-unticked` | `arquivada, falta marcar a linha` / `archived, its line not ticked yet` |
| 2 | in progress with a machine | `em andamento · <machine>` / `in progress · <machine>` |
| 1 | in progress here and its state waits for the owner (`whoActs`) | `espera você` / `waits for you` |
| 2 | in progress, `machine` null, `state` null | `em andamento` / `in progress` |
| 2 | in progress here | `em andamento · esta máquina` / `in progress · this machine` |
| 3 | stuck | `travada: <reason>` / `stuck: <reason>` |
| 4 | ready | `pronta para começar` / `ready to start` |
| 5 | waiting | `esperando “<title>”` / `waiting for “<title>”`: the awaited line's title on any roadmap, else the id the board gives |
| 6 | in no group and in no `outsideLines` row: its change ended as archived and this clone's default branch does not have the archive yet (the last branch of `boardPlaces`) | `arquivamento em andamento` / `being archived` |

An outside row: with `machine` or `lastCommit` it is a plain `line`,
`branch sem mescla · <machine> · parado desde <day>` / `branch not merged · <machine> · no commit since <day>`,
each part dropped when unknown. The day is `24/11` / `Nov 24`, with the year (`24/11/2026` / `Nov 24, 2026`) when
it is not the year of the pane's clock. With neither, its state tells a row of this clone, first match wins:

| `machine` and `lastCommit` null, and | Row |
| --- | --- |
| the board's row has a state, or the pane's own read of that change gave one | a `press` with the words below, that unfolds to stage, id and, when the pane holds the state, Open |
| neither: a change of this clone whose next step could not be read, one of this clone begun under the previous script, or a far one whose claim names no machine and whose day cannot be read | a plain `line`: the id over `em andamento` / `in progress`, in the tone `running` that `roadmap-panel.ts` gives these words on a press today (`quiet` stays the unmerged line's), with no press, also when its key is in `unfolded` |

The words of the first, first match wins: `arquivada` / `archived` for an `archived` state; `espera você` /
`waits for you`, tinted, when the state waits for the owner (`whoActs`: `waiting-for-owner` or `blocked`);
`em andamento · esta máquina` / `in progress · this machine`; and `em andamento` alone when the board's row has a
state and the pane's own read of the change failed with no earlier answer. A state error is drawn right above
either form.

The delivered row's number is the archived ids that are not `archived-unticked` plus the `ticked` lines. It
unfolds to `n com change arquivada:` / `n with an archived change:`, the first 20 archived ids, `… e n mais`,
and, when there are ticked ones, `As outras n estão na linha “sem registro próprio”.` / `The other n are on
the row “no record of their own”.`

The explanations of rows 10 to 12, unfolded: `Contam como entregues: estão marcadas no roadmap, mas nenhuma
change arquivada tem esse nome (por exemplo, foram feitas dentro de outra).`; `A change já foi arquivada, mas
a linha segue em aberto no arquivo do roadmap; por isso ainda conta em “Faltam”.`; `Foi começada com o
processo antigo do devkit e termina por ele.` In English: "They count as delivered: ticked on the roadmap, but
no archived change has that name (done inside another one, for example)."; "The change is archived, but its
line is still open in the roadmap file, so it still counts as left."; "It began with devkit's older process
and ends by it."

A state entry that carries no readable stage draws no stage line. A roadmap with no `left` (an older
devkit-openspec) makes the panel draw `text.noBoard`'s line in place of rows 4 to 13.

**A machine nobody names.** The board prints `machine` null for a change of this clone and for a line open
elsewhere whose claim names no machine; today the pane draws both as local. The two differ in one thing: the
second never has a state, since there is no machine to ask. So with `machine` and `state` both null the line
says only `em andamento` and has no Open. A change of this clone whose state could not be read reads the same;
the pane cannot tell the two apart, and "this machine" would be a guess. No key is added for it.

**The Open press** is only on an in-progress line, or an outside row with no day, whose `machine` is null and
whose state was read. A stuck line may be open here, but the board does not say so; it has no Open, and its
reason is in its state.

### D-9 The banner

`waiting` is `actingCount` as it is: in-progress lines of this clone whose state waits for the owner, and every
stuck line, each id once. `working` is the other in-progress ids of every roadmap, those of other machines
among them, each once. The band's figures come from the same functions and do not change.

| waiting, working | `pt-BR` | `en` |
| --- | --- | --- |
| 0, 0 | `Nada espera você · nada em andamento` | `Nothing waits for you · nothing in progress` |
| 0, 1 | `Nada espera você · 1 change em andamento` | `Nothing waits for you · 1 change in progress` |
| 0, 2 | `Nada espera você · 2 changes em andamento` | `Nothing waits for you · 2 changes in progress` |
| 1, 1 | `1 change espera você · 1 em andamento` | `1 change waits for you · 1 in progress` |
| 1, 0 | `1 change espera você · nada em andamento` | `1 change waits for you · nothing in progress` |
| 2, 0 | `2 changes esperam você · nada em andamento` | `2 changes wait for you · nothing in progress` |

### D-10 The press mark, and what is deleted

**The mark.** A `press` and each of the `choices` is a `Button` without `plain`, its label starting with `› `,
or `⌄ ` when unfolded or selected. The selected choice sits in a `Box` with a background. Whether the desktop
host draws an outline on a non-`plain` `Button`, or wraps a long label at 400 px, could not be verified without
a desktop session. If it draws none, the leading glyph alone is the mark; it is part of the label, so it is
always drawn and is printed by `rowsText`, where the tests read it. The state goes under the button as its own
text, not in the label. The `title` row's button and the refresh label are shared with the change panel, so
its Refresh changes the same way; its other presses are out of scope.

**Deleted** (ADR 0049), each found with no other user by a search of `plugins/panel/hooks/` by name; task 3.9
searches again:

- `roadmap-panel.ts`: the board, group, wagon, card and who-owes builders and `openPress`, `firstWaiting`.
- `model.ts`: `boardCounts`, `BoardCounts`, `owesCounts`, `stageMarks`, `StageMark`, `machineOf`,
  `MACHINE_NAME`. Kept: `owedIds`, `actingCount`, `inProgressSum`, `archivedSum`, `totalSum`, `stageCount`,
  `whoActs`, `archivedCut`, `inlineTitle`.
- `rows.tsx`: the `wagons` kind, and `marks`, `machine` and `time` of `line` with `MARK_GLYPH`, `MARK_COLOR`
  and `runsOf`; `time` of `heading` stays (the change panel's Now box).
- `reads.ts`: `readMachine`, `machineArgv`, `MACHINE_LIMIT_MS`; `register.tsx`: `thisMachine` and the
  `machine` of the drawing context. The name was drawn only on the cards this change removes.
- `text.ts`, both tables: of `roadmap`, `caption`, `nextCaption`, `count`, `counts`, `owes`, `places`, `noRun`,
  `rounds`, `roundsComplete`, `allComplete`, `inProgress`, `ofPlaces`, `stages`, `otherMachine`,
  `anotherMachine`, `ready`, `nextInLine`, `waiting`, `after`, `stuck`, `noneStuck`, `archived`; of `now`,
  `nothingWaits`, `oneWaits`, `manyWait`, `goesOn`. A name the new labels use again keeps its key with the new
  text (`title`, `open`, `outside`, `outsideNote`, `thisMachine`).
- `look.ts`: a colour no row uses any more, if any is left.

Kept because other screens use them: `errorLine`, `footerLine`, `sinceLabel`, `statesOf` (change panel, stage
detail, band), `roadmap.phase`, `roadmap.more`, `roadmap.invalid`, `now.caption`, `now.who`, `now.foot`,
`since`. The band and the change panel's `› Roadmap` keep the archived count, which is another figure and says
so (`69 de 74 arquivadas`).

### D-11 Where the real screen differs from the mock

- `panels-owner-look` and `roadmap-panel-outside-lines` are no change's id, so the board reads both as ready
  and lists this change outside the roadmaps. The mock draws the two in progress; its banner reads 2 changes
  in progress and the board gives 1 (`item-sessions-other-machines`).
- The mock lists 38 `coordinator` lines with no record; the board gives 39.
- The order of the choices with nothing open (D-7).
- The name of another machine is drawn where the mock says `outra máquina`.
- `Texto completo da linha:` has no "(em inglês)": the pane does not know the file's language.

### D-12 The texts this change writes

In the roadmap files (the lead) and `titles.pt-BR.json`; the descriptions in both data files. The Portuguese is
the mock's, as approved.

| Roadmap | Name and sentence in its file | `titles.pt-BR.json` |
| --- | --- | --- |
| `coordinator` | Coordination. Running several changes at once: one session per item, the coordinator and the split between machines. | `Coordenação`: `Rodar várias changes ao mesmo tempo: sessões por item, coordenador e divisão entre máquinas.` |
| `panels` | Panel. The devkit side panel: what it shows and how long it takes to load. | `Painel`: `O painel lateral do devkit: o que ele mostra e quanto demora para carregar.` |
| `default` | General. The history of devkit's first rounds; only the proof of the Jira entry is left. | `Geral`: `O histórico das primeiras rodadas do devkit; só falta a prova da entrada pelo Jira.` |
| `suite` | Tests. Devkit's own tests: their speed and the choice of what runs. | `Testes`: `Os testes do próprio devkit: velocidade e escolha do que rodar.` |
| `train` | Deliveries. The delivery train, which joins the ready pull requests and merges them into main at once. | `Entregas`: `O trem de entrega, que junta os PRs prontos e mescla no main de uma vez.` |
| `compozy` | CompozyOS. Devkit running on CompozyOS instead of Claude Code. | `CompozyOS`: `O devkit rodando no CompozyOS em vez do Claude Code.` |

| Line | Title in the file | Description in `titles.en.json` | Title and description in `titles.pt-BR.json` |
| --- | --- | --- | --- |
| `item-sessions-other-machines` | Open an item's session on the other machine | Today a line placed on another machine has no session and never starts. The idea is to open its session there. | `Abrir a sessão de um item na outra máquina`: `Hoje uma linha colocada em outra máquina fica sem sessão e nunca começa. A ideia é abrir a sessão dela lá.` |
| `conductor-real-run-owner-typed` | Live proof: a run you start yourself | You type the roadmap command, answer one plan approval and stop the run. Today only tests prove it. | `Prova ao vivo: rodada iniciada por você`: `Você digita o comando do roadmap, responde uma aprovação de plano e para a execução. Hoje só os testes provam isso.` |
| `conductor-real-run-delegation-and-siblings` | Live proof: a delegated approval | A line of yours in the answers file approves the plan without you at the screen, with two changes that touch the same file. | `Prova ao vivo: aprovação delegada`: `Uma linha sua no arquivo de respostas aprova o plano sem você na tela, com duas changes que mexem no mesmo arquivo.` |
| `conductor-real-run-precheck-escalation-machines` | Live proof: rare cases and two machines | A parked branch reused, an item already delivered skipped, a planner's question answered, and the split with a second machine. | `Prova ao vivo: casos raros e duas máquinas`: `Branch reaproveitada, item já entregue pulado, dúvida do planejador respondida e a divisão com uma segunda máquina.` |
| `conductor-real-run-idle-train-claim` | Live proof: an idle train is taken over | A train with no sign of life for 15 minutes must be taken over by another session. | `Prova ao vivo: trem parado é assumido`: `Um trem sem sinal por 15 minutos deve ser assumido por outra sessão.` |
| `conductor-real-run-typed-train-pr-refusals` | Live proof: refused train pull requests | Two train pull requests you type, which the guard must refuse. | `Prova ao vivo: recusas de PR de trem`: `Dois pedidos de PR de trem, digitados por você, que a guarda precisa recusar.` |
| `overlap-check-live-proof` | Live proof: changes that overlap | Check in a real run two changes that touch the same place, and decide whether the check becomes mandatory. | `Prova ao vivo: changes que se sobrepõem`: `Conferir numa rodada real duas changes que mexem no mesmo ponto, e decidir se a conferência vira regra obrigatória.` |
| `items-run-live-proof` | Live proof: a second run | Running again opens sessions only for items that have none, and the failures to open one are shown. | `Prova ao vivo: segunda rodada`: `Rodar de novo só abre sessão para item que ainda não tem, e as falhas de abertura aparecem.` |
| `session-titles-live-proof` | Live proof: session titles | The sessions of a run rename themselves as the stage changes. Today only tests hold it. | `Prova ao vivo: títulos das sessões`: `As sessões de uma rodada renomeiam o próprio título conforme o estágio. Hoje só os testes garantem isso.` |
| `panels-owner-look` | Your look at the panel's screens | You looked at the panel and said what to change. The request is being done in the change panel-readable-roadmap. | `Sua olhada nas telas do painel`: `Você olhou o painel e disse o que mudar. O pedido está sendo feito agora, nesta change.` |
| `roadmap-panel-outside-lines` | Show the lines left out of the count | Show on the panel the lines ticked with no archive, archived with no tick, or begun under the previous script. | `Mostrar as linhas que ficam fora da contagem`: `Mostrar no painel as linhas marcadas sem arquivo, arquivadas sem marca ou começadas no roteiro anterior.` |
| `board-read-live-pane` | The board takes almost a minute to load | Check on the real panel that the board loads before the 2-minute limit, and cut reads if it comes close. | `Quadro demora quase 1 minuto para carregar`: `Conferir no painel real se o quadro carrega antes do limite de 2 minutos e cortar leituras se chegar perto.` |
| `jira-entry-live` | Live proof: the Jira entry | Read a real Jira task and write once on a test task you name. | `Prova ao vivo: entrada pelo Jira`: `Ler uma tarefa real do Jira e escrever uma vez numa tarefa de teste que você indicar.` |

The two lines of this change are ticked at its archive, and a ticked line shows no title.

### D-13 Documents and the amended records

- `docs/openspec-flow.md`, "Grouping changes: the roadmap": the lead of a line and of a roadmap, the data file
  and what is shown with none; "The panel: devkit-panel": what the roadmap panel shows, that a line's press
  unfolds it, and that `hostname` is not run.
- `docs/openspec-flow.md`, the paragraph that describes `status --board`: the keys `left`, `title`, `about` and
  `openLines`, the keys of an `outside` row with `lastCommit`, and a claimed line on both boards (D-4, D-5).
- `docs/coordination-design.md`, D-6: the approved mock of the roadmap screen is this change's, and "the only
  presses open a detail or a document, or refresh" becomes the list of the spec ("The pane is read-only").
- `plugins/panel/README.md`: the roadmap panel's bullet, "Which panel first", the `hostname` sentences, and
  `status roadmap <name>`, which "The band, the command and the tool" of `docs/openspec-flow.md` names too.
- The skills name none of the elements that change (searched for `panel` in
  `plugins/openspec/skills/devkit/SKILL.md`), so none is edited.
- The amended records get one header line and one Note at the start of `## Context`; no Decision text is
  edited, and ADR 0056 keeps its `proposed` status. The delivery gives this change's ADR its number, so the
  lines cite `ADR [panel-readable-roadmap]` (`panel-readable-roadmap.md`).

| ADR | Header line added | Note added |
| --- | --- | --- |
| 0017 | `- Amended by ADR [panel-readable-roadmap] (panel-readable-roadmap.md)` | "Note (panel-readable-roadmap, 2026-12-28): decision 4's form stays the form of `state.title`; the roadmap panel labels a line by its short title, else its id." |
| 0039 | the same | "...: decision 1's format gains an optional title per line and an optional name and sentence per roadmap; `parseRoadmap` is unchanged." |
| 0042 | the same | "...: decision 1, the roadmap panel draws no dots and no who-acts label, keeps its mark on a line that waits for the owner, and what it draws of a state still comes from that entry alone; decision 2, the board also prints the count of unticked lines, the names and the open lines' texts, and a roadmap line another machine claims is shown there although this clone holds a worktree of it." |
| 0056 | the same | "...: decision 2's state rule also serves a row with a worktree here, which the boards show on the machine that claims it when no run here holds its place; decision 3, its line unfolds at a press and still has no Open, and the banner counts it as in progress." |
| 0059 | the same | "...: decision 11 holds but for the roadmap panel's label of a line, which is the short title." |

`docs/adr/0017-a-change-state-is-derived-in-one-place.md` is read by
`plugins/openspec/hooks/roadmap-board.test.mjs` (the map's entry), which the gate runs.

## The sibling branch

The branch `item-sessions-other-machines`, in flight in its own worktree of this machine, edits `roadmap-loop.mjs` too. This change edits only these
six functions of that file, and its import block:

| Function | Edit |
| --- | --- |
| `collectRoadmap` | the option `claimsPlace` (D-5) |
| `boardPlaces` | the row of an away line of another roadmap |
| `boardJsonOf` | `left`, `title`, `about`, `openLines` |
| `outsideJsonOf` | `lastCommit`, and the away changes among the far rows |
| `statusBoard` | passes the option, the names, the days and the away ids |
| `statusCmd` | passes the option |

Read from that branch's diff over the plan base (`git diff origin/main...item-sessions-other-machines --
plugins/openspec/hooks/roadmap-loop.mjs`), it edits none of the six. Its hunks are in the import block,
`realSsh`, `askMachine`, `stateRow`, `USAGE`, `itemPromptOf`, `itemMessageOf`, `sessionNeed`, `waitingTitleOf`,
`startInputOf`, `startedCmd`, `runCmd`, `runLineOf`, `itemTurnCmd`, `lostCmd`, `conductCmd`, `failure` and
`main`, and in new functions beside them. So in this file the later merge can meet only in the import block.
`boardPlaces` calls `stateRow`, whose new words that branch owns: the merge joins them with no edit here.

It touches no file of `plugins/panel/` (`git diff --stat` of the same range, read on 2026-12-28; the branch can
still move, so the list is read again before the merge of the base).

Files both sides edit, where the merge meets by section: `docs/openspec-flow.md` (another section),
`scripts/test-map.json` (other entries) and `openspec/roadmaps/coordinator.md`, where that branch adds one open
line, `item-sessions-other-machines-live-proof`. If it lands first, `coordinator` has 10 lines left and that line
reads its id until a change titles it: the counts of the real run are compared with the files as they are then,
and the 13 titles of this change stay 13. That branch also edits `run-file.mjs`,
`roadmap-loop-sessions.test.mjs`, `roadmap-loop-upfront-fixtures.mjs` and `test-suite.test.mjs`; this change
does not. Its spec delta is of `roadmap-conductor` only.

This change must not touch: `classifyLines`, `entriesOf`, `decideRoadmap`, `boardContext`, `rowStateOf`,
`stateRow`, `remoteText`, `sharedReads`, `probeStates`, `statusJson`, `askMachine`, `roadmapRows`, `requestOf`,
the constant `ARCHIVED_CLASSES`, and any run, conduct, helper, checkout or CompozyOS function.

## Tests

### Existing tests the new keys and labels touch

Found by searching `plugins/` and `scripts/` for the key names, the labels and `--board`:

| File | What happens |
| --- | --- |
| `plugins/openspec/hooks/roadmap-board.test.mjs` | `ROADMAP_KEYS` gains `about`, `left`, `openLines`, `title`; the T-20 path list gains the new paths; every exact non-empty `outside` row gains `lastCommit`: the row `anon`, the constant `looseRow` and its uses, and the rows of `loose`, `off`, `yes` and `zzz`; the text of `/devkit status` in T-9, T-12, O-15 and L-5 stays byte for byte, and so do the exact in-progress rows, which gain no key |
| `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs` | the test `change-state-other-machine AC-2 AC-3 an outside change open only on another machine carries that machine's answer for it, and null when it is silent` pins two exact `outside` rows of `zzz`; both gain `lastCommit`, the day of its branch's commit in the fixture. Its invariant (the state of an outside row) and every other test of the file stay |
| `plugins/panel/hooks/fixtures/board.ts` | the new keys on its six roadmaps and on its `outside` row (T-20 asks for exactly the printed keys) |
| `plugins/openspec/hooks/roadmap-board-gh-once.test.mjs`, `roadmap-loop-sessions.test.mjs`, `roadmap-named-readers.test.mjs` | read the board or count its reads; must pass as they are, which also proves no read is added |
| `plugins/panel/hooks/model.test.tsx`, `screens.test.tsx`, `panel.test.tsx` | the tables below |
| `plugins/panel/hooks/fixtures/remote-run.ts` | read by the remote-row tests; gains the keys the parser reads |

**The panel's tests, by the name they have today.** A test whose invariant ends with the old screen is
deleted; one whose invariant goes on is replaced or edited. Every test not named here stays as it is. The layer
is the function the test calls; the suite is `claude plugin test plugins/panel`.

`model.test.tsx`:

| Tests | Invariant | Fate |
| --- | --- | --- |
| `stageMarks ...` (4) | the dots of a line | deleted: no dots |
| `boardCounts: ...` (11), `the counts and who-owes labels ...`, `outside P-12` to `P-18` (7) | the five counts and who owes | deleted; "an id counts once", "a stuck or waiting id is not working", "a remote line never waits for the owner" and "an outside row counts in nothing" go on in M-2 |
| `machineOf: ...` (6), `the card labels name this machine ...` | the machine's name on a card | deleted; the words go on in S-4 |
| `parseBoard reads version 1: six roadmaps ...`, `outside P-1 ...`, `change-state-other-machine parseBoard ...` | what the parser keeps | edited: the new keys (M-1) |
| `outside lines P-1 parseBoard reads the fixture with its outsideLines as without them ...` | the parser drops `outsideLines` | inverted: it keeps them (M-1) |
| `the count line with one line left ...`, `outside P-3 ...`, `the label tables hold the five screens' labels ...` | the labels' words | edited to the new labels (M-4) |

`screens.test.tsx`:

| Tests | Invariant | Fate |
| --- | --- | --- |
| `D-7 #1` | the title and Refresh | edited: the new title and label |
| `D-7 #2 #3`, `D-7 #18` | one caption per roadmap, each in the board's order | replaced by S-1 |
| `D-7 #4` (3), `D-7 #17` (4) | the count line; the archived fold | replaced by S-3 and S-8 |
| `D-7 #5` (2), `D-7 #9` (5) | the places; the rounds strip | deleted; S-10 pins that no round is drawn; the board's `places` and `rounds` stay pinned in `roadmap-board.test.mjs` |
| `D-7 #6 ...` (5), `D-13 ...` (3) | the Now box; which change it names; a line never read | the box is deleted; its figures go on in M-2, the never-read line in S-4 |
| `D-7 #10` to `#16` (14) | the groups and a line's words | replaced by S-4 and S-5; "an empty group draws its heading" is inverted in S-2 |
| `change-state-other-machine AC-5 ...`, `AC-5 AC-6 ...` (6) | a remote line draws its own row's state, with no press and no wait | replaced by S-4, S-5 and S-9 |
| `panels-board-extras ...` (13) | the counts and who-owes lines, the machine row, its Open | deleted; "no Open on another machine" goes on in S-5 |
| `outside P-4` to `P-8`, `P-11`, `P-19`, `P-20` | the outside block and what it counts in | replaced by S-9; "it changes no figure" goes on in M-2 |
| `D-7 a state's error line is drawn right above that change's line ...`, `D-7 the board's error line ...`, `D-7 before any read ...` | where an error is drawn; the skeleton | edited to the new rows |
| `change-state-time D-9 a card ...` (7), `... the same three cards in English ...`, `... the board's Now box carries no time ...` | the time on a card | deleted: the roadmap panel draws no time in a state (S-2) |
| `outside lines P-2 ...` | the panel draws nothing from `outsideLines` | inverted by S-7 |
| `D-8 #1`, `D-8 a shown change whose state read has not landed yet ...`, `D-8 no change read ...` | the change panel's title row | edited: the refresh label |

`panel.test.tsx`:

| Tests | Invariant | Fate |
| --- | --- | --- |
| `AC-12 on open the pane reads the branch, then runs the board ...` | the order of the opening's processes | edited: no `hostname` between them (P-4) |
| `AC-13 while a read is under way ...`, `D-4` on a read past its limit, a failed state read, a row with `state` null, a change no longer in progress, and `in English a failed and a timed-out ...` | an earlier good read stays drawn, and what each failure draws | kept, their expected lines edited |
| `D-7 the roadmap panel replaces the skeleton ...`, `D-7 in English ...`, `AC-3 AC-12 the drawn roadmap panel ...` | the whole screen as drawn | replaced by S-2 and S-6 |
| `panels-board-extras the counts line ...` (2), `D-13 ...` (3) | the counts, who owes, the Now box over several boards | deleted; figures in M-2 |
| `D-7 the Archived press ...` | a fold opens and closes at a press | replaced by P-2 |
| `D-12 /devkit-panel status prints the roadmap panel ...`, `the status tool ...`, `status roadmap, change, stage and help ...`, `D-6 ... opens on the roadmap panel` (4) | the text form equals the screen and runs nothing | edited to the new title and rows (P-5) |
| `D-6 a press on an in-progress line ...`, `D-4 a pressed change ...`, `D-4 D-5 a pressed change that differs ...`, `D-20 a pressed change's document ...` | a pressed change shows its panel and is read while shown | kept, with two presses: unfold, then Open (P-2) |
| `D-6 a line open on another machine has no press ...`, `change-state-other-machine AC-5 ...` (2), `outside P-9`, `outside P-10` (2) | a remote or outside row runs no state read and opens nothing | edited: a remote line unfolds, with no Open (S-5, S-9, P-2) |
| `AC-11 AC-14 read-only ...` | no press fills, submits, calls or writes | edited: over the new presses (P-3); the board it presses gives its `outside` row a state entry, since the fixture's row has none and so no press |
| `AC-11 no row of any screen holds a time of day ...` | no time but the footer's | kept; the day of a last commit is no time of day |
| `D-12 an unknown word prints the usage line and runs nothing` | an unknown word runs nothing | edited: the new usage line |
| `D-4 D-19 in English ...`, `AC-6 an older devkit-openspec's state ...` | the change panel's rows | edited: the refresh label |
| `change-state-time D-8 a card ...` (3), `... the plain lines of a card ...` | the time on a card | deleted; the two of the change panel's Now box stay, and `rowsText prints a heading's time ...` loses its line half |
| `panels-board-extras 2.3`, `2.5` (10) | the machine row and the `hostname` run | deleted; P-4 pins that no `hostname` runs |

### The tests of each criterion's variants

New tests are named by the id in the first column. B is `plugins/openspec/hooks/board-reads.test.mjs` (new),
R is `roadmap-board.test.mjs` (section `readable`), M, S and P are `model.test.tsx`, `screens.test.tsx` and
`panel.test.tsx` of the panel.

| Id | Proves | Variants, each asserted |
| --- | --- | --- |
| R-1 to R-9 | AC-2 | one test per kind, in D-1's table order: `left`, the group or `outsideLines` row, and presence in `openLines` |
| R-10 | AC-2 | through `status --board`: `left` equals the `- [ ]` lines of a default and of a named file; a repeated id counts once; `after:` still waits for a ticked, unarchived line |
| R-11 | AC-3 | `openLines` in file order; text with notes, without notes, empty; a ticked line with a title has no row |
| R-12 | AC-3, AC-4 | through `status --board` in `pt-BR` and `en`: a line and a roadmap that have **both** a lead and data-file texts (the data file's win), only the lead, neither; a data file that is not JSON leaves exit 0 and `invalid` empty |
| R-13 | D-4 | `lastCommit`: a far row with a day, one whose commit cannot be read, one whose claim names no machine, a row of this clone null; and the two exact rows of `roadmap-loop-upfront-check.test.mjs` |
| R-14 | AC-8 | JSON, a worktree here and a claim by another machine: a line of the default roadmap, a line of a named one, a line whose ref is not current and whose machine `gh` gives, a change no roadmap lists (one far row), the same with a ref that is not current (a row of this clone) |
| R-15 | AC-8 | the text board of a project with `openspec/roadmap.md`, in `en` and `pt-BR`: the line of the default roadmap and of a named one move; the change no roadmap lists prints today's row, byte for byte |
| R-16 | AC-8 | not moved: claim by this machine, claim with no machine, `gh` failing on a ref that is not current, a project with no roadmap (both boards), a project with only a named roadmap (the text prints today's "no roadmap" reply byte for byte, while the JSON board moves the line), and **both at once**: a claim by another machine and a place held in this roadmap's run file, then in another's. Moved: the same claim with a broken run file. On the outside path: `loose`, which no roadmap lists, claimed by another machine **and** held in a run file, has one `outside` row, of this clone (`machine` and `lastCommit` null, its state an entry) |
| R-17 | AC-8 | `next` and `status --json` give the same output for such a clone as before (their expected values are written out) |
| R-18 | D-2 | a file with leads and the same file without: the text `status`, classes and `after:` are equal, and the request a run opens a line with holds every word |
| B-1 | D-2 | line leads: plain, final `.`, final `:`, no text after, unclosed, empty, only white space, bold later in the text, a single `*`, over 120 characters |
| B-2 | D-2 | roadmap leads: before the first round, after it (none), **two before it** (the first wins, name and sentence), a paragraph with no bold, an empty file |
| B-3 | D-3 | one row per hostile value |
| B-4 | D-3 | title, description, name and sentence, each with the data file's and the lead's **both present** (the data file's), one of them, neither |
| B-5 | D-5 | one row per case of the away table, the held place **with** another machine's claim among them |
| B-6 | D-4 | commit text: normal, a message that quotes a committer line, a zone before and after midnight, no committer, not a commit, git failing |
| M-1 | AC-2 | `parseBoard` keeps the new keys, and a missing or ill-typed one is its default; `left` missing is not 0 |
| M-2 | AC-7 | banner figures: each row of D-9; an id in progress on two roadmaps; a change **both** in progress and waiting for the owner, and one in progress on a roadmap and stuck on another (each once, as waiting); a line on another machine that waits for the owner (in progress); an outside row (nothing) |
| M-3 | AC-1 | the order of the choices; each step of the selection alone; and the steps **against each other**: a picked roadmap while the session's change is on another and a third has more open lines (the picked), the same with none picked (the session's), a picked one that left the board (the session's) |
| M-4 | AC-10 | the label tables have the same keys and no empty label (existing tests, over the new labels) |
| S-1 | AC-1 | six choices with counts; one selected; only its sections; one roadmap; no roadmap |
| S-2 | AC-1, AC-7 | the whole screen's rows in D-8's order, by key: it fails when any row moves; and with rows 5, 7 and 10 to 14 absent |
| S-3 | AC-2, AC-7 | the count line: many, one, none, no line at all, no `left`; `archived` and `total` that disagree with `left` do not change it |
| S-4 | AC-3, AC-8 | each row of the state table, in both languages, `machine` and `state` both null among them; the order of the lines; and **two rows true at once**: on `linux-box` with a state waiting for the owner (`em andamento · linux-box`), archived-unticked and in progress (`arquivada, falta marcar a linha`), previous script and in progress (`começada no roteiro anterior`) |
| S-5 | AC-3, AC-8 | unfolded: here with a stage, here with a state and no stage, on another machine (no Open), `machine` and `state` both null (no Open), ready, no title, no description, empty text (neither the label nor the text is drawn) |
| S-6 | AC-5 | every `Button`'s label starts with a mark and no `Text` does; the marked labels of `rowsText` are the buttons' labels in order; with one line unfolded and with none |
| S-7 | AC-9 | each of the three kinds with 1 and with 2 lines, folded and unfolded, and with none |
| S-8 | AC-7 | delivered: 0, 1, 20, 21 archived; with and without ticked ones |
| S-9 | AC-7, AC-8 | the outside block: here, `archived`, `waiting-for-owner` and `blocked` (both `espera você`, tinted), another machine with a day, no day, no machine, another year, none; `machine`, `lastCommit` and `state` all null and no state read, which is also the row `outside O-13` of R pins for the previous script (a plain `line`, `em andamento`, tone `running`, no press, its key in `unfolded` changing nothing, a state error above it); the same row with the pane's own read (a press with Open); a row with a state whose own read failed (a press, `em andamento`, the error above, no Open); the same under each selected roadmap |
| S-10 | AC-6 | a board with open rounds: no row holds a round's label or title |
| S-11 | AC-4 | the sentence, in the board's language, and none |
| P-1 | AC-1 | in a session whose change is a line of one roadmap, a press on another choice draws the pressed one and runs no process; the pick holds over a refresh and a failed board read, is cleared when a board read no longer lists its roadmap and does not come back with it, and is cleared on opening again |
| P-2 | AC-3 | a press unfolds, a second folds; `› Abrir a change` shows the change panel; `› Roadmap` returns to the same choice |
| P-3 | AC-5 | every press of the roadmap panel fills or submits no prompt, calls no tool and writes no file (the existing read-only sweep, over the new presses) |
| P-4 | D-10 | opening runs no `hostname` |
| P-5 | AC-1 | `status roadmap` and the tool print the choice line and the selected roadmap |
| P-6 | AC-1 | `status roadmap <name>`: each row of the table of D-7, in both languages, a board with no roadmap among them; the pane's choice and unfolded rows are the same after it; and **both at once**: in a session whose change is on `beta`, with `gamma` picked, `status roadmap alpha` prints `alpha` and the pane still shows `gamma` |
| Real run | AC-11 | below |

**Mutations** the author makes and reverts, each failing the test named: `left` counted from the class
`archived` (R-2, R-3); the away rule without its run-file part (R-16); `claimsPlace` true by default (R-17);
two rows of the screen swapped (S-2); the mark left out of one press (S-6); `held: new Set()` in the call of
`awayIds` in `#statusBoard` (R-16, the outside row).

### The real runs (AC-11)

Two runs, both of the conducting session, both headless sessions of the pack in the form of
`openspec/changes/archive/2026-11-29-coordination-panels/evidence.md` (AC-17): `claude -p --input-format
stream-json --output-format stream-json --verbose --plugin-dir <worktree>/plugins/panel`, sending `/devkit-panel`,
then `/devkit-panel status` until a read landed, then the messages below. English is set by `--settings` with
`pluginConfigs`, as `proof/live-run-en.md` there says.

**Which scripts the pane runs.** `project.ts#locateChecker` takes `<root>/plugins/openspec/hooks` when
`<root>/.claude-plugin/marketplace.json` names `devkit-openspec`, `<root>` being the session's checkout; else the
installed pack. This repository's worktree has that file, so the first run uses this change's scripts. The
scratch project commits a `marketplace.json` that names `devkit-openspec` and a link `plugins/openspec` to this
worktree's folder, so its own worktrees resolve to the same scripts. A run whose output has no `Faltam` (`left of`) count
used the installed pack and proves nothing.

**Run 1, this repository**, in this change's worktree, in `pt-BR` and `en`; messages `status roadmap`, `status
roadmap panels`, `status roadmap suite` and `status roadmap nope`.

| Case | Shown by | Proof file |
| --- | --- | --- |
| N-1 | the six counts, in both languages, equal to `grep -c '^- \[ \]'` of each file | `real-run-counts.txt` |
| N-2 | the first choice with open lines, `coordinator`, drawn when no roadmap lists the session's change (this one): sentence, count, open lines by title and state | `real-run-pt.txt`, `real-run-en.txt` |
| N-3 | `panels` by name: its 3 lines, and its choice with `⌄` | the same two |
| N-4 | `suite` by name: `Tudo entregue`, `Nada em aberto neste roadmap.` | the same two |
| N-5 | an unknown name: the one-line refusal with the six names | the same two |
| N-6 | the data file's text over the lead: Portuguese names, sentences and titles over the English leads; the leads in `en` | the same two |
| N-7 | the claim over a worktree here with no place held: `item-sessions-other-machines` in progress on another machine | the same two |
| N-8 | the outside block and the ticked-with-no-archive row | the same two |

N-7 holds while that change is unfinished here and its claim names another machine. If it was archived by the
day of the run, C-4 is the proof.

**Run 2, a scratch project** that `proof/scratch-setup.sh` builds in a new folder under `/var/tmp/d`, given the
worktree's path as its argument. It needs no account and no network: `origin` is a bare repository beside it, a
`gh` that exits 1 is first on `PATH`, and no machine is listed; only the `claude` session itself uses its login.
The project holds:

- `openspec/config.yaml` with `schema: devkit`, a copy of `openspec/schemas/`, the `marketplace.json` and the link
  above, all committed, so that every worktree has them.
- `openspec/roadmap.md` with two leads before its first round, `First name` and `Second name`, no name for
  `default` in the data file, and eight lines: `done1` ticked and archived, and unticked `unt`, `held`, `far`,
  `waits`, `runs`, `prev`, `rdy`. `held` and `far` have a lead.
- `openspec/roadmaps/beta.md` with a lead and one line, `bsess`; `titles.pt-BR.json` with another name and
  sentence for `beta` and another title for `held`.
- A worktree and a pushed branch for each of: `held`, `far` and `loose` (on no roadmap), claimed by `linux-box`;
  `waits`, `runs`, `bsess` and `unt`, claimed by this machine; `prev`, a `proposal.md` with no stage header and no
  flow key. All but `waits`, `loose` and `prev` have a passed `requirements.md`, so their next step is an
  agent's, while `waits` waits for the owner's answers. `unt` also has an archive folder on `main`.
- The run file of `default` with a place held for `held`.

The placing below was seen on 2026-12-28 with today's scripts on such a throwaway project: `held`, `far`, `runs`
and `bsess` running here, `waits` waiting for the owner, `unt` archived and unticked, `prev` on the previous
script, `rdy` ready. The session starts in the worktree of `bsess`, in `pt-BR` and `en`; messages `status
roadmap`, `status roadmap default`.

| Case | Both conditions at once | The run must print | Proof file |
| --- | --- | --- | --- |
| C-1 | two leads before the first round of `default` | `First name` and its sentence; `Second name` nowhere | `scratch-run-pt.txt`, `scratch-run-en.txt` |
| C-2 | a lead and a data-file text, for the roadmap `beta` and the line `held` | the data file's in `pt-BR`, the lead's in `en` | the same two |
| C-3 | `held`: a claim by `linux-box` and a place in the run file | `em andamento · esta máquina` | the same two |
| C-4 | `far`: a claim by `linux-box`, a worktree here, no place | `em andamento · linux-box` | the same two |
| C-5 | `waits`: in progress here and waiting for the owner, two rows of the state table | `espera você`, before the other lines | the same two |
| C-6 | `prev`: begun under the previous script and in no group, two rows of the table | `começada no roteiro anterior` | the same two |
| C-7 | `unt`: archived on `main` with its line unticked, and open in a worktree here | `arquivada, falta marcar a linha` | the same two |
| C-8 | `waits` is in progress and waits, beside `held`, `far`, `runs` and `bsess` in progress | `1 change espera você · 4 em andamento` | the same two |
| C-9 | the session's change on `beta` (1 left), and `default`, first on the board, with 7 left | `status roadmap` draws `beta`; `status roadmap default` draws `default`, `Faltam 7 de 8` | the same two |
| C-10 | the unlisted `loose`, claimed by `linux-box`, a worktree here | the outside row `branch sem mescla · linux-box · parado desde <day>` | the same two |
| C-11 | the text board (`roadmap-loop.mjs status`) of the same project | `far` open on `linux-box`, `held` by its state here, `loose` as today | `scratch-text.txt` |
| C-12 | the text and the JSON board after `openspec/roadmap.md` is removed from the main checkout, when `bsess` is claimed by `linux-box` in a second build (the script's second argument) | the text: today's "no roadmap" reply; the JSON: `bsess` in progress on `linux-box` | `scratch-text.txt` |

**What the runs cannot show, proved by the named tests alone:**

| Pair | Why no run can hold it | Tests |
| --- | --- | --- |
| a roadmap picked by a press, over the session's change | the text form takes no press; the name of `status roadmap <name>` picks nothing | M-3, P-1 |
| a line on another machine whose state waits for the owner | the pane's board command (`reads.ts#boardArgv`) lists no machine, so such a row always has `state` null there | S-4, M-2 |
| an archived, unticked line that the board also gives in progress | `classifyLines` gives a line one class, so the two never meet on one roadmap; C-7 holds the nearest real one | S-4 |
| an unfolded row | the text form takes no press | S-5 to S-9, P-2 |

The output is saved under `proof/` with home paths and machine names replaced before the first commit;
`linux-box` is the scratch's own made-up name.

### What the owner accepts with the plan

1. The text of `/devkit status` moves a roadmap line another machine claims, in a project with
   `openspec/roadmap.md`. A change no roadmap lists, and a project with only named roadmaps, keep today's text
   while the panel names the machine.
2. `/devkit-panel status roadmap <name>`, a small addition to the text form that the proof needs.
3. A roadmap picked by a press winning over the session's change is proved by tests M-3 and P-1 only, never by a
   real run. So are the other three pairs of the table above.
4. A change of this clone whose state cannot be read reads `em andamento` with no Open press. Outside the
   roadmaps, a change whose next step the board could not read, or one begun under the previous script, has no
   press at all, since all it could unfold is the id it already shows; the session's change keeps its press when
   the pane's own read answers (D-8).
5. The `hostname` read goes away (D-10).
6. The `Amended by` lines and Notes on ADRs 0017, 0039, 0042, 0056 and 0059 (D-13).
7. The English titles and descriptions (D-12).
8. Decision 6 of the ADR, narrowed: only the unfolded line of a change in progress here whose state was read,
   and the unfolded outside row of a change of this clone whose state the pane holds, have the press that opens
   the change panel (D-8).
9. A pick is lost when a read's board no longer lists its roadmap, also when the roadmap comes back (D-7).

## Review round 1

| Finding | Fix | Kind |
| --- | --- | --- |
| adr-reviewer F1, the Open press of decision 6 | the record's sentence is narrowed to the rule of D-8 and of the `devkit-panel` delta, with its reason | text only |
| spec-reviewer F1, a pick that comes back | `register.tsx#readOnce` clears `picked` (D-7); P-1 | code and test |
| spec-reviewer F2, a far row with no machine and no day | `roadmap-panel.ts#outsideRow` gives it a press only with a state (D-8); S-9 | code and test |
| spec-reviewer F3, the cuts of 120 and 400 | stated in the three requirements of the `roadmap-coordination` delta; pinned already by B-1, B-2 and B-3 | text only |
| spec-reviewer F4, the words of a row of this clone outside | stated in the `devkit-panel` delta; `espera você` and `arquivada` pinned already by S-9, which gains `blocked` | text and test |
| test-coverage-reviewer F1, a held place on the outside path | R-16 and its mutation | test only |

**No new board key for F2.** `outsideJsonOf` gives a far row whose claim names no machine a null state always
(`remoteStateOf` has no machine to look up), and a row of this clone its entry unless its next step could not be
read or it began under the previous script (`collectRoadmap` skips both; `roadmap-board.test.mjs`, `outside O-11`
to `O-13`). So a state proves a row of this clone, and none proves nothing. What is left is the rows the board
cannot tell apart, all three values null, and there the panel takes the reading that is true of each: in progress,
no press. *Rejected:* a key `here` on each outside row: it would only give a row with no state a press that
unfolds to the id it already shows.

**Also in this pass:** the ADR's amendment of ADR 0042 decision 1 and that record's Note (the waits-for-you mark
stays), the `status --board` paragraph of `docs/openspec-flow.md`, a name with no roadmap on the board (D-7, P-6)
and the `total` of the `boardWith` fixture of `panel.test.tsx`.

**The real runs.** No case of N-1 to N-8 or C-1 to C-12 changes; both runs are made again because the pane's code
does. No run holds the new cases: a pick needs a press; the all-null row needs a local git read that fails, a
next step that cannot be read or an unlisted change begun under the previous script, and the scratch project's
`prev` is a roadmap line; and C-10 has no held place. P-1, S-9 and R-16 prove them, with `outside O-13` for the
board's row of the previous script.

## Risks / Trade-offs

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| The desktop host draws no outline on a `Button`, or cuts a long title | MEDIUM × MEDIUM | the glyph is in the label; the state is its own text; titles are short; the owner's look after the merge is a follow-up |
| The sibling branch meets this change's edits | LOW × LOW | no function in common; only the import block, two sections of a document and the test map |
| The placing changes a run | LOW × HIGH | the option is off by default; R-16, R-17 and the mutation |
| A stale claim after a machine is renamed hides live work here | LOW × MEDIUM | a held place wins; the row names the machine; accepted by the ADR |
| A pane newer than the installed devkit-openspec | MEDIUM × LOW | one line asks for the update; the band and the change panel still work |
| Titles go stale | MEDIUM × LOW | the unfolded line always shows the file's text and id |
| The board's read grows | LOW × LOW | one local git read per far outside row, five today; no network |

## Migration Plan

No data is migrated. Both packs ship in one release; either order of update works: an older pane ignores the
new keys, a newer pane says devkit-openspec must be updated. Rollback is the revert of the merge: the leads stay
readable as bold text, and the data files are read by nothing.

## Implementation plan

Order: the board's keys and names, then the placing, then the panel, then the proof.

| File | Action |
| --- | --- |
| `plugins/openspec/hooks/board-reads.mjs`, `plugins/openspec/hooks/board-reads.test.mjs` | create |
| `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/roadmap-board.test.mjs`, `scripts/test-map.json` | modify |
| `openspec/roadmap.md`, `openspec/roadmaps/{compozy,coordinator,panels,suite,train}.md` | modify (leads) |
| `openspec/roadmaps/titles.pt-BR.json`, `openspec/roadmaps/titles.en.json` | create |
| `plugins/panel/hooks/{model.ts,roadmap-panel.ts,rows.tsx,text.ts,register.tsx,reads.ts,look.ts}`, `plugins/panel/types/index.d.ts` | modify |
| `plugins/panel/hooks/{model,screens,panel}.test.tsx`, `plugins/panel/hooks/fixtures/{board,remote-run}.ts` | modify |
| the documents and records of D-13 | modify |

No file is deleted. Estimate, of agent time in hours, with no wait for the owner, the review or the train:
optimistic 1.5, likely 3, pessimistic 6. Most of it is test runs, each made several times. By
`scripts/test-map.json` and the rules of `scripts/test-suite.mjs`, the direct gate of phases 1 to 3 selects
about 39 test files, not only the 15 of `roadmap-loop.mjs`: `plugins/panel/` has no `direct` entry, so its 10
files run in full, and a new or edited test file adds the six `scanners`. The last gate selects about 88. The
minutes of `CLAUDE.md`, "Commands", are of smaller selections, so a direct gate is planned at 5 to 8 minutes
and the last one at 8 to 12.

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| `board-reads.mjs` and the board's keys | 0.6 | Core | LOW |
| The texts of the roadmap files | 0.2 | Documentation | LOW |
| The placing | 0.5 | Core | MEDIUM |
| The panel's screen | 1.1 | Core | MEDIUM |
| Documents and records | 0.2 | Documentation | LOW |
| Real run, gates and evidence | 0.4 | Testing | MEDIUM |

**Assumptions.** A `Button` label may start with `›` (it does today, `text.ts` `helpLink.label`). `cat-file -p`
of a commit works on the fake git (`scripts/git-fake.mjs`). `claude plugin test` runs on this machine (it ran
the pack's 500 tests at the plan base).

## Open Questions

None that changes the specs, the approach or the tasks.
