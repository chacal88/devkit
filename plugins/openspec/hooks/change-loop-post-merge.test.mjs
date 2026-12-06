// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs
// change-loop.test.mjs, part 5 of 5 (fast-suite D-6): its sections "post-merge-validate, phase 1 (D-1 to D-3)" to "post-merge-validate, phase 3: skill, documents, roadmap (AC-10)", lines 2817 to 3300 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in change-loop-fixtures.mjs.
// The header of the file before the split: change-coordinator, part 1 of 3 (suite-speed D-11; the other parts are change-loop-compozy.test.mjs and change-loop-remote.test.mjs): the loop, its commands and its locks (phase 1: settings, replies and the decision; phase 2: start, open, script, wait; phase 3: the locks). What the three parts share is in change-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, existsSync, readdirSync, utimesSync, chmodSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { gitRepo, put, commitAll, git, roundRepo, cleanEnvLoop as cleanEnv, FLOWS, nextOf, rowOf, run, head, planChange } from './test-fixtures.mjs';
import { approvalState } from './deliver-check.mjs';
import * as DC from './deliver-check.mjs';
import { review } from './deliver-check-fixtures.mjs';
import { fingerprint, collectFlow, computeFlow } from './flow-check.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { exitCodeOf, main, HOOKS_DIR, MESSAGES, render } from './change-loop.mjs';
import {
  PLANNER, read, says, build, next, parsed, deliveredChange, readRepo, IDENT, prJson, check, NO_TALK, buildRep, PMV_SHA, PMV_ERRORS, pmvRec, pmvFacts, VERIFIER,
} from './change-loop-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---------------------------------------------------------------- post-merge-validate, phase 1 (D-1 to D-3)

// Invariant: after a merge of the base the loop checks the plan with `openspec validate <id> --type change --strict`; the pieces are the sha of
// the merge (baseMergeOf), the record of the check (readMergeCheck) and the command that writes it (merge-check). Layer: the loop's
// own commands. Suite: this file. Every merge is made in a temporary repository; none reads this repository's history.

// The export of `change-loop.mjs` a phase-1 test reaches, as a function, or a failure that names it.
const pmvExport = (name) => {
  assert.equal(typeof changeLoopModule[name], 'function', `change-loop.mjs exports ${name}`);
  return changeLoopModule[name];
};

const PMV_ROADMAP = '# Roadmap\n\n## Round 1: x\n- [ ] feat\n';
const PMV_SCENARIO = (name) => `#### Scenario: ${name}\n- **WHEN** the thing runs\n- **THEN** it works\n`;
// The canonical spec `openspec/specs/cap/spec.md` with one requirement and the scenarios named.
const pmvSpec = (...scenarios) => `# cap Specification\n\n## Purpose\nThe capability holds a thing that works, so the change has something to modify.\n\n## Requirements\n\n### Requirement: Thing works\nThe system SHALL make the thing work.\n\n${scenarios.map(PMV_SCENARIO).join('\n')}`;
// The change's delta: MODIFIES that requirement and carries the scenarios named.
const pmvDelta = (...scenarios) => `## MODIFIED Requirements\n\n### Requirement: Thing works\nThe system SHALL make the thing work, differently.\n\n${scenarios.map(PMV_SCENARIO).join('\n')}`;
const PMV_PROPOSAL = '# Proposal\n\n## Why\n\nThe thing needs to work in a new way, which this sentence explains at enough length.\n\n## What Changes\n\n- The thing works differently.\n';
const pmvHeader = (stage, commit) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${commit} -->\n`;

// A bare origin, a clone and a worktree `feat` whose change modifies the requirement of `openspec/specs/cap/spec.md` and keeps its
// one scenario, every plan file with a passed stage header, all committed on the branch `feat`.
function pmvRepo({ spec = 'cap' } = {}) {
  const t = roundRepo({ roadmap: PMV_ROADMAP, config: 'schema: devkit-lite\n', files: { [`openspec/specs/${spec}/spec.md`]: pmvSpec('First') } });
  const wt = t.addWt('feat');
  const base = git(wt, 'rev-parse', 'HEAD');
  const dir = (f) => `openspec/changes/feat/${f}`;
  put(wt, {
    [dir('.openspec.yaml')]: 'schema: devkit-lite\n',
    [dir('proposal.md')]: `${pmvHeader('proposal', base)}${PMV_PROPOSAL}`,
    [dir(`specs/${spec}/spec.md`)]: `${pmvHeader('specs', base)}${pmvDelta('First')}`,
    [dir('tasks.md')]: `${pmvHeader('tasks', base)}# Tasks\n\n## 1. First\n- [x] 1.1 code\n`,
    'src/feat.txt': 'code\n',
  });
  commitAll(wt, 'the change');
  return { t, wt };
}

// Origin gets `files`, then the worktree merges it with a merge commit; returns the merge's sha.
function pmvMerge({ t, wt }, files, message = 'origin moves') {
  t.commitOrigin(files, message);
  git(wt, 'merge', '-q', '--no-ff', '--no-edit', 'origin/main');
  return git(wt, 'rev-parse', 'HEAD');
}

const pmvRecordFile = (wt, id = 'feat') => join(git(wt, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'devkit', 'merge-check', `${id}.json`);
const pmvRecord = (wt, id = 'feat') => (existsSync(pmvRecordFile(wt, id)) ? JSON.parse(readFileSync(pmvRecordFile(wt, id), 'utf8')) : null);
const pmvCheck = (wt, extra = {}, id = 'feat') => {
  const r = main(['merge-check', id, '--lang', 'en'], { cwd: wt, env: cleanEnv, ...extra });
  return { r, body: r.stdout.trim().startsWith('{') ? JSON.parse(r.stdout) : null };
};
// Every `devkit-stage` line of the change folder, by file; a file with none (the committed merge-check record) is no entry, and a file that loses its header drops out of the list.
const pmvHeaderLines = (wt, id = 'feat') => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  return walk(join(wt, 'openspec', 'changes', id)).sort().map((f) => [f, readFileSync(f, 'utf8').split('\n').filter((l) => l.includes('devkit-stage'))])
    .filter(([, lines]) => lines.length > 0);
};

test('post-merge-validate 1: baseMergeOf gives the newest merge on the branch that origin/<base> does not hold, else null', () => {
  const baseMergeOf = pmvExport('baseMergeOf');
  const bare = gitRepo();
  assert.equal(baseMergeOf(bare, 'origin/main'), null, 'no origin/main at all');

  const r = pmvRepo();
  assert.equal(baseMergeOf(r.wt, 'origin/main'), null, 'no merge on the branch');
  const first = pmvMerge(r, { 'docs/a.txt': 'a\n' });
  assert.equal(baseMergeOf(r.wt, 'origin/main'), first, 'one merge');
  put(r.wt, { 'src/more.txt': 'more\n' });
  commitAll(r.wt, 'a plain commit after the merge');
  assert.equal(baseMergeOf(r.wt, 'origin/main'), first, 'a plain commit after it: still the merge');
  const second = pmvMerge(r, { 'docs/b.txt': 'b\n' });
  assert.notEqual(second, first);
  assert.equal(baseMergeOf(r.wt, 'origin/main'), second, 'two merges: the newer');

  git(r.wt, 'push', '-q', 'origin', 'HEAD:main');
  assert.equal(baseMergeOf(r.wt, 'origin/main'), null, 'the branch merged into origin/main: its merges are reachable from it');
});

