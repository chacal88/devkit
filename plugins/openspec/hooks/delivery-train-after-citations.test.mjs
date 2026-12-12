// delivery-train: reviewed changes leave together on a delivery train (ADR 0022), part 2 of 3 of the tests that follow the departure (suite-speed D-11; the file was split in three by delivery-train-test-split).
// Its sections "release-at-merge" to "phase 5: after the train merges" (lines 827 to 1830 of the file before that split), in the same order, no test renamed. The other parts are delivery-train-after.test.mjs and delivery-train-after-real-run.test.mjs.
// Tests of the release-at-merge numbering, the citation allowlist, the either-rewrite, the train's own folder and what follows the train's merge. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs`.
// Every scenario runs on real Git in a temporary folder; the env blanks every variable a pull-request run on CI sets. Every test name starts `delivery-train `. What more than one part uses is in delivery-train-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { put, commitAll } from './test-fixtures.mjs';
import * as guard from './guard.mjs';
import * as deliver from './deliver-check.mjs';
import * as release from './release-merge.mjs';
import {
  git, SUITE, PARTS, recordText, prove, project, addChange, headOf, launchTrain, boardedOf, train, perform, departIn, nextIn, RELEASE_BASE, gitOf,
  showOn, endOf, projectConfig, ciIn, bothOnTrain, mergeTrain, X_FLAT, BASE_BREAKS, lastCommit, openTrain, updateWith, repoFile, sliceOf, entryOf,
  handTrain, ciOf, trainLines,
} from './delivery-train-fixtures.mjs';
import { fakeGitFile, realGit } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const here = dirname(fileURLToPath(import.meta.url));

// ---- release-at-merge: the numbering of a noted change's ADR is the train's own work (D-5, D-7)

const NOTED_TRAIN = `${projectConfig('trunk-auto', 'true')}  release_tag: plugins/a/.claude-plugin/plugin.json\n`;
const notedFiles = (id) => ({
  [`openspec/changes/${id}/release.md`]: `packs:\n- a: minor\n\n## ${id}\n\n- **a**: ${id}\n`,
  [`openspec/changes/${id}/decisions.md`]: `# Decisions\n\n- ADR: \`docs/adr/${id}.md\`\n`,
  [`openspec/changes/${id}/design.md`]: `See ADR [${id}] in docs/adr/${id}.md.\n`,
  [`docs/adr/${id}.md`]: `# ADR [${id}]: ${id}\n`,
  [`docs/${id}.md`]: `See ADR [${id}].\n`,
});
// A train cut from origin/main by hand whose one join numbers `id`'s ADR 0001 and rewrites its citation, as the join does; with
// `sentence` the join also rewords the cited sentence. With `own` the join also numbers the citation in the change's own design.md (and
// with `ownSentence` rewords it there), with `foreign` it also rewrites the citation in the folder of the unboarded change `gamma`.
// `writes` ({ path: text }) is what the join leaves in further files, over the lines above: a file that already held the number.
// Then the record, at the join.
function numberingTrain(p, n, id, { sentence = false, own = false, ownSentence = false, foreign = false, writes = {} } = {}) {
  const wt = join(tmpFolder('devkit-train-hand-'), 'w');
  const branch = `train/${n}`;
  git(p.t.main, 'worktree', 'add', '-q', '-b', branch, wt, 'origin/main');
  const boarded = [entryOf(p, id)];
  git(wt, 'merge', '--no-ff', '--no-commit', '-q', boarded[0].head);
  git(wt, 'mv', `docs/adr/${id}.md`, `docs/adr/0001-${id}.md`);
  put(wt, {
    [`docs/adr/0001-${id}.md`]: `# ADR 0001: ${id}\n`,
    [`docs/${id}.md`]: sentence ? 'See ADR 0001, reworded on the train.\n' : 'See ADR 0001.\n',
    ...(own || ownSentence ? { [`openspec/changes/${id}/design.md`]: ownSentence ? `See ADR 0001 in docs/adr/0001-${id}.md, reworded on the train.\n` : `See ADR 0001 in docs/adr/0001-${id}.md.\n` } : {}),
    ...(foreign ? { 'openspec/changes/gamma/design.md': `Builds on ADR 0001 (docs/adr/0001-${id}.md).\n` } : {}),
    ...writes,
  });
  git(wt, 'add', '-A');
  git(wt, 'commit', '-q', '-m', `chore(train): join ${boarded[0].head.slice(0, 7)} and renumber its release above the train`);
  const ranAt = git(wt, 'rev-parse', 'HEAD');
  put(wt, { [`openspec/trains/${n}.md`]: recordText({ n, baseSha: git(wt, 'rev-parse', 'origin/main'), ranAt, boarded }) });
  commitAll(wt, `chore(train): record train ${n}`);
  return { wt, boarded, ranAt, branch };
}

test('release-note AC-3 trainCheck: a join that numbers an ADR passes the train\'s own-commit rule, and one that also edits a sentence fails naming the join and the file', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: notedFiles('alpha') });
  const ok = ciOf(numberingTrain(p, 1, 'alpha'));
  assert.equal(ok.code, 0, ok.out + ok.err);
  const edited = numberingTrain(p, 2, 'alpha', { sentence: true });
  const bad = ciOf(edited);
  assert.equal(bad.code, 1, bad.out);
  assert.match(bad.out, new RegExp(`${edited.ranAt.slice(0, 7)} \\(chore\\(train\\): join [0-9a-f]{7} and renumber its release above the train\\) changes docs/alpha\\.md:`));
  assert.doesNotMatch(bad.out, /changes [^\n]*docs\/adr\/0001-alpha\.md/, 'the numbered record itself is the numbering');
});

// round-29-link-and-criteria-fixes AC-1: the invariant is "the train's own-commit rule accepts the numbering of a boarded change's own
// folder and nothing else under openspec/changes/"; the layer that owns it is trainCheck (deliver-check.mjs); its suite is this file.
test('release-note AC-3 trainCheck: an own-folder rewrite of a boarded change passes, a sentence edited there fails, and a rewrite in an unboarded change\'s folder fails', () => {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: { ...RELEASE_BASE, 'openspec/changes/gamma/design.md': 'Builds on ADR [alpha] (docs/adr/alpha.md).\n' } });
  addChange(p, 'alpha', { files: notedFiles('alpha') });
  const ok = ciOf(numberingTrain(p, 1, 'alpha', { own: true }));
  assert.equal(ok.code, 0, ok.out + ok.err);
  const edited = numberingTrain(p, 2, 'alpha', { ownSentence: true });
  const bad = ciOf(edited);
  assert.equal(bad.code, 1, bad.out);
  assert.match(bad.out, new RegExp(`${edited.ranAt.slice(0, 7)} \\([^\n]*changes [^\n]*openspec/changes/alpha/design\\.md`));
  const other = numberingTrain(p, 3, 'alpha', { own: true, foreign: true });
  const wrong = ciOf(other);
  assert.equal(wrong.code, 1, wrong.out);
  assert.match(wrong.out, new RegExp(`${other.ranAt.slice(0, 7)} \\([^\n]*changes [^\n]*openspec/changes/gamma/design\\.md`));
  assert.doesNotMatch(wrong.out, /changes [^\n]*openspec\/changes\/alpha\/design\.md/, 'the boarded change\'s own folder is the numbering');
});

// ---- train-ci-citation-allowlist: the join's citation rewrites are judged line by line (design D-1 to D-3, D-6)

// A file that quoted the number `ADR 0001` before the join, beside a line the join rewrites: the shape train 32 refused.
const QUOTED = 'It was ADR 0001.\nRenamed from ADR [alpha].\nA plain line.\n';
const JOINED = 'It was ADR 0001.\nRenamed from ADR 0001.\nA plain line.\n';
const OWN_NOTES = 'openspec/changes/alpha/notes.md';
// A noted train whose boarded change `alpha` holds `path` as QUOTED and whose join leaves it as `after`.
function quotingTrain(path, after) {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [path]: QUOTED } });
  return numberingTrain(p, 1, 'alpha', { writes: { [path]: after } });
}
const refusedFor = (t, path) => {
  const r = ciOf(t);
  assert.equal(r.code, 1, r.out + r.err);
  assert.match(r.out, new RegExp(`${t.ranAt.slice(0, 7)} \\(chore\\(train\\): join [^\\n]*changes ${path.replace(/\./g, '\\.')}:`));
};

