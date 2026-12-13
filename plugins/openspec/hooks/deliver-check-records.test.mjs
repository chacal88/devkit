// node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs
// deliver-check.test.mjs, part 5 of 5 (fast-suite D-6): its sections "N7: no base to compute from" to "selective-tests-by-map-2 AC-4, AC-5: the own paths of the branch (D-2)", lines 2941 to 3626 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in deliver-check-fixtures.mjs.
// The header of the file before the split: Tests for deliver-check.mjs, part 1 of 3 (suite-speed D-11; the others are deliver-check-cli.test.mjs and deliver-check-archive.test.mjs): the ship config, the staleness, the eight items, the next step and the summary, the resume and the walkthrough, the plan approval on disk and the merge mode up to the stops and the carry-over. What the three parts share is in deliver-check-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { spawnGit } from './guard.mjs';
import {
  gitFacts, reviewsItem, tasksItem, parseTasks, readPhases, acceptanceItem, prItem, nextStep, collectState, approvalState, RELEASE_FILE, readReviewMd,
} from './deliver-check.mjs';
import * as DC from './deliver-check.mjs';
import { consolidate, outcomeOf, validateStage1, recordedOwner } from '../../core/skills/review-change/scripts/review-round.mjs';
import { git, gitRepo, put, commitAll, shipRepo, GIT_ENV } from './test-fixtures.mjs';
import {
  here, review, base, head, readinessHash, approvalMd, planRepo, state, open, rejectedState, BOTH, CI_ENV, ownFilesRepo, REL_FILE, REL_CONFIG,
  NOTE_TEXT, releaseLayout, noteRepo, stepCommit, baseReleases, noteShip, tickAll, ciProve, flowPage, ownFacts, relNext, relNote, STEP_COMMAND, ADR_FEAT,
} from './deliver-check-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---- N7: no base to compute from
test('release-note AC-2 row N7: without origin/<base> the release is never judged and the reason names the fetch', () => {
  const t = noteShip({ origin: false });
  tickAll(t);
  const n = relNext(t);
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /origin\/main/);
  assert.match(n.reason, /git fetch origin main/);
});

// ---- A1: the plan approval covers the note (D-9)
function approvedNote(tasks, { key = true, recorded = true } = {}) {
  const t = planRepo({ tasks });
  const dir = join(t.root, 'openspec', 'changes', 'feat');
  put(t.root, { 'openspec/config.yaml': `schema: devkit\nship:\n  devkit: pr\n${key ? REL_CONFIG : ''}`, 'openspec/changes/feat/release.md': NOTE_TEXT });
  const line = recorded ? `- Release note: ${DC.releaseNoteHash(dir)}\n` : '';
  put(t.root, { 'openspec/changes/feat/approval.md': approvalMd(readinessHash(t.root)).replace('- Date:', `${line}- Date:`) });
  commitAll(t.root, 'plan, note and approval');
  return t;
}
const CHANGED_NOTE = NOTE_TEXT.replace('minor', 'major');

test('release-note AC-12 row A1: a note changed after the approval asks the owner again, with no task ticked and with tasks ticked', () => {
  for (const tasks of ['## 1. First\n- [ ] 1.1 code\n', '## 1. First\n- [x] 1.1 code\n- [ ] 1.2 more\n']) {
    const t = approvedNote(tasks);
    assert.equal(t.state().approval.ok, true, 'the approval covers the note it recorded');
    assert.equal(nextStep(t.state()).step, 'implement', tasks);
    put(t.root, { 'openspec/changes/feat/release.md': CHANGED_NOTE });
    const n = nextStep(t.state());
    assert.equal(n.step, 'stop-plan-approval', tasks);
    assert.equal(n.reason, 'release note changed after approval');
    assert.equal(n.release, DC.releaseNoteHash(join(t.root, 'openspec', 'changes', 'feat')));
    assert.equal(n.plan, DC.planDigest(join(t.root, 'openspec', 'changes', 'feat')), tasks);
    assert.equal(n.readiness, readinessHash(t.root));
    assert.equal(n.file, 'openspec/changes/feat/approval.md');
  }
});

test('release-note AC-12 row A1: a note added after an approval that recorded none asks the owner again', () => {
  const t = approvedNote('## 1. First\n- [ ] 1.1 code\n', { recorded: false });
  const n = nextStep(t.state());
  assert.equal(n.step, 'stop-plan-approval');
  assert.equal(n.reason, 'release note changed after approval');
});

test('release-note AC-12 row A1: a change with no note keeps its approval object and its steps, with or without the key', () => {
  const t = planRepo({ approval: approvalMd });
  assert.deepEqual(Object.keys(approvalState(join(t.root, 'openspec', 'changes', 'feat'))), ['status', 'recorded', 'readiness', 'ok']);
  assert.deepEqual(Object.keys(approvalState(join(t.root, 'openspec', 'changes', 'feat'), { release: true })), ['status', 'recorded', 'readiness', 'ok'], 'no note and none recorded: no new key');
  assert.equal(nextStep(t.state()).step, 'implement');
  const noKey = approvedNote('## 1. First\n- [ ] 1.1 code\n', { key: false, recorded: false });
  assert.equal(nextStep(noKey.state()).step, 'implement', 'without devkit.release_tag a release.md is ignored');
  const keyed = approvedNote('## 1. First\n- [ ] 1.1 code\n');
  const keys = Object.keys(keyed.state().approval);
  assert.deepEqual(keys, ['status', 'recorded', 'readiness', 'release', 'recordedRelease', 'ok']);
});

// Invariant (architecture F2, D-22; checker, deliver-check.test.mjs): approvalState reads the project's devkit.release_tag itself when its
// caller says nothing, from the folder above openspec/changes/<id> or openspec/changes/archive/<id>; a folder outside that layout names no
// setting, and a caller that passes `release` keeps what it passes.
test('release-note AC-12 approval: approvalState reads devkit.release_tag itself, and a folder outside a project gets no note keys', () => {
  const t = approvedNote('## 1. First\n- [ ] 1.1 code\n');
  const dir = join(t.root, 'openspec', 'changes', 'feat');
  const hash = readinessHash(t.root);
  const note = DC.releaseNoteHash(dir);
  assert.deepEqual(approvalState(dir), { status: 'APPROVED', recorded: hash, readiness: hash, release: note, recordedRelease: note, ok: true });
  put(t.root, { 'openspec/changes/feat/release.md': CHANGED_NOTE });
  assert.equal(approvalState(dir).ok, false, 'a note changed after the approval, with no option given');
  assert.deepEqual(Object.keys(approvalState(dir, { release: false })), ['status', 'recorded', 'readiness', 'ok'], 'a caller that passes release keeps it');
  const archived = join(t.root, 'openspec', 'changes', 'archive', '2026-11-24-feat');
  cpSync(dir, archived, { recursive: true });
  assert.equal(approvalState(archived).release, DC.releaseNoteHash(archived), 'an archived change reads the same setting');
  assert.equal(approvalState(archived).ok, false);
  const outside = join(tmpFolder('devkit-approval-outside-'), 'feat');
  cpSync(dir, outside, { recursive: true });
  assert.deepEqual(approvalState(outside), { status: 'APPROVED', recorded: hash, readiness: hash, ok: true }, 'outside a project: no setting, no note keys');
});

// ---- the step's commit leaves the records current (D-5)
const provedNote = (over = {}) => {
  const root = noteRepo(over);
  ciProve(root, 'feat');
  return root;
};
const relFacts = (root) => gitFacts(root, { base: 'main' });
const recordsOf = (root) => {
  const f = relFacts(root);
  return { tasks: tasksItem(root, 'feat', f).details.evidence, acceptance: acceptanceItem(root, 'feat', f).details.evidence, reviews: reviewsItem(root, 'feat', f) };
};

test('release-note AC-4 staleness: the step\'s commit leaves the evidence and the approved reviews current', () => {
  const root = provedNote();
  assert.deepEqual([recordsOf(root).tasks, recordsOf(root).acceptance, recordsOf(root).reviews.status], ['current', 'current', 'met']);
  stepCommit(root);
  const after = recordsOf(root);
  assert.deepEqual([after.tasks, after.acceptance, after.reviews.status], ['current', 'current', 'met']);
});

test('release-note AC-5 staleness: a commit that numbers the ADR and also edits a sentence stales the records naming the file', () => {
  const root = provedNote();
  put(root, { 'docs/openspec-flow.md': flowPage('1.1.0').replace('Prose of the flow page.', 'A new sentence.') });
  stepCommit(root, { pin: false });
  const f = relFacts(root);
  assert.equal(tasksItem(root, 'feat', f).details.evidence, 'stale');
  assert.match(tasksItem(root, 'feat', f).reason, /touches docs\/openspec-flow\.md/);
  assert.equal(reviewsItem(root, 'feat', f).status, 'open');
});

test('release-note AC-5 staleness: a citation changed to another ADR\'s number stales the records, the masked text differs', () => {
  const root = provedNote();
  stepCommit(root);
  assert.equal(recordsOf(root).tasks, 'current', 'the step\'s own commit is a release edit');
  put(root, { 'docs/x.md': 'See ADR 0001 for the rule.\n' });
  commitAll(root, 'cite another record');
  assert.match(tasksItem(root, 'feat', relFacts(root)).reason, /touches docs\/x\.md/);
});

// Review round 1 (code-quality nit F4, D-18): a test file holds test data, not citations, so the ADR part of the release mask leaves it
// alone and a literal renumbered by hand is a plain edit.
test('release-note AC-4 staleness: a test literal renumbered by hand stales the evidence', () => {
  const root = provedNote({ extra: { 'plugins/a/hooks/x.test.mjs': "const p = 'docs/adr/feat.md';\n" } });
  stepCommit(root);
  assert.equal(recordsOf(root).tasks, 'current', 'the step\'s own commit is a release edit');
  put(root, { 'plugins/a/hooks/x.test.mjs': "const p = 'docs/adr/0002-feat.md';\n" });
  const literal = commitAll(root, 'renumber a test literal by hand');
  const item = tasksItem(root, 'feat', relFacts(root));
  assert.equal(item.details.evidence, 'stale');
  assert.match(item.reason, new RegExp(`${literal.slice(0, 7)}, which touches plugins/a/hooks/x\\.test\\.mjs`));
});

test('release-note AC-4 staleness: a rejected review stays stale across the step\'s commit, an approved one does not', () => {
  const root = provedNote();
  const R = git(root, 'rev-parse', 'HEAD');
  put(root, { 'openspec/changes/feat/reviews/test-coverage-reviewer.md': review('rejected', R) });
  commitAll(root, 'a rejected review');
  stepCommit(root);
  const found = DC.readReviews(root, 'feat', relFacts(root));
  assert.equal(found.find((r) => r.name === 'code-quality-reviewer').why, null);
  assert.match(found.find((r) => r.name === 'test-coverage-reviewer').why, /touches/);
});

