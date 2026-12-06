// delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 2 of 2 (suite-speed D-11; the other part is delivery-train.test.mjs).
// Tests of `depart --update`, the command line, the lock record and the verb, the documents, devkit-reviews on a train, what follows the train's merge and the real run. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `. What the two parts share is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { tmpFolder } from './test-tmp.mjs';
import { put, commitAll } from './test-fixtures.mjs';
import * as guard from './guard.mjs';
import * as deliver from './deliver-check.mjs';
import * as release from './release-merge.mjs';
import { MESSAGES, render } from './change-loop.mjs';
import {
  GIT_ENV, git, SUITE, block, trunkAuto, configRepo, startRun, optedIn, GREEN, PENDING, PARTS, recordText, prove, project, addChange, headOf,
  launchTrain, boardedOf, SPEC, train, perform, depEnv, departIn, nextIn, roadmapOfIds, RELEASE_BASE, bumpFiles, gitOf, showOn, addArchive,
  SUITE_COUNTER, countRuns, recordOn, noScratch, liveTrain, trainLoopFile, endOf, projectConfig, reviewsCli, ciIn, bothOnTrain, mergeTrain, holdLock, reportingSuite,
} from './delivery-train-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- P9 depart --update

test('delivery-train P9 depart --update: the base merged into the train, the suite once more, the record rewritten, one commit; then the push', (t) => {
  realGit(t);
  const counter = SUITE_COUNTER();
  const p = project({ train: `echo run >> ${counter}`, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: bumpFiles('0.7.0', 'alpha') });
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  assert.equal(perform(p, nextIn(p).action).status, 0); // push
  assert.equal(perform(p, nextIn(p).action).status, 0); // open the pull request
  const number = p.sim.prs().find((pr) => pr.head === 'train/1').number;
  p.t.commitOrigin(bumpFiles('0.7.0', 'base moves'), 'an unboarded change merged');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  const behind = nextIn(p);
  assert.equal(behind.action.step, 'update-train');
  const before = gitOf(p, 'rev-parse', 'train/1');

  const r = departIn(p, { update: true });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.equal(countRuns(counter), 2, 'the suite ran once more');
  const head = gitOf(p, 'rev-parse', 'train/1');
  assert.deepEqual(gitOf(p, 'rev-list', '--parents', '-n', '1', 'train/1~1').split(' ').slice(1), [before, gitOf(p, 'rev-parse', 'origin/main')], 'the base merged into the train');
  assert.equal(gitOf(p, 'rev-list', '--count', '--first-parent', `${before}..${head}`), '2', 'the merge and one commit for the record');
  assert.equal(gitOf(p, 'log', '-1', '--format=%s', 'train/1'), 'chore(train): record train 1 after merging main');
  const record = recordOn(p, 'train/1', 1);
  assert.deepEqual([record.result, record.ranAt, record.baseSha], ['passed', gitOf(p, 'rev-parse', 'train/1~1'), gitOf(p, 'rev-parse', 'origin/main')]);
  assert.equal(JSON.parse(showOn(p, 'train/1', 'plugins/a/.claude-plugin/plugin.json')).version, '0.8.0', 'the train\'s release renumbered above the base\'s');
  const runs = [...showOn(p, 'train/1', 'openspec/trains/1.md').matchAll(/^\| (\d) \|[^|]*\| `[0-9a-f]{40}` \| (\w+) \|$/gm)].map((m) => [m[1], m[2]]);
  assert.deepEqual(runs, [['1', 'passed'], ['2', 'passed']]);
  assert.equal(nextIn(p).action.step, 'push-train', 'what the update made is pushed by the session');
  noScratch(p);
});

test('delivery-train P9 depart --update: a suite that fails after the base merged is recorded as failed and ends blocked naming the base', (t) => {
  realGit(t);
  const p = project({ train: 'if test -e src/from-the-base.txt; then echo base-broke-it; exit 1; fi' });
  addChange(p, 'alpha');
  assert.equal(departIn(p).code, 0);
  assert.equal(perform(p, nextIn(p).action).status, 0);
  assert.equal(perform(p, nextIn(p).action).status, 0);
  p.t.commitOrigin({ 'src/from-the-base.txt': 'x\n' }, 'the base changes');
  const r = departIn(p, { update: true });
  assert.deepEqual([r.code, r.out.result], [2, 'blocked']);
  assert.equal(r.out.reply, render('en', 'train-blocked', { error: r.out.error }));
  assert.match(r.out.error, /after merging main/);
  assert.match(r.out.error, /base-broke-it/);
  const record = recordOn(p, 'train/1', 1);
  assert.equal(record.result, 'failed');
  assert.equal(showOn(p, 'train/1', 'openspec/trains/1.md').includes('## Runs'), true);
  noScratch(p);
});

// ---------------------------------------------------------------- a red update and what a rewrite keeps (train-failure-record D-8, D-9)

const X_TEST = 'plugins/x/hooks/x.test.mjs';
const X_FLAT = 'plugins.x.hooks.x.test.mjs';
const CLASH = { file: X_TEST, name: 'beta clash', error: 'AssertionError: clash\n    at x' };
const BASE_BREAKS = { 'src/base-broke.txt': 'broke\n' };
const BASE_FIXES = { 'src/base-fixed.txt': 'fixed\n' };
// Red with `beta` on the train, and on a base that broke until it is fixed; the report names `tests` and keeps one TAP file.
const updateSuite = (tests = [CLASH]) => reportingSuite({ fail: 'test -e src/beta.txt || { test -e src/base-broke.txt && ! test -e src/base-fixed.txt; }', tests, taps: [{ file: X_TEST, text: 'TAP version 13\nnot ok 1 - clash\n' }] });
const recordText1 = (p) => showOn(p, 'train/1', 'openspec/trains/1.md');
// The `## <title>` sections of a record whose title starts with `Failure of`, each without its trailing blank lines.
const failureSections = (text) => text.split(/^(?=## )/m).filter((s) => s.startsWith('## Failure of ')).map((s) => s.trimEnd());
const tablesOf = (text) => text.slice(text.indexOf('## Boarded'), text.indexOf('## Runs'));
const lastCommit = (p) => gitOf(p, 'diff-tree', '--no-commit-id', '--name-only', '-r', 'train/1').split('\n').sort();
const blobs = (p, rev) => gitOf(p, 'ls-tree', '-r', rev, 'openspec/trains/1/');
// A departure of `ids` in that order with `red` left red (`beta`), its train pushed and on a pull request.
function openTrain(ids, { suite = updateSuite(), leave = [], red = ['beta'], files } = {}) {
  const p = project({ train: suite, files });
  ids.forEach((id, i) => addChange(p, id, { at: `2026-11-23T10:${i}0:00Z` }));
  const r = departIn(p, { leave: leave.map((id) => ({ number: p.changes[id].number, why: 'not today' })) });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.left.map((l) => l.id), [...leave, ...red]);
  assert.equal(perform(p, nextIn(p).action).status, 0); // push
  assert.equal(perform(p, nextIn(p).action).status, 0); // open the pull request
  return { p, number: p.sim.prs().find((pr) => pr.head === 'train/1').number, runs: r.out.runs };
}
// The base moves by `files` and the train, now behind, is brought up to date.
function updateWith({ p, number }, files) {
  p.t.commitOrigin(files, 'an unboarded change merged');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  return departIn(p, { update: true });
}

// Invariant, of the tests below: a rewrite of the record keeps every failure section it held, and a red one adds the run's own with
// its failing tests and TAP files, in the record's one commit. Layer: `depart --update`, real git and the simulated GitHub.
// Suite: delivery-train-after.test.mjs.
test('train-failure-record AC-5 a red update records its failing tests and commits their TAP, keeping the leaver\'s details', (t) => {
  realGit(t);
  const train1 = openTrain(['alpha', 'beta']);
  const { p } = train1;
  const [before, filesBefore] = [recordText1(p), blobs(p, 'train/1')];
  const head = gitOf(p, 'rev-parse', 'train/1');
  const r = updateWith(train1, BASE_BREAKS);
  assert.deepEqual([r.code, r.out.result], [2, 'blocked'], JSON.stringify(r.out));
  assert.match(r.out.error, /after merging main/);
  const k = train1.runs + 1;
  const file = `openspec/trains/1/run-${k}__${X_FLAT}.tap`;
  assert.equal(gitOf(p, 'rev-list', '--count', '--first-parent', `${head}..train/1`), '2', 'the merge and one commit for the record');
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md', file]);
  assert.equal(showOn(p, 'train/1', file), 'TAP version 13\nnot ok 1 - clash');
  assert.ok(blobs(p, 'train/1').includes(filesBefore), 'the leaver\'s TAP file is unchanged');
  const [beta, run, ...rest] = failureSections(recordText1(p));
  assert.deepEqual([[beta], rest], [failureSections(before), []]);
  assert.match(beta, /### Failing tests/);
  assert.ok(run.startsWith(`## Failure of run ${k} after merging \`main\`\n\n\`\`\`text\nthe suite is red\n\`\`\`\n\n### Failing tests\n`), run);
  assert.ok(run.includes(`1 failing test in the run of \`alpha\` at \`${gitOf(p, 'rev-parse', 'train/1~1')}\`.`), run);
  assert.ok(run.includes('test: beta clash\nAssertionError: clash') && run.includes(`- \`${file}\``), run);
  assert.equal(recordOn(p, 'train/1', 1).result, 'failed');
  assert.equal(git(join(p.t.main, '.claude', 'worktrees', 'train-1'), 'status', '--porcelain'), '');
  noScratch(p);
});

test('train-failure-record AC-5 held: a red update of a record with a held row and a red leaver\'s details keeps both', (t) => {
  realGit(t);
  const train1 = openTrain(['alpha', 'beta', 'gamma'], { leave: ['alpha'] });
  const { p } = train1;
  const [before, filesBefore] = [recordText1(p), blobs(p, 'train/1')];
  const r = updateWith(train1, BASE_BREAKS);
  assert.equal(r.code, 2, JSON.stringify(r.out));
  const after = recordText1(p);
  assert.equal(tablesOf(after), tablesOf(before));
  assert.match(tablesOf(after), /\| `alpha` \| #\d+ \| `[0-9a-f]{40}` \| held \| not today \|/);
  const k = train1.runs + 1;
  const sections = failureSections(after);
  assert.deepEqual(sections.slice(0, -1), failureSections(before));
  assert.match(sections[0], /^## Failure of `beta`[\s\S]*### Failing tests/);
  assert.match(sections.at(-1), new RegExp(`^## Failure of run ${k} after merging \`main\``));
  assert.ok(blobs(p, 'train/1').includes(filesBefore), 'the leaver\'s TAP file is unchanged');
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md', `openspec/trains/1/run-${k}__${X_FLAT}.tap`]);
});

test('train-failure-record D-8 green: a green update keeps the record\'s failure details and adds no failure section', (t) => {
  realGit(t);
  const train1 = openTrain(['alpha', 'beta', 'gamma'], { leave: ['alpha'] });
  const { p } = train1;
  assert.equal(updateWith(train1, BASE_BREAKS).code, 2); // so that the record holds a run's section beside the leaver's
  const [before, filesBefore] = [recordText1(p), blobs(p, 'train/1')];
  assert.equal(failureSections(before).length, 2);
  const r = updateWith(train1, BASE_FIXES);
  assert.deepEqual([r.code, r.out.result], [0, 'passed'], JSON.stringify(r.out));
  const after = recordText1(p);
  assert.equal(tablesOf(after), tablesOf(before));
  assert.deepEqual(failureSections(after), failureSections(before));
  assert.equal(blobs(p, 'train/1'), filesBefore);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md']);
  noScratch(p);
});

test('train-failure-record D-9 bound: a red update of a record whose kept failing-test text already reaches 40000 characters keeps it whole, names no new test and counts them all', (t) => {
  realGit(t);
  const entry = (error) => `#### 1. \`${X_TEST}\`\n\n\`\`\`text\ntest: t\n${error}\n\`\`\``;
  const error = 'e'.repeat(40000 - entry('').length);
  const train1 = openTrain(['alpha', 'beta'], { suite: updateSuite([{ file: X_TEST, name: 't', error }]) });
  const { p } = train1;
  const before = failureSections(recordText1(p));
  assert.equal(entry(error).length, 40000);
  assert.ok(before[0].includes(entry(error)), 'the leaver\'s kept entry takes the whole bound');
  assert.equal(updateWith(train1, BASE_BREAKS).code, 2);
  const [beta, run] = failureSections(recordText1(p));
  assert.equal(beta, before[0]);
  assert.match(run, /### Failing tests\n\n1 failing test in the run of `alpha` at `[0-9a-f]{40}`\.\n\n### /);
  assert.ok(!run.includes('#### '), run.slice(0, 2000));
  assert.ok(run.includes('### Left out\n\n- 1 more failing tests are not named (the record\'s size limit of 40000 characters).'), run);
});

// Invariant: a report never stops an update, however long the path it names. Layer: `depart --update`, real git and the
// simulated GitHub. Suite: delivery-train-after.test.mjs.
test('train-failure-record AC-5 long path: a red update commits a failing file\'s TAP under its 200-byte hashed name', (t) => {
  realGit(t);
  const long = `plugins/${`${'a'.repeat(40)}/`.repeat(7)}x.mjs`;
  assert.equal(long.length, 300);
  const suite = reportingSuite({ fail: 'test -e src/beta.txt || test -e src/base-broke.txt', tests: [CLASH], taps: [{ file: long, text: 'TAP version 13\nnot ok 1 - long\n' }] });
  const train1 = openTrain(['alpha', 'beta'], { suite });
  const { p } = train1;
  const r = updateWith(train1, BASE_BREAKS);
  assert.deepEqual([r.code, r.out.result], [2, 'blocked'], JSON.stringify(r.out));
  assert.match(r.out.error, /after merging main/);
  const k = train1.runs + 1;
  const name = `${`run-${k}__${long.replaceAll('/', '.')}`.slice(0, 187)}-${createHash('sha256').update(long).digest('hex').slice(0, 8)}.tap`;
  const file = `openspec/trains/1/${name}`;
  assert.equal(Buffer.byteLength(name), 200);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md', file]);
  assert.equal(showOn(p, 'train/1', file), 'TAP version 13\nnot ok 1 - long');
  assert.ok(failureSections(recordText1(p)).at(-1).includes(`### TAP files\n\n- \`${file}\``), recordText1(p));
  noScratch(p);
});

// Invariant: a TAP file that cannot be copied never stops an update, and the record names it. Layer: `depart --update`, real git
// and the simulated GitHub. Suite: delivery-train-after.test.mjs.
test('train-failure-record AC-8 copy error: a red update whose TAP folder path is held by a file names the failing file as not kept and commits the record', (t) => {
  realGit(t);
  const train1 = openTrain(['alpha'], { red: [] }); // nobody leaves, so the train holds no TAP folder
  const { p } = train1;
  const r = updateWith(train1, { ...BASE_BREAKS, 'openspec/trains/1': 'in the way\n' });
  assert.deepEqual([r.code, r.out.result], [2, 'blocked'], JSON.stringify(r.out));
  assert.match(r.out.error, /after merging main/);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md']);
  const run = failureSections(recordText1(p)).at(-1);
  assert.ok(run.includes(`### TAP files\n\n- \`${X_TEST}\` (not kept: the copy failed)`), run);
  assert.equal(recordOn(p, 'train/1', 1).result, 'failed');
  assert.equal(git(join(p.t.main, '.claude', 'worktrees', 'train-1'), 'status', '--porcelain'), '');
  noScratch(p);
});

// Invariant: a record a red update wrote is one the next update reads, whatever the suite printed. Layer: `depart --update`,
// real git and the simulated GitHub. Suite: delivery-train-after.test.mjs.
test('train-failure-record AC-5 indented fence: a red update whose output holds an indented fence line writes a record the next update reads', (t) => {
  realGit(t);
  const suite = "if test -e src/base-broke.txt && ! test -e src/base-fixed.txt; then printf 'actual:\\n   ```\\nsuite: 1 fail\\n'; exit 1; fi";
  const train1 = openTrain(['alpha'], { suite, red: [] });
  const { p } = train1;
  assert.equal(updateWith(train1, BASE_BREAKS).code, 2);
  assert.ok(recordText1(p).includes('actual:\n   ```\nsuite: 1 fail'), recordText1(p));
  const r = updateWith(train1, BASE_FIXES);
  assert.deepEqual([r.code, r.out.result], [0, 'passed'], JSON.stringify(r.out));
  assert.equal(failureSections(recordText1(p)).length, 1);
  noScratch(p);
});

// Invariant: a red update writes its run's section whether or not the suite left a report. Layer: `depart --update`, real git and
// the simulated GitHub. Suite: delivery-train-after.test.mjs.
test('train-failure-record AC-5 no report: a red update whose suite writes no report records the run\'s section with its output tail and commits no folder', (t) => {
  realGit(t);
  const train1 = openTrain(['alpha'], { suite: 'if test -e src/base-broke.txt; then echo base-broke-it; exit 1; fi', red: [] });
  const { p } = train1;
  assert.equal(updateWith(train1, BASE_BREAKS).code, 2);
  const run = failureSections(recordText1(p)).at(-1);
  assert.equal(run, `## Failure of run ${train1.runs + 1} after merging \`main\`\n\n\`\`\`text\nbase-broke-it\n\`\`\``);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md']);
  assert.equal(blobs(p, 'train/1'), '');
  noScratch(p);
});

// Invariant: a project's ignore rules cannot drop a TAP file the record names. Layer: `depart --update`, real git and the
// simulated GitHub. Suite: delivery-train-after.test.mjs.
test('train-failure-record AC-5 ignored: a red update in a project whose .gitignore holds *.tap commits its TAP files', (t) => {
  realGit(t);
  const train1 = openTrain(['alpha', 'beta'], { files: { '.gitignore': '*.tap\n' } });
  const { p } = train1;
  assert.equal(updateWith(train1, BASE_BREAKS).code, 2);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md', `openspec/trains/1/run-${train1.runs + 1}__${X_FLAT}.tap`]);
  noScratch(p);
});

test('delivery-train P9 depart --update: with no open train there is nothing to update', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'alpha');
  const r = departIn(p, { update: true });
  assert.deepEqual([r.code, r.out.result], [2, 'blocked']);
  assert.match(r.out.error, /no open train/);
});

// ---------------------------------------------------------------- P9 the command line: main and wait

test('delivery-train P9 main: next prints the action as JSON with its exit code, and an unknown subcommand is a usage error', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'alpha');
  const r = train.main(['next', '--lang', 'en'], { cwd: p.t.main, env: depEnv(p) });
  assert.equal(r.code, 0);
  const action = JSON.parse(r.stdout);
  assert.deepEqual([action.version, action.kind, action.step], [1, 'session', 'depart']);
  const idle = project();
  const waiting = train.main(['next', '--lang', 'en'], { cwd: idle.t.main, env: depEnv(idle) });
  assert.equal(waiting.code, 1);
  assert.equal(JSON.parse(waiting.stdout).end.why, 'train-nothing');
  const bad = train.main(['teleport', '--lang', 'en'], { cwd: p.t.main, env: depEnv(p) });
  assert.equal(bad.code, 3);
  assert.equal(JSON.parse(bad.stdout).version, 1);
  assert.equal(train.main(['next', '--lang', 'en', '--bogus'], { cwd: p.t.main, env: depEnv(p) }).code, 3);
});

test('delivery-train P9 main: depart prints its result and the exit code of the departure', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const r = train.main(['depart', '--lang', 'en'], { cwd: p.t.main, env: depEnv(p), tmp: p.scratch });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual([JSON.parse(r.stdout).n, JSON.parse(r.stdout).result], [1, 'passed']);
  const again = train.main(['depart', '--lang', 'en'], { cwd: p.t.main, env: depEnv(p), tmp: p.scratch });
  assert.equal(again.code, 2, 'train 1 is not pushed yet, so it is under way: a second departure is refused');
  assert.equal(JSON.parse(again.stdout).result, 'blocked');
  assert.match(JSON.parse(again.stdout).error, /train 1/);
  assert.equal(gitOf(p, 'for-each-ref', '--format=%(refname:short)', 'refs/heads/train'), 'train/1');
});

