// node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs
// deliver-check-archive.test.mjs, part 2 of 3 (fast-suite D-6): its sections "summary, exit codes and JSON (2.8, design D7)" to "review-writer-prompt D-6: test files and the scoped staleness (spec verdict-files)", lines 753 to 1799 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in deliver-check-archive-fixtures.mjs.
// The header of the file before the split: Tests for deliver-check.mjs, part 3 of 3 (suite-speed D-11; the others are deliver-check.test.mjs and deliver-check-cli.test.mjs): the archive steps after the merge (the archive PR, the phase and its rows, the file check, the wait), the skills, agents and docs of those steps, the later field fixes, the verdict files and the commit attribution. What the three parts share is in deliver-check-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { archiveBranchChange, resolveChange } from './guard.mjs';
import {
  parseCommitLine, gitFacts, staleness, tasksItem, parseTasks, readPhases, makeGh, nextStep, collectState, findChangePr, readRetro, RELEASE_FILE,
  unnamedFiles,
} from './deliver-check.mjs';
import * as DC from './deliver-check.mjs';
import { pendingTasks } from './flow-check.mjs';
import {
  git, gitRepo, put, commitAll, fakeGh, PR_FILES_KEY, TASKS_ON_KEY, tasksText, check, shipRepo, cli, runCli, mergedPr, archivePrJson,
  ARCHIVE_LISTING, ARCHIVE_PRS, NOT_FOUND, retroMd, retroPath, writeRetro, pm, proposal,
} from './test-fixtures.mjs';
import {
  here, review, reviews, withReviews, base, head, mergeHistory, mergeMain, acRow, callGh, prJson, tick, approvalMd, planRepo, fullEvidence, PR_BODY,
  driveToReady, committedChange, bothEvidenceCurrent, presetArchiveReads, repoRoot, coreAgent, runCi, ciGate, ciRepo, archivePrRepo, bothEntries,
  CI_ENV,
} from './deliver-check-fixtures.mjs';
import {
  archiveFolder, ticked, onArchiveBranch, merges, AUTO, findRepo, pinArchive, shipSkill, skillRow, FEAT_TASKS, SIX, TEST_READERS, staleOf, sixRepo,
  testOnlyCommit, OKRUN, RUNOF, rollupFx, FLOW_PATH,
} from './deliver-check-archive-fixtures.mjs';
import { fakeGitFile, spawnNodeSync } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---- summary, exit codes and JSON (2.8, design D7)

test('JSON: the archive object appears only after the merge, version stays 1, and merged is never a next.step', () => {
  const before = shipRepo({ ship: 'merge' });
  driveToReady(before);
  const b = JSON.parse(runCli(before, ['feat', '--json']).out);
  assert.equal(b.archive, undefined);
  assert.equal(b.version, 1);
  const after = pm().json();
  assert.equal(after.version, 1);
  assert.equal(after.archive.onDefault, 'active');
  assert.deepEqual(after.archive.retro, { exists: false, readable: false, proposals: [] });
  const src = readFileSync(join(here, 'deliver-check.mjs'), 'utf8');
  assert.doesNotMatch(src, /step\('merged'/);
});

test('human output: a post-merge run shows the next archive step (design D7)', () => {
  const t = pm();
  assert.match(runCli(t, ['feat']).out, /^next: retro PR #12$/m);
  writeRetro(t, retroMd(proposal(['a.md'])));
  assert.match(runCli(t, ['feat']).out, /^next: stop-retro-answers: /m);
  assert.match(runCli(onArchiveBranch(), ['feat']).out, /^next: open-archive-pr chore\/archive-feat$/m);
});

// ---- an archived change answers (2.2, AC-6)

test('deliver-check on an id that is only archived does not exit 3; an id in neither place does, with the new message; --ci ignores archived changes (AC-6)', () => {
  const t = pm({ onDefault: 'archived', mergedPrs: [] });
  archiveFolder(t);
  assert.equal(runCli(t, ['feat', '--json']).code, 0);
  const missing = runCli(t, ['nope', '--json']);
  assert.equal(missing.code, 3);
  assert.equal(JSON.parse(missing.out).error, 'unknown change "nope": no openspec/changes/nope/ and no openspec/changes/archive/<date>-nope/ in this checkout; switch to the default branch and pull, or to the change\'s branch');
  const ci = spawnNodeSync('node', [cli, '--ci', 'feat'], { cwd: t.root, encoding: 'utf8', env: { ...t.env, DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' } });
  assert.equal(ci.status, 3, 'an archived change is not selectable by --ci');
  assert.match(ci.stderr, /archived changes do not count/);
});

test('the schema of an archived change comes from its own folder: a devkit change in a devkit-lite project reads ship.devkit (D3)', () => {
  const t = pm({ onDefault: 'archived', mergedPrs: [] });
  writeFileSync(join(t.root, 'openspec/config.yaml'), 'schema: devkit-lite\nship:\n  devkit: pr\n  devkit-lite: plan\n');
  writeFileSync(join(t.root, 'openspec/changes/feat/.openspec.yaml'), 'schema: devkit\n');
  archiveFolder(t);
  const j = t.json();
  assert.deepEqual([j.schema, j.ship, j.next.step], ['devkit', 'pr', 'archived']);
});

// ---- wait-merge on the archive PR and the walkthrough (2.9, AC-5, AC-6, AC-9 pre-merge)

const ARCHIVE_POLL = ['pr', 'view', '13', '--json', 'state,autoMergeRequest,mergeStateStatus,headRefOid'];
const archivePolls = (t) => t.gh.calls().filter((c) => c.join(' ') === ARCHIVE_POLL.join(' '));

function waitingArchive() {
  const t = onArchiveBranch();
  const h = head(t.root);
  const view = (extra = {}) => ({ number: 13, state: 'OPEN', headRefOid: h, mergeStateStatus: 'CLEAN', autoMergeRequest: { enabledAt: 'x' }, ...extra });
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: h, autoMergeRequest: { enabledAt: 'x' } })] });
  t.view = view;
  t.run = (watch = '--watch=1') => runCli(t, ['feat', '--json', watch], { env: { DEVKIT_POLL_SECONDS: '0' } });
  return t;
}

test('--watch at wait-merge on the archive PR polls gh pr view <archive PR> until MERGED, then reports archived once the listing has the folder (AC-5, AC-6)', () => {
  const t = waitingArchive();
  t.gh.set('pr-view', { stdout: t.view() }, 1);
  t.gh.set('pr-view', { stdout: t.view({ state: 'MERGED' }) });
  // the first collection finds no folder; after GitHub merged, the default branch lists it
  t.gh.set(ARCHIVE_LISTING, { stdout: [] }, 1);
  t.gh.set(ARCHIVE_LISTING, { stdout: [{ name: '2026-11-09-feat' }] });
  const r = t.run();
  assert.equal(r.code, 0, r.out + r.err);
  const j = JSON.parse(r.out);
  assert.deepEqual([j.summary, j.next.step], ['archived', 'archived']);
  assert.equal(archivePolls(t).length, 2);
  assert.deepEqual(j.watch.timedOut, false);
});

test('--watch at wait-merge on the archive PR: at the cap it reports "archive PR open: waiting for <what>" (AC-5)', () => {
  const t = waitingArchive();
  t.gh.set('pr-view', { stdout: t.view() });
  const j = JSON.parse(t.run('--watch=0.02').out);
  assert.equal(j.summary, 'archive PR open: waiting for GitHub to merge');
  assert.equal(j.watch.timedOut, true);
  assert.ok(archivePolls(t).length >= 1);
});

test('--watch at wait-merge on the archive PR: merged but the default branch does not list the folder yet is P4, not archived (R1)', () => {
  const t = waitingArchive();
  t.gh.set('pr-view', { stdout: t.view({ state: 'MERGED' }) });
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ state: 'MERGED' })] }, 2);
  const j = JSON.parse(t.run().out);
  assert.equal(j.next.step, 'stop-archive');
  assert.match(j.next.reason, /is merged but main still has/);
});

