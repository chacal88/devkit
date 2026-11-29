// What the parts of project-loop.test.mjs share (fast-suite D-6, the split at its section headings): 48 helpers and constants that more than one part uses. No test lives here and nothing is made when the module is imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, cpSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as PL from './project-loop.mjs';
import { execGit } from './guard.mjs';
import { spawnNodeSync } from '../../../scripts/git-fake.mjs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const PLUGIN_SCHEMAS = join(HERE, '..', 'schemas');
export const REPO_ROOT = join(HERE, '..', '..', '..');

// The claim commits, so the tests carry an identity of their own, as the change-loop test files do (IDENT of change-loop-fixtures.mjs): a run of this file alone has one.
export const IDENT = { GIT_AUTHOR_NAME: 'devkit test', GIT_AUTHOR_EMAIL: 'test@devkit.invalid', GIT_COMMITTER_NAME: 'devkit test', GIT_COMMITTER_EMAIL: 'test@devkit.invalid' };

export const BLANKS = { DEVKIT_BYPASS: '', DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' };
export const ENV = { ...process.env, ...BLANKS };

export const flowOf = (base) => JSON.parse(readFileSync(join(base, 'devkit-project', 'flow.json'), 'utf8'));

export const run = (cwd, cmd, ...args) => {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', env: ENV });
  assert.equal(r.status, 0, `${cmd} ${args.join(' ')}: ${r.stderr || r.stdout}`);
  return r.stdout;
};

export const DELIVER_FILE = join(HERE, 'deliver-check.mjs');
export const GUARD_FILE = join(HERE, 'guard.mjs');
export const BASE_ROADMAP = '# Roadmap\n\n## Round 1\n- [ ] first\n';

export const header = (stage, result = 'passed') => `<!-- devkit-stage ${stage} result=${result} attempt=1 commit=none -->\n# ${stage}\n`;

// Git through the seam, with the identity the tests carry (the `-c` pair changes nothing for `init`).
export const gitq = (cwd, ...args) => execGit(['-c', 'user.name=t', '-c', 'user.email=t@t.t', ...args], { cwd, encoding: 'utf8', env: ENV, stdio: ['pipe', 'pipe', 'pipe'] });
export const put = (root, files) => {
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), body);
  }
};
export const commitAll = (root, message) => { gitq(root, 'add', '-A'); gitq(root, 'commit', '-q', '-m', message); return gitq(root, 'rev-parse', 'HEAD').trim(); };

export const headOf = (root) => gitq(root, 'rev-parse', 'HEAD').trim();
export function ciEnv(root, env = {}) {
  const event = join(tmpFolder('devkit-project-loop-event-'), `event-${headOf(root).slice(0, 7)}.json`);
  writeFileSync(event, JSON.stringify({ pull_request: { head: { sha: headOf(root) } } }));
  return { ...ENV, GITHUB_BASE_REF: 'main', GITHUB_HEAD_REF: 'billing', GITHUB_EVENT_PATH: event, ...env };
}
// The same check through both entries: deliver-check.mjs --ci and guard.mjs ci.
export const bothCi = (root, env = {}) => [[DELIVER_FILE, '--ci'], [GUARD_FILE, 'ci']].map((argv) => {
  const r = spawnNodeSync(process.execPath, argv, { cwd: root, encoding: 'utf8', env: ciEnv(root, env) });
  return { code: r.status, out: r.stdout, err: r.stderr };
});
export const failsWith = (root, pattern, env) => {
  for (const r of bothCi(root, env)) {
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out, pattern);
    assert.doesNotMatch(r.out, /passed the slice contract/);
  }
};
export const hook = (mode, root, input, env = {}) => {
  const r = spawnNodeSync(process.execPath, [GUARD_FILE, mode], { cwd: root, encoding: 'utf8', env: { ...ENV, ...env }, input: JSON.stringify({ cwd: root, ...input }) });
  return { code: r.status, err: r.stderr, out: r.stdout };
};
export const prCreate = (root, env) => hook('bash', root, { tool_name: 'Bash', tool_input: { command: 'gh pr create --title t --body b' } }, env);

export const OFFLINE = () => ({ status: 1, stdout: '', stderr: 'offline' });
export const DESIGN_ON = JSON.stringify({ enabledPlugins: { 'devkit-design@devkit': true } });
export const FIVE = ['business', 'domain-model', 'architecture', 'implementation-plan', 'roadmap'];