test('delivery-train P9 wait: polls next and prints the action once it differs from the first', async (t) => {
  realGit(t);
  const p = project({ model: 'trunk' });
  addChange(p, 'alpha');
  const { number } = liveTrain(p);
  p.sim.setChecks(number, PENDING);
  const sleeps = [];
  const sleep = async (seconds) => { sleeps.push(seconds); if (sleeps.length === 2) p.sim.setChecks(number, GREEN); };
  const r = await train.runCommand(['wait', '--lang', 'en'], { cwd: p.t.main, env: { ...depEnv(p), DEVKIT_POLL_SECONDS: '7' }, sleep });
  assert.equal(r.code, 0);
  assert.equal(JSON.parse(r.stdout).end.why, 'train-ready');
  assert.deepEqual(sleeps, [7, 7]);
  const idle = project();
  const now = await train.runCommand(['wait', '--lang', 'en'], { cwd: idle.t.main, env: depEnv(idle), sleep: () => assert.fail('an end that is not a wait on GitHub returns at once') });
  assert.equal(JSON.parse(now.stdout).end.why, 'train-nothing');
});

// ---------------------------------------------------------------- taking a pull request off: the command line (train-draft-boarding D-4)

const departMain = (cwd, p, args, gh) => {
  const r = train.main(['depart', ...args], { cwd, env: depEnv(p), tmp: p.scratch, gh });
  return { code: r.code, out: JSON.parse(r.stdout) };
};
const UPDATE_REFUSAL = '--leave cannot be given with --update: close the train\'s pull request and depart again';

// Invariant: a bad request to take a pull request off is refused with its exact error before git, GitHub or the lock is touched;
// punctuation the record can hold is accepted. Layer: the command line. Suite: delivery-train-after.test.mjs.
test('delivery-train draft T22: each bad --leave request is exit 2 with its error and the train-refused reply, with no gh call and no lock', () => {
  const p = project({ train: 'true' });
  const calls = [];
  const gh = (args) => { calls.push(args); return { status: 1, stdout: '', stderr: 'no gh call is expected', missing: false, timedOut: false }; };
  const lock = holdLock(p, 1); // a request that reached the lock would answer `running`
  const reason = (why) => ['--leave', '12', '--why', why];
  const cases = [
    [['--leave', 'abc', '--why', 'x'], '--leave abc is not a pull request number'],
    [['--leave', '0', '--why', 'x'], '--leave 0 is not a pull request number'],
    [['--leave', '12', '--why', 'x', '--leave', '#12', '--why', 'y'], '--leave 12 is given twice'],
    [['--leave', '12'], '--leave 12 has no --why'],
    [['--leave', '#12', '--leave', '13', '--why', 'x'], '--leave 12 has no --why'],
    [['--why', 'x'], '--why has no --leave before it'],
    [[...reason('x'), '--why', 'y'], '--why has no --leave before it'],
    [['--why', 'x', '--leave', 'abc'], '--why has no --leave before it'],
    [reason('  '), 'the reason of --leave 12 is empty'],
    [reason('a | b'), 'the reason of --leave 12 holds a "|", which breaks the record\'s table'],
    [reason('the `x` call'), 'the reason of --leave 12 holds a backtick, which breaks the record\'s code spans'],
    [reason('one\ntwo'), 'the reason of --leave 12 holds a line break, which breaks the record\'s table'],
    [reason('one\rtwo'), 'the reason of --leave 12 holds a line break, which breaks the record\'s table'],
    [['--update', ...reason('x')], UPDATE_REFUSAL],
  ];
  for (const cwd of [p.t.main, tmpFolder('devkit-train-nogit-')]) {
    for (const [args, error] of cases) {
      for (const lang of ['en', 'pt-BR']) {
        const r = departMain(cwd, p, [...args, '--lang', lang], gh);
        assert.deepEqual([r.code, r.out], [2, { version: 1, result: 'refused', error, reply: render(lang, 'train-refused', { error }) }], `${args.join(' ')} (${lang})`);
      }
    }
  }
  assert.deepEqual(calls, []);
  assert.equal(existsSync(lock), true, 'the lock of the other departure is left alone');
  assert.equal(render('en', 'train-refused', { error: 'x' }), 'The departure was refused, and nothing was built: x.');
  assert.equal(render('pt-BR', 'train-refused', { error: 'x' }), 'A partida foi recusada, e nada foi construído: x.');
  const accepted = departMain(p.t.main, p, ['--leave', '#12', '--why', 'red: see #3 (50% of runs)', '--lang', 'en'], gh);
  assert.deepEqual([accepted.code, accepted.out.result], [1, 'running'], 'an accepted request goes on to the lock');
  assert.equal(train.leaveProblem([{ number: 12, why: 'red: see #3 (50% of runs)' }], { update: false }), null);
  assert.equal(train.leaveProblem([{ number: 12, why: ' trailing\n' }], { update: false }), null, 'the reason is trimmed first');
  assert.equal(train.leaveProblem([{ number: 12, why: '' }], { update: false }), 'the reason of --leave 12 is empty');
  assert.equal(train.leaveProblem([], { update: true }), null);
  assert.deepEqual(train.depart(p.t.main, { env: depEnv(p), tmp: p.scratch, lang: 'en', gh, leave: [{ number: 12, why: 'a|b' }] }).out.result, 'refused', 'the API refuses what the command line refuses');
  for (const args of [['--leave'], ['--leave', '12', '--why'], ['--leave', 'abc', '--bogus'], ['--leave', '12', '--why', 'x', 'extra']]) {
    assert.equal(departMain(p.t.main, p, ['--lang', 'en', ...args], gh).code, 3, `${args.join(' ')} is a usage error`);
  }
  assert.deepEqual(calls, []);
});

// Invariant: a `--why` whose next argument is an option of `depart` is refused with its exact error before git, GitHub or the
// lock is touched, and the option is never the reason. Layer: the command line, on the fake git. Suite: delivery-train-after.test.mjs.
test('delivery-train leave-checks T22a: a --why followed by an option of depart has no reason and is refused, the option not read as the reason, with no gh call and no lock', () => {
  const p = project({ train: 'true' });
  const calls = [];
  const gh = (args) => { calls.push(args); return { status: 1, stdout: '', stderr: 'no gh call is expected', missing: false, timedOut: false }; };
  const lock = holdLock(p, 1); // a request that reached the lock would answer `running`
  const noReason = (option) => `--leave 12: --why has no reason (the next argument is the option ${option})`;
  const cases = [
    [['--leave', '12', '--why', '--update'], noReason('--update')],
    [['--leave', '12', '--why'], noReason('--lang')],
    [['--leave', '12', '--why', '--leave', '13', '--why', 'x'], noReason('--leave')],
    [['--leave', '12', '--why', '--why', 'x'], noReason('--why')],
    [['--why', '--update'], '--why has no --leave before it'],
  ];
  for (const cwd of [p.t.main, tmpFolder('devkit-train-nogit-')]) {
    for (const [args, error] of cases) {
      for (const lang of ['en', 'pt-BR']) {
        const r = departMain(cwd, p, [...args, '--lang', lang], gh);
        assert.deepEqual([r.code, r.out], [2, { version: 1, result: 'refused', error, reply: render(lang, 'train-refused', { error }) }], `${args.join(' ')} --lang ${lang}`);
      }
    }
  }
  assert.deepEqual(calls, []);
  assert.equal(existsSync(lock), true, 'the lock of the other departure is left alone');
  const free = departMain(p.t.main, p, ['--leave', '#12', '--why', '--force-it', '--lang', 'en'], gh);
  assert.deepEqual([free.code, free.out.result], [1, 'running'], 'a reason that starts with -- and is no option of depart goes on to the lock');
  assert.deepEqual(calls, []);
});

// Invariant: the exported `depart()` refuses a repeated number with the same text as the command line before git, GitHub or the
// lock is touched. Layer: the exported depart() and leaveProblem, on the fake git. Suite: delivery-train-after.test.mjs.
test('delivery-train leave-checks T22b: depart() refuses a number given twice in leave with the command line\'s text, checked in leave order, with no gh call and no lock', () => {
  const p = project({ train: 'true' });
  const calls = [];
  const gh = (args) => { calls.push(args); return { status: 1, stdout: '', stderr: 'no gh call is expected', missing: false, timedOut: false }; };
  const lock = holdLock(p, 1);
  const error = '--leave 12 is given twice';
  for (const lang of ['en', 'pt-BR']) {
    const r = train.depart(p.t.main, { env: depEnv(p), tmp: p.scratch, lang, gh, leave: [{ number: 12, why: 'x' }, { number: 12, why: 'y' }] });
    assert.deepEqual(r, { code: 2, out: { version: 1, result: 'refused', error, reply: render(lang, 'train-refused', { error }) } }, lang);
  }
  assert.equal(departMain(p.t.main, p, ['--leave', '12', '--why', 'x', '--leave', '12', '--why', 'y', '--lang', 'en'], gh).out.error, error, 'the command line gives the same text');
  assert.equal(train.leaveProblem([{ number: 12, why: 'x' }, { number: 13, why: 'x' }, { number: 12, why: '' }], { update: false }), error, 'the repeat comes before the later empty reason');
  assert.equal(train.leaveProblem([{ number: 12, why: 'x' }, { number: 12, why: 'y' }], { update: true }), error, 'the repeat comes before the --update check');
  assert.equal(train.leaveProblem([{ number: 12, why: '' }, { number: 12, why: 'x' }], { update: false }), 'the reason of --leave 12 is empty', 'an earlier unfit reason comes first');
  assert.equal(train.leaveProblem([{ number: 12, why: 'x' }, { number: 13, why: 'y' }], { update: false }), null);
  assert.deepEqual(calls, []);
  assert.equal(existsSync(lock), true, 'the lock of the other departure is left alone');
});

// Invariant: nothing is taken off an open train: `depart --update --leave` leaves its branch and its record as they are.
// Layer: the command line, real git. Suite: delivery-train-after.test.mjs.
test('delivery-train draft T23: depart --update --leave is refused and the open train is unchanged', (t) => {
  realGit(t);
  const { p, number, n } = bothOnTrain();
  p.t.commitOrigin({ 'src/from-the-base.txt': 'x\n' }, 'the base changes');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  const before = [gitOf(p, 'rev-parse', `train/${n}`), showOn(p, `train/${n}`, `openspec/trains/${n}.md`)];
  const r = departMain(p.t.main, p, ['--update', '--leave', String(p.changes.alpha.number), '--why', 'x', '--lang', 'en']);
  assert.deepEqual([r.code, r.out.result, r.out.error], [2, 'refused', UPDATE_REFUSAL]);
  assert.deepEqual([gitOf(p, 'rev-parse', `train/${n}`), showOn(p, `train/${n}`, `openspec/trains/${n}.md`)], before);
});

// ---------------------------------------------------------------- P12 the lock record, P13 the verb

const tLine = (extra) => JSON.stringify({ parentUuid: null, isSidechain: false, userType: 'external', cwd: '/scratch', sessionId: 's-1', version: '2.1.326', uuid: 'u-1', timestamp: '2026-11-21T10:00:00.000Z', ...extra });
const typedLine = (args) => tLine({ type: 'user', message: { role: 'user', content: `<command-message>devkit</command-message>\n<command-name>/devkit</command-name>\n<command-args>${args}</command-args>` } });
const printedLine = (text) => tLine({ type: 'user', message: { role: 'user', content: [{ tool_use_id: 't-1', type: 'tool_result', content: text, is_error: false }] }, toolUseResult: { stdout: text, stderr: '', interrupted: false, isImage: false, noOutputExpected: false } });
function transcriptOf(...lines) {
  const file = join(tmpFolder('devkit-train-transcript-'), 's-1.jsonl');
  writeFileSync(file, `${lines.join('\n')}\n`);
  return { transcript_path: file };
}

test('delivery-train P12: a typed /devkit train keeps a roadmap run and a typed /devkit change after it still ends it', () => {
  const run = (...lines) => guard.roadmapRunOf(transcriptOf(...lines));
  assert.equal(run(typedLine('roadmap 2'), printedLine('devkit-roadmap: 2\n{}'), typedLine('train'))?.command, 'roadmap 2');
  assert.equal(run(typedLine('roadmap 2'), typedLine('train'), printedLine('devkit-roadmap: 2\n{}'))?.command, 'roadmap 2', 'train between the command and its line');
  assert.equal(run(typedLine('train'), printedLine('devkit-roadmap: 2\n{}')), null, 'it starts no run');
  assert.equal(run(typedLine('roadmap 2'), printedLine('devkit-roadmap: 2\n{}'), typedLine('train'), typedLine('change x')), null, 'change after it ends the run (neg)');
  assert.equal(run(typedLine('roadmap 2'), printedLine('devkit-roadmap: 2\n{}'), typedLine('trains')), null, 'another word starting with train ends it (neg)');
  assert.equal(guard.runOf(transcriptOf(typedLine('change x'), printedLine('devkit-run: feat\n{}'), typedLine('train'))), null, 'a change run is ended by it');
});

test('delivery-train P13: /devkit train starts the verb, with text after it is refused, and a refused train setting stops it', () => {
  const root = configRepo(optedIn(trunkAuto(`"${SUITE}"`)));
  for (const lang of ['en', 'pt-BR']) {
    const ok = startRun(root, 'train', lang);
    assert.deepEqual([ok.code, ok.body.mode, ok.body.verb, ok.body.reply], [0, 'train', 'train', undefined], lang);
    const args = startRun(root, 'train now', lang);
    assert.deepEqual([args.body.mode, args.body.reply], ['train-args', render(lang, 'train-args')], lang);
    const off = startRun(configRepo(optedIn('devkit:\n  language: en\n')), 'train', lang);
    assert.equal(off.body.mode, 'train', 'with no train key the verb still starts: the departure script answers train-off');
  }
  const two = configRepo(optedIn(block('    model: two-prs\n    base: main\n    test_branch: develop\n', `    train: "${SUITE}"\n`)));
  assert.equal(startRun(two, 'train').body.mode, 'setting-unknown');
  assert.equal(startRun(two, 'train').body.reply, render('en', 'train-model'));
  assert.equal(startRun(configRepo(null), 'train').body.mode, 'not-set-up');
  assert.match(render('en', 'train-args'), /\/devkit train/);
});

test('delivery-train P13: the reply to an unknown verb names /devkit train, in order, in both languages', () => {
  assert.match(render('en', 'verb-unknown'), /So far \/devkit change, \/devkit roadmap, \/devkit status, \/devkit setup, \/devkit project and \/devkit train exist/);
  assert.match(render('en', 'verb-unknown'), /or \/devkit train to send the boarded changes on one train\.$/);
  assert.match(render('pt-BR', 'verb-unknown'), /^Por enquanto existem \/devkit change, \/devkit roadmap, \/devkit status, \/devkit setup, \/devkit project e \/devkit train/);
  assert.match(render('pt-BR', 'verb-unknown'), /\/devkit train para mandar as changes embarcadas em um trem só\.$/);
  const unknown = startRun(configRepo(optedIn(trunkAuto(`"${SUITE}"`))), 'teleport');
  assert.equal(unknown.body.mode, 'unknown-verb');
});

test('delivery-train loop: the new train replies exist in both languages, each with its own text', () => {
  for (const key of ['train-off', 'train-running', 'train-nothing', 'train-empty', 'train-blocked', 'train-base-red', 'train-checks', 'train-auto-merge-on', 'train-ready', 'train-delivered', 'train-args', 'train-refused', 'train-held-stay', 'waiting-draft', 'gate.draft', 'blocked-why.archive-held']) {
    assert.ok(MESSAGES.en[key] && MESSAGES['pt-BR'][key], key);
    assert.notEqual(MESSAGES.en[key], MESSAGES['pt-BR'][key], key);
  }
});

// ---------------------------------------------------------------- P10 the documents follow

const here = dirname(fileURLToPath(import.meta.url));
const repoFile = (...parts) => readFileSync(join(here, '..', '..', '..', ...parts), 'utf8');
const sliceOf = (text, from, to) => text.slice(text.indexOf(from), to ? text.indexOf(to, text.indexOf(from) + from.length) : undefined);