// Invariant: a train commit passes for a file whose changed lines are the join's own rewrite, whatever else the file held; layer: trainCheck
// (deliver-check.mjs) behind `--ci` on a train; suite: this file.
test('delivery-train citations AC-1: a boarded change\'s file that already held ADR 0001 passes when the join rewrites ADR [alpha] on another line', (t) => {
  realGit(t);
  const r = ciOf(quotingTrain(OWN_NOTES, JOINED));
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: the same rule holds outside the change folders; layer: trainCheck behind `--ci`; suite: this file.
test('delivery-train citations AC-1: a file outside the change folders that already held ADR 0001 passes when the join rewrites ADR [alpha] on another line', (t) => {
  realGit(t);
  const r = ciOf(quotingTrain('docs/alpha.md', JOINED));
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: a number turned back into the unnumbered citation is no rewrite of the join; layer: trainCheck behind `--ci`; suite: this file.
test('delivery-train citations AC-2 (guard of today): a number turned back to ADR [alpha] fails naming the join and the path', (t) => {
  realGit(t);
  refusedFor(quotingTrain(OWN_NOTES, 'It was ADR [alpha].\nRenamed from ADR 0001.\nA plain line.\n'), OWN_NOTES);
});

// Invariant: a number where the line held no unnumbered citation is refused; layer: trainCheck behind `--ci`; suite: this file.
test('delivery-train citations AC-2 (guard of today): a number written on a line with no ADR [alpha] fails naming the join and the path', (t) => {
  realGit(t);
  refusedFor(quotingTrain(OWN_NOTES, 'It was ADR 0001.\nRenamed from ADR 0001.\nA plain line, ADR 0001.\n'), OWN_NOTES);
});

// Invariant: any other edit beside the citation is refused; layer: trainCheck behind `--ci`; suite: this file.
test('delivery-train citations AC-2 (guard of today): a line with the rewrite and a changed word fails naming the join and the path', (t) => {
  realGit(t);
  refusedFor(quotingTrain(OWN_NOTES, 'It was ADR 0001.\nMoved from ADR 0001.\nA plain line.\n'), OWN_NOTES);
});

// Invariant: the refusal says everything the train's own commits may change; layer: trainCheck's message; suite: this file.
test('delivery-train citations AC-4: the refusal line reads in full', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: notedFiles('alpha') });
  const bad = numberingTrain(p, 2, 'alpha', { sentence: true });
  const r = ciOf(bad);
  assert.equal(r.code, 1, r.out + r.err);
  const line = `  ${bad.ranAt.slice(0, 7)} (chore(train): join ${bad.boarded[0].head.slice(0, 7)} and renumber its release above the train) changes docs/alpha.md: the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/2.md, its folder openspec/trains/2/ and the citations of an ADR numbered at the join`;
  assert.ok(r.out.split('\n').includes(line), r.out);
});

// The pure line rule (design D-2). Each refusal below is otherwise the record's rewrite, so only the guard it names can refuse it.
// Invariant: citationLinesNumbered is true only for the join's own rewrite, in the mask's scope; layer: deliver-check.mjs; suite: this file.
const ALPHA = { number: '0001', slug: 'alpha' };
const CITE = 'See ADR [alpha].\n';
const CITED = 'See ADR 0001.\n';
const judged = (before, after, path = 'docs/x.md', records = [ALPHA], changes = ['alpha']) => deliver.citationLinesNumbered(before, after, path, records, changes);

test('delivery-train citations D-2 rule 1: with no record numbered, or a file added or deleted, the rule refuses', () => {
  assert.equal(judged(CITE, CITE, 'docs/x.md', []), false, 'no record');
  assert.equal(judged(null, CITED), false, 'added');
  assert.equal(judged(CITE, null), false, 'deleted');
});

test('delivery-train citations D-2 rule 2: only a file that holds citations for the boarded changes passes', () => {
  assert.equal(judged(CITE, CITED), true, 'control: outside the change folders');
  assert.equal(judged(CITE, CITED, OWN_NOTES), true, 'control: a boarded change\'s folder');
  for (const path of ['openspec/changes/gamma/notes.md', 'openspec/changes/archive/2026-11-23-alpha/notes.md', 'openspec/changes/alpha/release.md', 'docs/x.test.mjs', 'docs/x-fixtures.mjs']) assert.equal(judged(CITE, CITED, path), false, path);
});

test('delivery-train citations D-2 rule 2: a text holding a NUL byte is refused', () => {
  assert.equal(judged(`${CITE}\0\n`, `${CITED}\0\n`), false);
});

test('delivery-train citations D-2 rule 3: a line added or removed is refused', () => {
  assert.equal(judged(CITE, `${CITED}more\n`), false, 'added');
  assert.equal(judged(`${CITE}more\n`, CITED), false, 'removed');
  // Every line of `before`, the trailing empty one included, reads as rewritten here: only the line count can refuse the extra lines.
  assert.equal(judged(CITE, `${CITED}\nmore\n`), false, 'added after the rewrite of every line before');
});

test('delivery-train citations D-2 rule 4: a changed line is the line before with the record\'s citations rewritten', () => {
  assert.equal(judged(`same\n${CITE}`, `same\n${CITED}`), true, 'an equal line beside a rewritten one');
  assert.equal(judged('ADR 0001 was ADR [alpha].\n', 'ADR 0001 was ADR 0001.\n'), true, 'a line that held the number before');
  assert.equal(judged('See docs/adr/alpha.md.\n', 'See docs/adr/0001-alpha.md.\n'), true, 'the file form');
  assert.equal(judged('ADR [alpha] and ADR [beta].\n', 'ADR 0001 and ADR 0002.\n', 'docs/x.md', [ALPHA, { number: '0002', slug: 'beta' }]), true, 'two records on one line');
  assert.equal(judged('See ADR 0001.\n', 'See ADR [alpha].\n'), false, 'a number turned back');
  assert.equal(judged('A plain line.\n', 'A plain line. ADR 0001\n'), false, 'a number where the line held no citation');
  assert.equal(judged(CITE, 'Read ADR 0001.\n'), false, 'another edit beside the citation');
  assert.equal(judged('See (alpha.md).\n', 'See (0001-alpha.md).\n', 'docs/adr/other.md'), true, 'the bare file form in a file of an ADR folder');
  assert.equal(judged('See (alpha.md).\n', 'See (0001-alpha.md).\n', 'docs/x.md'), false, 'the bare file form elsewhere');
});

test('delivery-train citations D-2 rule 5: a changed `- ADR:` line is refused in a boarded change\'s folder only', () => {
  const was = '- ADR: `docs/adr/alpha.md`\n';
  const now = '- ADR: `docs/adr/0001-alpha.md`\n';
  assert.equal(judged(was, now, 'openspec/changes/alpha/decisions.md'), false, 'in the boarded folder');
  assert.equal(judged(was, now, 'docs/x.md'), true, 'outside the change folders');
  assert.equal(judged(`${was}${CITE}`, `${was}${CITED}`, 'openspec/changes/alpha/decisions.md'), true, 'a kept `- ADR:` line beside a rewritten one');
});

// Invariant: the join's rewrite of a wrapped citation is one the line rule accepts; layer: citationLinesNumbered, pure; suite: this file.
test('rewrite-citations-wrapped-adr AC-3 join check: the join\'s rewrite of a wrapped citation passes the line rule', () => {
  assert.equal(judged('See ADR\n[alpha].\n', 'See ADR\n0001.\n'), true, 'plain newline');
  assert.equal(judged('// see ADR\r\n// [alpha]\r\n', '// see ADR\r\n// 0001\r\n'), true, 'CRLF and a comment prefix');
  assert.equal(judged('See ADR\n[alpha].\n', 'See ADR\n0001.\n', OWN_NOTES), true, 'in a boarded change\'s folder');
  assert.equal(withBeta('ADR [alpha] and ADR\n[beta].\n', 'ADR 0001 and ADR\n0012.\n'), true, 'beside a landed record');
});

// Invariant: a wrapped citation with another number, or a changed word beside it, is no rewrite of the join; layer:
// citationLinesNumbered, pure; suite: this file.
test('rewrite-citations-wrapped-adr AC-3 join check (guard): a wrapped citation with another number or a changed word is refused', () => {
  assert.equal(judged('See ADR\n[alpha].\n', 'See ADR\n0002.\n'), false, 'another number');
  assert.equal(judged('See ADR\n[alpha].\n', 'See ADR\n0001!\n'), false, 'a changed word');
});

// Invariant: the landed filter reads a changed line with the line before it, so a wrapped landed citation left standing keeps its
// record out of the line's rewrite; layer: citationLinesNumbered, pure; suite: this file.
test('rewrite-citations-wrapped-adr review-1 AC-3 join check: a wrapped landed citation left standing beside a numbered one passes', () => {
  assert.equal(deliver.citationLinesNumbered('ADR\n[beta] and ADR [gamma].\n', 'ADR\n[beta] and ADR 0013.\n', 'docs/x.md', [ALPHA], ['alpha'], [BETA, { number: '0013', slug: 'gamma' }]), true);
});

const joinItem = (root) => deliver.trainOwnAccepts(root, { record: 'openspec/trains/1.md', releaseFile: null, changes: [] }).find((i) => i.id === 'join-citations');
// Two commits of a scratch repository: `held` and `holds` are the files of each side, { path: text }; the join-citations item judges `path`.
function acceptsFiles(held, holds, path) {
  const root = tmpFolder('devkit-train-records-');
  git(root, 'init', '-q');
  put(root, held);
  const before = commitAll(root, 'before');
  for (const file of Object.keys(held)) rmSync(join(root, file));
  put(root, holds);
  const after = commitAll(root, 'after');
  return joinItem(root).accepts(path, before, after);
}
// The same where `held` and `holds` are the record files of each side and docs/alpha.md turns ADR [alpha] into `number`.
function acceptsOver(held, holds, number) {
  const records = (paths) => Object.fromEntries(paths.map((path) => [path, '# record\n']));
  return acceptsFiles({ ...records(held), 'docs/alpha.md': CITE }, { ...records(holds), 'docs/alpha.md': `See ADR ${number}.\n` }, 'docs/alpha.md');
}
const UNNUMBERED = 'docs/adr/alpha.md';
const FIRST = 'docs/adr/0001-alpha.md';

// Invariant: the rule rewrites only for a record this commit numbered; layer: joinCitationEdit through the join-citations item of
// trainOwnAccepts, over revisions; suite: this file. One case per selection condition of design D-2.
test('delivery-train citations D-2 selection: a record the commit numbered is accepted (control)', (t) => {
  realGit(t);
  assert.equal(acceptsOver([UNNUMBERED], [FIRST], '0001'), true);
  assert.equal(acceptsOver(['docs/decisions/alpha.md'], ['docs/decisions/0001-alpha.md'], '0001'), true, 'the second ADR folder');
});

test('delivery-train citations D-2 selection: a numbered record added where no unnumbered file was is refused', (t) => {
  realGit(t);
  assert.equal(acceptsOver([], [FIRST], '0001'), false);
});

test('delivery-train citations D-2 selection: a record already numbered before the commit is refused', (t) => {
  realGit(t);
  assert.equal(acceptsOver([UNNUMBERED, FIRST], [FIRST], '0001'), false);
});

test('delivery-train citations D-2 selection: a renumbered record is refused', (t) => {
  realGit(t);
  assert.equal(acceptsOver([FIRST], ['docs/adr/0002-alpha.md'], '0002'), false);
});

// ---- train-ci-citation-allowlist D-10: a record numbered before the commit, and the renamed record itself

const BETA = { number: '0012', slug: 'beta' };
// A file that quoted the new number, beside a line citing the record the commit numbers (alpha) and one numbered earlier (beta).
const BOTH = 'It was ADR 0001.\nADR [alpha] builds on ADR [beta].\n';
const BOTH_JOINED = 'It was ADR 0001.\nADR 0001 builds on ADR 0012.\n';
const withBeta = (before, after, path = 'docs/x.md', records = [ALPHA]) => deliver.citationLinesNumbered(before, after, path, records, ['alpha'], [BETA]);

// Invariant: outside the change folders a changed line may also cite a record numbered earlier, only beside one the commit numbered and only
// as the join writes it; layer: citationLinesNumbered (deliver-check.mjs); suite: this file. Each refusal is otherwise the join's rewrite.
test('delivery-train citations D-10 landed: outside the change folders a record numbered earlier is rewritten beside the one the commit numbered', () => {
  assert.equal(withBeta(BOTH, BOTH_JOINED), true);
});

test('delivery-train citations D-10 landed (guard of today): with no record numbered by the commit the rewrite is refused', () => {
  assert.equal(withBeta('See ADR [beta].\n', 'See ADR 0012.\n', 'docs/x.md', []), false);
});

test('delivery-train citations D-10 landed (guard of today): in a boarded change\'s folder the rewrite is refused', () => {
  assert.equal(withBeta(BOTH, BOTH_JOINED, OWN_NOTES), false);
});

test('delivery-train citations D-10 landed (guard of today): a number that is not the earlier record\'s is refused', () => {
  assert.equal(withBeta(BOTH, BOTH_JOINED.replace('0012', '0013')), false);
});

test('delivery-train citations D-10 landed (guard of today): the rewrite with a changed word is refused', () => {
  assert.equal(withBeta(BOTH, BOTH_JOINED.replace('builds', 'rests')), false);
});

const BETA_FILE = 'docs/adr/0001-beta.md';
const SECOND = 'docs/adr/0002-alpha.md';
const HEADING = '# record\n';
// docs/x.md quoting alpha's new number 0002, citing alpha and beta (numbered 0001 earlier).
const X_BEFORE = 'It was ADR 0002.\nADR [alpha] builds on ADR [beta].\n';
const X_AFTER = 'It was ADR 0002.\nADR 0002 builds on ADR 0001.\n';

// Invariant: the earlier records are those the revision before the commit holds, and they apply only when the commit numbered one; layer:
// joinCitationEdit through the join-citations item of trainOwnAccepts, over revisions; suite: this file.
test('delivery-train citations D-10 landed over revisions: a record numbered before the commit is rewritten beside the one it numbered', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [BETA_FILE]: HEADING, [UNNUMBERED]: HEADING, 'docs/x.md': X_BEFORE }, { [BETA_FILE]: HEADING, [SECOND]: HEADING, 'docs/x.md': X_AFTER }, 'docs/x.md'), true);
});

