// node scripts/test-suite.mjs plugins/openspec/hooks/delivery-models-rows.test.mjs
// delivery-models.test.mjs, part 1 of 3 (fast-suite D-6): its sections "P1 deliverySettings" to "the workflow template (D-7)", lines 1 to 1336 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in delivery-models-fixtures.mjs.
// The header of the file before the split: delivery-models: the delivery model is chosen per project (two-prs, trunk, trunk-auto).
// Tests of the settings reader, the model next to `ship:` and opening a change (design D-1, D-3, D-14).
// Every scenario runs on real Git in a temporary folder; the env blanks every branch variable, as a pull-request run on CI sets them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { git, put, commitAll, SET, TWO_PRS, BODY, REVIEWS, prove, scenario, roundRepo } from './test-fixtures.mjs';
import * as guard from './guard.mjs';
import * as deliver from './deliver-check.mjs';
import { makeGh } from './merge-setup.mjs';
import { main, render, readDevkitSettings, MESSAGES, exitCodeOf, ATTRIBUTION_ASK } from './change-loop.mjs';
import { deliveryStep, actorOf } from './delivery-row.mjs';
import { collectFlow, reasonText } from './flow-check.mjs';
import {
  cleanEnv, project, withTestBranch, CHECK, SHA, itemOf, TEST_PR, SUPPORT, NO_RESOLUTION, OWN, PENDING, verdictAt, OPEN_FINDING, twoState, withTwo,
  HERE, decideRow, sayOf, eventFile, ON_MAIN, ci, TWO_PRS_LINE, pushBranch, NOT_DEFAULT,
} from './delivery-models-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

function configRepo(text) {
  const root = tmpFolder('devkit-delivery-models-cfg-');
  mkdirSync(join(root, 'openspec'), { recursive: true });
  if (text !== null) writeFileSync(join(root, 'openspec', 'config.yaml'), text);
  return root;
}

const { ShipConfigError, shipConfig } = deliver;
const parseDevkitBlock = (text) => guard.parseDevkitBlock(text);
const deliverySettings = (block) => guard.deliverySettings(block);
const readDeliverySettings = (root) => guard.readDeliverySettings(root);
const deliveryConfig = (root, schema) => deliver.deliveryConfig(root, schema);

const settingsOf = (text) => deliverySettings(parseDevkitBlock(text));

// ---------------------------------------------------------------- P1 deliverySettings

test('delivery-models config: no devkit block gives no model and no problem', () => {
  for (const text of ['', 'schema: devkit\n', 'devkit:\n', 'devkit:\n  driver: claude\n', 'devkit:\n  delivery:\n']) {
    assert.deepEqual(settingsOf(text), { model: null, base: null, testBranch: null, problems: [] }, JSON.stringify(text));
  }
});

test('delivery-models config: trunk is a model with no names', () => {
  assert.deepEqual(settingsOf('devkit:\n  delivery:\n    model: trunk\n'), { model: 'trunk', base: null, testBranch: null, problems: [] });
});

test('delivery-models config: trunk-auto is a model with no names', () => {
  assert.deepEqual(settingsOf('devkit:\n  delivery:\n    model: trunk-auto\n'), { model: 'trunk-auto', base: null, testBranch: null, problems: [] });
});

test('delivery-models config: two-prs with both names is that model with both names', () => {
  assert.deepEqual(settingsOf(TWO_PRS), { model: 'two-prs', base: 'main', testBranch: 'develop', problems: [] });
});

test('delivery-models config: an unknown model is a problem naming it', () => {
  assert.deepEqual(settingsOf('devkit:\n  delivery:\n    model: three-prs\n').problems, [{ kind: 'unknown', setting: 'delivery-model', value: 'three-prs' }]);
});

test('delivery-models config: two-prs without base is a missing delivery-base', () => {
  assert.deepEqual(settingsOf('devkit:\n  delivery:\n    model: two-prs\n    test_branch: develop\n').problems, [{ kind: 'missing', setting: 'delivery-base' }]);
});

test('delivery-models config: two-prs without test_branch is a missing delivery-test-branch', () => {
  assert.deepEqual(settingsOf('devkit:\n  delivery:\n    model: two-prs\n    base: main\n').problems, [{ kind: 'missing', setting: 'delivery-test-branch' }]);
});

test('delivery-models config: two-prs with the same name twice is an unknown delivery-test-branch', () => {
  assert.deepEqual(settingsOf('devkit:\n  delivery:\n    model: two-prs\n    base: main\n    test_branch: main\n').problems, [{ kind: 'unknown', setting: 'delivery-test-branch', value: 'main' }]);
});

test('delivery-models config: names under trunk are ignored', () => {
  const s = settingsOf('devkit:\n  delivery:\n    model: trunk\n    base: main\n    test_branch: main\n');
  assert.deepEqual(s, { model: 'trunk', base: null, testBranch: null, problems: [] });
});

test('delivery-models config: quoted values and trailing comments are read as the other settings are', () => {
  const s = settingsOf('devkit:   # the settings\n  delivery:   # how a change is delivered\n    model: "two-prs"   # two pull requests\n    base: \'master\'  # default branch\n    test_branch: develop # QA\n');
  assert.deepEqual(s, { model: 'two-prs', base: 'master', testBranch: 'develop', problems: [] });
});

test('delivery-models config: an empty value is unset', () => {
  assert.deepEqual(settingsOf('devkit:\n  delivery:\n    model:\n').model, null);
  assert.deepEqual(settingsOf('devkit:\n  delivery:\n    model: two-prs\n    base:\n    test_branch: develop\n').problems, [{ kind: 'missing', setting: 'delivery-base' }]);
});

test('delivery-models config: nested keys never set driver or language', () => {
  const block = parseDevkitBlock('devkit:\n  delivery:\n    model: trunk\n    driver: robot\n    language: fr\n  driver: script\n  language: en-GB\n');
  assert.equal(block.driver, 'script');
  assert.equal(block.language, 'en-GB');
  assert.equal(parseDevkitBlock('devkit:\n  delivery:\n    driver: robot\n').driver, undefined);
});

// Invariant: a CRLF config gives the block its LF twin gives. Layer: guard parseDevkitBlock. Suite: delivery-models.
test('delivery-models config: a CRLF block is read as its LF twin', () => {
  const lf = 'schema: devkit\ndevkit:\n  language: en\n  driver: claude\n  release_tag: package.json\n  delivery:\n    model: two-prs\n    base: main\n    test_branch: develop\nship:\n  devkit: pr\n';
  const crlf = parseDevkitBlock(lf.replace(/\n/g, '\r\n'));
  assert.deepEqual(crlf, parseDevkitBlock(lf));
  assert.deepEqual([crlf.language, crlf.driver, crlf.release_tag, crlf.delivery.model], ['en', 'claude', 'package.json', 'two-prs']);
});

test('delivery-models config: the block keeps the budget at its own level, never one nested under delivery', () => {
  assert.equal(parseDevkitBlock('devkit:\n  budget: 500000\n  delivery:\n    model: trunk\n').budget, '500000');
  assert.equal(parseDevkitBlock('devkit:\n  delivery:\n    budget: 7\n').budget, undefined);
});

test('delivery-models config: readDeliverySettings reads the file and answers no model without one', () => {
  assert.equal(readDeliverySettings(configRepo(TWO_PRS)).model, 'two-prs');
  assert.deepEqual(readDeliverySettings(configRepo(null)), { model: null, base: null, testBranch: null, problems: [] });
});

// ---------------------------------------------------------------- P2 deliveryConfig

const deliveryOf = (config, schema = 'devkit') => deliveryConfig(configRepo(config), schema);

test('delivery-models config: no model gives the ship entry of the schema, as shipConfig does', () => {
  for (const mode of ['plan', 'pr', 'merge']) {
    const text = `schema: devkit\nship:\n  devkit: ${mode}\n`;
    const d = deliveryOf(text);
    assert.deepEqual([d.model, d.ship, d.mergeMethod], [null, mode, 'squash'], mode);
    assert.equal(d.ship, shipConfig(configRepo(text), 'devkit').ship);
  }
  assert.equal(deliveryOf('schema: devkit\n').ship, 'plan');
});

test('delivery-models config: trunk alone is pr', () => {
  const d = deliveryOf('devkit:\n  delivery:\n    model: trunk\n');
  assert.deepEqual([d.model, d.ship], ['trunk', 'pr']);
});

test('delivery-models config: trunk-auto alone is merge', () => {
  const d = deliveryOf('devkit:\n  delivery:\n    model: trunk-auto\n');
  assert.deepEqual([d.model, d.ship], ['trunk-auto', 'merge']);
});

test('delivery-models config: two-prs alone is pr, with the model and both names', () => {
  const d = deliveryOf(TWO_PRS);
  assert.deepEqual([d.model, d.ship, d.base, d.testBranch], ['two-prs', 'pr', 'main', 'develop']);
});

test('delivery-models config: trunk with a ship entry of pr agrees', () => {
  assert.equal(deliveryOf('devkit:\n  delivery:\n    model: trunk\nship:\n  devkit: pr\n').ship, 'pr');
});

test('delivery-models config: trunk-auto with a ship entry of merge agrees', () => {
  assert.equal(deliveryOf('devkit:\n  delivery:\n    model: trunk-auto\nship:\n  devkit: merge\n').ship, 'merge');
});

test('delivery-models config: trunk with a ship entry of merge disagrees', () => {
  assert.throws(() => deliveryOf('devkit:\n  delivery:\n    model: trunk\nship:\n  devkit: merge\n'), (e) => e instanceof ShipConfigError && /ship\.devkit/.test(e.message) && /merge/.test(e.message) && /trunk/.test(e.message));
});

test('delivery-models config: trunk-auto with a ship entry of pr disagrees', () => {
  assert.throws(() => deliveryOf('devkit:\n  delivery:\n    model: trunk-auto\nship:\n  devkit: pr\n'), (e) => e instanceof ShipConfigError && /ship\.devkit/.test(e.message) && /pr/.test(e.message) && /trunk-auto/.test(e.message));
});

test('delivery-models config: two-prs with any ship entry disagrees', () => {
  for (const mode of ['plan', 'pr', 'merge']) {
    assert.throws(() => deliveryOf(`${TWO_PRS}ship:\n  devkit: ${mode}\n`), (e) => e instanceof ShipConfigError && /ship\.devkit/.test(e.message) && /two-prs/.test(e.message), mode);
  }
});

test('delivery-models config: a ship entry of plan disagrees with trunk and trunk-auto', () => {
  for (const model of ['trunk', 'trunk-auto']) {
    assert.throws(() => deliveryOf(`devkit:\n  delivery:\n    model: ${model}\nship:\n  devkit: plan\n`), ShipConfigError, model);
  }
});