test('post-merge-validate 1: baseMergeOf sees a merge made in another clone and brought by git pull --ff-only', () => {
  const baseMergeOf = pmvExport('baseMergeOf');
  const r = pmvRepo();
  git(r.wt, 'push', '-q', 'origin', 'feat');
  r.t.commitOrigin({ 'docs/a.txt': 'a\n' }, 'origin moves');
  const other = join(tmpFolder('devkit-pmv-other-'), 'clone');
  git(r.t.main, 'clone', '-q', r.t.originDir, other);
  git(other, 'checkout', '-q', 'feat');
  git(other, 'merge', '-q', '--no-ff', '--no-edit', 'origin/main');
  git(other, 'push', '-q', 'origin', 'feat');
  git(r.wt, 'pull', '-q', '--ff-only', 'origin', 'feat');
  assert.equal(baseMergeOf(r.wt, 'origin/main'), git(r.wt, 'rev-parse', 'HEAD'));
});

test('post-merge-validate 1: mergeCheckFile is in the git common directory and readMergeCheck takes only a whole record of the change', () => {
  const mergeCheckFile = pmvExport('mergeCheckFile');
  const readMergeCheck = pmvExport('readMergeCheck');
  const r = pmvRepo();
  assert.equal(mergeCheckFile(r.wt, 'feat'), pmvRecordFile(r.wt, 'feat'));
  assert.ok(!mergeCheckFile(r.wt, 'feat').startsWith(r.wt), 'never in the worktree');

  const dir = tmpFolder('devkit-pmv-record-');
  const whole = { version: 1, change: 'feat', merge: 'a1b2c3d4'.repeat(5), result: 'red', reds: 2, fingerprint: 'abc123def456', errors: '- ERROR x', error: null, at: '2026-11-23T10:00:00.000Z' };
  const write = (name, body) => { const f = join(dir, name); writeFileSync(f, typeof body === 'string' ? body : JSON.stringify(body)); return f; };
  const bad = {
    empty: '', truncated: '{"version":1,', 'not JSON': 'not json at all', 'an array': '[]',
    'version 2': { ...whole, version: 2 }, 'another change': { ...whole, change: 'other' }, 'a short sha': { ...whole, merge: 'a1b2c3d' },
    'a sha that is not hex': { ...whole, merge: 'z'.repeat(40) }, 'an unknown result': { ...whole, result: 'maybe' },
    'reds -1': { ...whole, reds: -1 }, 'reds 1.5': { ...whole, reds: 1.5 }, 'reds a string': { ...whole, reds: '1' },
    'no fingerprint': { ...whole, fingerprint: undefined },
  };
  assert.equal(readMergeCheck(join(dir, 'missing.json'), 'feat'), null, 'missing');
  for (const [name, body] of Object.entries(bad)) assert.equal(readMergeCheck(write(`${name.replace(/\W/g, '-')}.json`, body), 'feat'), null, name);
  assert.deepEqual(readMergeCheck(write('whole.json', whole), 'feat'), whole);
  for (const result of ['green', 'red', 'cannot-run']) assert.equal(readMergeCheck(write(`${result}.json`, { ...whole, result }), 'feat')?.result, result, result);
});

test('post-merge-validate 1: the command on a valid change after a merge answers green, records it and commits only its folder record', () => {
  const r = pmvRepo();
  const merge = pmvMerge(r, { 'docs/a.txt': 'a\n' });
  const headers = pmvHeaderLines(r.wt);
  const before = git(r.wt, 'status', '--porcelain');
  const taken = git(r.wt, 'rev-parse', 'HEAD');
  const { r: out, body } = pmvCheck(r.wt);
  assert.equal(out.code, 0, out.stdout + out.stderr);
  assert.deepEqual([body.version, body.change, body.base, body.merge, body.result, body.reds], [1, 'feat', 'main', merge, 'green', 0]);
  const record = pmvRecord(r.wt);
  assert.deepEqual([record.version, record.change, record.merge, record.result, record.reds], [1, 'feat', merge, 'green', 0]);
  assert.equal(record.fingerprint, fingerprint(r.wt, taken), 'the record holds the fingerprint taken before the CLI ran');
  assert.equal(git(r.wt, 'rev-parse', 'HEAD^'), taken, 'one new commit');
  assert.deepEqual(git(r.wt, 'diff', '--name-only', 'HEAD^', 'HEAD').split('\n'), ['openspec/changes/feat/merge-check.json'], 'its only path is the folder record');
  assert.equal(git(r.wt, 'status', '--porcelain'), before, 'nothing else in the worktree changed');
  assert.deepEqual(pmvHeaderLines(r.wt), headers, 'every stage header line is as it was');
});

test('post-merge-validate 1: a merge that brings a scenario the delta drops is red, counted by merge, and green once the delta carries it', () => {
  const r = pmvRepo();
  pmvMerge(r, { 'docs/a.txt': 'a\n' });
  assert.equal(pmvCheck(r.wt).body.result, 'green', 'the fixture validates after a merge that changes nothing of the spec');

  const merge = pmvMerge(r, { 'openspec/specs/cap/spec.md': pmvSpec('First', 'Second added on main') }, 'main adds a scenario');
  assert.equal(git(r.wt, 'diff', '--name-only', 'HEAD^1', 'HEAD').split('\n').filter((f) => f.startsWith('openspec/changes/feat/')).length, 0, 'the merge touches nothing of the change');
  const headers = pmvHeaderLines(r.wt);
  const first = pmvCheck(r.wt);
  assert.equal(first.r.code, 0, 'a red check still exits 0: the session runs next either way');
  assert.deepEqual([first.body.merge, first.body.result, first.body.reds], [merge, 'red', 1]);
  assert.match(first.body.errors, /Thing works/);
  assert.match(first.body.errors, /Second added on main/);
  assert.equal(pmvRecord(r.wt).reds, 1);
  assert.deepEqual([pmvCheck(r.wt).body.result, pmvRecord(r.wt).reds], ['red', 2], 'the same merge again: counted on');
  assert.deepEqual(pmvHeaderLines(r.wt), headers, 'a red check touches no stage header');

  put(r.wt, { 'openspec/changes/feat/specs/cap/spec.md': `${pmvHeader('specs', merge)}${pmvDelta('First', 'Second added on main')}` });
  const fixed = pmvCheck(r.wt);
  assert.deepEqual([fixed.body.result, fixed.body.reds], ['green', 0]);
  assert.deepEqual([pmvRecord(r.wt).result, pmvRecord(r.wt).reds], ['green', 0]);
});

test('post-merge-validate 1: a change that shares its name with a canonical spec is checked as the change: green, or red on a bad delta, never cannot-run', () => {
  const r = pmvRepo({ spec: 'feat' });
  pmvMerge(r, { 'docs/a.txt': 'a\n' });
  const green = pmvCheck(r.wt);
  assert.equal(green.r.code, 0, green.r.stdout + green.r.stderr);
  assert.deepEqual([green.body.result, green.body.error], ['green', null], 'the CLI is told the id names a change');

  pmvMerge(r, { 'openspec/specs/feat/spec.md': pmvSpec('First', 'Second added on main') }, 'main adds a scenario');
  const red = pmvCheck(r.wt);
  assert.deepEqual([red.body.result, red.body.error], ['red', null]);
  assert.match(red.body.errors, /Second added on main/);
});