// The merge of jira-entry-followups (D-2): an approved verdict that still lists an undisposed finding follows the rejected verdict's
// rule, so the release edit of D-5 does not leave it current either; a refuted finding keeps the approved rule.
for (const [label, line, stale] of [
  ['an undisposed [important] finding', '- [important] x\n', true],
  ['a refuted finding', '- [important] x · refuted: the test shows it\n', false],
]) {
  test(`release-note AC-4 staleness: an approved review with ${label} is ${stale ? 'stale' : 'current'} across the step's commit`, () => {
    const root = provedNote();
    const R = git(root, 'rev-parse', 'HEAD');
    put(root, { 'openspec/changes/feat/reviews/test-coverage-reviewer.md': `${review('approved', R)}${line}` });
    commitAll(root, 'a finding in the record');
    stepCommit(root);
    const found = DC.readReviews(root, 'feat', relFacts(root));
    if (stale) assert.match(found.find((r) => r.name === 'test-coverage-reviewer').why, /touches/);
    else assert.equal(found.find((r) => r.name === 'test-coverage-reviewer').why, null);
    assert.equal(found.find((r) => r.name === 'code-quality-reviewer').why, null, 'the reviewer with no finding stays current');
  });
}

test('release-note AC-4 staleness: a change with no note is judged as before, the same commit stales its records', () => {
  const root = provedNote({ note: null, adr: false });
  assert.deepEqual(DC.releaseFacts(root, 'feat', relFacts(root)), { applies: true, noted: false, file: REL_FILE });
  stepCommit(root, { adr: false });
  assert.equal(recordsOf(root).tasks, 'stale');
  assert.equal(recordsOf(root).reviews.status, 'open');
});

// Found by the real-run proof (task 6.2, P-1): run again after the base numbered another record, the step's merge renumbers the change's
// own record (0002 to 0003) and its citations; that is a release edit too, and the old number reads as the change's own record.
test('release-note AC-4 staleness: the step run again after the base numbered another ADR renumbers the change\'s record and leaves the records current', () => {
  const root = provedNote();
  const step = () => spawnNodeSync(STEP_COMMAND[0], STEP_COMMAND.slice(1), { cwd: root, encoding: 'utf8', env: { ...GIT_ENV, ...CI_ENV } });
  const first = step();
  assert.equal(first.status, 0, first.stderr + first.stdout);
  assert.deepEqual([recordsOf(root).tasks, recordsOf(root).acceptance, recordsOf(root).reviews.status], ['current', 'current', 'met']);
  baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  const again = step();
  assert.equal(again.status, 0, again.stderr + again.stdout);
  assert.equal(readFileSync(join(root, 'docs/x.md'), 'utf8'), 'See ADR 0003 for the rule.\n');
  const after = recordsOf(root);
  assert.deepEqual([after.tasks, after.acceptance, after.reviews.status], ['current', 'current', 'met'], tasksItem(root, 'feat', relFacts(root)).reason);
});

// Found by the real-run proof (task 11.10, P-14 (d)): the change cites its record on a one-line list, the step numbers it 0002, the base
// lands its own record 0002 and cites it on the same line in the step's form, and a person merges by hand keeping both entries. The merge
// holds two records numbered 0002, so each `ADR 0002` there cites either of them; the step's commit that gives the change's back and numbers
// it 0003 is a release edit, and the records written at the merge stay current.
const LIST = (entries) => `  ADRs: docs/adr/ (0001 start${entries})\n`;
function listMergedByHand(merged) {
  const root = noteRepo({ files: { ...releaseLayout(), 'docs/context.yaml': LIST('') }, extra: { 'docs/context.yaml': LIST('; ADR [feat] the rule') } });
  const step = () => spawnNodeSync(STEP_COMMAND[0], STEP_COMMAND.slice(1), { cwd: root, encoding: 'utf8', env: { ...GIT_ENV, ...CI_ENV } });
  const first = step();
  assert.equal(first.status, 0, first.stderr + first.stdout);
  const other = '# Changelog\n\n## 1.1.0 — other\n\n- **devkit-openspec**: other\n\n## 1.0.0 — first\n\n- **devkit-openspec**: start\n';
  baseReleases(root, { ...releaseLayout({ openspec: '1.1.0', market: '1.1.0', changelog: other }), 'docs/adr/0002-other.md': '# ADR 0002: other\n', 'docs/context.yaml': LIST('; ADR 0002 other') });
  spawnGit(['-C', root, 'merge', '--no-ff', '--no-commit', 'main'], { encoding: 'utf8', env: GIT_ENV });
  git(root, 'checkout', 'main', '--', ...Object.keys(releaseLayout()).filter((f) => !f.startsWith('docs/adr/')));
  put(root, { 'docs/context.yaml': LIST(merged) });
  commitAll(root, 'merge main by hand');
  ciProve(root, 'feat');
  return { root, step };
}

test('release-note AC-4 staleness: the step run on a merge by hand holding two records numbered 0002, the base citing its own in the step\'s form on the line of the change\'s, leaves the records current', () => {
  const { root, step } = listMergedByHand('; ADR 0002 the rule; ADR 0002 other');
  assert.deepEqual([recordsOf(root).tasks, recordsOf(root).acceptance, recordsOf(root).reviews.status], ['current', 'current', 'met']);
  const again = step();
  assert.equal(again.status, 0, again.stderr + again.stdout);
  assert.equal(readFileSync(join(root, 'docs/context.yaml'), 'utf8'), LIST('; ADR 0003 the rule; ADR 0002 other'));
  const after = recordsOf(root);
  assert.deepEqual([after.tasks, after.acceptance, after.reviews.status], ['current', 'current', 'met'], tasksItem(root, 'feat', relFacts(root)).reason);
});

test('release-note AC-5 staleness: a citation a person changes on a merge by hand holding two records numbered 0002 still stales the records', () => {
  const { root } = listMergedByHand('; ADR 0002 the rule; ADR 0002 other');
  put(root, { 'docs/context.yaml': LIST('; ADR 0002 the rule; ADR 0001 other') });
  commitAll(root, 'a person cites another record');
  assert.match(tasksItem(root, 'feat', relFacts(root)).reason, /touches docs\/context\.yaml/);
});

// Review round 1 (test-coverage F3): in a consumer project the release lines are the file devkit.release_tag names and CHANGELOG.md, so the
// release mask must cover that file for the step's commit to be a release edit.
const CONSUMER_CONFIG = 'schema: devkit-lite\ndevkit:\n  release_tag: package.json\n';
const consumerPkg = (v) => `${JSON.stringify({ name: 'app', version: v }, null, 2)}\n`;
test('release-note AC-4 staleness: a consumer\'s step commit leaves tasks, acceptance and approved reviews current', () => {
  const root = provedNote({
    config: CONSUMER_CONFIG, adr: false,
    files: { 'package.json': consumerPkg('1.4.0'), 'CHANGELOG.md': '# Changelog\n\n## 1.4.0 — old\n\n- x\n' },
    note: relNote('packs: []', 'release: minor', '', '## t', '', 'body'),
  });
  const facts = DC.releaseFacts(root, 'feat', relFacts(root));
  assert.deepEqual([facts.applies, facts.noted, facts.file], [true, true, 'package.json']);
  assert.deepEqual([recordsOf(root).tasks, recordsOf(root).acceptance, recordsOf(root).reviews.status], ['current', 'current', 'met']);
  const step = spawnNodeSync(STEP_COMMAND[0], STEP_COMMAND.slice(1), { cwd: root, encoding: 'utf8', env: { ...GIT_ENV, ...CI_ENV } });
  assert.equal(step.status, 0, step.stderr + step.stdout);
  assert.equal(readFileSync(join(root, 'package.json'), 'utf8'), consumerPkg('1.5.0'), 'the step wrote the release file');
  assert.deepEqual(git(root, 'diff', '--name-only', 'HEAD^', 'HEAD').split('\n').sort(), ['CHANGELOG.md', 'package.json']);
  const after = recordsOf(root);
  assert.deepEqual([after.tasks, after.acceptance, after.reviews.status], ['current', 'current', 'met'], tasksItem(root, 'feat', relFacts(root)).reason);
});

test('release-note AC-5 staleness: a citation of the change\'s own record moved to another record\'s number on the base merge still stales', () => {
  const root = provedNote();
  stepCommit(root);
  baseReleases(root, { 'docs/adr/0003-other.md': '# ADR 0003: other\n' });
  git(root, 'merge', '-q', '--no-ff', '--no-commit', 'main');
  put(root, { 'docs/x.md': 'See ADR 0003 for the rule.\n' });
  commitAll(root, 'merge main and cite the base\'s record');
  assert.match(tasksItem(root, 'feat', relFacts(root)).reason, /touches docs\/x\.md/);
});

// ---- branch-numbering-line-rule: a file that already quoted the numbered record's number, on the branch's own rules
// Invariant (R1, R2): the branch's release-edit predicate (releaseEditOf, read by the assign-release step on a change with no train and by the
// staleness of the evidence and the reviews) judges a file holding citations line by line as the train's join check does, so the step's
// numbering of a file that already quoted the record's number is no edit, and any other change of that file is one. Layer: deliver-check's
// predicate and the staleness, over a real git repository and the real step. Suite: deliver-check (deliver-check-records).
const QUOTE = 'An earlier run quoted ADR 0002.\n';
const QUOTED_X = `See ADR [feat] for the rule.\n${QUOTE}`;
const QUOTED_ADR = `${ADR_FEAT}\n${QUOTE}`;
const QUOTED_FLOW = `${flowPage('1.0.0')}\nSee ADR [feat]; an earlier run quoted ADR 0002.\n`;
const NUMBERED_X = `See ADR 0002 for the rule.\n${QUOTE}`;
const NUMBERED_ADR = QUOTED_ADR.replace('ADR [feat]', 'ADR 0002');
const NUMBERED_FLOW = `${flowPage('1.1.0')}\nSee ADR 0002; an earlier run quoted ADR 0002.\n`;
const quotedRepo = (extra) => provedNote({ extra });
const runStep = (root) => spawnNodeSync(STEP_COMMAND[0], STEP_COMMAND.slice(1), { cwd: root, encoding: 'utf8', env: { ...GIT_ENV, ...CI_ENV } });
// A person numbers the record by hand in one commit: `files` on top of the rename. Returns the commit.
const numberByHand = (root, files) => {
  git(root, 'mv', 'docs/adr/feat.md', 'docs/adr/0002-feat.md');
  put(root, files);
  return commitAll(root, 'number the record by hand');
};
const RELEASE_LINES = ['CHANGELOG.md', REL_FILE, 'plugins/core/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json'];

