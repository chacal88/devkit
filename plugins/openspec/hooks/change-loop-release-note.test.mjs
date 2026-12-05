// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-release-note.test.mjs
// change-loop.test.mjs, part 4 of 5 (fast-suite D-6): its sections "release-at-merge D-21 and D-22: the loop reads the release note in the readiness and in the acceptance of the records", lines 2404 to 2816 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in change-loop-fixtures.mjs.
// The header of the file before the split: change-coordinator, part 1 of 3 (suite-speed D-11; the other parts are change-loop-compozy.test.mjs and change-loop-remote.test.mjs): the loop, its commands and its locks (phase 1: settings, replies and the decision; phase 2: start, open, script, wait; phase 3: the locks). What the three parts share is in change-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, existsSync, rmSync, utimesSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { spawnGit } from './guard.mjs';
import {
  put, commitAll, git, sandbox, roundRepo, cleanEnvLoop as cleanEnv, FLOWS, nextOf, endOf, run, head, stopInput, MERGE_CONFIG, MERGE_FILES,
  presetMerge,
} from './test-fixtures.mjs';
import { collectState, approvalState } from './deliver-check.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { render, exitCodeOf, main, runCommand, nextAction, waitLoop } from './change-loop.mjs';
import {
  HERE, TDD, PLANNER, read, next, parsed, check, deliveredChange, runTranscript, PLAN_UP_TO_TASKS, readRepo, IDENT, prJson, gitShim, staleBase,
  implementingChange, PR_CONFIG, RELEASE, SKILL_FILE, READINESS, NOTE_OK, notedPlan, noteHash,
} from './change-loop-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---- release-at-merge D-21 and D-22: the loop reads the release note in the readiness and in the acceptance of the records
// Invariant (B1, architecture F2; loop, change-loop.test.mjs): after a readiness failed on the note, a revision of release.md alone hands
// the readiness review, not the same revision; accept-decisions refuses an approval whose recorded note is not the current one.

const REVISED_NOTE = '# Release note\n\npacks:\n- devkit-openspec: patch\n\n## a revised note\n\n- **devkit-openspec**: it does a thing\n';
const writeNoteAt = (root, text, ahead) => {
  const file = join(root, 'openspec', 'changes', 'feat', 'release.md');
  writeFileSync(file, text);
  const when = new Date(Date.now() + ahead * 1000);
  utimesSync(file, when, when);
};

test('release-note AC-16 loop: after a note-only revision of a failed readiness the next action is the readiness review', () => {
  const root = notedPlan({ have: [...PLAN_UP_TO_TASKS, 'readiness'] });
  put(root, { 'openspec/changes/feat/readiness.md': `${head('readiness', git(root, 'rev-parse', 'HEAD'), 'failed')}# Readiness\n\n- Status: NEEDS-REVISION\n- F1: release.md bumps a pack the change does not touch\n` });
  writeNoteAt(root, NOTE_OK, 0);
  const revision = parsed(next(root)).action;
  assert.deepEqual([revision.kind, revision.agent, revision.stage], ['agent', PLANNER, 'proposal'], 'the revision of the plan first');
  writeNoteAt(root, REVISED_NOTE, 10); // the planner changes release.md and no other plan file
  const r = next(root);
  assert.equal(r.code, 0, r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.agent, action.stage], ['agent', READINESS, 'readiness'], 'the readiness review again');
});