test('delivery-models config: a settings problem is a ShipConfigError', () => {
  assert.throws(() => deliveryOf('devkit:\n  delivery:\n    model: three-prs\n'), (e) => e instanceof ShipConfigError && /three-prs/.test(e.message));
  assert.throws(() => deliveryOf('devkit:\n  delivery:\n    model: two-prs\n    base: main\n'), (e) => e instanceof ShipConfigError && /test.branch/.test(e.message));
});

test('delivery-models config: merge_method is still validated and read', () => {
  assert.equal(deliveryOf('devkit:\n  delivery:\n    model: trunk-auto\nmerge_method: rebase\n').mergeMethod, 'rebase');
  assert.throws(() => deliveryOf('devkit:\n  delivery:\n    model: trunk\nmerge_method: fast\n'), ShipConfigError);
});

// ---------------------------------------------------------------- P10 opening and the setting replies

const body = (r) => JSON.parse(r.stdout);
const openRun = (cwd, id, { lang = 'en' } = {}) => main(['open', id, '--script', 'devkit', '--why', 'doubt', '--lang', lang], { cwd, env: cleanEnv, stdin: 'Add a thing\n' });
const startRun = (cwd, text, { lang = 'en' } = {}) => main(['start', '--lang', lang], { cwd, env: cleanEnv, stdin: text });
const worktreeOf = (t, id) => join(t.main, '.claude', 'worktrees', id);

test('delivery-models open: a two-prs change starts from origin/<base>', () => {
  const t = withTestBranch(project(TWO_PRS));
  const r = openRun(t.main, 'add-export');
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const b = JSON.parse(r.stdout.split('\n').slice(1).join('\n'));
  assert.deepEqual([b.branch, b.base], ['add-export', 'origin/main']);
  assert.equal(git(worktreeOf(t, 'add-export'), 'rev-parse', 'HEAD^'), git(t.main, 'rev-parse', 'origin/main'), 'the new HEAD\'s parent is origin/main: the claim commit sits on the base tip');
  assert.equal(guard.spawnGit(['-C', worktreeOf(t, 'add-export'), 'merge-base', '--is-ancestor', 'origin/main', 'HEAD']).status, 0, 'origin/main is an ancestor of HEAD');
});

test('delivery-models open: a missing test branch on the remote creates nothing', () => {
  const t = project(TWO_PRS);
  const r = openRun(t.main, 'add-export');
  assert.equal(r.code, 3);
  assert.equal(body(r).reply, render('en', 'test-branch-missing', { branch: 'develop' }));
  assert.equal(existsSync(worktreeOf(t, 'add-export')), false);
  assert.equal(git(t.main, 'branch', '--list', 'add-export'), '');
});

test('delivery-models open: a base that is not the default branch creates nothing', () => {
  const t = withTestBranch(project('devkit:\n  delivery:\n    model: two-prs\n    base: master\n    test_branch: develop\n'));
  const r = openRun(t.main, 'add-export');
  assert.equal(r.code, 3);
  assert.equal(body(r).reply, render('en', 'base-not-default', { base: 'master', default: 'main' }));
  assert.equal(existsSync(worktreeOf(t, 'add-export')), false);
});

test('delivery-models open: an id ending in the test branch name creates nothing', () => {
  const t = withTestBranch(project(TWO_PRS));
  const r = openRun(t.main, 'add-export-develop');
  assert.equal(r.code, 3);
  assert.equal(body(r).reply, render('en', 'name-test-suffix', { id: 'add-export-develop', branch: 'develop' }));
  assert.equal(existsSync(worktreeOf(t, 'add-export-develop')), false);
});

test('delivery-models open: an id ending in another word is fine in two-prs', () => {
  const t = withTestBranch(project(TWO_PRS));
  assert.equal(openRun(t.main, 'add-develop-tools').code, 0);
});

test('delivery-models open: a repository with no remote is not checked and starts from HEAD', () => {
  const t = project(TWO_PRS);
  git(t.main, 'remote', 'remove', 'origin');
  const r = openRun(t.main, 'add-export');
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout.split('\n').slice(1).join('\n')).base, 'HEAD');
});

test('delivery-models open: a trunk project opens as today, with no test branch needed', () => {
  const t = project('devkit:\n  delivery:\n    model: trunk\n');
  const r = openRun(t.main, 'add-export-develop');
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout.split('\n').slice(1).join('\n')).base, 'origin/main');
});

test('delivery-models open: a two-prs project without base or test_branch is refused as missing, in both ways in', () => {
  for (const [block, setting] of [['model: two-prs\n    test_branch: develop', 'delivery-base'], ['model: two-prs\n    base: main', 'delivery-test-branch']]) {
    const t = project(`devkit:\n  delivery:\n    ${block}\n`);
    const reply = render('en', 'setting-missing', { setting });
    const s = body(startRun(t.main, 'change add an export'));
    assert.deepEqual([s.mode, s.reply], ['setting-missing', reply], setting);
    const o = openRun(t.main, 'add-export');
    assert.equal(o.code, 3, setting);
    assert.equal(body(o).reply, reply, setting);
    assert.equal(existsSync(worktreeOf(t, 'add-export')), false);
  }
});

test('delivery-models open: an unknown model or a test branch equal to the base is refused as unknown', () => {
  const cases = [
    ['model: three-prs', 'delivery-model', 'three-prs'],
    ['model: two-prs\n    base: main\n    test_branch: main', 'delivery-test-branch', 'main'],
  ];
  for (const [block, setting, value] of cases) {
    const t = project(`devkit:\n  delivery:\n    ${block}\n`);
    const accepted = readDevkitSettings(t.main).unknown[0].accepted;
    const reply = render('en', 'setting-unknown', { setting, value, accepted });
    const s = body(startRun(t.main, 'change add an export'));
    assert.deepEqual([s.mode, s.reply], ['setting-unknown', reply], setting);
    assert.ok(reply.includes(value) && reply.includes(accepted));
    assert.equal(body(openRun(t.main, 'add-export')).reply, reply, setting);
  }
});

test('delivery-models open: the new replies exist in both languages and name no internal word', () => {
  for (const lang of ['en', 'pt-BR']) {
    for (const key of ['setting-missing', 'test-branch-missing', 'base-not-default', 'name-test-suffix', 'setting.delivery-model', 'setting.delivery-base', 'setting.delivery-test-branch']) {
      assert.ok(MESSAGES[lang][key], `${lang} ${key}`);
    }
  }
});

// ---------------------------------------------------------------- the scenario fixture: origin with main and develop, the main checkout, the task worktree

// ---------------------------------------------------------------- P7 nextStep in two-prs (pure): one test per row of D-4's table

const withItemOf = (s, n, status, details = {}) => ({ ...s, items: s.items.map((i) => (i.id === n ? { ...i, status, details: { ...i.details, ...details } } : i)) });
const mergedTest = { pr: { ...TEST_PR, state: 'MERGED', mergedAt: '2026-11-22T10:00:00Z' } };
const noBasePr = () => ({ ...withItemOf(twoState(), 5, 'open', { none: true }), pr: null });

test('delivery-models P7 T0: a base branch that is not the default branch blocks and names both', () => {
  const n = deliver.nextStep(twoState({}, { defaultOk: false, defaultBranch: 'develop' }));
  assert.deepEqual([n.step, n.reason], ['blocked', "the base branch main is not the repository's default branch develop"]);
});

test('delivery-models P7 T0: an unreadable default branch blocks and says so', () => {
  const n = deliver.nextStep(twoState({}, { defaultOk: false, defaultBranch: null, defaultError: 'HTTP 502' }));
  assert.deepEqual([n.step, n.reason], ['blocked', 'cannot read the default branch on GitHub: HTTP 502']);
});

test('delivery-models P7 T2: no base pull request and no test-branch pull request opens both', () => {
  const n = deliver.nextStep({ ...noBasePr(), twoPrs: { ...twoState().twoPrs, test: { none: true } } });
  assert.deepEqual([n.step, n.branch, n.base, n.testBranch], ['open-prs', 'feat', 'main', 'develop']);
});

test('delivery-models P7 T3: no base pull request while the test-branch one exists opens the base one only', () => {
  const n = deliver.nextStep(noBasePr());
  assert.deepEqual([n.step, n.base], ['open-pr', 'main']);
});

test('delivery-models P7 T4: no test-branch pull request opens it from the task branch', () => {
  const n = deliver.nextStep(twoState({}, { test: { none: true } }));
  assert.deepEqual([n.step, n.head, n.base], ['open-test-pr', 'feat', 'develop']);
});

test('delivery-models P7 T5: a test-branch pull request closed without merging blocks', () => {
  const n = deliver.nextStep(twoState({}, { test: { pr: { ...TEST_PR, state: 'CLOSED' } } }));
  assert.deepEqual([n.step, n.reason], ['blocked', 'pull request #13 to develop was closed without merging']);
});

// Invariant (spec "The two-pull-request delivery stops where it cannot go on by itself", design D-4): a blocked row opens, pushes
// and edits nothing, so the closed test-branch pull request blocks before any row about the base branch's pull request.
const CLOSED_TEST = { pr: { ...TEST_PR, state: 'CLOSED' } };
const CLOSED_REASON = 'pull request #13 to develop was closed without merging';

test('delivery-models P7 T5: a closed test-branch pull request blocks before opening the missing base pull request', () => {
  const n = deliver.nextStep({ ...noBasePr(), twoPrs: { ...twoState().twoPrs, test: CLOSED_TEST } });
  assert.deepEqual([n.step, n.reason], ['blocked', CLOSED_REASON]);
});

test('delivery-models P7 T5: a closed test-branch pull request blocks before pushing an unpushed base branch', () => {
  const n = deliver.nextStep(withItemOf(twoState({}, { test: CLOSED_TEST }), 5, 'open', { ahead: true }));
  assert.deepEqual([n.step, n.reason], ['blocked', CLOSED_REASON]);
});

test('delivery-models P7 T5: a closed test-branch pull request blocks before editing an incomplete base pull request body', () => {
  const n = deliver.nextStep(withItemOf(twoState({}, { test: CLOSED_TEST }), 8, 'open', { missing: ['evidence link'] }));
  assert.deepEqual([n.step, n.reason], ['blocked', CLOSED_REASON]);
});

test('delivery-models P7 T5: an unreadable test-branch pull request blocks', () => {
  const n = deliver.nextStep(twoState({}, { test: { error: 'HTTP 502' } }));
  assert.deepEqual([n.step, n.reason], ['blocked', 'cannot read the pull requests to develop: HTTP 502']);
});

