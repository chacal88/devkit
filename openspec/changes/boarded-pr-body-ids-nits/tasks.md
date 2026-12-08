<!-- devkit-stage tasks result=passed attempt=1 commit=5aa4b7c664ed994b36a87188fdce753dd0aa4eb6 -->
# Tasks

Change: `boarded-pr-body-ids-nits` · Date: 2026-12-07 · Script: `devkit-lite` (no `design.md`) · Plan base: `main` 9d6ed0cc ·
Requirements: [requirements.md](requirements.md) · Proposal: [proposal.md](proposal.md) · Release note: [release.md](release.md) ·
Spec delta: none (`skip_specs: true`).

Edited: `plugins/openspec/hooks/train-loop.mjs` (the `edit-pr-body` line of `boardedSet`, line 646, only) and
`plugins/openspec/hooks/delivery-train-next.test.mjs` (two new tests, one import line). Read and left alone:
`collectState`, `nextStep`, `archiveNext`, `bodyItem` (`deliver-check.mjs`), the record functions of `train-loop.mjs`
(a sibling change edits them) and the fixtures (`delivery-train-fixtures.mjs`). No file is added or moved, so
`scripts/test-map.json` stays as it is: `delivery-train-next.test.mjs` is already in `files` and `direct` of
`train-loop.mjs`. No task bumps a version or numbers an ADR: `release.md` carries the release.

Run every test through `node scripts/test-suite.mjs` (never bare `node --test`), as a background command of the tool,
with `TMPDIR=/var/tmp/ds` (the gate-run folder `CONTRIBUTING.md` names), and never while another suite holds the machine (the whole-suite lock). Save each
run's `selected` lines, its `suite:` line and `uptime` under `openspec/changes/boarded-pr-body-ids-nits/proof/`, as
extracted lines only, with no home path. A mutation (1.4) is a hand edit to the working tree. It is undone by the
inverse hand edit, never by a destructive git command, and it is never committed.

Test table. Each new test's name starts `boarded-pr-body-ids-nits T<n>`. Each has a comment above it naming its
invariant, its layer and its suite, worded as below.

| Test | AC (variant) | Invariant | Layer | Suite | Red by |
|---|---|---|---|---|---|
| `boarded-pr-body-ids-nits T1` | AC-1 (an `edit-pr-body` step with no `missing`) | a pull request whose next step is `edit-pr-body` with no `missing` field is skipped with the reason `its next step is edit-pr-body: its body is missing ` (empty list), not as an unreadable state | `train-loop.mjs#boardedSet`, loaded as `train-loop.mjs?no-missing` with a `deliver-check.mjs` wrapper, on the fake git and the simulated GitHub | `delivery-train-next.test.mjs` | M1: the `\|\| []` guard removed (the base) |
| `boarded-pr-body-ids-nits T2` | AC-2 (an archive pull request with an incomplete body, beside a change pull request with one) | the delivery check never judges an archive pull request's body: its item 8 is met with no missing item, its next step is `boarded`, and `boardedSet` boards it and gives it no `skipped` entry, while a change pull request's body gap is skipped | `deliver-check.mjs#collectState`, `nextStep`, and `train-loop.mjs#boardedSet`, on the fake git and the simulated GitHub | `delivery-train-next.test.mjs` | M2a: `boardedSet` sends an archive to the `edit-pr-body` branch; M2b: the post-merge item 8 reads the body |
| `boarded-pr-body-ac-ids T1`, `T2` (existing, unedited) | no behaviour change for a step that carries `missing` | the reason text with its items | `train-loop.mjs#boardedSet` | `delivery-train-next.test.mjs` | stay green through every task |

Other tests that pin `skipped` stay green unedited: `delivery-train-depart.test.mjs` (P9 boarded set, draft T16) and
`train-head.test.mjs` (`train-head-gate` J3, J4). The reason text is pinned by no other test file. A search of every
`*.test.mjs` and `scripts/` for `its next step is edit-pr-body` and `its body is missing` finds only the two tests above.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.3, 1.4, 2.2 |
| AC-2 | 1.2, 1.4, 2.2 |

## 1. The guard and the archive pinned (one phase, test first)

- [ ] 1.1 Red, AC-1. In `delivery-train-next.test.mjs`, add `import { registerHooks } from 'node:module';` to the
  import block. After `boarded-pr-body-ac-ids T2`, add a helper `looseTrain()`. On its first call it runs
  `registerHooks({ resolve })`, once per process. The `resolve` hook answers only the specifier `./deliver-check.mjs`
  from a parent URL that ends with `/train-loop.mjs?no-missing`. To that parent it returns `{ shortCircuit: true, url }`,
  where `url` is a `data:text/javascript,` URL of this wrapper: `import * as real from <deliver-check file URL>`,
  `export * from <the same URL>`, and
  `export function nextStep(state) { const n = real.nextStep(state); if (n.step !== 'edit-pr-body') return n; const { missing, ...rest } = n; return rest; }`.
  The file URL is `new URL('./deliver-check.mjs', import.meta.url).href`, so the wrapper reads the module already
  loaded. Every other request goes to `next(specifier, context)`. The helper returns
  `await import(new URL('./train-loop.mjs?no-missing', import.meta.url).href)`. Then add async test T1 on
  `project({ train: 'true' })`, with one change `beta` whose body is set by
  `p.sim.setPr(beta.number, { body: 'beta\nopenspec/changes/beta/evidence.md\n' })`. It asserts:
  - `[p.next('beta').step, p.next('beta').missing]` is `['edit-pr-body', ['AC-1']]`: the real `nextStep` still
    carries the list;
  - `loose.boardedSet !== train.boardedSet`;
  - `loose.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' })` gives `boarded` `[]` and `skipped`
    deep-equal to
    `[{ number: beta.number, branch: 'beta', why: 'its next step is edit-pr-body: its body is missing ' }]`;
  - then `noScratch(p)`.

  The comment above T1 states its invariant, layer and suite from the test table. It also states why the hook is
  there: no fixture yields an `edit-pr-body` step without `missing`, because `bodyItem` leaves it out only with no
  pull request, and `nextStep` gives `open-pr` there first. Check: run
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-"`
  and see T1 fail on `skipped`. The actual `why` is
  `cannot read its state: Cannot read properties of undefined (reading 'join')`: `boardedSet`'s `try` catches the
  `TypeError`, so nothing throws. The two `boarded-pr-body-ac-ids` tests pass. Save the run as
  `proof/red-base-t1.txt`; its evidence row reads `pass: red on the base as the plan expects`, with the counts.
