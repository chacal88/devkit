// The git seam of devkit-core (ADR [git-seam-tests]): the same block as plugins/openspec/hooks/guard.mjs, because the packs install apart.
// git-seam.test.mjs of devkit-openspec holds the copies equal.
import { execFileSync, spawnSync } from 'node:child_process';

// ---- git seam (ADR [git-seam-tests]): every git spawn of the pack goes through here; keep each copy equal
const GIT_RUNNER = Symbol.for('devkit.git-runner');
export function spawnGit(args, options) {
  const runner = globalThis[GIT_RUNNER];
  return runner ? runner.spawnSync(args, options) : spawnSync('git', args, options);
}
export function execGit(args, options) {
  const runner = globalThis[GIT_RUNNER];
  return runner ? runner.execFileSync(args, options) : execFileSync('git', args, options);
}
export function useGit(runner) {
  const before = globalThis[GIT_RUNNER];
  globalThis[GIT_RUNNER] = runner;
  return () => { globalThis[GIT_RUNNER] = before; };
}
// ---- end of the git seam
