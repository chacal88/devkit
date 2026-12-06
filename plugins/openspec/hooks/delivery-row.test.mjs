// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-row.test.mjs
// Tests for delivery-row.mjs: the delivery mapping, the overrides, the CI pin and the ADR numbers the base took (coordination-cleanup D-4: moved here with their assertions unchanged and their names kept). The release note's conflicts are in delivery-row-release.test.mjs; what the two share is in delivery-row-fixtures.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { put, commitAll, git, CONFIG, TWO_PRS, MERGE_CONFIG, MERGE_FILES, presetMerge, pinDoc, underOwnTmp } from './test-fixtures.mjs';
import { deliveryStep, actorOf, deliveryRow } from './delivery-row.mjs';
import { roundRepo, roadmapOf, byId, planStep, planFiles, REPORT, TDD, prJson, headOf, writeReviews, readyChange, openPr, conflictRepo, ARCHIVE_PR, archiveGh, archiveRepo, ADR_BODY, notedConflict } from './delivery-row-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- delivery mapping (task 2.5)

const CAP = 'devkit-core:commit-and-pr';

test('conduct: deliveryStep maps every deliver-check step to its actor, agent and final state (design D9 table)', () => {
  const rows = [
    ...['implement', 'fix-review', 'fix-defect', 'fix-checks', 'apply-proposals'].map((s) => [{ step: s }, 'subagent', TDD, `ready to run: ${s}`]),
    ...['commit', 'open-pr', 'push', 'open-archive-pr'].map((s) => [{ step: s }, 'subagent', CAP, `ready to run: ${s}`]),
    [{ step: 'verify' }, 'subagent', 'devkit-core:pr-verifier', 'ready to run: verify'],
    [{ step: 'retro' }, 'subagent', 'general-purpose', 'ready to run: retro'],
    [{ step: 'review' }, 'review', undefined, 'ready to run: review'],
    [{ step: 'gate' }, 'gate', undefined, 'ready to run: gate'],
    ...['edit-pr-body', 'enable-auto-merge', 'disable-auto-merge', 'update-branch', 'archive', 'tick-roadmap', 'tag-release'].map((s) => [{ step: s }, 'main', undefined, `ready to run: ${s}`]),
    [{ step: 'answer' }, 'owner', undefined, 'waiting for the owner: PR decision https://github.com/o/r/pull/12'],
    [{ step: 'stop-retro-answers' }, 'owner', undefined, 'waiting for the owner: retro answers'],
    [{ step: 'stop-plan-approval' }, 'owner', undefined, 'waiting for the owner: plan approval'],
    [{ step: 'wait-checks' }, 'github', undefined, 'waiting on GitHub: checks'],
    [{ step: 'wait-merge', waitingFor: 'GitHub to merge' }, 'github', undefined, 'waiting on GitHub: GitHub to merge'],
    [{ step: 'ready' }, 'owner', undefined, 'waiting for the owner: merge PR #12'],
    [{ step: 'archive-pr-ready', number: 13 }, 'owner', undefined, 'waiting for the owner: merge archive PR #13'],
    [{ step: 'stop-review-deadlock', reviewers: ['a', 'b'] }, 'owner', undefined, 'waiting for the owner: review deadlock (a, b)'],
    [{ step: 'stop-plan-mode' }, 'stop', undefined, 'blocked: ship mode plan for devkit-lite'],
    ...['stop-branch', 'stop-merge-setup', 'stop-archive', 'blocked', 'stop-not-approved'].map((s) => [{ step: s }, 'stop', undefined, 'blocked: S: R']),
    [{ step: 'archived' }, 'none', undefined, 'archived'],
  ];
  for (const [next, actor, agent, state] of rows) {
    const got = deliveryStep({ id: 'x' }, REPORT(next));
    assert.deepEqual([got.next.step, got.next.actor, got.next.agent, got.state], [next.step, actor, agent, state], next.step);
    assert.equal(got.next.reason, 'R', 'deliver-check fields pass through');
  }
  assert.deepEqual(actorOf('stop-retro-answers'), { actor: 'owner', askable: true });
  assert.equal(actorOf('ready').askable, false);
  assert.equal(actorOf('plan').agent, 'devkit-core:change-planner');
  assert.deepEqual(actorOf('archived'), { actor: 'none' });
  assert.deepEqual(actorOf('wait-dependencies'), { actor: 'none' });
});

