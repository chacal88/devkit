// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-triage.test.mjs
// slow-files-split-2: part 3 of 3 of change-loop-compozy.test.mjs, split at its section headings: roadmap-sessions-upfront phases 2, 3 and 4, compozy-driver-gaps phase 1. The other parts are change-loop-compozy.test.mjs and change-loop-compozy-record.test.mjs; what they share is in test-fixtures.mjs, change-loop-fixtures.mjs and change-loop-compozy-fixtures.mjs.
// The header of the file before the split: change-coordinator, part 2 of 3 (suite-speed D-11; the others are change-loop.test.mjs and change-loop-remote.test.mjs): the command and the wiring, the skill and the documents, the field-fixes, stage-roles, the compozy driver's view and record steps, and the triage as flow version 2. What the three parts share is in change-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import {
  gitRepo, put, commitAll, git, sandbox,
  cleanEnvLoop as cleanEnv, FLOWS, nextOf, endOf, reportOf, rowOf, run, head, planChange, actionOf,
} from './test-fixtures.mjs';
import * as guardModule from './guard.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { render, exitCodeOf, ROW_STEPS, main, waitLoop, PACKS } from './change-loop.mjs';
import {
  TDD, PLANNER, build, next, parsed,
  WAIT, runTranscript, hook, liteChange,
  approvedChange, agentInput, REPO_ROOT, readRepo, IDENT,
} from './change-loop-fixtures.mjs';
import {
  assetOf, neverOf, planNext, emptyRec, rec, cview, endAction, recFile, viewOf, readRec, approvalPlan, confirmRun, step,
} from './change-loop-compozy-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ================================================================ roadmap-sessions-upfront, phase 2: the wait loop of a change session (design D-6)

test('upfront AC-9 waitLoop: a given predicate keeps waiting while it holds and failWhy names the end', async () => {
  const held = (why, reply) => ({ version: 1, change: 'feat', script: 'devkit', root: '/w', branch: 'feat', filesLanguage: 'en', kind: 'held', held: { why }, stage: 'implementation', reply, progressKey: `held/${why}` });
  const done = { version: 1, change: 'feat', kind: 'agent', stage: 'implementation', progressKey: 'implementation/implement@abc' };
  const waiting = (a) => a.kind === 'held';
  // A held decision that only changes its words (the load moves every poll) keeps the wait; a new reason or a new action ends it.
  const sleeps = [];
  let polls = 0;
  const script = [held('load', 'load 91%'), held('load', 'load 88%'), held('load', 'load 85%'), done];
  const kept = await waitLoop({ poll: async () => script[polls++], sleep: async (s) => { sleeps.push(s); }, interval: 60, id: 'feat', lang: 'en', waiting });
  assert.deepEqual(kept, done);
  assert.equal(polls, 4);
  assert.deepEqual(sleeps, [60, 60, 60]);
  const changed = [held('place', 'a'), held('place', 'b'), held('load', 'c')];
  let n = 0;
  const reason = await waitLoop({ poll: async () => changed[n++], sleep: async () => {}, interval: 60, id: 'feat', lang: 'en', waiting });
  assert.equal(reason.held.why, 'load', 'a new reason to wait ends the wait');
  // A first decision that is not a wait comes back at once.
  assert.deepEqual(await waitLoop({ poll: async () => done, sleep: async () => { throw new Error('slept'); }, interval: 60, id: 'feat', lang: 'en', waiting }), done);
  // Three failed polls in a row end it blocked with the reason the caller names; the default stays the GitHub one.
  const failing = async () => { throw new Error('boom'); };
  const calls = [];
  const first = async () => { calls.push('first'); return held('place', 'a'); };
  let k = 0;
  const poll = async () => (k++ === 0 ? first() : failing());
  const blocked = await waitLoop({ poll, sleep: async () => {}, interval: 60, id: 'feat', lang: 'en', waiting, failWhy: 'unreadable' });
  assert.deepEqual([blocked.kind, blocked.end.state, blocked.end.why], ['end', 'blocked', 'unreadable']);
  assert.match(blocked.reply, /boom/);
  let j = 0;
  const gh = await waitLoop({ poll: async () => (j++ === 0 ? WAIT : failing()), sleep: async () => {}, interval: 60, id: 'feat', lang: 'en' });
  assert.equal(gh.end.why, 'github-unreadable', 'the default end is the GitHub one');
});

// ================================================================ roadmap-sessions-upfront, phase 3: a lone change schedules nothing (design D-9, AC-16)

test('upfront AC-16 next: no action of a change run asks for a schedule', () => {
  const actions = [
    run({ rep: { next: nextOf(FLOWS.devkit, 'requirements', 'no-file') } }),
    run({ rep: { next: nextOf(FLOWS.devkit, 'proposal', 'no-file'), stages: { proposal: { state: 'pending', reasonCode: 'no-file' } } } }),
    run({ rep: { end: endOf('waiting-for-owner', 'requirements', 'owner-pending') } }),
    build(rowOf('implement', { phase: 1 })),
    build(rowOf('review', { reviewers: ['code-quality-reviewer'], round: 1 })),
    build(rowOf('retro')),
    build(rowOf('wait-checks', { pending: ['build'] })),
    build(rowOf('wait-merge', { number: 12 })),
    run({ report: { ...reportOf(FLOWS.devkit, { end: endOf('archived', null, 'archived') }), stages: [] } }),
    run({ rep: { end: endOf('blocked', 'delivery', 'pr-closed', { number: 12 }) }, facts: { row: rowOf('implement', { phase: 1 }) } }),
  ];
  assert.ok(new Set(actions.map((a) => a.kind)).size >= 4, 'the fixtures cover every kind of action');
  for (const a of actions) {
    assert.ok(!['schedule-check', 'delete-check', 'push', 'triage', 'archive-session', 'stop-own-tasks'].includes(a.kind), a.kind);
    assert.doesNotMatch(JSON.stringify(a), /schedule-check|CronCreate|CronDelete|wake_when_done|"cron"|"recurring"/, a.kind);
  }
});

// ================================================================ roadmap-sessions-upfront, phase 4: the triage and the drift (design D-4, D-10, AC-5, AC-6, AC-11)

const triageUnsourced = (text) => changeLoopModule.triageUnsourced(text);
const TRIAGE_HEAD = '### Answered by triage';
const SRC = '(source: `docs/adr/0013-x.md:12`)';

