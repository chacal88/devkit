// The release rule of `gh pr merge` in the shell hook (own-pr-auto-merge-before-assign-release, T-1 to T-34, and the cases of review round 1). Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs`
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, cpSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fakeGitFile, spawnNodeSync } from '../../../scripts/git-fake.mjs';
import { tmpFolder } from './test-tmp.mjs';
import { noteRepo, stepCommit, baseReleases, releaseLayout, NOTE_TEXT, REL_FILE, REL_CONFIG } from './deliver-check-fixtures.mjs';
import { fakeGh, git, put, commitAll } from './test-fixtures.mjs';
import * as GUARD from './guard.mjs';
import { collectState } from './deliver-check.mjs';

fakeGitFile();

const here = dirname(fileURLToPath(import.meta.url));
const guard = join(here, 'guard.mjs');

const clean = { DEVKIT_BYPASS: '', DEVKIT_CHANGE: '', DEVKIT_BRANCH: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '', COMPOZY_SESSION_ID: '', CLAUDE_CODE_SESSION_ID: '' };
const FIELDS = 'number,headRefName,headRefOid,baseRefName,url';
const NOTHING_NOTE = '# Release note\n\npacks: []\n';

const sha = (root, rev = 'HEAD') => git(root, 'rev-parse', rev);
const viewOf = (over = {}) => ({ number: 7, headRefName: 'feat', headRefOid: '', baseRefName: 'main', ...over });
// The pull request on GitHub: what `gh pr view` answers. `headRefOid` is the local HEAD of `root` unless the test names another.
const answer = (gh, root, over = {}) => gh.set('pr-view', { stdout: viewOf({ headRefOid: sha(root), ...over }) });
// noteRepo's change `feat`, unassigned at its head, with pull request 7 open there.
function opened(opts, over) {
  const root = noteRepo(opts);
  const gh = fakeGh();
  answer(gh, root, over);
  return { root, gh };
}
const assign = (t) => { stepCommit(t.root); answer(t.gh, t.root); };

function bash(gh, cwd, command, script = guard) {
  const input = { cwd, tool_name: 'Bash', tool_input: { command }, session_id: 'S-merge' };
  return spawnNodeSync('node', [script, 'bash'], { cwd, input: JSON.stringify(input), encoding: 'utf8', env: { ...gh.env, ...clean } });
}
const passes = (r, what) => {
  assert.equal(r.status, 0, `${what}: ${r.stderr}`);
  assert.equal(r.stderr, '', what);
};
const refused = (r, reason, what) => {
  assert.equal(r.status, 2, `${what}: ${r.stderr}`);
  assert.equal(r.stderr, `devkit guard: ${reason}\n`, what);
};

// The reasons, written out here by label and never read from the table under test.
const pr = (n, h) => `gh pr merge of pull request #${n} (${h}): `;
const runStep = (n) => `; run node ${here}/release-merge.mjs --assign --base main in the change's worktree, push, then merge. gh pr merge ${n} --disable-auto still runs.`;
const stillOff = (n) => `. gh pr merge ${n} --disable-auto still runs.`;
const REASON = {
  unassigned: (head, { n = 7, h = 'feat' } = {}) => `${pr(n, h)}the release of change feat is unassigned at the pull request's head ${head.slice(0, 7)}${runStep(n)}`,
  stale: () => `${pr(7, 'feat')}the release of change feat is stale: it was assigned before origin/main moved${runStep(7)}`,
  hand: (paths) => `${pr(7, 'feat')}the release lines of change feat are edited by hand (${paths})${runStep(7)}`,
  error: (why) => `${pr(7, 'feat')}the release of change feat cannot be computed (${why})${runStep(7)}`,
  errorNoId: (why) => `${pr(7, 'feat')}the release cannot be computed (${why})${runStep(7)}`,
  prView: (why) => `gh pr merge: the guard cannot read the pull request (${why}). gh pr merge --disable-auto still runs.`,
  headNotFetched: (head) => `${pr(7, 'feat')}its head ${head} is not fetched in this clone; git fetch origin feat${stillOff(7)}`,
  baseMissing: () => `${pr(7, 'feat')}origin/main is missing; git fetch origin main${stillOff(7)}`,
};

// Invariant: the merge of an unassigned change is refused and the assigned one passes. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-1 with --auto an unassigned note at the head refuses the merge naming the change and the step, and the step commit as the head passes', () => {
  const t = opened();
  const before = sha(t.root);
  refused(bash(t.gh, t.root, `gh pr merge 7 --auto --merge --match-head-commit ${before}`), REASON.unassigned(before), 'unassigned');
  assign(t);
  passes(bash(t.gh, t.root, `gh pr merge 7 --auto --merge --match-head-commit ${sha(t.root)}`), 'assigned');
});

// Invariant: a direct merge is judged as an auto-merge is. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-1 without --auto the direct merges gh pr merge 7 --squash and gh pr merge 7 are refused while unassigned and pass once assigned', () => {
  const t = opened();
  const before = sha(t.root);
  for (const command of ['gh pr merge 7 --squash', 'gh pr merge 7']) refused(bash(t.gh, t.root, command), REASON.unassigned(before), command);
  assign(t);
  for (const command of ['gh pr merge 7 --squash', 'gh pr merge 7']) passes(bash(t.gh, t.root, command), command);
});

// Invariant: an assignment made before the base moved does not merge. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-2 an assigned release is refused as stale once origin/main moves and passes before the move', () => {
  const t = opened();
  assign(t);
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'before the move');
  baseReleases(t.root, { 'src/b.ts': 'b\n' });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.stale(), 'after the move');
});

// Invariant: release lines edited by hand do not merge. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-2 a pack version set by hand at the head is refused naming the manifest, and the lines the step writes pass', () => {
  const t = opened();
  put(t.root, { [REL_FILE]: readFileSync(join(t.root, REL_FILE), 'utf8').replace('"version": "1.0.0"', '"version": "9.9.9"') });
  commitAll(t.root, 'a version by hand');
  answer(t.gh, t.root);
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.hand(REL_FILE), 'edited by hand');
  const stepped = opened();
  assign(stepped);
  passes(bash(stepped.gh, stepped.root, 'gh pr merge 7 --auto'), 'the step lines');
});

// Invariant: a release the reader cannot compute refuses the merge with the reader message. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-2 a note listing a pack the project does not have is refused as cannot be computed, and the fixture note is not', () => {
  const bad = opened({ note: '# Release note\n\npacks:\n- devkit-nope: patch\n\n## a title\n\n- a body\n' });
  refused(bash(bad.gh, bad.root, 'gh pr merge 7 --auto'), REASON.error('release.md: packs: devkit-nope is not a pack of this project'), 'unknown pack');
  const good = opened();
  refused(bash(good.gh, good.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(good.root)), 'the fixture note');
});

// Invariant: the head GitHub reports is judged, never the local HEAD. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-3 the assigned head passes with --auto and direct while the local HEAD is later, and the commit before the step is refused', () => {
  const t = opened();
  const before = sha(t.root);
  assign(t);
  const assigned = sha(t.root);
  put(t.root, { [REL_FILE]: readFileSync(join(t.root, REL_FILE), 'utf8').replace('"version": "1.1.0"', '"version": "9.9.9"') });
  commitAll(t.root, 'a later local commit');
  passes(bash(t.gh, t.root, `gh pr merge 7 --auto --merge --match-head-commit ${assigned}`), 'with --auto');
  passes(bash(t.gh, t.root, 'gh pr merge 7 --merge'), 'direct');
  answer(t.gh, t.root, { headRefOid: before });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --merge'), REASON.unassigned(before), 'the commit before the step');
});

