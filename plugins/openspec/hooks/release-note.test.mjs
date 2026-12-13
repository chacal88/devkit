// Tests for the release note and the release state of deliver-check.mjs (release-at-merge D-1 to D-3a, D-15): the reader of
// `openspec/changes/<id>/release.md`, the lines the delivery computes, the state of a branch against them, the rule a project follows and
// the module boundary. Run by `node scripts/test-suite.mjs`, in a process of its own; alone:
// `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync, readdirSync, cpSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as D from './deliver-check.mjs';
import * as R from './release-merge.mjs';
import * as C from './delivery-row.mjs';
import { useGit } from './guard.mjs';
import { git, put, commitAll, shipRepo, GIT_ENV } from './test-fixtures.mjs';
import { tmpFolder } from './test-tmp.mjs';
import {
  REL_FILE, REL_CONFIG, NOTE_TEXT, ASSIGNED_CHANGELOG, CHANGELOG0, START_ADR, releaseLayout, noteRepo, stepCommit, baseReleases, noteShip, tickAll, driveToReady,
} from './deliver-check-fixtures.mjs';
import { fakeGitFile, realGit, spawnNodeSync } from '../../../scripts/git-fake.mjs';

fakeGitFile();

const here = dirname(fileURLToPath(import.meta.url));
// The branch variables a run of the checker must not inherit from the machine it runs on.
const BLANK = { DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' };

const note = (...lines) => `${lines.join('\n')}\n`;
const stateOf = (root) => D.releaseState(root, 'feat', D.gitFacts(root, { base: 'main' }));
const rewriteVersion = (root, path, version) => {
  const file = join(root, path);
  const obj = JSON.parse(readFileSync(file, 'utf8'));
  obj.version = version;
  writeFileSync(file, `${JSON.stringify(obj, null, 2)}\n`);
};
const nextOf = (t) => D.nextStep(D.collectState(t.root, 'feat', { env: { ...t.env, ...BLANK } }));

// ---------------------------------------------------------------- AC-1: the reader

test('release-note AC-1 reader: a complete note is read with its packs, the largest bump as the marketplace bump, the title and the body', () => {
  const r = D.parseReleaseNote(NOTE_TEXT);
  assert.equal(r.error, undefined);
  assert.deepEqual(r.packs, [{ name: 'devkit-openspec', kind: 'minor' }, { name: 'devkit-core', kind: 'patch' }]);
  assert.equal(r.marketplace, 'minor');
  assert.equal(r.release, null);
  assert.equal(r.title, 'a change that does a thing');
  assert.equal(r.body, '- **devkit-openspec**: it does a thing\n- **devkit-core**: it helps');
});

test('release-note AC-1 reader: the marketplace and release lines are read when given, and a file name constant names the note', () => {
  assert.equal(D.RELEASE_NOTE, 'release.md');
  const r = D.parseReleaseNote(note('packs:', '- devkit-core: patch', 'marketplace: major', 'release: minor', '', '## t', '', 'body'));
  assert.equal(r.marketplace, 'major');
  assert.equal(r.release, 'minor');
  assert.equal(D.parseReleaseNote(note('packs:', '- a: patch', '- b: major', '', '## t', 'body')).marketplace, 'major', 'the default is the largest pack bump');
});

test('release-note AC-1 reader: packs: [] is no release and needs no title and no body', () => {
  const r = D.parseReleaseNote(note('packs: []'));
  assert.equal(r.error, undefined);
  assert.deepEqual(r.packs, []);
  assert.equal(r.marketplace, null);
  assert.equal(D.parseReleaseNote(note('# Release note', '', 'packs: []', '', '## t', '', 'body')).title, 't', 'a title and a body are allowed too');
});

test('release-note AC-1 reader: CRLF is read as LF and a last line with no newline as if it had one', () => {
  const lf = D.parseReleaseNote(NOTE_TEXT);
  assert.deepEqual(D.parseReleaseNote(NOTE_TEXT.replace(/\n/g, '\r\n')), lf);
  assert.deepEqual(D.parseReleaseNote(NOTE_TEXT.replace(/\n$/, '')), lf);
  assert.equal(D.parseReleaseNote('packs: []').error, undefined);
});

test('release-note AC-1 reader: a code fence that is closed, backticks or tildes, is part of the body', () => {
  for (const fence of ['```', '~~~']) {
    const r = D.parseReleaseNote(note('packs:', '- devkit-core: patch', '', '## t', '', 'text', `${fence}js`, 'code', fence));
    assert.equal(r.error, undefined, fence);
    assert.match(r.body, /code/);
  }
});

// Review round 1 (code-quality nit F5, D-23): changelogEntry would write a `## ` body line into CHANGELOG.md as a version heading of its own,
// which parseChangelog and the changelog rule of check.py read as a version; a `### ` line and a `## ` line inside a fence are text.
test('release-note AC-1 reader: a ## line in the changelog body is refused naming its line; a ### line and a fenced ## line are kept', () => {
  const refused = D.parseReleaseNote(note('packs:', '- devkit-core: patch', '', '## t', '', 'text', '## 2.0.0 — another', '- x'));
  assert.equal(refused.error, 'release.md: changelog body: line 7: "## 2.0.0 — another" is a version heading; write ### or a list item');
  assert.equal(refused.packs, undefined, 'a refused note gives no fields');
  const kept = D.parseReleaseNote(note('packs:', '- devkit-core: patch', '', '## t', '', 'text', '### a part', '- x', '```md', '## inside a fence', '```'));
  assert.equal(kept.error, undefined);
  assert.equal(kept.title, 't');
  assert.equal(kept.body, 'text\n### a part\n- x\n```md\n## inside a fence\n```');
});

const REFUSED = [
  ['an empty file', '', /^release\.md: packs: missing/],
  ['no packs line', note('## t', 'body'), /^release\.md: packs: missing/],
  ['a list line that is not "- name: kind"', note('packs:', '- devkit-core patch', '', '## t', 'body'), /^release\.md: packs: line 2: "- devkit-core patch"/],
  ['a kind outside patch, minor and major', note('packs:', '- devkit-core: big', '', '## t', 'body'), /^release\.md: packs: devkit-core: "big" is not patch, minor or major/],
  ['a pack twice', note('packs:', '- devkit-core: patch', '- devkit-core: minor', '', '## t', 'body'), /^release\.md: packs: devkit-core is listed twice/],
  ['marketplace: before packs:', note('marketplace: minor', 'packs: []'), /^release\.md: marketplace: out of order/],
  ['release: before marketplace:', note('packs: []', 'release: minor', 'marketplace: minor', '', '## t', 'body'), /^release\.md: marketplace: out of order/],
  ['marketplace: twice', note('packs: []', 'marketplace: minor', 'marketplace: patch', '', '## t', 'body'), /^release\.md: marketplace: given twice/],
  ['a marketplace bump that is not one', note('packs: []', 'marketplace: huge', '', '## t', 'body'), /^release\.md: marketplace: "huge" is not patch, minor or major/],
  ['a release bump that is not one', note('packs: []', 'release: huge', '', '## t', 'body'), /^release\.md: release: "huge" is not patch, minor or major/],
  ['an unknown line before the title', note('packs: []', 'foo bar'), /^release\.md: line 2: "foo bar" is not a field of the note/],
  ['no title for a note that releases', note('packs:', '- devkit-core: patch'), /^release\.md: changelog title: missing/],
  ['no title for a release: bump alone', note('packs: []', 'release: minor'), /^release\.md: changelog title: missing/],
  ['no body for a note that releases', note('packs:', '- devkit-core: patch', '', '## t', ''), /^release\.md: changelog body: empty/],
  ['a code fence never closed', note('packs:', '- devkit-core: patch', '', '## t', '', 'text', '```js', 'code'), /^release\.md: changelog body: a code fence opened at line 7 is never closed/],
];
for (const [label, text, pattern] of REFUSED) {
  test(`release-note AC-1 reader: refuses ${label} naming the field`, () => {
    const r = D.parseReleaseNote(text);
    assert.match(r.error ?? '', pattern);
    assert.equal(r.packs, undefined, 'a refused note gives no fields');
  });
}

test('release-note AC-1 reader: releaseNoteHash is the first 12 hex of the sha256 of the file bytes, null with no file', () => {
  const root = noteRepo();
  const dir = join(root, 'openspec', 'changes', 'feat');
  assert.equal(D.releaseNoteHash(dir), `sha256:${createHash('sha256').update(NOTE_TEXT).digest('hex').slice(0, 12)}`);
  assert.equal(D.releaseNoteHash(join(root, 'openspec', 'changes', 'archive')), null);
});

// ---------------------------------------------------------------- AC-1: the errors only the repository can find

const computeAt = (root, text, { setting = REL_FILE, adrs = [] } = {}) => D.computeRelease(D.repoReader(root), 'main', D.parseReleaseNote(text), setting, adrs);

test('release-note AC-1 reader: a pack the project does not have is refused naming it', () => {
  const root = noteRepo();
  assert.throws(() => computeAt(root, note('packs:', '- devkit-nope: patch', '', '## t', 'body')), { name: 'ReleaseError', message: /^release\.md: packs: devkit-nope is not a pack of this project/ });
});

test('release-note AC-1 reader: marketplace: in a project with no marketplace file is refused, a default marketplace is not', () => {
  const { ['.claude-plugin/marketplace.json']: _gone, ...without } = releaseLayout();
  const root = noteRepo({ files: without });
  assert.throws(() => computeAt(root, note('packs:', '- devkit-core: patch', 'marketplace: minor', '', '## t', 'body')), { name: 'ReleaseError', message: /^release\.md: marketplace: the project has no \.claude-plugin\/marketplace\.json/ });
  const ok = computeAt(root, note('packs:', '- devkit-core: patch', '', '## t', 'body'));
  assert.equal(ok.files['.claude-plugin/marketplace.json'], undefined);
});

test('release-note AC-1 reader: release: when the release file is a pack manifest is refused naming the pack', () => {
  const root = noteRepo();
  assert.throws(() => computeAt(root, note('packs: []', 'release: minor', '', '## t', 'body')), { name: 'ReleaseError', message: /^release\.md: release: plugins\/openspec\/\.claude-plugin\/plugin\.json is the manifest of devkit-openspec; state its bump under packs:/ });
});

// ---------------------------------------------------------------- AC-2: the lines the delivery writes

test('release-note AC-2 computed: computeRelease gives the versions, the changelog entry, the pin and the ADR number the step writes', () => {
  const root = noteRepo();
  const r = computeAt(root, NOTE_TEXT, { adrs: ['docs/adr/feat.md'] });
  assert.deepEqual(r.versions, { packs: { 'devkit-openspec': '1.1.0', 'devkit-core': '1.0.1' }, metadata: '1.1.0' });
  assert.equal(JSON.parse(r.files[REL_FILE]).version, '1.1.0');
  assert.equal(JSON.parse(r.files['plugins/core/.claude-plugin/plugin.json']).version, '1.0.1');
  const market = JSON.parse(r.files['.claude-plugin/marketplace.json']);
  assert.deepEqual([market.metadata.version, ...market.plugins.map((p) => p.version)], ['1.1.0', '1.1.0', '1.0.1']);
  assert.equal(r.files['CHANGELOG.md'], ASSIGNED_CHANGELOG);
  assert.deepEqual(D.pinsIn(r.files['docs/openspec-flow.md']), ['v1.1.0']);
  assert.deepEqual(r.adrs, [{ slug: 'feat', folder: 'docs/adr', from: 'docs/adr/feat.md', to: 'docs/adr/0002-feat.md', number: '0002' }]);
});

test('release-note AC-2 computed: two ADRs of one change take the next numbers in the order listed', () => {
  const root = noteRepo({ files: { ...releaseLayout(), 'docs/adr/0007-seven.md': '# ADR 0007\n' } });
  const r = computeAt(root, 'packs: []\n', { adrs: ['docs/adr/feat.md', 'docs/adr/feat-store.md'] });
  assert.deepEqual(r.adrs.map((a) => a.to), ['docs/adr/0008-feat.md', 'docs/adr/0009-feat-store.md']);
});

test('release-note AC-2 computed: a note that releases nothing writes nothing', () => {
  const root = noteRepo();
  const r = computeAt(root, 'packs: []\n');
  assert.deepEqual(r.files, {});
  assert.deepEqual(r.versions, { packs: {} });
  assert.deepEqual(r.adrs, []);
});

test('release-note AC-2 computed: changelogEntry inserts above the first ## line and rewrites only the listed packs bullets', () => {
  const out = D.changelogEntry('# Changelog\n\nintro\n\n## 1.0.0 — first\n\n- x\n', '1.1.0', 't', '- **a**: one\n- **b**: two\n  - **a**: nested\n- plain **a**: no', { a: '1.1.0' });
  assert.equal(out, '# Changelog\n\nintro\n\n## 1.1.0 — t\n\n- **a** 1.1.0: one\n- **b**: two\n  - **a** 1.1.0: nested\n- plain **a**: no\n\n## 1.0.0 — first\n\n- x\n');
});

test('release-note AC-2 computed: changelogEntry appends the entry when the base has no ## line', () => {
  assert.equal(D.changelogEntry('# Changelog\n', '1.1.0', 't', 'body', {}), '# Changelog\n\n## 1.1.0 — t\n\nbody\n');
});

// ---------------------------------------------------------------- AC-2: the state of a branch

test('release-note AC-2 state: a branch that holds the base lines and an unnumbered ADR is unassigned', () => {
  const s = stateOf(noteRepo());
  assert.equal(s.kind, 'unassigned');
  assert.deepEqual(s.paths, []);
  assert.equal(s.current, false);
});

test('release-note AC-2 state: a branch that holds what the step writes is assigned, and current while the base is in it', () => {
  const root = noteRepo();
  stepCommit(root);
  const s = stateOf(root);
  assert.equal(s.kind, 'assigned');
  assert.equal(s.current, true);
});

test('release-note AC-2 state: an assigned branch stays assigned and is not current once the base has moved', () => {
  const root = noteRepo();
  stepCommit(root);
  baseReleases(root, { 'src/other.ts': 'other\n' });
  const s = stateOf(root);
  assert.equal(s.kind, 'assigned');
  assert.equal(s.current, false);
});

test('release-note AC-2 state: a version edited by hand is hand and names the manifest', () => {
  const root = noteRepo();
  rewriteVersion(root, REL_FILE, '1.0.7');
  commitAll(root, 'hand');
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', [REL_FILE]]);
});

test('release-note AC-2 state: a version that is neither the base\'s nor the computed one is hand even when the computed ones are in', () => {
  const root = noteRepo();
  stepCommit(root);
  rewriteVersion(root, 'plugins/core/.claude-plugin/plugin.json', '1.0.9');
  commitAll(root, 'hand');
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['plugins/core/.claude-plugin/plugin.json']]);
});

test('release-note AC-2 state: an edited changelog is hand and names CHANGELOG.md', () => {
  const root = noteRepo();
  put(root, { 'CHANGELOG.md': `${CHANGELOG0}\n## 0.9.0 — older\n` });
  commitAll(root, 'hand');
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['CHANGELOG.md']]);
});

test('release-note AC-2 state: an edited CI pin is hand and names the flow page', () => {
  const root = noteRepo();
  put(root, { 'docs/openspec-flow.md': readFileSync(join(root, 'docs/openspec-flow.md'), 'utf8').replace('v1.0.0', 'v9.9.9') });
  commitAll(root, 'hand');
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['docs/openspec-flow.md']]);
});

test('release-note AC-2 state: a release file that is not a manifest, edited by hand, is hand', () => {
  const pkg = (v) => `${JSON.stringify({ name: 'app', version: v }, null, 2)}\n`;
  const root = noteRepo({ config: 'schema: devkit-lite\ndevkit:\n  release_tag: package.json\n', files: { 'package.json': pkg('1.4.0'), 'CHANGELOG.md': '# Changelog\n\n## 1.4.0 — old\n\n- x\n' }, adr: false, note: note('packs: []', 'release: minor', '', '## t', '', 'body') });
  assert.equal(stateOf(root).kind, 'unassigned');
  put(root, { 'package.json': pkg('1.4.3') });
  commitAll(root, 'hand');
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['package.json']]);
  put(root, { 'package.json': pkg('1.5.0') });
  commitAll(root, 'what the step writes');
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['CHANGELOG.md']], 'the changelog entry is still missing: half of what the step writes');
});