// Invariant (AC-6, change-loop, change-loop): the requirements stage passed with a triage answer that names no source goes
// back to its grill, which names the question; a file whose triage answers all name theirs leaves the plan going.
test('upfront AC-6 triage: an answer under the triage heading with no source sends the change back to its grill naming it', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const file = join(root, 'openspec', 'changes', 'feat', 'requirements.md');
  const header = readFileSync(file, 'utf8').split('\n')[0];
  const write = (body) => { put(root, { 'openspec/changes/feat/requirements.md': `${header}\n# requirements\n\n${body}\n` }); commitAll(root, 'triage answers'); };
  write(`${TRIAGE_HEAD}\n\n1. [scope] May it use a cron? → yes\n2. [edges] Is it atomic? → yes ${SRC}\n`);
  const r = next(root);
  assert.equal(r.code, 0, r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.stage, action.role], ['grill', 'requirements', 'change-coordinator']);
  assert.deepEqual(action.detail, { unsourced: ['[scope] May it use a cron? → yes'] }, 'only the question with no source, named');
  write(`${TRIAGE_HEAD}\n\n1. [edges] Is it atomic? → yes ${SRC}\n`);
  const sourced = parsed(next(root)).action;
  assert.deepEqual([sourced.kind, sourced.agent], ['agent', PLANNER], 'every answer names its source: the plan goes on');
});

test('upfront AC-6 triage: decide gives the grill only in the plan part, only when the requirements stage passed and only for a non-empty list', () => {
  const rep = { next: nextOf(FLOWS.devkit, 'proposal', 'no-file'), stages: { proposal: { state: 'pending', reasonCode: 'no-file' } } };
  const grill = run({ rep, facts: { unsourced: ['q'] } });
  assert.deepEqual([grill.kind, grill.stage, grill.detail, exitCodeOf(grill)], ['grill', 'requirements', { unsourced: ['q'] }, 0]);
  assert.equal(grill.progressKey, `requirements/requirements@abc123`);
  assert.equal(run({ rep, facts: { unsourced: [] } }).kind, 'agent', 'an empty list');
  assert.equal(run({ rep, facts: {} }).kind, 'agent', 'no list');
  const inBuild = build(rowOf('implement', { phase: 1 }), { unsourced: ['q'] });
  assert.deepEqual([inBuild.kind, inBuild.step], ['agent', 'implement'], 'from the implementation on the list is not read');
  const notPassed = run({ rep: { next: nextOf(FLOWS.devkit, 'requirements', 'no-file'), stages: { requirements: { state: 'pending', reasonCode: 'no-file' } } }, facts: { unsourced: ['q'] } });
  assert.deepEqual([notPassed.kind, notPassed.detail], ['grill', undefined], 'a grill that was already due carries no list');
});

test('upfront AC-6 triage: the heading\'s end, an unclosed fence, an item over indented lines, no heading and an empty section', () => {
  // the section runs to the next heading of level 1 to 3, or to the end of the file
  assert.deepEqual(triageUnsourced(`# R\n\n${TRIAGE_HEAD}\n\n1. a\n2. b ${SRC}\n\n## Next\n\n3. c\n`), ['a'], 'a level 2 heading ends it');
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n\n- a\n\n# Top\n- b\n`), ['a'], 'a level 1 heading ends it');
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n\n- a\n\n### Other\n- b\n`), ['a'], 'a level 3 heading ends it');
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n\n- a\n\n#### Detail\n- b\n`), ['a', 'b'], 'a level 4 heading does not');
  assert.deepEqual(triageUnsourced(`## Before\n- x\n\n${TRIAGE_HEAD}\n- a`), ['a'], 'the heading last in the file, with no newline: read to the end; items before it are not read');
  // bullets and numbers both are items
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n* a\n+ b\n3) c\n4. d\n`), ['a', 'b', 'c', 'd']);
  // fenced lines are not answers, with backticks or tildes, three or more
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n\`\`\`\n1. in fence\n\`\`\`\n2. out\n`), ['out']);
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n~~~~\n1. in fence\n~~~~\n2. out\n`), ['out']);
  // an unclosed fence skips to the end
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n1. before\n\`\`\`\n2. in fence\n## Next\n3. still in fence\n`), ['before']);
  // an item continues over its indented lines: a source there counts, and the item is named whole
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n1. a question\n   answered here ${SRC}\n2. other\n   and more\n3. last ${SRC}\n`), ['other and more']);
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n1. a\n\n   after a blank line\n`), ['a'], 'a blank line ends the item');
  // text that is no item is no answer
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\nplain prose with no marker\n`), []);
  // no heading, another heading, a heading of another level, an empty section
  assert.deepEqual(triageUnsourced('# R\n\n1. a\n- b\n'), [], 'no heading');
  assert.deepEqual(triageUnsourced('### Answered by the owner\n\n1. a\n'), [], 'another heading');
  assert.deepEqual(triageUnsourced('## Answered by triage\n\n1. a\n'), [], 'the heading is level 3');
  assert.deepEqual(triageUnsourced(`${TRIAGE_HEAD}\n\n## Next\n1. a\n`), [], 'an empty section');
  assert.deepEqual(triageUnsourced(''), []);
  assert.deepEqual(triageUnsourced(`    ${TRIAGE_HEAD}\n1. a\n`), [], 'an indented heading is no heading');
});

// Invariant (AC-6, review round 1 architecture F2): one reader decides whether a requirements file holds the triage section and what its items are,
// for the loop and for the periodic check alike. Layer: triageSection and hasTriageSection. Suite: change-loop.
test('upfront AC-6 triage: triageSection and hasTriageSection read the one section, a fenced or suffixed heading being none', () => {
  const { triageSection, hasTriageSection } = changeLoopModule;
  assert.deepEqual(triageSection(`# R\n\n${TRIAGE_HEAD}\n\n1. a\n2. b ${SRC}\n\n## Next\n\n3. c\n`), ['a', `b ${SRC}`], 'every item of the section, sourced or not');
  assert.deepEqual(triageSection(`${TRIAGE_HEAD}\n\n## Next\n1. a\n`), [], 'an empty section is a section');
  assert.deepEqual(triageSection(`${TRIAGE_HEAD}\n1. a question\n   answered ${SRC}\n`), [`a question answered ${SRC}`], 'an item over its indented lines');
  assert.deepEqual(triageSection(`\`\`\`\nfenced\n\`\`\`\n${TRIAGE_HEAD}\n1. a\n`), ['a'], 'a heading after a closed fence is found');
  for (const [name, text] of Object.entries({
    'no heading': '# R\n\n1. a\n',
    'a heading inside a backtick fence': `\`\`\`md\n${TRIAGE_HEAD}\n1. a ${SRC}\n\`\`\`\n`,
    'a heading inside a tilde fence': `~~~\n${TRIAGE_HEAD}\n1. a\n~~~\n`,
    'a heading inside an unclosed fence': `\`\`\`\n${TRIAGE_HEAD}\n1. a\n`,
    'a heading with words after it': `${TRIAGE_HEAD} (draft)\n\n1. a ${SRC}\n`,
    'a heading of level 2': '## Answered by triage\n\n1. a\n',
    'an indented heading': `    ${TRIAGE_HEAD}\n1. a\n`,
    'another heading': '### Answered by the owner\n\n1. a\n',
    'an empty file': '',
  })) {
    assert.equal(triageSection(text), null, name);
    assert.equal(hasTriageSection(text), false, name);
    assert.deepEqual(triageUnsourced(text), [], `${name}: nothing unsourced either`);
  }
  assert.equal(hasTriageSection(`${TRIAGE_HEAD}\n`), true, 'the plain heading alone');
  assert.equal(hasTriageSection(`${TRIAGE_HEAD}  \t\n`), true, 'trailing blanks are allowed');
  const text = `${TRIAGE_HEAD}\n1. a\n2. b ${SRC}\n`;
  assert.deepEqual(triageUnsourced(text), triageSection(text).filter((item) => !item.includes('(source: ')), 'the loop\'s list is the section\'s items with no source');
});

