// node --test plugins/compozy/kit/scripts/gen-agents.test.mjs
//
// Pins compozy-driver D-8 (AC-7): `gen-agents.mjs` renders one CompozyOS agent per role of `PACKS`
// from the Claude agent file of that role, and `--check` says when a source and its agent differ.
// The tests that change files work on a copy of `plugins/` made by `tmpFolder` of test-tmp.mjs.
// kit-manifest-stale-digest pins the second part of --check: this repository's .compozy/ against its manifest and the templates;
// those tests work on a copy of plugins/ and .compozy/.
// kit-manifest-agent-digests-2 pins the write mode's refresh of the installed agents and their digests, on the same copy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpFolder } from '../../skills/test-tmp.mjs';
import { renderAgent } from './gen-agents.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const REPO = join(here, '..', '..', '..', '..');
const GEN = join(here, 'gen-agents.mjs');
const AGENTS_AT = ['plugins', 'compozy', 'kit', 'templates', 'agents'];
const SOURCE_DIR = { 'devkit-core': 'core', 'devkit-openspec': 'openspec' };

const { PACKS } = await import(pathToFileURL(join(REPO, 'plugins', 'openspec', 'hooks', 'change-loop.mjs')).href);
const ROLES = Object.keys(PACKS).sort();
const REVIEW_ICON = ['code-quality-reviewer', 'test-coverage-reviewer', 'architecture-reviewer', 'security-reviewer', 'spec-reviewer',
  'adr-reviewer', 'finding-verifier', 'plan-reality-auditor', 'plan-readiness-reviewer', 'openspec-validator'];

const sourcePath = (root, role) => join(root, 'plugins', SOURCE_DIR[PACKS[role]], 'agents', `${role}.md`);
const agentPath = (root, role) => join(root, ...AGENTS_AT, role, 'AGENT.md');
const read = (p) => readFileSync(p, 'utf8');
const frontmatterOf = (text) => text.split('\n').slice(1, text.split('\n').indexOf('---', 1));
// CompozyOS (0.6.2) refuses an agent whose description holds more than 280 characters.
const LIMIT = 280;
const chars = (text) => Array.from(text).length;
// The value of a `description:` frontmatter line, read as the YAML scalar it is (plain, or double-quoted as JSON is).
const descriptionValue = (line) => {
  const raw = line.slice('description:'.length).trim();
  return raw.startsWith('"') ? JSON.parse(raw) : raw;
};
const descriptionOf = (text) => descriptionValue(frontmatterOf(text).find((l) => l.startsWith('description:')));
const bodyOf = (text) => text.slice(text.indexOf('\n---', 3) + 4).replace(/^\n+/, '');

