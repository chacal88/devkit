// node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs
// deliver-check.test.mjs, part 2 of 5 (fast-suite D-6): its sections "merge mode: facts and items (auto-merge 2.3, design D6)" to "jira-entry-followups: the round marks the Commit line from git (AC-1, AC-2)", lines 1825 to 2303 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in deliver-check-fixtures.mjs.
// The header of the file before the split: Tests for deliver-check.mjs, part 1 of 3 (suite-speed D-11; the others are deliver-check-cli.test.mjs and deliver-check-archive.test.mjs): the ship config, the staleness, the eight items, the next step and the summary, the resume and the walkthrough, the plan approval on disk and the merge mode up to the stops and the carry-over. What the three parts share is in deliver-check-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { gitFacts, reviewsItem, fetchPr, prItem, nextStep, waitingFor, collectState, buildReport } from './deliver-check.mjs';
import { treeState } from '../../core/skills/review-change/scripts/review-round.mjs';
import { git, gitRepo, put, commitAll, tasksText, check, presetSetup, shipRepo, runCli } from './test-fixtures.mjs';
import {
  here, head, PR_FIELDS, prJson, conversation, devkitRepo, PR_BODY, driveToReady, MERGE_FIELDS, noMergeCall, mergeReady, presetArchiveReads, withPr,
  pr5, thread, ann, noteShip, tick, reviewAt, fullEvidence, setPrHead, STEP_COMMAND, REL_FILE,
} from './deliver-check-fixtures.mjs';
import { fakeGitFile, spawnNodeSync } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- merge mode: facts and items (auto-merge 2.3, design D6)
const prM = (t, opts = { merge: true }) => prItem(t.root, 'feat', fetchPr(t.run, opts), gitFacts(t.root), opts);

test('merge facts: fetchPr asks for autoMergeRequest and mergeStateStatus only in merge mode', () => {
  const t = withPr({});
  fetchPr(t.run, { merge: true });
  fetchPr(t.run);
  assert.deepEqual(t.gh.calls(), [['pr', 'view', '--json', MERGE_FIELDS], ['pr', 'view', '--json', PR_FIELDS]]);
});