// Invariant: an assignment that was not pushed does not count. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-3 an assignment made only locally is refused as unassigned, and passes once the pull request head is the step commit', () => {
  const t = opened();
  const pushed = sha(t.root);
  git(t.root, 'push', '-q', 'origin', 'feat');
  stepCommit(t.root);
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.unassigned(pushed), 'only local');
  answer(t.gh, t.root);
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'pushed');
});

// Invariant: turning auto-merge off is never judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 --disable-auto on an unassigned head passes silently with no gh call, and --auto on the same head is refused', () => {
  const t = opened();
  passes(bash(t.gh, t.root, 'gh pr merge 7 --disable-auto'), '--disable-auto');
  assert.deepEqual(t.gh.calls(), []);
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(t.root)), '--auto');
});

// Invariant: a change with no release note is not judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a change with no release.md passes, and the same change with the note is refused', () => {
  const none = opened({ note: null });
  passes(bash(none.gh, none.root, 'gh pr merge 7 --auto'), 'no note');
  const noted = opened();
  refused(bash(noted.gh, noted.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(noted.root)), 'with the note');
});

// Invariant: a project that names no release file is not judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a config with no devkit.release_tag passes with no gh call, and one with it is refused', () => {
  const unset = opened({ config: 'schema: devkit-lite\n' });
  passes(bash(unset.gh, unset.root, 'gh pr merge 7 --auto'), 'no release_tag');
  assert.deepEqual(unset.gh.calls(), []);
  const set = opened({ config: `schema: devkit-lite\n${REL_CONFIG}` });
  refused(bash(set.gh, set.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(set.root)), 'with release_tag');
});

// Invariant: a project that did not adopt devkit is silent. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a spec-driven project and a folder with no openspec pass silently with no gh call, and devkit-lite is refused', () => {
  const other = opened({ config: `schema: spec-driven\n${REL_CONFIG}` });
  passes(bash(other.gh, other.root, 'gh pr merge 7 --auto'), 'spec-driven');
  passes(bash(other.gh, tmpFolder('devkit-plain-'), 'gh pr merge 7 --auto'), 'no openspec');
  assert.deepEqual(other.gh.calls(), []);
  const adopted = opened();
  refused(bash(adopted.gh, adopted.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(adopted.root)), 'devkit-lite');
});

// Invariant: the pull request of a train is not judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 the train pull request passes with the train loop --auto merge and with the direct merge, and the same commit under head feat is refused', () => {
  const t = opened(undefined, { number: 3, headRefName: 'train/3' });
  const head = sha(t.root);
  passes(bash(t.gh, t.root, `gh pr merge 3 --auto --merge --match-head-commit ${head}`), 'auto');
  passes(bash(t.gh, t.root, `gh pr merge 3 --merge --match-head-commit ${head} --body "Merged."`), 'direct');
  answer(t.gh, t.root, { number: 3 });
  refused(bash(t.gh, t.root, `gh pr merge 3 --auto --merge --match-head-commit ${head}`), REASON.unassigned(head, { n: 3 }), 'head feat');
});

// Invariant: an archive pull request, whose change folder moved, is not judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 an archive head that moves the folder passes, and the commit before the move under the same head is refused', () => {
  const t = opened(undefined, { headRefName: 'chore/archive-feat' });
  const before = sha(t.root);
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.unassigned(before, { h: 'chore/archive-feat' }), 'before the move');
  mkdirSync(join(t.root, 'openspec', 'changes', 'archive'), { recursive: true });
  git(t.root, 'mv', 'openspec/changes/feat', 'openspec/changes/archive/2026-12-12-feat');
  commitAll(t.root, 'archive feat');
  answer(t.gh, t.root, { headRefName: 'chore/archive-feat' });
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'moved');
});

// Invariant: a pull request to the test branch of the two-PR model merges before the release step. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 under two-prs a pull request to the test branch passes and one to main is refused', () => {
  const config = `schema: devkit-lite\n${REL_CONFIG}  delivery:\n    model: two-prs\n    base: main\n    test_branch: develop\n`;
  const t = opened({ config }, { baseRefName: 'develop' });
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'base develop');
  answer(t.gh, t.root);
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(t.root)), 'base main');
});

// Invariant: the admin merge keeps its destructive-git reason, ahead of the release rule. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 gh pr merge --admin keeps the git rule reason with no gh call, and --auto gives the release reason', () => {
  const t = opened();
  const admin = bash(t.gh, t.root, 'gh pr merge 7 --admin');
  assert.equal(admin.status, 2, admin.stderr);
  assert.match(admin.stderr, /gh pr merge --admin bypasses branch protection/);
  assert.deepEqual(t.gh.calls(), []);
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(t.root)), '--auto');
});

// The change worktree on `feat` and another checkout of the same project on `main`. `openspec/changes/` is in the tree of
// main, as in a real project, so the other checkout is a project too.
function withMainCheckout() {
  const t = opened({ files: { ...releaseLayout(), 'openspec/changes/archive/.gitkeep': '' } });
  const main = join(tmpFolder('devkit-main-'), 'main');
  git(t.root, 'worktree', 'add', '-q', main, 'main');
  return { ...t, main };
}

// Invariant: a merge named from another checkout gets the verdict of the change worktree. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-5 by number from a checkout on main the verdict and reason are those of the change worktree, refused then passing once assigned', () => {
  const t = withMainCheckout();
  const own = bash(t.gh, t.root, 'gh pr merge 7 --auto');
  const other = bash(t.gh, t.main, 'gh pr merge 7 --auto');
  refused(other, REASON.unassigned(sha(t.root)), 'from main');
  assert.equal(other.stderr, own.stderr);
  assign(t);
  passes(bash(t.gh, t.main, 'gh pr merge 7 --auto'), 'assigned, from main');
});

// Invariant: the pull request may be named by branch, by URL or not at all. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-5 by branch and by URL from a checkout on main give the same verdicts, and with no selector gh is asked with no positional word', () => {
  const t = withMainCheckout();
  const url = 'https://github.com/o/r/pull/7';
  const reason = REASON.unassigned(sha(t.root));
  refused(bash(t.gh, t.main, 'gh pr merge feat --auto'), reason, 'by branch');
  refused(bash(t.gh, t.main, `gh pr merge ${url} --auto`), reason, 'by URL');
  refused(bash(t.gh, t.main, 'gh pr merge --auto'), reason, 'no selector');
  assert.deepEqual(t.gh.calls(), [
    ['pr', 'view', 'feat', '--json', FIELDS],
    ['pr', 'view', url, '--json', FIELDS],
    ['pr', 'view', '--json', FIELDS],
  ]);
  assign(t);
  passes(bash(t.gh, t.main, 'gh pr merge feat --auto'), 'by branch, assigned');
  passes(bash(t.gh, t.main, `gh pr merge ${url} --auto`), 'by URL, assigned');
});

// Invariant: a pull request view that fails refuses the merge, and auto-merge can still be turned off. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-6 a failed pull request view is refused quoting the gh error line, and --disable-auto passes', () => {
  const t = opened();
  t.gh.set('pr-view', { exit: 1, stderr: 'GraphQL: Could not resolve to a PullRequest\n' });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.prView('GraphQL: Could not resolve to a PullRequest'), 'view failed');
  passes(bash(t.gh, t.root, 'gh pr merge 7 --disable-auto'), '--disable-auto');
});

