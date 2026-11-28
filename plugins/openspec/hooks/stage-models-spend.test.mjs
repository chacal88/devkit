// node scripts/test-suite.mjs plugins/openspec/hooks/stage-models-spend.test.mjs
// stage-models.test.mjs, part 4 of 4 (fast-suite D-6): its sections "the spend readout (D-7)" to "the skill and the documents (D-9, D-10)", lines 1196 to 1450 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in stage-models-fixtures.mjs.
// The header of the file before the split: stage-models: the model of each stage, one table with a built-in default that a project and a change override
// (design D-1 to D-5, D-9, D-12; ADR 0023). Tests of the table, of reading it, of the model every action carries, of reading a
// subagent's run and of the retry a model up.
// Every scenario runs on real files and Git in a temporary folder; the env of each test blanks every branch variable, as a
// pull-request run on CI sets them. Tests marked (kept) pass on the code before the change too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { put, cleanEnvLoop as cleanEnv, doStatus, putRun, addOpen } from './test-fixtures.mjs';
import * as guard from './guard.mjs';
import * as loop from './change-loop.mjs';
import * as flowCheck from './flow-check.mjs';
import {
  HERE, SKILL, OFFLINE, STAGES, featWith, PLAN_OF, devkit, at, typedAt, resultAt, modelLine, FAILED, DONE, subagentFile, sessionWorld,
} from './stage-models-fixtures.mjs';

// ---------------------------------------------------------------- the spend readout (D-7)

const runResult = (id, stage, when) => resultAt(`devkit-run: ${id}\n${JSON.stringify({ version: 1, ...(stage ? { stage } : {}) })}`, when);
const briefFor = (id, stage) => `Change ${id} (devkit script), stage ${stage}: do it. Work only in /w/${id} on branch ${id}. Write the change's files in English.`;
const titleOf = (stage) => ({ design: 'Design', 'unit-tests': 'Unit tests' })[stage] ?? stage;

// The spec's known numbers: one Opus message of 3210 tokens at the design stage, a subagent of 1105 at the tasks stage.
function knownWorld() {
  const w = sessionWorld([typedAt('change feat', at(0)), runResult('feat', 'design', at(1)), modelLine({ id: 'm1', model: 'claude-opus-5-5', input: 10, output: 200, cacheWrite: 3000, at: at(2), sidechain: false })]);
  subagentFile(w.subagents, 1, { prompt: briefFor('feat', 'tasks'), start: at(5), lines: [modelLine({ id: 's1', model: 'claude-opus-5-5', input: 5, output: 100, cacheWrite: 1000, at: at(6) })] });
  return w;
}
const KNOWN = { change: 'feat', stages: [{ stage: 'design', models: { opus: 3210 } }, { stage: 'tasks', models: { opus: 1105 } }], retries: [], total: 4315 };

test('stage-models AC-12 the spend of a change is read per stage and per model: the known numbers give 3210 and 1105, 4315 in all', () => {
  assert.deepEqual(guard.spendOf([knownWorld().transcript], 'feat'), KNOWN);
});

test('stage-models AC-12 another change run line and the lines before the first run line do not count, and a message id counts once', () => {
  const dupe = modelLine({ id: 'm-a', model: 'claude-sonnet-5-5', input: 100, at: at(3) });
  const w = sessionWorld([
    typedAt('change feat', at(0)), modelLine({ id: 'm-pre', model: 'claude-opus-5-5', input: 50, at: at(1) }), runResult('feat', 'design', at(2)), dupe, dupe,
    runResult('other', 'design', at(4)), modelLine({ id: 'm-b', model: 'claude-opus-5-5', input: 500, at: at(5) }), runResult('feat', 'tasks', at(6)), modelLine({ id: 'm-c', model: 'claude-opus-5-5', input: 7, at: at(7) }),
  ]);
  assert.deepEqual(guard.spendOf([w.transcript], 'feat'), { change: 'feat', stages: [{ stage: 'design', models: { sonnet: 100 } }, { stage: 'tasks', models: { opus: 7 } }], retries: [], total: 107 });
  assert.equal(guard.spendOf([w.transcript], 'other').total, 500);
  assert.equal(guard.spendOf([w.transcript], 'absent').total, 0);
});

