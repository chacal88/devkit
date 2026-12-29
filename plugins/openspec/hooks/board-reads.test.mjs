// The names a board shows and the day of a branch's last commit (panel-readable-roadmap D-2 to D-5, B-1 to B-6). Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/board-reads.test.mjs`.
// Invariant: a title comes from the data file of the language, else from the roadmap file's lead, else it is null; a hostile data file
// reads as absent or as the part that is wrong being absent, and never stops a read; a line with no lead keeps its text; the day of a
// commit is the committer's own, and any failure reads as null; a change is away only when its claim names another machine and no run
// file holds a place for it. Layer: board-reads.mjs (pure functions, the data file of a folder, and
// the commit of a ref of a repository). Suite: board-reads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import * as BR from './board-reads.mjs';
import { gitRepo, git, put, commitAll } from './test-fixtures.mjs';
import { useGit } from './guard.mjs';
import { tmpFolder } from './test-tmp.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- B-1: the lead of a line

const LINE_LEADS = [
  ['plain', '**Export the table** Writes a CSV.', { title: 'Export the table', rest: 'Writes a CSV.' }],
  ['a final period', '**Export the table.** Writes a CSV.', { title: 'Export the table', rest: 'Writes a CSV.' }],
  ['a final colon', '**Export the table:** Writes a CSV.', { title: 'Export the table', rest: 'Writes a CSV.' }],
  ['one final period only', '**Wait..** More.', { title: 'Wait.', rest: 'More.' }],
  ['white space collapsed', '**  Export \t the   table  ** x', { title: 'Export the table', rest: 'x' }],
  ['no text after', '**Export the table.**', { title: 'Export the table', rest: '' }],
  ['unclosed', '**Export the table. Writes a CSV.', null],
  ['empty', '**** Writes a CSV.', null],
  ['only white space', '**   ** Writes a CSV.', null],
  ['only a period', '** . ** Writes a CSV.', null],
  ['bold later in the text', 'Writes **a CSV**.', null],
  ['a single star', '*Export* the table.', null],
  ['no text', '', null],
];

for (const [name, text, expected] of LINE_LEADS) {
  test(`B-1 a line lead: ${name}`, () => {
    assert.deepEqual(BR.leadOf(text), expected);
  });
}

test('B-1 a title over 120 characters is cut at 120, the cut ending in an ellipsis; one of 120 is whole', () => {
  assert.equal(BR.leadOf(`**${'a'.repeat(120)}** x`).title, 'a'.repeat(120));
  assert.equal(BR.leadOf(`**${'a'.repeat(121)}** x`).title, `${'a'.repeat(119)}…`);
});

test('B-1 a line with no lead keeps its text, and a line with one loses only the lead, its notes on the next line', () => {
  const none = BR.readNames(tmpFolder('devkit-board-reads-'), 'en');
  assert.deepEqual(BR.lineNames(none, 'default', { id: 'a', text: 'Writes **a CSV**.', notes: '' }), { title: null, description: null, text: 'Writes **a CSV**.' });
  assert.deepEqual(BR.lineNames(none, 'default', { id: 'a', text: '**T.** Body.', notes: 'note one\nnote two' }), { title: 'T', description: null, text: 'Body.\nnote one\nnote two' });
  assert.deepEqual(BR.lineNames(none, 'default', { id: 'a', text: '**T.**', notes: 'only a note' }), { title: 'T', description: null, text: 'only a note' });
  assert.deepEqual(BR.lineNames(none, 'default', { id: 'a', text: '', notes: '' }), { title: null, description: null, text: '' });
});

// ---------------------------------------------------------------- B-2: the lead of a roadmap

const ROUND = '## Round 1: x\n- [ ] a — **Not a roadmap name.** x\n';
const ROADMAP_LEADS = [
  ['before the first round', `# Roadmap\n\n**Panel.** The side panel.\n\n${ROUND}`, { title: 'Panel', about: 'The side panel.' }],
  ['after the first round (none)', `# Roadmap\n\n${ROUND}\n**Panel.** The side panel.\n`, null],
  ['two before it: the first wins, name and sentence', `**First name.** First sentence.\n\n**Second name.** Second sentence.\n\n${ROUND}`, { title: 'First name', about: 'First sentence.' }],
  ['a paragraph with no bold', `Some words.\n\n${ROUND}`, null],
  ['an empty file', '', null],
  ['a name with no sentence', `**Panel**\n${ROUND}`, { title: 'Panel', about: null }],
  ['CRLF lines', '# Roadmap\r\n\r\n**Panel.** The side panel.\r\n\r\n## Round 1: x\r\n', { title: 'Panel', about: 'The side panel.' }],
];

