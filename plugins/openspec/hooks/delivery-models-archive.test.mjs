// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-models-archive.test.mjs
// delivery-models.test.mjs, part 3 of 3 (fast-suite D-6): its sections "supportState and resolutionState on real Git" to "coordinator-loop-fixes: one more round of the resolution's review (D-4)", lines 1515 to 1973 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in delivery-models-fixtures.mjs.
// The header of the file before the split: delivery-models: the delivery model is chosen per project (two-prs, trunk, trunk-auto).
// Tests of the settings reader, the model next to `ship:` and opening a change (design D-1, D-3, D-14).
// Every scenario runs on real Git in a temporary folder; the env blanks every branch variable, as a pull-request run on CI sets them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  git, put, commitAll, TWO_PRS, scenario, ARCHIVED_FEAT, TEST_ARCHIVE, archiving, REQUIRED, SUPPORT_BRANCH, mergeIntoSupport, resolveSupport,
  reviewResolution,
} from './test-fixtures.mjs';
import * as deliver from './deliver-check.mjs';
import { unfinished } from './change-loop.mjs';
import { deliveryStep, actorOf } from './conduct-check.mjs';
import {
  cleanEnv, project, withTestBranch, CHECK, SUPPORT, OWN, PENDING, verdictAt, OPEN_FINDING, withTwo, HERE, decideRow, sayOf, eventFile, ON_MAIN, ci,
  TWO_PRS_LINE, pushBranch, NOT_DEFAULT, conflicting,
} from './delivery-models-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---- supportState and resolutionState on real Git

test('delivery-models support state: no support branch, then one with a merge in progress, then a resolved one', (t) => {
  realGit(t);
  const { s } = conflicting();
  const none = s.state().twoPrs.support;
  assert.deepEqual(none, { branch: SUPPORT_BRANCH, exists: false, worktree: null, path: s.wtPath(SUPPORT_BRANCH), merging: null, head: null, hasTask: false, hasTest: false, pushed: false });
  mergeIntoSupport(s, s.next());
  const merging = s.state().twoPrs.support;
  assert.deepEqual([merging.exists, merging.worktree, merging.merging, merging.hasTask, merging.hasTest, merging.pushed], [true, s.wtPath(SUPPORT_BRANCH), ['src/a.ts'], true, false, false]);
  const resolved = resolveSupport(s.next());
  const done = s.state().twoPrs.support;
  assert.deepEqual([done.merging, done.head, done.hasTest], [null, resolved, true]);
  git(done.worktree, 'push', '-q', 'origin', SUPPORT_BRANCH);
  assert.equal(s.state().twoPrs.support.pushed, true);
  put(s.wt, { 'src/b.ts': 'b\n' });
  commitAll(s.wt, 'task moves on');
  assert.equal(s.state().twoPrs.support.hasTask, false, 'the task branch moved past the support branch');
});

test('delivery-models resolution state: own commits are the resolution and the fixes, never what the test branch brought or a clean merge', (t) => {
  realGit(t);
  const { s } = conflicting();
  mergeIntoSupport(s, s.next());
  const resolved = resolveSupport(s.next());
  put(s.wtPath(SUPPORT_BRANCH), { 'src/a.ts': 'kept\n' });
  const fix = commitAll(s.wtPath(SUPPORT_BRANCH), 'fix');
  reviewResolution(s, fix);
  git(s.wtPath(SUPPORT_BRANCH), 'merge', '--no-ff', '--no-edit', 'feat');
  const r = s.state().twoPrs.resolution;
  assert.deepEqual(r.commits.map((c) => c.sha), [fix, resolved], 'the clean merge of the task branch and develop\'s own commit are not here');
  assert.equal(r.newest, fix);
  assert.deepEqual([r.approved, r.missing, r.stale, r.rejected, r.undisposed, r.round], [true, [], [], [], [], { consensus: 'PASS', round: 1 }]);
  assert.deepEqual(r.verdicts.map((v) => [v.name, v.verdict, v.commit.sha]), REQUIRED.map((n) => [n, 'APPROVED', fix]));
  assert.ok(r.commits.every((c) => typeof c.diff === 'string' && c.diff.startsWith('git ')), 'each own commit has the command that prints its diff');
});

