// node scripts/test-suite.mjs plugins/openspec/hooks/conduct-check-sessions.test.mjs
// conduct-check.test.mjs, part 2 of 3 (fast-suite D-6): its sections "sessions (conduct-sessions phase 1)" to "release-at-merge: the conductor and the release note (D-10, AC-4, AC-10)", lines 1144 to 1695 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in conduct-check-fixtures.mjs.
// The header of the file before the split: Tests for conduct-check.mjs (conduct-rounds design D2-D12). Run by `node scripts/test-suite.mjs`, in a process of its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { put, commitAll, git, cleanEnv, real, roundRepo, pinDoc, underOwnTmp } from './test-fixtures.mjs';
import { conductState, deliveryStep, deliveryRow, actorOf, selectDispatch, sessionPrefixes, main as conductMain } from './conduct-check.mjs';
import {
  roadmapOf, byId, planStep, writeChange, at, cf, T0, PROPOSAL, TASKS, planFiles, oneChange, rebased, REPORT, TDD, headOf, readyChange, openPr,
  ARCHIVE_PR, archiveGh, archiveRepo, lites, waitingOnChecks, watchEnv, FLIP_CAP, cli, ADR_BODY, notedConflict,
} from './conduct-check-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- sessions (conduct-sessions phase 1)

const appEnv = { ...cleanEnv, DEVKIT_HOST: 'app' };

test('conduct: under the app host implement is a session row of tdd-implementer; under cli it is the subagent', () => {
  assert.deepEqual(actorOf('implement', 'app'), { actor: 'session', agent: TDD });
  assert.deepEqual(actorOf('implement', 'cli'), { actor: 'subagent', agent: TDD });
  assert.deepEqual(actorOf('implement'), { actor: 'subagent', agent: TDD });
  assert.equal(actorOf('commit', 'app').actor, 'subagent', 'only implement becomes a session');
  const app = deliveryStep({ id: 'x' }, REPORT({ step: 'implement' }, { host: 'app' }));
  assert.deepEqual([app.next.actor, app.next.agent, app.state], ['session', TDD, 'ready to run: implement']);
  const cliRow = deliveryStep({ id: 'x' }, REPORT({ step: 'implement' }, { host: 'cli' }));
  assert.equal(cliRow.next.actor, 'subagent');
  assert.equal(deliveryStep({ id: 'x' }, REPORT({ step: 'implement' })).next.actor, 'subagent', 'no host means cli');
});

test('conduct: app host: a change at implement has next.actor session, and running when its id is in --busy', () => {
  const t = lites(['a', 'b']);
  let res = t.state({ env: appEnv });
  assert.equal(byId(res, 'a').next.actor, 'session');
  assert.equal(byId(res, 'a').state, 'ready to run: implement');
  assert.deepEqual(res.dispatch, ['a', 'b']);
  res = t.state({ env: appEnv, busy: ['a'] });
  assert.equal(byId(res, 'a').state, 'running');
  assert.deepEqual(res.dispatch, ['b']);
  assert.equal(t.state().changes[0].next.actor, 'subagent', 'cli keeps the 0.8.0 actor');
  assert.equal(t.state().changes[0].session, undefined);
});

test('conduct: sessionPrefixes: plain, cut at 20, a two-digit phase keeps the prefix', () => {
  const p = sessionPrefixes(['add-login', 'conduct-sessions-with-a-long-id', 'twenty-chars-exactly-1']);
  assert.equal(p.get('add-login'), 'add-login-p');
  assert.equal(p.get('conduct-sessions-with-a-long-id'), 'conduct-sessions-wit-p');
  assert.equal(p.get('twenty-chars-exactly-1'), 'twenty-chars-exactly-p');
  assert.equal(sessionPrefixes(['abcdefghijklmnopqrs-xyz']).get('abcdefghijklmnopqrs-xyz'), 'abcdefghijklmnopqrs-p', 'trailing dash removed');
  for (const n of ['1', '9', '10', '99']) assert.ok(`${p.get('conduct-sessions-with-a-long-id')}${n}`.length <= 24, n);
});

