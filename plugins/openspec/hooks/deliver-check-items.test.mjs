// node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs
// deliver-check.test.mjs, part 1 of 5 (fast-suite D-6): its sections "ship config (D2)" to "AC-4: evidence.md and reviews/*.md written one after the other never stale each other (design D3)", lines 1 to 1824 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in deliver-check-fixtures.mjs.
// The header of the file before the split: Tests for deliver-check.mjs, part 1 of 3 (suite-speed D-11; the others are deliver-check-cli.test.mjs and deliver-check-archive.test.mjs): the ship config, the staleness, the eight items, the next step and the summary, the resume and the walkthrough, the plan approval on disk and the merge mode up to the stops and the carry-over. What the three parts share is in deliver-check-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, rmSync as fsRm, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import {
  parseShip, parseMergeMethod, shipConfig, SHIP_MODES, shipMode, ShipConfigError, parseCommitLine, gitFacts, staleness, reviewsItem, tasksItem,
  parseTasks, readPhases, findingsItem, acceptanceItem, makeGh, fetchPr, prItem, checksItem, conversationItem, bodyItem, nextStep, readReviewMd,
  summarize, collectState, buildReport, locateChange, schemaOf, approvalState, RELEASE_FILE, ciMain, planDigest, releaseNoteHash, criteriaIds, fencedLines, trainHeadRow, parseTrainRecord,
} from './deliver-check.mjs';
import * as DC from './deliver-check.mjs';
import { findingLine, consolidate, outcomeOf, validateStage1 } from '../../core/skills/review-change/scripts/review-round.mjs';
import { git, gitRepo, put, commitAll, proposalWith, fakeGh, check, shipRepo, runCli } from './test-fixtures.mjs';
import {
  here, review, reviews, withReviews, base, head, mergeHistory, mergeMain, onlyOpenspec, s7, gateRow, ev, acRow, changeFiles, callGh, PR_FIELDS,
  OLD_FLAG, versionsOf, conversation, tick, devkitRepo, readinessHash, approvalMd, planRepo, reviewAt, fullEvidence, driveToReady, readyRepo,
  committedChange, itemsOf, bothEvidenceCurrent, state, open, blocked, rejectedState, BOTH, withPr, pr5, who, assoc, thread, ann, REL_CONFIG, NOTE_TEXT,
} from './deliver-check-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

test('test helpers: commits work without a global git identity and return the head sha', () => {
  const root = gitRepo({ changes: { feat: { 'tasks.md': '- [ ] 1.1 a\n' } } });
  const first = git(root, 'rev-parse', 'HEAD');
  put(root, { 'src/a.ts': 'x\n' });
  const second = commitAll(root, 'code');
  assert.match(second, /^[0-9a-f]{40}$/);
  assert.notEqual(first, second);
  assert.equal(git(root, 'rev-list', '--count', 'HEAD'), '2');
});

// ---------------------------------------------------------------- ship config (D2)

test('parseShip: no key, empty key and unrelated keys give an empty map', () => {
  assert.deepEqual(parseShip(''), {});
  assert.deepEqual(parseShip('schema: devkit\n'), {});
  assert.deepEqual(parseShip('schema: devkit\nship:\ncontext: |\n  x\n'), {});
  assert.deepEqual(parseShip('ship:   # nothing yet\n'), {});
});

test('parseShip: block map', () => {
  const text = 'schema: devkit\nship:\n  devkit-lite: pr\n  devkit: plan\ncontext: |\n  ship: merge\n';
  assert.deepEqual(parseShip(text), { 'devkit-lite': 'pr', devkit: 'plan' });
});

test('parseShip: flow map', () => {
  assert.deepEqual(parseShip('ship: { devkit-lite: pr }\n'), { 'devkit-lite': 'pr' });
  assert.deepEqual(parseShip('ship: {devkit-lite: pr, devkit: plan}\n'), { 'devkit-lite': 'pr', devkit: 'plan' });
  assert.deepEqual(parseShip('ship: {}\n'), {});
});

test('parseShip: quotes, comments and blank lines are ignored', () => {
  const text = 'ship:  # modes\n  # devkit: merge\n\n  "devkit-lite": "pr"  # opt in\n  \'devkit\': \'plan\'\n';
  assert.deepEqual(parseShip(text), { 'devkit-lite': 'pr', devkit: 'plan' });
  assert.deepEqual(parseShip('ship: { "devkit-lite": "pr" } # c\n'), { 'devkit-lite': 'pr' });
});

test('parseShip: tolerates CRLF line endings', () => {
  assert.deepEqual(parseShip('ship:\r\n  devkit-lite: pr\r\n'), { 'devkit-lite': 'pr' });
});

test('parseShip: merge is a mode now, in block and flow maps, for both schemas (AC-1)', () => {
  assert.deepEqual(SHIP_MODES, ['plan', 'pr', 'merge']);
  assert.deepEqual(parseShip('ship:\n  devkit-lite: merge\n'), { 'devkit-lite': 'merge' });
  assert.deepEqual(parseShip('ship: { devkit-lite: merge }\n'), { 'devkit-lite': 'merge' });
  assert.deepEqual(parseShip('ship:\n  devkit: merge\n'), { devkit: 'merge' });
  assert.deepEqual(parseShip('ship: {devkit: merge, devkit-lite: pr}\n'), { devkit: 'merge', 'devkit-lite': 'pr' });
});

test('parseMergeMethod: no key or an empty one is squash; the three methods are read with quotes and comments (AC-8)', () => {
  assert.equal(parseMergeMethod(''), 'squash');
  assert.equal(parseMergeMethod('schema: devkit\n'), 'squash');
  assert.equal(parseMergeMethod('merge_method:\n'), 'squash');
  assert.equal(parseMergeMethod('merge_method:   # default\ncontext: x\n'), 'squash');
  assert.equal(parseMergeMethod('merge_method: squash\n'), 'squash');
  assert.equal(parseMergeMethod('merge_method: merge\n'), 'merge');
  assert.equal(parseMergeMethod('merge_method: "rebase"  # linear\n'), 'rebase');
  assert.equal(parseMergeMethod("schema: devkit\nmerge_method: 'merge'\r\nship:\n"), 'merge');
  assert.equal(parseMergeMethod('context: |\n  merge_method: fast\n'), 'squash', 'an indented line is not the top-level key');
});

test('parseMergeMethod: an unknown value or a nested value is a ShipConfigError naming the key (AC-1)', () => {
  for (const text of ['merge_method: fast\n', 'merge_method: Squash\n', 'merge_method:\n  squash: yes\n', 'merge_method:\n  - squash\n', 'merge_method: { a: b }\n', 'merge_method: [squash]\n']) {
    assert.throws(() => parseMergeMethod(text), (e) => e instanceof ShipConfigError && e.message.startsWith('openspec/config.yaml: merge_method:') && /squash, merge or rebase/.test(e.message), text);
  }
  assert.throws(() => parseMergeMethod('merge_method: fast\n'), /merge_method: unknown value "fast"; use squash, merge or rebase/);
});

test('shipConfig: reads the mode for the schema and the method, and validates both keys whatever the schema (design D2)', () => {
  const ok = gitRepo({ config: 'schema: devkit\nship:\n  devkit: merge\nmerge_method: rebase\n' });
  assert.deepEqual(shipConfig(ok, 'devkit'), { ship: 'merge', mergeMethod: 'rebase' });
  assert.deepEqual(shipConfig(ok, 'devkit-lite'), { ship: 'plan', mergeMethod: 'rebase' });
  assert.deepEqual(shipConfig(gitRepo({ config: null }), 'devkit'), { ship: 'plan', mergeMethod: 'squash' });
  const bad = gitRepo({ config: 'ship:\n  devkit: plan\nmerge_method: fast\n' });
  assert.throws(() => shipConfig(bad, 'devkit'), /merge_method: unknown value "fast"/, 'invalid even when the mode is plan');
});

test('parseShip: unknown mode names the key and the allowed values', () => {
  for (const text of ['ship:\n  devkit: auto\n', 'ship: { devkit: auto }\n', 'ship:\n  devkit: PR\n']) {
    assert.throws(() => parseShip(text), (e) => e instanceof ShipConfigError && /ship\.devkit/.test(e.message) && /plan.*pr/.test(e.message), text);
  }
});

test('parseShip: scalar, nested map and duplicate key are errors naming the key', () => {
  assert.throws(() => parseShip('ship: pr\n'), (e) => e instanceof ShipConfigError && /^openspec\/config\.yaml: ship:/.test(e.message) && /plan.*pr/.test(e.message));
  assert.throws(() => parseShip('ship:\n  devkit:\n    mode: pr\n'), /ship\.devkit/);
  assert.throws(() => parseShip('ship:\n  devkit-lite: pr\n  devkit-lite: plan\n'), /ship\.devkit-lite: duplicate/);
  assert.throws(() => parseShip('ship: { devkit: pr, devkit: plan }\n'), /ship\.devkit: duplicate/);
  assert.throws(() => parseShip('ship:\n  devkit\n'), ShipConfigError);
});

test('shipMode: no config file, no key or a schema absent from the map give plan (AC-1)', () => {
  assert.equal(shipMode(gitRepo({ config: null }), 'devkit'), 'plan');
  assert.equal(shipMode(gitRepo({ config: 'schema: devkit\n' }), 'devkit'), 'plan');
  assert.equal(shipMode(gitRepo({ config: 'schema: devkit\nship:\n' }), 'devkit-lite'), 'plan');
  assert.equal(shipMode(gitRepo({ config: 'ship: { devkit-lite: pr }\n' }), 'devkit'), 'plan');
});

test('shipMode: reads the mode for the schema', () => {
  const root = gitRepo({ config: 'schema: devkit\nship:\n  devkit-lite: pr\n  devkit: plan\n' });
  assert.equal(shipMode(root, 'devkit-lite'), 'pr');
  assert.equal(shipMode(root, 'devkit'), 'plan');
});

test('shipMode: an invalid entry fails the whole config, whatever the schema asked for', () => {
  const root = gitRepo({ config: 'ship:\n  devkit-lite: pr\n  devkit: auto\n' });
  assert.throws(() => shipMode(root, 'devkit-lite'), /ship\.devkit: unknown mode "auto"; use plan, pr or merge/);
});

// ---------------------------------------------------------------- guard ignores ship (AC-1)

