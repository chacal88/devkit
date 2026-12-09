// node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs
// train-head-gate (ADR [train-head-gate]): the join the train and the simulated head share, and the step that runs the declared command on that head.
// Invariants: one join builds both heads; the step leaves no worktree behind however it ends. Layer: hooks/train-head.mjs against real
// repositories on real git (ADR 0041 decision 5). Suite: this file. Every test name starts `train-head-gate `.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { put } from './test-fixtures.mjs';
import { git, project, addChange, headOf, depEnv, departIn, noScratch, train, CL, entry } from './delivery-train-fixtures.mjs';
import { joinHead, joinPaths, dropHead, JoinError, runTrainHead, summaryLines, sweepHeads } from './train-head.mjs';
import { approvalState } from './deliver-check.mjs';
import { addOwnedPinChange } from './train-head-scratch-fixtures.mjs';
import { fakeGitFile, realGit, spawnNode, spawnNodeSync } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const registered = (p) => git(p.t.main, 'worktree', 'list', '--porcelain').split('\n').filter((l) => l.startsWith('worktree ')).map((l) => l.slice('worktree '.length));
const scratchHead = () => join(tmpFolder('devkit-train-join-test-'), 'head');
const joinOne = (p, wt, entry) => joinHead({ root: p.t.main, env: depEnv(p), base: 'main', wt, list: [entry] });
const entryOf = (p, id, extra = {}) => ({ kind: 'change', id, number: 7, head: headOf(p, id), ...extra });

// ---------------------------------------------------------------- H1 to H3: the shared join (D-8)

test('train-head-gate H1 joinHead joins a head into a detached worktree at origin/main, and dropHead leaves no registered worktree and no folder', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha', { pr: false });
  p.t.commitOrigin({ 'src/theirs.txt': 'theirs\n' });
  const wt = scratchHead();
  const before = registered(p);
  const entry = entryOf(p, 'alpha');

  const r = joinOne(p, wt, entry);
  assert.deepEqual([r.wt, r.joined, r.conflicted], [wt, [entry], []]);
  assert.equal(git(wt, 'rev-parse', '--abbrev-ref', 'HEAD'), 'HEAD', 'detached');
  assert.deepEqual(git(wt, 'log', '-1', '--format=%P').split(' '), [p.t.originSha(), entry.head]);
  assert.equal(readFileSync(join(wt, 'src', 'alpha.txt'), 'utf8'), 'alpha\n');
  assert.equal(registered(p).length, before.length + 1);

  dropHead(p.t.main, depEnv(p), wt);
  assert.deepEqual(registered(p), before);
  assert.equal(existsSync(wt), false);
});

test('train-head-gate H2 joinHead keeps a head that conflicts in conflicted with its paths', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha', { pr: false });
  p.t.commitOrigin({ 'src/alpha.txt': 'theirs\n' });
  const entry = entryOf(p, 'alpha');

  const r = joinOne(p, scratchHead(), entry);
  assert.deepEqual(r.joined, []);
  assert.equal(r.conflicted.length, 1);
  assert.equal(r.conflicted[0].entry, entry);
  assert.deepEqual(r.conflicted[0].out.conflicts, ['src/alpha.txt']);
  assert.equal(typeof r.conflicted[0].stderr, 'string');
});

test('train-head-gate H2 joinHead keeps a head the join refuses with only an error in conflicted too, as the train takes it', (t) => {
  realGit(t);
  const p = project({ config: 'schema: devkit-lite\ndevkit:\n  release_tag: package.json\n  delivery:\n    model: trunk\n    train: "true"\n', files: { 'package.json': '{"name":"scratch","version":"0.1.0"}\n' } });
  addChange(p, 'alpha', { pr: false, files: { 'openspec/changes/alpha/release.md': '# Release note\n\nrelease: patch\n' } });
  const entry = entryOf(p, 'alpha');

  const r = joinOne(p, scratchHead(), entry);
  assert.deepEqual(r.joined, []);
  assert.equal(r.conflicted.length, 1);
  assert.match(r.conflicted[0].out.error, /^release\.md: .*packs:/);
  assert.deepEqual(r.conflicted[0].out.conflicts, []);
});

test('train-head-gate H2 joinHead throws a JoinError with the train\'s text for any other exit of the join, naming a label when the entry holds one', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  const head = '0'.repeat(40);
  const thrown = (entry, who) => assert.throws(() => joinOne(p, scratchHead(), entry), (e) => {
    assert.ok(e instanceof JoinError, e.stack);
    assert.equal(e.message, `joining ${who} failed with exit 3: release-merge: ${head} is not a commit of this repository`);
    return true;
  });
  thrown({ kind: 'change', id: 'alpha', number: 7, head }, '#7 (alpha)');
  thrown({ kind: 'change', id: 'alpha', head, label: 'the branch head 0000000' }, 'the branch head 0000000');
});

test('train-head-gate H2 joinHead throws a JoinError when the worktree cannot be added, and registers none', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha', { pr: false });
  const wt = scratchHead();
  put(wt, { 'in-the-way.txt': 'x\n' });
  const before = registered(p);
  assert.throws(() => joinOne(p, wt, entryOf(p, 'alpha')), (e) => {
    assert.ok(e instanceof JoinError, e.stack);
    assert.ok(e.message.startsWith(`git worktree add -q --detach ${wt} origin/main failed: `), e.message);
    assert.match(e.message, /already exists/);
    return true;
  });
  assert.deepEqual(registered(p), before);
});

// Invariant: the train builds its head with the shared join and drops its scratch worktrees with the shared drop, and joins nowhere else.
// Layer: the departure of train-loop.mjs over train-head.mjs on real git. Suite: test-suite (train-head-selection-nits T-3).
test('train-head-gate H3 the train\'s build joins as the shared joinHead does and its drops leave no scratch worktree', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha', { files: { 'src/alpha.txt': 'alpha\n' } });
  addChange(p, 'beta', { files: { 'src/beta.txt': 'beta\n' } });
  const before = registered(p);

  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.boarded.map((b) => b.id), ['alpha', 'beta']);
  // The commit before the record is the train's build: the same tree as joinHead makes of the same list on the same base.
  const wt = scratchHead();
  const built = joinHead({ root: p.t.main, env: depEnv(p), base: 'main', wt, list: r.out.boarded });
  assert.deepEqual(built.conflicted, []);
  assert.equal(git(p.t.main, 'rev-parse', `${r.out.branch}~1^{tree}`), git(wt, 'rev-parse', 'HEAD^{tree}'));
  // The same merges too: one per boarded head, each with the message and the second parent the shared join gives it, so a build
  // that merged inline, or a second join of the same head, would show here. The tree alone is the weaker pin of "nowhere else".
  const heads = (cwd, range) => git(cwd, 'log', '--first-parent', '--reverse', '--merges', '--format=%s%x09%P', range).split('\n').map((l) => { const [subject, parents] = l.split('\t'); return [subject, parents.split(' ')[1]]; });
  assert.deepEqual(heads(p.t.main, `origin/main..${r.out.branch}~1`), heads(wt, 'origin/main..HEAD'));
  assert.deepEqual(heads(wt, 'origin/main..HEAD').map(([, second]) => second), r.out.boarded.map((b) => b.head));
  dropHead(p.t.main, depEnv(p), wt);
  // The train's own worktree stays for the pull request; every other scratch one is gone.
  assert.deepEqual(registered(p).filter((w) => w !== r.out.worktree), before);
  noScratch(p);
});

test('train-head-selection-nits T-4 joinPaths keeps the product paths, every path when all are release files, and none for none', () => {
  assert.deepEqual(joinPaths(['src/a.txt', 'CHANGELOG.md']), ['src/a.txt']);
  assert.deepEqual(joinPaths(['CHANGELOG.md']), ['CHANGELOG.md']);
  assert.deepEqual(joinPaths([]), []);
});

test('train-head-gate H14 a join that cannot run ends the departure with a TrainError holding the join\'s text, and no scratch stays', (t) => {
  realGit(t);
  const p = project({ train: 'true', files: { 'shared.txt': 'one\n' } });
  const { number } = addChange(p, 'alpha');
  // Only the build's worktree, `train-<n>-run-<k>`, is dirtied as it is added: the boarding's `board-<n>` is left as it is.
  put(p.t.main, { '.git/hooks/post-checkout': '#!/bin/sh\ncase "$(basename "$PWD")" in train-*-run-*) echo x >> shared.txt ;; esac\n' });
  chmodSync(join(p.t.main, '.git', 'hooks', 'post-checkout'), 0o755);

  assert.throws(() => departIn(p), (e) => {
    assert.ok(e instanceof train.TrainError, e.stack);
    assert.equal(e.message, `joining #${number} (alpha) failed with exit 3: release-merge: uncommitted changes outside openspec/: shared.txt; commit them first`);
    return true;
  });
  noScratch(p);
});