test('stage-models AC-12 a session message with no stage on the run line counts under the null stage, and a model it cannot tell under other', () => {
  const w = sessionWorld([typedAt('change feat', at(0)), runResult('feat', null, at(1)), modelLine({ id: 'x', model: 'mystery-1', input: 9, at: at(2) })]);
  assert.deepEqual(guard.spendOf([w.transcript], 'feat').stages, [{ stage: null, models: { other: 9 } }]);
});

test('stage-models AC-12 a transcript or a subagent that cannot be read adds nothing, and a cut-off last line adds its whole lines only', () => {
  const w = knownWorld();
  appendFileSync(w.transcript, '{"type":"assistant","message":{"id":"cut","model":"claude-opus-5-5","usage":{"input_tokens":9');
  writeFileSync(join(w.subagents, 'agent-2.jsonl'), '{"type":"user","message":{"content":"Change feat (devkit script), stage tasks: x. Write the change\'s files in English."}');
  assert.deepEqual(guard.spendOf(['/no/such/transcript.jsonl', w.transcript, w.transcript], 'feat'), KNOWN);
});

test('stage-models AC-11 a retry is listed with its families and its tokens, and the stage shows both models', () => {
  const w = sessionWorld();
  const brief = briefFor('feat', 'unit-tests');
  subagentFile(w.subagents, 1, { prompt: brief, start: at(10), lines: [modelLine({ id: 'h1', model: 'claude-haiku-5-5', input: 4000, at: at(11), text: FAILED })] });
  subagentFile(w.subagents, 2, { prompt: brief, start: at(20), lines: [modelLine({ id: 's2', model: 'claude-sonnet-5-5', input: 9000, at: at(21), text: DONE })] });
  assert.deepEqual(guard.spendOf([w.transcript], 'feat'), {
    change: 'feat', stages: [{ stage: 'unit-tests', models: { haiku: 4000, sonnet: 9000 } }], retries: [{ stage: 'unit-tests', from: 'haiku', to: 'sonnet', tokens: 9000 }], total: 13000,
  });
});

test('stage-models AC-12 the total line holds the cap when there is one and says no budget is set when there is none, and nothing is printed for no token', () => {
  const spend = { change: 'feat', stages: [{ stage: 'design', models: { opus: 3210 } }], retries: [], total: 3210 };
  assert.equal(guard.spendLines('en', spend, { cap: 2000000, titleOf }).at(-1), 'Total: 3210 tokens of the budget 2000000');
  assert.equal(guard.spendLines('en', spend, { cap: null, titleOf }).at(-1), 'Total: 3210 tokens; no budget is set');
  assert.equal(guard.spendLines('pt-BR', spend, { cap: 2000000, titleOf }).at(-1), 'Total: 3210 tokens do orçamento 2000000');
  assert.equal(guard.spendLines('pt-BR', spend, { titleOf }).at(-1), 'Total: 3210 tokens; nenhum orçamento definido');
  assert.deepEqual(guard.spendLines('en', { ...spend, stages: [], total: 0 }, { cap: 5, titleOf }), []);
});