for (const [name, markdown, expected] of ROADMAP_LEADS) {
  test(`B-2 a roadmap lead: ${name}`, () => {
    assert.deepEqual(BR.roadmapLeadOf(markdown), expected);
  });
}

test('B-2 a roadmap sentence over 400 characters is cut at 400, the cut ending in an ellipsis', () => {
  assert.equal(BR.roadmapLeadOf(`**N.** ${'s'.repeat(400)}\n`).about, 's'.repeat(400));
  assert.equal(BR.roadmapLeadOf(`**N.** ${'s'.repeat(401)}\n`).about, `${'s'.repeat(399)}…`);
});

// ---------------------------------------------------------------- B-3: the data file, hostile values

// A project folder whose data file of `en` holds `content` (a text written as it is, or a value written as JSON); `null` writes no file
// and `'folder'` puts a folder in the file's place.
const project = (content, lang = 'en') => {
  const root = tmpFolder('devkit-board-reads-');
  const file = `openspec/roadmaps/titles.${lang}.json`;
  if (content === null) return root;
  if (content === 'folder') { mkdirSync(join(root, file), { recursive: true }); return root; }
  put(root, { [file]: typeof content === 'string' ? content : JSON.stringify(content) });
  return root;
};
const LINE = { id: 'a', text: '**Lead title.** Body.', notes: '' };
const read = (content, id = 'a', roadmap = 'default') => {
  const names = BR.readNames(project(content), 'en');
  return { line: BR.lineNames(names, roadmap, { ...LINE, id }), road: BR.roadmapNames(names, roadmap, '**Lead name.** Lead sentence.\n') };
};
const FROM_LEADS = { line: { title: 'Lead title', description: null, text: 'Body.' }, road: { title: 'Lead name', about: 'Lead sentence.' } };
const good = (line = { title: 'T', description: 'D' }, over = {}) => ({ version: 1, roadmaps: { default: { name: 'N', about: 'A', lines: { a: line } } }, ...over });

const ABSENT = [
  ['a missing file', null], ['a folder in its place', 'folder'], ['an empty file', ''], ['not JSON', '{ nope'],
  ['a root that is an array', []], ['a root that is null', 'null'], ['a root that is a text', '"x"'], ['no version', { roadmaps: good().roadmaps }],
  ['version 2', good(undefined, { version: 2 })], ['version as a text', good(undefined, { version: '1' })],
  ['roadmaps that is no object', { version: 1, roadmaps: [] }], ['a roadmap that is no object', { version: 1, roadmaps: { default: 'x' } }],
];
for (const [name, content] of ABSENT) {
  test(`B-3 ${name} is absent`, () => {
    assert.deepEqual(read(content), FROM_LEADS);
  });
}

test('B-3 an unreadable file is absent', () => {
  const root = project(null);
  const file = join(root, 'openspec/roadmaps/titles.en.json');
  mkdirSync(join(root, 'openspec/roadmaps'), { recursive: true });
  symlinkSync(file, file); // a link to itself cannot be opened, whoever runs the test
  assert.deepEqual(BR.lineNames(BR.readNames(root, 'en'), 'default', LINE), FROM_LEADS.line);
});

test('B-3 lines that is no object, and a line that is none, lose only that part', () => {
  for (const lines of [null, [], 'x']) {
    const { line, road } = read({ version: 1, roadmaps: { default: { name: 'N', about: 'A', lines } } });
    assert.deepEqual(line, FROM_LEADS.line);
    assert.deepEqual(road, { title: 'N', about: 'A' });
  }
  for (const entry of [null, [], 'x', 3]) assert.deepEqual(read(good(entry)).line, FROM_LEADS.line);
});

test('B-3 a title, description, name or sentence that is no text or only white space is that value missing', () => {
  for (const value of [3, null, true, [], {}, '', ' \n\t ']) {
    const { line, road } = read({ version: 1, roadmaps: { default: { name: value, about: value, lines: { a: { title: value, description: value } } } } });
    assert.deepEqual(line, FROM_LEADS.line, JSON.stringify(value));
    assert.deepEqual(road, FROM_LEADS.road, JSON.stringify(value));
  }
});

test('B-3 line breaks and tabs are collapsed to one space', () => {
  assert.deepEqual(read(good({ title: ' a\n\tb ', description: 'c\r\n  d' })).line, { title: 'a b', description: 'c d', text: 'Body.' });
});