export const ROUNDS_BLOCK = '## Round 2: billing\n- [ ] invoice-export — export invoices\n- [ ] invoice-mail (after: invoice-export) — mail them\n';
export const headOf2 = (cwd) => gitq(cwd, 'rev-parse', 'HEAD').trim();

export const body = (r) => JSON.parse(r.stdout);
export const lp = (cwd, argv, { lang = 'en', ...opts } = {}) => PL.main([...argv, '--lang', lang], { cwd, env: ENV, gh: OFFLINE, ...opts });
export const startP = (cwd, text, opts) => lp(cwd, ['start'], { stdin: text, ...opts });
export const nextP = (cwd, slice, { after, ...opts } = {}) => lp(cwd, ['next', '--slice', slice, ...(after ? ['--after', after] : [])], opts);
export const act = (cwd, slice, opts) => body(nextP(cwd, slice, opts));
export const state = (cwd) => [gitq(cwd, 'status', '--porcelain'), gitq(cwd, 'branch', '--list', '--all'), gitq(cwd, 'worktree', 'list', '--porcelain'),
  existsSync(join(cwd, '.claude', 'worktrees')) ? readdirSync(join(cwd, '.claude', 'worktrees')).join(',') : ''].join('\n--\n');

// A scripted gh: it answers the reads the loop makes from `s` (a pull request, its checks, the repository's settings and
// the archive listing of the default branch) and records every call.
export function scriptedGh(s = {}) {
  const calls = [];
  const out = (value) => ({ status: 0, stdout: typeof value === 'string' ? value : JSON.stringify(value), stderr: '' });
  const fail = (stderr) => ({ status: 1, stdout: '', stderr });
  const pr = () => (typeof s.pr === 'function' ? s.pr() : s.pr);
  const fn = (args) => {
    calls.push(args);
    const a = args.join(' ');
    if (args[0] === 'api') {
      if (/contents\/openspec\/changes\/archive/.test(a)) return s.archived ? out(s.archived.map((name) => ({ name }))) : fail('HTTP 404');
      if (/rules\/branches/.test(a)) return out(s.rules ?? [{ type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'devkit-reviews' }] } }]);
      if (/protection\/required_status_checks/.test(a)) return fail('HTTP 404 Not Found');
      if (a === 'api repos/{owner}/{repo}') return out(s.repo ?? { default_branch: 'main', allow_auto_merge: true, allow_squash_merge: true, allow_merge_commit: true, allow_rebase_merge: true });
    }
    if (args[0] === 'pr' && args[1] === 'view') { const p = pr(); return p ? out(p) : fail('no pull requests found for branch "x"'); }
    if (args[0] === 'pr' && args[1] === 'list') { const p = pr(); return out(p ? [p] : []); }
    if (args[0] === 'pr' && args[1] === 'checks') return s.checksFail ? fail(s.checksFail) : out(s.checks ?? []);
    if (args[0] === '--version' && s.version !== undefined) return out(s.version);
    return fail(`unexpected gh call: ${a}`);
  };
  fn.calls = calls;
  return fn;
}
export const GREEN = [{ name: 'devkit-reviews', bucket: 'pass', link: 'https://checks.test/1' }];
export const prOf = (wt, over = {}) => ({ number: 7, url: 'https://github.test/o/r/pull/7', state: 'OPEN', headRefOid: headOf2(wt), baseRefName: 'main', mergeable: 'MERGEABLE', mergeStateStatus: 'CLEAN', autoMergeRequest: null, body: '', ...over });

