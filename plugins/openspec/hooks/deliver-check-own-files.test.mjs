// node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-own-files.test.mjs
// deliver-check.test.mjs, part 3 of 5 (fast-suite D-6): its sections "own-files (stale-only-on-own-files D-8)" to "N4: an unlanded citation", lines 2304 to 2814 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in deliver-check-fixtures.mjs.
// The header of the file before the split: Tests for deliver-check.mjs, part 1 of 3 (suite-speed D-11; the others are deliver-check-cli.test.mjs and deliver-check-archive.test.mjs): the ship config, the staleness, the eight items, the next step and the summary, the resume and the walkthrough, the plan approval on disk and the merge mode up to the stops and the carry-over. What the three parts share is in deliver-check-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gitFacts, reviewsItem, tasksItem, acceptanceItem, nextStep, collectState } from './deliver-check.mjs';
import * as DC from './deliver-check.mjs';
import { git, gitRepo, put, commitAll, fakeGh } from './test-fixtures.mjs';
import {
  review, head, s7, changeFilesOf, CI_ENV, OWN_REVIEWERS, ownLines, ownReviews, ownEvidence, ownUnrelated, ownMergeMain, ownFilesRepo, ownBrings,
  ownMergeResolved, ownClash, ownResolve, REL_FILE, releaseLayout, noteShip, tickAll, ownFacts, relNext, relNote,
} from './deliver-check-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- own-files (stale-only-on-own-files D-8)
// A merge of the base stales the evidence and the approved or declined reviews only when it brings one of the
// change's own files. The tests reach the new exports through the DC namespace so a missing one fails its own test.

const OWN_SPARED = ['spec-reviewer', 'adr-reviewer', 'architecture-reviewer', 'security-reviewer'];
const ownGitOk = (root, ...args) => { try { git(root, ...args); return true; } catch { return false; } };
const evWhy = (root, facts) => acceptanceItem(root, 'feat', facts).reason.match(/evidence\.md is stale \(([^)]*)\)/)?.[1] ?? null;
const reviewWhys = (root, facts) => Object.fromEntries(DC.readReviews(root, 'feat', facts).map((r) => [r.name, r.why]));
const allCurrent = Object.fromEntries(OWN_REVIEWERS.map((n) => [n, null]));

test('own-files AC-1 rule: a merge of origin/main that brings only unrelated files leaves the evidence and every approved review current', () => {
  const { root } = ownFilesRepo();
  const facts = ownFacts(root);
  assert.equal(evWhy(root, facts), null);
  assert.equal(tasksItem(root, 'feat', facts).details.evidence, 'current');
  assert.equal(acceptanceItem(root, 'feat', facts).details.evidence, 'current');
  assert.deepEqual(reviewWhys(root, facts), allCurrent);
  const it = reviewsItem(root, 'feat', facts);
  assert.equal(it.status, 'met', it.reason);
  assert.deepEqual(it.details.stale, []);
});

test('own-files AC-1 rule: the base commits a merge brings in are exempt when they touch no own file', () => {
  const exempt = ownFilesRepo({ onMain: (r) => {
    put(r, { 'src/x.ts': 'x\n' });
    commitAll(r, 'X adds a product file');
    git(r, 'rm', '-q', 'src/x.ts');
    put(r, { 'src/other.ts': 'changed on main\n' });
    commitAll(r, 'Y removes it');
  } });
  assert.equal(git(exempt.root, 'diff', '--name-only', 'HEAD^1', 'HEAD'), 'src/other.ts');
  assert.equal(evWhy(exempt.root, ownFacts(exempt.root)), null, 'a product file the base added and removed is not an own file');
  assert.deepEqual(reviewWhys(exempt.root, ownFacts(exempt.root)), allCurrent);
});

test('own-files-by-content AC-6 base commits that change an own file and put it back leave the records current', () => {
  const own = ownFilesRepo({ onMain: (r) => {
    put(r, { 'src/a.ts': ownLines('line 1', 'main 12') });
    commitAll(r, 'X edits a file the branch changed');
    put(r, { 'src/a.ts': ownLines() });
    commitAll(r, 'Y puts it back');
  } });
  assert.equal(git(own.root, 'diff', '--name-only', 'HEAD^1', 'HEAD'), '', 'the merge itself brings nothing');
  assert.equal(evWhy(own.root, ownFacts(own.root)), null, 'the merge brought no change to the file');
  assert.deepEqual(reviewWhys(own.root, ownFacts(own.root)), allCurrent);
});

test('own-files AC-1 next: collectState hands open-pr, not verify or review, after an unrelated merge', () => {
  const gh = fakeGh();
  gh.set('pr-list', { stdout: [] });
  gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "feat"\n' });
  const env = { ...gh.env, ...CI_ENV };
  const step = (config, onMain, merge) => {
    const { root } = ownFilesRepo({ config, onMain, ...(merge ? { merge } : {}) });
    return nextStep(collectState(root, 'feat', { env })).step;
  };
  const config = 'schema: devkit-lite\nship:\n  devkit-lite: pr\n';
  assert.equal(step(config, ownUnrelated), 'open-pr', 'unrelated merge: the records are current, the pull request is the next step');
  assert.equal(step(config, ownClash('src/a.ts'), ownResolve('src/a.ts')), 'verify', 'own-file merge');
});