test('delivery-train citations D-10 landed over revisions (guard of today): a commit that numbers no record is refused', (t) => {
  realGit(t);
  const records = { [BETA_FILE]: HEADING, [SECOND]: HEADING };
  assert.equal(acceptsFiles({ ...records, 'docs/x.md': 'It was ADR 0002.\nSee ADR [beta].\n' }, { ...records, 'docs/x.md': 'It was ADR 0002.\nSee ADR 0001.\n' }, 'docs/x.md'), false);
});

test('delivery-train citations D-10 landed over revisions (guard of today): a record the commit itself adds already numbered is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: HEADING, 'docs/x.md': BOTH }, { [FIRST]: HEADING, 'docs/adr/0012-beta.md': HEADING, 'docs/x.md': BOTH_JOINED }, 'docs/x.md'), false);
});

// A record that quoted its number before the join, and the join's rewrite of it.
const RECORD = '# ADR [alpha]: alpha\nIt was ADR 0001.\nA plain line.\n';
const RENAMED = '# ADR 0001: alpha\nIt was ADR 0001.\nA plain line.\n';
const DECIDED = 'docs/decisions/0001-alpha.md';

// Invariant: the record the commit renamed to its number is judged against its own unnumbered text, in its own ADR folder and under its own
// number, and no other file absent before the commit is; layer: joinCitationEdit through the join-citations item, over revisions; suite:
// this file. Each refusal stands beside a legitimate numbering of alpha in docs/adr/, so only the condition it names can refuse it.
test('delivery-train citations D-10 renamed record: a record that quoted its number passes under its numbered path', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED }, FIRST), true);
});

// Invariant: the numbered path is read against the unnumbered text only for a rename, so a copy added beside the kept record is refused;
// layer: joinCitationEdit through the join-citations item, over revisions; suite: this file. Its accepting control is the test above.
test('delivery-train citations D-10 renamed record: a numbered copy beside the kept record is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [UNNUMBERED]: RECORD, [FIRST]: RENAMED }, FIRST), false);
});

test('delivery-train citations D-10 renamed record: its citation of a record numbered earlier is rewritten too', (t) => {
  realGit(t);
  const beta = { 'docs/adr/0012-beta.md': HEADING };
  assert.equal(acceptsFiles({ ...beta, [UNNUMBERED]: `${RECORD}Builds on ADR [beta].\n` }, { ...beta, [FIRST]: `${RENAMED}Builds on ADR 0012.\n` }, FIRST), true);
});

// Invariant: judging a renamed record keeps the other records the same commit numbered, only a second number of its own slug is left out;
// layer: joinCitationEdit through the join-citations item, over revisions; suite: this file.
test('delivery-train citations D-10 renamed record: its citation of a second record numbered by the same commit is rewritten too', (t) => {
  realGit(t);
  assert.equal(acceptsFiles(
    { [UNNUMBERED]: `${RECORD}Builds on ADR [gamma].\n`, 'docs/adr/gamma.md': HEADING },
    { [FIRST]: `${RENAMED}Builds on ADR 0002.\n`, 'docs/adr/0002-gamma.md': HEADING },
    FIRST,
  ), true);
});

test('delivery-train citations D-10 renamed record (guard of today): a word changed on another line is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED.replace('plain', 'changed') }, FIRST), false);
});

test('delivery-train citations D-10 renamed record: beside a numbered file in another ADR folder the record\'s own numbered path passes', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED, [DECIDED]: RENAMED }, FIRST), true);
});

test('delivery-train citations D-10 renamed record (guard of today): a numbered file in another ADR folder than the unnumbered one is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED, [DECIDED]: RENAMED }, DECIDED), false);
});

test('delivery-train citations D-10 renamed record (guard of today): a numbered file outside the ADR folders is refused', (t) => {
  realGit(t);
  const other = 'docs/other/0001-alpha.md';
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD, 'docs/other/alpha.md': RECORD }, { [FIRST]: RENAMED, [other]: RENAMED }, other), false);
});

test('delivery-train citations D-10 renamed record (guard of today): a second numbered file holding the rewrite under the first number is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ [UNNUMBERED]: RECORD }, { [FIRST]: RENAMED, [SECOND]: RENAMED }, SECOND), false);
});

// A noted train on a base that already numbered beta 0012: `alpha` holds `path` as BOTH and the join rewrites both citations.
function landedTrain(path) {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: { ...RELEASE_BASE, 'docs/adr/0012-beta.md': '# ADR 0012: beta\n' } });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [path]: BOTH } });
  return numberingTrain(p, 1, 'alpha', { writes: { [path]: BOTH_JOINED } });
}
// A noted train whose boarded record of `alpha` quoted its number, and whose join leaves it numbered as `after`.
function renamedTrain(after) {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [UNNUMBERED]: RECORD } });
  return numberingTrain(p, 1, 'alpha', { writes: { [FIRST]: after } });
}

// Invariant: the train check follows the join's rewrite of an earlier record outside the change folders only, and of the renamed record;
// layer: trainCheck (deliver-check.mjs) behind `--ci` on a train; suite: this file.
test('delivery-train citations AC-6: a file outside the change folders passes when the join rewrites a record numbered earlier as well', (t) => {
  realGit(t);
  const r = ciOf(landedTrain('docs/x.md'));
  assert.equal(r.code, 0, r.out + r.err);
});

test('delivery-train citations AC-6 (guard of today): the same lines in the boarded change\'s folder fail naming the join and the path', (t) => {
  realGit(t);
  refusedFor(landedTrain(OWN_NOTES), OWN_NOTES);
});

test('delivery-train citations AC-7: the renamed record that quoted its number passes', (t) => {
  realGit(t);
  const r = ciOf(renamedTrain(RENAMED));
  assert.equal(r.code, 0, r.out + r.err);
});

test('delivery-train citations AC-7 (guard of today): the renamed record with a word changed fails naming the join and its numbered path', (t) => {
  realGit(t);
  refusedFor(renamedTrain(RENAMED.replace('plain', 'changed')), FIRST);
});

// ---- train-citation-either-rewrite

