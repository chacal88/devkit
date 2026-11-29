// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs
// delivery-train.test.mjs, part 4 of 4 (fast-suite D-6): its sections "P9 next: the rows N0 to N15", lines 1817 to 2188 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in delivery-train-fixtures.mjs.
// The header of the file before the split: delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 1 of 2 (suite-speed D-11; the other part is delivery-train-after.test.mjs).
// Tests of the setting, the join (`release-merge.mjs --merge`), the roadmap tick, the train record, the train facts, boarding, the bisection, the departure scenarios and the rows of `next`. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `, but the ones of the conducted run's openspec/-only pull request (helper-conductor D-25), which start `train AC-22 openspec-only `. What the parts share is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { put, commitAll } from './test-fixtures.mjs';
import * as mergeSetupModule from './merge-setup.mjs';
import * as deliver from './deliver-check.mjs';
import { render } from './change-loop.mjs';
import {
  GIT_ENV, git, SUITE, block, H, CHECK, GREEN, PENDING, recordText, project, addChange, boardedOf, perform, nextIn, roadmapOfIds, gitOf, addArchive,
  noScratch, liveTrain, trainLoopFile, endOf, holdLock, train, depEnv,
} from './delivery-train-fixtures.mjs';

// ---------------------------------------------------------------- P9 next: the rows N0 to N15
// A train branch of the departure's own: in its worktree under .claude/worktrees, with its record, not pushed.
function localTrain(p, n = 4, record = {}) {
  const wt = p.t.addWt(`train-${n}`, { branch: `train/${n}`, from: 'origin/main' });
  put(wt, { [`openspec/trains/${n}.md`]: recordText({ n, ranAt: p.t.originSha(), baseSha: p.t.originSha(), boarded: [boardedOf(p, 'alpha')], ...record }) });
  commitAll(wt, `chore(train): record train ${n}`);
  return wt;
}
// A commit on the local train branch (in a scratch worktree of it), pushed or not.
function commitOnTrain(p, n, files, { push = true } = {}) {
  const wt = join(p.scratch, `on-train-${n}`);
  git(p.t.main, 'worktree', 'add', '-q', wt, `train/${n}`);
  put(wt, files);
  const sha = commitAll(wt, 'work on the train');
  if (push) git(wt, 'push', '-q', 'origin', `train/${n}`);
  git(p.t.main, 'worktree', 'remove', '--force', wt);
  return sha;
}

test('delivery-train P9 N0: a project with no train, or a refused one, ends blocked with the setting\'s reply, in both languages', () => {
  for (const lang of ['en', 'pt-BR']) {
    const off = nextIn(project({ train: null }), { lang });
    assert.deepEqual(endOf(off), [2, 'end', 'blocked', 'train-off'], lang);
    assert.equal(off.action.reply, render(lang, 'train-off'), lang);
    const two = project({ config: `schema: devkit-lite\n${block('    model: two-prs\n    base: main\n    test_branch: develop\n', `    train: "${SUITE}"\n`)}` });
    const refused = nextIn(two, { lang });
    assert.deepEqual(endOf(refused), [2, 'end', 'blocked', 'train-model'], lang);
    assert.equal(refused.action.reply, render(lang, 'train-model'), lang);
    const noModel = nextIn(project({ config: `schema: devkit-lite\n${block('', `    train: "${SUITE}"\n`)}` }), { lang });
    assert.equal(noModel.action.end.why, 'train-no-model');
  }
  assert.match(render('en', 'train-off'), /devkit\.delivery\.train/);
});

test('delivery-train P9 N1: a departure under way ends waiting for the owner with the lock file, a lock older than six hours is not under way', () => {
  const p = project();
  addChange(p, 'alpha');
  const file = holdLock(p, 1);
  const busy = nextIn(p);
  assert.deepEqual(endOf(busy), [1, 'end', 'waiting-for-owner', 'train-running']);
  assert.equal(busy.action.detail.lock, file);
  assert.equal(busy.action.reply, render('en', 'train-running', { where: file }));
  holdLock(p, 7);
  assert.equal(nextIn(p).action.step, 'depart', 'an old lock is taken over by the departure');
});