test('release-note AC-12 accept: accept-decisions refuses a note changed after the approval', () => {
  const root = notedPlan({ have: [...PLAN_UP_TO_TASKS, 'readiness'], note: NOTE_OK });
  const dir = join(root, 'openspec', 'changes', 'feat');
  put(root, {
    'openspec/changes/feat/decisions.md': '<!-- devkit-stage decisions result=passed attempt=1 commit=none -->\n# Decisions\n\n- ADR: `docs/adr/feat.md`\n',
    'docs/adr/feat.md': '# ADR [feat]: the rule\n\n- Status: proposed\n- Change: `feat`\n',
  });
  put(root, { 'openspec/changes/feat/approval.md': `# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: ${approvalState(dir, { release: false }).readiness}\n- Release note: ${noteHash(root)}\n- Date: 2026-11-24\n- Owner's words: "go"\n` });
  put(root, { 'openspec/changes/feat/release.md': REVISED_NOTE });
  const r = main(['accept-decisions', 'feat', '--lang', 'en'], { cwd: root, env: cleanEnv });
  assert.equal(r.code, 3, r.stdout);
  const out = JSON.parse(r.stdout);
  assert.equal(out.error, 'release note changed after approval');
  assert.equal(out.reply, render('en', 'blocked', { id: 'feat', why: 'cannot-accept', error: out.error }));
  assert.match(readFileSync(join(root, 'docs', 'adr', 'feat.md'), 'utf8'), /- Status: proposed\n/, 'the refusal changes no record');
  put(root, { 'openspec/changes/feat/release.md': NOTE_OK });
  const again = main(['accept-decisions', 'feat', '--lang', 'en'], { cwd: root, env: cleanEnv });
  assert.equal(again.code, 0, again.stdout);
  assert.deepEqual(JSON.parse(again.stdout).accepted, ['docs/adr/feat.md'], 'the note the owner approved: accepted');
});

// ================================================================ fresh-base-check: the loop fetches the base before it judges

const refsOf = (root) => git(root, 'for-each-ref', '--format=%(refname) %(objectname)');
const fetchHeadOf = (root) => git(root, 'rev-parse', '--path-format=absolute', '--git-path', 'FETCH_HEAD');
const MISSING = (t) => join(t.originDir, 'no-such-folder');

// Merge mode, a pull request that conflicts in two release files, the clone's origin/main one commit behind the remote.
function staleMergeFixture() {
  const d = deliveredChange({
    config: MERGE_CONFIG, files: { ...RELEASE, ...MERGE_FILES }, conflicts: ['CHANGELOG.md', '.claude-plugin/marketplace.json'],
    mergeable: 'CONFLICTING', checks: [check('build', 'pass')],
  });
  presetMerge(d.gh);
  return { ...d, ...staleBase(d.t) };
}
// What `nextAction` decides with no record of fetched bases, as `state` and the locks call it.
const localAction = (d, extra = {}) => nextAction(d.t.main, 'feat', { env: d.env, lang: 'en', ...extra });

test('fresh-base-check 1: next fetches the base before it judges, and a call with no record judges from the stale copy', () => {
  const d = staleMergeFixture();
  const local = localAction(d);
  assert.deepEqual([local.kind, local.step], ['session', 'update-branch']);
  assert.match(local.detail.reason, /merges cleanly/);
  assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), d.stale, 'no fetch record, no fetch');
  const r = next(d.t.main, [], d.env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.agent, action.step], ['agent', TDD, 'resolve-release-conflict']);
  assert.deepEqual(action.baseFetch, { ok: true, base: 'main' });
  assert.equal('reply' in action, false, 'a good fetch says nothing');
  assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), d.remote);
});

