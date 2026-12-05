// node scripts/test-suite.mjs plugins/openspec/hooks/conduct-check-rows.test.mjs
// conduct-check.test.mjs, part 1 of 3 (fast-suite D-6): its sections "fixture harness (task 2.1)" to "CLI and JSON (task 2.9)", lines 1 to 1143 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in conduct-check-fixtures.mjs.
// The header of the file before the split: Tests for conduct-check.mjs (conduct-rounds design D2-D12). Run by `node scripts/test-suite.mjs`, in a process of its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import {
  gitRepo, put, commitAll, git, CONFIG, TWO_PRS, cleanEnv, real, roundRepo, MERGE_CONFIG, MERGE_FILES, presetMerge,
} from './test-fixtures.mjs';
import { parseRoadmap, readRoadmap } from './guard.mjs';
import { conductState, planningStep, dependencyStep, deliveryStep, actorOf, selectDispatch } from './conduct-check.mjs';
import {
  roadmapOf, byId, planStep, writeChange, at, cf, T0, hashOf, PROPOSAL, TASKS, planFiles, oneChange, DEPS, TICKED_A, auditMd, rebased, REPORT, TDD,
  prJson, check, headOf, writeReviews, readyChange, openPr, conflictRepo, ARCHIVE_PR, archiveGh, RETRO_NONE, archiveRepo, lites, waitingOnChecks,
  watchEnv, FLIP_CAP, cli,
} from './conduct-check-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- fixture harness (task 2.1)

test('conduct: harness: two worktrees read different pr-view fixtures through ghFor', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] a', '- [ ] b']) });
  const a = t.addWt('a');
  const b = t.addWt('b');
  t.ghAt(a).set('pr-view', { stdout: { number: 1 } });
  t.ghAt(b).set('pr-view', { stdout: { number: 2 } });
  assert.equal(JSON.parse(t.ghFor(a)(['pr', 'view']).stdout).number, 1);
  assert.equal(JSON.parse(t.ghFor(b)(['pr', 'view']).stdout).number, 2);
  assert.equal(JSON.parse(t.ghFor(t.main)(['api', 'repos/{owner}/{repo}']).stdout).default_branch, 'main');
  assert.notEqual(t.ghAt(a).dir, t.ghAt(b).dir);
  assert.equal(git(t.main, 'rev-parse', 'origin/main'), git(t.main, 'rev-parse', 'main'));
});

// ---------------------------------------------------------------- roadmap text (guard.mjs)

test('conduct: parseRoadmap reads text and readRoadmap is the same parse of the file', () => {
  const text = '## R1\n- [x] a\n- [ ] b (after: a) - do it\n  more notes\n';
  const root = gitRepo({ files: { 'openspec/roadmap.md': text } });
  assert.deepEqual(parseRoadmap(text), readRoadmap(root));
  assert.deepEqual(parseRoadmap(text)[0].items[1], { id: 'b', done: false, after: ['a'], text: 'do it', notes: 'more notes' });
});

// ---------------------------------------------------------------- base, roadmap, rounds, worktrees (task 2.2)

const TWO_ROUNDS = (r1 = '- [x] a', r2 = ['- [ ] b', '- [ ] c']) => roadmapOf(['Round 1: first', r1], ['Round 2: second', ...r2]);

test('conduct: the roadmap is read from origin/main, not the working tree', () => {
  const t = roundRepo({ roadmap: TWO_ROUNDS('- [ ] a', ['- [ ] b']) });
  put(t.main, { 'openspec/roadmap.md': roadmapOf(['Round 1: first', '- [x] a'], ['Round 2: second', '- [x] b']) });
  const res = t.state();
  assert.equal(res.version, 2);
  assert.equal(res.base, 'main');
  assert.equal(res.round.n, 1);
  assert.deepEqual(res.changes.map((c) => c.id), ['a']);
  assert.equal(res.roadmapDone, false);
});

test('conduct: the current round is the first with an unticked line', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: first', '- [x] a', '- [ ] b'], ['Round 2: second', '- [ ] c']) });
  const res = t.state();
  assert.deepEqual(res.round, { n: 1, title: 'Round 1: first', done: 1, total: 2 });
  assert.deepEqual(res.changes.map((c) => c.id), ['b']);
  assert.equal(res.startedAt, 1);
  assert.deepEqual(res.skipped, []);
});

test('conduct: with round 1 fully ticked on origin/main, round 2 is conducted in the same call (AC-8)', () => {
  const t = roundRepo({ roadmap: TWO_ROUNDS() });
  const res = t.state();
  assert.deepEqual(res.round, { n: 2, title: 'Round 2: second', done: 0, total: 2 });
  assert.deepEqual(res.changes.map((c) => [c.id, c.round]), [['b', 2], ['c', 2]]);
});

