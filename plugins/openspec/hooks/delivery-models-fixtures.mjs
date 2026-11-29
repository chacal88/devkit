// What the parts of delivery-models.test.mjs share (fast-suite D-6, the split at its section headings): 28 helpers and constants that more than one part uses. No test lives here and nothing is made when the module is imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import { writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { git, SET, scenario, roundRepo, conflictOnTest } from './test-fixtures.mjs';
import * as deliver from './deliver-check.mjs';
import { render, decide } from './change-loop.mjs';

export const cleanEnv = { ...process.env, ...SET };

export const project = (config) => roundRepo({ roadmap: '# Roadmap\n', config: `schema: devkit\n${config}` });
export const withTestBranch = (t, name = 'develop') => { git(t.main, 'push', '-q', 'origin', `HEAD:refs/heads/${name}`); return t; };

export const CHECK = (name, bucket, link = `https://github.com/o/r/actions/runs/77/job/1`) => ({ name, state: bucket.toUpperCase(), bucket, link });

export const SHA = 'a'.repeat(40);
export const itemOf = (id, name, details = {}, status = 'met') => ({ id, name, status, reason: `item ${id} ${status}`, details });
export const TEST_PR = { number: 13, url: 'https://github.com/o/r/pull/13', state: 'OPEN', headRefName: 'feat', headRefOid: SHA, mergeable: 'MERGEABLE', mergedAt: null };

// The support branch and the resolution round, as supportState and resolutionState give them when there is no support branch.
export const NO_SUPPORT = { branch: 'feat-develop', exists: false, worktree: null, path: '/w/feat-develop', merging: null, head: null, hasTask: false, hasTest: false, pushed: false };
export const SUPPORT = { ...NO_SUPPORT, exists: true, worktree: '/w/feat-develop', head: 'b'.repeat(40), hasTask: true, hasTest: true, pushed: true };
export const NO_RESOLUTION = { commits: [], newest: null, verdicts: [], missing: [], stale: [], rejected: [], undisposed: [], round: null, approved: true };
export const OWN = [{ sha: 'c'.repeat(40), subject: 'Merge origin/develop into feat-develop', diff: 'git diff aaaaaaa ccccccc' }];
export const PENDING = { ...NO_RESOLUTION, commits: OWN, newest: OWN[0].sha, missing: ['code-quality-reviewer', 'test-coverage-reviewer'], approved: false };
export const verdictAt = (name, verdict, commit = OWN[0].sha) => ({ name, verdict, commit: { sha: commit, uncommitted: false } });
export const OPEN_FINDING = { reviewer: 'code-quality-reviewer', excerpt: '[blocking] F1 src/a.ts:1 a line was lost' };

// A state at 8/8 in two-prs: the base pull request #12 open and clean, the test-branch pull request #13 open and green.
export function twoState(over = {}, two = {}) {
  return {
    id: 'feat', schema: 'devkit-lite', ship: 'pr', mergeMethod: 'squash', branch: 'feat', branchOk: true, needsReadiness: false, readiness: null,
    phases: [], dirty: [], reviewMd: null, reviews: [], head: SHA,
    pr: { number: 12, url: 'https://github.com/o/r/pull/12', state: 'OPEN', headRefOid: SHA, mergeable: 'MERGEABLE' },
    items: [
      itemOf(1, 'tasks', { evidence: 'current', missingGates: [] }),
      itemOf(2, 'reviews', { missing: [], stale: [] }),
      itemOf(3, 'findings', { undisposed: [] }),
      itemOf(4, 'acceptance', { defects: [], ids: ['AC-1'], evidence: 'current', missing: [], noProof: [] }),
      itemOf(5, 'pr', { none: false, ahead: false, uncommitted: [] }),
      itemOf(6, 'checks', { required: true, failing: [], pending: [] }),
      itemOf(7, 'conversation', { threads: [], comments: [], changesRequested: [] }),
      itemOf(8, 'body', { missing: [] }),
    ],
    twoPrs: {
      base: 'main', testBranch: 'develop', defaultBranch: 'main', defaultOk: true, defaultError: null,
      test: { pr: TEST_PR, checks: itemOf(6, 'checks', { failing: [], pending: [] }), body: itemOf(8, 'body', { missing: [] }) },
      rerun: null, root: '/w/feat', support: NO_SUPPORT, resolution: NO_RESOLUTION,
      ...two,
    },
    ...over,
  };
}

export const withTwo = (two) => twoState({}, two);

export const HERE = dirname(fileURLToPath(import.meta.url));
export const FLOW = JSON.parse(readFileSync(join(HERE, '..', 'schemas', 'devkit', 'flow.json'), 'utf8'));
export const DELIVERY_STAGE = FLOW.stages.find((s) => s.id === 'delivery');
export const decideRow = (step, extra = {}, ctx = {}) => decide({
  ctx: { id: 'feat', script: 'devkit', root: '/w/feat', branch: 'feat', lang: 'en', filesLanguage: 'en', ...ctx },
  flow: FLOW,
  report: {
    version: 1, change: 'feat', schema: 'devkit', script: 'current', head: 'h', previous: null, end: null,
    stages: FLOW.stages.map((s, i) => ({ n: i + 1, id: s.id, title: s.title.en, state: 'passed', reasonCode: 'passed', params: {} })),
    next: { n: FLOW.stages.indexOf(DELIVERY_STAGE) + 1, stage: 'delivery', role: DELIVERY_STAGE.role, skills: DELIVERY_STAGE.skills ?? [], reasonCode: 'not-pushed', params: { number: 12 }, reason: 'x', progressKey: 'delivery@abc123' },
  },
  after: null, fingerprint: 'abc123', approval: { status: null, recorded: null, readiness: 'sha256:abcdef012345', ok: false },
  hasProposal: false, flags: [], archiving: false,
  row: { next: { step, reason: 'r', actor: 'x', ...extra }, state: 's', delivered: {} },
});
export const sayOf = (key, params = {}) => render('en', key, { id: 'feat', ...params });

export const eventFile = (payload) => {
  const f = join(tmpFolder('devkit-delivery-models-event-'), 'event.json');
  writeFileSync(f, JSON.stringify(payload));
  return f;
};
export const ON_MAIN = { repository: { default_branch: 'main' } };
export function ci(s, { base = 'main', head = 'feat', event = null, id = 'feat', json = false, env = {}, cwd = s.wt } = {}) {
  const r = deliver.main(['--ci', ...(json ? ['--json'] : []), ...(id ? [id] : [])], { ...s.env, GITHUB_BASE_REF: base, GITHUB_HEAD_REF: head, ...(event ? { GITHUB_EVENT_PATH: event } : {}), ...env }, cwd);
  return { ...r, out: r.stdout, json: () => JSON.parse(r.stdout) };
}
export const TWO_PRS_LINE = /^ {2}two-prs {2}open {2}(.*)$/m;

export const pushBranch = (s, name) => { git(s.main, 'push', '-q', 'origin', `HEAD:refs/heads/${name}`); };

// The settings source (D-7 S1 to S3): the base branch is read through the default branch the payload or origin/HEAD names.
export const NOT_DEFAULT = /^ {2}two-prs {2}open {2}the base branch main is not the repository's default branch trunk$/m;

// A scenario with both pull requests open and a test branch that conflicts with the task branch.
export function conflicting() {
  const s = scenario();
  const prs = s.openBoth();
  conflictOnTest(s);
  return { s, ...prs };
}