test('own-files AC-2 rule: a merge that brings a product file the branch changed is stale and names the merge and the file', () => {
  const { root, R, merged } = ownFilesRepo({ onMain: ownClash('src/a.ts'), merge: ownResolve('src/a.ts') });
  const facts = ownFacts(root);
  const why = `${s7(R)} is behind ${s7(merged)}, which touches src/a.ts`;
  assert.equal(evWhy(root, facts), why);
  assert.match(tasksItem(root, 'feat', facts).reason, new RegExp(`evidence\\.md is stale \\(${why}\\)`));
  assert.deepEqual(reviewWhys(root, facts), Object.fromEntries(OWN_REVIEWERS.map((n) => [n, why])));
  assert.equal(reviewsItem(root, 'feat', facts).status, 'open');
});

test('own-files AC-2 rule: a merge that brings a test file the branch changed stales the evidence', () => {
  const { root, R, merged } = ownFilesRepo({ onMain: ownClash('src/a.test.ts'), merge: ownResolve('src/a.test.ts') });
  const facts = ownFacts(root);
  assert.equal(evWhy(root, facts), `${s7(R)} is behind ${s7(merged)}, which touches src/a.test.ts`);
  assert.equal(tasksItem(root, 'feat', facts).details.evidence, 'stale');
  const whys = reviewWhys(root, facts);
  assert.ok(whys['code-quality-reviewer'] && whys['test-coverage-reviewer']);
});

test('own-files AC-3 rule: one own file among unrelated ones is enough and is the one named', () => {
  const { root, R, merged } = ownFilesRepo({ onMain: ownClash('src/a.ts', { 'docs/unrelated.md': 'u\n', 'src/other.ts': 'changed on main\n' }), merge: ownResolve('src/a.ts') });
  const facts = ownFacts(root);
  assert.equal(evWhy(root, facts), `${s7(R)} is behind ${s7(merged)}, which touches src/a.ts`);
  assert.ok(reviewWhys(root, facts)['code-quality-reviewer'].endsWith('which touches src/a.ts'));
});

// ---- own-files-by-content (ADR [fast-suite-own-files-by-content]): a merge of the base stales a change only when it changes the text the
// change wrote. Invariant: an own file the merge brings counts when the merge changed the lines the branch changed there, or cannot be
// compared; a base edit to other lines does not. Layer: staleness (deliver-check.mjs). Suite: deliver-check.

// The next step collectState hands for the repository ownFilesRepo builds ('open-pr' while the records are current, 'verify' once stale).
const ownNext = (onMain, merge) => {
  const gh = fakeGh();
  gh.set('pr-list', { stdout: [] });
  gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "feat"\n' });
  const { root } = ownFilesRepo({ config: 'schema: devkit-lite\nship:\n  devkit-lite: pr\n', onMain, ...(merge ? { merge } : {}) });
  return nextStep(collectState(root, 'feat', { env: { ...gh.env, ...CI_ENV } })).step;
};
// A merge of main that deletes src/a.ts by hand (main edited it, so the file still differs from the base).
const ownMergeDeleting = (root) => {
  try { git(root, 'merge', '-q', '--no-ff', '--no-commit', 'main'); } catch { /* the merge may stop on a conflict */ }
  git(root, 'rm', '-q', '-f', 'src/a.ts');
  git(root, 'commit', '-q', '-m', 'merge main, deleting the file');
};

test('own-files-by-content AC-6 a merge that edits other lines of an own file leaves the records current', () => {
  const onMain = ownBrings({ 'src/a.ts': ownLines('line 1', 'main 12') });
  const { root } = ownFilesRepo({ onMain });
  const facts = ownFacts(root);
  assert.equal(evWhy(root, facts), null);
  assert.deepEqual(reviewWhys(root, facts), allCurrent);
  assert.equal(ownNext(onMain), 'open-pr', 'collectState hands no verify');
});

test('own-files-by-content AC-6 a merge that re-brings the branch\'s text leaves the records current', () => {
  const onMain = ownBrings({ 'src/a.ts': ownLines('branch 1') });
  const { root } = ownFilesRepo({ onMain });
  assert.equal(evWhy(root, ownFacts(root)), null, 'the base already holds the branch\'s change');
  assert.deepEqual(reviewWhys(root, ownFacts(root)), allCurrent);
  assert.equal(ownNext(onMain), 'open-pr');
});

test('own-files-by-content AC-6 a hand-resolved merge on an own file is stale', () => {
  const { root, R, merged } = ownFilesRepo({ onMain: ownClash('src/a.ts'), merge: ownResolve('src/a.ts') });
  const why = `${s7(R)} is behind ${s7(merged)}, which touches src/a.ts`;
  assert.equal(evWhy(root, ownFacts(root)), why);
  assert.equal(reviewWhys(root, ownFacts(root))['security-reviewer'], why);
});

test('own-files-by-content AC-6 a moved, binary or deleted own file is stale', (t) => {
  realGit(t);
  const moved = ownFilesRepo({ onMain: (r) => { git(r, 'mv', 'src/a.ts', 'src/moved.ts'); commitAll(r, 'main moves the file'); } });
  assert.equal(evWhy(moved.root, ownFacts(moved.root)), `${s7(moved.R)} is behind ${s7(moved.merged)}, which touches src/moved.ts`, 'moved: the file the merge brings is the new path, the old one is no longer a difference from the base');
  const deleted = ownFilesRepo({ onMain: ownBrings({ 'src/a.ts': ownLines('line 1', 'main 12') }), merge: ownMergeDeleting });
  assert.equal(evWhy(deleted.root, ownFacts(deleted.root)), `${s7(deleted.R)} is behind ${s7(deleted.merged)}, which touches src/a.ts`, 'deleted');
  // A binary file both sides changed to the same bytes merges clean; the rule cannot compare it, so it counts, and the text twin does not.
  const twin = (bytes) => {
    const r = ownFilesRepo({ before: (root) => { put(root, { 'src/b.ts': bytes }); commitAll(root, 'branch changes b'); }, onMain: ownBrings({ 'src/b.ts': bytes }) });
    return DC.contentTouched(r.root, r.merged, 'src/b.ts');
  };
  assert.equal(twin('b\0\x01binary\n'), true, 'binary');
  assert.equal(twin('b text\n'), false, 'the same case as text is not touched');
});

