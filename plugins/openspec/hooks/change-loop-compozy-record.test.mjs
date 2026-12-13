// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs
// slow-files-split-2: part 2 of 3 of change-loop-compozy.test.mjs, split at its section headings: the record steps (D-4), the record steps under a handed key. The other parts are change-loop-compozy.test.mjs and change-loop-compozy-triage.test.mjs; what they share is in test-fixtures.mjs, change-loop-fixtures.mjs and change-loop-compozy-fixtures.mjs.
// The header of the file before the split: change-coordinator, part 2 of 3 (suite-speed D-11; the others are change-loop.test.mjs and change-loop-remote.test.mjs): the command and the wiring, the skill and the documents, the field-fixes, stage-roles, the compozy driver's view and record steps, and the triage as flow version 2. What the three parts share is in change-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync, utimesSync, chmodSync, statSync, realpathSync, symlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { tmpFolder, tmpRoot } from './test-tmp.mjs';
import { gitRepo, put, commitAll, git, pm, writeRetro, retroMd, proposal, cleanEnvLoop as cleanEnv, head, planChange, actionOf } from './test-fixtures.mjs';
import { approvalState } from './deliver-check.mjs';
import { makeOpenspec } from './flow-check.mjs';
import * as DC from './deliver-check.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { render, main } from './change-loop.mjs';
import { HERE, check, deliveredChange, IDENT } from './change-loop-fixtures.mjs';
import {
  ADR_FOLDER, adrRecord, adrChange, treeOf, emptyRec, rec, recFile, viewOf, readRec, approvalPlan, confirmRun, step,
} from './change-loop-compozy-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, fakeGitEnv, afterChild } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---------------------------------------------------------------- the record steps (D-4)

// A run-step starts the step's command as a child process: the child gets the fake's repositories, and what it changed is read back after it.
const stepChild = (cwd, argv) => {
  try {
    return step(cwd, argv, { env: fakeGitEnv(cleanEnv) });
  } finally {
    afterChild();
  }
};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const changeFile = (root, f) => join(root, 'openspec', 'changes', 'feat', f);

test('change-loop compozy record-approval: it writes approval.md in the form of the ship-change row, and approvalState reads it back as ok', () => {
  const root = approvalPlan();
  const r = step(root, ['record-approval', '--change', 'feat', '--words', 'Looks good, go ahead']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const text = readFileSync(changeFile(root, 'approval.md'), 'utf8');
  const sha = git(root, 'rev-parse', 'HEAD').trim();
  const readiness = approvalState(join(root, 'openspec', 'changes', 'feat')).readiness;
  const plan = DC.planDigest?.(join(root, 'openspec', 'changes', 'feat'));
  assert.equal(text, `<!-- devkit-stage approval result=passed attempt=1 commit=${sha} -->\n# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: ${readiness}\n- Plan: ${plan}\n- Date: ${today()}\n- Owner's words: "\`Looks good, go ahead\`"\n`);
  assert.equal(approvalState(join(root, 'openspec', 'changes', 'feat')).ok, true);
  assert.deepEqual(['view', 'approval'].length, 2);
});

// An approval.md of attempt 2, older than readiness.md: the checker finds it stale and asks again.
const staleApproval = (root) => {
  put(root, { 'openspec/changes/feat/approval.md': '<!-- devkit-stage approval result=passed attempt=2 commit=none -->\n# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: sha256:000000000000\n- Date: 2026-01-01\n- Owner\'s words: "`old`"\n' });
  utimesSync(changeFile(root, 'approval.md'), 1, 1);
};
const approve = (root, words) => step(root, ['record-approval', '--change', 'feat', '--words', words]);
const ownerLine = (root) => readFileSync(changeFile(root, 'approval.md'), 'utf8').split('\n').find((l) => l.startsWith('- Owner\'s words: '));
const ownerLineOf = (words) => `- Owner's words: "\`${words}\`"`;

// Invariant: record-approval refuses words over WORDS_MAX after collapsing and writes nothing; 200 or fewer are written whole. Layer: recordApproval through main, on the fake git. Suite: change-loop-compozy-record.
test('approval-words-cut AC-2 record-approval: words of 200 characters are written whole, and a replaced approval raises the attempt', () => {
  const root = approvalPlan();
  staleApproval(root);
  const r = approve(root, 'x'.repeat(200));
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(readFileSync(changeFile(root, 'approval.md'), 'utf8').split('\n')[0], /attempt=3 /, 'one more than the replaced header');
  assert.equal(ownerLine(root), ownerLineOf('x'.repeat(200)));
});

// Invariant: record-approval refuses words over WORDS_MAX after collapsing and writes nothing; 200 or fewer are written whole. Layer: recordApproval through main, on the fake git. Suite: change-loop-compozy-record.
test('approval-words-cut AC-1 record-approval: words of 201 characters are refused naming 200 and 201, and approval.md and the run record stay as they were', () => {
  const root = approvalPlan();
  const record = () => (existsSync(recFile(root)) ? readFileSync(recFile(root), 'utf8') : null);
  const before = record();
  const r = approve(root, 'x'.repeat(201));
  assert.equal(r.code, 3, r.stdout + r.stderr);
  for (const [name, text] of [['error', JSON.parse(r.stdout).error], ['stderr', r.stderr]]) {
    assert.match(text, /\b200\b/, `${name} names the limit`);
    assert.match(text, /\b201\b/, `${name} names the length`);
  }
  assert.equal(existsSync(changeFile(root, 'approval.md')), false, 'no approval.md');
  assert.equal(record(), before, 'the run record is absent or unchanged');

  const replaced = approvalPlan();
  staleApproval(replaced);
  const old = readFileSync(changeFile(replaced, 'approval.md'), 'utf8');
  assert.equal(approve(replaced, 'x'.repeat(201)).code, 3);
  assert.equal(readFileSync(changeFile(replaced, 'approval.md'), 'utf8'), old, 'byte for byte');
});

// Invariant: record-approval refuses words over WORDS_MAX after collapsing and writes nothing; 200 or fewer are written whole. Layer: recordApproval through main, on the fake git. Suite: change-loop-compozy-record.
test('approval-words-cut AC-2 record-approval: a call after a refused longer one is accepted', () => {
  const root = approvalPlan();
  assert.equal(approve(root, 'x'.repeat(201)).code, 3);
  const r = approve(root, 'go ahead');
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(ownerLine(root), ownerLineOf('go ahead'));
});

// Invariant: record-approval refuses words over WORDS_MAX after collapsing and writes nothing; 200 or fewer are written whole. Layer: recordApproval through main, on the fake git. Suite: change-loop-compozy-record.
test('approval-words-cut AC-1 AC-2 record-approval: the length is counted after white space is collapsed and trimmed', () => {
  const root = approvalPlan();
  const r = approve(root, `  ${'x'.repeat(100)}\n\n   ${'x'.repeat(99)}  `);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(ownerLine(root), ownerLineOf(`${'x'.repeat(100)} ${'x'.repeat(99)}`));
  const over = approve(approvalPlan(), `${'x'.repeat(100)}\n\n${'x'.repeat(100)}`);
  assert.equal(over.code, 3, over.stdout + over.stderr);
  const pairs = approve(approvalPlan(), '\u{1F600}'.repeat(101));
  assert.equal(pairs.code, 3, `101 characters of two UTF-16 units each are 202 units:\n${pairs.stdout}${pairs.stderr}`);
});

test('change-loop compozy record-approval: refused while the readiness review is due, with approval.md absent or unchanged', () => {
  const due = planChange({ have: ['requirements', 'proposal', 'specs', 'design', 'tasks'] });
  const r = step(due, ['record-approval', '--change', 'feat', '--words', 'go']);
  assert.equal(r.code, 3, r.stdout);
  assert.equal(existsSync(changeFile(due, 'approval.md')), false, 'no approval.md');
  const stale = planChange({ have: ['requirements', 'proposal', 'specs', 'design', 'tasks'] });
  const old = '<!-- devkit-stage approval result=passed attempt=1 commit=none -->\n# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: sha256:000000000000\n- Date: 2026-01-01\n- Owner\'s words: "`old`"\n';
  put(stale, { 'openspec/changes/feat/approval.md': old });
  assert.equal(step(stale, ['record-approval', '--change', 'feat', '--words', 'go']).code, 3);
  assert.equal(readFileSync(changeFile(stale, 'approval.md'), 'utf8'), old, 'byte for byte');
});

// lite-plan-approval-loose-ends-nits AC-3. Invariant: `record-approval` on a change read by readiness (`changeApproval`'s kind 'readiness') writes nothing when
// readiness.md is absent, even when the loop asks the approval (ADR 0052 decision 3's other side: only the short script's approval needs no readiness.md).
// Layer: the loop's record steps (`recordApproval`). Suite: change-loop-compozy-record. The openspec runner reports the readiness artifact as skipped, so the
// loop asks the approval with no readiness.md on disk.
test('lite-plan-approval-loose-ends-nits AC-3 record-approval: a full-script approval asked with no readiness.md is refused and writes no approval.md', () => {
  const root = planChange({ have: ['requirements', 'proposal', 'specs', 'design', 'tasks'] });
  const real = makeOpenspec(root, cleanEnv);
  const openspec = (args) => {
    const r = real(args);
    if (args[0] !== 'status') return r;
    const j = JSON.parse(r.stdout);
    for (const a of j.artifacts ?? []) if (a.id === 'readiness') a.status = 'skipped';
    return { ...r, stdout: JSON.stringify(j) };
  };
  openspec.cli = real.cli;
  assert.equal(DC.changeApproval(root, join(root, 'openspec', 'changes', 'feat')).kind, 'readiness');
  const view = JSON.parse(viewOf(root, { openspec }).stdout);
  assert.deepEqual([view.kind, view.stage], ['approval', 'approval'], 'the run asks the approval');
  const before = treeOf(root);
  const r = main(['record-approval', '--change', 'feat', '--words', 'go', '--lang', 'en'], { cwd: root, env: cleanEnv, openspec });
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /the plan has no readiness\.md to approve/);
  assert.equal(existsSync(changeFile(root, 'approval.md')), false, 'no approval.md');
  assert.deepEqual(treeOf(root), before, 'nothing written');
});