test('release-note AC-2 state: the versions written with the ADR still unnumbered are hand and name the ADR', () => {
  const root = noteRepo();
  stepCommit(root, { adr: false });
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['docs/adr/feat.md']]);
});

test('release-note AC-2 state: the ADR numbered with the versions not written is hand and names the versions', () => {
  const root = noteRepo();
  stepCommit(root, { versions: false, changelog: false, pin: false });
  const s = stateOf(root);
  assert.equal(s.kind, 'hand');
  assert.ok(s.paths.includes(REL_FILE), s.paths.join(', '));
});

test('release-note AC-2 state: an ADR numbered with another number than the next free one is hand', () => {
  const root = noteRepo();
  stepCommit(root);
  git(root, 'mv', 'docs/adr/0002-feat.md', 'docs/adr/0005-feat.md');
  commitAll(root, 'hand');
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['docs/adr/feat.md']]);
});

// train-citation-scan-added-lines AC-4: the invariant is "a citation still standing is read in whole files, so one on a line the base holds
// keeps the numbered ADR hand"; the layer that owns it is releaseState (citedAt through adrValue); its suite is this file.
test('train-citation-scan-added-lines AC-4 state: a citation still standing on a line the base holds keeps the numbered ADR hand', () => {
  const root = noteRepo({ files: { ...releaseLayout(), 'docs/spec.md': 'Example: ADR [feat].\n' } });
  stepCommit(root);
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['docs/adr/feat.md']]);
});

// The shape of the setting tests below: the branch adds to a file the base holds a line citing `other`, which has not landed. The facts are
// read here, before the test makes its setting, so only the release state reads git under it. Real git: the fake applies no diff setting.
const addedCitationRepo = (t, base = {}) => {
  realGit(t);
  const root = noteRepo({ files: { ...releaseLayout(), 'docs/spec.md': 'Keep.\n', ...base }, extra: { 'docs/spec.md': 'Keep.\nAmends ADR [other].\n' } });
  return { root, facts: D.gitFacts(root, { base: 'main' }) };
};
const unlandedOf = ({ root, facts }) => D.releaseState(root, 'feat', facts).citations.unlanded;

// train-citation-scan-added-lines AC-2: the invariant is "an added citation is read whatever diff.external says"; the layer that owns it is
// releaseState (the state the checker, the step and the join build); its suite is this file.
test('train-citation-scan-added-lines AC-2 settings: an added citation is read with diff.external set', (t) => {
  const repo = addedCitationRepo(t);
  git(repo.root, 'config', 'diff.external', 'true');
  assert.deepEqual(unlandedOf(repo), ['other']);
});

// train-citation-scan-added-lines AC-2: the invariant is "an added citation is read whatever GIT_EXTERNAL_DIFF says"; the layer that owns it
// is releaseState; its suite is this file.
test('train-citation-scan-added-lines AC-2 settings: an added citation is read with GIT_EXTERNAL_DIFF set', (t) => {
  const repo = addedCitationRepo(t);
  const before = process.env.GIT_EXTERNAL_DIFF;
  process.env.GIT_EXTERNAL_DIFF = 'true';
  try {
    assert.deepEqual(unlandedOf(repo), ['other']);
  } finally {
    if (before === undefined) delete process.env.GIT_EXTERNAL_DIFF;
    else process.env.GIT_EXTERNAL_DIFF = before;
  }
});

// train-citation-scan-added-lines AC-2: the invariant is "an added citation is read on the file's own text, never on a textconv driver's";
// the layer that owns it is releaseState; its suite is this file.
test('train-citation-scan-added-lines AC-2 settings: an added citation is read through a textconv driver', (t) => {
  const repo = addedCitationRepo(t, { '.gitattributes': 'docs/spec.md diff=up\n' });
  git(repo.root, 'config', 'diff.up.textconv', 'head -n1');
  assert.deepEqual(unlandedOf(repo), ['other']);
});

// train-citation-scan-added-lines AC-2: the invariant is "an added citation is read whatever the colour settings say"; the layer that owns it
// is releaseState; its suite is this file.
test('train-citation-scan-added-lines AC-2 settings: an added citation is read with color.ui always', (t) => {
  const repo = addedCitationRepo(t);
  git(repo.root, 'config', 'color.ui', 'always');
  assert.deepEqual(unlandedOf(repo), ['other']);
});

// train-citation-scan-added-lines AC-2: the invariant is "an added citation is read in a text file an attribute marks as not diffed"; the
// layer that owns it is releaseState; its suite is this file.
test('train-citation-scan-added-lines AC-2 settings: an added citation is read in a file with the -diff attribute', (t) => {
  const repo = addedCitationRepo(t, { '.gitattributes': 'docs/spec.md -diff\n' });
  assert.deepEqual(unlandedOf(repo), ['other']);
});

// train-citation-scan-added-lines AC-2: the invariant is "whether a file is binary is decided by its head text, so a file that was binary on
// the base and is text on the head is read"; the layer that owns it is releaseState; its suite is this file.
test('train-citation-scan-added-lines AC-2 state: an added citation is read in a file binary on the base and text on the head', () => {
  const root = noteRepo({ files: { ...releaseLayout(), 'docs/spec.md': 'x\0y\n' }, extra: { 'docs/spec.md': 'Keep.\nAmends ADR [other].\n' } });
  assert.deepEqual(stateOf(root).citations.unlanded, ['other']);
});

// train-citation-scan-added-lines AC-2: the invariant is "a listed path is read as that path, never as pathspec magic"; the layer that owns
// it is releaseState; its suite is this file.
test('train-citation-scan-added-lines AC-2 state: an added citation is read in a top-level file whose name starts with a colon', () => {
  const root = noteRepo({ files: { ...releaseLayout(), ':spec.md': 'Keep.\n' }, extra: { ':spec.md': 'Keep.\nAmends ADR [other].\n' } });
  assert.deepEqual(stateOf(root).citations.unlanded, ['other']);
});

// train-citation-scan-added-lines AC-6: the invariant is "a scan that cannot read is an error naming git's failure, never an empty list of
// citations"; the layer that owns it is releaseState; its suite is this file.
test('train-citation-scan-added-lines AC-6 state: a git diff of the scan that fails makes the release state an error', (t) => {
  const { root, facts } = addedCitationRepo(t);
  git(root, 'config', 'diff.orderFile', join(root, 'no-order-file'));
  const s = D.releaseState(root, 'feat', facts);
  assert.deepEqual([s.kind, s.why], ['error', 'release']);
  assert.match(s.error, /^cannot read the ADR citations: git diff exited 128: /);
});

// train-citation-scan-added-lines AC-1: the invariant is "the added lines are those since the merge base, so a base line the base removes or
// rewords after the branch point is not one"; the layer that owns it is releaseState; its suite is this file.
test('train-citation-scan-added-lines AC-1 state: base lines main removes or rewords after the branch point are not read as added', (t) => {
  realGit(t);
  const root = noteRepo({
    files: { ...releaseLayout(), 'docs/spec.md': 'Example: ADR [other].\nKeep.\n', 'docs/rule.md': 'Rule: ADR [other].\nKeep.\n' },
    extra: { 'docs/spec.md': 'Example: ADR [other].\nKeep.\nA new line.\n', 'docs/rule.md': 'Rule: ADR [other].\nKeep.\nA new line.\n' },
  });
  baseReleases(root, { 'docs/spec.md': 'Keep.\n', 'docs/rule.md': 'Rule: reworded.\nKeep.\n' });
  assert.deepEqual(stateOf(root).citations.unlanded, []);
});

test('release-note AC-2 state: a missing origin/<base> is an error naming the fetch, never a pass', () => {
  const root = noteRepo();
  git(root, 'update-ref', '-d', 'refs/remotes/origin/main');
  const s = stateOf(root);
  assert.equal(s.kind, 'error');
  assert.match(s.error, /^cannot compute the release: origin\/main is missing; git fetch origin main$/);
});

test('release-note AC-2 state: a note that cannot be read leaves the state out and the facts carry its message', () => {
  const root = noteRepo({ note: 'packs:\n- devkit-core: big\n' });
  const f = D.releaseFacts(root, 'feat', D.gitFacts(root, { base: 'main' }));
  assert.equal(f.applies, true);
  assert.equal(f.noted, true);
  assert.match(f.note.error, /^release\.md: packs: devkit-core: "big"/);
});

// ---------------------------------------------------------------- AC-5: the records of a change

test('release-note AC-5 adrs: changeAdrs lists the unnumbered records of decisions.md in the folders, in the order listed', () => {
  const root = noteRepo();
  put(root, { 'openspec/changes/feat/decisions.md': '# D\n\n- ADR: `docs/adr/feat-store.md`\n- ADR: `docs/adr/0003-old.md`\n- ADR: `docs/decisions/feat.md`\n- ADR: `notes/feat.md`\n' });
  commitAll(root, 'decisions');
  assert.deepEqual(D.changeAdrs(root, 'HEAD', 'feat'), ['docs/adr/feat-store.md', 'docs/decisions/feat.md']);
  assert.deepEqual(D.changeAdrs(root, null, 'feat'), ['docs/adr/feat-store.md', 'docs/decisions/feat.md'], 'null reads the working tree');
  assert.deepEqual(D.changeAdrs(root, 'HEAD', 'nope'), []);
});

test('release-note AC-5 adrs: ADR_DIRS and ADR_LINES live in deliver-check.mjs and delivery-row.mjs re-exports ADR_DIRS', () => {
  assert.deepEqual(D.ADR_DIRS, ['docs/adr', 'docs/decisions']);
  assert.equal(C.ADR_DIRS, D.ADR_DIRS);
  assert.deepEqual([...'- ADR: `docs/adr/feat.md`\n'.matchAll(D.ADR_LINES)].map((m) => m[1]), ['docs/adr/feat.md']);
});

// ---------------------------------------------------------------- AC-9: nothing new without the setting

test('release-note AC-9 no key: the project names no devkit.release_tag, so no rule applies whatever release.md holds', () => {
  const root = noteRepo({ config: 'schema: devkit-lite\n', note: 'packs:\n- devkit-core: big\n' });
  assert.equal(D.releaseTagOf(root), null);
  assert.deepEqual(D.releaseFacts(root, 'feat', D.gitFacts(root, { base: 'main' })), { applies: false });
  assert.equal(stateOf(root), null);
});

test('release-note AC-9 no key: the delivery checker walks a change with a malformed release.md to ready as before', () => {
  const t = shipRepo({ ship: 'pr' });
  put(t.root, { 'openspec/changes/feat/release.md': 'packs:\n- devkit-core: big\n', 'plugins/openspec/hooks/x.mjs': 'x\n' });
  commitAll(t.root, 'a pack file and a note');
  const taken = driveToReady(t);
  assert.equal(taken.at(-1), 'ready', taken.join(' > '));
  assert.ok(!taken.includes('assign-release'));
  assert.deepEqual(D.collectState(t.root, 'feat', { env: t.env }).release, { applies: false }, 'the state records that no release rule applies');
});

test('release-note AC-9 release file missing: the key names a file the project does not have and nothing is written or refused', () => {
  const text = note('packs: []', 'release: minor', '', '## t', '', 'body');
  const root = noteRepo({ config: 'schema: devkit-lite\ndevkit:\n  release_tag: missing.json\n', files: { 'CHANGELOG.md': CHANGELOG0 }, adr: false, note: text });
  const r = computeAt(root, text, { setting: 'missing.json' });
  assert.deepEqual(r.files, {});
  assert.deepEqual(r.versions, { packs: {} }, 'no version is bumped for a file that is not there');
  assert.equal(stateOf(root).kind, 'assigned');
});

test('release-note AC-9 no key: releaseTagOf names the file the key gives, and null without the key', () => {
  assert.equal(D.releaseTagOf(noteRepo()), REL_FILE);
  assert.equal(D.releaseTagOf(noteRepo({ config: 'schema: devkit-lite\n' })), null);
});

// ---------------------------------------------------------------- AC-11: a release or a note that says there is none

test('release-note AC-11 no release: a note of packs: [] has nothing to write and is assigned at once', () => {
  const root = noteRepo({ note: 'packs: []\n', adr: false });
  const s = stateOf(root);
  assert.equal(s.kind, 'assigned');
  assert.equal(s.current, true);
});

test('release-note AC-11 no release: a pack file changed with no note and no bump is refused naming the pack, a note of packs: [] is not', () => {
  const refused = noteShip({ note: null, adr: false });
  put(refused.root, { 'plugins/openspec/hooks/x.mjs': 'x\n' });
  commitAll(refused.root, 'a pack file');
  tickAll(refused);
  const n = nextOf(refused);
  assert.equal(n.step, 'blocked');
  assert.match(n.reason, /^no release: plugins\/openspec/);

  const passes = noteShip({ note: 'packs: []\n', adr: false });
  put(passes.root, { 'plugins/openspec/hooks/x.mjs': 'x\n' });
  commitAll(passes.root, 'a pack file');
  tickAll(passes);
  assert.doesNotMatch(nextOf(passes).reason ?? '', /^no release:/);
});

// ---------------------------------------------------------------- AC-5, AC-7, AC-8, AC-9: what the step writes (D-4, D-6)

const stepScript = join(here, 'release-merge.mjs');
// The delivery step as the session runs it, in the change's worktree.
const assignIn = (root) => {
  const r = spawnNodeSync(process.execPath, [stepScript, '--assign', '--base', 'main', '--json'], { cwd: root, encoding: 'utf8', env: { ...GIT_ENV, ...BLANK } });
  let out = null;
  try { out = JSON.parse(r.stdout); } catch { /* human output */ }
  return { code: r.status, out, text: r.stderr + r.stdout };
};
const headOf = (root) => git(root, 'rev-parse', 'HEAD');
const readIn = (root, path) => readFileSync(join(root, path), 'utf8');
const changedSince = (root, rev, ...paths) => git(root, 'diff', '--name-only', rev, 'HEAD', '--', ...paths).split('\n').filter(Boolean).sort();
const pkgJson = (v) => `${JSON.stringify({ name: 'app', version: v }, null, 2)}\n`;
const CONSUMER = 'schema: devkit-lite\ndevkit:\n  release_tag: package.json\n';
const CONSUMER_NOTE = note('packs: []', 'release: minor', '', '## t', '', 'body');

test('release-note AC-5 rewrite: ADR [<slug>] becomes ADR <NNNN> and <slug>.md becomes <NNNN>-<slug>.md, each only as a whole token', () => {
  const not = 'Not ADR [feat-store], feat-store.md, myfeat.md, pre-feat.md, x_feat.md, feat.mdx or 0002-feat.md.\n';
  const text = `ADR [feat] and docs/adr/feat.md, (feat.md), adr/feat.md.\n${not}`;
  assert.equal(R.rewriteCitations(text, 'feat', '0002', 'docs/adr/0001-start.md'), `ADR 0002 and docs/adr/0002-feat.md, (0002-feat.md), adr/0002-feat.md.\n${not}`, 'in a file of an ADR folder the bare form names a record');
  assert.equal(R.rewriteCitations(text, 'feat', '0002', 'docs/x.md'), `ADR 0002 and docs/adr/0002-feat.md, (feat.md), adr/0002-feat.md.\n${not}`, 'elsewhere only a form whose folder part is an ADR folder');
});

// Invariant: the train check accepts the join's own rewrite, so both read one definition; layer: the module boundary of deliver-check.mjs
// and release-merge.mjs (train-ci-citation-allowlist D-4); suite: this file.
test('release-note train-ci-citation-allowlist D-4: the join and the train check share one rewriteCitations', () => {
  assert.equal(typeof D.rewriteCitations, 'function');
  assert.equal(R.rewriteCitations, D.rewriteCitations);
});

