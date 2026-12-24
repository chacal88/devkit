// node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs
// train-head-gate (ADR [train-head-gate]): the setting, the delivery checker's row and steps, and the loop's hand-off.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { git, gitRepo, put, commitAll, proposalWith, fakeGh } from './test-fixtures.mjs';
import { decideRow } from './delivery-models-fixtures.mjs';
import { actorOf } from './delivery-row.mjs';
import { state, open, acRow, ownReviews, ciRepo, ciProve, gateRow, runCi } from './deliver-check-fixtures.mjs';
import * as guard from './guard.mjs';
import { addedAdrs, trainHeadOf, trainHeadRow, gitFacts, tasksItem, nextStep, collectState, renderHuman, ciTrainHeadApart, trainHeadRefusal, ShipConfigError } from './deliver-check.mjs';
import { classifyJoin } from './train-head.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const SUITE = 'npm test';
const HEAD = 'node pin.test.mjs';
const configText = ({ model = 'trunk', train = `"${SUITE}"`, key = `"${HEAD}"` } = {}) => `schema: devkit-lite\ndevkit:\n  delivery:\n    model: ${model}\n${
  train === null ? '' : `    train: ${train}\n`}${key === null ? '' : `    train_head: ${key}\n`}`;
const blockOf = (text) => guard.parseDevkitBlock(text);
const settingOf = (key) => guard.trainHeadSetting(blockOf(configText({ key })));

// ---------------------------------------------------------------- T1 to T3: the setting (D-1)

test('train-head-gate T1 trainHeadSetting reads the key; no key, an empty value and a null block give none', () => {
  assert.deepEqual(settingOf(`"${HEAD}"`), { command: HEAD, problem: null });
  assert.deepEqual(settingOf('node pin.test.mjs # the own tests'), { command: HEAD, problem: null });
  for (const key of [null, '""', "''", '']) assert.deepEqual(settingOf(key), { command: null, problem: null }, String(key));
  assert.deepEqual(guard.trainHeadSetting(null), { command: null, problem: null });
});

test('train-head-gate T2 an unclosed quote and a value holding a pipe are problems naming delivery-train-head, the unclosed quote first', () => {
  const problem = (kind, value) => ({ command: null, problem: { kind, setting: 'delivery-train-head', value } });
  assert.deepEqual(settingOf('"npm test'), problem('unknown', 'npm test'));
  assert.deepEqual(settingOf('"npm test\\"'), problem('unknown', 'npm test"'));
  assert.deepEqual(settingOf('"npm test | tee out.txt"'), problem('pipe', 'npm test | tee out.txt'));
  assert.deepEqual(settingOf('"npm test | tee out.txt'), problem('unknown', 'npm test | tee out.txt'));
});

test('train-head-gate T3 the key changes neither the train nor the live reader; readTrainHeadSetting reads the file, and a missing file is none', () => {
  const text = (key) => `${configText({ key })}    live: "npm run live"\n`;
  assert.deepEqual(guard.trainSetting(blockOf(text('"x'))), guard.trainSetting(blockOf(text(null))));
  assert.deepEqual(guard.liveSetting(blockOf(text('"x'))), guard.liveSetting(blockOf(text(null))));
  const root = tmpFolder('devkit-train-head-config-');
  assert.deepEqual(guard.readTrainHeadSetting(root), { command: null, problem: null });
  put(root, { 'openspec/config.yaml': text(`"${HEAD}"`) });
  assert.deepEqual(guard.readTrainHeadSetting(root), { command: HEAD, problem: null });
});

// ---------------------------------------------------------------- T4 to T7: which change, and the row (D-2 to D-4)

const OLD_ADRS = { 'docs/adr/0001-old.md': '# one\n', 'docs/adr/0002-gone.md': '# two\n' };
// A repository whose origin/main is its first commit, on branch ship/feat.
function branched({ config = configText(), changes = {}, files = {} } = {}) {
  const root = gitRepo({ config, changes, files: { ...OLD_ADRS, 'src/a.txt': 'a\n', ...files } });
  git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(root, 'switch', '-q', '-c', 'ship/feat');
  return root;
}
const adding = (root, files) => { put(root, files); return commitAll(root, 'add'); };
const factsOf = (root, base = 'main') => gitFacts(root, { base });

test('train-head-gate T4 addedAdrs: the records the branch adds directly under a records folder count, numbered or not; every other path does not', () => {
  const root = branched();
  put(root, { 'docs/adr/0001-old.md': '# one, edited\n' });
  git(root, 'rm', '-q', 'docs/adr/0002-gone.md');
  adding(root, {
    'docs/decisions/0009-y.md': '# y\n', 'docs/adr/x.md': '# x\n', 'docs/adr/README.md': '# r\n', 'docs/decisions/Index.md': '# i\n',
    'docs/adr/sub/z.md': '# z\n', 'docs/adr/notes.txt': 'n\n', 'docs/other.md': '# o\n',
  });
  assert.deepEqual(addedAdrs(root, factsOf(root)), ['docs/adr/x.md', 'docs/decisions/0009-y.md']);
  put(root, { 'docs/adr/uncommitted.md': '# u\n' });
  assert.deepEqual(addedAdrs(root, factsOf(root)), ['docs/adr/x.md', 'docs/decisions/0009-y.md']);
});