// Invariant, of every test of this section: outside the change folders a changed line passes when it is the line before through the commit's
// records alone, or through them and each earlier record whose forms the line no longer holds, per line (design D-2); the earlier records are
// built only when a line needs them (D-3). Layers: citationLinesNumbered (pure), joinCitationEdit through the join-citations item (over
// revisions), and trainCheck behind `--ci` after the real join. Suite: this file. A test named "(guard of today)" passes on the code as found.
const GAMMA = { number: '0013', slug: 'gamma' };
const EC_FIRST = 'It was ADR 0001.';
const ecText = (...lines) => `${EC_FIRST}\n${lines.join('\n')}\n`;
const EC_L1_BEFORE = 'See ADR [alpha], first drafted as docs/adr/beta.md.';
const EC_L1_AFTER = 'See ADR 0001, first drafted as docs/adr/beta.md.';
const EC_L2_BEFORE = 'ADR [alpha] builds on ADR [gamma], first drafted as docs/adr/beta.md.';
const EC_L2_AFTER = 'ADR 0001 builds on ADR 0013, first drafted as docs/adr/beta.md.';
const EC_ONE_FORM_BEFORE = 'ADR [alpha] follows ADR [beta] (docs/adr/beta.md).';
const EC_ONE_FORM_AFTER = 'ADR 0001 follows ADR 0012 (docs/adr/beta.md).';
const EC_REWRITTEN_BEFORE = 'ADR [alpha] follows ADR [beta].';
const EC_REWRITTEN_AFTER = 'ADR 0001 follows ADR 0012.';
const EC_KEPT_BEFORE = 'ADR [alpha] replaces docs/adr/beta.md.';
const EC_KEPT_AFTER = 'ADR 0001 replaces docs/adr/beta.md.';
const EC_PATH = 'docs/x.md';
// citationLinesNumbered with `landed` the earlier records beta (0012) and gamma (0013), or what `landed` is handed.
const ecJudged = (before, after, path = EC_PATH, records = [ALPHA], landed = [BETA, GAMMA]) => deliver.citationLinesNumbered(before, after, path, records, ['alpha'], landed);
const ecCases = {
  T1: [ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER), EC_PATH, true],
  T2: [ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), EC_PATH, true],
  T3: [ecText(EC_ONE_FORM_BEFORE), ecText(EC_ONE_FORM_AFTER), EC_PATH, false],
  T4: [ecText(EC_REWRITTEN_BEFORE, EC_KEPT_BEFORE), ecText(EC_REWRITTEN_AFTER, EC_KEPT_AFTER), EC_PATH, true],
  T5: [ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER.replace('builds', 'rests')), EC_PATH, false],
  T6: [ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER.replace('ADR 0013', 'ADR 0014')), EC_PATH, false],
  T7a: [ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER), OWN_NOTES, true],
  T7b: [ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), OWN_NOTES, false],
  T12: [ecText(EC_REWRITTEN_BEFORE, 'See ADR [beta].'), ecText(EC_REWRITTEN_AFTER, 'See ADR [beta].'), EC_PATH, true],
};
const ecRun = (id, landed) => { const [before, after, path] = ecCases[id]; return ecJudged(before, after, path, [ALPHA], landed); };

test('delivery-train citations either-rewrite T1: a line that rewrites the commit\'s record and keeps an earlier record\'s path passes', () => {
  assert.equal(ecRun('T1'), true);
});

test('delivery-train citations either-rewrite T2: a line that rewrites the commit\'s record and one earlier record and keeps another\'s path passes', () => {
  assert.equal(ecRun('T2'), true);
});

test('delivery-train citations either-rewrite T3 (guard of today): an earlier record rewritten in one form only is refused', () => {
  assert.equal(ecRun('T3'), false);
});

test('delivery-train citations either-rewrite T4: an earlier record rewritten on one changed line and kept on another passes', () => {
  assert.equal(ecRun('T4'), true);
});

test('delivery-train citations either-rewrite T5 (guard of today): the mixed line with a changed word is refused', () => {
  assert.equal(ecRun('T5'), false);
});

test('delivery-train citations either-rewrite T6 (guard of today): the mixed line with a number that is not the earlier record\'s is refused', () => {
  assert.equal(ecRun('T6'), false);
});

test('delivery-train citations either-rewrite T7 (guard of today): in a boarded change\'s folder the commit\'s record passes and an earlier record\'s rewrite is refused', () => {
  assert.equal(ecRun('T7a'), true, 'the commit\'s record alone');
  assert.equal(ecRun('T7b'), false, 'an earlier record as well');
});

test('delivery-train citations either-rewrite T8 (guard of today): with no record numbered by the commit the line is refused', () => {
  assert.equal(ecJudged(ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER), EC_PATH, []), false);
});

// Over revisions: the files each side holds, as acceptsFiles takes them.
const EC_EARLIER = { 'docs/adr/0012-beta.md': HEADING, 'docs/adr/0013-gamma.md': HEADING };

test('delivery-train citations either-rewrite T9: over revisions the join\'s text of a file with the first two lines passes the join-citations item', (t) => {
  realGit(t);
  assert.equal(acceptsFiles(
    { ...EC_EARLIER, [UNNUMBERED]: HEADING, [EC_PATH]: ecText(EC_L1_BEFORE, EC_L2_BEFORE) },
    { ...EC_EARLIER, [FIRST]: HEADING, [EC_PATH]: ecText(EC_L1_AFTER, EC_L2_AFTER) },
    EC_PATH,
  ), true);
});

const EC_RECORD_LINE = 'Builds on ADR [gamma], first drafted as docs/adr/beta.md.';
const EC_RENAMED_LINE = 'Builds on ADR 0013, first drafted as docs/adr/beta.md.';

test('delivery-train citations either-rewrite T10a: the renamed record that rewrites one earlier record and keeps another\'s path passes', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ ...EC_EARLIER, [UNNUMBERED]: `${RECORD}${EC_RECORD_LINE}\n` }, { ...EC_EARLIER, [FIRST]: `${RENAMED}${EC_RENAMED_LINE}\n` }, FIRST), true);
});

test('delivery-train citations either-rewrite T10b (guard of today): the renamed record with a word changed on that line is refused', (t) => {
  realGit(t);
  assert.equal(acceptsFiles({ ...EC_EARLIER, [UNNUMBERED]: `${RECORD}${EC_RECORD_LINE}\n` }, { ...EC_EARLIER, [FIRST]: `${RENAMED}${EC_RENAMED_LINE.replace('Builds', 'Rests')}\n` }, FIRST), false);
});

// Invariant: `landed` is read at most once, only where a changed line reaches step 3 of the rule, and a function gives the verdict of the list
// it returns; layer: citationLinesNumbered (pure); suite: this file.
const counting = (list) => { const fn = () => { fn.calls += 1; return list; }; fn.calls = 0; return fn; };

test('delivery-train citations either-rewrite T11: landed is a function read at most once and only where a line needs it', () => {
  const earlier = [BETA, GAMMA];
  const notCalled = (name, before, after, path, records = [ALPHA]) => {
    const fn = counting(earlier);
    deliver.citationLinesNumbered(before, after, path, records, ['alpha'], fn);
    assert.equal(fn.calls, 0, name);
  };
  notCalled('no record numbered', ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), EC_PATH, []);
  notCalled('a boarded change\'s folder', ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), OWN_NOTES);
  notCalled('a test file', ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER), 'docs/x.test.mjs');
  notCalled('a line added', ecText(EC_L2_BEFORE), `${ecText(EC_L2_AFTER)}more\n`, EC_PATH);
  notCalled('the commit\'s record alone explains the line', ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER), EC_PATH);
  const twice = counting(earlier);
  assert.equal(deliver.citationLinesNumbered(ecText(EC_L2_BEFORE, EC_L2_BEFORE), ecText(EC_L2_AFTER, EC_L2_AFTER), EC_PATH, [ALPHA], ['alpha'], twice), true);
  assert.equal(twice.calls, 1, 'two lines that reach step 3');
  for (const id of ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7a', 'T7b', 'T12']) assert.equal(ecRun(id, counting(earlier)), ecRun(id, earlier), `the function and the list give one verdict: ${id}`);
});

test('delivery-train citations either-rewrite T12 (guard of today): an earlier record rewritten on a changed line and cited as written on an unchanged line passes', () => {
  assert.equal(ecRun('T12'), true);
});

// Invariant: the listings of the ADR folders a join-citations judgment makes do not depend on how many earlier records the revision holds
// until a line needs them; layer: joinCitationEdit through the join-citations item, over revisions; suite: this file. The runner counts each
// `ls-tree` of an ADR folder and hands the call on to the runner it replaces, or to real git where none is installed (the git seam, ADR 0041).
function adrListings(run) {
  const replaced = globalThis[Symbol.for('devkit.git-runner')];
  let count = 0;
  // hands one call to the runner this one replaces (or to real git), through the seam's own wrappers
  const through = (runner, call) => { const back = guard.useGit(runner); try { return call(); } finally { back(); } };
  const seen = (args) => { if (args.includes('ls-tree') && /^docs\/(adr|decisions)\/$/.test(String(args.at(-1)))) count += 1; };
  const restore = guard.useGit({
    spawnSync: (args, options) => { seen(args); return through(replaced, () => guard.spawnGit(args, options)); },
    execFileSync: (args, options) => { seen(args); return through(replaced, () => guard.execGit(args, options)); },
  });
  try { run(); } finally { restore(); }
  return count;
}

test('delivery-train citations either-rewrite T13: the earlier records are not listed for a file the commit\'s record explains, and are for one that needs them', (t) => {
  realGit(t);
  const earlier = { 'docs/adr/0010-b1.md': HEADING, 'docs/adr/0011-b2.md': HEADING, 'docs/adr/0012-b3.md': HEADING };
  const gamma = { 'docs/adr/0013-gamma.md': HEADING };
  const listings = (extra, beforeText, afterText) => adrListings(() => assert.equal(
    acceptsFiles({ ...gamma, ...extra, [UNNUMBERED]: HEADING, [EC_PATH]: beforeText }, { ...gamma, ...extra, [FIRST]: HEADING, [EC_PATH]: afterText }, EC_PATH), true));
  assert.equal(listings(earlier, ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER)), listings({}, ecText(EC_L1_BEFORE), ecText(EC_L1_AFTER)), 'the commit\'s record alone: no listing per earlier record');
  const needed = listings(earlier, ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER)) - listings({}, ecText(EC_L2_BEFORE), ecText(EC_L2_AFTER));
  assert.ok(needed >= 3, `a line that needs the earlier records lists them: ${needed} more`);
});

