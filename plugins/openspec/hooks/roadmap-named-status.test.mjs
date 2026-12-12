// roadmap-named-status.test.mjs, the named roadmaps (multi-roadmaps): `/devkit status` lists every roadmap: the rows and the roadmap named on a row. One of the six parts roadmap-named.test.mjs was split into by roadmap-named-split.
// Sections D-12 (the rows and the roadmap names), lines 1179 to 1251 of the file before that split, in the same order and with no test renamed; the other parts are `roadmap-named.test.mjs`, `roadmap-named-command.test.mjs`, `roadmap-named-status-runs.test.mjs`, `roadmap-named-status-conducted.test.mjs`, `roadmap-named-readers.test.mjs`, with the shared helpers in `roadmap-named-fixtures.mjs`.
// Run by `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named-status.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectWithRoadmaps, rowAt } from './roadmap-loop-fixtures.mjs';
import { cmd, put, commitAll } from './test-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';
import { ROUND_ONE, say, statusOf, openOnAlpha, rowsOf } from './roadmap-named-fixtures.mjs';

fakeGitFile();

// ---------------------------------------------------------------- D-12: /devkit status lists every roadmap

// Invariant: `/devkit status` prints the board as it did, preceded by one row per roadmap (done of total) only when a named or invalid roadmap file exists.
// Layer: roadmap-loop.mjs#statusCmd and #boardOf (through `status`). Suite: roadmap-named-status.
const FORTY = [...Array.from({ length: 12 }, (_, i) => `[x] done-${i + 1}`), ...Array.from({ length: 28 }, (_, i) => `[ ] todo-${i + 1}`)];
const ALPHA_THREE = ROUND_ONE('[ ] a1', '[ ] a2', '[ ] a3');
// What `status` printed on a project with only openspec/roadmap.md (`[x] d1`, `[ ] d2`) and on one with no roadmap, before this change.
const TODAYS_BOARD = 'Roadmap: 0 open of 1 · 1 in the queue · 0 archived\n\nIn the queue\n  d2   ready to start\nOutside the roadmap (the roadmap does not touch them)\n  d1   ticked on the roadmap but not archived\n';
const TODAYS_NOTHING = 'This project has no roadmap and no unfinished change.\n';
const row = rowAt(10); // the ids pad to the longest id plus three: `default` and `Beta.md` give 10
const alphaRow = rowAt(8); // `alpha` alone gives 8

test('AC-14 status with no named roadmap file prints exactly today\'s board (guard of today, passes on the base)', () => {
  assert.equal(statusOf(projectWithRoadmaps({}, { roadmap: ROUND_ONE('[x] d1', '[ ] d2') })), TODAYS_BOARD);
  assert.equal(statusOf(projectWithRoadmaps({}, {})), TODAYS_NOTHING);
});
test('AC-7 status with the default roadmap (12 of 40) and alpha (0 of 3) opens with the header, default, alpha, then the board', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_THREE }, { roadmap: ROUND_ONE(...FORTY) });
  const lines = statusOf(root).split('\n');
  assert.deepEqual(lines.slice(0, 3), [say('status-roadmaps'), row('default', say('status-roadmap', { done: 12, total: 40 })), row('alpha', say('status-roadmap', { done: 0, total: 3 }))]);
  assert.match(lines.slice(3).join('\n'), /^\nRoadmap: /, 'the board of the default roadmap follows');
});
test('AC-7 the board that follows the roadmap rows is the one a project with only that default roadmap prints', () => {
  const small = { roadmap: ROUND_ONE('[x] d1', '[ ] d2') };
  const out = statusOf(projectWithRoadmaps({ alpha: ALPHA_THREE }, small));
  assert.ok(out.endsWith(`\n${TODAYS_BOARD}`), out);
});
test('AC-7 an invalid file is listed after the named roadmaps, and names its file', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_THREE, Beta: ALPHA_THREE }, { roadmap: ROUND_ONE('[x] d1') });
  const lines = statusOf(root).split('\n');
  assert.deepEqual(lines.slice(1, 4), [row('default', say('status-roadmap', { done: 1, total: 1 })), row('alpha', say('status-roadmap', { done: 0, total: 3 })), row('Beta.md', say('status-roadmap-invalid'))]);
});
test('AC-7 with no default file status lists alpha and then today\'s no-roadmap board', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_THREE }, {});
  assert.equal(statusOf(root), `${say('status-roadmaps')}\n${alphaRow('alpha', say('status-roadmap', { done: 0, total: 3 }))}\n\n${TODAYS_NOTHING}`);
});
test('AC-7 a roadmap\'s archived line counts as done', () => {
  const root = projectWithRoadmaps({ alpha: ALPHA_THREE }, { roadmap: ROUND_ONE('[ ] d1') });
  put(root, { 'openspec/changes/archive/2026-11-20-a2/.openspec.yaml': 'schema: devkit\n' });
  commitAll(root, 'archive a2');
  assert.ok(statusOf(root).includes(row('alpha', say('status-roadmap', { done: 1, total: 3 }))));
});

// Invariant (round-29 AC-4): `/devkit status` lists a change a named roadmap lists and that is open in this clone in the block of its state, its row ending
// `· roadmap <name>` (`· do roadmap <name>` in pt-BR); a change no roadmap lists stays under "Outside the roadmap"; `status --json` keeps its fields.
// Layer: roadmap-loop.mjs#collectRoadmap (wheres `board`) and #boardRows, through `status`. Suite: roadmap-named-status.
// Both open changes wait for the grill, so their rows sit in the owner's block; what matters is that they are above "Outside the roadmap".
const underWay = (out) => out.slice(out.indexOf('Waiting for you'), out.indexOf('Outside the roadmap'));

test('round-29 AC-4 status lists a named roadmap\'s open change in its state\'s block, naming the roadmap', () => {
  const out = statusOf(openOnAlpha());
  assert.ok(underWay(out).includes('a1'), out);
  assert.ok(rowsOf(underWay(out)).some((r) => /^a1 .* · roadmap alpha$/.test(r)), out);
  assert.ok(rowsOf(underWay(out)).some((r) => /^d1 [^·]*$/.test(r)), `d1's row names no roadmap: ${out}`);
  const outside = out.slice(out.indexOf('Outside the roadmap'));
  assert.ok(!outside.includes('a1'), 'a1 is not outside the roadmap');
  assert.match(outside, /loose +not on the roadmap: /);
});

test('round-29 AC-4 status names the roadmap in Brazilian Portuguese with "do roadmap"', () => {
  const out = cmd(openOnAlpha(), ['status', '--lang', 'pt-BR', '--load-limit', '80']).stdout;
  assert.ok(rowsOf(out).some((r) => /^a1 .* · do roadmap alpha$/.test(r)), out);
});
