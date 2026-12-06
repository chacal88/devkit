// The absence pins (assert.doesNotMatch regexes, !includes strings) of the test files that read the two pages,
// tried against every new text D-12 spells out. Prints each pin a new text would trip.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const files = execFileSync('git', ['ls-files', '*.test.mjs'], { encoding: 'utf8' }).trim().split('\n')
  .filter((f) => /coordination-design\.md|openspec-flow\.md/.test(readFileSync(f, 'utf8')));
const a_fetch = '`deliver-check`, which the delivery row reuses in-process, is read-only: it never writes files, refs or GitHub objects, and never fetches: the loops of `/devkit change` and `/devkit roadmap` fetch the base before they ask it, and a run by hand needs `git fetch origin --prune --quiet` first.';
const NEW = [
  // coordination-design.md, D-12
  'It replaced `conduct-check.mjs` and `deliver-check.mjs` as the next-step oracle: round 24 (`coordination-cleanup`) removed `conduct-check.mjs`, whose delivery row moved to `delivery-row.mjs`, and kept `deliver-check.mjs` whole as the delivery checker the change loop asks, the `--ci` check and the file consumer CI downloads (ADR [coordination-cleanup]).',
  '(removed with the session per change, ADR 0044)',
  'a roadmap run is conducted by one scheduled task with no session per change since ADR 0044; the session per change of ADR 0014 and the run\'s ticket of ADR 0021 are removed',
  'round 24 removed the old panel and `conduct-check.mjs`',
  '| `conduct-check.mjs` | removed in round 24 (`coordination-cleanup`); its delivery row is `delivery-row.mjs` |',
  '| `deliver-check.mjs` as the next-step oracle | stays: the delivery checker, the `--ci` check and the consumer CI download; no longer the next-step oracle |',
  '| The child-session rules and code (ADR 0006) | removed in round 24 |',
  '| `devkit-panel`, the current panel | removed in round 24; the pack is the read-only panels of round 23 |',
  'The owner liked a parent session with grouped child sessions',
  // docs/openspec-flow.md, D-12
  '### The delivery row (`delivery-row.mjs`)',
  '`delivery-row.mjs` maps `deliver-check`\'s next step to its actor, agent and final state and applies the four overrides below; the change loop reads it in-process. '
    + a_fetch,
  'the delivery row first looks for a merge of `origin/<base>` made in the archive\'s worktree and not pushed',
  '**Delivery rows.** Once the planning stages pass,',
];
const text = NEW.join('\n');
for (const f of files) {
  const src = readFileSync(f, 'utf8').split('\n');
  src.forEach((l, i) => {
    for (const m of l.matchAll(/doesNotMatch\([^,]+,\s*\/((?:[^/\\\n]|\\.)+)\/([a-z]*)/g)) {
      let rx; try { rx = new RegExp(m[1], m[2]); } catch { continue; }
      if (rx.test(text)) console.log(`${f}:${i + 1}: /${m[1]}/ trips on a new text`);
    }
    for (const m of l.matchAll(/!\s*\w+\.includes\('((?:[^'\\]|\\.){6,})'\)/g)) if (text.includes(m[1])) console.log(`${f}:${i + 1}: '${m[1]}' trips`);
  });
}
console.log(`absence readers: ${files.length}`);
