// node scripts/test-suite.mjs plugins/openspec/hooks/stage-models-retry.test.mjs
// stage-models.test.mjs, part 2 of 4 (fast-suite D-6): its sections "the retry a model up (D-5)", lines 655 to 888 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in stage-models-fixtures.mjs.
// The header of the file before the split: stage-models: the model of each stage, one table with a built-in default that a project and a change override
// (design D-1 to D-5, D-9, D-12; ADR 0023). Tests of the table, of reading it, of the model every action carries, of reading a
// subagent's run and of the retry a model up.
// Every scenario runs on real files and Git in a temporary folder; the env of each test blanks every branch variable, as a
// pull-request run on CI sets them. Tests marked (kept) pass on the code before the change too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tmpFolder } from './test-tmp.mjs';
import { put, gitRepo, commitAll, git, cleanEnvLoop as cleanEnv, actionOf } from './test-fixtures.mjs';
import * as guard from './guard.mjs';
import * as loop from './change-loop.mjs';
import {
  tableText, featWith, nextIn, PLAN_OF, at, typedAt, resultAt, FAILED, DONE, subagentFile, sessionWorld, designWorld, nextAfter, markers, countReads,
} from './stage-models-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- the retry a model up (D-5)

test('stage-models AC-10 a failure on haiku gives the same stage on sonnet, marked, with the same brief and key, and the call passes that key', () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  assert.deepEqual([first.kind, first.stage, first.model], ['agent', 'design', 'haiku']);
  assert.ok(!('retry' in first), 'a first hand-off is no retry');
  w.handOff(1, { prompt: `${first.brief} Run it in the background.`, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  const r = nextAfter(root, w.env, first.progressKey);
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(markers(r), ['devkit-run: feat'], 'a retry is no end');
  const retry = actionOf(r.stdout);
  assert.deepEqual([retry.kind, retry.stage, retry.agent, retry.model], ['agent', 'design', first.agent, 'sonnet']);
  assert.deepEqual(retry.retry, { failedOn: 'haiku', attempt: 2 });
  assert.equal(retry.progressKey, first.progressKey, 'the same key');
  assert.equal(retry.brief, first.brief, 'the same brief');
});

test('stage-models AC-10 the family a failed run recorded gives the retry, and the table model when it recorded none', () => {
  const { root, w, first } = designWorld({ design: 'sonnet' });
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  assert.deepEqual([actionOf(nextAfter(root, w.env, first.progressKey).stdout).model, actionOf(nextAfter(root, w.env, first.progressKey).stdout).retry.failedOn], ['sonnet', 'haiku'], 'it ran on haiku in fact');
  const bare = designWorld({ design: 'haiku' });
  subagentFile(bare.w.subagents, 1, { prompt: bare.first.brief, start: at(10), lines: [JSON.stringify({ type: 'assistant', isSidechain: true, timestamp: at(11), message: { id: 'm', content: [{ type: 'text', text: FAILED }] } })] });
  const retry = actionOf(nextAfter(bare.root, bare.w.env, bare.first.progressKey).stdout);
  assert.deepEqual([retry.model, retry.retry.failedOn], ['sonnet', 'haiku'], 'no model recorded: the table model is the family it failed on');
});

test('stage-models AC-10 a failure on sonnet[1m] gives opus[1m], and on sonnet gives opus', () => {
  const big = designWorld({ design: 'sonnet[1m]' });
  big.w.handOff(1, { prompt: big.first.brief, model: 'claude-sonnet-5-5', text: FAILED, start: 10 });
  const retry = actionOf(nextAfter(big.root, big.w.env, big.first.progressKey).stdout);
  assert.deepEqual([retry.model, retry.retry], ['opus[1m]', { failedOn: 'sonnet', attempt: 2 }]);
  const plain = designWorld({ design: 'sonnet' });
  plain.w.handOff(1, { prompt: plain.first.brief, model: 'claude-sonnet-5-5', text: FAILED, start: 10 });
  assert.equal(actionOf(nextAfter(plain.root, plain.w.env, plain.first.progressKey).stdout).model, 'opus');
});

test('stage-models AC-10 two failures in a row end the run blocked with role-failed, exit 2 and the end line', () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  w.handOff(2, { prompt: first.brief, model: 'claude-sonnet-5-5', text: FAILED, start: 20 });
  const r = nextAfter(root, w.env, first.progressKey);
  assert.equal(r.code, 2, r.stdout);
  assert.deepEqual(markers(r), ['devkit-run: feat', 'devkit-end: feat blocked']);
  const end = actionOf(r.stdout);
  assert.deepEqual([end.kind, end.end.state, end.end.why, end.stage], ['end', 'blocked', 'role-failed', 'design']);
  assert.equal(end.reply, loop.render('en', 'blocked', { id: 'feat', why: 'role-failed', stage: end.stageTitle }));
  assert.match(end.reply, /could not finish its work/);
  assert.ok(!('retry' in end));
});

