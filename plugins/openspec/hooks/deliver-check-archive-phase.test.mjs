// node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-phase.test.mjs
// deliver-check-archive.test.mjs, part 1 of 3 (fast-suite D-6): its sections "findChangePr (2.3, design D4)" to "the P13 file check (2.7, design D6, D8)", lines 1 to 752 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in deliver-check-archive-fixtures.mjs.
// The header of the file before the split: Tests for deliver-check.mjs, part 3 of 3 (suite-speed D-11; the others are deliver-check.test.mjs and deliver-check-cli.test.mjs): the archive steps after the merge (the archive PR, the phase and its rows, the file check, the wait), the skills, agents and docs of those steps, the later field fixes, the verdict files and the commit attribution. What the three parts share is in deliver-check-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, rmSync as fsRm } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder, tmpRoot } from './test-tmp.mjs';
import { ghError } from './merge-setup.mjs';
import { makeGh, nextStep, collectState, readRetro, unnamedFiles } from './deliver-check.mjs';
import {
  git, put, commitAll, PR_FILES_KEY, check, presetSetup, runCli, mergedPr, archivePrJson, ARCHIVE_LISTING, ACTIVE_ON_MAIN, ARCHIVE_PRS, ARCHIVED_DIR,
  NOT_FOUND, retroMd, retroPath, writeRetro, pm, proposal,
} from './test-fixtures.mjs';
import { head, OLD_FLAG, versionsOf, runCi, archivePrRepo } from './deliver-check-fixtures.mjs';
import { archiveFolder, ticked, onArchiveBranch, merges, AUTO, AUTO_ARCHIVE, AUTO_DOCS, findRepo } from './deliver-check-archive-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ================================================================ after the merge: the archive steps (archive-after-merge phase 2)

// ---- findChangePr (2.3, design D4)

test('findChangePr: this repository\'s history — id auto-merge is PR #5, never the archive PR #6 nor feat/auto-merge-docs, from main and from chore/archive-auto-merge (D4)', () => {
  for (const branch of ['main', 'chore/archive-auto-merge', 'archive-auto-merge']) {
    const t = findRepo([AUTO_DOCS, AUTO_ARCHIVE, AUTO]);
    const found = t.find(branch);
    assert.equal(found.pr?.number, 5, `${branch}: ${JSON.stringify(found)}`);
    assert.ok(t.gh.calls().some((c) => c.slice(0, 5).join(' ') === 'pr list --state merged --limit'), 'one merged list call');
    assert.ok(!t.gh.calls().some((c) => c[1] === 'view' && !/^\d+$/.test(c[2])), `${branch}: the archive branch is never read as the change branch (only bodies, by number)`);
  }
});

test('findChangePr: a head name is never proof of ownership; the files are (D4, field-fixes D-4)', () => {
  const noLink = { ...AUTO, body: 'nothing\n' };
  const t = findRepo([AUTO_DOCS, AUTO_ARCHIVE, noLink]);
  assert.equal(t.find('main').pr.number, 5, 'PR #5 changed a file of the change');
  const other = findRepo([AUTO_DOCS, AUTO_ARCHIVE]);
  assert.deepEqual(other.find('main'), { none: true });
  const slash = findRepo([{ ...AUTO, number: 8, headRefName: 'ship/auto-merge', body: '' }, AUTO_DOCS]);
  assert.deepEqual(slash.find('main'), { none: true }, 'the last segment of ship/auto-merge names the change but its files do not');
});

test('findChangePr: among several own PRs the newest mergedAt wins; a body link is not proof (D4, field-fixes D-4)', () => {
  const older = { ...AUTO, number: 3, mergedAt: '2026-11-01T00:00:00Z' };
  const own = (n) => ['openspec/changes/auto-merge/tasks.md', `src/${n}.ts`];
  const both = (prs) => { const t = findRepo(prs); t.gh.prFiles(3, own(3)); t.gh.prFiles(5, own(5)); return t; };
  assert.equal(both([older, AUTO]).find('main').pr.number, 5);
  assert.equal(both([AUTO, older]).find('main').pr.number, 5);
  const linkOnly = { ...AUTO, number: 8, mergedAt: '2026-12-01T00:00:00Z' };
  assert.equal(findRepo([linkOnly, AUTO]).find('main').pr.number, 5, 'the newer PR links the evidence but changes no file of the change');
});

test('findChangePr: on the change branch a MERGED PR is found by pr view, and by pr list --head --state all once the branch is deleted, in pr mode too (D4)', () => {
  for (const ship of ['pr', 'merge']) {
    const view = findRepo([AUTO], { ship });
    view.gh.set('pr-view', { stdout: { ...AUTO, mergeable: 'UNKNOWN', baseRefName: 'main' } });
    assert.equal(view.find('ship/auto-merge').pr.number, 5, ship);
    assert.ok(!view.gh.calls().some((c) => c[1] === 'list'), `${ship}: pr view answered`);
    const gone = findRepo([AUTO], { ship });
    gone.gh.set('pr-list-head-ship_auto-merge', { stdout: [AUTO] });
    assert.equal(gone.find('ship/auto-merge').pr.number, 5, ship);
    const call = gone.gh.calls().find((c) => c[1] === 'list');
    assert.deepEqual(call.slice(2, 6), ['--head', 'ship/auto-merge', '--state', 'all'], ship);
  }
});

test('findChangePr: plan mode makes no list call, and a number reads the PR by number (D4)', () => {
  const plan = findRepo([], { ship: 'plan' });
  plan.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "main"\n' });
  assert.deepEqual(plan.find('main'), { none: true });
  assert.ok(!plan.gh.calls().some((c) => c[1] === 'list'));
  const byNumber = findRepo([AUTO]);
  byNumber.gh.set('pr-view', { stdout: AUTO });
  assert.equal(byNumber.find('main', { number: 5 }).pr.number, 5);
  assert.deepEqual(byNumber.gh.calls()[0].slice(0, 3), ['pr', 'view', '5']);
});

test('findChangePr: a failing list is an error, never a silent none (D4)', () => {
  const t = findRepo([]);
  t.gh.set('pr-list-state-merged', { exit: 1, stderr: 'gh: boom\n' });
  assert.deepEqual(t.find('main'), { error: 'gh: boom' });
});

