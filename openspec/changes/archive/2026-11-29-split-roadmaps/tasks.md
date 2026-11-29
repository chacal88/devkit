<!-- devkit-stage tasks result=passed attempt=1 commit=33b37354fa9fbbffc92394981ed59a5911fd861c -->
# Tasks

Change: `split-roadmaps` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md)). Plan base: the branch at
`33b37354` on `origin/main` `e0d0fc00`.

Commands on the Avell: put `$HOME/.local/share/fnm/node-versions/v26.13.1/installation/bin` first on
`PATH` for `openspec`, and run every `node scripts/test-suite.mjs` with `TMPDIR=/var/tmp` and at most
`--concurrency=2`, with no other suite running on the machine.

The two checks the tasks name, run from the worktree root (`BASE` defaults to `origin/main`, the base
as fetched at the last merge):

- **The listRoadmaps check** (AC-1): prints the roadmaps with their line counts, the invalid files and
  every cross-roadmap problem (`duplicate`, `after-roadmap`, `after-missing`); exits 1 on any.

```sh
node --input-type=module -e "const { listRoadmaps, crossProblems } = await import('./plugins/openspec/hooks/guard.mjs'); const { roadmaps, invalid } = listRoadmaps('.'); const problems = [...crossProblems(roadmaps)].flatMap(([name, found]) => [...found].map(([id, p]) => name + ' ' + id + ' ' + p.why + ' ' + JSON.stringify(p.params))); console.log('roadmaps: ' + roadmaps.map((r) => r.name + ' ' + r.rounds.flatMap((x) => x.items).length).join(', ')); console.log('invalid: ' + (invalid.map((i) => i.file + ' ' + i.why).join(', ') || 'none')); console.log('problems: ' + (problems.join('; ') || 'none')); process.exitCode = invalid.length || problems.length ? 1 : 0"
```

- **The placement check** (AC-1 to AC-4): reads the base's `openspec/roadmap.md` and compares it with
  the working tree. It prints one `moved <id> -> <file> | <heading>` line per moved line, then
  `placement: ok`, or the faults, and exits 1 on any: an open line of the base (other than
  `jira-entry-live` and `split-roadmaps`) not on exactly one named file, not under a copy of its base
  heading, or still in the default; a kept line (ticked, or one of the two) not in the default under
  its base heading, or on a named file; a base round whose every line moved still in the default, or
  any other base heading missing from it; a named file whose headings are not base headings in base
  order, or whose first line is not `# Roadmap: <front>`; a line of the default from its first round on
  that is not a base line in base order. It was tried on a scratch copy of the plan base split as 2.1
  says (`placement: ok`), and on four faults (the unsplit file, a renamed empty heading, an emptied
  heading left in place, a moved line ticked on a named file), each reported.

```sh
node --input-type=module -e "import { execFileSync as x } from 'node:child_process'; import { readFileSync as r, readdirSync as d } from 'node:fs'; const base = x('git', ['show', (process.env.BASE || 'origin/main') + ':openspec/roadmap.md'], { encoding: 'utf8' }).split('\n'); const def = r('openspec/roadmap.md', 'utf8').split('\n'); const named = d('openspec/roadmaps').map((f) => [f, r('openspec/roadmaps/' + f, 'utf8').split('\n')]); const KEPT = ['jira-entry-live', 'split-roadmaps']; const bad = []; const headOf = (ls, i) => ls.slice(0, i).reverse().find((l) => l.startsWith('## ')); const rounds = []; for (const l of base) { if (l.startsWith('## ')) { rounds.push({ h: l, items: [] }); continue; } const m = l.match(/^- \[([ xX])\] ([A-Za-z0-9][\w.-]*)/); if (!m || !rounds.length) continue; const head = rounds.at(-1).h; rounds.at(-1).items.push(l); const homes = named.filter(([, ls]) => ls.includes(l)); if (m[1] === ' ' && !KEPT.includes(m[2])) { if (homes.length !== 1) bad.push(m[2] + ': on ' + homes.length + ' named files'); else { const [f, ls] = homes[0]; if (headOf(ls, ls.indexOf(l)) !== head) bad.push(m[2] + ': not under its round in ' + f); console.log('moved ' + m[2] + ' -> ' + f + ' | ' + head); } if (def.includes(l)) bad.push(m[2] + ': still in the default'); } else { if (homes.length) bad.push(m[2] + ': a kept line on a named file'); if (!def.includes(l) || headOf(def, def.indexOf(l)) !== head) bad.push(m[2] + ': not kept under its round'); } } const order = rounds.map((x) => x.h); for (const { h, items } of rounds) { const gone = items.length > 0 && items.every((l) => !def.includes(l)); if (gone === def.includes(h)) bad.push(h.slice(0, 50) + (gone ? ': emptied, still in the default' : ': missing from the default')); } for (const [f, ls] of named) { const at = ls.filter((l) => l.startsWith('## ')).map((h) => order.indexOf(h)); if (at.some((n, i) => n < 0 || (i > 0 && n <= at[i - 1]))) bad.push(f + ': rounds not copied in the order of the default'); if (ls[0] !== '# Roadmap: ' + f.slice(0, -3)) bad.push(f + ': no title line'); } let j = 0; for (const l of def.slice(def.findIndex((l) => l.startsWith('## ')))) { while (j < base.length && base[j] !== l) j++; if (j === base.length) { bad.push('default: a line not on the base or out of its order: ' + l.slice(0, 60)); break; } j++; } console.log(bad.length ? bad.join('\n') : 'placement: ok'); process.exitCode = bad.length ? 1 : 0"
```