test('conduct: a deliver-check step with no actor mapping stops the change with "unknown step <name>"', () => {
  assert.deepEqual(actorOf('bogus'), { actor: 'stop', reason: 'unknown step bogus' });
  const got = deliveryStep({ id: 'x' }, REPORT({ step: 'bogus' }));
  assert.equal(got.next.actor, 'stop');
  assert.equal(got.next.reason, 'unknown step bogus');
  assert.equal(got.state, 'blocked: S: unknown step bogus');
});

// ---------------------------------------------------------------- the three overrides (task 2.6)

test('conduct: a change PR in conflict only in release files is resolve-release-conflict with the paths (AC-6)', () => {
  const { t, b } = conflictRepo(['CHANGELOG.md', '.claude-plugin/marketplace.json']);
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['resolve-release-conflict', 'subagent']);
  assert.equal(c.next.agent, TDD);
  assert.deepEqual(c.next.paths, ['.claude-plugin/marketplace.json', 'CHANGELOG.md']);
  assert.equal(c.next.base, 'main');
  assert.ok(c.next.command.includes('--base') && c.next.command.includes('main'));
  assert.match(c.next.command[1], /release-merge\.mjs$/);
  assert.equal(c.deliver.next.step, 'blocked', 'deliver-check alone says blocked');
  assert.equal(c.deliver.next.conflict, true, 'deliver-check names the conflict in a field, not only in prose');
  assert.equal(headOf(b), c.deliver ? headOf(b) : '', 'nothing was touched');
});

test('conduct: a conflict that also has README.md is resolve-base-conflict', () => {
  const { t } = conflictRepo(['CHANGELOG.md', 'README.md']);
  const c = t.addWt('c');
  planFiles(c, 'c');
  const res = t.state();
  const b = byId(res, 'b');
  assert.deepEqual(planStep(b), ['resolve-base-conflict', 'subagent']);
  assert.equal(b.next.agent, TDD);
  assert.deepEqual([b.next.paths, b.next.others], [['CHANGELOG.md', 'README.md'], ['README.md']]);
  assert.equal(b.state, 'ready to run: resolve-base-conflict');
});

// Invariant (release-merge-leftovers AC-3): under the two-PR delivery model the release-merge override merges the
// base branch (the repository's default branch, ADR 0018 decision 2), never the test branch, and a conflict outside
// the release files is the resolve-base-conflict hand-off on the base branch (coordinator-loop-fixes D-5). Layer:
// delivery-row.mjs's releaseConflict over deliver-check's two-prs item 5.
// Suite: delivery-row.mjs (loaded by guard.test.mjs).
const TWO_PRS_CONFIG = `schema: devkit-lite\n${TWO_PRS}`;
function twoPrsConflict(conflicts) {
  const { t, b } = conflictRepo(conflicts, { config: TWO_PRS_CONFIG });
  // The test branch exists on origin, at the base's tip, as in a two-prs project.
  git(t.main, 'push', '-q', 'origin', 'main:refs/heads/develop');
  // In two-prs deliver-check finds the change PR with `gh pr list --head b --base main` (never `gh pr view`).
  t.ghAt(b).set('pr-list-head-b', { stdout: [prJson('b', { headRefOid: headOf(b), mergeable: 'CONFLICTING' })] });
  return { t, b };
}
// The --base of every `gh pr list` call deliver-check made in worktree b.
const listedBases = (t, b) => t.ghAt(b).calls()
  .filter((a) => a[0] === 'pr' && a[1] === 'list' && a.includes('--base'))
  .map((a) => a[a.indexOf('--base') + 1]);

test('conduct: under two-prs, a change PR in conflict only in release files is resolve-release-conflict on the base branch, never the test branch (release-merge-leftovers AC-3)', () => {
  const { t, b } = twoPrsConflict(['CHANGELOG.md', '.claude-plugin/marketplace.json']);
  const c = byId(t.state(), 'b');
  assert.deepEqual(new Set(listedBases(t, b)), new Set(['main', 'develop']), 'deliver-check read the PRs to main and to develop: the two-prs model is in force');
  assert.deepEqual(planStep(c), ['resolve-release-conflict', 'subagent']);
  assert.equal(c.next.agent, TDD);
  assert.deepEqual(c.next.paths, ['.claude-plugin/marketplace.json', 'CHANGELOG.md']);
  assert.equal(c.next.base, 'main');
  assert.match(c.next.command[1], /release-merge\.mjs$/);
  assert.equal(c.next.command[c.next.command.indexOf('--base') + 1], 'main', c.next.command.join(' '));
  assert.ok(!c.next.command.includes('develop'), `the merge command never names the test branch: ${c.next.command.join(' ')}`);
  assert.equal(c.deliver.next.step, 'blocked', 'deliver-check alone says blocked');
  assert.equal(c.deliver.next.conflict, true);
});