test('conduct: sessionPrefixes: a collision of the cut ids gives both the 18-cut plus two SHA-1 hex characters', () => {
  const a = 'a-very-long-change-id-one';
  const b = 'a-very-long-change-id-two';
  const p = sessionPrefixes([a, b]);
  const hh = (id) => createHash('sha1').update(id).digest('hex').slice(0, 2);
  assert.equal(p.get(a), `a-very-long-change${hh(a)}-p`);
  assert.equal(p.get(b), `a-very-long-change${hh(b)}-p`);
  assert.ok(p.get(a).length + 2 <= 24);
  assert.equal(sessionPrefixes([a]).get(a), 'a-very-long-change-i-p', 'alone, the plain rule applies');
});

test('conduct: one id extending another gets a distinct prefix that the shorter one cannot match', () => {
  const p = sessionPrefixes(['add-x', 'add-x-pagination']);
  assert.notEqual(p.get('add-x'), p.get('add-x-pagination'));
  const short = new RegExp(`^${p.get('add-x')}[0-9]+$`);
  const long = new RegExp(`^${p.get('add-x-pagination')}[0-9]+$`);
  assert.ok(!short.test(`${p.get('add-x-pagination')}1`));
  assert.ok(!long.test(`${p.get('add-x')}1`));
});

test('conduct: app host: the session descriptor has title, name, cwd, branch, phase, brief and background', () => {
  const t = lites(['a']);
  const row = byId(t.state({ env: appEnv }), 'a');
  const s = row.session;
  assert.deepEqual(Object.keys(s).sort(), ['background', 'branch', 'brief', 'cwd', 'name', 'phase', 'title']);
  assert.equal(s.title, 'a: phase 1');
  assert.equal(s.name, 'a-p1');
  assert.equal(s.cwd, row.worktree);
  assert.equal(s.branch, 'a');
  assert.equal(s.phase, 1);
  assert.equal(row.sessionPrefix, 'a-p');
  assert.match(s.name, /^[a-z0-9-]{1,24}$/);
  for (const phrase of ['phase 1', 'change `a`', row.worktree, 'devkit-core:tdd-implementer', 'Outcome: success', 'Outcome: failure: <reason>', 'Head: <sha',
    'in the `devkit` schema the project\'s hooks refuse it', `cd ${row.worktree} && `]) assert.ok(s.brief.includes(phrase), phrase);
  assert.match(s.background, /round 1/i);
  assert.match(s.background, /devkit-lite/);
  assert.match(s.background, /recomputes the next step/);
});

test('conduct: app host: a change with phase 1 ticked and phase 2 open describes phase 2 (name, title, phase, brief)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] a']) });
  const tasks = '# Tasks\n\n## 1. First\n- [x] 1.1 code\n- [x] 1.2 Gate: `true` green\n\n## 2. Second\n- [ ] 2.1 more\n- [ ] 2.2 Gate: `true` green\n';
  planFiles(t.addWt('a'), 'a', { tasks });
  const row = byId(t.state({ env: appEnv }), 'a');
  assert.equal(row.next.step, 'implement');
  assert.equal(row.session.name, 'a-p2');
  assert.equal(row.session.phase, 2);
  assert.equal(row.session.title, 'a: phase 2');
  assert.ok(row.session.brief.includes('phase 2 of change `a`'), 'brief names phase 2');
  assert.ok(row.session.brief.includes('Implement phase 2 of change a'), 'subagent line names phase 2');
  assert.ok(!row.session.brief.includes('phase 1'), 'brief never names phase 1');
});

test('conduct: sessionPrefix is on every change row of the round, whatever its step', () => {
  const t = lites(['a', 'b']);
  rmSync(cf(real(t.wtPath('b')), 'b', 'tasks.md'));
  const res = conductState(t.main, { env: appEnv, ghFor: t.ghFor });
  assert.notEqual(byId(res, 'b').next.step, 'implement');
  assert.equal(byId(res, 'b').sessionPrefix, 'b-p');
  assert.equal(byId(res, 'b').session, undefined);
});

test('conduct: version 2 in the report and in the exit-3 error object; wake is gone', () => {
  const t = lites(['a']);
  assert.equal(t.state().version, 2);
  assert.ok(!('wake' in t.state()));
  const r = conductMain(['--json', '--round', '9'], { ...cleanEnv }, t.main);
  assert.equal(r.code, 3);
  assert.equal(JSON.parse(r.stdout).version, 2);
});

