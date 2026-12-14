// The loader of the review round's rules, and the CLI of the `agents` path.
// The rules live once, in review-round.workflow.js (between the rules markers);
// this module reads that section and exports what it defines.
import { readFileSync, existsSync, realpathSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve, isAbsolute, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execGit } from './git-seam.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const SCRIPT_FILE = join(here, 'review-round.workflow.js');

const NAMES = [
  'VERIFIERS', 'verifyJobs', 'groupVotes', 'writeMismatch', 'STAGE1_SCHEMA', 'VOTE_SCHEMA', 'WRITE_SCHEMA', 'validateArgs', 'validateStage1', 'needsVerification', 'isRefutation',
  'decide', 'oneLine', 'findingLine', 'outcomeOf', 'consensusOf', 'reviewerPrompt', 'verifierPrompt', 'writerPrompt', 'routeLine', 'consolidate', 'isHeaderLine', 'withoutHeaderLines', 'withoutSummary', 'summaryLine', 'writeJobs', 'ownerLine', 'verdictFileOf', 'withReviewSection',
];
const BEGIN = /^\/\/ ---- rules: begin.*$/m;
const END = /^\/\/ ---- rules: end.*$/m;

export function loadRules(file = SCRIPT_FILE) {
  const notFound = () => new Error(`review usage: rules section not found in ${file}`);
  const text = readFileSync(file, 'utf8');
  const begin = BEGIN.exec(text);
  const end = END.exec(text);
  if (!begin || !end || end.index < begin.index) throw notFound();
  const section = text.slice(begin.index + begin[0].length, end.index);
  let rules;
  try {
    rules = new Function(`${section}\nreturn { ${NAMES.join(', ')} };`)();
  } catch {
    throw notFound();
  }
  if (NAMES.some((n) => rules[n] === undefined)) throw notFound();
  return rules;
}

export const {
  VERIFIERS, verifyJobs, groupVotes, writeMismatch, STAGE1_SCHEMA, VOTE_SCHEMA, WRITE_SCHEMA, validateArgs, validateStage1, needsVerification, isRefutation,
  decide, oneLine, findingLine, outcomeOf, consensusOf, reviewerPrompt, verifierPrompt, writerPrompt, routeLine, consolidate, isHeaderLine, withoutHeaderLines, withoutSummary, summaryLine, writeJobs, ownerLine, verdictFileOf, withReviewSection,
} = loadRules();

// ---- the CLI --------------------------------------------------------------
// node review-round.mjs <stage1|verify|outcomes|consolidate|review-md|check-file|tree> --input <json file>
// JSON on stdout; exit 0 ok, 2 check-file mismatch, 3 usage or input error.
// review-md: { file, args, consensus, text } -> { file, header }: writes the round's section and the stage header on line 1 of `file`
// (review.md, created when missing); nothing is written on an error.
// tree: { root } -> { head, dirty }, the worktree's head sha and the uncommitted paths that mark a verdict's
// Commit: line (args.head and args.dirty of a round).
// stage1: { args, answerDir? } -> each job gains answerFile (<answerDir>/<reviewer>.json), the answer-file line in its prompt
// (the line that asks the reviewer to write its stage-1 object there) and promptFile (<answerDir>/<reviewer>.stage1.prompt.md),
// a file the command writes holding the job's prompt byte for byte.
// outcomes: { args, stage1 | stage1Files, votes?, answerDir? } -> { outcomes, failed, verifiersFailed, jobs }; with answerDir each
// job gains promptFile (<answerDir>/<reviewer>.stage3.prompt.md), written the same way. answerDir is an absolute folder, created
// when missing; without it neither command writes a file. verify and outcomes take stage1Files ({ <reviewer>: <absolute path> })
// in place of stage1: the script reads each answer file, so the session never retypes an answer.
// owner: { changeDir, scope, round } -> { owner }, the owner's words recorded in <changeDir>/declared.json for a round above 2
// of the scope (`review`, or `resolution` in a resolution call): { owner: { round, scope, words } }, or { owner: null } for a
// round 1 or 2; refused (exit 3) when the record holds no words for that round and scope. Its `owner` is `args.owner` unchanged.
// inputs: { stage: verify|outcomes|finish, args, answerDir, votes?, notes? } -> { files: { <name>: <absolute path> } }, the input files of
// `verify` (verify.json), `outcomes` (outcomes.json, with answerDir), `check-file` (check-file-<reviewer>.json, one per reviewer with an
// outcome) and `consolidate` (consolidate.json, notes as given, [] when absent), written under <answerDir>/inputs/ from the answer files
// <answerDir>/<reviewer>.json; refused (exit 3, nothing written) for another stage, a missing or relative answerDir, notes with another stage than finish, or notes not a list of non-blank strings; a missing answer
// file keeps its reviewer (a failed review for verify and outcomes) and gives one `review inputs warning:` line on stderr.
// Every subcommand passes `args` through the rules' validateArgs unchanged: an optional `args.limit` (the loop's round limit,
// 2 when absent) reaches the prompts and the consolidated text as it does on the workflow path.