test('delivery-models resolution state: no support branch, or only clean merges, is approved with no verdict (neg)', (t) => {
  realGit(t);
  const s = scenario();
  assert.deepEqual([s.state().twoPrs.resolution.approved, s.state().twoPrs.resolution.commits], [true, []]);
  const o = s.addWt('other', { from: 'origin/develop' });
  put(o, { 'src/c.ts': 'c\n' });
  commitAll(o, 'develop adds c');
  git(o, 'push', '-q', 'origin', 'HEAD:refs/heads/develop');
  git(s.main, 'fetch', '-q', 'origin');
  mergeIntoSupport(s, { create: true, root: s.wtPath(SUPPORT_BRANCH), branch: SUPPORT_BRANCH, from: 'origin/develop' });
  const r = s.state().twoPrs.resolution;
  assert.deepEqual([r.commits, r.approved, r.missing], [[], true, []]);
});

test('delivery-models resolution state: a verdict that is missing, stale, rejected or holds an undisposed finding is named', (t) => {
  realGit(t);
  const { s } = conflicting();
  mergeIntoSupport(s, s.next());
  const resolved = resolveSupport(s.next());
  assert.deepEqual(s.state().twoPrs.resolution.missing, REQUIRED);
  reviewResolution(s, resolved, { verdict: { 'test-coverage-reviewer': 'rejected' }, findings: { 'test-coverage-reviewer': '- [important] F1 src/a.ts:1 no test\n' }, consensus: 'FAIL (round 1/2)' });
  let r = s.state().twoPrs.resolution;
  assert.deepEqual([r.rejected, r.undisposed.map((f) => f.reviewer), r.approved, r.round], [['test-coverage-reviewer'], ['test-coverage-reviewer'], false, { consensus: 'FAIL', round: 1 }]);
  put(s.wtPath(SUPPORT_BRANCH), { 'src/a.ts': 'kept\n' });
  commitAll(s.wtPath(SUPPORT_BRANCH), 'fix');
  r = s.state().twoPrs.resolution;
  assert.deepEqual(r.stale, REQUIRED, 'both verdicts name the commit before the fix');
  assert.deepEqual(r.rejected, [], 'a stale rejection is not a current one');
});

test('delivery-models resolution state: a finding fixed in a commit of the support branch is disposed; one fixed in nothing is not', (t) => {
  realGit(t);
  const { s } = conflicting();
  mergeIntoSupport(s, s.next());
  const resolved = resolveSupport(s.next());
  reviewResolution(s, resolved, { findings: { 'code-quality-reviewer': `- [blocking] F1 src/a.ts:1 lost · fixed in ${'f'.repeat(7)}\n` } });
  assert.equal(s.state().twoPrs.resolution.undisposed.length, 1, 'a sha that is not in the support history does not dispose it');
  reviewResolution(s, resolved, { findings: { 'code-quality-reviewer': `- [blocking] F1 src/a.ts:1 lost · fixed in ${resolved.slice(0, 7)}\n` } });
  assert.equal(s.state().twoPrs.resolution.undisposed.length, 0);
});

test('delivery-models resolution state: refs that cannot be read give an error and no approval, never a throw', (t) => {
  realGit(t);
  const { s } = conflicting();
  mergeIntoSupport(s, s.next());
  const r = deliver.resolutionState(s.wt, 'feat', { taskRef: 'refs/heads/nope', supportRef: `refs/heads/${SUPPORT_BRANCH}` });
  assert.deepEqual([r.approved, r.commits, r.error], [false, [], `cannot read the commits of refs/heads/${SUPPORT_BRANCH} since refs/heads/nope`]);
});

// ---------------------------------------------------------------- P6 the CI check on a pull request to the test branch (D-7)

const judgedOn = (base) => new RegExp(`the delivery contract of feat is judged on the pull request to ${base}`);