test('upfront AC-5 triage: the agent file has the name, a description that says when, the tools Read, Glob and Grep only, and the Never rules', () => {
  const a = assetOf('plugins/core/agents/requirements-triage.md');
  assert.equal(a.name, 'requirements-triage');
  assert.match(a.description, /\bUse when\b/);
  assert.match(a.description, /requirements-grill/);
  assert.deepEqual(a.tools, ['Read', 'Glob', 'Grep']);
  assert.equal(a.model, 'sonnet');
  for (const h of ['## Receives', '## Method', '## Returns', '## Never']) assert.ok(a.text.includes(h), h);
  assert.ok(a.text.includes('answered: <answer> (source: `<path>[:<line>]`)'), 'the answered form');
  assert.ok(a.text.includes('owner: <why nothing written settles it>'), 'the owner form');
  const never = neverOf(a.text);
  for (const re of [/write or edit any file/i, /own judgement/i, /plan approval/i, /retro answer/i]) assert.match(never, re, String(re));
});

test('upfront AC-5 triage: requirements-triage is a helper of the requirements stage of both scripts, in both schema copies, and PACKS ships it in devkit-core', () => {
  for (const dir of ['plugins/openspec/schemas', 'openspec/schemas']) {
    for (const script of ['devkit', 'devkit-lite']) {
      const flow = JSON.parse(readRepo(...dir.split('/'), script, 'flow.json'));
      const stage = flow.stages.find((s) => s.id === 'requirements');
      assert.deepEqual(stage.helpers, ['codebase-researcher', 'requirements-triage'], `${dir}/${script}`);
    }
  }
  for (const script of ['devkit', 'devkit-lite']) assert.ok(scriptAgentsOf(FLOWS[script]).includes('requirements-triage'), script);
  assert.equal(PACKS['requirements-triage'], 'devkit-core');
  assert.match(readRepo('docs', 'roles.md'), /## requirements-triage\n[\s\S]*?- Played today by: The agent `devkit-core:requirements-triage`/);
});
const scriptAgentsOf = (flow) => changeLoopModule.scriptAgents(flow);

// The change `feat` of `root` records `x-devkit-flow: <pin>` (none for null), as a change opened with that flow does; committed.
function pinFeat(root, pin) {
  const file = join(root, 'openspec', 'changes', 'feat', '.openspec.yaml');
  put(root, { 'openspec/changes/feat/.openspec.yaml': `${readFileSync(file, 'utf8')}${pin === null ? '' : `x-devkit-flow: ${pin}\n`}` });
  commitAll(root, `feat follows flow ${pin}`);
  return root;
}

// Invariant (T-18, D-13: a change run may hand the triage to a change whose flow lists it, with no prefix or devkit-core's). Layer: the `agent` lock, H3.
// Suite: change-loop. Its scratch changes record flow 2, as an open with this release does; with no pin they follow flow 1, which does not list the triage (D-17).
test('upfront AC-5 triage: a change run may hand devkit-core:requirements-triage', () => {
  const transcript = runTranscript();
  for (const root of [pinFeat(liteChange(), 2), pinFeat(approvedChange(), 2)]) {
    for (const type of ['devkit-core:requirements-triage', 'requirements-triage']) {
      const r = hook('agent', agentInput(root, transcript, type));
      assert.equal(r.code, 0, `${type}: ${r.err}`);
    }
    assert.equal(hook('agent', agentInput(root, transcript, 'devkit-openspec:requirements-triage')).code, 2, 'another pack\'s prefix is refused');
  }
});

// ---- phase 8: the triage ships as flow version 2 of devkit and devkit-lite (design D-17, AC-5)

const FLOW_DIRS = [['plugins', 'openspec', 'schemas'], ['openspec', 'schemas']];
const TRIAGE_SCRIPTS = ['devkit', 'devkit-lite'];
const digestOfFile = (...p) => `sha256:${createHash('sha256').update(readFileSync(join(REPO_ROOT, ...p))).digest('hex')}`;
const helpersOf = (flow) => flow.stages.find((s) => s.id === 'requirements').helpers;

// Invariant (AC-5, D-17): the triage is a helper of the grill from flow version 2 of both scripts, in both schema copies: the kept flows/2.json
// of each names it, and the installed flow.json (version 2 of devkit, version 3 of devkit-lite since lite-plan-approval) keeps it and is the kept
// file of its own version byte for byte. Layer: the flow files. Suite: change-loop.
test('upfront AC-5 flow: version 2 of devkit and devkit-lite names requirements-triage among the grill\'s helpers in both copies, and flow.json is the kept file of its version', () => {
  const CURRENT = { devkit: 2, 'devkit-lite': 3 };
  for (const dir of FLOW_DIRS) {
    for (const script of TRIAGE_SCRIPTS) {
      const where = `${dir[0]}/${script}`;
      const text = readRepo(...dir, script, 'flow.json');
      const flow = JSON.parse(text);
      assert.equal(flow.version, CURRENT[script], `${where}: flow.json is version ${CURRENT[script]}`);
      assert.deepEqual(helpersOf(flow), ['codebase-researcher', 'requirements-triage'], `${where}: the grill's helpers`);
      assert.ok(existsSync(join(REPO_ROOT, ...dir, script, 'flows', '2.json')), `${where}: flows/2.json exists`);
      assert.deepEqual(helpersOf(JSON.parse(readRepo(...dir, script, 'flows', '2.json'))), ['codebase-researcher', 'requirements-triage'], `${where}: version 2 names the triage`);
      assert.equal(readRepo(...dir, script, 'flows', `${CURRENT[script]}.json`), text, `${where}: flows/${CURRENT[script]}.json is flow.json`);
    }
  }
});

// Invariant (AC-5, D-17 x change-version-pin D-2): a released version never changes: flows/1.json of both scripts is version 1 as released,
// with no triage, and devkit-project, whose content did not change, stays at version 1. Layer: the flow files and the released digests. Suite: change-loop.
test('upfront AC-5 flow: flows/1.json of devkit and devkit-lite is released version 1, without requirements-triage, and devkit-project stays at version 1', () => {
  const released = JSON.parse(readRepo('scripts', 'released-flows.json'));
  for (const dir of FLOW_DIRS) {
    for (const script of TRIAGE_SCRIPTS) {
      const where = `${dir[0]}/${script}`;
      const one = JSON.parse(readRepo(...dir, script, 'flows', '1.json'));
      assert.equal(one.version, 1, `${where}: flows/1.json is version 1`);
      assert.deepEqual(helpersOf(one), ['codebase-researcher'], `${where}: version 1 has no triage`);
      assert.equal(digestOfFile(...dir, script, 'flows', '1.json'), released[script]['1'], `${where}: the digest of version 1 is the released one`);
    }
    const project = JSON.parse(readRepo(...dir, 'devkit-project', 'flow.json'));
    assert.equal(project.version, 1, `${dir[0]}/devkit-project: flow.json stays at version 1`);
    assert.equal(existsSync(join(REPO_ROOT, ...dir, 'devkit-project', 'flows', '2.json')), false, `${dir[0]}/devkit-project: no flows/2.json`);
  }
  assert.deepEqual(Object.keys(released['devkit-project']), ['1'], 'devkit-project records version 1 only');
});

// Invariant (AC-5, D-17 x change-version-pin D-8): scripts/released-flows.json records the digest of each released version, the one
// scripts/check.py#flow_digest computes. Layer: the released digests. Suite: change-loop.
test('upfront AC-5 flow: released-flows.json records the digest of flows/2.json of devkit and devkit-lite', () => {
  const released = JSON.parse(readRepo('scripts', 'released-flows.json'));
  for (const script of TRIAGE_SCRIPTS) {
    assert.ok(existsSync(join(REPO_ROOT, 'plugins', 'openspec', 'schemas', script, 'flows', '2.json')), `${script}: flows/2.json exists`);
    const digest = digestOfFile('plugins', 'openspec', 'schemas', script, 'flows', '2.json');
    assert.match(digest, /^sha256:[0-9a-f]{64}$/);
    assert.equal(released[script]['2'], digest, `${script}: the recorded digest of version 2`);
    assert.equal(digestOfFile('openspec', 'schemas', script, 'flows', '2.json'), digest, `${script}: the openspec/schemas copy is the same bytes`);
  }
});

// A project with the tree's schemas and one `devkit` change per pin of `pins` ({ id: flow | null }); `files` of `(id, c0)` are written
// into each change's folder before the one commit. Returns the root.
function pinnedProject(pins, files = () => ({})) {
  const root = gitRepo({ config: 'schema: devkit\n' });
  const c0 = git(root, 'rev-parse', 'HEAD');
  for (const [id, pin] of Object.entries(pins)) {
    put(root, {
      [`openspec/changes/${id}/.openspec.yaml`]: `schema: devkit\n${pin === null ? '' : `x-devkit-flow: ${pin}\n`}`,
      ...Object.fromEntries(Object.entries(files(id, c0)).map(([f, b]) => [`openspec/changes/${id}/${f}`, b])),
    });
  }
  commitAll(root, 'changes');
  return root;
}
const actionOfChange = (root, id) => {
  const r = main(['next', '--change', id, '--lang', 'en'], { cwd: root, env: cleanEnv });
  assert.equal(r.code, 0, `${id}: ${r.stdout}${r.stderr}`);
  return actionOf(r.stdout);
};
const PINS = { none: null, one: 1, two: 2 };
const WITH_TRIAGE = ['codebase-researcher', 'requirements-triage'];
const WITHOUT_TRIAGE = ['codebase-researcher'];

// Invariant (AC-5, D-17): the grill action names the helpers of the requirements stage of the flow the change follows, so the triage is
// offered to a change on flow 2 only: none with no pin or on flow 1, until `flow <id>` moves it. The grill sent back by an unsourced triage
// answer says the same, and no other action carries `helpers`. Layer: decide (planPart) through next. Suite: change-loop.
test('upfront AC-5 triage: the grill of a change on flow 1 names no triage helper and that of a change on flow 2 names it', () => {
  const root = pinnedProject(PINS);
  for (const [id, expected] of [['none', WITHOUT_TRIAGE], ['one', WITHOUT_TRIAGE], ['two', WITH_TRIAGE]]) {
    const action = actionOfChange(root, id);
    assert.deepEqual([action.kind, action.stage], ['grill', 'requirements'], id);
    assert.deepEqual(action.helpers, expected, `${id}: the helpers of its flow's grill`);
  }
  // a change on flow 1 moved by the owner's command follows flow 2 and gets the triage
  const moved = main(['flow', 'one', '--lang', 'en'], { cwd: root, env: cleanEnv });
  assert.equal(moved.code, 0, moved.stdout + moved.stderr);
  assert.deepEqual(actionOfChange(root, 'one').helpers, WITH_TRIAGE, 'the moved change');
  assert.deepEqual(actionOfChange(root, 'none').helpers, WITHOUT_TRIAGE, 'a change nobody moved');
  // the grill sent back by a triage answer with no source carries the helpers of its flow too, and only grill actions carry them
  const unsourced = pinnedProject(PINS, (id, c0) => ({
    'requirements.md': `${head('requirements', c0)}# Requirements\n\n${TRIAGE_HEAD}\n\n1. [scope] May it use a cron? → yes\n`,
  }));
  for (const [id, expected] of [['none', WITHOUT_TRIAGE], ['one', WITHOUT_TRIAGE], ['two', WITH_TRIAGE]]) {
    const action = actionOfChange(unsourced, id);
    assert.deepEqual([action.kind, action.detail], ['grill', { unsourced: ['[scope] May it use a cron? → yes'] }], id);
    assert.deepEqual(action.helpers, expected, `${id}: the grill sent back`);
  }
  const sourced = pinnedProject({ two: 2 }, (id, c0) => ({ 'requirements.md': `${head('requirements', c0)}# Requirements\n` }));
  const agentAction = actionOfChange(sourced, 'two');
  assert.deepEqual([agentAction.kind, 'helpers' in agentAction], ['agent', false], 'an agent action has no helpers key');
});

// Invariant (AC-5, D-17): the change run's hand-off lock reads the roles of the flow the change follows: the triage is a role of a change on
// flow 2 and not of one on flow 1 (or with no pin), which gets the label not-a-role; the grill's other helper stays one. Layer: the agent lock, H3,
// through a real guard.mjs agent process. Suite: change-loop.
test('upfront AC-5 lock agent: a change run on flow 1 refuses devkit-core:requirements-triage as not-a-role, and one on flow 2 allows it', () => {
  const transcript = runTranscript();
  const tmp = sandbox();
  const log = join(sandbox(), 'hooks.jsonl');
  const call = (root, type) => hook('agent', agentInput(root, transcript, type), { TMPDIR: tmp, DEVKIT_HOOK_LOG: log });
  for (const make of [liteChange, approvedChange]) {
    for (const pin of [null, 1]) {
      const root = pinFeat(make(), pin);
      for (const type of ['devkit-core:requirements-triage', 'requirements-triage']) {
        const r = call(root, type);
        assert.equal(r.code, 2, `${type} on flow ${pin ?? 'none'}: ${r.err}`);
        assert.match(r.err, /is not one of them/);
        assert.doesNotMatch(r.err.split(';')[0], /requirements-triage/, 'the roles the refusal lists do not include the triage');
      }
      assert.equal(call(root, 'devkit-core:codebase-researcher').code, 0, `the grill's other helper stays allowed on flow ${pin ?? 'none'}`);
    }
    const two = pinFeat(make(), 2);
    for (const type of ['devkit-core:requirements-triage', 'requirements-triage']) {
      const r = call(two, type);
      assert.equal(r.code, 0, `${type} on flow 2: ${r.err}`);
    }
  }
  const records = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  assert.deepEqual([...new Set(records.filter((r) => r.decision === 'refuse').map((r) => r.why))], ['not-a-role'], 'every refusal is labelled not-a-role');
  assert.equal(records.filter((r) => r.decision === 'refuse').length, 8);
});

// Invariant (AC-5, D-17): the skills hand the drafted questions to the triage only when the loop's grill action names it in `helpers`, each
// naming where it reads the permission, and ask the owner every question otherwise. Layer: skill text. Suite: change-loop.
test('upfront AC-5 skill: the grill skill and the devkit skill hand the triage only when the grill action\'s helpers name it', () => {
  // helper-conductor D-9 (class E): the check's `triage` action and the coordinating session's `ask.action` are gone; the action is the one `next` (a lone change) or `helper-next` (a tick) printed.
  const grill = readRepo('plugins', 'core', 'skills', 'requirements-grill', 'SKILL.md');
  const step = grill.slice(grill.indexOf('### 2b. Triage first'), grill.indexOf('### 2c. A conducted grill')).replace(/\s+/g, ' ');
  const devkit = readRepo('plugins', 'openspec', 'skills', 'devkit', 'SKILL.md');
  const item = devkit.split('\n').find((l) => l.startsWith('- `grill`:')).replace(/\s+/g, ' ');
  for (const [name, text] of [['step 2b of the grill skill', step], ['the grill item of the devkit skill', item]]) {
    assert.match(text, /`helpers`[^.]*`requirements-triage`/, `${name}: the helpers name the triage`);
    assert.ok(text.includes('every question goes to the owner, one at a time'), `${name}: with no permission the owner is asked every question`);
    assert.match(text, /the action `next` printed/, `${name}: the action a lone change reads`);
    assert.doesNotMatch(text, /session-next|ask\.action/, `${name}: names no removed reader`);
  }
  assert.match(step, /`helper-next` printed, in a roadmap item\'s session/, 'step 2b: an item\'s session reads the action helper-next printed');
  assert.doesNotMatch(devkit, /^- `triage`:/m, 'the check\'s triage item is gone');
});

test('upfront AC-11 next: a requirements file set back to pending after the proposal gives the grill', () => {
  const root = planChange({ have: ['requirements', 'decisions', 'proposal'], results: { requirements: 'pending' }, attempts: { requirements: 2 } });
  const r = next(root);
  assert.equal(r.code, 0, r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.stage, action.role], ['grill', 'requirements', 'change-coordinator']);
});