test('findChangePr: lists light fields only and reads the files of one candidate at a time, newest first, so 100 long bodies never overflow the buffer (review finding 4, field-fixes D-4)', () => {
  const filler = 'x'.repeat(12000);
  const mk = (n, over = {}) => ({ ...AUTO, number: n, headRefName: `feat/other-${n}`, headRefOid: String(n).padStart(40, '0'), mergedAt: `2026-11-01T00:${String(n % 60).padStart(2, '0')}:00Z`, body: `${filler}\nnothing\n`, ...over });
  const prs = Array.from({ length: 99 }, (_, i) => mk(i + 100));
  const target = mk(1, { headRefName: 'ship/auto-merge', mergedAt: '2026-10-01T00:00:00Z', body: `${filler}\nopenspec/changes/auto-merge/evidence.md\n` });
  const t = findRepo([...prs, target]);
  t.gh.prFiles(1, ['openspec/changes/auto-merge/tasks.md']);
  assert.ok(JSON.stringify([...prs, target]).length > 1024 * 1024, 'the full list is past 1 MiB');
  const found = t.find('main');
  assert.equal(found.pr?.number, 1, JSON.stringify(found).slice(0, 200));
  const list = t.gh.calls().find((c) => c[1] === 'list');
  assert.doesNotMatch(list[list.indexOf('--json') + 1], /\bbody\b/, 'the list asks for no body');
  assert.ok(!t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'view'), 'no body is read');
  const reads = t.gh.calls().filter((c) => c[0] === 'api');
  assert.equal(reads.length, 100, 'the files of one candidate per call');
  assert.ok(reads.every((c) => /^repos\/\{owner\}\/\{repo\}\/pulls\/\d+\/files$/.test(c[1])), 'by number');
  assert.equal(reads.at(-1)[1], 'repos/{owner}/{repo}/pulls/1/files', 'newest first: the oldest is read last');
});

test('findChangePr: a files read that cannot be read is an error, never a silent miss (review finding 4, field-fixes D-4)', () => {
  const t = findRepo([AUTO]);
  t.gh.set(PR_FILES_KEY(5), { exit: 1, stderr: 'gh: boom\n' });
  assert.deepEqual(t.find('main'), { error: 'gh: boom' });
});

test('findChangePr: on a branch that names neither the change nor an archive head the merged PR is still found by its files, never reported as none (compozy-loop-v2 retro, field-fixes D-4)', () => {
  const t = findRepo([AUTO_DOCS, AUTO_ARCHIVE, AUTO]);
  const found = t.find('calm-badger');
  assert.equal(found.pr?.number, 5, JSON.stringify(found));
  assert.equal(found.via, 'list');
});

test('makeGh/ghError: output past maxBuffer is named, not a bare exit code (review finding 4)', () => {
  const t = findRepo([AUTO]);
  const r = t.run(['pr', 'list', '--state', 'merged', '--json', 'number'], { maxBuffer: 4 });
  assert.equal(r.overflowed, true);
  assert.match(ghError(r), /output too large/);
});

// ---- readRetro (2.5, design D6)

const readRetroText = (text) => {
  const dir = tmpFolder('devkit-retro-');
  writeFileSync(join(dir, 'retro.md'), text);
  return readRetro(join(dir, 'retro.md'));
};

test('readRetro: proposals are the ### headings under ## Proposed updates, with targets, kind, answer and applied (D6)', () => {
  const r = readRetroText(retroMd(
    proposal(['CONTRIBUTING.md'], { answer: 'approved', applied: true }),
    proposal(['plugins/core/agents/adr-reviewer.md', 'plugins/core/agents/code-quality-reviewer.md'], { answer: 'rejected: too broad', kind: 'bug-class' }),
    proposal(['user memory'], { kind: 'memory-only' }),
  ));
  assert.deepEqual([r.exists, r.readable], [true, true]);
  assert.deepEqual(r.proposals, [
    { n: 1, targets: ['CONTRIBUTING.md'], kind: 'process-friction', answer: 'approved', applied: true },
    { n: 2, targets: ['plugins/core/agents/adr-reviewer.md', 'plugins/core/agents/code-quality-reviewer.md'], kind: 'bug-class', answer: 'rejected', applied: false },
    { n: 3, targets: ['user memory'], kind: 'memory-only', answer: null, applied: false },
  ]);
});

test('readRetro: the last Answer: and the last Applied: line of a block count; unknown answers are unanswered (D6)', () => {
  const r = readRetroText(`## Proposed updates\n\n### \`a.md\` (x)\n- Answer: rejected\n- Answer: approved\n- Applied: yes\n- Applied: no\n\n### \`b.md\` (x)\n- Answer: rejected\n- Answer: maybe\n\n### \`c.md\` (x)\n- Answer: approved\n- Answer: rejected: no thanks\n- Applied: no\n- Applied: yes\n`);
  assert.deepEqual(r.proposals.map((p) => [p.answer, p.applied]), [['approved', false], [null, false], ['rejected', true]]);
});

test('readRetro: None. is zero proposals; no ## Proposed updates is unreadable; a missing file does not exist (D6)', () => {
  assert.deepEqual(readRetroText(retroMd()), { exists: true, readable: true, proposals: [] });
  assert.deepEqual(readRetroText('# Retro\n\n## Learnings\n\n### `a.md` (x)\n- Answer: approved\n'), { exists: true, readable: false, proposals: [] });
  assert.deepEqual(readRetro(join(tmpRoot(), 'devkit-no-such-retro.md')), { exists: false, readable: false, proposals: [] });
});

test('readRetro: diff lines are never read as answers, and headings outside the section are not proposals (D6, AC-2)', () => {
  const r = readRetroText(`### \`early.md\` (x)\n\n## Proposed updates\n\n### \`a.md\` (x)\n- before: - Answer: approved\n+ after: - Applied: yes\n- before: Answer: approved\n\n## Notes\n\n### \`late.md\` (x)\n- Answer: approved\n`);
  assert.deepEqual(r.proposals, [{ n: 1, targets: ['a.md'], kind: 'x', answer: null, applied: false }]);
});

// ---- the default branch and the archive PR, read from GitHub (2.4, design D4)