test('conduct: a dispatch of two sessions and one subagent is capped at three; a fourth waits', () => {
  const t = lites(['a', 'b', 'c', 'd']);
  const c = t.state({ env: appEnv });
  assert.deepEqual(c.dispatch, ['a', 'b', 'c']);
  assert.equal(selectDispatch([
    { id: 'a', next: { actor: 'session' } }, { id: 'b', next: { actor: 'session' } },
    { id: 'c', next: { actor: 'subagent' } }, { id: 'd', next: { actor: 'session' } },
  ]).join(), 'a,b,c');
  assert.deepEqual(selectDispatch([{ id: 'a', next: { actor: 'session' } }], ['x', 'y', 'z']), []);
});

// ---------------------------------------------------------------- one change (conduct-one-change phase 1)

test('conduct: --change gives the same single row as the round mode, without a round (AC-1)', () => {
  const t = lites(['a', 'b']);
  const inRound = byId(t.state({ env: appEnv }), 'a');
  const res = t.state({ env: appEnv, change: 'a' });
  assert.deepEqual([res.version, res.mode, res.change, res.round, res.startedAt, res.skipped, res.roadmapDone], [2, 'change', 'a', null, null, [], false]);
  assert.equal(res.changes.length, 1);
  assert.equal(res.changes[0].id, 'a');
  assert.equal(res.changes[0].round, null);
  for (const k of ['next', 'state', 'sessionPrefix']) assert.deepEqual(res.changes[0][k], inRound[k], k);
  const { background, ...session } = res.changes[0].session;
  const { background: _round, ...roundSession } = inRound.session;
  assert.deepEqual(session, roundSession);
  assert.equal(background, 'Change `a`, conducted on its own: no roadmap round. Schema: devkit-lite. The coordinating session recomputes the next step when you end; it runs the gate and the commit.');
  assert.deepEqual(res.dispatch, ['a']);
  const roundRes = t.state({ env: appEnv });
  assert.deepEqual([roundRes.mode, roundRes.change], ['round', null]);
});

