// node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-update-step.test.mjs
// deliver-check.test.mjs, part 4 of 5 (fast-suite D-6): its sections "N5, N6: the step stands where the update and the last step stood", lines 2815 to 2940 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in deliver-check-fixtures.mjs.
// The header of the file before the split: Tests for deliver-check.mjs, part 1 of 3 (suite-speed D-11; the others are deliver-check-cli.test.mjs and deliver-check-archive.test.mjs): the ship config, the staleness, the eight items, the next step and the summary, the resume and the walkthrough, the plan approval on disk and the merge mode up to the stops and the carry-over. What the three parts share is in deliver-check-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnGit } from './guard.mjs';
import { nextStep, collectState, releaseFacts } from './deliver-check.mjs';
import { git, put, commitAll, GIT_ENV } from './test-fixtures.mjs';
import { releaseLayout, stepCommit, baseReleases, noteShip, noteReady, driveToReady, setPrHead, relNext, NOTE_TEXT, REL_FILE, STEP_COMMAND } from './deliver-check-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---- N5, N6: the step stands where the update and the last step stood

test('release-note AC-4 row N6: assign-release comes last, before enable-auto-merge, and after the step\'s commit enable-auto-merge follows', () => {
  const t = noteReady();
  const n = relNext(t);
  assert.equal(n.step, 'assign-release');
  assert.deepEqual([n.number, n.base, n.branch], [12, 'main', 'ship/feat']);
  assert.deepEqual(n.command, STEP_COMMAND);
  assert.match(n.reason, /./);
  stepCommit(t.root);
  setPrHead(t);
  assert.equal(relNext(t).step, 'enable-auto-merge', 'the evidence and the reviews stayed current across the step\'s commit');
  const old = noteReady({ note: null, adr: false });
  assert.equal(relNext(old).step, 'enable-auto-merge', 'a change with no note is delivered as before');
});

test('release-note AC-4 row N6: with auto-merge on, a base that released another change gives assign-release, not wait-merge', () => {
  const t = noteReady();
  stepCommit(t.root);
  baseReleases(t.root, { 'src/other.ts': 'other\n' }, 'ship/feat');
  setPrHead(t, { autoMergeRequest: { enabledAt: '2026-11-24T10:00:00Z' }, mergeStateStatus: 'CLEAN' });
  const n = relNext(t);
  assert.equal(n.step, 'assign-release');
  const current = noteReady();
  stepCommit(current.root);
  setPrHead(current, { autoMergeRequest: { enabledAt: '2026-11-24T10:00:00Z' }, mergeStateStatus: 'CLEAN' });
  assert.equal(relNext(current).step, 'wait-merge', 'a current release waits for GitHub');
});

test('release-note AC-4 row N6: in ship mode pr the step comes before ready', () => {
  const t = noteReady({ ship: 'pr' });
  assert.equal(relNext(t).step, 'assign-release');
  stepCommit(t.root);
  setPrHead(t);
  assert.equal(relNext(t).step, 'ready');
});

test('release-note AC-4 row N6: a train project is never answered assign-release', () => {
  const t = noteReady();
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.equal(s.release.noted, true);
  const n = nextStep({ ...s, train: { error: null, left: null, onTrain: null } });
  assert.equal(n.step, 'boarded');
});

// Review round 1 (D-20): the base released what the step had written (the same versions, ADR 0002 for another record), and a person merged
// it by hand, taking the base's side of every release file; the step's commit carries its record.
test('release-note AC-4 row N6: a branch merged by hand after the step is handed assign-release, not refused', () => {
  const t = noteReady();
  stepCommit(t.root, { record: true });
  baseReleases(t.root, {
    ...releaseLayout({ openspec: '1.1.0', core: '1.0.1', market: '1.1.0', changelog: '# Changelog\n\n## 1.1.0 — other\n\n- **devkit-openspec**: other\n\n## 1.0.0 — first\n\n- **devkit-openspec**: start\n' }),
    'docs/adr/0002-other.md': '# ADR 0002: other\n',
    'src/other.ts': 'other\n',
  }, 'ship/feat');
  spawnGit(['-C', t.root, 'merge', '--no-ff', '--no-commit', 'main'], { encoding: 'utf8', env: GIT_ENV });
  git(t.root, 'checkout', 'main', '--', ...Object.keys(releaseLayout()).filter((p) => !p.startsWith('docs/adr/')));
  commitAll(t.root, 'merge main by hand');
  setPrHead(t);
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.deepEqual([s.release.state.kind, s.release.state.paths], ['unassigned', []]);
  const n = relNext(t);
  assert.equal(n.step, 'assign-release', n.reason);
  assert.deepEqual(n.command, STEP_COMMAND);
});

