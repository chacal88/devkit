// roadmap-named-status-conducted.test.mjs, the named roadmaps (multi-roadmaps): `/devkit status` with conducted runs. One of the six parts roadmap-named.test.mjs was split into by roadmap-named-split.
// Sections D-12 (conducted runs), lines 1325 to 1363 of the file before that split, in the same order and with no test renamed; the other parts are `roadmap-named.test.mjs`, `roadmap-named-command.test.mjs`, `roadmap-named-status.test.mjs`, `roadmap-named-status-runs.test.mjs`, `roadmap-named-readers.test.mjs`, with the shared helpers in `roadmap-named-fixtures.mjs`.
// Run by `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named-status-conducted.test.mjs`.
// The module is read as a namespace so a missing export fails its own test and not the whole file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as RUN from './run-file.mjs';
import * as LOOP from './roadmap-loop.mjs';
import { OFFLINE, cleanEnvLoop } from './test-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';
import { alphaFile, writeRunAt, say, statusOf, openOnAlpha, rowsOf, blockOf } from './roadmap-named-fixtures.mjs';

fakeGitFile();

// ---------------------------------------------------------------- D-12: /devkit status lists every roadmap (conducted runs)

// Invariant (round-29 AC-4 and helper-conductor D-36): a named roadmap's change takes its state from that roadmap's own run file, conducted or not; a conducted run
// (one that holds item sessions) never lends its items, holds or owner lines to another roadmap's change. Layer: roadmap-loop.mjs#collectRoadmap and #boardRows, through `status`.
// Suite: roadmap-named-status-conducted.
const ITEMS = () => ({ a1: { session: 'local_a1', marker: '0123456789abcdef', at: new Date().toISOString(), refused: null, lost: null } });
const heldRun = (kind, over = {}) => ({ items: ITEMS(), holds: { a1: { kind, at: new Date().toISOString(), recheckAt: null, params: {} } }, ...over });
const lineOf = (gate) => ({ gate, questions: [], request: null, summary: null, at: new Date().toISOString(), shown: [], pushedAt: null });

test('conductor AC-7 board: a conducted default run judges an alpha change from the alpha run file, not from its own items, holds and owner line', () => {
  const root = openOnAlpha();
  writeRunAt(RUN.runFilePath(root), { ...heldRun('place'), ownerWaits: { a1: lineOf('merge') } });
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Waiting for you/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 .* · roadmap alpha$/.test(r)), out);
  assert.ok(!rowsOf(out).some((r) => /^a1 .*answer in the session the run was typed in/.test(r)), `the default run's owner line is not a's: ${out}`);
});

test('conductor AC-7 board: with both runs conducted, an alpha change reads the alpha run\'s hold, not the default run\'s', () => {
  const root = openOnAlpha();
  writeRunAt(RUN.runFilePath(root), heldRun('place'));
  writeRunAt(alphaFile(root), heldRun('load'));
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^In the queue/, out);
  assert.ok(rowsOf(out).some((r) => r === `a1 ${say('queue.held-load')} · roadmap alpha`), out);
});

test('conductor AC-7 board: a conducted alpha run\'s owner line puts its change in "Waiting for you", answered in the session the run was typed in', () => {
  const root = openOnAlpha();
  writeRunAt(alphaFile(root), { items: ITEMS(), ownerWaits: { a1: lineOf('merge') } });
  const out = statusOf(root);
  assert.match(blockOf(out, 'a1') ?? '', /^Waiting for you/, out);
  assert.ok(rowsOf(out).some((r) => /^a1 .* · answer in the session the run was typed in · roadmap alpha$/.test(r)), out);
});

test('conductor AC-10 board: the board\'s facts carry no waitsFor or unpushed map (the session-per-change facts removed)', () => {
  const root = openOnAlpha();
  const facts = LOOP.collectRoadmap(root, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, wheres: 'board' });
  assert.deepEqual(['waitsFor', 'unpushed'].filter((k) => Object.hasOwn(facts, k)), []);
});
