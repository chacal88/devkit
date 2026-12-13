// node --test --test-name-pattern="^(check-py-home-path|archive-home-path-scrub|archive-project-slug-scrub|dashed-home-boundary-gaps)" plugins/openspec/hooks/check-home-path.test.mjs
// check-py-home-path: `scripts/check.py` refuses a home path that names a user or its dashed project-folder name in a file under openspec/changes/, the archive included. Run by
// `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/check-home-path.test.mjs`.
// Invariant: a file under openspec/changes/, the archive included, that names a home folder at a path start or its dashed project-folder name, in any letter case, fails scripts/check.py, with its path and line; a home folder in the middle of a longer path, other folders and the written forms $HOME, ~, <name>, -Users-<name> and $HOME-repos pass.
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
const ARCHIVED = 'openspec/changes/archive/2026-01-01-old/tasks.md';

// One form on line 2 of a change's tasks.md: exit 1 and exactly that line reported.
function assertRefusedForm(text) {
  const r = lint({ [TASKS]: `# Tasks\nsee ${text}\n` });
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(refused(r.out), [line(TASKS, 2)]);
}

// One form on line 2 of an archived change's tasks.md: exit 1 and exactly that line reported.
function assertRefusedArchived(text) {
  const r = lint({ [ARCHIVED]: `# Tasks\nsee ${text}\n` });
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(refused(r.out), [line(ARCHIVED, 2)]);
}

// One whole line 2 of a change's tasks.md: exit 1 and exactly that line reported.
function assertRefusedLine(text) {
  const r = lint({ [TASKS]: `# Tasks\n${text}\n` });
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(refused(r.out), [line(TASKS, 2)]);
}