// A scratch project with a bare origin, the shipped schemas, a flat docs/design and the pack enabled.
export function loopProject({ ship = 'merge', files = {}, settings = DESIGN_ON } = {}) {
  const root = realpathSync(tmpFolder('devkit-loop-'));
  gitq(root, 'init', '-q', '-b', 'main');
  put(root, {
    'openspec/config.yaml': `schema: devkit\nship:\n  devkit-project: ${ship}\n`, 'openspec/changes/archive/.gitkeep': '', 'openspec/roadmap.md': BASE_ROADMAP,
    '.gitignore': '.claude/worktrees/\n', '.github/workflows/devkit-reviews.yml': 'name: devkit-reviews\n', 'docs/design/STATE.md': 'flat state\n',
    ...(settings ? { '.claude/settings.json': settings } : {}), ...files,
  });
  cpSync(join(PLUGIN_SCHEMAS, 'devkit-project'), join(root, 'openspec', 'schemas', 'devkit-project'), { recursive: true });
  commitAll(root, 'base');
  const origin = realpathSync(tmpFolder('devkit-loop-origin-'));
  gitq(origin, 'init', '-q', '--bare', '-b', 'main');
  gitq(root, 'remote', 'add', 'origin', origin);
  gitq(root, 'push', '-q', 'origin', 'main');
  gitq(root, 'fetch', '-q', 'origin');
  return { main: root, origin };
}
export const openIn = (t, id = 'billing') => {
  const r = lp(t.main, ['open', id]);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return body(r).worktree;
};
// The "other machine" of the claim tests: a second clone of the same bare remote (as `otherClone` of change-loop.test.mjs).
export function otherClone(t) {
  const dir = realpathSync(tmpFolder('devkit-loop-clone-'));
  const clone = join(dir, 'clone');
  gitq(dir, 'clone', '-q', t.origin, clone);
  mkdirSync(join(clone, 'openspec', 'changes', 'archive'), { recursive: true }); // git keeps no empty folder: the project's change folder
  return realpathSync(clone);
}
export const rec = (wt, slice, stage, result = 'passed', text) => put(wt, { [`openspec/changes/${slice}/${stage}.md`]: text ?? header(stage, result) });
export const roadmapRecord = (result = 'passed', block = ROUNDS_BLOCK) => `${header('roadmap', result)}\n## Source\nplan\n\n## Rounds to append\n<!-- devkit-rounds:begin -->\n${block}<!-- devkit-rounds:end -->\n\n## Owner's approval\n- "ok"\n`;
export const settle = (wt, slice, stages = FIVE, { result = 'passed', notApplicable = [] } = {}) => {
  for (const s of stages) {
    const r = notApplicable.includes(s) ? 'not-applicable' : result;
    rec(wt, slice, s, r, s === 'roadmap' ? roadmapRecord(r) : undefined);
  }
};
export const verdictFor = (wt, slice, sha, word = 'APPROVED', dir = `openspec/changes/${slice}`) => put(wt, { [`${dir}/reviews/adr-reviewer.md`]: `Verdict: ${word}\nCommit: ${sha}\n\n# ADR review\n` });
// A slice whose five stages are settled, its rounds written and its documents committed.
export function readySlice(t, slice = 'billing', { notApplicable = [], write = true } = {}) {
  const wt = openIn(t, slice);
  settle(wt, slice, FIVE, { notApplicable });
  put(wt, { [`docs/design/${slice}/1-business-vision.md`]: 'vision\n' });
  if (write && !notApplicable.includes('roadmap')) assert.equal(lp(wt, ['rounds', slice, '--write']).code, 0);
  commitAll(wt, 'documents');
  return wt;
}
// The same slice reviewed and archived on its branch (the archive move uncommitted unless `commit`).
export function archivedSlice(t, slice = 'billing', { commit = false, ...opts } = {}) {
  const wt = readySlice(t, slice, opts);
  verdictFor(wt, slice, headOf2(wt));
  assert.equal(lp(wt, ['record-review', slice]).code, 0);
  assert.equal(lp(wt, ['archive', slice]).code, 0);
  if (commit) commitAll(wt, 'archive the slice');
  return wt;
}
export const archivedDirOf = (wt, slice = 'billing') => join(wt, 'openspec', 'changes', 'archive', readdirSync(join(wt, 'openspec', 'changes', 'archive')).find((n) => n.endsWith(`-${slice}`)));
export const abs = (root, action) => {
  const d = action.detail;
  return [d.document, d.record, d.notes, d.adrFolder, d.findings, d.source, ...(d.earlier ?? [])].filter((p) => p !== undefined);
};

export const openPr = (t, state = {}, { ship = 'merge', over = {}, commit = true } = {}) => {
  const wt = archivedSlice(t, 'billing', { commit });
  const gh = scriptedGh({ checks: GREEN, ...state, pr: state.pr ?? prOf(wt, over) });
  return { wt, gh };
};

export const between = (md, from, to) => {
  const a = md.indexOf(from);
  assert.ok(a >= 0, `section ${from}`);
  const b = to ? md.indexOf(to, a + from.length) : md.length;
  return md.slice(a, b < 0 ? md.length : b);
};
