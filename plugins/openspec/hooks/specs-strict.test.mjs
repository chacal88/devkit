// node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs
// specs-strict: every canonical spec under openspec/specs/ passes `openspec validate --specs --strict`, so a change can use the strict run as a gate.
// Invariant: the strict validation of the canonical specs exits 0 and prints no warning (specs-strict-validation AC-1, AC-3).
// Layer: the canonical spec texts and the real `openspec` CLI on PATH (CI installs 2.0.0 before the suite). Suite: specs-strict, in a process of its own.
// It reads no document under docs/ (test-map-documents has nothing to map for it) and writes only temporary folders.
// delta-strict-canonical-length (T10 to T14) puts each requirement an open change modifies in place of its canonical one, in a temporary copy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

test('specs-strict-validation AC-3 the canonical specs pass openspec validate --specs --strict', () => {
  const run = spawnSync('openspec', ['validate', '--specs', '--strict', '--no-interactive'], { cwd: REPO, env: process.env, encoding: 'utf8' });
  assert.equal(run.error, undefined, `openspec could not run: ${run.error?.message}`);
  const output = `${run.stdout}${run.stderr}`;
  assert.equal(run.status, 0, `openspec validate --specs --strict exited ${run.status}:\n${output}`);
  assert.ok(!output.includes('[WARNING]'), `openspec validate --specs --strict printed a warning:\n${output}`);
});

// The `### Requirement:` blocks under the `## <heading>` section, with the lines each spans. A block ends before the next
// requirement, the next `## ` line or the end of the text; a fenced line is never a heading, and an open fence runs to the end.
function requirementBlocks(text, heading) {
  const lines = text.split('\n');
  const blocks = [];
  let fenced = false;
  let inSection = false;
  let open = null;
  const close = (end) => {
    if (open) blocks.push({ name: open.name, block: lines.slice(open.start, end).join('\n'), start: open.start, end });
    open = null;
  };
  lines.forEach((line, i) => {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (fenced) return;
    if (line.startsWith('## ')) {
      close(i);
      inSection = line.slice(3).trim() === heading;
    } else if (inSection && line.startsWith('### Requirement:')) {
      close(i);
      open = { name: line.slice('### Requirement:'.length).replace(/\s+/g, ' ').trim(), start: i };
    }
  });
  close(lines.length);
  return blocks;
}

const modifiedBlocks = (text) => requirementBlocks(text, 'MODIFIED Requirements').map(({ name, block }) => ({ name, block }));

// The `FROM:`/`TO:` pairs of the `## RENAMED Requirements` section, read as openspec reads them: a TO pairs with the FROM
// before it in the same section, and a fenced line is never read.
function renamedPairs(text) {
  const pairs = [];
  let fenced = false;
  let inSection = false;
  let from = null;
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (fenced) continue;
    if (line.startsWith('## ')) {
      inSection = line.slice(3).trim() === 'RENAMED Requirements';
      from = null;
    }
    const match = inSection ? /^\s*[-*+]?\s*(FROM|TO):\s*`?###\s*Requirement:\s*(.+?)`?\s*$/.exec(line) : null;
    if (!match) continue;
    const name = match[2].replace(/\s+/g, ' ').trim();
    if (match[1] === 'FROM') from = name;
    else if (from !== null) {
      pairs.push({ from, to: name });
      from = null;
    }
  }
  return pairs;
}

// Puts `block` where the canonical spec holds the requirement `name`, and says whether it holds it.
function replaceRequirement(canonical, name, block) {
  const text = readFileSync(canonical, 'utf8');
  const target = requirementBlocks(text, 'Requirements').find((candidate) => candidate.name === name);
  if (!target) return false;
  const lines = text.split('\n');
  const next = block(lines.slice(target.start, target.end));
  lines.splice(target.start, target.end - target.start, ...next);
  writeFileSync(canonical, lines.join('\n'));
  return true;
}