// One whole line 2 of a change's tasks.md: exit 0 and nothing reported.
function assertPassedLine(text) {
  const r = lint({ [TASKS]: `# Tasks\n${text}\n` });
  assert.equal(r.code, 0, r.out);
  assert.equal(r.out.trim(), PASSED);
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

test('check-py-home-path AC-3 places outside the changes and node_modules are not refused', () => {
  const cases = {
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

// The spellings: the form after `see `, on line 2, in a letter case the base's pattern does not match.
test('check-py-home-path-boundary S-1 a lower-case users folder fails the check', () => {
  assertRefusedForm(`/users/${NAME}/x`);
});

test('check-py-home-path-boundary S-2 an upper-case home folder fails the check', () => {
  assertRefusedForm(`/HOME/${NAME}/x`);
});

test('check-py-home-path-boundary S-3 a lower-case drive with backslashes fails the check', () => {
  assertRefusedForm(`c:\\users\\${NAME}\\x`);
});

// The anchors: the character (or `file://`) right before the home folder.
test('check-py-home-path-boundary A-1 a home folder at the line start fails the check', () => {
  assertRefusedLine(FORMS.mac);
});

test('check-py-home-path-boundary A-2 a home folder after a space fails the check', () => {
  assertRefusedLine(`see ${FORMS.mac}`);
});

test('check-py-home-path-boundary A-3 a home folder after a tab fails the check', () => {
  assertRefusedLine(`see\t${FORMS.mac}`);
});

test('check-py-home-path-boundary A-4 a home folder after a double quote fails the check', () => {
  assertRefusedLine(`cd "${FORMS.mac}"`);
});

test('check-py-home-path-boundary A-5 a home folder after a single quote fails the check', () => {
  assertRefusedLine(`cd '${FORMS.mac}'`);
});

test('check-py-home-path-boundary A-6 a home folder after a backtick fails the check', () => {
  assertRefusedLine('see `' + FORMS.mac + '`');
});

test('check-py-home-path-boundary A-7 a home folder after an equals sign fails the check', () => {
  assertRefusedLine(`HOME=${FORMS.mac}`);
});

test('check-py-home-path-boundary A-8 a home folder after a colon fails the check', () => {
  assertRefusedLine(`host:${FORMS.linux}`);
});

test('check-py-home-path-boundary A-9 a home folder after file:// in a stack-trace URL fails the check', () => {
  assertRefusedLine(`at file://${FORMS.mac}.mjs:1:2`);
});

test('check-py-home-path-boundary A-10 a drive path after a space fails the check', () => {
  assertRefusedLine(`see ${FORMS.winBack}`);
});

// The mid-path negatives: a home folder after a character that is not a path start.
test('check-py-home-path-boundary N-1 a users folder after /opt passes the check', () => {
  assertPassedLine(`/opt/users/${NAME}/x`);
});

test('check-py-home-path-boundary N-2 a home folder after a word and a slash passes the check', () => {
  assertPassedLine(`a/home/${NAME}/x`);
});

test('check-py-home-path-boundary N-3 a Users folder after /var passes the check', () => {
  assertPassedLine(`/var/Users/${NAME}`);
});

test('check-py-home-path-boundary N-4 a file URL with a home folder in the middle of its path passes the check', () => {
  assertPassedLine(`file:///x/Users/${NAME}/y`);
});

test('check-py-home-path-boundary N-5 a home folder right after a word character passes the check', () => {
  assertPassedLine(`x/Users/${NAME}/y`);
});

test('check-py-home-path-boundary N-6 a drive right after a word character passes the check', () => {
  assertPassedLine(`xC:\\Users\\${NAME}\\y`);
});

// The archive: every file under openspec/changes/archive/ is read like an active change's.
test('archive-home-path-scrub P-1 a Users path in an archived change fails the check', () => {
  assertRefusedArchived(FORMS.mac);
});

test('archive-home-path-scrub P-2 a home path in an archived change fails the check', () => {
  assertRefusedArchived(FORMS.linux);
});

test('archive-home-path-scrub P-3 a drive path with backslashes in an archived change fails the check', () => {
  assertRefusedArchived(FORMS.winBack);
});

test('archive-home-path-scrub P-4 a drive path with slashes in an archived change fails the check', () => {
  assertRefusedArchived(FORMS.winSlash);
});

test('archive-home-path-scrub P-5 a proof file of an archived change is read whatever its extension', () => {
  const file = 'openspec/changes/archive/2026-01-01-old/proof/run.jsonl';
  const r = lint({ [file]: `{"a":1}\nat file://${FORMS.mac}.mjs:1:2\n` });
  assert.equal(r.code, 1, r.out);
  assert.deepEqual(refused(r.out), [line(file, 2)]);
});

test('archive-home-path-scrub P-6 the written form $HOME in an archived change passes the check', () => {
  const r = lint({ [ARCHIVED]: '# Tasks\nsee $HOME/x\nat file://$HOME/x.mjs:1:2\n' });
  assert.equal(r.code, 0, r.out);
  assert.equal(r.out.trim(), PASSED);
});

// The dashed project-folder name of a home path (a Claude project folder).
test('archive-project-slug-scrub D-1 a Users project slug in an archived change fails the check', () => {
  assertRefusedArchived(`~/.claude/projects/-Users-${NAME}-x`);
});

test('archive-project-slug-scrub D-2 a home project slug in an archived change fails the check', () => {
  assertRefusedArchived(`~/.claude/projects/-home-${NAME}-x`);
});

test('archive-project-slug-scrub S-1 a lower-case users slug fails the check', () => {
  assertRefusedForm(`-users-${NAME}-x`);
});

// The boundaries: the character right before the dashed name, or a letter or a digit and a dash (a slug inside a slug).
test('archive-project-slug-scrub B-1 a dashed slug at the line start fails the check', () => {
  assertRefusedLine(`-Users-${NAME}-x`);
});

test('archive-project-slug-scrub B-2 a dashed slug after a space fails the check', () => {
  assertRefusedLine(`see -Users-${NAME}-x`);
});

test('archive-project-slug-scrub B-3 a dashed slug after a tab fails the check', () => {
  assertRefusedLine(`see\t-Users-${NAME}-x`);
});

test('archive-project-slug-scrub B-4 a dashed slug after a double quote fails the check', () => {
  assertRefusedLine(`cd "-Users-${NAME}-x"`);
});

test('archive-project-slug-scrub B-5 a dashed slug after a single quote fails the check', () => {
  assertRefusedLine(`cd '-Users-${NAME}-x'`);
});

test('archive-project-slug-scrub B-6 a dashed slug after a backtick fails the check', () => {
  assertRefusedLine('see `' + `-Users-${NAME}-x` + '`');
});

test('archive-project-slug-scrub B-7 a dashed slug after an equals sign fails the check', () => {
  assertRefusedLine(`DIR=-Users-${NAME}-x`);
});

test('archive-project-slug-scrub B-8 a dashed slug after a colon fails the check', () => {
  assertRefusedLine(`host:-Users-${NAME}-x`);
});

test('archive-project-slug-scrub B-9 a dashed slug after an opening parenthesis fails the check', () => {
  assertRefusedLine(`see (-Users-${NAME}-x)`);
});

test('archive-project-slug-scrub B-10 a dashed slug inside a slug fails the check', () => {
  assertRefusedLine(`repos-devkit--home-${NAME}-x`);
  assertRefusedLine(`/var/tmp/claude-1000--home-${NAME}-x`);
});

// The negatives: a word, a flag, the written forms and a bare dashed word.
test('archive-project-slug-scrub N-1 a word holding home passes the check', () => {
  assertPassedLine('see archive-home-path-scrub and check-home-path');
});

test('archive-project-slug-scrub N-2 a home-dir flag passes the check', () => {
  assertPassedLine('run --home-dir x');
});

test('archive-project-slug-scrub N-3 the written form $HOME-repos passes the check', () => {
  assertPassedLine('see $HOME-repos-devkit');
});

test('archive-project-slug-scrub N-4 a dashed slug written with <name> passes the check', () => {
  assertPassedLine('see -Users-<name>-x');
});

test('archive-project-slug-scrub N-5 a bare dashed home word passes the check', () => {
  assertPassedLine('a bare -home- word');
});

// dashed-home-boundary-gaps: the further characters right before a dashed name, and a name that starts with a digit.
const boundaryLines = (name) => ({
  backslashN: `see\\n-Users-${name}-x`,
  bracket: `see [-Users-${name}-x]`,
  brace: `see {-Users-${name}-x}`,
  comma: `a,-Users-${name}-x`,
  pipe: `a|-Users-${name}-x`,
  asterisk: `see *-Users-${name}-x`,
});
const BOUNDARY = boundaryLines(NAME);

test('dashed-home-boundary-gaps B-1 a dashed slug after a literal backslash-n fails the check', () => {
  assertRefusedLine(BOUNDARY.backslashN);
});

test('dashed-home-boundary-gaps B-2 a dashed slug after an opening bracket fails the check', () => {
  assertRefusedLine(BOUNDARY.bracket);
});

test('dashed-home-boundary-gaps B-3 a dashed slug after an opening brace fails the check', () => {
  assertRefusedLine(BOUNDARY.brace);
});

test('dashed-home-boundary-gaps B-4 a dashed slug after a comma fails the check', () => {
  assertRefusedLine(BOUNDARY.comma);
});

test('dashed-home-boundary-gaps B-5 a dashed slug after a pipe fails the check', () => {
  assertRefusedLine(BOUNDARY.pipe);
});

test('dashed-home-boundary-gaps B-6 a dashed slug after an asterisk fails the check', () => {
  assertRefusedLine(BOUNDARY.asterisk);
});

test('dashed-home-boundary-gaps B-7 a dashed slug whose name starts with a digit fails the check', () => {
  assertRefusedLine(`see -Users-1${NAME}-x`);
});

test('dashed-home-boundary-gaps N-1 a dashed slug written with <name> after each new boundary passes the check', () => {
  for (const text of Object.values(boundaryLines('<name>'))) assertPassedLine(text);
});

// Keeps the backslash of the literal backslash-n boundary: a bare `n` boundary would refuse this line (review round 1 finding).
test('dashed-home-boundary-gaps N-2 a dashed word after a plain n passes the check', () => {
  assertPassedLine(`run-home-${NAME}`);
});