// An `openspec` program that prints `body` and exits with `status`, in a folder of its own to put first on PATH.
function pmvOpenspecStub(body, status = 1) {
  const dir = tmpFolder('devkit-pmv-stub-');
  const file = join(dir, 'openspec');
  writeFileSync(file, `#!/bin/sh\nif [ "$1" = "--version" ]; then echo 2.0.0; exit 0; fi\ncat <<'END'\n${body}\nEND\nexit ${status}\n`);
  chmodSync(file, 0o755);
  return dir;
}

test('post-merge-validate 1: a red with more issues than fit is cut at 4000 characters of errors, ending in an ellipsis', () => {
  const r = pmvRepo();
  const merge = pmvMerge(r, { 'docs/a.txt': 'a\n' });
  const issues = Array.from({ length: 200 }, (_, i) => ({ level: 'ERROR', path: `specs/cap/spec.md#${i}`, message: `issue number ${i} is described at some length` }));
  const stdout = JSON.stringify({ items: [{ id: 'feat', type: 'change', valid: false, issues }] });
  const { r: out, body } = pmvCheck(r.wt, { openspec: () => ({ status: 1, stdout, stderr: '', missing: false, timedOut: false }) });
  assert.equal(out.code, 0, out.stdout + out.stderr);
  assert.deepEqual([body.merge, body.result], [merge, 'red']);
  assert.equal(body.errors.length, 4000);
  assert.ok(body.errors.endsWith('…'));
  assert.ok(body.errors.startsWith('- ERROR specs/cap/spec.md#0: issue number 0'));
  assert.equal(pmvRecord(r.wt).errors, body.errors, 'the record holds the cut text');
});

test('post-merge-validate 1: a check that cannot run is cannot-run with its cause, never green, and keeps the count of reds', () => {
  const r = pmvRepo();
  const merge = pmvMerge(r, { 'openspec/specs/cap/spec.md': pmvSpec('First', 'Second added on main') });
  const cannot = (extra, expectError) => {
    const { r: out, body } = pmvCheck(r.wt, extra);
    assert.equal(out.code, 0, out.stdout + out.stderr);
    assert.equal(body.result, 'cannot-run');
    assert.equal(body.merge, merge);
    assert.match(body.error, expectError);
    assert.equal(pmvRecord(r.wt).result, 'cannot-run', 'the record never reads green');
    return body;
  };

  // No openspec program on PATH: an empty folder (not node's own, which may hold the CLI); the command runs in process.execPath.
  const empty = tmpFolder('devkit-pmv-nopath-');
  assert.match(cannot({ env: { ...cleanEnv, PATH: empty } }, /openspec CLI/).error, /not installed or not on PATH/);
  const unknown = pmvOpenspecStub('{"status":[{"severity":"error","code":"unknown_item","message":"Unknown item \'feat\'."}]}');
  assert.match(cannot({ env: { ...cleanEnv, PATH: `${unknown}:${cleanEnv.PATH}` } }, /Unknown item 'feat'/).error, /^Unknown item/);
  const noJson = pmvOpenspecStub('this is not json');
  cannot({ env: { ...cleanEnv, PATH: `${noJson}:${cleanEnv.PATH}` } }, /this is not json/);
  assert.equal(cannot({ openspec: () => ({ status: null, stdout: '', stderr: '', missing: false, timedOut: true }) }, /timed out/).error, 'openspec validate timed out');
  cannot({ openspec: () => ({ status: null, stdout: '', stderr: '', missing: false, timedOut: false, refused: 'the pinned CLI is not installed' }) }, /the pinned CLI is not installed/);
  const validButFailed = JSON.stringify({ items: [{ id: 'feat', type: 'change', valid: true, issues: [] }] });
  cannot({ openspec: () => ({ status: 1, stdout: validButFailed, stderr: '', missing: false, timedOut: false }) }, /exit 1|valid/);

  // A red, then a check that cannot run, then a red again on the same merge: the count goes on from the earlier one.
  const red = pmvCheck(r.wt).body;
  assert.deepEqual([red.result, red.reds], ['red', 1]);
  const stuck = cannot({ openspec: () => ({ status: null, stdout: '', stderr: '', missing: false, timedOut: true }) }, /timed out/);
  assert.equal(stuck.reds, 1, 'cannot-run keeps the reds of the same merge');
  assert.equal(pmvRecord(r.wt).reds, 1);
  assert.deepEqual([pmvCheck(r.wt).body.reds], [2], 'a later red counts on from the earlier one');
});

test('post-merge-validate 1: the command with no merge says none and writes nothing; an unknown change or a missing id exits 3', () => {
  const r = pmvRepo();
  const none = pmvCheck(r.wt);
  assert.equal(none.r.code, 0, none.r.stdout + none.r.stderr);
  assert.deepEqual([none.body.version, none.body.change, none.body.base, none.body.merge, none.body.result], [1, 'feat', 'main', null, 'none']);
  assert.equal(existsSync(pmvRecordFile(r.wt)), false, 'no record');

  pmvMerge(r, { 'docs/a.txt': 'a\n' });
  const unknown = pmvCheck(r.wt, {}, 'nope');
  assert.equal(unknown.r.code, 3);
  assert.match(unknown.body.error, /unknown change nope/);
  assert.equal(existsSync(pmvRecordFile(r.wt, 'nope')), false, 'no record for an unknown change');
  const missing = main(['merge-check', '--lang', 'en'], { cwd: r.wt, env: cleanEnv });
  assert.equal(missing.code, 3);
  assert.match(JSON.parse(missing.stdout).error, /merge-check <id> --lang/, 'the usage names the command');
  assert.match(read('change-loop.mjs'), /`?merge-check <id> --lang <l>`?/, 'the header comment of change-loop.mjs names it');
});

// ---------------------------------------------------------------- post-merge-validate, phase 2 (D-4 to D-7)

// Invariant: after a merge of the base, `decide` offers the `merge-check` step before every step that pushes or waits on the pull
// request, hands a red result to the planner with no stage attempt spent, and ends blocked after three reds or a check that cannot
// run. Layer: the loop's decision (`decide`, `nextAction`). Suite: this file.

const PMV_SHA7 = PMV_SHA.slice(0, 7);
const PMV_CHECK_BEFORE = ['verify', 'review', 'push', 'open-pr', 'open-prs', 'open-test-pr', 'push-support', 'move-test-pr', 'edit-pr-body',
  'enable-auto-merge', 'update-branch', 'rerun-checks', 'wait-checks', 'wait-merge', 'ready', 'ready-test-branch', 'ready-base'];
const PMV_COMMAND = ['node', join(HOOKS_DIR, 'change-loop.mjs'), 'merge-check', 'feat', '--lang', 'en'];

test('post-merge-validate 2: with a merge and no record every step that pushes or waits on the pull request gets the merge-check step', () => {
  for (const step of PMV_CHECK_BEFORE) {
    const a = build(rowOf(step), pmvFacts());
    assert.deepEqual([a.kind, a.step, a.stage, exitCodeOf(a)], ['session', 'merge-check', 'evidence', 0], step);
    assert.deepEqual(a.detail.command, PMV_COMMAND, step);
    assert.equal(a.detail.merge, PMV_SHA);
    assert.equal(a.detail.base, 'main');
    assert.equal(a.progressKey, 'evidence/merge-check@abc123');
  }
});