// lite-plan-approval T9 (D-7). Invariant (AC-3, AC-6): on a `devkit-lite` change that follows flow version 3 the CompozyOS record steps treat the approval as the full
// script's, with the plan digest and no readiness: `record-approval` writes approval.md without a `- Readiness:` line and approvalState (byPlan) reads it as ok,
// `record-answer --gate approval` sets the notes the planner revises from, and `accept-decisions` accepts the listed records after a current approval and refuses
// with the plan's reason otherwise. Layer: the loop's record steps (`recordApproval`, `approvalText`, `acceptDecisions`). Suite: change-loop-compozy-record.
const LITE_DIR = 'openspec/changes/feat';
function liteApprovalPlan({ approval = null, records = {}, noted = false } = {}) {
  const root = gitRepo({ config: `schema: devkit-lite\n${noted ? 'devkit:\n  release_tag: package.json\n' : ''}`, files: { 'package.json': '{ "name": "x", "version": "1.0.0" }\n' } });
  const c0 = git(root, 'rev-parse', 'HEAD');
  const listed = Object.keys(records);
  put(root, {
    [`${LITE_DIR}/.openspec.yaml`]: 'schema: devkit-lite\nx-devkit-flow: 3\n',
    [`${LITE_DIR}/requirements.md`]: `${head('requirements', c0)}# requirements\n`,
    [`${LITE_DIR}/proposal.md`]: `${head('proposal', c0)}# proposal\n`,
    [`${LITE_DIR}/specs/s/spec.md`]: `${head('specs', c0)}# specs\n`,
    [`${LITE_DIR}/tasks.md`]: `${head('tasks', c0)}# Tasks\n\n- [ ] 1.1 a\n`,
    ...(listed.length ? { [`${LITE_DIR}/decisions.md`]: `# Decisions\n\n${listed.map((p) => `- ADR: \`${p}\` — a record`).join('\n')}\n` } : {}),
    ...(noted ? { [`${LITE_DIR}/release.md`]: '# Release note\n\npacks: []\n' } : {}),
    ...records,
  });
  commitAll(root, 'change files');
  const dir = join(root, LITE_DIR);
  if (approval !== null) {
    const plan = approval === 'current' ? DC.planDigest(dir) : 'sha256:000000000000';
    put(root, { [`${LITE_DIR}/approval.md`]: `${head('approval', c0)}# Plan approval: feat\n\n- Status: APPROVED\n- Plan: ${plan}\n- Date: 2026-12-06\n- Owner's words: "go"\n` });
  }
  return { root, dir };
}
const ADR_PATH = `${ADR_FOLDER}/0001-a.md`;

test('lite-plan-approval T9 record-approval: a flow 3 lite change gets approval.md with the plan digest and no readiness line, read back as ok by plan', () => {
  const { root, dir } = liteApprovalPlan();
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'approval');
  const r = step(root, ['record-approval', '--change', 'feat', '--words', 'Looks good, go ahead']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const sha = git(root, 'rev-parse', 'HEAD').trim();
  assert.equal(readFileSync(join(dir, 'approval.md'), 'utf8'), `<!-- devkit-stage approval result=passed attempt=1 commit=${sha} -->\n# Plan approval: feat\n\n- Status: APPROVED\n- Plan: ${DC.planDigest(dir)}\n- Date: ${today()}\n- Owner's words: "\`Looks good, go ahead\`"\n`);
  assert.equal(approvalState(dir, { byPlan: true }).ok, true);
  assert.doesNotMatch(readFileSync(join(dir, 'approval.md'), 'utf8'), /Readiness/);
  const again = step(root, ['record-approval', '--change', 'feat', '--words', 'x']);
  assert.equal(again.code, 3, 'the run no longer asks for the approval');
});

test('lite-plan-approval T9 record-approval: a project that names a release note gets its hash recorded beside the plan, and a replaced approval raises the attempt', () => {
  const { root, dir } = liteApprovalPlan({ noted: true, approval: 'stale' });
  utimesSync(join(dir, 'approval.md'), 1, 1);
  const r = step(root, ['record-approval', '--change', 'feat', '--words', 'go']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const text = readFileSync(join(dir, 'approval.md'), 'utf8');
  assert.match(text.split('\n')[0], /attempt=2 /, 'one more than the replaced header');
  assert.match(text, new RegExp(`\\n- Status: APPROVED\\n- Plan: ${DC.planDigest(dir)}\\n- Release note: ${DC.releaseNoteHash(dir)}\\n- Date: `));
  assert.equal(approvalState(dir, { byPlan: true }).ok, true);
});

test('lite-plan-approval T9 record-answer: the owner\'s notes on a flow 3 lite plan are recorded and the planner revises from them', () => {
  const { root } = liteApprovalPlan();
  assert.equal(step(root, ['record-answer', '--change', 'feat', '--gate', 'approval', '--answer', 'drop the export']).code, 0);
  assert.equal(readRec(root).answers.approvalNotes, 'drop the export');
  const view = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([view.kind, view.agent], ['agent', 'change-planner']);
});

test('lite-plan-approval T9 accept-decisions: a current plan approval accepts the listed records; no approval or a stale one refuses with the plan\'s reason and changes no file', () => {
  const records = { [ADR_PATH]: adrRecord('Status: proposed') };
  const ok = liteApprovalPlan({ approval: 'current', records });
  const done = step(ok.root, ['accept-decisions', 'feat', '--approved-by', 'owner']);
  assert.equal(done.code, 0, done.stdout + done.stderr);
  assert.match(readFileSync(join(ok.root, ADR_PATH), 'utf8'), /Status: accepted/i);
  for (const [label, approval, reason] of [['none', null, 'no recorded owner approval'], ['stale', 'stale', 'plan changed after approval']]) {
    const t = liteApprovalPlan({ approval, records });
    const before = treeOf(t.root);
    const r = step(t.root, ['accept-decisions', 'feat', '--approved-by', 'owner']);
    assert.equal(r.code, 3, label);
    assert.match(r.stdout + r.stderr, new RegExp(reason), label);
    assert.equal(treeOf(t.root), before, `${label}: no file changed`);
  }
});

test('change-loop compozy record-answer: a grill answer is appended while the grill is on, refused for another gate, and the record is kept', () => {
  const root = planChange({ have: [] });
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'grill');
  const one = step(root, ['record-answer', '--change', 'feat', '--gate', 'grill', '--answer', 'The admins', '--question', 'Who uses it?']);
  assert.equal(one.code, 0, one.stdout + one.stderr);
  const two = step(root, ['record-answer', '--change', 'feat', '--gate', 'grill', '--answer', 'Weekly']);
  assert.equal(two.code, 0);
  assert.deepEqual(readRec(root).answers.grill.map((a) => [a.question, a.answer]), [['Who uses it?', 'The admins'], ['', 'Weekly']]);
  const before = readFileSync(recFile(root), 'utf8');
  for (const gate of ['approval', 'retro']) {
    assert.equal(step(root, ['record-answer', '--change', 'feat', '--gate', gate, '--answer', 'x']).code, 3, gate);
  }
  assert.equal(step(root, ['record-answer', '--change', 'feat', '--gate', 'nonsense', '--answer', 'x']).code, 3);
  assert.equal(readFileSync(recFile(root), 'utf8'), before, 'the record is unchanged');
});

test('change-loop compozy record-answer: a grill answer is refused while the view is the plan approval, and the notes of the approval are set', () => {
  const root = approvalPlan();
  const refused = step(root, ['record-answer', '--change', 'feat', '--gate', 'grill', '--answer', 'x']);
  assert.equal(refused.code, 3);
  assert.equal(existsSync(recFile(root)), false, 'nothing was recorded');
  assert.equal(step(root, ['record-answer', '--change', 'feat', '--gate', 'approval', '--answer', 'drop the export']).code, 0);
  assert.equal(readRec(root).answers.approvalNotes, 'drop the export');
  const view = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([view.kind, view.agent], ['agent', 'change-planner']);
  assert.equal(step(root, ['record-answer', '--change', 'feat', '--gate', 'approval', '--answer', 'again']).code, 3, 'the planner revises now: no second answer');
});

test('change-loop compozy record-answer: the retro answer is set by applyAnswer, as the other two gates are', () => {
  const apply = changeLoopModule.applyAnswer;
  const base = rec();
  assert.equal(apply(base, 'retro', { answer: '1: approve', at: 'now' }).answers.retro, '1: approve');
  assert.equal(apply(base, 'approval', { answer: 'notes', at: 'now' }).answers.approvalNotes, 'notes');
  assert.deepEqual(apply(base, 'grill', { answer: 'a', question: 'q', at: 'now' }).answers.grill, [{ question: 'q', answer: 'a', source: '', at: 'now' }]);
  assert.deepEqual(apply(base, 'grill', { answer: 'a', question: 'q', source: 'docs/adr/0001.md:3', at: 'now' }).answers.grill, [{ question: 'q', answer: 'a', source: 'docs/adr/0001.md:3', at: 'now' }]);
  assert.deepEqual(base, emptyRec(), 'the given record is not changed');
});

// A change at the mock-up: the grill flagged a screen, the mock-up is drawn and waits for the owner.
function mockupChange() {
  const root = gitRepo({ config: 'schema: devkit\n' });
  const c0 = git(root, 'rev-parse', 'HEAD').trim();
  put(root, {
    'openspec/changes/feat/.openspec.yaml': 'schema: devkit\n',
    'openspec/changes/feat/requirements.md': `${head('requirements', c0)}# Requirements\n\n- Classification: script=devkit flags=[ui]\n`,
    'openspec/changes/feat/mockup.md': `${head('mockup', c0, 'pending')}# Mock-up\n\n- mock/screen.html\n`,
  });
  commitAll(root, 'a drawn mock-up');
  return root;
}

test('change-loop compozy record-mockup: approve writes the passed header, the approval section, and the record keeps the words', () => {
  const root = mockupChange();
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'mockup');
  const r = step(root, ['record-mockup', '--change', 'feat', '--decision', 'approve', '--words', 'looks right, keep the filters']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const sha = git(root, 'rev-parse', 'HEAD').trim();
  const text = readFileSync(changeFile(root, 'mockup.md'), 'utf8');
  assert.equal(text.split('\n')[0], `<!-- devkit-stage mockup result=passed attempt=1 commit=${sha} -->`);
  assert.ok(text.endsWith(`\n## Owner's approval\n\n- Date: ${today()}\n- Owner's words: "looks right, keep the filters"\n`), text);
  assert.ok(text.includes('# Mock-up') && text.includes('mock/screen.html'), 'the rest of the file is kept');
  assert.equal(readRec(root).answers.mockup, 'looks right, keep the filters');
  const flow = spawnNodeSync(process.execPath, [join(HERE, 'flow-check.mjs'), 'feat', '--json'], { cwd: root, env: cleanEnv, encoding: 'utf8' });
  const mock = JSON.parse(flow.stdout).stages.find((x) => x.id === 'mockup');
  assert.equal(mock.state, 'passed', flow.stdout + flow.stderr);
  const view = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([view.kind, view.agent, view.progress_key], ['coordinator', 'change-coordinator', 'mockup-facts/feat'], 'the facts go to the coordinator next');
});

test('change-loop compozy record-mockup: changes writes the failed header and the notes, the record keeps nothing, and the designer is handed the notes', () => {
  const root = mockupChange();
  const r = step(root, ['record-mockup', '--change', 'feat', '--decision', 'changes', '--words', 'make the table wider']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const text = readFileSync(changeFile(root, 'mockup.md'), 'utf8');
  assert.match(text.split('\n')[0], /^<!-- devkit-stage mockup result=failed attempt=1 commit=[0-9a-f]{40} -->$/);
  assert.ok(text.endsWith('\n## Owner\'s notes (attempt 1)\n\nmake the table wider\n'), text);
  assert.equal(existsSync(recFile(root)) ? readRec(root).answers.mockup : null, null, 'no words recorded');
  const view = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([view.kind, view.agent], ['agent', 'screen-designer']);
  assert.ok(view.brief.includes('the owner asked for changes at attempt 1'), view.brief);
});

test('change-loop compozy record-mockup: words over 200 characters are cut, and an unknown decision is refused', () => {
  const root = mockupChange();
  const bad = step(root, ['record-mockup', '--change', 'feat', '--decision', 'maybe', '--words', 'x']);
  assert.equal(bad.code, 3);
  assert.match(readFileSync(changeFile(root, 'mockup.md'), 'utf8'), /result=pending/, 'unchanged');
  assert.equal(step(root, ['record-mockup', '--change', 'feat', '--decision', 'approve', '--words', 'y'.repeat(250)]).code, 0);
  const text = readFileSync(changeFile(root, 'mockup.md'), 'utf8');
  assert.ok(text.includes(`"${'y'.repeat(200)}"`) && !text.includes('y'.repeat(201)));
});

test('change-loop compozy record-mockup: refused while the view is the plan approval, and when mockup.md has no valid header', () => {
  const approval = approvalPlan();
  put(approval, { 'openspec/changes/feat/mockup.md': '# Mock-up\n' });
  const before = readFileSync(changeFile(approval, 'mockup.md'), 'utf8');
  assert.equal(step(approval, ['record-mockup', '--change', 'feat', '--decision', 'approve', '--words', 'ok']).code, 3);
  assert.equal(readFileSync(changeFile(approval, 'mockup.md'), 'utf8'), before, 'byte for byte');
  const root = mockupChange();
  for (const first of ['# Mock-up\n', '<!-- devkit-stage mockup result=maybe attempt=1 commit=none -->\n# Mock-up\n', '<!-- devkit-stage design result=passed attempt=1 commit=none -->\n# Mock-up\n']) {
    put(root, { 'openspec/changes/feat/mockup.md': first });
    const r = step(root, ['record-mockup', '--change', 'feat', '--decision', 'approve', '--words', 'ok']);
    assert.equal(r.code, 3, first);
    assert.equal(readFileSync(changeFile(root, 'mockup.md'), 'utf8'), first, `unchanged: ${first}`);
  }
});

// A change on the short script at the plan, right after the owner's approval of a plan that lists decision records.
const proposedRecords = () => adrChange({ records: { [`${ADR_FOLDER}/0001-a.md`]: adrRecord('Status: proposed') } });
const stuckRecords = () => adrChange({ records: { [`${ADR_FOLDER}/0001-a.md`]: adrRecord('Status: proposed') }, listed: [`${ADR_FOLDER}/0001-a.md`, `${ADR_FOLDER}/0002-none.md`] });

test('change-loop compozy run-step: a command step runs the checker\'s argv in the root, and a success clears a recorded failure', () => {
  const root = proposedRecords();
  const view = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([view.kind, view.step], ['command', 'accept-decisions'], JSON.stringify(view));
  put(root, { '.git/devkit-compozy/feat.json': JSON.stringify({ ...emptyRec(), failed: { key: 'old/key', reply: 'earlier', at: 't' } }) });
  const r = stepChild(root, ['run-step', '--change', 'feat']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(readFileSync(join(root, ADR_FOLDER, '0001-a.md'), 'utf8'), /Status: accepted/i);
  assert.equal(readRec(root).failed, null);
});

test('change-loop compozy run-step: a refused command changes no file, records its own reply as the failure and exits 1', () => {
  const root = stuckRecords();
  const before = treeOf(root);
  const view = JSON.parse(viewOf(root).stdout);
  assert.equal(view.kind, 'command');
  const r = stepChild(root, ['run-step', '--change', 'feat']);
  assert.equal(r.code, 1, r.stdout + r.stderr);
  assert.equal(treeOf(root).replace(/"[^"]*devkit-compozy[^"]*":"[^"]*",?/g, ''), before.replace(/"[^"]*devkit-compozy[^"]*":"[^"]*",?/g, ''), 'no listed file changed');
  const failed = readRec(root).failed;
  assert.equal(failed.key, view.progress_key);
  assert.match(failed.reply, /decision records could not be marked accepted/);
  assert.match(failed.reply, /0002-none\.md/, 'it names the file');
  const next1 = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([next1.kind, next1.question], ['blocked', failed.reply], 'the next turn asks the owner with the command\'s own reply');
  assert.equal(step(root, ['compozy-retry', '--change', 'feat']).code, 0);
  assert.deepEqual(readRec(root).failed, null);
  assert.equal(readRec(root).handed, null);
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'command', 'retry hands the command again');
});

test('change-loop compozy run-step: refused while the view is not a command, running nothing', () => {
  const root = planChange({ have: ['requirements'] });
  const r = step(root, ['run-step', '--change', 'feat']);
  assert.equal(r.code, 3);
  assert.equal(existsSync(recFile(root)), false);
});

test('change-loop compozy run-step: a command with no JSON on a non-zero exit records the role-failed reply', () => {
  const out = changeLoopModule.runViewCommand(['node', '-e', 'process.stderr.write("boom"); process.exit(4)'], { cwd: tmpRoot(), lang: 'en', id: 'feat', stageTitle: 'Proposal' });
  assert.equal(out.ok, false);
  assert.equal(out.reply, render('en', 'blocked', { id: 'feat', why: 'role-failed', stage: 'Proposal' }));
  const json = changeLoopModule.runViewCommand(['node', '-e', 'console.log(JSON.stringify({reply:"its own words"})); process.exit(3)'], { cwd: tmpRoot(), lang: 'en', id: 'feat', stageTitle: 'Proposal' });
  assert.deepEqual([json.ok, json.reply], [false, 'its own words']);
  assert.equal(changeLoopModule.runViewCommand(['node', '-e', '0'], { cwd: tmpRoot(), lang: 'en', id: 'feat', stageTitle: 'x' }).ok, true);
});

test('change-loop compozy run-step: switch-script runs the script subcommand and exits 0', () => {
  const root = gitRepo({ config: 'schema: devkit\n' });
  const c0 = git(root, 'rev-parse', 'HEAD').trim();
  put(root, {
    'openspec/changes/feat/.openspec.yaml': 'schema: devkit-lite\n',
    'openspec/changes/feat/requirements.md': `${head('requirements', c0)}# Requirements\n\n- Classification: script=devkit-lite flags=[architecture]\n`,
  });
  commitAll(root, 'a flagged short change');
  const view = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([view.kind, view.step], ['command', 'switch-script'], JSON.stringify(view));
  const r = stepChild(root, ['run-step', '--change', 'feat']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(readFileSync(changeFile(root, '.openspec.yaml'), 'utf8'), /^schema: devkit$/m);
});

// A change whose delivery checker hands the gate: a short-script change with its code done and its gate task open.
// `files` (an object, or a function of the worktree path) is committed with tasks.md: the scripts a gate part runs.
function gateChange(command, files = {}) {
  const { t, wt, env } = deliveredChange({ checks: [check('build', 'pass')], mergeable: 'MERGEABLE' });
  const sha = git(wt, 'rev-parse', 'HEAD').trim();
  put(wt, { ...(typeof files === 'function' ? files(wt) : files), 'openspec/changes/feat/tasks.md': `${head('tasks', sha)}# Tasks\n\n## 1. First\n- [x] 1.1 code\n- [ ] 1.2 Gate: \`${command}\` green\n` });
  commitAll(wt, 'an open gate');
  return { t, wt, env };
}

test('change-loop compozy run-gate: the gate runs part by part in the root and a green one ticks its task', () => {
  const { wt, env } = gateChange('true && true');
  const view = JSON.parse(viewOf(wt, { env }).stdout);
  assert.deepEqual([view.kind, view.step], ['gate', 'gate'], JSON.stringify(view));
  const r = step(wt, ['run-gate', '--change', 'feat'], { env });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(readFileSync(join(wt, 'openspec', 'changes', 'feat', 'tasks.md'), 'utf8'), /- \[x\] 1\.2 Gate:/);
});

test('change-loop compozy run-gate: a red part exits 1 and ticks nothing, and it refuses when the view is not the gate', () => {
  const { t, wt, env } = gateChange('true && false && true');
  const before = readFileSync(join(wt, 'openspec', 'changes', 'feat', 'tasks.md'), 'utf8');
  const red = step(wt, ['run-gate', '--change', 'feat'], { env });
  assert.equal(red.code, 1, red.stdout);
  assert.equal(readFileSync(join(wt, 'openspec', 'changes', 'feat', 'tasks.md'), 'utf8'), before);
  const elsewhere = planChange({ have: ['requirements'] });
  assert.equal(step(elsewhere, ['run-gate', '--change', 'feat']).code, 3);
  assert.ok(t);
});

// ---------------------------------------------------------------- the record steps under a handed key (task 4.11)

// `confirm` records the key of the step just handed, and the record step then runs with nothing changed yet: the record holds the
// key of the very step under test. The record steps must compute the step they check without that key as `--after`.
const handedAs = (cwd, view, over = {}) => {
  const file = changeLoopModule.runRecordPath(cwd, 'feat');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(rec({ handed: { key: view.progress_key, at: 't' }, ...over })));
  return file;
};
const tasksOf = (root) => readFileSync(join(root, 'openspec', 'changes', 'feat', 'tasks.md'), 'utf8');

test('change-loop compozy handed key: run-gate runs the gate and ticks its task when the record holds the key of the gate', () => {
  const { wt, env } = gateChange('true && true');
  const view = JSON.parse(viewOf(wt, { env }).stdout);
  assert.equal(view.kind, 'gate');
  handedAs(wt, view);
  const r = step(wt, ['run-gate', '--change', 'feat'], { env });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).green, true);
  assert.match(tasksOf(wt), /- \[x\] 1\.2 Gate:/);
});