test('item 5 (merge): a MERGED PR at the local head is met; at another head it is blocked naming both shas', () => {
  const met = prM(withPr({ state: 'MERGED' }));
  assert.equal(met.status, 'met', met.reason);
  assert.match(met.reason, /PR #12 merged/);
  assert.equal(met.details.merged, true);
  const t = withPr({ state: 'MERGED', headRefOid: '0123456789abcdef0123456789abcdef01234567' });
  const blocked = prM(t);
  assert.equal(blocked.status, 'blocked');
  assert.equal(blocked.reason, `PR #12 merged at 0123456; local head ${head(t.root).slice(0, 7)} differs`);
});

test('item 5 (merge): OPEN and BEHIND is open with details.behind; in pr mode BEHIND is not read and MERGED stays blocked', () => {
  const behind = prM(withPr({ mergeStateStatus: 'BEHIND' }));
  assert.equal(behind.status, 'open');
  assert.equal(behind.details.behind, true);
  assert.match(behind.reason, /branch is behind main; update it/);
  assert.equal(prM(withPr({ mergeStateStatus: 'CLEAN' })).details.behind, false);
  assert.equal(pr5(withPr({ mergeStateStatus: 'BEHIND' })).status, 'met', 'pr mode ignores BEHIND');
  assert.equal(pr5(withPr({ state: 'MERGED' })).status, 'blocked', 'pr mode: MERGED is blocked as in 0.4.0');
  assert.equal(prM(withPr({ state: 'CLOSED' })).status, 'blocked');
});

test('merge mode through the collector: a MERGED PR at the head meets items 5, 6 and 7 and asks gh for neither checks nor the conversation', () => {
  const t = shipRepo({ ship: 'merge' });
  driveToReady(t);
  t.gh.set('pr-view', { stdout: prJson({ state: 'MERGED', headRefOid: head(t.root), body: PR_BODY }) });
  t.gh.prFiles(12, ['openspec/changes/feat/tasks.md', 'src/a.ts']);
  t.gh.tasksOnDefault('feat', tasksText({ ticked: ['1.1', '1.2'] }));
  const before = t.gh.calls().length;
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.deepEqual(s.items.map((i) => i.status), Array(8).fill('met'));
  assert.match(s.items[5].reason, /merged/);
  assert.match(s.items[6].reason, /merged/);
  const asked = t.gh.calls().slice(before).map((c) => c.slice(0, 2).join(' '));
  assert.ok(asked.includes('pr view'), 'asks for the PR');
  assert.ok(!asked.includes('pr checks') && !asked.includes('api graphql'), asked.join(', '));
});

test('plan and pr modes: the PR is asked with the 0.4.0 fields, no settings are read and the JSON has no merge facts (design D6)', () => {
  for (const ship of ['plan', 'pr']) {
    const t = shipRepo({ ship: 'pr' });
    driveToReady(t);
    if (ship === 'plan') writeFileSync(join(t.root, 'openspec/config.yaml'), 'schema: devkit-lite\nship:\n  devkit-lite: plan\n');
    const state = collectState(t.root, 'feat', { env: t.env });
    const views = t.gh.calls().filter((c) => c[0] === 'pr' && c[1] === 'view');
    assert.ok(views.length > 0 && views.every((c) => c.join(' ') === `pr view --json ${PR_FIELDS}`), ship);
    assert.ok(!t.gh.calls().some((c) => c[0] === 'api' && c[1] !== 'graphql'), `${ship}: no settings read`);
    assert.equal(state.setup, undefined, ship);
    assert.deepEqual(Object.keys(buildReport(state)), ['version', 'change', 'schema', 'ship', 'host', 'head', 'pr', 'phases', 'items', 'met', 'summary', 'next'], ship);
    assert.deepEqual(Object.keys(buildReport(state).pr), ['number', 'url'], ship);
  }
});

test('merge mode through the collector: the settings are read and state carries setup, method and the PR merge facts', () => {
  const t = shipRepo({ ship: 'merge', method: 'rebase' });
  driveToReady(t);
  t.gh.set('pr-view', { stdout: prJson({ headRefOid: head(t.root), body: PR_BODY, autoMergeRequest: { enabledAt: 'x' }, mergeStateStatus: 'BLOCKED' }) });
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.equal(s.mergeMethod, 'rebase');
  assert.deepEqual(s.setup, { ok: true, missing: [], defaultBranch: 'main' });
  assert.deepEqual([s.pr.autoMerge, s.pr.state, s.pr.mergeStateStatus], [true, 'OPEN', 'BLOCKED']);
});

// ---------------------------------------------------------------- merge mode: next-step rows (auto-merge 2.4, design D6)

const SHA = 'a'.repeat(40);
const itemOf = (id, name, details = {}, status = 'met') => ({ id, name, status, reason: `item ${id} ${status}`, details });
// A merge-mode state at 8/8, PR open and clean, auto-merge off. `over` replaces top-level facts.
function metState(over = {}) {
  return {
    id: 'feat', schema: 'devkit-lite', ship: 'merge', mergeMethod: 'squash', branch: 'ship/feat', branchOk: true,
    needsReadiness: false, readiness: null, phases: [], dirty: [], reviewMd: null, reviews: [], head: SHA,
    pr: { number: 12, url: 'https://github.com/o/r/pull/12', autoMerge: false, state: 'OPEN', mergeStateStatus: 'CLEAN', headRefOid: SHA },
    setup: { ok: true, missing: [], defaultBranch: 'main' },
    items: [
      itemOf(1, 'tasks', { evidence: 'current', missingGates: [] }),
      itemOf(2, 'reviews', { missing: [], stale: [] }),
      itemOf(3, 'findings', { undisposed: [] }),
      itemOf(4, 'acceptance', { defects: [], ids: ['AC-1'], evidence: 'current', missing: [], noProof: [] }),
      itemOf(5, 'pr', { none: false, ahead: false, behind: false, uncommitted: [] }),
      itemOf(6, 'checks', { required: true, failing: [], pending: [] }),
      itemOf(7, 'conversation', { threads: [], comments: [], changesRequested: [] }),
      itemOf(8, 'body', { missing: [] }),
    ],
    ...over,
  };
}
// metState with one item replaced (status and details merged into the default details).
function withItem(n, status, details = {}, over = {}) {
  const s = metState(over);
  s.items = s.items.map((i) => (i.id === n ? { ...i, status, details: { ...i.details, ...details } } : i));
  return s;
}
const autoOn = { autoMerge: true };
const prOf = (extra) => ({ ...metState().pr, ...extra });

test('nextStep: a merged PR leads to the archive steps and never to a final "merged" step, before every other row (archive-after-merge R-9)', () => {
  const archive = { base: 'main', branch: 'chore/archive-feat', onDefault: 'active', retro: { exists: false, readable: false, proposals: [] }, roadmap: { listed: false, ticked: false, line: null }, dirty: [], pr: null, local: 'active', changePr: { number: 12, url: 'u' } };
  const s = withItem(5, 'met', { merged: true }, { pr: prOf({ state: 'MERGED' }), dirty: ['src/a.ts'], archive });
  assert.deepEqual([nextStep(s).step, nextStep(s).number], ['retro', 12]);
});

test('nextStep row 0b: auto-merge on and any item not met disables it first, ahead of every stop and of push (AC-3)', () => {
  const on = { pr: prOf(autoOn) };
  const cases = {
    'a stale review': withItem(2, 'open', { stale: ['code-quality-reviewer'] }, on),
    'a push the PR lacks': withItem(5, 'open', { ahead: true }, on),
    'a new comment': withItem(7, 'open', { comments: [{ url: 'u' }] }, on),
    'a re-run pending': withItem(6, 'open', { pending: ['build'] }, on),
    'behind the base': withItem(5, 'open', { behind: true }, on),
    'a stop: not approved': withItem(2, 'open', { stale: ['x'] }, { ...on, needsReadiness: true, readiness: 'BLOCKED' }),
    'a stop: wrong branch': withItem(2, 'open', { stale: ['x'] }, { ...on, branchOk: false }),
    'a stop: setup missing': withItem(2, 'open', { stale: ['x'] }, { ...on, setup: { ok: false, missing: ['m'] } }),
    'dirty files': withItem(1, 'open', {}, { ...on, dirty: ['src/a.ts'] }),
  };
  for (const [label, state] of Object.entries(cases)) {
    const n = nextStep(state);
    assert.deepEqual([n.step, n.number], ['disable-auto-merge', 12], label);
  }
});

test('nextStep row 0b: auto-merge on at 8/8 waits; auto-merge off never disables; a closed PR does not disable', () => {
  assert.equal(nextStep(metState({ pr: prOf(autoOn) })).step, 'wait-merge');
  assert.notEqual(nextStep(withItem(2, 'open', { stale: ['x'] })).step, 'disable-auto-merge');
  assert.notEqual(nextStep(withItem(5, 'blocked', {}, { pr: prOf({ autoMerge: true, state: 'CLOSED' }) })).step, 'disable-auto-merge');
});

test('nextStep row 0b: outside merge mode the auto-merge flag is never read', () => {
  const s = withItem(2, 'open', { stale: ['x'] }, { ship: 'pr', pr: prOf(autoOn) });
  assert.equal(nextStep(s).step, 'review');
});

test('nextStep row 3a: merge setup missing stops after the approval stops and before any work (AC-6)', () => {
  const missing = ['auto-merge is not allowed (allow_auto_merge); run the GitHub step of /devkit setup to configure it'];
  const setup = { ok: false, missing };
  const n = nextStep(withItem(1, 'open', {}, { setup, phases: [{ n: 1, open: ['1.1'], gate: null }] }));
  assert.deepEqual([n.step, n.missing], ['stop-merge-setup', missing]);
  assert.match(n.reason, /\/devkit setup/);
  assert.equal(nextStep(metState({ setup, branchOk: false })).step, 'stop-branch');
  assert.equal(nextStep(metState({ setup, needsReadiness: true, readiness: null })).step, 'stop-not-approved');
  assert.equal(nextStep(metState({ setup, ship: 'pr' })).step, 'ready', 'outside merge mode the setup is not read');
});

test('nextStep row 15a: behind the base, and nothing else open, updates the branch; ahead as well pushes first', () => {
  const n = nextStep(withItem(5, 'open', { behind: true }));
  assert.deepEqual([n.step, n.number], ['update-branch', 12]);
  assert.equal(nextStep(withItem(5, 'open', { behind: true, ahead: true })).step, 'push');
  assert.equal(nextStep(withItem(5, 'open', { behind: true, uncommitted: ['openspec/changes/feat/x.md'] })).step, 'push');
});

test('nextStep row 17a: devkit-reviews failing while items 1-4 are met stops as blocked item 6, in every mode (R-7)', () => {
  const failing = [{ name: 'devkit-reviews', link: 'https://ci/devkit-reviews' }];
  for (const ship of ['pr', 'merge']) {
    const n = nextStep(withItem(6, 'open', { failing }, { ship }));
    assert.deepEqual([n.step, n.item], ['blocked', 6], ship);
    assert.match(n.reason, /devkit-reviews fails in CI while items 1-4 are met locally: https:\/\/ci\/devkit-reviews/, ship);
  }
  const other = nextStep(withItem(6, 'open', { failing: [{ name: 'build', link: 'u' }] }));
  assert.equal(other.step, 'fix-checks', 'another failing check still goes to a fix');
  const both = nextStep(withItem(6, 'open', { failing: [...failing, { name: 'build', link: 'u' }] }));
  assert.equal(both.step, 'blocked');
});

test('nextStep rows 21, 21a, 21b: ready for pr; enable-auto-merge with number, method and head; wait-merge with what it waits for (AC-2, AC-8)', () => {
  assert.equal(nextStep(metState({ ship: 'pr' })).step, 'ready');
  const n = nextStep(metState({ mergeMethod: 'rebase' }));
  assert.deepEqual([n.step, n.number, n.method, n.head], ['enable-auto-merge', 12, 'rebase', SHA]);
  assert.equal(nextStep(metState()).method, 'squash');
  const w = nextStep(metState({ pr: prOf({ autoMerge: true, mergeStateStatus: 'BLOCKED' }) }));
  assert.equal(w.step, 'wait-merge');
  assert.match(w.waitingFor, /branch rules outside the delivery contract/);
});

test('waitingFor: the wait text per mergeStateStatus (design D6)', () => {
  for (const v of ['CLEAN', 'HAS_HOOKS', 'UNSTABLE']) assert.equal(waitingFor(v), 'GitHub to merge', v);
  assert.equal(waitingFor('BLOCKED'), 'branch rules outside the delivery contract (for example a required approval)');
  assert.equal(waitingFor('UNKNOWN'), 'GitHub to compute mergeability');
  assert.equal(waitingFor('DIRTY'), 'GitHub (mergeStateStatus DIRTY)');
  assert.equal(waitingFor(undefined), 'GitHub (mergeStateStatus undefined)');
});

test('AC-2: with any one of items 1-8 open or blocked and the other seven met, auto-merge is never enabled', () => {
  for (let n = 1; n <= 8; n++) {
    for (const status of ['open', 'blocked']) {
      const step = nextStep(withItem(n, status)).step;
      assert.notEqual(step, 'enable-auto-merge', `item ${n} ${status} -> ${step}`);
      assert.notEqual(step, 'wait-merge', `item ${n} ${status} -> ${step}`);
    }
  }
  assert.equal(nextStep(metState()).step, 'enable-auto-merge', 'the control: 8/8 enables');
});

// ---------------------------------------------------------------- merge mode: the stops and the summary through the real collector (auto-merge 2.5, 2.6)

test('merge setup stops: each missing piece goes through collectState and the CLI to stop-merge-setup, exit 2, and gh pr merge is never called (AC-6)', () => {
  const cases = [
    ['auto-merge off', (t) => presetSetup(t.gh, { repo: { allow_auto_merge: false } }), /auto-merge is not allowed \(allow_auto_merge\)/],
    ['no rule', (t) => presetSetup(t.gh, { rules: [] }), /no active rule requires the devkit-reviews check on main/],
    ['a rule for another check only', (t) => presetSetup(t.gh, { rules: [{ type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'check' }] } }] }), /no active rule requires/],
    ['workflow not committed', (t) => { git(t.root, 'rm', '-q', '.github/workflows/devkit-reviews.yml'); commitAll(t.root, 'drop the workflow'); }, /devkit-reviews\.yml is not committed/],
  ];
  for (const [label, arrange, text] of cases) {
    const t = shipRepo({ ship: 'merge' });
    arrange(t);
    const n = nextStep(collectState(t.root, 'feat', { env: t.env }));
    assert.equal(n.step, 'stop-merge-setup', label);
    assert.match(n.missing.join(' '), text, label);
    const human = runCli(t, ['feat']);
    assert.equal(human.code, 2, label);
    assert.match(human.out, /^\d\/8 met: blocked: merge setup$/m, label);
    assert.match(human.out, /^next: stop-merge-setup: /m, label);
    const j = JSON.parse(runCli(t, ['feat', '--json']).out);
    assert.deepEqual([j.summary, j.next.step], ['blocked: merge setup', 'stop-merge-setup'], label);
    assert.equal(j.merge.setup.ok, false, label);
    assert.match(j.merge.setup.missing.join(' '), text, label);
    assert.deepEqual(noMergeCall(t), [], label);
  }
});