// Invariant: the train check picks the number of a record numbered earlier as the join does, so both read one definition; layer: the module
// boundary of deliver-check.mjs and release-merge.mjs (train-ci-citation-allowlist D-10); suite: this file.
test('release-note train-ci-citation-allowlist D-10: the join and the train check share one landedNumber', (t) => {
  realGit(t);
  assert.equal(typeof D.landedNumber, 'function');
  assert.equal(R.landedNumber, D.landedNumber);
  const root = tmpFolder('devkit-landed-');
  git(root, 'init', '-q');
  put(root, { 'docs/adr/0003-beta.md': '# beta\n', 'docs/decisions/0004-beta.md': '# beta\n' });
  const rev = commitAll(root, 'records');
  assert.equal(D.landedNumber(D.repoReader(root), rev, 'beta'), '0003', 'the first folder of ADR_DIRS');
  assert.equal(D.landedNumber(D.repoReader(root), rev, 'gamma'), null, 'a slug no folder holds numbered');
});

// Review round 1 (code-quality F2, D-19): the file form names a record only where its folder part is an ADR folder, or with no folder
// part inside an ADR folder; a document elsewhere that shares the slug's name keeps every link to it.
test('release-note AC-5 rewrite: a change named like another document leaves its links alone', () => {
  const root = noteRepo({
    adr: false,
    extra: {
      'openspec/changes/feat/decisions.md': '# Decisions\n\n- ADR: `docs/adr/roles.md`\n',
      'docs/adr/roles.md': '# ADR [roles]: the roles\n\n- Status: proposed\n- Change: `feat`\n',
      'docs/roles.md': '# Roles\n',
      'docs/x.md': 'See [the roles](docs/roles.md), [the rule](adr/roles.md) and ADR [roles].\n',
      'docs/adr/0001-start.md': `${START_ADR}\nSee (roles.md).\n`,
    },
  });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'docs/x.md'), 'See [the roles](docs/roles.md), [the rule](adr/0002-roles.md) and ADR 0002.\n');
  assert.equal(readIn(root, 'docs/adr/0001-start.md'), `${START_ADR}\nSee (0002-roles.md).\n`);
  assert.equal(readIn(root, 'docs/roles.md'), '# Roles\n');
});

test('release-note AC-5 mask: a link to another document renamed by hand is not masked', () => {
  const map = { adrs: [{ number: '0002', slug: 'roles' }], file: null };
  assert.equal(D.maskRelease('See [the roles](docs/0002-roles.md).\n', 'docs/x.md', map), 'See [the roles](docs/0002-roles.md).\n');
  assert.equal(D.maskRelease('See (0002-roles.md).\n', 'docs/x.md', map), 'See (0002-roles.md).\n', 'a bare form outside an ADR folder');
  assert.equal(D.maskRelease('See [the rule](adr/0002-roles.md).\n', 'docs/x.md', map), 'See [the rule](adr/roles.md).\n', 'a form whose folder part is an ADR folder is masked');
  assert.equal(D.maskRelease('See (0002-roles.md).\n', 'docs/adr/0001-start.md', map), 'See (roles.md).\n', 'a bare form inside an ADR folder is masked');
});

// Review round 4 (architecture F9): maskCitations, sharedNumberMatch and givenBackBySpan read `ADR <number>` through one builder.
test('release-note AC-5 mask: adrNumberRe matches ADR <number> as a whole token, global, and escapes the number', () => {
  const re = D.adrNumberRe('0034');
  assert.equal(re.flags, 'g');
  assert.deepEqual('ADR 0034, (ADR 0034).'.match(re), ['ADR 0034', 'ADR 0034']);
  assert.equal(D.adrNumberRe('0034').test('ADR 00345'), false, 'a longer number is not this one');
  assert.equal(D.adrNumberRe('0034').test('xADR 0034'), false, 'a letter before ADR is no citation');
  assert.equal(D.adrNumberRe('0034').test('7ADR 0034'), false, 'a digit before ADR is no citation');
  assert.equal(D.adrNumberRe('0034').test('ADR 0034a'), true, 'only a digit after the number ends the match');
  assert.equal(D.adrNumberRe('00.4').test('ADR 0034'), false, 'the number is read as text, not as a pattern');
  assert.equal(D.adrNumberRe('00.4').test('ADR 00.4'), true);
});

// The separators a citation wraps with after ADR, one of each form the rewrite takes (rewrite-citations-wrapped-adr).
const WRAPS = ['\n', '\n   ', '\r\n', '\n// ', '\n# ', '\n * ', '\n> '];

// Invariant: a citation that wraps after ADR is one citation and the number takes the slug's place, the separator kept; layer:
// rewriteCitations, pure; suite: this file.
test('rewrite-citations-wrapped-adr AC-1 rewrite: a citation that wraps after ADR is numbered with its break, indentation and prefix kept', () => {
  for (const sep of WRAPS) assert.equal(R.rewriteCitations(`see ADR${sep}[feat].`, 'feat', '0002'), `see ADR${sep}0002.`, JSON.stringify(sep));
  assert.equal(R.rewriteCitations('see ADR [feat].', 'feat', '0002'), 'see ADR 0002.');
});

// Invariant: a blank line, a second space or a second prefix is no separator; layer: rewriteCitations, pure; suite: this file.
test('rewrite-citations-wrapped-adr AC-1 rewrite (anchors): a blank line, two spaces or two prefixes leave the text unchanged', () => {
  for (const text of ['ADR\n\n[feat]', 'ADR\n \t\n[feat]', 'ADR\r\n\r\n[feat]', 'ADR  [feat]', 'ADR\n// // [feat]']) {
    assert.equal(R.rewriteCitations(text, 'feat', '0002'), text, JSON.stringify(text));
  }
});

// Invariant: ADR is a whole token on its left; layer: rewriteCitations, pure; suite: this file.
test('rewrite-citations-wrapped-adr AC-1 rewrite (boundary): ADR glued to a letter or a digit is left as written, after anything else it is numbered', () => {
  const numbered = [['ADR [feat]', 'ADR 0002'], ['(ADR [feat])', '(ADR 0002)'], ['see-ADR [feat]', 'see-ADR 0002'], ['(ADR\n[feat])', '(ADR\n0002)']];
  for (const [text, out] of numbered) assert.equal(R.rewriteCitations(text, 'feat', '0002'), out, JSON.stringify(text));
  for (const text of ['xADR [feat]', '7ADR [feat]', 'xADR\n[feat]', '7ADR\n[feat]']) assert.equal(R.rewriteCitations(text, 'feat', '0002'), text, JSON.stringify(text));
});

// Invariant: a wrapped number masks back to the wrapped slug form, so it reads as the numbering's own edit; layer: maskRelease and
// adrNumberRe of deliver-check.mjs, pure; suite: this file.
test('rewrite-citations-wrapped-adr AC-3 mask: a wrapped number masks back to the wrapped slug form, and another number or a blank line does not', () => {
  const map = { adrs: [{ number: '0002', slug: 'feat' }], file: null };
  for (const sep of WRAPS) {
    const slugText = `see ADR${sep}[feat].`;
    assert.equal(D.maskRelease(`see ADR${sep}0002.`, 'docs/x.md', map), slugText, JSON.stringify(sep));
    assert.notEqual(D.maskRelease(`see ADR${sep}0003.`, 'docs/x.md', map), slugText, JSON.stringify(sep));
  }
  assert.equal(D.adrNumberRe('0002').test('ADR\n\n0002'), false);
});

// Invariant: the give-back of what the step wrote keeps the citation's break; layer: givenBackBySpan of release-merge.mjs, pure;
// suite: this file.
test('rewrite-citations-wrapped-adr AC-3 give-back: givenBackBySpan gives a wrapped number back with its break kept', () => {
  const out = R.givenBackBySpan({ recorded: 'Intro.\nSee ADR\n0002 here.\n', working: 'Intro, edited.\nSee ADR\n0002 here.\n', base: 'Intro.\n', path: 'docs/x.md', numbers: [{ number: '0002', slug: 'feat' }] });
  assert.equal(out, 'Intro, edited.\nSee ADR\n[feat] here.\n');
});

// Retro of release-at-merge: adrNumberRe stays the one builder; an inline copy in another hook would pass every other test.
// Invariant: one builder of the ADR token pattern; layer: the source of the hooks; suite: this file.
test('release-note AC-5 mask: no hook builds the ADR number pattern except adrNumberRe', () => {
  const lookbehind = '(?<![A-Za-z0-9])ADR(';
  // One entry per occurrence of `literal` in the hooks' source, by file.
  const holdersOf = (literal) => readdirSync(here).filter((f) => f.endsWith('.mjs') && !/\.test\.mjs$/.test(f)).sort()
    .flatMap((name) => Array(readFileSync(join(here, name), 'utf8').split(literal).length - 1).fill(name));
  assert.deepEqual(holdersOf(lookbehind), ['deliver-check.mjs']);
  // The prefix both forms share: an inline copy of the former one-line pattern, with its space, counts here.
  assert.deepEqual(holdersOf(lookbehind.slice(0, -1)), ['deliver-check.mjs']);
});

test('release-note AC-5 rewrite: the step numbers the ADR, its title and both citation forms, and writes what the release lines of stepCommit hold', () => {
  const root = noteRepo({ extra: { 'docs/z.md': 'Read [the rule](adr/feat.md) and ADR [feat].\n' } });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'docs/z.md'), 'Read [the rule](adr/0002-feat.md) and ADR 0002.\n');
  assert.deepEqual(r.out.citations, ['docs/x.md', 'docs/z.md']);
  git(root, 'switch', '-q', '-c', 'by-hand', oldHead);
  put(root, { 'docs/z.md': 'Read [the rule](adr/0002-feat.md) and ADR 0002.\n' });
  stepCommit(root);
  assert.equal(git(root, 'diff', '--name-only', 'by-hand', 'feat'), '', 'the step wrote exactly the lines written out by hand');
});

// round-29-link-and-criteria-fixes AC-1 (changed from "no file under openspec/changes/ changes"): the invariant is "the step writes no file of
// another change's folder or of the archive, and in the change's own folder only the numbering of its citations"; the layer that owns it is
// the step (release-merge.mjs --assign); its suite is this file.
test('release-note AC-5 rewrite: no file of another change\'s folder or of the archive changes, and the change\'s own design.md says its number', () => {
  const inChanges = {
    'openspec/changes/feat/design.md': 'See ADR [feat] in docs/adr/feat.md.\n',
    'openspec/changes/other/notes.md': 'Builds on ADR [feat].\n',
    'openspec/changes/archive/2026-01-01-old/notes.md': 'feat.md\n',
  };
  const root = noteRepo({ extra: inChanges });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.deepEqual(changedSince(root, oldHead, 'openspec'), ['openspec/changes/feat/design.md']);
  assert.equal(readIn(root, 'openspec/changes/feat/design.md'), 'See ADR 0002 in docs/adr/0002-feat.md.\n');
  for (const path of ['openspec/changes/other/notes.md', 'openspec/changes/archive/2026-01-01-old/notes.md']) assert.equal(readIn(root, path), inChanges[path], path);
  assert.equal(readIn(root, 'docs/x.md'), 'See ADR 0002 for the rule.\n', 'outside openspec/changes/ the citation is rewritten');
  assert.ok(r.out.citations.includes('openspec/changes/feat/design.md'), 'the own-folder path is recorded as a citation');
});

// The step's two inputs stay as written (round-29 D-1): the `- ADR:` lines of decisions.md and the file release.md.
test('release-note AC-5 rewrite: the own folder keeps the - ADR: lines of decisions.md and release.md as written, and rewrites the other lines', () => {
  const releaseMd = note('packs:', '- devkit-openspec: minor', '', '## the rule lands', '', '- **devkit-openspec**: the rule (ADR [feat])');
  const decisions = '# Decisions\n\n- ADR: `docs/adr/feat.md`\n\nThe rule is ADR [feat] (docs/adr/feat.md).\n';
  const root = noteRepo({ note: releaseMd, extra: { 'openspec/changes/feat/decisions.md': decisions, 'openspec/changes/feat/design.md': 'The record: [ADR](../../../docs/adr/feat.md).\n' } });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'openspec/changes/feat/decisions.md'), '# Decisions\n\n- ADR: `docs/adr/feat.md`\n\nThe rule is ADR 0002 (docs/adr/0002-feat.md).\n');
  assert.equal(readIn(root, 'openspec/changes/feat/release.md'), releaseMd);
  assert.equal(readIn(root, 'openspec/changes/feat/design.md'), 'The record: [ADR](../../../docs/adr/0002-feat.md).\n');
  assert.deepEqual(r.out.citations.filter((p) => p.startsWith('openspec/')), ['openspec/changes/feat/decisions.md', 'openspec/changes/feat/design.md']);
  assert.match(readIn(root, 'CHANGELOG.md'), /the rule \(ADR 0002\)/, 'release.md\'s citation reaches the changelog numbered');
});

// round-29 D-2. Invariant: the plan digest and the readiness hash a numbering leaves current are those of the plan the owner approved;
// layer: the digest readers of deliver-check.mjs; suite: this file.
const OWN_PLAN = {
  'openspec/changes/feat/design.md': 'The rule is ADR [feat] (docs/adr/feat.md).\n',
  'openspec/changes/feat/readiness.md': '# Readiness\n\n- Status: APPROVED\n\nReviewed ADR [feat].\n',
};
test('release-note AC-5 digest: the plan digest and the readiness hash of a numbered change equal those before the numbering', () => {
  const root = noteRepo({ extra: OWN_PLAN });
  const dir = join(root, 'openspec', 'changes', 'feat');
  const before = { plan: D.planDigest(dir), readiness: D.approvalState(dir).readiness, at: D.planDigestAt(root, dir, 'HEAD') };
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.match(readIn(root, 'openspec/changes/feat/design.md'), /ADR 0002/, 'the step numbered the plan');
  assert.deepEqual({ plan: D.planDigest(dir), readiness: D.approvalState(dir).readiness, at: D.planDigestAt(root, dir, 'HEAD') }, before);
});

test('release-note AC-5 digest: a sentence edited beside the numbers changes the digest and the readiness hash (guard of today, passes on the base)', () => {
  const root = noteRepo({ extra: OWN_PLAN });
  const dir = join(root, 'openspec', 'changes', 'feat');
  const before = { plan: D.planDigest(dir), readiness: D.approvalState(dir).readiness };
  assert.equal(assignIn(root).code, 0);
  put(root, { 'openspec/changes/feat/design.md': 'The rule is ADR 0002 (docs/adr/0002-feat.md), reworded.\n' });
  assert.notEqual(D.planDigest(dir), before.plan);
  put(root, { 'openspec/changes/feat/readiness.md': '# Readiness\n\n- Status: APPROVED\n\nReviewed ADR 0002, reworded.\n' });
  assert.notEqual(D.approvalState(dir).readiness, before.readiness);
});

// round-29 D-1, D-2. Invariant: a second run of the step gives the own folder's old number back and numbers it again; layers: the step's
// give-back with a merge (step 2) and without one (the record of ADR 0035); suite: this file.
for (const merging of [true, false]) {
  test(`release-note AC-5 renumber: a second assign after the base took the number gives the own folder back and renumbers it, ${merging ? 'with a merge' : 'with no merge'}`, (t) => {
    realGit(t);
    const root = noteRepo({ extra: OWN_PLAN });
    const dir = join(root, 'openspec', 'changes', 'feat');
    const planned = D.planDigest(dir);
    const first = assignIn(root);
    assert.equal(first.code, 0, first.text);
    assert.match(readIn(root, 'openspec/changes/feat/design.md'), /ADR 0002/);
    baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
    if (!merging) mergeByHand(root);
    const oldHead = headOf(root);
    const again = assignIn(root);
    assert.equal(again.code, 0, again.text);
    assert.equal(git(root, 'rev-list', '--parents', '-1', 'HEAD').split(' ').length - 1, merging ? 2 : 1, merging ? 'a merge commit' : 'a plain commit');
    assert.notEqual(headOf(root), oldHead);
    assert.equal(readIn(root, 'openspec/changes/feat/design.md'), 'The rule is ADR 0003 (docs/adr/0003-feat.md).\n');
    assert.equal(readIn(root, 'openspec/changes/feat/readiness.md'), '# Readiness\n\n- Status: APPROVED\n\nReviewed ADR 0003.\n');
    assert.equal(readIn(root, 'docs/x.md'), 'See ADR 0003 for the rule.\n');
    assert.equal(D.planDigest(dir), planned, 'the plan digest is the approved one');
  });
}

