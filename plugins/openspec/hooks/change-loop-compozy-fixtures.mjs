// What the parts of change-loop-compozy.test.mjs share (slow-files-split-2): the top-level helpers more than one part uses, moved here unchanged. No test lives here and nothing is made when the module is
// imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gitRepo, put, cleanEnvLoop as cleanEnv, FLOWS, nextOf, planChange } from './test-fixtures.mjs';
import { approvalState } from './deliver-check.mjs';
import * as changeLoopModule from './change-loop.mjs';
import { main } from './change-loop.mjs';
import { readRepo } from './change-loop-fixtures.mjs';

export const frontmatterOf = (text) => text.split('\n').slice(1, text.split('\n').indexOf('---', 1));

// The `skills:` list of an agent file's frontmatter, with any `<plugin>:` prefix removed.
export function agentSkills(text) {
  const lines = frontmatterOf(text);
  const at = lines.findIndex((l) => l === 'skills:');
  if (at < 0) return [];
  const out = [];
  for (const l of lines.slice(at + 1)) {
    const m = /^\s+-\s+(\S+)\s*$/.exec(l);
    if (!m) break;
    out.push(m[1].replace(/^[\w-]+:/, ''));
  }
  return out.sort();
}

// { name, description, model, tools: [..], skills: [..], body } of an agent or skill file.
export function assetOf(rel) {
  const text = readRepo(...rel.split('/'));
  const lines = frontmatterOf(text);
  const field = (k) => lines.find((l) => l.startsWith(`${k}:`))?.slice(k.length + 1).trim();
  return { name: field('name'), description: field('description'), model: field('model'), tools: (field('tools') ?? '').split(',').map((x) => x.trim()).filter(Boolean), skills: agentSkills(text), text, body: text.split('\n').slice(lines.length + 2).join('\n') };
}
export const neverOf = (text) => (text.split('\n## Never\n')[1] ?? '').split('\n## ')[0];

export const planNext = (stage, reasonCode, params = {}) => ({ rep: { next: nextOf(FLOWS.devkit, stage, reasonCode, params), stages: { [stage]: { state: 'pending', reasonCode } } } });

// The plan of change `feat` approved (a current approval.md), with the records `adrs` written in the repository.
export const ADR_FOLDER = 'docs/adr';
export const adrRecord = (status, extra = '') => `# ADR 9: x\n\n${status}\n\n## Context\n\nc\n${extra}`;
export function adrChange({ approval = 'current', records = {}, listed = Object.keys(records), extra = {}, date = '2026-11-22' } = {}) {
  const root = gitRepo({ config: 'schema: devkit\n' });
  const dir = 'openspec/changes/feat';
  const files = {
    [`${dir}/.openspec.yaml`]: 'schema: devkit\n',
    [`${dir}/readiness.md`]: '# Readiness\n\n- Status: APPROVED\n',
    [`${dir}/decisions.md`]: `<!-- devkit-stage decisions result=passed attempt=1 commit=none -->\n# Decisions\n\n${listed.map((p) => `- ADR: \`${p}\` — a record`).join('\n')}\n`,
    ...Object.fromEntries(Object.entries(records).map(([p, body]) => [p, body])),
    ...extra,
  };
  put(root, files);
  if (approval !== 'none') {
    const hash = approval === 'current' ? approvalState(join(root, dir)).readiness : 'sha256:000000000000';
    put(root, { [`${dir}/approval.md`]: `<!-- devkit-stage approval result=passed attempt=1 commit=none -->\n# Plan approval: feat\n\n- Status: APPROVED\n- Readiness: ${hash}\n- Date: ${date}\n- Owner's words: "go"\n` });
  }
  return root;
}

export const treeOf = (root) => {
  const out = {};
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name === '.git') continue;
      if (e.isDirectory()) walk(join(d, e.name)); else out[join(d, e.name).slice(root.length)] = readFileSync(join(d, e.name), 'utf8');
    }
  };
  walk(root);
  return JSON.stringify(out);
};

export const emptyRec = () => ({ version: 1, handed: null, stage: null, failed: null, handOffs: [], answers: { grill: [], approvalNotes: null, retro: null, mockup: null } });
export const rec = (over = {}) => ({ ...emptyRec(), ...over, answers: { ...emptyRec().answers, ...(over.answers ?? {}) } });
export const cview = (action, record = rec()) => changeLoopModule.compozyView(action, record, { lang: 'en' });

export const endAction = (why, over = {}) => ({
  version: 1, change: 'feat', script: 'devkit', root: '/w/feat', branch: 'feat', filesLanguage: 'en', kind: 'end', stage: over.stage ?? null,
  stageTitle: over.stageTitle ?? null, end: { state: over.state ?? 'waiting-for-owner', why }, params: { id: 'feat' }, reply: `reply of ${why}`, ...(over.detail ? { detail: over.detail } : {}),
});

export const recFile = (root, id = 'feat') => join(root, '.git', 'devkit-compozy', `${id}.json`);
export const viewOf = (cwd, { id = 'feat', env = cleanEnv, ...opts } = {}) => main(['next', '--change', id, '--lang', 'en', '--view', 'compozy'], { cwd, env, ...opts });
export const readRec = (root) => JSON.parse(readFileSync(recFile(root), 'utf8'));
export const approvalPlan = () => planChange({ have: ['requirements', 'proposal', 'specs', 'design', 'tasks', 'readiness'] });

export const confirmRun = (cwd, view, { id = 'feat', env = cleanEnv } = {}) => main(['confirm', '--change', id, '--lang', 'en', '--view', typeof view === 'string' ? view : JSON.stringify(view)], { cwd, env });

export const step = (cwd, argv, { env = cleanEnv, stdin = '' } = {}) => main([...argv, '--lang', 'en'], { cwd, env, stdin });
