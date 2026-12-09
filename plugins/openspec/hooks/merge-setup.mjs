// The GitHub facts merge mode depends on, in one place (auto-merge, design D4).
// No dependencies. Holds the constants the workflow files and the checker share,
// and the read-only preflight of the repository settings (`mergeSetup`).
// `gh` is a function running `gh <args>`: { status, stderr, stdout, missing }.
// Also holds the oldest `gh` the pr and merge ship modes can use (`GH_MIN_VERSION`) and how to
// read the installed one (`parseGhVersion`, `versionOlder`, `ghVersion`).

import { spawnSync } from 'node:child_process';
import { execGit } from './guard.mjs';

// The check name is the workflow job id: the workflow must not set a job `name:`.
export const DEVKIT_REVIEWS_CHECK = 'devkit-reviews';
export const WORKFLOW_PATH = '.github/workflows/devkit-reviews.yml';
export const RULESET_NAME = 'devkit';

// merge_method -> the repository setting that allows it.
export const MERGE_METHODS = {
  squash: 'allow_squash_merge',
  merge: 'allow_merge_commit',
  rebase: 'allow_rebase_merge',
};

// The pointer every missing fact ends with, and the one helper that strips it where a reply names the setup in its own words
// (project-setup D-8).
export const SETUP_POINTER = '; run the GitHub step of /devkit setup to configure it';
export const withoutSetupPointer = (m) => (m.endsWith(SETUP_POINTER) ? m.slice(0, -SETUP_POINTER.length) : m);

// The one `gh` runner of the three scripts: a function running `gh <args>` in `cwd`,
// { status, stdout, stderr, missing, timedOut, overflowed, signal }. Every call is cut after
// `timeoutMs` (default 60 s) so a stalled gh never hangs a check; `opts` may
// carry `input`, or its own `timeout` for the long watch. `spawn` (default `spawnSync`) is the tests'
// seam: a test hands a function with spawnSync's signature and result shape.
export const GH_TIMEOUT_MS = 60000;
// spawnSync's default (1 MiB) cuts a long `gh` answer with ENOBUFS; 64 MiB is generous and still bounded.
export const GH_MAX_BUFFER = 64 * 1024 * 1024;
export function makeGh(cwd, env = process.env, timeoutMs = GH_TIMEOUT_MS, spawn = spawnSync) {
  return (args, opts = {}) => {
    const key = readOnceKey(cwd, args, opts);
    if (key !== null && readOnce.has(key)) return { ...readOnce.get(key) };
    const r = spawn('gh', args, { cwd, env, encoding: 'utf8', timeout: timeoutMs, maxBuffer: GH_MAX_BUFFER, ...opts });
    const result = {
      status: r.status,
      signal: r.signal,
      stdout: r.stdout || '',
      stderr: r.stderr || '',
      missing: r.error?.code === 'ENOENT',
      timedOut: r.error?.code === 'ETIMEDOUT',
      overflowed: r.error?.code === 'ENOBUFS',
    };
    if (key !== null && result.status === 0) readOnce.set(key, { ...result });
    return result;
  };
}

// The read-once scope (board-read-fits-pane-limit): the memo of the open scope, or null while none is open. Inside a scope the
// runner `makeGh` returns answers a repeat of a read-only call (same arguments and input, from any directory when the call is clone-wide, else
// from the same directory) that exited 0 from the memo;
// a failure, a cut or any other call is made every time. Synchronous only: every `status --board` read is.
let readOnce = null;

// Runs `fn` with a read-once scope open (a nested call shares the outer memo) and returns its result; the scope the call opened
// closes when `fn` returns or throws.
export function withReadOnceGh(fn) {
  const found = readOnce;
  if (found === null) readOnce = new Map();
  try {
    return fn();
  } finally {
    readOnce = found;
  }
}

// True while a read-once scope is open.
export const readOnceOpen = () => readOnce !== null;

// The memo key of a call, or null when the call is not remembered (no scope open, not read-only, or an option the key does not hold).
function readOnceKey(cwd, args, opts) {
  if (readOnce === null || !readOnlyGhCall(args)) return null;
  if (!Object.keys(opts).every((k) => k === 'input' || k === 'timeout')) return null;
  if (opts.input !== undefined && typeof opts.input !== 'string') return null;
  return JSON.stringify([clonewideGhCall(args) ? null : cwd, args, opts.input ?? null]);
}

const isMethodFlag = (t) => t === '--method' || t.startsWith('--method=') || t.startsWith('-X');
const isFieldFlag = (t) => t === '-f' || t === '-F' || t === '--field' || t === '--raw-field' || t.startsWith('-f') || t.startsWith('-F') || t.startsWith('--field=') || t.startsWith('--raw-field=');
const isInputFlag = (t) => t === '--input' || t.startsWith('--input=');

