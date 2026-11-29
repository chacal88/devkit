// node scripts/test-suite.mjs plugins/openspec/hooks/conduct-check-release.test.mjs
// conduct-check.test.mjs, part 3 of 3 (fast-suite D-6): its sections "release-at-merge D-31: a noted change's conflict the release step's masked merge does not resolve goes to resolve-base-conflict" to "coordinator-loop-fixes: a conflict outside the release files (D-5)", lines 1696 to 1953 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in conduct-check-fixtures.mjs.
// The header of the file before the split: Tests for conduct-check.mjs (conduct-rounds design D2-D12). Run by `node scripts/test-suite.mjs`, in a process of its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnGit } from './guard.mjs';
import { put, commitAll, git, GIT_ENV, CONFIG, roundRepo } from './test-fixtures.mjs';
import { releaseLayout, NOTE_TEXT, stepCommit } from './deliver-check-fixtures.mjs';
import { PIN_FILE } from './release-merge.mjs';
import { deliveryStep, deliveryRow, actorOf } from './conduct-check.mjs';
import {
  roadmapOf, byId, planStep, writeChange, at, cf, T0, hashOf, planFiles, oneChange, DEPS, TICKED_A, auditMd, REPORT, TDD, headOf, writeReviews,
  readyChange, openPr, conflictRepo, ARCHIVE_PR, archiveGh, archiveRepo, ADR_BODY, NOTED_ROUND, runStep, notedConflict,
} from './conduct-check-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---- release-at-merge D-31: a noted change's conflict the release step's masked merge does not resolve goes to resolve-base-conflict
const mergeTreePaths = (wt) => {
  const r = spawnGit(['-C', wt, 'merge-tree', '--write-tree', '--name-only', '--no-messages', 'origin/main', 'HEAD'], { encoding: 'utf8' });
  return r.stdout.split('\n').slice(1).filter(Boolean).sort();
};
// The merge of origin/main into `wt` by hand: the release files of releaseLayout taken from the base, `files` written, committed; then
// its records written again at the merge and committed, as readyChange writes them (the merge staled them, ADR 0025 decision 2).
function handMerge(wt, files) {
  spawnGit(['-C', wt, 'merge', '--no-ff', '--no-commit', 'origin/main'], { encoding: 'utf8', env: GIT_ENV });
  git(wt, 'checkout', 'origin/main', '--', ...Object.keys(releaseLayout()));
  put(wt, files);
  const merged = commitAll(wt, 'merge origin/main by hand');
  writeReviews(wt, 'b', merged);
  commitAll(wt, 'reviews and evidence at the merge');
  return merged;
}

test('release-note AC-4 conduct: a noted change in conflict outside the release files gets resolve-base-conflict for the implementer, with noted, the base, every conflicting path and the others', () => {
  const { t } = notedConflict({ also: ['README.md'] });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent'], c.next.reason);
  assert.equal(c.next.agent, TDD);
  assert.deepEqual([c.next.paths, c.next.others, c.next.base, c.next.number, c.next.archive, c.next.noted], [['CHANGELOG.md', 'README.md'], ['README.md'], 'main', 12, false, true]);
  assert.deepEqual([c.deliver.next.step, c.deliver.next.conflict], ['assign-release', true]);
});

test('release-note AC-4 conduct: a noted change whose merge of the base is committed and not pushed, while GitHub still reports the conflict, gets a plain push', () => {
  const { t, b } = notedConflict({ also: ['README.md'] });
  const old = headOf(b);
  handMerge(b, { 'README.md': 'b and origin edit README.md\n' });
  const c = byId(t.state(), 'b');
  assert.equal(c.deliver.next.step, 'assign-release', c.deliver.next.reason);
  assert.deepEqual(planStep(c), ['push', actorOf('push').actor], c.next.reason);
  assert.deepEqual(c.next.command, ['git', 'push', 'origin', 'b']);
  assert.equal(c.next.number, 12);
  assert.match(c.next.reason, new RegExp(`PR #12 still has ${old.slice(0, 7)}`));
});