// Readiness M2 (release-at-merge D-25; a guard of the MODIFIED change-coordination requirement "The loop fetches the base branch before it
// judges a delivery step"): staleMergeFixture's shape with devkit.release_tag set and the change's release.md. A noted change never edits a
// release line by hand, so its release lines are the step's (written out here by hand) and the remote's newer commit releases another change
// over them: the fetched base is judged, and the noted change is handed the session step assign-release where a change with no note gets
// resolve-release-conflict (fresh-base-check 1).
const CONSUMER_PKG = (v) => `${JSON.stringify({ name: 'app', version: v }, null, 2)}\n`;
const CONSUMER_CL = (...entries) => `# Changelog\n\n${entries.map((e) => `${e}\n`).join('')}## 1.0.0 — first\n\n- start\n`;
test('release-note AC-4 fetch: a base that moved on the remote hands assign-release, not resolve-release-conflict, to a noted change', () => {
  const d = deliveredChange({
    config: `${MERGE_CONFIG}devkit:\n  release_tag: package.json\n`,
    files: { ...RELEASE, ...MERGE_FILES, 'package.json': CONSUMER_PKG('1.0.0'), 'CHANGELOG.md': CONSUMER_CL() },
    mergeable: 'CONFLICTING', checks: [check('build', 'pass')],
  });
  put(d.wt, {
    'openspec/changes/feat/release.md': 'packs: []\nrelease: minor\n\n## the change\n\n- feat\n',
    'package.json': CONSUMER_PKG('1.1.0'), 'CHANGELOG.md': CONSUMER_CL('## 1.1.0 — the change\n\n- feat\n'),
  });
  commitAll(d.wt, 'chore(release): assign the release of feat');
  d.t.commitOrigin({ 'package.json': CONSUMER_PKG('1.1.0'), 'CHANGELOG.md': CONSUMER_CL('## 1.1.0 — other\n\n- other\n') }, 'another change released');
  d.gh.set('pr-view', { stdout: prJson('feat', { headRefOid: git(d.wt, 'rev-parse', 'HEAD'), mergeable: 'CONFLICTING' }) });
  presetMerge(d.gh);
  const { remote, stale } = staleBase(d.t);
  assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), stale);
  const r = next(d.t.main, [], d.env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.step], ['session', 'assign-release'], JSON.stringify(action));
  assert.deepEqual(action.baseFetch, { ok: true, base: 'main' });
  assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), remote, 'next moved origin/main to the remote\'s commit');
  assert.equal(collectState(d.wt, 'feat', { env: d.env }).release.state.current, false, 'the fetched base released over the step\'s lines');
});

// Review round 3 (D-31): the same shape, the branch and the remote also editing README.md; the clone's origin/main is put before both
// remote commits, so the conflict outside the release files is on the remote only. Once fetched, the conductor's override classifies it by
// the release step's rule and hands the merge to the implementer.
test('release-note AC-4 fetch: a base that moved on the remote with a conflict outside the release files hands resolve-base-conflict to the implementer for a noted change', () => {
  const d = deliveredChange({
    config: `${MERGE_CONFIG}devkit:\n  release_tag: package.json\n`,
    files: { ...RELEASE, ...MERGE_FILES, 'package.json': CONSUMER_PKG('1.0.0'), 'CHANGELOG.md': CONSUMER_CL() },
    conflicts: ['README.md'], mergeable: 'CONFLICTING', checks: [check('build', 'pass')],
  });
  put(d.wt, {
    'openspec/changes/feat/release.md': 'packs: []\nrelease: minor\n\n## the change\n\n- feat\n',
    'package.json': CONSUMER_PKG('1.1.0'), 'CHANGELOG.md': CONSUMER_CL('## 1.1.0 — the change\n\n- feat\n'),
  });
  commitAll(d.wt, 'chore(release): assign the release of feat');
  d.t.commitOrigin({ 'package.json': CONSUMER_PKG('1.1.0'), 'CHANGELOG.md': CONSUMER_CL('## 1.1.0 — other\n\n- other\n') }, 'another change released');
  d.gh.set('pr-view', { stdout: prJson('feat', { headRefOid: git(d.wt, 'rev-parse', 'HEAD'), mergeable: 'CONFLICTING' }) });
  presetMerge(d.gh);
  const remote = git(d.t.originDir, 'rev-parse', 'main');
  const stale = git(d.t.originDir, 'rev-parse', `${remote}^^`);
  git(d.t.main, 'update-ref', 'refs/remotes/origin/main', stale);
  const r = next(d.t.main, [], d.env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { action } = parsed(r);
  assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), remote, 'next moved origin/main to the remote\'s commit');
  assert.deepEqual([action.kind, action.step, action.agent], ['agent', 'resolve-base-conflict', TDD], JSON.stringify(action));
  assert.equal(action.detail.noted, true);
  assert.deepEqual(action.detail.others, ['README.md']);
});

