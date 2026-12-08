#!/usr/bin/env node
// Writes the kit's CompozyOS agents from the devkit's Claude agent files (compozy-driver D-8, AC-7).
//
//   node gen-agents.mjs [--check] [--root <repo>]
//
// `PACKS` in `plugins/openspec/hooks/change-loop.mjs` is the one table of agents: every key is a role,
// its value the pack that ships the Claude agent `plugins/<core|openspec>/agents/<role>.md`. Each role
// becomes `templates/agents/<role>/AGENT.md`, a seat that hands its work, unchanged, to that Claude
// agent. `--check` writes nothing and exits 1 naming each agent that differs, is missing or is extra;
// else 0. When the root holds `.compozy/`, `--check` also reads it: every file
// `.compozy/kit-manifest.json` lists must exist with its recorded digest, and each installed agent must
// equal its template and have a manifest entry; a difference exits 1 naming the file and
// `run: node plugins/compozy/kit/scripts/install-kit.mjs .`, the repair. `--check` writes nothing under
// `.compozy/`. Without `--check`, when `.compozy/kit-manifest.json` can be read, each installed agent
// that is absent, equal to its recorded digest or already equal to its template is written from the
// template and its digest set in the manifest (rewritten only when a digest changes), and one the
// project edited is left with its digest and named. Exit 2 when a source cannot be read (no opening or closing `---` line, empty, no `name` or
// `description`, a description that is a block scalar), naming the file and writing nothing. The
// generated `description` is the source's, shortened to the 280 characters CompozyOS accepts (a longer
// one makes `compozy agent list` refuse the agent); the instructions body is the source text, unchanged.
// Exports `renderAgent`, `shortenDescription`, `expectedAgents` and `installedKitProblems`.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(here, '..', '..', '..', '..');
const AGENTS_AT = ['plugins', 'compozy', 'kit', 'templates', 'agents'];
const CHANGE_LOOP_AT = ['plugins', 'openspec', 'hooks', 'change-loop.mjs'];
// CompozyOS (0.6.2) refuses an agent whose description holds more than this many characters.
export const DESCRIPTION_LIMIT = 280;
const SELF = 'plugins/compozy/kit/scripts/gen-agents.mjs';
const INSTALLER = 'plugins/compozy/kit/scripts/install-kit.mjs';
const KIT_DIR = '.compozy';
const MANIFEST = 'kit-manifest.json';
const sha256 = (bytes) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
const CHECKING_ROLES = new Set(['code-quality-reviewer', 'test-coverage-reviewer', 'architecture-reviewer', 'security-reviewer',
  'spec-reviewer', 'adr-reviewer', 'finding-verifier', 'plan-reality-auditor', 'plan-readiness-reviewer', 'openspec-validator']);
const OUTCOMES_THAT_ARE_DONE = ['success', 'planned', 'escalated', 'shipped', 'refused', 'verified', 'defect-found', 'green', 'red', 'proposed <n>',
  'none-needed', 'drawn'];

export class AgentSourceError extends Error {
  constructor(file, why) {
    super(`${file}: ${why}`);
    this.name = 'AgentSourceError';
    this.file = file;
  }
}

class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
  }
}

// The seat paragraph: one constant, with the Claude agent's type where it is named.
export const SEAT = [
  'You are a seat: a CompozyOS session that hands its work to the devkit and reports what came back. A CompozyOS session is a main session to the devkit hooks, so doing the stage yourself would be refused every gate file and, on the `devkit` script, product code.',
  '',
  '- Hand the brief you were given, unchanged, to the Claude agent `__AGENT__` with the Agent tool, and return that agent\'s report in the shape the node asks. A brief that asks for a dispatch sentence gets the one it names (a `ship-change` row, or a `devkit` skill Loop bullet).',
  '- When the prompt has a line `Model: <name>`, set the Agent call\'s `model` to that name and leave that line out of the brief you hand on.',
  '- A node whose shape has no `outcome` field (the grill\'s triage) takes the agent\'s report in the shape it names; the Outcome rules below are for an `outcome` field only.',
  '- `Outcome: failure` returns `failure`.',
  `- Every other outcome word returns \`done\`: ${OUTCOMES_THAT_ARE_DONE.map((w) => `\`${w}\``).join(', ')}. Put the agent's Outcome line in \`summary\`. A red test run, a refused push or an escalated plan is a stage result the checker judges from the files on the next turn, never a failure of the seat.`,
  '- A report with no Outcome line returns `failure`.',
  '- One exception: a prompt that starts with `Read only:` names one command. Run it yourself, return its output unchanged and hand nothing on.',
].join('\n');

