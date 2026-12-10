// node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs
// push-after-refused-commit: a commit the commit agent refused (the marker devkit-refused/<full sha> in the git common
// directory) holds the loop while it is reachable from the branch judged and from no remote-tracking ref (design D-1 to D-5, D-10).
// `deliver-check.mjs` is read as a namespace, so a missing export fails its own test and not the file's load.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import * as D from './deliver-check.mjs';
import { git, gitRepo, put, commitAll, roundRepo, scenario, runCli, shipRepo, archiving } from './test-fixtures.mjs';
import { here, head, s7, devkitRepo, state, open, mergeReady, prJson, PR_BODY, driveToReady, PR_FIELDS, MERGE_FIELDS } from './deliver-check-fixtures.mjs';
import { onArchiveBranch } from './deliver-check-archive-fixtures.mjs';
import { twoState, SUPPORT, TEST_PR } from './delivery-models-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, realGit } from '../../../scripts/git-fake.mjs';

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
// The fallback folder of the working tree `root`: where the commit agent writes the marker of `sha` when the common directory's
// cannot be written (refused-marker-unwritable); returns the marker's path.
const fallbackDir = (root) => join(git(root, 'rev-parse', '--show-toplevel'), '.claude', 'devkit-refused');
function fallback(root, sha, content = `${LINES.join('\n')}\n`) {
  mkdirSync(fallbackDir(root), { recursive: true });
  const path = join(fallbackDir(root), sha);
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
const NAMED = `a1b2c3d (missing ${LINES.join('; ')}), e4f5a6b (missing no line recorded)`;
const HELD_REASON = `the commit agent refused commit ${NAMED}, and no remote holds it; nothing is pushed`;
const OFF_REASON = (number) => `auto-merge is on for PR #${number} while the commit agent's refused commit ${NAMED} is held; turn it off so GitHub merges nothing until the owner settles that commit`;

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

test('push-after-refused-commit T6 a refused commit is the first row of nextStep but for an open pull request\'s auto-merge: blocked, with why, the first sha and each commit with its missing lines', () => {
  const states = {
    'disable-auto-merge': { ship: 'merge', pr: { number: 12, url: 'u', state: 'OPEN', autoMerge: true }, items: { 2: open({ stale: ['x'] }) } },
    verify: { items: { 1: open({ evidence: 'stale' }) } },
    review: { items: { 2: open({ stale: ['code-quality-reviewer'] }) } },
  };
  for (const [step, over] of Object.entries(states)) {
    assert.equal(D.nextStep(state(over)).step, step, `${step} without a refused commit`);
    const n = D.nextStep(state({ ...over, refused: REFUSED }));
    // refused-commit-auto-merge-on D-1: an open pull request with auto-merge on is turned off first, naming the refused commit.
    const held = step === 'disable-auto-merge';
    assert.deepEqual([n.step, n.why, n.sha], [held ? 'disable-auto-merge' : 'blocked', 'refused-commit', REFUSED[0].sha], step);
    assert.deepEqual(n.refused, REFUSED);
    if (held) {
      assert.equal(n.number, 12);
      assert.equal(n.reason, OFF_REASON(12));
    } else {
      assert.equal(n.reason, HELD_REASON);
    }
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
    "import x from './delivery-row.mjs';", "export { y } from './delivery-row.mjs';", "export * from './delivery-row.mjs';",
    "import './delivery-row.mjs';", "await import('./delivery-row.mjs');", "require('./delivery-row.mjs');",
  ]) assert.deepEqual(foreign(`${source}\n${added}\n`), ['./delivery-row.mjs'], added);
});

// The agent's side of the contract (D-7, D-8): its text, its two copies and the documents. Invariant: the commit agent is told to leave
// the marker the checker reads, and the session and the flow page say who lifts the hold. Layer: the Markdown. Suite: this file.
const repoFile = (path) => readFileSync(join(here, '..', '..', '..', path), 'utf8');
const AGENT = 'plugins/core/agents/commit-and-pr.md';
const TEMPLATE = 'plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md';
const INSTALLED = '.compozy/agents/commit-and-pr/AGENT.md';
const COMMAND = String.raw`m="$(cat <<'DEVKIT_REFUSED_EOF'`;
const COMMAND_TAIL = String.raw`)" && s="$(git rev-parse HEAD)" && { { d="$(git rev-parse --path-format=absolute --git-common-dir)/devkit-refused" && mkdir -p "$d" && printf '%s\n' "$m" > "$d/$s"; } || { d="$(git rev-parse --show-toplevel)/.claude/devkit-refused" && mkdir -p "$d" && printf '%s\n' "$m" > "$d/$s"; }; } && echo "marker written: $d/$s"`;
const CONFIRM = [
  "   - **Confirm after the commit.** Run `git log -1 --format='%(trailers)'`. When a line the check expected is missing, the commit stays as it is: do not push and do not amend; record the refusal with the command below, run in the directory where you ran `git commit`, writing each missing line on a line of its own between its first line and `DEVKIT_REFUSED_EOF`: it writes the marker `devkit-refused/<full sha>` in the git common directory, which every worktree of the clone shares, and only when that write fails the same marker under `.claude/devkit-refused/` of the working tree, which you never stage; it prints the path it wrote, and the loop holds the branch while that commit is on no remote. Then stop with `Outcome: refused — trailers missing at <sha>: <line>; <line>` (see Escalate), adding ` (marker not written: <the error>)` only when the command fails: neither marker was written, the refusal lives only in this reply, and the loop's next `push` is not held.",
  '     ```',
  `     ${COMMAND}`,
  '     <the first missing line>',
  '     <the next one>',
  '     DEVKIT_REFUSED_EOF',
  `     ${COMMAND_TAIL}`,
  '     ```',
].join('\n');
const ESCALATE = "- **The confirmation after the commit misses a trailer** (a hook rewrote the message): show the sha and each missing line. Don't push, don't amend; the commit stays for the caller to judge. Leave the marker of Method step 3 (`<git common dir>/devkit-refused/<full sha>`, or `<git toplevel>/.claude/devkit-refused/<full sha>` when the first cannot be written): the loop stops on it until the owner rewrites the commit, pushes it or deletes the marker; if neither could be written, say so in the reason: nothing then holds the loop's next `push`.";
const section = (text, title) => text.split(`\n## ${title}`)[1]?.split('\n## ')[0] ?? '';