test('conduct: under two-prs, a conflict that also has README.md is resolve-base-conflict on the base branch (release-merge-leftovers AC-3)', () => {
  const { t, b } = twoPrsConflict(['CHANGELOG.md', 'README.md']);
  const c = byId(t.state(), 'b');
  assert.ok(listedBases(t, b).includes('develop'), 'the two-prs model is in force');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent']);
  assert.equal(c.next.agent, TDD);
  assert.deepEqual(c.next.paths, ['CHANGELOG.md', 'README.md']);
  assert.deepEqual(c.next.others, ['README.md']);
  assert.equal(c.next.base, 'main', 'the base branch, never the test branch develop');
  assert.equal(c.state, 'ready to run: resolve-base-conflict');
});

test('conduct: git merge-tree exit 0 (GitHub is stale) keeps what deliver-check says in pr mode', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const b = t.addWt('b');
  readyChange(b, 'b');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  const c = byId(t.state(), 'b');
  assert.equal(c.next.step, 'blocked');
  assert.match(c.state, /^blocked: .*merge conflicts/);
});

test('conduct: git merge-tree exit 0 gives update-branch in merge mode (GitHub\'s conflict view is stale)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']), config: MERGE_CONFIG, files: MERGE_FILES });
  const b = t.addWt('b');
  readyChange(b, 'b');
  presetMerge(t.ghAt(b));
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  const c = byId(t.state(), 'b');
  assert.equal(c.deliver.next.step, 'blocked');
  assert.deepEqual([c.next.step, c.next.number, c.next.actor], ['update-branch', 12, 'main']);
});

test('conduct: a PR head that is not in the local reflog stays blocked, not in local history (override 2e)', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const b = t.addWt('b');
  readyChange(b, 'b');
  openPr(t, b, 'b', { headRefOid: 'f'.repeat(40) });
  const c = byId(t.state(), 'b');
  assert.equal(c.next.step, 'blocked');
  assert.match(c.state, /not in local history/);
  assert.equal(c.next.actor, 'stop');
});

// ---- the same on an archive PR (P3b, P3c)

test('conduct: an archive PR in conflict only in release files is resolve-release-conflict; a README conflict is resolve-base-conflict (P3b)', () => {
  let { t, wt } = archiveRepo({ archiveFiles: { 'CHANGELOG.md': '# c\narchive edit\n' } });
  t.commitOrigin({ 'CHANGELOG.md': '# c\norigin edit\n' }, 'origin edits the changelog');
  archiveGh(t, wt, 'b', [ARCHIVE_PR({ headRefOid: headOf(wt), mergeable: 'CONFLICTING' })]);
  let c = byId(t.state(), 'b');
  assert.equal(c.deliver.next.step, 'stop-archive');
  assert.equal(c.deliver.next.conflict, true, 'the archive PR conflict is a field too');
  assert.deepEqual(planStep(c), ['resolve-release-conflict', 'subagent']);
  assert.deepEqual(c.next.paths, ['CHANGELOG.md']);

  const named = '# Retro: b\n\n## Proposed updates\n\n### `README.md` (process-friction)\nSummary of README.md.\n- before: old\n+ after: new\n- Answer: approved\n- Applied: yes\n';
  ({ t, wt } = archiveRepo({ files: { 'README.md': 'r\n' }, archiveFiles: { 'CHANGELOG.md': '# c\narchive edit\n', 'README.md': 'archive\n', 'openspec/changes/archive/2026-11-09-b/retro.md': named } }));
  t.commitOrigin({ 'CHANGELOG.md': '# c\norigin edit\n', 'README.md': 'origin\n' }, 'origin edits both');
  archiveGh(t, wt, 'b', [ARCHIVE_PR({ headRefOid: headOf(wt), mergeable: 'CONFLICTING' })]);
  c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent']);
  assert.deepEqual([c.next.paths, c.next.others, c.next.archive], [['CHANGELOG.md', 'README.md'], ['README.md'], true]);
});