test('conduct: every round ticked gives roadmapDone and nothing to conduct', () => {
  const t = roundRepo({ roadmap: TWO_ROUNDS('- [x] a', ['- [x] b']) });
  const res = t.state();
  assert.equal(res.roadmapDone, true);
  assert.equal(res.round, null);
  assert.deepEqual(res.changes, []);
  assert.equal(res.end, true);
});

test('conduct: --round 2 skips an unticked round 1 into skipped; --round 9 is a usage error', () => {
  const t = roundRepo({ roadmap: TWO_ROUNDS('- [ ] a', ['- [ ] b']) });
  const res = t.state({ round: 2 });
  assert.equal(res.startedAt, 2);
  assert.deepEqual(res.skipped, [{ n: 1, unticked: ['a'] }]);
  assert.equal(res.round.n, 2);
  assert.deepEqual(res.changes.map((c) => c.id), ['b']);
  assert.throws(() => t.state({ round: 9 }), { name: 'UsageError', message: /round 9/ });
});

test('conduct: an after: id that is missing from the roadmap or in a skipped round keeps its dependent waiting', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: first', '- [ ] a'], ['Round 2: second', '- [ ] b (after: a, ghost)']) });
  const b = t.addWt('b');
  writeChange(b, 'b', { '.openspec.yaml': 'schema: devkit-lite\n', 'requirements.md': '# Requirements\n', 'proposal.md': PROPOSAL, 'tasks.md': TASKS });
  const res = t.state({ round: 2 });
  assert.equal(byId(res, 'b').state, 'waiting on a, ghost');
});

test('conduct: plan files come from the stage declaration', () => {
  const t = oneChange();
  const b = t.addWt('b');
  const missing = (schema, flow = null) => {
    writeChange(b, 'b', { '.openspec.yaml': `schema: ${schema}\n`, 'requirements.md': '# Requirements\n' });
    if (flow) put(b, { [`openspec/schemas/${schema}/flow.json`]: JSON.stringify(flow) });
    return byId(t.state(), 'b').next.missing;
  };
  // Invariant (T-5, conduct-check, conduct-check.test.mjs): the plan files are the plan stages that always apply and that the change has not passed.
  assert.deepEqual(missing('devkit'), ['decisions.md', 'proposal.md', 'design.md', 'tasks.md']);
  assert.deepEqual(missing('devkit-lite'), ['proposal.md', 'tasks.md']);
  const stage = (id, file, extra = {}) => ({ id, source: 'artifact', file, role: 'change-planner', part: 'plan', title: { en: id, 'pt-BR': id }, ...extra });
  const flow = { version: 1, script: 'devkit-lite', ceilings: { default: 3 }, stages: [
    stage('requirements', 'requirements.md'), stage('mockup', 'mockup.md', { shipped: false }), stage('proposal', 'proposal.md'),
    stage('specs', 'specs/**/*.md'), stage('extra', 'extra.md'), stage('approval', 'approval.md', { role: 'owner' }),
    stage('evidence', 'evidence.md', { part: 'after' }),
  ] };
  assert.deepEqual(missing('devkit-lite', flow), ['proposal.md', 'extra.md']);
});

test('conduct: a worktree at a non-standard path is reused: no worktree or create step (AC-11)', (ctx) => {
  realGit(ctx);
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const odd = join(tmpFolder('devkit-odd-'), 'random-name');
  t.addWt('b', { path: odd });
  const b = byId(t.state(), 'b');
  assert.equal(b.worktree, real(odd));
  assert.equal(b.branch, 'b');
  assert.ok(!['worktree', 'create'].includes(b.next.step), b.next.step);
  assert.equal(b.next.step, 'new-change');
});

test('conduct: a worktree on chore/archive-<id> is found', (ctx) => {
  realGit(ctx);
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const wt = t.addWt('chore-b', { branch: 'chore/archive-b' });
  const b = byId(t.state(), 'b');
  assert.equal(b.worktree, wt);
  assert.ok(!['worktree', 'create'].includes(b.next.step));
});

test('conduct: a local branch only gives worktree with git worktree add <path> <id>', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  git(t.main, 'branch', 'b', 'origin/main');
  const b = byId(t.state(), 'b');
  assert.deepEqual(planStep(b), ['worktree', 'main']);
  assert.deepEqual(b.next.command, ['git', 'worktree', 'add', t.wtPath('b'), 'b']);
  assert.equal(b.next.path, t.wtPath('b'));
  assert.equal(b.state, 'ready to run: worktree');
});

test('conduct: origin/<id> only gives worktree --track', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  git(t.main, 'branch', 'b', 'origin/main');
  git(t.main, 'push', '-q', 'origin', 'b');
  git(t.main, 'branch', '-q', '-D', 'b');
  assert.ok(git(t.main, 'rev-parse', '--verify', 'refs/remotes/origin/b'));
  const b = byId(t.state(), 'b');
  assert.equal(b.next.step, 'worktree');
  assert.deepEqual(b.next.command, ['git', 'worktree', 'add', '--track', '-b', 'b', t.wtPath('b'), 'origin/b']);
});

