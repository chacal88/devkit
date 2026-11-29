// What the parts of conduct-check.test.mjs share (fast-suite D-6, the split at its section headings): 46 helpers and constants that more than one part uses. No test lives here and nothing is made when the module is imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, existsSync, utimesSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { spawnNodeSync } from '../../../scripts/git-fake.mjs';
import { createHash } from 'node:crypto';
import { spawnGit } from './guard.mjs';
import {
  put, commitAll, git, GIT_ENV, PR_FILES_KEY, TASKS_ON_KEY, filesFixture, tasksFixture, tasksText, CONFIG, cleanEnv, roundRepo, MERGE_FILES,
  presetMerge,
} from './test-fixtures.mjs';
import { REL_CONFIG, releaseLayout, NOTE_TEXT, stepCommit } from './deliver-check-fixtures.mjs';
import { main as conductMain } from './conduct-check.mjs';

export const roadmapOf = (...rounds) => `# Roadmap\n\n${rounds.map(([title, ...lines]) => `## ${title}\n${lines.join('\n')}\n`).join('\n')}`;
export const byId = (res, id) => res.changes.find((c) => c.id === id);
export const planStep = (c) => [c.next.step, c.next.actor];

// Write change files into a worktree (path -> content under openspec/changes/<id>/), untracked.
export function writeChange(wt, id, files) {
  put(wt, Object.fromEntries(Object.entries(files).map(([f, b]) => [`openspec/changes/${id}/${f}`, b])));
}
export const at = (file, seconds) => { const d = new Date(seconds * 1000); utimesSync(file, d, d); };
export const cf = (wt, id, f) => join(wt, 'openspec', 'changes', id, f);
export const T0 = Math.floor(Date.now() / 1000) - 10000;
export const hashOf = (file) => `sha256:${createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 12)}`;

export const PROPOSAL = '# Proposal\n\n## Why\n\nx\n\n## Acceptance criteria\n\n- AC-1: a thing\n';
export const TASKS = '# Tasks\n\n## 1. First\n- [ ] 1.1 code\n';

// A change whose plan files exist in `wt`, mtimes fixed (plan files at T0, readiness at T0+5, approval and audit later).
export function planFiles(wt, id, { schema = 'devkit-lite', readiness = null, approved = false, tasks = TASKS } = {}) {
  const files = { '.openspec.yaml': `schema: ${schema}\n`, 'requirements.md': '# Requirements\n', 'proposal.md': PROPOSAL, 'tasks.md': tasks };
  if (schema === 'devkit') files['design.md'] = '# Design\n';
  writeChange(wt, id, files);
  for (const f of ['proposal.md', 'tasks.md', 'requirements.md', 'design.md']) if (existsSync(cf(wt, id, f))) at(cf(wt, id, f), T0);
  if (readiness) {
    writeChange(wt, id, { 'readiness.md': `# Readiness\n\n- Status: ${readiness}\n` });
    at(cf(wt, id, 'readiness.md'), T0 + 5);
    if (approved) {
      writeChange(wt, id, { 'approval.md': `# Plan approval: ${id}\n\n- Status: APPROVED\n- Readiness: ${hashOf(cf(wt, id, 'readiness.md'))}\n- Date: 2026-11-09\n- Owner's words: "ok"\n` });
      at(cf(wt, id, 'approval.md'), T0 + 6);
    }
  }
}

export const oneChange = (extra = '', config = CONFIG) => roundRepo({ roadmap: roadmapOf(['Round 1: x', `- [ ] b${extra}`]), config });

export const DEPS = roadmapOf(['Round 1: x', '- [ ] a', '- [ ] b (after: a)']);
export const TICKED_A = roadmapOf(['Round 1: x', '- [x] a', '- [ ] b (after: a)']);

export function auditMd(t, b, verdict, base = t.originSha()) {
  writeChange(b, 'b', { 'audit.md': `# Plan audit: b\n\n- Verdict: ${verdict}\n- Base: ${base}\n- Date: 2026-11-09\n\n| item | status |\n|---|---|\n` });
  at(cf(b, 'b', 'audit.md'), T0 + 100);
}
export function rebased() {
  const t = roundRepo({ roadmap: DEPS });
  const b = t.addWt('b');
  planFiles(b, 'b');
  t.commitOrigin({ 'openspec/roadmap.md': TICKED_A }, 'tick a');
  git(b, 'rebase', '--autostash', 'origin/main');
  return { t, b };
}