// Review round 1 (test-coverage nit F9): in a two-prs project the test-branch pull request merged, every item met, the release step stands
// before ready-base, the owner's merge of the base pull request, and ready-base follows the step's commit.
const TWO_PRS_MERGED = {
  base: 'main', testBranch: 'develop', defaultBranch: 'main', defaultOk: true, defaultError: null,
  test: { pr: { number: 13, url: 'https://github.com/o/r/pull/13', state: 'MERGED', headRefName: 'feat', headRefOid: 'a'.repeat(40), mergeable: 'MERGEABLE', mergedAt: '2026-11-22T10:00:00Z' } },
  rerun: null, root: '/w/feat',
  support: { branch: 'feat-develop', exists: false, worktree: null, path: '/w/feat-develop', merging: null, head: null, hasTask: false, hasTest: false, pushed: false },
  resolution: { commits: [], newest: null, verdicts: [], missing: [], stale: [], rejected: [], undisposed: [], round: null, approved: true },
};
test('release-note AC-4 row N6: before ready-base in a two-prs project', () => {
  const t = noteReady({ ship: 'pr' });
  const twoNext = () => nextStep({ ...collectState(t.root, 'feat', { env: t.env }), twoPrs: TWO_PRS_MERGED });
  const n = twoNext();
  assert.equal(n.step, 'assign-release', n.reason);
  assert.deepEqual([n.number, n.base, n.command], [12, 'main', STEP_COMMAND]);
  stepCommit(t.root);
  setPrHead(t);
  const after = twoNext();
  assert.deepEqual([after.step, after.number, after.base], ['ready-base', 12, 'main'], after.reason);
});

test('release-note AC-4 row N5: a branch behind the base is given assign-release in place of update-branch', () => {
  const t = noteReady();
  stepCommit(t.root);
  setPrHead(t, { mergeStateStatus: 'BEHIND' });
  const n = relNext(t);
  assert.equal(n.step, 'assign-release');
  assert.match(n.reason, /behind main/);
  assert.deepEqual(n.command, STEP_COMMAND);
  const old = noteReady({ note: null, adr: false });
  setPrHead(old, { mergeStateStatus: 'BEHIND' });
  assert.equal(relNext(old).step, 'update-branch', 'a change with no note is updated as before');
});

test('release-note AC-4 row N5: a pull request in conflict with the base is given assign-release in place of the conflict stop', () => {
  const t = noteReady();
  stepCommit(t.root);
  setPrHead(t, { mergeable: 'CONFLICTING' });
  assert.equal(relNext(t).step, 'assign-release');
  const old = noteReady({ note: null, adr: false });
  setPrHead(old, { mergeable: 'CONFLICTING' });
  const stop = relNext(old);
  assert.deepEqual([stop.step, stop.item, stop.conflict], ['blocked', 5, true]);
});

// Review round 3 (D-31): the conductor reads `conflict` to apply the checks that need GitHub's report.
test('release-note AC-4 row N5: the assign-release that stands in place of the conflict stop carries conflict true, and the one for a branch behind carries none', () => {
  const t = noteReady();
  stepCommit(t.root);
  setPrHead(t, { mergeable: 'CONFLICTING' });
  const n = relNext(t);
  assert.deepEqual([n.step, n.conflict], ['assign-release', true]);
  assert.deepEqual(n.command, STEP_COMMAND);
  setPrHead(t, { mergeStateStatus: 'BEHIND' });
  const behind = relNext(t);
  assert.equal(behind.step, 'assign-release');
  assert.equal('conflict' in behind, false, 'a branch only behind carries no conflict key');
});