test('guard session, edit, bash and ci behave identically with and without ship (AC-1)', () => {
  const guard = join(here, 'guard.mjs');
  const root = gitRepo({ config: 'schema: devkit\n', changes: {
    feat: { '.openspec.yaml': 'schema: devkit\n', 'readiness.md': '- Status: APPROVED\n' },
  } });
  const env = { ...process.env, DEVKIT_BYPASS: '', DEVKIT_CHANGE: '', DEVKIT_BRANCH: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' };
  const agent = (a) => (a ? { agent_type: `devkit-core:${a}`, agent_id: 'x' } : {});
  const calls = [
    ['session', { cwd: root }],
    ['edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, 'src/a.ts') } }],
    ['edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, 'src/a.ts') }, ...agent('tdd-implementer') }],
    ['edit', { cwd: root, tool_name: 'Write', tool_input: { file_path: join(root, 'openspec/changes/feat/readiness.md') } }],
    ['bash', { cwd: root, tool_name: 'Bash', tool_input: { command: 'git push --force' } }],
    ['bash', { cwd: root, tool_name: 'Bash', tool_input: { command: 'gh pr create --fill' } }],
    ['bash', { cwd: root, tool_name: 'Bash', tool_input: { command: 'git status' } }],
    ['ci', {}],
  ];
  const runAll = () => calls.map(([mode, input]) => {
    const r = spawnNodeSync('node', [guard, mode], { cwd: root, input: JSON.stringify(input), encoding: 'utf8', env });
    return { mode, status: r.status, stdout: r.stdout, stderr: r.stderr };
  });
  const without = runAll();
  for (const ship of ['ship: { devkit-lite: pr, devkit: pr }\n', 'ship:\n  devkit-lite: pr\n  devkit: pr\n']) {
    writeFileSync(join(root, 'openspec', 'config.yaml'), `schema: devkit\n${ship}`);
    assert.deepEqual(runAll(), without, ship);
  }
  assert.deepEqual(without.map((r) => r.status), [0, 2, 0, 2, 2, 2, 0, 1], 'the gates themselves are active in this fixture');
});

// ---------------------------------------------------------------- staleness and item 2 (D4, D5)
const stale = (root, sha) => staleness(root, parseCommitLine(`Commit: ${sha}\n`), gitFacts(root));

test('parseCommitLine: reads the header only, with the uncommitted marker', () => {
  const sha = 'a'.repeat(40);
  assert.deepEqual(parseCommitLine(`Verdict: approved\nCommit: ${sha}\n`), { sha, uncommitted: false });
  assert.deepEqual(parseCommitLine(`Verdict: approved\n- **Commit:** ${sha} (uncommitted changes)\n`), { sha, uncommitted: true });
  assert.equal(parseCommitLine('Verdict: approved\n'), null);
  assert.equal(parseCommitLine(`Verdict: approved\n\n# Findings\nCommit: ${sha}\n`), null, 'a Commit: line after the first heading is not the header');
  assert.equal(parseCommitLine('Commit: main\n'), null, 'a branch name is not a sha');
});

test('staleness: the head, and later commits touching only openspec/, are current (AC-7)', () => {
  const root = base();
  const sha = head(root);
  assert.equal(stale(root, sha), null);
  put(root, { 'openspec/changes/feat/notes.md': 'n\n' });
  commitAll(root, 'plan only');
  assert.equal(stale(root, sha), null);
});

test('staleness: a later commit touching src/ or openspecx/ makes it stale (AC-7)', () => {
  for (const path of ['src/a.ts', 'src/new.ts', 'openspecx/notes.md', 'openspec-extra/x.md']) {
    const root = base();
    const sha = head(root);
    put(root, { [path]: 'changed\n' });
    const later = commitAll(root, 'later');
    const why = stale(root, sha);
    assert.ok(why, path);
    assert.ok(why.includes(later.slice(0, 7)) && why.includes(path), `${path}: ${why}`);
  }
});

test('staleness: a commit mixing openspec/ and src/ is stale', () => {
  const root = base();
  const sha = head(root);
  put(root, { 'openspec/changes/feat/notes.md': 'n\n', 'src/a.ts': 'b\n' });
  commitAll(root, 'mixed');
  assert.ok(stale(root, sha));
});

test('staleness: a merge from the base branch that brings product code is stale; openspec-only is current', () => {
  for (const [path, expected] of [['src/base.ts', 'stale'], ['openspec/changes/other.md', 'current']]) {
    const root = base();
    git(root, 'switch', '-q', '-c', 'feat');
    const sha = head(root);
    git(root, 'switch', '-q', 'main');
    put(root, { [path]: 'from base\n' });
    commitAll(root, 'base moves');
    git(root, 'switch', '-q', 'feat');
    put(root, { 'openspec/changes/feat/own.md': 'own\n' });
    commitAll(root, 'own plan edit');
    git(root, 'merge', '-q', '--no-ff', '-m', 'merge main', 'main');
    assert.equal(git(root, 'rev-list', '--merges', '--count', `${sha}..HEAD`), '1');
    assert.equal(stale(root, sha) === null, expected === 'current', path);
  }
});

test('staleness: an unresolvable, non-ancestor or non-sha value is stale', () => {
  const root = base();
  assert.match(stale(root, '0123456789abcdef0123456789abcdef01234567'), /does not resolve|unknown/);
  git(root, 'switch', '-q', '-c', 'other');
  put(root, { 'src/other.ts': 'o\n' });
  const elsewhere = commitAll(root, 'other branch');
  git(root, 'switch', '-q', 'main');
  assert.match(stale(root, elsewhere), /not an ancestor|not in/);
  assert.equal(stale(root, head(root).slice(0, 7)), null, 'a unique short prefix is accepted');
  assert.ok(staleness(root, null, gitFacts(root)), 'no Commit: line');
  assert.ok(staleness(root, { sha: head(root), uncommitted: true }, gitFacts(root)), 'uncommitted marker');
});

test('staleness: uncommitted work outside openspec/ and .claude/ makes everything stale', () => {
  const dirty = [
    ['tracked change', { 'src/a.ts': 'edited\n' }],
    ['untracked file', { 'src/new.ts': 'n\n' }],
    ['untracked in openspecx/', { 'openspecx/n.md': 'n\n' }],
    ['untracked file with a space', { 'my notes.txt': 'n\n' }],
  ];
  for (const [label, files] of dirty) {
    const root = base();
    const sha = head(root);
    put(root, files);
    assert.ok(stale(root, sha), label);
  }
  for (const [label, files] of [['untracked in openspec/', { 'openspec/changes/feat/x.md': 'x\n' }], ['untracked in .claude/', { '.claude/settings.local.json': '{}\n' }]]) {
    const root = base();
    const sha = head(root);
    put(root, files);
    assert.equal(stale(root, sha), null, label);
  }
  const root = base();
  const sha = head(root);
  put(root, { 'openspec/changes/feat/tasks.md': '- [ ] 1.1 edited\n' });
  assert.equal(stale(root, sha), null, 'a tracked edit inside openspec/ is allowed');
});

// ---- merge-staleness-first-parent (D-1 to D-3): a merge commit counts what it brought into the branch

test('merge-staleness 1: a merge of main that brings only openspec/ into a branch with product commits before the record is current', () => {
  const { root, R } = mergeHistory(onlyOpenspec, mergeMain);
  assert.match(git(root, 'diff', '--name-only', 'HEAD^2', 'HEAD'), /^src\/a\.ts$/m, 'the history that broke -m');
  assert.equal(stale(root, R), null);
  const it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'met', it.reason);
  assert.deepEqual(it.details.stale, []);
  assert.equal(tasksItem(root, 'feat').details.evidence, 'current');
  assert.equal(acceptanceItem(root, 'feat').details.evidence, 'current');
});

test('merge-staleness 2: a merge of main that brings a product file is stale and names it', () => {
  const { root, R } = mergeHistory((r) => { put(r, { 'src/base.ts': 'b\n' }); commitAll(r, 'product on main'); }, mergeMain);
  assert.equal(stale(root, R), `${s7(R)} is behind ${s7(head(root))}, which touches src/base.ts`);
  assert.deepEqual(reviewsItem(root, 'feat').details.stale.length, 2);
  assert.equal(tasksItem(root, 'feat').details.evidence, 'stale');
});

test('merge-staleness 3: a merge commit that changes a product file while resolving is stale and names it', () => {
  const { root, R } = mergeHistory(onlyOpenspec, (r) => {
    git(r, 'merge', '-q', '--no-ff', '--no-commit', 'main');
    put(r, { 'src/a.ts': 'resolved\n' });
    git(r, 'add', 'src/a.ts');
    git(r, 'commit', '-q', '-m', 'merge main, resolving');
  });
  assert.equal(stale(root, R), `${s7(R)} is behind ${s7(head(root))}, which touches src/a.ts`);
});

test('merge-staleness 4: a merge that moves a product file under openspec/ is stale and names the old path', () => {
  const { root, R } = mergeHistory(onlyOpenspec, (r) => {
    git(r, 'merge', '-q', '--no-ff', '--no-commit', 'main');
    git(r, 'mv', 'src/a.ts', 'openspec/a.md');
    git(r, 'commit', '-q', '-m', 'merge main, moving');
  });
  assert.equal(stale(root, R), `${s7(R)} is behind ${s7(head(root))}, which touches src/a.ts`);
});

test('merge-staleness 5: a product commit the merge brings in is stale even when the merge itself brings only openspec/', () => {
  let X; let Y;
  const { root, R } = mergeHistory((r) => {
    put(r, { 'src/base.ts': 'b\n' });
    X = commitAll(r, 'X adds a product file');
    git(r, 'rm', '-q', 'src/base.ts');
    put(r, { 'openspec/changes/other.md': 'o\n' });
    Y = commitAll(r, 'Y removes it');
  }, mergeMain);
  assert.equal(git(root, 'diff', '--name-only', 'HEAD^1', 'HEAD'), 'openspec/changes/other.md');
  const why = stale(root, R);
  assert.match(why, new RegExp(`^${s7(R)} is behind (${s7(X)}|${s7(Y)}), which touches src/base\\.ts$`));
  assert.ok(!why.includes(s7(head(root))), why);
});

test('merge-staleness 6: a merge whose first parent is the base is read against that parent', () => {
  const { root, R } = mergeHistory(onlyOpenspec, (r) => {
    git(r, 'switch', '-q', 'main');
    git(r, 'merge', '-q', '--no-ff', '-m', 'merge feat', 'feat');
    git(r, 'switch', '-q', '-C', 'feat', 'main');
  });
  assert.equal(stale(root, R), `${s7(R)} is behind ${s7(head(root))}, which touches src/a.ts`);
});

test('merge-staleness 7: a root commit a merge brings in is judged by its own files', (t) => {
  realGit(t);
  let O;
  const { root, R } = mergeHistory(() => {}, (r) => {
    git(r, 'switch', '-q', '--orphan', 'other');
    put(r, { 'src/x.ts': 'x\n', 'openspec/y.md': 'y\n' });
    O = commitAll(r, 'root of another history');
    git(r, 'switch', '-q', 'feat');
    git(r, 'merge', '-q', '--no-commit', '--allow-unrelated-histories', 'other');
    git(r, 'rm', '-q', '-f', 'src/x.ts');
    git(r, 'commit', '-q', '-m', 'merge other');
  });
  assert.equal(git(root, 'diff', '--name-only', 'HEAD^1', 'HEAD'), 'openspec/y.md');
  assert.equal(stale(root, R), `${s7(R)} is behind ${s7(O)}, which touches src/x.ts`);
});

test('merge-staleness 8: a plain product commit after an openspec-only merge is still stale', () => {
  const { root, R } = mergeHistory(onlyOpenspec, mergeMain);
  assert.equal(stale(root, R), null);
  put(root, { 'src/a.ts': 'again\n' });
  const P = commitAll(root, 'product after the merge');
  assert.equal(stale(root, R), `${s7(R)} is behind ${s7(P)}, which touches src/a.ts`);
});

test('item 2: met when both required reviewers are approved at the head', () => {
  const root = base();
  put(root, withReviews(reviews(head(root))));
  const it = reviewsItem(root, 'feat');
  assert.equal(it.id, 2);
  assert.equal(it.status, 'met');
  assert.deepEqual(it.details, { stale: [], rejected: [], missing: [] });
});

test('item 2: reviews written before an openspec/-only commit are still met', () => {
  const root = base();
  const sha = head(root);
  put(root, withReviews(reviews(sha)));
  commitAll(root, 'reviews');
  assert.equal(reviewsItem(root, 'feat').status, 'met');
});

test('item 2: a product commit after the reviews lists the stale reviewers (AC-7)', () => {
  const root = base();
  const old = head(root);
  put(root, withReviews(reviews(old, { 'security-reviewer': review('approved', head(root)) })));
  commitAll(root, 'reviews');
  put(root, { 'src/a.ts': 'fix\n' });
  commitAll(root, 'code after reviews');
  const it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.stale, ['code-quality-reviewer', 'security-reviewer', 'test-coverage-reviewer']);
  assert.ok(it.reason.includes('code-quality-reviewer') && it.reason.includes(old.slice(0, 7)), it.reason);
});

test('item 2: missing required reviewers, a rejected review and a missing Commit: line are open', () => {
  const root = base();
  put(root, withReviews({ 'code-quality-reviewer': review('approved', head(root)) }));
  let it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.missing, ['test-coverage-reviewer']);

  put(root, withReviews(reviews(head(root), { 'test-coverage-reviewer': review('rejected', head(root)) })));
  it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.rejected, ['test-coverage-reviewer']);
  assert.deepEqual(it.details.missing, []);

  put(root, withReviews(reviews(head(root), { 'test-coverage-reviewer': 'Verdict: approved\n\n# Review\n' })));
  it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.stale, ['test-coverage-reviewer']);
  assert.match(it.reason, /no Commit/);
});

test('item 2: no reviews directory means both required reviewers are missing', () => {
  const root = base();
  const it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.missing, ['code-quality-reviewer', 'test-coverage-reviewer']);
});

test('item 2: declined is accepted when its Commit: is current, and stale otherwise', () => {
  const root = base();
  const sha = head(root);
  put(root, withReviews(reviews(sha, { 'security-reviewer': review('declined', sha) })));
  assert.equal(reviewsItem(root, 'feat').status, 'met');
  put(root, { 'src/a.ts': 'later\n' });
  commitAll(root, 'code');
  assert.deepEqual(reviewsItem(root, 'feat').details.stale.includes('security-reviewer'), true);
});

test('item 2: uncommitted product work makes every review stale', () => {
  const root = base();
  put(root, withReviews(reviews(head(root))));
  put(root, { 'src/a.ts': 'wip\n' });
  const it = reviewsItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.stale, ['code-quality-reviewer', 'test-coverage-reviewer']);
});

// ---------------------------------------------------------------- item 1: tasks and gates (D4)
const evidenceFile = (sha, rows = '') => `Commit: ${sha}\n\n# Evidence\n\n### Gates\n| gate | command | result |\n|---|---|---|\n${rows}`;
const tasksOf = (lines) => ({ 'openspec/changes/feat/tasks.md': `# Tasks\n\n## 1. Phase\n\n${lines.join('\n')}\n` });

test('item 1: unticked task ids are listed', () => {
  const root = base();
  put(root, tasksOf(['- [x] 1.1 done', '- [ ] 1.2 todo', '- [ ] 2.1 later', '- [X] 2.2 done too']));
  const it = tasksItem(root, 'feat');
  assert.equal(it.id, 1);
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.unticked, ['1.2', '2.1']);
  assert.match(it.reason, /1\.2, 2\.1/);
});

test('item 1: met when everything is ticked and each gate sub-command has a passing row at a current commit', () => {
  const root = base();
  put(root, tasksOf(['- [x] 1.1 code', '- [x] 1.4 Gate: `node --test a.mjs && python3 scripts/check.py` green; covers AC-1']));
  ev(root, evidenceFile(head(root), gateRow('node --test a.mjs', 'pass: 30 tests') + gateRow('python3 scripts/check.py', 'pass: ok')));
  const it = tasksItem(root, 'feat');
  assert.equal(it.status, 'met', it.reason);
  assert.deepEqual(it.details, { unticked: [], missingGates: [], evidence: 'current' });
});

test('item 1: a gate sub-command without a passing row is open (missing, failing, or no row at all)', () => {
  const tasks = tasksOf(['- [x] 1.4 Gate: `node --test a.mjs && python3 scripts/check.py`']);
  for (const [label, rows, missing] of [
    ['one part missing', gateRow('node --test a.mjs', 'pass: ok'), ['python3 scripts/check.py']],
    ['one part failing', gateRow('node --test a.mjs', 'pass: ok') + gateRow('python3 scripts/check.py', 'fail: 2 problems'), ['python3 scripts/check.py']],
    ['no rows', '', ['node --test a.mjs', 'python3 scripts/check.py']],
  ]) {
    const root = base();
    put(root, tasks);
    ev(root, evidenceFile(head(root), rows));
    const it = tasksItem(root, 'feat');
    assert.equal(it.status, 'open', label);
    assert.deepEqual(it.details.missingGates, missing, label);
  }
});

test('item 1: missing or stale evidence is open', () => {
  const root = base();
  put(root, tasksOf(['- [x] 1.4 Gate: `node --test a.mjs`']));
  let it = tasksItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.equal(it.details.evidence, 'missing');
  const sha = head(root);
  ev(root, evidenceFile(sha, gateRow('node --test a.mjs', 'pass: ok')));
  commitAll(root, 'evidence');
  assert.equal(tasksItem(root, 'feat').status, 'met');
  put(root, { 'src/a.ts': 'changed\n' });
  commitAll(root, 'code after evidence');
  it = tasksItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.equal(it.details.evidence, 'stale');
  assert.match(it.reason, new RegExp(sha.slice(0, 7)));
});

test('item 1: no tasks.md, or a gate task without a backticked command, is blocked', () => {
  const root = base();
  fsRm(join(root, 'openspec/changes/feat/tasks.md'));
  let it = tasksItem(root, 'feat');
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /tasks\.md/);
  put(root, tasksOf(['- [x] 1.1 code', '- [x] 1.2 Gate: tests green']));
  it = tasksItem(root, 'feat');
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /1\.2/);
});

test('item 1: lines that are not checkbox tasks never count', () => {
  const root = base();
  put(root, tasksOf(['Gate: `echo not a task`', '- [x] 1.1 code', 'Notes - [ ] 9.9 not at line start']));
  ev(root, evidenceFile(head(root)));
  assert.equal(tasksItem(root, 'feat').status, 'met');
});

test('parseTasks: only a description that starts with Gate: is a gate; a mid-sentence `Gate:` is not', () => {
  const tasks = parseTasks([
    '## 1. Phase',
    '- [x] 1.1 Parse the first backticks after `Gate:` and split on `&&`',
    '- [ ] 1.2 Gate: `node --test a.mjs && python3 scripts/check.py` green',
    '* [x] 1.3 Notes mention Gate: `echo no` in passing',
  ].join('\n'));
  assert.deepEqual(tasks.map((t) => [t.id, t.isGate, t.command]), [
    ['1.1', false, null],
    ['1.2', true, 'node --test a.mjs && python3 scripts/check.py'],
    ['1.3', false, null],
  ]);
});

test('item 1: a task describing the Gate: rule yields no stray command, and repeated gates are listed once', () => {
  const root = base();
  const gate = '`node --test a.mjs && python3 scripts/check.py`';
  put(root, { 'openspec/changes/feat/tasks.md': [
    '# Tasks', '', '## 1. One',
    '- [x] 1.1 Take the first backticks after `Gate:` and split on `&&`',
    `- [x] 1.2 Gate: ${gate} green`, '',
    '## 2. Two',
    `- [x] 2.1 Gate: ${gate} green`, '',
    '## 3. Three',
    `- [x] 3.1 Gate: ${gate} green`,
    '- [x] 3.2 Gate: `python3 scripts/other.py`', '',
  ].join('\n') });
  let it = tasksItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.missingGates, ['node --test a.mjs', 'python3 scripts/check.py', 'python3 scripts/other.py']);
  assert.ok(!it.reason.includes('and split on'));
  assert.equal(it.reason.split('node --test a.mjs').length - 1, 1);
  ev(root, evidenceFile(head(root), gateRow('node --test a.mjs', 'pass') + gateRow('python3 scripts/check.py', 'pass') + gateRow('python3 scripts/other.py', 'pass')));
  it = tasksItem(root, 'feat');
  assert.equal(it.status, 'met', it.reason);
  assert.match(it.reason, /3 gate commands green/);
});

test('readPhases: each phase reports its real gate, not a task that merely mentions Gate:', () => {
  const root = base();
  put(root, { 'openspec/changes/feat/tasks.md': [
    '# Tasks', '', '## 1. One',
    '- [ ] 1.1 Split on `&&` after `Gate:` as the rule says',
    '- [ ] 1.2 Gate: `node --test a.mjs`', '',
    '## 2. Two',
    '- [ ] 2.1 Gate: `node --test a.mjs`', '',
  ].join('\n') });
  const phases = readPhases(join(root, 'openspec/changes/feat/tasks.md'));
  assert.deepEqual(phases.map((p) => [p.n, p.open, p.gate.id, p.gate.command]), [
    [1, ['1.1'], '1.2', 'node --test a.mjs'],
    [2, [], '2.1', 'node --test a.mjs'],
  ]);
});

// ---------------------------------------------------------------- item 3: findings disposed (D4, D5)

const findings = (lines) => `Verdict: rejected\nCommit: ${'a'.repeat(40)}\n\n# Findings\n\n${lines.join('\n')}\n`;