export const REPORT = (next, over = {}) => ({ next: { reason: 'R', ...next }, summary: 'S', schema: 'devkit-lite', pr: { number: 12, url: 'https://github.com/o/r/pull/12' }, ...over });
export const TDD = 'devkit-core:tdd-implementer';

export const PR_BODY = (id) => `${id}\n- AC-1\nopenspec/changes/${id}/evidence.md\n`;
export const prJson = (id, over = {}) => ({
  number: 12, url: 'https://github.com/o/r/pull/12', state: 'OPEN', headRefOid: '', baseRefName: 'main', mergeable: 'MERGEABLE',
  body: PR_BODY(id), autoMergeRequest: null, mergeStateStatus: 'CLEAN', ...over,
});
export const check = (name, bucket) => ({ name, state: bucket.toUpperCase(), bucket, link: `https://ci/${name}` });
export const headOf = (wt) => git(wt, 'rev-parse', 'HEAD');
export const NO_TALK = { data: { viewer: { login: 'me' }, repository: { pullRequest: { reviewThreads: { pageInfo: { hasNextPage: false }, nodes: [] }, comments: { nodes: [] }, reviews: { nodes: [] } } } } };

export function writeReviews(wt, id, sha) {
  const review = `Verdict: approved\nCommit: ${sha}\n\n# Review\n`;
  writeChange(wt, id, {
    'reviews/code-quality-reviewer.md': review,
    'reviews/test-coverage-reviewer.md': review,
    'evidence.md': `Commit: ${sha}\n\n# Evidence\n\n### Acceptance\n| AC | proof | result |\n|---|---|---|\n| AC-1 | proof | pass: t |\n`,
  });
}
// Items 1 to 4 met in `wt`: tasks ticked, code committed, reviews and evidence at that commit, committed.
export function readyChange(wt, id, { files = {} } = {}) {
  writeChange(wt, id, { '.openspec.yaml': 'schema: devkit-lite\n', 'proposal.md': PROPOSAL, 'tasks.md': '# Tasks\n\n## 1. First\n- [x] 1.1 code\n' });
  put(wt, { [`src/${id}.ts`]: 'code\n', ...files });
  const sha = commitAll(wt, 'code');
  writeReviews(wt, id, sha);
  commitAll(wt, 'reviews and evidence');
}
export function openPr(t, wt, id, over = {}) {
  const g = t.ghAt(wt);
  g.set('pr-view', { stdout: prJson(id, { headRefOid: headOf(wt), ...over }) });
  g.set('pr-checks', { stdout: [check('build', 'pass')] });
  g.set('api-graphql', { stdout: NO_TALK });
}

export function conflictRepo(conflicts, { config = CONFIG } = {}) {
  const t = roundRepo({
    roadmap: roadmapOf(['Round 1: x', '- [ ] b', '- [ ] c']), config,
    files: { 'CHANGELOG.md': '# c\n', '.claude-plugin/marketplace.json': '{"v":1}\n', 'README.md': 'r\n', ...(config === CONFIG ? {} : MERGE_FILES) },
  });
  const b = t.addWt('b');
  const own = Object.fromEntries(conflicts.map((f) => [f, `b edits ${f}\n`]));
  readyChange(b, 'b', { files: own });
  t.commitOrigin(Object.fromEntries(conflicts.map((f) => [f, `origin edits ${f}\n`])), 'origin edits');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  return { t, b };
}

