// The JSON board of `/devkit status` (coordination-panels D-1, D-2, D-15 T-1 to T-21). Run by `node scripts/test-suite.mjs`, in a process of
// its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`.
// Invariant: one placing of the roadmap's lines feeds both boards (the text board's block and the JSON board's group of every line agree,
// and the text board's words stay as they were), and the JSON board holds, per roadmap, its name, file, the two counts, the places, the
// rounds, the five groups under `groups` and the roadmap lines the text board files outside under `outsideLines`, each key once. Layer: roadmap-loop.mjs#boardPlaces and #boardJsonOf (pure, on the facts of
// `world` and `conductedWorld`) and `status --board` through roadmap-loop.mjs#main (on `roundRepo` repositories). Suite: roadmap-board.
// An own open line whose next step the read cannot read (a usage error of the change loop or of the stage checker) is filed blocked, in `stuck`, with
// the reason `roadmap-blocked` gives for `unreadable`, and every other line and board stays as without it (board-survives-unreadable-line).
// The module is read as a namespace so a missing export fails its own test and not the whole file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as RL from './roadmap-loop.mjs';
import * as BR from './board-reads.mjs';
import { parseRoadmap, FlowUsageError } from './guard.mjs';
import { openChange, render, changeState, runFactsOf } from './change-loop.mjs';
import * as CL from './change-loop.mjs';
import { thisMachine } from './change-loop.mjs';
import { world, agentAct as bareAgentAct, ownerAct as bareOwnerAct, ROUND, cmd, put, commitAll, git, roundRepo, gitRepo, cleanEnv, cleanEnvLoop, OFFLINE } from './test-fixtures.mjs';
import { blockedAct, AT, picture, say, openspecFailingFor, itemsOf } from './roadmap-loop-fixtures.mjs';
import { tmpFolder } from './test-tmp.mjs';
import { shapeOf } from './panel-capture-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const HERE = dirname(fileURLToPath(import.meta.url));
const BOARD_FIXTURE = join(HERE, '..', '..', 'panel', 'hooks', 'fixtures', 'board.ts');

// ---------------------------------------------------------------- the worlds (pure)

// The facts of `world` (or another builder), with the lines classified again when a line is unresolved or open on another machine.
const facts = (over = {}, { unresolved, elsewhere, build = world } = {}) => {
  const f = build(over);
  if (!unresolved && !elsewhere) return f;
  const open = new Set([...Object.keys(over.actions ?? {}), ...Object.keys(over.inflight ?? {}), ...(over.previous ?? []), ...(over.openExtra ?? [])]);
  return { ...f, lines: RL.classifyLines(ROUND(...over.lines), { archived: new Set(over.archived ?? []), open, previous: new Set(over.previous ?? []), declared: over.declared ?? {}, unresolved, elsewhere }) };
};
// The worlds' actions carry `stages`, as a real action read with `stages: true` does (D-22), so a state entry on a board row has the types of
// the composed fixture's real one (T-20).
const STAGES = ['open', 'requirements', 'implementation'];
const agentAct = (id, stage, over = {}) => ({ ...bareAgentAct(id, stage, over), stages: STAGES });
const ownerAct = (id, why) => ({ ...bareOwnerAct(id, why), stages: STAGES });
const impl = (id, over = {}) => agentAct(id, 'implementation', { stageTitle: 'Implementation', ...over });
// The state entry the state command prints for an action of the world: `changeState`'s fields between the id and the action's own four.
// The run facts of a world: its own run when it holds items (a conducted run), else the world's fields (the facts `stateFactsOf` reads from the run file that records the change).
const runFactsIn = (f, id) => runFactsOf(Object.keys(f.run?.items ?? {}).length ? f.run : f, id, { onRoadmap: true });
const entryOf = (f, id) => ({ change: id, ...changeState(f.actions[id], runFactsIn(f, id), { lang: f.lang }), script: 'devkit', root: `/w/${id}`, branch: id, stages: STAGES });
const PLAIN_LINES = ['[ ] a', '[ ] b', '[ ] u', '[ ] r', '[ ] w (after: a)', '[ ] x (after: alpha/q)', '[x] t', '[ ] p', '[x] d1', '[ ] d2', '[ ] k'];
const CONDUCTED_LINES = ['[ ] a', '[ ] b (after: a)', '[ ] c', '[ ] e', '[ ] g (after: a)', '[ ] h'];
const MACHINE_LINES = ['[ ] aaa', '[ ] bbb', '[ ] ccc', '[ ] eee'];
// Every branch of the board: under way, at the owner's gate, blocked, unresolved, ready (held by the places), waiting (a bare id and a
// `<roadmap>/<id>` token), ticked, previous, archived, archived-unticked and a change off the roadmap.
const plainWorld = (lang = 'en') => facts({
  lang, lines: PLAIN_LINES, places: 3, archived: ['d1', 'd2'], previous: ['p'],
  actions: { a: impl('a'), b: blockedAct('b', 'ceiling', { stage: 'Plan readiness', attempt: 3 }), u: ownerAct('u') },
  phaseTotals: { a: 4 }, unfinished: [{ id: 'off', where: 'Proposal' }], archivedOn: { d1: '2026-11-01', d2: '2026-11-02' },
}, { unresolved: new Map([['k', { why: 'duplicate', params: { other: 'alpha' } }]]) });
// A conducted run (helper-conductor D-2): a change its session claimed, a held-place, a held-load and a held-after change (the
// holds the run recorded), a waiting line and a ready line.
const hold = (kind, params = {}) => ({ kind, at: AT, recheckAt: null, params });
const conductedRun = (over = {}) => ({ ...CL.emptyRun(), items: itemsOf(['a', 'c', 'e', 'g']), ...over });
const conductedWorld = (lang = 'en') => facts({
  lang, lines: CONDUCTED_LINES, places: 1,
  actions: { a: impl('a', { detail: { phase: 2 } }), c: agentAct('c'), e: impl('e'), g: agentAct('g') },
  occupied: { a: { at: AT } },
  run: conductedRun({ claims: { a: { session: 'S-a', at: AT, heartbeat: new Date().toISOString() } }, holds: { c: hold('place'), e: hold('load'), g: hold('after', { after: 'a' }) } }),
});
// The machines setting lists `avell`: one change here, two open there (one it answered for, one it did not name), and a ready line.
const machinesWorld = (lang = 'en') => {
  const claim = (machine, placed) => ({ id: 'xxx', machine, places: null, placed });
  const lines = RL.classifyLines(ROUND(...MACHINE_LINES), {
    archived: new Set(), open: new Set(['aaa']), previous: new Set(), declared: {},
    elsewhere: new Map([['bbb', claim('avell', true)], ['ccc', claim('avell', false)]]),
  });
  return {
    ...world({ lang, places: 1, actions: { aaa: agentAct('aaa') }, lines: ['[ ] aaa'] }), lines, thisMachine: 'mac', claimsReadable: true,
    claims: { aaa: claim('mac', false), bbb: claim('avell', true), ccc: claim('avell', false) },
    machines: [{ name: 'avell', host: 'avell', folder: '/r', places: 2, answered: true, changes: [{ id: 'bbb', where: 'Code review', icon: null, waitsForPlace: false }] }],
  };
};
const WORLDS = { plain: [plainWorld, PLAIN_LINES], conducted: [conductedWorld, CONDUCTED_LINES], machines: [machinesWorld, MACHINE_LINES] };

// What `boardOf` printed on the three worlds at the plan base (100d2730), before `boardPlaces` existed; the conducted world's text is the one the
// board prints for a conducted run (it took the place of the session-per-change world helper-conductor removed).
const GOLDEN = {
  en: {
    plain: 'Roadmap: 3 open of 3 · 3 in the queue · 2 archived\n\nWaiting for you\n  u     your approval of the plan\nUnder way\n  a     Implementation\nBlocked\n  b     the plan readiness reached its limit of failures in a row (3)\n  k     k is also on the roadmap alpha: it stays blocked until only one of them lists it\nIn the queue\n  r     ready, waits for a place\n  w     waits for a\n  x     waits for alpha/q\nOutside the roadmap (the roadmap does not touch them)\n  t     ticked on the roadmap but not archived\n  p     began under the previous script\n  d2    archived, its line not ticked yet\n  off   not on the roadmap: Proposal',
    conducted: 'Roadmap: 4 open of 1 · 2 in the queue · 0 archived\n\nUnder way\n  a   Implementation\nIn the queue\n  b   waits for a\n  c   open, waits for a place\n  e   open, held by the load\n  g   open, waits for a\n  h   ready, waits for a place',
    machines: 'Roadmap: 3 open · 1 in the queue · 0 archived\n\nMachines\n  mac (this one)   0 of 1 places taken · 1 open\n  avell            1 of 2 places taken · 2 open\nUnder way\n  aaa              Proposal · mac\n  bbb              Code review · avell\n  ccc              open on avell · avell\nIn the queue\n  eee              ready to start',
  },
  'pt-BR': {
    plain: 'Roadmap: 3 abertas de 3 · 3 na fila · 2 arquivadas\n\nEsperando você\n  u     a sua aprovação do plano\nEm andamento\n  a     Implementation\nTravadas\n  b     a etapa Plan readiness chegou ao limite de falhas seguidas (3)\n  k     k também está no roadmap alpha: fica bloqueada até que só um deles a liste\nNa fila\n  r     pronta, espera vaga\n  w     espera a\n  x     espera alpha/q\nFora do roadmap (o roadmap não toca)\n  t     marcada no roadmap, mas não arquivada\n  p     começada no roteiro anterior\n  d2    arquivada, falta marcar a linha\n  off   fora do roadmap: Proposal',
    conducted: 'Roadmap: 4 abertas de 1 · 2 na fila · 0 arquivadas\n\nEm andamento\n  a   Implementation\nNa fila\n  b   espera a\n  c   aberta, espera uma vaga\n  e   aberta, segurada pela carga\n  g   aberta, espera a\n  h   pronta, espera vaga',
    machines: 'Roadmap: 3 abertas · 1 na fila · 0 arquivadas\n\nMáquinas\n  mac (esta)   0 de 1 lugares ocupados · 1 abertas\n  avell        1 de 2 lugares ocupados · 2 abertas\nEm andamento\n  aaa          Proposal · mac\n  bbb          Code review · avell\n  ccc          aberta em avell · avell\nNa fila\n  eee          pronta para começar',
  },
};

const META = (lines, over = {}) => ({ name: 'default', file: 'openspec/roadmap.md', rounds: ROUND(...lines), runExists: true, ...over });
// The facts of a world as `collectRoadmap` returns them with `stages` (D-22): `stateFacts` of each line with an action, the run facts
// `stateFactsOf` gives a change recorded in its own roadmap's run (`runFactsOf` of that run, on the roadmap). Facts that already carry
// `stateFacts` keep them.
const withStateFacts = (f) => (f.stateFacts ? f : { ...f, stateFacts: Object.fromEntries(Object.keys(f.actions ?? {}).map((id) => [id, runFactsIn(f, id)])) });
const jsonOf = (f, lines, over) => RL.boardJsonOf(withStateFacts(f), META(lines, over));
const ROADMAP_KEYS = ['about', 'archived', 'file', 'groups', 'left', 'name', 'openLines', 'outsideLines', 'places', 'rounds', 'title', 'total'];
const GROUP_KEYS = ['archived', 'inProgress', 'ready', 'stuck', 'waiting'];

// ---------------------------------------------------------------- T-1 to T-8: the groups

test('T-1 a line under way is in groups.inProgress with no machine, its phases and its state entry', () => {
  const f = plainWorld();
  const g = jsonOf(f, PLAIN_LINES).groups;
  assert.deepEqual(g.inProgress, [{ id: 'a', machine: null, phases: 4, state: entryOf(f, 'a') }, { id: 'u', machine: null, phases: null, state: entryOf(f, 'u') }]);
});

test('T-2 a held-place and a held-load change are in groups.ready, with the ready line', () => {
  assert.deepEqual(jsonOf(conductedWorld(), CONDUCTED_LINES).groups.ready, [{ id: 'c' }, { id: 'e' }, { id: 'h' }]);
});

test('T-3 a held-after change is in groups.waiting with the change it waits for', () => {
  const waiting = jsonOf(conductedWorld(), CONDUCTED_LINES).groups.waiting;
  assert.deepEqual(waiting.find((w) => w.id === 'g'), { id: 'g', waitsFor: 'a' });
});

test('T-4 a ready line is in groups.ready', () => {
  assert.deepEqual(jsonOf(plainWorld(), PLAIN_LINES).groups.ready, [{ id: 'r' }]);
});

test('T-5 a waiting line names the id it waits for, and a <roadmap>/<id> token as written', () => {
  assert.deepEqual(jsonOf(plainWorld(), PLAIN_LINES).groups.waiting, [{ id: 'w', waitsFor: 'a' }, { id: 'x', waitsFor: 'alpha/q' }]);
});

test('T-6 a blocked change and an unresolved line are in groups.stuck with their reasons in the person\'s language', () => {
  assert.deepEqual(jsonOf(plainWorld(), PLAIN_LINES).groups.stuck, [
    { id: 'b', reason: 'the plan readiness reached its limit of failures in a row (3)' },
    { id: 'k', reason: 'k is also on the roadmap alpha: it stays blocked until only one of them lists it' },
  ]);
  assert.deepEqual(jsonOf(plainWorld('pt-BR'), PLAIN_LINES).groups.stuck.map((s) => s.reason), [
    'a etapa Plan readiness chegou ao limite de falhas seguidas (3)',
    'k também está no roadmap alpha: fica bloqueada até que só um deles a liste',
  ]);
});

const ARCHIVED_LINES = ['[x] a1', '[ ] a2', '[x] a3', '[x] a4', '[ ] open1'];
const archivedWorld = () => facts({ lines: ARCHIVED_LINES, archived: ['a1', 'a2', 'a3', 'a4'], archivedOn: { a1: '2026-11-01', a2: '2026-11-05', a3: '2026-11-03', a4: '2026-11-03' } });

test('T-7 archived and archived-unticked ids are in groups.archived, newest first, ties in reverse file order', () => {
  assert.deepEqual(jsonOf(archivedWorld(), ARCHIVED_LINES).groups.archived, ['a2', 'a4', 'a3', 'a1']);
});

test('T-7 the top-level archived is the count of archived lines (a number) and total every line', () => {
  const b = jsonOf(archivedWorld(), ARCHIVED_LINES);
  assert.equal(b.archived, 4);
  assert.equal(b.total, 5);
  assert.equal(typeof b.archived, 'number');
});

test('T-7 a roadmap object holds exactly name, file, archived, total, left, places, rounds, groups, outsideLines, title, about and openLines, and groups the five groups', () => {
  const b = jsonOf(archivedWorld(), ARCHIVED_LINES);
  assert.deepEqual(Object.keys(b).sort(), ROADMAP_KEYS);
  assert.deepEqual(Object.keys(b.groups).sort(), GROUP_KEYS);
  assert.deepEqual([b.name, b.file], ['default', 'openspec/roadmap.md']);
});

test('T-8 a ticked line, a line on the previous script and a change off the roadmap are in no group', () => {
  const g = jsonOf(plainWorld(), PLAIN_LINES).groups;
  const grouped = new Set([...g.inProgress, ...g.ready, ...g.waiting, ...g.stuck].map((x) => x.id).concat(g.archived));
  for (const id of ['t', 'p', 'off']) assert.equal(grouped.has(id), false, id);
});

// ---------------------------------------------------------------- T-9: one placing for both boards

// The block of each id in `boardOf`'s text, by its heading.
const BLOCK_HEADINGS = { 'status-owner': 'owner', 'status-running': 'running', 'status-blocked': 'blocked', 'status-queue': 'queue', 'status-outside': 'outside' };
const textBlocks = (text, lang) => {
  const headings = Object.fromEntries(Object.entries(BLOCK_HEADINGS).map(([key, block]) => [render(lang, key), block]));
  const out = {};
  let block = null;
  for (const line of text.split('\n')) {
    if (Object.hasOwn(headings, line)) { block = headings[line]; continue; }
    const m = /^ {2}(\S+?) {2,}/.exec(line);
    if (m && block) out[m[1]] = block;
  }
  return out;
};
const BLOCKS_OF_GROUP = { inProgress: ['owner', 'running'], stuck: ['blocked'], ready: ['queue'], waiting: ['queue'], archived: [undefined, 'outside'] };

