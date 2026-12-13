// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-guard-modes.test.mjs
// change-loop.test.mjs, part 3 of 5 (fast-suite D-6): its sections "the modes, as subprocesses of guard.mjs" to "release-at-merge: the loop (D-9, D-10, D-11)", lines 1800 to 2403 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in change-loop-fixtures.mjs.
// The header of the file before the split: change-coordinator, part 1 of 3 (suite-speed D-11; the other parts are change-loop-compozy.test.mjs and change-loop-remote.test.mjs): the loop, its commands and its locks (phase 1: settings, replies and the decision; phase 2: start, open, script, wait; phase 3: the locks). What the three parts share is in change-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import {
  gitRepo, put, commitAll, git, sandbox, readCounter, SET_LOOP as SET, cleanEnvLoop as cleanEnv, FLOWS, endOf, rowOf, run, PLAN_FILES, head,
  planChange, SESSION, typedLine, toolResultLine, runLine, assistantLine, transcriptOf, stopInput, shipRepo,
} from './test-fixtures.mjs';
import { driveToReady } from './deliver-check-fixtures.mjs';
import { actorOf } from './delivery-row.mjs';
import { planDigest } from './deliver-check.mjs';
import { fingerprint } from './flow-check.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { exitCodeOf, main, HOOKS_DIR, PACKS } from './change-loop.mjs';
import {
  read, build, next, parsed, check, deliveredChange, GUARD, runTranscript, hook, subInput, PLAN_UP_TO_TASKS, editInput, bashInput, liteChange,
  approvedChange, agentInput, readRepo, IDENT, nextEndLine, endLine, NOTED_KEY, NOTE_OK, notedPlan, noteHash, says, PR_CONFIG,
} from './change-loop-fixtures.mjs';
import { fakeGitFile, spawnNodeSync } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---- the modes, as subprocesses of guard.mjs

test('change-loop lock stop: T1 no run in the session lets the stop through', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tmp = sandbox();
  for (const transcript of [transcriptOf([assistantLine()]), transcriptOf([typedLine('change x'), assistantLine()]), transcriptOf([typedLine('change x'), runLine('feat'), typedLine('', '/clear')]), undefined]) {
    const r = hook('stop', stopInput(root, transcript), { TMPDIR: tmp });
    assert.equal(r.code, 0, r.err);
  }
  assert.equal(existsSync(join(tmp, 'devkit-stop')), false, 'nothing recorded');
});

test('change-loop lock: a hook call in a change run reads the transcript once on every lock, and decides as before', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  for (const [mode, input, code] of [
    ['stop', (t) => stopInput(root, t), 2],
    ['subagent-stop', (t) => subInput(root, t, 'change-planner'), 2],
    ['agent', (t) => stopInput(root, t, { tool_input: { subagent_type: 'general-purpose' } }), 2],
  ]) {
    const transcript = runTranscript();
    const spy = readCounter();
    const r = hook(mode, input(transcript), { TMPDIR: sandbox(), ...spy.env(transcript) });
    assert.equal(r.code, code, `${mode}: ${r.err}`);
    assert.equal(spy.reads(), 1, `${mode}: the transcript is read once`);
  }
});

test('change-loop lock stop: T2 a background task running lets the stop through', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tasks = [{ id: 'byxlntme1', type: 'shell', status: 'running', description: 'Wait 30 seconds in background', command: 'sleep 30' }];
  const r = hook('stop', stopInput(root, runTranscript(), { background_tasks: tasks }), { TMPDIR: sandbox() });
  assert.equal(r.code, 0, r.err);
});

test('change-loop lock stop: T2 background_tasks given as an object lets the stop through, an empty one does not', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const task = { id: 'byxlntme1', type: 'shell', status: 'running', description: 'Wait 30 seconds in background', command: 'sleep 30' };
  assert.equal(hook('stop', stopInput(root, runTranscript(), { background_tasks: { byxlntme1: task } }), { TMPDIR: sandbox() }).code, 0);
  assert.equal(hook('stop', stopInput(root, runTranscript(), { background_tasks: {} }), { TMPDIR: sandbox() }).code, 2, 'an empty object is no task');
});

test('change-loop lock stop: T3 an end state of the loop lets the stop through', () => {
  const approval = planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'] });
  const archived = gitRepo({ config: 'schema: devkit\n', changes: { 'archive/2026-11-19-feat': { '.openspec.yaml': 'schema: devkit\n' } } });
  const ceiling = planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'], results: { readiness: 'failed' }, attempts: { readiness: 3 } });
  for (const [name, root] of [['waiting for the owner', approval], ['archived', archived], ['blocked', ceiling]]) {
    const r = hook('stop', stopInput(root, runTranscript()), { TMPDIR: sandbox() });
    assert.equal(r.code, 0, `${name}: ${r.err}`);
  }
});

test('change-loop lock stop: T3a an end the session declared or the loop printed lets the stop through at the first attempt, until a later run line', () => {
  // The state is a ready planner stage: with no end recorded the first stop is refused (T5); the end is all that differs.
  const root = planChange({ have: ['requirements', 'decisions'] });
  const stop = (lines, tmp = sandbox()) => hook('stop', stopInput(root, transcriptOf([typedLine('change x'), ...lines])), { TMPDIR: tmp });
  assert.equal(stop([runLine('feat')]).code, 2, 'no end recorded: refused');
  const cases = {
    'a stage agent returned a failure and the session declared the run blocked': [runLine('feat'), assistantLine(), endLine('feat', 'blocked')],
    'a phase gate ran red and the session declared the run blocked': [runLine('feat'), endLine('feat', 'blocked', 'blocks')],
    'a pull-request decision was left to the owner': [runLine('feat'), endLine('feat', 'waiting-for-owner', 'stdout')],
    'the loop ended the run for no progress or a stage not delivered (next --after)': [nextEndLine('feat', 'blocked')],
  };
  for (const [label, lines] of Object.entries(cases)) {
    const tmp = sandbox();
    const r = stop(lines, tmp);
    assert.equal(r.code, 0, `${label}: ${r.err}`);
    assert.equal(existsSync(join(tmp, 'devkit-stop')), false, `${label}: nothing was refused, nothing recorded`);
  }
  const again = sandbox();
  assert.equal(stop([nextEndLine('feat', 'blocked'), runLine('feat')], again).code, 2, 'the owner went on: a later run line, the stage is ready again');
  assert.equal(stop([nextEndLine('feat', 'blocked'), runLine('feat')], again).code, 0, 'and the same state a second time is let through (T6)');
});