test('merge setup stops: merge_method rebase with rebase merges off goes through the collector to stop-merge-setup, naming the method (AC-6, AC-8)', () => {
  const t = shipRepo({ ship: 'merge', method: 'rebase' });
  presetSetup(t.gh, { repo: { allow_rebase_merge: false } });
  const n = nextStep(collectState(t.root, 'feat', { env: t.env }));
  assert.equal(n.step, 'stop-merge-setup');
  assert.match(n.missing.join(' '), /rebase merges are not allowed \(allow_rebase_merge\)/);
  assert.doesNotMatch(n.missing.join(' '), /squash/);
  assert.deepEqual(noMergeCall(t), []);
});

test('merge setup stops: an unreadable repository fails closed as a stop, not as a pass (AC-6)', () => {
  const t = shipRepo({ ship: 'merge' });
  t.gh.set('api-GET-repos__owner___repo_', { exit: 1, stderr: 'gh: connection reset\n' });
  const n = nextStep(collectState(t.root, 'feat', { env: t.env }));
  assert.equal(n.step, 'stop-merge-setup');
  assert.match(n.missing[0], /^cannot read the repository settings: gh: connection reset/);
});

test('merge mode keeps the human plan gate: a devkit change without APPROVED readiness stops as not approved, even with a prepared repository (AC-3 of round 1)', () => {
  for (const readiness of [null, 'BLOCKED']) {
    const t = devkitRepo({ ship: 'merge', readiness });
    assert.equal(nextStep(t.state()).step, 'stop-not-approved', String(readiness));
    presetSetup(t.gh, { rules: [] });
    assert.equal(nextStep(t.state()).step, 'stop-not-approved', 'the approval stop comes before the setup stop');
  }
  const approved = devkitRepo({ ship: 'merge', readiness: 'APPROVED' });
  assert.notEqual(nextStep(approved.state()).step, 'stop-not-approved');
});