// A copy of the repo's config and canonical specs with the change's renames applied and then its modified requirements put
// in place. A capability or a name the canonical lacks is left out: `openspec validate --strict` of the change only notes
// such a name, and the archive is what refuses it.
function appliedRoot(repo, changeDir) {
  const root = tmpFolder('devkit-applied-');
  mkdirSync(join(root, 'openspec'));
  cpSync(join(repo, 'openspec', 'config.yaml'), join(root, 'openspec', 'config.yaml'));
  cpSync(join(repo, 'openspec', 'specs'), join(root, 'openspec', 'specs'), { recursive: true });
  const applied = [];
  const deltas = join(changeDir, 'specs');
  for (const capability of existsSync(deltas) ? readdirSync(deltas).sort() : []) {
    const delta = join(deltas, capability, 'spec.md');
    const canonical = join(root, 'openspec', 'specs', capability, 'spec.md');
    if (!existsSync(delta) || !existsSync(canonical)) continue;
    const text = readFileSync(delta, 'utf8');
    for (const { from, to } of renamedPairs(text)) {
      replaceRequirement(canonical, from, ([, ...body]) => [`### Requirement: ${to}`, ...body]);
    }
    for (const { name, block } of modifiedBlocks(text)) {
      if (replaceRequirement(canonical, name, () => block.split('\n'))) applied.push(`${capability}: ${name}`);
    }
  }
  return { root, applied };
}

function strictRun(cwd) {
  const run = spawnSync('openspec', ['validate', '--specs', '--strict', '--no-interactive'], { cwd, env: process.env, encoding: 'utf8' });
  assert.equal(run.error, undefined, `openspec could not run: ${run.error?.message}`);
  return { status: run.status, output: `${run.stdout}${run.stderr}` };
}

const requirement = (length) => {
  const lead = 'The system SHALL keep ';
  return `### Requirement: Demo behaves\n${lead}${'a'.repeat(length - lead.length - 1)}.\n\n#### Scenario: It works\n- **WHEN** the demo runs\n- **THEN** it behaves\n`;
};

function writeFiles(root, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}

// A project with one canonical capability `demo` and a change `x` whose delta spec is `delta` (no specs/ folder without one).
function fixture(delta) {
  const root = tmpFolder('devkit-strict-fixture-');
  mkdirSync(join(root, 'openspec'));
  cpSync(join(REPO, 'openspec', 'config.yaml'), join(root, 'openspec', 'config.yaml'));
  cpSync(join(REPO, 'openspec', 'schemas'), join(root, 'openspec', 'schemas'), { recursive: true });
  writeFiles(root, {
    'openspec/specs/demo/spec.md': `# demo Specification\n\n## Purpose\n${'p'.repeat(59)}.\n\n## Requirements\n${requirement(200)}`,
    'openspec/changes/x/.openspec.yaml': 'schema: devkit-lite\n',
    ...(delta === undefined ? {} : { 'openspec/changes/x/specs/demo/spec.md': delta }),
  });
  return { root, change: join(root, 'openspec', 'changes', 'x') };
}

const modifying = (length) => `## MODIFIED Requirements\n\n${requirement(length)}`;

const renaming = (from, length) => `## RENAMED Requirements\n\n- FROM: \`### Requirement: ${from}\`\n- TO: \`### Requirement: Demo acts\`\n\n## MODIFIED Requirements\n\n${requirement(length).replace('Demo behaves', 'Demo acts')}`;

// Invariant: each requirement an open change modifies keeps the canonical specs strict-valid once in place. Layer: the change
// deltas and canonical specs on disk and the real `openspec` CLI. Suite: specs-strict.
test('delta-strict-canonical-length AC-5 a modified requirement over the strict length limit fails once applied, though the change\'s own strict validation passes', () => {
  const { root, change } = fixture(modifying(700));
  const own = spawnSync('openspec', ['validate', 'x', '--type', 'change', '--strict', '--no-interactive'], { cwd: root, env: process.env, encoding: 'utf8' });
  assert.equal(own.status, 0, `openspec validate x --strict exited ${own.status}:\n${own.stdout}${own.stderr}`);
  const { status, output } = strictRun(appliedRoot(root, change).root);
  assert.ok(status !== 0 || output.includes('[WARNING]'), `the applied spec passed:\n${output}`);
  assert.ok(output.includes('Requirement text is very long'), output);
});