// ---------------------------------------------------------------- H4 to H13: the step (D-9, D-10)

const STEP = fileURLToPath(new URL('./train-head.mjs', import.meta.url));
const PIN = "import { existsSync } from 'node:fs';\nprocess.exit(existsSync('docs/adr/foo.md') ? 0 : 1);\n";
// Writes its pid where PIDFILE says, then stays; it ends by itself after two minutes should a test leave it behind.
const WAIT = "import { renameSync, writeFileSync } from 'node:fs';\nwriteFileSync(`${process.env.PIDFILE}.new`, String(process.pid));\nrenameSync(`${process.env.PIDFILE}.new`, process.env.PIDFILE);\nsetTimeout(() => {}, 120_000);\n";
const NOTE = '# Release note\n\npacks: []\nrelease: patch\n\n## alpha\n\n- alpha\n';
const ADR_FILES = { 'openspec/changes/alpha/decisions.md': '- ADR: `docs/adr/foo.md` — foo\n', 'docs/adr/foo.md': '# foo\n' };
const configOf = ({ train = '    train: "true"\n', key }) => `schema: devkit-lite\ndevkit:\n  release_tag: package.json\n  delivery:\n    model: trunk\n${train}${key}`;
const keyOf = (command) => `    train_head: "${command}"\n`;

// A train project declaring `command` as its simulated-head run, with the change `alpha`: a release note, and unless `adr` is false a new decision record.
function noted({ command = 'true', config = configOf({ key: keyOf(command) }), adr = true, files = {} } = {}) {
  const p = project({
    config,
    files: { 'package.json': '{"name":"scratch","version":"0.1.0"}\n', 'CHANGELOG.md': CL(entry('0.1.0', 'first')), 'shared.txt': 'one\n', 'pin.test.mjs': PIN, 'wait.mjs': WAIT },
  });
  addChange(p, 'alpha', { pr: false, files: { 'openspec/changes/alpha/release.md': NOTE, ...(adr ? ADR_FILES : {}), ...files } });
  return p;
}

const wtOf = (p) => p.changes.alpha.wt;
const stepEnv = (p, extra = {}) => ({ ...depEnv(p), ...extra });
function step(p, { args = [], env = {}, cwd = wtOf(p) } = {}) {
  const r = spawnNodeSync(process.execPath, [STEP, ...args], { cwd, env: stepEnv(p, env), encoding: 'utf8' });
  assert.ok(r.stdout.startsWith('{'), `no JSON on stdout: ${r.stdout}${r.stderr}`);
  return { code: r.status, out: JSON.parse(r.stdout), err: r.stderr };
}
const headWorktrees = (p) => registered(p).filter((path) => path.includes('devkit-train-head-'));
const nothingLeft = (p) => {
  assert.deepEqual(readdirSync(p.scratch), [], 'no scratch folder stays');
  assert.deepEqual(headWorktrees(p), [], 'no scratch worktree stays registered');
};
const NUMBERED = [{ from: 'docs/adr/foo.md', to: 'docs/adr/0001-foo.md' }];

test('train-head-gate H4 the step passes on origin/<base> as fetched with the branch head joined: exit 0, the record numbered, nothing left', (t) => {
  realGit(t);
  const command = 'test -f docs/adr/0001-foo.md && test -z $DEVKIT_BYPASS && git rev-parse HEAD';
  const p = noted({ command });
  const before = p.t.originSha();
  const baseSha = p.t.commitOrigin({ 'src/theirs.txt': 'theirs\n' });
  git(p.t.main, 'update-ref', 'refs/remotes/origin/main', before);

  const { code, out, err } = step(p, { env: { DEVKIT_BYPASS: '1' } });
  assert.equal(code, 0, JSON.stringify(out) + err);
  const { head, worktree, tail, ...rest } = out;
  assert.deepEqual(rest, {
    version: 1, result: 'passed', why: null, command, base: 'main', baseSha, branchHead: headOf(p, 'alpha'), adrs: ['docs/adr/foo.md'], numbered: NUMBERED,
    conflicts: [], exit: 0, output: null, removed: true, swept: [], error: null,
  });
  assert.deepEqual(git(p.t.main, 'log', '-1', '--format=%P', head).split(' '), [baseSha, headOf(p, 'alpha')]);
  assert.equal(tail, head, 'the command ran in the joined worktree, without the variables of a delivery checker');
  assert.ok(err.includes(`train-head: running ${command} in ${worktree}\n`), err);
  assert.match(basename(dirname(worktree)), /^devkit-train-head-/);
  assert.equal(existsSync(worktree), false);
  nothingLeft(p);
});

test('train-head-gate H4 numbered names only an unnumbered record whose folder holds exactly one numbered file of its name', (t) => {
  realGit(t);
  const p = noted({ files: { 'docs/adr/0007-bar.md': '# bar\n', 'docs/decisions/baz.md': '# baz\n', 'docs/decisions/0002-baz.md': '# two\n', 'docs/decisions/0003-baz.md': '# three\n' } });
  const { code, out } = step(p);
  assert.equal(code, 0, JSON.stringify(out));
  assert.deepEqual(out.adrs, ['docs/adr/0007-bar.md', 'docs/adr/foo.md', 'docs/decisions/0002-baz.md', 'docs/decisions/0003-baz.md', 'docs/decisions/baz.md']);
  assert.deepEqual(out.numbered.map((n) => n.from), ['docs/adr/foo.md']);
  assert.match(out.numbered[0].to, /^docs\/adr\/\d{4}-foo\.md$/);
  nothingLeft(p);
});

test('train-head-gate H5 a test that pins the record\'s unnumbered name is green at the branch head and fails the step', (t) => {
  realGit(t);
  const p = noted({ command: 'node pin.test.mjs' });
  assert.equal(spawnNodeSync(process.execPath, ['pin.test.mjs'], { cwd: wtOf(p) }).status, 0, 'green at the branch head');
  const { code, out } = step(p);
  assert.deepEqual([code, out.result, out.exit, out.numbered], [1, 'failed', 1, NUMBERED], JSON.stringify(out));
  nothingLeft(p);
});

test('train-head-gate H6 a head that conflicts with the base is a conflict naming the path, with no run', (t) => {
  realGit(t);
  const marker = join(tmpFolder('devkit-train-head-marker-test-'), 'ran');
  const p = noted({ command: 'touch $MARKER', files: { 'shared.txt': 'mine\n' } });
  p.t.commitOrigin({ 'shared.txt': 'theirs\n' });
  const { code, out } = step(p, { env: { MARKER: marker } });
  assert.deepEqual([code, out.result, out.conflicts, out.head, out.exit, out.numbered, out.error], [2, 'conflict', ['shared.txt'], null, null, [], null], JSON.stringify(out));
  assert.equal(existsSync(marker), false);
  nothingLeft(p);
});

test('train-head-gate H7 a checkout the step does not apply to is not needed, with why, and nothing is created', (t) => {
  realGit(t);
  const cases = [
    ['no-train', noted({ config: configOf({ train: '', key: keyOf('true') }) })],
    ['no-setting', noted({ config: configOf({ key: '' }) })],
    ['no-train', noted({ files: { 'openspec/changes/alpha/.openspec.yaml': 'schema: spec-driven\n' } })],
    ['no-adr', noted({ adr: false })],
  ];
  for (const [why, p] of cases) {
    const { code, out } = step(p);
    assert.deepEqual([code, out], [0, { version: 1, result: 'not-needed', why }]);
    nothingLeft(p);
  }
});