test('change-loop lock stop: T3a reads a real no-progress end of next --after, the other locks still refuse after an end', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const first = next(root);
  const key = parsed(first).action.progressKey;
  const stuck = next(root, ['--after', key]);
  assert.equal(parsed(stuck).action.end.why, 'no-progress');
  assert.match(stuck.stdout, /^devkit-run: feat\ndevkit-end: feat blocked\n/);
  const transcript = transcriptOf([typedLine('change x'), toolResultLine(stuck.stdout)]);
  assert.equal(hook('stop', stopInput(root, transcript), { TMPDIR: sandbox() }).code, 0, 'the stop is let through');
  // Only the stop lock reads the end: a run that ended is still a run for the edit and the hand-off locks.
  const lite = liteChange();
  const edit = hook('edit', editInput(lite, 'src/a.ts', transcript));
  assert.equal(edit.code, 2, edit.err);
  assert.match(edit.err, LOCK_TEXT);
  assert.equal(hook('agent', agentInput(lite, transcript, 'general-purpose')).code, 2);
});

test('change-loop lock stop: T4 the grill, waiting for the owner, lets the stop through', () => {
  const root = planChange({ have: [] });
  const r = hook('stop', stopInput(root, runTranscript()), { TMPDIR: sandbox() });
  assert.equal(r.code, 0, r.err);
});

test('change-loop lock stop: T5 a stage ready is refused once, naming the change, the stage and the command, and the key is recorded', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tmp = sandbox();
  const r = hook('stop', stopInput(root, runTranscript()), { TMPDIR: tmp, CLAUDE_PLUGIN_OPTION_LANGUAGE: 'en' });
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /the change feat has the stage proposal ready \(devkit-core:change-planner\)/);
  assert.ok(r.err.includes(`node ${HOOKS_DIR}/change-loop.mjs next --change feat --lang en`), r.err);
  const action = JSON.parse(next(root).stdout.split('\n').slice(1).join('\n'));
  assert.deepEqual(JSON.parse(readFileSync(join(tmp, 'devkit-stop', `${SESSION}.json`), 'utf8')), { key: action.progressKey });
  // The person's language comes from the plugin's user setting: pt-BR when it is unset or is anything else.
  const pt = hook('stop', stopInput(root, runTranscript()), { TMPDIR: sandbox() });
  assert.ok(pt.err.includes(`next --change feat --lang pt-BR`), pt.err);
});

test('change-loop lock stop: T5 a stage ready of a delivery step names the step', () => {
  const { t, env } = deliveredChange({ checks: [check('build', 'fail')] });
  const r = hook('stop', stopInput(t.main, runTranscript()), { ...env, TMPDIR: sandbox() });
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /the change feat has the stage implementation ready \(devkit-core:tdd-implementer\)/);
});

test('change-loop lock stop: T6 the same state a second time is let through, a changed state is refused again', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tmp = sandbox();
  const transcript = runTranscript();
  assert.equal(hook('stop', stopInput(root, transcript), { TMPDIR: tmp }).code, 2);
  assert.equal(hook('stop', stopInput(root, transcript), { TMPDIR: tmp }).code, 0, 'unchanged state');
  put(root, { 'notes.txt': 'something changed\n' });
  assert.equal(hook('stop', stopInput(root, transcript), { TMPDIR: tmp }).code, 2, 'changed state');
  writeFileSync(join(tmp, 'devkit-stop', `${SESSION}.json`), JSON.stringify({ key: 'proposal/proposal@000000000000' }));
  assert.equal(hook('stop', stopInput(root, transcript), { TMPDIR: tmp }).code, 2, 'another recorded key');
  assert.equal(hook('stop', stopInput(root, transcript, { session_id: 'session-0002' }), { TMPDIR: tmp }).code, 2, 'the record is per session');
});

test('change-loop lock stop: T7 an unreadable transcript or a checker error lets the stop through', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tmp = sandbox();
  assert.equal(hook('stop', stopInput(root, join(sandbox(), 'gone.jsonl')), { TMPDIR: tmp }).code, 0);
  assert.equal(hook('stop', stopInput(root, runTranscript('nope')), { TMPDIR: tmp }).code, 0, 'a change the checker does not know');
  assert.equal(hook('stop', stopInput(root, runTranscript()), { TMPDIR: tmp, PATH: '/nonexistent' }).code, 0, 'no openspec CLI');
  const r = spawnNodeSync(process.execPath, [GUARD, 'stop'], { input: 'not json', encoding: 'utf8', env: { ...process.env, ...SET, TMPDIR: tmp } });
  assert.equal(r.status, 0);
  assert.equal(existsSync(join(tmp, 'devkit-stop')), false, 'nothing was refused, nothing recorded');
});

test('change-loop lock subagent-stop: U1 no run lets the stop through', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const r = hook('subagent-stop', subInput(root, transcriptOf([assistantLine()]), 'change-planner'), { TMPDIR: sandbox() });
  assert.equal(r.code, 0, r.err);
});

test('change-loop lock subagent-stop: U2 a role with no stage file lets the stop through', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  for (const role of ['code-quality-reviewer', 'tdd-implementer', 'commit-and-pr', 'codebase-researcher', 'general-purpose']) {
    const r = hook('subagent-stop', subInput(root, runTranscript(), role), { TMPDIR: sandbox() });
    assert.equal(r.code, 0, `${role}: ${r.err}`);
  }
});

test('change-loop lock subagent-stop: U3 the next stage belongs to another role lets the stop through', () => {
  const root = planChange({ have: PLAN_UP_TO_TASKS });
  const r = hook('subagent-stop', subInput(root, runTranscript(), 'change-planner'), { TMPDIR: sandbox() });
  assert.equal(r.code, 0, r.err);
  const delivered = planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'] });
  assert.equal(hook('subagent-stop', subInput(delivered, runTranscript(), 'plan-readiness-reviewer'), { TMPDIR: sandbox() }).code, 0, 'the stage is delivered');
});

test('change-loop lock subagent-stop: U4 the stage file does not exist, refused naming the file', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tmp = sandbox();
  const r = hook('subagent-stop', subInput(root, runTranscript(), 'change-planner'), { TMPDIR: tmp });
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /proposal\.md of stage proposal does not exist: write it, with its stage header, before you stop/);
  assert.ok(existsSync(join(tmp, 'devkit-stop', `${SESSION}-agent-0001.json`)), 'the record of a subagent carries its id');
});

test('change-loop lock subagent-stop: U5 a pending or headerless stage file is refused naming the file', () => {
  const pending = planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'], results: { readiness: 'pending' } });
  const a = hook('subagent-stop', subInput(pending, runTranscript(), 'plan-readiness-reviewer'), { TMPDIR: sandbox() });
  assert.equal(a.code, 2, a.err);
  assert.match(a.err, /readiness\.md of stage readiness still says result=pending \(or has no valid header\): set its header before you stop/);
  const headerless = planChange({ have: ['requirements', 'proposal'] });
  put(headerless, { 'openspec/changes/feat/specs/s/spec.md': '# Spec without a header\n' });
  commitAll(headerless, 'a spec with no header');
  const b = hook('subagent-stop', subInput(headerless, runTranscript(), 'change-planner'), { TMPDIR: sandbox() });
  assert.equal(b.code, 2, b.err);
  assert.match(b.err, /still says result=pending/);
});

