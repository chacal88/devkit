// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs
// delivery-train.test.mjs, part 3 of 4 (fast-suite D-6): its sections "departure scenarios" to "P9 depart: the lock", lines 1532 to 1816 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in delivery-train-fixtures.mjs.
// The header of the file before the split: delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 1 of 2 (suite-speed D-11; the other part is delivery-train-after.test.mjs).
// Tests of the setting, the join (`release-merge.mjs --merge`), the roadmap tick, the train record, the train facts, boarding, the bisection, the departure scenarios and the rows of `next`. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `. What the two parts share is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, isAbsolute } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { put, commitAll } from './test-fixtures.mjs';
import * as deliver from './deliver-check.mjs';
import { render } from './change-loop.mjs';
import {
  git, H, PROPOSAL, CHECK, recordText, project, addChange, headOf, train, perform, depEnv, departIn, nextIn, roadmapOfIds, RELEASE_BASE, bumpFiles,
  gitOf, showOn, addArchive, SUITE_COUNTER, countRuns, recordOn, noScratch, lockOf, holdLock,
} from './delivery-train-fixtures.mjs';

// ---------------------------------------------------------------- departure scenarios
const trainWorktree = (p, n) => join(p.t.main, '.claude', 'worktrees', `train-${n}`);
const heads = (p, ...ids) => ids.map((id) => git(p.t.main, 'rev-parse', `origin/${id}`));

test('delivery-train AC-4: one departure cuts train/<n>, joins in order, renumbers on the train only, opens one pull request; a second request starts none', () => {
  const p = project({ train: 'true', roadmap: roadmapOfIds('gamma'), files: RELEASE_BASE });
  p.t.commitOrigin({ 'openspec/trains/3.md': recordText({ n: 3, boarded: [{ id: 'old', number: 1, head: H('1') }] }) }, 'train 3 landed');
  const alpha = addChange(p, 'alpha', { files: bumpFiles('0.7.0', 'alpha'), at: '2026-11-23T10:00:00Z' });
  const beta = addChange(p, 'beta', { files: bumpFiles('0.7.0', 'beta'), at: '2026-11-23T10:10:00Z' });
  const gamma = addArchive(p, 'gamma', { at: '2026-11-23T10:05:00Z' });
  const gammaHead = git(gamma.wt, 'rev-parse', 'HEAD');
  const alphaHead = headOf(p, 'alpha');
  const betaHead = headOf(p, 'beta');

  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([r.out.n, r.out.branch, r.out.result, r.out.worktree], [4, 'train/4', 'passed', trainWorktree(p, 4)]);
  assert.deepEqual(r.out.boarded.map((b) => [b.kind, b.id, b.number, b.head]), [['change', 'alpha', alpha.number, alphaHead], ['archive', 'gamma', gamma.number, gammaHead], ['change', 'beta', beta.number, betaHead]]);
  assert.deepEqual(r.out.left, []);

  // cut from origin/main, three merge commits in boarding order, then the record
  assert.equal(gitOf(p, 'merge-base', 'train/4', 'origin/main'), gitOf(p, 'rev-parse', 'origin/main'));
  const joins = gitOf(p, 'log', '--first-parent', '--reverse', '--merges', '--format=%P', 'origin/main..train/4').split('\n').map((l) => l.split(' '));
  assert.deepEqual(joins.map((parents) => parents[1]), [alphaHead, gammaHead, betaHead]);
  assert.equal(gitOf(p, 'log', '-1', '--format=%s', 'train/4'), 'chore(train): record train 4');
  assert.equal(gitOf(p, 'rev-parse', 'train/4'), git(trainWorktree(p, 4), 'rev-parse', 'HEAD'));
  assert.equal(git(trainWorktree(p, 4), 'rev-parse', '--abbrev-ref', 'HEAD'), 'train/4');
  assert.deepEqual(heads(p, 'alpha', 'beta'), [alphaHead, betaHead], 'no boarded branch moved');
  assert.equal(git(gamma.wt, 'rev-parse', 'HEAD'), gammaHead);
  assert.equal(gitOf(p, 'ls-remote', '--heads', 'origin', 'train/4'), '', 'nothing is pushed');

  // the release is renumbered on the train only
  assert.equal(JSON.parse(showOn(p, 'train/4', 'plugins/a/.claude-plugin/plugin.json')).version, '0.8.0');
  const changelog = showOn(p, 'train/4', 'CHANGELOG.md');
  assert.ok(changelog.indexOf('## 0.8.0 — beta') < changelog.indexOf('## 0.7.0 — alpha'), changelog);
  for (const id of ['alpha', 'beta']) assert.equal(JSON.parse(showOn(p, `origin/${id}`, 'plugins/a/.claude-plugin/plugin.json')).version, '0.7.0', id);
  noScratch(p);

  // the session steps that follow: push, open one pull request; a second request starts no train
  const push = nextIn(p).action;
  assert.deepEqual([push.kind, push.step], ['session', 'push-train']);
  assert.equal(perform(p, push).status, 0);
  const open = nextIn(p).action;
  assert.equal(open.step, 'open-train-pr');
  assert.equal(perform(p, open).status, 0);
  const trainPrs = () => p.sim.prs().filter((pr) => /^train\/\d+$/.test(pr.head));
  assert.equal(trainPrs().length, 1);
  assert.equal(trainPrs()[0].body.trim(), showOn(p, 'train/4', 'openspec/trains/4.md'), 'the body is the record');
  // Invariant: auto-merge is enabled, pinned to the train head, while GitHub cannot merge the train yet (helper-conductor D-38). Layer: train-loop.mjs's `next` on the simulated GitHub. Suite: the delivery-train files.
  p.sim.setPr(trainPrs()[0].number, { mergeStateStatus: 'BLOCKED' });
  const again = nextIn(p);
  assert.notEqual(again.action.step, 'depart');
  assert.equal(again.action.step, 'enable-auto-merge');
  assert.equal(perform(p, again.action).status, 0);
  const waiting = nextIn(p);
  assert.deepEqual([waiting.code, waiting.action.kind, waiting.action.end.state, waiting.action.end.why], [1, 'end', 'waiting-on-github', 'train-auto-merge-on']);
  assert.equal(trainPrs().length, 1, 'a second request opens no second pull request');
  assert.deepEqual(gitOf(p, 'for-each-ref', '--format=%(refname:short)', 'refs/heads/train'), 'train/4');
});