test('change-loop compozy handed key: a red run-gate still exits 1 with the part that failed and the output tail, and ticks nothing', () => {
  const { wt, env } = gateChange('true && echo tail-line; false');
  const view = JSON.parse(viewOf(wt, { env }).stdout);
  assert.equal(view.kind, 'gate');
  handedAs(wt, view);
  const before = tasksOf(wt);
  const r = step(wt, ['run-gate', '--change', 'feat'], { env });
  assert.equal(r.code, 1, r.stdout + r.stderr);
  const body = JSON.parse(r.stdout);
  assert.deepEqual([body.green, body.task, body.failed, body.output], [false, '1.2', 'echo tail-line; false', 'tail-line']);
  assert.equal(tasksOf(wt), before, 'nothing ticked');
});

test('change-loop compozy handed key: confirm records the gate as handed, and run-gate then runs it, as the live run does', () => {
  const { wt, env } = gateChange('true');
  const view = JSON.parse(viewOf(wt, { env }).stdout);
  const ok = confirmRun(wt, view, { env });
  assert.equal(ok.code, 0, ok.stdout + ok.stderr);
  const file = changeLoopModule.runRecordPath(wt, 'feat');
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).handed.key, view.progress_key);
  const r = step(wt, ['run-gate', '--change', 'feat'], { env });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(tasksOf(wt), /- \[x\] 1\.2 Gate:/);
});