test('merge mode: 8/8 with auto-merge off is exit 0, step enable-auto-merge, summary ready, and the merge object (AC-2, AC-8)', () => {
  const t = mergeReady();
  const r = runCli(t, ['feat', '--json']);
  assert.equal(r.code, 0);
  const j = JSON.parse(r.out);
  assert.equal(j.version, 1);
  assert.deepEqual([j.met, j.summary, j.next.step], [8, 'ready', 'enable-auto-merge']);
  assert.deepEqual(j.next, { step: 'enable-auto-merge', reason: j.next.reason, number: 12, method: 'squash', head: head(t.root) });
  assert.deepEqual(j.merge, { method: 'squash', setup: { ok: true, missing: [] }, autoMerge: false, state: 'OPEN', mergeStateStatus: 'CLEAN', waitingFor: null });
  assert.deepEqual(j.pr, { number: 12, url: 'https://github.com/o/r/pull/12' });
  assert.match(runCli(t, ['feat']).out, /^next: enable-auto-merge PR #12 with --squash at [0-9a-f]{7}$/m);
});

test('merge mode: merge_method rebase reaches the step (AC-8)', () => {
  const t = shipRepo({ ship: 'merge', method: 'rebase' });
  driveToReady(t);
  const j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.equal(j.next.method, 'rebase');
  assert.equal(j.merge.method, 'rebase');
});

test('merge mode: 8/8 with auto-merge on is exit 0 and "auto-merge on: waiting for ..." with the reason from mergeStateStatus (AC-4)', () => {
  const t = mergeReady({ autoMergeRequest: { enabledAt: '2026-11-09T00:00:00Z' }, mergeStateStatus: 'BLOCKED' });
  const r = runCli(t, ['feat', '--json']);
  assert.equal(r.code, 0);
  const j = JSON.parse(r.out);
  assert.equal(j.summary, 'auto-merge on: waiting for branch rules outside the delivery contract (for example a required approval)');
  assert.equal(j.next.step, 'wait-merge');
  assert.deepEqual([j.merge.autoMerge, j.merge.waitingFor], [true, j.next.waitingFor]);
  assert.match(runCli(t, ['feat']).out, /^8\/8 met: auto-merge on: waiting for branch rules/m);
});

test('merge mode: a MERGED PR is the first archive step (retro), exit 0, and the merge object says so (AC-1)', () => {
  const t = mergeReady({ state: 'MERGED' });
  presetArchiveReads(t);
  const r = runCli(t, ['feat', '--json']);
  assert.equal(r.code, 0);
  const j = JSON.parse(r.out);
  assert.deepEqual([j.met, j.summary, j.next.step, j.merge.state], [8, 'merged: archive step retro', 'retro', 'MERGED']);
  assert.match(runCli(t, ['feat']).out, /^8\/8 met: merged: archive step retro$/m);
});

test('merge mode: a PR behind its base is update-branch with the item 5 reason', () => {
  const t = mergeReady({ mergeStateStatus: 'BEHIND' });
  const j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.deepEqual([j.next.step, j.next.number], ['update-branch', 12]);
  assert.match(j.items[4].reason, /behind main/);
});

// ---- carry-over from the readiness review: a PR merged right after enable-auto-merge must still be found

test('carry-over: after an immediate merge the branch no longer finds the PR; it is looked up by head branch among merged PRs and leads to the retro (AC-4, AC-1)', () => {
  const t = mergeReady();
  presetArchiveReads(t);
  const merged = prJson({ state: 'MERGED', headRefOid: head(t.root), body: PR_BODY });
  t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "ship/feat"\n' });
  t.gh.set('pr-list', { stdout: [merged] });
  const j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.deepEqual([j.summary, j.next.step, j.pr.number], ['merged: archive step retro', 'retro', 12]);
  assert.ok(t.gh.calls().some((c) => c[0] === 'pr' && c[1] === 'list' && c.includes('--head') && c.includes('ship/feat') && c.includes('all')), 'the lookup includes merged and closed states');
});

test('carry-over: the head-branch lookup prefers an open PR over an older merged or closed one', () => {
  const t = mergeReady();
  const old = prJson({ number: 3, state: 'MERGED', headRefOid: '0123456789abcdef0123456789abcdef01234567' });
  const open = prJson({ number: 12, headRefOid: head(t.root), body: PR_BODY });
  t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "ship/feat"\n' });
  t.gh.set('pr-list', { stdout: [old, open] });
  assert.equal(collectState(t.root, 'feat', { env: t.env }).pr.number, 12);
  t.gh.set('pr-list', { stdout: [] });
  assert.equal(collectState(t.root, 'feat', { env: t.env }).pr, null, 'no PR at all stays "no pull request yet"');
  t.gh.set('pr-list', { exit: 1, stderr: 'boom\n' });
  assert.equal(collectState(t.root, 'feat', { env: t.env }).items[4].status, 'blocked', 'a lookup error is a blocked item, never a silent none');
});

test('carry-over: once the number is known the PR is read by number, so a changed or deleted branch cannot hide it', () => {
  const t = mergeReady();
  const before = t.gh.calls().length;
  const s = collectState(t.root, 'feat', { env: t.env, prNumber: 12 });
  assert.equal(s.pr.number, 12);
  assert.deepEqual(t.gh.calls().slice(before).find((c) => c[1] === 'view'), ['pr', 'view', '12', '--json', MERGE_FIELDS]);
});

test('carry-over: pr mode with a MERGED PR leads to the archive steps (R-3), plan mode still stops, and plan mode never looks the PR up by branch', () => {
  const t = shipRepo({ ship: 'pr' });
  driveToReady(t);
  presetSetup(t.gh);
  presetArchiveReads(t);
  t.gh.set('pr-view', { stdout: prJson({ state: 'MERGED', headRefOid: head(t.root), body: PR_BODY }) });
  let j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.equal(runCli(t, ['feat']).code, 0);
  assert.deepEqual([j.summary, j.next.step], ['merged: archive step retro', 'retro']);
  assert.match(j.items[4].reason, /PR #12 merged/);
  t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "ship/feat"\n' });
  j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.equal(j.items[4].details.none, true, 'as in 0.4.0: no PR found is open');
  const before = t.gh.calls().length;
  writeFileSync(join(t.root, 'openspec/config.yaml'), 'schema: devkit-lite\nship:\n  devkit-lite: plan\n');
  j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.equal(j.next.step, 'stop-plan-mode');
  assert.ok(!t.gh.calls().slice(before).some((c) => c[1] === 'list'), 'no pr list in plan mode');
});

// Items 6, 7 and 8 through the real collector in merge mode: nothing enables auto-merge over open work.
test('merge mode: an unresolved thread and a failing check, read by the collector, answer / fix-checks and never enable-auto-merge (R-2, AC-3)', () => {
  const answer = mergeReady();
  answer.gh.set('api-graphql', { stdout: conversation({ threads: [thread(false, ann, undefined, 'https://gh/t9')] }) });
  const a = JSON.parse(runCli(answer, ['feat', '--json']).out);
  assert.deepEqual([a.next.step, a.next.threads], ['answer', ['https://gh/t9']]);
  assert.equal(a.items[6].status, 'open');

  const fix = mergeReady();
  fix.gh.set('pr-checks', { exit: 1, stdout: [check('build', 'fail', 'https://ci/1')] });
  const f = JSON.parse(runCli(fix, ['feat', '--json']).out);
  assert.equal(f.next.step, 'fix-checks');
  assert.deepEqual(f.next.failing, [{ name: 'build', link: 'https://ci/1' }]);

  const body = mergeReady({ body: 'nothing here' });
  const b = JSON.parse(runCli(body, ['feat', '--json']).out);
  assert.equal(b.next.step, 'edit-pr-body');

  for (const t of [answer, fix, body]) assert.deepEqual(noMergeCall(t), []);
});

test('merge mode: auto-merge already on with an unresolved thread or a failing check disables it first (R-2, AC-3)', () => {
  const answer = mergeReady(on0());
  answer.gh.set('api-graphql', { stdout: conversation({ threads: [thread(false, ann)] }) });
  assert.deepEqual([JSON.parse(runCli(answer, ['feat', '--json']).out).next.step], ['disable-auto-merge']);
  const fix = mergeReady(on0());
  fix.gh.set('pr-checks', { exit: 1, stdout: [check('build', 'fail')] });
  const n = JSON.parse(runCli(fix, ['feat', '--json']).out).next;
  assert.deepEqual([n.step, n.number], ['disable-auto-merge', 12]);
  for (const t of [answer, fix]) assert.deepEqual(noMergeCall(t), []);
});
function on0() { return { autoMergeRequest: { enabledAt: '2026-11-09T00:00:00Z' } }; }

// ---- merge-setup-at-base: a workflow only the base holds updates the branch, where the rule allows it

const WF_LINE = '.github/workflows/devkit-reviews.yml is not committed; run the GitHub step of /devkit setup to configure it';
const AT_BASE = { ok: false, missing: [WF_LINE], defaultBranch: 'main', atBase: true };
const MUST_MERGE = 'the branch must merge origin/main, which holds .github/workflows/devkit-reviews.yml';

// Invariant: the change phase's setup row gives update-branch for a workflow only the base holds. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-at-base T6 the workflow only on the base gives update-branch with the PR number, before any work (AC-1, AC-6)', () => {
  const n = nextStep(metState({ setup: AT_BASE }));
  assert.deepEqual([n.step, n.number], ['update-branch', 12]);
  assert.match(n.reason, /origin\/main/);
  const early = nextStep(withItem(1, 'open', {}, { setup: AT_BASE, phases: [{ n: 1, open: ['1.1'], gate: null }] }));
  assert.deepEqual([early.step, early.number], ['update-branch', 12]);
});

