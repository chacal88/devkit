// What the parts of deliver-check-archive.test.mjs share (fast-suite D-6, the split at its section headings): 22 helpers and constants that more than one part uses. No test lives here and nothing is made when the module is imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import { readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { gitFacts, reviewsItem, makeGh, findChangePr } from './deliver-check.mjs';
import { git, gitRepo, put, commitAll, fakeGh, tasksText, ARCHIVED_DIR, retroMd, retroPath, pm, proposal } from './test-fixtures.mjs';
import { review, withReviews, base, head, repoRoot } from './deliver-check-fixtures.mjs';

// What `openspec archive feat --yes` does to the working tree.
export const archiveFolder = (t) => renameSync(join(t.root, 'openspec/changes/feat'), join(t.root, ARCHIVED_DIR));
export const ticked = '## Round 3\n- [x] feat\n';
export const FLOW_PATH = 'docs/openspec-flow.md';

// The archive branch with the folder moved. `files` are committed on it (or left dirty).
export function onArchiveBranch({ ship = 'merge', proposals = [proposal(['CONTRIBUTING.md'], { answer: 'approved', applied: true })], files = { 'CONTRIBUTING.md': 'new\n' }, commit = true, archivePrs = [], onDefault = 'active' } = {}) {
  const t = pm({ ship, branch: 'chore/archive-feat', archivePrs, onDefault });
  archiveFolder(t);
  put(t.root, { [retroPath(true)]: retroMd(...proposals), 'openspec/roadmap.md': ticked, ...files });
  if (commit) commitAll(t.root, 'archive feat');
  return t;
}

export const merges = (t) => t.gh.calls().filter((c) => c[0] === 'pr' && (c[1] === 'merge' || c[1] === 'create'));

export const AUTO = { number: 5, url: 'https://github.com/o/r/pull/5', state: 'MERGED', headRefName: 'auto-merge', headRefOid: 'a'.repeat(40), mergedAt: '2026-11-09T14:56:00Z', body: 'auto-merge\nopenspec/changes/auto-merge/evidence.md\n' };
export const AUTO_ARCHIVE = { number: 6, url: 'https://github.com/o/r/pull/6', state: 'MERGED', headRefName: 'archive-auto-merge', headRefOid: 'd'.repeat(40), mergedAt: '2026-11-09T17:00:00Z', body: 'Archive auto-merge with its retro.\n' };
export const AUTO_DOCS = { number: 9, url: 'https://github.com/o/r/pull/9', state: 'MERGED', headRefName: 'feat/auto-merge-docs', headRefOid: 'e'.repeat(40), mergedAt: '2026-11-10T09:00:00Z', body: 'docs\n' };

export function findRepo(prs, { ship = 'merge' } = {}) {
  const root = gitRepo({ changes: { 'auto-merge': { '.openspec.yaml': 'schema: devkit-lite\n' } } });
  const gh = fakeGh();
  gh.set('pr-list-state-merged', { stdout: prs });
  gh.set('pr-view', { exit: 1, stderr: 'no pull requests found for branch\n' });
  // Each PR changed a file of the change only when it is #5 (field-fixes D-4: files, not names, prove ownership);
  // the default branch holds every task ticked.
  for (const p of prs) gh.prFiles(p.number, p.number === 5 ? ['openspec/changes/auto-merge/evidence.md', 'src/a.ts'] : ['src/other.ts']);
  gh.set('api-GET-repos__owner___repo_', { stdout: { default_branch: 'main' } });
  gh.tasksOnDefault('auto-merge', tasksText({ ticked: ['1.1', '1.2'] }));
  return { root, gh, run: makeGh(root, gh.env), find: (branch, over = {}) => findChangePr(makeGh(root, gh.env), root, 'auto-merge', { ship, branch, env: {}, ...over }) };
}

// The archive branch over a base that already holds `base` (the pin files): the base is committed on main and
// origin/main, the branch holds the archived folder, one approved proposal naming CONTRIBUTING.md, and `files`.
export function pinArchive({ base, files, commit = true }) {
  const t = pm({ branch: 'main' });
  put(t.root, base);
  commitAll(t.root, 'pin files');
  git(t.root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(t.root, 'switch', '-q', '-c', 'chore/archive-feat');
  archiveFolder(t);
  put(t.root, { [retroPath(true)]: retroMd(proposal(['CONTRIBUTING.md'], { answer: 'approved', applied: true })), 'openspec/roadmap.md': ticked, ...files });
  if (commit) commitAll(t.root, 'archive feat');
  return t;
}

export const shipSkill = () => readFileSync(join(repoRoot, 'plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md'), 'utf8');
export const skillRow = (md, step) => md.split('\n').find((l) => l.startsWith(`| \`${step}\``)) ?? '';

export const FEAT_TASKS = 'openspec/changes/feat/tasks.md';

export const SIX = ['spec-reviewer', 'adr-reviewer', 'architecture-reviewer', 'security-reviewer', 'code-quality-reviewer', 'test-coverage-reviewer'];
export const TEST_READERS = ['code-quality-reviewer', 'test-coverage-reviewer'];
export const sixAt = (root, sha = head(root)) => put(root, withReviews(Object.fromEntries(SIX.map((n) => [n, review('approved', sha)]))));
export const staleOf = (root) => reviewsItem(root, 'feat', gitFacts(root)).details.stale.slice().sort();
// A repo whose six reviewers are recorded and committed at the commit before the head.
export function sixRepo() {
  const root = base();
  sixAt(root);
  commitAll(root, 'reviews');
  return root;
}
export const testOnlyCommit = (root, files = { 'src/a.test.ts': 't\n' }) => {
  put(root, { ...files, 'openspec/changes/feat/tasks.md': '- [x] 1.1 a\n- [x] 1.2 b\n' });
  return commitAll(root, 'tests only');
};

export const OKRUN = (name) => ({ __typename: 'CheckRun', name, status: 'COMPLETED', conclusion: 'SUCCESS' });
export const RUNOF = (name, conclusion) => ({ __typename: 'CheckRun', name, status: 'COMPLETED', conclusion });

export const rollupFx = (list) => ({ stdout: { statusCheckRollup: list } });
