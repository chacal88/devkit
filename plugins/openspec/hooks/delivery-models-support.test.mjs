// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-models-support.test.mjs
// delivery-models.test.mjs, part 2 of 3 (fast-suite D-6): its sections "phase 4: the support branch and the resolution round (AC-6, AC-7, AC-8; P6, P7)", lines 1337 to 1514 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in delivery-models-fixtures.mjs.
// The header of the file before the split: delivery-models: the delivery model is chosen per project (two-prs, trunk, trunk-auto).
// Tests of the settings reader, the model next to `ship:` and opening a change (design D-1, D-3, D-14).
// Every scenario runs on real Git in a temporary folder; the env blanks every branch variable, as a pull-request run on CI sets them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { spawnGit } from './guard.mjs';
import {
  git, put, commitAll, BODY, prove, scenario, REQUIRED, SUPPORT_BRANCH, mergeIntoSupport, resolveSupport, reviewResolution,
} from './test-fixtures.mjs';
import * as deliver from './deliver-check.mjs';
import { HERE, conflicting } from './delivery-models-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- phase 4: the support branch and the resolution round (AC-6, AC-7, AC-8; P6, P7)

const supportHead = (s) => spawnGit(['--git-dir', s.originDir, 'rev-parse', '--verify', '-q', `refs/heads/${SUPPORT_BRANCH}`], { encoding: 'utf8' }).stdout.trim();
const originTip = (s, branch) => spawnGit(['--git-dir', s.originDir, 'rev-parse', `refs/heads/${branch}`], { encoding: 'utf8' }).stdout.trim();
const taskHead = (s) => git(s.wt, 'rev-parse', 'HEAD');

// The session's loop: run the step deliver-check names the way an agent would, until one of `until`. Returns the steps seen.
function drive(s, { until = ['ready-test-branch'], handlers = {}, limit = 12 } = {}) {
  const seen = [];
  const base = {
    'merge-into-support': (n) => mergeIntoSupport(s, n),
    'resolve-support-conflict': (n) => resolveSupport(n),
    'review-resolution': (n) => reviewResolution(s, n.commit),
    'push-support': (n) => git(n.root, 'push', '-q', 'origin', n.branch),
    'move-test-pr': (n) => { const created = s.sim.create({ base: n.base, head: n.head, body: `${BODY}Replaces #${n.replaces}.\n` }); s.sim.close(n.replaces); return created; },
    push: () => git(s.wt, 'push', '-q', 'origin', 'feat'),
    'checkout-support': (n) => git(s.main, 'worktree', 'add', '-q', n.path, n.branch),
  };
  for (let i = 0; i < limit; i++) {
    const n = s.next();
    seen.push(n.step);
    if (until.includes(n.step)) return { seen, last: n };
    const run = handlers[n.step] ?? base[n.step];
    assert.ok(run, `no handler for ${n.step}: ${n.reason} (${seen.join(' ')})`);
    run(n);
  }
  assert.fail(`no end after ${limit} steps: ${seen.join(' ')}`);
}

test('delivery-models AC-6: a conflict goes to the support branch, the pull request moves, the task branch and the base pull request stay', (t) => {
  realGit(t);
  const { s, base, test } = conflicting();
  assert.equal(s.sim.pr(test).mergeable ?? null, null);
  const before = { task: originTip(s, 'feat'), main: originTip(s, 'main') };
  const first = s.next();
  assert.deepEqual([first.step, first.root, first.branch, first.from, first.create], ['merge-into-support', s.wtPath(SUPPORT_BRANCH), SUPPORT_BRANCH, 'origin/develop', true]);
  assert.equal(s.state().twoPrs.test.pr.mergeable, 'CONFLICTING');

  const { seen } = drive(s);
  assert.deepEqual(seen, ['merge-into-support', 'resolve-support-conflict', 'review-resolution', 'merge-into-support', 'push-support', 'move-test-pr', 'ready-test-branch']);

  const moved = s.sim.prs().filter((p) => p.base === 'develop');
  assert.deepEqual(moved.map((p) => [p.number, p.head, p.state]), [[test, 'feat', 'CLOSED'], [moved[1].number, SUPPORT_BRANCH, 'OPEN']], 'the pull request moved to the support branch');
  assert.match(moved[1].body, new RegExp(`Replaces #${test}\\.`));
  assert.equal(s.sim.pr(base).state, 'OPEN');
  assert.equal(s.sim.pr(base).head, 'feat', 'the base pull request is not touched');
  assert.equal(originTip(s, 'main'), before.main);
  assert.ok(!s.ancestorOf(supportHead(s), originTip(s, 'feat')), 'the support branch never reaches the task branch');
  assert.ok(s.ancestorOf(originTip(s, 'develop'), supportHead(s)), 'the support branch holds the test branch');
  assert.ok(s.ancestorOf(originTip(s, 'feat'), supportHead(s)), 'and the task branch');
  assert.deepEqual(s.sim.writes().map((c) => c[1]), ['create', 'create', 'create', 'close'], 'only the two creates of open-prs, then the move: a create and a close');
  assert.notEqual(originTip(s, 'feat'), before.task, 'the task branch only gained the review files');
  assert.deepEqual(spawnGit(['--git-dir', s.originDir, 'diff', '--name-only', before.task, originTip(s, 'feat')], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean).every((f) => f.startsWith('openspec/changes/feat/')), true);
  const report = s.report();
  assert.deepEqual([report.twoPrs.support.branch, report.twoPrs.support.exists, report.twoPrs.support.pushed, report.twoPrs.testPr.head], [SUPPORT_BRANCH, true, true, SUPPORT_BRANCH]);
});

