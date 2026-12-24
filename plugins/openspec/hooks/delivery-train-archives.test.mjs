// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs
// delivery-train.test.mjs, part 2 of 4 (fast-suite D-6): its sections "AC-5, the tasks item (half)" to "P8 the bisection", lines 1092 to 1531 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in delivery-train-fixtures.mjs.
// The header of the file before the split: delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 1 of 2 (suite-speed D-11; the other part is delivery-train-after.test.mjs).
// Tests of the setting, the join (`release-merge.mjs --merge`), the roadmap tick, the train record, the train facts, boarding, the bisection, the departure scenarios and the rows of `next`. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `. What the two parts share is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { put, commitAll, roundRepo } from './test-fixtures.mjs';
import { tmpFolder } from './test-tmp.mjs';
import { deliveryRow, actorOf } from './delivery-row.mjs';
import * as deliver from './deliver-check.mjs';
import { MESSAGES, render, decide, exitCodeOf, gateOf, unfinished } from './change-loop.mjs';
import {
  trainEnv, git, SUITE, H, projectConfig, WORKFLOW, PROPOSAL, GREEN, PENDING, PARTS, project, addChange, SPEC, train,
  roadmapOfIds, addArchive, depEnv, noScratch,
} from './delivery-train-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- AC-5, the tasks item (half)

const GATE_TASKS = `# Tasks\n\n## 1. Phase\n\n- [x] 1.1 code\n- [x] 1.2 Gate: \`${SUITE}\`\n`;

test('delivery-train AC-5: the tasks item skips the parts of the train and says how many the train proves', (t) => {
  realGit(t);
  const root = project().t.main;
  const dir = join(root, 'openspec', 'changes', 'g');
  put(root, { 'openspec/changes/g/tasks.md': GATE_TASKS, 'openspec/changes/g/evidence.md': `Commit: ${git(root, 'rev-parse', 'HEAD')}\n\n| gate | command | result |\n|---|---|---|\n| 1.2 | \`${PARTS[0]}\` | pass: green |\n` });
  assert.ok(dir);
  const none = deliver.tasksItem(root, 'g', deliver.gitFacts(root));
  assert.equal(none.status, 'open');
  assert.deepEqual(none.details.missingGates, [PARTS[1]], 'without the train the second part needs a row');
  const item = deliver.tasksItem(root, 'g', deliver.gitFacts(root), { trainParts: [PARTS[1]] });
  assert.equal(item.status, 'met');
  assert.deepEqual(item.details.trainParts, [PARTS[1]]);
  assert.match(item.reason, /1 proven by the train/);
  assert.deepEqual(item.details.missingGates, []);
});

test('delivery-train AC-5: a part the train does not run still needs its row, and a train row ending in train: is no pass', (t) => {
  realGit(t);
  const root = project().t.main;
  put(root, { 'openspec/changes/g/tasks.md': GATE_TASKS, 'openspec/changes/g/evidence.md': `Commit: ${git(root, 'rev-parse', 'HEAD')}\n\n| gate | command | result |\n|---|---|---|\n| 1.2 | \`${PARTS[0]}\` | pass: green |\n| 1.2 | \`${PARTS[1]}\` | train: proven by the train record |\n` });
  const none = deliver.tasksItem(root, 'g', deliver.gitFacts(root));
  assert.equal(none.status, 'open', 'the train: cell is never a pass');
  assert.deepEqual(none.details.missingGates, [PARTS[1]]);
  const other = deliver.tasksItem(root, 'g', deliver.gitFacts(root), { trainParts: ['npm run something-else'] });
  assert.deepEqual(other.details.missingGates, [PARTS[1]]);
  assert.deepEqual(other.details.trainParts, []);
  const both = deliver.tasksItem(root, 'g', deliver.gitFacts(root), { trainParts: PARTS });
  assert.equal(both.status, 'met');
  assert.deepEqual(both.details.trainParts, [PARTS[1]], 'a train part that has its pass row is not skipped, so it is not listed');
});

test('delivery-train AC-5: collectState passes the train parts to the tasks item, and a project without the key does not', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat', { tasks: GATE_TASKS, gates: [PARTS[0]] });
  const on = p.state('feat');
  assert.equal(on.items[0].status, 'met');
  assert.deepEqual(on.items[0].details.trainParts, [PARTS[1]]);
  const off = project({ train: null });
  addChange(off, 'feat', { tasks: GATE_TASKS, gates: [PARTS[0]] });
  const state = off.state('feat');
  assert.equal(state.items[0].status, 'open');
  assert.deepEqual(state.items[0].details.missingGates, [PARTS[1]]);
  assert.equal('trainParts' in state.items[0].details, false);
  assert.equal(deliver.nextStep(state).step, 'verify');
});

// Invariant: the selective gate part is not a part of the train's whole-suite command, so it needs its own pass row; the check part is the train's.
// Layer: the tasks item (`tasksItem`). Suite: delivery-train.test.mjs.
test('selective-tests-by-map-2 AC-6: a gate naming the selective command needs its own row, and the train still proves the check part', (t) => {
  realGit(t);
  const SELECTIVE = 'node scripts/test-suite.mjs --own-files';
  const gate = `${SELECTIVE} && ${PARTS[1]}`;
  const tasks = `# Tasks\n\n## 1. Phase\n\n- [x] 1.1 code\n- [x] 1.2 Gate: \`${gate}\`\n`;
  const root = project().t.main;
  const evidence = (rows) => `Commit: ${git(root, 'rev-parse', 'HEAD')}\n\n| gate | command | result |\n|---|---|---|\n${rows}`;
  put(root, { 'openspec/changes/g/tasks.md': tasks, 'openspec/changes/g/evidence.md': evidence('') });
  const none = deliver.tasksItem(root, 'g', deliver.gitFacts(root), { trainParts: PARTS });
  assert.equal(none.status, 'open');
  assert.deepEqual(none.details.missingGates, [SELECTIVE], 'the selective part is not a train part, so it is listed');
  assert.deepEqual(none.details.trainParts, [PARTS[1]], 'the check part is the train\'s');
  put(root, { 'openspec/changes/g/evidence.md': evidence(`| 1.2 | \`${SELECTIVE}\` | pass: selected 2 test files, suite: 2 files, 20 tests, 20 pass |\n`) });
  const item = deliver.tasksItem(root, 'g', deliver.gitFacts(root), { trainParts: PARTS });
  assert.equal(item.status, 'met');
  assert.deepEqual(item.details.missingGates, []);
});

// ---------------------------------------------------------------- the archive rows A1-A5 (P3), pure

const URL = (n) => `https://github.com/o/r/pull/${n}`;
const metItem = (id, name, details = {}) => ({ id, name, status: 'met', reason: `item ${id} met`, details });

// A state after the merge in a train project: the change archived in this checkout, its archive pull request open and clean.
function archiveState({ pr = {}, train = {}, ship = 'merge', retro = {} } = {}) {
  return {
    id: 'gamma', schema: 'devkit-lite', ship, mergeMethod: 'squash', branch: 'chore/archive-gamma', head: H('a'), dirty: [], mergedLeft: null, setup: { ok: true, missing: [] },
    pr: { number: 5, url: URL(5), state: 'MERGED', headRefOid: H('a'), mergeable: null },
    items: [metItem(1, 'tasks'), metItem(2, 'reviews'), metItem(3, 'findings'), metItem(4, 'acceptance'), metItem(5, 'pr', { pr: { number: 5, url: URL(5) }, merged: true }), metItem(6, 'checks'), metItem(7, 'conversation'), metItem(8, 'body')],
    archive: {
      branch: 'chore/archive-gamma', base: 'main', onDefault: 'active', changePr: { number: 5, url: URL(5) }, local: 'archived', folder: '2026-11-23-gamma',
      retro: { exists: true, readable: true, proposals: [], ...retro }, roadmap: { listed: true, ticked: true, line: '- [x] gamma' }, branchExists: true, dirty: [], waitingFor: null, changed: { paths: [] },
      pr: { number: 30, url: URL(30), state: 'OPEN', mergeable: 'MERGEABLE', autoMerge: false, mergeStateStatus: 'CLEAN', headRefOid: H('a'), headRel: 'same', checks: { failing: [], pending: [], error: null }, ...pr },
    },
    train: { suite: SUITE, parts: PARTS, kind: 'archive', records: [], onTrain: null, carried: null, left: null, ...train },
  };
}
const LEFT = (over = {}) => ({ n: 4, number: 40, state: 'OPEN', why: 'conflict', detail: '`openspec/specs/x/spec.md`', failure: null, ...over });

test('delivery-train P3 A5: an open archive pull request that passes its checks boards, in trunk-auto and in trunk', () => {
  for (const ship of ['merge', 'pr']) {
    const next = deliver.nextStep(archiveState({ ship }));
    assert.equal(next.step, 'boarded', ship);
  }
});

test('delivery-train P3 A5: pending checks board an archive, and a failing check does not', () => {
  assert.equal(deliver.nextStep(archiveState({ pr: { checks: { failing: [], pending: ['check'], error: null } } })).step, 'boarded');
  const failing = deliver.nextStep(archiveState({ pr: { checks: { failing: [{ name: 'check', link: 'https://ci/check' }], pending: [], error: null } } }));
  assert.deepEqual([failing.step, failing.archiveStep], ['stop-archive', 'archive-pr']);
});

test('delivery-train P3 A4: an archive on an open train ends on GitHub naming it', () => {
  const next = deliver.nextStep(archiveState({ train: { onTrain: { n: 4, number: 40, url: URL(40) } } }));
  assert.deepEqual([next.step, next.number, next.train], ['on-train', 40, 4]);
});

test('delivery-train P3 A1: an archive left while its train is open waits on GitHub and is never boarded', () => {
  const next = deliver.nextStep(archiveState({ train: { left: LEFT() } }));
  assert.deepEqual([next.step, next.number, next.train], ['wait-train', 40, 4]);
});

test('delivery-train P3 A2: an archive left on a red train stops for the owner naming the train and the failure', () => {
  for (const state of ['MERGED', 'CLOSED']) {
    const next = deliver.nextStep(archiveState({ train: { left: LEFT({ why: 'red', state, detail: 'Failure of `gamma`, below', failure: 'not ok 3 - spec' }) } }));
    assert.deepEqual([next.step, next.archiveStep], ['stop-archive', 'train-left'], state);
    assert.match(next.reason, /train 4/);
    assert.match(next.reason, /not ok 3 - spec/);
  }
});

test('delivery-train P3 A3: an archive left for a conflict on a train that ended rejoins with the paths', () => {
  const next = deliver.nextStep(archiveState({ train: { left: LEFT({ state: 'MERGED', detail: '`openspec/specs/x/spec.md`, `openspec/roadmap.md`' }) } }));
  assert.equal(next.step, 'rejoin-archive');
  assert.deepEqual([next.number, next.branch, next.base, next.train], [30, 'chore/archive-gamma', 'main', 4]);
  assert.deepEqual(next.paths, ['openspec/specs/x/spec.md', 'openspec/roadmap.md']);
});

// Invariant: an archive the owner held waits while that train is open and then stops for the owner with the reason; it is never merged or
// boarded at that head (train-draft-boarding D-8). Layer: the archive rows of `nextStep`, pure. Suite: delivery-train-archives.test.mjs.
test('delivery-train held T12: a held archive waits for its open train, then stops for the owner with the reason', () => {
  const held = (state) => deliver.nextStep(archiveState({ train: { left: LEFT({ why: 'held', state, detail: 'wait for the owner\'s review' }) } }));
  const open = held('OPEN');
  assert.deepEqual([open.step, open.number, open.train], ['wait-train', 40, 4]);
  for (const state of ['MERGED', 'CLOSED']) {
    const next = held(state);
    assert.deepEqual([next.step, next.archiveStep, next.train, next.number, next.held], ['stop-archive', 'train-left', 4, 40, 'wait for the owner\'s review'], state);
    assert.equal(next.reason, 'the archive of gamma left train 4 on the owner\'s request: wait for the owner\'s review', state);
  }
});

test('delivery-train P3 A rows: a conflicting or behind archive pull request boards, and is never told to update its branch', () => {
  assert.equal(deliver.nextStep(archiveState({ pr: { mergeable: 'CONFLICTING' } })).step, 'boarded');
  assert.equal(deliver.nextStep(archiveState({ pr: { mergeStateStatus: 'BEHIND' } })).step, 'boarded');
  const off = archiveState({ pr: { mergeStateStatus: 'BEHIND' } });
  delete off.train;
  assert.equal(deliver.nextStep(off).step, 'update-branch', 'without the train it still updates');
  const conflict = archiveState({ pr: { mergeable: 'CONFLICTING' } });
  delete conflict.train;
  assert.equal(deliver.nextStep(conflict).step, 'stop-archive', 'without the train a conflict still stops');
});