test('delivery-models P7 T13: a test-branch pull request body that lacks something is edited', () => {
  const n = deliver.nextStep(twoState({}, { test: { ...twoState().twoPrs.test, body: itemOf(8, 'body', { missing: ['AC-1'] }, 'open') } }));
  assert.deepEqual([n.step, n.number, n.missing], ['edit-pr-body', 13, ['AC-1']]);
});

test('delivery-models P7 T14: failing checks on the test-branch pull request are fixed', () => {
  const failing = [{ name: 'build', link: 'https://ci/build' }];
  const n = deliver.nextStep(twoState({}, { test: { ...twoState().twoPrs.test, checks: itemOf(6, 'checks', { failing, pending: [] }, 'open') } }));
  assert.deepEqual([n.step, n.number, n.failing], ['fix-checks', 13, failing]);
});

test('delivery-models P7 T14: unreadable checks on the test-branch pull request block', () => {
  const n = deliver.nextStep(twoState({}, { test: { ...twoState().twoPrs.test, checks: itemOf(6, 'checks', { failing: [], pending: [] }, 'blocked') } }));
  assert.deepEqual([n.step, n.reason], ['blocked', 'item 6 blocked']);
});

test('delivery-models P7 T15: pending checks on the test-branch pull request wait', () => {
  const n = deliver.nextStep(twoState({}, { test: { ...twoState().twoPrs.test, checks: itemOf(6, 'checks', { failing: [], pending: ['build'] }, 'open') } }));
  assert.deepEqual([n.step, n.number, n.pending], ['wait-checks', 13, ['build']]);
});

test('delivery-models P7 T16: a green test-branch pull request is the owner\'s to merge, first', () => {
  const n = deliver.nextStep(twoState());
  assert.deepEqual([n.step, n.number, n.branch, n.base, n.baseNumber], ['ready-test-branch', 13, 'develop', 'main', 12]);
});

test('delivery-models P7 T17: a base check that failed before the test-branch merge is run again', () => {
  const failing = [{ name: 'devkit-reviews', link: 'https://github.com/o/r/actions/runs/77/job/1' }];
  const s = withItemOf(twoState({}, { test: mergedTest, rerun: { runs: ['77'] } }), 6, 'open', { failing });
  const n = deliver.nextStep(s);
  assert.deepEqual([n.step, n.number, n.runs], ['rerun-checks', 12, ['77']]);
});

test('delivery-models P7 T17: a base check that failed after the test-branch merge is the existing blocked row', () => {
  const failing = [{ name: 'devkit-reviews', link: 'https://github.com/o/r/actions/runs/77/job/1' }];
  const n = deliver.nextStep(withItemOf(twoState({}, { test: mergedTest, rerun: null }), 6, 'open', { failing }));
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /devkit-reviews fails in CI while items 1-4 are met locally/);
});

test('delivery-models P7 T18: with the test-branch pull request merged and everything met the base one is the owner\'s', () => {
  const n = deliver.nextStep(twoState({}, { test: mergedTest }));
  assert.deepEqual([n.step, n.number, n.base], ['ready-base', 12, 'main']);
});

test('delivery-models P7 T18: after the test-branch merge the base checks are still read (existing rows)', () => {
  const failing = [{ name: 'build', link: 'https://ci/build' }];
  const n = deliver.nextStep(withItemOf(twoState({}, { test: mergedTest }), 6, 'open', { failing }));
  assert.deepEqual([n.step, n.failing], ['fix-checks', failing]);
  assert.equal(deliver.nextStep(withItemOf(twoState({}, { test: mergedTest }), 6, 'open', { pending: ['build'] })).step, 'wait-checks');
});

test('delivery-models P7: ready and the merge rows are never returned in two-prs', () => {
  const states = [twoState(), twoState({}, { test: mergedTest }), twoState({}, { test: { none: true } }), noBasePr(),
    twoState({ pr: { number: 12, url: 'u', state: 'OPEN', headRefOid: SHA, autoMerge: true, mergeStateStatus: 'BEHIND' } }, { test: mergedTest })];
  for (const s of states) {
    const step = deliver.nextStep(s).step;
    assert.ok(!['ready', 'enable-auto-merge', 'disable-auto-merge', 'update-branch', 'wait-merge'].includes(step), step);
  }
});

test('delivery-models P7: a project outside two-prs keeps its rows (ready, no two-prs step)', () => {
  const s = twoState();
  delete s.twoPrs;
  assert.equal(deliver.nextStep(s).step, 'ready');
});

// ---- rows T6 to T12: the support branch and its resolution round (D-4, D-8)

// The test-branch pull request once it is from the support branch (after the move), green.
const FROM_SUPPORT = () => ({ ...twoState().twoPrs.test, pr: { ...TEST_PR, headRefName: 'feat-develop' } });

test('delivery-models P7 T4: with a pushed support branch the test-branch pull request opens from it', () => {
  const n = deliver.nextStep(withTwo({ test: { none: true }, support: SUPPORT }));
  assert.deepEqual([n.step, n.head, n.base], ['open-test-pr', 'feat-develop', 'develop']);
  assert.equal(deliver.nextStep(withTwo({ test: { none: true }, support: { ...SUPPORT, pushed: false } })).head, 'feat', 'neg: an unpushed support branch is not a head');
});

test('delivery-models P7 T6: a merge left in the support worktree is resolved there, naming the paths', () => {
  const n = deliver.nextStep(withTwo({ support: { ...SUPPORT, merging: ['src/a.ts', 'src/b.ts'] } }));
  assert.deepEqual([n.step, n.root, n.branch, n.paths], ['resolve-support-conflict', '/w/feat-develop', 'feat-develop', ['src/a.ts', 'src/b.ts']]);
  assert.equal(deliver.nextStep(withTwo({ support: { ...SUPPORT, merging: null }, test: FROM_SUPPORT() })).step, 'ready-test-branch', 'neg: no merge in progress');
});

test('delivery-models P7 T6: a merge in progress with every conflict staged still goes to the resolver, with no path left', () => {
  const n = deliver.nextStep(withTwo({ support: { ...SUPPORT, merging: [] } }));
  assert.deepEqual([n.step, n.paths], ['resolve-support-conflict', []]);
});

test('delivery-models P7 T7: a support branch with no worktree is checked out', () => {
  const n = deliver.nextStep(withTwo({ support: { ...SUPPORT, worktree: null } }));
  assert.deepEqual([n.step, n.path, n.branch], ['checkout-support', '/w/feat-develop', 'feat-develop']);
  assert.equal(deliver.nextStep(withTwo({ test: mergedTest, support: { ...SUPPORT, worktree: null } })).step, 'ready-base', 'neg: T6 to T16 run only while the test pull request is not merged');
});

test('delivery-models P7 T8: a resolution with no verdict yet is reviewed, in the task worktree, naming the commit and the diffs', () => {
  const n = deliver.nextStep(withTwo({ support: { ...SUPPORT, pushed: false }, resolution: PENDING }));
  assert.equal(n.step, 'review-resolution');
  assert.deepEqual([n.root, n.support, n.commit, n.round], ['/w/feat', 'feat-develop', OWN[0].sha, 1]);
  assert.deepEqual(n.commits, [{ sha: OWN[0].sha, subject: OWN[0].subject }]);
  assert.deepEqual(n.diffs, ['git diff aaaaaaa ccccccc']);
});

test('delivery-models P7 T8: a verdict at an older commit is reviewed again, and round 2 follows a rejected round 1', () => {
  const stale = { ...PENDING, missing: [], stale: ['code-quality-reviewer'], verdicts: [verdictAt('code-quality-reviewer', 'REJECTED', 'd'.repeat(40)), verdictAt('test-coverage-reviewer', 'APPROVED')], round: { consensus: 'FAIL', round: 1 } };
  const n = deliver.nextStep(withTwo({ support: SUPPORT, resolution: stale }));
  assert.deepEqual([n.step, n.round], ['review-resolution', 2]);
  const passed = { ...stale, verdicts: [verdictAt('code-quality-reviewer', 'APPROVED', 'd'.repeat(40)), verdictAt('test-coverage-reviewer', 'APPROVED')], round: { consensus: 'PASS', round: 1 } };
  assert.equal(deliver.nextStep(withTwo({ support: SUPPORT, resolution: passed })).round, 1, 'neg: a stale approval starts a round 1');
});

test('delivery-models P7 T8: a rejection at the newest commit is fixed on the support branch, with its findings', () => {
  const rejected = { ...PENDING, missing: [], rejected: ['code-quality-reviewer'], verdicts: [verdictAt('code-quality-reviewer', 'REJECTED'), verdictAt('test-coverage-reviewer', 'APPROVED')], undisposed: [OPEN_FINDING], round: { consensus: 'FAIL', round: 1 } };
  const n = deliver.nextStep(withTwo({ support: SUPPORT, resolution: rejected }));
  assert.deepEqual([n.step, n.root, n.branch, n.findings], ['fix-resolution', '/w/feat-develop', 'feat-develop', [OPEN_FINDING]]);
});

test('delivery-models P7 T8: an approval that still lists an undisposed finding is fixed, not reviewed again', () => {
  const open = { ...PENDING, missing: [], verdicts: [verdictAt('code-quality-reviewer', 'APPROVED'), verdictAt('test-coverage-reviewer', 'APPROVED')], undisposed: [OPEN_FINDING], round: { consensus: 'PASS', round: 1 } };
  const n = deliver.nextStep(withTwo({ support: SUPPORT, resolution: open }));
  assert.deepEqual([n.step, n.findings], ['fix-resolution', [OPEN_FINDING]]);
});

test('delivery-models P7 T8: a rejection after round 2 stops for the owner, naming the reviewers and the resolution', () => {
  const stuck = { ...PENDING, missing: [], rejected: ['code-quality-reviewer'], verdicts: [verdictAt('code-quality-reviewer', 'REJECTED'), verdictAt('test-coverage-reviewer', 'APPROVED')], undisposed: [OPEN_FINDING], round: { consensus: 'FAIL', round: 2 } };
  const n = deliver.nextStep(withTwo({ support: SUPPORT, resolution: stuck }));
  assert.deepEqual([n.step, n.reviewers, n.resolution], ['stop-review-deadlock', ['code-quality-reviewer'], true]);
});

test('delivery-models P7 T8: an approved resolution is not reviewed (neg), and a clean merge has no own commit', () => {
  const approved = { ...PENDING, missing: [], verdicts: [verdictAt('code-quality-reviewer', 'APPROVED'), verdictAt('test-coverage-reviewer', 'APPROVED')], approved: true, round: { consensus: 'PASS', round: 1 } };
  assert.equal(deliver.nextStep(withTwo({ support: SUPPORT, test: FROM_SUPPORT(), resolution: approved })).step, 'ready-test-branch');
  assert.equal(deliver.nextStep(withTwo({ support: SUPPORT, test: FROM_SUPPORT(), resolution: NO_RESOLUTION })).step, 'ready-test-branch');
});