test('release-note AC-4 conduct: a noted change behind its base, whose merge would conflict outside the release files, gets resolve-base-conflict before the step runs', () => {
  const { t, b } = notedConflict({ also: ['README.md'] });
  openPr(t, b, 'b', { mergeable: 'MERGEABLE', mergeStateStatus: 'BEHIND' });
  const c = byId(t.state(), 'b');
  assert.equal(c.deliver.next.step, 'assign-release');
  assert.equal(Object.hasOwn(c.deliver.next, 'conflict'), false, 'GitHub reports no conflict');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent'], c.next.reason);
  assert.deepEqual([c.next.others, c.next.noted], [['README.md'], true]);
});

test('release-note AC-4 conduct: a noted change in conflict in the release files and the CI pins of the flow page keeps assign-release', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']), config: NOTED_ROUND, files: releaseLayout() });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: { 'openspec/changes/b/release.md': NOTE_TEXT } });
  stepCommit(b, { adr: false });
  const patch = '# Changelog\n\n## 1.0.1 — a patch\n\n- **devkit-openspec**: a fix\n\n## 1.0.0 — first\n\n- **devkit-openspec**: start\n';
  t.commitOrigin(releaseLayout({ openspec: '1.0.1', market: '1.0.1', changelog: patch }), 'a patch released');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  const paths = mergeTreePaths(b);
  assert.ok(paths.includes(PIN_FILE) && paths.includes('CHANGELOG.md'), JSON.stringify(paths));
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['assign-release', 'main'], c.next.reason);
});

// The release file the project names reaches the classification (assignConflict's `file`), so a project whose devkit.release_tag is not a
// manifest of the marketplace layout keeps assign-release for a version conflict in that file.
test('release-note AC-4 conduct: a noted consumer change in conflict only in its release file and the changelog keeps assign-release', () => {
  const pkg = (v) => `${JSON.stringify({ name: 'app', version: v }, null, 2)}\n`;
  const t = roundRepo({
    roadmap: roadmapOf(['Round 1: x', '- [ ] b']), config: `${CONFIG}devkit:\n  release_tag: package.json\n`,
    files: { 'package.json': pkg('1.4.0'), 'CHANGELOG.md': '# Changelog\n\n## 1.4.0 — old\n\n- x\n' },
  });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: { 'openspec/changes/b/release.md': '# Release note\n\npacks: []\nrelease: minor\n\n## the change b\n\nbody\n' } });
  const r = runStep(b);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(readFileSync(join(b, 'package.json'), 'utf8'), pkg('1.5.0'));
  t.commitOrigin({ 'package.json': pkg('1.4.1'), 'CHANGELOG.md': '# Changelog\n\n## 1.4.1 — a patch\n\n- y\n\n## 1.4.0 — old\n\n- x\n' }, 'a patch released');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  assert.deepEqual(mergeTreePaths(b), ['CHANGELOG.md', 'package.json']);
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['assign-release', 'main'], c.next.reason);
});

test('release-note AC-4 conduct: a noted change whose base extended the one-line list holding its own citation gets resolve-base-conflict naming that file, and after the merge keeping both entries and its push, assign-release numbers the branch above the base', () => {
  const { t, b } = notedConflict({ record: true });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent'], c.next.reason);
  assert.deepEqual([c.next.others, c.next.noted], [['docs/context.yaml'], true]);
  handMerge(b, { 'docs/context.yaml': '  ADRs: docs/adr/ (0001 start; ADR 0002 the rule; 0002 other)\n' });
  git(b, 'push', '-q', 'origin', 'b');
  openPr(t, b, 'b', { mergeable: 'MERGEABLE' });
  const after = byId(t.state(), 'b');
  assert.deepEqual(planStep(after), ['assign-release', 'main'], after.next.reason);
  const r = runStep(b, after.next.command);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.ok(existsSync(join(b, 'docs/adr/0003-b.md')));
  assert.equal(readFileSync(join(b, 'docs/context.yaml'), 'utf8'), '  ADRs: docs/adr/ (0001 start; ADR 0003 the rule; 0002 other)\n');
});