test('item 3: blocking and important findings need a fixed-in sha or a refutation; nits and praise are ignored', () => {
  const root = base();
  const fixed = head(root);
  put(root, {
    'openspec/changes/feat/reviews/code-quality-reviewer.md': findings([
      `- [blocking] null deref in parse() · fixed in ${fixed.slice(0, 7)}`,
      '- [important] name is misleading · refuted: renaming breaks the public API (see design D3)',
      '- [nit] spacing',
      '- [praise] good tests',
    ]),
  });
  const it = findingsItem(root, 'feat');
  assert.equal(it.id, 3);
  assert.equal(it.status, 'met', it.reason);
  assert.deepEqual(it.details, { fixed: 1, refuted: 1, undisposed: [] });
});

test('item 3: an undisposed finding lists reviewer and excerpt; a fix sha outside history does not count', () => {
  const root = base();
  const sha = head(root);
  put(root, {
    'openspec/changes/feat/reviews/code-quality-reviewer.md': findings([
      '- [blocking] leaks a handle',
      '1. [important] missing edge case · fixed in 0123456789abcdef0123456789abcdef01234567',
      `* **[important]** empty refutation · refuted:`,
      `- [blocking] good one · fixed in ${sha}`,
    ]),
    'openspec/changes/feat/reviews/test-coverage-reviewer.md': findings(['- [important] no test for AC-7']),
  });
  const it = findingsItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.equal(it.details.fixed, 1);
  assert.deepEqual(it.details.undisposed.map((u) => u.reviewer), ['code-quality-reviewer', 'code-quality-reviewer', 'code-quality-reviewer', 'test-coverage-reviewer']);
  assert.match(it.reason, /code-quality-reviewer: .*leaks a handle/);
  assert.match(it.reason, /test-coverage-reviewer: .*no test for AC-7/);
});

test('item 3: no reviews, or reviews without findings, are met', () => {
  const root = base();
  assert.equal(findingsItem(root, 'feat').status, 'met');
  put(root, withReviews(reviews(head(root))));
  assert.equal(findingsItem(root, 'feat').status, 'met');
});

// ---------------------------------------------------------------- item 4: acceptance criteria proven (D4)
const acEvidence = (sha, rows) => `Commit: ${sha}\n\n# Evidence\n\n### Acceptance\n| AC | proof | result |\n|---|---|---|\n${rows}`;

test('item 4: met when every id has a pass or verified row at a current commit', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': proposalWith(['AC-1', 'AC-2']) }));
  ev(root, acEvidence(head(root), acRow('AC-1', 'pass: test x') + acRow('AC-2', 'verified: read it')));
  const it = acceptanceItem(root, 'feat');
  assert.equal(it.id, 4);
  assert.equal(it.status, 'met', it.reason);
  assert.deepEqual(it.details.ids, ['AC-1', 'AC-2']);
});

test('item 4: ids come only from the Acceptance criteria section of the proposal', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': proposalWith(['AC-1']) }));
  ev(root, acEvidence(head(root), acRow('AC-1', 'pass: ok')));
  assert.deepEqual(acceptanceItem(root, 'feat').details.ids, ['AC-1'], 'AC-99 and AC-98 sit in other sections');
});

test('item 4: falls back to requirements.md when the proposal has no ids or no file', () => {
  for (const proposal of [undefined, '# Proposal\n\n## Acceptance criteria\n\nSee requirements.\n']) {
    const root = base();
    put(root, changeFiles({ 'requirements.md': '# Requirements\n\n## Acceptance criteria\n\n- AC-3: x\n- AC-4: y\n\n## Scope\n', ...(proposal ? { 'proposal.md': proposal } : {}) }));
    ev(root, acEvidence(head(root), acRow('AC-3', 'pass: ok')));
    const it = acceptanceItem(root, 'feat');
    assert.deepEqual(it.details.ids, ['AC-3', 'AC-4']);
    assert.deepEqual(it.details.missing, ['AC-4']);
    assert.equal(it.status, 'open');
  }
});

test('item 4: AC-1 is not proven by a row for AC-12, and AC-12 is not proven by AC-1', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': proposalWith(['AC-1', 'AC-12']) }));
  ev(root, acEvidence(head(root), acRow('AC-12', 'pass: ok')));
  let it = acceptanceItem(root, 'feat');
  assert.deepEqual(it.details.missing, ['AC-1']);
  ev(root, acEvidence(head(root), acRow('AC-1', 'pass: ok')));
  it = acceptanceItem(root, 'feat');
  assert.deepEqual(it.details.missing, ['AC-12']);
  assert.equal(it.status, 'open');
});

test('item 4: a fail or defect row is open even beside a pass row', () => {
  for (const bad of ['fail: wrong output', 'defect: crashes']) {
    const root = base();
    put(root, changeFiles({ 'proposal.md': proposalWith(['AC-1', 'AC-2']) }));
    ev(root, acEvidence(head(root), acRow('AC-1', 'pass: ok') + acRow('AC-2', 'pass: ok') + acRow('AC-2', bad)));
    const it = acceptanceItem(root, 'feat');
    assert.equal(it.status, 'open', bad);
    assert.deepEqual(it.details.defects, ['AC-2']);
  }
});

test('item 4: an id with only "no proof" rows is blocked; a pass row beside it clears it', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': proposalWith(['AC-1']) }));
  ev(root, acEvidence(head(root), acRow('AC-1', 'no proof: needs a human with a phone')));
  let it = acceptanceItem(root, 'feat');
  assert.equal(it.status, 'blocked');
  assert.deepEqual(it.details.noProof, ['AC-1']);
  ev(root, acEvidence(head(root), acRow('AC-1', 'no proof: x') + acRow('AC-1', 'pass: later')));
  assert.equal(acceptanceItem(root, 'feat').status, 'met');
});

test('item 4: missing or stale evidence is open', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': proposalWith(['AC-1']) }));
  let it = acceptanceItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.equal(it.details.evidence, 'missing');
  ev(root, acEvidence(head(root), acRow('AC-1', 'pass: ok')));
  commitAll(root, 'evidence');
  assert.equal(acceptanceItem(root, 'feat').status, 'met');
  put(root, { 'src/a.ts': 'changed\n' });
  commitAll(root, 'code');
  it = acceptanceItem(root, 'feat');
  assert.equal(it.status, 'open');
  assert.equal(it.details.evidence, 'stale');
});

test('item 4: no AC ids anywhere is blocked', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': '# Proposal\n\n## Acceptance criteria\n\nnone\n' }));
  ev(root, acEvidence(head(root), ''));
  const it = acceptanceItem(root, 'feat');
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /no acceptance criteria/i);
});

// Fix 3 (round-29-link-and-criteria-fixes D-4). Invariant: a criterion id is the id that starts a list item of the
// "## Acceptance criteria" section (bold allowed); an id quoted inside a criterion's text, in a fence or in a table is no id.
// Layer: acceptanceItem of deliver-check.mjs (item 4) and its consumers. Suite: test-suite.
const criteriaProposal = (section) => `# Proposal\n\n## Acceptance criteria\n\n${section}\n\n## Impact\n\nNone.\n`;

test('item 4: a test name quoted in a criterion is no id, so it asks no proof row', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': criteriaProposal('- AC-1: the board shows it; the test `jira-entry AC-10` pins it\n- AC-2: and the quote "jira-entry AC-11" stays text') }));
  ev(root, acEvidence(head(root), acRow('AC-1', 'pass: ok') + acRow('AC-2', 'pass: ok')));
  const it = acceptanceItem(root, 'feat');
  assert.deepEqual(it.details.ids, ['AC-1', 'AC-2']);
  assert.deepEqual(it.details.missing, []);
  assert.equal(it.status, 'met', it.reason);
});

test('item 4: the bold form gives its id, and a letter after the digits still gives the id', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': criteriaProposal('- **AC-1** first\n* AC-2: second\n- AC-3b: third') }));
  ev(root, acEvidence(head(root), ''));
  assert.deepEqual(acceptanceItem(root, 'feat').details.ids, ['AC-1', 'AC-2', 'AC-3']);
});

test('item 4: an id inside a fence or at the start of a table row is no id', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': criteriaProposal('- AC-1: real\n\n```\n- AC-7: example\n```\n\n~~~\n- AC-8: example\n~~~\n\n| AC | text |\n|---|---|\n| AC-9 | a row |\n\n- AC-2: also real') }));
  ev(root, acEvidence(head(root), ''));
  assert.deepEqual(acceptanceItem(root, 'feat').details.ids, ['AC-1', 'AC-2']);
});

test('item 4: an unterminated fence hides every later line, and with no id before it the item is blocked', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': criteriaProposal('- AC-1: real\n\n```\n- AC-2: inside the open fence') }));
  ev(root, acEvidence(head(root), ''));
  assert.deepEqual(acceptanceItem(root, 'feat').details.ids, ['AC-1']);
  const bare = base();
  put(bare, changeFiles({ 'proposal.md': criteriaProposal('```\n- AC-1: inside the open fence') }));
  ev(bare, acEvidence(head(bare), ''));
  const it = acceptanceItem(bare, 'feat');
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /no acceptance criteria ids found/);
});

test('item 4: criteriaIds reads no id from a numbered item, an indented item or a table row outside any fence', () => {
  assert.deepEqual(criteriaIds('1. AC-3: x'), []);
  assert.deepEqual(criteriaIds('  - AC-4: y'), []);
  assert.deepEqual(criteriaIds('| AC-5 | x |'), []);
  assert.deepEqual(criteriaIds('- AC-1: real'), ['AC-1']);
  assert.deepEqual(criteriaIds(['1. AC-3: x', '  - AC-4: y', '| AC-5 | x |', '- AC-1: real'].join('\n')), ['AC-1']);
});

test('item 8: the quoted id is not asked in the body', () => {
  const root = base();
  put(root, changeFiles({ 'proposal.md': criteriaProposal('- AC-1: pinned by the test `jira-entry AC-10`') }));
  ev(root, acEvidence(head(root), acRow('AC-1', 'pass: ok')));
  const { ids } = acceptanceItem(root, 'feat').details;
  const it = bodyItem('feat', fetchPr(withPr({ body: 'feat AC-1 openspec/changes/feat/evidence.md' }).run), ids);
  assert.equal(it.status, 'met', it.reason);
});

// ---------------------------------------------------------------- fake gh (D9)

test('fake gh: answers from a fixture with stdout, stderr and exit code', () => {
  const gh = fakeGh();
  gh.set('pr-view', { stdout: { number: 7 } });
  gh.set('pr-checks', { stdout: '[]', stderr: 'warn\n', exit: 8 });
  let r = callGh(gh, 'pr', 'view', '--json', 'number');
  assert.equal(r.status, 0);
  assert.deepEqual(JSON.parse(r.stdout), { number: 7 });
  r = callGh(gh, 'pr', 'checks', '7');
  assert.deepEqual([r.status, r.stdout, r.stderr], [8, '[]', 'warn\n']);
  assert.deepEqual(gh.calls(), [['pr', 'view', '--json', 'number'], ['pr', 'checks', '7']]);
});

test('fake gh: a per-call fixture wins for that call, then the default applies', () => {
  const gh = fakeGh();
  gh.set('pr-checks', { stdout: 'default' });
  gh.set('pr-checks', { stdout: 'first', exit: 8 }, 1);
  assert.deepEqual(['first', 'default', 'default'].map(() => callGh(gh, 'pr', 'checks').stdout), ['first', 'default', 'default']);
});

test('fake gh: a missing fixture fails loudly (exit 99, names the key)', () => {
  const gh = fakeGh();
  const r = callGh(gh, 'api', 'graphql', '-f', 'query=x');
  assert.equal(r.status, 99);
  assert.match(r.stderr, /no fixture for "api-graphql"/);
  const w = callGh(gh, 'pr', 'checks', '7', '--watch');
  assert.match(w.stderr, /no fixture for "pr-checks-watch"/);
});

test('fake gh: api fixtures are keyed by method and path with / { } ? replaced by _ (auto-merge 2.1)', () => {
  const gh = fakeGh();
  gh.set('api-GET-repos__owner___repo__rules_branches_main', { stdout: '[]' });
  gh.set('api-PATCH-repos__owner___repo_', { stdout: '{}' });
  gh.set('api-GET-repos__owner___repo__contents_x.yml_ref=main', { stdout: 'q' });
  assert.equal(callGh(gh, 'api', 'repos/{owner}/{repo}/rules/branches/main').stdout, '[]');
  assert.equal(callGh(gh, 'api', '-X', 'PATCH', 'repos/{owner}/{repo}', '-F', 'allow_auto_merge=true').stdout, '{}');
  assert.equal(callGh(gh, 'api', 'repos/{owner}/{repo}/contents/x.yml?ref=main').stdout, 'q', '? becomes _');
  assert.deepEqual(gh.calls()[1], ['api', '-X', 'PATCH', 'repos/{owner}/{repo}', '-F', 'allow_auto_merge=true'], 'the log keeps the full args');
});

test('fake gh: api graphql keeps its key, and a missing api fixture fails loudly naming the key (auto-merge 2.1)', () => {
  const gh = fakeGh();
  gh.set('api-graphql', { stdout: 'g' });
  assert.equal(callGh(gh, 'api', 'graphql', '-f', 'query=x').stdout, 'g');
  const r = callGh(gh, 'api', 'repos/{owner}/{repo}');
  assert.equal(r.status, 99);
  assert.match(r.stderr, /no fixture for "api-GET-repos__owner___repo_"/);
});

test('fake gh: pr list calls get their own keys by --head and --state, and an existing pr-list fixture still answers them (archive-after-merge 2.1)', () => {
  const gh = fakeGh();
  gh.set('pr-list', { stdout: 'any' });
  assert.equal(callGh(gh, 'pr', 'list', '--head', 'ship/feat', '--state', 'all').stdout, 'any', 'the old fixture answers a call with --head');
  assert.equal(callGh(gh, 'pr', 'list', '--state', 'merged', '--limit', '100').stdout, 'any', 'and a call without --head');
  gh.set('pr-list-head-chore_archive-x', { stdout: 'archive' });
  gh.set('pr-list-state-merged', { stdout: 'merged' });
  assert.equal(callGh(gh, 'pr', 'list', '--head', 'chore/archive-x', '--state', 'all').stdout, 'archive', '/ becomes _ in the head');
  assert.equal(callGh(gh, 'pr', 'list', '--state', 'merged').stdout, 'merged');
  assert.equal(callGh(gh, 'pr', 'list', '--head', 'ship/feat', '--state', 'all').stdout, 'any', 'another head falls back to pr-list');
  assert.equal(callGh(gh, 'pr', 'view').status, 99, 'pr view is untouched by the pr-list keys');
});

test('fake gh: a pr list call with no fixture fails loudly naming its most specific key (archive-after-merge 2.1)', () => {
  const gh = fakeGh();
  const r = callGh(gh, 'pr', 'list', '--head', 'chore/archive-x', '--state', 'all');
  assert.equal(r.status, 99);
  assert.match(r.stderr, /no fixture for "pr-list-head-chore_archive-x"/);
  const s = callGh(gh, 'pr', 'list', '--state', 'merged');
  assert.match(s.stderr, /no fixture for "pr-list-state-merged"/);
  assert.match(callGh(gh, 'pr', 'list').stderr, /no fixture for "pr-list"/);
});

test('fake gh: sleep delays the answer', () => {
  const gh = fakeGh();
  gh.set('pr-view', { stdout: 'ok', sleep: 300 });
  const t = Date.now();
  assert.equal(callGh(gh, 'pr', 'view').stdout, 'ok');
  assert.ok(Date.now() - t >= 250);
});

// ---------------------------------------------------------------- locating a change, active or archived (archive-after-merge 2.2, D3)

test('locateChange: active folder, newest dated archive folder with the exact id, or null (D3)', () => {
  const root = gitRepo({ changes: { live: { 'tasks.md': 'x\n' } } });
  for (const d of ['archive/2026-01-02-x', 'archive/2026-03-04-x', 'archive/2026-05-06-xx', 'archive/2026-03-04-y']) {
    put(root, { [`openspec/changes/${d}/proposal.md`]: 'p\n' });
  }
  assert.deepEqual(locateChange(root, 'live'), { dir: join(root, 'openspec/changes/live'), archived: false });
  assert.deepEqual(locateChange(root, 'x'), { dir: join(root, 'openspec/changes/archive/2026-03-04-x'), archived: true }, 'the newest date wins and xx is not x');
  assert.equal(locateChange(root, 'nope'), null);
  assert.equal(locateChange(root, 'archive'), null, 'the archive folder is not a change');
  put(root, { 'openspec/changes/x/proposal.md': 'p\n' });
  assert.equal(locateChange(root, 'x').archived, false, 'an active folder wins over an archived one');
});

