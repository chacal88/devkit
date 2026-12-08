// delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 2 of 2 of the departure tests (suite-speed D-11, fast-suite D-6; the file was split in two by delivery-train-test-split).
// Its sections "the failing tests a departure keeps" to "the review round's fixes" (line 508 to the end of the file before that split), in the same order, no test renamed. The other part is delivery-train-depart.test.mjs.
// Tests of the failing tests a departure keeps in the record, its limits, the ends that commit nothing, a red base and devkit's own runner. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart-failures.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `. What more than one part uses is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { tmpFolder } from './test-tmp.mjs';
import { render } from './change-loop.mjs';
import {
  git, project, addChange, train, depEnv, departIn, roadmapOfIds, gitOf, showOn, addArchive, SUITE_COUNTER, recordOn, noScratch, reportingSuite,
  trainWorktree, sectionOf, CONFLICT_BASE, mainEdits, taken, refsOf, recordFolder, openTrain, updateWith, BASE_BREAKS,
} from './delivery-train-fixtures.mjs';

// ---------------------------------------------------------------- the failing tests a departure keeps (train-failure-record D-4, D-6, D-7)

const X_TEST = 'plugins/x/hooks/x.test.mjs';
const FLAT = 'plugins.x.hooks.x.test.mjs';
const CLASH = { file: X_TEST, name: 'beta clash', error: 'AssertionError: clash\n    at x' };
// A suite red when `fail` holds, whose report names `tests` and keeps one TAP file of X_TEST.
const redSuite = (fail, { tests = [CLASH], tap = 'TAP version 13\nnot ok 1 - beta clash\n', ...more } = {}) => reportingSuite({ fail, tests, taps: [{ file: X_TEST, text: tap }], ...more });
const IGNORES_TAPS = { '.gitignore': '*.tap\n' }; // a project whose ignore rules would drop a kept file
const committed = (p, n = 1) => gitOf(p, 'diff-tree', '--no-commit-id', '--name-only', '-r', `train/${n}`).split('\n').sort();
const trainText = (p, n = 1) => showOn(p, `train/${n}`, `openspec/trains/${n}.md`);
// Boards the changes in the order given, ten minutes apart.
const boardInOrder = (p, ...ids) => ids.map((id, i) => addChange(p, id, { at: `2026-11-23T10:${i}0:00Z` }));

// Invariant: a change taken off red on a train that departs is recorded with its failing tests after the output tail, and each
// failing file's TAP is committed with the record and named in it. Layer: the departure, real git and the simulated GitHub.
// Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-1 AC-2 a red leaver\'s record names its failing tests and the record\'s commit adds their TAP files', () => {
  const p = project({ train: redSuite('test -e src/alpha.txt && test -e src/beta.txt'), files: IGNORES_TAPS });
  boardInOrder(p, 'alpha', 'beta');
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['beta', 'red']]);
  const file = `openspec/trains/1/change-beta__${FLAT}.tap`;
  assert.deepEqual(committed(p), ['openspec/trains/1.md', file]);
  assert.equal(showOn(p, 'train/1', file), 'TAP version 13\nnot ok 1 - beta clash');
  const text = trainText(p);
  const section = sectionOf(text, '## Failure of `beta`');
  assert.ok(section.startsWith('## Failure of `beta`\n\n```text\nthe suite is red\n```\n\n### Failing tests\n'), section);
  assert.ok(section.includes(`#### 1. \`${X_TEST}\`\n\n\`\`\`text\ntest: beta clash\nAssertionError: clash\n    at x\n\`\`\``), section);
  assert.ok(section.includes(`### TAP files\n\n- \`${file}\``), section);
  assert.equal(recordOn(p, 'train/1', 1).left[0].failure, 'the suite is red');
  assert.equal(git(trainWorktree(p, 1), 'status', '--porcelain'), '');
  noScratch(p);
});

// Invariant: what the record names of a leaver comes from the run whose tail it keeps, the smallest red prefix's, not the full
// train's. Layer: the departure's bisection, real git. Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-1 the named tests are those of the smallest red prefix\'s run', () => {
  const counter = SUITE_COUNTER();
  const p = project({ train: redSuite('test -e src/beta.txt', { tests: [{ file: X_TEST, name: 'run {run} broke', error: 'boom' }], counter }) });
  boardInOrder(p, 'alpha', 'beta', 'gamma');
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([r.out.left.map((l) => l.id), r.out.runs], [['beta'], 4]);
  const text = trainText(p);
  const probe = /^\| 2 \| alpha, beta \| `([0-9a-f]{40})` \| failed \|$/m.exec(text)?.[1];
  assert.ok(probe, text);
  const section = sectionOf(text, '## Failure of `beta`');
  assert.ok(section.includes(`1 failing test in the run of \`alpha, beta\` at \`${probe}\`.`), section);
  assert.ok(section.includes('test: run 2 broke\n'), section);
  assert.ok(!section.includes('run 1 broke'), section);
  noScratch(p);
});