// Invariant: a head the clone does not have refuses the merge and nothing is fetched. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-6 a head that is not fetched is refused naming git fetch origin feat, and --disable-auto passes', () => {
  const head = 'f'.repeat(40);
  const t = opened(undefined, { headRefOid: head });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.headNotFetched(head), 'head not fetched');
  passes(bash(t.gh, t.root, 'gh pr merge 7 --disable-auto'), '--disable-auto');
});

// Invariant: a note that cannot be parsed refuses the merge. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-6 a release.md with no packs line is refused naming the file and the reader message, and --disable-auto passes', () => {
  const t = opened({ note: '# Release note\n\n## a title\n\n- a body\n' });
  const r = bash(t.gh, t.root, 'gh pr merge 7 --auto');
  assert.equal(r.status, 2, r.stderr);
  const start = `devkit guard: ${pr(7, 'feat')}openspec/changes/feat/release.md at the head cannot be parsed (release.md: `;
  assert.ok(r.stderr.startsWith(start), r.stderr);
  assert.ok(r.stderr.endsWith(`)${stillOff(7)}\n`), r.stderr);
  passes(bash(t.gh, t.root, 'gh pr merge 7 --disable-auto'), '--disable-auto');
});

// Invariant: with no remote-tracking base the release cannot be judged, so the merge is refused. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-6 a missing origin/main is refused naming git fetch origin main, and --disable-auto passes', () => {
  const t = opened();
  git(t.root, 'update-ref', '-d', 'refs/remotes/origin/main');
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.baseMissing(), 'base missing');
  passes(bash(t.gh, t.root, 'gh pr merge 7 --disable-auto'), '--disable-auto');
});

// Invariant: every merge segment of a command is judged in its own folder, and quoted words are not commands. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-1 a compound command and a cd into the worktree are refused, and a quoted gh pr merge passes with no gh call', () => {
  const t = opened();
  passes(bash(t.gh, t.root, 'echo "gh pr merge 7 --auto"'), 'quoted');
  assert.deepEqual(t.gh.calls(), []);
  const reason = REASON.unassigned(sha(t.root));
  refused(bash(t.gh, t.root, 'git status && gh pr merge 7 --auto'), reason, 'after &&');
  refused(bash(t.gh, tmpFolder('devkit-plain-'), `cd ${t.root} && gh pr merge 7 --auto`), reason, 'after cd');
});

// Invariant: a guard.mjs copied without its pack refuses rather than passes. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-6 guard.mjs alone, without deliver-check.mjs, refuses the merge naming the reader, and --disable-auto passes', () => {
  const t = opened();
  const lone = join(tmpFolder('devkit-lone-'), 'guard.mjs');
  cpSync(guard, lone);
  const r = bash(t.gh, t.root, 'gh pr merge 7 --auto', lone);
  assert.equal(r.status, 2, r.stderr);
  assert.ok(r.stderr.startsWith('devkit guard: gh pr merge: the guard cannot judge the release: deliver-check.mjs could not be loaded beside guard.mjs ('), r.stderr);
  assert.ok(r.stderr.endsWith('). gh pr merge --disable-auto still runs.\n'), r.stderr);
  passes(bash(t.gh, t.root, 'gh pr merge 7 --disable-auto', lone), '--disable-auto');
});

// Invariant: the segment reader finds the selector and the repository past the options that take a word. Layer: prMergeCall of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-5 prMergeCall reads the selector after --auto, -R, --match-head-commit and --body and the repo from -R and --repo=, and is null for other commands and --disable-auto', () => {
  const read = (selector, repo = null) => ({ selector, repo, unreadable: null });
  assert.deepEqual(GUARD.prMergeCall('gh pr merge --auto 7'), read('7'));
  assert.deepEqual(GUARD.prMergeCall('gh pr merge -R o/r 7'), read('7', 'o/r'));
  assert.deepEqual(GUARD.prMergeCall('gh pr merge --match-head-commit abc 7'), read('7'));
  assert.deepEqual(GUARD.prMergeCall('gh pr merge --body "" 7'), read('7'));
  assert.deepEqual(GUARD.prMergeCall('gh pr merge 7 --repo=o/r'), read('7', 'o/r'));
  assert.deepEqual(GUARD.prMergeCall('gh pr merge --auto'), read(null));
  for (const text of ['gh pr view 7', 'gh pr mergeable', 'xgh pr merge 7', 'gh pr merge 7 --disable-auto']) {
    assert.equal(GUARD.prMergeCall(text), null, text);
  }
});

// Invariant: only the words of the merge command itself name the pull request or turn the rule off. Layer: prMergeCall and the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-5 shell syntax is never the selector, and --disable-auto counts only among the words of the merge itself', () => {
  const none = { selector: null, repo: null, unreadable: null };
  assert.deepEqual(GUARD.prMergeCall('gh pr merge 2>&1'), none, 'a descriptor redirection');
  assert.deepEqual(GUARD.prMergeCall('gh pr merge | tail -5'), none, 'a pipe');
  assert.deepEqual(GUARD.prMergeCall('gh pr merge > out.txt'), none, 'a redirection to a file');
  assert.deepEqual(GUARD.prMergeCall('gh pr merge # note'), none, 'a comment');
  assert.deepEqual(GUARD.prMergeCall('gh pr merge --match-head-commit $(git rev-parse HEAD)'), none, 'a command substitution');
  assert.equal(GUARD.prMergeCall('gh pr merge 2>&1 7 --auto')?.selector, '7', 'the selector after a redirection');
  assert.notEqual(GUARD.prMergeCall('gh pr merge 7 --auto | grep -- --disable-auto'), null, '--disable-auto after a pipe');
  assert.notEqual(GUARD.prMergeCall('gh pr merge 7 --auto # --disable-auto'), null, '--disable-auto in a comment');
  assert.equal(GUARD.prMergeCall('gh pr merge 7 2>&1 --disable-auto'), null, '--disable-auto after a redirection');

  const t = opened();
  const reason = REASON.unassigned(sha(t.root));
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto # --disable-auto'), reason, 'in a comment');
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto | grep -- --disable-auto'), reason, 'after a pipe');
  refused(bash(t.gh, t.root, 'gh pr merge 7 --disable-auto | gh pr merge 7 --auto'), reason, 'a second merge after a pipe');
  passes(bash(t.gh, t.root, 'gh pr merge 7 \\\n  --disable-auto'), 'on a continued line');
  assign(t);
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto 2>&1 | tail -5'), 'assigned, with a redirection and a pipe');
});

// Invariant: a selector or repository that is not plain text is reported, never guessed. Layer: prMergeCall of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-6 prMergeCall marks a quoted, variable or backtick selector and a variable repo as unreadable, and not a number, a branch or a URL', () => {
  for (const word of ['""', "''", '$PR', '`id`']) {
    assert.equal(GUARD.prMergeCall(`gh pr merge ${word} --auto`).unreadable, `the selector ${word} is not plain text`, word);
  }
  assert.equal(GUARD.prMergeCall('gh pr merge 7 --repo $R').unreadable, 'the repository $R is not plain text');
  for (const word of ['7', 'feat', 'https://github.com/o/r/pull/7']) {
    assert.equal(GUARD.prMergeCall(`gh pr merge ${word} --auto`).unreadable, null, word);
  }
});

const CALL = { selector: '7', repo: null, unreadable: null };
const ran = (over) => ({ status: 0, stdout: '', stderr: '', ...over });
const failedSpawn = (code, over) => ran({ status: null, error: Object.assign(new Error(`spawnSync gh ${code}`), { code }), ...over });