test('delivery-models P7 T8: an unreviewed or blocked resolution is never pushed and the pull request never moves (the hold)', () => {
  const open = { support: { ...SUPPORT, pushed: false }, test: { ...twoState().twoPrs.test, pr: { ...TEST_PR, headRefName: 'feat' } } };
  for (const resolution of [PENDING, { ...PENDING, missing: [], rejected: ['test-coverage-reviewer'], verdicts: [verdictAt('code-quality-reviewer', 'APPROVED'), verdictAt('test-coverage-reviewer', 'REJECTED')], round: { consensus: 'FAIL', round: 2 } }]) {
    assert.ok(!['push-support', 'move-test-pr'].includes(deliver.nextStep(withTwo({ ...open, resolution })).step));
  }
});

test('delivery-models P7 T6: a merge in progress comes before the review of the resolution', () => {
  assert.equal(deliver.nextStep(withTwo({ support: { ...SUPPORT, merging: ['src/a.ts'] }, resolution: PENDING })).step, 'resolve-support-conflict');
});

test('delivery-models P7 T9: a support branch that lacks the task branch gets it merged in', () => {
  const n = deliver.nextStep(withTwo({ support: { ...SUPPORT, hasTask: false } }));
  assert.deepEqual([n.step, n.root, n.branch, n.from, n.create], ['merge-into-support', '/w/feat-develop', 'feat-develop', 'feat', undefined]);
});

test('delivery-models P7 T10: a pull request with a conflict with the test branch is merged into a new support branch', () => {
  const n = deliver.nextStep(withTwo({ test: { ...twoState().twoPrs.test, pr: { ...TEST_PR, mergeable: 'CONFLICTING' } } }));
  assert.deepEqual([n.step, n.root, n.branch, n.from, n.create], ['merge-into-support', '/w/feat-develop', 'feat-develop', 'origin/develop', true]);
});

test('delivery-models P7 T10: an existing support branch is merged into again, without create, only while it lacks the test branch', () => {
  const conflicting = { ...twoState().twoPrs.test, pr: { ...TEST_PR, mergeable: 'CONFLICTING' } };
  const again = deliver.nextStep(withTwo({ test: conflicting, support: { ...SUPPORT, hasTest: false } }));
  assert.deepEqual([again.step, again.from, again.create], ['merge-into-support', 'origin/develop', false]);
  const done = deliver.nextStep(withTwo({ test: conflicting, support: { ...SUPPORT, pushed: false } }));
  assert.equal(done.step, 'push-support', 'neg: a support branch that holds the test branch is pushed, not merged into again');
});

test('delivery-models P7 T10: a pull request already from the support branch that still conflicts is merged into again, even with a stale test-branch ref', () => {
  const fromSupport = { ...twoState().twoPrs.test, pr: { ...TEST_PR, headRefName: 'feat-develop', mergeable: 'CONFLICTING' } };
  const n = deliver.nextStep(withTwo({ test: fromSupport, support: SUPPORT }));
  assert.deepEqual([n.step, n.from, n.create], ['merge-into-support', 'origin/develop', false]);
});

test('delivery-models P7 T8: a resolution that cannot be read blocks with the reason', () => {
  const n = deliver.nextStep(withTwo({ support: SUPPORT, resolution: { ...NO_RESOLUTION, approved: false, error: 'cannot read the commits of refs/heads/feat-develop since refs/heads/feat' } }));
  assert.deepEqual([n.step, n.reason], ['blocked', 'cannot read the commits of refs/heads/feat-develop since refs/heads/feat']);
});

test('delivery-models P7 T11: a support branch that is not pushed is pushed', () => {
  const n = deliver.nextStep(withTwo({ support: { ...SUPPORT, pushed: false } }));
  assert.deepEqual([n.step, n.root, n.branch], ['push-support', '/w/feat-develop', 'feat-develop']);
});

test('delivery-models P7 T12: a test-branch pull request still from the task branch moves to the support branch', () => {
  const n = deliver.nextStep(withTwo({ support: SUPPORT, test: { ...twoState().twoPrs.test, pr: { ...TEST_PR, headRefName: 'feat' } } }));
  assert.deepEqual([n.step, n.head, n.base, n.replaces], ['move-test-pr', 'feat-develop', 'develop', 13]);
  const from = deliver.nextStep(withTwo({ support: SUPPORT, test: { ...twoState().twoPrs.test, pr: { ...TEST_PR, headRefName: 'feat-develop' } } }));
  assert.equal(from.step, 'ready-test-branch', 'neg: already from the support branch');
});

test('delivery-models P7: with no support branch none of the support rows fires (neg)', () => {
  for (const s of [twoState(), twoState({}, { test: { none: true } })]) {
    assert.ok(!['resolve-support-conflict', 'checkout-support', 'review-resolution', 'fix-resolution', 'merge-into-support', 'push-support', 'move-test-pr'].includes(deliver.nextStep(s).step));
  }
});

// ---------------------------------------------------------------- fetchPr by base, P8 delivered

test('delivery-models fetchPr: with a base it lists by head and base and never asks pr view', (t) => {
  realGit(t);
  const s = scenario();
  const { base, test } = s.openBoth();
  const gh = s.sim.gh(s.wt);
  const got = deliver.fetchPr(gh, { branch: 'feat', base: 'main', list: true });
  assert.equal(got.pr.number, base);
  assert.equal(deliver.fetchPr(gh, { branch: 'feat', base: 'develop', list: true }).pr.number, test);
  assert.deepEqual(deliver.fetchPr(gh, { branch: 'feat', base: 'release', list: true }), { none: true });
  assert.equal(s.sim.calls().filter((c) => c[0] === 'pr' && c[1] === 'view').length, 0);
  assert.ok(s.sim.calls().some((c) => c.join(' ').includes('--head feat --base main')));
});

test('delivery-models fetchPr: with a base only the pull requests to that base are read, an open newer one to another base is not taken', (t) => {
  realGit(t);
  const s = scenario();
  const base = s.sim.create({ base: 'main', head: 'feat', body: BODY });
  s.sim.close(base);
  const test = s.sim.create({ base: 'develop', head: 'feat', body: BODY });
  const gh = s.sim.gh(s.wt);
  assert.equal(deliver.fetchPr(gh, { branch: 'feat', base: 'main', list: true }).pr.number, base, 'the closed one to main, not the open one to develop');
  assert.equal(deliver.fetchPr(gh, { branch: 'feat', base: 'develop', list: true }).pr.number, test);
});

test('delivery-models AC-9 delivered: a merged test-branch pull request alone does not deliver the change', (t) => {
  realGit(t);
  const s = scenario();
  const { test } = s.openBoth();
  s.sim.merge(test);
  const state = s.state();
  assert.equal(state.archive, undefined, 'no archive step before the base merge');
  assert.notEqual(s.next().step, 'retro');
  const located = deliver.locateChange(s.wt, 'feat');
  const delivery = deliver.deliveryOf(s.sim.gh(s.wt), s.wt, 'feat', { ship: 'pr', branch: 'feat', env: s.env, located, base: 'main' });
  assert.equal(delivery.delivered, false);
});

test('delivery-models AC-9 delivered: the merged-list path drops a pull request to the test branch', (t) => {
  realGit(t);
  const s = scenario();
  const { test, base } = s.openBoth();
  s.sim.merge(test);
  const gh = s.sim.gh(s.main);
  const from = (b) => deliver.deliveryOf(gh, s.main, 'feat', { ship: 'pr', branch: 'main', env: s.env, located: null, base: b });
  const dropped = from('main');
  assert.deepEqual([dropped.fetched.none, dropped.delivered], [true, false]);
  const kept = from(undefined);
  assert.equal(kept.fetched.pr?.number, test, 'without the base filter the test-branch pull request would be taken as the change\'s own');
  s.sim.merge(base);
  const done = from('main');
  assert.deepEqual([done.fetched.pr.number, done.fetched.via, done.delivered], [base, 'list', true]);
});

test('forced-merge-path 1: N11 two-prs: the base pull request merged with a task left and devkit-reviews FAILURE answers the retro, and the test-branch pull request is never read as forced', (t) => {
  realGit(t);
  const s = scenario();
  put(s.wt, { 'openspec/changes/feat/tasks.md': '# Tasks\n\n## 1. Phase\n\n- [x] 1.1 code\n- [ ] 1.2 left after the merge\n' });
  commitAll(s.wt, 'a task left');
  git(s.wt, 'push', '-q', 'origin', 'feat');
  const { base, test } = s.openBoth();
  s.sim.setRules([{ type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'check' }, { context: 'devkit-reviews' }] } }]);
  const run = (name, conclusion) => ({ __typename: 'CheckRun', name, status: 'COMPLETED', conclusion });
  s.sim.setRollup(base, [run('check', 'SUCCESS'), run('devkit-reviews', 'FAILURE')]);
  s.sim.setRollup(test, [run('check', 'FAILURE'), run('devkit-reviews', 'FAILURE')]);
  s.sim.merge(test);
  s.sim.merge(base);
  const n = s.next();
  assert.equal(n.step, 'retro', n.reason);
  assert.deepEqual([n.number, n.forced.number, n.forced.count], [base, base, 3]);
  assert.deepEqual(n.forced.items.map((i) => i.kind), ['task', 'check', 'gate']);
  assert.deepEqual(n.forced.items.slice(0, 2).map((i) => i.text), ['task 1.2', 'devkit-reviews (FAILURE)']);
  assert.match(n.reason, new RegExp(`^PR #${base} merged by the owner with 3 items open: task 1\\.2; devkit-reviews \\(FAILURE\\); `));
  assert.equal(s.sim.calls().some((c) => c[0] === 'pr' && c[1] === 'view' && c[2] === String(test)), false, 'the test-branch pull request is never read as forced');
  assert.equal(s.sim.writes().length, 2, 'only the two pull requests the scenario opened were written');
});

// ---------------------------------------------------------------- AC-2, AC-3, AC-8, AC-9

test('delivery-models AC-2: both pull requests open together from the task branch and the state names both', (t) => {
  realGit(t);
  const s = scenario();
  const first = s.next();
  assert.deepEqual([first.step, first.branch, first.base, first.testBranch], ['open-prs', 'feat', 'main', 'develop']);
  assert.equal(s.sim.writes().length, 0, 'deliver-check only reads');
  const { base, test } = s.openBoth();
  assert.deepEqual(s.sim.prs().map((p) => [p.base, p.head]), [['main', 'feat'], ['develop', 'feat']], 'both from the same branch');
  const report = s.report();
  assert.equal(report.model, 'two-prs');
  assert.equal(report.pr.number, base);
  assert.deepEqual([report.twoPrs.base, report.twoPrs.testBranch, report.twoPrs.testPr.number, report.twoPrs.testPr.state, report.twoPrs.testPr.head], ['main', 'develop', test, 'OPEN', 'feat']);
  assert.deepEqual([report.next.step, report.next.number], ['ready-test-branch', test]);
});

