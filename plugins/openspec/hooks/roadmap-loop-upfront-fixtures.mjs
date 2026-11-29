// What the parts of roadmap-loop-upfront.test.mjs share (fast-suite D-6, the split at its section headings): 19 helpers and constants that more than one part uses. No test lives here and nothing is made when the module is imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import { writeFileSync, mkdirSync, realpathSync } from 'node:fs';
import { tmpFolder } from './test-tmp.mjs';
import { spawnNode, spawnNodeSync } from '../../../scripts/git-fake.mjs';
import { join } from 'node:path';
import { put, commitAll, git, roundRepo, cleanEnvLoop as cleanEnv, ROUND, world, FLAGS, roadmapText, cmd } from './test-fixtures.mjs';
import { render, HOOKS_DIR, openChange } from './change-loop.mjs';
import { classifyLines } from './roadmap-loop.mjs';
import { HERE, AT, upTickets } from './roadmap-loop-fixtures.mjs';

export const sleeper = (kind = 'session') => spawnNode(process.execPath, ['-e', 'setTimeout(() => {}, 120000)', join(HOOKS_DIR, 'roadmap-loop.mjs'), kind === 'github' ? 'wait' : 'session-wait'], { stdio: 'ignore' });
export const stranger = () => spawnNode(process.execPath, ['-e', 'setTimeout(() => {}, 120000)'], { stdio: 'ignore' });
export const alive = (child) => child.exitCode === null && child.signalCode === null;

export const reap = (...children) => { for (const c of children) if (alive(c)) c.kill('SIGKILL'); };
export const waitOf = (child, kind = 'session', at = AT, session = 'S-x') => ({ pid: child.pid, kind, at, session });
export const doCheck = (cwd, extra = [], opts = {}) => cmd(cwd, ['check', ...FLAGS, ...extra], opts);
export const archiveOn = (root, ...ids) => { put(root, Object.fromEntries(ids.map((id) => [`openspec/changes/archive/2026-11-20-${id}/proposal.md`, `# ${id}\n`]))); commitAll(root, `archive ${ids.join(', ')}`); };
export const startedIn = (...ids) => ({ startedSessions: Object.fromEntries(ids.map((id) => [id, { at: AT }])), tickets: Object.assign({}, ...ids.map((id) => upTickets(id, { claimedBy: `S-${id}` }))) });

// A project with a bare `origin` and a roadmap, and a second clone of it (the "other machine") in which each id of `claims` is opened for
// the machine named: its branch is pushed to `origin` with the claim. The main checkout fetches, so its remote-tracking refs are current.
// (The commits of `openChange` use the git identity of the fixtures module, `GIT_ENV` in test-fixtures.mjs.)
export function remoteProject(lines, claims = {}) {
  const t = roundRepo({ roadmap: roadmapText(...lines), config: 'schema: devkit\n' });
  const dir = tmpFolder('devkit-roadmap-machine-');
  git(dir, 'clone', '-q', t.originDir, join(dir, 'clone'));
  const other = realpathSync(join(dir, 'clone'));
  mkdirSync(join(other, 'openspec', 'changes', 'archive'), { recursive: true });
  for (const [id, machine] of Object.entries(claims)) {
    openChange(other, id, { script: 'devkit', why: 'doubt', request: `Do ${id}\n`, lang: 'en', env: cleanEnv, machine });
  }
  git(t.main, 'fetch', '-q', 'origin');
  return { ...t, other };
}
export const MACHINES_AVEL = JSON.stringify([{ host: 'avel', folder: '/home/me/repo', places: 2 }]);
export const silentSsh = () => ({ status: 255, stdout: '', stderr: 'ssh: connect to host avel port 22: no route to host\n' });

// The "other machine" is this machine: the injected ssh runs what ssh would run there, with the pack installed by a fixture file.
export function localSsh(calls = []) {
  const home = tmpFolder('devkit-roadmap-home-');
  mkdirSync(join(home, '.claude', 'plugins'), { recursive: true });
  writeFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify({
    version: 2, plugins: { 'devkit-openspec@devkit': [{ scope: 'user', installPath: join(HERE, '..'), version: '0.0.0' }] },
  }));
  return (host, argv, { input, timeout } = {}) => {
    calls.push({ host, argv, timeout });
    const r = spawnNodeSync(process.execPath, argv.slice(1), { input, encoding: 'utf8', env: { ...cleanEnv, HOME: home }, cwd: HERE });
    return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
  };
}

export const avelAnswers = (changes = [], over = {}) => ({ name: 'avel', host: 'avel', folder: '/home/me/repo', places: 2, answered: true, changes, ...over });
export const avelSilent = () => avelAnswers([], { answered: false });
export const claimOf = (machine, over = {}) => ({ id: 'x', machine, places: 2, placed: false, ...over });

// The facts of a decision with the machines setting set: `local` are this machine's open changes ({ id: action }), `claims` the claims on
// `origin` ({ id: claim }); a claimed id that is not local is open elsewhere.
export function machinesWorld({ lines, local = {}, claims = {}, machines = [avelAnswers()], changeSessions = true, ...over }) {
  const elsewhere = new Map(Object.entries(claims).filter(([id]) => !(id in local)));
  const classified = classifyLines(ROUND(...lines), { archived: new Set(), open: new Set(Object.keys(local)), previous: new Set(), declared: {}, elsewhere });
  return {
    ...world({ places: 3, actions: local }), lines: classified, thisMachine: 'mac', claims, claimsReadable: true, machines, machinesText: MACHINES_AVEL,
    changeSessions, coordinator: 'S-main', turn: 'typed', startedSessions: Object.fromEntries(Object.keys(local).map((id) => [id, { at: AT }])), placed: {}, ...over,
  };
}
export const startsOf = (r) => r.actions.filter((a) => a.kind === 'start').map((a) => [a.change, a.machine, a.remote, a.places]);

// The board text as { id: [block, row text] }, block one of owner, running, blocked, queue, outside.
export const BLOCK_KEYS = { 'status-owner': 'owner', 'status-running': 'running', 'status-blocked': 'blocked', 'status-queue': 'queue', 'status-outside': 'outside' };
export const placedOn = (text, lang = 'en') => {
  const headings = Object.fromEntries(Object.entries(BLOCK_KEYS).map(([key, block]) => [render(lang, key), block]));
  const out = {};
  let block = null;
  for (const line of text.split('\n')) {
    if (headings[line]) { block = headings[line]; continue; }
    const m = /^ {2}(\S+?) +(.*)$/.exec(line);
    if (m && block) out[m[1]] = [block, m[2]];
  }
  return out;
};