// The state after the release merge, not pushed yet: the branch holds origin/main merged in and the CHANGELOG
// resolved, and the PR still has the old head and still reads CONFLICTING (release-merge-conflict D-5).
function mergedChange({ config = CONFIG, shared = false } = {}) {
  const lines = (first, last) => Array.from({ length: 12 }, (_, i) => (i === 0 ? first : i === 11 ? last : `line ${i + 1}`)).join('\n') + '\n';
  const t = roundRepo({
    roadmap: roadmapOf(['Round 1: x', '- [ ] b']), config,
    files: { 'CHANGELOG.md': '# c\n', ...(shared ? { 'src/shared.ts': lines('line 1', 'line 12') } : {}), ...(config === CONFIG ? {} : MERGE_FILES) },
  });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: { 'CHANGELOG.md': '# c\nb entry\n', ...(shared ? { 'src/shared.ts': lines('b 1', 'line 12') } : {}) } });
  const oldHead = headOf(b);
  t.commitOrigin({ 'CHANGELOG.md': '# c\norigin entry\n', ...(shared ? { 'src/shared.ts': lines('origin 1', 'line 12') } : {}) }, 'origin edits the changelog');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  try { git(b, 'merge', '-q', '--no-ff', '--no-commit', 'origin/main'); } catch { /* the conflict is the point */ }
  // With `shared`, origin edits the line the branch changed too (own-files-by-content): the merge is finished by hand there as well.
  put(b, { 'CHANGELOG.md': '# c\nb entry\norigin entry\n', ...(shared ? { 'src/shared.ts': lines('b 1', 'hand 12') } : {}) });
  git(b, 'add', '--', 'CHANGELOG.md', ...(shared ? ['src/shared.ts'] : []));
  git(b, 'commit', '-q', '--no-edit');
  return { t, b, oldHead };
}

// Reviews and evidence at the merge head, committed, as `verify` and `review` leave them.
function reviewedAt(b) {
  writeReviews(b, 'b', headOf(b));
  commitAll(b, 'reviews and evidence');
}

test('release-merge-conflict 8: after a release merge that is not pushed, the records stay current and push hands a plain git push', () => {
  const { t, b } = mergedChange();
  const c = byId(t.state(), 'b');
  assert.equal(c.deliver.next.step, 'blocked');
  assert.equal(c.deliver.next.conflict, true);
  assert.deepEqual(planStep(c), ['push', 'subagent']);
  assert.equal(c.next.agent, CAP);
  assert.deepEqual(c.next.command, ['git', 'push', 'origin', 'b']);
  assert.equal(c.next.number, 12);
  assert.doesNotMatch(JSON.stringify(c.next), /--force/);
});

test('release-merge-conflict 8b: after a release merge that also brings a file the branch changed, verify and review run again, then push hands a plain git push', () => {
  const { t, b } = mergedChange({ shared: true });
  let c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['verify', 'subagent']);
  reviewedAt(b);
  c = byId(t.state(), 'b');
  assert.equal(c.deliver.next.step, 'blocked');
  assert.equal(c.deliver.next.conflict, true);
  assert.deepEqual(planStep(c), ['push', 'subagent']);
  assert.equal(c.next.agent, CAP);
  assert.deepEqual(c.next.command, ['git', 'push', 'origin', 'b']);
  assert.doesNotMatch(JSON.stringify(c.next), /--force/);
});

test('release-merge-conflict 9: a merge already pushed while GitHub still reports the conflict keeps update-branch in merge mode', () => {
  const { t, b } = mergedChange({ config: MERGE_CONFIG });
  presetMerge(t.ghAt(b));
  reviewedAt(b);
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  const c = byId(t.state(), 'b');
  assert.deepEqual([c.next.step, c.next.actor], ['update-branch', 'main']);
});

test('release-merge-conflict 10: a local commit ahead of the PR head without origin/<base> is not pushed by the override', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const b = t.addWt('b');
  readyChange(b, 'b');
  const oldHead = headOf(b);
  t.commitOrigin({ 'other.txt': 'o\n' }, 'origin moves');
  put(b, { 'openspec/changes/b/notes.md': 'n\n' });
  commitAll(b, 'notes');
  openPr(t, b, 'b', { headRefOid: oldHead, mergeable: 'CONFLICTING' });
  const c = byId(t.state(), 'b');
  assert.equal(c.next.step, 'blocked');
  assert.match(c.state, /merge conflicts/);
});

test('release-merge-conflict 11: a PR head that is not in the local history is stopped, neither pushed nor updated, in pr and in merge mode', () => {
  for (const config of [CONFIG, MERGE_CONFIG]) {
    const { t, b } = mergedChange({ config });
    if (config !== CONFIG) presetMerge(t.ghAt(b));
    reviewedAt(b);
    openPr(t, b, 'b', { headRefOid: 'f'.repeat(40), mergeable: 'CONFLICTING' });
    const c = byId(t.state(), 'b');
    assert.equal(c.next.step, 'blocked', config);
    assert.equal(c.next.actor, 'stop', config);
    assert.match(c.state, /not in local history/, config);
  }
});

