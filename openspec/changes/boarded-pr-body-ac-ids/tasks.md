<!-- devkit-stage tasks result=passed attempt=2 commit=98cc9fc4fd87fd96a899868c93ddd75c267d168f -->
# Tasks

Change: `boarded-pr-body-ac-ids` · Date: 2026-12-07 · Script: `devkit-lite` (no `design.md`) · Plan base: `main` ea12f76e ·
Requirements: [requirements.md](requirements.md) · Proposal: [proposal.md](proposal.md) ·
Spec delta: [specs/delivery-train/spec.md](specs/delivery-train/spec.md).

Edited: `plugins/openspec/hooks/train-loop.mjs` (`boardedSet` and its header comment only),
`plugins/openspec/hooks/delivery-train-next.test.mjs` (new cases, one import line), `docs/openspec-flow.md` (one
sentence). Shared function edited: `boardedSet`. Read and left alone: `nextStep`, `bodyItem` (`deliver-check.mjs`).
No file is added or moved, so `scripts/test-map.json` stays as it is (`delivery-train-next.test.mjs` is already in
`files` and `direct` of `train-loop.mjs`). No task bumps a version or numbers an ADR: `release.md` carries the release.

Run every test through `node scripts/test-suite.mjs` (never bare `node --test`), as a background command, with
`TMPDIR=/var/tmp/<scratch>` and `--concurrency=3`, and no run while another suite runs on the machine; save each gate's
output under `openspec/changes/boarded-pr-body-ac-ids/proof/` with `uptime`. Each new test's name starts
`boarded-pr-body-ac-ids T<n>`, with a comment above it naming its invariant, its layer (`train-loop.mjs#boardedSet`
on the fake git and the simulated GitHub) and its suite (`delivery-train-next.test.mjs`).

The reason string, used verbatim by the code, the tests, the doc and the spec delta:
`its next step is edit-pr-body: its body is missing <items>`, where `<items>` is `next.missing.join(', ')`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.3 |
| AC-2 | 1.2, 1.3 |
| AC-3 | 1.1, 1.3, 1.5 |
| AC-4 | 1.1, 1.2, 1.4, 2.2 |

## 1. The body gap named in skipped (one phase, test first)