for (const [name, [make, lines]] of Object.entries(WORLDS)) {
  for (const lang of ['en', 'pt-BR']) {
    test(`T-9 ${name} (${lang}): boardOf prints the text it printed at the plan base`, () => {
      assert.equal(RL.boardOf(make(lang)), GOLDEN[lang][name]);
    });
  }
  test(`T-9 ${name}: every id of a JSON group is in the text block the spec gives that group`, () => {
    const f = make();
    const blocks = textBlocks(RL.boardOf(f), 'en');
    const g = jsonOf(f, lines).groups;
    for (const [group, allowed] of Object.entries(BLOCKS_OF_GROUP)) {
      for (const item of g[group]) {
        const id = typeof item === 'string' ? item : item.id;
        assert.ok(allowed.includes(blocks[id]), `${id} of ${group} is in the text block ${blocks[id]}`);
      }
    }
  });
  test(`T-9 ${name}: every id of the text's open blocks is in the JSON group of its block`, () => {
    const f = make();
    const g = jsonOf(f, lines).groups;
    const ids = (group) => g[group].map((x) => x.id);
    for (const [id, block] of Object.entries(textBlocks(RL.boardOf(f), 'en'))) {
      if (block === 'owner' || block === 'running') assert.ok(ids('inProgress').includes(id), `${id} under ${block}`);
      if (block === 'blocked') assert.ok(ids('stuck').includes(id), `${id} under blocked`);
      if (block === 'queue') assert.ok([...ids('ready'), ...ids('waiting')].includes(id), `${id} in the queue`);
    }
  });
  test(`T-9 ${name}: boardPlaces gives each placed line the block the text board files it in`, () => {
    const f = make();
    const blocks = textBlocks(RL.boardOf(f), 'en');
    const places = RL.boardPlaces(f);
    assert.ok(places.length > 0);
    for (const p of places) assert.equal(p.block ?? undefined, blocks[p.id], `${p.id}: ${JSON.stringify(p)}`);
  });
}

test('T-9 a conducted run\'s held-after change and its waiting line are in groups.waiting, and their text rows read as they do', () => {
  const f = conductedWorld();
  assert.deepEqual(jsonOf(f, CONDUCTED_LINES).groups.waiting, [{ id: 'b', waitsFor: 'a' }, { id: 'g', waitsFor: 'a' }]);
  const lines = RL.boardOf(f).split('\n');
  assert.ok(lines.includes('  b   waits for a'));
  assert.ok(lines.includes('  g   open, waits for a'));
});

test('T-12 a line open on another machine is in groups.inProgress with that machine and state null (pure)', () => {
  const f = machinesWorld();
  assert.deepEqual(jsonOf(f, MACHINE_LINES).groups.inProgress, [
    { id: 'aaa', machine: null, phases: null, state: entryOf(f, 'aaa') }, { id: 'bbb', machine: 'avell', phases: null, state: null }, { id: 'ccc', machine: 'avell', phases: null, state: null },
  ]);
});

// ---------------------------------------------------------------- T-11: the rounds (pure)

const ROUNDS_TEXT = '# Roadmap\n\n## Round 1: a\n- [ ] x\n- [x] y\n\n## Notes\n\n## Round 2: b\n- [ ] x\n- [x] z\n';
const roundsWorld = () => {
  const rounds = parseRoadmap(ROUNDS_TEXT);
  const f = world({ lines: [], archived: ['y', 'z'] });
  return { f: { ...f, lines: RL.classifyLines(rounds, { archived: new Set(['y', 'z']), open: new Set(), previous: new Set(), declared: {} }), archivedOn: { y: '2026-11-01', z: '2026-11-02' } }, rounds };
};

test('T-11 every heading of the rounds argument is listed in file order, a heading with no line with total 0 and delivered 0', () => {
  const { f, rounds } = roundsWorld();
  assert.deepEqual(RL.boardJsonOf(f, { name: 'default', file: 'openspec/roadmap.md', rounds, runExists: false }).rounds, [
    { label: '1', title: 'Round 1: a', delivered: 1, total: 2 },
    { label: 'Notes', title: 'Notes', delivered: 0, total: 0 },
    { label: '2', title: 'Round 2: b', delivered: 1, total: 1 },
  ]);
});

test('T-11 a duplicate id counts only in its first round', () => {
  const { f, rounds } = roundsWorld();
  const listed = RL.boardJsonOf(f, { name: 'default', file: 'openspec/roadmap.md', rounds, runExists: false }).rounds;
  assert.equal(listed.reduce((n, r) => n + r.total, 0), 3, 'x, y and z: x once');
});

test('T-10 places is null when the roadmap has no run file (pure)', () => {
  assert.equal(jsonOf(plainWorld(), PLAIN_LINES, { runExists: false }).places, null);
  assert.equal(jsonOf(plainWorld(), PLAIN_LINES).places, 3);
});

// ---------------------------------------------------------------- T-10 to T-18: `status --board` on repositories

// The default roadmap shaped as the merged tree: 74 lines, 69 archived, 4 ticked but not archived and 1 unticked.
const MERGED_DEFAULT = [
  '# Roadmap', '', '## Round 1: delivered',
  ...Array.from({ length: 69 }, (_, i) => `- [x] d${i + 1}`), ...Array.from({ length: 4 }, (_, i) => `- [x] t${i + 1}`),
  '', '## Round 2: open', '- [ ] u1', '',
].join('\n');
const MERGED_ARCHIVES = Object.fromEntries(Array.from({ length: 69 }, (_, i) => [`openspec/changes/archive/2026-10-${String(1 + (i % 28)).padStart(2, '0')}-d${i + 1}/.openspec.yaml`, 'schema: devkit\n']));
const CONFIG = 'schema: devkit\nship:\n  devkit: pr\n';
const ROADMAP_FILE = (name) => (name === 'default' ? 'openspec/roadmap.md' : `openspec/roadmaps/${name}.md`);

// A repository with an origin: in the plain shape the roadmap under test is the default one; in the merged shape the default is
// MERGED_DEFAULT and the roadmap under test is `work`. `named` adds other roadmap files, `files` anything else.
function boardRepo(shape, { text, named = {}, files = {} }) {
  const mine = shape === 'plain' ? 'default' : 'work';
  const all = {
    ...(shape === 'merged' ? { 'openspec/roadmap.md': MERGED_DEFAULT, ...MERGED_ARCHIVES } : {}),
    [ROADMAP_FILE(mine)]: text,
    ...Object.fromEntries(Object.entries(named).map(([name, t]) => [ROADMAP_FILE(name), t])),
    ...files,
  };
  const t = roundRepo({ roadmap: all['openspec/roadmap.md'], config: CONFIG, files: all });
  return { ...t, mine };
}
const writeRunFile = (root, name, places, over = {}) => {
  const file = RL.runFilePath(root, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ version: 1, session: 'S1', places, stopping: false, asking: null, inflight: {}, declared: {}, announced: {}, starting: [], held: false, holding: false, ...over }));
  return file;
};
// The entry `change-loop.mjs state --change <id>` prints for the change, on the same repository, with no GitHub. A board row carries the
// state command's entry less its `stageResults` (change-state-stage-results D-4): the entry must hold the key (an array or null), and
// the helper returns it without, or whole with `whole`.
const stateOfCmd = (root, id, lang = 'en', { whole = false } = {}) => {
  const r = CL.main(['state', '--change', id, '--lang', lang], { cwd: root, env: cleanEnv, gh: OFFLINE });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const entry = JSON.parse(r.stdout).changes[0];
  assert.ok(Object.hasOwn(entry, 'stageResults') && (entry.stageResults === null || Array.isArray(entry.stageResults)), 'the entry holds stageResults, an array or null');
  if (whole) return entry;
  const { stageResults, ...row } = entry;
  return row;
};
const board = (root, lang = 'en', extra = []) => {
  const r = cmd(root, ['status', '--board', '--lang', lang, ...extra]);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return JSON.parse(r.stdout);
};
const roadmapOf = (b, name) => b.roadmaps.find((r) => r.name === name);
const ROUND_ONE = (...lines) => `# Roadmap\n\n## Round 1: flags\n${lines.map((l) => `- ${l}`).join('\n')}\n`;

for (const shape of ['plain', 'merged']) {
  test(`T-10 ${shape}: places comes from the run file and is null without one, default first then by name`, () => {
    const t = boardRepo(shape, { text: ROUND_ONE('[ ] m1'), named: { alpha: ROUND_ONE('[ ] a1') } });
    writeRunFile(t.main, t.mine, 4);
    const b = board(t.main);
    assert.deepEqual(b.roadmaps.map((r) => r.name), shape === 'plain' ? ['default', 'alpha'] : ['default', 'alpha', 'work']);
    for (const r of b.roadmaps) assert.equal(r.places, r.name === t.mine ? 4 : null, r.name);
    if (shape === 'merged') assert.deepEqual([roadmapOf(b, 'default').archived, roadmapOf(b, 'default').total], [69, 74]);
  });

  test(`T-11 ${shape}: a round heading with no line is listed with total 0, labelled by roundLabelOf or its title`, () => {
    const t = boardRepo(shape, { text: ROUNDS_TEXT });
    assert.deepEqual(roadmapOf(board(t.main), t.mine).rounds, [
      { label: '1', title: 'Round 1: a', delivered: 0, total: 2 },
      { label: 'Notes', title: 'Notes', delivered: 0, total: 0 },
      { label: '2', title: 'Round 2: b', delivered: 0, total: 1 },
    ]);
  });

  test(`T-12 ${shape}: a line open only on another machine is in groups.inProgress with that machine and state null`, () => {
    const t = boardRepo(shape, { text: ROUND_ONE('[ ] aaa', '[ ] bbb') });
    const dir = tmpFolder('devkit-roadmap-board-machine-');
    git(dir, 'clone', '-q', t.originDir, join(dir, 'clone'));
    const other = realpathSync(join(dir, 'clone'));
    mkdirSync(join(other, 'openspec', 'changes', 'archive'), { recursive: true });
    openChange(other, 'aaa', { script: 'devkit', why: 'doubt', request: 'Do aaa\n', lang: 'en', env: cleanEnvLoop, machine: 'avell' });
    git(t.main, 'fetch', '-q', 'origin');
    const g = roadmapOf(board(t.main), t.mine).groups;
    assert.deepEqual(g.inProgress, [{ id: 'aaa', machine: 'avell', phases: null, state: null }]);
    assert.deepEqual(g.ready, [{ id: 'bbb' }]);
  });

  test(`T-13 ${shape}: an open change's phases are the phases of its tasks.md, its row carrying its state entry`, () => {
    const t = boardRepo(shape, { text: ROUND_ONE('[ ] ph') });
    const c0 = git(t.main, 'rev-parse', 'HEAD');
    const head = (stage) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${c0} -->\n`;
    put(t.main, {
      'openspec/changes/ph/.openspec.yaml': 'schema: devkit\n',
      'openspec/changes/ph/requirements.md': `${head('requirements')}# requirements\n`,
      'openspec/changes/ph/decisions.md': `${head('decisions')}# decisions\n`,
      'openspec/changes/ph/tasks.md': '# Tasks\n\n## 1. One\n\n- [ ] 1.1 a\n\n## 2. Two\n\n- [ ] 2.1 b\n\n## 3. Three\n\n- [ ] 3.1 c\n',
    });
    commitAll(t.main, 'open ph');
    assert.deepEqual(roadmapOf(board(t.main), t.mine).groups.inProgress, [{ id: 'ph', machine: null, phases: 3, state: stateOfCmd(t.main, 'ph') }]);
  });

  test(`T-14 ${shape}: an invalid roadmap file is listed in invalid by its path`, () => {
    const t = boardRepo(shape, { text: ROUND_ONE('[ ] m1'), named: { Beta: ROUND_ONE('[ ] b1') } });
    const b = board(t.main);
    assert.deepEqual(b.invalid, ['openspec/roadmaps/Beta.md']);
    assert.equal(b.roadmaps.some((r) => r.name === 'Beta'), false);
  });
}

test('T-15 with no roadmap file roadmaps is empty and the exit code is 0', () => {
  const root = gitRepo({ config: CONFIG });
  assert.deepEqual(board(root), { version: 1, roadmaps: [], invalid: [], outside: [] });
});

test('T-15 with only a named roadmap its board is the one drawn', () => {
  const root = gitRepo({ config: CONFIG, files: { 'openspec/roadmaps/alpha.md': ROUND_ONE('[ ] a1') } });
  assert.deepEqual(board(root).roadmaps.map((r) => r.name), ['alpha']);
});

test('T-16 status --board --json is the usage error, exit 3, and prints no board', () => {
  const root = gitRepo({ config: CONFIG, files: { 'openspec/roadmap.md': ROUND_ONE('[ ] a1') } });
  const r = cmd(root, ['status', '--board', '--json', '--lang', 'en']);
  assert.equal(r.code, 3, r.stdout);
  const out = JSON.parse(r.stdout);
  assert.equal(Object.hasOwn(out, 'roadmaps'), false);
  assert.match(out.error, /usage: /);
  assert.doesNotMatch(out.error, /unknown option/, '--board is an option status knows; it is refused only with --json');
});

test('T-16 the usage text names --board in the status part', () => {
  const r = cmd(gitRepo({ config: CONFIG }), ['status', '--nope']);
  assert.match(JSON.parse(r.stdout).error, /\| status --lang <l> --load-limit <p> \[--machines <json>\] \[--json\] \[--board\] \|/);
});

test('T-17 status --board writes nothing: git status, the branches, the worktrees and the run file are the same', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] m1', '[x] m2') });
  const file = writeRunFile(t.main, 'default', 2);
  const before = [picture(t.main), readFileSync(file, 'utf8')];
  board(t.main);
  board(t.main, 'pt-BR');
  assert.deepEqual([picture(t.main), readFileSync(file, 'utf8')], before);
});

test('T-18 the board\'s version is 1', () => {
  const t = boardRepo('merged', { text: ROUND_ONE('[ ] m1') });
  assert.equal(board(t.main).version, 1);
});

test('T-18 merged shape: the default board counts 69 of 74 and holds its unticked line, the named board holds the open lines', () => {
  const t = boardRepo('merged', { text: ROUND_ONE('[ ] m1', '[ ] m2') });
  const b = board(t.main);
  const d = roadmapOf(b, 'default');
  assert.deepEqual([d.archived, d.total, d.groups.inProgress, d.groups.ready], [69, 74, [], [{ id: 'u1' }]]);
  assert.equal(d.groups.archived.length, 69);
  assert.deepEqual(roadmapOf(b, 'work').groups.ready, [{ id: 'm1' }, { id: 'm2' }]);
});

// ---------------------------------------------------------------- T-18b: the repository-wide reads are made once per `status --board`

// Invariant: `status --board` reads what does not depend on the roadmap (the unfinished changes, the archive dates, the claims on
// `origin`) once and shares it across the roadmaps, and reads no where-text of a change off a roadmap (the JSON board draws none), so a
// second roadmap whose lines open no change adds no GitHub call. Layer: roadmap-loop.mjs#statusBoard through `main`, the injected gh
// counted. Suite: roadmap-board.
const ghCallsOfBoard = (named) => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] ph'), named });
  const c0 = git(t.main, 'rev-parse', 'HEAD');
  const head = (stage) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${c0} -->\n`;
  put(t.main, {
    'openspec/changes/ph/.openspec.yaml': 'schema: devkit\n',
    'openspec/changes/ph/requirements.md': `${head('requirements')}# requirements\n`,
    'openspec/changes/ph/decisions.md': `${head('decisions')}# decisions\n`,
  });
  commitAll(t.main, 'open ph');
  const calls = [];
  const gh = (args, ...rest) => { calls.push(args.join(' ')); return OFFLINE(args, ...rest); };
  const r = cmd(t.main, ['status', '--board', '--lang', 'en'], { gh });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return { calls, board: JSON.parse(r.stdout) };
};

test('T-18b a second roadmap whose lines open no change adds no GitHub call to status --board', () => {
  const one = ghCallsOfBoard({});
  const two = ghCallsOfBoard({ alpha: ROUND_ONE('[ ] a1', '[ ] a2') });
  assert.deepEqual(two.board.roadmaps.map((r) => r.name), ['default', 'alpha']);
  assert.ok(one.calls.length > 0, 'the one-roadmap board calls GitHub');
  assert.deepEqual(two.calls, one.calls);
});

test('T-18b three roadmaps ask GitHub for the archive listing as often as one does', () => {
  const listings = ({ calls }) => calls.filter((c) => c.includes('contents/openspec/changes/archive')).length;
  assert.equal(listings(ghCallsOfBoard({ alpha: ROUND_ONE('[ ] a1'), beta: ROUND_ONE('[ ] b1') })), listings(ghCallsOfBoard({})));
});

// D-18's second step (task 5.7c): the claims on `origin` and the unfinished changes take the shared archive dates, so one board asks
// GitHub for the archive listing once, whatever the number of roadmaps (the repository has an origin, so `remoteClaims` runs).
test('T-18b with shared, status --board asks GitHub for the archive listing once, remoteClaims and the unfinished changes included', () => {
  const listings = ({ calls }) => calls.filter((c) => c.includes('contents/openspec/changes/archive')).length;
  assert.equal(listings(ghCallsOfBoard({})), 1);
  assert.equal(listings(ghCallsOfBoard({ alpha: ROUND_ONE('[ ] a1'), beta: ROUND_ONE('[ ] b1') })), 1);
});