test('delivery-train P9 N2: a train branch with its record that is not on origin is pushed from its worktree', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.kind, r.action.step], [0, 'session', 'push-train']);
  assert.deepEqual(r.action.detail.command, ['git', '-C', wt, 'push', 'origin', 'train/4']);
  assert.ok(!r.action.detail.command.some((a) => /^(-f|--force(-with-lease)?)$/.test(a)), 'a plain push, never a force push');
  assert.equal(perform(p, r.action).status, 0);
  assert.equal(nextIn(p).action.step, 'open-train-pr', 'once pushed the next is the pull request');
});

test('delivery-train P9 N2: a local train that moved ahead of its open pull request is pushed too', () => {
  const p = project();
  addChange(p, 'alpha');
  liveTrain(p);
  assert.notEqual(nextIn(p).action.step, 'push-train', 'level with the pull request: nothing to push');
  commitOnTrain(p, 4, { 'openspec/trains/note.md': 'note\n' }, { push: false });
  const r = nextIn(p);
  assert.equal(r.action.step, 'push-train');
  assert.equal(r.action.detail.command.at(-1), 'train/4');
});

test('delivery-train P9 N3: a train on origin with no pull request opens one from the branch with the record as its body', () => {
  const p = project();
  addChange(p, 'alpha');
  addChange(p, 'beta');
  const wt = localTrain(p, 4, { boarded: [boardedOf(p, 'alpha'), boardedOf(p, 'beta')] });
  git(wt, 'push', '-q', 'origin', 'train/4');
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.step], [0, 'open-train-pr']);
  assert.deepEqual(r.action.detail.command, ['gh', 'pr', 'create', '--base', 'main', '--head', 'train/4', '--title', 'train 4: alpha, beta', '--body-file', join(wt, 'openspec', 'trains', '4.md')]);
});

test('delivery-train P9 N3: a train on origin with no checkout to read the record from ends blocked', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  git(wt, 'push', '-q', 'origin', 'train/4');
  git(p.t.main, 'worktree', 'remove', '--force', wt);
  const r = nextIn(p);
  assert.deepEqual(endOf(r), [2, 'end', 'blocked', 'train-blocked']);
  assert.match(r.action.reply, /train 4/);
});

test('delivery-train P9 N4: an open train behind the base is brought up to date by the departure, run in the background', () => {
  const p = project();
  addChange(p, 'alpha');
  const { number } = liveTrain(p);
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.kind, r.action.step], [0, 'session', 'update-train']);
  assert.deepEqual(r.action.detail.command, ['node', trainLoopFile, 'depart', '--update', '--lang', 'en']);
  assert.equal(r.action.detail.background, true);
  assert.equal(r.action.detail.number, number);
});

test('delivery-train P9 N5: a failing check of the open train ends blocked naming the check and its link', () => {
  const p = project();
  addChange(p, 'alpha');
  const { number } = liveTrain(p);
  p.sim.setChecks(number, [CHECK('check', 'fail'), CHECK('devkit-reviews', 'pass')]);
  const r = nextIn(p);
  assert.deepEqual(endOf(r), [2, 'end', 'blocked', 'train-blocked']);
  assert.match(r.action.reply, /check/);
  assert.match(r.action.reply, /https:\/\/github\.com\/o\/r\/actions\/runs\/77\/job\/1/);
  assert.deepEqual(r.action.detail.failing.map((f) => f.name), ['check']);
});

test('delivery-train P9 N6: a record that did not pass, is not current at the head or cannot be read ends blocked naming it', () => {
  const failed = project();
  addChange(failed, 'alpha');
  liveTrain(failed, 4, { result: 'failed' });
  const a = nextIn(failed);
  assert.deepEqual(endOf(a), [2, 'end', 'blocked', 'train-blocked']);
  assert.match(a.action.reply, /failed/);

  const stale = project();
  addChange(stale, 'alpha');
  liveTrain(stale, 4);
  commitOnTrain(stale, 4, { 'src/after-the-run.txt': 'product\n' });
  const b = nextIn(stale);
  assert.equal(b.action.end.why, 'train-blocked');
  assert.match(b.action.reply, /src\/after-the-run\.txt/);

  const current = project();
  addChange(current, 'alpha');
  liveTrain(current, 4);
  commitOnTrain(current, 4, { 'openspec/trains/extra.md': 'only openspec\n' });
  assert.notEqual(nextIn(current).action.end?.why, 'train-blocked', 'a later commit under openspec/ keeps the record current');

  const missing = project();
  addChange(missing, 'alpha');
  const n = missing.sim.create({ base: 'main', head: 'train/4', body: '' });
  git(missing.t.main, 'push', '-q', 'origin', 'HEAD:refs/heads/train/4');
  assert.ok(n);
  const c = nextIn(missing);
  assert.equal(c.action.end.why, 'train-blocked');
  assert.match(c.action.reply, /record/);
});