// Invariant: the page of the delivery train says where a red run's failures are kept and what bounds them. Layer: the documents.
// Suite: delivery-train-after.test.mjs.
test('train-failure-record D-12 the delivery train section names the report folder, the failing tests, the TAP folders, the limits and the base-red record', () => {
  const section = sliceOf(repoFile('docs', 'openspec-flow.md'), '### The delivery train', '\n## CI');
  const parts = {
    'The departure.': [sliceOf(section, '**The departure.**', '**'), [/`## Failure of run <k> after merging <base>`/, /run's tail and failing tests/, /TAP files are committed in `openspec\/trains\/<n>\/` in the same commit/, /every failure section the record held is kept/]],
    'The record.': [sliceOf(section, '**The record.**', '**'), [/the failing tests \(file, name, error\) of that run when its suite wrote a report/, /TAP kept in `openspec\/trains\/<n>\/`, committed with the record and named in it/]],
    'A red train.': [sliceOf(section, '**A red train.**', '**'), [
      /new empty folder named in `DEVKIT_TRAIN_REPORT_DIR`/, /version 1 report/, /`scripts\/test-suite\.mjs`/, /never changes a run's result/, /named in the record with its reason/, /keeps the tail alone/,
      /20 lines of error per test/, /50 tests named/, /256 KB per TAP file with its end kept/, /20 TAP files/, /40,000 characters of failing-test text per record/, /says what was left out/,
      /`<git common dir>\/devkit-trains\/<n>\/`/, /removes first and makes only for a TAP file it keeps/, /held entries alone leaves none/,
      /`result=base-red`/, /no left entry, not even a held one/, /`<git common dir>\/devkit-trains\/<n>\.md` with the base run's TAP files beside it, and the reply names it/,
    ]],
  };
  for (const [name, [text, wanted]] of Object.entries(parts)) for (const re of wanted) assert.match(text, re, `${name} says ${re}`);
});

// Invariant: the CI section says which folder the train's own commits may write, and which paths beside it are not part of it. Layer:
// the documents. Suite: delivery-train-after.test.mjs.
test('train-failure-record D-11 docs: the CI section names the train\'s folder after the record and what is not part of it', () => {
  const ci = sliceOf(repoFile('docs', 'openspec-flow.md'), '## CI', '## Customizing');
  assert.match(ci, /`openspec\/roadmap\.md` and the record \(with its folder `openspec\/trains\/<n>\/` of the same number, which the refusal names right after the record: every file under that folder passes, while another number's folder, a folder such as `openspec\/trains\/<n>x\/` and a file such as `openspec\/trains\/<n>\.md\.bak` do not\), beyond the numbering/);
});

test('delivery-train docs: the documents follow', () => {
  const flow = repoFile('docs', 'openspec-flow.md');
  assert.match(flow, /devkit\.delivery\.train/);
  assert.match(flow, /\/devkit train/);
  assert.match(flow, /openspec\/trains\//);
  const ci = sliceOf(flow, '## CI', '## Customizing');
  assert.match(ci, /reads `devkit\.delivery` from the default branch, and applies rules only in `two-prs`/, 'the sentence of delivery-models stays as it is');
  for (const [what, re] of [['the train mode', /a pull request from `train\/<n>` is judged by its record/], ['the record it reads', /`openspec\/trains\/<n>\.md`/], ['containment', /ancestor of the train/], ['the train\'s own commits', /release files, the CI pin, `openspec\/roadmap\.md` and the record/], ['the line rule', /turned into its number, even where the file already quoted that number/], ['the earlier record', /may also turn the citation of an ADR numbered earlier into its number, when that commit numbered one/], ['the renamed record', /the record the commit renamed to its number is judged the same way/], ['the boarded entries', /scratch worktree at its own head/], ['the train parts', /skips the gate parts the train proves/]]) assert.match(ci, re, `the CI section names ${what}`);
  const section = sliceOf(flow, '### The delivery train', '\n## CI');
  for (const [what, re] of [
    ['the verb', /`\/devkit train`/], ['the script', /`train-loop\.mjs`/], ['the departure', /`train\/<n>`/], ['the record', /`openspec\/trains\/<n>\.md`/],
    ['the red train', /bisect/i], ['the join rules', /`release-merge\.mjs --merge <rev>`/], ['the train\'s pull request', /merge commit/], ['the leavers', /left/], ["the empty train's record", /`<git common dir>\/devkit-trains\/<n>\.md`/],
  ]) assert.match(section, re, `the subsection names ${what}`);

  const skill = repoFile('plugins', 'openspec', 'skills', 'devkit', 'SKILL.md');
  const heads = skill.split('\n').filter((l) => l.startsWith('## '));
  assert.ok(heads.includes('## Train'), 'the devkit skill has a Train section');
  assert.equal(heads.indexOf('## Train'), heads.indexOf('## Waiting on GitHub') + 1, 'it sits right after Waiting on GitHub');
  const train = sliceOf(skill, '## Train', '## Roadmap');
  for (const re of [/train-loop\.mjs next/, /depart/, /update-train/, /background/, /`end`/, /wait/]) assert.match(train, re, String(re));
  assert.match(skill, /argument-hint: "change \[<request> \| <change-id> \| <Jira key or link>\] \| roadmap \[<name>\] \[round <k>\] \[<n> \| stop\] \| roadmap tick \| status \| setup \| train \| project \[<name>\]"/); // project-setup T-30: setup right after status
  assert.match(skill, /\/devkit train departs the boarded changes of a project with a delivery train, together on one train\./);
  for (const mode of ['train', 'train-args']) assert.ok(sliceOf(skill, '## Start', '## A new change').includes(`\`${mode}\``), `the start mode ${mode}`);

  const ship = repoFile('plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md');
  for (const step of ['boarded', 'draft-pr', 'on-train', 'wait-train', 'rejoin-train', 'close-boarded-pr', 'rejoin-archive']) {
    assert.equal(ship.split('\n').filter((l) => l.startsWith(`| \`${step}\` |`)).length, 1, `ship-change has one row for ${step}`);
  }
  // train-draft-boarding D-9: a draft waits for the owner, and a change the owner held goes back to its cycle.
  for (const [what, re] of [['the change row', /^\| T8a \|.*`draft-pr`/m], ['the archive row of a held entry', /^\| A2a \|.*held.*`stop-archive`/m], ['the archive row of a draft', /^\| A4a \|.*`draft-pr`/m], ['the record\'s third why', /`held`/]]) {
    assert.match(flow, re, `the flow page names ${what}`);
  }
  const rowOf = (step) => ship.split('\n').find((l) => l.startsWith(`| \`${step}\` |`));
  assert.match(rowOf('draft-pr'), /`next\.number`.*draft.*never run `gh pr ready`/);
  assert.match(rowOf('rejoin-train'), /address <next\.held>/);
  // train-draft-boarding D-9: the departure skips a draft and takes a pull request off only on the owner's written request.
  const departure = sliceOf(section, '**The departure.**', '**The record.**');
  for (const [what, re] of [
    ['the skipped draft', /draft.*`skipped`.*its pull request is a draft/], ['the flags', /`--leave <n> --why <reason>`/], ['the owner\'s written request', /owner's written request/],
    ['the refusal', /`result: refused`/], ['a number outside the set', /is not boarded/], ['a bad number', /not a pull request number/], ['a repeated number', /given twice/], ['an unpaired flag', /without its pair/],
    ['a bad reason', /empty.*`\|`.*backtick.*line break/], ['the update', /`--update`/], ['the held row', /`held`/], ['the emptied departure', /every boarded.*held.*no suite/],
  ]) assert.match(departure, re, `The departure names ${what}`);
  assert.match(sliceOf(section, '**A red train.**', '**'), /held/, 'A red train names the held entries beside the red ones');
  for (const [what, re] of [
    ['the flags', /`--leave <number> --why <reason>`/], ['the written request', /only on the owner's written request/], ['a message of its own', /message of its own.*`\/devkit train` takes nothing after it/],
    ['the owner\'s words', /in the owner's words/], ['the quoting', /single quotes.*`'\\''`/], ['the tick', /tick.*adds no flag/],
  ]) assert.match(train, re, `the Train section names ${what}`);
});

// Invariant: no step of the flow ever marks a pull request ready; only the owner does (train-draft-boarding D-2).
// Layer: the repository's text under plugins/. Suite: delivery-train-after.test.mjs.
test('delivery-train docs: no script marks a pull request ready, and every document that names the command says never', () => {
  const plugins = join(here, '..', '..');
  const files = readdirSync(plugins, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name))
    .filter((f) => !f.split(sep).includes('node_modules'));
  const scripts = files.filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs'));
  const documents = files.filter((f) => f.endsWith('.md'));
  assert.ok(scripts.length > 20 && documents.length > 20, `${scripts.length} scripts, ${documents.length} documents`);
  for (const file of scripts) {
    const text = readFileSync(file, 'utf8');
    for (const command of ['gh pr ready', "'pr', 'ready'"]) assert.ok(!text.includes(command), `${file} holds ${command}`);
  }
  for (const file of documents) {
    for (const line of readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('gh pr ready'))) assert.match(line, /never/, `${file}: ${line}`);
  }
});

// ---------------------------------------------------------------- 4: devkit-reviews on a train (P11, AC-6, AC-9)

const entryOf = (p, e) => {
  const x = typeof e === 'string' ? { id: e } : e;
  const kind = x.kind ?? 'change';
  const own = kind === 'archive' ? p.archives[x.id] : p.changes[x.id];
  return { kind, id: x.id, number: own.number, head: x.head ?? git(own.wt, 'rev-parse', 'HEAD') };
};

// A train built by hand, the way the departure builds one: cut from origin/main, one merge commit per entry, then the record
// (committed, so the head the suite "ran at" is the last join). `record` overrides what the record says; `branch` names the
// branch (a train's by default).
function handTrain(p, n, ids, { branch = `train/${n}`, record = {}, writeRecord = true } = {}) {
  const wt = join(tmpFolder('devkit-train-hand-'), 'w');
  git(p.t.main, 'worktree', 'add', '-q', '-b', branch, wt, 'origin/main');
  const boarded = ids.map((e) => entryOf(p, e));
  for (const b of boarded) git(wt, 'merge', '--no-ff', '-q', '-m', `chore(train): join ${b.id}`, b.head);
  const ranAt = git(wt, 'rev-parse', 'HEAD');
  if (writeRecord) {
    put(wt, { [`openspec/trains/${n}.md`]: recordText({ n, baseSha: git(wt, 'rev-parse', 'origin/main'), ranAt, boarded, ...record }) });
    commitAll(wt, `chore(train): record train ${n}`);
  }
  return { wt, boarded, ranAt, branch };
}
const ciOf = (t, opts = {}) => ciIn(t.wt, { head: t.branch, ...opts });
const trainLines = (r) => r.out.split('\n');

const GAMMA_DELTA_ROADMAP = '# Roadmap\n\n## Round 1\n- [ ] gamma\n- [ ] keep\n- [ ] delta\n';
const RETRO_OPEN = '# Retro: x\n\n## Proposed updates\n\n### Tighten `docs/x.md` (docs)\n\n- Why: because\n';

test('delivery-train P11: a whole train passes with one result line per boarded entry, and the check makes no GitHub call', (t) => {
  realGit(t);
  const p = project({ train: 'true', roadmap: GAMMA_DELTA_ROADMAP });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
  addArchive(p, 'gamma', { at: '2026-11-23T10:05:00Z' });
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  const r = ciIn(out.out.worktree, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
  const lines = trainLines(r);
  assert.match(lines[0], /^devkit-reviews: train 1 /);
  for (const [kind, id] of [['change', 'alpha'], ['archive', 'gamma'], ['change', 'beta']]) {
    assert.equal(lines.filter((l) => l.includes(` ${kind} ${id} `) && /pass$/.test(l)).length, 1, `one pass line for ${id}: ${r.out}`);
  }
  assert.equal(lines.at(-2), 'pass');
  const j = ciIn(out.out.worktree, { head: 'train/1', json: true }).json();
  assert.deepEqual([j.version, j.mode, j.pass, j.train.n], [1, 'ci', true, 1]);
  assert.deepEqual(j.train.boarded.map((b) => [b.kind, b.id, b.pass]), [['change', 'alpha', true], ['archive', 'gamma', true], ['change', 'beta', true]]);
});

test('delivery-train AC-6: devkit-reviews judges each boarded change at its own head, its containment, the train\'s own commits and the record', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  addChange(p, 'beta');
  const clean = handTrain(p, 1, ['alpha', 'beta']);
  const ok = ciOf(clean);
  assert.equal(ok.code, 0, ok.out + ok.err);
  assert.equal(trainLines(ok).filter((l) => /^ {2}change (alpha|beta) /.test(l) && /pass$/.test(l)).length, 2);

  // a stale review at a boarded head: a product commit after the reviews, listed as beta's head
  const wt = p.changes.beta.wt;
  put(wt, { 'src/beta.txt': 'changed after the reviews\n' });
  commitAll(wt, 'product commit after the reviews');
  git(wt, 'push', '-q', 'origin', 'beta');
  const stale = ciOf(handTrain(p, 2, ['alpha', 'beta']));
  assert.equal(stale.code, 1, stale.out);
  assert.match(stale.out, /beta[^\n]*stale code-quality-reviewer/);
  assert.doesNotMatch(trainLines(stale).filter((l) => /alpha/.test(l)).join('\n'), /fail/, 'alpha still passes');
  assert.match(stale.out.trim().split('\n').at(-1), /^fail: .*beta/);

  // a head the train does not hold: the record lists alpha at a head pushed after the departure
  const loose = handTrain(p, 3, ['alpha']);
  const fresh = p.changes.alpha.wt;
  put(fresh, { 'openspec/changes/alpha/notes.md': 'a note\n' });
  const later = commitAll(fresh, 'a note after the departure');
  git(fresh, 'push', '-q', 'origin', 'alpha');
  put(loose.wt, { 'openspec/trains/3.md': recordText({ n: 3, baseSha: git(loose.wt, 'rev-parse', 'origin/main'), ranAt: loose.ranAt, boarded: [{ kind: 'change', id: 'alpha', number: p.changes.alpha.number, head: later }] }) });
  commitAll(loose.wt, 'chore(train): record train 3 at the later head');
  const missing = ciOf(loose);
  assert.equal(missing.code, 1, missing.out);
  assert.match(missing.out, new RegExp(`alpha[^\\n]*${later.slice(0, 7)}[^\\n]*not in the train`));
  assert.doesNotMatch(missing.out, /stale/, 'the later head is judged as it stands, and its evidence is current');

  // a commit of the train's own that no boarded head holds and that edits a product path
  const own = handTrain(p, 4, ['alpha']);
  put(own.wt, { 'plugins/x/hooks/a.mjs': 'export {};\n' });
  const sha = commitAll(own.wt, 'a product fix pushed onto the train');
  const product = ciOf(own);
  assert.equal(product.code, 1, product.out);
  assert.match(product.out, new RegExp(`${sha.slice(0, 7)}[^\\n]*plugins/x/hooks/a\\.mjs`));

  // no record at all
  const bare = ciOf(handTrain(p, 5, ['alpha'], { writeRecord: false }));
  assert.equal(bare.code, 1, bare.out);
  assert.match(bare.out, /openspec\/trains\/5\.md is missing[^\n]*the departure writes it: \/devkit train/);
});

// Twelve lines whose first and last differ, so a branch and the base edit one file without a conflict.
const sharedLines = (first = 'line 1', last = 'line 12') => `${Array.from({ length: 12 }, (_, i) => (i === 0 ? first : i === 11 ? last : `line ${i + 1}`)).join('\n')}\n`;

test('delivery-train own-files AC-8: a boarded change is judged by the own-files rule of its own pull request, so its head that merged only unrelated base files stays current', (t) => {
  realGit(t);
  const p = project({ train: 'true', files: { 'src/shared.txt': sharedLines() } });
  addChange(p, 'alpha');
  addChange(p, 'beta', { files: { 'src/shared.txt': sharedLines('beta 1') } });
  // `resolved` (path -> text) is a conflict the merge stops on, finished by hand (own-files-by-content: the merge then changes the lines the change made)
  const mergeBase = (id, resolved = null) => {
    const wt = p.changes[id].wt;
    if (resolved) {
      try { git(wt, 'merge', '--no-ff', '--no-commit', '-q', 'origin/main'); } catch { /* the conflict is resolved below */ }
      put(wt, resolved);
      commitAll(wt, `merge main into ${id}, resolved by hand`);
    } else {
      git(wt, 'merge', '--no-ff', '-q', '-m', `merge main into ${id}`, 'origin/main');
    }
    git(wt, 'push', '-q', 'origin', id);
    return git(wt, 'rev-parse', 'HEAD');
  };
  // main moves from a scratch worktree: the main checkout holds the change worktrees, which `git add -A` would commit
  const onMain = (files, message) => {
    const wt = join(tmpFolder('devkit-train-main-'), 'w');
    git(p.t.main, 'worktree', 'add', '-q', '--detach', wt, 'origin/main');
    put(wt, files);
    commitAll(wt, message);
    git(wt, 'push', '-q', 'origin', 'HEAD:main');
    git(p.t.main, 'worktree', 'remove', '--force', wt);
  };
  onMain({ 'src/unrelated.txt': 'brought by the base\n' }, 'an unrelated file on main');
  mergeBase('alpha');
  onMain({ 'src/shared.txt': sharedLines('main 1') }, 'the line beta changed, on main');
  const betaMerge = mergeBase('beta', { 'src/shared.txt': sharedLines('beta 1', 'hand 12') });

  const r = ciOf(handTrain(p, 1, ['alpha', 'beta']));
  assert.equal(r.code, 1, r.out + r.err);
  const alpha = trainLines(r).filter((l) => /^ {2}change alpha /.test(l));
  assert.equal(alpha.length, 1, r.out);
  assert.match(alpha[0], /pass$/, 'alpha merged only an unrelated base file and stays current');
  assert.doesNotMatch(r.out, /alpha[^\n]*stale/);
  const beta = trainLines(r).filter((l) => /^ {2}change beta /.test(l));
  assert.equal(beta.length, 1, r.out);
  assert.match(beta[0], new RegExp(`stale code-quality-reviewer \\([0-9a-f]{7} is behind ${betaMerge.slice(0, 7)}, which touches src/shared\\.txt\\)`), 'beta merged a base commit that touches its own file');
});

test('delivery-train P11: a record that is unreadable, red or older than the head fails, and a release file after it does not hide behind failure 4', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const unclosed = handTrain(p, 1, ['alpha']);
  put(unclosed.wt, { 'openspec/trains/1.md': `${recordText({ n: 1, boarded: [entryOf(p, 'alpha')] })}\n\`\`\`text\nnever closed\n` });
  commitAll(unclosed.wt, 'a record with an unclosed fence');
  const a = ciOf(unclosed);
  assert.equal(a.code, 1, a.out);
  assert.match(a.out, /cannot be read[^\n]*fenced block/);

  const red = handTrain(p, 2, ['alpha'], { record: { result: 'failed' } });
  const b = ciOf(red);
  assert.equal(b.code, 1, b.out);
  assert.match(b.out, /train record did not pass \(result failed\)/);

  const old = handTrain(p, 3, ['alpha']);
  put(old.wt, { 'CHANGELOG.md': '# Changelog\n' });
  const release = commitAll(old.wt, 'a release file after the run');
  const c = ciOf(old);
  assert.equal(c.code, 1, c.out);
  assert.match(c.out, /train record is not current at the pull request's head/);
  assert.doesNotMatch(c.out, new RegExp(`${release.slice(0, 7)} \\(a release file after the run\\) changes`), 'a release file is a path the train may change');

  const later = handTrain(p, 4, ['alpha']);
  put(later.wt, { 'src/after.txt': 'after the run\n' });
  commitAll(later.wt, 'a product commit after the run');
  const d = ciOf(later);
  assert.equal(d.code, 1, d.out);
  assert.match(d.out, /train record is not current at the pull request's head/);
});

test('delivery-train P11: the renumbering of the joins is the train\'s own work and passes failure 4', (t) => {
  realGit(t);
  const p = project({ train: 'true', files: RELEASE_BASE });
  addChange(p, 'alpha', { files: bumpFiles('0.7.0', 'alpha') });
  addChange(p, 'beta', { files: bumpFiles('0.7.0', 'beta') });
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  const r = ciIn(out.out.worktree, { head: 'train/1' });
  assert.equal(r.code, 0, `the renumbering of the joins is the train's own work: ${r.out}${r.err}`);
});

test('delivery-train P11: a boarded archive is judged as an archive pull request, and an unanswered proposal fails naming its folder', (t) => {
  realGit(t);
  const p = project({ train: 'true', roadmap: GAMMA_DELTA_ROADMAP });
  addArchive(p, 'gamma', { retro: RETRO_OPEN });
  addArchive(p, 'delta');
  const r = ciOf(handTrain(p, 1, [{ kind: 'archive', id: 'gamma' }, { kind: 'archive', id: 'delta' }]));
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /openspec\/changes\/archive\/\d{4}-\d{2}-\d{2}-gamma[^\n]*unanswered proposals: 1/);
  assert.doesNotMatch(trainLines(r).filter((l) => /delta/.test(l)).join('\n'), /fail/, 'the other archive passes');
});

test('delivery-train AC-9: two archives board together, no archive branch is updated, each folder is judged in the train\'s check', (t) => {
  realGit(t);
  const p = project({ train: 'true', roadmap: GAMMA_DELTA_ROADMAP });
  addArchive(p, 'gamma');
  addArchive(p, 'delta');
  const before = ['gamma', 'delta'].map((id) => git(p.archives[id].wt, 'rev-parse', 'HEAD'));
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  assert.deepEqual(out.out.boarded.map((b) => [b.kind, b.id]), [['archive', 'gamma'], ['archive', 'delta']]);
  assert.deepEqual(['gamma', 'delta'].map((id) => git(p.archives[id].wt, 'rev-parse', 'HEAD')), before, 'no archive branch moved');
  const r = ciIn(out.out.worktree, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(trainLines(r).filter((l) => /^ {2}archive (gamma|delta) /.test(l) && /pass$/.test(l)).length, 2, r.out);
  // a boarded archive whose file check fails (a file no approved proposal names) fails the train
  const wt = p.archives.gamma.wt;
  put(wt, { 'docs/unnamed.md': 'a file no proposal names\n' });
  commitAll(wt, 'an unnamed file in the archive');
  const bad = ciOf(handTrain(p, 2, [{ kind: 'archive', id: 'gamma' }]));
  assert.equal(bad.code, 1, bad.out);
  assert.match(bad.out, /files no approved proposal names: docs\/unnamed\.md/);
});

// ---- release-at-merge: the numbering of a noted change's ADR is the train's own work (D-5, D-7)

const NOTED_TRAIN = `${projectConfig('trunk-auto', 'true')}  release_tag: plugins/a/.claude-plugin/plugin.json\n`;
const notedFiles = (id) => ({
  [`openspec/changes/${id}/release.md`]: `packs:\n- a: minor\n\n## ${id}\n\n- **a**: ${id}\n`,
  [`openspec/changes/${id}/decisions.md`]: `# Decisions\n\n- ADR: \`docs/adr/${id}.md\`\n`,
  [`openspec/changes/${id}/design.md`]: `See ADR [${id}] in docs/adr/${id}.md.\n`,
  [`docs/adr/${id}.md`]: `# ADR [${id}]: ${id}\n`,
  [`docs/${id}.md`]: `See ADR [${id}].\n`,
});
// A train cut from origin/main by hand whose one join numbers `id`'s ADR 0001 and rewrites its citation, as the join does; with
// `sentence` the join also rewords the cited sentence. With `own` the join also numbers the citation in the change's own design.md (and
// with `ownSentence` rewords it there), with `foreign` it also rewrites the citation in the folder of the unboarded change `gamma`.
// `writes` ({ path: text }) is what the join leaves in further files, over the lines above: a file that already held the number.
// Then the record, at the join.
function numberingTrain(p, n, id, { sentence = false, own = false, ownSentence = false, foreign = false, writes = {} } = {}) {
  const wt = join(tmpFolder('devkit-train-hand-'), 'w');
  const branch = `train/${n}`;
  git(p.t.main, 'worktree', 'add', '-q', '-b', branch, wt, 'origin/main');
  const boarded = [entryOf(p, id)];
  git(wt, 'merge', '--no-ff', '--no-commit', '-q', boarded[0].head);
  git(wt, 'mv', `docs/adr/${id}.md`, `docs/adr/0001-${id}.md`);
  put(wt, {
    [`docs/adr/0001-${id}.md`]: `# ADR 0001: ${id}\n`,
    [`docs/${id}.md`]: sentence ? 'See ADR 0001, reworded on the train.\n' : 'See ADR 0001.\n',
    ...(own || ownSentence ? { [`openspec/changes/${id}/design.md`]: ownSentence ? `See ADR 0001 in docs/adr/0001-${id}.md, reworded on the train.\n` : `See ADR 0001 in docs/adr/0001-${id}.md.\n` } : {}),
    ...(foreign ? { 'openspec/changes/gamma/design.md': `Builds on ADR 0001 (docs/adr/0001-${id}.md).\n` } : {}),
    ...writes,
  });
  git(wt, 'add', '-A');
  git(wt, 'commit', '-q', '-m', `chore(train): join ${boarded[0].head.slice(0, 7)} and renumber its release above the train`);
  const ranAt = git(wt, 'rev-parse', 'HEAD');
  put(wt, { [`openspec/trains/${n}.md`]: recordText({ n, baseSha: git(wt, 'rev-parse', 'origin/main'), ranAt, boarded }) });
  commitAll(wt, `chore(train): record train ${n}`);
  return { wt, boarded, ranAt, branch };
}

test('release-note AC-3 trainCheck: a join that numbers an ADR passes the train\'s own-commit rule, and one that also edits a sentence fails naming the join and the file', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: notedFiles('alpha') });
  const ok = ciOf(numberingTrain(p, 1, 'alpha'));
  assert.equal(ok.code, 0, ok.out + ok.err);
  const edited = numberingTrain(p, 2, 'alpha', { sentence: true });
  const bad = ciOf(edited);
  assert.equal(bad.code, 1, bad.out);
  assert.match(bad.out, new RegExp(`${edited.ranAt.slice(0, 7)} \\(chore\\(train\\): join [0-9a-f]{7} and renumber its release above the train\\) changes docs/alpha\\.md:`));
  assert.doesNotMatch(bad.out, /changes [^\n]*docs\/adr\/0001-alpha\.md/, 'the numbered record itself is the numbering');
});

// round-29-link-and-criteria-fixes AC-1: the invariant is "the train's own-commit rule accepts the numbering of a boarded change's own
// folder and nothing else under openspec/changes/"; the layer that owns it is trainCheck (deliver-check.mjs); its suite is this file.
test('release-note AC-3 trainCheck: an own-folder rewrite of a boarded change passes, a sentence edited there fails, and a rewrite in an unboarded change\'s folder fails', () => {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: { ...RELEASE_BASE, 'openspec/changes/gamma/design.md': 'Builds on ADR [alpha] (docs/adr/alpha.md).\n' } });
  addChange(p, 'alpha', { files: notedFiles('alpha') });
  const ok = ciOf(numberingTrain(p, 1, 'alpha', { own: true }));
  assert.equal(ok.code, 0, ok.out + ok.err);
  const edited = numberingTrain(p, 2, 'alpha', { ownSentence: true });
  const bad = ciOf(edited);
  assert.equal(bad.code, 1, bad.out);
  assert.match(bad.out, new RegExp(`${edited.ranAt.slice(0, 7)} \\([^\n]*changes [^\n]*openspec/changes/alpha/design\\.md`));
  const other = numberingTrain(p, 3, 'alpha', { own: true, foreign: true });
  const wrong = ciOf(other);
  assert.equal(wrong.code, 1, wrong.out);
  assert.match(wrong.out, new RegExp(`${other.ranAt.slice(0, 7)} \\([^\n]*changes [^\n]*openspec/changes/gamma/design\\.md`));
  assert.doesNotMatch(wrong.out, /changes [^\n]*openspec\/changes\/alpha\/design\.md/, 'the boarded change\'s own folder is the numbering');
});

// ---- train-ci-citation-allowlist: the join's citation rewrites are judged line by line (design D-1 to D-3, D-6)

// A file that quoted the number `ADR 0001` before the join, beside a line the join rewrites: the shape train 32 refused.
const QUOTED = 'It was ADR 0001.\nRenamed from ADR [alpha].\nA plain line.\n';
const JOINED = 'It was ADR 0001.\nRenamed from ADR 0001.\nA plain line.\n';
const OWN_NOTES = 'openspec/changes/alpha/notes.md';
// A noted train whose boarded change `alpha` holds `path` as QUOTED and whose join leaves it as `after`.
function quotingTrain(path, after) {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [path]: QUOTED } });
  return numberingTrain(p, 1, 'alpha', { writes: { [path]: after } });
}
const refusedFor = (t, path) => {
  const r = ciOf(t);
  assert.equal(r.code, 1, r.out + r.err);
  assert.match(r.out, new RegExp(`${t.ranAt.slice(0, 7)} \\(chore\\(train\\): join [^\\n]*changes ${path.replace(/\./g, '\\.')}:`));
};

// Invariant: a train commit passes for a file whose changed lines are the join's own rewrite, whatever else the file held; layer: trainCheck
// (deliver-check.mjs) behind `--ci` on a train; suite: this file.
test('delivery-train citations AC-1: a boarded change\'s file that already held ADR 0001 passes when the join rewrites ADR [alpha] on another line', (t) => {
  realGit(t);
  const r = ciOf(quotingTrain(OWN_NOTES, JOINED));
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: the same rule holds outside the change folders; layer: trainCheck behind `--ci`; suite: this file.
test('delivery-train citations AC-1: a file outside the change folders that already held ADR 0001 passes when the join rewrites ADR [alpha] on another line', (t) => {
  realGit(t);
  const r = ciOf(quotingTrain('docs/alpha.md', JOINED));
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: a number turned back into the unnumbered citation is no rewrite of the join; layer: trainCheck behind `--ci`; suite: this file.
test('delivery-train citations AC-2 (guard of today): a number turned back to ADR [alpha] fails naming the join and the path', (t) => {
  realGit(t);
  refusedFor(quotingTrain(OWN_NOTES, 'It was ADR [alpha].\nRenamed from ADR 0001.\nA plain line.\n'), OWN_NOTES);
});

// Invariant: a number where the line held no unnumbered citation is refused; layer: trainCheck behind `--ci`; suite: this file.
test('delivery-train citations AC-2 (guard of today): a number written on a line with no ADR [alpha] fails naming the join and the path', (t) => {
  realGit(t);
  refusedFor(quotingTrain(OWN_NOTES, 'It was ADR 0001.\nRenamed from ADR 0001.\nA plain line, ADR 0001.\n'), OWN_NOTES);
});

// Invariant: any other edit beside the citation is refused; layer: trainCheck behind `--ci`; suite: this file.
test('delivery-train citations AC-2 (guard of today): a line with the rewrite and a changed word fails naming the join and the path', (t) => {
  realGit(t);
  refusedFor(quotingTrain(OWN_NOTES, 'It was ADR 0001.\nMoved from ADR 0001.\nA plain line.\n'), OWN_NOTES);
});

// Invariant: the refusal says everything the train's own commits may change; layer: trainCheck's message; suite: this file.
test('delivery-train citations AC-4: the refusal line reads in full', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: notedFiles('alpha') });
  const bad = numberingTrain(p, 2, 'alpha', { sentence: true });
  const r = ciOf(bad);
  assert.equal(r.code, 1, r.out + r.err);
  const line = `  ${bad.ranAt.slice(0, 7)} (chore(train): join ${bad.boarded[0].head.slice(0, 7)} and renumber its release above the train) changes docs/alpha.md: the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/2.md, its folder openspec/trains/2/ and the citations of an ADR numbered at the join`;
  assert.ok(r.out.split('\n').includes(line), r.out);
});

// The pure line rule (design D-2). Each refusal below is otherwise the record's rewrite, so only the guard it names can refuse it.
// Invariant: citationLinesNumbered is true only for the join's own rewrite, in the mask's scope; layer: deliver-check.mjs; suite: this file.
const ALPHA = { number: '0001', slug: 'alpha' };
const CITE = 'See ADR [alpha].\n';
const CITED = 'See ADR 0001.\n';
const judged = (before, after, path = 'docs/x.md', records = [ALPHA], changes = ['alpha']) => deliver.citationLinesNumbered(before, after, path, records, changes);

test('delivery-train citations D-2 rule 1: with no record numbered, or a file added or deleted, the rule refuses', () => {
  assert.equal(judged(CITE, CITE, 'docs/x.md', []), false, 'no record');
  assert.equal(judged(null, CITED), false, 'added');
  assert.equal(judged(CITE, null), false, 'deleted');
});

test('delivery-train citations D-2 rule 2: only a file that holds citations for the boarded changes passes', () => {
  assert.equal(judged(CITE, CITED), true, 'control: outside the change folders');
  assert.equal(judged(CITE, CITED, OWN_NOTES), true, 'control: a boarded change\'s folder');
  for (const path of ['openspec/changes/gamma/notes.md', 'openspec/changes/archive/2026-11-23-alpha/notes.md', 'openspec/changes/alpha/release.md', 'docs/x.test.mjs', 'docs/x-fixtures.mjs']) assert.equal(judged(CITE, CITED, path), false, path);
});

test('delivery-train citations D-2 rule 2: a text holding a NUL byte is refused', () => {
  assert.equal(judged(`${CITE}\0\n`, `${CITED}\0\n`), false);
});

test('delivery-train citations D-2 rule 3: a line added or removed is refused', () => {
  assert.equal(judged(CITE, `${CITED}more\n`), false, 'added');
  assert.equal(judged(`${CITE}more\n`, CITED), false, 'removed');
  // Every line of `before`, the trailing empty one included, reads as rewritten here: only the line count can refuse the extra lines.
  assert.equal(judged(CITE, `${CITED}\nmore\n`), false, 'added after the rewrite of every line before');
});

test('delivery-train citations D-2 rule 4: a changed line is the line before with the record\'s citations rewritten', () => {
  assert.equal(judged(`same\n${CITE}`, `same\n${CITED}`), true, 'an equal line beside a rewritten one');
  assert.equal(judged('ADR 0001 was ADR [alpha].\n', 'ADR 0001 was ADR 0001.\n'), true, 'a line that held the number before');
  assert.equal(judged('See docs/adr/alpha.md.\n', 'See docs/adr/0001-alpha.md.\n'), true, 'the file form');
  assert.equal(judged('ADR [alpha] and ADR [beta].\n', 'ADR 0001 and ADR 0002.\n', 'docs/x.md', [ALPHA, { number: '0002', slug: 'beta' }]), true, 'two records on one line');
  assert.equal(judged('See ADR 0001.\n', 'See ADR [alpha].\n'), false, 'a number turned back');
  assert.equal(judged('A plain line.\n', 'A plain line. ADR 0001\n'), false, 'a number where the line held no citation');
  assert.equal(judged(CITE, 'Read ADR 0001.\n'), false, 'another edit beside the citation');
  assert.equal(judged('See (alpha.md).\n', 'See (0001-alpha.md).\n', 'docs/adr/other.md'), true, 'the bare file form in a file of an ADR folder');
  assert.equal(judged('See (alpha.md).\n', 'See (0001-alpha.md).\n', 'docs/x.md'), false, 'the bare file form elsewhere');
});

test('delivery-train citations D-2 rule 5: a changed `- ADR:` line is refused in a boarded change\'s folder only', () => {
  const was = '- ADR: `docs/adr/alpha.md`\n';
  const now = '- ADR: `docs/adr/0001-alpha.md`\n';
  assert.equal(judged(was, now, 'openspec/changes/alpha/decisions.md'), false, 'in the boarded folder');
  assert.equal(judged(was, now, 'docs/x.md'), true, 'outside the change folders');
  assert.equal(judged(`${was}${CITE}`, `${was}${CITED}`, 'openspec/changes/alpha/decisions.md'), true, 'a kept `- ADR:` line beside a rewritten one');
});

const joinItem = (root) => deliver.trainOwnAccepts(root, { record: 'openspec/trains/1.md', releaseFile: null, changes: [] }).find((i) => i.id === 'join-citations');
// Two commits of a scratch repository: `held` and `holds` are the files of each side, { path: text }; the join-citations item judges `path`.
function acceptsFiles(held, holds, path) {
  const root = tmpFolder('devkit-train-records-');
  git(root, 'init', '-q');
  put(root, held);
  const before = commitAll(root, 'before');
  for (const file of Object.keys(held)) rmSync(join(root, file));
  put(root, holds);
  const after = commitAll(root, 'after');
  return joinItem(root).accepts(path, before, after);
}
// The same where `held` and `holds` are the record files of each side and docs/alpha.md turns ADR [alpha] into `number`.
function acceptsOver(held, holds, number) {
  const records = (paths) => Object.fromEntries(paths.map((path) => [path, '# record\n']));
  return acceptsFiles({ ...records(held), 'docs/alpha.md': CITE }, { ...records(holds), 'docs/alpha.md': `See ADR ${number}.\n` }, 'docs/alpha.md');
}
const UNNUMBERED = 'docs/adr/alpha.md';
const FIRST = 'docs/adr/0001-alpha.md';

// Invariant: the rule rewrites only for a record this commit numbered; layer: joinCitationEdit through the join-citations item of
// trainOwnAccepts, over revisions; suite: this file. One case per selection condition of design D-2.
test('delivery-train citations D-2 selection: a record the commit numbered is accepted (control)', (t) => {
  realGit(t);
  assert.equal(acceptsOver([UNNUMBERED], [FIRST], '0001'), true);
  assert.equal(acceptsOver(['docs/decisions/alpha.md'], ['docs/decisions/0001-alpha.md'], '0001'), true, 'the second ADR folder');
});

test('delivery-train citations D-2 selection: a numbered record added where no unnumbered file was is refused', (t) => {
  realGit(t);
  assert.equal(acceptsOver([], [FIRST], '0001'), false);
});

test('delivery-train citations D-2 selection: a record already numbered before the commit is refused', (t) => {
  realGit(t);
  assert.equal(acceptsOver([UNNUMBERED, FIRST], [FIRST], '0001'), false);
});

test('delivery-train citations D-2 selection: a renumbered record is refused', (t) => {
  realGit(t);
  assert.equal(acceptsOver([FIRST], ['docs/adr/0002-alpha.md'], '0002'), false);
});

// ---- train-ci-citation-allowlist D-10: a record numbered before the commit, and the renamed record itself

const BETA = { number: '0012', slug: 'beta' };
// A file that quoted the new number, beside a line citing the record the commit numbers (alpha) and one numbered earlier (beta).
const BOTH = 'It was ADR 0001.\nADR [alpha] builds on ADR [beta].\n';
const BOTH_JOINED = 'It was ADR 0001.\nADR 0001 builds on ADR 0012.\n';
const withBeta = (before, after, path = 'docs/x.md', records = [ALPHA]) => deliver.citationLinesNumbered(before, after, path, records, ['alpha'], [BETA]);

// Invariant: outside the change folders a changed line may also cite a record numbered earlier, only beside one the commit numbered and only
// as the join writes it; layer: citationLinesNumbered (deliver-check.mjs); suite: this file. Each refusal is otherwise the join's rewrite.
test('delivery-train citations D-10 landed: outside the change folders a record numbered earlier is rewritten beside the one the commit numbered', () => {
  assert.equal(withBeta(BOTH, BOTH_JOINED), true);
});

test('delivery-train citations D-10 landed (guard of today): with no record numbered by the commit the rewrite is refused', () => {
  assert.equal(withBeta('See ADR [beta].\n', 'See ADR 0012.\n', 'docs/x.md', []), false);
});

test('delivery-train citations D-10 landed (guard of today): in a boarded change\'s folder the rewrite is refused', () => {
  assert.equal(withBeta(BOTH, BOTH_JOINED, OWN_NOTES), false);
});

test('delivery-train citations D-10 landed (guard of today): a number that is not the earlier record\'s is refused', () => {
  assert.equal(withBeta(BOTH, BOTH_JOINED.replace('0012', '0013')), false);
});

test('delivery-train citations D-10 landed (guard of today): the rewrite with a changed word is refused', () => {
  assert.equal(withBeta(BOTH, BOTH_JOINED.replace('builds', 'rests')), false);
});

const BETA_FILE = 'docs/adr/0001-beta.md';
const SECOND = 'docs/adr/0002-alpha.md';
const HEADING = '# record\n';
// docs/x.md quoting alpha's new number 0002, citing alpha and beta (numbered 0001 earlier).
const X_BEFORE = 'It was ADR 0002.\nADR [alpha] builds on ADR [beta].\n';
const X_AFTER = 'It was ADR 0002.\nADR 0002 builds on ADR 0001.\n';

// Invariant: the earlier records are those the revision before the commit holds, and they apply only when the commit numbered one; layer:
// joinCitationEdit through the join-citations item of trainOwnAccepts, over revisions; suite: this file.
test('delivery-train citations D-10 landed over revisions: a record numbered before the commit is rewritten beside the one it numbered', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [BETA_FILE]: HEADING, [UNNUMBERED]: HEADING, 'docs/x.md': X_BEFORE }, { [BETA_FILE]: HEADING, [SECOND]: HEADING, 'docs/x.md': X_AFTER }, 'docs/x.md'), true);
});