function mergedArchive({ config = CONFIG } = {}) {
  const r = archiveRepo({ config, archiveFiles: { 'CHANGELOG.md': '# c\narchive edit\n' } });
  const oldHead = headOf(r.wt);
  r.t.commitOrigin({ 'CHANGELOG.md': '# c\norigin edit\n' }, 'origin edits the changelog');
  try { git(r.wt, 'merge', '-q', '--no-ff', '--no-commit', 'origin/main'); } catch { /* the conflict is the point */ }
  put(r.wt, { 'CHANGELOG.md': '# c\narchive edit\norigin edit\n' });
  git(r.wt, 'add', '--', 'CHANGELOG.md');
  git(r.wt, 'commit', '-q', '--no-edit');
  archiveGh(r.t, r.wt, 'b', [ARCHIVE_PR({ headRefOid: oldHead, mergeable: 'CONFLICTING' })]);
  return { ...r, oldHead };
}

test('release-merge-conflict 12: an archive PR after its release merge hands open-archive-pr with a plain push; a foreign head stays stopped', () => {
  const r = mergedArchive();
  let c = byId(r.t.state(), 'b');
  assert.deepEqual(planStep(c), ['open-archive-pr', 'subagent']);
  assert.deepEqual(c.next.command, ['git', 'push', 'origin', 'chore/archive-b']);
  assert.doesNotMatch(JSON.stringify(c.next), /--force/);

  archiveGh(r.t, r.wt, 'b', [ARCHIVE_PR({ headRefOid: 'f'.repeat(40), mergeable: 'CONFLICTING' })]);
  c = byId(r.t.state(), 'b');
  assert.deepEqual([c.next.step, c.next.actor], ['blocked', 'stop']);
  assert.match(c.state, /^blocked: archive \(archive-pr\): .*not in local history/);
});

test('release-merge-conflict 13: auto-merge still on is switched off before the push, on a change PR and on an archive PR', () => {
  const { t, b } = mergedChange({ config: MERGE_CONFIG });
  presetMerge(t.ghAt(b));
  openPr(t, b, 'b', { mergeable: 'CONFLICTING', autoMergeRequest: { enabledAt: 'x' } });
  assert.equal(byId(t.state(), 'b').next.step, 'disable-auto-merge');

  const r = mergedArchive({ config: MERGE_CONFIG });
  archiveGh(r.t, r.wt, 'b', [ARCHIVE_PR({ headRefOid: r.oldHead, mergeable: 'CONFLICTING', autoMergeRequest: { enabledAt: 'x' } })]);
  assert.equal(byId(r.t.state(), 'b').next.step, 'disable-auto-merge');
});

// ---------------------------------------------------------------- the host (the delivery mapping)

test('conduct: implement is the subagent tdd-implementer, whatever the host', () => {
  assert.deepEqual(actorOf('implement', 'cli'), { actor: 'subagent', agent: TDD });
  assert.deepEqual(actorOf('implement'), { actor: 'subagent', agent: TDD });
  assert.equal(actorOf('commit', 'app').actor, 'subagent', 'only implement becomes a session');
  const cliRow = deliveryStep({ id: 'x' }, REPORT({ step: 'implement' }, { host: 'cli' }));
  assert.equal(cliRow.next.actor, 'subagent');
  assert.equal(deliveryStep({ id: 'x' }, REPORT({ step: 'implement' })).next.actor, 'subagent', 'no host means cli');
});

// ---------------------------------------------------------------- the CI pin (release-rebase-pin)

const PIN_DOC = 'docs/openspec-flow.md';

// A round whose change and origin both edit CHANGELOG.md and docs/openspec-flow.md.
function pinConflictRepo({ change, origin }) {
  const t = roundRepo({
    roadmap: roadmapOf(['Round 1: x', '- [ ] b']),
    files: { 'CHANGELOG.md': '# c\n', [PIN_DOC]: pinDoc('0.10.0') },
  });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: { 'CHANGELOG.md': '# c\nchange edit\n', [PIN_DOC]: change } });
  t.commitOrigin({ 'CHANGELOG.md': '# c\norigin edit\n', [PIN_DOC]: origin }, 'origin edits');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  return { t, b };
}

