// node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs
// deliver-check-archive.test.mjs, part 3 of 3 (fast-suite D-6): its sections "review-openspec-fix: a rejected verdict and the change's review record (spec verdict-files)" to "coordinator-loop-fixes: an id that starts with archive- keeps its own pull request (D-20)", lines 1800 to 3382 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in deliver-check-archive-fixtures.mjs.
// The header of the file before the split: Tests for deliver-check.mjs, part 3 of 3 (suite-speed D-11; the others are deliver-check.test.mjs and deliver-check-cli.test.mjs): the archive steps after the merge (the archive PR, the phase and its rows, the file check, the wait), the skills, agents and docs of those steps, the later field fixes, the verdict files and the commit attribution. What the three parts share is in deliver-check-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, appendFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gitFacts, reviewsItem, makeGh, nextStep, collectState, findChangePr } from './deliver-check.mjs';
import * as DC from './deliver-check.mjs';
import { main as loopMain } from './change-loop.mjs';
import { recordText, SUITE as TRAIN_SUITE } from './delivery-train-fixtures.mjs';
import {
  git, gitRepo, put, commitAll, fakeGh, TASKS_ON_KEY, tasksText, tasksFixture, presetSetup, shipRepo, runCli, mergedPr, ARCHIVE_LISTING,
  ACTIVE_ON_MAIN, ARCHIVE_PRS, NOT_FOUND, retroMd, writeRetro, pm, proposal, SET_LOOP, actionOf,
} from './test-fixtures.mjs';
import {
  review, reviews, withReviews, base, head, mergeMain, onlyOpenspec, s7, changeFiles, prJson, tick, fullEvidence, PR_BODY, driveToReady, readyRepo,
  committedChange, repoRoot, coreAgent, runCi, ciRepo, archivePrRepo, bothEntries, state, open, rejectedState, BOTH, ev, reviewAt, itemsOf,
} from './deliver-check-fixtures.mjs';
import {
  onArchiveBranch, AUTO, AUTO_ARCHIVE, AUTO_DOCS, findRepo, shipSkill, skillRow, FEAT_TASKS, SIX, TEST_READERS, staleOf, sixRepo, testOnlyCommit,
  OKRUN, RUNOF, rollupFx, FLOW_PATH,
} from './deliver-check-archive-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---- review-openspec-fix: a rejected verdict and the change's review record (spec verdict-files)

// base(); A = head; the two readers recorded at A (over: `{ name: verdict }`), committed with nothing else.
function rejectedRepo(over = { 'code-quality-reviewer': 'rejected' }) {
  const root = base();
  const A = head(root);
  const verdicts = { 'code-quality-reviewer': 'approved', 'test-coverage-reviewer': 'approved', ...over };
  put(root, withReviews(Object.fromEntries(Object.entries(verdicts).map(([n, v]) => [n, review(v, A)]))));
  commitAll(root, 'review round');
  return { root, A };
}
// A fix committed in the plan files (or in `path`).
function planFix(root, path = 'openspec/changes/feat/design.md') {
  put(root, { [path]: 'fixed\n' });
  return commitAll(root, 'plan fix');
}
const itemTwo = (root) => reviewsItem(root, 'feat', gitFacts(root));
const NOTED = (A) => `${review('rejected', A)}- [nit] noted\n`;

test('review-openspec-fix 1: a rejected verdict is stale after a commit that touches only openspec/ outside the change\'s review record', () => {
  const { root, A } = rejectedRepo();
  assert.deepEqual(itemTwo(root).details.stale, [], 'control: current before the fix');
  const D = planFix(root);
  const r = itemTwo(root);
  assert.deepEqual(r.details.stale, ['code-quality-reviewer']);
  assert.deepEqual(r.details.rejected, ['code-quality-reviewer']);
  assert.ok(r.reason.includes(`stale code-quality-reviewer (${s7(A)} is behind ${s7(D)}, which touches openspec/changes/feat/design.md)`), r.reason);
});

test('review-openspec-fix 2: a commit of the change\'s reviews/ folder only leaves a rejected verdict current', () => {
  const { root, A } = rejectedRepo();
  put(root, withReviews({ 'code-quality-reviewer': NOTED(A) }));
  commitAll(root, 'record again');
  assert.equal(git(root, 'diff', '--name-only', 'HEAD^', 'HEAD'), 'openspec/changes/feat/reviews/code-quality-reviewer.md');
  const r = itemTwo(root);
  assert.deepEqual(r.details.stale, []);
  assert.deepEqual(r.details.rejected, ['code-quality-reviewer']);
});

test('review-openspec-fix 3: a commit of review.md only leaves a rejected verdict current', () => {
  const { root } = rejectedRepo();
  put(root, { 'openspec/changes/feat/review.md': '# Review: feat\n\nConsensus: FAIL (round 1/2)\n' });
  commitAll(root, 'review.md');
  assert.equal(git(root, 'diff', '--name-only', 'HEAD^', 'HEAD'), 'openspec/changes/feat/review.md');
  assert.deepEqual(itemTwo(root).details.stale, []);
});

test('review-openspec-fix 4: a commit of evidence.md only leaves a rejected verdict current', () => {
  const { root, A } = rejectedRepo();
  put(root, { 'openspec/changes/feat/evidence.md': `Commit: ${A}\n\n# Evidence\n` });
  commitAll(root, 'evidence');
  assert.equal(git(root, 'diff', '--name-only', 'HEAD^', 'HEAD'), 'openspec/changes/feat/evidence.md');
  assert.deepEqual(itemTwo(root).details.stale, []);
});

test('review-openspec-fix 5: a commit of the record together with another openspec/ file makes a rejected verdict stale and names that file', () => {
  const { root, A } = rejectedRepo();
  put(root, { ...withReviews({ 'code-quality-reviewer': NOTED(A) }), 'openspec/changes/feat/tasks.md': '- [x] 1.1 a\n- [x] 1.2 b\n' });
  const C = commitAll(root, 'record and a fix');
  const r = itemTwo(root);
  assert.deepEqual(r.details.stale, ['code-quality-reviewer']);
  assert.ok(r.reason.includes(`stale code-quality-reviewer (${s7(A)} is behind ${s7(C)}, which touches openspec/changes/feat/tasks.md)`), r.reason);
});

test('review-openspec-fix 6: paths that only look like the change\'s review record make a rejected verdict stale', () => {
  for (const p of [
    'openspec/changes/other/reviews/code-quality-reviewer.md',
    'openspec/changes/feat/reviews.md',
    'openspec/changes/feat/reviewsx/a.md',
    'openspec/changes/featx/review.md',
    'openspec/changes/feat/proof/evidence.md',
  ]) {
    const { root } = rejectedRepo();
    planFix(root, p);
    const r = itemTwo(root);
    assert.deepEqual(r.details.stale, ['code-quality-reviewer'], p);
    assert.ok(r.reason.includes(`which touches ${p}`), `${p}: ${r.reason}`);
  }
});

test('review-openspec-fix 7: a test-spared reviewer\'s rejected verdict is stale after a commit of test files only, and its approved peers stay current', () => {
  const root = base();
  const A = head(root);
  put(root, withReviews(Object.fromEntries(SIX.map((n) => [n, review(n === 'spec-reviewer' ? 'rejected' : 'approved', A)]))));
  commitAll(root, 'review round');
  put(root, { 'src/a.test.ts': 't\n' });
  commitAll(root, 'tests only');
  assert.deepEqual(staleOf(root), ['code-quality-reviewer', 'spec-reviewer', 'test-coverage-reviewer']);
});

test('review-openspec-fix 8: a verdict file with no Verdict line is stale after an openspec/-only commit', () => {
  const root = base();
  const A = head(root);
  put(root, withReviews(reviews(A, { 'code-quality-reviewer': `Commit: ${A}\n\n# Review\n` })));
  commitAll(root, 'review round');
  planFix(root);
  const r = itemTwo(root);
  assert.deepEqual(r.details.stale, ['code-quality-reviewer']);
  assert.deepEqual(r.details.rejected, ['code-quality-reviewer']);
});

test('review-openspec-fix 9: a rejecting reviewer outside the six is stale after an openspec/-only commit', () => {
  const { root } = rejectedRepo({ 'perf-reviewer': 'rejected' });
  planFix(root);
  assert.deepEqual(itemTwo(root).details.stale, ['perf-reviewer']);
});

test('review-openspec-fix 10: approved and declined verdicts stay current after an openspec/-only commit outside the record', () => {
  const { root } = rejectedRepo({ 'code-quality-reviewer': 'approved', 'security-reviewer': 'declined' });
  planFix(root);
  const r = itemTwo(root);
  assert.equal(r.status, 'met', r.reason);
  assert.deepEqual(r.details.stale, []);
});

test('review-openspec-fix 11: a test-spared reviewer\'s approved verdict stays current after a commit of test files only', () => {
  const root = sixRepo();
  put(root, { 'src/a.test.ts': 't\n' });
  commitAll(root, 'tests only');
  assert.deepEqual(staleOf(root), [...TEST_READERS].sort());
});

test('review-openspec-fix 12: a plan fix written and not committed leaves a rejected verdict current and hands it to commit', () => {
  const { root } = rejectedRepo();
  put(root, { 'openspec/changes/feat/design.md': 'fixed\n' });
  assert.deepEqual(itemTwo(root).details.stale, []);
  const t = readyRepo();
  rejectedLoop(t);
  commitAll(t.root, 'review round');
  put(t.root, { 'openspec/changes/feat/design.md': 'fixed\n' });
  assert.deepEqual(reviewsItem(t.root, 'feat', gitFacts(t.root)).details.stale, []);
  const n = t.next();
  assert.deepEqual([n.step, n.paths], ['commit', ['openspec/changes/feat/design.md']]);
});

test('review-openspec-fix 13: a merge of main that brings only openspec/ makes a rejected verdict stale and names the merge', () => {
  const root = base();
  git(root, 'switch', '-q', '-c', 'feat');
  const A = head(root);
  put(root, withReviews(reviews(A, { 'code-quality-reviewer': review('rejected', A) })));
  commitAll(root, 'review round');
  git(root, 'switch', '-q', 'main');
  onlyOpenspec(root);
  git(root, 'switch', '-q', 'feat');
  mergeMain(root);
  const M = head(root);
  const r = itemTwo(root);
  assert.deepEqual(r.details.stale, ['code-quality-reviewer']);
  assert.ok(r.reason.includes(`stale code-quality-reviewer (${s7(A)} is behind ${s7(M)}, which touches openspec/changes/other.md)`), r.reason);
});

// The loop on a ready change: A = head, a rejecting round recorded and committed (record only).
function rejectedLoop(t, reviewMd = '# Review: feat\n\nConsensus: FAIL (round 1/2)\n') {
  const A = head(t.root);
  put(t.root, withReviews({ 'code-quality-reviewer': review('rejected', A), 'test-coverage-reviewer': review('approved', A) }));
  put(t.root, changeFiles({ 'review.md': reviewMd }));
  return A;
}

test('review-openspec-fix 14: a rejected round fixed by an openspec/-only commit gets review at round 2 naming only the rejecting reviewer', () => {
  const t = readyRepo();
  rejectedLoop(t);
  commitAll(t.root, 'review round');
  const first = t.next();
  assert.deepEqual([first.step, first.reviewers], ['fix-review', ['code-quality-reviewer']]);
  put(t.root, { 'openspec/changes/feat/design.md': 'fixed\n' });
  commitAll(t.root, 'plan fix');
  assert.equal(git(t.root, 'diff', '--name-only', 'HEAD^', 'HEAD'), 'openspec/changes/feat/design.md');
  const n = t.next();
  assert.deepEqual([n.step, n.round, n.reviewers], ['review', 2, ['code-quality-reviewer']]);
});

test('review-openspec-fix 15: committing a rejecting round\'s record alone, twice, keeps fix-review', () => {
  const t = readyRepo();
  rejectedLoop(t);
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'review round');
  let n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['fix-review', ['code-quality-reviewer']]);
  put(t.root, changeFiles({ 'review.md': '# Review: feat\n\nConsensus: FAIL (round 1/2)\n\nNext: fix.\n' }));
  commitAll(t.root, 'review.md again');
  n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['fix-review', ['code-quality-reviewer']]);
  const paths = git(t.root, 'diff', '--name-only', 'HEAD~2', 'HEAD').split('\n');
  assert.ok(paths.every((p) => p.startsWith('openspec/changes/feat/reviews/') || p === 'openspec/changes/feat/review.md' || p === 'openspec/changes/feat/evidence.md'), paths.join(', '));
});

const FAIL_TWICE = '# Review: feat\n\nConsensus: FAIL (round 1/2)\n\nConsensus: FAIL (round 2/2)\n';

test('review-openspec-fix 16: a round-2 rejection committed with its record stops on stop-review-deadlock', () => {
  const t = readyRepo();
  rejectedLoop(t, FAIL_TWICE);
  commitAll(t.root, 'review round 2');
  const n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['stop-review-deadlock', ['code-quality-reviewer']]);
});

// Invariant: at the round limit a rejecting verdict, current or stale, stops for the owner until one more round is recorded. Layer:
// deliver-check's collectState and nextStep on a git fixture. Suite: deliver-check.
test('review-openspec-fix 17: after the round-2 stop, an openspec/-only commit still stops for the owner, as a product commit does (review-round-limit-record AC-4)', () => {
  const t = readyRepo();
  rejectedLoop(t, FAIL_TWICE);
  commitAll(t.root, 'review round 2');
  assert.equal(t.next().step, 'stop-review-deadlock', 'control');
  planFix(t.root);
  const n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['stop-review-deadlock', ['code-quality-reviewer']]);
});

test('review-openspec-fix 18: the devkit-reviews check fails a rejected review after an openspec/-only fix and names it stale', () => {
  const root = ciRepo();
  const A = head(root);
  put(root, { 'openspec/changes/feat/reviews/test-coverage-reviewer.md': review('rejected', A) });
  commitAll(root, 'rejecting round');
  for (const r of bothEntries(root)) {
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out, /not approved: test-coverage-reviewer \(rejected\)/);
    assert.doesNotMatch(r.out, /stale test-coverage-reviewer/);
  }
  planFix(root);
  for (const r of bothEntries(root)) {
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out, /not approved: test-coverage-reviewer \(rejected\)/);
    assert.match(r.out, /stale test-coverage-reviewer \(/);
  }
});

// ================================================================ jira-entry-followups D-2: a plan fix reaches commit (AC-3, AC-4)

const PLAN_FILE = 'openspec/changes/feat/design.md';

test('jira-entry-followups AC-3 a plan fix edited after a rejecting round is handed to commit, not fix-review', () => {
  const t = readyRepo();
  rejectedLoop(t);
  commitAll(t.root, 'review round');
  assert.equal(t.next().step, 'fix-review', 'control: the rejecting round is committed');
  put(t.root, { [PLAN_FILE]: 'fixed\n' });
  const n = t.next();
  assert.equal(n.step, 'commit', n.reason);
  assert.deepEqual(n.paths, [PLAN_FILE]);
});

