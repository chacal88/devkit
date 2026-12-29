// machine-probe: the program the coordinator sends over SSH to ask another machine (design remote-worker D-6).
//
// It is never run from its path on the other machine: `roadmap-loop.mjs` reads this text and pipes it to
// `node --input-type=module - <verb> <args>...`. Node built-ins only, no import of the pack: the machine may hold any version of it.
//
// Verb `state <folder> <lang>`: finds the installation of the devkit-openspec pack in `~/.claude/plugins/installed_plugins.json` (one
// scoped to the project at `<folder>` or above, else a user-scoped one), runs its `roadmap-loop.mjs status --json --lang <lang>` in
// `<folder>` and prints its object. Anything that goes wrong prints `{ "version": 1, "error": "<why>" }` and exits 3.
//
// Verb `checkout <folder> <id>`: fetches the change's branch into the clone at `<folder>` and prints `{ "version": 1, "worktree": "<path>" }`,
// the worktree of that clone already on the branch, else `<folder>/.claude/worktrees/<id>` made from the branch.
//
// Verbs `item-facts <folder> <wanted> <roadmap> <limit> <id>...` (read-only) and three writes in that clone's run file (item-sessions-other-machines D-6, D-7, D-15, D-16): `item-order <folder> <wanted> <roadmap>
// <id> <marker> <session> <places>` (the order for one item), `item-stop <folder> <wanted> <roadmap> <id>...` (the flag of a stop) and `item-anyway <folder> <wanted> <roadmap> <limit> <places> <ordered>
// <unordered>` (start anyway; each list comma separated, `-` when empty). All check the installation of the pack first (`packFor`): none prints `code: "pack-missing"`, a version other than `<wanted>` prints
// `code: "pack-version"` with `installed`; both exit 3. Then they run the installed pack's `roadmap-loop.mjs` verb of the same name in `<folder>` and print its object with `pack: { hooks, version }` added. An error that names a `code` wrote nothing (D-20):
// `code: "refused"`, or `code: "failed"` with the loop's own words, also for a `<folder>` or a pack list that cannot be used (D-21). A crash or a timeout of the loop has no `code`.

