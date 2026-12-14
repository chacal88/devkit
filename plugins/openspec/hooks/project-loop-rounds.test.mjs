// node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs
// project-loop.test.mjs, part 3 of 4 (fast-suite D-6): its sections "rounds (D-7)" to "the skills (D-14, phase 4)", lines 1337 to 1905 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in project-loop-fixtures.mjs.
// The header of the file before the split: project-phases: the `devkit-project` schema, the slice's records, the checker's reading of them (phase 1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import * as FC from './flow-check.mjs';
import * as CL from './change-loop.mjs';
import * as PL from './project-loop.mjs';
import * as RL from './roadmap-loop.mjs';
import {
  HERE, PLUGIN_SCHEMAS, IDENT, ENV, flowOf, BASE_ROADMAP, header, gitq, put, commitAll, bothCi, failsWith, hook, prCreate, OFFLINE, FIVE,
  ROUNDS_BLOCK, headOf2, body, lp, startP, act, scriptedGh, GREEN, prOf, loopProject, openIn, rec, roadmapRecord, settle, verdictFor, readySlice,
  abs, openPr, between, archivedDirOf,
} from './project-loop-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---------------------------------------------------------------- rounds (D-7)

const roadmapOf = (wt) => readFileSync(join(wt, 'openspec', 'roadmap.md'), 'utf8');
// A slice at the roadmap stage with `block` between the markers and the record's result; returns its worktree.
function roundsSlice(t, block = ROUNDS_BLOCK, result = 'passed', slice = 'billing') {
  const wt = openIn(t, slice);
  settle(wt, slice, FIVE.slice(0, 4));
  rec(wt, slice, 'roadmap', result, roadmapRecord(result, block));
  return wt;
}
const roundsRun = (wt, extra = [], opts = {}) => lp(wt, ['rounds', 'billing', ...extra], opts);

test('project-loop rounds: a valid block is checked and nothing is written', () => {
  const t = loopProject();
  const wt = roundsSlice(t, ROUNDS_BLOCK, 'pending');
  const before = [roadmapOf(wt), gitq(wt, 'status', '--porcelain')];
  const r = roundsRun(wt);
  assert.equal(r.code, 0, r.stdout);
  const b = body(r);
  assert.deepEqual([b.result, b.ids], ['rounds-ok', ['invoice-export', 'invoice-mail']]);
  assert.equal(b.reply, CL.render('en', 'rounds-ok', { id: 'billing', list: 'invoice-export, invoice-mail (after: invoice-export)' }));
  assert.deepEqual([roadmapOf(wt), gitq(wt, 'status', '--porcelain')], before);
});

test('project-loop rounds: each refusal of the grammar exits 2 and writes nothing', () => {
  const bad = [
    ['no round or item', 'just some text\n', /text outside rounds|no round/],
    ['a round with no item', '## Round 2: empty\n', /no change/],
    ['text outside rounds', '## Round 2: a\n- [ ] one-change — x\nstray words\n', /stray words/],
    ['a ticked item', '## Round 2: a\n- [x] one-change — x\n', /one-change.*ticked/],
    ['an id that fails the name rule', '## Round 2: a\n- [ ] Bad_Id — x\n', /Bad_Id/],
    ['an id twice', '## Round 2: a\n- [ ] one-change — x\n- [ ] one-change — y\n', /one-change.*twice/],
    ['an id already on the roadmap', '## Round 2: a\n- [ ] first — x\n', /first.*already/],
    ['an after that names nothing known', '## Round 2: a\n- [ ] one-change (after: ghost) — x\n', /ghost/],
    ['an after that names a later line', '## Round 2: a\n- [ ] one-change (after: two-change) — x\n- [ ] two-change — y\n', /two-change/],
  ];
  for (const [what, block, pattern] of bad) {
    const t = loopProject();
    const wt = roundsSlice(t, block);
    const before = [roadmapOf(wt), gitq(wt, 'status', '--porcelain')];
    for (const extra of [[], ['--write']]) {
      const r = roundsRun(wt, extra);
      assert.equal(r.code, 2, `${what} ${extra}: ${r.stdout}`);
      const b = body(r);
      assert.equal(b.result, 'rounds-invalid', what);
      assert.match(b.reply, pattern, what);
      assert.ok(b.problems.length > 0, what);
    }
    assert.deepEqual([roadmapOf(wt), gitq(wt, 'status', '--porcelain')], before, what);
  }
});

test('project-loop rounds: an after that names the roadmap, an archived change or an earlier line is accepted', () => {
  const t = loopProject();
  const block = '## Round 2: a\n- [ ] one-change (after: first) — on the roadmap\n- [ ] two-change (after: one-change, old-done) — earlier line and archived\n';
  const wt = roundsSlice(t, block);
  const r = roundsRun(wt, [], { gh: scriptedGh({ archived: ['2026-01-01-old-done'] }) });
  assert.equal(r.code, 0, r.stdout);
  assert.equal(roundsRun(wt).code, 2, 'without the archive listing the archived id is unknown');
});

test('project-loop rounds: a record that is missing, not applicable or without markers is exit 3', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  settle(wt, 'billing', FIVE.slice(0, 4));
  for (const text of [null, roadmapRecord('not-applicable'), `${header('roadmap', 'passed')}\n## Rounds to append\nno markers\n`]) {
    if (text !== null) rec(wt, 'billing', 'roadmap', 'passed', text);
    const r = roundsRun(wt, ['--write']);
    assert.equal(r.code, 3, String(text));
    assert.equal(body(r).reply, CL.render('en', 'rounds-missing', { id: 'billing' }));
  }
  assert.equal(roadmapOf(wt), BASE_ROADMAP, 'not applicable is never written');
});

test('project-loop rounds: --write is refused while the record is pending', () => {
  const t = loopProject();
  const wt = roundsSlice(t, ROUNDS_BLOCK, 'pending');
  const r = roundsRun(wt, ['--write']);
  assert.equal(r.code, 2);
  assert.deepEqual([body(r).result, body(r).reply], ['rounds-not-approved', CL.render('en', 'rounds-not-approved', { id: 'billing' })]);
  assert.equal(roadmapOf(wt), BASE_ROADMAP);
});