// ---------------------------------------------------------------- plan-digests-numbering-lines: a plan that already quoted the number
//
// Invariant (ADR 0040 decision 2): a plan whose only change since the owner's approval is the numbering of the change's own records
// is judged current as before the step, also when a plan file already quoted the number the record takes (`ADR 0002` beside
// `ADR [feat]`), and any other edit in the same commit stays an edit of the plan. Layer: the digest readers of deliver-check.mjs
// (approvalState in both readings, planRevision, planRevisedSince, through planDigest and planDigestAt). Suite: this file, a `direct`
// entry of deliver-check.mjs in scripts/test-map.json. R1 to R3 fail on the one-sided mask (their positive case); R4 to R7 and F1 to F4
// are guards that hold before and after.
const QUOTED_DESIGN = 'The rule is ADR [feat] (docs/adr/feat.md).\nThe record takes ADR 0002.\n';
const QUOTED_READINESS = '# Readiness\n\n- Status: APPROVED\n\nReviewed ADR [feat]; it takes ADR 0002.\n';
const NO_CITATION_READINESS = '# Readiness\n\n- Status: APPROVED\n';
const NUMBERED_DESIGN = 'The rule is ADR 0002 (docs/adr/0002-feat.md).\nThe record takes ADR 0002.\n';
const NUMBERED_READINESS = '# Readiness\n\n- Status: APPROVED\n\nReviewed ADR 0002; it takes ADR 0002.\n';
const PLAN_DIR = 'openspec/changes/feat';
const NUMBERED_PLAN = { [`${PLAN_DIR}/design.md`]: NUMBERED_DESIGN, [`${PLAN_DIR}/readiness.md`]: NUMBERED_READINESS };
const BY_PLAN = { release: false, byPlan: true };
const BY_READINESS = { release: false };
// What the one-sided mask answers on the quoted plan after a numbering: no approval ok in either reading, the plan changed.
const TODAY = { readiness: false, byPlan: false, changed: true };
const readingsOf = (dir) => ({
  readiness: D.approvalState(dir, BY_READINESS).ok, byPlan: D.approvalState(dir, BY_PLAN).ok, changed: D.planRevision(dir).changed,
});

// A repository whose plan quotes the number its record takes, approved: approval.md holds today's readiness hash and plan digest and is
// committed after the plan files (`commitApproval: false` leaves it untracked). Returns { root, dir, approved } (approved: the approval's commit).
function quotedPlan({ readiness = QUOTED_READINESS, commitApproval = true } = {}) {
  const root = noteRepo({ extra: { [`${PLAN_DIR}/design.md`]: QUOTED_DESIGN, [`${PLAN_DIR}/readiness.md`]: readiness } });
  const dir = join(root, 'openspec', 'changes', 'feat');
  put(root, { [`${PLAN_DIR}/approval.md`]: `# Approval\n\n- Status: APPROVED\n- Readiness: ${D.approvalState(dir, BY_READINESS).readiness}\n- Plan: ${D.planDigest(dir)}\n` });
  return { root, dir, approved: commitApproval ? commitAll(root, 'approve the plan') : null };
}
// The numbering as the step writes it, by hand: the record renamed and its citations rewritten, `files` (path -> text) written beside it,
// and a commit of exactly those paths, so an untracked or modified approval.md stays as it is.
function handNumbering(root, files = {}) {
  git(root, 'mv', 'docs/adr/feat.md', 'docs/adr/0002-feat.md');
  const written = { 'docs/adr/0002-feat.md': '# ADR 0002: the rule\n\n- Status: proposed\n- Change: `feat`\n', 'docs/x.md': 'See ADR 0002 for the rule.\n', ...files };
  put(root, written);
  git(root, 'add', ...Object.keys(written));
  git(root, 'commit', '-q', '-m', 'chore(release): number the record by hand');
}
const recordedIn = (root, key) => new RegExp(`^- ${key}: (\\S+)$`, 'm').exec(readIn(root, `${PLAN_DIR}/approval.md`))[1];
const lastCommitOf = (root, path) => git(root, 'log', '--topo-order', '-1', '--format=%H', '--', path);
// The readings of a plan whose numbering commit carries `files` besides: the byPlan approval and planRevision on the quoted plan, and
// planRevisedSince on a plan whose readiness.md holds no citation (its own commit stays the base).
function readNumbered(files) {
  const quoted = quotedPlan();
  handNumbering(quoted.root, files);
  const plain = quotedPlan({ readiness: NO_CITATION_READINESS });
  handNumbering(plain.root, files);
  const state = D.approvalState(quoted.dir, BY_PLAN);
  return {
    ok: state.ok, reason: D.planApprovalReason(state), changed: D.planRevision(quoted.dir).changed,
    since: D.planRevisedSince(plain.root, plain.dir, 'readiness.md'),
  };
}

test('plan-digests-numbering-lines AC-1, AC-4 R1: the plan digest of a plan that quoted its number is current after the step', () => {
  const { root, dir, approved } = quotedPlan();
  assert.equal(D.approvalState(dir, BY_PLAN).ok, true);
  assert.equal(D.planRevision(dir).changed, false);
  assert.equal(D.planDigest(dir, { since: 'HEAD' }), D.planDigest(dir), 'before the step the baseline reading is today\'s');
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, `${PLAN_DIR}/design.md`), NUMBERED_DESIGN, 'the step numbered the citation and kept the quoted number');
  assert.equal(D.approvalState(dir, BY_PLAN).ok, true);
  assert.equal(D.planRevision(dir).changed, false);
  assert.equal(D.planRevision(dir).plan, D.planDigest(dir), 'the reported plan is the digest of the files as they are');
  assert.equal(D.planDigest(dir, { since: approved }), recordedIn(root, 'Plan'), 'the digest at the approval is the recorded one');
});

test('plan-digests-numbering-lines AC-1, AC-4 R2: the readiness hash of a readiness that quoted its number is current after the step', () => {
  const { root, dir } = quotedPlan();
  assert.equal(D.approvalState(dir, BY_READINESS).ok, true);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, `${PLAN_DIR}/readiness.md`), NUMBERED_READINESS, 'the step numbered the citation and kept the quoted number');
  const state = D.approvalState(dir, BY_READINESS);
  assert.equal(state.ok, true);
  assert.equal(state.recorded, state.readiness);
});

test('plan-digests-numbering-lines AC-2, AC-4 R3: planRevisedSince reads a plan that quoted its number as not revised after the step', () => {
  const { root, dir } = quotedPlan({ readiness: NO_CITATION_READINESS });
  const base = lastCommitOf(root, `${PLAN_DIR}/readiness.md`);
  assert.equal(D.planRevisedSince(root, dir, 'readiness.md'), false);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, `${PLAN_DIR}/design.md`), NUMBERED_DESIGN);
  assert.equal(lastCommitOf(root, `${PLAN_DIR}/readiness.md`), base, 'the step left readiness.md, so its commit stays the base');
  assert.equal(D.planRevisedSince(root, dir, 'readiness.md'), false);
  assert.equal(D.planDigestAt(root, dir, 'HEAD', { since: base }), D.planDigestAt(root, dir, base));
});

test('plan-digests-numbering-lines AC-1 R4 guard: an approval recorded again after the numbering is current, uncommitted and committed', () => {
  const { root, dir } = quotedPlan();
  assert.equal(assignIn(root).code, 0);
  put(root, { [`${PLAN_DIR}/approval.md`]: `# Approval\n\n- Status: APPROVED\n- Readiness: ${D.approvalState(dir, BY_READINESS).readiness}\n- Plan: ${D.planDigest(dir)}\n` });
  const current = { readiness: true, byPlan: true, changed: false };
  assert.deepEqual(readingsOf(dir), current, 'uncommitted');
  commitAll(root, 'approve the plan again');
  assert.deepEqual(readingsOf(dir), current, 'committed');
});

test('plan-digests-numbering-lines AC-3 R5 guard: a real edit on the line a numbering rewrites is still an edit in the three readers', () => {
  const state = readNumbered({ [`${PLAN_DIR}/design.md`]: 'The rule is ADR 0002 (docs/adr/0002-feat.md), now stricter\nThe record takes ADR 0002.\n' });
  assert.deepEqual(state, { ok: false, reason: 'plan changed after approval', changed: true, since: true });
  const { dir, root } = quotedPlan();
  handNumbering(root, { [`${PLAN_DIR}/readiness.md`]: '# Readiness\n\n- Status: APPROVED\n\nReviewed ADR 0002; it takes ADR 0002, reworded.\n' });
  assert.equal(D.approvalState(dir, BY_READINESS).ok, false, 'the readiness hash too');
});

test('plan-digests-numbering-lines AC-3 R6 guard: a real edit in another file beside a numbering-only file is still an edit in the three readers', () => {
  const proposal = (root) => readIn(root, `${PLAN_DIR}/proposal.md`);
  const quoted = quotedPlan();
  const edited = `${proposal(quoted.root)}One more sentence.\n`;
  assert.deepEqual(readNumbered({ [`${PLAN_DIR}/design.md`]: NUMBERED_DESIGN, [`${PLAN_DIR}/proposal.md`]: edited }),
    { ok: false, reason: 'plan changed after approval', changed: true, since: true });
});

test('plan-digests-numbering-lines AC-3 R7 guard: a line added beside a numbering is still an edit in the three readers', () => {
  assert.deepEqual(readNumbered({ [`${PLAN_DIR}/design.md`]: `${NUMBERED_DESIGN}A third line.\n` }),
    { ok: false, reason: 'plan changed after approval', changed: true, since: true });
});

test('plan-digests-numbering-lines AC-4 F1 guard: with no approval commit the readers read the files as they are', () => {
  const { root, dir } = quotedPlan({ commitApproval: false });
  handNumbering(root, NUMBERED_PLAN);
  assert.deepEqual(readingsOf(dir), TODAY);
});

test('plan-digests-numbering-lines AC-4 F2 guard: with no record numbered a quoted number written by hand is an edit', () => {
  const { root, dir, approved } = quotedPlan();
  put(root, { [`${PLAN_DIR}/design.md`]: 'The rule is ADR 0002 (docs/adr/feat.md).\nThe record takes ADR 0002.\n' });
  commitAll(root, 'quote the number by hand, no rename');
  assert.equal(D.planRevision(dir).changed, true);
  assert.equal(D.approvalState(dir, BY_PLAN).ok, false);
  assert.equal(D.planDigest(dir, { since: approved }), D.planDigest(dir), 'no record numbered: the baseline reading is today\'s');
});

test('plan-digests-numbering-lines AC-4 F3 guard: an approval.md changed on disk and not committed has no baseline', () => {
  const { root, dir } = quotedPlan();
  handNumbering(root, NUMBERED_PLAN);
  put(root, { [`${PLAN_DIR}/approval.md`]: `${readIn(root, `${PLAN_DIR}/approval.md`)}- Date: 2026-12-07\n` });
  assert.deepEqual(readingsOf(dir), TODAY);
});

test('plan-digests-numbering-lines AC-4 F4 guard: a git error leaves the readers on the files as they are, with no throw', (t) => {
  const { root } = quotedPlan();
  handNumbering(root, NUMBERED_PLAN);
  const copy = tmpFolder('devkit-nogit-');
  cpSync(root, copy, { recursive: true, filter: (source) => basename(source) !== '.git' });
  realGit(t);
  const dir = join(copy, 'openspec', 'changes', 'feat');
  assert.deepEqual(readingsOf(dir), TODAY);
  assert.equal(D.planRevisedSince(copy, dir, 'readiness.md'), false);
});

// round-29 D-2. Invariant: the scope the step greps and the scope the readers mask are one rule; layer: deliver-check.mjs's scope
// (ownCitationPathspec, holdsCitations); suite: this file. Compare the test of CITATION_PATHSPEC above.
test('release-note AC-5 citation scope: ownCitationPathspec(id) and holdsCitations(path, id) name the same files', () => {
  const paths = [
    'openspec/changes/feat/design.md', 'openspec/changes/feat/decisions.md', 'openspec/changes/feat/specs/a/spec.md', 'openspec/changes/feat/release.md',
    'openspec/changes/feat/x.test.mjs', 'openspec/changes/feat/x-fixtures.mjs', 'openspec/changes/feat/test/a.md', 'openspec/changes/feat/tests/b.md',
    'openspec/changes/feat2/design.md', 'openspec/changes/other/design.md', 'openspec/changes/archive/2026-01-01-feat/design.md', 'openspec/config.yaml', 'docs/x.md',
  ];
  const root = tmpFolder('devkit-release-note-own-scope-');
  git(root, 'init', '-q', '-b', 'main');
  put(root, Object.fromEntries(paths.map((p) => [p, 'ADR [x]\n'])));
  commitAll(root, 'every kind of file');
  const grepped = git(root, 'grep', '-I', '-l', '-F', '-e', 'ADR [x]', '--', ...D.ownCitationPathspec('feat')).split('\n').filter(Boolean).sort();
  const expected = ['openspec/changes/feat/decisions.md', 'openspec/changes/feat/design.md', 'openspec/changes/feat/specs/a/spec.md'];
  assert.deepEqual(grepped, expected);
  assert.deepEqual(paths.filter((p) => D.holdsCitations(p, 'feat') && p.startsWith('openspec/changes/')).sort(), expected);
  assert.equal(D.holdsCitations('openspec/changes/feat/design.md'), false, 'the one-argument scope still leaves openspec/changes/ out');
});

test('release-note AC-5 rewrite: a binary file that holds the citation bytes is skipped', () => {
  const blob = Buffer.concat([Buffer.from('ADR [feat] docs/adr/feat.md'), Buffer.from([0, 1, 2, 255])]);
  const root = noteRepo({ extra: { 'assets/blob.bin': blob } });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.deepEqual(readFileSync(join(root, 'assets/blob.bin')), blob);
  assert.ok(!r.out.citations.includes('assets/blob.bin'));
});

test('release-note AC-5 mask: the step\'s rewrite masks back to the unnumbered text, and another number does not', () => {
  const text = 'See ADR [feat] in docs/adr/feat.md.\n';
  const map = { adrs: [{ number: '0002', slug: 'feat' }], file: null };
  const numbered = R.rewriteCitations(text, 'feat', '0002');
  assert.equal(numbered, 'See ADR 0002 in docs/adr/0002-feat.md.\n');
  assert.equal(D.maskRelease(numbered, 'docs/x.md', map), text);
  assert.equal(D.maskRelease(text, 'docs/x.md', map), text, 'an unnumbered text masks to itself');
  assert.notEqual(D.maskRelease(R.rewriteCitations(text, 'feat', '0003'), 'docs/x.md', map), text);
});

test('release-note AC-7 citation: a citation of another change\'s ADR that has not landed is refused naming the slug, and nothing changes', () => {
  const root = noteRepo({ extra: { 'docs/y.md': 'Amends ADR [other].\n' } });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 2, r.text);
  assert.match(r.out.error, /^ADR \[other\] is cited but has not landed on main; it lands with its own change/);
  assert.equal(headOf(root), oldHead);
  assert.equal(git(root, 'status', '--porcelain'), '');
  assert.equal(readIn(root, 'docs/y.md'), 'Amends ADR [other].\n');
});

test('release-note AC-7 citation: once the cited ADR landed on the base, the step rewrites the citation to its number', () => {
  const root = noteRepo({ extra: { 'docs/y.md': 'Amends ADR [other] (docs/adr/other.md).\n' } });
  baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'docs/y.md'), 'Amends ADR 0002 (docs/adr/0002-other.md).\n');
  assert.equal(readIn(root, 'docs/adr/0003-feat.md').split('\n')[0], '# ADR 0003: the rule');
  assert.ok(r.out.citations.includes('docs/y.md'));
});