test('delivery-train AC-4: the boarding order is the time of the newest review commit, ties by pull request number, an archive by its head', () => {
  const p = project({ train: 'true', roadmap: roadmapOfIds('gamma') });
  const alpha = addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  const beta = addChange(p, 'beta', { at: '2026-11-23T09:00:00Z' });
  const delta = addChange(p, 'delta', { at: '2026-11-23T10:00:00Z' });
  const gamma = addArchive(p, 'gamma', { at: '2026-11-23T09:30:00Z' });
  const set = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' });
  assert.deepEqual(set.boarded.map((b) => `${b.kind}:${b.id}`), ['change:beta', 'archive:gamma', 'change:alpha', 'change:delta']);
  assert.deepEqual(set.boarded.map((b) => b.number), [beta.number, gamma.number, alpha.number, delta.number]);
  assert.deepEqual(set.boarded.map((b) => b.at), ['2026-11-23T09:00:00Z', '2026-11-23T09:30:00Z', '2026-11-23T10:00:00Z', '2026-11-23T10:00:00Z']);
  assert.deepEqual(set.boarded.map((b) => b.head), [headOf(p, 'beta'), git(gamma.wt, 'rev-parse', 'HEAD'), headOf(p, 'alpha'), headOf(p, 'delta')]);
  noScratch(p);
});

test('delivery-train P9 boarded set: a change that is not boarded, a train head and a branch of two change names are left out', () => {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const failing = addChange(p, 'beta');
  p.sim.setChecks(failing.number, [CHECK('check', 'fail'), CHECK('devkit-reviews', 'pass')]);
  addChange(p, 'unproven');
  put(p.changes.unproven.wt, { 'src/unproven.txt': 'changed after the evidence\n' });
  commitAll(p.changes.unproven.wt, 'code after evidence');
  git(p.changes.unproven.wt, 'push', '-q', 'origin', 'unproven');
  const set = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' });
  assert.deepEqual(set.boarded.map((b) => b.id), ['alpha']);
  assert.deepEqual(set.skipped, [], 'a change that is simply not boarded is not a skipped pull request');
});

