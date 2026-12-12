// roadmap-named-status-runs.test.mjs, the named roadmaps (multi-roadmaps): `/devkit status` takes a named roadmap's state from that roadmap's own run file. One of the six parts roadmap-named.test.mjs was split into by roadmap-named-split.
// Sections D-12 (the state from the roadmap's own run file), lines 1252 to 1324 of the file before that split, in the same order and with no test renamed; the other parts are `roadmap-named.test.mjs`, `roadmap-named-command.test.mjs`, `roadmap-named-status.test.mjs`, `roadmap-named-status-conducted.test.mjs`, `roadmap-named-readers.test.mjs`, with the shared helpers in `roadmap-named-fixtures.mjs`.
// Run by `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named-status-runs.test.mjs`.
// The module is read as a namespace so a missing export fails its own test and not the whole file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unlinkSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import * as RUN from './run-file.mjs';
import { projectWithRoadmaps } from './roadmap-loop-fixtures.mjs';
import { doStatus, cmd, FLAGS, jsonOf, put, commitAll, addOpen } from './test-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';
import { ROUND_ONE, alphaFile, writeRunAt, statusOf, openOnAlpha, rowsOf, blockOf } from './roadmap-named-fixtures.mjs';

fakeGitFile();

// ---------------------------------------------------------------- D-12: /devkit status lists every roadmap (the state from the roadmap's own run file)

// Invariant (round-29 AC-4, D-5): a named roadmap's change takes its state from that roadmap's own run file (`roadmap-run-<name>.json`) and its own action,
// never from the default roadmap's run; a change that began under the previous script, or that the board cannot read, stays under "Outside the roadmap".
// Layer: roadmap-loop.mjs#collectRoadmap (otherRuns, otherActions) and #boardRows, through `status`. Suite: roadmap-named-status-runs.

test('round-29 AC-4 a change declared blocked in the alpha run file lands under "Blocked" with its roadmap named, though the default run declares nothing', () => {
  const root = openOnAlpha();
  writeRunAt(alphaFile(root), { declared: { a1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Blocked/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 .*tests.* · roadmap alpha$/i.test(r)), out);
  assert.match(blockOf(out, 'd1') ?? '', /^Waiting for you/, `the default roadmap's change is not moved: ${out}`);
});

test('round-29 AC-4 the same declaration in the default run file does not move the alpha change (the board reads the roadmap\'s own run)', () => {
  const root = openOnAlpha();
  writeRunAt(RUN.runFilePath(root), { declared: { a1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Waiting for you/, out);
});

test('round-29 AC-4 an alpha change with nothing declared lands under "Waiting for you" from its own action (the grill), naming the roadmap', () => {
  const out = statusOf(openOnAlpha());
  assert.match(blockOf(out, 'a1') ?? '', /^Waiting for you/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 .* · roadmap alpha$/.test(r) && !/^a1 · roadmap alpha$/.test(r)), `the row carries its state's text: ${out}`);
});

test('round-29 AC-4 an alpha change that began under the previous script stays under "Outside the roadmap" with today\'s text', () => {
  const root = openOnAlpha();
  put(root, { 'openspec/changes/a1/requirements.md': 'no stage header here\n' });
  commitAll(root, 'a1 under the previous script');
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Outside the roadmap/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 not on the roadmap: /.test(r)), out);
  assert.ok(!rowsOf(out).some((r) => /^a1 .*· roadmap alpha$/.test(r)), out);
});

test('round-29 AC-4 an alpha change whose action cannot be read stays under "Outside the roadmap" and the board still prints', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1') }, { roadmap: ROUND_ONE('[ ] d1') });
  addOpen(root, 'a1');
  addOpen(root, 'd1');
  unlinkSync(join(root, 'openspec/changes/a1/.openspec.yaml'));
  mkdirSync(join(root, 'openspec/changes/a1/.openspec.yaml')); // a directory where the file was: the read fails with EISDIR for any uid (root included), not "missing": nextAction throws LoopUsageError
  const r = doStatus(root);
  assert.equal(r.code, 0, r.stderr);
  assert.match(blockOf(r.stdout, 'a1') ?? '', /^Outside the roadmap/, r.stdout);
  assert.ok(!rowsOf(r.stdout).some((x) => /^a1 .*· roadmap alpha$/.test(x)), r.stdout);
  assert.match(blockOf(r.stdout, 'd1') ?? '', /^Waiting for you/, r.stdout);
});

test('round-29 AC-4 an open change no roadmap lists is under "Outside the roadmap" and names no roadmap', () => {
  const out = statusOf(openOnAlpha());
  assert.match(blockOf(out, 'loose') ?? '', /^Outside the roadmap/, out);
  assert.ok(!rowsOf(out).some((r) => /^loose .*· roadmap /.test(r)), out);
});

test('round-29 AC-4 a change no roadmap lists stays outside, and status --json keeps its four fields and adds state', () => {
  const root = openOnAlpha();
  const json = jsonOf(cmd(root, ['status', '--json', ...FLAGS]).stdout);
  assert.deepEqual(Object.keys(json), ['version', 'machine', 'changes']);
  assert.deepEqual(json.changes.map((c) => c.id).sort(), ['a1', 'd1', 'loose']);
  assert.ok(json.changes.every((c) => JSON.stringify(Object.keys(c)) === JSON.stringify(['id', 'where', 'icon', 'waitsForPlace', 'state'])));
  const outside = statusOf(root);
  assert.match(outside.slice(outside.indexOf('Outside the roadmap')), /loose +not on the roadmap: /);
});