test('push-after-refused-commit T12 the commit agent\'s step 3 gives the command that writes the marker, and Escalate names the marker', () => {
  const text = repoFile(AGENT);
  const method = section(text, 'Method');
  assert.ok(method.includes(CONFIRM), 'the bullet and its command, exactly');
  for (const held of ['--path-format=absolute --git-common-dir', '--show-toplevel', '.claude/devkit-refused', 'marker written:', 'git rev-parse HEAD', 'DEVKIT_REFUSED_EOF', '(marker not written: <the error>)', 'do not push and do not amend']) {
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
const CITED_FALLBACK = / \(ADR (?:\[refused-marker-unwritable\]|\d{4})\)\.$/;
const FALLBACK_SENTENCE = ' When the common directory cannot be written, that call writes the same marker under `.claude/devkit-refused/` of the working tree it committed in, which the loop reads the same way and nobody stages; when neither can be written, its reply says so and nothing holds the next `push`';

test('push-after-refused-commit T14 ship-change stops on the refused commit, and the flow page says what holds it and who lifts the hold', () => {
  const stops = section(repoFile('plugins/openspec/skills/ship-change/SKILL.md'), 'Stops');
  assert.ok(stops.includes("\n- `next.step` is a `stop-*` or `blocked`;\n- `next.step` is `blocked` with `next.why` `refused-commit` (a commit `devkit-core:commit-and-pr` refused, on no remote): name the commit (`next.sha`), and never amend, reset or push it, nor delete its marker under `<git common dir>/devkit-refused/` or `.claude/devkit-refused/` of the working tree: only the owner lifts the hold;\n"));
  const flow = repoFile('docs/openspec-flow.md');
  // The record carries its slug on the branch and a number after the train joins it: both texts are held on both heads.
  for (const text of [flow, D.rewriteCitations(flow, 'refused-marker-unwritable', '9999', 'docs/openspec-flow.md'), D.rewriteCitations(flow, 'refused-marker-unwritable', '0055', 'docs/openspec-flow.md')]) {
    const attribution = text.split('\n').find((l) => l.startsWith('**Attribution.**'));
    assert.match(attribution, CITED_FALLBACK);
    const before = attribution.replace(CITED_FALLBACK, '');
    assert.ok(before.endsWith(FALLBACK_SENTENCE), 'the fallback sentence closes the line');
    const old = before.slice(0, -FALLBACK_SENTENCE.length);
    assert.match(old, CITED, 'the push-after-refused-commit citation still closes the old sentence');
    assert.ok(old.replace(CITED, '').endsWith('a call that finds a line missing after its own commit pushes nothing and amends nothing. That call also writes the marker `<git common dir>/devkit-refused/<full sha>`, one missing line per line; while that commit is reachable from the branch the loop judges and from no remote-tracking ref, `deliver-check` answers `blocked` with `why` `refused-commit` ahead of every other step but one: while the pull request it judges is open with auto-merge on, it first answers `disable-auto-merge`, and `/devkit change` ends the run blocked naming the commit. The loop never amends, resets or deletes the marker: the owner rewrites the commit, pushes it by hand or deletes the marker'));
  }
});

test('push-after-refused-commit T15 the folder the agent\'s command names is the one the checker reads', () => {
  const named = /\)\/([^/"\s]+)" && mkdir -p/.exec(repoFile(AGENT))?.[1];
  assert.equal(named, D.REFUSED_DIR);
  const fallbackNamed = /--show-toplevel\)\/([^"\s]+)" && mkdir -p/.exec(repoFile(AGENT))?.[1];
  assert.equal(fallbackNamed, `.claude/${D.REFUSED_DIR}`);
});

test('refused-marker-unwritable T1 refusedCommits reads a fallback marker alone: lines trimmed, an empty or unreadable marker holds, a name that is no full sha holds nothing, a plain file for the folder throws', () => {
  const root = featRepo();
  const sha = commit(root, 'one');
  fallback(root, sha, `${LINES[0]}  \n\n${LINES[1]}\n`);
  assert.deepEqual(D.refusedCommits(root), [{ sha, lines: LINES }]);
  fallback(root, sha, '');
  assert.deepEqual(D.refusedCommits(root), [{ sha, lines: [] }], 'an empty marker holds');
  rmSync(join(fallbackDir(root), sha));
  mkdirSync(join(fallbackDir(root), sha));
  assert.deepEqual(D.refusedCommits(root), [{ sha, lines: [] }], 'a marker that cannot be read holds');

  rmSync(fallbackDir(root), { recursive: true });
  mkdirSync(fallbackDir(root));
  fallback(root, 'abc');
  fallback(root, sha.slice(0, 39));
  assert.deepEqual(D.refusedCommits(root), [], 'a name that is not a full sha');

  rmSync(fallbackDir(root), { recursive: true });
  writeFileSync(fallbackDir(root), 'a plain file\n');
  assert.throws(() => D.refusedCommits(root), (error) => error.message === `cannot read the refusal markers in ${fallbackDir(root)}: ENOTDIR`);
});

test('refused-marker-unwritable T2 a fallback marker of a pushed commit, of a commit reset away and of a commit on another branch is ignored', () => {
  const root = featRepo();
  const one = commit(root, 'one');
  fallback(root, one);
  pushed(root, 'feat');
  assert.deepEqual(D.refusedCommits(root), [], 'a commit a remote-tracking ref holds');

  const two = commit(root, 'two');
  fallback(root, two);
  git(root, 'reset', '-q', '--hard', 'HEAD~1');
  assert.deepEqual(D.refusedCommits(root), [], 'a commit rewritten away');

  git(root, 'switch', '-q', '-c', 'other');
  fallback(root, commit(root, 'elsewhere'));
  git(root, 'switch', '-q', 'feat');
  assert.deepEqual(D.refusedCommits(root), [], 'a commit on another branch');
});

test('refused-marker-unwritable T3 a commit marked in both folders is listed once with the common directory lines, and two commits marked one per folder come oldest first', () => {
  const root = featRepo();
  const first = commit(root, 'one');
  mark(root, first, `${LINES[0]}\n`);
  fallback(root, first, `${LINES[1]}\n`);
  assert.deepEqual(D.refusedCommits(root), [{ sha: first, lines: [LINES[0]] }]);

  const second = commit(root, 'two');
  fallback(root, second, `${LINES[1]}\n`);
  assert.deepEqual(D.refusedCommits(root), [{ sha: first, lines: [LINES[0]] }, { sha: second, lines: [LINES[1]] }]);
  rmSync(markerDir(root), { recursive: true });
  const third = commit(root, 'three');
  mark(root, third, `${LINES[0]}\n`);
  assert.deepEqual(D.refusedCommits(root).map((c) => c.sha), [first, second, third], 'one marker per folder, oldest first');
});

test('refused-marker-unwritable T4 a fallback marker is read from the working tree that holds it and from no other worktree', () => {
  const t = roundRepo({ roadmap: '# Roadmap\n' });
  const wt = t.addWt('feat');
  const first = commit(wt, 'one');
  fallback(wt, first, `${LINES[0]}\n`);
  assert.deepEqual(D.refusedCommits(wt), [{ sha: first, lines: [LINES[0]] }]);

  const support = t.addWt('feat-develop');
  const aside = commit(support, 'aside');
  fallback(support, aside, `${LINES[1]}\n`);
  assert.deepEqual(D.refusedCommits(wt, ['refs/heads/feat-develop']), [], 'the support worktree fallback is not read from wt');
  assert.deepEqual(D.refusedCommits(support), [{ sha: aside, lines: [LINES[1]] }], 'it is read from the support worktree');
});

test('refused-marker-unwritable T5 the checker CLI answers blocked for a fallback marker alone, leaves it as it was, and answers as before without it', () => {
  const t = unpushedChange();
  const nextOf = () => JSON.parse(runCli(t, ['feat', '--json']).out).next;
  const before = nextOf();
  const path = fallback(t.root, t.sha);
  const bytes = readFileSync(path);
  const held = nextOf();
  assert.deepEqual([held.step, held.why, held.sha], ['blocked', 'refused-commit', t.sha]);
  assert.match(held.reason, new RegExp(`refused commit ${s7(t.sha)} `));
  assert.deepEqual(readFileSync(path), bytes);
  rmSync(path);
  assert.notEqual(before.why, 'refused-commit');
  assert.deepEqual(nextOf(), before);
});

test('refused-marker-unwritable T6 the archive phase is held by a fallback marker: it comes ahead of open-archive-pr and is collected', () => {
  const t = onArchiveBranch();
  assert.equal(D.nextStep(t.state()).step, 'open-archive-pr');
  const sha = head(t.root);
  fallback(t.root, sha);
  const after = t.state();
  assert.deepEqual(after.refused, [{ sha, lines: LINES }]);
  const n = D.nextStep(after);
  assert.deepEqual([n.step, n.why, n.sha], ['blocked', 'refused-commit', sha]);
});

test('refused-marker-unwritable T7 a fallback marker of a pushed commit is no uncommitted change: the dirty paths and the next step stay as they are', () => {
  const t = unpushedChange();
  git(t.root, 'update-ref', 'refs/remotes/origin/ship/feat', 'HEAD');
  const nextOf = () => JSON.parse(runCli(t, ['feat', '--json']).out).next;
  const before = { dirty: t.state().dirty, next: nextOf() };
  fallback(t.root, t.sha);
  assert.deepEqual(D.gitFacts(t.root).dirty, []);
  assert.deepEqual(t.state().dirty, before.dirty);
  const after = nextOf();
  assert.notEqual(after.step, 'commit');
  assert.deepEqual(after, before.next);
});

test('refused-marker-unwritable T8 an empty fallback folder and no common marker leave the state with no refused key and as it was without the folder', () => {
  const t = unpushedChange();
  const without = t.state();
  const nextOf = () => JSON.parse(runCli(t, ['feat', '--json']).out).next;
  const nextWithout = nextOf();
  mkdirSync(fallbackDir(t.root), { recursive: true });
  const withFolder = t.state();
  assert.equal('refused' in withFolder, false);
  assert.deepEqual(withFolder, without);
  assert.deepEqual(nextOf(), nextWithout);
});

// Invariant (refused-marker-bare-repo-test AC-1, AC-2): the common directory's marker holds with or without a working tree; outside a repository nothing holds.
test('refused-marker-bare-repo-test T1 a bare repository keeps the common directory marker of an unpushed commit, with its lines', () => {
  const work = gitRepo();
  const sha = commit(work, 'one');
  const bare = tmpFolder('devkit-refused-bare-');
  git(bare, 'init', '-q', '--bare', '-b', 'main');
  git(work, 'push', '-q', bare, 'HEAD:refs/heads/main');
  assert.throws(() => git(bare, 'rev-parse', '--show-toplevel'), 'a bare repository has no working tree');
  mark(bare, sha);
  assert.deepEqual(D.refusedCommits(bare), [{ sha, lines: LINES }]);
});

test('refused-marker-bare-repo-test T2 a folder that is no repository gives no refused commit', () => {
  const folder = tmpFolder('devkit-refused-no-repo-');
  assert.throws(() => git(folder, 'rev-parse', '--git-common-dir'), 'the temp folder sits in no repository');
  assert.deepEqual(D.refusedCommits(folder), []);
});

// The agent's refusal command (step 3 of commit-and-pr.md), run on real git in a linked worktree: the fenced block taken from the
// agent's text, its two placeholder lines replaced by LINES, its five-space indent removed.
const agentCommand = () => {
  const fence = /\n {5}```\n([\s\S]*?)\n {5}```/.exec(section(repoFile(AGENT), 'Method'))?.[1] ?? '';
  return fence.split('\n').map((l) => l.replace(/^ {5}/, '')).join('\n')
    .replace('<the first missing line>', LINES[0]).replace('<the next one>', LINES[1]);
};
// A linked worktree `feat` with one commit; the paths the command writes to.
function agentScene(t) {
  realGit(t);
  const main = roundRepo({ roadmap: '# Roadmap\n' });
  const wt = main.addWt('feat');
  const sha = commit(wt, 'one');
  const common = git(wt, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  return { wt, sha, common, viaCommon: join(common, 'devkit-refused', sha), viaFallback: join(wt, '.claude', 'devkit-refused', sha) };
}
const runAgent = (wt) => spawnSync('bash', ['-c', agentCommand()], { cwd: wt, encoding: 'utf8' });
const STORED = `${LINES.join('\n')}\n`;

test('refused-marker-unwritable T9 the agent\'s command writes the common directory marker, and only when that fails the fallback in the working tree, and fails when neither can be written', (t) => {
  assert.ok(agentCommand().includes('DEVKIT_REFUSED_EOF'), 'the fenced command is found in step 3');

  {
    const a = agentScene(t);
    const r = runAgent(a.wt);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(a.viaCommon, 'utf8'), STORED);
    assert.equal(existsSync(join(a.wt, '.claude', 'devkit-refused')), false, 'no fallback when the common directory is writable');
    assert.equal(r.stdout, `marker written: ${a.viaCommon}\n`);
  }

  const b = agentScene(t);
  writeFileSync(join(b.common, 'devkit-refused'), '');
  const rb = runAgent(b.wt);
  assert.equal(rb.status, 0, rb.stderr);
  assert.equal(readFileSync(b.viaFallback, 'utf8'), STORED);
  assert.equal(rb.stdout, `marker written: ${b.viaFallback}\n`);
  assert.equal(git(b.wt, 'status', '--porcelain', '-uall'), `?? .claude/devkit-refused/${b.sha}`);
  assert.deepEqual(D.gitFacts(b.wt).dirty, []);

  if (process.getuid() === 0) {
    t.diagnostic('(b\') skipped: a folder of mode 0500 does not stop root');
  } else {
    const p = agentScene(t);
    mkdirSync(join(p.common, 'devkit-refused'));
    chmodSync(join(p.common, 'devkit-refused'), 0o500);
    try {
      const rp = runAgent(p.wt);
      assert.equal(rp.status, 0, rp.stderr);
      assert.equal(readFileSync(p.viaFallback, 'utf8'), STORED);
      assert.deepEqual(D.refusedCommits(p.wt), [{ sha: p.sha, lines: LINES }]);
    } finally { chmodSync(join(p.common, 'devkit-refused'), 0o700); }
  }

  const c = agentScene(t);
  writeFileSync(join(c.common, 'devkit-refused'), '');
  mkdirSync(join(c.wt, '.claude'), { recursive: true });
  writeFileSync(join(c.wt, '.claude', 'devkit-refused'), '');
  const rc = runAgent(c.wt);
  assert.notEqual(rc.status, 0);
  assert.notEqual(rc.stderr.trim(), '', 'git or the shell says why');
  assert.doesNotMatch(rc.stdout, /marker written:/);
  for (const path of [join(c.common, 'devkit-refused'), join(c.wt, '.claude', 'devkit-refused')]) {
    assert.ok(statSync(path).isFile() && readFileSync(path, 'utf8') === '', `${path} is as it was`);
  }
  assert.deepEqual(readdirSync(join(c.wt, '.claude')), ['devkit-refused']);
});

test('refused-marker-unwritable T10 the agent never stages the fallback folder: step 1 says so and step 2 refuses a staged path in it', () => {
  const lines = section(repoFile(AGENT), 'Method').split('\n');
  assert.ok(lines.includes("1. **Stage by name.** `git add <path> <path> ...`. Never `git add -A` or `git add .`, unless the user explicitly says so. Never stage a path under `.claude/devkit-refused/` (a refusal marker of step 3), even when the files come from `git status` or the user allowed `git add -A`."));
  const two = lines.find((l) => l.startsWith('2. **Refuse secrets.**'));
  assert.ok(two?.endsWith('On a hit, stop: name the file and refuse to commit. A staged path under `.claude/devkit-refused/` is refused the same way: name it and refuse to commit.'));
});

test('refused-marker-unwritable T11 ADR 0048 is amended: its header names the record after the acceptance, and its first known limit names the fallback', () => {
  const ADR_PATH = 'docs/adr/0048-push-after-refused-commit.md';
  const onDisk = repoFile(ADR_PATH);
  const limit = 'a refusal whose marker the agent could write neither in the git common directory nor, as ADR [refused-marker-unwritable] adds, under `.claude/devkit-refused/` of the working tree it committed in still lives only in its reply, as before; the loop reads no marker, so its next step may push the refused commit (Accepted: declared in the plan\'s `## Workflow follow-up`; a roadmap line at the retro).';
  // The record carries its slug on the branch and a number after the train joins it (0055 on the simulated train head): the file is held in both states.
  for (const state of [onDisk, D.rewriteCitations(onDisk, 'refused-marker-unwritable', '0055', ADR_PATH)]) {
  // The slug form of the file in either state: a numbered header (`ADR <NNNN> (<NNNN>-refused-marker-unwritable.md)`) goes back to the slug.
  const numbered = state.match(/Amended by ADR (\d{4}) \(\1-refused-marker-unwritable\.md\)/);
  const adr = numbered ? D.maskNumbers(state, ADR_PATH, [{ number: numbered[1], slug: 'refused-marker-unwritable' }]) : state;
  for (const form of ['slug', 'numbered']) {
    const text = form === 'slug' ? adr : D.rewriteCitations(adr, 'refused-marker-unwritable', '9999', ADR_PATH);
    const header = text.split('\n## Context')[0].split('\n');
    const amended = form === 'slug'
      ? '- Amended by ADR [refused-marker-unwritable] (refused-marker-unwritable.md)'
      : '- Amended by ADR 9999 (9999-refused-marker-unwritable.md)';
    const at = header.findIndex((l) => l.startsWith(amended));
    assert.ok(at > header.findIndex((l) => l.startsWith('- Accepted by:')), `${form}: after Accepted by`);
    assert.ok(at < header.findIndex((l) => l.startsWith('- Date:')), `${form}: before Date`);
    const folded = text.replace(/\s+/g, ' ');
    assert.ok(folded.includes(`- Negative (known limit): ${form === 'slug' ? limit : limit.replace('ADR [refused-marker-unwritable]', 'ADR 9999')}`), `${form}: the reworded known limit`);
  }
  }
});

// refused-commit-auto-merge-on (design D-1, D-2): while a refused commit is held, the pull request the checker judges (the change's, or the
// archive's after the merge) that is open with auto-merge on is turned off first; everything else keeps the hold. Layer: nextStep (pure).
// Suite: this file.
const OFF = { why: 'refused-commit', sha: REFUSED[0].sha, refused: REFUSED };
const offOf = (n) => ({ step: n.step, number: n.number, why: n.why, sha: n.sha, refused: n.refused });
const isHeld = (n, label) => {
  assert.deepEqual([n.step, n.why, n.sha, n.number], ['blocked', 'refused-commit', REFUSED[0].sha, undefined], label);
  assert.deepEqual(n.refused, REFUSED, label);
  assert.equal(n.reason, HELD_REASON, label);
};

test('refused-commit-auto-merge-on R-1 a held refused commit and the change pull request open with auto-merge on give disable-auto-merge with its number and the hold\'s fields', () => {
  const over = { ship: 'merge', pr: { number: 12, url: 'u', state: 'OPEN', autoMerge: true } };
  assert.notEqual(D.nextStep(state(over)).step, 'disable-auto-merge', 'the contract is met: no other disable-auto-merge row fires');
  const n = D.nextStep(state({ ...over, refused: REFUSED }));
  assert.deepEqual(offOf(n), { step: 'disable-auto-merge', number: 12, ...OFF });
  assert.ok(n.reason.includes('refused commit a1b2c3d'), n.reason);
  assert.equal(n.reason, OFF_REASON(12));
});

test('refused-commit-auto-merge-on R-2 a held refused commit with auto-merge off, or with no pull request, stays blocked as before', () => {
  isHeld(D.nextStep(state({ ship: 'merge', pr: { number: 12, url: 'u', state: 'OPEN', autoMerge: false }, refused: REFUSED })), 'auto-merge off');
  isHeld(D.nextStep(state({ ship: 'merge', pr: null, refused: REFUSED })), 'no pull request');
});

test('refused-commit-auto-merge-on R-3 a pull request that is not open, or whose auto-merge was not read, gives no disable-auto-merge', () => {
  for (const prState of ['MERGED', 'CLOSED']) {
    isHeld(D.nextStep(state({ ship: 'merge', pr: { number: 12, url: 'u', state: prState, autoMerge: true }, refused: REFUSED })), prState);
  }
  isHeld(D.nextStep(state({ ship: 'pr', pr: { number: 12, url: 'u', state: 'OPEN' }, refused: REFUSED })), 'no autoMerge key (an auto-merge not read)');
});

test('refused-commit-auto-merge-on R-4 in a train project the refused rule answers before T1, with the refused reason', () => {
  const over = { ship: 'merge', train: { suite: 'npm test' }, pr: { number: 12, url: 'u', state: 'OPEN', autoMerge: true } };
  assert.match(D.nextStep(state(over)).reason, /delivery train/, 'T1 without a refused commit');
  const n = D.nextStep(state({ ...over, refused: REFUSED }));
  assert.deepEqual(offOf(n), { step: 'disable-auto-merge', number: 12, ...OFF });
  assert.ok(n.reason.includes('refused commit'), n.reason);
  assert.doesNotMatch(n.reason, /delivery train/);
});

test('refused-commit-auto-merge-on R-5 after the merge the archive pull request is the one judged: open with auto-merge on it is turned off, off or absent it stays blocked', () => {
  const t = onArchiveBranch();
  const s = t.state();
  const merged = { ...s.pr, number: 12, state: 'MERGED', autoMerge: true };
  const withArchivePr = (pr) => ({ ...s, pr: merged, archive: { ...s.archive, pr }, refused: REFUSED });
  const n = D.nextStep(withArchivePr({ number: 13, state: 'OPEN', autoMerge: true }));
  assert.deepEqual(offOf(n), { step: 'disable-auto-merge', number: 13, ...OFF });
  assert.equal(n.reason, OFF_REASON(13));
  isHeld(D.nextStep(withArchivePr({ number: 13, state: 'OPEN', autoMerge: false })), 'archive auto-merge off');
  isHeld(D.nextStep(withArchivePr(null)), 'no archive pull request');
});

// refused-commit-auto-merge-test-archive-pr (design D-1): after the merge the archive pull requests are judged in order, the one to the
// default branch first, then the one to the test branch. Layer: nextStep (pure). Suite: this file.
const DEFAULT_ON = { number: 13, state: 'OPEN', autoMerge: true };
const DEFAULT_OFF = { number: 13, state: 'OPEN', autoMerge: false };
const TEST_ON = { number: 14, state: 'OPEN', autoMerge: true };
const twoArchiveOf = (s) => (pr, testPr) => ({
  ...s, pr: { ...s.pr, number: 12, state: 'MERGED', autoMerge: true }, archive: { ...s.archive, pr, testBranch: 'develop', testPr }, refused: REFUSED,
});

test('refused-commit-auto-merge-test-archive-pr Q-1 the test-branch archive pull request open with auto-merge on is turned off when the default branch\'s is merged, off or absent', () => {
  const two = twoArchiveOf(onArchiveBranch().state());
  for (const [label, pr] of [['default merged', { number: 13, state: 'MERGED', autoMerge: true }], ['default off', DEFAULT_OFF], ['default absent', null]]) {
    const n = D.nextStep(two(pr, TEST_ON));
    assert.deepEqual(offOf(n), { step: 'disable-auto-merge', number: 14, ...OFF }, label);
    assert.equal(n.reason, OFF_REASON(14), label);
  }
});

test('refused-commit-auto-merge-test-archive-pr Q-2 both archive pull requests with auto-merge on: the default branch\'s is turned off first, then the test branch\'s, then the hold is blocked', () => {
  const two = twoArchiveOf(onArchiveBranch().state());
  const both = D.nextStep(two(DEFAULT_ON, TEST_ON));
  assert.deepEqual(offOf(both), { step: 'disable-auto-merge', number: 13, ...OFF }, 'both on: the default branch\'s first');
  assert.equal(both.reason, OFF_REASON(13));
  const next = D.nextStep(two(DEFAULT_OFF, TEST_ON));
  assert.deepEqual(offOf(next), { step: 'disable-auto-merge', number: 14, ...OFF }, 'the default branch\'s off: the test branch\'s next');
  assert.equal(next.reason, OFF_REASON(14));
  isHeld(D.nextStep(two(DEFAULT_OFF, { ...TEST_ON, autoMerge: false })), 'both off');
});

test('refused-commit-auto-merge-test-archive-pr Q-3 a test-branch archive pull request merged, closed, off, unread, null or absent gives no disable-auto-merge', () => {
  const two = twoArchiveOf(onArchiveBranch().state());
  const cases = [
    ['test merged', { ...TEST_ON, state: 'MERGED' }],
    ['test closed', { ...TEST_ON, state: 'CLOSED' }],
    ['test auto-merge off', { ...TEST_ON, autoMerge: false }],
    ['test auto-merge not read (no autoMerge key)', { number: 14, state: 'OPEN' }],
    ['no test archive pull request (null)', null],
  ];
  for (const [label, testPr] of cases) isHeld(D.nextStep(two(DEFAULT_OFF, testPr)), label);
  const absent = two(DEFAULT_OFF, undefined);
  delete absent.archive.testPr;
  assert.equal('testPr' in absent.archive, false, 'the testPr key is absent');
  isHeld(D.nextStep(absent), 'no testPr key');
});

test('refused-commit-auto-merge-test-archive-pr Q-4 before the merge a two-prs change judges its own pull request alone, not its test pull request', () => {
  const t = twoState().twoPrs.test;
  const testOn = { test: { ...t, pr: { ...TEST_PR, autoMerge: true } } };
  isHeld(D.nextStep(twoState({ refused: REFUSED }, testOn)), 'the change pull request has no autoMerge key; its test pull request has auto-merge on');
  const n = D.nextStep(twoState({ refused: REFUSED, pr: { number: 12, url: 'u', state: 'OPEN', autoMerge: true } }, testOn));
  assert.deepEqual(offOf(n), { step: 'disable-auto-merge', number: 12, ...OFF });
});

// refused-commit-auto-merge-test-archive-pr C-1. Layer: collectState and nextStep on the GitHub simulator, real git. Suite: this file.
test('refused-commit-auto-merge-test-archive-pr C-1 collected: a refused commit on the archive branch of a two-prs change turns off the test-branch archive pull request, then the default branch\'s first when both are on, then blocked, and the marker is left as it was', (t) => {
  realGit(t);
  const s = archiving();
  s.cutTest();
  const testPr = s.testPr();
  pushed(s.wt, 'chore/archive-feat');
  const sha = commit(s.wt, 'work');
  const path = mark(s.wt, sha);
  const bytes = readFileSync(path);
  assert.deepEqual(s.state().refused, [{ sha, lines: LINES }]);
  const read = () => { const n = s.next(); return [n.step, n.number, n.why, n.sha]; };
  s.sim.setAutoMerge(testPr, 'merge');
  assert.deepEqual(read(), ['disable-auto-merge', testPr, 'refused-commit', sha], 'the test-branch archive pull request alone with auto-merge on');
  s.sim.setAutoMerge(s.basePr, 'merge');
  assert.deepEqual(read(), ['disable-auto-merge', s.basePr, 'refused-commit', sha], 'both on: the default branch\'s first');
  s.sim.setAutoMerge(testPr, null);
  s.sim.setAutoMerge(s.basePr, null);
  assert.deepEqual(read(), ['blocked', undefined, 'refused-commit', sha], 'both off');
  assert.deepEqual(readFileSync(path), bytes, 'the marker holds the same bytes');
});

test('refused-commit-auto-merge-on R-6 collected: a refused commit above the pushed head of a merge-mode change whose pull request has auto-merge on gives disable-auto-merge, then blocked once it is off, and the marker is left as it was', () => {
  const t = mergeReady();
  const pushedHead = head(t.root);
  pushed(t.root, 'feat');
  const sha = commit(t.root, 'work');
  const path = mark(t.root, sha);
  const bytes = readFileSync(path);
  const nextWith = (autoMergeRequest) => {
    t.gh.set('pr-view', { stdout: prJson({ headRefOid: pushedHead, body: PR_BODY, autoMergeRequest }) });
    return D.nextStep(D.collectState(t.root, 'feat', { env: t.env }));
  };
  const on = nextWith({ enabledAt: '2026-12-07T00:00:00Z' });
  assert.deepEqual([on.step, on.number, on.why, on.sha], ['disable-auto-merge', 12, 'refused-commit', sha]);
  assert.ok(on.reason.includes(`refused commit ${s7(sha)}`), on.reason);
  const off = nextWith(null);
  assert.deepEqual([off.step, off.why, off.sha], ['blocked', 'refused-commit', sha]);
  assert.deepEqual(readFileSync(path), bytes, 'the marker holds the same bytes');
});

// refused-commit-auto-merge-on D-6. Invariant: ADR 0048 records, on the owner's word, that the hold turns auto-merge off first, and no
// longer keeps that as a known limit. Layer: the Markdown. Suite: this file.
test('refused-commit-auto-merge-on R-7 ADR 0048 is amended by the change: its header names the owner\'s word after the ADR 0055 line, its Context opens with the Note, and the auto-merge limit is mitigated', () => {
  const text = repoFile('docs/adr/0048-push-after-refused-commit.md');
  const fold = (s) => s.replace(/\s+/g, ' ').trim();
  const header = text.split('\n## Context')[0].split('\n');
  const amended = header.indexOf('- Amended by change refused-commit-auto-merge-on (the owner, 2026-12-08: `aprovo a emenda como proposta`)');
  const byRecord = header.findIndex((l) => l.startsWith('- Amended by ADR ') && l.includes('refused-marker-unwritable.md)'));
  assert.ok(byRecord >= 0 && amended > byRecord, 'the header line comes after the ADR 0055 line');
  assert.ok(amended < header.findIndex((l) => l.startsWith('- Date:')), 'the header line comes before Date');
  const context = text.split('\n## Context\n')[1] ?? '';
  assert.equal(fold(context.trimStart().split('\n\n')[0]), fold(`Note (refused-commit-auto-merge-on, 2026-12-08): decision 2's hold has one step ahead of it: while the
    pull request the loop judges (the change's, or the archive's after the merge) is open with
    auto-merge on, the next step is the existing \`disable-auto-merge\`, naming the refused commit; once
    it is off, the hold answers \`blocked\` as before. Decisions 1, 3 and 4 are unchanged.`), 'the Note opens Context');
  assert.ok(fold(text).includes(fold(`- Negative: the hold stops only what the loop hands, and an auto-merge already enabled on the pull
    request the loop judges could let GitHub merge the head it already has (Mitigated: while the
    commit is held and that pull request, the change's or the archive's, is open with auto-merge on,
    the loop's first step is \`disable-auto-merge\`; a pull request whose auto-merge the checker does
    not read, a change's in \`pr\` mode without a train, keeps the limit).`)), 'the mitigated bullet');
  const limits = fold(text).split(' - ').filter((b) => b.startsWith('Negative (known limit):'));
  assert.ok(!limits.some((b) => /auto-merge.*stays on/.test(b)), 'no known limit keeps auto-merge on');
});

// refused-commit-auto-merge-on D-5. Invariant: the session's row and the flow page say why auto-merge went off while a refused commit is held.
// Layer: the Markdown. Suite: this file.
test('refused-commit-auto-merge-on R-8 the ship-change disable-auto-merge row, the merge-mode Steps bullet and a Troubleshooting row name the refused commit', () => {
  const row = repoFile('plugins/openspec/skills/ship-change/SKILL.md').split('\n').find((l) => l.startsWith('| `disable-auto-merge` |')) ?? '';
  assert.ok(row.includes('After the merge `next.number` is the archive PR. With `next.why` `refused-commit` it was on while a commit `devkit-core:commit-and-pr` refused (`next.sha`) is held: turn it off, then continue; the next pass stops blocked on that commit.'), row);
  assert.ok(row.includes('`gh pr merge <next.number> --disable-auto`'), 'the row keeps its command');
  const flow = repoFile('docs/openspec-flow.md');
  assert.ok(flow.includes('- **Steps** (`next.step`, merge mode only): `disable-auto-merge` (auto-merge is on and an item is no longer met, or a refused commit is held (`why` `refused-commit`); ahead of every stop and of `push`);'), 'the Steps bullet');
  assert.ok(flow.split('\n## Troubleshooting')[1]?.includes('\n| `/devkit change` turned auto-merge off on a pull request, then ended blocked on a refused commit | The commit agent refused a commit that no remote holds, and the pull request had auto-merge on (ADR 0048) | Rewrite the commit, push it by hand or delete its marker; in `merge` mode the loop enables auto-merge again at 8/8, otherwise enable it again yourself, except a delivery train\'s change pull request, whose auto-merge stays off |\n'), 'the Troubleshooting row');
});

// refused-commit-auto-merge-pr-mode (design D-1, D-2): while a refused commit is held, a pr-mode change pull request is read with the merge
// fields and its auto-merge decides R0; with none held, and in plan mode, the read is today's. Suite: this file.
const ON = { enabledAt: '2026-12-09T00:00:00Z' };
const viewFields = (t, from) => t.gh.calls().slice(from).filter((c) => c[0] === 'pr' && c[1] === 'view').map((c) => c[c.indexOf('--json') + 1]);
const changeReads = (log) => log.filter((c) => c[0] === 'pr' && c[1] === 'list' && c[c.indexOf('--head') + 1] === 'feat' && c[c.indexOf('--base') + 1] === 'main').map((c) => c[c.indexOf('--json') + 1]);
// A change at 8/8 whose pull request #12 is at the pushed head, then a commit above it, marked unless `marked` is false; `ship: 'plan'`
// rewrites the config to plan mode first, as the "plan and pr modes" test of deliver-check-merge-mode.test.mjs does.
function prModeChange({ marked = true, ship = 'pr' } = {}) {
  const t = shipRepo();
  driveToReady(t);
  if (ship === 'plan') writeFileSync(join(t.root, 'openspec/config.yaml'), 'schema: devkit-lite\nship:\n  devkit-lite: plan\n');
  const pushedHead = head(t.root);
  pushed(t.root, 'ship/feat');
  const sha = commit(t.root, 'work');
  if (marked) mark(t.root, sha);
  const collect = (pr = {}) => {
    t.gh.set('pr-view', { stdout: prJson({ headRefOid: pushedHead, body: PR_BODY, ...pr }) });
    const from = t.gh.calls().length;
    const state = D.collectState(t.root, 'feat', { env: t.env });
    return { state, next: D.nextStep(state), fields: viewFields(t, from) };
  };
  return { t, sha, collect };
}

test('refused-commit-auto-merge-pr-mode P-1 a held refused commit and a pr-mode change pull request open with auto-merge on: the pull request is read with the merge fields, the step is disable-auto-merge for PR 12, and the JSON report keeps its keys', () => {
  const { t, sha, collect } = prModeChange();
  const { state, next, fields } = collect({ autoMergeRequest: ON });
  assert.deepEqual(state.refused, [{ sha, lines: LINES }]);
  assert.equal(state.pr.autoMerge, true);
  assert.ok(fields.length > 0 && fields.every((f) => f === MERGE_FIELDS), `the fields asked: ${fields.join(' | ')}`);
  assert.deepEqual([next.step, next.number, next.why, next.sha], ['disable-auto-merge', 12, 'refused-commit', sha]);
  const report = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.deepEqual([report.next.step, report.next.number], ['disable-auto-merge', 12], 'the CLI\'s step');
  assert.deepEqual(Object.keys(report), ['version', 'change', 'schema', 'ship', 'host', 'head', 'pr', 'phases', 'items', 'met', 'summary', 'next'], 'the CLI\'s report keys');
  assert.deepEqual(Object.keys(report.pr), ['number', 'url'], 'the CLI\'s pr keys');
});

test('refused-commit-auto-merge-pr-mode P-2 a held refused commit and a pr-mode change pull request with auto-merge off, or closed with auto-merge recorded, stays blocked, read with the merge fields', () => {
  const { sha, collect } = prModeChange();
  const off = collect({ autoMergeRequest: null });
  const closed = collect({ state: 'CLOSED', autoMergeRequest: ON });
  for (const [label, c] of [['auto-merge off', off], ['closed with auto-merge recorded', closed]]) {
    assert.deepEqual([c.next.step, c.next.why, c.next.sha], ['blocked', 'refused-commit', sha], label);
    assert.equal(c.next.number, undefined, label);
    assert.ok(c.fields.length > 0 && c.fields.every((f) => f === MERGE_FIELDS), `${label}: the fields asked: ${c.fields.join(' | ')}`);
  }
  assert.equal(off.state.pr.autoMerge, false, 'auto-merge off');
  assert.deepEqual([closed.state.pr.autoMerge, closed.state.pr.state], [true, 'CLOSED'], 'closed with auto-merge recorded');
});

test('refused-commit-auto-merge-pr-mode P-3 with no refused commit held a pr-mode change pull request is read with today\'s fields, its state has no auto-merge, and its answer and report do not depend on auto-merge', () => {
  const { t, collect } = prModeChange({ marked: false });
  const on = collect({ autoMergeRequest: ON });
  const off = collect({ autoMergeRequest: null });
  assert.equal(on.state.refused, undefined);
  assert.equal(Object.hasOwn(on.state.pr, 'autoMerge'), false, 'no autoMerge key');
  assert.equal(Object.hasOwn(on.state.pr, 'mergeStateStatus'), false, 'no mergeStateStatus key');
  assert.ok(on.fields.length > 0 && on.fields.every((f) => f === PR_FIELDS), `the fields asked: ${on.fields.join(' | ')}`);
  assert.deepEqual(on.next, off.next);
  assert.notEqual(on.next.step, 'disable-auto-merge');
  const report = D.buildReport(on.state, t.env);
  assert.equal(Object.hasOwn(report, 'merge'), false, 'no merge object');
  assert.deepEqual(Object.keys(report.pr), ['number', 'url']);
});

test('refused-commit-auto-merge-pr-mode P-4 two-prs before the merge: a refused commit held on the support branch alone and the change pull request to the base open with auto-merge on give disable-auto-merge with its number', (t) => {
  realGit(t);
  const s = scenario();
  const { base } = s.openBoth();
  s.sim.setAutoMerge(base, 'merge');
  const support = s.addWt('feat-develop', { from: 'feat' });
  const sha = commit(support, 'resolution');
  mark(support, sha);
  const from = s.sim.calls().length;
  const st = s.state();
  assert.deepEqual(st.refused, [{ sha, lines: LINES }]);
  assert.deepEqual([st.pr.number, st.pr.autoMerge], [base, true]);
  const reads = changeReads(s.sim.calls().slice(from));
  assert.ok(reads.length > 0 && reads.every((f) => f === MERGE_FIELDS), `the fields asked: ${reads.join(' | ')}`);
  const n = D.nextStep(st);
  assert.deepEqual([n.step, n.number, n.why, n.sha], ['disable-auto-merge', base, 'refused-commit', sha]);
});

test('refused-commit-auto-merge-pr-mode P-5 two-prs after the merge: a refused commit held on the support branch alone holds nothing and adds no auto-merge to the state', (t) => {
  realGit(t);
  const s = archiving();
  const before = s.next();
  const support = s.addWt('feat-develop', { from: 'feat' });
  const sha = commit(support, 'resolution');
  mark(support, sha);
  const after = s.state();
  assert.equal(after.refused, undefined);
  assert.equal(Object.hasOwn(after.pr ?? {}, 'autoMerge'), false, 'no autoMerge key');
  assert.deepEqual(D.nextStep(after), before);
});

test('refused-commit-auto-merge-pr-mode P-6 plan mode with a refused commit held keeps today\'s read: today\'s fields, no auto-merge in the state, and blocked', () => {
  const { sha, collect } = prModeChange({ ship: 'plan' });
  const { state, next, fields } = collect({ autoMergeRequest: ON });
  assert.equal(state.ship, 'plan');
  assert.deepEqual(state.refused, [{ sha, lines: LINES }]);
  assert.equal(Object.hasOwn(state.pr, 'autoMerge'), false, 'no autoMerge key');
  assert.ok(fields.length > 0 && fields.every((f) => f === PR_FIELDS), `the fields asked: ${fields.join(' | ')}`);
  assert.deepEqual([next.step, next.why, next.sha], ['blocked', 'refused-commit', sha]);
});

test('refused-commit-auto-merge-pr-mode P-7 merge mode asks the merge fields and gives the same pull request keys with and without a refused commit held', () => {
  const t = mergeReady();
  const from = t.gh.calls().length;
  const a = D.collectState(t.root, 'feat', { env: t.env });
  const fieldsA = viewFields(t, from);
  pushed(t.root, 'feat');
  const sha = commit(t.root, 'work');
  mark(t.root, sha);
  const from2 = t.gh.calls().length;
  const b = D.collectState(t.root, 'feat', { env: t.env });
  const fieldsB = viewFields(t, from2);
  for (const [label, fields] of [['without a refused commit', fieldsA], ['with a refused commit held', fieldsB]]) {
    assert.ok(fields.length > 0 && fields.every((f) => f === MERGE_FIELDS), `${label}: the fields asked: ${fields.join(' | ')}`);
  }
  assert.deepEqual(Object.keys(b.pr), Object.keys(a.pr));
  assert.equal(a.refused, undefined);
  assert.deepEqual(b.refused, [{ sha, lines: LINES }]);
});

// refused-commit-auto-merge-budget D-3. Invariant: the flow page's token budget paragraph names the one session step that passes the cap.
// Layer: the Markdown. Suite: this file.
test('refused-commit-auto-merge-budget B-8 the token budget paragraph of the flow page names disable-auto-merge of a refused commit as the step that passes the cap', () => {
  const flow = repoFile('docs/openspec-flow.md');
  const paragraph = flow.slice(flow.indexOf('**The token budget.**')).split('\n\n')[0];
  assert.ok(paragraph.startsWith('**The token budget.**'), 'the paragraph is found');
  assert.ok(paragraph.includes('One session step passes the cap: `disable-auto-merge` with `why` `refused-commit`, which turns off the auto-merge of a pull request while a commit the commit agent refused is held, so that GitHub merges nothing while the run waits; the next call then ends the run blocked on that commit.'), paragraph);
});

// refused-commit-auto-merge-one-scan (design D-1, D-2). Invariant: one run of collectState scans git for refused commits once (one
// `for-each-ref refs/remotes`, the scan's remote read), and after the merge a two-prs change's narrowing to HEAD gives what a scan on HEAD
// alone gives. Layer: collectState through a git on PATH that logs its arguments, then runs the real git; heldOnHead. Suite: this file.
const SCAN = / for-each-ref --format=%\(objectname\) refs\/remotes$/;
// Runs `run` with a git on PATH that logs each call's arguments, one call a line, before it runs the real git; gives run's value, the
// number of logged calls that are the scan's remote read, and the number of all logged calls. Real git only: each caller starts with realGit(t).
function counted(run) {
  const bin = tmpFolder('devkit-one-scan-bin-');
  const log = join(bin, 'calls.log');
  const real = process.env.PATH.split(':').map((d) => join(d, 'git')).find((p) => existsSync(p));
  writeFileSync(join(bin, 'git'), `#!/bin/sh\necho "$@" >> '${log}'\nexec '${real}' "$@"\n`, { mode: 0o755 });
  const before = process.env.PATH;
  process.env.PATH = `${bin}:${before}`;
  let value;
  try { value = run(); } finally { process.env.PATH = before; }
  const calls = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean) : [];
  return { value, scans: calls.filter((c) => SCAN.test(c)).length, calls: calls.length };
}

test('refused-commit-auto-merge-one-scan O-1 two-prs after the merge with a refused commit held on HEAD: the run reads the remote-tracking refs once, and the commit still holds', (t) => {
  realGit(t);
  const s = archiving();
  pushed(s.wt, 'chore/archive-feat');
  const sha = commit(s.wt, 'work');
  mark(s.wt, sha);
  s.sim.setAutoMerge(s.basePr, 'merge');
  const { value: st, scans, calls } = counted(() => s.state());
  assert.ok(calls > 0, 'the shim logged the run\'s git calls');
  assert.equal(scans, 1, 'one scan in the run');
  assert.deepEqual(st.refused, [{ sha, lines: LINES }]);
  const n = D.nextStep(st);
  assert.deepEqual([n.step, n.number, n.why, n.sha], ['disable-auto-merge', s.basePr, 'refused-commit', sha], 'the archive pull request is judged: the run is after the merge');
});

test('refused-commit-auto-merge-one-scan O-2 two-prs after the merge: the narrowing gives what refusedCommits on HEAD gives, a commit held on the support branch alone holds nothing, and the commits on HEAD hold oldest first', (t) => {
  realGit(t);
  const s = archiving();
  const support = s.addWt('feat-develop', { from: 'feat' });
  const aside = commit(support, 'resolution');
  mark(support, aside);
  const early = ['HEAD', 'refs/heads/feat-develop'];
  assert.deepEqual(D.refusedCommits(s.wt, early).map((c) => c.sha), [aside], 'the early read holds the support commit');
  const alone = s.state();
  assert.equal(alone.refused, undefined, 'the support commit alone holds nothing');
  assert.deepEqual(D.refusedCommits(s.wt, ['HEAD']), [], 'as the read on HEAD alone gives');
  pushed(s.wt, 'chore/archive-feat');
  const first = commit(s.wt, 'one');
  const second = commit(s.wt, 'two');
  mark(s.wt, first, `${LINES[0]}\n`);
  mark(s.wt, second);
  assert.deepEqual(D.refusedCommits(s.wt, early).map((c) => c.sha).sort(), [aside, first, second].sort(), 'the early read holds all three');
  const both = s.state();
  assert.deepEqual(both.refused, D.refusedCommits(s.wt, ['HEAD']), 'the read on HEAD alone');
  assert.deepEqual(both.refused, [{ sha: first, lines: [LINES[0]] }, { sha: second, lines: LINES }], 'oldest first, the support commit left out');
});

test('refused-commit-auto-merge-one-scan O-3 a run with no two-prs narrowing reads the remote-tracking refs once: pr mode, merge mode, and two-prs before the merge, each with a refused commit held', (t) => {
  realGit(t);
  const cases = [];
  const pr = prModeChange();
  cases.push(['pr mode', pr.sha, counted(() => pr.collect({ autoMergeRequest: ON }).state)]);
  const m = mergeReady();
  pushed(m.root, 'feat');
  const merged = commit(m.root, 'work');
  mark(m.root, merged);
  cases.push(['merge mode', merged, counted(() => D.collectState(m.root, 'feat', { env: m.env }))]);
  const s = scenario();
  s.openBoth();
  const support = s.addWt('feat-develop', { from: 'feat' });
  const aside = commit(support, 'resolution');
  mark(support, aside);
  cases.push(['two-prs before the merge', aside, counted(() => s.state())]);
  for (const [label, sha, { value, scans, calls }] of cases) {
    assert.ok(calls > 0, `${label}: the shim logged the run's git calls`);
    assert.equal(scans, 1, `${label}: one scan in the run`);
    assert.deepEqual(value.refused, [{ sha, lines: LINES }], `${label}: the commit holds`);
  }
});

test('refused-commit-auto-merge-one-scan O-4 heldOnHead keeps, in their order, the commits the head reaches, holds nothing with no head or nothing held, and throws when git cannot answer', (t) => {
  realGit(t);
  const root = featRepo();
  const a = commit(root, 'a');
  git(root, 'switch', '-q', '-c', 'side');
  const c = commit(root, 'c');
  git(root, 'switch', '-q', 'feat');
  const b = commit(root, 'b');
  const top = head(root);
  const held = [{ sha: a, lines: [] }, { sha: c, lines: LINES }, { sha: b, lines: [LINES[0]] }];
  assert.deepEqual(D.heldOnHead(root, held, top), [held[0], held[2]], 'the commits the head reaches, in their order; the side commit is dropped');
  assert.deepEqual(D.heldOnHead(root, [held[2], held[0]], top), [held[2], held[0]], 'the order given is kept');
  assert.deepEqual(D.heldOnHead(root, held, null), [], 'no head holds nothing');
  assert.deepEqual(D.heldOnHead(root, [], top), [], 'nothing held');
  assert.throws(() => D.heldOnHead(root, [{ sha: '0'.repeat(40), lines: [] }], top), (error) => typeof error.status === 'number' && error.status !== 1, 'a commit git cannot read throws');
});