test('delivery-train P3 A rows: auto-merge on an archive pull request is disabled, and the archive boards after it', () => {
  for (const ship of ['merge', 'pr']) {
    const on = archiveState({ ship, pr: { autoMerge: true } });
    const next = deliver.nextStep(on);
    assert.deepEqual([next.step, next.number], ['disable-auto-merge', 30], ship);
    assert.equal(deliver.nextStep(archiveState({ ship })).step, 'boarded', ship);
  }
});

test('delivery-train P3 A rows: the retro answers and the file check still hold an archive back, and an unpushed one is pushed first', () => {
  const unanswered = deliver.nextStep(archiveState({ retro: { proposals: [{ n: 1, targets: ['README.md'], kind: 'x', answer: null }] } }));
  assert.equal(unanswered.step, 'stop-retro-answers');
  const ahead = deliver.nextStep(archiveState({ pr: { headRel: 'ahead' } }));
  assert.equal(ahead.step, 'open-archive-pr');
});

const WF_LINE = '.github/workflows/devkit-reviews.yml is not committed; run the GitHub step of /devkit setup to configure it';
const AT_BASE = { ok: false, missing: [WF_LINE], defaultBranch: 'main', atBase: true };

// Invariant: a train project's archive never gets update-branch for a workflow only the base holds (ADR 0022 decision 2); without a train it does.
// Layer: the archive rows of `nextStep`, pure. Suite: delivery-train-archives.test.mjs.
test('merge-setup-at-base T17 a train archive keeps stop-merge-setup with the base-merge reason; without a train it updates the branch (AC-4, AC-6, D-2)', () => {
  const stop = deliver.nextStep({ ...archiveState(), setup: AT_BASE });
  assert.equal(stop.step, 'stop-merge-setup');
  assert.ok(stop.reason.endsWith('; the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml'), stop.reason);
  const control = deliver.nextStep({ ...archiveState(), train: null, setup: AT_BASE });
  assert.deepEqual([control.step, control.number], ['update-branch', 30]);
});

// Invariant: a draft archive pull request of a train project does not board; without a train, and for a pull request that boards no train
// (openspec files only, a conducted run), the draft changes no step (train-draft-boarding D-2).
// Layer: the archive rows of `nextStep`, pure. Suite: delivery-train-archives.test.mjs.
test('delivery-train draft T11: a draft archive gets draft-pr, and one that boards no train keeps its step', () => {
  for (const ship of ['merge', 'pr']) {
    const next = deliver.nextStep(archiveState({ ship, pr: { isDraft: true } }));
    assert.deepEqual([next.step, next.number], ['draft-pr', 30], ship);
    assert.match(next.reason, /pull request #30 is a draft/);
    assert.equal(deliver.nextStep(archiveState({ ship, pr: { isDraft: false } })).step, 'boarded', ship);
  }
  const noTrain = (isDraft, over = {}) => {
    const state = { ...archiveState({ pr: { isDraft } }), ...over };
    delete state.train;
    return deliver.nextStep(state);
  };
  assert.deepEqual(noTrain(true), noTrain(false));
  assert.notEqual(noTrain(true).step, 'draft-pr');
  assert.equal(noTrain(true, { openspecOnly: true }).step, 'enable-auto-merge');
  assert.deepEqual(noTrain(true, { openspecOnly: true }), noTrain(false, { openspecOnly: true }));
});

// Invariant: an earlier archive row wins over the draft. Layer: the archive rows of `nextStep`, pure. Suite: delivery-train-archives.test.mjs.
test('delivery-train draft T11: a draft archive with a failing check, auto-merge on or a train carrying it keeps that row', () => {
  const failing = { checks: { failing: [{ name: 'check', link: 'https://ci/check' }], pending: [], error: null } };
  assert.equal(deliver.nextStep(archiveState({ pr: { isDraft: true, ...failing } })).step, 'stop-archive');
  assert.equal(deliver.nextStep(archiveState({ pr: { isDraft: true, autoMerge: true } })).step, 'disable-auto-merge');
  assert.equal(deliver.nextStep(archiveState({ pr: { isDraft: true }, train: { onTrain: { n: 4, number: 40, url: URL(40) } } })).step, 'on-train');
});

// ---------------------------------------------------------------- P3b override 4: an archive that left a train

const roadmapOf = (gamma, delta) => `# Roadmap\n\n## Round 1\n- [${gamma}] gamma\n- [${delta}] delta\n- [ ] epsilon\n`;

// A project whose archive branch `chore/archive-delta` ticks `delta`, in a worktree, with origin/main moved by `originFiles`.
function archiveBranch({ archiveFiles = {}, originFiles = {}, files = {} } = {}) {
  const t = roundRepo({ roadmap: roadmapOf(' ', ' '), config: projectConfig('trunk-auto', SUITE), files: { ...WORKFLOW, [SPEC]: '# spec\n\nline 1\nline 2\nline 3\n', ...files } });
  const wt = t.addWt('archive-delta', { branch: 'chore/archive-delta' });
  put(wt, { 'openspec/roadmap.md': roadmapOf(' ', 'x'), ...archiveFiles });
  const head = commitAll(wt, 'archive delta');
  t.commitOrigin(originFiles, 'origin moves');
  return { t, wt, head };
}

function rejoinRow({ t, wt, head }, over = {}) {
  const ctx = { root: t.main, env: trainEnv, ref: 'origin/main', base: 'main', ghFor: t.ghFor, ...over.ctx };
  const row = { id: 'delta', worktree: wt };
  const state = { id: 'delta', branch: 'chore/archive-delta', ship: 'merge', archive: { pr: { number: 30, state: 'OPEN', headRefOid: head } } };
  const next = { step: 'rejoin-archive', reason: 'archive of delta left train 4', number: 30, branch: 'chore/archive-delta', base: 'main', paths: ['openspec/roadmap.md'], train: 4, ...over.next };
  return deliveryRow(ctx, row, { state: over.state ?? state, report: { summary: 'in progress', met: 8, next } });
}

test('delivery-train P3b: a clean merge with the base gives rejoin-archive with the roadmap-ticks command', () => {
  const r = archiveBranch({ originFiles: { 'README.md': 'origin\n' } });
  const row = rejoinRow(r);
  assert.deepEqual([row.next.step, row.next.actor], ['rejoin-archive', 'main']);
  assert.deepEqual(row.next.command.slice(2), ['--base', 'main', '--roadmap-ticks', '--json']);
  assert.match(row.next.command[1], /release-merge\.mjs$/);
  assert.equal(row.next.root, r.wt);
  assert.equal(git(r.wt, 'rev-parse', 'HEAD'), r.head, 'nothing was touched');
});

test('delivery-train P3b: release files and a roadmap tick in the way give the same step', () => {
  const r = archiveBranch({
    files: { 'CHANGELOG.md': '# c\n' },
    archiveFiles: { 'CHANGELOG.md': '# c\narchive edit\n', 'openspec/roadmap.md': roadmapOf(' ', 'x') },
    originFiles: { 'CHANGELOG.md': '# c\norigin edit\n', 'openspec/roadmap.md': roadmapOf('x', ' ') },
  });
  const row = rejoinRow(r);
  assert.equal(row.next.step, 'rejoin-archive');
  assert.deepEqual(row.next.command.slice(2), ['--base', 'main', '--roadmap-ticks', '--json']);
});

test('delivery-train P3b: a canonical spec edited on both sides stops for the owner with the path, and nothing is merged', () => {
  const r = archiveBranch({
    archiveFiles: { [SPEC]: '# spec\n\nline 1\narchive line 2\nline 3\n' },
    originFiles: { [SPEC]: '# spec\n\nline 1\norigin line 2\nline 3\n' },
  });
  const row = rejoinRow(r);
  assert.deepEqual([row.next.step, row.next.archiveStep, row.next.actor], ['stop-archive', 'train-left', 'stop']);
  assert.match(row.next.reason, new RegExp(`archive of delta left train 4 and conflicts with main in ${SPEC.replace(/[.]/g, '\\.')}; resolve them on chore/archive-delta`));
  assert.equal(git(r.wt, 'rev-parse', 'HEAD'), r.head);
  assert.equal(git(r.wt, 'status', '--porcelain'), '');
});

test('delivery-train P3b: a merge made here and not pushed yet is pushed, never with force, and not merged again', () => {
  const r = archiveBranch({ originFiles: { 'README.md': 'origin\n' } });
  git(r.wt, 'merge', '-q', '--no-ff', '-m', 'merge main', 'origin/main');
  const row = rejoinRow(r);
  assert.equal(row.next.step, 'open-archive-pr');
  assert.deepEqual(row.next.command, ['git', 'push', 'origin', 'chore/archive-delta']);
  assert.doesNotMatch(JSON.stringify(row.next), /--force/);
});

test('delivery-train P3b: a change row, and any other step of an archive, is left alone', () => {
  const r = archiveBranch({ originFiles: { 'README.md': 'origin\n' } });
  for (const step of ['boarded', 'on-train', 'wait-train', 'rejoin-train']) {
    assert.equal(rejoinRow(r, { next: { step } }).next.step, step, step);
  }
});

test('delivery-train P3b: the actors of the six new steps', () => {
  assert.deepEqual(actorOf('boarded'), { actor: 'owner', askable: false });
  assert.deepEqual(actorOf('on-train'), { actor: 'github' });
  assert.deepEqual(actorOf('wait-train'), { actor: 'github' });
  assert.deepEqual(actorOf('rejoin-train'), { actor: 'subagent', agent: 'devkit-core:tdd-implementer' });
  assert.deepEqual(actorOf('close-boarded-pr'), { actor: 'main' });
  assert.deepEqual(actorOf('rejoin-archive'), { actor: 'main' });
});

// ---------------------------------------------------------------- AC-1 the rows without the key

const SHIP_MERGE = `schema: devkit-lite\nship:\n  devkit-lite: merge\nmerge_method: squash\n`;

test('delivery-train AC-1: without the key the delivery rows give the JSON and the exit code they gave, whatever the model and the ship map', (t) => {
  realGit(t);
  const configs = { 'ship: merge': SHIP_MERGE, 'trunk-auto': projectConfig('trunk-auto'), 'trunk-auto with an empty train': projectConfig('trunk-auto', '') };
  const p = project({ train: null });
  const { number, wt } = addChange(p, 'feat');
  addChange(p, 'solo', { pr: false });
  const fixtures = [
    ['solo', 'open-pr', () => {}],
    ['feat', 'enable-auto-merge', () => {}],
    ['feat', 'wait-checks', () => p.sim.setChecks(number, PENDING)],
    ['feat', 'update-branch', () => { p.sim.setChecks(number, GREEN); p.sim.setPr(number, { mergeStateStatus: 'BEHIND' }); }],
    ['feat', 'wait-merge', () => { p.sim.setPr(number, { mergeStateStatus: 'CLEAN' }); p.sim.setAutoMerge(number, 'squash'); }],
    ['feat', 'disable-auto-merge', () => { put(wt, { 'src/feat.txt': 'changed\n' }); commitAll(wt, 'code after evidence'); }],
  ];
  for (const [id, step, mutate] of fixtures) {
    mutate();
    const root = p.changes[id].wt;
    const answers = Object.entries(configs).map(([name, text]) => {
      put(root, { 'openspec/config.yaml': text });
      const r = deliver.main([id, '--json'], p.env, root);
      return [name, r.code, r.stdout];
    });
    assert.equal(JSON.parse(answers[0][2]).next.step, step, `${id} ${step}`);
    assert.equal('train' in JSON.parse(answers[0][2]), false);
    for (const [name, code, stdout] of answers.slice(1)) {
      assert.equal(code, answers[0][1], `${step} ${name}: exit code`);
      assert.equal(stdout, answers[0][2], `${step} ${name}: JSON`);
    }
  }
});

// ---------------------------------------------------------------- the loop's ends and hand-offs for the new steps (2.5)

const FLOW = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'schemas', 'devkit', 'flow.json'), 'utf8'));
// A decision inside the delivery stage, as `nextAction` builds it from the delivery checker's row.
function decideRow(step, extra = {}, { lang = 'en', archiving = false } = {}) {
  const at = FLOW.stages.find((s) => s.id === 'delivery');
  const report = {
    version: 1, change: 'feat', schema: 'devkit', script: 'current', head: 'h', previous: null, end: null,
    stages: FLOW.stages.map((st, i) => ({ n: i + 1, id: st.id, title: st.title.en, state: 'passed', reasonCode: 'passed', params: {} })),
    next: { n: FLOW.stages.indexOf(at) + 1, stage: 'delivery', role: at.role, skills: at.skills ?? [], reasonCode: 'not-pushed', params: { number: 12 }, reason: 'x', progressKey: 'delivery@abc123' },
  };
  return decide({
    ctx: { id: 'feat', script: 'devkit', root: '/w/feat', branch: 'feat', lang, filesLanguage: 'en' }, flow: FLOW, report, after: null, fingerprint: 'abc123',
    approval: { status: null, recorded: null, readiness: 'sha256:abcdef012345', ok: false }, hasProposal: false, flags: [], archiving,
    row: { next: { step, reason: 'r', actor: 'x', ...extra }, state: 's', delivered: {} },
  });
}