// Invariant: the train check accepts what each write pass of the real join writes (design D-1: P1, P2, P3); layer: trainCheck behind `--ci`,
// after the real numberRelease of the departure; suite: this file. alpha's quoted number makes the whole-file mask refuse docs/x.md and
// the record, so join-citations judges them.
test('delivery-train citations either-rewrite J1: the real join\'s mixed lines in a file, in the renamed record and in the change\'s folder pass devkit-reviews', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: { ...RELEASE_BASE, 'docs/adr/0001-beta.md': '# ADR 0001: beta\n', 'docs/adr/0002-gamma.md': '# ADR 0002: gamma\n' } });
  const quoted = (...lines) => `It was ADR 0003.\n${lines.join('\n')}\n`;
  addChange(p, 'alpha', { files: {
    ...notedFiles('alpha'),
    [EC_PATH]: quoted(EC_L1_BEFORE, EC_L2_BEFORE),
    [UNNUMBERED]: `# ADR [alpha]: alpha\nIt was ADR 0003.\n${EC_RECORD_LINE}\n`,
    'openspec/changes/alpha/design.md': 'See ADR [alpha] in docs/adr/alpha.md.\nBuilds on ADR [gamma].\n',
  } });
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  const wt = out.out.worktree;
  assert.ok(existsSync(join(wt, 'docs/adr/0003-alpha.md')), 'the train numbers alpha 0003, the next above the base\'s 0002');
  const wrote = (path) => readFileSync(join(wt, path), 'utf8');
  assert.equal(wrote(EC_PATH), quoted(EC_L1_AFTER.replace('0001', '0003'), EC_L2_AFTER.replace('0001', '0003').replace('0013', '0002')), 'beta\'s path kept, gamma rewritten');
  assert.equal(wrote('docs/adr/0003-alpha.md'), `# ADR 0003: alpha\nIt was ADR 0003.\n${EC_RENAMED_LINE.replace('0013', '0002')}\n`, 'the renamed record');
  assert.match(wrote('openspec/changes/alpha/design.md'), /^Builds on ADR \[gamma\]\.$/m, 'the change\'s own folder keeps the earlier record\'s citation');
  const r = ciIn(wt, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: what a train commit may change is one list, in this order, and the refusal is built from its words; layer: trainOwnAccepts;
// suite: this file.
test('delivery-train citations D-1: trainOwnAccepts lists the seven items in order with what each says', () => {
  const items = deliver.trainOwnAccepts(here, { record: 'openspec/trains/7.md', releaseFile: null, changes: [] });
  assert.deepEqual(items.map((i) => [i.id, i.says]), [
    ['release-file', 'release files'], ['ci-pin', 'the CI pin'], ['roadmap', 'the roadmap files'], ['record', 'openspec/trains/7.md'],
    ['record-folder', 'its folder openspec/trains/7/'], ['release-edit', null], ['join-citations', 'the citations of an ADR numbered at the join'],
  ]);
});

// ---- the train's own folder (train-failure-record D-11, D-15)

// Invariant: the record-folder item takes the files under the record's own folder and no path beside it. Layer: trainOwnAccepts;
// suite: this file.
test('train-failure-record D-11 the record-folder item accepts every file under openspec/trains/<n>/ and nothing beside it', () => {
  const item = deliver.trainOwnAccepts(here, { record: 'openspec/trains/7.md', releaseFile: null, changes: [] }).find((i) => i.id === 'record-folder');
  const accepted = (paths) => paths.filter((path) => item.accepts(path));
  const under = ['openspec/trains/7/a.tap', 'openspec/trains/7/sub/b.tap'];
  assert.deepEqual(accepted(under), under);
  assert.deepEqual(accepted(['openspec/trains/6/a.tap', 'openspec/trains/70/a.tap', 'openspec/trains/7x/a.tap', 'openspec/trains/7.md.bak', 'openspec/trains/7', 'openspec/trains/7.md', 'x/openspec/trains/7/a.tap']), []);
});

// Invariant, of the three tests below: every step that writes the train's own folder leaves a train devkit-reviews does not refuse for
// it. Layer: `--ci` on a train a real departure or update made. Suite: delivery-train-after-citations.test.mjs.
const ciReport = (p, n = 1) => ciIn(join(p.t.main, '.claude', 'worktrees', `train-${n}`), { head: `train/${n}`, json: true });

test('train-failure-record AC-6 W1: the departure\'s record commit with its TAP files passes devkit-reviews', (t) => {
  realGit(t);
  const { p } = openTrain(['alpha', 'beta']);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md', `openspec/trains/1/change-beta__${X_FLAT}.tap`]);
  const r = ciReport(p);
  assert.equal(r.code, 0, r.out + r.err);
});

test('train-failure-record AC-6 W2: a red update\'s commit with its TAP files passes the train\'s own-commit rule', (t) => {
  realGit(t);
  const train1 = openTrain(['alpha', 'beta']);
  const { p } = train1;
  assert.equal(updateWith(train1, BASE_BREAKS).code, 2);
  assert.deepEqual(lastCommit(p), ['openspec/trains/1.md', `openspec/trains/1/run-${train1.runs + 1}__${X_FLAT}.tap`]);
  const r = ciReport(p);
  assert.equal(r.code, 1, r.out + r.err);
  assert.deepEqual(r.json().train.problems, ['the train record did not pass (result failed)']);
});

test('train-failure-record AC-6 W3: an update that merged a base holding an earlier train\'s folder passes devkit-reviews', (t) => {
  realGit(t);
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  gitOf(p, 'push', '-q', 'origin', 'origin/main:refs/heads/train/1'); // number 1 is taken, its record not yet on the base
  const departed = departIn(p);
  assert.deepEqual([departed.code, departed.out.n], [0, 2], JSON.stringify(departed.out));
  assert.equal(perform(p, nextIn(p).action).status, 0); // push
  assert.equal(perform(p, nextIn(p).action).status, 0); // open the pull request
  const number = p.sim.prs().find((pr) => pr.head === 'train/2').number;
  p.t.commitOrigin({ 'openspec/trains/1.md': recordText({ n: 1 }), 'openspec/trains/1/change-gone__a.tap': 'TAP version 13\n' }, 'train 1 merged');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  const r = departIn(p, { update: true });
  assert.deepEqual([r.code, r.out.result], [0, 'passed'], JSON.stringify(r.out));
  assert.equal(showOn(p, 'train/2', 'openspec/trains/1/change-gone__a.tap'), 'TAP version 13', 'the update merged the earlier train\'s folder');
  const ci = ciReport(p, 2);
  assert.equal(ci.code, 0, ci.out + ci.err);
});

// A train 2 built by hand with one more commit that adds `path`: { t, sha }, the train and that commit's short name. `options` are
// handTrain's.
function strayTrain(path, options = {}) {
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const t = handTrain(p, 2, ['alpha'], options);
  put(t.wt, { [path]: 'a stray file\n' });
  commitAll(t.wt, 'chore(train): a stray file');
  return { t, sha: git(t.wt, 'rev-parse', 'HEAD').slice(0, 7) };
}
// `--ci` refuses the train for that commit's path, and for nothing else.
const refusedStray = (path) => {
  const { t, sha } = strayTrain(path);
  const r = ciOf(t, { json: true });
  assert.equal(r.code, 1, r.out + r.err);
  const { problems } = r.json().train;
  assert.equal(problems.length, 1, r.out);
  assert.ok(problems[0].startsWith(`${sha} (chore(train): a stray file) changes ${path}: the train's own commits change only `), problems[0]);
};

// Invariant, of the four tests below: the train's own folder is that of its own record and number, and it stands only beside the record.
// Layer: trainCheck behind `--ci` on a train. Suite: delivery-train-after-citations.test.mjs.
test('train-failure-record AC-6 other number: a file under another train\'s folder fails naming the commit and the path', (t) => {
  realGit(t);
  refusedStray('openspec/trains/1/x.tap');
});

test('train-failure-record AC-6 prefix: a folder whose name only starts with the train\'s number fails naming the commit and the path', (t) => {
  realGit(t);
  refusedStray('openspec/trains/2x/x.tap');
});

test('train-failure-record AC-6 sibling: openspec/trains/<n>.md.bak fails naming the commit and the path', (t) => {
  realGit(t);
  refusedStray('openspec/trains/2.md.bak');
});

test('train-failure-record AC-6 no record: the folder without the record fails saying the record is missing', (t) => {
  realGit(t);
  const r = ciOf(strayTrain('openspec/trains/2/x.tap', { writeRecord: false }).t, { json: true });
  assert.equal(r.code, 1, r.out + r.err);
  assert.deepEqual(r.json().train.problems, ['openspec/trains/2.md is missing (the departure writes it: /devkit train)']);
});

// A base holding train 1's record and the TAP files `taps`, each quoting the unnumbered citation of `alpha`'s ADR, and the noted
// change `alpha` boarded on it.
const QUOTES_ALPHA = 'not ok 1 - ADR [alpha] is cited\n';
function citingBase(...taps) {
  const files = { ...RELEASE_BASE, 'openspec/trains/1.md': recordText({ n: 1 }), ...Object.fromEntries(taps.map((path) => [path, QUOTES_ALPHA])) };
  const p = project({ train: 'true', config: NOTED_TRAIN, files });
  addChange(p, 'alpha', { files: notedFiles('alpha') });
  return p;
}
const PY_TAP = 'openspec/trains/1/change-alpha__tests.foo.py.tap';
const TEST_TAP = `openspec/trains/1/change-alpha__${X_FLAT}.tap`;
const earlierTapTrain = (after) => numberingTrain(citingBase(PY_TAP), 2, 'alpha', { writes: { [PY_TAP]: after } });

// Invariant, of the three tests below: a later join's rewrite of a citation in an earlier train's TAP file is the numbering, and nothing
// beside it is. Layer: trainCheck behind `--ci`, and the departure's join. Suite: delivery-train-after-citations.test.mjs.
test('train-failure-record D-15 rewrite: a join\'s citation rewrite in an earlier train\'s TAP file passes devkit-reviews', (t) => {
  realGit(t);
  const r = ciOf(earlierTapTrain('not ok 1 - ADR 0001 is cited\n'));
  assert.equal(r.code, 0, r.out + r.err);
});

test('train-failure-record D-15 rewrite and word: an earlier train\'s TAP file with a word changed beside the rewrite fails naming the commit and the path', (t) => {
  realGit(t);
  refusedFor(earlierTapTrain('not ok 1 - ADR 0001 was cited\n'), PY_TAP);
});

test('train-failure-record D-15 join: a departure\'s join rewrites the citation in an earlier train\'s TAP file named without .test. and leaves one named with .test. as written', (t) => {
  realGit(t);
  const p = citingBase(PY_TAP, TEST_TAP);
  const departed = departIn(p);
  assert.deepEqual([departed.code, departed.out.n], [0, 2], JSON.stringify(departed.out));
  assert.deepEqual([showOn(p, 'train/2', PY_TAP), showOn(p, 'train/2', TEST_TAP)], ['not ok 1 - ADR 0001 is cited', 'not ok 1 - ADR [alpha] is cited']);
  const r = ciReport(p, 2);
  assert.equal(r.code, 0, r.out + r.err);
});

// Review round 1 (test-coverage F3): in a consumer project the join writes the file devkit.release_tag names, which is no release file of
// the devkit packs; the train's own-commit rule must take it as the numbering.
const appPkg = (v) => `${JSON.stringify({ name: 'app', version: v }, null, 2)}\n`;
test('release-note AC-3 trainCheck: a consumer\'s join that writes the release file passes', (t) => {
  realGit(t);
  const config = `${projectConfig('trunk-auto', 'true')}  release_tag: package.json\n`;
  const p = project({ train: 'true', config, files: { 'package.json': appPkg('1.4.0'), 'CHANGELOG.md': '# Changelog\n\n## 1.4.0 — old\n\n- x\n' } });
  addChange(p, 'alpha', { files: { 'openspec/changes/alpha/release.md': 'packs: []\nrelease: minor\n\n## alpha\n\nalpha\n' } });
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  assert.deepEqual(out.out.boarded.map((b) => b.id), ['alpha']);
  const wt = out.out.worktree;
  assert.equal(readFileSync(join(wt, 'package.json'), 'utf8'), appPkg('1.5.0'), 'the join wrote the release file');
  assert.equal(readFileSync(join(wt, 'CHANGELOG.md'), 'utf8'), '# Changelog\n\n## 1.5.0 — alpha\n\nalpha\n\n## 1.4.0 — old\n\n- x\n');
  const r = ciIn(wt, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(trainLines(r).filter((l) => l.startsWith('  change alpha ') && /pass$/.test(l)).length, 1, r.out);
});

test('release-note AC-5 departure: two noted changes depart on one train, numbered in boarding order, and both boarded heads stay current at their own heads', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: notedFiles('alpha'), at: '2026-11-23T10:00:00Z' });
  addChange(p, 'beta', { files: notedFiles('beta'), at: '2026-11-23T10:10:00Z' });
  const heads = ['alpha', 'beta'].map((id) => headOf(p, id));
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  assert.deepEqual(out.out.boarded.map((b) => b.id), ['alpha', 'beta']);
  assert.deepEqual(out.out.left, []);
  const wt = out.out.worktree;
  assert.equal(JSON.parse(readFileSync(join(wt, 'plugins/a/.claude-plugin/plugin.json'), 'utf8')).version, '0.8.0');
  assert.equal(readFileSync(join(wt, 'docs/adr/0001-alpha.md'), 'utf8'), '# ADR 0001: alpha\n');
  assert.equal(readFileSync(join(wt, 'docs/adr/0002-beta.md'), 'utf8'), '# ADR 0002: beta\n');
  assert.equal(readFileSync(join(wt, 'docs/beta.md'), 'utf8'), 'See ADR 0002.\n');
  const r = ciIn(wt, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
  for (const id of ['alpha', 'beta']) assert.equal(trainLines(r).filter((l) => l.startsWith(`  change ${id} `) && /pass$/.test(l)).length, 1, `${id} passes at its own head: ${r.out}`);
  assert.deepEqual(['alpha', 'beta'].map((id) => headOf(p, id)), heads, 'no boarded branch moved');
});