test('conduct: a change folder on origin/main gives worktree -b <id> <path> origin/main', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']), changes: { b: { 'proposal.md': PROPOSAL } } });
  const b = byId(t.state(), 'b');
  assert.equal(b.next.step, 'worktree');
  assert.deepEqual(b.next.command, ['git', 'worktree', 'add', '-b', 'b', t.wtPath('b'), 'origin/main']);
});

test('conduct: nothing at all gives create', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const b = byId(t.state(), 'b');
  assert.deepEqual(planStep(b), ['create', 'owner']);
  assert.equal(b.worktree, t.wtPath('b'));
});

test('conduct: a prunable worktree entry is ignored', (ctx) => {
  realGit(ctx);
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const wt = t.addWt('b');
  rmSync(wt, { recursive: true, force: true });
  assert.match(git(t.main, 'worktree', 'list', '--porcelain'), /prunable/);
  const b = byId(t.state(), 'b');
  assert.equal(b.next.step, 'worktree', 'the entry is not reused');
});

test('conduct: the creation path is <main>/.claude/worktrees/<id> when run from a linked worktree', (ctx) => {
  realGit(ctx);
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b', '- [ ] c']) });
  const c = t.addWt('c');
  const res = t.state({}, c);
  assert.equal(byId(res, 'b').worktree, join(t.main, '.claude', 'worktrees', 'b'));
  assert.equal(byId(res, 'c').worktree, c);
});

// ---------------------------------------------------------------- planning rows C1, C2, P-1..P-5 (task 2.3)

test('conduct: devkit: no requirements.md is a grill for the owner', () => {
  const t = oneChange(' - a big thing\n  with notes');
  const b = t.addWt('b');
  writeChange(b, 'b', { '.openspec.yaml': 'schema: devkit\n' });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['grill', 'owner']);
  assert.equal(c.next.askable, true);
  assert.equal(c.next.text, 'a big thing');
  assert.equal(c.next.notes, 'with notes');
  assert.equal(c.state, 'waiting for the owner: grill');
});

test('conduct: devkit: requirements.md but no design.md is a plan for change-planner with the requirements path', () => {
  const t = oneChange();
  const b = t.addWt('b');
  planFiles(b, 'b', { schema: 'devkit' });
  rmSync(cf(b, 'b', 'design.md'));
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['plan', 'subagent']);
  assert.equal(c.next.agent, 'devkit-core:change-planner');
  assert.equal(c.next.request, cf(b, 'b', 'requirements.md'));
  assert.deepEqual(c.next.missing, ['design.md']);
  assert.equal(c.state, 'ready to run: plan');
});

test('conduct: devkit: all plan files and no readiness.md is a readiness review; a readiness older than tasks.md by more than 2 s is too', () => {
  const t = oneChange();
  const b = t.addWt('b');
  planFiles(b, 'b', { schema: 'devkit' });
  let c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['readiness', 'subagent']);
  assert.equal(c.next.agent, 'devkit-core:plan-readiness-reviewer');
  planFiles(b, 'b', { schema: 'devkit', readiness: 'APPROVED' });
  at(cf(b, 'b', 'tasks.md'), T0 + 5 + 3);
  c = byId(t.state(), 'b');
  assert.equal(c.next.step, 'readiness', 'tasks.md is 3 s newer');
  at(cf(b, 'b', 'tasks.md'), T0 + 5 + 1);
  assert.notEqual(byId(t.state(), 'b').next.step, 'readiness', 'within the 2 s tolerance');
});

test('conduct: devkit: NEEDS-REVISION is revise-plan with readiness.md as findings; BLOCKED waits for the owner', () => {
  const t = oneChange();
  const b = t.addWt('b');
  planFiles(b, 'b', { schema: 'devkit', readiness: 'NEEDS-REVISION' });
  let c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['revise-plan', 'subagent']);
  assert.equal(c.next.agent, 'devkit-core:change-planner');
  assert.equal(c.next.findings, cf(b, 'b', 'readiness.md'));
  planFiles(b, 'b', { schema: 'devkit', readiness: 'BLOCKED' });
  c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['stop-readiness-blocked', 'owner']);
  assert.equal(c.next.askable, false);
  assert.equal(c.state, 'waiting for the owner: readiness BLOCKED');
});

test('conduct: devkit: APPROVED without approval.md asks the owner to approve; with a current approval it goes to delivery', () => {
  const t = oneChange();
  const b = t.addWt('b');
  planFiles(b, 'b', { schema: 'devkit', readiness: 'APPROVED' });
  let c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['approve', 'owner']);
  assert.equal(c.next.askable, true);
  assert.equal(c.next.readiness, hashOf(cf(b, 'b', 'readiness.md')));
  assert.match(c.next.file, /openspec\/changes\/b\/approval\.md$/);
  planFiles(b, 'b', { schema: 'devkit', readiness: 'APPROVED', approved: true });
  c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['implement', 'subagent']);
  assert.equal(c.next.agent, 'devkit-core:tdd-implementer');
  assert.equal(c.deliver.next.step, 'implement');
});