test('delivery-models P6: a pull request to the test branch from the task branch says where the contract is judged and judges no item', (t) => {
  realGit(t);
  const s = scenario();
  put(s.wt, { 'src/a.ts': 'later\n' });
  commitAll(s.wt, 'a commit after the proof: items 2 and 4 would be stale');
  const onBase = ci(s, { event: eventFile(ON_MAIN) });
  assert.match(onBase.out, /2 open/, 'the same head fails on the base branch');
  const before = s.sim.calls().length;
  const r = ci(s, { base: 'develop', event: eventFile(ON_MAIN), json: true });
  assert.equal(r.code, 0, r.out);
  const j = r.json();
  assert.equal(j.pass, true);
  assert.equal(j.items, undefined, 'items 1 to 4 are not judged');
  assert.deepEqual([j.twoPrs.settingsRef, j.twoPrs.base, j.twoPrs.testBranch, j.twoPrs.pass, j.twoPrs.resolution], ['origin/main', 'main', 'develop', true, null]);
  assert.match(ci(s, { base: 'develop', event: eventFile(ON_MAIN) }).out, judgedOn('main'));
  assert.equal(s.sim.calls().length, before, 'the test-branch pull request asks GitHub nothing');
});

function supportCi(s, over = {}) {
  return ci(s, { base: 'develop', head: SUPPORT_BRANCH, event: eventFile(ON_MAIN), cwd: s.wtPath(SUPPORT_BRANCH), ...over });
}
// The support branch as the flow leaves it before the push: resolved, then the task branch (with the review files) merged in.
function supportWithResolution(s, review) {
  mergeIntoSupport(s, { create: true, root: s.wtPath(SUPPORT_BRANCH), branch: SUPPORT_BRANCH, from: 'origin/develop' });
  const resolved = resolveSupport({ root: s.wtPath(SUPPORT_BRANCH), paths: ['src/a.ts'] });
  if (review) reviewResolution(s, resolved, review);
  git(s.wtPath(SUPPORT_BRANCH), 'merge', '--no-ff', '--no-edit', 'feat');
  return resolved;
}

test('delivery-models P6: from the support branch with both verdicts approved at the newest own commit, the check passes', (t) => {
  realGit(t);
  const { s } = conflicting();
  supportWithResolution(s, {});
  const r = supportCi(s);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, judgedOn('main'));
  assert.doesNotMatch(r.out, TWO_PRS_LINE);
});

test('delivery-models P6: from the support branch with a verdict missing, the check fails naming it', (t) => {
  realGit(t);
  const { s } = conflicting();
  supportWithResolution(s, null);
  const r = supportCi(s);
  assert.equal(r.code, 1, r.out);
  assert.match(TWO_PRS_LINE.exec(r.out)[1], /missing code-quality-reviewer, test-coverage-reviewer/);
});

test('delivery-models P6: from the support branch with a stale verdict, the check fails naming the reviewer', (t) => {
  realGit(t);
  const { s } = conflicting();
  supportWithResolution(s, {});
  put(s.wtPath(SUPPORT_BRANCH), { 'src/a.ts': 'kept\n' });
  commitAll(s.wtPath(SUPPORT_BRANCH), 'fix after the review');
  const r = supportCi(s);
  assert.equal(r.code, 1, r.out);
  assert.match(TWO_PRS_LINE.exec(r.out)[1], /stale code-quality-reviewer, test-coverage-reviewer/);
});

test('delivery-models P6: from the support branch with a rejected verdict or an undisposed blocking finding, the check fails naming them', (t) => {
  realGit(t);
  const { s } = conflicting();
  supportWithResolution(s, { verdict: { 'code-quality-reviewer': 'rejected' }, findings: { 'code-quality-reviewer': '- [blocking] F1 src/a.ts:1 lost a line\n' }, consensus: 'FAIL (round 1/2)' });
  const r = supportCi(s);
  assert.equal(r.code, 1, r.out);
  const line = TWO_PRS_LINE.exec(r.out)[1];
  assert.match(line, /not approved: code-quality-reviewer/);
  assert.match(line, /undisposed: code-quality-reviewer: \[blocking\] F1 src\/a\.ts:1 lost a line/);
  const j = supportCi(s, { json: true }).json();
  assert.deepEqual([j.pass, j.twoPrs.pass, j.twoPrs.resolution.rejected, j.twoPrs.resolution.approved], [false, false, ['code-quality-reviewer'], false]);
});