// Invariant: a held entry has no run, so beside a red leaver it gets no failure section and no TAP file.
// Layer: the departure, real git and the simulated GitHub. Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-1 held: a held entry beside a red leaver, both in Left, a failure section and TAP files for the red one only', () => {
  const p = project({ train: redSuite('test -e src/beta.txt') });
  boardInOrder(p, 'alpha', 'beta', 'gamma');
  const r = departIn(p, { leave: [taken(p, 'alpha', 'not today')] });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.boarded.map((b) => b.id), ['gamma']);
  assert.deepEqual(recordOn(p, 'train/1', 1).left.map((l) => [l.id, l.why]), [['alpha', 'held'], ['beta', 'red']]);
  const text = trainText(p);
  assert.match(sectionOf(text, '## Failure of `beta`'), /### Failing tests/);
  assert.ok(!text.includes('## Failure of `alpha`'), text);
  assert.deepEqual(committed(p).filter((f) => f.startsWith('openspec/trains/1/')), [`openspec/trains/1/change-beta__${FLAT}.tap`]);
  noScratch(p);
});

// ---------------------------------------------------------------- the limits through a departure (train-failure-record D-5, D-9)

const lines = (count, width = 0) => Array.from({ length: count }, (_, i) => `line ${i + 1}`.padEnd(width, '.')).join('\n');
const testsNamed = (count, error = 'boom') => Array.from({ length: count }, (_, i) => ({ file: X_TEST, name: `t${String(i + 1).padStart(2, '0')}`, error }));
const entriesOf = (text) => [...text.matchAll(/^#### \d+\. .*\n\n(`{3,})text\n[\s\S]*?\n\1$/gm)].map((m) => m[0]);
// A departure of `alpha` and `beta` in which `beta` leaves red with the report of `suite`: the train's record.
function betaLeaves(suite) {
  const p = project({ train: suite });
  boardInOrder(p, 'alpha', 'beta');
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['beta', 'red']]);
  noScratch(p);
  return { p, text: trainText(p) };
}
const redWithBeta = (report) => reportingSuite({ fail: 'test -e src/beta.txt', ...report });

// Invariant, of the five tests below: each limit holds in the record a departure commits and the record says what it left out.
// Layer: the departure, real git. Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-7 tests: past 50 failing tests the record names 50 and counts the rest', () => {
  const { text } = betaLeaves(redWithBeta({ tests: testsNamed(60) }));
  const section = sectionOf(text, '## Failure of `beta`');
  assert.match(section, /^60 failing tests in the run of /m);
  assert.deepEqual([entriesOf(section).length, /^test: t50$/m.test(section), /^test: t51$/m.test(section)], [50, true, false]);
  assert.ok(section.includes('### Left out\n\n- 10 more failing tests are not named (limit 50).'), section);
});

test('train-failure-record AC-7 error: an error over 20 lines keeps 20 and says how many lines were left out', () => {
  const { text } = betaLeaves(redWithBeta({ tests: testsNamed(1, lines(30)) }));
  const [entry] = entriesOf(sectionOf(text, '## Failure of `beta`'));
  assert.ok(entry.endsWith(`test: t01\n${lines(20)}\n… 10 more lines left out\n\`\`\``), entry);
});

test('train-failure-record AC-7 tap bytes: a TAP file over 256 KB is cut at a line start and the record marks it cut', () => {
  const large = `${'y'.repeat(99)}\n`.repeat(3072); // 307200 bytes; the last 262144 start inside a line
  const { p, text } = betaLeaves(redWithBeta({ taps: [{ file: X_TEST, text: large }] }));
  const file = `openspec/trains/1/change-beta__${FLAT}.tap`;
  assert.equal(showOn(p, 'train/1', file), `# devkit-train: cut to its last 262144 bytes, the first 45100 bytes left out\n${large.slice(45100)}`.trim());
  assert.ok(sectionOf(text, '## Failure of `beta`').includes(`- \`${file}\` (cut: the first 45100 bytes left out)`), text);
});