test('stage-models AC-10 a failure on opus ends the run blocked, and no retry is handed', () => {
  const { root, w, first } = designWorld();
  assert.equal(first.model, 'opus');
  w.handOff(1, { prompt: first.brief, model: 'claude-opus-5-5', text: FAILED, start: 10 });
  const r = nextAfter(root, w.env, first.progressKey);
  assert.equal(r.code, 2);
  assert.deepEqual(markers(r), ['devkit-run: feat', 'devkit-end: feat blocked']);
  assert.deepEqual([actionOf(r.stdout).end.why, actionOf(r.stdout).kind], ['role-failed', 'end']);
  const big = designWorld({ design: 'opus[1m]' });
  big.w.handOff(1, { prompt: big.first.brief, model: 'claude-opus-5-5', text: FAILED, start: 10 });
  assert.equal(actionOf(nextAfter(big.root, big.w.env, big.first.progressKey).stdout).end.why, 'role-failed', 'and on opus[1m]');
});

test('stage-models AC-10 a success between two failures gives one retry again', () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  w.handOff(2, { prompt: first.brief, model: 'claude-sonnet-5-5', text: DONE, start: 20 });
  w.handOff(3, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 30 });
  const r = nextAfter(root, w.env, first.progressKey);
  assert.equal(r.code, 0, r.stdout);
  const retry = actionOf(r.stdout);
  assert.deepEqual([retry.kind, retry.model, retry.retry], ['agent', 'sonnet', { failedOn: 'haiku', attempt: 2 }]);
});

test('stage-models AC-10 a new typed /devkit change after two failures hands the table model as a first hand-off', () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  w.handOff(2, { prompt: first.brief, model: 'claude-sonnet-5-5', text: FAILED, start: 20 });
  const ended = nextAfter(root, w.env, first.progressKey);
  assert.deepEqual([ended.code, actionOf(ended.stdout).end.why], [2, 'role-failed'], 'the run ended blocked, by the failures');
  w.append([typedAt('change feat', at(40))]);
  const again = nextAfter(root, w.env, null);
  assert.equal(again.code, 0, again.stdout);
  const action = actionOf(again.stdout);
  assert.deepEqual([action.kind, action.stage, action.model], ['agent', 'design', 'haiku']);
  assert.ok(!('retry' in action));
});

test('stage-models AC-10 a /devkit status typed between a failure and the next call keeps the retry', () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  w.append([typedAt('status', at(15)), typedAt('status', at(16), '/devkit-openspec:devkit')]);
  const retry = actionOf(nextAfter(root, w.env, first.progressKey).stdout);
  assert.deepEqual([retry.kind, retry.model, retry.retry.failedOn], ['agent', 'sonnet', 'haiku']);
});

test("stage-models AC-10 another change's subagents between a failure and the next call do not break the chain", () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  const other = first.brief.replace('Change feat', 'Change other').replaceAll('/feat', '/other').replace('branch feat', 'branch other');
  w.handOff(2, { prompt: other, model: 'claude-sonnet-5-5', text: DONE, start: 20 });
  w.handOff(3, { prompt: 'Review the diff.', model: 'claude-sonnet-5-5', text: DONE, start: 30 });
  const retry = actionOf(nextAfter(root, w.env, first.progressKey).stdout);
  assert.deepEqual([retry.kind, retry.model, retry.retry.attempt], ['agent', 'sonnet', 2]);
});

test('stage-models AC-10 a failure of the same brief before the newest typed command is not read', () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  assert.equal(actionOf(nextAfter(root, w.env, first.progressKey).stdout).retry.attempt, 2, 'inside the window the failure gives the retry');
  w.append([typedAt('change feat', at(30))]);
  const again = nextAfter(root, w.env, first.progressKey);
  assert.equal(actionOf(again.stdout).end?.why, 'no-progress', 'the old failure is outside the window: the key ends for no progress');
});

test('stage-models AC-10 with no readable transcript the progress key ends the run for no progress (kept)', () => {
  const root = featWith({ have: PLAN_OF.design, project: tableText({ design: 'haiku' }) });
  const first = actionOf(nextIn(root).stdout);
  for (const env of [cleanEnv, { ...cleanEnv, CLAUDE_CONFIG_DIR: tmpFolder('devkit-stage-models-cfg-'), CLAUDE_CODE_SESSION_ID: 'session-none' }]) {
    const r = nextAfter(root, env, first.progressKey);
    assert.equal(r.code, 2, r.stdout);
    assert.deepEqual([actionOf(r.stdout).end.why, markers(r)], ['no-progress', ['devkit-run: feat', 'devkit-end: feat blocked']]);
  }
});

