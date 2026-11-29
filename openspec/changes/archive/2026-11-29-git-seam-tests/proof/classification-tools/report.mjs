// Per file: tests with no git call, tests whose git calls only build or read a repository, tests that run a
// real-layer git command (merge, rebase, worktree, push, fetch, pull, clone), and the git calls of each group.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const out = process.argv[2];
const REAL = new Set(['merge', 'rebase', 'push', 'fetch', 'pull', 'clone', 'merge-tree', 'merge-file', 'cherry-pick']);
const tot = { tests: 0, none: 0, facts: 0, real: 0, gNone: 0, gFacts: 0, gReal: 0, gModule: 0, node: 0, nodeTests: 0 };
for (const d of readdirSync(out).filter((f) => f.endsWith('.done')).sort()) {
  const key = d.replace(/\.done$/, '');
  const file = readFileSync(join(out, d), 'utf8').split('\t')[0];
  const secs = readFileSync(join(out, d), 'utf8').match(/secs=(\d+)/)[1];
  const names = [...new Set(readFileSync(join(out, `${key}.names`), 'utf8').split('\n').filter(Boolean))];
  const per = new Map(names.map((n) => [n, { git: 0, real: false, node: 0 }]));
  let mod = 0;
  for (const line of readFileSync(join(out, `${key}.log`), 'utf8').split('\n').filter(Boolean)) {
    const [who, sub] = line.split('\t');
    if (who === '<module>' || !per.has(who)) { if (sub !== '<node>') mod++; continue; }
    const p = per.get(who);
    if (sub === '<node>') p.node++; else { p.git++; if (REAL.has(sub)) p.real = true; }
  }
  const r = { tests: names.length, none: 0, facts: 0, real: 0, gFacts: 0, gReal: 0, nodeTests: 0, node: 0 };
  for (const p of per.values()) {
    if (p.node) { r.nodeTests++; r.node += p.node; }
    if (!p.git) r.none++;
    else if (p.real) { r.real++; r.gReal += p.git; }
    else { r.facts++; r.gFacts += p.git; }
  }
  const all = r.gFacts + r.gReal + mod;
  const pct = (x) => (all ? ((100 * x) / all).toFixed(1) : '0.0');
  console.log(`${file} | ${secs} s alone | ${r.tests} tests: ${r.none} no git, ${r.facts} git for facts only, ${r.real} run a real-layer command | git calls ${all}: facts-only tests ${r.gFacts} (${pct(r.gFacts)}%), real-layer tests ${r.gReal} (${pct(r.gReal)}%), module level ${mod} (${pct(mod)}%) | ${r.nodeTests} tests start ${r.node} child node processes`);
  tot.tests += r.tests; tot.none += r.none; tot.facts += r.facts; tot.real += r.real; tot.gFacts += r.gFacts; tot.gReal += r.gReal; tot.gModule += mod; tot.node += r.node; tot.nodeTests += r.nodeTests;
}
const all = tot.gFacts + tot.gReal + tot.gModule;
console.log(`SAMPLE TOTAL | ${tot.tests} tests: ${tot.none} no git (${((100 * tot.none) / tot.tests).toFixed(1)}%), ${tot.facts} facts only (${((100 * tot.facts) / tot.tests).toFixed(1)}%), ${tot.real} real-layer command (${((100 * tot.real) / tot.tests).toFixed(1)}%) | git calls ${all}: facts-only ${tot.gFacts} (${((100 * tot.gFacts) / all).toFixed(1)}%), real-layer ${tot.gReal} (${((100 * tot.gReal) / all).toFixed(1)}%), module ${tot.gModule} (${((100 * tot.gModule) / all).toFixed(1)}%) | ${tot.nodeTests} tests start ${tot.node} child node processes`);
