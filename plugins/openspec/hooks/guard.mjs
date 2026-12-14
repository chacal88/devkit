#!/usr/bin/env node
// devkit guard for OpenSpec projects. Claude Code hook, no dependencies.
//
//   node guard.mjs edit     PreToolUse on Edit|Write|MultiEdit|NotebookEdit
//   node guard.mjs bash     PreToolUse on Bash
//   node guard.mjs session  SessionStart: prints where the active change stands,
//                           and the current round of openspec/roadmap.md if any
//   node guard.mjs ci       CI: the devkit-reviews check, run by deliver-check.mjs --ci (exit 1)
//   node guard.mjs stop          Stop: in a `/devkit change` run, the session does not end its turn while a stage is ready
//   node guard.mjs subagent-stop SubagentStop: a stage agent does not stop before its stage file is delivered
//   node guard.mjs agent         PreToolUse on Agent: in a run, work goes only to the roles of the change's script
//   node guard.mjs ask           PreToolUse on AskUserQuestion: a roadmap tick's session never asks the owner
//
// It only vetoes (exit 2 + reason on stderr). The flow lives in the OpenSpec
// schema; this file enforces what the CLI can't see:
//
// 1. Roles. Claude Code tells a hook which subagent is acting (agent_type), so
//    each gate file has exactly one writer and the author of a plan can't
//    approve it:
//      readiness.md              plan-readiness-reviewer
//      reviews/<reviewer>.md     that reviewer
//      evidence.md, proof/       pr-verifier (proof/: the output of the runs it records, coordinator-loop-fixes D-8)
//      approval.md               the main session (any change's folder)
//      declared.json             the main session (any change's folder), through change-loop.mjs declare
//      product code              tdd-implementer (devkit schema, once approved)
//                                (devkit-lite from flow version 3: closed to every actor until approval.md says APPROVED)
//      decision records          adr-author (a Markdown file in a folder named adr, adrs or decisions)
//      test files                e2e-tester (devkit schema, once approved; a test folder or a test file name)
// 2. Gates. Product code stays closed until readiness.md says
//    "- Status: APPROVED"; `gh pr create` needs every review in reviews/ to be
//    approved (code-quality-reviewer and test-coverage-reviewer at least) and an
//    evidence.md.
// 3. Destructive git is refused, a `git commit` that would take a path under .claude/devkit-refused/ too (ADR 0055), and so is `node ... change-loop.mjs declare` run by a subagent:
//    the steps it records are the main session's (coordinator-loop-fixes D-1). In a project that names
//    `devkit.release_tag`, so is `gh pr merge` on a change's pull request whose release is not assigned and current at its head; `--disable-auto` passes.
// 4. A `/devkit change` run (the newest slash command typed in the session, and the
//    `devkit-run: <id>` line the loop printed after it, both read from the transcript):
//    the session itself writes no product code, hands work only to the script's roles,
//    and does not stop while the loop has a stage ready; a stage agent does not stop
//    before delivering its file. These locks refuse at most once for an unchanged state
//    and let everything through on any error of their own (design change-coordinator D-8).
//    A `/devkit roadmap` run (`devkit-roadmap: <n>` printed after the typed command) holds the same
//    locks for every change the run has open (design roadmap-coordinator D-11).
//
// Only in projects whose openspec/config.yaml selects the devkit or devkit-lite
// schema (ADR 0004). Anywhere else session, edit and bash print nothing and
// block nothing, destructive git included, even when the plugin is loaded at
// user scope. `ci` does not depend on it. A crash of `bash`, `edit` or `agent` itself exits 2
// unless the session's project clearly did not opt in
// (docs/adr/0058-guard-bash-crash-fails-closed.md, docs/adr/guard-edit-agent-crash-fails-closed.md);
// `ask` lets the question through on any error of its own.
//
// Active change: $DEVKIT_CHANGE, else the change whose name the git branch
// ends with (or contains), else the only open change. No open change means
// the work is outside the flow and nothing is gated.
//
// Bypass: start Claude Code with DEVKIT_BYPASS=1 (a prefix inside the command
// string does not reach this process). CI ignores it.

import { readFileSync, existsSync, readdirSync, statSync, realpathSync, appendFileSync, mkdirSync } from 'node:fs';
import { join, resolve, relative, dirname, isAbsolute, sep, basename } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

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

const mode = process.argv[2];

export const REQUIRED_REVIEWERS = ['code-quality-reviewer', 'test-coverage-reviewer'];
export const REVIEWERS = ['code-quality-reviewer', 'test-coverage-reviewer', 'architecture-reviewer',
  'security-reviewer', 'adr-reviewer', 'spec-reviewer'];

