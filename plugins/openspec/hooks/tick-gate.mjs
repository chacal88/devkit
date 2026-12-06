// The tick's prompt hook (helper-conductor D-4, AC-3): a `UserPromptSubmit` hook that lets a scheduled tick's prompt reach the model
// only when something is ready, by reading every run file of the clone with `node:fs` and no process. It prints nothing for any other prompt.
//
// The functions it calls live where D-3 puts them: `commonDirOf`, `localRunFilePath` and `localRunFiles` in `guard.mjs`; `readRun`, `localFacts`
// and `tickReady` (with `limitOf`) in `run-file.mjs`. They come by a dynamic `import()` on the main path, after the raw match, so any other
// prompt loads nothing. Runs nothing when imported.

import { readFileSync, appendFileSync, realpathSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// ---------------------------------------------------------------- the hook (D-4)

const STDIN_MAX = 64 * 1024;
const PROBE = /[{,]\s*"prompt"\s*:\s*"[\s\S]*devkit-roadmap-tick/;

function readStdin() {
  try { return readFileSync(0, 'utf8').slice(0, STDIN_MAX); } catch { return ''; }
}

// D-5's task id of a root.
export function taskIdOf(root) {
  const slug = basename(root).toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 24);
  return `devkit-roadmap-tick-${slug}-${createHash('sha256').update(root).digest('hex').slice(0, 8)}`;
}

// D-5's stored prompt of the task, two lines: the root, then what a session does with the hook's note.
export const promptOf = (root) => `devkit-roadmap-tick: ${root}\nRun the devkit roadmap tick as the devkit tick note of this prompt says, and follow its output. With no note, change nothing and end the turn.`;

// Whether a tag's name is the task of the root `root`: its computed id, or that id followed by `-<n>` (one to four digits, no leading zero), the form the app gives
// when the id is taken (D-33). The computed id ends in 8 hexadecimal digits and a suffix is never that long, so it is never another root's id.
export const isTaskIdOf = (name, root) => {
  const id = taskIdOf(root);
  return name === id || (name.startsWith(`${id}-`) && /^[1-9]\d{0,3}$/.test(name.slice(id.length + 1)));
};

// The scheduler's `<scheduled-task name="devkit-roadmap-tick-…">` tag of a prompt and, after it, at the start of a line, `devkit-roadmap-tick: <root>`: { name, root },
// or null when there is no tag or no such line. The one reader of both `rootOfPrompt` and `unreadTaskOf`.
const tagAndLine = (prompt) => {
  const tag = prompt.match(/<scheduled-task name="(devkit-roadmap-tick-[^"]*)"/);
  if (!tag) return null;
  const line = prompt.slice(tag.index + tag[0].length).match(/^devkit-roadmap-tick: (.+?)\s*$/m);
  return line ? { name: tag[1], root: line[1] } : null;
};

// The root a tick's prompt names, or null: the envelope (the scheduler's `<scheduled-task name="devkit-roadmap-tick-…">` tag, then
// at the start of a line `devkit-roadmap-tick: <root>`, the root's task id, or it with `-<n>`, being the tag's name) or the bare stored prompt (its first
// line is exactly `devkit-roadmap-tick: <root>`).
export function rootOfPrompt(prompt) {
  if (typeof prompt !== 'string') return null;
  if (/<scheduled-task name="(devkit-roadmap-tick-[^"]*)"/.test(prompt)) {
    const found = tagAndLine(prompt);
    return found && isTaskIdOf(found.name, found.root) ? found.root : null;
  }
  const first = prompt.match(/^devkit-roadmap-tick: (.+?)\s*(?:\n|$)/);
  return first && first.index === 0 ? first[1] : null;
}

// A firing of this project's tick envelope whose tag's name is no task id of its root (D-33): { name, root }, or null (no tag, no line, or the name is the root's).
export function unreadTaskOf(prompt) {
  if (typeof prompt !== 'string') return null;
  const found = tagAndLine(prompt);
  return found && !isTaskIdOf(found.name, found.root) ? found : null;
}

