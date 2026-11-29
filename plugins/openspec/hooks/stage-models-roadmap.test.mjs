// node scripts/test-suite.mjs plugins/openspec/hooks/stage-models-roadmap.test.mjs
// stage-models.test.mjs, part 3 of 4 (fast-suite D-6): its sections "the retry in a roadmap run (D-5)" to "the switch, in the decision (D-6)", lines 889 to 1195 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in stage-models-fixtures.mjs.
// The header of the file before the split: stage-models: the model of each stage, one table with a built-in default that a project and a change override
// (design D-1 to D-5, D-9, D-12; ADR 0023). Tests of the table, of reading it, of the model every action carries, of reading a
// subagent's run and of the retry a model up.
// Every scenario runs on real files and Git in a temporary folder; the env of each test blanks every branch variable, as a
// pull-request run on CI sets them. Tests marked (kept) pass on the code before the change too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { realpathSync } from 'node:fs';
import {
  put, cleanEnvLoop as cleanEnv, doNext, doStatus, putRun, jsonOf, addOpen, world, agentAct, doRun, stateOf, projectWith, roadmapText, events,
} from './test-fixtures.mjs';
import * as loop from './change-loop.mjs';
import * as roadmap from './roadmap-loop.mjs';
import {
  OFFLINE, STAGES, VALUES, DEFAULTS, tableText, featWith, PLAN_OF, devkit, lite, at, typedAt, FAILED, sessionWorld, countReads, withTmpDir,
} from './stage-models-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- the retry in a roadmap run (D-5)

// A project of the roadmap `feat` (design stage, its design model haiku) and `other`, in one session.
function roadmapWorld() {
  const root = featWith({ have: PLAN_OF.design, project: tableText({ design: 'haiku' }) });
  put(root, { 'openspec/roadmap.md': '# Roadmap\n\n## Round 1: x\n- [ ] feat\n- [ ] other\n' });
  addOpen(root, 'other');
  const w = sessionWorld([typedAt('roadmap 2', at(0))]);
  putRun(root, { session: 'S1', places: 2 });
  return { root, w };
}
const featOf = (r) => jsonOf(r.stdout).actions.find((a) => a.change === 'feat');

test('stage-models AC-10 in a one-session roadmap run next after a failed hand-off returns the retry, reading the subagent folder once for every change', () => {
  const { root, w } = roadmapWorld();
  const first = featOf(doNext(root, [], { env: w.env }));
  assert.deepEqual([first.kind, first.model, 'retry' in first], ['agent', 'haiku', false]);
  const file = w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  let r;
  const reads = countReads([file, w.transcript], () => { r = doNext(root, ['--after', `feat=${first.progressKey}`], { env: w.env }); });
  assert.equal(r.code, 0, r.stdout);
  const retry = featOf(r);
  assert.deepEqual([retry.kind, retry.stage, retry.model, retry.retry], ['agent', 'design', 'sonnet', { failedOn: 'haiku', attempt: 2 }]);
  assert.equal(retry.progressKey, first.progressKey);
  assert.deepEqual([reads[file], reads[w.transcript]], [1, 1], 'two open changes, one read of each file');
});