// Invariant: each way the view can fail has its own why, and a whole answer goes on. Layer: releaseMergeProblem of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-6 releaseMergeProblem gives pr-view its own why for a missing gh, a timeout, non-JSON output and no headRefOid, and a full answer goes on', async () => {
  const root = noteRepo();
  const judge = (result) => GUARD.releaseMergeProblem(root, root, CALL, { gh: () => result });
  assert.equal(await judge(failedSpawn('ENOENT')), REASON.prView('gh is not installed'));
  assert.equal(await judge(failedSpawn('ETIMEDOUT', { signal: 'SIGTERM' })), REASON.prView('gh pr view timed out after 6 s'));
  assert.equal(await judge(ran({ stdout: 'nope' })), REASON.prView('gh pr view printed no pull request'));
  assert.equal(await judge(ran({ stdout: JSON.stringify(viewOf({ headRefOid: undefined })) })), REASON.prView('gh pr view printed no pull request'));
  const head = 'f'.repeat(40);
  assert.equal(await judge(ran({ stdout: JSON.stringify(viewOf({ headRefOid: head })) })), REASON.headNotFetched(head));
  assert.deepEqual(Object.keys(GUARD.PR_MERGE_REASONS).sort(), ['base-missing', 'error', 'hand', 'head-not-fetched', 'load', 'note-unparsable', 'pr-view', 'stale', 'unassigned']);
});

// Invariant: a head with no merge base with the base branch cannot be computed. Layer: releaseMergeProblem of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-2 releaseMergeProblem refuses an orphan head as cannot be computed with no change id, and not a head that has a merge base', async () => {
  const root = noteRepo();
  const orphan = git(root, 'commit-tree', sha(root, 'HEAD^{tree}'), '-m', 'orphan');
  const judge = (head) => GUARD.releaseMergeProblem(root, root, CALL, { gh: () => ran({ stdout: JSON.stringify(viewOf({ headRefOid: head })) }) });
  assert.equal(await judge(orphan), REASON.errorNoId('the head and origin/main have no merge base'));
  assert.equal(await judge(sha(root)), REASON.unassigned(sha(root)));
  const gh = fakeGh();
  answer(gh, root, { headRefOid: orphan });
  refused(bash(gh, root, 'gh pr merge 7 --auto'), REASON.errorNoId('the head and origin/main have no merge base'), 'the hook');
  passes(bash(gh, root, 'gh pr merge 7 --disable-auto'), '--disable-auto');
});

// Invariant: the view is asked for the pull request the command names, in the segment folder. Layer: releaseMergeProblem of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-5 releaseMergeProblem passes --repo o/r and the selector to gh pr view in the segment folder, and no --repo word without one', async () => {
  const root = noteRepo();
  const dir = join(root, 'src');
  const calls = [];
  const gh = (...call) => { calls.push(call); return ran({ status: 1, stderr: 'no\n' }); };
  await GUARD.releaseMergeProblem(root, dir, { ...CALL, repo: 'o/r' }, { gh });
  await GUARD.releaseMergeProblem(root, dir, CALL, { gh });
  assert.deepEqual(calls, [
    [dir, ['pr', 'view', '7', '--repo', 'o/r', '--json', FIELDS]],
    [dir, ['pr', 'view', '7', '--json', FIELDS]],
  ]);
});

const ZED = { 'openspec/changes/zed/release.md': NOTHING_NOTE };

// Invariant: each noted folder the head changes is judged, and the refusal names the one that does not pass. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-1 a head changing feat unassigned and zed assigned is refused naming feat and not zed, and zed alone passes', () => {
  const both = opened({ extra: ZED });
  const r = bash(both.gh, both.root, 'gh pr merge 7 --auto');
  refused(r, REASON.unassigned(sha(both.root)), 'both folders');
  assert.doesNotMatch(r.stderr, /change zed/);
  const alone = opened({ note: null, adr: false, extra: ZED });
  passes(bash(alone.gh, alone.root, 'gh pr merge 7 --auto'), 'zed alone');
});

// Invariant: a note that releases nothing is assigned at once and still goes stale. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-2 a packs: [] note passes while origin/main is in the head and is stale once the base moves', () => {
  const t = opened({ note: NOTHING_NOTE, adr: false });
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'current');
  baseReleases(t.root, { 'src/b.ts': 'b\n' });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.stale(), 'base moved');
});

// Invariant: the ADR half of the release is part of the assignment, read at the pull request's head. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-2 from a checkout on main a packs: [] note with an unnumbered ADR is refused as unassigned, and a step that left the ADR unnumbered as edited by hand', () => {
  const nothing = opened({ note: NOTHING_NOTE, files: { ...releaseLayout(), 'openspec/changes/archive/.gitkeep': '' } });
  const main = join(tmpFolder('devkit-main-'), 'main');
  git(nothing.root, 'worktree', 'add', '-q', main, 'main');
  refused(bash(nothing.gh, main, 'gh pr merge 7 --auto'), REASON.unassigned(sha(nothing.root)), 'packs: [] with an ADR');
  const half = withMainCheckout();
  stepCommit(half.root, { adr: false });
  answer(half.gh, half.root);
  refused(bash(half.gh, half.main, 'gh pr merge 7 --auto'), REASON.hand('docs/adr/feat.md'), 'the ADR left unnumbered');
});

// Invariant: a noted change that passes does not end the judgment of the ones after it. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-1 an assigned folder that sorts before the unassigned feat still ends in the refusal of feat', () => {
  const t = opened({ extra: { 'openspec/changes/aaa/release.md': NOTHING_NOTE } });
  const r = bash(t.gh, t.root, 'gh pr merge 7 --auto');
  refused(r, REASON.unassigned(sha(t.root)), 'aaa then feat');
  assert.doesNotMatch(r.stderr, /change aaa/);
});

// Invariant: only the noted folders the head changes since its merge base are judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 an unassigned note of another change on main is not judged, at the head nor after main changes it', () => {
  // `aaa` sorts before `feat`: judging it would show in the reason.
  const other = 'openspec/changes/aaa/release.md';
  const note = (title) => `# Release note\n\npacks:\n- devkit-core: major\n\n## ${title}\n\n- a body\n`;
  const t = opened({ files: { ...releaseLayout(), [other]: note('another change') } });
  assign(t);
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'another note on main');
  baseReleases(t.root, { [other]: note('another change, reworded') });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.stale(), 'main changed the other note');
});

// Invariant: gh is run in the folder of the command segment, which is where it reads the repository and the branch from. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-5 after cd into the change worktree the hook runs gh in that folder, not in the session folder', () => {
  const t = withMainCheckout();
  const wrap = tmpFolder('devkit-gh-pwd-');
  const log = join(wrap, 'pwd.log');
  writeFileSync(join(wrap, 'gh'), `#!/bin/bash\npwd -P >> '${log}'\nexec '${join(t.gh.bin, 'gh')}' "$@"\n`);
  chmodSync(join(wrap, 'gh'), 0o755);
  const gh = { env: { ...t.gh.env, PATH: `${wrap}:${t.gh.env.PATH}` } };
  refused(bash(gh, t.main, `cd ${t.root} && gh pr merge --auto`), REASON.unassigned(sha(t.root)), 'after cd');
  assert.equal(readFileSync(log, 'utf8'), `${realpathSync(t.root)}\n`);
});

// Invariant: each merge of a command is judged, not only the first. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-1 of two merges in one command the second, unassigned, refuses after the first, assigned, passes', () => {
  const t = opened();
  const before = sha(t.root);
  stepCommit(t.root);
  t.gh.set('pr-view', { stdout: viewOf({ headRefOid: sha(t.root) }) }, 1);
  t.gh.set('pr-view', { stdout: viewOf({ number: 8, headRefOid: before }) }, 2);
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto && gh pr merge 8 --auto'), REASON.unassigned(before, { n: 8 }), 'the second merge');
  assert.deepEqual(t.gh.calls().map((c) => c[2]), ['7', '8']);
});