test('conduct: --change reads no roadmap: a repository without one on origin/main still exits 0 (AC-1)', () => {
  const t = lites(['a']);
  git(t.main, 'rm', '-q', 'openspec/roadmap.md');
  commitAll(t.main, 'drop the roadmap');
  git(t.main, 'push', '-q', 'origin', 'main');
  git(t.main, 'fetch', '-q', 'origin');
  const r = cli(t, ['--json', '--change', 'a']);
  assert.equal(r.code, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.deepEqual([j.mode, j.change, j.round, j.changes[0].id, j.changes[0].next.step], ['change', 'a', null, 'a', 'implement']);
  assert.equal(cli(t, ['--json']).code, 3, 'the round mode still needs it');
});

test('conduct: --change through the CLI: --change=<id>, the usage line, and exit 3 for --round or a bad id (AC-1)', () => {
  const t = lites(['a']);
  assert.equal(JSON.parse(cli(t, ['--json', '--change=a']).stdout).change, 'a');
  assert.match(cli(t, ['--bogus']).stderr, /\[--change <id>\]/);
  let r = cli(t, ['--json', '--change', 'a', '--round', '1']);
  assert.equal(r.code, 3);
  assert.match(JSON.parse(r.stdout).error, /--change and --round do not combine/);
  assert.equal(cli(t, ['--json', '--round', '1', '--change', 'a']).code, 3);
  for (const bad of ['..', '.', 'archive', 'a/b', '', 'a b']) {
    r = cli(t, ['--json', '--change', bad]);
    assert.equal(r.code, 3, `"${bad}"`);
    assert.match(JSON.parse(r.stdout).error, /--change expects a change id/);
  }
  r = cli(t, ['--json', '--change', '--json']);
  assert.equal(r.code, 3);
  assert.match(JSON.parse(r.stdout).error, /--change expects a change id, not "--json"/);
  for (const args of [['--change', '-x'], ['--change=-rf']]) {
    r = cli(t, ['--json', ...args]);
    assert.equal(r.code, 3, args.join(' '));
    assert.match(JSON.parse(r.stdout).error, /--change expects a change id, not "-/);
  }
  assert.equal(cli(t, ['--json', '--change', 'a']).code, 0, 'a plain id still works');
});

test('conduct: --change <id> --watch returns the recomputed single row when the checks flip (AC-2)', () => {
  let { t } = waitingOnChecks(3);
  let res = conductState(t.main, { env: watchEnv, ghFor: t.ghFor, watch: FLIP_CAP, change: 'b' });
  assert.equal(res.watch.timedOut, false);
  assert.equal(res.mode, 'change');
  assert.equal(res.changes.length, 1);
  assert.equal(byId(res, 'b').next.step, 'ready', 'the one row is recomputed');
  ({ t } = waitingOnChecks());
  res = conductState(t.main, { env: watchEnv, ghFor: t.ghFor, watch: 0.01, change: 'b' });
  assert.equal(res.watch.timedOut, true);
  assert.equal(byId(res, 'b').next.step, 'wait-checks');
});

// ---------------------------------------------------------------- existence (design D3)

const errorOf = (t, id, args = []) => {
  const r = cli(t, ['--json', '--change', id, ...args]);
  assert.equal(r.code, 3, r.stdout);
  return JSON.parse(r.stdout).error;
};

test('conduct: --change of an id that exists nowhere is exit 3 "no change <id>:" and never create (AC-2)', () => {
  const t = lites(['a']);
  const e = errorOf(t, 'ghost');
  assert.ok(e.startsWith('no change ghost:'), e);
  assert.match(e, /openspec new change ghost --schema <devkit\|devkit-lite>/);
  assert.equal(cli(t, ['--json']).code, 0, 'the round mode is unchanged');
});

test('conduct: --change of a worktree with no folder is exit 3 "change <id> has a worktree without a folder:" (AC-2)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const wt = t.addWt('b');
  const e = errorOf(t, 'b');
  assert.ok(e.startsWith('change b has a worktree without a folder:'), e);
  assert.ok(e.includes(wt));
  assert.match(e, /openspec new change b --schema/);
  assert.equal(byId(t.state(), 'b').next.step, 'new-change', 'the round mode still asks');
});

test('conduct: --change reads a chore/archive-<id> worktree that holds only the archived folder (D2)', () => {
  const { t, wt, id } = archiveRepo();
  archiveGh(t, wt, id, [ARCHIVE_PR({ headRefOid: headOf(wt) })]);
  const row = t.state({ change: id });
  assert.equal(row.changes.length, 1);
  const round = byId(t.state(), id);
  assert.equal(row.changes[0].next.step, round.next.step);
  assert.equal(row.changes[0].state, round.state);
});

test('conduct: --change of the active folder in a checkout on another branch is exit 3 "is on another branch" naming git switch -c (AC-2)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] x']) });
  writeChange(t.main, 'x', { '.openspec.yaml': 'schema: devkit-lite\n', 'proposal.md': PROPOSAL, 'tasks.md': TASKS });
  const e = errorOf(t, 'x');
  assert.ok(e.startsWith('change x is on another branch:'), e);
  assert.ok(e.includes('git switch -c x'));
  assert.ok(e.includes('on branch main'));
});

test('conduct: --change keeps the three worktree rows, a local branch without the folder included (AC-2)', () => {
  const t = lites(['a']);
  git(t.main, 'branch', 'loc', 'origin/main');
  let c = t.state({ change: 'loc' }).changes[0];
  assert.deepEqual([c.next.step, c.next.actor, c.next.command], ['worktree', 'main', ['git', 'worktree', 'add', t.wtPath('loc'), 'loc']]);
  git(t.main, 'branch', 'rem', 'origin/main');
  git(t.main, 'push', '-q', 'origin', 'rem');
  git(t.main, 'branch', '-q', '-D', 'rem');
  c = t.state({ change: 'rem' }).changes[0];
  assert.deepEqual(c.next.command, ['git', 'worktree', 'add', '--track', '-b', 'rem', t.wtPath('rem'), 'origin/rem']);
  t.commitOrigin({ 'openspec/changes/onbase/proposal.md': PROPOSAL });
  c = t.state({ change: 'onbase' }).changes[0];
  assert.deepEqual(c.next.command, ['git', 'worktree', 'add', '-b', 'onbase', t.wtPath('onbase'), 'origin/main']);
  assert.equal(c.unfinished, null);
});