export const seatFor = (role, pack) => SEAT.replace('__AGENT__', `${pack}:${role}`);

// The value of a `description:` frontmatter line, read as the YAML scalar it is on one line (plain, 'single' or "double" quoted).
function descriptionValue(file, line) {
  const raw = line.slice('description:'.length).trim();
  if (raw.startsWith('"')) {
    try { return JSON.parse(raw); } catch { throw new AgentSourceError(file, 'the description is a quoted string that cannot be read'); }
  }
  if (raw.startsWith("'")) {
    if (raw.length < 2 || !raw.endsWith("'")) throw new AgentSourceError(file, 'the description is a quoted string that cannot be read');
    return raw.slice(1, -1).replace(/''/g, "'");
  }
  if (/^[|>]/.test(raw)) throw new AgentSourceError(file, 'the description is a block scalar: write it on one line');
  return raw;
}

// A text of at most `limit` characters (code points, not bytes) that starts like `text`: the whole text when it fits, else the
// longest run of whole sentences (a sentence ends at `. `) that fits, else the words that fit with a final `…`.
export function shortenDescription(text, limit = DESCRIPTION_LIMIT) {
  const all = Array.from(text.trim());
  if (all.length <= limit) return text.trim();
  const full = all.join('');
  let kept = '';
  for (const m of full.matchAll(/\.(?=\s)/g)) {
    const prefix = full.slice(0, m.index + 1);
    if (Array.from(prefix).length > limit) break;
    kept = prefix;
  }
  if (kept) return kept;
  const head = all.slice(0, limit - 1);
  let cut = head;
  if (!/\s/.test(all[limit - 1])) {
    let i = head.length - 1;
    while (i > 0 && !/\s/.test(head[i])) i -= 1;
    if (i > 0) cut = head.slice(0, i);
  }
  return `${cut.join('').trimEnd()}\u2026`;
}