test('upfront AC-11 delivery: renumber-adr is a hand-off of the implementer, with the files in its detail', () => {
  assert.ok(ROW_STEPS.includes('renumber-adr'));
  const files = [{ from: 'docs/adr/0016-a.md', to: 'docs/adr/0018-a.md', number: '0018' }];
  const a = build(rowOf('renumber-adr', { files, agent: TDD }));
  assert.deepEqual([a.kind, a.agent, a.step, a.stage, a.role, exitCodeOf(a)], ['agent', TDD, 'renumber-adr', 'implementation', 'tdd-implementer', 0]);
  assert.deepEqual(a.detail.files, files);
  assert.equal(a.progressKey, 'implementation/renumber-adr@abc123');
});

test('stage-ceiling-consecutive AC-6 loop: the fix briefs name the failures in a row', () => {
  const plan = run({ rep: { next: nextOf(FLOWS.devkit, 'proposal', 'fix-after-failure', { failed: 'readiness', attempt: 3, failures: 1, ceiling: 3 }) } });
  assert.ok(plan.brief.includes('readiness failed at attempt 3 (failures in a row: 1 of 3): revise the plan from its findings'), plan.brief);
  const tests = run({ rep: { next: nextOf(FLOWS.devkit, 'implementation', 'fix-after-failure', { failed: 'unit-tests', attempt: 3, failures: 1, ceiling: 3 }) }, facts: { row: rowOf('commit'), tests: { unit: 'npm test', e2e: null } } });
  assert.ok(tests.brief.includes('unit-tests failed at attempt 3 (failures in a row: 1 of 3): fix the code from unit-tests.md, test first, within the approved tasks'), tests.brief);
});
test('stage-ceiling-consecutive AC-6 loop: a report with no failures falls back to the attempt in the fix-tests brief', () => {
  const tests = run({ rep: { next: nextOf(FLOWS.devkit, 'implementation', 'fix-after-failure', { failed: 'unit-tests', attempt: 2, ceiling: 3 }) }, facts: { row: rowOf('commit'), tests: { unit: 'npm test', e2e: null } } });
  assert.ok(tests.brief.includes('unit-tests failed at attempt 2 (failures in a row: 2 of 3): fix the code from unit-tests.md, test first, within the approved tasks'), tests.brief);
});

