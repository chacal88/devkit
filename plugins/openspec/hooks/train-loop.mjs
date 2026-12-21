#!/usr/bin/env node
// train-loop: the departure of a delivery train and its next action (ADR 0022, delivery-train D-3, D-5, D-7, D-8).
//
//   node train-loop.mjs next   --lang <l> [--after <progressKey>]
//   node train-loop.mjs depart --lang <l> [--update] [--leave <n> --why <reason>]...
//   node train-loop.mjs wait   --lang <l>
//
// `next` derives everything from files, git and GitHub on each call and prints ONE JSON action `{ version: 1, kind:
// 'session' | 'end', step, detail, reply, end?, progressKey }` (exit 0 an action, 1 a wait, 2 blocked, 3 unreadable, as the
// change loop). `depart` cuts `train/<n>` from the base branch, joins the boarded heads in order, runs the project's
// whole-suite command once, bisects a red train, writes the record and commits it (an empty train and a red base write their record uncommitted under the git common dir instead); it pushes nothing: the push, the pull
// request and auto-merge are steps `next` hands to the session. `depart --update` brings the base into an open train.
// `--leave <n> --why <reason>`, one pair per pull request, asks the departure to take boarded pull requests off; a bad
// request is refused (exit 2, `result: refused`) before anything is built. `wait`
// polls `next` and prints the action once it differs from the first one. No dependencies of its own: it imports the
// delivery checker, the merge setup reader and the loop's message table.