test('post-merge: the default branch name comes from repos/{owner}/{repo}, read once in merge mode (D4)', () => {
  const t = pm();
  t.state();
  assert.equal(t.gh.calls().filter((c) => c.join(' ') === 'api repos/{owner}/{repo}').length, 1);
  const p = pm({ ship: 'pr' });
  p.state();
  assert.equal(p.gh.calls().filter((c) => c.join(' ') === 'api repos/{owner}/{repo}').length, 1, 'pr mode reads it once, after the PR is known merged');
});

test('post-merge: the archive listing on the default branch makes the change archived; else the folder is active (200) or absent (HTTP 404) (D4)', () => {
  const a = pm({ onDefault: 'archived' }).state();
  assert.deepEqual([a.archive.onDefault, a.archive.folder], ['archived', '2026-11-09-feat']);
  assert.equal(pm().state().archive.onDefault, 'active');
  assert.equal(pm({ onDefault: 'absent' }).state().archive.onDefault, 'absent');
  const empty = pm();
  empty.gh.set(ARCHIVE_LISTING, NOT_FOUND);
  assert.equal(empty.state().archive.onDefault, 'active', 'no archive directory on the default branch yet');
});

test('post-merge: any other read error, or a stalled gh, is stop-archive read-default-branch naming the first stderr line or "gh timed out" (D4, AC-7)', () => {
  const t = pm();
  t.gh.set(ARCHIVE_LISTING, { exit: 1, stderr: 'gh: connection reset\nmore\n' });
  let n = t.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'read-default-branch']);
  assert.equal(n.reason, 'cannot read main on GitHub: gh: connection reset');
  const u = pm();
  u.gh.set(ACTIVE_ON_MAIN, { exit: 1, stderr: 'gh: Server Error (HTTP 500)\n' });
  assert.match(u.next().reason, /cannot read main on GitHub: gh: Server Error \(HTTP 500\)/);
  const s = pm();
  s.gh.set(ARCHIVE_LISTING, { stdout: [], sleep: 8000 });
  const started = Date.now();
  n = nextStep(collectState(s.root, 'feat', { env: s.env, gh: makeGh(s.root, s.env, 1500) }));
  assert.ok(Date.now() - started < 7000, 'cut at the timeout');
  assert.equal(n.step, 'stop-archive');
  assert.match(n.reason, /cannot read main on GitHub: gh timed out/);
});

test('post-merge: the archive PR is the OPEN one, else the newest MERGED, else the newest CLOSED; an OPEN one carries its checks (D4)', () => {
  const open = archivePrJson({ number: 21 });
  const merged = archivePrJson({ number: 22, state: 'MERGED' });
  const closed = archivePrJson({ number: 23, state: 'CLOSED' });
  assert.equal(pm({ archivePrs: [closed, merged, open] }).state().archive.pr.number, 21);
  assert.equal(pm({ archivePrs: [closed, merged] }).state().archive.pr.number, 22);
  assert.equal(pm({ archivePrs: [closed] }).state().archive.pr.number, 23);
  assert.equal(pm({ archivePrs: [] }).state().archive.pr, null);
  const t = pm({ archivePrs: [open] });
  t.gh.set('pr-checks', { exit: 1, stdout: [check('check', 'fail', 'https://ci/9')] });
  const s = t.state();
  assert.deepEqual(s.archive.pr.checks.failing, [{ name: 'check', link: 'https://ci/9' }]);
  assert.deepEqual(t.gh.calls().find((c) => c[0] === 'pr' && c[1] === 'list' && c.includes('--head')).slice(2, 8), ['--head', 'chore/archive-feat', '--state', 'all', '--limit', '10']);
});

test('gh-version 20: an old gh on the open archive PR is named in the collected checks error, not reported as an unreadable GitHub (AC-1)', () => {
  const t = pm({ archivePrs: [archivePrJson({ number: 21 })] });
  t.gh.set('pr-checks', { exit: 1, stderr: OLD_FLAG('json') });
  t.gh.set('version', { stdout: 'gh version 2.46.0 (2024-03-18)\n' });
  const { error } = t.state().archive.pr.checks;
  for (const part of ['2.46.0', '2.50.0', 'update gh']) assert.ok(error?.includes(part), String(error));
  assert.equal(versionsOf(t).length, 1);
});

// ---- the phase and its rows P0-P14 (2.6, 2.8, design D7)

