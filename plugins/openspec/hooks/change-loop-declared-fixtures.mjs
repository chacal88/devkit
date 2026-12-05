// What the parts of change-loop-declared.test.mjs share (slow-files-split-2): the top-level helpers more than one part uses, moved here unchanged. No test lives here and nothing is made when the module is
// imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { git, put, commitAll, head as stageHead } from './test-fixtures.mjs';
import { deliveredChange, check } from './change-loop-fixtures.mjs';
import * as CL from './change-loop.mjs';

export const errorOf = (r) => JSON.parse(r.stdout).error;

export const declare = (cwd, env, key, params = [], lang = 'en') => CL.main(['declare', 'feat', key, '--lang', lang, ...params.flatMap((p) => ['--param', p])], { cwd, env });
export const linesOf = (r) => r.stdout.split('\n');
export const recordOf = (wt) => join(wt, 'openspec', 'changes', 'feat', 'declared.json');
export const stepsOf = (wt) => JSON.parse(readFileSync(recordOf(wt), 'utf8')).steps;

// A delivered change (`deliveredChange`) whose tasks.md is `lines`, committed with its stage header at the code's commit.
export function withTasks(lines) {
  const d = deliveredChange({ checks: [check('build', 'pass')] });
  const sha = git(d.wt, 'rev-parse', 'HEAD');
  put(d.wt, { 'openspec/changes/feat/tasks.md': `${stageHead('tasks', sha)}# Tasks\n\n${lines.join('\n')}\n` });
  commitAll(d.wt, 'tasks');
  return d;
}