test('delivery-models AC-2: with only one of the two open, the missing one is opened next', (ctx) => {
  realGit(ctx);
  const s = scenario();
  const base = s.sim.create({ base: 'main', head: 'feat', body: BODY });
  const n = s.next();
  assert.deepEqual([n.step, n.head, n.base], ['open-test-pr', 'feat', 'develop']);
  s.sim.close(base);
  const t = s.sim.create({ base: 'develop', head: 'feat', body: BODY });
  assert.equal(s.sim.pr(base).state, 'CLOSED');
  assert.equal(s.sim.pr(t).state, 'OPEN');
});

test('delivery-models AC-2: a body that misses the evidence is edited on the test-branch pull request too', (t) => {
  realGit(t);
  const s = scenario();
  s.sim.create({ base: 'main', head: 'feat', body: BODY });
  const test = s.sim.create({ base: 'develop', head: 'feat', body: 'feat\n' });
  const n = s.next();
  assert.deepEqual([n.step, n.number], ['edit-pr-body', test]);
  assert.deepEqual(n.missing, ['AC-1', 'openspec/changes/feat/evidence.md']);
});

test('delivery-models AC-3: the owner merges the test-branch pull request first, then the base one; auto-merge is never enabled', (t) => {
  realGit(t);
  const s = scenario();
  const { base, test } = s.openBoth();
  const seen = [];
  const step = () => { const n = s.next(); seen.push(n.step); return n; };
  let n = step();
  assert.deepEqual([n.step, n.number, n.branch, n.base, n.baseNumber], ['ready-test-branch', test, 'develop', 'main', base]);

  // The owner merges the test-branch pull request; the base pull request's reviews check, red until now, started earlier.
  s.sim.setRun(77, { startedAt: '2000-01-01T00:00:00Z' });
  s.sim.setChecks(base, [CHECK('devkit-reviews', 'fail')]);
  s.sim.merge(test);
  n = step();
  assert.deepEqual([n.step, n.number, n.runs], ['rerun-checks', base, ['77']]);

  // The session runs the check again: it passes, and the base pull request is the owner's.
  s.sim.setChecks(base, [CHECK('devkit-reviews', 'pass')]);
  n = step();
  assert.deepEqual([n.step, n.number, n.base], ['ready-base', base, 'main']);

  // The owner merges it: the change is delivered and goes on to its retro.
  s.sim.merge(base);
  n = step();
  assert.equal(n.step, 'retro');
  assert.equal(s.sim.calls().filter((c) => c[0] === 'pr' && c[1] === 'merge').length, 0, 'no gh pr merge');
  assert.ok(!seen.some((x) => ['enable-auto-merge', 'wait-merge', 'update-branch', 'ready'].includes(x)), seen.join(' '));
  assert.deepEqual(s.sim.writes().map((c) => c[1]), ['create', 'create'], 'only the two creates of the agent hook: deliver-check never writes and nothing merges by gh');
});

test('delivery-models AC-3: a base check that failed after the test-branch merge is not run again', (t) => {
  realGit(t);
  const s = scenario();
  const { base, test } = s.openBoth();
  s.sim.merge(test);
  s.sim.setRun(77, { startedAt: '2999-01-01T00:00:00Z' });
  s.sim.setChecks(base, [CHECK('devkit-reviews', 'fail')]);
  const n = s.next();
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /devkit-reviews fails in CI while items 1-4 are met locally/);
});

test('delivery-models AC-3: only run ids the failing check names are read, one gh run view each', (t) => {
  realGit(t);
  const s = scenario();
  const { base, test } = s.openBoth();
  s.sim.merge(test);
  s.sim.setRun(77, { startedAt: '2000-01-01T00:00:00Z' });
  s.sim.setChecks(base, [CHECK('build', 'fail', 'https://ci/build')]);
  assert.equal(s.next().step, 'fix-checks');
  assert.equal(s.sim.calls().filter((c) => c[0] === 'run').length, 0, 'no run read unless devkit-reviews failed');
});

test('delivery-models AC-8: a fix on the task branch reaches both pull requests, without a support branch', (t) => {
  realGit(t);
  const s = scenario();
  const { base, test } = s.openBoth();
  const { fix, proof } = s.fix('fixed\n');
  const n = s.next();
  assert.equal(n.step, 'push', n.reason);
  git(s.wt, 'push', '-q', 'origin', 'feat');
  for (const number of [base, test]) {
    const head = deliver.fetchPr(s.sim.gh(s.wt), { branch: 'feat', base: s.sim.pr(number).base, list: true }).pr.headRefOid;
    assert.equal(head, proof);
    assert.ok(s.ancestorOf(fix, head), `the fix is in the head of #${number}`);
  }
  assert.equal(s.next().step, 'ready-test-branch');
});

test('delivery-models AC-9 delivered: both merged with every task ticked is delivered and reads the archive', (t) => {
  realGit(t);
  const s = scenario();
  const { base, test } = s.openBoth();
  s.sim.merge(test);
  s.sim.merge(base);
  const state = s.state();
  assert.ok(state.archive, 'the post-merge facts are read');
  assert.equal(deliver.nextStep(state).step, 'retro');
});

test('delivery-models P7 T0: a base branch that is not GitHub\'s default stops the run and writes nothing', (t) => {
  realGit(t);
  const s = scenario();
  s.sim.setDefaultBranch('develop');
  const n = s.next();
  assert.deepEqual([n.step, n.reason], ['blocked', "the base branch main is not the repository's default branch develop"]);
  assert.equal(s.sim.writes().length, 0);
});

test('delivery-models P7 T5: a closed test-branch pull request stops the run and writes nothing more', (t) => {
  realGit(t);
  const s = scenario();
  const { test } = s.openBoth();
  s.sim.close(test);
  const before = s.sim.writes().length;
  const n = s.next();
  assert.deepEqual([n.step, n.reason], ['blocked', `pull request #${test} to develop was closed without merging`]);
  assert.equal(s.sim.writes().length, before, 'no create, close or merge after the blocked answer');
});

test('delivery-models P7: a test-branch pull request from the task branch is found, an open one before a merged one', (t) => {
  realGit(t);
  const s = scenario();
  const first = s.sim.create({ base: 'develop', head: 'feat', body: BODY });
  const found = (opts = {}) => deliver.findTestPr(s.sim.gh(s.wt), { id: 'feat', testBranch: 'develop', ...opts });
  assert.equal(found().pr.number, first);
  s.sim.merge(first);
  assert.deepEqual([found().pr.number, found().pr.state], [first, 'MERGED']);
  const again = s.sim.create({ base: 'develop', head: 'feat', body: BODY });
  assert.equal(found().pr.number, again, 'an open one wins over the merged one');
  assert.ok(found().checks && found().body, 'an open one carries its checks and body items');
  s.sim.close(again);
  assert.equal(found().pr.number, first, 'a merged one wins over a closed one');
});

test('delivery-models P7: findTestPr answers none, and an error when GitHub cannot be read', (t) => {
  realGit(t);
  const s = scenario();
  assert.deepEqual(deliver.findTestPr(s.sim.gh(s.wt), { id: 'feat', testBranch: 'develop' }), { none: true });
  const broken = deliver.findTestPr(makeGh(s.wt, { ...process.env, PATH: '/nonexistent' }), { id: 'feat', testBranch: 'develop' });
  assert.ok(broken.error, 'gh missing');
});

// ---------------------------------------------------------------- P12 the flow readout in two-prs

test('delivery-models P12: readDelivery asks for the test-branch pull request, then for the owner\'s merges', (t) => {
  realGit(t);
  const s = scenario();
  const open = { openspec: () => ({ status: 0, stdout: JSON.stringify({ artifacts: [], tasks: [] }), stderr: '' }) };
  const delivery = () => collectFlow(s.wt, 'feat', { env: s.env, gh: s.sim.gh(s.wt), ...open }).facts.delivery();
  const base = s.sim.create({ base: 'main', head: 'feat', body: BODY });
  assert.deepEqual(delivery(), { next: { stage: 'delivery', reasonCode: 'no-test-pr', params: {} } });
  const test = s.sim.create({ base: 'develop', head: 'feat', body: BODY });
  assert.deepEqual(delivery(), { end: { state: 'waiting-for-owner', reasonCode: 'owner-merges-test-branch', params: { number: test, branch: 'develop', base: 'main' } } });
  s.sim.setChecks(test, [CHECK('build', 'pending')]);
  assert.deepEqual(delivery().end.reasonCode, 'checks-pending');
  s.sim.setChecks(test, [CHECK('build', 'fail')]);
  assert.equal(delivery().next.reasonCode, 'check-failing');
  s.sim.setChecks(test, []);
  s.sim.merge(test);
  s.sim.setChecks(base, [CHECK('devkit-reviews', 'pass')]);
  assert.deepEqual(delivery(), { end: { state: 'waiting-for-owner', reasonCode: 'owner-merges-base', params: { number: base, base: 'main' } } });
  s.sim.setChecks(base, [CHECK('build', 'fail')]);
  assert.equal(delivery().next.reasonCode, 'check-failing', 'after the test-branch merge the base checks count');
});

test('delivery-models P12: a closed test-branch pull request ends blocked', (t) => {
  realGit(t);
  const s = scenario();
  s.sim.create({ base: 'main', head: 'feat', body: BODY });
  const test = s.sim.create({ base: 'develop', head: 'feat', body: BODY });
  s.sim.close(test);
  const open = { openspec: () => ({ status: 0, stdout: JSON.stringify({ artifacts: [], tasks: [] }), stderr: '' }) };
  const got = collectFlow(s.wt, 'feat', { env: s.env, gh: s.sim.gh(s.wt), ...open }).facts.delivery();
  assert.deepEqual(got, { end: { state: 'blocked', reasonCode: 'pr-closed', params: { number: test } } });
});

