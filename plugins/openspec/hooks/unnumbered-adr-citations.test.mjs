// node --test plugins/openspec/hooks/unnumbered-adr-citations.test.mjs
// unnumbered-adr-citation-tests: a test file that reads a document citing an unnumbered ADR holds the numbered form beside the slug form.
// The train's join numbers the record and rewrites `ADR [<slug>]` to `ADR <NNNN>` in the documents holdsCitations keeps (ADR 0034
// decision 3, ADR 0040 decision 1), so a test pinning only the slug form is green on its branch and red on the train's head.
// Layer: the text of the repository's test files and documents. Suite: this file, run by `node scripts/test-suite.mjs` in a process of
// its own; it spawns no git and reads the tree with node:fs, so it runs the same on the fake and on real git.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname, isAbsolute, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ADR_DIRS, adrCitationRe, holdsCitations, rewriteCitations } from './deliver-check.mjs';
import { tmpFolder } from './test-tmp.mjs';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const TEST_FOLDERS = ['plugins', 'scripts'];

// The text of `root`/`path`, or null for a file that cannot be read or holds a NUL byte (binary).
function textOf(root, path) {
  try {
    const text = readFileSync(join(root, path), 'utf8');
    return text.includes('\0') ? null : text;
  } catch {
    return null;
  }
}

const isFile = (root, path) => statSync(join(root, path), { throwIfNoEntry: false })?.isFile() ?? false;

// The slugs of the unnumbered records: each `.md` file directly in a folder of ADR_DIRS under `root` whose name does not start with four
// digits and a dash, the index (README.md, index.md) aside. An absent folder holds none.
function unnumberedSlugs(root) {
  return ADR_DIRS.flatMap((dir) => {
    let entries;
    try {
      entries = readdirSync(join(root, dir), { withFileTypes: true });
    } catch {
      return [];
    }
    return entries
      .filter((e) => e.isFile() && e.name.endsWith('.md') && !/^\d{4}-/.test(e.name) && !/^(readme|index)\.md$/i.test(e.name))
      .map((e) => e.name.slice(0, -'.md'.length));
  });
}

// The root-relative paths of the test files (a name holding `.test.`) under the TEST_FOLDERS of `root`, node_modules skipped.
function testFiles(root) {
  const found = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(join(root, dir), { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) {
        if (e.name !== 'node_modules') walk(path);
      } else if (e.isFile() && e.name.includes('.test.')) found.push(path);
    }
  };
  for (const folder of TEST_FOLDERS) walk(folder);
  return found;
}

// The quoted string literals of `text`: '...', "..." and template literals without `${`.
function literalsOf(text) {
  const out = [];
  const re = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
  for (const m of text.matchAll(re)) {
    const value = m[1] ?? m[2] ?? m[3];
    if (m[3] !== undefined && value.includes('${')) continue;
    out.push(value);
  }
  return out;
}

// Whether `path` is a clean root-relative path (no leading `/`, no `..`, no `./`, no doubled separator).
const rootRelative = (path) => path !== '' && !isAbsolute(path) && normalize(path).split(sep).join('/') === path && !path.startsWith('..');