// The `name=value` fields of a `gh api` call: the token after -f, -F, --field or --raw-field, the text after `=` of --field= and
// --raw-field=, or the rest of a glued -f.../-F... token; the name is the text before the first `=`.
function ghFields(args) {
  const out = [];
  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    let text = null;
    if (t === '-f' || t === '-F' || t === '--field' || t === '--raw-field') text = args[++i];
    else if (t.startsWith('--field=')) text = t.slice('--field='.length);
    else if (t.startsWith('--raw-field=')) text = t.slice('--raw-field='.length);
    else if (t.startsWith('-f') || t.startsWith('-F')) text = t.slice(2);
    if (typeof text !== 'string') continue;
    const eq = text.indexOf('=');
    out.push(eq < 0 ? { name: text, value: '' } : { name: text.slice(0, eq), value: text.slice(eq + 1) });
  }
  return out;
}

// True only for a read-only `gh` call: a GraphQL query, a REST read (no method, field or input file), or the view, list or checks
// of pull requests without --watch or --web. Every other call, a mutation or a write included, is false.
export function readOnlyGhCall(args) {
  if (!Array.isArray(args) || !args.every((t) => typeof t === 'string')) return false;
  const rest = args.slice(2);
  if (args[0] === 'api') {
    if (args.length < 2 || rest.some(isInputFlag) || args.slice(1).some(isMethodFlag)) return false;
    if (args[1] === 'graphql') {
      const queries = ghFields(rest).filter((f) => f.name === 'query');
      return queries.length > 0 && queries.every((f) => /^(query|\{)/.test(f.value.trimStart()));
    }
    return !args.slice(1).some(isFieldFlag);
  }
  if (args[0] === 'pr') return ['view', 'list', 'checks'].includes(args[1]) && !rest.some((t) => t === '--watch' || t === '--web' || t === '-w');
  return false;
}

// True only for a read-only call whose answer cannot depend on the checkout it runs in, so the scope keys it without the directory: a
// `gh api` route `repos/{owner}/{repo}` or below it, a `gh pr list` without --head, and a `gh pr view` or `gh pr checks` whose first
// argument after the verb is a pull request number. A call naming a repository (-R, --repo), a GraphQL query and every other read stay
// per directory.
export function clonewideGhCall(args) {
  if (!readOnlyGhCall(args)) return false;
  if (args.some((t) => t === '-R' || t === '--repo' || t.startsWith('--repo=') || t.startsWith('-R'))) return false;
  if (args[0] === 'api') return /^repos\/\{owner\}\/\{repo\}(?:[/?]|$)/.test(args[1]);
  if (args[1] === 'list') return !args.some((t) => t === '--head' || t === '-H' || t.startsWith('--head=') || t.startsWith('-H'));
  return /^[0-9]+$/.test(args[2] ?? '');
}

// The `gh` that is never there: every call fails at once, so a read that needs GitHub reads it as silent and makes no call
// (the roadmap's agent decision, and `state --offline`). The loop knows it by identity (`gh === OFFLINE_GH`): its fail-closed merge setup
// then reads as GitHub silent, not as a stop.
export const OFFLINE_GH = () => ({ status: 1, stdout: '', stderr: 'offline' });

// The first stderr line of a failed gh call, or why there is none.
export const ghError = (r) => {
  if (r.missing) return 'gh is not installed or not on PATH';
  if (r.timedOut) return 'gh timed out';
  if (r.overflowed) return 'gh output too large to read (ENOBUFS)';
  return r.stderr.trim().split('\n')[0] || `gh exited ${r.status}`;
};
// The first `gh` with `gh pr checks --json` (cli/cli v2.50.0), confirmed in task 1.1.
export const GH_MIN_VERSION = '2.50.0';

const firstLineOf = (text) => String(text ?? '').split('\n', 1)[0].replace(/\r$/, '').trim();

// 'x.y.z' from the first line of `gh --version`, or null.
export function parseGhVersion(text) {
  const m = /^gh version (\d+)\.(\d+)\.(\d+)(?!\d)/.exec(firstLineOf(text));
  return m ? `${m[1]}.${m[2]}.${m[3]}` : null;
}

// True when version `a` is older than `b` (both 'x.y.z'), compared as numbers.
export function versionOlder(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return false;
}

// The installed gh: { installed, missing, why }; one `gh --version` call.
export function ghVersion(gh) {
  const r = gh(['--version']);
  if (r.missing) return { installed: null, missing: true, why: ghError(r) };
  if (r.status !== 0 || r.timedOut || r.overflowed) return { installed: null, missing: false, why: ghError(r) };
  const installed = parseGhVersion(r.stdout);
  if (installed) return { installed, missing: false, why: null };
  return { installed: null, missing: false, why: `gh --version printed ${firstLineOf(r.stdout) || 'nothing'}` };
}
const unreadable = (why) => `cannot read the repository settings: ${why}`;

function readJson(gh, route) {
  const r = gh(['api', route]);
  if (r.status !== 0) return { failed: r };
  try { return { json: JSON.parse(r.stdout) }; } catch { return { error: `${route} returned unreadable JSON` }; }
}

// GET repos/{owner}/{repo}: { settings } | { error }.
export function readRepoSettings(gh) {
  const got = readJson(gh, 'repos/{owner}/{repo}');
  if (got.failed) return { error: ghError(got.failed) };
  if (got.error) return { error: got.error };
  return { settings: got.json };
}

// The status checks required on a branch, from the active rules of every
// ruleset and from classic branch protection (404 or 403 there means none):
// { contexts: [...] } | { error }.
export function requiredChecks(gh, branch) {
  const contexts = [];
  const rules = readJson(gh, `repos/{owner}/{repo}/rules/branches/${encodeURIComponent(branch)}`);
  if (rules.failed) return { error: ghError(rules.failed) };
  if (rules.error) return { error: rules.error };
  for (const rule of Array.isArray(rules.json) ? rules.json : []) {
    if (rule?.type !== 'required_status_checks') continue;
    for (const c of rule.parameters?.required_status_checks ?? []) if (c?.context) contexts.push(c.context);
  }
  const classic = readJson(gh, `repos/{owner}/{repo}/branches/${encodeURIComponent(branch)}/protection/required_status_checks`);
  if (classic.failed && !/HTTP (404|403)\b|Not Found|Branch not protected/i.test(classic.failed.stderr)) return { error: ghError(classic.failed) };
  if (classic.error) return { error: classic.error };
  if (classic.json) {
    contexts.push(...(classic.json.contexts ?? []));
    for (const c of classic.json.checks ?? []) if (c?.context) contexts.push(c.context);
  }
  return { contexts: [...new Set(contexts)] };
}

function committedAt(root, rev, path) {
  try { execGit(['cat-file', '-e', `${rev}:${path}`], { cwd: root, stdio: 'ignore' }); return true; } catch { return false; }
}

// The merge-mode preflight (AC-6, design D4): { ok, missing[], defaultBranch, atBase?, error? }.
// `atBase` when the workflow at HEAD is the only missing fact and the local `origin/<default branch>` holds it (merge-setup-at-base).
// `read` is the readRepoSettings answer when the caller already has it (one call per run).
// Read-only; any read error fails closed, never passes.
export function mergeSetup(gh, root, method, read = readRepoSettings(gh)) {
  const fail = (why) => { const error = unreadable(why); return { ok: false, missing: [error + SETUP_POINTER], error }; };
  if (read.error) return fail(read.error);
  const { settings } = read;
  const defaultBranch = settings?.default_branch;
  if (!defaultBranch) return fail('the answer has no default branch');
  const required = requiredChecks(gh, defaultBranch);
  if (required.error) return fail(required.error);
  const missing = [];
  if (settings.allow_auto_merge !== true) missing.push('auto-merge is not allowed (allow_auto_merge)');
  const field = MERGE_METHODS[method];
  if (field && settings[field] !== true) missing.push(`${method} merges are not allowed (${field})`);
  if (!required.contexts.includes(DEVKIT_REVIEWS_CHECK)) missing.push(`no active rule requires the ${DEVKIT_REVIEWS_CHECK} check on ${defaultBranch}`);
  const workflowAtHead = committedAt(root, 'HEAD', WORKFLOW_PATH);
  if (!workflowAtHead) missing.push(`${WORKFLOW_PATH} is not committed`);
  const answer = { ok: missing.length === 0, missing: missing.map((m) => m + SETUP_POINTER), defaultBranch };
  if (!workflowAtHead && missing.length === 1 && committedAt(root, `origin/${defaultBranch}`, WORKFLOW_PATH)) answer.atBase = true;
  return answer;
}

// The ruleset the GitHub step of `/devkit setup` creates (design D8): a pull request with zero
// approvals, the given status checks plus devkit-reviews (strict), no force
// pushes, no bypass actors. `devkit-reviews` is always required, once.
export function desiredRuleset(contexts) {
  const all = [...new Set([...contexts, DEVKIT_REVIEWS_CHECK])];
  return {
    name: RULESET_NAME,
    target: 'branch',
    enforcement: 'active',
    bypass_actors: [],
    conditions: { ref_name: { include: ['~DEFAULT_BRANCH'], exclude: [] } },
    rules: [
      { type: 'pull_request', parameters: { required_approving_review_count: 0, dismiss_stale_reviews_on_push: false, require_code_owner_review: false, require_last_push_approval: false, required_review_thread_resolution: false } },
      { type: 'required_status_checks', parameters: { strict_required_status_checks_policy: true, do_not_enforce_on_create: false, required_status_checks: all.map((context) => ({ context })) } },
      { type: 'non_fast_forward' },
    ],
  };
}