// A full run of a devkit-lite change in merge mode, each step's effect applied the way ship-change does.
test('walkthrough (merge): enable at 8/8, merged, retro, owner answers, archive, tick, apply, open the archive PR, enable, wait, archived (AC-1..AC-7, AC-9 pre-merge)', () => {
  const t = shipRepo({ ship: 'merge' });
  const taken = driveToReady(t);
  assert.equal(taken.at(-1), 'enable-auto-merge');

  // the change PR merges; the default branch gets the change folder and the roadmap
  git(t.root, 'switch', '-q', 'main');
  git(t.root, 'merge', '-q', '--ff-only', 'ship/feat');
  put(t.root, { 'openspec/roadmap.md': '## Round 3\n- [ ] feat\n', 'CONTRIBUTING.md': 'old\n' });
  commitAll(t.root, 'roadmap');
  git(t.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "main"\n' });
  t.gh.set('pr-list-state-merged', { stdout: [mergedPr()] });
  presetArchiveReads(t);
  t.gh.set('pr-checks', { stdout: [check('check', 'pass')] });
  const next = () => nextStep(collectState(t.root, 'feat', { env: t.env }));
  const seen = [];
  const take = () => { const n = next(); seen.push(n.step); return n; };

  let n = take();
  assert.deepEqual([n.step, n.number], ['retro', 12]);
  writeRetro(t, retroMd(proposal(['CONTRIBUTING.md']), proposal(['docs/extra.md'])));
  n = take();
  assert.equal(n.step, 'stop-retro-answers');
  assert.equal(n.proposals.length, 2);
  writeRetro(t, retroMd(proposal(['CONTRIBUTING.md'], { answer: 'approved' }), proposal(['docs/extra.md'], { answer: 'rejected: not now' })));
  n = take();
  assert.deepEqual([n.step, n.branch, n.create], ['archive', 'chore/archive-feat', true]);
  git(t.root, 'switch', '-q', '-c', n.branch);
  archiveFolder(t);
  n = take();
  assert.deepEqual([n.step, n.line], ['tick-roadmap', '- [ ] feat']);
  put(t.root, { 'openspec/roadmap.md': ticked });
  n = take();
  assert.equal(n.step, 'apply-proposals');
  assert.deepEqual(n.proposals.map((p) => p.targets), [['CONTRIBUTING.md']], 'only the approved one');
  put(t.root, { 'CONTRIBUTING.md': 'new\n' });
  writeRetro(t, readFileSync(join(t.root, retroPath(true)), 'utf8').replace('- Answer: approved\n', '- Answer: approved\n- Applied: yes\n'), true);
  n = take();
  assert.deepEqual([n.step, n.title], ['open-archive-pr', 'chore(openspec): archive feat with its retro']);
  const archiveHead = commitAll(t.root, 'archive feat');
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: archiveHead })] });
  n = take();
  assert.deepEqual([n.step, n.number, n.method, n.head], ['enable-auto-merge', 13, 'squash', archiveHead]);
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: archiveHead, autoMergeRequest: { enabledAt: 'x' } })] });
  n = take();
  assert.equal(n.step, 'wait-merge');
  // GitHub merges the archive PR
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: archiveHead, state: 'MERGED' })] });
  t.gh.set(ARCHIVE_LISTING, { stdout: [{ name: '2026-11-09-feat' }] });
  n = take();
  assert.deepEqual([n.step, n.folder], ['archived', '2026-11-09-feat']);

  assert.deepEqual(seen, ['retro', 'stop-retro-answers', 'archive', 'tick-roadmap', 'apply-proposals', 'open-archive-pr', 'enable-auto-merge', 'wait-merge', 'archived']);
  assert.deepEqual(t.gh.calls().filter((c) => c[0] === 'pr' && c[1] === 'create'), []);
  assert.deepEqual(t.gh.calls().filter((c) => c[0] === 'pr' && c[1] === 'merge'), [], 'deliver-check never merges');
  assert.ok(!t.gh.calls().some((c) => c.join(' ').includes('push')), 'nothing is pushed');
});

// Invariant: the archive step hands the session the link rewrite as its command and the ship-change row runs it after `openspec archive`.
// Layer: nextStep's archive step and the ship-change skill's table. Suite: test-suite (round-29-link-and-criteria-fixes D-3).
test('the archive step names archive-links as its command, the pattern of assign-release', () => {
  const t = shipRepo({ ship: 'merge' });
  driveToReady(t);
  git(t.root, 'switch', '-q', 'main');
  git(t.root, 'merge', '-q', '--ff-only', 'ship/feat');
  put(t.root, { 'openspec/roadmap.md': '## Round 3\n- [ ] feat\n', 'CONTRIBUTING.md': 'old\n' });
  commitAll(t.root, 'roadmap');
  git(t.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "main"\n' });
  t.gh.set('pr-list-state-merged', { stdout: [mergedPr()] });
  presetArchiveReads(t);
  t.gh.set('pr-checks', { stdout: [check('check', 'pass')] });
  const next = () => nextStep(collectState(t.root, 'feat', { env: t.env }));
  assert.equal(next().step, 'retro');
  writeRetro(t, retroMd(proposal(['CONTRIBUTING.md'], { answer: 'approved' })));
  const n = next();
  assert.equal(n.step, 'archive');
  assert.deepEqual(n.command, ['node', join(here, 'archive-links.mjs'), '--change', 'feat', '--json']);
});

test('the ship-change archive row runs next.command after openspec archive and stops on a non-zero exit', () => {
  const row = skillRow(shipSkill(), 'archive');
  assert.match(row, /openspec archive <id> --yes`?, then `?next\.command/);
  assert.match(row, /blocked: archive \(archive\): <stderr's first line>/);
});

test('walkthrough (pr): the same run ends at archive-pr-ready, then archived after the owner merges it (AC-5, AC-6)', () => {
  const t = onArchiveBranch({ ship: 'pr' });
  const h = head(t.root);
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: h })] });
  assert.equal(t.next().step, 'archive-pr-ready');
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: h, state: 'MERGED' })] });
  t.gh.set(ARCHIVE_LISTING, { stdout: [{ name: '2026-11-09-feat' }] });
  assert.equal(t.next().step, 'archived');
  assert.deepEqual(merges(t), []);
});

// ================================================================ skills, agents and docs of the archive steps (archive-after-merge phase 3)

