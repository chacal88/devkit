// delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 1 of 3 of the tests that follow the departure (suite-speed D-11; the file was split in three by delivery-train-test-split).
// Its sections "P9 depart --update" to "devkit-reviews on a train" (lines 27 to 826 of the file before that split), in the same order, no test renamed. The other parts are delivery-train-after-citations.test.mjs and delivery-train-after-real-run.test.mjs.
// Tests of `depart --update`, the command line, the lock record and the verb, the documents and devkit-reviews on a train. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `. What more than one part uses is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { tmpFolder } from './test-tmp.mjs';
import { put, commitAll } from './test-fixtures.mjs';
import * as guard from './guard.mjs';
import * as release from './release-merge.mjs';
import { MESSAGES, render } from './change-loop.mjs';
import {
  git, SUITE, block, trunkAuto, configRepo, startRun, optedIn, GREEN, PENDING, recordText, project, addChange, train, perform, depEnv, departIn,
  nextIn, RELEASE_BASE, bumpFiles, gitOf, showOn, addArchive, SUITE_COUNTER, countRuns, recordOn, noScratch, liveTrain, ciIn, bothOnTrain, holdLock,
  reportingSuite, X_TEST, X_FLAT, CLASH, BASE_BREAKS, updateSuite, lastCommit, openTrain, updateWith, repoFile, sliceOf, entryOf, handTrain, ciOf,
  trainLines,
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

const BASE_FIXES = { 'src/base-fixed.txt': 'fixed\n' };
const recordText1 = (p) => showOn(p, 'train/1', 'openspec/trains/1.md');
// The `## <title>` sections of a record whose title starts with `Failure of`, each without its trailing blank lines.
const failureSections = (text) => text.split(/^(?=## )/m).filter((s) => s.startsWith('## Failure of ')).map((s) => s.trimEnd());
const tablesOf = (text) => text.slice(text.indexOf('## Boarded'), text.indexOf('## Runs'));
const blobs = (p, rev) => gitOf(p, 'ls-tree', '-r', rev, 'openspec/trains/1/');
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