test('stage-models AC-12 every spend row of either language is the text render gives it, and a stage line reads Stage Design or Etapa Design with no doubled stage phrase', () => {
  const spend = {
    change: 'feat', stages: [{ stage: 'design', models: { opus: 3210, sonnet: 1105 } }, { stage: null, models: { opus: 40, other: 2 } }],
    retries: [{ stage: 'design', from: 'haiku', to: 'sonnet', tokens: 9000 }], total: 4357,
  };
  for (const lang of ['en', 'pt-BR']) {
    const expected = [
      loop.render(lang, 'spend-head', { id: 'feat' }), loop.render(lang, 'spend-stage', { title: 'Design', models: 'sonnet 1105, opus 3210' }),
      loop.render(lang, 'spend-stage-none', { models: 'opus 40, other 2' }), loop.render(lang, 'spend-retry', { title: 'Design', from: 'haiku', to: 'sonnet', tokens: 9000 }),
      loop.render(lang, 'spend-total', { tokens: 4357, cap: 2000000 }),
    ];
    const lines = guard.spendLines(lang, spend, { cap: 2000000, titleOf });
    assert.deepEqual(lines, expected, lang);
    assert.equal(lines[1], lang === 'en' ? 'Stage Design: sonnet 1105, opus 3210' : 'Etapa Design: sonnet 1105, opus 3210');
    const none = guard.spendLines(lang, spend, { titleOf });
    assert.equal(none.at(-1), loop.render(lang, 'spend-total-none', { tokens: 4357 }));
    assert.deepEqual(Object.keys(guard.SPEND_MESSAGES[lang]).sort(), ['spend-head', 'spend-retry', 'spend-stage', 'spend-stage-none', 'spend-total', 'spend-total-none']);
    for (const [key, text] of Object.entries(guard.SPEND_MESSAGES[lang])) assert.equal(loop.MESSAGES[lang][key], text, `${lang} ${key} is a row of the one message table`);
  }
});

test('stage-models AC-12 budgetValue is one function whether it is imported from guard or from change-loop, and reads as it always did', () => {
  assert.equal(guard.budgetValue, loop.budgetValue);
  assert.deepEqual([guard.budgetValue(undefined), guard.budgetValue('2000000'), guard.budgetValue('0'), guard.budgetValue('x')], [null, { cap: 2000000 }, { invalid: '0' }, { invalid: 'x' }]);
});

test('stage-models AC-12 spendSources names the session transcript and every transcript of the change folder of the host, each once', () => {
  const config = tmpFolder('devkit-stage-models-cfg-');
  const root = '/home/u/repos/devkit/.claude/worktrees/stage-models';
  const folder = join(config, 'projects', '-home-u-repos-devkit--claude-worktrees-stage-models');
  mkdirSync(join(folder, 'a', 'subagents'), { recursive: true });
  for (const name of ['a.jsonl', 'b.jsonl', 'c.txt']) writeFileSync(join(folder, name), '');
  const env = { CLAUDE_CONFIG_DIR: config, CLAUDE_CODE_SESSION_ID: 'a' };
  assert.deepEqual(guard.spendSources(env, root).sort(), [join(folder, 'a.jsonl'), join(folder, 'b.jsonl')]);
  assert.deepEqual(guard.spendSources({ CLAUDE_CONFIG_DIR: config }, root).sort(), [join(folder, 'a.jsonl'), join(folder, 'b.jsonl')], 'no session id: the folder only');
  const other = join(config, 'projects', '-elsewhere');
  mkdirSync(other);
  writeFileSync(join(other, 's.jsonl'), '');
  assert.deepEqual(guard.spendSources({ ...env, CLAUDE_CODE_SESSION_ID: 's' }, root).sort(), [join(other, 's.jsonl'), join(folder, 'a.jsonl'), join(folder, 'b.jsonl')]);
  assert.deepEqual(guard.spendSources(env, '/no/such/folder'), [join(folder, 'a.jsonl')], 'a root with no folder of its own reads only the session transcript');
  assert.deepEqual(guard.spendSources({ CLAUDE_CONFIG_DIR: config }, '/no/such/folder'), [], 'and with no session, nothing');
});

// A change `feat` at its design stage with the spend of KNOWN in the session of `w`.
function spendRoot({ project = null } = {}) {
  const root = featWith({ have: PLAN_OF.design, project });
  return { root, w: knownWorld() };
}
const porcelain = (root) => execFileSync('git', ['-C', root, 'status', '--porcelain', '--untracked-files=all'], { encoding: 'utf8' });
const EXPECTED_BLOCK = ['Spend of feat, in tokens:', 'Stage Design: opus 3210', 'Stage Tasks: opus 1105', 'Total: 4315 tokens; no budget is set'];
const stageTitle = (flow, id, lang = 'en') => flow.stages.find((s) => s.id === id).title[lang];