test('B-3 a text over its limit is cut: a title and a name at 120, a description and a sentence at 400', () => {
  const long = 'x'.repeat(500);
  const { line, road } = read({ version: 1, roadmaps: { default: { name: long, about: long, lines: { a: { title: long, description: long } } } } });
  assert.deepEqual([line.title, road.title], [`${'x'.repeat(119)}…`, `${'x'.repeat(119)}…`]);
  assert.deepEqual([line.description, road.about], [`${'x'.repeat(399)}…`, `${'x'.repeat(399)}…`]);
});

// Invariant: the limit is inclusive: a name of exactly 120 characters is not cut.
test('B-3 a name of exactly 120 characters is printed whole', () => {
  const name = 'x'.repeat(120);
  assert.equal(read({ version: 1, roadmaps: { default: { name } } }).road.title, name);
});

// Invariant: no limit of the board reaches a line's own text, with or without a lead.
test('B-3 a long line text is not cut', () => {
  const body = 'y'.repeat(1000);
  const none = BR.readNames(project(null), 'en');
  for (const text of [body, `**T.** ${body}`]) assert.equal(BR.lineNames(none, 'default', { id: 'a', text, notes: '' }).text, body);
});

test('B-3 a key such as __proto__ or constructor, and a line id of that name, are looked up as own keys only', () => {
  for (const id of ['__proto__', 'constructor', 'toString']) {
    assert.deepEqual(read(good(), id).line, FROM_LEADS.line, `${id} not in the file`);
    assert.deepEqual(read(good(), 'a', id).road, FROM_LEADS.road, `${id} as a roadmap`);
  }
  const own = '{"version":1,"roadmaps":{"default":{"lines":{"__proto__":{"title":"Proto"},"constructor":{"title":"Ctor"}}}}}';
  assert.equal(read(own, '__proto__').line.title, 'Proto');
  assert.equal(read(own, 'constructor').line.title, 'Ctor');
});

test('B-3 an id or a roadmap no file holds, and an id under another roadmap, are not read', () => {
  assert.deepEqual(read(good(), 'zzz').line, FROM_LEADS.line);
  assert.deepEqual(read(good(), 'a', 'beta'), FROM_LEADS);
});

test('B-3 a language that is neither pt-BR nor en reads no file', () => {
  const root = project(good(), 'fr');
  assert.deepEqual(BR.lineNames(BR.readNames(root, 'fr'), 'default', LINE), FROM_LEADS.line);
});

// ---------------------------------------------------------------- B-4: which text wins

const BOTH = '**Lead name.** Lead sentence.\n';
const named = (content, lang = 'pt-BR') => BR.readNames(project(content, lang), lang);
const data = (roadmap) => ({ version: 1, roadmaps: { default: roadmap } });

test('B-4 with the data file and the lead both present, the data file wins: title, name and sentence, and the description is the data file\'s', () => {
  const names = named(data({ name: 'Data name', about: 'Data sentence.', lines: { a: { title: 'Data title', description: 'Data description.' } } }));
  assert.deepEqual(BR.lineNames(names, 'default', LINE), { title: 'Data title', description: 'Data description.', text: 'Body.' });
  assert.deepEqual(BR.roadmapNames(names, 'default', BOTH), { title: 'Data name', about: 'Data sentence.' });
});

test('B-4 with one of the two, that one is printed; a data file\'s values win one by one', () => {
  const some = named(data({ name: 'Data name', lines: { a: { description: 'Data description.' } } }));
  assert.deepEqual(BR.lineNames(some, 'default', LINE), { title: 'Lead title', description: 'Data description.', text: 'Body.' });
  assert.deepEqual(BR.roadmapNames(some, 'default', BOTH), { title: 'Data name', about: 'Lead sentence.' });
  const all = named(data({ name: 'Data name', about: 'Data sentence.', lines: { a: { title: 'Data title' } } }));
  assert.deepEqual(BR.lineNames(all, 'default', { id: 'a', text: 'Body.', notes: '' }), { title: 'Data title', description: null, text: 'Body.' });
  assert.deepEqual(BR.roadmapNames(all, 'default', 'Words.\n'), { title: 'Data name', about: 'Data sentence.' });
});

test('B-4 with neither, the title, name, sentence and description are null', () => {
  const names = named(null);
  assert.deepEqual(BR.lineNames(names, 'default', { id: 'a', text: 'Body.', notes: '' }), { title: null, description: null, text: 'Body.' });
  assert.deepEqual(BR.roadmapNames(names, 'default', 'Words.\n'), { title: null, about: null });
});