// The guard on the new options (task 1.6d): with neither `shared` nor `phases` given, `collectRoadmap` makes its own reads, so `status`,
// `status --json`, `run`, `next` and the locks are unchanged. Layer: roadmap-loop.mjs#collectRoadmap, the injected gh counted.
test('T-18b with neither shared nor phases collectRoadmap makes the calls and returns the facts it did before them (guard of today, passes on the tree)', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] ph') });
  const c0 = git(t.main, 'rev-parse', 'HEAD');
  const head = (stage) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${c0} -->\n`;
  put(t.main, {
    'openspec/changes/ph/.openspec.yaml': 'schema: devkit\n',
    'openspec/changes/ph/requirements.md': `${head('requirements')}# requirements\n`,
    'openspec/changes/ph/decisions.md': `${head('decisions')}# decisions\n`,
    'openspec/changes/ph/tasks.md': '# Tasks\n\n## 1. One\n\n- [ ] 1.1 a\n\n## 2. Two\n\n- [ ] 2.1 b\n',
    // an unfinished change off the roadmap: the `board` path reads its where-text
    'openspec/changes/off/.openspec.yaml': 'schema: devkit\n',
    'openspec/changes/off/requirements.md': `${head('requirements')}# requirements\n`,
  });
  commitAll(t.main, 'open ph and off');
  const read = (over) => {
    const calls = [];
    const gh = (args, ...rest) => { calls.push(args.join(' ')); return OFFLINE(args, ...rest); };
    const facts = RL.collectRoadmap(t.main, { env: cleanEnvLoop, lang: 'en', gh, wheres: 'board', readFlying: true, ...over });
    return { calls, facts };
  };
  const neither = read({});
  const defaults = read({ shared: null, phases: false });
  assert.ok(neither.calls.length > 0, 'collectRoadmap makes its own GitHub calls');
  assert.deepEqual(defaults.calls, neither.calls);
  assert.deepEqual(defaults.facts, neither.facts);
  // the `board` path still gives its phase totals and the where-text of a change off the roadmap
  assert.deepEqual(neither.facts.phaseTotals, { ph: 2 });
  assert.deepEqual(Object.keys(neither.facts.wheres), ['off']);
  assert.notEqual(neither.facts.wheres.off, '');
});

// ---------------------------------------------------------------- T-19: collectRoadmap's withDates

test('T-19 withDates false leaves the facts as they are without it (guard of today, passes on the base)', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[x] d1', '[ ] m1'), files: { 'openspec/changes/archive/2026-11-20-d1/.openspec.yaml': 'schema: devkit\n' } });
  const read = (over) => RL.collectRoadmap(t.main, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, wheres: 'board', readFlying: true, ...over });
  const plainFacts = read({});
  assert.deepEqual(read({ withDates: false }), plainFacts);
  assert.equal(Object.hasOwn(plainFacts, 'archivedOn'), false);
});

test('T-19 withDates true adds archivedOn, the archive day of each archived id, and nothing else', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[x] d1', '[ ] m1'), files: { 'openspec/changes/archive/2026-11-20-d1/.openspec.yaml': 'schema: devkit\n' } });
  const read = (over) => RL.collectRoadmap(t.main, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, wheres: 'board', readFlying: true, ...over });
  const { archivedOn, ...rest } = read({ withDates: true });
  assert.deepEqual(archivedOn, { d1: '2026-11-20' });
  assert.deepEqual(rest, read({}));
});

// ---------------------------------------------------------------- T-20: the panel's fixture follows the board

// The key paths of the state entry on an in-progress row (D-22): the state command's entry, its reason an object or null.
const STATE_PATHS = ['change', 'state', 'reason', 'stage', 'stageTitle', 'phase', 'stageIcon', 'stateIcon', 'title', 'since', 'script', 'root', 'branch', 'stages', 'stages[]']
  .map((k) => `.roadmaps[].groups.inProgress[].state.${k}`);
const OUTSIDE_STATE_PATHS = STATE_PATHS.map((p) => p.replace('.roadmaps[].groups.inProgress[]', '.outside[]'));
// The `outside` rows of the printed board: a row of this clone with a state and phases, one with both null, and one on another machine.
const printedOutside = () => RL.outsideJsonOf(
  { ...plainWorld(), unfinished: [{ id: 'off', where: 'Proposal' }, { id: 'off2', where: 'Proposal' }], outsideFacts: outsideFactsOf('off') },
  { listed: OUT_LISTED, remote: new Map([['far', claimOf('far', 'avell')]]) },
);
// The names of the plain world's roadmap: a name, a sentence and, for its line `a`, a title and a description.
const PRINTED_NAMES = { names: { default: { name: 'Name', about: 'Sentence.', lines: { a: { title: 'Title', description: 'Description.' } } } } };
// A board that has every path: all five groups filled, a machine and none, phases and none, places and none, names and none.
const printedBoard = () => ({
  version: 1,
  roadmaps: [jsonOf(plainWorld(), PLAIN_LINES, PRINTED_NAMES), jsonOf(machinesWorld(), MACHINE_LINES), jsonOf(conductedWorld(), CONDUCTED_LINES, { runExists: false })],
  invalid: ['openspec/roadmaps/Beta.md'],
  outside: printedOutside(),
});
const fixtureBoard = () => {
  const m = /String\.raw`([\s\S]*)`;?\s*$/.exec(readFileSync(BOARD_FIXTURE, 'utf8'));
  assert.ok(m, 'fixtures/board.ts holds one String.raw template literal');
  return JSON.parse(m[1]);
};

test('T-20 the printed board has every key path the contract names', () => {
  const { types } = shapeOf(printedBoard());
  for (const path of ['.version', '.roadmaps[].name', '.roadmaps[].file', '.roadmaps[].archived', '.roadmaps[].total', '.roadmaps[].places',
    '.roadmaps[].rounds[].label', '.roadmaps[].rounds[].title', '.roadmaps[].rounds[].delivered', '.roadmaps[].rounds[].total',
    '.roadmaps[].groups.inProgress[].id', '.roadmaps[].groups.inProgress[].machine', '.roadmaps[].groups.inProgress[].phases',
    '.roadmaps[].groups.inProgress[].state', ...STATE_PATHS,
    '.roadmaps[].groups.ready[].id', '.roadmaps[].groups.waiting[].id', '.roadmaps[].groups.waiting[].waitsFor',
    '.roadmaps[].groups.stuck[].id', '.roadmaps[].groups.stuck[].reason', '.roadmaps[].groups.archived[]', '.invalid[]',
    '.outside[].id', '.outside[].machine', '.outside[].phases', '.outside[].state', ...OUTSIDE_STATE_PATHS,
    '.roadmaps[].outsideLines', '.roadmaps[].outsideLines[].id', '.roadmaps[].outsideLines[].kind', '.roadmaps[].outsideLines[].text',
    '.roadmaps[].left', '.roadmaps[].title', '.roadmaps[].about', '.roadmaps[].openLines', '.roadmaps[].openLines[].id', '.roadmaps[].openLines[].title',
    '.roadmaps[].openLines[].description', '.roadmaps[].openLines[].text', '.outside[].lastCommit']) {
    assert.ok(types.has(path), path);
  }
});

test('T-20 every key path of fixtures/board.ts is one boardJsonOf prints, with a type it prints there', () => {
  const printed = shapeOf(printedBoard()).types;
  for (const [path, types] of shapeOf(fixtureBoard()).types) {
    assert.ok(printed.has(path), `${path} is not printed`);
    for (const type of types) assert.ok(printed.get(path).has(type), `${path} is ${type} in the fixture, ${[...printed.get(path)]} printed`);
  }
});

test('T-20 every object of fixtures/board.ts has exactly the keys boardJsonOf prints at its path', () => {
  const printed = shapeOf(printedBoard()).keys;
  for (const [path, sets] of shapeOf(fixtureBoard()).keys) {
    const expected = new Set(printed.get(path));
    assert.equal(expected.size, 1, `${path} has one key set when printed`);
    for (const set of sets) assert.ok(expected.has(set), `${path}: ${set} in the fixture, ${[...expected]} printed`);
  }
});

test('T-20 fixtures/board.ts carries the state entry\'s key paths on its in-progress row, as boardJsonOf prints them', () => {
  const { types } = shapeOf(fixtureBoard());
  for (const path of ['.roadmaps[].groups.inProgress[].state', ...STATE_PATHS]) assert.ok(types.has(path), path);
});

test('T-20 fixtures/board.ts holds no home path', () => {
  assert.ok(existsSync(BOARD_FIXTURE), 'the fixture exists');
  assert.doesNotMatch(readFileSync(BOARD_FIXTURE, 'utf8'), /\/Users\/|\/home\//);
});

// ---------------------------------------------------------------- T-21: the documents follow (D-16)
// The record is numbered 0042 by hand (the coordinator's order of 2026-11-29: the train's join cannot renumber it), so the config and ADR 0017 cite `ADR 0042`.

// ---------------------------------------------------------------- T-22: a change another roadmap lists (the merge of round-29 D-5)

// Invariant: a change another named roadmap lists and whose action reads is a row of its state's block in the text board, naming that
// roadmap (round-29 D-5), and sits in no group of this roadmap's JSON board, whose own board carries it as a line (coordination-panels
// D-1, D-2): each change is in one roadmap's groups, once. A change whose action does not read (no `heldBy` entry) stays outside and in no
// group. Layer: roadmap-loop.mjs#boardPlaces, #boardOf and #boardJsonOf (pure) and `status` / `status --board` through #main. Suite: roadmap-board.
const HELD_LINES = ['[ ] d1'];
const heldWorld = (lang = 'en') => facts({
  lang, lines: HELD_LINES, actions: { d1: impl('d1') },
  unfinished: [{ id: 'a-own', where: 'x' }, { id: 'a-run', where: 'x' }, { id: 'a-blk', where: 'x' }, { id: 'loose', where: 'Proposal' }],
  heldBy: { 'a-own': 'alpha', 'a-run': 'alpha', 'a-blk': 'alpha' },
  otherActions: { 'a-own': ownerAct('a-own'), 'a-run': agentAct('a-run', 'implementation', { stageTitle: 'Implementation', detail: { phase: 2 } }), 'a-blk': blockedAct('a-blk', 'tests-red', { phase: 1 }) },
  otherRuns: { alpha: {} }, phaseTotals: { d1: 3, 'a-run': 4 },
});
const placeOf = (f, id) => RL.boardPlaces(f).find((p) => p.id === id);

test('T-22 boardPlaces files a change another roadmap lists in its state\'s text block, with no JSON group', () => {
  const f = heldWorld();
  assert.deepEqual(['a-own', 'a-run', 'a-blk'].map((id) => [placeOf(f, id).block, placeOf(f, id).group]), [['owner', null], ['running', null], ['blocked', null]]);
});

test('T-22 the text board prints a change another roadmap lists in its state\'s block, naming the roadmap, and boardPlaces agrees with it', () => {
  const f = heldWorld();
  const text = RL.boardOf(f);
  const rows = text.split('\n').map((l) => l.trim().replace(/\s+/g, ' '));
  for (const row of ['a-own your approval of the plan · roadmap alpha', 'a-run Implementation, phase 2 of 4 · roadmap alpha', 'a-blk the tests of phase 1 failed · roadmap alpha']) assert.ok(rows.includes(row), `${row}\n${text}`);
  const blocks = textBlocks(text, 'en');
  for (const p of RL.boardPlaces(f)) assert.equal(p.block ?? undefined, blocks[p.id], `${p.id}: ${JSON.stringify(p)}`);
});

test('T-22 the text board reads a change another roadmap lists in Brazilian Portuguese with "do roadmap"', () => {
  assert.match(RL.boardOf(heldWorld('pt-BR')), /^Em andamento\n {2}d1 +Implementation\n {2}a-run +Implementation, fase 2 de 4 · do roadmap alpha$/m);
});

test('T-22 this roadmap\'s JSON board holds no change another roadmap lists, and its own lines as before (guard of the branch, passes on it)', () => {
  const g = jsonOf(heldWorld(), HELD_LINES).groups;
  assert.deepEqual(g, { inProgress: [{ id: 'd1', machine: null, phases: 3, state: entryOf(heldWorld(), 'd1') }], ready: [], waiting: [], stuck: [], archived: [] });
});

test('T-22 a change another roadmap lists whose action does not read stays outside the text board and in no JSON group (guard of the base, passes on it)', () => {
  const f = facts({ lines: HELD_LINES, actions: { d1: impl('d1') }, unfinished: [{ id: 'a1', where: 'Proposal' }] });
  assert.deepEqual([placeOf(f, 'a1').block, placeOf(f, 'a1').group], ['outside', null]);
  assert.match(RL.boardOf(f), /Outside the roadmap \(the roadmap does not touch them\)\n {2}a1 +not on the roadmap: Proposal$/);
  const g = jsonOf(f, HELD_LINES).groups;
  assert.equal([...g.inProgress, ...g.ready, ...g.waiting, ...g.stuck].some((x) => x.id === 'a1') || g.archived.includes('a1'), false);
});

// A repository whose default roadmap lists d1 and the roadmap alpha a1, both open in this clone.
const heldRepo = () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] d1'), named: { alpha: ROUND_ONE('[ ] a1') } });
  for (const id of ['a1', 'd1']) put(t.main, { [`openspec/changes/${id}/.openspec.yaml`]: 'schema: devkit\n' });
  commitAll(t.main, 'open a1 and d1');
  return t;
};
const groupedIds = (r) => [...r.groups.inProgress, ...r.groups.ready, ...r.groups.waiting, ...r.groups.stuck].map((x) => x.id).concat(r.groups.archived);

test('T-22 status prints the alpha change in its state\'s block naming alpha, and status --board files it only in alpha\'s groups', () => {
  const t = heldRepo();
  const r = cmd(t.main, ['status', '--lang', 'en']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const outside = r.stdout.indexOf('Outside the roadmap');
  const row = r.stdout.split('\n').find((l) => /^ {2}a1 /.test(l)) ?? '';
  assert.match(row, / · roadmap alpha$/, r.stdout);
  assert.ok(outside === -1 || r.stdout.indexOf(row) < outside, r.stdout);
  const b = board(t.main);
  assert.deepEqual(groupedIds(roadmapOf(b, 'default')), ['d1']);
  assert.deepEqual(groupedIds(roadmapOf(b, 'alpha')), ['a1']);
});

// ---------------------------------------------------------------- T-23 to T-26: the state entry on the in-progress rows (D-22)

// Invariant: each in-progress row of this clone carries its change's state entry, the object the state command prints for it, built by the
// one `stateEntryOf` from the action and the run facts the board already holds; a row with no readable action carries `state: null`, and a row
// open on another machine carries its machine's answer less `stageResults` (`root` null), `state: null` without one (change-state-other-machine);
// every in-progress row has the keys id, machine, phases and state. Layer: change-loop.mjs#stateEntryOf, and
// roadmap-loop.mjs#boardJsonOf (pure) and `status --board` through #main beside change-loop.mjs `state --change` (on `roundRepo`
// repositories). Suite: roadmap-board.

// A repository whose default roadmap lists ph (its requirements and decisions passed, three phases) and whose roadmap alpha lists a1 (its
// folder only: the grill), each recorded in its own roadmap's run file (ph in flight, a1 holding a place). The row's entry equals the
// state command's whichever run file records the change (task 5.9c's cases below).
const stateRepo = () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] ph'), named: { alpha: ROUND_ONE('[ ] a1') } });
  const c0 = git(t.main, 'rev-parse', 'HEAD');
  const head = (stage) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${c0} -->\n`;
  put(t.main, {
    'openspec/changes/ph/.openspec.yaml': 'schema: devkit\n',
    'openspec/changes/ph/requirements.md': `${head('requirements')}# requirements\n`,
    'openspec/changes/ph/decisions.md': `${head('decisions')}# decisions\n`,
    'openspec/changes/ph/tasks.md': '# Tasks\n\n## 1. One\n\n- [ ] 1.1 a\n\n## 2. Two\n\n- [ ] 2.1 b\n\n## 3. Three\n\n- [ ] 3.1 c\n',
    'openspec/changes/a1/.openspec.yaml': 'schema: devkit\n',
  });
  commitAll(t.main, 'open ph and a1');
  writeRunFile(t.main, 'default', 2, { inflight: { ph: { kind: 'agent', stage: 'proposal', at: AT } } });
  writeRunFile(t.main, 'alpha', 1, { occupied: { a1: { at: AT } } });
  return t;
};

for (const lang of ['en', 'pt-BR']) {
  test(`T-23 (${lang}) each in-progress row of this clone carries the entry change-loop.mjs state --change prints for it`, () => {
    const t = stateRepo();
    const b = board(t.main, lang);
    const rows = [...roadmapOf(b, 'default').groups.inProgress, ...roadmapOf(b, 'alpha').groups.inProgress];
    assert.deepEqual(rows.map((r) => r.id), ['ph', 'a1']);
    for (const row of rows) {
      assert.ok(row.state !== null, `${row.id} carries an entry`);
      assert.deepEqual(row.state, stateOfCmd(t.main, row.id, lang), row.id);
    }
  });
}

