// node scripts/test-suite.mjs plugins/openspec/hooks/stage-models-roadmap.test.mjs
// stage-models.test.mjs, part 3 of 4 (fast-suite D-6): its section "the retry in a roadmap run (D-5)" (its sections "the roadmap's session models (D-6)", "the step-down rule (D-6)" and "the switch, in the decision (D-6)" went with the session per change, helper-conductor D-15), lines 889 to 1195 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in stage-models-fixtures.mjs.
// The header of the file before the split: stage-models: the model of each stage, one table with a built-in default that a project and a change override
// (design D-1 to D-5, D-9, D-12; ADR 0023). Tests of the table, of reading it, of the model every action carries, of reading a
// subagent's run and of the retry a model up.
// Every scenario runs on real files and Git in a temporary folder; the env of each test blanks every branch variable, as a
// pull-request run on CI sets them. Tests marked (kept) pass on the code before the change too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  put, doNext, doStatus, putRun, jsonOf, addOpen,
} from './test-fixtures.mjs';
import * as loop from './change-loop.mjs';
import * as roadmap from './roadmap-loop.mjs';
import {
  OFFLINE, tableText, featWith, PLAN_OF, devkit, at, typedAt, FAILED, sessionWorld, countReads, withTmpDir,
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