// Invariant: the real gh runner is bounded, so a view that does not answer refuses inside the hook's own time. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-6 a pull request view that takes longer than 6 s is refused as timed out', () => {
  const t = opened();
  t.gh.set('pr-view', { stdout: viewOf({ headRefOid: sha(t.root) }), sleep: 7000 });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.prView('gh pr view timed out after 6 s'), 'slow view');
});

// Invariant: turning auto-merge off passes whatever the rule cannot read. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 --disable-auto passes with a failed view, an unfetched head, an unparsable note and a missing base, each refused with --auto', () => {
  const failed = opened();
  failed.gh.set('pr-view', { exit: 1, stderr: 'no pull request\n' });
  const unfetched = opened(undefined, { headRefOid: 'f'.repeat(40) });
  const unparsable = opened({ note: '# Release note\n' });
  const noBase = opened(undefined, { baseRefName: 'gone' });
  for (const [what, t] of Object.entries({ failed, unfetched, unparsable, noBase })) {
    assert.equal(bash(t.gh, t.root, 'gh pr merge 7 --auto').status, 2, what);
    passes(bash(t.gh, t.root, 'gh pr merge 7 --disable-auto'), what);
  }
});

const NOTE_PATH = 'openspec/changes/feat/release.md';
// A repository whose main already holds the note of `feat`: the branch adds to its folder, as a tick after the delivery does.
const delivered = (adr) => opened({ files: { ...releaseLayout(), [NOTE_PATH]: NOTE_TEXT }, note: null, adr });

// Invariant: a change whose release note the merge base holds was delivered and is not judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a further pull request of a delivered change with an unnumbered ADR passes, and one whose note main does not hold is refused', () => {
  const t = delivered(true);
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'note on main');
  const fresh = opened();
  refused(bash(fresh.gh, fresh.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(fresh.root)), 'note only on the head');
});

// Invariant: a delivered change needs no ADR to be left alone. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a further pull request of a delivered change with no ADR passes, and one whose note main does not hold is refused', () => {
  const t = delivered(false);
  passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'note on main');
  const fresh = opened({ adr: false });
  refused(bash(fresh.gh, fresh.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(fresh.root)), 'note only on the head');
});

// Invariant: the loop and the guard read "delivered" from the same commit, the merge base of the head and origin/<base>
// (AC-1). Layer: collectState of deliver-check.mjs beside releaseMergeProblem of guard.mjs. Suite: guard-pr-merge.
test('delivered-change-release-asked-again AC-1 parity: the loop leaves a change alone exactly when the guard\'s merge rule passes it as delivered', async () => {
  const onTip = opened();
  baseReleases(onTip.root, { [NOTE_PATH]: NOTE_TEXT });
  const cases = [
    ['delivered', delivered(true), true],
    ['note on the head only', opened(), false],
    ['note on the tip only', onTip, false],
  ];
  for (const [label, t, left] of cases) {
    answer(t.gh, t.root, { state: 'OPEN' });
    const view = JSON.stringify(viewOf({ headRefOid: sha(t.root) }));
    const problem = await GUARD.releaseMergeProblem(t.root, t.root, CALL, { gh: () => ran({ stdout: view }) });
    const { release } = collectState(t.root, 'feat', { env: { ...t.gh.env, ...clean } });
    assert.equal(problem === null, left, `${label}: the guard answered ${problem}`);
    assert.equal(release.delivered === true, problem === null, `${label}: the loop read ${JSON.stringify(release)}`);
  }
});

// Invariant: delivery is read at the merge base, not at the tip of the base. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a note that reached origin/main only after the branch left it is still judged', () => {
  const t = opened();
  baseReleases(t.root, { [NOTE_PATH]: NOTE_TEXT });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(t.root)), 'note on the tip only');
});

const urlOf = (repository, n = 7) => `https://github.com/${repository}/pull/${n}`;
// The change `feat`, unassigned, in a clone whose origin is `remote`, with pull request 7 at `url`.
function cloneOf(remote, url) {
  const t = opened();
  git(t.root, 'remote', 'set-url', 'origin', remote);
  answer(t.gh, t.root, url === undefined ? {} : { url });
  return t;
}
const judged = (t, what) => refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(t.root)), what);
const leftAlone = (t, what) => passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), what);
const OWN = 'https://github.com/acme/widgets';

// Invariant: a pull request of a repository no remote names is not judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 gh pr merge 5 -R other/repo with a head the clone lacks passes, and the own repository under the same command is refused', () => {
  const t = cloneOf('git@github.com:acme/widgets.git');
  answer(t.gh, t.root, { number: 5, headRefOid: 'f'.repeat(40), url: urlOf('other/repo', 5) });
  passes(bash(t.gh, t.root, 'gh pr merge 5 -R other/repo'), 'other repository');
  answer(t.gh, t.root, { number: 5, url: urlOf('acme/widgets', 5) });
  refused(bash(t.gh, t.root, 'gh pr merge 5 -R acme/widgets'), REASON.unassigned(sha(t.root), { n: 5 }), 'own repository');
});

// Invariant: a repository is the same in any letter case. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a URL of the own repository in another letter case is judged', () => {
  judged(cloneOf(OWN, 'https://GitHub.com/ACME/Widgets/pull/7'), 'letter case');
});

// Invariant: an answer with no URL is judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a pull request view with no url is judged', () => {
  judged(cloneOf(OWN), 'no url');
});

// Invariant: a clone that names no repository cannot tell, so it judges. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a clone whose only remote is a folder judges a URL of any repository', () => {
  const t = opened();
  answer(t.gh, t.root, { url: urlOf('other/repo') });
  judged(t, 'no repository remote');
});

// Invariant: each remote form names a repository by owner and name. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
for (const [form, remote] of Object.entries({
  'git@': 'git@github.com:acme/widgets',
  'ssh://': 'ssh://git@github.com/acme/widgets',
  'https://': 'https://github.com/acme/widgets',
})) {
  test(`own-pr-auto-merge-before-assign-release AC-4 a ${form} remote leaves another repository alone and judges its own`, () => {
    const t = cloneOf(remote, urlOf('other/repo'));
    leftAlone(t, 'other repository');
    answer(t.gh, t.root, { url: urlOf('acme/widgets') });
    judged(t, 'own repository');
  });
}

// Invariant: the .git suffix of a remote is no part of the name. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a remote ending in .git names the repository of the URL without it', () => {
  judged(cloneOf(`${OWN}.git`, urlOf('acme/widgets')), '.git cut');
});

// Invariant: credentials written in a remote are no part of the owner or name. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 an https remote with a user before the host still names its repository', () => {
  const t = cloneOf('https://someone@github.com/acme/widgets.git', urlOf('other/repo'));
  leftAlone(t, 'other repository');
  answer(t.gh, t.root, { url: urlOf('acme/widgets') });
  judged(t, 'own repository');
});

// Invariant: a port is no part of the owner or name. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 an ssh remote with a port still names its repository', () => {
  leftAlone(cloneOf('ssh://git@github.com:22/acme/widgets.git', urlOf('other/repo')), 'other repository');
});

// Invariant: the host is not compared, so an SSH alias names the same repository. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a clone whose remote is an SSH alias judges its own pull request', () => {
  const t = cloneOf('git@github-work:acme/widgets', urlOf('acme/widgets'));
  judged(t, 'alias');
  answer(t.gh, t.root, { url: urlOf('other/repo') });
  leftAlone(t, 'the alias names a repository');
});