test('change-loop lock subagent-stop: U6 the same state a second time is let through', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tmp = sandbox();
  const transcript = runTranscript();
  assert.equal(hook('subagent-stop', subInput(root, transcript, 'change-planner'), { TMPDIR: tmp }).code, 2);
  assert.equal(hook('subagent-stop', subInput(root, transcript, 'change-planner'), { TMPDIR: tmp }).code, 0);
  assert.equal(hook('subagent-stop', subInput(root, transcript, 'change-planner', { agent_id: 'agent-0002' }), { TMPDIR: tmp }).code, 2, 'the record is per agent');
  // The coordinator's next loop call then ends the run blocked (K2).
  const key = JSON.parse(readFileSync(join(tmp, 'devkit-stop', `${SESSION}-agent-0001.json`), 'utf8')).key;
  assert.match(key, /^proposal\/no-file@[0-9a-f]{12}$/);
});

test('change-loop lock subagent-stop: U7 an error lets the stop through', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tmp = sandbox();
  assert.equal(hook('subagent-stop', subInput(root, join(sandbox(), 'gone.jsonl'), 'change-planner'), { TMPDIR: tmp }).code, 0);
  assert.equal(hook('subagent-stop', subInput(root, runTranscript('nope'), 'change-planner'), { TMPDIR: tmp }).code, 0);
  put(root, { 'openspec/schemas/devkit/flow.json': '{ not json' });
  assert.equal(hook('subagent-stop', subInput(root, runTranscript(), 'change-planner'), { TMPDIR: tmp }).code, 0, 'a malformed flow.json');
  assert.equal(existsSync(join(tmp, 'devkit-stop')), false);
});

// ---- the real topology: the change in its own worktree, the hook's cwd the main checkout (the layout `open` creates)

// The main checkout (its default schema `devkit`) with no folder for `feat`, and a worktree on branch `feat` holding the
// change's files, committed there. Returns { main, wt }.
function worktreeChange({ schema = 'devkit', have = ['requirements', 'decisions'] } = {}) {
  const main = gitRepo({ config: 'schema: devkit\n' });
  const wt = join(tmpFolder('devkit-change-loop-wtlayout-'), 'feat');
  git(main, 'worktree', 'add', '-q', '-b', 'feat', wt);
  const c0 = git(wt, 'rev-parse', 'HEAD');
  put(wt, { 'openspec/changes/feat/.openspec.yaml': `schema: ${schema}\n`, ...Object.fromEntries(have.map((stage) => [`openspec/changes/feat/${PLAN_FILES[stage]}`, `${head(stage, c0)}# ${stage}\n`])) });
  commitAll(wt, 'change files');
  assert.equal(existsSync(join(main, 'openspec', 'changes', 'feat')), false, 'the main checkout has no folder for the change');
  return { main, wt };
}

test('change-loop lock subagent-stop: a change in its own worktree, the session in the main checkout', () => {
  const { main, wt } = worktreeChange({ have: ['requirements', 'decisions'] });
  const r = hook('subagent-stop', subInput(main, runTranscript(), 'change-planner'), { TMPDIR: sandbox() });
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /proposal\.md of stage proposal does not exist: write it, with its stage header, before you stop/);
  // The same state read from the worktree itself agrees, and once the file is delivered the stop is let through.
  assert.equal(hook('subagent-stop', subInput(wt, runTranscript(), 'change-planner'), { TMPDIR: sandbox() }).code, 2);
  put(wt, { 'openspec/changes/feat/proposal.md': `${head('proposal', git(wt, 'rev-parse', 'HEAD'))}# proposal\n`, 'openspec/changes/feat/specs/s/spec.md': `${head('specs', git(wt, 'rev-parse', 'HEAD'))}# s\n` });
  commitAll(wt, 'proposal and specs');
  const delivered = hook('subagent-stop', subInput(main, runTranscript(), 'change-planner'), { TMPDIR: sandbox() });
  assert.equal(delivered.code, 2, 'the next stage (design) is still the planner\'s and its file is missing');
  assert.match(delivered.err, /design\.md of stage design does not exist/);
});

test('change-loop lock agent: a change in its own worktree, the session in the main checkout', () => {
  // The change is on the short script, the main checkout's project default is the full one: the roles come from the worktree's script.
  const { main } = worktreeChange({ schema: 'devkit-lite', have: ['requirements'] });
  const transcript = runTranscript();
  assert.equal(hook('agent', agentInput(main, transcript, 'devkit-core:change-planner')).code, 0, 'a role of the script is allowed');
  const general = hook('agent', agentInput(main, transcript, 'general-purpose'));
  assert.equal(general.code, 2, general.err);
  assert.match(general.err, /roles of the devkit-lite script/);
  const full = hook('agent', agentInput(main, transcript, 'devkit-core:plan-readiness-reviewer'));
  assert.equal(full.code, 2, 'a role of the full script only: read from the worktree\'s script, not the main checkout\'s');
  assert.match(full.err, /roles of the devkit-lite script/);
});

// ---- the edit lock
const LOCK_TEXT = /in a \/devkit change run this session writes no product code; the implementation is handed to tdd-implementer by the loop/;

test('change-loop lock edit: in a run the session\'s edit of product code is refused by Write and by a shell redirect, on both scripts', () => {
  const transcript = runTranscript();
  for (const [name, root] of [['devkit-lite', liteChange()], ['devkit with readiness approved', approvedChange()]]) {
    const w = hook('edit', editInput(root, 'src/a.ts', transcript));
    assert.equal(w.code, 2, `${name}: ${w.err}`);
    assert.match(w.err, LOCK_TEXT);
    const b = hook('bash', bashInput(root, 'echo x > src/a.ts', transcript));
    assert.equal(b.code, 2, `${name}: ${b.err}`);
    assert.match(b.err, LOCK_TEXT);
    const s = hook('bash', bashInput(root, "sed -i '' 's/a/b/' src/a.ts", transcript));
    assert.equal(s.code, 2, name);
  }
});