test('conduct: every new change asks the schema as an askable owner row, with proposedSchema and reason (AC-1)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x',
    '- [ ] contract - changes the public contract of the checker',
    '- [ ] docs-only - docs: fix a typo in the getting started',
    '- [ ] bare',
  ]) });
  const res = t.state();
  const [contract, docs, bare] = ['contract', 'docs-only', 'bare'].map((id) => byId(res, id));
  for (const c of [contract, docs, bare]) {
    assert.deepEqual(planStep(c), ['create', 'owner']);
    assert.equal(c.next.askable, true);
    assert.ok(c.next.reason.length > 0);
    assert.equal(c.state, 'waiting for the owner: schema');
  }
  assert.equal(contract.next.proposedSchema, 'devkit');
  assert.match(contract.next.reason, /public contract/);
  assert.equal(docs.next.proposedSchema, 'devkit-lite');
  assert.equal(bare.next.proposedSchema, 'devkit');
  assert.equal(bare.next.text, '');
  assert.equal(bare.next.notes, '');
});

test('conduct: a worktree with no change folder gives new-change, askable, with proposedSchema and the openspec command', () => {
  const t = oneChange(' - docs: a small fix');
  t.addWt('b');
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['new-change', 'owner']);
  assert.equal(c.next.askable, true);
  assert.equal(c.next.proposedSchema, 'devkit-lite');
  assert.match(c.next.command, /^openspec new change b --schema /);
});

test('conduct: devkit-lite: with its requirements written, proposal and tasks go straight to delivery; the grill is its only owner row (AC-4)', () => {
  const t = oneChange();
  const b = t.addWt('b');
  planFiles(b, 'b');
  assert.deepEqual(planStep(byId(t.state(), 'b')), ['implement', 'subagent']);
  rmSync(cf(b, 'b', 'requirements.md'));
  assert.deepEqual(planStep(byId(t.state(), 'b')), ['grill', 'owner']);
  writeChange(b, 'b', { 'requirements.md': '# Requirements\n' });
  rmSync(cf(b, 'b', 'tasks.md'));
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['plan', 'subagent']);
  assert.deepEqual(c.next.missing, ['tasks.md']);
  assert.equal(c.next.text, '');
  assert.ok(!['grill', 'approve', 'readiness'].includes(c.next.step));
});

test('conduct: a ticked task skips every planning row', () => {
  const t = oneChange();
  const b = t.addWt('b');
  writeChange(b, 'b', { '.openspec.yaml': 'schema: devkit\n', 'tasks.md': '# Tasks\n\n## 1. First\n- [x] 1.1 code\n- [ ] 1.2 more\n' });
  const c = byId(t.state(), 'b');
  assert.ok(!['grill', 'plan', 'readiness', 'approve', 'revise-plan'].includes(c.next.step), c.next.step);
  assert.ok(c.deliver, 'delivery was asked');
});

test('conduct: planningStep is pure: it reads the facts it is given', () => {
  const base = { id: 'x', worktree: '/w', schema: 'devkit-lite', hasFolder: true, started: false, planArtifacts: ['proposal.md', 'tasks.md'], missingArtifacts: [], text: '', notes: '' };
  assert.equal(planningStep(base), null, 'nothing to plan: delivery');
  assert.equal(planningStep({ ...base, missingArtifacts: ['tasks.md'] }).step, 'plan');
  assert.equal(planningStep({ ...base, started: true, missingArtifacts: ['tasks.md'] }), null);
});

// ---------------------------------------------------------------- dependency rows D-1..D-5 (task 2.4)

test('conduct: B (after: A): early planning rows still come up while A is unticked, then B waits on A and never implements (AC-3)', () => {
  const t = roundRepo({ roadmap: DEPS });
  const b = t.addWt('b');
  writeChange(b, 'b', { '.openspec.yaml': 'schema: devkit\n' });
  assert.equal(byId(t.state(), 'b').next.step, 'grill');
  writeChange(b, 'b', { 'requirements.md': '# R\n' });
  assert.equal(byId(t.state(), 'b').next.step, 'plan');
  planFiles(b, 'b', { schema: 'devkit' });
  assert.equal(byId(t.state(), 'b').next.step, 'readiness');
  planFiles(b, 'b', { schema: 'devkit', readiness: 'APPROVED' });
  assert.equal(byId(t.state(), 'b').next.step, 'approve');
  planFiles(b, 'b', { schema: 'devkit', readiness: 'APPROVED', approved: true });
  const c = byId(t.state(), 'b');
  assert.equal(c.state, 'waiting on a');
  assert.notEqual(c.next.step, 'implement');
  assert.equal(c.next.actor, 'none');
});