test('delivery-train citations D-10 landed over revisions (guard of today): a commit that numbers no record is refused', (t) => {
  realGit(t);
  const records = { [BETA_FILE]: HEADING, [SECOND]: HEADING };
  assert.equal(acceptsFiles({ ...records, 'docs/x.md': 'It was ADR 0002.\nSee ADR [beta].\n' }, { ...records, 'docs/x.md': 'It was ADR 0002.\nSee ADR 0001.\n' }, 'docs/x.md'), false);
});

test('delivery-train citations D-10 landed over revisions (guard of today): a record the commit itself adds already numbered is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: HEADING, 'docs/x.md': BOTH }, { [FIRST]: HEADING, 'docs/adr/0012-beta.md': HEADING, 'docs/x.md': BOTH_JOINED }, 'docs/x.md'), false);
});

// A record that quoted its number before the join, and the join's rewrite of it.
const RECORD = '# ADR [alpha]: alpha\nIt was ADR 0001.\nA plain line.\n';
const RENAMED = '# ADR 0001: alpha\nIt was ADR 0001.\nA plain line.\n';
const DECIDED = 'docs/decisions/0001-alpha.md';

// Invariant: the record the commit renamed to its number is judged against its own unnumbered text, in its own ADR folder and under its own
// number, and no other file absent before the commit is; layer: joinCitationEdit through the join-citations item, over revisions; suite:
// this file. Each refusal stands beside a legitimate numbering of alpha in docs/adr/, so only the condition it names can refuse it.
test('delivery-train citations D-10 renamed record: a record that quoted its number passes under its numbered path', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED }, FIRST), true);
});