// The test blocks of `text`: the text before the first `test(` call, then the text from each `test(` call to the next (a `.test(` call of a
// regular expression starts none). A file with no `test(` call is one block.
const blocksOf = (text) => text.split(/(?<![\w.$])(?=test\()/);

// Whether `block` holds the bracketed slug (`[<slug>]` or `\[<slug>\]`) and no numbered form (no `rewriteCitations(` call, no `\d{4}`).
const pinsSlugOnly = (block, slug) => (block.includes(`[${slug}]`) || block.includes(`\\[${slug}\\]`))
  && !block.includes('rewriteCitations(') && !block.includes('\\d{4}');

const byEntry = (a, b) => a.test.localeCompare(b.test) || a.slug.localeCompare(b.slug) || a.document.localeCompare(b.document);

// The entries `{ test, slug, document }` of the tree at `root`: for each unnumbered record, each test file with a test block that holds its
// bracketed slug and no numbered form in that same block (blocksOf, pinsSlugOnly), with each document the file names as a string literal
// that is a file of the tree, that holdsCitations keeps in scope and that cites the record as `ADR [<slug>]`, on one line or wrapped after the
// word ADR (adrCitationRe). A document is seen only as such a literal: a path built with join(...) or a template holding `${` is not seen (T9).
function slugOnlyCitations(root) {
  const slugs = unnumberedSlugs(root);
  if (slugs.length === 0) return [];
  const entries = [];
  for (const file of testFiles(root)) {
    const text = textOf(root, file);
    if (text === null) continue;
    const blocks = blocksOf(text);
    for (const slug of slugs) {
      if (!blocks.some((block) => pinsSlugOnly(block, slug))) continue;
      const documents = new Set(literalsOf(text).filter((path) => rootRelative(path) && holdsCitations(path) && isFile(root, path)
        && adrCitationRe(slug).test(textOf(root, path) ?? '')));
      for (const document of documents) entries.push({ test: file, slug, document });
    }
  }
  return entries.sort(byEntry);
}

// The failure line of one entry.
function lineOf({ test: file, slug, document }) {
  return `${file}: pins ADR [${slug}] of ${document} in its slug form only; the train's join rewrites the document to ADR <NNNN> (ADR 0034 decision 3, ADR 0040 decision 1), so the test fails on the train's head: hold both forms (rewriteCitations, or a \\d{4} alternative)`;
}

const SLUG = 'feat-x';
const PAGE = 'docs/page.md';
const TEST_FILE = 'plugins/x/page.test.mjs';

// A fixture tree: a numbered record, the unnumbered record SLUG (unless `numberedOnly`) in `adrDir`, PAGE citing it, and `files` written
// as they are.
function tree(files = {}, { numberedOnly = false, noAdrFolder = false, adrDir = 'docs/adr' } = {}) {
  const root = tmpFolder('devkit-unnumbered-adr-');
  const write = (path, text) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  if (!noAdrFolder) {
    write(`${adrDir}/0001-old.md`, '# 0001 Old\n');
    if (!numberedOnly) write(`${adrDir}/${SLUG}.md`, '# Feat X\n');
  }
  write(PAGE, `# Page\n\nAs ADR [${SLUG}] decides.\n`);
  for (const [path, text] of Object.entries(files)) write(path, text);
  return root;
}

const reader = (body) => `import { readFileSync } from 'node:fs';\nconst text = readFileSync('${PAGE}', 'utf8');\n${body}\n`;

test('unnumbered-adr-citation-tests T1 (AC-1) a test naming a citing document and holding only the slug form is listed, its line naming the test, the slug and the document', () => {
  const root = tree({ [TEST_FILE]: reader(`assert.ok(text.includes('ADR [${SLUG}]'));`) });
  const entries = slugOnlyCitations(root);
  assert.deepEqual(entries, [{ test: TEST_FILE, slug: SLUG, document: PAGE }]);
  const line = lineOf(entries[0]);
  for (const part of [TEST_FILE, `ADR [${SLUG}]`, PAGE]) assert.ok(line.includes(part), `${line} names ${part}`);
  // The hazard the line names: the join's rewrite leaves no slug form in the document.
  const rewritten = rewriteCitations(readFileSync(join(root, PAGE), 'utf8'), SLUG, '9999', PAGE);
  assert.ok(rewritten.includes('ADR 9999'));
  assert.ok(!rewritten.includes(`ADR [${SLUG}]`));
});

test('unnumbered-adr-citation-tests T2 (AC-2) a test holding the slug form and a rewriteCitations call, or a \\d{4} alternative, is not listed', () => {
  const withRewrite = tree({ [TEST_FILE]: reader(`assert.ok(text.includes('ADR [${SLUG}]'));\nassert.ok(rewriteCitations(text, '${SLUG}', '0002').includes('ADR 0002'));`) });
  assert.deepEqual(slugOnlyCitations(withRewrite), []);
  const withAlternative = tree({ [TEST_FILE]: reader(`assert.match(text, /ADR (?:\\[${SLUG}\\]|\\d{4})/);`) });
  assert.deepEqual(slugOnlyCitations(withAlternative), []);
});

test('unnumbered-adr-citation-tests T3 (AC-3) a test naming the citing document and holding only a numbered citation is not listed', () => {
  const root = tree({ [TEST_FILE]: reader(`assert.ok(text.includes('ADR 0099'));`) });
  assert.deepEqual(slugOnlyCitations(root), []);
});

test('unnumbered-adr-citation-tests T4 (AC-4) a tree with only numbered records, or with no ADR folder, lists nothing', () => {
  const slugOnly = { [TEST_FILE]: reader(`assert.ok(text.includes('ADR [${SLUG}]'));`) };
  assert.deepEqual(slugOnlyCitations(tree(slugOnly, { numberedOnly: true })), []);
  assert.deepEqual(slugOnlyCitations(tree(slugOnly, { noAdrFolder: true })), []);
});

test('unnumbered-adr-citation-tests T5 (AC-5) a fixture writer naming no citing file of the tree, or naming a document out of the rewrite\'s scope, is not listed', () => {
  const writer = tree({
    [TEST_FILE]: `import { writeFileSync } from 'node:fs';\nwriteFileSync(join(dir, 'docs/other.md'), 'As ADR [${SLUG}] decides.');\n`,
  });
  assert.deepEqual(slugOnlyCitations(writer), []);
  const outOfScope = 'openspec/changes/x/notes.md';
  const plan = tree({
    [outOfScope]: `As ADR [${SLUG}] decides.\n`,
    [TEST_FILE]: `import { readFileSync } from 'node:fs';\nconst text = readFileSync('${outOfScope}', 'utf8');\nassert.ok(text.includes('ADR [${SLUG}]'));\n`,
  });
  assert.deepEqual(slugOnlyCitations(plan), []);
});

// A test file of two `test(` blocks over PAGE: `first` and `second` are the bodies of the blocks.
const twoBlocks = (first, second) => `import { test } from 'node:test';\nimport { readFileSync } from 'node:fs';\nconst text = readFileSync('${PAGE}', 'utf8');\n`
  + `test('first', () => {\n${first}\n});\ntest('second', () => {\n${second}\n});\n`;

test('unnumbered-adr-citation-tests T7 (AC-1) a slug-only pin in its own test block is listed though another block of the file holds a \\d{4} or a rewriteCitations call', () => {
  const root = tree({ [TEST_FILE]: twoBlocks(
    `assert.match('0042', /^\\d{4}$/);\nassert.ok(rewriteCitations('x', 'other', '0003').length > 0);`,
    `assert.ok(text.includes('ADR [${SLUG}]'));`,
  ) });
  assert.deepEqual(slugOnlyCitations(root), [{ test: TEST_FILE, slug: SLUG, document: PAGE }]);
});

test('unnumbered-adr-citation-tests T8 (AC-2) a test block holding the slug form and its \\d{4} alternative is not listed beside a block that does not cite the slug', () => {
  const root = tree({ [TEST_FILE]: twoBlocks(
    `assert.ok(text.length > 0);`,
    `assert.match(text, /ADR (?:\\[${SLUG}\\]|\\d{4})/);`,
  ) });
  assert.deepEqual(slugOnlyCitations(root), []);
});

// The limit of the scan: a document is seen only as a clean root-relative string literal. A path built with join(...) or with a template
// holding `${` names no document, so such a test file is not listed even when it pins the slug form only.
test('unnumbered-adr-citation-tests T9 (AC-1) a document path built with join() or a template holding ${ is not seen, so the test is not listed', () => {
  const pin = `assert.ok(text.includes('ADR [${SLUG}]'));`;
  const joined = tree({ [TEST_FILE]: `import { readFileSync } from 'node:fs';\nimport { join } from 'node:path';\nconst text = readFileSync(join('docs', 'page.md'), 'utf8');\n${pin}\n` });
  assert.deepEqual(slugOnlyCitations(joined), []);
  const templated = tree({ [TEST_FILE]: `import { readFileSync } from 'node:fs';\nconst dir = 'docs';\nconst text = readFileSync(\`\${dir}/page.md\`, 'utf8');\n${pin}\n` });
  assert.deepEqual(slugOnlyCitations(templated), []);
});

test('unnumbered-adr-citation-tests T10 (AC-1) a slug-only pin of a record under docs/decisions, or in the escaped \\[slug\\] form, is listed', () => {
  const decisions = tree({ [TEST_FILE]: reader(`assert.ok(text.includes('ADR [${SLUG}]'));`) }, { adrDir: 'docs/decisions' });
  assert.deepEqual(slugOnlyCitations(decisions), [{ test: TEST_FILE, slug: SLUG, document: PAGE }]);
  const escaped = tree({ [TEST_FILE]: reader(`assert.match(text, /ADR \\[${SLUG}\\]/);`) });
  assert.ok(!readFileSync(join(escaped, TEST_FILE), 'utf8').includes(`[${SLUG}]`), 'the fixture holds the escaped form only');
  assert.deepEqual(slugOnlyCitations(escaped), [{ test: TEST_FILE, slug: SLUG, document: PAGE }]);
});

// Invariant: a document whose only citation of the record wraps after ADR cites it, so a slug-only pin of it is listed; layer: the
// text of the test files and documents (slugOnlyCitations); suite: this file.
test('unnumbered-adr-citation-tests rewrite-citations-wrapped-adr review-1 (AC-2) a test naming a document whose only citation is wrapped and holding only the slug form is listed', () => {
  const root = tree({
    [PAGE]: '# Page\n\nAs ADR\n[' + SLUG + '] decides.\n',
    [TEST_FILE]: reader(`assert.ok(text.includes('ADR [${SLUG}]'));`),
  });
  assert.deepEqual(slugOnlyCitations(root), [{ test: TEST_FILE, slug: SLUG, document: PAGE }]);
});

test('unnumbered-adr-citation-tests T6 (AC-4) no test file of the repository pins only the slug citation of an unnumbered ADR', () => {
  const entries = slugOnlyCitations(REPO_ROOT);
  assert.deepEqual(entries, [], entries.map(lineOf).join('\n'));
});