test('format: ship-change archive rows name the commands and the owner-answer rule (3.1, AC-2, AC-3, AC-4)', () => {
  const md = shipSkill();
  assert.match(skillRow(md, 'archive'), /openspec archive <id> --yes/);
  assert.match(skillRow(md, 'archive'), /git switch -c <next\.branch> origin\/<next\.base>/);
  assert.match(skillRow(md, 'stop-retro-answers'), /owner's own message/);
  assert.match(skillRow(md, 'stop-retro-answers'), /Never answer for the owner/);
  assert.match(skillRow(md, 'tick-roadmap'), /- \[x\] <id>/);
  assert.match(skillRow(md, 'apply-proposals'), /exactly these approved retro proposals/);
  assert.match(skillRow(md, 'apply-proposals'), /Applied: yes/);
  assert.match(skillRow(md, 'open-archive-pr'), /devkit-core:commit-and-pr/);
  assert.match(skillRow(md, 'open-archive-pr'), /next\.title/);
  assert.match(skillRow(md, 'retro'), /devkit-core:retro/);
  assert.match(skillRow(md, 'archive-pr-ready'), /archive PR ready/);
  assert.match(skillRow(md, 'stop-archive'), /blocked: archive \(<next\.archiveStep>\)/);
  assert.match(skillRow(md, 'archived'), /archived/);
});

test('forced-merge-path 2: D2 the ship-change retro row names next.forced, Went wrong, items and the files\' language', () => {
  const row = skillRow(shipSkill(), 'retro');
  assert.match(row, /next\.forced/);
  assert.match(row, /Went wrong/);
  assert.match(row, /next\.forced\.items/);
  assert.match(row, /files' language/);
  assert.match(row, /filesLanguage/);
  assert.match(row, /Merged by the owner with <count> items open:/);
  assert.match(row, /tick no task and change no file but `retro\.md`/);
});

test('format: ship-change reused merge rows say next.number is the archive PR after the merge, and the enable command stays verbatim (3.1, AC-5)', () => {
  const md = shipSkill();
  assert.ok(md.includes('gh pr merge <next.number> --auto --<next.method> --match-head-commit <next.head>'));
  for (const step of ['disable-auto-merge', 'update-branch', 'enable-auto-merge', 'wait-merge']) {
    assert.match(skillRow(md, step), /archive PR/, `${step} names the archive PR`);
  }
});

test('format: ship-change Start takes the id from a chore/archive-<id> branch, Stops, Never and Hosts cover the archive (3.1, AC-6, AC-7)', () => {
  const md = shipSkill();
  const start = md.slice(md.indexOf('## Start'), md.indexOf('## Go-ahead'));
  assert.match(start, /chore\/archive-<id>/);
  assert.match(start, /no argument|else/);
  const stops = md.slice(md.indexOf('## Stops'), md.indexOf('## Resume'));
  assert.match(stops, /blocked: archive \(<step>\)/);
  const never = md.slice(md.indexOf('## Never'));
  assert.match(never, /Push to the default branch, or commit on it/);
  assert.match(never, /chore\/archive-<id>/);
  assert.match(never, /Apply a retro proposal the owner did not approve, or record an answer the owner did not give/);
  const hosts = md.slice(md.indexOf('## Hosts'), md.indexOf('## Report'));
  assert.match(hosts, /archive PR/);
  assert.match(hosts, /two|twice/);
  assert.match(md.slice(0, md.indexOf('## Start')), /archive/i, 'description and intro mention the archive');
  assert.match(md.split('\n')[2], /archive/, 'the description mentions the archive');
});

test('round trip: on chore/archive-x with x moved, archiveBranchChange finds x, resolveChange returns null, and deliver-check x answers (3.1, AC-6)', () => {
  const t = onArchiveBranch();
  assert.equal(archiveBranchChange(t.root, 'chore/archive-feat'), 'feat');
  assert.equal(resolveChange(t.root, {}, 'chore/archive-feat'), null);
  const r = runCli(t, ['feat', '--json']);
  assert.notEqual(r.code, 3, r.err);
  assert.equal(JSON.parse(r.out).change, 'feat');
});

const fencedBlocks = (md, from) => [...md.slice(md.indexOf(from)).matchAll(/```[^\n]*\n([\s\S]*?)\n```/g)].map((m) => m[1]);
const retroSkill = () => readFileSync(join(repoRoot, 'plugins', 'core', 'skills', 'retro', 'SKILL.md'), 'utf8');
function parseExample(block) {
  const dir = tmpFolder('devkit-retro-');
  const file = join(dir, 'retro.md');
  writeFileSync(file, block);
  return readRetro(file);
}

test('format: the retro Output example, parsed by readRetro, yields the proposals, targets, kinds, answers and applied flags it shows (3.2, AC-2, AC-3)', () => {
  const md = retroSkill();
  const blocks = fencedBlocks(md, '\n## Output');
  const produced = parseExample(blocks[0]);
  assert.equal(produced.readable, true);
  assert.ok(produced.proposals.length >= 2);
  assert.ok(produced.proposals.every((p) => p.answer === null && p.applied === false), 'the retro writes no Answer and no Applied');
  assert.ok(produced.proposals.every((p) => p.targets.length > 0 && p.kind), 'every proposal has targets and a kind');
  assert.ok(produced.proposals.some((p) => p.targets.includes('user memory')), 'shows a user memory proposal');
  assert.ok(produced.proposals.some((p) => p.targets.length > 1), 'shows a proposal that changes two files');
  const answered = parseExample(blocks[1]);
  assert.deepEqual(answered.proposals.map((p) => p.targets), produced.proposals.map((p) => p.targets));
  assert.ok(answered.proposals.some((p) => p.answer === 'approved' && p.applied === true), 'approved and applied');
  assert.ok(answered.proposals.some((p) => p.answer === 'rejected' && p.applied === false), 'rejected');
  assert.match(md, /^\s*`None\.`|`None\.`|\bNone\.\s*$/m, 'names the empty case');
  assert.equal(parseExample('## Proposed updates\n\nNone.\n').proposals.length, 0);
});

test('format: retro says every changed file is a proposal target, the caller writes Answer, whoever applies writes Applied, and names ship-change (3.2)', () => {
  const md = retroSkill();
  assert.match(md, /exact backticked repo-relative path/);
  assert.match(md, /regression gate'?s test file/i);
  assert.match(md, /`user memory`/);
  assert.match(md, /- Answer:/);
  assert.match(md, /- Applied: yes/);
  assert.match(md.slice(md.indexOf('## When to use'), md.indexOf('## Process')), /ship-change/);
  const never = md.slice(md.indexOf('## Never'), md.indexOf('## Related'));
  assert.match(never, /write an `Answer:` line yourself/);
});

test('format: commit-and-pr has an archive call: precondition 1 kept, 3 waived, the title form and the body contents (3.3, AC-4, AC-7)', () => {
  const md = coreAgent('commit-and-pr');
  assert.match(md, /archive call/i);
  assert.match(md, /`chore\(openspec\): archive <id> with its retro`/);
  assert.match(md, /` \(<version>\)`|\(<version>\)/);
  assert.match(md, /openspec\/changes\/archive\/<date>-<id>\/retro\.md/);
  assert.match(md, /approved and rejected/i);
  const pre = md.slice(md.indexOf('## Preconditions'), md.indexOf('## Method'));
  assert.match(pre, /1\. \*\*Not on the default branch\*\*/);
  assert.match(pre, /archive call[^\n]*waive|waive[^\n]*archive call/i);
  assert.doesNotMatch(pre.slice(pre.indexOf('1.'), pre.indexOf('2.')), /archive call/, 'precondition 1 has no archive exception');
  assert.match(md, /Merge the PR, or enable auto-merge/, 'Never stays');
});

test('format: tdd-implementer has an apply-proposals call: exactly the approved proposals, Applied: yes, no phase and no tasks.md (3.4, AC-3)', () => {
  const md = coreAgent('tdd-implementer');
  assert.match(md, /apply-proposals call/);
  assert.match(md, /exactly/i);
  assert.match(md, /- Applied: yes/);
  assert.match(md, /no phase/i);
  assert.match(md, /tasks\.md/);
  assert.match(md, /CHANGELOG/);
  assert.match(md, /test-first|test first/i);
});

test('collectState: pr facts carry the PR head, state and mergeable in pr mode too (the delivery row reads them)', () => {
  const t = shipRepo();
  t.gh.set('pr-view', { stdout: prJson({ headRefOid: 'abc1234'.padEnd(40, '0'), mergeable: 'CONFLICTING' }) });
  const pr = collectState(t.root, 'feat', { env: t.env }).pr;
  assert.deepEqual([pr.number, pr.state, pr.headRefOid, pr.mergeable], [12, 'OPEN', 'abc1234'.padEnd(40, '0'), 'CONFLICTING']);
});

test('release list: RELEASE_FILE is unchanged and unnamedFiles still reports docs/openspec-flow.md (AC-7)', () => {
  assert.equal(RELEASE_FILE.source, '^(plugins\\/[^/]+\\/\\.claude-plugin\\/plugin\\.json|\\.claude-plugin\\/marketplace\\.json|CHANGELOG\\.md|docs\\/catalog\\.md)$');
  assert.equal(RELEASE_FILE.test('docs/openspec-flow.md'), false);
  assert.deepEqual(unnamedFiles(['docs/openspec-flow.md', 'CHANGELOG.md', 'openspec/roadmap.md'], []), ['docs/openspec-flow.md']);
  assert.deepEqual(unnamedFiles(['docs/openspec-flow.md'], [{ answer: 'approved', targets: ['docs/openspec-flow.md'] }]), []);
  // ADR 0027: the doc passes by its content when only its CI pins moved, never as a whole file (AC-6).
  const pinOnly = { 'docs/openspec-flow.md': { before: PIN_DOC('0.33.0'), after: PIN_DOC('0.34.0') } };
  assert.deepEqual(unnamedFiles(['docs/openspec-flow.md'], [], pinOnly), []);
  const beyond = { 'docs/openspec-flow.md': { before: PIN_DOC('0.33.0'), after: PIN_DOC('0.34.0').replace('A paragraph about the check.', 'Another paragraph.') } };
  assert.deepEqual(unnamedFiles(['docs/openspec-flow.md'], [], beyond), ['docs/openspec-flow.md']);
});

// ================================================================ archive-release-pin: the CI pin lines pass the archive check unnamed (ADR 0027)

// The CI pin test (suite-speed moved it here from change-loop.test.mjs). Since ADR 0030 it reads the manifest and no release edits it, so it is never pin-only.
const LOOP_PATH = 'plugins/openspec/hooks/change-loop-compozy.test.mjs';
const textOf = (...p) => readFileSync(join(repoRoot, ...p), 'utf8');
const fixtureText = (name) => readFileSync(join(here, 'fixtures', 'c561553', name), 'utf8');
const dotted = (v) => v.replaceAll('.', '\\.');

// A flow page with the three pin line shapes of the real doc (two snippet lines, one prose line).
const PIN_DOC = (v) => [
  '# Flow', '',
  'A paragraph about the check.', '',
  `          # pinned to the commit of v${v} (a tag can move; a commit cannot)`,
  `          base=https://raw.githubusercontent.com/chacal88/devkit/<commit sha of v${v}>/plugins/openspec/hooks`,
  '',
  `Pin the commit sha of the release tag (\`v${v}\` above), not the tag; by hand, run \`gh api repos/chacal88/devkit/git/ref/tags/v${v}\`.`,
  '',
].join('\n');

// The lines of a test file with the pin block of change-loop.test.mjs, one line per element (the last is the empty one after the final newline).
const loopLines = (v, prev) => [
  "test('change-loop docs: the design records the answers', () => {",
  "  const flow = readRepo('docs', 'openspec-flow.md');",
  "  assert.match(adrs, /0011/, 'the ADRs line names 0011');",
  `  // Invariant: the CI snippet pins the current release (docs, change-loop.test.mjs); x moves it to ${v}, above y's ${prev}`,
  `  assert.match(flow, /v${dotted(v)}/, 'the CI snippet pins the current release (x: ${v})');`,
  `  assert.doesNotMatch(flow, /v${dotted(prev)}/, 'no pin left on the previous release (y)');`,
  '});',
  '',
];
const loopText = (v, prev) => loopLines(v, prev).join('\n');
const PIN_LOOP_BEFORE = loopText('0.33.0', '0.32.0');
const PIN_LOOP_AFTER = loopText('0.34.0', '0.33.0');
const pinHas = (path, before, after) => DC.pinLinesOnly(path, { before, after });

test('archive-release-pin 1: pinLinesOnly passes a flow page whose only change is its CI pins, and the real c561553 hunks', () => {
  assert.equal(typeof DC.pinLinesOnly, 'function', 'deliver-check.mjs exports pinLinesOnly');
  assert.equal(pinHas(FLOW_PATH, PIN_DOC('0.33.0'), PIN_DOC('0.34.0')), true, 'the three pin line shapes moved from v0.33.0 to v0.34.0');
  assert.equal(pinHas(FLOW_PATH, fixtureText('openspec-flow.before.txt'), fixtureText('openspec-flow.after.txt')), true, 'the hunks of c561553');
});

test('archive-release-pin 2: pinLinesOnly names a flow page changed beyond its pins', () => {
  assert.equal(typeof DC.pinLinesOnly, 'function', 'deliver-check.mjs exports pinLinesOnly');
  const before = PIN_DOC('0.33.0');
  const after = PIN_DOC('0.34.0');
  const afterFixture = fixtureText('openspec-flow.after.txt');
  const cases = {
    'a changed sentence': after.replace('A paragraph about the check.', 'A different paragraph about the check.'),
    'an added paragraph': `${after}\nA new paragraph.\n`,
    'a marker line with other words changed': after.replace('(a tag can move; a commit cannot)', '(a tag can drift; a commit cannot)'),
    'an added pin line': after.replace('\n\nPin the commit', '\n          # pinned to the commit of v0.34.0 again\n\nPin the commit'),
    'a pin removed from a marker line': after.replace('pinned to the commit of v0.34.0 (a tag', 'pinned to the commit of v (a tag'),
  };
  for (const [label, text] of Object.entries(cases)) assert.equal(pinHas(FLOW_PATH, before, text), false, label);
  assert.equal(pinHas(FLOW_PATH, fixtureText('openspec-flow.before.txt'), afterFixture.replace('older releases pass a slice', 'older releases wave a slice')), false, 'the fixture with one non-pin word changed');
});

test('archive-release-pin 3: pinLinesOnly names a test file whose only changed lines are the old pin forms', () => {
  assert.equal(typeof DC.pinLinesOnly, 'function', 'deliver-check.mjs exports pinLinesOnly');
  // ADR 0030: the pin test reads the manifest and no release edits it, so the one pin file is the flow page.
  assert.deepEqual(DC.PIN_LINE_FILES, [FLOW_PATH], 'the flow page is the only file read by its content');
  assert.equal(pinHas(LOOP_PATH, PIN_LOOP_BEFORE, PIN_LOOP_AFTER), false, 'the pin block moved to the next release');
});

test('archive-release-pin 5: a flow page missing or unreadable on either side, another path, a CRLF pin line or a changed final newline is never pin-only, and an empty base is a text', () => {
  assert.equal(typeof DC.pinLinesOnly, 'function', 'deliver-check.mjs exports pinLinesOnly');
  const doc = PIN_DOC('0.34.0');
  assert.equal(DC.pinLinesOnly(FLOW_PATH, undefined), false, 'pair undefined');
  assert.equal(pinHas(FLOW_PATH, null, doc), false, 'before null');
  assert.equal(pinHas(FLOW_PATH, doc, null), false, 'after null');
  assert.equal(pinHas(FLOW_PATH, null, null), false, 'both null');
  assert.equal(pinHas(FLOW_PATH, 7, doc), false, 'before not a string');
  assert.equal(pinHas('docs/other.md', doc, doc), false, 'equal texts under another path');
  assert.equal(pinHas(LOOP_PATH, PIN_LOOP_BEFORE, PIN_LOOP_BEFORE), false, 'equal texts under the test file, which is another path now');
  const crlf = doc.replace('(a tag can move; a commit cannot)', '(a tag can move; a commit cannot)\r');
  assert.equal(pinHas(FLOW_PATH, PIN_DOC('0.33.0'), crlf), false, 'a pin line ending in a carriage return');
  assert.equal(pinHas(FLOW_PATH, 'a\nb\n', 'a\nb'), false, 'a lost final newline');
  assert.equal(pinHas(FLOW_PATH, 'a\nb', 'a\nb\n'), false, 'a gained final newline');
  assert.equal(pinHas(FLOW_PATH, '', 'a\n'), false, 'an empty base against a text');
  assert.equal(pinHas(FLOW_PATH, '', ''), true, 'an empty base against an empty file is not missing');
  assert.equal(pinHas(LOOP_PATH, '', ''), false, 'the test file is another path, empty or not');
});

test('archive-release-pin 6: unnamedFiles takes the pin rule from the texts, and c561553\'s file list names only its test file when no proposal names the flow page', () => {
  const paths = [FLOW_PATH, LOOP_PATH];
  const pinOnly = { [FLOW_PATH]: { before: PIN_DOC('0.33.0'), after: PIN_DOC('0.34.0') }, [LOOP_PATH]: { before: PIN_LOOP_BEFORE, after: PIN_LOOP_AFTER } };
  assert.deepEqual(unnamedFiles(paths, [], pinOnly), [LOOP_PATH], 'pin-only texts: the flow page passes, the test file never does');
  assert.deepEqual(unnamedFiles(paths, []), paths, 'no texts');
  assert.deepEqual(unnamedFiles(paths, [], {}), paths, 'empty texts');
  const beyond = { [FLOW_PATH]: { before: PIN_DOC('0.33.0'), after: PIN_DOC('0.34.0').replace('A paragraph', 'Another paragraph') }, [LOOP_PATH]: { before: PIN_LOOP_BEFORE, after: `${PIN_LOOP_AFTER}// note\n` } };
  assert.deepEqual(unnamedFiles(paths, [], beyond), paths, 'each file whose text goes beyond');
  const archived = 'openspec/changes/archive/2026-11-22-review-writer-prompt';
  const c561553 = [
    '.claude-plugin/marketplace.json', 'CHANGELOG.md', FLOW_PATH, 'openspec/config.yaml', 'openspec/roadmap.md',
    'openspec/specs/change-delivery/spec.md', 'openspec/specs/change-stages/spec.md', 'openspec/specs/review-round/spec.md', 'openspec/specs/verdict-files/spec.md',
    'plugins/openspec/.claude-plugin/plugin.json', LOOP_PATH, 'plugins/openspec/skills/ship-change/SKILL.md',
    ...['change-delivery', 'change-stages', 'review-round', 'verdict-files'].map((c) => `${archived}/specs/${c}/spec.md`),
  ];
  const proposals = [
    { answer: 'approved', targets: ['plugins/openspec/skills/ship-change/SKILL.md'] },
    { answer: 'approved', targets: ['openspec/roadmap.md'] },
    { answer: 'approved', targets: ['openspec/config.yaml'] },
  ];
  const texts = { [FLOW_PATH]: { before: fixtureText('openspec-flow.before.txt'), after: fixtureText('openspec-flow.after.txt') } };
  assert.equal(c561553.length, 16);
  assert.deepEqual(unnamedFiles(c561553, proposals, texts), [LOOP_PATH], 'the file list of c561553 with its flow page texts names only the test file');
  assert.deepEqual(unnamedFiles(c561553.filter((p) => p !== LOOP_PATH), proposals, texts), [], 'the same list without the test file passes');
  assert.deepEqual(unnamedFiles(c561553, proposals), [FLOW_PATH, LOOP_PATH], 'the same list without texts names both files');
});

// The flow page as at a base on `main`, then `files` on the archive branch (ADR 0030: the one file read by its content).
const PIN_BASE = { [FLOW_PATH]: PIN_DOC('0.33.0') };
const PIN_EDITS = { [FLOW_PATH]: PIN_DOC('0.34.0') };
const PIN_BEYOND_DOC = PIN_DOC('0.34.0').replace('A paragraph about the check.', 'A different paragraph about the check.');
// The test file with only its old pin assertion lines changed: it is named, as any other edit of a test file.
const LOOP_EDIT = { base: { [LOOP_PATH]: PIN_LOOP_BEFORE }, files: { [LOOP_PATH]: PIN_LOOP_AFTER } };

test('archive-release-pin 7: the local archive stop: pin-only edits open the archive PR, an edit beyond the pin stops on apply-proposals, committed or in the tree, and a deleted pin file stops', () => {
  for (const commit of [true, false]) {
    const label = commit ? 'committed' : 'in the tree';
    const ok = pinArchive({ base: PIN_BASE, files: PIN_EDITS, commit }).next();
    assert.equal(ok.step, 'open-archive-pr', `pin-only ${label}: ${ok.reason}`);
    const bad = pinArchive({ base: PIN_BASE, files: { ...PIN_EDITS, [FLOW_PATH]: PIN_BEYOND_DOC }, commit }).next();
    assert.deepEqual([bad.step, bad.archiveStep, bad.reason], ['stop-archive', 'apply-proposals', `files no approved proposal names: ${FLOW_PATH}`], `beyond the pin ${label}`);
    const loop = pinArchive({ ...LOOP_EDIT, commit }).next();
    assert.deepEqual([loop.step, loop.archiveStep, loop.reason], ['stop-archive', 'apply-proposals', `files no approved proposal names: ${LOOP_PATH}`], `the test file with only its old pin lines changed ${label}`);
  }
  const gone = pinArchive({ base: PIN_BASE, files: PIN_EDITS, commit: false });
  git(gone.root, 'rm', '-q', '-f', FLOW_PATH);
  const n = gone.next();
  assert.deepEqual([n.step, n.archiveStep, n.reason], ['stop-archive', 'apply-proposals', `files no approved proposal names: ${FLOW_PATH}`], 'a deleted pin file');
});

test('archive-release-pin 8: --ci on an archive branch applies the same pin rule', () => {
  const env = { GITHUB_BASE_REF: 'main' };
  const run = (opts) => runCi(archivePrRepo(opts), ['--json'], env);
  const ok = run({ base: PIN_BASE, files: PIN_EDITS });
  assert.equal(ok.code, 0, ok.out + ok.err);
  assert.deepEqual([ok.json().pass, ok.json().archive.unnamed], [true, []], 'pin-only edits');
  const doc = run({ base: PIN_BASE, files: { ...PIN_EDITS, [FLOW_PATH]: PIN_BEYOND_DOC } });
  assert.equal(doc.code, 1, doc.out + doc.err);
  assert.deepEqual(doc.json().archive.unnamed, [FLOW_PATH], 'a doc changed beyond its pin');
  const other = run(LOOP_EDIT);
  assert.equal(other.code, 1, other.out + other.err);
  assert.deepEqual(other.json().archive.unnamed, [LOOP_PATH], 'the test file with only its old pin lines changed');
  const added = run({ base: {}, files: PIN_EDITS });
  assert.equal(added.code, 1, added.out + added.err);
  assert.deepEqual(added.json().archive.unnamed, [FLOW_PATH], 'the flow page added only on the branch');
});

test('archive-release-pin 9: --ci from only the three downloaded files passes a pin-only archive and fails one beyond the pin', () => {
  const dir = tmpFolder('devkit-downloaded-');
  for (const n of ['guard.mjs', 'deliver-check.mjs', 'merge-setup.mjs']) cpSync(join(here, n), join(dir, n));
  const env = { ...process.env, ...CI_ENV, GITHUB_BASE_REF: 'main' };
  const from = (root) => spawnNodeSync(process.execPath, [join(dir, 'deliver-check.mjs'), '--ci', '--json'], { cwd: root, encoding: 'utf8', env });
  const ok = from(archivePrRepo({ base: PIN_BASE, files: PIN_EDITS }));
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.deepEqual(JSON.parse(ok.stdout).archive.unnamed, [], 'pin-only');
  const bad = from(archivePrRepo({ base: PIN_BASE, files: { ...PIN_EDITS, [FLOW_PATH]: PIN_BEYOND_DOC } }));
  assert.equal(bad.status, 1, bad.stdout + bad.stderr);
  assert.deepEqual(JSON.parse(bad.stdout).archive.unnamed, [FLOW_PATH], 'beyond the pin');
  assert.doesNotMatch(bad.stderr, /ERR_MODULE_NOT_FOUND|Cannot find module/);
});

test('archive-release-pin 11: the flow page, ADR 0003 and the config state the pin-line rule', () => {
  const ADR_0027 = 'adr/0027-the-archive-check-lets-the-release-pin-lines-pass-unnamed.md';
  const ADR_0030 = 'adr/0030-the-pin-test-reads-the-manifest-so-only-the-flow-page-pins-pass-unnamed.md';
  const flowLines = textOf('docs', 'openspec-flow.md').split('\n');
  const startsWith = (prefix) => flowLines.find((l) => l.startsWith(prefix)) ?? '';
  const row = startsWith('| P13 |');
  assert.ok(row.includes(FLOW_PATH), 'the P13 row names the flow page');
  assert.ok(!row.includes(LOOP_PATH), 'the P13 row no longer names the pin test');
  const para = startsWith('**The file check (P13, AC-3).**');
  for (const part of [ADR_0027, ADR_0030, 'One file passes by its content']) {
    assert.ok(para.includes(part), `the file check paragraph holds ${part}`);
  }
  for (const gone of ['change-loop-compozy.test.mjs', 'assert.match(flow,', '// Invariant: the CI snippet pins the current release']) {
    assert.ok(!para.includes(gone), `the file check paragraph no longer holds ${gone}`);
  }
  assert.ok(!startsWith('- **Classification.**').includes('and the ADR 0003 exemption, do not change'), 'the Classification bullet no longer says the exemption does not change');
  const adr = textOf('docs', 'adr', '0003-auto-merge-the-archive-pr.md');
  const head = adr.split('\n').slice(0, 9);
  assert.ok(head.includes(`- Amended by ADR 0027 (${ADR_0027.slice(4)})`), 'ADR 0003 header names ADR 0027');
  assert.ok(head.includes(`- Amended by ADR 0030 (${ADR_0030.slice(4)})`), 'ADR 0003 header names ADR 0030');
  const note = adr.split('\n').find((l) => l.startsWith('Note (archive-release-pin, ')) ?? '';
  assert.ok(note.endsWith('The Decision is otherwise unchanged.'), 'ADR 0003 holds the archive-release-pin Note');
  assert.ok(note.includes('ADR 0030'), 'the Note names ADR 0030');
  assert.ok(!note.includes('change-loop-compozy.test.mjs'), 'the Note no longer names the pin test');
  const adr27 = textOf('docs', 'adr', '0027-the-archive-check-lets-the-release-pin-lines-pass-unnamed.md').split('\n');
  assert.ok(adr27.slice(0, 10).includes(`- Amended by ADR 0030 (${ADR_0030.slice(4)})`), 'ADR 0027 header names ADR 0030');
  assert.ok(adr27.some((l) => l.startsWith('Note (archive-release-pin, ') && l.includes('ADR 0030')), 'ADR 0027 holds the Note that names ADR 0030');
  const adrsLine = textOf('openspec', 'config.yaml').split('\n').find((l) => l.trimStart().startsWith('ADRs:')) ?? '';
  assert.ok(adrsLine.includes('0027 the archive check lets the release pin lines pass unnamed, amends 0003, amended by 0030'), 'the config ADRs line names 0027 as amended');
  assert.ok(adrsLine.includes('0030 the pin test reads the manifest, so only the flow page pins pass unnamed, amends 0003 and 0027'), 'the config ADRs line names 0030');
});

// Invariant (archive-release-pin, ADR 0030 decision 1): no release edits the pin test, so it holds no release version literal and no change name; it reads the manifest.
test('archive-release-pin 12: the pin test reads the manifest and holds no release version literal and no change name outside the v0.20.0 floor', () => {
  const lines = textOf('plugins', 'openspec', 'hooks', 'change-loop-compozy.test.mjs').split('\n');
  const from = lines.findIndex((l) => l.startsWith("test('change-loop docs: the design records the answers'"));
  assert.ok(from >= 0, 'the pin test is in the file');
  const to = lines.findIndex((l, i) => i > from && l === '});');
  assert.ok(to > from, 'the pin test ends');
  const body = lines.slice(from, to + 1);
  const outsideFloor = body.filter((l) => !l.includes('0\\.20\\.0') && !l.includes('0.20.0'));
  const changeIds = ['archive-release-pin', 'change-budget', 'change-state', 'change-state-retro-fixes', 'change-version-pin', 'commit-attribution', 'compozy-driver', 'delivery-models', 'delivery-train', 'gh-version-check', 'jira-entry', 'release-merge-conflict', 'release-tags', 'remote-worker', 'review-openspec-fix', 'roadmap-sessions-upfront', 'stage-models', 'stage-roles', 'stale-only-on-own-files', 'suite-speed', 'test-fixture-cleanup'];
  for (const line of outsideFloor) {
    assert.doesNotMatch(line, /\d+\\?\.\d+\\?\.\d+/, `a version literal: ${line.trim()}`);
    assert.ok(!/^\s*\/\/ Invariant: the CI snippet pins the current release/.test(line), `the release Invariant comment: ${line.trim().slice(0, 60)}`);
    for (const id of changeIds) assert.ok(!line.includes(id), `the change name ${id}: ${line.trim().slice(0, 60)}`);
  }
  const text = body.join('\n');
  for (const part of ["readRepo('plugins', 'openspec', '.claude-plugin', 'plugin.json')", 'assert.deepEqual(pinMismatches(flow, version), []', 'const staleV20 =', 'moves this pin to']) {
    assert.ok(text.includes(part), `the pin test holds ${part}`);
  }
});

// ================================================================ field-fixes 4: delivered is its own pull request and every task

test('field-fixes 4 fake gh: an unset pull request files or tasks key fails loudly naming the key', () => {
  const gh = fakeGh();
  const files = callGh(gh, 'api', 'repos/{owner}/{repo}/pulls/12/files', '--paginate', '--jq', '.[].filename');
  assert.equal(files.status, 99);
  assert.match(files.stderr, /no fixture for "api-GET-repos__owner___repo__pulls_12_files"/);
  const tasks = callGh(gh, 'api', 'repos/{owner}/{repo}/contents/openspec/changes/feat/tasks.md?ref=main');
  assert.equal(tasks.status, 99);
  assert.match(tasks.stderr, /no fixture for "api-GET-repos__owner___repo__contents_openspec_changes_feat_tasks.md_ref=main"/);
  gh.prFiles(12, ['a.md', 'b.md']);
  assert.equal(callGh(gh, 'api', 'repos/{owner}/{repo}/pulls/12/files', '--paginate', '--jq', '.[].filename').stdout, 'a.md\nb.md\n');
});

test('field-fixes 4 delivered: isArchiveHead is true for every change\'s archive head and for nothing else', () => {
  assert.equal(typeof DC.isArchiveHead, 'function');
  for (const name of ['chore/archive-foo', 'archive-bar', 'chore/archive-auto-merge']) assert.equal(DC.isArchiveHead(name), true, name);
  for (const name of ['ship/foo', 'fix/archive-foo', 'feat/archive', 'archived-foo', '']) assert.equal(DC.isArchiveHead(name), false, name);
});

// Invariant: one reader of an archive head's id, in agreement with the two helpers beside it. Layer: deliver-check helpers. Suite: this file.
test('deliver-check-train-head-sha AC-3 archiveIdOfHead reads the id of both archive heads and nothing else, and agrees with isArchiveHead and archiveHeads', () => {
  assert.equal(typeof DC.archiveIdOfHead, 'function');
  const ids = { 'chore/archive-foo': 'foo', 'archive-bar': 'bar', 'chore/archive-auto-merge': 'auto-merge', 'chore/archive-gamma-develop': 'gamma-develop', 'archive-archive-x': 'archive-x' };
  for (const [name, id] of Object.entries(ids)) assert.equal(DC.archiveIdOfHead(name), id, name);
  for (const name of ['ship/foo', 'fix/archive-foo', 'feat/archive', 'archived-foo', 'train/4', '', 'archive-', 'chore/archive-', undefined, null]) assert.equal(DC.archiveIdOfHead(name), null, String(name));
  for (const name of ['chore/archive-foo', 'archive-bar', 'chore/archive-auto-merge', 'ship/foo', 'fix/archive-foo', 'feat/archive', 'archived-foo', '']) assert.equal(DC.archiveIdOfHead(name) !== null, DC.isArchiveHead(name), name);
  for (const id of ['foo', 'auto-merge', 'archive-x']) assert.deepEqual(DC.archiveHeads(id).map(DC.archiveIdOfHead), [id, id], id);
});

test('field-fixes 4 delivered: isOwnPr needs a file of the change folder, no file of its own archive folder and no archive head', () => {
  assert.equal(typeof DC.isOwnPr, 'function');
  const own = (head, files) => DC.isOwnPr('foo', { headRefName: head }, files);
  assert.equal(own('calm-badger', ['openspec/changes/foo/tasks.md']), true);
  assert.equal(own('ship/foo', ['src/a.ts']), false, 'a head naming the change is not proof');
  assert.equal(own('ship/foo', ['openspec/changes/foo-two/tasks.md']), false, 'another change whose id starts the same');
  assert.equal(own('chore/archive-bar', ['openspec/changes/foo/tasks.md']), false, 'an archive head');
  assert.equal(own('ship/foo', ['openspec/changes/foo/tasks.md', 'openspec/changes/archive/2026-11-09-foo/retro.md']), false, 'it brings its own archive folder');
});

test('field-fixes 4 own archive 1: the change\'s own archive folder refuses its pull request', () => {
  const own = (id, head, files) => DC.isOwnPr(id, { headRefName: head }, files);
  const tasks = 'openspec/changes/foo/tasks.md';
  assert.equal(own('foo', 'ship/foo', [tasks, 'openspec/changes/archive/2026-11-09-foo/retro.md']), false);
  assert.equal(own('foo', 'ship/foo', [tasks, 'openspec/changes/archive/2026-11-09-foo/specs/cap/spec.md']), false);
});

test('field-fixes 4 own archive 2: another change\'s archived files do not refuse its pull request', () => {
  const own = (id, head, files) => DC.isOwnPr(id, { headRefName: head }, files);
  const files = ['openspec/changes/foo/tasks.md', 'openspec/changes/archive/2026-11-09-bar/retro.md'];
  assert.equal(own('foo', 'ship/foo', files), true);
  assert.equal(own('foo', 'calm-badger', [...files, 'openspec/changes/archive/2026-11-01-baz/design.md']), true);
});

test('field-fixes 4 own archive 3: an id that starts another change\'s id is not confused with it', () => {
  const own = (id, head, files) => DC.isOwnPr(id, { headRefName: head }, files);
  assert.equal(own('foo', 'ship/foo', ['openspec/changes/foo/tasks.md', 'openspec/changes/archive/2026-11-09-foo-two/retro.md']), true);
  assert.equal(own('foo-two', 'ship/foo-two', ['openspec/changes/foo-two/tasks.md', 'openspec/changes/archive/2026-11-09-foo/retro.md']), true);
  assert.equal(own('foo-two', 'ship/foo-two', ['openspec/changes/foo-two/tasks.md', 'openspec/changes/archive/2026-11-09-foo-two/retro.md']), false);
});

test('field-fixes 4 own archive 4: an archive head is refused whatever its files', () => {
  const own = (id, head, files) => DC.isOwnPr(id, { headRefName: head }, files);
  for (const head of ['chore/archive-bar', 'archive-bar']) {
    assert.equal(own('foo', head, ['openspec/changes/foo/tasks.md']), false, head);
    assert.equal(own('foo', head, ['openspec/changes/foo/tasks.md', 'openspec/changes/archive/2026-11-09-bar/retro.md']), false, head);
  }
});

test('field-fixes 4 own archive 5: a path in no change\'s archive folder does not refuse its pull request', () => {
  const own = (id, head, files) => DC.isOwnPr(id, { headRefName: head }, files);
  for (const extra of ['openspec/changes/archive/README.md', 'openspec/changes/archive/2026-11-09-foo', 'openspec/changes/archive/foo/retro.md']) {
    assert.equal(own('foo', 'ship/foo', ['openspec/changes/foo/tasks.md', extra]), true, extra);
  }
  assert.equal(own('a.b', 'ship/a.b', ['openspec/changes/a.b/tasks.md', 'openspec/changes/archive/2026-11-09-axb/retro.md']), true, 'the id is no pattern');
  assert.equal(own('a.b', 'ship/a.b', ['openspec/changes/a.b/tasks.md', 'openspec/changes/archive/2026-11-09-a.b/retro.md']), false);
});

test('field-fixes 4 delivered: prFiles reads the files of a pull request by number, paginated, and a failure is an error', () => {
  assert.equal(typeof DC.prFiles, 'function');
  const t = findRepo([]);
  t.gh.prFiles(7, ['a.md', 'dir/b.md']);
  assert.deepEqual(DC.prFiles(t.run, 7), { files: ['a.md', 'dir/b.md'] });
  const call = t.gh.calls().find((c) => c[0] === 'api');
  assert.deepEqual(call, ['api', 'repos/{owner}/{repo}/pulls/7/files', '--paginate', '--jq', '.[].filename']);
  t.gh.set(PR_FILES_KEY(8), { exit: 1, stderr: 'gh: boom\n' });
  assert.deepEqual(DC.prFiles(t.run, 8), { error: 'gh: boom' });
});

test('field-fixes 4 delivered: tasksOnDefault reads the tasks left on the default branch, absent on a 404 and an error otherwise', () => {
  assert.equal(typeof DC.tasksOnDefault, 'function');
  const t = findRepo([]);
  t.gh.tasksOnDefault('auto-merge', tasksText({ ticked: ['1.1'], unticked: ['3.1', '3.2'] }));
  assert.deepEqual(DC.tasksOnDefault(t.run, 'auto-merge', 'main'), { unticked: ['3.1', '3.2'] });
  t.gh.set(TASKS_ON_KEY('auto-merge'), NOT_FOUND);
  assert.deepEqual(DC.tasksOnDefault(t.run, 'auto-merge', 'main'), { absent: true });
  t.gh.set(TASKS_ON_KEY('auto-merge'), { exit: 1, stderr: 'gh: boom\n' });
  assert.deepEqual(DC.tasksOnDefault(t.run, 'auto-merge', 'main'), { error: 'gh: boom' });
});

// A merged-PR list for change `auto-merge` with each PR's files; `find` as findRepo's.
function ownRepo(prs, filesOf) {
  const t = findRepo(prs);
  for (const p of prs) t.gh.prFiles(p.number, filesOf[p.number] ?? []);
  return t;
}
const FOLDER_TASKS = 'openspec/changes/auto-merge/tasks.md';

test('field-fixes 4 delivered: a body that links the evidence is not the change\'s own pull request', () => {
  const t = ownRepo([AUTO], { 5: ['docs/auto-merge.md'] });
  assert.deepEqual(t.find('main'), { none: true });
});

test('field-fixes 4 delivered: another change\'s archive pull request that names the change is not its own', () => {
  const bar = { ...AUTO, number: 7, headRefName: 'chore/archive-bar', body: 'Archive bar. Mentions auto-merge: openspec/changes/auto-merge/evidence.md\n' };
  const t = ownRepo([bar], { 7: ['openspec/changes/archive/2026-11-09-bar/retro.md', 'openspec/changes/bar/tasks.md'] });
  assert.deepEqual(t.find('main'), { none: true });
});

test('field-fixes 4 delivered: an unrelated head that ends in the id and touches no file of the change is not its own', () => {
  const fix = { ...AUTO, number: 8, headRefName: 'fix/auto-merge', body: '' };
  const t = ownRepo([fix], { 8: ['src/auto-merge.ts'] });
  assert.deepEqual(t.find('main'), { none: true });
});

test('field-fixes 4 delivered: a head that does not name the change is its own when it changes a file of the change folder', () => {
  const calm = { ...AUTO, number: 9, headRefName: 'calm-badger', body: '' };
  const t = ownRepo([calm], { 9: [FOLDER_TASKS, 'src/a.ts'] });
  const found = t.find('main');
  assert.equal(found.pr?.number, 9, JSON.stringify(found));
  assert.equal(found.via, 'list');
});

test('field-fixes 4 delivered: among several own pull requests the newest mergedAt wins, and a body link is not proof', () => {
  const older = { ...AUTO, number: 3, mergedAt: '2026-11-01T00:00:00Z' };
  const newer = { ...AUTO, number: 4, body: '', headRefName: 'calm-badger', mergedAt: '2026-11-12T00:00:00Z' };
  const t = ownRepo([older, newer], { 3: [FOLDER_TASKS], 4: [FOLDER_TASKS] });
  assert.equal(t.find('main').pr.number, 4);
});

test('field-fixes 4 delivered: a files read that fails is an error, never a silent miss', () => {
  const t = findRepo([AUTO]);
  t.gh.set(PR_FILES_KEY(5), { exit: 1, stderr: 'gh: boom\n' });
  assert.deepEqual(t.find('main'), { error: 'gh: boom' });
});

test('field-fixes 4 own archive 6: findChangePr finds the change\'s own merged pull request that also edits another change\'s archive', () => {
  const pr = { ...AUTO, number: 11, headRefName: 'calm-badger', body: '' };
  const t = ownRepo([pr], { 11: [FOLDER_TASKS, 'openspec/changes/archive/2026-11-09-bar/retro.md'] });
  const found = t.find('main');
  assert.equal(found.pr?.number, 11, JSON.stringify(found));
  assert.equal(found.via, 'list');
  const own = ownRepo([pr], { 11: [FOLDER_TASKS, 'openspec/changes/archive/2026-11-09-auto-merge/retro.md'] });
  assert.deepEqual(own.find('main'), { none: true }, 'its own archive folder still refuses it');
});

// ---- the delivery through the collector and the next step

test('field-fixes 4 delivered: with tasks left on the default branch the change\'s own merged PR leads to no archive step, and stop-branch names the PR, the tasks and the branch', () => {
  const t = pm();
  t.gh.prFiles(12, [FEAT_TASKS, 'src/a.ts']);
  t.gh.tasksOnDefault('feat', tasksText({ ticked: ['1.1'], unticked: ['3.1', '3.2'] }));
  t.gh.set('pr-view-12', rollupFx([OKRUN('check'), OKRUN('devkit-reviews')])); // every required check was green: not an owner's forced merge
  const s = t.state();
  assert.ok(!s.archive, 'no archive facts: the change is not delivered');
  const n = nextStep(s);
  assert.equal(n.step, 'stop-branch');
  assert.equal(n.reason, 'PR #12 of feat merged with tasks left (3.1, 3.2); continue on branch feat and open a further pull request');
  assert.deepEqual([n.number, n.tasks], [12, ['3.1', '3.2']]);
  assert.equal(t.json().next.step, 'stop-branch');
});

test('field-fixes 4 delivered: a pull request that only links the evidence leads to no archive step', () => {
  const t = pm();
  t.gh.prFiles(12, ['docs/notes.md']);
  const s = t.state();
  assert.ok(!s.archive);
  const n = nextStep(s);
  assert.equal(n.step, 'stop-branch');
  assert.doesNotMatch(n.reason, /merged with tasks left/);
});

test('field-fixes 4 delivered: another change\'s archive pull request that names the change leads to no archive step', () => {
  const bar = mergedPr({ number: 13, headRefName: 'chore/archive-bar' });
  const t = pm({ mergedPrs: [bar] });
  t.gh.prFiles(13, ['openspec/changes/archive/2026-11-09-bar/retro.md']);
  assert.ok(!t.state().archive);
  assert.equal(t.next().step, 'stop-branch');
});

test('field-fixes 4 delivered: on the change\'s branch with the work ticked and no open pull request the step is open-pr', () => {
  const t = shipRepo({ ship: 'merge' });
  driveToReady(t);
  t.gh.set('pr-view', { stdout: prJson({ state: 'MERGED', headRefOid: head(t.root), body: PR_BODY }) });
  t.gh.prFiles(12, [FEAT_TASKS, 'src/a.ts']);
  t.gh.tasksOnDefault('feat', tasksText({ ticked: ['1.1'], unticked: ['3.1'] }));
  t.gh.set('pr-list', { stdout: [] });
  t.gh.set('pr-view-12', rollupFx([OKRUN('check'), OKRUN('devkit-reviews')])); // every required check was green: not an owner's forced merge
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.ok(!s.archive);
  assert.equal(nextStep(s).step, 'open-pr');
});

test('field-fixes 4 delivered: a further open pull request on the same head after a merge with tasks left is the pull request, not open-pr', () => {
  const t = shipRepo({ ship: 'merge' });
  driveToReady(t);
  t.gh.set('pr-view', { stdout: prJson({ state: 'MERGED', headRefOid: head(t.root), body: PR_BODY }) });
  t.gh.prFiles(12, [FEAT_TASKS, 'src/a.ts']);
  t.gh.tasksOnDefault('feat', tasksText({ ticked: ['1.1'], unticked: ['3.1'] }));
  const further = prJson({ number: 15, state: 'OPEN', headRefOid: head(t.root), body: PR_BODY });
  t.gh.set('pr-list', { stdout: [further] });
  // Merged #12 has a task left and a required check red: still no forced merge while a further pull request is open (it is not delivered).
  t.gh.set('pr-view-12', rollupFx([OKRUN('check'), RUNOF('devkit-reviews', 'FAILURE')]));
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.equal(s.pr.number, 15, 'the open pull request of the same head is the pull request');
  assert.notEqual(nextStep(s).step, 'open-pr');
  assert.equal(s.forced, null);
  assert.equal(s.unreadMerge, null);
  assert.equal(t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'view' && c[2] === '12'), false, 'no pr view 12 call: the rollup is not read');
});

test('field-fixes 4 delivered: with no open pull request on the head after a merge with tasks left, the answer names the merged one and the tasks', () => {
  const t = shipRepo({ ship: 'merge' });
  driveToReady(t);
  t.gh.set('pr-view', { stdout: prJson({ state: 'MERGED', headRefOid: head(t.root), body: PR_BODY }) });
  t.gh.prFiles(12, [FEAT_TASKS, 'src/a.ts']);
  t.gh.tasksOnDefault('feat', tasksText({ ticked: ['1.1'], unticked: ['3.1'] }));
  t.gh.set('pr-list', { stdout: [] });
  const r = findChangePr(makeGh(t.root, t.env), t.root, 'feat', { ship: 'merge', branch: 'feat', env: t.env });
  assert.equal(r.none, true);
  assert.equal(r.mergedBefore, 12);
  assert.equal(r.merged.number, 12, 'the merged pull request itself, so the delivery judges it without a second lookup');
  assert.deepEqual(r.tasks.unticked, ['3.1']);
});

test('field-fixes 4 delivered: with every task ticked on the default branch the change\'s own merged PR answers the retro, even a further PR whose head does not name the change', () => {
  const first = mergedPr({ number: 12, mergedAt: '2026-11-09T14:56:00Z' });
  const further = mergedPr({ number: 14, headRefName: 'calm-badger', body: '', mergedAt: '2026-11-12T10:00:00Z' });
  const t = pm({ mergedPrs: [first, further] });
  t.gh.prFiles(12, [FEAT_TASKS]);
  t.gh.prFiles(14, [FEAT_TASKS]);
  t.gh.tasksOnDefault('feat', tasksText({ ticked: ['1.1', '3.1'] }));
  const s = t.state();
  assert.equal(s.pr.number, 14);
  assert.equal(nextStep(s).step, 'retro');
});

test('field-fixes 4 delivered: a tasks.md absent on the default branch is not delivered, and one that cannot be read blocks the pull request item', () => {
  const absent = pm();
  absent.gh.prFiles(12, [FEAT_TASKS]);
  absent.gh.set(TASKS_ON_KEY('feat'), NOT_FOUND);
  assert.ok(!absent.state().archive);
  const broken = pm();
  broken.gh.prFiles(12, [FEAT_TASKS]);
  broken.gh.set(TASKS_ON_KEY('feat'), { exit: 1, stderr: 'gh: boom\n' });
  const s = broken.state();
  assert.ok(!s.archive);
  assert.equal(s.items[4].status, 'blocked');
  assert.match(s.items[4].reason, /gh: boom/);
});

// ---- field-fixes 10: a verdict file is read from its first Verdict line (spec verdict-files, design D-3)
const SECOND = (verdict) => `\n\n### Findings\nVerdict: ${verdict}`;

test('field-fixes 10 verdict: item 2 counts the first Verdict line, approved then rejected, and prints nothing about the second (AC-3)', () => {
  const t = shipRepo();
  put(t.root, withReviews(reviews(head(t.root), { 'test-coverage-reviewer': review('approved', head(t.root), SECOND('rejected')) })));
  commitAll(t.root, 'reviews');
  const r = runCli(t, ['feat']);
  const line = r.out.split('\n').find((l) => /^ {2}2 /.test(l));
  assert.match(line, /^ {2}2 met\s/, r.out);
  assert.doesNotMatch(r.out + r.err, /rejected/);
  assert.deepEqual(JSON.parse(runCli(t, ['feat', '--json']).out).items[1].details.rejected, []);
});

test('field-fixes 10 verdict: item 2 counts the first Verdict line, rejected then approved, and reports the reviewer as rejected (AC-3)', () => {
  const t = shipRepo();
  put(t.root, withReviews(reviews(head(t.root), { 'test-coverage-reviewer': review('rejected', head(t.root), SECOND('approved')) })));
  commitAll(t.root, 'reviews');
  const it = JSON.parse(runCli(t, ['feat', '--json']).out).items[1];
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.rejected, ['test-coverage-reviewer']);
  assert.deepEqual(it.details.missing, []);
});

test('field-fixes 10 verdict: the devkit-reviews check from both entries passes on approved then rejected and fails on the reverse naming the reviewer (AC-3)', () => {
  const rewrite = (first, second) => {
    const root = ciRepo();
    const sha = head(root);
    put(root, { 'openspec/changes/feat/reviews/test-coverage-reviewer.md': review(first, sha, SECOND(second)) });
    commitAll(root, 'rewrite one reviewer');
    return root;
  };
  for (const r of bothEntries(rewrite('approved', 'rejected'))) {
    assert.equal(r.code, 0, r.out + r.err);
    assert.doesNotMatch(r.out + r.err, /rejected/);
  }
  for (const r of bothEntries(rewrite('rejected', 'approved'))) {
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out, /not approved: test-coverage-reviewer \(rejected\)/);
  }
});