// Invariant: the numbered path is read against the unnumbered text only for a rename, so a copy added beside the kept record is refused;
// layer: joinCitationEdit through the join-citations item, over revisions; suite: this file. Its accepting control is the test above.
test('delivery-train citations D-10 renamed record: a numbered copy beside the kept record is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [UNNUMBERED]: RECORD, [FIRST]: RENAMED }, FIRST), false);
});

test('delivery-train citations D-10 renamed record: its citation of a record numbered earlier is rewritten too', (t) => {
  realGit(t);
  const beta = { 'docs/adr/0012-beta.md': HEADING };
  assert.equal(acceptsFiles({ ...beta, [UNNUMBERED]: `${RECORD}Builds on ADR [beta].\n` }, { ...beta, [FIRST]: `${RENAMED}Builds on ADR 0012.\n` }, FIRST), true);
});

// Invariant: judging a renamed record keeps the other records the same commit numbered, only a second number of its own slug is left out;
// layer: joinCitationEdit through the join-citations item, over revisions; suite: this file.
test('delivery-train citations D-10 renamed record: its citation of a second record numbered by the same commit is rewritten too', (t) => {
  realGit(t);
  assert.equal(acceptsFiles(
    { [UNNUMBERED]: `${RECORD}Builds on ADR [gamma].\n`, 'docs/adr/gamma.md': HEADING },
    { [FIRST]: `${RENAMED}Builds on ADR 0002.\n`, 'docs/adr/0002-gamma.md': HEADING },
    FIRST,
  ), true);
});

test('delivery-train citations D-10 renamed record (guard of today): a word changed on another line is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED.replace('plain', 'changed') }, FIRST), false);
});

test('delivery-train citations D-10 renamed record: beside a numbered file in another ADR folder the record\'s own numbered path passes', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED, [DECIDED]: RENAMED }, FIRST), true);
});

test('delivery-train citations D-10 renamed record (guard of today): a numbered file in another ADR folder than the unnumbered one is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED, [DECIDED]: RENAMED }, DECIDED), false);
});

test('delivery-train citations D-10 renamed record (guard of today): a numbered file outside the ADR folders is refused', (t) => {
  realGit(t);
  const other = 'docs/other/0001-alpha.md';
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD, 'docs/other/alpha.md': RECORD }, { [FIRST]: RENAMED, [other]: RENAMED }, other), false);
});

test('delivery-train citations D-10 renamed record (guard of today): a second numbered file holding the rewrite under the first number is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED, [SECOND]: RENAMED }, SECOND), false);
});

// A noted train on a base that already numbered beta 0012: `alpha` holds `path` as BOTH and the join rewrites both citations.
function landedTrain(path) {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: { ...RELEASE_BASE, 'docs/adr/0012-beta.md': '# ADR 0012: beta\n' } });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [path]: BOTH } });
  return numberingTrain(p, 1, 'alpha', { writes: { [path]: BOTH_JOINED } });
}
// A noted train whose boarded record of `alpha` quoted its number, and whose join leaves it numbered as `after`.
function renamedTrain(after) {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [UNNUMBERED]: RECORD } });
  return numberingTrain(p, 1, 'alpha', { writes: { [FIRST]: after } });
}

// Invariant: the train check follows the join's rewrite of an earlier record outside the change folders only, and of the renamed record;
// layer: trainCheck (deliver-check.mjs) behind `--ci` on a train; suite: this file.
test('delivery-train citations AC-6: a file outside the change folders passes when the join rewrites a record numbered earlier as well', (t) => {
  realGit(t);
  const r = ciOf(landedTrain('docs/x.md'));
  assert.equal(r.code, 0, r.out + r.err);
});

test('delivery-train citations AC-6 (guard of today): the same lines in the boarded change\'s folder fail naming the join and the path', (t) => {
  realGit(t);
  refusedFor(landedTrain(OWN_NOTES), OWN_NOTES);
});

test('delivery-train citations AC-7: the renamed record that quoted its number passes', (t) => {
  realGit(t);
  const r = ciOf(renamedTrain(RENAMED));
  assert.equal(r.code, 0, r.out + r.err);
});

test('delivery-train citations AC-7 (guard of today): the renamed record with a word changed fails naming the join and its numbered path', (t) => {
  realGit(t);
  refusedFor(renamedTrain(RENAMED.replace('plain', 'changed')), FIRST);
});

// ---- train-citation-either-rewrite

// Invariant, of every test of this section: outside the change folders a changed line passes when it is the line before through the commit's
// records alone, or through them and each earlier record whose forms the line no longer holds, per line (design D-2); the earlier records are
// built only when a line needs them (D-3). Layers: citationLinesNumbered (pure), joinCitationEdit through the join-citations item (over
// revisions), and trainCheck behind `--ci` after the real join. Suite: this file. A test named "(guard of today)" passes on the code as found.
const GAMMA = { number: '0013', slug: 'gamma' };
const EC_FIRST = 'It was ADR 0001.';
const ecText = (...lines) => `${EC_FIRST}\n${lines.join('\n')}\n`;
const EC_L1_BEFORE = 'See ADR [alpha], first drafted as docs/adr/beta.md.';
const EC_L1_AFTER = 'See ADR 0001, first drafted as docs/adr/beta.md.';
const EC_L2_BEFORE = 'ADR [alpha] builds on ADR [gamma], first drafted as docs/adr/beta.md.';
const EC_L2_AFTER = 'ADR 0001 builds on ADR 0013, first drafted as docs/adr/beta.md.';
const EC_ONE_FORM_BEFORE = 'ADR [alpha] follows ADR [beta] (docs/adr/beta.md).';
const EC_ONE_FORM_AFTER = 'ADR 0001 follows ADR 0012 (docs/adr/beta.md).';
const EC_REWRITTEN_BEFORE = 'ADR [alpha] follows ADR [beta].';
const EC_REWRITTEN_AFTER = 'ADR 0001 follows ADR 0012.';
const EC_KEPT_BEFORE = 'ADR [alpha] replaces docs/adr/beta.md.';
const EC_KEPT_AFTER = 'ADR 0001 replaces docs/adr/beta.md.';
const EC_PATH = 'docs/x.md';
// citationLinesNumbered with `landed` the earlier records beta (0012) and gamma (0013), or what `landed` is handed.
const ecJudged = (before, after, path = EC_PATH, records = [ALPHA], landed = [BETA, GAMMA]) => deliver.citationLinesNumbered(before, after, path, records, ['alpha'], landed);
const ecCases = {
  T1: [ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER), EC_PATH, true],
  T2: [ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), EC_PATH, true],
  T3: [ecText(EC_ONE_FORM_BEFORE), ecText(EC_ONE_FORM_AFTER), EC_PATH, false],
  T4: [ecText(EC_REWRITTEN_BEFORE, EC_KEPT_BEFORE), ecText(EC_REWRITTEN_AFTER, EC_KEPT_AFTER), EC_PATH, true],
  T5: [ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER.replace('builds', 'rests')), EC_PATH, false],
  T6: [ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER.replace('ADR 0013', 'ADR 0014')), EC_PATH, false],
  T7a: [ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER), OWN_NOTES, true],
  T7b: [ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), OWN_NOTES, false],
  T12: [ecText(EC_REWRITTEN_BEFORE, 'See ADR [beta].'), ecText(EC_REWRITTEN_AFTER, 'See ADR [beta].'), EC_PATH, true],
};
const ecRun = (id, landed) => { const [before, after, path] = ecCases[id]; return ecJudged(before, after, path, [ALPHA], landed); };

test('delivery-train citations either-rewrite T1: a line that rewrites the commit\'s record and keeps an earlier record\'s path passes', () => {
  assert.equal(ecRun('T1'), true);
});

test('delivery-train citations either-rewrite T2: a line that rewrites the commit\'s record and one earlier record and keeps another\'s path passes', () => {
  assert.equal(ecRun('T2'), true);
});

test('delivery-train citations either-rewrite T3 (guard of today): an earlier record rewritten in one form only is refused', () => {
  assert.equal(ecRun('T3'), false);
});

test('delivery-train citations either-rewrite T4: an earlier record rewritten on one changed line and kept on another passes', () => {
  assert.equal(ecRun('T4'), true);
});

test('delivery-train citations either-rewrite T5 (guard of today): the mixed line with a changed word is refused', () => {
  assert.equal(ecRun('T5'), false);
});

test('delivery-train citations either-rewrite T6 (guard of today): the mixed line with a number that is not the earlier record\'s is refused', () => {
  assert.equal(ecRun('T6'), false);
});

test('delivery-train citations either-rewrite T7 (guard of today): in a boarded change\'s folder the commit\'s record passes and an earlier record\'s rewrite is refused', () => {
  assert.equal(ecRun('T7a'), true, 'the commit\'s record alone');
  assert.equal(ecRun('T7b'), false, 'an earlier record as well');
});

test('delivery-train citations either-rewrite T8 (guard of today): with no record numbered by the commit the line is refused', () => {
  assert.equal(ecJudged(ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER), EC_PATH, []), false);
});

// Over revisions: the files each side holds, as acceptsFiles takes them.
const EC_EARLIER = { 'docs/adr/0012-beta.md': HEADING, 'docs/adr/0013-gamma.md': HEADING };

test('delivery-train citations either-rewrite T9: over revisions the join\'s text of a file with the first two lines passes the join-citations item', (t) => {
  realGit(t);
  assert.equal(acceptsFiles(
    { ...EC_EARLIER, [UNNUMBERED]: HEADING, [EC_PATH]: ecText(EC_L1_BEFORE, EC_L2_BEFORE) },
    { ...EC_EARLIER, [FIRST]: HEADING, [EC_PATH]: ecText(EC_L1_AFTER, EC_L2_AFTER) },
    EC_PATH,
  ), true);
});

const EC_RECORD_LINE = 'Builds on ADR [gamma], first drafted as docs/adr/beta.md.';
const EC_RENAMED_LINE = 'Builds on ADR 0013, first drafted as docs/adr/beta.md.';

test('delivery-train citations either-rewrite T10a: the renamed record that rewrites one earlier record and keeps another\'s path passes', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ ...EC_EARLIER, [UNNUMBERED]: `${RECORD}${EC_RECORD_LINE}\n` }, { ...EC_EARLIER, [FIRST]: `${RENAMED}${EC_RENAMED_LINE}\n` }, FIRST), true);
});

test('delivery-train citations either-rewrite T10b (guard of today): the renamed record with a word changed on that line is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ ...EC_EARLIER, [UNNUMBERED]: `${RECORD}${EC_RECORD_LINE}\n` }, { ...EC_EARLIER, [FIRST]: `${RENAMED}${EC_RENAMED_LINE.replace('Builds', 'Rests')}\n` }, FIRST), false);
});

// Invariant: `landed` is read at most once, only where a changed line reaches step 3 of the rule, and a function gives the verdict of the list
// it returns; layer: citationLinesNumbered (pure); suite: this file.
const counting = (list) => { const fn = () => { fn.calls += 1; return list; }; fn.calls = 0; return fn; };

test('delivery-train citations either-rewrite T11: landed is a function read at most once and only where a line needs it', () => {
  const earlier = [BETA, GAMMA];
  const notCalled = (name, before, after, path, records = [ALPHA]) => {
    const fn = counting(earlier);
    deliver.citationLinesNumbered(before, after, path, records, ['alpha'], fn);
    assert.equal(fn.calls, 0, name);
  };
  notCalled('no record numbered', ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), EC_PATH, []);
  notCalled('a boarded change\'s folder', ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), OWN_NOTES);
  notCalled('a test file', ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), 'docs/x.test.mjs');
  notCalled('a line added', ecText(EC_L2_BEFORE), `${ecText(EC_L2_AFTER)}more\n`, EC_PATH);
  notCalled('the commit\'s record alone explains the line', ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER), EC_PATH);
  const twice = counting(earlier);
  assert.equal(deliver.citationLinesNumbered(ecText(EC_L2_BEFORE, EC_L2_BEFORE), ecText(EC_L2_AFTER, EC_L2_AFTER), EC_PATH, [ALPHA], ['alpha'], twice), true);
  assert.equal(twice.calls, 1, 'two lines that reach step 3');
  for (const id of ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7a', 'T7b', 'T12']) assert.equal(ecRun(id, counting(earlier)), ecRun(id, earlier), `the function and the list give one verdict: ${id}`);
});

test('delivery-train citations either-rewrite T12 (guard of today): an earlier record rewritten on a changed line and cited as written on an unchanged line passes', () => {
  assert.equal(ecRun('T12'), true);
});

// Invariant: the listings of the ADR folders a join-citations judgment makes do not depend on how many earlier records the revision holds
// until a line needs them; layer: joinCitationEdit through the join-citations item, over revisions; suite: this file. The runner counts each
// `ls-tree` of an ADR folder and hands the call on to the runner it replaces, or to real git where none is installed (the git seam, ADR 0041).
function adrListings(run) {
  const replaced = globalThis[Symbol.for('devkit.git-runner')];
  let count = 0;
  // hands one call to the runner this one replaces (or to real git), through the seam's own wrappers
  const through = (runner, call) => { const back = guard.useGit(runner); try { return call(); } finally { back(); } };
  const seen = (args) => { if (args.includes('ls-tree') && /^docs\/(adr|decisions)\/$/.test(String(args.at(-1)))) count += 1; };
  const restore = guard.useGit({
    spawnSync: (args, options) => { seen(args); return through(replaced, () => guard.spawnGit(args, options)); },
    execFileSync: (args, options) => { seen(args); return through(replaced, () => guard.execGit(args, options)); },
  });
  try { run(); } finally { restore(); }
  return count;
}

