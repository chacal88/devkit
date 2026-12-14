// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs
// delivery-train.test.mjs, part 4 of 4 (fast-suite D-6): its sections "P9 next: the rows N0 to N15", lines 1817 to 2188 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in delivery-train-fixtures.mjs.
// The header of the file before the split: delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 1 of 2 (suite-speed D-11; the other part is delivery-train-after.test.mjs).
// Tests of the setting, the join (`release-merge.mjs --merge`), the roadmap tick, the train record, the train facts, boarding, the bisection, the departure scenarios and the rows of `next`. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `, but the ones of the conducted run's openspec/-only pull request (helper-conductor D-25), which start `train AC-22 openspec-only `. What the parts share is in delivery-train-fixtures.mjs.
// The file also holds the section `boarded-change-own-pr-path` (T1 to T4): a boarded change names who departs its train.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import * as nodeModule from 'node:module';
import { put, commitAll } from './test-fixtures.mjs';
import * as mergeSetupModule from './merge-setup.mjs';
import * as deliver from './deliver-check.mjs';
import { render } from './change-loop.mjs';
import {
  GIT_ENV, git, SUITE, block, H, CHECK, GREEN, PENDING, recordText, project, addChange, boardedOf, perform, nextIn, roadmapOfIds, gitOf, addArchive,
  noScratch, liveTrain, trainLoopFile, endOf, holdLock, train, depEnv, prove, headOf, showOn, departIn,
} from './delivery-train-fixtures.mjs';
import { spawnGit } from './guard.mjs';
import { fakeGitActive } from '../../../scripts/git-fake.mjs';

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

test('delivery-train P9 N2: a train branch with its record that is not on origin is pushed with a command that names no folder', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.kind, r.action.step], [0, 'session', 'push-train']);
  assert.deepEqual(r.action.detail.command, ['git', 'push', 'origin', 'train/4']);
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

// Invariant: a red record too long for GitHub still opens its pull request, with a body of at most 65,000 characters taken from the record,
// while the record on the branch and the worktree's status do not change; the body file goes when `clean-train` removes the worktree.
// Layer: train-loop.mjs's `next` (`open-train-pr`, `clean-train`) on the simulated GitHub. Suite: the delivery-train files.
test('delivery-train P9 N3 train-record-body-bound AC-1 AC-4: a record of three leavers past 65,536 characters opens the pull request with a cut body from the train\'s git directory, and the body goes with the worktree', () => {
  const p = project();
  for (const id of ['alpha', 'beta', 'gamma', 'delta']) addChange(p, id);
  const wt = localTrain(p, 4);
  const error = Array.from({ length: 20 }, (_, i) => `    at line ${i} of the failing assertion, with some text to fill the line`).join('\n');
  const detailsOf = (id) => ({
    bounded: {
      total: 50,
      tests: Array.from({ length: 50 }, (_, i) => ({ file: `t${i}.test.mjs`, name: `test ${i} of ${id}`, error })),
      taps: [],
      unread: Array.from({ length: 1500 }, (_, i) => ({ name: `report-${i}.tap`, why: 'unreadable' })),
      testsLeftOut: 0,
      tapsLeftOut: Array.from({ length: 1500 }, (_, i) => `file-${i}.test.mjs`),
    },
    taps: [], label: `change-${id}`, head: headOf(p, id),
  });
  const leaver = (id) => ({ kind: 'change', id, number: p.changes[id].number, head: headOf(p, id), why: 'red', detail: `Failure of \`${id}\`, below`, failure: Array.from({ length: 80 }, (_, i) => `not ok ${i} - ${id} ${'x'.repeat(100)}`).join('\n'), details: detailsOf(id) });
  const text = train.writeTrainRecord({
    n: 4, base: 'main', baseSha: p.t.originSha(), suite: SUITE, ranAt: p.t.originSha(), result: 'failed',
    boarded: [{ ...boardedOf(p, 'alpha'), order: 1, at: '2026-11-23T10:00:00Z' }], left: ['beta', 'gamma', 'delta'].map(leaver),
  });
  assert.equal(deliver.parseTrainRecord(text).error, undefined);
  assert.ok(text.length > 65536, `the record is ${text.length} characters`);
  put(wt, { 'openspec/trains/4.md': text });
  commitAll(wt, 'chore(train): record train 4, red');
  git(wt, 'push', '-q', 'origin', 'train/4');
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.step], [0, 'open-train-pr']);
  const bodyFile = join(git(wt, 'rev-parse', '--absolute-git-dir'), 'devkit-train-body.md');
  assert.deepEqual(r.action.detail.command, ['gh', 'pr', 'create', '--base', 'main', '--head', 'train/4', '--title', 'train 4: alpha', '--body-file', bodyFile]);
  const body = readFileSync(bodyFile, 'utf8');
  assert.equal(body, train.bodyOf(text, 4));
  assert.ok(body.length <= 65000, `the body is ${body.length} characters`);
  assert.match(body, /The whole record is `openspec\/trains\/4\.md` on the branch `train\/4`\.\n$/);
  assert.equal(git(wt, 'status', '--porcelain'), '');
  assert.equal(perform(p, r.action).status, 0);
  const opened = p.sim.prs().find((pr) => pr.head === 'train/4');
  assert.equal(opened.body, body);
  assert.equal(showOn(p, 'train/4', 'openspec/trains/4.md'), text.trimEnd(), 'the record on the branch is whole (the git helper trims the final newline)');
  p.sim.merge(opened.number);
  p.sim.merge(p.changes.alpha.number);
  const clean = nextIn(p);
  assert.deepEqual([clean.code, clean.action.step], [0, 'clean-train']);
  assert.deepEqual(clean.action.detail.command, ['git', 'worktree', 'remove', wt]);
  assert.equal(perform(p, clean.action).status, 0);
  assert.equal(existsSync(wt), false);
  if (!fakeGitActive()) assert.equal(existsSync(bodyFile), false, 'the body file went with the worktree');
});

