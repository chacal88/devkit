// Labels every git call a test makes: sets GITCOUNT_TEST to the running test's name; the git shim on PATH logs it.
import { createRequire, syncBuiltinESMExports } from 'node:module';
import { appendFileSync, writeFileSync, readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const nt = require('node:test');
const orig = nt.test;
const names = process.env.GITCOUNT_NAMES;
function wrap(fn, name) {
  if (typeof fn !== 'function') return fn;
  return function (...a) {
    process.env.GITCOUNT_TEST = name; if (process.env.GITCOUNT_CUR) writeFileSync(process.env.GITCOUNT_CUR, name);
    if (names) appendFileSync(names, name + '\n');
    return fn.apply(this, a);
  };
}
function patched(name, opts, fn) {
  if (typeof name === 'function') return orig.call(this, wrap(name, name.name || '<anon>'));
  if (typeof opts === 'function') return orig.call(this, name, wrap(opts, name));
  return orig.call(this, name, opts, wrap(fn, name));
}
Object.assign(patched, orig);
nt.test = patched;
// Child Node processes a test starts: logged as "<test>\t<node>" in the same log as git calls.
const cp = require('node:child_process');
const log = process.env.GITCOUNT_LOG;
for (const k of ['spawnSync', 'execFileSync', 'spawn', 'execFile']) {
  const o = cp[k];
  cp[k] = function (cmd, ...rest) {
    if (log && (cmd === process.execPath || cmd === 'node')) appendFileSync(log, `${process.env.GITCOUNT_CUR ? readFileSync(process.env.GITCOUNT_CUR, "utf8") : ""}\t<node>\n`);
    return o.call(this, cmd, ...rest);
  };
}
syncBuiltinESMExports();
process.env.GITCOUNT_TEST = "<module>"; if (process.env.GITCOUNT_CUR) writeFileSync(process.env.GITCOUNT_CUR, "<module>");