test('stage-models AC-10 in a one-session roadmap run two failures end that change blocked, and no other hand-off follows for it', () => {
  const { root, w } = roadmapWorld();
  const first = featOf(doNext(root, [], { env: w.env }));
  w.handOff(1, { prompt: first.brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  w.handOff(2, { prompt: first.brief, model: 'claude-sonnet-5-5', text: FAILED, start: 20 });
  const blocked = doNext(root, ['--after', `feat=${first.progressKey}`], { env: w.env });
  const body = jsonOf(blocked.stdout);
  assert.equal(body.actions.find((a) => a.change === 'feat'), undefined, 'no third hand-off');
  assert.ok(body.lines.some((l) => /^▸ feat stopped: .*could not finish its work/.test(l)), body.lines.join('\n'));
});

test('stage-models AC-10 the stop lock and /devkit status decide and print the same with a failed hand-off in the folder, and the lock reads no hand-off (kept)', () => {
  const { root, w } = roadmapWorld();
  const brief = loop.nextAction(root, 'feat', { env: w.env, lang: 'en' }).brief;
  const stop = () => withTmpDir(() => roadmap.roadmapStopDecision({ session_id: 'S-stage-models', cwd: root, transcript_path: w.transcript }, { env: w.env, run: { command: 'roadmap 2', stopping: false }, gh: OFFLINE, load: () => 10 }));
  const stopBefore = stop();
  const statusBefore = doStatus(root, { env: w.env });
  assert.equal(stopBefore.decision, 'refuse', 'the lock saw work ready');
  // A failed hand-off that spent no token: the board prints no spend for it (the spend readout reads the folder, D-7), so only a retry
  // decision taken from its failure could change what the lock decides or the board prints.
  const file = w.handOff(1, { prompt: brief, model: 'claude-haiku-5-5', text: FAILED, start: 10, tokens: 0 });
  let stopAfter;
  const reads = countReads([file, w.transcript], () => { stopAfter = stop(); });
  const statusAfter = doStatus(root, { env: w.env });
  assert.deepEqual(stopAfter, stopBefore);
  assert.deepEqual([statusAfter.code, statusAfter.stdout], [statusBefore.code, statusBefore.stdout]);
  assert.equal(reads[file], 0, 'the lock reads no hand-off');
});

test('stage-models AC-10 with a session per change next reads no subagent folder and no transcript', () => {
  const { root, w } = roadmapWorld();
  const brief = loop.nextAction(root, 'feat', { env: w.env, lang: 'en' }).brief;
  putRun(root, { session: 'S1', places: 2, changeSessions: true, startedSessions: { feat: { at: at(1) } } });
  const file = w.handOff(1, { prompt: brief, model: 'claude-haiku-5-5', text: FAILED, start: 10 });
  let r;
  const reads = countReads([file, w.transcript], () => { r = doNext(root, ['--turn', 'typed'], { env: w.env }); });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual([reads[file], reads[w.transcript]], [0, 0]);
});

// ---------------------------------------------------------------- the roadmap's session models (D-6)

const AT0 = '2026-11-23T10:00:00.000Z';
const ORDER = { devkit: devkit.stages.map((s) => s.id), 'devkit-lite': lite.stages.map((s) => s.id) };
const sayAs = (key, params) => `▸ ${loop.render('en', key, params)}`;
// The facts of a run with a session per change (the coordinating session `S-main`).
const sessionFacts = (over = {}) => world({ changeSessions: true, coordinator: 'S-main', turn: 'event', startedSessions: {}, ...over });
// An own-session change `a` recorded on `model` (the record's other fields from `entry`), at `stage` of the script `order`, its table the default over `table`.
function ownFacts({ model, stage, table = {}, order = 'devkit', entry = {}, ...over }) {
  return sessionFacts({
    lines: ['[ ] a'], actions: { a: null }, startedSessions: { a: { at: AT0, model, ...entry } },
    stageModels: { a: { stage, models: { ...DEFAULTS, ...table }, stages: ORDER[order], root: '/w/a' } }, ...over,
  });
}
const switchesOf = (r) => r.actions.filter((a) => a.kind === 'session-model');
const startsOf = (r) => r.actions.filter((a) => a.kind === 'session-start');

// A project of the roadmap `a` (open, at its grill) in a run with a session per change, recorded on `model`.
function switchWorld({ model = 'opus[1m]', run = {}, entry = {} } = {}) {
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  putRun(root, { places: 1, changeSessions: true, turn: 'typed', startedSessions: { a: { at: AT0, model, ...entry } }, ...run });
  return root;
}

test('stage-models AC-6 a new change session starts on the model of its grill, the start input holding it beside context fresh', () => {
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  const r = doRun(root, 'roadmap', { extra: ['--change-sessions'] });
  assert.equal(r.code, 0, r.stdout);
  const start = jsonOf(r.stdout).actions[0];
  assert.deepEqual([start.kind, start.input.model, start.input.context], ['session-start', 'opus', 'fresh']);
  const table = projectWith(roadmapText('[ ] a'), { config: `schema: devkit\n${tableText({ requirements: 'sonnet' })}` });
  addOpen(table, 'a');
  assert.equal(jsonOf(doRun(table, 'roadmap', { extra: ['--change-sessions'] }).stdout).actions[0].input.model, 'sonnet', 'the project table sets the start model');
});

test('stage-models AC-6 a change resumed at its implementation starts on sonnet, and an action with no model adds no model field', () => {
  const facts = (act) => sessionFacts({ lines: ['[ ] b'], actions: { b: act }, turn: 'typed' });
  const resumed = roadmap.decideRoadmap(facts(agentAct('b', 'implementation', { model: 'sonnet' })));
  assert.deepEqual([resumed.actions[0].kind, resumed.actions[0].input.model], ['session-start', 'sonnet']);
  const plain = roadmap.decideRoadmap(facts(agentAct('b', 'implementation', { model: undefined })));
  assert.ok(!('model' in plain.actions[0].input), 'no model on the action, none in the start input');
});

test('stage-models AC-6 a reported session start records the model of the change stage, a reported found session records none', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'));
  addOpen(root, 'a');
  addOpen(root, 'b');
  putRun(root, { places: 2, changeSessions: true, turn: 'typed' });
  const r = doNext(root, ['--turn', 'typed', '--after', 'a=session-start', '--after', 'b=session-found']);
  assert.equal(r.code, 0, r.stdout);
  const recorded = stateOf(root).startedSessions;
  assert.equal(recorded.a.model, 'opus');
  assert.deepEqual(Object.keys(recorded.b), ['at'], 'a found session has no known model');
});

test('stage-models AC-6 a session found running is the change own: no second start, no stage of its, one started line, at the three sites', () => {
  // entriesOf (the own entry) and decideRoadmap (the record and the announcement), on facts.
  const facts = sessionFacts({ lines: ['[ ] a'], actions: { a: agentAct('a', 'proposal', { model: 'opus' }) }, turn: 'typed', after: { a: 'session-found' } });
  const r = roadmap.decideRoadmap(facts);
  assert.deepEqual(r.actions, [], 'no second session start and no stage');
  assert.deepEqual(r.state.sessionsStarted.map((e) => [e.id, e.model]), [['a', undefined]]);
  assert.deepEqual(r.lines, [sayAs('roadmap-session-opened', { id: 'a' })]);
  // collectRoadmap (the skip of a started change's action, where the caller reads no own change: the Stop hook, roadmap-sessions-upfront D-3), on files.
  const root = projectWith(roadmapText('[ ] a'));
  addOpen(root, 'a');
  putRun(root, { places: 1, changeSessions: true, turn: 'typed' });
  const collected = roadmap.collectRoadmap(root, { env: cleanEnv, lang: 'en', gh: OFFLINE, after: { a: 'session-found' }, turn: 'typed', readOwn: false });
  assert.equal(collected.actions.a, undefined, 'the change of a found session is not read for a stage');
  // and the whole call.
  const first = doNext(root, ['--turn', 'typed', '--after', 'a=session-found']);
  assert.equal(first.code, 0, first.stdout);
  assert.deepEqual(events(first.stdout), [sayAs('roadmap-session-opened', { id: 'a' }), sayAs('roadmap-gate', { id: 'a', gate: 'grill' })], 'one opened line, then the grill asked here (roadmap-sessions-upfront)');
  assert.ok(!jsonOf(first.stdout).actions.some((a) => a.change === 'a'));
  const again = doNext(root, ['--turn', 'typed']);
  assert.deepEqual(events(again.stdout), [], 'said once');
  assert.deepEqual(jsonOf(again.stdout).actions, []);
});

test('stage-models AC-6 a run file entry written before this change reads back as { at }, a model or a refused one is kept only when it is a model', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { startedSessions: { a: { at: AT0 }, b: { at: AT0, model: 'sonnet', refused: 'haiku' }, c: { at: AT0, model: 'gpt', refused: 4 } } });
  assert.deepEqual(loop.readRun(loop.runFilePath(root)).startedSessions, { a: { at: AT0 }, b: { at: AT0, model: 'sonnet', refused: 'haiku' }, c: { at: AT0 } });
});