// Found by the dogfood (task 8.1): the change's own tests write `ADR [x]` fixtures as string literals, and the step refused them as
// unlanded citations. A citation is read in every tracked text file outside openspec/changes/ but test files and fixtures (and in the note's
// changelog title and body, D-18); a test file or a fixture never holds one, so the scan, the "still cited" check and the rewrite all leave
// it alone.
const FIXTURE_SRC = "const a = 'Amends ADR [other].';\nconst b = 'ADR [feat] in docs/adr/feat.md';\n";

test('release-note AC-7 citation: an ADR [x] literal in a changed test file is neither cited nor rewritten', () => {
  const root = noteRepo({ extra: { 'plugins/openspec/hooks/x.test.mjs': FIXTURE_SRC } });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'plugins/openspec/hooks/x.test.mjs'), FIXTURE_SRC);
  assert.ok(!r.out.citations.includes('plugins/openspec/hooks/x.test.mjs'));
  assert.equal(readIn(root, 'docs/x.md'), 'See ADR 0002 for the rule.\n', 'the Markdown citation is still rewritten');
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['assigned', []], 'the literal left in the source file is not a citation still standing');
});

test('release-note AC-7 citation: the same token in a changed .md file is refused while unlanded and rewritten once landed, the literal in the test file never', () => {
  const extra = { 'plugins/openspec/hooks/x.test.mjs': FIXTURE_SRC, 'docs/y.md': 'Amends ADR [other].\n' };
  const root = noteRepo({ extra });
  const refused = assignIn(root);
  assert.equal(refused.code, 2, refused.text);
  assert.match(refused.out.error, /^ADR \[other\] is cited but has not landed on main/);
  baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'docs/y.md'), 'Amends ADR 0002.\n');
  assert.equal(readIn(root, 'plugins/openspec/hooks/x.test.mjs'), FIXTURE_SRC);
});

for (const path of ['config/x.yaml', 'config/x.yml']) {
  test(`release-note AC-7 citation: a citation in a changed ${path.slice(path.lastIndexOf('.'))} file is cited, refused while unlanded and rewritten once landed`, () => {
    const root = noteRepo({ extra: { [path]: 'rule: ADR [other]\n' } });
    const refused = assignIn(root);
    assert.equal(refused.code, 2, refused.text);
    assert.match(refused.out.error, /^ADR \[other\] is cited but has not landed on main/);
    baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
    const r = assignIn(root);
    assert.equal(r.code, 0, r.text);
    assert.equal(readIn(root, path), 'rule: ADR 0002\n');
    assert.ok(r.out.citations.includes(path));
  });
}

// Review round 1 (adr-reviewer F1, spec-reviewer F1, D-18): a citation lives in every tracked text file outside openspec/changes/ but
// test files and fixtures (`*.test.*`, `*-fixtures.*`, a file under a folder named test or tests); a binary file holds none.
test('release-note AC-7 citation: a citation in a changed source file is refused while unlanded and rewritten once landed', () => {
  const blob = Buffer.concat([Buffer.from('Amends ADR [third].'), Buffer.from([0, 1, 2, 255])]);
  const root = noteRepo({ extra: { 'plugins/openspec/hooks/x.mjs': '// amends ADR [other]\n', 'assets/blob.bin': blob } });
  const refused = assignIn(root);
  assert.equal(refused.code, 2, refused.text);
  assert.match(refused.out.error, /^ADR \[other\] is cited but has not landed on main; it lands with its own change/);
  assert.doesNotMatch(refused.out.error, /third/, 'a binary file holds no citation');
  baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'plugins/openspec/hooks/x.mjs'), '// amends ADR 0002\n');
  assert.ok(r.out.citations.includes('plugins/openspec/hooks/x.mjs'));
  assert.deepEqual(readFileSync(join(root, 'assets/blob.bin')), blob);
});

test('release-note AC-5 rewrite: a source comment and a Python file are numbered with the record', () => {
  const sources = { 'plugins/a/hooks/x.mjs': '// the rule: ADR [feat] (docs/adr/feat.md)\n', 'scripts/x.py': '# ADR [feat], see docs/adr/feat.md\n' };
  const root = noteRepo({ extra: sources });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'plugins/a/hooks/x.mjs'), '// the rule: ADR 0002 (docs/adr/0002-feat.md)\n');
  assert.equal(readIn(root, 'scripts/x.py'), '# ADR 0002, see docs/adr/0002-feat.md\n');
  assert.deepEqual(r.out.citations, ['docs/x.md', 'plugins/a/hooks/x.mjs', 'scripts/x.py']);
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['assigned', []]);
});

test('release-note AC-5 citation scope: a test file, a fixture and the files of a test folder are never cited, rewritten or counted as still cited', () => {
  const text = 'Amends ADR [other]. ADR [feat] in docs/adr/feat.md\n';
  const offenders = [];
  for (const path of ['plugins/a/hooks/x.test.mjs', 'plugins/a/hooks/x-fixtures.mjs', 'test/a.md', 'tests/b.yaml']) {
    const root = noteRepo({ extra: { [path]: text } });
    const r = assignIn(root);
    const state = stateOf(root);
    if (r.code !== 0 || readIn(root, path) !== text || r.out.citations.includes(path) || state.kind !== 'assigned' || state.paths.length) offenders.push(path);
  }
  assert.deepEqual(offenders, []);
});

test('release-note AC-5 citation scope: holdsCitations and CITATION_PATHSPEC name the same files', () => {
  const paths = [
    'x.test.mjs', 'plugins/a/hooks/x.test.mjs', 'x-fixtures.mjs', 'plugins/a/hooks/x-fixtures.mjs', 'test/a.md', 'tests/b.yaml', 'plugins/a/test/c.md',
    'docs/x.md', 'plugins/a/hooks/x.mjs', 'scripts/x.py', 'openspec/config.yaml', 'openspec/changes/f/design.md',
  ];
  const root = tmpFolder('devkit-release-note-scope-');
  git(root, 'init', '-q', '-b', 'main');
  put(root, Object.fromEntries(paths.map((p) => [p, 'ADR [x]\n'])));
  commitAll(root, 'every kind of file');
  const grepped = git(root, 'grep', '-I', '-l', '-F', '-e', 'ADR [x]', '--', ...D.CITATION_PATHSPEC).split('\n').filter(Boolean).sort();
  const expected = ['docs/x.md', 'openspec/config.yaml', 'plugins/a/hooks/x.mjs', 'scripts/x.py'];
  assert.deepEqual(grepped, expected);
  assert.deepEqual(paths.filter(D.holdsCitations).sort(), expected);
});

// Found by the real-run proof (task 6.2, P-1): the step rewrites the citations in every tracked text outside openspec/changes/, CHANGELOG.md
// included, so a changelog body that cites an ADR is written numbered and the state must read it so.
test('release-note AC-2 state: a changelog body that cites the change\'s own ADR is assigned after the step, and the step runs again after the base moved', (t) => {
  realGit(t);
  const root = noteRepo({ note: note('packs:', '- devkit-openspec: minor', '', '## the rule lands', '', '- **devkit-openspec**: the rule (ADR [feat])') });
  const first = assignIn(root);
  assert.equal(first.code, 0, first.text);
  assert.match(readIn(root, 'CHANGELOG.md'), /- \*\*devkit-openspec\*\* 1\.1\.0: the rule \(ADR 0002\)\n/);
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['assigned', []]);
  baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  const again = assignIn(root);
  assert.equal(again.code, 0, again.text);
  assert.match(readIn(root, 'CHANGELOG.md'), /the rule \(ADR 0003\)\n/);
  assert.deepEqual([stateOf(root).kind, stateOf(root).current], ['assigned', true]);
});

test('release-note AC-2 state: a changelog body that cites another change\'s landed ADR is assigned after the step', () => {
  const root = noteRepo({ note: note('packs:', '- devkit-openspec: minor', '', '## the rule lands', '', '- **devkit-openspec**: amends ADR [other]') });
  baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.match(readIn(root, 'CHANGELOG.md'), /amends ADR 0002\n/);
  assert.deepEqual([stateOf(root).kind, stateOf(root).current], ['assigned', true]);
});

test('release-note AC-7 citation: a changelog body that cites another change\'s ADR that has not landed is refused naming the slug', () => {
  const root = noteRepo({ note: note('packs:', '- devkit-openspec: minor', '', '## the rule lands', '', '- **devkit-openspec**: amends ADR [other]') });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 2, r.text);
  assert.match(r.out.error, /^ADR \[other\] is cited but has not landed on main/);
  assert.equal(headOf(root), oldHead);
});

test('release-note AC-8 consumer: the release file gets the note\'s bump and CHANGELOG.md the entry above its newest', () => {
  const root = noteRepo({ config: CONSUMER, files: { 'package.json': pkgJson('1.4.0'), 'CHANGELOG.md': '# Changelog\n\n## 1.4.0 — old\n\n- x\n' }, adr: false, note: CONSUMER_NOTE });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'package.json'), pkgJson('1.5.0'));
  assert.equal(readIn(root, 'CHANGELOG.md'), '# Changelog\n\n## 1.5.0 — t\n\nbody\n\n## 1.4.0 — old\n\n- x\n');
  assert.deepEqual(changedSince(root, oldHead), ['CHANGELOG.md', 'package.json']);
  assert.equal(stateOf(root).kind, 'assigned');
});

// Review round 1 (test-coverage F2): the step's merge of a base that released the consumer's release file merges that file with the version
// line set to the base's on both sides (D-6 step 2), then step 3 writes the note's bump above the base's.
test('release-note AC-8 consumer: run again after the base released, the release file takes the note\'s bump above the base\'s', (t) => {
  realGit(t);
  const root = noteRepo({ config: CONSUMER, files: { 'package.json': pkgJson('1.4.0'), 'CHANGELOG.md': '# Changelog\n\n## 1.4.0 — old\n\n- x\n' }, adr: false, note: CONSUMER_NOTE });
  assert.equal(assignIn(root).code, 0);
  assert.equal(readIn(root, 'package.json'), pkgJson('1.5.0'));
  baseReleases(root, { 'package.json': pkgJson('1.5.0'), 'CHANGELOG.md': '# Changelog\n\n## 1.5.0 — other\n\n- o\n\n## 1.4.0 — old\n\n- x\n' });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.deepEqual(git(root, 'rev-list', '--parents', '-n', '1', 'HEAD').split(' ').slice(1), [oldHead, git(root, 'rev-parse', 'origin/main')], 'one merge commit of the base');
  assert.equal(readIn(root, 'package.json'), pkgJson('1.6.0'));
  assert.equal(readIn(root, 'CHANGELOG.md'), '# Changelog\n\n## 1.6.0 — t\n\nbody\n\n## 1.5.0 — other\n\n- o\n\n## 1.4.0 — old\n\n- x\n');
  assert.equal(git(root, 'status', '--porcelain'), '');
  assert.deepEqual([stateOf(root).kind, stateOf(root).current], ['assigned', true]);
});

test('release-note AC-8 consumer: with no CHANGELOG.md only the release file changes and no file is created', () => {
  const root = noteRepo({ config: CONSUMER, files: { 'package.json': pkgJson('1.4.0') }, adr: false, note: CONSUMER_NOTE });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'package.json'), pkgJson('1.5.0'));
  assert.deepEqual(changedSince(root, oldHead), ['package.json']);
  assert.ok(!existsSync(join(root, 'CHANGELOG.md')));
  assert.ok(!existsSync(join(root, 'docs')));
});

test('release-note AC-9 no docs/adr: a project with no ADR folder gets its release lines and no docs/adr', () => {
  const { ['docs/adr/0001-start.md']: _start, ...layout } = releaseLayout();
  const root = noteRepo({ files: layout, adr: false });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.ok(!existsSync(join(root, 'docs', 'adr')));
  assert.deepEqual(r.out.adrs, []);
  assert.deepEqual(changedSince(root, oldHead), ['.claude-plugin/marketplace.json', 'CHANGELOG.md', 'docs/openspec-flow.md', 'plugins/core/.claude-plugin/plugin.json', REL_FILE].sort());
});

// ---------------------------------------------------------------- AC-9: the module boundary (D-3a)

test('release-note AC-9 boundary: release-merge.mjs re-exports the moved names as the same objects', () => {
  const names = ['pinsIn', 'setPins', 'ReleaseError', 'bumpKind', 'applyBump', 'resolveManifest', 'PIN_FILE', 'PIN_PACK', 'PIN_PACK_NAME'];
  for (const name of names) {
    assert.notEqual(D[name], undefined, `deliver-check.mjs exports ${name}`);
    assert.equal(R[name], D[name], `release-merge.mjs re-exports ${name} as the same object`);
  }
  assert.equal(D.TRAIN_PIN_FILE, R.PIN_FILE);
  assert.equal(typeof D.withoutVersions, 'function', 'the manifest mask of maskRelease and manifestEditsBeyondVersion');
});

test('release-note AC-9 boundary: deliver-check.mjs names no relative module but guard.mjs and merge-setup.mjs', () => {
  const source = readFileSync(join(here, 'deliver-check.mjs'), 'utf8');
  const specifiers = [...source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(specifiers)].sort(), ['./guard.mjs', './merge-setup.mjs']);
});

// Invariant: the consumer CI template downloads these three files alone, so none of them may load the deleted conductor or the delivery row.
test('coordination-cleanup AC-8: the three files consumer CI downloads import neither the deleted conductor nor the delivery row', () => {
  const dynamic = {};
  for (const file of ['guard.mjs', 'deliver-check.mjs', 'merge-setup.mjs']) {
    const source = readFileSync(join(here, file), 'utf8');
    const named = [...source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^import\s+)['"](\.{1,2}\/[^'"]+)['"]/gm)].map((m) => m[1]);
    assert.ok(named.length > 0, `${file}: its specifiers are read`);
    for (const gone of ['./conduct-check.mjs', './delivery-row.mjs']) assert.ok(!named.includes(gone), `${file} imports ${gone}`);
    dynamic[file] = [...new Set([...source.matchAll(/\bimport\s*\(\s*['"](\.{1,2}\/[^'"]+)['"]/g)].map((m) => m[1]))].sort();
  }
  assert.deepEqual(dynamic['guard.mjs'], ['./change-loop.mjs', './deliver-check.mjs', './roadmap-loop.mjs']);
});

// ---------------------------------------------------------------- AC-6: scripts/check.py reads both ADR forms (D-12)

