<!-- devkit-stage tasks result=passed attempt=2 commit=3b9d529134565d2031d41f8faf046809f6998f50 -->
# Tasks

Change: `train-leave-argument-checks` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
`3b9d5291`, the branch after merging `origin/main` at `a2dc26d0` (train 65). Script: `devkit-lite` (no `design.md`: the how is H-1 to H-3 below).

## How (H-1 to H-3)

- **H-1, the two guards' place.** Both live in `plugins/openspec/hooks/train-loop.mjs` and nowhere else
  (`requirements.md`): `parseDepart` (the command line of `depart`, about line 1003) and `leaveProblem`
  (about line 810, called first by the exported `depart()`). No other function, message key or file of a
  pack changes; the reply stays `render(lang, 'train-refused', { error })` through `refusal`.
- **H-2, `parseDepart`.** When `a === '--why'` and its next argument is one of `--update`, `--lang`,
  `--leave`, `--why` (the options of `depart`), the next argument is not consumed (the index does not
  advance), the refusal is `--leave <open>: --why has no reason (the next argument is the option <opt>)`
  when a `--leave` is open, and stays `--why has no --leave before it` when `open === null`; `open` is then
  cleared, so no second `has no --why` refusal is made (a refusal is first-wins already, `refused ??=`).
  Parsing goes on, so a later `--lang` still sets the reply's language and the option itself is read as
  an option (`--update` sets `update`). Unterminated input is unchanged: a `--why` that is the last
  argument stays the usage error `--why needs a value` (exit 3). T22's usage-error loop (lines 385 to 387)
  appends `--lang en` to each of its cases, so its case `['--leave', '12', '--why']` runs today as
  `--leave 12 --why --lang en` and would turn into an exit-2 refusal under this guard; task 1.1 moves its
  `--lang en` before the case's arguments, so `--why` is truly last and the case still pins exit 3. A reason that starts with `--` and is no option of `depart`
  (`--force-it`) stays a reason; an unknown option elsewhere stays the usage error it is today.
- **H-3, `leaveProblem`.** One loop in leave order: for each entry, first whether its number was given by
  an earlier entry (`--leave <n> is given twice`, the command line's text), then the reason checks
  (`UNFIT_REASONS`); the first problem wins, and the `--update` check stays after the loop. On the
  command line a repeated number is refused at parse, before any reason is read, so for one input holding
  an unfit reason before a repeated number the command line names the repeat and the API names the
  reason; both refuse with exit 2 before any gh call or lock, which is what AC-2 asks.

## Tests

The texts the change adds are new; the grep of the test files for `given twice`, `has no --leave before
it` and `has no reason` finds T22 of `delivery-train-after.test.mjs` (lines 353 and 356 to 358, texts not
changed) and the documents check of the same file (line 527, `/given twice/`, not changed); one test passes an option of `depart`
after `--why`: T22's usage-error loop (lines 385 to 387) runs `['--leave', '12', '--why']` with `--lang en`
appended and expects exit 3, which the new guard would make an exit-2 refusal; it is a row of the table
below and task 1.1 edits it. No other test passes a reason that is an option of `depart`.

| Test (in `plugins/openspec/hooks/delivery-train-after.test.mjs`, between T22 and T23) | Invariant | Layer | Suite | AC |
| --- | --- | --- | --- | --- |
| `delivery-train draft T22` (existing; its usage-error loop at lines 385 to 387 only) | a malformed command line (a flag with no value, an unknown option, an extra argument) is a usage error, exit 3; with `--lang en` placed before each case's arguments, `--leave 12 --why` ends on `--why` and stays the `--why needs a value` usage error | the command line, `train.main(['depart', ...])` through `departMain`, on the fake git | `delivery-train-after.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 |
| `delivery-train leave-checks T22a: a --why followed by an option of depart has no reason and is refused, the option not read as the reason, with no gh call and no lock` | a `--why` whose next argument is an option of `depart` is refused with its exact error before git, GitHub or the lock is touched, and the option is never the reason | the command line, `train.main(['depart', ...])` through the file's `departMain`, on the fake git (ADR 0041), in `p.t.main` and in a folder with no git as T22 does | `delivery-train-after.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1, AC-3 |
| `delivery-train leave-checks T22b: depart() refuses a number given twice in leave with the command line's text, checked in leave order, with no gh call and no lock` | the exported `depart()` refuses a repeated number with the same text as the command line before git, GitHub or the lock is touched | the exported `depart()` and `leaveProblem`, on the fake git | `delivery-train-after.test.mjs`, run by `node scripts/test-suite.mjs` | AC-2, AC-3 |

T22a's cases, each in `en` and `pt-BR`, each asserting `[code, out]` deep-equal to `[2, { version: 1,
result: 'refused', error, reply: render(lang, 'train-refused', { error }) }]`:
`--leave 12 --why --update --lang <lang>` (option `--update`), `--leave 12 --why --lang <lang>` (option
`--lang`, its value still read as the language), `--leave 12 --why --leave 13 --why x --lang <lang>`
(option `--leave`), `--leave 12 --why --why x --lang <lang>` (option `--why`), and
`--why --update --lang <lang>` (`--why has no --leave before it`). Then the gh call list is empty, the
lock `holdLock(p, 1)` made is still there, and `--leave #12 --why --force-it --lang en` answers
`[1, 'running']` (a free reason starting with `--` goes on to the lock).