test('train-failure-record AC-7 tap files: past 20 failing files 20 TAP files are kept and the rest are named', () => {
  const files = Array.from({ length: 25 }, (_, i) => `f${String(i + 1).padStart(2, '0')}.test.mjs`);
  const { p, text } = betaLeaves(redWithBeta({ taps: files.map((file) => ({ file, text: `TAP of ${file}\n` })) }));
  assert.deepEqual(committed(p).filter((f) => f.endsWith('.tap')), files.slice(0, 20).map((f) => `openspec/trains/1/change-beta__${f}.tap`));
  assert.ok(sectionOf(text, '## Failure of `beta`').includes(`- TAP files not kept (limit 20): ${files.slice(20).map((f) => `\`${f}\``).join(', ')}`), text);
});

test('train-failure-record AC-7 size: two leavers past 40000 characters name tests while the text fits and count the rest per leaver', () => {
  const p = project({ train: reportingSuite({ fail: 'test -e src/alpha.txt || test -e src/beta.txt', tests: testsNamed(30, lines(20, 74)) }) });
  boardInOrder(p, 'alpha', 'beta', 'gamma');
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['alpha', 'red'], ['beta', 'red']]);
  const text = trainText(p);
  const [first, second] = ['alpha', 'beta'].map((id) => sectionOf(text, `## Failure of \`${id}\``));
  const named = [entriesOf(first), entriesOf(second)];
  const spent = named.flat().reduce((sum, e) => sum + e.length, 0);
  assert.ok(spent <= 40000 && spent + named[0][0].length > 40000, `${spent} characters of failing tests`);
  assert.ok(named[0].length > 0 && named[0].length < 30, `${named[0].length} tests of alpha are named`);
  assert.equal(named[1].length, 0, 'the budget is one per record');
  const rest = (count) => `- ${count} more failing tests are not named (the record's size limit of 40000 characters).`;
  assert.ok(first.includes(rest(30 - named[0].length)), first);
  assert.ok(second.includes(rest(30)) && /^30 failing tests in the run of /m.test(second), second);
  noScratch(p);
});

// ---------------------------------------------------------------- what a report does not change (train-failure-record D-1, D-6)

const BETA_RED = 'if test -e src/beta.txt; then echo beta-is-red; exit 1; fi';
const writes = (report) => `printf '%s' '${JSON.stringify(report)}' > "$DEVKIT_TRAIN_REPORT_DIR/r.json"`;
// A suite of its own shell lines, in a script: the project's config line takes no double quote.
const scripted = (...body) => {
  const file = join(tmpFolder('devkit-train-suite-'), 'suite.sh');
  writeFileSync(file, `${body.join('\n')}\n`);
  return `sh ${file}`;
};
const tailOnly = (tail) => `## Failure of \`beta\`\n\n\`\`\`text\n${tail}\n\`\`\``;
const noFolder = (p) => assert.deepEqual([committed(p), gitOf(p, 'ls-tree', '--name-only', 'train/1', 'openspec/trains/')], [['openspec/trains/1.md'], 'openspec/trains/1.md']);

// Invariant, of the four tests below: a report never changes a run's result, and a run whose report names nothing leaves the
// record as it was before reports. Layer: the departure, real git. Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-8 no report: the tail only, and the train branch holds no folder', () => {
  const { p, text } = betaLeaves(BETA_RED);
  assert.equal(sectionOf(text, '## Failure of `beta`').trimEnd(), tailOnly('beta-is-red'));
  noFolder(p);
});

test('train-failure-record AC-8 other part: a red part after a green report keeps the tail only', () => {
  const { p, text } = betaLeaves(`${reportingSuite({ fail: 'false' })} && if test -e src/beta.txt; then echo the-check-failed; exit 1; fi`);
  assert.equal(sectionOf(text, '## Failure of `beta`').trimEnd(), tailOnly('the-check-failed'));
  noFolder(p);
});

test('train-failure-record AC-8 unread: a report the departure cannot read is named with its reason and the result is that of no report', () => {
  const { p, text } = betaLeaves(scripted('if test -e src/beta.txt; then', writes({ version: 2, tests: [], taps: [] }), 'echo beta-is-red; exit 1', 'fi'));
  assert.equal(sectionOf(text, '## Failure of `beta`').trimEnd(), `${tailOnly('beta-is-red')}\n\n### Reports not read\n\n- \`r.json\`: version is not 1`);
  assert.equal(recordOn(p, 'train/1', 1).left[0].failure, 'beta-is-red');
  noFolder(p);
});

test('train-failure-record AC-8 green: a green run whose report names a failing test counts as passed', () => {
  const p = project({ train: scripted(writes({ version: 1, tests: [CLASH], taps: [] })) });
  boardInOrder(p, 'alpha', 'beta');
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([r.out.result, r.out.boarded.map((b) => b.id), r.out.left, r.out.runs], ['passed', ['alpha', 'beta'], [], 1]);
  assert.ok(!trainText(p).includes('### '), trainText(p));
  noFolder(p);
  noScratch(p);
});

// ---------------------------------------------------------------- the ends that commit nothing (train-failure-record D-4, D-7)