function run(args, cwd = REPO) {
  const r = spawnSync('node', [GEN, ...args], { cwd, encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

// A copy of plugins/ in a folder removed with the test, and the generator run against it.
function copyOfPlugins() {
  const root = tmpFolder('devkit-gen-agents-');
  cpSync(join(REPO, 'plugins'), join(root, 'plugins'), { recursive: true, filter: (src) => !src.endsWith('.test.mjs') && !src.includes('node_modules') });
  const gen = join(root, 'plugins', 'compozy', 'kit', 'scripts', 'gen-agents.mjs');
  return { root, gen: (...args) => { const r = spawnSync('node', [gen, ...args], { encoding: 'utf8' }); return { code: r.status, out: r.stdout, err: r.stderr }; } };
}

// A copy of plugins/ and of this repository's .compozy/, and the generator run against it. The copy starts
// consistent whatever the repository's own state: every installed agent is the copy's template and every
// digest the manifest lists is that file's digest, so a test that compares a whole output sees only its own case
// and does not break when another change leaves the real .compozy/ behind its templates.
function copyOfKit() {
  const { root, gen } = copyOfPlugins();
  cpSync(join(REPO, '.compozy'), join(root, '.compozy'), { recursive: true });
  for (const role of readdirSync(join(root, ...AGENTS_AT))) {
    cpSync(join(root, ...AGENTS_AT, role, 'AGENT.md'), join(root, '.compozy', 'agents', role, 'AGENT.md'));
  }
  const m = manifestOf(root);
  for (const file of Object.keys(m.files)) m.files[file] = digestOf(join(root, '.compozy', file));
  writeManifest(root, m);
  return { root, gen };
}
const digestOf = (path) => `sha256:${createHash('sha256').update(readFileSync(path)).digest('hex')}`;
const manifestOf = (root) => JSON.parse(read(join(root, '.compozy', 'kit-manifest.json')));
const writeManifest = (root, m) => writeFileSync(join(root, '.compozy', 'kit-manifest.json'), `${JSON.stringify(m, null, 2)}\n`);
// Every file under the copy's .compozy/ and templates/, with its digest, sorted.
function snapshotOf(root) {
  const lines = [];
  for (const dir of [join(root, '.compozy'), join(root, 'plugins', 'compozy', 'kit', 'templates')]) {
    if (!existsSync(dir)) continue;
    for (const e of readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (!e.isFile()) continue;
      const path = join(e.parentPath ?? e.path, e.name);
      lines.push(`${path.slice(root.length + 1)} ${digestOf(path)}`);
    }
  }
  return lines.sort();
}
// A fixture digest with the prefix the roadmap line recorded, never read from git history.
const STALE = `sha256:8f543499${'0'.repeat(56)}`;
const REPAIR = 'run: node plugins/compozy/kit/scripts/install-kit.mjs .';
const TEMPLATE_OF = (role) => `plugins/compozy/kit/templates/agents/${role}/AGENT.md`;
// The lines of snapshotOf that are under .compozy/.
const kitSnapshotOf = (root) => snapshotOf(root).filter((line) => line.startsWith('.compozy/'));
// Adds a line to the source of a role, as the AC-7 test does.
const editSource = (root, role) => {
  const src = sourcePath(root, role);
  writeFileSync(src, `${read(src).trimEnd()}\n\nOne more line the owner added to the source.\n`);
};
// The files of the kit installer's report on the copy, as { path, state } entries.
function installReport(root) {
  const r = spawnSync('node', ['plugins/compozy/kit/scripts/install-kit.mjs', '.', '--json'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return JSON.parse(r.stdout).files;
}
const W = '21 CompozyOS agents written\n';
const R1_OF = (role) => `.compozy/agents/${role}/AGENT.md: refreshed from its template, kit-manifest.json records its digest\n`;
const E1_OF = (role) => `.compozy/agents/${role}/AGENT.md: edited by the project, left in place with its kit-manifest.json digest; run node plugins/compozy/kit/scripts/install-kit.mjs . to see its difference\n`;
const installedOf = (root, role) => join(root, '.compozy', 'agents', role, 'AGENT.md');
const manifestPathOf = (root) => join(root, '.compozy', 'kit-manifest.json');

test('compozy-agents set: the agents are the keys of PACKS and no shell of the old kit', () => {
  assert.equal(ROLES.length, 21, 'PACKS holds 21 roles');
  const dirs = readdirSync(join(REPO, ...AGENTS_AT)).sort();
  assert.deepEqual(dirs, ROLES);
  for (const old of ['tech-lead', 'dev', 'qa', 'design']) assert.ok(!dirs.includes(old), `${old} left the kit`);
  for (const role of ROLES) assert.ok(existsSync(agentPath(REPO, role)), `${role} has an AGENT.md`);
});

test('compozy-agents frontmatter: every key the daemon reads, and the source body', () => {
  for (const role of ROLES) {
    const text = read(agentPath(REPO, role));
    const src = read(sourcePath(REPO, role));
    const fm = frontmatterOf(text);
    for (const key of ['name', 'display_name', 'description', 'provider', 'permissions', 'category_path', 'appearance']) {
      assert.ok(fm.some((l) => l.startsWith(`${key}:`)), `${role} has ${key}`);
    }
    assert.ok(fm.includes(`name: ${role}`), `${role} is named like its role`);
    assert.ok(fm.includes('provider: claude') && fm.includes('permissions: approve-all'), `${role} runs a Claude seat`);
    assert.ok(fm.includes('category_path: [Project, Devkit]'), `${role} is filed under Devkit`);
    assert.ok(fm.includes('  color: "#5B5BD6"'), `${role} has the kit's color`);
    const want = descriptionValue(frontmatterOf(src).find((l) => l.startsWith('description:')));
    const got = descriptionOf(text);
    assert.ok(chars(got) <= LIMIT, `${role} has a description of at most ${LIMIT} characters`);
    assert.ok(want.startsWith(got.replace(/…$/, '')), `${role}'s description is the start of the source's`);
    if (chars(want) <= LIMIT) assert.equal(got, want, `${role} keeps a short description whole`);
    assert.ok(text.includes(bodyOf(src).trimEnd()), `${role} holds the source body unchanged`);
    assert.match(text, /## The role's instructions/, `${role} names where the instructions start`);
    assert.match(text, /<!-- Generated by [^\n]*gen-agents\.mjs from plugins\/[a-z]+\/agents\/[\w-]+\.md/, `${role} names its source`);
  }
  const display = frontmatterOf(read(agentPath(REPO, 'plan-readiness-reviewer'))).find((l) => l.startsWith('display_name:'));
  assert.equal(display, 'display_name: Plan Readiness Reviewer');
});

test('compozy-agents icon: shield-check for the checking roles, list-checks for the other eleven', () => {
  const icon = (role) => frontmatterOf(read(agentPath(REPO, role))).find((l) => l.startsWith('  icon:'));
  assert.equal(REVIEW_ICON.length, 10);
  for (const role of REVIEW_ICON) assert.equal(icon(role), '  icon: shield-check', role);
  const rest = ROLES.filter((r) => !REVIEW_ICON.includes(r));
  assert.equal(rest.length, 11);
  for (const role of rest) assert.equal(icon(role), '  icon: list-checks', role);
  for (const role of ['screen-designer', 'adr-author', 'test-runner', 'e2e-tester', 'requirements-triage']) assert.ok(rest.includes(role), `${role} takes list-checks`);
});

test('compozy-agents seat: every agent hands its work to the Claude agent and maps the outcome words', () => {
  for (const role of ROLES) {
    const text = read(agentPath(REPO, role));
    assert.match(text, new RegExp(`Claude agent \`${PACKS[role]}:${role}\``), `${role} names the Claude agent it hands work to`);
    assert.match(text, /Agent tool/, `${role} hands work with the Agent tool`);
    assert.match(text, /`Read only:`/, `${role} runs a Read only prompt itself`);
  }
  const seat = read(agentPath(REPO, 'tdd-implementer'));
  assert.match(seat, /`Outcome: failure` returns `failure`/, 'a failure outcome returns failure');
  const done = seat.split('\n').find((l) => /returns `done`/.test(l));
  assert.ok(done, 'one line names the outcome words that return done');
  for (const word of ['success', 'planned', 'escalated', 'shipped', 'refused', 'verified', 'defect-found', 'green', 'red', 'proposed <n>', 'none-needed', 'drawn']) {
    assert.ok(done.includes(`\`${word}\``), `the outcome word ${word} returns done`);
  }
  assert.match(seat, /no Outcome line returns `failure`/, 'a report with no Outcome line returns failure');
});

test('compozy-driver-gaps AC-4 seat: every agent holds the Model: line bullet and the no-outcome bullet before the Outcome bullets', () => {
  for (const role of ROLES) {
    const text = read(agentPath(REPO, role));
    const model = text.indexOf('- When the prompt has a line `Model: <name>`, set the Agent call\'s `model` to that name and leave that line out of the brief you hand on.');
    const shape = text.indexOf('- A node whose shape has no `outcome` field (the grill\'s triage) takes the agent\'s report in the shape it names; the Outcome rules below are for an `outcome` field only.');
    const outcome = text.indexOf('- `Outcome: failure` returns `failure`.');
    assert.ok(model > 0 && shape > model && outcome > shape, `${role}: the two bullets come in order, before the Outcome bullets`);
  }
});

test('compozy-driver-gaps AC-4 seat: no generated agent file has a model: key', () => {
  for (const role of ROLES) assert.ok(!frontmatterOf(read(agentPath(REPO, role))).some((l) => /^\s*model:/.test(l)), `${role} has no model: key`);
});

test('compozy-agents check: the repository is up to date', () => {
  const r = run(['--check']);
  assert.equal(r.code, 0, r.out + r.err);
});

test('compozy-agents check: a changed source line makes it exit 1 naming that role, and generating again makes it 0 (AC-7)', () => {
  const { root, gen } = copyOfPlugins();
  assert.equal(gen('--check').code, 0, 'the copy starts up to date');
  const src = sourcePath(root, 'spec-reviewer');
  writeFileSync(src, `${read(src).trimEnd()}\n\nOne more line the owner added to the source.\n`);
  const stale = gen('--check');
  assert.equal(stale.code, 1);
  assert.match(stale.out + stale.err, /spec-reviewer/);
  assert.doesNotMatch(stale.out + stale.err, /code-quality-reviewer/, 'only the changed role is named');
  const before = read(agentPath(root, 'spec-reviewer'));
  assert.equal(gen('--check').code, 1, '--check wrote nothing');
  assert.equal(read(agentPath(root, 'spec-reviewer')), before);
  assert.equal(gen().code, 0);
  assert.match(read(agentPath(root, 'spec-reviewer')), /One more line the owner added to the source\./);
  assert.equal(gen('--check').code, 0);
});

test('compozy-agents check: --root reads another repository', () => {
  const { root } = copyOfPlugins();
  const r = run(['--check', '--root', root]);
  assert.equal(r.code, 0, r.out + r.err);
  writeFileSync(sourcePath(root, 'adr-author'), `${read(sourcePath(root, 'adr-author'))}\nchanged\n`);
  const stale = run(['--check', '--root', root]);
  assert.equal(stale.code, 1);
  assert.match(stale.out, /adr-author/);
});

test('compozy-agents check: a missing agent and an extra agent each exit 1 naming the role', () => {
  const { root, gen } = copyOfPlugins();
  rmSync(join(root, ...AGENTS_AT, 'test-runner'), { recursive: true });
  const missing = gen('--check');
  assert.equal(missing.code, 1);
  assert.match(missing.out + missing.err, /test-runner/);
  assert.equal(gen().code, 0, 'generating writes the missing agent again');
  assert.ok(existsSync(agentPath(root, 'test-runner')));
  mkdirSync(join(root, ...AGENTS_AT, 'tech-lead'));
  writeFileSync(join(root, ...AGENTS_AT, 'tech-lead', 'AGENT.md'), '---\nname: tech-lead\n---\n');
  const extra = gen('--check');
  assert.equal(extra.code, 1);
  assert.match(extra.out + extra.err, /tech-lead/);
  assert.equal(gen().code, 0);
  assert.ok(!existsSync(join(root, ...AGENTS_AT, 'tech-lead')), 'generating removes an agent no role names');
  assert.equal(gen('--check').code, 0);
});

test('compozy-agents sources: each of the four unreadable sources exits 2 naming the file and writes nothing', () => {
  const cases = {
    'no opening line': (text) => text.replace(/^---\n/, ''),
    'no closing line': (text) => text.slice(0, text.indexOf('\n---', 3)),
    'empty': () => '',
    'no name': (text) => text.replace(/^name:.*\n/m, ''),
    'no description': (text) => text.replace(/^description:.*\n/m, ''),
  };
  for (const [label, damage] of Object.entries(cases)) {
    const { root, gen } = copyOfPlugins();
    const src = sourcePath(root, 'finding-verifier');
    const target = agentPath(root, 'finding-verifier');
    writeFileSync(src, damage(read(src)));
    rmSync(target);
    const r = gen();
    assert.equal(r.code, 2, `${label}: ${r.out}${r.err}`);
    assert.match(r.err, /finding-verifier\.md/, `${label}: names the file`);
    assert.ok(!existsSync(target), `${label}: writes nothing`);
    assert.equal(gen('--check').code, 2, `${label}: --check exits 2 too`);
  }
});

// A Claude agent file with the given description line value and a one-line body.
const sourceWith = (description, body = 'Do the work.') => `---\nname: probe\ndescription: ${description}\ntools: Read\n---\n\n${body}\n`;
const renderedDescription = (description) => descriptionOf(renderAgent('probe', 'devkit-core', sourceWith(description)));
// Words of 5 letters and a space, as many as make `n` characters with a final period.
const sentenceOf = (n) => `${'word '.repeat(Math.ceil(n / 5)).slice(0, n - 1).trimEnd().padEnd(n - 1, 'x')}.`;

test('compozy-agents description: one of 100 characters stays whole', () => {
  const text = sentenceOf(100);
  assert.equal(chars(text), 100);
  assert.equal(renderedDescription(text), text);
});

test('compozy-agents description: one of exactly 280 characters stays whole', () => {
  const text = `${sentenceOf(100)} ${sentenceOf(179)}`;
  assert.equal(chars(text), LIMIT);
  assert.equal(renderedDescription(text), text);
});

test('compozy-agents description: 281 characters in two sentences keep the first sentence only', () => {
  const first = sentenceOf(100);
  const text = `${first} ${sentenceOf(180)}`;
  assert.equal(chars(text), LIMIT + 1);
  assert.equal(renderedDescription(text), first);
});

test('compozy-agents description: whole sentences are kept while they fit, the first that does not fit is dropped with the rest', () => {
  const [a, b, c] = [sentenceOf(120), sentenceOf(100), sentenceOf(90)];
  assert.equal(renderedDescription(`${a} ${b} ${c}`), `${a} ${b}`);
});

test('compozy-agents description: one 400-character sentence is cut at a word boundary and ends with an ellipsis', () => {
  const text = sentenceOf(400);
  assert.equal(chars(text), 400);
  const got = renderedDescription(text);
  assert.ok(chars(got) <= LIMIT, `${chars(got)} characters`);
  assert.ok(got.endsWith('…'));
  const kept = got.slice(0, -1);
  assert.ok(text.startsWith(kept), 'the cut text is the start of the source');
  assert.ok(text[kept.length] === ' ', 'the cut falls on a word boundary');
  assert.ok(!/\s$/.test(kept), 'no space before the ellipsis');
  assert.ok(chars(got) >= LIMIT - 5, 'it keeps as many whole words as fit');
});

test('compozy-agents description: a first sentence of 279 characters and a space after it takes the cut, never an ellipsis past the limit', () => {
  const text = `${sentenceOf(279)} ${sentenceOf(50)}`;
  assert.equal(renderedDescription(text), sentenceOf(279));
  const long = `${sentenceOf(281)} ${sentenceOf(50)}`;
  const got = renderedDescription(long);
  assert.ok(chars(got) <= LIMIT && got.endsWith('…'));
});

test('compozy-agents description: a word longer than the limit is cut at the limit with an ellipsis', () => {
  const got = renderedDescription('x'.repeat(400));
  assert.equal(chars(got), LIMIT);
  assert.equal(got, `${'x'.repeat(LIMIT - 1)}…`);
});

test('compozy-agents description: characters are counted, not bytes, and a dash and backticks survive', () => {
  const text = `Plans — and \`reviews\` them — with care ${'éééé '.repeat(80).trimEnd()}. Second sentence.`;
  const got = renderedDescription(text);
  assert.ok(chars(got) <= LIMIT, `${chars(got)} characters`);
  assert.ok(Buffer.byteLength(got) > LIMIT, 'the test text holds more bytes than characters');
  assert.ok(got.startsWith('Plans — and `reviews` them — with care '));
  assert.ok(got.endsWith('…'));
  const short = 'Plans — and `reviews` them. Then — `ships` them.';
  assert.equal(renderedDescription(short), short);
});

test('compozy-agents description: a quoted source is read as its value, and a value with a colon or a hash is written quoted', () => {
  const quoted = 'Reviews "the design": not its style # a note. Second sentence follows here.';
  const text = renderAgent('probe', 'devkit-core', sourceWith(JSON.stringify(quoted)));
  assert.equal(descriptionOf(text), quoted);
  assert.match(frontmatterOf(text).find((l) => l.startsWith('description:')), /^description: "/);
  const colon = descriptionOf(renderAgent('probe', 'devkit-core', sourceWith('Use it when: a plan is ready.')));
  assert.equal(colon, 'Use it when: a plan is ready.');
  const special = renderAgent('probe', 'devkit-core', sourceWith("'`Plan` first, don''t skip it'"));
  assert.equal(descriptionOf(special), "`Plan` first, don't skip it");
  assert.match(frontmatterOf(special).find((l) => l.startsWith('description:')), /^description: "/, 'a leading backtick is quoted');
});

test('compozy-agents description: a block scalar in a source is refused naming the file', () => {
  assert.throws(() => renderAgent('probe', 'devkit-core', sourceWith('>'), 'plugins/core/agents/probe.md'), /plugins\/core\/agents\/probe\.md/);
});

test('compozy-agents description: the instructions body and the header comment', () => {
  const body = 'Line one.\n\n- keep this: exactly\n- and this # too\n';
  const text = renderAgent('probe', 'devkit-core', sourceWith(`${sentenceOf(200)} ${sentenceOf(200)}`, body));
  assert.ok(text.endsWith(`${body.trimEnd()}\n`), 'the body is the exact source text');
  assert.match(text, /<!-- Generated by [^\n]*gen-agents\.mjs from plugins\/core\/agents\/probe\.md[^\n]*description[^\n]*shortened to[^\n]*280-character limit[^\n]*-->/);
});

test('compozy-agents check: an agent holding the full long description exits 1 naming the role, generating fixes it', () => {
  const { root, gen } = copyOfPlugins();
  const role = 'spec-reviewer';
  const full = frontmatterOf(read(sourcePath(root, role))).find((l) => l.startsWith('description:'));
  assert.ok(chars(descriptionValue(full)) > LIMIT, 'the source is longer than the limit');
  const target = agentPath(root, role);
  const short = frontmatterOf(read(target)).find((l) => l.startsWith('description:'));
  writeFileSync(target, read(target).replace(short, full));
  const stale = gen('--check');
  assert.equal(stale.code, 1);
  assert.match(stale.out, /spec-reviewer/);
  assert.doesNotMatch(stale.out, /code-quality-reviewer/);
  assert.equal(gen().code, 0);
  assert.ok(chars(descriptionOf(read(target))) <= LIMIT);
  assert.equal(gen('--check').code, 0);
});

test('compozy-agents check: changing the first words of a source description exits 1 until generating again (AC-7)', () => {
  const { root, gen } = copyOfPlugins();
  const role = 'code-quality-reviewer';
  const src = sourcePath(root, role);
  const line = frontmatterOf(read(src)).find((l) => l.startsWith('description:'));
  assert.ok(/^description: "?Reviews /.test(line), 'the source description starts with Reviews');
  writeFileSync(src, read(src).replace(line, line.replace(/Reviews /, 'Examines ')));
  const stale = gen('--check');
  assert.equal(stale.code, 1);
  assert.match(stale.out, /code-quality-reviewer/);
  assert.equal(gen().code, 0);
  assert.match(descriptionOf(read(agentPath(root, role))), /^Examines /);
  assert.equal(gen('--check').code, 0);
});

test('compozy-agents limit: every generated agent file of the kit holds a description of at most 280 characters (the CompozyOS rule)', () => {
  for (const role of ROLES) {
    const got = descriptionOf(read(agentPath(REPO, role)));
    assert.ok(chars(got) > 0, `${role} has a description`);
    assert.ok(chars(got) <= LIMIT, `${role}: ${chars(got)} characters`);
  }
});

test('kit-manifest-stale-digest AC-1 a stale digest exits 1 naming the file, both digests and the installer, and writes nothing', () => {
  const { root, gen } = copyOfKit();
  const m = manifestOf(root);
  m.files['agents/commit-and-pr/AGENT.md'] = STALE;
  writeManifest(root, m);
  const before = snapshotOf(root);
  const r = gen('--check');
  assert.equal(r.code, 1, r.out + r.err);
  const actual = digestOf(join(root, '.compozy', 'agents', 'commit-and-pr', 'AGENT.md'));
  assert.ok(r.out.split('\n').includes(`.compozy/agents/commit-and-pr/AGENT.md: kit-manifest.json records ${STALE}, the file is ${actual}`), r.out);
  assert.ok(r.err.split('\n').includes(REPAIR), r.err);
  assert.doesNotMatch(r.err, /gen-agents\.mjs/);
  assert.deepEqual(snapshotOf(root), before);
});

test('kit-manifest-stale-digest AC-1 a file the manifest lists that is missing exits 1 naming it', () => {
  const { root, gen } = copyOfKit();
  const recorded = manifestOf(root).files['loops/devkit-train/loop.yaml'];
  rmSync(join(root, '.compozy', 'loops', 'devkit-train', 'loop.yaml'));
  const before = snapshotOf(root);
  const r = gen('--check');
  assert.equal(r.code, 1, r.out + r.err);
  assert.ok(r.out.split('\n').includes(`.compozy/loops/devkit-train/loop.yaml: missing, kit-manifest.json records ${recorded}`), r.out);
  assert.ok(r.err.split('\n').includes(REPAIR), r.err);
  assert.deepEqual(snapshotOf(root), before);
});

test('kit-manifest-stale-digest AC-2 an installed agent that differs from its template exits 1 naming the role and the installer', () => {
  const { root, gen } = copyOfKit();
  const installed = join(root, '.compozy', 'agents', 'spec-reviewer', 'AGENT.md');
  writeFileSync(installed, `${read(installed)}One line edited in the installed copy.\n`);
  const m = manifestOf(root);
  m.files['agents/spec-reviewer/AGENT.md'] = digestOf(installed);
  writeManifest(root, m);
  const before = snapshotOf(root);
  const r = gen('--check');
  assert.equal(r.code, 1, r.out + r.err);
  assert.equal(r.out, `.compozy/agents/spec-reviewer/AGENT.md: the installed agent spec-reviewer differs from its template ${TEMPLATE_OF('spec-reviewer')}\n`);
  assert.ok(r.err.split('\n').includes(REPAIR), r.err);
  assert.deepEqual(snapshotOf(root), before);
});

test('kit-manifest-stale-digest AC-2 a template with no installed agent exits 1 naming the role', () => {
  const { root, gen } = copyOfKit();
  rmSync(join(root, '.compozy', 'agents', 'test-runner'), { recursive: true });
  const r = gen('--check');
  assert.equal(r.code, 1, r.out + r.err);
  assert.ok(r.out.split('\n').includes(`.compozy/agents/test-runner/AGENT.md: the installed agent test-runner is missing, its template is ${TEMPLATE_OF('test-runner')}`), r.out);
  assert.ok(r.err.split('\n').includes(REPAIR), r.err);
});

test('kit-manifest-stale-digest AC-2 an installed agent with no manifest entry exits 1 naming the role', () => {
  const { root, gen } = copyOfKit();
  const m = manifestOf(root);
  delete m.files['agents/adr-author/AGENT.md'];
  writeManifest(root, m);
  const r = gen('--check');
  assert.equal(r.code, 1, r.out + r.err);
  assert.equal(r.out, '.compozy/agents/adr-author/AGENT.md: kit-manifest.json has no entry for the agent adr-author\n');
  assert.ok(r.err.split('\n').includes(REPAIR), r.err);
});

test('kit-manifest-stale-digest AC-1 a missing or an unreadable manifest exits 1 naming it', () => {
  const missing = copyOfKit();
  rmSync(join(missing.root, '.compozy', 'kit-manifest.json'));
  const beforeMissing = snapshotOf(missing.root);
  const a = missing.gen('--check');
  assert.equal(a.code, 1, a.out + a.err);
  assert.ok(a.out.split('\n').includes('.compozy/kit-manifest.json: missing'), a.out);
  assert.ok(a.err.split('\n').includes(REPAIR), a.err);
  assert.deepEqual(snapshotOf(missing.root), beforeMissing);
  const unreadable = copyOfKit();
  writeFileSync(join(unreadable.root, '.compozy', 'kit-manifest.json'), '{');
  const beforeUnreadable = snapshotOf(unreadable.root);
  const b = unreadable.gen('--check');
  assert.equal(b.code, 1, b.out + b.err);
  assert.ok(b.out.split('\n').some((l) => l.startsWith('.compozy/kit-manifest.json: cannot be read (')), b.out);
  assert.ok(b.err.split('\n').includes(REPAIR), b.err);
  assert.deepEqual(snapshotOf(unreadable.root), beforeUnreadable);
});

test('kit-manifest-stale-digest AC-4 a root with no .compozy/ passes as before and gets none', () => {
  const { root, gen } = copyOfPlugins();
  const own = gen('--check');
  assert.equal(own.code, 0, own.out + own.err);
  assert.equal(own.out, '21 CompozyOS agents are up to date\n');
  const other = run(['--check', '--root', root]);
  assert.equal(other.code, 0, other.out + other.err);
  assert.equal(other.out, '21 CompozyOS agents are up to date\n');
  assert.ok(!existsSync(join(root, '.compozy')), 'no .compozy/ was written');
});

test('kit-manifest-stale-digest AC-1 the named repair repairs a stale digest and an outdated agent', () => {
  const install = (root) => spawnSync('node', ['plugins/compozy/kit/scripts/install-kit.mjs', '.'], { cwd: root, encoding: 'utf8' });
  const stale = copyOfKit();
  const m = manifestOf(stale.root);
  m.files['agents/commit-and-pr/AGENT.md'] = STALE;
  writeManifest(stale.root, m);
  assert.equal(stale.gen('--check').code, 1, 'case a: the stale digest is refused');
  const ia = install(stale.root);
  assert.equal(ia.status, 0, ia.stdout + ia.stderr);
  const ra = stale.gen('--check');
  assert.equal(ra.code, 0, `case a: ${ra.out}${ra.err}`);
  const edited = copyOfKit();
  const installed = join(edited.root, '.compozy', 'agents', 'spec-reviewer', 'AGENT.md');
  writeFileSync(installed, `${read(installed)}One line edited in the installed copy.\n`);
  const mb = manifestOf(edited.root);
  mb.files['agents/spec-reviewer/AGENT.md'] = digestOf(installed);
  writeManifest(edited.root, mb);
  assert.equal(edited.gen('--check').code, 1, 'case b: the outdated agent is refused');
  const ib = install(edited.root);
  assert.equal(ib.status, 0, ib.stdout + ib.stderr);
  const rb = edited.gen('--check');
  assert.equal(rb.code, 0, `case b: ${rb.out}${rb.err}`);
});

test('kit-manifest-stale-digest AC-3 this repository passes and says its installed kit matches', () => {
  const r = run(['--check']);
  assert.equal(r.code, 0, r.out + r.err);
  assert.match(r.out, /^21 CompozyOS agents are up to date\n\.compozy\/: \d+ files match kit-manifest\.json and 21 agents match their templates\n$/);
});

test('kit-manifest-agent-digests-2 AC-1 an unedited installed agent is refreshed with its digest after its source changes', () => {
  const { root, gen } = copyOfKit();
  const before = manifestOf(root);
  editSource(root, 'spec-reviewer');
  const r = gen();
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(r.out, W + R1_OF('spec-reviewer'));
  const copy = installedOf(root, 'spec-reviewer');
  assert.equal(read(copy), read(agentPath(root, 'spec-reviewer')), 'the installed copy equals the new template');
  const key = 'agents/spec-reviewer/AGENT.md';
  const after = manifestOf(root);
  assert.equal(after.files[key], digestOf(copy));
  assert.notEqual(after.files[key], before.files[key]);
  for (const file of Object.keys(before.files)) if (file !== key) assert.equal(after.files[file], before.files[file], file);
  assert.deepEqual(Object.keys(after.files), Object.keys(before.files));
  assert.equal(after.version, before.version);
  assert.equal(after.pack, before.pack);
  assert.deepEqual(after.inputs, before.inputs);
  const sorted = Object.fromEntries(Object.keys(after.files).sort().map((k) => [k, after.files[k]]));
  assert.deepEqual(Object.keys(after.files), Object.keys(sorted), 'the keys of files are sorted');
  assert.equal(read(manifestPathOf(root)), `${JSON.stringify({ ...after, files: sorted }, null, 2)}\n`);
  const check = gen('--check');
  assert.equal(check.code, 0, check.out + check.err);
  const report = installReport(root);
  assert.deepEqual(report.filter((f) => f.path.startsWith('.compozy/agents/') && f.state === 'edited'), []);
  assert.equal(report.find((f) => f.path === '.compozy/agents/spec-reviewer/AGENT.md').state, 'same');
});

test('kit-manifest-agent-digests-2 AC-1 an installed agent copied by hand gets its template\'s digest', () => {
  const { root, gen } = copyOfKit();
  const m = manifestOf(root);
  m.files['agents/commit-and-pr/AGENT.md'] = STALE;
  writeManifest(root, m);
  const copy = installedOf(root, 'commit-and-pr');
  const bytes = readFileSync(copy);
  const r = gen();
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(r.out, W + R1_OF('commit-and-pr'));
  assert.equal(manifestOf(root).files['agents/commit-and-pr/AGENT.md'], digestOf(copy));
  assert.ok(readFileSync(copy).equals(bytes), 'the copy is unchanged');
  const check = gen('--check');
  assert.equal(check.code, 0, check.out + check.err);
});

test('kit-manifest-agent-digests-2 AC-1 a missing installed agent is written from its template', () => {
  const { root, gen } = copyOfKit();
  rmSync(join(root, '.compozy', 'agents', 'test-runner'), { recursive: true });
  const r = gen();
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(r.out, W + R1_OF('test-runner'));
  const copy = installedOf(root, 'test-runner');
  assert.ok(existsSync(copy), 'the copy exists');
  assert.equal(read(copy), read(agentPath(root, 'test-runner')));
  assert.equal(manifestOf(root).files['agents/test-runner/AGENT.md'], digestOf(copy));
  const check = gen('--check');
  assert.equal(check.code, 0, check.out + check.err);
});

test('kit-manifest-agent-digests-2 AC-2 an installed agent the project edited is left with its digest and named', () => {
  const { root, gen } = copyOfKit();
  const copy = installedOf(root, 'spec-reviewer');
  writeFileSync(copy, `${read(copy)}One line the project added.\n`);
  editSource(root, 'spec-reviewer');
  const copyBytes = readFileSync(copy);
  const manifestBytes = readFileSync(manifestPathOf(root));
  const r = gen();
  assert.equal(r.code, 0, r.out + r.err);
  assert.equal(r.out, W + E1_OF('spec-reviewer'));
  assert.ok(readFileSync(copy).equals(copyBytes), 'the copy keeps its bytes');
  assert.ok(readFileSync(manifestPathOf(root)).equals(manifestBytes), 'the manifest keeps its bytes');
  assert.equal(installReport(root).find((f) => f.path === '.compozy/agents/spec-reviewer/AGENT.md').state, 'edited');
});

test('kit-manifest-agent-digests-2 AC-3 a root with no .compozy/, no manifest, an unreadable manifest or nothing to refresh is left as it is', () => {
  const a = copyOfPlugins();
  const ra = a.gen();
  assert.equal(ra.code, 0, ra.out + ra.err);
  assert.equal(ra.out, W, 'case a');
  assert.ok(!existsSync(join(a.root, '.compozy')), 'case a: no .compozy/ was written');
  const b = copyOfKit();
  rmSync(manifestPathOf(b.root));
  editSource(b.root, 'spec-reviewer');
  const beforeB = kitSnapshotOf(b.root);
  const rb = b.gen();
  assert.equal(rb.code, 0, rb.out + rb.err);
  assert.equal(rb.out, W, 'case b');
  assert.deepEqual(kitSnapshotOf(b.root), beforeB, 'case b');
  const c = copyOfKit();
  writeFileSync(manifestPathOf(c.root), '{');
  editSource(c.root, 'spec-reviewer');
  const beforeC = kitSnapshotOf(c.root);
  const rc = c.gen();
  assert.equal(rc.code, 0, rc.out + rc.err);
  assert.equal(rc.out, W, 'case c');
  assert.deepEqual(kitSnapshotOf(c.root), beforeC, 'case c');
  const d = copyOfKit();
  writeFileSync(manifestPathOf(d.root), JSON.stringify(manifestOf(d.root)));
  const bytesD = readFileSync(manifestPathOf(d.root));
  const beforeD = kitSnapshotOf(d.root);
  const rd = d.gen();
  assert.equal(rd.code, 0, rd.out + rd.err);
  assert.equal(rd.out, W, 'case d');
  assert.ok(readFileSync(manifestPathOf(d.root)).equals(bytesD), 'case d: the compact manifest was not rewritten');
  assert.deepEqual(kitSnapshotOf(d.root), beforeD, 'case d');
});

test('kit-manifest-agent-digests-2 AC-4 --check after a source change writes nothing under .compozy/ or the templates', () => {
  const { root, gen } = copyOfKit();
  editSource(root, 'spec-reviewer');
  const before = snapshotOf(root);
  const r = gen('--check');
  assert.equal(r.code, 1, r.out + r.err);
  assert.deepEqual(snapshotOf(root), before);
});