test('AC-1: a merged change PR with the folder still on the default branch is "retro", in pr and merge mode, with all eight items met and nothing read from tasks or reviews', () => {
  for (const ship of ['pr', 'merge']) {
    const t = pm({ ship });
    const s = t.state();
    assert.deepEqual(s.items.map((i) => i.status), Array(8).fill('met'), ship);
    assert.match(s.items[4].reason, /PR #12 merged/, ship);
    for (const i of [0, 1, 2, 3, 5, 6, 7]) assert.match(s.items[i].reason, /checked before PR #12 merged/, `${ship} item ${i + 1}`);
    const n = nextStep(s);
    assert.deepEqual([n.step, n.number, n.base], ['retro', 12, 'main'], ship);
    const r = runCli(t, ['feat', '--json']);
    assert.equal(r.code, 0, ship);
    const j = JSON.parse(r.out);
    assert.deepEqual([j.version, j.met, j.summary, j.next.step], [1, 8, 'merged: archive step retro', 'retro'], ship);
    assert.ok(!t.gh.calls().some((c) => c[1] === 'checks' || c[1] === 'graphql' || c[0] === 'api' && c[1] === 'graphql'), `${ship}: no checks or conversation read`);
    assert.deepEqual(merges(t), [], ship);
  }
});

test('P0: archived on the default branch is "archived" from main, from the change branch and from chore/archive-<id>, exit 0 (AC-6)', () => {
  for (const [branch, local] of [['main', 'active'], ['ship/feat', 'active'], ['chore/archive-feat', 'archived']]) {
    for (const ship of ['pr', 'merge']) {
      const t = pm({ ship, branch, onDefault: 'archived' });
      if (branch === 'ship/feat') t.gh.set('pr-view', { stdout: mergedPr({ headRefOid: head(t.root) }) });
      if (local === 'archived') archiveFolder(t);
      const r = runCli(t, ['feat', '--json']);
      assert.equal(r.code, 0, `${branch} ${ship}: ${r.out}${r.err}`);
      const j = JSON.parse(r.out);
      assert.deepEqual([j.summary, j.next.step, j.archive.onDefault, j.archive.local], ['archived', 'archived', 'archived', local], `${branch} ${ship}`);
      assert.equal(j.next.folder, '2026-11-09-feat');
      assert.match(runCli(t, ['feat']).out, /^8\/8 met: archived$/m);
      assert.deepEqual(merges(t), []);
    }
  }
});

test('P0: archived on the default branch needs no merged PR and no retro, and wins over everything below it', () => {
  const t = pm({ onDefault: 'archived', mergedPrs: [] });
  archiveFolder(t);
  assert.equal(t.next().step, 'archived');
  assert.equal(t.json().archive.changePr, null);
});

test('P1: an unreadable default branch is stop-archive, summary "blocked: archive (read-default-branch)", exit 2 (AC-7)', () => {
  const t = pm();
  t.gh.set(ARCHIVE_LISTING, { exit: 1, stderr: 'gh: connection reset\n' });
  const r = runCli(t, ['feat', '--json']);
  assert.equal(r.code, 2);
  const j = JSON.parse(r.out);
  assert.deepEqual([j.summary, j.next.step, j.next.archiveStep], ['blocked: archive (read-default-branch)', 'stop-archive', 'read-default-branch']);
  assert.match(runCli(t, ['feat']).out, /^next: stop-archive/m);
  assert.deepEqual(merges(t), []);
});

test('P1b: on the change branch, a PR merged at another head than the local head is blocked item 5 (design D4)', () => {
  for (const ship of ['pr', 'merge']) {
    const t = pm({ ship, branch: 'ship/feat' });
    t.gh.set('pr-view', { stdout: mergedPr({ headRefOid: '0123456789abcdef0123456789abcdef01234567' }) });
    const r = runCli(t, ['feat', '--json']);
    const j = JSON.parse(r.out);
    assert.equal(r.code, 2, ship);
    assert.deepEqual([j.summary, j.next.step, j.next.item], ['blocked: item 5', 'blocked', 5], ship);
    assert.match(j.items[4].reason, /merged at 0123456; local head/, ship);
  }
});

test('P2: merge mode with the repository not prepared stops at stop-merge-setup after the default branch is read (design D7)', () => {
  const t = pm();
  presetSetup(t.gh, { repo: { allow_auto_merge: false } });
  const j = t.json();
  assert.deepEqual([j.summary, j.next.step], ['blocked: merge setup', 'stop-merge-setup']);
  assert.equal(runCli(t, ['feat']).code, 2);
  const p = pm({ ship: 'pr' });
  presetSetup(p.gh, { repo: { allow_auto_merge: false } });
  assert.equal(p.next().step, 'retro', 'pr mode never reads the setup');
});

// ---- merge-setup-at-base: the archive PR of a branch that lacks the workflow the base holds
const WF_LINE = '.github/workflows/devkit-reviews.yml is not committed; run the GitHub step of /devkit setup to configure it';
const MUST_MERGE = 'the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml';
// The archive branch with the workflow dropped in its last commit (origin/main from `pm` holds it); returns the repository and the commit before the drop.
function archiveWithoutWorkflow() {
  const t = onArchiveBranch();
  const before = head(t.root);
  git(t.root, 'rm', '-q', '.github/workflows/devkit-reviews.yml');
  commitAll(t.root, 'drop the workflow');
  return { t, before };
}

// Invariant: row P2 gives update-branch for a workflow only the base holds, never a merge. Layer: the archive rows through the collector. Suite: deliver-check-archive-phase.
test('merge-setup-at-base T14 the archive phase gives update-branch for an open archive PR at the local head (AC-1, AC-6)', () => {
  const { t } = archiveWithoutWorkflow();
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root) })] });
  const n = t.next();
  assert.deepEqual([n.step, n.number], ['update-branch', 13]);
  assert.equal(t.json().summary, 'merged: archive step update-branch');
  assert.deepEqual(merges(t), []);
});

// Invariant: with no archive PR the stop stays and names the base merge. Layer: the archive rows. Suite: deliver-check-archive-phase.
test('merge-setup-at-base T15 no archive PR keeps stop-merge-setup with the base-merge reason, exit 2 (AC-4, AC-6)', () => {
  const { t } = archiveWithoutWorkflow();
  const n = t.next();
  assert.equal(n.step, 'stop-merge-setup');
  assert.deepEqual(n.missing, [WF_LINE]);
  assert.ok(n.reason.endsWith(`; ${MUST_MERGE}`), n.reason);
  assert.equal(t.json().summary, 'blocked: merge setup');
  assert.equal(runCli(t, ['feat']).code, 2);
});

// Invariant: update-branch only on an archive PR the local head holds, clean and without conflict (D-4). Layer: the archive rows. Suite: deliver-check-archive-phase.
test('merge-setup-at-base T16 a local head ahead of the PR, an uncommitted file or a conflict keeps the stop (AC-1, D-4)', () => {
  const cases = {
    'local ahead': ({ t, before }) => t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: before })] }),
    'uncommitted file': ({ t }) => { t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root) })] }); put(t.root, { 'CONTRIBUTING.md': 'dirty\n' }); },
    'conflict': ({ t }) => t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root), mergeable: 'CONFLICTING' })] }),
  };
  for (const [label, arrange] of Object.entries(cases)) {
    const r = archiveWithoutWorkflow();
    arrange(r);
    const n = r.t.next();
    assert.equal(n.step, 'stop-merge-setup', label);
    assert.ok(n.reason.endsWith(`; ${MUST_MERGE}`), `${label}: ${n.reason}`);
  }
});