// A frontmatter scalar: plain, or double-quoted (JSON is valid YAML) when a plain one could be misread.
const yamlScalar = (text) => (/[:#]|^[\s\-?,[\]{}&*!|>'"%@`]/.test(text) ? JSON.stringify(text) : text);

// Splits a Claude agent file into its frontmatter description and its body.
function parseSource(file, text) {
  if (!text.trim()) throw new AgentSourceError(file, 'the file is empty');
  const lines = text.split('\n');
  if (lines[0].trimEnd() !== '---') throw new AgentSourceError(file, 'the file does not start with a --- line');
  const close = lines.findIndex((l, i) => i > 0 && l.trimEnd() === '---');
  if (close < 0) throw new AgentSourceError(file, 'the frontmatter has no closing --- line');
  const front = lines.slice(1, close);
  const key = (name) => front.find((l) => l.startsWith(`${name}:`) && l.slice(name.length + 1).trim() !== '');
  const name = key('name');
  const description = key('description');
  if (!name) throw new AgentSourceError(file, 'the frontmatter has no name');
  if (!description) throw new AgentSourceError(file, 'the frontmatter has no description');
  return { description: descriptionValue(file, description), body: lines.slice(close + 1).join('\n').replace(/^\n+/, '') };
}

const displayName = (role) => role.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const sourceFolder = (pack) => pack.replace(/^devkit-/, '');

// The text of `templates/agents/<role>/AGENT.md` for a role, its pack and the source file's text.
export function renderAgent(role, pack, sourceText, file = `${role}.md`) {
  const { description, body } = parseSource(file, sourceText);
  const icon = CHECKING_ROLES.has(role) ? 'shield-check' : 'list-checks';
  return [
    '---',
    `name: ${role}`,
    `display_name: ${displayName(role)}`,
    `description: ${yamlScalar(shortenDescription(description))}`,
    'provider: claude',
    'permissions: approve-all',
    'category_path: [Project, Devkit]',
    'appearance:',
    '  version: 1',
    '  avatar: icon',
    `  icon: ${icon}`,
    '  color: "#5B5BD6"',
    '  background: none',
    '---',
    '',
    `<!-- Generated by ${SELF} from plugins/${sourceFolder(pack)}/agents/${role}.md: do not edit it, edit the source and run the generator. The description is shortened to CompozyOS's ${DESCRIPTION_LIMIT}-character limit. -->`,
    '',
    seatFor(role, pack),
    '',
    "## The role's instructions",
    '',
    `${body.trimEnd()}`,
    '',
  ].join('\n');
}

async function packsOf(root) {
  const file = join(root, ...CHANGE_LOOP_AT);
  if (!existsSync(file)) throw new UsageError(`${file}: not found (is --root a devkit repository?)`);
  const mod = await import(pathToFileURL(file).href);
  return mod.PACKS;
}

// Every agent the kit must hold: a Map of role to the text of its AGENT.md. Throws AgentSourceError for an unreadable source.
export async function expectedAgents(root = DEFAULT_ROOT) {
  const packs = await packsOf(root);
  const out = new Map();
  for (const role of Object.keys(packs).sort()) {
    const file = join('plugins', sourceFolder(packs[role]), 'agents', `${role}.md`);
    const path = join(root, file);
    if (!existsSync(path)) throw new AgentSourceError(file, 'the source file does not exist');
    out.set(role, renderAgent(role, packs[role], readFileSync(path, 'utf8'), file));
  }
  return out;
}

const agentsDir = (root) => join(root, ...AGENTS_AT);

function present(root) {
  const dir = agentsDir(root);
  return existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : [];
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// The installed kit of a root against its manifest and the templates: null when the root has no `.compozy/`, else
// `{ problems, files, agents }` (the problem lines, the manifest entries read, the template roles compared). Only reads.
export function installedKitProblems(root = DEFAULT_ROOT) {
  if (!existsSync(join(root, KIT_DIR))) return null;
  const problems = [];
  let files = null;
  const manifestPath = join(root, KIT_DIR, MANIFEST);
  if (!existsSync(manifestPath)) problems.push(`${KIT_DIR}/${MANIFEST}: missing`);
  else {
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
      if (isPlainObject(manifest) && isPlainObject(manifest.files)) files = manifest.files;
      else problems.push(`${KIT_DIR}/${MANIFEST}: cannot be read (no "files" object)`);
    } catch (e) {
      problems.push(`${KIT_DIR}/${MANIFEST}: cannot be read (${e.message})`);
    }
  }
  const listed = files ? Object.keys(files).sort() : [];
  for (const file of listed) {
    const recorded = files[file];
    const path = join(root, KIT_DIR, file);
    if (!existsSync(path)) problems.push(`${KIT_DIR}/${file}: missing, ${MANIFEST} records ${recorded}`);
    else {
      const actual = sha256(readFileSync(path));
      if (actual !== recorded) problems.push(`${KIT_DIR}/${file}: ${MANIFEST} records ${recorded}, the file is ${actual}`);
    }
  }
  let agents = 0;
  for (const role of present(root)) {
    const templatePath = join(agentsDir(root), role, 'AGENT.md');
    if (!existsSync(templatePath)) continue;
    agents += 1;
    const template = `${AGENTS_AT.join('/')}/${role}/AGENT.md`;
    const installed = `${KIT_DIR}/agents/${role}/AGENT.md`;
    const installedPath = join(root, KIT_DIR, 'agents', role, 'AGENT.md');
    if (!existsSync(installedPath)) problems.push(`${installed}: the installed agent ${role} is missing, its template is ${template}`);
    else if (!readFileSync(installedPath).equals(readFileSync(templatePath))) {
      problems.push(`${installed}: the installed agent ${role} differs from its template ${template}`);
    }
    if (files && !Object.hasOwn(files, `agents/${role}/AGENT.md`)) problems.push(`${installed}: ${MANIFEST} has no entry for the agent ${role}`);
  }
  return { problems, files: listed.length, agents };
}

// Brings the installed agents of a root with a readable manifest in line with the templates; returns null when
// the manifest cannot be read, else `{ refreshed, edited }` (the roles written or recorded, the roles left as the project edited them).
function refreshInstalledAgents(root, want) {
  const manifestPath = join(root, KIT_DIR, MANIFEST);
  if (!existsSync(manifestPath)) return null;
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch {
    return null;
  }
  if (!isPlainObject(manifest) || !isPlainObject(manifest.files)) return null;
  const files = { ...manifest.files };
  const refreshed = [];
  const edited = [];
  let changed = false;
  for (const [role, text] of want) {
    const key = `agents/${role}/AGENT.md`;
    const path = join(root, KIT_DIR, 'agents', role, 'AGENT.md');
    const wanted = Buffer.from(text);
    const digest = sha256(wanted);
    if (!existsSync(path)) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, wanted);
      refreshed.push(role);
    } else {
      const installed = readFileSync(path);
      if (installed.equals(wanted)) {
        if (files[key] !== digest) refreshed.push(role);
      } else if (files[key] === sha256(installed)) {
        writeFileSync(path, wanted);
        refreshed.push(role);
      } else {
        edited.push(role);
        continue;
      }
    }
    if (files[key] !== digest) {
      files[key] = digest;
      changed = true;
    }
  }
  if (changed) {
    const sorted = Object.fromEntries(Object.keys(files).sort().map((file) => [file, files[file]]));
    writeFileSync(manifestPath, `${JSON.stringify({ ...manifest, files: sorted }, null, 2)}\n`);
  }
  return { refreshed, edited };
}