test('delivery-train citations either-rewrite T13: the earlier records are not listed for a file the commit\'s record explains, and are for one that needs them', (t) => {
  realGit(t);
  const earlier = { 'docs/adr/0010-b1.md': HEADING, 'docs/adr/0011-b2.md': HEADING, 'docs/adr/0012-b3.md': HEADING };
  const gamma = { 'docs/adr/0013-gamma.md': HEADING };
  const listings = (extra, beforeText, afterText) => adrListings(() => assert.equal(
    acceptsFiles({ ...gamma, ...extra, [UNNUMBERED]: HEADING, [EC_PATH]: beforeText }, { ...gamma, ...extra, [FIRST]: HEADING, [EC_PATH]: afterText }, EC_PATH), true));
  assert.equal(listings(earlier, ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER)), listings({}, ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER)), 'the commit\'s record alone: no listing per earlier record');
  const needed = listings(earlier, ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER)) - listings({}, ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER));
  assert.ok(needed >= 3, `a line that needs the earlier records lists them: ${needed} more`);
});

// Invariant: the train check accepts what each write pass of the real join writes (design D-1: P1, P2, P3); layer: trainCheck behind `--ci`,
// after the real numberRelease of the departure; suite: this file. alpha's quoted number makes the whole-file mask refuse docs/x.md and
// the record, so join-citations judges them.
test('delivery-train citations either-rewrite J1: the real join\'s mixed lines in a file, in the renamed record and in the change\'s folder pass devkit-reviews', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: { ...RELEASE_BASE, 'docs/adr/0001-beta.md': '# ADR 0001: beta\n', 'docs/adr/0002-gamma.md': '# ADR 0002: gamma\n' } });
  const quoted = (...lines) => `It was ADR 0003.\n${lines.join('\n')}\n`;
  addChange(p, 'alpha', { files: {
    ...notedFiles('alpha'),
    [EC_PATH]: quoted(EC_L1_BEFORE, EC_L2_BEFORE),
    [UNNUMBERED]: `# ADR [alpha]: alpha\nIt was ADR 0003.\n${EC_RECORD_LINE}\n`,
    'openspec/changes/alpha/design.md': 'See ADR [alpha] in docs/adr/alpha.md.\nBuilds on ADR [gamma].\n',
  } });
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  const wt = out.out.worktree;
  assert.ok(existsSync(join(wt, 'docs/adr/0003-alpha.md')), 'the train numbers alpha 0003, the next above the base\'s 0002');
  const wrote = (path) => readFileSync(join(wt, path), 'utf8');
  assert.equal(wrote(EC_PATH), quoted(EC_L1_AFTER.replace('0001', '0003'), EC_L2_AFTER.replace('0001', '0003').replace('0013', '0002')), 'beta\'s path kept, gamma rewritten');
  assert.equal(wrote('docs/adr/0003-alpha.md'), `# ADR 0003: alpha\nIt was ADR 0003.\n${EC_RENAMED_LINE.replace('0013', '0002')}\n`, 'the renamed record');
  assert.match(wrote('openspec/changes/alpha/design.md'), /^Builds on ADR \[gamma\]\.$/m, 'the change\'s own folder keeps the earlier record\'s citation');
  const r = ciIn(wt, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: what a train commit may change is one list, in this order, and the refusal is built from its words; layer: trainOwnAccepts;
// suite: this file.
test('delivery-train citations D-1: trainOwnAccepts lists the seven items in order with what each says', () => {
  const items = deliver.trainOwnAccepts(here, { record: 'openspec/trains/7.md', releaseFile: null, changes: [] });
  assert.deepEqual(items.map((i) => [i.id, i.says]), [
    ['release-file', 'release files'], ['ci-pin', 'the CI pin'], ['roadmap', 'the roadmap files'], ['record', 'openspec/trains/7.md'],
    ['record-folder', 'its folder openspec/trains/7/'], ['release-edit', null], ['join-citations', 'the citations of an ADR numbered at the join'],
  ]);
});

// ---- the train's own folder (train-failure-record D-11, D-15)

// Invariant: the record-folder item takes the files under the record's own folder and no path beside it. Layer: trainOwnAccepts;
// suite: this file.
test('train-failure-record D-11 the record-folder item accepts every file under openspec/trains/<n>/ and nothing beside it', () => {
  const item = deliver.trainOwnAccepts(here, { record: 'openspec/trains/7.md', releaseFile: null, changes: [] }).find((i) => i.id === 'record-folder');
  const accepted = (paths) => paths.filter((path) => item.accepts(path));
  const under = ['openspec/trains/7/a.tap', 'openspec/trains/7/sub/b.tap'];
  assert.deepEqual(accepted(under), under);
  assert.deepEqual(accepted(['openspec/trains/6/a.tap', 'openspec/trains/70/a.tap', 'openspec/trains/7x/a.tap', 'openspec/trains/7.md.bak', 'openspec/trains/7', 'openspec/trains/7.md', 'x/openspec/trains/7/a.tap']), []);
});

// Invariant, of the three tests below: every step that writes the train's own folder leaves a train devkit-reviews does not refuse for
// it. Layer: `--ci` on a train a real departure or update made. Suite: delivery-train-after.test.mjs.
const ciReport = (p, n = 1) => ciIn(join(p.t.main, '.claude', 'worktrees', `train-${n}`), { head: `train/${n}`, json: true });

test('train-failure-record AC-6 W1: the departure\'s record commit with its TAP files passes devkit-reviews', (t) => {
  realGit(t);
  const { p } = openTrain(['alpha', 'beta']);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md', `openspec/trains/1/change-beta__${X_FLAT}.tap`]);
  const r = ciReport(p);
  assert.equal(r.code, 0, r.out + r.err);
});

test('train-failure-record AC-6 W2: a red update\'s commit with its TAP files passes the train\'s own-commit rule', (t) => {
  realGit(t);
  const train1 = openTrain(['alpha', 'beta']);
  const { p } = train1;
  assert.equal(updateWith(train1, BASE_BREAKS).code, 2);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md', `openspec/trains/1/run-${train1.runs + 1}__${X_FLAT}.tap`]);
  const r = ciReport(p);
  assert.equal(r.code, 1, r.out + r.err);
  assert.deepEqual(r.json().train.problems, ['the train record did not pass (result failed)']);
});

test('train-failure-record AC-6 W3: an update that merged a base holding an earlier train\'s folder passes devkit-reviews', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  gitOf(p, 'push', '-q', 'origin', 'origin/main:refs/heads/train/1'); // number 1 is taken, its record not yet on the base
  const departed = departIn(p);
  assert.deepEqual([departed.code, departed.out.n], [0, 2], JSON.stringify(departed.out));
  assert.equal(perform(p, nextIn(p).action).status, 0); // push
  assert.equal(perform(p, nextIn(p).action).status, 0); // open the pull request
  const number = p.sim.prs().find((pr) => pr.head === 'train/2').number;
  p.t.commitOrigin({ 'openspec/trains/1.md': recordText({ n: 1 }), 'openspec/trains/1/change-gone__a.tap': 'TAP version 13\n' }, 'train 1 merged');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  const r = departIn(p, { update: true });
  assert.deepEqual([r.code, r.out.result], [0, 'passed'], JSON.stringify(r.out));
  assert.equal(showOn(p, 'train/2', 'openspec/trains/1/change-gone__a.tap'), 'TAP version 13', 'the update merged the earlier train\'s folder');
  const ci = ciReport(p, 2);
  assert.equal(ci.code, 0, ci.out + ci.err);
});

// A train 2 built by hand with one more commit that adds `path`: { t, sha }, the train and that commit's short name. `options` are
// handTrain's.
function strayTrain(path, options = {}) {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const t = handTrain(p, 2, ['alpha'], options);
  put(t.wt, { [path]: 'a stray file\n' });
  commitAll(t.wt, 'chore(train): a stray file');
  return { t, sha: git(t.wt, 'rev-parse', 'HEAD').slice(0, 7) };
}
// `--ci` refuses the train for that commit's path, and for nothing else.
const refusedStray = (path) => {
  const { t, sha } = strayTrain(path);
  const r = ciOf(t, { json: true });
  assert.equal(r.code, 1, r.out + r.err);
  const { problems } = r.json().train;
  assert.equal(problems.length, 1, r.out);
  assert.ok(problems[0].startsWith(`${sha} (chore(train): a stray file) changes ${path}: the train's own commits change only `), problems[0]);
};

// Invariant, of the four tests below: the train's own folder is that of its own record and number, and it stands only beside the record.
// Layer: trainCheck behind `--ci` on a train. Suite: delivery-train-after.test.mjs.
test('train-failure-record AC-6 other number: a file under another train\'s folder fails naming the commit and the path', (t) => {
  realGit(t);
  refusedStray('openspec/trains/1/x.tap');
});

test('train-failure-record AC-6 prefix: a folder whose name only starts with the train\'s number fails naming the commit and the path', (t) => {
  realGit(t);
  refusedStray('openspec/trains/2x/x.tap');
});

test('train-failure-record AC-6 sibling: openspec/trains/<n>.md.bak fails naming the commit and the path', (t) => {
  realGit(t);
  refusedStray('openspec/trains/2.md.bak');
});

test('train-failure-record AC-6 no record: the folder without the record fails saying the record is missing', (t) => {
  realGit(t);
  const r = ciOf(strayTrain('openspec/trains/2/x.tap', { writeRecord: false }).t, { json: true });
  assert.equal(r.code, 1, r.out + r.err);
  assert.deepEqual(r.json().train.problems, ['openspec/trains/2.md is missing (the departure writes it: /devkit train)']);
});

// A base holding train 1's record and the TAP files `taps`, each quoting the unnumbered citation of `alpha`'s ADR, and the noted
// change `alpha` boarded on it.
const QUOTES_ALPHA = 'not ok 1 - ADR [alpha] is cited\n';
function citingBase(...taps) {
  const files = { ...RELEASE_BASE, 'openspec/trains/1.md': recordText({ n: 1 }), ...Object.fromEntries(taps.map((path) => [path, QUOTES_ALPHA])) };
  const p = project({ train: 'true', config: NOTED_TRAIN, files });
  addChange(p, 'alpha', { files: notedFiles('alpha') });
  return p;
}
const PY_TAP = 'openspec/trains/1/change-alpha__tests.foo.py.tap';
const TEST_TAP = `openspec/trains/1/change-alpha__${X_FLAT}.tap`;
const earlierTapTrain = (after) => numberingTrain(citingBase(PY_TAP), 2, 'alpha', { writes: { [PY_TAP]: after } });

// Invariant, of the three tests below: a later join's rewrite of a citation in an earlier train's TAP file is the numbering, and nothing
// beside it is. Layer: trainCheck behind `--ci`, and the departure's join. Suite: delivery-train-after.test.mjs.
test('train-failure-record D-15 rewrite: a join\'s citation rewrite in an earlier train\'s TAP file passes devkit-reviews', (t) => {
  realGit(t);
  const r = ciOf(earlierTapTrain('not ok 1 - ADR 0001 is cited\n'));
  assert.equal(r.code, 0, r.out + r.err);
});

test('train-failure-record D-15 rewrite and word: an earlier train\'s TAP file with a word changed beside the rewrite fails naming the commit and the path', (t) => {
  realGit(t);
  refusedFor(earlierTapTrain('not ok 1 - ADR 0001 was cited\n'), PY_TAP);
});

test('train-failure-record D-15 join: a departure\'s join rewrites the citation in an earlier train\'s TAP file named without .test. and leaves one named with .test. as written', (t) => {
  realGit(t);
  const p = citingBase(PY_TAP, TEST_TAP);
  const departed = departIn(p);
  assert.deepEqual([departed.code, departed.out.n], [0, 2], JSON.stringify(departed.out));
  assert.deepEqual([showOn(p, 'train/2', PY_TAP), showOn(p, 'train/2', TEST_TAP)], ['not ok 1 - ADR 0001 is cited', 'not ok 1 - ADR [alpha] is cited']);
  const r = ciReport(p, 2);
  assert.equal(r.code, 0, r.out + r.err);
});

// Review round 1 (test-coverage F3): in a consumer project the join writes the file devkit.release_tag names, which is no release file of
// the devkit packs; the train's own-commit rule must take it as the numbering.
const appPkg = (v) => `${JSON.stringify({ name: 'app', version: v }, null, 2)}\n`;
test('release-note AC-3 trainCheck: a consumer\'s join that writes the release file passes', (t) => {
  realGit(t);
  const config = `${projectConfig('trunk-auto', 'true')}  release_tag: package.json\n`;
  const p = project({ train: 'true', config, files: { 'package.json': appPkg('1.4.0'), 'CHANGELOG.md': '# Changelog\n\n## 1.4.0 — old\n\n- x\n' } });
  addChange(p, 'alpha', { files: { 'openspec/changes/alpha/release.md': 'packs: []\nrelease: minor\n\n## alpha\n\nalpha\n' } });
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  assert.deepEqual(out.out.boarded.map((b) => b.id), ['alpha']);
  const wt = out.out.worktree;
  assert.equal(readFileSync(join(wt, 'package.json'), 'utf8'), appPkg('1.5.0'), 'the join wrote the release file');
  assert.equal(readFileSync(join(wt, 'CHANGELOG.md'), 'utf8'), '# Changelog\n\n## 1.5.0 — alpha\n\nalpha\n\n## 1.4.0 — old\n\n- x\n');
  const r = ciIn(wt, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(trainLines(r).filter((l) => l.startsWith('  change alpha ') && /pass$/.test(l)).length, 1, r.out);
});

test('release-note AC-5 departure: two noted changes depart on one train, numbered in boarding order, and both boarded heads stay current at their own heads', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: notedFiles('alpha'), at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { files: notedFiles('beta'), at: '2026-11-23T10:10:00Z' });
  const heads = ['alpha', 'beta'].map((id) => headOf(p, id));
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  assert.deepEqual(out.out.boarded.map((b) => b.id), ['alpha', 'beta']);
  assert.deepEqual(out.out.left, []);
  const wt = out.out.worktree;
  assert.equal(JSON.parse(readFileSync(join(wt, 'plugins/a/.claude-plugin/plugin.json'), 'utf8')).version, '0.8.0');
  assert.equal(readFileSync(join(wt, 'docs/adr/0001-alpha.md'), 'utf8'), '# ADR 0001: alpha\n');
  assert.equal(readFileSync(join(wt, 'docs/adr/0002-beta.md'), 'utf8'), '# ADR 0002: beta\n');
  assert.equal(readFileSync(join(wt, 'docs/beta.md'), 'utf8'), 'See ADR 0002.\n');
  const r = ciIn(wt, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
  for (const id of ['alpha', 'beta']) assert.equal(trainLines(r).filter((l) => l.startsWith(`  change ${id} `) && /pass$/.test(l)).length, 1, `${id} passes at its own head: ${r.out}`);
  assert.deepEqual(['alpha', 'beta'].map((id) => headOf(p, id)), heads, 'no boarded branch moved');
});

test('delivery-train P11: TRAIN_PIN_FILE is the pin file release-merge rewrites', () => {
  assert.equal(deliver.TRAIN_PIN_FILE, release.PIN_FILE);
  assert.equal(deliver.TRAIN_PIN_FILE, 'docs/openspec-flow.md');
});

test('delivery-train P11: --ci on a train pull request loads and judges from a folder holding only the three downloaded files', (ctx) => {
  realGit(ctx);
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const t = handTrain(p, 1, ['alpha']);
  const dir = tmpFolder('devkit-train-three-');
  for (const f of ['guard.mjs', 'deliver-check.mjs', 'merge-setup.mjs']) writeFileSync(join(dir, f), readFileSync(join(here, f)));
  const r = ciOf(t, { cli: join(dir, 'deliver-check.mjs') });
  assert.equal(r.code, 0, r.out + r.err);
  assert.deepEqual(readdirSync(dir).sort(), ['deliver-check.mjs', 'guard.mjs', 'merge-setup.mjs']);
});

// The train parts on a change's own pull request: item 1 skips the gate parts the train proves, as the local reader does.
const GATE_SUITE_TASKS = `# Tasks\n\n## 1. Phase\n\n- [x] 1.1 code\n- [x] 1.2 Gate: \`${SUITE}\`\n`;

test('delivery-train P11: a change\'s own pull request in a train project passes item 1 with no row for a train part, and says so', (t) => {
  realGit(t);
  const p = project({ train: SUITE });
  const a = addChange(p, 'alpha', { tasks: GATE_SUITE_TASKS });
  const r = ciIn(a.wt, { head: 'alpha', json: true });
  assert.equal(r.code, 0, r.out + r.err);
  const j = r.json();
  assert.deepEqual(j.items[0].details.trainParts, PARTS);
  assert.match(j.items[0].reason, /2 proven by the train/);
});