// Invariant: without an open PR the stop stays and names the base merge. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-at-base T7 no open PR keeps stop-merge-setup and its reason names the base merge (AC-2, AC-4)', () => {
  const cases = {
    'no PR': withItem(5, 'open', { none: true }, { setup: AT_BASE, pr: null }),
    'a CLOSED PR': metState({ setup: AT_BASE, pr: prOf({ state: 'CLOSED' }) }),
  };
  for (const [label, s] of Object.entries(cases)) {
    const n = nextStep(s);
    assert.equal(n.step, 'stop-merge-setup', label);
    assert.deepEqual(n.missing, [WF_LINE], label);
    assert.ok(n.reason.endsWith(`; ${MUST_MERGE}`), `${label}: ${n.reason}`);
  }
  const plain = nextStep(withItem(5, 'open', { none: true }, { setup: { ...AT_BASE, atBase: undefined }, pr: null }));
  assert.equal(plain.step, 'stop-merge-setup');
  assert.doesNotMatch(plain.reason, /must merge/);
});

// Invariant: a train project never gets update-branch (ADR 0022 decision 2). Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-at-base T8 a train project keeps the stop with the base-merge reason (AC-4, D-2)', () => {
  const n = nextStep(metState({ setup: AT_BASE, train: { left: null, onTrain: null } }));
  assert.equal(n.step, 'stop-merge-setup');
  assert.ok(n.reason.endsWith(`; ${MUST_MERGE}`), n.reason);
});

// Invariant: update-branch only on a PR the local head holds, with nothing uncommitted and no conflict (D-4). Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-at-base T10 a local head ahead, an uncommitted file or a conflict keeps the stop (AC-1, D-4)', () => {
  const cases = {
    ahead: withItem(5, 'open', { ahead: true }, { setup: AT_BASE }),
    uncommitted: withItem(5, 'open', { uncommitted: ['openspec/changes/feat/x.md'] }, { setup: AT_BASE }),
    conflict: withItem(5, 'blocked', { conflict: true }, { setup: AT_BASE }),
  };
  for (const [label, s] of Object.entries(cases)) {
    const n = nextStep(s);
    assert.equal(n.step, 'stop-merge-setup', label);
    assert.ok(n.reason.endsWith(`; ${MUST_MERGE}`), `${label}: ${n.reason}`);
  }
  const control = nextStep(withItem(5, 'open', { behind: true }, { setup: AT_BASE }));
  assert.deepEqual([control.step, control.number], ['update-branch', 12]);
});

// A merge-mode repository whose workflow only origin/main holds: the branch commit drops it, `base` says where origin/main stands.
// base: 'file' (origin/main holds the workflow), 'none' (no origin/main ref), 'branch' (origin/main at the branch head, without the file).
function atBaseRepo({ base = 'file', pr = true } = {}) {
  const t = shipRepo({ ship: 'merge' });
  if (base === 'file') git(t.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(t.root, 'rm', '-q', '.github/workflows/devkit-reviews.yml');
  commitAll(t.root, 'drop the workflow');
  if (base === 'branch') git(t.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  if (pr) t.gh.set('pr-view', { stdout: prJson({ headRefOid: head(t.root), body: PR_BODY }) });
  t.gh.set('pr-checks', { stdout: [check('build', 'pass')] });
  t.gh.set('api-graphql', { stdout: conversation({}) });
  return t;
}

// Invariant: the collector reads the base locally and the CLI reports update-branch with the two-key setup object. Layer: collectState and the CLI, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-at-base T11 through the collector and the CLI: update-branch, and the stop in the cases that keep it (AC-1, AC-3, AC-4, AC-6)', () => {
  const t = atBaseRepo();
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.equal(s.setup.atBase, true);
  const n = nextStep(s);
  assert.deepEqual([n.step, n.number], ['update-branch', 12]);
  const j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.deepEqual([j.next.step, j.next.number], ['update-branch', 12]);
  assert.deepEqual(j.merge.setup, { ok: false, missing: [WF_LINE] });
  assert.match(runCli(t, ['feat']).out, /^next: update-branch PR #12$/m);
  assert.deepEqual(noMergeCall(t), []);
  for (const base of ['none', 'branch']) {
    const u = atBaseRepo({ base });
    const m = nextStep(collectState(u.root, 'feat', { env: u.env }));
    assert.equal(m.step, 'stop-merge-setup', base);
    assert.doesNotMatch(m.reason, /must merge/, base);
  }
  const v = atBaseRepo({ pr: false });
  const stop = nextStep(collectState(v.root, 'feat', { env: v.env }));
  assert.equal(stop.step, 'stop-merge-setup');
  const human = runCli(v, ['feat']);
  assert.equal(human.code, 2, human.out + human.err);
  assert.ok(human.out.split('\n').some((l) => l.startsWith('next: stop-merge-setup: ') && l.endsWith(MUST_MERGE)), human.out);
});

// Invariant: --watch waits at stop-merge-setup only; update-branch starts no watch. Layer: the CLI's --watch, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-at-base T13 --watch with a check pending at update-branch starts no gh pr checks --watch (AC-1)', () => {
  const t = atBaseRepo();
  t.gh.set('pr-checks', { exit: 8, stdout: [check('build', 'pass'), check('e2e', 'pending')] });
  const j = JSON.parse(runCli(t, ['feat', '--json', '--watch=1']).out);
  assert.equal(j.next.step, 'update-branch');
  assert.deepEqual(t.gh.calls().filter((c) => c.includes('--watch')), []);
});