test('delivery-models P6: a support branch that holds only clean merges has no resolution to review (neg)', (t) => {
  realGit(t);
  const s = scenario();
  const o = s.addWt('other', { from: 'origin/develop' });
  put(o, { 'src/c.ts': 'c\n' });
  commitAll(o, 'develop adds c');
  git(o, 'push', '-q', 'origin', 'HEAD:refs/heads/develop');
  git(s.main, 'fetch', '-q', 'origin');
  mergeIntoSupport(s, { create: true, root: s.wtPath(SUPPORT_BRANCH), branch: SUPPORT_BRANCH, from: 'origin/develop' });
  const r = supportCi(s, { json: true });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual([r.json().twoPrs.resolution.commits, r.json().twoPrs.resolution.approved], [[], true]);
});

test('delivery-models P6: the test branch\'s own config names no model while the default branch\'s says two-prs: still judged, by the default branch\'s copy', (t) => {
  realGit(t);
  const { s } = conflicting();
  const o = s.addWt('lagging', { from: 'origin/develop' });
  put(o, { 'openspec/config.yaml': 'schema: devkit-lite\n' });
  commitAll(o, 'develop names no model');
  git(o, 'push', '-q', 'origin', 'HEAD:refs/heads/develop');
  git(s.main, 'fetch', '-q', 'origin');
  const fromTask = ci(s, { base: 'develop', event: eventFile(ON_MAIN) });
  assert.equal(fromTask.code, 0, fromTask.out);
  assert.match(fromTask.out, judgedOn('main'), 'the note: items 1 to 4 are not judged');
  supportWithResolution(s, null);
  const fromSupport = supportCi(s);
  assert.equal(fromSupport.code, 1, fromSupport.out);
  assert.match(TWO_PRS_LINE.exec(fromSupport.out)[1], /missing code-quality-reviewer/);
});

test('delivery-models P6: with the base branch not the default branch the test-branch pull request fails naming both, and no resolution rule runs', (t) => {
  realGit(t);
  const s = scenario();
  pushBranch(s, 'trunk');
  const r = ci(s, { base: 'develop', event: eventFile({ repository: { default_branch: 'trunk' } }) });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, NOT_DEFAULT);
});

// ---------------------------------------------------------------- phase 5: the archive to both branches (AC-9; P9, P10, P13)

const noWrites = (s, before) => assert.equal(s.sim.writes().length, before, 'no create, close, merge or reopen is recorded');

test('delivery-models AC-9 archive: the base archive pull request open and no test one opens it from the archive commits', (t) => {
  realGit(t);
  const s = archiving();
  const before = s.sim.writes().length;
  const n = s.next();
  assert.deepEqual([n.step, n.branch, n.base, n.from, n.exists], ['open-test-archive-pr', TEST_ARCHIVE, 'develop', 'chore/archive-feat', false]);
  assert.ok(n.path.endsWith('/.claude/worktrees/archive-feat-develop'), n.path);
  noWrites(s, before);
});

test('delivery-models AC-9 archive: the base archived and no test archive pull request opens it too', (t) => {
  realGit(t);
  const s = archiving();
  s.sim.merge(s.basePr);
  const state = s.state();
  assert.equal(state.archive.onDefault, 'archived');
  assert.equal(state.archive.onTest, 'active');
  const n = deliver.nextStep(state);
  assert.deepEqual([n.step, n.branch, n.base, n.from, n.exists], ['open-test-archive-pr', TEST_ARCHIVE, 'develop', 'chore/archive-feat', false]);
});

test('delivery-models AC-9 archive: a test branch that is not archived keeps the change from archived even when the base is', (t) => {
  realGit(t);
  const s = archiving();
  s.sim.merge(s.basePr);
  assert.notEqual(s.next().step, 'archived');
});