test('loop-place-and-evidence-followups AC-5 change-loop lock edit: in a run a patch whose diff writes product code is refused by the run rule', () => {
  const transcript = runTranscript();
  const root = liteChange();
  writeFileSync(join(root, 'x.diff'), '--- a/src/a.ts\n+++ b/src/a.ts\n@@ -1 +1 @@\n-x\n+y\n');
  assert.equal(hook('bash', bashInput(root, 'patch -p1 < x.diff')).code, 0, 'no run: the lite change lets the session patch product code, so the run is what refuses');
  const r = hook('bash', bashInput(root, 'patch -p1 < x.diff', transcript));
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /patch writes src\/a\.ts: /);
  assert.match(r.err, LOCK_TEXT);
});

test('loop-place-and-evidence-followups AC-6 change-loop lock edit: in a run a patch the guard cannot read is refused by the run rule', () => {
  const transcript = runTranscript();
  const root = liteChange();
  assert.equal(hook('bash', bashInput(root, 'git diff main | patch -p1')).code, 0, 'no run: the lite change lets the session patch product code, so the run is what refuses');
  const r = hook('bash', bashInput(root, 'git diff main | patch -p1', transcript));
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /patch: the guard cannot read the files this patch writes \(its diff comes from a pipe\)/);
  assert.match(r.err, LOCK_TEXT);
});

test('change-loop lock edit: planning files and approval.md follow the existing rules in a run', () => {
  const transcript = runTranscript();
  for (const root of [liteChange(), approvedChange()]) {
    assert.equal(hook('edit', editInput(root, 'openspec/changes/feat/tasks.md', transcript)).code, 0);
    assert.equal(hook('edit', editInput(root, 'openspec/changes/feat/approval.md', transcript)).code, 0, 'the main session writes approval.md');
    assert.equal(hook('edit', editInput(root, '.claude/settings.json', transcript)).code, 0);
    assert.equal(hook('bash', bashInput(root, 'echo x > openspec/changes/feat/tasks.md', transcript)).code, 0);
    const readiness = hook('edit', editInput(root, 'openspec/changes/feat/readiness.md', transcript));
    assert.equal(readiness.code, 2, 'readiness.md stays the reviewer\'s');
    assert.doesNotMatch(readiness.err, LOCK_TEXT);
  }
  assert.equal(hook('edit', editInput(liteChange(), 'openspec/changes/feat/approval.md', transcript, 'tdd-implementer')).code, 2, 'a subagent still may not write approval.md');
});

test('change-loop lock edit: with no run the edit follows the existing rules as today', () => {
  const lite = liteChange();
  for (const transcript of [undefined, transcriptOf([assistantLine()]), transcriptOf([typedLine('change x'), assistantLine()]), transcriptOf([typedLine('change x'), runLine('feat'), typedLine('', '/clear')]), join(sandbox(), 'gone.jsonl')]) {
    assert.equal(hook('edit', editInput(lite, 'src/a.ts', transcript)).code, 0);
    assert.equal(hook('bash', bashInput(lite, 'echo x > src/a.ts', transcript)).code, 0);
  }
  const closed = hook('edit', editInput(approvedChange(), 'src/a.ts', undefined));
  assert.equal(closed.code, 2);
  assert.doesNotMatch(closed.err, LOCK_TEXT, 'the existing reason, not the lock\'s');
});

test('change-loop lock edit: the implementer on the approved devkit change passes in a run, and every subagent follows the existing rules', () => {
  const transcript = runTranscript();
  const root = approvedChange();
  assert.equal(hook('edit', editInput(root, 'src/a.ts', transcript, 'tdd-implementer')).code, 0);
  assert.equal(hook('bash', bashInput(root, 'echo x > src/a.ts', transcript, 'tdd-implementer')).code, 0);
  assert.equal(hook('edit', editInput(liteChange(), 'src/a.ts', transcript, 'tdd-implementer')).code, 0);
  const other = hook('edit', editInput(root, 'src/a.ts', transcript, 'change-planner'));
  assert.equal(other.code, 2);
  assert.doesNotMatch(other.err, LOCK_TEXT, 'the existing rule decides for a subagent');
});

// ---- the hand-off lock

test('change-loop lock agent: H1 a subagent\'s own hand-off is allowed', () => {
  const r = hook('agent', agentInput(liteChange(), runTranscript(), 'general-purpose', { agent_type: 'devkit-core:plan-readiness-reviewer', agent_id: 'agent-0001' }));
  assert.equal(r.code, 0, r.err);
});

test('change-loop lock agent: H2 no run allows any agent', () => {
  const root = liteChange();
  for (const transcript of [undefined, transcriptOf([assistantLine()]), transcriptOf([typedLine('change x'), assistantLine()])]) {
    assert.equal(hook('agent', agentInput(root, transcript, 'general-purpose')).code, 0);
  }
});

test('change-loop lock agent: H3 a role or a helper of the script is allowed, the owner, the coordinator and the review bench are not agents', () => {
  const transcript = runTranscript();
  const full = approvedChange();
  for (const root of [liteChange(), full]) {
    const types = ['devkit-core:change-planner', 'devkit-core:tdd-implementer', 'devkit-core:pr-verifier', 'devkit-core:commit-and-pr',
      'devkit-core:code-quality-reviewer', 'devkit-openspec:openspec-validator', 'devkit-core:codebase-researcher', 'change-planner', 'openspec-validator'];
    if (root === full) types.push('devkit-core:plan-readiness-reviewer', 'devkit-core:plan-reality-auditor');
    for (const type of types) {
      const r = hook('agent', agentInput(root, transcript, type));
      assert.equal(r.code, 0, `${type}: ${r.err}`);
    }
    for (const type of ['devkit-core:change-coordinator', 'owner', 'devkit-core:review-bench']) assert.equal(hook('agent', agentInput(root, transcript, type)).code, 2, type);
    assert.equal(hook('agent', agentInput(root, transcript, 'devkit-core:plan-readiness-reviewer')).code, root === full ? 0 : 2, 'a role of the full script only');
  }
});

test('change-loop lock agent: change-coordinator is refused with either pack prefix', () => {
  // Invariant: the coordinator is the session itself in a Claude run, so its CompozyOS agent opens nothing to a Claude run.
  // Layer: the hand-off lock (`handOffFor`, `NOT_AGENTS`); suite: the guard suite.
  const transcript = runTranscript();
  for (const root of [liteChange(), approvedChange()]) {
    for (const type of ['devkit-openspec:change-coordinator', 'devkit-core:change-coordinator', 'change-coordinator']) {
      const r = hook('agent', agentInput(root, transcript, type));
      assert.equal(r.code, 2, `${type}: ${r.err}`);
    }
  }
});