// ---- review-writer-prompt D-8: a checkbox inside a fenced block is not a task (spec change-delivery)

const FENCE = '`'.repeat(3);
const fencedTasks = (fence, inner) => `# Tasks\n\n## 1. First\n\n- [x] 1.1 code\n- [x] 1.2 Gate: \`node -e 0\` green\n\n${fence}md\n${inner}\n${fence}\n`;

test('review-writer-prompt AC-9 an unticked checkbox inside a backtick fence is not a task of the delivery checker', () => {
  const text = fencedTasks(FENCE, '- [ ] 1.9 example task');
  assert.deepEqual(parseTasks(text).map((t) => t.id), ['1.1', '1.2']);
  const root = gitRepo({ changes: { feat: { 'tasks.md': text } }, files: { 'src/a.ts': 'a\n' } });
  const r = tasksItem(root, 'feat', gitFacts(root));
  assert.deepEqual(r.details.unticked ?? [], [], r.reason);
  assert.doesNotMatch(r.reason, /unticked/);
});

test('review-writer-prompt AC-9 a gate inside a fence has no command to run and is not a gate of any phase', () => {
  const text = fencedTasks(FENCE, '- [ ] 9.9 Gate: run it');
  const tasks = parseTasks(text);
  assert.ok(!tasks.some((t) => t.id === '9.9'));
  const root = gitRepo({ changes: { feat: { 'tasks.md': text } } });
  const phases = readPhases(join(root, 'openspec/changes/feat/tasks.md'));
  assert.ok(!phases.some((p) => p.gate?.id === '9.9'), JSON.stringify(phases));
  assert.doesNotMatch(tasksItem(root, 'feat', gitFacts(root)).reason, /9\.9|without a command/);
});