test('conduct pin: a change PR whose only conflicts are release files and the CI pin is resolve-release-conflict, and nothing is touched (AC-1)', () => {
  const { t, b } = pinConflictRepo({ change: pinDoc('0.10.1', { bottom: 'BOTTOM B' }), origin: pinDoc('0.11.0', { top: 'TOP A' }) });
  const head = headOf(b);
  const status = git(b, 'status', '--porcelain');
  const { value: c, left } = underOwnTmp(() => byId(t.state(), 'b'));
  assert.deepEqual(planStep(c), ['resolve-release-conflict', 'subagent']);
  assert.deepEqual(c.next.paths, ['CHANGELOG.md', PIN_DOC]);
  assert.match(c.next.reason, /and the CI pin/);
  assert.equal(headOf(b), head);
  assert.equal(git(b, 'status', '--porcelain'), status);
  // The state read also makes the folder of its fake gh (devkit-gh-*, the harness's own); the invariant is the pin folder.
  assert.deepEqual(left.filter((f) => f.startsWith('devkit-pin-')), [], 'the state read leaves no devkit-pin-* folder');
});

test('conduct pin: both sides editing one paragraph of docs/openspec-flow.md is resolve-base-conflict (AC-2)', () => {
  const { t } = pinConflictRepo({ change: pinDoc('0.10.1', { top: 'TOP B' }), origin: pinDoc('0.11.0', { top: 'TOP A' }) });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['resolve-base-conflict', 'subagent']);
  assert.deepEqual([c.next.paths, c.next.others], [['CHANGELOG.md', PIN_DOC], [PIN_DOC]]);
});

test('conduct pin: an archive PR conflicting in the CI pin only is resolve-release-conflict, beyond the pin it is resolve-base-conflict (AC-3)', () => {
  const retro = `# Retro: b\n\n## Proposed updates\n\n### \`${PIN_DOC}\` (process-friction)\nSummary of ${PIN_DOC}.\n- before: old\n+ after: new\n- Answer: approved\n- Applied: yes\n`;
  const retroPath = 'openspec/changes/archive/2026-11-09-b/retro.md';
  const conflict = (mine, theirs) => {
    const { t, wt } = archiveRepo({ files: { [PIN_DOC]: pinDoc('0.10.0') }, archiveFiles: { 'CHANGELOG.md': '# c\narchive edit\n', [PIN_DOC]: mine, [retroPath]: retro } });
    t.commitOrigin({ 'CHANGELOG.md': '# c\norigin edit\n', [PIN_DOC]: theirs }, 'origin edits both');
    archiveGh(t, wt, 'b', [ARCHIVE_PR({ headRefOid: headOf(wt), mergeable: 'CONFLICTING' })]);
    return byId(t.state(), 'b');
  };
  const pinOnly = conflict(pinDoc('0.10.1', { bottom: 'BOTTOM B' }), pinDoc('0.11.0', { top: 'TOP A' }));
  assert.deepEqual(planStep(pinOnly), ['resolve-release-conflict', 'subagent']);
  assert.ok(pinOnly.next.paths.includes(PIN_DOC));
  const beyond = conflict(pinDoc('0.10.1', { top: 'TOP B' }), pinDoc('0.11.0', { top: 'TOP A' }));
  assert.deepEqual(planStep(beyond), ['resolve-base-conflict', 'subagent']);
  assert.deepEqual([beyond.next.others, beyond.next.archive], [[PIN_DOC], true]);
});

// ---------------------------------------------------------------- ADR numbers the base took (roadmap-sessions-upfront D-10, AC-11)

// A round whose change `b` adds `branch` files (path -> text) after it forked, while origin/main gains `origin`.
function adrRepo({ branch, origin = {} }) {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']), files: { 'docs/adr/0001-first.md': ADR_BODY('1', 'first') } });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: branch });
  if (Object.keys(origin).length) t.commitOrigin(origin, 'origin adds records');
  openPr(t, b, 'b');
  return { t, b };
}

// Invariant (AC-11, delivery-row.mjs): an ADR number the default branch gave another file is renumbered by the implementer, never asked of the owner.
test('upfront AC-11 adr: a number the base gave another file is renumbered to the next free one', () => {
  const { t } = adrRepo({
    branch: { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') },
    origin: { 'docs/adr/0016-b.md': ADR_BODY('16', 'b'), 'docs/adr/0017-c.md': ADR_BODY('17', 'c') },
  });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['renumber-adr', 'subagent']);
  assert.equal(c.next.agent, TDD);
  assert.deepEqual(c.next.files, [{ from: 'docs/adr/0016-a.md', to: 'docs/adr/0018-a.md', number: '0018' }]);
  assert.match(c.next.reason, /an ADR number the base took: renumber docs\/adr\/0016-a\.md to docs\/adr\/0018-a\.md and every reference/);
});

