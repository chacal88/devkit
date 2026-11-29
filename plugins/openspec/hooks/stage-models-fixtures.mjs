// What the parts of stage-models.test.mjs share (fast-suite D-6, the split at its section headings): 26 helpers and constants that more than one part uses. No test lives here and nothing is made when the module is imported: a folder, a spawn or a git call happens only when one of its functions runs. A test file never imports another test file; what two test files share is moved to a module like this one.
import fs, { mkdirSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { put, FLOWS, cleanEnvLoop as cleanEnv, planChange, actionOf } from './test-fixtures.mjs';
import * as loop from './change-loop.mjs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const SKILL = readFileSync(join(HERE, '..', 'skills', 'devkit', 'SKILL.md'), 'utf8');
export const OFFLINE = () => ({ status: 1, stdout: '', stderr: 'offline' });

export const STAGES = ['requirements', 'mockup', 'decisions', 'proposal', 'specs', 'design', 'tasks', 'readiness', 'approval', 'implementation', 'unit-tests', 'e2e-tests', 'evidence', 'review', 'delivery', 'retro'];
export const VALUES = ['haiku', 'sonnet', 'sonnet[1m]', 'opus', 'opus[1m]'];
export const DEFAULTS = {
  requirements: 'opus', mockup: 'sonnet', decisions: 'opus', proposal: 'opus', specs: 'opus', design: 'opus', tasks: 'opus', readiness: 'sonnet', approval: 'sonnet',
  implementation: 'sonnet', 'unit-tests': 'haiku', 'e2e-tests': 'sonnet', evidence: 'sonnet', review: 'sonnet', delivery: 'haiku', retro: 'sonnet',
};

// The `devkit:` block of a settings file holding a `models:` table of `entries` (stage -> written value).
export const tableText = (entries) => `devkit:\n  models:\n${Object.entries(entries).map(([stage, value]) => `    ${stage}: ${value}`).join('\n')}\n`;

// The real change `feat` of `planChange`, with the project's settings text and the change's own text written over its files.
export function featWith({ have, project = null, change = null }) {
  const root = planChange({ have });
  if (project !== null) put(root, { 'openspec/config.yaml': `schema: devkit\n${project}` });
  if (change !== null) put(root, { 'openspec/changes/feat/.openspec.yaml': `schema: devkit\n${change}` });
  return root;
}
export const nextIn = (root, { lang = 'en', env = cleanEnv } = {}) => loop.main(['next', '--change', 'feat', '--lang', lang], { cwd: root, env });
export const PLAN_OF = { requirements: [], decisions: ['requirements'], proposal: ['requirements', 'decisions'], specs: ['requirements', 'decisions', 'proposal'], design: ['requirements', 'decisions', 'proposal', 'specs'], tasks: ['requirements', 'decisions', 'proposal', 'specs', 'design'], readiness: ['requirements', 'decisions', 'proposal', 'specs', 'design', 'tasks'], approval: ['requirements', 'decisions', 'proposal', 'specs', 'design', 'tasks', 'readiness'] };

// The action `decide` gives at each stage of a script, from the stage checker's and the delivery checker's own facts.
export const devkit = FLOWS.devkit;
export const lite = FLOWS['devkit-lite'];

// The second `n` of one fixed minute: a timestamp that sorts as `n` does.
export const at = (n) => new Date(Date.UTC(2026, 10, 23, 10, 0, n)).toISOString();
export const userLine = (content, when, extra = {}) => JSON.stringify({ type: 'user', isSidechain: false, userType: 'external', timestamp: when, message: { role: 'user', content }, ...extra });
export const typedAt = (args, when, name = '/devkit') => userLine(`<command-message>${name.replace(/^.*:|^\//g, '')}</command-message>\n<command-name>${name}</command-name>\n<command-args>${args}</command-args>`, when);
export const resultAt = (text, when) => userLine([{ type: 'tool_result', tool_use_id: 'toolu_1', content: text }], when);
export const modelLine = ({ id, model, input = 0, output = 0, cacheWrite = 0, at: when, text = 'working', sidechain = true } = {}) => JSON.stringify({
  type: 'assistant', isSidechain: sidechain, timestamp: when,
  message: { id, role: 'assistant', ...(model === undefined ? {} : { model }), content: [{ type: 'text', text }], usage: { input_tokens: input, output_tokens: output, cache_creation_input_tokens: cacheWrite } },
});
export const FAILED = 'I could not finish.\nOutcome: failure — the plan did not hold';
export const DONE = 'Delivered.\nOutcome: success';

// The subagent file `agent-<n>.jsonl` of `dir`: its prompt on a first user line started at `start`, then `lines`.
export function subagentFile(dir, n, { prompt, start, lines = [] }) {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `agent-${n}.jsonl`);
  writeFileSync(file, `${[userLine(prompt, start, { isSidechain: true }), ...lines].join('\n')}\n`);
  return file;
}

// A session of its own: its transcript under a config folder of the test's, and the folder its subagents write to.
export function sessionWorld(lines = [typedAt('change feat', at(0))]) {
  const config = tmpFolder('devkit-stage-models-cfg-');
  const id = 'session-retry';
  const folder = join(config, 'projects', '-scratch-retry');
  mkdirSync(folder, { recursive: true });
  const transcript = join(folder, `${id}.jsonl`);
  writeFileSync(transcript, `${lines.join('\n')}\n`);
  const subagents = join(folder, id, 'subagents');
  return {
    env: { ...cleanEnv, CLAUDE_CONFIG_DIR: config, CLAUDE_CODE_SESSION_ID: id }, transcript, subagents,
    append: (more) => appendFileSync(transcript, `${more.join('\n')}\n`),
    // A stage subagent that was handed `prompt` at second `start`, ran on `model` and ended with `text`.
    handOff: (n, { prompt, model, text, start, tokens = 100 }) => subagentFile(subagents, n, { prompt, start: at(start), lines: [modelLine({ id: `msg-${n}`, model, input: tokens, at: at(start + 1), text })] }),
  };
}

// The lone change `feat` at its design stage, whose design model is `design` in the project's table (none: the default).
export function designWorld({ design = null, project = '', lines } = {}) {
  const root = featWith({ have: PLAN_OF.design, project: design ? tableText({ design }) : project || null });
  const w = sessionWorld(lines);
  const first = actionOf(nextIn(root, { env: w.env }).stdout);
  return { root, w, first };
}
export const nextAfter = (root, env, key) => loop.main(['next', '--change', 'feat', '--lang', 'en', ...(key ? ['--after', key] : [])], { cwd: root, env });
export const markers = (r) => r.stdout.split('\n').filter((l) => /^devkit-(run|end): /.test(l));

// Runs `fn` and counts the reads of each of `files` through `readFileSync`, as the hooks make them.
export function countReads(files, fn) {
  const real = fs.readFileSync;
  const counts = Object.fromEntries(files.map((f) => [f, 0]));
  fs.readFileSync = (file, ...rest) => { if (String(file) in counts) counts[String(file)] += 1; return real(file, ...rest); };
  syncBuiltinESMExports();
  try { fn(); } finally { fs.readFileSync = real; syncBuiltinESMExports(); }
  return counts;
}
// Runs `fn` with a temporary folder of its own as TMPDIR, where the stop locks keep their record.
export function withTmpDir(fn) {
  const before = process.env.TMPDIR;
  process.env.TMPDIR = tmpFolder('devkit-stage-models-tmp-');
  try { return fn(); } finally { if (before === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = before; }
}