const outsideFolder = (p, n = 1) => join(recordFolder(p), String(n));
const tapsOutside = (p) => readdirSync(outsideFolder(p)).sort();
const plantStale = (p) => {
  mkdirSync(outsideFolder(p), { recursive: true });
  writeFileSync(join(outsideFolder(p), 'stale.tap'), 'of an earlier departure\n');
};
const rootState = (p) => [gitOf(p, 'status', '--porcelain'), refsOf(p), gitOf(p, 'worktree', 'list', '--porcelain')];
const emptiedIn = (p, opts) => {
  const r = departIn(p, opts);
  assert.deepEqual([r.code, r.out.result, r.out.n], [1, 'empty', 1], JSON.stringify(r.out));
  noScratch(p);
  return r;
};

// Invariant, of the tests below: an end that commits nothing keeps its leavers' TAP files outside every checkout, in a folder of
// its number that holds this departure's files only. Layer: the departure, real git. Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-3 emptied: an emptied train keeps its leavers\' TAP files beside its record, with no commit and the root status unchanged', () => {
  const p = project({ train: redSuite('test -e src/alpha.txt || test -e src/beta.txt') });
  boardInOrder(p, 'alpha', 'beta');
  const before = rootState(p);
  const r = emptiedIn(p);
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['alpha', 'red'], ['beta', 'red']]);
  const files = ['alpha', 'beta'].map((id) => `change-${id}__${FLAT}.tap`);
  assert.deepEqual(tapsOutside(p), files);
  assert.equal(readFileSync(join(outsideFolder(p), files[1]), 'utf8'), 'TAP version 13\nnot ok 1 - beta clash\n');
  const text = readFileSync(r.out.record, 'utf8');
  for (const [i, id] of ['alpha', 'beta'].entries()) {
    const section = sectionOf(text, `## Failure of \`${id}\``);
    assert.ok(section.includes('test: beta clash\nAssertionError: clash'), section);
    assert.ok(section.includes(`- \`${join(outsideFolder(p), files[i])}\``), section);
  }
  assert.equal(r.out.reply, render('en', 'train-empty', { where: r.out.record }));
  assert.deepEqual(rootState(p), before);
});

test('train-failure-record AC-3 replaced: the next empty departure of the same number replaces the folder', () => {
  const p = project({ train: redSuite('test -e src/beta.txt || test -e src/gamma.txt') });
  const beta = addChange(p, 'beta', { at: '2026-11-23T10:00:00Z' });
  emptiedIn(p);
  assert.deepEqual(tapsOutside(p), [`change-beta__${FLAT}.tap`]);
  addChange(p, 'gamma', { at: '2026-11-23T10:10:00Z' });
  p.sim.setPr(beta.number, { isDraft: true });
  emptiedIn(p);
  assert.deepEqual(tapsOutside(p), [`change-gamma__${FLAT}.tap`]);
});

test('train-failure-record AC-3 none kept: an empty departure that keeps no TAP file removes the folder of its number', () => {
  const suite = redSuite('test -e src/beta.txt');
  const p = project({ train: suite });
  addChange(p, 'beta');
  emptiedIn(p);
  assert.equal(existsSync(outsideFolder(p)), true);
  writeFileSync(suite.slice('sh '.length), `${BETA_RED}\n`); // the same command, which now writes no report
  const r = emptiedIn(p);
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['beta', 'red']]);
  assert.equal(existsSync(outsideFolder(p)), false);
});

test('train-failure-record AC-3 held only: a train emptied by held entries only removes a stale folder of its number and makes none', () => {
  const p = project({ train: redSuite('true') });
  boardInOrder(p, 'alpha', 'beta');
  plantStale(p);
  const before = rootState(p);
  const r = emptiedIn(p, { leave: [taken(p, 'alpha', 'not today'), taken(p, 'beta', 'nor this one')] });
  assert.equal(r.out.runs, 0);
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['alpha', 'held'], ['beta', 'held']]);
  assert.match(sectionOf(readFileSync(r.out.record, 'utf8'), '## Left'), /alpha[^\n]*held[\s\S]*beta[^\n]*held/);
  assert.equal(existsSync(outsideFolder(p)), false);
  assert.deepEqual(rootState(p), before);
});

test('train-failure-record AC-3 conflict only: a train emptied by a conflict only removes a stale folder of its number and makes none', () => {
  const p = project({ train: redSuite('true'), files: CONFLICT_BASE });
  addChange(p, 'alpha', { files: { 'plugins/x/hooks/a.mjs': 'line 1\nalpha line 2\nline 3\n' } });
  mainEdits(p, 'line 1\nmain line 2\nline 3\n');
  plantStale(p);
  const r = emptiedIn(p);
  assert.deepEqual([r.out.runs, r.out.left.map((l) => [l.id, l.why])], [0, [['alpha', 'conflict']]]);
  assert.equal(existsSync(outsideFolder(p)), false);
});