test('review-writer-prompt AC-9 a tilde fence hides the checkbox too, and a fenced heading does not start a phase', () => {
  const text = fencedTasks('~~~~', '## 7. Fenced phase\n- [ ] 7.1 example');
  assert.deepEqual(parseTasks(text).map((t) => [t.phase, t.id]), [[1, '1.1'], [1, '1.2']]);
});

test('review-writer-prompt AC-9 a checkbox after the closing fence is counted', () => {
  const text = `${fencedTasks(FENCE, '- [ ] 1.9 example')}\n- [ ] 1.3 real task\n`;
  assert.deepEqual(parseTasks(text).filter((t) => !t.done).map((t) => t.id), ['1.3']);
});

test('review-writer-prompt AC-9 a fenced unticked line on the default branch still answers the retro', () => {
  const t = pm();
  t.gh.prFiles(12, [FEAT_TASKS]);
  t.gh.tasksOnDefault('feat', fencedTasks(FENCE, '- [ ] 1.9 example'));
  const s = t.state();
  assert.equal(nextStep(s).step, 'retro');
});

test('review-writer-prompt AC-9 fencedLines is exported by deliver-check.mjs and flow-check.mjs holds no copy', () => {
  assert.equal(typeof DC.fencedLines, 'function');
  assert.deepEqual([...DC.fencedLines('a\n```\nb\n```\nc\n')], [2, 3, 4]);
  const flow = readFileSync(join(here, 'flow-check.mjs'), 'utf8');
  assert.doesNotMatch(flow, /function fencedLines/);
  assert.match(flow, /fencedLines[^;]*from '\.\/deliver-check\.mjs'/s);
});

