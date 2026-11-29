// node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-next.test.mjs
// project-loop.test.mjs, part 2 of 4 (fast-suite D-6): its sections "next (D-6)", lines 929 to 1336 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in project-loop-fixtures.mjs.
// The header of the file before the split: project-phases: the `devkit-project` schema, the slice's records, the checker's reading of them (phase 1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import * as CL from './change-loop.mjs';
import * as PL from './project-loop.mjs';
import * as MS from './merge-setup.mjs';
import {
  IDENT, BASE_ROADMAP, header, gitq, put, commitAll, FIVE, headOf2, body, lp, nextP, act, scriptedGh, GREEN, prOf, loopProject, openIn, rec,
  roadmapRecord, settle, verdictFor, readySlice, archivedSlice, archivedDirOf, abs, openPr,
} from './project-loop-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---------------------------------------------------------------- next (D-6)

test('project-loop next: S1 a slice found in no checkout, or a change, exits 3', () => {
  const t = loopProject();
  put(t.main, { 'openspec/changes/add-export/.openspec.yaml': 'schema: devkit\n' });
  commitAll(t.main, 'a change');
  for (const id of ['ghost', 'add-export']) {
    const r = nextP(t.main, id);
    assert.equal(r.code, 3, id);
    assert.equal(body(r).reply, CL.render('en', 'project-not-found', { id }));
  }
});

test('project-loop next: S2 a slice archived on the default branch ends delivered, with or without rounds', () => {
  for (const [result, key, code] of [['passed', 'project-delivered', 0], ['not-applicable', 'project-delivered-no-rounds', 0]]) {
    const t = loopProject();
    put(t.main, { 'openspec/changes/archive/2026-01-01-billing/.openspec.yaml': 'schema: devkit-project\n', 'openspec/changes/archive/2026-01-01-billing/roadmap.md': header('roadmap', result) });
    commitAll(t.main, 'archived slice');
    const r = nextP(t.main, 'billing');
    assert.equal(r.code, code);
    const a = body(r);
    assert.deepEqual([a.kind, a.end.state, a.end.why, a.reply], ['end', 'delivered', key, CL.render('en', key, { id: 'billing' })], result);
  }
});

test('project-loop next: S3 a folder without its metadata file ends blocked, not opened', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  rmSync(join(wt, 'openspec', 'changes', 'billing', '.openspec.yaml'));
  const r = nextP(t.main, 'billing');
  assert.equal(r.code, 2);
  const a = body(r);
  assert.deepEqual([a.kind, a.end.state, a.end.why, a.stage], ['end', 'blocked', 'not-opened', 'open']);
});

test('project-loop next: S4 a phase with no record is an interview with absolute paths under the slice\'s worktree', () => {
  const t = loopProject({ files: { 'docs/design/1-business-vision.md': 'flat\n' } });
  const wt = openIn(t, 'billing');
  const r = nextP(t.main, 'billing');
  assert.equal(r.code, 0);
  const a = body(r);
  assert.deepEqual([a.kind, a.step, a.stage, a.slice, a.root, a.branch], ['phase', 'interview', 'business', 'billing', wt, 'billing']);
  assert.deepEqual(a.detail.skills, ['design-business-discovery']);
  assert.equal(a.detail.document, join(wt, 'docs/design/billing/1-business-vision.md'));
  assert.equal(a.detail.record, join(wt, 'openspec/changes/billing/business.md'));
  assert.equal(a.detail.notes, join(wt, 'docs/design/billing/STATE.md'));
  assert.equal(a.detail.adrFolder, join(wt, 'docs/adr'));
  assert.deepEqual([a.detail.earlier, a.detail.flat], [[], true]);
  for (const p of abs(wt, a)) assert.ok(p.startsWith(`${wt}/`), `${p} is under ${wt}`);
  assert.match(a.progressKey, /^business\/interview@[0-9a-f]{12}$/);
  assert.equal(gitq(t.main, 'status', '--porcelain'), '', 'next writes nothing');
});