import { accessSync, constants, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

// ---- git seam (ADR 0041): every git spawn of the pack goes through here; keep each copy equal
const GIT_RUNNER = Symbol.for('devkit.git-runner');
export function spawnGit(args, options) {
  const runner = globalThis[GIT_RUNNER];
  return runner ? runner.spawnSync(args, options) : spawnSync('git', args, options);
}
export function execGit(args, options) {
  const runner = globalThis[GIT_RUNNER];
  return runner ? runner.execFileSync(args, options) : execFileSync('git', args, options);
}
export function useGit(runner) {
  const before = globalThis[GIT_RUNNER];
  globalThis[GIT_RUNNER] = runner;
  return () => { globalThis[GIT_RUNNER] = before; };
}
// ---- end of the git seam

const PACK = 'devkit-openspec@';
const STATE_TIMEOUT_MS = 15_000;
const CHECKOUT_TIMEOUT_MS = 100_000;

const failWith = (error, extra = {}) => {
  process.stdout.write(`${JSON.stringify({ version: 1, error, ...extra })}\n`);
  process.exitCode = 3;
};

// The installation of the pack that serves `folder`: the project-scoped one whose path is `folder` or above it, else the user's.
function installationFor(folder) {
  const installed = JSON.parse(readFileSync(join(homedir(), '.claude', 'plugins', 'installed_plugins.json'), 'utf8'));
  const all = Object.entries(installed.plugins ?? {}).filter(([key]) => key.startsWith(PACK)).flatMap(([, list]) => (Array.isArray(list) ? list : []));
  const above = (path) => typeof path === 'string' && (folder === path || folder.startsWith(path.endsWith('/') ? path : `${path}/`));
  return all.find((e) => e?.scope === 'project' && above(e.projectPath)) ?? all.find((e) => e?.scope === 'user') ?? null;
}

function state(folder, lang) {
  let installation;
  try { installation = installationFor(folder); } catch (e) { return failWith(`installed_plugins.json cannot be read: ${e instanceof Error ? e.message : e}`); }
  if (!installation || typeof installation.installPath !== 'string') return failWith('the devkit-openspec pack is not installed here');
  const l = lang === 'en' ? 'en' : 'pt-BR';
  const r = spawnSync(process.execPath, [join(installation.installPath, 'hooks', 'roadmap-loop.mjs'), 'status', '--json', '--lang', l], {
    cwd: folder, encoding: 'utf8', timeout: STATE_TIMEOUT_MS, maxBuffer: 16 * 1024 * 1024,
  });
  if (r.status !== 0) return failWith(`status failed in ${folder}: ${(r.stderr || r.error?.message || `exit ${r.status}`).split('\n')[0]}`);
  process.stdout.write(r.stdout);
  return undefined;
}

// The installation of the pack that serves `folder` when it is at `wanted`: { hooks, version }; else the failure is printed (`pack-missing`, `pack-version` with the installed version) and null is returned.
function packFor(folder, wanted) {
  let installation;
  try { installation = installationFor(folder); } catch (e) { failWith(`installed_plugins.json cannot be read: ${e instanceof Error ? e.message : e}`, { code: 'failed' }); return null; }
  if (!installation || typeof installation.installPath !== 'string') { failWith('the devkit-openspec pack is not installed here', { code: 'pack-missing' }); return null; }
  const installed = typeof installation.version === 'string' ? installation.version : null;
  if (installed !== wanted) {
    failWith(`the devkit-openspec pack installed here is at ${installed ?? 'an unknown version'}, not at ${wanted}`, { code: 'pack-version', ...(installed === null ? {} : { installed }) });
    return null;
  }
  return { hooks: join(installation.installPath, 'hooks'), version: installed };
}

// Why `folder` cannot serve a verb, or null (D-21): without this check a missing one reads as an error of Node.
function folderProblem(folder) {
  try {
    if (!statSync(folder).isDirectory()) return `${folder} is not a folder`;
    accessSync(folder, constants.R_OK);
  } catch (e) { return `the folder ${folder} cannot be read: ${e instanceof Error ? e.message : e}`; }
  return null;
}

// Runs the installed pack's `roadmap-loop.mjs <verb> <inner>...` in `folder` and prints its object with `pack` added. A refusal of the verb (its object carries `refused`) is passed on as `code: "refused"`; any other
// error object of the loop is `code: "failed"` with its words, cut before the usage text (D-21); a failure with no such object (a crash, a timeout) prints its first error line and no `code`.
function itemVerb(folder, wanted, verb, inner) {
  const pack = packFor(folder, wanted);
  if (pack === null) return;
  const unusable = folderProblem(folder);
  if (unusable !== null) { failWith(unusable, { code: 'failed' }); return; }
  const r = spawnSync(process.execPath, [join(pack.hooks, 'roadmap-loop.mjs'), verb, ...inner], {
    cwd: folder, encoding: 'utf8', timeout: STATE_TIMEOUT_MS, maxBuffer: 16 * 1024 * 1024,
  });
  let data = null;
  try { data = JSON.parse(r.stdout); } catch { /* not JSON: the exit status and standard error say why */ }
  const valid = data !== null && typeof data === 'object' && !Array.isArray(data) && data.version === 1;
  if (r.status === 0 && valid) { process.stdout.write(`${JSON.stringify({ ...data, pack })}\n`); return; }
  if (r.status === 3 && valid && typeof data.error === 'string') {
    if (typeof data.refused === 'string') { failWith(data.error, { code: 'refused' }); return; }
    const words = data.error.split('usage:')[0].replace(/[;\s]+$/, '');
    failWith(words || `the pack installed here, at ${pack.version}, does not run ${verb}`, { code: 'failed' });
    return;
  }
  failWith(`${verb} failed in ${folder}: ${(r.stderr || r.error?.message || `exit ${r.status}`).split('\n')[0]}`);
}

const gitIn = (folder, argv) => spawnGit(['-C', folder, ...argv], { encoding: 'utf8', timeout: CHECKOUT_TIMEOUT_MS });
const firstLine = (r) => (r.stderr || r.stdout || r.error?.message || `exit ${r.status}`).trim().split('\n')[0];

// The path of the worktree of `folder`'s clone that is on branch `id`, or null.
function worktreeOn(folder, id) {
  const listed = gitIn(folder, ['worktree', 'list', '--porcelain']);
  if (listed.status !== 0) return null;
  for (const block of listed.stdout.split('\n\n')) {
    const path = /^worktree (.+)$/m.exec(block)?.[1];
    if (path && block.split('\n').includes(`branch refs/heads/${id}`)) return path;
  }
  return null;
}

function checkout(folder, id) {
  const fetched = gitIn(folder, ['fetch', 'origin', id, '--quiet']);
  if (fetched.status !== 0) return failWith(firstLine(fetched));
  let path = worktreeOn(folder, id);
  if (path === null) {
    path = join(folder, '.claude', 'worktrees', id);
    const made = gitIn(folder, ['worktree', 'add', '-q', path, id]);
    if (made.status !== 0) return failWith(firstLine(made));
  }
  process.stdout.write(`${JSON.stringify({ version: 1, worktree: path })}\n`);
  return undefined;
}

const [verb, ...args] = process.argv.slice(2);
if (verb === 'state' && args.length === 2) state(args[0], args[1]);
else if (verb === 'checkout' && args.length === 2) checkout(args[0], args[1]);
else if (verb === 'item-facts' && args.length >= 4) {
  const [folder, wanted, roadmap, limit, ...ids] = args;
  itemVerb(folder, wanted, 'item-facts', ['--roadmap', roadmap, '--load-limit', limit, ...ids.flatMap((id) => ['--change', id])]);
} else if (verb === 'item-order' && args.length === 7) {
  const [folder, wanted, roadmap, id, marker, session, places] = args;
  itemVerb(folder, wanted, 'item-order', ['--roadmap', roadmap, '--change', id, '--marker', marker, '--session', session, '--places', places]);
} else if (verb === 'item-stop' && args.length >= 4) {
  const [folder, wanted, roadmap, ...ids] = args;
  itemVerb(folder, wanted, 'item-stop', ['--roadmap', roadmap, ...ids.flatMap((id) => ['--change', id])]);
} else if (verb === 'item-anyway' && args.length === 7) {
  const [folder, wanted, roadmap, limit, places, ordered, unordered] = args;
  itemVerb(folder, wanted, 'item-anyway', ['--roadmap', roadmap, '--load-limit', limit, '--places', places, '--ordered', ordered, '--unordered', unordered]);
} else failWith(`unknown verb or arguments: ${[verb, ...args].join(' ')}`);