test('change-loop compozy handed key: run-step runs the command of the step the record holds the key of', () => {
  const root = proposedRecords();
  const view = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([view.kind, view.step], ['command', 'accept-decisions']);
  handedAs(root, view);
  const r = stepChild(root, ['run-step', '--change', 'feat']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(readFileSync(join(root, ADR_FOLDER, '0001-a.md'), 'utf8'), /Status: accepted/i);
});

// Invariant (AC-7, D-6): the only CompozyOS writer of approval.md is the owner's answer, so run-step takes the owner's form.
test('delivered-change-release-asked-again AC-7 CompozyOS: run-step on accept-decisions runs the owner\'s form and approval.md gains "- Approved by: the owner"', () => {
  const root = proposedRecords();
  const view = JSON.parse(viewOf(root).stdout);
  assert.deepEqual([view.kind, view.step], ['command', 'accept-decisions']);
  handedAs(root, view);
  const r = stepChild(root, ['run-step', '--change', 'feat']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const approval = readFileSync(changeFile(root, 'approval.md'), 'utf8');
  assert.equal(approval.split('\n').filter((l) => l === '- Approved by: the owner').length, 1, approval);
  assert.match(readFileSync(join(root, ADR_FOLDER, '0001-a.md'), 'utf8'), /Status: accepted/i);
});

test('change-loop compozy handed key: record-approval writes approval.md when the record holds the key of the approval', () => {
  const root = approvalPlan();
  const view = JSON.parse(viewOf(root).stdout);
  assert.equal(view.kind, 'approval');
  handedAs(root, view);
  const r = step(root, ['record-approval', '--change', 'feat', '--words', 'go ahead']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(approvalState(join(root, 'openspec', 'changes', 'feat')).ok, true);
});

test('change-loop compozy handed key: record-mockup writes mockup.md when the record holds the key of the mock-up', () => {
  const root = mockupChange();
  const view = JSON.parse(viewOf(root).stdout);
  assert.equal(view.kind, 'mockup');
  handedAs(root, view);
  const r = step(root, ['record-mockup', '--change', 'feat', '--decision', 'approve', '--words', 'looks right']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(readFileSync(changeFile(root, 'mockup.md'), 'utf8'), /result=passed/);
});

test('change-loop compozy handed key: record-answer writes a grill answer when the record holds the key of the grill', () => {
  const root = planChange({ have: [] });
  const view = JSON.parse(viewOf(root).stdout);
  assert.equal(view.kind, 'grill');
  handedAs(root, view);
  const r = step(root, ['record-answer', '--change', 'feat', '--gate', 'grill', '--answer', 'The admins', '--question', 'Who uses it?']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(readRec(root).answers.grill.map((a) => [a.question, a.answer]), [['Who uses it?', 'The admins']]);
});

test('change-loop compozy handed key: record-answer writes the retro answers when the record holds the key of the retro', () => {
  const t = pm();
  const at = (f) => join(t.root, 'openspec', 'changes', 'feat', f);
  const staged = (stage, body) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=none -->\n${body}`;
  put(t.root, { // a change of the current script, every stage passed: the merged change waits for its retro answers
    'openspec/changes/feat/requirements.md': staged('requirements', '# Requirements\n'),
    'openspec/changes/feat/proposal.md': staged('proposal', readFileSync(at('proposal.md'), 'utf8')),
    'openspec/changes/feat/specs/s/spec.md': staged('specs', '# Spec\n'),
    'openspec/changes/feat/tasks.md': staged('tasks', readFileSync(at('tasks.md'), 'utf8')),
    'openspec/changes/feat/review.md': staged('review', 'Consensus: PASS (round 1/2)\n\n# Review\n'),
    'openspec/changes/feat/evidence.md': staged('evidence', 'Commit: none\n\n# Evidence\n'),
  });
  commitAll(t.root, 'a staged change');
  writeRetro(t, retroMd(proposal(['CONTRIBUTING.md'])));
  const view = JSON.parse(viewOf(t.root, { env: t.env }).stdout);
  assert.equal(view.kind, 'retro-answers', JSON.stringify(view));
  handedAs(t.root, view);
  const r = step(t.root, ['record-answer', '--change', 'feat', '--gate', 'retro', '--answer', '1: approve'], { env: t.env });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(JSON.parse(readFileSync(changeLoopModule.runRecordPath(t.root, 'feat'), 'utf8')).answers.retro, '1: approve');
});

test('change-loop compozy handed key: next --view compozy with the key of the gate and nothing changed is still blocked with no-progress', () => {
  const { wt, env } = gateChange('true');
  const view = JSON.parse(viewOf(wt, { env }).stdout);
  handedAs(wt, view);
  const again = JSON.parse(viewOf(wt, { env }).stdout);
  assert.deepEqual([again.kind, again.progress_key], ['blocked', `end/blocked/no-progress/${view.stage}`]);
});

test('change-loop compozy handed key: confirm still refuses a view that differs from the guarded one, and records nothing', () => {
  const { wt, env } = gateChange('true');
  const view = JSON.parse(viewOf(wt, { env }).stdout);
  const file = handedAs(wt, view);
  const before = readFileSync(file, 'utf8');
  const r = confirmRun(wt, view, { env });
  assert.equal(r.code, 1, 'the gate view is not the current view: the checker says no-progress');
  assert.deepEqual([JSON.parse(r.stdout).kind, JSON.parse(r.stdout).progress_key], ['blocked', `end/blocked/no-progress/${view.stage}`]);
  assert.equal(readFileSync(file, 'utf8'), before, 'the record is left as it was');
});

test('change-loop compozy retry: it clears the handed key and a recorded failure, and only those', () => {
  const root = planChange({ have: ['requirements'] });
  put(root, { '.git/devkit-compozy/feat.json': JSON.stringify({ ...emptyRec(), handed: { key: 'k', at: 't' }, failed: { key: 'k', reply: 'r', at: 't' }, answers: { grill: [{ question: 'q', answer: 'a', at: 't' }], approvalNotes: 'n', retro: null, mockup: null } }) });
  assert.equal(step(root, ['compozy-retry', '--change', 'feat']).code, 0);
  const record = readRec(root);
  assert.deepEqual([record.handed, record.failed, record.answers.approvalNotes, record.answers.grill.length], [null, null, 'n', 1]);
});

test('change-loop compozy record steps: a change name that is not one, and a missing option, are usage errors that touch nothing', () => {
  const root = planChange({ have: ['requirements'] });
  for (const argv of [['record-approval', '--change', '../x', '--words', 'y'], ['record-approval', '--change', 'feat'], ['record-answer', '--change', 'feat', '--gate', 'grill'], ['record-outcome', '--change', 'feat'], ['confirm', '--change', 'feat'], ['compozy-retry'], ['run-step', '--bogus', 'x']]) {
    const r = step(root, argv);
    assert.equal(r.code, 3, argv.join(' '));
  }
  assert.equal(existsSync(join(root, '.git', 'devkit-compozy')), false);
});

test('change-loop compozy usage: the usage line names every new subcommand', () => {
  const r = main(['teleport', '--lang', 'en'], { cwd: tmpRoot(), env: cleanEnv });
  for (const name of ['compozy-start', 'confirm', 'record-approval', 'record-mockup', 'record-answer', 'record-outcome', 'run-gate', 'run-step', 'compozy-retry', '--view']) {
    assert.ok(JSON.parse(r.stdout).error.includes(name) || r.stderr.includes(name), name);
  }
});

// ---------------------------------------------------------------- grill-answer-closes-requirements-header (H-4)

const GACRH_REQ = (root) => join(root, 'openspec', 'changes', 'feat', 'requirements.md');
const GACRH_ANSWER = (...rest) => ['record-answer', '--change', 'feat', '--gate', 'grill', ...rest];
const GACRH_PENDING = () => planChange({ have: ['requirements'], results: { requirements: 'pending' }, attempts: { requirements: 2 } });

// Invariant (AC-1): `record-answer --gate grill --close` on a requirements.md at result=pending sets line 1 to result=passed with the same attempt and the worktree's HEAD, leaves the rest of the file byte for byte, records the answer, and the loop leaves the grill.
// Layer: change-loop.mjs#recordAnswer through main, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('grill-answer-closes-requirements-header T1: --close turns a pending requirements header to passed with the same attempt and HEAD, keeps the rest, records the answer and leaves the grill', () => {
  const root = GACRH_PENDING();
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'grill');
  const before = readFileSync(GACRH_REQ(root), 'utf8');
  const r = step(root, GACRH_ANSWER('--question', 'Who uses it?', '--answer', 'The admins', '--close'));
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /"closed":\s*true/);
  const after = readFileSync(GACRH_REQ(root), 'utf8');
  const sha = git(root, 'rev-parse', 'HEAD').trim();
  assert.equal(after.split('\n')[0], `<!-- devkit-stage requirements result=passed attempt=2 commit=${sha} -->`);
  assert.equal(after.slice(after.indexOf('\n')), before.slice(before.indexOf('\n')), 'the text after line 1 is unchanged');
  assert.deepEqual(readRec(root).answers.grill.map((a) => [a.question, a.answer]), [['Who uses it?', 'The admins']]);
  const view = JSON.parse(viewOf(root).stdout);
  assert.notEqual(view.kind, 'grill');
  assert.notEqual(view.stage, 'requirements');
  const next = actionOf(main(['next', '--change', 'feat', '--lang', 'en'], { cwd: root, env: cleanEnv }).stdout);
  assert.notEqual(next.kind, 'grill');
  assert.notEqual(next.stage, 'requirements');
});

// Invariant (AC-2): without --close the record-answer step writes only the run record; requirements.md stays byte for byte and the view stays at the grill. A guard: green before and after the change.
// Layer: change-loop.mjs#recordAnswer through main, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('grill-answer-closes-requirements-header T2: without --close a grill answer leaves requirements.md byte for byte and the view at the grill', () => {
  const root = GACRH_PENDING();
  const before = readFileSync(GACRH_REQ(root), 'utf8');
  assert.equal(step(root, GACRH_ANSWER('--answer', 'a')).code, 0);
  assert.equal(step(root, GACRH_ANSWER('--answer', 'b', '--source', 'docs/adr/0001-a.md:3')).code, 0);
  assert.equal(readFileSync(GACRH_REQ(root), 'utf8'), before, 'byte for byte');
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'grill');
});

// Invariant (AC-3, passed): --close on a header already passed keeps requirements.md as it is, prints closed: false and still records the answer.
// Layer: change-loop.mjs#recordAnswer through main, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('grill-answer-closes-requirements-header T3: --close on a passed header keeps requirements.md byte for byte, prints closed false and records the answer', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const header = readFileSync(GACRH_REQ(root), 'utf8').split('\n')[0];
  put(root, { 'openspec/changes/feat/requirements.md': `${header}\n# requirements\n\n### Answered by triage\n\n1. [scope] May it use a cron? → yes\n` });
  commitAll(root, 'triage answers');
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'grill');
  const before = readFileSync(GACRH_REQ(root), 'utf8');
  const r = step(root, GACRH_ANSWER('--answer', 'yes', '--close'));
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /"closed":\s*false/);
  assert.equal(readFileSync(GACRH_REQ(root), 'utf8'), before, 'byte for byte');
  assert.deepEqual(readRec(root).answers.grill.map((a) => a.answer), ['yes']);
});

// Invariant (AC-3, refusals): --close on a header that is failed, not-applicable, missing or malformed is refused with exit 3, no file changed and no run record written.
// Layer: change-loop.mjs#recordAnswer through main, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('grill-answer-closes-requirements-header T4: --close on a failed, not-applicable, missing or malformed header exits 3 and writes nothing', () => {
  const bogus = () => {
    const root = planChange({ have: ['requirements'] });
    put(root, { 'openspec/changes/feat/requirements.md': '<!-- devkit-stage requirements result=bogus attempt=1 commit=none -->\n# requirements\n' });
    commitAll(root, 'a malformed header');
    return root;
  };
  const fixtures = {
    'result=failed': () => planChange({ have: ['requirements'], results: { requirements: 'failed' } }),
    'result=not-applicable': () => planChange({ have: ['requirements'], results: { requirements: 'not-applicable' } }),
    'no header line': () => planChange({ have: ['requirements'], headerless: true }),
    'result=bogus': bogus,
  };
  for (const [label, build] of Object.entries(fixtures)) {
    const root = build();
    const onGrill = JSON.parse(viewOf(root).stdout).kind === 'grill';
    const before = treeOf(root);
    const r = step(root, GACRH_ANSWER('--answer', 'x', '--close'));
    assert.equal(r.code, 3, `${label}: ${r.stdout}${r.stderr}`);
    if (onGrill) assert.match(r.stdout + r.stderr, /requirements\.md (has no valid requirements stage header|is result=\w[\w-]*, which --close does not close)/, `${label}: the header reason, the view being the grill`);
    // else: the checker moves past the stage, so the refusal is the view check's (not the header's), and exit 3 is what this label asserts.
    assert.equal(treeOf(root), before, `${label}: no file changed`);
    assert.equal(existsSync(recFile(root)), false, `${label}: no run record`);
  }
});

// Invariant (AC-3, pure): closeRequirementsHeader rewrites only line 1 of a pending requirements header (a `\r` ending it kept), returns a passed header's own string, and throws a LoopUsageError ending `nothing was written or run` for every other header.
// Layer: change-loop.mjs#closeRequirementsHeader, pure. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('grill-answer-closes-requirements-header T5: closeRequirementsHeader rewrites a pending header, keeps a passed one and refuses every other header', () => {
  const close = changeLoopModule.closeRequirementsHeader;
  const sha = 'abc1234';
  const crlf = close('<!-- devkit-stage requirements result=pending attempt=3 commit=none -->\r\n# requirements\r\n\r\nbody\r\n', sha);
  assert.deepEqual(crlf, { text: `<!-- devkit-stage requirements result=passed attempt=3 commit=${sha} -->\r\n# requirements\r\n\r\nbody\r\n`, closed: true });
  const alone = close('<!-- devkit-stage requirements result=pending attempt=1 commit=none -->', sha);
  assert.deepEqual(alone, { text: `<!-- devkit-stage requirements result=passed attempt=1 commit=${sha} -->`, closed: true });
  const passed = '<!-- devkit-stage requirements result=passed attempt=1 commit=none -->\n# requirements\n';
  const kept = close(passed, sha);
  assert.equal(kept.closed, false);
  assert.equal(kept.text, passed);
  for (const [label, text] of Object.entries({
    failed: '<!-- devkit-stage requirements result=failed attempt=1 commit=none -->\n# requirements\n',
    'not-applicable': '<!-- devkit-stage requirements result=not-applicable attempt=1 commit=none -->\n# requirements\n',
    malformed: '<!-- devkit-stage requirements result=bogus attempt=1 commit=none -->\n# requirements\n',
    'no header line': '# requirements\n\nbody\n',
    'another stage': '<!-- devkit-stage proposal result=pending attempt=1 commit=none -->\n# proposal\n',
  })) {
    assert.throws(() => close(text, sha), (e) => e instanceof changeLoopModule.LoopUsageError && /nothing was written or run$/.test(e.message), label);
  }
});