test('train-head-gate H7 a checkout whose change cannot be told is an error naming the case, and nothing is created', (t) => {
  realGit(t);
  const p = noted();
  mkdirSync(join(p.t.main, 'openspec', 'changes'), { recursive: true });
  const asked = () => step(p, { cwd: p.t.main });
  const none = asked();
  assert.deepEqual([none.code, none.out], [3, { version: 1, result: 'error', error: 'cannot tell the change of this checkout' }]);
  put(p.t.main, { 'openspec/changes/one/proposal.md': '# one\n', 'openspec/changes/two/proposal.md': '# two\n' });
  const two = asked();
  assert.deepEqual([two.code, two.out], [3, { version: 1, result: 'error', error: 'cannot tell the change of this checkout : one of one, two' }]);
  nothingLeft(p);
});

test('train-head-gate H7 a refused train_head with the train on is an error with the setting\'s text, and nothing is created', (t) => {
  realGit(t);
  const p = noted({ config: configOf({ key: '    train_head: "npm test\n' }) });
  const { code, out } = step(p);
  assert.deepEqual([code, out], [3, { version: 1, result: 'error', error: 'openspec/config.yaml: devkit.delivery.train_head: "npm test" opens a quote it never closes' }]);
  nothingLeft(p);
});

test('train-head-gate H7 a command line the step does not take, and a folder outside every project, are errors with exit 3', (t) => {
  realGit(t);
  const p = noted();
  const usage = { version: 1, result: 'error', error: 'usage: train-head.mjs [--output <file>]' };
  for (const args of [['--what'], ['--output'], ['--output', 'a.txt', 'more']]) {
    const r = step(p, { args });
    assert.deepEqual([r.code, r.out], [3, usage], args.join(' '));
  }
  const outside = tmpFolder('devkit-train-outside-test-');
  const r = step(p, { cwd: outside });
  assert.deepEqual([r.code, r.out], [3, { version: 1, result: 'error', error: `no openspec/changes in ${realpathSync(outside)} or above it` }]);
  nothingLeft(p);
});

test('train-head-gate H8 uncommitted product files are an error naming them, and nothing is created', (t) => {
  realGit(t);
  const p = noted();
  put(wtOf(p), { 'src/alpha.txt': 'edited\n', 'src/new.txt': 'new\n' });
  const { code, out } = step(p);
  assert.deepEqual([code, out], [3, { version: 1, result: 'error', error: 'uncommitted changes outside openspec/: src/alpha.txt, src/new.txt', swept: [] }]);
  nothingLeft(p);
});

test('train-head-gate H8 a base that cannot be fetched is an error naming git fetch, and nothing is created', (t) => {
  realGit(t);
  const p = noted();
  git(p.t.main, 'remote', 'set-url', 'origin', join(p.scratch, '..', 'missing.git'));
  const { code, out } = step(p);
  assert.deepEqual([code, out.result], [3, 'error']);
  assert.match(out.error, /^git fetch origin main failed: \S/);
  nothingLeft(p);
});

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch (e) { if (e.code === 'ESRCH') return false; throw e; }
};
async function until(holds, what, ms = 60_000) {
  const end = Date.now() + ms;
  while (!holds()) {
    assert.ok(Date.now() < end, `waited too long for ${what}`);
    await new Promise((resolve) => { setTimeout(resolve, 50); });
  }
}