// ---------------------------------------------------------------- the step-down rule (D-6)

test('stage-models AC-7 stepDownOf, with every session-run stage on the stage model, gives that model only when it is cheaper than the session and not the refused one', () => {
  for (const m of VALUES) {
    const models = Object.fromEntries(STAGES.map((stage) => [stage, m]));
    for (const current of VALUES) {
      for (const stage of STAGES) {
        assert.equal(roadmap.stepDownOf({ current, stage, models, stages: STAGES, refused: undefined }), loop.cheaper(m, current) ? m : null, `${current} to ${m} at ${stage}`);
        assert.equal(roadmap.stepDownOf({ current, stage, models, stages: STAGES, refused: m }), null, `${m} refused at ${stage}`);
      }
    }
  }
});

test('stage-models AC-7 stepDownOf with the default table never gives haiku: from opus it gives sonnet or nothing at each stage of each script, and sonnet at the unit tests and the delivery', () => {
  for (const [script, order] of Object.entries(ORDER)) {
    for (const stage of STAGES.filter((s) => order.includes(s))) {
      const fromOpus = roadmap.stepDownOf({ current: 'opus', stage, models: DEFAULTS, stages: order });
      assert.equal(fromOpus, DEFAULTS[stage] === 'opus' ? null : 'sonnet', `${script} ${stage} from opus`);
      assert.equal(roadmap.stepDownOf({ current: 'sonnet', stage, models: DEFAULTS, stages: order }), null, `${script} ${stage} from sonnet never goes to haiku`);
    }
    for (const stage of ['unit-tests', 'delivery']) assert.equal(roadmap.stepDownOf({ current: 'opus', stage, models: DEFAULTS, stages: order }), 'sonnet', `${script} ${stage}`);
  }
  // A stage the script does not have: every session-run stage of the script is ahead, the grill's Opus included.
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: 'mockup', models: DEFAULTS, stages: ORDER['devkit-lite'] }), null);
});