test('change-loop lock agent: H4 any other agent is refused naming the script and the roles', () => {
  const transcript = runTranscript();
  for (const [script, root] of [['devkit-lite', liteChange()], ['devkit', approvedChange()]]) {
    for (const type of ['general-purpose', 'Explore', 'other-plugin:fixer', 'other-plugin:change-planner', 'other:tdd-implementer', 'devkit-openspec:change-planner', 'devkit-core:openspec-validator', 'devkit-core:devkit-core:change-planner']) {
      const r = hook('agent', agentInput(root, transcript, type));
      assert.equal(r.code, 2, `${type}: ${r.err}`);
      assert.match(r.err, new RegExp(`in a /devkit change run this session hands work only to the roles of the ${script} script: .*change-planner.*tdd-implementer.*; ${type.replace('/', '\\/')} is not one of them`));
      assert.doesNotMatch(r.err, /\b(owner|review-bench)\b/, 'the list holds agents only');
    }
  }
});

test('change-loop lock agent: H5 an error lets the hand-off through', () => {
  const root = liteChange();
  put(root, { 'openspec/schemas/devkit-lite/flow.json': '{ not json' });
  assert.equal(hook('agent', agentInput(root, runTranscript(), 'general-purpose')).code, 0, 'a malformed flow.json');
  assert.equal(hook('agent', agentInput(liteChange(), join(sandbox(), 'gone.jsonl'), 'general-purpose')).code, 0, 'an unreadable transcript');
});

test('change-loop lock agent: H4a no agent type, or an empty one, is refused naming the script and the roles', () => {
  const transcript = runTranscript();
  for (const [script, root] of [['devkit-lite', liteChange()], ['devkit', approvedChange()]]) {
    for (const input of [
      { cwd: root, tool_name: 'Agent', tool_input: { prompt: 'do it' }, transcript_path: transcript },
      { cwd: root, tool_name: 'Agent', tool_input: {}, transcript_path: transcript },
      { cwd: root, tool_name: 'Agent', transcript_path: transcript },
      agentInput(root, transcript, ''),
      agentInput(root, transcript, undefined),
      agentInput(root, transcript, null),
    ]) {
      const r = hook('agent', input);
      assert.equal(r.code, 2, `${JSON.stringify(input.tool_input)}: ${r.err}`);
      assert.match(r.err, new RegExp(`in a /devkit change run this session hands work only to the roles of the ${script} script: .*change-planner.*tdd-implementer.*; name one of them as subagent_type`));
    }
  }
  assert.equal(hook('agent', { cwd: liteChange(), tool_name: 'Agent', tool_input: {}, transcript_path: transcriptOf([assistantLine()]) }).code, 0, 'outside a run an absent type is allowed (H2)');
  assert.equal(hook('agent', { cwd: liteChange(), tool_name: 'Agent', tool_input: {}, transcript_path: transcript, agent_type: 'devkit-core:plan-readiness-reviewer', agent_id: 'agent-0001' }).code, 0, 'a subagent may call any agent (H1)');
});

test('change-loop lock agent: the accepted packs are the ones docs/roles.md names', () => {
  // docs/roles.md: "## <role>" then "- Played today by: The agent `<pack>:<role>`" for a role or helper that ships an agent.
  const named = {};
  let role = null;
  for (const line of readRepo('docs', 'roles.md').split('\n')) {
    const h = /^## ([\w-]+)$/.exec(line);
    if (h) role = h[1];
    const m = /^- Played today by: The agent `([\w-]+):([\w-]+)`/.exec(line);
    if (m && role) {
      assert.equal(m[2], role, `${role}: the agent is named like its role`);
      named[role] = m[1];
    }
  }
  assert.ok(Object.keys(named).length >= 14 && named['openspec-validator'] === 'devkit-openspec', 'the scan found the roles');
  const inFlow = new Set(Object.values(FLOWS).flatMap((f) => f.stages.flatMap((st) => [st.role, ...(st.helpers ?? [])])));
  for (const r of inFlow) {
    if (named[r]) assert.equal(PACKS[r], named[r], `${r} is played by ${named[r]}:${r} and PACKS holds ${PACKS[r]}`);
    else assert.equal(PACKS[r], undefined, `${r} ships no agent, PACKS holds ${PACKS[r]}`);
  }
  for (const [r, pack] of Object.entries(PACKS)) assert.equal(named[r], pack, `PACKS holds ${pack}:${r}, docs/roles.md names ${named[r] ?? 'nothing'}`);
  for (const r of Object.keys(PACKS)) assert.ok(inFlow.has(r), `${r} is a role or helper of a script`);
});

// ---- the log, hooks.json, bypass and opt-in