test('delivery-train P9 N3 train-record-body-bound AC-1: the fake gh hands a record past 65,536 characters over whole, as the pipe takes it and with no exit cutting the write short', () => {
  // The train's run on a Mac cut the fake's answer at the 64 KiB of a pipe: a write followed at once by process.exit does not drain there.
  // A Linux pipe drains, so the red on this machine is the source: an answer is never written and then exited on in one line.
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  const record = `${'x'.repeat(100000)}\n`;
  put(wt, { 'openspec/trains/4.md': record });
  commitAll(wt, 'chore(train): a record of 100000 characters');
  git(wt, 'push', '-q', 'origin', 'train/4');
  const gh = join(p.sim.dir, 'bin', 'gh');
  const r = spawnSync(gh, ['api', 'repos/{owner}/{repo}/contents/openspec/trains/4.md?ref=train/4'], { env: { ...process.env, ...p.sim.env }, encoding: 'utf8', maxBuffer: 1 << 24 });
  assert.equal(r.status, 0);
  assert.equal(Buffer.from(JSON.parse(r.stdout).content, 'base64').toString('utf8').trimEnd(), record.trimEnd());
  assert.doesNotMatch(readFileSync(gh, 'utf8'), /process\.stdout\.write\([^\n]*process\.exit\(/, 'a write followed by process.exit in one line is cut short on a pipe');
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

// Invariant: auto-merge is enabled, pinned to the train head, while GitHub cannot merge the train yet (helper-conductor D-38: a CLEAN
// pull request is merged directly). Layer: train-loop.mjs's `next` on the simulated GitHub. Suite: the delivery-train files.
test('delivery-train P9 N8: trunk-auto with auto-merge off enables it with --merge, pinned to the train head', () => {
  const p = project();
  addChange(p, 'alpha');
  const { number, head } = liveTrain(p);
  p.sim.setPr(number, { mergeStateStatus: 'BLOCKED' });
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.kind, r.action.step], [0, 'session', 'enable-auto-merge']);
  assert.deepEqual(r.action.detail.command, ['gh', 'pr', 'merge', String(number), '--auto', '--merge', '--match-head-commit', head]);
  assert.equal(perform(p, r.action).status, 0);
  assert.equal(p.sim.pr(number).autoMerge, 'merge');
  assert.ok(p.sim.calls().some((c) => c.join(' ') === `pr merge ${number} --auto --merge --match-head-commit ${head}`));
});

// helper-conductor D-38 (a)1: a train pull request GitHub reports CLEAN is merged directly, within five bounds (one row each below).
const directBody = (n, number, head) => `devkit train ${n}: direct merge. GitHub reported pull request #${number} CLEAN at ${head} (every required check passed, no conflict), where auto-merge is refused or not needed.`;
const cleanTrain = () => {
  const p = project();
  addChange(p, 'alpha');
  const t = liveTrain(p);
  p.sim.setChecks(t.number, GREEN);
  return { p, ...t };
};

test('helper-conductor D-38 trunk-auto: a clean train pull request with green checks, a current record and no auto-merge gives merge-train, not enable-auto-merge, and no record-direct-merge or push-train step comes before it', () => {
  const { p, number } = cleanTrain();
  const r = nextIn(p);
  assert.deepEqual([r.code, r.action.kind, r.action.step], [0, 'session', 'merge-train']);
  assert.equal(r.action.detail.number, number);
  assert.equal(r.action.progressKey, `merge-train@${number}`);
  assert.ok(!['record-direct-merge', 'push-train', 'enable-auto-merge'].includes(r.action.step));
});

test('helper-conductor D-38 bound 3: a clean train pull request gives merge-train, its command exactly gh pr merge <number> --merge --match-head-commit <head> --body <text>, with no --auto, no --admin and no --force', () => {
  const { p, number, head, n } = cleanTrain();
  const r = nextIn(p);
  assert.equal(r.action.step, 'merge-train');
  assert.deepEqual(r.action.detail.command, ['gh', 'pr', 'merge', String(number), '--merge', '--match-head-commit', head, '--body',
    `devkit train ${n}: direct merge. GitHub reported pull request #${number} CLEAN at ${head} (every required check passed, no conflict), where auto-merge is refused or not needed.`]);
  assert.ok(!r.action.detail.command.some((a) => a === '--admin' || a === '--auto' || a.startsWith('--force')));
  assert.doesNotMatch(r.action.detail.command.at(-1), /[`$"'\n]/, 'the body can be run as given in Bash');
});

test("helper-conductor D-38 bound 4: merge-train adds no commit to the train branch: the train branch's head before the merge equals the --match-head-commit value and the pull request's headRefOid, and the checkout's HEAD and origin's train/<n> are unchanged by next", () => {
  const { p, number, head, n } = cleanTrain();
  const headBefore = gitOf(p, 'rev-parse', 'HEAD');
  const originTrain = () => git(p.t.originDir, 'rev-parse', `refs/heads/train/${n}`);
  const logBefore = gitOf(p, 'log', '--all', '--format=%H');
  const r = nextIn(p);
  assert.equal(r.action.step, 'merge-train');
  const listed = JSON.parse(spawnSync('gh', ['pr', 'list', '--state', 'all', '--json', 'number,headRefOid'], { cwd: p.t.main, env: depEnv(p), encoding: 'utf8' }).stdout);
  assert.equal(listed.find((x) => x.number === number).headRefOid, head);
  assert.equal(r.action.detail.command[6], head);
  assert.equal(originTrain(), head);
  assert.equal(gitOf(p, 'rev-parse', 'HEAD'), headBefore);
  assert.equal(gitOf(p, 'log', '--all', '--format=%H'), logBefore, 'next wrote no commit');
});

test('helper-conductor D-38 bound 2: a train pull request GitHub reports BLOCKED, BEHIND, UNSTABLE, DIRTY, UNKNOWN or HAS_HOOKS, or with a check pending, keeps the old path: update-train for BEHIND, enable-auto-merge with --auto pinned to its head for every other: auto-merge already on ends train-auto-merge-on, CLEAN included', () => {
  const { p, number, head } = cleanTrain();
  for (const status of ['BLOCKED', 'UNSTABLE', 'DIRTY', 'UNKNOWN', 'HAS_HOOKS']) {
    p.sim.setPr(number, { mergeStateStatus: status });
    const r = nextIn(p);
    assert.equal(r.action.step, 'enable-auto-merge', status);
    assert.deepEqual(r.action.detail.command, ['gh', 'pr', 'merge', String(number), '--auto', '--merge', '--match-head-commit', head], status);
  }
  p.sim.setPr(number, { mergeStateStatus: 'BLOCKED' });
  p.sim.setChecks(number, PENDING);
  assert.equal(nextIn(p).action.step, 'enable-auto-merge', 'a check pending (GitHub reports BLOCKED)');
  p.sim.setChecks(number, GREEN);
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  assert.equal(nextIn(p).action.step, 'update-train');
  p.sim.setAutoMerge(number, 'merge');
  for (const status of ['BLOCKED', 'UNSTABLE', 'DIRTY', 'UNKNOWN', 'HAS_HOOKS', 'CLEAN']) {
    p.sim.setPr(number, { mergeStateStatus: status });
    assert.deepEqual(endOf(nextIn(p)), [1, 'end', 'waiting-on-github', 'train-auto-merge-on'], `auto-merge on, ${status}`);
  }
});

test("helper-conductor D-38 bound 1: a change's own pull request GitHub reports CLEAN gets deliver-check's enable-auto-merge with --auto on the path of a project with no train (a conducted run's openspec-only change) and boards with a file outside openspec/, and train-loop's next names its number in no merge-train", () => {
  const p = project({ train: null });
  const { number } = addChange(p, 'feat');
  p.sim.setPr(number, { mergeStateStatus: 'CLEAN' });
  const own = p.next('feat');
  assert.equal(own.step, 'enable-auto-merge');
  assert.equal(own.number, number);
  assert.ok(own.method, 'the step carries the method the skill passes with --auto');

  const g = project();
  addArchive(g, 'gamma');
  conduct(g);
  g.sim.setPr(g.archives.gamma.number, { mergeStateStatus: 'CLEAN' });
  assert.equal(deliver.nextStep(deliver.collectState(g.archives.gamma.wt, 'gamma', { env: g.env })).step, 'enable-auto-merge', "a conducted run's openspec-only pull request");

  const q = project();
  addChange(q, 'feat');
  conduct(q);
  q.sim.setPr(q.changes.feat.number, { mergeStateStatus: 'CLEAN' });
  assert.equal(q.next('feat').step, 'boarded');
  const r = nextIn(q);
  assert.notEqual(r.action.step, 'merge-train');
  assert.notEqual(r.action.progressKey, `merge-train@${q.changes.feat.number}`);
});

test('helper-conductor D-38 trunk-auto: enable-auto-merge refused for clean status, then next --after it gives merge-train, not train-blocked', () => {
  const { p, number } = cleanTrain();
  p.sim.setPr(number, { mergeStateStatus: 'BLOCKED' });
  const first = nextIn(p);
  assert.equal(first.action.step, 'enable-auto-merge');
  // GitHub refuses --auto here: the last check finished between the read and the command, so the pull request is CLEAN now.
  p.sim.setPr(number, { mergeStateStatus: 'CLEAN' });
  const second = nextIn(p, { after: first.action.progressKey });
  assert.deepEqual([second.code, second.action.kind, second.action.step], [0, 'session', 'merge-train']);
  assert.notEqual(second.action.progressKey, first.action.progressKey);
});

test('helper-conductor D-38 trunk-auto: a clean pull request with a failing check, a stale record or no merge setup still ends blocked and is not merged', () => {
  const failing = cleanTrain();
  failing.p.sim.setChecks(failing.number, [CHECK('check', 'fail'), CHECK('devkit-reviews', 'pass')]);
  assert.deepEqual(endOf(nextIn(failing.p)), [2, 'end', 'blocked', 'train-blocked']);

  const stale = cleanTrain();
  commitOnTrain(stale.p, 4, { 'src/after-the-run.txt': 'product\n' });
  assert.equal(nextIn(stale.p).action.end.why, 'train-blocked');

  const noSetup = cleanTrain();
  const noMerge = (q) => (args, opts) => {
    const r = q.sim.gh(q.t.main)(args, opts);
    if (args[0] === 'api' && args[1] === 'repos/{owner}/{repo}' && r.status === 0) return { ...r, stdout: JSON.stringify({ ...JSON.parse(r.stdout), allow_merge_commit: false }) };
    return r;
  };
  assert.equal(nextIn(noSetup.p, { gh: noMerge(noSetup.p) }).action.end.why, 'train-blocked');
  for (const c of [failing, stale, noSetup]) assert.ok(!c.p.sim.calls().some((call) => call[0] === 'pr' && call[1] === 'merge'), 'nothing was merged');
});

test('helper-conductor D-38 bound 3: the merge-train command merges the pull request with the body on the merge commit, and GitHub refuses it when the head moved after the read', () => {
  const moved = cleanTrain();
  const r = nextIn(moved.p);
  commitOnTrain(moved.p, 4, { 'openspec/trains/note.md': 'note\n' });
  const refused = perform(moved.p, r.action);
  assert.notEqual(refused.status, 0, 'a moved head is refused');
  assert.match(refused.stderr, /head commit did not match/);
  assert.equal(moved.p.sim.pr(moved.number).state, 'OPEN');

  const same = cleanTrain();
  const ok = nextIn(same.p);
  assert.equal(perform(same.p, ok.action).status, 0);
  assert.equal(same.p.sim.pr(same.number).state, 'MERGED');
  assert.equal(git(same.p.t.originDir, 'log', '-1', '--format=%B', 'refs/heads/main').trim(), `Merge pull request #${same.number}\n\n${directBody(same.n, same.number, same.head)}`);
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
  assert.deepEqual(first.action.detail.command, ['git', 'worktree', 'remove', wt]);
  assert.equal(perform(p, first.action).status, 0);
  assert.equal(existsSync(wt), false);
  const second = nextIn(p);
  assert.equal(second.action.step, 'clean-train');
  assert.deepEqual(second.action.detail.command, ['git', 'branch', '-d', 'train/4']);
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
  assert.deepEqual([branch.action.step, branch.action.detail.command], ['clean-train', ['git', 'branch', '-d', 'train/4']]);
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
  assert.deepEqual(second.action.detail.command, ['git', 'branch', '-d', 'train/4']);
  assert.notEqual(second.action.progressKey, first.action.progressKey);
  const deleted = perform(p, second.action);
  assert.equal(deleted.status, 0, deleted.stderr);
  const done = nextIn(p, { after: second.action.progressKey });
  assert.notEqual(done.action.step, 'clean-train', 'nothing is left to clean');
  assert.notEqual(done.action.end?.why, 'train-blocked', 'and the call is not refused as a repeat');
});

// train-loop-worktree-guard T1. Invariant: the printed commands name no folder, so they do their work from any worktree of the project
// (AC-1, AC-2, AC-3). Layer: the train loop's `next` and git. Suite: this file.
test('train-loop-worktree-guard T1: run from a change\'s worktree, the push and both clean-train steps do their work', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  const second = p.changes.alpha.wt;
  const opts = { env: depEnv(p), tmp: p.scratch, lang: 'en' };
  const runIn = (cwd, action) => {
    const [, ...args] = action.detail.command;
    return spawnGit(args, { cwd, env: depEnv(p), encoding: 'utf8' });
  };
  assert.notEqual(second, p.t.main);
  assert.equal(git(second, 'rev-parse', '--abbrev-ref', 'HEAD'), 'alpha');
  const push = train.next(second, opts);
  assert.deepEqual([push.code, push.action.kind, push.action.step], [0, 'session', 'push-train'], JSON.stringify(push.action));
  assert.deepEqual(push.action.detail.command, ['git', 'push', 'origin', 'train/4']);
  const pushed = runIn(second, push.action);
  assert.equal(pushed.status, 0, pushed.stderr);
  assert.equal(git(p.t.main, 'ls-remote', 'origin', 'refs/heads/train/4').split('\t')[0], git(p.t.main, 'rev-parse', 'train/4'));
  const number = p.sim.create({ base: 'main', head: 'train/4', body: '' });
  p.sim.merge(number);
  p.sim.merge(p.changes.alpha.number);
  const first = train.next(second, opts);
  assert.deepEqual([first.code, first.action.kind, first.action.step], [0, 'session', 'clean-train'], JSON.stringify(first.action));
  assert.deepEqual(first.action.detail.command, ['git', 'worktree', 'remove', wt]);
  const removed = runIn(second, first.action);
  assert.equal(removed.status, 0, removed.stderr);
  assert.equal(existsSync(wt), false, 'the train\'s worktree is gone');
  assert.equal(existsSync(second), true, 'the session\'s own worktree stays');
  const next = train.next(second, { ...opts, after: first.action.progressKey });
  assert.deepEqual([next.code, next.action.kind, next.action.step], [0, 'session', 'clean-train'], JSON.stringify(next.action));
  assert.deepEqual(next.action.detail.command, ['git', 'branch', '-d', 'train/4']);
  const deleted = runIn(second, next.action);
  assert.equal(deleted.status, 0, deleted.stderr);
  assert.notEqual(spawnGit(['rev-parse', '--verify', '-q', 'refs/heads/train/4'], { cwd: p.t.main, env: GIT_ENV }).status, 0, 'the train branch is gone');
  assert.equal(spawnGit(['rev-parse', '--verify', '-q', 'refs/heads/alpha'], { cwd: p.t.main, env: GIT_ENV }).status, 0, 'the change\'s branch stays');
});

// train-loop-worktree-guard T2. Invariant: a train with no worktree is pushed with the same command (AC-1, AC-3).
// Layer: the train loop's `next` and git. Suite: this file.
test('train-loop-worktree-guard T2: a train with no worktree is pushed with the same command, from a change\'s worktree', () => {
  const p = project();
  addChange(p, 'alpha');
  const wt = localTrain(p, 4);
  git(p.t.main, 'worktree', 'remove', wt);
  const second = p.changes.alpha.wt;
  const push = train.next(second, { env: depEnv(p), tmp: p.scratch, lang: 'en' });
  assert.deepEqual([push.code, push.action.kind, push.action.step], [0, 'session', 'push-train'], JSON.stringify(push.action));
  assert.deepEqual(push.action.detail.command, ['git', 'push', 'origin', 'train/4']);
  const [, ...args] = push.action.detail.command;
  const pushed = spawnGit(args, { cwd: second, env: depEnv(p), encoding: 'utf8' });
  assert.equal(pushed.status, 0, pushed.stderr);
  assert.notEqual(git(p.t.main, 'ls-remote', 'origin', 'refs/heads/train/4'), '', 'origin holds the train branch');
});

// train-loop-worktree-guard T3. Invariant: the skill the session follows says the train's session steps run from its own folder (AC-4).
// Layer: the skill text. Suite: this file.
test('train-loop-worktree-guard T3: the skill\'s train steps run from the session\'s own folder', () => {
  const skill = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'devkit', 'SKILL.md'), 'utf8');
  const section = skill.slice(skill.indexOf('## Train'), skill.indexOf('## Setup'));
  assert.ok(section.length > 0, 'the skill has a Train section before Setup');
  assert.ok(section.includes('from the session\'s own folder'), 'the steps run from the session\'s own folder');
  assert.ok(section.includes('never `cd` to another folder for it'), 'and never cd to another folder');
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

// Invariant: a change pull request that stops at edit-pr-body is named in skipped with the items its body misses; a draft keeps
// its one draft entry whatever its body; any other step adds none. Layer: train-loop.mjs#boardedSet on the fake git and the
// simulated GitHub. Suite: delivery-train-next.test.mjs.
test('boarded-pr-body-ac-ids T1: boardedSet lists a body missing items as skipped, a draft once with its draft reason, and a failing check not at all', () => {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const beta = addChange(p, 'beta');
  p.sim.setPr(beta.number, { body: 'beta\nopenspec/changes/beta/evidence.md\n' });
  const gamma = addChange(p, 'gamma');
  p.sim.setChecks(gamma.number, [CHECK('check', 'fail'), CHECK('devkit-reviews', 'pass')]);
  const delta = addChange(p, 'delta');
  p.sim.setPr(delta.number, { body: '' });
  const epsilon = addChange(p, 'epsilon');
  p.sim.setPr(epsilon.number, { isDraft: true, body: 'epsilon\nopenspec/changes/epsilon/evidence.md\n' });
  assert.deepEqual([p.next('beta').step, p.next('beta').missing], ['edit-pr-body', ['AC-1']]);
  assert.deepEqual([p.next('delta').step, p.next('delta').missing], ['edit-pr-body', ['delta', 'AC-1', 'openspec/changes/delta/evidence.md']]);
  assert.equal(p.next('epsilon').step, 'edit-pr-body');
  const set = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' });
  assert.deepEqual(set.boarded.map((b) => b.id), ['alpha']);
  assert.deepEqual(set.skipped, [
    { number: beta.number, branch: 'beta', why: 'its next step is edit-pr-body: its body is missing AC-1' },
    { number: delta.number, branch: 'delta', why: 'its next step is edit-pr-body: its body is missing delta, AC-1, openspec/changes/delta/evidence.md' },
    { number: epsilon.number, branch: 'epsilon', why: 'its pull request is a draft' },
  ]);
  noScratch(p);
});

// Invariant: the entry of a body gap reaches next's train-nothing end and depart step, and the departure's own output.
// Layer: train-loop.mjs#boardedSet through next and depart. Suite: delivery-train-next.test.mjs.
test('boarded-pr-body-ac-ids T2: next and the departure show the body gap in skipped, with nothing boarded and beside a boarded change', () => {
  const entryOf = (beta) => ({ number: beta.number, branch: 'beta', why: 'its next step is edit-pr-body: its body is missing AC-1' });
  const gap = 'beta\nopenspec/changes/beta/evidence.md\n';
  const alone = project({ train: 'true' });
  const lone = addChange(alone, 'beta');
  alone.sim.setPr(lone.number, { body: gap });
  const r = nextIn(alone);
  assert.deepEqual(endOf(r), [1, 'end', 'waiting-for-owner', 'train-nothing']);
  assert.deepEqual(r.action.detail.skipped, [entryOf(lone)]);
  const d = departIn(alone);
  assert.deepEqual([d.code, d.out.result], [1, 'nothing']);
  assert.deepEqual(d.out.skipped, [entryOf(lone)]);
  assert.equal(d.out.record, undefined);
  assert.equal(gitOf(alone, 'for-each-ref', 'refs/heads/train'), '');
  noScratch(alone);

  const both = project({ train: 'true' });
  addChange(both, 'alpha');
  const beta = addChange(both, 'beta');
  both.sim.setPr(beta.number, { body: gap });
  const n = nextIn(both);
  assert.deepEqual([n.action.kind, n.action.step], ['session', 'depart']);
  assert.deepEqual(n.action.detail.skipped, [entryOf(beta)]);
  const go = departIn(both);
  assert.equal(go.code, 0);
  assert.deepEqual(go.out.skipped, [entryOf(beta)]);
  assert.deepEqual(go.out.boarded.map((b) => b.id), ['alpha']);
});

// The hook that gives train-loop.mjs?no-missing a deliver-check.mjs whose edit-pr-body step carries no `missing` (once per process).
// It needs module.registerHooks, which exists from Node 22.15; a namespace import keeps an older Node from failing at link time with no message.
let looseHooked = false;
async function looseTrain() {
  if (!looseHooked) {
    looseHooked = true;
    const real = new URL('./deliver-check.mjs', import.meta.url).href;
    const wrapper = `import * as real from ${JSON.stringify(real)};\nexport * from ${JSON.stringify(real)};\n`
      + 'export function nextStep(state) { const n = real.nextStep(state); if (n.step !== \'edit-pr-body\') return n; const { missing, ...rest } = n; return rest; }\n';
    const url = `data:text/javascript,${encodeURIComponent(wrapper)}`;
    nodeModule.registerHooks({
      resolve(specifier, context, nextResolve) {
        if (specifier === './deliver-check.mjs' && String(context.parentURL).endsWith('/train-loop.mjs?no-missing')) return { shortCircuit: true, url };
        return nextResolve(specifier, context);
      },
    });
  }
  return import(new URL('./train-loop.mjs?no-missing', import.meta.url).href);
}

// Invariant: a pull request whose next step is edit-pr-body with no `missing` field is skipped with the reason `its next step is
// edit-pr-body: its body is missing ` (empty list), not as an unreadable state. No fixture yields such a step: bodyItem leaves `missing`
// out only with no pull request, and nextStep gives open-pr there first; so train-loop.mjs is loaded a second time, through a registerHooks
// resolve hook, with a deliver-check.mjs wrapper that drops `missing`. Layer: train-loop.mjs#boardedSet on the fake git and the simulated
// GitHub. Suite: delivery-train-next.test.mjs.
test('boarded-pr-body-ids-nits T1: boardedSet skips an edit-pr-body step with no missing field by its reason, not as an unreadable state', async () => {
  assert.equal(typeof nodeModule.registerHooks, 'function', 'boarded-pr-body-ids-nits T1 needs module.registerHooks, which exists from Node 22.15 (the Node floor of this test); update Node, do not skip it');
  const p = project({ train: 'true' });
  const beta = addChange(p, 'beta');
  p.sim.setPr(beta.number, { body: 'beta\nopenspec/changes/beta/evidence.md\n' });
  const loose = await looseTrain();
  assert.deepEqual([p.next('beta').step, p.next('beta').missing], ['edit-pr-body', ['AC-1']]);
  assert.notEqual(loose.boardedSet, train.boardedSet);
  const set = loose.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' });
  assert.deepEqual(set.boarded, []);
  assert.deepEqual(set.skipped, [{ number: beta.number, branch: 'beta', why: 'its next step is edit-pr-body: its body is missing ' }]);
  noScratch(p);
});

// Invariant: the delivery check never judges an archive pull request's body: its item 8 is met with no missing item, its next step is
// boarded, and boardedSet boards it with no skipped entry, while a change pull request's body gap is skipped. collectState takes its
// post-merge branch for an archived folder (item 8 `checked`, the body never read) and nextStep hands the state to archiveNext, which
// has no edit-pr-body step (ADR 0022 decision 2). Layer: deliver-check.mjs#collectState, nextStep, and train-loop.mjs#boardedSet on the
// fake git and the simulated GitHub. Suite: delivery-train-next.test.mjs.
test('boarded-pr-body-ids-nits T2: an archive pull request with an incomplete body is boarded and not skipped, beside a change one that is skipped', () => {
  const p = project();
  const beta = addChange(p, 'beta');
  p.sim.setPr(beta.number, { body: 'beta\nopenspec/changes/beta/evidence.md\n' });
  const gamma = addArchive(p, 'gamma');
  p.sim.setPr(gamma.number, { body: '' });
  const state = deliver.collectState(gamma.wt, 'gamma', { env: p.env });
  assert.deepEqual([state.items[7].status, state.items[7].details.missing], ['met', []]);
  assert.equal(deliver.nextStep(state).step, 'boarded');
  assert.deepEqual([p.next('beta').step, p.next('beta').missing], ['edit-pr-body', ['AC-1']]);
  const set = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' });
  assert.deepEqual(set.boarded.map((b) => `${b.kind}:${b.id}`), ['archive:gamma']);
  assert.deepEqual(set.skipped, [{ number: beta.number, branch: 'beta', why: 'its next step is edit-pr-body: its body is missing AC-1' }]);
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

// Invariant: in a clone whose run file records item sessions, a pull request whose every file is under openspec/ takes the path of a project with no train; a pull request with a file outside it,
// and every pull request outside a conducted run, boards as ADR 0022 decision 2 says. Layer: deliver-check.mjs#collectState. Suite: delivery-train.
const ITEMS = { alpha: { session: 'local_alpha', marker: '0123456789abcdef', at: '2026-11-28T16:00:00.000Z', refused: null, lost: null } };
const conduct = (p, over = {}) => {
  const dir = join(p.t.main, '.git', 'devkit');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, over.file ?? 'roadmap-run.json'), over.text ?? JSON.stringify({ version: 1, items: ITEMS }));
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

// Invariant: in a conducted run a draft change pull request that boards no train (every file under openspec/) gets the same step as a non-draft
// one, never draft-pr (train-draft-boarding D-2, AC-3). Layer: deliver-check.mjs#collectState and nextStep. Suite: delivery-train.
test('train AC-22 openspec-only: a draft change pull request of openspec/ files only gets the same step as a non-draft one, never draft-pr', () => {
  const p = project();
  const { wt, number } = addChange(p, 'docs');
  git(wt, 'rm', '-q', '-f', 'src/docs.txt');
  git(wt, 'commit', '-q', '-m', 'only openspec');
  // Proven again at the head without the file: a stale proof would give `verify` for both, whatever the draft says.
  prove(wt, 'docs');
  git(wt, 'push', '-q', 'origin', 'docs');
  conduct(p);
  const read = (isDraft) => {
    p.sim.setPr(number, { isDraft });
    const state = p.state('docs');
    assert.deepEqual([state.openspecOnly, state.train, state.pr.isDraft], [true, undefined, isDraft]);
    return deliver.nextStep(state);
  };
  const ready = read(false);
  assert.equal(ready.step, 'enable-auto-merge');
  assert.deepEqual(read(true), ready);
});

test('train AC-22 openspec-only: with no run file, a run file with no item, one that does not parse or no run at all, the archive boards as before; a named run with items makes the run conducted', () => {
  const p = project();
  addArchive(p, 'gamma');
  const step = () => deliver.nextStep(deliver.collectState(p.archives.gamma.wt, 'gamma', { env: p.env })).step;
  assert.equal(step(), 'boarded', 'no run file');
  conduct(p, { text: '{"version":1,"items":{}}' });
  assert.equal(step(), 'boarded', 'no item');
  conduct(p, { text: 'not json' });
  assert.equal(step(), 'boarded', 'a file that does not parse');
  conduct(p, { file: 'roadmap-run-alpha.json' });
  assert.equal(step(), 'enable-auto-merge', 'alpha records the items, the default one none');
});

// Invariant: the delivery-train requirement "Auto-merge is never enabled on a boarded pull request" states the conducted run's openspec/-only
// exception and keeps its scenarios (auto-merge-requirement-openspec-only AC-1, AC-3). Layer: the delivery-train capability's spec text (the
// change's delta while the change is active, the canonical spec after archive). Suite: delivery-train-next.test.mjs, one process of
// `node scripts/test-suite.mjs` (ADR 0026).
test('delivery-train auto-merge-requirement-openspec-only T1: the never-enable-auto-merge requirement states the conducted run\'s openspec/-only exception and keeps its scenarios', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
  const delta = join(root, 'openspec', 'changes', 'auto-merge-requirement-openspec-only', 'specs', 'delivery-train', 'spec.md');
  const file = existsSync(delta) ? delta : join(root, 'openspec', 'specs', 'delivery-train', 'spec.md');
  const text = readFileSync(file, 'utf8');
  const heading = '### Requirement: Auto-merge is never enabled on a boarded pull request';
  const start = text.indexOf(heading);
  assert.notEqual(start, -1, `${file} has no requirement "Auto-merge is never enabled on a boarded pull request"`);
  const next = text.indexOf('\n### Requirement:', start + heading.length);
  const requirement = (next === -1 ? text.slice(start) : text.slice(start, next)).replace(/\s+/g, ' ');
  const EXCEPTION = 'In a conducted run, a ready pull request whose every changed file is under `openspec/` boards no train and is exempt: it '
    + 'merges on its required checks as in a project with no train (`roadmap-conductor`, "A pull request of openspec files only boards no '
    + 'train"). Outside a conducted run the rule holds.';
  assert.ok(requirement.includes(EXCEPTION), `${file}: the requirement does not state the conducted run's openspec/-only exception`);
  for (const name of [
    'Auto-merge left on from before',
    'Auto-merge on in a trunk project',
    'Auto-merge on an archive pull request',
    'An archive of openspec files only in a conducted run',
  ]) {
    assert.ok(requirement.includes(`#### Scenario: ${name}`), `${file}: the requirement has no scenario "${name}"`);
  }
});

// ---------------------------------------------------------------- boarded-change-own-pr-path: a boarded change names who departs its train

// Invariant: in a train project the `boarded` step of a change and of an archive, the loop's end on it and the flow readout name who departs the train, with no step or field changed; in a project with no train no text names it.
// Layers: the delivery checker's report (collectState, nextStep, buildReport, renderHuman) on the fake git and the simulated GitHub of delivery-train-fixtures.mjs; the loop's message table (render). Suite: delivery-train.
const TAIL = "the owner's train, departed by /devkit train typed by the owner or, in a conducted run, by the run's session";

test('delivery-train boarded-change-own-pr-path T1: a boarded change names who departs its train, in the report and the readout, in and outside a conducted run', () => {
  const p = project();
  const { number } = addChange(p, 'feat');
  const reason = `every item of the contract is met; the change waits for ${TAIL}`;
  const check = () => {
    const report = deliver.buildReport(p.state('feat'), p.env);
    assert.equal(report.next.step, 'boarded');
    assert.equal(report.next.reason, reason);
    assert.equal(report.next.number, number);
    assert.equal(report.summary, `boarded: waiting for ${TAIL}`);
    return report;
  };
  const report = check();
  const lines = deliver.renderHuman(report).split('\n');
  assert.ok(lines.includes(`${report.met}/8 met: boarded: waiting for ${TAIL}`), 'the one-line readout names the departure');
  assert.ok(lines.includes(`next: boarded: ${reason}`), 'the next line names the departure');
  conduct(p);
  check();
});

test('delivery-train boarded-change-own-pr-path T2: a boarded archive pull request names who departs its train, its summary line unchanged', () => {
  const p = project();
  addArchive(p, 'gamma');
  const n = p.archives.gamma.number;
  const report = deliver.buildReport(deliver.collectState(p.archives.gamma.wt, 'gamma', { env: p.env }), p.env);
  const reason = `the archive PR #${n} is ready; it waits for ${TAIL}`;
  assert.equal(report.next.step, 'boarded');
  assert.equal(report.next.reason, reason);
  assert.equal(report.next.number, n);
  assert.equal(report.summary, 'merged: archive step boarded');
  assert.ok(deliver.renderHuman(report).split('\n').includes(`next: boarded: ${reason}`));
});

test('delivery-train boarded-change-own-pr-path T3: with no train no text of a change or an archive names the departure', () => {
  const p = project({ train: null });
  addChange(p, 'feat');
  addArchive(p, 'gamma');
  const reports = [
    deliver.buildReport(p.state('feat'), p.env),
    deliver.buildReport(deliver.collectState(p.archives.gamma.wt, 'gamma', { env: p.env }), p.env),
  ];
  for (const report of reports) {
    assert.equal(report.next.step, 'enable-auto-merge');
    for (const text of [report.next.reason, report.summary, deliver.renderHuman(report)]) {
      assert.ok(!text.includes("owner's train"), text);
      assert.ok(!text.includes("run's session"), text);
    }
  }
});

test('delivery-train boarded-change-own-pr-path T4: the loop reply of a boarded change names who departs its train, in both languages', () => {
  assert.equal(render('en', 'waiting-train', { id: 'feat' }), "feat is boarded: it waits for your train, departed by /devkit train when you type it or, in a conducted run, by the run's session.");
  assert.equal(render('pt-BR', 'waiting-train', { id: 'feat' }), 'feat está embarcada: ela espera o seu trem, despachado pelo /devkit train quando você o digita ou, numa execução conduzida, pela sessão da rodada.');
});