// ---- merge-setup-release-note: a change with a release note assigns its release where the base alone holds the workflow

const UNASSIGNED = { kind: 'unassigned', paths: [], current: false, base: 'main', citations: { cited: [], unlanded: [] }, adrs: [], reassign: [] };
const noted = (over = {}) => ({ applies: true, noted: true, base: 'main', file: REL_FILE, state: { ...UNASSIGNED, ...over } });

// noteShip's repository with origin/main ahead of the branch and holding the workflow the branch lacks: the workflow leaves main, the
// branch merges main, the workflow comes back on main and origin/main moves there. The pull request is open at the branch's head.
function behindRepo() {
  const t = noteShip();
  git(t.root, 'switch', '-q', 'main');
  git(t.root, 'rm', '-q', '.github/workflows/devkit-reviews.yml');
  commitAll(t.root, 'drop the workflow on main');
  git(t.root, 'switch', '-q', 'ship/feat');
  git(t.root, 'merge', '-q', '--no-edit', 'main');
  git(t.root, 'switch', '-q', 'main');
  put(t.root, { '.github/workflows/devkit-reviews.yml': 'name: devkit-reviews\n' });
  commitAll(t.root, 'the workflow again on main');
  git(t.root, 'update-ref', 'refs/remotes/origin/main', 'main');
  git(t.root, 'switch', '-q', 'ship/feat');
  setPrHead(t);
  t.gh.set('pr-checks', { stdout: [check('build', 'pass')] });
  t.gh.set('api-graphql', { stdout: conversation({}) });
  return t;
}
// Takes the steps of driveToReady and `push` (what is uncommitted is committed, then the pull request moves to the local head) until `last`;
// any other step, a stop or `blocked` fails the test. Returns the steps taken, the last answer and its state.
function walkTo(t, last) {
  const taken = [];
  for (let i = 0; i < 30; i++) {
    const state = collectState(t.root, 'feat', { env: t.env });
    const n = nextStep(state);
    taken.push(n.step);
    if (n.step === last) return { taken, n, state };
    assert.ok(!n.step.startsWith('stop-') && n.step !== 'blocked', `${n.step}: ${n.reason}`);
    switch (n.step) {
      case 'implement': put(t.root, { [`src/phase${n.phase}.ts`]: `export const p = ${n.phase};\n` }); tick(t.root, ...state.phases.find((p) => p.n === n.phase).open); break;
      case 'gate': tick(t.root, n.task); break;
      case 'commit': commitAll(t.root, 'code'); break;
      case 'review': reviewAt(t.root, n.reviewers); break;
      case 'verify': fullEvidence(t.root, t.env); break;
      case 'push': if (git(t.root, 'status', '--porcelain')) commitAll(t.root, 'ship'); setPrHead(t); break;
      default: assert.fail(`unexpected step ${n.step} after ${taken.join(', ')}: ${n.reason}`);
    }
  }
  return assert.fail(`no ${last} in ${taken.join(', ')}`);
}

// Invariant: a noted change's assign-release, with the fields of the other assign-release rows, comes before any wait or merge. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T1 the workflow only on the base gives a noted change assign-release at the place of row N5, before any wait or merge (AC-1)', () => {
  const over = { setup: AT_BASE, release: noted() };
  const n = nextStep(metState(over));
  assert.deepEqual([n.step, n.number, n.base, n.branch], ['assign-release', 12, 'main', 'ship/feat']);
  assert.deepEqual(n.command, STEP_COMMAND);
  assert.equal('conflict' in n, false);
  assert.match(n.reason, /origin\/main/);
  assert.match(n.reason, /PR #12/);
  const cases = {
    'a release assigned on an earlier base': metState({ setup: AT_BASE, release: noted({ kind: 'assigned' }) }),
    'a check pending': withItem(6, 'open', { pending: [check('e2e', 'pending')] }, over),
    'a release current': metState({ setup: AT_BASE, release: noted({ kind: 'assigned', current: true }) }),
  };
  for (const [label, s] of Object.entries(cases)) {
    const m = nextStep(s);
    assert.equal(m.step, 'assign-release', label);
    assert.match(m.reason, /origin\/main/, label);
  }
});

// Invariant: with no open PR or with a conflict a noted change keeps the stop. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T2 no open PR or a conflict keeps the stop for a noted change (AC-2)', () => {
  const over = { setup: AT_BASE, release: noted() };
  const cases = {
    'no PR': withItem(5, 'open', { none: true }, { ...over, pr: null }),
    'a CLOSED PR': metState({ ...over, pr: prOf({ state: 'CLOSED' }) }),
    'a conflict': withItem(5, 'blocked', { conflict: true }, over),
  };
  for (const [label, s] of Object.entries(cases)) {
    const n = nextStep(s);
    assert.equal(n.step, 'stop-merge-setup', label);
    assert.deepEqual(n.missing, [WF_LINE], label);
    assert.ok(n.reason.endsWith(`; ${MUST_MERGE}`), `${label}: ${n.reason}`);
  }
});

// Invariant: a train project never gets assign-release. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T3 a train project keeps the stop for a noted change (AC-2)', () => {
  const n = nextStep(metState({ setup: AT_BASE, release: noted(), train: { left: null, onTrain: null } }));
  assert.equal(n.step, 'stop-merge-setup');
  assert.ok(n.reason.endsWith(`; ${MUST_MERGE}`), n.reason);
});

// Invariant: a release state the release rows block keeps the stop. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T4 a release the release rows block keeps the stop (AC-2)', () => {
  const cases = {
    error: noted({ kind: 'error', error: 'cannot compute the release: origin/main is missing; git fetch origin main' }),
    hand: noted({ kind: 'hand', paths: [REL_FILE] }),
    'a cited ADR not landed': noted({ citations: { cited: ['other'], unlanded: ['other'] } }),
  };
  for (const [label, release] of Object.entries(cases)) {
    const n = nextStep(metState({ setup: AT_BASE, release }));
    assert.equal(n.step, 'stop-merge-setup', label);
    assert.ok(n.reason.endsWith(`; ${MUST_MERGE}`), `${label}: ${n.reason}`);
  }
});

// Invariant: a change with no release note still gets update-branch. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T5 a change with no release note still gets update-branch (AC-3)', () => {
  const cases = {
    'no release step': { applies: false },
    'no note': { applies: true, noted: false, base: 'main', noRelease: null },
  };
  for (const [label, release] of Object.entries(cases)) {
    const n = nextStep(metState({ setup: AT_BASE, release }));
    assert.deepEqual([n.step, n.number], ['update-branch', 12], label);
  }
  const dirty = nextStep(metState({ setup: AT_BASE, release: { applies: false }, dirty: ['src/a.ts'] }));
  assert.deepEqual([dirty.step, dirty.number], ['update-branch', 12], 'a file uncommitted outside openspec/');
});