test('own-files-by-content AC-6 a base commit counts through the merge that brings it', () => {
  const bounce = (r) => {
    put(r, { 'src/a.ts': ownLines('main 1') });
    commitAll(r, 'X changes the branch\'s line');
    put(r, { 'src/a.ts': ownLines() });
    commitAll(r, 'Y restores it');
  };
  const plain = ownFilesRepo({ onMain: bounce });
  assert.equal(evWhy(plain.root, ownFacts(plain.root)), null, 'the merge changes nothing of the file');
  const edited = ownFilesRepo({ onMain: bounce, merge: ownMergeResolved({ 'src/a.ts': ownLines('hand 1') }) });
  assert.equal(evWhy(edited.root, ownFacts(edited.root)), `${s7(edited.R)} is behind ${s7(edited.merged)}, which touches src/a.ts`, 'the merge edits the branch\'s line by hand');
});

test('own-files-by-content AC-6 contentTouched counts an overlap and a deletion point', () => {
  // The ranges: lines are closed intervals, a pure insertion or deletion is the point between two lines.
  assert.deepEqual(DC.hunkRanges('@@ -7,3 +7,0 @@\n-a\n-b\n-c\n', 'old'), [[7, 9]]);
  assert.deepEqual(DC.hunkRanges('@@ -7,3 +7,0 @@\n-a\n-b\n-c\n', 'new'), [[7.5, 7.5]], 'a deletion is a point after the line before it');
  assert.deepEqual(DC.hunkRanges('@@ -2,0 +3 @@\n+x\n', 'old'), [[2.5, 2.5]]);
  assert.deepEqual(DC.hunkRanges('@@ -2,0 +3 @@\n+x\n', 'new'), [[3, 3]]);
  assert.equal(DC.rangesTouch([[3, 5]], [[5, 8]]), true, 'an overlap');
  assert.equal(DC.rangesTouch([[3, 3]], [[4, 4]]), false, 'adjacent lines');
  assert.equal(DC.rangesTouch([[4.5, 4.5]], [[3, 6]]), true, 'a branch deletion point inside the merge\'s range');
  assert.equal(DC.rangesTouch([[4.5, 4.5]], [[5, 6]]), false, 'a deletion point outside it');
  // On a repository: other lines are not touched, an unreadable merge is.
  const { root, merged } = ownFilesRepo({ onMain: ownBrings({ 'src/a.ts': ownLines('line 1', 'main 12') }) });
  assert.equal(DC.contentTouched(root, merged, 'src/a.ts'), false, 'a clean merge of other lines');
  assert.equal(DC.contentTouched(root, '0'.repeat(40), 'src/a.ts'), true, 'a git failure');
});

test('own-files AC-4 rule: a merge that brings only release files, the bumped CHANGELOG.md resolved in the merge included, leaves the records current', () => {
  const { root } = ownFilesRepo({
    onMain: ownBrings({
      'CHANGELOG.md': '# Changelog\n\n## 1.0.1\n- main\n\n## 1.0.0\n- start\n', 'plugins/p/.claude-plugin/plugin.json': '{"version":"1.0.1"}\n',
      '.claude-plugin/marketplace.json': '{"version":"1.0.1"}\n', 'docs/catalog.md': 'catalog 2\n',
    }),
    merge: (r) => {
      try { git(r, 'merge', '-q', '--no-ff', '--no-commit', 'main'); } catch { /* the release files conflict */ }
      put(r, { 'CHANGELOG.md': '# Changelog\n\n## 1.1.0\n- feat\n\n## 1.0.1\n- main\n\n## 1.0.0\n- start\n', 'plugins/p/.claude-plugin/plugin.json': '{"version":"1.1.0"}\n' });
      git(r, 'add', '-A');
      git(r, 'commit', '-q', '-m', 'merge main, resolving the release files');
    },
  });
  assert.equal(git(root, 'rev-list', '--parents', '-n', '1', 'HEAD').split(' ').length, 3, 'a merge commit');
  const facts = ownFacts(root);
  assert.equal(evWhy(root, facts), null);
  assert.deepEqual(reviewWhys(root, facts), allCurrent);
});

test('own-files AC-5 rule: a plain product commit after an exempt merge is stale', () => {
  const { root, R } = ownFilesRepo();
  assert.equal(evWhy(root, ownFacts(root)), null);
  put(root, { 'src/unrelated.ts': 'u\n' });
  const P = commitAll(root, 'product after the merge');
  const facts = ownFacts(root);
  assert.equal(evWhy(root, facts), `${s7(R)} is behind ${s7(P)}, which touches src/unrelated.ts`);
  assert.equal(reviewWhys(root, facts)['code-quality-reviewer'], `${s7(R)} is behind ${s7(P)}, which touches src/unrelated.ts`);
});

test('own-files AC-6 rule: a rejected verdict is stale after an exempt merge; the approved ones are current', () => {
  const { root } = ownFilesRepo({ rejected: ['security-reviewer'] });
  const whys = reviewWhys(root, ownFacts(root));
  assert.match(whys['security-reviewer'], /^[0-9a-f]{7} is behind [0-9a-f]{7}, which touches /);
  assert.deepEqual(Object.fromEntries(Object.entries(whys).filter(([n]) => n !== 'security-reviewer')), Object.fromEntries(OWN_REVIEWERS.filter((n) => n !== 'security-reviewer').map((n) => [n, null])));
});