test('train-failure-record AC-3 held and red: a train emptied by a held entry and a red leaver keeps the red one\'s TAP files only', () => {
  const p = project({ train: redSuite('test -e src/beta.txt') });
  const [alpha] = boardInOrder(p, 'alpha', 'beta');
  const before = rootState(p);
  const r = emptiedIn(p, { leave: [taken(p, 'alpha', 'not today')] });
  assert.deepEqual(r.out.left.map((l) => [l.id, l.why]), [['alpha', 'held'], ['beta', 'red']]);
  assert.deepEqual(tapsOutside(p), [`change-beta__${FLAT}.tap`]);
  const text = readFileSync(r.out.record, 'utf8');
  assert.match(sectionOf(text, '## Failure of `beta`'), /### Failing tests/);
  assert.ok(!text.includes('## Failure of `alpha`'), text);
  assert.equal(r.out.reply, `${render('en', 'train-empty', { where: r.out.record })} ${render('en', 'train-held-stay', { list: `#${alpha.number} (alpha)` })}`);
  assert.deepEqual(rootState(p), before);
});

// Invariant: a departure that boards nothing takes no number and touches nothing under devkit-trains. Layer: the departure.
// Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-3 drafts only: a departure that boards only drafts ends nothing and leaves devkit-trains as it was', () => {
  const p = project({ train: redSuite('true') });
  for (const c of boardInOrder(p, 'alpha', 'beta')) p.sim.setPr(c.number, { isDraft: true });
  plantStale(p);
  const r = departIn(p);
  assert.deepEqual([r.code, r.out.result], [1, 'nothing'], JSON.stringify(r.out));
  assert.deepEqual([existsSync(join(recordFolder(p), '1.md')), readdirSync(recordFolder(p)), tapsOutside(p)], [false, ['1'], ['stale.tap']]);
  noScratch(p);
});

// ---------------------------------------------------------------- a red base (train-failure-record D-7, D-10)

const BASE_SECTION = '## Failure of the base `main`';
const redBaseIn = (p, opts) => {
  const r = departIn(p, opts);
  assert.deepEqual([r.code, r.out.result, r.out.boarded, r.out.left], [2, 'base-red', [], []], JSON.stringify(r.out));
  assert.equal(r.out.record, join(recordFolder(p), '1.md'));
  noScratch(p);
  return { r, text: readFileSync(r.out.record, 'utf8') };
};

// Invariant, of the three tests below: a red base keeps what failed in a record outside the checkout that lists no left change, and
// the reply names it. Layer: the departure, real git. Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-4 report: a red base writes its record outside the checkout with its failing tests and TAP files, and the reply names it', () => {
  const p = project({ train: redSuite('true') });
  boardInOrder(p, 'alpha', 'beta');
  const before = rootState(p);
  const { r, text } = redBaseIn(p);
  assert.equal(text.split('\n')[0], '<!-- devkit-train n=1 base=main result=base-red -->');
  const rows = sectionOf(text, '## Boarded').split('\n').filter((l) => l.startsWith('|'));
  assert.deepEqual(rows, ['| Order | Kind | Change | Pull request | Head | Boarded at |', '| --- | --- | --- | --- | --- | --- |']);
  assert.ok(!text.includes('## Left'), text);
  const section = sectionOf(text, BASE_SECTION);
  assert.ok(section.startsWith(`${BASE_SECTION}\n\n\`\`\`text\nthe suite is red\n\`\`\`\n\n### Failing tests\n`), section);
  assert.ok(section.includes(`1 failing test in the run of \`main\` at \`${p.t.originSha()}\`.`), section);
  assert.ok(section.includes('test: beta clash\nAssertionError: clash'), section);
  assert.deepEqual(tapsOutside(p), [`base__${FLAT}.tap`]);
  assert.ok(section.includes(`- \`${join(outsideFolder(p), `base__${FLAT}.tap`)}\``), section);
  assert.equal(r.out.reply, render('en', 'train-base-red', { base: 'main', where: r.out.record }));
  assert.ok(r.out.reply.includes(r.out.record), r.out.reply);
  assert.deepEqual(rootState(p), before);
});

test('train-failure-record AC-4 no report: a red base with no report writes the tail only and removes a stale folder of its number', () => {
  const p = project({ train: 'echo the-base-is-red; exit 1' });
  boardInOrder(p, 'alpha', 'beta');
  plantStale(p);
  const { text } = redBaseIn(p);
  assert.equal(sectionOf(text, BASE_SECTION).trimEnd(), `${BASE_SECTION}\n\n\`\`\`text\nthe-base-is-red\n\`\`\``);
  assert.equal(existsSync(outsideFolder(p)), false);
});