// Invariant: a delivered change has no release rule, so the workflow missing on the branch keeps the stop and no release step (AC-1).
// Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('delivered-change-release-asked-again AC-1 merge setup: a change with no release rule whose one missing fact is the workflow gets stop-merge-setup, not assign-release', () => {
  const release = { applies: false, delivered: true };
  const n = nextStep(metState({ setup: { ...AT_BASE, atBase: false }, release }));
  assert.deepEqual([n.step, n.missing], ['stop-merge-setup', [WF_LINE]], n.reason);
  // With the workflow on the base, where a noted change is assigned, the open pull request is only updated.
  const update = nextStep(metState({ setup: AT_BASE, release }));
  assert.deepEqual([update.step, update.number], ['update-branch', 12], update.reason);
});

// Invariant: on a branch behind its base the collector's noted state reaches the same answers through the CLI. Layer: collectState and the CLI, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T6 through the collector and the CLI on a branch behind its base: assign-release, and the stop for a line edited by hand (AC-1, AC-2)', () => {
  const t = behindRepo();
  const { n, state } = walkTo(t, 'assign-release');
  assert.equal(state.setup.atBase, true);
  assert.equal(state.release.state.kind, 'unassigned');
  assert.deepEqual([n.step, n.number], ['assign-release', 12]);
  assert.deepEqual(n.command, STEP_COMMAND);
  const j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.equal(j.next.step, 'assign-release');
  assert.deepEqual(j.merge.setup, { ok: false, missing: [WF_LINE] });
  assert.deepEqual(noMergeCall(t), []);
  const u = behindRepo();
  walkTo(u, 'assign-release');
  const file = join(u.root, REL_FILE);
  const json = JSON.parse(readFileSync(file, 'utf8'));
  json.version = '1.0.7';
  writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`);
  commitAll(u.root, 'hand');
  setPrHead(u);
  const stop = nextStep(collectState(u.root, 'feat', { env: u.env }));
  assert.equal(stop.step, 'stop-merge-setup');
  assert.ok(stop.reason.endsWith(`; ${MUST_MERGE}`), stop.reason);
  assert.equal(runCli(u, ['feat']).code, 2);
});

// Invariant: without the workflow on the base a noted change still stops, with no base merge named. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T7 a base without the workflow keeps the stop for a noted change (AC-1)', () => {
  const n = nextStep(metState({ setup: { ...AT_BASE, atBase: undefined }, release: noted() }));
  assert.equal(n.step, 'stop-merge-setup');
  assert.deepEqual(n.missing, [WF_LINE]);
  assert.doesNotMatch(n.reason, /must merge/);
});

// Invariant: a head ahead or an uncommitted file is cleared by the work, commit and push rows, not stopped at the setup row, and a missing review or
// evidence row comes before assign-release (D-10). Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T8 a head ahead or an uncommitted file no longer stops a noted change at the setup row: the work, commit and push rows come first (AC-1, AC-2)', () => {
  const over = { setup: AT_BASE, release: noted() };
  const cases = {
    'phase 1 open': [withItem(1, 'open', {}, { ...over, phases: [{ n: 1, open: ['1.1'], gate: null }] }), 'implement'],
    'a local head ahead': [withItem(5, 'open', { ahead: true }, over), 'push'],
    'uncommitted in the change folder': [withItem(5, 'open', { uncommitted: ['openspec/changes/feat/x.md'] }, over), 'push'],
    'uncommitted outside openspec/': [metState({ ...over, dirty: ['src/a.ts'] }), 'commit'],
    'evidence missing': [withItem(4, 'open', { ids: ['AC-1'], missing: ['AC-1'] }, over), 'verify'],
    'a review missing': [withItem(2, 'open', { missing: ['code-quality-reviewer'] }, over), 'review'],
  };
  for (const [label, [s, step]] of Object.entries(cases)) assert.equal(nextStep(s).step, step, label);
});

// Invariant: the step carries the release's own base, whatever its name. Layer: nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T9 a noted change on a base other than main gets that base in the step (AC-1)', () => {
  const n = nextStep(metState({ setup: { ...AT_BASE, defaultBranch: 'master' }, release: { ...noted(), base: 'master' } }));
  assert.deepEqual([n.step, n.base], ['assign-release', 'master']);
  assert.deepEqual(n.command, [...STEP_COMMAND.slice(0, 4), 'master', '--json']);
  assert.match(n.reason, /origin\/master/);
});

// Invariant: the step's command merges the base that holds the workflow, and no other release step or stop follows it up to the merge. Layer: collectState, nextStep and release-merge.mjs --assign, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T10 the walk on a branch behind its base: commit and push, then assign-release, whose command brings the workflow, and the walk ends at enable-auto-merge (AC-1)', () => {
  const t = behindRepo();
  assert.notEqual(git(t.root, 'merge-base', 'origin/main', 'HEAD'), git(t.root, 'rev-parse', 'origin/main'));
  const first = walkTo(t, 'assign-release');
  assert.ok(first.taken.includes('commit'), first.taken.join(', '));
  assert.ok(first.taken.includes('push'), first.taken.join(', '));
  assert.match(first.n.reason, /origin\/main/);
  const r = spawnNodeSync(process.execPath, first.n.command.slice(1), { cwd: t.root, encoding: 'utf8', env: t.env });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(git(t.root, 'ls-tree', '--name-only', 'HEAD', '.github/workflows/devkit-reviews.yml'), '.github/workflows/devkit-reviews.yml');
  assert.equal(git(t.root, 'merge-base', 'origin/main', 'HEAD'), git(t.root, 'rev-parse', 'origin/main'));
  setPrHead(t);
  const after = collectState(t.root, 'feat', { env: t.env });
  assert.equal(after.setup.ok, true);
  assert.ok(!['assign-release', 'stop-merge-setup'].includes(nextStep(after).step), nextStep(after).step);
  walkTo(t, 'enable-auto-merge');
});

// Invariant: a cited ADR keeps the stop only while it has not landed on the base, its citation wrapped over two lines too. Layer: collectState and
// nextStep, change phase. Suite: deliver-check-merge-mode.
test('merge-setup-release-note T11 a wrapped citation of an ADR not landed keeps the stop at the setup row, and of a landed one does not (AC-1, AC-2)', () => {
  // The citation is built from parts so that no scan of this repository reads one in this file.
  const wrapped = `> See ${['AD', 'R'].join('')}\n> [other].\n`;
  const citing = ({ landed }) => {
    const t = behindRepo();
    if (landed) {
      git(t.root, 'switch', '-q', 'main');
      put(t.root, { 'docs/adr/0007-other.md': '# Other\n' });
      commitAll(t.root, 'the cited record on main');
      git(t.root, 'update-ref', 'refs/remotes/origin/main', 'main');
      git(t.root, 'switch', '-q', 'ship/feat');
    }
    put(t.root, { 'docs/y.md': wrapped });
    commitAll(t.root, 'cite');
    setPrHead(t);
    return t;
  };
  const stopped = walkTo(citing({ landed: false }), 'stop-merge-setup');
  assert.deepEqual(stopped.taken, ['stop-merge-setup']);
  assert.deepEqual(stopped.state.release.state.citations, { cited: ['other'], unlanded: ['other'] });
  assert.ok(stopped.n.reason.endsWith(`; ${MUST_MERGE}`), stopped.n.reason);
  const gone = walkTo(citing({ landed: true }), 'assign-release');
  assert.deepEqual(gone.state.release.state.citations, { cited: ['other'], unlanded: [] });
});

// ---------------------------------------------------------------- jira-entry-followups: the round marks the Commit line from git (AC-1, AC-2)

const ROUND_CLI = join(here, '..', '..', 'core', 'skills', 'review-change', 'scripts', 'review-round.mjs');
const treeFiles = () => ({
  changes: { feat: { 'tasks.md': '- [x] 1.1 a\n', 'evidence.md': 'e\n', 'design.md': 'd\n' } },
  files: { 'src/a.ts': 'a\n', 'src/b.ts': 'b\n', 'src/old.ts': 'o\n', '.claude/settings.json': '{}\n' },
});
const treeRepoOf = () => gitRepo(treeFiles());

test('jira-entry-followups AC-1 the round\'s tree rule is the delivery check\'s', () => {
  const trees = {
    clean: [() => {}, []],
    'only openspec files': [(r) => put(r, { 'openspec/changes/feat/evidence.md': 'e2\n', 'openspec/changes/feat/design.md': 'd2\n', 'openspec/changes/feat/notes.md': 'new\n' }), []],
    'every path that counts': [(r) => {
      put(r, { 'src/a.ts': 'a2\n', 'src/b.ts': 'b2\n', 'src/new.ts': 'n\n', '.claude/settings.json': '{"x":1}\n', 'openspec/changes/feat/evidence.md': 'e2\n' });
      git(r, 'add', 'src/b.ts');
      git(r, 'mv', 'src/old.ts', 'openspec/moved.md');
    }, ['.claude/settings.json', 'src/a.ts', 'src/b.ts', 'src/new.ts', 'src/old.ts']],
    'an untracked path under .claude/ alone': [(r) => put(r, { '.claude/worktrees/x/a.txt': 'x\n' }), []],
  };
  for (const [label, [edit, expected]] of Object.entries(trees)) {
    const root = treeRepoOf();
    edit(root);
    const round = treeState(root);
    const check = gitFacts(root);
    assert.deepEqual(round.dirty, check.dirty, label);
    assert.equal(round.head, check.head, label);
    assert.deepEqual([...round.dirty].sort(), expected, `${label}: not a vacuous match`);
  }
});

// The session's part and the agents path of one round, as the review skill says: tree, then outcomes, then each
// verdict file written as its writer prompt says. Returns what the checks below read.
function agentsRound(root) {
  const dir = tmpFolder('devkit-deliver-round-');
  let n = 0;
  const run = (sub, input, expected = 0) => {
    const file = join(dir, `in-${n += 1}.json`);
    writeFileSync(file, JSON.stringify(input));
    const r = spawnNodeSync(process.execPath, [ROUND_CLI, sub, '--input', file], { encoding: 'utf8' });
    assert.equal(r.status, expected, `${sub}: ${r.stderr}`);
    return r.stdout ? JSON.parse(r.stdout) : null;
  };
  const { head: sha, dirty } = run('tree', { root });
  const bench = ['code-quality-reviewer', 'test-coverage-reviewer'].map((reviewer) => ({ reviewer, previous: null, range: null }));
  const args = { change: 'feat', changeDir: 'openspec/changes/feat', round: 1, path: 'agents', range: 'main..HEAD', structural: 'PASS', preamble: '', bench, head: sha, dirty };
  const stage1 = Object.fromEntries(bench.map(({ reviewer }) => [reviewer, { declined: false, commit: sha, heading: `## ${reviewer} - feat`, read: ['src/a.ts'], notRead: [], findings: [], sections: 'Looks right.' }]));
  const { outcomes, jobs } = run('outcomes', { args, stage1, votes: {} });
  const line2 = jobs.map((j) => /^line 2: (.*)$/m.exec(j.prompt)[1]);
  const checked = jobs.map((job, i) => {
    const o = outcomes[i];
    const verdict = /^line 1: exactly (Verdict: \w+)/m.exec(job.prompt)[1];
    const path = /^Write your verdict file (\S+), overwriting/m.exec(job.prompt)[1];
    put(root, { [path]: `${verdict}\n${line2[i]}\n\n${o.heading}\n\n### Findings\n${o.lines.join('\n')}\n\n${o.sections}\n` });
    return run('check-file', { file: join(root, path), outcome: o });
  });
  return { sha, dirty, line2, checked };
}