// jira-entry-followups AC-4: an approved verdict that still lists an undisposed finding follows the rejected verdict's
// rule, so the own-files exemption of a merge of the base does not apply to it (deliver-check.mjs, readReviews: `own`).
for (const [label, line, stale] of [
  ['an undisposed [important] finding', '- [important] x\n', true],
  ['an undisposed [blocking] finding', '- [blocking] x\n', true],
  ['a refuted finding', '- [important] x · refuted: the test shows it\n', false],
  ['a nit only', '- [nit] x\n', false],
]) {
  test(`jira-entry-followups AC-4 own-files: an approved verdict with ${label} is ${stale ? 'stale' : 'current'} after an exempt merge`, () => {
    const { root, R } = ownFilesRepo({ merge: null });
    put(root, { 'openspec/changes/feat/reviews/code-quality-reviewer.md': `${review('approved', R)}${line}` });
    commitAll(root, 'finding in the record');
    ownMergeMain(root);
    const whys = reviewWhys(root, ownFacts(root));
    if (stale) assert.match(whys['code-quality-reviewer'], /^[0-9a-f]{7} is behind [0-9a-f]{7}, which touches /);
    else assert.equal(whys['code-quality-reviewer'], null);
    for (const n of OWN_REVIEWERS.filter((x) => x !== 'code-quality-reviewer')) assert.equal(whys[n], null, `${n} (no finding) stays current`);
  });
}

test('own-files AC-6 rule: a test-only commit after an exempt merge keeps the four test-spared reviewers current', () => {
  const { root, R } = ownFilesRepo();
  put(root, { 'src/a.test.ts': ownLines('branch 1', 'tests again') });
  const T = commitAll(root, 'tests only');
  const whys = reviewWhys(root, ownFacts(root));
  for (const n of OWN_SPARED) assert.equal(whys[n], null, n);
  for (const n of ['code-quality-reviewer', 'test-coverage-reviewer']) assert.equal(whys[n], `${s7(R)} is behind ${s7(T)}, which touches src/a.test.ts`, n);
});

test('own-files AC-7 rule: no origin/<base>, an unfetched base, a merge of another branch and a head inside the base each give today\'s verdict', () => {
  const sameAsToday = (label, repo) => {
    const { root } = repo;
    const today = evWhy(root, gitFacts(root));
    assert.ok(today, `${label}: the verdict without a base is stale`);
    assert.equal(evWhy(root, ownFacts(root)), today, label);
    assert.deepEqual(reviewWhys(root, ownFacts(root)), reviewWhys(root, gitFacts(root)), label);
  };
  sameAsToday('no origin/main', ownFilesRepo({ origin: 'none' }));
  sameAsToday('an unfetched base', ownFilesRepo({ origin: 'initial' }));
  sameAsToday('the head inside the base', ownFilesRepo({ origin: 'head' }));
  sameAsToday('a merge of another branch', ownFilesRepo({
    onMain: () => {},
    merge: (r) => {
      git(r, 'switch', '-q', '-c', 'side', 'main');
      put(r, { 'docs/unrelated.md': 'u\n' });
      commitAll(r, 'side work');
      git(r, 'switch', '-q', 'feat');
      git(r, 'merge', '-q', '--no-ff', '-m', 'merge side', 'side');
    },
    origin: 'tip',
  }));
});

test('own-files AC-7 rule: a file the branch changed then restored is not own', () => {
  const { root } = ownFilesRepo({
    before: (r) => {
      put(r, { 'src/b.ts': 'changed early\n' });
      commitAll(r, 'change b');
      put(r, { 'src/b.ts': 'b\n' });
      commitAll(r, 'restore b');
    },
    onMain: ownBrings({ 'src/b.ts': 'changed on main\n' }),
  });
  const facts = ownFacts(root);
  assert.equal(evWhy(root, facts), null);
  assert.deepEqual(reviewWhys(root, facts), allCurrent);
});

test('own-files AC-7 rule: a head that is a merge made on the base, both parents already in origin/<base>, is judged as without a base', () => {
  const root = gitRepo({ config: 'schema: devkit-lite\n', changes: { feat: changeFilesOf() }, files: { 'src/x.ts': 'x\n' } });
  const R = head(root);
  put(root, { ...ownReviews(R), 'openspec/changes/feat/evidence.md': ownEvidence(R) });
  commitAll(root, 'reviews and evidence');
  put(root, { 'openspec/changes/other/tasks.md': '- [ ] 1.1 x\n' });
  commitAll(root, 'main moves');
  git(root, 'switch', '-q', '-c', 'side');
  put(root, { 'src/y.ts': 'y\n' });
  const tip = commitAll(root, 'the base goes on with a product file');
  git(root, 'update-ref', 'refs/remotes/origin/main', tip);
  // the branch merges the base's newest commit into its own first parent: the merge is the branch's, but both parents are in the base
  git(root, 'switch', '-q', '-c', 'feat', 'main');
  git(root, 'merge', '-q', '--no-ff', '-m', 'merge side on the branch', 'side');
  for (const parent of git(root, 'rev-list', '--parents', '-n', '1', 'HEAD').split(' ').slice(1)) {
    assert.ok(ownGitOk(root, 'merge-base', '--is-ancestor', parent, 'refs/remotes/origin/main'), 'both parents are in the base');
  }
  const facts = ownFacts(root);
  assert.ok(DC.ownFiles(root, 'feat', facts), 'the rule applies: the head itself is not in the base');
  assert.equal(DC.ownFiles(root, 'feat', facts).isOwn('src/y.ts'), false, 'the merge brings no own file');
  const today = evWhy(root, gitFacts(root));
  assert.equal(today, `${s7(R)} is behind ${s7(head(root))}, which touches src/y.ts`, 'the verdict without a base names the merge');
  assert.equal(evWhy(root, facts), today, 'the merge is not exempted as a merge of the base');
  assert.deepEqual(reviewWhys(root, facts), reviewWhys(root, gitFacts(root)));
});