// Invariant: the host is not compared, so ssh.github.com on port 443 names the same repository. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a clone whose remote is ssh.github.com on port 443 judges its own pull request', () => {
  judged(cloneOf('ssh://git@ssh.github.com:443/acme/widgets.git', urlOf('acme/widgets')), 'port 443');
});

// Invariant: a same-named repository on another host is judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a URL of the same owner and name on another host is judged', () => {
  judged(cloneOf(OWN, 'https://git.example.com/acme/widgets/pull/7'), 'other host');
});

// Invariant: a repository differs by its owner or by its name alone. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
for (const [part, repository] of Object.entries({ owner: 'other/widgets', name: 'acme/gadgets' })) {
  test(`own-pr-auto-merge-before-assign-release AC-4 a URL differing only in the ${part} is left alone`, () => {
    leftAlone(cloneOf(OWN, urlOf(repository)), part);
  });
}

// Invariant: any remote of the clone may name the repository. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a fork clone judges the pull request its second remote names', () => {
  const t = cloneOf('git@github.com:someone/widgets.git', urlOf('acme/widgets'));
  git(t.root, 'remote', 'add', 'upstream', 'git@github.com:acme/widgets.git');
  judged(t, 'upstream');
});

// Invariant: a remote that only contains a repository URL names none. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a folder remote that holds a repository URL in its path names no repository', () => {
  judged(cloneOf('/srv/mirrors/https://github.com/acme/widgets', urlOf('other/repo')), 'not at the start');
});

// Invariant: a repository is exactly an owner and a name. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-4 a remote with a longer path than owner and name names no repository', () => {
  judged(cloneOf('https://gitlab.example.com/group/team/widgets', urlOf('other/repo')), 'not to the end');
});

// Invariant: only a pull request URL names a repository, and one that cannot be read is judged. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
for (const [what, url] of Object.entries({
  'text before https': `see ${urlOf('other/repo')}`,
  'words after the number': `${urlOf('other/repo')}/files`,
  'no number': 'https://github.com/other/repo/pull/new',
})) {
  test(`own-pr-auto-merge-before-assign-release AC-4 a URL with ${what} cannot be read and is judged`, () => {
    judged(cloneOf(OWN, url), what);
  });
}

// Invariant: every remote form that names a repository is read, and nothing else is. Layer: `namesAnotherRepository` of guard.mjs, through the bash hook. Suite: guard-pr-merge.
describe('guard-other-modes-crash AC-6 remote forms', () => {
  const ownAndOther = (remote) => {
    const t = cloneOf(remote, urlOf('other/repo'));
    leftAlone(t, `${remote}: another repository`);
    answer(t.gh, t.root, { url: urlOf('acme/widgets') });
    judged(t, `${remote}: its own repository`);
  };

  test('guard-other-modes-crash AC-6 a short-form remote without a user leaves another repository alone and judges its own', () => {
    ownAndOther('github.com:acme/widgets');
  });

  test('guard-other-modes-crash AC-6 a short-form remote with another user names its repository', () => {
    ownAndOther('org-123@github.com:acme/widgets.git');
  });

  test('guard-other-modes-crash AC-6 a remote ending in a slash names its repository', () => {
    for (const remote of [`${OWN}/`, 'git@github.com:acme/widgets/']) ownAndOther(remote);
  });

  test('guard-other-modes-crash AC-6 a folder remote with a colon in its path names no repository', () => {
    judged(cloneOf('/srv/mirrors/host:acme/widgets', urlOf('other/repo')), 'not at the start');
  });

  test('guard-other-modes-crash AC-6 a short-form remote with a longer path names no repository', () => {
    judged(cloneOf('git@gitlab.example.com:group/team/widgets', urlOf('other/repo')), 'not to the end');
  });
});

// Invariant: a project with a train is told to board first. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
const TRAIN_CONFIG = `schema: devkit-lite\n${REL_CONFIG}  delivery:\n    model: trunk-auto\n    train: "node suite.mjs"\n`;
test('own-pr-auto-merge-before-assign-release AC-1 in a project with a delivery train the reason says to board first, then the step for a change delivered alone', () => {
  const t = opened({ config: TRAIN_CONFIG });
  const reason = `${pr(7, 'feat')}the release of change feat is unassigned at the pull request's head ${sha(t.root).slice(0, 7)}; a change that leaves on the delivery train is not merged by hand: board it (change-loop.mjs next answers boarded). A change delivered alone: run node ${here}/release-merge.mjs --assign --base main in the change's worktree, push, then merge. gh pr merge 7 --disable-auto still runs.`;
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), reason, 'train project');
});

// Invariant: a project with no train keeps the reason it had. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-1 in a project with a delivery model and no train the reason does not speak of boarding', () => {
  const t = opened({ config: `schema: devkit-lite\n${REL_CONFIG}  delivery:\n    model: trunk-auto\n` });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.unassigned(sha(t.root)), 'no train');
});

// Invariant: a short option is read as gh reads it. Layer: prMergeCall of guard.mjs. Suite: guard-pr-merge.
for (const [what, words, selector, repo] of [
  ['-Ro/r carries its value', '-Ro/r', null, 'o/r'],
  ['-R=o/r carries its value without the sign', '-R=o/r', null, 'o/r'],
  ['-dR o/r takes the next word', '-dR o/r', null, 'o/r'],
  ['-st "" takes the next word as the subject', '-st ""', null, null],
  ['-sdt "title" 7 leaves 7 as the selector', '-sdt "title" 7', '7', null],
  ['-s=t 7 gives the sign to the flag before it', '-s=t 7', '7', null],
  ['a branch with a dash and a value letter is the selector', 'fix-typo', 'fix-typo', null],
]) {
  test(`own-pr-auto-merge-before-assign-release AC-5 prMergeCall: ${what}`, () => {
    assert.deepEqual(GUARD.prMergeCall(`gh pr merge ${words}`), { selector, repo, unreadable: null });
  });
}

// Invariant: a selector or a repository that is not plain text refuses the merge without asking GitHub. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
for (const [what, words, why] of [
  ['a variable selector', '"$PR"', 'the selector "" is not plain text'],
  ['a variable repository', '7 --repo "$R"', 'the repository "" is not plain text'],
]) {
  test(`own-pr-auto-merge-before-assign-release AC-6 ${what} is refused as unreadable with no gh call, and the number alone passes`, () => {
    const t = opened();
    assign(t);
    refused(bash(t.gh, t.root, `gh pr merge ${words} --auto`), REASON.prView(why), what);
    assert.deepEqual(t.gh.calls(), []);
    passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'plain');
  });
}

// Invariant: with no pull request named, shell syntax is not its name. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
test('own-pr-auto-merge-before-assign-release AC-5 with no pull request named, a redirection, a pipe and a comment leave gh asked for the current branch, refused unassigned and passing assigned', () => {
  const t = opened();
  const commands = ['gh pr merge --auto 2>&1 | tail -5', 'gh pr merge --auto # a note'];
  for (const command of commands) refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), command);
  assign(t);
  for (const command of commands) passes(bash(t.gh, t.root, command), command);
  assert.deepEqual(t.gh.calls(), Array(4).fill(['pr', 'view', '--json', FIELDS]));
});

// Invariant: a --disable-auto the merge command does not itself carry does not count. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
for (const [where, command] of [
  ['inside a command substitution', 'gh pr merge 7 --auto --match-head-commit $(echo --disable-auto)'],
  ['as a redirection target', 'gh pr merge 7 --auto > --disable-auto'],
]) {
  test(`own-pr-auto-merge-before-assign-release AC-4 --disable-auto ${where} does not turn the rule off`, () => {
    const t = opened();
    refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), where);
  });
}