const CHECK_PY = join(here, '..', '..', '..', 'scripts', 'check.py');
const runCheckPy = (root, env = {}) => {
  const r = spawnSync('python3', [CHECK_PY, '--root', root], { encoding: 'utf8', env: { ...GIT_ENV, ...BLANK, ...env } });
  return { code: r.status, out: r.stdout + r.stderr };
};
const adrText = (slug) => `# ADR [${slug}]: a decision\n\n- Status: proposed\n`;
const listedBy = (dir, ...paths) => ({ [`${dir}/decisions.md`]: `# Decisions and ADRs\n\n${paths.map((p) => `- ADR: \`${p}\` — a decision`).join('\n')}\n` });
const UNNUMBERED_FEAT = { 'docs/adr/feat.md': adrText('feat'), ...listedBy('openspec/changes/feat', 'docs/adr/feat.md') };
const ON_BASE = /docs\/adr\/feat\.md: an unnumbered ADR on the base branch/;
const NOT_LISTED = /docs\/adr\/feat\.md: an unnumbered ADR that no active openspec\/changes\/<id>\/decisions\.md lists/;
// A repository on `main` (or `branch`) with one numbered record and `files`, all committed.
function adrRepo(files = {}, branch = 'main') {
  const root = tmpFolder('devkit-release-note-adrs-');
  git(root, 'init', '-q', '-b', branch);
  put(root, { 'docs/adr/0001-start.md': '# ADR 0001: Start\n\n- Status: accepted\n', ...files });
  commitAll(root, 'base');
  return root;
}
// `root` with a branch `feat` made from main's tip and one commit of `files` on it.
function onFeat(root, files) {
  git(root, 'checkout', '-q', '-b', 'feat');
  put(root, files);
  commitAll(root, 'feat');
  return root;
}

test('release-note AC-6 check: on a change branch an unnumbered ADR its change lists is tolerated', (t) => {
  realGit(t);
  const branch = onFeat(adrRepo(), UNNUMBERED_FEAT);
  const r = runCheckPy(branch);
  assert.equal(r.code, 0, r.out);
  assert.equal(runCheckPy(adrRepo(UNNUMBERED_FEAT), { GITHUB_HEAD_REF: 'feat' }).code, 0, 'a pull request\'s head on CI is a branch, whatever is checked out');
  const merge = adrRepo(UNNUMBERED_FEAT, 'pr-merge');
  git(merge, 'checkout', '-q', '--detach');
  const detached = runCheckPy(merge);
  assert.equal(detached.code, 0, `a detached merge ref with no default branch is a branch: ${detached.out}`);
});

test('release-note AC-6 check: on main, and on a fresh branch at main\'s tip, an unnumbered ADR is refused as the base\'s', (t) => {
  realGit(t);
  const main = adrRepo(UNNUMBERED_FEAT);
  const r = runCheckPy(main);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, ON_BASE);
  const fresh = adrRepo();
  git(fresh, 'checkout', '-q', '-b', 'feat');
  put(fresh, UNNUMBERED_FEAT);
  const f = runCheckPy(fresh);
  assert.equal(f.code, 1, f.out);
  assert.match(f.out, ON_BASE, 'an uncommitted ADR on a branch at the base\'s tip reads as the base');
  const numbered = runCheckPy(adrRepo({ 'docs/adr/0002-feat.md': '# ADR 0002: A decision\n' }));
  assert.equal(numbered.code, 0, `numbered records pass on the base: ${numbered.out}`);
});

test('release-note AC-6 check: a train/<n> pull request is the base, and an unnumbered ADR on it is refused', (t) => {
  realGit(t);
  const root = onFeat(adrRepo(), UNNUMBERED_FEAT);
  const r = runCheckPy(root, { GITHUB_HEAD_REF: 'train/1' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, ON_BASE);
  assert.equal(runCheckPy(root, { GITHUB_HEAD_REF: 'train-notes' }).code, 0, 'only train/<n> is a train');
});

test('release-note AC-6 check: an unnumbered ADR no active change lists is refused, on a branch too', (t) => {
  realGit(t);
  for (const [label, files] of [
    ['no decisions.md', { 'docs/adr/feat.md': adrText('feat') }],
    ['listed only by an archived change', { 'docs/adr/feat.md': adrText('feat'), ...listedBy('openspec/changes/archive/2026-11-01-feat', 'docs/adr/feat.md') }],
    ['decisions.md lists another record', { 'docs/adr/feat.md': adrText('feat'), ...listedBy('openspec/changes/feat', 'docs/adr/other.md') }],
  ]) {
    const r = runCheckPy(onFeat(adrRepo(), files));
    assert.equal(r.code, 1, `${label}: ${r.out}`);
    assert.match(r.out, NOT_LISTED, label);
    assert.doesNotMatch(r.out, ON_BASE, `${label}: a branch is not the base`);
  }
});

test('release-note AC-6 check: two records with one slug are refused, across the two folders and numbered or not', (t) => {
  realGit(t);
  const both = runCheckPy(onFeat(adrRepo(), { ...UNNUMBERED_FEAT, 'docs/decisions/0002-feat.md': '# ADR 0002: A decision\n' }));
  assert.equal(both.code, 1, both.out);
  assert.match(both.out, /a second ADR with the slug feat: docs\/adr\/feat\.md, docs\/decisions\/0002-feat\.md/);
  const numbered = runCheckPy(adrRepo({ 'docs/adr/0002-feat.md': '# ADR 0002: A\n', 'docs/adr/0003-feat.md': '# ADR 0003: B\n' }));
  assert.equal(numbered.code, 1, numbered.out);
  assert.match(numbered.out, /a second ADR with the slug feat: docs\/adr\/0002-feat\.md, docs\/adr\/0003-feat\.md/);
});

test('release-note AC-6 check: a README.md and a file whose first line is not an ADR title are ignored; blank lines before the title are not', (t) => {
  realGit(t);
  const ignored = runCheckPy(adrRepo({ 'docs/adr/README.md': '# Decision records\n\nOne file per decision.\n', 'docs/decisions/notes.md': '\n\nSome notes.\n' }));
  assert.equal(ignored.code, 0, ignored.out);
  const titled = runCheckPy(adrRepo({ 'docs/adr/feat.md': `\n\n${adrText('feat')}`, ...listedBy('openspec/changes/feat', 'docs/adr/feat.md') }));
  assert.equal(titled.code, 1, titled.out);
  assert.match(titled.out, ON_BASE);
});

test('release-note AC-6 check: a root that is not a git repository is the base', (t) => {
  realGit(t);
  const root = tmpFolder('devkit-release-note-nogit-');
  put(root, UNNUMBERED_FEAT);
  const r = runCheckPy(root);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, ON_BASE);
  assert.doesNotMatch(r.out, NOT_LISTED, 'its change lists it');
});

// ---------------------------------------------------------------- AC-4: the step's own record (review round 1, D-20)

const RELEASE_PATHS = [REL_FILE, 'plugins/core/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json', 'CHANGELOG.md', 'docs/openspec-flow.md'];
// A merge of origin/main by hand: every release file of releaseLayout takes the base's side but those of `ours`, which keep the branch's;
// `files` are written as the person resolves them; one merge commit.
function mergeByHand(root, { files = {}, ours = [] } = {}) {
  try { git(root, 'merge', '--no-ff', '--no-commit', 'origin/main'); } catch { /* the release files conflict; each takes a side below */ }
  for (const path of RELEASE_PATHS) git(root, 'checkout', ours.includes(path) ? 'HEAD' : 'origin/main', '--', path);
  put(root, files);
  commitAll(root, 'merge origin/main by hand');
}
const OTHER_CHANGELOG = (version) => `# Changelog\n\n## ${version} — other\n\n- **devkit-openspec**: other\n\n## 1.0.0 — first\n\n- **devkit-openspec**: start\n`;

test('release-note AC-4 record: stepRecord reads each key from the newest recorded commit that wrote it, ignores a trailer whose commit wrote nothing, and is null without one', () => {
  const root = noteRepo();
  const recordOf = (tip = 'origin/main', id = 'feat') => D.stepRecord(root, { head: 'HEAD', tip, id });
  assert.equal(recordOf(), null, 'no commit of the branch carries a record');

  const first = stepCommit(root, { record: true });
  const one = recordOf();
  assert.equal(one.commit, first);
  assert.deepEqual([...one.lines.keys()].sort(), ['.claude-plugin/marketplace.json', 'CHANGELOG.md', 'docs/adr/feat.md', 'docs/openspec-flow.md', 'plugins/core/.claude-plugin/plugin.json', REL_FILE].sort());
  assert.equal(one.lines.get(REL_FILE), '1.1.0', 'a value read from the commit\'s tree');
  assert.equal(one.lines.get('docs/adr/feat.md'), 'numbered:docs/adr/0002-feat.md');
  assert.deepEqual(one.adrs, [{ from: 'docs/adr/feat.md', to: 'docs/adr/0002-feat.md', commit: first }]);
  assert.deepEqual(one.citations, [{ path: 'docs/x.md', commit: first }]);

  rewriteVersion(root, 'plugins/core/.claude-plugin/plugin.json', '1.0.2');
  const second = commitAll(root, [
    'chore(release): assign the release of feat', '',
    'Release-change: feat',
    'Release-line: plugins/core/.claude-plugin/plugin.json',
    'Release-line: CHANGELOG.md',
    'Release-adr: docs/adr/other.md -> docs/adr/0009-other.md',
    'Release-citation: docs/x.md',
  ].join('\n'));
  const two = recordOf();
  assert.equal(two.commit, second, 'the newest recorded commit is the record');
  const core = 'plugins/core/.claude-plugin/plugin.json';
  assert.deepEqual([...two.lines].sort(), [...one.lines].map(([k, v]) => [k, k === core ? '1.0.2' : v]).sort(),
    'each key takes the newest recorded commit that wrote it; a trailer naming what its commit did not write is ignored, so its key keeps the older commit\'s value');
  assert.deepEqual([two.adrs, two.citations], [one.adrs, one.citations], 'the rename and the citation the second commit did not write stay the first commit\'s');

  commitAll(root, 'chore(release): assign the release of other\n\nRelease-change: other');
  commitAll(root, 'notes\n\nRelease-change: feat\n\nnot a trailer block');
  assert.equal(recordOf().commit, second, 'another change\'s record and a Release- line outside the last paragraph are not this change\'s');
  assert.equal(recordOf('nope'), null, 'git log fails');
  git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  assert.equal(recordOf(), null, 'a recorded commit the tip holds is not read');
});

test('release-note AC-4 record: a line equal to both the merge base\'s value and the record\'s is unassigned and outside reassign, and a version kept from the record is left to step 3', (t) => {
  realGit(t);
  // The reproduction: the base released devkit-openspec 1.1.0 and devkit-core 1.0.1, as the step had, and took ADR 0002.
  const root = noteRepo({ extra: { 'src/a.ts': 'mine\n' } });
  assert.equal(assignIn(root).code, 0);
  baseReleases(root, { ...releaseLayout({ openspec: '1.1.0', core: '1.0.1', market: '1.1.0', changelog: OTHER_CHANGELOG('1.1.0') }), 'docs/adr/0002-other.md': '# ADR 0002: other\n', 'src/a.ts': 'theirs\n' });
  const refused = assignIn(root);
  assert.equal(refused.code, 2, refused.text);
  mergeByHand(root, { files: { 'src/a.ts': 'both\n' } });
  const s = stateOf(root);
  assert.equal(s.kind, 'unassigned', s.paths.join(', '));
  assert.deepEqual(s.reassign, ['docs/adr/feat.md'], 'devkit-openspec 1.1.0 on both sides is the merge base\'s, not the record\'s');

  // A merge by hand that kept the branch's 1.1.0 over a base at 2.0.0.
  const kept = noteRepo();
  assert.equal(assignIn(kept).code, 0);
  baseReleases(kept, releaseLayout({ openspec: '2.0.0', market: '2.0.0', changelog: OTHER_CHANGELOG('2.0.0') }));
  mergeByHand(kept, { ours: [REL_FILE] });
  const k = stateOf(kept);
  assert.equal(k.kind, 'unassigned', k.paths.join(', '));
  assert.ok(k.reassign.includes(REL_FILE), k.reassign.join(', '));
  const r = assignIn(kept);
  assert.equal(r.code, 0, r.text);
  assert.equal(JSON.parse(readIn(kept, REL_FILE)).version, '2.1.0', 'step 3 writes the version computed from the base');
  assert.deepEqual([stateOf(kept).kind, stateOf(kept).current], ['assigned', true]);
});

// ---------------------------------------------------------------- AC-14: the documents and agent texts (D-13)

// The change's id, which is its ADR's slug. The texts cite that ADR as `ADR [<slug>]` before the delivery and `ADR <NNNN>` after it, and
// name its file `<slug>.md`, then `<NNNN>-<slug>.md`: each pattern below takes both forms, so the step's rewrite leaves this test green.
const SLUG = 'release-at-merge';
const CITED = `ADR (?:\\[${SLUG}\\]|\\d{4})`;
const FILED = `(?:\\d{4}-)?${SLUG}\\.md`;
// The change's second record, which amends the first (D-20, "The `ADRs:` line"), cited in the same two forms.
const CITED2 = `ADR (?:\\[${SLUG}-step-record\\]|\\d{4})`;
// The change's two records on the `ADRs:` line of openspec/config.yaml, each found by its number or unnumbered name and its leading
// words, wherever it stands (guard-adrs-line-pin-order AC-2): the line keeps them linked when the first names the second as its amender
// and the second names the first. Other records may stand before, between and after them.
const FIRST_NAME = 'a change carries a release note and an unnumbered ADR';
const SECOND_NAME = 'the release step\'s commits record the lines they wrote';
const FIRST_ENTRY = new RegExp(`^(${CITED}) ${FIRST_NAME}\\b[^;]*, amends 0022 and 0025, amended by (${CITED2})$`);
const SECOND_ENTRY = new RegExp(`^(${CITED2}) ${SECOND_NAME}\\b[^;]*, amends (${CITED})$`);
const adrsPairLinked = (line) => {
  const entries = line.replace(/\)$/, '').split('; ');
  const first = entries.map((e) => FIRST_ENTRY.exec(e)).find(Boolean);
  const second = entries.map((e) => SECOND_ENTRY.exec(e)).find(Boolean);
  return Boolean(first && second && first[2] === second[1] && second[2] === first[1]);
};
const repoText = (...parts) => readFileSync(join(here, '..', '..', '..', ...parts), 'utf8');
const sectionOf = (text, heading) => (text.split(`\n${heading}\n`)[1] ?? '').split('\n## ')[0];

// The real planner of task 7.2 (proof/agents-run.md, S-2) wrote `packs:` / `- app: minor` in a project whose release file is package.json:
// the reader takes it, and computeRelease refuses it at the delivery (`packs: app is not a pack of this project`). Its text must say what a
// pack is and where the release file's own bump goes.
test('release-note AC-1 texts: the planner says a pack is a plugin manifest of the project and that the release file\'s bump goes under release:', () => {
  const planner = repoText('plugins', 'core', 'agents', 'change-planner.md');
  const bullet = planner.split('\n').find((l) => l.includes('**The release note**')) ?? '';
  assert.ok(bullet.includes('`plugins/<dir>/.claude-plugin/plugin.json`'), 'the note bullet says a pack is a plugins/<dir>/.claude-plugin/plugin.json of the project');
  assert.match(bullet, /`release:` [^.]*the file `devkit\.release_tag` names/, 'the note bullet puts the release file\'s bump under release:');
  assert.match(bullet, /no such pack[^.]*`packs: \[\]`/, 'a project with no pack writes packs: []');
});

// Review round 3 (D-31): the resolve-base-conflict hand-off of a noted change asks the implementer to take the base's side of a release
// line, which its Never bullet forbids editing; the bullet says that merge is not such an edit, in the agent and its generated kit copy.
test('release-note AC-14 texts: the implementer takes the base\'s side of a release line in a merge of the base for a change with a release note', () => {
  const sentence = 'Taking the base\'s side of such a line in a merge of the base, or keeping beside the base\'s entries the change\'s own citations as the branch holds them (the `resolve-base-conflict` hand-off of such a change), writes no number of the change and is not such an edit.';
  for (const parts of [['plugins', 'core', 'agents', 'tdd-implementer.md'], ['plugins', 'compozy', 'kit', 'templates', 'agents', 'tdd-implementer', 'AGENT.md']]) {
    const bullet = sectionOf(repoText(...parts), '## Never').split('\n').find((l) => l.startsWith('- In a change that has `release.md`')) ?? '';
    assert.ok(bullet.length > 0, `${parts.join('/')} has the release.md bullet`);
    assert.ok(bullet.includes(`the delivery writes them once, at the merge. ${sentence}`), `${parts.join('/')}: the bullet holds the sentence after the merge clause`);
    assert.ok(bullet.includes('keeping beside the base\'s entries the change\'s own citations as the branch holds them'), `${parts.join('/')} names the one-line list`);
  }
});

// Found by the real-run proof (task 11.11, S-13 (a)): the real implementer, handed resolve-base-conflict (a step with no phase), merged
// and committed as the row says but returned prose with no `Outcome:` line, which the loop and the conductor read. The Returns section
// says a delivery hand-off with no phase returns the same block, its Outcome line last, in the agent and its generated kit copy.
test('release-note AC-14 texts: a delivery hand-off with no phase returns the implementer\'s block with its Outcome line last', () => {
  const sentence = '- A hand-off of the delivery with no phase (`resolve-base-conflict`, `resolve-release-conflict`, `renumber-adr`) returns the same block, its heading naming the step in place of the phase and its `Tasks:` line `none`; its `Outcome:` line is last too.';
  for (const parts of [['plugins', 'core', 'agents', 'tdd-implementer.md'], ['plugins', 'compozy', 'kit', 'templates', 'agents', 'tdd-implementer', 'AGENT.md']]) {
    // From its heading to the next one, `## Escalate`: the block's own heading line is inside a code fence.
    const text = repoText(...parts);
    const returns = text.slice(text.indexOf('\n## Returns\n'), text.indexOf('\n## Escalate'));
    assert.ok(returns.split('\n').includes(sentence), `${parts.join('/')}: the Returns section holds the hand-off bullet`);
  }
});