test('delivery-train P11: TRAIN_PIN_FILE is the pin file release-merge rewrites', () => {
  assert.equal(deliver.TRAIN_PIN_FILE, release.PIN_FILE);
  assert.equal(deliver.TRAIN_PIN_FILE, 'docs/openspec-flow.md');
});

test('delivery-train P11: --ci on a train pull request loads and judges from a folder holding only the three downloaded files', (ctx) => {
  realGit(ctx);
  const p = project({ train: 'true' });
  addChange(p, 'alpha');
  const t = handTrain(p, 1, ['alpha']);
  const dir = tmpFolder('devkit-train-three-');
  for (const f of ['guard.mjs', 'deliver-check.mjs', 'merge-setup.mjs']) writeFileSync(join(dir, f), readFileSync(join(here, f)));
  const r = ciOf(t, { cli: join(dir, 'deliver-check.mjs') });
  assert.equal(r.code, 0, r.out + r.err);
  assert.deepEqual(readdirSync(dir).sort(), ['deliver-check.mjs', 'guard.mjs', 'merge-setup.mjs']);
});

// The train parts on a change's own pull request: item 1 skips the gate parts the train proves, as the local reader does.
const GATE_SUITE_TASKS = `# Tasks\n\n## 1. Phase\n\n- [x] 1.1 code\n- [x] 1.2 Gate: \`${SUITE}\`\n`;

test('delivery-train P11: a change\'s own pull request in a train project passes item 1 with no row for a train part, and says so', (t) => {
  realGit(t);
  const p = project({ train: SUITE });
  const a = addChange(p, 'alpha', { tasks: GATE_SUITE_TASKS });
  const r = ciIn(a.wt, { head: 'alpha', json: true });
  assert.equal(r.code, 0, r.out + r.err);
  const j = r.json();
  assert.deepEqual(j.items[0].details.trainParts, PARTS);
  assert.match(j.items[0].reason, /2 proven by the train/);
});

test('delivery-train P11: without the key the same pull request fails on item 1 naming the part', (t) => {
  realGit(t);
  const p = project({ train: null });
  const a = addChange(p, 'alpha', { tasks: GATE_SUITE_TASKS });
  const r = ciIn(a.wt, { head: 'alpha' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /no passing row in evidence\.md for `python3 scripts\/check\.py`/);
});

test('delivery-train P11: a gate part the key does not name still needs its row', (t) => {
  realGit(t);
  const p = project({ train: PARTS[0] });
  const a = addChange(p, 'alpha', { tasks: GATE_SUITE_TASKS });
  const r = ciIn(a.wt, { head: 'alpha' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /no passing row in evidence\.md for `python3 scripts\/check\.py`/);
  assert.doesNotMatch(r.out, /no passing row in evidence\.md for `node --test/);
});

test('delivery-train P11: a pull request that touches several changes passes the train parts to each', (t) => {
  realGit(t);
  const p = project({ train: SUITE });
  addChange(p, 'alpha', { tasks: GATE_SUITE_TASKS });
  addChange(p, 'beta', { tasks: GATE_SUITE_TASKS });
  const both = handTrain(p, 1, ['alpha', 'beta'], { branch: 'both', writeRecord: false });
  prove(both.wt, 'alpha');
  prove(both.wt, 'beta'); // the joined product files make each change's evidence stale; one pull request proves both again
  const r = ciIn(both.wt, { head: 'both', json: true });
  assert.equal(r.code, 0, r.out + r.err);
  assert.deepEqual(r.json().changes.map((c) => [c.change, c.items[0].details.trainParts]), [['alpha', PARTS], ['beta', PARTS]]);
});

test('delivery-train P11: a refused train key on the default branch is a usage error, exit 3, for a change\'s pull request and a train\'s', (t) => {
  realGit(t);
  const p = project({ model: null, train: 'true' });
  const a = addChange(p, 'alpha');
  const own = ciIn(a.wt, { head: 'alpha' });
  assert.equal(own.code, 3, own.out + own.err);
  assert.match(own.err, /devkit\.delivery\.train: needs devkit\.delivery\.model trunk or trunk-auto/);
  const train = ciOf(handTrain(p, 1, ['alpha']));
  assert.equal(train.code, 3, train.out + train.err);
});

test('delivery-train P11: a project with no train key judges a change exactly as before, with no trainParts in its report', (t) => {
  realGit(t);
  const p = project({ train: null });
  const a = addChange(p, 'alpha');
  const r = ciIn(a.wt, { head: 'alpha', json: true });
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal('trainParts' in r.json().items[0].details, false);
});

// ================================================================ phase 5: after the train merges

const commentOf = (n, trainNumber, mergeCommit) => `Delivered by train ${n} in #${trainNumber} (merge commit ${mergeCommit.slice(0, 7)}).`;
// The two calls of the skill's row: the comment, then the close.
const closeAsSkill = (p, id, next) => {
  const gh = p.sim.gh(p.changes[id].wt);
  assert.equal(gh(['pr', 'comment', String(next.number), '--body', next.comment]).status, 0);
  assert.equal(gh(['pr', 'close', String(next.number)]).status, 0);
};

test('delivery-train P3 isOwnPr: a train/<n> head is never a change\'s own pull request, whatever files it changes', () => {
  const files = ['openspec/changes/alpha/tasks.md', 'src/alpha.txt'];
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'train/4' }, files), false);
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'train/12' }, files), false);
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'alpha' }, files), true, 'neg: an ordinary head');
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'train/alpha' }, files), true, 'neg: a head that only starts with train/');
  assert.equal(deliver.isOwnPr('alpha', { headRefName: 'feat/train/4' }, files), true, 'neg: train/<n> is the whole head');
});