test('train-head-gate T5 addedAdrs is empty with no base, no origin/<base>, no head, a head in the base and a record the base added and the branch merged', () => {
  const root = branched();
  adding(root, { 'docs/adr/x.md': '# x\n' });
  assert.deepEqual(addedAdrs(root, factsOf(root)), ['docs/adr/x.md']);
  assert.deepEqual(addedAdrs(root, factsOf(root, null)), []);
  assert.deepEqual(addedAdrs(root, factsOf(root, 'nowhere')), []);
  assert.deepEqual(addedAdrs(root, { ...factsOf(root), head: null }), []);
  git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  assert.deepEqual(addedAdrs(root, factsOf(root)), []);

  const merged = branched();
  adding(merged, { 'src/a.txt': 'changed\n' });
  git(merged, 'switch', '-q', 'main');
  adding(merged, { 'docs/adr/from-base.md': '# b\n' });
  git(merged, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(merged, 'switch', '-q', 'ship/feat');
  git(merged, 'merge', '-q', '--no-ff', '-m', 'merge main', 'main');
  assert.deepEqual(addedAdrs(merged, factsOf(merged)), []);
});

test('train-head-gate T5 addedAdrs is empty when origin/<base> is an unrelated history, though the branch adds a record', () => {
  const root = branched();
  adding(root, { 'docs/adr/x.md': '# x\n' });
  const unrelated = git(root, 'commit-tree', git(root, 'rev-parse', 'HEAD^{tree}'), '-m', 'unrelated');
  git(root, 'update-ref', 'refs/remotes/origin/main', unrelated);
  assert.deepEqual(addedAdrs(root, factsOf(root)), []);
});

test('train-head-gate T6 trainHeadOf: null without a train, without the key or without an added record; the command, the records and the base with all three', () => {
  const root = branched();
  assert.equal(trainHeadOf(root, factsOf(root), { trainOn: true }), null, 'no added record');
  adding(root, { 'docs/adr/x.md': '# x\n' });
  assert.equal(trainHeadOf(root, factsOf(root), { trainOn: false }), null, 'no train');
  assert.deepEqual(trainHeadOf(root, factsOf(root), { trainOn: true }), { command: HEAD, adrs: ['docs/adr/x.md'], base: 'main' });
  put(root, { 'openspec/config.yaml': configText({ key: null }) });
  assert.equal(trainHeadOf(root, factsOf(root), { trainOn: true }), null, 'no key');
});

test('train-head-gate T6 trainHeadOf refuses an unclosed value and a value holding a pipe, each only with the train on, naming the setting and the value', () => {
  const root = branched();
  const cases = [
    ['"npm test', /^openspec\/config\.yaml: devkit\.delivery\.train_head: "npm test" opens a quote it never closes$/],
    ['"npm test | tee out.txt"', /^openspec\/config\.yaml: devkit\.delivery\.train_head: "npm test \| tee out\.txt" holds a "\|", which a cell of the evidence table cannot hold$/],
  ];
  for (const [key, message] of cases) {
    put(root, { 'openspec/config.yaml': configText({ key }) });
    assert.equal(trainHeadOf(root, factsOf(root), { trainOn: false }), null, key);
    assert.throws(() => trainHeadOf(root, factsOf(root), { trainOn: true }), (e) => e instanceof ShipConfigError && message.test(e.message), key);
  }
});

const row = (result, { first = 'train head', command = HEAD, close = ' |' } = {}) => `| ${first} | \`${command}\` | ${result}${close}\n`;
const table = (...rows) => `### Gates\n| gate | command | result |\n|---|---|---|\n${rows.join('')}`;
const SHA7 = 'abc1234';
const SHA40 = '0123456789abcdef0123456789abcdef01234567';
const ran = (base = SHA7, branch = SHA40) => `(base ${base}, branch ${branch})`;
const read = (...rows) => trainHeadRow(table(...rows), HEAD);
const MISSING = { row: 'missing', paths: [] };

test('train-head-gate T7 trainHeadRow reads pass, red and conflict with its paths', () => {
  assert.deepEqual(read(row(`pass: 3 tests ${ran()}`)), { row: 'pass' });
  assert.deepEqual(read(row(`PASS`, { first: ' Train Head (run 2) ' })), { row: 'pass' });
  assert.deepEqual(read(row(`fail: pin.test.mjs ${ran()}`)), { row: 'red', paths: [], ranOn: { baseSha: SHA7, branchHead: SHA40 } });
  assert.deepEqual(read(row(`conflict: \`src/a.mjs\`, \`b.txt\` against \`${HEAD}\` ${ran(SHA40, SHA7)}`)), { row: 'conflict', paths: ['src/a.mjs', 'b.txt'], ranOn: { baseSha: SHA40, branchHead: SHA7 } });
  assert.deepEqual(read(row('fail: `x.test.mjs`')), { row: 'red', paths: [], ranOn: null });
});

test('train-head-gate T7 trainHeadRow: another first cell, another command or another last cell makes no train-head row', () => {
  assert.deepEqual(read(row('pass', { first: '1.4' })), MISSING);
  assert.deepEqual(read(row('pass', { first: 'the train head' })), MISSING);
  assert.deepEqual(read(row('pass', { command: 'node other.mjs' })), MISSING);
  assert.deepEqual(read(row('skipped')), MISSING);
});

test('train-head-gate T7 trainHeadRow: a passing row wins over a failing one, and of two failing rows the last in file order is read', () => {
  assert.deepEqual(read(row('fail: x'), row('pass'), row('conflict: `a`')), { row: 'pass' });
  assert.deepEqual(read(row('fail: x'), row('conflict: `a`')), { row: 'conflict', paths: ['a'], ranOn: null });
  assert.deepEqual(read(row('conflict: `a`'), row('fail: x')), { row: 'red', paths: [], ranOn: null });
});

test('train-head-gate T7 trainHeadRow: an empty text and a text with no table are missing, and a row with no closing pipe is read', () => {
  assert.deepEqual(trainHeadRow('', HEAD), MISSING);
  assert.deepEqual(trainHeadRow(`# Evidence\n\ntrain head \`${HEAD}\` pass\n`, HEAD), MISSING);
  assert.deepEqual(read(row('pass', { close: '' })), { row: 'pass' });
  // an unclosed fence runs to the end of the text (checker-fence-reader D-1): it hides the table
  assert.deepEqual(trainHeadRow(`\`\`\`\n${table(row('pass'))}`, HEAD), MISSING);
});

test('train-head-gate T7 trainHeadRow: ranOn needs both shas, each 7 to 40 lowercase hex digits', () => {
  for (const cell of ['(base abc1234)', '(branch abc1234)', ran('abc123'), ran(`${SHA40}0`), ran('ABC1234'), ran(SHA7, 'zzzzzzz')]) {
    assert.equal(read(row(`fail: x ${cell}`)).ranOn, null, cell);
  }
});

// Only the Gates table is read (D-4). A case whose rule hides a passing row carries a failing row of the Gates table beside it, so that hiding it reads red.
const HEADER = '| gate | command | result |\n|---|---|---|\n';
const PASSES = row('pass');
const FAILS = row('fail: x');
const RED = { row: 'red', paths: [], ranOn: null };
const PASS = { row: 'pass' };
const rowOfText = (text) => trainHeadRow(text, HEAD);

test('train-head-gate T7 trainHeadRow reads a row of a Gates section at the second and the third heading level', () => {
  for (const heading of ['## Gates', '### Gates']) assert.deepEqual(rowOfText(`# Evidence\n\n${heading}\n${HEADER}${PASSES}`), PASS, heading);
});

test('train-head-gate T7 trainHeadRow: a row in another section\'s table is not read, and with no Gates heading there is no row', () => {
  assert.deepEqual(rowOfText(`### Gates\n${HEADER}\n### Acceptance\n${HEADER}${PASSES}`), MISSING, 'after Gates');
  assert.deepEqual(rowOfText(`### Notes\n${HEADER}${PASSES}\n### Gates\n${HEADER}`), MISSING, 'before Gates');
  assert.deepEqual(rowOfText(`# Evidence\n\n${HEADER}${PASSES}`), MISSING, 'no Gates heading');
});

test('train-head-gate T7 trainHeadRow: a fenced row inside Gates is not read, and a Gates heading inside a fence opens no section', () => {
  assert.deepEqual(rowOfText(`${table(FAILS)}\n\`\`\`\n${PASSES}\`\`\`\n`), RED);
  assert.deepEqual(rowOfText(`\`\`\`\n### Gates\n\`\`\`\n${HEADER}${PASSES}`), MISSING);
});

test('train-head-gate T7 trainHeadRow: a heading that only starts with Gates is no Gates section, and two Gates sections are both read', () => {
  assert.deepEqual(rowOfText(`#### Gates re-run at this commit\n${HEADER}${PASSES}`), MISSING);
  const two = (one, other) => `### Gates\n${HEADER}${one}\n### Notes\ntext\n\n### Gates\n${HEADER}${other}`;
  assert.deepEqual(rowOfText(two(FAILS, PASSES)), PASS, 'the second is read');
  assert.deepEqual(rowOfText(two(PASSES, FAILS)), PASS, 'the first is read');
});

test('train-head-gate T7 S1 a deeper heading does not end the Gates section', () => {
  assert.deepEqual(rowOfText(`### Gates\n#### note\n${HEADER}${PASSES}`), PASS);
});

test('train-head-gate T7 S2 a heading of a higher level ends the Gates section', () => {
  assert.deepEqual(rowOfText(`### Gates\n${HEADER}\n## Next\n${HEADER}${PASSES}`), MISSING);
});

test('train-head-gate T7 S3 a heading inside a fence ends no section', () => {
  assert.deepEqual(rowOfText(`### Gates\n\`\`\`\n# comment\n\`\`\`\n${HEADER}${PASSES}`), PASS);
});

test('train-head-gate T7 S4 the Gates heading is read in any case', () => {
  assert.deepEqual(rowOfText(`### gates\n${HEADER}${PASSES}`), PASS);
});

test('train-head-gate T7 S5 the Gates heading is read with leading spaces', () => {
  assert.deepEqual(rowOfText(`  ### Gates\n${HEADER}${PASSES}`), PASS);
});

test('train-head-gate T7 S6 a text with CRLF line ends is read', () => {
  assert.deepEqual(rowOfText(table(PASSES).replaceAll('\n', '\r\n')), PASS);
});

test('train-head-gate T7 F1 an indented fence hides its row', () => {
  assert.deepEqual(rowOfText(`${table(FAILS)}\n   \`\`\`\n${PASSES}   \`\`\`\n`), RED);
});

test('train-head-gate T7 F2 a fence opened with a language hides its row', () => {
  assert.deepEqual(rowOfText(`${table(FAILS)}\n\`\`\`js\n${PASSES}\`\`\`\n`), RED);
});

test('train-head-gate T7 F3 a longer closing run closes a fence, and a later opening line with no closing line opens none', () => {
  assert.deepEqual(rowOfText(`### Gates\n\`\`\`\ncode\n\`\`\`\`\n${HEADER}${PASSES}\`\`\`\n`), PASS);
});

test('train-head-gate T7 F4 a tilde fence hides its row', () => {
  assert.deepEqual(rowOfText(`${table(FAILS)}\n~~~\n${PASSES}~~~\n`), RED);
});

test('train-head-gate T7 F5 a shorter run does not close a longer fence', () => {
  assert.deepEqual(rowOfText(`${table(FAILS)}\n\`\`\`\`\n\`\`\`\n${PASSES}\`\`\`\`\n`), RED);
});

test('train-head-gate T7 F6 a run of the other character does not close a fence', () => {
  assert.deepEqual(rowOfText(`${table(FAILS)}\n\`\`\`\n~~~\n${PASSES}\`\`\`\n`), RED);
});

test('train-head-step-nits AC-7 T14 a train head row whose summary holds an escaped pipe reads by its last cell', () => {
  const ranOn = { baseSha: SHA7, branchHead: SHA40 };
  assert.deepEqual(read(row('pass: a \\| b')), { row: 'pass' });
  assert.deepEqual(read(row(`fail: x \\| y ${ran()}`)), { row: 'red', paths: [], ranOn });
  assert.deepEqual(read(row(`conflict: \`src/a.mjs\` \\| note ${ran()}`)), { row: 'conflict', paths: ['src/a.mjs'], ranOn });
  assert.deepEqual(read(row('pass: x \\|', { close: '' })), { row: 'pass' }, 'a row ending in an escaped pipe has no closing pipe');
});

// ---------------------------------------------------------------- T8 to T11: item 1, the steps and staleness (D-5, D-6)

const OWN = 'node scripts/test-suite.mjs --own-files';
const CHANGE = { '.openspec.yaml': 'schema: devkit-lite\n', 'proposal.md': proposalWith(['AC-1']), 'tasks.md': `## 1. First\n- [x] 1.1 code\n- [x] 1.2 Gate: \`${OWN}\` green\n` };
const GATE_ROW = `| 1.2 | \`${OWN}\` | pass: ok |\n`;
const evidenceText = (sha, rows) => `Commit: ${sha}\n\n# Evidence\n\n${table(...rows)}\n### Acceptance\n| AC | proof | result |\n|---|---|---|\n${acRow('AC-1', 'pass: t')}`;
const prove = (root, sha, ...rows) => put(root, { 'openspec/changes/feat/evidence.md': evidenceText(sha, rows) });
const needed = (command = HEAD) => ({ command, adrs: ['docs/adr/x.md'], base: 'main' });
const found = (rowName, paths = [], command = HEAD) => ({ command, row: rowName, paths, base: 'main', adrs: ['docs/adr/x.md'] });
const itemOne = (root, trainHead) => tasksItem(root, 'feat', factsOf(root), trainHead ? { trainHead } : {});
const NO_ROW = `no passing simulated train head row in evidence.md for \`${HEAD}\``;

test('train-head-gate T8 tasksItem: a missing row is open with its reason, a passing one is met', () => {
  const root = branched({ changes: { feat: CHANGE } });
  const sha = adding(root, { 'docs/adr/x.md': '# x\n' });
  prove(root, sha, GATE_ROW);
  const missing = itemOne(root, needed());
  assert.equal(missing.status, 'open');
  assert.equal(missing.reason, NO_ROW);
  assert.deepEqual(missing.details, { unticked: [], missingGates: [], evidence: 'current', trainHead: found('missing') });
  prove(root, sha, GATE_ROW, row('pass: ok'));
  const met = itemOne(root, needed());
  assert.equal(met.status, 'met');
  assert.deepEqual(met.details.trainHead, found('pass'));
  prove(root, sha, GATE_ROW, row('fail: pin.test.mjs'));
  const red = itemOne(root, needed());
  assert.deepEqual([red.status, red.reason, red.details.trainHead], ['open', NO_ROW, found('red')]);
});

test('train-head-gate T8 tasksItem: the row of the simulated head never stands for the gate row of the change itself; without a simulated head the details are as before', () => {
  const root = branched({ changes: { feat: CHANGE } });
  const sha = adding(root, { 'docs/adr/x.md': '# x\n' });
  prove(root, sha, row('pass: ok', { command: OWN }));
  const item = itemOne(root, needed(OWN));
  assert.equal(item.status, 'open');
  assert.deepEqual(item.details.missingGates, [OWN]);
  assert.deepEqual(item.details.trainHead, found('pass', [], OWN));
  const today = itemOne(root, null);
  assert.equal(today.status, 'met');
  assert.deepEqual(today.details, { unticked: [], missingGates: [], evidence: 'current' });
});

// ship/feat holds its record at F and merges the main commit B at M; C is a later main commit it has not merged.
function mergedBase() {
  const root = branched({ changes: { feat: CHANGE } });
  const F = adding(root, { 'docs/adr/x.md': '# x\n' });
  git(root, 'switch', '-q', 'main');
  const B = adding(root, { 'src/main.txt': 'b\n' });
  git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(root, 'switch', '-q', 'ship/feat');
  git(root, 'merge', '-q', '--no-ff', '-m', 'merge main', 'main');
  const M = git(root, 'rev-parse', 'HEAD');
  git(root, 'switch', '-q', 'main');
  const C = adding(root, { 'src/later.txt': 'c\n' });
  git(root, 'switch', '-q', 'ship/feat');
  return { root, F, B, M, C };
}

const FAILING = [['conflict', 'conflict: `src/a.txt`', ['src/a.txt']], ['red', 'fail: pin.test.mjs', []]];

test('train-head-gate T8 tasksItem: a failing row whose base commit the branch merged after the run is set aside', () => {
  const { root, F, B, M } = mergedBase();
  for (const [name, result] of FAILING) {
    for (const [base, branch] of [[B, F], [B.slice(0, 7), F.slice(0, 7)]]) {
      prove(root, M, GATE_ROW, row(`${result} ${ran(base, branch)}`));
      const item = itemOne(root, needed());
      assert.deepEqual([item.status, item.reason], ['open', NO_ROW], name);
      assert.deepEqual(item.details.trainHead, { ...found('missing'), setAside: 'merged-base' }, name);
    }
  }
});

test('train-head-gate T8 tasksItem: a failing row is read as written on a rerun on the same base, an unmerged base, a sha that does not resolve or no recorded commits', () => {
  const { root, F, B, M, C } = mergedBase();
  const kept = {
    'a rerun on the same base': ` ${ran(B, M)}`, 'a base the branch has not merged': ` ${ran(C, F)}`,
    'a base sha that does not resolve': ` ${ran('deadbee', F)}`, 'a branch sha that does not resolve': ` ${ran(B, 'deadbee')}`, 'no recorded commits': '',
  };
  for (const [name, result, paths] of FAILING) {
    for (const [label, tail] of Object.entries(kept)) {
      prove(root, M, GATE_ROW, row(`${result}${tail}`));
      assert.deepEqual(itemOne(root, needed()).details.trainHead, found(name, paths), `${name}: ${label}`);
    }
  }
});

// ship/feat holds its record at F over the origin/main commit B; a failing row recorded (base B, branch F), then `files` committed on top.
// `recorded` replaces the shas of the recorded `ran(B, F)`: { base, branch }, each defaulting to B and F.
function failedAt(result, files, recorded = {}) {
  const root = branched({ changes: { feat: CHANGE } });
  const B = git(root, 'rev-parse', 'origin/main');
  const F = adding(root, { 'docs/adr/x.md': '# x\n' });
  const head = files ? adding(root, files) : F;
  prove(root, head, GATE_ROW, row(`${result} ${ran(recorded.base ?? B, recorded.branch ?? F)}`));
  return root;
}
const OPENSPEC_FIX = { 'openspec/specs/demo/spec.md': '# demo\n' };
const OWN_EVIDENCE = { 'openspec/changes/feat/evidence.md': 'Commit: x\n', 'openspec/changes/feat/proof/train-head.txt': 'run\n' };

test('train-head-step-nits AC-4 T1 a failing row is set aside when the branch changed only openspec/ since the run', () => {
  for (const [name, result] of FAILING) {
    const item = itemOne(failedAt(result, OPENSPEC_FIX), needed());
    assert.deepEqual([item.status, item.reason], ['open', NO_ROW], name);
    assert.deepEqual(item.details.trainHead, { ...found('missing'), setAside: 'openspec-only' }, name);
  }
});

test('train-head-step-nits AC-4 T2 a failing row is read as written when the branch also changed a path outside openspec/', () => {
  for (const [name, result, paths] of FAILING) {
    const item = itemOne(failedAt(result, { ...OPENSPEC_FIX, 'src/fix.txt': 'fix\n' }), needed());
    assert.deepEqual(item.details.trainHead, found(name, paths), name);
  }
});

test('train-head-step-nits AC-4 T3 a failing row is read as written when nothing but the run\'s own evidence changed', () => {
  for (const [name, result, paths] of FAILING) {
    assert.deepEqual(itemOne(failedAt(result, null), needed()).details.trainHead, found(name, paths), `${name}: the head at the run's branch`);
    assert.deepEqual(itemOne(failedAt(result, OWN_EVIDENCE), needed()).details.trainHead, found(name, paths), `${name}: an evidence commit`);
  }
});

const OTHER_EVIDENCE = { 'openspec/changes/other/evidence.md': 'Commit: y\n' };

// Invariant: only the change's own evidence.md and proof/ files are dropped; another change's evidence.md is an openspec/ path that counts.
// Layer: deliver-check (openspecOnlySince through tasksItem). Suite: train-head-gate.test.mjs.
test('train-head-signal-window-and-own-folder-tests AC-2 T1 a failing row is set aside when the branch committed only another change\'s evidence.md', () => {
  for (const [name, result] of FAILING) {
    const item = itemOne(failedAt(result, OTHER_EVIDENCE), needed());
    assert.deepEqual([item.status, item.reason], ['open', NO_ROW], name);
    assert.deepEqual(item.details.trainHead, { ...found('missing'), setAside: 'openspec-only' }, name);
  }
});

test('train-head-signal-window-and-own-folder-tests AC-2 T2 the change\'s own evidence is dropped and another change\'s evidence.md still counts', () => {
  for (const [name, result] of FAILING) {
    const item = itemOne(failedAt(result, { ...OWN_EVIDENCE, ...OTHER_EVIDENCE }), needed());
    assert.deepEqual([item.status, item.reason], ['open', NO_ROW], name);
    assert.deepEqual(item.details.trainHead, { ...found('missing'), setAside: 'openspec-only' }, name);
  }
});

// Invariant: a row whose recorded commits do not resolve is read as written, never set aside. Layer: deliver-check. Suite: train-head-gate.test.mjs.
test('train-head-signal-window-and-own-folder-tests AC-3 T3 a failing row whose recorded base does not resolve is read as written though only openspec/ changed', () => {
  for (const [name, result, paths] of FAILING) {
    assert.deepEqual(itemOne(failedAt(result, OPENSPEC_FIX, { base: 'deadbee' }), needed()).details.trainHead, found(name, paths), name);
  }
});

test('train-head-signal-window-and-own-folder-tests AC-3 T4 a failing row whose recorded branch does not resolve is read as written though only openspec/ changed', () => {
  for (const [name, result, paths] of FAILING) {
    assert.deepEqual(itemOne(failedAt(result, OPENSPEC_FIX, { branch: 'deadbee' }), needed()).details.trainHead, found(name, paths), name);
  }
});

const ITEM = (rowName, paths = [], extra = {}) => open({ trainHead: { ...found(rowName, paths), ...extra } });
const NO_PR = open({ pr: null, none: true });
const unproposed = (one) => state({ pr: null, items: { ...(one ? { 1: one } : {}), 5: NO_PR } });
const TRAIN = { suite: SUITE, parts: [SUITE], kind: 'change', records: [], onTrain: null, carried: null, left: null };
const boarding = (one) => state({ train: TRAIN, items: one ? { 1: one } : {} });
const SCRIPT = fileURLToPath(new URL('./train-head.mjs', import.meta.url));
const ASKED = { declared: HEAD, command: ['node', SCRIPT, '--output', 'openspec/changes/feat/proof/train-head.txt'] };

test('train-head-gate T9 nextStep: a red row and a conflict row in current evidence are fix-train-head, each with its detail', () => {
  const red = nextStep(unproposed(ITEM('red')));
  assert.deepEqual(red, { step: 'fix-train-head', reason: `the simulated train head is red on \`${HEAD}\``, why: 'red', command: HEAD, paths: [], base: 'main' });
  const conflict = nextStep(unproposed(ITEM('conflict', ['src/a.mjs', 'b.txt'])));
  assert.deepEqual(conflict, { step: 'fix-train-head', reason: 'the branch conflicts with origin/main on the simulated train head: src/a.mjs, b.txt', why: 'conflict', command: HEAD, paths: ['src/a.mjs', 'b.txt'], base: 'main' });
  const report = (next) => renderHuman({ change: 'feat', schema: 'devkit-lite', ship: 'pr', host: 'cli', head: null, items: [], met: 0, summary: 's', next });
  assert.match(report(red), new RegExp(`^next: fix-train-head ${HEAD}$`, 'm'));
  assert.match(report(conflict), /^next: fix-train-head src\/a\.mjs, b\.txt$/m);
});

test('train-head-gate T9 nextStep: fix-train-head comes after fix-defect and before verify, and only on current evidence', () => {
  const defect = state({ items: { 1: ITEM('red'), 4: open({ defects: ['AC-1'] }) } });
  assert.equal(nextStep(defect).step, 'fix-defect');
  assert.equal(nextStep(unproposed(open({ trainHead: found('red'), missingGates: [OWN] }))).step, 'fix-train-head');
  for (const evidence of ['stale', 'missing']) {
    const next = nextStep(unproposed(open({ trainHead: found('red'), evidence })));
    assert.deepEqual([next.step, next.trainHead], ['verify', ASKED], evidence);
  }
});

test('train-head-gate T9 nextStep: with everything else met a missing or set-aside row is verify carrying the step, never open-pr or boarded', () => {
  // `openItem` is the step of the same state when item 1 is open and names no simulated head: the third condition of the gates does not hold.
  for (const [today, openItem, build] of [['open-pr', 'open-pr', unproposed], ['boarded', 'blocked', boarding]]) {
    for (const one of [ITEM('missing'), ITEM('missing', [], { setAside: 'merged-base' })]) {
      const next = nextStep(build(one));
      assert.deepEqual([next.step, next.trainHead], ['verify', ASKED], today);
    }
    assert.equal(nextStep(build(open())).step, openItem, today);
    assert.equal(nextStep(build()).step, today);
    assert.deepEqual(nextStep(build({ status: 'met', details: { trainHead: found('pass') } })), nextStep(build()), 'a passing row adds nothing');
  }
});

test('train-head-gate T9 nextStep: a verify of a change that needs no simulated head carries none, in a train project too', () => {
  for (const build of [unproposed, boarding]) {
    const next = nextStep(build(open({ evidence: 'stale' })));
    assert.equal(next.step, 'verify');
    assert.equal(Object.hasOwn(next, 'trainHead'), false);
  }
});

// The rows of nextStep the merge of origin/main (train-draft-boarding) joins with the row of this change: a draft and a held departure.
// Invariant: a rule of the draft or of the held change is reached only once the simulated head is proven. Layer: nextStep. Suite: this file.
const draft = (one) => ({ ...boarding(one), pr: { number: 12, url: 'u', isDraft: true } });
const heldOff = (one) => state({ train: { ...TRAIN, left: { n: 4, number: 20, state: 'MERGED', why: 'held', detail: 'red on its own head', failure: null } }, items: one ? { 1: one } : {} });
const PROVEN = { status: 'met', details: { trainHead: found('pass') } };

test('train-head-gate J1 nextStep: a draft pull request of a change that needs the row and has none is verify carrying the step, never draft-pr', () => {
  const next = nextStep(draft(ITEM('missing')));
  assert.deepEqual([next.step, next.trainHead], ['verify', ASKED]);
});

test('train-head-gate J2 nextStep: a draft pull request of a change whose row passed is draft-pr', () => {
  assert.equal(nextStep(draft(PROVEN)).step, 'draft-pr');
});

test('train-head-gate J5 nextStep: a draft pull request of a change whose row is red in current evidence is fix-train-head, never draft-pr', () => {
  assert.equal(nextStep(draft(ITEM('red'))).step, 'fix-train-head');
});

test('train-head-gate J6 nextStep: a change the owner held off a train that needs the row and has none is verify carrying the step, never rejoin-train', () => {
  const next = nextStep(heldOff(ITEM('missing')));
  assert.deepEqual([next.step, next.trainHead], ['verify', ASKED]);
});

test('train-head-gate J7 nextStep: a change the owner held off a train whose row passed is rejoin-train with the owner\'s reason', () => {
  const next = nextStep(heldOff(PROVEN));
  assert.deepEqual([next.step, next.why, next.held], ['rejoin-train', 'held', 'red on its own head']);
});

// A change of a project on `config`, on ship/feat, whose branch commits `files`, with a GitHub that knows no pull request.
function project({ config = configText(), files = { 'docs/adr/x.md': '# x\n' } } = {}) {
  const root = branched({ config, changes: { feat: CHANGE } });
  const sha = adding(root, files);
  const gh = fakeGh();
  gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "ship/feat"\n' });
  gh.set('pr-list', { stdout: [] });
  const env = { ...gh.env, DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' };
  return { root, sha, state: () => collectState(root, 'feat', { env }) };
}

test('train-head-gate T10 collectState asks the row of a change that adds a record in a train project with the key, and of no other', () => {
  const asked = project().state();
  assert.deepEqual(asked.items[0].details.trainHead, found('missing'));
  const others = {
    'no key': { config: configText({ key: null }) },
    'no added record': { files: { 'src/a.txt': 'b\n' } },
    'no train': { config: configText({ train: null }) },
  };
  for (const [label, options] of Object.entries(others)) assert.equal(Object.hasOwn(project(options).state().items[0].details, 'trainHead'), false, label);
});

// A proven and reviewed change whose branch also edits src/a.txt: every item but the pull request's is met.
function proven() {
  const p = project({ files: { 'docs/adr/x.md': '# x\n', 'src/a.txt': 'mine\n' } });
  prove(p.root, p.sha, GATE_ROW, row(`pass: ok ${ran(p.sha, p.sha)}`));
  put(p.root, ownReviews(p.sha));
  commitAll(p.root, 'evidence and reviews');
  const onMain = (files) => {
    git(p.root, 'switch', '-q', 'main');
    adding(p.root, files);
    git(p.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    git(p.root, 'switch', '-q', 'ship/feat');
  };
  const now = () => { const s = p.state(); return { evidence: s.items[0].details.evidence, row: s.items[0].details.trainHead.row, next: nextStep(s) }; };
  return { ...p, onMain, now };
}

test('train-head-gate T11 the passing row stays current while the base moves alone, and goes stale with a product commit', () => {
  const p = proven();
  assert.deepEqual([p.now().evidence, p.now().row, p.now().next.step], ['current', 'pass', 'open-pr']);
  p.onMain({ 'src/other.txt': 'theirs\n' });
  assert.deepEqual([p.now().evidence, p.now().row, p.now().next.step], ['current', 'pass', 'open-pr']);
  adding(p.root, { 'src/a.txt': 'mine again\n' });
  const after = p.now();
  assert.deepEqual([after.evidence, after.next.step, after.next.trainHead], ['stale', 'verify', ASKED]);
});

test('train-head-gate T11 a base merge that changes the own lines of the change stales the passing row', () => {
  const p = proven();
  p.onMain({ 'src/a.txt': 'theirs\n' });
  assert.throws(() => git(p.root, 'merge', '-q', '--no-ff', '-m', 'merge main', 'main'));
  adding(p.root, { 'src/a.txt': 'both\n' });
  const after = p.now();
  assert.deepEqual([after.evidence, after.next.step, after.next.trainHead], ['stale', 'verify', ASKED]);
});

// ---------------------------------------------------------------- deliver-check-train-head-sha: a passing row is judged by the commit it recorded (AC-1, AC-2, AC-4)

// The evidence and the reviews again at the current head, holding the Gates rows `rows`: the row's own recorded branch is then the only thing that may be behind.
function reproved(p, ...rows) {
  const head = git(p.root, 'rev-parse', 'HEAD');
  prove(p.root, head, GATE_ROW, ...rows);
  put(p.root, ownReviews(head));
  return commitAll(p.root, 'evidence and reviews again');
}
const itemOfState = (p) => p.state().items[0];
const NOT_CURRENT = (stale) => `${NO_ROW} (the passing row is stale: ${stale})`;
const staleHead = (stale) => ({ ...found('missing'), setAside: 'stale-head', stale });
const PRODUCT = { 'src/a.txt': 'later\n' };

// Invariant: a passing row whose recorded branch is behind a commit outside `openspec/` never meets item 1, though the evidence is current.
// Layer: deliver-check.mjs#tasksItem, judgedTrainHead and nextStep, through collectState. Suite: train-head-gate.
test('deliver-check-train-head-sha AC-1 a passing row recorded before a later product commit counts as missing, item 1 names why, and next hands verify carrying the step', () => {
  const p = proven();
  const F = p.sha;
  const C = adding(p.root, PRODUCT);
  const stale = `${F.slice(0, 7)} is behind ${C.slice(0, 7)}, which touches src/a.txt`;
  for (const [label, shas] of [['full shas', [F, F]], ['7-character shas', [F.slice(0, 7), F.slice(0, 7)]]]) {
    reproved(p, row(`pass: ok ${ran(...shas)}`));
    const one = itemOfState(p);
    assert.equal(one.status, 'open', label);
    assert.equal(one.details.evidence, 'current', label);
    assert.equal(one.reason, NOT_CURRENT(stale), label);
    assert.deepEqual(one.details.trainHead, staleHead(stale), label);
    const next = nextStep(p.state());
    assert.deepEqual([next.step, next.trainHead], ['verify', ASKED], label);
  }
});

// Invariant: c3 fails for a current recorded branch. Layer: judgedTrainHead. Suite: train-head-gate.
test('deliver-check-train-head-sha AC-2 a passing row recorded on the head that holds the last product commit stays met, and so it stays after commits under openspec/ only', () => {
  const p = proven();
  const C = adding(p.root, PRODUCT);
  reproved(p, row(`pass: ok ${ran(p.sha, C)}`));
  assert.deepEqual([p.now().evidence, p.now().row, p.now().next.step], ['current', 'pass', 'open-pr']);
  adding(p.root, { 'openspec/specs/demo/spec.md': '# demo\n' });
  assert.deepEqual([p.now().evidence, p.now().row, p.now().next.step], ['current', 'pass', 'open-pr']);
});

// Invariant: ADR 0046 decision 5 with ADR 0038; c3 uses the evidence's own-files rule. Layer: judgedTrainHead, staleness. Suite: train-head-gate.
test('deliver-check-train-head-sha AC-2 a merge of the base that leaves the change\'s own lines keeps the passing row', () => {
  const p = proven();
  p.onMain({ 'src/other.txt': 'theirs\n' });
  git(p.root, 'merge', '-q', '--no-ff', '-m', 'merge main', 'main');
  assert.deepEqual([p.now().evidence, p.now().row, p.now().next.step], ['current', 'pass', 'open-pr']);
});

// Invariant: c2 fails, so the row is read as today. Layer: judgedTrainHead. Suite: train-head-gate.
test('deliver-check-train-head-sha AC-2 a passing row with no recorded commits stays met after a product commit', () => {
  const p = proven();
  adding(p.root, PRODUCT);
  reproved(p, row('pass: ok'));
  const one = itemOfState(p);
  assert.equal(one.status, 'met');
  assert.deepEqual(one.details.trainHead, found('pass'));
});

// Invariant: an unusable recorded sha never stands for a run of this branch. Layer: judgedTrainHead. Suite: train-head-gate.
test('deliver-check-train-head-sha AC-2 a passing row whose recorded branch sha does not resolve, or is not an ancestor of the head, counts as missing', () => {
  const lost = proven();
  reproved(lost, row(`pass: ok ${ran(lost.sha, 'deadbee')}`));
  const a = itemOfState(lost);
  assert.deepEqual(a.details.trainHead, staleHead('deadbee does not resolve to a commit'), 'a');
  assert.deepEqual([a.status, a.reason], ['open', NOT_CURRENT('deadbee does not resolve to a commit')], 'a');
  const apart = proven();
  apart.onMain({ 'src/other.txt': 'theirs\n' });
  const M = git(apart.root, 'rev-parse', 'refs/remotes/origin/main');
  reproved(apart, row(`pass: ok ${ran(apart.sha, M)}`));
  const b = itemOfState(apart);
  assert.deepEqual(b.details.trainHead, staleHead(`${M.slice(0, 7)} is not an ancestor of HEAD`), 'b');
  assert.deepEqual([b.status, b.reason], ['open', NOT_CURRENT(`${M.slice(0, 7)} is not an ancestor of HEAD`)], 'b');
});

// Invariant: c3 and c2 range over every passing row, and a passing row still hides the failing ones. Layer: judgedTrainHead. Suite: train-head-gate.
test('deliver-check-train-head-sha AC-1 AC-2 of several passing rows one current or one without commits meets item 1, all stale gives the last reason, and a failing row beside them is not read', () => {
  const behind = (F, C) => `${F.slice(0, 7)} is behind ${C.slice(0, 7)}, which touches src/a.txt`;
  const cases = [
    ['a one current row', (F, C) => [row(`pass: ok ${ran(F, F)}`), row(`pass: ok ${ran(F, C)}`)], () => found('pass')],
    ['b one row without commits', (F) => [row(`pass: ok ${ran(F, F)}`), row('pass: ok')], () => found('pass')],
    ['c the last reason', (F, C) => [row(`pass: ok ${ran(F, F)}`), row(`pass: ok ${ran(F, 'deadbee')}`)], () => staleHead('deadbee does not resolve to a commit')],
    ['d a failing row is not read', (F, C) => [row(`fail: pin.test.mjs ${ran(F, C)}`), row(`pass: ok ${ran(F, F)}`)], (F, C) => staleHead(behind(F, C))],
  ];
  for (const [label, rowsOf, expected] of cases) {
    const p = proven();
    const C = adding(p.root, PRODUCT);
    reproved(p, ...rowsOf(p.sha, C));
    assert.deepEqual(itemOfState(p).details.trainHead, expected(p.sha, C), label);
  }
});

// Invariant: a `stale-head` row reaches the `verify` rule through `row === 'missing'`. Layer: nextStep. Suite: train-head-gate.
test('deliver-check-train-head-sha AC-1 nextStep hands verify carrying the step for a row set aside as stale, in a change, a boarding and a draft state', () => {
  for (const build of [unproposed, boarding, draft]) {
    const next = nextStep(build(ITEM('missing', [], { setAside: 'stale-head', stale: 'x' })));
    assert.deepEqual([next.step, next.trainHead], ['verify', ASKED], build.name);
  }
});

// Invariant: the delivery train section of docs/openspec-flow.md says that a stale passing row is set aside and that a row with no commits is read as before. Layer: text pin of the flow page. Suite: this file.
test('deliver-check-train-head-sha AC-4 the flow page states that a stale passing row is set aside and that a row with no commits is read as before', () => {
  const flow = repoText('docs/openspec-flow.md');
  const section = flow.slice(flow.indexOf('\n### The delivery train\n'), flow.indexOf('\n## CI\n'));
  assert.ok(section.includes('A `pass` row that ends `(base <sha>, branch <sha>)` is set aside as well when its branch sha is stale by the rule that judges the evidence\'s own `Commit:` line'));
  assert.ok(section.includes('A `pass` row that records no commits is read as before.'));
});

// Invariant: docs/openspec-flow.md holds H-10: the train boards an archive from either archive head. Layer: text pin of the flow page. Suite: this file.
test('deliver-check-train-head-sha AC-4 the flow page states that the train boards an archive from either archive head', () => {
  const flow = repoText('docs/openspec-flow.md');
  assert.ok(flow.includes('an archive when its head is `chore/archive-<id>` or `archive-<id>`, unless that head is itself the id of an active change at its head, which keeps that change\'s pull request'));
  assert.match(flow, /^\| P10 \| the folder is archived, but this is neither `chore\/archive-<id>` nor `archive-<id>` \|/m);
});

// ---------------------------------------------------------------- T16: CI keeps the row apart and asks for none (D-14)

const CI_GATE = 'node -e 0';
const ciConfig = ({ train = `"${SUITE}"`, key = `"${CI_GATE}"` } = {}) => configText({ train, key });
const SIMULATED_ONLY = `| train head | \`${CI_GATE}\` | pass: ok |\n`;
const WITH_OWN = `${gateRow(CI_GATE, 'pass: ok')}`;
const NO_OWN_ROW = `no passing row in evidence.md for \`${CI_GATE}\``;
// The words of trainHeadProblemText, copied so a change of them fails here.
const REFUSED_QUOTE = 'devkit.delivery.train_head: "node -e 0" opens a quote it never closes';
const REFUSED_PIPE = 'devkit.delivery.train_head: "node -e 0 | cat" holds a "|", which a cell of the evidence table cannot hold';

// A pull request of `feat` on ship/feat, proven by `rows`: origin/main is the branch point, which holds `config`; the branch commits `files`.
function pullRequest({ config = ciConfig(), files = { 'docs/adr/x.md': '# x\n' }, rows = SIMULATED_ONLY } = {}) {
  const root = ciRepo({ config, prove: false });
  git(root, 'update-ref', 'refs/remotes/origin/main', 'main');
  if (Object.keys(files).length) adding(root, files);
  ciProve(root, 'feat', { rows });
  return root;
}
const ci = (root) => runCi(root, ['--json'], { GITHUB_BASE_REF: 'main' });
const tasksOfCi = (r) => r.json().items.find((i) => i.id === 1);

test('train-head-gate T16 CI: for a change that needs the row, a train head row stands for no gate row', () => {
  const r = ci(pullRequest());
  assert.equal(r.code, 1, r.out + r.err);
  const item = tasksOfCi(r);
  assert.equal(item.reason, NO_OWN_ROW);
  assert.equal(Object.hasOwn(item.details, 'trainHead'), false);
});

test('train-head-gate T16 CI asks for no train head row', () => {
  const r = ci(pullRequest({ rows: WITH_OWN }));
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(Object.hasOwn(tasksOfCi(r).details, 'trainHead'), false);
});

test('train-head-gate T16 CI judges as before with no key, no train or no added record', () => {
  const cases = { 'no key': { config: ciConfig({ key: null }) }, 'no train': { config: ciConfig({ train: null }) }, 'no added record': { files: { 'src/a.ts': 'b\n' } } };
  for (const [label, options] of Object.entries(cases)) {
    const r = ci(pullRequest(options));
    assert.equal(r.code, 0, `${label}: ${r.out}${r.err}`);
  }
});

test('train-head-ci-refused-value AC-1 T1 CI fails on a refused value with the train on, with and without an added record, item 1 naming the setting and the value', () => {
  const keys = [['"node -e 0', REFUSED_QUOTE], ['"node -e 0 | cat"', REFUSED_PIPE]];
  const branches = [{ 'docs/adr/x.md': '# x\n' }, { 'src/a.ts': 'b\n' }];
  for (const [key, words] of keys) {
    for (const files of branches) {
      const r = ci(pullRequest({ config: ciConfig({ key }), files, rows: WITH_OWN }));
      assert.equal(r.code, 1, r.out + r.err);
      const item = tasksOfCi(r);
      assert.equal(item.status, 'open');
      assert.equal(item.reason, words);
    }
  }
  const text = runCi(pullRequest({ config: ciConfig({ key: `"${CI_GATE}` }), rows: WITH_OWN }), [], { GITHUB_BASE_REF: 'main' });
  const lines = text.out.split('\n');
  assert.ok(lines.includes(`  1 open     tasks and gates: ${REFUSED_QUOTE}`), text.out);
  assert.equal(lines.filter(Boolean).at(-1), 'fail: item 1');
});

test('train-head-ci-refused-value AC-1 T2 CI puts the refusal first, joined with item 1\'s other reasons', () => {
  const r = ci(pullRequest({ config: ciConfig({ key: `"${CI_GATE}` }), rows: '' }));
  assert.equal(r.code, 1, r.out + r.err);
  assert.equal(tasksOfCi(r).reason, `${REFUSED_QUOTE}; ${NO_OWN_ROW}`);
});

test('train-head-ci-refused-value AC-2 T3 CI judges a refused value as before with the train off', () => {
  for (const key of [`"${CI_GATE}`, `"${CI_GATE} | cat"`]) {
    const r = ci(pullRequest({ config: ciConfig({ train: null, key }), rows: WITH_OWN }));
    assert.equal(r.code, 0, r.out + r.err);
    assert.doesNotMatch(r.out + r.err, /devkit\.delivery\.train_head/);
  }
});

test('train-head-ci-refused-value AC-1 AC-2 T4 trainHeadRefusal gives the refusal only with the train on, for a devkit script and a refused value', () => {
  const root = branched();
  const refusal = (config, schema = 'devkit-lite') => {
    put(root, { 'openspec/config.yaml': config });
    return trainHeadRefusal(root, schema);
  };
  assert.equal(refusal(ciConfig({ key: `"${CI_GATE}` })), REFUSED_QUOTE);
  assert.equal(refusal(ciConfig({ key: `"${CI_GATE} | cat"` })), REFUSED_PIPE);
  assert.equal(refusal(ciConfig()), null, 'an accepted value');
  assert.equal(refusal(ciConfig({ key: null })), null, 'no key');
  assert.equal(refusal(ciConfig({ train: null, key: `"${CI_GATE}` })), null, 'no train');
  assert.equal(refusal(ciConfig({ key: `"${CI_GATE}` }), 'spec-driven'), null, 'not a devkit script');
});

test('train-head-gate T16 CI reads the settings the branch declares, which the default branch does not hold', () => {
  const r = ci(pullRequest({ config: 'schema: devkit-lite\n', files: { 'openspec/config.yaml': ciConfig(), 'docs/adr/x.md': '# x\n' } }));
  assert.equal(r.code, 1, r.out + r.err);
  assert.equal(tasksOfCi(r).reason, NO_OWN_ROW);
});

test('train-head-gate T16 ciTrainHeadApart is true only with the train on for a devkit script, an accepted key and an added record', () => {
  const root = branched();
  adding(root, { 'docs/adr/x.md': '# x\n' });
  const apart = (config, schema = 'devkit-lite', at = root) => {
    put(at, { 'openspec/config.yaml': config });
    return ciTrainHeadApart(at, factsOf(at), schema);
  };
  assert.equal(apart(ciConfig()), true);
  assert.equal(apart(ciConfig({ key: null })), false, 'no key');
  assert.equal(apart(ciConfig({ train: null })), false, 'no train');
  assert.equal(apart(ciConfig({ key: `"${CI_GATE}` })), false, 'a refused value');
  assert.equal(apart(ciConfig(), 'spec-driven'), false, 'not a devkit script');
  assert.equal(apart(ciConfig(), 'devkit-lite', branched()), false, 'no added record');
});

// ---------------------------------------------------------------- T12: the loop's hand-off (D-7)

const IMPLEMENTER = 'devkit-core:tdd-implementer';
// implementer-hand-off-end D-1 and D-2: the sentence the two train briefs end with (for the base `main`) and the block the two rows end with.
const END_MAIN = 'when you merge origin/main into the branch, commit that merge once its conflicts are resolved, and only it: '
  + 'make no other commit, never push, and leave every other fix uncommitted for the loop\'s `commit` step; '
  + 'a merge you cannot commit (the host refuses the commit, a conflict you cannot resolve) ends in `Outcome: failure — the merge is not committed: <why>`, '
  + 'and a refusal is never routed around; your last line is `Outcome: success` or `Outcome: success — <one sentence>`, or `Outcome: failure — <reason>`';
const ROW_END = 'When you merge the base, commit that merge once its conflicts are resolved, and only it: make no other commit, never push, and leave every other fix uncommitted for the loop\'s `commit` step. '
  + 'A merge you cannot commit (the host refuses the commit, a conflict you cannot resolve) ends in `Outcome: failure — the merge is not committed: <why>`; never route around a refusal. '
  + 'Your last line is `Outcome: success` or `Outcome: success — <one sentence>`, or `Outcome: failure — <reason>`.';
const handed = (why, paths) => decideRow('fix-train-head', { why, command: HEAD, paths, base: 'main' });

test('train-head-gate T12 the loop hands fix-train-head to the implementer with the brief of a red run and of a conflict', () => {
  const record = 'the step\'s summary lines and result fields are in openspec/changes/feat/proof/train-head.txt (its failure detail is the `tail` of the step\'s JSON answer) and its `train head` row in openspec/changes/feat/evidence.md';
  const merge = 'merge origin/main into the branch with `node release-merge.mjs --base main` when only release files conflict, else with `git merge origin/main`';
  const briefs = {
    red: `the declared command \`${HEAD}\` fails on the simulated train head (origin/main with this branch joined as the train joins it; the join numbers the change's ADR and rewrites its citations); `
      + `${record}. The usual cause is a test that reads text the join rewrites: fix it test first so it holds on both heads, within the approved tasks. `
      + `When the output shows the failure comes from what origin/main brought, ${merge} instead, and keep every test green; the evidence is recorded again after you; ${END_MAIN}`,
    conflict: `this branch conflicts with origin/main on the simulated train head in src/a.mjs, b.txt; ${record}: ${merge}, resolve those paths, and keep every test green; the evidence is recorded again after you; ${END_MAIN}`,
  };
  for (const [why, paths] of [['red', []], ['conflict', ['src/a.mjs', 'b.txt']]]) {
    const action = handed(why, paths);
    assert.deepEqual([action.kind, action.agent, action.step], ['agent', IMPLEMENTER, 'fix-train-head'], why);
    assert.equal(action.stage.id ?? action.stage, 'implementation', why);
    assert.ok(action.brief.includes(`${briefs[why]}. Work only in`), `${why}: ${action.brief}`);
    assert.deepEqual([action.detail.why, action.detail.command, action.detail.paths, action.detail.base], [why, HEAD, paths, 'main'], why);
  }
  assert.deepEqual(actorOf('fix-train-head'), { actor: 'subagent', agent: IMPLEMENTER });
});

const SHIP = fileURLToPath(new URL('../skills/ship-change/SKILL.md', import.meta.url));
const shipRow = (step) => readFileSync(SHIP, 'utf8').split('\n').find((l) => l.startsWith(`| \`${step}\` |`)) ?? '';
const FIX_ROW = '| `fix-train-head` | Dispatch `devkit-core:tdd-implementer`: "The simulated train head holds change <id> back (<next.why>); the step\'s summary lines and result fields are in openspec/changes/<id>/proof/train-head.txt (its failure detail is the `tail` of the step\'s JSON answer) and its `train head` row in openspec/changes/<id>/evidence.md. '
  + 'When `red`: <next.command> fails on origin/<next.base> with the branch joined as the train joins it (the join numbers the change\'s ADR and rewrites its citations). The usual cause is a test that reads text the join rewrites: fix it test first so it holds on both heads, within the approved tasks. '
  + 'When the output shows the failure comes from what origin/<next.base> brought, merge origin/<next.base> into the branch instead, with `node <skill-dir>/../../hooks/release-merge.mjs --base <next.base>` when only release files conflict, else with `git merge origin/<next.base>`, and keep every test green. '
  + 'When `conflict`: merge origin/<next.base> into the branch with `node <skill-dir>/../../hooks/release-merge.mjs --base <next.base>` when only release files conflict, else with `git merge origin/<next.base>`, resolve <next.paths> and keep every test green. ' + ROW_END + '" '
  + 'Then continue the loop: it hands `commit` for what the fix left uncommitted, then `verify`. |';

test('train-head-gate T12 the ship-change row of fix-train-head names the saved output and the row, and in its red half the usual cause and the merge of the base', () => {
  assert.equal(shipRow('fix-train-head'), FIX_ROW);
});

// implementer-hand-off-end D-5. Invariant: every form of the rejoin-train brief ends with the merge sentence, then the wrapper's own sentence.
// Layer: the loop's `decide`. Suite: train-head-gate.
test('implementer-hand-off-end AC-1 AC-2 AC-3 T1 the loop\'s rejoin-train brief ends with the merge sentence for a red, a conflict and a held entry', () => {
  const rejoin = (extra) => decideRow('rejoin-train', { number: 40, train: 4, paths: [], failure: null, base: 'main', ...extra }).brief;
  const recordOf = (why, paths, failure) => `the record says ${JSON.stringify({ why, paths, failure })}`;
  const ends = [
    [rejoin({ why: 'red', failure: 'not ok 7 - feat' }), recordOf('red', [], 'not ok 7 - feat')],
    [rejoin({ why: 'conflict', paths: ['src/a.mjs'] }), recordOf('conflict', ['src/a.mjs'], null)],
    [rejoin({ why: 'held', held: 'red on its own head' }), 'so the work ends in a commit (the loop\'s `commit` step makes it)'],
  ];
  for (const [brief, end] of ends) assert.ok(brief.includes(`${end}; ${END_MAIN}. Work only in`), brief);
});

// Invariant: the sentence reaches only the two train steps' briefs. Layer: the loop's `decide`. Suite: train-head-gate.
test('implementer-hand-off-end AC-1 T2 the hand-offs outside the two train steps carry no merge sentence', () => {
  for (const step of ['resolve-release-conflict', 'renumber-adr', 'implement']) {
    const { brief } = decideRow(step, { number: 40, train: 4, why: 'red', paths: [], failure: null, base: 'main' });
    assert.ok(typeof brief === 'string' && brief.length > 0, step);
    assert.ok(!brief.includes('the merge is not committed'), `${step}: ${brief}`);
  }
});

// Invariant: the rejoin-train row, byte for byte. Layer: the ship-change skill. Suite: train-head-gate.
const REJOIN_ROW = '| `rejoin-train` | Dispatch `devkit-core:tdd-implementer`: "Train <next.train> took change <id> off (<next.why>): merge the base branch into the branch with `node <skill-dir>/../../hooks/release-merge.mjs --base <base>` when only release files conflict, else with `git merge origin/<base>`, '
  + 'and resolve <next.paths> or fix <next.failure>, or address <next.held>, test first. ' + ROW_END + '" |';
test('implementer-hand-off-end AC-1 AC-2 AC-3 T3 the ship-change row of rejoin-train ends with the merge commit, the last line and the refusal', () => {
  assert.equal(shipRow('rejoin-train'), REJOIN_ROW);
});

// ---------------------------------------------------------------- T13: this repository's own setting and records (D-12)

const REPO = fileURLToPath(new URL('../../../', import.meta.url));

test('train-head-gate T13a this repository declares its own files\' tests as the run on the simulated train head', () => {
  assert.deepEqual(guard.readTrainHeadSetting(REPO), { command: 'node scripts/test-suite.mjs --own-files', problem: null });
});

// The record carries its slug on the branch and a number after the train joins it.
const RECORD = String.raw`ADR (\[train-head-gate\]|\d{4})`;

test('train-head-gate T13b the ADRs line names the record, amending 0022, and ADR 0022 says it is amended', () => {
  const line = repoText('openspec/config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.match(line, new RegExp(`; ${RECORD} a change that adds an ADR runs [^;]*simulated train head[^;]*, amends 0022[;)]`), line.slice(-500));
  const adr = repoText('docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md');
  const header = adr.slice(0, adr.indexOf('\n## Context\n'));
  assert.match(header, new RegExp(String.raw`^- Amended by ${RECORD} \((\d{4}-)?train-head-gate\.md\)$`, 'm'));
  assert.match(adr, new RegExp(String.raw`^Note \(train-head-gate, 2026-12-04\): ${RECORD} amends decision 2 `, 'm'));
});

// ---------------------------------------------------------------- T14: the verifier and the flow page say the rule (D-11, D-12)

const repoText = (path) => readFileSync(join(REPO, path), 'utf8');
const VERIFIERS = ['plugins/core/agents/pr-verifier.md', 'plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md', '.compozy/agents/pr-verifier/AGENT.md'];
const ROW_OF = (last) => `\`\` | train head | \`<trainHead.declared>\` | ${last} (base <baseSha>, branch <branchHead>) | \`\``;

test('train-head-gate T14 pr-verifier and its copies run the step the hand-off names and record its row by the answer', () => {
  for (const path of VERIFIERS) {
    const text = repoText(path);
    for (const [what, part] of [
      ['the field of the hand-off', 'the `verify` hand-off\'s detail names `trainHead`'],
      ['one whole command in the background', 'run `trainHead.command` whole, as one command'],
      ['no shell ampersand', 'never a shell `&`'],
      ['the passing row', ROW_OF('pass: <summary>')],
      ['the red row', ROW_OF('fail: <failing tests from the output>')],
      ['the conflict row', ROW_OF('conflict: <each path of `conflicts` in backticks>')],
      ['the answers of the three rows', 'exit 0, `passed`'],
      ['a red run', 'exit 1, `failed`'],
      ['a conflict', 'exit 2, `conflict`'],
      ['what the pass names', 'names `proof/train-head.txt`, the `head`, `numbered`'],
      ['the tail of every row', '`(base <sha>, branch <sha>)` tail'],
      ['every other answer', 'any other answer (exit 0 `not-needed`, exit 3 `error`, exit 128 + n `interrupted`, or no JSON): no row; `defect-found`'],
      ['no row of any wording for it', 'the `### Gates` table holds no row whose first cell starts `train head`, not even one saying that the step errored or that there is no row'],
      ['where its answer is named', 'name the `result` and the JSON\'s `error` or `why` (or the exit when there is no JSON) only in the defect text outside the table'],
      ['a not-needed answer', 'never a pass'],
      ['the criterion rows', 'the step\'s answer changes none of them'],
    ]) assert.ok(text.includes(part), `${path} names ${what}: ${part}`);
  }
});

test('train-head-gate T14 the rows pr-verifier writes are the rows the delivery checker reads', () => {
  const sha = 'a'.repeat(40);
  const rows = [...repoText(VERIFIERS[0]).matchAll(/`` (\| train head \|.*?\|) ``/g)].map((m) => m[1]
    .replace('<trainHead.declared>', HEAD).replace('<each path of `conflicts` in backticks>', '`src/a.mjs`').replaceAll(/<(baseSha|branchHead)>/g, sha));
  assert.deepEqual(rows.map((row) => trainHeadRow(`### Gates\n${row}\n`, HEAD)), [
    { row: 'pass' },
    { row: 'red', paths: [], ranOn: { baseSha: sha, branchHead: sha } },
    { row: 'conflict', paths: ['src/a.mjs'], ranOn: { baseSha: sha, branchHead: sha } },
  ]);
});

test('train-head-gate T14 the flow page\'s delivery train section states the simulated train head', () => {
  const flow = repoText('docs/openspec-flow.md');
  const section = flow.slice(flow.indexOf('\n### The delivery train\n'), flow.indexOf('\n## CI\n'));
  for (const [what, re] of [
    ['the paragraph', /^\*\*The simulated train head\.\*\*/m],
    ['the key', /`devkit\.delivery\.train_head`/],
    ['the key in the sample', /^ {4}train_head: "[^"\n]+"/m],
    ['the step', /`train-head\.mjs`/],
    ['the step of a failing row', /`fix-train-head`/],
    ['the setting aside', /a `fail` or `conflict` row is set aside once the branch has merged the base commit the run was joined onto/],
    ['the tail of the row', /`\(base <sha>, branch <sha>\)`/],
    ['what CI does with the row', /`devkit-reviews` asks for no `train head` row; for a change that needs one, such a row stands for no gate row there either\./],
    ['what CI does with a refused value', /is then refused with exit 3, and `devkit-reviews` fails on it, its item 1 naming the setting and the value\./],
  ]) assert.match(section, re, `the delivery train section names ${what}`);
  const rows = flow.slice(flow.indexOf('\n**In a project with a delivery train.**'), flow.indexOf('\n### After the merge: the archive steps\n'));
  assert.match(rows, /^\| TH1 \|.*`verify`.*\|$/m);
  assert.match(rows, /^\| TH2 \|.*`fix-train-head`.*\|$/m);
});

test('train-head-gate T14 pr-verifier and its copies put each train head row in the Gates table', () => {
  for (const path of VERIFIERS) assert.ok(repoText(path).includes('Each row below goes in the `### Gates` table: the delivery checker reads no `train head` row outside a Gates section or inside a fence.'), path);
});

test('train-head-gate T14 the flow page says that a row outside a Gates section or inside a fence is not read', () => {
  assert.ok(repoText('docs/openspec-flow.md').includes('The row is one of the `### Gates` table of `evidence.md` (a row outside a Gates section, or inside a fence, is not read)'));
});

test('train-head-gate T14 the ship-change verify row hands next.trainHead in the words that trigger the verifier\'s bullet', () => {
  const trigger = '`verify` hand-off\'s detail names `trainHead`';
  const verify = shipRow('verify');
  for (const part of ['`next.trainHead`', 'does not already hold it', `"The ${trigger}: <next.trainHead as JSON>"`]) assert.ok(verify.includes(part), `${part}: ${verify}`);
  for (const path of VERIFIERS) assert.ok(repoText(path).includes(trigger), path);
});

// ---------------------------------------------------------------- T15: what an exit 2 of the join means to the step (D-8)

test('train-head-gate T15 classifyJoin: a join that names an error is an error, with its text and every path it names', () => {
  const error = 'a manifest was edited beyond its version: a.json (description)';
  assert.deepEqual(classifyJoin({ error, conflicts: ['a.json', 'src/x.mjs'] }, ''), { kind: 'error', error, conflicts: ['a.json', 'src/x.mjs'] });
  assert.deepEqual(classifyJoin({ error: 'release.md: packs: missing', conflicts: [] }, 'ignored\n'), { kind: 'error', error: 'release.md: packs: missing', conflicts: [] });
  assert.deepEqual(classifyJoin({ error: 'git commit failed: x' }, ''), { kind: 'error', error: 'git commit failed: x', conflicts: [] });
});

test('train-head-gate T15 classifyJoin: a join that names paths and no error is a conflict, of the product paths, or of every path when all are release files', () => {
  assert.deepEqual(classifyJoin({ conflicts: ['CHANGELOG.md', 'src/x.mjs', 'docs/catalog.md', 'shared.txt'] }, ''), { kind: 'conflict', conflicts: ['src/x.mjs', 'shared.txt'] });
  assert.deepEqual(classifyJoin({ conflicts: ['CHANGELOG.md', 'docs/catalog.md'] }, ''), { kind: 'conflict', conflicts: ['CHANGELOG.md', 'docs/catalog.md'] });
});

test('train-head-gate T15 classifyJoin: with no JSON the first stderr line is the error, and an answer that names nothing has a text of its own', () => {
  assert.deepEqual(classifyJoin(null, '\nrelease-merge: boom\nsecond\n'), { kind: 'error', error: 'release-merge: boom', conflicts: [] });
  const nothing = { kind: 'error', error: 'the join failed with exit 2 and named nothing', conflicts: [] };
  assert.deepEqual(classifyJoin({ resolved: false, conflicts: [] }, ''), nothing);
  assert.deepEqual(classifyJoin({ resolved: false }, '  \n'), nothing);
  assert.deepEqual(classifyJoin(null, undefined), nothing);
});

// ---------------------------------------------------------------- T14 and J8: train-head-doc-nits (AC-1, AC-3)

// Invariant: the verifier's trainHead bullet, in all three copies, sends a conducted run through the test slot. Layer: text pin of the agent files. Suite: this file.
test('train-head-gate T14 pr-verifier and its copies run the step through the test slot in a conducted run', () => {
  const from = '- When the `verify` hand-off\'s detail names `trainHead`';
  const to = '  - exit 0, `passed`';
  for (const path of VERIFIERS) {
    const text = repoText(path);
    const start = text.indexOf(from);
    assert.notEqual(start, -1, `${path}: no trainHead bullet`);
    const end = text.indexOf(to, start);
    assert.notEqual(end, -1, `${path}: no exit 0 line after the trainHead bullet`);
    const bullet = text.slice(start, end);
    for (const part of [
      'In a conducted run (a roadmap item\'s session',
      'node <pack>/hooks/roadmap-loop.mjs test-run --change <id> --kind gate -- <trainHead.command>',
      'the test slot of ADR 0044 decision 13',
    ]) assert.ok(bullet.includes(part), `${path}: the trainHead bullet lacks ${part}`);
  }
});

// Invariant: the delivery-train spec says a held change that lacks its simulated-head row is handed verify first. Layer: text pin of the spec (the change's delta, else the canonical spec after the archive). Suite: this file.
test('train-head-gate T14 the delivery-train spec says a held change without its simulated-head row is handed verify first', () => {
  const delta = 'openspec/changes/train-head-doc-nits/specs/delivery-train/spec.md';
  let spec;
  try { spec = repoText(delta); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    spec = repoText('openspec/specs/delivery-train/spec.md');
  }
  const head = '### Requirement: A change taken off returns to its own cycle';
  const start = spec.indexOf(head);
  assert.notEqual(start, -1, 'the requirement is missing');
  const next = spec.indexOf('\n### Requirement:', start + head.length);
  const block = spec.slice(start, next === -1 ? undefined : next).replace(/\s+/g, ' ');
  for (const part of [
    'A held change that lacks the simulated-head row it needs SHALL first be handed `verify`, whether or not that train is open.',
    '#### Scenario: Held by the owner without its simulated-head row',
    'its evidence holds no `train head` row',
    '`beta`\'s next action is `verify`, carrying the simulated-head step',
    'never `wait-train` or `rejoin-train`',
    'the held entry no longer applies',
  ]) assert.ok(block.includes(part), `the requirement lacks ${part}`);
});

// Invariant: a held change that needs the row and has none is handed verify whatever the state of the train's pull request. Layer: nextStep. Suite: this file (J6 holds MERGED).
test('train-head-gate J8 nextStep: a change the owner held off a train whose pull request is open or closed, that needs the row and has none, is verify carrying the step', () => {
  for (const prState of ['OPEN', 'CLOSED']) {
    const held = state({ train: { ...TRAIN, left: { n: 4, number: 20, state: prState, why: 'held', detail: 'red on its own head', failure: null } }, items: { 1: ITEM('missing') } });
    const next = nextStep(held);
    assert.deepEqual([next.step, next.trainHead], ['verify', ASKED], prState);
  }
});

// Invariant: the accepted record names the two rules the delivery checker applies to a failing row (set aside after a base merge; a base merge for a red run the base caused). Layer: the ADR text. Suite: this file.
test('train-head-gate T14 ADR 0046 names the set-aside rule and the base merge of a red run the base caused', () => {
  const adr = repoText('docs/adr/0046-train-head-gate.md').replace(/\s+/g, ' ');
  const between = (from, to) => {
    const start = adr.indexOf(from);
    assert.notEqual(start, -1, `the record lacks ${from}`);
    return adr.slice(start, adr.indexOf(to, start));
  };
  const five = between('5. **Staleness follows the evidence.**', ' 6. **');
  const six = between('6. **Failure holds the delivery.**', ' 7. **');
  for (const part of ['A failing row is the one exception', 'set aside', 'A failing row is set aside once the branch merged its base']) assert.ok(five.includes(part), `decision 5 lacks ${part}`);
  assert.ok(six.includes('when the output shows the failure comes from what the base brought'), 'decision 6 lacks the base merge of a red run the base caused');
});