test('conduct: --change of a change archived on origin/main with no worktree reads archived (AC-2)', () => {
  const t = lites(['a']);
  t.commitOrigin({ 'openspec/changes/archive/2026-11-09-old/proposal.md': PROPOSAL, 'openspec/changes/archive/2026-11-09-older-old/proposal.md': PROPOSAL });
  const res = t.state({ change: 'old' });
  const c = res.changes[0];
  assert.deepEqual([c.next.step, c.next.actor, c.state, c.unfinished], ['archived', 'none', 'archived', null]);
  assert.equal(c.worktree, t.wtPath('old'));
  assert.equal(res.end, true);
  assert.equal(errorOf(t, 'ol').slice(0, 10), 'no change ', 'a name that only ends the same way is not it');
});

// ---------------------------------------------------------------- unfinished (design D4)

const HALF_TASKS = '# Tasks\n\n## 1. First\n- [x] 1.1 code\n- [x] 1.9 Gate: `true` green\n\n## 2. Second\n- [x] 2.1 more\n- [ ] 2.9 Gate: `true` green\n';
const GATE_TASKS = '# Tasks\n\n## 1. First\n- [x] 1.1 code\n- [ ] 1.9 Gate: `true` green\n';

test('conduct: unfinished is null on a clean worktree and on rows without a worktree, in both modes (AC-3)', () => {
  const t = lites(['a']);
  git(t.main, 'branch', 'loc', 'origin/main');
  assert.equal(byId(t.state(), 'a').unfinished, null);
  assert.equal(t.state({ change: 'a' }).changes[0].unfinished, null);
  assert.equal(t.state({ change: 'loc' }).changes[0].unfinished, null);
});

test('conduct: unfinished.dirty lists product files, not files under openspec/changes/<id>/ (AC-3)', () => {
  const t = lites(['a']);
  const wt = real(t.wtPath('a'));
  writeChange(wt, 'a', { 'notes.md': 'x\n' });
  assert.equal(t.state({ change: 'a' }).changes[0].unfinished, null, 'a plan file is not unfinished work');
  put(wt, { 'src/a.ts': 'x\n', 'src/b.ts': 'x\n' });
  const u = t.state({ change: 'a' }).changes[0].unfinished;
  assert.deepEqual(u.dirty.sort(), ['src/a.ts', 'src/b.ts']);
  assert.deepEqual(u.phases, []);
  assert.equal(u.summary, `2 uncommitted paths outside openspec/: ${u.dirty.join(', ')}`);
  assert.ok(!u.dirty.some((f) => f.startsWith('openspec/')));
});

test('conduct: unfinished.phases is [2] for a half-done phase 2 with phase 1 fully ticked, and [1] when only the gate is open (AC-3)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] a', '- [ ] g']) });
  planFiles(t.addWt('a'), 'a', { tasks: HALF_TASKS });
  planFiles(t.addWt('g'), 'g', { tasks: GATE_TASKS });
  const a = t.state({ change: 'a' }).changes[0].unfinished;
  assert.deepEqual([a.dirty, a.phases], [[], [2]]);
  assert.equal(a.summary, 'phase 2 half done (2.1 ticked, 2.9 open)');
  const g = t.state({ change: 'g' }).changes[0].unfinished;
  assert.deepEqual([g.dirty, g.phases], [[], [1]]);
  assert.equal(g.summary, 'phase 1 half done (1.1 ticked, 1.9 open)');
  const inRound = t.state();
  assert.deepEqual(byId(inRound, 'a').unfinished, a, 'the same row in round mode');
  assert.deepEqual(byId(inRound, 'g').unfinished, g);
  assert.equal(inRound.version, 2);
});

test('conduct: unfinished names the dirty paths and the half-done phase together (AC-3)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] a']) });
  const wt = t.addWt('a');
  planFiles(wt, 'a', { tasks: GATE_TASKS });
  put(wt, { 'src/one.ts': 'x\n' });
  const u = t.state({ change: 'a' }).changes[0].unfinished;
  assert.equal(u.summary, '1 uncommitted path outside openspec/: src/one.ts; phase 1 half done (1.1 ticked, 1.9 open)');
});