// Task 5.9c (D-22, the coordinator decision of 2026-11-29): the row's entry reads the facts of the run file that records the change, the
// one lookup of the state command (`stateFactsOf`), not the board's own run. A repository whose default roadmap lists d1 (not open) and
// whose roadmap alpha lists a (its requirements and decisions passed: an agent stage), alpha's run file written only when `own` is given,
// the default's always. Invariant: alpha's row of a carries the entry `state --change a` prints, whatever run file records a. Layer:
// `status --board` through roadmap-loop.mjs#main beside change-loop.mjs#main `state --change`. Suite: roadmap-board.
const recordRepo = ({ onDefault = null, own = null } = {}) => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] d1'), named: { alpha: ROUND_ONE('[ ] a') } });
  const c0 = git(t.main, 'rev-parse', 'HEAD');
  const head = (stage) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${c0} -->\n`;
  put(t.main, {
    'openspec/changes/a/.openspec.yaml': 'schema: devkit\n',
    'openspec/changes/a/requirements.md': `${head('requirements')}# requirements\n`,
    'openspec/changes/a/decisions.md': `${head('decisions')}# decisions\n`,
    'openspec/changes/a/tasks.md': '# Tasks\n\n## 1. One\n\n- [ ] 1.1 a\n',
  });
  commitAll(t.main, 'open a');
  writeRunFile(t.main, 'default', 2, onDefault ?? {});
  if (own) writeRunFile(t.main, 'alpha', 1, own);
  return t;
};
const alphaRowOfA = (root, lang) => {
  const rows = roadmapOf(board(root, lang), 'alpha').groups.inProgress;
  assert.deepEqual(rows.map((r) => r.id), ['a'], JSON.stringify(rows));
  return rows[0].state;
};
const RECORD_CASES = [
  ['(1) conducted run (it holds its items), the default run naming a only by a claim', { items: itemsOf(['a']), claims: { a: { session: 'S-a', at: AT, heartbeat: new Date().toISOString() } } }],
  ['(2) conducted run, a held for a place', { items: itemsOf(['a']), holds: { a: hold('place') } }],
  ['(3) plain mode, a declared blocked end with its params', { declared: { a: { state: 'blocked', why: 'no-progress', params: { stage: 'implementation' } } } }],
  ['(4) plain mode, an in-flight wait on GitHub', { inflight: { a: { kind: 'wait', what: 'merge' } } }],
];
for (const [name, onDefault] of RECORD_CASES) {
  test(`T-23 ${name}: alpha has no run file, and alpha's row of a carries the entry state --change prints, read from the default run that records a`, () => {
    const t = recordRepo({ onDefault });
    for (const lang of ['en', 'pt-BR']) assert.deepEqual(alphaRowOfA(t.main, lang), stateOfCmd(t.main, 'a', lang), lang);
  });
}
test('T-23 a recorded in its own roadmap\'s run file: alpha\'s row of a carries the entry state --change prints (guard, passes before and after)', () => {
  const t = recordRepo({ own: { inflight: { a: { kind: 'agent', stage: 'proposal', at: AT } } } });
  for (const lang of ['en', 'pt-BR']) assert.deepEqual(alphaRowOfA(t.main, lang), stateOfCmd(t.main, 'a', lang), lang);
});
test('T-23 a recorded in no run file: alpha\'s row of a carries the entry state --change prints (guard, passes before and after)', () => {
  const t = recordRepo();
  for (const lang of ['en', 'pt-BR']) assert.deepEqual(alphaRowOfA(t.main, lang), stateOfCmd(t.main, 'a', lang), lang);
});

test('T-23 a legacy session-per-change run file (changeSessions, a queued for a place) is read as a plain run: the row is no held-place and carries the state command\'s entry', () => {
  const t = recordRepo({ onDefault: { changeSessions: true, queued: { a: { why: 'place' } } } });
  const entry = alphaRowOfA(t.main, 'en');
  assert.notEqual(entry.reason?.code, 'held-place');
  assert.deepEqual(entry, stateOfCmd(t.main, 'a', 'en'));
});

// ---------------------------------------------------------------- the merge of origin/main into helper-conductor: the rules the two sides joined
// Invariant: the board's one placing (coordination-panels D-2) and the conducted run's rows (helper-conductor D-8, D-36) hold in the same
// call: a line the run files for the owner outside the roadmap's changes sits in the text board and in no JSON group, a named roadmap's
// change is judged from that roadmap's own run file and sits in no group of the default roadmap's JSON, and a held-after change names, in the
// waiting group, the change its hold waits for. Layer: roadmap-loop.mjs#boardPlaces and #boardJsonOf (pure). Suite: roadmap-board.
const ownerLine = (gate, over = {}) => ({ gate, questions: [], request: null, summary: null, at: AT, shown: [], pushedAt: null, ...over });
const inAnyGroup = (g, id) => [...g.inProgress, ...g.ready, ...g.waiting, ...g.stuck].some((x) => x.id === id) || g.archived.includes(id);

test('joined board: the train\'s line of a conducted run sits in the text board\'s owner block and in no JSON group', () => {
  const f = { ...conductedWorld(), run: conductedRun({ ownerWaits: { '@train': ownerLine('merge') } }) };
  const owner = RL.boardPlaces(f).filter((p) => p.block === 'owner');
  assert.deepEqual(owner.map((p) => [p.id, p.group]), [['@train', null]]);
  const text = textBlocks(RL.boardOf(f), 'en');
  assert.equal(text['@train'], 'owner');
  const g = jsonOf(f, CONDUCTED_LINES).groups;
  assert.equal(inAnyGroup(g, '@train'), false);
});

test('joined board: an alpha change in a conducted default board is judged from alpha\'s run (its own hold), shows in the text board, and is in no group of the default JSON', () => {
  const lines = ['[ ] a'];
  const f = {
    ...facts({ lines, actions: { a: impl('a') } }), run: conductedRun({ holds: { a1: hold('place') } }),
    unfinished: [{ id: 'a1', where: 'Proposal' }], heldBy: { a1: 'alpha' }, otherActions: { a1: agentAct('a1') },
    otherRuns: { alpha: { ...CL.emptyRun(), items: itemsOf(['a1']), holds: { a1: hold('load') } } },
  };
  const row = RL.boardPlaces(f).find((p) => p.id === 'a1');
  assert.deepEqual([row.block, row.group], ['queue', null]);
  assert.match(row.text, new RegExp(render('en', 'queue.held-load').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.equal(inAnyGroup(jsonOf(f, lines).groups, 'a1'), false);
});

test('joined board: a held-after hold names the change it waits for in groups.waiting (the hold\'s own `after`), and a line waiting on a roadmap token keeps the token', () => {
  const f = conductedWorld();
  assert.deepEqual(jsonOf(f, CONDUCTED_LINES).groups.waiting.map((w) => [w.id, w.waitsFor]), [['b', 'a'], ['g', 'a']]);
  const other = { ...f, run: conductedRun({ holds: { g: hold('after', { after: 'alpha/q' }) } }) };
  assert.equal(jsonOf(other, CONDUCTED_LINES).groups.waiting.find((w) => w.id === 'g').waitsFor, 'alpha/q');
  const bare = { ...f, run: conductedRun({ holds: { g: hold('after') } }) };
  assert.equal(jsonOf(bare, CONDUCTED_LINES).groups.waiting.find((w) => w.id === 'g').waitsFor, null);
});

test('joined usage: a wrong word to roadmap-loop names the board flag of the base and the conducted verbs of the branch', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] a') });
  const r = cmd(t.main, ['status', 'extra', '--lang', 'en']);
  assert.equal(r.code, 3, r.stdout + r.stderr);
  const usage = JSON.parse(r.stdout).error;
  for (const part of ['[--json] [--board]', 'helper-next --change <id> --session <id>', 'compozy-start']) assert.ok(usage.includes(part), part);
  assert.equal(usage.includes('session-next'), false, 'the session-per-change verbs are gone');
});

test('T-24 an in-progress row whose line has no readable action carries state null', () => {
  const lines = ['[ ] q', '[ ] a'];
  const f = facts({ lines, actions: { a: impl('a') }, inflight: { q: { kind: 'agent', stage: 'proposal' } } });
  assert.equal(Object.hasOwn(f.actions, 'q'), false, 'q has no action');
  assert.deepEqual(jsonOf(f, lines).groups.inProgress, [{ id: 'q', machine: null, phases: null, state: null }, { id: 'a', machine: null, phases: null, state: entryOf(f, 'a') }]);
});

// The entry is built only from the facts of the run that records the change (D-22): facts with no `stateFacts`, or none for the line,
// give no entry. Layer: roadmap-loop.mjs#boardJsonOf (pure). Suite: roadmap-board.
test('T-24 an in-progress row with an action but facts that hold no stateFacts carries state null', () => {
  const lines = ['[ ] a'];
  const f = facts({ lines, actions: { a: impl('a') } });
  assert.equal(Object.hasOwn(f, 'stateFacts'), false, 'the world holds no stateFacts');
  assert.deepEqual(RL.boardJsonOf(f, META(lines)).groups.inProgress, [{ id: 'a', machine: null, phases: null, state: null }]);
});
test('T-24 an in-progress row with an action but no stateFacts of its own carries state null', () => {
  const lines = ['[ ] a'];
  const f = { ...facts({ lines, actions: { a: impl('a') } }), stateFacts: {} };
  assert.deepEqual(RL.boardJsonOf(f, META(lines)).groups.inProgress, [{ id: 'a', machine: null, phases: null, state: null }]);
});

test('T-25 an in-progress row open on another machine carries state null, even with an action of that id in the facts', () => {
  const f = machinesWorld();
  const g = jsonOf({ ...f, actions: { ...f.actions, bbb: agentAct('bbb') } }, MACHINE_LINES).groups;
  assert.deepEqual(g.inProgress.filter((r) => r.machine !== null).map((r) => [r.id, r.state]), [['bbb', null], ['ccc', null]]);
});

// change-state-other-machine (D-2): a row open on another machine carries the entry its machine's probe answered for the change, less
// `stageResults`, with `root` null; null when the machine did not answer, did not list the change or printed no state.
const stageResultsOf = [{ stage: 'requirements', result: 'passed' }];
// `machinesWorld()` with an action for `bbb` (as T-25) and `bbb`'s answer carrying `state`.
const worldAnswering = (state) => {
  const f = machinesWorld();
  return { ...f, actions: { ...f.actions, bbb: agentAct('bbb') }, machines: f.machines.map((m) => ({ ...m, changes: m.changes.map((c) => (c.id === 'bbb' ? { ...c, state } : c)) })) };
};
const remoteRows = (f) => jsonOf(f, MACHINE_LINES).groups.inProgress.filter((r) => r.machine !== null);

test('change-state-other-machine AC-2 a remote row whose machine answered with a state carries it less stageResults, root null, keys in the probe\'s order', () => {
  const probed = entryOf(worldAnswering(null), 'bbb');
  const g = worldAnswering({ ...probed, root: '/x/bbb', stageResults: stageResultsOf });
  const row = remoteRows(g).find((r) => r.id === 'bbb');
  assert.deepEqual(row.state, { ...probed, root: null });
  assert.deepEqual(Object.keys(row.state), Object.keys(probed));
  assert.equal(Object.hasOwn(row.state, 'stageResults'), false);
  assert.deepEqual(remoteRows(g).find((r) => r.id === 'ccc').state, null, 'ccc is not in the answer');
});

test('change-state-other-machine AC-3 a remote row of a machine that did not answer carries state null', () => {
  const f = worldAnswering({ ...entryOf(worldAnswering(null), 'bbb') });
  const silent = { ...f, machines: f.machines.map((m) => ({ ...m, answered: false, changes: [] })) };
  assert.deepEqual(remoteRows(silent).map((r) => [r.id, r.state]), [['bbb', null], ['ccc', null]]);
});

test('change-state-other-machine AC-3 a remote row whose machine\'s answer has no state key carries state null', () => {
  assert.deepEqual(remoteRows(machinesWorld()).map((r) => [r.id, r.state]), [['bbb', null], ['ccc', null]]);
});

test('change-state-other-machine AC-3 a state null, a string or an array in the answer reads null', () => {
  for (const bad of [null, 'running', ['running'], 7]) {
    assert.equal(remoteRows(worldAnswering(bad)).find((r) => r.id === 'bbb').state, null, JSON.stringify(bad));
  }
});

test('change-state-other-machine AC-3 a remote row its machine\'s answer does not list carries state null', () => {
  const probed = entryOf(worldAnswering(null), 'bbb');
  assert.equal(remoteRows(worldAnswering({ ...probed, root: '/x/bbb' })).find((r) => r.id === 'ccc').state, null);
});

test('change-state-other-machine AC-3 AC-4 a state in the answer changes neither the text board nor the row of this clone', () => {
  const probed = entryOf(worldAnswering(null), 'bbb');
  const withState = worldAnswering({ ...probed, root: '/x/bbb', stageResults: stageResultsOf });
  const without = worldAnswering(undefined);
  assert.equal(RL.boardOf(withState), RL.boardOf(without));
  for (const f of [withState, without]) {
    assert.deepEqual(jsonOf(f, MACHINE_LINES).groups.inProgress.find((r) => r.id === 'aaa').state, entryOf(f, 'aaa'));
  }
});

test('change-state-other-machine rowStateOf: a row of this clone is stateEntryOf of its action and facts, or null without them; a remote row is remoteStateOf', () => {
  const probed = entryOf(worldAnswering(null), 'bbb');
  const f = withStateFacts(worldAnswering({ ...probed, root: '/x/bbb', stageResults: stageResultsOf }));
  assert.deepEqual(RL.rowStateOf(f, { id: 'aaa', machine: null }, 'en'), CL.stateEntryOf(f.actions.aaa, f.stateFacts.aaa, { lang: 'en' }));
  assert.equal(RL.rowStateOf(f, { id: 'zzz', machine: null }, 'en'), null, 'no action and no facts');
  assert.deepEqual(RL.rowStateOf(f, { id: 'bbb', machine: 'avell' }, 'en'), RL.remoteStateOf(f, 'avell', 'bbb'));
  assert.deepEqual(RL.remoteStateOf(f, 'avell', 'bbb'), { ...probed, root: null });
});

test('change-state-other-machine rowStateOf reads the facts given as local instead of f\'s', () => {
  const f = withStateFacts(plainWorld());
  const local = outsideFactsOf('off');
  assert.notEqual(RL.rowStateOf(f, { id: 'a', machine: null }, 'en'), null, 'a is in f\'s facts');
  assert.equal(RL.rowStateOf(f, { id: 'a', machine: null }, 'en', local), null, 'a is not in local');
  assert.deepEqual(RL.rowStateOf(f, { id: 'off', machine: null }, 'en', local), outsideEntry('off'));
  assert.equal(RL.rowStateOf(f, { id: 'off', machine: null }, 'en'), null, 'off is not in f\'s facts');
});

test('change-state-other-machine outsideJsonOf: a claim with no machine name takes the local branch and stays null', () => {
  const answered = { ...outsideEntry('anon'), root: '/x/anon' };
  const f = {
    ...plainWorld(), outsideFacts: outsideFactsOf('off'),
    machines: [{ name: 'avell', host: 'avell', folder: '/r', places: 2, answered: true, changes: [{ id: 'anon', where: 'x', icon: null, waitsForPlace: false, state: answered }, { id: 'other', where: 'x', icon: null, waitsForPlace: false, state: answered }] }],
  };
  assert.equal(RL.rowStateOf(f, { id: 'anon', machine: null }, 'en', f.outsideFacts), null);
  const rows = RL.outsideJsonOf(f, { listed: OUT_LISTED, remote: new Map([['anon', claimOf('anon', undefined)]]) });
  assert.deepEqual(rows.find((r) => r.id === 'anon'), { id: 'anon', machine: null, phases: null, state: null, lastCommit: null });
});

test('T-26 stateEntryOf is the change id, changeState\'s fields, then the action\'s script, root, branch and stages (null when it lists none)', () => {
  const act = impl('a', { detail: { phase: 2 } });
  const runFacts = runFactsOf({}, 'a', { onRoadmap: true });
  assert.deepEqual(CL.stateEntryOf(act, runFacts, { lang: 'pt-BR' }), { change: 'a', ...changeState(act, runFacts, { lang: 'pt-BR' }), script: 'devkit', root: '/w/a', branch: 'a', stages: STAGES });
  assert.deepEqual(Object.keys(CL.stateEntryOf(act, runFacts, { lang: 'en' })), ['change', 'state', 'reason', 'stage', 'stageTitle', 'phase', 'stageIcon', 'stateIcon', 'title', 'since', 'script', 'root', 'branch', 'stages']);
  assert.equal(CL.stateEntryOf(bareAgentAct('a'), runFacts, { lang: 'en' }).stages, null);
});

