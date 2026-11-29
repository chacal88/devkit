// node scripts/test-suite.mjs plugins/openspec/hooks/stage-models-table.test.mjs
// stage-models.test.mjs, part 1 of 4 (fast-suite D-6): its sections "the fixtures" to "reading a subagent's run (D-4)", lines 1 to 654 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in stage-models-fixtures.mjs.
// The header of the file before the split: stage-models: the model of each stage, one table with a built-in default that a project and a change override
// (design D-1 to D-5, D-9, D-12; ADR 0023). Tests of the table, of reading it, of the model every action carries, of reading a
// subagent's run and of the retry a model up.
// Every scenario runs on real files and Git in a temporary folder; the env of each test blanks every branch variable, as a
// pull-request run on CI sets them. Tests marked (kept) pass on the code before the change too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, appendFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import {
  put, roundRepo, cleanEnvLoop as cleanEnv, actionOf, run, nextOf, endOf, rowOf, reportOf, typedLine, runLine, transcriptOf, stopInput,
  assistantLine,
} from './test-fixtures.mjs';
import * as guard from './guard.mjs';
import * as loop from './change-loop.mjs';
import * as roadmap from './roadmap-loop.mjs';
import * as projectLoop from './project-loop.mjs';
import {
  HERE, SKILL, OFFLINE, STAGES, VALUES, DEFAULTS, tableText, featWith, nextIn, PLAN_OF, devkit, lite, at, typedAt, modelLine, FAILED, DONE,
  subagentFile,
} from './stage-models-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- the fixtures

const STAGES_TEXT = STAGES.join(', ');
const VALUES_TEXT = VALUES.join(', ');

// A project folder with a settings file and the `.openspec.yaml` of each change (id -> the text after `schema: devkit`).
function modelProject({ project = '', changes = {} } = {}) {
  const root = tmpFolder('devkit-stage-models-');
  mkdirSync(join(root, 'openspec', 'changes'), { recursive: true });
  writeFileSync(join(root, 'openspec', 'config.yaml'), `schema: devkit\n${project}`);
  for (const [id, text] of Object.entries(changes)) {
    mkdirSync(join(root, 'openspec', 'changes', id), { recursive: true });
    writeFileSync(join(root, 'openspec', 'changes', id, '.openspec.yaml'), `schema: devkit\n${text}`);
  }
  return { root, dir: (id) => join(root, 'openspec', 'changes', id) };
}