T22b: `train.depart(p.t.main, { env: depEnv(p), tmp: p.scratch, lang, gh, leave: [{ number: 12, why: 'x' },
{ number: 12, why: 'y' }] })` deep-equals `{ code: 2, out: { version: 1, result: 'refused', error: '--leave
12 is given twice', reply: render(lang, 'train-refused', { error }) } }` in `en` and `pt-BR`, and its error
equals the one `departMain` gives for `--leave 12 --why x --leave 12 --why y`; `leaveProblem` gives
`--leave 12 is given twice` for `[12 'x', 13 'x', 12 '']` and for `[12 'x', 12 'y']` with `{ update: true
}`, `the reason of --leave 12 is empty` for `[12 '', 12 'x']`, and `null` for `[12 'x', 13 'y']`; the gh
call list is empty and the held lock is still there.

## Estimate and risks

Estimate: optimistic 1 h, likely 2 h, pessimistic 3.5 h (the gate's runs on the Avell included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| T22a and T22b, red first (1.1) | 0.5 | Testing | LOW |
| `parseDepart` guard (1.2) | 0.25 | Core | LOW |
| `leaveProblem` duplicate check (1.3) | 0.25 | Core | LOW |
| Gate runs and proof files (1.4) | 1 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| Not consuming the option changes another accepted command line | LOW × MEDIUM | only the four options of `depart` are not consumed; T22's existing cases and the `--force-it` case of T22a pin the rest |
| The base moves again after `3b9d5291` | LOW × LOW | train 65, merged at `3b9d5291`, touched none of `train-loop.mjs`, `delivery-train-after.test.mjs` or `scripts/test-map.json`; a later merge of `origin/main` that touches one of them runs 1.4 again on the merged head |
| The machine is loaded while the gate runs | MEDIUM × LOW | the gate runs alone, as a background command, and `uptime` is saved with it; no timing is a criterion here |

Assumptions: the test map needs no edit, because no file is added or moved and the map's `files` and
`direct` entries for `plugins/openspec/hooks/train-loop.mjs` both list `delivery-train-after.test.mjs`
(`scripts/test-map.json`, read at the plan base); T22's helpers `departMain`, `holdLock`, `depEnv` and
`project` serve both new tests unchanged.

## 1. The two guards and their tests (phase 1)

- [ ] 1.1 Add T22a and T22b to `plugins/openspec/hooks/delivery-train-after.test.mjs` between T22 and T23,
  each with its `// Invariant: ... Layer: ... Suite: delivery-train-after.test.mjs.` comment as the table
  above states (AC-1, AC-2, AC-3), and in T22's usage-error loop (lines 385 to 387) call
  `departMain(p.t.main, p, ['--lang', 'en', ...args], gh)` instead of appending `--lang en`, so the case
  `['--leave', '12', '--why']` ends on `--why` and still expects exit 3 (invariant, layer and suite: the
  T22 row of the table above). This red run is expected to fail and is no gate. Check: `node
  scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs`, output saved as
  `openspec/changes/train-leave-argument-checks/proof/red.txt`, fails exactly T22a and T22b and passes
  every other test of the file, T22 included (its edited loop passes before the fix too).
- [ ] 1.2 The `parseDepart` guard of H-2 in `plugins/openspec/hooks/train-loop.mjs` (AC-1). Check: T22a
  passes and T22 still passes in `node scripts/test-suite.mjs
  plugins/openspec/hooks/delivery-train-after.test.mjs`.
- [ ] 1.3 The duplicate check of H-3 in `leaveProblem` of `plugins/openspec/hooks/train-loop.mjs` (AC-2).
  Check: T22b passes in the same run; `git diff --name-only` and `git status --short` list no file outside
  `plugins/openspec/hooks/train-loop.mjs`, `plugins/openspec/hooks/delivery-train-after.test.mjs` and
  `openspec/changes/train-leave-argument-checks/`.
- [ ] 1.4 Gate: `node scripts/test-suite.mjs --own-files && node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs && python3 scripts/check.py` green, output in `openspec/changes/train-leave-argument-checks/proof/gate-1.txt`; covers AC-1, AC-2 and AC-3.

## Workflow follow-up

- `origin/main` at `a2dc26d0` (train 65) is merged at `3b9d5291`; a later merge of the base
  that touches `train-loop.mjs` or `delivery-train-after.test.mjs` runs 1.4 again on the merged head.
- The pr-verifier writes `evidence.md`: the selective gate part (`--own-files`) and the lone file run are
  each their own `pass` row, with their `selected` lines and `suite:` line.
- The delivery reads `release.md` (`devkit-openspec: patch`): the version, the `CHANGELOG.md` entry and
  the pins are written at the merge; no task bumps them. The train runs the whole suite on real git.