test('stage-models AC-12 flow-check prints the spend block after the readout, with the cap of the project, and its --json is unchanged', () => {
  const { root, w } = spendRoot();
  const plain = flowCheck.main(['feat', '--lang', 'en'], { cwd: root, env: cleanEnv, gh: OFFLINE });
  const shown = flowCheck.main(['feat', '--lang', 'en'], { cwd: root, env: w.env, gh: OFFLINE });
  assert.equal(shown.code, plain.code);
  assert.equal(shown.stdout, `${plain.stdout}\n${['Spend of feat, in tokens:', `Stage ${stageTitle(devkit, 'design')}: opus 3210`, `Stage ${stageTitle(devkit, 'tasks')}: opus 1105`, 'Total: 4315 tokens; no budget is set'].join('\n')}\n`);
  const capped = spendRoot({ project: 'devkit:\n  budget: 2000000\n' });
  const withCap = flowCheck.main(['feat', '--lang', 'en'], { cwd: capped.root, env: capped.w.env, gh: OFFLINE });
  assert.ok(withCap.stdout.endsWith('Total: 4315 tokens of the budget 2000000\n'), withCap.stdout);
  const pt = flowCheck.main(['feat', '--lang', 'pt-BR'], { cwd: root, env: w.env, gh: OFFLINE });
  assert.match(pt.stdout, /Gasto de feat, em tokens:\nEtapa Design: opus 3210\nEtapa .*: opus 1105\nTotal: 4315 tokens; nenhum orçamento definido\n$/);
  const json = (env) => flowCheck.main(['feat', '--json'], { cwd: root, env, gh: OFFLINE });
  assert.equal(json(w.env).stdout, json(cleanEnv).stdout, '--json prints no spend');
});

// coordinator-loop-fixes (D-22): the cap of the spend block is the change's own budget, read from its `x-devkit:` block, else from
// its `devkit:` block, over the project's. Layer: flow-check's spend block (`capOf`). Suite: stage-models.
test('coordinator-loop-fixes AC-19 T138 the spend block names the cap of the change\'s x-devkit block, and of a devkit block alone', () => {
  const w = knownWorld();
  for (const change of ['x-devkit:\n  budget: 500000\n', 'devkit:\n  budget: 500000\n']) {
    const root = featWith({ have: PLAN_OF.design, project: 'devkit:\n  budget: 2000000\n', change });
    const r = flowCheck.main(['feat', '--lang', 'en'], { cwd: root, env: w.env, gh: OFFLINE });
    assert.ok(r.stdout.endsWith('Total: 4315 tokens of the budget 500000\n'), `${change}${r.stdout}`);
  }
});

test('stage-models AC-12 roadmap status prints one spend block for the open change that counted tokens, and none for the other', () => {
  const root = featWith({ have: PLAN_OF.design });
  put(root, { 'openspec/roadmap.md': '# Roadmap\n\n## Round 1: x\n- [ ] feat\n- [ ] other\n' });
  addOpen(root, 'other');
  putRun(root, { session: 'S1', places: 2 });
  const w = knownWorld();
  const board = doStatus(root);
  const shown = doStatus(root, { env: w.env });
  assert.equal(shown.code, 0, shown.stdout);
  assert.equal(shown.stdout, `${board.stdout}\nfeat\n${EXPECTED_BLOCK.map((l) => `  ${l.replace(/^Stage Design/, `Stage ${stageTitle(devkit, 'design')}`).replace(/^Stage Tasks/, `Stage ${stageTitle(devkit, 'tasks')}`)}`).join('\n')}\n`);
  assert.ok(!/^other$/m.test(shown.stdout.slice(board.stdout.length)), 'nothing for the change with no token');
});