test('delivery-models AC-9 archive: the owner finished the cherry-pick, so the branch is taken as it is (exists: true)', (t) => {
  realGit(t);
  const s = archiving();
  assert.equal(s.cutTest().status, 0);
  const n = s.next();
  assert.deepEqual([n.step, n.exists, n.branch], ['open-test-archive-pr', true, TEST_ARCHIVE]);
});

test('delivery-models AC-9 archive: a cherry-pick conflict left in the worktree stops naming its paths and the worktree', (t) => {
  realGit(t);
  const s = archiving();
  // develop already has a file at a path the archive adds
  const o = s.addWt('lagging', { from: 'origin/develop' });
  put(o, { [`${ARCHIVED_FEAT}/retro.md`]: 'another\n' });
  commitAll(o, 'develop has it');
  git(o, 'push', '-q', 'origin', 'HEAD:refs/heads/develop');
  git(s.wt, 'fetch', '-q', 'origin');
  assert.notEqual(s.cutTest().status, 0, 'the cherry-pick conflicts');
  const before = s.sim.writes().length;
  const n = s.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'test-archive-cherry-pick']);
  assert.ok(n.reason.includes(`${ARCHIVED_FEAT}/retro.md`) && n.reason.includes(s.testWt) && n.reason.includes('develop'), n.reason);
  assert.ok(n.reason.includes('git cherry-pick --continue'), n.reason);
  noWrites(s, before);
});

test('delivery-models AC-9 archive: a test archive pull request closed without merging stops and is never reopened', (t) => {
  realGit(t);
  const s = archiving();
  s.cutTest();
  const testPr = s.testPr();
  s.sim.close(testPr);
  const before = s.sim.writes().length;
  const n = s.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'test-archive-pr']);
  assert.equal(n.reason, `archive pull request #${testPr} to develop was closed without merging`);
  noWrites(s, before);
});

test('delivery-models AC-9 archive: a test archive pull request with failing checks stops naming them', (t) => {
  realGit(t);
  const s = archiving();
  s.cutTest();
  const testPr = s.testPr();
  s.sim.setChecks(testPr, [CHECK('check', 'fail')]);
  const before = s.sim.writes().length;
  const n = s.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'test-archive-pr']);
  assert.equal(n.reason, `archive pull request #${testPr} to develop has failing checks: check`);
  noWrites(s, before);
});

test('delivery-models AC-9 archive: a test archive pull request merged while the test branch lacks the archive stops', (t) => {
  realGit(t);
  const s = archiving();
  git(s.main, 'worktree', 'add', '-q', '-b', TEST_ARCHIVE, s.testWt, 'origin/develop'); // the branch carries nothing
  const testPr = s.testPr();
  s.sim.merge(testPr);
  const n = s.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'test-archive-pr']);
  assert.equal(n.reason, `archive pull request #${testPr} to develop is merged but develop still has openspec/changes/feat/; run again`);
});

test('delivery-models AC-9 archive: both archive pull requests open are ready, named together, and nothing is merged', (t) => {
  realGit(t);
  const s = archiving();
  s.cutTest();
  const testPr = s.testPr();
  const before = s.sim.writes().length;
  const n = s.next();
  assert.deepEqual([n.step, n.list], ['archive-prs-ready', `#${s.basePr} to main, #${testPr} to develop`]);
  noWrites(s, before);
});

test('delivery-models AC-9 archive: the base archive merged and the test one open is ready, naming only the open one', (t) => {
  realGit(t);
  const s = archiving();
  s.cutTest();
  const testPr = s.testPr();
  s.sim.merge(s.basePr);
  const n = s.next();
  assert.deepEqual([n.step, n.list], ['archive-prs-ready', `#${testPr} to develop`]);
});

test('delivery-models AC-9 archive: both merged is archived', (t) => {
  realGit(t);
  const s = archiving();
  s.cutTest();
  const testPr = s.testPr();
  s.sim.merge(testPr);
  s.sim.merge(s.basePr);
  const n = s.next();
  assert.deepEqual([n.step, n.folder], ['archived', '2026-11-09-feat']);
});