- [x] 1.1 Red, AC-1 and AC-3. In `delivery-train-next.test.mjs`, after the P9 N15 cases, add case T1 on
  `project({ train: 'true' })` with five changes added in order: `alpha` (complete), `beta` (body set by
  `p.sim.setPr(beta.number, { body: 'beta\nopenspec/changes/beta/evidence.md\n' })`, so only `AC-1` is missing),
  `gamma` (complete body, `p.sim.setChecks(gamma.number, [CHECK('check', 'fail'), CHECK('devkit-reviews', 'pass')])`),
  `delta` (`p.sim.setPr(delta.number, { body: '' })`, not a draft), `epsilon` (`p.sim.setPr(epsilon.number,
  { isDraft: true, body: 'epsilon\nopenspec/changes/epsilon/evidence.md\n' })`, a draft lacking `AC-1`). It asserts:
  `p.next('beta')` is `edit-pr-body` with `missing` `['AC-1']`, `p.next('delta')` is `edit-pr-body` with `missing`
  `['delta', 'AC-1', 'openspec/changes/delta/evidence.md']`, and `p.next('epsilon')` is `edit-pr-body` (the
  unchanged `nextStep` order, item 8 before the draft). This ties the reason to `bodyItem`'s list. Then
  `train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' })` boards `['alpha']` only, and its
  `skipped` deep-equals, in pull request number order, exactly three entries:
  `{ number: beta.number, branch: 'beta', why: 'its next step is edit-pr-body: its body is missing AC-1' }`,
  `{ number: delta.number, branch: 'delta', why: 'its next step is edit-pr-body: its body is missing delta, AC-1, openspec/changes/delta/evidence.md' }`
  and `{ number: epsilon.number, branch: 'epsilon', why: 'its pull request is a draft' }`, the draft's one entry
  with today's reason. `gamma` has no entry. Then `noScratch(p)`. Check: run
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` and see T1 fail on `skipped`
  (today `[]`: `epsilon` stops at `edit-pr-body`, so not even its draft entry is listed). Save that run's output
  under `proof/` as the red run.
- [x] 1.2 Red, AC-2. In the same file, case T2 on `project({ train: 'true' })` with `beta` only, its body missing
  `AC-1` as in 1.1. `nextIn(p)` gives `endOf(r)` `[1, 'end', 'waiting-for-owner', 'train-nothing']` and
  `r.action.detail.skipped` deep-equal to `beta`'s entry. Then `departIn(p)` gives `[r.code, r.out.result]`
  `[1, 'nothing']`, `r.out.skipped` deep-equal to the same entry and no `r.out.record`. `gitOf(p, 'for-each-ref',
  'refs/heads/train')` is `''`, and `noScratch(p)`. A second part adds `alpha` (complete) to a fresh project with the
  same `beta`. There `nextIn(p)` is the `depart` session step whose `detail.skipped` holds `beta`'s entry, and
  `departIn(p)` exits 0 with `r.out.skipped` equal to it and `r.out.boarded` ids `['alpha']`. Import `departIn` from
  `./delivery-train-fixtures.mjs` in the file's import block. Check: the same run as 1.1 fails T2 on
  `detail.skipped` and `out.skipped`.
- [x] 1.3 Green, AC-1, AC-2 and AC-3. In `plugins/openspec/hooks/train-loop.mjs` `boardedSet`, replace the
  `draft-pr` line with a draft check first, then the body. A pull request is a draft when `next.step === 'draft-pr'`,
  or when `next.step === 'edit-pr-body'` and `state.pr?.isDraft === true`. A draft gets its entry with today's
  reason `its pull request is a draft`. Otherwise, when `next.step === 'edit-pr-body'`, push
  `{ number: pr.number, branch: pr.headRefName, why: \`its next step is edit-pr-body: its body is missing ${next.missing.join(', ')}\` }`.
  Each pull request gets at most one entry. The draft is read from the state `boardedSet` already collects:
  `collectState` fetches `isDraft` in a train project (`deliver-check.mjs`, the PR list of item 5 asks for
  `isDraft`, and the state's `pr` carries it when the train is on). No new `gh` field and no edit to `deliver-check.mjs`
  or `nextStep`. The simulated GitHub returns the `isDraft` that `p.sim.setPr` sets, as draft T16 already relies on.
  Every other step stays silent. In the comment above `boardedSet`, say that `skipped` holds a branch naming two
  changes, a draft (whatever its body), a body missing items and an unreadable state. Check: T1 and T2 pass. The
  existing cases that pin `skipped` pass unedited: `delivery-train-depart.test.mjs` (P9 boarded set
  `assert.deepEqual(set.skipped, [], ...)`, draft T16) and `train-head.test.mjs` (`train-head-gate` J3, a draft at
  `verify` with no entry, and J4).
- [x] 1.4 AC-4, the red/green pair. Revert the 1.3 edit in the working tree only, run the file and see T1 and T2
  fail, then restore the edit and see them pass. Both runs' summaries go under `proof/`. No commit is read: compare
  with `git diff origin/main -- plugins/openspec/hooks/train-loop.mjs`.
- [x] 1.5 Docs, AC-3. In `docs/openspec-flow.md`, paragraph "**Drafts and pull requests taken off.**", after the
  sentence ending "in its `depart` action and its `train-nothing` end.", add one sentence. A change pull request
  whose body lacks the change id, an acceptance criterion id or the `evidence.md` link does not board either, and the
  departure lists it in `skipped` with the reason `its next step is edit-pr-body: its body is missing <items>`. A
  draft keeps its one entry with the reason above, whatever its body, and any other step that keeps a pull request
  off adds no entry. Keep the paragraph on one line. The test that pins this
  paragraph is `delivery-train-after.test.mjs` (the `departure` slice from `**The departure.**` to
  `**The record.**`, regex `/draft.*\`skipped\`.*its pull request is a draft/`), and it must still match. Check:
  `python3 scripts/check.py` passes and that test file passes.
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` green (AC-1, AC-2,
  AC-3, AC-4); the run's `selected` lines and `suite:` line are their own `pass` row in `evidence.md`.

## 2. Evidence

- [ ] 2.1 `openspec validate boarded-pr-body-ac-ids --type change --strict` passes on the working tree.
- [ ] 2.2 Real-git proof of T1 and T2:
  `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs --test-name-pattern="^boarded-pr-body-ac-ids "`.
  Its `selected` and `suite:` lines go under `proof/` and form a row of their own in `evidence.md` (AC-4).
- [ ] 2.3 Gate: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` green, after the last merge of
  `origin/main`. Its `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, handed to the
  pr-verifier (AC-1, AC-2, AC-3, AC-4).