test('delivery-models P12: the three new codes read in both languages', () => {
  const params = { 'no-test-pr': {}, 'owner-merges-test-branch': { number: 13, branch: 'develop', base: 'main' }, 'owner-merges-base': { number: 12, base: 'main' } };
  for (const [code, p] of Object.entries(params)) {
    const said = ['en', 'pt-BR'].map((lang) => reasonText(lang, code, p, {}));
    for (const text of said) assert.ok(text && !/undefined|NaN|\[object/.test(text), `${code}: ${text}`);
    assert.notEqual(said[0], said[1], `${code} is translated`);
  }
  assert.match(reasonText('en', 'owner-merges-test-branch', params['owner-merges-test-branch'], {}), /#13.*develop/);
  assert.match(reasonText('en', 'owner-merges-base', params['owner-merges-base'], {}), /#12.*main/);
});

// ---------------------------------------------------------------- P10 the loop's rows, owner ends and brief; P13 the conductor's actors

// Phases 2 and 4 cover the steps deliver-check returns for the delivery; the archive steps' rows are checked in phase 5, further down.
test('delivery-models decide: the agent steps of the two-pull-request delivery go to their agents', () => {
  for (const step of ['open-prs', 'open-test-pr', 'push-support', 'move-test-pr']) {
    const a = decideRow(step);
    assert.deepEqual([a.kind, a.stage, a.agent], ['agent', 'delivery', 'devkit-core:commit-and-pr'], step);
    assert.equal(a.agent, actorOf(step).agent, step);
  }
  for (const step of ['resolve-support-conflict', 'fix-resolution']) {
    const a = decideRow(step);
    assert.deepEqual([a.kind, a.stage, a.agent], ['agent', 'implementation', 'devkit-core:tdd-implementer'], step);
    assert.equal(a.agent, actorOf(step).agent, step);
  }
});

// ---- delivered-change-release-asked-again: the two-pull-request hand-offs are not ready until an end, and their rows ask for the ids
// Invariant (AC-3, D-4): each of the four steps names the two-prs ends, and only those four do. Layer: the briefs of decide and the
// ship-change rows. Suite: this file.
const CHANGE_ONLY_END_IS_READY = 'The change is not ready when this agent returns: nobody calls the pull request ready until `change-loop.mjs next` returns an action of kind `end`, and that action says where the change stands (`ready` in `pr` mode, `boarded` with a delivery train).';
const TWO_PRS_ONLY_END_IS_READY = 'The change is not ready when this agent returns: nobody calls a pull request of the change ready until `change-loop.mjs next` returns an action of kind `end`, and that action says where the change stands (`ready-test-branch` while the pull request to the test branch waits for the owner\'s merge, `ready-base` once only the pull request to the base branch does).';
const timesIn = (text, part) => text.split(part).length - 1;

test('delivered-change-release-asked-again AC-3 each of open-prs, open-test-pr, push-support and move-test-pr carries the two-prs sentence once, before the attribution request, and not the one-pull-request sentence', () => {
  for (const step of ['open-prs', 'open-test-pr', 'push-support', 'move-test-pr']) {
    const { brief } = decideRow(step);
    assert.equal(timesIn(brief, TWO_PRS_ONLY_END_IS_READY), 1, `${step}: ${brief}`);
    assert.ok(brief.endsWith(ATTRIBUTION_ASK), `${step}: ${brief}`);
    assert.ok(brief.indexOf(TWO_PRS_ONLY_END_IS_READY) < brief.indexOf(ATTRIBUTION_ASK), `${step}: ${brief}`);
    assert.ok(!brief.includes(CHANGE_ONLY_END_IS_READY), `${step}: ${brief}`);
  }
});

test('delivered-change-release-asked-again AC-3 (negative) open-pr and push carry the one-pull-request sentence and not the two-prs one', () => {
  for (const step of ['open-pr', 'push']) {
    const { brief } = decideRow(step);
    assert.equal(timesIn(brief, CHANGE_ONLY_END_IS_READY), 1, `${step}: ${brief}`);
    assert.ok(!brief.includes(TWO_PRS_ONLY_END_IS_READY), `${step}: ${brief}`);
  }
});

test('delivered-change-release-asked-again AC-3 the ship-change rows of open-prs, open-test-pr and move-test-pr ask for each AC-<n> id, and the push-support row asks for none and pushes only', () => {
  const lines = readFileSync(join(HERE, '..', 'skills', 'ship-change', 'SKILL.md'), 'utf8').split('\n');
  const dispatchOf = (step) => /"([^"]*)"/.exec(lines.find((l) => l.startsWith(`| \`${step}\` |`)) ?? '')?.[1] ?? '';
  const ids = 'each `AC-<n>` id of the change\'s acceptance criteria';
  assert.ok(dispatchOf('open-prs').includes(`the same body naming the change, ${ids} with its text, and the link to \`evidence.md\``), dispatchOf('open-prs'));
  const carries = `with the body of the pull request to the base branch, which carries ${ids}`;
  assert.ok(dispatchOf('open-test-pr').includes(carries), dispatchOf('open-test-pr'));
  assert.ok(dispatchOf('move-test-pr').includes(carries), dispatchOf('move-test-pr'));
  assert.match(dispatchOf('move-test-pr'), /plus `Replaces #<next\.replaces>\.`/);
  assert.equal(dispatchOf('push-support'), 'Push branch <next.branch> from <next.root> to origin; nothing else.');
});

test('delivery-models decide: running the failed check again, and the support branch steps, stay in the session', () => {
  const a = decideRow('rerun-checks', { number: 12, runs: ['77'] });
  assert.deepEqual([a.kind, a.stage, a.step], ['session', 'delivery', 'rerun-checks']);
  for (const step of ['checkout-support', 'merge-into-support']) {
    const s = decideRow(step, { root: '/w/feat-develop', branch: 'feat-develop' });
    assert.deepEqual([s.kind, s.stage, s.step], ['session', 'delivery', step], step);
  }
  const review = decideRow('review-resolution', { root: '/w/feat', support: 'feat-develop', commit: SHA, round: 1 });
  assert.deepEqual([review.kind, review.stage, review.step], ['session', 'review', 'review-resolution']);
});

test('delivery-models decide: the owner\'s merges end waiting, each with its own reply', () => {
  const test = decideRow('ready-test-branch', { number: 13, branch: 'develop', base: 'main', baseNumber: 12 });
  assert.deepEqual([test.kind, test.end.state, test.end.why, exitCodeOf(test)], ['end', 'waiting-for-owner', 'waiting-merge-test-branch', 1]);
  assert.equal(test.reply, sayOf('waiting-merge-test-branch', { number: 13, branch: 'develop', base: 'main' }));
  assert.match(test.reply, /#13/);
  assert.match(test.reply, /develop/);
  assert.match(test.reply, /main/);
  const base = decideRow('ready-base', { number: 12, base: 'main' });
  assert.deepEqual([base.end.state, base.end.why], ['waiting-for-owner', 'waiting-merge-base']);
  assert.equal(base.reply, sayOf('waiting-merge-base', { number: 12, base: 'main' }));
  assert.equal(decideRow('ready', { number: 12 }).end.why, 'waiting-merge', 'the existing owner end is as before');
});

test('delivery-models decide: the owner ends read in both languages with their parameters', () => {
  for (const lang of ['en', 'pt-BR']) {
    for (const key of ['waiting-merge-test-branch', 'waiting-merge-base', 'waiting-archive-merges']) { // the last is used from phase 5
      const text = render(lang, key, { id: 'feat', number: 13, branch: 'develop', base: 'main', list: '#5 to main' });
      assert.ok(text && !/\{\w+\}/.test(text), `${lang} ${key}: ${text}`);
    }
  }
});

test('delivery-models decide: the brief of a support-branch hand-off names the support worktree, the others the task worktree', () => {
  const support = { root: '/w/feat-develop', branch: 'feat-develop' };
  for (const step of ['resolve-support-conflict', 'fix-resolution', 'push-support']) { // the support-branch hand-offs use the same detail
    const a = decideRow(step, support);
    assert.match(a.brief, /^Change feat /, 'the roadmap lock reads the first words');
    assert.ok(a.brief.includes('Work only in /w/feat-develop on branch feat-develop;'), a.brief);
    assert.ok(a.brief.includes('start every Bash command with cd /w/feat-develop &&'), a.brief);
    assert.ok(!a.brief.includes('/w/feat on branch') && !a.brief.includes('cd /w/feat &&'), 'the task worktree is not named');
  }
  for (const [step, extra] of [['implement', { phase: 1 }], ['open-prs', { branch: 'feat', base: 'main', testBranch: 'develop' }], ['open-test-pr', { head: 'feat', base: 'develop' }]]) {
    const a = decideRow(step, extra);
    assert.ok(a.brief.includes('Work only in /w/feat on branch feat;'), `${step}: ${a.brief}`);
  }
});

test('delivery-models decide: every new step has a row, so none stops the change as unknown', () => {
  const steps = ['open-prs', 'open-test-pr', 'rerun-checks', 'ready-test-branch', 'ready-base', 'resolve-support-conflict', 'fix-resolution',
    'push-support', 'move-test-pr', 'checkout-support', 'merge-into-support', 'review-resolution', 'open-test-archive-pr', 'archive-prs-ready'];
  for (const step of steps) assert.notEqual(decideRow(step, { number: 1, branch: 'develop', base: 'main', list: '#1 to main' }).end?.why, 'unknown-step', step);
});

test('delivery-models conduct: actorOf and the final state name each new step', () => {
  const COMMIT = 'devkit-core:commit-and-pr';
  const rows = [
    ...['open-prs', 'open-test-pr', 'push-support', 'move-test-pr'].map((s) => [{ step: s }, 'subagent', COMMIT, `ready to run: ${s}`]),
    ...['resolve-support-conflict', 'fix-resolution'].map((s) => [{ step: s }, 'subagent', 'devkit-core:tdd-implementer', `ready to run: ${s}`]),
    ...['rerun-checks', 'checkout-support', 'merge-into-support'].map((s) => [{ step: s }, 'main', undefined, `ready to run: ${s}`]),
    [{ step: 'review-resolution' }, 'review', undefined, 'ready to run: review-resolution'],
    [{ step: 'stop-review-deadlock', reviewers: ['code-quality-reviewer'], resolution: true }, 'owner', undefined, 'waiting for the owner: review deadlock (code-quality-reviewer)'],
    [{ step: 'ready-test-branch', number: 13, branch: 'develop', base: 'main' }, 'owner', undefined, 'waiting for the owner: merge PR #13 to develop'],
    [{ step: 'ready-base', number: 12, base: 'main' }, 'owner', undefined, 'waiting for the owner: merge PR #12 to main'],
  ];
  for (const [next, actor, agent, state] of rows) {
    const got = deliveryStep({ id: 'x' }, { next: { reason: 'R', ...next }, summary: 'S', schema: 'devkit-lite', pr: { number: 12, url: 'u' } });
    assert.deepEqual([got.next.actor, got.next.agent, got.state], [actor, agent, state], next.step);
    assert.equal(got.next.askable, actor === 'owner' ? false : undefined, `${next.step}: an owner wait is not askable`);
  }
});

// ---------------------------------------------------------------- phase 3: the test-branch lock in the hook and in CI (AC-4, AC-5; P3 to P5, P7 row T1)

const GUARD = join(HERE, 'guard.mjs');
const hookIn = (cwd, command, env = {}) => {
  const r = spawnNodeSync(process.execPath, [GUARD, 'bash'], { cwd, input: JSON.stringify({ cwd, tool_name: 'Bash', tool_input: { command } }), encoding: 'utf8', env: { ...process.env, ...SET, ...env } });
  return { code: r.status, err: r.stderr };
};

// One opted-in two-prs project, built once: the hook only reads it. The task branch, the support branch, the test branch itself,
// an archive branch of the support branch and two branches whose upstream is a remote branch.
let hookProject;
function hookRepo() {
  if (hookProject) return hookProject;
  const t = roundRepo({ roadmap: '# Roadmap\n', config: `schema: devkit-lite\n${TWO_PRS}` });
  git(t.main, 'push', '-q', 'origin', 'HEAD:refs/heads/develop');
  git(t.main, 'push', '-q', 'origin', 'HEAD:refs/heads/feat');
  const at = { main: t.main, task: t.addWt('feat'), support: t.addWt('feat-develop'), test: t.addWt('develop', { from: 'origin/develop' }),
    archive: t.addWt('archive-feat-develop', { branch: 'chore/archive-feat-develop' }),
    pullDevelop: t.addWt('pull-a', { from: 'origin/develop' }), pullFeat: t.addWt('pull-b', { from: 'origin/feat' }) };
  git(at.pullDevelop, 'branch', '--set-upstream-to=origin/develop');
  git(at.pullFeat, 'branch', '--set-upstream-to=origin/feat');
  hookProject = at;
  return at;
}
// Built at load, outside any test: test-tmp.mjs removes a folder when the test that made it ends, and every hook test reads this one.
hookRepo();
const refusalOf = (branch) => new RegExp(`the task branch never receives develop: merge develop into the support branch ${branch}-develop instead \\(the flow creates it when the pull request to develop has a conflict\\)`);
const fill = (command) => command.replace(/\{(\w+)\}/g, (_, k) => hookRepo()[k]);
const refused = (name, command, where = 'task', branchOf = where) => test(`delivery-models P3 ${name}: refused on the task branch`, () => {
  const r = hookIn(hookRepo()[where], fill(command));
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /^devkit guard: blocked: /);
  assert.match(r.err, refusalOf(git(hookRepo()[branchOf], 'symbolic-ref', '--short', 'HEAD')));
  assert.match(r.err, /If you really need it, ask the user to run it\./);
});
const allowed = (name, command, where = 'task') => test(`delivery-models P3 ${name}: allowed`, () => {
  const r = hookIn(hookRepo()[where], fill(command));
  assert.equal(r.code, 0, r.err);
});

refused('merge develop', 'git merge develop');
refused('merge origin/develop', 'git merge origin/develop');
refused('rebase develop', 'git rebase develop');
refused('rebase --onto develop main', 'git rebase --onto develop main');
refused('pull origin develop', 'git pull origin develop');
refused('pull origin develop:develop', 'git pull origin develop:develop');
refused('a bare pull with upstream origin/develop', 'git pull', 'pullDevelop');
allowed('a bare pull with upstream origin/feat', 'git pull', 'pullFeat');
refused('merge develop~2', 'git merge develop~2');
refused('merge refs/heads/develop', 'git merge refs/heads/develop');
refused('merge refs/remotes/origin/develop', 'git merge refs/remotes/origin/develop');
refused('merge on main, any other branch', 'git merge develop', 'main');
refused('git -C <task> merge develop', 'git -C {task} merge develop', 'support', 'task');
refused('cd <task> && git merge develop, run from elsewhere', 'cd {task} && git merge develop', 'support', 'task');
allowed('merge develop on the test branch itself', 'git merge develop', 'test');
allowed('merge develop on the support branch feat-develop', 'git merge origin/develop', 'support');
allowed('merge develop on chore/archive-feat-develop', 'git merge develop', 'archive');
allowed('git -C <support> merge origin/develop from the task worktree', 'git -C {support} merge origin/develop');
allowed('merge develop-tools', 'git merge develop-tools');
allowed('merge feature/develop with no remote feature', 'git merge feature/develop');
allowed('git log develop', 'git log develop');
allowed('git fetch origin develop', 'git fetch origin develop');
allowed('merge another branch', 'git merge feat');

const otherConfig = (name, config, command = 'git merge develop') => test(`delivery-models P3 ${name}: allowed`, () => {
  const t = roundRepo({ roadmap: '# Roadmap\n', config });
  const wt = t.addWt('feat');
  assert.equal(hookIn(wt, command).code, 0);
  assert.equal(hookIn(t.main, command).code, 0, 'and on main');
});
otherConfig('model trunk-auto', 'schema: devkit-lite\ndevkit:\n  delivery:\n    model: trunk-auto\n');
otherConfig('no model', 'schema: devkit-lite\n');
otherConfig('a project that has not opted in', `schema: spec-driven\n${TWO_PRS}`);
otherConfig('a settings problem (two-prs without a test branch)', 'schema: devkit-lite\ndevkit:\n  delivery:\n    model: two-prs\n    base: main\n');

test('delivery-models P3 DEVKIT_BYPASS=1 through the CLI: allowed', () => {
  assert.equal(hookIn(hookRepo().task, 'git merge develop', { DEVKIT_BYPASS: '1' }).code, 0);
});

test('delivery-models P3 the reason names the support branch of the current branch, feat-develop', () => {
  const r = hookIn(hookRepo().task, 'git merge develop');
  assert.match(r.err, /support branch feat-develop instead/);
});

test('delivery-models AC-5: the hook refuses bringing the test branch into the task branch', () => {
  const at = hookRepo();
  for (const command of ['git merge develop', 'git merge origin/develop', 'git rebase develop', 'git pull origin develop', 'git -C . merge develop']) {
    assert.equal(hookIn(at.task, command).code, 2, command);
  }
  assert.equal(hookIn(at.support, 'git merge origin/develop').code, 0, 'the support branch is where the test branch comes in');
});

// ---------------------------------------------------------------- P4 testBranchCommit

// A commit on origin's test branch that the task branch does not hold; fetched into the main checkout (and so every worktree).
function advanceTest(s) {
  git(s.main, 'fetch', '-q', 'origin');
  const o = s.addWt('other', { from: 'origin/develop' });
  put(o, { 'dev.txt': 'dev\n' });
  const sha = commitAll(o, 'work on develop');
  git(o, 'push', '-q', 'origin', 'HEAD:refs/heads/develop');
  git(s.main, 'fetch', '-q', 'origin');
  return sha;
}
const foreignOf = (s) => deliver.testBranchCommit(s.wt, { base: 'main', testBranch: 'develop', head: 'HEAD' });

test('delivery-models P4 testBranchCommit: a clean branch holds no commit of the test branch', (t) => {
  realGit(t);
  const s = scenario();
  advanceTest(s);
  assert.equal(foreignOf(s), null);
});

test('delivery-models P4 testBranchCommit: a branch that merged develop names the commit', (t) => {
  realGit(t);
  const s = scenario();
  const sha = advanceTest(s);
  git(s.wt, 'merge', '-q', '--no-edit', 'origin/develop');
  assert.deepEqual(foreignOf(s), { sha, subject: 'work on develop' });
});

test('delivery-models P4 testBranchCommit: a branch rebased onto develop names the commit', (t) => {
  realGit(t);
  const s = scenario();
  const sha = advanceTest(s);
  git(s.wt, 'rebase', '-q', 'origin/develop');
  assert.deepEqual(foreignOf(s), { sha, subject: 'work on develop' });
});

test('delivery-models P4 testBranchCommit: the test pull request merged into develop with a merge commit is not a foreign commit (neg)', (t) => {
  realGit(t);
  const s = scenario();
  const { test } = s.openBoth();
  advanceTest(s);
  s.sim.merge(test);
  git(s.main, 'fetch', '-q', 'origin');
  assert.equal(foreignOf(s), null);
});

test('delivery-models P4 testBranchCommit: the test pull request squash-merged into develop is not a foreign commit (neg)', (t) => {
  realGit(t);
  const s = scenario();
  const { test } = s.openBoth();
  s.sim.merge(test, 'squash');
  git(s.main, 'fetch', '-q', 'origin');
  assert.equal(foreignOf(s), null);
});

test('delivery-models P4 testBranchCommit: develop equal to main holds nothing to bring in (neg)', (t) => {
  realGit(t);
  assert.equal(foreignOf(scenario()), null);
});

test('delivery-models P4 testBranchCommit: a missing remote branch answers null instead of throwing (neg)', (t) => {
  realGit(t);
  const s = scenario();
  assert.equal(deliver.testBranchCommit(s.wt, { base: 'main', testBranch: 'nope', head: 'HEAD' }), null);
});

// ---------------------------------------------------------------- P7 row T1 (D-4)

test('delivery-models P7 T1: a test-branch commit in the task branch blocks, naming it', () => {
  const n = deliver.nextStep(twoState({}, { foreign: { sha: 'abcdef0123456789abcdef0123456789abcdef01', subject: 'work on develop' } }));
  assert.deepEqual([n.step, n.reason], ['blocked', 'abcdef0 (work on develop) is on develop and not on main; the task branch never receives develop']);
});

test('delivery-models P7 T1: the state reads origin/develop as fetched and blocks, writing nothing', (t) => {
  realGit(t);
  const s = scenario();
  const sha = advanceTest(s);
  git(s.wt, 'merge', '-q', '--no-edit', 'origin/develop');
  prove(s.wt);
  const state = s.state();
  assert.deepEqual(state.twoPrs.foreign, { sha, subject: 'work on develop' });
  const n = deliver.nextStep(state);
  assert.deepEqual([n.step, n.reason], ['blocked', `${sha.slice(0, 7)} (work on develop) is on develop and not on main; the task branch never receives develop`]);
  assert.equal(s.sim.writes().length, 0);
});

test('delivery-models P7 T1: a clean branch has no foreign commit and reaches the pull-request rows', (t) => {
  realGit(t);
  const s = scenario();
  advanceTest(s);
  assert.equal(s.state().twoPrs.foreign, null);
  assert.equal(s.next().step, 'open-prs');
});

// ---------------------------------------------------------------- P5 the CI check on a pull request to the base branch

const listCalls = (s) => s.sim.calls().filter((c) => c[0] === 'pr' && c[1] === 'list');
// S3 is the fallback of a clone with no origin/HEAD; a fetch by Git 2.48 or later creates it, so a test of S3 removes it.
const noOriginHead = (s) => { try { git(s.main, 'symbolic-ref', '--delete', 'refs/remotes/origin/HEAD'); } catch { /* none to remove */ } };

test('delivery-models AC-4: the base pull request\'s check fails naming the test-branch pull request until it merges, then passes', (t) => {
  realGit(t);
  const s = scenario();
  const { test } = s.openBoth();
  const open = ci(s, { event: eventFile(ON_MAIN) });
  assert.equal(open.code, 1, open.out);
  assert.equal(TWO_PRS_LINE.exec(open.out)[1], `waits for pull request #${test} to develop to merge`);
  s.sim.merge(test);
  git(s.main, 'fetch', '-q', 'origin');
  const merged = ci(s, { event: eventFile(ON_MAIN) });
  assert.equal(merged.code, 0, merged.out);
  assert.doesNotMatch(merged.out, TWO_PRS_LINE);
});

test('delivery-models P5: no test-branch pull request fails naming both heads it looked for', (t) => {
  realGit(t);
  const s = scenario();
  const r = ci(s, { event: eventFile(ON_MAIN) });
  assert.equal(r.code, 1, r.out);
  assert.equal(TWO_PRS_LINE.exec(r.out)[1], 'no pull request to develop from feat or feat-develop');
});

test('delivery-models P5: a test-branch pull request merged from the support branch after the first was closed passes', (t) => {
  realGit(t);
  const s = scenario();
  const first = s.sim.create({ base: 'develop', head: 'feat', body: BODY });
  s.sim.close(first);
  git(s.wt, 'push', '-q', 'origin', 'HEAD:refs/heads/feat-develop');
  const second = s.sim.create({ base: 'develop', head: 'feat-develop', body: BODY });
  s.sim.merge(second);
  git(s.main, 'fetch', '-q', 'origin');
  const r = ci(s, { event: eventFile(ON_MAIN) });
  assert.equal(r.code, 0, r.out);
});

test('delivery-models P5: a commit of the test branch in the task branch fails naming it', (t) => {
  realGit(t);
  const s = scenario();
  const { test } = s.openBoth();
  s.sim.merge(test);
  const sha = advanceTest(s);
  git(s.wt, 'merge', '-q', '--no-edit', 'origin/develop');
  prove(s.wt);
  const r = ci(s, { event: eventFile(ON_MAIN) });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, new RegExp(`^ {2}two-prs {2}open {2}${sha.slice(0, 7)} \\(work on develop\\) is on develop and not on main; the task branch never receives develop$`, 'm'));
});