test('P3a: an open archive PR with auto-merge on is disabled first when it conflicts, fails a check, is not at the local head or has uncommitted files (design D7)', () => {
  const cases = {
    'conflict': (t) => t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root), mergeable: 'CONFLICTING', autoMergeRequest: { enabledAt: 'x' } })] }),
    'failing check': (t) => t.gh.set('pr-checks', { exit: 1, stdout: [check('check', 'fail')] }),
    'local ahead of the PR head': (t) => { put(t.root, { 'CONTRIBUTING.md': 'newer\n' }); commitAll(t.root, 'more'); },
    'uncommitted file': (t) => put(t.root, { 'CONTRIBUTING.md': 'dirty\n' }),
    'head not in local history': (t) => t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: '0123456789abcdef0123456789abcdef01234567', autoMergeRequest: { enabledAt: 'x' } })] }),
  };
  for (const [label, arrange] of Object.entries(cases)) {
    const t = onArchiveBranch();
    t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root), autoMergeRequest: { enabledAt: 'x' } })] });
    arrange(t);
    const n = t.next();
    assert.deepEqual([n.step, n.number], ['disable-auto-merge', 13], label);
    assert.deepEqual(merges(t), [], label);
  }
});

test('P3b, P3c, P3e: an open archive PR that conflicts, is not in local history or fails a check is stop-archive archive-pr, exit 2 (AC-7)', () => {
  const cases = [
    ['conflict', (t) => archivePrJson({ headRefOid: head(t.root), mergeable: 'CONFLICTING' }), /PR #13 has merge conflicts with main/],
    ['not in local history', () => archivePrJson({ headRefOid: '0123456789abcdef0123456789abcdef01234567' }), /PR #13 head 0123456 is not in local history/],
  ];
  for (const [label, make, reason] of cases) {
    const t = onArchiveBranch();
    t.gh.set(ARCHIVE_PRS, { stdout: [make(t)] });
    const r = runCli(t, ['feat', '--json']);
    const j = JSON.parse(r.out);
    assert.equal(r.code, 2, label);
    assert.deepEqual([j.summary, j.next.step, j.next.archiveStep], ['blocked: archive (archive-pr)', 'stop-archive', 'archive-pr'], label);
    assert.match(j.next.reason, reason, label);
  }
  const f = onArchiveBranch();
  f.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(f.root) })] });
  f.gh.set('pr-checks', { exit: 1, stdout: [check('check', 'fail', 'https://ci/7')] });
  const n = f.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'archive-pr']);
  assert.match(n.reason, /failing check \(https:\/\/ci\/7\)/);
  assert.equal(runCli(f, ['feat']).code, 2);
});

test('P3d: an open archive PR with the local branch ahead of it, or uncommitted files, goes back to open-archive-pr (push) (design D7)', () => {
  for (const arrange of [(t) => { put(t.root, { 'CONTRIBUTING.md': 'newer\n' }); commitAll(t.root, 'more'); }, (t) => put(t.root, { 'CONTRIBUTING.md': 'dirty\n' })]) {
    const t = onArchiveBranch();
    t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root) })] });
    arrange(t);
    const n = t.next();
    assert.deepEqual([n.step, n.branch, n.number], ['open-archive-pr', 'chore/archive-feat', 13]);
  }
});

// ---- the file check and the answers hold while the archive PR is open (review round 1, blocker 1)

const UNNAMED = { 'CONTRIBUTING.md': 'new\n', 'src/other.ts': 'o\n' };

test('P3j: an open archive PR is held to the file check at the same head, with local ahead and with a dirty tree (review blocker 1)', () => {
  const arrange = {
    'same head': () => {},
    'local ahead of the PR head': (t) => { put(t.root, { 'CONTRIBUTING.md': 'newer\n' }); commitAll(t.root, 'more'); },
    'dirty tree': (t) => put(t.root, { 'src/untracked.ts': 'u\n' }),
  };
  for (const [label, act] of Object.entries(arrange)) {
    const t = onArchiveBranch({ files: UNNAMED });
    t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root) })] });
    act(t);
    const n = t.next();
    assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'apply-proposals'], `${label}: ${n.reason}`);
    assert.match(n.reason, /^files no approved proposal names: .*(src\/other\.ts|src\/untracked\.ts)/, label);
    assert.equal(runCli(t, ['feat']).code, 2, label);
    assert.deepEqual(merges(t), [], label);
  }
});

test('P3j: with auto-merge on, an unnamed file disables it first, in every case; a named file does not (review blocker 1)', () => {
  const on = (t) => t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root), autoMergeRequest: { enabledAt: 'x' } })] });
  const same = onArchiveBranch({ files: UNNAMED });
  on(same);
  let n = same.next();
  assert.deepEqual([n.step, n.number], ['disable-auto-merge', 13], 'same head');
  const ahead = onArchiveBranch({ files: UNNAMED });
  on(ahead);
  put(ahead.root, { 'CONTRIBUTING.md': 'newer\n' });
  commitAll(ahead.root, 'more');
  assert.equal(ahead.next().step, 'disable-auto-merge', 'ahead');
  const dirty = onArchiveBranch({ files: UNNAMED });
  on(dirty);
  put(dirty.root, { 'src/untracked.ts': 'u\n' });
  assert.equal(dirty.next().step, 'disable-auto-merge', 'dirty tree');
  const named = onArchiveBranch();
  on(named);
  assert.equal(named.next().step, 'wait-merge', 'every file named: auto-merge stays on');
});

test('P3j: an open archive PR with an unanswered proposal is stop-retro-answers, and a rejected proposal does not name its file (review blocker 1)', () => {
  const t = onArchiveBranch({ proposals: [proposal(['CONTRIBUTING.md'])] });
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root) })] });
  const n = t.next();
  assert.equal(n.step, 'stop-retro-answers');
  assert.deepEqual(n.proposals.map((p) => p.n), [1]);
  const on = onArchiveBranch({ proposals: [proposal(['CONTRIBUTING.md'])] });
  on.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(on.root), autoMergeRequest: { enabledAt: 'x' } })] });
  assert.equal(on.next().step, 'disable-auto-merge', 'auto-merge on and an unanswered proposal');
  const rejected = onArchiveBranch({ proposals: [proposal(['docs/x.md'], { answer: 'rejected: no' })], files: { 'docs/x.md': 'x\n' } });
  rejected.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(rejected.root) })] });
  const r = rejected.next();
  assert.deepEqual([r.step, r.archiveStep], ['stop-archive', 'apply-proposals']);
  assert.ok(r.reason.includes('docs/x.md'));
  assert.deepEqual(merges(t).concat(merges(rejected)), []);
});