// Invariant (AC-4): --close is taken only with --gate grill; the other gates refuse it before any state is read, with nothing written, and the usage line names the flag.
// Layer: change-loop.mjs#recordAnswer and USAGE through main, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('grill-answer-closes-requirements-header T6: --close with --gate approval or retro exits 3 naming the rule and writes nothing, and the usage line names --close', () => {
  const root = approvalPlan();
  const before = treeOf(root);
  for (const gate of ['approval', 'retro']) {
    const r = step(root, ['record-answer', '--change', 'feat', '--gate', gate, '--answer', 'x', '--close']);
    assert.equal(r.code, 3, gate);
    assert.match(r.stdout + r.stderr, /record-answer takes --close only with --gate grill/, gate);
    assert.equal(treeOf(root), before, `${gate}: no file changed`);
    assert.equal(existsSync(recFile(root)), false, `${gate}: no run record`);
  }
  const u = main(['teleport', '--lang', 'en'], { cwd: tmpRoot(), env: cleanEnv });
  assert.ok(JSON.parse(u.stdout).error.includes('[--source <text>] [--close]') || u.stderr.includes('[--source <text>] [--close]'));
});

// ---------------------------------------------------------------- record-answer-close-write-order (H-3)

// Invariant (AC-1, AC-3): when the run record cannot be written, `record-answer --close` fails with a non-zero exit and leaves requirements.md byte for byte as it was (header still pending), with no answer recorded and the run still at the grill.
// Layer: change-loop.mjs#recordAnswer through main, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('record-answer-close-write-order T1: a run record that cannot be written leaves requirements.md as it was, records nothing and keeps the grill', (t) => {
  if (process.getuid?.() === 0) return t.diagnostic('record-answer-close-write-order T1 does not hold as root: a folder of mode 0555 does not stop root');
  const root = GACRH_PENDING();
  const folder = dirname(recFile(root));
  assert.equal(existsSync(folder), false, 'the fixture alone decides the record folder');
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'grill');
  const before = readFileSync(GACRH_REQ(root));
  mkdirSync(folder);
  chmodSync(folder, 0o555);
  assert.equal(statSync(folder).mode & 0o777, 0o555);
  try {
    const r = step(root, GACRH_ANSWER('--question', 'Who uses it?', '--answer', 'The admins', '--close'));
    assert.equal(r.code, 3, r.stdout + r.stderr);
    assert.match(r.stdout + r.stderr, /devkit-compozy/);
    assert.doesNotMatch(r.stdout + r.stderr, /does not ask for/);
    const after = readFileSync(GACRH_REQ(root));
    assert.ok(after.equals(before), 'requirements.md byte for byte');
    assert.match(after.toString('utf8').split('\n')[0], /result=pending/);
    assert.equal(existsSync(recFile(root)), false, 'no run record');
    assert.equal(JSON.parse(viewOf(root).stdout).kind, 'grill');
  } finally {
    chmodSync(folder, 0o755);
  }
});

