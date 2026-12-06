// node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs
// push-after-refused-commit: a commit the commit agent refused (the marker devkit-refused/<full sha> in the git common
// directory) holds the loop while it is reachable from the branch judged and from no remote-tracking ref (design D-1 to D-5, D-10).
// `deliver-check.mjs` is read as a namespace, so a missing export fails its own test and not the file's load.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import * as D from './deliver-check.mjs';
import { git, gitRepo, put, commitAll, roundRepo, scenario, runCli } from './test-fixtures.mjs';
import { here, head, s7, devkitRepo, state, open } from './deliver-check-fixtures.mjs';
import { onArchiveBranch } from './deliver-check-archive-fixtures.mjs';
import { twoState, SUPPORT } from './delivery-models-fixtures.mjs';
import { fakeGitFile, spawnNodeSync } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const LINES = ['Co-Authored-By: First <first@example.invalid>', 'Co-Authored-By: Second <second@example.invalid>'];
const markerDir = (root) => join(git(root, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'devkit-refused');
// What the commit agent leaves for the commit `sha`; returns the marker's path.
function mark(root, sha, content = `${LINES.join('\n')}\n`) {
  mkdirSync(markerDir(root), { recursive: true });
  const path = join(markerDir(root), sha);
  writeFileSync(path, content);
  return path;
}
const commit = (root, name) => { put(root, { [`${name}.txt`]: `${name}\n` }); return commitAll(root, name); };
const pushed = (root, branch) => git(root, 'update-ref', `refs/remotes/origin/${branch}`, 'HEAD');
// `feat` with its start on origin/feat and nothing above it.
function featRepo() {
  const root = gitRepo();
  git(root, 'switch', '-q', '-c', 'feat');
  pushed(root, 'feat');
  return root;
}
// A change on ship/feat whose head is a commit no remote-tracking ref holds.
function unpushedChange() {
  const t = devkitRepo();
  git(t.root, 'update-ref', 'refs/remotes/origin/main', 'main');
  const sha = commit(t.root, 'work');
  return { ...t, sha };
}
const REFUSED = [{ sha: `a1b2c3d${'0'.repeat(33)}`, lines: LINES }, { sha: `e4f5a6b${'1'.repeat(33)}`, lines: [] }];

test('push-after-refused-commit T1 refusedCommits gives the marked unpushed commits with their lines, an empty or unreadable marker still holds, and a folder that cannot be listed throws', () => {
  const root = featRepo();
  const sha = commit(root, 'one');
  mark(root, sha, `${LINES[0]}  \n\n${LINES[1]}\n`);
  assert.deepEqual(D.refusedCommits(root), [{ sha, lines: LINES }]);
  mark(root, sha, '');
  assert.deepEqual(D.refusedCommits(root), [{ sha, lines: [] }], 'an empty marker holds');
  rmSync(join(markerDir(root), sha));
  mkdirSync(join(markerDir(root), sha));
  assert.deepEqual(D.refusedCommits(root), [{ sha, lines: [] }], 'a marker that cannot be read holds');

  rmSync(markerDir(root), { recursive: true });
  assert.deepEqual(D.refusedCommits(root), [], 'no folder');
  mkdirSync(markerDir(root));
  assert.deepEqual(D.refusedCommits(root), [], 'an empty folder');
  mark(root, 'abc');
  mark(root, sha.slice(0, 39));
  assert.deepEqual(D.refusedCommits(root), [], 'a name that is not a full sha');

  rmSync(markerDir(root), { recursive: true });
  writeFileSync(markerDir(root), 'a plain file\n');
  assert.throws(() => D.refusedCommits(root), (error) => error.message === `cannot read the refusal markers in ${markerDir(root)}: ENOTDIR`);
});

test('push-after-refused-commit T2 a marker of a commit a remote-tracking ref holds is ignored', () => {
  const root = featRepo();
  mark(root, commit(root, 'one'));
  pushed(root, 'feat');
  assert.deepEqual(D.refusedCommits(root), []);
});

test('push-after-refused-commit T3 a marker of a commit rewritten away is ignored', () => {
  const root = featRepo();
  mark(root, commit(root, 'one'));
  git(root, 'reset', '-q', '--hard', 'HEAD~1');
  assert.deepEqual(D.refusedCommits(root), []);
});

test('push-after-refused-commit T4 a marker of a commit on another branch is ignored', () => {
  const root = featRepo();
  git(root, 'switch', '-q', '-c', 'other');
  mark(root, commit(root, 'elsewhere'));
  git(root, 'switch', '-q', 'feat');
  assert.deepEqual(D.refusedCommits(root), []);
});

test('push-after-refused-commit T5 a linked worktree reads the common directory, a named ref is judged too, and two refused commits come oldest first', () => {
  const t = roundRepo({ roadmap: '# Roadmap\n' });
  const wt = t.addWt('feat');
  const first = commit(wt, 'one');
  mark(t.main, first, `${LINES[0]}\n`);
  assert.deepEqual(D.refusedCommits(wt), [{ sha: first, lines: [LINES[0]] }]);

  const support = t.addWt('feat-develop');
  const aside = commit(support, 'aside');
  mark(support, aside, `${LINES[1]}\n`);
  assert.deepEqual(D.refusedCommits(wt).map((c) => c.sha), [first], 'HEAD alone');
  assert.deepEqual(D.refusedCommits(wt, ['refs/heads/feat-develop']), [{ sha: aside, lines: [LINES[1]] }]);
  assert.deepEqual(D.refusedCommits(wt, ['refs/heads/no-such-branch']), [], 'a ref that does not resolve');

  const second = commit(wt, 'two');
  mark(wt, second);
  assert.deepEqual(D.refusedCommits(wt).map((c) => c.sha), [first, second]);
});

test('push-after-refused-commit T6 a refused commit is the first row of nextStep: blocked, with why, the first sha and each commit with its missing lines', () => {
  const states = {
    'disable-auto-merge': { ship: 'merge', pr: { number: 12, url: 'u', state: 'OPEN', autoMerge: true }, items: { 2: open({ stale: ['x'] }) } },
    verify: { items: { 1: open({ evidence: 'stale' }) } },
    review: { items: { 2: open({ stale: ['code-quality-reviewer'] }) } },
  };
  for (const [step, over] of Object.entries(states)) {
    assert.equal(D.nextStep(state(over)).step, step, `${step} without a refused commit`);
    const n = D.nextStep(state({ ...over, refused: REFUSED }));
    assert.deepEqual([n.step, n.why, n.sha], ['blocked', 'refused-commit', REFUSED[0].sha], step);
    assert.deepEqual(n.refused, REFUSED);
    assert.equal(n.reason, `the commit agent refused commit a1b2c3d (missing ${LINES.join('; ')}), e4f5a6b (missing no line recorded), and no remote holds it; nothing is pushed`);
  }
});

test('push-after-refused-commit T7 the archive phase is held: the row comes ahead of open-archive-pr and the archive branch marker is collected', () => {
  const t = onArchiveBranch();
  const before = t.state();
  assert.equal(D.nextStep(before).step, 'open-archive-pr');
  const held = D.nextStep({ ...before, refused: REFUSED });
  assert.deepEqual([held.step, held.why], ['blocked', 'refused-commit']);

  const sha = head(t.root);
  mark(t.root, sha);
  const after = t.state();
  assert.deepEqual(after.refused, [{ sha, lines: LINES }]);
  const n = D.nextStep(after);
  assert.deepEqual([n.step, n.why, n.sha], ['blocked', 'refused-commit', sha]);
});

test('push-after-refused-commit T8 two-prs: an unpushed support branch is not pushed while its commit is refused', () => {
  const unpushed = twoState({}, { support: { ...SUPPORT, pushed: false } });
  assert.equal(D.nextStep(unpushed).step, 'push-support');
  const held = D.nextStep({ ...unpushed, refused: REFUSED });
  assert.deepEqual([held.step, held.why], ['blocked', 'refused-commit']);

  const s = scenario();
  const support = s.addWt('feat-develop', { from: 'feat' });
  const sha = commit(support, 'resolution');
  mark(support, sha);
  const collected = s.state();
  assert.deepEqual(collected.refused, [{ sha, lines: LINES }]);
  assert.equal(D.nextStep(collected).why, 'refused-commit');
});

test('push-after-refused-commit T9 the checker CLI answers blocked for a marked unpushed commit, leaves the marker as it was, and answers as before without it', () => {
  const t = unpushedChange();
  const nextOf = () => JSON.parse(runCli(t, ['feat', '--json']).out).next;
  const before = nextOf();
  const path = mark(t.root, t.sha);
  const bytes = readFileSync(path);
  const held = nextOf();
  assert.deepEqual([held.step, held.why, held.sha], ['blocked', 'refused-commit', t.sha]);
  assert.match(held.reason, new RegExp(`refused commit ${s7(t.sha)} `));
  assert.deepEqual(readFileSync(path), bytes);
  rmSync(path);
  assert.notEqual(before.why, 'refused-commit');
  assert.deepEqual(nextOf(), before);
});

test('push-after-refused-commit T10 the three files consumer CI downloads, copied alone, hold on a refused commit', () => {
  const t = unpushedChange();
  mark(t.root, t.sha);
  const dir = tmpFolder('devkit-downloaded-');
  for (const name of ['deliver-check.mjs', 'guard.mjs', 'merge-setup.mjs']) copyFileSync(join(here, name), join(dir, name));
  const r = spawnNodeSync('node', [join(dir, 'deliver-check.mjs'), 'feat', '--json'], { cwd: t.root, encoding: 'utf8', env: { ...t.env, DEVKIT_HOST: 'cli', CLAUDE_CODE_ENTRYPOINT: '' } });
  assert.doesNotMatch(r.stderr, /ERR_MODULE_NOT_FOUND|Cannot find module/);
  assert.equal(JSON.parse(r.stdout).next.why, 'refused-commit', r.stderr);
});

// Every module a source loads: static and bare imports, dynamic import(), require() and re-exports.
const SPECIFIERS = /^[ \t]*(?:import|export)\s*(?:\*(?:\s*as\s+\w+)?|\{[^}]*\}|\w+(?:\s*,\s*(?:\{[^}]*\}|\*\s*as\s+\w+))?)\s*from\s*['"]([^'"]+)['"]|^[ \t]*import\s*['"]([^'"]+)['"]|\b(?:import|require)\s*\(\s*['"]([^'"]+)['"]/gm;
const foreign = (source) => [...source.matchAll(SPECIFIERS)]
  .map((m) => m[1] ?? m[2] ?? m[3])
  .filter((s) => !s.startsWith('node:') && s !== './guard.mjs' && s !== './merge-setup.mjs');

test('push-after-refused-commit T11 deliver-check.mjs loads only node modules, guard.mjs and merge-setup.mjs', () => {
  const source = readFileSync(join(here, 'deliver-check.mjs'), 'utf8');
  assert.deepEqual(foreign(source), []);
  for (const added of [
    "import x from './conduct-check.mjs';", "export { y } from './conduct-check.mjs';", "export * from './conduct-check.mjs';",
    "import './conduct-check.mjs';", "await import('./conduct-check.mjs');", "require('./conduct-check.mjs');",
  ]) assert.deepEqual(foreign(`${source}\n${added}\n`), ['./conduct-check.mjs'], added);
});

// The agent's side of the contract (D-7, D-8): its text, its two copies and the documents. Invariant: the commit agent is told to leave
// the marker the checker reads, and the session and the flow page say who lifts the hold. Layer: the Markdown. Suite: this file.
const repoFile = (path) => readFileSync(join(here, '..', '..', '..', path), 'utf8');
const AGENT = 'plugins/core/agents/commit-and-pr.md';
const TEMPLATE = 'plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md';
const INSTALLED = '.compozy/agents/commit-and-pr/AGENT.md';
const COMMAND = `d="$(git rev-parse --path-format=absolute --git-common-dir)/devkit-refused" && mkdir -p "$d" && cat > "$d/$(git rev-parse HEAD)" <<'DEVKIT_REFUSED_EOF'`;
const CONFIRM = [
  "   - **Confirm after the commit.** Run `git log -1 --format='%(trailers)'`. When a line the check expected is missing, the commit stays as it is: do not push and do not amend; record the refusal with the command below, run in the directory where you ran `git commit`, writing each missing line on a line of its own between its first line and `DEVKIT_REFUSED_EOF`: it writes the marker `devkit-refused/<full sha>` in the git common directory, which every worktree of the clone shares, and the loop holds the branch while that commit is on no remote. Then stop with `Outcome: refused — trailers missing at <sha>: <line>; <line>` (see Escalate), adding ` (marker not written: <the error>)` when the command fails.",
  '     ```',
  `     ${COMMAND}`,
  '     <the first missing line>',
  '     <the next one>',
  '     DEVKIT_REFUSED_EOF',
  '     ```',
].join('\n');
const ESCALATE = "- **The confirmation after the commit misses a trailer** (a hook rewrote the message): show the sha and each missing line. Don't push, don't amend; the commit stays for the caller to judge. Leave the marker of Method step 3 (`<git common dir>/devkit-refused/<full sha>`): the loop stops on it until the owner rewrites the commit, pushes it or deletes the marker; if it could not be written, say so in the reason.";
const section = (text, title) => text.split(`\n## ${title}`)[1]?.split('\n## ')[0] ?? '';

test('push-after-refused-commit T12 the commit agent\'s step 3 gives the command that writes the marker, and Escalate names the marker', () => {
  const text = repoFile(AGENT);
  const method = section(text, 'Method');
  assert.ok(method.includes(CONFIRM), 'the bullet and its command, exactly');
  for (const held of ['--path-format=absolute --git-common-dir', 'git rev-parse HEAD', 'DEVKIT_REFUSED_EOF', '(marker not written: <the error>)', 'do not push and do not amend']) {
    assert.ok(method.includes(held), held);
  }
  assert.ok(section(text, 'Escalate').includes(ESCALATE));
});

test('push-after-refused-commit T13 the agent\'s two copies hold the same step 3, and the manifest holds the digest of the installed one', () => {
  for (const path of [TEMPLATE, INSTALLED]) assert.ok(repoFile(path).includes(CONFIRM), path);
  const digest = createHash('sha256').update(readFileSync(join(here, '..', '..', '..', INSTALLED))).digest('hex');
  assert.equal(JSON.parse(repoFile('.compozy/kit-manifest.json')).files['agents/commit-and-pr/AGENT.md'], `sha256:${digest}`);
});

// The flow page's closing citation of the record, in its slug form or its numbered one.
const CITED = / \(ADR (?:\[push-after-refused-commit\]|\d{4})\)\.$/;

test('push-after-refused-commit T14 ship-change stops on the refused commit, and the flow page says what holds it and who lifts the hold', () => {
  const stops = section(repoFile('plugins/openspec/skills/ship-change/SKILL.md'), 'Stops');
  assert.ok(stops.includes("\n- `next.step` is a `stop-*` or `blocked`;\n- `next.step` is `blocked` with `next.why` `refused-commit` (a commit `devkit-core:commit-and-pr` refused, on no remote): name the commit (`next.sha`), and never amend, reset or push it, nor delete its marker under `<git common dir>/devkit-refused/`: only the owner lifts the hold;\n"));
  const flow = repoFile('docs/openspec-flow.md');
  // The record carries its slug on the branch and a number after the train joins it: both texts are held on both heads.
  for (const text of [flow, D.rewriteCitations(flow, 'push-after-refused-commit', '9999', 'docs/openspec-flow.md')]) {
    const attribution = text.split('\n').find((l) => l.startsWith('**Attribution.**'));
    assert.match(attribution, CITED);
    assert.ok(attribution.replace(CITED, '').endsWith('a call that finds a line missing after its own commit pushes nothing and amends nothing. That call also writes the marker `<git common dir>/devkit-refused/<full sha>`, one missing line per line; while that commit is reachable from the branch the loop judges and from no remote-tracking ref, `deliver-check` answers `blocked` with `why` `refused-commit` ahead of every other step and `/devkit change` ends the run blocked naming the commit. The loop never amends, resets or deletes the marker: the owner rewrites the commit, pushes it by hand or deletes the marker'));
  }
});

test('push-after-refused-commit T15 the folder the agent\'s command names is the one the checker reads', () => {
  const named = /\)\/([^/"\s]+)" && mkdir -p/.exec(repoFile(AGENT))?.[1];
  assert.equal(named, D.REFUSED_DIR);
});