test('branch-numbering-line-rule AC-1 AC-2 AC-3 AC-4 R1 releaseEditOf: the step\'s numbering of files that already quoted the number is no edit, any other change of them is one', () => {
  const root = quotedRepo({ 'docs/x.md': QUOTED_X, 'docs/adr/feat.md': QUOTED_ADR, 'docs/openspec-flow.md': QUOTED_FLOW });
  const step = runStep(root);
  assert.equal(step.status, 0, step.stderr + step.stdout);
  assert.equal(readFileSync(join(root, 'docs/x.md'), 'utf8'), NUMBERED_X, 'the step rewrote the quoted file');
  assert.equal(readFileSync(join(root, 'docs/adr/0002-feat.md'), 'utf8'), NUMBERED_ADR, 'the step numbered the record');
  assert.equal(readFileSync(join(root, 'docs/openspec-flow.md'), 'utf8'), NUMBERED_FLOW, 'the step moved the pins and the citation');
  const edit = DC.releaseEditOf(root, 'feat', relFacts(root));
  for (const path of ['docs/x.md', 'docs/adr/0002-feat.md', 'docs/openspec-flow.md', ...RELEASE_LINES]) assert.equal(edit('HEAD^', 'HEAD', path), true, path);

  const rewritten = { 'docs/adr/0002-feat.md': NUMBERED_ADR, 'docs/x.md': NUMBERED_X, 'docs/openspec-flow.md': NUMBERED_FLOW };
  const cases = [
    ['a quoted line also changed', 'docs/x.md', { 'docs/x.md': NUMBERED_X.replace('earlier run quoted ADR 0002.', 'earlier run quoted ADR 0002 twice.') }],
    ['a line added', 'docs/x.md', { 'docs/x.md': `${NUMBERED_X}A new line.\n` }],
    ['the renamed record\'s status changed', 'docs/adr/0002-feat.md', { 'docs/adr/0002-feat.md': NUMBERED_ADR.replace('proposed', 'accepted') }],
    ['the flow page\'s pins moved and a sentence changed', 'docs/openspec-flow.md', { 'docs/openspec-flow.md': NUMBERED_FLOW.replace('Prose of the flow page.', 'A new sentence.') }],
  ];
  for (const [name, path, files] of cases) {
    const hand = quotedRepo({ 'docs/x.md': QUOTED_X, 'docs/adr/feat.md': QUOTED_ADR, 'docs/openspec-flow.md': QUOTED_FLOW });
    numberByHand(hand, { ...rewritten, ...files });
    assert.equal(DC.releaseEditOf(hand, 'feat', relFacts(hand))('HEAD^', 'HEAD', path), false, `${name}: ${path}`);
  }
});

test('branch-numbering-line-rule AC-1 AC-2 AC-4 R2 staleness: the step leaves the evidence and the reviews current over a file that quoted the number, a hand commit that also changes it stales them', () => {
  const root = quotedRepo({ 'docs/x.md': QUOTED_X });
  const step = runStep(root);
  assert.equal(step.status, 0, step.stderr + step.stdout);
  assert.equal(readFileSync(join(root, 'docs/x.md'), 'utf8'), NUMBERED_X);
  const after = recordsOf(root);
  assert.deepEqual([after.tasks, after.acceptance, after.reviews.status], ['current', 'current', 'met'], tasksItem(root, 'feat', relFacts(root)).reason);
  const found = DC.readReviews(root, 'feat', relFacts(root));
  assert.ok(found.length > 0);
  assert.deepEqual(found.map((r) => r.why), found.map(() => null));

  const hand = quotedRepo({ 'docs/x.md': QUOTED_X });
  const sha = numberByHand(hand, {
    'docs/adr/0002-feat.md': ADR_FEAT.replace('ADR [feat]', 'ADR 0002'),
    'docs/openspec-flow.md': flowPage('1.1.0'),
    'docs/x.md': NUMBERED_X.replace('earlier run quoted ADR 0002.', 'earlier run quoted ADR 0002 twice.'),
  });
  const stale = recordsOf(hand);
  assert.deepEqual([stale.tasks, stale.acceptance, stale.reviews.status], ['stale', 'stale', 'open']);
  assert.match(tasksItem(hand, 'feat', relFacts(hand)).reason, new RegExp(`${sha.slice(0, 7)}, which touches docs/x\\.md`));
  assert.ok(DC.readReviews(hand, 'feat', relFacts(hand)).every((r) => r.why));
});

test('release-note AC-4 staleness: without the setting the same commit stales the records', () => {
  const root = provedNote({ config: 'schema: devkit-lite\n' });
  assert.deepEqual(DC.releaseFacts(root, 'feat', relFacts(root)), { applies: false });
  stepCommit(root);
  assert.equal(recordsOf(root).tasks, 'stale');
});

// ---------------------------------------------------------------- coordinator-loop-fixes: the record of declared steps (D-1)
// Invariant: readDeclared reads openspec/changes/<id>/declared.json by D-1's parser decisions: a missing file is no step and no
// error, an unreadable or misshapen file is no step and an error, an entry of an unknown key is skipped. Layer: deliver-check's
// reader, called directly. Suite: deliver-check.

const declaredDir = (body) => {
  const dir = tmpFolder('devkit-declared-');
  if (body !== undefined) writeFileSync(join(dir, 'declared.json'), body);
  return dir;
};

test('coordinator-loop-fixes AC-1 T13 readDeclared: a missing file gives no steps and no error', () => {
  assert.deepEqual(DC.readDeclared?.(declaredDir()), { steps: [], error: null });
});

test('coordinator-loop-fixes AC-1 T14 readDeclared: an empty file gives no steps and an error', () => {
  const r = DC.readDeclared?.(declaredDir(''));
  assert.deepEqual(r?.steps, []);
  assert.equal(typeof r?.error, 'string');
  assert.ok(r.error.length > 0);
});

test('coordinator-loop-fixes AC-1 T15 readDeclared: unparsable JSON, a non-object, version 2 and a non-array steps each give an error', () => {
  const bodies = {
    'unparsable JSON': '{"version": 1, "steps": [',
    'a non-object': '[1, 2]',
    'version 2': JSON.stringify({ version: 2, steps: [] }),
    'a non-array steps': JSON.stringify({ version: 1, steps: { key: 'gate-red' } }),
  };
  for (const [label, body] of Object.entries(bodies)) {
    const r = DC.readDeclared?.(declaredDir(body));
    assert.deepEqual(r?.steps, [], label);
    assert.equal(typeof r?.error, 'string', label);
    assert.ok(r.error.length > 0, label);
  }
});

test('coordinator-loop-fixes AC-1 T16 readDeclared: an entry with an unknown key is skipped, the others kept', () => {
  const red = { key: 'gate-red', phase: 2, at: '2026-11-24T10:00:00.000Z' };
  const round = { key: 'review-round', scope: 'review', round: 3, words: 'one more round', at: '2026-11-24T11:00:00.000Z' };
  const body = JSON.stringify({ version: 1, steps: [red, { key: 'later-key', at: 'x' }, 'not an object', null, round] });
  assert.deepEqual(DC.readDeclared?.(declaredDir(body)), { steps: [red, round], error: null });
  assert.deepEqual(DC.RECORDED_KEYS, ['gate-red', 'review-round']);
});

// ---------------------------------------------------------------- coordinator-loop-fixes: one more review round on the owner's word (D-4)
// Invariant: the code review's round limit is REVIEW_ROUNDS (2) plus the review-scope rounds the owner authorized in declared.json;
// with no record every row reads as before (deadlock after round 2, round 2 after round 1, no `limit` key). Layer: deliver-check's
// nextStep on a built state, and collectState on a git fixture. Suite: deliver-check.

const deadlockRows = (over = {}) => rejectedState({ reviewMd: { consensus: 'FAIL', round: 2 }, ...over });
const staleAfterFix = (over = {}) => state({
  reviewMd: { consensus: 'FAIL', round: 2 },
  reviews: [{ name: 'code-quality-reviewer', verdict: 'REJECTED', current: false }, { name: 'test-coverage-reviewer', verdict: 'APPROVED', current: false }],
  items: { 2: open({ stale: BOTH, rejected: ['code-quality-reviewer'] }) },
  ...over,
});

test('coordinator-loop-fixes AC-7 T32 nextStep: FAIL (round 2/2) with a current rejection and a limit of 3 is fixed, not a deadlock', () => {
  const n = nextStep(deadlockRows({ roundLimit: 3 }));
  assert.equal(n.step, 'fix-review');
  assert.deepEqual(n.reviewers, ['code-quality-reviewer']);
});

test('coordinator-loop-fixes AC-7 T33 nextStep: with a limit of 3 the rejected review, stale after the fix, runs as round 3 with its limit', () => {
  const n = nextStep(staleAfterFix({ roundLimit: 3 }));
  assert.deepEqual([n.step, n.round, n.limit], ['review', 3, 3]);
  assert.deepEqual(n.reviewers, BOTH);
});

test('coordinator-loop-fixes AC-7 T34 nextStep: FAIL (round 3/3) with a current rejection is the deadlock, after round 3', () => {
  const n = nextStep(rejectedState({ reviewMd: { consensus: 'FAIL', round: 3 }, roundLimit: 3 }));
  assert.equal(n.step, 'stop-review-deadlock');
  assert.match(n.reason, /after round 3/);
  assert.deepEqual(n.reviewers, ['code-quality-reviewer']);
});

test('coordinator-loop-fixes AC-7 T35 nextStep: with no roundLimit a review after round 1 carries no limit key, and the deadlock says round 2', () => {
  const n = nextStep(staleAfterFix({ reviewMd: { consensus: 'FAIL', round: 1 } }));
  assert.deepEqual([n.step, n.round], ['review', 2]);
  assert.equal(Object.hasOwn(n, 'limit'), false);
  const limitTwo = nextStep(staleAfterFix({ reviewMd: { consensus: 'FAIL', round: 1 }, roundLimit: 2 }));
  assert.equal(Object.hasOwn(limitTwo, 'limit'), false, 'a limit of 2 is not written either');
  assert.match(nextStep(deadlockRows()).reason, /after round 2/);
});

// Invariant: at the round limit a rejecting verdict, current or stale, stops for the owner until one more round is recorded. Layer:
// deliver-check's nextStep on a built state. Suite: deliver-check.
test('review-round-limit-record AC-4 nextStep: at the round limit a rejected review gone stale after a fix is still the deadlock, naming that reviewer', () => {
  const atTwo = nextStep(staleAfterFix());
  assert.equal(atTwo.step, 'stop-review-deadlock');
  assert.deepEqual(atTwo.reviewers, ['code-quality-reviewer']);
  assert.match(atTwo.reason, /after round 2/);
  const declined = nextStep(staleAfterFix({ reviews: [...staleAfterFix().reviews, { name: 'security-reviewer', verdict: 'DECLINED', current: false }] }));
  assert.deepEqual(declined.reviewers, ['code-quality-reviewer'], 'a stale declined review is no rejection');
  const atThree = nextStep(staleAfterFix({ reviewMd: { consensus: 'FAIL', round: 3 }, roundLimit: 3 }));
  assert.equal(atThree.step, 'stop-review-deadlock');
  assert.match(atThree.reason, /after round 3/);
});

// Invariant: at the round limit a rejecting verdict, current or stale, stops for the owner until one more round is recorded; short of
// that a stale review is reviewed again. Layer: deliver-check's nextStep on a built state. Suite: deliver-check.
test('review-round-limit-record AC-4 nextStep: below the limit, after a passed round, or with no rejecting verdict a stale review is reviewed as before', () => {
  const below = nextStep(staleAfterFix({ reviewMd: { consensus: 'FAIL', round: 1 } }));
  assert.deepEqual([below.step, below.round], ['review', 2], 'below the limit');
  const passed = nextStep(staleAfterFix({ reviewMd: { consensus: 'PASS', round: 2 } }));
  assert.deepEqual([passed.step, passed.round], ['review', 1], 'after a passed round');
  const approvals = nextStep(staleAfterFix({ reviews: BOTH.map((name) => ({ name, verdict: 'APPROVED', current: false })) }));
  assert.deepEqual([approvals.step, approvals.round], ['review', 1], 'with no rejecting verdict');
  const authorized = nextStep(staleAfterFix({ roundLimit: 3 }));
  assert.deepEqual([authorized.step, authorized.round, authorized.limit], ['review', 3, 3], 'with one more round recorded');
});