test('P3j: an open archive PR whose folder is not archived locally, or whose archived retro is unreadable, never reaches enable-auto-merge (review round 2, security)', () => {
  const cases = {
    'folder still active locally': () => {
      const t = pm({ ship: 'merge', branch: 'chore/archive-feat', archivePrs: [], onDefault: 'active' });
      commitAll(t.root, 'work');
      return [t, 'archive'];
    },
    'archived folder, retro without the proposals section': () => {
      const t = onArchiveBranch();
      put(t.root, { [retroPath(true)]: '# Retro: feat\n\nno section here\n' });
      commitAll(t.root, 'break the retro');
      return [t, 'retro'];
    },
  };
  for (const [label, arrange] of Object.entries(cases)) {
    const [t, archiveStep] = arrange();
    t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root) })] });
    const n = t.next();
    assert.deepEqual([n.step, n.archiveStep], ['stop-archive', archiveStep], `${label}: ${n.reason}`);
    assert.match(n.reason, /#13/, label);
    assert.equal(runCli(t, ['feat']).code, 2, label);
    t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root), autoMergeRequest: { enabledAt: 'x' } })] });
    const on = t.next();
    assert.deepEqual([on.step, on.number], ['disable-auto-merge', 13], `${label}: auto-merge on`);
    assert.deepEqual(merges(t), [], label);
  }
});

test('P3f, P3g, P3h: merge mode — BEHIND updates the branch, clean enables auto-merge with method and head, auto-merge on waits (AC-5)', () => {
  const t = onArchiveBranch();
  const h = head(t.root);
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: h, mergeStateStatus: 'BEHIND' })] });
  let n = t.next();
  assert.deepEqual([n.step, n.number], ['update-branch', 13]);
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: h })] });
  n = t.next();
  assert.deepEqual([n.step, n.number, n.method, n.head], ['enable-auto-merge', 13, 'squash', h]);
  const j = t.json();
  assert.deepEqual([j.summary, j.met], ['merged: archive step enable-auto-merge', 8]);
  assert.equal(runCli(t, ['feat']).code, 0);
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: h, autoMergeRequest: { enabledAt: 'x' }, mergeStateStatus: 'BLOCKED' })] });
  n = t.next();
  assert.deepEqual([n.step, n.number, n.head], ['wait-merge', 13, h]);
  const w = t.json();
  assert.equal(w.summary, 'archive PR open: waiting for branch rules outside the delivery contract (for example a required approval)');
  assert.equal(w.archive.waitingFor, n.waitingFor);
  assert.deepEqual(merges(t), []);
});

test('P3i: pr mode with the archive PR open is archive-pr-ready and no pr merge is ever called (AC-5)', () => {
  const t = onArchiveBranch({ ship: 'pr' });
  t.gh.set(ARCHIVE_PRS, { stdout: [archivePrJson({ headRefOid: head(t.root) })] });
  const j = t.json();
  assert.deepEqual([j.summary, j.next.step, j.next.number, j.next.url], ['archive PR ready', 'archive-pr-ready', 13, 'https://github.com/o/r/pull/13']);
  assert.equal(runCli(t, ['feat']).code, 0);
  assert.deepEqual(merges(t), []);
});

test('P4, P5: a merged archive PR whose folder is not on the default branch, and a closed one, are stop-archive archive-pr (AC-7)', () => {
  const merged = onArchiveBranch({ archivePrs: [archivePrJson({ state: 'MERGED' })] });
  let n = merged.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'archive-pr']);
  assert.match(n.reason, /PR #13 is merged but main still has openspec\/changes\/feat\/; run again/);
  const closed = onArchiveBranch({ archivePrs: [archivePrJson({ state: 'CLOSED' })] });
  n = closed.next();
  assert.equal(n.step, 'stop-archive');
  assert.match(n.reason, /PR #13 was closed without merging; reopen it \(the flow opens no second archive PR\)/);
  const r = runCli(closed, ['feat', '--json']);
  assert.equal(r.code, 2);
  assert.equal(JSON.parse(r.out).summary, 'blocked: archive (archive-pr)');
});

test('P6, P7: no retro.md is "retro"; a retro.md without ## Proposed updates is stop-archive retro (AC-1, AC-7)', () => {
  const t = pm();
  assert.equal(t.next().step, 'retro');
  writeRetro(t, '# Retro\n\n## Learnings\n- x\n');
  const n = t.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'retro']);
  assert.match(n.reason, /retro\.md has no "## Proposed updates" section/);
  assert.equal(runCli(t, ['feat']).code, 2);
});

test('P8 / AC-2: any proposal without an Answer: stops at stop-retro-answers listing it, and no archive PR is ever opened or merged, whichever one is left out', () => {
  const answers = ['approved', 'rejected: no', 'approved'];
  for (const ship of ['pr', 'merge']) {
    for (let left = 0; left < answers.length; left++) {
      const t = pm({ ship });
      writeRetro(t, retroMd(...answers.map((a, i) => proposal([`docs/p${i + 1}.md`], { answer: i === left ? null : a }))));
      const j = t.json();
      assert.equal(j.next.step, 'stop-retro-answers', `${ship} left ${left + 1}`);
      assert.deepEqual(j.next.proposals, [{ n: left + 1, targets: [`docs/p${left + 1}.md`], kind: 'process-friction' }], `${ship} left ${left + 1}`);
      assert.equal(j.summary, "archive: waiting for the owner's answers");
      assert.equal(runCli(t, ['feat']).code, 0);
      assert.deepEqual(merges(t), [], `${ship} left ${left + 1}`);
      assert.ok(!['open-archive-pr', 'enable-auto-merge', 'archive-pr-ready'].includes(j.next.step));
    }
  }
  const all = pm();
  writeRetro(all, retroMd(proposal(['a.md']), proposal(['b.md'])));
  assert.deepEqual(all.next().proposals.map((p) => p.n), [1, 2], 'every unanswered proposal is listed');
});

test('P9: a change still active locally, all answered, is "archive" with the branch, base and whether to create it (AC-1)', () => {
  const t = pm();
  writeRetro(t, retroMd(proposal(['CONTRIBUTING.md'], { answer: 'approved' })));
  let n = t.next();
  assert.deepEqual([n.step, n.branch, n.base, n.create], ['archive', 'chore/archive-feat', 'main', true]);
  const on = pm({ branch: 'chore/archive-feat' });
  writeRetro(on, retroMd());
  n = on.next();
  assert.deepEqual([n.step, n.create], ['archive', false], 'the branch exists: switch, do not create');
  assert.equal(t.json().summary, 'merged: archive step archive');
});