test('stage-models AC-12 neither command writes a file, a branch or the run file', () => {
  const { root, w } = spendRoot();
  put(root, { 'openspec/roadmap.md': '# Roadmap\n\n## Round 1: x\n- [ ] feat\n' });
  putRun(root, { session: 'S1', places: 1 });
  const runFile = loop.runFilePath(root);
  const before = [porcelain(root), readFileSync(runFile, 'utf8'), execFileSync('git', ['-C', root, 'branch', '--list', '--all'], { encoding: 'utf8' })];
  assert.match(flowCheck.main(['feat', '--lang', 'en'], { cwd: root, env: w.env, gh: OFFLINE }).stdout, /Spend of feat/, 'the spend is printed');
  assert.match(doStatus(root, { env: w.env }).stdout, /Spend of feat/, 'on the board too');
  assert.deepEqual([porcelain(root), readFileSync(runFile, 'utf8'), execFileSync('git', ['-C', root, 'branch', '--list', '--all'], { encoding: 'utf8' })], before);
});

test('stage-models AC-12 with no transcript, or one that counts no token for the change, both outputs are what they were (kept)', () => {
  const root = featWith({ have: PLAN_OF.design });
  put(root, { 'openspec/roadmap.md': '# Roadmap\n\n## Round 1: x\n- [ ] feat\n' });
  putRun(root, { session: 'S1', places: 1 });
  const base = { flow: flowCheck.main(['feat', '--lang', 'en'], { cwd: root, env: cleanEnv, gh: OFFLINE }), board: doStatus(root) };
  const idle = sessionWorld([typedAt('change feat', at(0)), runResult('feat', 'design', at(1))]);
  const missing = { ...idle.env, CLAUDE_CODE_SESSION_ID: 'no-such-session' };
  for (const env of [idle.env, missing]) {
    assert.deepEqual(flowCheck.main(['feat', '--lang', 'en'], { cwd: root, env, gh: OFFLINE }), base.flow);
    assert.deepEqual(doStatus(root, { env }), base.board);
  }
});

// ---------------------------------------------------------------- the skill and the documents (D-9, D-10)

const REPO = join(HERE, '..', '..', '..');
const textOf = (...path) => readFileSync(join(REPO, ...path), 'utf8');
const ADR_FILE = '0023-the-model-is-chosen-by-stage.md';
// The paragraph of the flow document that starts with `**The model of each stage.**`, up to the next blank line.
const modelParagraph = () => textOf('docs', 'openspec-flow.md').split('\n\n').find((p) => p.startsWith('**The model of each stage.**')) ?? '';

test('stage-models AC-7 the session-per-change part of the skill names session-model, session-found, session-model-refused and set_session_model', () => {
  const part = SKILL.slice(SKILL.indexOf('A session per change'));
  for (const word of ['session-model', 'session-found', 'session-model-refused', 'set_session_model']) assert.ok(part.includes(word), word);
});