test('post-merge-validate 2: a step outside the list, the archive branch, no merge and a flow without evidence get no merge-check step', () => {
  const same = (row, facts, label, over = {}) => {
    const withCheck = run({ rep: buildRep(), ...over, facts: { row, ...facts } });
    const without = run({ rep: buildRep(), ...over, facts: { row, ...(facts.archiving ? { archiving: true } : {}) } });
    assert.notEqual(withCheck.step, 'merge-check', label);
    assert.deepEqual(withCheck, without, label);
  };
  for (const step of ['implement', 'fix-review', 'resolve-release-conflict', 'gate', 'commit', 'disable-auto-merge', 'blocked', 'stop-archive']) {
    same(rowOf(step), pmvFacts(), step);
  }
  same(rowOf('verify'), pmvFacts(null, { archiving: true }), 'archiving');
  same(rowOf('verify'), { mergeCheck: { base: 'main', merge: null, record: null } }, 'no merge');
  same(rowOf('verify'), { mergeCheck: null }, 'no fact');
  const noEvidence = { ...FLOWS.devkit, stages: FLOWS.devkit.stages.filter((s) => s.id !== 'evidence') };
  same(rowOf('push'), pmvFacts(), 'a flow without an evidence stage', { flow: noEvidence, rep: { next: nextOf(noEvidence, 'delivery', 'not-pushed', { number: 12 }) } });
});

test('post-merge-validate 2: a green record of the merge gives the action without the check; a green record of another merge does not', () => {
  const green = pmvRec({ result: 'green', reds: 0, errors: null });
  const a = build(rowOf('verify'), pmvFacts(green));
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], ['agent', VERIFIER, 'verify', 'evidence']);
  assert.deepEqual(a, build(rowOf('verify'), { mergeCheck: null }));
  const other = build(rowOf('verify'), pmvFacts({ ...green, merge: '0123456789'.repeat(4) }));
  assert.deepEqual([other.kind, other.step], ['session', 'merge-check']);
});

test('post-merge-validate 2: a red record of the same files goes to the planner as a merge defect; other files offer the check again', () => {
  const a = build(rowOf('verify'), pmvFacts(pmvRec()));
  assert.deepEqual([a.kind, a.agent, a.step, a.stage, a.role, exitCodeOf(a)], ['agent', PLANNER, 'merge-defect', 'specs', 'change-planner', 0]);
  for (const part of ['merge defect', 'origin/main', PMV_SHA7, PMV_ERRORS, 'Leave every stage header line', 'openspec validate feat --type change --strict', 'red check 1 of 3']) {
    assert.ok(a.brief.includes(part), `the brief holds: ${part}`);
  }
  assert.deepEqual([a.detail.base, a.detail.merge, a.detail.reds, a.detail.ceiling, a.detail.errors], ['main', PMV_SHA, 1, 3, PMV_ERRORS]);
  const changed = build(rowOf('verify'), pmvFacts(pmvRec({ fingerprint: 'fff999' })));
  assert.deepEqual([changed.kind, changed.step], ['session', 'merge-check'], 'the planner changed files: check again');
  const again = build(rowOf('verify'), { ...pmvFacts(pmvRec()), after: a.progressKey });
  assert.deepEqual([again.end.state, again.end.why], ['blocked', 'no-progress'], 'a planner that changed nothing');
});

test('post-merge-validate 2: three reds in a row on one merge end blocked, the ceiling is the flow default, the evidence stage is not read', () => {
  assert.equal(build(rowOf('verify'), pmvFacts(pmvRec({ reds: 2 }))).agent, PLANNER);
  const stopped = build(rowOf('verify'), pmvFacts(pmvRec({ reds: 3 })));
  assert.deepEqual([stopped.kind, stopped.end.state, stopped.end.why, stopped.stage, exitCodeOf(stopped)], ['end', 'blocked', 'merge-defect', 'evidence', 2]);
  assert.ok(stopped.reply.includes(PMV_SHA7) && stopped.reply.includes('3'), stopped.reply);
  assert.equal(stopped.reply, says('blocked', { why: 'merge-defect', sha: PMV_SHA7, attempt: 3 }));
  const moved = build(rowOf('verify'), pmvFacts(pmvRec({ reds: 3, fingerprint: 'fff999' })));
  assert.deepEqual([moved.kind, moved.step], ['session', 'merge-check'], 'at the ceiling, files that changed since the red offer the check again');

  const two = { ...FLOWS.devkit, ceilings: { ...FLOWS.devkit.ceilings, default: 2 } };
  assert.equal(run({ flow: two, rep: buildRep(), facts: { row: rowOf('verify'), ...pmvFacts(pmvRec({ reds: 1 })) } }).agent, PLANNER);
  const lower = run({ flow: two, rep: buildRep(), facts: { row: rowOf('verify'), ...pmvFacts(pmvRec({ reds: 2 })) } });
  assert.deepEqual([lower.end?.state, lower.end?.why], ['blocked', 'merge-defect'], 'a default ceiling of 2 stops at 2 reds');

  const spent = { evidence: { state: 'failed', reasonCode: 'header-failed', params: { attempt: 3, ceiling: 3 } } };
  const read = run({ rep: buildRep({ stages: spent }), facts: { row: rowOf('verify'), ...pmvFacts(pmvRec({ reds: 1 })) } });
  assert.equal(read.agent, PLANNER, 'the stage attempts of the evidence do not count the reds');
  assert.equal(read.detail.ceiling, 3);
});

test('post-merge-validate 2: a check that could not run ends blocked after its step, and is offered again on a fresh call', () => {
  const cannot = pmvRec({ result: 'cannot-run', reds: 0, errors: null, error: 'openspec validate timed out' });
  const stopped = build(rowOf('verify'), { ...pmvFacts(cannot), after: 'evidence/merge-check@abc123' });
  assert.deepEqual([stopped.end.state, stopped.end.why, stopped.stage, exitCodeOf(stopped)], ['blocked', 'merge-check-failed', 'evidence', 2]);
  assert.ok(stopped.reply.includes('openspec validate timed out'), stopped.reply);
  assert.equal(stopped.reply, says('blocked', { why: 'merge-check-failed', error: 'openspec validate timed out' }));
  const fresh = build(rowOf('verify'), pmvFacts(cannot));
  assert.deepEqual([fresh.kind, fresh.step], ['session', 'merge-check']);
});

// A `devkit-lite` change with one merge of the base that adds a scenario to the requirement the delta modifies: T-4's repository,
// built on `deliveredChange` so that the delivery checker, the fake gh and the pull request are real.
function pmvDelivered(extra = {}) {
  const proposal = `${PMV_PROPOSAL}\n## Acceptance criteria\n\n- AC-1: a thing\n`;
  const d = deliveredChange({ files: { 'openspec/specs/s/spec.md': pmvSpec('First') }, delta: { spec: pmvDelta('First'), proposal }, ...extra });
  return { ...d, proposal };
}
// The merge itself; the fake gh reads the new head, as GitHub would after a push.
// The commit on origin holds the spec alone: `commitOrigin` stages everything, the worktree's own folder included, and a merge that
// brings a path outside openspec/ makes the evidence stale, which is not what this test is about.
function pmvMergeDelivered(d, spec = pmvSpec('First', 'Second added on main')) {
  const file = 'openspec/specs/s/spec.md';
  put(d.t.main, { [file]: spec });
  git(d.t.main, 'add', '--', file);
  git(d.t.main, 'commit', '-q', '-m', 'main adds a scenario', '--', file);
  git(d.t.main, 'push', '-q', 'origin', 'main');
  git(d.wt, 'merge', '-q', '--no-ff', '--no-edit', 'origin/main');
  return pmvHead(d);
}
function pmvHead(d) {
  const sha = git(d.wt, 'rev-parse', 'HEAD');
  d.gh.set('pr-view', { stdout: prJson('feat', { headRefOid: sha }) });
  return sha;
}
const pmvStageLines = (wt) => pmvHeaderLines(wt).map(([f, lines]) => [f.slice(wt.length), lines]);

