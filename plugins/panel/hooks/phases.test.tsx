// The fence reading of `phases.ts` (panel-fence-reader D-2). Suite: `plugin test plugins/panel` under the desktop app's bundled binary.
// Invariant: the panel reads a fence in a `tasks.md` as `deliver-check.mjs` does (CommonMark at the top level of the text), so its counts
// equal the delivery checker's on the same file. Layer: `phases.ts` (`fenceBlocks`, `readPhases`), called directly. One test per row of
// `FENCE_CASES`, each asserting the fenced blocks and the counts and open ids of the lines outside them.

import { expect, test } from 'claude-code/testing'

import { FENCE_CASES } from './fixtures/fences'
import { fenceBlocks, readPhases } from './phases'

for (const row of FENCE_CASES) {
  test(row.name, () => {
    expect(fenceBlocks(row.text)).toEqual(row.blocks)
    const read = readPhases(row.text)
    expect(read.done).toBe(row.done)
    expect(read.total).toBe(row.total)
    expect(read.phases.flatMap(p => p.open.map(t => t.id))).toEqual(row.open)
  })
}