test('own-files AC-7 rule: histories with no merge base give ownFiles null and today\'s verdict', () => {
  const { root } = ownFilesRepo({ origin: 'none' });
  const orphan = git(root, 'commit-tree', git(root, 'hash-object', '-t', 'tree', '/dev/null'), '-m', 'unrelated root');
  git(root, 'update-ref', 'refs/remotes/origin/main', orphan);
  assert.ok(!ownGitOk(root, 'merge-base', 'HEAD', orphan), 'the base shares no history with the head');
  assert.equal(DC.ownFiles(root, 'feat', ownFacts(root)), null);
  const today = evWhy(root, gitFacts(root));
  assert.ok(today, 'the verdict without a base is stale');
  assert.equal(evWhy(root, ownFacts(root)), today);
  assert.deepEqual(reviewWhys(root, ownFacts(root)), reviewWhys(root, gitFacts(root)));
});

test('own-files AC-7 base: stalenessBase reads GITHUB_BASE_REF, then the configured base, then origin/HEAD, then main or master, else null', (t) => {
  realGit(t);
  const repo = (refs = []) => {
    const root = gitRepo();
    for (const r of refs) git(root, 'update-ref', `refs/remotes/origin/${r}`, 'HEAD');
    return root;
  };
  const none = {};
  assert.equal(DC.stalenessBase(repo(['main']), { GITHUB_BASE_REF: 'develop' }, 'trunk'), 'develop', 'the pull request base wins, resolved or not');
  assert.equal(DC.stalenessBase(repo(['main']), { GITHUB_BASE_REF: '' }, 'trunk'), 'trunk', 'a blank GITHUB_BASE_REF is not set');
  const withHead = repo(['main', 'dev']);
  git(withHead, 'symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/dev');
  assert.equal(DC.stalenessBase(withHead, none, null), 'dev', 'origin/HEAD');
  assert.equal(DC.stalenessBase(repo(['master']), none, null), 'master');
  assert.equal(DC.stalenessBase(repo(['master', 'main']), none, null), 'main', 'main first');
  assert.equal(DC.stalenessBase(repo(), none, null), null);
});

// origin/develop holds the base tip the merge brought (unrelated files only) and origin/main an older commit, so a
// run that judges against `main` instead of `develop` finds the unrelated merge off the base and calls the records stale.
const OWN_TWO_PRS = 'schema: devkit-lite\ndevkit:\n  delivery:\n    model: two-prs\n    base: develop\n    test_branch: staging\n';
function ownDevelopRepo(config) {
  const r = ownFilesRepo({ config, origin: 'none' });
  git(r.root, 'update-ref', 'refs/remotes/origin/develop', r.tip);
  git(r.root, 'update-ref', 'refs/remotes/origin/main', r.initial);
  return r.root;
}
const ownStateOf = (root, env = {}) => {
  const gh = fakeGh();
  gh.set('pr-list', { stdout: [] });
  gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "feat"\n' });
  const state = collectState(root, 'feat', { env: { ...gh.env, ...CI_ENV, ...env } });
  return { evidence: state.items[0].details.evidence, staleReviews: state.reviews.filter((x) => !x.current).map((x) => x.name) };
};
const OWN_JUDGED_CURRENT = { evidence: 'current', staleReviews: [] };

test('own-files AC-7 collectState: the configured base (two-prs) is the branch whose merges the rule exempts, not main', (t) => {
  realGit(t);
  assert.deepEqual(ownStateOf(ownDevelopRepo(OWN_TWO_PRS)), OWN_JUDGED_CURRENT, 'base develop: the unrelated merge stays current');
  const viaMain = ownStateOf(ownDevelopRepo('schema: devkit-lite\n'));
  assert.equal(viaMain.evidence, 'stale', 'without the configured base the main fallback judges the same repository stale');
  assert.deepEqual(viaMain.staleReviews, [...OWN_REVIEWERS].sort());
});

test('own-files AC-7 collectState: GITHUB_BASE_REF is the base, ahead of main', (t) => {
  realGit(t);
  const root = ownDevelopRepo('schema: devkit-lite\n');
  assert.deepEqual(ownStateOf(root, { GITHUB_BASE_REF: 'develop' }), OWN_JUDGED_CURRENT, 'GITHUB_BASE_REF=develop');
  assert.equal(ownStateOf(root, {}).evidence, 'stale', 'the same repository without it falls back to main');
});

test('own-files AC-7 collectState: GITHUB_BASE_REF wins over the configured base', (t) => {
  realGit(t);
  const root = ownDevelopRepo(OWN_TWO_PRS);
  git(root, 'update-ref', 'refs/remotes/origin/trunk', git(root, 'rev-parse', 'refs/remotes/origin/main'));
  assert.equal(ownStateOf(root, { GITHUB_BASE_REF: 'trunk' }).evidence, 'stale', 'the pull request base trunk is judged, not the configured develop');
  assert.deepEqual(ownStateOf(root, {}), OWN_JUDGED_CURRENT, 'the configured develop when no pull request base is set');
});