const SUBCOMMANDS = ['stage1', 'verify', 'outcomes', 'consolidate', 'review-md', 'check-file', 'tree', 'owner', 'inputs'];
const VERIFIER = 'devkit-core:finding-verifier';

const usage = (what) => new Error(`review usage: ${what}`);
const invalid = (what) => new Error(`review input invalid: ${what}`);
const mismatch = (file, what) => new Error(`review file mismatch: ${file}: ${what}`);
const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// The last fenced json block of a reply, parsed; null when there is none or it does not parse.
function lastJsonBlock(text) {
  const last = [...text.matchAll(/```json[^\n]*\n([\s\S]*?)```/g)].at(-1);
  if (!last) return null;
  try { return JSON.parse(last[1]); } catch { return null; }
}

// An object, a text holding a fenced json block, or null: anything else is a bad call.
function valueOf(raw, what) {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'string') return lastJsonBlock(raw);
  if (plain(raw)) return raw;
  throw invalid(`${what} must be an object, a text or null`);
}

const failedReview = (reviewer) => ({ reviewer, stage: 'review', error: `review stage failed: ${reviewer} review` });

// Splits the bench into the reviewers whose stage 1 is usable and the ones that failed.
function readStage1(args, stage1) {
  if (!plain(stage1)) throw invalid('stage1 must be an object keyed by reviewer');
  const passed = [];
  const failed = [];
  for (const entry of args.bench) {
    const value = valueOf(stage1[entry.reviewer], `stage1.${entry.reviewer}`);
    let normalized = null;
    if (value) {
      try { normalized = validateStage1(entry.reviewer, value, args.head); } catch { normalized = null; }
    }
    if (normalized) passed.push({ entry, stage1: normalized });
    else failed.push(failedReview(entry.reviewer));
  }
  return { passed, failed };
}

// The file a reviewer's stage-1 answer is written to: the one rule of `stage1` and `inputs`.
const answerFileOf = (answerDir, reviewer) => join(answerDir, `${reviewer}.json`);

const answerLine = (file) => `On this path the round reads your stage-1 object from a file: before you reply, write the same object, as JSON alone, to ${file} with the Write tool; it is the one file you write in this stage.`;

function checkAnswerDir(answerDir) {
  if (answerDir !== undefined && (typeof answerDir !== 'string' || !answerDir.trim() || !isAbsolute(answerDir))) {
    throw invalid('answerDir must be an absolute folder');
  }
}

// With an answerDir, each job's prompt is also written, as it is, to <answerDir>/<reviewer>.<stage>.prompt.md and the job names
// that file as promptFile; the session hands the agent the path instead of pasting the prompt.
function withPromptFiles(jobs, answerDir, stage) {
  if (answerDir === undefined) return jobs;
  mkdirSync(answerDir, { recursive: true });
  return jobs.map((job) => {
    const promptFile = join(answerDir, `${job.reviewer}.${stage}.prompt.md`);
    writeFileSync(promptFile, job.prompt);
    return { ...job, promptFile };
  });
}