test('train-failure-record AC-4 earlier entries: a red base after held, conflicted and earlier red entries lists none of them and keeps the base\'s TAP files only', () => {
  const p = project({ train: redSuite('true', { counter: SUITE_COUNTER(), passRuns: [2] }), files: CONFLICT_BASE });
  const edits = (id) => ({ files: id === 'gamma' ? { 'plugins/x/hooks/a.mjs': 'line 1\ngamma line 2\nline 3\n' } : {} });
  for (const [i, id] of ['alpha', 'beta', 'gamma', 'delta'].entries()) addChange(p, id, { ...edits(id), at: `2026-11-23T10:${i}0:00Z` });
  mainEdits(p, 'line 1\nmain line 2\nline 3\n');
  const { r, text } = redBaseIn(p, { leave: [taken(p, 'alpha', 'not today')] });
  assert.equal(r.out.runs, 4);
  const runs = [...text.matchAll(/^\| (\d) \| ([^|]*) \| `[0-9a-f]{40}` \| (\w+) \|$/gm)].map((m) => [m[1], m[2], m[3]]);
  assert.deepEqual(runs, [['1', 'beta, delta', 'failed'], ['2', 'beta', 'passed'], ['3', 'beta', 'failed'], ['4', 'main', 'failed']]);
  assert.ok(!text.includes('## Left'), text);
  assert.deepEqual(text.split('\n').filter((l) => l.startsWith('## Failure of')), [BASE_SECTION]);
  assert.deepEqual(tapsOutside(p), [`base__${FLAT}.tap`]);
  assert.equal(r.out.reply, render('en', 'train-base-red', { base: 'main', where: r.out.record }));
});

// ---------------------------------------------------------------- the departure on devkit's own runner (train-failure-record D-2, D-14)

const RUNNER = ['test-suite.mjs', 'test-suite-ran.mjs', 'test-suite-failed.mjs'];
const runnerFiles = Object.fromEntries(RUNNER.map((n) => [`scripts/${n}`, readFileSync(fileURLToPath(new URL(`../../../scripts/${n}`, import.meta.url)), 'utf8')]));
const RED_TEST = 'plugins/openspec/hooks/red.test.mjs';
const RED_ON_BETA = [
  "import { test } from 'node:test';",
  "import assert from 'node:assert/strict';",
  "import { existsSync } from 'node:fs';",
  "test('beta clash', () => assert.ok(!existsSync(new URL('../../../src/beta.txt', import.meta.url)), 'the clash of beta'));",
  '',
].join('\n');

// Invariant: the report the runner writes is the report the departure reads. Layer: the departure running a copy of devkit's own
// runner, real git. Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-10 a departure on devkit\'s own runner names the failing test and keeps its file\'s TAP', () => {
  const p = project({ train: 'node scripts/test-suite.mjs', files: { ...runnerFiles, [RED_TEST]: RED_ON_BETA } });
  boardInOrder(p, 'alpha', 'beta');
  const r = departIn(p, { env: { ...depEnv(p), TMPDIR: tmpFolder('devkit-b-') } }); // short, so that the inner run root fits under it
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([r.out.boarded.map((b) => b.id), r.out.left.map((l) => [l.id, l.why])], [['alpha'], [['beta', 'red']]]);
  const file = 'openspec/trains/1/change-beta__plugins.openspec.hooks.red.test.mjs.tap';
  assert.deepEqual(committed(p), ['openspec/trains/1.md', file]);
  assert.match(showOn(p, 'train/1', file), /^TAP version 13\n[\s\S]*^not ok 1 - beta clash$/m);
  const section = sectionOf(trainText(p), '## Failure of `beta`');
  assert.ok(section.includes(`#### 1. \`${RED_TEST}\``), section);
  assert.match(section, /^test: beta clash\nAssertionError[^\n]*: the clash of beta$/m);
  assert.ok(section.includes(`- \`${file}\``), section);
  assert.match(recordOn(p, 'train/1', 1).left[0].failure, /suite: 1 files, 1 tests, 0 pass, 1 fail/);
  noScratch(p);
});

// ---------------------------------------------------------------- the review round's fixes (train-failure-record D-4, phase 6)

// A report's test file path of 300 characters, and the 200-byte name its TAP file is kept under with `prefix`.
const LONG_FILE = `plugins/${`${'a'.repeat(40)}/`.repeat(7)}x.mjs`;
const longName = (prefix) => `${`${prefix}__${LONG_FILE.replaceAll('/', '.')}`.slice(0, 187)}-${createHash('sha256').update(LONG_FILE).digest('hex').slice(0, 8)}.tap`;