test('delivery-models AC-5: the check fails a base pull request that holds a test-branch commit, naming it', (t) => {
  realGit(t);
  const s = scenario();
  s.openBoth();
  const sha = advanceTest(s);
  git(s.wt, 'merge', '-q', '--no-edit', 'origin/develop');
  prove(s.wt);
  const r = ci(s, { event: eventFile(ON_MAIN), json: true });
  assert.equal(r.code, 1);
  const j = r.json();
  assert.deepEqual(j.twoPrs.foreign, { sha, subject: 'work on develop' });
  assert.equal(j.twoPrs.pass, false);
  assert.equal(j.pass, false);
});

test('delivery-models P5: a GitHub error names the permission and the token', (t) => {
  realGit(t);
  const s = scenario();
  const bin = tmpFolder('devkit-delivery-models-gh-denied-');
  writeFileSync(join(bin, 'gh'), '#!/bin/sh\necho "HTTP 403: Resource not accessible by integration" >&2\nexit 1\n');
  chmodSync(join(bin, 'gh'), 0o755);
  const r = ci(s, { event: eventFile(ON_MAIN), env: { PATH: `${bin}:${s.env.PATH}` } });
  assert.equal(r.code, 1, r.out);
  assert.match(TWO_PRS_LINE.exec(r.out)[1], /^cannot read the pull requests to develop: .*HTTP 403.* \(the job needs pull-requests: read and GH_TOKEN\)$/);
});

