// Tests for archive-links.mjs (round-29-link-and-criteria-fixes D-3). Run by `node scripts/test-suite.mjs`, in a process of its own; alone:
// `node scripts/test-suite.mjs plugins/openspec/hooks/archive-links.test.mjs`.
// Invariant of the file: after `openspec archive` moves openspec/changes/<id>/ one folder deeper, the links of its Markdown files that
// left the folder gain one `../` and resolve again, by the rules `scripts/check.py` `check_links` reads a link with, and nothing else
// changes. Layer: the hook script archive-links.mjs (its function and its command line). Suite: test-suite.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpFolder } from './test-tmp.mjs';
import { rewriteArchivedLinks } from './archive-links.mjs';

const script = join(dirname(fileURLToPath(import.meta.url)), 'archive-links.mjs');
const FOLDER = 'openspec/changes/archive/2026-11-29-feat';

function put(root, rel, text) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}
const read = (root, rel) => readFileSync(join(root, rel), 'utf8');

// A project whose archived folder holds `files` (paths relative to the folder) and whose targets exist.
function project(files, folder = FOLDER) {
  const root = tmpFolder('devkit-archive-links-');
  put(root, 'docs/adr/0001-x.md', '# x\n');
  put(root, 'docs/guide.md', '# guide\n');
  put(root, 'openspec/changes/other/proposal.md', '# other\n');
  for (const [rel, text] of Object.entries(files)) put(root, `${folder}/${rel}`, text);
  return root;
}
const run = (root, args) => spawnSync('node', [script, ...args], { cwd: root, encoding: 'utf8' });
const tree = (root, rels) => Object.fromEntries(rels.map((r) => [r, existsSync(join(root, r)) ? read(root, r) : null]));

test('archive-links: a link that left the folder gains ../ and keeps its # part', () => {
  const root = project({ 'design.md': 'See [adr](../../../docs/adr/0001-x.md#why) and [guide](../../../docs/guide.md).\n' });
  const out = rewriteArchivedLinks(root, 'feat');
  assert.equal(read(root, `${FOLDER}/design.md`), 'See [adr](../../../../docs/adr/0001-x.md#why) and [guide](../../../../docs/guide.md).\n');
  assert.deepEqual(out.rewritten.map((r) => [r.file, r.from, r.to]), [
    [`${FOLDER}/design.md`, '../../../docs/adr/0001-x.md#why', '../../../../docs/adr/0001-x.md#why'],
    [`${FOLDER}/design.md`, '../../../docs/guide.md', '../../../../docs/guide.md'],
  ]);
});

test('archive-links: a link of a nested file and a link to another change are rewritten from the file own place', () => {
  const root = project({
    'specs/a/spec.md': '[adr](../../../../../docs/adr/0001-x.md) and [up](../../design.md)\n',
    'design.md': '[other](../other/proposal.md)\n',
  });
  rewriteArchivedLinks(root, 'feat');
  assert.equal(read(root, `${FOLDER}/specs/a/spec.md`), '[adr](../../../../../../docs/adr/0001-x.md) and [up](../../design.md)\n');
  assert.equal(read(root, `${FOLDER}/design.md`), '[other](../../other/proposal.md)\n');
});

test('archive-links: links inside the folder, http, mailto, #, absolute and already broken ones are left', () => {
  const text = [
    '[a](proposal.md) [b](./design.md#x) [c](https://example.com/x) [d](http://example.com) [e](mailto:a@b.c)',
    '[f](#section) [g](/etc/hostname) [h](../../../docs/missing.md) [i](nowhere.md)',
    '',
  ].join('\n');
  const root = project({ 'design.md': text, 'proposal.md': '# p\n' });
  const out = rewriteArchivedLinks(root, 'feat');
  assert.equal(read(root, `${FOLDER}/design.md`), text);
  assert.deepEqual(out.rewritten, []);
});

test('archive-links: a link in a fenced block or a backtick span is not read', () => {
  const text = '```\n[a](../../../docs/guide.md)\n```\nand `[b](../../../docs/guide.md)` here\n';
  const root = project({ 'design.md': text });
  assert.deepEqual(rewriteArchivedLinks(root, 'feat').rewritten, []);
  assert.equal(read(root, `${FOLDER}/design.md`), text);
});

