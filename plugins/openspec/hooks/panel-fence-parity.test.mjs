// Tests for the panel's fence cases (panel-fence-reader D-4). Run by `node scripts/test-suite.mjs`, in a process of its own; alone:
// `node scripts/test-suite.mjs plugins/openspec/hooks/panel-fence-parity.test.mjs`.
// Invariant of the file: every row of FENCE_CASES (the table `plugins/panel/hooks/phases.test.tsx` checks the panel's port against)
// holds the values `deliver-check.mjs` computes (`fenceBlocks`, `parseTasks`) for its text, so a change of the checker's fence rule
// turns this file red while the panel suite stays green. Layer: the exported functions of deliver-check.mjs, called directly on the
// fixture's rows. Suite: test-suite.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FENCE_CASES } from '../../panel/hooks/fixtures/fences.ts';
import { fenceBlocks, parseTasks } from './deliver-check.mjs';

for (const row of FENCE_CASES) {
  test(`panel-fence-parity ${row.name}`, () => {
    const tasks = parseTasks(row.text);
    assert.deepEqual(fenceBlocks(row.text), row.blocks, 'blocks');
    assert.equal(tasks.filter((task) => task.done).length, row.done, 'done');
    assert.equal(tasks.length, row.total, 'total');
    assert.deepEqual(tasks.filter((task) => !task.done).map((task) => task.id), row.open, 'open');
  });
}
