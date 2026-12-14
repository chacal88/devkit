// roadmap-named-readers.test.mjs, the named roadmaps (multi-roadmaps): the readers that tick or count an item done, and the after: tokens and run file reads of roadmap-named-nits. One of the six parts roadmap-named.test.mjs was split into by roadmap-named-split.
// Sections D-13 and roadmap-named-nits, lines 1364 to 1566 of the file before that split, in the same order and with no test renamed; the other parts are `roadmap-named.test.mjs`, `roadmap-named-command.test.mjs`, `roadmap-named-status.test.mjs`, `roadmap-named-status-runs.test.mjs`, `roadmap-named-status-conducted.test.mjs`, with the shared helpers in `roadmap-named-fixtures.mjs`.
// Run by `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named-readers.test.mjs`.
// The module is read as a namespace so a missing export fails its own test and not the whole file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renameSync } from 'node:fs';
import { join } from 'node:path';
import * as GUARD from './guard.mjs';
import * as RUN from './run-file.mjs';
import * as CHANGE from './change-loop.mjs';
import * as LOOP from './roadmap-loop.mjs';
import * as DC from './deliver-check.mjs';
import { OFFLINE, jsonOf, put, commitAll, cleanEnvLoop, doNext, events, pm, retroMd, retroPath, ARCHIVED_DIR } from './test-fixtures.mjs';
import { projectWithRoadmaps } from './roadmap-loop-fixtures.mjs';
import { project, addChange, departIn, ciIn } from './delivery-train-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';
import { countReads } from './stage-models-fixtures.mjs';
import { ROUND_ONE, listing, writeRunAt, twoRoadmaps, startsOf, decided, render, LINE_TEXT } from './roadmap-named-fixtures.mjs';

fakeGitFile();

// ---------------------------------------------------------------- D-13: the readers that tick or count an item done

// Invariant: the archive step that ticks the roadmap names the file of the roadmap that lists the change. Layer: deliver-check.mjs#roadmapFacts and the tick-roadmap step. Suite: roadmap-named-readers.
const archiveBranchOf = (files) => {
  const t = pm({ ship: 'merge', branch: 'chore/archive-feat', archivePrs: [], onDefault: 'active' });
  renameSync(join(t.root, 'openspec/changes/feat'), join(t.root, ARCHIVED_DIR));
  put(t.root, { [retroPath(true)]: retroMd() });
  commitAll(t.root, 'archive feat');
  put(t.root, files);
  return t;
};
const OTHER_ONLY = '## Round 3\n- [ ] other\n';
test('AC-12 tick-roadmap names openspec/roadmaps/alpha.md and the line when alpha lists the change unticked', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': OTHER_ONLY, 'openspec/roadmaps/alpha.md': '## Round 1\n- [ ] feat (after: x)\n' });
  const n = t.next();
  assert.deepEqual([n.step, n.file, n.line], ['tick-roadmap', 'openspec/roadmaps/alpha.md', '- [ ] feat (after: x)']);
  assert.deepEqual(t.json().archive.roadmap, { listed: true, ticked: false });
});
test('AC-12 tick-roadmap names openspec/roadmap.md for a line of the default roadmap', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': '## Round 3\n- [ ] feat\n', 'openspec/roadmaps/alpha.md': '## Round 1\n- [ ] other\n' });
  const n = t.next();
  assert.deepEqual([n.step, n.file, n.line], ['tick-roadmap', 'openspec/roadmap.md', '- [ ] feat']);
});
test('AC-12 a line of alpha that is ticked asks for no tick-roadmap', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': OTHER_ONLY, 'openspec/roadmaps/alpha.md': '## Round 1\n- [x] feat\n' });
  assert.notEqual(t.next().step, 'tick-roadmap');
  assert.deepEqual(t.json().archive.roadmap, { listed: true, ticked: true });
});
test('AC-12 a change no roadmap lists asks for no tick-roadmap (guard of today, passes on the base)', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': OTHER_ONLY, 'openspec/roadmaps/alpha.md': '## Round 1\n- [ ] other\n' });
  assert.notEqual(t.next().step, 'tick-roadmap');
  assert.deepEqual(t.json().archive.roadmap, { listed: false, ticked: false });
});
test('AC-12 a line of an invalid file (Beta.md) is not read as a roadmap line (guard of today, passes on the base)', () => {
  const t = archiveBranchOf({ 'openspec/roadmap.md': OTHER_ONLY, 'openspec/roadmaps/Beta.md': '## Round 1\n- [ ] feat\n' });
  assert.notEqual(t.next().step, 'tick-roadmap');
});