// implementer-hand-off-end D-3 and D-5. Invariant: the implementer's own text states the base merge it commits, the form of its last line and the
// refusal it never routes around, in the agent and in its generated kit copy. Layer: the agent text. Suite: release-note.
test('implementer-hand-off-end AC-1 AC-2 AC-3 T4 the implementer and its kit copy state the merge commit, the last line and the refusal', () => {
  const opening = 'You don\'t commit (but for the commits a delivery hand-off\'s own text asks for, under Returns), open PRs, or approve your own work.';
  const success = '- `success`: all phase tasks checked, each cycle closed green, suite green, quality bars met. Its line is `Outcome: success` or `Outcome: success — <one sentence>`.';
  const failure = '- `failure`: didn\'t converge, or an escalation fired. Its line is `Outcome: failure — <reason>`; the reason is never left out. The `Outcome:` line is always last.';
  const merge = '- A hand-off that has you merge the base yourself (`resolve-base-conflict`, `rejoin-train`, `fix-train-head`): commit that merge once its conflicts are resolved; in that hand-off make no other commit, never push, and leave every other fix uncommitted for the loop\'s `commit` step. '
    + '`rejoin-train` and `fix-train-head` return the block of the bullet above too. A merge you cannot commit (the host refuses the commit, a conflict you cannot resolve) returns `Outcome: failure — the merge is not committed: <why>`; never route around a refusal (no `--no-verify`, no hook turned off, no other branch or ref). '
    + 'The commits another hand-off\'s own text asks for stay as that text says, never pushed: those of `resolve-support-conflict` and `fix-resolution` on the support branch, and the merge commit the command of `resolve-release-conflict` makes.';
  const never = '- Commit, push, open or merge a PR (that\'s the commit-and-pr agent\'s job, after review). The exception is a commit a hand-off\'s own text asks for (see Returns): you make that commit, no other, and never push it.';
  for (const parts of [['plugins', 'core', 'agents', 'tdd-implementer.md'], ['plugins', 'compozy', 'kit', 'templates', 'agents', 'tdd-implementer', 'AGENT.md']]) {
    const name = parts.join('/');
    const text = repoText(...parts);
    assert.ok(text.split('\n').some((l) => l.includes(opening)), `${name}: the opening paragraph names the exception`);
    const returns = text.slice(text.indexOf('\n## Returns\n'), text.indexOf('\n## Escalate')).split('\n');
    for (const line of [success, failure, merge]) assert.ok(returns.includes(line), `${name}: Returns holds ${line.slice(0, 60)}`);
    assert.ok(sectionOf(text, '## Never').split('\n').includes(never), `${name}: the first Never bullet names the exception`);
  }
});

test('release-note AC-14 texts: the ADRs line keeps the two records linked and lets later records follow them', () => {
  const head = '  ADRs: docs/adr/ (0033 a setting, amends 0023';
  const first = (amended) => `; ADR 0034 ${FIRST_NAME}, and the delivery numbers both once, amends 0022 and 0025${amended}`;
  const pair = `${first(', amended by ADR 0035')}; ADR 0035 ${SECOND_NAME}, so a branch is numbered again, amends ADR 0034`;
  assert.ok(adrsPairLinked(`${head}${pair})`), 'the pair alone ends the line');
  assert.ok(adrsPairLinked(`${head}${pair}; ADR 0036 a later record, amends 0026)`), 'a later record after the pair keeps the line valid');
  assert.ok(adrsPairLinked(`${head}${pair}; ADR [a-later-change] one, amends 0026; ADR 0037 two)`), 'several later records keep the line valid');
  assert.ok(!adrsPairLinked(`${head}${first('')}; ADR 0035 ${SECOND_NAME}, so a branch is numbered again, amends ADR 0034; ADR 0036 a later record)`), 'the first record no longer naming the second as its amender breaks the pair');
  assert.ok(!adrsPairLinked(`${head}${first(', amended by ADR 0035')}; ADR 0035 ${SECOND_NAME}, so a branch is numbered again; ADR 0036 a later record)`), 'the second record no longer naming the first breaks the pair');
});

// Invariant: the AC-14 pin depends on the records' names and their mutual citations, not on their places: green with a record between the
// pair, one at the end, the unnumbered forms and the pair alone; red when a link, an amender or a name is gone.
// Layer: the test file's predicate, on sample lines. Suite: release-note. (guard-adrs-line-pin-order AC-2 AC-3)
test('guard-adrs-line-pin-order AC-2 AC-3: the AC-14 pin finds the linked pair by name, with a record between them and one at the end, and a broken link stays red', () => {
  const head = '  ADRs: docs/adr/ (0033 a setting, amends 0023';
  const first = `ADR 0034 ${FIRST_NAME}, and the delivery numbers both once, amends 0022 and 0025, amended by ADR 0035`;
  const second = `ADR 0035 ${SECOND_NAME}, so a branch is numbered again, amends ADR 0034`;
  const extra = 'ADR 0036 an extra record, amends 0026';
  const last = 'ADR 0037 a last record, amends 0022';
  const line = (f, s) => `${head}; ${f}; ${extra}; ${s}; ${last})`;
  const between = line(first, second);
  assert.ok(adrsPairLinked(between), 'a record between the pair and one at the end');
  const unnumbered = between.replaceAll('ADR 0034', 'ADR [release-at-merge]').replaceAll('ADR 0035', 'ADR [release-at-merge-step-record]');
  assert.ok(adrsPairLinked(unnumbered), 'the unnumbered forms');
  assert.ok(adrsPairLinked(`${head}; ${first}; ${second})`), 'the pair alone at the end');
  assert.ok(!adrsPairLinked(line(first.replace(', amended by ADR 0035', ''), second)), 'the first record no longer names the second as its amender');
  assert.ok(!adrsPairLinked(line(first, second.replace(', amends ADR 0034', ''))), 'the second record no longer names the first');
  assert.ok(!adrsPairLinked(line(first.replace('amended by ADR 0035', 'amended by ADR 0099'), second)), 'the first record names another amender');
  assert.ok(!adrsPairLinked(line(first, second.replace('amends ADR 0034', 'amends ADR 0033'))), 'the second record names another record');
  assert.ok(!adrsPairLinked(line(first, second.replace(SECOND_NAME, 'a step record'))), 'the second record\'s name is gone');
});

test('release-note AC-14 texts: the agents, the documents and the records follow the release note and the unnumbered ADR', async (t) => {
  await t.test('agents: the planner, the ADR author and reviewer, the implementer and the readiness review', () => {
    const planner = repoText('plugins', 'core', 'agents', 'change-planner.md');
    for (const part of ['`release.md`', '`devkit.release_tag`', '`ADR [<slug>]`', 'no task bumps a version']) assert.ok(planner.includes(part), `change-planner names ${part}`);
    assert.match(planner, /stop hook refuses your stop/, 'the planner knows the stop hook refuses a stop without the note');
    assert.match(planner, /no `devkit\.release_tag`, write no `release\.md`/, 'without the setting the planner writes no note');

    for (const file of [['agents', 'adr-author.md'], ['skills', 'adr-authoring', 'SKILL.md']]) {
      const text = repoText('plugins', 'core', ...file);
      for (const part of ['`devkit.release_tag`', '`docs/adr/<slug>.md`', '`# ADR [<slug>]: ', '`ADR [<slug>]`', '0001']) assert.ok(text.includes(part), `${file.join('/')} names ${part}`);
      assert.match(text, /no ADR folder, create `docs\/adr\/` with the unnumbered record/, `${file.join('/')}: a project with no folder gets docs/adr/ unnumbered`);
    }

    const reviewer = repoText('plugins', 'core', 'agents', 'adr-reviewer.md');
    for (const part of ['`docs/adr/<slug>.md`', '`ADR [<slug>]`', 'before its delivery']) assert.ok(reviewer.includes(part), `adr-reviewer names ${part}`);

    const implementer = repoText('plugins', 'core', 'agents', 'tdd-implementer.md');
    const never = sectionOf(implementer, '## Never');
    for (const part of ['`release.md`', 'a version', 'a CHANGELOG line', 'a CI pin', 'an ADR number']) assert.ok(never.includes(part), `tdd-implementer never edits ${part}`);
    assert.match(sectionOf(implementer, '## Escalate (return `failure` with the reason; don\'t force it)'), /release line/, 'a task asking for a release line is escalated');
    assert.match(implementer, /apply-proposals call/, 'the apply-proposals call keeps its bump');

    const readiness = repoText('plugins', 'core', 'skills', 'plan-readiness-review', 'SKILL.md');
    for (const part of ['`release.md`', 'no task bumps a version', '`docs/adr/<slug>.md`']) assert.ok(readiness.includes(part), `plan-readiness-review names ${part}`);
    const nextFree = readiness.split('\n').filter((l) => l.includes('next free number'));
    assert.ok(nextFree.length > 0 && nextFree.every((l) => l.includes('old rule')), 'the next-free-number sentence is scoped to old-rule changes');

    for (const agent of ['change-planner', 'adr-author', 'adr-reviewer', 'tdd-implementer']) {
      const copy = repoText('plugins', 'compozy', 'kit', 'templates', 'agents', agent, 'AGENT.md');
      assert.ok(copy.includes('`release.md`') || copy.includes('`ADR [<slug>]`'), `the CompozyOS copy of ${agent} is regenerated`);
    }
  });

  await t.test('documents: CONTRIBUTING step 5, the config and the flow page', () => {
    const contributing = repoText('CONTRIBUTING.md');
    const step5 = contributing.slice(contributing.indexOf('\n5. Bump the `version`'), contributing.indexOf('\n   A release that changes devkit-openspec\'s version is tagged'));
    assert.ok(step5.startsWith('\n5. Bump the `version`'), 'step 5 keeps its first words');
    for (const part of ['`release.md`', 'edits no release line', 'the CI pins of `docs/openspec-flow.md` included', '`assign-release`', 'opened before', 'old rule', '0030-the-pin-test-reads-the-manifest']) {
      assert.ok(step5.includes(part), `step 5 names ${part}`);
    }

    const config = repoText('openspec', 'config.yaml').split('\n');
    const conventions = config.find((l) => l.trim().startsWith('Conventions:'));
    assert.match(conventions, /release note/, 'the Conventions line names the note');
    assert.match(conventions, /bumps no version and numbers no ADR/);
    const tasksAt = config.findIndex((l) => /^  tasks:\s*$/.test(l));
    const afterTasks = config.slice(tasksAt + 1);
    const taskRules = afterTasks.slice(0, afterTasks.findIndex((l) => !/^\s{4}-/.test(l)));
    const rule = taskRules.find((l) => l.includes('release note'));
    assert.ok(rule, 'a tasks rule names the release note');
    assert.match(rule, /^\s{4}- ['"]/, 'the rule is quoted');
    for (const part of ['no task bumps a version or numbers an ADR', 'old-rule', 'the next free number on origin/main at the last merge before review']) assert.ok(rule.includes(part), `the tasks rule says ${part}`);
    const adrs = config.find((l) => l.trim().startsWith('ADRs:'));
    assert.ok(adrsPairLinked(adrs), 'the ADRs line holds this change\'s two records, the first naming the second as its amender and the second naming the first');
    assert.ok(adrs.includes('; 0030 the pin test reads the manifest, so only the flow page pins pass unnamed, amends 0003 and 0027;'), 'the entries before it stay');

    const flow = repoText('docs', 'openspec-flow.md');
    for (const part of ['**The release note.**', '| `assign-release` |', '`--assign --base <base>`', '**A noted change on the train.**']) assert.ok(flow.includes(part), `the flow page names ${part}`);
  });

  await t.test('records: ADR 0022 and ADR 0025 are amended, ADR 0003, 0027 and 0030 are not', () => {
    const amended = new RegExp(`^- Amended by ${CITED} \\(${FILED}\\)$`, 'm');
    for (const name of ['0022-reviewed-changes-leave-on-a-delivery-train.md', '0025-a-base-merge-stales-only-on-the-changes-own-files.md']) {
      const text = repoText('docs', 'adr', name);
      const header = text.split('\n## Context\n')[0];
      assert.match(header, amended, `${name} has the Amended by line in its header`);
      assert.match(text.split('\n## Context\n')[1], new RegExp(`^Note \\(${SLUG}, \\d{4}-\\d{2}-\\d{2}\\): ${CITED} amends `, 'm'), `${name} has the dated Note`);
    }
    for (const name of ['0003-auto-merge-the-archive-pr.md', '0027-the-archive-check-lets-the-release-pin-lines-pass-unnamed.md', '0030-the-pin-test-reads-the-manifest-so-only-the-flow-page-pins-pass-unnamed.md']) {
      assert.doesNotMatch(repoText('docs', 'adr', name), amended, `${name} is built on, not amended`);
    }
  });
});

// ---------------------------------------------------------------- rewrite-citations-wrapped-adr: the step and the release state

const WRAPPED_DOC = 'Read the rule (ADR\n[feat]).\n';
const WRAPPED_DESIGN = 'The rule is ADR\n  [feat].\n';

// Invariant: a file whose only citation is wrapped is opened and numbered, and the - ADR: line of the own folder stays; layer: the
// step release-merge.mjs --assign; suite: this file.
test('rewrite-citations-wrapped-adr AC-2 step: a file whose only citation is wrapped is numbered, in docs and in the change\'s own folder, where the - ADR: line stays', () => {
  const root = noteRepo({ extra: { 'docs/z.md': WRAPPED_DOC, 'openspec/changes/feat/design.md': WRAPPED_DESIGN, 'openspec/changes/feat/decisions.md': '# Decisions\n\n- ADR: `docs/adr/feat.md`\n\nThe rule is ADR\n[feat].\n' } });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'docs/z.md'), 'Read the rule (ADR\n0002).\n');
  assert.equal(readIn(root, 'openspec/changes/feat/design.md'), 'The rule is ADR\n  0002.\n');
  assert.equal(readIn(root, 'openspec/changes/feat/decisions.md'), '# Decisions\n\n- ADR: `docs/adr/feat.md`\n\nThe rule is ADR\n0002.\n');
  for (const path of ['docs/z.md', 'openspec/changes/feat/design.md']) assert.ok(r.out.citations.includes(path), `${path} in ${r.out.citations.join(', ')}`);
});

// Invariant: the wrapped number the step wrote is a release edit, and a changed word is not; layer: releaseOnlyEdit and releaseState
// after release-merge.mjs --assign; suite: this file.
test('rewrite-citations-wrapped-adr AC-3 state: the step\'s wrapped number is a release edit and the release reads assigned', () => {
  const root = noteRepo({ extra: { 'docs/z.md': WRAPPED_DOC } });
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'docs/z.md'), 'Read the rule (ADR\n0002).\n');
  assert.equal(D.releaseOnlyEdit(root, oldHead, headOf(root), 'docs/z.md'), true);
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['assigned', []]);
  put(root, { 'docs/z.md': 'Read the law (ADR\n0002).\n' });
  const edited = commitAll(root, 'a changed word');
  assert.equal(D.releaseOnlyEdit(root, oldHead, edited, 'docs/z.md'), false);
});

// Invariant: the give-back of a later run keeps each wrapped citation's break and the plan digest stays; layer: the step
// release-merge.mjs --assign run twice, with a merge and with no merge; suite: this file.
for (const merging of [true, false]) {
  test(`rewrite-citations-wrapped-adr AC-3 renumber: a second assign after the base took the number gives the wrapped citations back and renumbers them, ${merging ? 'with a merge' : 'with no merge'}`, (t) => {
    realGit(t);
    const root = noteRepo({ extra: { 'docs/z.md': WRAPPED_DOC, 'openspec/changes/feat/design.md': WRAPPED_DESIGN } });
    const dir = join(root, 'openspec', 'changes', 'feat');
    const planned = D.planDigest(dir);
    const first = assignIn(root);
    assert.equal(first.code, 0, first.text);
    baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
    if (!merging) mergeByHand(root);
    const again = assignIn(root);
    assert.equal(again.code, 0, again.text);
    assert.equal(readIn(root, 'docs/z.md'), 'Read the rule (ADR\n0003).\n');
    assert.equal(readIn(root, 'openspec/changes/feat/design.md'), 'The rule is ADR\n  0003.\n');
    assert.equal(D.planDigest(dir), planned, 'the plan digest is the approved one');
  });
}