// Invariant: an unclosed fence of tasks.md runs to the end of the text (checker-fence-reader D-1, replacing review-writer-prompt D-8), for every
// reader of fencedLines: the delivery checker, the next step and the stage checker. Layer: deliver-check.mjs#fencedLines, read by parseTasks,
// readPhases, tasksItem, nextStep and flow-check.mjs#pendingTasks. Suite: this file.
// ---- checker-fence-reader D-6: an unclosed fence runs to the end (spec change-delivery)

const UNCLOSED = `# Tasks\n\n## 1. First\n\n- [x] 1.1 code\n${FENCE}md\n- [ ] 1.2 more\n- [ ] 1.3 Gate: \`node -e 0\` green\n`;

test('checker-fence-reader AC-1 fencedLines: an unclosed fence runs to the end of the text', () => {
  assert.deepEqual([...DC.fencedLines(UNCLOSED)], [6, 7, 8, 9]);
  assert.deepEqual([...DC.fencedLines('a\n```\nb\nc\n')], [2, 3, 4, 5]);
});

test('checker-fence-reader AC-1 fencedLines: a tilde fence inside an unclosed backtick fence is content', () => {
  assert.deepEqual([...DC.fencedLines('a\n```\nb\n~~~\nc\n~~~\nd\n')], [2, 3, 4, 5, 6, 7, 8]);
});