test('delivery-train P11: without the key the same pull request fails on item 1 naming the part', (t) => {
  realGit(t);
  const p = project({ train: null });
  const a = addChange(p, 'alpha', { tasks: GATE_SUITE_TASKS });
  const r = ciIn(a.wt, { head: 'alpha' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /no passing row in evidence\.md for `python3 scripts\/check\.py`/);
});

test('delivery-train P11: a gate part the key does not name still needs its row', (t) => {
  realGit(t);
  const p = project({ train: PARTS[0] });
  const a = addChange(p, 'alpha', { tasks: GATE_SUITE_TASKS });
  const r = ciIn(a.wt, { head: 'alpha' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /no passing row in evidence\.md for `python3 scripts\/check\.py`/);
  assert.doesNotMatch(r.out, /no passing row in evidence\.md for `node --test/);
});

test('delivery-train P11: a pull request that touches several changes passes the train parts to each', (t) => {
  realGit(t);
  const p = project({ train: SUITE });
  addChange(p, 'alpha', { tasks: GATE_SUITE_TASKS });
  addChange(p, 'beta', { tasks: GATE_SUITE_TASKS });
  const both = handTrain(p, 1, ['alpha', 'beta'], { branch: 'both', writeRecord: false });
  prove(both.wt, 'alpha');
  prove(both.wt, 'beta'); // the joined product files make each change's evidence stale; one pull request proves both again
  const r = ciIn(both.wt, { head: 'both', json: true });
  assert.equal(r.code, 0, r.out + r.err);
  assert.deepEqual(r.json().changes.map((c) => [c.change, c.items[0].details.trainParts]), [['alpha', PARTS], ['beta', PARTS]]);
});

test('delivery-train P11: a refused train key on the default branch is a usage error, exit 3, for a change\'s pull request and a train\'s', (t) => {
  realGit(t);
  const p = project({ model: null, train: 'true' });
  const a = addChange(p, 'alpha');
  const own = ciIn(a.wt, { head: 'alpha' });
  assert.equal(own.code, 3, own.out + own.err);
  assert.match(own.err, /devkit\.delivery\.train: needs devkit\.delivery\.model trunk or trunk-auto/);
  const train = ciOf(handTrain(p, 1, ['alpha']));
  assert.equal(train.code, 3, train.out + train.err);
});

test('delivery-train P11: a project with no train key judges a change exactly as before, with no trainParts in its report', (t) => {
  realGit(t);
  const p = project({ train: null });
  const a = addChange(p, 'alpha');
  const r = ciIn(a.wt, { head: 'alpha', json: true });
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal('trainParts' in r.json().items[0].details, false);
});

// ================================================================ phase 5: after the train merges

const commentOf = (n, trainNumber, mergeCommit) => `Delivered by train ${n} in #${trainNumber} (merge commit ${mergeCommit.slice(0, 7)}).`;
// The two calls of the skill's row: the comment, then the close.
const closeAsSkill = (p, id, next) => {
  const gh = p.sim.gh(p.changes[id].wt);
  assert.equal(gh(['pr', 'comment', String(next.number), '--body', next.comment]).status, 0);
  assert.equal(gh(['pr', 'close', String(next.number)]).status, 0);
};

test('delivery-train P3 isOwnPr: a train/<n> head is never a change\'s own pull request, whatever files it changes', () => {
  const files = ['openspec/changes/alpha/tasks.md', 'src/alpha.txt'];
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'train/4' }, files), false);
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'train/12' }, files), false);
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'alpha' }, files), true, 'neg: an ordinary head');
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'train/alpha' }, files), true, 'neg: a head that only starts with train/');
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'feat/train/4' }, files), true, 'neg: train/<n> is the whole head');
});

test('delivery-train P3 delivered: looked up from the default branch, the train\'s merged pull request is not the change\'s own', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p } = ride;
  mergeTrain(ride, { markMerged: ['alpha'] });
  const found = deliver.findChangePr(p.sim.gh(p.t.main), p.t.main, 'alpha', { ship: 'merge', branch: 'main', env: p.env, mergeFields: true });
  assert.equal(found.pr?.number, p.changes.alpha.number, JSON.stringify(found));
  const beta = deliver.findChangePr(p.sim.gh(p.t.main), p.t.main, 'beta', { ship: 'merge', branch: 'main', env: p.env, mergeFields: true });
  assert.deepEqual([beta.none, beta.pr], [true, undefined], 'beta has no merged pull request of its own, and the train is not one');
});

test('delivery-train P3 delivered: a pull request GitHub marked merged is delivered by its train and nothing is posted on it', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p, n, number } = ride;
  const mergeCommit = mergeTrain(ride);
  const state = p.state('alpha');
  assert.deepEqual(state.carriedBy, { n, number, mergeCommit });
  const next = deliver.nextStep(state);
  assert.equal(next.step, 'retro');
  assert.equal(state.pr.state, 'MERGED');
  assert.deepEqual(p.sim.writes().filter((c) => c[1] === 'comment' || c[1] === 'close'), []);
});

test('delivery-train P3 delivered: a pull request GitHub left open at the head the train carried is delivered, and the next step closes it with the comment', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p, n, number } = ride;
  const mergeCommit = mergeTrain(ride);
  const state = p.state('beta');
  assert.equal(state.pr.state, 'OPEN');
  assert.deepEqual(state.carriedBy, { n, number, mergeCommit });
  const next = deliver.nextStep(state);
  const comment = commentOf(n, number, mergeCommit);
  assert.deepEqual([next.step, next.number, next.train, next.trainNumber, next.comment], ['close-boarded-pr', p.changes.beta.number, n, number, comment]);
  closeAsSkill(p, 'beta', next);
  assert.equal(p.sim.pr(p.changes.beta.number).state, 'CLOSED');
  assert.deepEqual(p.sim.pr(p.changes.beta.number).comments, [comment]);
  const after = p.state('beta');
  assert.equal(after.pr.state, 'CLOSED');
  assert.equal(deliver.nextStep(after).step, 'retro', 'closed, the change goes on to its retro');
});

test('delivery-train P3 delivered: a head the train did not carry is not delivered by it', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p } = ride;
  mergeTrain(ride);
  const beta = p.changes.beta;
  put(beta.wt, { 'src/beta.txt': 'changed after the train\n' });
  commitAll(beta.wt, 'code after the train');
  git(beta.wt, 'push', '-q', 'origin', 'beta');
  const state = p.state('beta');
  assert.equal(state.carriedBy, undefined);
  assert.equal(state.archive, undefined, 'not the post-merge phase');
  assert.notEqual(deliver.nextStep(state).step, 'close-boarded-pr');
});

test('delivery-train P3 delivered: a train that merged but left the tasks unticked on the default branch delivers nothing', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  launchTrain(p, 4, { boarded: [boardedOf(p, 'feat')] }, { merged: true });
  const state = p.state('feat');
  assert.equal(state.carriedBy, undefined, 'the change\'s tasks are not on the default branch');
  assert.equal(state.archive, undefined);
  assert.equal(deliver.nextStep(state).step, 'boarded');
});

test('delivery-train P3 delivered: without the key a merged pull request alone delivers, as before, and nothing is read from a train', (t) => {
  realGit(t);
  const p = project({ train: null });
  addChange(p, 'feat');
  p.sim.merge(p.changes.feat.number);
  git(p.changes.feat.wt, 'fetch', '-q', 'origin');
  const state = p.state('feat');
  assert.equal('carriedBy' in state, false);
  assert.equal(deliver.nextStep(state).step, 'retro');
  assert.equal(p.sim.calls().some((c) => c.join(' ').includes('headRefName,headRefOid,mergedAt,mergeCommit')), false, 'no train list');
});

test('delivery-train P4 trainFacts: the merged train carries the change with its pull request and merge commit', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p, n, number } = ride;
  const mergeCommit = mergeTrain(ride);
  const facts = deliver.trainFacts(p.sim.gh(p.changes.beta.wt), p.changes.beta.wt, 'beta', { suite: 'true', prHead: headOf(p, 'beta'), kind: 'change' });
  assert.deepEqual([facts.carried, facts.onTrain, facts.left], [{ n, number, mergeCommit }, null, null]);
});

test('delivery-train AC-10: after the merge every boarded change is delivered, merged or closed with a comment; trunk-auto enables auto-merge with --merge, trunk waits for the owner', (t) => {
  realGit(t);
  for (const model of ['trunk-auto', 'trunk']) {
    const ride = bothOnTrain(model);
    const { p, n, number } = ride;
    const trainHead = git(p.t.main, 'ls-remote', 'origin', `refs/heads/train/${n}`).split('\t')[0];
    if (model === 'trunk-auto') {
      // Invariant: auto-merge is enabled, pinned to the train head, while GitHub cannot merge the train yet (helper-conductor D-38). Layer: train-loop.mjs's `next` on the simulated GitHub. Suite: the delivery-train files.
      p.sim.setPr(number, { mergeStateStatus: 'BLOCKED' });
      const enable = nextIn(p);
      assert.deepEqual([enable.action.step, enable.action.detail.command.slice(0, 7)], ['enable-auto-merge', ['gh', 'pr', 'merge', String(number), '--auto', '--merge', '--match-head-commit']], model);
      assert.equal(perform(p, enable.action).status, 0);
      assert.ok(p.sim.calls().some((c) => c.join(' ') === `pr merge ${number} --auto --merge --match-head-commit ${trainHead}`), model);
      assert.deepEqual(endOf(nextIn(p)), [1, 'end', 'waiting-on-github', 'train-auto-merge-on']);
    } else {
      assert.deepEqual(endOf(nextIn(p)), [1, 'end', 'waiting-for-owner', 'train-ready'], model);
      assert.equal(p.sim.calls().some((c) => c.includes('--auto')), false, 'trunk never enables auto-merge');
    }
    // GitHub marks alpha merged; the train's merge is the stub's auto-merge in trunk-auto and the owner's step in trunk
    p.sim.merge(p.changes.alpha.number);
    if (model === 'trunk-auto') p.sim.merge(number);
    else assert.equal(p.sim.gh(p.t.main)(['pr', 'merge', String(number), '--merge']).status, 0, 'the owner\'s merge');
    const mergeCommit = p.sim.pr(number).mergeCommit;
    assert.equal(p.sim.pr(number).state, 'MERGED', model);
    git(p.t.main, 'fetch', '-q', 'origin');
    for (const c of Object.values(p.changes)) git(c.wt, 'fetch', '-q', 'origin');

    // alpha: GitHub marked it merged, delivered, nothing posted
    assert.equal(p.next('alpha').step, 'retro', model);
    assert.deepEqual(p.sim.writes().filter((c) => c[1] === 'comment' || c[1] === 'close'), [], model);
    // beta: still open, delivered by the train, closed with the comment before its retro
    const close = p.next('beta');
    const comment = commentOf(n, number, mergeCommit);
    assert.deepEqual([close.step, close.comment], ['close-boarded-pr', comment], model);
    closeAsSkill(p, 'beta', close);
    assert.equal(p.next('beta').step, 'retro', model);
    assert.deepEqual(p.sim.writes().filter((c) => c[1] === 'comment' || c[1] === 'close').map((c) => [c[1], c[2]]), [['comment', String(p.changes.beta.number)], ['close', String(p.changes.beta.number)]], model);
    // the train's own run finds it closed and goes on to clean up
    assert.equal(nextIn(p).action.step, 'clean-train', model);
    // auto-merge was never enabled on a boarded change's own pull request
    const autos = p.sim.calls().filter((c) => c[0] === 'pr' && c[1] === 'merge' && c.includes('--auto'));
    assert.deepEqual(autos.map((c) => c[2]), model === 'trunk-auto' ? [String(number)] : [], model);
  }
});

test('delivery-train docs: pr-verifier leaves the parts the train proves to the train, and a change that edits the key runs every part', () => {
  const agent = repoFile('plugins', 'core', 'agents', 'pr-verifier.md');
  assert.match(agent, /`devkit\.delivery\.train`/, 'it names the key');
  assert.match(agent, /default branch/, 'it reads the key from the default branch\'s settings');
  assert.match(agent, /a gate part equal to a part of that command is not run/, 'the rule');
  assert.ok(agent.includes('| <gate> | \\`<part>\\` | train: proven by the train record |'), 'the row, written as the gates row is, ends in a cell that starts with train:');
  assert.match(agent, /adds, edits or removes the key runs every part/, 'a change that edits the key runs every part');
  assert.doesNotMatch(agent, /gh pr comment/);
});