function stage1Command({ args, answerDir }) {
  const a = validateArgs(args);
  checkAnswerDir(answerDir);
  const jobs = a.bench.map((entry) => {
    const job = { reviewer: entry.reviewer, agentType: `devkit-core:${entry.reviewer}`, prompt: reviewerPrompt(a, entry) };
    if (answerDir === undefined) return job;
    const answerFile = answerFileOf(answerDir, entry.reviewer);
    return { ...job, answerFile, prompt: `${job.prompt}\n${answerLine(answerFile)}` };
  });
  return { jobs: withPromptFiles(jobs, answerDir, 'stage1') };
}

// The answer files of stage 1 as a `stage1` object: the whole text as JSON, else its last fenced json block, else null
// (a read error too), which readStage1 makes a failed review.
function readStage1Files(stage1Files) {
  if (!plain(stage1Files) || !Object.values(stage1Files).every((p) => typeof p === 'string' && isAbsolute(p))) {
    throw invalid('stage1Files must map each reviewer to an absolute path');
  }
  const stage1 = {};
  for (const [reviewer, path] of Object.entries(stage1Files)) {
    let text = null;
    try { text = readFileSync(path, 'utf8'); } catch { /* an unreadable file is a failed review */ }
    if (text === null) { stage1[reviewer] = null; continue; }
    let value;
    try { value = JSON.parse(text); } catch { value = lastJsonBlock(text); }
    stage1[reviewer] = plain(value) ? value : null;
  }
  return stage1;
}

// `stage1` as given, or the one the answer files hold; both is a bad call.
function stage1Of(stage1, stage1Files) {
  if (stage1 !== undefined && stage1Files !== undefined) throw invalid('give stage1 or stage1Files, not both');
  return stage1Files === undefined ? stage1 : readStage1Files(stage1Files);
}

function verifyCommand({ args, stage1, stage1Files }) {
  const a = validateArgs(args);
  const { passed, failed } = readStage1(a, stage1Of(stage1, stage1Files));
  const jobs = verifyJobs(a, passed).map((j) => ({ reviewer: j.reviewer, id: j.id, k: j.k, agentType: VERIFIER, prompt: j.prompt }));
  return { jobs, failed };
}

function outcomesCommand({ args, stage1, stage1Files, votes, answerDir }) {
  const a = validateArgs(args);
  checkAnswerDir(answerDir);
  const { passed, failed } = readStage1(a, stage1Of(stage1, stage1Files));
  if (votes !== undefined && !plain(votes)) throw invalid("votes must be an object keyed '<reviewer>#<id>'");
  const outcomes = passed.map((p) => {
    const byId = {};
    for (const finding of p.stage1.findings.filter(needsVerification)) {
      const key = `${p.entry.reviewer}#${finding.id}`;
      const list = (votes || {})[key];
      if (list !== undefined && !Array.isArray(list)) throw invalid(`votes['${key}'] must be a list`);
      byId[finding.id] = (list || []).map((v) => valueOf(v, `votes['${key}'] entry`));
    }
    return outcomeOf(a, p.stage1, byId);
  });
  return { outcomes, failed, verifiersFailed: outcomes.reduce((sum, o) => sum + o.voteFailures, 0), jobs: withPromptFiles(writeJobs(a, outcomes), answerDir, 'stage3') };
}

const INPUT_STAGES = ['verify', 'outcomes', 'finish'];
const goodNotes = (notes) => Array.isArray(notes) && notes.every((n) => typeof n === 'string' && n.trim() !== '');