test('train-head-gate H9 a signal while the command runs stops its process group: exit 128 plus the signal, interrupted, nothing left', async (t) => {
  realGit(t);
  for (const [signal, expected] of [['SIGTERM', 143], ['SIGINT', 130], ['SIGHUP', 129]]) {
    // `; true` keeps the shell as the parent, so the waiting process is a grandchild of the step: only the group's kill reaches it.
    const p = noted({ command: 'node wait.mjs; true' });
    const pidFile = join(tmpFolder('devkit-train-pid-test-'), 'pid');
    const child = spawnNode(process.execPath, [STEP], { cwd: wtOf(p), env: stepEnv(p, { PIDFILE: pidFile }), stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let code;
    let pid = null;
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('close', (c) => { code = c; });
    t.after(() => {
      child.kill('SIGKILL');
      if (pid !== null && alive(pid)) process.kill(pid, 'SIGKILL');
    });
    await until(() => existsSync(pidFile) || code !== undefined, 'the command to start');
    assert.ok(existsSync(pidFile), stdout + stderr);
    pid = Number(readFileSync(pidFile, 'utf8'));
    child.kill(signal);
    await until(() => code !== undefined, `the step to end on ${signal}`, 30_000);
    const out = JSON.parse(stdout);
    assert.deepEqual([code, out.result, out.signal, out.removed], [expected, 'interrupted', signal, true], stdout + stderr);
    await until(() => !alive(pid), 'the command to be gone', 10_000);
    nothingLeft(p);
  }
});

test('train-head-gate H10 sweepHeads removes the worktree a dead run left, and keeps every other one', (t) => {
  realGit(t);
  const p = noted();
  const dead = spawnNodeSync(process.execPath, ['-e', '']).pid;
  const left = (prefix, owner) => {
    const folder = realpathSync(tmpFolder(prefix));
    git(p.t.main, 'worktree', 'add', '-q', '--detach', join(folder, 'head'), 'origin/main');
    if (owner !== null) writeFileSync(join(folder, 'owner.pid'), `${owner}\n`);
    return folder;
  };
  const gone = left('devkit-train-head-', dead);
  const kept = [
    left('devkit-train-head-', process.pid), // a live owner
    left('devkit-train-head-', 1), // a live owner this user may not signal
    left('devkit-train-head-', null), // no owner.pid
    left('devkit-train-head-', 'who'), // an owner.pid that names no process
    left('devkit-other-', dead), // a foreign worktree
  ];

  assert.deepEqual(sweepHeads(p.t.main, depEnv(p)), [join(gone, 'head')]);
  assert.equal(existsSync(gone), false);
  const after = registered(p);
  assert.ok(!after.includes(join(gone, 'head')), after.join('\n'));
  for (const folder of kept) {
    assert.ok(after.includes(join(folder, 'head')), folder);
    assert.ok(existsSync(join(folder, 'head')), folder);
  }

  const again = left('devkit-train-head-', dead);
  const { code, out } = step(p);
  assert.deepEqual([code, out.swept], [0, [join(again, 'head')]], JSON.stringify(out));
  assert.equal(existsSync(again), false);
});

test('train-head-gate H10 the step writes owner.pid naming itself, the file the sweep reads', (t) => {
  realGit(t);
  // The command runs in `<scratch>/head` and its shell's parent is the step. It holds double quotes, so the value is single-quoted.
  const p = noted({ config: configOf({ key: `    train_head: 'test "$(cat ../owner.pid)" = "$PPID"'\n` }) });
  const { code, out } = step(p);
  assert.deepEqual([code, out.result, out.command], [0, 'passed', 'test "$(cat ../owner.pid)" = "$PPID"'], JSON.stringify(out));
  nothingLeft(p);
});

test('train-head-gate H11 --output holds no line of a log with no summary line, only the result fields, and tail its last 80 lines', (t) => {
  realGit(t);
  const p = noted({ command: 'seq 1 100; exit 3' });
  const file = 'openspec/changes/alpha/proof/train-head.txt';
  const { code, out } = step(p, { args: ['--output', file] });
  const lines = Array.from({ length: 100 }, (_, i) => String(i + 1));
  assert.deepEqual([code, out.result, out.exit, out.output], [1, 'failed', 3, file], JSON.stringify(out));
  assert.equal(readFileSync(join(wtOf(p), file), 'utf8'), resultFields(out, 'failed', 3));
  assert.equal(out.tail, lines.slice(20).join('\n'));
  nothingLeft(p);
});

test('train-head-gate H11 stderr\'s summary lines reach --output, every line reaches the tail, and a file that cannot be written is an error that leaves nothing', (t) => {
  realGit(t);
  const p = noted({ command: "echo 'suite: 0 files' >&2; echo oops >&2" });
  const file = join(tmpFolder('devkit-train-output-test-'), 'deep', 'out.txt');
  const r = step(p, { args: ['--output', file] });
  assert.deepEqual([r.code, r.out.tail, readFileSync(file, 'utf8')], [0, 'suite: 0 files\noops', `suite: 0 files\n${resultFields(r.out, 'passed', 0)}`], JSON.stringify(r.out));

  const folder = tmpFolder('devkit-train-output-test-');
  const refused = step(p, { args: ['--output', folder] });
  assert.deepEqual([refused.code, refused.out.result], [3, 'error'], JSON.stringify(refused.out));
  assert.match(refused.out.error, /EISDIR/);
  nothingLeft(p);
});

test('train-head-gate H12 a join exit 2 that names only an error is an error of the step with the join\'s text, nothing left', (t) => {
  realGit(t);
  const p = noted({ files: { 'openspec/changes/alpha/release.md': '# Release note\n\nrelease: patch\n' } });
  const { code, out } = step(p);
  assert.deepEqual([code, out.result, out.head, out.conflicts, out.removed], [3, 'error', null, [], true], JSON.stringify(out));
  assert.match(out.error, /^release\.md: .*packs:/);
  nothingLeft(p);
});

test('train-head-gate H12 a join that fails another way, and a worktree add that fails, are errors of the step that leave nothing', (t) => {
  realGit(t);
  const p = noted();
  const hook = join(p.t.main, '.git', 'hooks', 'post-checkout');
  const withHook = (body) => {
    put(p.t.main, { '.git/hooks/post-checkout': `#!/bin/sh\n${body}\n` });
    chmodSync(hook, 0o755);
    return step(p);
  };
  const dirtied = withHook('echo x >> shared.txt');
  assert.deepEqual([dirtied.code, dirtied.out.result], [3, 'error'], JSON.stringify(dirtied.out));
  assert.equal(dirtied.out.error, `joining the branch head ${headOf(p, 'alpha').slice(0, 7)} failed with exit 3: release-merge: uncommitted changes outside openspec/: shared.txt; commit them first`);
  nothingLeft(p);
  const failed = withHook('exit 1');
  assert.deepEqual([failed.code, failed.out.result], [3, 'error'], JSON.stringify(failed.out));
  assert.match(failed.out.error, /^git worktree add -q --detach \S+ origin\/main failed: /);
  nothingLeft(p);
});

// The hook runs inside the git that adds the worktree while the step waits on it: it signals its nearest ancestor that is the step.
const SIGNAL_THE_STEP = '#!/bin/sh\np=$PPID\nwhile [ "$p" -gt 1 ]; do\n  case "$(ps -o command= -p "$p")" in *train-head.mjs*) kill -TERM "$p"; break ;; esac\n  p=$(ps -o ppid= -p "$p" | tr -d " ")\ndone\n';

test('train-head-gate H13 a signal that arrives during the join is seen before the spawn: the command never runs', (t) => {
  realGit(t);
  const marker = join(tmpFolder('devkit-train-head-marker-test-'), 'ran');
  const p = noted({ command: 'touch $MARKER' });
  put(p.t.main, { '.git/hooks/post-checkout': SIGNAL_THE_STEP });
  chmodSync(join(p.t.main, '.git', 'hooks', 'post-checkout'), 0o755);
  const { code, out, err } = step(p, { env: { MARKER: marker } });
  assert.deepEqual([code, out.result, out.signal], [143, 'interrupted', 'SIGTERM'], JSON.stringify(out));
  assert.ok(!err.includes('train-head: running'), `the command was never started: ${err}`);
  assert.equal(existsSync(marker), false, 'the declared command never ran');
  nothingLeft(p);
});

test('train-head-gate H13 a signal recorded before the spawn skips the command: exit 143, interrupted, nothing left', async (t) => {
  realGit(t);
  const marker = join(tmpFolder('devkit-train-head-marker-test-'), 'ran');
  const p = noted({ command: 'touch $MARKER' });
  const run = (signals) => runTrainHead({ root: wtOf(p), env: stepEnv(p, { MARKER: marker }), signals });

  const stopped = await run({ received: 'SIGTERM' });
  assert.deepEqual([stopped.code, stopped.out.result, stopped.out.signal], [143, 'interrupted', 'SIGTERM'], JSON.stringify(stopped.out));
  assert.equal(existsSync(marker), false, 'the declared command never ran');
  assert.equal(existsSync(stopped.out.worktree), false);
  assert.deepEqual(headWorktrees(p), []);

  const free = await run({ received: null });
  assert.deepEqual([free.code, free.out.result, existsSync(marker)], [0, 'passed', true], JSON.stringify(free.out));
});

// Invariant: a signal received before the spawn skips the command (ADR 0046), also when it arrives after the join's guard,
// during the synchronous `rev-parse HEAD` of the joined head. Layer: the step's `onHead`. Suite: train-head.test.mjs.
// A `git` first on PATH signals the step (its parent) on that one `rev-parse HEAD`, in a `devkit-train-head-` folder, then runs the real git.
test('train-head-gate H13 a signal that arrives during the rev-parse of the joined head is seen before the spawn: the command never runs', (t) => {
  realGit(t);
  const marker = join(tmpFolder('devkit-train-head-marker-test-'), 'ran');
  const p = noted({ command: 'touch $MARKER' });
  const real = spawnNodeSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).stdout.trim();
  const bin = tmpFolder('devkit-train-head-wrapper-test-');
  const wrapper = [
    '#!/bin/sh',
    'if [ "$*" = "rev-parse HEAD" ]; then',
    '  case "$(pwd)" in *devkit-train-head-*)',
    '    case "$(ps -o command= -p "$PPID")" in *train-head.mjs*) kill -TERM "$PPID" ;; esac ;;',
    '  esac',
    'fi',
    `exec "${real}" "$@"`,
    '',
  ].join('\n');
  writeFileSync(join(bin, 'git'), wrapper);
  chmodSync(join(bin, 'git'), 0o755);
  const { code, out, err } = step(p, { env: { MARKER: marker, PATH: `${bin}:${process.env.PATH}` } });
  assert.deepEqual([code, out.result, out.signal], [143, 'interrupted', 'SIGTERM'], JSON.stringify(out));
  assert.ok(!err.includes('train-head: running'), `the command was never started: ${err}`);
  assert.equal(existsSync(marker), false, 'the declared command never ran');
  nothingLeft(p);
});

// ---------------------------------------------------------------- H15 to H19: the sweep, the join, the cleanup, the kill, a stray signal

// A worktree a dead run left, as H10 leaves one: a `devkit-train-head-` folder whose owner.pid names an ended process. Its folder.
function deadRunLeft(p) {
  const dead = spawnNodeSync(process.execPath, ['-e', '']).pid;
  const folder = realpathSync(tmpFolder('devkit-train-head-'));
  git(p.t.main, 'worktree', 'add', '-q', '--detach', join(folder, 'head'), 'origin/main');
  writeFileSync(join(folder, 'owner.pid'), `${dead}\n`);
  return folder;
}

test('train-head-gate H15 a run refused by the dirty check or the fetch still sweeps a dead run\'s worktree', (t) => {
  realGit(t);
  const dirty = noted();
  const left = deadRunLeft(dirty);
  put(wtOf(dirty), { 'src/alpha.txt': 'edited\n' });
  const refused = step(dirty);
  assert.deepEqual([refused.code, refused.out.result, refused.out.swept], [3, 'error', [join(left, 'head')]], JSON.stringify(refused.out));
  assert.match(refused.out.error, /^uncommitted changes outside openspec\/: /);
  assert.equal(existsSync(left), false);
  assert.ok(!registered(dirty).includes(join(left, 'head')));

  const unfetched = noted();
  const gone = deadRunLeft(unfetched);
  git(unfetched.t.main, 'remote', 'set-url', 'origin', join(unfetched.scratch, '..', 'missing.git'));
  const failed = step(unfetched);
  assert.deepEqual([failed.code, failed.out.result, failed.out.swept], [3, 'error', [join(gone, 'head')]], JSON.stringify(failed.out));
  assert.match(failed.out.error, /^git fetch origin main failed: /);
  assert.equal(existsSync(gone), false);
  assert.ok(!registered(unfetched).includes(join(gone, 'head')));
});

test('train-head-gate H16 a signal during a join that conflicts, errs or cannot add its worktree ends the run interrupted', (t) => {
  realGit(t);
  const signalled = (p, hook = SIGNAL_THE_STEP) => {
    put(p.t.main, { '.git/hooks/post-checkout': hook });
    chmodSync(join(p.t.main, '.git', 'hooks', 'post-checkout'), 0o755);
    const { code, out } = step(p);
    assert.deepEqual([code, out.result, out.signal], [143, 'interrupted', 'SIGTERM'], JSON.stringify(out));
    nothingLeft(p);
  };
  const conflicting = noted({ files: { 'shared.txt': 'mine\n' } });
  conflicting.t.commitOrigin({ 'shared.txt': 'theirs\n' });
  signalled(conflicting);
  signalled(noted({ files: { 'openspec/changes/alpha/release.md': '# Release note\n\nrelease: patch\n' } }));
  signalled(noted(), `${SIGNAL_THE_STEP}exit 1\n`);
});

test('train-head-gate H17 the cleanup keeps another run\'s registered worktree whose folder is gone', (t) => {
  realGit(t);
  const p = noted();
  const folder = realpathSync(tmpFolder('devkit-train-head-'));
  const other = join(folder, 'head');
  git(p.t.main, 'worktree', 'add', '-q', '--detach', other, 'origin/main');
  writeFileSync(join(folder, 'owner.pid'), `${process.pid}\n`);
  rmSync(other, { recursive: true, force: true });
  const { code, out } = step(p);
  assert.deepEqual([code, out.result, out.swept], [0, 'passed', []], JSON.stringify(out));
  assert.ok(registered(p).includes(other), registered(p).join('\n'));
  assert.deepEqual(readdirSync(p.scratch), [], 'no scratch folder stays');
});

// H20 to H25 pin one invariant: the step leaves no worktree of its own registered, even when `git worktree remove` fails and the folder
// is deleted by hand. Layer: hooks/train-head.mjs on real git (ADR 0041 decision 5); suite: this file. Another run's registration
// with a live owner stays (H17), and no case needs `git worktree prune`.

// Another run's registration, as H17 leaves one: a live owner and a head folder that is gone. Its path.
function liveOwnerGone(p) {
  const folder = realpathSync(tmpFolder('devkit-train-head-'));
  const other = join(folder, 'head');
  git(p.t.main, 'worktree', 'add', '-q', '--detach', other, 'origin/main');
  writeFileSync(join(folder, 'owner.pid'), `${process.pid}\n`);
  rmSync(other, { recursive: true, force: true });
  return other;
}
const adminOf = (p) => join(git(p.t.main, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'worktrees');
const realHead = (wt) => join(realpathSync(dirname(wt)), 'head');

test('train-head-gate H20 dropHead of a head whose removal fails leaves it unregistered, keeps another run\'s registration, and a path never registered changes nothing', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha', { pr: false });
  const wt = scratchHead();
  joinOne(p, wt, entryOf(p, 'alpha'));
  const head = realHead(wt);
  git(p.t.main, 'worktree', 'lock', wt);
  const other = liveOwnerGone(p);
  assert.ok(registered(p).includes(head), registered(p).join('\n'));

  assert.equal(dropHead(p.t.main, depEnv(p), wt), null);
  assert.equal(existsSync(wt), false);
  assert.ok(!registered(p).includes(head), registered(p).join('\n'));
  assert.ok(registered(p).includes(other), registered(p).join('\n'));

  const before = registered(p);
  assert.equal(dropHead(p.t.main, depEnv(p), scratchHead()), null);
  assert.deepEqual(registered(p), before);
});

test('train-head-gate H21 the step whose command locks its own worktree leaves it unregistered and another run\'s registration kept', (t) => {
  realGit(t);
  const p = noted({ config: configOf({ key: `    train_head: 'git worktree lock "$PWD"'\n` }) });
  const other = liveOwnerGone(p);
  const { code, out } = step(p);
  assert.deepEqual([code, out.result], [0, 'passed'], JSON.stringify(out));
  assert.deepEqual(headWorktrees(p), [other]);
  assert.deepEqual(readdirSync(p.scratch), [], 'no scratch folder stays');
});

test('train-head-gate H22 sweepHeads of a dead run\'s locked head leaves it unregistered and keeps the registration of a live owner', (t) => {
  realGit(t);
  const p = noted();
  const left = deadRunLeft(p);
  git(p.t.main, 'worktree', 'lock', join(left, 'head'));
  const other = liveOwnerGone(p);
  assert.ok(registered(p).includes(join(left, 'head')), registered(p).join('\n'));

  assert.deepEqual(sweepHeads(p.t.main, depEnv(p)), [join(left, 'head')]);
  assert.equal(existsSync(left), false);
  assert.ok(!registered(p).includes(join(left, 'head')), registered(p).join('\n'));
  assert.ok(registered(p).includes(other), registered(p).join('\n'));
});

test('train-head-gate H23 a registration whose gitdir names another path is left as it was', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha', { pr: false });
  const wt = scratchHead();
  joinOne(p, wt, entryOf(p, 'alpha'));
  const head = realHead(wt);
  git(p.t.main, 'worktree', 'lock', wt);
  const entry = git(wt, 'rev-parse', '--absolute-git-dir');
  const elsewhere = join(realpathSync(tmpFolder('devkit-train-else-')), 'head');
  writeFileSync(join(entry, 'gitdir'), `${join(elsewhere, '.git')}\n`);
  assert.ok(registered(p).includes(elsewhere) && !registered(p).includes(head), registered(p).join('\n'));

  // A line is not a promise of `null` before the change (today's drop returns nothing), so the answer is read as "no reason given".
  assert.equal(dropHead(p.t.main, depEnv(p), wt) ?? null, null);
  assert.equal(existsSync(wt), false);
  assert.equal(readFileSync(join(entry, 'gitdir'), 'utf8'), `${join(elsewhere, '.git')}\n`);
  assert.ok(registered(p).includes(elsewhere), registered(p).join('\n'));
});

