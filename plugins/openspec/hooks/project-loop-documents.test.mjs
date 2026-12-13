// node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-documents.test.mjs
// project-loop.test.mjs, part 4 of 4 (fast-suite D-6): its sections "the documents (D-16, D-17, D-18, phase 6)" to "project-slice-claim: the claim at a slice's open (phase 1)", lines 1906 to 2206 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in project-loop-fixtures.mjs.
// The header of the file before the split: project-phases: the `devkit-project` schema, the slice's records, the checker's reading of them (phase 1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as GUARD from './guard.mjs';
import * as FC from './flow-check.mjs';
import * as CL from './change-loop.mjs';
import * as PL from './project-loop.mjs';
import * as RL from './roadmap-loop.mjs';
import {
  HERE, REPO_ROOT, IDENT, ENV, gitq, put, commitAll, prCreate, OFFLINE, headOf2, body, lp, act, state, scriptedGh, GREEN, prOf, loopProject, openIn,
  otherClone, rec, readySlice, archivedSlice, archivedDirOf, openPr, between,
} from './project-loop-fixtures.mjs';
import { fakeGitFile, spawnNode, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---------------------------------------------------------------- the documents (D-16, D-17, D-18, phase 6)

// Invariant (AC-2, AC-7, AC-9): the design page, ADR 0015 and its two Notes, the config, the flow page, the role
// document, both READMEs and the changelog say what the project flow is. Layer: the documents. Suite: this file.
test('project-loop docs: the documents follow', () => {
  const read = (...p) => readFileSync(join(REPO_ROOT, ...p), 'utf8');
  const design = read('docs', 'coordination-design.md');
  assert.match(between(design, 'Tense:', '## 1. '), /`\/devkit project`/, 'the tense paragraph names the command');
  assert.match(between(design, '## 1. ', '## 2. '), /\| `\/devkit project <name>` \|[^\n]*\| 19 \(built\) \|/, 'section 1 says built');
  const seven = between(design, '## 7. ', '## 8. ');
  assert.match(seven, /built in round 19/, 'section 7 says built');
  assert.doesNotMatch(seven, /\*\*Today\.\*\*|\*\*The proposal\.\*\*/, 'section 7 drops Today and The proposal');
  assert.match(seven, /Decided by `project-phases` on 2026-11-21/, 'section 7 records the answers');
  for (let n = 1; n <= 9; n += 1) assert.match(seven, new RegExp(`grill question ${n}\\b`), `section 7 lists answer ${n}`);

  const adr = read('docs', 'adr', '0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md');
  assert.match(adr, /^- Status: (proposed|accepted)$/m);
  for (const h of ['## Context', '## Decision', '## Consequences', '### Review trigger', '## Alternatives considered']) {
    assert.ok(adr.split('\n').includes(h), `ADR 0015 has ${h}`);
  }
  const link = '[ADR 0015](0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md)';
  const adr10 = read('docs', 'adr', '0010-openspec-as-the-harness.md');
  const adr12 = read('docs', 'adr', '0012-the-reviews-check-follows-the-change-script.md');
  for (const t of [adr10, adr12]) {
    assert.match(t, /Note \(project-phases, \d{4}-\d{2}-\d{2}\):/);
    assert.ok(t.includes(link), 'the Note links ADR 0015');
  }
  if (/^- Status: accepted$/m.test(adr)) {
    for (const t of [adr10, adr12]) assert.match(t, /^- Amended by ADR 0015 \(0015-a-project-slice-is-a-change-delivered-in-one-pull-request\.md\)$/m);
    assert.match(adr, /^- Accepted by: /m);
  }
  const config = read('openspec', 'config.yaml').split('\n');
  assert.match(config.find((l) => l.trim().startsWith('ADRs:')), /0015/, 'the ADRs line names 0015');
  assert.ok(config.some((l) => /^ {2}devkit-project: merge$/.test(l)), 'ship names devkit-project: merge');

  const flow = read('docs', 'openspec-flow.md').split('\n');
  assert.ok(flow.includes('## The `devkit-project` schema'), 'the flow page has the schema section');
  assert.ok(flow.includes('## Defining a project: `/devkit project`'), 'the flow page has the project section');
  assert.match(read('docs', 'roles.md'), /^## project-coordinator$/m);
  for (const f of [['plugins', 'openspec', 'README.md'], ['README.md']]) {
    assert.match(read(...f), /\/devkit project/, `${f.join('/')} names /devkit project`);
  }
  const entry = between(read('CHANGELOG.md'), '## 0.24.0', '\n## 0.23.1');
  assert.match(entry.replace(/\s+/g, ' '), /moves its CI pin to `v0\.20\.0` before it sets `ship: devkit-project: merge`/, 'the entry says to move the CI pin first');
});

// ================================================================ commit-attribution (D-7, T21 to T25)

test('commit-attribution AC-1 T21 the S8 commit before the review ends with the attribution request after the commit rule', () => {
  const t = loopProject();
  const wt = readySlice(t);
  put(wt, { 'docs/design/billing/2-domain-model.md': 'new\n' });
  const a = act(t.main, 'billing');
  assert.equal(a.step, 'commit');
  assert.ok(CL.ATTRIBUTION_ASK?.length > 0, 'the request is exported');
  assert.ok(a.brief.endsWith(CL.ATTRIBUTION_ASK), a.brief);
  assert.ok(a.brief.slice(0, -CL.ATTRIBUTION_ASK.length).endsWith('never on the default branch.'), a.brief);
});

test('commit-attribution AC-1 T22 the S13 commit in plan ship mode ends with the attribution request', () => {
  const t = loopProject({ ship: 'plan' });
  archivedSlice(t);
  const a = act(t.main, 'billing');
  assert.equal(a.step, 'commit');
  assert.ok(CL.ATTRIBUTION_ASK?.length > 0, 'the request is exported');
  assert.ok(a.brief.endsWith(CL.ATTRIBUTION_ASK), a.brief);
});

test('commit-attribution AC-1 T23 the S16 open-pr ends with the attribution request', () => {
  const t = loopProject();
  archivedSlice(t, 'billing', { commit: true });
  const a = act(t.main, 'billing', { gh: scriptedGh() });
  assert.equal(a.step, 'open-pr');
  assert.ok(CL.ATTRIBUTION_ASK?.length > 0, 'the request is exported');
  assert.ok(a.brief.endsWith(CL.ATTRIBUTION_ASK), a.brief);
});

test('commit-attribution AC-1 T24 the S17 push ends with the attribution request', () => {
  const t = loopProject();
  const { gh } = openPr(t, {}, { over: { headRefOid: '0'.repeat(40) } });
  const a = act(t.main, 'billing', { gh });
  assert.equal(a.step, 'push');
  assert.ok(CL.ATTRIBUTION_ASK?.length > 0, 'the request is exported');
  assert.ok(a.brief.endsWith(CL.ATTRIBUTION_ASK), a.brief);
});

test('commit-attribution AC-1 T25 the S10 ADR reviewer hand-off does not carry the attribution request', () => {
  const t = loopProject();
  readySlice(t);
  const a = act(t.main, 'billing');
  assert.ok(CL.ATTRIBUTION_ASK?.length > 0, 'the request is exported');
  assert.equal(a.agent, 'devkit-core:adr-reviewer');
  assert.ok(!a.brief.includes(CL.ATTRIBUTION_ASK), a.brief);
});

// ---- delivered-change-release-asked-again: a slice's pull request is not ready until an end (AC-2, D-4)
// Invariant: the hand-offs that open or update the slice's pull request name the slice's ends, and no other hand-off does. Layer: the
// briefs of project-loop.mjs next. Suite: this file.
const SLICE_ONLY_END_IS_READY = 'The slice is not ready when this agent returns: nobody calls its pull request ready until `project-loop.mjs next` returns an action of kind `end`, and that action says where the slice stands (`waiting-for-owner` for the owner\'s merge in `pr` mode, `waiting-on-github` while the checks or the auto-merge run, `delivered` once it merged).';
const CHANGE_ONLY_END_IS_READY = 'The change is not ready when this agent returns: nobody calls the pull request ready until `change-loop.mjs next` returns an action of kind `end`, and that action says where the change stands (`ready` in `pr` mode, `boarded` with a delivery train).';
function saysSliceNotReadyOnce(a) {
  assert.equal(a.brief.split(SLICE_ONLY_END_IS_READY).length - 1, 1, a.brief);
  assert.ok(a.brief.endsWith(CL.ATTRIBUTION_ASK), a.brief);
  assert.ok(a.brief.indexOf(SLICE_ONLY_END_IS_READY) < a.brief.indexOf(CL.ATTRIBUTION_ASK), a.brief);
}

test('delivered-change-release-asked-again AC-2 the S16 open-pr brief says the slice is not ready until an end of project-loop.mjs next, once, before the attribution request', () => {
  const t = loopProject();
  archivedSlice(t, 'billing', { commit: true });
  const a = act(t.main, 'billing', { gh: scriptedGh() });
  assert.equal(a.step, 'open-pr');
  saysSliceNotReadyOnce(a);
});

test('delivered-change-release-asked-again AC-2 the S17 push brief says the same, once, before the attribution request', () => {
  const t = loopProject();
  const { gh } = openPr(t, {}, { over: { headRefOid: '0'.repeat(40) } });
  const a = act(t.main, 'billing', { gh });
  assert.equal(a.step, 'push');
  saysSliceNotReadyOnce(a);
});

test('delivered-change-release-asked-again AC-2 (negative) the S8 and S13 commit briefs and the S10 ADR reviewer brief hold neither the slice sentence nor the change loop\'s', () => {
  const s8 = loopProject();
  put(readySlice(s8), { 'docs/design/billing/2-domain-model.md': 'new\n' });
  const s13 = loopProject({ ship: 'plan' });
  archivedSlice(s13);
  const s10 = loopProject();
  readySlice(s10);
  for (const [label, t, step] of [['S8', s8, 'commit'], ['S13', s13, 'commit'], ['S10', s10, null]]) {
    const a = act(t.main, 'billing');
    if (step) assert.equal(a.step, step, label);
    else assert.equal(a.agent, 'devkit-core:adr-reviewer', label);
    assert.ok(!a.brief.includes(SLICE_ONLY_END_IS_READY), `${label}: ${a.brief}`);
    assert.ok(!a.brief.includes(CHANGE_ONLY_END_IS_READY), `${label}: ${a.brief}`);
  }
});

// ---------------------------------------------------------------- project-slice-claim: the claim at a slice's open (phase 1)

const claimSha = (t, id) => gitq(t.main, 'ls-remote', t.origin, `refs/heads/${id}`).split('\t')[0].trim();
const sliceYaml = (wt, id) => readFileSync(join(wt, 'openspec', 'changes', id, '.openspec.yaml'), 'utf8');
const wtOfSlice = (t, id) => join(t.main, '.claude', 'worktrees', id);
// What a refused or failed open leaves here: nothing local.
const nothingLocal = (t, id) => [existsSync(wtOfSlice(t, id)), existsSync(join(t.main, 'openspec', 'changes', id)), gitq(t.main, 'branch', '--list', id).trim()];
// A branch another machine pushed by hand, holding `files` (or none).
function pushBranch(clone, id, files) {
  gitq(clone, 'checkout', '-q', '-b', id, 'origin/main');
  put(clone, files);
  commitAll(clone, `a branch of ${id}`);
  gitq(clone, 'push', '-q', 'origin', id);
  gitq(clone, 'checkout', '-q', 'main');
}
const MACHINE_LINE = (m) => `x-devkit-machine: ${m}`;
// The readout of `billing` as the status test of D-6 T-1 settles it (the first two stages recorded), without the machine line.
const READOUT_NO_MACHINE = ['Slice billing', 'Business: passed', 'Domain model: not applicable', `Architecture: ready (${FC.reasonText('en', 'no-file', { file: 'architecture.md' })})`,
  'Implementation plan: blocked', 'Roadmap: blocked'];
const settleTwo = (wt) => { rec(wt, 'billing', 'business', 'passed'); rec(wt, 'billing', 'domain-model', 'not-applicable'); };
// Two clones on one host claim with the same machine name, so their open commits (same tree, parent, message, second) would be the
// same commit, and pushing the commit that is already there is not a refusal. Each clone commits as its own author, as two machines do.
const openChildSlice = (cwd, id, author) => new Promise((resolve, reject) => {
  const child = spawnNode(process.execPath, [join(HERE, 'project-loop.mjs'), 'open', id, '--lang', 'en'], { cwd, env: { ...ENV, GIT_AUTHOR_NAME: author }, stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '';
  child.stdout.on('data', (d) => { stdout += d; });
  child.on('error', reject);
  child.on('exit', (code) => resolve({ code, stdout }));
});

test('slice-claim AC-1 open: the claim on origin holds the slice\'s metadata with this machine, in the open commit, and the worktree stays', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  const sha = claimSha(t, 'billing');
  assert.match(sha, /^[0-9a-f]{40}$/, 'origin has the branch');
  assert.equal(headOf2(wt), sha, 'the local branch is the claim');
  assert.equal(gitq(wt, 'log', '-1', '--format=%s').trim(), 'chore(openspec): open billing');
  const claimed = gitq(t.main, 'show', `${sha}:openspec/changes/billing/.openspec.yaml`).split('\n');
  assert.ok(claimed.includes(MACHINE_LINE(CL.thisMachine())), claimed.join('|'));
  assert.equal(claimed.some((l) => l.startsWith('x-devkit-places')), false, 'no places for a slice');
  assert.ok(existsSync(wt), 'the worktree stays');
  assert.equal(gitq(wt, 'status', '--porcelain'), '', 'the claim left nothing uncommitted');
});

test('slice-claim AC-2 open: the machine line comes before the pin, which ends the file', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  const text = sliceYaml(wt, 'billing');
  const lines = text.split('\n');
  const machineAt = lines.findIndex((l) => l.startsWith('x-devkit-machine:'));
  const pinAt = lines.findIndex((l) => l.startsWith('x-devkit-version:'));
  assert.ok(machineAt >= 0, `a machine line: ${JSON.stringify(text)}`);
  assert.ok(machineAt < pinAt, `the machine line (${machineAt}) is before the pin (${pinAt})`);
  const version = JSON.parse(readFileSync(join(HERE, '..', '.claude-plugin', 'plugin.json'), 'utf8')).version;
  assert.ok(text.endsWith(`x-devkit-version: ${version}\nx-devkit-flow: 1\n`), JSON.stringify(text));
});

test('slice-claim AC-3 open: a slice claimed on origin is refused naming its machine, and creates nothing', () => {
  const t = loopProject();
  const clone = otherClone(t);
  pushBranch(clone, 'billing', { 'openspec/changes/billing/.openspec.yaml': 'schema: devkit-project\nx-devkit-machine: avel\n' });
  gitq(t.main, 'fetch', '-q', 'origin');
  const before = state(t.main);
  const r = lp(t.main, ['open', 'billing']);
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(body(r).reply, CL.render('en', 'claimed', { id: 'billing', machine: 'avel' }));
  assert.equal(body(lp(t.main, ['open', 'billing'], { lang: 'pt-BR' })).reply, CL.render('pt-BR', 'claimed', { id: 'billing', machine: 'avel' }));
  assert.equal(state(t.main), before, 'branches, worktrees and folders are as they were');
  assert.deepEqual(nothingLocal(t, 'billing'), [false, false, '']);
});

test('slice-claim AC-3 open: a slice branch with no machine says another machine, and one with no folder is a taken name', () => {
  const t = loopProject();
  const clone = otherClone(t);
  pushBranch(clone, 'billing', { 'openspec/changes/billing/.openspec.yaml': 'schema: devkit-project\n' });
  pushBranch(clone, 'invoices', { 'NOTES.md': 'a branch with no change folder\n' });
  gitq(t.main, 'fetch', '-q', 'origin');
  const before = state(t.main);
  const none = lp(t.main, ['open', 'billing']);
  assert.equal(none.code, 3, none.stdout + none.stderr);
  assert.equal(body(none).reply, CL.render('en', 'claimed-elsewhere', { id: 'billing' }));
  const taken = lp(t.main, ['open', 'invoices']);
  assert.equal(taken.code, 3, taken.stdout + taken.stderr);
  assert.equal(body(taken).reply, CL.render('en', 'name-taken', { id: 'invoices' }));
  assert.equal(state(t.main), before);
  assert.deepEqual([nothingLocal(t, 'billing'), nothingLocal(t, 'invoices')], [[false, false, ''], [false, false, '']]);
});

test('slice-claim AC-4 open: the clone that pushes second is refused and leaves nothing', () => {
  const t = loopProject();
  const clone = otherClone(t);
  let winner;
  let refused = null;
  const asOtherAuthor = (fn) => { // the winner commits as another author, so its commit is not the loser's (see openChildSlice)
    const was = process.env.GIT_AUTHOR_NAME;
    process.env.GIT_AUTHOR_NAME = 'machine two';
    try { return fn(); } finally { process.env.GIT_AUTHOR_NAME = was; }
  };
  try { PL.openSlice(t.main, 'billing', { lang: 'en', env: ENV, beforePush: () => { winner = asOtherAuthor(() => PL.openSlice(clone, 'billing', { lang: 'en', env: ENV })); } }); } catch (e) { refused = e; }
  assert.ok(winner, 'the other clone opened between the check and the push');
  assert.equal(refused?.name, 'LoopRefusal', `the second push is refused: ${refused}`);
  assert.equal(refused.reply, CL.render('en', 'claimed', { id: 'billing', machine: CL.thisMachine() }));
  assert.equal(claimSha(t, 'billing'), headOf2(winner.worktree), 'origin holds the winner\'s claim');
  assert.deepEqual(nothingLocal(t, 'billing'), [false, false, ''], 'nothing is left here');
  assert.equal(gitq(t.main, 'worktree', 'list', '--porcelain').includes('billing'), false);
});

test('slice-claim AC-4 open: two clones opening one slice at once, exactly one wins', async (ctx) => {
  realGit(ctx);
  const t = loopProject();
  const clone = otherClone(t);
  const [a, b] = await Promise.all([openChildSlice(t.main, 'billing', 'machine one'), openChildSlice(clone, 'billing', 'machine two')]);
  assert.deepEqual([a.code, b.code].sort(), [0, 3], `${a.stdout}\n${b.stdout}`);
  const [win, lose, winRoot, loseRoot] = a.code === 0 ? [a, b, t.main, clone] : [b, a, clone, t.main];
  assert.equal(JSON.parse(lose.stdout).reply, CL.render('en', 'claimed', { id: 'billing', machine: CL.thisMachine() }));
  assert.equal(win.code, 0);
  assert.equal(claimSha(t, 'billing'), headOf2(join(winRoot, '.claude', 'worktrees', 'billing')), 'origin holds the winner\'s commit');
  assert.equal(existsSync(join(loseRoot, '.claude', 'worktrees', 'billing')), false);
  assert.equal(existsSync(join(loseRoot, 'openspec', 'changes', 'billing')), false);
  assert.equal(gitq(loseRoot, 'branch', '--list', 'billing').trim(), '');
});

test('slice-claim AC-1 open: a push the remote refuses fails the open with the unreadable reply and leaves nothing', () => {
  const t = loopProject();
  gitq(t.main, 'remote', 'set-url', '--push', 'origin', join(t.origin, 'no-such-remote.git'));
  gitq(t.main, 'fetch', '-q', 'origin');
  const before = state(t.main);
  const r = lp(t.main, ['open', 'billing']);
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(body(r).reply, CL.render('en', 'project-unreadable'));
  assert.ok(String(body(r).error).length > 0, 'git\'s message is in the error field');
  assert.equal(state(t.main), before);
  assert.deepEqual(nothingLocal(t, 'billing'), [false, false, '']);
  assert.equal(claimSha(t, 'billing'), '', 'no branch on origin');
});

test('slice-claim AC-5 open: with no origin nothing is committed or pushed and no claim key is written', () => {
  const t = loopProject();
  gitq(t.main, 'remote', 'remove', 'origin');
  const wt = openIn(t, 'billing');
  assert.equal(headOf2(wt), headOf2(t.main), 'no commit was made');
  assert.match(gitq(wt, 'status', '--porcelain'), /openspec\/changes\/billing/, 'the folder is left untracked');
  assert.equal(/x-devkit-machine/.test(sliceYaml(wt, 'billing')), false);
});

test('slice-claim AC-6 status: the readout names the machine of the claim after its title, in both languages', () => {
  const t = loopProject();
  openIn(t, 'billing');
  const m = CL.thisMachine();
  assert.deepEqual(lp(t.main, ['status', 'billing']).stdout.split('\n').slice(0, 2), ['Slice billing', `Machine: ${m}`]);
  assert.deepEqual(lp(t.main, ['status', 'billing'], { lang: 'pt-BR' }).stdout.split('\n').slice(0, 2), ['Fatia billing', `Máquina: ${m}`]);
  const done = loopProject();
  const wt = archivedSlice(done, 'billing', { commit: true });
  const gh = scriptedGh({ pr: prOf(wt), checks: GREEN });
  assert.deepEqual(lp(done.main, ['status', 'billing'], { gh }).stdout.split('\n').slice(0, 2), ['Slice billing', `Machine: ${m}`], 'archived on its branch');
});

test('slice-claim AC-6 status: a slice with no machine key, or one that is not a name, has no machine line', () => {
  const bare = loopProject();
  gitq(bare.main, 'remote', 'remove', 'origin');
  settleTwo(openIn(bare, 'billing'));
  assert.deepEqual(lp(bare.main, ['status', 'billing']).stdout.trimEnd().split('\n'), READOUT_NO_MACHINE);
  const odd = loopProject();
  const wt = openIn(odd, 'billing');
  const file = join(wt, 'openspec', 'changes', 'billing', '.openspec.yaml');
  writeFileSync(file, `${readFileSync(file, 'utf8').replace(/^x-devkit-machine:.*\n/m, '')}x-devkit-machine: -bad\n`);
  settleTwo(wt);
  assert.deepEqual(lp(odd.main, ['status', 'billing']).stdout.trimEnd().split('\n'), READOUT_NO_MACHINE);
});

test('slice-claim AC-7 board: a slice claimed on origin, here or on another clone, is on no row of the status board or its JSON', () => {
  const t = loopProject();
  const clone = otherClone(t);
  openIn(t, 'alpha');
  PL.openSlice(clone, 'beta', { lang: 'en', env: ENV });
  gitq(t.main, 'fetch', '-q', 'origin');
  const opts = { cwd: t.main, env: ENV, stdin: '', gh: OFFLINE, load: () => 10 };
  const board = RL.main(['status', '--lang', 'en', '--load-limit', '80'], opts);
  assert.equal(board.code, 0, board.stdout + board.stderr);
  assert.doesNotMatch(board.stdout, /alpha|beta/);
  const json = RL.main(['status', '--json', '--lang', 'en', '--load-limit', '80'], opts);
  assert.equal(json.code, 0, json.stdout + json.stderr);
  assert.deepEqual(JSON.parse(json.stdout).changes.map((c) => c.id).filter((id) => id === 'alpha' || id === 'beta'), []);
  assert.ok(readFileSync(join(REPO_ROOT, 'openspec', 'specs', 'project-definition', 'spec.md'), 'utf8').includes('### Requirement: A slice is not a change of the other commands'));
});

test('slice-claim AC-8 delivery: the claimed slice reaches its pull request by a fast-forward push and passes the slice contract', (ctx) => {
  realGit(ctx);
  const t = loopProject();
  const wt = archivedSlice(t, 'billing', { commit: true });
  const claim = claimSha(t, 'billing');
  assert.match(claim, /^[0-9a-f]{40}$/, 'the open commit is on origin');
  gitq(wt, 'merge-base', '--is-ancestor', claim, 'HEAD');
  gitq(wt, 'push', '-q', 'origin', 'billing');
  assert.equal(claimSha(t, 'billing'), headOf2(wt), 'a plain push moved the branch forward');
  const hooked = prCreate(wt);
  assert.deepEqual([hooked.code, hooked.err], [0, '']);
  assert.deepEqual(GUARD.sliceProblems(wt, relative(wt, archivedDirOf(wt)), { base: 'origin/main' }), []);
});

test('slice-claim AC-9 code: project-loop.mjs takes the claim from openCheckout and holds no claim step of its own', () => {
  const source = readFileSync(join(HERE, 'project-loop.mjs'), 'utf8');
  assert.ok(source.includes('claim: { machine: thisMachine(), places: null }'));
  for (const own of ['force-with-lease', 'x-devkit-machine', 'chore(openspec): open', 'writeClaimKeys', 'claimOnOrigin']) {
    assert.equal(source.includes(own), false, `project-loop.mjs names ${own}`);
  }
});
