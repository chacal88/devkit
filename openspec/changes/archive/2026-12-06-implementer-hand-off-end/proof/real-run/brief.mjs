// Builds the agent's prompt for one real-run case (design D-7, "The prompts").
//   node brief.mjs <step> <demo> '<facts JSON>' [--ship]
// Loop (default): the brief `decide` returns, one empty line, the row's dispatch text, filled.
// Ship (--ship): the line "Change demo: work only in <demo> on branch demo.", then the filled row alone.
// Both end with the plan-approved line. Exits 1 when what it prints holds a `<...>` other than the three literals,
// or the filled row holds a different count of any of the three than the row read from the skill.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const WORKTREE = resolve(HERE, '..', '..', '..', '..', '..');
const { decide } = await import(join(WORKTREE, 'plugins/openspec/hooks/change-loop.mjs'));
const FLOW = JSON.parse(readFileSync(join(WORKTREE, 'plugins/openspec/schemas/devkit/flow.json'), 'utf8'));
const DELIVERY_STAGE = FLOW.stages.find((s) => s.id === 'delivery');

// Copied from plugins/openspec/hooks/delivery-models-fixtures.mjs (that module loads node:test hooks).
const decideRow = (step, extra = {}, ctx = {}) => decide({
  ctx: { id: 'feat', script: 'devkit', root: '/w/feat', branch: 'feat', lang: 'en', filesLanguage: 'en', ...ctx },
  flow: FLOW,
  report: {
    version: 1, change: 'feat', schema: 'devkit', script: 'current', head: 'h', previous: null, end: null,
    stages: FLOW.stages.map((s, i) => ({ n: i + 1, id: s.id, title: s.title.en, state: 'passed', reasonCode: 'passed', params: {} })),
    next: { n: FLOW.stages.indexOf(DELIVERY_STAGE) + 1, stage: 'delivery', role: DELIVERY_STAGE.role, skills: DELIVERY_STAGE.skills ?? [], reasonCode: 'not-pushed', params: { number: 12 }, reason: 'x', progressKey: 'delivery@abc123' },
  },
  after: null, fingerprint: 'abc123', approval: { status: null, recorded: null, readiness: 'sha256:abcdef012345', ok: false },
  hasProposal: false, flags: [], archiving: false,
  row: { next: { step, reason: 'r', actor: 'x', ...extra }, state: 's', delivered: {} },
});

const [step, demo, factsJson, flag] = process.argv.slice(2);
const ship = flag === '--ship';
const facts = JSON.parse(factsJson);
const LITERALS = ['<why>', '<one sentence>', '<reason>'];
const count = (text, lit) => text.split(lit).length - 1;

// The row's dispatch text: the text between the row's double quotes, read from this worktree's ship-change/SKILL.md.
const skillDir = join(WORKTREE, 'plugins/openspec/skills/ship-change');
const skill = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
const rowLine = skill.split('\n').find((l) => l.startsWith(`| \`${step}\` | Dispatch \`devkit-core:tdd-implementer\`: "`));
if (!rowLine) { console.error(`no row for ${step}`); process.exit(1); }
const open = rowLine.indexOf('"');
const close = rowLine.lastIndexOf('."') + 1; // the closing quote follows the final period of the text
const row = rowLine.slice(open + 1, close);
if (row.includes('"')) { console.error('a double quote inside the row text'); process.exit(1); }

const show = (v) => (Array.isArray(v) ? (v.length ? v.join(', ') : 'none') : v === null || v === undefined || v === '' ? 'none' : String(v));
const filled = row.replace(/<(?:id|base|skill-dir|next\.[A-Za-z]+)>/g, (tok) => {
  const name = tok.slice(1, -1);
  if (name === 'id') return 'demo';
  if (name === 'skill-dir') return skillDir;
  if (name === 'base') return show(facts.base);
  return show(facts[name.slice('next.'.length)]);
});

const approved = 'The plan of change demo is approved: openspec/changes/demo/readiness.md says - Status: APPROVED.';
let out;
let brief = '';
if (ship) {
  out = `Change demo: work only in ${demo} on branch demo.\n${filled}\n\n${approved}\n`;
} else {
  const action = decideRow(step, facts, { id: 'demo', root: demo, branch: 'demo' });
  brief = action.brief;
  out = `${brief}\n\n${filled}\n\n${approved}\n`;
}

const bad = [];
for (const m of out.matchAll(/<[^<>\n]*>/g)) if (!LITERALS.includes(m[0])) bad.push(m[0]);
for (const lit of LITERALS) {
  if (count(filled, lit) !== count(row, lit)) bad.push(`${lit} count ${count(filled, lit)} != ${count(row, lit)}`);
  const want = ship ? count(row, lit) : count(row, lit) + count(brief, lit);
  if (count(out, lit) !== want) bad.push(`${lit} total ${count(out, lit)} != ${want}`);
}
process.stdout.write(out);
if (bad.length) { console.error(`brief.mjs: unexpected: ${bad.join(' | ')}`); process.exit(1); }