test('schemaOf: an archived change reads its own .openspec.yaml, so a devkit change in a devkit-lite project keeps ship.devkit (D3)', () => {
  const root = gitRepo({ config: 'schema: devkit-lite\nship:\n  devkit: merge\n  devkit-lite: pr\n', changes: { live: { '.openspec.yaml': 'schema: devkit\n' } } });
  put(root, { 'openspec/changes/archive/2026-11-09-x/.openspec.yaml': 'schema: devkit\n', 'openspec/changes/archive/2026-11-09-bare/proposal.md': 'p\n' });
  assert.equal(schemaOf(root, locateChange(root, 'live')), 'devkit');
  assert.equal(schemaOf(root, locateChange(root, 'x')), 'devkit');
  assert.equal(schemaOf(root, locateChange(root, 'bare')), 'devkit-lite', 'no file in the folder: the project default');
});

// ---------------------------------------------------------------- item 5: PR open at local head (D4)

test('item 5: no pull request for the branch is open, not blocked', () => {
  const t = withPr(null);
  t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "ship/feat"\n' });
  const it = pr5(t);
  assert.equal(it.id, 5);
  assert.equal(it.status, 'open');
  assert.equal(it.details.none, true);
  assert.match(it.reason, /no pull request/i);
});

test('item 5: an OPEN PR whose head is the local head is met; asks gh for the documented fields', () => {
  const t = withPr({});
  const it = pr5(t);
  assert.equal(it.status, 'met', it.reason);
  assert.deepEqual(t.gh.calls(), [['pr', 'view', '--json', PR_FIELDS]]);
});

test('item 5: local commits ahead of the PR head are open', () => {
  const root = base();
  const prHead = head(root);
  put(root, { 'src/a.ts': 'ahead\n' });
  commitAll(root, 'local only');
  const it = pr5(withPr({ headRefOid: prHead }, { root }));
  assert.equal(it.status, 'open');
  assert.equal(it.details.ahead, true);
});

test('item 5: a PR head missing from local history is blocked, whether unknown or on another branch', () => {
  const root = base();
  assert.equal(pr5(withPr({ headRefOid: '0123456789abcdef0123456789abcdef01234567' }, { root })).status, 'blocked');
  git(root, 'switch', '-q', '-c', 'other');
  put(root, { 'src/other.ts': 'o\n' });
  const elsewhere = commitAll(root, 'other');
  git(root, 'switch', '-q', 'main');
  const it = pr5(withPr({ headRefOid: elsewhere }, { root }));
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /not in local history|someone else/i);
});

test('item 5: a CLOSED or MERGED PR, or a merge conflict, is blocked', () => {
  for (const over of [{ state: 'CLOSED' }, { state: 'MERGED' }, { mergeable: 'CONFLICTING' }]) {
    const it = pr5(withPr(over));
    assert.equal(it.status, 'blocked', JSON.stringify(over));
    assert.match(it.reason, /closed|merged|conflict/i);
  }
});

test('item 5: gh missing, not authenticated or failing is blocked with the error text', () => {
  const root = base();
  const nodeOnly = join(tmpFolder('devkit-nodeonly-'), 'bin');
  mkdirSync(nodeOnly);
  symlinkSync(process.execPath, join(nodeOnly, 'node'));
  let it = prItem(root, 'feat', fetchPr(makeGh(root, { ...process.env, PATH: nodeOnly })), gitFacts(root));
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /gh/);

  for (const [exit, stderr] of [[4, 'To get started with GitHub CLI, please run:  gh auth login\n'], [1, 'boom: network down\n']]) {
    const t = withPr(null);
    t.gh.set('pr-view', { exit, stderr });
    it = pr5(t);
    assert.equal(it.status, 'blocked', stderr);
    assert.ok(it.reason.includes(stderr.trim().split('\n')[0]), it.reason);
  }
});

test('item 5: uncommitted files in the change folder are open even when the heads match', () => {
  const t = withPr({});
  put(t.root, { 'openspec/changes/feat/evidence.md': 'new\n' });
  const it = pr5(t);
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.uncommitted, ['openspec/changes/feat/evidence.md']);
});

// ---------------------------------------------------------------- item 6: required checks (D4)

const pr6 = (t) => checksItem(fetchPr(t.run), t.run);
const argsOf = (t, cmd) => t.gh.calls().filter((c) => c[0] === 'pr' && c[1] === cmd);

test('item 6: asks for --required first; all pass or skipping is met', () => {
  const t = withPr({});
  t.gh.set('pr-checks', { stdout: [check('build', 'pass'), check('lint', 'skipping')] });
  const it = pr6(t);
  assert.equal(it.id, 6);
  assert.equal(it.status, 'met', it.reason);
  assert.deepEqual(argsOf(t, 'checks'), [['pr', 'checks', '12', '--required', '--json', 'name,state,bucket,link']]);
  assert.equal(it.details.required, true);
});

test('item 6: with no required checks, falls back to all checks', () => {
  for (const [first, label] of [[{ exit: 1, stderr: "no required checks reported on the 'ship/feat' branch\n" }, 'gh error'], [{ stdout: [] }, 'empty list']]) {
    const t = withPr({});
    t.gh.set('pr-checks', first, 1);
    t.gh.set('pr-checks', { stdout: [check('build', 'pass'), check('e2e', 'fail')] }, 2);
    const it = pr6(t);
    assert.equal(it.status, 'open', label);
    assert.deepEqual(argsOf(t, 'checks').map((c) => c.includes('--required')), [true, false], label);
    assert.equal(it.details.required, false);
    assert.deepEqual(it.details.failing.map((f) => f.name), ['e2e']);
  }
});

test('item 6: no checks at all is met, and says so', () => {
  const t = withPr({});
  t.gh.set('pr-checks', { exit: 1, stderr: "no required checks reported on the 'b' branch\n" }, 1);
  t.gh.set('pr-checks', { exit: 1, stderr: "no checks reported on the 'b' branch\n" }, 2);
  const it = pr6(t);
  assert.equal(it.status, 'met');
  assert.match(it.reason, /no checks reported/);
});

test('item 6: pending checks are open and named (gh exit 8)', () => {
  const t = withPr({});
  t.gh.set('pr-checks', { exit: 8, stdout: [check('build', 'pass'), check('e2e', 'pending'), check('lint', 'pending')] });
  const it = pr6(t);
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.pending, ['e2e', 'lint']);
  assert.deepEqual(it.details.failing, []);
  assert.match(it.reason, /pending e2e, lint/);
});

test('item 6: fail and cancel are open with names and links, even when gh exits 1 with the list', () => {
  const t = withPr({});
  t.gh.set('pr-checks', { exit: 1, stdout: [check('build', 'fail', 'https://ci/run/1'), check('lint', 'cancel', 'https://ci/run/2'), check('e2e', 'pending')] });
  const it = pr6(t);
  assert.equal(it.status, 'open');
  assert.deepEqual(it.details.failing, [{ name: 'build', link: 'https://ci/run/1' }, { name: 'lint', link: 'https://ci/run/2' }]);
  assert.deepEqual(it.details.pending, ['e2e']);
  assert.ok(it.reason.includes('build (https://ci/run/1)'), it.reason);
});

test('item 6: a gh error, an unknown bucket or unreadable output is blocked; no PR is open, not blocked', () => {
  let t = withPr({});
  t.gh.set('pr-checks', { exit: 1, stderr: 'HTTP 502: bad gateway\n' });
  let it = pr6(t);
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /502/);

  t = withPr({});
  t.gh.set('pr-checks', { stdout: [check('build', 'weird')] });
  assert.equal(pr6(t).status, 'blocked');

  t = withPr({});
  t.gh.set('pr-checks', { stdout: 'not json' });
  assert.equal(pr6(t).status, 'blocked');

  t = withPr(null);
  t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "b"\n' });
  it = pr6(t);
  assert.equal(it.status, 'open');
  assert.equal(argsOf(t, 'checks').length, 0);

  t = withPr(null);
  t.gh.set('pr-view', { exit: 4, stderr: 'gh auth login\n' });
  assert.equal(pr6(t).status, 'blocked');
});

// ---- gh-version: a gh older than 2.50.0 has its own blocked reason (AC-1, AC-5, AC-6)

test('gh-version 5: an unknown --json flag on gh 2.46.0 is blocked with its own reason (AC-1)', () => {
  const t = withPr({});
  t.gh.set('pr-checks', { exit: 1, stderr: OLD_FLAG('json') });
  t.gh.set('version', { stdout: 'gh version 2.46.0 (2024-03-18)\n' });
  const it = pr6(t);
  assert.equal(it.status, 'blocked');
  for (const part of ['2.46.0', '2.50.0', 'update gh']) assert.ok(it.reason.includes(part), it.reason);
  assert.deepEqual(it.details.ghTooOld, { installed: '2.46.0', minimum: '2.50.0' });
  assert.equal(versionsOf(t).length, 1);
  assert.equal(argsOf(t, 'checks').length, 1);
});

test('gh-version 6: an unknown --required flag is told apart the same way (AC-1)', () => {
  const t = withPr({});
  t.gh.set('pr-checks', { exit: 1, stderr: OLD_FLAG('required') });
  t.gh.set('version', { stdout: 'gh version 2.46.0 (2024-03-18)\n' });
  const it = pr6(t);
  assert.equal(it.status, 'blocked');
  assert.deepEqual(it.details.ghTooOld, { installed: '2.46.0', minimum: '2.50.0' });
  assert.equal(versionsOf(t).length, 1);
  assert.equal(argsOf(t, 'checks').length, 1);
});

test('gh-version 7: an unreadable version still names the old gh, as an unknown version (AC-5)', () => {
  const cases = [{ exit: 1, stderr: 'boom\n' }, { stdout: 'gh version DEV\n' }, null];
  for (const answer of cases) {
    const t = withPr({});
    t.gh.set('pr-checks', { exit: 1, stderr: OLD_FLAG('json') });
    if (answer) t.gh.set('version', answer);
    const it = pr6(t);
    assert.equal(it.status, 'blocked', JSON.stringify(answer));
    assert.equal(it.details.ghTooOld.installed, null);
    assert.equal(it.details.ghTooOld.minimum, '2.50.0');
    assert.ok(it.reason.includes('of an unknown version') && it.reason.includes('2.50.0'), it.reason);
  }
});

test('gh-version 8: every other failure keeps today\'s reason and asks for no version (AC-6)', () => {
  const asked = (t) => versionsOf(t).length;
  const cases = [
    ['HTTP 502: bad gateway\n', 'cannot read the checks: HTTP 502: bad gateway'],
    ['HTTP 401: Bad credentials (https://api.github.com/graphql)\nTry authenticating with:  gh auth login\n', 'cannot read the checks: HTTP 401: Bad credentials (https://api.github.com/graphql)'],
  ];
  for (const [stderr, reason] of cases) {
    const t = withPr({});
    t.gh.set('pr-checks', { exit: 1, stderr });
    const it = pr6(t);
    assert.equal(it.status, 'blocked');
    assert.equal(it.reason, reason);
    assert.equal(it.details.ghTooOld, undefined);
    assert.equal(asked(t), 0);
  }
  const t = withPr({});
  t.gh.set('pr-checks', { stdout: 'not json' });
  const it = pr6(t);
  assert.equal(it.reason, 'cannot read the checks: gh pr checks returned unreadable output');
  assert.equal(it.details.ghTooOld, undefined);
  assert.equal(asked(t), 0);
  // A missing gh and a timeout, through a stub: the unknown-flag text does not matter then.
  const calls = [];
  const stub = (r) => (args) => { calls.push(args); return { status: null, stdout: '', stderr: OLD_FLAG('json'), missing: false, timedOut: false, overflowed: false, ...r }; };
  for (const [r, why] of [[{ missing: true }, 'gh is not installed or not on PATH'], [{ timedOut: true }, 'gh timed out']]) {
    calls.length = 0;
    const got = checksItem({ pr: { number: 12 } }, stub(r));
    assert.equal(got.status, 'blocked');
    assert.equal(got.reason, `cannot read the checks: ${why}`);
    assert.equal(got.details.ghTooOld, undefined);
    assert.deepEqual(calls.filter((c) => c[0] === '--version'), []);
  }
});

test('gh-version 9: a readable answer asks for no version (AC-6)', () => {
  const lists = [
    [{ stdout: [check('build', 'pass')] }, 'met'],
    [{ exit: 8, stdout: [check('build', 'pending')] }, 'open'],
  ];
  for (const [answer, status] of lists) {
    const t = withPr({});
    t.gh.set('pr-checks', answer);
    assert.equal(pr6(t).status, status);
    assert.equal(versionsOf(t).length, 0);
  }
  const t = withPr({});
  t.gh.set('pr-checks', { exit: 1, stderr: "no required checks reported on the 'b' branch\n" }, 1);
  t.gh.set('pr-checks', { stdout: [check('build', 'pass')] }, 2);
  assert.equal(pr6(t).status, 'met');
  assert.equal(versionsOf(t).length, 0);
});

// ---------------------------------------------------------------- item 7: conversation answered (D4)

const comment = (author, at, url = 'https://gh/c1', a) => ({ author, authorAssociation: assoc(author, a), createdAt: at, url });
const rev = (author, state, at, body = '', a) => ({ author, authorAssociation: assoc(author, a), state, submittedAt: at, body });
const me = who('me');
const bot = who('coverage-bot', 'Bot');
const pr7 = (graphql) => {
  const t = withPr({});
  if (graphql) t.gh.set('api-graphql', { stdout: conversation(graphql) });
  return { t, it: conversationItem(fetchPr(t.run), t.run) };
};