test('delivery-train P9 boarded set: a branch whose name holds two active change ids and equals neither is skipped and listed; the id equal to the last segment wins', () => {
  const other = (id) => ({ [`openspec/changes/${id}/.openspec.yaml`]: 'schema: devkit-lite\n', [`openspec/changes/${id}/proposal.md`]: PROPOSAL });
  const p = project({ train: 'true' });
  const clash = addChange(p, 'alpha', { branch: 'feat/alpha-beta', files: other('beta') });
  const none = deliver.nextStep(deliver.collectState(clash.wt, 'alpha', { env: { ...p.env, DEVKIT_BRANCH: 'feat/alpha-beta' } }));
  assert.equal(none.step, 'stop-branch', 'on its own the hooks cannot tell which of the two changes the branch selects, so it is not boarded; the departure skips it the same way');
  const set = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' });
  assert.deepEqual(set.boarded, []);
  assert.deepEqual(set.skipped.map((s) => [s.number, s.branch]), [[clash.number, 'feat/alpha-beta']]);
  assert.match(set.skipped[0].why, /alpha, beta/);

  const q = project({ train: 'true' });
  const tail = addChange(q, 'beta', { branch: 'feat/alpha-beta/beta', files: other('alpha') });
  const taken = train.boardedSet(q.t.main, { env: depEnv(q), tmp: q.scratch, base: 'main' });
  assert.deepEqual(taken.boarded.map((b) => [b.id, b.number]), [['beta', tail.number]]);
  assert.deepEqual(taken.skipped, []);
});

test('delivery-train AC-5: the suite runs once at the train\'s head, into the record committed on the train branch', () => {
  const counter = SUITE_COUNTER();
  const suite = `echo run >> ${counter}`;
  const p = project({ train: suite });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.equal(countRuns(counter), 1, 'one full run for the whole train');
  assert.equal(r.out.runs, 1);
  const record = recordOn(p, 'train/1', 1);
  assert.equal(record.error, undefined);
  assert.deepEqual([record.n, record.base, record.result, record.suite], [1, 'main', 'passed', suite]);
  assert.equal(record.baseSha, gitOf(p, 'rev-parse', 'origin/main'));
  assert.equal(record.ranAt, gitOf(p, 'rev-parse', 'train/1~1'), 'it names the head the suite ran at');
  assert.deepEqual(record.boarded.map((b) => [b.order, b.kind, b.id, b.number, b.head, b.at]), [
    [1, 'change', 'alpha', p.changes.alpha.number, headOf(p, 'alpha'), '2026-11-23T10:00:00Z'],
    [2, 'change', 'beta', p.changes.beta.number, headOf(p, 'beta'), '2026-11-23T10:10:00Z'],
  ]);
  assert.deepEqual(gitOf(p, 'diff-tree', '--no-commit-id', '--name-only', '-r', 'train/1').split('\n'), ['openspec/trains/1.md'], 'the record is the only thing the last commit changes');
  assert.match(showOn(p, 'train/1', 'openspec/trains/1.md'), /^- Result: passed$/m);
  assert.equal(deliver.staleness(p.t.main, { sha: record.ranAt }, { head: gitOf(p, 'rev-parse', 'train/1'), dirty: [] }), null, 'the record does not stale itself');
  noScratch(p);
});

const PAIR_SUITE = 'if test -e src/alpha.txt && test -e src/beta.txt; then echo alpha-and-beta-clash; exit 1; fi';