test('stage-models AC-7 stepDownOf gives haiku once no session-run stage ahead needs more, and nothing while one does', () => {
  assert.equal(roadmap.stepDownOf({ current: 'sonnet', stage: 'delivery', models: { ...DEFAULTS, retro: 'haiku' }, stages: ORDER.devkit }), 'haiku');
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: 'unit-tests', models: { ...DEFAULTS, review: 'opus' }, stages: ORDER.devkit }), null);
});

test('stage-models AC-7 stepDownOf gives nothing for a null stage, a stage with no valid model, and a refused floor', () => {
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: null, models: DEFAULTS, stages: ORDER.devkit }), null);
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: 'approval', models: { ...DEFAULTS, approval: 'gpt' }, stages: ORDER.devkit }), null);
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: 'approval', models: DEFAULTS, stages: ORDER.devkit }), 'sonnet');
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: 'approval', models: DEFAULTS, stages: ORDER.devkit, refused: 'sonnet' }), null);
});

test('stage-models AC-7 stepDownOf counts the approval only in the script that has it', () => {
  const table = { ...DEFAULTS, tasks: 'sonnet', approval: 'opus' };
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: 'tasks', models: table, stages: ORDER['devkit-lite'] }), 'sonnet', 'devkit-lite has no approval');
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: 'tasks', models: table, stages: ORDER.devkit }), null, 'the approval is ahead in devkit');
  assert.equal(roadmap.stepDownOf({ current: 'opus', stage: 'implementation', models: table, stages: ORDER.devkit }), 'sonnet', 'the approval is behind');
});

// ---------------------------------------------------------------- the switch, in the decision (D-6)

test('stage-models AC-7 a session on opus with its change at the approval gets one session-model to sonnet, on an event turn and on a typed one', () => {
  for (const turn of ['event', 'typed']) {
    const r = roadmap.decideRoadmap(ownFacts({ model: 'opus', stage: 'approval', turn }));
    assert.deepEqual(switchesOf(r), [{ change: 'a', kind: 'session-model', cwd: '/w/a', model: 'sonnet', progressKey: 'session-model' }], turn);
    assert.deepEqual(startsOf(r), []);
  }
});