import { closeSync, existsSync, lstatSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, unlinkSync, writeFileSync, writeSync } from 'node:fs';
import { dirname, isAbsolute, join, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { spawnGit } from './guard.mjs';
import { joinHead, joinPaths, dropHead, JoinError } from './train-head.mjs';
import { archiveIdOfHead, collectState, nextStep, parseTrainRecord, staleness, checksItem, makeGh, readContents, branchNamesChange, listWorktrees, fencedLines, fenceBlocks, TRAIN_BRANCH } from './deliver-check.mjs';
import { mergeSetup, ghError, withoutSetupPointer } from './merge-setup.mjs';
import { readDevkitSettings, projectGate, render, normalizeLang, cleanOf, mainRoot, defaultBase, exitCodeOf } from './change-loop.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SELF = fileURLToPath(import.meta.url);
const RELEASE_MERGE = join(HERE, 'release-merge.mjs');

// Something git or GitHub did not answer, or a step that failed: the departure stops with the message.
export class TrainError extends Error {
  constructor(message) { super(message); this.name = 'TrainError'; }
}

// A command line the script does not take.
export class TrainUsageError extends TrainError {
  constructor(message) { super(message); this.name = 'TrainUsageError'; }
}

export const LOCK_STALE_MS = 6 * 60 * 60 * 1000;
const MAX_BUFFER = 256 * 1024 * 1024;
const FAILURE_LINES = 80;
const REPORT_DIR = 'DEVKIT_TRAIN_REPORT_DIR';
// The limits of what a record keeps of a red run (train-failure-record D-5): the first four per owner, the last, of D-9, over
// the failing-test text of one record, which is the train pull request's body.
const ERROR_LINES = 20;
const TESTS_NAMED = 50;
const TAP_BYTES = 262144;
const TAP_FILES = 20;
const TESTS_TEXT_CHARS = 40000;
const TAP_NAME_BYTES = 200; // a kept TAP file's name, in bytes of UTF-8 (D-4)
const NAMES_LIST_CHARS = 4000; // each list of an owner that names items one by one (D-5)
const NAMES_TEXT_CHARS = 12000; // every list that names items one by one, over one record (train-record-list-budget)
const BODY_CHARS = 65000; // the train pull request's body, under GitHub's 65,536 characters
const BODY_FILE = 'devkit-train-body.md';

// ---------------------------------------------------------------- running things

function run(cwd, command, args, env) {
  const r = spawnSync(command, args, { cwd, env, encoding: 'utf8', maxBuffer: MAX_BUFFER });
  if (r.error) throw new TrainError(`${command} ${args.join(' ')} could not run: ${r.error.message}`);
  return r;
}
function gitRun(cwd, env, ...args) {
  const r = spawnGit(args, { cwd, env, encoding: 'utf8', maxBuffer: MAX_BUFFER });
  if (r.error) throw new TrainError(`git ${args.join(' ')} could not run: ${r.error.message}`);
  return r;
}
function gitOut(cwd, env, ...args) {
  const r = gitRun(cwd, env, ...args);
  if (r.status !== 0) throw new TrainError(`git ${args.join(' ')} failed: ${(r.stderr || r.stdout).trim().split('\n')[0] || `exit ${r.status}`}`);
  return r.stdout.trim();
}
const gitOk = (cwd, env, ...args) => gitRun(cwd, env, ...args).status === 0;

// The last lines of what a suite printed, stdout then stderr.
// The runner's summary line of a passing file (`pass <seconds>s <file>`, scripts/test-suite.mjs) is left out of the tail, so the
// window holds the failing files, the `suite:` line and the output before them.
const PASS_LINE = /^pass \d+(?:\.\d+)?s /;
const tailOf = (text) => text.replace(/\n+$/, '').split('\n').filter((line) => !PASS_LINE.test(line)).slice(-FAILURE_LINES).join('\n');

// `runSuite(worktree, suite, env, reportDir)`: the project's whole-suite command through the shell, no timeout. With a
// `reportDir` the command finds it in DEVKIT_TRAIN_REPORT_DIR and `report` is what it left there (`readReport`); without
// one it gets no variable, an outer value included, and `report` is null. `ok` is the exit code alone.
export function runSuite(worktree, suite, env = process.env, reportDir = null) {
  const clean = cleanOf(env);
  delete clean[REPORT_DIR];
  if (reportDir) clean[REPORT_DIR] = reportDir;
  const r = spawnSync('sh', ['-c', suite], { cwd: worktree, env: clean, encoding: 'utf8', maxBuffer: MAX_BUFFER });
  if (r.error) throw new TrainError(`the suite could not run: ${r.error.message}`);
  return { ok: r.status === 0, output: tailOf(`${r.stdout ?? ''}${r.stderr ?? ''}`), report: reportDir ? readReport(reportDir) : null };
}

// ---------------------------------------------------------------- the suite's report (train-failure-record D-1)

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const listOf = (value, holds) => Array.isArray(value) && value.every((entry) => isObject(entry) && typeof entry.file === 'string' && holds(entry));
const isFailedTest = (t) => (typeof t.name === 'string' || t.name === null) && typeof t.error === 'string';
const isTapEntry = (t) => typeof t.path === 'string';
const byFile = (a, b) => (a.file < b.file ? -1 : Number(a.file > b.file));

// The real path of a report's TAP file, or null when it is not a regular file inside the folder. A symbolic link is none.
function tapInside(dir, path) {
  if (isAbsolute(path) || path.split('/').includes('..')) return null;
  try {
    const at = join(dir, path);
    if (!lstatSync(at).isFile()) return null;
    const real = realpathSync(at);
    return real.startsWith(`${realpathSync(dir)}${sep}`) ? real : null;
  } catch { return null; }
}

// One report file: { tests, taps } or { why }, the fixed reason of the first check it fails. No text of the report is in `why`.
function readReportFile(dir, name) {
  let text;
  try { text = readFileSync(join(dir, name), 'utf8'); } catch { return { why: 'not readable' }; }
  let value = null;
  try { value = JSON.parse(text); } catch { /* stays null: not JSON */ }
  if (!isObject(value)) return { why: 'not JSON' };
  if (value.version !== 1) return { why: 'version is not 1' };
  if (!listOf(value.tests, isFailedTest) || !listOf(value.taps, isTapEntry)) return { why: 'not the shape of version 1' };
  const taps = [];
  for (const [i, tap] of value.taps.entries()) {
    const from = tapInside(dir, tap.path);
    if (from === null) return { why: `taps[${i}].path is outside the report folder or no regular file` };
    taps.push({ file: tap.file, from });
  }
  return { tests: value.tests.map(({ file, name: test, error }) => ({ file, name: test, error })), taps };
}

// What a suite left in its report folder: `{ tests, taps: [{ file, from }], unread: [{ name, why }] }`, merged over its
// top-level `*.json` files in name order and sorted by test file (the first TAP of a file is kept); null when there is none.
export function readReport(dir) {
  let names = [];
  try { names = readdirSync(dir).filter((n) => n.endsWith('.json')).sort(); } catch { /* the suite removed its folder: no report */ }
  if (names.length === 0) return null;
  let tests = [];
  const taps = new Map();
  const unread = [];
  for (const name of names) {
    const read = readReportFile(dir, name);
    if (read.why) { unread.push({ name, why: read.why }); continue; }
    tests = tests.concat(read.tests);
    for (const tap of read.taps) if (!taps.has(tap.file)) taps.set(tap.file, tap);
  }
  return { tests: tests.sort(byFile), taps: [...taps.values()].sort(byFile), unread };
}

// ---------------------------------------------------------------- the kept details of a red run (train-failure-record D-5, D-6, D-9)

function cutError(error) {
  const lines = error.replace(/\n+$/, '').split('\n');
  if (lines.length <= ERROR_LINES) return lines.join('\n');
  return [...lines.slice(0, ERROR_LINES), `… ${lines.length - ERROR_LINES} more lines left out`].join('\n');
}

// A read report under the limits of one owner: `{ total, tests, taps, unread, testsLeftOut, tapsLeftOut }`.
export function keepDetails(report) {
  return {
    total: report.tests.length,
    tests: report.tests.slice(0, TESTS_NAMED).map((t) => ({ ...t, error: cutError(t.error) })),
    taps: report.taps.slice(0, TAP_FILES),
    unread: report.unread,
    testsLeftOut: Math.max(0, report.tests.length - TESTS_NAMED),
    tapsLeftOut: report.taps.slice(TAP_FILES).map((t) => t.file),
  };
}

// The longest start of `text`, in whole characters, that takes at most `bytes` bytes of UTF-8.
function headWithin(text, bytes) {
  let head = '';
  for (const char of text) {
    if (Buffer.byteLength(head + char) > bytes) break;
    head += char;
  }
  return head;
}

// The name a report's TAP file is kept under (D-4): `<prefix>__<flat>.tap`, or, when that name passes TAP_NAME_BYTES or is
// `taken`, its start ended with 8 hex digits of the path's SHA-256; null when that name is taken too.
function tapName(prefix, file, taken) {
  const stem = `${prefix}__${file.replaceAll('/', '.').replace(/[^A-Za-z0-9._-]/gu, '_')}`;
  const plain = `${stem}.tap`;
  if (Buffer.byteLength(plain) <= TAP_NAME_BYTES && !taken(plain)) return plain;
  const tail = `-${createHash('sha256').update(file).digest('hex').slice(0, 8)}.tap`;
  const hashed = `${headWithin(stem, TAP_NAME_BYTES - tail.length)}${tail}`;
  return taken(hashed) ? null : hashed;
}

// Copies a TAP file, one past TAP_BYTES cut to the whole lines of its end: the count of bytes left out.
function copyTail(from, to) {
  const bytes = readFileSync(from);
  if (bytes.length <= TAP_BYTES) {
    writeFileSync(to, bytes);
    return 0;
  }
  const newline = bytes.indexOf('\n', bytes.length - TAP_BYTES - 1);
  const cut = newline === -1 ? bytes.length : newline + 1;
  writeFileSync(to, Buffer.concat([Buffer.from(`# devkit-train: cut to its last ${TAP_BYTES} bytes, the first ${cut} bytes left out\n`), bytes.subarray(cut)]));
  return cut;
}

// The TAP files of a bounded report copied into `dir`, made only for a first copy: [{ file, shown, cut }], `shown` the path the
// record prints, under `shownAs`. A copy error is that file's alone (D-4): it is answered `{ file, shown: null, cut: null }`,
// and a `dir` this call made and put no file into is removed.
export function copyTaps(bounded, dir, prefix, shownAs) {
  const made = !existsSync(dir);
  const answer = bounded.taps.map(({ file, from }) => {
    const notKept = { file, shown: null, cut: null };
    const name = tapName(prefix, file, (entry) => existsSync(join(dir, entry)));
    if (name === null) return notKept;
    const to = join(dir, name);
    try {
      mkdirSync(dir, { recursive: true });
      return { file, shown: join(shownAs, name), cut: copyTail(from, to) };
    } catch {
      if (existsSync(to)) rmSync(to, { force: true }); // what the failed copy left at its own, untaken name
      return notKept;
    }
  });
  if (made && existsSync(dir) && answer.every((t) => t.shown === null)) rmSync(dir, { recursive: true, force: true });
  return answer;
}

// The details of an owner of a red run (D-6), its TAP files copied into `dir`: `{ bounded, taps, label, head }`, or null when
// there is no run or the run left no report.
function detailsOf(run, dir, prefix, shownAs) {
  if (!run?.report) return null;
  const bounded = keepDetails(run.report);
  return { bounded, taps: copyTaps(bounded, dir, prefix, shownAs), label: run.label, head: run.head };
}

// A report's text on one line of the record: each control character written as ?.
const oneLine = (text) => text.replace(/[\u0000-\u001f\u007f]/g, '?');
// A code span holding `text` whatever backticks it has.
function spanFor(text) {
  const ticks = '`'.repeat(1 + Math.max(0, ...[...text.matchAll(/`+/g)].map((m) => m[0].length)));
  const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : '';
  return `${ticks}${pad}${text}${pad}${ticks}`;
}

// The `#### <i>.` entries the record's budget still names. The first that does not fit closes the budget for the whole record.
function namedWithin(tests, budget) {
  const entries = [];
  for (const [i, t] of tests.entries()) {
    const content = `test: ${t.name ?? '(none: the file failed outside its tests)'}\n${t.error}`;
    const fence = fenceAround(content);
    const entry = `#### ${i + 1}. ${spanFor(oneLine(t.file))}\n\n${fence}text\n${content}\n${fence}`;
    if (entry.length > budget.left) {
      budget.left = 0;
      break;
    }
    budget.left -= entry.length;
    entries.push(entry);
  }
  return entries;
}

// The `### TAP files` item of one answer of `copyTaps`.
function tapItem({ file, shown, cut }) {
  if (shown === null) return `- ${spanFor(oneLine(file))} (not kept: the copy failed)`;
  return `- ${spanFor(shown)}${cut ? ` (cut: the first ${cut} bytes left out)` : ''}`;
}

// The items of a list that NAMES_LIST_CHARS and the record's names budget (`budget.names`, when the field is there) still name, whole
// and in order, joined by `joiner`: `{ named, rest, by }`, `named` their text, which `budget.names` is spent by, `rest` the count not
// named and `by` the limit that left the first of them out: 'record' when that item still fits the list's own limit, else 'list' (D-5,
// train-record-list-budget D-2).
function namesWithin(items, joiner, budget) {
  const room = Math.min(NAMES_LIST_CHARS, budget.names ?? Infinity);
  const taking = (count) => items.slice(0, count).join(joiner).length;
  let count = 0;
  while (count < items.length && taking(count + 1) <= room) count += 1;
  const named = items.slice(0, count).join(joiner);
  if (budget.names !== undefined) budget.names -= named.length;
  const by = count < items.length && taking(count + 1) <= NAMES_LIST_CHARS ? 'record' : 'list';
  return { named, rest: items.length - count, by };
}
const restOfList = (count, what, by) => `${count} ${what} (${by === 'record' ? `the record's limit of ${NAMES_TEXT_CHARS}` : `the list's limit of ${NAMES_LIST_CHARS}`} characters)`;

// The `### Left out` line of the TAP files past TAP_FILES.
function tapsNotKept(files, budget) {
  const { named, rest, by } = namesWithin(files.map((f) => spanFor(oneLine(f))), ', ', budget);
  const more = rest ? restOfList(rest, 'more', by) : '';
  return `- TAP files not kept (limit ${TAP_FILES}): ${[named, more].filter(Boolean).join(', and ')}`;
}

// The `### Reports not read` lines.
function reportsNotRead(unread, budget) {
  const { named, rest, by } = namesWithin(unread.map((u) => `- ${spanFor(oneLine(u.name))}: ${u.why}`), '\n', budget);
  return [named, rest ? `- ${restOfList(rest, 'more reports not read', by)}` : ''].filter(Boolean).join('\n');
}

// The markdown of an owner's details `{ bounded, taps, label, head }` (D-6): up to four subsections, each only when it has an
// item; the empty text when none has. `budget` (`{ left, names? }`, one per record) is spent on the failing tests named (`left`) and
// on the items the two name lists write (`names`; without it, only each list's own limit applies).
export function renderDetails({ bounded, taps, label, head }, budget) {
  const sections = [];
  const section = (title, body) => sections.push(`### ${title}\n\n${body}`);
  const leftOut = [];
  if (bounded.testsLeftOut) leftOut.push(`- ${bounded.testsLeftOut} more failing tests are not named (limit ${TESTS_NAMED}).`);
  if (bounded.total) {
    const entries = namedWithin(bounded.tests, budget);
    const counted = `${bounded.total} failing test${bounded.total === 1 ? '' : 's'} in the run of ${spanFor(label)} at \`${head}\`.`;
    section('Failing tests', [counted, ...entries].join('\n\n'));
    const over = bounded.tests.length - entries.length;
    if (over) leftOut.push(`- ${over} more failing tests are not named (the record's size limit of ${TESTS_TEXT_CHARS} characters).`);
  }
  if (taps.length) section('TAP files', taps.map(tapItem).join('\n'));
  if (bounded.tapsLeftOut.length) leftOut.push(tapsNotKept(bounded.tapsLeftOut, budget));
  if (leftOut.length) section('Left out', leftOut.join('\n'));
  if (bounded.unread.length) section('Reports not read', reportsNotRead(bounded.unread, budget));
  return sections.join('\n\n');
}

// ---------------------------------------------------------------- the record (D-4)

const fenceFor = (text) => '`'.repeat(Math.max(3, ...[...String(text).matchAll(/^(`+)/gm)].map((m) => m[1].length + 1)));
// A fence no line of `text` closes: one backtick longer than the longest run that starts a line once its indentation is stripped, so no
// line of `text` can close it under the reader's rule (`closesFence`: 0 to 3 spaces, then a run as long).
const fenceAround = (text) => fenceFor(String(text).replace(/^\s+/gm, ''));
const row = (cells) => `| ${cells.join(' | ')} |`;

// The text of `openspec/trains/<n>.md` for `record`: the shape `parseTrainRecord` reads, plus `runs: [{ changes, head,
// result }]`, which it does not read. A failure's fence is one backtick longer than the longest run that starts a line of it.
// What the parser skips follows a failure's tail (train-failure-record D-6): a left entry's `details` or its `kept` raw text,
// and the record's `runFailures`, each `{ title, tail, details }` or a kept section as raw text.
export function writeTrainRecord(record) {
  const out = [
    `<!-- devkit-train n=${record.n} base=${record.base} result=${record.result} -->`, `# Train ${record.n}`, '',
    `- Base: \`${record.base}\` at \`${record.baseSha}\``, `- Suite: \`${record.suite}\``, `- Ran at: \`${record.ranAt}\``, `- Result: ${record.result}`, '',
    '## Boarded', '', row(['Order', 'Kind', 'Change', 'Pull request', 'Head', 'Boarded at']), row(['---', '---', '---', '---', '---', '---']),
    ...record.boarded.map((b) => row([b.order, b.kind, `\`${b.id}\``, `#${b.number}`, `\`${b.head}\``, b.at])), '',
  ];
  if (record.left?.length) {
    out.push('## Left', '', row(['Kind', 'Change', 'Pull request', 'Head', 'Why', 'Detail']), row(['---', '---', '---', '---', '---', '---']),
      ...record.left.map((l) => row([l.kind, `\`${l.id}\``, `#${l.number}`, `\`${l.head}\``, l.why, l.detail])), '');
  }
  if (record.runs?.length) {
    out.push('## Runs', '', row(['Run', 'Changes', 'Head', 'Result']), row(['---', '---', '---', '---']), ...record.runs.map((r, i) => row([i + 1, r.changes, `\`${r.head}\``, r.result])), '');
  }
  // D-9 and train-record-list-budget D-1: both budgets are one per record, the failing tests' (`left`) and the name lists' (`names`),
  // which the kept raw text of earlier owners has spent first.
  const runFailures = record.runFailures ?? [];
  const raw = [...(record.left ?? []).map((l) => l.kept), ...runFailures.filter((f) => typeof f === 'string')].filter(Boolean);
  const budget = {
    left: TESTS_TEXT_CHARS - raw.reduce((sum, text) => sum + namedChars(text), 0),
    names: Math.max(0, NAMES_TEXT_CHARS - raw.reduce((sum, text) => sum + listedChars(text), 0)),
  };
  const failureSection = (title, tail, details, kept = null) => {
    const fence = fenceAround(tail);
    out.push(`## ${title}`, '', `${fence}text`, tail, fence, ''); // the tail first: the section's first block is what the parser reads
    for (const more of [details ? renderDetails(details, budget) : '', kept]) if (more) out.push(more, '');
  };
  for (const l of record.left ?? []) {
    if (l.failure === null || l.failure === undefined) continue;
    failureSection(`Failure of \`${l.id}\``, l.failure, l.details, l.kept);
  }
  for (const f of runFailures) {
    if (typeof f === 'string') out.push(f, '');
    else failureSection(f.title, f.tail, f.details);
  }
  return out.join('\n');
}

// The body of train `n`'s pull request (train-record-body-bound): the record whole while it fits BODY_CHARS; else its start cut before a
// `## ` heading outside every fence and a note naming the whole record, so the record file itself is never cut.
const bodyNote = (left, n) => `> devkit-train: this body is cut to fit GitHub's limit of 65,536 characters; the last ${left} characters of the record are left out. The whole record is \`openspec/trains/${n}.md\` on the branch \`train/${n}\`.`;
export function bodyOf(text, n) {
  if (text.length <= BODY_CHARS) return text;
  const lines = text.split('\n');
  const fenced = fencedLines(text);
  const cuts = lines.flatMap((line, i) => (!fenced.has(i + 1) && line.startsWith('## ') ? [i] : []));
  for (const i of cuts.reverse()) {
    const kept = lines.slice(0, i).join('\n');
    const body = `${kept.replace(/\n+$/, '')}\n\n${bodyNote(text.length - kept.length, n)}\n`;
    if (body.length <= BODY_CHARS) return body;
  }
  return `# Train ${n}\n\n${bodyNote(text.length, n)}\n`;
}

// The Runs table of a record text, as the rows `writeTrainRecord` takes (the parser leaves it out).
function readRuns(text) {
  const lines = String(text).split(/\r?\n/);
  const at = lines.findIndex((l) => /^##\s+Runs\s*$/.test(l));
  if (at === -1) return [];
  const rows = [];
  for (const l of lines.slice(at + 1)) {
    if (/^##\s/.test(l)) break;
    if (!l.trim().startsWith('|')) continue;
    const cells = l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    if (cells.length === 4 && /^\d+$/.test(cells[0])) rows.push({ changes: cells[1], head: cells[2].replace(/`/g, ''), result: cells[3] });
  }
  return rows;
}

// The characters of a record's failing-test budget that kept raw text holds (D-9): each `#### <i>.` heading with its fenced block.
function namedChars(raw) {
  const lines = raw.split('\n');
  const blocks = fenceBlocks(raw);
  const fenced = fencedLines(raw);
  return lines.reduce((sum, line, at) => {
    if (fenced.has(at + 1) || !/^#### \d+\. /.test(line)) return sum;
    const block = blocks.find((b) => b.open === at + 2);
    if (!block) return sum;
    return sum + lines.slice(at, (block.close ?? lines.length - 1) + 1).join('\n').length;
  }, 0);
}

// The characters of a record's names budget that kept raw text already writes (train-record-list-budget D-3), by `namesWithin`'s
// measure, over the lines outside every fence: a `TAP files not kept` line's names, its trailing count removed, and the lines of a
// `### Reports not read` list, up to its first blank line, its count line removed. A count it cannot find leaves the whole text counted.
const TAP_LIST_LINE = /^- TAP files not kept \(limit \d+\): (.*)$/;
const TAP_LIST_COUNT = /(?:^|, and )\d+ more \(the (?:list|record)'s limit of \d+ characters\)$/;
const REPORTS_COUNT = /^- \d+ more reports not read \(the (?:list|record)'s limit of \d+ characters\)$/;
function listedChars(raw) {
  const lines = raw.split('\n');
  const fenced = fencedLines(raw);
  let sum = 0;
  for (const [at, line] of lines.entries()) {
    if (fenced.has(at + 1)) continue;
    const tap = TAP_LIST_LINE.exec(line);
    if (tap) sum += tap[1].replace(TAP_LIST_COUNT, '').length;
    if (line !== '### Reports not read') continue;
    const list = [];
    for (let next = at + 2; next < lines.length && lines[next] !== ''; next += 1) list.push(lines[next]);
    if (list.length && REPORTS_COUNT.test(list.at(-1))) list.pop();
    sum += list.join('\n').length;
  }
  return sum;
}

// What `parseTrainRecord` leaves out of a record's failure sections, as raw text for a rewrite (train-failure-record D-6):
// `byId`, per left entry, what follows the tail's fenced block; `runs`, each `## Failure of run ...` section whole.
export function readFailureDetails(text) {
  const src = String(text);
  const lines = src.split(/\r?\n/);
  const fenced = fencedLines(src);
  const blocks = fenceBlocks(src);
  const headings = lines.flatMap((l, i) => (!fenced.has(i + 1) && /^##\s/.test(l) ? [i] : []));
  const rawOf = (from, to) => lines.slice(from, to).join('\n').replace(/^\s*\n/, '').trimEnd();
  const byId = {};
  const runs = [];
  for (const [k, at] of headings.entries()) {
    const end = headings[k + 1] ?? lines.length;
    const title = lines[at].replace(/^##\s+/, '').trimEnd();
    if (title.startsWith('Failure of run ')) runs.push(rawOf(at, end));
    const id = /^Failure of `(.+)`$/.exec(title)?.[1];
    if (id === undefined) continue;
    const block = blocks.find((b) => b.open > at && b.open < end);
    if (!block) continue;
    const rest = rawOf((block.close ?? lines.length - 1) + 1, end);
    if (rest) byId[id] = rest;
  }
  return { byId, runs };
}

// ---------------------------------------------------------------- the bisection (D-7)

// The first red prefix of a train of `m` changes known to be red as a whole, by bisection: `probe(mid)` runs the suite on the
// first `mid + 1` changes and answers `{ ok, output }`. { index of the culprit, the output of the smallest red prefix, that
// prefix's run: the probe's answer, or `redRun`, the whole train's, when no probe is red }.
export function findCulprit(m, probe, redOutput, redRun = null) {
  let lo = 0;
  let hi = m - 1;
  let output = redOutput;
  let run = redRun;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const r = probe(mid);
    if (r.ok) lo = mid + 1;
    else { hi = mid; output = r.output; run = r; }
  }
  return { index: lo, output, run };
}

// ---------------------------------------------------------------- the context and the lock

const iso = (text) => new Date(text).toISOString().replace(/\.\d{3}Z$/, 'Z');

function context(start, opts) {
  const env = opts.env ?? process.env;
  const root = realpathSync(mainRoot(start));
  const lang = normalizeLang(opts.lang);
  const settings = readDevkitSettings(root);
  return {
    root, env, lang, settings, gh: opts.gh ?? makeGh(root, env), tmp: opts.tmp ?? tmpdir(), after: opts.after ?? null, update: Boolean(opts.update),
    base: opts.base ?? defaultBase(root), suite: settings.train?.suite ?? null, model: settings.delivery?.model ?? null,
    leave: new Map((opts.leave ?? []).map((l) => [l.number, reasonOf(l.why)])), // the pull requests to take off: number -> reason
    say: (key, params = {}) => render(lang, key, params),
  };
}

// The reply that ends a run on a project that has no train, or whose train setting is refused: null when the train is on.
function gateOf(ctx) {
  const gate = projectGate(ctx.root, ctx.settings);
  if (gate) return { why: gate.key, reply: ctx.say(gate.key, gate.params) };
  if (!ctx.suite) return { why: 'train-off', reply: ctx.say('train-off') };
  return null;
}

export function lockFile(root, env = process.env) {
  const common = gitOut(root, env, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  return join(common, 'devkit', 'train.lock');
}

// An empty train writes no branch, so its record lives outside every checkout, uncommitted, one file per train number.
const emptyRecordFile = (root, env, n) => join(gitOut(root, env, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'devkit-trains', `${n}.md`);

function lockAge(file, now) {
  try { return now - statSync(file).mtimeMs; } catch { return null; }
}

// Takes the lock with an exclusive create; one older than six hours is taken over. False when another departure holds it.
function takeLock(file, now = Date.now()) {
  mkdirSync(dirname(file), { recursive: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const fd = openSync(file, 'wx');
      writeSync(fd, `${process.pid}\n`);
      closeSync(fd);
      return true;
    } catch (e) {
      if (e?.code !== 'EEXIST') throw e;
      const age = lockAge(file, now);
      if (age !== null && age < LOCK_STALE_MS) return false;
      try { unlinkSync(file); } catch { /* another departure took it over first */ }
    }
  }
  return false;
}

// ---------------------------------------------------------------- what GitHub and git say about the trains

const trainNumber = (name) => { const m = TRAIN_BRANCH.exec(name ?? ''); return m ? Number(m[1]) : null; };

// Every pull request with a `train/<n>` head, newest number first.
function trainPrs(ctx) {
  const l = ctx.gh(['pr', 'list', '--state', 'all', '--limit', '100', '--json', 'number,url,state,headRefName,headRefOid,baseRefName,mergeStateStatus,autoMergeRequest,mergedAt,mergeCommit']);
  if (l.status !== 0) throw new TrainError(`cannot read the pull requests: ${ghError(l)}`);
  let list;
  try { list = JSON.parse(l.stdout); } catch { throw new TrainError('gh pr list returned unreadable JSON'); }
  if (!Array.isArray(list)) throw new TrainError('gh pr list returned unreadable JSON');
  return list.map((pr) => ({ ...pr, n: trainNumber(pr.headRefName) })).filter((pr) => pr.n !== null).sort((a, b) => b.n - a.n);
}

function branchNumbers(ctx, ...refs) {
  const out = gitOut(ctx.root, ctx.env, 'for-each-ref', '--format=%(refname)', ...refs);
  return out.split('\n').map((r) => trainNumber(r.replace(/^refs\/(heads|remotes\/origin)\//, ''))).filter((n) => n !== null);
}
const localTrains = (ctx) => branchNumbers(ctx, 'refs/heads/train').sort((a, b) => b - a);
// The trains `origin` holds as branches (an authoritative read of the remote, not of the tracking refs).
function remoteTrains(ctx) {
  const r = gitRun(ctx.root, ctx.env, 'ls-remote', '--heads', 'origin', 'refs/heads/train/*');
  if (r.status !== 0) throw new TrainError(`cannot read the branches of origin: ${(r.stderr || '').trim().split('\n')[0]}`);
  return r.stdout.split('\n').map((l) => trainNumber(l.split('\t')[1]?.replace(/^refs\/heads\//, ''))).filter((n) => n !== null).sort((a, b) => b - a);
}
const worktreeOfTrain = (ctx, n) => listWorktrees(ctx.root).find((w) => w.branch === `train/${n}`)?.path ?? null;
const recordPath = (n) => `openspec/trains/${n}.md`;
const trainFolder = (n) => `openspec/trains/${n}`; // beside the record: the TAP files it names (train-failure-record D-4)

// One more than the highest train number among the records on origin/<base>, the branches origin/train/* and the local train/*.
function nextNumber(ctx) {
  const numbers = [
    ...gitOut(ctx.root, ctx.env, 'ls-tree', '--name-only', `origin/${ctx.base}`, 'openspec/trains/').split('\n').map((p) => /\/(\d+)\.md$/.exec(p)?.[1]).filter(Boolean).map(Number),
    ...branchNumbers(ctx, 'refs/remotes/origin/train', 'refs/heads/train'),
  ];
  return Math.max(0, ...numbers) + 1;
}

// A train under way: its pull request is open, or its branch is local with a record and has no pull request yet.
function underWay(ctx, prs) {
  const open = prs.find((pr) => pr.state === 'OPEN');
  if (open) return { n: open.n, number: open.number };
  const [local] = localTrains(ctx);
  if (local !== undefined && !prs.some((pr) => pr.n === local) && gitOk(ctx.root, ctx.env, 'cat-file', '-e', `train/${local}:${recordPath(local)}`)) return { n: local, number: null };
  return null;
}

// ---------------------------------------------------------------- the boarded set (D-3)

const removeWorktree = dropHead;

// The ids of the active changes a head holds.
function activeAt(root, env, oid) {
  const r = gitRun(root, env, 'ls-tree', '--name-only', oid, 'openspec/changes/');
  if (r.status !== 0) return [];
  return r.stdout.split('\n').map((p) => p.replace(/^openspec\/changes\//, '')).filter((n) => n && n !== 'archive' && !n.startsWith('.'));
}

// The change a pull request's head branch names, among the active changes at its head: { id } | { skipped } | null.
function changeOfHead(root, env, pr) {
  const ids = activeAt(root, env, pr.headRefOid).filter((id) => branchNamesChange(pr.headRefName, id));
  if (ids.length === 0) return null;
  if (ids.length === 1) return { id: ids[0] };
  const last = pr.headRefName.split('/').pop();
  if (ids.includes(last)) return { id: last };
  return { skipped: `its branch names the changes ${ids.join(', ')} and equals none of them` };
}

// The boarding time: the committer time of the newest commit at the head that records a review verdict of the change, an
// archive's that of its head.
function boardingTime(root, env, kind, id, oid) {
  const path = kind === 'change' ? ['--', `openspec/changes/${id}/reviews/`] : [];
  const at = gitOut(root, env, 'log', '-1', '--format=%cI', oid, ...path) || gitOut(root, env, 'log', '-1', '--format=%cI', oid);
  return iso(at);
}

// { boarded: [{ kind, id, number, url, head, branch, at }] in boarding order, skipped: [{ number, branch, why }] }. Reads GitHub
// and Git, stores nothing: each candidate is judged by the delivery checker in a scratch worktree at its own head. `skipped`
// holds a branch naming two changes, a draft (whatever its body), a body missing items (the step edit-pr-body) and an
// unreadable state; every other step that keeps a pull request off adds no entry.
export function boardedSet(start, opts = {}) {
  const ctx = context(start, opts);
  const { root, env, gh, base } = ctx;
  gitOut(root, env, 'fetch', '-q', 'origin');
  const l = gh(['pr', 'list', '--base', base, '--state', 'open', '--limit', '100', '--json', 'number,url,headRefName,headRefOid']);
  if (l.status !== 0) throw new TrainError(`cannot read the pull requests: ${ghError(l)}`);
  let list;
  try { list = JSON.parse(l.stdout); } catch { throw new TrainError('gh pr list returned unreadable JSON'); }
  const boarded = [];
  const skipped = [];
  const scratch = mkdtempSync(join(ctx.tmp, 'devkit-train-board-'));
  try {
    for (const pr of [...list].sort((a, b) => a.number - b.number)) {
      if (TRAIN_BRANCH.test(pr.headRefName)) continue;
      // An archive head names its change, unless that head is itself an active change's id at its head: that change's pull request.
      const archiveId = archiveIdOfHead(pr.headRefName);
      const archive = archiveId !== null && !activeAt(root, env, pr.headRefOid).includes(pr.headRefName);
      let kind = 'archive';
      let id = archive ? archiveId : undefined;
      if (!archive) {
        const found = changeOfHead(root, env, pr);
        if (!found) continue;
        if (found.skipped) { skipped.push({ number: pr.number, branch: pr.headRefName, why: found.skipped }); continue; }
        kind = 'change';
        id = found.id;
      }
      const wt = join(scratch, `board-${pr.number}`);
      try {
        gitOut(root, env, 'worktree', 'add', '-q', '--detach', wt, pr.headRefOid);
        const state = collectState(wt, id, { env: { ...cleanOf(env), DEVKIT_BRANCH: pr.headRefName }, gh });
        const next = nextStep(state);
        // A draft is named first, whatever its body: nextStep gives an incomplete body before the draft.
        const draft = next.step === 'draft-pr' || (next.step === 'edit-pr-body' && state.pr?.isDraft === true);
        if (draft) skipped.push({ number: pr.number, branch: pr.headRefName, why: 'its pull request is a draft' });
        else if (next.step === 'edit-pr-body') skipped.push({ number: pr.number, branch: pr.headRefName, why: `its next step is edit-pr-body: its body is missing ${(next.missing || []).join(', ')}` });
        if (next.step !== 'boarded') continue;
        boarded.push({ kind, id, number: pr.number, url: pr.url, head: pr.headRefOid, branch: pr.headRefName, at: boardingTime(root, env, kind, id, pr.headRefOid) });
      } catch (e) {
        skipped.push({ number: pr.number, branch: pr.headRefName, why: `cannot read its state: ${e.message}` });
      } finally {
        removeWorktree(root, env, wt);
      }
    }
  } finally {
    gitRun(root, env, 'worktree', 'prune');
    rmSync(scratch, { recursive: true, force: true });
  }
  boarded.sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || a.number - b.number);
  return { boarded, skipped };
}

// ---------------------------------------------------------------- the departure (D-5, D-7)

const idsOf = (list) => list.map((e) => e.id).join(', ');
const pathsDetail = (out, stderr) => {
  const named = joinPaths(out?.conflicts ?? []);
  if (named.length) return named.map((p) => `\`${p}\``).join(', ');
  return `\`${String(out?.error ?? stderr ?? 'the join failed').replace(/`/g, "'").trim()}\``;
};

// A scratch worktree at origin/<base> with each head of `list` joined in order (`release-merge.mjs --merge`): { wt, joined,
// left } where a join that conflicts takes its change off (`why: conflict`) and the build goes on, each join with `--train <train>` when `train` is given.
function build(ctx, scratch, name, list, train = null) {
  try {
    const { wt, joined, conflicted } = joinHead({ root: ctx.root, env: ctx.env, base: ctx.base, wt: join(scratch, name), list, train });
    return { wt, joined, left: conflicted.map(({ entry, out, stderr }) => ({ ...entry, why: 'conflict', detail: pathsDetail(out, stderr), failure: null })) };
  } catch (e) {
    if (e instanceof JoinError) throw new TrainError(e.message);
    throw e;
  }
}

const headOfWt = (ctx, wt) => gitOut(wt, ctx.env, 'rev-parse', 'HEAD');
const entryOf = (e, order) => ({ order, kind: e.kind, id: e.id, number: e.number, head: e.head, at: e.at });
const leftOf = (l) => ({ kind: l.kind, id: l.id, number: l.number, head: l.head, why: l.why, detail: l.detail, failure: l.failure ?? null, details: l.details ?? null, kept: l.kept ?? null });
const outBoarded = (e) => ({ kind: e.kind, id: e.id, number: e.number, head: e.head, at: e.at });
const outLeft = (l) => ({ kind: l.kind, id: l.id, number: l.number, why: l.why, detail: l.detail });
const outLeftFailed = (l) => ({ ...outLeft(l), failure: l.failure ?? null });

function departTrain(ctx) {
  const { root, env, base } = ctx;
  const stopped = (error) => ({ code: 2, out: { version: 1, result: 'blocked', error, reply: ctx.say('train-blocked', { error }) } });
  const open = underWay(ctx, trainPrs(ctx));
  if (open) return stopped(`train ${open.n} is still under way${open.number ? ` (pull request #${open.number})` : ' (its branch is not on a pull request yet)'}: a second train does not depart until it is merged or closed`);
  const set = boardedSet(root, { env, gh: ctx.gh, tmp: ctx.tmp, base });
  const unboarded = [...ctx.leave.keys()].find((number) => !set.boarded.some((b) => b.number === number));
  if (unboarded !== undefined) {
    const named = set.boarded.length ? `boarded: ${set.boarded.map((b) => `#${b.number}`).join(', ')}` : 'nothing is boarded';
    return refusal(ctx.lang, `--leave ${unboarded}: pull request #${unboarded} is not boarded (${named})`);
  }
  if (set.boarded.length === 0) return { code: 1, out: { version: 1, result: 'nothing', boarded: [], left: [], skipped: set.skipped, reply: ctx.say('train-nothing') } };
  const held = set.boarded.filter((e) => ctx.leave.has(e.number)).map((e) => ({ ...e, why: 'held', detail: ctx.leave.get(e.number), failure: null }));
  const kept = set.boarded.filter((e) => !ctx.leave.has(e.number));
  const n = nextNumber(ctx);
  const baseSha = gitOut(root, env, 'rev-parse', `origin/${base}`);
  const scratch = mkdtempSync(join(ctx.tmp, 'devkit-train-'));
  const runs = [];
  const left = [...held];
  let built = 0;
  const make = (list, label) => build(ctx, scratch, `train-${n}-${label}-${built += 1}`, list, n);
  const drop = (b) => removeWorktree(root, env, b.wt);
  // The report folder of the run about to be pushed, numbered as its Runs row (train-failure-record D-7).
  const reportDir = () => {
    const dir = join(scratch, `report-${runs.length + 1}`);
    mkdirSync(dir);
    return dir;
  };
  const test = (b, list, label = idsOf(list)) => {
    const r = runSuite(b.wt, ctx.suite, env, reportDir());
    const head = headOfWt(ctx, b.wt);
    runs.push({ changes: label, head, result: r.ok ? 'passed' : 'failed' });
    return { ...r, label, head };
  };
  // The left entries with the details of the run that took each off, their TAP files copied into `dir`; one with no run gets none.
  const detailed = (dir, shownAs) => left.map((l) => ({ ...l, details: detailsOf(l.run, dir, `${l.kind}-${l.id}`, shownAs) }));
  const result = (code, out) => ({ code, out: { version: 1, base, skipped: set.skipped, ...out } });
  // The folder of the TAP files of a record written outside every checkout, beside it; each end that commits nothing removes it
  // first, so it holds this departure's files only (train-failure-record D-4).
  const outside = () => emptyRecordFile(root, env, n).slice(0, -'.md'.length);
  const clearOutside = () => rmSync(outside(), { recursive: true, force: true });
  // Nothing is left to carry: the record is written outside every checkout, and the reply says which held ones stay boarded.
  const emptied = () => {
    clearOutside();
    const file = emptyRecordFile(root, env, n);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, writeTrainRecord({ n, base, result: 'empty', baseSha, suite: ctx.suite, ranAt: baseSha, boarded: [], left: detailed(outside(), outside()).map(leftOf), runs }));
    const stay = held.length ? [ctx.say('train-held-stay', { list: held.map((e) => `#${e.number} (${e.id})`).join(', ') })] : [];
    return result(1, { n, result: 'empty', record: file, boarded: [], left: left.map(outLeftFailed), runs: runs.length, reply: [ctx.say('train-empty', { where: file }), ...stay].join(' ') });
  };
  try {
    if (kept.length === 0) return emptied(); // every boarded one is held: no worktree and no run
    let b = make(kept, 'run');
    left.push(...b.left);
    let list = b.joined;
    for (;;) {
      if (list.length === 0) {
        drop(b);
        return emptied();
      }
      const r = test(b, list);
      if (r.ok) break;
      const found = findCulprit(list.length, (mid) => {
        const part = list.slice(0, mid + 1);
        const probe = make(part, 'probe');
        const pr = test(probe, part);
        drop(probe);
        return pr;
      }, r.output, r);
      if (found.index === 0) {
        const bare = build(ctx, scratch, `train-${n}-base-${built += 1}`, []);
        const check = runSuite(bare.wt, ctx.suite, env, reportDir());
        runs.push({ changes: base, head: baseSha, result: check.ok ? 'passed' : 'failed' });
        drop(bare);
        if (!check.ok) {
          drop(b);
          // No train departs and no change is taken off: the record, outside every checkout, keeps the base's run alone.
          clearOutside();
          const file = emptyRecordFile(root, env, n);
          const failed = { title: `Failure of the base \`${base}\``, tail: check.output, details: detailsOf({ ...check, label: base, head: baseSha }, outside(), 'base', outside()) };
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, writeTrainRecord({ n, base, result: 'base-red', baseSha, suite: ctx.suite, ranAt: baseSha, boarded: [], left: [], runs, runFailures: [failed] }));
          return result(2, { n, result: 'base-red', record: file, boarded: [], left: [], runs: runs.length, reply: ctx.say('train-base-red', { base, where: file }) });
        }
      }
      const culprit = list[found.index];
      left.push({ ...culprit, why: 'red', detail: `Failure of \`${culprit.id}\`, below`, failure: found.output, run: found.run });
      drop(b);
      b = make(list.filter((_, i) => i !== found.index), 'run');
      left.push(...b.left);
      list = b.joined;
    }
    const ranAt = headOfWt(ctx, b.wt);
    const folder = trainFolder(n);
    const record = {
      n, base, result: 'passed', baseSha, suite: ctx.suite, ranAt,
      boarded: list.map((e, i) => entryOf(e, i + 1)), left: detailed(join(b.wt, folder), folder).map(leftOf), runs,
    };
    mkdirSync(join(b.wt, 'openspec', 'trains'), { recursive: true });
    writeFileSync(join(b.wt, recordPath(n)), writeTrainRecord(record));
    gitOut(b.wt, env, 'add', '--', recordPath(n));
    if (existsSync(join(b.wt, folder))) gitOut(b.wt, env, 'add', '-f', '--', folder); // forced: no ignore rule drops a file the record names
    gitOut(b.wt, env, 'commit', '-q', '-m', `chore(train): record train ${n}`);
    const sha = headOfWt(ctx, b.wt);
    gitOut(root, env, 'branch', `train/${n}`, sha);
    gitOut(root, env, 'branch', `--set-upstream-to=origin/${base}`, `train/${n}`); // so `git branch -d` judges it against the base once that holds the merged train
    drop(b);
    const worktree = join(root, '.claude', 'worktrees', `train-${n}`);
    mkdirSync(dirname(worktree), { recursive: true });
    gitOut(root, env, 'worktree', 'add', '-q', worktree, `train/${n}`);
    return result(0, { n, branch: `train/${n}`, worktree, result: 'passed', boarded: list.map(outBoarded), left: left.map(outLeft), runs: runs.length });
  } finally {
    gitRun(root, env, 'worktree', 'prune');
    rmSync(scratch, { recursive: true, force: true });
    gitRun(root, env, 'worktree', 'prune');
  }
}

// `depart --update`: the base brought into the open train in its own worktree, the suite once, the record rewritten (D-5).
function updateTrain(ctx) {
  const { root, env, base } = ctx;
  const stopped = (error) => ({ code: 2, out: { version: 1, result: 'blocked', error, reply: ctx.say('train-blocked', { error }) } });
  const open = trainPrs(ctx).find((pr) => pr.state === 'OPEN');
  if (!open) return stopped('no open train to bring up to date');
  const wt = worktreeOfTrain(ctx, open.n);
  if (!wt) return stopped(`the checkout of train ${open.n} is missing under .claude/worktrees`);
  gitOut(root, env, 'fetch', '-q', 'origin');
  const file = join(wt, recordPath(open.n));
  const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const record = parseTrainRecord(text);
  if (record.error) return stopped(`the record of train ${open.n} cannot be read: ${record.error}`);
  const merged = run(wt, process.execPath, [RELEASE_MERGE, '--base', base, '--json'], env);
  let out = null;
  try { out = JSON.parse(merged.stdout); } catch { /* human output */ }
  if (merged.status === 2) return stopped(`train ${open.n} conflicts with ${base} in ${(out?.conflicts ?? []).join(', ') || 'the merge'}`);
  if (merged.status !== 0) throw new TrainError(`merging ${base} into train ${open.n} failed with exit ${merged.status}: ${(merged.stderr || merged.stdout).trim().split('\n')[0]}`);
  if (out?.oldHead === out?.newHead) return { code: 0, out: { version: 1, n: open.n, branch: `train/${open.n}`, worktree: wt, result: 'current', runs: readRuns(text).length } };
  const scratch = mkdtempSync(join(ctx.tmp, 'devkit-train-report-'));
  try {
    const before = readRuns(text);
    const k = before.length + 1; // the run's row in the new Runs table
    const reportDir = join(scratch, `report-${k}`);
    mkdirSync(reportDir);
    const r = runSuite(wt, ctx.suite, env, reportDir);
    const ranAt = headOfWt(ctx, wt);
    const baseSha = gitOut(root, env, 'rev-parse', `origin/${base}`);
    const result = r.ok ? 'passed' : 'failed';
    const runs = [...before, { changes: idsOf(record.boarded), head: ranAt, result }];
    // What the record held is written back as it was (train-failure-record D-8); a red run adds its own section and TAP files.
    const kept = readFailureDetails(text);
    const left = record.left.map((l) => ({ ...l, kept: kept.byId[l.id] ?? null }));
    const folder = trainFolder(open.n);
    const failed = r.ok ? [] : [{ title: `Failure of run ${k} after merging \`${base}\``, tail: r.output, details: detailsOf({ ...r, label: idsOf(record.boarded), head: ranAt }, join(wt, folder), `run-${k}`, folder) }];
    writeFileSync(file, writeTrainRecord({ ...record, left, runFailures: [...kept.runs, ...failed], baseSha, ranAt, result, runs }));
    gitOut(wt, env, 'add', '--', recordPath(open.n));
    if (existsSync(join(wt, folder))) gitOut(wt, env, 'add', '-f', '--', folder);
    gitOut(wt, env, 'commit', '-q', '-m', `chore(train): record train ${open.n} after merging ${base}`);
    if (!r.ok) return stopped(`the suite fails on train ${open.n} after merging ${base}; what broke is what ${base} brought:\n${r.output}`);
    return { code: 0, out: { version: 1, n: open.n, branch: `train/${open.n}`, worktree: wt, result, runs: runs.length } };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------- taking a pull request off (train-draft-boarding D-4)

const UNFIT_REASONS = [
  [(why) => why === '', (n) => `the reason of --leave ${n} is empty`],
  [(why) => why.includes('|'), (n) => `the reason of --leave ${n} holds a "|", which breaks the record's table`],
  [(why) => why.includes('`'), (n) => `the reason of --leave ${n} holds a backtick, which breaks the record's code spans`],
  [(why) => /[\n\r]/.test(why), (n) => `the reason of --leave ${n} holds a line break, which breaks the record's table`],
];
const reasonOf = (why) => String(why ?? '').trim();

// What is wrong with the pull requests a departure is asked to take off (`leave`: [{ number, why }]), or null.
export function leaveProblem(leave, { update } = {}) {
  for (const [at, { number, why }] of leave.entries()) {
    if (leave.slice(0, at).some((earlier) => earlier.number === number)) return `--leave ${number} is given twice`;
    const unfit = UNFIT_REASONS.find(([is]) => is(reasonOf(why)));
    if (unfit) return unfit[1](number);
  }
  if (update && leave.length) return '--leave cannot be given with --update: close the train\'s pull request and depart again';
  return null;
}

const refusal = (lang, error) => ({ code: 2, out: { version: 1, result: 'refused', error, reply: render(normalizeLang(lang), 'train-refused', { error }) } });

// The departure: { code, out }. A busy lock is exit 1, a blocked or a refused one 2; a failure to read git or GitHub throws TrainError.
export function depart(start, opts = {}) {
  const problem = leaveProblem(opts.leave ?? [], { update: Boolean(opts.update) });
  if (problem) return refusal(opts.lang, problem);
  const ctx = context(start, opts);
  const gate = gateOf(ctx);
  if (gate) return { code: 2, out: { version: 1, result: 'blocked', reply: gate.reply } };
  const lock = lockFile(ctx.root, ctx.env);
  if (!takeLock(lock)) return { code: 1, out: { version: 1, result: 'running', lock, reply: ctx.say('train-running', { where: lock }) } };
  try {
    return ctx.update ? updateTrain(ctx) : departTrain(ctx);
  } finally {
    try { unlinkSync(lock); } catch { /* already gone */ }
  }
}

// ---------------------------------------------------------------- next (D-5, D-8)

// The key of an action: its step and what it is about. The two clean-train steps of one merged train (the worktree, then the
// branch) differ in `what`, so a session that passes `--after` is not refused at the second as a repeat of the first.
const progressOf = (step, detail) => `${step}@${detail.number ?? detail.n ?? (detail.boarded ?? []).map((b) => b.id).join(',')}${detail.what ? `:${detail.what}` : ''}`;

function sessionAction(step, detail, reply = null) {
  return { version: 1, kind: 'session', step, detail, reply, progressKey: progressOf(step, detail) };
}
function endAction(state, why, reply, detail = {}) {
  return { version: 1, kind: 'end', step: why, detail, reply, end: { state, why }, progressKey: progressOf(why, detail) };
}

function recordAt(ctx, pr) {
  const got = readContents(ctx.gh, recordPath(pr.n), pr.headRefOid);
  if (got.error) throw new TrainError(`cannot read the record of train ${pr.n}: ${got.error}`);
  if (got.notFound || typeof got.json?.content !== 'string') return { error: 'there is no record' };
  return parseTrainRecord(Buffer.from(got.json.content, 'base64').toString('utf8'));
}

// Whether `git branch -d train/<n>` will delete the local branch: it exists, and it is merged into its upstream (the branch
// is cut from `origin/<base>`, so that is `origin/<base>`) or into HEAD when it has none. `origin` is fetched first, because
// no earlier call has seen the merge of the train on GitHub: a stale `origin/<base>` made git refuse the deletion, and the step
// came before the departure, so it blocked every later train. A branch that is not merged there (a train merged by a squash)
// is left where it is, never forced.
function branchDeletable(root, env, n) {
  const ref = `refs/heads/train/${n}`;
  if (!gitOk(root, env, 'rev-parse', '--verify', '-q', ref)) return false;
  gitOut(root, env, 'fetch', '-q', 'origin');
  const upstream = gitRun(root, env, 'rev-parse', '--verify', '-q', `train/${n}@{upstream}`); // the short name: @{upstream} does not read a full ref
  return gitOk(root, env, 'merge-base', '--is-ancestor', ref, upstream.status === 0 ? upstream.stdout.trim() : 'HEAD');
}

// What is wrong with the record of an open train at the pull request's head, or null.
function recordProblem(ctx, pr) {
  const record = recordAt(ctx, pr);
  if (record.error) return `the record of train ${pr.n} is missing or unreadable: ${record.error}`;
  if (record.result !== 'passed') return `the record of train ${pr.n} says the suite ${record.result}`;
  const stale = staleness(ctx.root, { sha: record.ranAt ?? '' }, { head: pr.headRefOid, dirty: [] });
  if (stale) return `the record of train ${pr.n} is not current at the pull request's head: ${stale}`;
  return null;
}

// The merge commit's body of a direct merge (D-38 (a)1): no backtick, `$`, quote or newline, so the skill runs it as given.
const directMergeBody = (pr) => `devkit train ${pr.n}: direct merge. GitHub reported pull request #${pr.number} CLEAN at ${pr.headRefOid} (every required check passed, no conflict), where auto-merge is refused or not needed.`;

function nextAction(ctx) {
  const gate = gateOf(ctx);
  if (gate) return endAction('blocked', gate.why, gate.reply);
  const { root, env, base, gh } = ctx;
  const lock = lockFile(root, env);
  const age = lockAge(lock, Date.now());
  if (age !== null && age < LOCK_STALE_MS) return endAction('waiting-for-owner', 'train-running', ctx.say('train-running', { where: lock }), { lock });

  const prs = trainPrs(ctx);
  const blocked = (error, detail = {}) => endAction('blocked', 'train-blocked', ctx.say('train-blocked', { error }), { ...detail, error });
  const open = prs.find((pr) => pr.state === 'OPEN');

  const [local] = localTrains(ctx);
  if (local !== undefined && gitOk(root, env, 'cat-file', '-e', `train/${local}:${recordPath(local)}`)) {
    const mine = prs.find((pr) => pr.n === local);
    const push = () => sessionAction('push-train', { n: local, number: mine?.number ?? null, command: ['git', 'push', 'origin', `train/${local}`] });
    if (!mine && !remoteTrains(ctx).includes(local)) return push();
    if (mine?.state === 'OPEN') {
      const tip = gitOut(root, env, 'rev-parse', `train/${local}`);
      if (tip !== mine.headRefOid && gitOk(root, env, 'merge-base', '--is-ancestor', mine.headRefOid, tip)) return push();
    }
  }
  const [remote] = remoteTrains(ctx);
  if (remote !== undefined && !prs.some((pr) => pr.n === remote)) {
    const wt = worktreeOfTrain(ctx, remote);
    if (!wt || !existsSync(join(wt, recordPath(remote)))) return blocked(`train ${remote} is on origin with no pull request, and its checkout under .claude/worktrees is missing, so its record cannot be read`, { n: remote });
    const text = readFileSync(join(wt, recordPath(remote)), 'utf8');
    const record = parseTrainRecord(text);
    const ids = record.error ? `train ${remote}` : idsOf(record.boarded);
    // A record over GitHub's limit opens the pull request with a cut body, written in the worktree's git directory (untracked, removed with it).
    const body = bodyOf(text, remote);
    let bodyFile = join(wt, recordPath(remote));
    if (body !== text) {
      const dir = gitOut(wt, env, 'rev-parse', '--absolute-git-dir');
      mkdirSync(dir, { recursive: true });
      bodyFile = join(dir, BODY_FILE);
      writeFileSync(bodyFile, body);
    }
    return sessionAction('open-train-pr', { n: remote, command: ['gh', 'pr', 'create', '--base', base, '--head', `train/${remote}`, '--title', `train ${remote}: ${ids}`, '--body-file', bodyFile] });
  }

  if (open) {
    const at = { n: open.n, number: open.number };
    if (open.mergeStateStatus === 'BEHIND') return sessionAction('update-train', { ...at, background: true, command: ['node', SELF, 'depart', '--update', '--lang', ctx.lang] });
    const checks = checksItem({ pr: { number: open.number } }, gh);
    if (checks.status === 'blocked') return blocked(checks.reason, at);
    if (checks.details.failing.length) {
      const named = checks.details.failing.map((f) => `${f.name} (${f.link})`).join(', ');
      return blocked(`${checks.details.failing.length === 1 ? 'a check' : 'checks'} of the pull request #${open.number} of train ${open.n} fail: ${named}`, { ...at, failing: checks.details.failing });
    }
    const problem = recordProblem(ctx, open);
    if (problem) return blocked(problem, at);
    if (ctx.model === 'trunk-auto') {
      const setup = mergeSetup(gh, root, 'merge');
      if (!setup.ok) return blocked(`${setup.missing.map(withoutSetupPointer).join('; ')}; github-setup.mjs --method merge allows merge commits and auto-merge`, at);
      // D-38 (a)1: GitHub refuses --auto on a pull request it can already merge, so a CLEAN one is merged now: with the head pinned
      // and the record of the direct merge in the merge commit's body, nothing written in the checkout and nothing pushed.
      if (!open.autoMergeRequest && open.mergeStateStatus === 'CLEAN') return sessionAction('merge-train', { ...at, head: open.headRefOid, command: ['gh', 'pr', 'merge', String(open.number), '--merge', '--match-head-commit', open.headRefOid, '--body', directMergeBody(open)] });
      if (!open.autoMergeRequest) return sessionAction('enable-auto-merge', { ...at, head: open.headRefOid, command: ['gh', 'pr', 'merge', String(open.number), '--auto', '--merge', '--match-head-commit', open.headRefOid] });
      return endAction('waiting-on-github', 'train-auto-merge-on', ctx.say('train-auto-merge-on', at), at);
    }
    if (checks.details.pending.length) return endAction('waiting-on-github', 'train-checks', ctx.say('train-checks', at), at);
    return endAction('waiting-for-owner', 'train-ready', ctx.say('train-ready', at), at);
  }

  const newest = prs[0];
  if (newest?.state === 'MERGED') {
    const record = recordAt(ctx, newest);
    if (!record.error) {
      const listed = gh(['pr', 'list', '--state', 'open', '--limit', '100', '--json', 'number,headRefOid']);
      if (listed.status !== 0) throw new TrainError(`cannot read the pull requests: ${ghError(listed)}`);
      const stillOpen = new Map(JSON.parse(listed.stdout).map((pr) => [pr.number, pr.headRefOid]));
      const leftOpen = record.boarded.find((b) => stillOpen.get(b.number) === b.head);
      if (leftOpen) {
        const comment = `Delivered by train ${newest.n} in #${newest.number} (merge commit ${String(newest.mergeCommit?.oid ?? '').slice(0, 7)}).`;
        const detail = { number: leftOpen.number, train: newest.n, trainNumber: newest.number, comment, command: ['gh', 'pr', 'close', String(leftOpen.number), '--comment', comment] };
        return sessionAction('close-boarded-pr', detail, ctx.say('train-delivered', { n: newest.n, number: newest.number }));
      }
    }
    const wt = worktreeOfTrain(ctx, newest.n);
    const here = { n: newest.n, number: newest.number };
    if (wt) return sessionAction('clean-train', { ...here, what: 'worktree', worktree: wt, command: ['git', 'worktree', 'remove', wt] }, ctx.say('train-delivered', here));
    if (branchDeletable(root, env, newest.n)) return sessionAction('clean-train', { ...here, what: 'branch', command: ['git', 'branch', '-d', `train/${newest.n}`] }, ctx.say('train-delivered', here));
  }

  const set = boardedSet(root, { env, gh, tmp: ctx.tmp, base });
  if (set.boarded.length === 0) return endAction('waiting-for-owner', 'train-nothing', ctx.say('train-nothing'), { skipped: set.skipped });
  return sessionAction('depart', { background: true, boarded: set.boarded.map(({ kind, id, number }) => ({ kind, id, number })), skipped: set.skipped, command: ['node', SELF, 'depart', '--lang', ctx.lang] });
}

// `{ code, action }`. The same session step as the call before (`after`) changed nothing: it ends blocked. Anything unreadable is the
// unreadable end, exit 3.
export function next(start, opts = {}) {
  const ctx = context(start, opts);
  let action;
  try {
    action = nextAction(ctx);
  } catch (e) {
    if (!(e instanceof TrainError)) throw e;
    action = endAction('blocked', 'unreadable', ctx.say('train-blocked', { error: e.message }), { error: e.message });
  }
  if (ctx.after && action.kind === 'session' && ctx.after === action.progressKey) {
    const error = `${action.step} was done and changed nothing`;
    action = endAction('blocked', 'train-blocked', ctx.say('train-blocked', { error }), { error });
  }
  return { code: exitCodeOf(action), action };
}

// ---------------------------------------------------------------- the command line

const USAGE = 'usage: train-loop.mjs next --lang <l> [--after <progressKey>] | depart --lang <l> [--update] [--leave <n> --why <reason>]... | wait --lang <l>';

function parseArgs(argv, { values = [], flags = [] }) {
  const opts = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (values.includes(a)) {
      if (argv[i + 1] === undefined) throw new TrainUsageError(`${a} needs a value; ${USAGE}`);
      opts[a.slice(2)] = argv[++i];
    } else if (flags.includes(a)) opts[a.slice(2)] = true;
    else if (a.startsWith('--')) throw new TrainUsageError(`unknown option ${a}; ${USAGE}`);
    else opts.positional.push(a);
  }
  if (opts.positional.length) throw new TrainUsageError(USAGE);
  return opts;
}

const DEPART_OPTIONS = ['--update', '--lang', '--leave', '--why'];

// The command line of `depart`: { lang, update, leave: [{ number, why }] }, or { lang, refused } with the first `--leave`
// or `--why` out of place (a `--why` followed by an option of `depart` has no reason), in argument order. An unknown option, or a flag with no value, is a usage error.
function parseDepart(argv) {
  const leave = [];
  let lang;
  let update = false;
  let open = null; // the number of the --leave whose --why has not come yet
  let refused = null;
  const refuse = (text) => { refused ??= text; };
  const close = () => { if (open !== null) refuse(`--leave ${open} has no --why`); open = null; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--update') { update = true; continue; }
    if (!DEPART_OPTIONS.includes(a)) throw new TrainUsageError(a.startsWith('--') ? `unknown option ${a}; ${USAGE}` : USAGE);
    if (a === '--why' && DEPART_OPTIONS.includes(argv[i + 1])) { // the option is read as itself, never as the reason
      refuse(open === null ? '--why has no --leave before it' : `--leave ${open}: --why has no reason (the next argument is the option ${argv[i + 1]})`);
      open = null;
      continue;
    }
    const value = argv[++i];
    if (value === undefined) throw new TrainUsageError(`${a} needs a value; ${USAGE}`);
    if (a === '--lang') lang = value;
    else if (a === '--leave') {
      close();
      if (!/^#?[1-9][0-9]*$/.test(value)) { refuse(`--leave ${value} is not a pull request number`); continue; }
      open = Number(value.replace('#', ''));
      if (leave.some((l) => l.number === open)) refuse(`--leave ${open} is given twice`);
    } else if (open === null) refuse('--why has no --leave before it');
    else { leave.push({ number: open, why: value }); open = null; }
  }
  close();
  return refused === null ? { lang, update, leave } : { lang, refused };
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

const failure = (argv, e) => {
  const message = e instanceof Error ? e.message : String(e);
  const lang = argv.indexOf('--lang') === -1 ? undefined : argv[argv.indexOf('--lang') + 1];
  return { code: 3, stdout: json({ version: 1, error: message, reply: render(lang, 'request-unreadable') }), stderr: `train-loop: ${message}\n` };
};

export function main(argv, opts = {}) {
  const common = { env: opts.env ?? process.env, gh: opts.gh, tmp: opts.tmp };
  const cwd = opts.cwd ?? process.cwd();
  try {
    const [sub, ...rest] = argv;
    if (sub === 'next') {
      const o = parseArgs(rest, { values: ['--lang', '--after'] });
      const r = next(cwd, { ...common, lang: o.lang, after: o.after ?? null });
      return { code: r.code, stdout: json(r.action), stderr: '' };
    }
    if (sub === 'depart') {
      const o = parseDepart(rest);
      const r = o.refused ? refusal(o.lang, o.refused) : depart(cwd, { ...common, lang: o.lang, update: o.update, leave: o.leave });
      return { code: r.code, stdout: json(r.out), stderr: '' };
    }
    throw new TrainUsageError(USAGE);
  } catch (e) {
    if (e instanceof TrainError && !(e instanceof TrainUsageError)) {
      const reply = render(argv.indexOf('--lang') === -1 ? undefined : argv[argv.indexOf('--lang') + 1], 'train-blocked', { error: e.message });
      return { code: 3, stdout: json({ version: 1, result: 'unreadable', error: e.message, reply }), stderr: `train-loop: ${e.message}\n` };
    }
    return failure(argv, e);
  }
}

const POLL_DEFAULT = 30;
const realSleep = (seconds) => new Promise((resolve) => { setTimeout(resolve, seconds * 1000); });

// `wait`: the first action when it is not a wait on GitHub, else the first action that differs from it, polling every
// DEVKIT_POLL_SECONDS with no limit.
async function runWait(argv, opts) {
  const o = parseArgs(argv, { values: ['--lang'] });
  const env = opts.env ?? process.env;
  const cwd = opts.cwd ?? process.cwd();
  const seconds = Number(env.DEVKIT_POLL_SECONDS ?? POLL_DEFAULT);
  const interval = Number.isFinite(seconds) && seconds > 0 ? seconds : POLL_DEFAULT;
  const poll = () => next(cwd, { env, gh: opts.gh, tmp: opts.tmp, lang: o.lang });
  const first = poll();
  const waiting = (r) => r.action.kind === 'end' && r.action.end.state === 'waiting-on-github';
  if (!waiting(first)) return { code: 0, stdout: json(first.action), stderr: '' };
  const sleep = opts.sleep ?? realSleep;
  let failures = 0;
  for (;;) {
    await sleep(interval);
    let r;
    try { r = poll(); } catch (e) { failures += 1; if (failures >= 3) throw e; continue; }
    failures = 0;
    if (r.action.progressKey !== first.action.progressKey) return { code: 0, stdout: json(r.action), stderr: '' };
  }
}

export async function runCommand(argv, opts = {}) {
  if (argv[0] !== 'wait') return main(argv, opts);
  try {
    return await runWait(argv.slice(1), opts);
  } catch (e) {
    return failure(argv, e);
  }
}

function isMain() {
  try { return realpathSync(process.argv[1]) === SELF; } catch { return false; }
}

if (isMain()) {
  runCommand(process.argv.slice(2)).then((r) => {
    process.stdout.write(r.stdout);
    process.stderr.write(r.stderr);
    process.exitCode = r.code;
  });
}