// A readyRepo whose code-quality-reviewer rejected at A with the record committed, round 1 of 2.
function roundOneRejected(reviewMd) {
  const t = readyRepo();
  rejectedLoop(t, reviewMd);
  commitAll(t.root, 'review round');
  return t;
}
// A readyRepo whose test-coverage-reviewer approved at A and lists `line` as a finding, the record committed.
function approvedWithFinding(line = '- [important] x\n') {
  const t = readyRepo();
  const A = head(t.root);
  put(t.root, withReviews({ 'code-quality-reviewer': review('approved', A), 'test-coverage-reviewer': `${review('approved', A)}${line}` }));
  commitAll(t.root, 'review round');
  return t;
}

test('jira-entry-followups AC-3 an approved verdict\'s undisposed finding fixed in the plan is handed to commit', () => {
  const t = approvedWithFinding();
  const control = t.next();
  assert.deepEqual([control.step, control.reviewers], ['fix-review', ['test-coverage-reviewer']]);
  put(t.root, { [PLAN_FILE]: 'fixed\n' });
  const n = t.next();
  assert.equal(n.step, 'commit', n.reason);
  assert.deepEqual(n.paths, [PLAN_FILE]);
});

const RECORD_EDITS = {
  'reviews/code-quality-reviewer.md': (A) => `${review('rejected', A)}- [nit] noted\n`,
  'review.md': () => '# Review: feat\n\nConsensus: FAIL (round 1/2)\n\nNext: fix.\n',
  'evidence.md': (A, t) => `${readFileSync(join(t.root, 'openspec/changes/feat/evidence.md'), 'utf8')}\nnote\n`,
};
for (const [file, content] of Object.entries(RECORD_EDITS)) {
  test(`jira-entry-followups AC-3 only the review record uncommitted keeps fix-review: ${file}`, () => {
    const t = roundOneRejected();
    const A = git(t.root, 'rev-parse', 'HEAD~1');
    put(t.root, { [`openspec/changes/feat/${file}`]: content(A, t) });
    const n = t.next();
    assert.deepEqual([n.step, n.reviewers], ['fix-review', ['code-quality-reviewer']]);
  });
}

test('jira-entry-followups AC-3 a plan edit after the round-2 stop still stops', () => {
  const t = roundOneRejected(FAIL_TWICE);
  assert.equal(t.next().step, 'stop-review-deadlock', 'control');
  put(t.root, { [PLAN_FILE]: 'fixed\n' });
  const n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['stop-review-deadlock', ['code-quality-reviewer']]);
});

test('jira-entry-followups AC-3 a plan edit with nothing to fix is not a commit step', () => {
  const t = readyRepo();
  assert.equal(t.next().step, 'ready', 'control');
  put(t.root, { [PLAN_FILE]: 'edited\n' });
  // The step is the one item 5 already gave for uncommitted files in the change folder (push), not the new commit row.
  const n = t.next();
  assert.equal(n.step, 'push', n.reason);
  assert.equal(n.paths, undefined);
});

test('jira-entry-followups AC-4 the committed plan fix gets review at round 2, never fix-review again', () => {
  const t = roundOneRejected();
  assert.equal(t.next().step, 'fix-review', 'control');
  put(t.root, { [PLAN_FILE]: 'fixed\n' });
  assert.equal(t.next().step, 'commit');
  commitAll(t.root, 'plan fix');
  const n = t.next();
  assert.deepEqual([n.step, n.round, n.reviewers], ['review', 2, ['code-quality-reviewer']]);
});

test('jira-entry-followups AC-4 an approved verdict with an undisposed finding goes stale after a plan commit, and its record alone keeps it', () => {
  const t = approvedWithFinding();
  const A = git(t.root, 'rev-parse', 'HEAD~1');
  const recordOnly = approvedWithFinding();
  put(recordOnly.root, withReviews({ 'test-coverage-reviewer': `${review('approved', git(recordOnly.root, 'rev-parse', 'HEAD~1'))}- [important] x\n- [nit] noted\n` }));
  commitAll(recordOnly.root, 'record again');
  const kept = DC.readReviews(recordOnly.root, 'feat').find((r) => r.name === 'test-coverage-reviewer');
  assert.equal(kept.why, null, 'a commit of the record alone keeps it current');
  assert.deepEqual([recordOnly.next().step, recordOnly.next().reviewers], ['fix-review', ['test-coverage-reviewer']]);
  const D = planFix(t.root);
  const stale = DC.readReviews(t.root, 'feat').find((r) => r.name === 'test-coverage-reviewer');
  assert.ok(stale.why.includes(`${s7(A)} is behind ${s7(D)}, which touches ${PLAN_FILE}`), stale.why);
  assert.equal(DC.readReviews(t.root, 'feat').find((r) => r.name === 'code-quality-reviewer').why, null, 'the reviewer with no finding keeps the approved rule');
  const n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['review', ['test-coverage-reviewer']]);
});

for (const [kind, line] of [['fixed in a commit of the history', (A) => `- [important] x · fixed in ${A}\n`], ['refuted', () => '- [important] x · refuted: the test shows it\n']]) {
  test(`jira-entry-followups AC-4 a disposed finding keeps the approved rule: ${kind}`, () => {
    const root = base();
    const A = head(root);
    put(root, withReviews({ 'code-quality-reviewer': review('approved', A), 'test-coverage-reviewer': `${review('approved', A)}${line(A)}` }));
    commitAll(root, 'review round');
    planFix(root);
    assert.deepEqual(itemTwo(root).details.stale, []);
  });
}

test('jira-entry-followups AC-4 a test-spared reviewer\'s approved verdict with an undisposed finding goes stale after a test-only commit', () => {
  const root = base();
  const A = head(root);
  put(root, withReviews({ 'spec-reviewer': `${review('approved', A)}- [important] x\n`, 'adr-reviewer': review('approved', A) }));
  commitAll(root, 'review round');
  testOnlyCommit(root);
  assert.deepEqual(staleOf(root), ['spec-reviewer']);
});