test('stage-models AC-10 nextAction reads the subagent folder only when asked to retry, and next asks only with --after', () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  const file = w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  const read = (opts) => { let action; const reads = countReads([file], () => { action = loop.nextAction(root, 'feat', { env: w.env, lang: 'en', after: first.progressKey, ...opts }); }); return { action, reads: reads[file] }; };
  const lenient = read({});
  assert.deepEqual([lenient.reads, lenient.action.end?.why], [0, 'no-progress'], 'a lock reads no hand-off');
  const strict = read({ retry: true });
  assert.deepEqual([strict.reads, strict.action.model, strict.action.retry?.attempt], [1, 'sonnet', 2], 'asked to retry, it reads the folder once');
  const given = read({ handOffs: [] });
  assert.deepEqual([given.reads, given.action.end?.why], [0, 'no-progress'], 'a list handed in is read as given');
  const listed = read({ handOffs: guard.handOffsOf(w.transcript, null) });
  assert.deepEqual([listed.reads, listed.action.model], [0, 'sonnet'], 'the list already read is not read again');
});

test('stage-models AC-10 a next with no --after after a failed hand-off, with no budget set, reads neither the transcript nor the subagent folder and hands the table model, while the same call with --after reads them and hands the retry', () => {
  const { root, w, first } = designWorld({ design: 'haiku' });
  const file = w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  let bare;
  const bareReads = countReads([file, w.transcript], () => { bare = nextAfter(root, w.env, null); });
  assert.equal(bare.code, 0, bare.stdout);
  const plain = actionOf(bare.stdout);
  assert.deepEqual([plain.kind, plain.stage, plain.model], ['agent', 'design', 'haiku'], 'the stage on its table model');
  assert.ok(!('retry' in plain), 'no retry mark');
  assert.deepEqual([bareReads[file], bareReads[w.transcript]], [0, 0], 'no hand-off and no transcript read');
  let keyed;
  const keyedReads = countReads([file], () => { keyed = nextAfter(root, w.env, first.progressKey); });
  const retry = actionOf(keyed.stdout);
  assert.deepEqual([retry.model, retry.retry?.attempt], ['sonnet', 2], 'with --after the retry');
  assert.equal(keyedReads[file], 1, 'with --after the folder is read once');
});

// A `devkit-lite` change `feat` at its unit tests: the plan files passed, every task ticked, the code committed, the unit-test
// command `true`. Its unit-test hand-off is on `haiku` (the default table). `stage(file, result, attempt)` writes a stage file
// whose header names the code commit and commits it, as a stage agent does.
function unitWorld() {
  const root = gitRepo({ config: 'schema: devkit-lite\ndevkit:\n  tests:\n    unit: "true"\n' });
  const head = (stage, commit, result = 'passed', attempt = 1) => `<!-- devkit-stage ${stage} result=${result} attempt=${attempt} commit=${commit} -->\n`;
  const c0 = git(root, 'rev-parse', 'HEAD');
  const dir = (f) => `openspec/changes/feat/${f}`;
  put(root, {
    [dir('.openspec.yaml')]: 'schema: devkit-lite\n', [dir('requirements.md')]: `${head('requirements', c0)}# Requirements\n`,
    [dir('proposal.md')]: `${head('proposal', c0)}# Proposal\n`, [dir('specs/s/spec.md')]: `${head('specs', c0)}# Spec\n`,
    [dir('tasks.md')]: `${head('tasks', c0)}# Tasks\n\n- [x] 1.1 a\n`, 'src/feat.ts': 'code\n',
  });
  const code = commitAll(root, 'change files and code');
  const w = sessionWorld();
  const stage = (file, result, attempt = 1) => { put(root, { [dir(file)]: `${head(file.replace(/\.md$/, ''), git(root, 'rev-parse', 'HEAD'), result, attempt)}# ${file}\n` }); return commitAll(root, `${file} ${result}`); };
  return { root, w, code, stage, first: actionOf(nextIn(root, { env: w.env }).stdout) };
}