const declaredAt =(root, steps) => writeFileSync(join(root, 'openspec', 'changes', 'feat', 'declared.json'), typeof steps === 'string' ? steps : JSON.stringify({ version: 1, steps }));
const roundEntry = (scope) => ({ key: 'review-round', ...(scope === undefined ? {} : { scope }), round: 3, words: 'one more round', at: '2026-11-24T10:00:00.000Z' });

test('coordinator-loop-fixes AC-7 T37 collectState: the round limit counts only the review-scope rounds the owner authorized', () => {
  const t = shipRepo();
  const limit = () => collectState(t.root, 'feat', { env: t.env }).roundLimit;
  assert.equal(limit(), 2, 'no record');
  declaredAt(t.root, [roundEntry('review')]);
  assert.equal(limit(), 3, 'one review entry');
  declaredAt(t.root, [roundEntry()]);
  assert.equal(limit(), 3, 'one entry with no scope reads as review');
  declaredAt(t.root, [roundEntry('resolution')]);
  assert.equal(limit(), 2, 'only a resolution entry');
  declaredAt(t.root, '{"version": 1, "steps": [');
  assert.equal(limit(), 2, 'an unreadable record');
});

test('coordinator-loop-fixes AC-7 T113 REVIEW_ROUNDS is the review ceiling of both shipped flows', () => {
  for (const schema of ['devkit', 'devkit-lite']) {
    const flow = JSON.parse(readFileSync(join(here, '..', 'schemas', schema, 'flow.json'), 'utf8'));
    assert.equal(DC.REVIEW_ROUNDS, flow.stages.find((s) => s.id === 'review').ceiling, schema);
  }
});

test('coordinator-loop-fixes AC-7 T141 collectState: an uncommitted declared.json is no plan fix but still a dirty change folder', () => {
  const t = shipRepo();
  declaredAt(t.root, [roundEntry('review')]);
  const record = 'openspec/changes/feat/declared.json';
  let s = collectState(t.root, 'feat', { env: t.env });
  assert.deepEqual(s.planDirty, []);
  assert.deepEqual(s.folderDirty, [record]);
  put(t.root, { 'openspec/changes/feat/design.md': '# Design\n' });
  s = collectState(t.root, 'feat', { env: t.env });
  assert.deepEqual(s.planDirty, ['openspec/changes/feat/design.md']);
  assert.deepEqual([...s.folderDirty].sort(), [record, 'openspec/changes/feat/design.md'].sort());
});

// ---------------------------------------------------------------- coordinator-loop-fixes: a plan revised after the start (D-7)
// Invariant: planDigest is the one digest of the plan files (proposal.md, design.md, tasks.md with every checkbox read as `[ ]`,
// and the .md files under specs/), and planRevision compares it with approval.md's `- Plan:` line; nextStep keeps the plan
// approval stop for a started change only when its approval records a plan the files no longer match. Layer: deliver-check's
// exported functions and nextStep on a built state. Suite: deliver-check.

const PLAN_TEXT = {
  'proposal.md': '# Proposal\n\nWhy.\n',
  'design.md': '# Design\n\nD-1 a decision.\n',
  'tasks.md': '# Tasks\n\n## 1. One\n- [ ] 1.1 code\n- [ ] 1.2 Gate: `true` green\n',
  'specs/s/spec.md': '## ADDED Requirements\n\n### Requirement: A thing\n',
};
// A change folder holding `files` (PLAN_TEXT by default; a null value leaves the file out).
const planDir = (files = {}) => {
  const dir = tmpFolder('devkit-plan-digest-');
  for (const [f, body] of Object.entries({ ...PLAN_TEXT, ...files })) {
    if (body === null) continue;
    mkdirSync(join(dir, f, '..'), { recursive: true });
    writeFileSync(join(dir, f), body);
  }
  return dir;
};
const digestOf = (files) => DC.planDigest?.(planDir(files));

test('coordinator-loop-fixes AC-8 T51 planDigest: ticking a task ([x], [X], [ x]) leaves it equal', () => {
  const before = digestOf();
  assert.match(String(before), /^sha256:[0-9a-f]{12}$/);
  for (const mark of ['[x]', '[X]', '[ x]']) {
    assert.equal(digestOf({ 'tasks.md': PLAN_TEXT['tasks.md'].replace('- [ ] 1.1', `- ${mark} 1.1`) }), before, mark);
  }
  assert.equal(digestOf({ 'tasks.md': PLAN_TEXT['tasks.md'].replaceAll('- [ ]', '- [x]') }), before, 'every task ticked');
});

test('coordinator-loop-fixes AC-8 T52 planDigest: an edit of design.md, of proposal.md, of a spec delta, and a new task line each change it', () => {
  const before = digestOf();
  const edits = {
    'design.md': { 'design.md': `${PLAN_TEXT['design.md']}D-2 another.\n` },
    'proposal.md': { 'proposal.md': `${PLAN_TEXT['proposal.md']}More.\n` },
    'a spec delta': { 'specs/s/spec.md': `${PLAN_TEXT['specs/s/spec.md']}#### Scenario: one\n` },
    'a new task line': { 'tasks.md': `${PLAN_TEXT['tasks.md']}- [ ] 1.3 more\n` },
  };
  for (const [label, files] of Object.entries(edits)) assert.notEqual(digestOf(files), before, label);
});

test('coordinator-loop-fixes AC-8 T53 planDigest: evidence.md, review.md, reviews/x.md and declared.json leave it equal', () => {
  const before = digestOf();
  const after = digestOf({
    'evidence.md': '# Evidence\n', 'review.md': 'Consensus: PASS\n', 'reviews/x.md': 'Verdict: approved\n',
    'declared.json': JSON.stringify({ version: 1, steps: [] }), 'approval.md': '- Status: APPROVED\n',
  });
  assert.equal(after, before);
});

test('coordinator-loop-fixes AC-8 T54 planDigest: a missing design.md and an empty one differ; no specs/ folder adds nothing', () => {
  assert.notEqual(digestOf({ 'design.md': null }), digestOf({ 'design.md': '' }));
  const noSpecs = DC.planDigest?.(planDir({ 'specs/s/spec.md': null }));
  const emptySpecs = planDir({ 'specs/s/spec.md': null, 'specs/s/notes.txt': 'not a spec\n' });
  assert.match(String(noSpecs), /^sha256:[0-9a-f]{12}$/);
  assert.equal(DC.planDigest?.(emptySpecs), noSpecs, 'an absent specs/ folder and one with no .md file give the same digest');
});

test('coordinator-loop-fixes AC-8 T55 planRevision: no - Plan: line gives changed false; an equal one false; a different one true', () => {
  const dir = planDir();
  const plan = DC.planDigest?.(dir);
  const approval = (line) => writeFileSync(join(dir, 'approval.md'), `# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: sha256:000000000000\n${line}- Date: 2026-11-24\n`);
  approval('');
  assert.deepEqual(DC.planRevision?.(dir), { plan, recorded: null, changed: false });
  approval(`- Plan: ${String(plan).toUpperCase().replace('SHA256', 'sha256')}\n`);
  assert.deepEqual(DC.planRevision?.(dir), { plan, recorded: plan, changed: false }, 'an equal one, read without case');
  approval('- Plan: sha256:000000000000\n');
  assert.deepEqual(DC.planRevision?.(dir), { plan, recorded: 'sha256:000000000000', changed: true });
});

const startedState = (plan) => state({
  schema: 'devkit', needsReadiness: true, readiness: 'APPROVED', started: true,
  approval: { status: 'APPROVED', recorded: 'sha256:111111111111', readiness: 'sha256:222222222222', ok: false },
  plan,
  phases: [{ n: 2, title: 'Two', open: ['2.1'], conductor: [], gate: { id: '2.2', done: false, command: 'true' } }],
});

test('coordinator-loop-fixes AC-8 T56 nextStep: a started change whose approval records another plan stops for the approval, with its plan', () => {
  const n = nextStep(startedState({ plan: 'sha256:aaaaaaaaaaaa', recorded: 'sha256:bbbbbbbbbbbb', changed: true }));
  assert.equal(n.step, 'stop-plan-approval');
  assert.equal(n.plan, 'sha256:aaaaaaaaaaaa');
  assert.equal(n.readiness, 'sha256:222222222222');
  const same = nextStep(startedState({ plan: 'sha256:aaaaaaaaaaaa', recorded: 'sha256:aaaaaaaaaaaa', changed: false }));
  assert.equal(same.step, 'implement', 'started, approval not ok, plan not changed: no stop');
});

test('coordinator-loop-fixes AC-8 T94 nextStep on a devkit-lite change: state.plan is null and no stop-plan-approval is given', () => {
  const t = shipRepo();
  put(t.root, {
    'openspec/changes/feat/tasks.md': '## 1. First\n- [x] 1.1 code\n- [ ] 1.2 more\n',
    'openspec/changes/feat/approval.md': '# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: sha256:000000000000\n- Plan: sha256:000000000000\n',
    'openspec/changes/feat/design.md': '# Design\n\nEdited after the tick.\n',
  });
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.equal(s.plan, null);
  assert.notEqual(nextStep(s).step, 'stop-plan-approval');
});

// ---------------------------------------------------------------- coordinator-loop-fixes: a task for the conducting session (D-6)
// Invariant: a task whose description starts with `Conductor:` is the conducting session's: parseTasks marks it, readPhases lists
// the open ones of a phase, nextStep hands them as `conductor-task` when they lead the phase and stops the implementer before the
// first one otherwise; an unticked one holds the gate like any task. Layer: deliver-check's parsers, nextStep and tasksItem.
// Suite: deliver-check.

const CONDUCTOR_TASKS = [
  '## 1. One',
  '- [ ] 1.1 Conductor: run R10 in a real session',
  '- [ ] 1.2 Write the code; the note says Conductor: in passing',
  '- [ ] 1.3 Gate: `true` green',
  '- [x] 1.4 Conductor: done already',
].join('\n');

test('coordinator-loop-fixes AC-9 T62 parseTasks: Conductor: at the start is marked; mid-sentence is not; a Gate: task is not', () => {
  const tasks = parseTasks(CONDUCTOR_TASKS);
  assert.deepEqual(tasks.map((t) => [t.id, t.isConductor]), [['1.1', true], ['1.2', false], ['1.3', false], ['1.4', true]]);
  assert.equal(parseTasks('- [ ] 1.1 Gate: `true` Conductor: x\n')[0].isConductor, false);
});

test('coordinator-loop-fixes AC-9 T63 readPhases: conductor lists the open marked ids; [] when none', () => {
  const root = base();
  put(root, { 'openspec/changes/feat/tasks.md': `# Tasks\n\n${CONDUCTOR_TASKS}\n\n## 2. Two\n- [ ] 2.1 code\n- [ ] 2.2 Gate: \`true\`\n` });
  const phases = readPhases(join(root, 'openspec/changes/feat/tasks.md'));
  assert.deepEqual(phases.map((p) => [p.n, p.open, p.conductor]), [[1, ['1.1', '1.2'], ['1.1']], [2, ['2.1'], []]]);
});

const phaseState = (open, conductor) => state({ phases: [{ n: 3, title: 'Three', open, conductor, gate: { id: '3.9', done: false, command: 'true' } }] });