// ---------------------------------------------------------------- B-6: the day of a branch's last commit

const commit = (committer, message = 'm') => `tree 0000\nauthor A <a@x> 1000000000 +0000\n${committer ? `committer ${committer}\n` : ''}\n${message}\n`;
const AT = (iso) => Math.floor(Date.parse(iso) / 1000);

test('B-6 the day is the committer\'s, in the committer\'s own zone, before and after midnight', () => {
  assert.equal(BR.commitDayOf(commit(`C <c@x> ${AT('2026-11-24T12:00:00Z')} +0000`)), '2026-11-24');
  assert.equal(BR.commitDayOf(commit(`C <c@x> ${AT('2026-11-25T01:00:00Z')} -0300`)), '2026-11-24');
  assert.equal(BR.commitDayOf(commit(`C <c@x> ${AT('2026-11-23T23:00:00Z')} +0200`)), '2026-11-24');
});

test('B-6 a message that quotes a committer line is not read', () => {
  const quoted = 'x\n\ncommitter Q <q@x> 1000000000 +0000';
  assert.equal(BR.commitDayOf(commit(`C <c@x> ${AT('2026-11-24T12:00:00Z')} +0000`, quoted)), '2026-11-24');
  assert.equal(BR.commitDayOf(commit(null, quoted)), null);
});

test('B-6 no committer, not a commit and a broken committer line read null', () => {
  assert.equal(BR.commitDayOf(commit(null)), null);
  assert.equal(BR.commitDayOf('100644 blob 0000\ta.txt\n'), null);
  assert.equal(BR.commitDayOf('object 0000\ntype commit\ntag v1\ntagger T <t@x> 1000000000 +0000\n\nm\n'), null);
  assert.equal(BR.commitDayOf(commit('C <c@x> soon')), null);
  assert.equal(BR.commitDayOf(commit('C <c@x> 99999999999999999999 +0000')), null);
  assert.equal(BR.commitDayOf(''), null);
});

test('B-6 the day of the ref this clone holds for origin/<id>, and null with no such ref', () => {
  const root = gitRepo();
  put(root, { 'a.txt': 'a\n' });
  commitAll(root, 'a');
  git(root, 'update-ref', 'refs/remotes/origin/a', 'HEAD');
  const expected = BR.commitDayOf(git(root, 'cat-file', '-p', 'HEAD'));
  assert.match(expected, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(BR.lastCommitDay(root, 'a'), expected);
  assert.equal(BR.lastCommitDay(root, 'nope'), null);
});

test('B-6 git failing reads null', () => {
  const restore = useGit({ execFileSync: () => { throw new Error('boom'); }, spawnSync: () => ({ status: 1 }) });
  try {
    assert.equal(BR.lastCommitDay(tmpFolder('devkit-board-reads-'), 'a'), null);
  } finally { restore(); }
});

// ---------------------------------------------------------------- B-5: the changes of this clone that another machine claims (D-5)

const claimOf = (machine) => new Map([['a', { id: 'a', machine, places: null, placed: true }]]);
const run = (...ids) => ({ run: { occupied: Object.fromEntries(ids.map((id) => [id, { at: '2026-12-28T10:00:00.000Z' }])) } });
// [name, the claims, the unfinished ids, the run files read, the ids away]
const AWAY = [
  ['a claim by another machine, no place here', claimOf('linux-box'), ['a'], [run()], ['a']],
  ['a claim by this machine', claimOf('mac-box'), ['a'], [run()], []],
  ['a claim with no machine', claimOf(null), ['a'], [run()], []],
  ['a claim with an empty machine', claimOf(''), ['a'], [run()], []],
  ['no claim read', new Map(), ['a'], [run()], []],
  ['a claim by another machine and a place held in a run file, both at once: the held place wins', claimOf('linux-box'), ['a'], [run('a')], []],
  ['the same, the place held in another roadmap\'s run file', claimOf('linux-box'), ['a'], [run(), run('a')], []],
  ['a claim by another machine, the run file holding only another id', claimOf('linux-box'), ['a'], [run('b')], ['a']],
  ['a claim by another machine and no run file that can be listed', claimOf('linux-box'), ['a'], [], ['a']],
  ['a change that is not unfinished here', claimOf('linux-box'), [], [run()], []],
];

for (const [name, claims, ids, runs, expected] of AWAY) {
  test(`B-5 away: ${name}`, () => {
    assert.deepEqual([...BR.awayIds({ claims, machine: 'mac-box', ids, held: BR.occupiedIds(runs) })], expected);
  });
}