test('delivery-train AC-7: two changes that pass alone and fail together: the later leaves with the failure, the rest departs after one more run', () => {
  const p = project({ train: PAIR_SUITE });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.boarded.map((b) => b.id), ['alpha']);
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['beta', 'red']]);
  assert.equal(r.out.runs, 3, 'the full train (red), the prefix of alpha (green), then the rebuilt train (green)');
  const record = recordOn(p, 'train/1', 1);
  assert.equal(record.result, 'passed');
  assert.deepEqual(record.left.map((l) => [l.id, l.number, l.head, l.why]), [['beta', p.changes.beta.number, headOf(p, 'beta'), 'red']]);
  assert.match(record.left[0].failure, /alpha-and-beta-clash/);
  assert.equal(record.left[0].detail, 'Failure of `beta`, below');
  const runs = [...showOn(p, 'train/1', 'openspec/trains/1.md').matchAll(/^\| (\d) \| ([^|]*) \| `[0-9a-f]{40}` \| (\w+) \|$/gm)].map((m) => [m[1], m[2].trim(), m[3]]);
  assert.deepEqual(runs, [['1', 'alpha, beta', 'failed'], ['2', 'alpha', 'passed'], ['3', 'alpha', 'passed']]);
  assert.equal(showOn(p, 'train/1', 'src/alpha.txt'), 'alpha');
  assert.throws(() => showOn(p, 'train/1', 'src/beta.txt'), 'beta is not in the train');
  noScratch(p);
});

test('delivery-train P8: a culprit first with a green base leaves red and the others depart', () => {
  const p = project({ train: 'if test -e src/alpha.txt; then echo alpha-is-red; exit 1; fi' });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([r.out.boarded.map((b) => b.id), r.out.left.map((l) => [l.id, l.why])], [['beta'], [['alpha', 'red']]]);
  assert.match(recordOn(p, 'train/1', 1).left[0].failure, /alpha-is-red/);
  noScratch(p);
});

test('delivery-train P8: a culprit first with a red base blocks, nobody leaves and nothing is created', () => {
  const p = project({ train: 'echo the-base-is-red; exit 1' });
  addChange(p, 'alpha');
  addChange(p, 'beta');
  const r = departIn(p);
  assert.deepEqual([r.code, r.out.result], [2, 'base-red']);
  assert.equal(r.out.reply, render('en', 'train-base-red', { base: 'main' }));
  assert.deepEqual(gitOf(p, 'for-each-ref', 'refs/heads/train'), '');
  assert.equal(existsSync(trainWorktree(p, 1)), false);
  assert.deepEqual(r.out.left, []);
  noScratch(p);
});

// the text of one `## <name>` section of a record, up to the next `## ` heading
const sectionOf = (text, head) => { const from = text.indexOf(head); const next = text.indexOf('\n## ', from + head.length); return text.slice(from, next === -1 ? undefined : next); };

test('delivery-train P8: a train that empties leaves every change with its failure, writes its record outside the checkout and creates no train branch', () => {
  const p = project({ train: 'if test -e src/alpha.txt || test -e src/beta.txt; then echo not-green; exit 1; fi' });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
  const statusBefore = gitOf(p, 'status', '--porcelain');
  const refsBefore = gitOf(p, 'for-each-ref', '--format=%(refname) %(objectname)', 'refs/heads');
  const r = departIn(p);
  assert.deepEqual([r.code, r.out.result], [1, 'empty']);
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['alpha', 'red'], ['beta', 'red']]);
  for (const l of r.out.left) assert.match(l.failure, /not-green/, `${l.id} keeps its failing output`);
  const common = gitOf(p, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  assert.ok(isAbsolute(r.out.record));
  assert.equal(r.out.record, join(common, 'devkit-trains', '1.md'));
  assert.equal(existsSync(r.out.record), true);
  const text = readFileSync(r.out.record, 'utf8');
  assert.equal(text.split('\n')[0], '<!-- devkit-train n=1 base=main result=empty -->');
  const boarded = sectionOf(text, '## Boarded').split('\n').slice(1).filter((l) => l.trim() !== '');
  assert.equal(boarded.filter((l) => /^\|/.test(l)).length, 2, 'the Boarded table has its header and separator rows and no data row');
  const leftSection = sectionOf(text, '## Left');
  for (const id of ['alpha', 'beta']) {
    assert.match(leftSection, new RegExp(`\\|[^\\n]*${id}[^\\n]*red`), `${id} has a Left row`);
    assert.match(text, new RegExp(`## Failure of \`${id}\`[\\s\\S]*?not-green`), `${id} has its failure block`);
  }
  assert.match(text, /\n## Runs/);
  assert.equal(r.out.reply, render('en', 'train-empty', { where: r.out.record }));
  assert.equal(existsSync(trainWorktree(p, 1)), false);
  assert.equal(gitOf(p, 'for-each-ref', 'refs/heads/train'), '');
  assert.equal(gitOf(p, 'status', '--porcelain'), statusBefore);
  assert.equal(gitOf(p, 'for-each-ref', '--format=%(refname) %(objectname)', 'refs/heads'), refsBefore);
  noScratch(p);
  writeFileSync(r.out.record, 'stale\n');
  const again = departIn(p, { lang: 'pt-BR' });
  assert.equal(again.out.n, 1);
  assert.equal(again.out.record, r.out.record);
  const replaced = readFileSync(r.out.record, 'utf8');
  assert.equal(replaced.includes('stale'), false);
  assert.equal(replaced.split('\n')[0], '<!-- devkit-train n=1 base=main result=empty -->');
  assert.equal(again.out.reply, render('pt-BR', 'train-empty', { where: r.out.record }));
  noScratch(p);
});