function readStdin() {
  try { return JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { return {}; }
}

// The write target being judged, `{ input, file }`, while `guardEdit` and the shell's `judge` run: a refusal of it by a tick's or an item's session is also recorded (D-38 (c)).
let refusing = null;

// One JSON line `{ at, session, file, reason }` in `<git common dir>/devkit/tick-refusals.jsonl` (the file relative to its root), only for a tick's or an item's session: the loop reads it to tell a write the
// guard refused from a stage that did nothing. A write that fails is ignored and never changes the refusal.
function recordRefusal({ input, file }, reason) {
  try {
    if (!inDrive(input)) return;
    const target = resolve(input.cwd || process.cwd(), file);
    const root = findRoot(dirname(target));
    const common = root === null ? null : commonDirOf(root);
    if (common === null) return;
    mkdirSync(join(common, 'devkit'), { recursive: true });
    appendFileSync(join(common, 'devkit', 'tick-refusals.jsonl'), `${JSON.stringify({ at: new Date().toISOString(), session: input.session_id ?? null, file: relative(root, target), reason })}\n`);
  } catch { /* the refusal stands without its line */ }
}

function block(reason) {
  if (refusing) recordRefusal(refusing, reason);
  process.stderr.write(`devkit guard: ${reason}\n`);
  process.exit(2);
}

// "devkit-core:tdd-implementer" -> "tdd-implementer"; main session -> "".
export function role(input) {
  return String(input.agent_type || '').split(':').pop();
}

export function findRoot(start) {
  let dir = resolve(start || process.cwd());
  for (;;) {
    if (existsSync(join(dir, 'openspec', 'changes'))) return dir;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

// A text that starts with a quote, read to its closing quote as YAML reads it (helper-conductor D-35): inside double quotes `\"` is a quote and `\\` a backslash, inside single
// quotes `''` is a quote, any other backslash is kept as written, both characters. `closed` is false when no unescaped quote of its kind closes it; the value is then the rest of the line.
function quotedValue(text) {
  const quote = text[0];
  let value = '';
  for (let i = 1; i < text.length; i += 1) {
    const c = text[i];
    const next = text[i + 1];
    if (quote === '"' && c === '\\' && (next === '"' || next === '\\')) { value += next; i += 1; }
    else if (quote === "'" && c === "'" && next === "'") { value += "'"; i += 1; }
    else if (c === quote) return { value, closed: true };
    else value += c;
  }
  return { value, closed: false };
}

const isQuote = (c) => c === '"' || c === "'";

// The value of a `key: value` line: quoted or not, with an optional trailing `# comment`.
export function plainValue(raw) {
  const text = raw.replace(/\r$/, '').trim();
  if (isQuote(text[0])) return quotedValue(text).value;
  return text.replace(/(^|\s)#.*$/, '').trim();
}

// True when the raw value starts with a quote that no unescaped quote of the same kind closes.
function unclosedQuote(raw) {
  const text = raw.replace(/\r$/, '').trim();
  return isQuote(text[0]) && !quotedValue(text).closed;
}

const DELIVERY_KEYS = ['model', 'base', 'test_branch', 'train', 'live', 'train_head'];

// The `devkit:` block of openspec/config.yaml, read with one level of nesting (delivery-models D-1, D-11):
// { driver, language, budget, release_tag, delivery: { model, base, test_branch, train, trainUnclosed?, live, liveUnclosed?, train_head, trainHeadUnclosed? }, models } (`budget` from change-budget,
// `release_tag` from release-tags D-1, `models` from stage-models D-2). `models` is a Map from each key written under a `models:` line to its
// value, in file order, a later duplicate winning; an inline value (`models: opus`) is recorded under the key ''. A value that is
// not set, or empty, is undefined; a key nested under `delivery:` or `models:` never sets `driver`, `language`, `budget` or
// `release_tag`; an entry nested deeper than the table is ignored; other keys of the block are ignored. `trainUnclosed` is set
// (delivery-train D-1) when the raw value of `train` opens a quote it never closes, which `plainValue` would read as the rest of the line.
// `key` names the line that opens the block (coordinator-loop-fixes D-22): `devkit` by default, which every reader of openspec/config.yaml
// uses; `x-devkit` for a change's own block (`changeDevkitBlock`).
export function parseDevkitBlock(text, key = 'devkit') {
  const block = { driver: undefined, language: undefined, budget: undefined, release_tag: undefined, delivery: { model: undefined, base: undefined, test_branch: undefined }, models: new Map() };
  const opening = new RegExp(`^${key}:\\s*(#.*)?\\r?$`);
  let inBlock = false;
  let indent = null;
  let inDelivery = false;
  let inModels = false;
  let modelsIndent = null;
  for (const line of String(text).split(/\r?\n/)) {
    if (opening.test(line)) { inBlock = true; continue; }
    if (!inBlock) continue;
    if (line.trim() === '' || /^\s*#/.test(line)) continue;
    if (!/^\s/.test(line)) { inBlock = false; continue; }
    const m = /^(\s+)([A-Za-z][\w-]*):(.*)$/.exec(line);
    if (!m) continue;
    if (indent === null) indent = m[1].length;
    const value = plainValue(m[3]) || undefined;
    if (m[1].length > indent) {
      if (inDelivery && DELIVERY_KEYS.includes(m[2])) {
        block.delivery[m[2]] = value;
        if (m[2] === 'train') block.delivery.trainUnclosed = unclosedQuote(m[3]);
        if (m[2] === 'live') block.delivery.liveUnclosed = unclosedQuote(m[3]);
        if (m[2] === 'train_head') block.delivery.trainHeadUnclosed = unclosedQuote(m[3]);
      }
      if (inModels) {
        if (modelsIndent === null) modelsIndent = m[1].length;
        if (m[1].length === modelsIndent) block.models.set(m[2], value);
      }
      continue;
    }
    inDelivery = m[2] === 'delivery';
    inModels = m[2] === 'models';
    modelsIndent = null;
    if (inModels && value !== undefined) block.models.set('', value);
    if (m[2] === 'driver' || m[2] === 'language' || m[2] === 'budget' || m[2] === 'release_tag') block[m[2]] = value;
  }
  return block;
}

// The settings of a change's own `.openspec.yaml` (coordinator-loop-fixes D-22): its `x-devkit:` block when the file has a top-level
// `x-devkit:` line, else its `devkit:` block, which a change written before keeps (the strict validation of OpenSpec refuses that key,
// and accepts one that starts with `x-`). A file is read from one block only; the flat `x-devkit-*` keys open none.
export function changeDevkitBlock(text) {
  return /^x-devkit:\s*(#.*)?\r?$/m.test(String(text)) ? parseDevkitBlock(text, 'x-devkit') : parseDevkitBlock(text);
}

// A path from the repository root to a JSON file (release-tags D-1): every segment is made of letters, digits, `.`, `_` and `-`
// and is neither `.` nor `..`, so nothing leaves the repository or breaks the contents URL; the last one ends with `.json`.
function isJsonPath(value) {
  const segments = value.split('/');
  return segments.every((s) => /^[A-Za-z0-9._-]+$/.test(s) && s !== '.' && s !== '..') && segments[segments.length - 1].endsWith('.json');
}

// { file } from a parsed block: the JSON file the release is read from, or `file: null` when `release_tag` is not set. A value
// that is not such a path is `{ file: null, problem: { kind: 'unknown', setting: 'release-tag', value } }`.
export function releaseTagSetting(block) {
  const value = block?.release_tag;
  if (value === undefined) return { file: null };
  if (isJsonPath(value)) return { file: value };
  return { file: null, problem: { kind: 'unknown', setting: 'release-tag', value } };
}

export const DELIVERY_MODELS = ['two-prs', 'trunk', 'trunk-auto'];

// { model, base, testBranch, problems } from a parsed block: the table of delivery-models D-1. `base` and `testBranch`
// are read for `two-prs` only. A problem is { kind: 'unknown', setting, value } or { kind: 'missing', setting }.
export function deliverySettings(block) {
  const { model, base, test_branch: testBranch } = block?.delivery ?? {};
  const none = { model: null, base: null, testBranch: null, problems: [] };
  if (!model) return none;
  if (model === 'trunk' || model === 'trunk-auto') return { ...none, model };
  if (model !== 'two-prs') return { ...none, problems: [{ kind: 'unknown', setting: 'delivery-model', value: model }] };
  const problems = [];
  if (!base) problems.push({ kind: 'missing', setting: 'delivery-base' });
  if (!testBranch) problems.push({ kind: 'missing', setting: 'delivery-test-branch' });
  if (base && testBranch && base === testBranch) problems.push({ kind: 'unknown', setting: 'delivery-test-branch', value: testBranch });
  return { model, base: base ?? null, testBranch: testBranch ?? null, problems };
}

// The delivery settings of the project at `root`; no file, or one that cannot be read, is no model.
export function readDeliverySettings(root) {
  try { return deliverySettings(parseDevkitBlock(readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8'))); } catch {
    return deliverySettings(null);
  }
}

// { suite, problem } from a parsed block: the table of delivery-train D-1. `suite` is the whole-suite command of the train
// (the train is on) and `problem` is { kind: 'train-model', model } or { kind: 'unknown', setting, value }; both are null
// without the key or with an empty value. The value is never split or run here.
export function trainSetting(block) {
  const { model, train, trainUnclosed } = block?.delivery ?? {};
  if (!train) return { suite: null, problem: null };
  if (trainUnclosed) return { suite: null, problem: { kind: 'unknown', setting: 'delivery-train', value: train } };
  if (model === 'trunk' || model === 'trunk-auto') return { suite: train, problem: null };
  return { suite: null, problem: { kind: 'train-model', model: model === 'two-prs' ? model : null } };
}

// { command, problem } from a parsed block (helper-conductor D-25): the command of the live documents' tests an `openspec/`-only pull request runs before it merges, read as
// `trainSetting` reads the train; `problem` is { kind: 'unknown', setting: 'delivery-live', value } for a value that opens a quote it never closes. Without the key both are null.
export function liveSetting(block) {
  const { live, liveUnclosed } = block?.delivery ?? {};
  if (!live) return { command: null, problem: null };
  if (liveUnclosed) return { command: null, problem: { kind: 'unknown', setting: 'delivery-live', value: live } };
  return { command: live, problem: null };
}

// The live-documents command of the project at `root`; no file, or one that cannot be read, is no command.
export function readLiveSetting(root) {
  try { return liveSetting(parseDevkitBlock(readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8'))); } catch { return liveSetting(null); }
}

// { command, problem } from a parsed block (train-head-gate D-1): the command a change that adds a decision record runs on a simulated train head, read as `liveSetting` reads the live
// command. `problem` is { kind: 'unknown', setting: 'delivery-train-head', value } for a value that opens a quote it never closes, else { kind: 'pipe', ... } for a value holding a
// `|`, which no cell of the evidence table can hold. Without the key, or with an empty value, both are null. The key is acted on only while the train is on.
export function trainHeadSetting(block) {
  const { train_head: command, trainHeadUnclosed } = block?.delivery ?? {};
  if (!command) return { command: null, problem: null };
  const kind = trainHeadUnclosed ? 'unknown' : command.includes('|') ? 'pipe' : null;
  if (kind) return { command: null, problem: { kind, setting: 'delivery-train-head', value: command } };
  return { command, problem: null };
}

// The simulated-head command of the project at `root`; no file, or one that cannot be read, is no command.
export function readTrainHeadSetting(root) {
  try { return trainHeadSetting(parseDevkitBlock(readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8'))); } catch { return trainHeadSetting(null); }
}

// The train setting of the project at `root`; no file, or one that cannot be read, is no train.
export function readTrainSetting(root) {
  try { return trainSetting(parseDevkitBlock(readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8'))); } catch {
    return trainSetting(null);
  }
}

function activeChanges(root) {
  const dir = join(root, 'openspec', 'changes');
  return readdirSync(dir).filter((n) => n !== 'archive' && !n.startsWith('.')
    && statSync(join(dir, n)).isDirectory());
}

function gitBranch(root) {
  try {
    // symbolic-ref also works before the first commit; detached HEAD gives ''.
    return execGit(['-C', root, 'symbolic-ref', '--short', '-q', 'HEAD'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return ''; }
}

function archivedIds(root) {
  const dir = join(root, 'openspec', 'changes', 'archive');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).map((a) => a.match(/^\d{4}-\d{2}-\d{2}-(.+)$/)?.[1]).filter(Boolean);
}

// The change a `chore/archive-<id>` branch is for: <id> when it is a known
// change, active or archived (exact id after the date prefix), else null.
export function archiveBranchChange(root, branch) {
  const id = /^chore\/archive-(.+)$/.exec(branch || '')?.[1];
  if (!id) return null;
  return activeChanges(root).includes(id) || archivedIds(root).includes(id) ? id : null;
}

// Returns { name } | { ambiguous: [...] } | null
export function resolveChange(root, env = process.env,
  branch = env.DEVKIT_BRANCH || env.GITHUB_HEAD_REF || gitBranch(root)) {
  const changes = activeChanges(root);
  if (changes.length === 0) return null;
  if (env.DEVKIT_CHANGE) {
    return changes.includes(env.DEVKIT_CHANGE) ? { name: env.DEVKIT_CHANGE } : null;
  }
  const archiving = archiveBranchChange(root, branch);
  if (archiving) return changes.includes(archiving) ? { name: archiving } : null;
  const tail = branch.split('/').pop();
  const exact = changes.filter((c) => c === tail);
  if (exact.length === 1) return { name: exact[0] };
  const contained = changes.filter((c) => branch.includes(c));
  if (contained.length === 1) return { name: contained[0] };
  if (changes.length === 1) return { name: changes[0] };
  return { ambiguous: changes };
}

export function changeSchema(root, name) {
  return changeSchemaAt(root, join(root, 'openspec', 'changes', name));
}

// The schema of the change whose folder is `dir` (active or archived): its
// own .openspec.yaml, else the project's default.
export function changeSchemaAt(root, dir) {
  for (const f of [join(dir, '.openspec.yaml'), join(root, 'openspec', 'config.yaml')]) {
    if (!existsSync(f)) continue;
    const m = readFileSync(f, 'utf8').match(/^schema:\s*["']?([\w.-]+)/m);
    if (m) return m[1];
  }
  return 'spec-driven';
}

export const DEVKIT_SCHEMAS = ['devkit', 'devkit-lite'];

// Line 1 of every stage file (design D-3).
export const STAGE_HEADER = /^<!-- devkit-stage ([a-z0-9][a-z0-9-]*) result=(passed|failed|not-applicable|pending) attempt=([1-9][0-9]{0,2}) commit=([0-9a-f]{7,40}|none) -->\r?$/;

// { stage, result, attempt, commit } for a well-formed header, { malformed: true } for a line that
// starts like one and is not, null for any other first line (or no text).
export function parseStageHeader(text) {
  const first = String(text ?? '').split('\n', 1)[0];
  if (!first.startsWith('<!-- devkit-stage')) return null;
  const m = STAGE_HEADER.exec(first);
  if (!m) return { malformed: true };
  return { stage: m[1], result: m[2], attempt: Number(m[3]), commit: m[4] };
}

// The six stage records of a `devkit-project` slice, in order (the CI job reads no schema, so the names are
// a constant; a test pins them to the artifact files of schemas/devkit-project/flow.json).
export const PROJECT_STAGE_FILES = ['business.md', 'domain-model.md', 'architecture.md', 'implementation-plan.md', 'roadmap.md', 'review.md'];

// The `Commit: <sha>` line of a verdict or evidence file header (before the
// first markdown heading): { sha, uncommitted } or null.
export function parseCommitLine(text) {
  const header = [];
  for (const line of String(text).split(/\r?\n/)) {
    if (/^#{1,6}\s/.test(line)) break;
    header.push(line);
  }
  const re = /^[ \t]*(?:[-*][ \t]+)?\**Commit[ \t]*:\**[ \t]*`?([0-9a-f]{7,40})\b(.*)$/i;
  for (const line of header) {
    const m = line.match(re);
    if (m) return { sha: m[1].toLowerCase(), uncommitted: /\(uncommitted changes\)/i.test(m[2]) };
  }
  return null;
}

// ---------------------------------------------------------------- the slice contract (design D-8, D-11)

const gitRead = (root, args) => execGit(['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const gitPasses = (root, args) => { try { gitRead(root, args); return true; } catch { return false; } };
// The paths a commit changes against its first parent (a root commit: against nothing).
const commitPaths = (root, sha) => (gitPasses(root, ['rev-parse', '--verify', '--quiet', `${sha}^1`])
  ? gitRead(root, ['diff', '--name-only', '-z', '--no-renames', `${sha}^1`, sha])
  : gitRead(root, ['diff-tree', '-r', '-z', '--root', '--name-only', '--no-commit-id', sha])).split('\0').filter(Boolean);

// The folders a later commit must not touch once the ADR review is written.
const reviewedPaths = (slice) => [`docs/design/${slice}/`, 'docs/adr/', 'docs/decisions/'];

// Why the ADR review of `slice`, written at commit `sha`, is behind `head`, or null: a commit after `sha` changes, against its
// first parent, a file under the slice's design folder or an ADR folder.
// A merge counts what it brought into the branch (its first-parent diff): a merge of the default branch that brings none
// of those files keeps the review current, and one that brings a file under an ADR folder (another change's new ADR) makes
// it stale, because a new ADR may conflict with the slice and the ADR reviewer must read it (project-phases-followups).
export function sliceReviewStale(root, sha, slice, head = 'HEAD') {
  const folders = reviewedPaths(slice);
  for (const c of gitRead(root, ['rev-list', `${sha}..${head}`]).split('\n').filter(Boolean)) {
    const file = commitPaths(root, c).find((f) => folders.some((d) => f.startsWith(d)));
    if (file) return `the ADR review is behind ${c.slice(0, 7)}, which changes ${file}`;
  }
  return null;
}

// The problems of the archived `devkit-project` folder `folder` (relative to `root`) at `head` against `base`: its records, the
// ADR verdict, the paths of the pull request and its roadmap. An empty list is a slice that meets the contract.
export function sliceProblems(root, folder, { base, head = 'HEAD' }) {
  const problems = [];
  const slice = basename(folder).replace(/^\d{4}-\d{2}-\d{2}-/, '');
  const results = {};
  for (const file of PROJECT_STAGE_FILES) {
    const stage = file.replace(/\.md$/, '');
    const path = join(root, folder, file);
    if (!existsSync(path)) { problems.push(`${file} is missing`); continue; }
    const h = parseStageHeader(readFileSync(path, 'utf8'));
    if (!h) { problems.push(`${file} has no stage header on its first line`); continue; }
    if (h.malformed) { problems.push(`${file} has a malformed stage header`); continue; }
    if (h.stage !== stage) { problems.push(`${file} opens with the header of stage ${h.stage}, not ${stage}`); continue; }
    results[stage] = h.result;
    const allowed = stage === 'review' ? ['passed'] : ['passed', 'not-applicable'];
    if (!allowed.includes(h.result)) problems.push(`${file} says result=${h.result}, not ${allowed.join(' or ')}`);
  }
  const verdictFile = join(root, folder, 'reviews', 'adr-reviewer.md');
  if (!existsSync(verdictFile)) problems.push('reviews/adr-reviewer.md is missing');
  else {
    const verdict = readValue(verdictFile, 'Verdict');
    if (verdict !== 'APPROVED' && verdict !== 'DECLINED') problems.push(`reviews/adr-reviewer.md: Verdict is ${verdict ?? 'missing'}, not APPROVED or DECLINED`);
    const recorded = parseCommitLine(readFileSync(verdictFile, 'utf8'));
    if (!recorded) problems.push('reviews/adr-reviewer.md has no Commit: line');
    else {
      const short = recorded.sha.slice(0, 7);
      let full = '';
      try { full = gitRead(root, ['rev-parse', '--verify', '--quiet', `${recorded.sha}^{commit}`]).trim(); } catch { /* unresolved */ }
      if (recorded.uncommitted) problems.push(`reviews/adr-reviewer.md: Commit ${short} was recorded with uncommitted changes`);
      else if (!full) problems.push(`reviews/adr-reviewer.md: Commit ${short} does not resolve to a commit`);
      else if (!gitPasses(root, ['merge-base', '--is-ancestor', full, head])) problems.push(`reviews/adr-reviewer.md: Commit ${short} is not an ancestor of ${head}`);
      else { const why = sliceReviewStale(root, full, slice, head); if (why) problems.push(why); }
    }
  }
  let paths = [];
  let mergeBase = null;
  try {
    mergeBase = gitRead(root, ['merge-base', base, head]).trim();
    paths = gitRead(root, ['diff', '--name-only', '-z', '--no-renames', `${base}...${head}`]).split('\0').filter(Boolean);
  } catch { problems.push(`${base} is not available to compare the slice with; fetch the full history`); }
  const allowedPaths = [...reviewedPaths(slice), `${folder}/`];
  for (const p of paths.filter((f) => f !== 'openspec/roadmap.md' && !allowedPaths.some((d) => f.startsWith(d)))) {
    problems.push(`${p} is outside the slice's files (${[...reviewedPaths(slice), folder, 'openspec/roadmap.md'].join(', ')})`);
  }
  if (paths.includes('openspec/roadmap.md')) {
    if (results.roadmap === 'not-applicable') problems.push('openspec/roadmap.md must stay as it was: roadmap.md of the slice is not applicable');
    else if (mergeBase) {
      let before = null;
      try { before = gitRead(root, ['show', `${mergeBase}:openspec/roadmap.md`]); } catch { /* absent at the base: anything goes */ }
      let after = null;
      try { after = gitRead(root, ['show', `${head}:openspec/roadmap.md`]); } catch { /* absent at the head: the slice deleted it */ }
      if (after === null) problems.push('openspec/roadmap.md may only be appended to by a slice: the slice deleted it');
      else if (before !== null && !after.startsWith(before)) problems.push('openspec/roadmap.md may only be appended to by a slice: an existing line changed');
    }
  }
  return problems;
}

// The archived folder of the slice a branch is for (the branch is named after the slice), as { id, folder } relative to
// `root`, when that folder is on `devkit-project`; else null.
export function archivedSliceOf(root, branch) {
  if (!branch || branch === 'main' || branch === 'master' || !/^[\w.-]+$/.test(branch)) return null;
  const dir = join(root, 'openspec', 'changes', 'archive');
  if (!existsSync(dir)) return null;
  const found = readdirSync(dir).filter((a) => a.replace(/^\d{4}-\d{2}-\d{2}-/, '') === branch && /^\d{4}-\d{2}-\d{2}-/.test(a)).sort();
  const name = found[found.length - 1];
  if (!name || changeSchemaAt(root, join(dir, name)) !== 'devkit-project') return null;
  return { id: branch, folder: `openspec/changes/archive/${name}` };
}

// The default branch's remote ref (`origin/<name>`), or null when none resolves.
function defaultRef(root) {
  const names = [];
  try { names.push(gitRead(root, ['symbolic-ref', '--short', '-q', 'refs/remotes/origin/HEAD']).trim()); } catch { /* no remote HEAD */ }
  names.push('origin/main', 'origin/master');
  return names.find((n) => n && gitPasses(root, ['rev-parse', '--verify', '--quiet', `${n}^{commit}`])) ?? null;
}

// The project's default schema: openspec/config.yaml `schema:`, else null.
export function projectSchema(root) {
  const f = join(root, 'openspec', 'config.yaml');
  if (!existsSync(f)) return null;
  return readFileSync(f, 'utf8').match(/^schema:\s*["']?([\w.-]+)/m)?.[1] ?? null;
}

// Has this project chosen devkit? Its openspec/config.yaml selects a devkit schema.
export function optedIn(root) { return DEVKIT_SCHEMAS.includes(projectSchema(root)); }

export function schemaFile(root, schema) {
  const dataHome = process.env.XDG_DATA_HOME || join(homedir(), '.local', 'share');
  for (const p of [
    join(root, 'openspec', 'schemas', schema, 'schema.yaml'),
    join(dataHome, 'openspec', 'schemas', schema, 'schema.yaml'),
  ]) if (existsSync(p)) return p;
  return null;
}

export function schemaHasArtifact(root, schema, id) {
  const f = schemaFile(root, schema);
  if (!f) return false;
  return new RegExp(`^\\s*-\\s*id:\\s*${id}\\s*$`, 'm').test(readFileSync(f, 'utf8'));
}

// ---------------------------------------------------------------- the flow a change follows (change-version-pin D-1 to D-3)

export class FlowUsageError extends Error {
  constructor(message) { super(message); this.name = 'FlowUsageError'; }
}

// The flow file reader lives here because the devkit-reviews job downloads this file; flow-check.mjs imports and re-exports it.
const SOURCES = ['folder', 'artifact', 'tasks', 'github'];
const PARTS = ['open', 'plan', 'build', 'after', 'delivery', 'close'];
const STAGE_KEYS = ['id', 'source', 'file', 'role', 'skills', 'helpers', 'part', 'title', 'shipped', 'owner',
  'ceiling', 'onFail', 'staleAfter', 'codeBound', 'appliesWhen', 'notAfter'];
const SETTING_PATH = /^[A-Za-z][\w-]*(\.[A-Za-z][\w-]*)*$/;
// The newest flow version this reader knows for each shipped script (jira-entry-followups D-3). A flow.json above it is refused with the
// update to make; a script outside this list (a project's own) has no ceiling. A change to a shipped flow.json raises its entry with the file.
export const FLOW_VERSIONS = Object.freeze({ devkit: 2, 'devkit-lite': 3, 'devkit-project': 1 });
const RELEASE_NUMBER = /^\d+\.\d+\.\d+$/;
export const FLOW_LANGS = ['en', 'pt-BR'];

// The script's declaration of its stages (design D-5): flow.json next to the schema's schema.yaml.
// null when the schema folder has none; a FlowUsageError when it is malformed.
export function readFlow(root, schema) {
  const sf = schema ? schemaFile(root, schema) : null;
  if (!sf) return null;
  const f = join(dirname(sf), 'flow.json');
  if (!existsSync(f)) return null;
  return readFlowFile(f, schema);
}

// The declaration in the flow.json at `f`, checked; `name` is what its error messages call it (a schema name or a path).
export function readFlowFile(f, name = f) {
  const bad = (why) => new FlowUsageError(`flow.json of ${name} is malformed: ${why}`);
  let flow;
  try { flow = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { throw bad(`not JSON (${e.message})`); }
  if (flow && typeof flow === 'object' && Number.isInteger(flow.version) && Object.hasOwn(FLOW_VERSIONS, flow.script) && flow.version > FLOW_VERSIONS[flow.script]) {
    const needs = typeof flow.readerRelease === 'string' && RELEASE_NUMBER.test(flow.readerRelease) ? `devkit-openspec ${flow.readerRelease} or later` : 'a later devkit-openspec';
    throw new FlowUsageError(`flow.json of ${name} is version ${flow.version} of the ${flow.script} flow, and this devkit-openspec reads that flow up to version ${FLOW_VERSIONS[flow.script]}: it needs ${needs}; update the plugin and restart the session`);
  }
  if (!flow || typeof flow !== 'object' || !Array.isArray(flow.stages) || flow.stages.length === 0) throw bad('no stages');
  if (!Number.isInteger(flow.version) || flow.version < 1) throw bad(`version ${flow.version} is not a whole number from 1`);
  if (!Number.isInteger(flow.ceilings?.default) || flow.ceilings.default < 1) throw bad('ceilings.default is not a positive integer');
  const index = new Map();
  flow.stages.forEach((s, i) => {
    if (!s || typeof s.id !== 'string' || !s.id) throw bad(`stage ${i + 1} has no id`);
    if (index.has(s.id)) throw bad(`duplicate stage id ${s.id}`);
    index.set(s.id, i);
    for (const k of Object.keys(s)) if (!STAGE_KEYS.includes(k)) throw bad(`stage ${s.id} has an unknown key ${k}`);
    if (!SOURCES.includes(s.source)) throw bad(`stage ${s.id} has an unknown source ${s.source}`);
    if (!PARTS.includes(s.part)) throw bad(`stage ${s.id} has an unknown part ${s.part}`);
    if (s.source === 'artifact' && typeof s.file !== 'string') throw bad(`stage ${s.id} has no file`);
    if (typeof s.role !== 'string' || !s.role) throw bad(`stage ${s.id} has no role`);
    for (const l of FLOW_LANGS) if (typeof s.title?.[l] !== 'string' || !s.title[l]) throw bad(`stage ${s.id} has no ${l} title`);
    if (s.ceiling !== undefined && s.ceiling !== 'owner' && !(Number.isInteger(s.ceiling) && s.ceiling >= 1)) {
      throw bad(`stage ${s.id} has a ceiling that is neither a whole number from 1 nor "owner": ${JSON.stringify(s.ceiling)}`);
    }
    if (s.appliesWhen !== undefined) {
      const w = s.appliesWhen;
      const keys = w && typeof w === 'object' && !Array.isArray(w) ? Object.keys(w) : [];
      const value = keys.length === 1 ? w[keys[0]] : undefined;
      const ok = (keys[0] === 'flag' && typeof value === 'string' && value !== '') || (keys[0] === 'setting' && typeof value === 'string' && SETTING_PATH.test(value));
      if (!ok) throw bad(`stage ${s.id} has an appliesWhen that is not exactly one of a flag or a dotted setting, each a non-empty string`);
    }
  });
  flow.stages.forEach((s, i) => {
    if (s.onFail !== undefined && !(index.has(s.onFail) && index.get(s.onFail) <= i)) {
      throw bad(`stage ${s.id} has an onFail that is unknown or later: ${s.onFail}`);
    }
    for (const a of s.staleAfter ?? []) {
      if (!(index.has(a) && index.get(a) < i)) throw bad(`stage ${s.id} has a staleAfter that is unknown or later: ${a}`);
    }
    if (s.notAfter !== undefined && !(index.has(s.notAfter) && index.get(s.notAfter) > i && flow.stages[index.get(s.notAfter)].source === 'artifact')) {
      throw bad(`stage ${s.id} has a notAfter that is not a later artifact stage: ${JSON.stringify(s.notAfter)}`);
    }
  });
  if (flow.readerRelease !== undefined && !(typeof flow.readerRelease === 'string' && RELEASE_NUMBER.test(flow.readerRelease))) {
    throw bad(`readerRelease ${JSON.stringify(flow.readerRelease)} is not a release number such as 1.2.3`);
  }
  return flow;
}

// The pin of the change whose folder is `dir`: the x-devkit-flow and x-devkit-version lines of its .openspec.yaml (D-1).
// { flow: number | null, devkit: string | null }; a flow that is not a whole number from 1 throws a FlowUsageError.
export function readPin(dir) {
  let text;
  try { text = readFileSync(join(dir, '.openspec.yaml'), 'utf8'); } catch { return { flow: null, devkit: null }; }
  const valueOf = (key) => {
    const m = new RegExp(`^${key}:(.*)$`, 'm').exec(text);
    if (!m) return null;
    const bare = m[1].replace(/\r$/, '').replace(/(^|\s)#.*$/, '').trim();
    return bare.replace(/^(["'])(.*)\1$/, '$2');
  };
  const flow = valueOf('x-devkit-flow');
  if (flow !== null && !/^[1-9][0-9]{0,5}$/.test(flow)) {
    throw new FlowUsageError(`${basename(dir)}'s .openspec.yaml has x-devkit-flow "${flow}", not a flow version (a whole number from 1)`);
  }
  return { flow: flow === null ? null : Number(flow), devkit: valueOf('x-devkit-version') || null };
}

// The flow the change in `dir` follows (D-3): the one its pin names (version 1 with no pin), from the installed flow.json when
// that is the version, else from the kept flows/<n>.json. flow is null for a script with no flow.json and no pin.
export function changeFlow(root, dir) {
  const schema = changeSchemaAt(root, dir);
  const pin = readPin(dir);
  const sf = schemaFile(root, schema);
  const folder = sf ? dirname(sf) : null;
  const installedFile = folder ? join(folder, 'flow.json') : null;
  const installed = installedFile && existsSync(installedFile) ? readFlowFile(installedFile, schema) : null;
  if (!installed && pin.flow === null) return { schema, flow: null, version: null, installed: null, pinned: false, devkit: pin.devkit };
  const want = pin.flow ?? 1;
  let flow = installed;
  if (installed?.version !== want) {
    const kept = folder ? join(folder, 'flows', `${want}.json`) : null;
    const rel = kept ? relative(root, kept) : '';
    const shown = kept ? (rel.startsWith('..') ? kept : rel) : `openspec/schemas/${schema}/flows/${want}.json`;
    if (!kept || !existsSync(kept)) {
      throw new FlowUsageError(`${basename(dir)} follows flow ${want} of the ${schema} script, and this checkout has no ${shown}: re-run /devkit setup with a devkit-openspec that ships it`);
    }
    flow = readFlowFile(kept, `${schema} flow ${want}`);
    if (flow.version !== want) throw new FlowUsageError(`${shown} declares version ${flow.version}, not ${want}`);
  }
  return { schema, flow, version: want, installed: installed?.version ?? null, pinned: pin.flow !== null, devkit: pin.devkit };
}

// Does the flow the change follows declare a stage `stageId`? With no flow declared, the installed schema.yaml answers, as before.
export function changeDeclares(root, dir, stageId) {
  const { flow, schema } = changeFlow(root, dir);
  return flow ? flow.stages.some((s) => s.id === stageId) : schemaHasArtifact(root, schema, stageId);
}

// changeDeclares for a reader that is not a hard gate (the code gate): a FlowUsageError
// (a malformed pin, a missing or wrong kept file, a malformed flow.json) falls back to the installed schema.yaml.
export function changeDeclaresOrInstalled(root, dir, stageId) {
  try { return changeDeclares(root, dir, stageId); } catch (e) {
    if (!(e instanceof FlowUsageError)) throw e;
    return schemaHasArtifact(root, changeSchemaAt(root, dir), stageId);
  }
}

// The short script's plan approval (lite-plan-approval D-0): the flow a change follows is the `devkit-lite` script's and declares an `approval`
// stage (flow version 3 on). Another script's flow with an approval and no readiness is not reached.
export function isLiteApprovalFlow(flow) {
  return flow?.script === 'devkit-lite' && flow.stages.some((s) => s.id === 'approval');
}

// isLiteApprovalFlow for a reader that holds the change's folder only; an unreadable flow reads as no approval stage (fail open, ADR 0011).
export function asksLiteApproval(root, dir) {
  try { return isLiteApprovalFlow(changeFlow(root, dir).flow); } catch (e) {
    if (!(e instanceof FlowUsageError)) throw e;
    return false;
  }
}

// The single value of a "Status:" / "Verdict:" line, upper-cased. A template
// line with the alternatives still in it ("APPROVED | BLOCKED") is not a value.
export function readValue(file, key) {
  return existsSync(file) ? valueIn(readFileSync(file, 'utf8'), key) : null;
}

// The same value read from a text (a file already read, or one GitHub answered); an empty text has none.
export function valueIn(text, key) {
  const re = new RegExp(`^\\s*[-*]?\\s*\\**${key}\\**\\s*:\\s*\\**\\s*(.+?)\\s*\\**\\s*$`, 'im');
  const m = String(text ?? '').match(re);
  if (!m) return null;
  const v = m[1].replace(/[`*]/g, '').trim();
  if (v.includes('|')) return null;
  return v.split(/\s+/)[0].replace(/[.,;:]$/, '').toUpperCase();
}

export function changeDir(root, name) { return join(root, 'openspec', 'changes', name); }

// Consensus from reviews/<reviewer>.md, each written by that reviewer.
export function reviewConsensus(dir) {
  const rdir = join(dir, 'reviews');
  const found = existsSync(rdir) ? readdirSync(rdir).filter((f) => f.endsWith('.md')) : [];
  const verdicts = Object.fromEntries(found.map((f) => [basename(f, '.md'), readValue(join(rdir, f), 'Verdict')]));
  const missing = REQUIRED_REVIEWERS.filter((r) => !(r in verdicts));
  // "declined" = no surface for that reviewer (e.g. security on a docs diff): non-blocking.
  const notApproved = Object.entries(verdicts).filter(([, v]) => v !== 'APPROVED' && v !== 'DECLINED')
    .map(([r, v]) => `${r}: ${v ? v.toLowerCase() : 'no verdict line'}`);
  return { ok: missing.length === 0 && notApproved.length === 0, missing, notApproved, verdicts };
}

function evidenceOk(dir) {
  const ev = join(dir, 'evidence.md');
  return existsSync(ev) && readFileSync(ev, 'utf8').trim().length >= 20;
}

// ---------------------------------------------------------------- paths

// What a path is, relative to the active change.
export function classify(root, change, file) {
  const abs = isAbsolute(file) ? file : resolve(root, file);
  const rel = relative(root, abs);
  if (rel.startsWith('..') || isAbsolute(rel)) return { kind: 'outside' };
  const parts = rel.split(sep);
  if (parts[0] === '.claude') return { kind: 'exempt' };
  if (parts[0] !== 'openspec') return { kind: 'code' };
  // approval.md is main-session only wherever it sits: any change's folder, whatever the active change is.
  if (parts[1] === 'changes' && parts.length === 4 && parts[3] === 'approval.md') return { kind: 'gate', owner: '' };
  // The owner's standing answers are the owner's file: the main session of a typed session, never a tick's session or an agent (helper-conductor D-8).
  if (parts.length === 2 && parts[1] === 'standing-answers.md') return { kind: 'gate', owner: '', standing: true };
  // The answer to a request (`requests/<n>-<gate>.answer.md`) is main-session only the same way, and a tick's session writes it only for a delegated gate (D-17).
  const answer = parts[1] === 'changes' && parts.length === 5 && parts[3] === 'requests' ? /^\d+-([\w-]+)\.answer\.md$/.exec(parts[4]) : null;
  if (answer) return { kind: 'gate', owner: '', answer: { change: parts[2], gate: answer[1] } };
  // declared.json, the record of the declared steps, is main-session only the same way (coordinator-loop-fixes D-1).
  if (parts[1] === 'changes' && parts.length === 4 && parts[3] === 'declared.json') return { kind: 'gate', owner: '' };
  // An archived slice's ADR verdict file belongs to its reviewer, wherever the active change is (as approval.md above).
  const archivedVerdict = parts[1] === 'changes' && parts[2] === 'archive' && parts.length === 6 && parts[4] === 'reviews'
    ? /^([\w-]+)\.md$/.exec(parts[5]) : null;
  if (archivedVerdict) return { kind: 'gate', owner: archivedVerdict[1], archived: true };
  if (!change || parts[1] !== 'changes' || parts[2] !== change) return { kind: 'planning' };
  const inner = parts.slice(3).join('/');
  if (inner === 'readiness.md') return { kind: 'gate', owner: 'plan-readiness-reviewer' };
  if (inner === 'evidence.md') return { kind: 'gate', owner: 'pr-verifier' };
  if (inner === 'approval.md') return { kind: 'gate', owner: '' }; // the main session only
  const rv = inner.match(/^reviews\/(?:resolution\/)?([\w-]+)\.md$/); // reviews/resolution/<name>.md is <name>'s too (delivery-models D-8)
  if (rv) return { kind: 'gate', owner: rv[1] };
  if (inner.startsWith('reviews/')) return { kind: 'gate', owner: '(a reviewer, as reviews/<its-name>.md)' };
  return { kind: 'planning' };
}

// True when `file` is under the change's proof/ folder, where pr-verifier writes the output of the runs it records (coordinator-loop-fixes D-8).
export function inProofFolder(root, change, file) {
  if (!change) return false;
  const rel = relative(join(root, 'openspec', 'changes', change, 'proof'), isAbsolute(file) ? file : resolve(root, file));
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel);
}

// A decision record: a Markdown file in a folder named adr, adrs or decisions, in any letter case (design stage-roles D-6).
export function isDecisionRecord(rel) {
  const parts = rel.split(/[\\/]/);
  const name = parts.pop() ?? '';
  return /\.md$/i.test(name) && parts.some((d) => /^(adr|adrs|decisions)$/i.test(d));
}

// A test file: a folder named test, tests, __tests__, e2e, spec, specs, cypress or playwright, or a file name in a test form.
export function isTestFile(rel) {
  const parts = rel.split(/[\\/]/);
  const name = parts.pop() ?? '';
  return parts.some((d) => /^(tests?|__tests__|e2e|specs?|cypress|playwright)$/i.test(d)) || /^test_|_test\.[^.]+$|[._-](test|spec|e2e|cy)\.[^.]+$/i.test(name);
}

// True in a CompozyOS session: a seat of a run sees its own session id (compozy-driver D-11, probe P-1).
export const compozySession = (env) => String(env?.COMPOZY_SESSION_ID ?? '') !== '';

// Why `actor` may not write what `c` classifies (`rel`: its path under `root`, or a phrase for files the guard cannot name) now, or null.
function violationFor(root, ch, actor, c, rel) {
  if (c.kind === 'outside' || c.kind === 'exempt') return null;
  const who = actor || 'the main session';
  if (c.kind === 'gate' && c.owner === '' && compozySession(process.env)) {
    return 'in a CompozyOS session approval.md is written only by the kit\'s record step, from the owner\'s answer';
  }
  if (c.kind === 'gate' && c.owner === '') {
    if (actor === '') return null;
    const how = basename(rel) === 'declared.json' ? 'through change-loop.mjs declare' : 'from the owner\'s own message';
    return `${rel} is written only by the main session, ${how}; not by ${who}`;
  }
  if (c.kind === 'gate') {
    return actor === c.owner ? null
      : `${rel} is written only by the ${c.owner} agent, not by ${who}. Dispatch it with the Agent tool (subagent_type devkit-core:${c.owner}).`;
  }
  if (actor === 'pr-verifier' && inProofFolder(root, ch.name, rel)) return null;
  if (actor === 'pr-verifier') {
    return `pr-verifier writes only evidence.md and the output of the runs it records under openspec/changes/${ch.name}/proof/, not ${rel}.`;
  }
  if (REVIEWERS.includes(actor) || actor === 'plan-readiness-reviewer') {
    return `${who} only writes its own verdict file, not ${rel}.`;
  }
  if (c.kind !== 'code') return null;
  if (actor === 'adr-author') {
    return isDecisionRecord(rel) ? null : `adr-author writes only the project's decision records (a Markdown file in a folder named adr, adrs or decisions), not ${rel}.`;
  }
  const schema = changeSchema(root, ch.name);
  if (!changeDeclaresOrInstalled(root, changeDir(root, ch.name), 'readiness')) return liteApprovalViolation(root, ch.name); // devkit-lite and friends; a hook never blocks on an unreadable pin (ADR 0011)
  const status = readValue(join(changeDir(root, ch.name), 'readiness.md'), 'Status');
  if (status !== 'APPROVED') {
    return `change "${ch.name}" has no approved readiness (Status: ${status || 'missing'}). Product code stays closed until the plan-readiness-reviewer agent writes "- Status: APPROVED" in openspec/changes/${ch.name}/readiness.md. Run: openspec status --change ${ch.name}`;
  }
  if (actor === 'e2e-tester') {
    return isTestFile(rel) ? null : `e2e-tester writes only test files, not ${rel}. Product code is written by the tdd-implementer agent.`;
  }
  if (actor !== 'tdd-implementer') {
    return `in schema ${schema}, product code is written by the tdd-implementer agent, one phase at a time. Dispatch it with the Agent tool (subagent_type devkit-core:tdd-implementer).`;
  }
  return null;
}

// The short script's plan approval (lite-plan-approval D-8): on a change that follows flow version 3 of `devkit-lite`, product code is closed to the main
// session and every agent until approval.md says "- Status: APPROVED"; the digest is the loop's and the checkers' to read. Any other change reads null.
function liteApprovalViolation(root, name) {
  if (!asksLiteApproval(root, changeDir(root, name))) return null;
  const status = readValue(join(changeDir(root, name), 'approval.md'), 'Status');
  if (status === 'APPROVED') return null;
  return `change "${name}" has no recorded plan approval (Status: ${status || 'missing'}). Product code stays closed until the owner's approval is recorded in openspec/changes/${name}/approval.md. Run: openspec status --change ${name}`;
}

// A checkout with no active change (an app-made worktree beside the change's own) asks its sibling worktrees: product code stays closed there while a sibling's single
// `devkit-lite` change on flow 3 has no approved approval.md. The approval is read by `liteApprovalViolation`, the reader above; `c` is the classification of the target
// (`rel`: its path under `root`). A listing that fails, a sibling with no change or with several, and any path but `code` read null; the ADR author's records stay open as in a change.
// A checkout on the `chore/archive-<id>` branch of its own archived change is not held by another change's plan.
export function siblingApprovalViolation(root, c, actor, rel) {
  if (c.kind !== 'code') return null;
  if (actor === 'adr-author' && isDecisionRecord(rel)) return null;
  const archiving = archiveBranchChange(root, gitBranch(root));
  if (archiving !== null && archivedIds(root).includes(archiving)) return null;
  const real = (p) => { try { return realpathSync(p); } catch { return p; } };
  let listing;
  try { listing = execGit(['-C', root, 'worktree', 'list', '--porcelain'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; }
  for (const block of listing.split(/\n\s*\n/)) {
    const lines = block.split('\n');
    const path = lines.find((l) => l.startsWith('worktree '))?.slice('worktree '.length);
    if (!path || lines.some((l) => l === 'bare' || l.startsWith('prunable'))) continue;
    if (real(path) === real(root) || !existsSync(join(path, 'openspec', 'changes'))) continue;
    try {
      const ch = resolveChange(path, {}, gitBranch(path));
      if (!ch || ch.ambiguous) continue;
      const why = liteApprovalViolation(path, ch.name);
      if (why) return `${why} The change is in the sibling worktree ${path}. Judged: ${rel}.`;
    } catch { /* a sibling the guard cannot read is no sibling (ADR 0011) */ }
  }
  return null;
}

// Why `actor` may not write `file` now, or null.
function writeViolation(root, ch, actor, file) {
  return violationFor(root, ch, actor, classify(root, ch.name, file), relative(root, resolve(root, file)));
}

// ---------------------------------------------------------------- bash

// The command with heredoc bodies removed and its quotes kept, so text being written to a file is not mistaken for a command
// while a quoted path still is seen.
export function withoutHeredocs(cmd) {
  let out = '';
  const lines = cmd.split('\n');
  for (let i = 0; i < lines.length; i++) {
    out += lines[i] + '\n';
    const hd = [...lines[i].matchAll(/<<-?\s*(['"]?)([\w.-]+)\1/g)].map((m) => m[2]);
    for (const tag of hd) {
      while (i + 1 < lines.length && lines[i + 1].trim() !== tag) i++;
      i++; // the terminator line
    }
  }
  return out;
}

// The command with heredoc bodies and quoted strings removed, so text being
// written to a file is not mistaken for a command.
export function sanitize(cmd) {
  return withoutHeredocs(cmd).replace(/'[^']*'/g, "''").replace(/"(?:[^"\\]|\\.)*"/g, '""');
}

// Why `actor` may not run the command `cmd` for `change-loop.mjs declare`, or null: the steps it records are the main session's
// (coordinator-loop-fixes D-1), so a subagent's call is refused, wherever it runs. The quotes are kept, so a quoted plugin path is seen;
// node's option words before the script (`--no-warnings`, `--`) are skipped.
const DECLARE_CALL = /\bnode(?:\s+-[^\s;&|]*)*\s+(?:"[^"\n]*change-loop\.mjs"|'[^'\n]*change-loop\.mjs'|[^\s;&|]*change-loop\.mjs)\s+declare\b/;
export function declareViolation(cmd, actor) {
  if (actor === '') return null;
  if (!DECLARE_CALL.test(withoutHeredocs(cmd))) return null;
  return `change-loop.mjs declare is run only by the main session (a review round from the owner's own typed message, a red gate from its own gate run); not by ${actor}`;
}

// The command's segments (split on `&&`, `||`, `;` and newlines, quoted text
// and heredoc bodies removed) as { text, dir }, where `dir` is the directory the
// segment runs in: `cwd`, moved by any `cd <dir>` before it. `cd` segments
// themselves are not yielded. Without `cwd`, `dir` is undefined.
// `clean` (default `sanitize`) gives the text that is split; `stagedMarkerViolation` passes `plainQuotesKept`.
export function commandSegments(cmd, cwd, clean = sanitize) {
  const out = [];
  let dir = cwd;
  for (const seg of clean(cmd).split(/&&|\|\||[;\n]/)) {
    const text = seg.trim();
    const cdm = text.match(/^cd\s+([^\s|<>()]+)\s*$/);
    if (cdm) { if (dir) dir = resolve(dir, cdm[1].replace(/^~(?=\/|$)/, homedir())); continue; }
    if (text) out.push({ text, dir });
  }
  return out;
}

// A `#` starts a comment when it starts a word: at the start of the text, or after white space or one of `;&|()`.
const COMMENT_START = /(^|[\s;&|()])#/;

// `line` cut before its comment, the separator that precedes the `#` kept.
function beforeComment(line) {
  const found = COMMENT_START.exec(line);
  return found ? line.slice(0, found.index + found[0].length - 1) : line;
}

const withoutComments = (text) => text.split('\n').map(beforeComment).join('\n');

// Each `\` that ends a line joins it to the next one, except on a line that holds a comment: a comment does not continue.
function joinContinued(text) {
  return text.replace(/^(.*)\\\r?\n/gm, (whole, line) => (beforeComment(line) === line ? `${line} ` : whole));
}

// A command's own words: a redirection and its target are no word, and the words end at an unescaped `|` or `&` and at a comment.
function destinationWords(text) {
  return beforeComment(text.replace(REDIRECTION, ' ').split(/(?<!\\)[|&]/)[0]).split(/\s+/).filter(Boolean);
}

// Paths a command writes to (redirections, tee, sed -i, cp/mv/install/touch/
// truncate destinations), resolved against `cwd` and any `cd <dir>` earlier in
// the command. Returns absolute paths when `cwd` is given.
export function bashWrites(cmd, cwd) {
  const targets = [];
  for (const { text, dir } of commandSegments(cmd, cwd, (c) => joinContinued(sanitize(c)))) {
    const at = (t) => (dir ? resolve(dir, t) : t);
    for (const m of text.matchAll(/(?:^|[^<>&\d])\d?>>?\s*([^\s;&|<>()]+)/g)) targets.push(at(m[1]));
    for (const m of text.matchAll(/\btee\s+(?:-a\s+)?([^\s;&|<>()]+)/g)) targets.push(at(m[1]));
    const words = destinationWords(text);
    const c = words[0];
    const inPlace = (c === 'sed' || c === 'perl') && words.some((w) => /^-[a-zA-Z]*i/.test(w));
    if ((inPlace || ['cp', 'mv', 'install', 'touch', 'truncate'].includes(c)) && words.length > 1) {
      targets.push(at(words[words.length - 1]));
    }
  }
  // A target built from a variable or a quoted string can't be resolved from
  // the command text: skip it (CI is the backstop) rather than guess.
  return targets.filter((t) => {
    if (/[$`]|''|""/.test(t)) return false;
    const base = t.split('/').pop();
    return t && !t.startsWith('/dev/') && !/^['"]{2}$/.test(base) && !/^&\d$/.test(base) && !base.startsWith('-');
  });
}

// ---------------------------------------------------------------- patch (loop-place-and-evidence-followups D-6)

// Short options of patch that take a value, and long ones that take a value (the next word when written without "=").
const PATCH_SHORT_VALUE = new Set(['p', 'i', 'd', 'o', 'r', 'B', 'Y', 'z', 'V', 'D', 'F', 'g', 'x']);
const PATCH_LONG_VALUE = new Map([
  ['strip', 'p'], ['input', 'i'], ['directory', 'd'], ['output', 'o'], ['reject-file', 'r'],
  ['prefix', '-'], ['basename-prefix', '-'], ['suffix', '-'], ['version-control', '-'], ['ifdef', '-'], ['fuzz', '-'],
  ['get', '-'], ['reject-format', '-'], ['read-only', '-'], ['debug', '-'],
]);
const UNRESOLVABLE = /[$`]|''|""|<\(/;

// The names a diff gives its files: unified and context headers (paired, so a removed line "-- x" is no header) and git's
// rename and copy lines. Returns { names } or { why }.
function diffNames(text) {
  const lines = text.split('\n');
  const names = [];
  const unquote = (rest) => {
    if (!rest.startsWith('"')) return rest.split('\t')[0].trimEnd();
    let out = '';
    for (let i = 1; i < rest.length && rest[i] !== '"'; i++) {
      if (rest[i] !== '\\') { out += rest[i]; continue; }
      const e = { '"': '"', '\\': '\\', t: '\t', n: '\n' }[rest[++i]];
      if (e === undefined) return null;
      out += e;
    }
    return out;
  };
  const take = (rest) => {
    const n = unquote(rest);
    if (n === null) return false;
    if (n !== '' && n !== '/dev/null') names.push(n);
    return true;
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const next = lines[i + 1] ?? '';
    let ok = true;
    if (l.startsWith('--- ') && next.startsWith('+++ ') && !/^--- \d/.test(l)) { ok = take(l.slice(4)) && take(next.slice(4)); i++; }
    else if (l.startsWith('*** ') && next.startsWith('--- ') && !/^\*\*\* \d/.test(l)) { ok = take(l.slice(4)) && take(next.slice(4)); i++; }
    else { const m = /^(?:rename|copy) (?:from|to) (.*)$/.exec(l); if (m) ok = take(m[1]); }
    if (!ok) return { why: 'a name in it holds an escape the guard cannot read' };
  }
  return { names };
}

// The files each `patch` call of `cmd` writes: [{ dir, targets: [absolute paths], unreadable: null | why }]. The files come from the
// diff the call reads (the one disk read), so unlike bashWrites this is not a pure function of the text. A call whose files
// cannot be known says why in `unreadable`. Calls through xargs, env, sudo or command are not seen (as with sed -i).
export function patchWrites(cmd, cwd) {
  const calls = [];
  for (const { text, dir } of commandSegments(cmd, cwd)) {
    text.split('|').forEach((part, at) => {
      const redirect = /(?<![<\d])<(?![<(])\s*([^\s;&|<>()]+)/g;
      const inputs = [...part.matchAll(redirect)].map((m) => m[1]);
      const words = part.replace(redirect, ' ').replace(/<<-?\s*\S*/g, ' ').replace(/\d?>>?&?\s*[^\s;&|<>()]+/g, ' ').split(/\s+/).filter(Boolean);
      while (words.length && /^\w+=/.test(words[0])) words.shift();
      if (!words.length || !/^g?patch$/.test(basename(words[0]))) return;
      const base = dir ?? process.cwd();
      let strip = null;
      let input = inputs[0] ?? null;
      let into = null;
      const extra = [];
      const operands = [];
      const named = [...inputs]; // every word that names a file or a folder
      const set = (opt, v) => {
        if (opt === 'p') strip = v;
        else if (opt === 'i') { input = v; named.push(v); }
        else if (opt === 'd') { into = v; named.push(v); }
        else if (opt === 'o' || opt === 'r') { extra.push(v); named.push(v); }
      };
      for (let i = 1; i < words.length; i++) {
        const w = words[i];
        if (w === '--') { operands.push(...words.slice(i + 1)); break; }
        if (w.startsWith('--')) {
          const [name, ...eq] = w.slice(2).split('=');
          const opt = PATCH_LONG_VALUE.get(name);
          if (opt !== undefined) set(opt, eq.length ? eq.join('=') : (words[++i] ?? ''));
        } else if (w.startsWith('-') && w.length > 1) {
          for (let k = 1; k < w.length; k++) {
            if (!PATCH_SHORT_VALUE.has(w[k])) continue;
            set(w[k], w.slice(k + 1) || (words[++i] ?? ''));
            break;
          }
        } else operands.push(w);
      }
      const operand = operands[0] ?? null;
      if (operands[1] !== undefined && input === null) { input = operands[1]; named.push(input); }
      if (operand !== null) named.push(operand);
      const entry = { dir: base, targets: [], unreadable: null };
      calls.push(entry);
      const bad = named.find((w) => UNRESOLVABLE.test(w));
      if (bad !== undefined) { entry.unreadable = `the path ${bad} holds a variable or a quote`; return; }
      const aim = (n) => resolve(base, ...(into === null ? [] : [into]), n);
      for (const x of extra) entry.targets.push(aim(x));
      if (operand !== null) { entry.targets.push(aim(operand)); return; }
      if (input === null) {
        entry.unreadable = part.includes('<<') ? 'its diff comes from a here-document'
          : at > 0 ? 'its diff comes from a pipe' : 'its diff comes from standard input';
        return;
      }
      let diff;
      try { diff = readFileSync(resolve(base, input), 'utf8'); } catch (e) { entry.unreadable = `${input} cannot be read (${e.code ?? 'error'})`; return; }
      const read = diffNames(diff);
      if (read.why) { entry.unreadable = `${input}: ${read.why}`; return; }
      if (!read.names.length) { entry.unreadable = `${input} names no file`; return; }
      for (const n of read.names) {
        const cut = (k) => { const segs = n.split('/').filter(Boolean); return segs.length > k ? segs.slice(k).join('/') : segs[segs.length - 1]; };
        // With no -p, GNU and BSD patch differ: every reading is judged.
        const readings = strip === null ? [n, cut(1), cut(Infinity)] : [Number(strip) === 0 ? n : cut(Number(strip))];
        for (const r of readings) entry.targets.push(aim(r));
      }
      entry.targets = [...new Set(entry.targets)];
    });
  }
  return calls;
}

const GIT_RULES = [
  [/\bgit\s+push\b[^\n;&|]*\s(--force(?!-with-lease)\b|-f\b)/, 'force push (use --force-with-lease on your own branch)'],
  [/\s--no-verify\b/, '--no-verify skips the project hooks'],
  [/\bgit\s+reset\s+[^\n;&|]*--hard\b/, 'git reset --hard discards work'],
  [/\bgit\s+clean\s+[^\n;&|]*-[a-z]*f/, 'git clean -f deletes untracked files'],
  [/\bgit\s+branch\s+[^\n;&|]*-D\b/, 'git branch -D deletes an unmerged branch'],
  [/\bgit\s+(checkout|restore)\s+(--\s+)?\.(\s|$)/, 'discarding every change in the tree'],
  [/\bgit\s+add\s+(-A\b|--all\b|\.(\s|$))/, 'stage files by name, not all at once'],
  [/\bgh\s+pr\s+merge\b[^\n;&|]*--admin\b/, 'gh pr merge --admin bypasses branch protection'],
];

export function gitViolation(cmd) {
  const s = sanitize(cmd);
  for (const [re, why] of GIT_RULES) if (re.test(s)) return why;
  return null;
}

// A git word that names the test branch: `src:dst` cut to `src`, a trailing `~n`, `^n` or `@{...}` cut, then the branch, its
// full ref or the same through one of the remotes (delivery-models D-6 rule 4).
function namesTestBranch(word, test, remotes) {
  const ref = word.split(':')[0].replace(/(?:~\d*|\^\d*|@\{[^}]*\})+$/, '');
  return ref === test || ref === `refs/heads/${test}` || remotes.some((r) => ref === `${r}/${test}` || ref === `refs/remotes/${r}/${test}`);
}

const gitOut = (dir, args) => {
  try { return execGit(['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; }
};

// The task branch never receives the test branch (delivery-models D-6): `git merge`, `rebase` or `pull` that names the test
// branch, run on a branch that is neither the test branch nor a support branch (`<…>-<test>`), in a `two-prs` project. A
// reason, or null: anything the rule cannot read (a settings problem, no git, a quoted ref) is allowed.
export function testBranchViolation(cmd, cwd) {
  for (const { text, dir } of commandSegments(cmd, cwd)) {
    const m = /^(?:\w+=\S*\s+)*git\s+((?:-C\s+\S+\s+)*)(merge|rebase|pull)(?:\s+(.*))?$/.exec(text);
    if (!m) continue;
    let at = dir ?? process.cwd();
    for (const c of m[1].matchAll(/-C\s+(\S+)/g)) at = resolve(at, c[1].replace(/^~(?=\/|$)/, homedir()));
    const root = findRoot(at);
    if (!root || !optedIn(root)) continue;
    const { model, testBranch, problems } = readDeliverySettings(root);
    if (model !== 'two-prs' || problems.length) continue;
    const branch = gitOut(at, ['symbolic-ref', '--short', '-q', 'HEAD']);
    if (!branch || branch === testBranch || branch.endsWith(`-${testBranch}`)) continue;
    const remotes = gitOut(at, ['remote']).split('\n').filter(Boolean);
    const words = (m[3] ?? '').split(/\s+/).filter(Boolean);
    const bare = m[2] === 'pull' && !words.some((w) => !w.startsWith('-'));
    const named = bare
      ? remotes.some((r) => gitOut(at, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']) === `${r}/${testBranch}`)
      : words.some((w) => namesTestBranch(w, testBranch, remotes));
    if (named) return `the task branch never receives ${testBranch}: merge ${testBranch} into the support branch ${branch}-${testBranch} instead (the flow creates it when the pull request to ${testBranch} has a conflict)`;
  }
  return null;
}

// A refusal marker of the working tree (ADR 0055 decision 1: "It never stages that file") is never committed. A command holding a
// `git commit` is refused when a commit's index holds a path under `.claude/devkit-refused/` (staged by an earlier call), when one of
// its `git add` or `git commit` segments names such a path, that folder or `.claude` (staged by the command itself), or when a
// `git commit -a` would take a tracked one. Each segment is read in its own directory (a `cd`, a `-C`), in an opted-in project;
// anything the rule cannot read (no git, no directory, a failing git call, a variable, a glob, quoted text other than a plain
// quoted token) is allowed.
export const REFUSED_MARKERS = '.claude/devkit-refused/';
// A token wholly wrapped in matching quotes whose content holds no `$`, backtick, glob character (`*?[`), whitespace, quote,
// backslash or shell operator character: `".claude"` and `'.claude/devkit-refused/<sha>'` read as their content.
const PLAIN_QUOTED = /(?<=^|\s)(?:'([^'"\s$`*?[\\;&|<>()]*)'|"([^'"\s$`*?[\\;&|<>()]*)")(?=\s|$|[;&|])/gm;
// The command as `sanitize` gives it (here-document bodies removed, quoted text blanked), except that each plain quoted token is
// kept as its content. Only `stagedMarkerViolation` reads it, through `commandSegments`'s third parameter.
export function plainQuotesKept(cmd) {
  return withoutHeredocs(cmd).replace(PLAIN_QUOTED, (_, single, double) => single ?? double)
    .replace(/'[^']*'/g, "''").replace(/"(?:[^"\\]|\\.)*"/g, '""');
}
const MARKER_CALL = /^(?:\w+=\S*\s+)*git\s+((?:-[Cc]\s+\S+\s+)*)(add|commit)(?:\s+(.*))?$/;
// The options whose value is the next word: the long ones of each verb, and `git commit`'s short letters; a letter of
// `OPTIONAL_VALUE` takes the rest of its word and never the next one.
const VALUE_LONG = {
  add: ['--pathspec-from-file'],
  commit: ['--message', '--file', '--reuse-message', '--reedit-message', '--template', '--author', '--date', '--fixup', '--squash', '--cleanup', '--trailer', '--pathspec-from-file'],
};
const VALUE_SHORT = 'mFCct';
const OPTIONAL_VALUE = 'Su';
// The pathspecs among a `git add` or `git commit` segment's words (every word after `--`; before it, every word that is no option
// and no option's value), and whether a commit takes every tracked file (`-a`, `--all`, or `a` in a folded `-am`).
function markerCallWords(verb, words) {
  const paths = [];
  let all = false;
  let skip = false;
  let ended = false;
  for (const w of words) {
    if (skip) { skip = false; continue; }
    if (ended || !w.startsWith('-')) { paths.push(w); continue; }
    if (w === '--') { ended = true; continue; }
    if (w.startsWith('--')) {
      if (verb === 'commit' && w === '--all') all = true;
      if (VALUE_LONG[verb].includes(w)) skip = true;
      continue;
    }
    if (verb !== 'commit') continue;
    for (let i = 1; i < w.length; i += 1) {
      if (OPTIONAL_VALUE.includes(w[i])) break;
      if (VALUE_SHORT.includes(w[i])) { skip = i === w.length - 1; break; }
      if (w[i] === 'a') all = true;
    }
  }
  return { paths, all };
}
// A path, relative to the repository's top, that stages a marker: `.claude`, `.claude/devkit-refused` or a path under it.
const takesMarker = (rel) => rel === '.claude' || rel === '.claude/devkit-refused' || rel.startsWith(REFUSED_MARKERS);
export function stagedMarkerViolation(cmd, cwd) {
  const calls = [];
  for (const { text, dir } of commandSegments(cmd, cwd, plainQuotesKept)) {
    const m = MARKER_CALL.exec(text);
    if (!m) continue;
    let at = dir ?? process.cwd();
    for (const c of m[1].matchAll(/-C\s+(\S+)/g)) at = resolve(at, c[1].replace(/^~(?=\/|$)/, homedir()));
    const root = findRoot(at);
    if (!root || !optedIn(root)) continue;
    calls.push({ verb: m[2], at, ...markerCallWords(m[2], (m[3] ?? '').split(/\s+/).filter(Boolean)) });
  }
  const commits = calls.filter((c) => c.verb === 'commit');
  if (!commits.length) return null;
  const rule = `a path under ${REFUSED_MARKERS} is never committed (ADR 0055)`;
  for (const c of commits) {
    const staged = gitOut(c.at, ['diff', '--cached', '--name-only']).split('\n').filter((p) => p.startsWith(REFUSED_MARKERS));
    if (staged.length) return `a refusal marker is staged: ${staged.join(', ')}; ${rule}: unstage it with git restore --staged -- <path>`;
  }
  const named = [];
  for (const c of calls) {
    const top = c.paths.length ? gitOut(c.at, ['rev-parse', '--show-toplevel']) : '';
    if (!top) continue;
    for (const p of c.paths) {
      const rel = relative(realpathSync(top), resolve(realpathSync(c.at), p)).split(sep).join('/');
      if (takesMarker(rel) && !named.includes(p)) named.push(p);
    }
  }
  if (named.length) return `a refusal marker is staged by this command: ${named.join(', ')}; ${rule}: stage the files to commit by name, outside ${REFUSED_MARKERS}`;
  for (const c of commits) {
    const top = c.all ? gitOut(c.at, ['rev-parse', '--show-toplevel']) : '';
    const tracked = top ? gitOut(top, ['ls-files', '--', REFUSED_MARKERS]).split('\n').filter(Boolean) : [];
    if (tracked.length) return `a refusal marker is staged by git commit -a: ${tracked.join(', ')}; ${rule}: name the files to commit instead of -a`;
  }
  return null;
}

// The conducted train's own pull request (D-39). The head of a `gh pr create` segment: the value of `--head`, `--head=` or `-H` (cut after an `<owner>:` prefix), else `branch`;
// a head the sanitizer blanked reads as ''.
function prHead(text, branch) {
  const words = text.split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const value = w === '--head' || w === '-H' ? (words[i + 1] ?? '') : w.startsWith('--head=') ? w.slice(7) : null;
    if (value !== null) return value.replace(/^[^:\/]*:/, '');
  }
  return branch;
}

// A `gh pr merge` call, which may name its repository before `merge`, and its options that take the next word. Every group of
// the pattern is non-capturing.
const REPO_OPT = String.raw`(?:-R(?:=|\s+)?|--repo(?:=|\s+))[^\s;&|<>()]+`;
const PR_MERGE = new RegExp(String.raw`\bgh(?:\s+${REPO_OPT})*\s+pr(?:\s+${REPO_OPT})*\s+merge(?=\s|$)`);
const MERGE_VALUE_OPTIONS = new Set(['--body', '-b', '--body-file', '-F', '--subject', '-t', '--author-email', '-A', '--match-head-commit', '--repo', '-R']);
// A redirection with its target: `2>&1`, `> file`, `&>file`, `>|file`, `< file`.
const REDIRECTION = /(?:(?<!\S)\d+|&)?(?:>>|>\||>&|<<<|<<|<&|<>|>|<)\s*[^\s|&<>()]*/g;

// `text` with each `$( ... )` group as the word part `$`; an unclosed one takes the rest.
function substitutionsAsWords(text) {
  let out = '';
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (depth === 0 && text.startsWith('$(', i)) { out += '$'; depth = 1; i++; }
    else if (depth === 0) out += text[i];
    else if (text[i] === '(') depth++;
    else if (text[i] === ')') depth--;
  }
  return out;
}

// The merge command's own words in the text after `gh pr merge`: a substitution is one unreadable word, a redirection is no word,
// and the command ends before a pipe, `&`, `)` or a comment.
function ownWords(text) {
  const words = substitutionsAsWords(text.replace(/`[^`]*`/g, (group) => group.replace(/[\s|&<>()#]+/g, '_')))
    .replace(REDIRECTION, ' ').split(/[|&)]/)[0].split(/\s+/).filter(Boolean);
  const comment = words.findIndex((word) => word.startsWith('#'));
  return comment === -1 ? words : words.slice(0, comment);
}

// One word of the merge command as [name, attached value or null]. A group of short flags is read as `gh` reads it: the first
// letter that takes a value takes the rest of the word (`-Ro/r`, `-R=o/r`), else the next word, and `=` gives the flag before it the rest.
function optionOf(word) {
  if (word.startsWith('--')) return /^(--[^=]+)=(.*)$/.exec(word)?.slice(1) ?? [word, null];
  if (word.startsWith('-')) {
    for (let at = 1; at < word.length; at++) {
      const name = `-${word[at]}`;
      const rest = word.slice(at + 1);
      if (MERGE_VALUE_OPTIONS.has(name)) return [name, rest === '' ? null : rest.startsWith('=') ? rest.slice(1) : rest];
      if (rest.startsWith('=')) break;
    }
  }
  return [word, null];
}

// The repository the matched `gh ... merge` names before `merge`; the last one wins.
function repositoryBeforeMerge(matched) {
  const words = matched.split(/\s+/);
  let repo = null;
  for (let i = 0; i < words.length; i++) {
    const [name, attached] = optionOf(words[i]);
    if (name === '--repo' || name === '-R') repo = attached ?? words[++i];
  }
  return repo;
}

// The simple command that runs `gh`, read from the text `before` it: { program, ghRepo }, its first word that is no `NAME=value`
// assignment (undefined when `gh` itself is that word) and the `GH_REPO` those assignments give it.
function commandBefore(before) {
  const words = before.split(/[|&()`]/).pop().split(/\s+/).filter(Boolean);
  let ghRepo = null;
  let first = 0;
  for (; first < words.length && /^[A-Za-z_]\w*=/.test(words[first]); first++) {
    if (words[first].startsWith('GH_REPO=')) ghRepo = words[first].slice('GH_REPO='.length) || null;
  }
  return { program: words[first], ghRepo };
}

// `gh pr merge` in one segment's text (quoted text blanked): { selector, repo, unreadable }, or null for any other command and for `--disable-auto`.
// The first of its own words that is no flag and no option's value names the pull request. `before` is the segment's text before
// the match: an `echo` or `printf` that no pipe follows merges nothing, and so does `--help` or `-h`.
export function prMergeCall(text, before = '') {
  const found = PR_MERGE.exec(text);
  if (!found) return null;
  const words = ownWords(text.slice(found.index + found[0].length));
  if (words.includes('--disable-auto')) return null;
  const { program, ghRepo } = commandBefore(before);
  if ((program === 'echo' || program === 'printf') && !text.slice(found.index).includes('|')) return null;
  let selector = null;
  let repo = null;
  for (let i = 0; i < words.length; i++) {
    if (words[i] === '--help' || words[i] === '-h') return null;
    const [name, attached] = optionOf(words[i]);
    if (MERGE_VALUE_OPTIONS.has(name)) {
      const value = attached ?? words[++i] ?? null;
      if (name === '--repo' || name === '-R') repo = value;
    } else if (!name.startsWith('-')) selector ??= name;
  }
  repo ??= repositoryBeforeMerge(found[0]) ?? ghRepo;
  const notPlain = (word) => word !== null && (word === "''" || word === '""' || /[$`]/.test(word));
  let unreadable = null;
  if (notPlain(selector)) unreadable = `the selector ${selector} is not plain text`;
  else if (notPlain(repo)) unreadable = `the repository ${repo} is not plain text`;
  return { selector, repo, unreadable };
}

// The `gh pr merge` calls of a command, each with its segment's folder. A comment is no command, a continued line is one line,
// and each call ends where the next `gh pr merge` of its segment starts, so a second merge after a pipe is judged on its own.
function prMergeCalls(cmd, cwd) {
  const eachMerge = new RegExp(PR_MERGE.source, 'g');
  return commandSegments(cmd, cwd, (c) => joinContinued(withoutComments(sanitize(c)))).flatMap(({ text, dir }) => {
    const starts = [...text.matchAll(eachMerge)].map((found) => found.index);
    return starts.map((at, i) => ({ call: prMergeCall(text.slice(at, starts[i + 1]), text.slice(0, at)), dir })).filter(({ call }) => call);
  });
}

// The guard's only `gh` call. All the calls of one runner share `totalMs`, inside the hook's own timeout; with no time left it
// spawns nothing and answers as a call that timed out (`spawnSync` reads `timeout: 0` as no bound).
export function boundedGhRunner(totalMs = 6000, { spawn = spawnSync, now = Date.now } = {}) {
  const deadline = now() + totalMs;
  return (dir, args) => {
    const timeout = deadline - now();
    if (timeout <= 0) return { error: Object.assign(new Error('gh pr view timed out'), { code: 'ETIMEDOUT' }), status: null, stdout: '', stderr: '' };
    return spawn('gh', args, { cwd: dir, encoding: 'utf8', timeout, stdio: ['ignore', 'pipe', 'pipe'] });
  };
}

const mergeOf = ({ n, branch }) => `gh pr merge of pull request #${n} (${branch}): `;
const BOARD_FIRST = 'a change that leaves on the delivery train is not merged by hand: board it (change-loop.mjs next answers boarded). A change delivered alone: ';
const thenAssign = ({ n, base, train }) => `; ${train ? BOARD_FIRST : ''}run node ${dirname(fileURLToPath(import.meta.url))}/release-merge.mjs --assign --base ${base} in the change's worktree, push, then merge. gh pr merge ${n} --disable-auto still runs.`;
const stillDisables = ({ n }) => `. gh pr merge ${n} --disable-auto still runs.`;

// Why `gh pr merge` is refused, by label. `pr` is { n, branch, base, head } of the pull request, and `train` in a project with a delivery train.
export const PR_MERGE_REASONS = {
  unassigned: (pr, id) => `${mergeOf(pr)}the release of change ${id} is unassigned at the pull request's head ${pr.head.slice(0, 7)}${thenAssign(pr)}`,
  stale: (pr, id) => `${mergeOf(pr)}the release of change ${id} is stale: it was assigned before origin/${pr.base} moved${thenAssign(pr)}`,
  hand: (pr, id, paths) => `${mergeOf(pr)}the release lines of change ${id} are edited by hand (${paths.join(', ')})${thenAssign(pr)}`,
  error: (pr, id, why) => `${mergeOf(pr)}the release ${id === null ? '' : `of change ${id} `}cannot be computed (${why})${thenAssign(pr)}`,
  'pr-view': (why) => `gh pr merge: the guard cannot read the pull request (${why}). gh pr merge --disable-auto still runs.`,
  'head-not-fetched': (pr) => `${mergeOf(pr)}its head ${pr.head} is not fetched in this clone; git fetch origin ${pr.branch}${stillDisables(pr)}`,
  'note-unparsable': (pr, id, why) => `${mergeOf(pr)}openspec/changes/${id}/release.md at the head cannot be parsed (${why})${stillDisables(pr)}`,
  'base-missing': (pr) => `${mergeOf(pr)}origin/${pr.base} is missing; git fetch origin ${pr.base}${stillDisables(pr)}`,
  load: (message) => `gh pr merge: the guard cannot judge the release: deliver-check.mjs could not be loaded beside guard.mjs (${message}). gh pr merge --disable-auto still runs.`,
};

// The file `devkit.release_tag` names in the project at `root`, or null: no setting, one the reader refuses, or no config to read.
function releaseFileOf(root) {
  try { return releaseTagSetting(parseDevkitBlock(readFileSync(join(root, 'openspec', 'config.yaml'), 'utf8'))).file; } catch { return null; }
}

// A pull request's URL, and a remote's in the forms that name a repository (`ssh://`, `https://` and the short `[user@]host:`, `.git`
// and one final `/` cut). Only the owner and the name are read: an SSH alias or `ssh.github.com` names the same repository.
const PULL_URL = /^https:\/\/[^/]+\/([^/]+)\/([^/]+)\/pull\/\d+$/;
const REMOTE_URL = /^(?:(?:ssh|https):\/\/[^/]+\/|(?:[^@/:\s]+@)?[^/:\s]+:)([^/]+)\/([^/]+?)(?:\.git)?\/?$/;
const repositoryOf = (match) => match.slice(1).join('/').toLowerCase();

// Whether `url` names a repository that no remote of the clone names. A URL that cannot be read, and a clone with no remote that names a repository, are not.
function namesAnotherRepository(root, url) {
  const pull = PULL_URL.exec(url);
  if (!pull) return false;
  const remotes = gitOut(root, ['remote', '-v']).split('\n').map((line) => REMOTE_URL.exec(line.split(/\s+/)[1] ?? '')).filter(Boolean);
  return remotes.length > 0 && !remotes.some((remote) => repositoryOf(remote) === repositoryOf(pull));
}

// The pull request the call names, as GitHub has it: { pr: { n, branch, base, head }, url }, or { why } when it cannot be read.
function viewPullRequest(gh, dir, { selector, repo }) {
  const r = gh(dir, ['pr', 'view', ...(selector === null ? [] : [selector]), ...(repo === null ? [] : ['--repo', repo]), '--json', 'number,headRefName,headRefOid,baseRefName,url']);
  if (r.error?.code === 'ENOENT') return { why: 'gh is not installed' };
  if (r.error?.code === 'ETIMEDOUT') return { why: 'gh pr view timed out after 6 s' };
  if (r.error || r.status !== 0) {
    const line = String(r.stderr ?? '').split('\n').find((l) => l.trim() !== '');
    return { why: line?.trim() ?? `gh pr view failed: ${r.error?.code ?? `exit ${r.status}`}` };
  }
  let view = null;
  try { view = JSON.parse(r.stdout); } catch { /* not JSON: no pull request */ }
  const { number: n, headRefName: branch, baseRefName: base, headRefOid: head } = view ?? {};
  const named = [branch, base].every((name) => typeof name === 'string' && name !== '');
  if (!Number.isInteger(n) || !named || !/^[0-9a-f]{40}$/.test(head)) return { why: 'gh pr view printed no pull request' };
  return { pr: { n, branch, base, head }, url: view.url };
}

// Why the pull request `call` names may not merge yet, or null when the release rule adds no refusal: the one predicate is that each
// noted change the head touches, and the merge base does not already hold, has its release assigned and current there. Nothing is fetched, and neither HEAD nor the working
// tree's release.md is read.
export async function releaseMergeProblem(root, dir, call, { gh = boundedGhRunner(), load = () => import('./deliver-check.mjs') } = {}) {
  if (call.unreadable) return PR_MERGE_REASONS['pr-view'](call.unreadable);
  const { pr, url, why } = viewPullRequest(gh, dir, call);
  if (why) return PR_MERGE_REASONS['pr-view'](why);
  if (/^train\/\d+$/.test(pr.branch) || namesAnotherRepository(root, url)) return null;
  pr.train = readTrainSetting(root).suite !== null;
  const { model, testBranch } = readDeliverySettings(root);
  if (model === 'two-prs' && pr.base === testBranch) return null;
  const tip = `refs/remotes/origin/${pr.base}`;
  if (!gitPasses(root, ['cat-file', '-e', `${pr.head}^{commit}`])) return PR_MERGE_REASONS['head-not-fetched'](pr);
  if (!gitPasses(root, ['rev-parse', '--verify', '--quiet', `${tip}^{commit}`])) return PR_MERGE_REASONS['base-missing'](pr);
  let mergeBase;
  try { mergeBase = gitRead(root, ['merge-base', pr.head, tip]).trim(); } catch { return PR_MERGE_REASONS.error(pr, null, `the head and origin/${pr.base} have no merge base`); }
  const noteOf = (id, rev = pr.head) => `${rev}:openspec/changes/${id}/release.md`;
  const holdsNote = (id, rev) => gitPasses(root, ['cat-file', '-e', noteOf(id, rev)]);
  const touched = gitRead(root, ['diff', '--name-only', '-z', '--no-renames', mergeBase, pr.head, '--', 'openspec/changes/']).split('\0').filter(Boolean)
    .map((path) => path.split('/')[2]);
  // A note the merge base already holds was delivered.
  const ids = [...new Set(touched)].filter((id) => id !== 'archive' && holdsNote(id, pr.head) && !holdsNote(id, mergeBase)).sort();
  if (!ids.length) return null;
  let reader;
  try { reader = await load(); } catch (e) { return PR_MERGE_REASONS.load(e?.message ?? e); }
  const file = releaseFileOf(root);
  for (const id of ids) {
    const note = reader.parseReleaseNote(gitRead(root, ['show', noteOf(id)]));
    if (note.error) return PR_MERGE_REASONS['note-unparsable'](pr, id, note.error);
    const state = reader.releaseStateAt(root, { head: pr.head, tip, base: pr.base, note, file, adrs: reader.changeAdrs(root, pr.head, id), id });
    if (state.kind === 'assigned' && state.current) continue;
    if (state.kind === 'error') return PR_MERGE_REASONS.error(pr, id, state.error);
    if (state.kind === 'hand') return PR_MERGE_REASONS.hand(pr, id, state.paths);
    return PR_MERGE_REASONS[state.kind === 'assigned' ? 'stale' : 'unassigned'](pr, id);
  }
  return null;
}

// The live train claim of the clone's default run file, the only file that holds `train` (D-39): { session } while `train.claim` has a session and a heartbeat younger than the claim bound,
// else null. Files only; a run file that cannot be read holds no claim.
function liveTrainClaim(root) {
  try {
    const file = localRunFilePath(root);
    const claim = file === null ? null : JSON.parse(readFileSync(file, 'utf8'))?.train?.claim;
    const beat = Date.parse(claim?.heartbeat ?? '');
    if (typeof claim?.session === 'string' && claim.session !== '' && Number.isFinite(beat) && Date.now() - beat < claimStaleMs()) return { session: claim.session };
  } catch { /* a run file that cannot be read holds no claim */ }
  return null;
}

// What is wrong with the record of train <n> (`n` is the head's digits), as the text a pull request refusal gives, or null: the branch train/<n> of the clone's main checkout must hold
// openspec/trains/<n>.md, deliver-check.mjs's parseTrainRecord must read it with no error, and the record must name train <n>. Refs are shared by every worktree, so the folder does not change the answer.
// deliver-check.mjs is imported here only, so guard.mjs keeps no static import of a module of the pack (D-39).
async function trainRecordProblem(root, n) {
  const need = `the pull request of train/${n} needs its train record: `;
  const absent = `${need}the branch train/${n} holds no openspec/trains/${n}.md`;
  const common = commonDirOf(root);
  if (common === null) return absent;
  let text;
  try { text = gitRead(dirname(common), ['show', `train/${n}:openspec/trains/${n}.md`]); } catch { return absent; }
  let parseTrainRecord;
  try {
    ({ parseTrainRecord } = await import('./deliver-check.mjs'));
  } catch (e) {
    return `${need}deliver-check.mjs, which reads it, could not be loaded beside guard.mjs (${e?.message ?? e})`;
  }
  const record = parseTrainRecord(text);
  if (record.error) return `${need}openspec/trains/${n}.md on train/${n} cannot be read (${record.error})`;
  if (record.n !== Number(n)) return `${need}openspec/trains/${n}.md on train/${n} is the record of train ${record.n}`;
  return null;
}

// The verdict on each train head `guardBash` collected, in order; the first problem is the refusal.
async function judgeTrainHeads(trainHeads) {
  for (const { root, n } of trainHeads) {
    const problem = await trainRecordProblem(root, n);
    if (problem) block(problem);
  }
}

// The verdicts `guardBash` leaves for last, after every synchronous rule: the train heads, then each `gh pr merge`.
async function judgeLate(trainHeads, merges) {
  await judgeTrainHeads(trainHeads);
  const gh = boundedGhRunner();
  for (const { root, dir, call } of merges) {
    const problem = await releaseMergeProblem(root, dir, call, { gh });
    if (problem) block(problem);
  }
}

// The owner's roadmap-line pull request: the head differs from the default branch only by roadmap files (`isRoadmapFile`, the one list the roadmap reader uses). A head that cannot
// be compared, an empty diff or any other file reads as false, so the pull request is judged as before.
function roadmapOnlyHead(root, head) {
  const base = defaultRef(root);
  if (!base || !head) return false;
  try {
    const files = gitRead(root, ['diff', '--name-only', '-z', '--no-renames', `${base}...${head}`]).split('\0').filter(Boolean);
    return files.length > 0 && files.every(isRoadmapFile);
  } catch { return false; }
}

function prViolation(root, ch) {
  if (ch.ambiguous) return `several active OpenSpec changes (${ch.ambiguous.join(', ')}); name the branch after the change before opening the PR.`;
  const dir = changeDir(root, ch.name);
  const rc = reviewConsensus(dir);
  if (!rc.ok) {
    const why = [rc.missing.length ? `missing ${rc.missing.join(', ')}` : '', ...rc.notApproved].filter(Boolean).join('; ');
    return `change "${ch.name}": review not approved (${why}). Run the review-change skill: each reviewer agent writes openspec/changes/${ch.name}/reviews/<reviewer>.md.`;
  }
  if (!evidenceOk(dir)) return `change "${ch.name}": evidence.md is missing or empty. Run the pr-verifier agent first.`;
  return null;
}

// ---------------------------------------------------------------- the run (D-2)

// The run a session is in, read from its transcript (`input.transcript_path`): { change, command, ended } when the newest
// slash command typed in the session is `/devkit change ...` (bare or plugin-scoped) and a tool result carrying a
// line `devkit-run: <id>` follows it (the newest such id is the run's change), else null. `ended` is the state of the
// newest `devkit-end: <id> <state>` line naming the run's change after its newest `devkit-run:` line (printed by the loop
// on an end, or by the session's own `reply` of an end key), else null: the run's last recorded action is an end until a
// later `devkit-run:` line, and an end line of another change leaves it as it was (coordinator-loop-fixes D-2). Only lines of type `user`
// count: a typed command has a string `message.content`, the printed line sits in a `tool_result` block (or its
// `toolUseResult.stdout`). The skill's own body (`isMeta`), the `api-request-*` lines and a sidechain are not read.
// The run and end marker lines of a text, in order: { run } for `devkit-run: <id>`, { end: { id, state } } for `devkit-end: <id> <state>`.
const runMarkers = (s) => [...String(s).matchAll(/^(?:devkit-run: ([A-Za-z0-9][\w.-]*)|devkit-end: ([A-Za-z0-9][\w.-]*) (archived|waiting-for-owner|waiting-on-github|blocked))[ \t]*\r?$/gm)]
  .map((m) => (m[1] ? { run: m[1] } : { end: { id: m[2], state: m[3] } }));

// Pure: it interprets the events of `transcriptEvents` (scanned when not given) and returns null when it cannot read them (the locks then let everything through).
export function runOf(input, events = transcriptEvents(input)) {
  if (!events) return null;
  let command = null;
  let change = null;
  let ended = null;
  for (const event of events) {
    if (event.typed) {
      command = isDevkitVerb(event.typed, 'change') ? event.typed : null;
      change = null;
      ended = null;
      continue;
    }
    if (!command) continue;
    for (const mark of marksOf(event, runMarkers)) {
      if (mark.run) { change = mark.run; ended = null; } else if (mark.end.id === change) ended = mark.end.state; // an end of another change leaves it (D-2)
    }
  }
  return command && change ? { change, command: `change ${command.args.replace(/^change\s*/, '')}`.trim(), ended } : null;
}

// The root a scheduled tick's first message names (helper-conductor D-11, D-26): a `<scheduled-task name="devkit-roadmap-tick-…">` tag, with or without the
// scheduler's header before it (a real firing starts with the tag), and, inside it, at the start of a line, `devkit-roadmap-tick: <root>` (`rootOfPrompt`
// also checks that the tag's name is that root's task id); null for any other message.
const TICK_TAG = /<scheduled-task name="(devkit-roadmap-tick-[^"]*)"/;
// `tick-gate.mjs` computes the same task id (D-5) and reads the same line: a copy, because `guard.mjs` is also downloaded alone (ci mode) and loads no sibling at the top.
const tickTaskId = (root) => `devkit-roadmap-tick-${basename(root).toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 24)}-${createHash('sha256').update(root).digest('hex').slice(0, 8)}`;
// The same rule as `tick-gate.mjs`'s `isTaskIdOf` (D-33): the root's task id, or it with `-<n>` of one to four digits and no leading zero. A copy, as above.
const isTickTaskIdOf = (name, root) => { const id = tickTaskId(root); return name === id || (name.startsWith(`${id}-`) && /^[1-9]\d{0,3}$/.test(name.slice(id.length + 1))); };
function rootOfTickPrompt(prompt) {
  const tag = TICK_TAG.exec(prompt);
  if (!tag) return null;
  const line = prompt.slice(tag.index + tag[0].length).match(/^devkit-roadmap-tick: (.+?)\s*$/m);
  return line && isTickTaskIdOf(tag[1], line[1]) ? line[1] : null;
}
function tickRootOf(content) {
  const text = String(content);
  const open = text.indexOf('<scheduled-task name="devkit-roadmap-tick-');
  if (open < 0) return null;
  const close = text.indexOf('</scheduled-task>', open);
  return rootOfTickPrompt(close < 0 ? text.slice(open) : text.slice(open, close));
}

// The first line of the session of a roadmap item, started by the run's session (roadmap-run-preopens-sessions D-10, ADR decision 6): `devkit-roadmap-item: <roadmap>
// <change> <marker>`, the marker 16 lowercase hexadecimal digits. `itemOfMessage` reads it from the first non-blank line of the started form's task, else of the
// message after the host's leading notes, and for a list of text blocks with no tool result from their joined text (the forms `tickRootOf` reads).
const ITEM_LINE = /^devkit-roadmap-item: ([a-z0-9][a-z0-9-]*) ([A-Za-z0-9][\w.-]*) ([0-9a-f]{16})[ \t]*\r?$/;
export function itemOfMessage(content) {
  let text = null;
  if (typeof content === 'string') text = content;
  else if (Array.isArray(content) && !content.some((block) => block?.type === 'tool_result')) {
    text = content.filter((block) => block?.type === 'text' && typeof block.text === 'string').map((block) => block.text).join('\n');
  }
  if (text === null) return null;
  const lines = startedTaskOf(text) ?? withoutLeadingNotes(text.split('\n'));
  const first = lines?.find((line) => line.trim() !== '');
  const found = first === undefined ? null : ITEM_LINE.exec(first);
  return found ? { roadmap: found[1], change: found[2], marker: found[3] } : null;
}

// The item an events list opens with, `{ change, marker }`, or null: the opening event's `item`, needing no run line (a waiting session's first turn, before any
// `item-turn`, is already an item's). A later message is never read so.
export function itemSessionOf(events) {
  return (Array.isArray(events) ? events.find((event) => event.item !== undefined) : null)?.item ?? null;
}

// The event of an item's first message (D-10): a typed `/devkit roadmap item` that carries the item's change and marker (the roadmap is the run line's).
const itemEvent = ({ change, marker }, at) => ({ typed: { name: 'devkit', args: 'roadmap item' }, item: { change, marker }, ...at });

// The one scan of a transcript (`input.transcript_path`), shared by `runOf` and `roadmapRunOf`: the events of its `user` lines in
// order, null when the file cannot be read. An event is { typed: { name, args } } for a typed slash command (a string
// `message.content`) or { texts, stdout } for a line of tool results (the text of each `tool_result` block, and its
// `toolUseResult.stdout`). The skill's own body (`isMeta`), the `api-request-*` lines and a sidechain are not read.
//
// With `usage` true the scan also reads the model lines (change-budget D-3): the first line with a string `timestamp` gives
// `{ start }` first, every other event carries `at` (its line's timestamp or null), and an `assistant` line with a `message.usage`
// object gives `{ usage: { id, tokens, model }, at }` (sidechain lines included; `model` is the line's `message.model` when a string, else
// null: stage-models D-7). Without it the result is what it always was.
export function transcriptEvents(input, { usage = false } = {}) {
  const file = input && input.transcript_path;
  if (typeof file !== 'string' || !file) return null;
  let text;
  try { text = readFileSync(file, 'utf8'); } catch { return null; }
  const events = [];
  const wanted = usage ? /"type"\s*:\s*"(user|assistant)"/ : /"type"\s*:\s*"user"/;
  let started = false;
  let opened = false; // the first user message is the only one that can be a scheduled tick's
  for (const line of text.split('\n')) {
    if (!wanted.test(line)) continue;
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    const stamp = usage && typeof rec?.timestamp === 'string' ? rec.timestamp : null;
    if (usage && !started && stamp) { started = true; events.push({ start: stamp }); }
    const at = usage ? { at: stamp } : {};
    if (rec?.type === 'assistant') {
      if (usage && rec.message?.usage && typeof rec.message.usage === 'object') {
        const model = typeof rec.message.model === 'string' ? rec.message.model : null;
        events.push({ usage: { id: rec.message.id ?? null, tokens: tokensOf(rec.message.usage), model }, ...at });
      }
      continue;
    }
    if (rec?.type !== 'user' || rec.isMeta || rec.isSidechain) continue;
    const content = rec.message?.content;
    const opening = !opened;
    opened = true;
    if (typeof content === 'string') {
      const typed = typedOf(content);
      const tickRoot = opening && !typed ? tickRootOf(content) : null;
      const itemOpen = opening && !typed && tickRoot === null ? itemOfMessage(content) : null;
      if (typed) events.push({ typed, ...at });
      else if (tickRoot !== null) events.push({ typed: { name: 'devkit', args: 'roadmap tick' }, tickRoot, ...at });
      else if (itemOpen !== null) events.push(itemEvent(itemOpen, at));
    } else if (Array.isArray(content)) {
      // A first message that is a list of text blocks (no tool result) is a tick's too, read as the blocks' joined text; never as a typed command (D-26).
      const tickRoot = opening && !content.some((block) => block?.type === 'tool_result')
        ? tickRootOf(content.filter((block) => block?.type === 'text' && typeof block.text === 'string').map((block) => block.text).join('\n'))
        : null;
      if (tickRoot !== null) { events.push({ typed: { name: 'devkit', args: 'roadmap tick' }, tickRoot, ...at }); continue; }
      const itemRead = opening && tickRoot === null ? itemOfMessage(content) : null;
      if (itemRead !== null) { events.push(itemEvent(itemRead, at)); continue; }
      events.push({
        texts: content.filter((block) => block?.type === 'tool_result').map(textOf),
        stdout: typeof rec.toolUseResult?.stdout === 'string' ? rec.toolUseResult.stdout : '',
        ...at,
      });
    }
  }
  return events;
}

// The tokens a usage object counts: input, output and cache-creation tokens, each a finite number of at least 0, else 0.
// `cache_read_input_tokens` is never read.
const tokensOf = (u) => ['input_tokens', 'output_tokens', 'cache_creation_input_tokens']
  .reduce((sum, key) => sum + (Number.isFinite(u[key]) && u[key] >= 0 ? u[key] : 0), 0);

// The family a model id names, `opus`, `sonnet` or `haiku` (any case), null for any other text and for a value that is no string
// (stage-models D-4).
export function familyOfId(id) {
  const found = typeof id === 'string' ? /opus|sonnet|haiku/i.exec(id) : null;
  return found ? found[0].toLowerCase() : null;
}

// The key of a stage hand-off: the text of its prompt from its start through the brief's last sentence (`change-loop.mjs#decide`'s
// inner `brief`), which cuts off what the session appends (the dispatch sentence, the attribution block) and the commit hand-off's
// own attribution ask. `[^.\n]+` and not letters and spaces: the files language may be a raw tag such as `zh-CN`. Null when the text
// holds no such sentence (stage-models D-4).
const BRIEF_END = /\. Write the change's files in [^.\n]+\./;
export function handOffKey(text) {
  const found = typeof text === 'string' ? BRIEF_END.exec(text) : null;
  return found ? text.slice(0, found.index + found[0].length) : null;
}

// A line that starts (after quoting marks) with `Outcome: failure`, the way a stage agent ends a run it could not finish.
const FAILURE_LINE = /^[ \t>*_`]*Outcome:[ \t*_`]*failure\b/m;

// One subagent file read in one pass (stage-models D-4): null when it cannot be read, else { start, prompt, family, failed, usage }.
// `start` is the first string timestamp, `prompt` the first user line's content (the text blocks of a list joined by a line break),
// `family` that of the newest assistant line's model, `failed` whether the newest assistant line that holds text has a failure line,
// and `usage` the `{ id, tokens, family }` of every assistant line with a usage object. A cut-off or broken line is skipped.
export function subagentRun(file) {
  let text;
  try { text = readFileSync(file, 'utf8'); } catch { return null; }
  const run = { start: null, prompt: null, family: null, failed: false, usage: [] };
  let seenUser = false;
  for (const line of text.split('\n')) {
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    if (rec === null || typeof rec !== 'object') continue;
    if (run.start === null && typeof rec.timestamp === 'string') run.start = rec.timestamp;
    const content = rec.message?.content;
    if (rec.type === 'user' && !seenUser) {
      seenUser = true;
      if (typeof content === 'string') run.prompt = content;
      else if (Array.isArray(content)) run.prompt = content.filter((b) => b?.type === 'text' && typeof b.text === 'string').map((b) => b.text).join('\n');
    } else if (rec.type === 'assistant') {
      run.family = familyOfId(rec.message?.model);
      const blocks = Array.isArray(content) ? content.filter((b) => b?.type === 'text' && typeof b.text === 'string') : [];
      if (blocks.length) run.failed = FAILURE_LINE.test(blocks.map((b) => b.text).join('\n'));
      const usage = rec.message?.usage;
      if (usage && typeof usage === 'object') run.usage.push({ id: rec.message.id ?? null, tokens: tokensOf(usage), family: familyOfId(rec.message.model) });
    }
  }
  return run;
}

// The stage hand-offs of the session `transcript` names, in the order they started (then by file name): each `agent-*.jsonl` of its
// `subagents` folder as `subagentRun` reads it plus `key` (`handOffKey` of its prompt), those that started at or after `since` (all
// when `since` is null). A folder that cannot be listed gives [] (stage-models D-4).
export function handOffsOf(transcript, since) {
  let folder;
  let names;
  try {
    folder = join(dirname(transcript), basename(transcript, '.jsonl'), 'subagents');
    names = readdirSync(folder).filter((name) => /^agent-.*\.jsonl$/.test(name)).sort();
  } catch { return []; }
  const runs = [];
  for (const name of names) {
    const run = subagentRun(join(folder, name));
    if (run && (since === null || (typeof run.start === 'string' && run.start >= since))) runs.push({ ...run, key: handOffKey(run.prompt) });
  }
  return runs.sort((a, b) => (a.start ?? '').localeCompare(b.start ?? '')); // stable: equal starts stay in file-name order
}

// The time of the newest typed `/devkit` command that is not `/devkit status`, null when there is none or the file cannot be read:
// the start of the window a retry is read in. A status check typed mid-run starts no window and erases no failure (stage-models D-4).
export function typedSince(transcript) {
  const events = transcriptEvents({ transcript_path: transcript }, { usage: true });
  if (!events) return null;
  let since = null;
  for (const event of events) {
    if (event.typed && /^(?:[\w-]+:)?devkit$/.test(event.typed.name) && !isDevkitVerb(event.typed, 'status')) since = event.at ?? null;
  }
  return since;
}

// The folder the host keeps its session folders in: `<config>/projects`, `<config>` being CLAUDE_CONFIG_DIR, else `~/.claude`.
const projectsDir = (env) => join(env?.CLAUDE_CONFIG_DIR || join(env?.HOME || homedir(), '.claude'), 'projects');

// The transcript of the session `env` names (CLAUDE_CODE_SESSION_ID): `<config>/projects/<folder>/<id>.jsonl`, null when the id is
// unsafe, no such file exists or a read throws. It reads no file content (change-budget D-2).
export function sessionTranscript(env) {
  const id = env?.CLAUDE_CODE_SESSION_ID;
  if (typeof id !== 'string' || !/^[A-Za-z0-9][\w-]*$/.test(id)) return null;
  try {
    const projects = projectsDir(env);
    for (const folder of readdirSync(projects).sort()) {
      const file = join(projects, folder, `${id}.jsonl`);
      if (existsSync(file)) return file;
    }
  } catch { return null; }
  return null;
}

// The token budget a `budget:` value gives (change-budget D-1): null when absent or empty, { cap } for a whole number above
// zero that is a safe integer, else { invalid: raw }. Here and not in change-loop.mjs so that the stage readout, which change-loop.mjs
// imports, reads the cap without importing it (stage-models D-7).
export function budgetValue(raw) {
  if (raw === undefined || raw === '') return null;
  if (!/^\d+$/.test(raw)) return { invalid: raw };
  const n = Number(raw);
  return n > 0 && Number.isSafeInteger(n) ? { cap: n } : { invalid: raw };
}

// The run's spend in tokens (change-budget D-3): { spent, since } counted from the change's first `devkit-run:` line in the
// transcript and from the subagent transcripts of the session started after it; null when the transcript cannot be read.
export function spentOf(transcript, change) {
  const events = transcriptEvents({ transcript_path: transcript }, { usage: true });
  if (!events) return null;
  const first = events.findIndex((event) => event.texts && marksOf(event, runMarkers).some((mark) => mark.run === change));
  if (first < 0) return { spent: 0, since: null };
  const since = events[first].at;
  const seen = new Set();
  const sum = (list) => list.reduce((total, event) => {
    if (!event.usage) return total;
    if (event.usage.id !== null) {
      if (seen.has(event.usage.id)) return total;
      seen.add(event.usage.id);
    }
    return total + event.usage.tokens;
  }, 0);
  let spent = sum(events.slice(first + 1));
  const folder = join(dirname(transcript), basename(transcript, '.jsonl'), 'subagents');
  let files = [];
  try { files = readdirSync(folder).filter((name) => /^agent-.*\.jsonl$/.test(name)).sort(); } catch { files = []; }
  for (const name of files) {
    const scan = transcriptEvents({ transcript_path: join(folder, name) }, { usage: true });
    const start = scan?.[0]?.start;
    if (typeof since === 'string' && typeof start === 'string' && start >= since) spent += sum(scan);
  }
  return { spent, since };
}

// ---------------------------------------------------------------- the spend readout (stage-models D-7)

// The stage a hand-off's brief names: `Change <id> (<script>), stage <stage>:` (the loop's brief, `change-loop.mjs#decide`'s inner `brief`).
export const STAGE_OF = /^Change \S+ \([^)]*\), stage ([\w-]+):/;

// The families a spend line lists, in the order of the model values (cheapest first), `other` for a model id that names none.
const FAMILY_ORDER = ['haiku', 'sonnet', 'opus', 'other'];

// The text after the first `{` of a text, parsed: the action JSON the loop prints after its marker lines; null when it is not JSON.
function jsonAfterMarkers(text) {
  const from = text.indexOf('{');
  if (from < 0) return null;
  try { return JSON.parse(text.slice(from)); } catch { return null; }
}

// Where a change's tokens went (stage-models D-7): reads each transcript of `transcripts` (deduplicated) and the subagent files of its
// session, and returns { change, stages: [{ stage, models: { <family>: tokens } }] in first-seen order, retries: [{ stage, from, to, tokens }], total }.
// A session message counts in the stage of the change's newest `next` before it (the `devkit-run:` line and the JSON after it); a
// subagent counts in the stage its brief names; each message id counts once per transcript, as the budget counts. A transcript that
// cannot be read adds nothing and a cut-off line is skipped. A retry is a hand-off whose brief the hand-off before it of that brief
// failed.
export function spendOf(transcripts, change) {
  const stages = [];
  const retries = [];
  let total = 0;
  const add = (stage, family, tokens) => {
    let entry = stages.find((e) => e.stage === stage);
    if (!entry) { entry = { stage, models: {} }; stages.push(entry); }
    entry.models[family] = (entry.models[family] ?? 0) + tokens;
    total += tokens;
  };
  for (const transcript of new Set(transcripts)) {
    const events = transcriptEvents({ transcript_path: transcript }, { usage: true });
    if (!events) continue;
    const seen = new Set();
    const once = (usage) => {
      if (usage.id === null) return true;
      if (seen.has(usage.id)) return false;
      seen.add(usage.id);
      return true;
    };
    let current = null;
    let stage = null;
    for (const event of events) {
      if (event.texts) {
        const text = [...event.texts, event.stdout].find((t) => runMarkers(t).some((mark) => mark.run));
        const run = text === undefined ? undefined : runMarkers(text).filter((mark) => mark.run).at(-1)?.run;
        if (run !== undefined) {
          current = run;
          const stated = run === change ? jsonAfterMarkers(text)?.stage : null;
          stage = typeof stated === 'string' ? stated : null;
        }
      } else if (event.usage && current === change && once(event.usage)) {
        add(stage, familyOfId(event.usage.model) ?? 'other', event.usage.tokens);
      }
    }
    const lastOfKey = new Map();
    for (const record of handOffsOf(transcript, null)) {
      if (typeof record.prompt !== 'string' || !record.prompt.startsWith(`Change ${change} (`)) continue;
      const handed = STAGE_OF.exec(record.prompt)?.[1] ?? null;
      let tokens = 0;
      for (const usage of record.usage) {
        if (!once(usage)) continue;
        add(handed, usage.family ?? 'other', usage.tokens);
        tokens += usage.tokens;
      }
      const before = record.key === null ? undefined : lastOfKey.get(record.key);
      if (before?.failed) retries.push({ stage: handed, from: before.family ?? 'other', to: record.family ?? 'other', tokens });
      if (record.key !== null) lastOfKey.set(record.key, record);
    }
  }
  return { change, stages, retries, total };
}

// The transcripts a change's spend is read from (stage-models D-7): the calling session's, and every `*.jsonl` directly in the folder the
// host keeps for the change's checkout `root`, each once. The main checkout's folder is not read by a worktree's readout.
export function spendSources(env, root) {
  const found = new Set();
  const own = sessionTranscript(env);
  if (own) found.add(own);
  try {
    const folder = join(projectsDir(env), String(root).replace(/[^A-Za-z0-9]/g, '-'));
    for (const entry of readdirSync(folder, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.isFile() && entry.name.endsWith('.jsonl')) found.add(join(folder, entry.name));
    }
  } catch { /* the host kept no folder for this checkout */ }
  return [...found];
}

// The rows of the spend block, in both languages (stage-models D-8). `{title}` is the stage's plain title, never `{stage}`.
export const SPEND_MESSAGES = {
  en: {
    'spend-head': 'Spend of {id}, in tokens:',
    'spend-stage': 'Stage {title}: {models}',
    'spend-stage-none': 'Outside a stage: {models}',
    'spend-retry': 'Stage {title}, a retry from {from} to {to}: {tokens}',
    'spend-total': 'Total: {tokens} tokens of the budget {cap}',
    'spend-total-none': 'Total: {tokens} tokens; no budget is set',
  },
  'pt-BR': {
    'spend-head': 'Gasto de {id}, em tokens:',
    'spend-stage': 'Etapa {title}: {models}',
    'spend-stage-none': 'Fora de uma etapa: {models}',
    'spend-retry': 'Etapa {title}, uma repetição de {from} para {to}: {tokens}',
    'spend-total': 'Total: {tokens} tokens do orçamento {cap}',
    'spend-total-none': 'Total: {tokens} tokens; nenhum orçamento definido',
  },
};

// The lines of a change's spend block (stage-models D-7): none when no token was counted; else the head, one line per stage, one per
// retry and the total against `cap` (a number) or without one. `titleOf` gives a stage's title in the person's language.
export function spendLines(lang, spend, { cap, titleOf }) {
  if (!spend.total) return [];
  const rows = SPEND_MESSAGES[lang === 'en' ? 'en' : 'pt-BR'];
  // `change-loop.mjs#render` cannot be called from here (it imports this file): the rows use only plain parameters, which it fills the same way.
  const fill = (key, params) => rows[key].replace(/\{(\w+)\}/g, (_, name) => {
    if (params[name] === undefined || params[name] === null) throw new TypeError(`spend row ${key} needs the parameter ${name}`);
    return String(params[name]);
  });
  const modelsText = (models) => FAMILY_ORDER.filter((family) => family in models).map((family) => `${family} ${models[family]}`).join(', ');
  return [
    fill('spend-head', { id: spend.change }),
    ...spend.stages.map((entry) => (entry.stage === null
      ? fill('spend-stage-none', { models: modelsText(entry.models) })
      : fill('spend-stage', { title: titleOf(entry.stage), models: modelsText(entry.models) }))),
    ...spend.retries.map((retry) => fill('spend-retry', { title: titleOf(retry.stage), from: retry.from, to: retry.to, tokens: retry.tokens })),
    cap ? fill('spend-total', { tokens: spend.total, cap }) : fill('spend-total-none', { tokens: spend.total }),
  ];
}

// The marker lines of a tool-result event, read with `markers`: those in the `tool_result` blocks, else those in the stdout.
function marksOf(event, markers) {
  const found = event.texts.flatMap((text) => markers(text));
  return found.length ? found : markers(event.stdout);
}

// The first line of the first message of a session another session started, in the desktop app's form: this line, a background
// paragraph, a line `Task:` and the task (roadmap-coordinator-followups D-4, ADR 0014). The app may put notes of its own before it, each a
// `<system-reminder>` block (its list of linked sessions: roadmap-sessions-upfront D-1, review round 1 test-coverage F4); `startedTaskOf` skips them.
export const STARTED_BY_SESSION = 'Background (from the session that started this one):';

const NOTE_OPEN = '<system-reminder>';
const NOTE_CLOSE = '</system-reminder>';

// `lines` without the host's notes that lead the message: while the first non-blank line, trimmed, is `<system-reminder>`, the lines up to and including the
// next line that, trimmed, is `</system-reminder>` are dropped, then the blank lines after them. null when a note is never closed; the lines as they are
// when none leads.
function withoutLeadingNotes(lines) {
  let rest = lines;
  let dropped = false;
  for (;;) {
    const first = rest.findIndex((line) => line.trim() !== '');
    if (first < 0 || rest[first].trim() !== NOTE_OPEN) return dropped ? rest.slice(Math.max(first, 0)) : rest;
    const close = rest.findIndex((line, at) => at > first && line.trim() === NOTE_CLOSE);
    if (close < 0) return null;
    rest = rest.slice(close + 1);
    dropped = true;
  }
}

// A slash command on one line: { name, args } when the line starts with `/`, else null.
function commandOfLine(line) {
  const found = /^\s*\/([A-Za-z][\w:-]*)(?:[ \t]+([^\n]*))?$/m.exec(line);
  return found ? { name: found[1], args: (found[2] ?? '').trim() } : null;
}

// The lines after the `Task:` line of a message in the started form (`STARTED_BY_SESSION` first line, after the host's leading notes), else null: the one
// reader of that form (roadmap-sessions-upfront D-1). A session's task may be followed by lines of its own.
export function startedTaskOf(content) {
  const lines = withoutLeadingNotes(String(content).split('\n'));
  if (lines === null || lines[0]?.trim() !== STARTED_BY_SESSION) return null;
  const task = lines.findIndex((line) => line.trim() === 'Task:');
  return task < 0 ? null : lines.slice(task + 1);
}

// The string `message.content` of the first `user` line of the transcript that is neither `isMeta` nor a sidechain; null when that line's
// content is no string, when there is no such line or no transcript path. A transcript that cannot be read throws (the entry fails closed).
export function firstMessageOf(input) {
  const file = input && input.transcript_path;
  if (typeof file !== 'string' || !file) return null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!/"type"\s*:\s*"user"/.test(line)) continue;
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    if (rec?.type !== 'user' || rec.isMeta || rec.isSidechain) continue;
    return typeof rec.message?.content === 'string' ? rec.message.content : null;
  }
  return null;
}

// The slash command typed in a `user` line of the transcript: { name, args } from the `<command-name>` tag, else, in the form of a session another session
// started (after the host's leading notes), from the first non-blank line after `Task:`, else from the message's first line, which must start with `/`;
// null when the line is no typed command. A command on a later line of any other message is no command.
function typedOf(content) {
  const tag = /<command-name>\s*\/?([^<\s]+)\s*<\/command-name>/.exec(content);
  if (tag) {
    const args = /<command-args>([\s\S]*?)<\/command-args>/.exec(content)?.[1] ?? '';
    return { name: tag[1], args: args.trim() };
  }
  const task = startedTaskOf(content);
  const line = task === null ? content.split('\n')[0] : task.find((l) => l.trim() !== '');
  return line === undefined ? null : commandOfLine(line);
}

// The text of a tool result block (a string, or a list of text blocks).
const textOf = (block) => (typeof block.content === 'string' ? block.content
  : Array.isArray(block.content) ? block.content.map((b) => (typeof b?.text === 'string' ? b.text : '')).join('\n') : '');

// True when the typed command is `/devkit <verb> ...`, bare or plugin-scoped.
const isDevkitVerb = (typed, verb) => /^(?:[\w-]+:)?devkit$/.test(typed.name) && new RegExp(`^${verb}(?:\\s|$)`).test(typed.args);

// A roadmap run line (multi-roadmaps D-5): `devkit-roadmap: [<roadmap> ][round <label> ]<places>|stop`; the groups are the roadmap, the round label and the word.
// A roadmap group that is no roadmap name makes the line no run line (the filter in `roadmapRunOf`).
const runLine = () => new RegExp(`^devkit-roadmap: (?:([a-z0-9][a-z0-9-]*) )?(?:round (${ROUND_LABEL}) )?(\\d{1,2}|stop)[ \\t]*\\r?$`, 'gm');

// Whether the session's root (`findRoot` of its cwd, or null) is the root a tick's message names.
const sameRoot = (a, b) => { try { return a !== null && realpathSync(a) === realpathSync(b); } catch { return a !== null && resolve(a) === resolve(b); } };

// Whether the session's root and the tick's root are one folder or two checkouts of one repository (helper-conductor D-32): `sameRoot`, or the same common git dir
// read by `commonDirOf` (`node:fs` only, no process). A root with no readable `.git` is only ever the same folder.
const sameClone = (a, b) => {
  if (sameRoot(a, b)) return true;
  if (a === null) return false;
  const [common, other] = [commonDirOf(a), commonDirOf(b)];
  return common !== null && other !== null && sameRoot(common, other);
};

// The roadmap run a session is in, read from the transcript's events like `runOf` (design roadmap-coordinator D-11): { command, stopping }
// when the newest typed slash command is `/devkit roadmap ...` (bare or plugin-scoped) and a tool result carrying a line
// `devkit-roadmap: <n>` or `devkit-roadmap: stop` follows it (with a roadmap name and a round before the word, D-5); `stopping` is whether the newest such line says stop;
// `roadmap` and `round` are added only when the newest line names them. A typed
// `/devkit status` or `/devkit train` neither starts nor ends a run; any other typed slash command ends it. Pure: null when it cannot read the file.
export function roadmapRunOf(input, events = transcriptEvents(input)) {
  if (!events) return null;
  const markers = (s) => [...String(s).matchAll(runLine())].filter((m) => m[1] === undefined || isRoadmapName(m[1]))
    .map((m) => ({ word: m[3], ...(m[1] === undefined ? {} : { roadmap: m[1] }), ...(m[2] === undefined ? {} : { round: m[2] }) }));
  let command = null;
  let item = null;
  let last = null;
  for (const event of events) {
    if (event.typed) {
      if (event.tickRoot !== undefined && !sameClone(findRoot(input?.cwd ?? process.cwd()), event.tickRoot)) { command = null; item = null; last = null; continue; } // another root's tick
      if (!isDevkitVerb(event.typed, 'status') && !isDevkitVerb(event.typed, 'train')) {
        command = isDevkitVerb(event.typed, 'roadmap') ? event.typed : null;
        item = command !== null && event.item !== undefined ? event.item : null;
        last = null;
      }
      continue;
    }
    if (!command) continue;
    for (const mark of marksOf(event, markers)) last = mark;
  }
  if (!command || last === null) return null;
  const { word, roadmap, round } = last;
  return { command: `roadmap ${command.args.replace(/^roadmap\s*/, '')}`.trim(), stopping: word === 'stop', ...(roadmap === undefined ? {} : { roadmap }), ...(round === undefined ? {} : { round }), ...(item === null ? {} : { item }) };
}

const runCodeReason = (kind) => `in a /devkit ${kind} run this session writes no product code; the implementation is handed to tdd-implementer by the loop`;

// The events of the transcript of `input`, scanned once per hook call: `mainInRun` and `inTick` (the refusal's log in `block`) share the read.
const scans = new WeakMap();
function scannedEvents(input) {
  if (!scans.has(input)) scans.set(input, transcriptEvents(input));
  return scans.get(input);
}

// The main session (no agent_type) in a run: 'change', 'roadmap' or null. Fails open: an unreadable record is no run.
function mainInRun(input) {
  if (role(input) || typeof input.transcript_path !== 'string') return null;
  try {
    const events = scannedEvents(input); // one read for both answers
    if (runOf(input, events) !== null) return 'change';
    if (roadmapRunOf(input, events) !== null) return 'roadmap';
  } catch { /* an unreadable record is no run */ }
  return null;
}

// ---------------------------------------------------------------- modes

// Whether the session of `input` is a roadmap tick's (the run its transcript shows is `roadmap tick`); an unreadable transcript is no tick.
function inTick(input) {
  try { return roadmapRunOf(input, scannedEvents(input))?.command === 'roadmap tick'; } catch { return false; }
}

// Whether the session of `input` is a roadmap item's (D-10): its first message is the item's marker line, so it is one before any run line; an unreadable transcript is no item.
function inItem(input) {
  try { return itemSessionOf(scannedEvents(input)) !== null; } catch { return false; }
}

// Whether the session of `input` is one the roadmap loop drives: a tick's or an item's. The one test of every rule that holds a driven session to a lock.
const inDrive = (input) => inTick(input) || inItem(input);

// A claim is live while its heartbeat is younger than this (D-2); `DEVKIT_CLAIM_STALE_MS`, a whole number of milliseconds from 1000 up, replaces it, for the tests and
// the real-run proof of a takeover; any other value is ignored. Here since D-38 (b), where the guard reads a claim; run-file.mjs exports both again.
export const CLAIM_STALE_MS = 2 * 60 * 60 * 1000;
export function claimStaleMs(env = process.env) {
  const text = env.DEVKIT_CLAIM_STALE_MS;
  return typeof text === 'string' && /^\d+$/.test(text) && Number(text) >= 1000 ? Number(text) : CLAIM_STALE_MS;
}

// Whether a run file of the clone holds the live claim of `change` for the session of `input` (D-38 (b)): `claims.<change>.session` is the hook input's `session_id` and its heartbeat is younger
// than the claim bound. Files only; any error reads as no claim.
function holdsClaim(root, input, change) {
  const session = input.session_id;
  if (typeof session !== 'string' || session === '') return false;
  for (const { file } of localRunFiles(root)) {
    try {
      const claims = JSON.parse(readFileSync(file, 'utf8'))?.claims;
      if (claims === null || typeof claims !== 'object' || !Object.hasOwn(claims, change)) continue;
      const beat = Date.parse(claims[change]?.heartbeat ?? '');
      if (claims[change]?.session === session && Number.isFinite(beat) && Date.now() - beat < claimStaleMs()) return true;
    } catch { /* a run file that cannot be read holds no claim */ }
  }
  return false;
}

// The text a `Write`, `Edit` or `MultiEdit` shows it writes (its content, or each edit's two strings); null for any other tool, the shell included, or a call whose text is not all strings.
function writtenText(input) {
  const ti = input.tool_input || {};
  const texts = input.tool_name === 'Write' ? [ti.content]
    : input.tool_name === 'Edit' ? [ti.old_string, ti.new_string]
      : input.tool_name === 'MultiEdit' && Array.isArray(ti.edits) ? ti.edits.flatMap((e) => [e?.old_string, e?.new_string]) : null;
  return texts !== null && texts.length > 0 && texts.every((t) => typeof t === 'string') ? texts : null;
}

// A retro's proposals (D-38 (b)): a tick's session that holds the live claim of the change writes `retro.md` with a tool that shows its text, and none of that text holds an answer
// (a line `- Answer:`) or the passed result (`result=passed`, in a header or alone).
function retroProposals(root, input, change) {
  const texts = writtenText(input);
  if (texts === null || !holdsClaim(root, input, change)) return false;
  return !texts.some((t) => /^\s*-\s*Answer:/m.test(t) || /result\s*=\s*passed/i.test(t));
}

// Whether the tick's output in the transcript holds the `record-delegated` action for `change` and `gate`: the JSON that follows the `devkit-roadmap:` line.
function recordedDelegation(input, { change, gate }) {
  const events = transcriptEvents(input) ?? [];
  const seen = (text) => String(text).split('\n').some((line, at, lines) => {
    if (line.trim() !== '{') return false;
    try { const a = JSON.parse(lines.slice(at).join('\n').trim()).action; return a?.kind === 'record-delegated' && a.change === change && a.gate === gate; } catch { return false; }
  });
  return events.some((event) => !event.typed && (event.texts.some(seen) || seen(event.stdout)));
}

// The change and gate a tick's session may write `file` for only after the loop's `record-delegated` action for them: approval.md, retro.md and an answer file.
function delegatedOf(root, file) {
  const parts = relative(root, resolve(root, file)).split(sep);
  if (parts[0] !== 'openspec' || parts[1] !== 'changes') return null;
  if (parts.length === 4 && parts[3] === 'approval.md') return { change: parts[2], gate: 'approval' };
  if (parts.length === 4 && parts[3] === 'retro.md') return { change: parts[2], gate: 'retro' };
  return classify(root, null, file).answer ?? null;
}

// Who may write `file` whatever the active change (helper-conductor D-8, D-11, D-17): the owner's standing answers and the answers to requests are the main session's,
// never an agent's; a tick's session writes neither the standing answers nor a delegated gate's file (approval.md, retro.md, an answer) before the loop's
// `record-delegated` action for that change and gate. Null when the write is fine; any error reading the transcript lets it through.
function writerViolation(root, input, file) {
  const c = classify(root, null, file);
  const rel = relative(root, resolve(root, file));
  const actor = role(input);
  if (c.standing) {
    if (actor) return `${rel} is the owner's file, written only from the owner's own message; not by ${actor}`;
    if (inItem(input)) return `${rel} is the owner's file, written only from the owner's own message; not by a roadmap item's session`;
    return inTick(input) ? `${rel} is the owner's file, written only from the owner's own message; not by a roadmap tick's session` : null;
  }
  if (c.answer && actor) return `${rel} is written only by the main session, from the owner's answer; not by ${actor}`;
  const delegated = delegatedOf(root, file);
  if (!delegated || actor || !inDrive(input)) return null;
  const item = inItem(input);
  try {
    if (!item && recordedDelegation(input, delegated)) return null; // only the run's session records a gate: an item's session writes no delegated gate file
  } catch { return null; }
  const retro = delegated.gate === 'retro';
  try {
    if (retro && retroProposals(root, input, delegated.change)) return null;
  } catch { return null; }
  return (item
    ? `${rel} is a gate the owner answers: the session the roadmap run was typed in records it, never a roadmap item's session`
    : `${rel} is a gate the owner answers: a roadmap tick's session writes it only for a delegated gate, after the loop's record-delegated action for ${delegated.change} and ${delegated.gate}`)
    + (retro ? `; the session that holds the claim of ${delegated.change} writes the retro's proposals with the Write tool, never through the shell and never an answer or result=passed` : '');
}

function guardEdit(input) {
  const ti = input.tool_input || {};
  const file = ti.file_path || ti.notebook_path || ti.path;
  if (!file) return;
  refusing = { input, file };
  // The root comes from the file, not the session: a file in a linked worktree
  // is gated by that worktree's change, and by that root's own opt-in.
  const root = findRoot(dirname(resolve(input.cwd || process.cwd(), file)));
  if (!root || !optedIn(root)) return;
  const writer = writerViolation(root, input, file);
  if (writer) block(writer);
  if (classify(root, null, file).kind === 'code') {
    const run = mainInRun(input);
    if (run) block(runCodeReason(run));
  }
  if (classify(root, null, file).archived) {
    const why = writeViolation(root, { name: null }, role(input), file);
    if (why) block(why);
  }
  const ch = resolveChange(root);
  if (!ch) {
    const sibling = siblingApprovalViolation(root, classify(root, null, file), role(input), relative(root, resolve(root, file)));
    if (sibling) block(sibling);
    return;
  }
  if (ch.ambiguous) {
    const c = classify(root, null, file);
    if (c.kind === 'code') block(`several active OpenSpec changes (${ch.ambiguous.join(', ')}). Name the branch after the change you are implementing, or start Claude Code with DEVKIT_CHANGE=<name>.`);
    const why = c.kind === 'gate' && c.owner === '' ? writeViolation(root, { name: null }, role(input), file) : null;
    if (why) block(why);
    return;
  }
  const why = writeViolation(root, ch, role(input), file);
  if (why) block(why);
}

function guardBash(input) {
  const cmd = (input.tool_input || {}).command || '';
  // The git rules follow the session's project; writes and PRs follow their own target root.
  const sessionRoot = findRoot(input.cwd);
  const why = sessionRoot && optedIn(sessionRoot) ? gitViolation(cmd) ?? testBranchViolation(cmd, input.cwd) ?? stagedMarkerViolation(cmd, input.cwd) : null;
  if (why) block(`blocked: ${why}. If you really need it, ask the user to run it.`);
  const declared = sessionRoot && optedIn(sessionRoot) ? declareViolation(cmd, role(input)) : null;
  if (declared) block(declared);
  const cwd = input.cwd || process.cwd();
  // Each root's change is resolved once; a target or a segment is judged by its own root.
  const changes = new Map();
  const changeAt = (root) => {
    if (!changes.has(root)) changes.set(root, resolveChange(root));
    return changes.get(root);
  };
  let inRun; // the run's command, asked once, and only when a write targets product code
  const SHELL = '(Writing it through the shell is gated the same way.)';
  // One target, judged by its own root; `prefix` starts every refusal ('' for the shell writes, 'patch writes <path>: ' for a patch).
  const judge = (t, prefix) => {
    refusing = { input, file: t };
    judgeTarget(t, prefix);
    refusing = null;
  };
  const judgeTarget = (t, prefix) => {
    const root = findRoot(dirname(t));
    const writer = root && optedIn(root) ? writerViolation(root, input, t) : null;
    if (writer) block(`${writer} (Writing it through the shell is gated the same way.)`);
    if (root && optedIn(root) && classify(root, null, t).kind === 'code') {
      inRun ??= mainInRun(input) ?? '';
      if (inRun) block(`${prefix}${runCodeReason(inRun)}. ${SHELL}`);
    }
    if (root && optedIn(root) && classify(root, null, t).archived) {
      const a = writeViolation(root, { name: null }, role(input), t);
      if (a) block(`${prefix}${a} ${SHELL}`);
    }
    const ch = root && optedIn(root) && changeAt(root);
    if (!ch) {
      const sibling = root && optedIn(root) ? siblingApprovalViolation(root, classify(root, null, t), role(input), relative(root, resolve(root, t))) : null;
      if (sibling) block(`${prefix}${sibling} ${SHELL}`);
      return;
    }
    if (ch.ambiguous) {
      // Only the approval record is judged without a single active change.
      const c = classify(root, null, t);
      const a = c.kind === 'gate' && c.owner === '' ? writeViolation(root, { name: null }, role(input), t) : null;
      if (a) block(`${prefix}${a} ${SHELL}`);
      return;
    }
    const v = writeViolation(root, ch, role(input), t);
    if (v) block(`${prefix}${v} ${SHELL}`);
  };
  for (const t of bashWrites(cmd, cwd)) judge(t, '');
  // A patch writes the files its diff names; one it cannot read is judged as a write to product code (D-7).
  const UNREADABLE = 'patch: the guard cannot read the files this patch writes';
  for (const p of patchWrites(cmd, cwd)) {
    for (const t of p.targets) judge(t, `patch writes ${relative(findRoot(dirname(t)) ?? '/', t)}: `);
    if (!p.unreadable) continue;
    const root = findRoot(p.dir) ?? sessionRoot;
    if (!root || !optedIn(root)) continue;
    inRun ??= mainInRun(input) ?? '';
    if (inRun) block(`${UNREADABLE} (${p.unreadable}). ${runCodeReason(inRun)}. ${SHELL}`);
    const ch = changeAt(root);
    if (!ch) {
      const sibling = siblingApprovalViolation(root, { kind: 'code' }, role(input), 'the files this patch writes');
      if (sibling) block(`${UNREADABLE} (${p.unreadable}): ${sibling} ${SHELL}`);
      continue;
    }
    if (ch.ambiguous) block(`${UNREADABLE} (${p.unreadable}). several active OpenSpec changes (${ch.ambiguous.join(', ')}). Name the branch after the change you are implementing, or start Claude Code with DEVKIT_CHANGE=<name>. ${SHELL}`);
    const v = violationFor(root, ch, role(input), { kind: 'code' }, 'the files this patch writes');
    if (v) block(`${UNREADABLE} (${p.unreadable}): ${v} Write the diff to a file and pass it with -i, or edit with the Edit tool. ${SHELL}`);
  }
  const merges = [];
  for (const { call, dir } of prMergeCalls(cmd, cwd)) {
    const root = findRoot(dir) ?? sessionRoot;
    if (root && optedIn(root) && releaseFileOf(root)) merges.push({ root, dir: dir ?? cwd, call });
  }
  const trainHeads = [];
  for (const { text, dir } of commandSegments(cmd, cwd)) {
    if (!/\bgh\s+pr\s+create\b/.test(text)) continue;
    // A `cd` into a folder with no project does not leave the session's: fall back to its root.
    const root = findRoot(dir) ?? sessionRoot;
    // A slice's pull request is judged by the slice contract alone, whatever other change is active (design D-11).
    const slice = root && optedIn(root) ? archivedSliceOf(root, process.env.DEVKIT_BRANCH || process.env.GITHUB_HEAD_REF || gitBranch(root)) : null;
    if (slice) {
      const base = defaultRef(root);
      const problems = base ? sliceProblems(root, slice.folder, { base }) : ['no origin/<default branch> to compare the slice with'];
      if (problems.length) block(`slice ${slice.id} does not meet the slice contract: ${problems.join('; ')}`);
      continue;
    }
    // A train's pull request is the holder's of the train's live claim, whatever changes are active (design D-39); outside a conducted train it is judged by its record (this change).
    const head = root && optedIn(root) ? prHead(text, process.env.DEVKIT_BRANCH || process.env.GITHUB_HEAD_REF || gitBranch(root)) : '';
    if (/^train\/\d+$/.test(head)) {
      const live = liveTrainClaim(root);
      if (live?.session === input.session_id && role(input) === '') continue;
      if (live || inDrive(input)) block(`the pull request of ${head} is opened only by the tick's session that holds the train's live claim; this session does not hold it`);
      // No claim, no tick: the record decides, after the loop, so every other segment is judged first and synchronously.
      trainHeads.push({ root, n: head.slice('train/'.length) });
      continue;
    }
    // A pull request that changes only roadmap files is the owner's roadmap-line pull request: no change's reviews are asked of it, whatever changes are active.
    if (root && optedIn(root) && roadmapOnlyHead(root, head)) continue;
    const ch = root && optedIn(root) && changeAt(root);
    if (!ch) continue;
    const v = prViolation(root, ch);
    if (v) block(v);
  }
  // The only path that returns a promise; the dispatch waits for it and then exits, as it does for `ci`.
  if (trainHeads.length || merges.length) return judgeLate(trainHeads, merges);
}

// ---------------------------------------------------------------- the stop and hand-off locks (D-8)

const LOCKS = { stop: 'stopDecision', 'subagent-stop': 'subagentStopDecision', agent: 'agentDecision' };
const ROADMAP_LOCKS = { stop: 'roadmapStopDecision', 'subagent-stop': 'roadmapSubagentStopDecision', agent: 'roadmapAgentDecision' };

// With DEVKIT_HOOK_LOG naming a file, every decision is appended to it as one JSON line; a log that cannot be written never blocks anything.
function logDecision(mode, input, d) {
  const file = process.env.DEVKIT_HOOK_LOG;
  if (!file) return;
  try {
    appendFileSync(file, `${JSON.stringify({
      at: new Date().toISOString(), mode, session: input.session_id ?? null,
      agentType: input.agent_type ?? input.tool_input?.subagent_type ?? null, change: d.change ?? null,
      decision: d.decision, why: d.why,
    })}\n`);
  } catch { /* a log that cannot be written never blocks anything */ }
}

// `stop`, `subagent-stop` and `agent`: the decision is roadmap-loop.mjs's in a `/devkit roadmap` run (`roadmapRunOf`), else
// change-loop.mjs's, which gets the scanned `events` and does not read the transcript again (each imported dynamically, as `ci` imports deliver-check.mjs), refusing with exit 2 and the reason on stderr.
// Any error of the lock lets the action through; each decision is logged as `logDecision` says.
async function lock(mode, input) {
  const root = findRoot(input.cwd);
  if (!root || !optedIn(root)) return;
  let d;
  try {
    const events = transcriptEvents(input); // the one read of the transcript in this hook call
    const run = roadmapRunOf(input, events);
    if (run) {
      const loop = await import('./roadmap-loop.mjs');
      d = loop[ROADMAP_LOCKS[mode]](input, { env: process.env, run });
    } else {
      const loop = await import('./change-loop.mjs');
      d = loop[LOCKS[mode]](input, { env: process.env, events });
    }
  } catch { d = { decision: 'allow', why: 'error' }; }
  logDecision(mode, input, d);
  if (d.decision === 'refuse') block(d.reason);
}

// `ask`: PreToolUse on AskUserQuestion (helper-conductor D-10, AC-6). In an item's session (its first message is the item's marker line, `itemSessionOf`, roadmap-run-preopens-sessions D-10) and in a session whose run is a tick (`roadmapRunOf` gives `roadmap tick`) the call is refused, from
// the main thread and from every agent it handed (they share the transcript); the question goes to the owner as a line (`owner-wait`). Every other session passes, and any
// error of the lock lets the call through.
export const ASK_REFUSAL = 'a roadmap tick never asks the owner: write the question as a line for the owner (owner-wait)';
export const ITEM_ASK_REFUSAL = 'a roadmap item\'s session never asks the owner: write the question as a line for the owner (owner-wait)';
function ask(input) {
  let d;
  try {
    const root = findRoot(input.cwd);
    if (!root || !optedIn(root)) return;
    const events = transcriptEvents(input);
    d = itemSessionOf(events) !== null ? { decision: 'refuse', why: 'item-never-asks', reason: ITEM_ASK_REFUSAL }
      : roadmapRunOf(input, events)?.command === 'roadmap tick' ? { decision: 'refuse', why: 'tick-never-asks', reason: ASK_REFUSAL } : { decision: 'allow', why: 'not-a-tick' };
  } catch { d = { decision: 'allow', why: 'error' }; }
  logDecision('ask', input, d);
  if (d.decision === 'refuse') block(d.reason);
}

// ---------------------------------------------------------------- roadmap

// openspec/roadmap.md: rounds ("## " headings) of checklist lines ("- [ ] <change-id> (after: a, b)"), read for the session report only (it gates
// nothing and is never written here; an unrecognised line is skipped). Returns [{ title, items: [{ id, done, after, text, notes }] }], plus
// `afterMalformed` (the tokens neither `<id>` nor `<roadmap>/<id>`, as written) on an item that has one, or null when there is no roadmap.
export function readRoadmap(root, name = 'default') {
  if (name !== 'default' && !isRoadmapName(name)) return null;
  const file = join(root, roadmapPath(name));
  if (!existsSync(file)) return null;
  return parseRoadmap(readFileSync(file, 'utf8'));
}

// ---------------------------------------------------------------- every roadmap of a repository (multi-roadmaps D-1)

export const ROADMAPS_DIR = 'openspec/roadmaps';
const DEFAULT_ROADMAP_FILE = 'openspec/roadmap.md';
// The one round-label pattern: `isRoundLabel`, `roundLabelOf`, `roadmapRunOf` and the loop's command words all build their match from it.
export const ROUND_LABEL = '[a-z0-9][\\w.-]*';
const NOT_A_NAME = new Set(['stop', 'round', 'default', 'tick']);

// A roadmap's name: lower-case letters, digits and hyphens, that no command word or round number can be mistaken for.
export const isRoadmapName = (name) => typeof name === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(name) && !NOT_A_NAME.has(name) && !/^\d+$/.test(name);
// The repository-relative file of a roadmap.
export const roadmapPath = (name) => (name === 'default' ? DEFAULT_ROADMAP_FILE : `${ROADMAPS_DIR}/${name}.md`);
export function isRoadmapFile(path) {
  if (path === DEFAULT_ROADMAP_FILE) return true;
  const m = String(path).match(/^openspec\/roadmaps\/([^/]+)\.md$/);
  return m !== null && isRoadmapName(m[1]);
}
export const isRoundLabel = (word) => typeof word === 'string' && new RegExp(`^${ROUND_LABEL}$`).test(word.toLowerCase());
// The label of a round title `Round <label>: ...`; null when the title has none or its text is no label.
export function roundLabelOf(title) {
  const m = String(title).match(/^Round\s+([^:]*?)\s*:/i);
  return m && isRoundLabel(m[1]) ? m[1].toLowerCase() : null;
}
// An `after:` token is `<id>` or `<roadmap>/<id>`.
export const afterIdOf = (token) => String(token).slice(String(token).indexOf('/') + 1);
export const afterRoadmapOf = (token) => (String(token).includes('/') ? String(token).slice(0, String(token).indexOf('/')) : null);

// The roadmaps of a source of files: `names` are the repository-relative paths of the `.md` files in the roadmaps folder, `read(file)` the text of a file (or null when absent; it throws when unreadable).
function roadmapsFrom(names, read) {
  const roadmaps = [];
  const invalid = [];
  const take = (name, file) => {
    let text;
    try { text = read(file); } catch { invalid.push({ file, why: 'unreadable' }); return; }
    if (text !== null) roadmaps.push({ name, file, rounds: parseRoadmap(text) });
  };
  take('default', DEFAULT_ROADMAP_FILE);
  const named = [];
  for (const file of names) {
    const stem = file.slice(ROADMAPS_DIR.length + 1, -'.md'.length);
    if (isRoadmapName(stem)) named.push({ name: stem, file });
    else invalid.push({ file, why: 'name' });
  }
  for (const { name, file } of named.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) take(name, file);
  return { roadmaps, invalid };
}
const roadmapFileName = (name) => name.endsWith('.md') && name.length > '.md'.length && !name.includes('/');

// Every roadmap of the working tree: the default first, then the named ones by code point.
export function listRoadmaps(root) {
  let names = [];
  try { names = readdirSync(join(root, ROADMAPS_DIR)).filter(roadmapFileName).map((n) => `${ROADMAPS_DIR}/${n}`); } catch { /* no folder */ }
  const read = (file) => {
    const path = join(root, file);
    if (file === DEFAULT_ROADMAP_FILE && !existsSync(path)) return null;
    return readFileSync(path, 'utf8');
  };
  return roadmapsFrom(names, read);
}

// What the roadmaps say about each other: a Map of roadmap name to a Map of line id to { why, params }, why being `duplicate` (an id on lines of two roadmaps),
// `after-roadmap` (an `after:` token naming a roadmap that is not listed), `after-missing` (the roadmap is listed and has no such id) or `after-malformed` (a token of the line's `afterMalformed`, checked after `duplicate` and before the qualified tokens).
export function crossProblems(roadmaps) {
  const idsOf = (r) => new Set(r.rounds.flatMap((round) => round.items.map((i) => i.id)));
  const ids = new Map(roadmaps.map((r) => [r.name, idsOf(r)]));
  const problems = new Map();
  for (const r of roadmaps) {
    const found = new Map();
    for (const item of r.rounds.flatMap((round) => round.items)) {
      const other = roadmaps.find((o) => o.name !== r.name && ids.get(o.name).has(item.id));
      if (other) { found.set(item.id, { why: 'duplicate', params: { other: other.name } }); continue; }
      if (item.afterMalformed?.length) { found.set(item.id, { why: 'after-malformed', params: { after: item.afterMalformed[0] } }); continue; }
      for (const token of item.after) {
        const target = afterRoadmapOf(token);
        if (target === null) continue;
        if (!ids.has(target)) { found.set(item.id, { why: 'after-roadmap', params: { after: token } }); break; }
        if (!ids.get(target).has(afterIdOf(token))) { found.set(item.id, { why: 'after-missing', params: { after: token } }); break; }
      }
    }
    problems.set(r.name, found);
  }
  return problems;
}

// The name of the first roadmap, in list order, with a line for `id`; null when none.
export const roadmapOfId = (roadmaps, id) => roadmaps.find((r) => r.rounds.some((round) => round.items.some((i) => i.id === id)))?.name ?? null;

// The form of a change id on the roadmap and in the loop's brief: a letter or a digit, then letters, digits, `_`, `.` or `-`.
export const isChangeId = (id) => typeof id === 'string' && /^[A-Za-z0-9][\w.-]*$/.test(id);

// The same parse over roadmap text (`project-loop.mjs` reads a roadmap block with it).
export function parseRoadmap(text) {
  const rounds = [];
  let item = null;
  const notes = [];
  const close = () => { if (item) item.notes = notes.join('\n').trim(); item = null; notes.length = 0; };
  for (const line of String(text).split(/\r?\n/)) {
    const h = line.match(/^##\s+(\S.*?)\s*$/);
    if (h) { close(); rounds.push({ title: h[1], items: [] }); continue; }
    const m = line.match(/^\s*[-*]\s+\[([ xX])\]\s+([A-Za-z0-9][\w.-]*)(?:\s+\(after:\s*([^)]*)\))?(.*)$/);
    if (m && rounds.length > 0) {
      close();
      const tokens = (m[3] || '').split(',').map((d) => d.trim()).filter((d) => d !== '');
      const wellFormed = (d) => /^(?:[a-z0-9][a-z0-9-]*\/)?[A-Za-z0-9][\w.-]*$/.test(d);
      item = { id: m[2], done: m[1] !== ' ', after: tokens.filter(wellFormed), text: m[4].replace(/^\s*[—:-]?\s*/, '').trim(), notes: '' };
      const malformed = tokens.filter((d) => !wellFormed(d));
      if (malformed.length > 0) item.afterMalformed = malformed;
      rounds[rounds.length - 1].items.push(item);
      continue;
    }
    if (item && /^( {2,}|\t)\S/.test(line)) notes.push(line.replace(/^ {2}/, '').replace(/\s+$/, ''));
    else if (item && line.trim() !== '') close();
  }
  close();
  return rounds;
}

function roadmapReport(root) {
  const rounds = readRoadmap(root);
  if (!rounds) return '';
  const all = rounds.flatMap((r) => r.items);
  if (all.length === 0) return '';
  const done = new Set(all.filter((i) => i.done).map((i) => i.id));
  const current = rounds.find((r) => r.items.some((i) => !i.done));
  if (!current) return '[devkit] Roadmap: all rounds done.\n';
  const open = new Set(activeChanges(root));
  const archiveDir = join(root, 'openspec', 'changes', 'archive');
  // `openspec archive` moves a change to archive/YYYY-MM-DD-<id>.
  const archived = new Set((existsSync(archiveDir) ? readdirSync(archiveDir) : [])
    .map((a) => a.match(/^\d{4}-\d{2}-\d{2}-(.+)$/)?.[1]).filter(Boolean));
  const state = (i) => {
    if (!open.has(i.id) && archived.has(i.id)) return 'archived, tick it';
    const waiting = i.after.filter((d) => !done.has(afterIdOf(d)));
    if (waiting.length) return `waiting on ${waiting.join(', ')}`;
    return open.has(i.id) ? 'open' : 'not started';
  };
  const n = current.items.filter((i) => i.done).length;
  return `[devkit] Roadmap: ${current.title} (${n}/${current.items.length} done). Pending:\n`
    + current.items.filter((i) => !i.done).map((i) => `  - ${i.id}: ${state(i)}\n`).join('')
    + 'openspec/roadmap.md only reports; it gates nothing. Tick a change there once it is archived.\n';
}

// ---------------------------------------------------------------- the project's OpenSpec CLI (design D-1)

const OPENSPEC_PACKAGE = '@fission-ai/openspec';
const PIN_SECTIONS = ['dependencies', 'devDependencies', 'optionalDependencies'];

// The main checkout of a worktree: the parent of git's common dir. Null outside a git checkout.
export function mainCheckout(root) {
  try {
    const common = execGit(['-C', root, 'rev-parse', '--path-format=absolute', '--git-common-dir'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return common ? dirname(common) : null;
  } catch { return null; }
}

// The common git directory of a checkout, read with `node:fs` only and no process (helper-conductor D-3): `<root>/.git` a folder → that folder; a file
// `gitdir: <path>` → `<path>/commondir` resolved against `<path>` when it exists, else `<path>`; anything unreadable → null.
export function commonDirOf(root) {
  const dotGit = join(root, '.git');
  try {
    if (statSync(dotGit).isDirectory()) return dotGit;
    const pointer = readFileSync(dotGit, 'utf8').match(/^gitdir:\s*(.+?)\s*$/m)?.[1];
    if (!pointer) return null;
    const gitdir = resolve(root, pointer);
    try { return resolve(gitdir, readFileSync(join(gitdir, 'commondir'), 'utf8').trim()); } catch { return statSync(gitdir).isDirectory() ? gitdir : null; }
  } catch { return null; }
}

// Whether the clone has a conducted roadmap run (helper-conductor D-25, roadmap-run-preopens-sessions D-1): some run file of `localRunFiles(root)` parses and holds an object `task`, or
// holds at least one whole item and has recorded no end. Files only; any error reads as false for that file. A file-only copy of `run-file.mjs`'s `isConducted` and of the whole entry
// and whole end `readRun` keeps (this module is downloaded alone in CI mode and loads no sibling at the top); a test holds the two equal on the same files.
const isRecord = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNullOrText = (v) => v === null || typeof v === 'string';
const wholeItem = (id, e) => isChangeId(id) && isRecord(e) && isNullOrText(e.session) && typeof e.marker === 'string' && /^[0-9a-f]{16}$/.test(e.marker) && typeof e.at === 'string' && isNullOrText(e.refused) && isNullOrText(e.lost);
const wholeEnd = (e) => isRecord(e) && (e.why === 'done' || e.why === 'stopped') && typeof e.at === 'string' && isNullOrText(e.task);
export function conductedOf(root) {
  for (const { file } of localRunFiles(root)) {
    try {
      const parsed = JSON.parse(readFileSync(file, 'utf8'));
      if (!isRecord(parsed)) continue;
      if (isRecord(parsed.task)) return true;
      if (isRecord(parsed.items) && Object.entries(parsed.items).some(([id, e]) => wholeItem(id, e)) && !wholeEnd(parsed.ended)) return true;
    } catch { /* a missing or broken run file is no run */ }
  }
  return false;
}

// The run file of a roadmap, as `runFilePath` names it but read from the files only: `<common dir>/devkit/roadmap-run.json` for `default`,
// `roadmap-run-<name>.json` for a named roadmap, null with no common dir.
export function localRunFilePath(root, roadmap = 'default') {
  const common = commonDirOf(root);
  return common === null ? null : join(common, 'devkit', roadmap === 'default' ? 'roadmap-run.json' : `roadmap-run-${roadmap}.json`);
}

// `runFiles` with `node:fs` only: [{ name, file }], the default always (its file existing or not), then every `roadmap-run-<name>.json` of that folder whose
// name passes `isRoadmapName`, sorted by name; [] with no common dir.
export function localRunFiles(root) {
  const defaultFile = localRunFilePath(root);
  if (defaultFile === null) return [];
  let names = [];
  try { names = readdirSync(dirname(defaultFile)); } catch { /* no folder: only the default run */ }
  const named = names.map((n) => /^roadmap-run-(.+)\.json$/.exec(n)?.[1]).filter((n) => n !== undefined && isRoadmapName(n)).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return [{ name: 'default', file: defaultFile }, ...named.map((name) => ({ name, file: localRunFilePath(root, name) }))];
}

// The range of @fission-ai/openspec a package.json declares, or null (also when the file is unreadable).
function declaredPin(packageJson) {
  try {
    const pkg = JSON.parse(readFileSync(packageJson, 'utf8'));
    for (const section of PIN_SECTIONS) {
      const range = pkg?.[section]?.[OPENSPEC_PACKAGE];
      if (typeof range === 'string') return range;
    }
  } catch { /* no file, or not JSON: no pin declared there */ }
  return null;
}

// Which OpenSpec CLI the packs start for the checkout `root`: the project's installed one when there is one,
// the one on PATH when the project pins none, an { error } when it declares a pin that is not installed.
export function openspecCli(root) {
  const main = mainCheckout(root);
  const roots = main && main !== root ? [root, main] : [root];
  for (const r of roots) {
    const bin = join(r, 'node_modules', '.bin', 'openspec');
    if (existsSync(bin)) return { bin, where: bin, pinned: true };
  }
  for (const r of roots) {
    const file = join(r, 'package.json');
    const range = declaredPin(file);
    if (range !== null) {
      return { error: `the project pins ${OPENSPEC_PACKAGE} ${range} in ${file} but it is not installed; run the project install (npm install, or its package manager) and run again` };
    }
  }
  return { bin: 'openspec', where: 'PATH', pinned: false };
}

// Null when `versionText` is an OpenSpec 2.x, else the message that refuses it.
export function openspecRefusal(cli, versionText) {
  const version = /\d+\.\d+\.\d+\S*/.exec(versionText ?? '')?.[0];
  if (version?.split('.')[0] === '2') return null;
  if (cli.pinned) {
    return `openspec ${version ?? 'with no readable version'} at ${cli.where} is not supported: devkit needs OpenSpec 2.x; move the project's pin to 2.x (npm i -D ${OPENSPEC_PACKAGE}@2)`;
  }
  if (!version) return `cannot read the openspec version from "${String(versionText ?? '').trim().slice(0, 60)}"`;
  return `openspec ${version} is not supported: flow-check reads OpenSpec 2.x`;
}

// The one line the session prints over a CLI it cannot use, or null when the CLI is usable (a PATH one is not checked).
function cliRefusalLine(root, cli) {
  if (cli.error) return cli.error;
  if (!cli.pinned) return null;
  let text = '';
  try {
    text = execFileSync(cli.bin, ['--version'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000 });
  } catch { /* an unreadable version is refused below */ }
  return openspecRefusal(cli, text);
}

function session(input) {
  const root = findRoot(input.cwd);
  if (!root || !optedIn(root)) return;
  sessionChange(root);
  let report = '';
  try { report = roadmapReport(root); } catch { /* a broken roadmap never breaks the hook */ }
  process.stdout.write(report);
}

function sessionChange(root) {
  const ch = resolveChange(root);
  if (!ch) return;
  if (ch.ambiguous) {
    process.stdout.write(`[devkit] Open OpenSpec changes: ${ch.ambiguous.join(', ')}. Ask which one to work on; the branch name (or DEVKIT_CHANGE) selects it for the guards.\n`);
    return;
  }
  const cli = openspecCli(root);
  const refusal = cliRefusalLine(root, cli);
  if (refusal) {
    process.stdout.write(`[devkit] ${refusal}\n`);
    return;
  }
  let status = '';
  try {
    status = execFileSync(cli.bin, ['status', '--change', ch.name],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000 });
  } catch { /* openspec not installed: still point at the change */ }
  process.stdout.write(`[devkit] Active OpenSpec change: ${ch.name} (schema ${changeSchema(root, ch.name)}).\n${status}`
    + `Follow the schema: \`/devkit change\` runs a change from your request to its archive (\`ship-change\` still finishes a change begun under the previous script), and \`flow-check\` is the read-only readout of the stages (\`node ${dirname(fileURLToPath(import.meta.url))}/flow-check.mjs ${ch.name}\` says which passed and which is next); \`openspec instructions <artifact> --change <name>\` says how each stage is written. `
    + 'A stage\'s instruction names its role; in Claude Code a role is the devkit-core agent of the same name, dispatched with the Agent tool (`owner` is you asking the owner, `change-coordinator` is this session, `review-bench` is the review-change skill). '
    + 'Gate files have one writer each (readiness.md: plan-readiness-reviewer; reviews/<reviewer>.md: that reviewer; evidence.md: pr-verifier); '
    + 'in the devkit schema, product code is written by tdd-implementer after readiness is APPROVED. Dispatch those agents with the Agent tool.\n');
}

// The devkit-reviews check (deliver-check --ci): readiness, then contract items
// 1-4 with the staleness rule. Imported dynamically so this file keeps no static
// import of deliver-check.mjs, which imports it. Without deliver-check.mjs and
// merge-setup.mjs (which deliver-check.mjs imports) in the same folder it fails closed.
async function ci() {
  let ciMain;
  try {
    ({ ciMain } = await import('./deliver-check.mjs'));
  } catch (e) {
    if (e?.code !== 'ERR_MODULE_NOT_FOUND') throw e;
    console.error('devkit ci: guard.mjs ci needs deliver-check.mjs and merge-setup.mjs in the same folder (download all three; see docs/openspec-flow.md#ci)');
    process.exitCode = 1;
    return;
  }
  const r = ciMain(process.argv.slice(3));
  process.stdout.write(r.stdout);
  process.stderr.write(r.stderr);
  process.exitCode = r.code;
}

// The exit code of a crash of `bash`, `edit` or `agent` (docs/adr/0058-guard-bash-crash-fails-closed.md, docs/adr/guard-edit-agent-crash-fails-closed.md):
// 2, which blocks the call, in a session's project that opted in or where that cannot be told; 1 where it clearly did not. It never throws.
function crashExit(input) {
  try {
    const root = findRoot(input?.cwd);
    return root && optedIn(root) ? 2 : 1;
  } catch {
    return 2;
  }
}

// Run a mode only when executed directly, so other scripts can import the
// helpers above without inheriting the dispatch (or DEVKIT_BYPASS's exit 0).
// Symlinked paths (plugin caches) are resolved before comparing.
function isMain() {
  try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; }
}

// The modes whose own crash blocks the call.
const CRASH_GUARDED = { edit: guardEdit, bash: guardBash, agent: (input) => lock('agent', input) };

if (isMain()) {
  // Not awaited at the top level: deliver-check.mjs imports this file, and a
  // top-level await here would wait on an import that waits on this module.
  if (mode === 'ci') ci().then(() => process.exit(process.exitCode || 0));
  else if (process.env.DEVKIT_BYPASS === '1') process.exit(0);
  else if (Object.hasOwn(CRASH_GUARDED, mode)) {
    const input = readStdin();
    Promise.resolve()
      .then(() => CRASH_GUARDED[mode](input))
      .then(() => process.exit(process.exitCode || 0))
      .catch((err) => { process.stderr.write(`devkit guard: ${err?.message ?? err}\n`); process.exit(crashExit(input)); });
  }
  else if (mode === 'session') session(readStdin());
  else if (mode === 'ask') ask(readStdin());
  else if (Object.hasOwn(LOCKS, mode)) lock(mode, readStdin());
}