test('conduct: after A\'s tick lands on origin/main, B\'s worktree without the tick gives rebase; after the rebase, audit', () => {
  const t = roundRepo({ roadmap: DEPS });
  const b = t.addWt('b');
  planFiles(b, 'b');
  t.commitOrigin({ 'openspec/roadmap.md': TICKED_A }, 'tick a');
  let c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['rebase', 'main']);
  assert.deepEqual(c.next.command, ['git', '-C', b, 'rebase', '--autostash', 'origin/main']);
  git(b, 'rebase', '--autostash', 'origin/main');
  c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['audit', 'subagent']);
  assert.equal(c.next.agent, 'devkit-core:plan-reality-auditor');
  assert.equal(c.next.base, t.originSha());
});

test('conduct: audit.md ACCURATE with a Base that has the tick goes to delivery', () => {
  const { t, b } = rebased();
  auditMd(t, b, 'ACCURATE');
  assert.deepEqual(planStep(byId(t.state(), 'b')), ['implement', 'subagent']);
});

test('conduct: an audit whose Base lacks the tick, or older than a plan file by more than 2 s, is audited again', () => {
  const { t, b } = rebased();
  auditMd(t, b, 'ACCURATE', git(t.main, 'rev-parse', 'origin/main~1'));
  assert.equal(byId(t.state(), 'b').next.step, 'audit', 'Base before the tick');
  auditMd(t, b, 'ACCURATE');
  at(cf(b, 'b', 'tasks.md'), T0 + 100 + 3);
  assert.equal(byId(t.state(), 'b').next.step, 'audit', 'a plan file is newer');
});

test('conduct: OUTDATED is revise-plan with audit.md as findings; once a plan file is touched, devkit B gives readiness, then approve, then audit', () => {
  const t = roundRepo({ roadmap: DEPS });
  const b = t.addWt('b');
  planFiles(b, 'b', { schema: 'devkit', readiness: 'APPROVED', approved: true });
  t.commitOrigin({ 'openspec/roadmap.md': TICKED_A }, 'tick a');
  git(b, 'rebase', '--autostash', 'origin/main');
  auditMd(t, b, 'OUTDATED');
  let c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['revise-plan', 'subagent']);
  assert.equal(c.next.findings, cf(b, 'b', 'audit.md'));
  // the planner revises design.md
  writeFileSync(cf(b, 'b', 'design.md'), '# Design\n\nrevised\n');
  at(cf(b, 'b', 'design.md'), T0 + 200);
  assert.equal(byId(t.state(), 'b').next.step, 'readiness');
  // the reviewer rewrites readiness.md
  writeFileSync(cf(b, 'b', 'readiness.md'), '# Readiness\n\n- Status: APPROVED\n- Round: 2\n');
  at(cf(b, 'b', 'readiness.md'), T0 + 205);
  assert.equal(byId(t.state(), 'b').next.step, 'approve', 'the hash changed');
  writeFileSync(cf(b, 'b', 'approval.md'), `# Plan approval: b\n\n- Status: APPROVED\n- Readiness: ${hashOf(cf(b, 'b', 'readiness.md'))}\n- Date: 2026-11-09\n- Owner's words: "ok"\n`);
  at(cf(b, 'b', 'approval.md'), T0 + 206);
  assert.equal(byId(t.state(), 'b').next.step, 'audit');
});

test('conduct: UNVERIFIABLE waits for the owner', () => {
  const { t, b } = rebased();
  auditMd(t, b, 'UNVERIFIABLE');
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['stop-audit-unverifiable', 'owner']);
  assert.equal(c.next.askable, false);
  assert.equal(c.state, 'waiting for the owner: plan audit UNVERIFIABLE');
});

test('conduct: a rebase left in progress is blocked, and the worktree is still found', (ctx) => {
  realGit(ctx);
  const t = roundRepo({ roadmap: DEPS, files: { 'src/x.txt': 'base\n' } });
  const b = t.addWt('b');
  planFiles(b, 'b');
  put(b, { 'src/x.txt': 'from b\n' });
  commitAll(b, 'b edits x');
  t.commitOrigin({ 'openspec/roadmap.md': TICKED_A, 'src/x.txt': 'from origin\n' }, 'tick a and edit x');
  assert.throws(() => git(b, 'rebase', 'origin/main'));
  const c = byId(t.state(), 'b');
  assert.equal(c.worktree, b);
  assert.match(c.state, /^blocked: rebase of b stopped/);
  assert.equal(c.next.step, 'blocked');
});

test('conduct: dependencyStep: rows over the facts it is given', () => {
  const f = { id: 'b', worktree: '/w', after: ['a'], ticked: new Set(), headTicked: new Set(), audit: null, started: false };
  assert.deepEqual([dependencyStep(f).step, dependencyStep(f).ids], ['wait-dependencies', ['a']]);
  assert.equal(dependencyStep({ ...f, ticked: new Set(['a']) }).step, 'rebase');
  assert.equal(dependencyStep({ ...f, ticked: new Set(['a']), headTicked: new Set(['a']) }).step, 'audit');
  assert.equal(dependencyStep({ ...f, after: [] }), null);
  assert.equal(dependencyStep({ ...f, started: true }), null);
});