test('post-merge-validate 2: next end to end offers the check, hands the red to the planner, spends no header, and goes on once the delta is fixed', () => {
  const baseline = deliveredChange();
  const wanted = parsed(next(baseline.t.main, [], baseline.env)).action;
  assert.equal(wanted.end.why, 'waiting-github', 'the change without a merge waits on the checks');

  const d = pmvDelivered();
  const merge = pmvMergeDelivered(d);
  const headers = pmvStageLines(d.wt);
  const first = next(d.t.main, [], d.env);
  assert.equal(first.code, 0, first.stdout + first.stderr);
  const offered = parsed(first).action;
  assert.deepEqual([offered.kind, offered.step, offered.stage, offered.detail.merge], ['session', 'merge-check', 'evidence', merge]);
  assert.deepEqual(offered.detail.command.slice(2, 4), ['merge-check', 'feat']);

  const red = main(['merge-check', 'feat', '--lang', 'en'], { cwd: d.wt, env: d.env });
  assert.equal(JSON.parse(red.stdout).result, 'red', red.stdout + red.stderr);
  const second = next(d.t.main, ['--after', offered.progressKey], d.env);
  assert.equal(second.code, 0, second.stdout + second.stderr);
  const handed = parsed(second).action;
  assert.deepEqual([handed.kind, handed.agent, handed.step, handed.stage], ['agent', PLANNER, 'merge-defect', 'specs']);
  assert.ok(handed.brief.includes('merge defect') && handed.brief.includes('Second added on main'), handed.brief);
  assert.equal(handed.brief.split('openspec validate feat --type change --strict').length - 1, 2, `the brief names the check with --type change both times: ${handed.brief}`);

  // The planner's fix: the delta carries both scenarios, committed on the branch.
  const header = readFileSync(join(d.wt, 'openspec/changes/feat/specs/s/spec.md'), 'utf8').split('\n')[0];
  put(d.wt, { 'openspec/changes/feat/specs/s/spec.md': `${header}\n${pmvDelta('First', 'Second added on main')}` });
  commitAll(d.wt, 'the planner copies the scenario');
  pmvHead(d);
  assert.deepEqual(pmvStageLines(d.wt).map(([f, l]) => [f, l]), headers, 'every devkit-stage line of the change folder is as it was');
  const third = parsed(next(d.t.main, ['--after', handed.progressKey], d.env)).action;
  assert.deepEqual([third.kind, third.step], ['session', 'merge-check'], 'the files changed: the check runs again');
  const green = main(['merge-check', 'feat', '--lang', 'en'], { cwd: d.wt, env: d.env });
  assert.equal(JSON.parse(green.stdout).result, 'green', green.stdout + green.stderr);
  const pushed = parsed(next(d.t.main, ['--after', third.progressKey], d.env)).action;
  assert.deepEqual([pushed.kind, pushed.step], ['agent', 'push'], 'the record commit is not on the pull request yet: the delivery pushes it, no merge-check');
  pmvHead(d);
  const done = parsed(next(d.t.main, ['--after', third.progressKey], d.env)).action;
  assert.deepEqual([done.kind, done.end?.why], [wanted.kind, wanted.end.why], 'the action the change gives with no merge in its history: the evidence and the reviews stayed current');
  assert.deepEqual(pmvStageLines(d.wt), headers);
});

test('post-merge-validate 2: next end to end, a check that cannot run ends blocked naming the CLI; with no CLI at all next exits 3', () => {
  const d = pmvDelivered();
  pmvMergeDelivered(d);
  const offered = parsed(next(d.t.main, [], d.env)).action;
  assert.equal(offered.step, 'merge-check');
  // An empty PATH for the command: the folder of the fake gh is kept only to read the pull request with it later.
  const none = tmpFolder('devkit-pmv-nocli-');
  const ran = main(['merge-check', 'feat', '--lang', 'en'], { cwd: d.wt, env: { ...d.env, PATH: none } });
  const body = JSON.parse(ran.stdout);
  assert.deepEqual([body.result, ran.code], ['cannot-run', 0]);
  assert.match(body.error, /openspec CLI/);
  const stopped = next(d.t.main, ['--after', offered.progressKey], d.env);
  assert.equal(stopped.code, 2, stopped.stdout + stopped.stderr);
  const end = parsed(stopped).action;
  assert.deepEqual([end.end.state, end.end.why], ['blocked', 'merge-check-failed']);
  assert.match(end.reply, /openspec CLI/);
  assert.notEqual(end.kind, 'session');

  const noCli = next(d.t.main, [], { ...d.env, PATH: none });
  assert.equal(noCli.code, 3, noCli.stdout + noCli.stderr);
  assert.match(JSON.parse(noCli.stdout).error, /openspec/i);
});

// A `devkit` change with a ticked task, an APPROVED readiness and a current approval, then `edit` (a plan file) rewritten 10 s after readiness.md.
function pmvApprovedChange(edit) {
  const root = planChange({ have: ['requirements', 'decisions', 'proposal', 'specs', 'design', 'tasks', 'readiness'] });
  const c0 = git(root, 'rev-parse', 'HEAD');
  const dir = join(root, 'openspec', 'changes', 'feat');
  const hash = approvalState(dir).readiness;
  put(root, {
    'openspec/changes/feat/tasks.md': `${head('tasks', c0)}# Tasks\n\n- [x] 1.1 a\n`,
    'openspec/changes/feat/approval.md': `${head('approval', c0)}# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: ${hash}\n- Date: 2026-11-09\n`,
  });
  const at = (file, seconds) => { const d = new Date(seconds * 1000); utimesSync(file, d, d); };
  const t0 = Math.floor(Date.now() / 1000) - 600;
  for (const f of readdirSync(dir, { recursive: true })) if (/\.md$/.test(f)) at(join(dir, f), t0);
  at(join(dir, 'approval.md'), t0 + 1);
  put(root, { [`openspec/changes/feat/${edit}`]: `${head(edit === 'design.md' ? 'design' : 'specs', c0)}# edited after the readiness\n` });
  at(join(dir, edit), t0 + 10);
  return { root, dir };
}

test('post-merge-validate 2: a plan edit made as a merge-defect fix leaves the plan gate where an ordinary design edit does', () => {
  const entries = (c) => {
    const { facts, flow } = collectFlow(c.root, 'feat', { env: cleanEnv });
    const report = computeFlow(facts, flow, {});
    return ['readiness', 'approval'].map((id) => { const e = report.stages.find((s) => s.id === id); return [id, e.state, e.reasonCode]; });
  };
  const fix = pmvApprovedChange('specs/s/spec.md');
  const ordinary = pmvApprovedChange('design.md');
  assert.deepEqual(entries(fix), entries(ordinary));
  assert.deepEqual(entries(fix), [['readiness', 'passed', 'passed'], ['approval', 'passed', 'passed']]);
  assert.equal(approvalState(fix.dir).ok, true);
  assert.equal(approvalState(ordinary.dir).ok, true);
});