test('stage-models AC-10 a failure with a written result=failed file takes the fix path and no retry, at a test stage and at a plan stage, ends blocked at the stage ceiling, and the same failure with no file takes the retry', () => {
  // A test stage: the file written or not is the only difference between the retry and the fix.
  const unit = unitWorld();
  assert.deepEqual([unit.first.kind, unit.first.stage, unit.first.step, unit.first.model], ['agent', 'unit-tests', 'unit-tests', 'haiku'], 'the unit-test hand-off, on the default haiku');
  unit.w.handOff(1, { prompt: `${unit.first.brief} Run it in the background.`, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  const noFile = nextAfter(unit.root, unit.w.env, unit.first.progressKey);
  assert.equal(noFile.code, 0, noFile.stdout);
  const retry = actionOf(noFile.stdout);
  assert.deepEqual([retry.kind, retry.stage, retry.step, retry.model, retry.retry], ['agent', 'unit-tests', 'unit-tests', 'sonnet', { failedOn: 'haiku', attempt: 2 }], 'no file: the retry');
  unit.stage('unit-tests.md', 'failed');
  const written = nextAfter(unit.root, unit.w.env, unit.first.progressKey);
  assert.equal(written.code, 0, written.stdout);
  assert.deepEqual(markers(written), ['devkit-run: feat'], 'the fix path is no end');
  const fix = actionOf(written.stdout);
  assert.deepEqual([fix.kind, fix.stage, fix.agent, fix.step, fix.model], ['agent', 'implementation', 'devkit-core:tdd-implementer', 'fix-tests', 'sonnet'], 'the fix on the implementation default');
  assert.ok(!('retry' in fix), 'no retry mark');
  assert.notEqual(fix.brief, unit.first.brief, 'a brief other than the failed one');
  // A plan stage: the decisions record failed is revised from its findings, on the table model, with no retry.
  const root = featWith({ have: PLAN_OF.decisions });
  const w = sessionWorld();
  const first = actionOf(nextIn(root, { env: w.env }).stdout);
  assert.deepEqual([first.stage, first.agent, first.model], ['decisions', 'devkit-core:adr-author', 'opus'], 'the decisions hand-off');
  w.handOff(1, { prompt: first.brief, model: 'claude-opus-5-5', text: FAILED, start: 10 });
  put(root, { 'openspec/changes/feat/decisions.md': `<!-- devkit-stage decisions result=failed attempt=1 commit=${git(root, 'rev-parse', 'HEAD')} -->\n# decisions\n` });
  commitAll(root, 'decisions failed');
  const revised = nextAfter(root, w.env, first.progressKey);
  assert.equal(revised.code, 0, revised.stdout);
  assert.deepEqual(markers(revised), ['devkit-run: feat']);
  const again = actionOf(revised.stdout);
  assert.deepEqual([again.kind, again.stage, again.agent, again.model], ['agent', 'decisions', 'devkit-core:adr-author', 'opus']);
  assert.match(again.brief, /revise the plan from its findings/);
  assert.ok(!('retry' in again), 'no retry mark');
  // A test stage at its ceiling: blocked with the ceiling, and no retry.
  const last = unitWorld();
  last.w.handOff(1, { prompt: last.first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  last.stage('unit-tests.md', 'failed', 3);
  const ended = nextAfter(last.root, last.w.env, last.first.progressKey);
  assert.equal(ended.code, 2, ended.stdout);
  assert.deepEqual(markers(ended), ['devkit-run: feat', 'devkit-end: feat blocked']);
  const end = actionOf(ended.stdout);
  assert.deepEqual([end.kind, end.end.why, end.stage], ['end', 'ceiling', 'unit-tests']);
  assert.ok(!('retry' in end), 'no retry mark');
});

test('stage-models AC-11 a retry at the cap is held by the budget, and the retry counts its tokens', () => {
  const capped = (cap) => designWorld({ project: `devkit:\n  budget: ${cap}\n  models:\n    design: haiku\n`, lines: [typedAt('change feat', at(0)), resultAt('devkit-run: feat\n{"version":1}', at(1))] });
  const { root, w, first } = capped(1000);
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10, tokens: 1200 });
  const held = nextAfter(root, w.env, first.progressKey);
  assert.equal(held.code, 1, held.stdout);
  assert.deepEqual([actionOf(held.stdout).end.why, actionOf(held.stdout).stage], ['waiting-budget', 'design']);
  const roomy = capped(5000);
  roomy.w.handOff(1, { prompt: roomy.first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10, tokens: 1200 });
  assert.equal(actionOf(nextAfter(roomy.root, roomy.w.env, roomy.first.progressKey).stdout).retry.attempt, 2, 'under the cap the retry is handed');
  roomy.w.handOff(2, { prompt: roomy.first.brief, model: 'claude-sonnet-5-5', text: DONE, start: 20, tokens: 700 });
  assert.equal(guard.spentOf(roomy.w.transcript, 'feat').spent, 1900, 'the retry is counted with the failed hand-off');
});