test('delivery-train P9 N7: a project whose repository does not allow merge commits ends blocked naming the setup, only in trunk-auto', () => {
  const noMerge = (p) => (args, opts) => {
    const r = p.sim.gh(p.t.main)(args, opts);
    if (args[0] === 'api' && args[1] === 'repos/{owner}/{repo}' && r.status === 0) return { ...r, stdout: JSON.stringify({ ...JSON.parse(r.stdout), allow_merge_commit: false }) };
    return r;
  };
  const p = project();
  addChange(p, 'alpha');
  liveTrain(p);
  const r = nextIn(p, { gh: noMerge(p) });
  assert.deepEqual(endOf(r), [2, 'end', 'blocked', 'train-blocked']);
  assert.match(r.action.reply, /merge commits|merge merges|allow_merge_commit/);
  assert.match(r.action.reply, /github-setup\.mjs --method merge/);
  const t = project({ model: 'trunk' });
  addChange(t, 'alpha');
  liveTrain(t);
  assert.notEqual(nextIn(t, { gh: noMerge(t) }).action.end?.why, 'train-blocked', 'trunk needs no auto-merge setup');
});

// Invariant: the blocked train reply lists the missing merge facts without the setup pointer each fact carries, and still names the
// one call that fixes them. Layer: nextAction (train-loop.mjs), through merge-setup.mjs's one strip helper. Suite: delivery-train.
test('setup AC-2 train: the blocked train reply lists the missing merge facts without the setup pointer', () => {
  const pointer = mergeSetupModule.SETUP_POINTER;
  assert.equal(typeof pointer, 'string', 'merge-setup.mjs exports the pointer');
  assert.match(pointer, /\/devkit setup/);
  assert.equal(typeof mergeSetupModule.withoutSetupPointer, 'function', 'merge-setup.mjs exports the strip');
  const noMerge = (p) => (args, opts) => {
    const r = p.sim.gh(p.t.main)(args, opts);
    if (args[0] === 'api' && args[1] === 'repos/{owner}/{repo}' && r.status === 0) return { ...r, stdout: JSON.stringify({ ...JSON.parse(r.stdout), allow_merge_commit: false }) };
    return r;
  };
  const p = project();
  addChange(p, 'alpha');
  liveTrain(p);
  const r = nextIn(p, { gh: noMerge(p) });
  assert.deepEqual(endOf(r), [2, 'end', 'blocked', 'train-blocked']);
  const { reply, detail } = r.action;
  assert.match(reply, /merge merges are not allowed \(allow_merge_commit\)/);
  assert.ok(!reply.includes(pointer), reply);
  assert.doesNotMatch(reply, /run the GitHub step/);
  assert.ok(detail.error.endsWith('github-setup.mjs --method merge allows merge commits and auto-merge'), detail.error);
  assert.ok(reply.includes(`${detail.error}.`), 'the reply holds the error as written');
});

test('delivery-train P9 N8: trunk-auto with auto-merge off enables it with --merge, pinned to the train head', () => {
  const p = project();
  addChange(p, 'alpha');
  const { number, head } = liveTrain(p);
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.kind, r.action.step], [0, 'session', 'enable-auto-merge']);
  assert.deepEqual(r.action.detail.command, ['gh', 'pr', 'merge', String(number), '--auto', '--merge', '--match-head-commit', head]);
  assert.equal(perform(p, r.action).status, 0);
  assert.equal(p.sim.pr(number).autoMerge, 'merge');
  assert.ok(p.sim.calls().some((c) => c.join(' ') === `pr merge ${number} --auto --merge --match-head-commit ${head}`));
});

test('delivery-train P9 N9: trunk-auto with auto-merge on waits on GitHub for the merge', () => {
  const p = project();
  addChange(p, 'alpha');
  const { number } = liveTrain(p);
  p.sim.setAutoMerge(number, 'merge');
  const r = nextIn(p);
  assert.deepEqual(endOf(r), [1, 'end', 'waiting-on-github', 'train-auto-merge-on']);
  assert.equal(r.action.reply, render('en', 'train-auto-merge-on', { n: 4, number }));
  assert.equal(r.action.detail.number, number);
});