test('item 7: nothing to answer is met; the query asks for the viewer and the PR number', () => {
  const { t, it } = pr7({});
  assert.equal(it.id, 7);
  assert.equal(it.status, 'met', it.reason);
  const call = t.gh.calls().find((c) => c[0] === 'api');
  assert.deepEqual(call.slice(0, 2), ['api', 'graphql']);
  assert.ok(call.some((a) => /viewer\s*{\s*login/.test(a)), 'queries viewer.login');
  assert.ok(call.includes('number=12'), 'passes the PR number');
});

test('item 7: an unresolved thread whose last comment is not the viewer is open; resolved or viewer-last is met', () => {
  assert.equal(pr7({ threads: [thread(false, ann)] }).it.status, 'open');
  assert.deepEqual(pr7({ threads: [thread(false, ann, undefined, 'https://gh/x')] }).it.details.threads, ['https://gh/x']);
  assert.equal(pr7({ threads: [thread(true, ann)] }).it.status, 'met');
  assert.equal(pr7({ threads: [thread(false, me)] }).it.status, 'met');
});

test('item 7: a bot\'s unresolved review thread counts like a person\'s', () => {
  assert.equal(pr7({ threads: [thread(false, bot)] }).it.status, 'open');
});

test('item 7: a person\'s top-level comment or review body newer than the viewer\'s latest is open', () => {
  const older = '2026-01-01T00:00:00Z';
  const newer = '2026-01-03T00:00:00Z';
  assert.equal(pr7({ comments: [comment(me, '2026-01-02T00:00:00Z'), comment(ann, newer)] }).it.status, 'open');
  assert.equal(pr7({ comments: [comment(ann, older), comment(me, '2026-01-02T00:00:00Z')] }).it.status, 'met');
  assert.equal(pr7({ comments: [comment(ann, older)] }).it.status, 'open', 'no word from the viewer yet');
  assert.equal(pr7({ reviews: [rev(ann, 'COMMENTED', newer, 'please look at this')], comments: [comment(me, '2026-01-02T00:00:00Z')] }).it.status, 'open');
  assert.equal(pr7({ reviews: [rev(ann, 'APPROVED', newer, '')], comments: [comment(me, '2026-01-02T00:00:00Z')] }).it.status, 'met', 'an empty review body asks nothing');
  assert.equal(pr7({ comments: [comment(me, newer)] }).it.status, 'met', 'the viewer\'s own comments never count');
});

test('item 7: a viewer reply inside a thread does not answer earlier top-level comments or review bodies', () => {
  const { it } = pr7({
    comments: [comment(ann, '2026-01-02T00:00:00Z')],
    reviews: [rev(ann, 'COMMENTED', '2026-01-02T00:00:00Z', 'please look')],
    threads: [thread(false, me, '2026-01-05T00:00:00Z')],
  });
  assert.equal(it.status, 'open', it.reason);
  assert.equal(it.details.comments.length, 2);
});

test('item 7: a later top-level viewer comment or review answers a person\'s top-level comment', () => {
  const asked = comment(ann, '2026-01-02T00:00:00Z');
  assert.equal(pr7({ comments: [asked, comment(me, '2026-01-03T00:00:00Z')] }).it.status, 'met');
  assert.equal(pr7({ comments: [asked], reviews: [rev(me, 'COMMENTED', '2026-01-03T00:00:00Z', 'done')] }).it.status, 'met');
});

test('item 7: only OWNER, MEMBER and COLLABORATOR people count; outside authors are ignored', () => {
  const at = '2026-01-03T00:00:00Z';
  for (const a of ['OWNER', 'MEMBER', 'COLLABORATOR']) {
    assert.equal(pr7({ comments: [comment(ann, at, undefined, a)] }).it.status, 'open', a);
  }
  const outsider = who('mallory');
  for (const a of ['CONTRIBUTOR', 'NONE', 'FIRST_TIME_CONTRIBUTOR', 'FIRST_TIMER', 'MANNEQUIN']) {
    assert.equal(pr7({ comments: [comment(outsider, at, undefined, a)] }).it.status, 'met', `comment ${a}`);
    assert.equal(pr7({ reviews: [rev(outsider, 'COMMENTED', at, 'do this', a)] }).it.status, 'met', `review ${a}`);
    assert.equal(pr7({ threads: [thread(false, outsider, at, undefined, a)] }).it.status, 'met', `thread ${a}`);
    assert.equal(pr7({ reviews: [rev(outsider, 'CHANGES_REQUESTED', at, '', a)] }).it.status, 'met', `changes requested ${a}`);
  }
  const missing = { ...comment(outsider, at), authorAssociation: undefined };
  assert.equal(pr7({ comments: [missing] }).it.status, 'met', 'no association is not trusted');
});

test('item 7: the query asks for authorAssociation', () => {
  const { t } = pr7({});
  const call = t.gh.calls().find((c) => c[0] === 'api');
  assert.equal((call.find((a) => a.startsWith('query=')).match(/authorAssociation/g) || []).length, 3);
});

test('item 7: a bot\'s top-level comment and review body are ignored, however new', () => {
  const { it } = pr7({ comments: [comment(bot, '2026-02-01T00:00:00Z')], reviews: [rev(bot, 'COMMENTED', '2026-02-01T00:00:00Z', 'coverage 91%')] });
  assert.equal(it.status, 'met', it.reason);
});

test('item 7: CHANGES_REQUESTED is open before a reply and blocked after, for people and bots', () => {
  for (const author of [ann, bot]) {
    const asked = rev(author, 'CHANGES_REQUESTED', '2026-01-02T00:00:00Z');
    let r = pr7({ reviews: [asked] }).it;
    assert.equal(r.status, 'open', author.login);
    assert.deepEqual(r.details.changesRequested, [author.login]);
    r = pr7({ reviews: [asked], comments: [comment(me, '2026-01-03T00:00:00Z')] }).it;
    assert.equal(r.status, 'blocked', author.login);
    assert.match(r.reason, new RegExp(`waiting on ${author.login}`));
  }
});

test('item 7: a later approval or dismissal by the same reviewer clears CHANGES_REQUESTED', () => {
  for (const state of ['APPROVED', 'DISMISSED']) {
    const { it } = pr7({ reviews: [rev(ann, 'CHANGES_REQUESTED', '2026-01-02T00:00:00Z'), rev(ann, state, '2026-01-04T00:00:00Z')], comments: [comment(me, '2026-01-05T00:00:00Z')] });
    assert.equal(it.status, 'met', state);
  }
});

test('item 7: more than 100 threads is blocked', () => {
  const { it } = pr7({ more: true });
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /100/);
});

test('item 7: a gh error is blocked and no PR is open', () => {
  const t = withPr({});
  t.gh.set('api-graphql', { exit: 1, stderr: 'GraphQL: rate limited\n' });
  const it = conversationItem(fetchPr(t.run), t.run);
  assert.equal(it.status, 'blocked');
  assert.match(it.reason, /rate limited/);
  const none = withPr(null);
  none.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "b"\n' });
  assert.equal(conversationItem(fetchPr(none.run), none.run).status, 'open');
});

// ---------------------------------------------------------------- item 8: PR body complete (D4)

test('item 8: a body naming the change id, every AC id and the evidence link is met', () => {
  const body = 'Ship feat.\n- AC-1: x\n- AC-12: y\nEvidence: openspec/changes/feat/evidence.md\n';
  const it = bodyItem('feat', fetchPr(withPr({ body }).run), ['AC-1', 'AC-12']);
  assert.equal(it.id, 8);
  assert.equal(it.status, 'met', it.reason);
});

test('item 8: lists what the body misses; AC-1 is not covered by AC-12', () => {
  const none = bodyItem('feat', fetchPr(withPr({ body: 'AC-12 only' }).run), ['AC-1', 'AC-12']);
  assert.equal(none.status, 'open');
  assert.deepEqual(none.details.missing, ['feat', 'AC-1', 'openspec/changes/feat/evidence.md']);
  assert.match(none.reason, /AC-1/);
  const ok = bodyItem('feat', fetchPr(withPr({ body: 'feat AC-1 openspec/changes/feat/evidence.md' }).run), ['AC-1']);
  assert.equal(ok.status, 'met');
});

test('item 8: no PR is open and a gh error is blocked', () => {
  const t = withPr(null);
  t.gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch "b"\n' });
  assert.equal(bodyItem('feat', fetchPr(t.run), []).status, 'open');
  t.gh.set('pr-view', { exit: 1, stderr: 'boom\n' });
  assert.equal(bodyItem('feat', fetchPr(t.run), []).status, 'blocked');
});

// ---------------------------------------------------------------- nextStep and summary (D4)

test('nextStep: all eight met is ready (row 21)', () => {
  assert.equal(nextStep(state()).step, 'ready');
});

test('nextStep row 1: a schema whose ship mode is plan stops, before anything else (AC-1)', () => {
  const n = nextStep(state({ ship: 'plan', branchOk: false, dirty: ['src/a.ts'] }));
  assert.equal(n.step, 'stop-plan-mode');
  assert.match(n.reason, /plan/);
});

test('nextStep row 1: a merge-mode change does not stop as plan mode (design D2)', () => {
  assert.equal(nextStep(state({ ship: 'merge' })).step, 'enable-auto-merge', 'at 8/8 merge mode enables auto-merge instead of reporting ready (row 21a)');
  assert.equal(nextStep(state({ ship: 'merge', dirty: ['src/a.ts'] })).step, 'commit');
});

test('nextStep row 2: a branch that does not select the change stops', () => {
  assert.equal(nextStep(state({ branchOk: false })).step, 'stop-branch');
});

test('nextStep row 3: a devkit change without APPROVED readiness stops (AC-3); devkit-lite is not asked', () => {
  const n = nextStep(state({ schema: 'devkit', needsReadiness: true, readiness: 'NEEDS-REVISION' }));
  assert.equal(n.step, 'stop-not-approved');
  assert.match(n.reason, /NEEDS-REVISION/);
  assert.equal(nextStep(state({ schema: 'devkit', needsReadiness: true, readiness: 'APPROVED' })).step, 'ready');
  assert.equal(nextStep(state({ needsReadiness: false, readiness: null })).step, 'ready');
  assert.match(nextStep(state({ needsReadiness: true, readiness: null })).reason, /missing/);
});

test('nextStep row 4: the first phase with an unticked non-gate task is implemented, never a later one', () => {
  const phases = [
    { n: 1, title: 'One', open: [], gate: { id: '1.2', done: true, command: 'a' } },
    { n: 2, title: 'Two', open: ['2.1'], gate: { id: '2.2', done: false, command: 'b' } },
    { n: 3, title: 'Three', open: ['3.1'], gate: { id: '3.2', done: false, command: 'c' } },
  ];
  const n = nextStep(state({ phases }));
  assert.deepEqual([n.step, n.phase], ['implement', 2]);
});

test('nextStep row 5: a phase whose tasks are ticked but whose gate is not runs the gate', () => {
  const phases = [
    { n: 1, title: 'One', open: [], gate: { id: '1.2', done: false, command: 'npm test' } },
    { n: 2, title: 'Two', open: ['2.1'], gate: { id: '2.2', done: false, command: 'b' } },
  ];
  const n = nextStep(state({ phases }));
  assert.deepEqual([n.step, n.phase, n.task, n.command], ['gate', 1, '1.2', 'npm test']);
});

test('nextStep row 6: uncommitted changes outside openspec/ are committed first', () => {
  const n = nextStep(state({ dirty: ['src/a.ts'], items: { 2: open({ stale: ['code-quality-reviewer'] }) } }));
  assert.equal(n.step, 'commit');
});

test('nextStep row 8: a rejected review at a current commit goes to fix-review with its findings', () => {
  const n = nextStep(rejectedState());
  assert.equal(n.step, 'fix-review');
  assert.deepEqual(n.reviewers, ['code-quality-reviewer']);
  assert.deepEqual(n.findings, [{ reviewer: 'code-quality-reviewer', excerpt: '[blocking] x' }]);
});

test('jira-entry-followups AC-3 nextStep: planDirty with a fix gives commit, without a fix or without planDirty it does not', () => {
  const planDirty = ['openspec/changes/feat/design.md'];
  const withFix = nextStep(rejectedState({ planDirty }));
  assert.equal(withFix.step, 'commit');
  assert.deepEqual(withFix.paths, planDirty);
  assert.match(withFix.reason, /the fix for code-quality-reviewer is not committed: openspec\/changes\/feat\/design\.md/);
  assert.equal(nextStep(state({ planDirty })).step, 'ready', 'nothing to fix: planDirty is no step of its own');
  assert.equal(nextStep(rejectedState({ planDirty: [] })).step, 'fix-review', 'an empty planDirty');
  assert.equal(nextStep(rejectedState()).step, 'fix-review', 'a state with no planDirty key');
  assert.equal(nextStep(rejectedState({ planDirty, reviewMd: { consensus: 'FAIL', round: 2 } })).step, 'stop-review-deadlock', 'the round-2 stop keeps its place');
});

test('nextStep row 7: FAIL (round 2/2) with a current rejected review stops (AC-4)', () => {
  const n = nextStep(rejectedState({ reviewMd: { consensus: 'FAIL', round: 2 } }));
  assert.equal(n.step, 'stop-review-deadlock');
  assert.match(n.reason, /code-quality-reviewer/);
});

// Invariant: at the round limit a rejecting verdict, current or stale, stops for the owner until one more round is recorded. Layer:
// deliver-check's nextStep on a built state. Suite: deliver-check.
test('nextStep rows 7 and 9: after a later product commit at the round limit the stale rejected review still stops for the owner (review-round-limit-record AC-4)', () => {
  const n = nextStep(state({
    reviewMd: { consensus: 'FAIL', round: 2 },
    reviews: [{ name: 'code-quality-reviewer', verdict: 'REJECTED', current: false }, { name: 'test-coverage-reviewer', verdict: 'APPROVED', current: false }],
    items: { 2: open({ stale: ['code-quality-reviewer', 'test-coverage-reviewer'], rejected: ['code-quality-reviewer'] }) },
  }));
  assert.deepEqual([n.step, n.reviewers], ['stop-review-deadlock', ['code-quality-reviewer']]);
});

test('nextStep row 9: after FAIL (round 1/2) and a fix commit the rejected reviewer is re-run as round 2', () => {
  const n = nextStep(state({
    reviewMd: { consensus: 'FAIL', round: 1 },
    reviews: [{ name: 'code-quality-reviewer', verdict: 'REJECTED', current: false }, { name: 'test-coverage-reviewer', verdict: 'APPROVED', current: false }],
    items: { 2: open({ stale: ['code-quality-reviewer', 'test-coverage-reviewer'], rejected: ['code-quality-reviewer'] }) },
  }));
  assert.deepEqual([n.step, n.round], ['review', 2]);
});

test('nextStep row 9: reviewers stale only after an approval re-run at round 1, and only the stale ones (AC-7)', () => {
  const n = nextStep(state({
    reviewMd: { consensus: 'FAIL', round: 1 },
    reviews: [{ name: 'code-quality-reviewer', verdict: 'APPROVED', current: true }, { name: 'test-coverage-reviewer', verdict: 'APPROVED', current: false }],
    items: { 2: open({ stale: ['test-coverage-reviewer'] }) },
  }));
  assert.deepEqual([n.step, n.round, n.reviewers], ['review', 1, ['test-coverage-reviewer']]);
  const first = nextStep(state({ reviewMd: null, items: { 2: open({ stale: ['test-coverage-reviewer'] }) } }));
  assert.equal(first.round, 1);
});

test('nextStep row 9: missing reviewers and approved reviewers with undisposed findings are reviewed', () => {
  let n = nextStep(state({ reviews: [], items: { 2: open({ missing: ['code-quality-reviewer', 'test-coverage-reviewer'] }) } }));
  assert.deepEqual([n.step, n.reviewers], ['review', ['code-quality-reviewer', 'test-coverage-reviewer']]);
  n = nextStep(state({ items: { 3: open({ undisposed: [{ reviewer: 'security-reviewer', excerpt: '[important] y' }] }) } }));
  assert.deepEqual([n.step, n.reviewers], ['review', ['security-reviewer']]);
});

// The real round-1 line of release-rebase-pin (af4055a, test-coverage-reviewer.md): approved, with an open important.
// Copied here because CI's push run checks out shallow.
const REAL_ROUND1_LINE = "- [important] [6] \"at every rebase stop\" has no multi-stop test: every pin test in release-rebase.test.mjs:440-520 has one change commit, so the pin branch of the loop at release-rebase.mjs:270 runs once. With two change commits that both touch docs/openspec-flow.md, a bug that reuses a stale `pinMerged` or `baseVersion`, or that fails at the second stop, stays green. · write in: release-rebase.test.mjs, with releaseRepo plus a second commit on feature (style of the \"second entry\" test near :304), asserting exit 0 and both edits present.";

function approvedWithOpenFinding(severity) {
  const root = gitRepo({ changes: { feat: { 'tasks.md': '- [x] 1.1 a\n' } } });
  const text = REAL_ROUND1_LINE.replace('[important]', `[${severity}]`);
  put(root, { 'openspec/changes/feat/reviews/test-coverage-reviewer.md': `Verdict: approved\nCommit: ${'c'.repeat(40)}\n\n### Findings\n${text}\n` });
  const item3 = findingsItem(root, 'feat');
  assert.equal(item3.status, 'open');
  return item3;
}

test('nextStep: an approved review at the current commit with an undisposed important finding goes to fix-review with that finding (AC-6)', () => {
  for (const severity of ['important', 'blocking']) {
    const n = nextStep(state({
      reviews: [{ name: 'code-quality-reviewer', verdict: 'APPROVED', current: true }, { name: 'test-coverage-reviewer', verdict: 'APPROVED', current: true }],
      items: { 3: approvedWithOpenFinding(severity) },
    }));
    assert.equal(n.step, 'fix-review', severity);
    assert.deepEqual(n.reviewers, ['test-coverage-reviewer']);
    assert.equal(n.findings.length, 1);
    assert.ok(n.findings[0].excerpt.startsWith(`[${severity}] [6] "at every rebase stop"`), n.findings[0].excerpt);
    assert.match(n.reason, /test-coverage-reviewer approved with an undisposed finding/);
  }
});