test('T-26 the state command\'s entry is stateEntryOf of the change\'s action and its run facts (stateEntries calls it)', () => {
  const t = stateRepo();
  for (const lang of ['en', 'pt-BR']) {
    const action = CL.nextAction(t.main, 'ph', { env: cleanEnv, lang, gh: OFFLINE, stages: true, stageResults: true });
    const runFacts = runFactsOf(CL.readRun(RL.runFilePath(t.main, 'default')), 'ph', { onRoadmap: true });
    assert.deepEqual(stateOfCmd(t.main, 'ph', lang, { whole: true }), CL.stateEntryOf(action, runFacts, { lang, stageResults: true }), lang);
  }
});

// Invariant (B1, change-state-stage-results D-4, layer change-loop.mjs#stateEntryOf, suite roadmap-board): the option appends the action's
// results after `stages`, or null when it has none; without the option the entry is today's, key for key.
test('stateEntryOf with the stageResults option appends the action\'s results after stages, or null when it has none, and adds no key without it', () => {
  const results = [{ id: 'open', title: 'Open', state: 'passed' }];
  const runFacts = runFactsOf({}, 'a', { onRoadmap: true });
  const withResults = { ...impl('a'), stageResults: results };
  const on = CL.stateEntryOf(withResults, runFacts, { lang: 'en', stageResults: true });
  assert.deepEqual(Object.keys(on).slice(-2), ['stages', 'stageResults']);
  assert.deepEqual(on.stageResults, results, 'the action\'s results');
  assert.equal(CL.stateEntryOf(impl('a'), runFacts, { lang: 'en', stageResults: true }).stageResults, null, 'an action with none');
  const off = CL.stateEntryOf(withResults, runFacts, { lang: 'en' });
  assert.equal(Object.hasOwn(off, 'stageResults'), false, 'without the option');
  assert.deepEqual(Object.keys(off), Object.keys(on).slice(0, -1));
});

// Invariant (B2): the JSON board's rows are unchanged, so its text holds no stage results.
test('the JSON board\'s text holds no stageResults', () => {
  assert.equal(JSON.stringify(printedBoard()).includes('stageResults'), false);
});

// Invariant (AC-18): the text board survives a change it cannot read. A change a named roadmap lists that is open only in a worktree
// whose branch is not its id cannot be read from the main checkout (collectFlow's FlowUsageError); `status` still prints every board, with
// that change a row of the "Outside the roadmap" block, and `status --board` (wheres: 'none') reads none of it. Layer:
// roadmap-loop.mjs#collectRoadmap through #main. Suite: roadmap-board.
const unreadableRepo = () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] d1'), named: { alpha: ROUND_ONE('[ ] a1') } });
  put(t.main, { 'openspec/changes/d1/.openspec.yaml': 'schema: devkit\n' });
  commitAll(t.main, 'open d1');
  return t;
};
const openOnOtherBranch = (t) => {
  const wt = t.addWt('a1', { branch: 'a1-proof' });
  put(wt, { 'openspec/changes/a1/.openspec.yaml': 'schema: devkit\n' });
  commitAll(wt, 'open a1');
  return wt;
};

test('AC-18 status prints every board with a change it cannot read as a row of "Outside the roadmap", exit 0, in English and pt-BR', () => {
  const t = unreadableRepo();
  openOnOtherBranch(t);
  for (const [lang, heading, row] of [['en', 'Outside the roadmap \\(the roadmap does not touch them\\)', 'not on the roadmap: '], ['pt-BR', 'Fora do roadmap \\(o roadmap não toca\\)', 'fora do roadmap: ']]) {
    const r = cmd(t.main, ['status', '--lang', lang]);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.match(r.stdout, new RegExp(`${heading}\\n(?: {2}.*\\n)*? {2}a1 +${row}`), r.stdout);
  }
  assert.equal(groupedIds(roadmapOf(board(t.main), 'default')).includes('a1'), false);
});

// The roadmap that lists the change files it stuck on its own board, with or without the catch (its existing rule for a folder on a branch
// with another name); every other board is the same as without the worktree.
test('AC-18 status --board prints the same boards with and without a worktree holding a change on a branch that is not its id, but for the stuck line of the roadmap that lists it (guard, passes before and after)', () => {
  const t = unreadableRepo();
  const before = board(t.main);
  openOnOtherBranch(t);
  const after = board(t.main);
  assert.deepEqual(roadmapOf(after, 'default'), roadmapOf(before, 'default'));
  assert.deepEqual([after.version, after.invalid, after.roadmaps.map((r) => r.name)], [before.version, before.invalid, before.roadmaps.map((r) => r.name)]);
  const [was, now] = [roadmapOf(before, 'alpha'), roadmapOf(after, 'alpha')];
  assert.deepEqual([was.groups.ready.map((x) => x.id), was.groups.stuck], [['a1'], []]);
  assert.deepEqual([now.groups.ready, now.groups.stuck.map((x) => [x.id, x.reason])], [[], [['a1', 'its folder is on a branch with another name']]]);
  const rest = (r) => ({ ...r, groups: { ...r.groups, ready: [], stuck: [] } });
  assert.deepEqual(rest(now), rest(was));
});

// The other side of the catch (D-15, one test per guard): the `heldBy` loop survives only LoopUsageError and FlowUsageError, so any other
// error of `nextAction` still stops `status`. The default roadmap has no open line (d1 is not open) and the only unfinished change, a1, is
// listed by `alpha`, so that loop is the only caller of `nextAction`. A guard of the code as task 5.7 left it: it passes on the tree.
test('AC-18 status stops with an error of nextAction that is neither LoopUsageError nor FlowUsageError in the heldBy loop (guard, passes on the tree)', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] d1'), named: { alpha: ROUND_ONE('[ ] a1') } });
  put(t.main, { 'openspec/changes/a1/.openspec.yaml': 'schema: devkit\n' });
  commitAll(t.main, 'open a1');
  let calls = 0;
  const openspec = () => { calls += 1; throw new TypeError('injected openspec failure'); };
  const r = cmd(t.main, ['status', '--lang', 'en'], { openspec });
  assert.ok(calls > 0, 'the injected openspec was never called');
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).error, 'injected openspec failure', r.stdout);
});

// ---------------------------------------------------------------- an own line whose next step cannot be read (board-survives-unreadable-line)

// Invariant: an open line of the roadmap whose next action throws a LoopUsageError or a FlowUsageError does not stop the read: it fills its place,
// is filed blocked (text) and in `stuck` (JSON) with the reason `roadmap-blocked` gives for `unreadable`, carrying the error text, and no other line or board changes; any
// other error still stops the command. Layer: roadmap-loop.mjs#collectRoadmap, #entriesOf and #boardPlaces, through #main for the commands. Suite: roadmap-board.
const UNREAD = 'injected loop failure';
// The default roadmap holds a (open, readable), x (open) and r (ready, no folder); alpha holds a1.
const unreadLinesRepo = (xSchema = 'devkit') => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] a', '[ ] x', '[ ] r'), named: { alpha: ROUND_ONE('[ ] a1') } });
  put(t.main, { 'openspec/changes/a/.openspec.yaml': 'schema: devkit\n', 'openspec/changes/x/.openspec.yaml': `schema: ${xSchema}\n` });
  commitAll(t.main, 'open a and x');
  return t;
};
const reasonOf = (lang, error) => render(lang, 'roadmap-blocked', { id: 'x', why: 'unreadable', error });
const stuckOf = (b, name = 'default') => roadmapOf(b, name).groups.stuck;
const timesGrouped = (r, id) => groupedIds(r).filter((x) => x === id).length;
// The error the second example's fixture raises: `x` says a script nobody has a flow for, so collectFlow throws a FlowUsageError in the own read.
const flowFailure = (t) => {
  try { CL.nextAction(t.main, 'x', { env: cleanEnvLoop, lang: 'en' }); } catch (e) { return e; }
  return null;
};

test('unreadable-line AC-1 status --board survives a LoopUsageError of an own line, in en and pt-BR', () => {
  const t = unreadLinesRepo();
  for (const lang of ['en', 'pt-BR']) {
    const openspec = openspecFailingFor(t.main, 'x', new CL.LoopUsageError(UNREAD));
    const r = cmd(t.main, ['status', '--board', '--lang', lang], { openspec });
    assert.ok(openspec.calls > 0, 'the injected openspec was never called for x');
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const b = JSON.parse(r.stdout);
    assert.deepEqual(b.roadmaps.map((x) => x.name), ['default', 'alpha']);
    assert.deepEqual(stuckOf(b), [{ id: 'x', reason: reasonOf(lang, UNREAD) }], lang);
    assert.equal(timesGrouped(roadmapOf(b, 'default'), 'x'), 1, 'x is in no other group');
  }
});

test('unreadable-line AC-2 status --board survives a FlowUsageError of an own line whose script cannot be read here', () => {
  const t = unreadLinesRepo('no-such-schema');
  const e = flowFailure(t);
  assert.ok(e instanceof FlowUsageError, `precondition: nextAction of x throws a FlowUsageError, got ${e}`);
  const r = cmd(t.main, ['status', '--board', '--lang', 'en']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const b = JSON.parse(r.stdout);
  assert.deepEqual(b.roadmaps.map((x) => x.name), ['default', 'alpha']);
  assert.deepEqual(stuckOf(b), [{ id: 'x', reason: reasonOf('en', e.message) }]);
  assert.equal(timesGrouped(roadmapOf(b, 'default'), 'x'), 1);
});

test('unreadable-line AC-3 status lists a line with a LoopUsageError in the blocked block, in en and pt-BR', () => {
  const t = unreadLinesRepo();
  for (const [lang, heading] of [['en', 'Blocked'], ['pt-BR', 'Travadas']]) {
    const openspec = openspecFailingFor(t.main, 'x', new CL.LoopUsageError(UNREAD));
    const r = cmd(t.main, ['status', '--lang', lang], { openspec });
    assert.ok(openspec.calls > 0, 'the injected openspec was never called for x');
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const lines = r.stdout.split('\n');
    const at = lines.indexOf(heading);
    assert.ok(at >= 0, r.stdout);
    const block = lines.slice(at + 1, lines.findIndex((l, i) => i > at && !l.startsWith('  ')));
    assert.ok(block.some((l) => l.startsWith('  x ') && l.endsWith(reasonOf(lang, UNREAD))), r.stdout);
    assert.ok(lines.some((l) => (lang === 'en' ? /^Roadmap: 2 open of / : /^Roadmap: 2 abertas de /).test(l)), `the count line counts a and x as open: ${r.stdout}`);
  }
});

test('unreadable-line AC-3 status lists a line with a FlowUsageError in the blocked block', () => {
  const t = unreadLinesRepo('no-such-schema');
  const e = flowFailure(t);
  assert.ok(e instanceof FlowUsageError, `precondition: ${e}`);
  const r = cmd(t.main, ['status', '--lang', 'en']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const lines = r.stdout.split('\n');
  const at = lines.indexOf('Blocked');
  assert.ok(at >= 0, r.stdout);
  assert.ok(lines.slice(at + 1).some((l) => l.startsWith('  x ') && l.endsWith(reasonOf('en', e.message))), r.stdout);
});

test('unreadable-line AC-4 status --board stops with another error of an own line\'s next action', () => {
  const t = unreadLinesRepo();
  const openspec = openspecFailingFor(t.main, 'x', new TypeError('injected openspec failure'));
  const r = cmd(t.main, ['status', '--board', '--lang', 'en'], { openspec });
  assert.ok(openspec.calls > 0, 'the injected openspec was never called for x');
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).error, 'injected openspec failure', r.stdout);
});

test('unreadable-line AC-4 status stops with another error of an own line\'s next action', () => {
  const t = unreadLinesRepo();
  const openspec = openspecFailingFor(t.main, 'x', new TypeError('injected openspec failure'));
  const r = cmd(t.main, ['status', '--lang', 'en'], { openspec });
  assert.ok(openspec.calls > 0, 'the injected openspec was never called for x');
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).error, 'injected openspec failure', r.stdout);
});

test('unreadable-line AC-6 status --board prints every other board and line as with the line readable', () => {
  const t = unreadLinesRepo();
  const without = board(t.main);
  const openspec = openspecFailingFor(t.main, 'x', new CL.LoopUsageError(UNREAD));
  const r = cmd(t.main, ['status', '--board', '--lang', 'en'], { openspec });
  assert.ok(openspec.calls > 0, 'the injected openspec was never called for x');
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const withIt = JSON.parse(r.stdout);
  assert.deepEqual(roadmapOf(withIt, 'alpha'), roadmapOf(without, 'alpha'));
  const rest = (b) => {
    const d = roadmapOf(b, 'default');
    return { ...d, groups: { ...d.groups, inProgress: d.groups.inProgress.filter((x) => x.id !== 'x'), stuck: d.groups.stuck.filter((x) => x.id !== 'x') } };
  };
  assert.deepEqual(rest(withIt), rest(without));
  assert.deepEqual([withIt.version, withIt.invalid], [without.version, without.invalid]);
  assert.deepEqual([roadmapOf(without, 'default').groups.inProgress.map((x) => x.id), stuckOf(without)], [['a', 'x'], []]);
  assert.deepEqual([roadmapOf(withIt, 'default').groups.inProgress.map((x) => x.id), stuckOf(withIt).map((x) => x.id)], [['a'], ['x']]);
});

// The pure facts of an own line that failed: x open with no action, recorded in `unreadable`.
const UNREAD_LINES = ['[ ] x', '[ ] r'];
const unreadWorld = (over = {}) => world({ lines: UNREAD_LINES, openExtra: ['x'], unreadable: { x: 'boom' }, ...over });

test('unreadable-line AC-1 boardPlaces files a recorded unreadable line in blocked and stuck, its row tagged when machines show and its reason not', () => {
  const p = placeOf(unreadWorld(), 'x');
  const reason = reasonOf('en', 'boom');
  assert.deepEqual([p.block, p.group, p.reason, p.text], ['blocked', 'stuck', reason, reason]);
  const m = { ...machinesWorld(), unreadable: { aaa: 'boom' }, actions: {} };
  const tagged = placeOf(m, 'aaa');
  assert.deepEqual([tagged.block, tagged.group], ['blocked', 'stuck']);
  assert.ok(tagged.text.endsWith(' · mac'), tagged.text);
  assert.equal(tagged.reason, render('en', 'roadmap-blocked', { id: 'aaa', why: 'unreadable', error: 'boom' }));
});

// Invariant (merge-unreadable-messages AC-1 to AC-3): an own line that cannot be read is shown by `roadmap-blocked` with the reason `unreadable`, the
// sentence a run that is not conducted prints for it, on the board and in the conducted call's `lines`; the table holds no message of its own for that line, and
// `blocked-why.unreadable` reads as before. Layer: change-loop.mjs#MESSAGES and #render, as roadmap-loop.mjs#boardPlaces and #conductCmd call them. Suite: roadmap-board.
test('merge-unreadable AC-1 an unreadable line has no message of its own, the blocked reason reads as before and the blocked sentence carries it, in en and pt-BR', () => {
  for (const lang of ['en', 'pt-BR']) assert.equal(Object.hasOwn(CL.MESSAGES[lang], 'line.unreadable'), false, lang);
  assert.deepEqual([CL.MESSAGES.en['blocked-why.unreadable'], CL.MESSAGES['pt-BR']['blocked-why.unreadable']], ['the change cannot be read ({error})', 'não foi possível ler a change ({error})']);
  assert.equal(reasonOf('en', 'boom'), 'x stopped: the change cannot be read (boom). The changes after it wait.');
  assert.equal(reasonOf('pt-BR', 'boom'), 'x parou: não foi possível ler a change (boom). As que dependem dela esperam.');
});

test('unreadable-line AC-5 decideRoadmap gives a recorded unreadable line its place, no action and one blocked line', () => {
  const f = { ...unreadWorld(), places: 1 };
  const d = RL.decideRoadmap(f);
  assert.deepEqual([d.actions, d.open], [[], ['x']]);
  const blocked = say('roadmap-blocked', { id: 'x', why: 'unreadable', error: 'boom' });
  assert.equal(d.lines.filter((l) => l === blocked).length, 1, JSON.stringify(d.lines));
  const again = RL.decideRoadmap({ ...f, announced: d.state.announced });
  assert.equal(again.lines.includes(blocked), false, JSON.stringify(again.lines));
});

test('unreadable-line guard: an open line with no action that the read did not record still throws', () => {
  const f = world({ lines: ['[ ] x'], openExtra: ['x'] });
  assert.throws(() => RL.boardPlaces(f), (e) => e instanceof CL.LoopUsageError && /has no action/.test(e.message));
  assert.throws(() => RL.decideRoadmap(f), (e) => e instanceof CL.LoopUsageError && /has no action/.test(e.message));
});

test('unreadable-line guard: a line in flight that the board could not read stays under way', () => {
  const f = unreadWorld({ openExtra: [], inflight: { x: { kind: 'agent', stage: 'proposal', at: AT } } });
  const g = jsonOf(f, UNREAD_LINES).groups;
  assert.deepEqual(g.inProgress, [{ id: 'x', machine: null, phases: null, state: null }]);
  assert.deepEqual(g.stuck, []);
});