## 1. The base (phase 1, the conducting session)

- [x] 1.1 Conductor: once `origin/multi-roadmaps` has merged `origin/main` (after `git fetch origin`,
  `git merge-base --is-ancestor <origin/main head> origin/multi-roadmaps` exits 0, the head being the
  one `multi-roadmaps` merged), merge into the branch, in this order, `origin/multi-roadmaps` and then
  `origin/main`, each with `git merge --no-ff`; any conflict goes to the tdd-implementer at once. Each
  merge commit's message names the head it merged (`origin/multi-roadmaps <sha>`, `origin/main <sha>`).
  Check: `git merge-base --is-ancestor origin/multi-roadmaps HEAD` and
  `git merge-base --is-ancestor origin/main HEAD` exit 0;
  `git diff origin/main HEAD -- openspec/roadmap.md` prints nothing (no merged side edits that file:
  `multi-roadmaps` does not, and this branch has not yet);
  `openspec validate split-roadmaps --type change --strict` passes.
- [x] 1.2 Conductor: compare the open lines of the merged `openspec/roadmap.md`
  (`grep -nE '^- \[ \] ' openspec/roadmap.md`) with the table of 2.1. When they differ (a line ticked
  on `main`, a line opened there), edit the table of 2.1 to the merged lines by the rule of 2.1, and the
  fronts named in proposal.md and in [release.md](release.md) when a file is added or dropped, in one
  commit before phase 2 starts (`CLAUDE.md`: a merge of the base that supersedes a plan statement edits
  proposal.md and tasks.md in the same commit). Check: every open id the grep prints is a row of the
  table, and no row names an id the grep does not print.

## 2. The split (phase 2)

- [x] 2.1 Write the named roadmap files, one per front that receives a line, each starting with
  `# Roadmap: <front>`, then for each source round, in the order of the default file: one blank line,
  the round's heading copied byte for byte, and its moved lines in their order, each copied byte for
  byte from the merged base; the file ends with a newline. Expected placement after the phase 1 merge of `origin/main` 9534776e (the
  default file's order; task 1.2 dropped `own-files-by-content`, `test-private-tmpdir` and `fast-suite`,
  ticked on `main`, and added `slow-files-split-2` and `acceptance-ids-from-list-items`, opened there):

  | Id | Roadmap file | Source round heading |
  |---|---|---|
  | `compozy-driver-gaps` | `openspec/roadmaps/compozy.md` | `## Round 21b: the CompozyOS driver's dogfood` |
  | `coordination-panels` | `openspec/roadmaps/panels.md` | `## Round 23: the panels` |
  | `coordination-cleanup` | `openspec/roadmaps/coordinator.md` | `## Round 24: the cleanup` |
  | `own-files-scan-tests` | `openspec/roadmaps/suite.md` | `## Round 28t: follow-ups of state-listing-speed` |
  | `slow-files-split-2` | `openspec/roadmaps/suite.md` | `## Round 29: a fast suite, named roadmaps, and a conductor that needs no session per change` |
  | `acceptance-ids-from-list-items` | `openspec/roadmaps/suite.md` | `## Round 29: ...` (the same heading) |
  | `helper-conductor` | `openspec/roadmaps/coordinator.md` | `## Round 29: ...` (the same heading) |
  | `train-renumber-links` | `openspec/roadmaps/train.md` | `## Round 29: ...` (the same heading) |
  | `status-roadmap-of-open-change` | `openspec/roadmaps/panels.md` | `## Round 29: ...` (the same heading) |
  | `test-map-named-roadmaps` | `openspec/roadmaps/suite.md` | `## Round 29: ...` (the same heading) |
  | `roadmap-named-nits` | `openspec/roadmaps/coordinator.md` | `## Round 29: ...` (the same heading) |
  | `archive-rewrite-links` | `openspec/roadmaps/train.md` | `## Round 29: ...` (the same heading) |

  So `suite.md` holds Rounds 28t and 29; `coordinator.md` Rounds 24 and 29; `train.md` Round 29;
  `panels.md` Rounds 23 and 29; `compozy.md` Round 21b. No file for `setup` or `loose`. Kept in the
  default: `jira-entry-live` (Round 20b), `split-roadmaps` and the ticked `fast-suite` and
  `multi-roadmaps` (Round 29). The rows follow requirements Q4 and the rule below, applied at the final
  merge of `main` (3.2): `multi-roadmaps` was ticked on `main` before that merge, so it is not a row; it
  stays in the default ticked, byte for byte as `main` has it; the five last rows are the lines opened
  on `main` after the phase 1 merge.
  The rule for a line not in the table (one opened on `main` before the final merge): it moves by its
  subject to `coordinator` (the roadmap and change coordinators, their loops, runs, sessions and
  locks), `train` (the delivery train, the release, the merge and the archive), `suite` (the test
  suite, its gates and the test map), `setup` (project setup, `/devkit project` and the intake of a
  request), `panels` (the panels, the status bar and the status line), `compozy` (the CompozyOS driver
  and its kit), or `loose` when no front fits, under a copy of its own round's heading, at the place of
  that round in the default file's order; a line that is ticked on the base stays in the default.
  Check: the listRoadmaps check exits 0 and its `roadmaps:` line names `default` and each written file
  (after the final merge of `main`: `default 74, compozy 1, coordinator 3, panels 2, suite 4, train 2`) (AC-1, AC-2).