test('nextStep: a rejected review and an approved one with an open finding give one fix-review with both reviewers and both findings', () => {
  const item3 = approvedWithOpenFinding('important');
  const undisposed = [{ reviewer: 'code-quality-reviewer', excerpt: '[blocking] x' }, ...item3.details.undisposed];
  const n = nextStep(state({
    reviewMd: { consensus: 'FAIL', round: 1 },
    reviews: [{ name: 'code-quality-reviewer', verdict: 'REJECTED', current: true }, { name: 'test-coverage-reviewer', verdict: 'APPROVED', current: true }],
    items: { 3: open({ undisposed }) },
  }));
  assert.equal(n.step, 'fix-review');
  assert.deepEqual(n.reviewers, ['code-quality-reviewer', 'test-coverage-reviewer']);
  assert.deepEqual(n.findings.map((f) => f.reviewer), ['code-quality-reviewer', 'test-coverage-reviewer']);
  assert.match(n.reason, /code-quality-reviewer rejected at the current commit; test-coverage-reviewer approved with an undisposed finding/);
});

test('nextStep: an approved but stale review with an undisposed finding is still reviewed', () => {
  const n = nextStep(state({
    reviews: [{ name: 'code-quality-reviewer', verdict: 'APPROVED', current: true }, { name: 'test-coverage-reviewer', verdict: 'APPROVED', current: false }],
    items: { 2: open({ stale: ['test-coverage-reviewer'] }), 3: approvedWithOpenFinding('important') },
  }));
  assert.deepEqual([n.step, n.reviewers], ['review', ['test-coverage-reviewer']]);
});

test("review round: findingsItem reads findingLine's refuted line as refuted and its open line as undisposed", () => {
  const root = gitRepo({ changes: { feat: { 'tasks.md': '- [x] 1.1 a\n' } } });
  const f = (over) => ({ id: 'F1', severity: 'important', location: 'a.mjs:1', text: 'a problem', disposition: null, ...over });
  const lines = [
    findingLine(f({ disposition: 'refuted: a.mjs:1 shows it is fine / the test passes' })),
    findingLine(f({ id: 'F2', severity: 'blocking', text: 'still open' })),
    findingLine(f({ id: 'F3', severity: 'nit', text: 'only a nit' })),
  ];
  put(root, { 'openspec/changes/feat/reviews/code-quality-reviewer.md': `Verdict: rejected\nCommit: ${'d'.repeat(40)}\n\n### Findings\n${lines.join('\n')}\n` });
  const it = findingsItem(root, 'feat');
  assert.equal(it.details.refuted, 1);
  assert.equal(it.details.undisposed.length, 1);
  assert.ok(it.details.undisposed[0].excerpt.startsWith('[blocking] a.mjs:1 — still open'), it.details.undisposed[0].excerpt);
});

test("review round: readReviewMd reads consolidate's Consensus line and round", () => {
  const root = gitRepo();
  const mk = (round, text) => {
    const args = { change: 'feat', changeDir: 'openspec/changes/feat', round, path: 'agents', range: 'main..HEAD', structural: 'PASS', preamble: '', bench: [{ reviewer: 'code-quality-reviewer', previous: null, range: null }] };
    const s = validateStage1('code-quality-reviewer', { declined: false, commit: 'e'.repeat(40), uncommitted: false, heading: '## h', read: ['a.mjs'], notRead: [], findings: [{ severity: 'important', location: 'x', text }], sections: '' }, 'e'.repeat(40));
    return consolidate({ args, outcomes: [outcomeOf(args, s, {})], failed: [], notes: [] }).text;
  };
  const file = join(root, 'openspec/changes/feat/review.md');
  put(root, { 'openspec/changes/feat/review.md': mk(1, 'one') });
  assert.deepEqual(readReviewMd(file), { consensus: 'FAIL', round: 1 });
  put(root, { 'openspec/changes/feat/review.md': `${mk(1, 'one')}\n${mk(2, 'two')}` });
  assert.deepEqual(readReviewMd(file), { consensus: 'FAIL', round: 2 });
});

test('nextStep row 10: a fail or defect row at current evidence goes to fix-defect', () => {
  const n = nextStep(state({ items: { 4: open({ defects: ['AC-1'], proven: [] }) } }));
  assert.deepEqual([n.step, n.defects], ['fix-defect', ['AC-1']]);
});

test('nextStep row 11: missing or stale evidence, or a missing gate or AC row, goes to verify', () => {
  for (const items of [
    { 1: open({ evidence: 'missing' }) },
    { 1: open({ evidence: 'stale' }) },
    { 1: open({ missingGates: ['npm test'] }) },
    { 4: open({ evidence: 'stale' }) },
    { 4: open({ missing: ['AC-1'], proven: [] }) },
  ]) assert.equal(nextStep(state({ items })).step, 'verify', JSON.stringify(items));
});

test('nextStep row 11 before row 10: a defect row on stale evidence is verified again, not fixed', () => {
  assert.equal(nextStep(state({ items: { 4: open({ defects: ['AC-1'], evidence: 'stale' }) } })).step, 'verify');
});

const noReviews = (kind) => (kind === 'stale'
  ? { reviews: BOTH.map((name) => ({ name, verdict: 'APPROVED', current: false })), 2: open({ stale: BOTH }) }
  : { reviews: [], 2: open({ missing: BOTH }) });

test('AC-1 evidence-first: missing or stale evidence with both reviewers missing or stale goes to verify, not review', () => {
  for (const evidence of [{ 1: open({ evidence: 'missing' }) }, { 4: open({ evidence: 'stale', proven: [] }) }]) {
    for (const kind of ['missing', 'stale']) {
      const r = noReviews(kind);
      const n = nextStep(state({ reviews: r.reviews, items: { ...evidence, 2: r[2] } }));
      assert.equal(n.step, 'verify', `${JSON.stringify(evidence)} ${kind}`);
    }
  }
});

test('AC-1 evidence-first: current evidence with no defect and the reviewers missing goes to review with both, round 1', () => {
  const r = noReviews('missing');
  const n = nextStep(state({ reviews: r.reviews, items: { 2: r[2] } }));
  assert.deepEqual([n.step, n.reviewers, n.round], ['review', BOTH, 1]);
});

test('AC-2 defect-before-review: a defect row at current evidence goes to fix-defect with the reviewers missing, stale, or approved', () => {
  const defect = { 4: open({ defects: ['AC-1'], proven: [] }) };
  for (const kind of ['missing', 'stale']) {
    const r = noReviews(kind);
    const n = nextStep(state({ reviews: r.reviews, items: { ...defect, 2: r[2] } }));
    assert.deepEqual([n.step, n.defects], ['fix-defect', ['AC-1']], kind);
  }
  assert.equal(nextStep(state({ items: defect })).step, 'fix-defect', 'approved, nothing undisposed');
});

test('D2: a current rejected review beside a current defect gives fix-review, before fix-defect', () => {
  const n = nextStep(rejectedState({ items: { 4: open({ defects: ['AC-1'], proven: [] }) } }));
  assert.equal(n.step, 'fix-review');
});

test('D2: a round-2 deadlock stays first, with the evidence missing', () => {
  const n = nextStep(rejectedState({ reviewMd: { consensus: 'FAIL', round: 2 }, items: { 1: open({ evidence: 'missing' }) } }));
  assert.equal(n.step, 'stop-review-deadlock');
});

test('D2: a no-proof criterion at current evidence still reviews, then blocks at item 4', () => {
  const noProof = blocked({ noProof: ['AC-1'], proven: [] });
  const r = noReviews('missing');
  assert.equal(nextStep(state({ reviews: r.reviews, items: { 2: r[2], 4: noProof } })).step, 'review');
  const stuck = nextStep(state({ items: { 4: noProof } }));
  assert.deepEqual([stuck.step, stuck.item], ['blocked', 4]);
});

test('nextStep row 12: a blocked item 1 to 4 stops with that item', () => {
  for (const n of [1, 2, 3, 4]) {
    const r = nextStep(state({ items: { [n]: blocked() } }));
    assert.deepEqual([r.step, r.item], ['blocked', n], `item ${n}`);
  }
});

test('nextStep row 13: no PR opens one (item 5 none)', () => {
  const n = nextStep(state({ pr: null, items: { 5: open({ none: true }), 6: open(), 7: open(), 8: open() } }));
  assert.equal(n.step, 'open-pr');
});

test('nextStep row 14: a blocked item 5 stops', () => {
  const n = nextStep(state({ items: { 5: blocked() } }));
  assert.deepEqual([n.step, n.item], ['blocked', 5]);
});

test('nextStep row 15: local ahead or uncommitted change files push', () => {
  assert.equal(nextStep(state({ items: { 5: open({ ahead: true }) } })).step, 'push');
  assert.equal(nextStep(state({ items: { 5: open({ uncommitted: ['openspec/changes/feat/evidence.md'] }) } })).step, 'push');
});

test('nextStep row 16: an incomplete PR body is edited', () => {
  const n = nextStep(state({ items: { 8: open({ missing: ['AC-1'] }) } }));
  assert.deepEqual([n.step, n.missing], ['edit-pr-body', ['AC-1']]);
});

test('nextStep row 17: failing checks go to fix-checks with names and links, before open conversation', () => {
  const failing = [{ name: 'build', link: 'https://ci/1' }];
  const n = nextStep(state({ items: { 6: open({ failing }), 7: open({ threads: ['https://gh/t'] }) } }));
  assert.deepEqual([n.step, n.failing], ['fix-checks', failing]);
});

test('nextStep row 18: an open conversation is answered, listing threads and comments', () => {
  const n = nextStep(state({ items: { 7: open({ threads: ['https://gh/t'], comments: ['https://gh/c'] }) } }));
  assert.deepEqual([n.step, n.threads, n.comments], ['answer', ['https://gh/t'], ['https://gh/c']]);
  assert.equal(nextStep(state({ items: { 7: open({ changesRequested: ['ann'] }) } })).step, 'answer');
});

test('nextStep row 19: a blocked item 6 or 7 stops', () => {
  assert.deepEqual(['blocked', 6], [nextStep(state({ items: { 6: blocked() } })).step, nextStep(state({ items: { 6: blocked() } })).item]);
  const n = nextStep(state({ items: { 7: blocked({ waiting: ['ann'] }) } }));
  assert.deepEqual([n.step, n.item], ['blocked', 7]);
});

test('nextStep row 20: pending checks wait', () => {
  const n = nextStep(state({ items: { 6: open({ pending: ['e2e'] }) } }));
  assert.deepEqual([n.step, n.pending], ['wait-checks', ['e2e']]);
});

test('nextStep: open work on a blocked-and-open item 7 is answered before the stop', () => {
  const n = nextStep(state({ items: { 7: blocked({ threads: ['https://gh/t'], waiting: ['ann'] }) } }));
  assert.equal(n.step, 'answer');
});

test('summarize: ready only at 8/8, else the lowest blocked item, else the lowest open item (AC-8)', () => {
  const sum = (items) => summarize(state({ items }).items);
  assert.deepEqual(sum({}), { met: 8, summary: 'ready' });
  assert.deepEqual(sum({ 2: open(), 5: open() }), { met: 6, summary: 'in progress: item 2' });
  assert.deepEqual(sum({ 2: open(), 6: blocked(), 7: blocked() }), { met: 5, summary: 'blocked: item 6' });
});

// ---------------------------------------------------------------- resume and walkthrough (AC-2, AC-5)

test('AC-3: a devkit change without readiness.md stops as not approved', () => {
  const { state } = devkitRepo();
  const s = state();
  assert.equal(s.needsReadiness, true);
  assert.equal(s.readiness, null);
  const next = nextStep(s);
  assert.equal(next.step, 'stop-not-approved');
  assert.match(next.reason, /missing/);
});

test('AC-3: a devkit change whose readiness Status is not APPROVED stops as not approved', () => {
  for (const status of ['BLOCKED', 'NEEDS_CHANGES', 'APPROVED | BLOCKED']) {
    const next = nextStep(devkitRepo({ readiness: status }).state());
    assert.equal(next.step, 'stop-not-approved', status);
  }
  assert.match(nextStep(devkitRepo({ readiness: 'BLOCKED' }).state()).reason, /BLOCKED/);
});

test('AC-3: an APPROVED readiness lets a devkit change proceed past the stop', () => {
  const s = devkitRepo({ readiness: 'APPROVED' }).state();
  assert.equal(s.readiness, 'APPROVED');
  assert.notEqual(nextStep(s).step, 'stop-not-approved');
  assert.notEqual(nextStep(s).step, 'stop-branch');
});

test('AC-3: a schema without a readiness artifact never asks for readiness.md', () => {
  const t = shipRepo();
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.equal(s.needsReadiness, false);
});

test('CLI --json: a devkit change reports next.step stop-not-approved, then moves on when APPROVED', () => {
  const t = devkitRepo();
  const j = JSON.parse(runCli(t, ['feat', '--json']).out);
  assert.equal(j.schema, 'devkit');
  assert.equal(j.next.step, 'stop-not-approved');
  put(t.root, { 'openspec/changes/feat/readiness.md': '# Readiness\n\n- Status: APPROVED\n' });
  assert.notEqual(JSON.parse(runCli(t, ['feat', '--json']).out).next.step, 'stop-not-approved');
});

// ---------------------------------------------------------------- plan approval on disk (conduct-rounds D7, AC-5)

test('stop-plan-approval: APPROVED readiness with no approval.md waits for the owner, naming the readiness hash (AC-5)', () => {
  const t = planRepo();
  const next = nextStep(t.state());
  assert.equal(next.step, 'stop-plan-approval');
  assert.equal(next.readiness, readinessHash(t.root));
  assert.match(next.readiness, /^sha256:[0-9a-f]{12}$/);
  assert.equal(next.file, 'openspec/changes/feat/approval.md');
  assert.match(next.reason, /no recorded owner approval/);
  const j = buildReport(t.state());
  assert.equal(j.summary, "waiting for the owner's plan approval");
  assert.equal(j.version, 1);
  assert.deepEqual(j.approval, { status: null, recorded: null, readiness: readinessHash(t.root), ok: false });
});

test('stop-plan-approval: the row sits after stop-not-approved and before the merge setup stop', () => {
  const t = planRepo();
  put(t.root, { 'openspec/changes/feat/readiness.md': '- Status: BLOCKED\n' });
  assert.equal(nextStep(t.state()).step, 'stop-not-approved');
  const m = devkitRepo({ ship: 'merge', readiness: 'APPROVED' });
  put(m.root, { 'openspec/changes/feat/tasks.md': '## 1. First\n- [ ] 1.1 code\n' });
  assert.equal(nextStep(m.state()).step, 'stop-plan-approval', 'before stop-merge-setup');
});

test('stop-plan-approval: a current approval.md lets implement start (AC-5)', () => {
  const t = planRepo({ approval: approvalMd });
  const s = t.state();
  assert.equal(s.approval.ok, true);
  assert.equal(nextStep(s).step, 'implement');
  assert.equal(buildReport(s).approval.ok, true);
});

test('stop-plan-approval: an approval of an earlier readiness.md asks the owner again (AC-5)', () => {
  const t = planRepo({ approval: approvalMd('sha256:000000000000') });
  const next = nextStep(t.state());
  assert.equal(next.step, 'stop-plan-approval');
  assert.match(next.reason, /earlier readiness/);
  assert.equal(next.readiness, readinessHash(t.root));
  assert.equal(buildReport(t.state()).approval.recorded, 'sha256:000000000000');
  put(t.root, { 'openspec/changes/feat/approval.md': approvalMd(readinessHash(t.root)).replace('APPROVED', 'REJECTED') });
  assert.equal(nextStep(t.state()).step, 'stop-plan-approval', 'a Status other than APPROVED is no approval');
  put(t.root, { 'openspec/changes/feat/approval.md': approvalMd(readinessHash(t.root)).toUpperCase() });
  assert.equal(nextStep(t.state()).step, 'implement', 'the hash is compared without case');
});