// ---------------------------------------------------------------- delivery mapping (task 2.5)

test('conduct: DEVKIT_BRANCH in the parent env does not change a worktree\'s selection', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const b = t.addWt('b');
  planFiles(b, 'b');
  const leaked = { ...cleanEnv, DEVKIT_BRANCH: 'other', DEVKIT_CHANGE: 'other', GITHUB_HEAD_REF: 'other' };
  const res = conductState(t.main, { env: leaked, ghFor: t.ghFor });
  assert.equal(byId(res, 'b').next.step, 'implement');
});

test('conduct: a deliver-check error in one worktree blocks that change while another still gets its row', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b', '- [ ] c']) });
  const b = t.addWt('b');
  const c = t.addWt('c');
  planFiles(b, 'b');
  planFiles(c, 'c');
  put(b, { 'openspec/config.yaml': 'schema: devkit-lite\nmerge_method: bogus\n' });
  const res = t.state();
  assert.match(byId(res, 'b').state, /^blocked: .*merge_method/);
  assert.equal(byId(res, 'b').next.actor, 'stop');
  assert.equal(byId(res, 'c').next.step, 'implement');
  assert.deepEqual(res.dispatch, ['c']);
});

// ---------------------------------------------------------------- the three overrides (task 2.6)

// ---- the same on an archive PR (P3b, P3c)

// ---- archives are serialized (override 3)

// `id` merged and answered, still active on its own branch: its next step is archive.
function atArchive(t, id) {
  const wt = t.addWt(id);
  writeChange(wt, id, { '.openspec.yaml': 'schema: devkit-lite\n', 'proposal.md': PROPOSAL, 'tasks.md': '# Tasks\n\n## 1. First\n- [x] 1.1 code\n', 'retro.md': RETRO_NONE });
  commitAll(wt, `${id} work`);
  const g = t.ghAt(wt);
  g.set('pr-view', { stdout: prJson(id, { state: 'MERGED', headRefOid: headOf(wt) }) });
  archiveGh(t, wt, id, []);
  return wt;
}

test('conduct: with another change\'s archive PR open, a change at archive waits on it, and its retro is not held (override 3)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] a', '- [ ] b', '- [ ] c']), config: CONFIG });
  // a: archive branch, folder moved, its archive PR open
  const aw = t.addWt('a-archive', { branch: 'chore/archive-a' });
  put(aw, { 'openspec/changes/archive/2026-11-09-a/retro.md': RETRO_NONE, 'openspec/changes/archive/2026-11-09-a/.openspec.yaml': 'schema: devkit-lite\n' });
  commitAll(aw, 'archive a');
  archiveGh(t, aw, 'a', [ARCHIVE_PR({ headRefOid: headOf(aw) })]);
  // b: at archive
  atArchive(t, 'b');
  let res = t.state();
  assert.equal(byId(res, 'b').deliver.next.step, 'archive');
  assert.equal(byId(res, 'b').state, 'waiting on a (archive)');
  assert.equal(byId(res, 'b').next.actor, 'none');
  // c: at retro (no retro.md yet): not held
  const cw = t.addWt('c');
  writeChange(cw, 'c', { '.openspec.yaml': 'schema: devkit-lite\n', 'proposal.md': PROPOSAL, 'tasks.md': '# Tasks\n\n## 1. First\n- [x] 1.1 code\n' });
  commitAll(cw, 'c work');
  t.ghAt(cw).set('pr-view', { stdout: prJson('c', { state: 'MERGED', headRefOid: headOf(cw) }) });
  archiveGh(t, cw, 'c', []);
  res = t.state();
  assert.equal(byId(res, 'c').next.step, 'retro');
  assert.equal(byId(res, 'c').state, 'ready to run: retro');
});

test('conduct: two changes at archive: the first in roadmap order keeps it, the second waits on it', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] a', '- [ ] b']) });
  atArchive(t, 'a');
  atArchive(t, 'b');
  const res = t.state();
  assert.equal(byId(res, 'a').next.step, 'archive');
  assert.equal(byId(res, 'b').state, 'waiting on a (archive)');
});

// ---------------------------------------------------------------- dispatch, owner, github, stopped, end (task 2.7)

test('conduct: two independent changes at implement and plan are both dispatched, each in its own worktree on its own branch (AC-2)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] a', '- [ ] b']) });
  planFiles(t.addWt('a'), 'a');
  const b = t.addWt('b');
  planFiles(b, 'b');
  rmSync(cf(b, 'b', 'tasks.md'));
  const res = t.state();
  assert.deepEqual(res.dispatch, ['a', 'b']);
  assert.deepEqual(res.changes.map((c) => [c.id, c.next.step, c.branch]), [['a', 'implement', 'a'], ['b', 'plan', 'b']]);
  assert.notEqual(byId(res, 'a').worktree, byId(res, 'b').worktree);
  assert.equal(res.end, false);
});