test('P10: archived in the working tree of another branch is stop-archive archive (AC-7)', () => {
  const t = pm();
  writeRetro(t, retroMd());
  archiveFolder(t);
  const n = t.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'archive']);
  assert.match(n.reason, /the change is archived in the working tree of main, not on chore\/archive-feat/);
  const j = t.json();
  assert.equal(j.archive.local, 'archived');
  assert.equal(runCli(t, ['feat']).code, 2);
});

test('P11, AC-4: tick-roadmap only when the roadmap lists the change unticked; nothing when it is not listed or already ticked', () => {
  const unticked = onArchiveBranch({ files: {} });
  put(unticked.root, { 'openspec/roadmap.md': '## Round 3\n- [ ] feat (after: x)\n' });
  let n = unticked.next();
  assert.deepEqual([n.step, n.line], ['tick-roadmap', '- [ ] feat (after: x)']);
  assert.deepEqual(unticked.json().archive.roadmap, { listed: true, ticked: false });
  const gone = onArchiveBranch({ files: {}, proposals: [] });
  put(gone.root, { 'openspec/roadmap.md': '## Round 3\n- [ ] other\n' });
  n = gone.next();
  assert.notEqual(n.step, 'tick-roadmap');
  assert.deepEqual(gone.json().archive.roadmap, { listed: false, ticked: false });
  const done = onArchiveBranch({ files: {}, proposals: [] });
  n = done.next();
  assert.notEqual(n.step, 'tick-roadmap');
  assert.deepEqual(done.json().archive.roadmap, { listed: true, ticked: true });
  const none = onArchiveBranch({ files: {}, proposals: [] });
  fsRm(join(none.root, 'openspec/roadmap.md'));
  assert.deepEqual(none.json().archive.roadmap, { listed: false, ticked: false });
  assert.notEqual(none.next().step, 'tick-roadmap');
});

test('P12, AC-3: apply-proposals lists only the approved and unapplied proposals', () => {
  const t = onArchiveBranch({
    files: {},
    proposals: [
      proposal(['a.md'], { answer: 'approved' }),
      proposal(['b.md'], { answer: 'rejected: no' }),
      proposal(['c.md'], { answer: 'approved', applied: true }),
      proposal(['user memory'], { answer: 'approved', kind: 'memory-only' }),
    ],
  });
  const n = t.next();
  assert.equal(n.step, 'apply-proposals');
  assert.deepEqual(n.proposals, [{ n: 1, targets: ['a.md'], kind: 'process-friction' }, { n: 4, targets: ['user memory'], kind: 'memory-only' }]);
  assert.equal(t.json().summary, 'merged: archive step apply-proposals');
});

test('P14: everything answered, applied and committed is open-archive-pr with branch, base and title (AC-4)', () => {
  const t = onArchiveBranch();
  const n = t.next();
  assert.deepEqual([n.step, n.branch, n.base, n.title], ['open-archive-pr', 'chore/archive-feat', 'main', 'chore(openspec): archive feat with its retro']);
  const j = t.json();
  assert.deepEqual(Object.keys(j.archive), ['base', 'branch', 'changePr', 'onDefault', 'folder', 'local', 'retro', 'roadmap', 'pr', 'waitingFor']);
  assert.deepEqual([j.archive.changePr, j.archive.pr, j.archive.waitingFor, j.archive.local], [{ number: 12, url: 'https://github.com/o/r/pull/12' }, null, null, 'archived']);
  assert.equal(runCli(t, ['feat']).code, 0);
  assert.deepEqual(merges(t), []);
});

test('plan mode with a merged PR still stops at stop-plan-mode and reads nothing after the merge (design D7)', () => {
  const t = pm();
  writeFileSync(join(t.root, 'openspec/config.yaml'), 'schema: devkit-lite\nship:\n  devkit-lite: plan\n');
  t.gh.set('pr-view', { stdout: mergedPr({ headRefOid: head(t.root) }) });
  const j = t.json();
  assert.equal(j.next.step, 'stop-plan-mode');
  assert.equal(j.archive, undefined);
  assert.ok(!t.gh.calls().some((c) => c[1] === 'list' || (c[0] === 'api' && c[1] !== 'graphql')));
});

// ---- the P13 file check (2.7, design D6, D8)

const approvedBy = (targets, files) => onArchiveBranch({ proposals: [proposal(targets, { answer: 'approved', applied: true })], files });

test('P13 passes to open-archive-pr: an exact path, ./path normalised, a regression gate with both files, the release files, and openspec/changes/** and openspec/roadmap.md (AC-3)', () => {
  const ok = [
    ['an approved proposal\'s path', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n' }],
    ['./CONTRIBUTING.md against CONTRIBUTING.md', ['./CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n' }],
    ['a regression gate naming both files', ['CONTRIBUTING.md', 'plugins/openspec/hooks/guard.test.mjs'], { 'CONTRIBUTING.md': 'n\n', 'plugins/openspec/hooks/guard.test.mjs': 't\n' }],
    ['openspec/config.yaml named by an approved proposal', ['openspec/config.yaml'], { 'openspec/config.yaml': 'schema: devkit-lite\nship:\n  devkit-lite: merge\n# edited\n' }],
    ['the release files', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'plugins/openspec/.claude-plugin/plugin.json': '{}\n', 'plugins/core/.claude-plugin/plugin.json': '{}\n', '.claude-plugin/marketplace.json': '{}\n', 'CHANGELOG.md': 'c\n', 'docs/catalog.md': 'g\n' }],
    ['openspec/changes/** and the roadmap', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'openspec/roadmap.md': ticked, 'openspec/changes/other/notes.md': 'o\n' }],
  ];
  for (const [label, targets, files] of ok) {
    const t = approvedBy(targets, files);
    const n = t.next();
    assert.equal(n.step, 'open-archive-pr', `${label}: ${n.reason}`);
  }
});