test('project-loop next: S4 a pending record waits for the owner\'s approval, a passed or not applicable one moves on', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  rec(wt, 'billing', 'business', 'pending');
  put(wt, { 'docs/design/billing/1-business-vision.md': 'v\n' });
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.step, a.stage], ['phase', 'approval', 'business']);
  assert.equal(a.reply, CL.render('en', 'phase-approval', { id: 'billing', stage: 'Business' }));
  assert.deepEqual(a.detail.earlier, [], 'the document of the phase itself is not an earlier one');
  rec(wt, 'billing', 'business', 'passed');
  const b = act(t.main, 'billing');
  assert.deepEqual([b.step, b.stage, b.detail.skills], ['interview', 'domain-model', ['design-domain-model', 'ddd-strategic-design']]);
  assert.deepEqual(b.detail.earlier, [join(wt, 'docs/design/billing/1-business-vision.md')]);
  rec(wt, 'billing', 'domain-model', 'not-applicable');
  const c = act(t.main, 'billing');
  assert.deepEqual([c.step, c.stage], ['interview', 'architecture']);
  put(wt, { 'docs/decisions/0001-x.md': 'adr\n' });
  rmSync(join(wt, 'docs', 'adr'), { recursive: true, force: true });
  assert.equal(act(t.main, 'billing').detail.adrFolder, join(wt, 'docs/decisions'), 'the project\'s own ADR folder');
});

test('project-loop next: S5 a failed ADR review sends the owner back to the architecture, with the findings file', () => {
  const t = loopProject();
  const wt = readySlice(t);
  verdictFor(wt, 'billing', headOf2(wt), 'REJECTED');
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.step, a.stage], ['phase', 'revise', 'architecture']);
  assert.equal(a.detail.findings, join(wt, 'openspec/changes/billing/reviews/adr-reviewer.md'));
  for (const p of abs(wt, a)) assert.ok(p.startsWith(`${wt}/`), p);
});

test('project-loop next: S6 the roadmap stage proposes and asks for approval, with absolute paths', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  settle(wt, 'billing', FIVE.slice(0, 4));
  put(wt, { 'docs/design/billing/4-implementation-plan.md': 'plan\n', 'openspec/roadmap.md': `${BASE_ROADMAP}\n## Round 3: later\n- [ ] later-one\n` });
  commitAll(wt, 'plan');
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.step, a.stage], ['rounds', 'propose', 'roadmap']);
  assert.equal(a.detail.record, join(wt, 'openspec/changes/billing/roadmap.md'));
  assert.equal(a.detail.source, join(wt, 'docs/design/billing/4-implementation-plan.md'));
  assert.equal(a.detail.nextRound, 4);
  assert.match(a.detail.checkCommand.join(' '), /project-loop\.mjs rounds billing --lang en$/);
  assert.match(a.detail.writeCommand.join(' '), /project-loop\.mjs rounds billing --lang en --write$/);
  for (const p of abs(wt, a)) assert.ok(p.startsWith(`${wt}/`), p);
  rec(wt, 'billing', 'roadmap', 'pending', roadmapRecord('pending'));
  const b = act(t.main, 'billing');
  assert.deepEqual([b.kind, b.step], ['rounds', 'approval']);
  assert.equal(b.reply, CL.render('en', 'rounds-approval', { id: 'billing', list: 'invoice-export, invoice-mail' }));
  assert.equal(act(t.main, 'billing').detail.nextRound, 4);
});

test('project-loop next: S7 an approved roadmap record with rounds not on the roadmap is written by the loop', () => {
  const t = loopProject();
  const wt = readySlice(t, 'billing', { write: false });
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.step, a.stage], ['session', 'write-rounds', 'roadmap']);
  assert.match(a.detail.command.join(' '), /project-loop\.mjs rounds billing --lang en --write$/);
  assert.equal(lp(wt, ['rounds', 'billing', '--write']).code, 0);
  commitAll(wt, 'rounds');
  assert.notEqual(act(t.main, 'billing').step, 'write-rounds');
  const na = openIn(t, 'invoices');
  settle(na, 'invoices', FIVE, { notApplicable: ['roadmap'] });
  put(na, { 'docs/design/invoices/1-business-vision.md': 'v\n' });
  commitAll(na, 'docs');
  assert.notEqual(act(t.main, 'invoices').step, 'write-rounds', 'a roadmap that does not apply is never written');
});