const CONFLICT_BASE = { 'plugins/x/hooks/a.mjs': 'line 1\nline 2\nline 3\n', ...RELEASE_BASE };

test('train-empty-failure-text AC-4: a train emptied only by a conflict writes its record, and its left entry carries no failure', () => {
  const p = project({ train: 'true', files: CONFLICT_BASE });
  addChange(p, 'alpha', { files: { 'plugins/x/hooks/a.mjs': 'line 1\nalpha line 2\nline 3\n' } });
  const wt = join(tmpFolder('devkit-train-main-'), 'w');
  git(p.t.main, 'worktree', 'add', '-q', '--detach', wt, 'origin/main');
  put(wt, { 'plugins/x/hooks/a.mjs': 'line 1\nmain line 2\nline 3\n' });
  commitAll(wt, 'main edits the same line');
  git(wt, 'push', '-q', 'origin', 'HEAD:main');
  git(p.t.main, 'worktree', 'remove', '--force', wt);
  const r = departIn(p);
  assert.deepEqual([r.code, r.out.result], [1, 'empty']);
  assert.equal(r.out.left.length, 1);
  const [l] = r.out.left;
  assert.deepEqual([l.kind, l.id, l.why, l.detail, l.failure], ['change', 'alpha', 'conflict', '`plugins/x/hooks/a.mjs`', null]);
  assert.equal(l.number, p.changes.alpha.number);
  assert.equal(existsSync(r.out.record), true);
  const text = readFileSync(r.out.record, 'utf8');
  assert.match(text.split('\n')[0], /result=empty/);
  assert.match(sectionOf(text, '## Left'), /alpha[^\n]*conflict/);
  assert.equal(text.includes('## Failure of'), false);
  assert.equal(text.includes('## Runs'), false);
  assert.equal(r.out.reply, render('en', 'train-empty', { where: r.out.record }));
  assert.equal(gitOf(p, 'for-each-ref', 'refs/heads/train'), '');
  noScratch(p);
});

test('delivery-train AC-8: a release-only conflict is resolved by rule; a product conflict takes the change off with its path', () => {
  const p = project({ train: 'true', files: CONFLICT_BASE });
  addChange(p, 'alpha', { files: { ...bumpFiles('0.7.0', 'alpha'), 'plugins/x/hooks/a.mjs': 'line 1\nalpha line 2\nline 3\n' }, at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { files: { ...bumpFiles('0.7.0', 'beta'), 'plugins/x/hooks/a.mjs': 'line 1\nbeta line 2\nline 3\n' }, at: '2026-11-23T10:10:00Z' });
  addChange(p, 'delta', { files: bumpFiles('0.6.1', 'delta'), at: '2026-11-23T10:20:00Z' });
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.boarded.map((b) => b.id), ['alpha', 'delta']);
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why, l.detail]), [['beta', 'conflict', '`plugins/x/hooks/a.mjs`']]);
  const record = recordOn(p, 'train/1', 1);
  assert.deepEqual(record.left.map((l) => [l.id, l.why, l.detail, l.failure]), [['beta', 'conflict', '`plugins/x/hooks/a.mjs`', null]]);
  assert.equal(showOn(p, 'train/1', 'plugins/x/hooks/a.mjs'), 'line 1\nalpha line 2\nline 3');
  assert.equal(JSON.parse(showOn(p, 'train/1', 'plugins/a/.claude-plugin/plugin.json')).version, '0.7.1', 'delta\'s patch is renumbered above alpha\'s minor');
  assert.equal(gitOf(p, 'status', '--porcelain', '--untracked-files=no'), '');
  assert.equal(git(trainWorktree(p, 1), 'status', '--porcelain'), '', 'no join is left half done');
  noScratch(p);
});