test('P13 stops with stop-archive apply-proposals listing every offending path (AC-3)', () => {
  const bad = [
    ['a file named by no proposal', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'src/other.ts': 'o\n' }, ['src/other.ts']],
    ['a regression-gate test the proposal did not name', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'plugins/openspec/hooks/guard.test.mjs': 't\n' }, ['plugins/openspec/hooks/guard.test.mjs']],
    ['a file inside a directory a proposal names', ['docs/'], { 'docs/x.md': 'x\n' }, ['docs/x.md']],
    ['a path a target only prefixes', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'CONTRIBUTING.md.bak': 'b\n' }, ['CONTRIBUTING.md.bak']],
    ['a glob-looking target', ['docs/*.md'], { 'docs/a.md': 'a\n', 'docs/b.md': 'b\n' }, ['docs/a.md', 'docs/b.md']],
    ['openspec/config.yaml, which needs a named approved proposal', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'openspec/config.yaml': 'schema: devkit-lite\nship:\n  devkit-lite: merge\n# edited\n' }, ['openspec/config.yaml']],
    ['a file under openspec/schemas/', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'openspec/schemas/devkit/schema.yaml': 's\n' }, ['openspec/schemas/devkit/schema.yaml']],
    ['any other file under openspec/', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'openspec/other.md': 'o\n' }, ['openspec/other.md']],
    ['a plugin.json lookalike that is not a pack manifest', ['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', 'plugins/a/b/.claude-plugin/plugin.json': '{}\n' }, ['plugins/a/b/.claude-plugin/plugin.json']],
  ];
  for (const [label, targets, files, offending] of bad) {
    const t = approvedBy(targets, files);
    const n = t.next();
    assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'apply-proposals'], `${label}: ${n.reason}`);
    for (const p of offending) assert.ok(n.reason.includes(p), `${label}: names ${p} in "${n.reason}"`);
    assert.match(n.reason, /^files no approved proposal names: /, label);
    assert.equal(runCli(t, ['feat']).code, 2, label);
    assert.equal(t.json().summary, 'blocked: archive (apply-proposals)', label);
  }
});

// openspec archive writes the canonical spec of each capability the change has a delta for.
const DELTA = `${ARCHIVED_DIR}/specs/cap/spec.md`;

test('unnamedFiles: the canonical spec of a capability the archived folder has a delta for is part of the archive record; nothing else under openspec/specs/ is', () => {
  const d = 'openspec/changes/archive/2026-11-09-feat/specs/cap/spec.md';
  assert.deepEqual(unnamedFiles([d, 'openspec/specs/cap/spec.md'], []), []);
  assert.deepEqual(unnamedFiles([d, 'openspec/specs/other/spec.md'], []), ['openspec/specs/other/spec.md']);
  assert.deepEqual(unnamedFiles([d, 'openspec/specs/cap/notes.md', 'openspec/specs/cap/sub/spec.md'], []), ['openspec/specs/cap/notes.md', 'openspec/specs/cap/sub/spec.md']);
  assert.deepEqual(unnamedFiles(['openspec/specs/cap/spec.md'], []), ['openspec/specs/cap/spec.md']);
});

test('P13 passes to open-archive-pr when the archived change has a delta and the tree changes its canonical spec; any other canonical file stops (archive record)', () => {
  const ok = approvedBy(['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', [DELTA]: 'd\n', 'openspec/specs/cap/spec.md': 'c\n' });
  const n = ok.next();
  assert.equal(n.step, 'open-archive-pr', n.reason);
  for (const [label, extra, offending] of [
    ['a canonical spec the change has no delta for', { 'openspec/specs/other/spec.md': 'o\n' }, 'openspec/specs/other/spec.md'],
    ['another file under the capability', { 'openspec/specs/cap/notes.md': 'o\n' }, 'openspec/specs/cap/notes.md'],
  ]) {
    const t = approvedBy(['CONTRIBUTING.md'], { 'CONTRIBUTING.md': 'n\n', [DELTA]: 'd\n', 'openspec/specs/cap/spec.md': 'c\n', ...extra });
    const b = t.next();
    assert.deepEqual([b.step, b.archiveStep], ['stop-archive', 'apply-proposals'], `${label}: ${b.reason}`);
    assert.ok(b.reason.includes(offending), label);
    assert.ok(!b.reason.includes('openspec/specs/cap/spec.md'), label);
  }
});

test('--ci on an archive branch: the canonical spec of a delta the archived folder holds passes; a canonical spec it has no delta for fails, naming it (archive record)', () => {
  const env = { GITHUB_BASE_REF: 'main' };
  const delta = { 'openspec/changes/archive/2026-11-09-x/specs/cap/spec.md': 'd\n', 'openspec/specs/cap/spec.md': 'c\n' };
  const ok = runCi(archivePrRepo({ files: delta }), [], env);
  assert.equal(ok.code, 0, ok.out + ok.err);
  const bad = archivePrRepo({ files: { ...delta, 'openspec/specs/other/spec.md': 'o\n' } });
  const r = runCi(bad, [], env);
  assert.equal(r.code, 1, r.out + r.err);
  assert.deepEqual(runCi(bad, ['--json'], env).json().archive.unnamed, ['openspec/specs/other/spec.md']);
});

test('P13: a file named only by a rejected proposal stops; so do uncommitted and untracked product files (AC-3)', () => {
  const t = onArchiveBranch({ proposals: [proposal(['docs/x.md'], { answer: 'rejected: no' })], files: { 'docs/x.md': 'x\n' } });
  const n = t.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'apply-proposals']);
  assert.ok(n.reason.includes('docs/x.md'));
  const dirty = onArchiveBranch({ files: { 'CONTRIBUTING.md': 'n\n' } });
  put(dirty.root, { 'src/untracked.ts': 'u\n' });
  const d = dirty.next();
  assert.deepEqual([d.step, d.archiveStep], ['stop-archive', 'apply-proposals']);
  assert.ok(d.reason.includes('src/untracked.ts'));
});

test('P13: origin/<base> that does not resolve stops with the fetch hint (AC-3)', () => {
  const t = onArchiveBranch();
  git(t.root, 'update-ref', '-d', 'refs/remotes/origin/main');
  const n = t.next();
  assert.deepEqual([n.step, n.archiveStep], ['stop-archive', 'archive']);
  assert.equal(n.reason, 'origin/main is not available; git fetch origin main');
});