test('coordinator-loop-fixes AC-9 T64 nextStep: a phase whose first open task is marked gives conductor-task with the leading marked ids', () => {
  const n = nextStep(phaseState(['3.1', '3.2', '3.3', '3.4'], ['3.1', '3.2', '3.4']));
  assert.deepEqual([n.step, n.phase, n.tasks], ['conductor-task', 3, ['3.1', '3.2']]);
  assert.equal(n.reason, 'phase 3 has tasks the conducting session does: 3.1, 3.2');
});

test('coordinator-loop-fixes AC-9 T65 nextStep: an unmarked task before a marked one gives implement with stopAt', () => {
  const n = nextStep(phaseState(['3.1', '3.2', '3.3'], ['3.2', '3.3']));
  assert.deepEqual([n.step, n.phase, n.stopAt], ['implement', 3, '3.2']);
});

test('coordinator-loop-fixes AC-9 T66 nextStep: no marked task gives implement with exactly { phase }', () => {
  const n = nextStep(phaseState(['3.1', '3.2'], []));
  assert.deepEqual(n, { step: 'implement', reason: 'phase 3 has unticked tasks: 3.1, 3.2', phase: 3 });
});

test('coordinator-loop-fixes AC-9 T67 an unticked marked task holds the gate and is listed unticked by tasksItem; ticked, the gate follows', () => {
  const root = base();
  const text = (mark) => `# Tasks\n\n## 1. One\n- [x] 1.1 code\n- [${mark}] 1.2 Conductor: run R10 in a real session\n- [ ] 1.3 Gate: \`true\` green\n`;
  const file = join(root, 'openspec/changes/feat/tasks.md');
  put(root, { 'openspec/changes/feat/tasks.md': text(' ') });
  assert.deepEqual(tasksItem(root, 'feat').details.unticked, ['1.2', '1.3']);
  let n = nextStep(state({ phases: readPhases(file) }));
  assert.deepEqual([n.step, n.tasks], ['conductor-task', ['1.2']]);
  put(root, { 'openspec/changes/feat/tasks.md': text('x') });
  assert.deepEqual(tasksItem(root, 'feat').details.unticked, ['1.3']);
  n = nextStep(state({ phases: readPhases(file) }));
  assert.deepEqual([n.step, n.task], ['gate', '1.3']);
});

// ---------------------------------------------------------------- coordinator-loop-fixes: a delivered change on a branch advanced into the base (D-21)
// Invariant: headInBase tells whether the checkout's head is contained in origin/<facts.base>; ownFiles gives up on such a head as
// before; prItem's merged arm meets a merged pull request whose head is an ancestor of a local head in the base, and still blocks
// a local head with a commit of its own. Layer: deliver-check's exported functions on a real git fixture. Suite: deliver-check.

// main with one commit; branch feat with commit P (the pull request's head); main merges feat and adds a base commit M, and
// origin/main is set to M. The checkout is left on feat at P.
function advancedRepo() {
  const root = gitRepo({ changes: { feat: { 'tasks.md': '- [x] 1.1 a\n' } }, files: { 'src/a.ts': 'a\n' } });
  git(root, 'switch', '-q', '-c', 'feat');
  put(root, { 'src/a.ts': 'feat\n' });
  const P = commitAll(root, 'the change');
  git(root, 'switch', '-q', 'main');
  git(root, 'merge', '-q', '--no-ff', '-m', 'merge feat', 'feat');
  put(root, { 'src/b.ts': 'b\n' });
  const M = commitAll(root, 'a base commit after the merge');
  git(root, 'update-ref', 'refs/remotes/origin/main', M);
  git(root, 'switch', '-q', 'feat');
  return { root, P, M };
}
const factsOn = (root, base = 'main') => gitFacts(root, { base });

test('coordinator-loop-fixes AC-18 T125 headInBase: a head equal to or behind origin/main is in the base; a head of its own, or no head, base or ref, is not', () => {
  const { root, M } = advancedRepo();
  assert.equal(DC.headInBase?.(root, factsOn(root)), true, 'a head behind origin/main');
  git(root, 'merge', '-q', '--ff-only', 'main');
  assert.equal(git(root, 'rev-parse', 'HEAD'), M);
  assert.equal(DC.headInBase?.(root, factsOn(root)), true, 'the head equal to its tip');
  put(root, { 'src/c.ts': 'c\n' });
  commitAll(root, 'a commit of its own');
  assert.equal(DC.headInBase?.(root, factsOn(root)), false, 'a head with a commit of its own');
  git(root, 'reset', '-q', '--hard', M);
  assert.equal(DC.headInBase?.(root, { ...factsOn(root), head: null }), false, 'no head');
  assert.equal(DC.headInBase?.(root, factsOn(root, null)), false, 'no facts.base');
  assert.equal(DC.headInBase?.(root, factsOn(root, 'develop')), false, 'no origin/develop');
});

test('coordinator-loop-fixes AC-18 T126 ownFiles with the head in the base is null, as before; with the head ahead it is the own-files object', () => {
  const { root } = advancedRepo();
  git(root, 'merge', '-q', '--ff-only', 'main');
  assert.equal(DC.ownFiles(root, 'feat', factsOn(root)), null);
  put(root, { 'src/c.ts': 'c\n' });
  commitAll(root, 'a commit of its own');
  const own = DC.ownFiles(root, 'feat', factsOn(root));
  assert.equal(own?.base, 'main');
  assert.equal(own.isOwn('src/c.ts'), true);
});

test('coordinator-loop-fixes AC-18 T131 prItem (merge): a merged pull request on a branch advanced into the base is met; a head of its own still blocks', () => {
  const { root, P, M } = advancedRepo();
  const merged = (headRefOid) => ({ pr: { number: 12, url: 'u', state: 'MERGED', headRefOid }, via: 'branch' });
  const five = (headRefOid) => prItem(root, 'feat', merged(headRefOid), factsOn(root), { merge: true });
  assert.equal(five(P).status, 'met', 'at the local head');
  git(root, 'merge', '-q', '--ff-only', 'main');
  const advanced = five(P);
  assert.equal(advanced.status, 'met', advanced.reason);
  assert.equal(advanced.details.merged, true);
  put(root, { 'src/c.ts': 'c\n' });
  const own = commitAll(root, 'a commit of its own');
  const blocked = five(P);
  assert.equal(blocked.status, 'blocked');
  assert.equal(blocked.reason, `PR #12 merged at ${P.slice(0, 7)}; local head ${own.slice(0, 7)} differs`);
  git(root, 'reset', '-q', '--hard', M);
  git(root, 'switch', '-q', '-c', 'side', P);
  put(root, { 'src/d.ts': 'd\n' });
  const side = commitAll(root, 'a pull request head off the base');
  git(root, 'switch', '-q', 'feat');
  const notAncestor = five(side);
  assert.equal(notAncestor.status, 'blocked', 'the local head in the base, the pull request head not its ancestor');
  assert.equal(notAncestor.reason, `PR #12 merged at ${side.slice(0, 7)}; local head ${M.slice(0, 7)} differs`);
});

// ---------------------------------------------------------------- coordinator-loop-fixes AC-12: the verifier's proof folder in its text (D-8)
// Invariant: pr-verifier.md tells the verifier it writes evidence.md and the output of the runs it records under the change's
// proof/ folder, naming each file in its row, and no longer says evidence.md is the only file it writes. Layer: the agent's
// text. Suite: deliver-check.

test('coordinator-loop-fixes AC-12 T74 pr-verifier.md names the proof/ folder and no longer says "the only file you write"', () => {
  const md = readFileSync(join(here, '..', '..', 'core', 'agents', 'pr-verifier.md'), 'utf8');
  const delivers = md.slice(md.indexOf('## Delivers'));
  assert.ok(delivers.replace(/\s+/g, ' ').includes('you are its only writer; besides it you write only the output of the runs you record, under the change\'s `proof/` folder, and you name each such file in its row'), 'the Delivers sentence');
  assert.ok(!md.includes('the only file you write'), 'the old sentence is gone');
});

// ---------------------------------------------------------------- evidence-variant-needs-test: each variant of a criterion has its own proof (H-1, H-2)
// Invariant: the planner names a proof for each variant a criterion names and the verifier proves each one, recording the
// worst result in one row; the generated copies carry the same text. Layer: the agents' text. Suite: deliver-check.

const evntCopies = (role) => [`plugins/core/agents/${role}.md`, `plugins/compozy/kit/templates/agents/${role}/AGENT.md`, `.compozy/agents/${role}/AGENT.md`];
const evntText = (path) => readFileSync(join(here, '..', '..', '..', path), 'utf8').replace(/\s+/g, ' ');

test('evidence-variant-needs-test AC-1 AC-4 T1 change-planner and its copies name a proof for each variant of a criterion', () => {
  const parts = [
    ['the variant', 'An acceptance criterion that names alternatives ("a change or an archive", a list of states, types or sources) has one variant per alternative'],
    ['the combination', 'a combination of two lists is a variant only when the criterion names the combination'],
    ['the test table', 'The plan\'s test table names, for each variant, the test or the real run that covers it'],
    ['one test for several variants', 'one test serves several variants only when it asserts each'],
    ['the row of a shared test', 'and that test\'s row in the test table says it asserts each of them'],
    ['a variant no test covers', 'A variant no test can cover takes a real run or a named command, never reading the code'],
    ['the cross-check', 'Every variant of every acceptance criterion has its own test, real run or command in the test table'],
    ['the cross-check of a shared test', 'a test shared by several variants has a row that says it asserts each of them'],
  ];
  for (const path of evntCopies('change-planner')) {
    for (const [what, part] of parts) assert.ok(evntText(path).includes(part), `${path} names ${what}`);
  }
  const text = evntText(evntCopies('change-planner')[0]);
  const rule = text.indexOf('Each variant of a criterion has its proof.');
  const check = text.indexOf('Every variant of every acceptance criterion has its own test');
  assert.ok(text.indexOf('4. **Write the artifacts**') < rule && rule < text.indexOf('5. **Cross-check before stopping:**'), 'the rule is in step 4');
  assert.ok(text.indexOf('5. **Cross-check before stopping:**') < check, 'the cross-check is in step 5');
});

test('evidence-variant-needs-test AC-2 AC-4 T2 pr-verifier and its copies need a proof that exercises each variant', () => {
  const variant = 'A criterion that names alternatives ("a change or an archive", a list of states, types or sources) has one variant per alternative';
  const parts = [
    ['the variant', variant],
    ['the combination', 'a combination of two lists is a variant only when the criterion names the combination'],
    ['the proof', 'Each variant needs its own proof: a test or a run that exercises that variant'],
    ['reading as no proof', 'Reading code, a diff or an agent\'s text proves no behaviour'],
    ['the proof of a file\'s text', 'for a criterion about a file\'s text, a command that checks that variant\'s text counts'],
  ];
  for (const path of evntCopies('pr-verifier')) {
    for (const [what, part] of parts) assert.ok(evntText(path).includes(part), `${path} names ${what}`);
  }
  const [source] = evntCopies('pr-verifier');
  const text = evntText(source);
  const at = text.indexOf(variant);
  assert.ok(text.indexOf('## Method') < at && at < text.indexOf('## Delivers'), `${source} holds the rule under Method`);
});