- [x] 2.2 Edit `openspec/roadmap.md`: replace the note (from `> Order of the remaining work` through
  `> feature.`, lines 3 to 21 at the plan base) with the one line
  `` The open work lives in the named roadmaps under `openspec/roadmaps/`, one per front; this file keeps the done rounds as history, and the live proof of the Jira entry (Round 20b), which a test reads here. ``
  keeping one blank line before and after it; remove each line 2.1 moved; remove each round heading
  whose every line moved (after the phase 1 merge Rounds 21b, 23, 24 and 28t; Round 28j keeps its ticked line) together with the blank
  line that separated it from the next round; leave every other line byte for byte (Rounds 25d, 28j and
  Round 29 keep their headings, the empty headings of Rounds 22, 28b, 28f, 28h, 28i, 28o and 28m stay).
  No test pins the note (searched: `Order of the remaining`, `remaining work`, `live check of a
  feature` in every `*.mjs`, `*.md`, `*.yaml` and `*.py` outside the archive: only the roadmap itself).
  Check: the placement check prints `placement: ok`; `grep -c '^> Order of the remaining work'
  openspec/roadmap.md` prints 0 (the kept `split-roadmaps` line quotes the phrase, so the check reads the
  note's own `> ` lines); `grep -Fc 'The open work lives in the named roadmaps under'
  openspec/roadmap.md` prints 1; `grep -cE '^- \[ \] ' openspec/roadmap.md` prints 2;
  `python3 scripts/check.py` passes (AC-1 to AC-5).
- [x] 2.3 Run the tests that read the live roadmap, by name, and change none of them (searched for
  `readRepo('openspec', 'roadmap.md')`, `readRoadmap(` on the repository root, `openspec/roadmaps` and
  each open id in every test under `plugins/` and `scripts/`; every other hit writes a scratch roadmap).
  Each test's invariant, at the plan base, and why the split keeps it:
  - `change-loop-remote-state.test.mjs:381` "jira-entry AC-10 the roadmap has the live-proof follow-up
    after jira-entry": in the default, `## Round 20b: live proof of the Jira entry` follows
    `## Round 20: the Jira entry` and holds exactly `jira-entry-live` (after: `jira-entry`), its text
    naming the disposable test task, whatever its tick. Kept: the line stays (AC-3).
  - `change-loop-compozy.test.mjs:338` "change-loop docs: the design records the answers" (line 382):
    the ticked `review-writer-prompt` line of the default says "touches only tests" and "fenced
    example". Kept: a ticked line stays (AC-4).
  - `change-loop-compozy.test.mjs:1137` "stage-roles docs: the roadmap line of stage-roles keeps its
    text, and every carried item moved to coordinator-loop-fixes": the ticked `stage-roles` and
    `coordinator-loop-fixes` lines of the default, parsed whole. Kept (AC-4).
  - `change-loop-post-merge.test.mjs` (split out of `change-loop.test.mjs` on `main` before the phase 1
    merge; at the plan base `change-loop.test.mjs:3313`) "post-merge-validate 3: the roadmap line names the merge check and the
    sibling that counts evidence attempts": the ticked `post-merge-validate` line of the default. Kept
    (AC-4).
  - `guard.test.mjs:1375` "field-fixes 12 roadmap: the round 17b line is read before round 18":
    `readRoadmap` of the repository root (the default) has `Round 17b: field fixes of 0.16.0` after
    `Round 17:` and before `Round 18:`, with `coordinator-field-fixes` (after: `change-coordinator`).
    Kept (AC-4).
  - `change-loop-declared.test.mjs:1308` "coordinator-loop-fixes AC-20 T140 the config context holds
    the Live roadmap rule right after Test history": the `Live roadmap:` line of
    `openspec/config.yaml`, which this change does not edit. Kept.
  Check: `node scripts/test-suite.mjs --concurrency=2 plugins/openspec/hooks/change-loop-remote-state.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/change-loop-declared.test.mjs`
  exits 0 with 0 failing tests; `git diff origin/main HEAD --stat -- plugins scripts` lists only the
  files `multi-roadmaps` brought and nothing of this change (AC-6).
- [x] 2.4 Gate: the command of 2.3, `node scripts/test-suite.mjs --own-files --concurrency=2`,
  `python3 scripts/check.py`, the placement check, the listRoadmaps check and
  `openspec validate split-roadmaps --type change --strict` exit 0 (AC-1 to AC-6). Before
  `multi-roadmaps` is on `main` the own files include its code, so `--own-files` selects its tests too;
  this row is retaken in 3.3.

## 3. The final base merge (phase 3)

- [x] 3.1 Conductor: once `multi-roadmaps` is on `main` (after `git fetch origin`,
  `git merge-base --is-ancestor <the multi-roadmaps head merged in 1.1> origin/main` exits 0), merge
  `origin/main` into the branch with `git merge --no-ff`, the message naming the head; a conflict in
  `openspec/roadmap.md` or a named file goes to the tdd-implementer at once (3.2). Repeat this task and
  3.2 at every later merge of the base before the pull request merges. Check:
  `git merge-base --is-ancestor origin/main HEAD` exits 0;
  `openspec validate split-roadmaps --type change --strict` passes.
- [x] 3.2 Apply 2.1 and 2.2 to what the merge brought. A line ticked on `main` since 1.1 stays in the
  default ticked under its round heading (the heading restored where 2.2 removed it, at its base
  place) and leaves its named file, with its copied heading when that round keeps no line there, and
  the file when it keeps no line (then the file's front is dropped from proposal.md and release.md in
  the same commit). A line opened on `main` moves by the rule of 2.1 (a new front's file is named in
  proposal.md and release.md in the same commit). A line edited on `main` is copied again byte for
  byte. Check: the placement check prints `placement: ok` and the listRoadmaps check exits 0, both with
  `BASE` unset after 3.1's fetch; the `moved` lines are the table of 2.1 less the lines ticked on
  `main` plus the lines opened there (AC-1 to AC-4).
- [x] 3.3 Gate: `node scripts/test-suite.mjs --own-files --concurrency=2 && node scripts/test-suite.mjs --concurrency=2 plugins/openspec/hooks/change-loop-declared.test.mjs && python3 scripts/check.py && openspec validate split-roadmaps --type change --strict && node plugins/openspec/hooks/roadmap-loop.mjs status --lang en`
  (the gate of 2.4 green after 3.1, and the status command) exits 0 and prints a `Roadmaps in
  this project` table before the board, with one row `default` first and one row per named file by
  name, each `<done> of <total> done`, no `invalid` row (after the final merge the totals are 74, 1, 3, 2, 4 and
  2 for `default`, `compozy`, `coordinator`, `panels`, `suite` and `train`, and 0 done in each named file); the
  `--own-files` run's `selected` lines name the four tests `scripts/test-map.json` maps
  `openspec/roadmap.md` to (`change-loop-compozy`, `change-loop-post-merge`, `change-loop-remote-state`
  and `plugins/openspec/hooks/guard.test.mjs`) (AC-1 to AC-7). The pr-verifier records in `evidence.md` the outputs of the
  listRoadmaps check, the placement check (its `moved` lines are the placement table as delivered) and
  the status command, under `proof/` when long, each with the merged heads of 3.1; and the
  `--own-files` row as its own `pass` row with the run's `selected` and `suite:` lines.

## Workflow follow-up

- The pull request opens only after `multi-roadmaps` is on `main` (3.1).
- The train runs the whole suite (`node scripts/test-suite.mjs && python3 scripts/check.py`).
- This change's archive ticks `split-roadmaps` in the default roadmap's Round 29; the archive of a
  moved line's change ticks it in its named file (`multi-roadmaps`, change-delivery delta).
- Before `enable-auto-merge`, the delivery reads `release.md` (`packs: []`): no version, no
  `CHANGELOG.md` entry and no ADR number to write.