test('delivery-train P3 delivered: looked up from the default branch, the train\'s merged pull request is not the change\'s own', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p } = ride;
  mergeTrain(ride, { markMerged: ['alpha'] });
  const found = deliver.findChangePr(p.sim.gh(p.t.main), p.t.main, 'alpha', { ship: 'merge', branch: 'main', env: p.env, mergeFields: true });
  assert.equal(found.pr?.number, p.changes.alpha.number, JSON.stringify(found));
  const beta = deliver.findChangePr(p.sim.gh(p.t.main), p.t.main, 'beta', { ship: 'merge', branch: 'main', env: p.env, mergeFields: true });
  assert.deepEqual([beta.none, beta.pr], [true, undefined], 'beta has no merged pull request of its own, and the train is not one');
});

test('delivery-train P3 delivered: a pull request GitHub marked merged is delivered by its train and nothing is posted on it', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p, n, number } = ride;
  const mergeCommit = mergeTrain(ride);
  const state = p.state('alpha');
  assert.deepEqual(state.carriedBy, { n, number, mergeCommit });
  const next = deliver.nextStep(state);
  assert.equal(next.step, 'retro');
  assert.equal(state.pr.state, 'MERGED');
  assert.deepEqual(p.sim.writes().filter((c) => c[1] === 'comment' || c[1] === 'close'), []);
});

test('delivery-train P3 delivered: a pull request GitHub left open at the head the train carried is delivered, and the next step closes it with the comment', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p, n, number } = ride;
  const mergeCommit = mergeTrain(ride);
  const state = p.state('beta');
  assert.equal(state.pr.state, 'OPEN');
  assert.deepEqual(state.carriedBy, { n, number, mergeCommit });
  const next = deliver.nextStep(state);
  const comment = commentOf(n, number, mergeCommit);
  assert.deepEqual([next.step, next.number, next.train, next.trainNumber, next.comment], ['close-boarded-pr', p.changes.beta.number, n, number, comment]);
  closeAsSkill(p, 'beta', next);
  assert.equal(p.sim.pr(p.changes.beta.number).state, 'CLOSED');
  assert.deepEqual(p.sim.pr(p.changes.beta.number).comments, [comment]);
  const after = p.state('beta');
  assert.equal(after.pr.state, 'CLOSED');
  assert.equal(deliver.nextStep(after).step, 'retro', 'closed, the change goes on to its retro');
});

test('delivery-train P3 delivered: a head the train did not carry is not delivered by it', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p } = ride;
  mergeTrain(ride);
  const beta = p.changes.beta;
  put(beta.wt, { 'src/beta.txt': 'changed after the train\n' });
  commitAll(beta.wt, 'code after the train');
  git(beta.wt, 'push', '-q', 'origin', 'beta');
  const state = p.state('beta');
  assert.equal(state.carriedBy, undefined);
  assert.equal(state.archive, undefined, 'not the post-merge phase');
  assert.notEqual(deliver.nextStep(state).step, 'close-boarded-pr');
});

test('delivery-train P3 delivered: a train that merged but left the tasks unticked on the default branch delivers nothing', (t) => {
  realGit(t);
  const p = project();
  addChange(p, 'feat');
  launchTrain(p, 4, { boarded: [boardedOf(p, 'feat')] }, { merged: true });
  const state = p.state('feat');
  assert.equal(state.carriedBy, undefined, 'the change\'s tasks are not on the default branch');
  assert.equal(state.archive, undefined);
  assert.equal(deliver.nextStep(state).step, 'boarded');
});

test('delivery-train P3 delivered: without the key a merged pull request alone delivers, as before, and nothing is read from a train', (t) => {
  realGit(t);
  const p = project({ train: null });
  addChange(p, 'feat');
  p.sim.merge(p.changes.feat.number);
  git(p.changes.feat.wt, 'fetch', '-q', 'origin');
  const state = p.state('feat');
  assert.equal('carriedBy' in state, false);
  assert.equal(deliver.nextStep(state).step, 'retro');
  assert.equal(p.sim.calls().some((c) => c.join(' ').includes('headRefName,headRefOid,mergedAt,mergeCommit')), false, 'no train list');
});

test('delivery-train P4 trainFacts: the merged train carries the change with its pull request and merge commit', (t) => {
  realGit(t);
  const ride = bothOnTrain();
  const { p, n, number } = ride;
  const mergeCommit = mergeTrain(ride);
  const facts = deliver.trainFacts(p.sim.gh(p.changes.beta.wt), p.changes.beta.wt, 'beta', { suite: 'true', prHead: headOf(p, 'beta'), kind: 'change' });
  assert.deepEqual([facts.carried, facts.onTrain, facts.left], [{ n, number, mergeCommit }, null, null]);
});

test('delivery-train AC-10: after the merge every boarded change is delivered, merged or closed with a comment; trunk-auto enables auto-merge with --merge, trunk waits for the owner', (t) => {
  realGit(t);
  for (const model of ['trunk-auto', 'trunk']) {
    const ride = bothOnTrain(model);
    const { p, n, number } = ride;
    const trainHead = git(p.t.main, 'ls-remote', 'origin', `refs/heads/train/${n}`).split('\t')[0];
    if (model === 'trunk-auto') {
      // Invariant: auto-merge is enabled, pinned to the train head, while GitHub cannot merge the train yet (helper-conductor D-38). Layer: train-loop.mjs's `next` on the simulated GitHub. Suite: the delivery-train files.
      p.sim.setPr(number, { mergeStateStatus: 'BLOCKED' });
      const enable = nextIn(p);
      assert.deepEqual([enable.action.step, enable.action.detail.command.slice(0, 7)], ['enable-auto-merge', ['gh', 'pr', 'merge', String(number), '--auto', '--merge', '--match-head-commit']], model);
      assert.equal(perform(p, enable.action).status, 0);
      assert.ok(p.sim.calls().some((c) => c.join(' ') === `pr merge ${number} --auto --merge --match-head-commit ${trainHead}`), model);
      assert.deepEqual(endOf(nextIn(p)), [1, 'end', 'waiting-on-github', 'train-auto-merge-on']);
    } else {
      assert.deepEqual(endOf(nextIn(p)), [1, 'end', 'waiting-for-owner', 'train-ready'], model);
      assert.equal(p.sim.calls().some((c) => c.includes('--auto')), false, 'trunk never enables auto-merge');
    }
    // GitHub marks alpha merged; the train's merge is the stub's auto-merge in trunk-auto and the owner's step in trunk
    p.sim.merge(p.changes.alpha.number);
    if (model === 'trunk-auto') p.sim.merge(number);
    else assert.equal(p.sim.gh(p.t.main)(['pr', 'merge', String(number), '--merge']).status, 0, 'the owner\'s merge');
    const mergeCommit = p.sim.pr(number).mergeCommit;
    assert.equal(p.sim.pr(number).state, 'MERGED', model);
    git(p.t.main, 'fetch', '-q', 'origin');
    for (const c of Object.values(p.changes)) git(c.wt, 'fetch', '-q', 'origin');

    // alpha: GitHub marked it merged, delivered, nothing posted
    assert.equal(p.next('alpha').step, 'retro', model);
    assert.deepEqual(p.sim.writes().filter((c) => c[1] === 'comment' || c[1] === 'close'), [], model);
    // beta: still open, delivered by the train, closed with the comment before its retro
    const close = p.next('beta');
    const comment = commentOf(n, number, mergeCommit);
    assert.deepEqual([close.step, close.comment], ['close-boarded-pr', comment], model);
    closeAsSkill(p, 'beta', close);
    assert.equal(p.next('beta').step, 'retro', model);
    assert.deepEqual(p.sim.writes().filter((c) => c[1] === 'comment' || c[1] === 'close').map((c) => [c[1], c[2]]), [['comment', String(p.changes.beta.number)], ['close', String(p.changes.beta.number)]], model);
    // the train's own run finds it closed and goes on to clean up
    assert.equal(nextIn(p).action.step, 'clean-train', model);
    // auto-merge was never enabled on a boarded change's own pull request
    const autos = p.sim.calls().filter((c) => c[0] === 'pr' && c[1] === 'merge' && c.includes('--auto'));
    assert.deepEqual(autos.map((c) => c[2]), model === 'trunk-auto' ? [String(number)] : [], model);
  }
});

test('delivery-train docs: pr-verifier leaves the parts the train proves to the train, and a change that edits the key runs every part', () => {
  const agent = repoFile('plugins', 'core', 'agents', 'pr-verifier.md');
  assert.match(agent, /`devkit\.delivery\.train`/, 'it names the key');
  assert.match(agent, /default branch/, 'it reads the key from the default branch\'s settings');
  assert.match(agent, /a gate part equal to a part of that command is not run/, 'the rule');
  assert.ok(agent.includes('| <gate> | \\`<part>\\` | train: proven by the train record |'), 'the row, written as the gates row is, ends in a cell that starts with train:');
  assert.match(agent, /adds, edits or removes the key runs every part/, 'a change that edits the key runs every part');
  assert.doesNotMatch(agent, /gh pr comment/);
});