test('release-note AC-4 conduct: a noted change whose ADR the step numbered 0016, a number the base then took, gets no renumber-adr', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']), config: NOTED_ROUND, files: { 'docs/adr/0001-first.md': ADR_BODY('1', 'first') } });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: {
    'openspec/changes/b/release.md': '# Release note\n\npacks: []\n',
    'openspec/changes/b/decisions.md': '# Decisions\n\n- ADR: `docs/adr/b.md`\n',
    'docs/adr/0016-b.md': ADR_BODY('16', 'b'),
  } });
  t.commitOrigin({ 'docs/adr/0016-x.md': ADR_BODY('16', 'x') }, 'origin adds record 0016');
  openPr(t, b, 'b');
  const c = byId(t.state(), 'b');
  assert.notEqual(c.next.step, 'renumber-adr', 'the number of an ADR listed without one is the release step\'s');
  assert.equal(c.next.files, undefined);
});

test('release-note AC-10 conduct: an old-rule change, and a numbered ADR a noted change lists, still get resolve-release-conflict and renumber-adr', () => {
  const { t } = conflictRepo(['CHANGELOG.md', '.claude-plugin/marketplace.json'], { config: NOTED_ROUND });
  assert.deepEqual(planStep(byId(t.state(), 'b')), ['resolve-release-conflict', 'subagent'], 'old rule: no release.md');
  const numbered = (release) => {
    const r = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']), config: NOTED_ROUND, files: { 'docs/adr/0001-first.md': ADR_BODY('1', 'first') } });
    const b = r.addWt('b');
    readyChange(b, 'b', { files: {
      ...(release ? { 'openspec/changes/b/release.md': '# Release note\n\npacks: []\n' } : {}),
      'openspec/changes/b/decisions.md': '# Decisions\n\n- ADR: `docs/adr/0016-a.md`\n',
      'docs/adr/0016-a.md': ADR_BODY('16', 'a'),
    } });
    r.commitOrigin({ 'docs/adr/0016-x.md': ADR_BODY('16', 'x') }, 'origin adds record 0016');
    openPr(r, b, 'b');
    return byId(r.state(), 'b');
  };
  for (const release of [false, true]) {
    const c = numbered(release);
    assert.deepEqual(planStep(c), ['renumber-adr', 'subagent'], release ? 'a numbered ADR of a noted change keeps the old rule' : 'old rule');
    assert.deepEqual(c.next.files, [{ from: 'docs/adr/0016-a.md', to: 'docs/adr/0017-a.md', number: '0017' }]);
  }
});

// ---- release-at-merge D-21 and D-22: the conductor's planning rows read the release note as the loop does
// Invariant (B1, architecture F2; conductor, conduct-check.test.mjs): in a project that names devkit.release_tag, a release.md newer than
// readiness.md hands the readiness review again (the dependency audit, which judges the order of changes, is not staled by it), and a
// note whose hash is not the one approval.md recorded hands approve with the reason the delivery checker gives.

// The note `text` written at `seconds` and an approval of the current readiness.md that records the note's hash, written after it.
function notedApproval(wt, id, { text = NOTE_TEXT, seconds = T0 } = {}) {
  writeChange(wt, id, { 'release.md': text });
  at(cf(wt, id, 'release.md'), seconds);
  writeChange(wt, id, { 'approval.md': `# Plan approval: ${id}\n\n- Status: APPROVED\n- Readiness: ${hashOf(cf(wt, id, 'readiness.md'))}\n- Release note: ${hashOf(cf(wt, id, 'release.md'))}\n- Date: 2026-11-09\n- Owner's words: "ok"\n` });
  at(cf(wt, id, 'approval.md'), Math.max(seconds, T0 + 5) + 1);
}
const REVISED_NOTE = NOTE_TEXT.replace('devkit-core: patch', 'devkit-core: minor');

