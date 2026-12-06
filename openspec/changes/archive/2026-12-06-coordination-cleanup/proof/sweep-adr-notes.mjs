// For each test reading one of the five ADRs that phase 5 gives a Note, print the lines (within 12 after the read)
// that slice by position: Note, Context, the first paragraph, a fixed index or a line count.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const ADRS = /0006-phases|0009-compozy-loop|0010-openspec-as|0024-compozy-runs|0042-coordination-panels|\bn6\b/;
const files = execFileSync('git', ['ls-files', '*.test.mjs', '*.test.tsx'], { encoding: 'utf8' }).trim().split('\n');
const SLICE = /Note \(|Note \\\(|## Context|indexOf\(|search\(|split\('\\n\\n'\)|\.slice\(0, \d+\)|\[0\]|\[1\]|\.find\(|startsWith\(|lines\(/;
for (const f of files) {
  const lines = readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    if (!ADRS.test(l)) return;
    for (let k = i; k < Math.min(lines.length, i + 13); k++) if (SLICE.test(lines[k])) console.log(`${f}:${k + 1}: ${lines[k].trim().slice(0, 200)}`);
  });
}