// ---------------------------------------------------------------- the CI pin (release-rebase-pin)

const PIN_DOC = 'docs/openspec-flow.md';

// A round whose change and origin both edit CHANGELOG.md and docs/openspec-flow.md.
function pinConflictRepo({ change, origin }) {
  const t = roundRepo({
    roadmap: roadmapOf(['Round 1: x', '- [ ] b']),
    files: { 'CHANGELOG.md': '# c\n', [PIN_DOC]: pinDoc('0.10.0') },
  });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: { 'CHANGELOG.md': '# c\nchange edit\n', [PIN_DOC]: change } });
  t.commitOrigin({ 'CHANGELOG.md': '# c\norigin edit\n', [PIN_DOC]: origin }, 'origin edits');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  return { t, b };
}

test('conduct pin: a change PR whose only conflicts are release files and the CI pin is resolve-release-conflict, and nothing is touched (AC-1)', () => {
  const { t, b } = pinConflictRepo({ change: pinDoc('0.10.1', { bottom: 'BOTTOM B' }), origin: pinDoc('0.11.0', { top: 'TOP A' }) });
  const head = headOf(b);
  const status = git(b, 'status', '--porcelain');
  const { value: c, left } = underOwnTmp(() => byId(t.state(), 'b'));
  assert.deepEqual(planStep(c), ['resolve-release-conflict', 'subagent']);
  assert.deepEqual(c.next.paths, ['CHANGELOG.md', PIN_DOC]);
  assert.match(c.next.reason, /and the CI pin/);
  assert.equal(headOf(b), head);
  assert.equal(git(b, 'status', '--porcelain'), status);
  // The state read also makes the folder of its fake gh (devkit-gh-*, the harness's own); the invariant is the pin folder.
  assert.deepEqual(left.filter((f) => f.startsWith('devkit-pin-')), [], 'the state read leaves no devkit-pin-* folder');
});

test('conduct pin: both sides editing one paragraph of docs/openspec-flow.md is resolve-base-conflict (AC-2)', () => {
  const { t } = pinConflictRepo({ change: pinDoc('0.10.1', { top: 'TOP B' }), origin: pinDoc('0.11.0', { top: 'TOP A' }) });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent']);
  assert.deepEqual([c.next.paths, c.next.others], [['CHANGELOG.md', PIN_DOC], [PIN_DOC]]);
});

test('conduct pin: an archive PR conflicting in the CI pin only is resolve-release-conflict, beyond the pin it is resolve-base-conflict (AC-3)', () => {
  const retro = `# Retro: b\n\n## Proposed updates\n\n### \`${PIN_DOC}\` (process-friction)\nSummary of ${PIN_DOC}.\n- before: old\n+ after: new\n- Answer: approved\n- Applied: yes\n`;
  const retroPath = 'openspec/changes/archive/2026-11-09-b/retro.md';
  const conflict = (mine, theirs) => {
    const { t, wt } = archiveRepo({ files: { [PIN_DOC]: pinDoc('0.10.0') }, archiveFiles: { 'CHANGELOG.md': '# c\narchive edit\n', [PIN_DOC]: mine, [retroPath]: retro } });
    t.commitOrigin({ 'CHANGELOG.md': '# c\norigin edit\n', [PIN_DOC]: theirs }, 'origin edits both');
    archiveGh(t, wt, 'b', [ARCHIVE_PR({ headRefOid: headOf(wt), mergeable: 'CONFLICTING' })]);
    return byId(t.state(), 'b');
  };
  const pinOnly = conflict(pinDoc('0.10.1', { bottom: 'BOTTOM B' }), pinDoc('0.11.0', { top: 'TOP A' }));
  assert.deepEqual(planStep(pinOnly), ['resolve-release-conflict', 'subagent']);
  assert.ok(pinOnly.next.paths.includes(PIN_DOC));
  const beyond = conflict(pinDoc('0.10.1', { top: 'TOP B' }), pinDoc('0.11.0', { top: 'TOP A' }));
  assert.deepEqual(planStep(beyond), ['resolve-base-conflict', 'subagent']);
  assert.deepEqual([beyond.next.others, beyond.next.archive], [[PIN_DOC], true]);
});