test('delivery-models AC-9 archive: a failing base archive pull request still stops as before, before the test one is opened (neg)', (t) => {
  realGit(t);
  const s = archiving();
  s.sim.setChecks(s.basePr, [CHECK('check', 'fail')]);
  const n = s.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'archive-pr']);
});

test('delivery-models AC-9 archive: the summary names both archive pull requests as ready', (t) => {
  realGit(t);
  const s = archiving();
  s.cutTest();
  s.testPr();
  assert.equal(s.report().summary, 'archive PRs ready');
});

// ---------------------------------------------------------------- P10 what is unfinished in two-prs

const refGh = (byRef) => (args) => {
  const m = args[0] === 'api' ? /contents\/openspec\/changes\/archive\?ref=(.*)$/.exec(args[1] ?? '') : null;
  return m && byRef[m[1]]
    ? { status: 0, stdout: JSON.stringify(byRef[m[1]].map((name) => ({ name }))), stderr: '', missing: false, timedOut: false }
    : { status: 1, stdout: '', stderr: 'gh: not reachable', missing: false, timedOut: false };
};
const unfinishedIds = (t, gh) => unfinished(t.main, { env: cleanEnv, gh }).map((u) => u.id);
const twoPrsProject = () => withTestBranch(project(TWO_PRS));
const activeFolder = (wt, id) => put(wt, { [`openspec/changes/${id}/.openspec.yaml`]: 'schema: devkit\n' });

test('delivery-models P10: in two-prs an id archived on the base branch only is still unfinished, on both it is not', () => {
  const t = twoPrsProject();
  activeFolder(t.addWt('foo'), 'foo');
  assert.deepEqual(unfinishedIds(t, refGh({ main: ['2026-11-20-foo'] })), ['foo'], 'base only');
  assert.deepEqual(unfinishedIds(t, refGh({ develop: ['2026-11-20-foo'] })), ['foo'], 'test branch only (neg)');
  assert.deepEqual(unfinishedIds(t, refGh({ main: ['2026-11-20-foo'], develop: ['2026-11-20-foo'] })), []);
});

test('delivery-models P10: a trunk project\'s archived ids stay the base branch\'s (neg)', () => {
  const t = project('devkit:\n  delivery:\n    model: trunk\n');
  activeFolder(t.addWt('foo'), 'foo');
  assert.deepEqual(unfinishedIds(t, refGh({ main: ['2026-11-20-foo'] })), []);
});

test('delivery-models P10: the test archive branch is the archive of its change, in two-prs only', () => {
  const two = twoPrsProject();
  two.addWt('archive-feat-develop', { branch: TEST_ARCHIVE });
  assert.deepEqual(unfinished(two.main, { env: cleanEnv, gh: refGh({}) }).map((u) => [u.id, u.branch]), [['feat', TEST_ARCHIVE]]);
  const trunk = project('devkit:\n  delivery:\n    model: trunk\n');
  trunk.addWt('archive-feat-develop', { branch: TEST_ARCHIVE });
  assert.deepEqual(unfinished(trunk.main, { env: cleanEnv, gh: refGh({}) }).map((u) => u.id), ['feat-develop'], 'neg: no suffix is removed');
});

test('delivery-models P10: the base archive branch wins over the test archive branch for the same change', () => {
  const t = twoPrsProject();
  t.addWt('archive-feat-develop', { branch: TEST_ARCHIVE });
  t.addWt('archive-feat', { branch: 'chore/archive-feat' });
  assert.deepEqual(unfinished(t.main, { env: cleanEnv, gh: refGh({}) }).map((u) => [u.id, u.branch]), [['feat', 'chore/archive-feat']]);
});

// ---------------------------------------------------------------- the loop's rows and the conductor's actors for the archive steps