test('delivery-train P9 N10 and N11: trunk waits on GitHub while checks run, then for the owner, and never enables auto-merge', () => {
  const p = project({ model: 'trunk' });
  addChange(p, 'alpha');
  const { number } = liveTrain(p);
  p.sim.setChecks(number, PENDING);
  const pending = nextIn(p);
  assert.deepEqual(endOf(pending), [1, 'end', 'waiting-on-github', 'train-checks']);
  assert.equal(pending.action.reply, render('en', 'train-checks', { n: 4, number }));
  p.sim.setChecks(number, GREEN);
  const ready = nextIn(p);
  assert.deepEqual(endOf(ready), [1, 'end', 'waiting-for-owner', 'train-ready']);
  assert.equal(ready.action.reply, render('en', 'train-ready', { n: 4, number }));
  assert.equal(p.sim.calls().some((c) => c.includes('--auto')), false);
});

test('delivery-train P9 N12: a merged train with a boarded pull request still open at the listed head closes it with the comment', () => {
  const p = project();
  const alpha = addChange(p, 'alpha');
  const beta = addChange(p, 'beta');
  const merged = liveTrain(p, 4, { boarded: [boardedOf(p, 'alpha'), boardedOf(p, 'beta')] }, { merged: true });
  p.sim.merge(alpha.number); // GitHub marks alpha merged; beta's pull request stays open
  const mergeCommit = p.sim.pr(merged.number).mergeCommit;
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.kind, r.action.step], [0, 'session', 'close-boarded-pr']);
  const comment = `Delivered by train 4 in #${merged.number} (merge commit ${mergeCommit.slice(0, 7)}).`;
  assert.deepEqual(r.action.detail.command, ['gh', 'pr', 'close', String(beta.number), '--comment', comment]);
  assert.deepEqual([r.action.detail.number, r.action.detail.train, r.action.detail.trainNumber, r.action.detail.comment], [beta.number, 4, merged.number, comment]);
  assert.equal(perform(p, r.action).status, 0);
  assert.equal(p.sim.pr(beta.number).state, 'CLOSED');
  assert.notEqual(nextIn(p).action.step, 'close-boarded-pr', 'once closed, the next call goes on');
});

test('delivery-train P9 N12: a pull request that moved after the record is not the boarded one and is left alone', () => {
  const p = project();
  const alpha = addChange(p, 'alpha');
  liveTrain(p, 4, { boarded: [{ kind: 'change', id: 'alpha', number: alpha.number, head: H('9') }] }, { merged: true });
  assert.notEqual(nextIn(p).action.step, 'close-boarded-pr');
});

test('delivery-train P9 N13: a merged train\'s worktree is removed, then its local branch deleted, and nothing else', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  git(wt, 'push', '-q', 'origin', 'train/4');
  const number = p.sim.create({ base: 'main', head: 'train/4', body: '' });
  p.sim.merge(number);
  p.sim.merge(p.changes.alpha.number);
  const first = nextIn(p);
  assert.deepEqual([first.code, first.action.kind, first.action.step], [0, 'session', 'clean-train']);
  assert.deepEqual(first.action.detail.command, ['git', '-C', p.t.main, 'worktree', 'remove', wt]);
  assert.equal(perform(p, first.action).status, 0);
  assert.equal(existsSync(wt), false);
  const second = nextIn(p);
  assert.equal(second.action.step, 'clean-train');
  assert.deepEqual(second.action.detail.command, ['git', '-C', p.t.main, 'branch', '-d', 'train/4']);
  assert.ok(gitOf(p, 'worktree', 'list').includes('alpha'), 'the worktrees of the changes stay');
});