test('stage-models AC-7 a session on sonnet with its change at its unit tests or its delivery gets no switch, the retro ahead being on sonnet', () => {
  for (const stage of ['unit-tests', 'delivery']) {
    assert.deepEqual(switchesOf(roadmap.decideRoadmap(ownFacts({ model: 'sonnet', stage }))), [], stage);
    assert.deepEqual(switchesOf(roadmap.decideRoadmap(ownFacts({ model: 'opus', stage }))).map((a) => a.model), ['sonnet'], `${stage}: the same stage switches a session on opus to the floor`);
  }
  const model = 'haiku';
  assert.deepEqual(switchesOf(roadmap.decideRoadmap(ownFacts({ model, stage: 'delivery' }))), [], 'a session on haiku is never switched up');
});

test('stage-models AC-7 a session on opus at its unit tests with review on opus in the table gets no switch, and with retro on haiku at the delivery from sonnet it gets haiku', () => {
  assert.deepEqual(switchesOf(roadmap.decideRoadmap(ownFacts({ model: 'opus', stage: 'unit-tests', table: { review: 'opus' } }))), []);
  const r = roadmap.decideRoadmap(ownFacts({ model: 'sonnet', stage: 'delivery', table: { retro: 'haiku' } }));
  assert.deepEqual(switchesOf(r).map((a) => a.model), ['haiku']);
});

test('stage-models AC-7 no session is switched to haiku by the default table, whichever stage its change is at', () => {
  let switched = 0;
  for (const order of Object.keys(ORDER)) {
    for (const stage of STAGES.filter((s) => ORDER[order].includes(s))) {
      for (const model of ['opus', 'opus[1m]', 'sonnet']) {
        const models = switchesOf(roadmap.decideRoadmap(ownFacts({ model, stage, order }))).map((a) => a.model);
        assert.ok(!models.includes('haiku'), `${order} ${stage} from ${model}`);
        switched += models.length;
      }
    }
  }
  assert.ok(switched > 0, 'the walk does switch sessions to sonnet');
});

test('stage-models AC-7 a session on sonnet with its change at its retro and retro on opus in the table gets no switch, and no upward floor gives one', () => {
  assert.deepEqual(switchesOf(roadmap.decideRoadmap(ownFacts({ model: 'sonnet', stage: 'retro', table: { retro: 'opus' } }))), []);
  for (const [model, stage] of [['sonnet', 'design'], ['sonnet', 'approval'], ['haiku', 'approval'], ['opus', 'design'], ['opus[1m]', 'design']]) {
    const to = switchesOf(roadmap.decideRoadmap(ownFacts({ model, stage }))).map((a) => a.model);
    assert.deepEqual(to, model === 'opus[1m]' ? ['opus'] : [], `${model} at ${stage}`);
  }
});

test('stage-models AC-7 after a reported switch the record holds the target and no switch follows, after a refused one the same target is not returned again', () => {
  const done = roadmap.decideRoadmap(ownFacts({ model: 'opus', stage: 'approval', after: { a: 'session-model' } }));
  assert.deepEqual(switchesOf(done), []);
  assert.deepEqual(done.state.sessionModels, [{ id: 'a', model: 'sonnet' }]);
  const refused = roadmap.decideRoadmap(ownFacts({ model: 'opus', stage: 'approval', after: { a: 'session-model-refused' } }));
  assert.deepEqual(switchesOf(refused), []);
  assert.deepEqual(refused.state.modelsRefused, [{ id: 'a', model: 'sonnet' }]);
  assert.deepEqual(switchesOf(roadmap.decideRoadmap(ownFacts({ model: 'opus', stage: 'approval', entry: { refused: 'sonnet' } }))), [], 'the refused target is not returned again');
  assert.deepEqual(switchesOf(roadmap.decideRoadmap(ownFacts({ model: 'opus[1m]', stage: 'approval', entry: { refused: 'sonnet' } }))).map((a) => a.model), [], 'a refused floor stays refused');
});