// ---- delivered-change-release-asked-again: a delivered change's release
// Invariant: a change whose release note the merge base of the head and origin/<base> holds was delivered, and no release rule reads it
// again (AC-1). Layer: releaseDelivery, through collectState and nextStep. Suite: deliver-check-update-step.
const NOTE_PATH = 'openspec/changes/feat/release.md';
// A change whose release note `main` already holds, driven until nothing stands before the last step, its pull request open at the head.
// `before(t)` commits more on the branch ahead of the drive.
function deliveredReady({ before = null, ...opts } = {}) {
  const t = noteShip({ ...opts, files: { ...releaseLayout(), [NOTE_PATH]: NOTE_TEXT }, note: null });
  if (before) { before(t); commitAll(t.root, 'a further change of the delivered change'); }
  driveToReady(t);
  setPrHead(t);
  return t;
}
// A note on the tip of origin/main only, as after a squash merge the branch has not merged.
function tipOnly() {
  const t = noteReady();
  baseReleases(t.root, { [NOTE_PATH]: NOTE_TEXT }, 'ship/feat');
  return t;
}
const stateOf = (t) => collectState(t.root, 'feat', { env: t.env });

test('delivered-change-release-asked-again AC-1 state: a change whose release note the merge base holds records no release rule, and releaseFacts still reads its note', () => {
  const t = deliveredReady();
  assert.deepEqual(stateOf(t).release, { applies: false, delivered: true });
  const facts = releaseFacts(t.root, 'feat', {});
  assert.deepEqual([facts.applies, facts.noted], [true, true]);
});

test('delivered-change-release-asked-again AC-1 state (negative): a note on the tip of origin/main only, as after a squash merge, is judged as a noted change and assigned', () => {
  const t = tipOnly();
  const { release } = stateOf(t);
  assert.deepEqual([release.applies, release.noted, release.delivered], [true, true, undefined]);
  assert.equal(relNext(t).step, 'assign-release');
});

test('delivered-change-release-asked-again AC-1 state (negative): without origin/main the delivered rule is not read and row N7 blocks as before', () => {
  const t = deliveredReady();
  git(t.root, 'update-ref', '-d', 'refs/remotes/origin/main');
  const { release } = stateOf(t);
  assert.deepEqual([release.applies, release.noted, release.state.kind], [true, true, 'error']);
  const n = relNext(t);
  assert.equal(n.step, 'blocked', n.reason);
  assert.match(n.reason, /origin\/main is missing/);
});

test('delivered-change-release-asked-again AC-1 row N6: a further pull request of a delivered change gets enable-auto-merge in merge mode and ready in pr mode, not assign-release', () => {
  const merge = relNext(deliveredReady());
  assert.equal(merge.step, 'enable-auto-merge', merge.reason);
  const pr = relNext(deliveredReady({ ship: 'pr' }));
  assert.equal(pr.step, 'ready', pr.reason);
});

test('delivered-change-release-asked-again AC-1 row N6: a delivered change in a two-prs project gets ready-base, not assign-release', () => {
  const t = deliveredReady({ ship: 'pr' });
  const n = nextStep({ ...stateOf(t), twoPrs: TWO_PRS_MERGED });
  assert.deepEqual([n.step, n.number, n.base], ['ready-base', 12, 'main'], n.reason);
});

test('delivered-change-release-asked-again AC-1 row N5: a delivered change behind its base gets update-branch, not assign-release', () => {
  const t = deliveredReady();
  setPrHead(t, { mergeStateStatus: 'BEHIND' });
  const n = relNext(t);
  assert.equal(n.step, 'update-branch', n.reason);
});

test('delivered-change-release-asked-again AC-1 row N5: a delivered change in conflict gets the item-5 stop with conflict true, not assign-release', () => {
  const t = deliveredReady();
  setPrHead(t, { mergeable: 'CONFLICTING' });
  const n = relNext(t);
  assert.deepEqual([n.step, n.item, n.conflict], ['blocked', 5, true], n.reason);
});

test('delivered-change-release-asked-again AC-1 rows N1 to N4: a delivered change that changes a pack file with no bump, edits a release line or cites an ADR the base lacks is not stopped by the release rule', () => {
  const cases = {
    'a pack file with no bump': { 'plugins/openspec/notes.md': 'a note\n' },
    'a release line edited by hand': { [REL_FILE]: releaseLayout({ openspec: '1.0.7' })[REL_FILE] },
    'a citation of an ADR the base lacks': { 'docs/y.md': 'This amends ADR [other].\n' },
  };
  for (const [label, files] of Object.entries(cases)) {
    const t = deliveredReady({ before: (u) => put(u.root, files) });
    const n = relNext(t);
    assert.equal(n.step, 'enable-auto-merge', `${label}: ${n.reason}`);
  }
});