// ---- field-fixes 10: the plan audit is read from its first Verdict line (spec verdict-files, design D-3)
function twoVerdictAudit(first, second) {
  const { t, b } = rebased();
  writeChange(b, 'b', { 'audit.md': `# Plan audit: b\n\n- Verdict: ${first}\n- Base: ${t.originSha()}\n- Date: 2026-11-09\n\n### Notes\n- Verdict: ${second}\n` });
  at(cf(b, 'b', 'audit.md'), T0 + 100);
  return byId(t.state(), 'b');
}

test('field-fixes 10 verdict: an audit with ACCURATE first and OUTDATED later is not revise-plan, and the reverse is (AC-3)', () => {
  const accurate = twoVerdictAudit('ACCURATE', 'OUTDATED');
  assert.deepEqual(planStep(accurate), ['implement', 'subagent']);
  assert.doesNotMatch(JSON.stringify(accurate.next), /OUTDATED/);
  assert.deepEqual(planStep(twoVerdictAudit('OUTDATED', 'ACCURATE')), ['revise-plan', 'subagent']);
});

// ---------------------------------------------------------------- stage-roles: plan files of a stage that may not apply

test('stage-roles flow conduct-check: a full-script change before its proposal is asked for decisions.md and never for mockup.md', () => {
  const t = oneChange();
  const b = t.addWt('b');
  writeChange(b, 'b', { '.openspec.yaml': 'schema: devkit\n', 'requirements.md': '# Requirements\n\nClassification: domain=x type=y flags=[ui]\n' });
  const missing = byId(t.state(), 'b').next.missing;
  assert.deepEqual(missing, ['decisions.md', 'proposal.md', 'design.md', 'tasks.md']);
  assert.ok(!missing.includes('mockup.md'), 'the mock-up is the screen designer\'s, never the planner\'s');
});

test('stage-roles flow conduct-check: with proposal.md present the change is past the decisions and is never asked for them', () => {
  const t = oneChange();
  const b = t.addWt('b');
  writeChange(b, 'b', { '.openspec.yaml': 'schema: devkit\n', 'requirements.md': '# Requirements\n', 'proposal.md': PROPOSAL });
  const missing = byId(t.state(), 'b').next.missing;
  assert.deepEqual(missing, ['design.md', 'tasks.md']);
});

test('stage-roles flow conduct-check: the short script is asked for no decisions file', () => {
  const t = oneChange();
  const b = t.addWt('b');
  writeChange(b, 'b', { '.openspec.yaml': 'schema: devkit-lite\n', 'requirements.md': '# Requirements\n' });
  assert.deepEqual(byId(t.state(), 'b').next.missing, ['proposal.md', 'tasks.md']);
});

// ---------------------------------------------------------------- ADR numbers the base took (roadmap-sessions-upfront D-10, AC-11)

// A round whose change `b` adds `branch` files (path -> text) after it forked, while origin/main gains `origin`.
function adrRepo({ branch, origin = {} }) {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']), files: { 'docs/adr/0001-first.md': ADR_BODY('1', 'first') } });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: branch });
  if (Object.keys(origin).length) t.commitOrigin(origin, 'origin adds records');
  openPr(t, b, 'b');
  return { t, b };
}

// Invariant (AC-11, conduct-check, conduct): an ADR number the default branch gave another file is renumbered by the implementer, never asked of the owner.
test('upfront AC-11 adr: a number the base gave another file is renumbered to the next free one', () => {
  const { t } = adrRepo({
    branch: { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') },
    origin: { 'docs/adr/0016-b.md': ADR_BODY('16', 'b'), 'docs/adr/0017-c.md': ADR_BODY('17', 'c') },
  });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['renumber-adr', 'subagent']);
  assert.equal(c.next.agent, TDD);
  assert.deepEqual(c.next.files, [{ from: 'docs/adr/0016-a.md', to: 'docs/adr/0018-a.md', number: '0018' }]);
  assert.match(c.next.reason, /an ADR number the base took: renumber docs\/adr\/0016-a\.md to docs\/adr\/0018-a\.md and every reference/);
});