const AT = {
  requirements: (flow) => ({ rep: { next: nextOf(flow, 'requirements', 'no-file') } }),
  mockup: (flow) => ({ rep: { next: nextOf(flow, 'mockup', 'no-file') } }),
  decisions: (flow) => ({ rep: { next: nextOf(flow, 'decisions', 'no-file') } }),
  proposal: (flow) => ({ rep: { next: nextOf(flow, 'proposal', 'no-file') } }),
  specs: (flow) => ({ rep: { next: nextOf(flow, 'specs', 'no-file') } }),
  design: (flow) => ({ rep: { next: nextOf(flow, 'design', 'no-file') } }),
  tasks: (flow) => ({ rep: { next: nextOf(flow, 'tasks', 'no-file') } }),
  readiness: (flow) => ({ rep: { next: nextOf(flow, 'readiness', 'no-file') } }),
  approval: () => ({ rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') } }),
  implementation: (flow) => ({ rep: { next: nextOf(flow, 'implementation', 'no-file') }, facts: { row: rowOf('implement', { phase: 1 }) } }),
  'unit-tests': (flow) => ({ rep: { next: nextOf(flow, 'unit-tests', 'no-file') } }),
  'e2e-tests': (flow) => ({ rep: { next: nextOf(flow, 'e2e-tests', 'no-file') } }),
  evidence: (flow) => ({ rep: { next: nextOf(flow, 'evidence', 'no-file') }, facts: { row: rowOf('verify') } }),
  review: (flow) => ({ rep: { next: nextOf(flow, 'review', 'no-file') }, facts: { row: rowOf('review') } }),
  delivery: (flow) => ({ rep: { next: nextOf(flow, 'delivery', 'no-file') }, facts: { row: rowOf('commit') } }),
  retro: (flow) => ({ rep: { next: nextOf(flow, 'retro', 'no-file') }, facts: { row: rowOf('retro') } }),
};
const decideAt = (stage, models, flow = devkit) => {
  const at = AT[stage](flow);
  return run({ flow, ctx: { script: flow === lite ? 'devkit-lite' : 'devkit' }, rep: { ...at.rep, schema: flow === lite ? 'devkit-lite' : 'devkit' }, facts: { ...at.facts, ...(models ? { models } : {}) } });
};
const defaultModels = () => {
  const { root, dir } = modelProject();
  return loop.modelsOf(root, dir('none'));
};

// A session transcript on `model`, under a config folder of the test's own: the env that names it.
function sessionEnv(model) {
  const config = tmpFolder('devkit-stage-models-cfg-');
  const folder = join(config, 'projects', '-scratch-project');
  mkdirSync(folder, { recursive: true });
  const line = JSON.stringify({ type: 'assistant', isSidechain: false, message: { id: 'msg-1', role: 'assistant', model, content: [{ type: 'text', text: 'working' }], usage: { input_tokens: 5, output_tokens: 7 } } });
  writeFileSync(join(folder, 'session-models.jsonl'), `${line}\n`);
  return { ...cleanEnv, CLAUDE_CONFIG_DIR: config, CLAUDE_CODE_SESSION_ID: 'session-models' };
}

// ---------------------------------------------------------------- the table (D-1)

test('stage-models AC-1 MODEL_STAGES equals the union of the two flows stage ids minus open, in flow order', () => {
  const union = new Set([...devkit.stages, ...lite.stages].map((s) => s.id));
  union.delete('open');
  assert.deepEqual([...loop.MODEL_STAGES].sort(), [...union].sort());
  assert.deepEqual([...loop.MODEL_STAGES], devkit.stages.map((s) => s.id).filter((id) => id !== 'open'));
  assert.deepEqual([...loop.MODEL_STAGES], STAGES);
});

test('stage-models AC-1 DEFAULT_MODELS holds the table of the design for every stage, frozen', () => {
  assert.deepEqual({ ...loop.DEFAULT_MODELS }, DEFAULTS);
  assert.ok(Object.isFrozen(loop.DEFAULT_MODELS));
  assert.deepEqual(Object.keys(loop.DEFAULT_MODELS), STAGES);
});

test('stage-models AC-1 the action at each stage of a devkit change carries the default, with no table anywhere', () => {
  const models = defaultModels();
  for (const stage of STAGES) {
    const action = decideAt(stage, models);
    assert.equal(action.stage, stage, `${stage}: the action is at its stage`);
    assert.equal(action.model, DEFAULTS[stage], stage);
  }
});

test('stage-models AC-1 the action at the unit tests and the delivery of a devkit-lite change carries the default', () => {
  const models = defaultModels();
  for (const stage of ['unit-tests', 'delivery']) {
    const action = decideAt(stage, models, lite);
    assert.equal(action.stage, stage);
    assert.equal(action.model, DEFAULTS[stage], stage);
  }
});

test('stage-models AC-1 next at the plan stages of a real change carries the default, the approval end included', () => {
  for (const [stage, have] of Object.entries(PLAN_OF)) {
    const r = nextIn(featWith({ have }));
    const action = actionOf(r.stdout);
    assert.equal(action.stage, stage, `${stage}: where the change stands`);
    assert.equal(action.model, DEFAULTS[stage], stage);
  }
});

test('stage-models AC-1 every entry of SESSION_RUN_STAGES is in MODEL_STAGES, in flow order', () => {
  assert.deepEqual([...loop.SESSION_RUN_STAGES], ['requirements', 'approval', 'review', 'delivery', 'retro']);
  assert.ok(Object.isFrozen(loop.SESSION_RUN_STAGES));
  const at = loop.SESSION_RUN_STAGES.map((s) => loop.MODEL_STAGES.indexOf(s));
  assert.ok(at.every((i) => i >= 0), 'each is a stage of the table');
  assert.deepEqual(at, [...at].sort((a, b) => a - b), 'in flow order');
});

test('stage-models AC-4 no default value ends in [1m]', () => {
  for (const [stage, value] of Object.entries(loop.DEFAULT_MODELS)) assert.ok(!value.endsWith('[1m]'), stage);
});

test('stage-models AC-4 MODEL_VALUES holds the five values, cheapest first', () => {
  assert.deepEqual([...loop.MODEL_VALUES], VALUES);
});

test('stage-models AC-4 modelRank and cheaper order every pair of values, and know no other value', () => {
  VALUES.forEach((a, i) => {
    assert.equal(loop.modelRank(a), i, a);
    VALUES.forEach((b, j) => assert.equal(loop.cheaper(a, b), i < j, `${a} < ${b}`));
    assert.equal(loop.cheaper(a, 'gpt'), false);
    assert.equal(loop.cheaper('gpt', a), false);
  });
  assert.equal(loop.modelRank('gpt'), -1);
  assert.equal(loop.modelRank('haiku[1m]'), -1);
  assert.equal(loop.modelRank(undefined), -1);
});

test('stage-models AC-4 familyOf drops the 1M suffix and oneUp gives the next family up, keeping it', () => {
  assert.deepEqual(VALUES.map((v) => loop.familyOf(v)), ['haiku', 'sonnet', 'sonnet', 'opus', 'opus']);
  assert.deepEqual(VALUES.map((v) => loop.oneUp(v)), ['sonnet', 'opus', 'opus[1m]', null, null]);
});

test('stage-models AC-4 strongest gives the highest known value, and null for an unknown or an empty list', () => {
  assert.equal(loop.strongest(['haiku', 'sonnet']), 'sonnet');
  assert.equal(loop.strongest(['gpt', 'haiku', 'unknown']), 'haiku', 'an unknown value is skipped');
  assert.equal(loop.strongest(['opus', 'opus[1m]', 'haiku']), 'opus[1m]');
  assert.equal(loop.strongest(['sonnet', 'sonnet[1m]', 'opus']), 'opus');
  assert.equal(loop.strongest(['gpt']), null);
  assert.equal(loop.strongest([]), null);
  for (const a of VALUES) for (const b of VALUES) assert.equal(loop.strongest([a, b]), loop.cheaper(a, b) ? b : a, `${a} ${b}`);
});

// ---------------------------------------------------------------- the parser and the table (D-2)

test('stage-models AC-2 the parser gives a models map in file order, a later duplicate winning', () => {
  const block = guard.parseDevkitBlock('devkit:\n  models:\n    design: opus\n    tasks: sonnet\n    design: haiku\n');
  assert.ok(block.models instanceof Map);
  assert.deepEqual([...block.models], [['design', 'haiku'], ['tasks', 'sonnet']]);
});

test('stage-models AC-2 the parser reads no table without a block, a models line or a file', () => {
  for (const text of ['', 'schema: devkit\n', 'devkit:\n', 'devkit:\n  driver: claude\n', 'devkit:\n  models:\n']) {
    const { models } = guard.parseDevkitBlock(text);
    assert.ok(models instanceof Map && models.size === 0, JSON.stringify(text));
  }
});

test('stage-models AC-2 the parser reads an empty value as undefined, a quoted value and a comment as the value', () => {
  const block = guard.parseDevkitBlock('devkit:   # the settings\n  models:   # one model per stage\n    design:\n    tasks: "sonnet"   # cheaper\n    review: \'haiku\'\n    retro: opus # strong\n');
  assert.deepEqual([...block.models], [['design', undefined], ['tasks', 'sonnet'], ['review', 'haiku'], ['retro', 'opus']]);
});

test('stage-models AC-2 the parser ignores an entry nested deeper than the table and a table nested under another key', () => {
  const deeper = guard.parseDevkitBlock('devkit:\n  models:\n    design: opus\n      tasks: haiku\n');
  assert.deepEqual([...deeper.models], [['design', 'opus']]);
  const under = guard.parseDevkitBlock('devkit:\n  delivery:\n    models:\n      design: haiku\n');
  assert.equal(under.models.size, 0);
});

test('stage-models AC-2 the parser records an inline models value under the empty key', () => {
  assert.deepEqual([...guard.parseDevkitBlock('devkit:\n  models: opus\n').models], [['', 'opus']]);
});

test('stage-models AC-2 the parser reads the delivery and the budget as before with a models table beside them (kept for the delivery part)', () => {
  const block = guard.parseDevkitBlock('devkit:\n  budget: 500000\n  models:\n    design: sonnet\n  delivery:\n    model: trunk\n    base: main\n');
  assert.equal(block.budget, '500000');
  assert.equal(block.delivery.model, 'trunk');
  assert.equal(block.delivery.base, 'main');
  assert.equal(block.driver, undefined);
});

test('stage-models AC-2 a model written under the table never sets the delivery, the budget, the driver or the language', () => {
  const block = guard.parseDevkitBlock('devkit:\n  models:\n    model: opus\n    budget: 5\n    driver: robot\n  delivery:\n    model: trunk\n');
  assert.equal(block.delivery.model, 'trunk');
  assert.equal(block.budget, undefined);
  assert.equal(block.driver, undefined);
  assert.deepEqual([...block.models.keys()], ['model', 'budget', 'driver'], 'they are entries of the table, for modelProblems to refuse');
});

test('stage-models AC-2 the project entry changes one stage and the others keep the default', () => {
  const { root, dir } = modelProject({ project: tableText({ design: 'sonnet' }), changes: { feat: '' } });
  const models = loop.modelsOf(root, dir('feat'));
  assert.deepEqual({ ...models }, { ...DEFAULTS, design: 'sonnet' });
});

test('stage-models AC-2 the change entry wins for that change and another change keeps the project entry', () => {
  const { root, dir } = modelProject({ project: tableText({ design: 'sonnet' }), changes: { a: tableText({ design: 'opus' }), b: '' } });
  assert.equal(loop.modelsOf(root, dir('a')).design, 'opus');
  assert.equal(loop.modelsOf(root, dir('b')).design, 'sonnet');
});

test('stage-models AC-2 an empty value is absent: the next layer answers', () => {
  const { root, dir } = modelProject({ project: tableText({ design: 'haiku' }), changes: { a: 'devkit:\n  models:\n    design:\n', b: 'devkit:\n  models:\n    design:\n' } });
  assert.equal(loop.modelsOf(root, dir('a')).design, 'haiku');
  const bare = modelProject({ changes: { a: 'devkit:\n  models:\n    design:\n' } });
  assert.equal(loop.modelsOf(bare.root, bare.dir('a')).design, 'opus', 'and the default when no layer sets it');
});

test('stage-models AC-2 a quoted value and a comment read the model', () => {
  const { root, dir } = modelProject({ project: 'devkit:   # the settings\n  models:   # one per stage\n    design: "sonnet"   # cheaper\n    tasks: \'haiku\'\n', changes: { a: '' } });
  const models = loop.modelsOf(root, dir('a'));
  assert.deepEqual([models.design, models.tasks], ['sonnet', 'haiku']);
});

test('stage-models AC-2 modelsOf reads a change with no folder of its own and a project with no file as the default', () => {
  const root = tmpFolder('devkit-stage-models-');
  mkdirSync(join(root, 'openspec'), { recursive: true });
  assert.deepEqual({ ...loop.modelsOf(root, join(root, 'openspec', 'changes', 'none')) }, DEFAULTS);
});

test('stage-models AC-2 next at the design stage carries the project entry, and the change entry over it', () => {
  const have = PLAN_OF.design;
  assert.equal(actionOf(nextIn(featWith({ have, project: tableText({ design: 'sonnet' }) })).stdout).model, 'sonnet');
  const over = featWith({ have, project: tableText({ design: 'sonnet' }), change: tableText({ design: 'haiku' }) });
  assert.equal(actionOf(nextIn(over).stdout).model, 'haiku');
  assert.equal(actionOf(nextIn(featWith({ have, project: tableText({ tasks: 'haiku' }) })).stdout).model, 'opus', 'another stage keeps the default');
});

test('stage-models AC-4 opus[1m] and sonnet[1m] are returned as written, by modelsOf and on the action', () => {
  const { root, dir } = modelProject({ project: tableText({ implementation: 'sonnet[1m]', design: 'opus[1m]' }), changes: { a: '' } });
  const models = loop.modelsOf(root, dir('a'));
  assert.deepEqual([models.implementation, models.design], ['sonnet[1m]', 'opus[1m]']);
  assert.equal(decideAt('implementation', models).model, 'sonnet[1m]');
  assert.equal(actionOf(nextIn(featWith({ have: PLAN_OF.design, project: tableText({ design: 'opus[1m]' }) })).stdout).model, 'opus[1m]');
});

// ---------------------------------------------------------------- a table the loop refuses (D-2)

const BAD = [
  ['an unknown stage', tableText({ implement: 'sonnet' }), 'model-stage', 'implement', STAGES_TEXT],
  ['an unknown value', tableText({ design: 'gpt' }), 'model-value', 'design: gpt', VALUES_TEXT],
  ['haiku with the 1M suffix', tableText({ design: 'haiku[1m]' }), 'model-value', 'design: haiku[1m]', VALUES_TEXT],
  ['an inline value on the models line', 'devkit:\n  models: opus\n', 'model-stage', 'opus', STAGES_TEXT],
];
const startIn = (cwd, text, lang = 'en') => loop.main(['start', '--lang', lang], { cwd, env: cleanEnv, stdin: text, gh: OFFLINE });
const body = (r) => JSON.parse(r.stdout);
const projectOf = (block) => roundRepo({ roadmap: '# Roadmap\n', config: `schema: devkit\n${block}` });
const worktreeOf = (t, id) => join(t.main, '.claude', 'worktrees', id);

test('stage-models AC-3 modelProblems lists an unknown stage and an unknown value, in map order', () => {
  const problems = loop.modelProblems(guard.parseDevkitBlock(`${tableText({ design: 'gpt', implement: 'sonnet', tasks: 'opus' })}`).models);
  assert.deepEqual(problems, [
    { setting: 'model-value', value: 'design: gpt', accepted: VALUES_TEXT },
    { setting: 'model-stage', value: 'implement', accepted: STAGES_TEXT },
  ]);
  assert.deepEqual(loop.modelProblems(new Map()), []);
  assert.deepEqual(loop.modelProblems(new Map([['design', undefined]])), [], 'an empty value is no problem');
});

test('stage-models AC-3 readDevkitSettings lists the table problems after the budget and before the tests', () => {
  const root = projectOf(`devkit:\n  budget: nope\n  models:\n    design: gpt\n  tests:\n    coverage: x\n`).main;
  const unknown = loop.readDevkitSettings(root).unknown;
  const at = (setting) => unknown.findIndex((u) => u.setting === setting);
  assert.ok(at('budget') >= 0 && at('model-value') > at('budget'), JSON.stringify(unknown));
  assert.deepEqual(unknown[at('model-value')], { setting: 'model-value', value: 'design: gpt', accepted: VALUES_TEXT });
});

test('stage-models AC-3 a bad project table makes start answer setting-unknown naming the setting and the accepted values, and open create nothing', () => {
  for (const [label, block, setting, value, accepted] of BAD) {
    const t = projectOf(block);
    const reply = loop.render('en', 'setting-unknown', { setting, value, accepted });
    const s = body(startIn(t.main, 'change add an export'));
    assert.deepEqual([s.mode, s.reply], ['setting-unknown', reply], label);
    assert.ok(reply.includes(value) && reply.includes(accepted), label);
    assert.ok(reply.includes(loop.MESSAGES.en[`setting.${setting}`]), `${label}: names the setting`);
    const o = loop.main(['open', 'add-export', '--script', 'devkit', '--why', 'doubt', '--lang', 'en'], { cwd: t.main, env: cleanEnv, stdin: 'Add a thing\n' });
    assert.equal(o.code, 3, label);
    assert.equal(body(o).reply, reply, label);
    assert.equal(existsSync(worktreeOf(t, 'add-export')), false, label);
  }
});

test('stage-models AC-3 the same reply in Brazilian Portuguese names the setting in its own words', () => {
  const t = projectOf(tableText({ design: 'gpt' }));
  const s = body(startIn(t.main, 'change add an export', 'pt-BR'));
  assert.equal(s.mode, 'setting-unknown');
  assert.equal(s.reply, loop.render('pt-BR', 'setting-unknown', { setting: 'model-value', value: 'design: gpt', accepted: VALUES_TEXT }));
  assert.ok(s.reply.includes('modelo de uma etapa') && s.reply.includes('design: gpt'));
});

test('stage-models AC-3 a bad project table makes /devkit roadmap, /devkit status and /devkit project answer setting-unknown and start nothing', () => {
  const t = projectOf(tableText({ design: 'gpt' }));
  const reply = loop.render('en', 'setting-unknown', { setting: 'model-value', value: 'design: gpt', accepted: VALUES_TEXT });
  for (const text of ['roadmap', 'status', 'project billing']) {
    const s = body(startIn(t.main, text));
    assert.deepEqual([s.mode, s.reply], ['setting-unknown', reply], text);
  }
  const p = body(projectLoop.main(['start', '--lang', 'en'], { cwd: t.main, env: cleanEnv, stdin: 'billing', gh: OFFLINE }));
  assert.deepEqual([p.mode, p.reply], ['setting-unknown', reply], 'project-loop start');
  assert.equal(existsSync(join(t.main, '.claude', 'worktrees')), false, 'nothing was created');
});

test('stage-models AC-3 a bad change table makes next exit 3 with the reply in both languages and no hand-off', () => {
  for (const [label, text, setting, value, accepted] of BAD) {
    for (const lang of ['en', 'pt-BR']) {
      const root = featWith({ have: PLAN_OF.design, change: text });
      const r = nextIn(root, { lang });
      assert.equal(r.code, 3, `${label} ${lang}`);
      const b = body(r);
      assert.equal(b.reply, loop.render(lang, 'setting-unknown', { setting, value, accepted }), `${label} ${lang}`);
      assert.equal(b.kind, undefined, 'no action');
      assert.doesNotMatch(r.stdout, /"agent"/, 'no hand-off');
    }
  }
});

test('stage-models AC-3 a bad project table makes next exit 3 too', () => {
  const r = nextIn(featWith({ have: PLAN_OF.design, project: tableText({ design: 'gpt' }) }));
  assert.equal(r.code, 3);
  assert.equal(body(r).reply, loop.render('en', 'setting-unknown', { setting: 'model-value', value: 'design: gpt', accepted: VALUES_TEXT }));
});

test('stage-models AC-3 a lenient read ignores a bad change table whole and takes the project table or the default', () => {
  const { root, dir } = modelProject({ project: tableText({ design: 'sonnet' }), changes: { bad: tableText({ design: 'gpt', tasks: 'haiku' }) } });
  const lenient = loop.modelsOf(root, dir('bad'), { strict: false });
  assert.deepEqual([lenient.design, lenient.tasks], ['sonnet', 'opus'], 'the whole bad table is ignored, the good entry beside it too');
  const none = modelProject({ changes: { bad: tableText({ design: 'gpt' }) } });
  assert.equal(loop.modelsOf(none.root, none.dir('bad')).design, 'opus');
  assert.throws(() => loop.modelsOf(root, dir('bad'), { strict: true, lang: 'en' }), (e) => e instanceof loop.LoopRefusal && e.reply === loop.render('en', 'setting-unknown', { setting: 'model-value', value: 'design: gpt', accepted: VALUES_TEXT }));
});

test('stage-models AC-3 strict reads the change table first, then the project table', () => {
  const both = modelProject({ project: tableText({ tasks: 'gpt' }), changes: { a: tableText({ design: 'gpt' }) } });
  assert.throws(() => loop.modelsOf(both.root, both.dir('a'), { strict: true, lang: 'en' }), (e) => /design: gpt/.test(e.reply));
  const mine = modelProject({ project: tableText({ tasks: 'gpt' }), changes: { a: '' } });
  assert.throws(() => loop.modelsOf(mine.root, mine.dir('a'), { strict: true, lang: 'en' }), (e) => /tasks: gpt/.test(e.reply));
});

test('stage-models AC-3 nextAction and the stop lock read a bad change table leniently and the roadmap too', () => {
  const root = featWith({ have: PLAN_OF.design, change: tableText({ design: 'gpt' }) });
  const action = loop.nextAction(root, 'feat', { env: cleanEnv, lang: 'en' });
  assert.deepEqual([action.kind, action.stage, action.model], ['agent', 'design', 'opus'], 'nextAction without strictModels');

  const sandbox = tmpFolder('devkit-stage-models-tmp-');
  const before = process.env.TMPDIR;
  process.env.TMPDIR = sandbox;
  try {
    const transcript = transcriptOf([typedLine('change x'), runLine('feat'), assistantLine()]);
    const stop = loop.stopDecision(stopInput(root, transcript), { env: cleanEnv });
    assert.deepEqual([stop.decision, stop.why], ['refuse', 'stage-ready'], 'the lock read the stage and did not fail open');
  } finally {
    if (before === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = before;
  }

  put(root, { 'openspec/roadmap.md': '# Roadmap\n\n## Round 1: x\n- [ ] feat\n' });
  const world = roadmap.collectRoadmap(root, { env: cleanEnv, lang: 'en', gh: OFFLINE, load: 10, limit: 80 });
  assert.deepEqual([world.actions.feat?.stage, world.actions.feat?.model], ['design', 'opus'], 'collectRoadmap');
});

// ---------------------------------------------------------------- the model on every action (D-3)

test('stage-models AC-5 every action next prints over the plan stages of a real change carries a model, the hand-offs included', () => {
  const seen = [];
  for (const [stage, have] of Object.entries(PLAN_OF)) {
    const action = actionOf(nextIn(featWith({ have })).stdout);
    seen.push(action.kind);
    assert.equal(typeof action.model, 'string', stage);
    if (action.kind === 'agent') assert.equal(action.model, DEFAULTS[action.stage], `${stage}: an agent action's model is its stage's`);
  }
  assert.ok(seen.includes('agent') && seen.includes('grill') && seen.includes('end'));
});

test('stage-models AC-5 every agent action decide gives at a stage with an agent carries the stage model', () => {
  const models = defaultModels();
  const agents = STAGES.map((stage) => decideAt(stage, models)).filter((a) => a.kind === 'agent');
  assert.deepEqual(agents.map((a) => a.stage), ['mockup', 'decisions', 'proposal', 'specs', 'design', 'tasks', 'readiness', 'implementation', 'unit-tests', 'e2e-tests', 'evidence', 'delivery']);
  for (const action of agents) assert.equal(action.model, DEFAULTS[action.stage], action.stage);
});

test('stage-models AC-5 an end at a stage with a row carries the model, and an end with no stage carries none', () => {
  const models = defaultModels();
  const waiting = run({ rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') }, facts: { models } });
  assert.equal(waiting.model, 'sonnet');
  const none = run({ report: { ...reportOf(devkit, {}), script: 'previous', stages: [], previous: { finishedBy: 'ship-change' } }, facts: { models } });
  assert.equal(none.stage, null);
  assert.ok(!('model' in none), 'a null stage has no row');
  const opened = run({ rep: { next: nextOf(devkit, 'open', 'no-file', { file: '.openspec.yaml' }), stages: { open: { state: 'pending', reasonCode: 'no-file' } } }, facts: { models } });
  assert.ok(!('model' in opened), 'open has no row');
});

test('stage-models AC-5 the skill Loop agent item sets the Agent call model from the action, without the 1M suffix', () => {
  const loopText = SKILL.slice(SKILL.indexOf('\n## Loop'), SKILL.indexOf('\n## Owner gates'));
  const item = loopText.split('\n').find((l) => l.startsWith('- `agent`:'));
  assert.ok(item, 'the Loop has an agent item');
  assert.match(item, /its `model` set to the action's `model` with any `\[1m\]` suffix removed/);
});

test('stage-models AC-5 the skill step 2 agent item of a session of its own says the same', () => {
  const section = SKILL.slice(SKILL.indexOf('\n### Every change in this session'), SKILL.indexOf('\n## Status'));
  const item = section.split('\n').find((l) => l.trimStart().startsWith('- `agent`:'));
  assert.ok(item, 'the section has an agent item');
  assert.match(item, /its `model` set to the action's `model` with any `\[1m\]` suffix removed/);
});

test('stage-models AC-8 a design hand-off carries opus whatever the session runs on, and no action switches the session', () => {
  const root = featWith({ have: PLAN_OF.design });
  for (const sessionModel of ['claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-opus-5-5']) {
    const action = actionOf(nextIn(root, { env: sessionEnv(sessionModel) }).stdout);
    assert.deepEqual([action.kind, action.stage, action.model], ['agent', 'design', 'opus'], sessionModel);
  }
});

test('stage-models AC-9 no action of the change loop has a kind that switches a session, and the loop names no session-model tool', () => {
  const models = defaultModels();
  const kinds = new Set(STAGES.map((stage) => decideAt(stage, models).kind));
  for (const kind of kinds) assert.ok(['agent', 'session', 'grill', 'end'].includes(kind), kind);
  const source = readFileSync(join(HERE, 'change-loop.mjs'), 'utf8');
  assert.doesNotMatch(source, /set_session_model|session-model|start_session/);
});

test('stage-models AC-9 the skill change sections name no session-model tool', () => {
  const change = SKILL.slice(0, SKILL.indexOf('\n## Roadmap'));
  assert.match(change, /its `model` set to the action's `model`/, 'the sections speak of the Agent call model only');
  assert.doesNotMatch(change, /set_session_model|session-model|start_session|session_model/);
});

test('stage-models AC-9 decide without models prints no model on any action (kept)', () => {
  for (const stage of STAGES) assert.ok(!('model' in decideAt(stage, null)), stage);
});

// ---------------------------------------------------------------- transcripts and hand-offs (D-4, D-12)

// ---------------------------------------------------------------- reading a subagent's run (D-4)

test('stage-models AC-10 familyOfId names the family a model id holds, whatever its case, and null for any other', () => {
  assert.deepEqual(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5', 'Claude-SONNET-9', 'us.anthropic.claude-haiku-5-5-v1:0'].map((id) => guard.familyOfId(id)), ['opus', 'sonnet', 'haiku', 'sonnet', 'haiku']);
  for (const other of ['gpt-5', '', undefined, null, 42, {}]) assert.equal(guard.familyOfId(other), null, String(other));
});

test('stage-models AC-10 the usage scan of a transcript carries the model of each message, null when it has none or none that is text', () => {
  const none = JSON.stringify({ type: 'assistant', timestamp: at(2), message: { id: 'm2', usage: { input_tokens: 4 } } });
  const odd = JSON.stringify({ type: 'assistant', timestamp: at(3), message: { id: 'm3', model: 7, usage: { output_tokens: 1 } } });
  const file = transcriptOf([modelLine({ id: 'm1', model: 'claude-opus-5-5', input: 10, output: 20, at: at(1), sidechain: false }), none, odd]);
  const events = guard.transcriptEvents({ transcript_path: file }, { usage: true });
  assert.deepEqual(events.filter((e) => e.usage).map((e) => e.usage), [
    { id: 'm1', tokens: 30, model: 'claude-opus-5-5' }, { id: 'm2', tokens: 4, model: null }, { id: 'm3', tokens: 1, model: null },
  ]);
});

test('stage-models AC-10 subagentRun gives the start, the prompt, the family of the newest model, whether it failed, and the usage of each message', () => {
  const dir = tmpFolder('devkit-stage-models-sub-');
  const file = subagentFile(dir, 1, { prompt: 'The brief.', start: at(5), lines: [
    modelLine({ id: 'm1', model: 'claude-haiku-5-5', input: 10, output: 20, cacheWrite: 5, at: at(6) }),
    modelLine({ id: 'm2', model: 'claude-sonnet-5-5', input: 1, output: 2, cacheWrite: 3, at: at(7), text: 'I tried.\nOutcome: failure — gave up' }),
  ] });
  assert.deepEqual(guard.subagentRun(file), {
    start: at(5), prompt: 'The brief.', family: 'sonnet', failed: true,
    usage: [{ id: 'm1', tokens: 35, family: 'haiku' }, { id: 'm2', tokens: 6, family: 'sonnet' }],
  });
});

test('stage-models AC-10 subagentRun joins the text blocks of a prompt given as a list', () => {
  const dir = tmpFolder('devkit-stage-models-sub-');
  const file = subagentFile(dir, 1, { prompt: [{ type: 'text', text: 'First block.' }, { type: 'image' }, { type: 'text', text: 'Second block.' }], start: at(1) });
  assert.equal(guard.subagentRun(file).prompt, 'First block.\nSecond block.');
});

test('stage-models AC-10 subagentRun skips a cut-off last line and a broken one, and reads the rest', () => {
  const dir = tmpFolder('devkit-stage-models-sub-');
  const file = subagentFile(dir, 1, { prompt: 'The brief.', start: at(1), lines: ['{not json', modelLine({ id: 'm1', model: 'claude-opus-5-5', input: 3, at: at(2), text: DONE })] });
  appendFileSync(file, '{"type":"assistant","message":{"id":"m3","mod');
  const run = guard.subagentRun(file);
  assert.deepEqual([run.family, run.failed, run.usage.length], ['opus', false, 1]);
});

test('stage-models AC-10 subagentRun reads an empty file as not failed, and null for a file it cannot read', () => {
  const dir = tmpFolder('devkit-stage-models-sub-');
  const empty = join(dir, 'agent-1.jsonl');
  writeFileSync(empty, '');
  assert.deepEqual(guard.subagentRun(empty), { start: null, prompt: null, family: null, failed: false, usage: [] });
  assert.equal(guard.subagentRun(join(dir, 'agent-9.jsonl')), null);
});

test('stage-models AC-10 a failure is a line that starts with Outcome: failure, and only in the newest message that holds text', () => {
  const dir = tmpFolder('devkit-stage-models-sub-');
  const failedOf = (texts, extra = []) => guard.subagentRun(subagentFile(dir, 1, { prompt: 'p', start: at(1), lines: [...texts.map((text, i) => modelLine({ id: `m${i}`, model: 'claude-haiku-5-5', at: at(2 + i), text })), ...extra] })).failed;
  for (const text of ['Outcome: failure', 'Some words.\nOutcome: failure — why', '**Outcome: failure**', '**Outcome:** failure', '> Outcome: failure', '`Outcome: failure`']) assert.equal(failedOf([text]), true, text);
  for (const text of ['Outcome: success', 'Outcome: green', 'the Outcome: failure line is quoted here', 'Outcome: failures are rare', '']) assert.equal(failedOf([text]), false, text);
  assert.equal(failedOf([FAILED, DONE]), false, 'a later success');
  assert.equal(failedOf([DONE, FAILED]), true, 'a later failure');
  const toolOnly = JSON.stringify({ type: 'assistant', isSidechain: true, timestamp: at(9), message: { id: 'tool', model: 'claude-haiku-5-5', content: [{ type: 'tool_use', id: 't', name: 'Bash', input: {} }], usage: { input_tokens: 1 } } });
  assert.equal(failedOf([FAILED], [toolOnly]), true, 'a message with no text does not erase the failure');
});

test('stage-models AC-10 handOffKey is the brief, cut off before whatever the session appended to it', () => {
  const models = defaultModels();
  const brief = decideAt('design', models).brief;
  assert.equal(guard.handOffKey(brief), brief);
  assert.equal(guard.handOffKey(`${brief} Run it in the background.`), brief, 'the dispatch sentence');
  assert.equal(guard.handOffKey(`${brief}\n\nAttribution (from the caller): none`), brief, 'the attribution block');
  assert.equal(guard.handOffKey(`${brief} First.\nSecond. Write the change's files in Klingon.`), brief, 'the first match');
  const commit = decideAt('delivery', models).brief;
  assert.ok(commit.endsWith(loop.ATTRIBUTION_ASK), 'the commit hand-off asks for the attribution block');
  assert.equal(guard.handOffKey(commit), commit.slice(0, commit.length - loop.ATTRIBUTION_ASK.length));
});

test('stage-models AC-10 handOffKey keys a brief whose files language is a raw tag, and gives null for a text that is no brief', () => {
  const brief = run({ ctx: { filesLanguage: 'zh-CN' }, rep: { next: nextOf(devkit, 'design', 'no-file') }, facts: { models: defaultModels() } }).brief;
  assert.ok(brief.endsWith("Write the change's files in zh-CN."), brief);
  assert.equal(guard.handOffKey(`${brief} Then stop.`), brief);
  for (const other of ['hello', 'Change feat (devkit script), stage design: x.', '', undefined, null, 5]) assert.equal(guard.handOffKey(other), null, String(other));
});

test('stage-models AC-10 handOffsOf lists the subagents in the order they started, each with its key, from the time asked', () => {
  const dir = tmpFolder('devkit-stage-models-sub-');
  const transcript = join(dir, 'session-x.jsonl');
  const folder = join(dir, 'session-x', 'subagents');
  const brief = decideAt('design', defaultModels()).brief;
  subagentFile(folder, 2, { prompt: `${brief} Go.`, start: at(20) });
  subagentFile(folder, 3, { prompt: 'Not a brief.', start: at(10) });
  subagentFile(folder, 1, { prompt: brief, start: at(10) });
  writeFileSync(join(folder, 'notes.txt'), 'ignored');
  const all = guard.handOffsOf(transcript, null);
  assert.deepEqual(all.map((r) => [r.start, r.prompt]), [[at(10), brief], [at(10), 'Not a brief.'], [at(20), `${brief} Go.`]], 'by start, then by file name');
  assert.deepEqual(all.map((r) => r.key), [brief, null, brief]);
  assert.deepEqual(guard.handOffsOf(transcript, at(10)).length, 3, 'at the time itself');
  assert.deepEqual(guard.handOffsOf(transcript, at(11)).map((r) => r.start), [at(20)]);
  assert.deepEqual(guard.handOffsOf(transcript, at(21)), []);
  assert.deepEqual(guard.handOffsOf(join(dir, 'session-none.jsonl'), null), [], 'a folder that cannot be listed');
});

test('stage-models AC-10 typedSince gives the time of the newest /devkit command, and a /devkit status typed after it does not move it', () => {
  const since = (...lines) => guard.typedSince(transcriptOf(lines));
  assert.equal(since(typedAt('change feat', at(1))), at(1));
  assert.equal(since(typedAt('change feat', at(1)), typedAt('status', at(2))), at(1), 'a status check starts no window');
  assert.equal(since(typedAt('change feat', at(1)), typedAt('status', at(2)), typedAt('roadmap 2', at(3))), at(3));
  assert.equal(since(typedAt('change feat', at(1)), typedAt('change x', at(4), '/devkit-openspec:devkit')), at(4), 'the plugin-scoped command');
  assert.equal(since(typedAt('change feat', at(1)), typedAt('', at(2), '/clear')), at(1), 'another command is no /devkit command');
  assert.equal(since(typedAt('', at(1))), at(1), 'a bare /devkit');
  assert.equal(since(typedAt('status', at(1))), null);
  assert.equal(since(modelLine({ id: 'm', model: 'claude-opus-5-5', at: at(1), sidechain: false })), null, 'no typed command');
  assert.equal(guard.typedSince(join(tmpFolder('devkit-stage-models-sub-'), 'none.jsonl')), null, 'a file that cannot be read');
});