test('delivery-models AC-6: the merge left in the support worktree names its paths, and checkout-support brings the branch back to a worktree', (t) => {
  realGit(t);
  const { s } = conflicting();
  const n = s.next();
  mergeIntoSupport(s, n);
  const resolving = s.next();
  assert.deepEqual([resolving.step, resolving.root, resolving.branch, resolving.paths], ['resolve-support-conflict', s.wtPath(SUPPORT_BRANCH), SUPPORT_BRANCH, ['src/a.ts']]);
  resolveSupport(resolving);
  git(s.main, 'worktree', 'remove', '--force', s.wtPath(SUPPORT_BRANCH));
  const back = s.next();
  assert.deepEqual([back.step, back.path, back.branch], ['checkout-support', s.wtPath(SUPPORT_BRANCH), SUPPORT_BRANCH]);
  git(s.main, 'worktree', 'add', '-q', back.path, back.branch);
  assert.equal(s.next().step, 'review-resolution', 'the branch with its resolution is where it was');
});

test('delivery-models AC-6: a clean merge of the test branch needs no resolution round', (t) => {
  realGit(t);
  const s = scenario();
  s.openBoth();
  const o = s.addWt('other', { from: 'origin/develop' });
  put(o, { 'src/c.ts': 'c\n' });
  commitAll(o, 'develop adds c');
  git(o, 'push', '-q', 'origin', 'HEAD:refs/heads/develop');
  git(s.main, 'fetch', '-q', 'origin');
  assert.equal(s.next().step, 'ready-test-branch', 'a pull request that merges cleanly is left alone');
});

test('delivery-models AC-7: the resolution is reviewed on its own before the support branch is pushed; a blocking finding holds it', (t) => {
  realGit(t);
  const { s } = conflicting();
  let n = s.next();
  mergeIntoSupport(s, n);
  n = s.next();
  const resolved = resolveSupport(n);
  n = s.next();
  assert.equal(n.step, 'review-resolution');
  assert.deepEqual([n.root, n.support, n.commit, n.round, n.commits.map((c) => c.sha)], [s.wt, SUPPORT_BRANCH, resolved, 1, [resolved]]);

  // The diffs the reviewers are given hold the resolution only, never what the test branch brought.
  const shown = n.diffs.map((cmd) => spawnSync('sh', ['-c', cmd], { cwd: n.root, encoding: 'utf8' }).stdout).join('\n');
  assert.match(shown, /^[-+].*merged/m);
  assert.doesNotMatch(shown, /dev\.txt|^\+dev$/m, 'what the test branch brought is not in the diff');

  // One reviewer rejects with a blocking finding: the support branch is fixed, never pushed, the pull request never moves.
  const writes = s.sim.writes().length;
  reviewResolution(s, resolved, { verdict: { 'code-quality-reviewer': 'rejected' }, findings: { 'code-quality-reviewer': '- [blocking] F1 src/a.ts:1 a line of the task branch was lost\n' }, consensus: 'FAIL (round 1/2)' });
  n = s.next();
  assert.equal(n.step, 'fix-resolution');
  assert.deepEqual([n.root, n.branch, n.findings.map((f) => f.reviewer)], [s.wtPath(SUPPORT_BRANCH), SUPPORT_BRANCH, ['code-quality-reviewer']]);
  assert.equal(supportHead(s), '', 'the support branch is not on the remote');
  assert.equal(s.sim.writes().length, writes, 'no pull request moved');

  // The fix is a commit of the support branch: the reviews are stale, round 2 reads the new commit.
  put(n.root, { 'src/a.ts': 'merged and kept\n' });
  const fix = commitAll(n.root, 'keep the task line');
  n = s.next();
  assert.deepEqual([n.step, n.commit, n.round], ['review-resolution', fix, 2]);
  assert.deepEqual(n.commits.map((c) => c.sha), [fix, resolved], 'the fix and the resolution, newest first');

  // Approved at the fix, the finding disposed: the flow goes on to merge the task branch in, push and move.
  reviewResolution(s, fix, { findings: { 'code-quality-reviewer': `- [blocking] F1 src/a.ts:1 a line of the task branch was lost · fixed in ${fix.slice(0, 7)}\n` }, consensus: 'PASS (round 2/2)' });
  const { seen } = drive(s);
  assert.deepEqual(seen, ['merge-into-support', 'push-support', 'move-test-pr', 'ready-test-branch']);
});