test('jira-entry-followups AC-1 a round with only openspec files uncommitted writes plain Commit lines that deliver-check reads as current', () => {
  const root = treeRepoOf();
  put(root, { 'openspec/changes/feat/evidence.md': 'e2\n', 'openspec/changes/feat/design.md': 'd2\n' });
  const round = agentsRound(root);
  assert.deepEqual(round.dirty, []);
  assert.deepEqual(round.line2, [`Commit: ${round.sha}`, `Commit: ${round.sha}`]);
  assert.deepEqual(round.checked, [{ ok: true }, { ok: true }], 'check-file passes on the files as the prompt says');
  const it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'met', it.reason);
  assert.deepEqual(it.details, { stale: [], rejected: [], missing: [] });
});

test('jira-entry-followups AC-2 a round with a product file uncommitted writes the marker and deliver-check lists it stale', () => {
  const root = treeRepoOf();
  put(root, { 'src/a.ts': 'wip\n', 'openspec/changes/feat/evidence.md': 'e2\n' });
  const round = agentsRound(root);
  assert.deepEqual(round.dirty, ['src/a.ts']);
  assert.deepEqual(round.line2, [`Commit: ${round.sha} (uncommitted changes)`, `Commit: ${round.sha} (uncommitted changes)`]);
  assert.deepEqual(round.checked, [{ ok: true }, { ok: true }], 'check-file expects that line');
  const it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.stale, ['code-quality-reviewer', 'test-coverage-reviewer']);
  assert.match(it.reason, new RegExp(`stale code-quality-reviewer \\(${round.sha.slice(0, 7)} was recorded with uncommitted changes\\)`));
});

// Invariant: a noted change whose pull request head is not in local history has item 5 blocked, so it keeps the stop at the setup row and
// never takes the release step. Layer: collectState and nextStep, change phase. Suite: deliver-check-merge-mode.
test('citation-scan-oversized-file AC-9 a noted change whose pull request head is not in local history keeps stop-merge-setup', () => {
  const t = behindRepo();
  walkTo(t, 'assign-release');
  setPrHead(t, { headRefOid: 'f'.repeat(40) });
  const n = nextStep(collectState(t.root, 'feat', { env: t.env }));
  assert.deepEqual([n.step, n.missing], ['stop-merge-setup', [WF_LINE]], n.reason);
  assert.ok(n.reason.endsWith(MUST_MERGE), n.reason);
});