test('project-loop next: S8 uncommitted files outside openspec ask for a commit by name, nothing pushed', () => {
  const t = loopProject();
  const wt = readySlice(t);
  put(wt, { 'docs/design/billing/2-domain-model.md': 'new\n' });
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], ['agent', 'devkit-core:commit-and-pr', 'commit', 'review']);
  assert.match(a.brief, new RegExp(`^Slice billing \\(devkit-project script\\), stage review: .*Work only in ${wt} on branch billing; every file path is absolute under it; start every Bash command with cd ${wt} && ; do not fetch\\. Write the slice's files in English\\.`));
  assert.match(a.brief, /Commit by name only the files under docs\/design\/billing\/, the ADR folders, openspec\/roadmap\.md and the slice's folder; never on the default branch\./);
  assert.match(a.brief, /push nothing/);
});

test('project-loop next: S9 a verdict for the current commit is recorded by the loop', () => {
  const t = loopProject();
  const wt = readySlice(t);
  verdictFor(wt, 'billing', headOf2(wt));
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.step, a.stage], ['session', 'record-review', 'review']);
  assert.match(a.detail.command.join(' '), /project-loop\.mjs record-review billing --lang en$/);
  verdictFor(wt, 'billing', '0000000');
  assert.equal(act(t.main, 'billing').kind, 'agent', 'a verdict for another commit is not recorded');
});

test('project-loop next: S10 a clean slice with no current verdict hands the review to the ADR reviewer', () => {
  const t = loopProject();
  const wt = readySlice(t);
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], ['agent', 'devkit-core:adr-reviewer', 'review', 'review']);
  assert.match(a.brief, /review the slice's diff against origin\/main \(the documents under docs\/design\/billing\/ and the new or changed files of the ADR folders\) against the project's ADRs, and write your verdict file to .*openspec\/changes\/billing\/reviews\/adr-reviewer\.md/);
  assert.ok(a.brief.includes(join(wt, 'openspec/changes/billing/reviews/adr-reviewer.md')));
});

test('project-loop next: S11 a settled review archives the slice', () => {
  const t = loopProject();
  const wt = readySlice(t);
  verdictFor(wt, 'billing', headOf2(wt));
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.step, a.stage], ['session', 'archive', 'delivery']);
  assert.match(a.detail.command.join(' '), /project-loop\.mjs archive billing --lang en$/);
});

test('project-loop next: S12 a review at its ceiling ends blocked', () => {
  const t = loopProject();
  const wt = readySlice(t);
  put(wt, { 'openspec/changes/billing/review.md': `${header('review', 'failed').replace('attempt=1', 'attempt=2').replace('commit=none', `commit=${headOf2(wt)}`)}` });
  const r = nextP(t.main, 'billing');
  assert.equal(r.code, 2);
  const a = body(r);
  assert.deepEqual([a.kind, a.end.state, a.end.why, a.stage], ['end', 'blocked', 'ceiling', 'review']);
  assert.match(a.reply, /reached its limit of failures in a row \(2\)/);
});

test('stage-ceiling-consecutive AC-6 project-loop: the ceiling reply says the failures in a row, not the attempt', () => {
  const t = loopProject();
  const wt = readySlice(t);
  const at = (attempt, result, commit) => header('review', result).replace('attempt=1', `attempt=${attempt}`).replace('commit=none', `commit=${commit}`);
  // Committed history: passed (attempt 1), then failed at attempt 2; the file in the tree fails at attempt 3 for HEAD.
  put(wt, { 'openspec/changes/billing/review.md': at(1, 'passed', 'none') });
  commitAll(wt, 'review passed');
  put(wt, { 'openspec/changes/billing/review.md': at(2, 'failed', headOf2(wt)) });
  commitAll(wt, 'review failed once');
  put(wt, { 'openspec/changes/billing/review.md': at(3, 'failed', headOf2(wt)) });
  const r = nextP(t.main, 'billing');
  assert.equal(r.code, 2);
  const a = body(r);
  assert.deepEqual([a.kind, a.end.state, a.end.why, a.stage], ['end', 'blocked', 'ceiling', 'review']);
  assert.match(a.reply, /reached its limit of failures in a row \(2\)/);
  assert.doesNotMatch(a.reply, /\(3\)/, 'the attempt is 3 but the failures in a row are 2');
});

// The archived-on-its-branch rows: the slice reviewed and archived in its worktree.

