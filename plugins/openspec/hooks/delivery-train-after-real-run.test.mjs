// delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 3 of 3 of the tests that follow the departure (suite-speed D-11; the file was split in three by delivery-train-test-split).
// Its section "phase 6: the real run (AC-12)" (line 1831 to the end of the file before that split), no test renamed. The other parts are delivery-train-after.test.mjs and delivery-train-after-citations.test.mjs.
// Tests of the real command lines of the delivery, spawned the way the coordinating session spawns them. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after-real-run.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `. What more than one part uses is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as deliver from './deliver-check.mjs';
import * as release from './release-merge.mjs';
import {
  git, GREEN, PENDING, project, addChange, SPEC, train, depEnv, roadmapOfIds, RELEASE_BASE, bumpFiles, gitOf, addArchive, trainLoopFile,
} from './delivery-train-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const here = dirname(fileURLToPath(import.meta.url));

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