export const MERGED_PR = (id) => ({
  number: 12, url: 'https://github.com/o/r/pull/12', state: 'MERGED', headRefName: id, headRefOid: 'b'.repeat(40), baseRefName: 'main',
  mergeable: 'UNKNOWN', mergedAt: '2026-11-09T14:56:00Z', body: `${id}\nopenspec/changes/${id}/evidence.md\n`, autoMergeRequest: null, mergeStateStatus: 'UNKNOWN',
});
export const ARCHIVE_PR = (over = {}) => ({
  number: 13, url: 'https://github.com/o/r/pull/13', state: 'OPEN', headRefOid: '', baseRefName: 'main', mergeable: 'MERGEABLE',
  autoMergeRequest: null, mergeStateStatus: 'CLEAN', ...over,
});
export const CONTENTS = 'api-GET-repos__owner___repo__contents_';
export function archiveGh(t, wt, id, prs, { onDefault = 'active' } = {}) {
  const g = t.ghAt(wt);
  g.set('pr-list-state-merged', { stdout: [MERGED_PR(id)] });
  // The merged PR is the change's own (it changed the folder) and every task is ticked on main (field-fixes D-4).
  g.set(PR_FILES_KEY(12), filesFixture([`openspec/changes/${id}/tasks.md`]));
  g.set(TASKS_ON_KEY(id), tasksFixture(tasksText({ ticked: ['1.1'] })));
  g.set(`${CONTENTS}openspec_changes_archive_ref=main`, { stdout: onDefault === 'archived' ? [{ name: `2026-11-09-${id}` }] : [] });
  g.set(`${CONTENTS}openspec_changes_${id}_ref=main`, { stdout: { name: id } });
  g.set(`pr-list-head-chore_archive-${id}`, { stdout: prs });
  g.set('pr-checks', { stdout: [check('check', 'pass'), check('devkit-reviews', 'pass')] });
  g.set('api-graphql', { stdout: NO_TALK });
}
export const RETRO_NONE = '# Retro: x\n\n## Proposed updates\n\nNone.\n';

// An archive worktree: the change merged on origin/main, its folder moved and the roadmap ticked on chore/archive-<id>.
export function archiveRepo({ config = CONFIG, files = {}, id = 'b', archiveFiles = {} } = {}) {
  const t = roundRepo({
    roadmap: roadmapOf(['Round 1: x', `- [ ] ${id}`]), config,
    changes: { [id]: { '.openspec.yaml': 'schema: devkit-lite\n', 'proposal.md': PROPOSAL, 'tasks.md': '# Tasks\n\n## 1. First\n- [x] 1.1 code\n', 'retro.md': RETRO_NONE } },
    files: { 'CHANGELOG.md': '# c\n', ...(config === CONFIG ? {} : MERGE_FILES), ...files },
  });
  const wt = t.addWt('a', { branch: `chore/archive-${id}` });
  mkdirSync(join(wt, 'openspec/changes/archive'), { recursive: true });
  git(wt, 'mv', `openspec/changes/${id}`, `openspec/changes/archive/2026-11-09-${id}`);
  put(wt, { 'openspec/roadmap.md': roadmapOf(['Round 1: x', `- [x] ${id}`]), ...archiveFiles });
  commitAll(wt, `archive ${id}`);
  if (config !== CONFIG) presetMerge(t.ghAt(wt));
  return { t, wt, id };
}

export function lites(ids, roadmapLines = ids.map((i) => `- [ ] ${i}`)) {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', ...roadmapLines]) });
  for (const id of ids) planFiles(t.addWt(id), id);
  return t;
}

// One change waiting on its pending checks; `flipAt` is the pr-checks call that turns green.
export function waitingOnChecks(flipAt = null) {
  const t = roundRepo({ roadmap: roadmapOf(['Round 1: x', '- [ ] b']) });
  const b = t.addWt('b');
  readyChange(b, 'b');
  openPr(t, b, 'b');
  const g = t.ghAt(b);
  g.set('pr-checks', { exit: 8, stdout: [check('build', 'pass'), check('e2e', 'pending')] });
  if (flipAt) for (let n = flipAt; n < flipAt + 40; n++) g.set('pr-checks', { stdout: [check('build', 'pass'), check('e2e', 'pass')] }, n);
  g.resetCount('pr-checks');
  return { t, b };
}
export const watchEnv = { ...cleanEnv, DEVKIT_POLL_SECONDS: '0' };
export const FLIP_CAP = 1; // minutes: a ceiling for a watch that returns at the flip, not a time it takes