test('stage-models AC-7 a stopping run returns no switch', () => {
  assert.equal(switchesOf(roadmap.decideRoadmap(ownFacts({ model: 'opus', stage: 'approval' }))).length, 1, 'the same facts switch while the run goes on');
  assert.deepEqual(switchesOf(roadmap.decideRoadmap(ownFacts({ model: 'opus', stage: 'approval', stopping: true }))), []);
});

test('stage-models AC-7 a session whose record holds no model is never switched', () => {
  const facts = ownFacts({ model: 'opus', stage: 'approval' });
  assert.equal(switchesOf(roadmap.decideRoadmap(facts)).length, 1, 'a recorded model is switched');
  facts.startedSessions = { a: { at: AT0 } };
  assert.deepEqual(switchesOf(roadmap.decideRoadmap(facts)), []);
});

test('stage-models AC-7 collectRoadmap reads the stage, the table and the script order of a change recorded with a model, only when asked to', () => {
  const root = projectWith(roadmapText('[ ] a', '[ ] b'), { config: `schema: devkit\n${tableText({ design: 'sonnet' })}` });
  addOpen(root, 'a');
  addOpen(root, 'b');
  putRun(root, { places: 2, changeSessions: true, turn: 'typed', startedSessions: { a: { at: AT0, model: 'opus[1m]' }, b: { at: AT0 } } });
  const ask = (over = {}) => roadmap.collectRoadmap(root, { env: cleanEnv, lang: 'en', gh: OFFLINE, wheres: 'none', turn: 'typed', ...over });
  assert.equal(ask().stageModels, undefined, 'the stop lock and the board read none');
  const facts = ask({ models: true });
  assert.deepEqual(Object.keys(facts.stageModels), ['a'], 'b has no recorded model');
  const a = facts.stageModels.a;
  assert.deepEqual([a.stage, a.models.design, a.models.requirements, a.stages, a.root], ['requirements', 'sonnet', 'opus', ORDER.devkit, realpathSync(root)]);
});

test('stage-models AC-7 next returns one switch for a session recorded on opus[1m] at its grill, takes the report as done and the refusal as final', () => {
  const root = switchWorld();
  const first = doNext(root, ['--turn', 'event']);
  assert.equal(first.code, 0, first.stdout);
  assert.deepEqual(jsonOf(first.stdout).actions, [{ change: 'a', kind: 'session-model', cwd: realpathSync(root), model: 'opus', progressKey: 'session-model' }]);
  const done = doNext(root, ['--turn', 'event', '--after', 'a=session-model']);
  assert.deepEqual(jsonOf(done.stdout).actions, []);
  assert.deepEqual(stateOf(root).startedSessions.a, { at: AT0, model: 'opus' });
  assert.deepEqual(jsonOf(doNext(root, ['--turn', 'event']).stdout).actions, []);
  const refusing = switchWorld();
  const refused = doNext(refusing, ['--turn', 'event', '--after', 'a=session-model-refused']);
  assert.deepEqual(jsonOf(refused.stdout).actions, []);
  assert.deepEqual(stateOf(refusing).startedSessions.a, { at: AT0, model: 'opus[1m]', refused: 'opus' });
  assert.deepEqual(jsonOf(doNext(refusing, ['--turn', 'event']).stdout).actions, [], 'the refused switch is not returned again');
});

test('stage-models AC-7 a stopping run and the stop lock return no switch', () => {
  const stopping = switchWorld({ run: { stopping: true } });
  assert.deepEqual(jsonOf(doNext(stopping, ['--turn', 'event']).stdout).actions, []);
  const root = switchWorld();
  assert.equal(jsonOf(doNext(switchWorld(), ['--turn', 'event']).stdout).actions.length, 1, 'a run that goes on is switched');
  const d = withTmpDir(() => roadmap.roadmapStopDecision({ session_id: 'S-stage-models', cwd: root }, { env: cleanEnv, run: { command: 'roadmap', stopping: false }, gh: OFFLINE, load: () => 10 }));
  assert.equal(d.decision, 'allow', 'no switch is work the stop lock holds the session for');
});