test('upfront AC-11 adr: the folder docs/decisions is read like docs/adr', () => {
  const { t } = adrRepo({
    branch: { 'docs/decisions/0005-a.md': ADR_BODY('5', 'a') },
    origin: { 'docs/decisions/0005-b.md': ADR_BODY('5', 'b') },
  });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['renumber-adr', 'subagent']);
  assert.deepEqual(c.next.files, [{ from: 'docs/decisions/0005-a.md', to: 'docs/decisions/0006-a.md', number: '0006' }]);
});

test('upfront AC-11 adr: no clash gives no step', () => {
  const { t } = adrRepo({
    branch: { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') },
    origin: { 'docs/adr/0015-b.md': ADR_BODY('15', 'b'), 'docs/decisions/0016-c.md': ADR_BODY('16', 'c') },
  });
  const c = byId(t.state(), 'b');
  assert.notEqual(c.next.step, 'renumber-adr', 'a number in another folder is no clash');
  assert.equal(c.next.files, undefined);
});

test('upfront AC-11 adr: the same file on both gives no step', () => {
  const same = { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') };
  const { t } = adrRepo({ branch: same, origin: same });
  assert.notEqual(byId(t.state(), 'b').next.step, 'renumber-adr');
});

test('upfront AC-11 adr: two clashes take the next two numbers in order', () => {
  const { t } = adrRepo({
    branch: { 'docs/adr/0017-b.md': ADR_BODY('17', 'b'), 'docs/adr/0016-a.md': ADR_BODY('16', 'a') },
    origin: { 'docs/adr/0016-x.md': ADR_BODY('16', 'x'), 'docs/adr/0017-y.md': ADR_BODY('17', 'y') },
  });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['renumber-adr', 'subagent']);
  assert.deepEqual(c.next.files, [
    { from: 'docs/adr/0016-a.md', to: 'docs/adr/0018-a.md', number: '0018' },
    { from: 'docs/adr/0017-b.md', to: 'docs/adr/0019-b.md', number: '0019' },
  ]);
});

test('upfront AC-11 adr: an unresolvable base gives no step', () => {
  const { t } = adrRepo({
    branch: { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') },
    origin: { 'docs/adr/0016-b.md': ADR_BODY('16', 'b') },
  });
  const wt = t.wtPath('b');
  const ctx = { root: t.main, ref: 'origin/no-such-branch', base: 'no-such-branch' };
  const row = { id: 'b', worktree: wt };
  const report = { summary: 's', met: [], next: { step: 'wait-checks', reason: 'r' } };
  const out = deliveryRow(ctx, row, { state: {}, report });
  assert.notEqual(out.next.step, 'renumber-adr');
});

// ---------------------------------------------------------------- release-at-merge: the conductor and the release note (D-10, AC-4, AC-10)
// A change with `openspec/changes/<id>/release.md`, in a project that names `devkit.release_tag`, is numbered only by `assign-release`:
// the conductor gives it neither `resolve-release-conflict` nor a `renumber-adr` for the ADR its decisions.md lists without a number.

test('release-note AC-4 conduct: actorOf gives assign-release to the main session', () => {
  assert.deepEqual(actorOf('assign-release'), { actor: 'main' });
});

test('release-note AC-4 conduct: a noted change in a release-only conflict gets assign-release for the main session, never resolve-release-conflict', () => {
  const { t, b } = notedConflict();
  const head0 = headOf(b);
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['assign-release', 'main']);
  assert.deepEqual(c.next.command.slice(2), ['--assign', '--base', 'main', '--json']);
  assert.equal(headOf(b), head0, 'the conductor wrote nothing');
  // The same conflict reported as the conflict stop of item 5: the override leaves a noted change's conflict to the release step.
  const ctx = { root: t.main, ref: 'origin/main', base: 'main' };
  const state = { release: { applies: true, noted: true, base: 'main' }, ship: 'pr', branch: 'b', pr: { number: 12, state: 'OPEN', headRefOid: head0 } };
  const report = { summary: 'S', met: [], next: { step: 'blocked', reason: 'item 5 (PR #12 conflicts with main)', item: 5, conflict: true } };
  const out = deliveryRow(ctx, { id: 'b', worktree: b }, { state, report });
  assert.notEqual(out.next.step, 'resolve-release-conflict');
  assert.equal(out.next.step, 'blocked');
});