// Invariant: a report never stops a departure, however long the path it names. Layer: the departure, real git.
// Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-2 long path: a failing file whose TAP name passes 200 bytes is committed under its 200-byte hashed name and the train departs', () => {
  assert.equal(LONG_FILE.length, 300);
  const p = project({ train: reportingSuite({ fail: 'test -e src/beta.txt', tests: [CLASH], taps: [{ file: LONG_FILE, text: 'TAP version 13\nnot ok 1 - long\n' }] }) });
  boardInOrder(p, 'alpha', 'beta');
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([r.out.result, r.out.left.map((l) => [l.id, l.why])], ['passed', [['beta', 'red']]]);
  const file = `openspec/trains/1/${longName('change-beta')}`;
  assert.equal(Buffer.byteLength(longName('change-beta')), 200);
  assert.deepEqual(committed(p), ['openspec/trains/1.md', file]);
  assert.equal(showOn(p, 'train/1', file), 'TAP version 13\nnot ok 1 - long');
  assert.ok(sectionOf(trainText(p), '## Failure of `beta`').includes(`### TAP files\n\n- \`${file}\``), trainText(p));
  noScratch(p);
});

// Invariant: a TAP file that cannot be copied never stops a departure, and the record names it. Layer: the departure, real git.
// Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-8 copy error: a departure whose TAP folder path is held by a file names the failing file as not kept and departs', () => {
  const p = project({ train: redSuite('test -e src/beta.txt') });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z', files: { 'openspec/trains/1': 'in the way\n' } });
  addChange(p, 'beta', { at: '2026-11-23T10:10:00Z' });
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([r.out.result, r.out.left.map((l) => [l.id, l.why])], ['passed', [['beta', 'red']]]);
  const section = sectionOf(trainText(p), '## Failure of `beta`');
  assert.ok(section.includes(`### TAP files\n\n- \`${X_TEST}\` (not kept: the copy failed)`), section);
  assert.deepEqual(committed(p), ['openspec/trains/1.md']);
  assert.ok(!gitOf(p, 'ls-tree', '-r', '--name-only', 'train/1', 'openspec/trains/').includes('.tap'));
  assert.equal(showOn(p, 'train/1', 'openspec/trains/1'), 'in the way');
  noScratch(p);
});

// Invariant: a TAP file kept for a leaver is named after what left, an archive as well as a change. Layer: the departure, real
// git. Suite: delivery-train-depart-failures.test.mjs.
test('train-failure-record AC-2 archive: an archive taken off red keeps its TAP files under the prefix archive-<id>', () => {
  const p = project({ train: redSuite('test -d openspec/changes/archive/2026-11-23-gamma'), roadmap: roadmapOfIds('gamma') });
  addChange(p, 'alpha', { at: '2026-11-23T10:00:00Z' });
  addArchive(p, 'gamma', { at: '2026-11-23T10:10:00Z' });
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual([r.out.result, r.out.left.map((l) => [l.kind, l.id, l.why])], ['passed', [['archive', 'gamma', 'red']]]);
  assert.deepEqual(committed(p), ['openspec/trains/1.md', `openspec/trains/1/archive-gamma__${FLAT}.tap`]);
  noScratch(p);
});

// ---------------------------------------------------------------- the suite's pass lines leave the tail (train-record-failures-first)

// A suite that prints `lines`, one each, and fails with exit 1 when `when` (a shell condition) holds.
const redPrinting = (lines, when = 'true') => scripted(`if ${when}; then`, `printf '%s\\n' ${lines.map((l) => `'${l}'`).join(' ')}`, 'exit 1', 'fi');
const passLine = (n) => `pass 0.${n}s plugins/x/hooks/f${n}.test.mjs`;
const FAIL_LINE = 'FAIL 1.2s plugins/x/hooks/beta.test.mjs';
const SUITE_LINE = 'suite: 4 files, 4 tests, 3 pass, 1 fail';
const manyLines = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => `line ${from + i}`);
const passLines = (count) => Array.from({ length: count }, (_, i) => passLine(i + 1));
const outputOf = (lines) => train.runSuite(tmpFolder('devkit-train-run-'), redPrinting(lines)).output;
// What a red run prints around its pass lines, and the tail that must stay of it.
const WITH_PASSES = ['beta is red', passLine(1), passLine(2), FAIL_LINE, passLine(3), SUITE_LINE];
const KEPT_OF_THEM = ['beta is red', FAIL_LINE, SUITE_LINE].join('\n');

// Invariant: the tail a red leaver keeps drops the runner's summary lines of passing files and keeps every other line. Layer: the
// departure, real git. Suite: delivery-train-depart-failures.test.mjs.
test('train-record-failures-first AC-1 a red leaver\'s tail drops the suite\'s pass lines and keeps its FAIL and suite: lines', () => {
  const { p, text } = betaLeaves(redPrinting(WITH_PASSES, 'test -e src/beta.txt'));
  const section = sectionOf(text, '## Failure of `beta`').trimEnd();
  assert.ok(!/^pass \d/m.test(section), section);
  assert.ok(section.includes(FAIL_LINE) && section.includes(SUITE_LINE), section);
  assert.equal(section, tailOnly(KEPT_OF_THEM));
  assert.equal(recordOn(p, 'train/1', 1).left[0].failure, KEPT_OF_THEM);
});