test('unreadable-line guard: collectRoadmap adds unreadable only when an own line failed', () => {
  const t = unreadLinesRepo();
  const collect = (openspec) => RL.collectRoadmap(t.main, { env: cleanEnvLoop, gh: OFFLINE, load: 10, ...(openspec ? { openspec } : {}) });
  const ok = collect();
  assert.equal('unreadable' in ok, false);
  const openspec = openspecFailingFor(t.main, 'x', new CL.LoopUsageError(UNREAD));
  const bad = collect(openspec);
  assert.ok(openspec.calls > 0, 'the injected openspec was never called for x');
  assert.deepEqual(bad.unreadable, { x: UNREAD });
  assert.equal('x' in bad.actions, false);
  const keys = (f) => Object.keys(f).sort();
  assert.deepEqual(keys(bad).filter((k) => !keys(ok).includes(k)), ['unreadable']);
  assert.deepEqual(keys(ok).filter((k) => !keys(bad).includes(k)), []);
});

const REPO = join(HERE, '..', '..', '..');
const repoText = (...parts) => readFileSync(join(REPO, ...parts), 'utf8');

test('T-21 the config\'s ADRs line has the coordination-panels entry, amending 0017, followed by the entries of the changes numbered after it', () => {
  const line = repoText('openspec', 'config.yaml').split('\n').find((l) => l.trim().startsWith('ADRs:'));
  assert.match(line, /; ADR 0042 the panels read the change state, a JSON board of every roadmap and the files of the change shown and of the session's own change, amends 0017; ADR 0043 /, line.slice(-700));
});

test('T-21 ADR 0017\'s header is amended by the coordination-panels record, after its other Amended by lines and before the helper-conductor one', () => {
  const header = repoText('docs', 'adr', '0017-a-change-state-is-derived-in-one-place.md').split('\n').slice(0, 12);
  const amended = header.filter((l) => l.startsWith('- Amended by '));
  const at = amended.indexOf('- Amended by ADR 0042 (0042-coordination-panels.md)');
  assert.ok(at >= 2, `the earlier Amended by lines stay\n${amended.join('\n')}`);
  assert.equal(amended[at + 1], '- Amended by ADR 0044 (0044-helper-conductor.md)', amended.join('\n'));
  // A line below them is a later record's: numbered above 0044, or still carrying its slug.
  for (const line of amended.slice(at + 2)) assert.ok((/^- Amended by ADR (\d{4}) /.exec(line)?.[1] ?? '9999') > '0044', line);
});

// ---------------------------------------------------------------- T-27: the time of a state on the board (change-state-time D-5; AC-4, AC-7)
// Invariant: an in-progress row's `state` is the state command's entry, so it carries `since` (the run-file record's time, null with none);
// a row open on another machine keeps `state: null` when its machine's answer carries none; the text board reads no time, so it prints the same words with every record's `at`
// removed. Layer: `status --board` through roadmap-loop.mjs#main beside change-loop.mjs#main `state --change`, `boardJsonOf` and `boardOf`
// (pure, on the worlds above). Suite: roadmap-board.

test('T-27 an in-progress row of a world whose run file holds an in-flight entry with at carries state.since equal to it, as state --change prints', () => {
  const t = recordRepo({ own: { inflight: { a: { kind: 'agent', stage: 'proposal', at: AT } } } });
  for (const lang of ['en', 'pt-BR']) {
    const row = alphaRowOfA(t.main, lang);
    assert.equal(row.since, AT, lang);
    assert.deepEqual(row, stateOfCmd(t.main, 'a', lang), lang);
  }
});

test('T-27 an in-progress row with no record carries since null', () => {
  const t = recordRepo();
  assert.equal(alphaRowOfA(t.main, 'en').since, null);
});

test('T-27 a row open on another machine keeps state null, and the row of this machine carries since', () => {
  const rows = jsonOf(machinesWorld(), MACHINE_LINES).groups.inProgress;
  assert.deepEqual(rows.filter((r) => r.machine !== null).map((r) => [r.id, r.state]), [['bbb', null], ['ccc', null]]);
  const mine = rows.find((r) => r.id === 'aaa');
  assert.equal(Object.hasOwn(mine.state, 'since'), true);
  assert.equal(mine.state.since, null);
});

const recordless = (record) => (record && typeof record === 'object' ? Object.fromEntries(Object.entries(record).filter(([k]) => k !== 'at')) : record);
const mapless = (map) => (map && typeof map === 'object' ? Object.fromEntries(Object.entries(map).map(([id, record]) => [id, recordless(record)])) : map);
const withoutAt = (f) => {
  const strip = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ['inflight', 'declared', 'holds', 'ownerWaits'].includes(k) ? mapless(v) : v]));
  return { ...strip(f), ...(f.run ? { run: strip(f.run) } : {}) };
};
const inflightWorld = (lang = 'en') => facts({
  lang, lines: ['[ ] a', '[ ] b', '[ ] c'], places: 3,
  actions: { a: impl('a') }, inflight: { a: { kind: 'agent', stage: 'implementation', at: AT }, c: { kind: 'wait', what: 'merge', at: AT } },
  declared: { b: { state: 'blocked', why: 'held', params: {}, at: AT } },
});
for (const [name, make] of [['plain', plainWorld], ['conducted', conductedWorld], ['in-flight', inflightWorld]]) {
  test(`T-27 ${name}: the text board of the world with every record's at equals the text of the world with every at removed`, () => {
    const f = make('en');
    const bare = withoutAt(f);
    assert.equal(RL.boardOf(f), RL.boardOf(bare));
  });
}

test('T-21 the guide names status --board and its JSON board (guard of task 1.4\'s sentence)', () => {
  assert.match(repoText('docs', 'openspec-flow.md'), /`roadmap-loop\.mjs status --board --lang <l>` prints the same board of every roadmap as one JSON, `\{"version": 1, "roadmaps": \[\.\.\.\], "invalid": \[\.\.\.\], "outside": \[\.\.\.\]\}`/);
});

// ---------------------------------------------------------------- outside: the changes no roadmap lists (board-change-outside-roadmaps)

// Invariant: the JSON board lists, once, every change that is unfinished in this clone, or open on another machine through its claim on `origin`,
// and that no roadmap lists, as `outside`, each row with the keys of an in-progress row (`id`, `machine`, `phases`, `state`); it changes no text
// line and no roadmap's groups, and an unfinished change whose next step cannot be read keeps its row with no state. Layer:
// roadmap-loop.mjs#collectRoadmap, #boardPlaces, #outsideJsonOf (pure) and `status --board` through #main. Suite: roadmap-board.
const OUT_LISTED = new Set(['a', 'b', 'u', 'r', 'w', 'x', 't', 'p', 'd1', 'd2', 'k']);
const outsideFactsOf = (id, { phases = 2 } = {}) => ({ actions: { [id]: impl(id) }, stateFacts: { [id]: runFactsOf({}, id, { onRoadmap: true }) }, phases: { [id]: phases } });
const outsideEntry = (id, lang = 'en') => CL.stateEntryOf(impl(id), runFactsOf({}, id, { onRoadmap: true }), { lang });
const claimOf = (id, machine, placed = true) => ({ id, machine, places: null, placed });
const noRemote = new Map();
// A repository whose default roadmap lists ph and alpha a1; the unlisted `loose` is added by `addLoose`.
const outsideRepo = (named = { alpha: ROUND_ONE('[ ] a1') }) => boardRepo('plain', { text: ROUND_ONE('[ ] ph'), named });
const addLoose = (t, id = 'loose', { tasks = true, schema = 'devkit' } = {}) => {
  const c0 = git(t.main, 'rev-parse', 'HEAD');
  const head = (stage) => `<!-- devkit-stage ${stage} result=passed attempt=1 commit=${c0} -->\n`;
  put(t.main, {
    [`openspec/changes/${id}/.openspec.yaml`]: `schema: ${schema}\n`,
    [`openspec/changes/${id}/requirements.md`]: `${head('requirements')}# requirements\n`,
    [`openspec/changes/${id}/decisions.md`]: `${head('decisions')}# decisions\n`,
    ...(tasks ? { [`openspec/changes/${id}/tasks.md`]: '# Tasks\n\n## 1. One\n\n- [ ] 1.1 a\n\n## 2. Two\n\n- [ ] 2.1 b\n\n## 3. Three\n\n- [ ] 3.1 c\n' } : {}),
  });
  commitAll(t.main, `open ${id}`);
};
// The day of the commit this clone's ref of `origin/<id>` holds.
const dayOfRef = (root, id) => BR.commitDayOf(git(root, 'cat-file', '-p', `refs/remotes/origin/${id}`));
const looseRow = { id: 'loose', machine: null, phases: null, state: null, lastCommit: null };
// A clone of the repository's origin where another machine opens the given changes, as T-12 does.
const openOnAvell = (t, ids) => {
  const dir = tmpFolder('devkit-roadmap-board-outside-');
  git(dir, 'clone', '-q', t.originDir, join(dir, 'clone'));
  const other = realpathSync(join(dir, 'clone'));
  mkdirSync(join(other, 'openspec', 'changes', 'archive'), { recursive: true });
  const open = (id) => openChange(other, id, { script: 'devkit', why: 'doubt', request: `Do ${id}\n`, lang: 'en', env: cleanEnvLoop, machine: 'avell' });
  ids.forEach(open);
  return open;
};

test('outside O-1 status --board lists an unlisted change with its phases and the state command\'s entry', () => {
  const t = outsideRepo();
  addLoose(t);
  for (const lang of ['en', 'pt-BR']) {
    assert.deepEqual(board(t.main, lang).outside, [{ id: 'loose', machine: null, phases: 3, state: stateOfCmd(t.main, 'loose', lang), lastCommit: null }], lang);
  }
});

test('outside O-2 outsideJsonOf gives an unlisted change its phases and state entry', () => {
  const f = { ...plainWorld(), outsideFacts: outsideFactsOf('off') };
  assert.deepEqual(RL.outsideJsonOf(f, { listed: OUT_LISTED, remote: noRemote }), [{ id: 'off', machine: null, phases: 2, state: outsideEntry('off'), lastCommit: null }]);
  const pt = { ...plainWorld('pt-BR'), outsideFacts: outsideFactsOf('off') };
  assert.deepEqual(RL.outsideJsonOf(pt, { listed: OUT_LISTED, remote: noRemote }), [{ id: 'off', machine: null, phases: 2, state: outsideEntry('off', 'pt-BR'), lastCommit: null }]);
});

test('outside O-2 outsideJsonOf gives a change whose facts are missing phases and state null', () => {
  assert.deepEqual(RL.outsideJsonOf(plainWorld(), { listed: OUT_LISTED, remote: noRemote }), [{ id: 'off', machine: null, phases: null, state: null, lastCommit: null }]);
  const noFacts = { ...plainWorld(), outsideFacts: { actions: { off: impl('off') }, stateFacts: {}, phases: {} } };
  assert.equal(RL.outsideJsonOf(noFacts, { listed: OUT_LISTED, remote: noRemote })[0].state, null, 'an action with no facts');
  const noAction = { ...plainWorld(), outsideFacts: { actions: {}, stateFacts: { off: runFactsOf({}, 'off', { onRoadmap: true }) }, phases: {} } };
  assert.equal(RL.outsideJsonOf(noAction, { listed: OUT_LISTED, remote: noRemote })[0].state, null, 'facts with no action');
});

test('outside O-3 status --board prints outside [] when every unfinished change is listed', () => {
  const t = outsideRepo();
  put(t.main, { 'openspec/changes/ph/.openspec.yaml': 'schema: devkit\n' });
  commitAll(t.main, 'open ph');
  assert.deepEqual(board(t.main).outside, []);
});

test('outside O-4 status --board lists an unlisted change open only on avell with its machine, after this clone\'s rows', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] aaa') });
  addLoose(t);
  openOnAvell(t, ['aaa', 'zzz']);
  git(t.main, 'fetch', '-q', 'origin');
  const b = board(t.main);
  assert.deepEqual(b.outside, [{ id: 'loose', machine: null, phases: 3, state: stateOfCmd(t.main, 'loose'), lastCommit: null }, { id: 'zzz', machine: 'avell', phases: null, state: null, lastCommit: dayOfRef(t.main, 'zzz') }]);
  assert.deepEqual(roadmapOf(b, 'default').groups.inProgress, [{ id: 'aaa', machine: 'avell', phases: null, state: null }]);
});

test('outside O-5 outsideJsonOf gives a claim with no machine machine null and leaves out a claim read with placed null', () => {
  const remote = new Map([
    ['zzz', claimOf('zzz', undefined, false)], ['unread', { id: 'unread', machine: 'avell', places: null, placed: null }], ['yes', claimOf('yes', 'avell')],
  ]);
  const f = { ...plainWorld(), outsideFacts: outsideFactsOf('off') };
  assert.deepEqual(RL.outsideJsonOf(f, { listed: OUT_LISTED, remote }), [
    { id: 'off', machine: null, phases: 2, state: outsideEntry('off'), lastCommit: null }, { id: 'yes', machine: 'avell', phases: null, state: null, lastCommit: null }, { id: 'zzz', machine: null, phases: null, state: null, lastCommit: null },
  ]);
});

test('outside O-5 outsideJsonOf leaves out a claim of an unfinished change of this clone, its row coming from this clone', () => {
  const f = { ...plainWorld(), unfinished: [{ id: 'off', where: 'Proposal' }, { id: 'other', where: 'x' }] };
  const remote = new Map([['off', claimOf('off', 'avell')], ['other', claimOf('other', 'avell')], ['far', claimOf('far', 'avell')]]);
  assert.deepEqual(RL.outsideJsonOf(f, { listed: OUT_LISTED, remote }).map((r) => [r.id, r.machine]), [['off', null], ['other', null], ['far', 'avell']]);
});

test('outside O-6 status --board leaves out an unlisted branch not fetched here and asks GitHub nothing for it', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] aaa') });
  const open = openOnAvell(t, ['zzz']);
  git(t.main, 'fetch', '-q', 'origin');
  open('yyy'); // its ref on origin is not current in this clone
  const calls = [];
  const gh = (args, ...rest) => { calls.push(args.join(' ')); return OFFLINE(args, ...rest); };
  const r = cmd(t.main, ['status', '--board', '--lang', 'en'], { gh });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(JSON.parse(r.stdout).outside.map((x) => x.id), ['zzz']);
  assert.deepEqual(calls.filter((c) => c.includes('yyy')), []);
});

test('outside O-7 status --board leaves a change alpha lists out of outside', () => {
  const t = heldRepo();
  addLoose(t);
  const b = board(t.main);
  assert.deepEqual(groupedIds(roadmapOf(b, 'alpha')), ['a1']);
  assert.deepEqual(b.outside.map((r) => r.id), ['loose']);
});

test('outside O-8 outsideJsonOf leaves out an id the listed set holds', () => {
  const f = { ...plainWorld(), outsideFacts: outsideFactsOf('off') };
  assert.deepEqual(RL.outsideJsonOf(f, { listed: new Set([...OUT_LISTED, 'off']), remote: noRemote }), []);
  const remote = new Map([['zzz', claimOf('zzz', 'avell')]]);
  assert.deepEqual(RL.outsideJsonOf(f, { listed: new Set([...OUT_LISTED, 'off', 'zzz']), remote }), []);
});

test('outside O-9 status --board leaves a ticked line whose change is unfinished out of outside, the text board filing it outside', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[x] tk') });
  put(t.main, { 'openspec/changes/tk/.openspec.yaml': 'schema: devkit\n' });
  commitAll(t.main, 'open tk');
  const text = cmd(t.main, ['status', '--lang', 'en']);
  assert.equal(text.code, 0, text.stdout + text.stderr);
  assert.match(text.stdout, /Outside the roadmap \(the roadmap does not touch them\)\n(?: {2}.*\n)* {2}tk +ticked on the roadmap but not archived/);
  assert.deepEqual(board(t.main).outside, []);
});

test('outside O-10 outsideJsonOf leaves out the ticked, previous-script and archived-unticked lines of the plain world', () => {
  const f = plainWorld();
  const ids = (listed) => RL.outsideJsonOf(f, { listed, remote: noRemote }).map((r) => r.id);
  assert.deepEqual(ids(OUT_LISTED), ['off']);
  assert.deepEqual(ids(new Set()), ['off'], 't, p and d2 are left out by the place, not by the listed set');
  for (const id of ['t', 'p', 'd2']) assert.equal(placeOf(f, id).block, 'outside', id);
});

test('outside O-11 status --board survives a LoopUsageError of an unlisted change: exit 0, its row with state null, every board as with it readable', () => {
  const t = outsideRepo();
  addLoose(t);
  const readable = board(t.main);
  const openspec = openspecFailingFor(t.main, 'loose', new CL.LoopUsageError(UNREAD));
  const r = cmd(t.main, ['status', '--board', '--lang', 'en'], { openspec });
  assert.ok(openspec.calls > 0, 'the injected openspec was never called for loose');
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const b = JSON.parse(r.stdout);
  assert.deepEqual(b.outside, [looseRow]);
  assert.deepEqual([b.version, b.roadmaps, b.invalid], [readable.version, readable.roadmaps, readable.invalid]);
});