test('project-loop rounds: --write appends the block keeping every old byte, and a second --write writes nothing', () => {
  const t = loopProject();
  const wt = roundsSlice(t);
  const old = roadmapOf(wt);
  const r = roundsRun(wt, ['--write']);
  assert.equal(r.code, 0, r.stdout);
  assert.equal(body(r).result, 'rounds-ok');
  assert.equal(roadmapOf(wt), `${old}\n${ROUNDS_BLOCK}`);
  const again = roundsRun(wt, ['--write']);
  assert.equal(again.code, 0);
  assert.deepEqual([body(again).result, body(again).reply], ['rounds-already', CL.render('en', 'rounds-already', { id: 'billing' })]);
  assert.equal(roadmapOf(wt), `${old}\n${ROUNDS_BLOCK}`);
  const roadmap = RL.main(['status', '--lang', 'en', '--load-limit', '80'], { cwd: wt, env: ENV, stdin: '', gh: OFFLINE, load: () => 10 });
  assert.match(roadmap.stdout, /invoice-export/);
});

// multi-roadmaps AC-13. Invariant: a slice's rounds go to the default roadmap only, whatever named roadmaps the project holds. Layer: project-loop.mjs#roundsCommand. Suite: project-loop-rounds.
test('project-loop rounds: --write with openspec/roadmaps/alpha.md present appends to openspec/roadmap.md and leaves alpha.md byte for byte (AC-13)', () => {
  const alpha = '# Alpha\n\n## Round 1\n- [ ] a1\n';
  const t = loopProject({ files: { 'openspec/roadmaps/alpha.md': alpha } });
  const wt = roundsSlice(t);
  const old = roadmapOf(wt);
  const r = roundsRun(wt, ['--write']);
  assert.equal(r.code, 0, r.stdout);
  assert.equal(roadmapOf(wt), `${old}\n${ROUNDS_BLOCK}`);
  assert.equal(readFileSync(join(wt, 'openspec', 'roadmaps', 'alpha.md'), 'utf8'), alpha);
});

test('project-loop rounds: --write adds a newline when the file lacks one and creates the file when absent', () => {
  const t = loopProject({ files: { 'openspec/roadmap.md': '# Roadmap\n\n## Round 1\n- [ ] first' } });
  const wt = roundsSlice(t);
  assert.equal(roundsRun(wt, ['--write']).code, 0);
  assert.equal(roadmapOf(wt), `# Roadmap\n\n## Round 1\n- [ ] first\n\n${ROUNDS_BLOCK}`);
  const none = loopProject();
  const wt2 = roundsSlice(none);
  rmSync(join(wt2, 'openspec', 'roadmap.md'));
  assert.equal(roundsRun(wt2, ['--write']).code, 0);
  assert.equal(roadmapOf(wt2), `# Roadmap\n\n${ROUNDS_BLOCK}`);
});

// ---------------------------------------------------------------- record-review (D-8)