// Invariant: only the summary line of a passing file leaves the tail, the runner's other non-pass status stays. Layer: `runSuite`,
// a unit. Suite: delivery-train-depart-failures.test.mjs.
test('train-record-failures-first AC-1 LEFT: a LEFT summary line stays in the tail', () => {
  const left = 'LEFT 2.0s plugins/x/hooks/g.test.mjs left: a handle stayed open';
  const r = train.runSuite(tmpFolder('devkit-train-run-'), redPrinting([passLine(1), left, passLine(2), SUITE_LINE]));
  assert.equal(r.ok, false);
  assert.equal(r.output, [left, SUITE_LINE].join('\n'));
});

// Invariant: a line leaves the tail only when it has a summary `pass <seconds>s ` line's shape at its start. Layer: `runSuite`, a
// unit. Suite: delivery-train-depart-failures.test.mjs.
test('train-record-failures-first AC-2 a line that holds pass anywhere but a summary line\'s start stays in the tail', () => {
  const stays = ['=== plugins/x/hooks/a.test.mjs: pass 0.3s', '# pass 12', 'ok 1 - pass the token', 'pass', 'pass 3 of 4 checks', 'pass 1.5s', 'x pass 0.3s a.test.mjs'];
  const r = train.runSuite(tmpFolder('devkit-train-run-'), redPrinting([stays[0], stays[1], 'pass 0.3s a.test.mjs', ...stays.slice(2), SUITE_LINE]));
  assert.equal(r.ok, false);
  assert.equal(r.output, [...stays, SUITE_LINE].join('\n'));
});

// Invariant: the 80-line window counts the lines left once the pass lines are dropped. Layer: `runSuite`, a unit. Suite:
// delivery-train-depart-failures.test.mjs.
test('train-record-failures-first AC-3 the last 80 lines are counted once the pass lines are dropped', () => {
  const run = (lastLine) => outputOf([...manyLines(1, lastLine), ...passLines(79), FAIL_LINE, SUITE_LINE]);
  assert.equal(run(100), [...manyLines(23, 100), FAIL_LINE, SUITE_LINE].join('\n'), '102 lines left: the oldest 22 are out');
  assert.equal(run(78), [...manyLines(1, 78), FAIL_LINE, SUITE_LINE].join('\n'), 'exactly 80 left: all kept');
  assert.equal(run(79), [...manyLines(2, 79), FAIL_LINE, SUITE_LINE].join('\n'), '81 left: the oldest is out');
});

// Invariant: a run with no summary pass line keeps the tail it had before: its last 80 lines, trailing newlines dropped. Layer:
// `runSuite`, a unit. Suite: delivery-train-depart-failures.test.mjs.
test('train-record-failures-first AC-4 a run with no pass line keeps the tail it had', () => {
  const printed = [...manyLines(1, 100), FAIL_LINE, SUITE_LINE, '', ''];
  const oracle = `${printed.join('\n')}\n`.replace(/\n+$/, '').split('\n').slice(-80).join('\n');
  const r = train.runSuite(tmpFolder('devkit-train-run-'), redPrinting(printed));
  assert.equal(r.ok, false);
  assert.equal(r.output, oracle);
  assert.equal(oracle.split('\n').length, 80);
});

// Invariant: a red update records its run's section, and replies, with the tail the same filter made. Layer: `depart --update`,
// real git and the simulated GitHub. Suite: delivery-train-depart-failures.test.mjs.
test('train-record-failures-first AC-1 update: a red depart --update records and replies with the tail without the pass lines', () => {
  const train1 = openTrain(['alpha'], { suite: redPrinting(['base broke', ...WITH_PASSES.slice(1)], 'test -e src/base-broke.txt'), red: [] });
  const { p } = train1;
  const tail = ['base broke', FAIL_LINE, SUITE_LINE].join('\n');
  const r = updateWith(train1, BASE_BREAKS);
  assert.equal(r.code, 2, JSON.stringify(r.out));
  assert.equal(r.out.error, `the suite fails on train 1 after merging main; what broke is what main brought:\n${tail}`);
  const head = `## Failure of run ${train1.runs + 1} after merging \`main\``;
  assert.equal(sectionOf(trainText(p), head).trimEnd(), `${head}\n\n\`\`\`text\n${tail}\n\`\`\``);
  noScratch(p);
});