// ================================================================ compozy-driver-gaps, phase 1: the view and the run record (design D-1 to D-8)

// Invariant (AC-1, D-1): a change the delivery train has boarded ends the CompozyOS run with its own `boarded` kind, not the generic owner
// question; the checker's `github` ends stay `github`, and a confirmed `boarded` view clears the handed key. Layer: buildView / afterConfirm
// (the view). Suite: change-loop (this file).
test('compozy-driver-gaps AC-1 view: a waiting-train end is the boarded kind with the reply as its question, and the github ends stay github', () => {
  const boarded = endAction('waiting-train', { stage: 'delivery' });
  const v = cview(boarded);
  assert.deepEqual([v.kind, v.question, v.agent, v.brief, v.progress_key], ['boarded', boarded.reply, '', '', 'end/waiting-for-owner/waiting-train/delivery']);
  for (const why of ['on-train', 'wait-train']) {
    const g = cview(endAction(why, { state: 'waiting-on-github', stage: 'delivery' }));
    assert.deepEqual([g.kind, g.question], ['github', ''], why);
  }
});

test('compozy-driver-gaps AC-1 confirm: a confirmed boarded view clears the handed key, and boarded is not a handed kind', () => {
  assert.equal(changeLoopModule.HANDED_KINDS.includes('boarded'), false);
  const action = endAction('waiting-train', { stage: 'delivery' });
  const view = cview(action);
  const after = changeLoopModule.afterConfirm(rec({ handed: { key: 'earlier', at: 't' } }), { view, uses: null }, action, 'now');
  assert.equal(after.handed, null);
});