test('train-head-gate H24 an administrative folder that resolves outside the common dir is kept and reported, by dropHead and by the step', (t) => {
  realGit(t);
  const p = noted({ config: configOf({ key: `    train_head: 'git worktree lock "$PWD" && a=$(git rev-parse --absolute-git-dir) && mv "$a" "$OUTSIDE/admin" && ln -s "$OUTSIDE/admin" "$a"'\n` }) });
  const outside = tmpFolder('devkit-train-outside-');
  const admin = adminOf(p);

  // (a) dropHead: the head is registered through a link, and the link and the folder it names stay.
  const wt = scratchHead();
  joinOne(p, wt, entryOf(p, 'alpha'));
  const head = realHead(wt);
  git(p.t.main, 'worktree', 'lock', wt);
  const own = git(wt, 'rev-parse', '--absolute-git-dir');
  mkdirSync(join(outside, 'a'));
  renameSync(own, join(outside, 'a', 'admin'));
  symlinkSync(join(outside, 'a', 'admin'), own);
  assert.ok(registered(p).includes(head), registered(p).join('\n'));
  const why = dropHead(p.t.main, depEnv(p), wt);
  assert.match(why, /resolves outside/);
  assert.ok(existsSync(join(outside, 'a', 'admin', 'gitdir')));
  assert.equal(lstatSync(own).isSymbolicLink(), true);
  assert.ok(registered(p).includes(head), registered(p).join('\n'));

  // (b) the step: its command does the same to its own head; the answer stays passed and stderr says why the registration stays.
  mkdirSync(join(outside, 'b'));
  const { code, out, err } = step(p, { env: { OUTSIDE: join(outside, 'b') } });
  assert.deepEqual([code, out.result], [0, 'passed'], JSON.stringify(out) + err);
  assert.ok(err.includes(`train-head: kept the registration of ${out.worktree}: `), err);
  assert.ok(existsSync(join(outside, 'b', 'admin', 'gitdir')));
  for (const entry of readdirSync(admin)) {
    const path = join(admin, entry);
    if (lstatSync(path).isSymbolicLink()) rmSync(path);
  }
});

test('train-head-gate H25 a head whose folder cannot be deleted keeps its registration and its administrative folder', (t) => {
  // A folder of mode 0500 does not stop root from deleting it, so the premise of this test does not hold: the body does not run as root.
  if (process.getuid() === 0) return t.diagnostic('H25 does not hold as root: a folder of mode 0500 does not stop root');
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha', { pr: false });
  const wt = scratchHead();
  joinOne(p, wt, entryOf(p, 'alpha'));
  const head = realHead(wt);
  // Locked too: a forced removal of an unlocked worktree whose folder cannot be emptied drops its registration in git itself.
  git(p.t.main, 'worktree', 'lock', wt);
  const entry = git(wt, 'rev-parse', '--absolute-git-dir');
  const locked = join(wt, 'locked');
  mkdirSync(locked);
  writeFileSync(join(locked, 'held'), 'held\n');
  chmodSync(locked, 0o500);
  try {
    assert.throws(() => dropHead(p.t.main, depEnv(p), wt), /EACCES|EPERM|ENOTEMPTY/);
    assert.equal(existsSync(wt), true);
    assert.ok(registered(p).includes(head), registered(p).join('\n'));
    assert.ok(existsSync(join(entry, 'gitdir')));
  } finally {
    chmodSync(locked, 0o700);
  }
});

