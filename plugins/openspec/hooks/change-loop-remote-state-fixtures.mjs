// What the parts of change-loop-remote-state.test.mjs share (slow-files-split-2): the top-level helpers more than one part uses, moved here unchanged. No test lives here and nothing is made when the module is
// imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { put, commitAll, cleanEnvLoop as cleanEnv, FLOWS, nextOf, endOf, run } from './test-fixtures.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { main } from './change-loop.mjs';

export const { changeState, runFactsOf, githubSilent, sessionTitle: titleOf, STATE_ICON } = changeLoopModule;
export const stateOf = (action, facts = null, opts = {}) => changeState(action, facts, { lang: 'en', ...opts });
export const planStage = (over = {}) => run({ ...over, rep: { next: nextOf(FLOWS.devkit, 'proposal', 'no-file'), stages: { proposal: { state: 'pending', reasonCode: 'no-file' } } } });
export const grillOf = (over = {}) => run({ ...over, rep: { next: nextOf(FLOWS.devkit, 'requirements', 'no-file') } });
export const approvalEnd = (over = {}) => run({ ...over, rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') } });

export const ceilingEnd = (over = {}) => run({ ...over, rep: { end: endOf('blocked', 'readiness', 'ceiling-reached', { stage: 'readiness', attempt: 3, ceiling: 3 }) } });

export const stateCmd = (cwd, extra = [], env = cleanEnv, opts = {}) => main(['state', '--lang', 'en', ...extra], { cwd, env, ...opts });
export const entriesOfRun = (r) => { assert.equal(r.code, 0, r.stdout + r.stderr); return JSON.parse(r.stdout).changes; };
export const entryOf = (r) => { const list = entriesOfRun(r); assert.equal(list.length, 1); return list[0]; };
export const noGh = () => ({ status: 1, stdout: '', stderr: 'offline' });
export const answeringGh = () => ({ status: 0, stdout: '[]', stderr: '' });
export const writeRunFile = (cwd, patch) => {
  const file = changeLoopModule.runFilePath(cwd);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ version: 1, places: 1, ...patch }));
};
export const ITEM_REC = { a: { session: 'local_a', marker: '0123456789abcdef', at: '2026-11-28T15:00:00.000Z', refused: null, lost: null } };
export const nowIso = () => new Date().toISOString();
export const roadmapOfIds = (...ids) => `# Roadmap\n\n## Round 1: x\n${ids.map((id) => `- [ ] ${id}`).join('\n')}\n`;
export const withRoadmap = (root, ...ids) => { put(root, { 'openspec/roadmap.md': roadmapOfIds(...ids) }); commitAll(root, 'roadmap'); return root; };

export const OPEN = { '.openspec.yaml': 'schema: devkit\n' };