test('checker-fence-reader AC-1 parseTasks counts no task or gate after an unclosed fence', () => {
  assert.deepEqual(parseTasks(UNCLOSED).map((t) => [t.id, t.done, t.isGate]), [['1.1', true, false]]);
});

test('checker-fence-reader AC-1 readPhases gives no open task or gate after an unclosed fence', () => {
  const root = gitRepo({ changes: { feat: { 'tasks.md': UNCLOSED } } });
  const [p] = readPhases(join(root, 'openspec/changes/feat/tasks.md'));
  assert.deepEqual(p.open, []);
  assert.equal(p.gate, null);
});

test('checker-fence-reader AC-1 tasksItem lists no task after an unclosed fence as unticked', () => {
  const root = gitRepo({ changes: { feat: { 'tasks.md': UNCLOSED } }, files: { 'src/a.ts': 'a\n' } });
  const r = tasksItem(root, 'feat', gitFacts(root));
  assert.deepEqual(r.details.unticked ?? [], []);
  assert.doesNotMatch(r.reason, /1\.2|1\.3/);
});

test('checker-fence-reader AC-1 nextStep after an unclosed fence names no task behind it', () => {
  const t = planRepo({ tasks: UNCLOSED, approval: approvalMd });
  const n = nextStep(t.state());
  assert.notEqual(n.step, 'implement');
  assert.doesNotMatch(n.reason, /1\.2/);
});