// Invariant: a wrapped citation of another change's ADR that the base numbered is numbered; layer: the step release-merge.mjs
// --assign; suite: this file.
test('rewrite-citations-wrapped-adr AC-4 citation: a wrapped citation of another change\'s ADR the base numbered is numbered too', () => {
  const root = noteRepo({ extra: { 'docs/y.md': 'Amends ADR\n[other].\n' } });
  baseReleases(root, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'docs/y.md'), 'Amends ADR\n0002.\n');
  assert.ok(r.out.citations.includes('docs/y.md'), r.out.citations.join(', '));
});

// Invariant: a wrapped citation of an ADR that has not landed is refused as the one-line form is, and nothing changes; layer: the
// step release-merge.mjs --assign over the added lines; suite: this file.
test('rewrite-citations-wrapped-adr AC-4 citation: a wrapped citation of an ADR that has not landed is refused, in a file the branch adds and on two lines it adds', () => {
  const added = noteRepo({ extra: { 'docs/y.md': 'Amends ADR\n[other].\n' } });
  const onHeld = noteRepo({ files: { ...releaseLayout(), 'docs/y.md': 'Keep.\n' }, extra: { 'docs/y.md': 'Keep.\nAmends ADR\n[other].\n' } });
  for (const root of [added, onHeld]) {
    const oldHead = headOf(root);
    const r = assignIn(root);
    assert.equal(r.code, 2, r.text);
    assert.match(r.out.error, /^ADR \[other\] is cited but has not landed on main; it lands with its own change/);
    assert.equal(headOf(root), oldHead);
    assert.equal(git(root, 'status', '--porcelain'), '');
  }
});

// Invariant: the added lines of two hunks, or two halves across a blank line, are no citation; layer: the step release-merge.mjs
// --assign over the added lines; suite: this file.
test('rewrite-citations-wrapped-adr AC-4 citation (guard): halves on two hunks or across a blank line are no citation', () => {
  const cases = [
    ['a\nb\nc\nd\ne\n', 'a\nsee ADR\nb\nc\nd\ne\n[other] here\n'],
    ['Keep.\n', 'Keep.\nAmends ADR\n\n[other].\n'],
  ];
  for (const [held, written] of cases) {
    const root = noteRepo({ files: { ...releaseLayout(), 'docs/y.md': held }, extra: { 'docs/y.md': written } });
    const r = assignIn(root);
    assert.equal(r.code, 0, r.text);
    assert.equal(readIn(root, 'docs/y.md'), written);
  }
});

// Invariant: a numbered head that still holds a wrapped citation is still cited; layer: releaseState (citedAt); suite: this file.
test('rewrite-citations-wrapped-adr AC-5 state: a numbered head that still holds a wrapped citation of the ADR is hand naming the record', () => {
  const root = noteRepo({ extra: { 'docs/z.md': 'See ADR\n[feat].\n' } });
  stepCommit(root);
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['hand', ['docs/adr/feat.md']]);
});

// Invariant: a shared number match keeps the separator, so the step's renumbering of a wrapped citation is a release edit even when
// the number mask reads the number as another record's first; layer: releaseOnlyEdit after the step release-merge.mjs --assign; suite:
// this file. `alpha` sorts before `feat`: with the cited record first the assertion would pass without the shared-number match.
test('rewrite-citations-wrapped-adr review-1 AC-3 shared number: after a merge by hand that gives two records one number, the step\'s renumbering of a wrapped citation of the record that sorts second stales no evidence', (t) => {
  realGit(t);
  const root = noteRepo({ extra: { 'docs/z.md': 'Read the rule (ADR\n[feat]).\n' } });
  const first = assignIn(root);
  assert.equal(first.code, 0, first.text);
  baseReleases(root, { 'docs/adr/0002-alpha.md': '# ADR 0002: alpha\n' });
  mergeByHand(root);
  const held = headOf(root);
  const again = assignIn(root);
  assert.equal(again.code, 0, again.text);
  assert.equal(readIn(root, 'docs/z.md'), 'Read the rule (ADR\n0003).\n');
  assert.equal(D.releaseOnlyEdit(root, held, headOf(root), 'docs/z.md'), true);
});

// Invariant: a bracketed slug with no ADR before it cites nothing; layer: releaseState (citedAt); suite: this file.
test('rewrite-citations-wrapped-adr review-1 AC-5 state: a bracketed slug with no ADR before it is no citation still standing', () => {
  const root = noteRepo({ extra: { 'docs/z.md': 'See [feat] notes.\n' } });
  stepCommit(root);
  assert.deepEqual([stateOf(root).kind, stateOf(root).paths], ['assigned', []]);
});

// Invariant: the note's title and body are two texts, so no citation is read across them; layer: releaseState over the note, through
// the step release-merge.mjs --assign; suite: this file.
test('rewrite-citations-wrapped-adr review-1 AC-4 note: a title ending in the word ADR and a body starting with a bracketed slug are no citation', () => {
  const root = noteRepo({ note: note('packs:', '- devkit-openspec: minor', '', '## the rule of the ADR', '', '[core] is the pack it changes.') });
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
});

// Invariant: a wrapped citation inside the note's body is one citation; layer: releaseState over the note, through the step
// release-merge.mjs --assign; suite: this file.
test('rewrite-citations-wrapped-adr review-1 AC-4 note (guard): a wrapped citation inside the note\'s body is still read', () => {
  const root = noteRepo({ note: note('packs:', '- devkit-openspec: minor', '', '## the rule', '', 'Amends ADR', '[other].') });
  const r = assignIn(root);
  assert.equal(r.code, 2, r.text);
  assert.match(r.out.error, /^ADR \[other\] is cited but has not landed on main; it lands with its own change/);
});

// ---------------------------------------------------------------- citation-scan-oversized-file: what the scan cannot read and what it reads

// One byte over the read buffer of `repoReader` in deliver-check.mjs, so `git show` cannot read a file that holds this many.
const OVER_BUFFER = 64 * 1024 * 1024 + 1;
const unreadable = (path) => `cannot read the ADR citations: git show cannot read ${path} at the head`;
// The base holds `path` as one line; the head adds a citation of `other` and grows the text over the read buffer, with `bytes` before the filler.
const overBuffer = (path, bytes = '') => noteRepo({
  files: { ...releaseLayout(), [path]: 'Keep.\n' },
  extra: { [path]: `Keep.\nAmends ADR [other].\n${bytes}${'x'.repeat(OVER_BUFFER)}` },
});

// Invariant: a changed head file the scan cannot read is an error naming it, never a file with no citations; layer: releaseState (the
// state the checker, the step and the join build); suite: this file. Real git: the fake applies no `maxBuffer`.
test('citation-scan-oversized-file AC-1 state: a changed head file over the read buffer makes the release state an error naming it', (t) => {
  realGit(t);
  const s = stateOf(overBuffer('docs/spec.md'));
  assert.deepEqual([s.kind, s.why, s.error], ['error', 'release', unreadable('docs/spec.md')]);
});

// Invariant: a `git show` result that carries an error is no file text, whatever its status; layer: `repoReader.file`; suite: this file.
// The runner is injected, so the case is the same on every platform: over `maxBuffer`, git can answer status 0 with `ENOBUFS`.
test('citation-scan-oversized-file AC-1 reader: a git show result that carries an error is no file text, whatever its status', () => {
  const read = (result) => {
    const restore = useGit({ spawnSync: () => result });
    try { return D.repoReader(here).file('HEAD', 'docs/spec.md'); } finally { restore(); }
  };
  const error = Object.assign(new Error('spawnSync git ENOBUFS'), { code: 'ENOBUFS' });
  assert.equal(read({ status: 0, error, stdout: 'Keep.\n' }), null, 'status 0 with ENOBUFS is no text');
  assert.equal(read({ status: 0, stdout: 'Keep.\n' }), 'Keep.\n', 'status 0 with no error is the text');
});

// Invariant: a binary head file over the read buffer is as unreadable as a text one, since the scan cannot see its NUL byte; layer:
// releaseState; suite: this file. Real git: the fake applies no `maxBuffer`.
test('citation-scan-oversized-file AC-3 state: a binary head file over the read buffer makes the release state an error naming it', (t) => {
  realGit(t);
  const s = stateOf(overBuffer('docs/data.md', '\0'));
  assert.deepEqual([s.kind, s.why, s.error], ['error', 'release', unreadable('docs/data.md')]);
});

// Invariant: a path the head does not hold, and a readable binary file, are skipped and block nothing; layer: releaseState; suite: this
// file.
test('citation-scan-oversized-file AC-4 state: a deleted path, the old name of a rename and a binary file under the buffer do not block', () => {
  const held = (files, extra = {}) => noteRepo({ files: { ...releaseLayout(), ...files }, extra });
  const deleted = held({ 'docs/old.md': 'Keep.\n' });
  git(deleted, 'rm', '-q', 'docs/old.md');
  commitAll(deleted, 'delete a file');
  const renamed = held({ 'docs/a.md': 'Keep.\n' });
  git(renamed, 'mv', 'docs/a.md', 'docs/b.md');
  commitAll(renamed, 'rename a file');
  const binary = held({ 'docs/c.md': 'Keep.\n' }, { 'docs/c.md': 'x\0y\nAmends ADR [other].\n' });
  for (const [label, root] of [['a deleted path', deleted], ['the old name of a rename', renamed], ['a binary file under the buffer', binary]]) {
    const s = stateOf(root);
    assert.deepEqual([s.kind === 'error', s.citations?.unlanded], [false, []], `${label}: ${s.error}`);
  }
});

// Invariant: a gitlink is no file to read, so a changed one blocks nothing; layer: releaseState; suite: this file. Real git: the fake
// has no gitlink. The commit is made without `add -A`, which would stage the folder the gitlink lacks as a deletion.
test('citation-scan-oversized-file AC-4 state: a changed gitlink does not block', (t) => {
  realGit(t);
  const root = noteRepo();
  git(root, 'update-index', '--add', '--cacheinfo', `160000,${'1'.repeat(40)},vendor/lib`);
  git(root, 'commit', '-q', '-m', 'add a gitlink');
  const s = stateOf(root);
  assert.notEqual(s.kind, 'error', s.error);
});

const NOT_LANDED = /^ADR \[other\] is cited but has not landed on main; it lands with its own change/;
// The step refuses the change for `other`, and leaves the branch as it was.
const refusesOther = (root) => {
  const oldHead = headOf(root);
  const r = assignIn(root);
  assert.equal(r.code, 2, r.text);
  assert.match(r.out.error, NOT_LANDED);
  assert.equal(headOf(root), oldHead);
  assert.equal(git(root, 'status', '--porcelain'), '');
};
// The step accepts the change, and `docs/y.md` then reads `written`.
const assignsLeaving = (root, written) => {
  const r = assignIn(root);
  assert.equal(r.code, 0, r.text);
  assert.equal(readIn(root, 'docs/y.md'), written);
};
// A branch that rewrites `docs/y.md`, which the base holds as `held`, to `written`.
const rewritten = (held, written) => noteRepo({ files: { ...releaseLayout(), 'docs/y.md': held }, extra: { 'docs/y.md': written } });

// Invariant: a wrapped citation counts when the branch adds only its ADR line; layer: the step release-merge.mjs --assign over the
// added lines; suite: this file.
test('citation-scan-oversized-file AC-6 citation: a wrapped citation of which the branch adds only the ADR line is refused', () => {
  refusesOther(rewritten('Keep.\n[other].\n', 'Amends ADR\n[other].\n'));
});

// Invariant: a wrapped citation counts when the branch adds only its bracket line, whoever's ADR it cites; layer: the step
// release-merge.mjs --assign over the added lines; suite: this file.
test('citation-scan-oversized-file AC-6 citation: a wrapped citation of which the branch adds only the bracket line is refused while its ADR has not landed, and numbered once it has', () => {
  const half = (slug) => rewritten('Amends ADR\nTBD.\n', `Amends ADR\n[${slug}].\n`);
  refusesOther(half('other'));
  const landed = half('other');
  baseReleases(landed, { 'docs/adr/0002-other.md': '# ADR 0002: other\n' });
  assignsLeaving(landed, 'Amends ADR\n0002.\n');
  assignsLeaving(half('feat'), 'Amends ADR\n0002.\n');
});

// Invariant: a wrapped citation the base holds whole is none of the change's, although the branch adds a line on each side of it and
// both of its lines are context of the hunk; layer: the step release-merge.mjs --assign over the added lines; suite: this file.
test('citation-scan-oversized-file AC-6 citation (guard): a wrapped citation the base holds whole, between two added lines, is not refused', () => {
  const written = 'a\nX\nAmends ADR\n[other].\nY\nb\n';
  assignsLeaving(rewritten('a\nAmends ADR\n[other].\nb\n', written), written);
});

// Invariant: no setting of the repository joins two hunks into one citation; layer: the step release-merge.mjs --assign over the added
// lines; suite: this file. Real git: the fake reads no diff setting of the repository.
test('citation-scan-oversized-file AC-7 citation: with diff.interHunkContext set, two added lines of different hunks are no wrapped citation', (t) => {
  realGit(t);
  const written = 'a\nsee ADR\nb\nc\nd\ne\n[other] here\n';
  const root = rewritten('a\nb\nc\nd\ne\n', written);
  git(root, 'config', 'diff.interHunkContext', '5');
  assignsLeaving(root, written);
});

// Invariant: a blank line separates the word ADR from a bracket, whatever the repository says about printing an empty context line; layer:
// the step release-merge.mjs --assign over the added lines; suite: this file. Real git: the fake reads no diff setting of the repository.
// The branch changes `a` too, so that one hunk holds `see ADR`, the blank line and the bracket line.
test('citation-scan-oversized-file AC-7 citation: with diff.suppressBlankEmpty set, a blank context line still separates ADR from a bracket', (t) => {
  realGit(t);
  const written = 'a changed\nsee ADR\n\n[other] here\nb\n';
  const root = rewritten('a\nsee ADR\n\n[other]\nb\n', written);
  git(root, 'config', 'diff.suppressBlankEmpty', 'true');
  assignsLeaving(root, written);
});

// Invariant: a context width set in the environment never takes the context line a wrapped citation is read with; layer: releaseState,
// read in this process so it inherits the variable; suite: this file. Real git: the fake refuses the variable.
test('citation-scan-oversized-file review-1 AC-6 citation: with GIT_DIFF_OPTS set, a wrapped citation of which the branch adds only the ADR line is still read', (t) => {
  realGit(t);
  const root = rewritten('Keep.\n[other].\n', 'Amends ADR\n[other].\n');
  const before = process.env.GIT_DIFF_OPTS;
  t.after(() => {
    if (before === undefined) delete process.env.GIT_DIFF_OPTS;
    else process.env.GIT_DIFF_OPTS = before;
  });
  process.env.GIT_DIFF_OPTS = '-u0';
  const s = stateOf(root);
  assert.deepEqual(s.citations?.unlanded, ['other'], s.error);
});

// Invariant: every hunk of a changed file is read, not only its first; layer: the step release-merge.mjs --assign over the added lines;
// suite: this file. Four unchanged lines part the two added lines, so they are two hunks.
test('citation-scan-oversized-file review-1 AC-6 citation: a citation added in a second hunk of a file is refused', () => {
  refusesOther(rewritten('a\nb\nc\nd\ne\nf\n', 'A\nb\nc\nd\ne\nAmends ADR [other].\n'));
});

// Invariant: the marker git prints for a missing final newline is no line of the hunk's text, so it parts no wrapped citation; layer:
// the step release-merge.mjs --assign over the added lines; suite: this file.
test('citation-scan-oversized-file review-1 AC-6 citation: a wrapped citation across the no-newline marker is refused', () => {
  refusesOther(rewritten('Amends ADR\nTBD.', 'Amends ADR\n[other].\n'));
});