export async function main(argv, out = process.stdout, err = process.stderr) {
  let root = DEFAULT_ROOT;
  let check = false;
  try {
    for (let i = 0; i < argv.length; i += 1) {
      if (argv[i] === '--check') check = true;
      else if (argv[i] === '--root') {
        if (!argv[i + 1]) throw new UsageError('--root needs a folder');
        root = resolve(argv[i + 1]);
        i += 1;
      } else throw new UsageError(`unknown argument ${argv[i]}`);
    }
    const want = await expectedAgents(root);
    const have = present(root);
    const problems = [];
    for (const [role, text] of want) {
      const file = join(agentsDir(root), role, 'AGENT.md');
      if (!existsSync(file)) problems.push(`${role}: missing`);
      else if (readFileSync(file, 'utf8') !== text) problems.push(`${role}: differs from its source`);
    }
    for (const role of have) if (!want.has(role)) problems.push(`${role}: extra, no role of PACKS names it`);
    if (check) {
      const kit = installedKitProblems(root);
      const kitProblems = kit ? kit.problems : [];
      if (problems.length === 0 && kitProblems.length === 0) {
        out.write(`${want.size} CompozyOS agents are up to date\n`);
        if (kit) out.write(`${KIT_DIR}/: ${kit.files} files match ${MANIFEST} and ${kit.agents} agents match their templates\n`);
        return 0;
      }
      if (problems.length > 0) err.write(`run: node ${SELF}\n`);
      if (kitProblems.length > 0) err.write(`run: node ${INSTALLER} .\n`);
      out.write(`${[...problems, ...kitProblems].join('\n')}\n`);
      return 1;
    }
    for (const [role, text] of want) {
      mkdirSync(join(agentsDir(root), role), { recursive: true });
      writeFileSync(join(agentsDir(root), role, 'AGENT.md'), text);
    }
    for (const role of have) if (!want.has(role)) rmSync(join(agentsDir(root), role), { recursive: true });
    const kit = refreshInstalledAgents(root, want);
    out.write(`${want.size} CompozyOS agents written\n`);
    if (kit) {
      for (const role of kit.refreshed) out.write(`${KIT_DIR}/agents/${role}/AGENT.md: refreshed from its template, ${MANIFEST} records its digest\n`);
      for (const role of kit.edited) {
        out.write(`${KIT_DIR}/agents/${role}/AGENT.md: edited by the project, left in place with its ${MANIFEST} digest; run node plugins/compozy/kit/scripts/install-kit.mjs . to see its difference\n`);
      }
    }
    return 0;
  } catch (e) {
    if (e instanceof AgentSourceError || e instanceof UsageError) { err.write(`gen-agents: ${e.message}\n`); return 2; }
    throw e;
  }
}

function isMain() {
  try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; }
}

if (isMain()) main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