test('upfront AC-11 adr: the folder docs/decisions is read like docs/adr', () => {
  const { t } = adrRepo({
    branch: { 'docs/decisions/0005-a.md': ADR_BODY('5', 'a') },
    origin: { 'docs/decisions/0005-b.md': ADR_BODY('5', 'b') },
  });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['renumber-adr', 'subagent']);
  assert.deepEqual(c.next.files, [{ from: 'docs/decisions/0005-a.md', to: 'docs/decisions/0006-a.md', number: '0006' }]);
});

test('upfront AC-11 adr: no clash gives no step', () => {
  const { t } = adrRepo({
    branch: { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') },
    origin: { 'docs/adr/0015-b.md': ADR_BODY('15', 'b'), 'docs/decisions/0016-c.md': ADR_BODY('16', 'c') },
  });
  const c = byId(t.state(), 'b');
  assert.notEqual(c.next.step, 'renumber-adr', 'a number in another folder is no clash');
  assert.equal(c.next.files, undefined);
});

test('upfront AC-11 adr: the same file on both gives no step', () => {
  const same = { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') };
  const { t } = adrRepo({ branch: same, origin: same });
  assert.notEqual(byId(t.state(), 'b').next.step, 'renumber-adr');
});

test('upfront AC-11 adr: two clashes take the next two numbers in order', () => {
  const { t } = adrRepo({
    branch: { 'docs/adr/0017-b.md': ADR_BODY('17', 'b'), 'docs/adr/0016-a.md': ADR_BODY('16', 'a') },
    origin: { 'docs/adr/0016-x.md': ADR_BODY('16', 'x'), 'docs/adr/0017-y.md': ADR_BODY('17', 'y') },
  });
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['renumber-adr', 'subagent']);
  assert.deepEqual(c.next.files, [
    { from: 'docs/adr/0016-a.md', to: 'docs/adr/0018-a.md', number: '0018' },
    { from: 'docs/adr/0017-b.md', to: 'docs/adr/0019-b.md', number: '0019' },
  ]);
});

test('upfront AC-11 adr: an unresolvable base gives no step', () => {
  const { t } = adrRepo({
    branch: { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') },
    origin: { 'docs/adr/0016-b.md': ADR_BODY('16', 'b') },
  });
  const wt = t.wtPath('b');
  const ctx = { root: t.main, ref: 'origin/no-such-branch', base: 'no-such-branch' };
  const row = { id: 'b', worktree: wt };
  const report = { summary: 's', met: [], next: { step: 'wait-checks', reason: 'r' } };
  const out = deliveryRow(ctx, row, { state: {}, report });
  assert.notEqual(out.next.step, 'renumber-adr');
});

// Invariant (coordination-cleanup D-13 G-1): auto-merge is switched off before any override, the ADR renumbering included, so
// that GitHub merges nothing while the branch is rewritten. Layer: the early return of delivery-row.mjs's deliveryRow.
test('delivery-row: auto-merge still on is switched off before an ADR number the base took is renumbered', () => {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']), config: MERGE_CONFIG, files: { ...MERGE_FILES, 'docs/adr/0001-first.md': ADR_BODY('1', 'first') } });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: { 'docs/adr/0016-a.md': ADR_BODY('16', 'a') } });
  t.commitOrigin({ 'docs/adr/0016-b.md': ADR_BODY('16', 'b') }, 'origin takes the number');
  presetMerge(t.ghAt(b));
  // The pull request reads CONFLICTING, where auto-merge must not stay on.
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  assert.equal(byId(t.state(), 'b').next.step, 'renumber-adr', 'with auto-merge off the clash is renumbered');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING', autoMergeRequest: { enabledAt: 'x' } });
  const c = byId(t.state(), 'b');
  assert.equal(c.deliver.next.step, 'disable-auto-merge');
  assert.deepEqual(planStep(c), ['disable-auto-merge', 'main']);
});

// ---------------------------------------------------------------- release-at-merge: the delivery row and the release note (D-10, AC-4, AC-10)

test('release-note AC-4 conduct: actorOf gives assign-release to the main session', () => {
  assert.deepEqual(actorOf('assign-release'), { actor: 'main' });
});

test('release-note AC-4 conduct: a noted change in a release-only conflict gets assign-release for the main session, never resolve-release-conflict', () => {
  const { t, b } = notedConflict();
  const head0 = headOf(b);
  const c = byId(t.state(), 'b');
  assert.deepEqual(planStep(c), ['assign-release', 'main']);
  assert.deepEqual(c.next.command.slice(2), ['--assign', '--base', 'main', '--json']);
  assert.equal(headOf(b), head0, 'the conductor wrote nothing');
  // The same conflict reported as the conflict stop of item 5: the override leaves a noted change's conflict to the release step.
  const ctx = { root: t.main, ref: 'origin/main', base: 'main' };
  const state = { release: { applies: true, noted: true, base: 'main' }, ship: 'pr', branch: 'b', pr: { number: 12, state: 'OPEN', headRefOid: head0 } };
  const report = { summary: 'S', met: [], next: { step: 'blocked', reason: 'item 5 (PR #12 conflicts with main)', item: 5, conflict: true } };
  const out = deliveryRow(ctx, { id: 'b', worktree: b }, { state, report });
  assert.notEqual(out.next.step, 'resolve-release-conflict');
  assert.equal(out.next.step, 'blocked');
});

// ---------------------------------------------------------------- every name the module calls (coordination-cleanup D-13 G-19)

// The built-ins the module calls; every other called name is declared in it or imported.
const GLOBALS = ['Boolean', 'Number', 'Set', 'String'];
const KEYWORDS = ['if', 'for', 'while', 'switch', 'catch', 'return', 'typeof', 'function'];
// The source without comments, quoted strings and the static text of template literals (their `${...}` parts stay). A regular
// expression literal is skipped whole, so that a quote inside one opens no string.
function codeOnly(src) {
  let out = '';
  let i = 0;
  let depth = 0;
  const open = []; // the brace depth at each `${` still open
  const template = () => {
    while (i < src.length) {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === '`') { i += 1; return; }
      if (src.startsWith('${', i)) { i += 2; open.push(depth); return; }
      i += 1;
    }
  };
  while (i < src.length) {
    const c = src[i];
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i += 1; continue; }
    if (src.startsWith('/*', i)) { i = src.indexOf('*/', i + 2) + 2; continue; }
    if (c === "'" || c === '"') {
      i += 1;
      while (i < src.length && src[i] !== c) i += src[i] === '\\' ? 2 : 1;
      i += 1;
      out += "''";
      continue;
    }
    if (c === '`') { i += 1; out += ' '; template(); out += ' '; continue; }
    if (c === '/' && /(^|[(,=:[!&|?{};>]|\breturn)\s*$/.test(out)) {
      const literal = /^\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//.exec(src.slice(i));
      if (literal) { i += literal[0].length; out += ' 0 '; continue; }
    }
    if (c === '{') depth += 1;
    if (c === '}') {
      if (open.length && open.at(-1) === depth) { open.pop(); i += 1; out += ' '; template(); out += ' '; continue; }
      depth -= 1;
    }
    out += c;
    i += 1;
  }
  return out;
}
function unresolvedNames(src) {
  const code = codeOnly(src);
  const found = (text, re) => [...text.matchAll(re)].map((m) => m[1]);
  const called = [...found(code, /(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(/g), ...found(code, /\bnew\s+([A-Za-z_$][\w$]*)/g)];
  const known = new Set([
    ...found(code, /\b(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g),
    ...found(src, /^import\s*\{([^}]*)\}\s*from/gm).flatMap((names) => names.split(',').map((n) => n.trim().split(/\s+as\s+/).pop())),
    ...KEYWORDS, ...GLOBALS,
  ]);
  return [...new Set(called.filter((name) => !known.has(name)))].sort();
}

// Invariant: a helper missing from delivery-row.mjs is a ReferenceError that adrClash's catch turns into "no step", so the
// override would vanish in silence. Layer: the names of delivery-row.mjs.
test('delivery-row: every function the module calls is declared in it or imported', () => {
  const src = readFileSync(fileURLToPath(new URL('./delivery-row.mjs', import.meta.url)), 'utf8');
  assert.deepEqual(unresolvedNames(src), []);
  const noStep = src.replace(/^const step = .*\n/m, '');
  assert.notEqual(noStep, src, 'the module declares step on its own line');
  assert.deepEqual(unresolvedNames(noStep), ['step']);
  const noImport = src.replace(/^(import \{[^}\n]*?), changeAdrs\b/m, '$1');
  assert.notEqual(noImport, src, 'the module imports changeAdrs');
  assert.deepEqual(unresolvedNames(noImport), ['changeAdrs']);
});