test('stop-plan-approval: a change with a ticked task keeps running without approval.md (the started exemption)', () => {
  const t = planRepo({ tasks: '## 1. First\n- [x] 1.1 code\n- [ ] 1.2 more\n' });
  const s = t.state();
  assert.equal(s.started, true);
  assert.equal(nextStep(s).step, 'implement');
  assert.equal(planRepo().state().started, false);
});

test('stop-plan-approval: devkit-lite on flow 1 or 2 never gets this row, and its JSON has no approval object', () => {
  const t = shipRepo();
  put(t.root, { 'openspec/changes/feat/tasks.md': '## 1. First\n- [ ] 1.1 code\n' });
  const s = collectState(t.root, 'feat', { env: t.env });
  assert.notEqual(nextStep(s).step, 'stop-plan-approval');
  assert.equal('approval' in buildReport(s), false);
});

test('stop-plan-approval: the CLI exits 1 with the summary and the approval object', () => {
  const t = planRepo();
  const r = runCli(t, ['feat', '--json']);
  assert.equal(r.code, 1);
  const j = JSON.parse(r.out);
  assert.equal(j.next.step, 'stop-plan-approval');
  assert.equal(j.summary, "waiting for the owner's plan approval");
  assert.equal(j.approval.ok, false);
  assert.match(runCli(t, ['feat']).out, /next: stop-plan-approval/);
});

// lite-plan-approval T5 (D-5). Invariant (AC-4, AC-5, AC-7): a `devkit-lite` change on flow version 3 stops at `stop-plan-approval` until approval.md records
// the plan digest now (and the release note), before and after the first tick, with `readiness: null` and the JSON `approval` object; a change on flow 1 or 2
// never gets the row. Layer: `collectState` and `nextStep`. Suite: deliver-check-items.
const LITE3_PIN = { 'openspec/changes/feat/.openspec.yaml': 'schema: devkit-lite\nx-devkit-flow: 3\n' };
const liteThree = (opts) => {
  const t = shipRepo(opts);
  put(t.root, { ...LITE3_PIN, 'openspec/changes/feat/tasks.md': '## 1. First\n- [ ] 1.1 code\n' });
  t.dir = join(t.root, 'openspec', 'changes', 'feat');
  t.state = () => collectState(t.root, 'feat', { env: t.env });
  t.approve = (extra = '') => put(t.root, { 'openspec/changes/feat/approval.md': `# Plan approval: feat\n\n- Status: APPROVED\n- Plan: ${planDigest(t.dir)}\n${extra}- Date: 2026-12-06\n- Owner's words: "Aprovo"\n` });
  return t;
};

test('lite-plan-approval T5 stop-plan-approval: a flow 3 lite change with no approval.md stops, with readiness null, the plan digest and the file', () => {
  const t = liteThree();
  const s = t.state();
  assert.equal(s.needsReadiness, false);
  assert.equal(s.started, false);
  const n = nextStep(s);
  assert.equal(n.step, 'stop-plan-approval');
  assert.equal(n.reason, 'no recorded owner approval');
  assert.equal(n.readiness, null);
  assert.equal(n.plan, planDigest(t.dir));
  assert.equal(n.file, 'openspec/changes/feat/approval.md');
  assert.equal('release' in n, false, 'a change with no note names none');
  const report = buildReport(s);
  assert.equal(report.approval.readiness, null);
  assert.deepEqual(Object.keys(report.approval), ['status', 'recorded', 'readiness', 'plan', 'recordedPlan', 'ok']);
  assert.equal(report.approval.ok, false);
});

test('lite-plan-approval T5 stop-plan-approval: a current approval.md lets implement start, and a plan edit asks again with its reason, before and after the start', () => {
  const t = liteThree();
  t.approve();
  assert.equal(nextStep(t.state()).step, 'implement');
  assert.equal(buildReport(t.state()).approval.ok, true);
  put(t.root, { 'openspec/changes/feat/proposal.md': '# Proposal\n\nedited before any tick\n' });
  const before = nextStep(t.state());
  assert.equal(before.step, 'stop-plan-approval', 'before the start');
  assert.equal(before.reason, 'plan changed after approval');
  assert.equal(before.readiness, null);
  t.approve();
  put(t.root, { 'openspec/changes/feat/tasks.md': '## 1. First\n- [x] 1.1 code\n- [ ] 1.2 more\n' });
  const after = t.state();
  assert.equal(after.started, true);
  assert.equal(nextStep(after).step, 'stop-plan-approval', 'after the start the approval records a plan the files no longer match');
  assert.equal(nextStep(after).reason, 'plan changed after approval');
});

test('lite-plan-approval T5 stop-plan-approval: a tick and evidence.md leave the approval, and a started change with no approval.md stops too', () => {
  const t = liteThree();
  t.approve();
  put(t.root, { 'openspec/changes/feat/tasks.md': '## 1. First\n- [x] 1.1 code\n', 'openspec/changes/feat/evidence.md': '# Evidence\n' });
  assert.equal(t.state().started, true);
  assert.notEqual(nextStep(t.state()).step, 'stop-plan-approval');
  const bare = liteThree();
  put(bare.root, { 'openspec/changes/feat/tasks.md': '## 1. First\n- [x] 1.1 code\n- [ ] 1.2 more\n' });
  const n = nextStep(bare.state());
  assert.equal(n.step, 'stop-plan-approval', 'no started exemption');
  assert.equal(n.reason, 'no recorded owner approval');
});

test('lite-plan-approval T5 stop-plan-approval: the release note is part of the approval, and the step names its hash', () => {
  const t = liteThree({ extra: REL_CONFIG });
  put(t.root, { 'openspec/changes/feat/release.md': NOTE_TEXT });
  t.approve();
  const n = nextStep(t.state());
  assert.equal(n.step, 'stop-plan-approval');
  assert.equal(n.reason, 'release note changed after approval');
  assert.equal(n.release, releaseNoteHash(t.dir));
  t.approve(`- Release note: ${releaseNoteHash(t.dir)}\n`);
  assert.equal(nextStep(t.state()).step, 'implement');
});

test('lite-plan-approval T5 stop-plan-approval: the CLI exits 1 with the approval object of a flow 3 lite change', () => {
  const t = liteThree();
  const r = runCli(t, ['feat', '--json']);
  assert.equal(r.code, 1);
  const j = JSON.parse(r.out);
  assert.equal(j.next.step, 'stop-plan-approval');
  assert.equal(j.next.readiness, null);
  assert.equal(j.approval.ok, false);
  assert.equal(j.summary, "waiting for the owner's plan approval");
  t.approve();
  assert.equal(JSON.parse(runCli(t, ['feat', '--json']).out).next.step, 'implement');
});

test('lite-plan-approval T5 stop-plan-approval: a flow 1 or 2 lite change never gets the row and its JSON has no approval object', () => {
  for (const pin of ['x-devkit-flow: 1\n', 'x-devkit-flow: 2\n', '']) {
    const t = shipRepo();
    put(t.root, { 'openspec/changes/feat/.openspec.yaml': `schema: devkit-lite\n${pin}`, 'openspec/changes/feat/tasks.md': '## 1. First\n- [ ] 1.1 code\n' });
    const s = collectState(t.root, 'feat', { env: t.env });
    assert.equal(s.approval, null, pin);
    assert.notEqual(nextStep(s).step, 'stop-plan-approval', pin);
    assert.equal('approval' in buildReport(s), false, pin);
  }
});

test('approvalState: no file, a current file and a stale file', () => {
  const t = planRepo();
  const dir = join(t.root, 'openspec', 'changes', 'feat');
  const hash = readinessHash(t.root);
  assert.deepEqual(approvalState(dir), { status: null, recorded: null, readiness: hash, ok: false });
  put(t.root, { 'openspec/changes/feat/approval.md': approvalMd(hash) });
  assert.deepEqual(approvalState(dir), { status: 'APPROVED', recorded: hash, readiness: hash, ok: true });
  put(t.root, { 'openspec/changes/feat/approval.md': approvalMd('sha256:abc') });
  assert.equal(approvalState(dir).ok, false);
  assert.equal(RELEASE_FILE.test('CHANGELOG.md'), true, 'RELEASE_FILE is exported');
});

test('--ci output is unchanged by the approval row: no approval object, same pass or fail (AC-5)', () => {
  const t = planRepo();
  const r = ciMain(['--json'], t.env, t.root);
  const j = JSON.parse(r.stdout);
  assert.equal('approval' in j, false);
  assert.deepEqual(Object.keys(j.readiness), ['status', 'met']);
  assert.equal(j.readiness.met, true);
});

test('branchOk: the default branch and an unrelated branch stop with stop-branch; the change branch does not', () => {
  const onMain = devkitRepo({ branch: 'main', readiness: 'APPROVED' }).state();
  assert.equal(onMain.branchOk, false);
  assert.equal(nextStep(onMain).step, 'stop-branch');
  const unrelated = devkitRepo({ branch: 'wip/other-thing', readiness: 'APPROVED', others: ['second'] }).state();
  assert.equal(unrelated.branchOk, false);
  assert.equal(nextStep(unrelated).step, 'stop-branch');
  const own = devkitRepo({ branch: 'ship/feat', readiness: 'APPROVED', others: ['second'] }).state();
  assert.equal(own.branchOk, true);
});

test('currentBranch: DEVKIT_BRANCH wins over GITHUB_HEAD_REF, which wins over the git branch', (ctx) => {
  realGit(ctx);
  const t = devkitRepo({ branch: 'wip/other-thing', readiness: 'APPROVED', others: ['second'] });
  assert.equal(t.state().branch, 'wip/other-thing');
  assert.equal(t.state({ GITHUB_HEAD_REF: 'ci/feat' }).branch, 'ci/feat');
  assert.equal(t.state({ GITHUB_HEAD_REF: 'ci/feat' }).branchOk, true);
  const both = t.state({ DEVKIT_BRANCH: 'ship/second', GITHUB_HEAD_REF: 'ci/feat' });
  assert.equal(both.branch, 'ship/second');
  assert.equal(both.branchOk, false);
  assert.equal(nextStep(both).step, 'stop-branch');
  assert.equal(t.state({ DEVKIT_BRANCH: 'main' }).branchOk, false, 'a default branch named by the env still stops');
});

test('resume: phase 1 gate ticked and phase 2 half done continues phase 2 and never redoes phase 1 (AC-5)', () => {
  const t = shipRepo();
  tick(t.root, '1.1', '1.2', '2.1');
  const n = t.next();
  assert.deepEqual([n.step, n.phase], ['implement', 2]);
  tick(t.root, '2.2');
  const g = t.next();
  assert.deepEqual([g.step, g.phase, g.task, g.command], ['gate', 2, '2.3', 'node -v && node -e 0']);
});

test('resume: code committed with one review current runs only the other reviewer (AC-5, AC-7)', () => {
  const t = shipRepo();
  tick(t.root, '1.1', '1.2', '2.1', '2.2', '2.3');
  commitAll(t.root, 'all code');
  reviewAt(t.root, ['code-quality-reviewer']);
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  let n = t.next();
  assert.deepEqual([n.step, n.reviewers, n.round], ['review', ['test-coverage-reviewer'], 1]);

  // both reviewed, then product code changes: only the reviewer left behind is stale
  const old = head(t.root);
  reviewAt(t.root, ['code-quality-reviewer', 'test-coverage-reviewer'], old);
  commitAll(t.root, 'reviews');
  put(t.root, { 'src/a.ts': 'fixed\n' });
  commitAll(t.root, 'fix after review');
  reviewAt(t.root, ['code-quality-reviewer']);
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['review', ['test-coverage-reviewer']]);
});

test('resume: reviews and evidence current and no PR opens the PR (AC-5)', () => {
  const t = shipRepo();
  tick(t.root, '1.1', '1.2', '2.1', '2.2', '2.3');
  commitAll(t.root, 'all code');
  reviewAt(t.root, ['code-quality-reviewer', 'test-coverage-reviewer']);
  fullEvidence(t.root, t.env);
  const n = t.next();
  assert.equal(n.step, 'open-pr', n.reason);
});

test('walkthrough: a devkit-lite change goes from no ticked task to ready without a stop step (AC-2)', () => {
  assert.deepEqual(driveToReady(shipRepo()), ['implement', 'gate', 'implement', 'gate', 'commit', 'verify', 'commit', 'review', 'open-pr', 'ready']);
});

// Invariant: at the round limit a rejecting verdict, current or stale, stops for the owner until one more round is recorded. Layer:
// deliver-check's collectState and nextStep on a git fixture. Suite: deliver-check.
test('resume: a round-2 deadlock on disk stops while current and after the owner\'s product commit, until one more round is recorded (review-round-limit-record AC-4)', () => {
  const t = shipRepo();
  tick(t.root, '1.1', '1.2', '2.1', '2.2', '2.3');
  commitAll(t.root, 'all code');
  put(t.root, withReviews({ 'code-quality-reviewer': review('rejected', head(t.root)), 'test-coverage-reviewer': review('approved', head(t.root)) }));
  put(t.root, changeFiles({ 'review.md': '# Review: feat\n\nConsensus: FAIL (round 1/2)\n\n## Next\nFix.\n\nConsensus: FAIL (round 2/2)\n' }));
  let n = t.next();
  assert.equal(n.step, 'stop-review-deadlock');
  put(t.root, { 'src/a.ts': 'owner fixed it by hand\n' });
  commitAll(t.root, 'owner fix');
  assert.equal(t.next().step, 'stop-review-deadlock');
  const recorded = { key: 'review-round', scope: 'review', round: 3, words: 'one more round', at: '2026-12-13T10:00:00.000Z' };
  put(t.root, changeFiles({ 'declared.json': JSON.stringify({ version: 1, steps: [recorded] }) }));
  commitAll(t.root, 'the owner\'s words');
  assert.equal(t.next().step, 'verify');
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  n = t.next();
  assert.deepEqual([n.step, n.round, n.limit], ['review', 3, 3]);
  assert.deepEqual(n.reviewers, ['code-quality-reviewer', 'test-coverage-reviewer']);
});
const productCommit = (t, text = 'a later product change\n') => { put(t.root, { 'src/a.ts': text }); return commitAll(t.root, 'product change'); };

test('AC-3 fix-restales-both (a): after a rejected review and its fix commit, verify comes first and then review at round 2', () => {
  const t = readyRepo();
  put(t.root, withReviews({ 'code-quality-reviewer': review('rejected', head(t.root)), 'test-coverage-reviewer': review('approved', head(t.root)) }));
  put(t.root, changeFiles({ 'review.md': '# Review: feat\n\nConsensus: FAIL (round 1/2)\n' }));
  assert.equal(t.next().step, 'fix-review');
  productCommit(t);
  assert.equal(t.next().step, 'verify');
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  const n = t.next();
  assert.deepEqual([n.step, n.round, n.reviewers], ['review', 2, ['code-quality-reviewer', 'test-coverage-reviewer']]);
});

test('AC-3 fix-restales-both (b): after a fail row and its fix commit, verify comes first and then review', () => {
  const t = readyRepo();
  ev(t.root, `Commit: ${head(t.root)}\n\n# Evidence\n\n### Gates\n| gate | command | result |\n|---|---|---|\n${gateRow('node -e 0', 'pass: ok')}${gateRow('node -v', 'pass: ok')}\n### Acceptance\n${acRow('AC-1', 'fail: red')}${acRow('AC-2', 'verified: r')}`);
  assert.equal(t.next().step, 'fix-defect');
  productCommit(t);
  assert.equal(t.next().step, 'verify');
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  assert.deepEqual([t.next().step], ['review']);
});

test('AC-3 fix-restales-both (c): after a failing check and its fix commit, verify, then review, then push', () => {
  const t = readyRepo();
  t.gh.set('pr-checks', { exit: 1, stdout: [check('build', 'fail')] });
  assert.equal(t.next().step, 'fix-checks');
  productCommit(t);
  let n = t.next();
  assert.equal(n.step, 'verify');
  fullEvidence(t.root, t.env);
  commitAll(t.root, 'evidence');
  n = t.next();
  assert.deepEqual([n.step, n.reviewers], ['review', ['code-quality-reviewer', 'test-coverage-reviewer']]);
  reviewAt(t.root, n.reviewers);
  assert.equal(t.next().step, 'push');
});