test('project-loop review: an approved or declined verdict for HEAD is recorded as passed, any other as failed', () => {
  for (const [word, result] of [['APPROVED', 'passed'], ['DECLINED', 'passed'], ['REJECTED', 'failed']]) {
    const t = loopProject();
    const wt = readySlice(t);
    const sha = headOf2(wt);
    verdictFor(wt, 'billing', sha, word);
    const verdictText = readFileSync(join(wt, 'openspec/changes/billing/reviews/adr-reviewer.md'), 'utf8');
    const r = lp(wt, ['record-review', 'billing']);
    assert.equal(r.code, 0, r.stdout);
    const text = readFileSync(join(wt, 'openspec/changes/billing/review.md'), 'utf8');
    assert.equal(text.split('\n')[0], `<!-- devkit-stage review result=${result} attempt=1 commit=${sha} -->`, word);
    assert.match(text, /^## Verdict$/m);
    assert.match(text, new RegExp(`${word}`));
    assert.match(text, /openspec\/changes\/billing\/reviews\/adr-reviewer\.md/);
    assert.equal(readFileSync(join(wt, 'openspec/changes/billing/reviews/adr-reviewer.md'), 'utf8'), verdictText, 'the verdict file stays as written');
    assert.deepEqual([body(r).result, body(r).verdict, body(r).attempt], [result, word, 1]);
  }
});

test('project-loop review: the attempt is one more than the replaced header\'s', () => {
  const t = loopProject();
  const wt = readySlice(t);
  verdictFor(wt, 'billing', headOf2(wt), 'REJECTED');
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  assert.match(readFileSync(join(wt, 'openspec/changes/billing/review.md'), 'utf8').split('\n')[0], /result=failed attempt=2 /);
});

test('project-loop review: a verdict that is missing, has no verdict word, no commit or another commit is refused', () => {
  const t = loopProject();
  const wt = readySlice(t);
  const file = 'openspec/changes/billing/reviews/adr-reviewer.md';
  const cases = [
    [null, 'no-verdict-file'],
    ['Commit: ' + headOf2(wt) + '\n\n# x\n', 'no-verdict'],
    ['Verdict: APPROVED\n\n# x\n', 'no-commit'],
    ['Verdict: APPROVED\nCommit: ' + '1'.repeat(40) + '\n\n# x\n', 'other-commit'],
  ];
  for (const [text, why] of cases) {
    if (text !== null) put(wt, { [file]: text });
    const r = lp(wt, ['record-review', 'billing']);
    assert.equal(r.code, 2, why);
    assert.deepEqual([body(r).result, body(r).reply], ['verdict-unusable', CL.render('en', 'verdict-unusable', { id: 'billing', why })], why);
    assert.equal(existsSync(join(wt, 'openspec/changes/billing/review.md')), false, 'nothing recorded');
  }
});

test('project-loop review: followups 8: a verdict recorded with uncommitted changes is refused and nothing is recorded', () => {
  const t = loopProject();
  const wt = readySlice(t);
  for (const sha of [headOf2(wt), '1'.repeat(40)]) {
    verdictFor(wt, 'billing', `${sha} (uncommitted changes)`);
    const en = lp(wt, ['record-review', 'billing']);
    assert.equal(en.code, 2, sha);
    assert.equal(body(en).result, 'verdict-unusable', sha);
    assert.equal(body(en).reply, CL.render('en', 'verdict-unusable', { id: 'billing', why: 'uncommitted' }), sha);
    assert.equal(existsSync(join(wt, 'openspec/changes/billing/review.md')), false, 'nothing recorded');
    const pt = lp(wt, ['record-review', 'billing'], { lang: 'pt-BR' });
    assert.equal(pt.code, 2, sha);
    assert.equal(body(pt).reply, CL.render('pt-BR', 'verdict-unusable', { id: 'billing', why: 'uncommitted' }), sha);
    assert.notEqual(body(pt).reply, body(en).reply, sha);
    assert.equal(existsSync(join(wt, 'openspec/changes/billing/review.md')), false, 'nothing recorded');
  }
});

// ---------------------------------------------------------------- archive (D-9)

test('project-loop archive: it is refused while a stage is unsettled and leaves the folder active', () => {
  const t = loopProject();
  const wt = readySlice(t);
  const r = lp(wt, ['archive', 'billing']);
  assert.equal(r.code, 2);
  const b = body(r);
  assert.equal(b.result, 'archive-refused');
  assert.match(b.reply, /the slice cannot be archived yet: the ADR review not settled/);
  assert.equal(existsSync(join(wt, 'openspec/changes/billing')), true);
  assert.deepEqual(readdirSync(join(wt, 'openspec/changes/archive')).filter((n) => n !== '.gitkeep'), []);
});

// Invariant: a slice whose stage check cannot read its stages (lost marker, read as previous script) gets, from `status`, `next`, `wait` and `archive`, the one reason that names the file to restore and `/devkit project`, in both languages, and a readable slice and a change keep what they had. Layer: project-loop.mjs#unreadableOf through `PL.main` and `PL.runCommand`. Suite: project-loop-rounds.
const LOST = 'openspec/changes/billing/business.md';

// A slice with its review recorded whose business.md then lost its header; `pinned: false` also drops the pin `open` writes, `machine: false` the machine line. Returns its worktree.
function unreadableSlice(t, { pinned = true, machine = true } = {}) {
  const wt = readySlice(t);
  verdictFor(wt, 'billing', headOf2(wt));
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  const config = 'openspec/changes/billing/.openspec.yaml';
  const yaml = readFileSync(join(wt, config), 'utf8');
  assert.match(yaml, /^x-devkit-flow: 1$/m);
  assert.match(yaml, /^x-devkit-machine: /m);
  let edited = yaml;
  if (!pinned) edited = edited.replace(/^x-devkit-flow:.*\n?/m, '');
  if (!machine) edited = edited.replace(/^x-devkit-machine:.*\n?/m, '');
  put(wt, { [LOST]: '# business\n', ...(edited === yaml ? {} : { [config]: edited }) });
  commitAll(wt, 'the slice the check cannot read');
  return wt;
}
// The archive refused in both languages with the checker's reason `why`, the folder still active and nothing archived.
function refusedWith(wt, why) {
  for (const lang of ['en', 'pt-BR']) {
    const r = lp(wt, ['archive', 'billing'], { lang });
    assert.equal(r.code, 2, r.stdout + r.stderr);
    assert.deepEqual(body(r), { version: 1, slice: 'billing', result: 'archive-refused', reply: CL.render(lang, 'blocked', { id: 'billing', ...why }) });
    assert.equal(existsSync(join(wt, 'openspec/changes/billing')), true);
    assert.deepEqual(readdirSync(join(wt, 'openspec/changes/archive')).filter((n) => n !== '.gitkeep'), []);
  }
}

test('null-stages AC-2 archive: a slice whose first stage file lost its marker is refused archive-refused with the checker\'s reason and stays active', () => {
  const t = loopProject();
  refusedWith(unreadableSlice(t), { why: 'slice-marker-missing', file: 'openspec/changes/billing/business.md' });
});

test('null-stages AC-2 archive: a slice begun under the previous script is refused archive-refused with the checker\'s reason and stays active', () => {
  const t = loopProject();
  refusedWith(unreadableSlice(t, { pinned: false }), { why: 'slice-marker-missing', file: 'openspec/changes/billing/business.md' });
});

// `status` of an unreadable slice in both languages: the title, the machine line when the metadata names one, and the line naming the file.
function statusNamesTheFile(wt, { machine = true } = {}) {
  for (const lang of ['en', 'pt-BR']) {
    const r = lp(wt, ['status', 'billing'], { lang });
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.deepEqual(r.stdout.trimEnd().split('\n'), [
      CL.render(lang, 'slice-title', { id: 'billing' }),
      ...(machine ? [CL.render(lang, 'slice-machine', { machine: CL.thisMachine() })] : []),
      CL.render(lang, 'slice-unreadable', { id: 'billing', file: LOST }),
    ]);
  }
}

test('slice-unreadable AC-1 status of a slice whose first stage file lost its marker prints the title, the machine line and the line that names the file, and no stage line', () => {
  const t = loopProject();
  statusNamesTheFile(unreadableSlice(t));
});

test('slice-unreadable AC-1 status of a slice read as begun under the previous script prints the same three lines', () => {
  const t = loopProject();
  statusNamesTheFile(unreadableSlice(t, { pinned: false }));
});

test('slice-unreadable AC-1 status of an unreadable slice whose metadata names no machine prints the title and the file\'s line only', () => {
  const t = loopProject();
  statusNamesTheFile(unreadableSlice(t, { machine: false }), { machine: false });
});

// `next` of an unreadable slice in both languages: the blocked end with exit 2 and the reply that names the file and /devkit project.
function nextEndsBlocked(wt) {
  for (const lang of ['en', 'pt-BR']) {
    const r = lp(wt, ['next', '--slice', 'billing'], { lang });
    assert.equal(r.code, 2, r.stdout + r.stderr);
    const b = body(r);
    assert.deepEqual([b.kind, b.end.state, b.end.why, b.stage], ['end', 'blocked', 'slice-marker-missing', 'business']);
    assert.equal(b.reply, CL.render(lang, 'blocked', { id: 'billing', why: 'slice-marker-missing', file: LOST }));
    assert.ok(b.reply.includes(LOST), b.reply);
    assert.ok(b.reply.includes('/devkit project billing'), b.reply);
    assert.ok(!b.reply.includes('/ship-change'), b.reply);
  }
}

test('slice-unreadable AC-2 AC-3 next of a slice whose first stage file lost its marker ends blocked with exit 2 and the reply that names the file and /devkit project, in both languages', () => {
  const t = loopProject();
  nextEndsBlocked(unreadableSlice(t));
});

test('slice-unreadable AC-2 AC-3 next of a slice read as begun under the previous script ends the same way, naming the same file, in both languages', () => {
  const t = loopProject();
  nextEndsBlocked(unreadableSlice(t, { pinned: false }));
});

test('slice-unreadable AC-2 wait --slice returns the blocked end of either unreadable slice at once', async () => {
  for (const pinned of [true, false]) {
    const t = loopProject();
    const wt = unreadableSlice(t, { pinned });
    const r = await PL.runCommand(['wait', '--slice', 'billing', '--lang', 'en', '--interval', '5'],
      { cwd: wt, env: ENV, gh: OFFLINE, sleep: async () => { throw new Error('no wait'); } });
    assert.equal(r.code, 2, `pinned ${pinned}: ${r.stdout}${r.stderr}`);
    assert.equal(body(r).end.why, 'slice-marker-missing', `pinned ${pinned}`);
    assert.equal(body(r).reply, CL.render('en', 'blocked', { id: 'billing', why: 'slice-marker-missing', file: LOST }), `pinned ${pinned}`);
  }
});

test('slice-unreadable AC-3 the two slice texts name the file, the line to restore and /devkit project, and neither /ship-change nor git, in both languages', () => {
  assert.equal(CL.MESSAGES.en['slice-unreadable'],
    'The stages cannot be read: the first line of {file}, its devkit-stage comment, is missing. Restore that line from the last commit of that file that has it, then type /devkit project {id}.');
  assert.equal(CL.MESSAGES.en['blocked-why.slice-marker-missing'],
    'the first line of {file}, its devkit-stage comment, is missing: restore that line from the last commit of that file that has it, then type /devkit project {id}');
  for (const key of ['slice-unreadable', 'blocked-why.slice-marker-missing']) {
    for (const lang of ['en', 'pt-BR']) {
      const text = CL.render(lang, key, { id: 'billing', file: LOST });
      for (const part of [LOST, 'devkit-stage', '/devkit project billing']) assert.ok(text.includes(part), `${lang} ${key} lacks ${part}: ${text}`);
      assert.ok(!text.includes('/ship-change'), `${lang} ${key}: ${text}`);
      assert.ok(!/\bgit\b/.test(text), `${lang} ${key}: ${text}`);
    }
    assert.notEqual(CL.MESSAGES['pt-BR'][key], CL.MESSAGES.en[key], key);
  }
});

test('slice-unreadable AC-4 a change keeps its two texts: the previous script and the lost marker still say /ship-change, in both languages', () => {
  const kept = {
    en: [
      'it began under the previous script; finish it with /ship-change {id}',
      'the first line of {file}, its devkit-stage comment, is missing: restore it from the last commit of that file that has it; a change that did begin under the previous script never had one and is finished with /ship-change {id}',
    ],
    'pt-BR': [
      'ela começou no roteiro anterior; termine-a com /ship-change {id}',
      'falta a primeira linha de {file}, o comentário devkit-stage: restaure-a a partir do último commit desse arquivo que a tem; uma change que começou mesmo no roteiro anterior nunca teve essa linha e é terminada com /ship-change {id}',
    ],
  };
  for (const [lang, [previous, lost]] of Object.entries(kept)) {
    assert.equal(CL.MESSAGES[lang]['blocked-why.previous-script'], previous, lang);
    assert.equal(CL.MESSAGES[lang]['blocked-why.marker-missing'], lost, lang);
  }
});

test('slice-unreadable AC-5 a readable slice: status lists the five stages, next gives the archive step and archive archives the folder', () => {
  const t = loopProject();
  const wt = readySlice(t);
  verdictFor(wt, 'billing', headOf2(wt));
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  const status = lp(wt, ['status', 'billing']);
  assert.equal(status.code, 0, status.stdout + status.stderr);
  assert.deepEqual(status.stdout.trimEnd().split('\n'), ['Slice billing', `Machine: ${CL.thisMachine()}`, 'Business: passed', 'Domain model: passed',
    'Architecture: passed', 'Implementation plan: passed', 'Roadmap: passed', 'next: the pull request']);
  const next = lp(wt, ['next', '--slice', 'billing']);
  assert.equal(next.code, 0, next.stdout + next.stderr);
  assert.deepEqual([body(next).kind, body(next).step, body(next).stage], ['session', 'archive', 'delivery']);
  const archived = lp(wt, ['archive', 'billing']);
  assert.equal(archived.code, 0, archived.stdout + archived.stderr);
  assert.equal(body(archived).result, 'archived');
});

test('project-loop archive: with every stage settled it archives the folder on the branch', () => {
  const t = loopProject();
  const wt = readySlice(t);
  verdictFor(wt, 'billing', headOf2(wt));
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  const r = lp(wt, ['archive', 'billing']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(body(r).reply, CL.render('en', 'archived-slice', { id: 'billing' }));
  assert.equal(existsSync(join(wt, 'openspec/changes/billing')), false);
  assert.match(readdirSync(join(wt, 'openspec/changes/archive')).filter((n) => n !== '.gitkeep').join(','), /^\d{4}-\d{2}-\d{2}-billing$/);
  assert.equal(lp(wt, ['archive', 'billing']).code, 3, 'an archived slice is not active');
});

// Invariant: the slice archive runs the link rewrite of archive-links.mjs on the moved folder, keeps its output, and turns a failed rewrite after the move into a usage error that says the folder moved. Layer: project-loop.mjs#archiveCommand. Suite: project-loop-rounds.
const LINKS = '\n[vision](../../../docs/design/billing/1-business-vision.md)\n[roadmap](roadmap.md)\n[site](https://example.com/x.md)\n';

// The slice of readySlice whose business.md also holds LINKS, `extra` committed with it, its review recorded at that commit.
function linkedSlice(t, extra = {}) {
  const wt = readySlice(t);
  rec(wt, 'billing', 'business', 'passed', header('business') + LINKS);
  put(wt, extra);
  commitAll(wt, 'links');
  verdictFor(wt, 'billing', headOf2(wt));
  const recorded = lp(wt, ['record-review', 'billing']);
  assert.equal(recorded.code, 0, recorded.stdout + recorded.stderr);
  return wt;
}

test('project-archive-rewrite-links AC-1 AC-2 AC-3 the slice archive rewrites the link that left the folder, leaves the others and prints the same body', () => {
  const t = loopProject();
  const wt = linkedSlice(t);
  const r = lp(wt, ['archive', 'billing']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '');
  assert.deepEqual(Object.keys(body(r)), ['version', 'slice', 'result', 'reply']);
  assert.deepEqual(body(r), { version: 1, slice: 'billing', result: 'archived', reply: CL.render('en', 'archived-slice', { id: 'billing' }) });
  assert.equal(readFileSync(join(archivedDirOf(wt), 'business.md'), 'utf8'), header('business') + LINKS.replace('../../../docs/', '../../../../docs/'));
  assert.equal(existsSync(resolve(archivedDirOf(wt), '../../../../docs/design/billing/1-business-vision.md')), true);
});

test('project-archive-rewrite-links AC-4 a rewrite that fails after the move exits 3 with the helper\'s message and says the folder was already moved', () => {
  const t = loopProject();
  const older = 'openspec/changes/archive/2020-01-01-billing/notes.md';
  const notes = '[vision](../../../docs/design/billing/1-business-vision.md)\n';
  const wt = linkedSlice(t, { [older]: notes });
  const r = lp(wt, ['archive', 'billing']);
  assert.equal(r.code, 3, r.stdout + r.stderr);
  const helper = 'more than one archived folder of billing under openspec/changes/archive/: 2020-01-01-billing, ';
  assert.ok(body(r).error.includes(helper), body(r).error);
  assert.ok(body(r).error.includes('the slice folder billing was already moved by openspec archive'), body(r).error);
  assert.equal(body(r).reply, CL.render('en', 'project-unreadable'));
  assert.ok(r.stderr.startsWith('project-loop: '), r.stderr);
  assert.ok(r.stderr.includes(helper), r.stderr);
  assert.equal(existsSync(join(wt, 'openspec/changes/billing')), false);
  const archive = join(wt, 'openspec/changes/archive');
  const moved = readdirSync(archive).filter((n) => /^\d{4}-\d{2}-\d{2}-billing$/.test(n) && n !== '2020-01-01-billing');
  assert.equal(moved.length, 1, moved.join(','));
  assert.equal(readFileSync(join(archive, moved[0], 'business.md'), 'utf8'), header('business') + LINKS);
  assert.equal(readFileSync(join(wt, older), 'utf8'), notes);
});

// ---------------------------------------------------------------- status (D-10)

// Invariant: the readout lists its title, then the machine of its claim when it has one, then one line per stage, and nothing after the five while a stage is open.
test('project-loop status: one line per stage with passed, not applicable, ready and blocked, and nothing after the five', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  rec(wt, 'billing', 'business', 'passed');
  rec(wt, 'billing', 'domain-model', 'not-applicable');
  const r = lp(t.main, ['status', 'billing']);
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(r.stdout.trimEnd().split('\n'), [
    'Slice billing', `Machine: ${CL.thisMachine()}`, 'Business: passed', 'Domain model: not applicable', `Architecture: ready (${FC.reasonText('en', 'no-file', { file: 'architecture.md' })})`,
    'Implementation plan: blocked', 'Roadmap: blocked',
  ]);
  const pt = lp(t.main, ['status', 'billing'], { lang: 'pt-BR' }).stdout.split('\n');
  assert.deepEqual([pt[0], pt[1], pt[2], pt[3], pt[5], pt[6]], ['Fatia billing', `Máquina: ${CL.thisMachine()}`, 'Negócio: passou', 'Modelo de domínio: não se aplica', 'Plano de implementação: bloqueada', 'Roadmap: bloqueada']);
  assert.match(pt[4], /^Arquitetura: pronta \(/);
});

test('project-loop status: the line after the five names the ADR review, the pull request or delivered', () => {
  const t = loopProject();
  const wt = readySlice(t);
  assert.equal(lp(t.main, ['status', 'billing']).stdout.trimEnd().split('\n').at(-1), 'next: the ADR review');
  verdictFor(wt, 'billing', headOf2(wt));
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  assert.equal(lp(wt, ['archive', 'billing']).code, 0);
  commitAll(wt, 'archive');
  const pr = scriptedGh({ pr: prOf(wt), checks: GREEN });
  const lines = lp(t.main, ['status', 'billing'], { gh: pr }).stdout.trimEnd().split('\n');
  assert.equal(lines.at(-1), 'pull request #7: waits for you', 'ship merge with auto-merge off waits for the session');
  const merged = lp(t.main, ['status', 'billing'], { gh: scriptedGh({ pr: prOf(wt, { state: 'MERGED' }) }) }).stdout.trimEnd().split('\n');
  assert.equal(merged.at(-1), 'delivered');
});

// ---------------------------------------------------------------- wait (D-9)

test('project-loop wait: it ends when the decision changes and holds no state', async () => {
  const t = loopProject();
  const { wt } = openPr(t, {}, { over: { autoMergeRequest: { enabledAt: 'now' } } });
  let polls = 0;
  const gh = scriptedGh({ checks: GREEN, pr: () => { polls += 1; return prOf(wt, polls < 3 ? { autoMergeRequest: { enabledAt: 'now' } } : { state: 'MERGED' }); } });
  const slept = [];
  const r = await PL.runCommand(['wait', '--slice', 'billing', '--lang', 'en', '--interval', '5'], { cwd: t.main, env: ENV, gh, sleep: async (s) => { slept.push(s); } });
  assert.equal(r.code, 0);
  const a = body(r);
  assert.deepEqual([a.kind, a.end.state, a.end.why], ['end', 'delivered', 'project-delivered']);
  assert.deepEqual(slept, [5, 5]);
  const first = await PL.runCommand(['wait', '--slice', 'billing', '--lang', 'en'], { cwd: t.main, env: ENV, gh: scriptedGh({ checks: GREEN, pr: prOf(wt, { state: 'MERGED' }) }), sleep: async () => { throw new Error('no wait'); } });
  assert.equal(body(first).end.state, 'delivered', 'a decision that is not a wait comes back at once');
  const slow = await PL.runCommand(['wait', '--slice', 'billing', '--lang', 'en', '--interval', '1'], { cwd: t.main, env: ENV, gh });
  assert.equal(slow.code, 3, 'an interval under the minimum is a usage error');
});

// ---------------------------------------------------------------- the messages (D-13)

const NEW_KEYS = ['project-opened', 'project-resumed', 'project-choose', 'project-name-needed', 'project-done-already', 'project-folder-exists', 'is-slice', 'is-change', 'project-waiting-github',
  'design-pack-missing', 'phase-approval', 'rounds-approval', 'rounds-invalid', 'rounds-not-approved', 'project-plan-mode', 'project-pr-mode', 'project-delivered',
  'project-delivered-no-rounds', 'where.slice-pr', 'where.slice-archived', 'project-not-found', 'rounds-missing', 'rounds-ok', 'rounds-already', 'archived-slice',
  'verdict-unusable', 'project-unreadable', 'slice-title', 'slice-passed', 'slice-na', 'slice-ready', 'slice-blocked', 'slice-next-review', 'slice-next-pr', 'slice-pr',
  'slice-delivered', 'state.github', 'state.owner', 'state.blocked', 'verdict-unusable', 'blocked-why.checks-failing', 'blocked-why.merge-setup-missing',
  'blocked-why.branch-conflict', 'blocked-why.archive-refused', 'blocked-why.undeclared-stage',
  'slice-unreadable', 'blocked-why.slice-marker-missing'];

test('project-loop start: every new message key renders in both languages with no internal term', () => {
  const projectFlow = flowOf(PLUGIN_SCHEMAS);
  const internal = [...new Set([...projectFlow.stages.flatMap((s) => [s.id, s.role, ...(s.skills ?? [])]), 'project-loop', 'change-loop', 'devkit-core', 'devkit-openspec', 'devkit-lite', 'progressKey', 'reasonCode'])]
    .filter((n) => n.includes('-'));
  assert.ok(internal.includes('domain-model') && internal.includes('adr-reviewer'));
  const sample = { id: 'billing', n: 2, list: 'one, two', number: 7, where: 'next is the domain model', stage: 'Domain model', base: 'main', state: 'github', why: 'no-commit', what: 'merge', file: 'the file' };
  for (const lang of ['en', 'pt-BR']) {
    for (const key of NEW_KEYS) {
      assert.ok(CL.MESSAGES[lang][key] !== undefined, `${lang} has ${key}`);
      const text = key.startsWith('blocked-why.') ? CL.render(lang, 'blocked', { ...sample, why: key.slice('blocked-why.'.length) }) : CL.render(lang, key, sample);
      assert.ok(text.length > 0 && !/undefined|NaN|\[object|\{\w+\}/.test(text), `${lang} ${key}: ${text}`);
      assert.ok(!text.includes('`'), `${lang} ${key} has a backtick`);
      assert.ok(!/[\w.-]+\.(md|json|mjs|js|ts|ya?ml)\b/.test(text), `${lang} ${key} names a file: ${text}`);
      assert.ok(!/(^|\s)--[a-z]/i.test(text), `${lang} ${key} holds an option`);
      for (const name of internal) assert.ok(!new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(text), `${lang} ${key} holds ${name}: ${text}`);
    }
  }
  assert.deepEqual(Object.keys(CL.MESSAGES.en).sort(), Object.keys(CL.MESSAGES['pt-BR']).sort());
  assert.match(CL.render('en', 'verb-unknown'), /\/devkit project/);
});

// ---------------------------------------------------------------- the skills (D-14, phase 4)

const DEVKIT_SKILL = join(HERE, '..', 'skills', 'devkit', 'SKILL.md');
const DESIGN_DIR = join(HERE, '..', '..', 'design');
const DESIGN_SKILLS = ['design-business-discovery', 'design-domain-model', 'design-architecture', 'design-implementation-plan', 'ddd-strategic-design'];
const designSkill = (name) => readFileSync(join(DESIGN_DIR, 'skills', name, 'SKILL.md'), 'utf8');
const projectSection = () => between(readFileSync(DEVKIT_SKILL, 'utf8'), '## Project', '## Never');

test('project-loop skill: the section sits between Status and Never and every call carries the language', () => {
  const md = readFileSync(DEVKIT_SKILL, 'utf8');
  const heads = md.split('\n').filter((l) => l.startsWith('## '));
  assert.deepEqual(heads.slice(-3), ['## Status', '## Project', '## Never']);
  const fm = md.split('---')[1];
  assert.match(fm, /^argument-hint: ".*\| project \[<name>\]"$/m);
  assert.match(/^description: (.*)$/m.exec(fm)[1], /\/devkit project/);
  const calls = projectSection().split('\n').filter((l) => /project-loop\.mjs (start|open|next|status|wait|rounds|record-review|archive)/.test(l));
  assert.ok(calls.length >= 3, 'the section calls the script');
  for (const l of calls) assert.ok(l.includes('--lang ${user_config.language}'), `no --lang: ${l}`);
});

test('project-loop skill: the start reads the words through the quoted heredoc and carries every start mode', () => {
  const s = projectSection();
  assert.match(s, /project-loop\.mjs start --lang \$\{user_config\.language\} <<'DEVKIT_ARGS'/);
  assert.doesNotMatch(s, /<<\s*[A-Z_]+\b(?!')/, 'no unquoted heredoc');
  for (const mode of ['not-set-up', 'setting-unknown', 'driver-not-built', 'driver-no-project', 'design-pack-missing', 'project-name-needed', 'name-invalid', 'project-done-already', 'is-change', 'project-folder-exists', 'choose', 'resume', 'new']) {
    assert.ok(s.includes(`\`${mode}\``), `start mode ${mode}`);
  }
  assert.match(s, /project-loop\.mjs open <id>/);
});

test('project-loop skill: each action kind and each end state is carried', () => {
  const s = projectSection();
  for (const kind of ['phase', 'rounds', 'agent', 'session', 'end']) assert.ok(s.includes(`- \`${kind}\``), `kind ${kind}`);
  for (const state of ['delivered', 'blocked', 'waiting-for-owner', 'waiting-on-github']) assert.ok(s.includes(`\`${state}\``), `end state ${state}`);
  assert.match(s, /result=pending/);
  assert.match(s, /result=passed/);
  assert.match(s, /never a relative path/);
  assert.match(s, /enable-auto-merge/);
  assert.match(s, /update-branch/);
  assert.match(s, /project-loop\.mjs wait --slice <id>/);
  assert.doesNotMatch(s, /devkit-run:|devkit-end:/, 'the project loop prints no marker line');
});

test('project-loop skill: the end names /devkit roadmap and never starts it', () => {
  const s = projectSection();
  assert.match(s, /`\/devkit roadmap`/);
  assert.match(s, /never starts it/);
});

test('project-loop skill: the Never section holds the project items of D-14', () => {
  const md = readFileSync(DEVKIT_SKILL, 'utf8');
  const never = between(md, '## Never');
  assert.match(never, /In a project run: start `\/devkit roadmap`, edit `openspec\/roadmap\.md` by hand, set a stage record to passed without the owner's approval, or edit a file of a flat `docs\/design\/` or of another slice\./);
});

for (const name of DESIGN_SKILLS) {
  test(`project-loop design skills: ${name} works on a slice's folder and alone`, () => {
    const md = designSkill(name);
    const fm = md.split('---')[1];
    const desc = /^description: (.*)$/m.exec(fm)[1];
    assert.match(desc, /\b(Use|use) (when|after)\b/, 'the description says when to use it');
    assert.match(md, /docs\/design\/<slice>\//);
    assert.doesNotMatch(md, /docs\/design\/\d-/, 'a top-level numbered output');
    assert.doesNotMatch(md, /docs\/design\/STATE\.md/, 'a top-level STATE.md');
    assert.doesNotMatch(md, /docs\/design\/(1-business-vision|2-domain-model|3-architecture|4-implementation-plan)/);
    const step = between(md, 'The slice');
    assert.match(step, /ask the owner first for the slice's name/);
    assert.match(step, /2 to 48 lowercase letters and digits, words joined by single dashes/);
    assert.match(md, /write nothing to `openspec\/roadmap\.md` and open no pull request/);
    assert.match(md, /flat `docs\/design\/`[^.]*context[^.]*never edited/);
    assert.match(md, /not applicable|does not apply to this slice/i);
    assert.doesNotMatch(md, /openspec-propose|change-planner/);
  });
}

test('project-loop design skills: the plan skill hands off to /devkit project and the architecture skill defaults to docs/adr', () => {
  const plan = between(designSkill('design-implementation-plan'), '### Handing off to execution', '\n### ');
  assert.match(plan, /4-implementation-plan\.md/);
  assert.match(plan, /\/devkit project <slice>/);
  assert.match(plan, /\/devkit change/);
  const arch = designSkill('design-architecture');
  assert.match(arch, /`docs\/adr\/` when it has none/);
  assert.doesNotMatch(arch, /default to `docs\/decisions\/`/);
  const ddd = designSkill('ddd-strategic-design');
  assert.match(ddd, /docs\/design\/<slice>\/strategic-design\.md/);
  assert.match(ddd, /2-domain-model\.md/);
});

test('project-loop design skills: the STATE template links the project ADR index and names the slice', () => {
  const t = readFileSync(join(DESIGN_DIR, 'skills', 'design-business-discovery', 'templates', 'STATE.md'), 'utf8');
  assert.match(t, /\.\.\/\.\.\/adr\//);
  assert.doesNotMatch(t, /\.\.\/decisions\//);
  assert.match(t, /\{\{SLICE\}\}/);
});

test('project-loop design skills: the pack README shows the slice layout and /devkit project', () => {
  const r = readFileSync(join(DESIGN_DIR, 'README.md'), 'utf8');
  assert.match(r, /docs\/design\/<slice>\//);
  assert.match(r, /\/devkit project/);
  assert.doesNotMatch(r, /openspec-propose|change-planner/);
});

// ================================================================ phase 5: the scripted run (design D-19)

// The run of one slice from its name to the merge, with written files standing in for the session's writing and the owner's
// answers, a bare local origin and a faked gh. Returns the transcript lines. `rounds: false` runs the same path with the
// roadmap record not applicable.
function scriptedRun({ rounds }) {
  const lines = [];
  const t = loopProject();
  const mask = (text) => String(text).split(t.main).join('<project>').split(t.origin).join('<origin>').replace(/\b[0-9a-f]{40}\b/g, (sha) => sha.slice(0, 7));
  const say = (n, text) => lines.push(`${n}. ${mask(text)}`);
  const kindOf = (a) => (a.kind === 'end' ? `end ${a.end.state} (${a.end.why})` : `${a.kind} ${a.step} (stage ${a.stage}${a.agent ? `, ${a.agent}` : ''})`);
  const flat = (root) => readFileSync(join(root, 'docs', 'design', 'STATE.md'), 'utf8');
  const flatBefore = flat(t.main);
  const roadmapBefore = readFileSync(join(t.main, 'openspec', 'roadmap.md'), 'utf8');
  const gh = scriptedGh({ checks: GREEN, pr: () => pr });
  let pr = null;

  // 1: start gives new, open makes the worktree and the change.
  const started = body(startP(t.main, 'billing'));
  assert.deepEqual([started.mode, started.slice], ['new', null]);
  say(1, `start billing: mode ${started.mode}`);
  const wt = openIn(t, 'billing');
  assert.equal(wt, join(t.main, '.claude', 'worktrees', 'billing'));
  assert.equal(gitq(wt, 'symbolic-ref', '--short', 'HEAD').trim(), 'billing');
  assert.equal(gitq(t.main, 'status', '--porcelain'), '');
  say(1, `open billing: worktree ${wt}, schema devkit-project`);
  const session = hook('session', wt, {});
  assert.deepEqual([session.code, session.err], [0, ''], 'the session report on the checkout with an open slice');
  say(1, 'session report on the open slice: exit 0');

  // 2-4: the phases, each an interview that writes its files at the paths of the action, then the owner's word.
  const phaseFiles = (a, text) => {
    assert.ok(abs(wt, a).every((p) => p.startsWith(`${wt}/`)), 'every path is under the slice\'s worktree');
    put(wt, { [a.detail.document.slice(wt.length + 1)]: `${text}\n`, [a.detail.notes.slice(wt.length + 1)]: 'state\n' });
    return a;
  };
  const interview = act(t.main, 'billing');
  assert.deepEqual([interview.kind, interview.step, interview.stage], ['phase', 'interview', 'business']);
  say(2, `next from the main checkout: ${kindOf(interview)}`);
  phaseFiles(interview, 'vision');
  rec(wt, 'billing', 'business', 'pending');
  assert.equal(gitq(t.main, 'status', '--porcelain'), '', 'the main checkout stays clean');
  const approval = act(t.main, 'billing');
  assert.deepEqual([approval.kind, approval.step, approval.stage], ['phase', 'approval', 'business']);
  say(2, `next after the document and a pending record: ${kindOf(approval)}`);
  const board = lp(t.main, ['status', 'billing']).stdout.trimEnd().split('\n');
  assert.match(board.find((l) => l.startsWith('Business')), /ready/);
  assert.ok(board.filter((l) => /^(Domain model|Architecture|Implementation plan|Roadmap)/.test(l)).every((l) => /blocked/.test(l)), 'the rest is blocked');
  say(2, `status: ${board.slice(1, 3).join(' | ')} ...`);
  rec(wt, 'billing', 'business', 'passed');
  const domain = act(t.main, 'billing');
  assert.deepEqual([domain.kind, domain.step, domain.stage], ['phase', 'interview', 'domain-model']);
  say(2, `next after the owner approves business: ${kindOf(domain)}`);

  rec(wt, 'billing', 'domain-model', 'not-applicable');
  put(wt, { 'docs/design/billing/2-domain-model.md': 'not applicable\n' });
  const architecture = act(t.main, 'billing');
  assert.deepEqual([architecture.step, architecture.stage], ['interview', 'architecture']);
  say(3, `domain model not applicable: next is ${kindOf(architecture)}`);

  put(wt, { 'docs/design/billing/3-architecture.md': 'architecture\n', 'docs/adr/0001-store.md': 'adr one\n', 'docs/adr/0002-queue.md': 'adr two\n' });
  rec(wt, 'billing', 'architecture', 'passed');
  const plan = act(t.main, 'billing');
  assert.deepEqual([plan.step, plan.stage], ['interview', 'implementation-plan']);
  say(4, `architecture with two ADRs passed: next is ${kindOf(plan)}`);
  put(wt, { 'docs/design/billing/4-implementation-plan.md': 'plan\n' });
  rec(wt, 'billing', 'implementation-plan', 'passed');

  // 5: the rounds.
  if (rounds) {
    const propose = act(t.main, 'billing');
    assert.deepEqual([propose.kind, propose.step], ['rounds', 'propose']);
    say(5, `next after the plan: ${kindOf(propose)}`);
    rec(wt, 'billing', 'roadmap', 'pending', roadmapRecord('pending'));
    const refused = lp(wt, ['rounds', 'billing', '--write']);
    assert.notEqual(refused.code, 0, 'a pending record is not written');
    assert.equal(roadmapOf(wt), roadmapBefore, 'the roadmap\'s bytes are unchanged');
    say(5, `rounds --write with the record pending: exit ${refused.code}, roadmap unchanged`);
    rec(wt, 'billing', 'roadmap', 'passed', roadmapRecord('passed'));
    const write = act(t.main, 'billing');
    assert.deepEqual([write.kind, write.step], ['session', 'write-rounds']);
    say(5, `next after the owner approves the rounds: ${kindOf(write)}`);
    assert.equal(lp(wt, ['rounds', 'billing', '--write']).code, 0);
    assert.equal(roadmapOf(wt), `${roadmapBefore}\n${ROUNDS_BLOCK}`, 'the file starts with its old bytes');
    const status = RL.main(['status', '--lang', 'en', '--load-limit', '80'], { cwd: wt, env: ENV, stdin: '', gh: OFFLINE, load: () => 10 }).stdout;
    assert.match(status, /invoice-export/);
    assert.match(status, /invoice-mail/);
    assert.match(status, /invoice-mail +waits for invoice-export/);
    say(5, 'roadmap-loop status lists invoice-export and invoice-mail, which waits for invoice-export');
  } else {
    rec(wt, 'billing', 'roadmap', 'not-applicable', roadmapRecord('not-applicable'));
    say(5, 'the roadmap record is not applicable: no rounds are written');
  }

  // 6: the commit hand-off, the ADR review, its record, the archive.
  const commit = act(t.main, 'billing');
  assert.deepEqual([commit.kind, commit.agent, commit.step], ['agent', 'devkit-core:commit-and-pr', 'commit']);
  say(6, `next: ${kindOf(commit)}`);
  commitAll(wt, 'slice documents');
  const review = act(t.main, 'billing');
  assert.deepEqual([review.kind, review.agent, review.step], ['agent', 'devkit-core:adr-reviewer', 'review']);
  say(6, `next after the commit: ${kindOf(review)}`);
  verdictFor(wt, 'billing', headOf2(wt));
  const record = act(t.main, 'billing');
  assert.deepEqual([record.kind, record.step], ['session', 'record-review']);
  say(6, `next after the verdict file for HEAD: ${kindOf(record)}`);
  assert.equal(lp(wt, ['record-review', 'billing']).code, 0);
  const archive = act(t.main, 'billing');
  assert.deepEqual([archive.kind, archive.step], ['session', 'archive']);
  say(6, `next after the record: ${kindOf(archive)}`);
  assert.equal(lp(wt, ['archive', 'billing']).code, 0);

  // 7: a new session is a start with no text.
  const resumed = body(startP(t.main, ''));
  assert.deepEqual([resumed.mode, resumed.slice], ['resume', 'billing']);
  say(7, `start with no text: mode ${resumed.mode}, slice ${resumed.slice}`);

  // 8: the pull request, the contract in the hook and in CI, auto-merge, the merge.
  commitAll(wt, 'archive the slice');
  const open = act(t.main, 'billing', { gh });
  assert.deepEqual([open.kind, open.agent, open.step], ['agent', 'devkit-core:commit-and-pr', 'open-pr']);
  say(8, `next: ${kindOf(open)}`);
  gitq(wt, 'push', '-q', 'origin', 'billing');
  gh.calls.push(['pr', 'create', '--title', 'docs(design): billing']);
  pr = prOf(wt);
  assert.deepEqual(gh.calls.at(-1).slice(0, 2), ['pr', 'create']);
  const hooked = prCreate(wt);
  assert.deepEqual([hooked.code, hooked.err], [0, ''], 'the hook passes the slice contract');
  say(8, 'the pull request hook (sliceProblems): passes');
  for (const r of bothCi(wt)) {
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /slice billing: passed the slice contract/);
  }
  say(8, 'deliver-check.mjs --ci and guard.mjs ci: passed the slice contract');
  const auto = act(t.main, 'billing', { gh });
  assert.deepEqual([auto.kind, auto.step, auto.detail.head], ['session', 'enable-auto-merge', headOf2(wt)]);
  say(8, `next with green checks: ${kindOf(auto)} at ${headOf2(wt).slice(0, 7)}`);
  assert.ok(!gh.calls.some((c) => c[1] === 'merge'), 'the loop only names the call');
  pr = prOf(wt, { state: 'MERGED' });
  const delivered = act(t.main, 'billing', { gh });
  assert.deepEqual([delivered.kind, delivered.end.state, delivered.end.why], ['end', 'delivered', rounds ? 'project-delivered' : 'project-delivered-no-rounds']);
  say(8, `next after the merge: ${kindOf(delivered)}`);

  // 9 and AC-6: the flat files and, with no rounds, the roadmap keep their bytes.
  assert.equal(flat(t.main), flatBefore);
  assert.equal(flat(wt), flatBefore);
  say(9, 'docs/design/STATE.md (the flat file) has the bytes it had before');
  if (!rounds) {
    assert.equal(roadmapOf(wt), roadmapBefore);
    say(9, 'openspec/roadmap.md has the bytes it had before');
    put(wt, { 'openspec/roadmap.md': `${roadmapBefore}\n## Round 2\n- [ ] sneaked\n` });
    commitAll(wt, 'touch the roadmap');
    failsWith(wt, /openspec\/roadmap\.md must stay as it was: roadmap\.md of the slice is not applicable/);
    say(9, 'a roadmap change while the record is not applicable: both CI entries refuse it');
  }
  return lines;
}

const proofOut = (lines) => {
  const out = process.env.DEVKIT_PROOF_OUT;
  if (!out) return;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${lines.join('\n')}\n`);
};

test('project-loop scripted: a slice from its name to the merge', () => {
  proofOut(scriptedRun({ rounds: true }));
});

test('project-loop scripted: a slice whose roadmap does not apply', () => {
  proofOut(scriptedRun({ rounds: false }));
});