const shellQuote = (text) => `'${text.replace(/'/g, `'\\''`)}'`;

// The tick's note (prompt form S-B): the call of the tick and where its drive is written. A setting left unset is left out of the call; the note's second line then names each
// one with the default the tick uses and where to set it (D-30). The defaults are literal here, as this module imports nothing before the prompt matched (D-4); a test holds them
// equal to `normalizeLang(undefined)` and `DEFAULT_LIMIT`.
const SETTINGS = [
  { flag: '--lang', variable: 'CLAUDE_PLUGIN_OPTION_LANGUAGE', fmt: (v) => v, left: 'language pt-BR' },
  { flag: '--load-limit', variable: 'CLAUDE_PLUGIN_OPTION_LOAD_LIMIT', fmt: (v) => v, left: 'load limit 80' },
  { flag: '--machines', variable: 'CLAUDE_PLUGIN_OPTION_MACHINES', fmt: shellQuote, left: 'machines none' },
];
function noteOf(session, env) {
  const pack = env.CLAUDE_PLUGIN_ROOT ?? '';
  const given = SETTINGS.map((setting) => ({ ...setting, value: env[setting.variable] })).map((setting) => ({ ...setting, set: typeof setting.value === 'string' && setting.value.trim() !== '' }));
  const flags = given.filter((setting) => setting.set).map((setting) => ` ${setting.flag} ${setting.fmt(setting.value)}`).join('');
  const first = `devkit tick note: session ${session}. Run: node "${pack}/hooks/roadmap-loop.mjs" tick --session ${session}${flags}. Then read the part "A tick" of ${pack}/skills/devkit/SKILL.md and carry out the tick's output as it says; never ask anything.`;
  const left = given.filter((setting) => !setting.set).map((setting) => `${setting.left} (${setting.variable})`);
  if (left.length === 0) return first;
  return `${first}\ndevkit tick note: defaults used, not in this hook's environment: ${left.join(', ')}. With a project-scope install, set them in the env of the project's .claude/settings.json or .claude/settings.local.json (docs/openspec-flow.md, "The conductor").`;
}

function logDecision(env, session, decision, why) {
  if (!env.DEVKIT_HOOK_LOG) return;
  try { appendFileSync(env.DEVKIT_HOOK_LOG, `${JSON.stringify({ at: new Date().toISOString(), mode: 'prompt', session, change: null, decision, why })}\n`); } catch { /* a log that cannot be written never blocks anything */ }
}

const sameFolder = (a, b) => { try { return realpathSync(a) === realpathSync(b); } catch { return resolve(a) === resolve(b); } };

// The hook's decision for a payload text: the JSON to print, or null for nothing.
export async function gate(raw, env = process.env) {
  if (!PROBE.test(raw)) return null;
  let payload;
  try { payload = JSON.parse(raw); } catch { return null; }
  if (!isObject(payload)) return null;
  const root = rootOfPrompt(payload.prompt);
  const unread = root === null ? unreadTaskOf(payload.prompt) : null;
  if (root === null && unread === null) return null;
  const { findRoot, optedIn } = await import('./guard.mjs');
  const cwd = typeof payload.cwd === 'string' ? payload.cwd : process.cwd();
  const found = findRoot(cwd);
  if (unread !== null) { // D-33: a firing of this project's envelope that no task id of the root names is never let through silently
    if (found === null || !sameFolder(found, unread.root) || !optedIn(unread.root)) return null;
    logDecision(env, typeof payload.session_id === 'string' ? payload.session_id : null, 'block', 'task-id-unread');
    return { decision: 'block', reason: `devkit roadmap: this scheduled task is ${unread.name}, which is not this project's task (${taskIdOf(unread.root)}, or it followed by -<n>); delete it in the app and type /devkit roadmap again` };
  }
  if (found === null || !sameFolder(found, root)) { // the session is not in the root's project: a root that chose devkit is refused naming both folders, any other stays silent
    if (!optedIn(root)) return null;
    logDecision(env, typeof payload.session_id === 'string' ? payload.session_id : null, 'block', 'folder-mismatch');
    return { decision: 'block', reason: `devkit roadmap: this scheduled task runs in ${cwd}, not in the project its prompt names (${root}); delete it in the app and type /devkit roadmap in a session of ${root}` };
  }
  if (!optedIn(root)) return null;
  const { readRun, localRunFiles, localFacts, tickReady } = await import('./run-file.mjs');
  // Every run file of the clone, the default first (D-3): a missing file reads as no run; one that exists but is no JSON object prints nothing for the firing.
  const listed = localRunFiles(root);
  if (listed.length === 0) return null;
  const judged = [];
  for (const { file } of listed) {
    try {
      if (!isObject(JSON.parse(readFileSync(file, 'utf8')))) return null;
    } catch (e) {
      if (e?.code !== 'ENOENT') return null;
    }
    const run = readRun(file);
    judged.push({ run, verdict: tickReady(run, localFacts(root, run, env), Date.now()) });
  }
  const session = typeof payload.session_id === 'string' ? payload.session_id : null;
  const passing = judged.find(({ verdict }) => verdict.ready !== null || verdict.why === 'done' || verdict.why === 'stopping');
  if (passing) {
    logDecision(env, session, 'allow', passing.verdict.why);
    return { hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: noteOf(session ?? '', env) } };
  }
  const why = judged.find(({ verdict }) => verdict.why !== 'no-task')?.verdict.why ?? 'no-task';
  logDecision(env, session, 'block', why);
  const over = why === 'no-task' && judged.some(({ run }) => run.ended);
  return { decision: 'block', reason: over ? 'devkit roadmap: the run is over; delete its scheduled task in the app' : `devkit roadmap: nothing is ready (${why})` };
}

function isMain() {
  try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; }
}

if (isMain()) {
  const out = await gate(readStdin());
  if (out) process.stdout.write(`${JSON.stringify(out)}\n`);
}