test('conduct: four runnable changes give three in dispatch; with --busy x it gives two and x is running', () => {
  const t = lites(['a', 'b', 'c', 'd']);
  let res = t.state();
  assert.deepEqual(res.dispatch, ['a', 'b', 'c']);
  res = t.state({ busy: ['a'] });
  assert.deepEqual(res.dispatch, ['b', 'c']);
  assert.equal(byId(res, 'a').state, 'running');
  assert.deepEqual(res.busy, ['a']);
  assert.equal(res.end, false);
  assert.deepEqual(selectDispatch([{ id: 'x', next: { actor: 'subagent' } }, { id: 'y', next: { actor: 'review' } }], ['z', 'w', 'v']), []);
});

test('conduct: main steps are not capped by the three-at-a-time limit', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'];
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', ...ids.map((i) => `- [ ] ${i}`)]) });
  for (const id of ids) git(t.main, 'branch', id, 'origin/main');
  const res = t.state();
  assert.ok(res.changes.every((c) => c.next.step === 'worktree'));
  assert.deepEqual(res.dispatch, ids);
});

function fiveKinds() {
  const t = roundRepo({
    roadmap: roadmapOf(['Round 1: x', '- [ ] done', '- [ ] dep (after: blk)', '- [ ] own', '- [ ] gh', '- [ ] blk']),
    config: CONFIG,
  });
  // done: the change PR is merged and the default branch lists the archived folder
  const d = t.addWt('done');
  writeChange(d, 'done', { '.openspec.yaml': 'schema: devkit-lite\n', 'proposal.md': PROPOSAL, 'tasks.md': '# Tasks\n\n## 1. First\n- [x] 1.1 code\n' });
  commitAll(d, 'done work');
  t.ghAt(d).set('pr-view', { stdout: prJson('done', { state: 'MERGED', headRefOid: headOf(d) }) });
  archiveGh(t, d, 'done', [], { onDefault: 'archived' });
  // dep waits on blk
  planFiles(t.addWt('dep'), 'dep');
  // own: readiness BLOCKED
  planFiles(t.addWt('own'), 'own', { schema: 'devkit', readiness: 'BLOCKED' });
  // gh: ready, checks pending
  const g = t.addWt('gh');
  readyChange(g, 'gh');
  openPr(t, g, 'gh');
  t.ghAt(g).set('pr-checks', { exit: 8, stdout: [check('build', 'pass'), check('e2e', 'pending')] });
  // blk: a broken config in its worktree
  const b = t.addWt('blk');
  planFiles(b, 'blk');
  put(b, { 'openspec/config.yaml': 'schema: devkit-lite\nmerge_method: bogus\n' });
  return t;
}

test('conduct: a round with one change of each kind at end gives exactly one of the five AC-7 forms per change', () => {
  const res = fiveKinds().state();
  const forms = [/^archived$/, /^waiting on [\w, -]+$/, /^waiting for the owner: .+/, /^waiting on GitHub: .+/, /^blocked: .+/];
  const states = Object.fromEntries(res.changes.map((c) => [c.id, c.state]));
  assert.equal(states.done, 'archived');
  assert.equal(states.dep, 'waiting on blk');
  assert.equal(states.own, 'waiting for the owner: readiness BLOCKED');
  assert.equal(states.gh, 'waiting on GitHub: checks');
  assert.match(states.blk, /^blocked: /);
  for (const c of res.changes) assert.equal(forms.filter((f) => f.test(c.state)).length, 1, `${c.id}: ${c.state}`);
  assert.equal(res.end, true);
  assert.deepEqual([res.dispatch, res.owner, res.github, res.stopped], [[], [], ['gh'], ['blk']]);
});

test('conduct: A blocked makes B (after: A) read waiting on A while independent C is dispatched (AC-7)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] a', '- [ ] b (after: a)', '- [ ] c']) });
  const a = t.addWt('a');
  planFiles(a, 'a');
  put(a, { 'openspec/config.yaml': 'schema: devkit-lite\nmerge_method: bogus\n' });
  planFiles(t.addWt('b'), 'b');
  planFiles(t.addWt('c'), 'c');
  const res = t.state();
  assert.match(byId(res, 'a').state, /^blocked/);
  assert.equal(byId(res, 'b').state, 'waiting on a');
  assert.deepEqual(res.dispatch, ['c']);
});

// ---------------------------------------------------------------- watch (task 2.8)

test('conduct: --watch returns when a per-call fixture flips the checks, and at the cap with watch.timedOut', () => {
  let { t } = waitingOnChecks(3);
  let res = conductState(t.main, { env: watchEnv, ghFor: t.ghFor, watch: FLIP_CAP });
  assert.equal(res.watch.timedOut, false);
  assert.equal(res.watch.minutes, FLIP_CAP);
  assert.equal(byId(res, 'b').next.step, 'ready', 'the report is recomputed');
  ({ t } = waitingOnChecks());
  const started = Date.now();
  res = conductState(t.main, { env: watchEnv, ghFor: t.ghFor, watch: 0.01 });
  assert.equal(res.watch.timedOut, true);
  assert.ok(Date.now() - started < 20000);
  assert.equal(byId(res, 'b').next.step, 'wait-checks');
});