// ---------------------------------------------------------------- merge-check-record-per-clone

// Invariant: a green check of a merge is a fact of the branch, committed in the change folder and read only as committed; red and
// cannot-run stay per clone. Layer: the loop's merge-check command and record read, and the delivery checker's review record.
// Suite: this file. Each test builds its repositories with pmvRepo, pmvMerge, pmvDelivered and pmvMergeDelivered.

const MCR_PATH = 'openspec/changes/feat/merge-check.json';
const MCR_AT = '2026-12-06T10:00:00.000Z';
// The folder record of a green check of `merge`, as the command writes it.
const mcrFolder = (merge, over = {}) => ({ version: 1, change: 'feat', merge, result: 'green', at: MCR_AT, ...over });
// Commits `text` as the folder record of the worktree.
const mcrCommit = (wt, text) => { put(wt, { [MCR_PATH]: text }); return commitAll(wt, 'merge check'); };
// Writes the per-clone record of the worktree by hand.
const mcrPerClone = (wt, record) => {
  mkdirSync(dirname(pmvRecordFile(wt)), { recursive: true });
  writeFileSync(pmvRecordFile(wt), `${JSON.stringify(record, null, 2)}\n`);
};
const mcrDir = (wt) => join(wt, 'openspec', 'changes', 'feat');

test('merge-check-record-per-clone: parseMergeCheck takes a whole green folder record of the change and readMergeCheck reads the per-clone file as before', () => {
  const parse = pmvExport('parseMergeCheck');
  const readMergeCheck = pmvExport('readMergeCheck');
  const whole = mcrFolder(PMV_SHA);
  assert.deepEqual(parse(JSON.stringify(whole), 'feat', { folder: true }), whole);
  const damaged = {
    empty: '', truncated: JSON.stringify(whole).slice(0, 30), 'not JSON': 'green', array: '[]', 'version 2': JSON.stringify({ ...whole, version: 2 }),
    'another change': JSON.stringify({ ...whole, change: 'other' }), 'short sha': JSON.stringify({ ...whole, merge: PMV_SHA.slice(0, 39) }),
    'non-hex sha': JSON.stringify({ ...whole, merge: 'z'.repeat(40) }), red: JSON.stringify({ ...whole, result: 'red' }),
    'cannot-run': JSON.stringify({ ...whole, result: 'cannot-run' }), 'unknown result': JSON.stringify({ ...whole, result: 'amber' }),
  };
  for (const [label, text] of Object.entries(damaged)) assert.equal(parse(text, 'feat', { folder: true }), null, label);
  assert.equal(parse(JSON.stringify(whole), 'feat'), null, 'the per-clone shape needs reds and a fingerprint');
  const file = join(tmpFolder('devkit-mcr-'), 'feat.json');
  const text = `${JSON.stringify(pmvRec({ result: 'green', reds: 0 }), null, 2)}\n`;
  writeFileSync(file, text);
  assert.deepEqual(readMergeCheck(file, 'feat'), parse(text, 'feat'));
  assert.deepEqual(readMergeCheck(file, 'feat'), pmvRec({ result: 'green', reds: 0 }));
  assert.equal(readMergeCheck(join(dirname(file), 'missing.json'), 'feat'), null);
});

test('merge-check-record-per-clone: mergeCheckRecordOf reads green only from the folder record committed at HEAD for the merge the branch holds', () => {
  const recordOf = pmvExport('mergeCheckRecordOf');
  const r = pmvRepo();
  const merge = pmvMerge(r, { 'docs/a.txt': 'a\n' });
  const of = (m = merge) => recordOf(r.wt, mcrDir(r.wt), 'feat', m);
  assert.equal(of(), null, 'no record at all');
  put(r.wt, { [MCR_PATH]: JSON.stringify(mcrFolder(merge)) });
  assert.equal(of(), null, 'a record only in the working tree is no record');
  commitAll(r.wt, 'merge check');
  assert.deepEqual(of(), mcrFolder(merge));
  assert.equal(of('1'.repeat(40)), null, 'a record of another merge');
  for (const [label, text] of [['empty', ''], ['truncated', '{"version":1,"change":"feat"'], ['of another change', JSON.stringify(mcrFolder(merge, { change: 'other' }))]]) {
    mcrCommit(r.wt, text);
    assert.equal(of(), null, label);
  }
});

test('merge-check-record-per-clone: a per-clone green is never green, a per-clone red or cannot-run still reaches the loop', () => {
  const recordOf = pmvExport('mergeCheckRecordOf');
  const r = pmvRepo();
  const first = pmvMerge(r, { 'docs/a.txt': 'a\n' });
  const of = (m) => recordOf(r.wt, mcrDir(r.wt), 'feat', m);
  mcrPerClone(r.wt, pmvRec({ merge: first, result: 'green', reds: 0 }));
  assert.equal(of(first), null, 'a per-clone green is never read');
  const red = pmvRec({ merge: first, result: 'red', reds: 2 });
  mcrPerClone(r.wt, red);
  assert.deepEqual(of(first), red, 'a per-clone red is returned as written');
  const cannot = pmvRec({ merge: first, result: 'cannot-run', reds: 1, error: 'no CLI', errors: null });
  mcrPerClone(r.wt, cannot);
  assert.deepEqual(of(first), cannot, 'a per-clone cannot-run is returned as written');
  mcrPerClone(r.wt, red);
  mcrCommit(r.wt, JSON.stringify(mcrFolder(first)));
  assert.deepEqual(of(first), mcrFolder(first), 'a committed green wins over a per-clone red of the same merge');
  const second = pmvMerge(r, { 'docs/b.txt': 'b\n' }, 'origin moves again');
  const newest = pmvRec({ merge: second, result: 'red', reds: 1 });
  mcrPerClone(r.wt, newest);
  assert.deepEqual(of(second), newest, 'a committed green of an older merge leaves the per-clone red of the newest');
});

test('merge-check-record-per-clone: next skips the check for a committed folder record of the merge and asks it when only the per-clone file says green', () => {
  const baseline = deliveredChange();
  const wanted = parsed(next(baseline.t.main, [], baseline.env)).action;
  const d = pmvDelivered();
  const merge = pmvMergeDelivered(d, pmvSpec('First').replace('so the change', 'so that the change'));
  const asked = () => parsed(next(d.t.main, [], d.env)).action;
  assert.equal(asked().step, 'merge-check', 'no record');
  mcrPerClone(d.wt, pmvRec({ merge, result: 'green', reds: 0, fingerprint: fingerprint(d.wt, git(d.wt, 'rev-parse', 'HEAD')) }));
  assert.equal(asked().step, 'merge-check', 'a per-clone green is not a green');
  mcrCommit(d.wt, `${JSON.stringify(mcrFolder(merge))}\n`);
  pmvHead(d);
  const done = asked();
  assert.notEqual(done.step, 'merge-check', 'the committed folder record of the merge');
  assert.deepEqual([done.kind, done.end?.why], [wanted.kind, wanted.end.why], 'the action the change gives with no merge in its history');
});