export function cli(t, args, { cwd = t.main, env = {} } = {}) {
  return conductMain(args, { ...t.ghAt(t.main).env, DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '', DEVKIT_BYPASS: '', DEVKIT_HOST: 'cli', ...env }, cwd);
}

export const ADR_BODY = (n, name) => `# ADR ${n}: ${name}\n\nStatus: proposed\n`;

export const NOTED_ROUND = `${CONFIG}${REL_CONFIG}`;
export const OTHER_RELEASE = '# Changelog\n\n## 1.1.0 — another change\n\n- **devkit-openspec**: another thing\n\n## 1.0.0 — first\n\n- **devkit-openspec**: start\n';
// A round whose noted change `b` was assigned (the step's commit, release lines only) before another change released on origin/main,
// so that its pull request conflicts with the base in CHANGELOG.md alone. Each path of `also` (release-at-merge D-35) is written by the
// round as `r\n`, by the branch as `b edits <path>\n` and by the base beside its release as `origin edits <path>\n`. With `record`, the
// round's main holds the one-line list `docs/context.yaml`, `b` lists the record `docs/adr/b.md` and cites it on that line, its step
// commit is the real step's run (ADR 0002), and the base's release lands its own record 0002 and extends the same line.
export const CONTEXT0 = '  ADRs: docs/adr/ (0001 start)\n';
export const HOOKS = dirname(fileURLToPath(import.meta.url));
export const STEP_ENV = { ...cleanEnv, ...Object.fromEntries(Object.entries(GIT_ENV).filter(([k]) => k.startsWith('GIT_'))) };
// The step's command (`node <hooks>/release-merge.mjs --assign --base main --json`, or the one `next` hands) run in `wt`.
// A `node` command goes through the wrapper that carries the fake, a `git` command through the seam, any other as it did.
export const runStep = (wt, command = ['node', join(HOOKS, 'release-merge.mjs'), '--assign', '--base', 'main', '--json']) => {
  const options = { cwd: wt, encoding: 'utf8', env: STEP_ENV };
  if (command[0] === 'node') return spawnNodeSync(process.execPath, command.slice(1), options);
  if (command[0] === 'git') return spawnGit(command.slice(1), options);
  return spawnSync(command[0], command.slice(1), options);
};
export function notedConflict({ also = [], record = false } = {}) {
  const t = roundRepo({
    roadmap: roadmapOf(['Round 1: x', '- [ ] b']), config: NOTED_ROUND,
    files: { ...releaseLayout(), ...Object.fromEntries(also.map((p) => [p, 'r\n'])), ...(record ? { 'docs/context.yaml': CONTEXT0 } : {}) },
  });
  const b = t.addWt('b');
  readyChange(b, 'b', { files: {
    'openspec/changes/b/release.md': NOTE_TEXT,
    ...Object.fromEntries(also.map((p) => [p, `b edits ${p}\n`])),
    ...(record ? {
      'openspec/changes/b/decisions.md': '# Decisions\n\n- ADR: `docs/adr/b.md`\n',
      'docs/adr/b.md': '# ADR [b]: the rule\n',
      'docs/context.yaml': '  ADRs: docs/adr/ (0001 start; ADR [b] the rule)\n',
    } : {}),
  } });
  if (record) {
    const r = runStep(b);
    assert.equal(r.status, 0, r.stderr + r.stdout);
    assert.ok(existsSync(join(b, 'docs/adr/0002-b.md')), 'the real step numbered the record 0002');
  } else stepCommit(b, { adr: false });
  t.commitOrigin({
    ...releaseLayout({ openspec: '1.1.0', market: '1.1.0', changelog: OTHER_RELEASE }),
    ...Object.fromEntries(also.map((p) => [p, `origin edits ${p}\n`])),
    ...(record ? { 'docs/adr/0002-other.md': '# ADR 0002: other\n', 'docs/context.yaml': '  ADRs: docs/adr/ (0001 start; 0002 other)\n' } : {}),
  }, 'another change released');
  openPr(t, b, 'b', { mergeable: 'CONFLICTING' });
  return { t, b };
}