test('conduct: --watch on a result that is not at end does not wait', () => {
  const t = lites(['a']);
  const res = conductState(t.main, { env: watchEnv, ghFor: t.ghFor, watch: 0.01 });
  assert.equal(res.watch, undefined);
  assert.equal(res.end, false);
});

// ---------------------------------------------------------------- CLI and JSON (task 2.9)

test('conduct: --json prints version 2 with the D2 fields, no wake and a sessionPrefix per change', () => {
  const t = lites(['a', 'b']);
  const r = cli(t, ['--json']);
  assert.equal(r.code, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.equal(j.version, 2);
  for (const k of ['base', 'mode', 'change', 'round', 'startedAt', 'skipped', 'roadmapDone', 'changes', 'dispatch', 'owner', 'github', 'stopped', 'busy', 'end']) assert.ok(k in j, k);
  assert.deepEqual([j.mode, j.change], ['round', null]);
  assert.ok(!('wake' in j), 'wake is removed');
  for (const c of j.changes) assert.equal(c.sessionPrefix, `${c.id}-p`);
  assert.deepEqual(Object.keys(j.changes[0]).sort(), ['after', 'base', 'branch', 'deliver', 'id', 'next', 'notes', 'round', 'schema', 'sessionPrefix', 'state', 'text', 'unfinished', 'worktree']);
  for (const c of j.changes) assert.equal(c.unfinished, null, 'a clean worktree has nothing unfinished');
  for (const k of ['step', 'actor', 'reason']) assert.ok(k in j.changes[0].next, k);
  assert.deepEqual(j.dispatch, ['a', 'b']);
});

test('conduct: human output has one line per change, then dispatch, owner and github', () => {
  const t = lites(['a', 'b']);
  const r = cli(t, []);
  assert.equal(r.code, 0);
  const lines = r.stdout.trimEnd().split('\n');
  assert.deepEqual(lines.slice(0, 2), ['a: ready to run: implement', 'b: ready to run: implement']);
  assert.deepEqual(lines.slice(2).map((l) => l.split(':')[0]), ['dispatch', 'owner', 'github']);
  assert.equal(lines[2], 'dispatch: a, b');
});

test('conduct: --busy and --round are read from the command line', () => {
  const t = lites(['a', 'b']);
  const j = JSON.parse(cli(t, ['--json', '--busy', 'a,b']).stdout);
  assert.deepEqual([j.busy, j.dispatch], [['a', 'b'], []]);
  assert.equal(j.changes[0].state, 'running');
  assert.equal(JSON.parse(cli(t, ['--json', '--round', '1']).stdout).startedAt, 1);
});

test('conduct: exit 3 for no openspec/, an unreadable default branch, a missing origin/<base>, an unknown option and --round out of range', () => {
  const t = lites(['a']);
  const none = tmpFolder('devkit-none-');
  assert.equal(cli(t, ['--json'], { cwd: none }).code, 3);
  t.ghAt(t.main).set('api-GET-repos__owner___repo_', { exit: 1, stderr: 'gh: Not Found (HTTP 404)\n' });
  let r = cli(t, ['--json']);
  assert.equal(r.code, 3);
  assert.match(JSON.parse(r.stdout).error, /default branch/);
  const lone = gitRepo({ files: { 'openspec/roadmap.md': '## R\n- [ ] a\n' } });
  const l = roundRepo({ roadmap: '## R\n- [ ] a\n' });
  git(l.main, 'remote', 'remove', 'origin');
  r = cli(l, []);
  assert.equal(r.code, 3);
  assert.match(r.stderr, /git fetch origin main/);
  assert.ok(lone);
  assert.equal(cli(t, ['--bogus']).code, 3);
  t.ghAt(t.main).set('api-GET-repos__owner___repo_', { stdout: { default_branch: 'main' } });
  r = cli(t, ['--round', '9']);
  assert.equal(r.code, 3);
  assert.match(r.stderr, /round 9/);
});

test('conduct: the checker never writes: status, refs and worktrees are unchanged after a run', (ctx) => {
  realGit(ctx);
  const { t } = waitingOnChecks();
  const snapshot = () => [git(t.main, 'status', '--porcelain'), git(t.main, 'for-each-ref'), git(t.main, 'worktree', 'list', '--porcelain'),
    git(t.wtPath('b'), 'status', '--porcelain')].join('\n--\n');
  const before = snapshot();
  const refs = readdirSync(join(t.main, '.git', 'refs'), { recursive: true }).sort().join(',');
  assert.equal(cli(t, ['--json']).code, 0);
  assert.equal(snapshot(), before);
  assert.equal(readdirSync(join(t.main, '.git', 'refs'), { recursive: true }).sort().join(','), refs);
});