// Invariant (AC-2): with a writable record folder, `record-answer --close` still closes the pending header and records the answer (the new `try` keeps the success path). A guard: green before and after the change.
// Layer: change-loop.mjs#recordAnswer through main, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('record-answer-close-write-order T2: with a writable record folder --close closes the pending header and records the answer', () => {
  const root = GACRH_PENDING();
  const folder = dirname(recFile(root));
  assert.equal(existsSync(folder), false, 'the fixture alone decides the record folder');
  mkdirSync(folder);
  chmodSync(folder, 0o755);
  const r = step(root, GACRH_ANSWER('--answer', 'The admins', '--close'));
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /"closed":\s*true/);
  const sha = git(root, 'rev-parse', 'HEAD').trim();
  assert.equal(readFileSync(GACRH_REQ(root), 'utf8').split('\n')[0], `<!-- devkit-stage requirements result=passed attempt=2 commit=${sha} -->`);
  assert.deepEqual(readRec(root).answers.grill.map((a) => a.answer), ['The admins']);
});

// Invariant: when the header was already passed (nothing closed) and the run record cannot be written, nothing is written back and requirements.md stays byte for byte. A guard: green before and after the change.
// Layer: change-loop.mjs#recordAnswer called directly, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('record-answer-close-write-order T3: a failing record write after a header already passed writes nothing back', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const header = readFileSync(GACRH_REQ(root), 'utf8').split('\n')[0];
  put(root, { 'openspec/changes/feat/requirements.md': `${header}\n# requirements\n\n### Answered by triage\n\n1. [scope] May it use a cron? → yes\n` });
  commitAll(root, 'triage answers');
  assert.equal(JSON.parse(viewOf(root).stdout).kind, 'grill');
  const folder = dirname(recFile(root));
  assert.equal(existsSync(folder), false, 'the fixture alone decides the record folder');
  writeFileSync(folder, 'not a folder\n');
  const before = readFileSync(GACRH_REQ(root));
  let calls = 0;
  const write = (...args) => { calls += 1; return writeFileSync(...args); };
  assert.throws(() => changeLoopModule.recordAnswer(root, 'feat', { gate: 'grill', answer: 'yes', close: true, lang: 'en', env: cleanEnv, write }));
  assert.equal(calls, 0, 'nothing written back');
  assert.ok(readFileSync(GACRH_REQ(root)).equals(before), 'requirements.md byte for byte');
  assert.equal(existsSync(recFile(root)), false, 'no run record');
});