test('evidence-variant-needs-test AC-3 AC-4 T3 pr-verifier and its copies record each variant in one row with the worst result', () => {
  const worst = 'its last cell holds the worst result among them (`fail`, then `no proof`, then `pass`), so it starts with `pass` only when every variant is proven';
  const parts = [
    ['the fail result', 'the proof reads `fail: <variant>: proven only by reading` and the outcome is `defect-found`'],
    ['the no proof result', 'reads `no proof: <variant>: <reason>`, which alone is not a failure'],
    ['the pass result and the order', worst],
    ['the one row', 'A criterion with variants keeps one row: its proof cell names each variant with its proof'],
    ['what the environment could have proven', 'A variant left to reading that the environment could have proven (a test or a run could exercise it here) is a defect'],
    ['what the environment cannot produce', 'A variant the environment cannot produce reads `no proof: <variant>: <reason>`'],
  ];
  const method = [
    ['the failing last cell', 'with the criterion row\'s last cell reading `fail: <variant>: proven only by reading`, naming the unproven variant'],
    ['the no proof last cell', 'when it is the worst result, the criterion row\'s last cell reads `no proof: <variant>: <reason>` likewise'],
  ];
  const delivers = [
    ['the failing last cell', 'When a variant fails, the last cell reads `fail: <variant>: proven only by reading`, naming the unproven variant, never a bare `fail`'],
    ['the no proof last cell', 'when `no proof` is the worst result it reads `no proof: <variant>: <reason>`, likewise naming the variant'],
  ];
  for (const path of evntCopies('pr-verifier')) {
    const text = evntText(path);
    for (const [what, part] of parts) assert.ok(text.includes(part), `${path} names ${what}`);
    for (const [what, part] of method) assert.ok(text.indexOf('## Method') < text.indexOf(part) && text.indexOf(part) < text.indexOf('## Delivers'), `${path} names ${what} under Method`);
    for (const [what, part] of delivers) assert.ok(text.indexOf('## Delivers') < text.indexOf(part), `${path} names ${what} under Delivers`);
  }
  const [source] = evntCopies('pr-verifier');
  const text = evntText(source);
  assert.ok(text.indexOf('## Delivers') < text.indexOf(worst), `${source} holds the row rule under Delivers`);
});

// ---------------------------------------------------------------- plan-real-run-combined-outcomes: a combined real run for each ordering rule (H-1, H-2)
// Invariant: the readiness skill asks, for each ordering rule a plan states, one real-run case that holds both outcomes,
// and the reviewer and its generated copies point to it. Layer: the skill's and the agent's text. Suite: deliver-check.

test('plan-real-run-combined-outcomes AC-1 AC-2 AC-4 T1 the readiness skill asks a combined real run for each ordering rule', () => {
  const path = 'plugins/core/skills/plan-readiness-review/SKILL.md';
  const parts = [
    ['the definition', 'An ordering rule is a statement of the plan that says which of two outcomes wins when both hold'],
    ['the combined case', 'For each ordering rule the plan states, in any artifact, the plan lists one real-run case that holds both outcomes together'],
    ['the winner', 'that case\'s pass condition names the outcome that wins'],
    ['a run per outcome', 'a real-run case per outcome does not prove the order'],
    ['the finding', 'A rule without that case is a `Mandatory before implementation` finding that names the rule and its artifact and asks for one real-run case that holds both outcomes'],
    ['no rule, no finding', 'A plan that states no ordering rule gets no finding from this check'],
  ];
  const text = evntText(path);
  for (const [what, part] of parts) {
    assert.ok(text.includes(part), `${path} names ${what}`);
    assert.ok(text.indexOf('### 7. Review the tasks') < text.indexOf(part) && text.indexOf(part) < text.indexOf('**The release note**'), `${path} names ${what} in step 7, before the release note`);
  }
});

test('plan-real-run-combined-outcomes AC-3 T2 the reviewer and its copies point to the combined real run', () => {
  const parts = [
    ['the check', 'For each ordering rule the plan states (which of two outcomes wins when both hold), check that the plan lists one real-run case that holds both outcomes together'],
    ['the finding', 'a missing case is a `Mandatory before implementation` finding naming the rule'],
  ];
  for (const path of evntCopies('plan-readiness-reviewer')) {
    const text = evntText(path);
    for (const [what, part] of parts) {
      assert.ok(text.includes(part), `${path} names ${what}`);
      assert.ok(text.indexOf('## Method') < text.indexOf(part) && text.indexOf(part) < text.indexOf('## Budget'), `${path} names ${what} under Method, before Budget`);
    }
  }
});

// ---------------------------------------------------------------- planner-preamble-ticks-only-edit: ticks are the only edit after the approval (H-1)
// Invariant: the planner tells the plan's tasks.md preamble to say that the plan files are not edited after the plan
// approval but for ticks, which the loop reads and which do not stale the approval; the generated copies carry the same
// text. Layer: the agent's text. Suite: deliver-check.
test('planner-preamble-ticks-only-edit AC-1 T1 change-planner and its copies say the plan files are not edited after the approval but for ticks', () => {
  const parts = [
    ['the preamble rule', 'In OpenSpec mode, the preamble of `tasks.md` (the lines before its first section) says that the plan files, `tasks.md` included, are not edited after the plan approval but for ticks'],
    ['the ticks the loop reads', "each task's box is ticked in `tasks.md` when the task is done, the loop reads the ticks there"],
    ['the approval kept', 'a tick does not make the approval stale, while any other edit of a plan file does'],
  ];
  for (const path of evntCopies('change-planner')) {
    for (const [what, part] of parts) assert.ok(evntText(path).includes(part), `${path} names ${what}`);
  }
  const raw = readFileSync(join(here, '..', '..', '..', 'plugins/core/agents/change-planner.md'), 'utf8').split('\n');
  const bullet = raw.find((line) => line.startsWith('   - `tasks.md` — checkable'));
  assert.ok(bullet && bullet.includes(parts[0][1]), 'the rule is in the tasks.md bullet of step 4');
});

// ---------------------------------------------------------------- plan-proof-files-extracted-lines: a proof file keeps the extracted lines only (H-1)
// Invariant: the planner tells a task that saves a gate's output under proof/ to keep the extracted
// lines only, never the raw log, and the sentence follows the ticks sentence on the tasks.md bullet; the
// generated copies carry the same text. Layer: the agent's text. Suite: deliver-check.
test('plan-proof-files-extracted-lines AC-1 T1 change-planner and its copies say a proof file keeps the extracted lines only', () => {
  const parts = [
    ['the task it governs', "A task that saves a gate's output under `proof/` keeps the extracted lines only"],
    ['the lines kept', '(the `selected` lines, the `suite:` line, the exit line)'],
    ['the raw log refused', 'never the raw log, since a raw log carries paths and names the repository should not publish'],
  ];
  for (const path of evntCopies('change-planner')) {
    for (const [what, part] of parts) assert.ok(evntText(path).includes(part), `${path} names ${what}`);
  }
  const raw = readFileSync(join(here, '..', '..', '..', 'plugins/core/agents/change-planner.md'), 'utf8').split('\n');
  const bullet = raw.find((line) => line.startsWith('   - `tasks.md` — checkable'));
  assert.ok(
    bullet && bullet.includes("while any other edit of a plan file does. A task that saves a gate's output under `proof/` "),
    'the rule follows the ticks sentence in the tasks.md bullet of step 4',
  );
});

// ---------------------------------------------------------------- planner-grep-checks-and-gate-rows: grep checks and gate parts (H-1)
// Invariant: the planner tells a grep check to name or exclude the change's own new test names, and a
// gate to name each && part as its own literal command line, rule two right after rule one on the tasks.md
// bullet; the generated copies carry the same text. Layer: the agent's text. Suite: deliver-check.
const gcgrBullet = () => {
  const raw = readFileSync(join(here, '..', '..', '..', 'plugins/core/agents/change-planner.md'), 'utf8').split('\n');
  return raw.find((line) => line.startsWith('   - `tasks.md` — checkable'));
};

test('planner-grep-checks-and-gate-rows AC-1 T1 change-planner and its copies say a grep check names or excludes the change\'s own new test names', () => {
  const parts = [
    ['the check it governs', "A check that greps for a text names, or excludes, the change's own new test names among its expected hits"],
    ['the reason', 'since those names may match the same text'],
  ];
  for (const path of evntCopies('change-planner')) {
    for (const [what, part] of parts) assert.ok(evntText(path).includes(part), `${path} names ${what}`);
  }
  const bullet = gcgrBullet();
  assert.ok(
    bullet && bullet.includes('the repository should not publish. A check that greps for a text'),
    'rule one follows the proof-file sentence in the tasks.md bullet of step 4',
  );
});

test('planner-grep-checks-and-gate-rows AC-2 T2 change-planner and its copies say a gate names each part as its own literal command line', () => {
  const parts = [
    ['the gate it governs', 'A gate names each `&&` part of its command as its own literal command line'],
    ['the joined parts refused', 'never two parts joined with `&&`, so that'],
    ['the row deliver-check finds', 'so that `deliver-check` finds an `evidence.md` row for each literal part'],
  ];
  for (const path of evntCopies('change-planner')) {
    for (const [what, part] of parts) assert.ok(evntText(path).includes(part), `${path} names ${what}`);
  }
  const bullet = gcgrBullet();
  assert.ok(
    bullet && bullet.includes('since those names may match the same text. A gate names each `&&` part'),
    'rule two follows rule one in the tasks.md bullet of step 4',
  );
});

// ---------------------------------------------------------------- planner-recounts-stated-counts: a stated count is recomputed from the planned diff (H-1)
// Invariant: the planner recomputes from the planned diff every count the plan states about a file's
// lines or entries before readiness and writes the recomputed figure, the sentence right after the gate-part
// sentence on the tasks.md bullet; the generated copies carry the same text. Layer: the agent's text. Suite:
// deliver-check.
test('planner-recounts-stated-counts AC-1 T1 change-planner and its copies say a stated count is recomputed from the planned diff', () => {
  const parts = [
    ['the moment', 'Before the plan goes to readiness, the planner recomputes from the planned diff'],
    ['the counts it governs', "every count the plan states about a file's lines or entries (lines added, links, keys, entries)"],
    ['the figure written', 'and writes the recomputed figure'],
  ];
  for (const path of evntCopies('change-planner')) {
    for (const [what, part] of parts) assert.ok(evntText(path).includes(part), `${path} names ${what}`);
  }
  const raw = readFileSync(join(here, '..', '..', '..', 'plugins/core/agents/change-planner.md'), 'utf8').split('\n');
  const bullet = raw.find((line) => line.startsWith('   - `tasks.md` — checkable'));
  assert.ok(
    bullet && bullet.includes('row for each literal part. Before the plan goes to readiness'),
    'the recount rule follows the gate-part sentence in the tasks.md bullet of step 4',
  );
});