test('release-note AC-16 conduct: a note newer than readiness.md hands readiness', () => {
  const t = roundRepo({ roadmap: DEPS, config: NOTED_ROUND });
  const b = t.addWt('b');
  planFiles(b, 'b', { schema: 'devkit', readiness: 'APPROVED' });
  notedApproval(b, 'b');
  t.commitOrigin({ 'openspec/roadmap.md': TICKED_A }, 'tick a');
  git(b, 'rebase', '--autostash', 'origin/main');
  auditMd(t, b, 'ACCURATE');
  assert.deepEqual(planStep(byId(t.state(), 'b')), ['implement', 'subagent'], 'the plan, its note and the audit are current');
  // the planner revises release.md and no other plan file
  writeChange(b, 'b', { 'release.md': REVISED_NOTE });
  at(cf(b, 'b', 'release.md'), T0 + 200);
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['readiness', 'subagent']);
  assert.equal(c.next.agent, 'devkit-core:plan-readiness-reviewer');
  // the reviewer passes it and the owner approves the new note: the audit, older than the note, is not asked again
  writeFileSync(cf(b, 'b', 'readiness.md'), '# Readiness\n\n- Status: APPROVED\n- Round: 2\n');
  at(cf(b, 'b', 'readiness.md'), T0 + 205);
  notedApproval(b, 'b', { text: REVISED_NOTE, seconds: T0 + 200 });
  assert.deepEqual(planStep(byId(t.state(), 'b')), ['implement', 'subagent'], 'audit.md stays fresh beside a newer note');
});

test('release-note AC-12 conduct: a note changed after the approval answers approve with that reason', () => {
  const t = oneChange('', NOTED_ROUND);
  const b = t.addWt('b');
  planFiles(b, 'b', { schema: 'devkit', readiness: 'APPROVED' });
  notedApproval(b, 'b');
  assert.deepEqual(planStep(byId(t.state(), 'b')), ['implement', 'subagent'], 'the approval covers the note it recorded');
  writeChange(b, 'b', { 'release.md': REVISED_NOTE });
  at(cf(b, 'b', 'release.md'), T0); // older than readiness.md: only the approval is out of date
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['approve', 'owner']);
  assert.equal(c.next.reason, 'release note changed after approval');
  assert.equal(c.next.readiness, hashOf(cf(b, 'b', 'readiness.md')));
  assert.equal(c.next.release, hashOf(cf(b, 'b', 'release.md')));
  assert.match(c.next.file, /openspec\/changes\/b\/approval\.md$/);
});

// ---------------------------------------------------------------- coordinator-loop-fixes: a conflict outside the release files (D-5)
// Invariant: a change's pull request, and an archive's that never left a train, conflicting with the base outside the release
// files is the declared hand-off `resolve-base-conflict` to the implementer (every conflicting path in `paths`, the others in
// `others`); a conflict in release files only stays `resolve-release-conflict`; an archive or a change that left a train keeps its
// own step. Layer: conduct-check's releaseConflict over deliver-check's report, on real git (`git merge-tree`). Suite: conduct-check.

test('coordinator-loop-fixes AC-13 T45 a pull request conflicting outside the release files is resolve-base-conflict for the implementer', () => {
  const { t } = conflictRepo(['README.md']);
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent']);
  assert.equal(c.next.agent, TDD);
  assert.deepEqual([c.next.paths, c.next.others, c.next.base, c.next.number, c.next.archive], [['README.md'], ['README.md'], 'main', 12, false]);
});

// Invariant: `conductor-task` is the main session's step: conduct-check maps it to the actor `main`, so its row is runnable and
// keeps deliver-check's reason, never "unknown step". Layer: conduct-check's actorOf and deliveryStep. Suite: conduct-check.
test('coordinator-loop-fixes AC-9 T146 conductor-task is the main session\'s step: actor main, a runnable row with deliver-check\'s reason', () => {
  assert.deepEqual(actorOf('conductor-task'), { actor: 'main' });
  const reason = 'phase 2 has tasks the conducting session does: 2.1, 2.3';
  const got = deliveryStep({ id: 'x' }, REPORT({ step: 'conductor-task', reason, phase: 2, tasks: ['2.1', '2.3'] }));
  assert.deepEqual([got.next.step, got.next.actor, got.next.reason, got.state], ['conductor-task', 'main', reason, 'ready to run: conductor-task']);
  assert.doesNotMatch(got.state, /^blocked/);
  assert.deepEqual(got.next.tasks, ['2.1', '2.3'], 'deliver-check\'s fields pass through');
});