test('change-loop lock log: one JSON line per decision with DEVKIT_HOOK_LOG, none without', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const tmp = sandbox();
  const log = join(sandbox(), 'hooks.jsonl');
  const transcript = runTranscript();
  hook('stop', stopInput(root, transcript), { TMPDIR: tmp, DEVKIT_HOOK_LOG: log });
  hook('stop', stopInput(root, transcript), { TMPDIR: tmp, DEVKIT_HOOK_LOG: log });
  hook('subagent-stop', subInput(root, transcript, 'change-planner'), { TMPDIR: tmp, DEVKIT_HOOK_LOG: log });
  hook('agent', agentInput(root, transcript, 'general-purpose'), { TMPDIR: tmp, DEVKIT_HOOK_LOG: log });
  const lines = readFileSync(log, 'utf8').split('\n').filter(Boolean);
  assert.equal(lines.length, 4);
  const records = lines.map((l) => JSON.parse(l));
  for (const [i, l] of lines.entries()) {
    assert.deepEqual(Object.keys(records[i]), ['at', 'mode', 'session', 'agentType', 'change', 'decision', 'why']);
    assert.ok(!/\s/.test(l.replace(/"[^"]*"/g, '')), 'no spaces between tokens');
  }
  assert.match(lines[0], /"mode":"stop",.*"decision":"refuse"/);
  assert.deepEqual(records.map((r) => [r.mode, r.decision]), [['stop', 'refuse'], ['stop', 'allow'], ['subagent-stop', 'refuse'], ['agent', 'refuse']]);
  assert.deepEqual([records[0].session, records[0].change, records[0].agentType], [SESSION, 'feat', null]);
  assert.equal(records[2].agentType, 'devkit-core:change-planner');
  assert.ok(records.every((r) => typeof r.why === 'string' && r.why.length > 0 && !Number.isNaN(Date.parse(r.at))));
  const quiet = sandbox();
  hook('stop', stopInput(root, transcript), { TMPDIR: quiet });
  assert.deepEqual(readdirSync(quiet), ['devkit-stop'], 'no file but the refusal record');
  assert.equal(readFileSync(log, 'utf8').split('\n').filter(Boolean).length, 4, 'the log is not touched without the variable');
});

test('change-loop lock: the module header names the lock decisions and their refusal record, and the command line banner sits on its code', () => {
  const lines = read('change-loop.mjs').split('\n');
  const header = lines.slice(0, 30).join('\n');
  for (const name of ['stopDecision', 'subagentStopDecision', 'agentDecision', 'devkit-stop', 'devkit-end:']) assert.ok(header.includes(name), `the header names ${name}`);
  const banners = lines.map((l, i) => [l, i]).filter(([l]) => l.startsWith('// ------'));
  for (const [i, [banner, at]] of banners.entries()) {
    const following = lines.slice(at + 1, banners[i + 1]?.[1] ?? lines.length).filter((l) => l.trim() !== '');
    assert.ok(following.length > 0, `the banner ${banner.slice(-30)} is followed by code, not by another banner`);
  }
  assert.ok(banners.some(([l]) => l.includes('the command line')), 'the command line banner exists');
});

// Class E (helper-conductor D-15, D-12): the PreToolUse `Skill` entry is gone with the entry skill.
test('change-loop lock hooks.json: Stop, SubagentStop without a matcher and PreToolUse Agent and AskUserQuestion call guard.mjs', () => {
  const hooks = JSON.parse(read('hooks.json'));
  const cmd = (mode) => `node "\${CLAUDE_PLUGIN_ROOT}/hooks/guard.mjs" ${mode}`;
  assert.deepEqual(hooks.hooks.Stop, [{ hooks: [{ type: 'command', command: cmd('stop'), timeout: 60 }] }]);
  assert.deepEqual(hooks.hooks.SubagentStop, [{ hooks: [{ type: 'command', command: cmd('subagent-stop'), timeout: 60 }] }]);
  assert.equal(hooks.hooks.SubagentStop[0].matcher, undefined);
  assert.deepEqual(hooks.hooks.PreToolUse.map((e) => e.matcher), ['Edit|Write|MultiEdit|NotebookEdit', 'Bash', 'Agent', 'AskUserQuestion']);
  assert.deepEqual(hooks.hooks.PreToolUse[3].hooks, [{ type: 'command', command: cmd('ask'), timeout: 10 }]);
  assert.deepEqual(hooks.hooks.PreToolUse[2].hooks, [{ type: 'command', command: cmd('agent'), timeout: 10 }]);
  assert.deepEqual(hooks.hooks.SessionStart[0].hooks.map((h) => h.command), [cmd('session')]);
  assert.match(hooks.description, /stop/i);
  assert.match(read('guard.mjs').split('\n').slice(0, 13).join('\n'), /guard\.mjs stop[\s\S]*guard\.mjs subagent-stop[\s\S]*guard\.mjs agent[\s\S]*guard\.mjs ask/, 'the header comment lists the modes');
});

test('change-loop lock: bypass and a project not opted in refuse nothing', () => {
  const transcript = runTranscript();
  const root = planChange({ have: ['requirements', 'decisions'] });
  const lite = liteChange();
  const tmp = sandbox();
  const log = join(sandbox(), 'hooks.jsonl');
  const calls = (r, l) => [
    hook('stop', stopInput(r, transcript), { TMPDIR: tmp, DEVKIT_HOOK_LOG: log, ...l }),
    hook('subagent-stop', subInput(r, transcript, 'change-planner'), { TMPDIR: tmp, DEVKIT_HOOK_LOG: log, ...l }),
    hook('edit', editInput(r, 'src/a.ts', transcript), l),
    hook('bash', bashInput(r, 'echo x > src/a.ts', transcript), l),
    hook('agent', agentInput(r, transcript, 'general-purpose'), { TMPDIR: tmp, DEVKIT_HOOK_LOG: log, ...l }),
  ];
  for (const r of [root, lite]) for (const out of calls(r, { DEVKIT_BYPASS: '1' })) assert.equal(out.code, 0, out.err);
  const plain = gitRepo({ config: 'schema: spec-driven\n', changes: { feat: { 'proposal.md': '# p\n' } } });
  for (const out of calls(plain, {})) assert.equal(out.code, 0, out.err);
  assert.equal(existsSync(log), false, 'nothing logged for either');
  assert.equal(existsSync(join(tmp, 'devkit-stop')), false);
});

// ---------------------------------------------------------------- release-at-merge: the loop (D-9, D-10, D-11)
// In a project that names `devkit.release_tag` a change states its release in openspec/changes/<id>/release.md: the planner does not
// stop without it, the approval covers it, the delivery assigns it in a session step, and the records it lists are found once numbered.

const plannerStop = (root, tmp) => hook('subagent-stop', subInput(root, runTranscript(), 'change-planner'), { TMPDIR: tmp });
const stopKey = (tmp) => JSON.parse(readFileSync(join(tmp, 'devkit-stop', `${SESSION}-agent-0001.json`), 'utf8')).key;
const printOf = (root) => fingerprint(root, git(root, 'rev-parse', 'HEAD'));

test('release-note AC-4 loop: assign-release is a session step of the delivery with the number, the base, the branch and the command', () => {
  const command = ['node', '/hooks/release-merge.mjs', '--assign', '--base', 'main', '--json'];
  const a = build(rowOf('assign-release', { number: 12, base: 'main', branch: 'feat', command }));
  assert.deepEqual([a.kind, a.step, a.stage, a.agent, exitCodeOf(a)], ['session', 'assign-release', 'delivery', undefined, 0]);
  assert.deepEqual([a.detail.number, a.detail.base, a.detail.branch, a.detail.command], [12, 'main', 'feat', command]);
  assert.equal(a.progressKey, 'delivery/assign-release@abc123');
  assert.equal(actorOf('assign-release').actor, 'main', 'the conductor runs it in the main session too');
});

test('release-note AC-1 planner stop: no release.md is refused once naming the file, the same state goes through, a changed plan is refused again, a written note goes through', () => {
  const root = notedPlan();
  const tmp = sandbox();
  const first = plannerStop(root, tmp);
  assert.equal(first.code, 2, first.err);
  assert.match(first.err, /openspec\/changes\/feat\/release\.md does not exist: write the release note \(packs:, the changelog title and body\) before you stop/);
  assert.equal(stopKey(tmp), `release-note/missing@${printOf(root)}`);
  assert.equal(plannerStop(root, tmp).code, 0, 'the same state the second time goes through');
  put(root, { 'openspec/changes/feat/design.md': `${head('design', git(root, 'rev-parse', 'HEAD'))}# design, revised\n` });
  assert.equal(plannerStop(root, tmp).code, 2, 'the planner changed a file: refused once again');
  put(root, { 'openspec/changes/feat/release.md': NOTE_OK });
  const written = plannerStop(root, tmp);
  assert.equal(written.code, 0, written.err);
});

test('release-note AC-1 planner stop: a malformed release.md is refused once with the reader\'s message', () => {
  const root = notedPlan({ note: '# Release note\n\npacks:\n- devkit-openspec: big\n' });
  const tmp = sandbox();
  const r = plannerStop(root, tmp);
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /openspec\/changes\/feat\/release\.md cannot be read: release\.md: /);
  assert.match(r.err, /big/);
  assert.equal(stopKey(tmp), `release-note/malformed@${printOf(root)}`);
  assert.equal(plannerStop(root, tmp).code, 0, 'the same state the second time goes through');
});