test('archive-links: an unterminated fence hides nothing, as in check.py: the link after it is rewritten', () => {
  const root = project({ 'design.md': '```\nopen\n[a](../../../docs/guide.md)\n' });
  rewriteArchivedLinks(root, 'feat');
  assert.equal(read(root, `${FOLDER}/design.md`), '```\nopen\n[a](../../../../docs/guide.md)\n');
});

test('archive-links: a non-Markdown file is not read', () => {
  const root = project({ 'notes.txt': '[a](../../../docs/guide.md)\n', 'design.md': '# d\n' });
  assert.deepEqual(rewriteArchivedLinks(root, 'feat').rewritten, []);
  assert.equal(read(root, `${FOLDER}/notes.txt`), '[a](../../../docs/guide.md)\n');
});

test('archive-links: a second run changes nothing', () => {
  const root = project({ 'design.md': '[g](../../../docs/guide.md)\n' });
  assert.equal(rewriteArchivedLinks(root, 'feat').rewritten.length, 1);
  const once = read(root, `${FOLDER}/design.md`);
  assert.deepEqual(rewriteArchivedLinks(root, 'feat').rewritten, []);
  assert.equal(read(root, `${FOLDER}/design.md`), once);
});

test('archive-links: only the folder named <date>-<id> is read, not a folder whose name ends with the id', () => {
  const root = project({ 'design.md': '[g](../../../docs/guide.md)\n' });
  put(root, 'openspec/changes/archive/2026-11-29-big-feat/design.md', '[g](../../../docs/guide.md)\n');
  rewriteArchivedLinks(root, 'feat');
  assert.equal(read(root, 'openspec/changes/archive/2026-11-29-big-feat/design.md'), '[g](../../../docs/guide.md)\n');
});

test('archive-links CLI: no archived folder exits 2 with the reason on stderr and writes nothing', () => {
  const root = project({});
  const r = run(root, ['--change', 'nosuch']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /no archived folder of nosuch under openspec\/changes\/archive\//);
  assert.equal(r.stdout, '');
});

test('archive-links CLI: two archived folders of the id exit 2 naming both and write nothing', () => {
  const text = '[g](../../../docs/guide.md)\n';
  const root = project({ 'design.md': text });
  put(root, 'openspec/changes/archive/2026-11-30-feat/design.md', text);
  const r = run(root, ['--change', 'feat']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /2026-11-29-feat/);
  assert.match(r.stderr, /2026-11-30-feat/);
  assert.deepEqual(tree(root, [`${FOLDER}/design.md`, 'openspec/changes/archive/2026-11-30-feat/design.md']), {
    [`${FOLDER}/design.md`]: text, 'openspec/changes/archive/2026-11-30-feat/design.md': text,
  });
});

test('archive-links CLI: a missing --change and an unknown option exit 3 with the usage and write nothing', () => {
  const text = '[g](../../../docs/guide.md)\n';
  const root = project({ 'design.md': text });
  for (const args of [[], ['--json'], ['--change'], ['--change', 'feat', '--bogus']]) {
    const r = run(root, args);
    assert.equal(r.status, 3, args.join(' '));
    assert.match(r.stderr, /usage: .*archive-links\.mjs --change <id> \[--json\]/);
  }
  assert.equal(read(root, `${FOLDER}/design.md`), text);
});

test('archive-links CLI: text output is one line per link and a count, exit 0 also with nothing to rewrite', () => {
  const root = project({ 'design.md': '[g](../../../docs/guide.md)\n' });
  const first = run(root, ['--change', 'feat']);
  assert.equal(first.status, 0);
  assert.equal(first.stdout, `${FOLDER}/design.md: ../../../docs/guide.md -> ../../../../docs/guide.md\n1 link rewritten\n`);
  const second = run(root, ['--change', 'feat']);
  assert.equal(second.status, 0);
  assert.equal(second.stdout, '0 links rewritten\n');
});

test('archive-links CLI: --json prints version, change, folder and the rewritten links', () => {
  const root = project({ 'design.md': '[g](../../../docs/guide.md)\n' });
  const r = run(root, ['--change', 'feat', '--json']);
  assert.equal(r.status, 0);
  assert.deepEqual(JSON.parse(r.stdout), {
    version: 1, change: 'feat', folder: FOLDER,
    rewritten: [{ file: `${FOLDER}/design.md`, from: '../../../docs/guide.md', to: '../../../../docs/guide.md' }],
  });
});