// ---------------------------------------------------------------- plan-short-tmpdir: a task's TMPDIR is a short folder (H-1)
// Invariant: the planner writes a TMPDIR into a task's command only as a short folder such as /var/tmp/d,
// never one built from the change id, the sentence right after the recount sentence on the tasks.md bullet; no copy holds
// the long prefix and each copy carries the same text, says the task creates the folder first, and says no folder
// under /var/tmp fits 11 bytes on macOS. Layer: the agent's text. Suite: deliver-check.
test('plan-short-tmpdir AC-1 AC-2 T1 change-planner and its copies name a short TMPDIR and no change-id prefix', () => {
  const parts = [
    ['the TMPDIR it governs', 'A `TMPDIR` the plan writes into a task\'s command is a short folder'],
    ['the short folder', 'such as `/var/tmp/d`,'],
    ['the change id refused', 'never one built from the change id'],
    ['the reason', 'since a longer prefix can push the socket paths a test makes under it past their length limit'],
    ['no TMPDIR where none is needed', 'a command the project runs with no `TMPDIR` gets none'],
    ['the folder made first', 'the task creates that folder (`mkdir -p <folder>`) before the command'],
    ['the real path on macOS', 'on macOS `/tmp` and `/var/tmp` resolve under `/private`'],
    ['no macOS folder within the limit', 'no folder under `/var/tmp` on macOS fits a limit of 11 bytes'],
  ];
  const misses = [];
  for (const path of evntCopies('change-planner')) {
    const text = evntText(path);
    for (const [what, part] of parts) if (!text.includes(part)) misses.push(`${path} does not name ${what}`);
    if (text.includes('/var/tmp/devkit-')) misses.push(`${path} holds /var/tmp/devkit-`);
  }
  assert.deepEqual(misses, []);
  const raw = readFileSync(join(here, '..', '..', '..', 'plugins/core/agents/change-planner.md'), 'utf8').split('\n');
  const bullet = raw.find((line) => line.startsWith('   - `tasks.md` — checkable'));
  assert.ok(
    bullet && bullet.includes('and writes the recomputed figure. A `TMPDIR` the plan writes'),
    'the TMPDIR rule follows the recount sentence in the tasks.md bullet of step 4',
  );
});

// ---------------------------------------------------------------- specs-strict-map-every-spec: a predicate is a rule, not code (H-7)
// Invariant: the planner writes a predicate as a rule in words with its test rows, odd inputs included, never as a code
// block to copy; every copy says so, the bullet right after the one on each variant of a criterion. Layer: the agent's text.
// Suite: deliver-check.
test('specs-strict-map-every-spec AC-7 change-planner and its copies ask for a predicate as a rule with its test rows, odd inputs included, never as a code block', () => {
  const parts = [
    ['the bullet', '**A rule, not code.**'],
    ['the rule in words', 'is written in the plan as a rule in words with its test rows'],
    ['the odd inputs', 'odd inputs included'],
    ['no code block', 'never as a code block for the implementer to copy'],
  ];
  const misses = [];
  for (const path of evntCopies('change-planner')) {
    const text = evntText(path);
    for (const [what, part] of parts) if (!text.includes(part)) misses.push(`${path} does not name ${what}: ${part}`);
  }
  assert.deepEqual(misses, []);
  const raw = readFileSync(join(here, '..', '..', '..', 'plugins/core/agents/change-planner.md'), 'utf8').split('\n');
  const variant = raw.findIndex((line) => line.startsWith('   - **Each variant of a criterion has its proof.**'));
  assert.notEqual(variant, -1, 'the bullet on each variant of a criterion');
  assert.ok(raw[variant + 1].startsWith('   - **A rule, not code.**'), 'the rule bullet is the line right after it');
});

// ---------------------------------------------------------------- selective-tests-by-map-2 AC-4, AC-5: the own paths of the branch (D-2)
// Invariant: `branchOwnPaths` gives the paths the selective test run reads, from the same diff as the staleness rule
// (`ownDiffPaths`): the committed paths off the base and the dirty ones, less the release files, sorted; and a reason when
// the rule cannot tell. Layer: the own-files rule of deliver-check.mjs (ADR 0025). Suite: deliver-check.
// The new exports are reached through the DC namespace so that a missing one fails its own test.

const stbmDiff = (root) => {
  const tip = git(root, 'rev-parse', 'refs/remotes/origin/main');
  return DC.ownDiffPaths(root, tip, head(root));
};

test('selective-tests-by-map-2 AC-4 T-27 ownDiffPaths is the committed diff off the base, the release files out', () => {
  const { root } = ownFilesRepo();
  const paths = stbmDiff(root);
  assert.ok(paths instanceof Set);
  assert.ok(paths.has('src/a.ts') && paths.has('src/a.test.ts'), 'the product and test files the branch changed');
  assert.ok(paths.has('openspec/changes/feat/evidence.md'), 'a committed path under openspec/');
  assert.ok(!paths.has('CHANGELOG.md') && !paths.has('plugins/p/.claude-plugin/plugin.json'), 'the release files are out');
  assert.ok(!paths.has('src/other.ts'), 'what only the base changed is not own');
  assert.ok([...paths].every((p) => !RELEASE_FILE.test(p)));
});

test('selective-tests-by-map-2 AC-4 T-27 branchOwnPaths gives the committed and the dirty paths together, release files out, sorted', (t) => {
  realGit(t);
  const { root } = ownFilesRepo();
  put(root, { 'src/b.ts': 'b dirty\n', 'src/new.ts': 'new\n', 'CHANGELOG.md': 'dirty release file\n', 'openspec/changes/feat/untracked.md': 'x\n' });
  const result = DC.branchOwnPaths(root, ownFacts(root));
  assert.equal(result.base, 'main');
  assert.equal(result.why, undefined);
  assert.deepEqual(result.paths, [...new Set(result.paths)].sort(), 'sorted, unique');
  for (const p of ['src/a.ts', 'src/a.test.ts', 'src/b.ts', 'src/new.ts', 'openspec/changes/feat/evidence.md']) assert.ok(result.paths.includes(p), `${p} is own`);
  for (const p of ['CHANGELOG.md', 'plugins/p/.claude-plugin/plugin.json', 'src/other.ts', 'openspec/changes/feat/untracked.md']) assert.ok(!result.paths.includes(p), `${p} is not own`);
});

test('selective-tests-by-map-2 AC-4 T-27 branchOwnPaths of a head inside origin/<base> is the dirty paths only', (t) => {
  realGit(t);
  const { root } = ownFilesRepo({ origin: 'head' });
  put(root, { 'src/b.ts': 'b dirty\n', 'CHANGELOG.md': 'dirty release file\n' });
  assert.deepEqual(DC.branchOwnPaths(root, ownFacts(root)), { base: 'main', paths: ['src/b.ts'] });
  const clean = ownFilesRepo({ origin: 'head' });
  assert.deepEqual(DC.branchOwnPaths(clean.root, ownFacts(clean.root)), { base: 'main', paths: [] });
});

test('selective-tests-by-map-2 AC-4 T-27 branchOwnPaths gives its reason when no base branch, no origin/<base>, no commit or no merge base', (t) => {
  realGit(t);
  const { root } = ownFilesRepo();
  assert.deepEqual(DC.branchOwnPaths(root, gitFacts(root, { base: null })), { base: null, why: 'no base branch' });

  const missing = ownFilesRepo({ origin: 'none' });
  assert.deepEqual(DC.branchOwnPaths(missing.root, ownFacts(missing.root)), { base: 'main', why: 'origin/main is missing' });

  const unborn = ownFilesRepo();
  git(unborn.root, 'switch', '-q', '--orphan', 'unborn');
  assert.equal(ownFacts(unborn.root).head, null);
  assert.deepEqual(DC.branchOwnPaths(unborn.root, ownFacts(unborn.root)), { base: 'main', why: 'no commit' });

  const unrelated = ownFilesRepo();
  git(unrelated.root, 'switch', '-q', '--orphan', 'unrelated');
  put(unrelated.root, { 'src/z.ts': 'z\n' });
  commitAll(unrelated.root, 'an unrelated history');
  assert.deepEqual(DC.branchOwnPaths(unrelated.root, ownFacts(unrelated.root)), { base: 'main', why: 'no merge base with origin/main' });
});

// ---------------------------------------------------------------- review-owner-rounds: the round's copy of the record's reading
// Invariant: the review pack's `recordedOwner` reads declared.json as readDeclared does (an unreadable record refuses on the same
// reason, a round and scope finds words exactly when readDeclared lists a review-round entry of them), and the owner's quoted
// words never move readReviewMd's reading of the section's own Consensus line. Layer: deliver-check's reader against the
// review pack's, called directly. Suite: deliver-check.