test('fresh-base-check 2: a fetch that fails decides from the local copy, records it and says it in one line, in both languages', () => {
  const d = staleMergeFixture();
  git(d.t.main, 'remote', 'set-url', 'origin', MISSING(d.t));
  const local = localAction(d);
  const r = next(d.t.main, [], d.env);
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.step, r.code], [local.kind, local.step, exitCodeOf(local)]);
  assert.equal(action.step, 'update-branch');
  assert.equal(action.baseFetch.ok, false);
  assert.equal(action.baseFetch.base, 'main');
  assert.match(action.baseFetch.error, /^[^\n]+$/);
  assert.equal(action.reply, render('en', 'base-unfetched', { base: 'main' }));
  assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), d.stale);
  const pt = parsed(main(['next', '--change', 'feat', '--lang', 'pt-BR'], { cwd: d.t.main, env: d.env })).action;
  assert.equal(pt.reply, render('pt-BR', 'base-unfetched', { base: 'main' }));
  assert.match(pt.reply, /Não foi possível/);
});

test('fresh-base-check 3: a fetch that outlives its timeout fails with a plain line and writes nothing', (ctx) => {
  realGit(ctx);
  const { t } = deliveredChange();
  const before = git(t.main, 'rev-parse', 'origin/main');
  const shim = gitShim();
  const started = Date.now();
  const got = changeLoopModule.refreshBase(t.main, 'main', { env: shim.env(cleanEnv, { sleep: 30 }), memo: changeLoopModule.baseFetches(), timeoutMs: 1000 });
  assert.ok(Date.now() - started < 10_000, 'the timeout stopped it');
  assert.deepEqual([got.ok, got.base, got.error], [false, 'main', 'timed out after 1 s']);
  assert.equal(git(t.main, 'rev-parse', 'origin/main'), before);
});

test('fresh-base-check 4: a ref that is locked fails the fetch, and the action is the local copy\'s', (t) => {
  realGit(t);
  const d = staleMergeFixture();
  const lock = join(git(d.t.main, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'refs', 'remotes', 'origin', 'main.lock');
  const local = localAction(d);
  writeFileSync(lock, '');
  try {
    const { action } = parsed(next(d.t.main, [], d.env));
    assert.equal(action.baseFetch.ok, false);
    assert.match(action.baseFetch.error, /lock|already exists/i, 'git words a locked ref by version');
    assert.deepEqual([action.kind, action.step], [local.kind, local.step]);
    assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), d.stale);
  } finally { rmSync(lock, { force: true }); }
});