test('own-files AC-7 own: ownFiles leaves out release files, keeps the change folder and both sides of a move', () => {
  const { root, tip } = ownFilesRepo({ merge: null, before: (r) => {
    git(r, 'mv', 'src/other.ts', 'src/moved.ts');
    git(r, 'commit', '-q', '-m', 'move');
  } });
  const own = DC.ownFiles(root, 'feat', ownFacts(root));
  assert.equal(own.base, 'main');
  assert.equal(own.tip, tip);
  for (const p of ['src/a.ts', 'src/a.test.ts', 'src/other.ts', 'src/moved.ts', 'openspec/changes/feat/notes.md']) assert.equal(own.isOwn(p), true, p);
  for (const p of ['CHANGELOG.md', 'plugins/p/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', 'docs/catalog.md', 'src/b.ts', 'openspec/changes/other/tasks.md']) assert.equal(own.isOwn(p), false, p);
  assert.equal(DC.ownFiles(root, 'feat', gitFacts(root)), null, 'no base');
  assert.equal(DC.ownFiles(root, 'feat', gitFacts(root, { base: 'nowhere' })), null, 'a base with no origin ref');
  git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  assert.equal(DC.ownFiles(root, 'feat', ownFacts(root)), null, 'the head is in the base');
});

// ---------------------------------------------------------------- the release note rows (release-at-merge D-5, D-8, D-9)

const setVersion = (root, path, version) => {
  const file = join(root, path);
  const obj = JSON.parse(readFileSync(file, 'utf8'));
  obj.version = version;
  writeFileSync(file, `${JSON.stringify(obj, null, 2)}\n`);
};
// A commit on main (by hand) that lands `files`, with origin/main set to it; the root ends on ship/feat again.
const relLand = (t, files) => {
  git(t.root, 'switch', '-q', 'main');
  put(t.root, files);
  commitAll(t.root, 'landed on main');
  git(t.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(t.root, 'switch', '-q', 'ship/feat');
};
const { ['.claude-plugin/marketplace.json']: _market, ...NO_MARKET } = releaseLayout();

// ---- N1: the note cannot be read, or the repository cannot release it
const N1 = [
  ['a bump that is not one', { note: 'packs:\n- devkit-core: big\n' }, /^release\.md: packs: devkit-core: "big" is not patch, minor or major/],
  ['a pack the project does not have', { note: relNote('packs:', '- devkit-nope: patch', '', '## t', '', 'body') }, /^release\.md: packs: devkit-nope is not a pack of this project/],
  ['marketplace: in a project with no marketplace file', { files: NO_MARKET, note: relNote('packs:', '- devkit-core: patch', 'marketplace: minor', '', '## t', '', 'body') }, /^release\.md: marketplace: the project has no \.claude-plugin\/marketplace\.json/],
  ['release: on a pack manifest', { note: relNote('packs: []', 'release: minor', '', '## t', '', 'body') }, /^release\.md: release: .*devkit-openspec; state its bump under packs:/],
];
for (const [label, opts, pattern] of N1) {
  test(`release-note AC-1 row N1: ${label} blocks the delivery with the reason of the reader`, () => {
    const t = noteShip(opts);
    tickAll(t);
    const n = relNext(t);
    assert.equal(n.step, 'blocked');
    assert.match(n.reason, pattern);
  });
}

// ---- N2: no release
test('release-note AC-11 row N2: a change with no note that changes a pack file and no version of its own is refused naming the pack', () => {
  const t = noteShip({ note: null, adr: false });
  put(t.root, { 'plugins/openspec/hooks/x.mjs': 'x\n' });
  commitAll(t.root, 'a pack file');
  tickAll(t);
  const n = relNext(t);
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /^no release: plugins\/openspec\b/);
});

test('release-note AC-11 row N2: a change with no note and a bump of its own is not refused, the old rule is kept', () => {
  const t = noteShip({ note: null, adr: false });
  put(t.root, { 'plugins/openspec/hooks/x.mjs': 'x\n' });
  setVersion(t.root, REL_FILE, '1.0.1');
  commitAll(t.root, 'a pack file and its own bump');
  tickAll(t);
  assert.doesNotMatch(relNext(t).reason ?? '', /^no release:/);
  assert.equal(collectState(t.root, 'feat', { env: t.env }).release.applies, true);
});

test('release-note AC-11 row N2: an unnumbered ADR listed with no note is refused naming its path', () => {
  const t = noteShip({ note: null });
  tickAll(t);
  const n = relNext(t);
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /^no release: docs\/adr\/feat\.md\b/);
});

test('release-note AC-11 row N2: a note of packs: [] is never refused for a pack file it leaves alone', () => {
  const t = noteShip({ note: 'packs: []\n', adr: false });
  put(t.root, { 'plugins/openspec/hooks/x.mjs': 'x\n' });
  commitAll(t.root, 'a pack file');
  tickAll(t);
  assert.equal(collectState(t.root, 'feat', { env: t.env }).release.state.kind, 'assigned', 'a note with nothing to write is assigned at once');
  assert.doesNotMatch(relNext(t).reason ?? '', /^no release:/);
});

// ---- N3: release lines edited by hand
test('release-note AC-2 row N3: a version edited by hand blocks the delivery naming the manifest', () => {
  const t = noteShip();
  setVersion(t.root, REL_FILE, '1.0.7');
  commitAll(t.root, 'a version by hand');
  tickAll(t);
  const n = relNext(t);
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /^release lines edited by hand: plugins\/openspec\/\.claude-plugin\/plugin\.json$/);
});