test('review-owner-rounds AC-3 the owner command reads declared.json as readDeclared does', () => {
  const entry = (round, words, scope, over = {}) => ({ key: 'review-round', ...(scope === undefined ? {} : { scope }), round, words, at: '2026-11-28T10:00:00.000Z', ...over });
  const text = (steps, over = {}) => JSON.stringify({ version: 1, steps, ...over });
  const records = [
    undefined,
    '',
    'not json',
    '[]',
    '{"version":2,"steps":[]}',
    '{"version":1,"steps":"x"}',
    text([entry(3, 'both', 'review'), entry(3, 'resolution words', 'resolution'), entry(4, 'four', 'review')]),
    text([entry(3, 'no scope')]),
    text([entry(3, 'first', 'review'), entry(3, 'second', 'review')]),
    text([{ key: 'gate-red', round: 3, words: 'not a round', scope: 'review' }, entry(5, 'five', 'resolution')]),
    text(['text', null, 7, entry(3, 'after junk', 'review')]),
  ];
  for (const body of records) {
    const dir = declaredDir(body);
    const read = DC.readDeclared(dir);
    for (const scope of ['review', 'resolution']) {
      for (const round of [3, 4, 5]) {
        const label = `${JSON.stringify(body)} ${scope} ${round}`;
        const listed = read.steps.filter((x) => x.key === 'review-round' && (x.scope ?? 'review') === scope && x.round === round && typeof x.words === 'string' && x.words.trim() !== '');
        let found = null;
        let refusal = null;
        try { found = recordedOwner({ changeDir: dir, scope, round }); } catch (e) { refusal = e.message; }
        if (read.error) {
          assert.equal(refusal, `review input invalid: ${join(dir, 'declared.json')}: ${read.error}`, label);
        } else if (listed.length) {
          assert.deepEqual(found, { owner: { round, scope, words: listed.at(-1).words } }, label);
        } else {
          assert.match(refusal ?? '', /^review input invalid: round \d needs the owner's authorization: /, label);
        }
      }
    }
  }
});

test("review-owner-rounds AC-1 readReviewMd reads the section's own Consensus line, not the owner's words", () => {
  const root = gitRepo();
  const args = {
    change: 'feat', changeDir: 'openspec/changes/feat', round: 3, limit: 3, path: 'agents', range: 'main..HEAD', structural: 'PASS', preamble: '',
    bench: [{ reviewer: 'code-quality-reviewer', previous: null, range: null }], owner: { round: 3, scope: 'review', words: 'Consensus: PASS (round 9/9)' },
  };
  const s = validateStage1('code-quality-reviewer', { declined: false, commit: 'e'.repeat(40), uncommitted: false, heading: '## h', read: ['a.mjs'], notRead: [], findings: [{ severity: 'important', location: 'x', text: 'still open' }], sections: '' }, 'e'.repeat(40));
  const text = consolidate({ args, outcomes: [outcomeOf(args, s, {})], failed: [], notes: [] }).text;
  assert.match(text, /^Owner's words for round 3: "`Consensus: PASS \(round 9\/9\)`"$/m);
  put(root, { 'openspec/changes/feat/review.md': text });
  assert.deepEqual(readReviewMd(join(root, 'openspec/changes/feat/review.md')), { consensus: 'FAIL', round: 3 });
});

// ---- lite-plan-approval T4 (D-3): the approval of the short script is read by its plan digest
// Invariant (AC-3, AC-4): `approvalState(dir, { byPlan: true })` is ok only for `- Status: APPROVED` with a `- Plan:` equal to the plan digest now (and the
// release note covered as for the full script); a tick and an evidence.md change no result, a plan edit does, before and after the start; the default call
// keeps its keys. Layer: the checker's approval reader (deliver-check.mjs). Suite: deliver-check-records.
const PLAN_KEYS = ['status', 'recorded', 'readiness', 'plan', 'recordedPlan', 'ok'];
const liteAt = (t) => join(t.root, 'openspec', 'changes', 'feat');
const planApproval = (plan, { release = null, status = 'APPROVED' } = {}) => `# Plan approval: feat\n\n- Status: ${status}\n${plan === null ? '' : `- Plan: ${plan}\n`}${release === null ? '' : `- Release note: ${release}\n`}- Date: 2026-12-06\n- Owner's words: "Aprovo"\n`;
const approvedLite = (opts = {}) => {
  const t = shipRepo(opts);
  const plan = DC.planDigest(liteAt(t));
  put(t.root, { 'openspec/changes/feat/approval.md': planApproval(plan) });
  return { t, plan };
};

test('lite-plan-approval T4 approvalState byPlan: a current plan digest is ok, with no readiness in the answer', () => {
  const { t, plan } = approvedLite();
  const a = approvalState(liteAt(t), { byPlan: true });
  assert.deepEqual(a, { status: 'APPROVED', recorded: null, readiness: null, plan, recordedPlan: plan, ok: true });
  assert.deepEqual(Object.keys(a), PLAN_KEYS);
  assert.equal(DC.planApprovalReason(a), null);
});

test('lite-plan-approval T4 approvalState byPlan: no file, a status that is not APPROVED and an APPROVED with no Plan line read no recorded approval', () => {
  const t = shipRepo();
  const none = approvalState(liteAt(t), { byPlan: true });
  assert.deepEqual([none.status, none.recordedPlan, none.ok], [null, null, false]);
  assert.equal(DC.planApprovalReason(none), 'no recorded owner approval');
  const plan = DC.planDigest(liteAt(t));
  for (const [label, text] of [['not approved', planApproval(plan, { status: 'NEEDS-REVISION' })], ['no plan line', planApproval(null)]]) {
    put(t.root, { 'openspec/changes/feat/approval.md': text });
    const a = approvalState(liteAt(t), { byPlan: true });
    assert.equal(a.ok, false, label);
    assert.equal(DC.planApprovalReason(a), 'no recorded owner approval', label);
  }
});

test('lite-plan-approval T4 approvalState byPlan: a proposal or tasks edit makes the approval stale, before and after the start; a tick and evidence.md do not', () => {
  const { t, plan } = approvedLite();
  const dir = liteAt(t);
  const tasks = readFileSync(join(dir, 'tasks.md'), 'utf8');
  put(t.root, { 'openspec/changes/feat/tasks.md': tasks.replace('- [ ]', '- [x]'), 'openspec/changes/feat/evidence.md': '# Evidence\n' });
  const ticked = approvalState(dir, { byPlan: true });
  assert.equal(ticked.plan, plan, 'a tick changes no digest');
  assert.equal(ticked.ok, true, 'a tick and evidence.md leave the approval');
  for (const [label, file, text] of [
    ['a proposal edit after the start', 'proposal.md', '# Proposal\n\nrewritten\n'],
    ['a task line added after the start', 'tasks.md', `${tasks.replace('- [ ]', '- [x]')}- [ ] 9.9 more\n`],
  ]) {
    put(t.root, { [`openspec/changes/feat/${file}`]: text });
    const a = approvalState(dir, { byPlan: true });
    assert.equal(a.ok, false, label);
    assert.equal(a.recordedPlan, plan, label);
    assert.notEqual(a.plan, plan, label);
    assert.equal(DC.planApprovalReason(a), 'plan changed after approval', label);
  }
  const before = approvedLite().t;
  put(before.root, { 'openspec/changes/feat/proposal.md': '# Proposal\n\nedited before any tick\n' });
  assert.equal(DC.planApprovalReason(approvalState(liteAt(before), { byPlan: true })), 'plan changed after approval', 'before the start too');
});

test('lite-plan-approval T4 approvalState byPlan: the release note is covered as for the full script', () => {
  const t = shipRepo({ extra: REL_CONFIG });
  const dir = liteAt(t);
  put(t.root, { 'openspec/changes/feat/release.md': NOTE_TEXT });
  const plan = DC.planDigest(dir);
  const note = DC.releaseNoteHash(dir);
  put(t.root, { 'openspec/changes/feat/approval.md': planApproval(plan, { release: note }) });
  const covered = approvalState(dir, { byPlan: true });
  assert.deepEqual(covered, { status: 'APPROVED', recorded: null, readiness: null, plan, recordedPlan: plan, release: note, recordedRelease: note, ok: true });
  assert.deepEqual(Object.keys(covered), ['status', 'recorded', 'readiness', 'plan', 'recordedPlan', 'release', 'recordedRelease', 'ok']);
  assert.equal(DC.planApprovalReason(covered), null);
  put(t.root, { 'openspec/changes/feat/release.md': CHANGED_NOTE });
  assert.equal(DC.planApprovalReason(approvalState(dir, { byPlan: true })), 'release note changed after approval', 'a note edit');
  put(t.root, { 'openspec/changes/feat/release.md': NOTE_TEXT, 'openspec/changes/feat/approval.md': planApproval(plan) });
  assert.equal(DC.planApprovalReason(approvalState(dir, { byPlan: true })), 'release note changed after approval', 'a note the approval does not record');
  assert.deepEqual(Object.keys(approvalState(dir, { byPlan: true, release: false })), PLAN_KEYS, 'a caller that passes release: false keeps the plan keys');
});

test('lite-plan-approval T4 approvalState: the default call keeps its four keys on a short-script approval', () => {
  const { t } = approvedLite();
  assert.deepEqual(Object.keys(approvalState(liteAt(t))), ['status', 'recorded', 'readiness', 'ok']);
  assert.equal(approvalState(liteAt(t)).ok, false, 'no readiness to link it');
});

// ---- lite-plan-approval-loose-ends H-1: one helper decides how a change's approval is read
// Invariant (AC-3): `changeApproval` reads a flow 3 `devkit-lite` change by its plan digest, a full-script change by its readiness, and a flow 1 or 2
// `devkit-lite` change never by plan (null with `askedOnly`); a `flow` the caller passes decides over the pin; `readsByPlan` tells the two answers apart.
// Layer: the checker's approval reader (deliver-check.mjs). Suite: deliver-check-records.
const pinned = (t, schema, flow) => put(t.root, { 'openspec/changes/feat/.openspec.yaml': `schema: ${schema}\nx-devkit-flow: ${flow}\n` });
const keptFlow = (n) => JSON.parse(readFileSync(new URL(`../schemas/devkit-lite/flows/${n}.json`, import.meta.url), 'utf8'));
const READINESS_KEYS = ['status', 'recorded', 'readiness', 'ok'];

test('lite-plan-approval-loose-ends AC-3 changeApproval: a flow 3 lite change reads by plan, a full-script change by readiness, a flow 1 or 2 lite change never by plan', () => {
  const { t } = approvedLite();
  const dir = liteAt(t);
  pinned(t, 'devkit-lite', 3);
  const byPlan = DC.changeApproval(t.root, dir);
  assert.deepEqual(byPlan, { ...approvalState(dir, { byPlan: true }), kind: 'plan' }, 'flow 3 lite');
  assert.deepEqual(Object.keys(byPlan), [...PLAN_KEYS, 'kind']);
  assert.equal(byPlan.ok, true);
  assert.equal(DC.readsByPlan(byPlan), true);
  assert.deepEqual(DC.changeApproval(t.root, dir, { askedOnly: true }), byPlan, 'askedOnly keeps a by-plan answer');

  pinned(t, 'devkit', 2);
  const full = DC.changeApproval(t.root, dir);
  assert.deepEqual(full, { ...approvalState(dir), kind: 'readiness' }, 'full script');
  assert.deepEqual(Object.keys(full), [...READINESS_KEYS, 'kind']);
  assert.equal(DC.readsByPlan(full), false);
  assert.deepEqual(DC.changeApproval(t.root, dir, { askedOnly: true }), full, 'a flow with a readiness is asked');

  for (const n of [1, 2]) {
    pinned(t, 'devkit-lite', n);
    const lite = DC.changeApproval(t.root, dir);
    assert.deepEqual(Object.keys(lite), [...READINESS_KEYS, 'kind'], `flow ${n} lite`);
    assert.equal(DC.readsByPlan(lite), false, `flow ${n} lite`);
    assert.equal(DC.changeApproval(t.root, dir, { askedOnly: true }), null, `flow ${n} lite asks no approval`);
  }
});

test('lite-plan-approval-loose-ends AC-3 changeApproval: a flow the caller passes decides over the pin; readsByPlan of null is false', () => {
  const { t } = approvedLite();
  const dir = liteAt(t);
  pinned(t, 'devkit-lite', 3);
  assert.equal(DC.readsByPlan(DC.changeApproval(t.root, dir, { flow: keptFlow(2) })), false, 'flow 2 passed on a flow 3 change');
  pinned(t, 'devkit-lite', 2);
  assert.equal(DC.readsByPlan(DC.changeApproval(t.root, dir, { flow: keptFlow(3) })), true, 'flow 3 passed on a flow 2 change');
  assert.equal(DC.readsByPlan(null), false);
});

// lite-plan-approval-loose-ends-nits AC-1 AC-2. Invariant: changeApproval's answer is approvalState's plus the kind of its reading, 'plan' exactly when the flow is
// the short script's with an approval (isLiteApprovalFlow), whatever else the flow declares, and readsByPlan reads that kind only. Layer: the checker's approval
// reader (deliver-check.mjs). Suite: deliver-check-records.
test('lite-plan-approval-loose-ends-nits AC-1 AC-2 changeApproval: a flow with both a readiness and the short script\'s approval reads by plan; a readiness answer with a plan field still reads as readiness', () => {
  const { t } = approvedLite();
  const dir = liteAt(t);
  pinned(t, 'devkit-lite', 3);
  const flow3 = keptFlow(3);
  const at = flow3.stages.findIndex((s) => s.id === 'approval');
  const both = { ...flow3, stages: [...flow3.stages.slice(0, at), { id: 'readiness', role: 'plan-readiness-reviewer', source: 'artifact', file: 'readiness.md', part: 'plan' }, ...flow3.stages.slice(at)] };
  const byPlan = { ...approvalState(dir, { byPlan: true }), kind: 'plan' };
  const a = DC.changeApproval(t.root, dir, { flow: both });
  assert.deepEqual(a, byPlan, 'by plan wins over the readiness stage');
  assert.equal(a.ok, true);
  assert.equal(DC.readsByPlan(a), true);
  assert.deepEqual(DC.changeApproval(t.root, dir, { flow: both, askedOnly: true }), byPlan);
  pinned(t, 'devkit', 2);
  const full = DC.changeApproval(t.root, dir);
  assert.equal(full.kind, 'readiness');
  assert.equal(DC.readsByPlan({ ...full, plan: 'sha256:0123456789ab' }), false, 'a plan field does not flip the reading');
  assert.equal(DC.readsByPlan(approvalState(dir, { byPlan: true })), false, 'no kind: no key of approvalState\'s answer decides');
  assert.equal(DC.readsByPlan(undefined), false);
});
