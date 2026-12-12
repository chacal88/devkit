// node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs
// specs-strict: every canonical spec under openspec/specs/ passes `openspec validate --specs --strict`, so a change can use the strict run as a gate.
// Invariant: the strict validation of the canonical specs exits 0 and prints no warning (specs-strict-validation AC-1, AC-3).
// Layer: the canonical spec texts and the real `openspec` CLI on PATH (CI installs 2.0.0 before the suite). Suite: specs-strict, in a process of its own.
// It reads no document under docs/ (test-map-documents has nothing to map for it) and writes no file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

test('specs-strict-validation AC-3 the canonical specs pass openspec validate --specs --strict', () => {
  const run = spawnSync('openspec', ['validate', '--specs', '--strict', '--no-interactive'], { cwd: REPO, env: process.env, encoding: 'utf8' });
  assert.equal(run.error, undefined, `openspec could not run: ${run.error?.message}`);
  const output = `${run.stdout}${run.stderr}`;
  assert.equal(run.status, 0, `openspec validate --specs --strict exited ${run.status}:\n${output}`);
  assert.ok(!output.includes('[WARNING]'), `openspec validate --specs --strict printed a warning:\n${output}`);
});