test('stage-models AC-1 the ADR the change adds is numbered 0023 and no other file of docs/adr takes that number', () => {
  const files = readdirSync(join(REPO, 'docs', 'adr')).filter((f) => f.startsWith('0023-'));
  assert.deepEqual(files, [ADR_FILE]);
  assert.match(textOf('docs', 'adr', ADR_FILE), /^# ADR 0023: The model is chosen by stage/);
});

test('stage-models AC-7 the ADR 0014 header says it is amended by ADR 0023 and a Note gives the amendment', () => {
  const adr = textOf('docs', 'adr', '0014-each-roadmap-change-runs-in-a-session-of-its-own.md');
  const header = adr.slice(0, adr.indexOf('\n## Context'));
  assert.ok(header.includes(`- Amended by ADR 0023 (${ADR_FILE})`), 'the header line');
  assert.match(adr, /Note \(stage-models, 2026-11-23\): \[ADR 0023\]\(0023-the-model-is-chosen-by-stage\.md\) amends\s+decision 1/);
  assert.ok(header.includes('- Amended by ADR 0017'), 'the earlier amendment stays');
});

test('stage-models AC-2 the settings comment names the optional models table and the ADRs line names 0023', () => {
  const config = textOf('openspec', 'config.yaml');
  const comment = config.slice(0, config.indexOf('\ndevkit:\n')).split('\n').filter((l) => l.startsWith('#')).join('\n');
  assert.match(comment, /models:/);
  assert.match(comment, /\.openspec\.yaml/);
  const adrs = config.split('\n').find((l) => l.trimStart().startsWith('ADRs:'));
  assert.match(adrs, /0023 the model chosen by stage, sessions only step down and never below the stages they still run, a failed stage retried once a model up, amends 0014/);
});

test('stage-models AC-1 the flow document says what the model of each stage is: the key, the values, [1m], the retry, the step-down and its floor, the readout', () => {
  const text = modelParagraph();
  assert.ok(text, 'the paragraph exists');
  for (const word of ['models:', 'openspec/config.yaml', '.openspec.yaml', 'setting-unknown', '[1m]', 'retr', 'step', 'floor', 'session-run', 'Haiku', 'flow-check', '/devkit status', ...STAGES]) assert.ok(text.includes(word), word);
  assert.ok(textOf('docs', 'openspec-flow.md').indexOf('**The token budget.**') < textOf('docs', 'openspec-flow.md').indexOf('**The model of each stage.**'), 'it follows the token budget paragraph');
});

test('stage-models AC-10 the flow document Troubleshooting table has the four model rows', () => {
  const rows = textOf('docs', 'openspec-flow.md').split('\n').filter((l) => l.startsWith('| '));
  assert.ok(rows.some((r) => /setting-unknown/.test(r) && /models/.test(r)), 'a models setting-unknown row');
  assert.ok(rows.some((r) => /another model than the table/.test(r) && /ignores `model`/.test(r)), 'a stage on another model');
  assert.ok(rows.some((r) => /never stepped down/.test(r) && /floor/.test(r) && /session-model-refused|refused switch/.test(r)), 'a change session that never stepped down');
  assert.ok(rows.some((r) => /started on the host's default/.test(r) && /coordinating session/.test(r)), 'a change session on the host default');
});

test('stage-models AC-1 the flow document Cost section states the table, not the old one-Opus claim', () => {
  const flow = textOf('docs', 'openspec-flow.md');
  const cost = flow.slice(flow.indexOf('\n## Cost'), flow.indexOf('\n## Limits'));
  assert.ok(!flow.includes('only `change-planner` uses Opus'), 'the old claim is gone');
  assert.match(cost, /Each stage's hand-off runs on the model of the stage's row in the\s+`models:` table/);
  assert.match(cost, /reviewers of a review round keep their own `model:`/);
});

// A text with every run of whitespace as one space, so a wrapped sentence reads as one line.
const flat = (text) => text.replace(/\s+/g, ' ');

test('stage-models AC-10 the flow document and ADR 0023 say the retry reaches only an agent that writes no stage file', () => {
  for (const [name, text] of [['the flow document paragraph', modelParagraph()], ['ADR 0023', textOf('docs', 'adr', ADR_FILE)]]) {
    assert.ok(text, `${name} exists`);
    assert.ok(flat(text).includes('without writing its stage file'), `${name} names the agent that writes no stage file`);
    assert.ok(flat(text).includes('result=failed'), `${name} names the stage file that records a failed stage`);
  }
});

test('stage-models AC-4 the flow document and ADR 0023 say the 1M opt-in never reaches a stage subagent', () => {
  assert.ok(flat(modelParagraph()).includes('never reaches a stage agent'), 'the flow document paragraph');
  assert.ok(flat(textOf('docs', 'adr', ADR_FILE)).includes('never a stage subagent'), 'ADR 0023');
});

test('stage-models AC-2 the coordination design names devkit.models as final, decided by stage-models', () => {
  const design = textOf('docs', 'coordination-design.md');
  assert.match(design, /`devkit\.models`[^]*?\.openspec\.yaml[^]*?final[^]*?`stage-models` on 2026-11-23/);
});