test('outside O-12 status --board survives a FlowUsageError of an unlisted change', () => {
  const t = outsideRepo();
  const without = board(t.main);
  addLoose(t, 'loose', { tasks: false, schema: 'no-such-schema' });
  const e = (() => { try { CL.nextAction(t.main, 'loose', { env: cleanEnvLoop, lang: 'en' }); } catch (x) { return x; } return null; })();
  assert.ok(e instanceof FlowUsageError, `precondition: nextAction of loose throws a FlowUsageError, got ${e}`);
  const r = cmd(t.main, ['status', '--board', '--lang', 'en']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const b = JSON.parse(r.stdout);
  assert.deepEqual(b.outside, [looseRow]);
  assert.deepEqual([b.version, b.roadmaps, b.invalid], [without.version, without.roadmaps, without.invalid]);
});

test('outside O-13 outsideJsonOf gives an unlisted change on the previous script state null', () => {
  const f = { ...plainWorld(), outsideFacts: { actions: {}, stateFacts: {}, phases: {} } };
  assert.deepEqual(RL.outsideJsonOf(f, { listed: OUT_LISTED, remote: noRemote }), [{ id: 'off', machine: null, phases: null, state: null, lastCommit: null }]);
});

test('outside O-14 status --board stops with another error of an unlisted change\'s next action', () => {
  const t = outsideRepo();
  addLoose(t);
  const openspec = openspecFailingFor(t.main, 'loose', new TypeError('injected openspec failure'));
  const r = cmd(t.main, ['status', '--board', '--lang', 'en'], { openspec });
  assert.ok(openspec.calls > 0, 'the injected openspec was never called for loose');
  assert.equal(r.code, 3, r.stdout + r.stderr);
  assert.equal(JSON.parse(r.stdout).error, 'injected openspec failure', r.stdout);
});

for (const lang of ['en', 'pt-BR']) {
  test(`outside O-15 (${lang}) boardOf prints the same text with and without outsideFacts`, () => {
    const f = plainWorld(lang);
    assert.equal(RL.boardOf({ ...f, outsideFacts: outsideFactsOf('off') }), RL.boardOf(f));
  });
}

test('outside O-15 boardPlaces flags only the place of a change no named roadmap holds, and files every place as before', () => {
  const f = heldWorld();
  assert.equal(placeOf(f, 'loose').unlisted, true);
  assert.equal(placeOf(f, 'loose').block, 'outside');
  for (const id of ['d1', 'a-own', 'a-run', 'a-blk']) assert.equal(Object.hasOwn(placeOf(f, id), 'unlisted'), false, id);
  const plain = plainWorld();
  for (const p of RL.boardPlaces(plain)) assert.equal(Object.hasOwn(p, 'unlisted'), p.id === 'off', p.id);
  const { unlisted, ...rest } = placeOf(plain, 'off');
  assert.deepEqual(rest, { id: 'off', block: 'outside', group: null, text: 'not on the roadmap: Proposal' });
});

test('outside O-16 collectRoadmap without outside returns the facts of today and no outsideFacts key', () => {
  const t = outsideRepo();
  addLoose(t);
  const read = (over) => RL.collectRoadmap(t.main, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, wheres: 'board', readFlying: true, ...over });
  const plainFacts = read({});
  assert.equal(Object.hasOwn(plainFacts, 'outsideFacts'), false);
  assert.deepEqual(read({ outside: false }), plainFacts);
});

test('outside O-16 collectRoadmap with outside adds outsideFacts, the actions, run facts and phases of the unlisted changes, and nothing else', () => {
  const t = outsideRepo();
  addLoose(t);
  const read = (over) => RL.collectRoadmap(t.main, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, wheres: 'board', readFlying: true, ...over });
  const { outsideFacts, ...rest } = read({ outside: true });
  assert.deepEqual(rest, read({}));
  assert.deepEqual(Object.keys(outsideFacts).sort(), ['actions', 'phases', 'stateFacts']);
  assert.deepEqual(Object.keys(outsideFacts.actions), ['loose']);
  assert.deepEqual(Object.keys(outsideFacts.stateFacts), ['loose']);
  assert.deepEqual(outsideFacts.phases, { loose: 3 });
});

test('outside O-17 every roadmap\'s groups are the same with and without an unlisted change', () => {
  const t = heldRepo();
  const without = board(t.main);
  addLoose(t);
  const withIt = board(t.main);
  assert.deepEqual(withIt.roadmaps, without.roadmaps);
  assert.deepEqual(without.outside, []);
  assert.deepEqual(withIt.outside.map((r) => r.id), ['loose']);
});

test('change-state-other-machine AC-2 AC-3 outsideJsonOf takes each row\'s state by rowStateOf: a far row from its machine\'s answer, a far row with no answer or no machine null, an own row its outsideFacts entry', () => {
  const answered = { ...outsideEntry('far'), root: '/x/far', stageResults: stageResultsOf };
  const f = {
    ...plainWorld(), outsideFacts: outsideFactsOf('off'),
    machines: [{ name: 'avell', host: 'avell', folder: '/r', places: 2, answered: true, changes: [{ id: 'far', where: 'x', icon: null, waitsForPlace: false, state: answered }] }],
  };
  const remote = new Map([['far', claimOf('far', 'avell')], ['quiet', claimOf('quiet', 'avell')], ['anon', claimOf('anon', undefined)]]);
  const rows = Object.fromEntries(RL.outsideJsonOf(f, { listed: OUT_LISTED, remote }).map((r) => [r.id, r]));
  assert.deepEqual(rows.far.state, { ...outsideEntry('far'), root: null });
  assert.equal(rows.quiet.state, null, 'avell does not list quiet');
  assert.equal(rows.anon.state, null, 'a claim with no machine name');
  assert.deepEqual(rows.off.state, outsideEntry('off'), 'an own row keeps its outsideFacts entry');
});

// ---------------------------------------------------------------- outside lines: the roadmap lines the text board files outside (board-roadmap-lines-outside-block)

// Invariant: every roadmap's JSON board, named ones included, lists in file order its lines of the classes `ticked`, `archived-unticked` and
// `previous`, each `{ id, kind, text }` with the words the text board prints under "Outside the roadmap" for that class, and nothing else;
// `[]` with none. Layer: roadmap-loop.mjs#boardJsonOf (pure, on the worlds) and `status --board` through #main (on `boardRepo`).
// Suite: roadmap-board.
const outsideRow = (lang, id, kind, key) => ({ id, kind, text: render(lang, key) });
const tickedRow = (lang, id) => outsideRow(lang, id, 'ticked', 'outside.ticked');
const previousRow = (lang, id) => outsideRow(lang, id, 'previous', 'outside.previous');
const untickedRow = (lang, id) => outsideRow(lang, id, 'archived-unticked', 'outside.unticked');
// The words after each id on its row under the text board's outside heading.
const outsideWords = (text, lang) => {
  const lines = text.split('\n');
  const from = lines.indexOf(render(lang, 'status-outside'));
  assert.ok(from >= 0, `no outside block in:\n${text}`);
  const words = {};
  for (const line of lines.slice(from + 1)) {
    const m = /^ {2}(\S+) {2,}(.*)$/.exec(line);
    if (!m) break;
    words[m[1]] = m[2];
  }
  return words;
};

for (const lang of ['en', 'pt-BR']) {
  test(`outside lines L-1 (${lang}) boardJsonOf lists t, p and d2 of the plain world with their kinds and the words of their text rows`, () => {
    const rows = jsonOf(plainWorld(lang), PLAIN_LINES).outsideLines;
    assert.deepEqual(rows, [tickedRow(lang, 't'), previousRow(lang, 'p'), untickedRow(lang, 'd2')]);
    const words = outsideWords(RL.boardOf(plainWorld(lang)), lang);
    for (const { id, text } of rows) assert.equal(words[id], text, id);
  });
}

test('outside lines L-2 an archived-unticked line is in outsideLines and still in groups.archived', () => {
  const b = jsonOf(archivedWorld(), ARCHIVED_LINES);
  assert.deepEqual(b.outsideLines, [untickedRow('en', 'a2')]);
  assert.ok(b.groups.archived.includes('a2'));
});

test('outside lines L-3 a roadmap with none of the three kinds has outsideLines [] (conducted and machines worlds)', () => {
  assert.deepEqual(jsonOf(conductedWorld(), CONDUCTED_LINES).outsideLines, []);
  assert.deepEqual(jsonOf(machinesWorld(), MACHINE_LINES).outsideLines, []);
});

test('outside lines L-4 the train\'s line of a conducted run adds no outside row: the ticked line once, with its outside words', () => {
  const f = { ...plainWorld(), run: conductedRun({ ownerWaits: { '@train': ownerLine('merge') } }) };
  const rows = jsonOf(f, PLAIN_LINES).outsideLines;
  assert.deepEqual(rows.filter((r) => r.id === 't'), [tickedRow('en', 't')]);
});

for (const lang of ['en', 'pt-BR']) {
  test(`outside lines L-5 (${lang}) status --board lists a ticked, an archived-unticked and a previous-script line with the words of status`, () => {
    const t = boardRepo('plain', {
      text: ROUND_ONE('[x] tk', '[ ] d1', '[ ] p1', '[ ] m1'),
      named: { alpha: ROUND_ONE('[ ] a1', '[x] a2'), beta: ROUND_ONE('[ ] b1') },
      files: {
        'openspec/changes/tk/.openspec.yaml': 'schema: devkit\n',
        'openspec/changes/a2/.openspec.yaml': 'schema: devkit\n',
        'openspec/changes/archive/2026-12-01-d1/.openspec.yaml': 'schema: devkit\n',
        'openspec/changes/p1/.openspec.yaml': 'schema: devkit\n',
        'openspec/changes/p1/proposal.md': '# Proposal\n',
      },
    });
    const b = board(t.main, lang);
    assert.equal(b.version, 1);
    const main = roadmapOf(b, 'default');
    assert.deepEqual(main.outsideLines, [tickedRow(lang, 'tk'), untickedRow(lang, 'd1'), previousRow(lang, 'p1')]);
    const status = cmd(t.main, ['status', '--lang', lang]);
    assert.equal(status.code, 0, status.stdout + status.stderr);
    const words = outsideWords(status.stdout, lang);
    for (const { id, text } of main.outsideLines) assert.equal(words[id], text, id);
    assert.ok(main.groups.archived.includes('d1'));
    const ids = (groups) => Object.values(groups).flat().map((x) => (typeof x === 'string' ? x : x.id));
    assert.equal(ids(main.groups).includes('p1'), false);
    const alpha = roadmapOf(b, 'alpha');
    assert.deepEqual(alpha.outsideLines, [tickedRow(lang, 'a2')]);
    assert.equal(ids(alpha.groups).includes('a2'), false);
    assert.deepEqual(roadmapOf(b, 'beta').outsideLines, []);
  });
}

// ---------------------------------------------------------------- readable: the count, the names and the day (panel-readable-roadmap D-1 to D-4)

// Invariant: `left` counts the lines not ticked in the file, whatever their class; `openLines` holds one named row per such line, in file
// order; a title and a sentence come from the data file of the language, else the file's lead, else null; an outside row of another
// machine carries the day of its branch's last commit; a lead changes no class, no dependency and no word of a request. Layer:
// roadmap-loop.mjs#boardJsonOf and #outsideJsonOf (pure, on the worlds) and `status --board` through #main. Suite: roadmap-board.
const openIds = (b) => b.openLines.map((l) => l.id);
const groupOf = (b, group) => b.groups[group].map((x) => (typeof x === 'string' ? x : x.id));
// One line of one kind: the facts that give it that class, and where the board files it.
const oneLine = (line, over, extra) => {
  const f = facts({ lines: [line], ...over }, extra);
  return { f, b: jsonOf(f, [line]) };
};

test('readable R-1 a ticked and archived line is not left and has no open row; it is in groups.archived', () => {
  const { b } = oneLine('[x] k', { archived: ['k'] });
  assert.deepEqual([b.left, openIds(b), groupOf(b, 'archived'), b.outsideLines], [0, [], ['k'], []]);
});

test('readable R-2 a ticked line with no archive is not left and has no open row; it is a ticked outside line', () => {
  const { b } = oneLine('[x] k');
  assert.deepEqual([b.left, openIds(b), b.outsideLines.map((r) => r.kind), b.total, b.archived], [0, [], ['ticked'], 1, 0]);
});

test('readable R-3 an archived, unticked line is left and open, in groups.archived and in outsideLines', () => {
  const { b } = oneLine('[ ] k', { archived: ['k'] });
  assert.deepEqual([b.left, openIds(b), groupOf(b, 'archived'), b.outsideLines.map((r) => r.kind), b.archived], [1, ['k'], ['k'], ['archived-unticked'], 1]);
});

test('readable R-4 a line open in a checkout is left and in progress', () => {
  const { b } = oneLine('[ ] k', { actions: { k: impl('k') } });
  assert.deepEqual([b.left, openIds(b), groupOf(b, 'inProgress')], [1, ['k'], ['k']]);
});

test('readable R-5 a line claimed by another machine is left and in progress on it', () => {
  const { b } = oneLine('[ ] k', {}, { elsewhere: new Map([['k', { id: 'k', machine: 'linux-box', places: null, placed: true }]]) });
  assert.deepEqual([b.left, openIds(b), b.groups.inProgress.map((r) => r.machine)], [1, ['k'], ['linux-box']]);
});

test('readable R-6 a waiting line is left and waits', () => {
  const b = jsonOf(facts({ lines: ['[ ] a', '[ ] k (after: a)'] }), ['[ ] a', '[ ] k (after: a)']);
  assert.deepEqual([b.left, openIds(b), groupOf(b, 'waiting')], [2, ['a', 'k'], ['k']]);
});

test('readable R-7 a stuck line, blocked or unresolved, is left and stuck', () => {
  const lines = ['[ ] k', '[ ] u'];
  const b = jsonOf(facts({ lines, actions: { k: blockedAct('k', 'ceiling', { stage: 'Plan readiness', attempt: 3 }) } }, { unresolved: new Map([['u', { why: 'duplicate', params: { other: 'alpha' } }]]) }), lines);
  assert.deepEqual([b.left, openIds(b), groupOf(b, 'stuck')], [2, ['k', 'u'], ['k', 'u']]);
});

test('readable R-8 a ready line is left and ready', () => {
  const { b } = oneLine('[ ] k');
  assert.deepEqual([b.left, openIds(b), groupOf(b, 'ready')], [1, ['k'], ['k']]);
});

test('readable R-9 an unticked line begun under the previous script is left and a previous outside line', () => {
  const { b } = oneLine('[ ] k', { previous: ['k'] });
  assert.deepEqual([b.left, openIds(b), b.outsideLines.map((r) => r.kind)], [1, ['k'], ['previous']]);
});

test('readable R-10 status --board: left is the count of unticked lines of a default and of a named file, a repeated id once, and after: still waits for a ticked, unarchived line', () => {
  const text = ROUND_ONE('[x] a', '[ ] b (after: a)', '[ ] c', '[ ] c');
  const named = ROUND_ONE('[x] y', '[ ] z', '[ ] w');
  const t = boardRepo('plain', { text, named: { alpha: named } });
  const b = board(t.main);
  const unticked = (s) => s.split('\n').filter((l) => l.startsWith('- [ ]')).length;
  assert.equal(unticked(text), 3, 'the file holds c twice');
  assert.deepEqual([roadmapOf(b, 'default').left, roadmapOf(b, 'alpha').left], [2, unticked(named)]);
  assert.deepEqual(openIds(roadmapOf(b, 'default')), ['b', 'c']);
  assert.deepEqual(roadmapOf(b, 'default').groups.waiting, [{ id: 'b', waitsFor: 'a' }]);
});

test('readable R-11 openLines lists the unticked lines in file order with their text and notes; a ticked line with a title has no row', () => {
  const lines = ['[ ] n - first\n  and notes', '[ ] p - words', '[x] q - **Done one.** text', '[ ] e'];
  const b = jsonOf(facts({ lines }), lines);
  assert.deepEqual(b.openLines, [
    { id: 'n', title: null, description: null, text: 'first\nand notes' },
    { id: 'p', title: null, description: null, text: 'words' },
    { id: 'e', title: null, description: null, text: '' },
  ]);
  assert.equal(b.left, 3);
});