test('fresh-base-check 5: the fetch writes the one ref and nothing else', (ctx) => {
  realGit(ctx);
  const { t, wt, env } = deliveredChange();
  t.commitOrigin({ 'other.txt': 'o\n' }, 'origin moves');
  const { remote } = staleBase(t);
  const second = join(tmpFolder('devkit-other-'), 'second');
  git(dirname(second), 'clone', '-q', t.originDir, second);
  git(second, 'checkout', '-q', '-b', 'other');
  put(second, { 'o.txt': 'x\n' });
  commitAll(second, 'other work');
  git(second, 'push', '-q', 'origin', 'other');
  git(second, 'tag', 'v9');
  git(second, 'push', '-q', 'origin', 'v9');
  for (const root of [t.main, wt]) rmSync(fetchHeadOf(root), { force: true });
  const snapshot = (root) => [git(root, 'status', '--porcelain'), git(root, 'ls-files', '-s')];
  const before = { refs: refsOf(t.main), main: snapshot(t.main), wt: snapshot(wt) };
  const r = next(t.main, [], env);
  assert.equal(parsed(r).action.baseFetch.ok, true, r.stdout + r.stderr);
  const after = refsOf(t.main);
  // origin/HEAD is a symbolic ref to origin/main: it reads as the commit origin/main holds, and stays a symbolic ref to it.
  const without = (text) => text.split('\n').filter((l) => !/^refs\/remotes\/origin\/(main|HEAD) /.test(l));
  assert.deepEqual(without(after), without(before.refs), 'only origin/main moved');
  assert.equal(git(t.main, 'symbolic-ref', 'refs/remotes/origin/HEAD'), 'refs/remotes/origin/main');
  assert.ok(after.split('\n').includes(`refs/remotes/origin/main ${remote}`));
  assert.doesNotMatch(after, /refs\/tags\/v9|refs\/remotes\/origin\/other/);
  assert.deepEqual([snapshot(t.main), snapshot(wt)], [before.main, before.wt]);
  for (const root of [t.main, wt]) assert.equal(existsSync(fetchHeadOf(root)), false, `no FETCH_HEAD in ${root}`);
  git(wt, 'fetch', '-q', 'origin');
  assert.equal(existsSync(fetchHeadOf(wt)), true, 'self-check: a plain fetch does write FETCH_HEAD');
});

test('fresh-base-check 6: a wait fetches the base at every poll', async (ctx) => {
  realGit(ctx);
  const { t, gh, env } = deliveredChange();
  const shim = gitShim();
  const sleeps = [];
  const sleep = async (s) => {
    sleeps.push(s);
    if (sleeps.length === 2) gh.set('pr-checks', { stdout: [check('build', 'pass')] });
  };
  const r = await runCommand(['wait', '--change', 'feat', '--lang', 'en', '--interval', '5'], { cwd: t.main, env: shim.env(env), sleep });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(parsed(r).action.end.why, 'waiting-merge');
  assert.equal(shim.fetches().length, 3, 'three polls, three fetches');
});

test('fresh-base-check 7: state, the stop lock and a call with no record never fetch', (t) => {
  realGit(t);
  const d = staleMergeFixture();
  const shim = gitShim();
  const env = shim.env(d.env);
  const state = main(['state', '--change', 'feat', '--lang', 'en'], { cwd: d.t.main, env });
  assert.equal(state.code, 0, state.stderr);
  const entries = changeLoopModule.stateEntries(d.t.main, { id: 'feat', lang: 'en', env });
  assert.equal(entries.length, 1);
  const tmp = sandbox();
  const before = process.env.TMPDIR;
  process.env.TMPDIR = tmp;
  let stop;
  try {
    stop = changeLoopModule.stopDecision(stopInput(d.t.main, runTranscript()), { env });
  } finally {
    if (before === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = before;
    rmSync(tmp, { recursive: true, force: true });
  }
  assert.notEqual(stop.why, 'no-run', 'the lock read the change');
  assert.deepEqual(shim.fetches(), []);
  assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), d.stale);
});

test('fresh-base-check 8: a record of fetched bases lets one call fetch a base once, and each next call fetches again', (ctx) => {
  realGit(ctx);
  const { t, env: base } = deliveredChange();
  const shim = gitShim();
  const env = shim.env(base);
  const memo = changeLoopModule.baseFetches();
  nextAction(t.main, 'feat', { env, lang: 'en', fetchBase: memo });
  nextAction(t.main, 'feat', { env, lang: 'en', fetchBase: memo });
  assert.equal(shim.fetches().length, 1, 'two calls sharing one record fetch once');
  shim.clear();
  next(t.main, [], env);
  next(t.main, [], env);
  assert.equal(shim.fetches().length, 2, 'each next call has its own record');
});