test('merge-check-record-per-clone: a commit of the merge-check record alone leaves the evidence and every verdict current; a commit of a plan file does not', () => {
  const root = gitRepo();
  put(root, { 'openspec/changes/feat/proposal.md': '# Proposal\n', 'src/a.txt': 'a\n' });
  const sha = commitAll(root, 'the change');
  const reviews = 'openspec/changes/feat/reviews';
  put(root, {
    [`${reviews}/code-quality-reviewer.md`]: review('approved', sha),
    [`${reviews}/test-coverage-reviewer.md`]: review('rejected', sha),
    [`${reviews}/security-reviewer.md`]: `${review('approved', sha)}- [important] x\n`,
  });
  commitAll(root, 'the verdicts');
  const evidence = DC.parseCommitLine(`Commit: ${sha}\n`);
  const current = () => ({
    evidence: DC.staleness(root, evidence, DC.gitFacts(root)),
    verdicts: Object.fromEntries(DC.readReviews(root, 'feat', DC.gitFacts(root)).map((v) => [v.name, v.why])),
  });
  const allCurrent = { evidence: null, verdicts: { 'code-quality-reviewer': null, 'test-coverage-reviewer': null, 'security-reviewer': null } };
  assert.deepEqual(current(), allCurrent);
  mcrCommit(root, JSON.stringify(mcrFolder(sha)));
  assert.deepEqual(current(), allCurrent, 'the record commit stales nothing');
  put(root, { 'openspec/changes/feat/proposal.md': '# Proposal\n\nrevised\n' });
  commitAll(root, 'the plan is revised');
  const after = current();
  assert.equal(after.evidence, null, 'the evidence follows openspec/ as before');
  assert.equal(after.verdicts['code-quality-reviewer'], null);
  assert.match(after.verdicts['test-coverage-reviewer'], /proposal\.md/, 'a rejected verdict is stale after a plan file');
  assert.match(after.verdicts['security-reviewer'], /proposal\.md/, 'an approved verdict with an undisposed finding is stale after a plan file');
});

const MCR_FOLDER_RECORD = join('openspec', 'changes', 'feat', 'merge-check.json');

test('merge-check-record-per-clone: a green check commits merge-check.json alone and leaves the other changes of the worktree as they were', () => {
  const r = pmvRepo();
  const merge = pmvMerge(r, { 'docs/a.txt': 'a\n' });
  put(r.wt, { 'src/feat.txt': 'changed\n', 'src/staged.txt': 'staged\n' });
  git(r.wt, 'add', '--', 'src/staged.txt');
  const before = git(r.wt, 'status', '--porcelain');
  assert.match(before, /src\/feat\.txt/);
  assert.match(before, /src\/staged\.txt/);
  const taken = git(r.wt, 'rev-parse', 'HEAD');
  const { r: out, body } = pmvCheck(r.wt);
  assert.equal(out.code, 0, out.stdout + out.stderr);
  assert.equal(body.result, 'green');
  assert.equal(git(r.wt, 'rev-parse', 'HEAD^'), taken, 'one new commit on the head');
  assert.equal(git(r.wt, 'log', '-1', '--format=%s'), 'chore(openspec): merge check of feat');
  assert.deepEqual(git(r.wt, 'diff', '--name-only', 'HEAD^', 'HEAD').split('\n'), [MCR_PATH], 'its only path is the folder record');
  const record = JSON.parse(readFileSync(join(r.wt, MCR_FOLDER_RECORD), 'utf8'));
  assert.deepEqual(Object.keys(record).sort(), ['at', 'change', 'merge', 'result', 'version']);
  assert.deepEqual([record.version, record.change, record.merge, record.result], [1, 'feat', merge, 'green']);
  assert.equal(new Date(record.at).toISOString(), record.at, 'an ISO time');
  assert.equal(git(r.wt, 'status', '--porcelain'), before, 'the modified file and the staged one keep their status lines');
  assert.deepEqual([pmvRecord(r.wt).result, pmvRecord(r.wt).reds], ['green', 0], 'the per-clone record is green with no reds');
});

test('merge-check-record-per-clone: a red check, a check that cannot run and a branch with no merge commit nothing', () => {
  const r = pmvRepo();
  const snap = () => [git(r.wt, 'rev-parse', 'HEAD'), git(r.wt, 'status', '--porcelain')];
  const unchanged = (before, label) => {
    assert.deepEqual(snap(), before, `${label}: HEAD and status as before`);
    assert.ok(!existsSync(join(r.wt, MCR_FOLDER_RECORD)), `${label}: no merge-check.json in the change folder`);
  };

  let before = snap();
  assert.equal(pmvCheck(r.wt).body.result, 'none', 'no merge');
  unchanged(before, 'no merge');
  assert.equal(pmvRecord(r.wt), null, 'no merge writes no per-clone record');

  pmvMerge(r, { 'openspec/specs/cap/spec.md': pmvSpec('First', 'Second added on main') }, 'main adds a scenario');
  before = snap();
  assert.deepEqual([pmvCheck(r.wt).body.result, pmvRecord(r.wt).reds], ['red', 1]);
  unchanged(before, 'red');

  const cannot = pmvCheck(r.wt, { openspec: () => ({ status: null, stdout: '', stderr: '', missing: true, timedOut: false }) });
  assert.equal(cannot.body.result, 'cannot-run');
  assert.deepEqual([pmvRecord(r.wt).result, pmvRecord(r.wt).reds], ['cannot-run', 1], 'the per-clone record keeps the count of reds');
  unchanged(before, 'cannot-run');
});

// A second merge of the base that is begun and not committed, as a pull in the middle of a merge leaves it.
function mcrMergeInProgress(wt, t, file = 'docs/b.txt', text = 'b\n') {
  t.commitOrigin({ [file]: text }, 'origin moves again');
  git(wt, 'merge', '-q', '--no-ff', '--no-commit', 'origin/main');
}

test('merge-check-record-per-clone: a record git refuses to commit is a check that cannot run, and next ends blocked naming git', () => {
  const r = pmvRepo();
  pmvMerge(r, { 'docs/a.txt': 'a\n' });
  mcrMergeInProgress(r.wt, r.t);
  const taken = git(r.wt, 'rev-parse', 'HEAD');
  const { r: out, body } = pmvCheck(r.wt);
  assert.equal(out.code, 0, out.stdout + out.stderr);
  assert.equal(body.result, 'cannot-run');
  assert.match(body.error, /merge-check record was not committed/);
  assert.match(body.error, /partial commit/);
  assert.equal(git(r.wt, 'rev-parse', 'HEAD'), taken, 'HEAD unchanged');
  assert.equal(pmvRecord(r.wt).result, 'cannot-run', 'the per-clone record says cannot-run');
  const mergeCheckRecordOf = pmvExport('mergeCheckRecordOf');
  assert.notEqual(mergeCheckRecordOf(r.wt, mcrDir(r.wt), 'feat', body.merge)?.result, 'green', 'the record left in the worktree is no green');

  const d = pmvDelivered();
  pmvMergeDelivered(d, pmvSpec('First').replace('so the change', 'so that the change'));
  const offered = parsed(next(d.t.main, [], d.env)).action;
  assert.equal(offered.step, 'merge-check');
  put(d.t.main, { 'openspec/specs/s/spec.md': pmvSpec('First').replace('something to modify', 'something to alter') });
  git(d.t.main, 'add', '--', 'openspec/specs/s/spec.md');
  git(d.t.main, 'commit', '-q', '-m', 'main edits the purpose again', '--', 'openspec/specs/s/spec.md');
  git(d.t.main, 'push', '-q', 'origin', 'main');
  git(d.wt, 'merge', '-q', '--no-ff', '--no-commit', 'origin/main');
  const ran = main(['merge-check', 'feat', '--lang', 'en'], { cwd: d.wt, env: d.env });
  const ranBody = JSON.parse(ran.stdout);
  assert.deepEqual([ranBody.result, ran.code], ['cannot-run', 0], ran.stdout + ran.stderr);
  assert.match(ranBody.error, /partial commit/);
  // The record the refused commit leaves in the worktree is part of the state the key fingerprints: the first next offers the step again, under that state.
  const again = parsed(next(d.t.main, ['--after', offered.progressKey], d.env)).action;
  assert.equal(again.step, 'merge-check');
  assert.equal(JSON.parse(main(['merge-check', 'feat', '--lang', 'en'], { cwd: d.wt, env: d.env }).stdout).result, 'cannot-run');
  const stopped = next(d.t.main, ['--after', again.progressKey], d.env);
  assert.equal(stopped.code, 2, stopped.stdout + stopped.stderr);
  const end = parsed(stopped).action;
  assert.deepEqual([end.end.state, end.end.why], ['blocked', 'merge-check-failed']);
  assert.match(end.reply, /git/);
});