test('delivery-train docs: the post-merge section and CONTRIBUTING say what a merged train delivers and how a release rides it', () => {
  const flow = repoFile('docs', 'openspec-flow.md');
  const post = sliceOf(flow, '### After the merge: the archive steps', '## Shipping a change: ship modes');
  for (const [what, re] of [
    ['delivered by a train', /delivered by a train/i],
    ['the record that delivers it', /record of a merged train/],
    ['the head it must list', /at the head of its own pull request/],
    ['the close step', /`close-boarded-pr`/],
    ['the comment', /Delivered by train <n> in #<train pull request> \(merge commit <sha7>\)/],
    ['a train head is never the change\'s own', /head `train\/<n>` is never a change's own pull request/],
    ['the archives on the train', /archive of a delivered change boards the next train/],
  ]) assert.match(post, re, `the post-merge section names ${what}`);

  const contributing = repoFile('CONTRIBUTING.md');
  for (const [what, re] of [
    ['the merge during review', /a boarded change never merges the base for a sibling/],
    ['the numbers on the train', /takes its release numbers on the train/],
    ['the tag of the train', /tagged `v<the train's version>` on the train's merge commit/],
    ['no tag for the boarded versions', /the intermediate versions of the boarded changes get no tag/],
  ]) assert.match(contributing, re, `CONTRIBUTING names ${what}`);
});

// ---- train-join-number-item: the train's own-commit rule accepts the `- Number:` item the join wrote

const NUMBER_NONE_ITEM = '- Number: none; this record follows the release-note rule, so the delivery\n  numbers it once, at the merge\n  - and rewrites its citations\n';
const itemRecord = (heading, item) => `${heading}\n\n- Status: accepted\n${item}- Relies on: something\n\nBody of the record.\n`;
const JOIN_ITEM = (number, id, suffix = '') => `- Number: ${number}, given by the delivery train at the join of change ${id}${suffix}\n`;
// A noted train cut by hand (numberingTrain) whose boarded change `alpha` holds a record with the three-line `- Number: none` item and whose
// join leaves the numbered record `docs/adr/0001-alpha.md` with `item` in its place (`original` is the item the unnumbered record held).
function itemTrain(item, { original = NUMBER_NONE_ITEM } = {}) {
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [UNNUMBERED]: itemRecord('# ADR [alpha]: alpha', original) } });
  return numberingTrain(p, 1, 'alpha', { writes: { [FIRST]: itemRecord('# ADR 0001: alpha', item) } });
}

// Invariant: the train's own-commit rule accepts the item the join wrote in a record it numbered; layer: trainCheck behind `--ci` after the
// real numberRelease of the departure (the join runs on a detached HEAD and is given the train's number, so the item ends with it); suite: this file.
test('train-join-number-item T30: the real departure writes the item for its number with the suffix of its train, and devkit-reviews passes', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [UNNUMBERED]: itemRecord('# ADR [alpha]: alpha', NUMBER_NONE_ITEM) } });
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  assert.equal(out.out.n, 1);
  const wt = out.out.worktree;
  const number = readdirSync(join(wt, 'docs/adr')).map((n) => /^(\d{4})-alpha\.md$/.exec(n)?.[1]).find(Boolean);
  assert.ok(number, 'the train numbers alpha');
  assert.equal(readFileSync(join(wt, `docs/adr/${number}-alpha.md`), 'utf8'), itemRecord(`# ADR ${number}: alpha`, JOIN_ITEM(number, 'alpha', ' (train 1)')));
  const r = ciIn(wt, { head: 'train/1' });
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: a departure numbered other than 1 writes its own number and the own-commit rule reads the same number from the record; layer: as
// T30, behind a local train/4 branch with no record (nextNumber gives 5, underWay sees no train under way); suite: this file.
test('train-join-passes-train-number D1: a departure numbered 5 writes (train 5), and devkit-reviews on train/5 accepts it', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [UNNUMBERED]: itemRecord('# ADR [alpha]: alpha', NUMBER_NONE_ITEM) } });
  git(p.t.main, 'branch', 'train/4', 'origin/main');
  const out = departIn(p);
  assert.equal(out.code, 0, JSON.stringify(out.out));
  assert.equal(out.out.n, 5);
  assert.equal(out.out.branch, 'train/5');
  const wt = out.out.worktree;
  const number = readdirSync(join(wt, 'docs/adr')).map((n) => /^(\d{4})-alpha\.md$/.exec(n)?.[1]).find(Boolean);
  assert.ok(number, 'the train numbers alpha');
  assert.equal(readFileSync(join(wt, `docs/adr/${number}-alpha.md`), 'utf8'), itemRecord(`# ADR ${number}: alpha`, JOIN_ITEM(number, 'alpha', ' (train 5)')));
  const r = ciIn(wt, { head: 'train/5' });
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: the rename and the item given back are the whole edit (`release-edit`); layer: trainCheck behind `--ci`; suite: this file.
test('train-join-number-item T31: a hand join that writes the item for the record\'s number passes', (t) => {
  realGit(t);
  const r = ciOf(itemTrain(JOIN_ITEM('0001', 'alpha')));
  assert.equal(r.code, 0, r.out + r.err);
});

test('train-join-number-item T32: the same item ending (train 1) on train 1 passes', (t) => {
  realGit(t);
  const r = ciOf(itemTrain(JOIN_ITEM('0001', 'alpha', ' (train 1)')));
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: the item beside a rewritten earlier citation is judged line by line (`join-citations`); layer: trainCheck behind `--ci`; suite: this file.
test('train-join-number-item T33: the item beside a rewritten citation of the record passes', (t) => {
  realGit(t);
  const p = project({ train: 'true', config: NOTED_TRAIN, files: RELEASE_BASE });
  const quoted = (cite) => `\nIt was ${cite}.\n`;
  addChange(p, 'alpha', { files: { ...notedFiles('alpha'), [UNNUMBERED]: itemRecord('# ADR [alpha]: alpha', NUMBER_NONE_ITEM) + quoted('ADR [alpha]') } });
  const made = numberingTrain(p, 1, 'alpha', { writes: { [FIRST]: itemRecord('# ADR 0001: alpha', JOIN_ITEM('0001', 'alpha')) + quoted('ADR 0001') } });
  const r = ciOf(made);
  assert.equal(r.code, 0, r.out + r.err);
});

// Invariant: every other item text fails as before; layer: trainCheck behind `--ci`; suite: this file. One guard each.
const itemRefused = (t, item, opts) => {
  realGit(t);
  const made = itemTrain(item, opts);
  const r = ciOf(made);
  assert.equal(r.code, 1, r.out + r.err);
  assert.match(r.out, new RegExp(`${made.ranAt.slice(0, 7)} \\(chore\\(train\\): join [^\\n]*changes docs/adr/0001-alpha\\.md:`));
};
test('train-join-number-item T34: an item for another number than the record\'s is refused', (t) => {
  itemRefused(t, JOIN_ITEM('0002', 'alpha'));
});
test('train-join-number-item T35: an item that names a change the train does not board is refused', (t) => {
  itemRefused(t, JOIN_ITEM('0001', 'gamma'));
});
test('train-join-number-item T36: an item ending (train 5) on train 1 is refused', (t) => {
  itemRefused(t, JOIN_ITEM('0001', 'alpha', ' (train 5)'));
});
test('train-join-number-item T37: the join\'s item over an unnumbered form with no none item is refused', (t) => {
  itemRefused(t, JOIN_ITEM('0001', 'alpha'), { original: '- Number: 0099, drafted by hand\n' });
});

// Invariant: the change's own pull request check judges the commit as before; layer: releaseOnlyEdit with its default context against
// the train's release-edit item; suite: this file.
test('train-join-number-item T38: releaseOnlyEdit with its default context refuses the commit the train\'s release-edit item accepts', (t) => {
  realGit(t);
  const made = itemTrain(JOIN_ITEM('0001', 'alpha'));
  const before = made.boarded[0].head;
  const item = deliver.trainOwnAccepts(made.wt, { record: 'openspec/trains/1.md', releaseFile: 'plugins/a/.claude-plugin/plugin.json', changes: ['alpha'] }).find((i) => i.id === 'release-edit');
  assert.equal(item.accepts(FIRST, before, made.ranAt), true, 'the train accepts it');
  assert.equal(deliver.releaseOnlyEdit(made.wt, before, made.ranAt, FIRST), false, 'the branch\'s own check does not');
});

// ---- join-number-item-nits: a train record with no number has no train (N2)

// Invariant: an item that names a train is the train's own only over a record whose file name gives that train's number: over a record
// path with no digits (`ctx.numberItem.train` null) an item ending ` (train 0)` is accepted by no item of trainOwnAccepts, and an item
// with no suffix is accepted as over a numbered record; layer: trainOwnAccepts in process on the train worktree of itemTrain, real git;
// suite: this file.
const NO_DIGITS_RECORD = 'openspec/trains/train.md';
const acceptingItems = (made, record) => deliver.trainOwnAccepts(made.wt, { record, releaseFile: 'plugins/a/.claude-plugin/plugin.json', changes: ['alpha'] })
  .filter((item) => item.accepts(FIRST, made.boarded[0].head, made.ranAt)).map((item) => item.id);
test('join-number-item-nits N2: over a train record whose file name has no digits, an item ending (train 0) is refused and an item with no train is accepted', (t) => {
  realGit(t);
  assert.deepEqual(acceptingItems(itemTrain(JOIN_ITEM('0001', 'alpha', ' (train 0)')), NO_DIGITS_RECORD), [], 'an item that names a train');
  assert.deepEqual(acceptingItems(itemTrain(JOIN_ITEM('0001', 'alpha')), NO_DIGITS_RECORD), ['release-edit', 'join-citations'], 'an item with no train');
});