test('project-loop next: S13 and S14 ship plan stops at the archive commit', () => {
  const t = loopProject({ ship: 'plan' });
  const wt = archivedSlice(t);
  const a = act(t.main, 'billing');
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], ['agent', 'devkit-core:commit-and-pr', 'commit', 'delivery']);
  commitAll(wt, 'archive the slice');
  const b = act(t.main, 'billing');
  assert.deepEqual([b.kind, b.end.state, b.end.why, b.reply], ['end', 'waiting-for-owner', 'project-plan-mode', CL.render('en', 'project-plan-mode', { id: 'billing' })]);
  assert.equal(nextP(t.main, 'billing').code, 1);
});

test('project-loop next: S15 a review behind a later ADR change goes back to the ADR reviewer, a verdict for HEAD is recorded', () => {
  const t = loopProject();
  const wt = archivedSlice(t, 'billing', { commit: true });
  put(wt, { 'docs/adr/0002-later.md': 'adr\n' });
  commitAll(wt, 'a later ADR');
  const a = act(t.main, 'billing', { gh: scriptedGh() });
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], ['agent', 'devkit-core:adr-reviewer', 'review', 'review']);
  assert.ok(a.brief.includes(join(archivedDirOf(wt), 'reviews/adr-reviewer.md')), 'the verdict goes to the archived folder');
  verdictFor(wt, 'billing', headOf2(wt), 'APPROVED', `openspec/changes/archive/${archivedDirOf(wt).split('/').pop()}`);
  const b = act(t.main, 'billing', { gh: scriptedGh() });
  assert.deepEqual([b.kind, b.step], ['session', 'record-review']);
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  commitAll(wt, 'record the review');
  assert.equal(act(t.main, 'billing', { gh: scriptedGh() }).step, 'open-pr');
});

test('project-loop next: followups 9: a verdict for HEAD recorded with uncommitted changes goes back to the ADR reviewer, active or archived', () => {
  const expected = ['agent', 'devkit-core:adr-reviewer', 'review', 'review'];
  const active = loopProject();
  const wtA = readySlice(active);
  verdictFor(wtA, 'billing', `${headOf2(wtA)} (uncommitted changes)`);
  const a = act(active.main, 'billing', { gh: scriptedGh() });
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], expected, 'active');
  const archived = loopProject();
  const wtB = archivedSlice(archived, 'billing', { commit: true });
  verdictFor(wtB, 'billing', `${headOf2(wtB)} (uncommitted changes)`, 'APPROVED', `openspec/changes/archive/${archivedDirOf(wtB).split('/').pop()}`);
  const b = act(archived.main, 'billing', { gh: scriptedGh() });
  assert.deepEqual([b.kind, b.agent, b.step, b.stage], expected, 'archived');
});

test('project-loop next: S16 an archived slice with no pull request opens one', () => {
  const t = loopProject();
  const wt = archivedSlice(t, 'billing', { commit: true });
  const gh = scriptedGh();
  const a = act(t.main, 'billing', { gh });
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], ['agent', 'devkit-core:commit-and-pr', 'open-pr', 'delivery']);
  assert.match(a.brief, /open one pull request to main titled `docs\(design\): billing`/);
  assert.match(a.brief, /never merge/);
  assert.ok(!gh.calls.some((c) => c[1] === 'merge'), 'the read never merges');
  assert.equal(archivedDirOf(wt).includes('billing'), true);
});

test('project-loop next: S17 a pull request whose head is not the local head, or with something uncommitted, is pushed', () => {
  const t = loopProject();
  const { wt, gh } = openPr(t, {}, { over: { headRefOid: '0'.repeat(40) } });
  const a = act(t.main, 'billing', { gh });
  assert.deepEqual([a.kind, a.agent, a.step], ['agent', 'devkit-core:commit-and-pr', 'push']);
  put(wt, { 'docs/design/billing/3-architecture.md': 'late\n' });
  const b = act(t.main, 'billing', { gh: scriptedGh({ checks: GREEN, pr: prOf(wt) }) });
  assert.equal(b.step, 'push', 'uncommitted files count too');
});

test('project-loop next: S18 a failing check ends blocked and names the check and its link', () => {
  const t = loopProject();
  const { gh } = openPr(t, { checks: [{ name: 'build', bucket: 'fail', link: 'https://checks.test/9' }, { name: 'lint', bucket: 'pass', link: 'x' }] });
  const r = nextP(t.main, 'billing', { gh });
  assert.equal(r.code, 2);
  const a = body(r);
  assert.deepEqual([a.end.state, a.end.why], ['blocked', 'checks-failing']);
  assert.match(a.reply, /checks failing on the pull request: build \(https:\/\/checks\.test\/9\)/);
});