test('fresh-base-check 9: the two checkers never fetch, and their headers say so', (t) => {
  realGit(t);
  const d = staleMergeFixture();
  const shim = gitShim();
  const env = shim.env(d.env);
  spawnNodeSync(process.execPath, [join(HERE, 'conduct-check.mjs'), '--json', '--change', 'feat'], { cwd: d.t.main, env, encoding: 'utf8' });
  spawnNodeSync(process.execPath, [join(HERE, 'deliver-check.mjs'), 'feat', '--json'], { cwd: d.wt, env, encoding: 'utf8' });
  assert.deepEqual(shim.fetches(), []);
  assert.equal(git(d.t.main, 'rev-parse', 'origin/main'), d.stale);
  for (const file of ['delivery-row.mjs', 'deliver-check.mjs']) {
    assert.match(read(file).split('\n').slice(0, 6).join('\n'), /never fetches|or fetches/, `${file} says it does not fetch`);
  }
  assert.doesNotMatch(read('delivery-row.mjs'), /['"]fetch['"]/, 'delivery-row.mjs hands git no fetch');
  spawnGit(['-C', d.t.main, 'fetch', '-q', 'origin'], { env });
  assert.equal(shim.fetches().length, 1, 'self-check: a fetch through the shim is logged');
});

test('fresh-base-check 10: a wait that only gains the failed-fetch line goes on waiting', async () => {
  const wait = { kind: 'end', end: { state: 'waiting-on-github', why: 'waiting-github' }, reply: 'it waits' };
  const unfetched = { ...wait, reply: 'it waits\nthe base was not fetched', baseFetch: { ok: false, base: 'main', error: 'x' } };
  const done = { kind: 'session', step: 'update-branch', reply: null };
  const polls = [wait, unfetched, done];
  let n = 0;
  const got = await waitLoop({ poll: async () => polls[n++], sleep: async () => {}, interval: 5, id: 'feat', lang: 'en' });
  assert.equal(got, done);
  assert.equal(n, 3);
});

test('fresh-base-check 19: a wait whose fetch really fails keeps waiting, and ends on the real change of decision', async () => {
  const { t, gh, env } = deliveredChange();
  const sleeps = [];
  const sleep = async (s) => {
    sleeps.push(s);
    if (sleeps.length === 1) git(t.main, 'remote', 'set-url', 'origin', MISSING(t));
    if (sleeps.length === 2) gh.set('pr-checks', { stdout: [check('build', 'pass')] });
  };
  const r = await runCommand(['wait', '--change', 'feat', '--lang', 'en', '--interval', '5'], { cwd: t.main, env, sleep });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { action } = parsed(r);
  assert.equal(sleeps.length, 2, 'the poll that only gained the failed-fetch line did not end the wait');
  assert.equal(action.end.why, 'waiting-merge');
  assert.equal(action.baseFetch.ok, false);
  assert.ok(action.reply.endsWith(`\n${render('en', 'base-unfetched', { base: 'main' })}`));
});

test('fresh-base-check 19b: a reply that is only the failed-fetch line is no new decision either', async () => {
  const d = staleMergeFixture();
  const origin = git(d.t.main, 'remote', 'get-url', 'origin');
  const seen = [];
  // The first poll judges from the local copy (no fetch); the second fetches and fails; the third fetches and moves the base.
  const poll = async () => {
    if (seen.length === 1) git(d.t.main, 'remote', 'set-url', 'origin', MISSING(d.t));
    if (seen.length === 2) git(d.t.main, 'remote', 'set-url', 'origin', origin);
    const a = nextAction(d.t.main, 'feat', { env: d.env, lang: 'en', ...(seen.length === 0 ? {} : { fetchBase: changeLoopModule.baseFetches() }) });
    seen.push(a);
    return a;
  };
  const got = await waitLoop({ poll, sleep: async () => {}, interval: 5, id: 'feat', lang: 'en', waiting: () => true });
  assert.equal(seen[0].reply ?? null, null, 'the local action has no reply');
  assert.deepEqual([seen[1].baseFetch.ok, seen[1].reply], [false, render('en', 'base-unfetched', { base: 'main' })], 'the failed fetch is the whole reply');
  assert.equal(seen.length, 3, 'the poll that only gained the line did not end the wait');
  assert.deepEqual([got.kind, got.step], ['agent', 'resolve-release-conflict']);
});

test('fresh-base-check 20: a failed fetch appends its line to a reply the local action already has', () => {
  const d = deliveredChange();
  const local = localAction(d);
  assert.equal(local.kind, 'end');
  assert.equal(typeof local.reply, 'string');
  assert.notEqual(local.reply, '', 'the local action has a reply of its own');
  git(d.t.main, 'remote', 'set-url', 'origin', MISSING(d.t));
  const r = next(d.t.main, [], d.env);
  const { action } = parsed(r);
  assert.equal(action.baseFetch.ok, false);
  assert.equal(action.reply, `${local.reply}\n${render('en', 'base-unfetched', { base: 'main' })}`);
  assert.deepEqual([action.kind, action.end.why, r.code], [local.kind, local.end.why, exitCodeOf(local)]);
});

test('fresh-base-check 16: a repository with no remote fetches nothing and decides as it did', (t) => {
  realGit(t);
  const d = deliveredChange();
  git(d.t.main, 'remote', 'remove', 'origin');
  const shim = gitShim();
  const env = shim.env(d.env);
  const local = nextAction(d.wt, 'feat', { env: d.env, lang: 'en' });
  const r = next(d.t.main, [], env);
  const { action } = parsed(r);
  assert.deepEqual(shim.fetches(), []);
  assert.equal('baseFetch' in action, false);
  assert.deepEqual([action.kind, action.step, action.reply, r.code], [local.kind, local.step, local.reply, exitCodeOf(local)]);
  const memo = changeLoopModule.baseFetches();
  assert.equal(changeLoopModule.refreshBase(d.t.main, 'main', { env, memo }), null);
  assert.equal(changeLoopModule.refreshBase(d.t.main, 'main', { env, memo }), null, 'the null is memoized');
  assert.deepEqual(shim.fetches(), []);
});

test('fresh-base-check 17: a change before its delivery fetches nothing', (ctx) => {
  realGit(ctx);
  const t = roundRepo({ roadmap: '# Roadmap\n\n## Round 1: x\n- [ ] plan\n- [ ] impl\n', config: PR_CONFIG, files: RELEASE });
  const plan = t.addWt('plan');
  const c0 = git(plan, 'rev-parse', 'HEAD');
  put(plan, { 'openspec/changes/plan/.openspec.yaml': 'schema: devkit-lite\n', 'openspec/changes/plan/requirements.md': `${head('requirements', c0)}# Requirements\n` });
  commitAll(plan, 'requirements');
  t.commitOrigin({ 'other.txt': 'o\n' }, 'origin moves');
  const { stale } = staleBase(t);
  const shim = gitShim();
  const env = shim.env(cleanEnv);
  const planned = main(['next', '--change', 'plan', '--lang', 'en'], { cwd: t.main, env, gh: t.ghFor(plan) });
  assert.notEqual(planned.code, 3, planned.stderr);
  assert.equal('baseFetch' in parsed(planned).action, false);
  assert.deepEqual(shim.fetches(), []);
  assert.equal(git(t.main, 'rev-parse', 'origin/main'), stale);
  const impl = implementingChange(t, 'impl');
  const building = main(['next', '--change', 'impl', '--lang', 'en'], { cwd: t.main, env, gh: t.ghFor(impl) });
  assert.notEqual(building.code, 3, building.stderr);
  assert.equal(shim.fetches().length, 1, 'self-check: a change in its delivery part does fetch');
});

test('fresh-base-check 11: the docs and the skills state the rule of the fetch', () => {
  const flow = readRepo('docs', 'openspec-flow.md');
  const texts = [
    'Before it asks the delivery checker, `next` fetches the default branch from `origin` into `origin/<base>` (`git fetch --no-tags --quiet --no-write-fetch-head origin +refs/heads/<base>:refs/remotes/origin/<base>`, at most 15 seconds, once per call), so the release-conflict, staleness and archive steps are judged from the base as the remote has it; the fetch writes that one ref. A fetch that fails stops nothing: the action is decided from the local copy, records `baseFetch: { ok: false, base, error }`, and its reply ends with one line saying so. A successful one records `baseFetch: { ok: true, base }`. `state` and the locks never fetch.',
    'each poll fetches the base first, as `next` does, and a failed fetch alone is no new decision;',
    'and never fetches: the loops of `/devkit change` and `/devkit roadmap` fetch the base before they ask it, and a run by hand needs `git fetch origin --prune --quiet` first',
    'and `deliver-check` never fetches (the loop of `/devkit change` fetches `origin/<base>` before it asks, but the archive state is still read from GitHub)',
    '`tick`, `helper-next` and `next` fetch the base once per call before they decide a change in delivery, as the change loop\'s `next` does; `status`, `status --json`, `draft` and the locks never fetch.', // helper-conductor D-16 (class E): the conductor\'s verbs replace `run` and `wait` in the sentence
  ];
  for (const text of texts) assert.ok(flow.includes(text), `docs/openspec-flow.md: ${text.slice(0, 60)}`);
  assert.doesNotMatch(flow, /never fetches \(run/);
  const ship = readRepo('plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md');
  const row = ship.split('\n').find((l) => l.startsWith('| `update-branch`'));
  assert.ok(row?.includes('`deliver-check` never fetches; under `/devkit change` the loop fetched `origin/<base>` just before it handed this step.'), 'the update-branch row');
  assert.match(row, /gh pr update-branch <next\.number>/);
  const skill = readFileSync(SKILL_FILE, 'utf8');
  const loop = skill.slice(skill.indexOf('\n## Loop\n'), skill.indexOf('\n## Owner gates\n'));
  assert.ok(loop.includes('An action whose `baseFetch.ok` is false ends its `reply` with one line saying the step was decided from this machine\'s copy of the base: keep that line for the message that ends the turn, whatever the action\'s kind.'), 'the Loop section');
});

// stage-ceiling-consecutive (AC-6, the loops): the ceiling and the fix briefs say the failures in a row.
test('stage-ceiling-consecutive AC-6 loop: a report with no failures falls back to the attempt in the plan brief', () => {
  const plan = run({ rep: { next: nextOf(FLOWS.devkit, 'proposal', 'fix-after-failure', { failed: 'readiness', attempt: 2, ceiling: 3 }) } });
  assert.ok(plan.brief.includes('readiness failed at attempt 2 (failures in a row: 2 of 3): revise the plan from its findings'), plan.brief);
});
test('stage-ceiling-consecutive AC-6 loop: the ceiling reply says the failures in a row, in both languages', () => {
  const ended = (lang, params) => run({ ctx: { lang }, rep: { end: endOf('blocked', 'evidence', 'ceiling-reached', { stage: 'evidence', ceiling: 3, ...params }) } });
  const full = { attempt: 5, failures: 3 };
  assert.equal(ended('en', full).reply, 'The change feat stopped: the demonstration reached its limit of failures in a row (3). Nothing more runs until this is sorted out.');
  assert.equal(ended('pt-BR', full).reply, 'A change feat parou: a etapa Demonstração chegou ao limite de falhas seguidas (3). Nada mais roda até isso ser resolvido.');
  // Params that carry no `failures` (an end recorded before this release) render the attempt.
  assert.equal(ended('en', { attempt: 4 }).reply, 'The change feat stopped: the demonstration reached its limit of failures in a row (4). Nothing more runs until this is sorted out.');
  assert.equal(ended('pt-BR', { attempt: 4 }).reply, 'A change feat parou: a etapa Demonstração chegou ao limite de falhas seguidas (4). Nada mais roda até isso ser resolvido.');
});
