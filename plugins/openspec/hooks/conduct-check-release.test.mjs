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