- [ ] 1.2 AC-2, the archive pinned. In the same file, after T1, add test T2 on `project()`. Add a change `beta` with the
  body of 1.1. Then `const gamma = addArchive(p, 'gamma')` and `p.sim.setPr(gamma.number, { body: '' })`, so the
  archive's body names neither an AC id nor `openspec/changes/gamma/evidence.md`. T2 asserts:
  - with `const state = deliver.collectState(gamma.wt, 'gamma', { env: p.env })`,
    `[state.items[7].status, state.items[7].details.missing]` is `['met', []]`, and `deliver.nextStep(state).step` is
    `'boarded'`;
  - `[p.next('beta').step, p.next('beta').missing]` is `['edit-pr-body', ['AC-1']]`;
  - with `train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' })`, the `boarded` list mapped to
    `` `${b.kind}:${b.id}` `` is `['archive:gamma']`, and `skipped` deep-equals
    `[{ number: beta.number, branch: 'beta', why: 'its next step is edit-pr-body: its body is missing AC-1' }]`;
  - then `noScratch(p)`.

  The comment above T2 states its invariant, layer and suite from the test table, and the reason the archive is not
  judged. `collectState` takes the post-merge branch for an archived folder, with item 8 `checked` and the body
  never read. `nextStep` hands the state to `archiveNext`, which has no `edit-pr-body` step (ADR 0022 decision 2).
  Check: the 1.1 run passes T2 at the base. T2 pins today's behaviour; 1.4 proves it red under M2a and M2b.
- [ ] 1.3 Green, AC-1. In `plugins/openspec/hooks/train-loop.mjs` `boardedSet`, line 646, replace
  `next.missing.join(', ')` with `(next.missing || []).join(', ')`. That is the guard `deliver-check.mjs` uses for the
  same field in its `edit-pr-body` message. Change nothing else in the file. Check: the 1.1 command passes T1, T2 and
  both `boarded-pr-body-ac-ids` tests. `git diff origin/main -- plugins/openspec/hooks/train-loop.mjs` shows that one
  line. `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` is empty.
- [ ] 1.4 The mutation runs, AC-1 and AC-2. Run the 1.1 command once per mutation, each on the green tree of 1.3, and
  undo each mutation before the next one:
  - M1: take the `|| []` guard out of line 646 again. T1 fails with the `cannot read its state:` entry, and T2 passes.
  - M2a: in `boardedSet`, change the condition `else if (next.step === 'edit-pr-body')` to
    `else if (next.step === 'edit-pr-body' || kind === 'archive')`. T2 fails on `skipped`, which gains a `gamma`
    entry, and T1 passes.
  - M2b: in `deliver-check.mjs` `collectState`, in the post-merge branch, change `checked(8, 'body', { missing: [] })`
    to `bodyItem(id, { pr: { body: '' } }, [])`. T2 fails on item 8, which is `open` with `missing`
    `['gamma', 'openspec/changes/gamma/evidence.md']`.

  Save each run as `proof/mutation-m1.txt`, `proof/mutation-m2a.txt` and `proof/mutation-m2b.txt`. Each is its own
  evidence row, reading `pass: red under <mutation> as the plan expects`. Check: after the last undo, the two
  `git diff origin/main` commands of 1.3 give the same result as in 1.3, and the 1.1 command passes all four tests.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` green (AC-1, AC-2). The run's `selected` lines and `suite:` line are their own `pass` row in `evidence.md`.

## 2. Evidence

- [ ] 2.1 `openspec validate boarded-pr-body-ids-nits --type change --strict` passes on the working tree.
- [ ] 2.2 Real-git proof of T1 and T2 (AC-1, AC-2):
  `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-ids-nits "`.
  Its `selected` and `suite:` lines go under `proof/` and form a row of their own in `evidence.md`.
- [ ] 2.3 Gate: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` green after the last merge of `origin/main` (AC-1, AC-2). The run's `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, handed to the pr-verifier.

## Workflow follow-up

- The pull request body names `boarded-pr-body-ids-nits`, AC-1, AC-2 and `openspec/changes/boarded-pr-body-ids-nits/evidence.md`.
- Archive the change after its train merges.