test('jira-entry-followups docs: the ship-change commit row and the flow document name the commit of a plan fix', () => {
  const md = shipSkill();
  assert.match(skillRow(md, 'commit'), /`next\.paths` lists the paths outside `openspec\/`, or, after a review asked for a fix, the change folder's own files the fix left uncommitted; the rest of the change folder and `openspec\/config\.yaml` are staged from `git status`/);
  assert.doesNotMatch(skillRow(md, 'commit'), /lists only the paths outside/);
  const fix = skillRow(md, 'fix-review');
  assert.match(fix, /Then run the loop again: it hands `commit` for what the fix left uncommitted \(or `push` once a PR exists\)/);
  assert.match(fix, /approved review/, 'the words the review-round test pins');
  const flow = readFileSync(join(repoRoot, 'docs', 'openspec-flow.md'), 'utf8');
  const rule = flow.split('\n').find((l) => l.startsWith('**The `Commit:` staleness rule.**')) ?? '';
  assert.match(rule, /an approved or declined verdict that lists an undisposed `blocking` or `important` finding \(no `fixed in <sha>` of a commit in the history of the head, no `refuted:`\), follows the same narrower rule/);
  assert.match(rule, /and `next` stays on `fix-review` while only the record is uncommitted; a plan file edited and not committed is handed to `commit` first/);
  const order = flow.split('\n').find((l) => l.startsWith('**Order of the delivery steps.**')) ?? '';
  assert.match(order, /`commit` for a plan fix before `fix-review`/);
  const review = readFileSync(join(repoRoot, 'plugins', 'core', 'skills', 'review-change', 'SKILL.md'), 'utf8');
  assert.match(review, /for a rejected verdict, or an approved one that still lists an undisposed finding, anything outside the change's own review record/);
});

// ================================================================ commit-attribution (D-7, T26 to T36)

const attributionOfAgent = () => {
  const md = coreAgent('commit-and-pr');
  const a = md.indexOf('## Attribution');
  const b = md.indexOf('## Escalate');
  return a >= 0 && b > a ? md.slice(a, b) : '';
};
const methodOfAgent = () => {
  const md = coreAgent('commit-and-pr');
  return md.slice(md.indexOf('## Method'), md.indexOf('## Attribution'));
};

test('commit-attribution AC-2 T26 the agent\'s Receives names the attribution block', () => {
  const md = coreAgent('commit-and-pr');
  const receives = md.slice(md.indexOf('## Receives'), md.indexOf('## Preconditions'));
  for (const part of ['Attribution (from the caller):', 'Commit trailer:', 'PR footer:', 'Attribution (from the caller): none']) assert.ok(receives.includes(part), part);
});

test('commit-attribution AC-2 T27 with lines given the agent writes exactly those and no other', () => {
  const s = attributionOfAgent();
  assert.ok(s.includes('exactly the text after each `Commit trailer:` line'), s);
  assert.ok(s.includes('Add no other `Co-Authored-By` line, attribution trailer or footer'), s);
});

test('commit-attribution AC-2 T28 with none the agent writes no attribution line', () => {
  assert.ok(attributionOfAgent().includes('Write no `Co-Authored-By` line, no attribution trailer and no footer'));
});

test('commit-attribution AC-2 T29 with no block the agent keeps its earlier rule', () => {
  const s = attributionOfAgent();
  const bullet = s.split('\n').find((l) => l.startsWith('- **No block**')) ?? '';
  assert.ok(bullet.includes('the environment or the user requires'), bullet);
});

test('commit-attribution AC-2 T30 the caller\'s block wins over the agent\'s environment', () => {
  assert.ok(attributionOfAgent().includes('wins over the lines your own environment gives you'));
});

// The text of step `n` of the agent's Method, from its number to the next step's (or the section's end).
const methodStep = (m, n) => {
  const at = m.search(new RegExp(`^${n}\\. `, 'm'));
  assert.ok(at >= 0, `Method step ${n}`);
  const after = m.slice(at).search(new RegExp(`^${n + 1}\\. `, 'm'));
  return after >= 0 ? m.slice(at, at + after) : m.slice(at);
};

test('commit-attribution AC-2 T31 Method steps 3 and 5 point to Attribution and drop the environment rule', () => {
  const m = methodOfAgent();
  assert.match(coreAgent('commit-and-pr'), /^## Attribution$/m, 'the Attribution section exists');
  for (const n of [3, 5]) assert.ok(methodStep(m, n).includes('Attribution below'), `step ${n} points to Attribution: ${methodStep(m, n)}`);
  assert.ok(!m.includes('the environment or the user requires'), m);
});

test('commit-attribution AC-2 T32 Never forbids a line the block does not give', () => {
  const md = coreAgent('commit-and-pr');
  assert.ok(md.slice(md.indexOf('## Never')).includes("add one the caller's attribution block does not give"));
});

for (const [n, step] of [[33, 'commit'], [34, 'open-pr'], [35, 'open-archive-pr']]) {
  test(`commit-attribution AC-1 T${n} the ship-change ${step} row ends the prompt with the attribution block`, () => {
    assert.ok(skillRow(shipSkill(), step).includes('End the prompt with the attribution block (Attribution, above).'));
  });
}

test('commit-attribution AC-1 T36 the ship-change Attribution section holds the block and names no model', () => {
  const md = shipSkill();
  const a = md.indexOf('## Attribution');
  const b = md.indexOf('\n## Loop');
  const s = a >= 0 && b > a ? md.slice(a, b) : '';
  for (const part of ['Attribution (from the caller):', 'Commit trailer: <one line this session ends its commit messages with>', 'PR footer: <one line this session ends its pull-request descriptions with>',
    "The caller's lines win over your own environment's, as the owner's choice: write exactly these and no other Co-Authored-By line, attribution trailer or footer.",
    'Attribution (from the caller): none', 'verbatim', "never take the agent's"]) assert.ok(s.includes(part), part);
  assert.doesNotMatch(s, /Opus|Sonnet|Haiku|noreply/);
});

// ================================================================ forced-merge-path phase 1: an owner's forced merge (design D-1 to D-5, D-12)
// The facts come from fakeGh keys only: the rollup is `pr-view-<n>`, the rules are presetSetup's, contents, compare and commits follow
// the key rule of the fake (`/ { } ?` become `_`). No test reads this repository's git history.

const FMP = 'forced-merge-path 1';
const fmpRoute = (route) => `api-GET-${`repos/{owner}/{repo}/${route}`.replace(/[\/{}?]/g, '_')}`;
const contentsKey = (path, ref) => fmpRoute(`contents/${path}?ref=${ref}`);
const folderFx = (names) => ({ stdout: names.map((name) => ({ name, type: 'file' })) });
const fileFx = (text) => tasksFixture(text);
const STATUS = (context, state) => ({ __typename: 'StatusContext', context, state });
const rule = (...contexts) => [{ type: 'required_status_checks', parameters: { required_status_checks: contexts.map((context) => ({ context })) } }];
const STAGE = (result, sha, commit = sha) => `<!-- devkit-stage evidence result=${result} attempt=1 commit=${sha} -->\nCommit: ${commit}\n\n# Evidence\n`;
const verdictText = (verdict, sha) => `Verdict: ${verdict}\nCommit: ${sha}\n\n# Review\n`;
const BOOM = { exit: 1, stderr: 'gh: boom\n' };
const RULES_KEY = 'api-GET-repos__owner___repo__rules_branches_main';
const EVIDENCE_PATH = 'openspec/changes/feat/evidence.md';
const REVIEWS_PATH = 'openspec/changes/feat/reviews';

// The gate files of change `feat` at `head`: evidence undefined is a passed one recorded at `head`, null is not found, a string is
// its text; `reviews` maps a reviewer to the file text (none: the folder is not found).
function gatesAt(gh, head, { evidence, reviews = {} } = {}) {
  gh.set(contentsKey('openspec/changes/feat/release.md', head), NOT_FOUND);
  gh.set(contentsKey(EVIDENCE_PATH, head), evidence === null ? NOT_FOUND : fileFx(evidence ?? STAGE('passed', head)));
  const names = Object.keys(reviews);
  gh.set(contentsKey(REVIEWS_PATH, head), names.length ? folderFx(names.map((n) => `${n}.md`)) : NOT_FOUND);
  for (const [name, text] of Object.entries(reviews)) gh.set(contentsKey(`${REVIEWS_PATH}/${name}.md`, head), fileFx(text));
}
const approvedAt = (head) => ({ 'code-quality-reviewer': verdictText('approved', head), 'test-coverage-reviewer': verdictText('approved', head) });

// What forcedMerge reads for a merged pull request `n`: its tasks on the default branch, its rollup and its gate files at `head`. The default
// shape is PR 88's: task 9.6 left, `check` SUCCESS, `devkit-reviews` FAILURE, no evidence, one reviewer REJECTED.
const PR88_HEAD = '8'.repeat(40);
const pr88Gates = (head) => ({ evidence: null, reviews: { 'code-quality-reviewer': verdictText('rejected', head), 'test-coverage-reviewer': verdictText('approved', head) } });
function forcedFixtures(t, { n = 12, head = 'b'.repeat(40), rollup = [OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')], ticked = ['1.1', '1.2'], unticked = ['9.6'], gates = pr88Gates(head) } = {}) {
  t.gh.tasksOnDefault('feat', tasksText({ ticked, unticked }));
  t.gh.set(`pr-view-${n}`, rollupFx(rollup));
  gatesAt(t.gh, head, gates);
  return t;
}
const PR88 = mergedPr({ number: 88, url: 'https://github.com/o/r/pull/88', headRefOid: PR88_HEAD });
// PR 88's shape from a checkout on the default branch (the list arm), or on `branch`.
const forcedPm = (opts = {}) => forcedFixtures(pm({ mergedPrs: [PR88], ...opts }), { n: 88, head: PR88_HEAD });
const PR88_TEXTS = ['task 9.6', 'devkit-reviews (FAILURE)', 'evidence.md (missing)', 'reviews/code-quality-reviewer.md (verdict REJECTED)'];
const PR88_REASON = `PR #88 merged by the owner with 4 items open: ${PR88_TEXTS.join('; ')}; run the retro`;
const unreadReason = (n, error) => `cannot tell whether PR #${n} of feat was merged by the owner: ${error}`;

// PR 88 merged, the checkout on the change's own branch `ship/feat`: GitHub still holds the branch (`pr view` finds it, no further pull
// request is open), or deleted it (`pr view` finds none, `pr list --head` lists it merged).
function forcedOnBranch({ n = 88, deleted = false, extra = '', ...fixtures } = {}) {
  const t = shipRepo({ ship: 'merge' });
  driveToReady(t);
  // Settings that change what a ready change does (the train boards it) come after the drive.
  if (extra) {
    appendFileSync(join(t.root, 'openspec/config.yaml'), extra);
    commitAll(t.root, 'settings');
  }
  const sha = head(t.root);
  const merged = prJson({ number: n, url: `https://github.com/o/r/pull/${n}`, state: 'MERGED', headRefOid: sha, body: PR_BODY });
  if (deleted) {
    t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "ship/feat"\n' });
    t.gh.set('pr-list', { stdout: [{ ...merged, headRefName: 'ship/feat', mergedAt: '2026-11-09T14:56:00Z' }] });
  } else {
    t.gh.set('pr-view', { stdout: merged });
    t.gh.set('pr-list', { stdout: [] });
  }
  t.gh.prFiles(n, [FEAT_TASKS, 'src/a.ts']);
  // The default branch still holds the change, and no archive pull request exists (the facts of the post-merge rows).
  t.gh.set(ARCHIVE_LISTING, { stdout: [{ name: '2026-10-01-other' }] });
  t.gh.set(ACTIVE_ON_MAIN, { stdout: { name: 'feat' } });
  t.gh.set(ARCHIVE_PRS, { stdout: [] });
  return forcedFixtures(t, { n, head: sha, gates: pr88Gates(sha), ...fixtures });
}
const stateOf = (t) => collectState(t.root, 'feat', { env: t.env });

// ---- F: the forced signal (D-2)

// A runner of fixtures for forcedChecks: the rules of the default branch, and the rollup of pull request 12 when given.
function checksRepo({ rules, rollup } = {}) {
  const t = findRepo([]);
  presetSetup(t.gh, rules ? { rules } : {});
  if (rollup !== undefined) t.gh.set('pr-view-12', rollupFx(rollup));
  return t;
}
const forcedOf = (t) => DC.forcedChecks(t.run, 12, 'main');

test(`${FMP}: F1 devkit-reviews FAILURE beside a green check is forced by devkit-reviews (FAILURE)`, () => {
  const t = checksRepo({ rollup: [OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')] });
  assert.deepEqual(forcedOf(t), { checks: [{ name: 'devkit-reviews', conclusion: 'FAILURE' }] });
  assert.deepEqual(t.gh.calls().filter((c) => c[0] === 'pr'), [['pr', 'view', '12', '--json', 'statusCheckRollup']]);
});

test(`${FMP}: F2 check FAILURE alone is forced by check (FAILURE)`, () => {
  const t = checksRepo({ rollup: [RUNOF('check', 'FAILURE'), OKRUN('devkit-reviews')] });
  assert.deepEqual(forcedOf(t), { checks: [{ name: 'check', conclusion: 'FAILURE' }] });
});

test(`${FMP}: F3 a required check with no entry is absent`, () => {
  assert.deepEqual(forcedOf(checksRepo({ rollup: [OKRUN('devkit-reviews')] })), { checks: [{ name: 'check', conclusion: 'absent' }] });
});

test(`${FMP}: F4 a required devkit-reviews with no entry is absent`, () => {
  assert.deepEqual(forcedOf(checksRepo({ rollup: [OKRUN('check')] })), { checks: [{ name: 'devkit-reviews', conclusion: 'absent' }] });
});

test(`${FMP}: F5 every required check SUCCESS is not forced`, () => {
  assert.deepEqual(forcedOf(checksRepo({ rollup: [OKRUN('check'), OKRUN('devkit-reviews'), RUNOF('lint', 'FAILURE')] })), { checks: [] }, 'a check no rule requires is not read');
});

test(`${FMP}: F6 devkit-reviews that no rule requires counts only when it reported and is not green`, () => {
  const only = (rollup) => forcedOf(checksRepo({ rules: rule('check'), rollup }));
  assert.deepEqual(only([OKRUN('check')]), { checks: [] }, 'absent');
  assert.deepEqual(only([OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')]), { checks: [{ name: 'devkit-reviews', conclusion: 'FAILURE' }] }, 'reported FAILURE');
  assert.deepEqual(only([OKRUN('check'), OKRUN('devkit-reviews')]), { checks: [] }, 'reported SUCCESS');
});

test(`${FMP}: F7 a status context entry is read like a check run of that name`, () => {
  assert.deepEqual(forcedOf(checksRepo({ rollup: [STATUS('check', 'FAILURE'), OKRUN('devkit-reviews')] })), { checks: [{ name: 'check', conclusion: 'FAILURE' }] });
  assert.deepEqual(forcedOf(checksRepo({ rollup: [STATUS('check', 'SUCCESS'), OKRUN('devkit-reviews')] })), { checks: [] });
});

test(`${FMP}: F8 two entries of one name are green only when both are SUCCESS`, () => {
  const want = { checks: [{ name: 'check', conclusion: 'FAILURE' }] };
  assert.deepEqual(forcedOf(checksRepo({ rollup: [OKRUN('check'), RUNOF('check', 'FAILURE'), OKRUN('devkit-reviews')] })), want);
  assert.deepEqual(forcedOf(checksRepo({ rollup: [RUNOF('check', 'FAILURE'), OKRUN('check'), OKRUN('devkit-reviews')] })), want);
});

test(`${FMP}: F9 SKIPPED, NEUTRAL and an empty conclusion are not green`, () => {
  assert.deepEqual(DC.notGreen([RUNOF('check', 'SKIPPED'), RUNOF('devkit-reviews', 'NEUTRAL')], ['check', 'devkit-reviews']),
    [{ name: 'check', conclusion: 'SKIPPED' }, { name: 'devkit-reviews', conclusion: 'NEUTRAL' }]);
  assert.deepEqual(DC.notGreen([RUNOF('check', null), OKRUN('devkit-reviews')], ['check', 'devkit-reviews']), [{ name: 'check', conclusion: 'PENDING' }]);
  assert.deepEqual(DC.notGreen([], []), []);
  assert.deepEqual(DC.notGreen([OKRUN('check')], ['check']), []);
});

test(`${FMP}: F9 notGreen lists the required checks in rule order, then devkit-reviews when no rule requires it`, () => {
  const rollup = [RUNOF('devkit-reviews', 'FAILURE'), RUNOF('lint', 'FAILURE'), RUNOF('check', 'FAILURE'), OKRUN('build')];
  assert.deepEqual(DC.notGreen(rollup, ['check', 'build']), [{ name: 'check', conclusion: 'FAILURE' }, { name: 'devkit-reviews', conclusion: 'FAILURE' }]);
  assert.deepEqual(DC.notGreen(rollup, ['devkit-reviews', 'check']), [{ name: 'devkit-reviews', conclusion: 'FAILURE' }, { name: 'check', conclusion: 'FAILURE' }]);
});

test(`${FMP}: F10 forcedChecks answers an error for a missing rollup, a rules read that fails and a rollup read that fails`, () => {
  const noField = checksRepo();
  noField.gh.set('pr-view-12', { stdout: { number: 12 } });
  assert.deepEqual(forcedOf(noField), { error: 'gh pr view 12 returned no statusCheckRollup' });
  const notList = checksRepo();
  notList.gh.set('pr-view-12', { stdout: { statusCheckRollup: null } });
  assert.deepEqual(forcedOf(notList), { error: 'gh pr view 12 returned no statusCheckRollup' });
  const noRules = checksRepo({ rollup: [OKRUN('check')] });
  noRules.gh.set(RULES_KEY, BOOM);
  assert.deepEqual(forcedOf(noRules), { error: 'gh: boom' });
  const noView = checksRepo();
  noView.gh.set('pr-view-12', BOOM);
  assert.deepEqual(forcedOf(noView), { error: 'gh: boom' });
});

test(`${FMP}: F10 from the default branch a failed forced read blocks naming pull request 12 and reports no mergedLeft`, () => {
  const variants = {
    'a rollup answer without the field': [(t) => t.gh.set('pr-view-12', { stdout: { number: 12 } }), 'gh pr view 12 returned no statusCheckRollup'],
    'a rules read that fails': [(t) => t.gh.set(RULES_KEY, BOOM), 'gh: boom'],
    'a rollup read that fails': [(t) => t.gh.set('pr-view-12', BOOM), 'gh: boom'],
  };
  for (const [name, [break_, error]] of Object.entries(variants)) {
    const t = forcedFixtures(pm());
    break_(t);
    const s = stateOf(t);
    assert.deepEqual(s.unreadMerge, { number: 12, error }, name);
    assert.equal(s.mergedLeft, null, name);
    assert.equal(s.forced, null, name);
    const n = nextStep(s);
    assert.deepEqual([n.step, n.reason], ['blocked', unreadReason(12, error)], name);
    assert.equal(n.number, 12, name);
    assert.doesNotMatch(JSON.stringify(n), /undefined/, name);
    assert.match(s.items[4].reason, new RegExp(`cannot read the PR: ${error.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), name);
  }
});

test(`${FMP}: F11 on the change's own branch the same failed read blocks and never answers implement`, () => {
  const t = forcedOnBranch();
  t.gh.set('pr-view-88', BOOM);
  const s = stateOf(t);
  assert.deepEqual(s.unreadMerge, { number: 88, error: 'gh: boom' });
  const n = nextStep(s);
  assert.deepEqual([n.step, n.reason], ['blocked', unreadReason(88, 'gh: boom')]);
});

// ---- G: the open items at the merged head (D-3)

const GHEAD = 'c'.repeat(40);
const OLD = 'd'.repeat(40);
const OLDER = 'e'.repeat(40);
const gatesRepo = (gates) => {
  const t = findRepo([]);
  gatesAt(t.gh, GHEAD, gates);
  return t;
};
const gatesOf = (t, head = GHEAD) => DC.gatesAtHead(t.run, 'feat', head);
const compareKey = (a, b) => fmpRoute(`compare/${a}...${b}`);
const compareFx = (status, files = []) => ({ stdout: { status, files: files.map((filename) => ({ filename })) } });
const compareCalls = (t) => t.gh.calls().filter((c) => c[0] === 'api' && /\/compare\//.test(c[1]));

test(`${FMP}: G0 a passed evidence and both required reviews approved at the head are no open gate`, () => {
  assert.deepEqual(gatesOf(gatesRepo({ reviews: approvedAt(GHEAD) })), { gates: [] });
});

test(`${FMP}: G1 a missing evidence.md is one gate item`, () => {
  assert.deepEqual(gatesOf(gatesRepo({ evidence: null, reviews: approvedAt(GHEAD) })), { gates: [{ file: 'evidence.md', why: 'missing' }] });
});

test(`${FMP}: G2 an evidence.md whose stage header result is failed is one gate item naming the result`, () => {
  assert.deepEqual(gatesOf(gatesRepo({ evidence: STAGE('failed', GHEAD), reviews: approvedAt(GHEAD) })), { gates: [{ file: 'evidence.md', why: 'result failed' }] });
});

test(`${FMP}: G3 an evidence.md with no stage header, or a malformed one, is one gate item`, () => {
  for (const evidence of [`Commit: ${GHEAD}\n\n# Evidence\n`, `<!-- devkit-stage evidence result=maybe -->\nCommit: ${GHEAD}\n`]) {
    assert.deepEqual(gatesOf(gatesRepo({ evidence, reviews: approvedAt(GHEAD) })), { gates: [{ file: 'evidence.md', why: 'no stage header' }] }, evidence);
  }
});

test(`${FMP}: G3 a passed evidence with no Commit line, or recorded with uncommitted changes, is one gate item`, () => {
  const noLine = `<!-- devkit-stage evidence result=passed attempt=1 commit=${GHEAD} -->\n\n# Evidence\n`;
  assert.deepEqual(gatesOf(gatesRepo({ evidence: noLine, reviews: approvedAt(GHEAD) })), { gates: [{ file: 'evidence.md', why: 'no Commit: line' }] });
  const dirty = `<!-- devkit-stage evidence result=passed attempt=1 commit=${GHEAD} -->\nCommit: ${OLD} (uncommitted changes)\n\n# Evidence\n`;
  assert.deepEqual(gatesOf(gatesRepo({ evidence: dirty, reviews: approvedAt(GHEAD) })), { gates: [{ file: 'evidence.md', why: `${OLD.slice(0, 7)} was recorded with uncommitted changes` }] });
});

test(`${FMP}: G4 an evidence Commit equal to the head, or that the head starts with, is current with no compare call`, () => {
  const t = gatesRepo({ evidence: STAGE('passed', GHEAD), reviews: approvedAt(GHEAD) });
  assert.deepEqual(gatesOf(t), { gates: [] });
  const short = gatesRepo({ evidence: STAGE('passed', GHEAD, GHEAD.slice(0, 7)), reviews: approvedAt(GHEAD.slice(0, 7)) });
  assert.deepEqual(gatesOf(short), { gates: [] });
  assert.deepEqual([compareCalls(t), compareCalls(short)], [[], []]);
});

test(`${FMP}: G5 an older Commit behind only openspec/ files is current, and one compare answers every file recorded at that sha`, () => {
  const t = gatesRepo({ evidence: STAGE('passed', GHEAD, OLD), reviews: approvedAt(OLD) });
  t.gh.set(compareKey(OLD, GHEAD), compareFx('ahead', ['openspec/changes/feat/evidence.md', 'openspec/specs/x/spec.md']));
  assert.deepEqual(gatesOf(t), { gates: [] });
  assert.equal(compareCalls(t).length, 1, 'cached per sha within the run');
  assert.deepEqual(compareCalls(t)[0], ['api', `repos/{owner}/{repo}/compare/${OLD}...${GHEAD}`]);
  const same = gatesRepo({ evidence: STAGE('passed', GHEAD, OLD), reviews: approvedAt(OLD) });
  same.gh.set(compareKey(OLD, GHEAD), compareFx('identical'));
  assert.deepEqual(gatesOf(same), { gates: [] });
});

test(`${FMP}: G6 an older Commit behind a product file is stale and names the file`, () => {
  const t = gatesRepo({ evidence: STAGE('passed', GHEAD, OLD), reviews: approvedAt(GHEAD) });
  t.gh.set(compareKey(OLD, GHEAD), compareFx('ahead', ['openspec/changes/feat/tasks.md', 'src/a.ts']));
  assert.deepEqual(gatesOf(t), { gates: [{ file: 'evidence.md', why: `${OLD.slice(0, 7)} is behind the merged head, which changes src/a.ts` }] });
});

test(`${FMP}: G7 a Commit that is not an ancestor of the head, one too far behind and one that does not resolve are stale`, () => {
  const stale = (answer) => {
    const t = gatesRepo({ evidence: STAGE('passed', GHEAD, OLD), reviews: approvedAt(GHEAD) });
    t.gh.set(compareKey(OLD, GHEAD), answer);
    return gatesOf(t).gates;
  };
  const why = (text) => [{ file: 'evidence.md', why: text }];
  assert.deepEqual(stale(compareFx('diverged', ['src/a.ts'])), why(`${OLD.slice(0, 7)} is not an ancestor of the merged head`));
  assert.deepEqual(stale(compareFx('behind')), why(`${OLD.slice(0, 7)} is not an ancestor of the merged head`));
  const many = Array.from({ length: 300 }, (_, i) => `openspec/n${i}.md`);
  assert.deepEqual(stale(compareFx('ahead', many)), why(`${OLD.slice(0, 7)} is too far behind the merged head to read`));
  assert.deepEqual(stale(NOT_FOUND), why(`${OLD.slice(0, 7)} does not resolve to a commit`));
});

test(`${FMP}: G8 a missing required reviewer, a REJECTED one and an approved one behind a product file are three gate items; a test-spared reviewer behind a test file only is current`, () => {
  const t = gatesRepo({
    evidence: STAGE('passed', GHEAD),
    reviews: {
      'test-coverage-reviewer': verdictText('rejected', GHEAD),
      'perf-reviewer': verdictText('approved', OLDER),
      'spec-reviewer': verdictText('approved', OLD),
    },
  });
  t.gh.set(compareKey(OLDER, GHEAD), compareFx('ahead', ['openspec/a.md', 'src/a.ts']));
  t.gh.set(compareKey(OLD, GHEAD), compareFx('ahead', ['openspec/a.md', 'plugins/x/a.test.mjs']));
  assert.deepEqual(gatesOf(t), {
    gates: [
      { file: 'reviews/code-quality-reviewer.md', why: 'missing' },
      { file: 'reviews/test-coverage-reviewer.md', why: 'verdict REJECTED' },
      { file: 'reviews/perf-reviewer.md', why: `${OLDER.slice(0, 7)} is behind the merged head, which changes src/a.ts` },
    ],
  });
});

test(`${FMP}: G8 a review with no Verdict line, a DECLINED one and a non-md entry`, () => {
  const t = findRepo([]);
  gatesAt(t.gh, GHEAD, { evidence: STAGE('passed', GHEAD), reviews: { 'code-quality-reviewer': `Commit: ${GHEAD}\n\n# Review\n`, 'test-coverage-reviewer': verdictText('declined', GHEAD) } });
  t.gh.set(contentsKey(REVIEWS_PATH, GHEAD), { stdout: [{ name: 'code-quality-reviewer.md' }, { name: 'test-coverage-reviewer.md' }, { name: 'notes.txt' }] });
  assert.deepEqual(gatesOf(t), { gates: [{ file: 'reviews/code-quality-reviewer.md', why: 'no verdict line' }] });
});

// One currency rule (jira-entry-followups D-2): an approved verdict that still lists an undisposed [blocking] / [important] finding is
// current only through commits of the change's own review record, on the forced path as in readReviews.
const FIX = 'f'.repeat(40);
const withFinding = (disposition, commit = OLD) => `Verdict: approved\nCommit: ${commit}\n\n# Review\n\n- [important] the retro under-reports a gate${disposition}\n`;
const openGateRepo = (text, files) => {
  const t = gatesRepo({ evidence: STAGE('passed', GHEAD), reviews: { 'code-quality-reviewer': text, 'test-coverage-reviewer': verdictText('approved', GHEAD) } });
  t.gh.set(compareKey(OLD, GHEAD), compareFx('ahead', files));
  return t;
};

test(`${FMP}: G11 an approved verdict that lists an undisposed finding is stale behind a commit outside the review record, and the count includes it`, () => {
  const t = openGateRepo(withFinding(''), ['openspec/changes/feat/tasks.md']);
  assert.deepEqual(gatesOf(t), { gates: [{ file: 'reviews/code-quality-reviewer.md', why: `${OLD.slice(0, 7)} is behind the merged head, which changes openspec/changes/feat/tasks.md` }] });
  const pr = { number: 12, url: 'https://github.com/o/r/pull/12', headRefOid: GHEAD };
  const f = openGateRepo(withFinding(''), ['openspec/changes/feat/tasks.md']);
  presetSetup(f.gh);
  f.gh.set('pr-view-12', rollupFx([OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')]));
  const got = DC.forcedMerge(f.run, 'feat', pr, { base: 'main', unticked: [] });
  assert.equal(got.forced.count, 2);
  assert.ok(got.forced.items.some((i) => i.kind === 'gate' && i.file === 'reviews/code-quality-reviewer.md'));
  // Behind only the change's own review record, it is current.
  assert.deepEqual(gatesOf(openGateRepo(withFinding(''), ['openspec/changes/feat/reviews/code-quality-reviewer.md'])), { gates: [] });
});

test(`${FMP}: G12 the same verdict with the finding disposed (fixed in a sha in history, or refuted) is current as before`, () => {
  const fixed = openGateRepo(withFinding(` · fixed in ${FIX.slice(0, 12)}`), ['openspec/changes/feat/tasks.md']);
  fixed.gh.set(compareKey(FIX.slice(0, 12), GHEAD), compareFx('ahead', ['src/a.ts']));
  assert.deepEqual(gatesOf(fixed), { gates: [] });
  const refuted = openGateRepo(withFinding(' · refuted: the rule is the same'), ['openspec/changes/feat/tasks.md']);
  assert.deepEqual(gatesOf(refuted), { gates: [] });
});

test(`${FMP}: G13 a fixed-in sha that is behind, diverged from or unknown to the merged head leaves the finding undisposed`, () => {
  const fixedIn = FIX.slice(0, 12);
  const cases = [
    ['behind', compareFx('behind', ['src/a.ts'])],
    ['diverged', compareFx('diverged', ['src/a.ts'])],
    ['a sha GitHub does not find (404)', NOT_FOUND],
  ];
  for (const [name, answer] of cases) {
    const t = openGateRepo(withFinding(` · fixed in ${fixedIn}`), ['openspec/changes/feat/tasks.md']);
    t.gh.set(compareKey(fixedIn, GHEAD), answer);
    assert.deepEqual(gatesOf(t), { gates: [{ file: 'reviews/code-quality-reviewer.md', why: `${OLD.slice(0, 7)} is behind the merged head, which changes openspec/changes/feat/tasks.md` }] }, name);
  }
});

test(`${FMP}: G14 a fixed-in sha whose compare fails with anything but a 404 blocks, quoting the error`, () => {
  const fixedIn = FIX.slice(0, 12);
  const t = openGateRepo(withFinding(` · fixed in ${fixedIn}`), ['openspec/changes/feat/tasks.md']);
  t.gh.set(compareKey(fixedIn, GHEAD), BOOM);
  assert.deepEqual(gatesOf(t), { error: 'gh: boom' });
  // From the default branch the same unreadable compare blocks and never forces.
  const f = forcedFixtures(pm(), { gates: { evidence: STAGE('passed', 'b'.repeat(40)), reviews: { 'code-quality-reviewer': withFinding(` · fixed in ${fixedIn}`, 'b'.repeat(40)), 'test-coverage-reviewer': verdictText('approved', 'b'.repeat(40)) } } });
  f.gh.set(compareKey(fixedIn, 'b'.repeat(40)), BOOM);
  const s = stateOf(f);
  assert.deepEqual(s.unreadMerge, { number: 12, error: 'gh: boom' });
  assert.equal(s.forced, null);
  assert.deepEqual([nextStep(s).step, nextStep(s).reason], ['blocked', unreadReason(12, 'gh: boom')]);
});

// forced-merge-release-edit (D-7): on an owner's forced merge the release-edit rule of ADR 0034 decision 5 applies, so a noted change whose
// compare from the evidence commit lists only the files of the assign-release step's commit opens no gate. The fixture sets the compare
// `<recorded>...<head>` and every contents answer the step's commit needs at the recorded commit and at the head.
const STEP_FILES = ['.claude-plugin/marketplace.json', 'plugins/openspec/.claude-plugin/plugin.json', 'CHANGELOG.md', 'docs/adr/0035-feat.md', 'docs/openspec-flow.md'];
const FMRE = 'forced-merge-release-edit';
const RELEASE_PATH = 'openspec/changes/feat/release.md';
const CONFIG_PATH = 'openspec/config.yaml';
const MARKET_PATH = '.claude-plugin/marketplace.json';
const PACK_PATH = 'plugins/openspec/.claude-plugin/plugin.json';
const marketAt = (version) => fileFx(JSON.stringify({ name: 'm', metadata: { version }, plugins: [{ name: 'devkit-openspec', version }] }));
const packAt = (version) => fileFx(JSON.stringify({ name: 'devkit-openspec', version }));
const CONFIGS = {
  tag: fileFx('devkit:\n  release_tag: plugins/openspec/.claude-plugin/plugin.json\n'),
  none: fileFx('devkit:\n  language: en\n'),
  bad: fileFx('devkit:\n  release_tag: notes.txt\n'),
  absent: NOT_FOUND,
};
function releaseStepAt(gh, head, { flow = 'release', extra = [], note = true, config = 'tag', base = true, recorded = OLD, quoted = false } = {}) {
  const set = (path, rev, answer) => gh.set(contentsKey(path, rev), answer);
  set(RELEASE_PATH, head, note ? fileFx('# Release note\n\npacks:\n- devkit-openspec: patch\n\n## t\n\nbody\n') : NOT_FOUND);
  set(CONFIG_PATH, head, CONFIGS[config]);
  set(MARKET_PATH, OLD, marketAt('1.0.0'));
  set(MARKET_PATH, head, marketAt('1.1.0'));
  set(PACK_PATH, OLD, packAt('1.0.0'));
  set(PACK_PATH, head, packAt('1.1.0'));
  const record = fileFx('# Feat\n\nThe record.\n');
  set('docs/adr/0035-feat.md', OLD, NOT_FOUND);
  set('docs/adr/0035-feat.md', head, record);
  set('docs/adr/feat.md', OLD, record);
  set('docs/adr/feat.md', head, NOT_FOUND);
  set('docs/adr', OLD, folderFx(['feat.md']));
  set('docs/adr', head, folderFx(['0035-feat.md']));
  set('docs/decisions', OLD, NOT_FOUND);
  set('docs/decisions', head, NOT_FOUND);
  // `quoted`: both sides of the flow page carry a line that already quoted the record's number (branch-numbering-line-rule R3).
  const quote = quoted ? 'An earlier run quoted ADR 0035.\n' : '';
  set(FLOW_PATH, OLD, fileFx(`See ADR [feat].\n${quote}uses: x # pinned to the commit of v1.0.0\nThe gate reads it.\n`));
  set(FLOW_PATH, head, fileFx(`See ADR 0035.\n${quote}uses: x # pinned to the commit of v1.1.0\nThe gate reads it${flow === 'sentence' ? ' twice' : ''}.\n`));
  for (const path of extra) { set(path, OLD, NOT_FOUND); set(path, head, fileFx('export {};\n')); }
  gh.set(compareKey(recorded, head), {
    stdout: {
      status: 'ahead',
      ...(base ? { base_commit: { sha: OLD } } : {}),
      files: [...STEP_FILES.map((filename) => (filename === 'docs/adr/0035-feat.md' ? { filename, status: 'renamed', previous_filename: 'docs/adr/feat.md' } : { filename, status: 'modified' })), ...extra.map((filename) => ({ filename, status: 'added' }))],
    },
  });
}
const stepRepo = (opts = {}, gates = { evidence: STAGE('passed', GHEAD, OLD), reviews: approvedAt(OLD) }) => {
  const t = gatesRepo(gates);
  releaseStepAt(t.gh, GHEAD, opts);
  return t;
};
const GATE_FILES = ['evidence.md', 'reviews/code-quality-reviewer.md', 'reviews/test-coverage-reviewer.md'];
const behindWhy = (path, sha = OLD) => `${sha.slice(0, 7)} is behind the merged head, which changes ${path}`;
const contentsCalls = (t) => t.gh.calls().filter((c) => c[0] === 'api' && /\/contents\//.test(c[1])).map((c) => c[1]);

test(`${FMRE} AC-1 a noted change behind only the assign-release step's files opens no gate, and forcedMerge counts only the red check`, () => {
  const t = stepRepo();
  assert.deepEqual(gatesOf(t), { gates: [] });
  const reads = contentsCalls(t);
  assert.equal(new Set(reads).size, reads.length, 'each contents key is read at most once');
  presetSetup(t.gh);
  t.gh.set('pr-view-12', rollupFx([OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')]));
  const got = DC.forcedMerge(t.run, 'feat', { number: 12, url: 'https://github.com/o/r/pull/12', headRefOid: GHEAD }, { base: 'main', unticked: [] });
  assert.deepEqual(got.forced.items.filter((i) => i.kind === 'gate'), []);
  assert.equal(got.forced.count, 1, 'only the red devkit-reviews check');
});

test(`${FMRE} AC-2 a step's commit that also edits a sentence of docs/openspec-flow.md opens the evidence and each approved review, naming that file`, () => {
  const t = stepRepo({ flow: 'sentence' });
  assert.deepEqual(gatesOf(t), { gates: GATE_FILES.map((file) => ({ file, why: behindWhy(FLOW_PATH) })) });
});

// branch-numbering-line-rule R3. Invariant: an owner's forced merge reads the same release-edit predicate as the branch (the line rule over a
// file that already quoted the numbered record's number), so the step's commit over such a flow page opens no gate and any other edit of it
// opens each one. Layer: the forced-merge read over the fake GitHub contents. Suite: deliver-check (deliver-check-archive-review-fix).
test('branch-numbering-line-rule AC-1 AC-2 AC-4 R3 a step\'s commit over a flow page that already quoted the number opens no gate, a sentence edited with it opens each', () => {
  assert.deepEqual(gatesOf(stepRepo({ quoted: true })), { gates: [] });
  const t = stepRepo({ quoted: true, flow: 'sentence' });
  assert.deepEqual(gatesOf(t), { gates: GATE_FILES.map((file) => ({ file, why: behindWhy(FLOW_PATH) })) });
});

test(`${FMRE} AC-3 a product commit after the step's opens the evidence naming plugins/x.mjs`, () => {
  const t = stepRepo({ extra: ['plugins/x.mjs'] });
  assert.deepEqual(gatesOf(t), { gates: GATE_FILES.map((file) => ({ file, why: behindWhy('plugins/x.mjs') })) });
});

test(`${FMRE} AC-4 no note, no config, no release_tag or a refused one: the same items as before, naming the first step file`, () => {
  const variants = { 'no note': { note: false }, 'no config': { config: 'absent' }, 'no release_tag': { config: 'none' }, 'a refused release_tag': { config: 'bad' } };
  for (const [name, opts] of Object.entries(variants)) {
    const t = stepRepo(opts);
    assert.deepEqual(gatesOf(t), { gates: GATE_FILES.map((file) => ({ file, why: behindWhy(MARKET_PATH) })) }, name);
    if (opts.note === false) {
      const stepReads = contentsCalls(t).filter((r) => STEP_FILES.some((f) => r.includes(`/contents/${f}?`)));
      assert.deepEqual(stepReads, [], 'with no note, no step file is read');
    }
  }
});

test(`${FMRE} AC-4 a compare of only openspec/ files reads no release note`, () => {
  const t = gatesRepo({ evidence: STAGE('passed', GHEAD, OLD), reviews: approvedAt(OLD) });
  t.gh.set(compareKey(OLD, GHEAD), compareFx('ahead', ['openspec/changes/feat/evidence.md', 'openspec/specs/x/spec.md']));
  assert.deepEqual(gatesOf(t), { gates: [] });
  assert.deepEqual(contentsCalls(t).filter((r) => r.includes('release.md')), []);
});

test(`${FMRE} AC-5 a REJECTED review and an approved one with an undisposed finding stay open across the step's commit`, () => {
  const t = stepRepo({}, { evidence: STAGE('passed', GHEAD, OLD), reviews: { 'code-quality-reviewer': verdictText('rejected', OLD), 'test-coverage-reviewer': withFinding('') } });
  assert.deepEqual(gatesOf(t), {
    gates: [
      { file: 'reviews/code-quality-reviewer.md', why: 'verdict REJECTED' },
      { file: 'reviews/test-coverage-reviewer.md', why: behindWhy(MARKET_PATH) },
    ],
  });
});

test(`${FMRE} AC-5 a declined review with no undisposed finding stays current across the step's commit`, () => {
  const t = stepRepo({}, { evidence: STAGE('passed', GHEAD, OLD), reviews: { 'code-quality-reviewer': verdictText('declined', OLD), 'test-coverage-reviewer': verdictText('approved', OLD) } });
  assert.deepEqual(gatesOf(t), { gates: [] });
});

test(`${FMRE} AC-5 a declined review with an undisposed finding stays open across the step's commit`, () => {
  const declinedWithFinding = withFinding('').replace('Verdict: approved', 'Verdict: declined');
  const t = stepRepo({}, { evidence: STAGE('passed', GHEAD, OLD), reviews: { 'code-quality-reviewer': declinedWithFinding, 'test-coverage-reviewer': verdictText('approved', OLD) } });
  assert.deepEqual(gatesOf(t), { gates: [{ file: 'reviews/code-quality-reviewer.md', why: behindWhy(MARKET_PATH) }] });
});

test(`${FMRE} AC-1 the compare's base_commit sha is the recorded side's ref, and the recorded sha is without it`, () => {
  const short = OLD.slice(0, 7);
  const t = stepRepo({ recorded: short }, { evidence: STAGE('passed', GHEAD, short), reviews: approvedAt(short) });
  assert.deepEqual(gatesOf(t), { gates: [] });
  assert.deepEqual(contentsCalls(t).filter((r) => r.endsWith(`ref=${short}`)), [], 'no contents key at the short sha');
  const bare = stepRepo({ base: false });
  assert.deepEqual(gatesOf(bare), { gates: [] });
});

test(`${FMRE} blocked a failed or empty read of the release comparison ends gatesAtHead with the error`, () => {
  const short = GHEAD.slice(0, 7);
  const cases = [
    ['release.md fails', (t) => t.gh.set(contentsKey(RELEASE_PATH, GHEAD), BOOM), 'gh: boom'],
    ['the config fails', (t) => t.gh.set(contentsKey(CONFIG_PATH, GHEAD), BOOM), 'gh: boom'],
    ['the config has no content string', (t) => t.gh.set(contentsKey(CONFIG_PATH, GHEAD), { stdout: { name: 'config.yaml' } }), `${CONFIG_PATH} at ${short} has no content`],
    ['the marketplace at the recorded commit fails', (t) => t.gh.set(contentsKey(MARKET_PATH, OLD), BOOM), 'gh: boom'],
    ['the marketplace at the head has no content string', (t) => t.gh.set(contentsKey(MARKET_PATH, GHEAD), { stdout: [] }), `${MARKET_PATH} at ${short} has no content`],
    ['docs/adr at the recorded commit fails', (t) => t.gh.set(contentsKey('docs/adr', OLD), BOOM), 'gh: boom'],
  ];
  for (const [name, break_, error] of cases) {
    const t = stepRepo();
    break_(t);
    assert.deepEqual(gatesOf(t), { error }, name);
  }
});

test(`${FMRE} blocked from the default branch a failed release read blocks naming pull request 12 and never forces`, () => {
  const head = 'b'.repeat(40);
  const t = forcedFixtures(pm(), { gates: { evidence: STAGE('passed', head, OLD), reviews: approvedAt(head) } });
  releaseStepAt(t.gh, head);
  t.gh.set(contentsKey(MARKET_PATH, OLD), BOOM);
  const s = stateOf(t);
  assert.deepEqual(s.unreadMerge, { number: 12, error: 'gh: boom' });
  assert.equal(s.forced, null);
  const n = nextStep(s);
  assert.deepEqual([n.step, n.reason], ['blocked', unreadReason(12, 'gh: boom')]);
});

test(`${FMP}: G9 gatesAtHead answers an error for a contents read that fails, a folder where a file is expected and a file where the folder is expected`, () => {
  const short = GHEAD.slice(0, 7);
  const base = () => gatesRepo({ reviews: approvedAt(GHEAD) });
  const cases = [
    ['a contents read that fails', (t) => t.gh.set(contentsKey(EVIDENCE_PATH, GHEAD), BOOM), 'gh: boom'],
    ['a review read that fails', (t) => t.gh.set(contentsKey(`${REVIEWS_PATH}/code-quality-reviewer.md`, GHEAD), BOOM), 'gh: boom'],
    ['a reviews listing that fails', (t) => t.gh.set(contentsKey(REVIEWS_PATH, GHEAD), BOOM), 'gh: boom'],
    ['evidence answered as a folder', (t) => t.gh.set(contentsKey(EVIDENCE_PATH, GHEAD), { stdout: [{ name: 'x' }] }), `${EVIDENCE_PATH} at ${short} has no content`],
    ['evidence with no content string', (t) => t.gh.set(contentsKey(EVIDENCE_PATH, GHEAD), { stdout: { name: 'evidence.md' } }), `${EVIDENCE_PATH} at ${short} has no content`],
    ['a review answered as a folder', (t) => t.gh.set(contentsKey(`${REVIEWS_PATH}/code-quality-reviewer.md`, GHEAD), { stdout: [] }), `${REVIEWS_PATH}/code-quality-reviewer.md at ${short} has no content`],
    ['reviews answered as a file', (t) => t.gh.set(contentsKey(REVIEWS_PATH, GHEAD), { stdout: { name: 'reviews', content: 'x' } }), `${REVIEWS_PATH} at ${short} is not a folder`],
    ['a compare read that fails', (t) => { t.gh.set(contentsKey(EVIDENCE_PATH, GHEAD), fileFx(STAGE('passed', GHEAD, OLD))); t.gh.set(compareKey(OLD, GHEAD), BOOM); }, 'gh: boom'],
    ['a compare answer with no file list', (t) => { t.gh.set(contentsKey(EVIDENCE_PATH, GHEAD), fileFx(STAGE('passed', GHEAD, OLD))); t.gh.set(compareKey(OLD, GHEAD), { stdout: { status: 'ahead' } }); }, `compare ${OLD.slice(0, 7)}...${short} has no file list`],
    ['a compare answer that is not JSON', (t) => { t.gh.set(contentsKey(EVIDENCE_PATH, GHEAD), fileFx(STAGE('passed', GHEAD, OLD))); t.gh.set(compareKey(OLD, GHEAD), { stdout: 'not json' }); }, 'compare returned unreadable JSON'],
  ];
  for (const [name, break_, error] of cases) {
    const t = base();
    break_(t);
    assert.deepEqual(gatesOf(t), { error }, name);
  }
});

test(`${FMP}: G9 from the default branch an unreadable gate file blocks naming pull request 12 and never forces`, () => {
  const t = forcedFixtures(pm());
  t.gh.set(contentsKey(EVIDENCE_PATH, 'b'.repeat(40)), BOOM);
  const s = stateOf(t);
  assert.deepEqual(s.unreadMerge, { number: 12, error: 'gh: boom' });
  assert.equal(s.forced, null);
  const n = nextStep(s);
  assert.deepEqual([n.step, n.reason], ['blocked', unreadReason(12, 'gh: boom')]);
  const folder = forcedFixtures(pm());
  folder.gh.set(contentsKey(EVIDENCE_PATH, 'b'.repeat(40)), { stdout: [{ name: 'x' }] });
  assert.equal(nextStep(stateOf(folder)).step, 'blocked');
});

test(`${FMP}: G10 on the change's own branch an unreadable gate file blocks and never answers implement`, () => {
  const t = forcedOnBranch();
  t.gh.set(contentsKey(EVIDENCE_PATH, head(t.root)), BOOM);
  const n = nextStep(stateOf(t));
  assert.deepEqual([n.step, n.reason], ['blocked', unreadReason(88, 'gh: boom')]);
});

// ---- forcedMerge combines the two reads (D-3)

test(`${FMP}: forcedMerge is not forced with every required check green, and forced lists tasks, then checks, then gates`, () => {
  const t = findRepo([]);
  presetSetup(t.gh);
  t.gh.set('pr-view-12', rollupFx([OKRUN('check'), OKRUN('devkit-reviews')]));
  const pr = { number: 12, url: 'https://github.com/o/r/pull/12', headRefOid: GHEAD };
  assert.deepEqual(DC.forcedMerge(t.run, 'feat', pr, { base: 'main', unticked: ['9.6'] }), { forced: null });
  assert.equal(t.gh.calls().some((c) => /contents/.test(c[1] ?? '')), false, 'no gate file is read when the merge is not forced');
  t.gh.set('pr-view-12', rollupFx([OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')]));
  gatesAt(t.gh, GHEAD, { evidence: null, reviews: approvedAt(GHEAD) });
  const got = DC.forcedMerge(t.run, 'feat', pr, { base: 'main', unticked: ['9.6', '9.7'] });
  assert.deepEqual(got.forced.items, [
    { kind: 'task', id: '9.6', text: 'task 9.6' },
    { kind: 'task', id: '9.7', text: 'task 9.7' },
    { kind: 'check', name: 'devkit-reviews', conclusion: 'FAILURE', text: 'devkit-reviews (FAILURE)' },
    { kind: 'gate', file: 'evidence.md', why: 'missing', text: 'evidence.md (missing)' },
  ]);
  assert.deepEqual([got.forced.number, got.forced.url, got.forced.head, got.forced.count], [12, pr.url, GHEAD, 4]);
  t.gh.set('pr-view-12', BOOM);
  assert.deepEqual(DC.forcedMerge(t.run, 'feat', pr, { base: 'main', unticked: ['9.6'] }), { error: 'gh: boom' });
});

// ---- E: a tasks read that fails keeps today's answer

test(`${FMP}: E1 a tasks read that fails sets no unreadMerge and keeps item 5 blocked and today's step`, () => {
  const t = pm();
  t.gh.prFiles(12, [FEAT_TASKS]);
  t.gh.set(TASKS_ON_KEY('feat'), BOOM);
  const s = stateOf(t);
  assert.equal(s.unreadMerge, null);
  assert.equal(s.forced, null);
  assert.equal(s.items[4].status, 'blocked');
  assert.match(s.items[4].reason, /gh: boom/);
  assert.equal(nextStep(s).step, 'stop-branch');
  assert.equal(t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'view' && c[2] === '12'), false, 'no forced read was reached');
});

// ---- N: the forced retro and the rows after it (D-4, D-5)

test(`${FMP}: N1 PR 88 from the default branch answers the retro with its exact reason, count and items in order`, () => {
  const t = forcedPm();
  const n = t.next();
  assert.equal(n.step, 'retro');
  assert.equal(n.reason, PR88_REASON);
  assert.deepEqual([n.number, n.base, n.forced.count, n.forced.number, n.forced.url], [88, 'main', 4, 88, PR88.url]);
  assert.equal(n.forced.head, PR88_HEAD);
  assert.deepEqual(n.forced.items.map((i) => i.kind), ['task', 'check', 'gate', 'gate']);
  assert.deepEqual(n.forced.items.map((i) => i.text), PR88_TEXTS);
  assert.deepEqual(n.forced.items[3], { kind: 'gate', file: 'reviews/code-quality-reviewer.md', why: 'verdict REJECTED', text: PR88_TEXTS[3] });
  assert.equal(stateOf(t).mergedLeft, null);
});

// The report of a forced merge read from the change's own branch is the one N5 reads from the default branch: items 1 and 6 open, the rest met,
// exit 1 and the summary that names the retro (D-4).
function assertOpenItems1And6(t) {
  const r = runCli(t, ['feat', '--json']);
  assert.equal(r.code, 1, r.out + r.err);
  const j = JSON.parse(r.out);
  assert.deepEqual(j.items.map((i) => i.status), ['open', 'met', 'met', 'met', 'met', 'open', 'met', 'met']);
  assert.equal(j.items[0].reason, 'not done at the merge: task 9.6; evidence.md (missing); reviews/code-quality-reviewer.md (verdict REJECTED)');
  assert.equal(j.items[5].reason, 'not green at the merge: devkit-reviews (FAILURE)');
  assert.deepEqual([j.met, j.summary, j.next.step, j.next.number], [6, 'merged: archive step retro', 'retro', 88]);
}

test(`${FMP}: N2 PR 88 on the change's own branch with no open pull request answers the retro, never implement`, () => {
  const t = forcedOnBranch();
  const n = nextStep(stateOf(t));
  assert.equal(n.step, 'retro');
  assert.match(n.reason, /^PR #88 merged by the owner with 4 items open: task 9\.6; devkit-reviews \(FAILURE\); /);
  assert.deepEqual([n.number, n.forced.count], [88, 4]);
  assertOpenItems1And6(t);
});

test(`${FMP}: N3 PR 88 from another change's branch answers the retro`, () => {
  const t = forcedPm({ branch: 'ship/other' });
  assert.equal(stateOf(t).branch, 'ship/other');
  const n = t.next();
  assert.equal(n.step, 'retro');
  assert.equal(n.reason, PR88_REASON);
});

test(`${FMP}: N4 PR 88 found with its branch deleted, from its own branch, answers the retro`, () => {
  const t = forcedOnBranch({ deleted: true });
  const n = nextStep(stateOf(t));
  assert.equal(n.step, 'retro');
  assert.equal(n.number, 88);
  assert.equal(n.forced.count, 4);
  assert.ok(t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'list' && c.includes('--head')), 'found by the head branch list');
  assertOpenItems1And6(t);
});

test(`${FMP}: N5 a forced merge opens items 1 and 6 only, exits 1 and says merged: archive step retro`, () => {
  const t = forcedPm();
  const r = runCli(t, ['feat', '--json']);
  assert.equal(r.code, 1, r.out + r.err);
  const j = JSON.parse(r.out);
  assert.deepEqual(j.items.map((i) => i.status), ['open', 'met', 'met', 'met', 'met', 'open', 'met', 'met']);
  assert.equal(j.items[0].reason, 'not done at the merge: task 9.6; evidence.md (missing); reviews/code-quality-reviewer.md (verdict REJECTED)');
  assert.deepEqual(j.items[0].details, { unticked: ['9.6'], missingGates: [], evidence: 'forced' });
  assert.equal(j.items[5].reason, 'not green at the merge: devkit-reviews (FAILURE)');
  assert.deepEqual(j.items[5].details, { required: true, failing: [], pending: [] });
  assert.deepEqual([j.met, j.summary, j.next.step, j.next.number], [6, 'merged: archive step retro', 'retro', 88]);
  assert.equal(j.next.forced.count, 4);
});

test(`${FMP}: N6 every task ticked with devkit-reviews FAILURE stays delivered with today's reason and reads no check`, () => {
  const t = pm({ mergedPrs: [PR88] });
  t.gh.tasksOnDefault('feat', tasksText({ ticked: ['1.1', '9.6'] }));
  t.gh.set('pr-view-88', rollupFx([OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')]));
  const s = stateOf(t);
  assert.equal(s.forced, null);
  assert.equal(s.unreadMerge, null);
  const n = nextStep(s);
  assert.deepEqual([n.step, n.reason, n.number], ['retro', 'the change PR is merged; run the retro', 88]);
  assert.equal('forced' in n, false);
  assert.equal(t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'view' && c[2] === '88'), false, 'no pr view 88 call');
});

test(`${FMP}: N7 a forced merge that bumped the release with no tag asks tag-release before the retro`, () => {
  const t = forcedFixtures(pm({ extra: 'devkit:\n  release_tag: release.json\n' }));
  const merge = '1'.repeat(40);
  const parent = '2'.repeat(40);
  const json = (v) => ({ stdout: { type: 'file', encoding: 'base64', content: Buffer.from(JSON.stringify({ version: v })).toString('base64') } });
  t.gh.set(fmpRoute('pulls/12'), { stdout: { number: 12, merged: true, base: { ref: 'main' }, merge_commit_sha: merge } });
  t.gh.set(contentsKey('release.json', merge), json('1.3.0'));
  t.gh.set(fmpRoute(`git/commits/${merge}`), { stdout: { parents: [{ sha: parent }] } });
  t.gh.set(contentsKey('release.json', parent), json('1.2.0'));
  t.gh.set(fmpRoute('git/ref/tags/v1.3.0'), NOT_FOUND);
  const n = t.next();
  assert.deepEqual([n.step, n.tag, n.number, n.merged], ['tag-release', 'v1.3.0', 12, 'change']);
  t.gh.set(fmpRoute('git/ref/tags/v1.3.0'), { stdout: { ref: 'refs/tags/v1.3.0', object: { type: 'commit', sha: merge } } });
  assert.equal(t.next().step, 'retro');
  assert.equal(t.next().forced.count, 4);
});

test(`${FMP}: N8 a forced merge with every proposal answered archives, then ticks the roadmap, then opens the archive pull request`, () => {
  const t = forcedFixtures(pm());
  writeRetro(t, retroMd(proposal(['CONTRIBUTING.md'], { answer: 'approved' })));
  const archive = t.next();
  assert.equal(archive.step, 'archive');
  assert.equal(archive.create, true);
  const left = tasksText({ ticked: ['1.1'], unticked: ['9.6'] });
  const unticked = onArchiveBranch({ files: { 'CONTRIBUTING.md': 'new\n', 'openspec/roadmap.md': '## Round 3\n- [ ] feat\n' } });
  unticked.gh.tasksOnDefault('feat', left);
  assert.equal(unticked.next().step, 'tick-roadmap');
  assert.equal(unticked.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'view' && c[2] === '12'), false, 'an archived change reads no forced merge');
  const done = onArchiveBranch();
  done.gh.tasksOnDefault('feat', left);
  assert.equal(done.next().step, 'open-archive-pr');
});

test(`${FMP}: N9 a forced merge whose retro has an unanswered proposal stops for the owner's answers`, () => {
  const t = forcedFixtures(pm());
  writeRetro(t, retroMd(proposal(['CONTRIBUTING.md'])));
  const n = t.next();
  assert.equal(n.step, 'stop-retro-answers');
  assert.equal(n.proposals.length, 1);
});

test(`${FMP}: N10 a run on a forced merge leaves tasks.md, readiness.md, approval.md, evidence.md and reviews/ byte-identical`, () => {
  const t = forcedPm();
  const files = {
    'openspec/changes/feat/readiness.md': '# Readiness\n\n- Status: APPROVED\n',
    'openspec/changes/feat/approval.md': '# Approval\n\n- Status: APPROVED\n',
    'openspec/changes/feat/evidence.md': STAGE('failed', PR88_HEAD),
    'openspec/changes/feat/reviews/code-quality-reviewer.md': verdictText('rejected', PR88_HEAD),
    'openspec/changes/feat/reviews/test-coverage-reviewer.md': verdictText('approved', PR88_HEAD),
  };
  put(t.root, files);
  const read = () => Object.fromEntries(['openspec/changes/feat/tasks.md', ...Object.keys(files)].map((f) => [f, readFileSync(join(t.root, f), 'utf8')]));
  const before = read();
  const statusBefore = git(t.root, 'status', '--short');
  const r = DC.main(['feat', '--json'], { ...t.env, DEVKIT_HOST: 'cli' }, t.root);
  assert.equal(JSON.parse(r.stdout).next.step, 'retro');
  assert.deepEqual(read(), before);
  assert.equal(git(t.root, 'status', '--short'), statusBefore, 'nothing else was written');
});

// ---- L: finding the merged pull request (D-1)

const cap = (extra = []) => [...Array.from({ length: 100 - extra.length }, (_, i) => ({ ...AUTO_ARCHIVE, number: 300 + i, headRefName: `chore/archive-n${i}` })), ...extra];
const COMMITS_KEY = (id, base = 'main') => fmpRoute(`commits?sha=${base}&path=openspec/changes/${id}/tasks.md&per_page=10`);
const PULLS_KEY = (sha) => fmpRoute(`commits/${sha}/pulls`);
const restPr = (over = {}) => ({ number: 5, html_url: 'https://github.com/o/r/pull/5', state: 'closed', merged_at: '2026-11-09T14:56:00Z', base: { ref: 'main' }, head: { ref: 'calm-badger', sha: 'a'.repeat(40) }, ...over });
const SHA1 = '1'.repeat(40);
const SHA2 = '2'.repeat(40);
const SHA3 = '3'.repeat(40);
const commitCalls = (t) => t.gh.calls().filter((c) => c[0] === 'api' && /\/commits/.test(c[1] ?? ''));

test(`${FMP}: L1 a full list of 100 with none of the change's own is searched by the commits that changed its tasks.md`, () => {
  const t = findRepo(cap([AUTO_DOCS]));
  t.gh.set(COMMITS_KEY('auto-merge'), { stdout: [{ sha: SHA1 }, { sha: SHA2 }] });
  t.gh.set(PULLS_KEY(SHA1), { stdout: [restPr()] });
  t.gh.prFiles(5, ['openspec/changes/auto-merge/tasks.md', 'src/a.ts']);
  const found = t.find('main');
  assert.equal(found.via, 'commit', JSON.stringify(found));
  assert.deepEqual(found.pr, { number: 5, url: 'https://github.com/o/r/pull/5', state: 'MERGED', headRefOid: 'a'.repeat(40), headRefName: 'calm-badger', baseRefName: 'main', mergedAt: '2026-11-09T14:56:00Z' });
  assert.deepEqual(commitCalls(t).map((c) => c[1]), [
    'repos/{owner}/{repo}/commits?sha=main&path=openspec/changes/auto-merge/tasks.md&per_page=10',
    `repos/{owner}/{repo}/commits/${SHA1}/pulls`,
  ], 'the first commit that gives an own pull request ends the search');
});

test(`${FMP}: L1 the commit arm takes the default branch from the repository settings, and the configured base in two-prs`, () => {
  const t = findRepo(cap());
  t.gh.set('api-GET-repos__owner___repo_', { stdout: { default_branch: 'trunk' } });
  t.gh.set(COMMITS_KEY('auto-merge', 'trunk'), { stdout: [{ sha: SHA1 }] });
  t.gh.set(PULLS_KEY(SHA1), { stdout: [restPr({ base: { ref: 'trunk' } })] });
  t.gh.prFiles(5, ['openspec/changes/auto-merge/tasks.md']);
  assert.equal(t.find('main').via, 'commit');
  const two = findRepo(cap());
  two.gh.set(COMMITS_KEY('auto-merge', 'release'), { stdout: [{ sha: SHA1 }] });
  two.gh.set(PULLS_KEY(SHA1), { stdout: [restPr({ base: { ref: 'release' } })] });
  two.gh.prFiles(5, ['openspec/changes/auto-merge/tasks.md']);
  assert.equal(two.find('main', { base: 'release' }).via, 'commit');
});

test(`${FMP}: L2 the commit arm skips an archive head, another base and an unmerged pull request, then answers none`, () => {
  const t = findRepo(cap());
  t.gh.set(COMMITS_KEY('auto-merge'), { stdout: [{ sha: SHA1 }, { sha: SHA2 }, { sha: SHA3 }] });
  t.gh.set(PULLS_KEY(SHA1), { stdout: [
    restPr({ number: 61, head: { ref: 'chore/archive-auto-merge', sha: 'a'.repeat(40) } }),
    restPr({ number: 62, base: { ref: 'develop' } }),
    restPr({ number: 63, merged_at: null, state: 'open' }),
  ] });
  t.gh.set(PULLS_KEY(SHA2), { stdout: [] });
  t.gh.set(PULLS_KEY(SHA3), { stdout: [restPr({ number: 77 })] });
  t.gh.prFiles(77, ['src/other.ts']);
  assert.deepEqual(t.find('main'), { none: true });
  assert.equal(t.gh.calls().some((c) => /pulls\/(61|62|63)\/files/.test(c[1] ?? '')), false, 'a skipped pull request is not read');
  assert.equal(t.gh.calls().some((c) => /pulls\/77\/files/.test(c[1] ?? '')), true, 'a candidate is read for its files');
});

test(`${FMP}: L3 findChangePr answers an error naming the commit arm when either commit route fails`, () => {
  const first = findRepo(cap());
  first.gh.set(COMMITS_KEY('auto-merge'), BOOM);
  assert.deepEqual(first.find('main'), { error: 'gh: boom', arm: 'commit' });
  const second = findRepo(cap());
  second.gh.set(COMMITS_KEY('auto-merge'), { stdout: [{ sha: SHA1 }] });
  second.gh.set(PULLS_KEY(SHA1), BOOM);
  assert.deepEqual(second.find('main'), { error: 'gh: boom', arm: 'commit' });
  const notList = findRepo(cap());
  notList.gh.set(COMMITS_KEY('auto-merge'), { stdout: { message: 'x' } });
  assert.equal(notList.find('main').arm, 'commit');
  const noBase = findRepo(cap());
  noBase.gh.set('api-GET-repos__owner___repo_', BOOM);
  assert.deepEqual(noBase.find('main'), { error: 'gh: boom', arm: 'commit' });
});

test(`${FMP}: L3 an unreadable commit arm blocks from the default branch and from another change's branch, and never answers stop-branch`, () => {
  const prs = cap().map((p) => mergedPr({ number: p.number, headRefName: p.headRefName }));
  for (const [branch, breakIt] of [
    ['main', (t) => t.gh.set(COMMITS_KEY('feat'), BOOM)],
    ['ship/other', (t) => { t.gh.set(COMMITS_KEY('feat'), { stdout: [{ sha: SHA1 }] }); t.gh.set(PULLS_KEY(SHA1), BOOM); }],
  ]) {
    const t = pm({ branch, mergedPrs: prs });
    breakIt(t);
    const s = stateOf(t);
    assert.deepEqual(s.unreadMerge, { number: null, error: 'gh: boom' }, branch);
    assert.equal(s.mergedLeft, null, branch);
    const n = nextStep(s);
    assert.deepEqual([n.step, n.reason], ['blocked', 'cannot find the merged pull request of feat: gh: boom'], branch);
  }
});

// The commit arm's success path composed with the delivery: a full list of 100 merged pull requests, none the change's own (archive heads),
// the change's branch deleted, and GitHub's commits of the default branch that changed its tasks.md lead to pull request 12 (head `b`*40).
// `ticked`/`unticked` and the `rollup` of pull request 12 are the case's; the gate files at the head are PR 88's shape (evidence missing, one
// reviewer REJECTED). Returns the repository on `branch`.
function commitArmPm({ branch = 'main', ...fixtures } = {}) {
  const prs = cap().map((p) => mergedPr({ number: p.number, headRefName: p.headRefName }));
  const t = forcedFixtures(pm({ branch, mergedPrs: prs }), fixtures);
  t.gh.set(COMMITS_KEY('feat'), { stdout: [{ sha: SHA1 }] });
  t.gh.set(PULLS_KEY(SHA1), { stdout: [restPr({ number: 12, html_url: 'https://github.com/o/r/pull/12', head: { ref: 'ship/feat', sha: 'b'.repeat(40) } })] });
  t.gh.prFiles(12, [FEAT_TASKS, 'src/a.ts']);
  return t;
}
const viaOf = (t, branch) => DC.deliveryOf(makeGh(t.root, t.env), t.root, 'feat', { ship: 'merge', branch, env: t.env, mergeFields: true }).fetched.via;
const commitRoutes = ['repos/{owner}/{repo}/commits?sha=main&path=openspec/changes/feat/tasks.md&per_page=10', `repos/{owner}/{repo}/commits/${SHA1}/pulls`];

// Invariant: a pull request the commit arm found is judged like one the list arm finds: with a task left and a required check red it is the
// owner's forced merge, named by its number and its real count. Layer: findChangePr's commit arm composed with deliveryOf, collectState and
// nextStep (deliver-check). Suite: deliver-check-archive.
test(`${FMP}: L5 a pull request found by the commit arm with a task left and devkit-reviews FAILURE answers the retro with the real count, from the default branch and another change's branch`, () => {
  for (const branch of ['main', 'ship/other']) {
    const t = commitArmPm({ branch });
    const s = stateOf(t);
    assert.equal(s.unreadMerge, null, branch);
    assert.equal(s.mergedLeft, null, branch);
    assert.deepEqual([s.forced?.number, s.forced?.url, s.forced?.head, s.forced?.count], [12, 'https://github.com/o/r/pull/12', 'b'.repeat(40), 4], branch);
    const n = nextStep(s);
    assert.deepEqual([n.step, n.number, n.forced.count], ['retro', 12, 4], branch);
    assert.equal(n.reason, 'PR #12 merged by the owner with 4 items open: task 9.6; devkit-reviews (FAILURE); evidence.md (missing); reviews/code-quality-reviewer.md (verdict REJECTED); run the retro', branch);
    assert.deepEqual(commitRoutes.filter((r) => commitCalls(t).some((c) => c[1] === r)), commitRoutes, `${branch}: the commit arm found it`);
    assert.equal(viaOf(commitArmPm({ branch }), branch), 'commit', branch);
  }
});

// Invariant: a pull request the commit arm found, with a task left and every required check green, is a partial merge: stop-branch, never a forced
// merge, and its checks' gate files are not read. Layer and suite as L5.
test(`${FMP}: L6 a pull request found by the commit arm with a task left and every required check green stops at the branch, with no forced fact`, () => {
  const t = commitArmPm({ rollup: [OKRUN('check'), OKRUN('devkit-reviews')] });
  const s = stateOf(t);
  assert.equal(s.forced, null);
  assert.equal(s.unreadMerge, null);
  assert.deepEqual(s.mergedLeft, { number: 12, tasks: ['9.6'] });
  const n = nextStep(s);
  assert.deepEqual([n.step, n.number, n.tasks], ['stop-branch', 12, ['9.6']]);
  assert.equal(n.reason, 'PR #12 of feat merged with tasks left (9.6); continue on branch feat and open a further pull request');
  assert.equal('forced' in n, false);
  assert.equal(commitCalls(t).some((c) => c[1] === commitRoutes[1]), true, 'the commit arm found it');
  assert.equal(t.gh.calls().some((c) => c[0] === 'api' && /contents\/openspec\/changes\/feat\/(evidence\.md|reviews)/.test(c[1] ?? '')), false, 'no gate file read');
  assert.equal(viaOf(commitArmPm({ rollup: [OKRUN('check'), OKRUN('devkit-reviews')] }), 'main'), 'commit');
});

// Invariant: a pull request the commit arm found, with every task ticked, is delivered whatever its checks said, with today's retro reason and
// no read of its rollup. Layer and suite as L5.
test(`${FMP}: L7 a pull request found by the commit arm with every task ticked is delivered, answers today's retro row and is never forced`, () => {
  const t = commitArmPm({ ticked: ['1.1', '1.2', '9.6'], unticked: [] });
  const s = stateOf(t);
  assert.equal(s.forced, null);
  assert.equal(s.unreadMerge, null);
  assert.equal(s.mergedLeft, null);
  const n = nextStep(s);
  assert.deepEqual([n.step, n.reason, n.number], ['retro', 'the change PR is merged; run the retro', 12]);
  assert.equal('forced' in n, false);
  assert.equal(commitCalls(t).some((c) => c[1] === commitRoutes[1]), true, 'the commit arm found it');
  assert.equal(t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'view' && c[2] === '12'), false, 'no rollup read');
  assert.equal(viaOf(commitArmPm({ ticked: ['1.1', '1.2', '9.6'], unticked: [] }), 'main'), 'commit');
});

test(`${FMP}: L4 a list of three with none of the change's own reads no commit`, () => {
  const t = findRepo([AUTO_DOCS, AUTO_ARCHIVE, { ...AUTO_DOCS, number: 10 }]);
  assert.deepEqual(t.find('main'), { none: true });
  assert.deepEqual(commitCalls(t), []);
  const own = findRepo(cap([AUTO]));
  assert.equal(own.find('main').via, 'list', 'a full list that holds the change\'s own is not searched further');
  assert.deepEqual(commitCalls(own), []);
});

// ---- R: the archive pull request's check never reads the archived tasks (D-9)

test(`${FMP}: R1 the archive check passes with an archived tasks.md that has an unticked task and no evidence, and fails on an unanswered proposal`, () => {
  const tasks = '## 9. Last\n- [x] 9.1 done\n- [ ] 9.6 left after the merge\n';
  const root = archivePrRepo({ files: { 'openspec/changes/archive/2026-11-09-x/tasks.md': tasks } });
  assert.equal(existsSync(join(root, 'openspec/changes/archive/2026-11-09-x/evidence.md')), false);
  const ok = runCi(root, [], { GITHUB_BASE_REF: 'main' });
  assert.equal(ok.code, 0, ok.out + ok.err);
  assert.equal(ok.out.trimEnd().split('\n').at(-1), 'pass');
  const open = archivePrRepo({ files: { 'openspec/changes/archive/2026-11-09-x/tasks.md': tasks }, retro: '## Proposed updates\n\n### `src/a.ts` (process-friction)\nSummary.\n' });
  const bad = runCi(open, [], { GITHUB_BASE_REF: 'main' });
  assert.equal(bad.code, 1, bad.out + bad.err);
});

// ---- T: an owner's forced merge in a project that runs the delivery train (ADR 0022; this repository sets devkit.delivery.train)

// The settings of this repository: ship merge through the model trunk-auto, and the whole-suite command of the train.
const TRAIN_CONFIG = `devkit:\n  delivery:\n    model: trunk-auto\n    train: "${TRAIN_SUITE}"\n`;
const OWN_HEAD = 'b'.repeat(40);
const TRAIN_HEAD = 'a'.repeat(40);
const TRAIN_MERGE = '9'.repeat(40);
const trainPr = { number: 40, url: 'https://github.com/o/r/pull/40', state: 'MERGED', headRefName: 'train/4', headRefOid: TRAIN_HEAD, mergedAt: '2026-11-09T15:00:00Z', mergeCommit: { oid: TRAIN_MERGE } };

// A merged train, pull request 40 on `train/4`, whose record lists change `feat` at `head`, the head of its own pull request 12.
function carriedByTrain(t, { head = OWN_HEAD } = {}) {
  t.gh.set('pr-list-state-all', { stdout: [trainPr] });
  t.gh.set(contentsKey('openspec/trains/4.md', TRAIN_HEAD), fileFx(recordText({ n: 4, boarded: [{ id: 'feat', number: 12, head }] })));
  return t;
}

// Invariant: a project that sets the train still reads its own pull request's merge, and a merge no train carried with tasks left and a required
// check not green is an owner's forced merge, never an implement or stop-branch. Layer: deliveryOf and nextStep (deliver-check). Suite: deliver-check-archive.
test('forced-merge-path T1: a train project reads a merged own pull request with a task left and devkit-reviews FAILURE as a forced merge, from every checkout', () => {
  const REASON = /^PR #12 merged by the owner with 4 items open: task 9\.6; devkit-reviews \(FAILURE\); evidence\.md \(missing\); reviews\/code-quality-reviewer\.md \(verdict REJECTED\); run the retro$/;
  const cases = {
    'the default branch': () => forcedFixtures(pm({ extra: TRAIN_CONFIG })),
    "another change's branch": () => forcedFixtures(pm({ extra: TRAIN_CONFIG, branch: 'ship/other' })),
    "the change's own branch": () => forcedOnBranch({ n: 12, extra: TRAIN_CONFIG }),
  };
  for (const [where, build] of Object.entries(cases)) {
    const t = build();
    const s = stateOf(t);
    assert.equal(s.train?.suite, TRAIN_SUITE, `${where}: the train is on`);
    assert.equal(s.train.carried, null, `${where}: no train carries the change`);
    assert.equal(s.unreadMerge, null, where);
    assert.equal(s.forced?.count, 4, where);
    const n = nextStep(s);
    assert.deepEqual([n.step, n.number, n.forced.count], ['retro', 12, 4], where);
    assert.match(n.reason, REASON, where);
    assert.ok(!['implement', 'stop-branch'].includes(n.step), where);
    assert.ok(t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'list' && c.includes('all')), `${where}: the train list was read`);
  }
});

// Invariant: a merge carried by a merged train is the train's delivery, never a forced merge: `deliveryOf` reads no rollup for it, whatever the
// required checks said on the change's own pull request. Layer: deliveryOf and nextStep (deliver-check). Suite: deliver-check-archive.
test('forced-merge-path T2: a change a merged train carried is delivered with every task ticked, and is never forced with a task left', () => {
  // Every task ticked: delivered by the train, the retro row of today, no forced read.
  const done = carriedByTrain(pm({ extra: TRAIN_CONFIG }));
  done.gh.set('pr-view-12', rollupFx([OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')]));
  const delivered = stateOf(done);
  assert.deepEqual(delivered.carriedBy, { n: 4, number: 40, mergeCommit: TRAIN_MERGE });
  assert.equal(delivered.forced, null);
  const retro = nextStep(delivered);
  assert.deepEqual([retro.step, retro.reason, retro.number], ['retro', 'the change PR is merged; run the retro', 12]);
  assert.equal('forced' in retro, false);
  assert.equal(done.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'view' && c[2] === '12'), false, 'no rollup read');

  // A task left: the train's merge is not forced, whether the checks are green or one of them failed on the change's own pull request.
  const rollups = { 'checks green': [OKRUN('check'), OKRUN('devkit-reviews')], 'devkit-reviews FAILURE': [OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')] };
  const answers = {};
  for (const [name, rollup] of Object.entries(rollups)) {
    const t = forcedFixtures(carriedByTrain(pm({ extra: TRAIN_CONFIG })), { rollup });
    const s = stateOf(t);
    const d = DC.deliveryOf(makeGh(t.root, t.env), t.root, 'feat', { ship: 'merge', branch: 'main', env: t.env, mergeFields: true, trainSuite: TRAIN_SUITE });
    assert.equal(d.trainFacts.carried?.number, 40, `${name}: the train carries it`);
    assert.deepEqual([d.delivered, d.forced, d.unreadMerge], [false, null, null], name);
    assert.equal(s.forced, null, name);
    assert.equal(s.unreadMerge, null, name);
    const n = nextStep(s);
    answers[name] = [n.step, n.reason];
    assert.notEqual(n.step, 'retro', name);
    assert.doesNotMatch(n.reason, /merged by the owner/, name);
    assert.equal('forced' in n, false, name);
    assert.equal(t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'view' && c[2] === '12'), false, `${name}: no rollup read`);
  }
  assert.deepEqual(answers['devkit-reviews FAILURE'], answers['checks green'], 'the answer does not depend on the checks');
  // The answer main's train path gives today for a merge with tasks left (field-fixes 4), unchanged.
  assert.deepEqual(answers['checks green'], ['stop-branch', 'PR #12 of feat merged with tasks left (9.6); continue on branch feat and open a further pull request']);
});

// A train project on the default branch after a forced merge of pull request 12: the change's stage files are passed, its tasks.md holds the
// task 9.6 the owner left, GitHub answers what forcedFixtures says.
function forcedLoopProject() {
  const t = forcedFixtures(pm({ extra: TRAIN_CONFIG }));
  const c0 = head(t.root);
  const stage = (id, body = `# ${id}\n`) => `<!-- devkit-stage ${id} result=passed attempt=1 commit=${c0} -->\n${body}`;
  put(t.root, Object.fromEntries(Object.entries({
    '.openspec.yaml': 'schema: devkit-lite\n',
    'requirements.md': stage('requirements'),
    'proposal.md': stage('proposal', proposalWithAcceptance()),
    'specs/s/spec.md': stage('specs'),
    'tasks.md': stage('tasks', '# Tasks\n\n- [x] 1.1 a\n- [x] 1.2 b\n- [ ] 9.6 left after the merge\n'),
    'evidence.md': stage('evidence'),
    'review.md': stage('review'),
  }).map(([f, body]) => [`openspec/changes/feat/${f}`, body])));
  commitAll(t.root, 'change files');
  return t;
}
const proposalWithAcceptance = () => '# Proposal\n\n## Acceptance criteria\n\n- AC-1: something\n';

// Invariant: the loop's `next` turns the forced retro row of a train project into the retro session step, whose reply tells the owner the
// pull request and the count (forced-merge-path D-6). Layer: change-loop `next` over collectState and deliveryRow. Suite: deliver-check-archive.
test('forced-merge-path T3: change-loop next in a train project answers the retro session step with the reply naming the pull request and the count', () => {
  const t = forcedLoopProject();
  const env = { ...t.env, ...SET_LOOP };
  const r = loopMain(['next', '--change', 'feat', '--lang', 'en'], { cwd: t.root, env, gh: makeGh(t.root, env) });
  const action = actionOf(r.stdout);
  assert.deepEqual([r.code, action.kind, action.step, action.stage], [0, 'session', 'retro', 'retro'], r.stdout + r.stderr);
  assert.equal(action.detail.forced.count, 4);
  assert.match(action.reply, /pull request #12 of feat with 4 items still open/);
});

// ---- loop-place-and-evidence: the change folder is committed before a review round (spec change-delivery)
// Invariant: the review round runs on a clean change folder, so no verdict carries `(uncommitted changes)` for it.
// Layer: deliver-check collectState (the folderDirty fact) and nextStep (the commit before review). Suite: deliver-check.

const FOLDER = 'openspec/changes/feat';
const folderState = (over = {}) => state({ folderDirty: [`${FOLDER}/evidence.md`], items: { 2: open({ missing: ['code-quality-reviewer'] }) }, ...over });

test('loop-evidence 1: a dirty change folder before review answers commit with no paths', () => {
  const n = nextStep(folderState());
  assert.deepEqual([n.step, n.paths], ['commit', []]);
  assert.equal(n.reason, `uncommitted files in the change folder before the review round: ${FOLDER}/evidence.md`);
});

test('loop-evidence 2: with the folder clean or the field absent the review answer is unchanged', () => {
  const missing = folderState();
  for (const s of [{ ...missing, folderDirty: [] }, (({ folderDirty: _f, ...rest }) => rest)(missing)]) {
    const n = nextStep(s);
    assert.deepEqual([n.step, n.reviewers, n.round], ['review', ['code-quality-reviewer'], 1]);
  }
  const failed = (over) => rejectedState({
    reviews: [{ name: 'code-quality-reviewer', verdict: 'REJECTED', current: false }, { name: 'test-coverage-reviewer', verdict: 'APPROVED', current: true }],
    items: { 2: open({ stale: ['code-quality-reviewer'] }), 3: open({ undisposed: [] }) },
    ...over,
  });
  const base2 = failed({ folderDirty: [] });
  const { folderDirty: _g, ...absent } = base2;
  for (const s of [base2, absent]) {
    const n = nextStep(s);
    assert.deepEqual([n.step, n.reviewers, n.round], ['review', ['code-quality-reviewer'], 2]);
  }
});

test('loop-evidence 3: product paths dirty with the folder answer the product commit once', () => {
  const n = nextStep(folderState({ dirty: ['src/a.ts'] }));
  assert.deepEqual([n.step, n.paths], ['commit', ['src/a.ts']]);
  assert.match(n.reason, /^uncommitted changes outside openspec\//);
});

test('loop-evidence 4: a dirty folder never comes before verify, fix-defect, fix-review or the round-2 stop', () => {
  const folderDirty = [`${FOLDER}/tasks.md`];
  const missing = { 2: open({ missing: ['code-quality-reviewer'] }) };
  assert.equal(nextStep(state({ folderDirty, items: { ...missing, 1: open({ evidence: 'stale', missingGates: [] }) } })).step, 'verify');
  assert.equal(nextStep(state({ folderDirty, items: { ...missing, 4: open({ defects: ['AC-1'], proven: [] }) } })).step, 'fix-defect');
  assert.equal(nextStep(rejectedState({ folderDirty })).step, 'fix-review');
  assert.equal(nextStep(rejectedState({ folderDirty, reviewMd: { consensus: 'FAIL', round: 2 } })).step, 'stop-review-deadlock');
});

test('loop-evidence 5: a dirty folder with no reviewer to run changes nothing', () => {
  const folderDirty = [`${FOLDER}/reviews/code-quality-reviewer.md`];
  assert.equal(nextStep(state({ folderDirty })).step, 'ready');
  assert.equal(nextStep(state({ folderDirty, items: { 5: open({ none: true }) } })).step, 'open-pr');
});

test('loop-evidence 6: the reason names at most three folder paths', () => {
  const n = nextStep(folderState({ folderDirty: ['a.md', 'b.md', 'c.md', 'd.md'].map((f) => `${FOLDER}/${f}`) }));
  assert.equal(n.step, 'commit');
  for (const f of ['a.md', 'b.md', 'c.md']) assert.ok(n.reason.includes(`${FOLDER}/${f}`), n.reason);
  assert.ok(!n.reason.includes('d.md'), n.reason);
  assert.deepEqual(n.paths, []);
});

test('loop-evidence 7: evidence.md uncommitted alone answers commit, and once committed review with the same reviewers and round', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  assert.deepEqual(collectState(t.root, 'feat', { env: t.env }).folderDirty, [`${FOLDER}/evidence.md`]);
  let n = t.next();
  assert.deepEqual([n.step, n.paths], ['commit', []]);
  commitAll(t.root, 'evidence');
  n = t.next();
  assert.deepEqual([n.step, n.reviewers, n.round], ['review', BOTH, 1]);
});

test('loop-evidence 8: a modified evidence.md alone answers commit', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  ev(t.root, `${readFileSync(join(t.root, FOLDER, 'evidence.md'), 'utf8')}\n`);
  const n = t.next();
  assert.deepEqual([n.step, n.paths], ['commit', []]);
});

test('loop-evidence 9: a ticked tasks.md uncommitted alone answers commit', () => {
  const t = shipRepo();
  tick(t.root, '1.1', '1.2', '2.1', '2.2');
  commitAll(t.root, 'code');
  tick(t.root, '2.3');
  fullEvidence(t.root, t.env);
  git(t.root, 'add', '--', `${FOLDER}/evidence.md`);
  git(t.root, 'commit', '-q', '-m', 'evidence');
  assert.deepEqual(git(t.root, 'status', '--porcelain').split('\n').map((l) => l.replace(/^\s*\S+\s+/, '')), [`${FOLDER}/tasks.md`]);
  let n = t.next();
  assert.deepEqual([n.step, n.paths], ['commit', []]);
  commitAll(t.root, 'tick');
  n = t.next();
  assert.deepEqual([n.step, n.reviewers, n.round], ['review', BOTH, 1]);
});

test('loop-evidence 10: an untracked file, then the same file staged, answer commit and are named', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  put(t.root, { [`${FOLDER}/proof/red-1.txt`]: 'red\n' });
  let n = t.next();
  assert.equal(n.step, 'commit');
  assert.ok(n.reason.endsWith(`${FOLDER}/proof/red-1.txt`), n.reason);
  git(t.root, 'add', '--', `${FOLDER}/proof/red-1.txt`);
  n = t.next();
  assert.equal(n.step, 'commit');
  assert.ok(n.reason.endsWith(`${FOLDER}/proof/red-1.txt`), n.reason);
  commitAll(t.root, 'proof');
  assert.equal(t.next().step, 'review');
});

test('loop-evidence 11: product code dirty with the folder: the product commit, verify, the folder commit, then review', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  put(t.root, { 'src/a.ts': 'changed\n' });
  let n = t.next();
  assert.deepEqual([n.step, n.paths], ['commit', ['src/a.ts']]);
  commitAll(t.root, 'product');
  assert.equal(t.next().step, 'verify');
  fullEvidence(t.root, t.env);
  n = t.next();
  assert.deepEqual([n.step, n.paths], ['commit', []]);
  commitAll(t.root, 'evidence');
  n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['review', BOTH]);
});

test('loop-evidence 12: paths outside the change folder do not count', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  put(t.root, { 'openspec/changes/featx/tasks.md': 'x\n', 'openspec/config.yaml': `${readFileSync(join(t.root, 'openspec/config.yaml'), 'utf8')}# x\n` });
  assert.deepEqual(collectState(t.root, 'feat', { env: t.env }).folderDirty, []);
  assert.equal(t.next().step, 'review');
});

test('loop-evidence 13: a round recorded after the commit step is current; one marked uncommitted is not', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  reviewAt(t.root, BOTH);
  assert.equal(itemsOf(t)[1].status, 'met');
  assert.equal(t.next().step, 'open-pr');
  put(t.root, withReviews(Object.fromEntries(BOTH.map((n) => [n, review('approved', head(t.root), ' (uncommitted changes)')]))));
  const two = itemsOf(t)[1];
  assert.equal(two.status, 'open');
  assert.deepEqual([...two.details.stale].sort(), BOTH);
});

test('loop-evidence 14: collectState lists the folder\'s modified, staged, untracked and renamed paths', (ctx) => {
  realGit(ctx);
  const t = committedChange();
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  writeFileSync(join(t.root, FOLDER, 'tasks.md'), `${readFileSync(join(t.root, FOLDER, 'tasks.md'), 'utf8')}\n<!-- note -->\n`);
  put(t.root, { [`${FOLDER}/notes.md`]: 'n\n' });
  git(t.root, 'add', '--', `${FOLDER}/notes.md`);
  put(t.root, { [`${FOLDER}/proof/x.txt`]: 'x\n' });
  git(t.root, 'mv', `${FOLDER}/proposal.md`, `${FOLDER}/proposal-old.md`);
  const dirty = [...(collectState(t.root, 'feat', { env: t.env }).folderDirty ?? [])].sort();
  assert.deepEqual(dirty, [`${FOLDER}/notes.md`, `${FOLDER}/proof/x.txt`, `${FOLDER}/proposal-old.md`, `${FOLDER}/tasks.md`]);
});

// ---------------------------------------------------------------- coordinator-loop-fixes: an id that starts with archive- keeps its own pull request (D-20)
// Invariant: a head equal to the change's own id is that change's branch, whatever its prefix; any other head isArchiveHead accepts
// is an archive head and never the change's own pull request. isOwnPr and the merged-list search of findChangePr read it through
// foreignArchiveHead; the file rule is unchanged. Layer: deliver-check's exported functions, findChangePr with a fake gh.
// Suite: deliver-check-archive.

const D20_ROWS = [
  ['archive-x', 'archive-x', false],
  ['archive-x', 'chore/archive-archive-x', true],
  ['archive-x', 'archive-archive-x', true],
  ['x', 'chore/archive-x', true],
  ['x', 'archive-x', true],
  ['archive-x', 'archive-y', true],
  ['x', 'archive-y', true],
  ['x', 'ship/x', false],
];

test('coordinator-loop-fixes AC-17 T119 foreignArchiveHead: every row of the D-20 table, and an absent head is false', () => {
  assert.equal(typeof DC.foreignArchiveHead, 'function');
  for (const [id, head, want] of D20_ROWS) assert.equal(DC.foreignArchiveHead(id, head), want, `${id} / ${head}`);
  assert.equal(DC.foreignArchiveHead('archive-x', undefined), false);
  assert.equal(DC.foreignArchiveHead('archive-x', null), false);
});

const ownOf = (id, head, files) => DC.isOwnPr(id, { headRefName: head }, files);

test('coordinator-loop-fixes AC-17 T120 isOwnPr: a change named archive-x owns the pull request of its own head; its archive heads do not', () => {
  const files = ['openspec/changes/archive-x/tasks.md'];
  assert.equal(ownOf('archive-x', 'archive-x', files), true);
  assert.equal(ownOf('archive-x', 'chore/archive-archive-x', files), false);
  assert.equal(ownOf('archive-x', 'archive-archive-x', files), false);
});

test('coordinator-loop-fixes AC-17 T121 isOwnPr: the archive heads of change x stay foreign, and ship/x stays its own', () => {
  const files = ['openspec/changes/x/tasks.md'];
  assert.equal(ownOf('x', 'chore/archive-x', files), false);
  assert.equal(ownOf('x', 'archive-x', files), false);
  assert.equal(ownOf('x', 'ship/x', files), true);
});

test('coordinator-loop-fixes AC-17 T122 isOwnPr: a foreign archive head is never own, and the own head still needs a file of the change', () => {
  assert.equal(ownOf('archive-x', 'archive-y', ['openspec/changes/archive-x/tasks.md']), false);
  assert.equal(ownOf('x', 'archive-y', ['openspec/changes/x/tasks.md']), false);
  assert.equal(ownOf('archive-x', 'archive-x', ['openspec/changes/other/tasks.md']), false, 'the file rule');
});

const ARCHIVE_X = { number: 31, url: 'https://github.com/o/r/pull/31', state: 'MERGED', headRefName: 'archive-x', headRefOid: 'c'.repeat(40), baseRefName: 'main', mergedAt: '2026-11-20T10:00:00Z', mergeable: 'UNKNOWN', body: '' };
const ARCHIVE_OF_X = { ...ARCHIVE_X, number: 32, headRefName: 'chore/archive-archive-x', mergedAt: '2026-11-21T10:00:00Z' };
function archiveIdRepo(prs) {
  const root = gitRepo({ changes: { 'archive-x': { '.openspec.yaml': 'schema: devkit-lite\n' } } });
  const gh = fakeGh();
  gh.set('pr-list-state-merged', { stdout: prs });
  gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch\n' });
  for (const p of prs) gh.prFiles(p.number, ['openspec/changes/archive-x/tasks.md', 'src/a.ts']);
  gh.set('api-GET-repos__owner___repo_', { stdout: { default_branch: 'main' } });
  gh.tasksOnDefault('archive-x', tasksText({ ticked: ['1.1', '1.2'] }));
  return { root, gh, find: (branch) => findChangePr(makeGh(root, gh.env), root, 'archive-x', { ship: 'merge', branch, env: {} }) };
}

test('coordinator-loop-fixes AC-17 T123 findChangePr (merge): the merged pull request of head archive-x is the change archive-x\'s, from main and on its branch', () => {
  const list = archiveIdRepo([ARCHIVE_X]).find('main');
  assert.equal(list.pr?.number, 31, JSON.stringify(list));
  assert.equal(list.via, 'list');
  const t = archiveIdRepo([ARCHIVE_X]);
  t.gh.set('pr-view', { stdout: ARCHIVE_X });
  const own = t.find('archive-x');
  assert.equal(own.pr?.number, 31, JSON.stringify(own));
  assert.equal(own.none, undefined);
  assert.deepEqual(archiveIdRepo([ARCHIVE_OF_X]).find('main'), { none: true }, 'only the archive of archive-x');
});

// Invariant: the commit lookup (the arm reached when the merged list is full) keeps the own pull request of a change whose id starts with
// `archive-`, and still skips that change's archive heads unread. Layer: findChangePr's commit arm, findByCommits (deliver-check). Suite:
// deliver-check-archive.
test('coordinator-loop-fixes AC-17 T142 findChangePr (merge): the commit lookup answers the pull request of head archive-x for the change archive-x, and skips its archive heads unread', () => {
  const ownCommitPr = restPr({ number: 41, html_url: 'https://github.com/o/r/pull/41', head: { ref: 'archive-x', sha: 'c'.repeat(40) } });
  const own = archiveIdRepo(cap());
  own.gh.set(COMMITS_KEY('archive-x'), { stdout: [{ sha: SHA1 }] });
  own.gh.set(PULLS_KEY(SHA1), { stdout: [ownCommitPr] });
  own.gh.prFiles(41, ['openspec/changes/archive-x/tasks.md', 'src/a.ts']);
  const found = own.find('main');
  assert.equal(found.pr?.number, 41, JSON.stringify(found));
  assert.equal(found.via, 'commit');
  assert.equal(found.pr.headRefName, 'archive-x');
  const archives = archiveIdRepo(cap());
  archives.gh.set(COMMITS_KEY('archive-x'), { stdout: [{ sha: SHA1 }] });
  archives.gh.set(PULLS_KEY(SHA1), { stdout: [
    restPr({ number: 42, head: { ref: 'chore/archive-archive-x', sha: 'a'.repeat(40) } }),
    restPr({ number: 43, head: { ref: 'archive-archive-x', sha: 'a'.repeat(40) } }),
  ] });
  for (const n of [42, 43]) archives.gh.prFiles(n, ['openspec/changes/archive-x/tasks.md']);
  assert.deepEqual(archives.find('main'), { none: true });
  assert.equal(archives.gh.calls().some((c) => /pulls\/(42|43)\/files/.test(c[1] ?? '')), false, 'an archive head of archive-x is not read');
});