// Found by the real run (AC-12): `git branch -d` refuses a branch its upstream does not hold, and the train branch tracks
// `origin/<base>`, which no call had fetched since the merge: the step failed and, being before the departure, blocked every
// later train. `next` fetches `origin` before it gives the branch step, and gives it only when `git branch -d` can succeed.
test('delivery-train P9 N13: next fetches origin before the branch step, so a stale origin/<base> does not make git refuse the deletion', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  git(wt, 'push', '-q', 'origin', 'train/4');
  const number = p.sim.create({ base: 'main', head: 'train/4', body: '' });
  p.sim.merge(number);
  p.sim.merge(p.changes.alpha.number);
  assert.equal(spawnSync('git', ['-C', p.t.main, 'merge-base', '--is-ancestor', 'train/4', 'origin/main'], { env: GIT_ENV }).status, 1, 'the main checkout has not seen the merge');
  assert.equal(perform(p, nextIn(p).action).status, 0, 'the worktree goes first');
  const branch = nextIn(p);
  assert.deepEqual([branch.action.step, branch.action.detail.command], ['clean-train', ['git', '-C', p.t.main, 'branch', '-d', 'train/4']]);
  const deleted = perform(p, branch.action);
  assert.equal(deleted.status, 0, deleted.stderr);
  assert.equal(spawnSync('git', ['-C', p.t.main, 'rev-parse', '--verify', '-q', 'refs/heads/train/4'], { env: GIT_ENV }).status, 1, 'the branch is gone');
});

test('delivery-train P9 N13: a train branch its upstream does not hold (the owner squashed the merge) is left, and the run goes on', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  git(wt, 'push', '-q', 'origin', 'train/4');
  const number = p.sim.create({ base: 'main', head: 'train/4', body: '' });
  p.sim.merge(number, 'squash');
  p.sim.merge(p.changes.alpha.number);
  assert.equal(perform(p, nextIn(p).action).status, 0, 'the worktree goes first');
  const left = nextIn(p);
  assert.notEqual(left.action.step, 'clean-train', JSON.stringify(left.action));
  assert.deepEqual(endOf(left), [1, 'end', 'waiting-for-owner', 'train-nothing']);
  assert.equal(gitOf(p, 'rev-parse', '--verify', 'refs/heads/train/4').length, 40, 'the branch stays: it is never forced');
});

// Found by the real run (AC-12): the skill passes `--after <progressKey>` after every session action, and the two clean-train
// steps of one merged train had the same key, so the second was refused as "done and changed nothing".
test('delivery-train P9 N13: the worktree step and the branch step carry different progress keys, so --after never blocks the second', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  git(wt, 'push', '-q', 'origin', 'train/4');
  const number = p.sim.create({ base: 'main', head: 'train/4', body: '' });
  p.sim.merge(number);
  p.sim.merge(p.changes.alpha.number);
  const first = nextIn(p);
  assert.equal(perform(p, first.action).status, 0);
  const second = nextIn(p, { after: first.action.progressKey });
  assert.deepEqual([second.code, second.action.kind, second.action.step], [0, 'session', 'clean-train'], JSON.stringify(second.action));
  assert.deepEqual(second.action.detail.command, ['git', '-C', p.t.main, 'branch', '-d', 'train/4']);
  assert.notEqual(second.action.progressKey, first.action.progressKey);
  const deleted = perform(p, second.action);
  assert.equal(deleted.status, 0, deleted.stderr);
  const done = nextIn(p, { after: second.action.progressKey });
  assert.notEqual(done.action.step, 'clean-train', 'nothing is left to clean');
  assert.notEqual(done.action.end?.why, 'train-blocked', 'and the call is not refused as a repeat');
});

test('delivery-train P9 N14: with nothing boarded the run ends waiting for the owner and creates nothing', () => {
  const p = project();
  const r = nextIn(p);
  assert.deepEqual(endOf(r), [1, 'end', 'waiting-for-owner', 'train-nothing']);
  assert.equal(r.action.reply, render('en', 'train-nothing'));
  assert.equal(gitOf(p, 'for-each-ref', 'refs/heads/train'), '');
  noScratch(p);
});

test('delivery-train P9 N15: boarded changes and archives give the departure as a session step, run in the background', () => {
  const p = project({ roadmap: roadmapOfIds('gamma') });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addArchive(p, 'gamma', { at: '2026-11-23T10:05:00Z' });
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.kind, r.action.step], [0, 'session', 'depart']);
  assert.deepEqual(r.action.detail.command, ['node', trainLoopFile, 'depart', '--lang', 'en']);
  assert.equal(r.action.detail.background, true);
  assert.deepEqual(r.action.detail.boarded.map((b) => `${b.kind}:${b.id}`), ['change:alpha', 'archive:gamma']);
  assert.equal(gitOf(p, 'for-each-ref', 'refs/heads/train'), '', 'next never departs by itself');
  noScratch(p);
});