test('project-loop next: S19 a conflicting pull request ends blocked naming the pull request and its base', () => {
  const t = loopProject();
  const { gh } = openPr(t, {}, { over: { mergeable: 'CONFLICTING', baseRefName: 'main' } });
  const r = nextP(t.main, 'billing', { gh });
  assert.equal(r.code, 2);
  const a = body(r);
  assert.deepEqual([a.end.state, a.end.why], ['blocked', 'branch-conflict']);
  assert.match(a.reply, /pull request #7 conflicts with main: resolve the conflict on the slice's branch, then call \/devkit project billing again/);
});

test('project-loop next: S20 a pull request behind its base is updated by the session', () => {
  const t = loopProject();
  const { gh } = openPr(t, {}, { over: { mergeStateStatus: 'BEHIND' } });
  const a = act(t.main, 'billing', { gh });
  assert.deepEqual([a.kind, a.step, a.detail], ['session', 'update-branch', { number: 7 }]);
});

test('project-loop next: S21 pending checks or auto-merge on wait on GitHub', () => {
  const t = loopProject();
  const pending = openPr(t, { checks: [{ name: 'build', bucket: 'pending', link: 'x' }] });
  const r = nextP(t.main, 'billing', { gh: pending.gh });
  assert.equal(r.code, 1);
  assert.deepEqual([body(r).end.state, body(r).end.why], ['waiting-on-github', 'waiting-github']);
  const on = act(t.main, 'billing', { gh: scriptedGh({ checks: GREEN, pr: prOf(pending.wt, { autoMergeRequest: { enabledAt: 'now' } }) }) });
  assert.deepEqual([on.end.state, on.end.why], ['waiting-on-github', 'waiting-github']);
  assert.match(on.reply, /^billing is waiting on GitHub \(the merge of the pull request\)/);
});

test('project-loop next: S22 ship pr waits for the owner to merge a green pull request', () => {
  const t = loopProject({ ship: 'pr' });
  const { gh } = openPr(t);
  const r = nextP(t.main, 'billing', { gh });
  assert.equal(r.code, 1);
  const a = body(r);
  assert.deepEqual([a.end.state, a.end.why, a.reply], ['waiting-for-owner', 'project-pr-mode', CL.render('en', 'project-pr-mode', { id: 'billing', number: 7 })]);
});

test('project-loop next: S23 ship merge with the repository not prepared ends blocked and names what is missing', () => {
  const t = loopProject();
  const { gh } = openPr(t, { rules: [], repo: { default_branch: 'main', allow_auto_merge: false, allow_squash_merge: true } });
  const r = nextP(t.main, 'billing', { gh });
  assert.equal(r.code, 2);
  const a = body(r);
  assert.deepEqual([a.end.state, a.end.why], ['blocked', 'merge-setup-missing']);
  assert.match(a.reply, /auto-merge is not allowed/);
  assert.match(a.reply, /no active rule requires the devkit-reviews check on main/);
});

// Invariant: the blocked reply lists the missing merge facts once, without the pointer each fact carries, which the reply's own
// reason replaces. Layer: decideSlice (project-loop.mjs), through merge-setup.mjs's one strip helper. Suite: project-loop.
test('setup AC-2 project: the S23 reply lists the missing facts without the setup pointer', () => {
  const pointer = MS.SETUP_POINTER;
  assert.equal(typeof pointer, 'string', 'merge-setup.mjs exports the pointer');
  assert.match(pointer, /\/devkit setup/);
  assert.equal(MS.withoutSetupPointer(`auto-merge is not allowed${pointer}`), 'auto-merge is not allowed');
  const t = loopProject();
  const { gh } = openPr(t, { rules: [], repo: { default_branch: 'main', allow_auto_merge: false, allow_squash_merge: true } });
  const a = body(nextP(t.main, 'billing', { gh }));
  assert.deepEqual([a.end.state, a.end.why], ['blocked', 'merge-setup-missing']);
  assert.match(a.reply, /auto-merge is not allowed/);
  assert.match(a.reply, /no active rule requires the devkit-reviews check on main/);
  assert.ok(!a.reply.includes(pointer), a.reply);
  assert.doesNotMatch(a.reply, /run the GitHub step/);
  assert.match(a.reply, /\/devkit setup/, 'the reason names the setup once');
});

test('project-loop next: S24 ship merge with a green pull request enables auto-merge at the head commit', () => {
  const t = loopProject();
  const { wt, gh } = openPr(t);
  const a = act(t.main, 'billing', { gh });
  assert.deepEqual([a.kind, a.step, a.stage, a.detail], ['session', 'enable-auto-merge', 'delivery', { number: 7, head: headOf2(wt), method: 'squash' }]);
  assert.ok(!gh.calls.some((c) => c[1] === 'merge'), 'the loop only names the call');
});

test('project-loop next: S25 a merged pull request ends delivered and S26 a closed one ends blocked', () => {
  const t = loopProject();
  const { wt, gh } = openPr(t, {}, { over: { state: 'MERGED' } });
  const a = act(t.main, 'billing', { gh });
  assert.deepEqual([a.end.state, a.end.why, a.reply], ['delivered', 'project-delivered', CL.render('en', 'project-delivered', { id: 'billing' })]);
  assert.equal(nextP(t.main, 'billing', { gh }).code, 0);
  const closed = nextP(t.main, 'billing', { gh: scriptedGh({ checks: GREEN, pr: prOf(wt, { state: 'CLOSED' }) }) });
  assert.equal(closed.code, 2);
  assert.deepEqual([body(closed).end.why], ['pr-closed']);
  const unreadable = nextP(t.main, 'billing', { gh: () => ({ status: 1, stdout: '', stderr: 'HTTP 502' }) });
  assert.equal(unreadable.code, 2);
  assert.equal(body(unreadable).end.why, 'github-unreadable');
});

test('gh-version 15: an old gh ends the slice blocked with its own reason and merges nothing (AC-3)', () => {
  const t = loopProject();
  const { gh } = openPr(t, { checksFail: 'unknown flag: --json\n', version: 'gh version 2.46.0 (2024-03-18)\n' });
  const r = nextP(t.main, 'billing', { gh });
  assert.equal(r.code, 2, r.stdout + r.stderr);
  const a = body(r);
  assert.equal(a.end.why, 'gh-too-old');
  for (const part of ['2.46.0', '2.50.0', '/devkit project billing']) assert.ok(a.reply.includes(part), a.reply);
  assert.ok(!gh.calls.some((c) => c[1] === 'merge'), 'nothing is merged');
});

test('gh-version 16: another failure of the checks still ends github-unreadable (AC-6)', () => {
  const t = loopProject();
  const { gh } = openPr(t, { checksFail: 'HTTP 502' });
  const r = nextP(t.main, 'billing', { gh });
  assert.equal(r.code, 2);
  assert.equal(body(r).end.why, 'github-unreadable');
  assert.ok(!gh.calls.some((c) => c[0] === '--version'));
});

test('project-loop next: the progress guard ends a repeated action blocked and a review not delivered', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  const first = act(t.main, 'billing');
  const again = act(t.main, 'billing', { after: first.progressKey });
  assert.deepEqual([again.kind, again.end.state, again.end.why], ['end', 'blocked', 'no-progress']);
  assert.equal(act(t.main, 'billing', { after: 'business/other@ffffffffffff' }).kind, 'phase', 'another key is progress');
  const ready = readySlice(t, 'invoices');
  const agent = act(t.main, 'invoices');
  assert.equal(agent.kind, 'agent');
  put(ready, { 'notes.txt': 'something changed\n' });
  commitAll(ready, 'something else changed');
  const undelivered = act(t.main, 'invoices', { after: agent.progressKey });
  assert.deepEqual([undelivered.end?.state, undelivered.end?.why], ['blocked', 'not-delivered'], 'the agent handed the review and no verdict came back');
  assert.ok(wt);
});

test('project-loop next: the action prints one JSON object with exit 0 for an action, no run line', () => {
  const t = loopProject();
  openIn(t, 'billing');
  const r = nextP(t.main, 'billing');
  assert.equal(r.code, 0);
  assert.doesNotMatch(r.stdout, /devkit-run:|devkit-end:/);
  assert.equal(JSON.parse(r.stdout).version, 1);
  assert.equal(PL.exitCodeOf({ kind: 'end', end: { state: 'blocked', why: 'unreadable' } }), 3);
});
