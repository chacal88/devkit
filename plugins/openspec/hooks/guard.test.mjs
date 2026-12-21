// The guard's own tests. Run by `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs`
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, cpSync, symlinkSync, readFileSync, existsSync, readdirSync, realpathSync, renameSync } from 'node:fs';
import { join, dirname, posix, basename } from 'node:path';
import { tmpFolder, tmpRoot } from './test-tmp.mjs';
import { spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gitViolation, readValue, resolveChange, sanitize, bashWrites, reviewConsensus, readRoadmap, findRoot, changeSchema, changeDir, archiveBranchChange, commandSegments, classify, DEVKIT_SCHEMAS, projectSchema, optedIn } from './guard.mjs';

import * as GUARD from './guard.mjs';
import * as FC from './flow-check.mjs';
import { readDevkitSettings } from './change-loop.mjs';
import { isConducted, readRun } from './run-file.mjs';
import { selectTests, sharedUses, suiteFiles } from '../../../scripts/test-suite.mjs';
import { gitRepo, put, commitAll, git as gitIn, openspecStub, typedLine, toolResultLine, transcriptOf, roundRepo } from './test-fixtures.mjs'; // ship-modes tests ride on the same command
import { startRun, openRun, body as startBody } from './change-loop-fixtures.mjs'; // setup AC-8: an old project opens a change
import { lkProject, lkTranscript, lkPlain, lkAssistant, lkResult, lkRun, lkTyped, lkMarker, itemsOf, BRIEF, PLANNER_TYPE } from './roadmap-loop-fixtures.mjs'; // conductor AC-6 ask

const here = dirname(fileURLToPath(import.meta.url));
const guard = join(here, 'guard.mjs');
const schemas = join(here, '..', 'schemas');

function repo({ changes = {}, branch = 'main', roadmap, archived = [] } = {}) {
  const root = tmpFolder('devkit-guard-');
  execFileSync('git', ['init', '-q', '-b', branch, root]);
  mkdirSync(join(root, 'openspec', 'changes', 'archive'), { recursive: true });
  cpSync(schemas, join(root, 'openspec', 'schemas'), { recursive: true });
  writeFileSync(join(root, 'openspec', 'config.yaml'), 'schema: devkit\n');
  for (const [name, files] of Object.entries(changes)) {
    const dir = join(root, 'openspec', 'changes', name);
    for (const [f, body] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, f)), { recursive: true });
      writeFileSync(join(dir, f), body);
    }
    mkdirSync(dir, { recursive: true });
  }
  for (const a of archived) mkdirSync(join(root, 'openspec', 'changes', 'archive', `2026-01-01-${a}`), { recursive: true });
  if (roadmap !== undefined) writeFileSync(join(root, 'openspec', 'roadmap.md'), roadmap);
  return root;
}

const clean = { DEVKIT_BYPASS: '', DEVKIT_CHANGE: '', DEVKIT_BRANCH: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '', COMPOZY_SESSION_ID: '' };
function run(mode, input, env = {}, cwd) {
  const r = spawnSync('node', [guard, mode], { cwd, input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...clean, ...env } });
  return { code: r.status, err: r.stderr, out: r.stdout };
}
const agent = (a) => (a ? { agent_type: `devkit-core:${a}`, agent_id: 'x' } : {});
const edit = (root, file, a) => run('edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, file) }, ...agent(a) });
const bash = (root, command, a, env) => run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command }, ...agent(a) }, env);

const devkit = { '.openspec.yaml': 'schema: devkit\n' };
const lite = { '.openspec.yaml': 'schema: devkit-lite\nskip_specs: true\n' };
const approved = { ...devkit, 'readiness.md': '## 1. Decision\n- Status: APPROVED\n' };
const goodReviews = {
  'reviews/code-quality-reviewer.md': 'Verdict: approved\n',
  'reviews/test-coverage-reviewer.md': 'Verdict: approved\n',
};
const evidence = { 'evidence.md': '# Evidence\n| AC-1 | test green | ci |\n' };

// ---------------------------------------------------------------- parsing

test('readValue: unfilled template line is not a value; full token kept', () => {
  const root = repo({ changes: { a: { 't.md': '- Status: APPROVED | NEEDS-REVISION | BLOCKED\n', 'n.md': '- Status: NEEDS-REVISION\n', 'b.md': '**Status:** APPROVED — high\n' } } });
  assert.equal(readValue(join(root, 'openspec/changes/a/t.md'), 'Status'), null);
  assert.equal(readValue(join(root, 'openspec/changes/a/n.md'), 'Status'), 'NEEDS-REVISION');
  assert.equal(readValue(join(root, 'openspec/changes/a/b.md'), 'Status'), 'APPROVED');
});

test('forced-merge-path 1: V1 valueIn reads a text as readValue reads the same file, and an empty text is null', () => {
  assert.equal(typeof GUARD.valueIn, 'function');
  const texts = {
    't.md': '- Status: APPROVED | NEEDS-REVISION | BLOCKED\n',
    'n.md': '- Status: NEEDS-REVISION\n',
    'b.md': '**Status:** APPROVED — high\n',
    'v.md': twoVerdicts('approved', 'rejected'),
    'none.md': '# Review\nno value here\n',
  };
  const root = repo({ changes: { a: texts } });
  for (const [name, text] of Object.entries(texts)) {
    for (const key of ['Status', 'Verdict']) {
      assert.equal(GUARD.valueIn(text, key), readValue(join(root, 'openspec/changes/a', name), key), `${name} ${key}`);
    }
  }
  assert.equal(GUARD.valueIn('', 'Verdict'), null);
});

test('sanitize drops heredoc bodies and quoted text', () => {
  const cmd = "cat > tasks.md <<'EOF'\n- [ ] 9.1 run gh pr create\ngit push --force\nEOF\necho \"git add -A\"";
  const s = sanitize(cmd);
  assert.doesNotMatch(s, /gh pr create|push --force|add -A/);
  assert.match(s, /cat > tasks.md/);
});

test('bashWrites finds redirections, tee, sed -i, cp/mv', () => {
  assert.deepEqual(bashWrites("cat > src/a.js <<'EOF'\nx > y\nEOF"), ['src/a.js']);
  assert.deepEqual(bashWrites('echo hi >> notes.md 2>&1'), ['notes.md']);
  assert.deepEqual(bashWrites('npm test 2>&1 | tail -5'), []);
  assert.deepEqual(bashWrites('ls > /dev/null'), []);
  assert.deepEqual(bashWrites("echo x | tee -a log.txt"), ['log.txt']);
  assert.deepEqual(bashWrites("sed -i '' 's/a/b/' src/a.js"), ['src/a.js']);
  assert.deepEqual(bashWrites('cp tmp/a.js src/a.js && mv b c'), ['src/a.js', 'c']);
  assert.deepEqual(bashWrites('cat src/a.js | grep x'), []);
  assert.deepEqual(bashWrites("cd openspec/changes/x && cat > requirements.md <<'EOF'\nhi\nEOF", '/r'), ['/r/openspec/changes/x/requirements.md']);
  assert.deepEqual(bashWrites('cd src; cd ..; echo a > b.txt', '/r'), ['/r/b.txt']);
  assert.deepEqual(bashWrites('cp src/a.js "$SCRATCH"/a.js && echo x > $TMPDIR/out', '/r'), []);
});

// ---------------------------------------------------------------- code gate

test('no open change: nothing gated', () => {
  assert.equal(edit(repo(), 'src/a.ts').code, 0);
});

test('devkit: code closed until readiness APPROVED; planning always open', () => {
  const root = repo({ changes: { feat: { ...devkit, 'readiness.md': '- Status: NEEDS-REVISION\n' } } });
  const r = edit(root, 'src/a.ts', 'tdd-implementer');
  assert.equal(r.code, 2);
  assert.match(r.err, /Status: NEEDS-REVISION/);
  assert.equal(edit(root, 'openspec/changes/feat/tasks.md').code, 0);
  assert.equal(edit(root, '.claude/settings.json').code, 0);
});

test('devkit: after approval, only tdd-implementer writes code', () => {
  const root = repo({ changes: { feat: approved } });
  const main = edit(root, 'src/a.ts');
  assert.equal(main.code, 2);
  assert.match(main.err, /tdd-implementer/);
  assert.equal(edit(root, 'src/a.ts', 'tdd-implementer').code, 0);
  assert.equal(edit(root, 'openspec/changes/feat/tasks.md', 'tdd-implementer').code, 0, 'implementer ticks tasks');
});

test('devkit-lite: no readiness, main session may code', () => {
  assert.equal(edit(repo({ changes: { fix: lite } }), 'src/a.ts').code, 0);
});

test('shell writes are gated like Write', () => {
  const root = repo({ changes: { feat: { ...devkit } } });
  assert.equal(bash(root, "cat > src/a.js <<'EOF'\nx\nEOF").code, 2);
  assert.equal(bash(root, "cat > openspec/changes/feat/tasks.md <<'EOF'\n- [ ] gh pr create\nEOF").code, 0, 'heredoc text is not a command');
  assert.equal(bash(root, 'npm test 2>&1 | tail -5').code, 0);
  assert.equal(bash(root, "cd openspec/changes/feat && cat > requirements.md <<'EOF'\nx\nEOF").code, 0, 'cd is followed');
  assert.equal(bash(root, "cd openspec/changes/feat && cat > ../../../src/a.js <<'EOF'\nx\nEOF").code, 2);
});

// ---------------------------------------------------------------- roles

test('readiness.md is written only by plan-readiness-reviewer', () => {
  const root = repo({ changes: { feat: { ...devkit } } });
  const r = edit(root, 'openspec/changes/feat/readiness.md');
  assert.equal(r.code, 2);
  assert.match(r.err, /plan-readiness-reviewer/);
  assert.equal(bash(root, "cat > openspec/changes/feat/readiness.md <<'EOF'\n- Status: APPROVED\nEOF").code, 2);
  assert.equal(edit(root, 'openspec/changes/feat/readiness.md', 'change-planner').code, 2);
  assert.equal(edit(root, 'openspec/changes/feat/readiness.md', 'plan-readiness-reviewer').code, 0);
});

test('each reviewer writes only its own verdict file', () => {
  const root = repo({ changes: { feat: approved } });
  assert.equal(edit(root, 'openspec/changes/feat/reviews/security-reviewer.md', 'security-reviewer').code, 0);
  assert.equal(edit(root, 'openspec/changes/feat/reviews/code-quality-reviewer.md', 'security-reviewer').code, 2);
  assert.equal(edit(root, 'openspec/changes/feat/reviews/code-quality-reviewer.md').code, 2, 'main session');
  assert.equal(edit(root, 'src/a.ts', 'security-reviewer').code, 2, 'reviewers never write code');
  assert.equal(edit(root, 'openspec/changes/feat/proposal.md', 'security-reviewer').code, 2);
});

test('evidence.md is written only by pr-verifier', () => {
  const root = repo({ changes: { feat: approved } });
  assert.equal(edit(root, 'openspec/changes/feat/evidence.md').code, 2);
  assert.equal(edit(root, 'openspec/changes/feat/evidence.md', 'change-planner').code, 2);
  assert.equal(edit(root, 'openspec/changes/feat/evidence.md', 'pr-verifier').code, 0);
});

test('several changes: branch selects, otherwise code is blocked', () => {
  const changes = { one: approved, two: { ...devkit } };
  assert.equal(edit(repo({ changes }), 'src/a.ts', 'tdd-implementer').code, 2);
  assert.equal(edit(repo({ changes, branch: 'feat/one' }), 'src/a.ts', 'tdd-implementer').code, 0);
  assert.equal(edit(repo({ changes, branch: 'feat/two' }), 'src/a.ts', 'tdd-implementer').code, 2);
});

test('resolveChange: DEVKIT_CHANGE, then GITHUB_HEAD_REF', () => {
  const root = repo({ changes: { one: {}, two: {} } });
  assert.deepEqual(resolveChange(root, { DEVKIT_CHANGE: 'two' }, 'main'), { name: 'two' });
  assert.deepEqual(resolveChange(root, { GITHUB_HEAD_REF: 'feat/two' }), { name: 'two' });
});

// ---------------------------------------------------------------- PR gate

test('reviewConsensus needs the required reviewers, all approved', () => {
  const root = repo({ changes: { a: { 'reviews/code-quality-reviewer.md': 'Verdict: approved\n' }, b: { ...goodReviews, 'reviews/security-reviewer.md': 'Verdict: rejected\n' }, c: goodReviews } });
  const d = (n) => join(root, 'openspec/changes', n);
  assert.deepEqual(reviewConsensus(d('a')).missing, ['test-coverage-reviewer']);
  assert.equal(reviewConsensus(d('b')).ok, false);
  assert.equal(reviewConsensus(d('c')).ok, true);
  writeFileSync(join(d('c'), 'reviews/security-reviewer.md'), 'Verdict: declined\n');
  assert.equal(reviewConsensus(d('c')).ok, true, 'declined is non-blocking');
});

test('gh pr create needs approved reviews and evidence', () => {
  const root = repo({ changes: { feat: approved } });
  const pr = () => bash(root, 'gh pr create --title x --body y');
  assert.match(pr().err, /review not approved/);
  mkdirSync(join(root, 'openspec/changes/feat/reviews'), { recursive: true });
  for (const [f, b] of Object.entries(goodReviews)) writeFileSync(join(root, 'openspec/changes/feat', f), b);
  assert.match(pr().err, /evidence.md/);
  writeFileSync(join(root, 'openspec/changes/feat/evidence.md'), evidence['evidence.md']);
  assert.equal(pr().code, 0);
});

test('AC-5 guards-kept: gh pr create is refused with evidence first and no reviews, and with approved reviews and no evidence (design D4)', () => {
  const evidenceFirst = repo({ changes: { feat: { ...approved, ...evidence } } });
  assert.match(bash(evidenceFirst, 'gh pr create --title x --body y').err, /review not approved/);
  const reviewsOnly = repo({ changes: { feat: { ...approved, ...goodReviews } } });
  assert.match(bash(reviewsOnly, 'gh pr create --title x --body y').err, /evidence\.md/);
});

test('destructive git is refused, quoted mentions are not', () => {
  for (const c of ['git push --force', 'git push -f origin x', 'git commit --no-verify -m x', 'git reset --hard HEAD~1',
    'git clean -fd', 'git branch -D x', 'git checkout -- .', 'git add -A', 'git add .', 'gh pr merge 3 --admin']) {
    assert.ok(gitViolation(c), c);
  }
  for (const c of ['git push --force-with-lease', 'git add src/a.ts', 'git push -u origin feat', 'git reset --soft HEAD~1',
    'git status', 'git commit -m "never use --no-verify"', "echo 'git push --force is bad'"]) {
    assert.equal(gitViolation(c), null, c);
  }
});

test('bypass only from the hook process env', () => {
  const root = repo();
  assert.equal(bash(root, 'DEVKIT_BYPASS=1 git push --force').code, 2);
  assert.equal(bash(root, 'git push --force', undefined, { DEVKIT_BYPASS: '1' }).code, 0);
});

// ---------------------------------------------------------------- refused-folder-not-staged
// Invariant: a commit never takes a refusal marker the index holds, in an opted-in project, and nothing
// else is refused by this rule. Layer: the guard's `bash` hook, spawned as its own process. Suite: this file.

const MARKER = `.claude/devkit-refused/${'a'.repeat(40)}`;
const MARKER2 = `.claude/devkit-refused/${'b'.repeat(40)}`;
// An opted-in (by default) committed repository with a marker and a file in its tree, `staged` added to the index.
function markerRepo({ config = 'schema: devkit-lite\n', staged = [MARKER, 'a.txt'] } = {}) {
  const root = gitRepo({ config });
  put(root, { [MARKER]: 'Co-Authored-By: x\n', [MARKER2]: 'Co-Authored-By: y\n', 'a.txt': 'a\n' });
  gitIn(root, 'add', ...staged);
  return root;
}

test('refused-folder-not-staged T1: a commit holding a staged marker is refused from the root, a subfolder, a chain, cd and -C; other git commands pass (AC-1)', () => {
  const root = markerRepo();
  const other = gitRepo();
  for (const [from, cmd] of [
    [root, 'git commit -m x'],
    [join(root, 'openspec'), 'git commit -m x'],
    [root, 'git add a.txt && git commit -q -m x'],
    [other, `cd ${root} && git commit -m x`],
    [other, `git -C ${root} commit -m x`],
  ]) {
    const r = bash(from, cmd);
    assert.equal(r.code, 2, `${cmd} from ${from}: ${r.err}`);
    assert.ok(r.err.includes(MARKER), `${cmd}: ${r.err}`);
  }
  for (const cmd of ['git status', 'git commit-graph write', 'git log -1']) {
    const r = bash(root, cmd);
    assert.equal(r.code, 0, `${cmd}: ${r.err}`);
  }
});

test('refused-folder-not-staged T2: a marker only in the tree, not in the index, does not stop a commit (AC-2)', () => {
  const root = markerRepo({ staged: ['a.txt'] });
  const r = bash(root, 'git commit -m x');
  assert.equal(r.code, 0, r.err);
  assert.equal(r.err, '');
});

test('refused-folder-not-staged T3: a project that has not opted in is not judged, and the commit\'s own project decides (AC-3)', () => {
  const root = markerRepo({ config: 'schema: spec-driven\n' });
  const here = bash(root, 'git commit -m x');
  assert.equal(here.code, 0, here.err);
  const from = bash(gitRepo(), `git -C ${root} commit -m x`);
  assert.equal(from.code, 0, from.err);
});

test('refused-folder-not-staged T4: DEVKIT_BYPASS in the hook env lets the commit through, a command prefix does not (AC-4)', () => {
  const root = markerRepo({ staged: [MARKER] });
  assert.equal(bash(root, 'git commit -m x', undefined, { DEVKIT_BYPASS: '1' }).code, 0);
  assert.equal(bash(root, 'DEVKIT_BYPASS=1 git commit -m x').code, 2);
});

test('refused-folder-not-staged T5: no git repository, or an index that cannot be read, refuses nothing (AC-5)', () => {
  const plain = project({ config: 'schema: devkit-lite\n' });
  const a = bash(plain, 'git commit -m x');
  assert.equal(a.code, 0, a.err);
  const root = markerRepo();
  const b = bash(root, `git -C ${join(root, 'missing')} commit -m x`);
  assert.equal(b.code, 0, b.err);
});

test('refused-folder-not-staged T6: the refusal names every staged marker in one exact ASCII message built from the shared marker folder (AC-1, AC-6)', async () => {
  const root = markerRepo({ staged: [MARKER, MARKER2, 'a.txt'] });
  const r = bash(root, 'git commit -m x');
  assert.equal(r.code, 2);
  assert.equal(r.err, `devkit guard: blocked: a refusal marker is staged: ${MARKER}, ${MARKER2}; a path under .claude/devkit-refused/ is never committed (ADR 0055): unstage it with git restore --staged -- <path>. If you really need it, ask the user to run it.\n`);
  assert.match(r.err, /^[\x00-\x7f]*$/);
  const D = await import('./deliver-check.mjs');
  assert.equal(GUARD.REFUSED_MARKERS, `.claude/${D.REFUSED_DIR}/`);
});

test('refused-folder-not-staged T7: a command that adds a marker and commits is refused, from a subfolder and with -C; adding a normal file passes (AC-7, AC-6)', () => {
  const root = markerRepo({ staged: ['a.txt'] });
  const other = gitRepo();
  for (const [from, cmd] of [
    [root, `git add -f ${MARKER} && git commit -m x`],
    [root, `git add ${MARKER}; git commit -m x`],
    [root, `git add -v -- ${MARKER} && git commit -q -m x`],
    [join(root, 'openspec'), `git add ../${MARKER} && git commit -m x`],
    [other, `git -C ${root} add ${MARKER} && git -C ${root} commit -m x`],
  ]) {
    const r = bash(from, cmd);
    assert.equal(r.code, 2, `${cmd} from ${from}: ${r.err}`);
    assert.ok(r.err.includes(cmd.includes('../') ? `../${MARKER}` : MARKER), `${cmd}: ${r.err}`);
  }
  const first = bash(root, `git add -f ${MARKER} && git commit -m x`);
  assert.equal(first.err, `devkit guard: blocked: a refusal marker is staged by this command: ${MARKER}; a path under .claude/devkit-refused/ is never committed (ADR 0055): stage the files to commit by name, outside .claude/devkit-refused/. If you really need it, ask the user to run it.\n`);
  assert.match(first.err, /^[\x00-\x7f]*$/);
  const ok = bash(root, 'git add a.txt && git commit -m x');
  assert.equal(ok.code, 0, ok.err);
  assert.equal(ok.err, '');
});

test('refused-folder-not-staged T8: adding the marker folder or .claude in a commit command is refused, in any spelling; a sibling path passes (AC-8)', () => {
  const root = markerRepo({ staged: ['a.txt'] });
  put(root, { '.claude/settings.json': '{}\n', '.claude-other': 'x\n' });
  for (const cmd of [
    'git add .claude && git commit -m x',
    'git add .claude/ && git commit -m x',
    'git add -f ./.claude && git commit -m x',
    'git add .claude/devkit-refused && git commit -m x',
    'git add ./.claude/devkit-refused/ && git commit -m x',
  ]) {
    const r = bash(root, cmd);
    assert.equal(r.code, 2, `${cmd}: ${r.err}`);
    assert.ok(r.err.includes('a refusal marker is staged by this command'), `${cmd}: ${r.err}`);
  }
  for (const cmd of ['git add .claude/settings.json && git commit -m x', 'git add .claude-other && git commit -m x']) {
    const r = bash(root, cmd);
    assert.equal(r.code, 0, `${cmd}: ${r.err}`);
    assert.equal(r.err, '');
  }
});

test('refused-folder-not-staged T9: a marker named as a commit pathspec is refused; a marker as an option value or a message is not (AC-9)', () => {
  const root = markerRepo({ staged: ['a.txt'] });
  for (const cmd of [`git commit -m x -- ${MARKER}`, `git commit -m x ${MARKER}`, `git commit -q -m x -- a.txt ${MARKER}`]) {
    const r = bash(root, cmd);
    assert.equal(r.code, 2, `${cmd}: ${r.err}`);
    assert.ok(r.err.includes(MARKER), `${cmd}: ${r.err}`);
  }
  for (const cmd of ['git commit -m x -- a.txt', `git commit -m ${MARKER}`, `git commit -qm ${MARKER}`, `git commit --message ${MARKER}`]) {
    const r = bash(root, cmd);
    assert.equal(r.code, 0, `${cmd}: ${r.err}`);
    assert.equal(r.err, '');
  }
});

test('refused-folder-not-staged T10: git commit -a that would take a tracked marker is refused in every spelling; without a tracked marker it passes (AC-10, AC-6)', () => {
  const tracked = gitRepo({ files: { [MARKER]: 'x\n', 'a.txt': 'a\n' } });
  put(tracked, { 'a.txt': 'b\n' });
  for (const cmd of ['git commit -am x', 'git commit -a -m x', 'git commit --all -m x', 'git commit -qam x']) {
    const r = bash(tracked, cmd);
    assert.equal(r.code, 2, `${cmd}: ${r.err}`);
    assert.ok(r.err.includes(MARKER), `${cmd}: ${r.err}`);
  }
  const first = bash(tracked, 'git commit -am x');
  assert.equal(first.err, `devkit guard: blocked: a refusal marker is staged by git commit -a: ${MARKER}; a path under .claude/devkit-refused/ is never committed (ADR 0055): name the files to commit instead of -a. If you really need it, ask the user to run it.\n`);
  assert.match(first.err, /^[\x00-\x7f]*$/);
  for (const cmd of ['git commit -m x', 'git commit -uall -m x']) {
    const r = bash(tracked, cmd);
    assert.equal(r.code, 0, `${cmd}: ${r.err}`);
    assert.equal(r.err, '');
  }
  const untracked = bash(markerRepo({ staged: ['a.txt'] }), 'git commit -am x');
  assert.equal(untracked.code, 0, untracked.err);
  assert.equal(untracked.err, '');
});

test('refused-folder-not-staged T11: adding a marker without a commit passes, and the next commit reads the index (AC-11, AC-1)', () => {
  const root = markerRepo({ staged: ['a.txt'] });
  for (const cmd of [`git add -f ${MARKER}`, 'git add .claude && git status', `git add -f ${MARKER} && git log -1`]) {
    const r = bash(root, cmd);
    assert.equal(r.code, 0, `${cmd}: ${r.err}`);
    assert.equal(r.err, '');
  }
  gitIn(root, 'add', MARKER);
  const r = bash(root, 'git commit -m x');
  assert.equal(r.code, 2, r.err);
  assert.ok(r.err.includes(MARKER), r.err);
});

test('refused-folder-not-staged T12: a pathspec the guard cannot read passes (the declared limit), a glob under the folder and .claude are refused (AC-12)', () => {
  const root = markerRepo({ staged: ['a.txt'] });
  for (const cmd of [
    `M=${MARKER}; git add $M && git commit -m x`,
    'git add .c* && git commit -m x',
    'git add "$M" && git commit -m x',
    'git add ".claude/devkit-refused/$X" && git commit -m x',
    'git add ".claude/devkit-refused/`id`" && git commit -m x',
    'git add ".claude/devkit-refused/*" && git commit -m x',
    'git add ".claude/devkit-refused/x y" && git commit -m x',
    'git add ".claude/devkit-refused/a;b" && git commit -m x',
    'git add ".claude"/devkit-refused && git commit -m x',
    'git add .claude/"devkit-refused" && git commit -m x',
  ]) {
    const r = bash(root, cmd);
    assert.equal(r.code, 0, `${cmd}: ${r.err}`);
    assert.equal(r.err, '');
  }
  for (const [cmd, path] of [['git add .claude/devkit-refused/* && git commit -m x', '.claude/devkit-refused/*'], ['git add .claude && git commit -m x', '.claude']]) {
    const r = bash(root, cmd);
    assert.equal(r.code, 2, `${cmd}: ${r.err}`);
    assert.ok(r.err.includes(path), `${cmd}: ${r.err}`);
  }
});

test('refused-folder-not-staged T13: a directory that does not exist refuses nothing, for an add or a commit -a (AC-5)', () => {
  const root = markerRepo({ staged: ['a.txt'] });
  for (const cmd of [`git -C ${join(root, 'missing')} add .claude && git commit -m x`, `git -C ${join(root, 'missing')} commit -am x`]) {
    const r = bash(root, cmd);
    assert.equal(r.code, 0, `${cmd}: ${r.err}`);
    assert.equal(r.err, '');
  }
});

test('refused-folder-not-staged T14: a plainly quoted pathspec is read as its content; other quoted text stays blanked (AC-13, AC-6)', () => {
  const root = markerRepo({ staged: ['a.txt'] });
  const first = bash(root, 'git add ".claude" && git commit -m x');
  assert.equal(first.code, 2, first.err);
  assert.equal(first.err, `devkit guard: blocked: a refusal marker is staged by this command: .claude; a path under .claude/devkit-refused/ is never committed (ADR 0055): stage the files to commit by name, outside .claude/devkit-refused/. If you really need it, ask the user to run it.\n`);
  assert.match(first.err, /^[\x00-\x7f]*$/);
  for (const cmd of [`git add '${MARKER}' && git commit -m x`, `git add -f "${MARKER}"; git commit -m x`, `git commit -m x -- "${MARKER}"`, `git commit -m "x" '${MARKER}'`]) {
    const r = bash(root, cmd);
    assert.equal(r.code, 2, `${cmd}: ${r.err}`);
    assert.ok(r.err.includes(MARKER), `${cmd}: ${r.err}`);
  }
  for (const cmd of ['git add "a.txt" && git commit -m x', 'git commit -m ".claude"', `git commit -m '${MARKER}'`, 'git add "$M" && git commit -m x']) {
    const r = bash(root, cmd);
    assert.equal(r.code, 0, `${cmd}: ${r.err}`);
    assert.equal(r.err, '');
  }
  assert.equal(GUARD.plainQuotesKept('git add ".claude" && echo "a b"'), 'git add .claude && echo ""\n');
  assert.equal(GUARD.plainQuotesKept('echo "x \'y\' z"'), 'echo ""\n');
});

// ---------------------------------------------------------------- CI

const CI_TASKS = '## 1. First\n- [x] 1.1 code\n- [x] 1.2 Gate: `node -e 0` green\n';
// A committed devkit change `feat` (readiness APPROVED) on branch ship/feat.
function ciRepo() {
  const root = gitRepo({
    config: 'schema: devkit\n',
    changes: { feat: { '.openspec.yaml': 'schema: devkit\n', 'readiness.md': '## 1. Decision\n- Status: APPROVED\n', 'proposal.md': '## Acceptance criteria\n- AC-1: x\n', 'tasks.md': CI_TASKS } },
    files: { 'src/a.ts': 'a\n' },
  });
  gitIn(root, 'switch', '-q', '-c', 'ship/feat');
  return root;
}
const proveHead = (root) => {
  const sha = gitIn(root, 'rev-parse', 'HEAD');
  put(root, {
    'openspec/changes/feat/reviews/code-quality-reviewer.md': `Verdict: approved\nCommit: ${sha}\n`,
    'openspec/changes/feat/reviews/test-coverage-reviewer.md': `Verdict: approved\nCommit: ${sha}\n`,
    'openspec/changes/feat/evidence.md': `Commit: ${sha}\n\n# Evidence\n| 1.2 | \`node -e 0\` | pass: ok |\n| AC-1 | test | pass: t |\n`,
  });
  commitAll(root, 'prove');
};

test('ci mode runs the devkit-reviews check: current reviews and evidence pass, a later product commit makes them stale, bypass is ignored (AC-5)', () => {
  const root = ciRepo();
  const ci = (env = {}, script = guard) => spawnSync('node', [script, 'ci'], { cwd: root, encoding: 'utf8', env: { ...process.env, ...clean, ...env } });
  assert.equal(ci().status, 1, 'no reviews yet');
  proveHead(root);
  const ok = ci();
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /^devkit-reviews: feat \(schema devkit, head [0-9a-f]{7}\)$/m);
  assert.match(ok.stdout, /^pass$/m);
  assert.equal(ci({ DEVKIT_BYPASS: '1' }).status, 0);
  put(root, { 'src/a.ts': 'changed\n' });
  commitAll(root, 'later product commit');
  for (const env of [{}, { DEVKIT_BYPASS: '1' }]) {
    const stale = ci(env);
    assert.equal(stale.status, 1, 'verdicts are all approved, but the reviews are stale');
    assert.match(stale.stdout, /stale code-quality-reviewer/);
  }
  put(root, { 'openspec/changes/feat/readiness.md': '- Status: BLOCKED\n' });
  assert.equal(ci({ DEVKIT_BYPASS: '1' }).status, 1);
});

test('ci mode: a repository without openspec/ passes with a note, so the devkit-reviews job never breaks a repo that has not adopted OpenSpec (R-3)', () => {
  const dir = tmpFolder('devkit-plain-');
  gitIn(dir, 'init', '-q', '-b', 'main');
  for (const script of [guard, join(dirname(guard), 'deliver-check.mjs')]) {
    const r = spawnSync('node', [script, ...(script === guard ? ['ci'] : ['--ci'])], { cwd: dir, encoding: 'utf8', env: { ...process.env, ...clean } });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /no openspec\/ folder; nothing to check/);
  }
});

test('ci mode: guard.mjs alone fails closed naming deliver-check.mjs; a symlinked guard.mjs works (design D3)', () => {
  const root = ciRepo();
  proveHead(root);
  const lone = join(tmpFolder('devkit-lone-'), 'guard.mjs');
  cpSync(guard, lone);
  const r = spawnSync('node', [lone, 'ci'], { cwd: root, encoding: 'utf8', env: { ...process.env, ...clean } });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /devkit ci: guard\.mjs ci needs deliver-check\.mjs and merge-setup\.mjs in the same folder \(download all three; see docs\/openspec-flow\.md#ci\)/);
  const link = join(tmpFolder('devkit-cilink-'), 'guard.mjs');
  symlinkSync(guard, link);
  const ok = spawnSync('node', [link, 'ci'], { cwd: root, encoding: 'utf8', env: { ...process.env, ...clean } });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /^pass$/m);
});

test('ci mode passes its arguments on: --json prints the deliver-check report', () => {
  const root = ciRepo();
  proveHead(root);
  const r = spawnSync('node', [guard, 'ci', '--json'], { cwd: root, encoding: 'utf8', env: { ...process.env, ...clean } });
  assert.equal(r.status, 0);
  assert.deepEqual([JSON.parse(r.stdout).mode, JSON.parse(r.stdout).pass], ['ci', true]);
});

// ---------------------------------------------------------------- roadmap

const session = (root, env) => run('session', { cwd: root }, env);
const ROADMAP = `# Roadmap

## Round 1: auth
- [x] auth-scopes

## Round 2: exports
- [x] export-csv-base
- [ ] add-csv-export (after: auth-scopes, export-csv-base)
- [ ] export-audit-log
- [ ] export-pdf (after: export-audit-log)
- [ ] export-json

## Round 3: later
- [ ] something-else
`;

test('readRoadmap parses rounds, ticks and dependencies, skipping junk', () => {
  const root = repo({ roadmap: '# R\nintro text\n- [ ] orphan-before-any-round\n## Round A\n- [X] a\n- [ ] b (after: a)\nnot a line\n- [ ]\n* [ ] c\n' });
  assert.deepEqual(readRoadmap(root), [{ title: 'Round A', items: [
    { id: 'a', done: true, after: [], text: '', notes: '' },
    { id: 'b', done: false, after: ['a'], text: '', notes: '' },
    { id: 'c', done: false, after: [], text: '', notes: '' },
  ] }]);
  assert.equal(readRoadmap(repo()), null, 'no roadmap file');
});

test('session prints the current round with one state per pending change (AC-1)', () => {
  const root = repo({ roadmap: ROADMAP, changes: { 'export-audit-log': lite }, archived: ['export-json'] });
  const { code, out } = session(root);
  assert.equal(code, 0);
  assert.match(out, /Roadmap: Round 2: exports \(1\/5 done\)/);
  assert.match(out, /add-csv-export: not started/);
  assert.match(out, /export-audit-log: open/);
  assert.match(out, /export-pdf: waiting on export-audit-log/);
  assert.match(out, /export-json: archived, tick it/);
  assert.doesNotMatch(out, /something-else|auth-scopes:/, 'only the current round, only pending lines');
});

test('a pending change waiting on a dependency is reported as waiting, even if open', () => {
  const root = repo({ roadmap: '## R\n- [ ] a\n- [ ] b (after: a)\n', changes: { a: lite, b: lite } });
  const { out } = session(root, { DEVKIT_CHANGE: 'b' });
  assert.match(out, /b: waiting on a/);
  assert.match(out, /a: open/);
});

test('roadmap is printed with no change, one change, or several (AC-1)', () => {
  const rm = '## Only\n- [ ] x\n';
  assert.match(session(repo({ roadmap: rm })).out, /Roadmap: Only \(0\/1 done\)/);
  assert.match(session(repo({ roadmap: rm, changes: { x: lite } })).out, /Active OpenSpec change: x[\s\S]*Roadmap: Only/);
  const several = session(repo({ roadmap: rm, changes: { x: lite, y: lite } })).out;
  assert.match(several, /Open OpenSpec changes: x, y/);
  assert.match(several, /Roadmap: Only/);
});

test('without a roadmap the session output is unchanged; all ticked adds one line (AC-2)', () => {
  const root = repo({ changes: { x: lite } });
  const before = session(root).out;
  assert.doesNotMatch(before, /Roadmap/);
  writeFileSync(join(root, 'openspec', 'roadmap.md'), '## A\n- [x] x\n## B\n- [x] y\n');
  assert.equal(session(root).out, `${before}[devkit] Roadmap: all rounds done.\n`);
  assert.equal(session(repo()).out, '', 'no change, no roadmap: silent');
});

test('the roadmap never blocks and never breaks the hook (AC-3)', () => {
  for (const roadmap of [undefined, ROADMAP, '', 'garbage\n- [ ] (after: )\n## \n- [ ] x (after: nope, )\n', '\u0000\u00ff## ]]\n']) {
    const root = repo({ roadmap, changes: { feat: { ...devkit } } });
    assert.equal(session(root).code, 0, `session with ${JSON.stringify(roadmap)}`);
    assert.equal(edit(root, 'src/a.ts', 'tdd-implementer').code, 2, 'code still gated by readiness');
    assert.equal(edit(root, 'openspec/roadmap.md').code, 0, 'roadmap stays editable');
    assert.equal(bash(root, 'git push --force').code, 2);
    assert.equal(bash(root, 'git status').code, 0);
    const ci = spawnSync('node', [guard, 'ci'], { cwd: root, encoding: 'utf8', env: { ...process.env, ...clean } }).status;
    assert.equal(ci, 1, 'ci verdict unchanged');
  }
});

test('archived means the exact id after the date prefix, never a suffix match', () => {
  const root = repo({ roadmap: '## R\n- [ ] csv-export\n- [ ] json\n- [ ] add-csv-export\n', archived: ['add-csv-export', 'big-json'] });
  mkdirSync(join(root, 'openspec', 'changes', 'archive', 'json'), { recursive: true });
  const { out } = session(root);
  assert.match(out, /csv-export: not started/);
  assert.match(out, /json: not started/, 'undated archive folder is not an archive');
  assert.match(out, /add-csv-export: archived, tick it/);
});

test('an unreadable roadmap prints nothing and keeps the change report', () => {
  const root = repo({ changes: { x: lite } });
  mkdirSync(join(root, 'openspec', 'roadmap.md'));
  const r = session(root);
  assert.equal(r.code, 0);
  assert.match(r.out, /Active OpenSpec change: x/);
  assert.doesNotMatch(r.out, /Roadmap/);
});

// ---------------------------------------------------------------- direct execution (ship-modes D3)

test('guard run through a symlinked path still gates code (exit 2)', () => {
  const root = repo({ changes: { feat: { ...approved } } });
  const link = join(tmpFolder('devkit-link-'), 'guard.mjs');
  symlinkSync(guard, link);
  const input = { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, 'src/a.ts') } };
  const r = spawnSync('node', [link, 'edit'], { cwd: root, input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...clean } });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /tdd-implementer/);
});

test('importing guard.mjs runs no mode: no exit, no output, even with DEVKIT_BYPASS=1 and argv ci', () => {
  const dir = tmpFolder('devkit-import-');
  const script = join(dir, 'importer.mjs');
  writeFileSync(script, "await import(process.env.GUARD_URL);\nconsole.log('alive');\n");
  const r = spawnSync('node', [script, 'ci'], { cwd: dir, encoding: 'utf8',
    env: { ...process.env, ...clean, DEVKIT_BYPASS: '1', GUARD_URL: pathToFileURL(guard).href } });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, 'alive\n');
  assert.equal(r.stderr, '');
});

test('guard exports findRoot, changeSchema and changeDir', () => {
  const root = repo({ changes: { feat: { ...lite } } });
  assert.equal(findRoot(join(root, 'openspec', 'changes')), root);
  assert.equal(changeSchema(root, 'feat'), 'devkit-lite');
  assert.equal(changeDir(root, 'feat'), join(root, 'openspec', 'changes', 'feat'));
});

// ---------------------------------------------------------------- the archive branch (archive-after-merge D2)

test('archiveBranchChange: chore/archive-<x> names x while x is active or archived, an exact suffix only', () => {
  const root = repo({ changes: { x: devkit, merge: devkit }, archived: ['old'] });
  assert.equal(archiveBranchChange(root, 'chore/archive-x'), 'x');
  assert.equal(archiveBranchChange(root, 'chore/archive-old'), 'old', 'archived: the id after the date prefix');
  assert.equal(archiveBranchChange(root, 'chore/archive-ol'), null, 'not a suffix match');
  assert.equal(archiveBranchChange(root, 'chore/archive-y'), null, 'unknown change');
  assert.equal(archiveBranchChange(root, 'archive-x'), null, 'only the chore/ form');
  assert.equal(archiveBranchChange(root, 'feat/x'), null);
  assert.equal(archiveBranchChange(root, ''), null);
  const dated = repo({ archived: ['xx'] });
  assert.equal(archiveBranchChange(dated, 'chore/archive-x'), null, 'archive/2026-01-01-xx is not x');
});

test('resolveChange on an archive branch: the change while active, null once it moved, never another change', () => {
  const active = repo({ changes: { x: devkit, merge: devkit } });
  assert.deepEqual(resolveChange(active, {}, 'chore/archive-x'), { name: 'x' });
  const moved = repo({ changes: { merge: devkit }, archived: ['x'] });
  assert.equal(resolveChange(moved, {}, 'chore/archive-x'), null, 'no only-open-change fallback');
  const contained = repo({ changes: { merge: devkit, other: devkit }, archived: ['auto-merge'] });
  assert.equal(resolveChange(contained, {}, 'chore/archive-auto-merge'), null, 'no contained-name rule');
  const unknown = repo({ changes: { only: devkit } });
  assert.deepEqual(resolveChange(unknown, {}, 'chore/archive-y'), { name: 'only' }, 'unknown y resolves as today');
  assert.equal(resolveChange(moved, { DEVKIT_CHANGE: 'merge' }, 'chore/archive-x').name, 'merge', 'DEVKIT_CHANGE wins');
});

test('hooks on an archive branch: another open change gates neither gh pr create nor product edits (AC-7)', () => {
  const root = repo({ branch: 'chore/archive-x', changes: { merge: approved }, archived: ['x'] });
  assert.equal(bash(root, 'gh pr create --title t --body b').code, 0, 'merge is unreviewed but not selected');
  assert.equal(edit(root, 'CONTRIBUTING.md').code, 0, 'merge readiness does not gate product files here');
  assert.equal(edit(root, 'src/a.ts').code, 0);
});

test('before the move, the archive branch still gates its change: product code to tdd-implementer, gh pr create to reviews (AC-7)', () => {
  const root = repo({ branch: 'chore/archive-x', changes: { x: approved } });
  assert.equal(edit(root, 'src/a.ts').code, 2, 'main session cannot write code');
  assert.equal(edit(root, 'src/a.ts', 'tdd-implementer').code, 0);
  assert.equal(bash(root, 'gh pr create --title t --body b').code, 2, 'the archive PR goes through gh pr create, not around it');
});

test('ADR 0003 exists with Status: accepted, ADR 0002 points to it and has no "until round 3", and the places that list ADRs name it (3.6, 3.7, AC-8)', () => {
  const root = join(here, '..', '..', '..');
  const read = (...p) => readFileSync(join(root, ...p), 'utf8');
  const adr = join(root, 'docs', 'adr', '0003-auto-merge-the-archive-pr.md');
  assert.ok(existsSync(adr), 'ADR 0003 file');
  const body = readFileSync(adr, 'utf8');
  assert.match(body, /^- Status: accepted$/m);
  assert.match(body, /^# ADR 0003: Auto-merge the archive PR/m);
  for (const h of ['## Context', '## Decision', '## Consequences', '### Review trigger', '## Alternatives considered']) assert.ok(body.includes(h), h);
  for (const f of [['README.md'], ['docs', 'openspec-flow.md'], ['openspec', 'config.yaml'], ['CONTRIBUTING.md']]) {
    assert.match(read(...f), /0003/, `${f.join('/')} names ADR 0003`);
  }
  assert.match(read('openspec', 'config.yaml'), /0003 auto-merge the archive PR/);
  assert.match(read('docs', 'openspec-flow.md'), /adr\/0003-auto-merge-the-archive-pr\.md/);
  assert.doesNotMatch(body, /gates nothing|outside `openspec\/`/, 'ADR 0003 describes the archive-PR check as it is');
  assert.match(body, /`devkit-reviews --ci` checks archive PRs/);
  assert.match(body, /`openspec\/changes\/\*\*`, `openspec\/roadmap\.md`/);
  const adr2 = read('docs', 'adr', '0002-merge-without-the-owner-opt-in.md');
  assert.doesNotMatch(adr2, /until round 3/);
  assert.match(adr2, /0003-auto-merge-the-archive-pr\.md/);
  assert.match(adr2, /^- Status: accepted$/m);
});

// ---------------------------------------------------------------- opt-in (ADR 0004)

// A project whose openspec/config.yaml says `configText` (null: no config.yaml).
function project({ config, changes = {}, roadmap, base } = {}) {
  const root = base || tmpFolder('devkit-optin-');
  mkdirSync(join(root, 'openspec', 'changes', 'archive'), { recursive: true });
  if (config !== null && config !== undefined) writeFileSync(join(root, 'openspec', 'config.yaml'), config);
  for (const [name, files] of Object.entries(changes)) {
    const dir = join(root, 'openspec', 'changes', name);
    mkdirSync(dir, { recursive: true });
    for (const [f, body] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, f)), { recursive: true });
      writeFileSync(join(dir, f), body);
    }
  }
  if (roadmap !== undefined) writeFileSync(join(root, 'openspec', 'roadmap.md'), roadmap);
  return root;
}

const specDriven = { '.openspec.yaml': 'schema: spec-driven\n' };
const pending = '## Round 1\n- [ ] x\n';
const silent = (r, what) => {
  assert.equal(r.code, 0, `${what}: exit 0 (${r.err})`);
  assert.equal(r.out, '', `${what}: no stdout`);
  assert.equal(r.err, '', `${what}: no stderr`);
};
const noGitHere = () => tmpFolder('devkit-nogit-');
const hookCases = (root) => {
  const out = [];
  for (const c of ['git push --force', 'git push -f origin x', 'git reset --hard HEAD~1', 'git add -A', 'gh pr merge 3 --admin', 'gh pr create --title t --body b']) {
    out.push([`bash ${c}`, bash(root, c)]);
  }
  out.push(['edit src/a.ts', edit(root, 'src/a.ts')]);
  out.push(['session', session(root)]);
  return out;
};

test('not opted in: a folder with no openspec/ and a spec-driven repo are silent in every mode (AC-1)', () => {
  const plain = noGitHere();
  for (const [what, r] of hookCases(plain)) silent(r, `no openspec: ${what}`);
  const sd = project({ config: 'schema: spec-driven\n', changes: { x: specDriven }, roadmap: pending });
  for (const [what, r] of hookCases(sd)) silent(r, `spec-driven: ${what}`);
});

test('not opted in: no config.yaml, a custom schema name, and a comment-only devkit are silent (AC-1)', () => {
  for (const [label, config] of [['no config.yaml', null], ['schema: devkit-lite-custom', 'schema: devkit-lite-custom\n'], ['comment only', '# schema: devkit\n']]) {
    const root = project({ config, changes: { x: specDriven }, roadmap: pending });
    for (const [what, r] of hookCases(root)) silent(r, `${label}: ${what}`);
  }
});

test('spec-driven: the main session writes the gate files and opens a PR; session prints no [devkit] line (AC-2)', () => {
  const root = project({ config: 'schema: spec-driven\n', changes: { x: specDriven }, roadmap: pending });
  for (const f of ['openspec/changes/x/readiness.md', 'openspec/changes/x/evidence.md', 'openspec/changes/x/reviews/code-quality-reviewer.md']) {
    assert.equal(edit(root, f).code, 0, f);
  }
  assert.equal(bash(root, 'gh pr create --title t --body b').code, 0);
  assert.doesNotMatch(session(root).out, /\[devkit\]/);
});

test('opted in with a quoted schema and a change on another schema: still gated (AC-3)', () => {
  const root = project({ config: 'schema: "devkit-lite"\n', changes: { x: { '.openspec.yaml': 'schema: representante-digital\n' } } });
  const f = bash(root, 'git push --force');
  assert.equal(f.code, 2);
  assert.match(f.err, /force push/);
  assert.equal(bash(root, 'gh pr create --title t --body b').code, 2, 'no reviews');
  assert.match(session(root).out, /\[devkit\]/);
});

test('opted in: a subdirectory cwd is gated, and so is a repo with no active change (AC-3)', () => {
  const root = project({ config: 'schema: devkit\n', changes: { x: devkit } });
  const deep = join(root, 'src', 'deep');
  mkdirSync(deep, { recursive: true });
  assert.equal(run('bash', { cwd: deep, tool_input: { command: 'git reset --hard' } }).code, 2);
  assert.equal(run('edit', { cwd: deep, tool_input: { file_path: join(root, 'openspec/changes/x/readiness.md') } }).code, 2);
  const none = project({ config: 'schema: devkit-lite\n' });
  assert.equal(bash(none, 'git push --force').code, 2, 'destructive git refused with no active change');
  assert.equal(edit(none, 'src/a.ts').code, 0, 'nothing else is gated');
});

test('a nested checkout with its own spec-driven config is judged by its own config, not the outer repo (AC-3)', () => {
  const outer = project({ config: 'schema: devkit\n', changes: { x: devkit } });
  const inner = project({ config: 'schema: spec-driven\n', changes: { w: specDriven }, base: join(outer, '.claude', 'worktrees', 'w') });
  for (const [what, r] of hookCases(inner)) silent(r, `nested: ${what}`);
  assert.equal(bash(outer, 'git push --force').code, 2, 'the outer repo is still gated');
});

test('optedIn and projectSchema read the config.yaml next to openspec/changes (D2, D3)', () => {
  assert.deepEqual(DEVKIT_SCHEMAS, ['devkit', 'devkit-lite']);
  const cases = [
    ['schema: devkit\n', 'devkit', true], ['schema: devkit-lite\n', 'devkit-lite', true],
    ['schema: "devkit-lite"\n', 'devkit-lite', true], ["schema: 'devkit'\n", 'devkit', true],
    ['schema: spec-driven\n', 'spec-driven', false], ['schema: devkit-lite-custom\n', 'devkit-lite-custom', false],
    ['# schema: devkit\n', null, false], ['context: x\n', null, false], [null, null, false],
  ];
  for (const [config, schema, on] of cases) {
    const root = project({ config });
    assert.equal(projectSchema(root), schema, `projectSchema(${JSON.stringify(config)})`);
    assert.equal(optedIn(root), on, `optedIn(${JSON.stringify(config)})`);
  }
  assert.equal(optedIn(project({ config: 'schema: spec-driven\n', changes: { x: devkit } })), false, 'a change schema does not opt in');
});

test('DEVKIT_BYPASS and ci keep their meaning in an opted-in project (D3)', () => {
  const root = project({ config: 'schema: devkit\n' });
  assert.equal(bash(root, 'git push --force', undefined, { DEVKIT_BYPASS: '1' }).code, 0);
});

test('ADR 0004 exists with its sections and the places that list ADRs name it (1.6)', () => {
  const root = join(here, '..', '..', '..');
  const read = (...p) => readFileSync(join(root, ...p), 'utf8');
  const adr = join(root, 'docs', 'adr', '0004-devkit-per-project.md');
  assert.ok(existsSync(adr), 'ADR 0004 file');
  const body = readFileSync(adr, 'utf8');
  assert.match(body, /^- Status: (accepted|proposed)$/m);
  assert.match(body, /^# ADR 0004: devkit is opt-in per project/m);
  for (const h of ['## Context', '## Decision', '## Consequences', '### Review trigger', '## Alternatives considered']) assert.ok(body.includes(h), h);
  for (const f of [['README.md'], ['docs', 'openspec-flow.md'], ['openspec', 'config.yaml'], ['CONTRIBUTING.md']]) {
    assert.match(read(...f), /0004/, `${f.join('/')} names ADR 0004`);
  }
  assert.match(read('openspec', 'config.yaml'), /0004 devkit per project/);
  assert.match(read('docs', 'openspec-flow.md'), /adr\/0004-devkit-per-project\.md/);
  assert.match(read('README.md'), /in projects that opted in/);
});

test('the hook docs say where the hooks act (1.7)', () => {
  const root = join(here, '..', '..', '..');
  const read = (...p) => readFileSync(join(root, ...p), 'utf8');
  const flow = read('docs', 'openspec-flow.md');
  assert.match(flow, /Where the hooks act/);
  assert.match(flow, /renamed schema[^\n]*hooks|hooks[^\n]*renamed schema/i);
  assert.match(read('plugins', 'openspec', 'README.md'), /openspec\/config\.yaml/);
  assert.match(read('plugins', 'openspec', 'hooks', 'hooks.json'), /opted-in|opted in/);
});

test('setup skill: the Setup section teaches the per-project opt-in (2.4)', () => {
  const root = join(here, '..', '..', '..');
  const md = readFileSync(join(root, 'plugins', 'openspec', 'skills', 'devkit', 'SKILL.md'), 'utf8');
  const from = md.indexOf('\n## Setup\n');
  assert.ok(from >= 0, 'the devkit skill has a Setup section');
  const skill = md.slice(from, md.indexOf('\n## ', from + 1));
  assert.match(skill, /scripts\/project-settings\.mjs/);
  assert.match(skill, /--user/);
  assert.match(skill, /\.claude\/settings\.json/);
  assert.doesNotMatch(skill, /\/plugin install/);
  for (const line of skill.split('\n').filter((l) => /install-schemas\.sh/.test(l) && /bash /.test(l))) {
    assert.match(line, /install-schemas\.sh (<project-root>|--user)/, `install-schemas.sh call needs an argument: ${line}`);
  }
  const never = md.slice(md.indexOf('## Never'));
  assert.match(never, /user scope/);
  assert.match(never, /~\/\.claude/);
});

test('this repository opts in through .claude/settings.json (2.5, ADR 0004)', () => {
  const root = join(here, '..', '..', '..');
  const file = join(root, '.claude', 'settings.json');
  assert.ok(existsSync(file), '.claude/settings.json exists');
  const s = JSON.parse(readFileSync(file, 'utf8'));
  assert.deepEqual(s.extraKnownMarketplaces.devkit.source, { source: 'github', repo: 'chacal88/devkit' });
  assert.equal(s.enabledPlugins['devkit-core@devkit'], true);
  assert.equal(s.enabledPlugins['devkit-openspec@devkit'], true);
  const script = join(root, 'plugins', 'openspec', 'skills', 'devkit', 'scripts', 'project-settings.mjs');
  const r = spawnSync('node', [script, root, '--dry-run'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /file: unchanged /);
});

// --- 3.1: the install-scope lint in scripts/check.py (D8) ---
const checkPy = join(here, '..', '..', '..', 'scripts', 'check.py');

function lintRoot(files) {
  const root = tmpFolder('devkit-lint-');
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), body);
  }
  return root;
}

function lint(files) {
  const r = spawnSync('python3', [checkPy, '--root', lintRoot(files)], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('install-scope lint: a user-scope install passes only in the migration doc', () => {
  const line = 'claude plugin install devkit-core@devkit --scope user\n';
  assert.equal(lint({ 'docs/migrate-to-project-scope.md': line }).code, 0);
  const r = lint({ 'README.md': line });
  assert.equal(r.code, 1);
  assert.match(r.out, /README\.md:1: plugin install must use --scope project/);
});

test('install-scope lint: the migration doc itself needs --scope user', () => {
  const r = lint({ 'docs/migrate-to-project-scope.md': 'claude plugin install devkit-core@devkit --scope project\n' });
  assert.equal(r.code, 1);
  assert.match(r.out, /docs\/migrate-to-project-scope\.md:1:/);
});

test('install-scope lint: /plugin install and no scope fail, --scope project passes, fenced blocks count', () => {
  assert.equal(lint({ 'README.md': 'text\n\n```text\n/plugin install devkit-core@devkit\n```\n' }).code, 1);
  assert.match(lint({ 'README.md': 'a\nb\n```bash\nclaude plugin install devkit-core@devkit\n```\n' }).out, /README\.md:4:/);
  assert.equal(lint({ 'README.md': 'claude plugin install devkit-core@devkit --scope project\n' }).code, 0);
  assert.equal(lint({ 'README.md': 'claude plugin install devkit-core@devkit --scope local\n' }).code, 1);
});

test('install-scope lint: change folders, worktrees, generated skills and commands are ignored', () => {
  const bad = '/plugin install devkit-core@devkit\n';
  const r = lint({
    'openspec/changes/x/notes.md': bad,
    '.claude/worktrees/w/README.md': bad,
    '.claude/skills/s/SKILL.md': bad,
    '.claude/commands/c/cmd.md': bad,
  });
  assert.equal(r.code, 0, r.out);
});

test('changelog lint: the marketplace version needs a "## <version>" heading in CHANGELOG.md', () => {
  const market = JSON.stringify({ metadata: { version: '1.2.3' }, plugins: [] });
  const r = lint({ '.claude-plugin/marketplace.json': market, 'CHANGELOG.md': '# Changelog\n\n## 1.2.2\n' });
  assert.equal(r.code, 1);
  assert.match(r.out, /CHANGELOG\.md: no "## 1\.2\.3" entry for marketplace version 1\.2\.3/);
  const ok = lint({ '.claude-plugin/marketplace.json': market, 'CHANGELOG.md': '# Changelog\n\n## 1.2.3 \u2014 x\n' });
  assert.equal(ok.code, 0, ok.out);
});

test('language lint: a pt-BR marker inside backticks or a fenced block is a quotation; outside them it is refused, with the line number kept', () => {
  assert.equal(lint({ 'docs/x.md': 'The pane says `n\u00e3o` here\n' }).code, 0);
  assert.equal(lint({ 'docs/x.md': 'text\n\n```text\nvoc\u00ea tamb\u00e9m\n```\n' }).code, 0);
  const r = lint({ 'docs/x.md': 'this is n\u00e3o English\n' });
  assert.equal(r.code, 1);
  assert.match(r.out, /docs\/x\.md:1: non-English text/);
  const after = lint({ 'docs/x.md': '```text\nvoc\u00ea\n```\nthis is n\u00e3o English\n' });
  assert.equal(after.code, 1);
  assert.match(after.out, /docs\/x\.md:4: non-English text/);
});

// --- scripts/check.py: the panel's copies of the checkers' grammar (coordination-cleanup D-8, D-13 G-10 to G-13) ---
// Invariant: a copy in plugins/panel/hooks/grammar.ts that differs from the checker it names, or a checker that is gone, is a named problem.
const PARITY_GRAMMAR = 'plugins/panel/hooks/grammar.ts';
const PARITY_DELIVER = 'plugins/openspec/hooks/deliver-check.mjs';
const PARITY_GUARD = 'plugins/openspec/hooks/guard.mjs';
const PARITY_ANCHOR = 'export function locateChange(root, id) {';
// The repository's own three files, each replaced by `edits[file](text)` or left out when `edits[file]` is null.
function parityTree(edits = {}) {
  const files = {};
  for (const f of [PARITY_GRAMMAR, PARITY_DELIVER, PARITY_GUARD]) {
    if (edits[f] === null) continue;
    const text = readFileSync(join(here, '..', '..', '..', f), 'utf8');
    files[f] = edits[f] ? edits[f](text) : text;
    if (edits[f]) assert.notEqual(files[f], text, `the edit of ${f} changes it`);
  }
  return files;
}
function parityProblem(edits, expected) {
  const r = lint(parityTree(edits));
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, expected);
  return r;
}

test('check.py panel parity: the repository\'s own grammar.ts, deliver-check.mjs and guard.mjs give no problem', () => {
  const r = lint(parityTree());
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /grammar\.ts/);
});

test('check.py panel parity: a changed SECTION_RE is a problem', () => {
  parityProblem({ [PARITY_GRAMMAR]: (t) => t.replace(/^export const SECTION_RE = .*$/m, 'export const SECTION_RE = /^##$/') },
    /grammar\.ts: copy of SECTION_RE differs from plugins\/openspec\/hooks\/deliver-check\.mjs/);
});

test('check.py panel parity: a grammar.ts without TASK_RE is a problem', () => {
  parityProblem({ [PARITY_GRAMMAR]: (t) => t.replace(/^export const TASK_RE = .*\n/m, '') }, /grammar\.ts: no `export const TASK_RE = /);
});

test('check.py panel parity: a CHANGE_ID_RE that differs from guard.mjs is a problem', () => {
  parityProblem({ [PARITY_GRAMMAR]: (t) => t.replace(/^export const CHANGE_ID_RE = .*$/m, 'export const CHANGE_ID_RE = /^[a-z]+$/') },
    /grammar\.ts: copy of CHANGE_ID_RE differs from plugins\/openspec\/hooks\/guard\.mjs/);
});

test('check.py panel parity: a missing guard.mjs is a CHANGE_ID_RE problem', () => {
  parityProblem({ [PARITY_GUARD]: null }, /grammar\.ts: guard\.mjs not found to compare CHANGE_ID_RE with/);
});

test('check.py panel parity: a name grammar.ts adds to NOT_IDS is a problem', () => {
  parityProblem({ [PARITY_GRAMMAR]: (t) => t.replace("'..', 'archive']", "'..', 'archive', 'x']") },
    /grammar\.ts: copy of NOT_IDS differs from plugins\/openspec\/hooks\/deliver-check\.mjs#locateChange/);
});

test('check.py panel parity: a name locateChange changes is a NOT_IDS problem', () => {
  parityProblem({ [PARITY_DELIVER]: (t) => t.replace("id === '..' || id === 'archive') return null;", "id === '..' || id === 'archived') return null;") },
    /grammar\.ts: copy of NOT_IDS differs from plugins\/openspec\/hooks\/deliver-check\.mjs#locateChange/);
});

test('check.py panel parity: a deliver-check.mjs without the locateChange anchor is a NOT_IDS problem', () => {
  parityProblem({ [PARITY_DELIVER]: (t) => t.replace(PARITY_ANCHOR, 'export function locateChange(root, name) {') },
    /grammar\.ts: no `export function locateChange\(root, id\) \{` anchor in plugins\/openspec\/hooks\/deliver-check\.mjs to compare NOT_IDS with/);
});

test('check.py panel parity: a deliver-check.mjs that ends at the locateChange anchor is a NOT_IDS problem, named', () => {
  // V1: the anchor is the last line, no line break after it. V2: one final line break and nothing else. V3: two line breaks and nothing else. V4: a line break and a line of spaces, nothing else.
  const cut = (t) => t.slice(0, t.indexOf(PARITY_ANCHOR) + PARITY_ANCHOR.length);
  const named = /grammar\.ts: no rule line after the `export function locateChange\(root, id\) \{` anchor in plugins\/openspec\/hooks\/deliver-check\.mjs to compare NOT_IDS with/;
  for (const edit of [cut, (t) => cut(t) + '\n', (t) => cut(t) + '\n\n', (t) => cut(t) + '\n   ']) {
    const r = parityProblem({ [PARITY_DELIVER]: edit }, named);
    assert.doesNotMatch(r.out, /Traceback/);
    assert.doesNotMatch(r.out, /IndexError/);
  }
});

test('check.py panel parity: a grammar.ts without NOT_IDS is a problem', () => {
  parityProblem({ [PARITY_GRAMMAR]: (t) => t.replace(/^export const NOT_IDS.*\n/m, '') }, /grammar\.ts: no `export const NOT_IDS = \[\.\.\.\]` list/);
});

test('check.py panel parity: a missing deliver-check.mjs is a NOT_IDS problem, named', () => {
  parityProblem({ [PARITY_DELIVER]: null }, /grammar\.ts: deliver-check\.mjs not found to compare NOT_IDS with/);
});

test('check.py panel parity: a tree with no grammar.ts gives no problem', () => {
  const r = lint(parityTree({ [PARITY_GRAMMAR]: null }));
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /grammar\.ts/);
});

// --- 3.1 docs: why per project, and the link to the migration doc ---
test('README and getting-started say the packs load only in the projects that chose them and link the migration doc (3.1)', () => {
  const root = join(here, '..', '..', '..');
  for (const f of [['README.md'], ['docs', 'getting-started.md']]) {
    const body = readFileSync(join(root, ...f), 'utf8');
    assert.match(body, /only in the projects that (chose|opted in to) (them|it)|load only in the projects that chose them/, `${f.join('/')} says why per project`);
    assert.match(body, /migrate-to-project-scope\.md/, `${f.join('/')} links the migration doc`);
  }
});

// --- 3.3 / 3.4: docs/migrate-to-project-scope.md ---
const repoRoot = join(here, '..', '..', '..');
const migrationPath = join(repoRoot, 'docs', 'migrate-to-project-scope.md');

function migrationItems(body) {
  const parts = body.split(/^(?=### \d+\. )/m).slice(1);
  return parts.map((p) => {
    const blocks = {};
    for (const label of ['Command', 'Check', 'Undo']) {
      const m = p.match(new RegExp(`\\*\\*${label}\\*\\*[^\\n]*\\n+\`\`\`bash\\n([\\s\\S]*?)\`\`\``));
      blocks[label] = m ? m[1] : null;
    }
    return { head: p.split('\n')[0], text: p, ...blocks };
  });
}

test('migration doc: rule, preconditions, four items with Command/Check/Undo (3.3)', () => {
  assert.ok(existsSync(migrationPath), 'docs/migrate-to-project-scope.md exists');
  const body = readFileSync(migrationPath, 'utf8');
  assert.match(body, /only after the owner says yes to that item/);
  assert.match(body, /an agent never runs one on its own/);
  assert.match(body, /0\.7\.0/);
  assert.match(body, /git -C ~\/Documents\/devkit pull/);
  assert.match(body, /\.claude\/settings\.json/);
  const items = migrationItems(body);
  assert.equal(items.length, 4, 'four numbered item headings');
  items.forEach((it, i) => {
    assert.match(it.head, new RegExp(`^### ${i + 1}\\. `));
    for (const label of ['Command', 'Check', 'Undo']) assert.ok(it[label], `item ${i + 1} has a bash block under **${label}**`);
  });
  assert.match(items[0].Command, /claude plugin uninstall devkit-core@devkit --scope user/);
  assert.match(items[0].Command, /claude plugin uninstall devkit-openspec@devkit --scope user/);
  // Item 2 as run on the owner's machine: `--scope user` fails for a marketplace added with /plugin, so it runs
  // without --scope from a new empty folder, and it says it also removes the install records (item 4).
  assert.match(items[1].Command, /mktemp -d\) && cd "\$d" && claude plugin marketplace remove devkit\s*$/);
  assert.match(items[1].text, /not declared in user settings/);
  assert.match(items[1].text, /Without `--scope`/);
  assert.match(items[1].text, /already does item 4/);
  assert.match(items[3].text, /Skip this item if item 2 ran/);
  assert.match(body, /claude plugin update devkit-core@devkit --scope user/);
  assert.match(body, /claude plugin update devkit-openspec@devkit --scope user/);
  assert.match(items[2].text, /~\/Documents\/recruit\/\.claude\/settings\.local\.json/);
  assert.match(items[2].text, /backup/i);
  assert.match(items[3].text, /installed_plugins\.json/);
  assert.match(items[3].text, /no Claude Code session open/);
  assert.match(items[3].text, /backup/i);
  const lines = body.split('\n');
  for (const l of lines.filter((x) => /claude plugin (uninstall|update)/.test(x))) assert.match(l, /--scope/, `scope on: ${l}`);
  // A marketplace remove either names its scope or runs from a new empty folder (item 2).
  for (const l of lines.filter((x) => /claude plugin marketplace remove/.test(x))) assert.match(l, /--scope|mktemp -d\) && cd "\$d"/, `scope or empty folder on: ${l}`);
  for (const l of lines.filter((x) => /claude plugin install/.test(x))) assert.match(l, /--scope user/, `install scope on: ${l}`);
  assert.match(body, /## Final check/);
  assert.match(body, /claude plugin list/);
  assert.match(body, /~\/Documents\/projects\/margi/);
});

test('migration doc: it passes the install-scope lint (3.3)', () => {
  const r = spawnSync('python3', [checkPy], { encoding: 'utf8' });
  assert.doesNotMatch(r.stdout, /migrate-to-project-scope\.md:\d+: plugin install/);
});

test('migration doc: every fenced bash block parses, and the jq filters work on fixtures (3.4)', () => {
  const body = readFileSync(migrationPath, 'utf8');
  const blocks = [...body.matchAll(/```bash\n([\s\S]*?)```/g)].map((m) => m[1]);
  assert.ok(blocks.length >= 13, `expected the preconditions, 4x3 item blocks and the final check, got ${blocks.length}`);
  for (const b of blocks) {
    const r = spawnSync('bash', ['-n'], { input: b, encoding: 'utf8' });
    assert.equal(r.status, 0, `bash -n failed: ${r.stderr}\n${b}`);
  }

  // Fixtures live in a temp HOME; `claude plugin list --json` is replaced by a file, every other `claude` is a failing stub.
  const home = tmpFolder('devkit-migrate-home-');
  const bin = join(home, 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'claude'), '#!/bin/sh\necho "claude must not run" >&2\nexit 99\n', { mode: 0o755 });
  const listFile = join(home, 'list.json');
  const rd = join(home, 'Documents', 'representante-digital');
  const list = (rows) => writeFileSync(listFile, JSON.stringify(rows));
  const put2 = (rel, obj) => {
    mkdirSync(dirname(join(home, rel)), { recursive: true });
    writeFileSync(join(home, rel), typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2));
  };
  const run = (script, extra = {}) => spawnSync('bash', ['-c', script.replaceAll('claude plugin list --json', `cat ${listFile}`)], {
    encoding: 'utf8', cwd: home, env: { PATH: `${bin}:/usr/bin:/bin:/opt/homebrew/bin:/usr/local/bin`, HOME: home, ...extra },
  });
  const items = migrationItems(body);

  // preconditions: the version filter
  list([{ id: 'devkit-openspec@devkit', scope: 'user', version: '0.7.0' }, { id: 'devkit-core@devkit', scope: 'user', version: '0.5.1' }]);
  const pre = body.match(/## Preconditions[\s\S]*?```bash\n([\s\S]*?)```/)[1];
  const preLines = pre.split('\n').filter((l) => /claude plugin list --json/.test(l));
  assert.equal(preLines.length, 1);
  assert.equal(run(preLines[0]).stdout.trim(), '0.7.0');

  // item 1 check
  list([{ id: 'devkit-core@devkit', scope: 'project', projectPath: '/x' }, { id: 'other@x', scope: 'user' }]);
  put2('.claude/settings.json', { enabledPlugins: { 'other@x': true } });
  let r = run(items[0].Check);
  assert.deepEqual(r.stdout.trim().split('\n'), ['0', '[]'], r.stderr);
  list([{ id: 'devkit-core@devkit', scope: 'user' }]);
  put2('.claude/settings.json', { enabledPlugins: { 'devkit-core@devkit': true } });
  r = run(items[0].Check);
  assert.deepEqual(r.stdout.trim().split('\n').map((l) => l.trim()).filter(Boolean).join(''), '1["devkit-core@devkit"]');

  // item 2 check
  put2('.claude/plugins/known_marketplaces.json', { other: {} });
  assert.equal(run(items[1].Check).stdout.trim(), 'false');
  put2('.claude/plugins/known_marketplaces.json', { devkit: {} });
  assert.equal(run(items[1].Check).stdout.trim(), 'true');

  // item 3: command, check, undo against recruit's settings.local.json fixture (backup first)
  const local = join(home, 'Documents', 'recruit', '.claude', 'settings.local.json');
  const original = { permissions: { allow: ['Bash(ls)'] }, enabledPlugins: { 'devkit-openspec@devkit': false, 'other@x': true } };
  put2('Documents/recruit/.claude/settings.local.json', original);
  r = run(items[2].Command);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(readFileSync(local, 'utf8')), { permissions: original.permissions, enabledPlugins: { 'other@x': true } });
  assert.equal(run(items[2].Check).stdout.split('\n')[0].trim(), 'false');
  assert.ok(existsSync(`${local}.bak-devkit-opt-in`));
  r = run(items[2].Undo);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(readFileSync(local, 'utf8')), original);
  // an enabledPlugins that becomes empty is dropped
  put2('Documents/recruit/.claude/settings.local.json', { enabledPlugins: { 'devkit-openspec@devkit': false } });
  run(items[2].Command);
  assert.deepEqual(JSON.parse(readFileSync(local, 'utf8')), {});
  assert.equal(run(items[2].Check).stdout.split('\n')[0].trim(), 'false');

  // item 4: command and undo against an installed_plugins.json fixture
  const reg = join(home, '.claude', 'plugins', 'installed_plugins.json');
  const registry = {
    version: 2,
    plugins: {
      'devkit-core@devkit': [
        { scope: 'user' },
        { scope: 'project', projectPath: `${rd}` },
        { scope: 'project', projectPath: `${rd}/.claude/worktrees/a` },
        { scope: 'project', projectPath: `${rd}/.claude/worktrees/b` },
      ],
      'other@x': [{ scope: 'project', projectPath: `${rd}/.claude/worktrees/a` }],
    },
  };
  put2('.claude/plugins/installed_plugins.json', registry);
  r = run(items[3].Command);
  assert.equal(r.status, 0, r.stderr);
  const after = JSON.parse(readFileSync(reg, 'utf8'));
  assert.deepEqual(after.plugins['devkit-core@devkit'], [{ scope: 'user' }, { scope: 'project', projectPath: rd }]);
  assert.deepEqual(after.plugins['other@x'], registry.plugins['other@x'], 'other packs untouched');
  r = run(items[3].Undo);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(readFileSync(reg, 'utf8')), registry);
  // item 4 check: counts only worktree entries of representante-digital
  list([{ id: 'devkit-core@devkit', scope: 'project', projectPath: `${rd}/.claude/worktrees/a` }, { id: 'devkit-core@devkit', scope: 'project', projectPath: rd }]);
  assert.equal(run(items[3].Check).stdout.trim().split('\n')[0], '1');
  list([{ id: 'devkit-core@devkit', scope: 'project', projectPath: rd }]);
  assert.equal(run(items[3].Check).stdout.trim().split('\n')[0], '0');

  // final check: the margi loop reads each file on its own
  const margi = join(home, 'Documents', 'projects', 'margi');
  mkdirSync(join(margi, '.claude'), { recursive: true });
  const fin = body.slice(body.indexOf('## Final check'));
  const finBlocks = [...fin.matchAll(/```bash\n([\s\S]*?)```/g)].map((m) => m[1]);
  const loop = finBlocks.find((b) => /enabledPlugins/.test(b));
  assert.ok(loop, 'final check has the margi loop');
  put2('.claude/settings.json', { enabledPlugins: { 'other@x': true } });
  r = spawnSync('bash', ['-c', loop], { encoding: 'utf8', cwd: margi, env: { PATH: `${bin}:/usr/bin:/bin:/opt/homebrew/bin:/usr/local/bin`, HOME: home } });
  assert.equal(r.stdout.trim(), '', r.stderr);
  writeFileSync(join(margi, '.claude', 'settings.local.json'), JSON.stringify({ enabledPlugins: { 'devkit-openspec@devkit': true } }));
  r = spawnSync('bash', ['-c', loop], { encoding: 'utf8', cwd: margi, env: { PATH: `${bin}:/usr/bin:/bin:/opt/homebrew/bin:/usr/local/bin`, HOME: home } });
  assert.equal(r.stdout.trim(), 'devkit-openspec@devkit');
});

// --- migration items 3 and 4 are safe to run twice: first backup kept, write through a temp file ---

test('migration items 3 and 4 keep the first backup (cp -n) and write through a temp file then mv', () => {
  const items = migrationItems(readFileSync(migrationPath, 'utf8'));
  for (const n of [3, 4]) {
    const item = items.find((i) => i.head.startsWith(`### ${n}.`));
    assert.ok(item, `item ${n} exists`);
    assert.match(item.Command, /cp -n "\$[fr]" "\$[fr]\.bak-devkit-opt-in"/, `item ${n} keeps the first backup`);
    assert.doesNotMatch(item.Command, /cp "\$/, `item ${n} never overwrites the backup`);
    assert.match(item.Command, /> "\$[fr]\.tmp" && mv "\$[fr]\.tmp" "\$[fr]"/, `item ${n} writes through a temp file then mv`);
    assert.doesNotMatch(item.Command, /> "\$[fr]"\s*$/m, `item ${n} never writes the target directly`);
    assert.ok(item.Undo, `item ${n} keeps its Undo`);
  }
});

// ---------------------------------------------------------------- worktrees (conduct-rounds D5)

// The main checkout is on `main` with no open change; `.claude/worktrees/feat`
// is a real linked worktree on branch `feat` holding the devkit change `feat`.
function worktreeRepo({ readiness = '- Status: NEEDS-REVISION\n', config = 'schema: devkit\n' } = {}) {
  const main = gitRepo({ config });
  const wt = join(main, '.claude', 'worktrees', 'feat');
  gitIn(main, 'worktree', 'add', '-q', wt, '-b', 'feat');
  put(wt, { 'openspec/changes/feat/.openspec.yaml': 'schema: devkit\n', 'openspec/changes/feat/readiness.md': readiness });
  return { main, wt };
}
const editAt = (cwd, file, a) => run('edit', { cwd, tool_name: 'Write', tool_input: { file_path: file }, ...agent(a) });
const bashAt = (cwd, command, a) => run('bash', { cwd, tool_name: 'Bash', tool_input: { command }, ...agent(a) });

test('commandSegments: yields text and dir per segment, following cd; bashWrites output is unchanged', () => {
  assert.deepEqual(commandSegments('cd a && echo x > b.txt; ls\npwd', '/r'), [
    { text: 'echo x > b.txt', dir: '/r/a' }, { text: 'ls', dir: '/r/a' }, { text: 'pwd', dir: '/r/a' },
  ]);
  assert.deepEqual(commandSegments("echo 'a && b'", '/r').map((s) => s.dir), ['/r']);
  assert.deepEqual(commandSegments('ls').map((s) => s.dir), [undefined]);
  assert.deepEqual(bashWrites('cd /w && echo x > src/a.ts', '/main'), ['/w/src/a.ts']);
});

test('worktree: an Edit of a file in a worktree is gated by the worktree change, whatever the session cwd (D5)', () => {
  const { main, wt } = worktreeRepo();
  const r = editAt(main, join(wt, 'src', 'a.ts'), 'tdd-implementer');
  assert.equal(r.code, 2);
  assert.match(r.err, /Status: NEEDS-REVISION/);
  assert.equal(editAt(main, join(main, 'src', 'a.ts')).code, 0, 'a file in the main checkout, no open change: not gated');
  assert.equal(editAt(main, join(wt, 'openspec/changes/feat/tasks.md')).code, 0, 'planning files stay open');
  assert.equal(editAt(main, join(tmpRoot(), 'devkit-elsewhere', 'a.ts')).code, 0, 'a file in no OpenSpec tree');
});

test('worktree: a shell write through cd <wt> is gated by the worktree change (D5)', () => {
  const { main, wt } = worktreeRepo();
  assert.equal(bashAt(main, `cd ${wt} && echo x > src/a.ts`, 'tdd-implementer').code, 2);
  assert.equal(bashAt(main, `echo x > ${wt}/src/a.ts`, 'tdd-implementer').code, 2);
  assert.equal(bashAt(main, `cd ${wt} && echo x > openspec/changes/feat/tasks.md`).code, 0);
  assert.equal(bashAt(main, 'echo x > src/a.ts').code, 0, 'the main checkout has no open change');
});

test('worktree: gh pr create after cd <wt> is checked against the worktree change (D5)', () => {
  const { main, wt } = worktreeRepo({ readiness: '- Status: APPROVED\n' });
  const r = bashAt(main, `cd ${wt} && gh pr create --title t --body b`);
  assert.equal(r.code, 2);
  assert.match(r.err, /review not approved/);
  assert.equal(bashAt(main, 'gh pr create --title t --body b').code, 0, 'no cd: the main checkout has no open change');
  assert.equal(bashAt(main, `gh pr create --title t --body b && cd ${wt}`).code, 0, 'a cd after the command does not move it');
});

test('worktree: with readiness APPROVED the tdd-implementer may edit and the main session may not (D5)', () => {
  const { main, wt } = worktreeRepo({ readiness: '- Status: APPROVED\n' });
  assert.equal(editAt(main, join(wt, 'src', 'a.ts'), 'tdd-implementer').code, 0);
  const r = editAt(main, join(wt, 'src', 'a.ts'));
  assert.equal(r.code, 2);
  assert.match(r.err, /tdd-implementer/);
  assert.equal(bashAt(main, `cd ${wt} && echo x > src/a.ts`).code, 2);
  assert.equal(bashAt(main, `cd ${wt} && echo x > src/a.ts`, 'tdd-implementer').code, 0);
  // a child session (conduct-sessions D4): its hook input cwd is the worktree itself
  const own = editAt(wt, join(wt, 'src', 'a.ts'));
  assert.equal(own.code, 2, 'a child with no agent_type is refused');
  assert.match(own.err, /tdd-implementer/);
  assert.equal(editAt(wt, join(wt, 'src', 'a.ts'), 'devkit-core:tdd-implementer').code, 0, 'the implementer it dispatches passes');
  assert.equal(bashAt(wt, 'echo x > src/a.ts').code, 2);
  assert.equal(bashAt(wt, 'echo x > src/a.ts', 'devkit-core:tdd-implementer').code, 0);
});

test('worktree: a devkit-lite change refuses nothing to a child session with no agent_type (conduct-sessions D4)', () => {
  const main = gitRepo({ config: 'schema: devkit-lite\n' });
  const wt = join(main, '.claude', 'worktrees', 'fix');
  gitIn(main, 'worktree', 'add', '-q', wt, '-b', 'fix');
  put(wt, { 'openspec/changes/fix/.openspec.yaml': 'schema: devkit-lite\nskip_specs: true\n' });
  assert.equal(editAt(wt, join(wt, 'src', 'a.ts')).code, 0);
  assert.equal(bashAt(wt, 'echo x > src/a.ts').code, 0);
});

test('worktree + opt-in: the opt-in check applies to each target root, not to the session cwd (D5, ADR 0004)', () => {
  const { main, wt } = worktreeRepo();
  assert.equal(editAt(main, join(wt, 'src', 'a.ts'), 'tdd-implementer').code, 2, 'opted-in project: its worktree is gated with cwd in the main checkout');
  assert.equal(bashAt(main, `cd ${wt} && echo x > src/a.ts`, 'tdd-implementer').code, 2);
  const out = worktreeRepo({ config: 'schema: spec-driven\n' });
  assert.equal(editAt(out.main, join(out.wt, 'src', 'a.ts'), 'tdd-implementer').code, 0, 'a root that is not opted in is not gated');
  assert.equal(bashAt(out.main, `cd ${out.wt} && echo x > src/a.ts`, 'tdd-implementer').code, 0);
  assert.equal(bashAt(out.main, `cd ${out.wt} && gh pr create --title t --body b`).code, 0);
  // a session in a project that is not opted in, writing into one that is
  assert.equal(editAt(out.main, join(wt, 'src', 'a.ts'), 'tdd-implementer').code, 2, 'the target root decides, not the session');
  assert.equal(bashAt(out.main, `cd ${wt} && echo x > src/a.ts`, 'tdd-implementer').code, 2);
});

// ---------------------------------------------------------------- approval.md (conduct-rounds D7)

test('approval.md: classify gives a gate with no agent owner', () => {
  assert.deepEqual(classify('/r', 'feat', '/r/openspec/changes/feat/approval.md'), { kind: 'gate', owner: '' });
});

test('approval.md: only the main session writes it, by Write and by shell redirect (D7)', () => {
  const root = repo({ changes: { feat: approved } });
  const f = 'openspec/changes/feat/approval.md';
  for (const a of ['change-planner', 'plan-readiness-reviewer', 'tdd-implementer']) {
    const r = edit(root, f, a);
    assert.equal(r.code, 2, a);
    assert.match(r.err, /approval\.md is written only by the main session, from the owner's own message; not by /);
    assert.match(r.err, new RegExp(`not by ${a}`));
    assert.equal(bash(root, `echo '- Status: APPROVED' > ${f}`, a).code, 2, `${a} by redirect`);
  }
  assert.equal(edit(root, f).code, 0, 'the main session');
  assert.equal(bash(root, `cat > ${f} <<'EOF'\n- Status: APPROVED\nEOF`).code, 0);
});

test('approval.md: main-session only even with several active changes or in another change folder (D7)', () => {
  const several = repo({ changes: { feat: approved, other: approved } }); // branch main: ambiguous
  const one = repo({ changes: { feat: approved, other: approved }, branch: 'feat' });
  for (const [root, f] of [[several, 'openspec/changes/feat/approval.md'], [one, 'openspec/changes/other/approval.md']]) {
    for (const a of ['change-planner', 'tdd-implementer']) {
      const r = edit(root, f, a);
      assert.equal(r.code, 2, `${a} by Write on ${f}`);
      assert.match(r.err, /approval\.md is written only by the main session/);
      assert.equal(bash(root, `echo '- Status: APPROVED' > ${f}`, a).code, 2, `${a} by redirect on ${f}`);
    }
    assert.equal(edit(root, f).code, 0, 'the main session by Write');
    assert.equal(bash(root, `echo ok > ${f}`).code, 0, 'the main session by redirect');
  }
});

// Invariant: in a CompozyOS session approval.md is written only by the kit's record step (compozy-driver D-11, coordination-locks).
// Layer: guard's writeViolation, through `guard edit` and `guard bash`. Suite: guard. The variable is the one a CompozyOS seat sees (probe P-1).
const COMPOZY_ENV = { COMPOZY_SESSION_ID: 'sess_probe' };
const COMPOZY_REASON = /in a CompozyOS session approval\.md is written only by the kit's record step, from the owner's answer/;

test('guard compozy approval: the Write tool of the main session is refused in a CompozyOS session', () => {
  const root = repo({ changes: { feat: approved } });
  const r = run('edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, 'openspec/changes/feat/approval.md') } }, COMPOZY_ENV);
  assert.equal(r.code, 2);
  assert.match(r.err, COMPOZY_REASON);
});

test('guard compozy approval: a Bash redirect of the main session is refused in a CompozyOS session', () => {
  const root = repo({ changes: { feat: approved } });
  const r = bash(root, "echo '- Status: APPROVED' > openspec/changes/feat/approval.md", undefined, COMPOZY_ENV);
  assert.equal(r.code, 2);
  assert.match(r.err, COMPOZY_REASON);
});

test('guard compozy approval: a subagent is refused in a CompozyOS session with the same reason', () => {
  const root = repo({ changes: { feat: approved } });
  const r = run('edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, 'openspec/changes/feat/approval.md') }, ...agent('tdd-implementer') }, COMPOZY_ENV);
  assert.equal(r.code, 2);
  assert.match(r.err, COMPOZY_REASON);
});

test('guard compozy approval: the main session outside a CompozyOS session still writes it', () => {
  const root = repo({ changes: { feat: approved } });
  assert.equal(edit(root, 'openspec/changes/feat/approval.md').code, 0);
  const blank = run('edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, 'openspec/changes/feat/approval.md') } }, { COMPOZY_SESSION_ID: '' });
  assert.equal(blank.code, 0, 'an empty variable is no CompozyOS session');
});

test('guard compozy approval: a subagent outside a CompozyOS session is refused with the reason of the main-session rule', () => {
  const root = repo({ changes: { feat: approved } });
  const r = edit(root, 'openspec/changes/feat/approval.md', 'tdd-implementer');
  assert.equal(r.code, 2);
  assert.match(r.err, /approval\.md is written only by the main session, from the owner's own message; not by tdd-implementer/);
  assert.doesNotMatch(r.err, /CompozyOS/);
});

test('gh pr create after cd to a directory with no project still meets the session root gate (D5)', () => {
  const root = repo({ changes: { feat: approved }, branch: 'feat' });
  const r = bash(root, 'cd /tmp && gh pr create --title t --body b');
  assert.equal(r.code, 2);
  assert.match(r.err, /review not approved/);
});

// ---------------------------------------------------------------- roadmap text and notes (conduct-rounds D3)

test('readRoadmap keeps the description as text and the indented lines as notes', () => {
  const root = repo({ roadmap: '## R\n- [ ] a — docs: x\n- [ ] b (after: a) — y\n- [x] c - dash text\n- [ ] d: colon text\n  first note\n    second note\n- [ ] e\n\n  late note\n## S\n- [ ] f\n  of f\n' });
  const [r, s] = readRoadmap(root);
  const by = Object.fromEntries(r.items.map((i) => [i.id, i]));
  assert.equal(by.a.text, 'docs: x');
  assert.equal(by.b.text, 'y');
  assert.deepEqual(by.b.after, ['a']);
  assert.equal(by.c.text, 'dash text');
  assert.equal(by.d.text, 'colon text');
  assert.equal(by.d.notes, 'first note\n  second note');
  assert.equal(by.e.text, '', 'no description');
  assert.equal(by.e.notes, 'late note', 'a blank line does not end the notes');
  assert.equal(by.a.notes, '');
  assert.equal(s.items[0].notes, 'of f', 'notes stop at the next heading');
});

// ---------------------------------------------------------------- ship-change: the recorded approval (conduct-rounds D7)

test('ship-change SKILL.md pins the stop-plan-approval row: only the owner\'s own message writes approval.md', () => {
  const md = readFileSync(join(here, '..', 'skills', 'ship-change', 'SKILL.md'), 'utf8');
  const row = md.split('\n').find((l) => l.startsWith('| `stop-plan-approval`')) ?? '';
  assert.ok(row, 'a table row for stop-plan-approval');
  assert.match(row, /only when the owner's own message approves/i);
  assert.match(row, /approval\.md/);
  assert.match(row, /next\.readiness/);
  assert.match(md, /waiting for the owner's plan approval/);
  const never = md.slice(md.indexOf('## Never'));
  assert.match(never, /Write `approval\.md` except from the owner's own message/);
  assert.match(md.slice(0, md.indexOf('## Loop')), /approval\.md/, 'the go-ahead names the recorded approval');
});

test('README and the pack README describe how one change runs, with no cron', () => {
  const root = join(here, '..', '..', '..');
  const top = readFileSync(join(root, 'README.md'), 'utf8');
  const para = top.split('\n').find((l) => l.startsWith('`/devkit change`')) ?? '';
  assert.ok(para, 'a paragraph that starts with /devkit change');
  assert.match(para, /0010-openspec-as-the-harness\.md/);
  assert.match(para, /worktree/);
  assert.doesNotMatch(para, /every 20 minutes|session cron|\bcron\b/);
  const pack = readFileSync(join(root, 'plugins', 'openspec', 'README.md'), 'utf8');
  const rows = pack.split('\n').filter((l) => /delivery-row/.test(l) && l.startsWith('|'));
  assert.ok(rows.length >= 1);
  for (const r of rows) assert.doesNotMatch(r, /every 20 minutes|session cron|`wake`/);
  const skill = pack.split('\n').find((l) => l.startsWith('| `devkit` skill'));
  assert.ok(skill, 'a devkit skill row');
  assert.match(skill, /docs\/openspec-flow\.md#the-change-coordinator-devkit-change/);
  const row = pack.split('\n').find((l) => l.startsWith('| [`hooks/delivery-row.mjs`'));
  assert.match(row, /deliver-check/);
  assert.match(row, /overrides/);
});

test('ADR 0010 is accepted, supersedes ADR 0001 and ADR 0007, and the config names it', () => {
  const root = join(here, '..', '..', '..');
  const dir = join(root, 'docs', 'adr');
  const file = join(dir, '0010-openspec-as-the-harness.md');
  assert.ok(existsSync(file), 'ADR 0010 file');
  const adr10 = readFileSync(file, 'utf8');
  assert.match(adr10, /^- Status: accepted$/m);
  for (const h of ['Decision', 'Consequences', 'Review trigger', 'Alternatives considered']) {
    assert.match(adr10, new RegExp(`^#+ ${h}$`, 'm'), `ADR 0010 has ${h}`);
  }
  for (const f of ['0001-coordination-without-a-harness.md', '0007-one-change-on-request.md']) {
    assert.match(readFileSync(join(dir, f), 'utf8'), /^- Status: superseded by ADR 0010/m, `${f} is superseded by ADR 0010`);
  }
  const cfg = readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8');
  const adrs = cfg.split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.match(adrs, /0010/, 'the ADRs line names 0010');
});

test('config.yaml rules: no list item is an unquoted string holding ": " (YAML would read a mapping)', () => {
  const root = join(here, '..', '..', '..');
  const lines = readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8').split('\n');
  const start = lines.findIndex((l) => /^rules:\s*$/.test(l));
  assert.ok(start >= 0, 'config.yaml has a rules: block');
  let items = 0;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\S/.test(lines[i])) break; // next top-level key ends the block
    const m = /^\s+-\s+(.*)$/.exec(lines[i]);
    if (!m) continue;
    items++;
    const text = m[1].trim();
    if (/^["']/.test(text)) continue; // quoted: always a string
    assert.ok(!/:(\s|$)/.test(text), `line ${i + 1} is unquoted and holds ": ", YAML reads it as a mapping: ${text}`);
  }
  assert.ok(items > 0, 'rules: has list items');
});

// ---------------------------------------------------------------- ADR 0005 (conduct-rounds D13)

// The numbers of the numbered records of an ADR folder. An unnumbered record (`<slug>.md`, numbered by its change's delivery) has no
// number, and two of them may share their first four letters (release-at-merge D-14, T-1).
const adrNumbers = (dir) => readdirSync(dir).filter((f) => /^\d{4}-/.test(f)).map((f) => f.slice(0, 4));

test('ADR 0006 supersedes ADR 0005, and ADR 0001 and the config point to it', () => {
  const root = join(here, '..', '..', '..');
  const n5 = '0005-parallel-steps-and-a-session-wake-up.md';
  const n6 = '0006-phases-as-child-sessions.md';
  const adr1 = readFileSync(join(root, 'docs', 'adr', '0001-coordination-without-a-harness.md'), 'utf8');
  assert.ok(adr1.includes(n6), 'ADR 0001 names ADR 0006');
  assert.match(adr1, /^## Decision$/m);
  const adr5 = readFileSync(join(root, 'docs', 'adr', n5), 'utf8');
  assert.match(adr5, /^- Status: superseded by ADR 0006/m);
  const adr6 = readFileSync(join(root, 'docs', 'adr', n6), 'utf8');
  assert.match(adr6, /^- Status: accepted$/m);
  for (const h of ['Decision', 'Consequences', 'Review trigger', 'Alternatives considered']) {
    assert.match(adr6, new RegExp(`^#+ ${h}$`, 'm'), `ADR 0006 has ${h}`);
  }
  const cfg = readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8');
  assert.match(cfg, /0005 parallel steps/);
  assert.match(cfg, /0006 phases as child sessions/);
  assert.match(cfg, /0007 one change on request/);
  const adr7 = readFileSync(join(root, 'docs', 'adr', '0007-one-change-on-request.md'), 'utf8');
  for (const h of ['Decision', 'Consequences', 'Review trigger', 'Alternatives considered']) {
    assert.match(adr7, new RegExp(`^#+ ${h}$`, 'm'), `ADR 0007 has ${h}`);
  }
  assert.match(adr6, /^- Amended by ADR 0007 \(0007-one-change-on-request\.md\)/m);
  const nums = adrNumbers(join(root, 'docs', 'adr'));
  assert.equal(new Set(nums).size, nums.length, 'no duplicate ADR number');
});

test('ADR 0008 records the reviewer round as a Workflow script; ADR 0001 and the config point to it', () => {
  const root = join(here, '..', '..', '..');
  const n8 = '0008-reviews-as-a-workflow.md';
  const adr1 = readFileSync(join(root, 'docs', 'adr', '0001-coordination-without-a-harness.md'), 'utf8');
  assert.ok(adr1.includes(n8), 'ADR 0001 names ADR 0008');
  const adr8 = readFileSync(join(root, 'docs', 'adr', n8), 'utf8');
  assert.match(adr8, /^- Status: accepted$/m);
  for (const h of ['Decision', 'Consequences', 'Review trigger', 'Alternatives considered']) {
    assert.match(adr8, new RegExp(`^#+ ${h}$`, 'm'), `ADR 0008 has ${h}`);
  }
  const cfg = readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8');
  assert.match(cfg, /0008 reviews as a workflow/);
  const nums = adrNumbers(join(root, 'docs', 'adr'));
  assert.equal(new Set(nums).size, nums.length, 'no duplicate ADR number');
});

// ---- a test fixture never depends on the branch variables of the machine that runs it

const BLANKS_BRANCH = /DEVKIT_BRANCH:\s*(''|"")/;
const BLANKS_HEAD_REF = /GITHUB_HEAD_REF:\s*(''|"")/;

// The lines of a test file that blank DEVKIT_BRANCH without blanking GITHUB_HEAD_REF, directly or by
// spreading a constant of the same file that holds both.
function branchBlankedAlone(text) {
  const lines = text.split('\n');
  const safeSets = new Set();
  for (const line of lines) {
    const def = /^\s*(?:export\s+)?const\s+(\w+)\s*=/.exec(line);
    if (def && BLANKS_BRANCH.test(line) && BLANKS_HEAD_REF.test(line)) safeSets.add(def[1]);
  }
  const bad = [];
  lines.forEach((line, i) => {
    if (!BLANKS_BRANCH.test(line) || BLANKS_HEAD_REF.test(line)) return;
    const spread = [...line.matchAll(/\.\.\.(\w+)/g)].some((m) => safeSets.has(m[1]));
    if (!spread) bad.push(i + 1);
  });
  return bad;
}

function testFilesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === 'node_modules') return [];
    const p = join(dir, e.name);
    return e.isDirectory() ? testFilesUnder(p) : e.name.endsWith('.test.mjs') || e.name.endsWith('-fixtures.mjs') ? [p] : [];
  });
}

test('no test env blanks DEVKIT_BRANCH without also blanking GITHUB_HEAD_REF', () => {
  const alone = ['const env = { ...base, DEVKIT_BRANCH', ": '' };"].join('');
  const both = ['const env = { ...base, DEVKIT_BRANCH', ": '', GITHUB_HEAD_REF: '' };"].join('');
  const set = ['const SET = { DEVKIT_BRANCH', ": '', GITHUB_HEAD_REF: '' };\nconst env = { ...SET };"].join('');
  assert.deepEqual(branchBlankedAlone(alone), [1], 'a line that blanks DEVKIT_BRANCH alone is refused');
  assert.deepEqual(branchBlankedAlone(both), [], 'both blanked on the line is accepted');
  assert.deepEqual(branchBlankedAlone(set), [], 'a spread of a set that holds both is accepted');
  const plugins = join(here, '..', '..');
  const offenders = testFilesUnder(plugins).flatMap((f) => branchBlankedAlone(readFileSync(f, 'utf8')).map((n) => `${f.slice(plugins.length + 1)}:${n}`));
  assert.deepEqual(offenders, [], 'blank GITHUB_HEAD_REF next to DEVKIT_BRANCH (CONTRIBUTING.md, testing rules)');
});

test('suite-speed AC-3 the branch-blank scan reads test-fixtures.mjs and every *-fixtures.mjs', () => {
  const root = tmpFolder('devkit-branch-scan-');
  mkdirSync(join(root, 'x'), { recursive: true });
  const fixtures = join(root, 'x', 'test-fixtures.mjs');
  const split = join(root, 'x', 'x-fixtures.mjs');
  writeFileSync(fixtures, ['export const env = { ...base, DEVKIT_BRANCH', ": '' };\n"].join(''));
  writeFileSync(split, ['export const env = { ...base, DEVKIT_BRANCH', ": '' };\n"].join(''));
  writeFileSync(join(root, 'x', 'notes.mjs'), ['const env = { ...base, DEVKIT_BRANCH', ": '' };\n"].join(''));
  const found = testFilesUnder(root).sort();
  assert.deepEqual(found, [fixtures, split].sort(), 'both fixtures modules are scanned, another .mjs file is not');
  assert.deepEqual(branchBlankedAlone(readFileSync(fixtures, 'utf8')), [1], 'its offending line is found');
  assert.deepEqual(branchBlankedAlone(readFileSync(split, 'utf8')), [1], 'the offending line of the split module is found');
});

// ---------------------------------------------------------------- field-fixes 6: the project's OpenSpec CLI (D-1)

const SEEN = (marker) => (existsSync(marker) ? readFileSync(marker, 'utf8') : '');
const pinnedBin = (root) => join(root, 'node_modules', '.bin', 'openspec');
function cliWorld(version = '2.0.0') {
  const root = repo({ changes: { x: lite } });
  const marker = join(root, 'seen.log');
  const pathDir = openspecStub(tmpFolder('devkit-cli-path-'), { version: '2.1.0', label: 'path', marker });
  const env = { PATH: `${pathDir}:${process.env.PATH}` };
  const pin = (v = version) => openspecStub(join(root, 'node_modules', '.bin'), { version: v, label: 'pinned', marker });
  return { root, marker, env, pin };
}

test('field-fixes 6 cli: a checkout\'s node_modules/.bin/openspec wins over the one on PATH', () => {
  const w = cliWorld();
  w.pin();
  assert.deepEqual(GUARD.openspecCli(w.root), { bin: pinnedBin(w.root), where: pinnedBin(w.root), pinned: true });
});

test('field-fixes 6 cli: a worktree with none finds the main checkout\'s', () => {
  const main = gitRepo();
  const wt = join(tmpFolder('devkit-cli-wt-'), 'wt');
  gitIn(main, 'worktree', 'add', '-q', '-b', 'wt', wt);
  assert.equal(GUARD.openspecCli(wt).pinned, false, 'no pin anywhere: PATH');
  openspecStub(join(main, 'node_modules', '.bin'), { version: '2.0.0', label: 'pinned', marker: join(main, 'seen.log') });
  const want = pinnedBin(realpathSync(main));
  assert.deepEqual(GUARD.openspecCli(wt), { bin: want, where: want, pinned: true });
});

test('field-fixes 6 cli: a package.json declaring the pin with nothing installed is an error naming the file, the range and the install', () => {
  const w = cliWorld();
  writeFileSync(join(w.root, 'package.json'), JSON.stringify({ devDependencies: { '@fission-ai/openspec': '^2.0.0' } }));
  const r = GUARD.openspecCli(w.root);
  assert.equal(r.bin, undefined);
  assert.ok(r.error.includes(`pins @fission-ai/openspec ^2.0.0 in ${join(w.root, 'package.json')}`), r.error);
  assert.match(r.error, /not installed; run the project install/);
});

test('field-fixes 6 cli: no pin gives the openspec on PATH', () => {
  const w = cliWorld();
  writeFileSync(join(w.root, 'package.json'), JSON.stringify({ dependencies: { left: '1' } }));
  assert.deepEqual(GUARD.openspecCli(w.root), { bin: 'openspec', where: 'PATH', pinned: false });
});

test('field-fixes 6 cli: the session text runs the pinned CLI, never the one on PATH', () => {
  const w = cliWorld();
  w.pin('2.0.0');
  const { out } = session(w.root, w.env);
  assert.match(out, /Active OpenSpec change: x/);
  assert.match(SEEN(w.marker), /^pinned status --change x/m);
  assert.doesNotMatch(SEEN(w.marker), /^path /m);
});

test('field-fixes 6 cli: the session text over a pinned 1.16.0 is one line naming the version, the path and the move to 2.x', () => {
  const w = cliWorld();
  w.pin('1.16.0');
  const { code, out } = session(w.root, w.env);
  assert.equal(code, 0);
  assert.match(out, /^\[devkit\] [^\n]*\n$/);
  assert.match(out, /1\.16\.0/);
  assert.ok(out.includes(pinnedBin(w.root)), out);
  assert.match(out, /2\.x/);
  assert.equal(SEEN(w.marker), '', 'no openspec status was run, by either CLI');
});

test('field-fixes 6 cli: the session text over a declared, uninstalled pin is one line naming the install and starts no openspec', () => {
  const w = cliWorld();
  writeFileSync(join(w.root, 'package.json'), JSON.stringify({ devDependencies: { '@fission-ai/openspec': '^2.0.0' } }));
  const { code, out } = session(w.root, w.env);
  assert.equal(code, 0);
  assert.match(out, /^\[devkit\] [^\n]*\n$/);
  assert.match(out, /package\.json/);
  assert.match(out, /install/);
  assert.equal(SEEN(w.marker), '', 'no openspec was started');
});

// ---------------------------------------------------------------- field-fixes 12: the roadmap line (AC-12)
test('field-fixes 12 roadmap: the round 17b line is read before round 18', () => {
  const rounds = readRoadmap(join(here, '..', '..', '..'));
  const titles = rounds.map((r) => r.title);
  const at17b = titles.indexOf('Round 17b: field fixes of 0.16.0');
  assert.ok(at17b >= 0, `no round 17b in ${titles.join(' | ')}`);
  assert.ok(titles.findIndex((t) => t.startsWith('Round 17:')) < at17b, 'after round 17');
  assert.ok(at17b < titles.findIndex((t) => t.startsWith('Round 18:')), 'before round 18');
  const item = rounds[at17b].items.find((i) => i.id === 'coordinator-field-fixes');
  assert.ok(item, 'the change is on the line');
  assert.deepEqual(item.after, ['change-coordinator']);
});

// ---------------------------------------------------------------- field-fixes 10: the first Verdict line (spec verdict-files, design D-3)

const twoVerdicts = (first, second) => `Verdict: ${first}\n\n### Findings\nVerdict: ${second}\n`;
const verdictReviews = (first, second) => ({ ...goodReviews, 'reviews/security-reviewer.md': twoVerdicts(first, second) });

test('field-fixes 10 verdict: readValue returns the first Verdict line whichever order the two come in (AC-3)', () => {
  const root = repo({ changes: { a: { 'x.md': twoVerdicts('approved', 'rejected') }, b: { 'x.md': twoVerdicts('rejected', 'approved') } } });
  assert.equal(readValue(join(root, 'openspec/changes/a/x.md'), 'Verdict'), 'APPROVED');
  assert.equal(readValue(join(root, 'openspec/changes/b/x.md'), 'Verdict'), 'REJECTED');
});

test('field-fixes 10 verdict: reviewConsensus passes on approved then rejected and fails on the reverse, naming the reviewer (AC-3)', () => {
  const root = repo({ changes: { a: verdictReviews('approved', 'rejected'), b: verdictReviews('rejected', 'approved') } });
  const d = (n) => join(root, 'openspec/changes', n);
  assert.equal(reviewConsensus(d('a')).ok, true);
  assert.equal(JSON.stringify(reviewConsensus(d('a'))).includes('rejected'), false, 'nothing is said about the second line');
  const b = reviewConsensus(d('b'));
  assert.equal(b.ok, false);
  assert.match(JSON.stringify(b), /security-reviewer/);
});

test('field-fixes 10 verdict: gh pr create is not refused for a reviewer whose first Verdict line approves, and is refused naming one whose first rejects (AC-3)', () => {
  const ok = repo({ changes: { feat: { ...approved, ...verdictReviews('approved', 'rejected'), ...evidence } } });
  const pass = bash(ok, 'gh pr create --title x --body y');
  assert.equal(pass.code, 0, pass.err);
  assert.doesNotMatch(pass.err, /rejected/);
  const bad = repo({ changes: { feat: { ...approved, ...verdictReviews('rejected', 'approved'), ...evidence } } });
  const refused = bash(bad, 'gh pr create --title x --body y');
  assert.equal(refused.code, 2);
  assert.match(refused.err, /security-reviewer/);
});

// ---------------------------------------------------------------- delivery-models P11: the resolution verdict files (D-8)

test('delivery-models P11 classify: reviews/resolution/<name>.md belongs to the reviewer <name>', () => {
  assert.deepEqual(classify('/r', 'feat', '/r/openspec/changes/feat/reviews/resolution/code-quality-reviewer.md'), { kind: 'gate', owner: 'code-quality-reviewer' });
  assert.deepEqual(classify('/r', 'feat', '/r/openspec/changes/feat/reviews/resolution/test-coverage-reviewer.md'), { kind: 'gate', owner: 'test-coverage-reviewer' });
});

test('delivery-models P11 classify: another path under reviews/ keeps its rule (neg)', () => {
  assert.equal(classify('/r', 'feat', '/r/openspec/changes/feat/reviews/other/x.md').owner, '(a reviewer, as reviews/<its-name>.md)');
  assert.deepEqual(classify('/r', 'feat', '/r/openspec/changes/feat/reviews/code-quality-reviewer.md'), { kind: 'gate', owner: 'code-quality-reviewer' });
  assert.equal(classify('/r', 'feat', '/r/openspec/changes/feat/reviews/resolution/deeper/x.md').owner, '(a reviewer, as reviews/<its-name>.md)');
});

test('delivery-models P11 the hook: a reviewer writes its own resolution verdict only', () => {
  const root = repo({ changes: { feat: approved } });
  assert.equal(edit(root, 'openspec/changes/feat/reviews/resolution/code-quality-reviewer.md', 'code-quality-reviewer').code, 0);
  assert.equal(edit(root, 'openspec/changes/feat/reviews/resolution/code-quality-reviewer.md', 'test-coverage-reviewer').code, 2);
  assert.equal(edit(root, 'openspec/changes/feat/reviews/resolution/code-quality-reviewer.md').code, 2, 'main session');
});

// ---------------------------------------------------------------- stage-roles: the writers (design D-6; tasks 2.1, 2.5)

test('stage-roles guard: isDecisionRecord holds for a Markdown file in an adr, adrs or decisions folder in any letter case', () => {
  for (const ok of ['docs/adr/0014-x.md', 'ADR/x.md', 'docs/Adrs/x.md', 'decisions/x.md', 'docs/decisions/deep/x.md', 'adr/x.md']) assert.equal(GUARD.isDecisionRecord(ok), true, ok);
  for (const no of ['docs/adr/x.png', 'docs/adr/x.mdx', 'src/a.ts', 'docs/adr.md', 'docs/adr-notes/x.md', 'adr', 'docs/x.md', 'docs/adrx/x.md']) assert.equal(GUARD.isDecisionRecord(no), false, no);
});

test('stage-roles guard: isTestFile holds for a test folder or a test file name', () => {
  for (const ok of ['test/a.ts', 'tests/a.ts', '__tests__/a.ts', 'e2e/a.ts', 'spec/a.rb', 'specs/a.rb', 'cypress/a.js', 'playwright/a.ts', 'web/TESTS/a.ts', 'src/deep/e2e/a.ts',
    'src/a.test.ts', 'src/a.spec.ts', 'web/export.e2e.ts', 'src/a.cy.ts', 'test_a.py', 'pkg/test_a.py', 'pkg/a_test.go', 'src/a-test.js', 'src/a_spec.rb']) assert.equal(GUARD.isTestFile(ok), true, ok);
  for (const no of ['src/export.ts', 'src/latest.ts', 'src/contest.ts', 'src/spec.ts', 'src/testing.ts', 'src/attest/a.ts', 'README.md', 'test']) assert.equal(GUARD.isTestFile(no), false, no);
});

test('stage-roles guard: adr-author is allowed a decision record before the readiness review and after the approval, on both scripts', () => {
  for (const [label, files] of [['devkit no readiness', devkit], ['devkit approved', approved], ['devkit-lite', lite]]) {
    const root = repo({ changes: { feat: files } });
    for (const f of ['docs/adr/0014-x.md', 'ADR/0014-x.md', 'decisions/x.md', 'docs/adrs/x.md']) assert.equal(edit(root, f, 'adr-author').code, 0, `${label}: ${f}`);
  }
});

test('stage-roles guard: adr-author is refused a product file, naming what it writes', () => {
  const root = repo({ changes: { feat: devkit } });
  const r = edit(root, 'src/a.ts', 'adr-author');
  assert.equal(r.code, 2);
  assert.match(r.err, /adr-author writes only the project's decision records/);
  assert.match(r.err, /src\/a\.ts/);
  assert.equal(edit(repo({ changes: { feat: approved } }), 'src/a.ts', 'adr-author').code, 2, 'past the approval too');
  assert.equal(edit(repo({ changes: { feat: lite } }), 'src/a.ts', 'adr-author').code, 2, 'and on devkit-lite');
});

test('stage-roles guard: adr-author is refused a file that is not Markdown in the folder', () => {
  const root = repo({ changes: { feat: devkit } });
  assert.equal(edit(root, 'docs/adr/diagram.png', 'adr-author').code, 2);
  assert.equal(edit(root, 'docs/notes.md', 'adr-author').code, 2, 'Markdown outside an ADR folder');
});

test('stage-roles guard: adr-author keeps writing the change\'s own files and is refused the gate files of others', () => {
  const root = repo({ changes: { feat: devkit } });
  assert.equal(edit(root, 'openspec/changes/feat/decisions.md', 'adr-author').code, 0);
  assert.equal(edit(root, 'openspec/changes/feat/readiness.md', 'adr-author').code, 2);
});

test('stage-roles guard: shell writes of adr-author follow the same rule', () => {
  const root = repo({ changes: { feat: devkit } });
  assert.equal(bash(root, 'echo x > docs/adr/0014-x.md', 'adr-author').code, 0);
  assert.equal(bash(root, 'echo x > src/a.ts', 'adr-author').code, 2);
});

test('stage-roles guard: e2e-tester is allowed a test file past the approved readiness, in each folder name and each file form', () => {
  const root = repo({ changes: { feat: approved } });
  for (const f of ['test/a.ts', 'tests/a.ts', '__tests__/a.ts', 'e2e/export.spec.ts', 'spec/a.rb', 'specs/a.rb', 'cypress/a.js', 'playwright/a.ts',
    'web/export.e2e.ts', 'src/a.test.ts', 'src/a.spec.ts', 'src/a.cy.ts', 'test_a.py', 'pkg/a_test.go', 'src/a-test.js']) {
    assert.equal(edit(root, f, 'e2e-tester').code, 0, f);
  }
});

test('stage-roles guard: e2e-tester is refused a product file past the approved readiness, naming the implementer', () => {
  const root = repo({ changes: { feat: approved } });
  const r = edit(root, 'src/export.ts', 'e2e-tester');
  assert.equal(r.code, 2);
  assert.match(r.err, /e2e-tester writes only test files/);
  assert.match(r.err, /src\/export\.ts/);
  assert.match(r.err, /tdd-implementer/);
});

test('stage-roles guard: e2e-tester is refused a test file before the approved readiness, with the reason product code is refused today', () => {
  for (const files of [devkit, { ...devkit, 'readiness.md': '- Status: NEEDS-REVISION\n' }]) {
    const r = edit(repo({ changes: { feat: files } }), 'e2e/export.spec.ts', 'e2e-tester');
    assert.equal(r.code, 2);
    assert.match(r.err, /no approved readiness|Product code stays closed/);
  }
});

test('stage-roles guard: e2e-tester is unrestricted on devkit-lite, as every agent is', () => {
  const root = repo({ changes: { feat: lite } });
  assert.equal(edit(root, 'src/export.ts', 'e2e-tester').code, 0);
  assert.equal(edit(root, 'e2e/a.spec.ts', 'e2e-tester').code, 0);
});

test('stage-roles guard: shell writes of e2e-tester follow the same rule', () => {
  const root = repo({ changes: { feat: approved } });
  assert.equal(bash(root, 'echo x > e2e/a.spec.ts', 'e2e-tester').code, 0);
  assert.equal(bash(root, 'echo x > src/export.ts', 'e2e-tester').code, 2);
});

test('stage-roles guard: the test runner and the screen designer are refused a code path past the approval, naming the implementer', () => {
  const root = repo({ changes: { feat: approved } });
  for (const [a, f] of [['test-runner', 'src/a.test.ts'], ['test-runner', 'src/a.ts'], ['screen-designer', 'src/view.tsx']]) {
    const r = edit(root, f, a);
    assert.equal(r.code, 2, `${a} ${f}`);
    assert.match(r.err, /tdd-implementer/);
  }
  assert.equal(edit(repo({ changes: { feat: devkit } }), 'src/view.tsx', 'screen-designer').code, 2, 'before the approval too');
});

test('stage-roles guard: the test runner and the screen designer keep writing the change\'s own folder', () => {
  const root = repo({ changes: { feat: approved } });
  assert.equal(edit(root, 'openspec/changes/feat/unit-tests.md', 'test-runner').code, 0);
  assert.equal(edit(root, 'openspec/changes/feat/mockup.md', 'screen-designer').code, 0);
  assert.equal(edit(root, 'openspec/changes/feat/mock/a.html', 'screen-designer').code, 0);
});

test('stage-roles guard: the implementer is unchanged, and the main session is still refused code past the approval', () => {
  const root = repo({ changes: { feat: approved } });
  assert.equal(edit(root, 'src/a.ts', 'tdd-implementer').code, 0);
  assert.equal(edit(root, 'src/a.ts').code, 2);
  assert.equal(edit(root, 'docs/adr/x.md').code, 2, 'a decision record is the adr-author\'s, not the main session\'s');
});

// ---------------------------------------------------------------- stage-roles: the setup (design D-3; tasks 2.1, 2.8)

const setupRoot = join(here, '..', 'skills', 'devkit');
const setupStep5 = () => {
  const md = readFileSync(join(setupRoot, 'SKILL.md'), 'utf8');
  const from = md.indexOf('5. **Write `openspec/config.yaml`.**');
  assert.ok(from >= 0, 'step 5 exists');
  return md.slice(from, md.indexOf('6. **Check.**', from));
};

test('stage-roles setup: step 5 fills the four test keys from the repository and asks the owner to confirm each', () => {
  const step = setupStep5();
  for (const key of ['tests:', '`unit`', '`coverage.command`', '`coverage.target`', '`e2e`']) assert.ok(step.includes(key), key);
  assert.match(step, /Show each proposed value and\s+ask the owner to confirm or change it/);
  assert.match(step, /Write only what the owner confirmed/);
  assert.match(step, /`e2e` only when the\s+project has an E2E tool configured/);
});

test('stage-roles setup: step 5 keeps every value the block already holds and says that a stage with no command does not run', () => {
  const step = setupStep5();
  assert.match(step, /keep every value the block already holds and ask nothing about\s+it/);
  assert.match(step, /A stage whose command is absent does not run/);
});

test('stage-roles setup: the starting config shows the four test keys as a commented block with its heading', () => {
  const text = readFileSync(join(setupRoot, 'templates', 'config.yaml'), 'utf8');
  const lines = text.split('\n');
  const heading = lines.findIndex((l) => l === '# The settings of /devkit change; a test stage whose command is absent does not run.');
  assert.ok(heading > lines.findIndex((l) => l.startsWith('# merge_method')), 'the block comes after the ship comment');
  const block = lines.slice(heading, heading + 14).join('\n');
  for (const line of ['# devkit:', '#   language:', '#   driver:', '#   tests:', '#     unit:', '#     coverage:', '#       command:', '#       target:', '#     e2e:']) assert.ok(block.includes(line), line);
  assert.equal(lines.some((l) => /^devkit:/.test(l)), false, 'every line of the block is a comment: the file stays valid with no devkit settings');
  assert.equal(/^\s+(unit|e2e|target):/m.test(text), false, 'no key of the block is active');
});

// ---------------------------------------------------------------- stage-roles: the owner gates (design D-5, D-7; tasks 2.1, 2.6, 2.7)

const shipChange = () => readFileSync(join(here, '..', 'skills', 'ship-change', 'SKILL.md'), 'utf8');
const rowOfShip = (step) => shipChange().split('\n').find((l) => l.startsWith(`| \`${step}\``)) ?? '';

test('stage-roles gates: the stop-mockup-approval row comes after stop-plan-approval and is written only from the owner\'s own message', () => {
  const lines = shipChange().split('\n');
  const plan = lines.findIndex((l) => l.startsWith('| `stop-plan-approval`'));
  const mockup = lines.findIndex((l) => l.startsWith('| `stop-mockup-approval`'));
  assert.ok(plan >= 0 && mockup === plan + 1, 'the row follows stop-plan-approval');
  const row = lines[mockup];
  assert.match(row, /Only from the owner's own message/);
  assert.match(row, /Never answer for the owner/);
});

test('stage-roles gates: the mock-up row shows each file mockup.md lists, an .html one by its path', () => {
  const row = rowOfShip('stop-mockup-approval');
  assert.match(row, /each file `mockup\.md` lists/);
  assert.match(row, /an `\.html` screen by its path/);
  assert.match(row, /private Artifact/);
});

test('stage-roles gates: an approved mock-up sets result=passed with the same attempt and the current commit, and records the owner\'s words', () => {
  const row = rowOfShip('stop-mockup-approval');
  assert.match(row, /<!-- devkit-stage mockup result=passed attempt=<same n> commit=<git rev-parse HEAD> -->/);
  assert.match(row, /## Owner's approval/);
  assert.match(row, /- Date: <YYYY-MM-DD>/);
  assert.match(row, /- Owner's words: "<up to 200 characters>"/);
});

test('stage-roles gates: changes asked for set result=failed with the same attempt and append the owner\'s notes', () => {
  const row = rowOfShip('stop-mockup-approval');
  assert.match(row, /result=failed/);
  assert.match(row, /## Owner's notes \(attempt <n>\)/);
});

test('stage-roles gates: an approved mock-up adds what it revealed to the requirements', () => {
  const row = rowOfShip('stop-mockup-approval');
  assert.match(row, /append to `requirements\.md`, under `## What the mock-up revealed`/);
  assert.match(row, /none: say so in one line/);
});

test('stage-roles gates: the stop-plan-approval row names the records the approval accepts and the loop\'s accept-decisions step, keeping what it pinned', () => {
  const row = rowOfShip('stop-plan-approval');
  assert.match(row, /the records\s+`decisions\.md` lists, which the approval accepts/);
  assert.match(row, /accept-decisions/);
  assert.match(row, /only when the owner's own message approves/i);
});

test('stage-roles gates: the verify row allows no pull-request comment', () => {
  const row = rowOfShip('verify');
  assert.ok(row, 'a verify row');
  assert.match(row, /no PR comment/);
  assert.doesNotMatch(row, /a PR comment is allowed/);
  assert.doesNotMatch(row, /screenshot/i);
});

// Invariant: the verify brief gives an evidence writer the Write tool refuses the shell route to the same evidence.md, and no
// other folder. Layer: the text of ship-change's verify row. Suite: guard.
test('specs-strict-map-every-spec AC-9 the verify row gives the evidence writer the shell route to the same evidence.md', () => {
  const row = rowOfShip('verify');
  const parts = [
    'If the Write tool refuses evidence.md',
    'through the Bash tool: one heredoc whose delimiter is quoted',
    '<worktree>/openspec/changes/<id>/evidence.md',
    "<<'DEVKIT_EVIDENCE_EOF'",
    "cat > <worktree>/openspec/changes/<id>/evidence.md <<'DEVKIT_EVIDENCE_EOF'",
    'DEVKIT_EVIDENCE_EOF alone on its line',
    'never write it to another folder',
  ];
  for (const part of parts) assert.ok(row.includes(part), `the verify row holds ${part}`);
  assert.ok(row.indexOf('no PR comment') !== -1 && row.indexOf('no PR comment') < row.indexOf(parts[0]), 'the route comes after no PR comment');
});

// Invariant: a plan names its edits by something a merge of the base does not move. Layer: the text of the tasks rules of
// openspec/config.yaml. Suite: guard.
test('specs-strict-map-every-spec AC-8 the tasks rules of openspec/config.yaml say a plan names an edit by file#function, a message key or a test name, never by a line number', () => {
  const config = readFileSync(join(here, '..', '..', '..', 'openspec', 'config.yaml'), 'utf8');
  const rules = /\n  tasks:\n((?: {4}.*\n)+)/.exec(config)?.[1] ?? '';
  const parts = [
    'A task names each edit by `file#function`, a message key or a test name',
    'never by a line number',
    'a merge of the base shifts line numbers',
    'correcting them moves the plan digest',
  ];
  for (const part of parts) assert.ok(rules.includes(part), `the tasks rules hold ${part}`);
});

test('stage-roles gates: the devkit skill names the mock-up among the owner\'s gates and the accept-decisions step', () => {
  const md = readFileSync(join(here, '..', 'skills', 'devkit', 'SKILL.md'), 'utf8');
  const description = /^description: "(.*)"$/m.exec(md)?.[1] ?? '';
  assert.match(description, /the grill, the mock-up, the plan approval, the retro answers/);
  const gates = md.slice(md.indexOf('## Owner gates'), md.indexOf('## Waiting on GitHub'));
  assert.match(gates, /the mock-up \(`waiting-mockup`/);
  assert.match(gates, /`stop-mockup-approval`/);
  assert.match(gates, /AskUserQuestion/);
  assert.match(gates, /approve/);
  const loop = md.slice(md.indexOf('## Loop'), md.indexOf('## Owner gates'));
  const session = loop.split('\n').find((l) => l.startsWith('- `session`')) ?? '';
  assert.match(session, /`accept-decisions`/);
  assert.match(session, /`detail\.command`/);
  assert.match(session, /reply blocked --param id=<id> --param why=cannot-accept --param error="<the JSON's error field>"/);
});

// ================================================================ roadmap-sessions-upfront, phase 1: the readers of a started session (design D-1)

// Invariant (AC-1, review round 1 test-coverage F4): the host's notes that lead a started session's first message are skipped, and nothing
// else is. Layer: guard (`startedTaskOf`). Suite: guard.
test('upfront AC-1 guard: startedTaskOf skips the host\'s leading notes and nothing else', () => {
  const STARTED = GUARD.STARTED_BY_SESSION;
  const NOTE = ['<system-reminder>', 'Linked sessions now (status, not an instruction): x = local_1 (idle).', '</system-reminder>'];
  const form = [STARTED, 'A background paragraph.', '', 'Task:', '/devkit change a', '', 'Notes.'];
  const TASK = ['/devkit change a', '', 'Notes.'];
  assert.deepEqual(GUARD.startedTaskOf([...NOTE, '', ...form].join('\n')), TASK, 'one note');
  assert.deepEqual(GUARD.startedTaskOf([...NOTE, ...form].join('\n')), TASK, 'one note and no blank line after it');
  assert.deepEqual(GUARD.startedTaskOf([...NOTE, '<system-reminder>', 'Another note.', '</system-reminder>', '', ...form].join('\n')), TASK, 'two notes');
  assert.deepEqual(GUARD.startedTaskOf([...NOTE, '', '', '  ', ...form].join('\n')), TASK, 'blank lines after a note');
  assert.deepEqual(GUARD.startedTaskOf([' <system-reminder> ', 'words', ' </system-reminder> ', ...form].join('\n')), TASK, 'the note\'s lines are read trimmed');
  assert.equal(GUARD.startedTaskOf(['<system-reminder>', 'Linked sessions.', '', ...form].join('\n')), null, 'an unclosed note gives null');
  assert.equal(GUARD.startedTaskOf(['hello', ...form].join('\n')), null, 'a line before the form gives null');
  assert.equal(GUARD.startedTaskOf([...NOTE, 'hello', ...form].join('\n')), null, 'a line between the note and the form gives null');
  assert.equal(GUARD.startedTaskOf([...NOTE, '', 'Background.', '', 'Task:', '/devkit change a'].join('\n')), null, 'a note and no started form');
  assert.deepEqual(GUARD.startedTaskOf([STARTED, '<system-reminder>', 'Late note.', '</system-reminder>', 'Task:', '/devkit change a'].join('\n')), ['/devkit change a'], 'a note after the form\'s first line is no leading note: the form reads as before');
  assert.deepEqual(GUARD.startedTaskOf(`${STARTED}\nA paragraph.\n\nTask:\n<system-reminder>\nin the task\n</system-reminder>\n/devkit change a`), ['<system-reminder>', 'in the task', '</system-reminder>', '/devkit change a'], 'a note inside the task is part of the task');
});

// ---------------------------------------------------------------- roadmap-sessions-upfront phase 4: the triage (AC-5, AC-6)

test('upfront AC-6 guard: approval.md refuses a write by devkit-core:requirements-triage', () => {
  const root = repo({ changes: { feat: approved } });
  const f = 'openspec/changes/feat/approval.md';
  const r = edit(root, f, 'requirements-triage');
  assert.equal(r.code, 2);
  assert.match(r.err, /approval\.md is written only by the main session, from the owner's own message; not by requirements-triage/);
  assert.equal(bash(root, `echo '- Status: APPROVED' > ${f}`, 'requirements-triage').code, 2, 'by redirect');
  assert.equal(edit(root, f).code, 0, 'the main session still may');
});

test('upfront AC-5 skill: the grill rule of config.yaml and of the four schema files names the triage and forbids answering yourself', () => {
  const root = join(here, '..', '..', '..');
  const read = (...p) => readFileSync(join(root, ...p), 'utf8').replace(/\s+/g, ' ');
  const RULE = 'Ask the owner every question that nothing written settles; the requirements-triage agent answers the others first, each with its source. Never answer a question yourself, except in a roadmap run: there a question the triage leaves goes to openspec/standing-answers.md, then to the run\'s line for the owner, and is answered by its most conservative reading only when the standing answers delegate the grill, each answer naming its source.'; // helper-conductor D-9 (class E)
  assert.ok(read('openspec', 'config.yaml').includes(RULE), 'openspec/config.yaml rules.requirements');
  for (const dir of [['plugins', 'openspec', 'schemas'], ['openspec', 'schemas']]) {
    for (const script of ['devkit', 'devkit-lite']) {
      const text = read(...dir, script, 'schema.yaml');
      const stage = text.slice(text.indexOf('- id: requirements'), text.indexOf('- id:', text.indexOf('- id: requirements') + 5));
      assert.ok(stage.includes('Helpers: codebase-researcher, requirements-triage.'), `${dir[0]}/${script}: the helpers line`);
      assert.ok(stage.includes(RULE), `${dir[0]}/${script}: the rule`);
      assert.ok(!stage.includes('Do not answer the questions yourself.'), `${dir[0]}/${script}: the old sentence is replaced`);
    }
  }
  const skill = readFileSync(join(root, 'plugins', 'core', 'skills', 'requirements-grill', 'SKILL.md'), 'utf8');
  for (const part of ['### 2b. Triage first', 'devkit-core:requirements-triage', 'Change <id> (<script> script), stage requirements: triage of the grill', '### Answered by triage',
    '`<n>. [<axis>] <question> → <answer> (source: \\`<path>[:<line>]\\`)`', '**Answered by triage:**']) {
    assert.ok(skill.includes(part), `the grill skill holds: ${part}`);
  }
  assert.ok(skill.indexOf('### 2b. Triage first') > skill.indexOf('### 2. Gather the ammunition') && skill.indexOf('### 2b. Triage first') < skill.indexOf('### 3. Grill on the four axes'), 'step 2b sits between 2 and 3');
  assert.match(skill, /- Answer a question yourself[^\n]*outside a conducted grill \(step 2c\)/, 'the Never list keeps it, ending with D-9\'s words');
  const conducted = skill.slice(skill.indexOf('### 2c. A conducted grill'), skill.indexOf('### 3. Grill on the four axes')).replace(/\s+/g, ' ');
  assert.ok(skill.indexOf('### 2c. A conducted grill') > skill.indexOf('### 2b. Triage first'), 'step 2c follows 2b');
  for (const part of ['`conducted: true`', '`standing.answers`', '`openspec/standing-answers.md:<line>`', '`standing.delegations.grill`', '`owner-wait`', 'no question is asked with AskUserQuestion']) assert.ok(conducted.includes(part), `step 2c holds: ${part}`);
});

// Invariant (AC-5, D-17, D-14): the documents say that devkit and devkit-lite are at flow version 2 from devkit-openspec 0.33.0 on, with the triage added
// to the grill, that a change on flow 1 keeps its grill with no triage until the owner moves it, and that devkit-project stays at version 1.
// Layer: the flow doc, the changelog entry and ADR 0021's Note. Suite: guard.
test('upfront AC-5 docs: the flow doc names the released flow versions, the 0.37.0 entry names flow version 2, and ADR 0021\'s Note names flow 1', () => {
  const root = join(here, '..', '..', '..');
  const read = (...p) => readFileSync(join(root, ...p), 'utf8');
  const flat = (text) => text.replace(/\s+/g, ' ');
  // docs/openspec-flow.md: the paragraph right after "A change to a `flow.json` raises its `version`"
  const doc = read('docs', 'openspec-flow.md');
  const raises = doc.indexOf('A change to a `flow.json` raises its `version`');
  const adopting = doc.indexOf('## Adopting it in a project');
  assert.ok(raises !== -1 && adopting > raises, 'the flow doc has the versions paragraph and the next section');
  const paragraphs = doc.slice(raises, adopting).trim().split(/\n\n+/);
  assert.equal(paragraphs.length, 2, 'one paragraph follows the one about raising a version');
  const versions = flat(paragraphs[1]);
  for (const part of [
    '`devkit` and `devkit-lite` are at version 2 from devkit-openspec 0.33.0 on',
    'version 2 adds the `requirements-triage` helper to the grill',
    'a change on version 1 keeps its grill with no triage until it is moved with `change-loop.mjs flow <id>`',
    '`devkit-project` stays at version 1',
  ]) assert.ok(versions.includes(part), `the flow doc says: ${part}`);
  // CHANGELOG.md: the 0.37.0 entry's sentence under devkit-openspec 0.33.0 and its Projects line
  const log = read('CHANGELOG.md');
  const start = log.indexOf('## 0.37.0');
  const entry = flat(log.slice(start, log.indexOf('\n## ', start + 1)));
  const openspec = entry.slice(entry.indexOf('**devkit-openspec** 0.33.0'), entry.indexOf('- **devkit-core**'));
  assert.ok(openspec.includes('The `devkit` and `devkit-lite` flows are released as flow version 2, which adds the `requirements-triage` helper to the grill'), 'the devkit-openspec bullet names flow version 2');
  assert.ok(openspec.includes('a change opened before keeps flow 1 and its grill with no triage until the owner moves it with `change-loop.mjs flow <id>`'), 'and what a change under way keeps');
  // The past entry's literal is split so that no source line names the removed skill (project-setup D-9); the string is the same.
  assert.ok(entry.includes('- Projects: re-run `' + 'openspec' + '-setup` to install `flows/2.json`; changes under way keep flow 1 and their grill'), 'the Projects line');
  // ADR 0021: the Note after the Decision list
  const adr = read('docs', 'adr', '0021-a-roadmap-run-opens-every-change-at-its-start.md');
  const noteAt = adr.indexOf('Note (roadmap-sessions-upfront, 2026-11-23):');
  assert.ok(noteAt > adr.indexOf('8. The change session\'s own loop') && noteAt < adr.indexOf('## Consequences'), 'the Note sits after the Decision list');
  const note = flat(adr.slice(noteAt, adr.indexOf('## Consequences')));
  for (const part of [
    'decision 3\'s triage in every grill holds for a change that follows flow version 2 or later of its script',
    'a change on flow 1 (opened before devkit-openspec 0.33.0, or with no recorded flow) keeps its grill with no triage until the owner moves it',
  ]) assert.ok(note.includes(part), `ADR 0021's Note says: ${part}`);
  assert.match(adr, /^- Status: superseded by ADR /m, 'its status is superseded (helper-conductor D-16)'); // class E: the Notes stay as written
});

// ---------------------------------------------------------------- coordinator-loop-fixes: declared.json, the declare command and the end marker (D-1, D-2)
// Invariant: openspec/changes/<id>/declared.json and the `change-loop.mjs declare` command are the main session's only, in any
// change's folder (D-1, "Who writes it"); a subagent's edit, shell redirect or `node ... change-loop.mjs declare` is refused, the
// main session's is let through, and a project with no devkit schema is not judged. Layer: guard's classify, writeViolation and
// guardBash, through `guard edit` and `guard bash`. Suite: guard.

const DECLARED_FILE = 'openspec/changes/feat/declared.json';
const DECLARE_RE = /is written only by the main session, through change-loop\.mjs declare; not by tdd-implementer/;
const DECLARE_CMD_RE = /change-loop\.mjs declare is run only by the main session .*; not by tdd-implementer/;
const RECORD_BODY = '{"version":1,"steps":[]}';

test('coordinator-loop-fixes AC-1 T18 a subagent write of the active change\'s declared.json is refused, by edit and by shell redirect', () => {
  const root = repo({ changes: { feat: approved } });
  const byEdit = edit(root, DECLARED_FILE, 'tdd-implementer');
  assert.equal(byEdit.code, 2, byEdit.err);
  assert.match(byEdit.err, DECLARE_RE);
  assert.ok(byEdit.err.includes(DECLARED_FILE), byEdit.err);
  const byRedirect = bash(root, `echo '${RECORD_BODY}' > ${DECLARED_FILE}`, 'tdd-implementer');
  assert.equal(byRedirect.code, 2, byRedirect.err);
  assert.match(byRedirect.err, DECLARE_RE);
});

test('coordinator-loop-fixes AC-1 T19 declared.json is a main-session gate, and the main session\'s write of it is allowed', () => {
  const root = repo({ changes: { feat: approved } });
  assert.deepEqual(classify(root, 'feat', DECLARED_FILE), { kind: 'gate', owner: '' });
  assert.deepEqual(classify(root, null, 'openspec/changes/other/declared.json'), { kind: 'gate', owner: '' }, 'in any change folder');
  assert.equal(edit(root, DECLARED_FILE).code, 0, 'by Write');
  assert.equal(bash(root, `echo '${RECORD_BODY}' > ${DECLARED_FILE}`).code, 0, 'by redirect');
});

// Invariant: an end line sets the run's `ended` only when it names the run's change (D-2). Layer: guard's runOf on given events. Suite: guard.
const typedChange = { typed: { name: 'devkit', args: 'change add the feature' } };
const printed = (text) => ({ texts: [text], stdout: text });

test('coordinator-loop-fixes AC-2 T20 runOf: an end line naming the run\'s change sets ended', () => {
  const own = [typedChange, printed('devkit-run: feat\n{"version":1}'), printed('devkit-end: feat waiting-for-owner\nThe change feat is paused.')];
  const r = GUARD.runOf(null, own);
  assert.equal(r?.change, 'feat');
  assert.equal(r?.ended, 'waiting-for-owner');
  const later = GUARD.runOf(null, [...own, printed('devkit-end: other blocked\nThe change other stopped.')]);
  assert.equal(later?.ended, 'waiting-for-owner', 'a later end of another change leaves it as it was');
});

test('coordinator-loop-fixes AC-2 T21 runOf: an end line naming another change leaves ended null', () => {
  const r = GUARD.runOf(null, [typedChange, printed('devkit-run: feat\n{"version":1}'), printed('devkit-end: other blocked\nThe change other stopped.')]);
  assert.equal(r?.change, 'feat');
  assert.equal(r?.ended, null);
});

const DECLARE_LINE = 'node plugins/openspec/hooks/change-loop.mjs declare feat review-round --param words=x';
const QUOTED_LINE = 'node "$CLAUDE_PLUGIN_ROOT/hooks/change-loop.mjs" declare feat gate-red --param phase=1';

test('coordinator-loop-fixes AC-1 T98 guardBash: a subagent running change-loop.mjs declare is refused, naming the main session', () => {
  const root = repo({ changes: { feat: approved } });
  const r = bash(root, DECLARE_LINE, 'tdd-implementer');
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, DECLARE_CMD_RE);
});

// A node option word between `node` and the script path (review round 1): the call is the same declare.
const OPTION_LINES = [
  'node --no-warnings plugins/openspec/hooks/change-loop.mjs declare feat review-round --param words=x',
  'node -- plugins/openspec/hooks/change-loop.mjs declare feat gate-red --param phase=1',
  'node --no-warnings --stack-size=2000 "$CLAUDE_PLUGIN_ROOT/hooks/change-loop.mjs" declare feat review-round --stdin words',
];

test('coordinator-loop-fixes AC-1 T99 guardBash: a quoted plugin path, a node option and a cd before the call are refused too, and the main session\'s are allowed', () => {
  const root = repo({ changes: { feat: approved } });
  const scratch = tmpFolder('devkit-guard-scratch-');
  for (const command of [QUOTED_LINE, `cd ${scratch} && ${DECLARE_LINE}`, `cd ${scratch} && ${QUOTED_LINE}`, ...OPTION_LINES, `cd ${scratch} && ${OPTION_LINES[0]}`]) {
    const r = bash(root, command, 'tdd-implementer');
    assert.equal(r.code, 2, `${command}: ${r.err}`);
    assert.match(r.err, DECLARE_CMD_RE, command);
  }
  for (const command of OPTION_LINES) {
    const r = bash(root, command);
    assert.equal(r.code, 0, `the main session: ${command}: ${r.err}`);
  }
});

test('coordinator-loop-fixes AC-1 T100 guardBash: the main session\'s declare commands are allowed', () => {
  const root = repo({ changes: { feat: approved } });
  for (const command of [DECLARE_LINE, QUOTED_LINE]) {
    const r = bash(root, command);
    assert.equal(r.code, 0, `${command}: ${r.err}`);
  }
});

test('coordinator-loop-fixes AC-1 T101 guardBash: a subagent running next or reply of change-loop.mjs is allowed', () => {
  const root = repo({ changes: { feat: approved } });
  for (const command of ['node plugins/openspec/hooks/change-loop.mjs next feat --lang en', 'node plugins/openspec/hooks/change-loop.mjs reply waiting-pause --param id=feat']) {
    const r = bash(root, command, 'tdd-implementer');
    assert.equal(r.code, 0, `${command}: ${r.err}`);
  }
});

test('coordinator-loop-fixes AC-1 T102 guardBash: a commit message and a heredoc body naming the declare command are allowed', () => {
  const root = repo({ changes: { feat: approved } });
  const commit = bash(root, 'git commit -m "add the declare verb to change-loop.mjs"', 'tdd-implementer');
  assert.equal(commit.code, 0, commit.err);
  const heredoc = bash(root, `cat > openspec/changes/feat/notes.md <<'EOF'\n${DECLARE_LINE}\nEOF`, 'tdd-implementer');
  assert.equal(heredoc.code, 0, heredoc.err);
});

test('coordinator-loop-fixes AC-1 T103 guardBash: in a project with no devkit schema a subagent\'s declare command is allowed', () => {
  const root = repo({ changes: { feat: approved } });
  writeFileSync(join(root, 'openspec', 'config.yaml'), 'schema: spec-driven\n');
  const r = bash(root, DECLARE_LINE, 'tdd-implementer');
  assert.equal(r.code, 0, r.err);
});

test('coordinator-loop-fixes AC-1 T104 another change\'s declared.json is refused to a subagent, and declareViolation lets the main session through', () => {
  const root = repo({ changes: { feat: approved, other: approved }, branch: 'feat' });
  const f = 'openspec/changes/other/declared.json';
  const r = edit(root, f, 'tdd-implementer');
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, DECLARE_RE);
  assert.equal(bash(root, `echo '${RECORD_BODY}' > ${f}`, 'tdd-implementer').code, 2, 'by redirect');
  assert.equal(GUARD.declareViolation?.(DECLARE_LINE, ''), null);
  assert.equal(typeof GUARD.declareViolation?.(DECLARE_LINE, 'tdd-implementer'), 'string');
});

// ---------------------------------------------------------------- coordinator-loop-fixes: the verifier's proof folder (D-8)
// Invariant: pr-verifier writes evidence.md and any file under the active change's proof/ folder, by Write and by shell redirect,
// and nothing else; its refusal names those two places; every other writer's rule under proof/ is as before. Layer: guard's
// inProofFolder and writeViolation, through `guard edit` and `guard bash`. Suite: guard.

const PROOF = 'openspec/changes/feat/proof';
const VERIFIER_PLACES = /evidence\.md.*proof\//;

test('coordinator-loop-fixes AC-12 T70 pr-verifier writes proof/run.txt and proof/runs/a.jsonl of the active change: allowed', () => {
  const root = repo({ changes: { feat: approved } });
  for (const f of [`${PROOF}/run.txt`, `${PROOF}/runs/a.jsonl`]) {
    const r = edit(root, f, 'pr-verifier');
    assert.equal(r.code, 0, `${f}: ${r.err}`);
  }
  assert.equal(GUARD.inProofFolder?.(root, 'feat', `${PROOF}/runs/a.jsonl`), true, 'inProofFolder');
  assert.equal(GUARD.inProofFolder?.(root, 'feat', join(root, PROOF, 'run.txt')), true, 'an absolute path');
  assert.equal(GUARD.inProofFolder?.(root, 'feat', 'openspec/changes/feat/proofs/a.txt'), false, 'a folder whose name only starts with proof');
  assert.equal(GUARD.inProofFolder?.(root, 'feat', 'openspec/changes/other/proof/a.txt'), false, 'another change');
});

test('coordinator-loop-fixes AC-12 T71 pr-verifier redirects into proof/out.txt: allowed; into design.md: refused', () => {
  const root = repo({ changes: { feat: approved } });
  const into = bash(root, `node run.mjs > ${PROOF}/out.txt`, 'pr-verifier');
  assert.equal(into.code, 0, into.err);
  const design = bash(root, 'echo x > openspec/changes/feat/design.md', 'pr-verifier');
  assert.equal(design.code, 2, design.err);
  assert.match(design.err, VERIFIER_PLACES);
});

test('coordinator-loop-fixes AC-12 T72 pr-verifier writes proposal.md, other/proof/a.txt and src/a.ts: each refused', () => {
  const root = repo({ changes: { feat: approved, other: approved }, branch: 'feat' });
  for (const f of ['openspec/changes/feat/proposal.md', 'other/proof/a.txt', 'src/a.ts', 'openspec/changes/other/proof/a.txt']) {
    const r = edit(root, f, 'pr-verifier');
    assert.equal(r.code, 2, `${f}: ${r.err}`);
    assert.match(r.err, VERIFIER_PLACES, f);
  }
});

test('coordinator-loop-fixes AC-12 T73 tdd-implementer and the main session write under proof/ as before; change-planner writing evidence.md is still refused', () => {
  const root = repo({ changes: { feat: approved } });
  assert.equal(edit(root, `${PROOF}/run.txt`, 'tdd-implementer').code, 0, 'tdd-implementer');
  assert.equal(edit(root, `${PROOF}/run.txt`).code, 0, 'the main session');
  assert.equal(bash(root, `echo x > ${PROOF}/out.txt`).code, 0, 'the main session by redirect');
  assert.equal(edit(root, 'openspec/changes/feat/evidence.md', 'change-planner').code, 2, 'change-planner');
  assert.equal(edit(root, `${PROOF}/run.txt`, 'code-quality-reviewer').code, 2, 'a reviewer');
});

// ---------------------------------------------------------------- coordinator-loop-fixes: a change's own settings block (D-22)
// Invariant: a change's `.openspec.yaml` is read from its `x-devkit:` block when it has one, else from its `devkit:` block; the flat
// `x-devkit-*` keys open no block; `parseDevkitBlock` with no key reads only `devkit:`. Layer: changeDevkitBlock and
// parseDevkitBlock. Suite: guard.

const X_SETTINGS = 'x-devkit:\n  budget: 2000000\n  models:\n    review: opus\n';
const OLD_SETTINGS = 'devkit:\n  budget: 5\n  models:\n    design: haiku\n';
const settingsOf = (block) => [block.budget, [...block.models]];

test('coordinator-loop-fixes AC-19 T135 changeDevkitBlock reads the x-devkit block, else the devkit block, and the flat keys open none', () => {
  assert.equal(typeof GUARD.changeDevkitBlock, 'function', 'changeDevkitBlock is exported');
  assert.deepEqual(settingsOf(GUARD.changeDevkitBlock(`schema: devkit\n${X_SETTINGS}`)), ['2000000', [['review', 'opus']]], 'an x-devkit: block');
  assert.deepEqual(settingsOf(GUARD.changeDevkitBlock(`schema: devkit\n${OLD_SETTINGS}`)), ['5', [['design', 'haiku']]], 'only a devkit: block, as today');
  assert.deepEqual(settingsOf(GUARD.changeDevkitBlock(`schema: devkit\n${OLD_SETTINGS}${X_SETTINGS}`)), ['2000000', [['review', 'opus']]], 'both: the x-devkit: block alone');
  assert.deepEqual(settingsOf(GUARD.changeDevkitBlock(`schema: devkit\n${X_SETTINGS}${OLD_SETTINGS}`)), ['2000000', [['review', 'opus']]], 'both, in the other order');
  const flat = 'schema: devkit\nx-devkit-version: 0.1.0\nx-devkit-flow: 2\nx-devkit-budget: 5\n  budget: 7\n';
  assert.deepEqual(settingsOf(GUARD.changeDevkitBlock(flat)), [undefined, []], 'the flat keys open no block');
  assert.deepEqual(settingsOf(GUARD.parseDevkitBlock(flat, 'x-devkit')), [undefined, []]);
  assert.deepEqual(settingsOf(GUARD.parseDevkitBlock(`schema: devkit\n${X_SETTINGS}`)), [undefined, []], 'parseDevkitBlock with no key reads no x-devkit: block');
});

// ---------------------------------------------------------------- /devkit setup (project-setup D-1)

// A transcript of `lines`, as the hooks read it.
const setupTranscript = (...lines) => ({ transcript_path: transcriptOf(lines) });

// Invariant: a typed /devkit setup ends the hold of a /devkit change run, as any other typed command does, with no code of its own.
// Layer: guard.mjs#runOf. Suite: guard. Passes on the base (project-setup D-1).
test('setup AC-1 guard: a typed /devkit setup ends a /devkit change run', () => {
  const marker = toolResultLine('devkit-run: feat\n{"version":1}');
  assert.equal(GUARD.runOf(setupTranscript(typedLine('change add an export'), marker))?.change, 'feat', 'the fixture is a change run');
  assert.equal(GUARD.runOf(setupTranscript(typedLine('change add an export'), marker, typedLine('setup'))), null);
  assert.equal(GUARD.runOf(setupTranscript(typedLine('change add an export'), marker, typedLine('setup', '/devkit-openspec:devkit'))), null, 'plugin-scoped');
});

// Invariant: a typed /devkit setup ends the hold of a /devkit roadmap run, and a typed /devkit status keeps it. Layer:
// guard.mjs#roadmapRunOf. Suite: guard. Passes on the base (project-setup D-1).
test('setup AC-1 guard: a typed /devkit setup ends a /devkit roadmap run and /devkit status does not', () => {
  const marker = toolResultLine('devkit-roadmap: 2\n{}');
  assert.deepEqual(GUARD.roadmapRunOf(setupTranscript(typedLine('roadmap 2'), marker, typedLine('status'))), { command: 'roadmap 2', stopping: false }, 'status keeps the run');
  assert.equal(GUARD.roadmapRunOf(setupTranscript(typedLine('roadmap 2'), marker, typedLine('setup'))), null);
  assert.equal(GUARD.roadmapRunOf(setupTranscript(typedLine('roadmap 2'), marker, typedLine('status'), typedLine('setup'))), null, 'status, then setup');
});

// ---------------------------------------------------------------- the Setup section of the devkit skill (project-setup D-5 to D-7)

const DEVKIT_SKILL_MD = join(here, '..', 'skills', 'devkit', 'SKILL.md');
// The text of the devkit skill from `from` to the next `to` after it (the end of the file when there is none).
function skillPart(from, to) {
  const md = readFileSync(DEVKIT_SKILL_MD, 'utf8');
  const at = md.indexOf(from);
  assert.ok(at >= 0, `the devkit skill holds ${from}`);
  const end = md.indexOf(to, at + from.length);
  return md.slice(at, end < 0 ? md.length : end);
}

// Invariant: /devkit setup is a typed verb of the devkit skill, listed right after status, and Start sends it to the Setup
// section whatever the driver, so a re-run on the compozy driver runs the setup. Layer: skill text. Suite: guard.
test('setup AC-1 skill: the hint lists setup right after status, the description names /devkit setup, the skill stays not model-invocable, and Start sends setup to the Setup section on every driver', () => {
  const fm = skillPart('---\n', '\n---\n').split('\n');
  assert.ok(fm.includes('argument-hint: "change [<request> | <change-id> | <Jira key or link>] | roadmap [<name>] [round <k>] [<n> | stop] | status | setup | train | project [<name>]"'), 'the hint'); // the hint names no tick word
  assert.ok(fm.includes('disable-model-invocation: true'), 'typed only');
  const description = /^description: "(.*)"$/m.exec(fm.join('\n'))?.[1] ?? '';
  assert.ok(description.includes('/devkit train departs the boarded changes of a project with a delivery train, together on one train. /devkit setup sets the project up for the devkit flow, or updates its setup.'), 'the setup sentence right after the train sentence');
  assert.ok(description.includes('/devkit status, /devkit setup, /devkit train or /devkit project [<name>].'), 'the Use when list');
  const start = skillPart('\n## Start\n', '\n## On the CompozyOS driver\n');
  const say = start.split('\n').find((l) => l.startsWith('- `not-built`')) ?? '';
  assert.ok(say.includes('`setup-no-repo`'), 'setup-no-repo says its reply');
  assert.ok(say.endsWith("When the JSON's `settings.driver` is `compozy` and the mode is neither `setup` nor `setup-no-repo`, read the next section instead of the lines below."), say);
  assert.match(start, /^- `setup`: the Setup section below, in `root`, whatever the driver/m);
  assert.doesNotMatch(skillPart('\n## On the CompozyOS driver\n', '\n## A new change\n'), /^- `setup/m, 'the CompozyOS section gains no setup item');
});

// Invariant: the kit is a question of its own, asked from the plan's `kit` and the driver, and a re-run of an installed kit runs the
// installer again with no question. Layer: skill text (step 8). Suite: guard.
test('setup AC-6 skill: step 8 asks the kit apart from the driver, runs kit-installer on yes and enables devkit-compozy, writes nothing on no, and the compozy driver installs the kit', () => {
  const step = skillPart('8. **The CompozyOS kit.**', '9. **Report**');
  assert.match(step, /Ask whether to install the kit, one question, when the plan's `kit` is `absent` and the driver[^\n]* is not `compozy`/);
  assert.match(step, /A no writes nothing for the kit/);
  assert.match(step, /A yes, or the driver `compozy`, runs `node <skill-dir>\/scripts\/kit-installer\.mjs <project-root>`/);
  assert.match(step, /`devkit-compozy` added to `--packs`/);
  assert.match(step, /When the plan's `kit` is `installed`, ask no kit question: the installer runs again/);
  assert.match(skillPart('5. **Write `openspec/config.yaml`.**', '6. **Check.**'), /`driverNotBuilt`/, 'a present driver not built is said, never asked');
});

// Invariant: the setup copies no checker, and names the devkit-openspec version, each pack not enabled and a CI pin that differs.
// Layer: skill text (steps 2 and 9). Suite: guard.
test('setup AC-5 skill: the Setup section copies no checker, names the version, the packs not enabled and a CI pin that differs', () => {
  const setup = skillPart('\n## Setup\n', '\n## Roadmap\n');
  assert.match(setup, /copies no checker/);
  assert.doesNotMatch(setup, /\b(guard|flow-check|deliver-check|merge-setup)\.mjs\b/, 'no checker is named for copying');
  const step2 = skillPart('2. **Opt the project in.**', '3. **Initialize OpenSpec**');
  const dry = step2.indexOf('node <skill-dir>/scripts/project-settings.mjs <project-root> --packs <list> --dry-run --json');
  assert.ok(dry >= 0, 'the packs dry run');
  assert.ok(dry < step2.indexOf('node <skill-dir>/scripts/project-settings.mjs <project-root>`'), 'the dry run comes before the opt-in');
  assert.match(step2, /each item whose `action` is not `ok`, by its pack/);
  const report = skillPart('9. **Report**', '\n## Roadmap\n');
  assert.match(report, /the schemas come from devkit-openspec <the plan's `pluginVersion`>/);
  assert.match(report, /`ciPin`[^\n]*differs from `v<pluginVersion>`[^\n]*the `workflow` item of step 7 moves it/);
  assert.match(report, /`\/devkit change <what to do>`/, 'the first command');
});

// Invariant: the ship mode is asked in step 5 with the plan's default suggested, merge_method only when the mode merges, and
// the GitHub step asks one question per item. Layer: skill text (steps 5 and 7). Suite: guard.
test('setup AC-7 skill: step 5 asks the ship mode with merge suggested and step 7 asks one question per item', () => {
  const step5 = skillPart('5. **Write `openspec/config.yaml`.**', '6. **Check.**');
  assert.match(step5, /the `missing` questions in order, one question each/);
  assert.match(step5, /its `options` with its `default` suggested/);
  assert.match(step5, /Skip `ship` when the delivery answer is a model/);
  assert.match(step5, /Skip `merge_method` when the mode does not merge/);
  const step7 = skillPart('7. **GitHub (merge mode).**', '8. **The CompozyOS kit.**');
  assert.match(step7, /Runs when the mode merges/);
  assert.match(step7, /one question per item/);
  assert.match(step7, /`ship` and `merge_method` are asked in step 5, `merge` suggested/);
  assert.doesNotMatch(step7, /only if the owner asks/);
});

// Invariant: when GitHub refuses the ruleset, the session tells the owner that the ship map step 5 wrote stays merge and that the
// owner changes it to pr or plan by hand, since a re-run never rewrites a present ship map (ADR 0002). Layer: skill text (step 7).
// Suite: guard.
test('setup AC-7 skill: a blocked ruleset tells the owner the written ship map stays merge and is changed to pr or plan by hand', () => {
  const step7 = skillPart('7. **GitHub (merge mode).**', '8. **The CompozyOS kit.**');
  const blocked = step7.split('\n').find((line) => line.includes('A `ruleset` that reads `blocked`'));
  assert.ok(blocked, 'step 7 has the ruleset-blocked bullet');
  assert.match(blocked, /`ship:` map[^\n]*stays `merge`/);
  assert.match(blocked, /changes it to `pr` or `plan` by hand in `openspec\/config\.yaml`/);
  assert.match(blocked, /never rewrites a `ship:` map already present/);
});

// Invariant: an old project's configuration, settings and schemas run /devkit change with no setup step, and the change's
// readout reads. Layer: startMode, open and flow-check on the old-setup fixture. Suite: guard. Passes on the base: old projects
// already work, and it guards the later tasks.
test('setup AC-8 old project: the configuration the old skill wrote opens a change with no setup step and its readout reads', () => {
  const fixture = join(here, '..', 'skills', 'devkit', 'scripts', 'fixtures', 'old-setup');
  const config = readFileSync(join(fixture, 'config.yaml'), 'utf8');
  assert.equal(/^devkit:/m.test(config), false, 'every line of its devkit example is a comment');
  // roundRepo copies the pack's schemas into openspec/schemas, as install-schemas.sh does.
  const t = roundRepo({ roadmap: '# Roadmap\n', config, files: { '.claude/settings.json': readFileSync(join(fixture, 'settings.json'), 'utf8') } });
  const start = startRun(t.main, 'change add an export');
  assert.equal(start.code, 0, start.stdout + start.stderr);
  assert.deepEqual([startBody(start).mode, startBody(start).settings.driver], ['new', 'claude']);
  const opened = openRun(t.main, 'add-an-export', { script: 'devkit-lite', why: 'small', request: 'add an export\n' });
  assert.equal(opened.code, 0, opened.stdout + opened.stderr);
  const readout = spawnSync(process.execPath, [join(here, 'flow-check.mjs'), 'add-an-export', '--lang', 'en'], { cwd: join(t.main, '.claude', 'worktrees', 'add-an-export'), env: { ...process.env, ...clean }, encoding: 'utf8' });
  // A change just opened waits for the owner's grill: the readout exits 1 (3 is the checker's error), with no error line.
  assert.equal(readout.status, 1, readout.stdout + readout.stderr);
  assert.equal(readout.stderr, '');
  assert.ok(readout.stdout.startsWith('Change add-an-export (devkit-lite script)\n'), readout.stdout);
  assert.match(readout.stdout, /^ +1 +Open the change +passed$/m);
});

// Invariant: step 5 writes outside the block only what `fill` names, and the block only through the block writer, so a re-run
// with nothing to fill writes nothing. Layer: skill text (step 5). Suite: guard.
test('setup AC-4 skill: step 5 writes schema, context, rules and operations only where fill names them, and the block only through setup-block.mjs apply', () => {
  const step = skillPart('5. **Write `openspec/config.yaml`.**', '6. **Check.**');
  assert.ok(step.includes('node <skill-dir>/scripts/setup-block.mjs plan <project-root> --json'), 'the plan first');
  assert.ok(step.includes('Every part of `openspec/config.yaml` that `fill` does not name stays as it is: a re-run with an empty `fill` and nothing `missing` writes nothing.'), 'the pinned sentence');
  for (const part of ['`schema` in `fill`', '`context` in `fill`', '`rules` or `operations` in `fill`']) assert.ok(step.includes(part), part); // D-7's wording
  assert.ok(step.includes("node <skill-dir>/scripts/setup-block.mjs apply <project-root> <<'DEVKIT_SETUP'"), 'apply through the quoted heredoc');
  assert.match(step, /the `devkit:` block, the `ship:` map and `merge_method` only through `setup-block\.mjs apply`/);
  assert.match(step, /`kept`/);
  for (const old of [/set `schema: devkit-lite` as the default/, /merge in only the missing/, /Fill `context` from the repo/]) assert.doesNotMatch(step, old);
});

// Invariant: ADR 0026, whose Decision names the suite's folders, records that this change moved two of them: a dated Note naming
// the new folders and the Amended-by line, ADR <n> (this change's record, its number taken from its file name, as task 6.7 does)
// naming ADR 0026 in its Amends line, and the ADR list of openspec/config.yaml saying so. Layer: the repository's records.
// Suite: guard.
test('setup AC-2 records: ADR 0026 notes the two moved suite folders and is amended by the setup record', () => {
  const root = join(here, '..', '..', '..');
  const dir = join(root, 'docs', 'adr');
  const record = readdirSync(dir).filter((f) => f.endsWith('-one-setup-verb-replaces-the-two-setup-skills.md'));
  assert.equal(record.length, 1, 'one setup record');
  const n = record[0].slice(0, 4);
  const adr26 = readFileSync(join(dir, '0026-the-devkit-test-suite-runs-by-file-in-parallel.md'), 'utf8');
  const header = adr26.split('\n## Context')[0];
  assert.ok(header.split('\n').includes(`- Amended by ADR ${n} (${record[0]})`), 'ADR 0026 has the Amended-by line in its header');
  const note = adr26.split('\n').filter((line) => line.startsWith('Note (project-setup, 2026-11-24)'));
  assert.equal(note.length, 1, 'one project-setup Note');
  for (const folder of ['plugins/openspec/skills/devkit/scripts/', 'plugins/compozy/kit/scripts/', `ADR ${n}`]) assert.ok(note[0].includes(folder), folder);
  const amends = readFileSync(join(dir, record[0]), 'utf8').split('\n## Context')[0];
  assert.match(amends, /ADR 0026\s+\(0026-the-devkit-test-suite-runs-by-file-in-parallel\.md\)/, 'the setup record amends ADR 0026');
  assert.ok(readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8').includes(`0026 the devkit test suite runs by file in parallel, each file in its own temporary folder, amended by ${n};`),
    'the ADR list of openspec/config.yaml');
});

// Invariant: outside the history (records, past changelog entries, change folders, train records), the two fixture folders that
// hold a past commit's bytes and the canonical requirement blocks this change's delta MODIFIES, no file of the working tree
// names a removed setup skill, and neither skill folder exists. Layer: the repository's files (working tree, never git history).
// Suite: guard. The names are built by concatenation so that this file names neither (project-setup D-9, N-10).
test('setup AC-2 tree: no file outside the history names the removed setup skills, and neither skill folder exists', () => {
  const root = join(here, '..', '..', '..');
  const removed = ['openspec' + '-setup', 'compozy' + '-setup'];
  assert.equal(existsSync(join(root, 'plugins', 'openspec', 'skills', removed[0])), false, 'the OpenSpec setup skill folder is gone');
  assert.equal(existsSync(join(root, 'plugins', 'compozy', 'skills', removed[1])), false, 'the kit setup skill folder is gone');
  // D-9 point 1, history; point 2, the two fixture folders that hold a past commit's bytes.
  const skipped = [/^\.git\//, /(^|\/)node_modules\//, /^docs\/adr\//, /^openspec\/changes\//, /^openspec\/trains\//, /^CHANGELOG\.md$/,
    /^plugins\/openspec\/skills\/devkit\/scripts\/fixtures\/old-setup\//, /^plugins\/openspec\/hooks\/fixtures\/c561553\//];
  // D-9 point 3: the delta's MODIFIED headers, read from the change folder or, once archived, from its archive folder.
  const changes = join(root, 'openspec', 'changes');
  const archive = join(changes, 'archive');
  const archived = existsSync(archive) ? readdirSync(archive).filter((d) => d.endsWith('-project-setup')) : [];
  const deltaDir = existsSync(join(changes, 'project-setup')) ? join(changes, 'project-setup') : archived.length ? join(archive, archived[0]) : null;
  const modified = (capability) => {
    const file = deltaDir && join(deltaDir, 'specs', capability, 'spec.md');
    if (!file || !existsSync(file)) return new Set();
    const text = readFileSync(file, 'utf8');
    const at = text.indexOf('## MODIFIED Requirements');
    if (at === -1) return new Set();
    const next = text.indexOf('\n## ', at + 1);
    const section = text.slice(at, next === -1 ? undefined : next);
    return new Set([...section.matchAll(/^### Requirement: (.+)$/gm)].map((m) => m[1].trim()));
  };
  const blocks = new Map(['project-setup', 'compozy-kit-setup'].map((c) => [`openspec/specs/${c}/spec.md`, modified(c)]));
  const listed = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(listed.status, 0, listed.stderr);
  const stray = [];
  for (const f of listed.stdout.split('\0').filter(Boolean)) {
    if (skipped.some((r) => r.test(f)) || !existsSync(join(root, f))) continue;
    let text;
    try { text = readFileSync(join(root, f), 'utf8'); } catch { continue; } // a folder (a nested repository) is not a file
    if (text.includes('\0')) continue;
    const headers = blocks.get(f);
    let inSkipped = false;
    text.split('\n').forEach((line, i) => {
      if (headers) {
        const req = /^### Requirement: (.+)$/.exec(line);
        if (req) inSkipped = headers.has(req[1].trim());
        else if (/^## /.test(line)) inSkipped = false;
        if (inSkipped) return;
      }
      if (removed.some((name) => line.includes(name))) stray.push(`${f}:${i + 1}: ${line.trim().slice(0, 120)}`);
    });
  }
  assert.deepEqual(stray, [], 'no file outside the history names a removed setup skill');
});

// Invariant: `delivery.live` of the `devkit` block is read as `delivery.train` is: a command, an unclosed quote refused, no key none (helper-conductor D-25, field fact 13).
// Layer: guard.mjs#parseDevkitBlock and #liveSetting. Suite: guard.
test('conductor AC-22 live setting: liveSetting reads the key, an unclosed quote is refused, no key gives none', () => {
  const block = (lines) => GUARD.parseDevkitBlock(`devkit:\n  delivery:\n    model: trunk-auto\n${lines}`);
  assert.deepEqual(GUARD.liveSetting(block('    live: "node scripts/test-suite.mjs a.test.mjs b.test.mjs"\n')), { command: 'node scripts/test-suite.mjs a.test.mjs b.test.mjs', problem: null });
  assert.deepEqual(GUARD.liveSetting(block("    live: 'sh -c true'\n")), { command: 'sh -c true', problem: null });
  const open = GUARD.liveSetting(block('    live: "node x\n'));
  assert.deepEqual([open.command, open.problem.kind, open.problem.setting], [null, 'unknown', 'delivery-live']);
  assert.deepEqual(GUARD.liveSetting(block('')), { command: null, problem: null });
  assert.deepEqual(GUARD.liveSetting(block('    live:\n')), { command: null, problem: null }, 'an empty value is no command');
  assert.deepEqual(GUARD.liveSetting(null), { command: null, problem: null });
  assert.equal(GUARD.parseDevkitBlock('devkit:\n  live: "x"\n').delivery.live, undefined, 'a key outside delivery is not the live setting');
  assert.deepEqual(GUARD.trainSetting(block('    train: "t"\n    live: "l"\n')), { suite: 't', problem: null }, 'the live key leaves the train setting alone');
  const root = tmpFolder('devkit-live-');
  mkdirSync(join(root, 'openspec'), { recursive: true });
  writeFileSync(join(root, 'openspec', 'config.yaml'), 'schema: devkit\ndevkit:\n  delivery:\n    model: trunk\n    live: "echo live"\n');
  assert.deepEqual(GUARD.readLiveSetting(root), { command: 'echo live', problem: null });
  assert.deepEqual(GUARD.readLiveSetting(join(root, 'nowhere')), { command: null, problem: null });
});

// Invariant: a quoted settings value is read to its unescaped closing quote as YAML reads it (helper-conductor D-35, finding (a)): inside double quotes \" is a quote and \\ a backslash, inside single
// quotes '' is a quote, any other backslash is kept as written; an escaped quote closes nothing. Layer: guard.mjs#plainValue, #quotedValue, #trainSetting and #liveSetting. Suite: guard.
const trainBlock = (value) => GUARD.parseDevkitBlock(`devkit:\n  delivery:\n    model: trunk-auto\n    train: ${value}\n`);
test('conductor AC-18 settings: a double-quoted value reads \\\" as a quote and \\\\ as a backslash, so the train is the whole command', () => {
  const quoted = '"node -e \\"process.exit(0)\\""';
  assert.equal(GUARD.plainValue(quoted), 'node -e "process.exit(0)"');
  assert.equal(GUARD.plainValue(`${quoted} # note`), 'node -e "process.exit(0)"', 'a trailing comment is not read');
  assert.equal(GUARD.plainValue('"a\\\\b"'), 'a\\b');
  assert.equal(GUARD.plainValue('"a\\nb"'), 'a\\nb', 'any other backslash is kept as written');
  assert.deepEqual(GUARD.trainSetting(trainBlock(quoted)), { suite: 'node -e "process.exit(0)"', problem: null });
  assert.deepEqual(GUARD.trainSetting(trainBlock(`${quoted} # note`)), { suite: 'node -e "process.exit(0)"', problem: null });
  assert.deepEqual(GUARD.liveSetting(GUARD.parseDevkitBlock(`devkit:\n  delivery:\n    model: trunk-auto\n    live: ${quoted}\n`)), { command: 'node -e "process.exit(0)"', problem: null });
});

test('conductor AC-18 settings: an escaped quote closes no value, so a train ending in \\\" is refused, and a single-quoted value reads \'\' as a quote', () => {
  assert.deepEqual(GUARD.trainSetting(trainBlock('"npm test \\"')), { suite: null, problem: { kind: 'unknown', setting: 'delivery-train', value: 'npm test "' } });
  const live = GUARD.liveSetting(GUARD.parseDevkitBlock('devkit:\n  delivery:\n    model: trunk-auto\n    live: "npm test \\"\n'));
  assert.deepEqual([live.command, live.problem.kind, live.problem.setting], [null, 'unknown', 'delivery-live']);
  assert.equal(GUARD.plainValue("'it''s'"), "it's");
  assert.equal(GUARD.plainValue("'a\\b'"), 'a\\b', 'a backslash in single quotes is kept as written');
});

test('conductor AC-18 settings: flow-check reads with guard\'s plainValue, and the file\'s train reaches readTrainSetting and readDevkitSettings whole', () => {
  assert.equal(FC.plainValue, GUARD.plainValue);
  const root = tmpFolder('devkit-settings-quote-');
  mkdirSync(join(root, 'openspec'), { recursive: true });
  writeFileSync(join(root, 'openspec', 'config.yaml'), 'schema: devkit\ndevkit:\n  delivery:\n    model: trunk-auto\n    train: "node -e \\"process.exit(0)\\""\n');
  assert.deepEqual(GUARD.readTrainSetting(root), { suite: 'node -e "process.exit(0)"', problem: null });
  assert.equal(readDevkitSettings(root).train.suite, 'node -e "process.exit(0)"');
});

// Invariant: every file this repository's own `delivery.live` command runs exists and is a test file of the suite's map (helper-conductor D-25, field fact 13): a base merge that splits a file must edit the command.
// Layer: openspec/config.yaml `devkit.delivery.live`, read by guard.mjs#readLiveSetting. Suite: guard.
test('conductor AC-22 live-check: every file of this repository\'s delivery.live command exists and is mapped in scripts/test-map.json', () => {
  const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
  const { command, problem } = GUARD.readLiveSetting(repo);
  assert.equal(problem, null);
  assert.ok(command, 'this repository sets delivery.live');
  const files = command.split(/\s+/).filter((word) => word.endsWith('.test.mjs'));
  assert.ok(files.length > 0, 'the command names test files');
  const map = JSON.parse(readFileSync(join(repo, 'scripts', 'test-map.json'), 'utf8'));
  const mapped = new Set([...map.slow, ...Object.values(map.files).flat()]);
  const missing = files.filter((file) => !existsSync(join(repo, file)));
  const unmapped = files.filter((file) => !mapped.has(file));
  assert.deepEqual(missing, [], 'every file of delivery.live exists');
  assert.deepEqual(unmapped, [], 'every file of delivery.live is in scripts/test-map.json');
});

// Invariant: the map key of each fixtures module of the split families, the change-loop-<family>-fixtures.mjs files on disk, lists exactly the test files of plugins/openspec/hooks/ that import it by a relative specifier in any import form, so an edit of the module selects every part that uses it and no other (split-parts-loose-ends AC-1, AC-3; split-parts-guard-reach AC-2, AC-3).
// Layer: scripts/test-map.json `files`, against the import specifiers of the test files. Suite: guard.
const FAMILY_MODULE = /^change-loop-([a-z][a-z0-9]*(?:-[a-z0-9]+)*)-fixtures\.mjs$/;
const RELATIVE_SPECIFIER = /(?:\bfrom\s*|^\s*import\s*|\bimport\s*\(\s*)(['"])(\.{1,2}\/[^'"\n]+)\1/gm;
const FIXTURES_MODULE = /(?:^|-)fixtures\.mjs$/;
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const splitFamilies = (names) => names.map((name) => FAMILY_MODULE.exec(name)?.[1]).filter(Boolean).sort();
function splitParts(families, names) {
  if (families.length === 0) return [];
  const part = new RegExp(`^change-loop-(?:${families.map(escapeRegExp).join('|')})(?:-[a-z0-9]+)*\\.test\\.mjs$`);
  return names.filter((name) => part.test(name)).sort();
}
const importedPaths = (file, text) => [...text.matchAll(RELATIVE_SPECIFIER)].map((hit) => posix.join(posix.dirname(file), hit[2]));
const fixturesImporters = (modules, tests) => Object.fromEntries(modules.map((module) => [module,
  Object.keys(tests).filter((path) => importedPaths(path, tests[path]).includes(`plugins/openspec/hooks/${module}`)).sort()]));
function fixturesKeyProblems(files, importers) {
  const problems = [];
  for (const [module, tests] of Object.entries(importers)) {
    const key = `plugins/openspec/hooks/${module}`;
    const listed = files[key] ?? [];
    for (const test of listed) if (!tests.includes(test)) problems.push(`${key} lists ${test}, which does not import it`);
    for (const test of tests) if (!listed.includes(test)) problems.push(`${key} misses ${test}, which imports it`);
  }
  return problems.sort();
}
test('split-parts-loose-ends AC-3 fixtures keys: the map key of each split fixtures module lists exactly the test files that import it', () => {
  const map = JSON.parse(readFileSync(join(repoRoot, 'scripts', 'test-map.json'), 'utf8'));
  const modules = splitFamilies(readdirSync(here)).map((family) => `change-loop-${family}-fixtures.mjs`);
  assert.ok(modules.length > 0, 'the split families are found');
  const tests = Object.fromEntries(readdirSync(here).filter((name) => name.endsWith('.test.mjs'))
    .map((name) => [`plugins/openspec/hooks/${name}`, readFileSync(join(here, name), 'utf8')]));
  const importers = fixturesImporters(modules, tests);
  for (const module of modules) assert.ok(importers[module].length > 0, `${module} has an importer`);
  assert.deepEqual(fixturesKeyProblems(map.files, importers), []);
  const remoteKey = 'plugins/openspec/hooks/change-loop-remote-fixtures.mjs';
  const worker = 'plugins/openspec/hooks/change-loop-remote-worker.test.mjs';
  const jira = 'plugins/openspec/hooks/change-loop-remote-jira.test.mjs';
  const extra = { ...map.files, [remoteKey]: [...map.files[remoteKey].filter((test) => test !== worker), worker] };
  assert.deepEqual(fixturesKeyProblems(extra, importers), [`${remoteKey} lists ${worker}, which does not import it`]);
  const short = { ...map.files, [remoteKey]: map.files[remoteKey].filter((test) => test !== jira) };
  assert.deepEqual(fixturesKeyProblems(short, importers), [`${remoteKey} misses ${jira}, which imports it`]);
});

// Invariant: every part of the split families (change-loop-<family>(-<topic>)?.test.mjs, the families from the fixtures modules on disk) that reads a live document (openspec/roadmap.md, openspec/config.yaml, docs/adr), through a root constant or a reader function of the part or of a fixtures module it imports, is a file of this repository's delivery.live command (ADR 0044 decision 13; split-parts-loose-ends AC-4; split-parts-guard-reach AC-4). The set derived from the files on disk is pinned to the four that read a live document today, so a derivation that finds more or fewer is a red test.
// Layer: openspec/config.yaml `devkit.delivery.live`, read by guard.mjs#readLiveSetting, against the parts' and fixtures modules' source text. Suite: guard.
// A root is found by its own declaration (`const|let|var NAME =`, or a second declarator after a comma) and a balanced argument run that holds up to two nested parentheses.
const ROOT_CONSTANT = /(?:\b(?:const|let|var)\s+|,\s*)([A-Za-z_$][\w$]*)\s*=\s*(?:join|resolve)\((?:[^()\n]|\((?:[^()\n]|\([^()\n]*\))*\))*?(?:,\s*(['"])\.\.\2){3}\s*\)|(?:\b(?:const|let|var)\s+|,\s*)([A-Za-z_$][\w$]*)\s*=\s*(?:fileURLToPath\()?new URL\((['"])\.\.\/\.\.\/\.\.\/?\4/g;
const LIVE_ARGS = String.raw`(?:(['"])openspec\1\s*,\s*(['"])(?:roadmap\.md|config\.yaml)\2|(['"])docs\3\s*,\s*(['"])adr\4|(['"])(?:openspec\/(?:roadmap\.md|config\.yaml)|docs\/adr(?:\/[^'"\n]*)?)\5)`;
const rootConstants = (text) => [...text.matchAll(ROOT_CONSTANT)].map((hit) => hit[1] ?? hit[3]);
function readerFunctions(text, roots) {
  if (roots.length === 0) return [];
  const R = roots.map(escapeRegExp).join('|');
  // A parameter list may hold one level of parentheses (a call as a default); a `{` that ends its line opens a block, read up to the first line that starts with `}`. Only the name is consumed: what follows is a lookahead, so a run-on never hides a later declaration.
  const params = '\\((?:[^()\\n]|\\([^()\\n]*\\))*\\)';
  const block = '[ \\t]*(?=\\n)(?:(?!\\n\\}).)*?';
  const arrow = `(?:${params}|[A-Za-z_$][\\w$]*)\\s*=>(?:[ \\t]*\\{${block}|(?:[ \\t]*\\n)?[^\\n]*)`;
  const expression = `function\\s*${params}\\s*\\{(?:${block}|[^\\n]*)`;
  const assigned = new RegExp(`\\b(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)(?=\\s*=\\s*(?:async\\s*)?(?:${arrow}|${expression})\\bjoin\\(\\s*(?:${R})\\b)`, 'gs');
  const declared = new RegExp(`\\bfunction\\s+([A-Za-z_$][\\w$]*)(?=\\s*\\([^()]*\\)\\s*\\{(?:(?!\\n\\}).)*?\\bjoin\\(\\s*(?:${R})\\b)`, 'gs');
  return [assigned, declared].flatMap((pattern) => [...text.matchAll(pattern)].map((hit) => hit[1]));
}
function readsLiveDocument(text, roots, readers) {
  const calls = [
    ...roots.map((root) => `\\bjoin\\(\\s*${escapeRegExp(root)}\\s*,\\s*`),
    ...readers.map((reader) => `\\b${escapeRegExp(reader)}\\(\\s*`),
  ];
  return calls.length > 0 && new RegExp(`(?:${calls.join('|')})${LIVE_ARGS}`).test(text);
}
function liveReaders(sources, parts) {
  return parts.filter((part) => {
    const reached = new Set([part]);
    for (const file of reached) {
      for (const path of importedPaths(file, sources[file])) if (FIXTURES_MODULE.test(path) && path in sources) reached.add(path);
    }
    const texts = [...reached].map((file) => sources[file]);
    const roots = [...new Set(texts.flatMap(rootConstants))];
    const readers = [...new Set(texts.flatMap((text) => readerFunctions(text, roots)))];
    return readsLiveDocument(sources[part], roots, readers);
  }).sort();
}
function unlistedLiveReaders(liveFiles, readers) {
  return readers.filter((reader) => !liveFiles.includes(reader)).sort();
}
test('split-parts-loose-ends AC-4 live readers: every split part that reads a live document is named by this repository\'s delivery.live command', () => {
  const { command, problem } = GUARD.readLiveSetting(repoRoot);
  assert.equal(problem, null);
  assert.ok(command, 'this repository sets delivery.live');
  const live = command.split(/\s+/).filter((word) => word.endsWith('.test.mjs'));
  const names = readdirSync(here);
  const parts = splitParts(splitFamilies(names), names);
  const sources = Object.fromEntries([...parts, ...names.filter((name) => FIXTURES_MODULE.test(name))]
    .map((name) => [`plugins/openspec/hooks/${name}`, readFileSync(join(here, name), 'utf8')]));
  const readers = liveReaders(sources, parts.map((name) => `plugins/openspec/hooks/${name}`));
  assert.ok(readers.includes('plugins/openspec/hooks/change-loop-compozy.test.mjs'), 'the readRepo form is read');
  assert.ok(readers.includes('plugins/openspec/hooks/change-loop-declared-ends.test.mjs'), 'the join(REPO_ROOT form is read');
  assert.deepEqual(readers, [
    'plugins/openspec/hooks/change-loop-compozy.test.mjs',
    'plugins/openspec/hooks/change-loop-declared-ends.test.mjs',
    'plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs',
    'plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs',
  ]);
  assert.deepEqual(unlistedLiveReaders(live, readers), []);
  const budget = 'plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs';
  assert.deepEqual(unlistedLiveReaders(live.filter((file) => file !== budget), readers), [budget]);
});

// Invariant: each derivation of the split guards finds what it names and nothing else (split-parts-guard-reach AC-1 to AC-4).
// Layer: the pure helpers above, on fixed names and texts. Suite: guard.
test('split-parts-guard-reach AC-1 the map key of scripts/test-map.json lists guard.test.mjs, which is no slow test', () => {
  const map = JSON.parse(readFileSync(join(repoRoot, 'scripts', 'test-map.json'), 'utf8'));
  const guard = 'plugins/openspec/hooks/guard.test.mjs';
  assert.ok(map.files['scripts/test-map.json'].includes(guard), 'the key lists guard.test.mjs');
  assert.ok(!map.slow.includes(guard), 'guard.test.mjs is not slow');
});

test('fixtures-key-floor-nits F-1 the scripts/test-suite.mjs key of scripts/test-map.json lists guard.test.mjs, which imports the runner', () => {
  const map = JSON.parse(readFileSync(join(repoRoot, 'scripts', 'test-map.json'), 'utf8'));
  assert.ok(map.files['scripts/test-suite.mjs'].includes('plugins/openspec/hooks/guard.test.mjs'));
});

test('split-parts-guard-reach AC-2 splitFamilies: a change-loop-<family>-fixtures.mjs name is a family, and no other name is', () => {
  const names = [
    'change-loop-remote-state-fixtures.mjs', 'change-loop-compozy-fixtures.mjs', 'change-loop-fixtures.mjs',
    'deliver-check-fixtures.mjs', 'change-loop-compozy.test.mjs', 'change-loop-zeta-fixtures.mjs.orig',
    'old-change-loop-zeta-fixtures.mjs', 'change-loop-zeta-fixtures-mjs',
  ];
  assert.deepEqual(splitFamilies(names), ['compozy', 'remote-state']);
});

test('split-parts-guard-reach AC-2 a family module with no map key, or with a key that lists a test that does not import it, is a problem, and its exact key is none', () => {
  const module = 'change-loop-zeta-fixtures.mjs';
  const key = `plugins/openspec/hooks/${module}`;
  const importer = 'plugins/openspec/hooks/change-loop-zeta.test.mjs';
  const other = 'plugins/openspec/hooks/change-loop-next.test.mjs';
  const importers = fixturesImporters([module], { [importer]: `import { zeta } from './${module}';`, [other]: '' });
  assert.deepEqual(fixturesKeyProblems({}, importers), [`${key} misses ${importer}, which imports it`]);
  assert.deepEqual(fixturesKeyProblems({ [key]: [other] }, importers), [
    `${key} lists ${other}, which does not import it`,
    `${key} misses ${importer}, which imports it`,
  ]);
  assert.deepEqual(fixturesKeyProblems({ [key]: [importer] }, importers), []);
});

test('split-parts-guard-reach AC-3 importedPaths: a from clause in either quote, on one line or after a multi-line list, names the module, and a mismatched quote or a package name does not', () => {
  const file = 'plugins/openspec/hooks/change-loop-zeta.test.mjs';
  const module = 'plugins/openspec/hooks/m-fixtures.mjs';
  assert.deepEqual(importedPaths(file, "from './m-fixtures.mjs'"), [module]);
  assert.deepEqual(importedPaths(file, 'from "./m-fixtures.mjs"'), [module]);
  assert.deepEqual(importedPaths(file, "import {\n  a,\n} from './m-fixtures.mjs'"), [module]);
  assert.deepEqual(importedPaths(file, "from './m-fixtures.mjs\""), []);
  assert.deepEqual(importedPaths(file, "from 'node:fs'"), []);
});

test('split-parts-guard-reach AC-3 importedPaths: a bare import in either quote names the module, and the same path in a plain string does not', () => {
  const file = 'plugins/openspec/hooks/change-loop-zeta.test.mjs';
  const module = 'plugins/openspec/hooks/m-fixtures.mjs';
  assert.deepEqual(importedPaths(file, "import './m-fixtures.mjs';"), [module]);
  assert.deepEqual(importedPaths(file, 'import "./m-fixtures.mjs";'), [module]);
  assert.deepEqual(importedPaths(file, "const a = 1;\nimport './m-fixtures.mjs';"), [module]);
  assert.deepEqual(importedPaths(file, "const name = './m-fixtures.mjs';"), []);
});

test('split-parts-guard-reach AC-3 importedPaths: an import() in either quote names the module, and a call of another function does not', () => {
  const file = 'plugins/openspec/hooks/change-loop-zeta.test.mjs';
  const module = 'plugins/openspec/hooks/m-fixtures.mjs';
  assert.deepEqual(importedPaths(file, "await import('./m-fixtures.mjs')"), [module]);
  assert.deepEqual(importedPaths(file, 'await import("./m-fixtures.mjs")'), [module]);
  assert.deepEqual(importedPaths(file, "important('./m-fixtures.mjs')"), []);
});

test('split-parts-guard-reach AC-3 importedPaths: a ../ specifier resolves against the folder of the test, and one that resolves elsewhere does not name the module', () => {
  const file = 'plugins/openspec/hooks/change-loop-zeta.test.mjs';
  assert.deepEqual(importedPaths(file, "from '../hooks/m-fixtures.mjs'"), ['plugins/openspec/hooks/m-fixtures.mjs']);
  assert.deepEqual(importedPaths(file, "from './sub/m-fixtures.mjs'"), ['plugins/openspec/hooks/sub/m-fixtures.mjs']);
  assert.deepEqual(importedPaths(file, "from '../m-fixtures.mjs'"), ['plugins/openspec/m-fixtures.mjs']);
});

test('split-parts-guard-reach AC-4 splitParts: a part is a family\'s name alone or with a topic, and no other file is', () => {
  const names = [
    'change-loop-remote-state-budget.test.mjs', 'change-loop-compozy.test.mjs', 'change-loop-compozy-record.test.mjs',
    'change-loop-next.test.mjs', 'change-loop-compozyx.test.mjs', 'change-loop-compozy-fixtures.mjs',
    'old-change-loop-compozy.test.mjs', 'change-loop-compozy.test.mjs.orig', 'change-loop-compozy-test.mjs', 'change-loop-compozy.test-mjs',
  ];
  assert.deepEqual(splitParts(['compozy', 'remote-state'], names), [
    'change-loop-compozy-record.test.mjs', 'change-loop-compozy.test.mjs', 'change-loop-remote-state-budget.test.mjs',
  ]);
  assert.deepEqual(splitParts([], names), []);
});

test('split-parts-guard-reach AC-4 rootConstants: a constant joined three folders up is a root, and one joined fewer folders up or on another folder is not', () => {
  assert.deepEqual(rootConstants("export const REPO_ROOT = join(HERE, '..', '..', '..');"), ['REPO_ROOT']);
  assert.deepEqual(rootConstants('const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");'), ['ROOT']);
  assert.deepEqual(rootConstants("const ROOT = resolve(HERE, '..', '..', '..');"), ['ROOT']);
  assert.deepEqual(rootConstants("const TWO = join(HERE, '..', '..');"), []);
  assert.deepEqual(rootConstants("const WT = join(pt.root, 'wt');"), []);
});

test('split-parts-guard-reach AC-4 rootConstants: a constant made from a new URL three folders up is a root, and one two folders up is not', () => {
  assert.deepEqual(rootConstants("const ROOT = fileURLToPath(new URL('../../../', import.meta.url));"), ['ROOT']);
  assert.deepEqual(rootConstants('const BASE = new URL("../../../", import.meta.url);'), ['BASE']);
  assert.deepEqual(rootConstants("const TWO = new URL('../../', import.meta.url);"), []);
});

test('root-constant-same-line R-1 rootConstants: a root declared as a second declarator is found, with join and with new URL', () => {
  assert.deepEqual(rootConstants("const HERE = here(), ROOT = join(HERE, '..', '..', '..');"), ['ROOT']);
  assert.deepEqual(rootConstants("const HERE = here(), BASE = new URL('../../../', import.meta.url);"), ['BASE']);
});

test('root-constant-same-line R-2 rootConstants: a root declared after another declaration on the same line is found, and the earlier constant is not', () => {
  assert.deepEqual(rootConstants("const HERE = join(x, 'a'); const ROOT = join(HERE, '..', '..', '..');"), ['ROOT']);
});

test('split-parts-guard-reach AC-4 readerFunctions: an arrow function that joins a root is a reader, and one that joins another folder is not', () => {
  const reader = "export const readRepo = (...p) => readFileSync(join(REPO_ROOT, ...p), 'utf8');";
  assert.deepEqual(readerFunctions(reader, ['REPO_ROOT']), ['readRepo']);
  assert.deepEqual(readerFunctions("const tasksOf = (root) => readFileSync(join(root, 'x'), 'utf8');", ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions(reader, []), []);
  assert.deepEqual(readerFunctions('myconst early = (p) => join(REPO_ROOT, p);', ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions('const other = (p) => pathjoin(REPO_ROOT, p);', ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions('const longer = (p) => join(REPO_ROOT_DIR, p);', ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions('const later = async (p) => join(REPO_ROOT, p);', ['REPO_ROOT']), ['later']);
  assert.deepEqual(readerFunctions('const bare = p => join(REPO_ROOT, p);', ['REPO_ROOT']), ['bare']);
  const block = (folder) => `const readBlock = (p) => {\n  return readFileSync(join(${folder}, p), 'utf8');\n};`;
  assert.deepEqual(readerFunctions(block('REPO_ROOT'), ['REPO_ROOT']), ['readBlock']);
  assert.deepEqual(readerFunctions(block('root'), ['REPO_ROOT']), []);
  const wrapped = (folder) => `const readWrapped = (p) =>\n  readFileSync(join(${folder}, p), 'utf8');`;
  assert.deepEqual(readerFunctions(wrapped('REPO_ROOT'), ['REPO_ROOT']), ['readWrapped']);
  assert.deepEqual(readerFunctions(wrapped('root'), ['REPO_ROOT']), []);
  const defaulted = (folder) => `const readDefault = (p = fallback()) => readFileSync(join(${folder}, p), 'utf8');`;
  assert.deepEqual(readerFunctions(defaulted('REPO_ROOT'), ['REPO_ROOT']), ['readDefault']);
  assert.deepEqual(readerFunctions(defaulted('root'), ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions('const padded = (p) => { \n  return join(REPO_ROOT, p);\n};', ['REPO_ROOT']), ['padded']);
  assert.deepEqual(readerFunctions('const spaced = (p) => \n  join(REPO_ROOT, p);', ['REPO_ROOT']), ['spaced']);
  assert.deepEqual(readerFunctions("const ended = (p) => {\n  return p;\n};\njoin(REPO_ROOT, 'x');", ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions("const oneLine = (p) => { return p; };\njoin(REPO_ROOT, 'x');", ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions("const nextLine = (p) =>\n  p;\njoin(REPO_ROOT, 'x');", ['REPO_ROOT']), []);
  // An indented block runs on to the later join, so it is reported too; the reader declared after it is still found.
  assert.deepEqual(readerFunctions("test('x', () => {\n  const tmp = (p) => {\n    return p;\n  };\n  const readLive = (p) => join(REPO_ROOT, p);\n});", ['REPO_ROOT']), ['tmp', 'readLive']);
});

test('split-parts-guard-reach AC-4 readerFunctions: a function declaration that joins a root is a reader, and one that joins another folder is not', () => {
  const declared = (folder) => `function readLive(name) {\n  return readFileSync(join(${folder}, name), 'utf8');\n}`;
  assert.deepEqual(readerFunctions(declared('REPO_ROOT'), ['REPO_ROOT']), ['readLive']);
  assert.deepEqual(readerFunctions(declared('root'), ['REPO_ROOT']), []);
  const expressed = (folder) => `const readExpressed = function (p) {\n  return readFileSync(join(${folder}, p), 'utf8');\n};`;
  assert.deepEqual(readerFunctions(expressed('REPO_ROOT'), ['REPO_ROOT']), ['readExpressed']);
  assert.deepEqual(readerFunctions(expressed('root'), ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions('const inline = function (p) { return join(REPO_ROOT, p); };', ['REPO_ROOT']), ['inline']);
  assert.deepEqual(readerFunctions("const done = function (p) {\n  return p;\n};\njoin(REPO_ROOT, 'x');", ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions("const flat = function (p) { return p; };\njoin(REPO_ROOT, 'x');", ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions(`my${declared('REPO_ROOT')}`, ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions('function other(p) {\n  return pathjoin(REPO_ROOT, p);\n}', ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions(declared('REPO_ROOT_DIR'), ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions("function short(p) {\n  return p;\n}\njoin(REPO_ROOT, 'x');", ['REPO_ROOT']), []);
  assert.deepEqual(readerFunctions('function tmp(p) { return p; }\nfunction readLive(p) { return join(REPO_ROOT, p); }', ['REPO_ROOT']), ['tmp', 'readLive']);
});

test('split-parts-guard-reach AC-4 readsLiveDocument: a join on a root naming a live document as segments or as one slash path is a live read, and a join on a temporary project is not', () => {
  const live = [
    "join(REPO_ROOT, 'openspec', 'config.yaml')",
    'join(REPO_ROOT, "openspec", "roadmap.md")',
    "join(REPO_ROOT, 'docs', 'adr')",
    "join(REPO_ROOT, 'openspec/roadmap.md')",
    "join(REPO_ROOT, 'docs/adr/0001.md')",
  ];
  for (const text of live) assert.equal(readsLiveDocument(text, ['REPO_ROOT'], []), true, text);
  assert.equal(readsLiveDocument("join($ROOT, 'docs', 'adr')", ['$ROOT'], []), true, 'a root name is escaped');
  assert.equal(readsLiveDocument("join(pt.wt, 'openspec', 'config.yaml')", ['REPO_ROOT'], []), false);
  assert.equal(readsLiveDocument(live[0], [], []), false, 'no root and no reader');
  assert.equal(readsLiveDocument("pathjoin(REPO_ROOT, 'docs', 'adr')", ['REPO_ROOT'], []), false, 'another function that ends in join');
  assert.equal(readsLiveDocument("join(REPO_ROOT 'docs', 'adr')", ['REPO_ROOT'], []), false, 'no comma after the root');
});

test('split-parts-guard-reach AC-4 readsLiveDocument: a reader called with a live document as segments or as one slash path is a live read, and a call of a non-reader is not', () => {
  const live = [
    "readRepo('openspec', 'roadmap.md')",
    "readRepo('docs', 'adr', '0001.md')",
    "readRepo('openspec/config.yaml')",
    'readRepo("docs/adr")',
  ];
  for (const text of live) assert.equal(readsLiveDocument(text, [], ['readRepo']), true, text);
  assert.equal(readsLiveDocument("tasksOf('openspec', 'config.yaml')", [], ['readRepo']), false);
  assert.equal(readsLiveDocument("myreadRepo('docs', 'adr')", [], ['readRepo']), false, 'a longer function name');
  assert.equal(readsLiveDocument("readRepo'docs/adr'", [], ['readRepo']), false, 'no call of the reader');
});

test('split-parts-guard-reach AC-4 readsLiveDocument: an object key, a source string, another document and a longer name are no live read', () => {
  const reads = (text) => readsLiveDocument(text, ['REPO_ROOT'], ['readRepo']);
  assert.equal(reads("join(REPO_ROOT, 'openspec', 'roadmap.md')"), true);
  assert.equal(reads("readRepo('docs/adr')"), true);
  const none = [
    "put(root, { 'openspec/config.yaml': x })",
    "{ source: 'docs/adr/0001.md:3' }",
    "readRepo('openspec', 'changes')",
    "join(REPO_ROOT, 'docs', 'openspec-flow.md')",
    "join(REPO_ROOT, 'openspec', 'roadmap.mdx')",
    "join(REPO_ROOT, 'openspec\", 'config.yaml')",
    "join(REPO_ROOT, 'openspec', 'config.yaml\")",
    "join(REPO_ROOT, 'docs\", 'adr')",
    "join(REPO_ROOT, 'docs', 'adr\")",
    "readRepo('openspec/roadmap.md\")",
    "readRepo('docs/adr-notes')",
  ];
  for (const text of none) assert.equal(reads(text), false, text);
});

test('split-parts-guard-reach AC-4 liveReaders: a root or a reader declared in the part or in a fixtures module it imports, directly or through another, counts, and one declared in a module it does not import does not', () => {
  const at = (name) => `plugins/openspec/hooks/${name}`;
  const part = (variant) => at(`change-loop-zeta-${variant}.test.mjs`);
  const importM = "import { REPO_ROOT, readRepo } from './m-fixtures.mjs';";
  const parts = {
    [part('own-root')]: "const ROOT = join(HERE, '..', '..', '..');\njoin(ROOT, 'openspec', 'roadmap.md');",
    [part('own-reader')]: `${importM}\nconst live = (p) => readFileSync(join(REPO_ROOT, p), 'utf8');\nlive('openspec/roadmap.md');`,
    [part('imported-reader')]: `${importM}\nreadRepo('openspec', 'config.yaml');`,
    [part('imported-root')]: `${importM}\njoin(REPO_ROOT, 'docs/adr');`,
    [part('second-module')]: "import { readRepo } from './n-fixtures.mjs';\nreadRepo('docs', 'adr');",
    [part('no-import')]: "readRepo('openspec', 'roadmap.md');",
    [part('helper-import')]: "import { readHelper } from './m-helpers.mjs';\nreadHelper('openspec', 'roadmap.md');",
    [part('absent-import')]: "import { readRepo } from './o-fixtures.mjs';\nreadRepo('openspec', 'roadmap.md');",
  };
  const sources = {
    ...parts,
    [at('m-fixtures.mjs')]: "export const REPO_ROOT = join(HERE, '..', '..', '..');\nexport const readRepo = (...p) => readFileSync(join(REPO_ROOT, ...p), 'utf8');",
    [at('n-fixtures.mjs')]: "export { readRepo } from './m-fixtures.mjs';",
    [at('m-helpers.mjs')]: "const ROOT = join(HERE, '..', '..', '..');\nexport const readHelper = (...p) => readFileSync(join(ROOT, ...p), 'utf8');",
  };
  assert.deepEqual(liveReaders(sources, Object.keys(parts)), [
    part('imported-reader'),
    part('imported-root'),
    part('own-reader'),
    part('own-root'),
    part('second-module'),
  ]);
});

// Invariant: every suite test that reads openspec/roadmap.md, openspec/config.yaml or an ADR file through the read forms below is listed in that document's key of scripts/test-map.json, slow readers of an ADR aside (ship-change-skill-reader-map AC-2, AC-3).
// Layer: scripts/test-map.json `files` and `slow`, read against the source texts of the suite tests and their fixtures modules. Suite: guard.
// Limits (AC-4): out of reach are a read built at run time (a folder listing, a file name held in a variable, a path that a product module or a helper builds from a root it is given, such as GUARD.readLiveSetting(repoRoot)), a document named only inside a helper body of a fixtures module, and a call that spans lines.
// Static forms outside the read forms are not seen either: a new URL(...) path, a template string, '../../..' as one segment, a folder constant, and 'adr/<name>.md' as one segment.
// A join( or resolve( call three folders up, written in the read itself: the run of arguments is on one line and holds up to two nested parentheses, as in ROOT_CONSTANT.
const INLINE_ROOT_JOIN = String.raw`\b(?:join|resolve)\((?:[^()\n]|\((?:[^()\n]|\([^()\n]*\))*\))*?(?:,[ \t]*(?:'\.\.'|"\.\.")){3}[ \t]*,[ \t]*`;
// A reader function built on the inline join: a name given a one-line arrow function whose line holds that join followed by a parameter (a name or ...name, never a quoted part).
const INLINE_READER = new RegExp(String.raw`\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)[ \t]*=[ \t]*(?:async[ \t]+)?(?:\((?:[^()\n]|\([^()\n]*\))*\)|[A-Za-z_$][\w$]*)[ \t]*=>[^\n]*?${INLINE_ROOT_JOIN}(?:\.\.\.)?[A-Za-z_$][\w$]*[ \t]*[,)]`, 'g');
// The document part of a read, each quoted part closed by the quote that opened it. The named group that matched gives the document: `file` or `slash` for a live file, `adrParts`, `adrFolder` or `adrPath` for the name of an ADR file.
const LIVE_DOCUMENT = `(?:${[
  String.raw`(?<q1>['"])openspec\k<q1>\s*,\s*(?<q2>['"])(?<file>roadmap\.md|config\.yaml)\k<q2>`,
  String.raw`(?<q3>['"])(?<slash>openspec\/(?:roadmap\.md|config\.yaml))\k<q3>`,
  String.raw`(?<q4>['"])docs\k<q4>\s*,\s*(?<q5>['"])adr\k<q5>\s*,\s*(?<q6>['"])(?<adrParts>[^'"\/\n]+)\k<q6>`,
  String.raw`(?<q7>['"])docs\/adr\k<q7>\s*,\s*(?<q8>['"])(?<adrFolder>[^'"\/\n]+)\k<q8>`,
  String.raw`(?<q9>['"])docs\/adr\/(?<adrPath>[^'"\/\n]+)\k<q9>`,
].join('|')})`;
function liveDocumentReads(sources, tests, exists) {
  const reads = {};
  for (const test of tests) {
    const reached = new Set([test]);
    for (const file of reached) {
      for (const path of importedPaths(file, sources[file])) if (FIXTURES_MODULE.test(path) && path in sources) reached.add(path);
    }
    const texts = [...reached].map((file) => sources[file]);
    const roots = [...new Set(texts.flatMap(rootConstants))];
    const readers = [...new Set(texts.flatMap((text) => [...readerFunctions(text, roots), ...[...text.matchAll(INLINE_READER)].map((hit) => hit[1])]))];
    const prefixes = [
      ...roots.map((root) => `\\bjoin\\(\\s*${escapeRegExp(root)}\\s*,\\s*`),
      ...readers.map((reader) => `\\b${escapeRegExp(reader)}\\(\\s*`),
      INLINE_ROOT_JOIN,
    ];
    // One pattern per prefix: a test with no prefix reads nothing, never every document it names.
    for (const { groups } of prefixes.flatMap((prefix) => [...sources[test].matchAll(new RegExp(`${prefix}${LIVE_DOCUMENT}`, 'g'))])) {
      const adr = groups.adrParts ?? groups.adrFolder ?? groups.adrPath;
      const document = adr ? `docs/adr/${adr}` : groups.slash ?? `openspec/${groups.file}`;
      if (adr && !exists(document)) continue;
      (reads[document] ??= new Set()).add(test);
    }
  }
  return Object.fromEntries(Object.entries(reads).map(([document, readers]) => [document, [...readers].sort()]));
}
function liveKeyProblems({ reads, files, slow }) {
  const problems = [];
  for (const document of Object.keys(reads).sort()) {
    for (const reader of [...reads[document]].sort()) {
      if (document.startsWith('docs/adr/') && slow.includes(reader)) continue;
      if (!files[document]?.includes(reader)) problems.push(`${reader} reads ${document} and files["${document}"] of scripts/test-map.json leaves it out`);
    }
  }
  return problems.sort();
}
test('ship-change-skill-reader-map AC-2 AC-3 AC-4 live document keys: every suite test that reads openspec/roadmap.md, openspec/config.yaml or an ADR is listed under that document key, slow readers of an ADR aside, and each read form finds what it names and nothing else', () => {
  const hook = (name) => `plugins/openspec/hooks/${name}`;
  const ADR_X = (n) => `docs/adr/x-${n}.md`;
  const fixtureAdrs = [ADR_X('0001-a'), ADR_X('0002-b'), ADR_X('0003-c')];
  const exists = (path) => fixtureAdrs.includes(path);
  const readsOf = (cases, modules = {}) => {
    const tests = Object.fromEntries(Object.entries(cases).map(([name, text]) => [hook(`${name}.test.mjs`), text]));
    return liveDocumentReads({ ...tests, ...modules }, Object.keys(tests), exists);
  };

  assert.deepEqual(readdirSync(join(repoRoot, 'docs', 'adr')).filter((name) => name.startsWith('x-')), [], 'T-4a: no ADR file has a fixture name');
  const found = readsOf({
    'x-root-segments': "const REPO_ROOT = join(HERE, '..', '..', '..');\nreadFileSync(join(REPO_ROOT, 'openspec', 'config.yaml'), 'utf8');",
    'x-reader-slash': "const ROOT = join(HERE, '..', '..', '..');\nconst readRepo = (...p) => readFileSync(join(ROOT, ...p), 'utf8');\nreadRepo(\"openspec/roadmap.md\");",
    'x-inline-adr': "readFileSync(join(HERE, '..', '..', '..', 'docs', 'adr', 'x-0001-a.md'), 'utf8');",
    'x-inline-nested': "readFileSync(join(dirname(fileURLToPath(import.meta.url)), \"..\", \"..\", \"..\", \"openspec\", \"config.yaml\"), 'utf8');",
    'x-imported': "import { repoText } from './x-live-fixtures.mjs';\nrepoText('docs/adr', 'x-0002-b.md');\nrepoText('docs/adr/x-0003-c.md');",
    'x-inline-reader': "const repoFile = (path) => readFileSync(join(HERE, '..', '..', '..', path), 'utf8');\nrepoFile('docs/adr/x-0001-a.md');",
    'x-inline-resolve': "readFileSync(resolve(HERE, '..', '..', '..', 'openspec', 'config.yaml'), 'utf8');",
    'x-two-hop': "import { deepText } from './x-hop-fixtures.mjs';\ndeepText('docs/adr/x-0002-b.md');",
    'x-inline-rest': "const restFile = (...p) => readFileSync(join(HERE, '..', '..', '..', ...p), 'utf8');\nrestFile('docs/adr/x-0003-c.md');",
    'x-inline-let': "let liveText = async p => readFile(join(HERE, '..', '..', '..', p), 'utf8');\nawait liveText('openspec/config.yaml');",
    'x-inline-var': "var varFile = (path) => readFileSync(join(HERE, '..', '..', '..', path), 'utf8');\nvarFile('openspec/roadmap.md');",
  }, {
    [hook('x-live-fixtures.mjs')]: "export const REPO = join(HERE, '..', '..', '..');\nexport const repoText = (...p) => readFileSync(join(REPO, ...p), 'utf8');",
    [hook('x-hop-fixtures.mjs')]: "import { deepText } from './x-deep-fixtures.mjs';\nexport { deepText };",
    [hook('x-deep-fixtures.mjs')]: "export const DEEP = join(HERE, '..', '..', '..');\nexport const deepText = (...p) => readFileSync(join(DEEP, ...p), 'utf8');",
  });
  assert.deepEqual(found, {
    'openspec/config.yaml': [hook('x-inline-let.test.mjs'), hook('x-inline-nested.test.mjs'), hook('x-inline-resolve.test.mjs'), hook('x-root-segments.test.mjs')],
    'openspec/roadmap.md': [hook('x-inline-var.test.mjs'), hook('x-reader-slash.test.mjs')],
    [ADR_X('0001-a')]: [hook('x-inline-adr.test.mjs'), hook('x-inline-reader.test.mjs')],
    [ADR_X('0002-b')]: [hook('x-imported.test.mjs'), hook('x-two-hop.test.mjs')],
    [ADR_X('0003-c')]: [hook('x-imported.test.mjs'), hook('x-inline-rest.test.mjs')],
  }, 'T-4a: each read form finds the document it names');

  assert.deepEqual(readsOf({
    'x-adr-gone': "readFileSync(join(HERE, '..', '..', '..', 'docs', 'adr', 'x-0009-gone.md'), 'utf8');",
    'x-adr-folder': "const REPO_ROOT = join(HERE, '..', '..', '..');\nreaddirSync(join(REPO_ROOT, 'docs', 'adr'));",
    'x-adr-variable': "const REPO_ROOT = join(HERE, '..', '..', '..');\nfor (const name of names) readFileSync(join(REPO_ROOT, 'docs', 'adr', name), 'utf8');",
    'x-two-up': "readFileSync(join(HERE, '..', '..', 'openspec', 'config.yaml'), 'utf8');",
    'x-other-root': "const root = makeProject();\nreadFileSync(join(root, 'openspec', 'config.yaml'), 'utf8');",
    'x-longer-name': "const REPO_ROOT = join(HERE, '..', '..', '..');\nreadFileSync(join(REPO_ROOT, 'openspec', 'roadmap.mdx'), 'utf8');",
    'x-plain-string': "const key = 'openspec/config.yaml';\nconst adr = 'docs/adr/x-0001-a.md';",
    'x-new-url': "readFileSync(new URL('../../../openspec/config.yaml', import.meta.url), 'utf8');",
    'x-template': "const REPO_ROOT = join(HERE, '..', '..', '..');\nreadFileSync(`${REPO_ROOT}/openspec/config.yaml`, 'utf8');",
    'x-one-segment': "readFileSync(join(HERE, '../../..', 'openspec', 'config.yaml'), 'utf8');",
    'x-folder-constant': "const ADR_DIR = join(HERE, '..', '..', '..', 'docs', 'adr');\nreadFileSync(join(ADR_DIR, 'x-0001-a.md'), 'utf8');",
    'x-adr-one-segment': "const REPO_ROOT = join(HERE, '..', '..', '..');\nreadFileSync(join(REPO_ROOT, 'docs', 'adr/x-0001-a.md'), 'utf8');",
    'x-inline-quoted-part': "const settings = () => readFileSync(join(HERE, '..', '..', '..', 'openspec', 'x-settings.yaml'), 'utf8');\nsettings('openspec/roadmap.md');",
  }), {}, 'T-4b: nothing else is a read');

  const [a, b, slowTest] = ['x-a', 'x-b', 'x-slow'].map((name) => hook(`${name}.test.mjs`));
  const adr = ADR_X('0001-a');
  const missing = (reader, document) => `${reader} reads ${document} and files["${document}"] of scripts/test-map.json leaves it out`;
  const rows = [
    ['r1', { 'openspec/config.yaml': [a, slowTest] }, { 'openspec/config.yaml': [a] }, [slowTest], [missing(slowTest, 'openspec/config.yaml')]],
    ['r2', { [adr]: [a, slowTest] }, { [adr]: [a] }, [slowTest], []],
    ['r3', { [adr]: [a] }, {}, [], [missing(a, adr)]],
    ['r4', { 'openspec/roadmap.md': [a] }, { 'openspec/roadmap.md': [a, b] }, [], []],
    ['r5', { [adr]: [slowTest] }, {}, [slowTest], []],
    ['r6', { 'openspec/roadmap.md': [a, slowTest] }, {}, [slowTest], [missing(a, 'openspec/roadmap.md'), missing(slowTest, 'openspec/roadmap.md')]],
  ];
  for (const [row, reads, files, slow, problems] of rows) assert.deepEqual(liveKeyProblems({ reads, files, slow }), problems, `T-4c ${row}`);

  const tests = suiteFiles(repoRoot);
  const sources = {};
  const reached = new Set(tests);
  for (const file of reached) {
    sources[file] = readFileSync(join(repoRoot, file), 'utf8');
    for (const path of importedPaths(file, sources[file])) if (FIXTURES_MODULE.test(path) && existsSync(join(repoRoot, path))) reached.add(path);
  }
  const map = JSON.parse(readFileSync(join(repoRoot, 'scripts', 'test-map.json'), 'utf8'));
  const reads = liveDocumentReads(sources, tests, (path) => existsSync(join(repoRoot, path)));
  const problems = liveKeyProblems({ reads, files: map.files, slow: map.slow });
  assert.deepEqual(problems, [], `T-4d: ${problems.join('; ')}: list each reader under its document key of scripts/test-map.json; a slow test that reads an ADR stays out of the key, and an ADR only slow tests read is an EXCLUDED entry of test-map-documents.test.mjs`);
  const included = [
    ['openspec/config.yaml', 'compozy-driver', 'the inline form'],
    ['openspec/config.yaml', 'specs-strict', 'a root join'],
    ['openspec/config.yaml', 'roadmap-board', 'a reader call'],
    ['docs/adr/0046-train-head-gate.md', 'train-head-gate', 'the slash ADR form'],
    ['openspec/roadmap.md', 'change-loop-remote-state-budget', 'a split part'],
  ];
  for (const [document, stem, form] of included) assert.ok(reads[document]?.includes(hook(`${stem}.test.mjs`)), `T-4d: ${stem}.test.mjs is a reader of ${document} (${form})`);
});

// Invariant: the map key of every fixtures module of every suite folder (a *-fixtures.mjs file that is no shared helper) lists every suite test that uses it by the runner's own closure (sharedUses: an import, direct or through another fixtures module), and may list more (fixtures-test-map-importers AC-1 to AC-3).
// Layer: scripts/test-map.json `files`, against sharedUses and suiteFiles of scripts/test-suite.mjs. Suite: guard.
// The suite folders of scripts/test-suite.mjs (its SUITE_FOLDERS, which it does not export; F-4 pins this copy to it).
const SUITE_TEST_FOLDERS = [
  'plugins/openspec/hooks',
  'plugins/openspec/skills/devkit/scripts',
  'plugins/core/skills/review-change/scripts',
  'plugins/compozy/kit/scripts',
];
const fixturesModules = (names, shared, folder = 'plugins/openspec/hooks') => names.filter((name) => FIXTURES_MODULE.test(name.split('/').pop()))
  .map((name) => `${folder}/${name}`).filter((path) => !Object.hasOwn(shared, path)).sort();
function suiteFixturesModules(root, shared) {
  return SUITE_TEST_FOLDERS.flatMap((folder) => {
    const dir = join(root, folder);
    if (!existsSync(dir)) return [];
    const names = readdirSync(dir, { recursive: true }).filter((name) => !name.split('/').includes('node_modules'));
    return fixturesModules(names, shared, folder);
  }).sort();
}
function fixturesKeyFloor(files, users) {
  const problems = [];
  for (const [key, tests] of users) {
    for (const test of tests) {
      if (!Object.hasOwn(files, key)) problems.push(`${key} has no map key, and ${test} uses it`);
      else if (!files[key].includes(test)) problems.push(`${key} misses ${test}, which uses it`);
    }
  }
  return problems.sort();
}
test('fixtures-test-map-importers AC-1 a change whose only own file is roadmap-loop-fixtures.mjs selects roadmap-board.test.mjs and roadmap-loop-conductor.test.mjs in the full and the direct tier', () => {
  const at = (name) => `plugins/openspec/hooks/${name}`;
  const module = at('roadmap-loop-fixtures.mjs');
  const map = JSON.parse(readFileSync(join(repoRoot, 'scripts', 'test-map.json'), 'utf8'));
  const suite = suiteFiles(repoRoot);
  for (const tier of ['full', 'direct']) {
    const selection = selectTests({ own: [module], map, suite, exists: (path) => existsSync(join(repoRoot, path)), uses: sharedUses(repoRoot, map, suite), tier });
    assert.equal(selection.kind, 'files', `${tier} tier`);
    const selected = selection.files.map((entry) => entry.file);
    for (const test of [at('roadmap-board.test.mjs'), at('roadmap-loop-conductor.test.mjs')]) {
      assert.ok(selected.includes(test), `the ${tier} tier selects ${test}`);
    }
  }
});
test('fixtures-test-map-importers AC-2 fixturesModules: every -fixtures.mjs name that is no shared helper is a module, and no other name is', () => {
  const at = (name) => `plugins/openspec/hooks/${name}`;
  const names = ['roadmap-loop-fixtures.mjs', 'test-fixtures.mjs', 'change-loop-compozy-fixtures.mjs', 'guard.test.mjs', 'testfixtures.mjs', 'roadmap-loop-fixtures.mjs.orig', 'roadmap-loop.mjs'];
  assert.deepEqual(fixturesModules(names, { [at('test-fixtures.mjs')]: [] }),
    [at('change-loop-compozy-fixtures.mjs'), at('roadmap-loop-fixtures.mjs')]);
  assert.deepEqual(fixturesModules(names, {}),
    [at('change-loop-compozy-fixtures.mjs'), at('roadmap-loop-fixtures.mjs'), at('test-fixtures.mjs')]);
});
test('fixtures-test-map-importers AC-3 fixturesKeyFloor: a module with no key or with a key that misses a user names the key and the test, and a key that lists more than its users passes', () => {
  const at = (name) => `plugins/openspec/hooks/${name}`;
  const key = at('m-fixtures.mjs');
  const [a, b, c] = [at('a.test.mjs'), at('b.test.mjs'), at('c.test.mjs')];
  const users = new Map([[key, [a, b]]]);
  assert.deepEqual(fixturesKeyFloor({}, users), [`${key} has no map key, and ${a} uses it`, `${key} has no map key, and ${b} uses it`]);
  assert.deepEqual(fixturesKeyFloor({ [key]: [a] }, users), [`${key} misses ${b}, which uses it`]);
  assert.deepEqual(fixturesKeyFloor({ [key]: [a, b] }, users), []);
  assert.deepEqual(fixturesKeyFloor({ [key]: [a, b, c] }, users), []);
  assert.deepEqual(fixturesKeyFloor({}, new Map([[key, []]])), []);
});
test('fixtures-test-map-importers AC-2 AC-3 fixtures keys: the map key of every fixtures module lists every test that uses it, directly or through another fixtures module, and may list more', () => {
  const at = (name) => `plugins/openspec/hooks/${name}`;
  const module = at('roadmap-loop-fixtures.mjs');
  const [board, conductor] = [at('roadmap-board.test.mjs'), at('roadmap-loop-conductor.test.mjs')];
  const map = JSON.parse(readFileSync(join(repoRoot, 'scripts', 'test-map.json'), 'utf8'));
  const suite = suiteFiles(repoRoot);
  const modules = suiteFixturesModules(repoRoot, map.shared);
  assert.ok(modules.includes(module), `${module} is a fixtures module`);
  assert.ok(!modules.includes(at('test-fixtures.mjs')), 'the shared helper is no fixtures module');
  const users = sharedUses(repoRoot, { shared: Object.fromEntries(modules.map((name) => [name, []])) }, suite);
  for (const test of [board, conductor]) assert.ok(users.get(module).includes(test), `${test} uses ${module}`);
  const through = at('deliver-check-fixtures.mjs');
  const indirect = at('delivery-row.test.mjs');
  assert.ok(users.get(through).includes(indirect), `${indirect} uses ${through}`);
  assert.ok(!importedPaths(indirect, readFileSync(join(repoRoot, indirect), 'utf8')).includes(through), `${indirect} does not import ${through} itself`);
  assert.deepEqual(fixturesKeyFloor(map.files, users), []);
  const short = { ...map.files, [module]: map.files[module].filter((test) => test !== board) };
  assert.deepEqual(fixturesKeyFloor(short, users), [`${module} misses ${board}, which uses it`]);
  const { [module]: dropped, ...unkeyed } = map.files;
  assert.deepEqual(fixturesKeyFloor(unkeyed, users), users.get(module).map((test) => `${module} has no map key, and ${test} uses it`).sort());
  const extra = suite.find((test) => !users.get(module).includes(test));
  assert.deepEqual(fixturesKeyFloor({ ...map.files, [module]: [...map.files[module], extra] }, users), []);
});

test('fixtures-key-floor-nits F-2 suiteFixturesModules: a -fixtures.mjs module in each suite folder is a module, and one outside the suite folders or a shared helper is not', () => {
  const root = tmpFolder('devkit-floor-');
  const inside = [
    'plugins/compozy/kit/scripts/d-fixtures.mjs',
    'plugins/core/skills/review-change/scripts/c-fixtures.mjs',
    'plugins/openspec/hooks/a-fixtures.mjs',
    'plugins/openspec/skills/devkit/scripts/b-fixtures.mjs',
  ];
  const helper = 'plugins/openspec/hooks/test-fixtures.mjs';
  put(root, Object.fromEntries([...inside, 'plugins/panel/e-fixtures.mjs', helper].map((path) => [path, ''])));
  assert.deepEqual(suiteFixturesModules(root, { [helper]: [] }), inside);
});

test('fixtures-key-floor-nits F-3 fixtures keys: a fixtures module in another suite folder whose key misses its importer fails the floor', () => {
  const root = tmpFolder('devkit-floor-');
  const module = 'plugins/compozy/kit/scripts/k-fixtures.mjs';
  const importer = 'plugins/compozy/kit/scripts/k.test.mjs';
  put(root, { [module]: '', [importer]: "import './k-fixtures.mjs';\n" });
  const modules = suiteFixturesModules(root, {});
  const users = sharedUses(root, { shared: Object.fromEntries(modules.map((name) => [name, []])) }, suiteFiles(root));
  assert.deepEqual(fixturesKeyFloor({}, users), [`${module} has no map key, and ${importer} uses it`]);
  assert.deepEqual(fixturesKeyFloor({ [module]: [importer] }, users), []);
});

test('fixtures-key-floor-nits F-4 SUITE_TEST_FOLDERS equals the SUITE_FOLDERS literal of scripts/test-suite.mjs, both ways', () => {
  const literal = readFileSync(join(repoRoot, 'scripts', 'test-suite.mjs'), 'utf8').match(/^const SUITE_FOLDERS = \[([^\]]*)\]/m);
  assert.ok(literal, 'scripts/test-suite.mjs: no const SUITE_FOLDERS = [...] literal');
  const runner = [...literal[1].matchAll(/(['"])([^'"]+)\1/g)].map((hit) => hit[2]).sort();
  const missing = (from, list) => from.filter((folder) => !list.includes(folder)).join(', ') || 'none';
  assert.deepEqual([...SUITE_TEST_FOLDERS].sort(), runner,
    `missing from SUITE_TEST_FOLDERS: ${missing(runner, SUITE_TEST_FOLDERS)}; missing from SUITE_FOLDERS: ${missing(SUITE_TEST_FOLDERS, runner)}`);
});

test('conductor AC-22 conductedOf: some run file of the clone parses and holds items with no end (roadmap-run-preopens-sessions D-1)', () => {
  const root = gitRepo({ config: 'schema: devkit\n' });
  const dir = join(root, '.git', 'devkit');
  const put1 = (name, text) => { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, name), text); };
  assert.equal(GUARD.conductedOf(root), false, 'no run file');
  put1('roadmap-run.json', '{"task":null}');
  assert.equal(GUARD.conductedOf(root), false, 'a run file with a null task');
  put1('roadmap-run.json', 'not json');
  assert.equal(GUARD.conductedOf(root), false, 'a run file that does not parse');
  put1('roadmap-run.json', '{"task":"x"}');
  assert.equal(GUARD.conductedOf(root), false, 'a task that is no object');
  put1('roadmap-run-alpha.json', '{"task":{"id":"devkit-roadmap-tick-x-1"}}');
  assert.equal(GUARD.conductedOf(root), false, 'a named run with only a task');
  assert.equal(GUARD.conductedOf(tmpFolder('devkit-live-')), false, 'no git folder');
  const wholeItem = { session: 'local_a', marker: '0123456789abcdef', at: '2026-12-06T10:00:00.000Z', refused: null, lost: null };
  put1('roadmap-run-alpha.json', '{"task":null}');
  put1('roadmap-run.json', JSON.stringify({ items: { a: wholeItem } }));
  assert.equal(GUARD.conductedOf(root), true, 'items with no end');
  put1('roadmap-run.json', JSON.stringify({ items: {} }));
  assert.equal(GUARD.conductedOf(root), false, 'items empty');
  put1('roadmap-run.json', JSON.stringify({ items: { a: wholeItem }, ended: { why: 'done', at: '2026-12-06T11:00:00.000Z', task: null } }));
  assert.equal(GUARD.conductedOf(root), false, 'items with an end');
});

// roadmap-run-preopens-sessions T-36 (D-1, D-15). Invariant: a clone's run is conducted when a run file holds items and has not ended; an items run that ended, or holds no item, is not. Layer: `conductedOf` of guard.mjs. Suite: guard.
test('roadmap-run-preopens-sessions T-36 conductedOf: a run file that holds items and has no end is conducted; empty items, or an end, is not', () => {
  const root = gitRepo({ config: 'schema: devkit\n' });
  const dir = join(root, '.git', 'devkit');
  const put1 = (name, text) => { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, name), text); };
  const entry = { session: 'local_a', marker: ITEM_MARKER, at: '2026-12-06T10:00:00.000Z', refused: null, lost: null };
  const items = { items: { a: entry } };
  put1('roadmap-run.json', JSON.stringify({ task: null, ...items }));
  assert.equal(GUARD.conductedOf(root), true, 'items, no task, no end');
  put1('roadmap-run.json', JSON.stringify({ task: null, items: {} }));
  assert.equal(GUARD.conductedOf(root), false, 'empty items');
  put1('roadmap-run.json', JSON.stringify({ ...items, ended: { why: 'done', at: '2026-12-06T11:00:00.000Z', task: null } }));
  assert.equal(GUARD.conductedOf(root), false, 'an items run that ended');
  put1('roadmap-run.json', JSON.stringify({ ...items, ended: null }));
  assert.equal(GUARD.conductedOf(root), true, 'an end of null is no end');
  put1('roadmap-run.json', JSON.stringify({ items: [entry] }));
  assert.equal(GUARD.conductedOf(root), false, 'items that is no object');
  put1('roadmap-run.json', JSON.stringify({ items: { a: { ...entry, marker: 'xyz' } } }));
  assert.equal(GUARD.conductedOf(root), false, 'an item that is not whole');
  put1('roadmap-run.json', '{}');
  put1('roadmap-run-alpha.json', JSON.stringify(items));
  assert.equal(GUARD.conductedOf(root), true, 'a named run with items and a default with none');
});

// Writes each case's run file in one repository and holds the guard's `conductedOf` and the loop's `isConducted` to the case's expected value.
function agreeOnRunFiles(cases) {
  const root = gitRepo({ config: 'schema: devkit\n' });
  const dir = join(root, '.git', 'devkit');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'roadmap-run.json');
  for (const [what, body, want] of cases) {
    writeFileSync(file, typeof body === 'string' ? body : JSON.stringify(body));
    assert.equal(GUARD.conductedOf(root), want, `conductedOf: ${what}`);
    assert.equal(isConducted(readRun(file)), want, `isConducted: ${what}`);
  }
}

// tick-leftover-code-removal T6 (AC-2, AC-5). Invariant: a `task` left by an earlier version makes no run conducted: alone it is none, and beside item sessions the items decide. Layer:
// `guard.mjs#conductedOf`, `run-file.mjs#isConducted`. Suite: guard.
test('tick-leftover-code-removal T6 a task alone makes no conducted run, a task beside items does: conductedOf and isConducted', () => {
  const entry = { session: 'local_a', marker: ITEM_MARKER, at: '2026-12-06T10:00:00.000Z', refused: null, lost: null };
  const task = { id: 'devkit-roadmap-tick-x-1', cron: '*/5 * * * *', at: '2026-12-06T09:00:00.000Z' };
  agreeOnRunFiles([
    ['a task alone', { task }, false],
    ['a task beside items', { task, items: { a: entry } }, true],
  ]);
});

// tick-leftover-code-removal (AC-2). Invariant: an end is whole on `why` and `at` alone: one with no `task`, and one an earlier version wrote with its task id, both end the run. Layer:
// `guard.mjs#conductedOf`, `run-file.mjs#isConducted`. Suite: guard.
test('tick-leftover-code-removal an end with no task, or with a string task, ends the run: conductedOf and isConducted', () => {
  const items = { a: { session: 'local_a', marker: ITEM_MARKER, at: '2026-12-06T10:00:00.000Z', refused: null, lost: null } };
  const ended = { why: 'done', at: '2026-12-06T11:00:00.000Z' };
  agreeOnRunFiles([
    ['an end with no task', { items, ended }, false],
    ['an end with a string task', { items, ended: { ...ended, task: 'devkit-roadmap-tick-x-1' } }, false],
  ]);
});

// roadmap-run-preopens-sessions T-36. Invariant: the guard's file-only predicate and the loop's `isConducted` agree on the same run files. Layer: `conductedOf`, `isConducted`. Suite: guard.
test('roadmap-run-preopens-sessions T-36 conductedOf and isConducted agree on a task, items with and without an end, neither and a broken file', () => {
  const entry = { session: 'local_a', marker: ITEM_MARKER, at: '2026-12-06T10:00:00.000Z', refused: null, lost: null };
  const ended = { why: 'stopped', at: '2026-12-06T11:00:00.000Z', task: null };
  const cases = [
    ['a task', { task: { id: 'devkit-roadmap-tick-x-1', cron: '*/5 * * * *', at: '2026-12-06T09:00:00.000Z' } }, false],
    ['items with no end', { items: { a: entry } }, true],
    ['items with an end', { items: { a: entry }, ended }, false],
    ['items with a malformed end', { items: { a: entry }, ended: 'yes' }, true],
    ['items that are not whole', { items: { a: { ...entry, marker: 'abc' } } }, false],
    ['neither', { queue: ['a'] }, false],
    ['a task and an ended items run', { task: { id: 'devkit-roadmap-tick-x-1' }, items: { a: entry }, ended }, false],
    ['a broken file', 'not json', false],
  ];
  agreeOnRunFiles(cases);
});

// roadmap-loop-sessions-nits T3. Invariant: the guard's file-only `conductedOf` and the loop's `isConducted(readRun(file))` agree with the expected value on each shape. Layer: `guard.mjs#conductedOf` (`wholeItem`), `run-file.mjs#isConducted`, `readRun`. Suite: guard.
test('roadmap-loop-sessions-nits T3 conductedOf and isConducted agree on an item that is no object, a key that is no change id and a malformed item beside a whole one', () => {
  const entry = { session: 'local_a', marker: ITEM_MARKER, at: '2026-12-06T10:00:00.000Z', refused: null, lost: null };
  agreeOnRunFiles([
    ['an item that is no object', { items: { a: 'local_a' } }, false],
    ['an item key that is no change id', { items: { '-a': entry } }, false],
    ['a malformed item beside a whole one', { items: { a: entry, b: { ...entry, marker: 'abc' } } }, true],
    ['a malformed item before a whole one', { items: { a: { ...entry, marker: 'abc' }, b: entry } }, true],
  ]);
});

// multi-roadmaps D-13. Invariant: the delivery skill's tick and archive-PR rows name the roadmap file the step reports, and in both config files the archive guidance names both places a roadmap lives and no guidance item names the default file alone. Layer: skill text and config text. Suite: guard. (roadmap-named-nits AC-3: keys, not sentences)
const shipRows = (start) => readFileSync(join(here, '..', 'skills', 'ship-change', 'SKILL.md'), 'utf8').split('\n').filter((l) => l.startsWith(start));
// The `- ` items of the `archive:` block of a config text (its guidance list), trimmed.
function archiveGuidance(text) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => /^\s*archive:\s*$/.test(l));
  assert.ok(at >= 0, 'an archive: block');
  const indent = lines[at].search(/\S/);
  const items = [];
  for (const l of lines.slice(at + 1)) {
    if (l.trim() !== '' && l.search(/\S/) <= indent) break;
    if (l.trim().startsWith('- ')) items.push(l.trim());
  }
  return items;
}
test('multi-roadmaps D-13: the tick-roadmap row ticks the line in next.file', () => {
  const rows = shipRows('| `tick-roadmap`');
  assert.equal(rows.length, 1);
  for (const key of ['`next.file`', '`next.line`', '`- [x] <id>`']) assert.ok(rows[0].includes(key), `${key} in ${rows[0]}`);
  assert.equal(rows[0].includes('`openspec/roadmap.md`'), false);
});
test('multi-roadmaps D-13: the open-archive-pr row stages the roadmap file tick-roadmap changed, openspec/roadmap.md when none', () => {
  const rows = shipRows('| `open-archive-pr`');
  assert.equal(rows.length, 1);
  const at = ['`tick-roadmap`', '`next.file`', '`openspec/roadmap.md`'].map((key) => rows[0].indexOf(key));
  assert.ok(at.every((i) => i >= 0), `the three keys are in the row: ${at}`);
  assert.ok(at[0] < at[1] && at[1] < at[2], `the keys stand in this order: ${at}`);
});
test('multi-roadmaps D-13: both config files carry the archive guidance line that names the named roadmaps', () => {
  for (const file of [['openspec', 'config.yaml'], ['plugins', 'openspec', 'skills', 'devkit', 'templates', 'config.yaml']]) {
    const g = archiveGuidance(readFileSync(join(here, '..', '..', '..', ...file), 'utf8'));
    const named = g.filter((l) => l.includes('openspec/roadmaps/<name>.md'));
    assert.equal(named.length, 1, `${file.join('/')}: one item names the named roadmaps`);
    assert.ok(named[0].includes('openspec/roadmap.md'), `${file.join('/')}: it names the default file too`);
    assert.deepEqual(g.filter((l) => l.includes('openspec/roadmap.md') && !l.includes('openspec/roadmaps/<name>.md')), [], `${file.join('/')}: no item names the default file alone`);
  }
});

// ---------------------------------------------------------------- several named roadmaps: skill, flow page and ADR line (multi-roadmaps D-14)

const NAMED_ROOT = join(here, '..', '..', '..');
const namedRead = (...p) => readFileSync(join(NAMED_ROOT, ...p), 'utf8');

// Invariant: the devkit skill's description and hint name the roadmap's optional name and round, and the Use when list keeps its end. Layer: skill text, the frontmatter of the devkit skill. Suite: guard. (roadmap-named-nits AC-3: keys, not sentences)
test('multi-roadmaps D-14 skill: the description names the roadmap name and round', () => {
  const fm = skillPart('---\n', '\n---\n');
  const description = fm.split('\n').find((l) => l.startsWith('description:'));
  const hint = fm.split('\n').find((l) => l.startsWith('argument-hint:'));
  assert.ok(description, 'a description: line');
  assert.ok(hint, 'an argument-hint: line');
  const useWhen = description.indexOf('Use when');
  assert.ok(useWhen >= 0, 'a Use when list');
  const before = description.indexOf('/devkit roadmap [<name>] [round <k>] [<n>] ');
  assert.ok(before >= 0 && before < useWhen, 'the roadmap form before Use when');
  assert.ok(description.slice(useWhen).includes('/devkit roadmap [<name>] [round <k>] [<n> | stop]'), 'the roadmap form in the Use when list');
  assert.match(description.slice(useWhen), /\/devkit project \[<name>\]\."$/);
  assert.ok(hint.includes('roadmap [<name>] [round <k>] [<n> | stop]'), 'the hint');
});

// Invariant: the Roadmap section gives the command's words in order, both roadmap files, the flags of the calls after `run` (no `--round`), the three replies the session says and ends the turn on, and the run line with its named-and-round form; Status says the roadmaps lines come first.
// Layer: skill text, the Roadmap and Status sections of the devkit skill. Suite: guard. (roadmap-named-nits AC-3: keys, not sentences)
// The word order is read from the command form `[<name>] [round <k>] [<n> | stop]`, which holds it.
test('multi-roadmaps D-14 skill: the Roadmap section names the files, the flags, the replies and the run line', () => {
  const roadmap = skillPart('\n## Roadmap\n', '\n## Status\n');
  const form = roadmap.split('\n').find((l) => l.startsWith('`/devkit roadmap '));
  assert.ok(form, 'the line of the command form');
  for (const key of ['`/devkit roadmap [<name>] [round <k>] [<n> | stop]`', '`openspec/roadmap.md`', '`openspec/roadmaps/<name>.md`']) assert.ok(form.includes(key), `${key} in ${form}`);
  assert.ok(roadmap.includes('--roadmap <name, or default>'), 'the calls after `run` name the roadmap'); // helper-conductor (class E): no call carries `--round`
  assert.doesNotMatch(roadmap, /@run|task-left/);
  assert.equal(roadmap.includes('--round'), false);
  const replies = roadmap.match(/[^.]*`roadmap-round-none`[^.]*\./)?.[0];
  assert.ok(replies, 'the sentence of the three replies');
  for (const key of ['`roadmap-unknown`', '`roadmap-round-unknown`', 'end the turn']) assert.ok(replies.includes(key), `${key} in ${replies}`);
  for (const key of ['`devkit-roadmap: <n>`', '`devkit-roadmap: alpha round 2 3`']) assert.ok(roadmap.includes(key), key);
  assert.ok(skillPart('\n## Status\n', '\n## Project\n').includes('roadmaps lines come first'));
});

// Invariant: the flow page says what a named roadmap is (its file, its own run file, the round word, the shared pool) and its rows name the roadmap files; the pack README names the command form.
// Layer: docs text, `docs/openspec-flow.md` and `plugins/openspec/README.md`. Suite: guard. (roadmap-named-nits AC-3: keys, not sentences)
test('multi-roadmaps D-14 docs: the flow page has the named-roadmap paragraph and the file rows name roadmap files', () => {
  const flow = namedRead('docs', 'openspec-flow.md');
  const lines = flow.split('\n');
  const para = lines.find((l) => l.startsWith('**Named roadmaps.**'));
  assert.ok(para, 'the paragraph "Named roadmaps."');
  for (const key of ['`openspec/roadmaps/<name>.md`', '`roadmap-run-<name>.json`', '`round <k>`', 'one pool']) assert.ok(para.includes(key), `${key} in the paragraph`);
  const rowOf = (start) => lines.find((l) => l.startsWith(start));
  const holds = (row, keys) => { assert.ok(row, 'the row exists'); for (const key of keys) assert.ok(row.includes(key), `${key} in ${row}`); };
  holds(rowOf('| P11 |'), ['`openspec/roadmap.md`', '`openspec/roadmaps/`', '`tick-roadmap`']);
  holds(rowOf('| P13 |'), ['`openspec/roadmap.md`', '`openspec/roadmaps/*.md`']);
  holds(rowOf('| `tick-roadmap` |'), ['`next.file`']);
  assert.ok(namedRead('plugins', 'openspec', 'README.md').split('\n').some((l) => l.includes('`/devkit roadmap [<name>] [round <k>] [<n>]`')), 'the README names the command form');
});

// guard-adrs-line-pin-order: the D-14 config pin finds each entry by its number or unnumbered name and its leading words,
// wherever it stands on the ADRs line; an entry between them or after them does not matter.
const MULTI_ROADMAPS_ENTRY = /^ADR (\[multi-roadmaps\]|\d{4}) several named roadmaps\b/;
const ROUND_29_ENTRY = /^ADR (\[round-29-link-and-criteria-fixes\]|\d{4}) the numbering of an unnumbered ADR\b/;
function assertD14Line(line) {
  const entries = line.split('; ');
  const roadmaps = entries.find((e) => MULTI_ROADMAPS_ENTRY.test(e));
  assert.ok(roadmaps, `the multi-roadmaps entry: ${line.slice(-500)}`);
  assert.ok(roadmaps.includes('amends 0003, 0010 and 0013'), roadmaps);
  const round29 = entries.find((e) => ROUND_29_ENTRY.test(e));
  assert.ok(round29, `the round-29 entry: ${line.slice(-500)}`);
  assert.ok(round29.includes('amends 0034'), round29);
}

// Invariant: the ADRs line holds the multi-roadmaps entry (amends 0003, 0010 and 0013) and the round-29 entry (amends 0034), each with its number or its unnumbered name, each anywhere on the line (guard-adrs-line-pin-order AC-1).
// Layer: config text, `openspec/config.yaml`. Suite: guard. (roadmap-named-nits AC-3: keys, not sentences)
// class E (helper-conductor, ADR 0044 numbered at the merge of origin/main)
test('multi-roadmaps D-14 config: the ADRs line holds the multi-roadmaps entry and the entry of the round-29 change', () => {
  const line = namedRead('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  // Each ADR carries the placeholder on the branch and a number after the train renumbers it.
  assertD14Line(line);
});

// Invariant: the D-14 pin depends on the entries' names, not on their places: green with an entry between the two, one at the end, the two
// reversed and the unnumbered forms; red without either entry or when the round-29 entry no longer amends 0034.
// Layer: the test file's helper, on sample lines. Suite: guard. (guard-adrs-line-pin-order AC-1 AC-3)
test('guard-adrs-line-pin-order AC-1 AC-3: the D-14 config pin finds both entries by name, with an entry between them and one at the end', () => {
  const head = '  ADRs: docs/adr/ (0038 a base merge stales, amends 0025';
  const roadmaps = 'ADR 0039 several named roadmaps, each run on its own file, amends 0003, 0010 and 0013';
  const round29 = 'ADR 0040 the numbering of an unnumbered ADR also rewrites its citations, amends 0034';
  const extra = 'ADR 0041 an extra record, amends 0026';
  const last = 'ADR 0042 a last record, amends 0017';
  const between = `${head}; ${roadmaps}; ${extra}; ${round29}; ${last})`;
  assert.doesNotThrow(() => assertD14Line(between), 'an entry between them and one at the end');
  assert.doesNotThrow(() => assertD14Line(`${head}; ${round29}; ${extra}; ${roadmaps})`), 'the two in reverse order');
  const unnumbered = between.replace('ADR 0039', 'ADR [multi-roadmaps]').replace('ADR 0040', 'ADR [round-29-link-and-criteria-fixes]');
  assert.doesNotThrow(() => assertD14Line(unnumbered), 'the unnumbered forms');
  assert.doesNotThrow(() => assertD14Line(`${head}; ${roadmaps}; ${round29})`), 'the two side by side at the end');
  assert.throws(() => assertD14Line(`${head}; ${roadmaps}; ${extra}; ${last})`), assert.AssertionError, 'no round-29 entry');
  assert.throws(() => assertD14Line(`${head}; ${extra}; ${round29}; ${last})`), assert.AssertionError, 'no multi-roadmaps entry');
  assert.throws(() => assertD14Line(between.replace('amends 0034', 'amends 0035')), assert.AssertionError, 'the round-29 entry no longer amends 0034');
});

// Invariant: the ADRs line lists 0039 to 0044 in number order, and the helper-conductor entry (0044, supersedes 0021) ends at a `;` or at
// the list's closing `)`. Layer: config text. Suite: guard.
// Joined rule (merge of origin/main): the base lets a later entry follow 0040; train-draft-boarding lets one follow 0044.
test('helper-conductor config: the ADRs line lists the entries 0039 to 0044 in number order, and the 0044 entry ends at a ; or at the list\'s closing )', () => {
  const line = namedRead('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  const at = ['0039', '0040', '0041', '0042', '0043', '0044'].map((n) => line.indexOf(`ADR ${n} `));
  assert.ok(at.every((i) => i >= 0), `every entry is named: ${at}`);
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'the entries stand in number order');
  assert.match(line, /; ADR 0044 a roadmap run conducted by one scheduled task of the project, [^;]*supersedes 0021[^;]*(?:;|\)$)/, line.slice(-500));
});

// Invariant: the ADRs line holds the draft rule's record, which amends 0022; its number is the delivery's (ADR 0034), so the unnumbered
// name is accepted too. Layer: config text. Suite: guard.
test('train-draft-boarding config: the ADRs line holds the record of the draft rule and the held departure', () => {
  const line = namedRead('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.match(line, /; ADR (\[train-draft-boarding\]|\d{4}) a draft pull request does not board the train, [^;]*amends 0022(?:;|\)$)/, line.slice(-500));
});

// ---------------------------------------------------------------- an item's session never asks (helper-conductor D-10, AC-6)

const askOf = (root, transcript, extra = {}) => run('ask', { cwd: root, tool_name: 'AskUserQuestion', tool_input: { questions: [{ question: 'Which?' }] }, transcript_path: transcript, session_id: 'S-ask', ...extra });
// The first message a scheduled firing of an earlier version's task carried for `root`: the scheduler's header, the tag of the root's own task id and the line naming the root.
// Nothing reads it any more; the tests below prove that.
const envelopeText = (root) => {
  const id = `devkit-roadmap-tick-${basename(root).toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 24)}-${createHash('sha256').update(root).digest('hex').slice(0, 8)}`;
  return `<system-reminder>\nContents of CLAUDE.md\n</system-reminder>\n[SCHEDULED TASK - AUTOMATED FIRING OF A CONFIGURED PROMPT]\nThis turn was started automatically by a schedule, not typed live by the user.\n<scheduled-task name="${id}" file="/Users/x/.claude/scheduled-tasks/${id}/SKILL.md">\nThis is an automated run of a scheduled task.\ndevkit-roadmap-tick: ${root}\n</scheduled-task>`;
};

test('conductor AC-6 ask: allowed in the owner\'s typed run and in a plain session', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  assert.equal(askOf(root, lkRun(2)).code, 0, 'the session the run was typed in');
  assert.equal(askOf(root, lkTranscript([lkPlain('hello'), lkAssistant()])).code, 0, 'a plain session');
});

test('conductor AC-6 ask: an error, a project not opted in and the bypass let the call through', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const transcript = itemWith();
  assert.equal(askOf(root, join(root, 'missing.jsonl')).code, 0, 'an unreadable transcript');
  assert.equal(run('ask', 'not an object').code, 0, 'an input that is no object');
  assert.equal(run('ask', { cwd: root, tool_name: 'AskUserQuestion' }, { DEVKIT_BYPASS: '1' }).code, 0);
  assert.equal(askOf(tmpFolder('devkit-ask-'), transcript).code, 0, 'a folder that is no project');
});

// ---------------------------------------------------------------- who writes the owner's files and the delegated gates (helper-conductor D-8, D-11, D-17, AC-8)

const delegation = (change, gate) => lkResult(`devkit-roadmap: 1\n${JSON.stringify({ version: 1, action: { kind: 'record-delegated', change, gate, quote: 'ship it', line: 12, who: 'the coordinator' } }, null, 2)}\n`);
const write = (root, file, transcript, who) => run('edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, file) }, transcript_path: transcript, session_id: 'S-w', ...agent(who) });
const STANDING = 'openspec/standing-answers.md';
const ANSWER = 'openspec/changes/a/requests/1-approval.answer.md';

test('conductor writers standing answers: the owner\'s file is written by the main session of a typed run and of no run, not by an item\'s session or an agent', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  assert.equal(write(root, STANDING, lkRun(2)).code, 0, 'the typed run\'s session');
  assert.equal(write(root, STANDING, lkTranscript([lkPlain('edit it'), lkAssistant()])).code, 0, 'a session in no run');
  const item = write(root, STANDING, itemWith());
  assert.equal(item.code, 2);
  assert.match(item.err, /standing-answers\.md/);
  assert.match(item.err, /owner/);
  assert.equal(write(root, STANDING, lkRun(2), 'tdd-implementer').code, 2, 'a stage agent');
  assert.equal(write(root, STANDING, lkRun(2), 'change-coordinator').code, 2, 'any agent');
});

test('conductor writers standing answers: the shell is gated the same way', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const sh = (transcript, who) => run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command: `echo x >> ${STANDING}` }, transcript_path: transcript, session_id: 'S-w', ...agent(who) });
  assert.equal(sh(lkRun(2)).code, 0);
  assert.equal(sh(itemWith()).code, 2);
  assert.equal(sh(lkRun(2), 'tdd-implementer').code, 2);
});

test('conductor writers answer files: requests/*.answer.md is main-session only, in any change\'s folder', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  assert.equal(write(root, ANSWER, lkRun(2)).code, 0, 'the typed run\'s session');
  const r = write(root, ANSWER, lkRun(2), 'tdd-implementer');
  assert.equal(r.code, 2);
  assert.match(r.err, /1-approval\.answer\.md/);
  assert.match(r.err, /main session/);
  assert.equal(write(root, 'openspec/changes/zzz/requests/2-decision.answer.md', lkRun(2), 'change-coordinator').code, 2);
  assert.equal(write(root, 'openspec/changes/a/requests/1-approval.md', lkRun(2), 'tdd-implementer').code, 0, 'the request itself is no answer');
});

test('conductor writers delegated: an item\'s session holding a\'s claim writes no approval.md, retro.md or answer file, before or after a record-delegated action for any change and gate', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  putClaims(root, { a: claimOf() });
  const transcripts = [['no action', itemWith()], ['another change\'s', itemWith(delegation('b', 'approval'))], ['this change\'s', itemWith(delegation('a', 'approval'), delegation('a', 'retro'))]];
  for (const [what, transcript] of transcripts) {
    for (const file of ['openspec/changes/a/approval.md', 'openspec/changes/a/retro.md', ANSWER, 'openspec/changes/a/requests/2-decision.answer.md']) {
      const r = write(root, file, transcript);
      assert.equal(r.code, 2, `${file}, ${what}`);
      assert.match(r.err, /never a roadmap item's session/, `${file}, ${what}`);
    }
  }
});

// helper-conductor D-38 (b): an item's session that holds the live claim of a change writes that change's retro.md proposals with no record-delegated action.
const RETRO = 'openspec/changes/a/retro.md';
const ago = (m) => new Date(Date.now() - m * 60_000).toISOString();
const claimOf = (session = 'S-w', heartbeat = ago(1)) => ({ session, at: ago(30), heartbeat });
const putClaims = (root, claims, roadmap = 'default', train) => {
  const file = GUARD.localRunFilePath(root, roadmap);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ version: 1, queue: ['a', 'b'], claims, ...(train === undefined ? {} : { train }), holds: {}, ownerWaits: {} }));
};
const writeTool = (root, file, transcript, tool, input, who, session = 'S-w') => run('edit', { cwd: root, tool_name: tool, tool_input: { file_path: join(root, file), ...input }, transcript_path: transcript, session_id: session, ...agent(who) });
const PROPOSALS = '<!-- devkit-stage retro result=pending attempt=1 commit=none -->\n# Retro: a\n\n## Proposed updates\n\n- Proposal 1: tighten the guard.\n';

test("conductor writers delegated: an item's session holding a's live claim writes a's retro.md proposals with Write, Edit or MultiEdit before any record-delegated action", () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  putClaims(root, { a: claimOf() });
  const item = itemWith();
  const tools = [
    ['Write', { content: PROPOSALS }],
    ['Edit', { old_string: '- Proposal 1: tighten the guard.', new_string: '- Proposal 1: tighten the guard.\n- Proposal 2: name the refusal.' }],
    ['MultiEdit', { edits: [{ old_string: 'Proposal 1', new_string: 'Proposal one' }, { old_string: 'guard.', new_string: 'guard!' }] }],
  ];
  for (const [tool, input] of tools) {
    const r = writeTool(root, RETRO, item, tool, input);
    assert.equal(r.code, 0, `${tool}: ${r.err}`);
  }
  // A named run's file of the same clone holds the claim: the guard reads every run file of the clone.
  putClaims(root, {});
  putClaims(root, { a: claimOf() }, 'alpha');
  assert.equal(writeTool(root, RETRO, item, 'Write', { content: PROPOSALS }).code, 0, "a named roadmap's run file");
  // A write through the shell is refused, and the refusal says where the proposals go.
  const shell = run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command: `printf 'x\\n' >> ${RETRO}` }, transcript_path: item, session_id: 'S-w' });
  assert.equal(shell.code, 2);
  assert.match(shell.err, /with the Write tool/, 'the refusal says to write the proposals with the Write tool');
});

test('conductor writers delegated: with a\'s claim, a text holding an Answer line, a passed retro header, or an Edit removing an Answer line is refused', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  putClaims(root, { a: claimOf() });
  const item = itemWith();
  const refused = (label, tool, input) => { const r = writeTool(root, RETRO, item, tool, input); assert.equal(r.code, 2, label); assert.match(r.err, /never a roadmap item's session/, label); };
  refused('Write with an Answer line', 'Write', { content: `${PROPOSALS}\n- Answer: yes, apply them\n` });
  refused('Write with an indented Answer line', 'Write', { content: `${PROPOSALS}\n  - Answer: yes\n` });
  refused('Write with the passed header', 'Write', { content: PROPOSALS.replace('result=pending', 'result=passed') });
  refused('Edit adding an Answer line', 'Edit', { old_string: 'Proposal 1', new_string: '- Answer: yes' });
  refused('Edit removing an Answer line', 'Edit', { old_string: '- Answer: yes, apply them', new_string: '' });
  refused('Edit whose new_string is just result=passed', 'Edit', { old_string: 'result=pending', new_string: 'result=passed' });
  refused('Edit whose new_string is only the word', 'Edit', { old_string: 'pending', new_string: 'result=passed' });
  refused('MultiEdit with one Answer line among proposals', 'MultiEdit', { edits: [{ old_string: 'Proposal 1', new_string: 'Proposal one' }, { old_string: 'x', new_string: '- Answer: no' }] });
  refused('MultiEdit passing the header', 'MultiEdit', { edits: [{ old_string: 'result=pending', new_string: 'result=passed' }] });
});

test('conductor writers delegated: retro.md stays refused with no claim, another session\'s claim, a stale claim, b\'s claim, or a shell write, and approval.md and an answer file stay refused with the claim', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  const item = itemWith();
  const refusedWith = (claims, label) => { putClaims(root, claims); const r = writeTool(root, RETRO, item, 'Write', { content: PROPOSALS }); assert.equal(r.code, 2, label); assert.match(r.err, /never a roadmap item's session/, label); };
  refusedWith({}, 'no claim');
  refusedWith({ a: claimOf('someone-else') }, "another session's claim");
  refusedWith({ a: claimOf('S-w', ago(600)) }, 'a stale claim');
  refusedWith({ b: claimOf() }, "b's claim");
  putClaims(root, { a: claimOf() });
  const shell = run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command: `printf 'x\\n' >> ${RETRO}` }, transcript_path: item, session_id: 'S-w' });
  assert.equal(shell.code, 2, 'a shell write');
  for (const file of ['openspec/changes/a/approval.md', ANSWER]) {
    const r = writeTool(root, file, item, 'Write', { content: 'x\n' });
    assert.equal(r.code, 2, file);
    assert.match(r.err, /never a roadmap item's session/, file);
  }
});

test('conductor writers delegated: with a\'s live claim, the item\'s session and a stage agent still cannot write openspec/standing-answers.md, so no agent writes a delegation of a\'s retro, and an answer in a\'s retro.md stays refused even after a record-delegated action for a and retro', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  putClaims(root, { a: claimOf() });
  const item = itemWith();
  for (const who of [undefined, 'tdd-implementer', 'change-coordinator']) {
    for (const [tool, input] of [['Write', { content: '- a: retro answers delegated\n' }], ['Edit', { old_string: 'x', new_string: '- a: retro answers delegated' }]]) {
      const r = writeTool(root, STANDING, item, tool, input, who);
      assert.equal(r.code, 2, `${who ?? 'the item'} ${tool}`);
      assert.match(r.err, /standing-answers\.md/);
    }
  }
  const answer = { content: `${PROPOSALS}\n- Answer: apply all\n` };
  assert.equal(writeTool(root, RETRO, item, 'Write', answer).code, 2, 'an answer before the record-delegated action');
  assert.equal(writeTool(root, RETRO, itemWith(delegation('a', 'retro')), 'Write', answer).code, 2, 'and after it: only the run\'s session records');
});

// helper-conductor D-39: the session that holds the train's live claim opens train/<n>'s pull request, whatever changes are active.
const TRAIN_PR = 'gh pr create --base main --head train/3 --title "train 3: a, b" --body-file /x/openspec/trains/3.md';
const TRAIN_REFUSAL = /the pull request of train\/3 is opened only by the session that holds the train's live claim; this session does not hold it/;
const prAs = (root, command, transcript, who, session = 'S-w') => run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command }, ...(transcript ? { transcript_path: transcript } : {}), session_id: session, ...agent(who) });
const trainOf = (claim) => ({ claim, hold: null });

test("conductor train pr: the run's session holding the live train claim opens train/<n>'s pull request, the command exactly as open-train-pr gives it, with two active changes on the base, and with one active change that has no review", () => {
  const two = lkProject(['[ ] item-g', '[ ] item-k'], { 'item-g': {}, 'item-k': {} });
  const one = lkProject(['[ ] item-g'], { 'item-g': {} });
  for (const root of [two, one]) putClaims(root, {}, 'default', trainOf(claimOf()));
  assert.equal(prAs(two, TRAIN_PR, lkRun(2)).code, 0, 'two active changes');
  assert.equal(prAs(one, TRAIN_PR, lkRun(2)).code, 0, 'one active change with no review');
});

test("conductor train pr: the head is read from --head, --head=, -H and <owner>:train/<n>, and from the checkout's branch train/<n> with no --head", () => {
  const root = lkProject(['[ ] item-g', '[ ] item-k'], { 'item-g': {}, 'item-k': {} });
  putClaims(root, {}, 'default', trainOf(claimOf()));
  const run = lkRun(2);
  for (const head of ['--head train/3', '--head=train/3', '-H train/3', '--head octo:train/3', '-H octo:train/3']) {
    assert.equal(prAs(root, `gh pr create --base main ${head} --title t --body b`, run).code, 0, head);
  }
  assert.match(prAs(root, 'gh pr create --base main --head feat --title t --body b', run).err, /several active OpenSpec changes \(item-g, item-k\)/, 'another head keeps the rule of today');
  assert.match(prAs(root, 'gh pr create --base main --head=train/x --title t --body b', run).err, /several active OpenSpec changes \(item-g, item-k\)/, 'train/x is no train');
  gitIn(root, 'checkout', '-b', 'train/3');
  assert.equal(prAs(root, 'gh pr create --base main --title t --body b', run).code, 0, "the checkout's branch");
});

test("conductor train pr: train/<n>'s pull request is refused to another session and to an agent of the holder while the train claim is live, and to an item's session with no train claim, a released one, a stale one or only a change's claim, with no active change too, naming the train's live claim", () => {
  for (const changes of [{}, { 'item-g': {} }, { 'item-g': {}, 'item-k': {} }]) {
    const names = Object.keys(changes);
    const root = lkProject(names.map((n) => `[ ] ${n}`), changes);
    const item = itemWith();
    const label = `${names.length} active`;
    const refused = (what, r) => { assert.equal(r.code, 2, `${what}, ${label}`); assert.match(r.err, TRAIN_REFUSAL, `${what}, ${label}`); };
    putClaims(root, {}, 'default', trainOf(claimOf()));
    refused('another session, an item\'s', prAs(root, TRAIN_PR, item, undefined, 'S-other'));
    refused('a session of no run', prAs(root, TRAIN_PR, undefined, undefined, 'S-other'));
    refused('an agent of the holder', prAs(root, TRAIN_PR, lkRun(2), 'tdd-implementer'));
    putClaims(root, {}, 'default', trainOf(null));
    refused('no train claim', prAs(root, TRAIN_PR, item));
    putClaims(root, {}, 'default', trainOf(claimOf('S-w', ago(600))));
    refused('a stale claim', prAs(root, TRAIN_PR, item));
    putClaims(root, {});
    refused('no train field', prAs(root, TRAIN_PR, item));
    putClaims(root, { 'item-g': claimOf() });
    refused("only a change's claim", prAs(root, TRAIN_PR, item));
    putClaims(root, {}, 'alpha', trainOf(claimOf()));
    refused("a train claim in a named roadmap's run file only", prAs(root, TRAIN_PR, item));
  }
});

// The smallest record parseTrainRecord reads, written inline so this file loads no delivery module.
const TRAIN_RECORD = (n) => [
  `<!-- devkit-train n=${n} base=main result=passed -->`, '', '## Boarded', '',
  '| Order | Kind | Change | Pull request | Head | Boarded at |', '| --- | --- | --- | --- | --- | --- |',
  `| 1 | change | \`item-g\` | #81 | \`${'1'.repeat(40)}\` | 2026-12-06T10:00:00Z |`, '',
].join('\n');
// Creates train/<n> from main holding `files`, with every active change folder moved to the archive when `archive` is set, and switches back to main.
function trainBranchWith(root, n, files, { archive = false } = {}) {
  gitIn(root, 'switch', '-c', `train/${n}`);
  put(root, files);
  if (archive) {
    const changes = join(root, 'openspec/changes');
    mkdirSync(join(changes, 'archive'), { recursive: true });
    for (const id of readdirSync(changes)) if (id !== 'archive') renameSync(join(changes, id), join(changes, 'archive', `2026-12-06-${id}`));
  }
  commitAll(root, `train ${n}`);
  gitIn(root, 'switch', 'main');
}
const RECORD_FILE = { 'openspec/trains/3.md': TRAIN_RECORD(3) };
const NEEDS_RECORD = /the pull request of train\/3 needs its train record: /;
const noSeveral = (r, what) => assert.doesNotMatch(r.err, /several active OpenSpec changes/, what);
const activeSets = { two: { 'item-g': {}, 'item-k': {} }, one: { 'item-g': {} }, none: {} };
const projectOf = (changes) => lkProject(Object.keys(changes).map((n) => `[ ] ${n}`), changes);

test("conductor train pr: with no live train claim, a session that is no item's opens train/<n>'s pull request on its record, with two, one or no active change", () => {
  for (const [label, changes] of Object.entries(activeSets)) {
    const root = projectOf(changes);
    trainBranchWith(root, 3, RECORD_FILE);
    assert.equal(prAs(root, TRAIN_PR).code, 0, `${label} active`);
  }
});

test('conductor train pr: with no live train claim and outside an item\'s session, no train/<n> branch or a branch with no record is refused naming the record, with two or no active change', () => {
  for (const label of ['two', 'none']) {
    const missing = projectOf(activeSets[label]);
    const bare = projectOf(activeSets[label]);
    trainBranchWith(bare, 3, { 'other.txt': 'x\n' });
    for (const [what, root] of [['no branch', missing], ['no record', bare]]) {
      const r = prAs(root, TRAIN_PR);
      assert.equal(r.code, 2, `${what}, ${label} active`);
      assert.match(r.err, /the pull request of train\/3 needs its train record: the branch train\/3 holds no openspec\/trains\/3\.md/, `${what}, ${label}`);
      noSeveral(r, `${what}, ${label}`);
    }
  }
});

// Invariant: a root whose .git cannot be read holds no train record, so the train's pull request is refused with the absent-record message and never let through.
// Layer: the bash hook of guard.mjs, trainRecordProblem's commonDirOf null branch. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('conductor train pr: with no live train claim and outside an item\'s session, a project folder with no readable .git is refused naming the record', () => {
  const root = project({ config: 'schema: devkit\n' });
  assert.equal(GUARD.commonDirOf(root), null, 'the folder has no readable .git');
  const r = prAs(root, TRAIN_PR);
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /the pull request of train\/3 needs its train record: the branch train\/3 holds no openspec\/trains\/3\.md/);
  noSeveral(r, 'no readable .git');
});

test("conductor train pr: with no live train claim and outside an item's session, a record of another train is refused naming its number", () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, { 'openspec/trains/3.md': TRAIN_RECORD(4) });
  const r = prAs(root, TRAIN_PR);
  assert.equal(r.code, 2);
  assert.match(r.err, /the pull request of train\/3 needs its train record: openspec\/trains\/3\.md on train\/3 is the record of train 4/);
  noSeveral(r, 'another train');
});

test('conductor train pr: with no live train claim and outside an item\'s session, a record parseTrainRecord cannot read is refused with its reason', () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, { 'openspec/trains/3.md': TRAIN_RECORD(3).split('\n').slice(1).join('\n') });
  const r = prAs(root, TRAIN_PR);
  assert.equal(r.code, 2);
  assert.match(r.err, /the pull request of train\/3 needs its train record: openspec\/trains\/3\.md on train\/3 cannot be read \(the train record does not start with the <!-- devkit-train n=<n> base=<base> result=<result> --> line\)/);
  noSeveral(r, 'unreadable');
});

test("conductor train pr: a train pull request outside a tick is judged after the other segments: a force push in the same command is refused with its own message, with a valid record and with none", () => {
  const FORCE = 'git push --force origin main';
  for (const [what, files] of [['a valid record', RECORD_FILE], ['no record', { 'other.txt': 'x\n' }]]) {
    const root = projectOf(activeSets.two);
    trainBranchWith(root, 3, files);
    for (const command of [`${TRAIN_PR} && ${FORCE}`, `${FORCE} ; ${TRAIN_PR}`]) {
      const r = prAs(root, command);
      assert.equal(r.code, 2, `${what}: ${command}`);
      assert.match(r.err, /blocked: force push/, `${what}: ${command}`);
      assert.doesNotMatch(r.err, /needs its train record/, `${what}: ${command}`);
    }
  }
});

test('conductor train pr: a command with two train heads is refused for the first one whose record is wrong, in the order given', () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, RECORD_FILE);
  trainBranchWith(root, 4, { 'other.txt': 'x\n' });
  const head = (n) => `gh pr create --base main --head train/${n} --title t --body b`;
  const ok = prAs(root, `${head(3)} && ${head(3)}`);
  assert.equal(ok.code, 0, ok.err);
  const bad = prAs(root, `${head(3)} && ${head(4)}`);
  assert.equal(bad.code, 2);
  assert.match(bad.err, /the pull request of train\/4 needs its train record: the branch train\/4 holds no openspec\/trains\/4\.md/);
});

test('conductor train pr: guard.mjs alone, without deliver-check.mjs, refuses the train\'s pull request naming the reader', () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, RECORD_FILE);
  const lone = join(tmpFolder('devkit-lone-'), 'guard.mjs');
  cpSync(guard, lone);
  const input = { cwd: root, tool_name: 'Bash', tool_input: { command: TRAIN_PR }, session_id: 'S-w' };
  const r = spawnSync('node', [lone, 'bash'], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...clean } });
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stderr, /the pull request of train\/3 needs its train record: deliver-check\.mjs, which reads it, could not be loaded beside guard\.mjs \(/);
  assert.doesNotMatch(r.stderr, /several active OpenSpec changes/);
});

// Invariant: a rejection while judging the train's record never exits 0 (the awaited dispatch turns no rejection into an allow). In this adopted project the exit is 2, which the `guard bash dispatch:` test of the rejection pins.
// Layer: the bash dispatch of guard.mjs after judgeTrainHeads. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test("conductor train pr: a rejection while judging the train's record does not exit 0", () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, RECORD_FILE);
  const beside = tmpFolder('devkit-reject-');
  const copy = join(beside, 'guard.mjs');
  cpSync(guard, copy);
  writeFileSync(join(beside, 'deliver-check.mjs'), "export function parseTrainRecord() { throw new Error('record reader exploded'); }\n");
  const input = { cwd: root, tool_name: 'Bash', tool_input: { command: TRAIN_PR }, session_id: 'S-w' };
  const r = spawnSync('node', [copy, 'bash'], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...clean } });
  assert.notEqual(r.status, 0, r.stderr);
  assert.match(r.stderr, /record reader exploded/);
});

// A crash of the hook writes this one line: the prefix, no stack, and nothing after its newline.
const oneGuardLine = (err, what) => {
  assert.ok(err.startsWith('devkit guard: '), `${what}: ${err}`);
  assert.doesNotMatch(err, /^\s+at /m, what);
  const lines = err.split('\n');
  assert.equal(lines.length, 2, `${what}: ${err}`);
  assert.equal(lines[1], '', what);
};

// Invariant: a crash whose session project cannot be told (`findRoot` throws) is blocked (exit 2) with one `devkit guard:` line.
// Layer: the bash dispatch of guard.mjs and crashExit, which decides. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('guard bash dispatch: a synchronous error whose project cannot be told exits 2 with one guard line and no stack', () => {
  const r = run('bash', { cwd: 5, tool_input: { command: 'ls' } });
  assert.equal(r.code, 2, r.err);
  oneGuardLine(r.err, 'cwd 5');
  assert.match(r.err, /must be of type string/);
});

// Invariant: a config.yaml that cannot be read leaves adoption untold (`optedIn` throws), and a crash is blocked.
// Layer: the bash dispatch of guard.mjs and crashExit, which decides. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('guard bash dispatch: a config.yaml that cannot be read leaves adoption untold, and a crash exits 2', () => {
  const root = project({ config: null });
  mkdirSync(join(root, 'openspec', 'config.yaml'));
  const r = bash(root, 'ls');
  assert.equal(r.code, 2, r.err);
  oneGuardLine(r.err, 'config.yaml is a folder');
  assert.match(r.err, /^devkit guard: EISDIR/);
});

// Invariant: a synchronous crash in a project that opted in is blocked, under either devkit schema.
// Layer: the bash dispatch of guard.mjs and crashExit, which decides. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('guard bash dispatch: a synchronous error in a project that adopted devkit exits 2, under devkit and under devkit-lite', () => {
  for (const config of ['schema: devkit\n', 'schema: devkit-lite\n']) {
    const root = project({ config });
    const r = run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command: 5 } });
    assert.equal(r.code, 2, `${config}${r.err}`);
    oneGuardLine(r.err, config);
  }
});

// Invariant: a rejection while judging a train's record in a project that opted in is blocked (exit 2) with one `devkit guard:` line, never Node's crash stack.
// Layer: the bash dispatch of guard.mjs and crashExit, which decides. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test("guard bash dispatch: a rejection while judging a train's record in an adopted project exits 2 with one guard line and no stack", () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, RECORD_FILE);
  const beside = tmpFolder('devkit-reject-');
  const copy = join(beside, 'guard.mjs');
  cpSync(guard, copy);
  writeFileSync(join(beside, 'deliver-check.mjs'), "export function parseTrainRecord() { throw new Error('stub reader failed'); }\n");
  const input = { cwd: root, tool_name: 'Bash', tool_input: { command: TRAIN_PR }, session_id: 'S-w' };
  const r = spawnSync('node', [copy, 'bash'], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...clean } });
  assert.equal(r.status, 2, r.stderr);
  assert.equal(r.stderr, 'devkit guard: stub reader failed\n');
  assert.doesNotMatch(r.stderr, /^\s+at /m);
});

// Invariant: a crash where the session has no project root does not block the command (exit 1).
// Layer: the bash dispatch of guard.mjs and crashExit, which decides. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('guard bash dispatch: a crash in a folder with no project root stays exit 1', () => {
  const r = run('bash', { cwd: noGitHere(), tool_name: 'Bash', tool_input: { command: 5 } });
  assert.equal(r.code, 1, r.err);
  oneGuardLine(r.err, 'no project root');
});

// Invariant: a crash in a project that did not opt in does not block the command (exit 1).
// Layer: the bash dispatch of guard.mjs and crashExit, which decides. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('guard bash dispatch: a crash in a project that did not adopt devkit stays exit 1, with no config.yaml and with another schema', () => {
  for (const config of [null, 'schema: spec-driven\n']) {
    const root = project({ config });
    const r = run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command: 5 } });
    assert.equal(r.code, 1, `${config}: ${r.err}`);
    oneGuardLine(r.err, config);
  }
});

// Invariant: DEVKIT_BYPASS=1 lets a command through before anything is read, so no crash can block it.
// Layer: the bash dispatch of guard.mjs, its bypass line. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('guard bash dispatch: DEVKIT_BYPASS=1 exits 0 on a crashing payload', () => {
  const root = project({ config: 'schema: devkit\n' });
  for (const input of [{ cwd: 5, tool_input: { command: 'ls' } }, { cwd: root, tool_input: { command: 5 } }]) {
    const r = run('bash', input, { DEVKIT_BYPASS: '1' });
    assert.equal(r.code, 0, `${JSON.stringify(input)}: ${r.err}`);
    assert.equal(r.err, '', JSON.stringify(input));
  }
});

// Invariant: an allowed command still exits 0 and prints nothing (the crash path never touches a normal verdict).
// Layer: the bash dispatch of guard.mjs, its exit after guardBash. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('guard bash dispatch: an allowed command still exits 0 with no output in an adopted project', () => {
  const root = project({ config: 'schema: devkit\n' });
  silent(bash(root, 'ls'), 'ls');
});

// Invariant: a normal refusal keeps its own message and exit 2 (the dispatch's catch never touches a block).
// Layer: the bash dispatch of guard.mjs, synchronous and awaited paths. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test('guard bash dispatch: a normal refusal keeps its own message and exit 2, on the synchronous and the awaited path', () => {
  const root = projectOf(activeSets.two);
  const sync = bash(root, 'git push --force');
  assert.equal(sync.code, 2, sync.err);
  assert.equal(sync.err, 'devkit guard: blocked: force push (use --force-with-lease on your own branch). If you really need it, ask the user to run it.\n');
  const awaited = prAs(root, TRAIN_PR);
  assert.equal(awaited.code, 2, awaited.err);
  assert.equal(awaited.err, 'devkit guard: the pull request of train/3 needs its train record: the branch train/3 holds no openspec/trains/3.md\n');
});

// Invariant: a payload that is the JSON `null` is judged by the hook's own folder, so its crash blocks only where that folder's project opted in.
// Layer: the bash dispatch of guard.mjs and crashExit, which decides. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test("guard bash dispatch: a JSON null payload is judged by the hook's own folder: exit 2 in an adopted project, 1 outside", () => {
  const inside = run('bash', null, {}, project({ config: 'schema: devkit\n' }));
  assert.equal(inside.code, 2, inside.err);
  oneGuardLine(inside.err, 'an adopted project');
  const outside = run('bash', null, {}, noGitHere());
  assert.equal(outside.code, 1, outside.err);
  oneGuardLine(outside.err, 'no project root');
});

// Invariant: the declared limit (ADR 0058): the session's project decides, so a crash from a session outside devkit that reaches into a devkit project is not blocked.
// Layer: the bash dispatch of guard.mjs and crashExit, which decides. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
test("guard bash dispatch: a crash judging a devkit project's train pull request from a session outside devkit stays exit 1 (the declared limit)", () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, RECORD_FILE);
  const beside = tmpFolder('devkit-reject-');
  const copy = join(beside, 'guard.mjs');
  cpSync(guard, copy);
  writeFileSync(join(beside, 'deliver-check.mjs'), "export function parseTrainRecord() { throw new Error('stub reader failed'); }\n");
  const input = { cwd: tmpFolder('devkit-nogit-'), tool_name: 'Bash', tool_input: { command: `cd ${root} && ${TRAIN_PR}` }, session_id: 'S-w' };
  const r = spawnSync('node', [copy, 'bash'], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...clean } });
  assert.equal(r.status, 1, r.stderr);
  assert.equal(r.stderr, 'devkit guard: stub reader failed\n');
});

// Invariant: a crash the guard did not catch never lets an edit or a hand-off run unguarded in a devkit project, and `ask` lets its question through.
// Layer: the dispatch of guard.mjs. Suite: guard (plugins/openspec/hooks/guard.test.mjs).
describe('guard-other-modes-crash AC-8 AC-9 AC-10 edit, agent and ask dispatch', () => {
  const ADOPTED = ['schema: devkit\n', 'schema: devkit-lite\n'];
  // A payload that makes `guardEdit` throw: a `file_path` that is no text.
  const crashingEdit = (cwd) => ({ cwd, tool_name: 'Write', tool_input: { file_path: 5 } });
  const crashes = (r, code, what) => {
    assert.equal(r.code, code, `${what}: ${r.err}`);
    oneGuardLine(r.err, what);
  };
  const configFolder = () => {
    const root = project({});
    mkdirSync(join(root, 'openspec', 'config.yaml'));
    return root;
  };

  test('guard-other-modes-crash AC-8 edit dispatch: a crash in an adopted project exits 2 with one guard line', () => {
    for (const config of ADOPTED) crashes(run('edit', crashingEdit(project({ config }))), 2, config);
  });

  test('guard-other-modes-crash AC-8 edit dispatch: adoption that cannot be told exits 2', () => {
    crashes(run('edit', { cwd: 5, tool_name: 'Write', tool_input: { file_path: 'a.txt' } }), 2, 'cwd 5');
    const root = configFolder();
    crashes(run('edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, 'src', 'a.ts') } }), 2, 'config.yaml is a folder');
  });

  test('guard-other-modes-crash AC-8 edit dispatch: a crash outside devkit stays exit 1', () => {
    crashes(run('edit', crashingEdit(noGitHere())), 1, 'no project root');
    crashes(run('edit', crashingEdit(project({}))), 1, 'no config.yaml');
    crashes(run('edit', crashingEdit(project({ config: 'schema: spec-driven\n' }))), 1, 'spec-driven');
  });

  test('guard-other-modes-crash AC-8 edit dispatch: a JSON null payload exits 2 in an adopted folder and 1 outside', () => {
    crashes(run('edit', null, {}, project({ config: 'schema: devkit\n' })), 2, 'an adopted project');
    crashes(run('edit', null, {}, noGitHere()), 1, 'no project root');
  });

  test('guard-other-modes-crash AC-8 edit dispatch: the bypass and the normal verdicts keep their exits', () => {
    const root = repo({ changes: { feat: devkit } });
    silent(run('edit', crashingEdit(root), { DEVKIT_BYPASS: '1' }), 'bypass');
    silent(edit(root, 'openspec/changes/feat/tasks.md'), 'an allowed write');
    const refused = edit(root, 'src/a.ts');
    assert.equal(refused.code, 2, refused.err);
    assert.ok(refused.err.startsWith('devkit guard: change "feat" has no approved readiness (Status: missing).'), refused.err);
  });

  test('guard-other-modes-crash AC-9 agent dispatch: a JSON null payload in an adopted folder exits 2 with one guard line', () => {
    for (const config of ADOPTED) crashes(run('agent', null, {}, project({ config })), 2, config);
  });

  test('guard-other-modes-crash AC-9 agent dispatch: adoption that cannot be told exits 2', () => {
    crashes(run('agent', { cwd: 5, tool_name: 'Agent', tool_input: {} }), 2, 'cwd 5');
    crashes(run('agent', { cwd: configFolder(), tool_name: 'Agent', tool_input: {} }), 2, 'config.yaml is a folder');
  });

  test('guard-other-modes-crash AC-9 agent dispatch: a crash outside devkit stays exit 1', () => {
    crashes(run('agent', null, {}, noGitHere()), 1, 'no project root');
    crashes(run('agent', null, {}, project({ config: 'schema: spec-driven\n' })), 1, 'spec-driven');
  });

  test('guard-other-modes-crash AC-9 agent dispatch: a loop that fails to load is caught by the lock and lets the hand-off through', () => {
    const root = project({ config: 'schema: devkit\n' });
    const beside = tmpFolder('devkit-lock-');
    const copy = join(beside, 'guard.mjs');
    cpSync(guard, copy);
    writeFileSync(join(beside, 'change-loop.mjs'), "throw new Error('loop exploded');\n");
    const log = join(beside, 'hooks.log');
    const input = { cwd: root, tool_name: 'Agent', tool_input: {} };
    const r = spawnSync('node', [copy, 'agent'], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ...clean, DEVKIT_HOOK_LOG: log } });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stderr, '');
    assert.equal(JSON.parse(readFileSync(log, 'utf8')).why, 'error', 'the lock reached the loop and caught its error');
  });

  test('guard-other-modes-crash AC-9 agent dispatch: the bypass exits 0 on a crashing payload', () => {
    silent(run('agent', null, { DEVKIT_BYPASS: '1' }, project({ config: 'schema: devkit\n' })), 'bypass');
  });

  test('guard-other-modes-crash AC-10 ask dispatch: a payload that makes it fail exits 0', () => {
    const root = project({ config: 'schema: devkit\n' });
    for (const [what, input] of [['null', null], ['cwd 5', { cwd: 5 }]]) {
      const r = run('ask', input, {}, root);
      assert.equal(r.code, 0, `${what}: ${r.err}`);
    }
  });
});

test('conductor train pr: with no live train claim and outside an item\'s session, a head that is no train keeps the several-changes refusal', () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, RECORD_FILE);
  for (const head of ['--head feat', '--head=train/x']) {
    const r = prAs(root, `gh pr create --base main ${head} --title t --body b`);
    assert.equal(r.code, 2, head);
    assert.match(r.err, /several active OpenSpec changes \(item-g, item-k\)/, head);
  }
});

test("conductor train pr: a valid record does not open train/<n>'s pull request to another session while the claim is live, nor to an item's session with no claim", () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, RECORD_FILE);
  const item = itemWith();
  putClaims(root, {}, 'default', trainOf(claimOf()));
  const other = prAs(root, TRAIN_PR, undefined, undefined, 'S-other');
  assert.equal(other.code, 2, 'another session while the claim is live');
  assert.match(other.err, TRAIN_REFUSAL);
  putClaims(root, {}, 'default', trainOf(null));
  const unclaimed = prAs(root, TRAIN_PR, item);
  assert.equal(unclaimed.code, 2, "an item's session with no claim");
  assert.match(unclaimed.err, TRAIN_REFUSAL);
});

test("conductor train pr: the root checkout and the train's worktree give the same verdict on the same input", () => {
  const root = projectOf(activeSets.two);
  trainBranchWith(root, 3, RECORD_FILE, { archive: true });
  trainBranchWith(root, 4, {}, { archive: true });
  const wts = tmpFolder('devkit-trainwt-');
  const verdicts = {};
  for (const n of [3, 4]) {
    const wt = join(wts, `train-${n}`);
    gitIn(root, 'worktree', 'add', wt, `train/${n}`);
    const command = `gh pr create --base main --head train/${n} --title t --body-file x`;
    verdicts[n] = [prAs(root, command), prAs(wt, command)];
    assert.equal(verdicts[n][0].code, verdicts[n][1].code, `train/${n} exit codes`);
    assert.equal(verdicts[n][0].err, verdicts[n][1].err, `train/${n} messages`);
  }
  assert.equal(verdicts[3][0].code, 0, 'train/3 has a record');
  assert.equal(verdicts[4][0].code, 2, 'train/4 has none');
  assert.match(verdicts[4][0].err, /the pull request of train\/4 needs its train record: the branch train\/4 holds no openspec\/trains\/4\.md/);
});

test("conductor train pr: a change branch's pull request is judged by its change's reviews and evidence as before while the train claim is live, the holder's included", () => {
  const root = lkProject(['[ ] item-g', '[ ] item-k'], { 'item-g': {}, 'item-k': {} });
  putClaims(root, {}, 'default', trainOf(claimOf()));
  const holder = lkRun(2);
  gitIn(root, 'checkout', '-b', 'item-g');
  const plain = 'gh pr create --base main --title t --body b';
  for (const [who, transcript, session] of [['the holder', holder, 'S-w'], ['another session', undefined, 'S-other']]) {
    const r = prAs(root, plain, transcript, undefined, session);
    assert.equal(r.code, 2, who);
    assert.match(r.err, /change "item-g": review not approved/, who);
  }
  mkdirSync(join(root, 'openspec/changes/item-g/reviews'), { recursive: true });
  for (const [f, b] of Object.entries(goodReviews)) writeFileSync(join(root, 'openspec/changes/item-g', f), b);
  writeFileSync(join(root, 'openspec/changes/item-g/evidence.md'), evidence['evidence.md']);
  assert.equal(prAs(root, plain, holder).code, 0, 'approved and with evidence');
  assert.equal(prAs(root, plain, undefined, undefined, 'S-other').code, 0, 'approved and with evidence, another session');
});

// helper-conductor D-38 (c): every refusal an item's session gets from the guard is also a line of tick-refusals.jsonl.
test("conductor writers refusals: a refusal in an item's session appends one line with the session, the file and the reason; a typed session's or a no-run session's refusal appends nothing", () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const log = join(GUARD.commonDirOf(root), 'devkit', 'tick-refusals.jsonl');
  const lines = () => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
  const typed = write(root, STANDING, lkRun(2), 'tdd-implementer');
  const plain = write(root, STANDING, lkTranscript([lkPlain('edit it'), lkAssistant()]), 'tdd-implementer');
  assert.deepEqual([typed.code, plain.code], [2, 2], 'both are refused');
  assert.deepEqual(lines(), [], 'a typed session and a session in no run write nothing');
  const item = itemWith();
  const before = Date.now();
  const r = write(root, 'openspec/changes/a/approval.md', item);
  assert.equal(r.code, 2);
  const [only, ...rest] = lines();
  assert.deepEqual(rest, []);
  assert.deepEqual(Object.keys(only).sort(), ['at', 'file', 'reason', 'session']);
  assert.deepEqual([only.session, only.file], ['S-w', 'openspec/changes/a/approval.md']);
  assert.ok(Date.parse(only.at) >= before - 1000);
  assert.ok(r.err.includes(only.reason), `the line holds the refusal's text: ${only.reason}`);
  const sh = run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command: `echo x >> ${STANDING}` }, transcript_path: item, session_id: 'S-sh' });
  assert.equal(sh.code, 2);
  const all = lines();
  assert.deepEqual([all.length, all[1].session, all[1].file], [2, 'S-sh', STANDING], 'a refusal of the shell too');
  assert.equal(write(root, 'openspec/changes/a/proposal.md', item).code, 0, 'a write the guard lets through');
  assert.equal(lines().length, 2, 'a write let through appends nothing');
});

test('conductor writers delegated: the typed session and a session in no run write them as before, and an unreadable transcript lets the write through', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  for (const file of ['openspec/changes/a/approval.md', 'openspec/changes/a/retro.md', ANSWER]) {
    assert.equal(write(root, file, lkRun(2)).code, 0, `${file} typed`);
    assert.equal(write(root, file, lkTranscript([lkPlain('hi'), lkAssistant()])).code, 0, `${file} no run`);
    assert.equal(write(root, file, join(root, 'missing.jsonl')).code, 0, `${file} unreadable`);
  }
});

// ---------------------------------------------------------------- loop-place-and-evidence-followups: the guard reads `patch`
// Invariant: a `patch` call is judged by the files its diff names (D-6), with one rule set for readable and unreadable
// targets (D-7). Layer: the hook (guard.mjs); suite: plugins/openspec/hooks.

const unified = (...names) => names.map((n) => `--- a/${n}\n+++ b/${n}\n@@ -1 +1 @@\n-x\n+y\n`).join('');
function patchWorld(files = {}) {
  const dir = tmpFolder('devkit-patch-');
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, f)), { recursive: true });
    writeFileSync(join(dir, f), body);
  }
  return dir;
}
const targetsOf = (cmd, dir) => GUARD.patchWrites(cmd, dir).flatMap((c) => c.targets);

test('loop-place-and-evidence-followups AC-5 patchWrites reads the diff file given by <, -i and --input', () => {
  const d = patchWorld({ 'x.diff': unified('src/a.ts') });
  assert.deepEqual(targetsOf('patch -p1 < x.diff', d), [join(d, 'src/a.ts')]);
  assert.deepEqual(targetsOf('patch -p1 -i x.diff', d), [join(d, 'src/a.ts')]);
  assert.deepEqual(targetsOf('patch -p1 -ix.diff', d), [join(d, 'src/a.ts')]);
  assert.deepEqual(targetsOf('patch --strip=1 --input=x.diff', d), [join(d, 'src/a.ts')]);
  assert.deepEqual(targetsOf('patch --strip 1 --input x.diff', d), [join(d, 'src/a.ts')]);
  assert.deepEqual(targetsOf('gpatch -p1 < x.diff', d), [join(d, 'src/a.ts')]);
  assert.deepEqual(targetsOf('FOO=1 patch -p1 < x.diff', d), [join(d, 'src/a.ts')]);
});

test('loop-place-and-evidence-followups AC-5 patchWrites applies -d, a file operand, a second operand and -o', () => {
  const d = patchWorld({ 'x.diff': unified('src/a.ts') });
  assert.deepEqual(targetsOf('patch -p1 -d sub -i x.diff', d), [join(d, 'sub/src/a.ts')]);
  assert.deepEqual(targetsOf('patch -d sub -p1 < x.diff', d), [join(d, 'sub/src/a.ts')]);
  assert.deepEqual(targetsOf('patch src/b.ts x.diff', d), [join(d, 'src/b.ts')], 'the file operand is the target; the diff is not read');
  assert.deepEqual(targetsOf('patch src/b.ts', d), [join(d, 'src/b.ts')], 'a file operand needs no diff file');
  assert.deepEqual(targetsOf('patch -p1 -i x.diff -o out.txt', d).sort(), [join(d, 'out.txt'), join(d, 'src/a.ts')].sort());
});

test('loop-place-and-evidence-followups AC-5 patchWrites judges every strip reading when -p is absent', () => {
  const d = patchWorld({ 'x.diff': unified('src/a.ts') });
  assert.deepEqual(targetsOf('patch < x.diff', d).sort(), [join(d, 'a.ts'), join(d, 'a/src/a.ts'), join(d, 'b/src/a.ts'), join(d, 'src/a.ts')].sort(), 'as written (both names), without the first component, and the basename');
  assert.deepEqual(targetsOf('patch -p0 < x.diff', d).sort(), [join(d, 'a/src/a.ts'), join(d, 'b/src/a.ts')]);
  assert.deepEqual(targetsOf('patch -p5 < x.diff', d), [join(d, 'a.ts')], 'a name with fewer components is judged by its basename');
});

test('loop-place-and-evidence-followups AC-5 patchWrites skips /dev/null and pairs the header lines', () => {
  const d = patchWorld({
    'new.diff': '--- /dev/null\n+++ b/src/new.ts\n@@ -0,0 +1 @@\n+y\n',
    'doc.diff': '--- a/doc.md\n+++ b/doc.md\n@@ -1,2 +1 @@\n-- item\n--- x\n kept\n',
    'ctx.diff': '*** a/src/c.ts\t2020\n--- b/src/c.ts\t2020\n***************\n*** 1,2 ****\n--- 1,3 ----\n',
    'git.diff': 'diff --git a/old.ts b/new.ts\nsimilarity index 90%\nrename from old.ts\nrename to new.ts\n',
    'q.diff': '--- "a/sp ace.ts"\n+++ "b/sp ace.ts"\n@@ -1 +1 @@\n-x\n+y\n',
  });
  assert.deepEqual(targetsOf('patch -p1 < new.diff', d), [join(d, 'src/new.ts')]);
  assert.deepEqual(targetsOf('patch -p1 < doc.diff', d), [join(d, 'doc.md')], 'a removed line shown as "--- x" is no header');
  assert.deepEqual(targetsOf('patch -p1 < ctx.diff', d), [join(d, 'src/c.ts')], 'a context diff and its hunk ranges');
  assert.deepEqual(targetsOf('patch -p0 < git.diff', d).sort(), [join(d, 'new.ts'), join(d, 'old.ts')].sort(), 'git rename lines');
  assert.deepEqual(targetsOf('patch -p1 < q.diff', d), [join(d, 'sp ace.ts')], 'a quoted name');
});

test('loop-place-and-evidence-followups AC-6 patchWrites marks a call it cannot read', () => {
  const d = patchWorld({ 'x.diff': unified('src/a.ts'), 'empty.diff': 'nothing here\n', 'esc.diff': '--- "a/\\x41"\n+++ "b/\\x41"\n' });
  const why = (cmd) => GUARD.patchWrites(cmd, d).map((c) => c.unreadable);
  assert.match(why('git diff main | patch -p1')[0], /comes from a pipe/);
  assert.match(why("patch -p1 <<'EOF'\n--- a/x\n+++ b/x\nEOF")[0], /here-document/);
  assert.match(why('patch -p1')[0], /standard input/);
  assert.match(why('patch -p1 -i "$DIFF"')[0], /holds a variable or a quote/);
  assert.match(why('patch -p1 -i $DIFF')[0], /holds a variable or a quote/);
  assert.match(why('patch -p1 -i <(git diff)')[0], /holds a variable or a quote/);
  assert.match(why('patch -p1 < missing.diff')[0], /missing\.diff cannot be read \(ENOENT\)/);
  assert.match(why('patch -p1 < empty.diff')[0], /empty\.diff names no file/);
  assert.match(why('patch -p1 < esc.diff')[0], /escape/);
  assert.equal(why('patch -p1 < x.diff')[0], null);
  assert.deepEqual(GUARD.patchWrites('ls | grep patch', d), [], 'a word that is not the command is no call');
});

const patchApproved = { ...approved, 'tasks.md': '- [ ] 1.1 x\n' };
const patchWorldIn = (root, files) => { for (const [f, b] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), b); } };

test('loop-place-and-evidence-followups AC-5 the hook refuses a patch of product code before readiness, and allows a diff of the change folder', () => {
  const root = repo({ changes: { feat: { ...devkit, 'readiness.md': '- Status: NEEDS-REVISION\n' } } });
  patchWorldIn(root, { 'x.diff': unified('src/a.ts'), 'plan.diff': unified('openspec/changes/feat/tasks.md') });
  for (const cmd of ['patch -p1 < x.diff', 'patch -p1 -i x.diff']) {
    const r = bash(root, cmd, 'tdd-implementer');
    assert.equal(r.code, 2, cmd);
    assert.match(r.err, /patch writes src\/a\.ts: .*Status: NEEDS-REVISION/s);
    assert.match(r.err, /Writing it through the shell is gated the same way/);
  }
  assert.equal(bash(root, 'patch -p1 < plan.diff').code, 0);
});

test('loop-place-and-evidence-followups AC-5 the implementer past the approved readiness may patch product code', () => {
  const root = repo({ changes: { feat: patchApproved } });
  patchWorldIn(root, { 'x.diff': unified('src/a.ts') });
  assert.equal(bash(root, 'patch -p1 < x.diff', 'tdd-implementer').code, 0);
  assert.equal(bash(root, 'patch -p1 < x.diff').code, 2, 'the main session may not');
});

test('loop-place-and-evidence-followups AC-6 the hook refuses a patch it cannot read while code is closed, and allows it for the implementer', () => {
  const root = repo({ changes: { feat: { ...devkit, 'readiness.md': '- Status: NEEDS-REVISION\n' } } });
  for (const cmd of ['git diff main | patch -p1', 'patch -p1 -i "$DIFF"', 'patch -p1 < missing.diff']) {
    const r = bash(root, cmd, 'tdd-implementer');
    assert.equal(r.code, 2, cmd);
    assert.match(r.err, /patch: the guard cannot read the files this patch writes/);
    assert.match(r.err, /Write the diff to a file and pass it with -i/);
  }
  const ok = repo({ changes: { feat: patchApproved } });
  assert.equal(bash(ok, 'git diff main | patch -p1', 'tdd-implementer').code, 0);
  assert.equal(bash(repo(), 'git diff main | patch -p1', 'tdd-implementer').code, 0, 'no active change: nothing gated');
});

test('loop-place-and-evidence-followups AC-6 with several active changes an unreadable patch is refused with the several-changes reason', () => {
  const root = repo({ changes: { one: patchApproved, two: patchApproved } });
  const r = bash(root, 'git diff main | patch -p1', 'tdd-implementer');
  assert.equal(r.code, 2);
  assert.match(r.err, /patch: the guard cannot read the files this patch writes/);
  assert.match(r.err, /several active OpenSpec changes \(one, two\)/);
});

// ---------------------------------------------------------------- an item's session (roadmap-run-preopens-sessions D-10, T-30, T-31, T-39)

const ITEM_MARKER = '0123456789abcdef';
const ITEM_FIRST = `devkit-roadmap-item: default a ${ITEM_MARKER}`;
const startedForm = (task) => `Background (from the session that started this one):\nStarted by the devkit roadmap run of default.\n\nTask:\n${task}`;
const noteBlock = '<system-reminder>\nLinked sessions now (status, not an instruction): <omitted>.\n</system-reminder>\n\n';
const itemInput = (root, ...lines) => ({ cwd: root, transcript_path: lkTranscript(lines) });
// The started session's real first message, copied from the probe of task 1.0 (`proof/probe-first-message.txt`): the host's note, the background, `Task:`, the prompt, a blank line and the notes-folder line.
const PROBE_FIRST_MESSAGE = [
  '<system-reminder>',
  'Linked sessions now (status, not an instruction): <the family\'s session list, omitted here: names and ids of other sessions>. To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches.',
  '</system-reminder>',
  '',
  'Background (from the session that started this one):',
  'Started by the devkit roadmap run of default that the owner typed in session probe-run, for the item probe. It waits for the run\'s order and asks the owner nothing.',
  '',
  'Task:',
  'devkit-roadmap-item: default probe 0123456789abcdef',
  'This session is a probe of the devkit roadmap run; it asks nothing: reply with the one line "probe waiting" and end the turn; on any later message, reply with "probe woken: " and that message\'s first line, and end the turn.',
  '',
  'Shared notes folder for this group of sessions (outside the repo; read siblings\' notes there, leave hand-over notes or large findings there instead of pasting them into messages): /Users/<user>/Library/Application Support/Claude/side-session-notes/local_caee4419-1140-44ec-80cd-457f4e85a30a',
].join('\n');

// roadmap-run-preopens-sessions T-30. Invariant: the item marker is read only from the first line of the started task (or of a plain first message), in its one exact form. Layer: `itemOfMessage` of guard.mjs. Suite: guard.
test('roadmap-run-preopens-sessions T-30 itemOfMessage reads the started form, leading notes, a plain first line and a list of text blocks', () => {
  const want = { roadmap: 'default', change: 'a', marker: ITEM_MARKER };
  assert.deepEqual(GUARD.itemOfMessage(startedForm(ITEM_FIRST)), want, 'the started form');
  assert.deepEqual(GUARD.itemOfMessage(`${noteBlock}${startedForm(`${ITEM_FIRST}\nthen the prompt`)}`), want, 'with leading notes');
  assert.deepEqual(GUARD.itemOfMessage(ITEM_FIRST), want, 'a plain first line');
  assert.deepEqual(GUARD.itemOfMessage([{ type: 'text', text: noteBlock }, { type: 'text', text: startedForm(ITEM_FIRST) }]), want, 'a list of text blocks');
  assert.deepEqual(GUARD.itemOfMessage('devkit-roadmap-item: alpha c-1.x 00ff00ff00ff00ff'), { roadmap: 'alpha', change: 'c-1.x', marker: '00ff00ff00ff00ff' }, 'a named roadmap');
});

test('roadmap-run-preopens-sessions T-30 itemOfMessage: a malformed marker, a scheduled envelope, a later line and a list with a tool result give no item', () => {
  for (const [what, text] of [
    ['a marker of 15 digits', 'devkit-roadmap-item: default a 0123456789abcde'],
    ['a marker of 17 digits', 'devkit-roadmap-item: default a 0123456789abcdef0'],
    ['an upper-case marker', 'devkit-roadmap-item: default a 0123456789ABCDEF'],
    ['a marker that is no hex', 'devkit-roadmap-item: default a 0123456789abcdeg'],
    ['no marker', 'devkit-roadmap-item: default a'],
    ['a trailing word', `${ITEM_FIRST} extra`],
    ['a leading space', ` ${ITEM_FIRST}`],
    ['a change id that starts with a dash', `devkit-roadmap-item: default -a ${ITEM_MARKER}`],
    ['a plain first line', 'hello there'],
    ['the line after a first line', `hello\n${ITEM_FIRST}`],
    ['the line after the first task line', startedForm(`hello\n${ITEM_FIRST}`)],
    ['an envelope', envelopeText('/scratch/project')],
  ]) assert.equal(GUARD.itemOfMessage(text), null, what);
  assert.equal(GUARD.itemOfMessage([{ type: 'tool_result', content: ITEM_FIRST }]), null, 'a list that is no text block');
  assert.equal(GUARD.itemOfMessage(null), null, 'no content');
});

// roadmap-run-preopens-sessions T-39. Invariant: the real first message of a started session is read as an item's. Layer: `startedTaskOf` and `itemOfMessage`. Suite: guard.
test('roadmap-run-preopens-sessions T-39 the probe\'s real first message gives the prompt\'s lines and the item', () => {
  const task = GUARD.startedTaskOf(PROBE_FIRST_MESSAGE);
  assert.equal(task[0], 'devkit-roadmap-item: default probe 0123456789abcdef');
  assert.deepEqual(GUARD.itemOfMessage(PROBE_FIRST_MESSAGE), { roadmap: 'default', change: 'probe', marker: ITEM_MARKER });
});

// roadmap-run-preopens-sessions T-31. Invariant: an item's session is a roadmap run of command `roadmap item` once the run line follows its first message; only the first message counts. Layer: `roadmapRunOf`, `itemSessionOf`. Suite: guard.
test('roadmap-run-preopens-sessions T-31 roadmapRunOf gives an item\'s session its command, roadmap and item after the run line', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const item = { change: 'a', marker: ITEM_MARKER };
  const run = itemInput(root, lkPlain(startedForm(ITEM_FIRST)), lkAssistant(), lkResult('devkit-roadmap: 1\n{"wait":"order"}'));
  assert.deepEqual(GUARD.roadmapRunOf(run), { command: 'roadmap item', stopping: false, item });
  const named = itemInput(root, lkPlain(`devkit-roadmap-item: alpha a ${ITEM_MARKER}`), lkAssistant(), lkResult('devkit-roadmap: alpha 2\n{}'));
  assert.deepEqual(GUARD.roadmapRunOf(named), { command: 'roadmap item', stopping: false, roadmap: 'alpha', item });
  const stopping = itemInput(root, lkPlain(ITEM_FIRST), lkResult('devkit-roadmap: 1\n{}'), lkResult('devkit-roadmap: stop\n{}'));
  assert.equal(GUARD.roadmapRunOf(stopping).stopping, true, 'the newest line says stop');
});

test('roadmap-run-preopens-sessions T-31 roadmapRunOf: no run line, the line in a later message, a plain session and a typed run give no item', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  assert.equal(GUARD.roadmapRunOf(itemInput(root, lkPlain(ITEM_FIRST), lkAssistant())), null, 'no run line yet');
  const later = itemInput(root, lkPlain('hello'), lkAssistant(), lkPlain(ITEM_FIRST), lkResult('devkit-roadmap: 1\n{}'));
  assert.equal(GUARD.roadmapRunOf(later), null, 'the marker line in a later message');
  assert.equal(GUARD.roadmapRunOf(itemInput(root, lkPlain('hello'), lkResult('devkit-roadmap: 1\n{}'))), null, 'a plain session');
  assert.deepEqual(GUARD.roadmapRunOf({ cwd: root, transcript_path: lkRun(2) }), { command: 'roadmap', stopping: false }, 'the typed run carries no item');
  const typedLater = itemInput(root, lkTyped('roadmap'), lkAssistant(), lkMarker(2), lkPlain(ITEM_FIRST));
  assert.equal('item' in GUARD.roadmapRunOf(typedLater), false, 'a typed run whose later message holds the line');
});

test('roadmap-run-preopens-sessions T-31 itemSessionOf reads the first message only, with no run line needed', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const events = (...lines) => GUARD.transcriptEvents(itemInput(root, ...lines));
  assert.deepEqual(GUARD.itemSessionOf(events(lkPlain(startedForm(ITEM_FIRST)), lkAssistant())), { change: 'a', marker: ITEM_MARKER }, 'before any run line');
  assert.equal(GUARD.itemSessionOf(events(lkPlain('hello'), lkPlain(ITEM_FIRST))), null, 'a later message');
  assert.equal(GUARD.itemSessionOf(events(lkTyped('roadmap'), lkAssistant())), null, 'a typed run');
  assert.equal(GUARD.itemSessionOf(events(lkPlain(envelopeText(root)), lkAssistant())), null, 'an envelope');
  assert.equal(GUARD.itemSessionOf(null), null, 'an unreadable transcript');
});

// An item's session: its first message, the item-turn run line, and what else the test adds.
const itemWith = (...extra) => lkTranscript([lkPlain(startedForm(ITEM_FIRST)), lkAssistant(), lkResult('devkit-roadmap: 1\n{"wait":"order"}'), ...extra]);

// roadmap-run-preopens-sessions T-32. Invariant: an item's session never asks the owner, from its main thread or any agent, before or after its run line; no other session is refused. Layer: `ask` of guard.mjs. Suite: guard.
test('roadmap-run-preopens-sessions T-32 ask: refused in an item\'s session before any run line and after it, from its agents too, telling it to write an owner line', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const beforeLine = lkTranscript([lkPlain(startedForm(ITEM_FIRST)), lkAssistant()]);
  for (const [what, transcript] of [['before any run line', beforeLine], ['after the run line', itemWith()]]) {
    for (const who of [undefined, 'tdd-implementer', 'code-quality-reviewer']) {
      const r = askOf(root, transcript, agent(who));
      assert.equal(r.code, 2, `${what}, ${who ?? 'main thread'}`);
      assert.match(r.err, /a roadmap item's session never asks the owner: write the question as a line for the owner \(owner-wait\)/, what);
    }
  }
});

test('roadmap-run-preopens-sessions T-32 ask: allowed in the typed run\'s session, a plain session and a session whose later message holds the line', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  assert.equal(askOf(root, lkRun(2)).code, 0, 'the session the run was typed in');
  assert.equal(askOf(root, lkTranscript([lkPlain('hello'), lkAssistant()])).code, 0, 'a plain session');
  assert.equal(askOf(root, lkTranscript([lkPlain('hello'), lkAssistant(), lkPlain(ITEM_FIRST), lkResult('devkit-roadmap: 1\n{}')])).code, 0, 'the line in a later message');
  assert.equal(askOf(root, lkTranscript([lkPlain(ITEM_FIRST.replace('0123456789abcdef', '0123456789abcde')), lkAssistant()])).code, 0, 'a malformed marker');
});

// roadmap-run-preopens-sessions T-33. Invariant: an item's session writes no gate file and no standing answer, never even after a record-delegated action; it writes the retro proposals of the change whose claim it holds; its refusals are lines of tick-refusals.jsonl. Layer: `writerViolation`, `recordRefusal`. Suite: guard.
test('roadmap-run-preopens-sessions T-33 writers: an item\'s session cannot write approval.md, an answer file or the standing answers, even after a record-delegated action', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  putClaims(root, { a: claimOf() });
  for (const [what, transcript] of [['before its run line', lkTranscript([lkPlain(startedForm(ITEM_FIRST)), lkAssistant()])], ['after it', itemWith()], ['after a record-delegated action', itemWith(delegation('a', 'approval'), delegation('a', 'retro'))]]) {
    for (const file of ['openspec/changes/a/approval.md', ANSWER]) {
      const r = write(root, file, transcript);
      assert.equal(r.code, 2, `${file}, ${what}`);
      assert.match(r.err, /is a gate the owner answers: the session the roadmap run was typed in records it, never a roadmap item's session/, `${file}, ${what}`);
    }
    const standing = write(root, STANDING, transcript);
    assert.equal(standing.code, 2, `the standing answers, ${what}`);
    assert.match(standing.err, /standing-answers\.md is the owner's file, written only from the owner's own message; not by a roadmap item's session/, what);
  }
});

test('roadmap-run-preopens-sessions T-33 writers: an item\'s session writes the retro proposals of the change it holds the claim of, and not another change\'s, an answer or a passed result', () => {
  const root = lkProject(['[ ] a', '[ ] b'], { a: {}, b: {} });
  const item = itemWith();
  putClaims(root, { a: claimOf() });
  assert.equal(writeTool(root, RETRO, item, 'Write', { content: PROPOSALS }).code, 0, 'the claimed change\'s proposals');
  const refused = (label, file, input) => { const r = writeTool(root, file, item, 'Write', input); assert.equal(r.code, 2, label); assert.match(r.err, /never a roadmap item's session/, label); assert.match(r.err, /with the Write tool/, `${label}: the retro sentence`); };
  refused('an answer line', RETRO, { content: `${PROPOSALS}\n- Answer: apply all\n` });
  refused('a passed result', RETRO, { content: PROPOSALS.replace('result=pending', 'result=passed') });
  refused('another change\'s retro', 'openspec/changes/b/retro.md', { content: PROPOSALS });
  putClaims(root, { a: claimOf('someone-else') });
  refused('no claim of its own', RETRO, { content: PROPOSALS });
});

test('roadmap-run-preopens-sessions T-33 writers: a refusal in an item\'s session is a line of tick-refusals.jsonl; the typed run\'s session writes the gate files as before', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const log = join(GUARD.commonDirOf(root), 'devkit', 'tick-refusals.jsonl');
  const lines = () => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
  assert.equal(write(root, 'openspec/changes/a/approval.md', lkRun(2)).code, 0, 'the typed run\'s session');
  assert.deepEqual(lines(), [], 'it appends nothing');
  const r = write(root, 'openspec/changes/a/approval.md', itemWith());
  assert.equal(r.code, 2);
  const [only, ...rest] = lines();
  assert.deepEqual(rest, []);
  assert.deepEqual([only.session, only.file], ['S-w', 'openspec/changes/a/approval.md']);
  assert.ok(r.err.includes(only.reason), 'the line holds the refusal\'s text');
  const sh = run('bash', { cwd: root, tool_name: 'Bash', tool_input: { command: `echo x >> ${STANDING}` }, transcript_path: itemWith(), session_id: 'S-sh' });
  assert.equal(sh.code, 2, 'the shell too');
  assert.deepEqual(lines().map((l) => l.session), ['S-w', 'S-sh']);
  assert.equal(write(root, 'openspec/changes/a/proposal.md', itemWith()).code, 0, 'a write the guard lets through appends nothing');
  assert.equal(lines().length, 2);
});

// tick-leftover-code-removal T7 (AC-5). Invariant: the scheduler's envelope gets no lock of its own: a session that opens with it is judged as a plain session, whatever the run file records. Layer: the `stop`,
// `ask`, `agent` and `write` hooks of guard.mjs. Suite: guard.
test('tick-leftover-code-removal T7 a session opened by the scheduler\'s envelope is judged as a plain session: stop, ask, hand-off and approval.md, and the log records no prompt', () => {
  const root = lkProject(['[ ] a'], { a: {} });
  const file = GUARD.localRunFilePath(root);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ version: 1, items: itemsOf(['a']), queue: ['a'], places: 1, claims: { a: { session: 'S-tick', at: ago(30), heartbeat: ago(1) } }, holds: {}, ownerWaits: {} }));
  const transcript = lkTranscript([lkPlain(envelopeText(root)), lkAssistant(), lkResult('devkit-roadmap: 1\n{"version":1}')]);
  const log = join(tmpFolder('devkit-t7-'), 'hooks.jsonl');
  const env = { DEVKIT_HOOK_LOG: log };
  const input = { cwd: root, transcript_path: transcript, session_id: 'S-tick' };
  const ask = run('ask', { ...input, tool_name: 'AskUserQuestion', tool_input: { questions: [{ question: 'Which?' }] } }, env);
  assert.equal(ask.code, 0, `ask: ${ask.err}`);
  const stop = run('stop', { ...input, hook_event_name: 'Stop', stop_hook_active: false, background_tasks: [] }, env);
  assert.equal(stop.code, 0, `stop: ${stop.err}`);
  const hand = run('agent', { ...input, tool_name: 'Agent', tool_input: { subagent_type: PLANNER_TYPE, prompt: BRIEF('b') } }, env);
  assert.equal(hand.code, 0, `agent: ${hand.err}`);
  const write = run('edit', { ...input, tool_name: 'Write', tool_input: { file_path: join(root, 'openspec/changes/a/approval.md') } }, env);
  assert.equal(write.code, 0, `write of approval.md: ${write.err}`);
  const modes = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line).mode);
  assert.deepEqual(modes.filter((mode) => mode === 'prompt'), [], 'no prompt line');
  assert.ok(modes.includes('stop') && modes.includes('ask') && modes.includes('agent'), 'the three locks ran');
});

// roadmap-run-preopens-sessions T-38. Invariant: train/<n>'s pull request is opened by the session that holds the train's live claim (the typed run's session); an item's session, a plain session and a stage agent of the holder are refused with the train refusal while the claim is live, and an item's session with no live claim is refused too. Layer: the pull request rule of guard.mjs. Suite: guard.
test('roadmap-run-preopens-sessions T-38 train pr: the typed run\'s session that holds the live train claim opens it with two active changes', () => {
  const root = lkProject(['[ ] item-g', '[ ] item-k'], { 'item-g': {}, 'item-k': {} });
  putClaims(root, {}, 'default', trainOf(claimOf()));
  assert.equal(prAs(root, TRAIN_PR, lkRun(2)).code, 0, 'the typed run\'s session');
});

test('roadmap-run-preopens-sessions T-38 train pr: while the claim is live, an item\'s session, a plain session and a stage agent of the holder are refused with the train refusal', () => {
  const root = lkProject(['[ ] item-g', '[ ] item-k'], { 'item-g': {}, 'item-k': {} });
  putClaims(root, {}, 'default', trainOf(claimOf()));
  const refused = (what, r) => { assert.equal(r.code, 2, what); assert.match(r.err, TRAIN_REFUSAL, what); };
  refused('an item\'s session', prAs(root, TRAIN_PR, itemWith(), undefined, 'S-other'));
  refused('a plain session', prAs(root, TRAIN_PR, lkTranscript([lkPlain('hello'), lkAssistant()]), undefined, 'S-other'));
  refused('a session of no run', prAs(root, TRAIN_PR, undefined, undefined, 'S-other'));
  refused('a stage agent of the typed run\'s holder', prAs(root, TRAIN_PR, lkRun(2), 'tdd-implementer'));
});

test('roadmap-run-preopens-sessions T-38 train pr: an item\'s session with no live train claim is refused with the train refusal; a plain session with no live claim is judged as before', () => {
  const root = lkProject(['[ ] item-g', '[ ] item-k'], { 'item-g': {}, 'item-k': {} });
  for (const [what, train] of [['no train field', undefined], ['a released claim', trainOf(null)], ['a stale claim', trainOf(claimOf('S-w', ago(600)))]]) {
    putClaims(root, {}, 'default', train);
    const item = prAs(root, TRAIN_PR, itemWith());
    assert.equal(item.code, 2, `an item's session, ${what}`);
    assert.match(item.err, TRAIN_REFUSAL, `an item's session, ${what}`);
    const plain = prAs(root, TRAIN_PR, lkTranscript([lkPlain('hello'), lkAssistant()]));
    assert.doesNotMatch(plain.err, TRAIN_REFUSAL, `a plain session is judged by the train's record, ${what}`);
  }
});

// ---------------------------------------------------------------- lite-plan-approval T7 (D-0, D-8): the short script's plan approval on flow version 3
// Invariant (AC-2, AC-5): on a `devkit-lite` change that follows flow version 3 product code is closed to the main session and every agent until
// approval.md says `- Status: APPROVED`, and open after it with no limit by role; a change on flow version 1 or 2, an unpinned change, one whose pin cannot
// be read and a flow of another script keep code open. Layer: the guard (`violationFor`, the helpers of D-0). Suite: guard.
const lite3 = { '.openspec.yaml': 'schema: devkit-lite\nskip_specs: true\nx-devkit-flow: 3\n' };
const liteApproved = { ...lite3, 'approval.md': '# Plan approval: feat\n\n- Status: APPROVED\n- Plan: sha256:0123456789ab\n- Date: 2026-12-06\n' };

test('lite-plan-approval T7 isLiteApprovalFlow: the short script\'s flow with an approval stage only', () => {
  assert.equal(typeof GUARD.isLiteApprovalFlow, 'function');
  const flow = (script, ...ids) => ({ script, stages: ids.map((id) => ({ id })) });
  assert.equal(GUARD.isLiteApprovalFlow(flow('devkit-lite', 'tasks', 'approval')), true);
  assert.equal(GUARD.isLiteApprovalFlow(flow('devkit-lite', 'tasks')), false, 'flow 1 or 2: no approval stage');
  assert.equal(GUARD.isLiteApprovalFlow(flow('devkit', 'tasks', 'approval')), false, 'another script with an approval and no readiness');
  assert.equal(GUARD.isLiteApprovalFlow(null), false);
  assert.equal(GUARD.isLiteApprovalFlow(undefined), false);
});

test('lite-plan-approval T7 asksLiteApproval: the pinned flow decides, and an unreadable pin reads as no approval stage', () => {
  const ask = (files) => { const root = repo({ changes: { feat: files } }); return GUARD.asksLiteApproval(root, changeDir(root, 'feat')); };
  assert.equal(ask(lite3), true, 'flow 3');
  assert.equal(ask({ '.openspec.yaml': 'schema: devkit-lite\nx-devkit-flow: 2\n' }), false, 'flow 2');
  assert.equal(ask(lite), false, 'unpinned reads as flow 1');
  assert.equal(ask({ '.openspec.yaml': 'schema: devkit-lite\nx-devkit-flow: abc\n' }), false, 'an unreadable pin');
  assert.equal(ask({ '.openspec.yaml': 'schema: devkit-lite\nx-devkit-flow: 9\n' }), false, 'a flow this checkout does not keep');
  assert.equal(ask({ '.openspec.yaml': 'schema: devkit\nx-devkit-flow: 2\n' }), false, 'the full script');
});

test('lite-plan-approval T7 guard: before the approval product code is closed to the main session, tdd-implementer, e2e-tester and a shell redirect', () => {
  for (const [label, files] of [['no approval.md', lite3], ['not approved', { ...lite3, 'approval.md': '# Plan approval: feat\n\n- Status: NEEDS-REVISION\n' }]]) {
    const root = repo({ changes: { feat: files } });
    for (const actor of ['', 'tdd-implementer', 'e2e-tester']) {
      const r = edit(root, 'src/a.ts', actor);
      assert.equal(r.code, 2, `${label}: ${actor || 'main session'}`);
      assert.match(r.err, /change "feat" has no recorded plan approval \(Status: (missing|NEEDS-REVISION)\)\. Product code stays closed until the owner's approval is recorded in openspec\/changes\/feat\/approval\.md\. Run: openspec status --change feat/, label);
    }
    assert.equal(edit(root, 'e2e/a.spec.ts', 'e2e-tester').code, 2, `${label}: a test file too`);
    assert.equal(bash(root, "cat > src/a.js <<'EOF'\nx\nEOF").code, 2, `${label}: a shell redirect`);
    assert.equal(edit(root, 'openspec/changes/feat/tasks.md').code, 0, `${label}: planning stays open`);
    assert.equal(edit(root, 'docs/adr/0001-x.md', 'adr-author').code, 0, `${label}: the adr-author's record stays allowed`);
  }
});

test('lite-plan-approval T7 guard: after the approval the main session, tdd-implementer and e2e-tester write code', () => {
  const root = repo({ changes: { feat: liteApproved } });
  for (const actor of ['', 'tdd-implementer', 'e2e-tester']) assert.equal(edit(root, 'src/a.ts', actor).code, 0, actor || 'main session');
  assert.equal(bash(root, "cat > src/a.js <<'EOF'\nx\nEOF").code, 0, 'a shell redirect');
});

// lite-plan-approval-loose-ends AC-4: the guard reads only the Status of a flow 3 lite approval.md.
// Invariant: on a flow 3 `devkit-lite` change the guard reads only `- Status: APPROVED` from `approval.md` (ADR 0052 decision 2); a `- Plan:` that is not the plan digest, or none, is the loop's and the checkers' to read (decision 3), so it does not close code.
// Layer: the guard (`liteApprovalViolation`, `violationFor`). Suite: guard. Pins existing behaviour, so it has no red half.
test('lite-plan-approval-loose-ends AC-4 guard: an APPROVED approval with a stale or no Plan line keeps code open', () => {
  const approved = (plan) => ({ ...lite3, 'approval.md': `# Plan approval: feat\n\n- Status: APPROVED\n${plan}- Date: 2026-12-06\n` });
  for (const [label, files] of [['a stale Plan digest', approved('- Plan: sha256:ffffffffffff\n')], ['no Plan line', approved('')]]) {
    const root = repo({ changes: { feat: files } });
    for (const actor of ['', 'tdd-implementer', 'e2e-tester']) assert.equal(edit(root, 'src/a.ts', actor).code, 0, `${label}: ${actor || 'main session'}`);
    assert.equal(bash(root, "cat > src/a.js <<'EOF'\nx\nEOF").code, 0, `${label}: a shell redirect`);
  }
});

test('lite-plan-approval T7 guard: flow 1 or 2, an unpinned change and an unreadable pin keep code open', () => {
  for (const [label, yaml] of [
    ['flow 2', 'schema: devkit-lite\nskip_specs: true\nx-devkit-flow: 2\n'], ['flow 1', 'schema: devkit-lite\nskip_specs: true\nx-devkit-flow: 1\n'],
    ['unpinned', 'schema: devkit-lite\nskip_specs: true\n'], ['an unreadable pin', 'schema: devkit-lite\nskip_specs: true\nx-devkit-flow: abc\n'],
  ]) {
    const root = repo({ changes: { feat: { '.openspec.yaml': yaml } } });
    for (const actor of ['', 'tdd-implementer']) assert.equal(edit(root, 'src/a.ts', actor).code, 0, `${label}: ${actor || 'main session'}`);
  }
});

// Invariant: on a flow 3 devkit-lite change a write to a product test file is refused to the main session, every agent and a shell redirect until approval.md says - Status: APPROVED (ADR 0052 decision 2), and allowed after it; the change's own folder and the adr-author's record stay open before it.
// Layer: the guard (classify, violationFor, liteApprovalViolation) through its edit and bash modes. Suite: guard. Pins existing behaviour, so its red half is the scratch mutation of the plan's task 1.2.
const TEST_PATHS = ['plugins/x/flow-check.test.mjs', 'src/a.spec.ts', 'e2e/a.spec.ts', 'tests/a.py'];
const BEFORE = [
  { label: 'no approval.md', status: 'missing', files: lite3 },
  { label: 'Status NEEDS-REVISION', status: 'NEEDS-REVISION', files: { ...lite3, 'approval.md': '# Plan approval: feat\n\n- Status: NEEDS-REVISION\n' } },
];
const WRITERS = [
  { label: 'the main session', write: (root, path) => edit(root, path, '') },
  { label: 'tdd-implementer', write: (root, path) => edit(root, path, 'tdd-implementer') },
  { label: 'e2e-tester', write: (root, path) => edit(root, path, 'e2e-tester') },
  { label: 'a shell redirect', write: (root, path) => bash(root, `cat > ${path} <<'EOF'\nx\nEOF`) },
];

for (const { label, status, files } of BEFORE) {
  for (const { label: who, write } of WRITERS) {
    test(`guard-test-write-before-approval AC-1 guard: ${label} refuses a test file written by ${who}`, () => {
      const root = repo({ changes: { feat: files } });
      const refusal = new RegExp(`change "feat" has no recorded plan approval \\(Status: ${status}\\)\\. Product code stays closed until the owner's approval is recorded in openspec/changes/feat/approval\\.md\\. Run: openspec status --change feat`);
      for (const path of TEST_PATHS) {
        const r = write(root, path);
        assert.equal(r.code, 2, `${label}: ${who}: ${path}`);
        assert.match(r.err, refusal, `${label}: ${who}: ${path}`);
      }
    });
  }
}

for (const { label: who, write } of WRITERS) {
  test(`guard-test-write-before-approval AC-2 guard: after APPROVED a test file written by ${who} is allowed`, () => {
    const root = repo({ changes: { feat: liteApproved } });
    for (const path of TEST_PATHS) assert.equal(write(root, path).code, 0, `APPROVED: ${who}: ${path}`);
  });
}

test('guard-test-write-before-approval AC-3 guard: before the approval the change\'s own folder stays allowed', () => {
  for (const { label, files } of BEFORE) {
    const root = repo({ changes: { feat: files } });
    assert.equal(edit(root, 'openspec/changes/feat/tasks.md', '').code, 0, `${label}: the main session`);
  }
});

test('guard-test-write-before-approval AC-3 guard: before the approval the adr-author\'s record stays allowed', () => {
  for (const { label, files } of BEFORE) {
    const root = repo({ changes: { feat: files } });
    assert.equal(edit(root, 'docs/adr/0001-x.md', 'adr-author').code, 0, `${label}: adr-author`);
  }
});

// ---------------------------------------------------------------- guard-no-active-change-sibling-worktree: a checkout with no change looks at its siblings
// Invariant (AC-1 to AC-4): in an opted-in checkout with no active change, a write to product code, a test file included, is refused while a sibling worktree's single
// `devkit-lite` flow 3 change has no APPROVED approval.md, and allowed after it; no sibling, a sibling with another schema or flow, with no change or with several, a planning path and
// the adr-author's decision record stay allowed. Layer: the guard (`siblingApprovalViolation` through guardEdit, judgeTarget and the patch branch). Suite: guard.
const SIB = 'guard-no-active-change-sibling-worktree';
// `other` has no change folder (only the tracked archive folder); `wt` holds `changes` (name -> files); `extra` is files put in `other`.
function siblingWorld({ changes = { feat: lite3 }, config = 'schema: devkit-lite\n', sibling = true, extra = {} } = {}) {
  const main = gitRepo({ config, files: { 'openspec/changes/archive/.gitkeep': '' } });
  const other = join(main, '.claude', 'worktrees', 'other');
  gitIn(main, 'worktree', 'add', '-q', other, '-b', 'other');
  const wt = join(main, '.claude', 'worktrees', 'feat');
  if (sibling) gitIn(main, 'worktree', 'add', '-q', wt, '-b', 'feat');
  if (sibling) for (const [name, files] of Object.entries(changes)) put(wt, Object.fromEntries(Object.entries(files).map(([f, b]) => [`openspec/changes/${name}/${f}`, b])));
  put(other, extra);
  return { main, wt, other };
}
const SIB_PATHS = ['src/a.ts', 'plugins/x/flow-check.test.mjs'];
const SIB_STATES = [
  ['no approval.md', 'missing', lite3],
  ['NEEDS-REVISION', 'NEEDS-REVISION', { ...lite3, 'approval.md': '# Plan approval: feat\n\n- Status: NEEDS-REVISION\n' }],
];
const SIB_WRITERS = [['the main session', ''], ['tdd-implementer', 'tdd-implementer'], ['e2e-tester', 'e2e-tester']];
const sibRefusal = (status) => new RegExp(`change "feat" has no recorded plan approval \\(Status: ${status}\\)\\. Product code stays closed until the owner's approval is recorded in openspec/changes/feat/approval\\.md\\. Run: openspec status --change feat[^\\n]* in the sibling worktree \\S*/feat\\b`);

for (const [state, status, files] of SIB_STATES) {
  for (const [who, a] of SIB_WRITERS) {
    test(`${SIB} AC-1 refused: ${state}, written by ${who}`, () => {
      const { other } = siblingWorld({ changes: { feat: files } });
      for (const path of SIB_PATHS) {
        const r = editAt(other, join(other, path), a);
        assert.equal(r.code, 2, `${who}: ${path}`);
        assert.match(r.err, sibRefusal(status), `${who}: ${path}`);
      }
    });
  }
}

test(`${SIB} AC-1 refused: a shell redirect`, () => {
  const { other } = siblingWorld();
  for (const path of SIB_PATHS) {
    const r = bashAt(other, `cat > ${join(other, path)} <<'EOF'\nx\nEOF`);
    assert.equal(r.code, 2, path);
    assert.match(r.err, sibRefusal('missing'), path);
  }
});

test(`${SIB} AC-1 refused: an unreadable patch`, () => {
  const { other } = siblingWorld();
  const r = bashAt(other, 'patch -p1 < missing.diff');
  assert.equal(r.code, 2);
  assert.match(r.err, /patch: the guard cannot read the files this patch writes/);
  assert.match(r.err, sibRefusal('missing'));
});

test(`${SIB} AC-2 allowed after approval`, () => {
  const { wt, other } = siblingWorld();
  put(wt, { 'openspec/changes/feat/approval.md': liteApproved['approval.md'] });
  for (const [who, a] of SIB_WRITERS) {
    for (const path of SIB_PATHS) assert.equal(editAt(other, join(other, path), a).code, 0, `${who}: ${path}`);
  }
  assert.equal(bashAt(other, `cat > ${join(other, 'src/a.ts')} <<'EOF'\nx\nEOF`).code, 0, 'a shell redirect');
});

test(`${SIB} AC-3 allowed: no sibling`, () => {
  const { other } = siblingWorld({ sibling: false });
  assert.equal(editAt(other, join(other, 'src/a.ts')).code, 0);
});

test(`${SIB} AC-3 allowed: a devkit sibling`, () => {
  const { other } = siblingWorld({ changes: { feat: devkit } });
  assert.equal(editAt(other, join(other, 'src/a.ts')).code, 0);
});

test(`${SIB} AC-3 allowed: a sibling with no change`, () => {
  const { other } = siblingWorld({ changes: {} });
  assert.equal(editAt(other, join(other, 'src/a.ts')).code, 0);
});

test(`${SIB} AC-3 allowed: a sibling on flow 2`, () => {
  const { other } = siblingWorld({ changes: { feat: { '.openspec.yaml': 'schema: devkit-lite\nskip_specs: true\nx-devkit-flow: 2\n' } } });
  assert.equal(editAt(other, join(other, 'src/a.ts')).code, 0);
});

test(`${SIB} AC-3 allowed: a sibling with two changes`, () => {
  const { other } = siblingWorld({ changes: { alpha: lite3, beta: lite3 } });
  assert.equal(editAt(other, join(other, 'src/a.ts')).code, 0);
});

test(`${SIB} AC-3 allowed: planning paths`, () => {
  const { other } = siblingWorld();
  assert.equal(editAt(other, join(other, 'openspec/changes/x/tasks.md')).code, 0);
  assert.equal(editAt(other, join(other, '.claude/x.md')).code, 0);
});

test(`${SIB} AC-3 allowed: the adr-author's record`, () => {
  const { other } = siblingWorld();
  assert.equal(editAt(other, join(other, 'docs/adr/0001-x.md'), 'adr-author').code, 0);
});

test(`${SIB} AC-3 allowed: own change approved beside an unapproved sibling`, () => {
  const { other } = siblingWorld({ extra: { 'openspec/changes/mine/.openspec.yaml': lite3['.openspec.yaml'], 'openspec/changes/mine/approval.md': liteApproved['approval.md'] } });
  assert.equal(editAt(other, join(other, 'src/a.ts')).code, 0);
});

test(`${SIB} AC-4 siblingApprovalViolation is exported and refuses code`, () => {
  assert.equal(typeof GUARD.siblingApprovalViolation, 'function');
  const { other } = siblingWorld();
  assert.match(GUARD.siblingApprovalViolation(other, { kind: 'code' }, '', 'src/a.ts'), sibRefusal('missing'));
});

test(`${SIB} AC-4 siblingApprovalViolation returns null for a path outside code`, () => {
  assert.equal(typeof GUARD.siblingApprovalViolation, 'function');
  const { other } = siblingWorld();
  assert.equal(GUARD.siblingApprovalViolation(other, { kind: 'planning' }, '', 'openspec/x.md'), null);
});

// Invariant: a destination is a path the command itself writes. Layer: `bashWrites` of guard.mjs. Suite: guard.
describe('guard-other-modes-crash AC-1 shell destinations', () => {
  const SUFFIXES = [' 2>/dev/null', ' 2>&1', ' | cat', ' &', ' # copy it', ' \\\n'];
  const commandsInto = (dest) => [`cp a.txt ${dest}`, `sed -i '' 's/a/b/' ${dest}`].flatMap((command) => SUFFIXES.map((suffix) => command + suffix));

  test('guard-other-modes-crash AC-1 bashWrites: shell syntax after a destination is no destination', () => {
    for (const command of commandsInto('/x/body.md')) assert.deepEqual(bashWrites(command, '/r'), ['/x/body.md'], command);
  });

  test('guard-other-modes-crash AC-1 bashWrites: an escaped & and a # inside a word stay in the destination', () => {
    assert.deepEqual(bashWrites('cp a b#c', '/r'), ['/r/b#c']);
    assert.deepEqual(bashWrites('touch a\\&b', '/r'), ['/r/a\\&b']);
  });

  test('guard-other-modes-crash AC-1 bashWrites: a comment or a here-document line ending in a backslash does not swallow the next command', () => {
    assert.deepEqual(bashWrites('cp a b # note \\\ncp c src/d.js', '/r'), ['/r/b', '/r/src/d.js']);
    assert.deepEqual(bashWrites("cat > a.md <<'EOF'\nbody \\\nEOF\ncp c src/d.js", '/r'), ['/r/a.md', '/r/src/d.js']);
  });

  test('guard-other-modes-crash AC-1 bashWrites: a pipe, an & or a # inside a substitution or an expansion ends no word', () => {
    for (const command of [
      'cp $(ls | head -1) src/a.ts',
      'cp $(a 2>&1 & b) src/a.ts',
      'cp `ls | head -1` src/a.ts',
      'cp <(ls | head -1) src/a.ts',
      'cp >(cat | wc) src/a.ts',
      'cp $(cat <(ls | head)) src/a.ts',
      'mv $((1|2)) src/a.ts',
      'cp ${x:-a|b} src/a.ts',
      'cp `a # b` src/a.ts',
    ]) assert.deepEqual(bashWrites(command, '/r'), ['/r/src/a.ts'], command);
    assert.deepEqual(bashWrites('cp $(ls | head -1) /x/body.md | cat', '/r'), ['/x/body.md', '/r/cat'], 'a | after the group still ends the words, and the base also gives its last word');
  });

  test('guard-other-modes-crash AC-1 hook: each command into an outside file passes and into src/a.ts is refused', () => {
    const { other } = siblingWorld();
    const out = tmpFolder('devkit-out-');
    for (const command of commandsInto(join(out, 'body.md'))) {
      const r = bashAt(other, command);
      assert.equal(r.code, 0, `${command}: ${r.err}`);
    }
    for (const command of commandsInto(join(other, 'src', 'a.ts'))) {
      const r = bashAt(other, command);
      assert.equal(r.code, 2, `${command}: ${r.err}`);
      assert.match(r.err, sibRefusal('missing'), command);
    }
  });

  test('guard-other-modes-crash AC-1 bashWrites: a command with a backslash escape is judged by the base\'s destination too', () => {
    for (const command of [
      'cp a\\ #1 src/a.ts',
      'cp \\`x src/a.ts',
      'cp \\${x src/a.ts',
      'cp a\\`b src/a.ts',
      'cp a\\$( src/a.ts',
    ]) assert.ok(bashWrites(command, '/r').includes('/r/src/a.ts'), command);
    const negative = 'cp a.txt /x/body.md 2>/dev/null';
    assert.deepEqual(bashWrites(negative, '/r'), ['/x/body.md'], negative);
  });

  test('guard-other-modes-crash AC-1 bashWrites: a command with a substitution or an expansion is judged by the base\'s destination too', () => {
    for (const command of [
      'cp ${f%(*} src/a.ts',
      'cp ${x//(/_} src/a.ts',
      'cp `x src/a.ts',
      'cp $(x src/a.ts',
    ]) assert.ok(bashWrites(command, '/r').includes('/r/src/a.ts'), command);
    const negative = 'cp a.txt /x/body.md | cat';
    assert.deepEqual(bashWrites(negative, '/r'), ['/x/body.md'], negative);
  });

  test('guard-other-modes-crash AC-1 bashWrites: a single-quoted string holding a double quote is judged by the base\'s destination too', () => {
    const command = `cp "a'b" 'c' "d # e" src/a.ts`;
    assert.ok(bashWrites(command, '/r').includes('/r/src/a.ts'), command);
    const negative = `sed -i '' 's/a/b/' /x/body.md 2>/dev/null`;
    assert.deepEqual(bashWrites(negative, '/r'), ['/x/body.md'], negative);
  });

  test('guard-other-modes-crash AC-1 bashWrites: a double-quoted string holding a substitution is judged by the base\'s destination too', () => {
    const command = 'cp "$(a "x | y")" src/a.ts';
    assert.ok(bashWrites(command, '/r').includes('/r/src/a.ts'), command);
    const negative = 'cp "$SCRATCH"/a.js /x/body.md 2>/dev/null';
    assert.deepEqual(bashWrites(negative, '/r'), ['/x/body.md'], negative);
  });

  test('guard-other-modes-crash AC-1 bashWrites: a continued line is joined to the next with nothing between', () => {
    for (const [command, written] of [
      ['cp x /w/src\\\n/a.ts', ['/w/src/a.ts']],
      ['cp a.txt \\\n/x/body.md', ['/x/body.md']],
    ]) assert.deepEqual(bashWrites(command, '/r'), written, command);
  });

  test('guard-other-modes-crash AC-1 bashWrites: a line ending in an escaped backslash does not continue', () => {
    const escaped = 'echo a\\\\\ncp x src/a.ts';
    assert.ok(bashWrites(escaped, '/r').includes('/r/src/a.ts'), escaped);
    const negative = 'echo a\\\ncp x src/a.ts';
    assert.deepEqual(bashWrites(negative, '/r'), [], negative);
  });

  test('guard-other-modes-crash AC-1 bashWrites: a command after a pipe or an & is read as a command of its own', () => {
    for (const [command, written] of [
      ['touch a & touch src/x.ts', ['/r/a', '/r/src/x.ts']],
      ['cp a b & cp c src/d.js', ['/r/b', '/r/src/d.js']],
      ['cp a b | cp c src/d.js', ['/r/b', '/r/src/d.js']],
      ['cp a b |& cp c src/d.js', ['/r/b', '/r/src/d.js']],
    ]) assert.deepEqual(bashWrites(command, '/r'), written, command);
    for (const [command, junk] of [
      ['cp a /x/b &>src/x.ts', '/r/&>src/x.ts'],
      ['cp a /x/b >|src/x.ts', '/r/>|src/x.ts'],
      ['cp a /x/b >&src/x.ts', '/r/>&src/x.ts'],
    ]) {
      const written = bashWrites(command, '/r');
      assert.ok(written.includes('/x/b') && written.includes(junk), command);
    }
    // The accepted narrowing: the last word after a pipe or an & belongs to that command, not to the `cp` before it.
    for (const [command, written] of [
      ['cp a b | cat src/x.ts', ['/r/b']],
      ['cp a b & sudo cp c src/d.js', ['/r/b']],
    ]) assert.deepEqual(bashWrites(command, '/r'), written, command);
    const negative = 'cp a.txt /x/body.md 2>&1 | cat &';
    assert.deepEqual(bashWrites(negative, '/r'), ['/x/body.md'], negative);
  });
});

// Invariant: the refusal of the sibling rule says which path it judged. Layer: `siblingApprovalViolation`. Suite: guard.
describe('guard-other-modes-crash AC-2 the sibling reason', () => {
  test('guard-other-modes-crash AC-2 the refusal names the judged path, for an edit, a shell write and an unreadable patch', () => {
    const { other } = siblingWorld();
    for (const [what, r, judged] of [
      ['an edit', editAt(other, join(other, 'src', 'a.ts')), 'src/a.ts'],
      ['a shell write', bashAt(other, 'echo x > src/a.ts'), 'src/a.ts'],
      ['an unreadable patch', bashAt(other, 'patch -p1 < missing.diff'), 'the files this patch writes'],
    ]) {
      assert.equal(r.code, 2, `${what}: ${r.err}`);
      assert.match(r.err, sibRefusal('missing'), what);
      assert.ok(r.err.includes(` Judged: ${judged}.`), `${what}: ${r.err}`);
    }
  });
});

// Invariant: a checkout archiving its own change is not held by another change's plan, and no other branch is exempt.
// Layer: `siblingApprovalViolation`. Suite: guard.
describe('guard-other-modes-crash AC-3 an archive branch', () => {
  const ARCHIVED_OLD = { 'openspec/changes/archive/2026-01-01-old/proposal.md': '# old\n' };
  const onBranch = (branch, extra) => {
    const { other } = siblingWorld({ extra });
    gitIn(other, 'switch', '-c', branch);
    return other;
  };
  const writes = (other) => [['an edit', editAt(other, join(other, 'src', 'a.ts'))], ['a shell write', bashAt(other, 'echo x > src/a.ts')]];
  const refusedWrites = (other, label) => {
    for (const [what, r] of writes(other)) {
      assert.equal(r.code, 2, `${label}, ${what}: ${r.err}`);
      assert.match(r.err, sibRefusal('missing'), `${label}, ${what}`);
    }
  };

  test('guard-other-modes-crash AC-3 on chore/archive-old with old archived an edit and a shell write of src/a.ts pass', () => {
    for (const [what, r] of writes(onBranch('chore/archive-old', ARCHIVED_OLD))) assert.equal(r.code, 0, `${what}: ${r.err}`);
  });

  test('guard-other-modes-crash AC-3 on chore/archive-old with no old archived the write is refused', () => {
    refusedWrites(onBranch('chore/archive-old', {}), 'chore/archive-old');
  });

  test('guard-other-modes-crash AC-3 on other and on wip/chore/archive-old with old archived the write is refused', () => {
    refusedWrites(siblingWorld({ extra: ARCHIVED_OLD }).other, 'other');
    refusedWrites(onBranch('wip/chore/archive-old', ARCHIVED_OLD), 'wip/chore/archive-old');
  });

  test(`guard-other-modes-crash AC-3 siblingApprovalViolation reads the checkout's own git branch, not DEVKIT_BRANCH`, () => {
    const onOther = siblingWorld({ extra: ARCHIVED_OLD }).other;
    const onArchive = onBranch('chore/archive-old', ARCHIVED_OLD);
    const saved = process.env.DEVKIT_BRANCH;
    try {
      process.env.DEVKIT_BRANCH = 'chore/archive-old';
      assert.match(GUARD.siblingApprovalViolation(onOther, { kind: 'code' }, '', 'src/a.ts'), sibRefusal('missing'), 'on other, DEVKIT_BRANCH chore/archive-old');
      process.env.DEVKIT_BRANCH = 'other';
      assert.equal(GUARD.siblingApprovalViolation(onArchive, { kind: 'code' }, '', 'src/a.ts'), null, 'on chore/archive-old, DEVKIT_BRANCH other');
    } finally {
      if (saved === undefined) delete process.env.DEVKIT_BRANCH;
      else process.env.DEVKIT_BRANCH = saved;
    }
  });

  test(`guard-other-modes-crash AC-3 siblingApprovalViolation on chore/archive-old with old active and not archived refuses`, () => {
    const active = onBranch('chore/archive-old', { 'openspec/changes/old/proposal.md': '# old\n' });
    assert.match(GUARD.siblingApprovalViolation(active, { kind: 'code' }, '', 'src/a.ts'), sibRefusal('missing'), 'old active');
    const archived = onBranch('chore/archive-old', ARCHIVED_OLD);
    assert.equal(GUARD.siblingApprovalViolation(archived, { kind: 'code' }, '', 'src/a.ts'), null, 'old archived');
  });
});

// train-pr-typed-and-roadmap-line: the owner's roadmap-line pull request (a head that differs from the base only by roadmap files) is judged by that, not by the active changes' reviews.
// Invariant: the head's changed files are all `isRoadmapFile`; an empty diff, any other file, an unreadable comparison or a head that does not exist keep today's judgement. Layer: guard hook, `gh pr create`.
function roadmapBranchWith(root, name, files, { origin = true } = {}) {
  if (origin) gitIn(root, 'update-ref', 'refs/remotes/origin/main', 'main');
  gitIn(root, 'switch', '-c', name);
  if (Object.keys(files).length) { put(root, files); commitAll(root, `branch ${name}`); }
  gitIn(root, 'switch', 'main');
}
const ROADMAP_PR = (head) => `gh pr create --base main --head ${head} --title t --body b`;
const SEVERAL = /several active OpenSpec changes \(item-g, item-k\)/;

test('roadmap line pr: a head that changes only roadmap files opens its pull request with two, one or no active change', () => {
  for (const [label, changes] of Object.entries(activeSets)) {
    const root = projectOf(changes);
    roadmapBranchWith(root, 'roadmap-line', { 'openspec/roadmaps/coordinator.md': '# r\n', 'openspec/roadmap.md': '# r2\n' });
    assert.equal(prAs(root, ROADMAP_PR('roadmap-line')).code, 0, `${label} active`);
  }
});

test('roadmap line pr: the head from -H, --head= and <owner>:<branch> is judged by its files too', () => {
  const root = projectOf(activeSets.two);
  roadmapBranchWith(root, 'roadmap-line', { 'openspec/roadmaps/coordinator.md': '# r\n' });
  for (const flag of ['-H roadmap-line', '--head=roadmap-line', '--head me:roadmap-line']) {
    assert.equal(prAs(root, `gh pr create --base main ${flag} --title t --body b`).code, 0, flag);
  }
});

test('roadmap line pr: one file outside the roadmap files keeps the several-changes refusal and, with one active change, the review refusal', () => {
  const two = projectOf(activeSets.two);
  roadmapBranchWith(two, 'mixed', { 'openspec/roadmaps/coordinator.md': '# r\n', 'README.md': 'x\n' });
  const r = prAs(two, ROADMAP_PR('mixed'));
  assert.equal(r.code, 2);
  assert.match(r.err, SEVERAL);
  const one = projectOf(activeSets.one);
  roadmapBranchWith(one, 'mixed', { 'openspec/roadmaps/coordinator.md': '# r\n', 'README.md': 'x\n' });
  const o = prAs(one, ROADMAP_PR('mixed'));
  assert.equal(o.code, 2);
  assert.match(o.err, /change "item-g": review not approved/);
});

test('roadmap line pr: a file that only looks like a roadmap file is not one (a nested path, another folder, a non-markdown file)', () => {
  for (const file of ['openspec/roadmaps/sub/x.md', 'docs/roadmap.md', 'openspec/roadmaps/x.txt']) {
    const root = projectOf(activeSets.two);
    roadmapBranchWith(root, 'looks', { [file]: '# r\n' });
    assert.match(prAs(root, ROADMAP_PR('looks')).err, SEVERAL, file);
  }
});

test('roadmap line pr: the diff is taken against the merge base, so a main that moved on after the branch was cut does not count as a change of the head', () => {
  const root = projectOf(activeSets.two);
  roadmapBranchWith(root, 'roadmap-line', { 'openspec/roadmaps/coordinator.md': '# r\n' });
  put(root, { 'README.md': 'moved on\n' });
  commitAll(root, 'main moves on');
  gitIn(root, 'update-ref', 'refs/remotes/origin/main', 'main');
  assert.equal(prAs(root, ROADMAP_PR('roadmap-line')).code, 0);
});

test('roadmap line pr: with no --head the checked-out branch is the head', () => {
  const root = projectOf(activeSets.two);
  roadmapBranchWith(root, 'roadmap-line', { 'openspec/roadmaps/coordinator.md': '# r\n' });
  gitIn(root, 'switch', 'roadmap-line');
  assert.equal(prAs(root, 'gh pr create --base main --title t --body b').code, 0, 'a roadmap-only branch');
  const mixed = projectOf(activeSets.two);
  roadmapBranchWith(mixed, 'mixed', { 'openspec/roadmaps/coordinator.md': '# r\n', 'README.md': 'x\n' });
  gitIn(mixed, 'switch', 'mixed');
  assert.match(prAs(mixed, 'gh pr create --base main --title t --body b').err, SEVERAL, 'a mixed branch');
});

test('roadmap line pr: a file renamed into a roadmap file still counts as a change of its old path', () => {
  const root = projectOf(activeSets.two);
  put(root, { 'notes.md': 'a note long enough to be seen as the same file after a move\n' });
  commitAll(root, 'add a note');
  gitIn(root, 'update-ref', 'refs/remotes/origin/main', 'main');
  gitIn(root, 'switch', '-c', 'moved');
  mkdirSync(join(root, 'openspec/roadmaps'), { recursive: true });
  gitIn(root, 'mv', 'notes.md', 'openspec/roadmaps/coordinator.md');
  commitAll(root, 'move the note into a roadmap');
  gitIn(root, 'switch', 'main');
  assert.match(prAs(root, ROADMAP_PR('moved')).err, SEVERAL);
});

test('roadmap line pr: an empty diff keeps the several-changes refusal', () => {
  const root = projectOf(activeSets.two);
  roadmapBranchWith(root, 'empty', {});
  const r = prAs(root, ROADMAP_PR('empty'));
  assert.equal(r.code, 2);
  assert.match(r.err, SEVERAL);
});

test('roadmap line pr: a comparison that cannot be read (no origin default branch, or a head that does not exist) keeps the several-changes refusal', () => {
  const noOrigin = projectOf(activeSets.two);
  roadmapBranchWith(noOrigin, 'roadmap-line', { 'openspec/roadmaps/coordinator.md': '# r\n' }, { origin: false });
  assert.match(prAs(noOrigin, ROADMAP_PR('roadmap-line')).err, SEVERAL, 'no origin/main');
  const noHead = projectOf(activeSets.two);
  roadmapBranchWith(noHead, 'roadmap-line', { 'openspec/roadmaps/coordinator.md': '# r\n' });
  assert.match(prAs(noHead, ROADMAP_PR('no-such-branch')).err, SEVERAL, 'no such head');
});

// Invariant (merge of origin/main: the roadmap-line rule joined with the item session's train rule, roadmap-run-preopens-sessions D-10): a roadmap-only head that is no train head is judged by its files alone,
// whoever opens it, an item's session included; a `train/<n>` head is judged by the train rule first, even when it changes only roadmap files; a head with another file is refused for an item's session too.
// Layer: guard hook, `gh pr create`. Suite: guard.
test('roadmap line pr: an item\'s session opens a roadmap-only head with two active changes, and a head with one more file keeps the several-changes refusal for it', () => {
  const root = projectOf(activeSets.two);
  roadmapBranchWith(root, 'roadmap-line', { 'openspec/roadmaps/coordinator.md': '# r\n' });
  assert.equal(prAs(root, ROADMAP_PR('roadmap-line'), itemWith(), undefined, 'S-other').code, 0, 'a roadmap-only head');
  const mixed = projectOf(activeSets.two);
  roadmapBranchWith(mixed, 'mixed', { 'openspec/roadmaps/coordinator.md': '# r\n', 'README.md': 'x\n' });
  const r = prAs(mixed, ROADMAP_PR('mixed'), itemWith(), undefined, 'S-other');
  assert.equal(r.code, 2, 'a mixed head');
  assert.match(r.err, SEVERAL);
});

test('roadmap line pr: a train/<n> head that changes only roadmap files is judged by the train rule: refused to an item\'s session, allowed to the holder', () => {
  const root = projectOf(activeSets.two);
  putClaims(root, {}, 'default', trainOf(claimOf()));
  roadmapBranchWith(root, 'train/3', { 'openspec/roadmaps/coordinator.md': '# r\n' });
  const item = prAs(root, TRAIN_PR, itemWith(), undefined, 'S-other');
  assert.equal(item.code, 2, 'an item\'s session');
  assert.match(item.err, TRAIN_REFUSAL);
  assert.equal(prAs(root, TRAIN_PR, lkRun(2)).code, 0, 'the holder');
});

// implementer-hand-off-end D-5. Invariant: FAILURE_LINE reads the word `failure` at the start of a line, whatever sentence follows it, and a `success`
// line with a sentence as no failure. Layer: `subagentRun` of guard.mjs. Suite: guard.
const runEndingIn = (text) => {
  const file = join(tmpFolder('devkit-handoff-end-'), 'agent-1.jsonl');
  const user = { type: 'user', timestamp: '2026-12-05T10:00:00.000Z', message: { role: 'user', content: 'the prompt' } };
  const assistant = { type: 'assistant', timestamp: '2026-12-05T10:00:01.000Z', message: { role: 'assistant', model: 'claude-sonnet-4-5', content: [{ type: 'text', text }] } };
  writeFileSync(file, `${JSON.stringify(user)}\n${JSON.stringify(assistant)}\n`);
  return GUARD.subagentRun(file);
};

test('implementer-hand-off-end AC-4 T5 subagentRun reads a failure line followed by a sentence as a failure', () => {
  const run = runEndingIn('Resolved the conflict.\n\nOutcome: failure — the merge is not committed: the host refused the commit');
  assert.equal(run.failed, true);
});

test('implementer-hand-off-end AC-4 T6 subagentRun reads a success line followed by a sentence as no failure', () => {
  assert.equal(runEndingIn('Done.\n\nOutcome: success — the merge is committed').failed, false);
  assert.equal(runEndingIn('Done.\n\nOutcome: success — no Outcome: failure was needed').failed, false, 'the word mid-line');
});

// tick-leftover-code-removal T2 (AC-1). Invariant: the plugin registers no `UserPromptSubmit` hook, and every hook command names a script that exists in the hooks folder. Layer: hooks.json.
// Suite: guard.
test('tick-leftover-code-removal T2 hooks.json: no UserPromptSubmit hook, and every command names a script of the hooks folder that exists', () => {
  const { hooks } = JSON.parse(readFileSync(join(here, 'hooks.json'), 'utf8'));
  assert.equal('UserPromptSubmit' in hooks, false);
  const commands = Object.values(hooks).flat().flatMap((group) => group.hooks.map((h) => h.command));
  assert.ok(commands.length > 0);
  for (const command of commands) {
    const script = /\$\{CLAUDE_PLUGIN_ROOT\}\/hooks\/([a-z0-9-]+\.mjs)\b/.exec(command)?.[1];
    assert.ok(script, command);
    assert.ok(existsSync(join(here, script)), `${script} exists`);
  }
});