const NAMED_FILE = (lead) => `# Roadmap\n\n${lead}## Round 1: flags\n- [ ] both - **Lead both.** Body both.\n- [ ] lead - **Lead only.** Body lead.\n- [ ] none - Body none.\n`;
const DATA = (lang) => JSON.stringify({
  version: 1,
  roadmaps: {
    default: {
      ...(lang === 'pt-BR' ? { name: 'Nome', about: 'Frase.' } : { name: 'Data name', about: 'Data sentence.' }),
      lines: { both: { title: `Data title ${lang}`, description: `Data description ${lang}.` } },
    },
  },
});
for (const lang of ['pt-BR', 'en']) {
  test(`readable R-12 (${lang}) status --board: the data file of the language wins over the lead, the lead over nothing`, () => {
    const t = boardRepo('plain', {
      text: NAMED_FILE('**Lead name.** Lead sentence.\n\n'),
      named: { alpha: NAMED_FILE('**Alpha name.** Alpha sentence.\n\n'), beta: NAMED_FILE('') },
      files: { [`openspec/roadmaps/titles.${lang}.json`]: DATA(lang) },
    });
    const b = board(t.main, lang);
    const main = roadmapOf(b, 'default');
    assert.deepEqual([main.title, main.about], lang === 'pt-BR' ? ['Nome', 'Frase.'] : ['Data name', 'Data sentence.']);
    assert.deepEqual(main.openLines, [
      { id: 'both', title: `Data title ${lang}`, description: `Data description ${lang}.`, text: 'Body both.' },
      { id: 'lead', title: 'Lead only', description: null, text: 'Body lead.' },
      { id: 'none', title: null, description: null, text: 'Body none.' },
    ]);
    assert.deepEqual([roadmapOf(b, 'alpha').title, roadmapOf(b, 'alpha').about], ['Alpha name', 'Alpha sentence.']);
    assert.deepEqual([roadmapOf(b, 'beta').title, roadmapOf(b, 'beta').about], [null, null]);
    assert.deepEqual(b.invalid, []);
    assert.equal(b.roadmaps.length, 3);
  });
}

test('readable R-12 status --board with a data file that is not JSON exits 0, invalid stays empty and the leads are printed', () => {
  const t = boardRepo('plain', { text: NAMED_FILE('**Lead name.** Lead sentence.\n\n'), files: { 'openspec/roadmaps/titles.en.json': '{ nope' } });
  const b = board(t.main);
  assert.deepEqual([b.invalid, roadmapOf(b, 'default').title], [[], 'Lead name']);
  assert.equal(roadmapOf(b, 'default').openLines[0].title, 'Lead both');
});

test('readable R-13 outsideJsonOf gives a far row the day dayOf reads, null when it cannot be read and for a row of this clone, whatever the claim names', () => {
  const f = { ...plainWorld(), outsideFacts: outsideFactsOf('off') };
  const remote = new Map([['anon', claimOf('anon', undefined)], ['seen', claimOf('seen', 'linux-box')], ['unreadable', claimOf('unreadable', 'linux-box')]]);
  const asked = [];
  const dayOf = (id) => { asked.push(id); return id === 'unreadable' ? null : '2026-11-24'; };
  const rows = RL.outsideJsonOf(f, { listed: OUT_LISTED, remote, dayOf });
  assert.deepEqual(rows.map((r) => [r.id, r.machine, r.lastCommit]), [['off', null, null], ['anon', null, '2026-11-24'], ['seen', 'linux-box', '2026-11-24'], ['unreadable', 'linux-box', null]]);
  assert.deepEqual(asked, ['anon', 'seen', 'unreadable'], 'no read for a row of this clone');
});

test('readable R-13 status --board prints the day of a far branch\'s last commit, and null for a row of this clone', () => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] aaa') });
  addLoose(t);
  openOnAvell(t, ['zzz']);
  git(t.main, 'fetch', '-q', 'origin');
  const rows = board(t.main).outside;
  assert.match(dayOfRef(t.main, 'zzz'), /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(rows.map((r) => [r.id, r.lastCommit]), [['loose', null], ['zzz', dayOfRef(t.main, 'zzz')]]);
});

test('readable R-18 a file with leads and the same file without give the same text status, classes and after:, and the request of a line holds every word', () => {
  const bare = ROUND_ONE('[ ] a - Export the table. Writes a CSV.\n  with notes', '[ ] b (after: a) - Import it back.', '[x] c - Old words.');
  const led = ROUND_ONE('[ ] a - **Export the table.** Writes a CSV.\n  with notes', '[ ] b (after: a) - **Import.** it back.', '[x] c - **Old.** words.')
    .replace('## Round 1', '**Name.** Sentence.\n\n## Round 1');
  const read = (text) => {
    const t = boardRepo('plain', { text });
    const r = cmd(t.main, ['status', '--lang', 'en']);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const rounds = parseRoadmap(text);
    const lines = RL.classifyLines(rounds, { archived: new Set(), open: new Set(), previous: new Set(), declared: {} });
    return { text: r.stdout, classes: lines.map((l) => [l.id, l.cls, l.after, l.waitsFor]), lines };
  };
  const a = read(bare);
  const b = read(led);
  assert.equal(b.text, a.text);
  assert.deepEqual(b.classes, a.classes);
  const request = RL.decideRoadmap(world({ lines: ['[ ] a - **Export the table.** Writes a CSV.'], places: 1 })).actions.find((x) => x.change === 'a').request;
  for (const word of 'Export the table. Writes a CSV.'.split(' ')) assert.ok(request.includes(word), word);
});

// ---------------------------------------------------------------- R-14 to R-17: a change another machine claims (panel-readable-roadmap D-5)

// Invariant: an unfinished change of this clone whose claim on `origin` names another machine, and whose place no run file holds, is in
// progress on that machine on both boards, although this clone holds a worktree of it; nothing else moves, the text of a change no roadmap
// lists and of a project with no `openspec/roadmap.md` among them, and `next` and `status --json` answer as before. Layer:
// roadmap-loop.mjs#collectRoadmap (`claimsPlace`), #boardPlaces and #outsideJsonOf through #main. Suite: roadmap-board.
const OTHER = 'linux-box';
// The change `id` opened here, its worktree in this clone and its claim on `origin` naming `machine`.
const claimedHere = (t, id, machine = OTHER) => openChange(t.main, id, { script: 'devkit', why: 'doubt', request: `Do ${id}\n`, lang: 'en', env: cleanEnvLoop, machine });
// Another clone pushes to the branch of `id`, so this clone's ref of it is no longer current.
const pushElsewhere = (t, id) => {
  const dir = tmpFolder('devkit-roadmap-board-away-');
  git(dir, 'clone', '-q', t.originDir, join(dir, 'clone'));
  const other = realpathSync(join(dir, 'clone'));
  git(other, 'checkout', '-q', id);
  put(other, { [`openspec/changes/${id}/note.md`]: 'more\n' });
  commitAll(other, 'more');
  git(other, 'push', '-q', 'origin', id);
};
// GitHub answering for the branch of `id` that `machine` claims it.
const ghClaiming = (id, machine) => (args, ...rest) => {
  const m = new RegExp(`contents/openspec/changes/${id}(/\\.openspec\\.yaml)?\\?ref=`).exec(args.join(' '));
  if (!m) return OFFLINE(args, ...rest);
  return { status: 0, stdout: JSON.stringify(m[1] ? { content: Buffer.from(`x-devkit-machine: ${machine}\n`).toString('base64') } : [{ name: '.openspec.yaml' }]), stderr: '' };
};
const away = (id, machine = OTHER) => ({ id, machine, phases: null, state: null });
const textOfStatus = (root, lang = 'en') => {
  const r = cmd(root, ['status', '--lang', lang]);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return r.stdout;
};
const rowsOfText = (text) => text.split('\n').map((l) => l.trim().replace(/\s+/g, ' '));
const rowOf = (text, id) => text.split('\n').filter((l) => l.startsWith(`  ${id} `)).map((l) => l.trim().replace(/\s+/g, ' '));
const removeRoadmap = (t) => {
  unlinkSync(join(t.main, 'openspec', 'roadmap.md'));
  commitAll(t.main, 'remove the default roadmap');
  git(t.main, 'push', '-q', 'origin', 'main');
};
// The default roadmap holds `aaa`, the roadmap alpha `bbb`; `loose` is on no roadmap. Each of `ids` is opened here, claimed by `machine`.
const awayRepo = (ids = ['aaa', 'bbb', 'loose'], machine = OTHER) => {
  const t = boardRepo('plain', { text: ROUND_ONE('[ ] aaa'), named: { alpha: ROUND_ONE('[ ] bbb') } });
  for (const id of ids) claimedHere(t, id, machine);
  return t;
};

test('readable R-14 status --board shows a claimed line of the default and of a named roadmap, and a change no roadmap lists as one far row, on the machine that claims them', () => {
  const t = awayRepo();
  const b = board(t.main);
  assert.deepEqual(roadmapOf(b, 'default').groups.inProgress, [away('aaa')]);
  assert.deepEqual(roadmapOf(b, 'alpha').groups.inProgress, [away('bbb')]);
  assert.deepEqual([groupedIds(roadmapOf(b, 'default')), groupedIds(roadmapOf(b, 'alpha'))], [['aaa'], ['bbb']]);
  assert.match(dayOfRef(t.main, 'loose'), /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(b.outside, [{ ...away('loose'), lastCommit: dayOfRef(t.main, 'loose') }]);
  assert.deepEqual([roadmapOf(b, 'default').left, roadmapOf(b, 'default').openLines.map((l) => l.id)], [1, ['aaa']]);
});

test('readable R-14 a line whose ref is not current is moved by the machine GitHub gives', () => {
  const t = awayRepo(['aaa'], thisMachine());
  pushElsewhere(t, 'aaa');
  const r = cmd(t.main, ['status', '--board', '--lang', 'en'], { gh: ghClaiming('aaa', OTHER) });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(roadmapOf(JSON.parse(r.stdout), 'default').groups.inProgress, [away('aaa')]);
});

test('readable R-14 a change no roadmap lists whose ref is not current stays a row of this clone', () => {
  const t = awayRepo(['loose']);
  pushElsewhere(t, 'loose');
  const rows = board(t.main).outside;
  assert.deepEqual(rows.map((x) => [x.id, x.machine, x.lastCommit, x.state !== null]), [['loose', null, null, true]]);
});

test('readable R-15 the text board of a project with openspec/roadmap.md moves the claimed lines of the default and of a named roadmap, and prints the change no roadmap lists as before', () => {
  const t = awayRepo();
  const mine = awayRepo(['aaa', 'bbb', 'loose'], thisMachine());
  for (const [lang, open, ofRoadmap] of [['en', `open on ${OTHER}`, 'roadmap alpha'], ['pt-BR', `aberta em ${OTHER}`, 'do roadmap alpha']]) {
    const text = textOfStatus(t.main, lang);
    assert.deepEqual(rowOf(text, 'aaa'), [`aaa ${open} · ${OTHER}`], text);
    assert.deepEqual(rowOf(text, 'bbb'), [`bbb ${open} · ${ofRoadmap} · ${OTHER}`], text);
    const before = textOfStatus(mine.main, lang);
    const looseBefore = before.split('\n').find((l) => l.startsWith('  loose '));
    assert.ok(looseBefore, before);
    assert.equal(text.split('\n').find((l) => l.startsWith('  loose ')), looseBefore, text);
    assert.match(text, lang === 'en' ? /^Roadmap: 0 open of /m : /^Roadmap: 0 abertas de /m);
  }
});

test('readable R-15 a claimed line of a named roadmap alone keeps its roadmap\'s name with the machine that claims it', () => {
  const t = awayRepo(['bbb']);
  const text = textOfStatus(t.main);
  assert.ok(rowsOfText(text).includes(`bbb open on ${OTHER} · roadmap alpha`), text);
});

test('readable R-15 boardPlaces files an away line of another roadmap under way, with what its machine answered and no JSON group', () => {
  const f = machinesWorld();
  const machines = f.machines.map((m) => ({ ...m, changes: [...m.changes, { id: 'zzz', where: 'Code review', icon: null, waitsForPlace: false }] }));
  const rowFor = (over) => placeOf({ ...f, away: [{ id: 'zzz', machine: 'avell', name: 'alpha' }], ...over }, 'zzz');
  assert.deepEqual(rowFor({ machines }), { id: 'zzz', block: 'running', group: null, text: 'Code review · roadmap alpha · avell' });
  assert.equal(rowFor({ machines: machines.map((m) => ({ ...m, answered: false })) }).text, `${render('en', 'machine.no-answer')} · roadmap alpha · avell`);
});

// [name, what is built, the machine that claims `aaa`, what happens to the clone, the gh of the board]
const NOT_MOVED = [
  ['a claim by this machine', thisMachine(), () => {}],
  ['a claim with no machine', thisMachine(), (t) => {
    const wt = t.wtPath('aaa');
    const yaml = join(wt, 'openspec', 'changes', 'aaa', '.openspec.yaml');
    writeFileSync(yaml, readFileSync(yaml, 'utf8').replace(/^x-devkit-machine:.*\n/m, ''));
    commitAll(wt, 'drop the machine');
    git(wt, 'push', '-q', 'origin', 'aaa');
  }],
  ['gh failing on a ref that is not current', OTHER, (t) => pushElsewhere(t, 'aaa')],
  ['a claim by another machine and a place held in this roadmap\'s run file, both at once', OTHER, (t) => writeRunFile(t.main, 'default', 1, { occupied: { aaa: { at: AT } } })],
  ['a claim by another machine and a place held in another roadmap\'s run file, both at once', OTHER, (t) => writeRunFile(t.main, 'alpha', 1, { occupied: { aaa: { at: AT } } })],
];
for (const [name, machine, arrange] of NOT_MOVED) {
  test(`readable R-16 not moved: ${name}`, () => {
    const t = awayRepo(['aaa'], machine);
    arrange(t);
    const rows = roadmapOf(board(t.main), 'default').groups.inProgress;
    assert.deepEqual(rows.map((r) => [r.id, r.machine]), [['aaa', null]]);
    const text = textOfStatus(t.main);
    assert.equal(rowOf(text, 'aaa').length, 1, text);
    assert.doesNotMatch(rowOf(text, 'aaa')[0], /open on/, text);
  });
}

test('readable R-16 a claim by another machine with a broken run file is moved', () => {
  const t = awayRepo(['aaa']);
  const file = writeRunFile(t.main, 'default', 1, { occupied: { aaa: { at: AT } } });
  writeFileSync(file, '{ "occupied": { "aaa": ');
  assert.deepEqual(roadmapOf(board(t.main), 'default').groups.inProgress, [away('aaa')]);
});

test('readable R-16 a project with no roadmap prints on both boards what it prints for a claim by this machine', () => {
  const [t, mine] = [OTHER, thisMachine()].map((machine) => {
    const repo = boardRepo('plain', { text: ROUND_ONE('[ ] aaa') });
    claimedHere(repo, 'aaa', machine);
    removeRoadmap(repo);
    return repo;
  });
  assert.equal(textOfStatus(t.main), textOfStatus(mine.main));
  assert.deepEqual(board(t.main), { version: 1, roadmaps: [], invalid: [], outside: [] });
});

test('readable R-16 not moved: a change no roadmap lists, claimed by another machine, with a place held in the default run file', () => {
  const t = awayRepo(['loose']);
  writeRunFile(t.main, 'default', 1, { occupied: { loose: { at: AT } } });
  const rows = board(t.main).outside;
  assert.deepEqual(rows.map((x) => [x.id, x.machine, x.lastCommit, x.state !== null]), [['loose', null, null, true]]);
});

test('readable R-16 a project with only a named roadmap keeps the text\'s "no roadmap" reply byte for byte while the JSON board moves the line', () => {
  const [t, mine] = [OTHER, thisMachine()].map((machine) => {
    const repo = awayRepo(['bbb'], machine);
    removeRoadmap(repo);
    return repo;
  });
  assert.equal(textOfStatus(t.main), textOfStatus(mine.main));
  assert.match(textOfStatus(t.main), /^ {2}bbb /m);
  assert.doesNotMatch(textOfStatus(t.main), /open on/);
  assert.deepEqual(roadmapOf(board(t.main), 'alpha').groups.inProgress, [away('bbb')]);
});

test('readable R-17 status --json and next answer for a claimed clone what they answered before the boards moved the line', () => {
  const t = awayRepo(['aaa']);
  const json = cmd(t.main, ['status', '--json', '--lang', 'en']);
  assert.equal(json.code, 0, json.stdout + json.stderr);
  assert.deepEqual(JSON.parse(json.stdout).changes, [{ id: 'aaa', where: 'waiting for you at the requirements (grill)', icon: '❓', waitsForPlace: false, state: null }]);
  const next = cmd(t.main, ['next', '--lang', 'en', '--load-limit', '80']);
  assert.equal(next.code, 0, next.stdout + next.stderr);
  const lines = next.stdout.split('\n');
  const decision = JSON.parse(lines.slice(lines.indexOf('{')).join('\n'));
  assert.deepEqual([lines[0], decision.open, decision.actions, decision.ask?.change, decision.ask?.kind, decision.end?.why], ['devkit-roadmap: 1', ['aaa'], [], 'aaa', 'grill', 'stuck']);
});