// The later inputs of an `agents` round, written from the answer files under <answerDir>/inputs/ so the session never builds them by hand.
function inputsCommand({ stage, args, answerDir, votes, notes }) {
  if (!INPUT_STAGES.includes(stage)) throw invalid('stage must be verify, outcomes or finish');
  if (notes !== undefined && stage !== 'finish') throw invalid('notes belong to stage finish');
  if (notes !== undefined && !goodNotes(notes)) throw invalid('notes must be a list of strings');
  const a = validateArgs(args);
  if (answerDir === undefined) throw invalid('answerDir must be an absolute folder');
  checkAnswerDir(answerDir);
  const stage1Files = Object.fromEntries(a.bench.map((e) => [e.reviewer, answerFileOf(answerDir, e.reviewer)]));
  const missing = Object.entries(stage1Files).filter(([, path]) => !existsSync(path));
  let values;
  if (stage === 'verify') {
    values = { verify: { args, stage1Files } };
  } else {
    const { outcomes, failed } = outcomesCommand({ args, stage1Files, votes });
    if (stage === 'outcomes') {
      values = { outcomes: { args, stage1Files, votes: votes ?? {}, answerDir } };
    } else {
      values = Object.fromEntries(outcomes.map((o) => [`check-file-${o.reviewer}`, { file: verdictFileOf(a, o.reviewer), outcome: o }]));
      values.consolidate = { args, outcomes, failed, notes: notes ?? [] };
    }
  }
  const inputsDir = join(answerDir, 'inputs');
  mkdirSync(inputsDir, { recursive: true });
  const files = {};
  for (const [name, value] of Object.entries(values)) {
    files[name] = join(inputsDir, `${name}.json`);
    writeFileSync(files[name], `${JSON.stringify(value, null, 2)}\n`);
  }
  if (missing.length) {
    process.stderr.write(`review inputs warning: no stage-1 answer file for ${missing.map(([r]) => r).join(', ')} (${missing.map(([, p]) => p).join(', ')}); verify and outcomes count it as a failed review\n`);
  }
  return { files };
}

function consolidateCommand({ args, outcomes, failed, notes }) {
  const a = validateArgs(args);
  if (!Array.isArray(outcomes)) throw invalid('outcomes must be a list');
  if (failed !== undefined && !Array.isArray(failed)) throw invalid('failed must be a list');
  if (notes !== undefined && !Array.isArray(notes)) throw invalid('notes must be a list');
  return consolidate({ args: a, outcomes, failed: failed || [], notes: notes || [] });
}

function reviewMdCommand({ file, args, consensus, text }) {
  if (typeof file !== 'string' || !file) throw invalid('file must be a path');
  const next = withReviewSection(existsSync(file) ? readFileSync(file, 'utf8') : '', { args, consensus, text });
  writeFileSync(file, next);
  return { file, header: next.split('\n', 1)[0] };
}

// Line 1, line 2 and every blocking or important line of the outcome, as the writer was asked to write them.
function checkFileCommand({ file, outcome }) {
  if (typeof file !== 'string' || !file) throw invalid('file must be a path');
  if (!plain(outcome) || typeof outcome.verdict !== 'string' || typeof outcome.commit !== 'string' || !Array.isArray(outcome.lines)) {
    throw invalid('outcome must hold verdict, commit and lines');
  }
  if (!existsSync(file)) throw mismatch(file, 'the file does not exist');
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  const verdict = `Verdict: ${outcome.verdict}`;
  if (lines[0] !== verdict) throw mismatch(file, `line 1 is "${lines[0] ?? ''}", expected "${verdict}"`);
  const commit = `Commit: ${outcome.commit}${outcome.uncommitted ? ' (uncommitted changes)' : ''}`;
  if (lines[1] !== commit) throw mismatch(file, `line 2 is "${lines[1] ?? ''}", expected "${commit}"`);
  const second = lines.findIndex((l, i) => i > 1 && isHeaderLine(l));
  if (second >= 0) throw mismatch(file, `line ${second + 1} begins with ${lines[second].trim().split(':')[0]}:, which only lines 1 and 2 may`);
  const have = new Set(lines.map((l) => l.trimEnd()));
  for (const line of outcome.lines.filter((l) => /^- \[(?:blocking|important)\]/.test(l))) {
    if (!have.has(line)) throw mismatch(file, `missing the line "${line.slice(0, 120)}"`);
  }
  return { ok: true };
}