// Invariant: the archive record is the change folders and the roadmap files, and nothing else under openspec/. Layer: deliver-check.mjs#unnamedFiles. Suite: roadmap-named-readers.
test('AC-12 unnamedFiles lets openspec/roadmaps/alpha.md pass', () => assert.deepEqual(DC.unnamedFiles(['openspec/roadmaps/alpha.md'], []), []));
test('AC-12 unnamedFiles names openspec/roadmaps/Beta.md (guard of today, passes on the base)', () => assert.deepEqual(DC.unnamedFiles(['openspec/roadmaps/Beta.md'], []), ['openspec/roadmaps/Beta.md']));
test('AC-12 unnamedFiles still names a file under openspec/roadmaps/ in a sub-folder (guard of today, passes on the base)', () => {
  assert.deepEqual(DC.unnamedFiles(['openspec/roadmaps/x/y.md'], []), ['openspec/roadmaps/x/y.md']);
});

// Invariant: the train's own commits change release files, the CI pin and the roadmap files. Layer: deliver-check.mjs#trainCheck through `--ci`. Suite: roadmap-named-readers.
const trainWith = (files) => {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  const wt = out.out.worktree;
  put(wt, files);
  commitAll(wt, 'chore(train): a roadmap resolution');
  return ciIn(wt, { head: 'train/1' });
};
test('AC-12 the train check passes a join resolution in openspec/roadmaps/alpha.md', (t) => {
  realGit(t); // R-train: a real departure of a train, and R-external: `project()` builds the fake `gh`
  const r = trainWith({ 'openspec/roadmaps/alpha.md': '## Round 1\n- [x] alpha\n' });
  assert.doesNotMatch(r.out, /changes [^\n]*openspec\/roadmaps\/alpha\.md/, r.out);
  assert.equal(r.code, 0, r.out + r.err);
});
test('AC-12 the train check fails a join resolution in openspec/roadmaps/Beta.md and names the file (guard of today, passes on the base)', (t) => {
  realGit(t); // R-train: a real departure of a train, and R-external: `project()` builds the fake `gh`
  const r = trainWith({ 'openspec/roadmaps/Beta.md': '## Round 1\n- [x] alpha\n' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /changes [^\n]*openspec\/roadmaps\/Beta\.md/);
});
test('AC-12 the train check still fails a join resolution in a product path (guard of today, passes on the base)', (t) => {
  realGit(t); // R-train: a real departure of a train, and R-external: `project()` builds the fake `gh`
  const r = trainWith({ 'plugins/x/hooks/a.mjs': 'export {};\n' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /changes [^\n]*plugins\/x\/hooks\/a\.mjs/);
});

// ================================================================ roadmap-named-nits (AC-1, AC-2)
// Invariant: an `after:` token that is neither `<id>` nor `<roadmap>/<id>` is kept on its item and blocks its line with the problem
// `after-malformed`, said once and never started; a line of well-formed tokens never gets it. `stateEntries` reads each run file once
// per call. Layer: guard.mjs#parseRoadmap and #crossProblems, change-loop.mjs#stateEntries, run-file.mjs#runFileOfChange. Suite: roadmap-named-readers.
const nitItemOf = (line) => GUARD.parseRoadmap(ROUND_ONE(line))[0].items[0];
test('roadmap-named-nits AC-1 N1 parseRoadmap keeps a malformed after token on the item and out of after', () => {
  const item = nitItemOf('[ ] y (after: Alpha/x, z, a b)');
  assert.deepEqual(item.after, ['z']);
  assert.deepEqual(item.afterMalformed, ['Alpha/x', 'a b']);
});
test('roadmap-named-nits AC-1 N2 parseRoadmap gives a line with only well-formed tokens no afterMalformed field', () => {
  assert.equal('afterMalformed' in nitItemOf('[ ] y (after: alpha/x, default/z, w.1)'), false);
  assert.equal('afterMalformed' in nitItemOf('[ ] y'), false);
});
test('roadmap-named-nits AC-1 N3 parseRoadmap reads an empty token and an unclosed list as no malformed token', () => {
  const trailing = nitItemOf('[ ] y (after: x, )');
  const empty = nitItemOf('[ ] y (after: )');
  const unclosed = nitItemOf('[ ] y (after: Alpha/x');
  assert.deepEqual(trailing.after, ['x']);
  assert.deepEqual(empty.after, []);
  assert.deepEqual(unclosed.after, []);
  assert.ok(unclosed.text.includes('(after: Alpha/x'), unclosed.text);
  for (const item of [trailing, empty, unclosed]) assert.equal('afterMalformed' in item, false);
});
test('roadmap-named-nits AC-1 N4 crossProblems names a malformed token after-malformed', () => {
  const problems = GUARD.crossProblems(listing({ alpha: ROUND_ONE('[ ] a1 (after: Alpha/x)') }));
  assert.deepEqual(problems.get('alpha').get('a1'), { why: 'after-malformed', params: { after: 'Alpha/x' } });
});
test('roadmap-named-nits AC-1 N5 crossProblems gives no after-malformed to well-formed tokens', () => {
  const problems = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] x'), alpha: ROUND_ONE('[ ] a1 (after: default/x, x)') }));
  assert.equal(problems.get('default').size, 0);
  assert.equal(problems.get('alpha').size, 0);
});
test('roadmap-named-nits AC-1 N6 crossProblems: a duplicate wins over a malformed token, and a malformed token over an unresolved qualified one', () => {
  const dup = GUARD.crossProblems(listing({ default: ROUND_ONE('[ ] x (after: Alpha/y)'), alpha: ROUND_ONE('[ ] x') }));
  assert.equal(dup.get('default').get('x').why, 'duplicate');
  const alone = GUARD.crossProblems(listing({ alpha: ROUND_ONE('[ ] a1 (after: beta/x, Alpha/y)') }));
  assert.deepEqual(alone.get('alpha').get('a1'), { why: 'after-malformed', params: { after: 'Alpha/y' } });
});
test('roadmap-named-nits AC-1 N7 a run blocks a line with a malformed token, says so once and never starts it', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: Alpha/x)') });
  const r = decided(root, 'alpha 2');
  const text = LINE_TEXT('after-malformed', { id: 'a1', after: 'Alpha/x' });
  assert.deepEqual(startsOf(r), []);
  assert.ok(events(r.stdout).includes(`▸ ${text}`), events(r.stdout).join('|'));
  assert.ok(jsonOf(r.stdout).end.reply.includes(text), jsonOf(r.stdout).end.reply);
  const again = doNext(root, ['--roadmap', 'alpha']);
  assert.ok(!events(again.stdout).some((l) => l.includes(text)), events(again.stdout).join('|'));
});
test('roadmap-named-nits AC-1 N8 a run of a line with only well-formed tokens says no after-malformed line', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1 (after: default/x)') }, { roadmap: ROUND_ONE('[ ] x') });
  const r = decided(root, 'alpha 2');
  const text = LINE_TEXT('after-malformed', { id: 'a1', after: 'default/x' });
  assert.ok(!events(r.stdout).some((l) => l.includes(text)), events(r.stdout).join('|'));
  assert.ok(!jsonOf(r.stdout).end.reply.includes(text), jsonOf(r.stdout).end.reply);
});
test('roadmap-named-nits AC-1 N9 line.after-malformed names the line and the token in both languages', () => {
  const en = render('en', 'line.after-malformed', { id: 'a1', after: 'Alpha/x' });
  const pt = render('pt-BR', 'line.after-malformed', { id: 'a1', after: 'Alpha/x' });
  for (const text of [en, pt]) {
    assert.ok(text.includes('a1') && text.includes('Alpha/x'), text);
    assert.ok(!text.includes('{'), text);
  }
  assert.notEqual(en, pt);
});