// Invariant: the rule fetches nothing. Layer: the bash hook of guard.mjs. Suite: guard-pr-merge.
// The fake git keeps one object store for all repositories, so a fetch is observed by the clone's remote-tracking refs.
test('own-pr-auto-merge-before-assign-release AC-6 a head the clone lacks is refused as not fetched and the clone remote-tracking refs do not move', () => {
  const t = opened();
  const origin = git(t.root, 'remote', 'get-url', 'origin');
  const moved = git(origin, 'commit-tree', git(origin, 'rev-parse', 'main^{tree}'), '-p', 'main', '-m', 'only on origin');
  for (const branch of ['main', 'feat']) git(origin, 'update-ref', `refs/heads/${branch}`, moved);
  const tracking = () => git(t.root, 'for-each-ref', '--format=%(refname) %(objectname)', 'refs/remotes');
  const before = tracking();
  const head = 'f'.repeat(40);
  answer(t.gh, t.root, { headRefOid: head });
  refused(bash(t.gh, t.root, 'gh pr merge 7 --auto'), REASON.headNotFetched(head), 'not fetched');
  assert.equal(tracking(), before);
  git(t.root, 'fetch', '-q', 'origin');
  assert.notEqual(tracking(), before, 'a fetch would have moved them');
});

// Invariant: the repository `gh` would merge in is the one judged. Layer: `prMergeCall` of guard.mjs and the bash hook. Suite: guard-pr-merge.
describe('guard-other-modes-crash AC-4 repository forms', () => {
  const FIVE = [
    'gh -R acme/widgets pr merge 7 --auto',
    'gh pr -R acme/widgets merge 7 --auto',
    'gh --repo acme/widgets pr merge 7 --auto',
    'gh pr --repo=acme/widgets merge 7 --auto',
    'GH_REPO=acme/widgets gh pr merge 7 --auto',
  ];

  test('guard-other-modes-crash AC-4 prMergeCall reads every repository form and its precedence', () => {
    const forms = ['-R o/r', '-Ro/r', '-R=o/r', '--repo o/r', '--repo=o/r'];
    const rows = [
      ...forms.flatMap((form) => [[`gh ${form} pr merge 7`, ''], [`gh pr ${form} merge 7`, '']]),
      ['gh -R a/b pr merge 7 -R o/r', ''],
      ['gh pr -R a/b merge 7 --repo=o/r', ''],
      ['gh -R a/b pr -R o/r merge 7', ''],
      ['gh pr merge 7', 'GH_REPO=o/r '],
      ['gh pr -R o/r merge 7', 'GH_REPO=a/b '],
      ['gh pr merge 7 -R o/r', 'GH_REPO=a/b '],
      ['gh pr merge 7', 'FOO=1 GH_REPO=o/r '],
      ['gh pr merge 7', 'x=$(GH_REPO=o/r '],
    ];
    for (const [text, before] of rows) {
      assert.deepEqual(GUARD.prMergeCall(text, before), { selector: '7', repo: 'o/r', unreadable: null }, `${before}${text}`);
    }
    assert.deepEqual(GUARD.prMergeCall('gh pr merge 7', 'GH_REPO=a/b true | '), { selector: '7', repo: null, unreadable: null }, 'the assignment of an earlier command');
  });

  test('guard-other-modes-crash AC-4 the five forms are refused unassigned and ask gh with --repo acme/widgets', () => {
    const t = opened();
    for (const command of FIVE) refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), command);
    assert.deepEqual(t.gh.calls(), Array(FIVE.length).fill(['pr', 'view', '7', '--repo', 'acme/widgets', '--json', FIELDS]));
  });

  test('guard-other-modes-crash AC-4 a quoted repository before merge or in GH_REPO is unreadable and asks no gh', () => {
    const t = opened();
    for (const command of ['gh -R "$R" pr merge 7', 'GH_REPO="$R" gh pr merge 7']) {
      refused(bash(t.gh, t.root, command), REASON.prView('the repository "" is not plain text'), command);
    }
    refused(bash(t.gh, t.root, 'gh -R $R pr merge 7'), REASON.prView('the repository $R is not plain text'), 'a bare variable');
    assert.deepEqual(t.gh.calls(), []);
  });

  const SUBSTITUTED = REASON.prView('the repository $ is not plain text');

  test('guard-other-modes-crash AC-4 a substituted GH_REPO is unreadable and asks no gh', () => {
    const t = opened();
    for (const command of [
      'GH_REPO=$(cmd) gh pr merge 7 --auto',
      'GH_REPO=`cmd` gh pr merge 7 --auto',
      'GH_REPO=`git config x` gh pr merge 7 --auto',
    ]) refused(bash(t.gh, t.root, command), SUBSTITUTED, command);
    assert.deepEqual(t.gh.calls(), []);
    const other = 'X=$(cmd) GH_REPO=acme/widgets gh pr merge 7 --auto';
    refused(bash(t.gh, t.root, other), REASON.unassigned(sha(t.root)), other);
    assert.deepEqual(t.gh.calls(), [['pr', 'view', '7', '--repo', 'acme/widgets', '--json', FIELDS]]);
  });

  test('guard-other-modes-crash AC-4 a substituted -R before merge is unreadable and asks no gh', () => {
    const t = opened();
    for (const command of [
      'gh -R $(cmd) pr merge 7 --auto',
      'gh pr -R $(cmd) merge 7 --auto',
      'gh -R `git config x` pr merge 7 --auto',
      'gh pr -R `git config x` merge 7 --auto',
      'gh -R $(pick -R a/b) pr merge 7 --auto',
    ]) refused(bash(t.gh, t.root, command), SUBSTITUTED, command);
    passes(bash(t.gh, t.root, 'gh -R $(cmd) pr view 7'), 'no merge');
    assert.deepEqual(t.gh.calls(), []);
  });

  test('guard-other-modes-crash AC-4 prMergeCall: a run of backtick groups returns at once and an unclosed backtick stays unreadable', () => {
    for (const run of ['`a`', '``']) {
      const began = Date.now();
      assert.equal(GUARD.prMergeCall(`gh -R ${run.repeat(24)} x`), null, run);
      assert.ok(Date.now() - began < 2000, `24 of ${run} took ${Date.now() - began} ms`);
    }
    for (const text of ['gh -R `abc pr merge 7', 'gh pr -R `abc merge 7']) {
      assert.deepEqual(GUARD.prMergeCall(text), { selector: '7', repo: '`abc', unreadable: 'the repository `abc is not plain text' }, text);
    }
  });

  test('guard-other-modes-crash AC-4 a GH_REPO after then or { is read and an echo after then is no merge', () => {
    const t = opened();
    const askFor = (repo) => ['pr', 'view', '7', '--repo', repo, '--json', FIELDS];
    for (const command of [
      'if true; then GH_REPO=acme/widgets gh pr merge 7 --auto; fi',
      '{ GH_REPO=acme/widgets gh pr merge 7 --auto; }',
    ]) refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), command);
    assert.deepEqual(t.gh.calls(), [askFor('acme/widgets'), askFor('acme/widgets')]);
    const echoed = 'if true; then echo gh pr merge 7; fi';
    passes(bash(t.gh, t.root, echoed), echoed);
    assert.equal(t.gh.calls().length, 2, echoed);
    const glued = '{echo gh pr merge 7';
    refused(bash(t.gh, t.root, glued), REASON.unassigned(sha(t.root)), glued);
  });

  test('guard-other-modes-crash AC-4 a GH_REPO holding a nested substitution is unreadable and asks no gh', () => {
    const t = opened();
    const nested = 'GH_REPO=$(a $(b)) gh pr merge 7 --auto';
    refused(bash(t.gh, t.root, nested), SUBSTITUTED, nested);
    assert.deepEqual(t.gh.calls(), [], nested);
    const plain = 'GH_REPO=acme/widgets gh pr merge 7 --auto';
    refused(bash(t.gh, t.root, plain), REASON.unassigned(sha(t.root)), plain);
    assert.deepEqual(t.gh.calls(), [['pr', 'view', '7', '--repo', 'acme/widgets', '--json', FIELDS]], plain);
  });

  test('guard-other-modes-crash AC-4 prMergeCall: a run of -R= options returns at once and -R= still names the repository', () => {
    const run = `gh${' -R=a'.repeat(26)} pr view 7`;
    const began = Date.now();
    assert.equal(GUARD.prMergeCall(run), null, run);
    assert.ok(Date.now() - began < 1000, `26 of -R=a took ${Date.now() - began} ms`);
    const named = 'gh -R=acme/widgets pr merge 7';
    assert.deepEqual(GUARD.prMergeCall(named), { selector: '7', repo: 'acme/widgets', unreadable: null }, named);
  });
});