test('release-note AC-2 row N3: a train project is refused for a hand edit too, the train rows follow otherwise', () => {
  const t = noteShip({ train: 'node -e 0' });
  setVersion(t.root, REL_FILE, '1.0.7');
  commitAll(t.root, 'a version by hand');
  tickAll(t);
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.match(nextStep({ ...s, train: { error: null, left: null, onTrain: null } }).reason, /^release lines edited by hand:/);
});

// ---- N4: an unlanded citation
test('release-note AC-7 row N4: a citation of an ADR the base has not numbered blocks the delivery naming the slug and the base', () => {
  const t = noteShip();
  put(t.root, { 'docs/y.md': 'This amends ADR [other].\n' });
  commitAll(t.root, 'cite another change');
  tickAll(t);
  const n = relNext(t);
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /^ADR \[other\] is cited but has not landed on main/);
  const inTrain = nextStep({ ...collectState(t.root, 'feat', { env: t.env }), train: { error: null, left: null, onTrain: null } });
  assert.doesNotMatch(inTrain.reason ?? '', /has not landed/, 'the join refuses it in a train project, not the checker');
});

test('release-note AC-7 row N4: once the base numbers the cited ADR the checker no longer blocks it', () => {
  const t = noteShip();
  put(t.root, { 'docs/y.md': 'This amends ADR [other].\n' });
  commitAll(t.root, 'cite another change');
  relLand(t, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  tickAll(t);
  assert.deepEqual(collectState(t.root, 'feat', { env: t.env }).release.state.citations.unlanded, []);
  const n = relNext(t);
  assert.notEqual(n.step, 'blocked', n.reason);
});

// train-citation-scan-added-lines AC-1: the invariant is "the change's citations are those on the lines its branch adds, so an example the base
// already holds in a file the branch edits blocks nothing"; the layer that owns it is collectState/nextStep; its suite is this file.
test('train-citation-scan-added-lines AC-1 row N4: a citation the base already holds in a file the branch edits does not block the delivery', () => {
  const t = noteShip({ adr: false, files: { ...releaseLayout(), 'docs/spec.md': 'Example: ADR [feat].\n' } });
  put(t.root, { 'docs/spec.md': 'Example: ADR [feat].\nA new line.\n' });
  commitAll(t.root, 'edit a file that holds an example');
  tickAll(t);
  const n = relNext(t);
  assert.notEqual(n.step, 'blocked', n.reason);
  assert.doesNotMatch(n.reason ?? '', /has not landed/);
  assert.deepEqual(collectState(t.root, 'feat', { env: t.env }).release.state.citations.unlanded, []);
});

// train-citation-scan-added-lines AC-2: the invariant is "a line the branch adds to a file the base holds, citing an ADR the base has not
// numbered, blocks the delivery"; the layer that owns it is collectState/nextStep; its suite is this file.
test('train-citation-scan-added-lines AC-2 row N4: a line the branch adds to a file the base holds, citing an ADR the base has not numbered, blocks the delivery', () => {
  const t = noteShip({ files: { ...releaseLayout(), 'docs/spec.md': 'Keep.\n' } });
  put(t.root, { 'docs/spec.md': 'Keep.\nThis amends ADR [other].\n' });
  commitAll(t.root, 'cite another change');
  tickAll(t);
  const n = relNext(t);
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /^ADR \[other\] is cited but has not landed on main/);
});

// train-citation-scan-added-lines AC-3: the invariant is "a citation only on a line the branch removes is none of the change's"; the layer
// that owns it is collectState/nextStep; its suite is this file.
test('train-citation-scan-added-lines AC-3 row N4: a citation only on a line the branch removes is not read', () => {
  const t = noteShip({ files: { ...releaseLayout(), 'docs/spec.md': 'Keep.\nThis amends ADR [other].\n' } });
  put(t.root, { 'docs/spec.md': 'Keep.\n' });
  commitAll(t.root, 'remove the citation');
  tickAll(t);
  const n = relNext(t);
  assert.notEqual(n.step, 'blocked', n.reason);
  assert.deepEqual(collectState(t.root, 'feat', { env: t.env }).release.state.citations.unlanded, []);
});

// train-citation-scan-added-lines AC-2: the invariant is "an added line is read whatever its own text starts with, a patch header line never
// being one"; the layer that owns it is collectState/nextStep; its suite is this file.
test('train-citation-scan-added-lines AC-2 row N4: an added line whose text starts with ++ is read', () => {
  const t = noteShip({ files: { ...releaseLayout(), 'docs/spec.md': 'Keep.\n' } });
  put(t.root, { 'docs/spec.md': 'Keep.\n++ amends ADR [third]\n' });
  commitAll(t.root, 'cite on a line that starts with ++');
  tickAll(t);
  const n = relNext(t);
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /^ADR \[third\] is cited but has not landed on main/);
});

// train-citation-scan-added-lines AC-6: the invariant is "an error state of the citation scan blocks the delivery with its message, with a
// train or without"; the layer that owns it is nextStep over collectState; its suite is this file.
test('train-citation-scan-added-lines AC-6 row N4: an error state of the citation scan blocks the delivery, with no train and in a train project', () => {
  const error = 'cannot read the ADR citations: git diff exited 128: fatal: x';
  for (const [opts, extra] of [[{}, {}], [{ train: 'node -e 0' }, { train: { error: null, left: null, onTrain: null } }]]) {
    const t = noteShip(opts);
    tickAll(t);
    const s = collectState(t.root, 'feat', { env: t.env });
    const n = nextStep({ ...s, ...extra, release: { ...s.release, state: { ...s.release.state, kind: 'error', why: 'release', error } } });
    assert.equal(n.step, 'blocked', JSON.stringify(opts));
    assert.equal(n.reason, error, JSON.stringify(opts));
  }
});