test('release-note AC-1 planner stop: another role, a plan with no tasks.md yet and a project with no release_tag are not asked for the note', () => {
  const other = hook('subagent-stop', subInput(notedPlan(), runTranscript(), 'adr-author'), { TMPDIR: sandbox() });
  assert.equal(other.code, 0, other.err);
  const tmp = sandbox();
  const early = plannerStop(notedPlan({ have: ['requirements', 'proposal', 'specs', 'design'] }), tmp);
  assert.equal(early.code, 2, early.err);
  assert.match(early.err, /tasks\.md of stage tasks does not exist/);
  assert.doesNotMatch(early.err, /release\.md/);
  assert.match(stopKey(tmp), /^tasks\/no-file@/);
  const plain = plannerStop(notedPlan({ setting: false }), sandbox());
  assert.equal(plain.code, 0, plain.err);
});

test('release-note AC-5 decisions: a listed record the release step numbered is read from its numbered file; two numbered files are unreadable, naming both', () => {
  const root = gitRepo({ config: `schema: devkit\n${NOTED_KEY}`, changes: { feat: { 'decisions.md': '# Decisions\n\n- ADR: `docs/adr/feat.md`\n' } } });
  const dir = join(root, 'openspec', 'changes', 'feat');
  put(root, { 'docs/adr/0002-feat.md': '# ADR 0002: the rule\n\n- Status: proposed\n- Change: `feat`\n' });
  assert.deepEqual(changeLoopModule.decisionRecords(root, dir), { listed: ['docs/adr/feat.md'], proposed: ['docs/adr/feat.md'], unreadable: [] });
  put(root, { 'docs/adr/0002-feat.md': '# ADR 0002: the rule\n\n- Status: accepted\n' });
  assert.deepEqual(changeLoopModule.decisionRecords(root, dir), { listed: ['docs/adr/feat.md'], proposed: [], unreadable: [] });
  put(root, { 'docs/adr/0003-feat.md': '# ADR 0003: the rule\n\n- Status: proposed\n' });
  const two = changeLoopModule.decisionRecords(root, dir);
  assert.deepEqual([two.listed, two.proposed, two.unreadable.map((u) => u.path)], [['docs/adr/feat.md'], [], ['docs/adr/feat.md']]);
  assert.match(two.unreadable[0].why, /docs\/adr\/0002-feat\.md/);
  assert.match(two.unreadable[0].why, /docs\/adr\/0003-feat\.md/);
  rmSync(join(root, 'docs', 'adr'), { recursive: true });
  assert.deepEqual(changeLoopModule.decisionRecords(root, dir).unreadable, [{ path: 'docs/adr/feat.md', why: 'the file does not exist' }], 'neither form: as before');
});

// Invariant (AC-7, D-6): no delivery reader blocks on a record's status. Layer: deliver-check's nextStep, driven to its last step.
// Suite: change-loop-guard-modes.
test('delivered-change-release-asked-again AC-7 delivery: a record left proposed holds no step: after the implementation next hands the delivery\'s own step', () => {
  const t = shipRepo();
  put(t.root, {
    'openspec/changes/feat/decisions.md': '# Decisions\n\n- ADR: `docs/adr/a.md`\n',
    'docs/adr/a.md': '# ADR 9: x\n\n- Status: proposed\n',
  });
  commitAll(t.root, 'a proposed record');
  const taken = driveToReady(t);
  assert.deepEqual([taken.includes('review'), taken.includes('verify'), taken.at(-1)], [true, true, 'ready'], taken.join(', '));
  assert.deepEqual(changeLoopModule.decisionRecords(t.root, join(t.root, 'openspec', 'changes', 'feat')).proposed, ['docs/adr/a.md']);
});