test('delivery-models AC-7: a rejection that survives round 2 ends waiting for the owner, with nothing pushed or moved', (t) => {
  realGit(t);
  const { s } = conflicting();
  mergeIntoSupport(s, s.next());
  const resolved = resolveSupport(s.next());
  reviewResolution(s, resolved, { verdict: { 'test-coverage-reviewer': 'rejected' }, findings: { 'test-coverage-reviewer': '- [important] F1 src/a.ts:1 the resolution has no test\n' }, consensus: 'FAIL (round 2/2)' });
  const writes = s.sim.writes().length;
  const n = s.next();
  assert.deepEqual([n.step, n.reviewers, n.resolution], ['stop-review-deadlock', ['test-coverage-reviewer'], true]);
  assert.equal(supportHead(s), '');
  assert.equal(s.sim.writes().length, writes);
});

test('delivery-models AC-7: the review skill and the two required reviewers name the resolution call and its verdict folder', () => {
  const core = join(HERE, '..', '..', 'core');
  const skill = readFileSync(join(core, 'skills', 'review-change', 'SKILL.md'), 'utf8');
  assert.match(skill, /^### Resolution calls$/m, 'the section heading');
  const section = skill.split(/^### Resolution calls$/m)[1].split(/^#{2,3} /m)[0];
  for (const word of ['reviews/resolution/', 'resolution.md', 'verdictDir', 'support branch', 'newest own commit']) assert.ok(section.includes(word), `the section names ${word}`);
  for (const reviewer of REQUIRED) {
    const agent = readFileSync(join(core, 'agents', `${reviewer}.md`), 'utf8');
    assert.ok(agent.includes(`reviews/resolution/${reviewer}.md`), `${reviewer} names its resolution verdict file`);
    assert.match(agent, /resolution call/i);
  }
});

test('delivery-models AC-8: a fix on the task branch reaches both pull requests, with a support branch', (t) => {
  realGit(t);
  const { s, base } = conflicting();
  drive(s);
  const moved = s.sim.prs().find((p) => p.base === 'develop' && p.state === 'OPEN');
  put(s.wt, { 'src/b.ts': 'fixed\n' });
  const fix = commitAll(s.wt, 'fix');
  const proof = prove(s.wt);
  const { seen } = drive(s);
  assert.deepEqual(seen, ['push', 'merge-into-support', 'push-support', 'ready-test-branch']);
  const head = (number) => deliver.fetchPr(s.sim.gh(s.wt), { branch: s.sim.pr(number).head, base: s.sim.pr(number).base, list: true }).pr.headRefOid;
  assert.equal(head(base), proof);
  assert.ok(s.ancestorOf(fix, head(base)), 'the fix is in the base pull request');
  assert.equal(head(moved.number), supportHead(s));
  assert.ok(s.ancestorOf(fix, head(moved.number)), 'the fix is in the test-branch pull request');
  assert.equal(s.sim.pr(moved.number).head, SUPPORT_BRANCH);
});

test('delivery-models AC-8: a fix that conflicts with the resolution goes through the resolution round again', (t) => {
  realGit(t);
  const { s } = conflicting();
  drive(s);
  put(s.wt, { 'src/a.ts': 'fixed\n' });
  commitAll(s.wt, 'fix a');
  prove(s.wt);
  const { seen } = drive(s, { until: ['review-resolution'] });
  assert.deepEqual(seen.slice(-3), ['merge-into-support', 'resolve-support-conflict', 'review-resolution'], seen.join(' '));
});