// Invariant (AC-4, D-2, D-3): the view carries the model of the stage table (the family, without the 1M suffix) for an `agent` action and
// for the grill, and an empty one for every view the CompozyOS section builds itself or that has no stage subagent; `helpers` is the grill
// action's list and `[]` everywhere else. Layer: buildView. Suite: change-loop (this file).
const withModel = (action, model) => ({ ...action, model });

test('compozy-driver-gaps AC-4 view: an agent view of the design stage carries opus and an implementation on sonnet[1m] carries sonnet', () => {
  const design = cview(withModel(run(planNext('design', 'no-file')), 'opus'));
  assert.deepEqual([design.kind, design.model, design.helpers], ['agent', 'opus', []]);
  const impl = cview(withModel(build(rowOf('implement', { phase: 2 })), 'sonnet[1m]'));
  assert.deepEqual([impl.kind, impl.model], ['agent', 'sonnet']);
  assert.equal(cview(withModel(build(rowOf('implement', { phase: 2 })), 'opus[1m]')).model, 'opus');
});

test('compozy-driver-gaps AC-4 view: an agent action with no model, and the views the section builds itself, carry an empty model', () => {
  assert.equal(cview(run(planNext('proposal', 'no-file'))).model, '', 'no model in the action');
  const approval = endAction('waiting-approval', { stage: 'approval' });
  const notes = cview(withModel(approval, 'sonnet'), rec({ answers: { approvalNotes: 'drop the export' } }));
  assert.deepEqual([notes.kind, notes.agent, notes.model], ['agent', 'change-planner', ''], 'the planner\'s revision from the notes');
  const retro = cview(withModel(endAction('waiting-retro', { stage: 'retro' }), 'sonnet'), rec({ answers: { retro: '1: approve' } }));
  assert.deepEqual([retro.kind, retro.model], ['coordinator', ''], 'the retro answers');
  const mockup = cview(withModel(run(planNext('proposal', 'no-file')), 'opus'), rec({ answers: { mockup: 'ok' } }));
  assert.deepEqual([mockup.kind, mockup.model], ['coordinator', ''], 'the mock-up facts');
  const open = { version: 1, kind: 'open', change: 'feat', script: null, root: '/w/main', branch: 'main', filesLanguage: 'en', stage: 'open', stageTitle: '', progressKey: 'open/feat' };
  assert.equal(cview(withModel(open, 'sonnet')).model, '', 'open');
  const session = withModel(build(rowOf('review', { round: 1 })), 'opus');
  for (const action of [session, withModel(build(rowOf('gate', { phase: 1, task: '1.2', command: 'true' })), 'sonnet'), withModel(build(rowOf('merge-check', {})), 'sonnet'),
    withModel(endAction('waiting-github', { state: 'waiting-on-github', stage: 'delivery' }), 'sonnet'), withModel(endAction('waiting-merge', { stage: 'delivery' }), 'sonnet')]) {
    assert.equal(cview(action).model, '', `${action.kind} ${action.step ?? action.end?.why}`);
  }
});

test('compozy-driver-gaps AC-4 view: the grill view carries the model and the helpers of the grill action, and no other view carries helpers', () => {
  const grill = { ...run(planNext('requirements', 'no-file')), kind: 'grill', model: 'opus[1m]', helpers: ['codebase-researcher', 'requirements-triage'] };
  const v = cview(grill);
  assert.deepEqual([v.kind, v.model, v.helpers], ['grill', 'opus', ['codebase-researcher', 'requirements-triage']]);
  const bare = cview({ ...grill, model: undefined, helpers: undefined });
  assert.deepEqual([bare.kind, bare.model, bare.helpers], ['grill', '', []], 'an action with neither');
  assert.deepEqual(cview(run(planNext('proposal', 'no-file'))).helpers, []);
});

test('compozy-driver-gaps AC-4 confirm: a view whose helpers differ is not the current one, and the same helpers are', () => {
  const root = planChange({ have: [] });
  const v = JSON.parse(viewOf(root).stdout);
  assert.equal(v.kind, 'grill');
  assert.deepEqual(v.helpers, ['codebase-researcher'], 'a flow-1 change names no triage');
  const bad = confirmRun(root, { ...v, helpers: ['codebase-researcher', 'requirements-triage'] });
  assert.equal(bad.code, 1);
  assert.deepEqual(JSON.parse(bad.stdout), v);
  assert.equal(confirmRun(root, { ...v, helpers: [...v.helpers] }).code, 0, 'a copy of the same list is the same view');
});

// Invariant (AC-5, D-7, D-8): a seat's `Outcome: failure` is recorded by `record-outcome` as a hand-off of the run record (`handOffs`), and
// `decide`'s own retry reads that list: one failure on a stage below Opus is handed again a model up on the same progress key, a second one
// in a row (or one on Opus) ends blocked with `role-failed`, a `done` resets the count, and a stage file written failed gives the fix, whose
// brief differs. Layer: the run record and compozyState (nextAction's `handOffs` option). Suite: change-loop (this file).
const outcome = (root, which) => step(root, ['record-outcome', '--change', 'feat', '--outcome', which]);
const viewJson = (root) => JSON.parse(viewOf(root).stdout);
const confirmed = (root) => { const v = viewJson(root); assert.equal(confirmRun(root, v).code, 0); return v; };
const sonnetPlan = () => planChange({ have: ['requirements', 'decisions', 'proposal', 'specs', 'design', 'tasks'] });
const failedHandOff = (key, family = 'sonnet', failed = true) => ({ key, family, failed, at: 't' });