// Sets a SIGTERM handler that does nothing, writes its pid as WAIT does, then stays; it ends by itself after two minutes.
const TRAP = "import { renameSync, writeFileSync } from 'node:fs';\nprocess.on('SIGTERM', () => {});\nwriteFileSync(`${process.env.PIDFILE}.new`, String(process.pid));\nrenameSync(`${process.env.PIDFILE}.new`, process.env.PIDFILE);\nsetTimeout(() => {}, 120_000);\n";

test('train-head-gate H18 a command that traps SIGTERM is killed after the grace period', async (t) => {
  realGit(t);
  const p = noted({ command: 'node trap.mjs; true', files: { 'trap.mjs': TRAP } });
  const pidFile = join(tmpFolder('devkit-train-pid-test-'), 'pid');
  const child = spawnNode(process.execPath, [STEP], { cwd: wtOf(p), env: stepEnv(p, { PIDFILE: pidFile, DEVKIT_TRAIN_HEAD_KILL_GRACE_MS: '200' }), stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  let code;
  let pid = null;
  child.stdout.on('data', (d) => { stdout += d; });
  child.stderr.on('data', (d) => { stderr += d; });
  child.on('close', (c) => { code = c; });
  t.after(() => {
    child.kill('SIGKILL');
    if (pid !== null && alive(pid)) process.kill(pid, 'SIGKILL');
  });
  await until(() => existsSync(pidFile) || code !== undefined, 'the command to start');
  assert.ok(existsSync(pidFile), stdout + stderr);
  pid = Number(readFileSync(pidFile, 'utf8'));
  child.kill('SIGTERM');
  await until(() => code !== undefined, 'the step to end on SIGTERM', 30_000);
  const out = JSON.parse(stdout);
  assert.deepEqual([code, out.result, out.signal, out.removed], [143, 'interrupted', 'SIGTERM', true], stdout + stderr);
  assert.equal(alive(pid), false, 'the command that trapped SIGTERM is gone');
  nothingLeft(p);
});

test('train-head-gate H19 a command ended by a signal the step did not receive is an error naming the signal', (t) => {
  realGit(t);
  for (const signal of ['SIGKILL', 'SIGTERM']) {
    const p = noted({ command: `kill -${signal.slice(3)} $$` });
    const { code, out } = step(p);
    assert.deepEqual([code, out.result, out.exit], [3, 'error', null], JSON.stringify(out));
    assert.equal(out.error, `the command was ended by ${signal}, a signal the step did not receive`);
    nothingLeft(p);
  }
});

// ---------------------------------------------------------------- H11, the file of a run whose command never started (D-15)

// Invariant: the file of --output holds the extracted lines of the command's output then the run's result fields, or, when the command
// never started and the answer is a conflict or an error, the answer's JSON; no other answer writes it.
const outputFile = () => join(tmpFolder('devkit-train-output-test-'), 'deep', 'out.txt');
const kept = (file) => JSON.parse(readFileSync(file, 'utf8'));

test('train-head-gate H11 --output holds the JSON of a conflict, in a folder it makes', (t) => {
  realGit(t);
  const p = noted({ files: { 'shared.txt': 'mine\n' } });
  p.t.commitOrigin({ 'shared.txt': 'theirs\n' });
  const file = 'openspec/changes/alpha/proof/train-head.txt';
  const { code, out } = step(p, { args: ['--output', file] });
  assert.deepEqual([code, out.result], [2, 'conflict'], JSON.stringify(out));
  assert.deepEqual(kept(join(wtOf(p), file)), out);
  nothingLeft(p);
});

test('train-head-gate H11 --output holds the JSON of an error that came before the command: the join, the fetch, a folder outside every project', (t) => {
  realGit(t);
  const errored = (p, options = {}) => {
    const file = outputFile();
    const { code, out } = step(p, { ...options, args: ['--output', file] });
    assert.deepEqual([code, out.result], [3, 'error'], JSON.stringify(out));
    assert.deepEqual(kept(file), out);
    return out.error;
  };
  const refused = noted({ files: { 'openspec/changes/alpha/release.md': '# Release note\n\nrelease: patch\n' } });
  assert.match(errored(refused), /^release\.md: /);
  const unfetched = noted();
  git(unfetched.t.main, 'remote', 'set-url', 'origin', join(unfetched.scratch, '..', 'missing.git'));
  assert.match(errored(unfetched), /^git fetch origin main failed: /);
  assert.match(errored(unfetched, { cwd: tmpFolder('devkit-train-outside-test-') }), /^no openspec\/changes in /);
});

test('train-head-gate H11 --output is not written by a usage error, an answer that is not needed or an interrupted run', (t) => {
  realGit(t);
  const file = outputFile();
  const usage = step(noted(), { args: ['--output', file, 'more'] });
  assert.deepEqual([usage.code, usage.out.result, existsSync(file)], [3, 'error', false], JSON.stringify(usage.out));

  const unneeded = step(noted({ config: configOf({ key: '' }) }), { args: ['--output', file] });
  assert.deepEqual([unneeded.code, unneeded.out.result, existsSync(file)], [0, 'not-needed', false], JSON.stringify(unneeded.out));

  const p = noted();
  put(p.t.main, { '.git/hooks/post-checkout': SIGNAL_THE_STEP });
  chmodSync(join(p.t.main, '.git', 'hooks', 'post-checkout'), 0o755);
  const stopped = step(p, { args: ['--output', file] });
  assert.deepEqual([stopped.code, stopped.out.result, existsSync(file)], [143, 'interrupted', false], JSON.stringify(stopped.out));
});

test('train-head-gate H11 an error after the command ran leaves the command\'s extracted lines and the run\'s result in --output', (t) => {
  // A folder of mode 0500 does not stop root from deleting it, so the premise of this test does not hold: the body does not run as root.
  if (process.getuid() === 0) return t.diagnostic('H11 an error after the command ran does not hold as root: a folder of mode 0500 does not stop root');
  realGit(t);
  // A folder the command leaves read-only makes the removal of the worktree fail once the run is over.
  const p = noted({ command: "echo 'selected locked by pwd'; pwd; mkdir locked && touch locked/held && chmod 500 locked" });
  const file = outputFile();
  try {
    const { code, out } = step(p, { args: ['--output', file] });
    assert.deepEqual([code, out.result], [3, 'error'], JSON.stringify(out));
    const text = readFileSync(file, 'utf8');
    assert.ok(text.startsWith('selected locked by pwd\nresult: passed\nexit: 0\n'), text);
    assert.doesNotMatch(text, /\/head$/m);
  } finally {
    // Before the removal of the temporary folders, which the folder left read-only would stop.
    for (const folder of readdirSync(p.scratch)) {
      const locked = join(p.scratch, folder, 'head', 'locked');
      if (existsSync(locked)) chmodSync(locked, 0o700);
    }
  }
});

test('train-head-gate H11 a conflict stays the answer when --output cannot take its JSON, and stderr names the file', (t) => {
  realGit(t);
  const p = noted({ files: { 'shared.txt': 'mine\n' } });
  p.t.commitOrigin({ 'shared.txt': 'theirs\n' });
  const folder = tmpFolder('devkit-train-output-test-');
  const { code, out, err } = step(p, { args: ['--output', folder] });
  assert.deepEqual([code, out.result, out.conflicts], [2, 'conflict', ['shared.txt']], JSON.stringify(out));
  assert.ok(err.includes(`train-head: cannot write the answer to ${folder}: `), err);
  nothingLeft(p);
});

// ---------------------------------------------------------------- O1 to O7: what --output keeps of a run (train-head-output-extracted-lines)

// Invariant: the file of --output holds the lines of the command's output that start selected, pass, suite:, FAIL or LEFT, whole and in
// order, then the run's result fields; the JSON and its tail are unchanged.

// The seven lines the step appends after the extracted lines: the run's result and exit, then the fields the JSON states.
function resultFields(out, result, exit) {
  return [`result: ${result}`, `exit: ${exit}`, `command: ${out.command}`, `base: ${out.base}`, `baseSha: ${out.baseSha}`, `branchHead: ${out.branchHead}`, `head: ${out.head}`].join('\n') + '\n';
}

// 6,500 noise lines; a kept line after every thousandth, a decoy after every thousandth and a half. `fail` swaps the kept lines for a failed run's.
const LOG = [
  "const fail = process.argv[2] === 'fail';",
  "const kept = fail",
  "  ? ['FAIL 0.5s plugins/b.test.mjs', 'LEFT 0.3s plugins/c.test.mjs left: devkit-x', 'pass 1.2s plugins/a.test.mjs', 'suite: 3 files, 3 tests, 1 pass, 1 fail, 1 left, 2.0s, concurrency 1']",
  "  : ['selected plugins/a.test.mjs by plugins/a.mjs', 'pass 1.2s plugins/a.test.mjs', 'suite: 1 files, 3 tests, 3 pass, 0 fail, 1.2s, concurrency 1'];",
  "const decoys = ['  pass 1.0s indented', '# pass 3', '=== plugins/a.test.mjs: pass 1.2s', 'not selected'];",
  "const lines = [];",
  "for (let i = 1; i <= 6500; i += 1) {",
  "  lines.push('ok ' + i + ' - noise');",
  "  const k = i / 1000 - 1;",
  "  if (Number.isInteger(k) && kept[k]) lines.push(kept[k]);",
  "  const d = (i - 500) / 1000 - 1;",
  "  if (Number.isInteger(d) && decoys[d]) lines.push(decoys[d]);",
  "}",
  "process.stdout.write(lines.join('\\n') + '\\n');",
  "process.exitCode = fail ? 1 : 0;",
  '',
].join('\n');
const LOG_TAIL = Array.from({ length: 80 }, (_, i) => `ok ${6421 + i} - noise`).join('\n');

// Lines cut across chunks, 100 ms apart: stdout's `selected` and `pass` lines in pieces, a `selected` line whose two-byte character is cut
// between its bytes, and stderr's `suite:` line in two pieces with no newline at its end.
const CHUNKS = [
  "const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });",
  "const bytes = Buffer.from('selected \\u00ef\\n');",
  "const cut = bytes.indexOf(0xc3) + 1;",
  "process.stdout.write('sel');",
  "process.stderr.write('su');",
  "await wait(100);",
  "process.stdout.write('ected a by b\\npa');",
  "await wait(100);",
  "process.stdout.write('ss 1.0s b.test.mjs\\n');",
  "await wait(100);",
  "process.stdout.write(bytes.subarray(0, cut));",
  "await wait(100);",
  "process.stdout.write(bytes.subarray(cut));",
  "await wait(100);",
  "process.stderr.write('ite: 2 files');",
  '',
].join('\n');

test('train-head-gate O1 a long log leaves in --output only its selected, pass and suite: lines, then the result fields', (t) => {
  realGit(t);
  const p = noted({ command: 'node log.mjs', files: { 'log.mjs': LOG } });
  const file = outputFile();
  const { code, out } = step(p, { args: ['--output', file] });
  assert.deepEqual([code, out.result, out.exit], [0, 'passed', 0], JSON.stringify(out));
  const kept = 'selected plugins/a.test.mjs by plugins/a.mjs\npass 1.2s plugins/a.test.mjs\nsuite: 1 files, 3 tests, 3 pass, 0 fail, 1.2s, concurrency 1\n';
  assert.equal(readFileSync(file, 'utf8'), kept + resultFields(out, 'passed', 0));
  assert.equal(out.tail, LOG_TAIL);
  nothingLeft(p);
});

test('train-head-gate O2 a failed run keeps its FAIL and LEFT lines, and the fields say failed with the exit code', (t) => {
  realGit(t);
  const p = noted({ command: 'node log.mjs fail', files: { 'log.mjs': LOG } });
  const file = outputFile();
  const { code, out } = step(p, { args: ['--output', file] });
  assert.deepEqual([code, out.result, out.exit], [1, 'failed', 1], JSON.stringify(out));
  const kept = 'FAIL 0.5s plugins/b.test.mjs\nLEFT 0.3s plugins/c.test.mjs left: devkit-x\npass 1.2s plugins/a.test.mjs\nsuite: 3 files, 3 tests, 1 pass, 1 fail, 1 left, 2.0s, concurrency 1\n';
  assert.equal(readFileSync(file, 'utf8'), kept + resultFields(out, 'failed', 1));
  nothingLeft(p);
});

test('train-head-gate O3 lines cut across chunks reach --output whole, stdout and stderr each', (t) => {
  realGit(t);
  const p = noted({ command: 'node chunks.mjs', files: { 'chunks.mjs': CHUNKS } });
  const file = outputFile();
  const { code, out } = step(p, { args: ['--output', file] });
  assert.deepEqual([code, out.result], [0, 'passed'], JSON.stringify(out));
  const kept = 'selected a by b\npass 1.0s b.test.mjs\nselected ï\nsuite: 2 files\n';
  assert.equal(readFileSync(file, 'utf8'), kept + resultFields(out, 'passed', 0));
  nothingLeft(p);
});

test('train-head-gate O4 summaryLines writes whole kept lines whatever the chunks, and flushes the last line at end', () => {
  const run = (chunks) => {
    const written = [];
    const lines = summaryLines((text) => { written.push(text); });
    for (const chunk of chunks) lines.push(Buffer.from(chunk));
    lines.end();
    return written;
  };
  assert.deepEqual(run(['sel', 'ected a\npa', 'ss 1.0s b\n# pass 3\nsu', 'ite: 1']), ['selected a\n', 'pass 1.0s b\n', 'suite: 1\n']);
  const bytes = Buffer.from('selected \u00e7\n');
  const split = bytes.indexOf(0xc3) + 1;
  const cut = [];
  const lines = summaryLines((text) => { cut.push(text); });
  lines.push(bytes.subarray(0, split));
  lines.push(bytes.subarray(split));
  lines.end();
  assert.deepEqual(cut, ['selected \u00e7\n']);
  assert.deepEqual(run(['pass 1.0s b\n']), ['pass 1.0s b\n']);
  assert.deepEqual(run(['pass 1.0s b\nnoise\n# pass 3\n']), ['pass 1.0s b\n']);
  assert.deepEqual(run(['noise\n', 'no newline, not kept']), []);
  assert.deepEqual(run(['FAIL 1.0s a\nLEFT 2.0s b left: x\nsuite: 2\n']), ['FAIL 1.0s a\n', 'LEFT 2.0s b left: x\n', 'suite: 2\n']);
});

test('train-head-gate O8 lines of stdout and stderr reach --output in the order they came', (t) => {
  realGit(t);
  const p = noted({ command: "echo 'selected a by b'; sleep 0.3; echo 'pass 1.0s b.test.mjs' >&2; sleep 0.3; echo 'suite: 1 files'" });
  const file = outputFile();
  const { code, out } = step(p, { args: ['--output', file] });
  assert.deepEqual([code, out.result], [0, 'passed'], JSON.stringify(out));
  assert.equal(readFileSync(file, 'utf8'), `selected a by b\npass 1.0s b.test.mjs\nsuite: 1 files\n${resultFields(out, 'passed', 0)}`);
  nothingLeft(p);
});

test('train-head-gate O5 a command ended by a signal the step did not receive leaves its lines and result: error in --output', (t) => {
  realGit(t);
  const p = noted({ command: "echo 'selected a by b'; kill -KILL $$" });
  const file = outputFile();
  const { code, out } = step(p, { args: ['--output', file] });
  assert.deepEqual([code, out.result], [3, 'error'], JSON.stringify(out));
  assert.equal(readFileSync(file, 'utf8'), `selected a by b\n${resultFields(out, 'error', null)}`);
  nothingLeft(p);
});

test('train-head-gate O6 a run interrupted while the command runs leaves its lines and result: interrupted in --output', async (t) => {
  realGit(t);
  const p = noted({ command: "echo 'selected a by b'; node wait.mjs; true" });
  const pidFile = join(tmpFolder('devkit-train-pid-test-'), 'pid');
  const file = outputFile();
  const child = spawnNode(process.execPath, [STEP, '--output', file], { cwd: wtOf(p), env: stepEnv(p, { PIDFILE: pidFile }), stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  let code;
  let pid = null;
  child.stdout.on('data', (d) => { stdout += d; });
  child.stderr.on('data', (d) => { stderr += d; });
  child.on('close', (c) => { code = c; });
  t.after(() => {
    child.kill('SIGKILL');
    if (pid !== null && alive(pid)) process.kill(pid, 'SIGKILL');
  });
  await until(() => existsSync(pidFile) || code !== undefined, 'the command to start');
  assert.ok(existsSync(pidFile), stdout + stderr);
  pid = Number(readFileSync(pidFile, 'utf8'));
  child.kill('SIGTERM');
  await until(() => code !== undefined, 'the step to end on SIGTERM', 30_000);
  const out = JSON.parse(stdout);
  assert.deepEqual([code, out.result], [143, 'interrupted'], stdout + stderr);
  assert.equal(readFileSync(file, 'utf8'), `selected a by b\n${resultFields(out, 'interrupted', null)}`);
  await until(() => !alive(pid), 'the command to be gone', 10_000);
  nothingLeft(p);
});

test('train-head-gate O7 a result that cannot be appended leaves the answer as it is, and stderr names the file', (t) => {
  realGit(t);
  // `$OUT` is the absolute path of --output: the command swaps the file for a folder, which no append can take (a `chmod` would not stop root).
  const p = noted({ command: "echo 'selected a by b'; rm $OUT && mkdir $OUT" });
  const file = outputFile();
  const { code, out, err } = step(p, { args: ['--output', file], env: { OUT: file } });
  assert.deepEqual([code, out.result], [0, 'passed'], JSON.stringify(out) + err);
  assert.ok(err.includes(`train-head: cannot write the result to ${file}: `), err);
  nothingLeft(p);
});

// ---------------------------------------------------------------- J3, J4: a draft that needs the row, from its evidence.md to the departure

// `alpha` adds a record in a train project with the key, meets every other item and its pull request is a draft.
function draftNoted() {
  const p = project({
    config: configOf({ key: keyOf('true') }),
    files: { 'package.json': '{"name":"scratch","version":"0.1.0"}\n', 'CHANGELOG.md': CL(entry('0.1.0', 'first')), 'shared.txt': 'one\n', 'pin.test.mjs': PIN, 'wait.mjs': WAIT },
  });
  const { number } = addChange(p, 'alpha', { files: { 'openspec/changes/alpha/release.md': NOTE, ...ADR_FILES } });
  p.sim.setPr(number, { isDraft: true });
  const boarding = () => {
    const { boarded, skipped } = train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, lang: 'en' });
    return { boarded: boarded.map((b) => b.id), skipped: skipped.map((x) => [x.number, x.why]) };
  };
  return { p, number, boarding };
}

test('train-head-gate J3 a draft that needs the row and has none is verify, and a departure lists it neither as boarded nor as a skipped draft', (t) => {
  realGit(t);
  const { p, boarding } = draftNoted();
  assert.equal(p.next('alpha').step, 'verify');
  assert.deepEqual(boarding(), { boarded: [], skipped: [] });
});

test('train-head-gate J4 the same draft with a passing row in its Gates table is draft-pr, and a departure lists it as skipped for being a draft', (t) => {
  realGit(t);
  const { p, number, boarding } = draftNoted();
  const wt = wtOf(p);
  const file = join(wt, 'openspec', 'changes', 'alpha', 'evidence.md');
  const row = `| train head | \`true\` | pass: ok (base ${p.t.originSha()}, branch ${headOf(p, 'alpha')}) |`;
  writeFileSync(file, `${readFileSync(file, 'utf8')}\n### Gates\n| gate | command | result |\n|---|---|---|\n${row}\n`);
  git(wt, 'commit', '-q', '-am', 'the train head row');
  git(wt, 'push', '-q', 'origin', 'alpha');
  assert.equal(p.next('alpha').step, 'draft-pr');
  assert.deepEqual(boarding(), { boarded: [], skipped: [[number, 'its pull request is a draft']] });
});

// ---------------------------------------------------------------- S1: the owned-pin scratch case (scratch-owned-pin)

test('train-head-gate S1 the owned-pin scratch case reads as approved with its pin tasked and tracked by its branch, and a changed readiness.md is no longer approved', () => {
  const p = project({
    config: configOf({ key: keyOf('node pin.test.mjs') }),
    files: { 'package.json': '{"name":"scratch","version":"0.1.0"}\n', 'CHANGELOG.md': CL(entry('0.1.0', 'first')), 'shared.txt': 'one\n' },
  });
  const { dir, wt } = addOwnedPinChange(p, 'alpha', { files: { 'openspec/changes/alpha/release.md': NOTE } });

  const a = approvalState(dir);
  assert.equal(a.ok, true, JSON.stringify(a));
  assert.equal(a.status, 'APPROVED');
  assert.notEqual(a.recordedRelease, null);
  assert.equal(a.recordedRelease, a.release);
  assert.ok(readFileSync(join(dir, 'tasks.md'), 'utf8').split('\n').some((l) => /^\s*- \[[ xX]\] \d+\.\d+ .*`pin\.test\.mjs`/.test(l)), 'a tasks.md line names pin.test.mjs');
  assert.deepEqual(git(wt, 'ls-tree', '-r', '--name-only', 'alpha', '--', 'pin.test.mjs', 'openspec/changes/alpha/approval.md').split('\n').sort(), ['openspec/changes/alpha/approval.md', 'pin.test.mjs']);
  assert.equal(git(p.t.main, 'ls-tree', '-r', '--name-only', 'origin/main', '--', 'pin.test.mjs'), '', 'the base does not hold the pin');

  const file = join(dir, 'readiness.md');
  writeFileSync(file, `${readFileSync(file, 'utf8')}- A new round.\n`);
  const b = approvalState(dir);
  assert.equal(b.ok, false, JSON.stringify(b));
  assert.notEqual(b.recorded, b.readiness);
});

// ---------------------------------------------------------------- P1 to P3: the train's number reaches the join (train-join-passes-train-number)

// Invariant: joinHead hands the train's number to each join it runs and hands none when it is given none, and the simulated head gives none;
// layer: joinHead in process and the step as a process, on real git, with the noted() fixture; suite: this file.
const NONE_ADR = { 'docs/adr/foo.md': '# ADR [foo]: foo\n\n- Status: proposed\n- Number: none\n' };
const numberItemOf = (wt) => readFileSync(join(wt, 'docs/adr/0001-foo.md'), 'utf8').split('\n').find((l) => l.startsWith('- Number:'));
const ITEM = '- Number: 0001, given by the delivery train at the join of change alpha';

test('train-head-gate P1 joinHead with a train number joins with --train, so the item ends with (train 7)', (t) => {
  realGit(t);
  const p = noted({ files: NONE_ADR });
  const wt = scratchHead();
  const r = joinHead({ root: p.t.main, env: depEnv(p), base: 'main', wt, list: [entryOf(p, 'alpha')], train: 7 });
  assert.deepEqual([r.joined.length, r.conflicted], [1, []]);
  assert.equal(numberItemOf(wt), `${ITEM} (train 7)`);
  assert.equal(dropHead(p.t.main, depEnv(p), wt) ?? null, null);
});

test('train-head-gate P2 joinHead with no train joins without --train, so the item has no suffix', (t) => {
  realGit(t);
  const p = noted({ files: NONE_ADR });
  const wt = scratchHead();
  const r = joinHead({ root: p.t.main, env: depEnv(p), base: 'main', wt, list: [entryOf(p, 'alpha')] });
  assert.deepEqual([r.joined.length, r.conflicted], [1, []]);
  assert.equal(numberItemOf(wt), ITEM);
  assert.equal(dropHead(p.t.main, depEnv(p), wt) ?? null, null);
  const wt2 = scratchHead();
  const r2 = joinHead({ root: p.t.main, env: depEnv(p), base: 'main', wt: wt2, list: [entryOf(p, 'alpha')], train: null });
  assert.deepEqual([r2.joined.length, r2.conflicted], [1, []]);
  assert.equal(numberItemOf(wt2), ITEM);
  assert.equal(dropHead(p.t.main, depEnv(p), wt2) ?? null, null);
});

test('train-head-gate P3 the simulated head passes no train number: its item has no suffix', (t) => {
  realGit(t);
  const p = noted({ command: 'cat docs/adr/0001-foo.md', files: NONE_ADR });
  const { code, out } = step(p);
  assert.deepEqual([code, out.result], [0, 'passed']);
  const lines = String(out.tail).split('\n');
  assert.ok(lines.includes(ITEM), out.tail);
  assert.ok(!lines.some((l) => l.includes(' (train ')), out.tail);
  nothingLeft(p);
});
