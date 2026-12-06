// node scripts/test-suite.mjs plugins/openspec/hooks/forced-failure-recipe.test.mjs
// Invariant: the recipe for forcing a stage agent's failure in a real run stays stated where plans are written.
// Layer: the text of `CONTRIBUTING.md` and the two plugin `tasks.md` templates (devkit and devkit-lite).
// Suite: this file; it reads the three files from the checkout, writes nothing and runs no git.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (path) => readFileSync(join(here, '..', '..', '..', path), 'utf8');

const KEY = 'second top-level `context:` key';

export const missingPhrases = (text, phrases) => phrases.filter((phrase) => !text.includes(phrase));

export const CONTRIBUTING_PHRASES = [
  KEY,
  '`openspec/config.yaml`',
  '`Map keys must be unique`',
  'agent stage',
  'outside the repository',
  'restore it after the case',
  '`chmod ',
  '`chflags ',
  'does not force the failure',
];

export const TEMPLATE_PHRASES = [
  KEY,
  'agent stage',
  'outside the repository',
  'restored after the case',
  'chmod',
  'chflags',
  'does not work',
  'CONTRIBUTING.md',
];

const TEMPLATES = [
  'plugins/openspec/schemas/devkit/templates/tasks.md',
  'plugins/openspec/schemas/devkit-lite/templates/tasks.md',
];

test('forced-failure-recipe AC-1 CONTRIBUTING.md states the recipe and that chmod and chflags do not force a failure', () => {
  const paragraphs = read('CONTRIBUTING.md').split(/\n[ \t]*\n/).filter((paragraph) => paragraph.includes(KEY));
  assert.equal(paragraphs.length, 1);
  assert.deepEqual(missingPhrases(paragraphs[0], CONTRIBUTING_PHRASES), []);
});

test('forced-failure-recipe AC-2 the devkit and devkit-lite tasks templates carry one comment line pointing to the recipe', () => {
  for (const path of TEMPLATES) {
    const lines = read(path).split('\n');
    const hits = lines.map((line, index) => ({ line, index })).filter(({ line }) => line.includes(KEY));
    assert.equal(hits.length, 1, path);
    assert.notEqual(hits[0].index, 0, path);
    assert.ok(hits[0].line.startsWith('<!--'), path);
    assert.ok(hits[0].line.endsWith('-->'), path);
    assert.deepEqual(missingPhrases(hits[0].line, TEMPLATE_PHRASES), [], path);
  }
});

test('forced-failure-recipe AC-3 a text that loses any key phrase is reported', () => {
  for (const phrases of [CONTRIBUTING_PHRASES, TEMPLATE_PHRASES]) {
    assert.deepEqual(missingPhrases(phrases.join(' '), phrases), []);
    for (const phrase of phrases) {
      const text = phrases.filter((other) => other !== phrase).join(' ');
      assert.deepEqual(missingPhrases(text, phrases), [phrase]);
    }
  }
});