test('coordinator-loop-fixes AC-13 T46 a conflict in release files and in another file lists both in paths and the other alone in others', () => {
  const { t } = conflictRepo(['CHANGELOG.md', '.claude-plugin/marketplace.json', 'README.md']);
  const c = byId(t.state(), 'b');
  assert.equal(c.next.step, 'resolve-base-conflict');
  assert.deepEqual(c.next.paths, ['.claude-plugin/marketplace.json', 'CHANGELOG.md', 'README.md']);
  assert.deepEqual(c.next.others, ['README.md']);
});

test('coordinator-loop-fixes AC-13 T47 a conflict in release files only is still resolve-release-conflict', () => {
  const { t } = conflictRepo(['CHANGELOG.md']);
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['resolve-release-conflict', 'subagent']);
  assert.equal(Object.hasOwn(c.next, 'others'), false);
});

test('coordinator-loop-fixes AC-13 T48 an archive pull request that never left a train, conflicting outside the release files, is resolve-base-conflict', () => {
  // The archive edits README.md as an applied retro proposal names it (else deliver-check stops it at apply-proposals first).
  const retro = '# Retro: b\n\n## Proposed updates\n\n### `README.md` (process-friction)\nSummary of README.md.\n- before: old\n+ after: new\n- Answer: approved\n- Applied: yes\n';
  const { t, wt } = archiveRepo({ files: { 'README.md': 'r\n' }, archiveFiles: { 'README.md': 'archive\n', 'openspec/changes/archive/2026-11-09-b/retro.md': retro } });
  t.commitOrigin({ 'README.md': 'origin\n' }, 'origin edits the readme');
  archiveGh(t, wt, 'b', [ARCHIVE_PR({ headRefOid: headOf(wt), mergeable: 'CONFLICTING' })]);
  const c = byId(t.state(), 'b');
  assert.equal(c.deliver.next.step, 'stop-archive', 'deliver-check alone stops the archive');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent']);
  assert.deepEqual([c.next.paths, c.next.others, c.next.archive, c.next.number, c.next.base], [['README.md'], ['README.md'], true, 13, 'main']);
});

test('coordinator-loop-fixes AC-13 T117 an archive that left a train keeps its blocked stop-archive for a conflict outside the release files', () => {
  const { t, wt } = archiveRepo({ files: { 'README.md': 'r\n' }, archiveFiles: { 'README.md': 'archive\n' } });
  t.commitOrigin({ 'README.md': 'origin\n' }, 'origin edits the readme');
  const state = { id: 'b', branch: 'chore/archive-b', ship: 'pr', archive: { pr: { number: 13, state: 'OPEN', headRefOid: headOf(wt) } } };
  const next = { step: 'rejoin-archive', reason: 'archive of b left train 4', number: 13, branch: 'chore/archive-b', base: 'main', paths: [], train: 4 };
  const row = deliveryRow({ root: t.main, ref: 'origin/main', base: 'main' }, { id: 'b', worktree: wt }, { state, report: { summary: 'in progress', met: 8, next } });
  assert.deepEqual([row.next.step, row.next.archiveStep, row.next.actor], ['stop-archive', 'train-left', 'stop']);
  assert.deepEqual(row.next.paths, ['README.md']);
  assert.match(row.state, /^blocked: archive of b left train 4 and conflicts with main in README\.md/);
});

test('coordinator-loop-fixes AC-13 T118 a change that left a train keeps rejoin-train with the base, whatever it conflicts in', () => {
  const { b } = conflictRepo(['CHANGELOG.md', 'README.md']);
  const state = { id: 'b', branch: 'b', ship: 'pr', pr: { number: 12, state: 'OPEN', headRefOid: headOf(b) } };
  const next = { step: 'rejoin-train', reason: 'train 4 left b (it conflicts with the train)', number: 40, train: 4, why: 'conflict', paths: ['README.md'], failure: null };
  const row = deliveryRow({ ref: 'origin/main', base: 'main' }, { id: 'b', worktree: b }, { state, report: { summary: 'in progress', met: 8, next } });
  assert.deepEqual([row.next.step, row.next.base, row.next.actor, row.next.agent], ['rejoin-train', 'main', 'subagent', TDD]);
});
