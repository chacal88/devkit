// node --test --test-name-pattern="^check-py-home-path" plugins/openspec/hooks/check-home-path.test.mjs
// check-py-home-path: `scripts/check.py` refuses a home path that names a user in a file of an active change. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/check-home-path.test.mjs`.
// Invariant: a file of an active change that names a home folder fails scripts/check.py, with its path and line; the archive, other folders and the written forms $HOME, ~ and <name> pass.
// Layer: scripts/check.py, run as a process on a scratch root. Suite: check-home-path.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpFolder } from './test-tmp.mjs';
import { put } from './test-fixtures.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..', '..');
const CHECK_PY = join(REPO, 'scripts', 'check.py');

// The fixture name; every refused form is built from it, so no name is written after a home folder in this file.
const NAME = 'alice';
const FORMS = {
  mac: `/Users/${NAME}/x`,
  linux: `/home/${NAME}/x`,
  winBack: `C:\\Users\\${NAME}\\x`,
  winSlash: `C:/Users/${NAME}/x`,
};
const SUFFIX = ': absolute home path (write $HOME)';
const PASSED = 'all checks passed';

// Writes `files` into a new scratch root and runs the repository check on it.
function lint(files) {
  const root = tmpFolder('devkit-check-home-path-');
  put(root, files);
  const r = spawnSync('python3', [CHECK_PY, '--root', root], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

// The sorted lines of the check's output that report a home path.
const refused = (out) => out.split('\n').filter((l) => l.endsWith(SUFFIX)).sort();
const line = (path, n) => `${path}:${n}${SUFFIX}`;

const TASKS = 'openspec/changes/demo/tasks.md';

// One form on line 2 of a change's tasks.md: exit 1 and exactly that line reported.
function assertRefusedForm(text) {
  const r = lint({ [TASKS]: `# Tasks\nsee ${text}\n` });
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(refused(r.out), [line(TASKS, 2)]);
}

test('check-py-home-path AC-1 V1 a Users path with a name in a change file fails the check', () => {
  assertRefusedForm(FORMS.mac);
});

test('check-py-home-path AC-1 V2 a home path with a name in a change file fails the check', () => {
  assertRefusedForm(FORMS.linux);
});

test('check-py-home-path AC-1 V3 a drive path with backslashes in a change file fails the check', () => {
  assertRefusedForm(FORMS.winBack);
});

test('check-py-home-path AC-1 V4 a drive path with slashes in a change file fails the check', () => {
  assertRefusedForm(FORMS.winSlash);
});

test('check-py-home-path AC-1 a file of any extension is read', () => {
  const file = 'openspec/changes/demo/proof/x.txt';
  const r = lint({ [file]: `${FORMS.mac}\n` });
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(refused(r.out), [line(file, 1)]);
});

test('check-py-home-path AC-1 two forms on one line give one problem at that line number', () => {
  const r = lint({ [TASKS]: `clean\nclean\n${FORMS.mac} and ${FORMS.linux}\n` });
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(refused(r.out), [line(TASKS, 3)]);
});

test('check-py-home-path AC-1 a change folder whose name starts with archive is read', () => {
  const file = 'openspec/changes/archive-notes/tasks.md';
  const r = lint({ [file]: `${FORMS.mac}\n` });
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(refused(r.out), [line(file, 1)]);
});

test('check-py-home-path AC-2 the written forms and other text pass', () => {
  const cases = {
    K1: '$HOME/Documents/x\n',
    K2: '~/Documents/x\n',
    K3: '/Users/<name>/x\n',
    K4: '/home/<name>/x\n',
    K5: 'C:\\Users\\<name>\\x\n',
    K6: 'a bare /home/ folder\n',
    K7: '',
    K8: Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('\n$HOME\n')]),
  };
  for (const [id, body] of Object.entries(cases)) {
    // Undecodable bytes sit in a non-Markdown file: the other checks read every .md file as UTF-8 and would stop on them.
    const path = Buffer.isBuffer(body) ? 'openspec/changes/demo/proof/x.bin' : TASKS;
    const r = lint({ [path]: body });
    assert.equal(r.code, 0, `${id}: exit code\n${r.out}`);
    assert.equal(r.out.trim(), PASSED, `${id}: output`);
    assert.ok(!r.out.includes('Traceback'), `${id}: no traceback`);
  }
});

test('check-py-home-path AC-3 the archive and places outside the changes are not refused', () => {
  const cases = {
    I1: 'openspec/changes/archive/2026-01-01-old/tasks.md',
    I2: 'docs/notes.md',
    I3: 'plugins/demo/notes.txt',
    I4: 'openspec/changes/demo/node_modules/x.js',
  };
  for (const [id, file] of Object.entries(cases)) {
    const r = lint({ [file]: `${FORMS.mac}\n` });
    assert.equal(r.code, 0, `${id}: exit code\n${r.out}`);
    assert.equal(r.out.trim(), PASSED, `${id}: output`);
  }
});