// Invariant (H-2): when the write-back itself fails, the error reported is the run record's, not the write-back's; the closed header stays (the double failure) and no answer is recorded.
// Layer: change-loop.mjs#recordAnswer called directly, on the fake git. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).
test('record-answer-close-write-order T4: a failing write-back rethrows the run record error and leaves the closed header', () => {
  const root = GACRH_PENDING();
  const folder = dirname(recFile(root));
  assert.equal(existsSync(folder), false, 'the fixture alone decides the record folder');
  writeFileSync(folder, 'not a folder\n');
  const before = readFileSync(GACRH_REQ(root), 'utf8');
  const refused = new Error('write-back refused');
  const texts = [];
  const write = (file, text) => {
    texts.push(text);
    if (texts.length === 1) return writeFileSync(file, text);
    throw refused;
  };
  let caught = null;
  try {
    changeLoopModule.recordAnswer(root, 'feat', { gate: 'grill', answer: 'The admins', close: true, lang: 'en', env: cleanEnv, write });
  } catch (e) {
    caught = e;
  }
  assert.ok(caught, 'the call throws');
  assert.notEqual(caught, refused);
  assert.ok(!String(caught.message).includes('write-back refused'), caught.message);
  assert.ok(String(caught.message).includes('devkit-compozy'), caught.message);
  assert.equal(texts.length, 2, 'the header write and the write-back');
  assert.equal(texts[1], before, 'the write-back writes the text read');
  assert.match(readFileSync(GACRH_REQ(root), 'utf8').split('\n')[0], /result=passed/);
  assert.equal(existsSync(recFile(root)), false, 'no run record');
});

// ---------------------------------------------------------------- run-gate-saves-output (H-6)

// Invariant: run-gate writes proof/gate-<task>.txt with each part's header, its kept selected and suite: lines and its exit line, and no path of the machine; its reply and tick are unchanged.
// Layer: change-loop.mjs#runGate through main on the fake git, and its exported helpers. Suite: change-loop-compozy-record (the `slow` list of scripts/test-map.json).

const proofOf = (wt) => readFileSync(changeFile(wt, 'proof/gate-1.2.txt'), 'utf8');
const headAt = (wt) => git(wt, 'rev-parse', 'HEAD').trim();
const runGateOn = (wt, env) => step(wt, ['run-gate', '--change', 'feat'], { env });
const linesOf = (...lines) => lines.map((l) => `${l}\n`).join('');
const echoes = (...lines) => linesOf(...lines.map((l) => `echo '${l}'`));

const A_SELECTED = 'selected plugins/a.test.mjs by plugins/a.mjs';
const A_SUITE = 'suite: 1 files, 2 tests, 2 pass, 0 fail, 0.1s, concurrency 3';
const B_SELECTED = 'selected plugins/b.test.mjs by plugins/b.mjs';
const B_SUITE = 'suite: 1 files, 1 tests, 1 pass, 0 fail, 0.1s, concurrency 3';
const A_SH = `${echoes(
  'start plugins/a.test.mjs',
  'tier: direct (the phase gates; the full --own-files runs at the evidence gate)',
  'deleted plugins/gone.mjs: named by tests at origin/main',
  A_SELECTED,
  'the run selected 3 files',
  '  suite: indented',
  'pass 0.1s plugins/a.test.mjs',
  A_SUITE,
)}echo 'warning: noise' >&2
`;
const B_SH = echoes(B_SELECTED, B_SUITE);

test('change-loop compozy run-gate proof: a green gate saves each part\'s header, selected and suite lines and exit 0, in order, and nothing else', () => {
  const { wt, env } = gateChange('sh a.sh && sh b.sh', { 'a.sh': A_SH, 'b.sh': B_SH });
  const H = headAt(wt);
  const r = runGateOn(wt, env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { version: 1, change: 'feat', task: '1.2', green: true });
  assert.match(tasksOf(wt), /- \[x\] 1\.2 Gate:/);
  assert.equal(proofOf(wt), linesOf(`# sh a.sh at ${H}`, A_SELECTED, A_SUITE, '# exit 0', `# sh b.sh at ${H}`, B_SELECTED, B_SUITE, '# exit 0'));
});

test('change-loop compozy run-gate proof: a part that prints no selected or suite line keeps its header and exit line', () => {
  const { wt, env } = gateChange('sh b.sh && echo all checks passed', { 'b.sh': B_SH });
  const H = headAt(wt);
  const r = runGateOn(wt, env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(proofOf(wt), linesOf(`# sh b.sh at ${H}`, B_SELECTED, B_SUITE, '# exit 0', `# echo all checks passed at ${H}`, '# exit 0'));
});

test('change-loop compozy run-gate proof: a gate red at a middle part ends with that part\'s exit code, lists no later part, ticks nothing and keeps the reply', () => {
  const selected = 'selected plugins/r.test.mjs by plugins/r.mjs';
  const suite = 'suite: 1 files, 1 tests, 0 pass, 1 fail, 0.1s, concurrency 3';
  const { wt, env } = gateChange('sh a.sh && sh red.sh && sh b.sh', { 'a.sh': A_SH, 'red.sh': `${echoes(selected, suite)}exit 3\n`, 'b.sh': B_SH });
  const H = headAt(wt);
  const before = tasksOf(wt);
  const r = runGateOn(wt, env);
  assert.equal(r.code, 1, r.stdout + r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { version: 1, change: 'feat', task: '1.2', green: false, failed: 'sh red.sh', output: `${selected}\n${suite}` });
  assert.equal(tasksOf(wt), before, 'nothing ticked');
  assert.equal(proofOf(wt), linesOf(`# sh a.sh at ${H}`, A_SELECTED, A_SUITE, '# exit 0', `# sh red.sh at ${H}`, selected, suite, '# exit 3'));
  assert.doesNotMatch(proofOf(wt), /sh b\.sh/);
});

test('change-loop compozy run-gate proof: a gate red at its first part saves that part alone', () => {
  const { wt, env } = gateChange('false && sh b.sh', { 'b.sh': B_SH });
  const H = headAt(wt);
  const r = runGateOn(wt, env);
  assert.equal(r.code, 1, r.stdout + r.stderr);
  assert.equal(proofOf(wt), linesOf(`# false at ${H}`, '# exit 1'));
});

test('change-loop compozy run-gate proof: a part ended by a signal ends the file with the signal\'s name', () => {
  const { wt, env } = gateChange('kill -TERM $$');
  const H = headAt(wt);
  const r = runGateOn(wt, env);
  assert.equal(r.code, 1, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).failed, 'kill -TERM $$');
  assert.equal(proofOf(wt), linesOf(`# kill -TERM $$ at ${H}`, '# exit SIGTERM'));
});

test('change-loop compozy run-gate proof: a second run of the same task leaves only its own lines', () => {
  const again = linesOf(
    'if [ -e openspec/changes/feat/proof/gate-1.2.txt ]; then',
    "  echo 'suite: second'",
    'else',
    "  echo 'selected only-first by x'",
    "  echo 'suite: first'",
    '  exit 1',
    'fi',
  );
  const { wt, env } = gateChange('sh again.sh', { 'again.sh': again });
  const H = headAt(wt);
  const first = runGateOn(wt, env);
  assert.equal(first.code, 1, first.stdout + first.stderr);
  const second = runGateOn(wt, env);
  assert.equal(second.code, 0, second.stdout + second.stderr);
  assert.match(tasksOf(wt), /- \[x\] 1\.2 Gate:/);
  assert.equal(proofOf(wt), linesOf(`# sh again.sh at ${H}`, 'suite: second', '# exit 0'));
});