test('delivery-models P5: the head\'s config switched to trunk is still judged as two-prs', (t) => {
  realGit(t);
  const s = scenario();
  put(s.wt, { 'openspec/config.yaml': 'schema: devkit-lite\ndevkit:\n  delivery:\n    model: trunk\n' });
  commitAll(s.wt, 'switch the model');
  const r = ci(s, { event: eventFile(ON_MAIN) });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /two-prs {2}open {2}no pull request to develop/);
});

test('delivery-models P5: model trunk-auto on the base is judged as today, with no GitHub call and the same JSON keys (neg)', (t) => {
  realGit(t);
  const s = scenario({ config: 'schema: devkit-lite\ndevkit:\n  delivery:\n    model: trunk-auto\n' });
  const r = ci(s, { event: eventFile(ON_MAIN), json: true });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(Object.keys(r.json()).sort(), ['change', 'head', 'items', 'mode', 'pass', 'readiness', 'schema', 'version']);
  assert.equal(s.sim.calls().length, 0);
});

test('delivery-models P5: a pull request to another base is not judged by the two-prs rules (neg)', (t) => {
  realGit(t);
  const s = scenario();
  const r = ci(s, { base: 'release', event: eventFile(ON_MAIN) });
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /two-prs/);
  assert.equal(s.sim.calls().length, 0);
});

test('delivery-models P5: with several judged changes the rules run once per change', (ctx) => {
  realGit(ctx);
  const s = scenario();
  const dir = (n) => `openspec/changes/${n}`;
  put(s.wt, Object.fromEntries(['proposal.md', 'tasks.md', '.openspec.yaml'].map((f) => [`${dir('feat2')}/${f}`, readFileSync(join(s.wt, dir('feat'), f), 'utf8')])));
  commitAll(s.wt, 'a second change');
  const sha = git(s.wt, 'rev-parse', 'HEAD');
  put(s.wt, {
    [`${dir('feat2')}/evidence.md`]: `Commit: ${sha}\n\n# Evidence\n\n### Acceptance\n| AC | proof | result |\n|---|---|---|\n| AC-1 | proof | pass: t |\n`,
    ...Object.fromEntries(REVIEWS.map((r) => [`${dir('feat2')}/reviews/${r}.md`, `Verdict: approved\nCommit: ${sha}\n\n# Review\n`])),
  });
  commitAll(s.wt, 'its proof');
  const r = ci(s, { id: null, head: 'both', event: eventFile(ON_MAIN) });
  assert.equal(r.code, 1, r.out);
  assert.equal(r.out.split('\n').filter((l) => TWO_PRS_LINE.test(l)).length, 2, r.out);
  assert.match(r.out, /fail: feat: two-prs; feat2: two-prs/);
  assert.equal(listCalls(s).length, 4, 'two lookups (the support branch, the task branch) for each change');
});

test('delivery-models P5 S1: repository.default_branch of the event names the ref the settings are read from', (t) => {
  realGit(t);
  const s = scenario();
  pushBranch(s, 'trunk');
  const r = ci(s, { event: eventFile({ repository: { default_branch: 'trunk' } }), json: true });
  assert.equal(r.json().twoPrs.settingsRef, 'origin/trunk');
  assert.equal(r.code, 1);
});

test('delivery-models P5 S1: pull_request.base.repo.default_branch is read when repository lacks it', (t) => {
  realGit(t);
  const s = scenario();
  pushBranch(s, 'trunk');
  const r = ci(s, { event: eventFile({ pull_request: { base: { repo: { default_branch: 'trunk' } } } }), json: true });
  assert.equal(r.json().twoPrs.settingsRef, 'origin/trunk');
});

test('delivery-models P5 S1: a default branch with no origin/ ref falls to S2 (neg)', (t) => {
  realGit(t);
  const s = scenario();
  pushBranch(s, 'trunk');
  git(s.main, 'symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/trunk');
  const r = ci(s, { event: eventFile({ repository: { default_branch: 'ghost' } }), json: true });
  assert.equal(r.json().twoPrs.settingsRef, 'origin/trunk');
});

test('delivery-models P5 S2: origin/HEAD names the ref when there is no payload', (t) => {
  realGit(t);
  const s = scenario();
  pushBranch(s, 'trunk');
  git(s.main, 'symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/trunk');
  const r = ci(s, { json: true });
  assert.equal(r.json().twoPrs.settingsRef, 'origin/trunk');
});

test('delivery-models P5 S3: with neither, the base ref is read as before this change (neg: a test-branch pull request whose own copy names no model)', (t) => {
  realGit(t);
  const s = scenario();
  const o = s.addWt('other', { from: 'origin/develop' });
  put(o, { 'openspec/config.yaml': 'schema: devkit-lite\n' });
  commitAll(o, 'develop names no model');
  git(o, 'push', '-q', 'origin', 'HEAD:refs/heads/develop');
  git(s.main, 'fetch', '-q', 'origin');
  noOriginHead(s);
  const r = ci(s, { base: 'develop', json: true });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(Object.keys(r.json()).sort(), ['change', 'head', 'items', 'mode', 'pass', 'readiness', 'schema', 'version']);
  assert.equal(s.sim.calls().length, 0);
});

test('delivery-models P5: a base that is not the default branch read through S1 fails naming both, and neither rule runs', (t) => {
  realGit(t);
  const s = scenario();
  pushBranch(s, 'trunk');
  s.openBoth();
  const r = ci(s, { event: eventFile({ repository: { default_branch: 'trunk' } }) });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, NOT_DEFAULT);
  assert.doesNotMatch(r.out, /waits for pull request|no pull request to develop|never receives/);
  assert.equal(listCalls(s).length, 0, 'no GitHub call');
});

test('delivery-models P5: the same configuration read through S3 has no such line (neg)', (t) => {
  realGit(t);
  const s = scenario();
  pushBranch(s, 'trunk');
  noOriginHead(s);
  const r = ci(s);
  assert.doesNotMatch(r.out, NOT_DEFAULT);
  assert.match(r.out, /two-prs {2}open {2}no pull request to develop/);
});

// ---------------------------------------------------------------- the workflow template (D-7)

for (const label of ['devkit-reviews.yml']) {
  test(`delivery-models P5 workflow (${label}): the job reads pull requests and the checker gets GH_TOKEN, the token staying read-only`, () => {
    const yml = readFileSync(join(HERE, '..', 'skills', 'devkit', 'templates', label), 'utf8');
    assert.match(yml, /^permissions:\n {2}contents: read\n {2}pull-requests: read\n/m);
    assert.match(yml, /- run: node "\$RUNNER_TEMP\/deliver-check\.mjs" --ci\n {8}env:\n {10}GH_TOKEN: \$\{\{ github\.token \}\}\n/);
    assert.doesNotMatch(yml, /: write/);
  });
}
