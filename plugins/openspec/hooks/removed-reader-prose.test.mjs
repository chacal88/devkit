// node --test plugins/openspec/hooks/removed-reader-prose.test.mjs
// removed-reader-prose: the flow page and the comments of the three delivery scripts name no removed reader. The old conductor was
// removed (ADR 0049); the roadmap conductor (ADR 0044) is a live reader, so "the conductor's tick" and "roadmap conductor reads" pass.
// Invariant: no scanned text holds "the conductor's" or "conductor reads" outside those two forms, in any letter case, with either
// apostrophe, a phrase wrapped over two lines included. Layer: the text of docs/openspec-flow.md and the comments of
// deliver-check.mjs, release-merge.mjs and delivery-row.mjs. Suite: this file, run by `node scripts/test-suite.mjs` in a process of
// its own; it spawns no git and reads the tree with node:fs, so it runs the same on the fake and on real git.
// Limits of the comment reader: a `/*` after code on its line is not read, a regex literal holding a quote can hide a trailing
// comment on its line, a trailing `//` with no whitespace before it is not read as a comment, and a line inside a template literal that
// starts with `/*` is read as the start of a block comment. A line of a `/* */` comment is read whole, code after the closing
// mark included.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const FLOW_PAGE = 'docs/openspec-flow.md';
const SCRIPTS = [
  'plugins/openspec/hooks/deliver-check.mjs',
  'plugins/openspec/hooks/release-merge.mjs',
  'plugins/openspec/hooks/delivery-row.mjs',
];
const SCANNED = [FLOW_PAGE, ...SCRIPTS];

const fold = (text) => text.replace(/’/g, "'").replace(/\s+/g, ' ').toLowerCase();

// The text after the first `//` that follows whitespace and lies outside a quoted span opened on the line, or null.
function trailingComment(line) {
  let quote = null;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quote !== null) {
      if (char === '\\') i += 1;
      else if (char === quote) quote = null;
    } else if (char === "'" || char === '"' || char === '`') {
      quote = char;
    } else if (line.startsWith('//', i) && /\s/.test(line[i - 1] ?? '')) {
      return line.slice(i + 2);
    }
  }
  return null;
}

// The comments of a script as `{ line, text }` blocks, line numbers from 1: consecutive comment lines join into one block.
function commentBlocks(source) {
  const blocks = [];
  let block = null;
  let inStar = false;
  for (const [index, line] of source.split('\n').entries()) {
    const trimmed = line.trim();
    let text;
    if (inStar || trimmed.startsWith('/*')) {
      const body = inStar ? trimmed : trimmed.slice(2);
      inStar = !body.includes('*/');
      text = body.replace(/\*\/$/, '').replace(/^\*/, '');
    } else {
      text = trimmed.startsWith('//') ? trimmed.slice(2) : trailingComment(line);
    }
    if (text === null) {
      block = null;
    } else if (block === null) {
      block = { line: index + 1, text };
      blocks.push(block);
    } else {
      block.text += ` ${text}`;
    }
  }
  return blocks;
}

// A document is read whole, as one block at line 1.
const docBlocks = (text) => [{ line: 1, text }];