test('merge-check-record-per-clone: a second clone of the pushed branch is not asked at the same head and is asked after a new merge of the base', () => {
  const baseline = deliveredChange();
  const wanted = parsed(next(baseline.t.main, [], baseline.env)).action;
  const d = pmvDelivered();
  const first = 'First';
  const mainSpec = (text) => { put(d.t.main, { 'openspec/specs/s/spec.md': text }); git(d.t.main, 'add', '--', 'openspec/specs/s/spec.md'); git(d.t.main, 'commit', '-q', '-m', 'main edits the purpose', '--', 'openspec/specs/s/spec.md'); git(d.t.main, 'push', '-q', 'origin', 'main'); };
  const merge = pmvMergeDelivered(d, pmvSpec(first).replace('so the change', 'so that the change'));
  const green = main(['merge-check', 'feat', '--lang', 'en'], { cwd: d.wt, env: d.env });
  assert.equal(JSON.parse(green.stdout).result, 'green', green.stdout + green.stderr);
  git(d.wt, 'push', '-q', 'origin', 'feat');
  const onOrigin = JSON.parse(git(d.t.originDir, 'cat-file', 'blob', 'feat:openspec/changes/feat/merge-check.json'));
  assert.deepEqual([onOrigin.result, onOrigin.merge], ['green', merge], 'the pushed branch holds the record');

  const other = join(tmpFolder('devkit-mcr-clone-'), 'clone');
  git(d.t.main, 'clone', '-q', d.t.originDir, other);
  git(other, 'checkout', '-q', 'feat');
  const gh = d.t.ghAt(other);
  const seen = (sha) => {
    gh.set('pr-view', { stdout: prJson('feat', { headRefOid: sha }) });
    gh.set('pr-checks', { stdout: [check('build', 'pending')] });
    gh.set('api-graphql', { stdout: NO_TALK });
    return parsed(next(other, [], { ...d.env, ...gh.env })).action;
  };
  const same = seen(git(other, 'rev-parse', 'HEAD'));
  assert.notEqual(same.step, 'merge-check', 'the same head: the record the branch carries is read');
  assert.deepEqual([same.kind, same.end?.why], [wanted.kind, wanted.end.why]);

  mainSpec(pmvSpec(first).replace('so the change', 'so that the change').replace('something to modify', 'something to alter'));
  git(other, 'fetch', '-q', 'origin');
  git(other, 'merge', '-q', '--no-ff', '--no-edit', 'origin/main');
  const asked = seen(git(other, 'rev-parse', 'HEAD'));
  assert.equal(asked.step, 'merge-check', 'a new merge of the base: asked again');
  assert.equal(asked.detail.merge, git(other, 'rev-parse', 'HEAD'));
  assert.notEqual(asked.detail.merge, merge);
});

// ---------------------------------------------------------------- post-merge-validate, phase 3: skill, documents, roadmap (AC-10)

test('post-merge-validate 3: the devkit skill names the merge-check step among the session steps, run whatever its exit code', () => {
  const md = readRepo('plugins', 'openspec', 'skills', 'devkit', 'SKILL.md');
  const loop = md.slice(md.indexOf('## Loop'), md.indexOf('## Owner gates'));
  const session = loop.split('\n').find((l) => l.startsWith('- `session`')) ?? '';
  assert.match(session, /A `merge-check` step runs `detail\.command` the same way, then `next`, whatever its exit code/);
  assert.match(session, /a failed check goes to the planner as a merge defect/);
});

test('post-merge-validate 3: the flow document names the merge-check step, its two Troubleshooting rows and no longer asks the session to run the check by hand', () => {
  const flow = readRepo('docs', 'openspec-flow.md');
  assert.ok(flow.includes('the loop has the session run `merge-check`'), 'the loop paragraph');
  assert.ok(flow.includes('<git common dir>/devkit/merge-check/<id>.json'), 'the record is named');
  assert.ok(flow.includes('`/devkit change` ends blocked: the plan fails its check after the merge of the base N times in a row'), 'the merge-defect row');
  assert.ok(flow.includes('`/devkit change` ends blocked: the check of the plan after the merge of the base could not run'), 'the cannot-run row');
  assert.ok(!flow.includes('before the evidence, run `openspec validate <id> --strict`;'), 'the by-hand sentence is gone');
  assert.ok(flow.includes('the loop runs `openspec validate <id> --type change --strict` before the evidence'), 'the rewritten sentence');
  const readme = readRepo('plugins', 'openspec', 'README.md').split('\n').find((l) => l.startsWith('| [`hooks/change-loop.mjs`]')) ?? '';
  assert.match(readme, /`merge-check`/);
  assert.match(readme, /with `merge-check`, its record in the git common directory/);
  assert.ok(flow.includes('A green result is recorded in `openspec/changes/<id>/merge-check.json` and committed alone'), 'the green record is in the change folder');
  assert.ok(flow.includes('or git refused the commit of its green record (the reply quotes git)'), 'the cannot-run row names git');
  assert.match(readme, /on a green check, `merge-check\.json` in the change folder, committed alone/);
});

test('post-merge-validate 3: the roadmap line names the merge check and the sibling that counts evidence attempts', () => {
  const line = readRepo('openspec', 'roadmap.md').split('\n').find((l) => /^- \[[ x]\] post-merge-validate/.test(l)) ?? '';
  assert.match(line, /^- \[[ x]\] post-merge-validate/);
  assert.match(line, /runs `openspec validate <id> --type change --strict` before the evidence/);
  assert.match(line, /sends a failure to the planner as a merge defect/);
  assert.match(line, /evidence-attempts-by-failure/);
});


// Invariant: both message tables hold `blocked-why.held` with the one text each, and no parameter to fill. Layer: the message tables. Suite: change-loop.
test('blocked-why-held AC-2 both tables hold blocked-why.held with no parameter, and the blocked reply renders it', () => {
  assert.equal(MESSAGES.en['blocked-why.held'], 'it waits for the coordinator\'s word before it opens or merges its pull request');
  assert.equal(MESSAGES['pt-BR']['blocked-why.held'], 'espera a palavra do coordenador antes de abrir ou fazer o merge do pull request');
  for (const lang of ['en', 'pt-BR']) {
    assert.ok(!MESSAGES[lang]['blocked-why.held'].includes('{'), lang);
    assert.ok(render(lang, 'blocked', { id: 'x', why: 'held' }).includes(render(lang, 'blocked-why.held')), lang);
  }
});