// The uncommitted paths that count, as plugins/openspec/hooks/deliver-check.mjs#dirtyPaths counts them (devkit-core
// installs alone, so this is a copy; deliver-check.test.mjs holds the two to the same trees): a tracked path outside
// openspec/ (both paths of a rename or copy), an untracked path outside openspec/ and .claude/.
function dirtyPaths(root) {
  const entries = execGit(['-C', root, 'status', '--porcelain', '-z', '-uall'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).split('\0').filter(Boolean);
  const dirty = [];
  for (let i = 0; i < entries.length; i++) {
    const xy = entries[i].slice(0, 2);
    const path = entries[i].slice(3);
    const moved = /[RC]/.test(xy) ? entries[++i] : null;
    if (xy === '??') {
      if (!path.startsWith('openspec/') && !path.startsWith('.claude/')) dirty.push(path);
      continue;
    }
    for (const p of [path, moved]) if (p && !p.startsWith('openspec/')) dirty.push(p);
  }
  return dirty;
}

// The head sha and the uncommitted paths that count of the worktree at `root`.
export function treeState(root) {
  if (typeof root !== 'string' || !root) throw invalid('root must be a path');
  const at = resolve(root);
  let head;
  try {
    head = execGit(['-C', at, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {
    throw invalid(`${at} is not a git worktree with a commit`);
  }
  return { head, dirty: dirtyPaths(at) };
}

const treeCommand = ({ root }) => treeState(root);

// The owner's words of a round above 2, read from <changeDir>/declared.json by the rules of
// plugins/openspec/hooks/deliver-check.mjs#readDeclared (devkit-core installs alone, so this is a copy;
// deliver-check.test.mjs holds the two readings together): a missing file holds no entry, an unreadable one refuses.
function declaredSteps(file) {
  if (!existsSync(file)) return [];
  const refused = (reason) => invalid(`${file}: ${reason}`);
  let text;
  try { text = readFileSync(file, 'utf8'); } catch (e) { throw refused(`cannot read declared.json: ${e.code ?? e.message}`); }
  if (text.trim() === '') throw refused('declared.json is empty');
  let value;
  try { value = JSON.parse(text); } catch { throw refused('declared.json is not JSON'); }
  if (!plain(value)) throw refused('declared.json holds no object');
  if (value.version !== 1) throw refused(`declared.json has version ${JSON.stringify(value.version)}, not 1`);
  if (!Array.isArray(value.steps)) throw refused('declared.json has no list of steps');
  return value.steps;
}

export function recordedOwner({ changeDir, scope, round }) {
  if (typeof changeDir !== 'string' || !changeDir) throw invalid('changeDir must be a path');
  if (scope !== 'review' && scope !== 'resolution') throw invalid('scope must be review or resolution');
  if (!Number.isInteger(round) || round < 1) throw invalid('round must be a whole number of 1 or more');
  if (round <= 2) return { owner: null };
  const dir = resolve(changeDir);
  const file = join(dir, 'declared.json');
  const match = declaredSteps(file).filter((s) => plain(s) && s.key === 'review-round' && (s.scope ?? 'review') === scope
    && s.round === round && typeof s.words === 'string' && s.words.trim() !== '').at(-1);
  if (!match) throw invalid(`round ${round} needs the owner's authorization: ${file} records no words for round ${round} of scope ${scope} (change-loop.mjs declare ${basename(dir)} review-round)`);
  return { owner: { round, scope, words: match.words } };
}

const COMMANDS = {
  stage1: stage1Command, verify: verifyCommand, outcomes: outcomesCommand,
  consolidate: consolidateCommand, 'review-md': reviewMdCommand, 'check-file': checkFileCommand, tree: treeCommand, owner: recordedOwner, inputs: inputsCommand,
};

function readInput(file) {
  let text;
  try { text = readFileSync(file, 'utf8'); } catch (e) { throw usage(`cannot read ${file}: ${e.code ?? e.message}`); }
  let input;
  try { input = JSON.parse(text); } catch { throw invalid(`${file} is not JSON`); }
  if (!plain(input)) throw invalid(`${file} must hold a JSON object`);
  return input;
}

export function main(argv) {
  const [sub, flag, file] = argv;
  if (!SUBCOMMANDS.includes(sub)) throw usage(`expected one of ${SUBCOMMANDS.join(', ')}, got ${sub ?? 'nothing'}`);
  if (flag !== '--input' || !file) throw usage(`${sub} needs --input <json file>`);
  return COMMANDS[sub](readInput(file));
}

function runCli() {
  try {
    process.stdout.write(`${JSON.stringify(main(process.argv.slice(2)))}\n`);
  } catch (e) {
    const message = String(e?.message ?? e);
    if (/^review file mismatch:/.test(message)) { process.stderr.write(`${message}\n`); process.exit(2); }
    if (/^review (usage|input invalid):/.test(message)) { process.stderr.write(`${message}\n`); process.exit(3); }
    throw e;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) runCli();