// Invariant: only a merge the shell would run is judged. Layer: `prMergeCall` and `prMergeCalls` of guard.mjs. Suite: guard-pr-merge.
describe('guard-other-modes-crash AC-5 words that merge nothing', () => {
  test('guard-other-modes-crash AC-5 help, echo, printf and comments are no merge', () => {
    const t = opened();
    for (const command of [
      'gh pr merge --help',
      'gh pr merge 7 -h',
      'echo gh pr merge 7',
      'printf gh pr merge 7',
      'X=1 echo gh pr merge 7',
      '# gh pr merge 7',
      'echo hi # ; gh pr merge 7',
    ]) passes(bash(t.gh, t.root, command), command);
    assert.deepEqual(t.gh.calls(), []);
  });

  test('guard-other-modes-crash AC-5 merges after a comment, a semicolon, a substitution or a pipe are still judged', () => {
    const t = opened();
    for (const command of [
      'gh pr merge 7 --auto # a note',
      'echo hi; gh pr merge 7',
      'echo $(gh pr merge 7)',
      'echo gh pr merge 7 | sh',
      'echo a#b; gh pr merge 7',
      'gh pr merge 7 --body -h',
      '# a note \\\ngh pr merge 7',
    ]) refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), command);
  });

  test('guard-other-modes-crash AC-5 prMergeCall: --help and -h are no merge, -h as a value is', () => {
    for (const text of ['gh pr merge --help', 'gh pr merge 7 -h']) assert.equal(GUARD.prMergeCall(text), null, text);
    assert.deepEqual(GUARD.prMergeCall('gh pr merge 7 --body -h'), { selector: '7', repo: null, unreadable: null });
  });

  test('guard-other-modes-crash AC-5 merges in a command with a backslash escape are judged', () => {
    const t = opened();
    for (const command of ['echo a\\ # x; gh pr merge 7', 'echo a\\\\\ngh pr merge 7']) {
      refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), command);
    }
    const asked = t.gh.calls().length;
    const negative = 'echo "a\\"b" gh pr merge 7';
    passes(bash(t.gh, t.root, negative), negative);
    assert.equal(t.gh.calls().length, asked, negative);
  });

  test('guard-other-modes-crash AC-5 merges in a command with a substitution or an expansion are judged', () => {
    const t = opened();
    for (const command of [
      'echo `date # now`; gh pr merge 7',
      'x=`a # b` && gh pr merge 7',
      'echo ${x:- #}; gh pr merge 7',
    ]) refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), command);
    const inside = 'echo `gh pr merge 7`';
    refused(bash(t.gh, t.root, inside), REASON.prView('the selector 7` is not plain text'), inside);
    const asked = t.gh.calls().length;
    const negative = 'echo hi # ; gh pr merge 7';
    passes(bash(t.gh, t.root, negative), negative);
    assert.equal(t.gh.calls().length, asked, negative);
  });

  test('guard-other-modes-crash AC-5 merges in a command that defines a function or an alias are judged', () => {
    const t = opened();
    for (const command of [
      'echo() { gh "$@"; }; echo gh pr merge 7',
      'alias echo=:; echo gh pr merge 7',
    ]) refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), command);
    const asked = t.gh.calls().length;
    const negative = 'printf gh pr merge 7';
    passes(bash(t.gh, t.root, negative), negative);
    assert.equal(t.gh.calls().length, asked, negative);
  });

  test('guard-other-modes-crash AC-5 a double-quoted backslash at a line end hides no merge after the string', () => {
    const t = opened();
    const merged = 'gh pr comment 7 --body "one \\\ntwo" && gh pr merge 7 --auto --subject "t"';
    refused(bash(t.gh, t.root, merged), REASON.unassigned(sha(t.root)), merged);
    const asked = t.gh.calls().length;
    const negative = 'gh pr comment 7 --body "one \\\ngh pr merge 7"';
    passes(bash(t.gh, t.root, negative), negative);
    assert.equal(t.gh.calls().length, asked, negative);
  });

  test('guard-other-modes-crash AC-5 a merge after an & that follows an echo is judged', () => {
    const t = opened();
    for (const command of ['echo ok & gh pr merge 7', 'echo >&2 gh pr merge 7']) {
      refused(bash(t.gh, t.root, command), REASON.unassigned(sha(t.root)), command);
    }
    const asked = t.gh.calls().length;
    const negative = 'echo ok gh pr merge 7';
    passes(bash(t.gh, t.root, negative), negative);
    assert.equal(t.gh.calls().length, asked, negative);
  });
});

// Invariant: the merge rule never outlives the hook's 10 s. Layer: `boundedGhRunner` and `judgeLate` of guard.mjs. Suite: guard-pr-merge.
describe('guard-other-modes-crash AC-7 one bound', () => {
  test('guard-other-modes-crash AC-7 boundedGhRunner gives each call the time left and spawns none at zero', () => {
    let at = 1000;
    const timeouts = [];
    const spawn = (command, args, options) => { timeouts.push(options.timeout); return { status: 0, stdout: '', stderr: '' }; };
    const gh = GUARD.boundedGhRunner(6000, { spawn, now: () => at });
    gh('/d', ['pr', 'view']);
    at += 4000;
    gh('/d', ['pr', 'view']);
    assert.deepEqual(timeouts, [6000, 2000]);
    for (const late of [7000, 8000]) {
      at = late;
      const r = gh('/d', ['pr', 'view']);
      assert.equal(r.error.code, 'ETIMEDOUT', `at ${late}`);
      assert.equal(r.status, null, `at ${late}`);
    }
    assert.deepEqual(timeouts, [6000, 2000], 'nothing is spawned with no time left');
  });

  test('guard-other-modes-crash AC-7 two 4 s views in one command: the second is refused as timed out', () => {
    const t = opened();
    assign(t);
    t.gh.set('pr-view', { stdout: viewOf({ headRefOid: sha(t.root) }), sleep: 4000 });
    passes(bash(t.gh, t.root, 'gh pr merge 7 --auto'), 'one view');
    refused(bash(t.gh, t.root, 'gh pr merge 7 --auto; gh pr merge 7 --auto'), REASON.prView('gh pr view timed out after 6 s'), 'two views');
  });
});