// ---- citation-scan-oversized-file: a changed file the scan cannot read, and the diffs of contentTouched under git's diff settings

// One byte over the read buffer of `repoReader` in deliver-check.mjs, so `git show` cannot read a file that holds this many.
const OVER_BUFFER = 64 * 1024 * 1024 + 1;

// Invariant: a changed head file the scan cannot read blocks the delivery with a message naming it; layer: collectState and nextStep;
// suite: this file. Real git: the fake applies no `maxBuffer`.
test('citation-scan-oversized-file AC-1 row N4: a changed head file over the read buffer blocks the delivery naming it', (t) => {
  realGit(t);
  const error = 'cannot read the ADR citations: git show cannot read docs/spec.md at the head';
  const repo = noteShip({ files: { ...releaseLayout(), 'docs/spec.md': 'Keep.\n' } });
  put(repo.root, { 'docs/spec.md': `Keep.\nAmends ADR [other].\n${'x'.repeat(OVER_BUFFER)}` });
  commitAll(repo.root, 'a file over the read buffer');
  tickAll(repo);
  const { state } = collectState(repo.root, 'feat', { env: repo.env }).release;
  assert.deepEqual([state.kind, state.why, state.error], ['error', 'release', error]);
  const n = relNext(repo);
  assert.deepEqual([n.step, n.reason], ['blocked', error]);
});

// A repository whose main holds `files`, with `branch` committed on feat, then `main` committed on main and merged clean into feat.
function mergedRepo({ files, branch, main }) {
  const root = gitRepo({ files });
  git(root, 'switch', '-q', '-c', 'feat');
  put(root, branch);
  commitAll(root, 'branch change');
  git(root, 'switch', '-q', 'main');
  put(root, main);
  commitAll(root, 'main change');
  git(root, 'switch', '-q', 'feat');
  git(root, 'merge', '-q', '--no-ff', '-m', 'merge main', 'main');
  return { root, merged: head(root) };
}

// Invariant: a user's diff setting never hides a line the merge changed where the branch deleted one; layer: contentTouched; suite: this
// file. The union driver merges the deletion and the rewrite without a conflict. Real git: the fake reads no diff setting.
test('citation-scan-oversized-file AC-5 contentTouched: a merge that changes the branch\'s lines is touched whatever diff.external, a textconv driver or color.diff say', (t) => {
  realGit(t);
  const { root, merged } = mergedRepo({
    files: { '.gitattributes': 'src/a.ts merge=union diff=empty\n', 'src/a.ts': ownLines() },
    branch: { 'src/a.ts': ownLines().replace('line 5\n', '') },
    main: { 'src/a.ts': ownLines().replace('line 5\n', 'main 5\n') },
  });
  assert.equal(DC.contentTouched(root, merged, 'src/a.ts'), true, 'no setting');
  for (const [key, value] of [['diff.external', 'true'], ['diff.empty.textconv', 'true'], ['color.diff', 'always']]) {
    git(root, 'config', key, value);
    assert.equal(DC.contentTouched(root, merged, 'src/a.ts'), true, key);
    git(root, 'config', '--unset', key);
  }
});

// Invariant: a comparison git cannot make counts the file as touched; layer: contentTouched; suite: this file. Real git: the fake reads
// no diff setting.
test('citation-scan-oversized-file AC-5 contentTouched: a git diff of the comparison that fails answers touched', (t) => {
  realGit(t);
  const { root, merged } = ownFilesRepo({ onMain: ownBrings({ 'src/a.ts': ownLines('line 1', 'main 12') }) });
  git(root, 'config', 'diff.orderFile', join(root, 'no-order-file'));
  assert.equal(DC.contentTouched(root, merged, 'src/a.ts'), true);
});

// Invariant: a user's inter-hunk context never joins the branch's two hunks over a line only the base changed; layer: contentTouched;
// suite: this file. Real git: the fake reads no diff setting.
test('citation-scan-oversized-file AC-5 contentTouched: with diff.interHunkContext set, a merge between two of the branch\'s hunks is not touched', (t) => {
  realGit(t);
  const { root, merged } = mergedRepo({
    files: { 'src/a.ts': ownLines() },
    branch: { 'src/a.ts': ownLines('branch 1', 'branch 12') },
    main: { 'src/a.ts': ownLines().replace('line 6\n', 'main 6\n') },
  });
  git(root, 'config', 'diff.interHunkContext', '10');
  assert.equal(DC.contentTouched(root, merged, 'src/a.ts'), false);
});

// Invariant: a context width set in the environment never widens the branch's lines over a line only the base changed; layer:
// contentTouched; suite: this file. Real git: the fake refuses the variable.
test('citation-scan-oversized-file review-1 AC-5 contentTouched: with GIT_DIFF_OPTS set, a merge between two of the branch\'s hunks is not touched', (t) => {
  realGit(t);
  const { root, merged } = mergedRepo({
    files: { 'src/a.ts': ownLines() },
    branch: { 'src/a.ts': ownLines('branch 1', 'branch 12') },
    main: { 'src/a.ts': ownLines().replace('line 6\n', 'main 6\n') },
  });
  const before = process.env.GIT_DIFF_OPTS;
  t.after(() => {
    if (before === undefined) delete process.env.GIT_DIFF_OPTS;
    else process.env.GIT_DIFF_OPTS = before;
  });
  process.env.GIT_DIFF_OPTS = '-u10';
  assert.equal(DC.contentTouched(root, merged, 'src/a.ts'), false);
});