test('delivery-train docs: the post-merge section and CONTRIBUTING say what a merged train delivers and how a release rides it', () => {
  const flow = repoFile('docs', 'openspec-flow.md');
  const post = sliceOf(flow, '### After the merge: the archive steps', '## Shipping a change: ship modes');
  for (const [what, re] of [
    ['delivered by a train', /delivered by a train/i],
    ['the record that delivers it', /record of a merged train/],
    ['the head it must list', /at the head of its own pull request/],
    ['the close step', /`close-boarded-pr`/],
    ['the comment', /Delivered by train <n> in #<train pull request> \(merge commit <sha7>\)/],
    ['a train head is never the change\'s own', /head `train\/<n>` is never a change's own pull request/],
    ['the archives on the train', /archive of a delivered change boards the next train/],
  ]) assert.match(post, re, `the post-merge section names ${what}`);

  const contributing = repoFile('CONTRIBUTING.md');
  for (const [what, re] of [
    ['the merge during review', /a boarded change never merges the base for a sibling/],
    ['the numbers on the train', /takes its release numbers on the train/],
    ['the tag of the train', /tagged `v<the train's version>` on the train's merge commit/],
    ['no tag for the boarded versions', /the intermediate versions of the boarded changes get no tag/],
  ]) assert.match(contributing, re, `CONTRIBUTING names ${what}`);
});

// ================================================================ phase 6: the real run (AC-12)

// The real command lines of the delivery, spawned the way the coordinating session spawns them, from fresh scratch
// repositories (a bare origin, a main checkout, worktrees): `change-loop.mjs start` with `train` on standard input, then
// `train-loop.mjs next` and the command of each action in turn, with the stub `gh` of `simGitHub` first on PATH. What GitHub
// does between two commands (it runs the checks, it merges the train's pull request) is the stub's: the test says so in the
// transcript. Nothing is imported from the scripts here: every call crosses a process boundary.
//
// When DEVKIT_REAL_RUN_FILE names a file, the transcript of the four cases is written there as Markdown: that is how
// `openspec/changes/delivery-train/proof/real-run.md` is made (task 6.8).
const changeLoopFile = join(here, 'change-loop.mjs');
const deliverCheckFile = join(here, 'deliver-check.mjs');
const REAL_RUN_FILE = process.env.DEVKIT_REAL_RUN_FILE ?? '';

// The env of a session's commands: a session does not run under the test runner, so the variable that makes a nested
// `node --test` behave as a child of this one (and report green without running its files) is dropped.
const sessionEnv = (p) => { const { NODE_TEST_CONTEXT, ...env } = depEnv(p); return env; };

// A session on the scratch project `p`: `run` spawns a command line in a folder and records it; `github` records what the
// stub does in the place of GitHub.
function sessionOf(p) {
  const log = [];
  const shown = (text) => String(text ?? '')
    .split(p.scratch).join('<scratch>').split(p.t.main).join('<repo>').split(p.t.originDir).join('<origin>').split(p.sim.dir).join('<github-stub>').split(here).join('<hooks>');
  const run = (argv, { cwd = p.t.main, input } = {}) => {
    const r = spawnSync(argv[0], argv.slice(1), { cwd, env: sessionEnv(p), input, encoding: 'utf8' });
    log.push({ kind: 'command', cwd: shown(cwd), command: shown(argv.join(' ')), input, status: r.status, stdout: shown(r.stdout), stderr: shown(r.stderr) });
    return r;
  };
  const github = (what) => log.push({ kind: 'github', what });
  // `train-loop.mjs next`, the way a session asks for its next action, then the action's command when it is one.
  const next = (after = null) => {
    const r = run(['node', trainLoopFile, 'next', '--lang', 'en', ...(after ? ['--after', after] : [])]);
    return { code: r.status, action: JSON.parse(r.stdout) };
  };
  // Asks and performs until an action ends the run; `react[step]` is what GitHub does after the session performed `step`.
  const ride = (react = {}) => {
    const steps = [];
    let after = null;
    for (let i = 0; i < 25; i++) {
      const { code, action } = next(after);
      if (action.kind === 'end') return { code, action, steps };
      const done = run(action.detail.command);
      steps.push(action.step);
      assert.equal(done.status, 0, `${action.step}: ${done.stderr}`);
      react[action.step]?.(action);
      after = action.progressKey;
    }
    throw new Error(`the run did not end: ${steps.join(', ')}`);
  };
  // The next step of a change (or an archive) as its own delivery loop gives it, spawned in its worktree.
  const stepOf = (id, wt) => {
    const r = run(['node', deliverCheckFile, id, '--json'], { cwd: wt });
    return JSON.parse(r.stdout).next;
  };
  return { log, run, github, next, ride, stepOf };
}

const transcripts = [];
function recordCase(no, model, title, ends, log) {
  const lines = [`## Case ${no}: ${title}`, '', `Model: \`${model}\`.`, '', `Ends with: ${ends}`, ''];
  for (const e of log) {
    if (e.kind === 'github') { lines.push(`> The stub \`gh\` stands in for GitHub: ${e.what}`, ''); continue; }
    lines.push(`$ cd ${e.cwd} && ${e.command}${e.input === undefined ? '' : `   # standard input: ${JSON.stringify(e.input)}`}`, '', `exit code ${e.status}`, '');
    const out = e.stdout.trim();
    if (out) lines.push('```text', out.length > 3000 ? `${out.slice(0, 3000)}\n... (${out.length - 3000} more characters)` : out, '```', '');
    if (e.stderr.trim()) lines.push('stderr:', '', '```text', e.stderr.trim().slice(0, 1000), '```', '');
  }
  transcripts.push(lines.join('\n'));
}

const callsOf = (p) => p.sim.calls().map((c) => c.join(' '));
// GitHub merges `train`'s pull request with a merge commit and marks the pull requests of `marked` merged; the others stay open.
function githubMerges(p, s, trainNumber, marked) {
  for (const id of marked) p.sim.merge(p.changes[id].number);
  p.sim.merge(trainNumber);
  s.github(`pull requests ${[...marked.map((id) => p.changes[id].number), trainNumber].map((n) => `#${n}`).join(', ')} are merged (the train's with a merge commit, ${marked.length} of the boarded ones marked merged); the other boarded pull requests stay open`);
  git(p.t.main, 'fetch', '-q', 'origin');
  for (const c of [...Object.values(p.changes), ...Object.values(p.archives)]) git(c.wt, 'fetch', '-q', 'origin');
}
const finishScratch = (p) => assert.deepEqual(readdirSync(p.scratch), [], 'the run leaves nothing in its TMPDIR');
const trainPrOf = (p) => p.sim.prs().find((pr) => /^train\/\d+$/.test(pr.head));

// The part every case shares: the session types `/devkit train`, the loop departs, pushes and opens the train's pull request.
function startAndDepart(p, s, react = {}) {
  const start = s.run(['node', changeLoopFile, 'start', '--lang', 'en'], { input: 'train' });
  const body = JSON.parse(start.stdout);
  assert.deepEqual([start.status, body.mode, body.verb], [0, 'train', 'train'], start.stdout);
  return s.ride(react);
}

const hookUrl = (file) => pathToFileURL(join(here, file)).href;
// Prints `{ changes: [row] }` for the change id of its argument, run from the main checkout: deliver-check's state and report in
// the change's worktree (the loop's cleaned env), then deliveryRow over the default branch.
const ROW_SCRIPT = `
import { listWorktrees, locateChange, collectState, buildReport, makeGh } from '${hookUrl('deliver-check.mjs')}';
import { readRepoSettings } from '${hookUrl('merge-setup.mjs')}';
import { cleanOf } from '${hookUrl('change-loop.mjs')}';
import { deliveryRow } from '${hookUrl('delivery-row.mjs')}';
const id = process.argv[1];
const env = cleanOf(process.env);
const cwd = process.cwd();
const base = readRepoSettings(makeGh(cwd, env)).settings.default_branch;
const held = listWorktrees(cwd).filter((w) => w.branch === 'chore/archive-' + id || w.branch === id);
const entry = held.find((w) => w.branch !== id) ?? held[0];
if (!entry || !locateChange(entry.path, id)) throw new Error('no worktree holds change ' + id);
const state = collectState(entry.path, id, { env, gh: makeGh(entry.path, env) });
const report = buildReport(state, env);
const { next, state: rowState, delivered } = deliveryRow({ ref: 'origin/' + base, base }, { id, worktree: entry.path }, { state, report });
console.log(JSON.stringify({ changes: [{ id, branch: entry.branch, worktree: entry.path, schema: report.schema, next, state: rowState, deliver: delivered }] }));
`;

// The row of change `id` as the delivery row gives it, spawned from the main checkout.
function conductRow(s, id) {
  const r = s.run(['node', '--input-type=module', '-e', ROW_SCRIPT, id]);
  return JSON.parse(r.stdout).changes.find((c) => c.id === id);
}

const TEST_OF = (id) => `import { test } from 'node:test';\ntest('${id}', () => {});\n`;
const SHARED_TEST = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { existsSync } from 'node:fs';\n"
  + "test('alpha and beta never ship together', () => {\n  assert.ok(!(existsSync('test/alpha.test.mjs') && existsSync('test/beta.test.mjs')), 'alpha and beta clash');\n});\n";
const TEST_SUITE = 'node --test test/*.test.mjs';
const SHARED = 'line 1\nline 2\nline 3\n';

const DIRECT_BODY = (n, number, head) => `devkit train ${n}: direct merge. GitHub reported pull request #${number} CLEAN at ${head} (every required check passed, no conflict), where auto-merge is refused or not needed.`;

test('helper-conductor D-38 bound 4: the whole way in trunk-auto with the checks green at the read: depart, push-train, open-train-pr, merge-train, the close and clean steps, train-nothing; calls.log holds one pr merge with exactly --merge --match-head-commit <head> --body <text>, no --auto and no --admin; the drive\'s steps hold no push-train between the CLEAN read and the merge, origin\'s train/<n> just before the merge is <head>; git log -1 --format=%B of origin/main\'s merge commit holds the body, and origin/main\'s openspec/trains/<n>.md is the record the departure wrote', (t) => {
  realGit(t);
  const p = project({ model: 'trunk-auto', train: 'true' });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
  const s = sessionOf(p);
  const before = {};
  const end = startAndDepart(p, s, {
    'open-train-pr': () => {
      p.sim.setChecks(trainPrOf(p).number, GREEN);
      before.head = git(p.t.originDir, 'rev-parse', 'refs/heads/train/1');
      before.record = gitOf(p, 'show', 'train/1:openspec/trains/1.md');
    },
  });
  assert.deepEqual(end.steps, ['depart', 'push-train', 'open-train-pr', 'merge-train', 'close-boarded-pr', 'close-boarded-pr', 'clean-train', 'clean-train']);
  assert.deepEqual([end.code, end.action.end.why], [1, 'train-nothing']);
  const { number } = trainPrOf(p);
  const merges = p.sim.calls().filter((c) => c[0] === 'pr' && c[1] === 'merge');
  assert.deepEqual(merges, [['pr', 'merge', String(number), '--merge', '--match-head-commit', before.head, '--body', DIRECT_BODY(1, number, before.head)]]);
  assert.ok(!p.sim.calls().some((c) => c.includes('--admin') || c.includes('--auto')), 'no call holds --admin or --auto');
  assert.ok(end.steps.indexOf('merge-train') === end.steps.indexOf('open-train-pr') + 1 && !end.steps.includes('enable-auto-merge'), 'no push-train and no other step between the CLEAN read and the merge');
  assert.equal(git(p.t.originDir, 'log', '-1', '--format=%B', 'refs/heads/main'), `Merge pull request #${number}\n\n${DIRECT_BODY(1, number, before.head)}`);
  assert.equal(git(p.t.originDir, 'show', 'refs/heads/main:openspec/trains/1.md'), before.record.trim(), 'the record is the one the departure wrote');
  finishScratch(p);
});

test('helper-conductor D-38 bound 4: the whole way in trunk-auto with a check running at the read: enable-auto-merge, GitHub\'s merge, and origin/main\'s merge commit body holds no direct-merge line', (t) => {
  realGit(t);
  const p = project({ model: 'trunk-auto', train: 'true' });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
  const s = sessionOf(p);
  const end = startAndDepart(p, s, { 'open-train-pr': () => { p.sim.setChecks(trainPrOf(p).number, PENDING); p.sim.setPr(trainPrOf(p).number, { mergeStateStatus: 'BLOCKED' }); } });
  assert.deepEqual(end.steps, ['depart', 'push-train', 'open-train-pr', 'enable-auto-merge']);
  assert.ok(!end.steps.includes('merge-train'));
  const { number } = trainPrOf(p);
  githubMerges(p, s, number, []);
  const after = s.ride();
  assert.ok(!after.steps.includes('merge-train'));
  const merges = p.sim.calls().filter((c) => c[0] === 'pr' && c[1] === 'merge');
  assert.equal(merges.length, 1);
  assert.ok(merges[0].includes('--auto') && !merges[0].includes('--body'));
  assert.equal(git(p.t.originDir, 'log', '-1', '--format=%B', 'refs/heads/main').trim(), `Merge pull request #${number}`);
  assert.doesNotMatch(git(p.t.originDir, 'log', '-1', '--format=%B', 'refs/heads/main'), /direct merge/);
  finishScratch(p);
});

test('delivery-train AC-12: the real run', (t) => {
  realGit(t);
  const scratches = [];
  // Every case's departure TMPDIR is its own and must be empty when the case ends: nothing is left behind.
  const finish = (p) => { scratches.push(p.scratch); assert.deepEqual(readdirSync(p.scratch), [], 'the run leaves nothing in its TMPDIR'); };
  // The checks of the train's pull request are running when the session reads it, so GitHub reports it BLOCKED and auto-merge is the step (helper-conductor D-38: a CLEAN one is merged directly).
  const checksPass = (p, s) => () => { p.sim.setChecks(trainPrOf(p).number, PENDING); p.sim.setPr(trainPrOf(p).number, { mergeStateStatus: 'BLOCKED' }); s.github('the checks of the train\'s pull request are running (`check` pending), GitHub reports it BLOCKED'); };

  // Case 1: trunk-auto. Two changes and an archive board, depart, push, open the train's pull request, auto-merge, the merge.
  {
    const p = project({ model: 'trunk-auto', train: 'true', roadmap: roadmapOfIds('gamma'), files: RELEASE_BASE });
    const alpha = addChange(p, 'alpha', { files: bumpFiles('0.7.0', 'alpha'), at: '2026-11-23T10:00:00Z' });
    const beta = addChange(p, 'beta', { files: bumpFiles('0.7.0', 'beta'), at: '2026-11-23T10:10:00Z' });
    const gamma = addArchive(p, 'gamma', { at: '2026-11-23T10:05:00Z' });
    const s = sessionOf(p);
    const end = startAndDepart(p, s, { 'open-train-pr': checksPass(p, s) });
    assert.deepEqual(end.steps, ['depart', 'push-train', 'open-train-pr', 'enable-auto-merge']);
    assert.deepEqual([end.code, end.action.end.state, end.action.end.why], [1, 'waiting-on-github', 'train-auto-merge-on']);
    const number = trainPrOf(p).number;
    const head = git(p.t.main, 'ls-remote', 'origin', 'refs/heads/train/1').split('\t')[0];
    assert.ok(callsOf(p).includes(`pr merge ${number} --auto --merge --match-head-commit ${head}`), 'auto-merge is enabled on the train with the merge method merge, pinned to the train head');
    assert.equal(JSON.parse(git(p.t.main, 'show', `train/1:plugins/a/.claude-plugin/plugin.json`)).version, '0.8.0', 'the release is renumbered on the train only');
    assert.equal(JSON.parse(git(p.t.main, 'show', 'origin/beta:plugins/a/.claude-plugin/plugin.json')).version, '0.7.0');
    githubMerges(p, s, number, ['alpha']);
    const after = s.ride();
    assert.deepEqual(after.steps, ['close-boarded-pr', 'close-boarded-pr', 'clean-train', 'clean-train']);
    assert.deepEqual([after.code, after.action.end.why], [1, 'train-nothing']);
    assert.equal(p.sim.pr(beta.number).state, 'CLOSED', 'the pull request GitHub left open is closed with the comment');
    assert.equal(p.sim.pr(gamma.number).state, 'CLOSED');
    assert.ok(callsOf(p).some((c) => c.startsWith(`pr close ${beta.number} --comment Delivered by train 1 in #${number} (merge commit `)), 'with the comment that says which train delivered it');
    assert.deepEqual([s.stepOf('alpha', alpha.wt).step, s.stepOf('beta', beta.wt).step, s.stepOf('gamma', gamma.wt).step], ['retro', 'retro', 'archived']);
    assert.equal(callsOf(p).filter((c) => c.startsWith('pr merge') && c.includes('--auto')).length, 1, 'auto-merge is enabled once, on the train, and never on a boarded change\'s own pull request');
    assert.equal(gitOf(p, 'for-each-ref', 'refs/heads/train'), '', 'the train branch and its worktree are gone');
    recordCase(1, 'trunk-auto', 'two changes and the archive of a third board, the train merges by auto-merge', 'the train\'s pull request merged by auto-merge (`gh pr merge <n> --auto --merge --match-head-commit <head>`), `beta`\'s pull request and the archive\'s closed with the comment, `alpha` and `beta` at their retro and the archive of `gamma` archived.', s.log);
    finish(p);
  }

  // Case 2: trunk. The same boarding; the checks run, the owner's step merges, no auto-merge is ever enabled.
  {
    const p = project({ model: 'trunk', train: 'true' });
    const alpha = addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
    const beta = addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
    const s = sessionOf(p);
    const pending = startAndDepart(p, s, { 'open-train-pr': () => { p.sim.setChecks(trainPrOf(p).number, PENDING); s.github('the checks of the train\'s pull request are running (`check` pending)'); } });
    assert.deepEqual(pending.steps, ['depart', 'push-train', 'open-train-pr']);
    assert.deepEqual([pending.code, pending.action.end.state, pending.action.end.why], [1, 'waiting-on-github', 'train-checks']);
    const number = trainPrOf(p).number;
    p.sim.setChecks(number, GREEN);
    s.github('the checks of the train\'s pull request pass (`check`, `devkit-reviews`)');
    const ready = s.ride();
    assert.deepEqual(ready.steps, []);
    assert.deepEqual([ready.code, ready.action.end.state, ready.action.end.why], [1, 'waiting-for-owner', 'train-ready']);
    p.sim.merge(alpha.number);
    s.github(`pull request #${alpha.number} is marked merged; #${beta.number} stays open`);
    const owner = s.run(['gh', 'pr', 'merge', String(number), '--merge']);
    assert.equal(owner.status, 0, owner.stderr);
    assert.equal(p.sim.pr(number).state, 'MERGED', 'the owner\'s step merged the train');
    git(p.t.main, 'fetch', '-q', 'origin');
    for (const c of Object.values(p.changes)) git(c.wt, 'fetch', '-q', 'origin');
    const after = s.ride();
    assert.deepEqual(after.steps, ['close-boarded-pr', 'clean-train', 'clean-train']);
    assert.deepEqual([s.stepOf('alpha', alpha.wt).step, s.stepOf('beta', beta.wt).step], ['retro', 'retro']);
    assert.deepEqual(callsOf(p).filter((c) => c.includes('--auto')), [], 'no auto-merge call was ever made, on any pull request');
    recordCase(2, 'trunk', 'two changes board, the owner merges the train', 'the train\'s pull request merged by the owner\'s step (`gh pr merge <n> --merge`), no `--auto` call on any pull request, `alpha` and `beta` at their retro.', s.log);
    finish(p);
  }

  // Case 3: trunk-auto. Two changes that pass alone and fail together: the later leaves red, the rest departs after one more run.
  {
    const p = project({ model: 'trunk-auto', train: TEST_SUITE, files: { 'test/shared.test.mjs': SHARED_TEST } });
    const alpha = addChange(p, 'alpha', { files: { 'test/alpha.test.mjs': TEST_OF('alpha') }, at: '2026-11-23T10:00:00Z' });
    const beta = addChange(p, 'beta', { files: { 'test/beta.test.mjs': TEST_OF('beta') }, at: '2026-11-23T10:10:00Z' });
    const s = sessionOf(p);
    const end = startAndDepart(p, s, { 'open-train-pr': checksPass(p, s) });
    assert.deepEqual(end.steps, ['depart', 'push-train', 'open-train-pr', 'enable-auto-merge']);
    const departure = JSON.parse(s.log.find((e) => e.kind === 'command' && e.command.includes(' depart ')).stdout);
    assert.deepEqual([departure.boarded.map((b) => b.id), departure.left.map((l) => [l.id, l.why])], [['alpha'], [['beta', 'red']]]);
    assert.equal(departure.runs, 3, 'the full train (red), the prefix of alpha (green), then the train without beta (green)');
    const record = deliver.parseTrainRecord(git(p.t.main, 'show', 'train/1:openspec/trains/1.md'));
    assert.deepEqual([record.result, record.left.map((l) => [l.id, l.why])], ['passed', [['beta', 'red']]]);
    assert.match(record.left[0].failure, /alpha and beta clash/, 'the record carries the failure of the suite that ran');
    assert.deepEqual(s.stepOf('beta', beta.wt).step, 'wait-train', 'while the train is open, beta waits on GitHub for it');
    githubMerges(p, s, trainPrOf(p).number, ['alpha']);
    const after = s.ride();
    assert.deepEqual(after.steps, ['clean-train', 'clean-train']);
    const rejoin = s.stepOf('beta', beta.wt);
    assert.equal(rejoin.step, 'rejoin-train', 'once the train merged, beta goes back to its own cycle');
    assert.match(JSON.stringify(rejoin), /alpha and beta clash/, 'with the failure attached');
    assert.deepEqual(rejoin.paths, [], 'a red change has no path to resolve');
    assert.equal(s.stepOf('alpha', alpha.wt).step, 'retro');
    assert.equal(p.sim.pr(beta.number).state, 'OPEN', 'beta\'s pull request is not closed: it did not ride');
    recordCase(3, 'trunk-auto', 'two changes pass alone and fail together, the later one leaves red', 'the train (`alpha` alone) merged by auto-merge after the bisection; `beta` at `wait-train` while the train was open and at `rejoin-train`, with the failure attached, once it merged.', s.log);
    finish(p);
  }

  // Case 4: trunk-auto. beta conflicts with alpha in a product file; the archives of gamma and delta edit the same canonical spec.
  {
    const p = project({ model: 'trunk-auto', train: 'true', roadmap: roadmapOfIds('gamma', 'delta'), files: { 'src/shared.txt': SHARED, [SPEC]: '# spec\n\nline 1\nline 2\nline 3\n' } });
    const alpha = addChange(p, 'alpha', { files: { 'src/shared.txt': 'line 1\nalpha line 2\nline 3\n' }, at: '2026-11-23T10:00:00Z' });
    const beta = addChange(p, 'beta', { files: { 'src/shared.txt': 'line 1\nbeta line 2\nline 3\n' }, at: '2026-11-23T10:05:00Z' });
    const delta = (id) => ({ [`openspec/changes/${id}/specs/change-coordination/spec.md`]: `## ADDED Requirements\n\n### Requirement: ${id}\n`, });
    const gamma = addArchive(p, 'gamma', { at: '2026-11-23T10:10:00Z', changeFiles: delta('gamma'), files: { [SPEC]: '# spec\n\nline 1\ngamma line 2\nline 3\n' } });
    const deltaArchive = addArchive(p, 'delta', { at: '2026-11-23T10:15:00Z', changeFiles: delta('delta'), files: { [SPEC]: '# spec\n\nline 1\ndelta line 2\nline 3\n' } });
    const s = sessionOf(p);
    const end = startAndDepart(p, s, { 'open-train-pr': checksPass(p, s) });
    assert.deepEqual(end.steps, ['depart', 'push-train', 'open-train-pr', 'enable-auto-merge']);
    const departure = JSON.parse(s.log.find((e) => e.kind === 'command' && e.command.includes(' depart ')).stdout);
    assert.deepEqual(departure.boarded.map((b) => `${b.kind}:${b.id}`), ['change:alpha', 'archive:gamma']);
    assert.deepEqual(departure.left.map((l) => [l.kind, l.id, l.why]), [['change', 'beta', 'conflict'], ['archive', 'delta', 'conflict']]);
    assert.equal(departure.left[0].detail, '`src/shared.txt`');
    assert.ok(departure.left[1].detail.includes(`\`${SPEC}\``), `the archive leaves with the spec's path: ${departure.left[1].detail}`);
    githubMerges(p, s, trainPrOf(p).number, ['alpha']);
    const after = s.ride();
    assert.deepEqual(after.steps, ['close-boarded-pr', 'clean-train', 'clean-train']);
    const rejoin = s.stepOf('beta', beta.wt);
    assert.equal(rejoin.step, 'rejoin-train');
    assert.deepEqual(rejoin.paths, ['src/shared.txt'], 'a conflicting change gets the path to resolve');
    const stop = conductRow(s, 'delta').next;
    assert.deepEqual([stop.step, stop.archiveStep], ['stop-archive', 'train-left']);
    assert.ok(stop.reason.includes(SPEC), stop.reason);
    assert.equal(s.stepOf('gamma', gamma.wt).step, 'archived');
    assert.equal(p.sim.pr(deltaArchive.number).state, 'OPEN', 'the archive of delta did not ride and stays open for its own cycle');
    assert.equal(s.stepOf('alpha', alpha.wt).step, 'retro');
    recordCase(4, 'trunk-auto', 'a product conflict and two archives of one spec: beta and the archive of delta leave with their paths', 'the train (`alpha` and the archive of `gamma`) merged by auto-merge; `beta` at `rejoin-train` naming `src/shared.txt`; the archive of `delta` at `stop-archive` (`train-left`) naming the spec path.', s.log);
    finish(p);
  }

  if (REAL_RUN_FILE) writeFileSync(REAL_RUN_FILE, `# Real run of delivery-train\n\n${transcripts.join('\n')}\n`);
  assert.equal(scratches.length, 4, 'four cases, each from a fresh scratch repository and a TMPDIR of its own');
});