const declaredTwo = (a, b, state, why, params) => ({ declared: { [a]: { state, why, params: params(1) }, [b]: { state, why, params: params(2) } } });
test('roadmap-named-nits AC-2 R1 stateEntries reads each run file once per call whatever the number of ids, with the same entries', () => {
  const root = twoRoadmaps();
  const defaultFile = RUN.runFilePath(root);
  const alphaRun = RUN.runFilePath(root, 'alpha');
  writeRunAt(defaultFile, declaredTwo('d1', 'd2', 'blocked', 'tests-red', (n) => ({ phase: String(n) })));
  writeRunAt(alphaRun, declaredTwo('a1', 'a2', 'waiting-for-owner', 'waiting-pr-decision', () => ({ gate: 'decision' })));
  const call = (opts) => {
    let entries;
    const counts = countReads([defaultFile, alphaRun], () => { entries = CHANGE.stateEntries(root, { lang: 'en', env: cleanEnvLoop, gh: OFFLINE, ...opts }); });
    return { entries, counts };
  };
  const all = call({});
  assert.deepEqual(all.entries.map((e) => [e.change, e.state, e.reason.code]), [['a1', 'waiting-for-owner', 'waiting-pr-decision'], ['a2', 'waiting-for-owner', 'waiting-pr-decision'], ['d1', 'blocked', 'tests-red'], ['d2', 'blocked', 'tests-red']]);
  assert.deepEqual(all.counts, { [defaultFile]: 1, [alphaRun]: 1 }, `reads per run file: ${JSON.stringify(all.counts)}`);
  const one = call({ id: 'a2' });
  assert.deepEqual(one.entries.map((e) => e.change), ['a2']);
  assert.deepEqual(one.counts, { [defaultFile]: 1, [alphaRun]: 1 }, `reads per run file: ${JSON.stringify(one.counts)}`);
});
test('change-state-other-machine stateEntries with ids gives the entries of those ids in that order, reading each run file once, and throws when one of them cannot be read', () => {
  const root = twoRoadmaps();
  const defaultFile = RUN.runFilePath(root);
  const alphaRun = RUN.runFilePath(root, 'alpha');
  writeRunAt(defaultFile, declaredTwo('d1', 'd2', 'blocked', 'tests-red', (n) => ({ phase: String(n) })));
  writeRunAt(alphaRun, declaredTwo('a1', 'a2', 'waiting-for-owner', 'waiting-pr-decision', () => ({ gate: 'decision' })));
  const call = (opts) => {
    let entries;
    const counts = countReads([defaultFile, alphaRun], () => { entries = CHANGE.stateEntries(root, { lang: 'en', env: cleanEnvLoop, gh: OFFLINE, ...opts }); });
    return { entries, counts };
  };
  const listing = call({});
  const picked = call({ ids: ['d1', 'a2'] });
  assert.deepEqual(picked.entries.map((e) => [e.change, e.state, e.reason.code]), [['d1', 'blocked', 'tests-red'], ['a2', 'waiting-for-owner', 'waiting-pr-decision']], 'the entries of those ids, in that order');
  assert.deepEqual(picked.entries[0], call({ id: 'd1' }).entries[0], 'each entry is the one id gives');
  assert.deepEqual(picked.entries[1], call({ id: 'a2' }).entries[0], 'each entry is the one id gives');
  assert.deepEqual(picked.counts, { [defaultFile]: 1, [alphaRun]: 1 }, `reads per run file: ${JSON.stringify(picked.counts)}`);
  assert.deepEqual(call({ ids: [] }).entries, []);
  assert.throws(() => call({ ids: ['d1', 'nope'] }), /no change named nope/);
  assert.deepEqual(call({ id: 'a2', ids: ['d1'] }).entries.map((e) => e.change), ['a2'], 'id wins over ids');
  // No ids and no id: the listing as before, the other callers unchanged.
  assert.deepEqual(listing.entries.map((e) => e.change), ['a1', 'a2', 'd1', 'd2']);
  assert.deepEqual(call({ ids: null }).entries, listing.entries);
  assert.deepEqual(call({ ids: ['a1', 'a2', 'd1', 'd2'] }).entries, listing.entries, 'the listing\'s own ids give the listing\'s entries');
});
test('roadmap-named-nits AC-2 R2 runFileOfChange reads no run file with an index and reads them as before without one', () => {
  const root = twoRoadmaps();
  const defaultFile = RUN.runFilePath(root);
  const alphaRun = RUN.runFilePath(root, 'alpha');
  writeRunAt(defaultFile, { declared: { d1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  writeRunAt(alphaRun, { declared: { a1: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: { gate: 'decision' } } } });
  const index = RUN.runIndexOf(root);
  assert.deepEqual(index.map((e) => [e.name, e.file]), [['default', defaultFile], ['alpha', alphaRun]]);
  const pick = (id, withIndex) => {
    let file;
    const counts = countReads([defaultFile, alphaRun], () => { file = withIndex ? RUN.runFileOfChange(root, id, index) : RUN.runFileOfChange(root, id); });
    return { file, counts };
  };
  assert.deepEqual(pick('a1', true), { file: alphaRun, counts: { [defaultFile]: 0, [alphaRun]: 0 } });
  assert.deepEqual(pick('zz', true), { file: defaultFile, counts: { [defaultFile]: 0, [alphaRun]: 0 } });
  assert.deepEqual(pick('a1', false), { file: alphaRun, counts: { [defaultFile]: 1, [alphaRun]: 1 } });
});


// ---------------------------------------------------------------- board-run-index-nits: one run file index for the board, and the review's nits

// Invariant: the board reads the run files for its state facts once, from one index, whatever the number of its lines and unlisted changes, and gives the facts the state command gives; a lookup with an index reads no run file; of two malformed `after:` tokens the first is the one named. Layer: roadmap-loop.mjs#collectRoadmap, run-file.mjs#runFileOfChange and guard.mjs#crossProblems. Suite: roadmap-named-readers.

// The read-count world: alpha lists a1 to a3, the default roadmap d1; a1..an and o1..on (on no roadmap) are open changes. a1 is recorded in the default run, o1 in alpha's, the others in none.
const readWorld = (n) => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1', '[ ] a2', '[ ] a3') }, { roadmap: ROUND_ONE('[ ] d1') });
  const ids = Array.from({ length: n }, (_, i) => i + 1);
  put(root, Object.fromEntries(ids.flatMap((i) => [[`openspec/changes/a${i}/.openspec.yaml`, 'schema: devkit\n'], [`openspec/changes/o${i}/.openspec.yaml`, 'schema: devkit\n']])));
  commitAll(root, 'open changes');
  writeRunAt(RUN.runFilePath(root), { declared: { a1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  writeRunAt(RUN.runFilePath(root, 'alpha'), { declared: { o1: { state: 'waiting-for-owner', why: 'waiting-pr-decision', params: { gate: 'decision' } } } });
  return root;
};
const one = readWorld(1);
const three = readWorld(3);
// The collected facts of alpha and the reads of each run file it made, as `[default, alpha]`.
const collected = (root, opts) => {
  const files = [RUN.runFilePath(root), RUN.runFilePath(root, 'alpha')];
  let facts;
  const counts = countReads(files, () => { facts = LOOP.collectRoadmap(root, { env: cleanEnvLoop, lang: 'en', gh: OFFLINE, roadmap: 'alpha', ...opts }); });
  return { facts, reads: files.map((f) => counts[f]) };
};
// Today's facts of an id, as `stateEntries` builds them.
const factsNow = (root, id) => CHANGE.stateFactsOf(root, id, { roadmapIds: new Set(GUARD.listRoadmaps(root).roadmaps.flatMap((r) => r.rounds.flatMap((round) => round.items.map((i) => i.id)))) });

test('board-run-index-nits AC-1 I1 collectRoadmap with stages reads each run file as often for three open lines as for one, with today\'s stateFacts', () => {
  const single = collected(one, { stages: true });
  const triple = collected(three, { stages: true });
  assert.deepEqual(Object.keys(single.facts.actions), ['a1']);
  assert.deepEqual(Object.keys(triple.facts.actions), ['a1', 'a2', 'a3']);
  assert.deepEqual(triple.reads, single.reads, `reads [default, alpha]: ${JSON.stringify([single.reads, triple.reads])}`);
  for (const id of ['a1', 'a2', 'a3']) assert.deepEqual(triple.facts.stateFacts[id], factsNow(three, id), `facts of ${id}`);
  assert.notDeepEqual(triple.facts.stateFacts.a1, triple.facts.stateFacts.a2);
});

test('board-run-index-nits AC-1 I2 collectRoadmap with outside reads each run file as often for three unlisted changes as for one, with today\'s stateFacts', () => {
  const single = collected(one, { outside: true });
  const triple = collected(three, { outside: true });
  assert.deepEqual(Object.keys(single.facts.outsideFacts.actions), ['o1']);
  assert.deepEqual(Object.keys(triple.facts.outsideFacts.actions), ['o1', 'o2', 'o3']);
  assert.deepEqual(triple.reads, single.reads, `reads [default, alpha]: ${JSON.stringify([single.reads, triple.reads])}`);
  for (const id of ['o1', 'o2', 'o3']) assert.deepEqual(triple.facts.outsideFacts.stateFacts[id], factsNow(three, id), `facts of ${id}`);
  assert.notDeepEqual(triple.facts.outsideFacts.stateFacts.o1, triple.facts.outsideFacts.stateFacts.o2);
});

test('board-run-index-nits AC-1 I3 collectRoadmap with stages and outside reads each run file as often as with stages alone', () => {
  const both = collected(three, { stages: true, outside: true });
  const stagesOnly = collected(three, { stages: true });
  assert.deepEqual(Object.keys(both.facts.stateFacts), ['a1', 'a2', 'a3']);
  assert.deepEqual(Object.keys(both.facts.outsideFacts.stateFacts), ['o1', 'o2', 'o3']);
  assert.deepEqual(both.reads, stagesOnly.reads, `reads [default, alpha]: ${JSON.stringify([stagesOnly.reads, both.reads])}`);
});

test('board-run-index-nits AC-2 R3 runFileOfChange with an index gives the roadmap\'s run file for an id on its line recorded in no run file, reading no run file', () => {
  const root = twoRoadmaps();
  const defaultFile = RUN.runFilePath(root);
  const alphaRun = RUN.runFilePath(root, 'alpha');
  writeRunAt(defaultFile, { declared: { d1: { state: 'blocked', why: 'tests-red', params: { phase: '1' } } } });
  writeRunAt(alphaRun);
  const index = RUN.runIndexOf(root);
  let file;
  const counts = countReads([defaultFile, alphaRun], () => { file = RUN.runFileOfChange(root, 'a1', index); });
  assert.equal(file, alphaRun);
  assert.deepEqual(counts, { [defaultFile]: 0, [alphaRun]: 0 });
  assert.equal(RUN.runFileOfChange(root, 'a1'), alphaRun);
});

test('board-run-index-nits AC-3 N10 crossProblems names the first of two malformed after tokens on one line', () => {
  const line = '[ ] a1 (after: Alpha/x, Beta/y)';
  assert.deepEqual(nitItemOf(line).afterMalformed, ['Alpha/x', 'Beta/y']);
  assert.deepEqual(GUARD.crossProblems(listing({ alpha: ROUND_ONE(line) })).get('alpha').get('a1'), { why: 'after-malformed', params: { after: 'Alpha/x' } });
});

// ---------------------------------------------------------------- the run index's small lines (no-session-lost-names-roadmap)

// Invariant (AC-8): a collection that asks for no state facts reads each run file one time fewer than one that does. Layer: roadmap-loop.mjs#collectRoadmap. Suite: roadmap-named-readers.
test('lost-names AC-8 collectRoadmap with neither stages nor outside reads each run file one time fewer than with stages', () => {
  assert.deepEqual(collected(three, {}).reads, [0, 1]);
  assert.deepEqual(collected(three, { stages: true }).reads, [1, 2]);
});

// Invariant (AC-8): with an index, a run file the index lacks is not read and gives the facts of an empty run. Layer: change-loop.mjs#stateFactsOf. Suite: roadmap-named-readers.
test('lost-names AC-8 stateFactsOf with an index reads no named run file the index lacks and gives an empty run\'s facts', () => {
  const root = projectWithRoadmaps({ alpha: ROUND_ONE('[ ] a1', '[ ] a2', '[ ] a3') }, { roadmap: ROUND_ONE('[ ] d1') });
  writeRunAt(RUN.runFilePath(root), {});
  const alphaFile = RUN.runFilePath(root, 'alpha');
  const index = RUN.runIndexOf(root);
  assert.equal(index.some((e) => e.file === alphaFile), false, 'the index has no alpha entry');
  const ids = ['a1', 'a2', 'a3'];
  const roadmapIds = new Set([...ids, 'd1']);
  const factsOfIds = (opts) => {
    let facts;
    const counts = countReads([alphaFile], () => { facts = ids.map((id) => CHANGE.stateFactsOf(root, id, { roadmapIds, ...opts })); });
    return { facts, reads: counts[alphaFile] };
  };
  const empty = ids.map((id) => CHANGE.runFactsOf(RUN.emptyRun(), id, { onRoadmap: true }));
  assert.deepEqual(factsOfIds({ index }), { facts: empty, reads: 0 });
  assert.deepEqual(factsOfIds({}), { facts: empty, reads: 3 });
});