test('delivery-train AC-8: a conflict between two boarded changes names the one that came later, and the train still runs the suite once', () => {
  const counter = SUITE_COUNTER();
  const p = project({ train: `echo run >> ${counter}`, files: CONFLICT_BASE });
  addChange(p, 'alpha', { files: { 'plugins/x/hooks/a.mjs': 'line 1\nalpha line 2\nline 3\n' }, at: '2026-11-23T10:10:00Z' });
  addChange(p, 'beta', { files: { 'plugins/x/hooks/a.mjs': 'line 1\nbeta line 2\nline 3\n' }, at: '2026-11-23T10:00:00Z' });
  const r = departIn(p);
  assert.deepEqual([r.out.boarded.map((b) => b.id), r.out.left.map((l) => l.id)], [['beta'], ['alpha']]);
  assert.equal(countRuns(counter), 1);
});

test('delivery-train AC-4: nothing boarded creates nothing; a project without the key is blocked; a closed train is not under way', () => {
  const p = project({ train: 'true' });
  const none = departIn(p);
  assert.deepEqual([none.code, none.out.result, none.out.reply], [1, 'nothing', render('en', 'train-nothing')]);
  assert.equal(gitOf(p, 'for-each-ref', 'refs/heads/train'), '');
  const off = project({ train: null });
  const blocked = departIn(off);
  assert.deepEqual([blocked.code, blocked.out.reply], [2, render('en', 'train-off')]);
  noScratch(p);
});

test('delivery-train P9 depart: the train after a merged one takes the next number, counting branches and records', () => {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  git(p.t.main, 'push', '-q', 'origin', 'HEAD:refs/heads/train/7');
  git(p.t.main, 'branch', 'train/9', 'HEAD');
  const r = departIn(p);
  assert.equal(r.out.n, 10);
});

// Found by the real run (AC-12): the branch is made from a commit, so it tracked nothing and `git branch -d` judged it against
// the main checkout's HEAD, which stays behind the base after the merge: the cleaning step could never delete it.
test('delivery-train P9 depart: the train branch tracks origin/<base>, so git branch -d accepts it once the base holds the merged train', () => {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([gitOf(p, 'config', 'branch.train/1.remote'), gitOf(p, 'config', 'branch.train/1.merge')], ['origin', 'refs/heads/main']);
  assert.equal(gitOf(p, 'rev-parse', '--abbrev-ref', 'train/1@{upstream}'), 'origin/main');
});

// ---------------------------------------------------------------- P9 depart: the lock

test('delivery-train P9 depart: a lock younger than six hours stops the departure and names the file; one older is taken over and released', () => {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const file = holdLock(p, 1);
  const busy = departIn(p);
  assert.deepEqual([busy.code, busy.out.result, busy.out.lock], [1, 'running', file]);
  assert.equal(busy.out.reply, render('en', 'train-running', { where: file }));
  assert.equal(existsSync(file), true, 'the lock of the other departure is left alone');
  assert.equal(gitOf(p, 'for-each-ref', 'refs/heads/train'), '');
  holdLock(p, 7);
  const taken = departIn(p);
  assert.equal(taken.code, 0, JSON.stringify(taken.out));
  assert.equal(existsSync(file), false, 'the departure releases its lock');
});

test('delivery-train P9 depart: GitHub silent fails the departure with the error, and the lock is released', () => {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const down = () => ({ status: 1, stdout: '', stderr: 'HTTP 502: bad gateway', missing: false, timedOut: false });
  assert.throws(() => train.depart(p.t.main, { env: depEnv(p), tmp: p.scratch, lang: 'en', gh: down }), /502/);
  assert.equal(existsSync(lockOf(p)), false);
  noScratch(p);
});