test('release-note AC-12 approval: the waiting-approval details carry release beside readiness, and only with a note', () => {
  const NOTE = 'sha256:0123456789ab';
  const approval = { status: null, recorded: null, readiness: 'sha256:abcdef012345', release: NOTE, recordedRelease: null, ok: false };
  const pending = run({ rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') }, facts: { approval } });
  assert.deepEqual([pending.end.why, pending.detail.readiness, pending.detail.release], ['waiting-approval', 'sha256:abcdef012345', NOTE]);
  const stale = run({ rep: { end: endOf('waiting-for-owner', 'approval', 'approval-stale') }, facts: { approval } });
  assert.deepEqual([stale.end.why, stale.detail.release], ['waiting-approval-again', NOTE]);
  const again = build(rowOf('stop-plan-approval', { readiness: 'sha256:abcdef012345', release: NOTE }), { approval: { ...approval, status: 'APPROVED', recorded: 'sha256:abcdef012345', recordedRelease: 'sha256:111111111111' } });
  assert.deepEqual([again.end.why, again.detail.readiness, again.detail.release], ['waiting-approval-again', 'sha256:abcdef012345', NOTE]);
  const plain = run({ rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') } });
  assert.deepEqual(Object.keys(plain.detail), ['readiness'], 'a change with no note keeps its detail');
  // On a real plan: the hash of the note the owner is asked to approve.
  const root = notedPlan({ have: [...PLAN_UP_TO_TASKS, 'readiness'], note: NOTE_OK });
  const r = next(root);
  assert.equal(r.code, 1, r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.end.why, action.detail.release], ['waiting-approval', noteHash(root)]);
});

// lite-plan-approval T8 (D-7). Invariant (AC-1, AC-3, AC-4): on a `devkit-lite` change that follows flow version 3 the loop ends at the plan approval with the
// `short-plan-written` reply and the plan digest in its detail (no readiness), hands the implementer once approval.md records the digest, and asks again, with
// the `waiting-approval-again` reply, after a plan edit and after a release.md edit, each before the first tick and after it. Layer: `next` of the loop
// (`nextAction`, `decide`) over a real change. Suite: change-loop-guard-modes.
function liteThreePlan({ noted = false, tasks = '# Tasks\n\n- [ ] 1.1 a\n- [ ] 1.2 b\n' } = {}) {
  const root = gitRepo({ config: `${PR_CONFIG}${noted ? NOTED_KEY : ''}`, files: { 'package.json': '{ "name": "x", "version": "1.0.0" }\n' } });
  const c0 = git(root, 'rev-parse', 'HEAD');
  git(root, 'switch', '-q', '-c', 'feat');
  const files = { '.openspec.yaml': 'schema: devkit-lite\nx-devkit-flow: 3\n' };
  for (const stage of ['requirements', 'proposal', 'specs', 'tasks']) files[PLAN_FILES[stage]] = `${head(stage, c0)}${stage === 'tasks' ? tasks : `# ${stage}\n`}`;
  put(root, Object.fromEntries(Object.entries(files).map(([f, b]) => [`openspec/changes/feat/${f}`, b])));
  if (noted) put(root, { 'openspec/changes/feat/release.md': NOTE_OK });
  commitAll(root, 'change files');
  const dir = join(root, 'openspec', 'changes', 'feat');
  const approve = () => {
    const note = noted ? `- Release note: ${noteHash(root)}\n` : '';
    put(root, { 'openspec/changes/feat/approval.md': `${head('approval', c0)}# Plan approval: feat\n\n- Status: APPROVED\n- Plan: ${planDigest(dir)}\n${note}- Date: 2026-12-06\n- Owner's words: "ok"\n` });
    commitAll(root, 'the owner approves the plan');
  };
  return { root, dir, c0, approve };
}
const tick = (c) => { put(c.root, { 'openspec/changes/feat/tasks.md': readFileSync(join(c.dir, 'tasks.md'), 'utf8').replace('- [ ] 1.1', '- [x] 1.1') }); commitAll(c.root, 'a tick'); };

test('lite-plan-approval T8 next: a flow 3 lite change ends at the plan approval with the short reply, the plan digest and no readiness, and hands the implementer once it is recorded', () => {
  const c = liteThreePlan();
  const r = next(c.root);
  assert.equal(r.code, 1, r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.end.state, action.end.why, action.stage], ['end', 'waiting-for-owner', 'waiting-approval', 'approval']);
  assert.equal(action.reply, says('short-plan-written'));
  assert.equal(action.detail.plan, planDigest(c.dir));
  assert.equal(action.detail.readiness, null);
  c.approve();
  const after = parsed(next(c.root)).action;
  assert.equal(after.kind, 'agent');
  assert.match(after.agent, /tdd-implementer$/);
});

test('lite-plan-approval T8 next: a plan edit asks again, before the first tick and after it', () => {
  for (const ticked of [false, true]) {
    const c = liteThreePlan();
    if (ticked) tick(c);
    c.approve();
    assert.match(parsed(next(c.root)).action.agent ?? '', /tdd-implementer$/, `approved, ticked ${ticked}`);
    put(c.root, { 'openspec/changes/feat/proposal.md': `${head('proposal', c.c0)}# edited after the approval\n` });
    commitAll(c.root, 'a plan revision');
    const action = parsed(next(c.root)).action;
    assert.deepEqual([action.kind, action.end?.why], ['end', 'waiting-approval-again'], `ticked ${ticked}`);
    assert.equal(action.reply, says('waiting-approval-again'));
    assert.equal(action.detail.readiness, null);
    assert.notEqual(action.detail.plan, undefined);
  }
});

test('lite-plan-approval T8 next: a release.md edit asks again, before the first tick and after it', () => {
  for (const ticked of [false, true]) {
    const c = liteThreePlan({ noted: true });
    if (ticked) tick(c);
    c.approve();
    assert.match(parsed(next(c.root)).action.agent ?? '', /tdd-implementer$/, `approved, ticked ${ticked}`);
    put(c.root, { 'openspec/changes/feat/release.md': `${NOTE_OK}\n## a revised note\n` });
    commitAll(c.root, 'a revised note');
    const action = parsed(next(c.root)).action;
    assert.deepEqual([action.kind, action.end?.why], ['end', 'waiting-approval-again'], `ticked ${ticked}`);
    assert.equal(action.detail.release, noteHash(c.root));
  }
});

test('lite-plan-approval T8 next: a tick and evidence.md leave the approval', () => {
  const c = liteThreePlan();
  c.approve();
  tick(c);
  put(c.root, { 'openspec/changes/feat/evidence.md': `${head('evidence', c.c0)}# evidence\n` });
  commitAll(c.root, 'evidence');
  assert.notEqual(parsed(next(c.root)).action.end?.why, 'waiting-approval-again');
  assert.notEqual(parsed(next(c.root)).action.end?.why, 'waiting-approval');
});

test('lite-plan-approval T8 decide: another script\'s flow with an approval and no readiness keeps the waiting-approval reply', () => {
  const flow = { ...FLOWS['devkit-lite'], script: 'devkit', stages: FLOWS['devkit-lite'].stages };
  const a = run({ flow, rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') } });
  assert.equal(a.reply, says('waiting-approval'));
  const lite = run({ flow: FLOWS['devkit-lite'], rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') } });
  assert.equal(lite.reply, says('short-plan-written'));
  assert.equal(lite.end.why, 'waiting-approval');
});

test('release-note AC-12 approval: approvalText writes the release note line only when given, and record-approval records the note\'s hash', () => {
  const fields = { id: 'feat', attempt: 1, commit: 'abc', readiness: 'sha256:abcdef012345', date: '2026-11-24', words: 'go' };
  assert.equal(changeLoopModule.approvalText(fields), '<!-- devkit-stage approval result=passed attempt=1 commit=abc -->\n# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: sha256:abcdef012345\n- Date: 2026-11-24\n- Owner\'s words: "`go`"\n');
  assert.equal(changeLoopModule.approvalText({ ...fields, release: 'sha256:0123456789ab' }), '<!-- devkit-stage approval result=passed attempt=1 commit=abc -->\n# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: sha256:abcdef012345\n- Release note: sha256:0123456789ab\n- Date: 2026-11-24\n- Owner\'s words: "`go`"\n');
  const root = notedPlan({ have: [...PLAN_UP_TO_TASKS, 'readiness'], note: NOTE_OK });
  const r = main(['record-approval', '--change', 'feat', '--words', 'go ahead', '--lang', 'en'], { cwd: root, env: cleanEnv });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const text = readFileSync(join(root, 'openspec', 'changes', 'feat', 'approval.md'), 'utf8');
  // The plan digest of coordinator-loop-fixes D-7 sits between the readiness and the note (the order of approvalText).
  assert.match(text, new RegExp(`\\n- Readiness: sha256:[0-9a-f]{12}\\n- Plan: sha256:[0-9a-f]{12}\\n- Release note: ${noteHash(root)}\\n- Date: `));
  const plain = notedPlan({ have: [...PLAN_UP_TO_TASKS, 'readiness'], setting: false });
  assert.equal(main(['record-approval', '--change', 'feat', '--words', 'go', '--lang', 'en'], { cwd: plain, env: cleanEnv }).code, 0);
  assert.doesNotMatch(readFileSync(join(plain, 'openspec', 'changes', 'feat', 'approval.md'), 'utf8'), /Release note/);
});