// ---- AC-4: evidence.md and reviews/*.md written one after the other never stale each other (design D3)

test('AC-4 no-mutual-staleness: reviews written after the evidence leave the evidence current, uncommitted and committed', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  reviewAt(t.root, BOTH);
  assert.deepEqual(bothEvidenceCurrent(t), ['current', 'current'], 'reviews uncommitted');
  commitAll(t.root, 'reviews');
  assert.deepEqual(bothEvidenceCurrent(t), ['current', 'current'], 'reviews committed');
});

test('AC-4 no-mutual-staleness: evidence written after the reviews leave item 2 met, uncommitted and committed', () => {
  const t = committedChange();
  reviewAt(t.root, BOTH);
  fullEvidence(t.root, t.env);
  assert.equal(itemsOf(t)[1].status, 'met', 'evidence uncommitted');
  commitAll(t.root, 'evidence');
  assert.equal(itemsOf(t)[1].status, 'met', 'evidence committed');
});

test('AC-4 no-mutual-staleness: control, a product commit in between does make them stale', () => {
  const t = committedChange();
  fullEvidence(t.root, t.env);
  productCommit(t);
  assert.deepEqual(bothEvidenceCurrent(t), ['stale', 'stale']);
  const u = committedChange();
  reviewAt(u.root, BOTH);
  productCommit(u);
  assert.equal(itemsOf(u)[1].status, 'open');
});

// ---------------------------------------------------------------- checker-fence-reader D-6: the fence rule

// Invariant: the checkers read a fenced block as CommonMark reads one at the top level (checker-fence-reader D-1); each rule has its own case.
// Layer: deliver-check.mjs's fence rule. Suite: this file.
const L = (text) => [...fencedLines(text)];
const ids = (text) => parseTasks(text).map((t) => t.id);
const gatesTable = (...rows) => `### Gates\n| gate | command | result |\n|---|---|---|\n${rows.join('')}`;
const trainRow = (result) => `| train head | \`node x\` | ${result} |\n`;

test('checker-fence-reader AC-1 F1 an unclosed fence runs to the end of the text', () => {
  assert.deepEqual(L('a\n```\nb\nc'), [2, 3, 4]);
  assert.deepEqual(L('a\n```\nb\nc\n'), [2, 3, 4, 5]);
});

test('checker-fence-reader AC-1 F2 parseTasks counts no task or gate after an unclosed fence', () => {
  assert.deepEqual(ids('## 1. A\n- [x] 1.1 a\n```\n- [ ] 1.2 b\n- [ ] 1.3 Gate: `node -e 0` green\n'), ['1.1']);
});

test('checker-fence-reader AC-1 F3 trainHeadRow reads no row after an unclosed fence, and no Gates heading inside one', () => {
  assert.deepEqual(trainHeadRow(`${gatesTable(trainRow('fail: x'))}\`\`\`\n${trainRow('pass')}`, 'node x'), { row: 'red', paths: [], ranOn: null });
  assert.deepEqual(trainHeadRow(`\`\`\`\n${gatesTable(trainRow('pass'))}`, 'node x'), { row: 'missing', paths: [] });
});

test('checker-fence-reader AC-1 F4 a train record with an unclosed fence is an error naming its line', () => {
  const record = '<!-- devkit-train n=4 base=main result=passed -->\n# Train 4\n\n```text\nnever closed\n\n## Boarded\n';
  assert.equal(parseTrainRecord(record).error, 'a fenced block opens at line 4 of the train record and never closes');
});

test('checker-fence-reader AC-2 F5 a run with text after it does not close a fence', () => {
  assert.deepEqual(L('```\n```js\nx\n```\ny'), [1, 2, 3, 4]);
  assert.deepEqual(ids('```\n``` x\n- [ ] 1.1 a\n```\n'), []);
});

test('checker-fence-reader AC-2 F6 a shorter run does not close a fence', () => {
  assert.deepEqual(L('````\n```\nx\n````\ny'), [1, 2, 3, 4]);
});

test('checker-fence-reader AC-2 F7 the other character does not close a fence', () => {
  assert.deepEqual(L('```\n~~~\nx\n```\ny'), [1, 2, 3, 4]);
  assert.deepEqual(L('~~~\n```\nx\n~~~\ny'), [1, 2, 3, 4]);
});

test('checker-fence-reader AC-2 F8 a run indented 4 spaces does not close a fence', () => {
  assert.deepEqual(L('```\n    ```\nx\n```\ny'), [1, 2, 3, 4]);
});

test('checker-fence-reader AC-2 F9 a longer run after 0 to 3 spaces closes a fence, trailing spaces and tabs and CRLF included', () => {
  assert.deepEqual(L('```\nx\n`````\ny'), [1, 2, 3]);
  assert.deepEqual(L('```\nx\n   ```  \ny'), [1, 2, 3]);
  assert.deepEqual(L('```\nx\n```\t\ny'), [1, 2, 3]);
  assert.deepEqual(L('a\r\n```\r\nb\r\n```\r\nc'), [2, 3, 4]);
  assert.equal(DC.closesFence('````  ', { char: '`', len: 3 }), true);
});

test('checker-fence-reader AC-3 F10 an opening indented 4 spaces or a tab opens none, 3 spaces open', () => {
  assert.deepEqual(L('    ```\n- [ ] 1.1 a\n'), []);
  assert.deepEqual(ids('    ```\n- [ ] 1.1 a\n'), ['1.1']);
  assert.deepEqual(L('\t```\nx'), []);
  assert.deepEqual(L('   ```\nx\n```\ny'), [1, 2, 3]);
});

test('checker-fence-reader AC-3 F11 a backtick in a backtick info string opens no fence', () => {
  assert.deepEqual(L('``` a`b\n- [ ] 1.1 a\n'), []);
  assert.deepEqual(ids('``` a`b\n- [ ] 1.1 a\n'), ['1.1']);
  assert.equal(DC.fenceOpening('``` a`b'), null);
});

test('checker-fence-reader AC-3 F12 a backtick in a tilde info string still opens a fence', () => {
  assert.deepEqual(L('~~~ a`b\nx\n~~~\ny'), [1, 2, 3]);
  assert.deepEqual(DC.fenceOpening('  ~~~~ js'), { char: '~', len: 4 });
});

test('checker-fence-reader AC-5 F13 fenceBlocks lists the blocks in order, an unclosed one with a null close', () => {
  assert.deepEqual(DC.fenceBlocks('a\n```\nb\n```\nc\n```\nd'), [{ open: 1, close: 3 }, { open: 5, close: null }]);
});

// ---- merge-refused-commit-in-progress: a merge begun and not concluded holds the three commit answers (H-1, H-4)

const MERGE = { sha: `a1b2c3d${'0'.repeat(33)}`, paths: ['src/a.ts'] };
const HOLD_HEAD = 'a merge of a1b2c3d is in progress and not committed';
const HOLD_WAIT = 'the commit waits until it is concluded or aborted';
const FOUR = ['src/a.ts', 'src/b.ts', 'src/c.ts', 'src/d.ts'];
const FIX_DIRTY = ['openspec/changes/feat/design.md'];
const FOLDER_DIRTY = ['openspec/changes/feat/evidence.md'];
const folderState = (over = {}) => state({ folderDirty: FOLDER_DIRTY, items: { 2: open({ missing: ['code-quality-reviewer'] }) }, ...over });

test('merge-refused-commit-in-progress T1 uncommitted paths outside openspec/ become the hold naming the merge and up to three unmerged paths', () => {
  const n = nextStep(state({ dirty: FOUR, mergeInProgress: { ...MERGE, paths: FOUR } }));
  assert.equal(n.step, 'blocked');
  assert.equal(n.why, 'merge-in-progress');
  assert.equal(n.sha, MERGE.sha);
  assert.deepEqual(n.paths, FOUR);
  assert.equal(n.reason, `${HOLD_HEAD} (unmerged: src/a.ts, src/b.ts, src/c.ts); ${HOLD_WAIT}: uncommitted changes outside openspec/: src/a.ts, src/b.ts, src/c.ts`);
  const one = nextStep(state({ dirty: ['src/a.ts'], mergeInProgress: MERGE }));
  assert.equal(one.step, 'blocked');
  assert.equal(one.why, 'merge-in-progress');
  assert.equal(one.reason, `${HOLD_HEAD} (unmerged: src/a.ts); ${HOLD_WAIT}: uncommitted changes outside openspec/: src/a.ts`);
});

test('merge-refused-commit-in-progress T2 a merge with every path staged is held and says no unmerged path', () => {
  const n = nextStep(state({ dirty: ['src/m.ts'], mergeInProgress: { ...MERGE, paths: [] } }));
  assert.equal(n.step, 'blocked');
  assert.equal(n.why, 'merge-in-progress');
  assert.deepEqual(n.paths, []);
  assert.equal(n.reason, `${HOLD_HEAD} (no unmerged path); ${HOLD_WAIT}: uncommitted changes outside openspec/: src/m.ts`);
});

test('merge-refused-commit-in-progress T3 the uncommitted fix of a review finding is held, with an unmerged path and with none', () => {
  for (const paths of [['src/m.ts'], []]) {
    const n = nextStep(rejectedState({ planDirty: FIX_DIRTY, mergeInProgress: { ...MERGE, paths } }));
    assert.equal(n.step, 'blocked', JSON.stringify(paths));
    assert.equal(n.why, 'merge-in-progress', JSON.stringify(paths));
    assert.match(n.reason, /^a merge of a1b2c3d is in progress and not committed \((unmerged: src\/m\.ts|no unmerged path)\); /);
    assert.ok(n.reason.endsWith(': the fix for code-quality-reviewer is not committed: openspec/changes/feat/design.md'), n.reason);
  }
});

test('merge-refused-commit-in-progress T4 the uncommitted change folder before a review round is held, with an unmerged path and with none', () => {
  for (const paths of [['src/m.ts'], []]) {
    const n = nextStep(folderState({ mergeInProgress: { ...MERGE, paths } }));
    assert.equal(n.step, 'blocked', JSON.stringify(paths));
    assert.equal(n.why, 'merge-in-progress', JSON.stringify(paths));
    assert.ok(n.reason.endsWith(': uncommitted files in the change folder before the review round: openspec/changes/feat/evidence.md'), n.reason);
  }
});

test('merge-refused-commit-in-progress T5 with no merge in progress the three rows still answer commit, with their reason and paths', () => {
  const dirty = nextStep(state({ dirty: FOUR }));
  assert.deepEqual(dirty, { step: 'commit', reason: 'uncommitted changes outside openspec/: src/a.ts, src/b.ts, src/c.ts', paths: FOUR });
  const fix = nextStep(rejectedState({ planDirty: FIX_DIRTY }));
  assert.deepEqual(fix, { step: 'commit', reason: 'the fix for code-quality-reviewer is not committed: openspec/changes/feat/design.md', paths: FIX_DIRTY });
  const folder = nextStep(folderState());
  assert.deepEqual(folder, { step: 'commit', reason: 'uncommitted files in the change folder before the review round: openspec/changes/feat/evidence.md', paths: [] });
});

test('merge-refused-commit-in-progress T6 a merge in progress changes no answer that is not a commit, and a refused commit still comes first', () => {
  const states = {
    implement: () => state({ phases: [{ n: 1, title: 'One', open: ['1.1'], gate: { id: '1.2', done: false, command: 'npm test' } }] }),
    gate: () => state({ phases: [{ n: 1, title: 'One', open: [], gate: { id: '1.2', done: false, command: 'npm test' } }] }),
    verify: () => state({ items: { 1: open({ evidence: 'stale' }) } }),
    review: () => state({ reviews: [], items: { 2: open({ missing: ['code-quality-reviewer', 'test-coverage-reviewer'] }) } }),
    ready: () => state(),
  };
  for (const [name, make] of Object.entries(states)) {
    const without = nextStep(make());
    assert.equal(without.step, name, `${name} without a merge`);
    assert.deepEqual(nextStep({ ...make(), mergeInProgress: MERGE }), without, `${name} with a merge in progress`);
  }
  const refused = nextStep(state({ dirty: ['src/a.ts'], refused: [{ sha: MERGE.sha, lines: [] }], mergeInProgress: MERGE }));
  assert.equal(refused.step, 'blocked');
  assert.equal(refused.why, 'refused-commit');
});

test('merge-refused-commit-in-progress T7 on real git a merge stopped on a conflict, then fully staged, then committed: held, held, commit again', (t) => {
  realGit(t);
  const c = committedChange();
  const read = () => collectState(c.root, 'feat', { env: c.env });
  writeFileSync(join(c.root, 'src/a.ts'), 'x\n');
  assert.equal(nextStep(read()).step, 'commit', 'the baseline: a dirty file is a commit');
  writeFileSync(join(c.root, 'src/a.ts'), 'a\n');
  const mine = git(c.root, 'rev-parse', '--abbrev-ref', 'HEAD');
  git(c.root, 'switch', '-q', '-c', 'side');
  put(c.root, { 'src/m.ts': 'side\n' });
  const side = commitAll(c.root, 'side');
  git(c.root, 'switch', '-q', mine);
  put(c.root, { 'src/m.ts': 'branch\n' });
  commitAll(c.root, 'branch');
  assert.throws(() => git(c.root, 'merge', '-q', '--no-ff', 'side'));
  // (a) the conflict is left in the working tree
  const mergeHead = git(c.root, 'rev-parse', 'MERGE_HEAD');
  const status = git(c.root, 'status', '--porcelain');
  const held = read();
  assert.deepEqual(held.mergeInProgress, { sha: side, paths: ['src/m.ts'] });
  const n = nextStep(held);
  assert.deepEqual([n.step, n.why, n.sha, n.paths], ['blocked', 'merge-in-progress', side, ['src/m.ts']]);
  const cli = JSON.parse(runCli(c, ['feat', '--json']).out);
  assert.equal(cli.next.why, 'merge-in-progress');
  assert.equal(git(c.root, 'rev-parse', 'MERGE_HEAD'), mergeHead, 'MERGE_HEAD is as it was');
  assert.equal(git(c.root, 'status', '--porcelain'), status, 'the index and the working tree are as they were');
  // (b) every path resolved and staged, the merge commit not made
  writeFileSync(join(c.root, 'src/m.ts'), 'branch\nside\n');
  git(c.root, 'add', 'src/m.ts');
  const staged = read();
  assert.deepEqual(staged.mergeInProgress, { sha: side, paths: [] });
  const s = nextStep(staged);
  assert.deepEqual([s.step, s.why, s.paths], ['blocked', 'merge-in-progress', []]);
  assert.match(s.reason, /\(no unmerged path\)/);
  // (c) the merge committed
  git(c.root, 'commit', '-q', '--no-edit');
  const done = read();
  assert.equal('mergeInProgress' in done, false, 'no merge, no field');
  writeFileSync(join(c.root, 'src/a.ts'), 'x\n');
  assert.equal(nextStep(read()).step, 'commit', 'the baseline again');
});

test('merge-refused-commit-in-progress T8 MERGE_HEAD is read in one place, mergeInProgress, and supportState calls it', () => {
  const source = readFileSync(join(here, 'deliver-check.mjs'), 'utf8');
  assert.equal(source.split("'MERGE_HEAD'").length - 1, 1, "the text 'MERGE_HEAD' appears once");
  const start = source.indexOf('export function mergeInProgress(');
  assert.ok(start >= 0, 'mergeInProgress is exported');
  const end = source.indexOf('\n}\n', start);
  const at = source.indexOf("'MERGE_HEAD'");
  assert.ok(at > start && at < end, "'MERGE_HEAD' is inside mergeInProgress");
  const sStart = source.indexOf('export function supportState(');
  const body = source.slice(sStart, source.indexOf('\n}\n', sStart));
  assert.ok(body.includes('mergeInProgress('), 'supportState calls mergeInProgress');
});

test('merge-refused-commit-in-progress T9 on real git a clean tree with no merge gives a state with no mergeInProgress key', (t) => {
  realGit(t);
  const c = committedChange();
  assert.equal('mergeInProgress' in collectState(c.root, 'feat', { env: c.env }), false);
});