test('delivery-train loop: a boarded change ends waiting for the owner with the waiting-train reply, in both languages', () => {
  for (const lang of ['en', 'pt-BR']) {
    const a = decideRow('boarded', { number: 12 }, { lang });
    assert.deepEqual([a.kind, a.end.state, a.end.why, exitCodeOf(a)], ['end', 'waiting-for-owner', 'waiting-train', 1], lang);
    assert.equal(a.reply, render(lang, 'waiting-train', { id: 'feat' }), lang);
    assert.match(a.reply, /\/devkit train/);
    assert.equal(gateOf(a), 'train');
    assert.ok(MESSAGES[lang]['gate.train'] && MESSAGES[lang]['what.train'], lang);
  }
  assert.match(render('en', 'waiting-train', { id: 'feat' }), /boarded/);
});

// Invariant: a draft pull request of a train project ends the run waiting for the owner, who alone marks it ready (train-draft-boarding D-2).
// Layer: the loop's decision on a delivery row and the conductor's actor map. Suite: delivery-train-archives.test.mjs.
test('delivery-train draft T13: a draft ends waiting for the owner with its own gate and reply, in both languages', () => {
  assert.deepEqual(actorOf('draft-pr'), { actor: 'owner', askable: false });
  for (const lang of ['en', 'pt-BR']) {
    for (const archiving of [false, true]) {
      const a = decideRow('draft-pr', { number: 12 }, { lang, archiving });
      assert.deepEqual([a.kind, a.end.state, a.end.why, exitCodeOf(a)], ['end', 'waiting-for-owner', 'waiting-draft', 1], lang);
      assert.equal(a.reply, render(lang, 'waiting-draft', { id: 'feat', number: 12 }), lang);
      assert.match(a.reply, /#12.*feat/);
      assert.equal(gateOf(a), 'draft');
      assert.ok(MESSAGES[lang]['gate.draft'], lang);
    }
  }
  assert.match(render('en', 'waiting-draft', { id: 'feat', number: 12 }), /boards once you mark it ready for review on GitHub; devkit never marks it ready/);
});

test('delivery-train loop: a change on a train, or left by an open one, ends waiting on GitHub for the train', () => {
  for (const step of ['on-train', 'wait-train']) {
    const a = decideRow(step, { number: 40, train: 4 });
    assert.deepEqual([a.kind, a.end.state, a.end.why, exitCodeOf(a)], ['end', 'waiting-on-github', 'waiting-github', 1], step);
    assert.equal(a.params.what, 'train', step);
    assert.equal(a.reply, render('en', 'waiting-github', { id: 'feat', what: 'train' }), step);
    assert.match(a.reply, /pull request of its train/, step);
    assert.equal(decideRow(step, { number: 40, train: 4 }, { archiving: true }).params.what, 'train', `${step} of an archive`);
  }
});

test('delivery-train loop: a change that left a train goes to the implementer with the base and the record\'s facts', () => {
  const a = decideRow('rejoin-train', { number: 40, train: 4, why: 'red', paths: [], failure: 'not ok 7 - feat', base: 'main' });
  assert.deepEqual([a.kind, a.agent, a.step, a.stage, a.role], ['agent', 'devkit-core:tdd-implementer', 'rejoin-train', 'implementation', 'tdd-implementer']);
  assert.match(a.brief, /node release-merge\.mjs --base main/);
  assert.match(a.brief, /git merge origin\/main/);
  assert.match(a.brief, /not ok 7 - feat/);
  assert.match(a.brief, /test first/);
  const conflict = decideRow('rejoin-train', { number: 40, train: 4, why: 'conflict', paths: ['src/a.mjs'], failure: null, base: 'main' });
  assert.match(conflict.brief, /resolve src\/a\.mjs/);
});

// Invariant: a held change is handed to the implementer with the owner's reason to address, not a failure to fix.
// Layer: the loop's decision and its brief. Suite: delivery-train-archives.test.mjs.
test('delivery-train held T14: the brief of a held change carries the owner\'s reason and asks to address it', () => {
  const a = decideRow('rejoin-train', { number: 40, train: 4, why: 'held', held: 'red on its own head', paths: [], failure: null, base: 'main' });
  assert.deepEqual([a.kind, a.agent, a.step], ['agent', 'devkit-core:tdd-implementer', 'rejoin-train']);
  assert.match(a.brief, /train 4 took this change off on the owner's request \(red on its own head\)/);
  assert.match(a.brief, /node release-merge\.mjs --base main/);
  assert.match(a.brief, /git merge origin\/main/);
  assert.match(a.brief, /address the owner's reason, test first; the entry applies until the head changes, so the work ends in a commit/);
  assert.doesNotMatch(a.brief, /fix the failure|resolve /);
});

// Invariant: a held archive's stop names the train and the owner's reason in the reply; a red archive's stop stays archive-failed.
// Layer: the loop's decision. Suite: delivery-train-archives.test.mjs.
test('delivery-train held T30: a held archive ends blocked archive-held naming the train and the reason, and a red one stays archive-failed', () => {
  const left = { archiveStep: 'train-left', train: 4, number: 40 };
  for (const lang of ['en', 'pt-BR']) {
    const a = decideRow('stop-archive', { ...left, held: 'red on its own head' }, { lang, archiving: true });
    assert.deepEqual([a.kind, a.end.state, a.end.why, exitCodeOf(a)], ['end', 'blocked', 'archive-held', 2], lang);
    const why = render(lang, 'blocked-why.archive-held', { n: 4, reason: 'red on its own head' });
    assert.match(why, /4.*\(red on its own head\)/);
    assert.ok(a.reply.includes(why), a.reply);
    assert.equal(decideRow('stop-archive', left, { lang, archiving: true }).end.why, 'archive-failed', lang);
  }
});

test('delivery-train loop: an archive that rejoins is a session step of the delivery stage', () => {
  const command = ['node', '/hooks/release-merge.mjs', '--base', 'main', '--roadmap-ticks', '--json'];
  const rejoin = decideRow('rejoin-archive', { number: 30, branch: 'chore/archive-feat', base: 'main', paths: [], train: 4, command });
  assert.deepEqual([rejoin.kind, rejoin.step, rejoin.stage, exitCodeOf(rejoin)], ['session', 'rejoin-archive', 'delivery', 0]);
  assert.deepEqual(rejoin.detail.command, command);
});

// ---------------------------------------------------------------- unfinished skips the checkout of a train (2.5, P13)

const OFFLINE = () => ({ status: 1, stdout: '', stderr: 'offline', missing: false, timedOut: false, overflowed: false });
const changeFiles = (id) => ({ [`openspec/changes/${id}/.openspec.yaml`]: 'schema: devkit-lite\n', [`openspec/changes/${id}/proposal.md`]: PROPOSAL });

test('delivery-train P13: a checkout on train/<n> holding a change folder never reports that change, and its own worktree still does', () => {
  const t = roundRepo({ roadmap: '# Roadmap\n', config: projectConfig('trunk-auto', SUITE), files: WORKFLOW });
  const own = t.addWt('feat');
  put(own, changeFiles('feat'));
  const train = t.addWt('train-4', { branch: 'train/4' });
  put(train, { ...changeFiles('carried'), ...changeFiles('feat') });
  const found = unfinished(t.main, { env: trainEnv, gh: OFFLINE }).map((u) => [u.id, u.branch]);
  assert.deepEqual(found, [['feat', 'feat']], 'carried lives only in the train\'s checkout and is not unfinished; feat is read from its own worktree');
  const lone = roundRepo({ roadmap: '# Roadmap\n', config: projectConfig('trunk-auto', SUITE), files: WORKFLOW });
  put(lone.addWt('train-4', { branch: 'train/4' }), changeFiles('carried'));
  put(lone.addWt('other-work'), changeFiles('other-work'));
  assert.deepEqual(unfinished(lone.main, { env: trainEnv, gh: OFFLINE }).map((u) => u.id), ['other-work']);
  const feature = roundRepo({ roadmap: '# Roadmap\n', config: projectConfig('trunk-auto', SUITE), files: WORKFLOW });
  put(feature.addWt('trainer', { branch: 'feature/train/4' }), changeFiles('kept'));
  assert.deepEqual(unfinished(feature.main, { env: trainEnv, gh: OFFLINE }).map((u) => u.id), ['kept'], 'a branch that only contains train/4 is not a train');
});

// ================================================================ phase 3: the departure, the verb and the skill
const archiveNext = (p, id) => deliver.nextStep(deliver.collectState(p.archives[id].wt, id, { env: p.env }));

test('delivery-train depart fixture: a proven change and a ready archive both board where the departure will judge them', (t) => {
  realGit(t);
  const p = project({ roadmap: roadmapOfIds('gamma') });
  addChange(p, 'alpha');
  addArchive(p, 'gamma');
  assert.equal(p.next('alpha').step, 'boarded');
  assert.equal(archiveNext(p, 'gamma').step, 'boarded');
});

// Invariant: the archive pull request's list asks `isDraft` and the archive's facts carry it (train-draft-boarding D-1).
// Layer: the delivery checker's gh calls and its collected state. Suite: delivery-train-archives.test.mjs.
test('delivery-train draft fields: the archive pull request is listed with isDraft and its facts carry it', (t) => {
  realGit(t);
  const p = project({ roadmap: roadmapOfIds('gamma') });
  const { number, wt } = addArchive(p, 'gamma');
  const archivePr = () => deliver.collectState(wt, 'gamma', { env: p.env }).archive.pr;
  assert.equal(archivePr().isDraft, false);
  p.sim.setPr(number, { isDraft: true });
  assert.equal(archivePr().isDraft, true);
  const lists = p.sim.calls().filter((c) => c[0] === 'pr' && c[1] === 'list' && c.includes('chore/archive-gamma'));
  assert.ok(lists.length > 0);
  for (const call of lists) assert.ok(call[call.indexOf('--json') + 1].split(',').includes('isDraft'), call.join(' '));
});

// Invariant: conditions a1, a2, b1 and b2 (not an active change's id) of H-7 and H-8. Layer: the delivery checker's archive facts and the train's boarded set. Suite: delivery-train-archives.test.mjs.
test('deliver-check-train-head-sha AC-3 an archive pull request from archive-<id> is read by its own head and boarded, as one from chore/archive-<id> is', (t) => {
  realGit(t);
  for (const branch of ['chore/archive-gamma', 'archive-gamma']) {
    const p = project({ roadmap: roadmapOfIds('gamma') });
    const { wt, number } = addArchive(p, 'gamma', { branch });
    const state = deliver.collectState(wt, 'gamma', { env: p.env });
    assert.equal(state.archive.branch, branch);
    assert.equal(deliver.nextStep(state).step, 'boarded', branch);
    const set = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' });
    assert.deepEqual(set.boarded.map((b) => [b.kind, b.id, b.number, b.branch]), [['archive', 'gamma', number, branch]]);
    assert.deepEqual(set.skipped, []);
    noScratch(p);
  }
});

// Invariant: condition b2 of H-8, its negative. Layer: the train's boarded set. Suite: delivery-train-archives.test.mjs.
test('deliver-check-train-head-sha AC-3 a change whose id starts with archive- boards from its own branch as a change, never as an archive', (t) => {
  realGit(t);
  const p = project();
  const c = addChange(p, 'archive-foo');
  assert.equal(p.next('archive-foo').step, 'boarded');
  const set = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' });
  assert.deepEqual(set.boarded.map((b) => [b.kind, b.id, b.number]), [['change', 'archive-foo', c.number]]);
  assert.deepEqual(set.skipped, []);
});

// Invariant: condition a3 of H-7. Layer: the delivery checker's archive facts. Suite: delivery-train-archives.test.mjs.
test('deliver-check-train-head-sha AC-3 an archive checked from any other branch is read on chore/archive-<id> and stops as before', (t) => {
  realGit(t);
  const p = project({ roadmap: roadmapOfIds('gamma') });
  const { wt } = addArchive(p, 'gamma', { branch: 'archive-gamma' });
  const state = deliver.collectState(wt, 'gamma', { env: { ...p.env, DEVKIT_BRANCH: 'archive-other' } });
  assert.equal(state.archive.branch, 'chore/archive-gamma');
  const next = deliver.nextStep(state);
  assert.equal(next.step, 'stop-archive');
  assert.match(next.reason, /not on chore\/archive-gamma/);
});

// ---------------------------------------------------------------- P5 writeTrainRecord

test('delivery-train record: the record the departure writes parses back to what was written, with a fence of four backticks in a failure', () => {
  const r = {
    n: 4, base: 'main', result: 'passed', baseSha: H('a'), suite: SUITE, ranAt: H('b'),
    boarded: [{ order: 1, kind: 'change', id: 'alpha', number: 81, head: H('1'), at: '2026-11-23T10:00:00Z' }, { order: 2, kind: 'archive', id: 'gamma', number: 85, head: H('2'), at: '2026-11-23T10:05:00Z' }],
    left: [
      { kind: 'change', id: 'delta', number: 84, head: H('4'), why: 'red', detail: 'Failure of `delta`, below', failure: 'not ok 1\n````\n## Boarded\n| 9 | nope |\n```\nmore' },
      { kind: 'change', id: 'beta', number: 83, head: H('3'), why: 'conflict', detail: '`plugins/x/hooks/a.mjs`', failure: null },
    ],
  };
  const text = train.writeTrainRecord({ ...r, runs: [{ changes: 'alpha, gamma, delta', head: H('5'), result: 'failed' }] });
  assert.deepEqual(deliver.parseTrainRecord(text), r);
  assert.match(text, /^<!-- devkit-train n=4 base=main result=passed -->\n# Train 4\n/);
  assert.match(text, /\n`````text\n/, 'the fence is one backtick longer than the longest run that starts a line');
  assert.match(text, /\n\| 1 \| alpha, gamma, delta \| `[0-9a-f]{40}` \| failed \|\n/);
  const plain = train.writeTrainRecord({ ...r, left: [] });
  assert.doesNotMatch(plain, /## Left|## Runs|## Failure/);
  assert.deepEqual(deliver.parseTrainRecord(plain).left, []);
});

// Invariant: the failing tests of a record are text the parser skips, so a left entry's `failure` stays the output tail, whatever a test's
// name or error holds, and what a rewrite reads back is written as it was. Layer: train-loop.mjs's `writeTrainRecord`. Suite: this file.
test('train-failure-record D-6 the details parse away: failure is still the tail, fences and backticks in a name or an error hold, and a rewrite keeps the text', () => {
  const tail = 'not ok 1 - delta\n```\nafter a fence';
  const hostile = { file: 'a`b.test.mjs', name: 'n `` | ```', error: '  ````\n## Left\n| 9 | nope |\n## Failure of `ghost`' };
  const detailsFor = (label) => ({ bounded: train.keepDetails({ tests: [hostile], taps: [], unread: [] }), taps: [{ file: hostile.file, shown: `openspec/trains/4/${label}__a.tap`, cut: 0 }], label, head: H('5') });
  const parsed = {
    n: 4, base: 'main', result: 'failed', baseSha: H('a'), suite: SUITE, ranAt: H('b'),
    boarded: [{ order: 1, kind: 'change', id: 'alpha', number: 81, head: H('1'), at: '2026-11-23T10:00:00Z' }],
    left: [
      { kind: 'change', id: 'delta', number: 84, head: H('4'), why: 'red', detail: 'Failure of `delta`, below', failure: tail },
      { kind: 'change', id: 'beta', number: 83, head: H('3'), why: 'held', detail: 'not today', failure: null },
    ],
  };
  const runs = [{ changes: 'alpha, delta', head: H('5'), result: 'failed' }];
  const written = {
    ...parsed, runs, left: [{ ...parsed.left[0], details: detailsFor('change-delta') }, { ...parsed.left[1], details: null }],
    runFailures: [{ title: 'Failure of run 2 after merging `main`', tail: 'red again\n````', details: detailsFor('run-2') }],
  };
  const text = train.writeTrainRecord(written);
  assert.deepEqual(deliver.parseTrainRecord(text), parsed);
  const [left, ran] = [text.indexOf('## Failure of `delta`'), text.indexOf('## Failure of run 2 after merging `main`')];
  assert.ok(left !== -1 && ran > left, 'a run failure section follows the left entries\' sections');
  for (const [from, first, label] of [[left, tail, 'change-delta'], [ran, 'red again', 'run-2']]) {
    const at = (needle) => text.indexOf(needle, from);
    assert.ok(at(first) < at('### Failing tests') && at('### Failing tests') < at('### TAP files'), `the tail comes before the details of ${label}`);
    assert.ok(text.includes(`### TAP files\n\n- \`openspec/trains/4/${label}__a.tap\``), text);
  }
  assert.ok(text.includes('#### 1. ``a`b.test.mjs``'), text);
  assert.ok(!text.includes('## Failure of `beta`'), 'a held entry has no section');

  const kept = train.readFailureDetails(text);
  assert.equal(kept.runs.length, 1);
  const rewritten = train.writeTrainRecord({ ...parsed, runs, left: parsed.left.map((l) => ({ ...l, kept: kept.byId[l.id] ?? null })), runFailures: kept.runs });
  assert.equal(rewritten, text);

  // an owner whose details render to nothing is written as a record without them
  const bare = { ...parsed, runs };
  const none = { bounded: train.keepDetails({ tests: [], taps: [], unread: [] }), taps: [], label: 'alpha', head: H('5') };
  assert.equal(train.writeTrainRecord({ ...bare, left: bare.left.map((l) => ({ ...l, details: none })) }), train.writeTrainRecord(bare));
});

// ---------------------------------------------------------------- P8 the bisection

test('delivery-train P8 bisect: the culprit last of three is found with one probe, in the order the design gives', (t) => {
  realGit(t);
  const probes = [];
  const found = train.findCulprit(3, (mid) => { probes.push(mid); return { ok: mid < 2, output: `red at ${mid}` }; }, 'full red');
  assert.deepEqual(probes, [1]);
  assert.deepEqual([found.index, found.output], [2, 'full red']);
});

test('delivery-train P8 bisect: the culprit in the middle of four is found with two probes and its smallest red prefix is the failure', (t) => {
  realGit(t);
  const probes = [];
  const found = train.findCulprit(4, (mid) => { probes.push(mid); return { ok: mid < 2, output: `red at ${mid}` }; }, 'full red');
  assert.deepEqual(probes, [1, 2]);
  assert.deepEqual([found.index, found.output], [2, 'red at 2']);
});

test('delivery-train P8 bisect: the culprit first is the one prefix of one change, and a single change needs no probe', (t) => {
  realGit(t);
  const probes = [];
  const first = train.findCulprit(3, (mid) => { probes.push(mid); return { ok: false, output: `red at ${mid}` }; }, 'full red');
  assert.deepEqual(probes, [1, 0]);
  assert.deepEqual([first.index, first.output], [0, 'red at 0']);
  const lone = train.findCulprit(1, () => assert.fail('no probe for one change'), 'only red');
  assert.deepEqual([lone.index, lone.output], [0, 'only red']);
});

// Invariant: a record with held rows is written with the six cells of the Left table, the reason as is and no failure block,
// and parses back unchanged. Layer: the train record. Suite: delivery-train-archives.test.mjs.
test('delivery-train draft T15: a record with held rows parses back unchanged and holds the held rows', () => {
  const held = (kind, id, number, digit, detail) => ({ kind, id, number, head: H(digit), why: 'held', detail, failure: null });
  const record = {
    n: 5, base: 'main', result: 'passed', baseSha: H('a'), suite: SUITE, ranAt: H('b'),
    boarded: [{ order: 1, kind: 'change', id: 'alpha', number: 11, head: H('1'), at: '2026-11-23T10:00:00Z' }],
    left: [held('archive', 'gamma', 13, '3', 'the retro: not yet (#4, 50%)'), held('change', 'beta', 12, '2', 'red on its own head'), { kind: 'change', id: 'delta', number: 14, head: H('4'), why: 'red', detail: 'Failure of `delta`, below', failure: 'not ok 1' }],
  };
  const text = train.writeTrainRecord({ ...record, runs: [{ changes: 'alpha', head: H('b'), result: 'passed' }] });
  for (const row of [`| archive | \`gamma\` | #13 | \`${H('3')}\` | held | the retro: not yet (#4, 50%) |`, `| change | \`beta\` | #12 | \`${H('2')}\` | held | red on its own head |`]) assert.ok(text.split('\n').includes(row), row);
  assert.deepEqual(text.split('\n').filter((l) => l.startsWith('## Failure of')), ['## Failure of `delta`']);
  assert.deepEqual(deliver.parseTrainRecord(text), record);
});

// ---------------------------------------------------------------- the suite's report (train-failure-record D-1)

// A report folder holding `files`: a text is written as it is, anything else as JSON.
function reportFolder(files) {
  const dir = tmpFolder('devkit-train-report-test-');
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof body === 'string' ? body : JSON.stringify(body));
  }
  return dir;
}

const failing = (file, name, error = `${name} broke`) => ({ file, name, error });
const reportOf = (tests = [], taps = []) => ({ version: 1, tests, taps });

test('train-failure-record D-1 readReport merges reports, refuses a path outside the folder and names what it did not read with its fixed reason', () => {
  const merged = reportFolder({
    'b.json': reportOf([failing('z.test.mjs', 'z two'), failing('a.test.mjs', 'a two')], [{ file: 'z.test.mjs', path: 'run/z.tap' }, { file: 'a.test.mjs', path: 'run/second.tap' }]),
    'a.json': reportOf([failing('z.test.mjs', 'z one'), failing('a.test.mjs', null)], [{ file: 'a.test.mjs', path: 'run/a.tap' }]),
    'run/a.tap': 'TAP a\n', 'run/z.tap': 'TAP z\n', 'run/second.tap': 'TAP second\n',
    'run/deeper.json': 'not a top-level report', 'notes.txt': 'no report',
  });
  const real = realpathSync(merged);
  assert.deepEqual(train.readReport(merged), {
    tests: [failing('a.test.mjs', null, 'null broke'), failing('a.test.mjs', 'a two'), failing('z.test.mjs', 'z one'), failing('z.test.mjs', 'z two')],
    taps: [{ file: 'a.test.mjs', from: join(real, 'run', 'a.tap') }, { file: 'z.test.mjs', from: join(real, 'run', 'z.tap') }],
    unread: [],
  });

  assert.equal(train.readReport(reportFolder({ 'notes.txt': 'no report' })), null);
  assert.equal(train.readReport(join(reportFolder({}), 'gone')), null, 'a folder the suite removed holds no report');

  const outside = join(reportFolder({ 'x.tap': 'outside\n' }), 'x.tap');
  const refused = (i) => `taps[${i}].path is outside the report folder or no regular file`;
  const tapAt = (path) => reportOf([], [{ file: 'x', path }]);
  const dir = reportFolder({
    'b-not-json.json': '{"a":\n## x',
    'c-null.json': 'null',
    'd-array.json': '[]',
    'e-version.json': { version: 2 },
    'f-no-error.json': { version: 1, tests: [{ file: 'x', name: 'y' }], taps: [] },
    'g-no-list.json': { version: 1, tests: [] },
    'h-name.json': { version: 1, tests: [{ file: 'x', name: 3, error: 'e' }], taps: [] },
    'i-tap-shape.json': { version: 1, tests: [], taps: [{ file: 'x' }] },
    'j-dots.json': tapAt('../x.tap'),
    'k-inner-dots.json': tapAt('sub/../in.tap'),
    'l-absolute.json': tapAt(outside),
    'm-link.json': reportOf([], [{ file: 'ok', path: 'in.tap' }, { file: 'x', path: 'link.tap' }]),
    'n-folder.json': tapAt('sub'),
    'o-missing.json': tapAt('none.tap'),
    'p-through-link.json': tapAt('away/x.tap'),
    'z-good.json': reportOf([failing('x', 'y')]),
    'in.tap': 'inside\n', 'sub/keep.txt': '',
  });
  mkdirSync(join(dir, 'a-folder.json'));
  symlinkSync(outside, join(dir, 'link.tap'));
  symlinkSync(dirname(outside), join(dir, 'away'));
  const read = train.readReport(dir);
  assert.deepEqual(read.unread, [
    { name: 'a-folder.json', why: 'not readable' },
    { name: 'b-not-json.json', why: 'not JSON' },
    { name: 'c-null.json', why: 'not JSON' },
    { name: 'd-array.json', why: 'not JSON' },
    { name: 'e-version.json', why: 'version is not 1' },
    { name: 'f-no-error.json', why: 'not the shape of version 1' },
    { name: 'g-no-list.json', why: 'not the shape of version 1' },
    { name: 'h-name.json', why: 'not the shape of version 1' },
    { name: 'i-tap-shape.json', why: 'not the shape of version 1' },
    { name: 'j-dots.json', why: refused(0) },
    { name: 'k-inner-dots.json', why: refused(0) },
    { name: 'l-absolute.json', why: refused(0) },
    { name: 'm-link.json', why: refused(1) },
    { name: 'n-folder.json', why: refused(0) },
    { name: 'o-missing.json', why: refused(0) },
    { name: 'p-through-link.json', why: refused(0) },
  ]);
  for (const { why } of read.unread) assert.doesNotMatch(why, /\n|##|x\.tap/);
  assert.deepEqual([read.tests, read.taps], [[failing('x', 'y')], []], 'a report that fails a check gives nothing, not even its good entries');
});

test('train-failure-record D-1 runSuite hands the suite its report folder, only when given one, and answers the report', () => {
  const dir = reportFolder({});
  const outer = { ...trainEnv, DEVKIT_TRAIN_REPORT_DIR: reportFolder({}) };
  const suite = `printf '{"version":1,"tests":[],"taps":[]}' > "$DEVKIT_TRAIN_REPORT_DIR/r.json"; echo "$DEVKIT_TRAIN_REPORT_DIR"; exit 1`;
  assert.deepEqual(train.runSuite(dir, suite, outer, dir), { ok: false, output: dir, report: { tests: [], taps: [], unread: [] } });
  assert.deepEqual(train.runSuite(dir, 'echo "[${DEVKIT_TRAIN_REPORT_DIR-unset}]"', outer), { ok: true, output: '[unset]', report: null });
});

// ---------------------------------------------------------------- the kept details (train-failure-record D-5, D-6, D-9)

const HEAD = H('a');
const readOf = (tests = [], taps = [], unread = []) => ({ tests, taps, unread });
const detailsFrom = (read, taps = [], label = 'alpha, beta') => ({ bounded: train.keepDetails(read), taps, label, head: HEAD });
const numbered = (count, error = 'broke') => Array.from({ length: count }, (_, i) => failing('x.test.mjs', `t${String(i + 1).padStart(2, '0')}`, error));
const linesOf = (count) => Array.from({ length: count }, (_, i) => `line ${i + 1}`).join('\n');
// The `#### <i>.` entries of a rendered text, heading through closing fence.
const entriesOf = (text) => [...text.matchAll(/^#### \d+\. .*\n\n(`{3,})text\n[\s\S]*?\n\1$/gm)].map((m) => m[0]);
const sectionsOf = (text) => [...text.matchAll(/^### (.*)$/gm)].map((m) => m[1]);

test('train-failure-record D-5 D-9 keepDetails, copyTaps and renderDetails apply each limit, cut a large TAP at a line start and spend one record\'s 40000-character budget', () => {
  // keepDetails: 20 lines of error, 50 tests, 20 TAP files.
  const tapEntries = Array.from({ length: 25 }, (_, i) => ({ file: `f${String(i + 1).padStart(2, '0')}.test.mjs`, from: `/r/${i + 1}.tap` }));
  const unread = [{ name: 'r.json', why: 'not JSON' }];
  const many = [failing('a.test.mjs', 'long', `${linesOf(30)}\n`), failing('a.test.mjs', 'exact', `${linesOf(20)}\n\n`), ...numbered(58)];
  const kept = train.keepDetails(readOf(many, tapEntries, unread));
  assert.deepEqual([kept.total, kept.tests.length, kept.testsLeftOut], [60, 50, 10]);
  assert.equal(kept.tests[0].error, `${linesOf(20)}\n… 10 more lines left out`);
  assert.equal(kept.tests[1].error, linesOf(20), 'trailing newlines are no lines of the error');
  assert.deepEqual([kept.tests.at(-1).name, kept.taps, kept.tapsLeftOut], ['t48', tapEntries.slice(0, 20), tapEntries.slice(20).map((t) => t.file)]);
  assert.deepEqual(kept.unread, unread);

  // copyTaps: D-4's names, 262144 bytes of each from a line start, the folder made at the first copy only.
  const line = (n) => `${'y'.repeat(n - 1)}\n`;
  const large = line(100).repeat(3072); // 307200 bytes; the last 262144 start inside a line
  const aligned = line(64).repeat(5000); // the last 262144 start at a line start
  const whole = line(64).repeat(4096); // 262144 bytes: not past the limit
  const from = reportFolder({ 'large.tap': large, 'aligned.tap': aligned, 'whole.tap': whole, 'one.tap': 'z'.repeat(262145) });
  const dir = join(reportFolder({}), 'trains', '1');
  assert.deepEqual(train.copyTaps({ taps: [] }, dir, 'base', 'openspec/trains/1'), []);
  assert.equal(existsSync(dir), false);
  const taps = [
    { file: 'plugins/x/hooks/x.test.mjs', from: join(from, 'large.tap') }, { file: 'a b/c`d.test.mjs', from: join(from, 'aligned.tap') },
    { file: 'w.test.mjs', from: join(from, 'whole.tap') }, { file: 'o.test.mjs', from: join(from, 'one.tap') },
  ];
  const copied = train.copyTaps({ taps }, dir, 'change-beta', 'openspec/trains/1');
  const names = ['change-beta__plugins.x.hooks.x.test.mjs.tap', 'change-beta__a_b.c_d.test.mjs.tap', 'change-beta__w.test.mjs.tap', 'change-beta__o.test.mjs.tap'];
  assert.deepEqual(copied, [45100, 57856, 0, 262145].map((cut, i) => ({ file: taps[i].file, shown: `openspec/trains/1/${names[i]}`, cut })));
  assert.deepEqual(readdirSync(dir).sort(), [...names].sort());
  const keptText = (i) => readFileSync(join(dir, names[i]), 'utf8');
  const head = (cut) => `# devkit-train: cut to its last 262144 bytes, the first ${cut} bytes left out\n`;
  assert.equal(keptText(0), `${head(45100)}${large.slice(45100)}`);
  assert.equal(keptText(1), `${head(57856)}${aligned.slice(57856)}`);
  assert.equal(keptText(2), whole);
  assert.equal(keptText(3), head(262145), 'one line longer than the limit is not split: nothing of it is kept');

  // renderDetails: what each limit left out, and the cut TAP file.
  const text = train.renderDetails({ bounded: kept, taps: copied.slice(0, 3), label: 'alpha', head: HEAD }, { left: 40000 });
  assert.equal(entriesOf(text).length, 50);
  assert.match(text, /^60 failing tests in the run of `alpha` at `a{40}`\.$/m);
  assert.ok(text.includes(`- \`openspec/trains/1/${names[0]}\` (cut: the first 45100 bytes left out)\n`));
  assert.ok(text.includes(`- \`openspec/trains/1/${names[2]}\`\n`));
  assert.ok(text.endsWith('### Left out\n\n- 10 more failing tests are not named (limit 50).\n- TAP files not kept (limit 20): `f21.test.mjs`, `f22.test.mjs`, `f23.test.mjs`, `f24.test.mjs`, `f25.test.mjs`\n\n### Reports not read\n\n- `r.json`: not JSON'), text.slice(-600));

  // One budget over the owners of a record: the first test that does not fit is not named, nor any after it.
  const budget = { left: 40000 };
  const wide = 'w'.repeat(1000);
  const first = train.renderDetails(detailsFrom(readOf(numbered(60, wide))), budget);
  const named = entriesOf(first);
  const spent = named.join('').length;
  assert.ok(spent <= 40000 && spent + named.at(-1).length > 40000, `spent ${spent}`);
  assert.ok(first.endsWith(`### Left out\n\n- 10 more failing tests are not named (limit 50).\n- ${50 - named.length} more failing tests are not named (the record's size limit of 40000 characters).`), first.slice(-300));
  const second = train.renderDetails(detailsFrom(readOf(numbered(2))), budget);
  assert.equal(second, `### Failing tests\n\n2 failing tests in the run of \`alpha, beta\` at \`${HEAD}\`.\n\n### Left out\n\n- 2 more failing tests are not named (the record's size limit of 40000 characters).`);

  const one = detailsFrom(readOf(numbered(1)));
  const size = entriesOf(train.renderDetails(one, { left: 40000 }))[0].length;
  const exact = { left: size };
  assert.equal(entriesOf(train.renderDetails(one, exact)).length, 1, 'a test that takes the count to the limit is named');
  assert.equal(exact.left, 0);
  assert.equal(entriesOf(train.renderDetails(one, { left: size - 1 })).length, 0);
});

test('train-failure-record D-6 renderDetails writes a subsection only when it has an item', () => {
  const render = (details) => train.renderDetails(details, { left: 40000 });
  assert.equal(render(detailsFrom(readOf())), '');

  const one = render(detailsFrom(readOf([failing('plugins/x/hooks/x.test.mjs', 'beta clash', 'AssertionError: clash\n    at x')])));
  assert.equal(one, `### Failing tests\n\n1 failing test in the run of \`alpha, beta\` at \`${HEAD}\`.\n\n#### 1. \`plugins/x/hooks/x.test.mjs\`\n\n\`\`\`text\ntest: beta clash\nAssertionError: clash\n    at x\n\`\`\``);

  const two = render(detailsFrom(readOf([failing('a.test.mjs', null, 'boom'), failing('b.test.mjs', 'b', 'bang')])));
  assert.deepEqual(sectionsOf(two), ['Failing tests']);
  assert.match(two, /^2 failing tests in the run of /m);
  assert.ok(two.includes('#### 1. `a.test.mjs`\n\n```text\ntest: (none: the file failed outside its tests)\nboom\n```\n\n#### 2. `b.test.mjs`\n\n```text\ntest: b\nbang\n```'), two);

  const past = render(detailsFrom(readOf(numbered(52))));
  assert.match(past, /^52 failing tests in the run of /m);
  assert.deepEqual(sectionsOf(past), ['Failing tests', 'Left out']);

  const tap = { file: 'a.test.mjs', shown: 'openspec/trains/1/base__a.test.mjs.tap', cut: 0 };
  assert.equal(render(detailsFrom(readOf(), [tap])), '### TAP files\n\n- `openspec/trains/1/base__a.test.mjs.tap`');
  const tapped = Array.from({ length: 21 }, (_, i) => ({ file: `f${i}`, from: `/r/${i}` }));
  assert.deepEqual(sectionsOf(render(detailsFrom(readOf([], tapped), [tap]))), ['TAP files', 'Left out']);

  const unread = render(detailsFrom(readOf([], [], [{ name: 'r\n## x.json', why: 'version is not 1' }, { name: '`a\x7f.json', why: 'not JSON' }])));
  assert.equal(unread, '### Reports not read\n\n- `r?## x.json`: version is not 1\n- `` `a?.json ``: not JSON');

  // Whatever a report holds, no line of it becomes a heading of the record.
  const hostile = render(detailsFrom(
    readOf([failing('a`b\n## Left.test.mjs', 'n ``` |', '  ````\n## Left\n    `````\n## Runs')], [{ file: 'x', from: '/r/x' }]),
    [], 'alpha',
  ));
  const fenced = deliver.fencedLines(hostile);
  assert.deepEqual(hostile.split('\n').filter((l, i) => /^##\s/.test(l) && !fenced.has(i + 1)), []);
  assert.ok(hostile.includes('#### 1. ``a`b?## Left.test.mjs``\n'), hostile);
});

test('train-failure-record D-6 readFailureDetails takes the raw text after each tail and every run failure section, reading headings outside fences only', () => {
  const tests = '### Failing tests\n\n1 failing test in the run of `beta` at `x`.\n\n#### 1. ``a`b.test.mjs``\n\n````text\ntest: t\n```\n## Failure of run 8 after merging `main`\n````\n\n### TAP files\n\n- `openspec/trains/1/change-beta__a.tap`';
  const rendered = train.renderDetails(detailsFrom(readOf([failing('a.test.mjs', 'n', '  ```\n## Left')])), { left: 40000 });
  const runThree = '## Failure of run 3 after merging `main`\n\n```text\n## Failure of `ghost`\n```\n\n### Failing tests\n\n1 failing test in the run of `alpha` at `y`.';
  const runFive = '## Failure of run 5 after merging `main`\n\n```text\nred again\n```';
  const record = [
    '<!-- devkit-train n=1 base=main result=failed -->', '# Train 1', '',
    '## Left', '', '| Kind | Change |', '',
    '## Failure of `beta`', '', '`````text', 'tail', '````', '## Failure of `ghost`', '```', '## Failure of run 9 after merging `main`', '`````', '', tests, '',
    '## Failure of `gamma`', '', '```text', '## not a heading', '```', '',
    '## Failure of `delta`', '', '```text', 'delta tail', '```', '', rendered, '',
    '## Failure of the base `main`', '', '```text', 'base tail', '```', '', '### Failing tests', '',
    runThree, '', runFive, '',
  ].join('\n');
  const expected = { byId: { beta: tests, delta: rendered }, runs: [runThree, runFive] };
  assert.deepEqual(train.readFailureDetails(record), expected);
  assert.deepEqual(train.readFailureDetails(record.replaceAll('\n', '\r\n')), expected);
  assert.deepEqual(train.readFailureDetails('# Train 1\n\n## Boarded\n'), { byId: {}, runs: [] });
});

test('train-failure-record AC-1 findCulprit keeps the run of the smallest red prefix beside its output', () => {
  const probe = (mid) => ({ ok: mid < 2, output: `red at ${mid}`, label: `prefix ${mid}` });
  const full = { ok: false, output: 'full red', label: 'all' };
  assert.deepEqual(train.findCulprit(4, probe, full.output, full).run, probe(2));
  assert.equal(train.findCulprit(3, probe, full.output, full).run, full, 'no probe is red: the full train\'s run');
  assert.equal(train.findCulprit(1, () => assert.fail('no probe for one change'), full.output, full).run, full);
  assert.equal(train.findCulprit(3, probe, full.output).run, null);
});

// ---------------------------------------------------------------- the TAP names (train-failure-record D-4, phase 6)

const hashOf = (file) => createHash('sha256').update(file).digest('hex').slice(0, 8);
// A bounded report keeping one TAP file per name of `files`, each holding `TAP of <file>`.
function tapsOf(files) {
  const from = reportFolder(Object.fromEntries(files.map((file, i) => [`${i}.tap`, `TAP of ${file}\n`])));
  return { taps: files.map((file, i) => ({ file, from: join(from, `${i}.tap`) })) };
}
const copiedAs = (dir, bounded, prefix) => train.copyTaps(bounded, dir, prefix, 'kept').map((t) => t.shown.slice('kept/'.length));
const freshDir = () => join(tmpFolder('devkit-train-taps-'), 'kept');

// Invariant, of the tests below: a kept TAP file's name is one a file system takes, and no kept file overwrites another.
// Layer: train-loop.mjs's `copyTaps`. Suite: this file.
test('train-failure-record D-4 names: a TAP name of 199 or 200 bytes is kept as it is, one of 201 bytes becomes a 200-byte name ending in 8 hex of the path\'s SHA-256', () => {
  const files = [188, 189, 190].map((flat) => `${'a'.repeat(flat - '.test.mjs'.length)}.test.mjs`);
  const dir = freshDir();
  const hashed = `${`run-2__${files[2]}`.slice(0, 187)}-${hashOf(files[2])}.tap`;
  const names = [`run-2__${files[0]}.tap`, `run-2__${files[1]}.tap`, hashed];
  assert.deepEqual(names.map((n) => Buffer.byteLength(n)), [199, 200, 200]);
  assert.deepEqual(copiedAs(dir, tapsOf(files), 'run-2'), names);
  assert.deepEqual(readdirSync(dir).sort(), [...names].sort());
});

test('train-failure-record D-4 collision: two paths that flatten alike keep two TAP files, the later in file order hashed; two that do not keep their plain names', () => {
  const dir = freshDir();
  const names = ['run-2__a.b.test.mjs.tap', `run-2__a.b.test.mjs-${hashOf('a/b.test.mjs')}.tap`];
  assert.deepEqual(copiedAs(dir, tapsOf(['a.b.test.mjs', 'a/b.test.mjs']), 'run-2'), names);
  assert.deepEqual(names.map((n) => readFileSync(join(dir, n), 'utf8')), ['TAP of a.b.test.mjs\n', 'TAP of a/b.test.mjs\n']);
  const apart = freshDir();
  assert.deepEqual(copiedAs(apart, tapsOf(['a/b.test.mjs', 'a/c.test.mjs']), 'run-2'), ['run-2__a.b.test.mjs.tap', 'run-2__a.c.test.mjs.tap']);
});

test('train-failure-record D-4 in the folder: a name already in the folder is not overwritten and the copy is hashed; another file in the folder changes no name', () => {
  const dir = freshDir();
  put(dir, { 'run-2__a.test.mjs.tap': 'of an earlier run\n' });
  const name = `run-2__a.test.mjs-${hashOf('a.test.mjs')}.tap`;
  assert.deepEqual(copiedAs(dir, tapsOf(['a.test.mjs']), 'run-2'), [name]);
  assert.equal(readFileSync(join(dir, 'run-2__a.test.mjs.tap'), 'utf8'), 'of an earlier run\n');
  assert.equal(readFileSync(join(dir, name), 'utf8'), 'TAP of a.test.mjs\n');
  const other = freshDir();
  put(other, { 'other.tap': 'another\n' });
  assert.deepEqual(copiedAs(other, tapsOf(['a.test.mjs']), 'run-2'), ['run-2__a.test.mjs.tap']);
});

const notKept = (file) => ({ file, shown: null, cut: null });

// Invariant, of the tests below: a TAP file that cannot be copied is that file's alone: it is answered as not kept, `copyTaps`
// throws nothing, and a folder it made for nothing does not stay. Layer: train-loop.mjs's `copyTaps`. Suite: this file.
test('train-failure-record D-4 copy error: a TAP file whose source is gone, or whose folder is a file, is answered as not kept, leaves no file and the next one is copied', () => {
  const files = ['a.test.mjs', 'b.test.mjs', 'c.test.mjs'];
  const bounded = tapsOf(files);
  rmSync(bounded.taps[1].from);
  const dir = freshDir();
  const copied = (file) => ({ file, shown: `kept/run-2__${file}.tap`, cut: 0 });
  const answer = train.copyTaps(bounded, dir, 'run-2', 'kept');
  assert.deepEqual(answer, [copied(files[0]), notKept(files[1]), copied(files[2])]);
  assert.deepEqual(readdirSync(dir).sort(), ['run-2__a.test.mjs.tap', 'run-2__c.test.mjs.tap']);
  assert.ok(train.renderDetails(detailsFrom(readOf(), answer), { left: 40000 }).includes('\n- `b.test.mjs` (not kept: the copy failed)\n'));

  const held = join(tmpFolder('devkit-train-taps-'), 'kept');
  writeFileSync(held, 'in the way\n');
  assert.deepEqual(train.copyTaps(tapsOf(files), held, 'run-2', 'kept'), files.map(notKept));
  assert.equal(readFileSync(held, 'utf8'), 'in the way\n');
});

test('train-failure-record D-4 none copied: a call whose every copy fails removes the folder it created', () => {
  const bounded = tapsOf(['a.test.mjs', 'b.test.mjs']);
  for (const tap of bounded.taps) rmSync(tap.from);
  const dir = freshDir();
  assert.deepEqual(train.copyTaps(bounded, dir, 'change-beta', 'kept'), ['a.test.mjs', 'b.test.mjs'].map(notKept));
  assert.equal(existsSync(dir), false);
});

test('train-failure-record D-4 folder kept: a call whose every copy fails leaves a folder that already held TAP files as it was', () => {
  const dir = freshDir();
  put(dir, { 'change-beta__a.test.mjs.tap': 'of an earlier run\n' });
  const bounded = tapsOf(['a.test.mjs']);
  rmSync(bounded.taps[0].from);
  assert.deepEqual(train.copyTaps(bounded, dir, 'change-beta', 'kept'), [notKept('a.test.mjs')]);
  assert.deepEqual(readdirSync(dir), ['change-beta__a.test.mjs.tap']);
  assert.equal(readFileSync(join(dir, 'change-beta__a.test.mjs.tap'), 'utf8'), 'of an earlier run\n');
});

// ---------------------------------------------------------------- the tail's fence (train-failure-record D-6, phase 6)

// A record whose left entry `delta` failed with `leftTail` and whose update run failed with `runTail`.
const tailed = (leftTail, runTail) => ({
  n: 4, base: 'main', result: 'failed', baseSha: H('a'), suite: SUITE, ranAt: H('b'),
  boarded: [{ order: 1, kind: 'change', id: 'alpha', number: 81, head: H('1'), at: '2026-11-23T10:00:00Z' }],
  left: [{ kind: 'change', id: 'delta', number: 84, head: H('4'), why: 'red', detail: 'Failure of `delta`, below', failure: leftTail }],
  runFailures: [{ title: 'Failure of run 2 after merging `main`', tail: runTail, details: null }],
});
// Both tails of `record`, written and read back whole.
function assertTailsRead(leftTail, runTail) {
  const record = tailed(leftTail, runTail);
  const text = train.writeTrainRecord(record);
  const parsed = deliver.parseTrainRecord(text);
  assert.equal(parsed.error, undefined);
  assert.equal(parsed.left[0].failure, leftTail);
  const [run] = train.readFailureDetails(text).runs;
  assert.ok(run.startsWith('## Failure of run 2 after merging `main`\n\n') && run.includes(`text\n${runTail}\n\``), run);
}

// Invariant, of the tests below: no line of an output tail closes its block early or leaves the record unreadable.
// Layer: train-loop.mjs's `writeTrainRecord`, read by `parseTrainRecord` and `readFailureDetails`. Suite: this file.
test('train-failure-record D-6 indented fence: a tail with one or two indented fence lines, in a left entry\'s section and in a run section, parses back whole', () => {
  assertTailsRead('actual:\n   ```\nsuite: 1 fail', 'expected:\n  ```js\n  ```\nsuite: 1 fail');
});

test('train-failure-record D-6 fence at line start: a tail with fence lines of three and four backticks at the line start parses back whole', () => {
  assertTailsRead('actual:\n```\nsuite: 1 fail\n````\ndone', 'expected:\n````\n```\nsuite: 1 fail');
});

// Invariant: the record's writer and reader agree with the checkers' one fence rule (`fenceBlocks`, checker-fence-reader D-4):
// train-loop.mjs holds no fence pattern of its own, and a tail's fence lines read as `fencedLines` reads them.
// Layer: train-loop.mjs's `writeTrainRecord`, read by `parseTrainRecord` and `readFailureDetails`. Suite: this file.
test('checker-fence-reader AC-4 train-loop.mjs holds no fence pattern of its own', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'train-loop.mjs'), 'utf8');
  assert.doesNotMatch(src, /`\{3,\}/);
  assert.doesNotMatch(src, /~\{3,\}/);
  assert.ok(!src.includes('FENCE_LINE'), 'FENCE_LINE is gone');
  assert.ok(!src.includes('closeOf'), 'closeOf is gone');
  assert.match(src, /import \{[^}]*\bfenceBlocks\b[^}]*\} from '\.\/deliver-check\.mjs'/);
});

test('checker-fence-reader AC-4 the record\'s writer and reader agree with fencedLines on the fence rules', () => {
  for (const tail of ['x\n```js\ny', '    ````\nz', '~~~\nw\n~~~', '   ```\n``` x', 'a\n  ````  \nb']) {
    assertTailsRead(tail, tail);
    const text = train.writeTrainRecord(tailed(tail, tail));
    const fenced = deliver.fencedLines(text);
    const lines = text.split(/\r?\n/);
    for (const line of tail.split('\n')) {
      const at = lines.indexOf(line);
      assert.ok(at !== -1 && fenced.has(at + 1), `${JSON.stringify(line)} of ${JSON.stringify(tail)} is inside a fence`);
    }
  }
});

// ---------------------------------------------------------------- the two name lists (train-failure-record D-5, phase 6)

const listRest = (count) => `${count} more (the list's limit of 4000 characters)`;
const rendered = (details) => train.renderDetails(details, { left: 40000 });

// Invariant, of the tests below: a list that names items one by one stays within 4000 characters per owner and says how many
// it did not name. Layer: train-loop.mjs's `renderDetails`. Suite: this file.
test('train-failure-record D-5 not kept list: the TAP files not kept are named whole while their text is at most 4000 characters, all at exactly 4000, the rest counted past it', () => {
  const left = (files) => rendered({ ...detailsFrom(readOf()), bounded: { ...train.keepDetails(readOf()), tapsLeftOut: files } });
  const label = '### Left out\n\n- TAP files not kept (limit 20): ';
  // Two names whose written text, `, ` included, takes `total` characters: each takes its length and two backticks.
  const taking = (total) => ['a'.repeat(1996), 'b'.repeat(total - 2002)];
  for (const total of [3999, 4000]) {
    const [first, second] = taking(total);
    assert.equal(`\`${first}\`, \`${second}\``.length, total);
    assert.equal(left([first, second]), `${label}\`${first}\`, \`${second}\``, `${total} characters`);
  }
  const [first, second] = taking(4001);
  assert.equal(left([first, second]), `${label}\`${first}\`, and ${listRest(1)}`);
  assert.equal(left(['c'.repeat(4100)]), `${label}${listRest(1)}`);
});

test('train-failure-record D-5 reports list: the reports not read are named whole while their lines take at most 4000 characters, all at exactly 4000, the rest counted on a last line', () => {
  const unread = (names) => rendered(detailsFrom(readOf([], [], names.map((name) => ({ name, why: 'not JSON' })))));
  const line = (name) => `- \`${name}\`: not JSON`;
  const taking = (total) => ['a'.repeat(1986), 'b'.repeat(total - 2015)];
  const head = '### Reports not read\n\n';
  const rest = '- 1 more reports not read (the list\'s limit of 4000 characters)';
  for (const total of [3999, 4000]) {
    const names = taking(total);
    assert.equal(names.map(line).join('\n').length, total);
    assert.equal(unread(names), `${head}${names.map(line).join('\n')}`, `${total} characters`);
  }
  const [first, second] = taking(4001);
  assert.equal(unread([first, second]), `${head}${line(first)}\n${rest}`);
  assert.equal(unread(['c'.repeat(4100)]), `${head}${rest}`);
});

// ---------------------------------------------------------------- the budget over kept run sections (train-failure-record D-9, phase 6)

// Invariant: the failing-test text of one record is bounded over every owner, the run sections a rewrite keeps included.
// Layer: train-loop.mjs's `writeTrainRecord`. Suite: this file.
test('train-failure-record D-9 kept runs: a kept run section\'s failing-test text spends the record\'s budget before a new owner\'s', () => {
  const entry = `#### 1. \`x.test.mjs\`\n\n\`\`\`text\ntest: t\n${'e'.repeat(40000)}\n\`\`\``;
  const kept = `## Failure of run 2 after merging \`main\`\n\n\`\`\`text\nred\n\`\`\`\n\n### Failing tests\n\n1 failing test in the run of \`alpha\` at \`${HEAD}\`.\n\n${entry}`;
  const added = { title: 'Failure of run 3 after merging `main`', tail: 'red again', details: detailsFrom(readOf([failing('a.test.mjs', 'n')]), [], 'alpha') };
  const text = train.writeTrainRecord({ ...tailed('tail', 'unused'), runFailures: [kept, added] });
  assert.ok(text.includes(kept), 'the kept section is written whole');
  const run = text.slice(text.indexOf('## Failure of run 3'));
  assert.ok(!run.includes('#### '), run);
  assert.ok(run.includes('### Left out\n\n- 1 more failing tests are not named (the record\'s size limit of 40000 characters).'), run);
});

// Invariant: a TAP file with no free name overwrites nothing: it is that file's alone, as a copy error is. Layer: train-loop.mjs's
// `copyTaps`. Suite: this file.
test('train-failure-record D-4 both taken: a file whose plain and hashed names are both in the folder is answered as not kept, both stay as they were and the next one is copied', () => {
  const dir = freshDir();
  const held = { 'run-2__a.test.mjs.tap': 'plain, of an earlier run\n', [`run-2__a.test.mjs-${hashOf('a.test.mjs')}.tap`]: 'hashed, of an earlier run\n' };
  put(dir, held);
  assert.deepEqual(train.copyTaps(tapsOf(['a.test.mjs', 'b.test.mjs']), dir, 'run-2', 'kept'), [notKept('a.test.mjs'), { file: 'b.test.mjs', shown: 'kept/run-2__b.test.mjs.tap', cut: 0 }]);
  for (const [name, text] of Object.entries(held)) assert.equal(readFileSync(join(dir, name), 'utf8'), text);
  assert.deepEqual(readdirSync(dir).sort(), [...Object.keys(held), 'run-2__b.test.mjs.tap'].sort());
});

// Invariant: a copy that fails halfway leaves nothing at its name. Layer: train-loop.mjs's `copyTaps`, in a process of its own
// whose file size limit makes a real write stop with EFBIG after its first bytes. Suite: this file.
test('train-failure-record D-4 partial: a copy that fails halfway leaves no file of its name, is answered as not kept and the next one is copied', () => {
  const folder = tmpFolder('devkit-train-partial-');
  const dir = join(folder, 'kept');
  const large = 'y'.repeat(65536);
  put(folder, { 'large.tap': large, 'small.tap': 'TAP small\n' });
  const bounded = { taps: [{ file: 'a.test.mjs', from: join(folder, 'large.tap') }, { file: 'b.test.mjs', from: join(folder, 'small.tap') }] };
  // The shell ignores SIGXFSZ, so a write past the limit fails with EFBIG instead of ending the process.
  put(folder, {
    'copy.mjs': [
      "import { readFileSync, statSync, writeFileSync } from 'node:fs';",
      `import { copyTaps } from ${JSON.stringify(pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), 'train-loop.mjs')).href)};`,
      'let premise = null;',
      `try { writeFileSync(${JSON.stringify(join(folder, 'premise.tap'))}, readFileSync(${JSON.stringify(bounded.taps[0].from)})); }`,
      `catch (e) { premise = { code: e.code, left: statSync(${JSON.stringify(join(folder, 'premise.tap'))}).size }; }`,
      `const answer = copyTaps(${JSON.stringify(bounded)}, ${JSON.stringify(dir)}, 'run-2', 'kept');`,
      'process.stdout.write(JSON.stringify({ premise, answer }));',
      '',
    ].join('\n'),
  });
  const r = spawnSync('bash', ['-c', 'trap \'\' XFSZ; ulimit -f 8; exec "$0" "$1"', process.execPath, join(folder, 'copy.mjs')], { encoding: 'utf8' });
  assert.equal(r.status, 0, `${r.signal} ${r.stderr}`);
  const { premise, answer } = JSON.parse(r.stdout);
  assert.equal(premise?.code, 'EFBIG', 'the premise: a write of the large TAP fails under the limit');
  assert.ok(premise.left > 0 && premise.left < large.length, `the premise: that write leaves a partial file, here of ${premise.left} bytes`);
  assert.deepEqual(answer, [notKept('a.test.mjs'), { file: 'b.test.mjs', shown: 'kept/run-2__b.test.mjs.tap', cut: 0 }]);
  assert.deepEqual(readdirSync(dir), ['run-2__b.test.mjs.tap']);
  assert.equal(readFileSync(join(dir, 'run-2__b.test.mjs.tap'), 'utf8'), 'TAP small\n');
});

// ---------------------------------------------------------------- the pull request body (train-record-body-bound)
// Invariant: the body a train's pull request gets is at most 65,000 characters; a record within that is its own body; a longer one keeps a
// start of the record cut before a `## ` heading outside every fence, then the note with the right count. Layer: train-loop.mjs's `bodyOf`.
// Suite: the delivery-train files, this file. The texts are synthetic: a head of the record's shape and `## ` sections padded with 'x'.

const BODY_HEAD = '# Train 4\n\n- Base: `main`\n\n';
const NOTE_LINE = /^> devkit-train: this body is cut to fit GitHub's limit of 65,536 characters; the last (\d+) characters of the record are left out\. The whole record is `openspec\/trains\/4\.md` on the branch `train\/4`\.$/;
// The note of a cut body: its last line (the body ends with a newline) and the count it names.
const noteOfBody = (body) => {
  const lines = body.split('\n');
  assert.equal(lines.at(-1), '', 'the body ends with a newline');
  const m = NOTE_LINE.exec(lines.at(-2));
  assert.ok(m, `the body ends with the note, here: ${lines.at(-2).slice(0, 120)}`);
  return { count: Number(m[1]), lines: lines.slice(0, -2) };
};

test('delivery-train train-record-body-bound AC-2 within: a record of 65,000 characters is its own body, one of 65,001 is cut', () => {
  const section = '## Boarded\n\n';
  const at = (length) => `${BODY_HEAD}${section}${'x'.repeat(length - BODY_HEAD.length - section.length)}`;
  const whole = at(65000);
  assert.equal(whole.length, 65000);
  assert.equal(train.bodyOf(whole, 4), whole);
  const over = at(65001);
  assert.equal(over.length, 65001);
  const body = train.bodyOf(over, 4);
  assert.notEqual(body, over);
  assert.ok(body.length <= 65000, `the body is ${body.length} characters`);
  noteOfBody(body);
});

test('delivery-train train-record-body-bound AC-3 sections: a long record keeps whole sections before a heading outside fences and counts the rest', () => {
  const section = (name) => `## ${name}\n\n${'a'.repeat(30000)}\n\n`;
  const text = `${BODY_HEAD}${section('One')}${section('Two')}${section('Three')}`;
  const body = train.bodyOf(text, 4);
  const cut = text.indexOf('## Three');
  const kept = text.slice(0, cut - 1); // the lines before the cut heading, joined
  assert.ok(body.length <= 65000, `the body is ${body.length} characters`);
  assert.ok(body.startsWith(kept.replace(/\n+$/, '')), 'the body starts with the head and the first two sections');
  assert.ok(body.includes('## Two') && !body.includes('## Three'));
  const { count, lines } = noteOfBody(body);
  assert.equal(count, text.length - kept.length);
  const last = lines.length - 1; // 1-based: the last text line, before the blank line of the note
  assert.ok(!deliver.fencedLines(body).has(last), 'the last kept line is outside every fence');
});

test('delivery-train train-record-body-bound AC-3 fence: a ## line inside a fenced tail is no cut point', () => {
  const text = `${BODY_HEAD}## A\n\n${'a'.repeat(20000)}\n\n## Failure of \`x\`\n\n\`\`\`text\n${'b'.repeat(20000)}\n## not a heading\n${'c'.repeat(30000)}\n\`\`\`\n\n## Last\n\nend\n`;
  const body = train.bodyOf(text, 4);
  assert.ok(body.length <= 65000, `the body is ${body.length} characters`);
  const { count } = noteOfBody(body);
  assert.ok(!body.includes('## not a heading') && !body.includes('bbbb'), 'nothing of the fenced tail is kept');
  assert.ok(body.includes('## A'), 'the section before the fence is kept');
  assert.equal(count, text.length - (text.indexOf('## Failure of') - 1));
  assert.equal(body.split('\n').filter((l) => /^```/.test(l)).length % 2, 0, 'every fence the body keeps is closed');
});

test('delivery-train train-record-body-bound AC-3 first section: a first section over the limit leaves the head and the note, and a head over it the title and the note', () => {
  const one = `${BODY_HEAD}## Boarded\n\n${'x'.repeat(70000)}\n`;
  const first = train.bodyOf(one, 4);
  assert.equal(first.length <= 65000, true);
  const { count, lines } = noteOfBody(first);
  assert.deepEqual(lines, ['# Train 4', '', '- Base: `main`', ''], 'the lines before the first heading');
  assert.equal(count, one.length - (BODY_HEAD.length - 1));
  const long = `# Train 4\n${'y'.repeat(70000)}\n## B\n\nz\n`;
  const second = train.bodyOf(long, 4);
  const noted = noteOfBody(second);
  assert.deepEqual(noted.lines, ['# Train 4', '']);
  assert.equal(noted.count, long.length);
  assert.ok(second.length <= 65000);
});

// ---------------------------------------------------------------- the record's names budget (train-record-list-budget)
// Invariant, of the tests below: the lists that name items one by one take at most 12,000 characters per record, every owner still in
// the record, each list saying which limit cut it. Layer: train-loop.mjs's `writeTrainRecord` and `renderDetails`, unit level. Suite: the
// delivery-train files, this file.

const RECORD_REST = "(the record's limit of 12000 characters)";
const LIST_REST = "(the list's limit of 4000 characters)";
const TAP_LABEL = '- TAP files not kept (limit 20): ';
const reportLine = (name) => `- \`${name}\`: not JSON`;
// Two TAP names whose written text, `, ` included, takes `total` characters (at least 2004).
const tapsTaking = (total, mark = 'a') => [mark.repeat(1996), 'b'.repeat(total - 2002)];
// Two report names whose lines, the newline included, take `total` characters (at least 2016).
const reportsTaking = (total, mark = 'a') => [mark.repeat(1986), 'b'.repeat(total - 2015)];
// The details of an owner whose TAP files not kept are `files` and whose reports not read are `names`.
const listsOf = (files, names) => ({
  ...detailsFrom(readOf([], [], names.map((name) => ({ name, why: 'not JSON' })))),
  bounded: { ...train.keepDetails(readOf([], [], names.map((name) => ({ name, why: 'not JSON' })))), tapsLeftOut: files },
});
// A red record whose left entries `c0`, `c1`, ... carry `details` in order.
const leaversRecord = (details, runFailures = []) => ({
  ...tailed('tail', 'unused'),
  left: details.map((d, i) => ({ kind: 'change', id: `c${i}`, number: 90 + i, head: H(String(i)), why: 'red', detail: `Failure of \`c${i}\`, below`, failure: `tail of c${i}`, details: d })),
  runFailures,
});
// The names a written text's lists take, by the measure of the spec: the TAP line's names, the trailing count removed, and the report
// lines of each `### Reports not read` list, its count line removed. Measured with this file's own expressions, never with the module's.
function listMeasures(text) {
  const taps = [...text.matchAll(/^- TAP files not kept \(limit 20\): (.*)$/gm)]
    .map((m) => m[1].replace(/(?:^|, and )\d+ more \(the (?:list|record)'s limit of \d+ characters\)$/, '').length);
  const reports = [...text.matchAll(/^### Reports not read\n\n((?:.+\n?)*)/gm)]
    .map((m) => m[1].replace(/\n$/, '').split('\n').filter((l) => !/^- \d+ more reports not read \(/.test(l)).join('\n').length);
  return { taps, reports, total: [...taps, ...reports].reduce((a, b) => a + b, 0) };
}

test('delivery-train train-record-list-budget AC-1 AC-2 AC-6 ten owners: the lists of ten leavers take at most 12000 characters together and every owner keeps its section and row', () => {
  const taps = tapsTaking(4000);
  const reports = reportsTaking(4000);
  assert.equal(taps.map((n) => `\`${n}\``).join(', ').length, 4000);
  assert.equal(reports.map(reportLine).join('\n').length, 4000);
  const text = train.writeTrainRecord(leaversRecord(Array.from({ length: 10 }, () => listsOf(taps, reports))));
  for (let i = 0; i < 10; i += 1) {
    assert.ok(text.includes(`\n## Failure of \`c${i}\`\n`), `c${i}'s section`);
    assert.ok(text.includes(`| change | \`c${i}\` | #${90 + i} |`), `c${i}'s row`);
  }
  const sections = text.split(/^## Failure of `c\d`$/m).slice(1);
  assert.equal(sections.length, 10);
  const wholeTaps = `${TAP_LABEL}${taps.map((n) => `\`${n}\``).join(', ')}`;
  const wholeReports = `### Reports not read\n\n${reports.map(reportLine).join('\n')}`;
  const tapsCounted = `${TAP_LABEL}2 more ${RECORD_REST}`;
  const reportsCounted = `### Reports not read\n\n- 2 more reports not read ${RECORD_REST}`;
  assert.ok(sections[0].includes(wholeTaps) && sections[0].includes(wholeReports), 'c0 names both lists whole');
  assert.ok(sections[1].includes(wholeTaps), 'c1 names its TAP list whole');
  assert.ok(sections[1].includes(reportsCounted), sections[1].slice(-300));
  for (const section of sections.slice(2)) {
    assert.ok(section.includes(tapsCounted), section.slice(0, 400));
    assert.ok(section.includes(reportsCounted), section.slice(-300));
  }
  const { total } = listMeasures(text);
  assert.equal(total, 12000);
  assert.ok(total <= 12000);
});

test('delivery-train train-record-list-budget AC-3 edge: lists of 11999 and 12000 characters are written whole, one of 12001 loses its last item to the record\'s count', () => {
  const first = listsOf(tapsTaking(4000), reportsTaking(4000));
  const one = 'd'.repeat(998);
  assert.equal(`\`${one}\``.length, 1000);
  // Two report lines whose text, the newline included, takes `total` characters: the first 1500.
  const lastTaking = (total) => ['e'.repeat(1486), 'f'.repeat(total - 1501 - 14)];
  for (const total of [2999, 3000]) {
    const names = lastTaking(total);
    assert.equal(names.map(reportLine).join('\n').length, total);
    const text = train.writeTrainRecord(leaversRecord([first, listsOf([one], names)]));
    assert.ok(text.includes(`### Reports not read\n\n${names.map(reportLine).join('\n')}\n`), `${total} characters: the last list whole`);
    assert.ok(!text.includes(RECORD_REST), `${total} characters: nothing counted`);
    assert.equal(listMeasures(text).total, 9000 + total);
  }
  const names = lastTaking(3001);
  assert.equal(names.map(reportLine).join('\n').length, 3001);
  const text = train.writeTrainRecord(leaversRecord([first, listsOf([one], names)]));
  assert.ok(text.includes(`${TAP_LABEL}\`${one}\`\n`), 'the second owner\'s TAP list whole');
  assert.ok(text.includes(`### Reports not read\n\n${reportLine(names[0])}\n- 1 more reports not read ${RECORD_REST}\n`), text.slice(-400));
  assert.equal(listMeasures(text).total, 10500);
});

test('delivery-train train-record-list-budget AC-4 within: one owner within both limits is written as before, and a budget with no names field changes nothing', () => {
  const d = listsOf(tapsTaking(4000), reportsTaking(4000));
  const before = train.renderDetails(d, { left: 40000 });
  const budget = { left: 40000, names: 12000 };
  assert.equal(train.renderDetails(d, budget), before);
  assert.equal(budget.names, 4000);
  assert.ok(!before.includes(RECORD_REST) && !before.includes(LIST_REST), before.slice(-200));
  assert.ok(train.writeTrainRecord(leaversRecord([d])).includes(`\n${before}\n`));
});

test('delivery-train train-record-list-budget D-3 kept: a kept run section\'s lists spend the budget before the new run\'s', () => {
  const keptTaps = tapsTaking(4000, 'k').map((n) => `\`${n}\``).join(', ');
  const keptReports = reportsTaking(4000, 'k').map(reportLine).join('\n');
  assert.equal(keptTaps.length, 4000);
  assert.equal(keptReports.length, 4000);
  const lists = `### Left out\n\n${TAP_LABEL}${keptTaps}, and 3 more ${LIST_REST}\n\n### Reports not read\n\n${keptReports}\n- 2 more reports not read ${LIST_REST}`;
  const kept = `## Failure of run 2 after merging \`main\`\n\n\`\`\`text\nred\n${TAP_LABEL}\`zz\`\n\`\`\`\n\n${lists}`;
  const newTaps = tapsTaking(4000, 'n');
  const added = { title: 'Failure of run 3 after merging `main`', tail: 'red again', details: listsOf(newTaps, ['one.json']) };
  const text = train.writeTrainRecord(leaversRecord([], [kept, added]));
  assert.ok(text.includes(kept), 'the kept section is written whole');
  const run = text.slice(text.indexOf('## Failure of run 3'));
  assert.ok(run.includes(`${TAP_LABEL}${newTaps.map((n) => `\`${n}\``).join(', ')}\n`), 'the new run\'s TAP list whole');
  assert.ok(run.includes(`### Reports not read\n\n- 1 more reports not read ${RECORD_REST}`), run.slice(-300));

  // A kept section that opens a fence it never closes before its lists: nothing after the fence counts.
  const open = `## Failure of run 2 after merging \`main\`\n\n\`\`\`text\nred\n\n${lists}`;
  const second = train.writeTrainRecord(leaversRecord([], [open, added]));
  const run2 = second.slice(second.indexOf('## Failure of run 3'));
  assert.ok(run2.includes(`${TAP_LABEL}${newTaps.map((n) => `\`${n}\``).join(', ')}\n`), 'the new run\'s TAP list whole');
  assert.ok(run2.includes(`### Reports not read\n\n${reportLine('one.json')}`), run2.slice(-300));
  assert.ok(!run2.includes(RECORD_REST), run2.slice(-300));
});

// Invariant: an owner's kept text (`left[].kept`, what `readFailureDetails` keeps after its tail) spends the record's names budget
// before the next owner's lists are written. Layer: train-loop.mjs's `writeTrainRecord`, unit level. Suite: the delivery-train files,
// this file.
test('delivery-train train-record-list-budget D-3 kept owner: an owner\'s kept lists spend the budget before the next owner\'s', () => {
  const keptTaps = tapsTaking(4000, 'k').map((n) => `\`${n}\``).join(', ');
  const keptReports = reportsTaking(4000, 'k').map(reportLine).join('\n');
  assert.equal(keptTaps.length + keptReports.length, 8000);
  // The kept text of `c0` as `readFailureDetails` reads it back: what followed its tail's fenced block, lists cut by their own limit.
  const kept = `### Left out\n\n${TAP_LABEL}${keptTaps}, and 3 more ${LIST_REST}\n\n### Reports not read\n\n${keptReports}\n- 2 more reports not read ${LIST_REST}`;
  const newTaps = tapsTaking(4000, 'n');
  const newReports = reportsTaking(4000, 'm');
  const recordWith = (keptText) => {
    const record = leaversRecord([null, listsOf(newTaps, newReports)]);
    return { ...record, left: record.left.map((l, i) => (i === 0 ? { ...l, kept: keptText } : l)) };
  };
  const wholeTaps = `${TAP_LABEL}${newTaps.map((n) => `\`${n}\``).join(', ')}\n`;
  const wholeReports = `### Reports not read\n\n${newReports.map(reportLine).join('\n')}`;

  // Without the kept text, c1's 8000 characters of lists fit the record's 12000 and are written whole.
  const alone = train.writeTrainRecord(recordWith(null));
  const aloneRun = alone.slice(alone.indexOf('## Failure of `c1`'));
  assert.ok(aloneRun.includes(wholeTaps) && aloneRun.includes(wholeReports), aloneRun.slice(-300));
  assert.ok(!alone.includes(RECORD_REST), alone.slice(-300));

  // With it, the kept 8000 leave c1 4000: its TAP list whole, its reports counted with the record's wording.
  const text = train.writeTrainRecord(recordWith(kept));
  assert.ok(text.includes(`\n${kept}\n`), 'c0\'s kept text is written whole');
  const run = text.slice(text.indexOf('## Failure of `c1`'));
  assert.ok(run.includes(wholeTaps), 'c1\'s TAP list whole');
  assert.ok(run.includes(`### Reports not read\n\n- 2 more reports not read ${RECORD_REST}`), run.slice(-300));
  const { total } = listMeasures(text);
  assert.equal(total, 12000);
  assert.ok(total <= 12000);
});

test('delivery-train train-record-list-budget AC-2 exhausted: an owner reached with the budget at zero writes only the count line, with the record\'s wording, and still keeps its section', () => {
  const full = listsOf(tapsTaking(4000), reportsTaking(4000));
  const spending = listsOf(tapsTaking(4000, 'c'), []);
  const last = listsOf(['x.test.mjs', 'y.test.mjs'], ['r.json']);
  const text = train.writeTrainRecord(leaversRecord([full, spending, last]));
  assert.equal(listMeasures(text).total, 12000);
  const section = text.slice(text.indexOf('## Failure of `c2`'));
  assert.equal(section, `## Failure of \`c2\`\n\n\`\`\`text\ntail of c2\n\`\`\`\n\n### Left out\n\n${TAP_LABEL}2 more ${RECORD_REST}\n\n### Reports not read\n\n- 1 more reports not read ${RECORD_REST}\n`);
  assert.ok(text.includes('| change | `c2` | #92 |'), 'c2 keeps its row');
  const budget = { left: 40000, names: 0 };
  assert.equal(train.renderDetails(last, budget), `### Left out\n\n${TAP_LABEL}2 more ${RECORD_REST}\n\n### Reports not read\n\n- 1 more reports not read ${RECORD_REST}`);
  assert.equal(budget.names, 0, 'the budget does not go below zero');
});

test('delivery-train train-record-list-budget AC-2 which limit: a list cut by its own 4000 characters says the list\'s limit, and one cut by the record\'s budget says the record\'s limit', () => {
  const [first, second] = tapsTaking(4001);
  const byList = train.renderDetails(listsOf([first, second], []), { left: 40000, names: 12000 });
  assert.equal(byList, `### Left out\n\n${TAP_LABEL}\`${first}\`, and 1 more ${LIST_REST}`);
  const [a, b] = tapsTaking(4000);
  const byRecord = train.renderDetails(listsOf([a, b], []), { left: 40000, names: 2000 });
  assert.equal(byRecord, `### Left out\n\n${TAP_LABEL}\`${a}\`, and 1 more ${RECORD_REST}`);
  // An item past the list's own limit is the list's to count, whatever the record's budget left.
  assert.equal(train.renderDetails(listsOf(['c'.repeat(4100)], []), { left: 40000, names: 100 }), `### Left out\n\n${TAP_LABEL}1 more ${LIST_REST}`);
});