test('checker-fence-reader AC-1 the stage checker counts no task after an unclosed fence as pending', () => {
  const lines = UNCLOSED.split('\n');
  const at = (needle) => lines.findIndex((l) => l.includes(needle)) + 1;
  const open = [{ id: '1.1', line: at('1.1'), done: true }, { id: '1.2', line: at('1.2'), done: false }, { id: '1.3', line: at('1.3'), done: false }];
  assert.deepEqual(pendingTasks(open, UNCLOSED).map((t) => t.id), []);
});

// ---- review-writer-prompt D-6: test files and the scoped staleness (spec verdict-files)

test('review-writer-prompt AC-8 isTestFile names the test paths of the spec and refuses the others', () => {
  for (const p of ['src/a.test.ts', 'plugins/x/b.spec.mjs', 'test/c.js', 'pkg/tests/d.py', 'src/__tests__/e.tsx', 'plugins/panel/hooks/fixtures/f.json']) assert.equal(DC.isTestFile(p), true, p);
  for (const p of ['src/a.ts', 'src/testing/b.ts', 'src/latest.ts', 'docs/spec.md', 'openspec/specs/x/spec.md', 'src/contest/c.ts']) assert.equal(DC.isTestFile(p), false, p);
  assert.deepEqual(DC.TEST_SPARED_REVIEWERS, ['spec-reviewer', 'adr-reviewer', 'architecture-reviewer', 'security-reviewer']);
});

test('review-writer-prompt AC-8 a commit of tests only stales only the two reviewers that read tests', () => {
  const root = sixRepo();
  testOnlyCommit(root);
  assert.deepEqual(staleOf(root), [...TEST_READERS].sort());
});

test('review-writer-prompt AC-8 after a test-only commit the evidence goes stale first, then the review step names the two reviewers', () => {
  const t = shipRepo();
  tick(t.root, '1.1', '1.2', '2.1', '2.2', '2.3');
  commitAll(t.root, 'all code');
  fullEvidence(t.root, t.env);
  put(t.root, withReviews(Object.fromEntries(SIX.map((n) => [n, review('approved', head(t.root))]))));
  commitAll(t.root, 'reviews');
  assert.equal(t.next().step, 'open-pr', 'control: everything current');
  put(t.root, { 'tests/b.mjs': 't\n' });
  commitAll(t.root, 'tests only');
  assert.equal(t.next().step, 'verify', 'the evidence is stale before any review');
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  const n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['review', TEST_READERS]);
});

test('review-writer-prompt AC-8 the evidence keeps the default rule and goes stale after a test-only commit', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  put(t.root, { 'tests/b.mjs': 't\n' });
  commitAll(t.root, 'tests only');
  assert.deepEqual(bothEvidenceCurrent(t), ['stale', 'stale']);
});

test('review-writer-prompt AC-8 a product commit later in the range stales all six reviewers', () => {
  const root = sixRepo();
  testOnlyCommit(root);
  put(root, { 'src/a.ts': 'changed\n' });
  commitAll(root, 'product');
  assert.deepEqual(staleOf(root), [...SIX].sort());
});

test('review-writer-prompt AC-8 a commit that mixes a test file and a product file stales all six', () => {
  const root = sixRepo();
  put(root, { 'src/a.test.ts': 't\n', 'src/a.ts': 'changed\n' });
  commitAll(root, 'mixed');
  assert.deepEqual(staleOf(root), [...SIX].sort());
});

test('review-writer-prompt AC-8 an uncommitted product edit stales all six after a test-only commit', () => {
  const root = sixRepo();
  testOnlyCommit(root);
  put(root, { 'src/a.ts': 'edited, not committed\n' });
  assert.deepEqual(staleOf(root), [...SIX].sort());
});

test('review-writer-prompt AC-8 a reviewer outside the six keeps the default rule', () => {
  const root = base();
  put(root, withReviews({ 'perf-reviewer': review('approved', head(root)), ...reviews(head(root)) }));
  commitAll(root, 'reviews');
  testOnlyCommit(root);
  assert.deepEqual(staleOf(root), ['code-quality-reviewer', 'perf-reviewer', 'test-coverage-reviewer']);
});

test('review-writer-prompt AC-8 staleness takes an allowed option and keeps the default without it', () => {
  const root = base();
  const sha = head(root);
  put(root, { 'src/a.test.ts': 't\n' });
  commitAll(root, 'tests');
  const recorded = parseCommitLine(`Commit: ${sha}\n`);
  assert.match(staleness(root, recorded, gitFacts(root)), /touches src\/a\.test\.ts/);
  assert.equal(staleness(root, recorded, gitFacts(root), { allowed: (p) => p.startsWith('openspec/') || DC.isTestFile(p) }), null);
});

test('review-writer-prompt AC-8 a merge whose first-parent diff is only test files is current with allowed and stale without it', () => {
  const { root, R } = mergeHistory((r) => { put(r, { 'src/a.test.ts': 't\n' }); commitAll(r, 'tests only on main'); }, mergeMain);
  const recorded = parseCommitLine(`Commit: ${R}\n`);
  assert.match(git(root, 'diff', '--name-only', 'HEAD^1', 'HEAD'), /^src\/a\.test\.ts$/m);
  assert.match(staleness(root, recorded, gitFacts(root)), /touches src\/a\.test\.ts/);
  assert.equal(staleness(root, recorded, gitFacts(root), { allowed: (p) => p.startsWith('openspec/') || DC.isTestFile(p) }), null);
});

test('review-writer-prompt AC-8 the devkit-reviews check from both entries names only the two reviewers after a test-only commit', () => {
  const root = ciRepo();
  const sha = head(root);
  put(root, Object.fromEntries(SIX.map((n) => [`openspec/changes/feat/reviews/${n}.md`, review('approved', sha)])));
  commitAll(root, 'six reviews');
  put(root, { 'src/a.test.ts': 't\n' });
  commitAll(root, 'tests only');
  const at = head(root);
  put(root, { 'openspec/changes/feat/evidence.md': `Commit: ${at}\n\n# Evidence\n\n### Gates\n| gate | command | result |\n|---|---|---|\n${ciGate()}\n### Acceptance\n| AC | proof | result |\n|---|---|---|\n${acRow('AC-1', 'pass: t')}` });
  commitAll(root, 'evidence again');
  for (const r of bothEntries(root)) {
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out, /stale code-quality-reviewer/);
    assert.match(r.out, /stale test-coverage-reviewer/);
    assert.doesNotMatch(r.out, /stale (spec|adr|architecture|security)-reviewer/);
  }
});