test('delivery-train P9 N15: a closed train is not under way, so its boarded changes depart again', () => {
  const p = project();
  addChange(p, 'alpha');
  liveTrain(p, 4, {}, { closed: true });
  const r = nextIn(p);
  assert.equal(r.action.step, 'depart');
  assert.equal(r.action.detail.boarded.length, 1);
});

test('delivery-train P9 next: the same session step twice in a row ends blocked, and a different one goes on', () => {
  const p = project();
  addChange(p, 'alpha');
  const first = nextIn(p);
  assert.equal(first.action.step, 'depart');
  assert.match(first.action.progressKey, /^depart@/);
  const stuck = nextIn(p, { after: first.action.progressKey });
  assert.deepEqual(endOf(stuck), [2, 'end', 'blocked', 'train-blocked']);
  assert.equal(nextIn(p, { after: 'push-train@4' }).action.step, 'depart');
});

// ---------------------------------------------------------------- an openspec/-only pull request boards no train in a conducted run (helper-conductor D-25, field fact 13)

// Invariant: in a clone whose run file records a task, a pull request whose every file is under openspec/ takes the path of a project with no train; a pull request with a file outside it,
// and every pull request outside a conducted run, boards as ADR 0022 decision 2 says. Layer: deliver-check.mjs#collectState. Suite: delivery-train.
const conduct = (p, over = {}) => {
  const dir = join(p.t.main, '.git', 'devkit');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, over.file ?? 'roadmap-run.json'), over.text ?? JSON.stringify({ version: 1, task: { id: 'devkit-roadmap-tick-x-00000000', cron: '*/5 * * * *', at: '2026-11-28T16:00:00.000Z' } }));
};

for (const [model, step] of [['trunk-auto', 'enable-auto-merge'], ['trunk', 'archive-pr-ready']]) {
  test(`train AC-22 openspec-only: an archive pull request of openspec/ files only gives ${step} under ${model} and never boarded, and boardedSet leaves it out`, () => {
    const p = project({ model });
    addArchive(p, 'gamma');
    const before = deliver.nextStep(deliver.collectState(p.archives.gamma.wt, 'gamma', { env: p.env }));
    assert.equal(before.step, 'boarded', 'outside a conducted run it boards, as before');
    conduct(p);
    const state = deliver.collectState(p.archives.gamma.wt, 'gamma', { env: p.env });
    assert.equal(state.openspecOnly, true);
    assert.equal(state.train, undefined, 'the train facts are left out');
    const next = deliver.nextStep(state);
    assert.equal(next.step, step);
    if (model === 'trunk-auto') assert.equal(next.openspecOnly, true, 'the merge step says it is openspec-only');
    const set = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch });
    assert.deepEqual(set.boarded.map((b) => b.id), []);
  });
}

test('train AC-22 openspec-only: a change pull request with a file outside openspec/ still boards in a conducted run', () => {
  const p = project();
  addChange(p, 'feat');
  conduct(p);
  const state = p.state('feat');
  assert.equal(state.openspecOnly, undefined);
  assert.equal(p.next('feat').step, 'boarded');
  assert.deepEqual(train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch }).boarded.map((b) => b.id), ['feat']);
});

test('train AC-22 openspec-only: a change pull request of openspec/ files only is not boarded either, and merges on the path of a project with no train', () => {
  const p = project();
  addChange(p, 'docs');
  const wt = p.changes.docs.wt;
  git(wt, 'rm', '-q', '-f', 'src/docs.txt');
  git(wt, 'commit', '-q', '-m', 'only openspec');
  git(wt, 'push', '-q', 'origin', 'docs');
  conduct(p);
  const state = p.state('docs');
  assert.equal(state.openspecOnly, true);
  assert.equal(state.train, undefined);
});

test('train AC-22 openspec-only: with no run file, a run file with no task, one that does not parse or no run at all, the archive boards as before; a named run with a task makes the run conducted', () => {
  const p = project();
  addArchive(p, 'gamma');
  const step = () => deliver.nextStep(deliver.collectState(p.archives.gamma.wt, 'gamma', { env: p.env })).step;
  assert.equal(step(), 'boarded', 'no run file');
  conduct(p, { text: '{"version":1,"task":null}' });
  assert.equal(step(), 'boarded', 'no task');
  conduct(p, { text: 'not json' });
  assert.equal(step(), 'boarded', 'a file that does not parse');
  conduct(p, { file: 'roadmap-run-alpha.json' });
  assert.equal(step(), 'enable-auto-merge', 'alpha records the task, the default one none');
});