const PHRASES = [
  { phrase: "the conductor's", excused: (folded, at) => /^the conductor's tick\b/.test(folded.slice(at)) },
  { phrase: 'conductor reads', excused: (folded, at) => folded.slice(0, at).endsWith('roadmap ') },
];

// One line per occurrence that is not excused: `<name>:<line>: ...<the folded text around it>...`.
function proseHits(name, blocks) {
  const hits = [];
  for (const block of blocks) {
    const folded = fold(block.text);
    for (const { phrase, excused } of PHRASES) {
      for (let at = folded.indexOf(phrase); at !== -1; at = folded.indexOf(phrase, at + 1)) {
        if (excused(folded, at)) continue;
        const around = folded.slice(Math.max(0, at - 40), at + phrase.length + 40);
        hits.push(`${name}:${block.line}: ...${around}...`);
      }
    }
  }
  return hits;
}

// The hits of the scanned files, `read(path)` giving each one's text, and each file's block count.
function scan(read) {
  const hits = [];
  const counts = {};
  for (const path of SCANNED) {
    const blocks = path === FLOW_PAGE ? docBlocks(read(path)) : commentBlocks(read(path));
    counts[path] = blocks.length;
    hits.push(...proseHits(path, blocks));
  }
  return { hits, counts };
}

const checkoutText = (path) => readFileSync(join(REPO_ROOT, path), 'utf8');

const scriptHits = (name, ...lines) => proseHits(name, commentBlocks(lines.join('\n')));
const docHits = (name, text) => proseHits(name, docBlocks(text));

function assertOneHit(hits, name, expected) {
  assert.equal(hits.length, 1, `${name}: ${hits.join('\n') || 'no hit'}`);
  assert.ok(hits[0].startsWith(`${name}:`), hits[0]);
  assert.ok(hits[0].includes(expected), hits[0]);
}

test('removed-reader-prose AC-1 a comment or the flow page holding either phrase is a hit naming the file and the text around it', () => {
  assertOneHit(scriptHits('full-line', "// the conductor's reason"), 'full-line', "the conductor's reason");
  assertOneHit(scriptHits('block', '/* the conductor reads it */'), 'block', 'the conductor reads it');
  assertOneHit(scriptHits('trailing', 'x(); // the conductor reads it'), 'trailing', 'the conductor reads it');
  assertOneHit(docHits('doc', "the conductor's reason"), 'doc', "the conductor's reason");
  assertOneHit(scriptHits('upper-case', '// THE CONDUCTOR’S REASON'), 'upper-case', "the conductor's reason");
});

test('removed-reader-prose AC-1 a phrase wrapped over two lines is a hit', () => {
  assertOneHit(scriptHits('wrapped-line', '// the', "// conductor's reason"), 'wrapped-line', "the conductor's reason");
  assertOneHit(scriptHits('wrapped-block', '/* the conductor', ' * reads it */'), 'wrapped-block', 'the conductor reads it');
  assertOneHit(docHits('wrapped-doc', "the\nconductor's reason"), 'wrapped-doc', "the conductor's reason");
  assert.deepEqual(scriptHits('split-by-code', '// the', 'const x = 1;', "// conductor's reason"), []);
});

test('removed-reader-prose AC-2 the roadmap conductor of ADR 0044 is not a hit', () => {
  for (const excused of ["by the conductor's tick (ADR 0044)", 'the roadmap conductor reads the run file']) {
    assert.deepEqual(scriptHits('comment', `// ${excused}`), [], excused);
    assert.deepEqual(docHits('doc', excused), [], excused);
  }
  assert.deepEqual(scriptHits('wrapped-comment', "// by the conductor's", '// tick'), []);
  assert.deepEqual(docHits('wrapped-doc', "by the conductor's\ntick"), []);
  const both = "the conductor's tick and the conductor's reason";
  assertOneHit(scriptHits('comment', `// ${both}`), 'comment', "the conductor's reason");
  assertOneHit(docHits('doc', both), 'doc', "the conductor's reason");
});

test('removed-reader-prose AC-1 a string literal of a script is not read', () => {
  const literals = [
    'const S = "the conductor\'s reason";',
    "const T = 'conductor reads';",
    "const U = `the conductor's reason`;",
    'const V = "a // b the conductor\'s reason";',
  ];
  for (const line of literals) assert.deepEqual(scriptHits('literal', line), [], line);
  assertOneHit(scriptHits('after-literal', "const W = 1; // the conductor's reason"), 'after-literal', "the conductor's reason");
});

test("removed-reader-prose-nits R-1 the excuse of the conductor's tick ends at a word boundary, so the conductor's ticket is a hit", () => {
  const text = "// the conductor's ticket";
  assertOneHit(scriptHits('comment', text), 'comment', "the conductor's ticket");
  assertOneHit(docHits('doc', text), 'doc', "the conductor's ticket");
});

test('removed-reader-prose-nits R-2 an escaped quote keeps a string open, so a // inside it is no comment and the trailing comment after it is read', () => {
  const inside = String.raw`const Q = "a \" // the conductor's reason"; // ok`;
  assert.deepEqual(scriptHits('inside', inside), [], inside);
  const after = String.raw`const Q = "a \" b"; // the conductor's reason`;
  assertOneHit(scriptHits('after', after), 'after', "the conductor's reason");
});

test('removed-reader-prose-nits R-3 a block holding roadmap conductor reads and a bare conductor reads is one hit', () => {
  const text = '// the roadmap conductor reads it, and the conductor reads it';
  assertOneHit(scriptHits('comment', text), 'comment', 'the conductor reads it');
  assertOneHit(docHits('doc', text), 'doc', 'the conductor reads it');
});

test('removed-reader-prose AC-3 the flow page and the comments of the three scripts hold no removed reader', () => {
  const { hits, counts } = scan(checkoutText);
  assert.deepEqual(hits, [], hits.join('\n'));
  for (const path of SCRIPTS) assert.ok(counts[path] >= 1, `${path}: no comment was read`);
  assert.notEqual(checkoutText(FLOW_PAGE).trim(), '', `${FLOW_PAGE}: empty`);
});

test('removed-reader-prose AC-1 an unclosed block comment reads to the end of the file', () => {
  const hits = scriptHits('unclosed', '/* open', "the conductor's reason");
  assertOneHit(hits, 'unclosed', "the conductor's reason");
  assert.ok(hits[0].startsWith('unclosed:1: '), hits[0]);
});

test('removed-reader-prose AC-1 a hit added to each scanned file fails the scan, naming that file', () => {
  const before = scan(checkoutText).hits;
  for (const file of SCANNED) {
    const added = file === FLOW_PAGE ? "the conductor's reason" : "// the conductor's reason";
    const after = scan((path) => (path === file ? `${checkoutText(path)}\n${added}\n` : checkoutText(path))).hits;
    const gained = after.filter((hit) => !before.includes(hit));
    assert.equal(after.length, before.length + 1, `${file}: ${after.join('\n')}`);
    assert.equal(gained.length, 1, `${file}: ${gained.join('\n')}`);
    assert.ok(gained[0].startsWith(`${file}:`), gained[0]);
  }
});