test('delivery-models decide: opening the test archive pull request is a commit-and-pr hand-off in the task worktree', () => {
  const a = decideRow('open-test-archive-pr', { branch: TEST_ARCHIVE, base: 'develop', from: 'chore/archive-feat', path: '/w/archive-feat-develop', exists: false });
  assert.deepEqual([a.kind, a.stage, a.agent], ['agent', 'delivery', 'devkit-core:commit-and-pr']);
  assert.equal(a.agent, actorOf('open-test-archive-pr').agent);
  assert.ok(a.brief.includes('Work only in /w/feat on branch feat;'), a.brief);
});

test('delivery-models decide: both archive pull requests ready ends waiting for the owner, naming them', () => {
  const a = decideRow('archive-prs-ready', { list: '#5 to main, #6 to develop' });
  assert.deepEqual([a.end.state, a.end.why], ['waiting-for-owner', 'waiting-archive-merges']);
  assert.equal(a.reply, sayOf('waiting-archive-merges', { list: '#5 to main, #6 to develop' }));
  assert.match(a.reply, /#5 to main, #6 to develop/);
});

test('delivery-models conduct: actorOf and the final state name the archive steps', () => {
  const got = (step, extra = {}) => deliveryStep({ id: 'x' }, { next: { reason: 'R', step, ...extra }, summary: 'S', schema: 'devkit-lite', pr: { number: 12, url: 'u' } });
  const open = got('open-test-archive-pr');
  assert.deepEqual([open.next.actor, open.next.agent, open.state], ['subagent', 'devkit-core:commit-and-pr', 'ready to run: open-test-archive-pr']);
  const ready = got('archive-prs-ready', { list: '#5 to main, #6 to develop' });
  assert.deepEqual([ready.next.actor, ready.next.askable, ready.state], ['owner', false, 'waiting for the owner: merge archive PRs #5 to main, #6 to develop']);
});

// ---------------------------------------------------------------- P16 the documents (D-12, D-13, phase 6)

// Invariant (AC-1, AC-9): ADR 0018 and its four Notes, the config line, the design page's answered conflict and lock row,
// the flow page's subsection and CI lines, the skill's one row per new step and the README say what the delivery models are.
// Layer: the documents. Suite: this file.
test('delivery-models docs: the documents follow', () => {
  const root = join(HERE, '..', '..', '..');
  const read = (...p) => readFileSync(join(root, ...p), 'utf8');
  const adrName = '0018-the-delivery-model-is-chosen-per-project.md';
  const adr = read('docs', 'adr', adrName);
  assert.match(adr, /^- Status: (proposed|accepted)$/m);
  assert.match(adr, /^- Change: delivery-models$/m);
  for (const h of ['## Context', '## Decision', '## Consequences', '### Review trigger', '## Alternatives considered']) {
    assert.ok(adr.split('\n').includes(h), `ADR 0018 has ${h}`);
  }
  const old = ['0002-merge-without-the-owner-opt-in.md', '0003-auto-merge-the-archive-pr.md', '0010-openspec-as-the-harness.md', '0012-the-reviews-check-follows-the-change-script.md'];
  for (const f of old) {
    const t = read('docs', 'adr', f);
    assert.match(t, /Note \(delivery-models, \d{4}-\d{2}-\d{2}\): ADR 0018 amends /, `${f} has the Note`);
    if (/^- Status: accepted$/m.test(adr)) assert.ok(t.split('\n').includes(`- Amended by ADR 0018 (${adrName})`), `${f} names ADR 0018 in its header`);
  }
  if (/^- Status: accepted$/m.test(adr)) assert.match(adr, /^- Accepted by: the owner, on \d{4}-\d{2}-\d{2}, /m);
  const config = read('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.match(config, /0018 the delivery model chosen per project and the test-branch lock, amends 0002, 0003, 0010 and 0012/, 'the ADRs line names 0018');

  const design = read('docs', 'coordination-design.md');
  const part = (from, to) => { const a = design.indexOf(from); assert.ok(a >= 0, from); const b = design.indexOf(to, a + from.length); return design.slice(a, b < 0 ? design.length : b); };
  assert.match(part('## 5. ', '## 6. '), /answered by the owner on 2026-11-21, round 17 grill, questions 3 to 5/, 'section 5 records the answer');
  assert.doesNotMatch(part('## Open points', '## What stays shipped'), /conflicts with `develop`; settled/, 'the conflict left Open points');
  assert.match(design, /\| The task branch never receives `develop` \| the command is refused \(exists\) \|/, 'the lock row is built');

  const flow = read('docs', 'openspec-flow.md');
  assert.ok(flow.split('\n').includes('### Delivery models'), 'the flow page has the subsection');
  for (const k of ['two-prs', 'trunk-auto', 'setting-missing', 'test-branch-missing', 'base-not-default', 'pull-requests: read', 'GH_TOKEN: ${{ github.token }}']) {
    assert.ok(flow.includes(k), `the flow page names ${k}`);
  }
  assert.match(flow, /reads `devkit\.delivery` from the default branch, and applies rules only in `two-prs`/, 'the CI sentence names the default branch');

  const skill = read('plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md');
  for (const step of ['open-prs', 'open-test-pr', 'checkout-support', 'merge-into-support', 'resolve-support-conflict', 'review-resolution', 'fix-resolution', 'push-support', 'move-test-pr', 'rerun-checks', 'ready-test-branch', 'ready-base', 'open-test-archive-pr', 'archive-prs-ready']) {
    assert.equal(skill.split('\n').filter((l) => l.startsWith(`| \`${step}\` |`)).length, 1, `one row for ${step}`);
  }
  assert.match(skill, /^\*\*`two-prs`\./m, 'the skill has the two-prs paragraph');
  const agent = read('plugins', 'core', 'agents', 'commit-and-pr.md');
  assert.match(agent, /^## Two-PR call$/m);
  assert.match(agent, /^## Test-branch archive call$/m);
  assert.match(read('plugins', 'openspec', 'README.md'), /two-prs/, 'the README names the delivery models');
});

// ---------------------------------------------------------------- coordinator-loop-fixes: one more round of the resolution's review (D-4)
// Invariant: the resolution review's round limit is `res.limit` (2 plus the resolution-scope rounds the owner authorized); with
// no `res.limit` the deadlock comes after round 2 as before. Layer: deliver-check's nextStep on a built two-prs state.
// Suite: delivery-models.

test('coordinator-loop-fixes AC-7 T36 nextStep: the resolution review runs a round 3 under a limit of 3, then deadlocks after it', () => {
  const at = (round, limit, current = true) => ({
    ...PENDING, missing: [], stale: current ? [] : ['code-quality-reviewer'], rejected: current ? ['code-quality-reviewer'] : [],
    verdicts: [verdictAt('code-quality-reviewer', 'REJECTED', current ? OWN[0].sha : 'd'.repeat(40)), verdictAt('test-coverage-reviewer', 'APPROVED')],
    undisposed: current ? [OPEN_FINDING] : [], round: { consensus: 'FAIL', round }, ...(limit === undefined ? {} : { limit }),
  });
  const fix = deliver.nextStep(withTwo({ support: SUPPORT, resolution: at(2, 3) }));
  assert.deepEqual([fix.step, fix.findings], ['fix-resolution', [OPEN_FINDING]]);
  const again = deliver.nextStep(withTwo({ support: SUPPORT, resolution: at(2, 3, false) }));
  assert.deepEqual([again.step, again.round, again.limit], ['review-resolution', 3, 3]);
  const stuck = deliver.nextStep(withTwo({ support: SUPPORT, resolution: at(3, 3) }));
  assert.deepEqual([stuck.step, stuck.reviewers, stuck.resolution], ['stop-review-deadlock', ['code-quality-reviewer'], true]);
  assert.match(stuck.reason, /after round 3/);
  const plain = deliver.nextStep(withTwo({ support: SUPPORT, resolution: at(2) }));
  assert.deepEqual([plain.step, plain.resolution], ['stop-review-deadlock', true]);
  assert.match(plain.reason, /after round 2/);
  const roundTwo = deliver.nextStep(withTwo({ support: SUPPORT, resolution: at(1, undefined, false) }));
  assert.deepEqual([roundTwo.step, roundTwo.round, Object.hasOwn(roundTwo, 'limit')], ['review-resolution', 2, false]);
});