test('change-loop compozy run-gate proof: lines inside a test file\'s === block are left out and lines after its closing line are kept', () => {
  const after = 'suite: 1 files, 3 tests, 3 pass, 0 fail, 1.0s, concurrency 3';
  const blocks = echoes(
    A_SELECTED,
    'start plugins/x.test.mjs',
    '=== plugins/x.test.mjs',
    'selected plugins/inner.test.mjs by plugins/inner.mjs',
    '=== plugins/other.test.mjs: pass 0.1s',
    'suite: 9 files, 9 tests, 9 pass, 0 fail, 1.0s, concurrency 1',
    '=== plugins/x.test.mjs: pass 1.0s',
    'pass 1.0s plugins/x.test.mjs',
    after,
  );
  const { wt, env } = gateChange('sh blocks.sh', { 'blocks.sh': blocks });
  const H = headAt(wt);
  const r = runGateOn(wt, env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(proofOf(wt), linesOf(`# sh blocks.sh at ${H}`, A_SELECTED, after, '# exit 0'));
});

test('change-loop compozy run-gate proof: a path under the root is written relative to it and a line naming a home or temporary folder is not written', () => {
  const suite = 'suite: 1 files, 1 tests, 1 pass, 0 fail, 0.1s, concurrency 3';
  const { wt, env } = gateChange('sh paths.sh', (root) => ({
    'paths.sh': echoes(
      `selected ${root}/plugins/a.test.mjs by ${realpathSync(root)}/plugins/a.mjs`,
      `${suite}, root ${root}`,
      `selected ${root}-other/plugins/z.test.mjs by plugins/z.mjs`,
      `selected ${homedir()}/devkit-proof-probe/a.test.mjs by plugins/a.mjs`,
      `selected plugins/b.test.mjs by ${root}/plugins/b.mjs and ${homedir()}/x`,
      `suite: ${tmpRoot()}/devkit-proof-probe`,
    ),
  }));
  const R = realpathSync(wt);
  const H = headAt(wt);
  const r = runGateOn(wt, env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const proof = proofOf(wt);
  assert.equal(proof, linesOf(`# sh paths.sh at ${H}`, A_SELECTED, `${suite}, root .`, '# exit 0'));
  for (const path of [wt, R, homedir(), tmpRoot()]) assert.ok(!proof.includes(path), path);
});

// Invariant: runGate reads the machine folders from the run's environment. Layer: runGate through main on the fake git. Suite: change-loop-compozy-record.
test('gate-proof-path-edges AC-7 run-gate proof: a folder only the run\'s env names as TMPDIR is a machine folder, so its line is not written', () => {
  const { wt, env } = gateChange('sh env.sh', { 'env.sh': echoes('selected /devkit-env-only/a.test.mjs by plugins/a.mjs', B_SUITE) });
  const H = headAt(wt);
  const r = runGateOn(wt, { ...env, TMPDIR: '/devkit-env-only' });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const proof = proofOf(wt);
  assert.equal(proof, linesOf(`# sh env.sh at ${H}`, B_SUITE, '# exit 0'));
  assert.ok(!proof.includes('/devkit-env-only'), proof);
});

// A guard: green before and after the change.
test('change-loop compozy run-gate proof: a refused run-gate writes no proof file', () => {
  const root = planChange({ have: ['requirements'] });
  const r = step(root, ['run-gate', '--change', 'feat']);
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(existsSync(changeFile(root, 'proof')), false);
});

test('change-loop compozy run-gate proof: a proof folder that cannot be made fails the step and ticks nothing', () => {
  const { wt, env } = gateChange('true', { 'openspec/changes/feat/proof': 'not a folder\n' });
  const before = tasksOf(wt);
  const r = runGateOn(wt, env);
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(tasksOf(wt), before, 'nothing ticked');
  assert.equal(readFileSync(changeFile(wt, 'proof'), 'utf8'), 'not a folder\n');
});

test('change-loop compozy run-gate proof: gateLines keeps the selected and suite lines at a line start outside the === blocks, and a block that never closes drops the rest', () => {
  const text = 'selected a by b\r\n=== plugins/x.test.mjs\nselected inner by x\n=== plugins/y.test.mjs: pass 0.1s\nsuite: inner\n=== plugins/x.test.mjs: FAIL 0.2s\nthe run selected 3 files\n suite: indented\nselected the whole suite: no map\nselected no test file: no own file\n=== \nsuite: 2 files\n=== plugins/z.test.mjs\nsuite: never closed\n';
  assert.deepEqual(changeLoopModule.gateLines(text), ['selected a by b', 'selected the whole suite: no map', 'selected no test file: no own file', 'suite: 2 files']);
  assert.deepEqual(changeLoopModule.gateLines(''), []);
  assert.deepEqual(changeLoopModule.gateLines(undefined), []);
});

test('change-loop compozy run-gate proof: gateProof reads standard output and standard error each on its own and names an exit by code, signal or error', () => {
  const runs = [
    { part: 'p1', stdout: 'selected a by b\nselected /devkit-home/x by y\n=== plugins/x.test.mjs\n', stderr: 'suite: from stderr\n', status: 0, signal: null },
    { part: 'p2', stdout: '', stderr: '', status: null, signal: 'SIGKILL' },
    { part: 'p3', stdout: '', stderr: '', status: null, signal: null },
  ];
  assert.equal(changeLoopModule.gateProof(runs, { head: 'abc', machine: ['/devkit-home'] }),
    '# p1 at abc\nselected a by b\nsuite: from stderr\n# exit 0\n# p2 at abc\n# exit SIGKILL\n# p3 at abc\n# exit error\n');
});

test('change-loop compozy run-gate proof: sharedLine makes a path under a root form relative, writes the root alone as a dot, and drops a line naming a machine folder', () => {
  const where = { roots: ['/devkit-r/real/wt', '/devkit-r/wt'], machine: ['/devkit-home', '/devkit-tmp'] };
  for (const [line, shared] of [
    ['selected /devkit-r/wt/plugins/a.test.mjs by /devkit-r/real/wt/plugins/a.mjs', 'selected plugins/a.test.mjs by plugins/a.mjs'],
    ['suite: at /devkit-r/wt', 'suite: at .'],
    ['suite: at /devkit-r/wt/ end', 'suite: at . end'],
    ['selected /devkit-r/wt-other/x by y', 'selected /devkit-r/wt-other/x by y'],
    ['selected /devkit-home/x by y', null],
    ['suite: TMPDIR=/devkit-tmp', null],
    ['selected /devkit-tmpfoo/x by y', 'selected /devkit-tmpfoo/x by y'],
    ['selected x/devkit-home/y by z', 'selected x/devkit-home/y by z'],
    ['selected /devkit-r/wt/a by /devkit-home/b', null],
    // A first segment under the root that starts with a character no plain path name holds is still made relative.
    ['selected /devkit-r/wt/@scope/a by /devkit-r/wt/[id]/é', 'selected @scope/a by [id]/é'],
    ['suite: at /devkit-r/wt//a', 'suite: at ./a'],
    // A machine folder in a `file://` URL, or ending a sentence, is still named.
    ['selected file:///devkit-home/a by x', null],
    ['suite: cannot read /devkit-home.', null],
    ['suite: cannot read /devkit-home. Then', null],
    ['selected /devkit-home.d/a by x', 'selected /devkit-home.d/a by x'],
    // gate-proof-path-edges AC-6: the dotted, `file://` URL and sentence-period edges.
    ['selected /devkit-home... by x', null],
    ['selected /devkit-home...x by y', 'selected /devkit-home...x by y'],
    ['selected file://devkit-host/devkit-home/a by x', null],
    ['selected file://devkit-host/x/devkit-home/a by y', 'selected file://devkit-host/x/devkit-home/a by y'],
    ['selected file://devkit-host/devkit-homeX/a by y', 'selected file://devkit-host/devkit-homeX/a by y'],
    // Only the machine check reads a URL's host as a start: a root after one stays as it is.
    ['selected file://devkit-host/devkit-r/wt/a by y', 'selected file://devkit-host/devkit-r/wt/a by y'],
    ['suite: at /devkit-r/wt.', 'suite: at .'],
    ['suite: at /devkit-r/wt. Then', 'suite: at . Then'],
    ['suite: at /devkit-r/wt...', 'suite: at ...'],
  ]) {
    assert.equal(changeLoopModule.sharedLine(line, where), shared, line);
  }
});

test('change-loop compozy run-gate proof: machineFolders holds the home, the temporary folders and their private forms, without a trailing slash, never empty or the filesystem root', () => {
  const bare = (path) => path.replace(/\/+$/, '');
  const folders = changeLoopModule.machineFolders({ HOME: '/devkit-h/', TMPDIR: '/devkit-t' });
  for (const folder of ['/devkit-h', '/devkit-t', '/tmp', '/var/tmp', '/var/folders', '/private/tmp', '/private/var/tmp', '/private/var/folders', bare(homedir()), bare(tmpRoot())]) {
    assert.ok(folders.includes(folder), folder);
  }
  for (const folder of ['', '/', '/devkit-h/']) assert.equal(folders.includes(folder), false, `"${folder}"`);
  folders.forEach((folder, i) => assert.ok(i === 0 || folders[i - 1].length >= folder.length, `the longest first: ${folder}`));
  const none = changeLoopModule.machineFolders({ HOME: '/', TMPDIR: '' });
  for (const folder of ['', '/']) assert.equal(none.includes(folder), false, `"${folder}"`);
});

test('change-loop compozy run-gate proof: pathForms gives a folder and its real path once each, without a trailing slash', () => {
  const dir = tmpFolder('devkit-proof-forms-');
  const link = join(tmpFolder('devkit-proof-links-'), 'link');
  symlinkSync(dir, link);
  assert.deepEqual([...changeLoopModule.pathForms(link)].sort(), [link, realpathSync(dir)].sort());
  const slashed = changeLoopModule.pathForms(`${dir}/`);
  assert.ok(slashed.includes(dir), dir);
  assert.equal(slashed.some((form) => form.endsWith('/')), false, 'no trailing slash');
  assert.deepEqual(changeLoopModule.pathForms('/devkit-missing'), ['/devkit-missing']);
  assert.deepEqual(changeLoopModule.pathForms('/'), []);
  assert.deepEqual(changeLoopModule.pathForms(undefined), []);
});

test('change-loop compozy run-gate proof: gateProofName keeps a task id of letters, digits, dots, dashes and underscores and turns any other character into a dash', () => {
  for (const [task, name] of [['1.7', 'gate-1.7.txt'], ['a_b-2', 'gate-a_b-2.txt'], ['1/7', 'gate-1-7.txt'], ['a b', 'gate-a-b.txt'], ['..', 'gate-...txt']]) {
    assert.equal(changeLoopModule.gateProofName(task), name, task);
  }
});