test('compozy-driver-gaps AC-5 retry: afterConfirm records the stage of a confirmed agent view and clears it for any other kind', () => {
  const action = withModel(run(planNext('design', 'no-file')), 'opus[1m]');
  const view = cview(action);
  const staged = changeLoopModule.afterConfirm(rec(), { view, uses: null }, action, 'now');
  assert.deepEqual(staged.stage, { key: view.progress_key, brief: guardModule.handOffKey(view.brief), model: 'opus' });
  assert.equal(typeof staged.stage.brief, 'string');
  const notes = cview(endAction('waiting-approval', { stage: 'approval' }), rec({ answers: { approvalNotes: 'x' } }));
  assert.equal(changeLoopModule.afterConfirm(staged, { view: notes, uses: 'notes' }, endAction('waiting-approval', { stage: 'approval' }), 'now').stage.model, '', 'a view with no model records an empty one');
  const gate = build(rowOf('gate', { phase: 1, task: '1.2', command: 'true' }));
  assert.equal(changeLoopModule.afterConfirm(staged, { view: cview(gate), uses: null }, gate, 'now').stage, null, 'a gate view clears the stage');
  assert.deepEqual(staged.handOffs, [], 'handOffs is not touched by a confirm');
});

test('compozy-driver-gaps AC-5 retry: a failure on a Sonnet stage gives the same progress key on opus, and a second failure the role-failed end', () => {
  const root = sonnetPlan();
  const first = confirmed(root);
  assert.deepEqual([first.kind, first.stage, first.model], ['agent', 'readiness', 'sonnet']);
  const one = outcome(root, 'failure');
  assert.equal(one.code, 0, one.stdout + one.stderr);
  const [entry] = readRec(root).handOffs;
  assert.deepEqual([entry.key, entry.family, entry.failed, typeof entry.at], [guardModule.handOffKey(first.brief), 'sonnet', true, 'string']);
  assert.equal(readRec(root).stage, null, 'the outcome clears the stage');
  const again = confirmed(root);
  assert.deepEqual([again.kind, again.progress_key, again.model, again.brief], ['agent', first.progress_key, 'opus', first.brief]);
  assert.equal(outcome(root, 'failure').code, 0);
  const blocked = viewJson(root);
  assert.deepEqual([blocked.kind, blocked.progress_key], ['blocked', 'end/blocked/role-failed/readiness']);
  assert.equal(blocked.question, render('en', 'blocked', { id: 'feat', why: 'role-failed', stage: first.stage_title }));
});

test('compozy-driver-gaps AC-5 retry: a failure on an Opus stage gives the role-failed end at once', () => {
  const root = planChange({ have: ['requirements'] });
  const first = confirmed(root);
  assert.equal(first.model, 'opus');
  assert.equal(outcome(root, 'failure').code, 0);
  const blocked = viewJson(root);
  assert.deepEqual([blocked.kind, blocked.progress_key], ['blocked', `end/blocked/role-failed/${first.stage}`]);
});

test('compozy-driver-gaps AC-5 retry: a done after a failure resets the count, so the next failure is the first again', () => {
  const root = sonnetPlan();
  const v = viewJson(root);
  const key = guardModule.handOffKey(v.brief);
  const at = (handOffs) => put(root, { '.git/devkit-compozy/feat.json': JSON.stringify({ ...emptyRec(), handed: { key: v.progress_key, at: 't' }, handOffs }) });
  at([failedHandOff(key), failedHandOff(key, 'sonnet', false), failedHandOff(key)]);
  const retry = viewJson(root);
  assert.deepEqual([retry.kind, retry.model, retry.progress_key], ['agent', 'opus', v.progress_key], 'fail, done, fail: one failure in a row');
  at([failedHandOff(key), failedHandOff(key)]);
  assert.equal(viewJson(root).kind, 'blocked', 'fail, fail: two in a row');
  at([failedHandOff('another key'), failedHandOff(key, 'sonnet', false)]);
  assert.equal(viewJson(root).kind, 'blocked', 'another hand-off\'s failure is not this one\'s, and a done leaves the stage that did not move to no-progress');
  assert.match(viewJson(root).progress_key, /no-progress/);
});

test('compozy-driver-gaps AC-5 retry: a stage file written failed gives the fix, whose brief and key differ, with no retry', () => {
  const root = planChange({ have: ['requirements', 'decisions', 'proposal', 'specs', 'design', 'tasks'] });
  const v = viewJson(root);
  put(root, { '.git/devkit-compozy/feat.json': JSON.stringify({ ...emptyRec(), handed: { key: v.progress_key, at: 't' }, handOffs: [failedHandOff(guardModule.handOffKey(v.brief))] }) });
  put(root, { 'openspec/changes/feat/readiness.md': `${head('readiness', git(root, 'rev-parse', 'HEAD'), 'failed')}# Readiness\n\n- Status: BLOCKED\n` });
  commitAll(root, 'readiness failed');
  const fix = viewJson(root);
  assert.deepEqual([fix.kind, fix.agent, fix.model], ['agent', 'change-planner', 'opus']);
  assert.notEqual(fix.progress_key, v.progress_key);
  assert.notEqual(guardModule.handOffKey(fix.brief), guardModule.handOffKey(v.brief));
  assert.ok(fix.brief.includes('readiness failed at attempt 1'), fix.brief);
});

test('compozy-driver-gaps AC-5 record-outcome: with no confirmed agent hand-off, or an unknown outcome, it exits 3 and writes nothing', () => {
  const root = sonnetPlan();
  assert.equal(outcome(root, 'failure').code, 3, 'nothing was handed');
  assert.equal(existsSync(recFile(root)), false);
  confirmed(root);
  const before = readFileSync(recFile(root), 'utf8');
  for (const which of ['maybe', '', 'Failure']) assert.equal(outcome(root, which).code, 3, which);
  assert.equal(step(root, ['record-outcome', '--change', 'feat']).code, 3, 'no --outcome');
  assert.equal(readFileSync(recFile(root), 'utf8'), before, 'the record is unchanged');
  assert.equal(outcome(root, 'done').code, 0);
  assert.equal(outcome(root, 'done').code, 3, 'the stage was consumed: one outcome per hand-off');
  const record = readRec(root);
  assert.deepEqual([record.handOffs.length, record.handOffs[0].failed, record.stage], [1, false, null]);
  const gate = planChange({ have: ['requirements', 'decisions', 'proposal', 'specs', 'design', 'tasks', 'readiness', 'approval'] });
  assert.equal(outcome(gate, 'failure').code, 3, 'a plan that waits on the owner holds no agent hand-off');
});