test('delta-strict-canonical-length AC-5 a requirement renamed and modified past the strict length limit fails once applied, though the change\'s own strict validation passes', () => {
  const { root, change } = fixture(renaming('Demo behaves', 700));
  const own = spawnSync('openspec', ['validate', 'x', '--type', 'change', '--strict', '--no-interactive'], { cwd: root, env: process.env, encoding: 'utf8' });
  assert.equal(own.status, 0, `openspec validate x --strict exited ${own.status}:\n${own.stdout}${own.stderr}`);
  const { root: copy, applied } = appliedRoot(root, change);
  assert.deepEqual(applied, ['demo: Demo acts']);
  const { output } = strictRun(copy);
  assert.ok(output.includes('Requirement text is very long'), output);
});

test('delta-strict-canonical-length AC-5 a modified requirement within the limit passes once applied', () => {
  const { root, change } = fixture(modifying(300));
  const { root: copy, applied } = appliedRoot(root, change);
  assert.deepEqual(applied, ['demo: Demo behaves']);
  const { status, output } = strictRun(copy);
  assert.equal(status, 0, output);
  assert.ok(!output.includes('[WARNING]'), output);
});

test('delta-strict-canonical-length AC-5 a delta with nothing modified, a rename of a name the canonical lacks, or no specs folder, applies nothing', () => {
  for (const delta of [`## ADDED Requirements\n\n${requirement(700)}`, renaming('Nobody', 700), undefined]) {
    const { root, change } = fixture(delta);
    const { root: copy, applied } = appliedRoot(root, change);
    assert.deepEqual(applied, []);
    const spec = join('openspec', 'specs', 'demo', 'spec.md');
    assert.deepEqual(readFileSync(join(copy, spec)), readFileSync(join(root, spec)));
  }
});

test('delta-strict-canonical-length AC-5 modifiedBlocks reads the edges: no MODIFIED heading, a header with extra spaces, a fence that never closes', () => {
  assert.deepEqual(modifiedBlocks('## ADDED Requirements\n\n### Requirement: A\ntext\n'), []);
  assert.deepEqual(
    modifiedBlocks('## MODIFIED Requirements\n### Requirement:   Two   words  \ntext\n## REMOVED Requirements\n### Requirement: B\n'),
    [{ name: 'Two words', block: '### Requirement:   Two   words  \ntext' }],
  );
  const closed = '### Requirement: A\n```\n## not a heading\n### Requirement: not one\n```';
  assert.deepEqual(modifiedBlocks(`## MODIFIED Requirements\n${closed}\n### Requirement: B`), [
    { name: 'A', block: closed },
    { name: 'B', block: '### Requirement: B' },
  ]);
  const unclosed = '### Requirement: A\n```\n## not a heading\n### Requirement: not one';
  assert.deepEqual(modifiedBlocks(`## MODIFIED Requirements\n${unclosed}`), [{ name: 'A', block: unclosed }]);
});

test('delta-strict-canonical-length AC-5 renamedPairs reads a TO only with a FROM before it in the RENAMED section, outside fences', () => {
  const pair = (from, to) => `FROM: ### Requirement: ${from}\nTO: ### Requirement: ${to}\n`;
  assert.deepEqual(renamedPairs(`## ADDED Requirements\n${pair('A', 'B')}`), []);
  assert.deepEqual(renamedPairs(`## RENAMED Requirements\n- FROM: \`### Requirement:  Two   words \`\n- TO: \`### Requirement: B\`\n`), [{ from: 'Two words', to: 'B' }]);
  assert.deepEqual(renamedPairs(`## RENAMED Requirements\n\`\`\`\n${pair('A', 'B')}\`\`\`\n${pair('C', 'D')}`), [{ from: 'C', to: 'D' }]);
  assert.deepEqual(renamedPairs('## RENAMED Requirements\nTO: ### Requirement: B\nFROM: ### Requirement: A\n## RENAMED Requirements\nTO: ### Requirement: C\n'), []);
});

test('delta-strict-canonical-length AC-5 every open change\'s modified requirements pass openspec validate --specs --strict once applied', () => {
  const changes = join(REPO, 'openspec', 'changes');
  for (const id of readdirSync(changes).sort()) {
    if (id === 'archive' || !existsSync(join(changes, id, 'specs'))) continue;
    const { root, applied } = appliedRoot(REPO, join(changes, id));
    if (applied.length === 0) continue;
    const { status, output } = strictRun(root);
    const message = `change ${id}, applied ${applied.join('; ')}:\n${output}`;
    assert.equal(status, 0, message);
    assert.ok(!output.includes('[WARNING]'), message);
  }
});