test('compozy-driver-gaps AC-5 retry: compozy-retry after role-failed hands the stage on its table model as a first hand-off', () => {
  const root = sonnetPlan();
  const first = confirmed(root);
  outcome(root, 'failure');
  confirmed(root);
  outcome(root, 'failure');
  assert.equal(viewJson(root).kind, 'blocked');
  assert.equal(step(root, ['compozy-retry', '--change', 'feat']).code, 0);
  const record = readRec(root);
  assert.deepEqual([record.handed, record.stage, record.handOffs], [null, null, []]);
  const fresh = viewJson(root);
  assert.deepEqual([fresh.kind, fresh.model, fresh.progress_key], ['agent', 'sonnet', first.progress_key]);
});

test('compozy-driver-gaps AC-5 record: an old record with neither field reads as empty, and a field of the wrong shape is dropped', () => {
  const root = sonnetPlan();
  const file = recFile(root);
  const write = (value) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(value)); return changeLoopModule.readRunRecord(file); };
  const old = write({ version: 1, handed: { key: 'k', at: 't' }, failed: null, answers: { grill: [], approvalNotes: null, retro: null, mockup: null } });
  assert.deepEqual([old.stage, old.handOffs, old.handed.key], [null, [], 'k']);
  const odd = write({ ...emptyRec(), stage: { key: 'k', brief: 5, model: 'opus' }, handOffs: [failedHandOff('a'), { key: 5, failed: true }, { key: 'b', failed: 'yes' }, null, { key: 'c', family: null, failed: false, at: 't' }] });
  assert.equal(odd.stage, null, 'a stage with a non-string brief');
  assert.deepEqual(odd.handOffs.map((h) => [h.key, h.family, h.failed]), [['a', 'sonnet', true], ['c', null, false]]);
  const good = write({ ...emptyRec(), stage: { key: 'k', brief: 'b', model: 'opus' } });
  assert.deepEqual(good.stage, { key: 'k', brief: 'b', model: 'opus' });
});

// Invariant (AC-6, D-5, D-6): the grill view of a change on flow 2 names the triage among its helpers and asks for `[<axis>] <question>`;
// a triage answer is recorded with its source (`record-answer --source`, grill gate only) and reaches the next brief under
// `### Answered by triage`; a change on flow 1 gets the brief it always got. Layer: buildView and recordAnswer. Suite: change-loop (this file).
const TRIAGE = 'requirements-triage';
const grillProject = () => pinnedProject({ one: 1, two: 2 });
const grillView = (root, id) => JSON.parse(viewOf(root, { id }).stdout);
const answerOf = (root, id, extra) => step(root, ['record-answer', '--change', id, '--gate', 'grill', ...extra]);

test('compozy-driver-gaps AC-6 view: the grill view of a flow-2 change names the triage helper and asks for the axis, a flow-1 change names none', () => {
  const root = grillProject();
  const two = grillView(root, 'two');
  assert.deepEqual([two.kind, two.helpers.includes(TRIAGE)], ['grill', true]);
  assert.ok(two.brief.includes('as `[<axis>] <question>`'), two.brief);
  const one = grillView(root, 'one');
  assert.deepEqual([one.kind, one.helpers.includes(TRIAGE)], ['grill', false]);
  assert.ok(!one.brief.includes('[<axis>]') && !one.brief.includes('Answered by triage'), one.brief);
  assert.ok(one.brief.includes('run the first turn of the requirements grill (skill requirements-grill): read requirements.md and return the first question in English'), one.brief);
});

test('compozy-driver-gaps AC-6 record-answer: a triage answer is kept with its source and appears in the next brief under the heading', () => {
  const root = grillProject();
  const first = answerOf(root, 'two', ['--answer', 'weekly', '--question', 'How often?']);
  assert.equal(first.code, 0, first.stdout + first.stderr);
  const triaged = answerOf(root, 'two', ['--answer', 'no cron', '--question', '[scope] May it use a cron?', '--source', 'docs/adr/0007.md:12']);
  assert.equal(triaged.code, 0, triaged.stdout + triaged.stderr);
  const entries = JSON.parse(readFileSync(recFile(root, 'two'), 'utf8')).answers.grill;
  assert.deepEqual(entries.map((a) => [a.question, a.answer, a.source]), [['How often?', 'weekly', ''], ['[scope] May it use a cron?', 'no cron', 'docs/adr/0007.md:12']]);
  const { brief } = grillView(root, 'two');
  assert.ok(brief.includes('write these answers of the owner into requirements.md, 1. question: How often?; answer: weekly'), brief);
  assert.ok(brief.includes('under `### Answered by triage`: 1. [scope] May it use a cron? → no cron (source: `docs/adr/0007.md:12`)'), brief);
  assert.ok(!brief.includes('question: [scope]'), 'a triage answer is not listed among the owner\'s');
});

test('compozy-driver-gaps AC-6 record-answer: only triage answers present give only the triage group, and a flow-1 brief lists every answer as the owner\'s', () => {
  const root = grillProject();
  assert.equal(answerOf(root, 'two', ['--answer', 'yes', '--question', '[edges] Large files?', '--source', 'src/limits.md']).code, 0);
  const { brief } = grillView(root, 'two');
  assert.ok(!brief.includes('answers of the owner'), brief);
  assert.ok(brief.includes('under `### Answered by triage`: 1. [edges] Large files? → yes (source: `src/limits.md`)'), brief);
  assert.equal(answerOf(root, 'one', ['--answer', 'weekly', '--question', 'How often?']).code, 0);
  const one = grillView(root, 'one').brief;
  assert.ok(one.includes('write these answers of the owner into requirements.md, 1. question: How often?; answer: weekly; then return the next question in English'), one);
});

test('compozy-driver-gaps AC-6 record-answer: --source with any gate but grill exits 3 and writes nothing', () => {
  const root = approvalPlan();
  const refused = step(root, ['record-answer', '--change', 'feat', '--gate', 'approval', '--answer', 'drop the export', '--source', 'docs/x.md']);
  assert.equal(refused.code, 3, refused.stdout);
  assert.equal(existsSync(recFile(root)), false, 'nothing was recorded');
  const grill = planChange({ have: [] });
  const blank = step(grill, ['record-answer', '--change', 'feat', '--gate', 'grill', '--answer', 'x', '--source', '']);
  assert.equal(blank.code, 0, 'an empty source is the owner\'s answer');
  assert.equal(readRec(grill).answers.grill[0].source, '');
});

test('compozy-driver-gaps AC-6 record: a grill entry with a source keeps it, one without reads with an empty source', () => {
  const root = planChange({ have: [] });
  const file = recFile(root);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...emptyRec(), answers: { grill: [{ question: 'q', answer: 'a', source: 'p.md:1', at: 't' }, { question: 'r', answer: 'b', at: 't' }, { question: 's', answer: 'c', source: 5, at: 't' }], approvalNotes: null, retro: null, mockup: null } }));
  assert.deepEqual(changeLoopModule.readRunRecord(file).answers.grill.map((a) => a.source), ['p.md:1', '', '']);
});
