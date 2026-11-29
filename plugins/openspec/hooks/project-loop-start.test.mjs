// node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-start.test.mjs
// project-loop.test.mjs, part 1 of 4 (fast-suite D-6): its sections "the checker over a slice's records (D-3)" to "open (D-5)", lines 1 to 928 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in project-loop-fixtures.mjs.
// The header of the file before the split: project-phases: the `devkit-project` schema, the slice's records, the checker's reading of them (phase 1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, cpSync, mkdirSync, realpathSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import * as GUARD from './guard.mjs';
import * as FC from './flow-check.mjs';
import * as CL from './change-loop.mjs';
import * as PL from './project-loop.mjs';
import * as RL from './roadmap-loop.mjs';
import {
  HERE, PLUGIN_SCHEMAS, REPO_ROOT, IDENT, ENV, flowOf, run, BASE_ROADMAP, header, gitq, put, commitAll, headOf, bothCi, failsWith, hook, prCreate,
  OFFLINE, DESIGN_ON, body, lp, startP, state, loopProject, openIn, settle, archivedSlice,
} from './project-loop-fixtures.mjs';
import { fakeGitFile } from '../../../scripts/git-fake.mjs';

fakeGitFile();

for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

const REPO_SCHEMAS = join(REPO_ROOT, 'openspec', 'schemas');
const CORE_AGENTS = join(HERE, '..', '..', 'core', 'agents');

const SLICE_ARTIFACTS = ['business', 'domain-model', 'architecture', 'implementation-plan', 'roadmap', 'review'];
const SLICE_FILES = SLICE_ARTIFACTS.map((s) => `${s}.md`);
const SLICE_STAGES = ['open', ...SLICE_ARTIFACTS, 'delivery'];
const FORBIDDEN = ['devkit-core:', 'subagent_type', 'Agent tool', 'AskUserQuestion', 'Workflow tool', 'Claude'];

const filesUnder = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? filesUnder(join(dir, e.name)) : [join(dir, e.name)]));

// One scratch project with the slice schema copied in from the pack (the installer is task 1.4's) and one slice.
let sliceCache = null;
function scratchSlice() {
  if (sliceCache) return sliceCache;
  const root = realpathSync(tmpFolder('devkit-slice-'));
  gitq(root, 'init', '-q');
  run(root, 'openspec', 'init', '--tools', 'none', '--no-animation', '.');
  mkdirSync(join(root, 'openspec', 'schemas'), { recursive: true });
  cpSync(join(PLUGIN_SCHEMAS, 'devkit-project'), join(root, 'openspec', 'schemas', 'devkit-project'), { recursive: true });
  run(root, 'openspec', 'new', 'change', 'billing', '--schema', 'devkit-project');
  const status = JSON.parse(run(root, 'openspec', 'status', '--change', 'billing', '--json'));
  sliceCache = { root, status };
  return sliceCache;
}
// test-fixture-cleanup: made at module level, so the sweep removes it and no test's end does.
scratchSlice();

// The first line of each instruction of a schema.yaml, keyed by the artifact id.
function instructionsOf(yaml) {
  const lines = yaml.split('\n');
  const out = {};
  let owner = null;
  for (let i = 0; i < lines.length; i++) {
    const id = lines[i].match(/^ {2}- id: (\S+)/);
    if (id) owner = id[1];
    if (owner && /^\s+instruction: \|\s*$/.test(lines[i])) {
      const body = [];
      for (const l of lines.slice(i + 1)) { if (l.trim() !== '' && !/^\s{6}/.test(l)) break; body.push(l); }
      out[owner] = body.map((l) => l.slice(6)).join('\n').trim();
    }
  }
  return out;
}

test('project-loop schema: a new slice created with the shipped schema has the six artifacts in order and skips the specs', () => {
  const { root, status } = scratchSlice();
  assert.deepEqual(status.artifacts.map((a) => a.id), SLICE_ARTIFACTS);
  assert.equal(status.schemaName, 'devkit-project');
  const meta = readFileSync(join(root, 'openspec', 'changes', 'billing', '.openspec.yaml'), 'utf8');
  assert.match(meta, /^schema: devkit-project$/m);
  assert.match(meta, /^skip_specs: true$/m);
});

test('project-loop schema: the declaration lists open, the six stages and the delivery, the review at ceiling 2 and back to architecture', () => {
  const flow = flowOf(PLUGIN_SCHEMAS);
  assert.equal(flow.script, 'devkit-project');
  assert.deepEqual(flow.stages.map((s) => s.id), SLICE_STAGES);
  const review = flow.stages.find((s) => s.id === 'review');
  assert.equal(review.ceiling, 2);
  assert.equal(review.onFail, 'architecture');
  assert.equal(review.codeBound, true);
  assert.deepEqual(review.staleAfter, ['business', 'domain-model', 'architecture', 'implementation-plan', 'roadmap']);
  assert.doesNotThrow(() => FC.readFlowFile(join(PLUGIN_SCHEMAS, 'devkit-project', 'flow.json'), 'devkit-project'));
});

test('project-loop schema: each artifact generates the file of its stage', () => {
  const flow = flowOf(PLUGIN_SCHEMAS);
  const yaml = readFileSync(join(PLUGIN_SCHEMAS, 'devkit-project', 'schema.yaml'), 'utf8');
  const generated = [...yaml.matchAll(/^ {2}- id: (\S+)\n {4}generates: (\S+)/gm)].map((m) => [m[1], m[2]]);
  assert.deepEqual(generated, flow.stages.filter((s) => s.source === 'artifact').map((s) => [s.id, s.file]));
  assert.equal(yaml.includes('\napply:'), false, 'no apply block');
});

test('project-loop schema: each instruction opens with the role of its stage and carries the stage header paragraph of the other scripts', () => {
  const flow = flowOf(PLUGIN_SCHEMAS);
  const mine = instructionsOf(readFileSync(join(PLUGIN_SCHEMAS, 'devkit-project', 'schema.yaml'), 'utf8'));
  const lite = instructionsOf(readFileSync(join(PLUGIN_SCHEMAS, 'devkit-lite', 'schema.yaml'), 'utf8'));
  const paragraph = (text, stage) => {
    const at = text.indexOf("The file's first line is the stage header");
    assert.ok(at >= 0, `${stage} has the header paragraph`);
    return text.slice(at, text.indexOf('\n\n', at)).replaceAll(stage, '<stage>');
  };
  const want = paragraph(lite.requirements, 'requirements');
  for (const s of flow.stages.filter((x) => x.source === 'artifact')) {
    assert.ok(mine[s.id], `${s.id} has an instruction`);
    assert.ok(mine[s.id].startsWith(`Role: ${s.role}.`), `${s.id} names ${s.role}`);
    assert.equal(paragraph(mine[s.id], s.id), want, `${s.id} header paragraph`);
  }
  assert.match(mine.business, /^Role: project-coordinator\. Skills: design-business-discovery\./);
  assert.match(mine['domain-model'], /^Role: project-coordinator\. Skills: design-domain-model, ddd-strategic-design\./);
});

test('project-loop schema: each template starts with the pending header of its stage', () => {
  for (const base of [PLUGIN_SCHEMAS, REPO_SCHEMAS]) {
    const dir = join(base, 'devkit-project', 'templates');
    assert.deepEqual(readdirSync(dir).sort(), SLICE_FILES.slice().sort());
    for (const stage of SLICE_ARTIFACTS) {
      const text = readFileSync(join(dir, `${stage}.md`), 'utf8');
      assert.equal(text.split('\n')[0], `<!-- devkit-stage ${stage} result=pending attempt=1 commit=none -->`, `${stage} line 1`);
      assert.deepEqual(GUARD.parseStageHeader(text), { stage, result: 'pending', attempt: 1, commit: 'none' });
    }
  }
  const roadmap = readFileSync(join(PLUGIN_SCHEMAS, 'devkit-project', 'templates', 'roadmap.md'), 'utf8');
  assert.ok(roadmap.includes('<!-- devkit-rounds:begin -->') && roadmap.includes('<!-- devkit-rounds:end -->'), 'the two round markers');
});

test('project-loop schema: no file of the schema names a platform tool', () => {
  for (const base of [PLUGIN_SCHEMAS, REPO_SCHEMAS]) {
    const files = filesUnder(join(base, 'devkit-project'));
    assert.ok(files.length >= 8, 'the schema folder holds its eight files');
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const word of FORBIDDEN) assert.ok(!text.includes(word), `${file} names ${word}`);
    }
  }
});

test('project-loop schema: docs/roles.md has a section for every role and helper of the declaration', () => {
  const doc = readFileSync(join(REPO_ROOT, 'docs', 'roles.md'), 'utf8');
  const headings = new Set(doc.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim()));
  const wanted = new Set(flowOf(PLUGIN_SCHEMAS).stages.flatMap((s) => [s.role, ...(s.helpers ?? [])]));
  assert.ok(wanted.has('project-coordinator') && wanted.has('adr-reviewer') && wanted.has('commit-and-pr'));
  for (const role of wanted) assert.ok(headings.has(role), `docs/roles.md has "## ${role}"`);
});

test('project-loop schema: the agents of the shipped roles list exactly their stages\' skills and only project-coordinator has no agent file', () => {
  const flow = flowOf(PLUGIN_SCHEMAS);
  const noAgentByDesign = ['owner', 'change-coordinator', 'review-bench'];
  const roles = [...new Set(flow.stages.flatMap((s) => [s.role, ...(s.helpers ?? [])]))].filter((r) => !noAgentByDesign.includes(r));
  assert.deepEqual(roles.filter((r) => !existsSync(join(CORE_AGENTS, `${r}.md`))), ['project-coordinator']);
  const skillsOf = (text) => {
    const front = text.split('---')[1] ?? '';
    const at = front.split('\n').findIndex((l) => l === 'skills:');
    if (at < 0) return [];
    return front.split('\n').slice(at + 1).filter((l) => l.startsWith('  - ')).map((l) => l.slice(4).trim());
  };
  for (const role of roles.filter((r) => r !== 'project-coordinator')) {
    const stage = flow.stages.find((s) => s.role === role);
    assert.deepEqual(skillsOf(readFileSync(join(CORE_AGENTS, `${role}.md`), 'utf8')), stage.skills, `${role} skills`);
  }
  assert.deepEqual(CL.scriptAgents(flow), ['adr-reviewer', 'commit-and-pr'], 'a hand-off list never names the project coordinator');
});

test('project-loop schema: the two copies of the schema are byte-identical', () => {
  const a = filesUnder(join(PLUGIN_SCHEMAS, 'devkit-project')).map((f) => f.slice(join(PLUGIN_SCHEMAS, 'devkit-project').length)).sort();
  const b = filesUnder(join(REPO_SCHEMAS, 'devkit-project')).map((f) => f.slice(join(REPO_SCHEMAS, 'devkit-project').length)).sort();
  assert.deepEqual(b, a);
  for (const f of a) {
    assert.equal(readFileSync(join(REPO_SCHEMAS, 'devkit-project', f), 'utf8'), readFileSync(join(PLUGIN_SCHEMAS, 'devkit-project', f), 'utf8'), f);
  }
});

test('project-loop schema: PROJECT_STAGE_FILES are the artifact files of the declaration', () => {
  const files = flowOf(PLUGIN_SCHEMAS).stages.filter((s) => s.source === 'artifact').map((s) => s.file);
  assert.deepEqual(GUARD.PROJECT_STAGE_FILES, files);
  assert.deepEqual(GUARD.PROJECT_STAGE_FILES, SLICE_FILES);
});

test('project-loop schema: the stage header reader of guard.mjs and flow-check.mjs is one function', () => {
  assert.equal(typeof GUARD.parseStageHeader, 'function');
  assert.equal(GUARD.parseStageHeader, FC.parseStageHeader);
  assert.equal(GUARD.STAGE_HEADER, FC.STAGE_HEADER);
});

// ---------------------------------------------------------------- the checker over a slice's records (D-3)

const T0 = 1_000_000_000_000;
function sliceFacts(extra = {}, flow = flowOf(PLUGIN_SCHEMAS)) {
  const files = {};
  for (const s of flow.stages.filter((x) => x.source === 'artifact')) {
    files[s.id] = [{ path: s.file, header: { stage: s.id, result: 'passed', attempt: 1, commit: 'c000000' }, mtimeMs: T0 }];
  }
  return {
    id: 'billing', schema: 'devkit-project', archived: false, head: 'c000000', opened: true, skipped: [], files,
    tasks: { exists: false, total: 0, done: 0, pending: [] }, dirty: [], staleness: () => null,
    fingerprint: '0123456789ab', delivery: () => ({ state: 'passed' }), ...extra,
  };
}

test('project-loop schema: an active slice with every stage passed ends blocked on the retro stage its script does not declare', () => {
  const r = FC.computeFlow(sliceFacts(), flowOf(PLUGIN_SCHEMAS), {});
  assert.equal(r.next ?? null, null);
  assert.equal(r.end.state, 'blocked');
  assert.equal(r.end.reasonCode, 'undeclared-stage');
  assert.equal(r.end.params.stage, 'retro');
  assert.match(r.end.reason, /declares no retro stage/);
});

test('project-loop schema: a failing check on the delivery ends blocked naming the implementation stage and the check', () => {
  const delivery = () => ({ next: { stage: 'implementation', reasonCode: 'check-failing', params: { checks: 'check (https://example.test/run/1)' } } });
  const r = FC.computeFlow(sliceFacts({ delivery }), flowOf(PLUGIN_SCHEMAS), {});
  assert.equal(r.end.state, 'blocked');
  assert.equal(r.end.reasonCode, 'undeclared-stage');
  assert.equal(r.end.params.stage, 'implementation');
  assert.match(r.end.reason, /declares no implementation stage/);
  assert.match(r.end.reason, /check \(https:\/\/example\.test\/run\/1\)/);
});

test('project-loop schema: the undeclared-stage sentence exists in both languages', () => {
  const params = { stage: 'retro', why: 'every stage passed' };
  assert.match(FC.reasonText('en', 'undeclared-stage', params), /retro/);
  assert.match(FC.reasonText('pt-BR', 'undeclared-stage', params), /retro/);
  assert.notEqual(FC.reasonText('pt-BR', 'undeclared-stage', params), FC.reasonText('en', 'undeclared-stage', params));
});

test('project-loop schema: devkit and devkit-lite still offer the retro after every stage passed', () => {
  for (const schema of ['devkit', 'devkit-lite']) {
    const flow = JSON.parse(readFileSync(join(PLUGIN_SCHEMAS, schema, 'flow.json'), 'utf8'));
    const facts = { ...sliceFacts({}, flow), schema, tasks: { exists: true, total: 0, done: 0, pending: [] } };
    facts.files.retro = [];
    const r = FC.computeFlow(facts, flow, {});
    assert.equal(r.next?.stage, 'retro', schema);
  }
});

// ---------------------------------------------------------------- phase 2: the slice contract in CI and in the hook (D-11, D-12)

const ARCHIVE = 'openspec/changes/archive/2026-11-21-billing';

// A slice branch `billing` over a base `main` (also `origin/main`): one commit with the slice's documents and an ADR, then
// the archive commit holding the six records and the ADR review of that first commit. `records` replaces a record's text
// (null removes it), `review` is (ctx) => text | null, `before(root)` runs before the archive commit, `after(root)` after it.
function sliceRepo({ records = {}, review, before, after, baseRoadmap = BASE_ROADMAP, roadmap, extra = {} } = {}) {
  const root = realpathSync(tmpFolder('devkit-slice-ci-'));
  gitq(root, 'init', '-q', '-b', 'main');
  put(root, { 'openspec/changes/archive/.gitkeep': '', 'openspec/config.yaml': 'schema: devkit\n', 'src/app.ts': 'a\n', ...(baseRoadmap === null ? {} : { 'openspec/roadmap.md': baseRoadmap }) });
  cpSync(join(PLUGIN_SCHEMAS, 'devkit-project'), join(root, 'openspec', 'schemas', 'devkit-project'), { recursive: true });
  commitAll(root, 'base');
  gitq(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  gitq(root, 'switch', '-q', '-c', 'billing');
  put(root, { 'docs/design/billing/1-business-vision.md': 'vision\n', 'docs/adr/0001-first.md': 'adr\n' });
  const docSha = commitAll(root, 'documents');
  const files = { '.openspec.yaml': 'schema: devkit-project\n' };
  for (const stage of SLICE_ARTIFACTS) files[`${stage}.md`] = header(stage);
  for (const [file, text] of Object.entries(records)) { if (text === null) delete files[file]; else files[file] = text; }
  const reviewText = review ? review({ root, docSha }) : `Verdict: APPROVED\nCommit: ${docSha}\n\n# ADR review\n`;
  if (reviewText !== null) files['reviews/adr-reviewer.md'] = reviewText;
  put(root, Object.fromEntries(Object.entries(files).map(([f, t]) => [`${ARCHIVE}/${f}`, t])));
  if (roadmap !== undefined) put(root, { 'openspec/roadmap.md': roadmap });
  put(root, extra);
  before?.(root);
  commitAll(root, 'archive the slice');
  after?.(root);
  return root;
}

const writeEdit = (root, file, agent) => hook('edit', root, { tool_name: 'Write', tool_input: { file_path: join(root, file) }, ...(agent ? { agent_type: `devkit-core:${agent}`, agent_id: 'x' } : {}) });
const withNewCommit = (root, file, text = 'x\n') => { put(root, { [file]: text }); commitAll(root, `touch ${file}`); };

test('project-loop ci: a complete slice passes the slice contract from both entries', () => {
  const root = sliceRepo();
  for (const r of bothCi(root)) {
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /slice billing: passed the slice contract/);
  }
});

test('project-loop ci: a slice record missing is named', () => {
  failsWith(sliceRepo({ records: { 'domain-model.md': null } }), /domain-model\.md is missing/);
});

test('project-loop ci: a record that opens with another stage\'s header is named', () => {
  failsWith(sliceRepo({ records: { 'domain-model.md': header('architecture') } }), /domain-model\.md opens with the header of stage architecture, not domain-model/);
});

test('project-loop ci: a phase record that says pending is named with its result', () => {
  failsWith(sliceRepo({ records: { 'architecture.md': header('architecture', 'pending') } }), /architecture\.md says result=pending/);
});

test('project-loop ci: review.md that is not passed is named', () => {
  failsWith(sliceRepo({ records: { 'review.md': header('review', 'failed') } }), /review\.md says result=failed, not passed/);
});

test('project-loop ci: a missing ADR verdict file is named', () => {
  failsWith(sliceRepo({ review: () => null }), /reviews\/adr-reviewer\.md is missing/);
});

test('project-loop ci: a rejected first Verdict line is named even when a later line approves', () => {
  failsWith(sliceRepo({ review: ({ docSha }) => `Verdict: BLOCKED\nCommit: ${docSha}\n\nVerdict: APPROVED\n` }), /reviews\/adr-reviewer\.md: Verdict is BLOCKED, not APPROVED or DECLINED/);
});

test('project-loop ci: an ADR verdict with no Commit line is named', () => {
  failsWith(sliceRepo({ review: () => 'Verdict: APPROVED\n\n# ADR review\n' }), /reviews\/adr-reviewer\.md has no Commit: line/);
});

test('project-loop ci: an ADR verdict whose commit is not an ancestor of the head is named', () => {
  const side = { sha: '' };
  const root = sliceRepo({ review: ({ root: r }) => {
    side.sha = gitq(r, 'commit-tree', 'HEAD^{tree}', '-m', 'elsewhere').trim();
    return `Verdict: APPROVED\nCommit: ${side.sha}\n`;
  } });
  failsWith(root, new RegExp(`Commit ${side.sha.slice(0, 7)} is not an ancestor of HEAD`));
});

for (const folder of ['docs/design/billing/2-domain-model.md', 'docs/adr/0002-later.md', 'docs/decisions/0002-later.md']) {
  test(`project-loop ci: a later commit touching ${folder.split('/').slice(0, -1).join('/')}/ makes the ADR review stale`, () => {
    const root = sliceRepo({ after: (r) => withNewCommit(r, folder) });
    failsWith(root, new RegExp(`the ADR review is behind [0-9a-f]{7}, which changes ${folder.replace(/\./g, '\\.')}`));
  });
}

test('project-loop ci: a file outside the slice\'s paths is named', () => {
  failsWith(sliceRepo({ extra: { 'src/app.ts': 'changed\n' } }), /src\/app\.ts is outside the slice's files/);
});

test('project-loop ci: a flat docs/design file is outside the slice\'s paths', () => {
  failsWith(sliceRepo({ extra: { 'docs/design/1-business-vision.md': 'flat\n' } }), /docs\/design\/1-business-vision\.md is outside the slice's files/);
});

test('project-loop ci: an existing roadmap line rewritten is refused', () => {
  failsWith(sliceRepo({ roadmap: '# Roadmap\n\n## Round 1\n- [x] first\n' }), /openspec\/roadmap\.md may only be appended to by a slice/);
});

test('project-loop ci: the roadmap touched while roadmap.md is not applicable is refused', () => {
  const root = sliceRepo({ records: { 'roadmap.md': header('roadmap', 'not-applicable') }, roadmap: `${BASE_ROADMAP}\n## Round 2\n- [ ] second\n` });
  failsWith(root, /openspec\/roadmap\.md must stay as it was: roadmap\.md of the slice is not applicable/);
});

test('project-loop ci: a slice that deletes the roadmap is refused, not thrown', () => {
  const root = sliceRepo({ before: (r) => rmSync(join(r, 'openspec', 'roadmap.md')) });
  failsWith(root, /openspec\/roadmap\.md may only be appended to by a slice: the slice deleted it/);
});

test('project-loop hook: gh pr create is refused when the slice deletes the roadmap', () => {
  const root = sliceRepo({ before: (r) => rmSync(join(r, 'openspec', 'roadmap.md')) });
  const r = prCreate(root);
  assert.equal(r.code, 2);
  assert.match(r.err, /openspec\/roadmap\.md may only be appended to by a slice: the slice deleted it/);
});

test('project-loop ci: rounds appended after the base\'s bytes pass', () => {
  const root = sliceRepo({ roadmap: `${BASE_ROADMAP}\n## Round 2\n- [ ] second\n` });
  for (const r of bothCi(root)) { assert.equal(r.code, 0, r.out + r.err); assert.match(r.out, /passed the slice contract/); }
});

test('project-loop ci: a roadmap absent at the base passes when the slice adds it', () => {
  const root = sliceRepo({ baseRoadmap: null, roadmap: BASE_ROADMAP });
  for (const r of bothCi(root)) { assert.equal(r.code, 0, r.out + r.err); assert.match(r.out, /passed the slice contract/); }
});

test('project-loop ci: a merge of a base with an unrelated product commit keeps the review current', () => {
  const root = sliceRepo({ after: (r) => {
    gitq(r, 'switch', '-q', 'main');
    withNewCommit(r, 'src/other.ts');
    gitq(r, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    gitq(r, 'switch', '-q', 'billing');
    gitq(r, 'merge', '-q', '--no-edit', 'main');
  } });
  for (const r of bothCi(root)) { assert.equal(r.code, 0, r.out + r.err); assert.match(r.out, /passed the slice contract/); }
});

const ADR_VERDICT_UNCOMMITTED = ({ docSha }) => `Verdict: APPROVED\nCommit: ${docSha} (uncommitted changes)\n\n# ADR review\n`;

test('project-loop ci: followups 1: an ADR verdict whose Commit resolves to no commit is named', () => {
  failsWith(sliceRepo({ review: () => 'Verdict: APPROVED\nCommit: ' + 'ab12'.repeat(10) + '\n\n# ADR review\n' }), /reviews\/adr-reviewer\.md: Commit ab12ab1 does not resolve to a commit/);
});

test('project-loop ci: followups 2: a record whose first line is not a stage header is named', () => {
  for (const text of ['# business\n', '', '\n' + header('business')]) {
    failsWith(sliceRepo({ records: { 'business.md': text } }), /business\.md has no stage header on its first line/);
  }
});

test('project-loop ci: followups 3: a record whose first line starts like a stage header and is not one is named malformed', () => {
  for (const text of ['<!-- devkit-stage architecture result=done attempt=1 commit=none -->\n# a\n', '<!-- devkit-stage architecture result=passed attempt=1 commit=none\n# a\n']) {
    failsWith(sliceRepo({ records: { 'architecture.md': text } }), /architecture\.md has a malformed stage header/);
  }
});

test('project-loop ci: followups 4: the slice contract with no base ref names it and does not throw', () => {
  const root = sliceRepo();
  let problems;
  assert.doesNotThrow(() => { problems = GUARD.sliceProblems(root, ARCHIVE, { base: 'origin/nope' }); });
  assert.deepEqual(problems, ['origin/nope is not available to compare the slice with; fetch the full history']);
});

test('project-loop hook: followups 5: gh pr create is refused when the default branch shares no history with the slice', () => {
  const root = sliceRepo({ after: (r) => gitq(r, 'update-ref', 'refs/remotes/origin/main', gitq(r, 'commit-tree', 'HEAD^{tree}', '-m', 'unrelated').trim()) });
  const r = prCreate(root);
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, /origin\/main is not available to compare the slice with; fetch the full history/);
});

test('project-loop ci: followups 6: an ADR verdict recorded with uncommitted changes is named, whatever its commit', () => {
  const seen = { docSha: '' };
  const marked = sliceRepo({ review: (ctx) => { seen.docSha = ctx.docSha; return ADR_VERDICT_UNCOMMITTED(ctx); } });
  failsWith(marked, new RegExp(`reviews/adr-reviewer\\.md: Commit ${seen.docSha.slice(0, 7)} was recorded with uncommitted changes`));
  const root = sliceRepo({ review: () => 'Verdict: APPROVED\nCommit: ' + 'ab12'.repeat(10) + ' (uncommitted changes)\n\n# ADR review\n' });
  failsWith(root, /Commit ab12ab1 was recorded with uncommitted changes/);
  for (const r of bothCi(root)) assert.doesNotMatch(r.out, /does not resolve/);
});

test('project-loop hook: followups 7: gh pr create is refused for an ADR verdict recorded with uncommitted changes', () => {
  const seen = { docSha: '' };
  const root = sliceRepo({ review: (ctx) => { seen.docSha = ctx.docSha; return ADR_VERDICT_UNCOMMITTED(ctx); } });
  const r = prCreate(root);
  assert.equal(r.code, 2, r.err);
  assert.match(r.err, new RegExp(`reviews/adr-reviewer\\.md: Commit ${seen.docSha.slice(0, 7)} was recorded with uncommitted changes`));
});

test('project-loop ci: followups 10: a merge of a base that brings an ADR makes the review stale', () => {
  const root = sliceRepo({ after: (r) => {
    gitq(r, 'switch', '-q', 'main');
    withNewCommit(r, 'docs/adr/0002-other.md');
    gitq(r, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    gitq(r, 'switch', '-q', 'billing');
    gitq(r, 'merge', '-q', '--no-edit', 'main');
  } });
  failsWith(root, new RegExp('the ADR review is behind ' + headOf(root).slice(0, 7) + ', which changes docs/adr/0002-other\\.md'));
});

test('project-loop ci: a selected active slice fails saying it reaches the default branch archived', () => {
  const root = sliceRepo({ before: (r) => { renameSync(join(r, ARCHIVE), join(r, 'openspec/changes/billing')); } });
  failsWith(root, /a slice reaches the default branch with its folder archived in its pull request.*\/devkit project billing/s);
});

test('project-loop ci: a slice touched among several changes is a note, not judged', () => {
  const root = sliceRepo({ before: (r) => { renameSync(join(r, ARCHIVE), join(r, 'openspec/changes/billing')); put(r, { 'openspec/changes/other/.openspec.yaml': 'schema: devkit-lite\n', 'openspec/changes/other/notes.md': 'n\n' }); } });
  for (const r of bothCi(root, { GITHUB_HEAD_REF: 'chore/tidy' })) {
    assert.match(r.out, /note: billing is on the devkit-project script, not a devkit script/, r.out + r.err);
    assert.doesNotMatch(r.out, /slice billing/);
  }
});

test('project-loop ci: a spec-driven archived folder is still a note', () => {
  const root = sliceRepo({ before: (r) => put(r, { [`${ARCHIVE}/.openspec.yaml`]: 'schema: spec-driven\n' }) });
  for (const r of bothCi(root)) {
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.out, /note: billing is on the spec-driven script, not a devkit script/);
  }
});

test('project-loop hook: gh pr create in the slice\'s checkout passes the contract while another change is active', () => {
  const root = sliceRepo();
  put(root, { 'openspec/changes/other/.openspec.yaml': 'schema: devkit\n' });
  const r = prCreate(root);
  assert.equal(r.code, 0, r.err);
});

test('project-loop hook: gh pr create in the slice\'s checkout is refused naming review.md when it is missing', () => {
  const root = sliceRepo({ records: { 'review.md': null } });
  put(root, { 'openspec/changes/other/.openspec.yaml': 'schema: devkit\n' });
  const r = prCreate(root);
  assert.equal(r.code, 2);
  assert.match(r.err, /review\.md is missing/);
});

test('project-loop hook: the session writing an archived ADR verdict file is refused with no active change', () => {
  const root = sliceRepo();
  const r = writeEdit(root, `${ARCHIVE}/reviews/adr-reviewer.md`);
  assert.equal(r.code, 2);
  assert.match(r.err, /reviews\/adr-reviewer\.md is written only by the adr-reviewer agent/);
});

test('project-loop hook: the session writing an archived ADR verdict file is refused with another change active', () => {
  const root = sliceRepo();
  put(root, { 'openspec/changes/other/.openspec.yaml': 'schema: devkit\n' });
  assert.equal(writeEdit(root, `${ARCHIVE}/reviews/adr-reviewer.md`).code, 2);
});

test('project-loop hook: the session writing an archived ADR verdict file through the shell is refused', () => {
  const root = sliceRepo();
  const r = hook('bash', root, { tool_name: 'Bash', tool_input: { command: `echo x > ${ARCHIVE}/reviews/adr-reviewer.md` } });
  assert.equal(r.code, 2);
  assert.match(r.err, /written only by the adr-reviewer agent/);
});

test('project-loop hook: the adr-reviewer agent writing its archived verdict file is not refused', () => {
  const root = sliceRepo();
  assert.equal(writeEdit(root, `${ARCHIVE}/reviews/adr-reviewer.md`, 'adr-reviewer').code, 0);
});

// ---- the locks of a change run and a roadmap run do not hold a project run (D-12)

const jl = (record) => JSON.stringify(record);
const typedLine = (args) => jl({ type: 'user', message: { role: 'user', content: `<command-message>devkit</command-message>\n<command-name>/devkit</command-name>\n<command-args>${args}</command-args>` } });
const printed = (text) => jl({ type: 'user', message: { role: 'user', content: [{ tool_use_id: 'toolu-0001', type: 'tool_result', content: text }] }, toolUseResult: { stdout: text } });
const transcript = (...lines) => {
  const file = join(realpathSync(tmpFolder('devkit-locks-')), 'session.jsonl');
  writeFileSync(file, `${lines.join('\n')}\n`);
  return file;
};
const afterChangeRun = () => transcript(typedLine('change add billing'), printed('devkit-run: add-billing\n{"version":1}'), typedLine('project billing'));
const afterRoadmapRun = () => transcript(typedLine('roadmap'), printed('devkit-roadmap: 2\n{"version":1}'), typedLine('project billing'));

test('project-loop locks: a typed project command after a change run leaves no change run', () => {
  assert.equal(GUARD.runOf({ transcript_path: afterChangeRun() }), null);
});

test('project-loop locks: a typed project command after a roadmap run leaves no roadmap run', () => {
  assert.equal(GUARD.roadmapRunOf({ transcript_path: afterRoadmapRun() }), null);
});

const RUNNING = [{ id: 'agent-0001', type: 'subagent', status: 'running', description: 'a stage', agent_type: 'devkit-core:change-planner' }];
const lockInput = (root, file, extra = {}) => ({ session_id: 'locks-1', transcript_path: file, permission_mode: 'bypassPermissions', ...extra });

test('project-loop locks: the stop and hand-off hooks refuse nothing in a project run', () => {
  const root = sliceRepo();
  for (const file of [afterChangeRun(), afterRoadmapRun()]) {
    const stop = hook('stop', root, lockInput(root, file, { hook_event_name: 'Stop', stop_hook_active: false, last_assistant_message: 'Launched.', background_tasks: RUNNING, session_crons: [] }));
    assert.deepEqual([stop.code, stop.err], [0, ''], 'stop');
    const agent = hook('agent', root, lockInput(root, file, { hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_input: { description: 'a stage', prompt: 'Change x (devkit script), stage proposal: write it.', subagent_type: 'devkit-core:tdd-implementer' } }));
    assert.deepEqual([agent.code, agent.err], [0, ''], 'hand-off');
  }
});

test('project-loop locks: the session writes a phase document in the slice\'s checkout and no lock refuses it', () => {
  const root = realpathSync(tmpFolder('devkit-slice-edit-'));
  gitq(root, 'init', '-q', '-b', 'billing');
  put(root, { 'openspec/config.yaml': 'schema: devkit\n', 'openspec/changes/billing/.openspec.yaml': 'schema: devkit-project\nskip_specs: true\n' });
  cpSync(join(PLUGIN_SCHEMAS, 'devkit-project'), join(root, 'openspec', 'schemas', 'devkit-project'), { recursive: true });
  const file = transcript(typedLine('change add billing'), printed('devkit-run: add-billing\n{"version":1}'), typedLine('project billing'));
  const r = hook('edit', root, { tool_name: 'Write', tool_input: { file_path: join(root, 'docs/design/billing/1-business-vision.md') }, transcript_path: file });
  assert.deepEqual([r.code, r.err], [0, '']);
});

// ================================================================ phase 3: the loop and the entry (project-loop.mjs)

const DOC_OF = { business: '1-business-vision.md', 'domain-model': '2-domain-model.md', architecture: '3-architecture.md', 'implementation-plan': '4-implementation-plan.md' };

// ---------------------------------------------------------------- the entry in change-loop.mjs (D-4)

test('project-loop start: /devkit change start routes project to the project gate and runs nothing', () => {
  const t = loopProject();
  const before = state(t.main);
  const b = body(CL.main(['start', '--lang', 'en'], { cwd: t.main, env: ENV, stdin: 'PROJECT  billing', gh: OFFLINE }));
  assert.deepEqual([b.mode, b.verb, b.text, b.change], ['project', 'project', 'billing', null]);
  assert.equal(b.reply, undefined, 'no reply: the skill calls project-loop');
  // Invariant (T-4): the project verb stops where the project gate stops. Layer: startMode and `project-loop start`. Suite: guard.
  // On compozy the change verb runs (ADR 0017) and the project verb answers `driver-no-project`.
  for (const config of ['schema: spec-driven\n', 'schema: devkit\ndevkit:\n  driver: robot\n']) {
    const cwd = loopProject({ files: { 'openspec/config.yaml': config } }).main;
    const asked = body(CL.main(['start', '--lang', 'en'], { cwd, env: ENV, stdin: 'change add a thing', gh: OFFLINE }));
    const got = body(CL.main(['start', '--lang', 'en'], { cwd, env: ENV, stdin: 'project billing', gh: OFFLINE }));
    assert.deepEqual([got.mode, got.reply], [asked.mode, asked.reply], config);
  }
  const compozy = loopProject({ files: { 'openspec/config.yaml': 'schema: devkit\ndevkit:\n  driver: compozy\n' } }).main;
  const change = body(CL.main(['start', '--lang', 'en'], { cwd: compozy, env: ENV, stdin: 'change add a thing', gh: OFFLINE }));
  const project = body(CL.main(['start', '--lang', 'en'], { cwd: compozy, env: ENV, stdin: 'project billing', gh: OFFLINE }));
  assert.equal(change.mode, 'new', 'the change verb runs on compozy');
  assert.deepEqual([project.mode, project.reply], ['driver-no-project', CL.render('en', 'driver-no-project')]);
  assert.equal(state(t.main), before);
});

test('project-loop start: /devkit change <slice> says it is a slice and runs nothing', () => {
  const t = loopProject();
  put(t.main, { 'openspec/changes/billing/.openspec.yaml': 'schema: devkit-project\nskip_specs: true\n' });
  commitAll(t.main, 'a slice');
  const before = state(t.main);
  const b = body(CL.main(['start', '--lang', 'en'], { cwd: t.main, env: ENV, stdin: 'change billing', gh: OFFLINE }));
  assert.deepEqual([b.mode, b.change], ['is-slice', 'billing']);
  assert.equal(b.reply, CL.render('en', 'is-slice', { id: 'billing' }));
  assert.equal(state(t.main), before);
  put(t.main, { 'openspec/changes/archive/2026-01-01-old-slice/.openspec.yaml': 'schema: devkit-project\n' });
  assert.equal(body(CL.main(['start', '--lang', 'en'], { cwd: t.main, env: ENV, stdin: 'change old-slice', gh: OFFLINE })).mode, 'is-slice', 'an archived slice too');
});

test('project-loop start: unfinished leaves a slice out of /devkit change and of the roadmap board, and keeps it on request', () => {
  const t = loopProject();
  put(t.main, { 'openspec/changes/billing/.openspec.yaml': 'schema: devkit-project\nskip_specs: true\n', 'openspec/changes/add-export/.openspec.yaml': 'schema: devkit\n' });
  commitAll(t.main, 'a slice and a change');
  assert.deepEqual(CL.unfinished(t.main, { env: ENV, gh: OFFLINE }).map((u) => u.id), ['add-export']);
  assert.deepEqual(CL.unfinished(t.main, { env: ENV, gh: OFFLINE, slices: true }).map((u) => u.id), ['add-export', 'billing']);
  const ask = (text) => body(CL.main(['start', '--lang', 'en'], { cwd: t.main, env: ENV, stdin: text, gh: OFFLINE }));
  assert.equal(ask('change').mode, 'resume');
  assert.equal(ask('change').change, 'add-export', 'a slice is not offered when /devkit change continues');
  assert.deepEqual(ask('change add a thing').unfinished.map((u) => u.id), ['add-export']);
  const only = loopProject();
  put(only.main, { 'openspec/changes/billing/.openspec.yaml': 'schema: devkit-project\n' });
  commitAll(only.main, 'a slice');
  assert.equal(body(CL.main(['start', '--lang', 'en'], { cwd: only.main, env: ENV, stdin: 'change', gh: OFFLINE })).mode, 'nothing');
  assert.equal(body(CL.main(['start', '--lang', 'en'], { cwd: only.main, env: ENV, stdin: 'change add a thing', gh: OFFLINE })).mode, 'new');
  const board = RL.main(['status', '--lang', 'en', '--load-limit', '80'], { cwd: only.main, env: ENV, stdin: '', gh: OFFLINE, load: () => 10 });
  assert.doesNotMatch(board.stdout, /billing/, 'roadmap-loop status shows no row for a slice');
});

// ---------------------------------------------------------------- start (D-5)

// Invariant (T-5): the gate answers first. Layer: `project-loop start`. Suite: guard. The compozy row expects `driver-no-project`
// and its own reply (the change verb does not stop there any more, ADR 0017).
test('project-loop start: step 1 the project gate answers first, as for /devkit change', () => {
  for (const [config, mode] of [['schema: spec-driven\n', 'not-set-up'], ['schema: devkit\ndevkit:\n  driver: robot\n', 'setting-unknown'], ['schema: devkit\ndevkit:\n  driver: compozy\n', 'driver-no-project']]) {
    const t = loopProject({ files: { 'openspec/config.yaml': config }, settings: null });
    const before = state(t.main);
    const asked = body(CL.main(['start', '--lang', 'en'], { cwd: t.main, env: ENV, stdin: 'change x', gh: OFFLINE }));
    const b = body(startP(t.main, 'billing'));
    const reply = mode === 'driver-no-project' ? CL.render('en', 'driver-no-project') : asked.reply;
    assert.deepEqual([b.mode, b.reply], [mode, reply], config);
    assert.equal(state(t.main), before);
  }
});

test('project-loop compozy start answers driver-no-project and creates nothing', () => {
  const t = loopProject({ files: { 'openspec/config.yaml': 'schema: devkit\ndevkit:\n  driver: compozy\n' }, settings: null });
  const before = state(t.main);
  const b = body(startP(t.main, 'billing'));
  assert.deepEqual([b.mode, b.reply], ['driver-no-project', CL.render('en', 'driver-no-project')]);
  assert.equal(state(t.main), before);
  const open = lp(t.main, ['open', 'billing'], {});
  assert.equal(open.code, 3, 'the project open stays refused too');
  assert.equal(body(open).reply, CL.render('en', 'driver-no-project'));
  assert.equal(state(t.main), before);
});

test('project-loop start: step 2 without the design pack nothing runs and the reply names the pack', () => {
  for (const settings of [null, JSON.stringify({ enabledPlugins: { 'devkit-design@devkit': false } }), 'not json']) {
    const t = loopProject({ settings });
    const before = state(t.main);
    const b = body(startP(t.main, 'billing'));
    assert.equal(b.mode, 'design-pack-missing', String(settings));
    assert.equal(b.reply, CL.render('en', 'design-pack-missing'));
    assert.match(b.reply, /devkit-design/);
    assert.match(b.reply, /\/devkit setup/);
    assert.equal(state(t.main), before);
  }
  const local = loopProject({ settings: null, files: { '.claude/settings.local.json': DESIGN_ON } });
  assert.equal(body(startP(local.main, 'billing')).mode, 'new', 'the local settings file enables it too');
});

test('project-loop start: step 3 no words resumes the one unfinished slice, lists several, asks for a name with none', () => {
  const t = loopProject();
  assert.deepEqual([body(startP(t.main, '')).mode, body(startP(t.main, '  ')).reply], ['project-name-needed', CL.render('en', 'project-name-needed')]);
  put(t.main, { 'openspec/changes/billing/.openspec.yaml': 'schema: devkit-project\nskip_specs: true\n' });
  commitAll(t.main, 'one slice');
  const one = body(startP(t.main, ''));
  assert.deepEqual([one.mode, one.slice], ['resume', 'billing']);
  assert.match(one.reply, /^Continuing the slice billing: /);
  put(t.main, { 'openspec/changes/invoices/.openspec.yaml': 'schema: devkit-project\nskip_specs: true\n' });
  commitAll(t.main, 'two slices');
  const many = body(startP(t.main, ''));
  assert.equal(many.mode, 'choose');
  assert.deepEqual(many.unfinished.map((u) => u.id), ['billing', 'invoices']);
  assert.match(many.reply, /^2 slices are unfinished: billing \(.+\); invoices \(.+\)\. Which one should I continue\?$/);
});

test('project-loop start: step 4 a text that is not one valid name, or is archive, is refused', () => {
  const t = loopProject();
  const before = state(t.main);
  for (const text of ['two words', 'Billing', 'a', '-x', 'x--y', 'archive', 'a'.repeat(49)]) {
    const b = body(startP(t.main, text));
    assert.equal(b.mode, 'name-invalid', text);
    assert.equal(b.reply, CL.render('en', 'name-invalid', { id: text }));
  }
  assert.equal(state(t.main), before);
});

test('project-loop start: step 5 the name of an unfinished slice resumes it, and the slice\'s own checkout is not needed', () => {
  const t = loopProject();
  const wt = openIn(t, 'billing');
  settle(wt, 'billing', ['business']);
  const b = body(startP(t.main, 'billing'));
  assert.deepEqual([b.mode, b.slice], ['resume', 'billing']);
  assert.match(b.reply, /^Continuing the slice billing: next is the domain model\.$/);
  assert.equal(body(startP(wt, 'billing')).mode, 'resume', 'the same from the slice\'s worktree');
});

test('project-loop start: step 6 a slice archived on the default branch is done already', () => {
  const t = loopProject();
  put(t.main, { 'openspec/changes/archive/2026-01-01-billing/.openspec.yaml': 'schema: devkit-project\n', 'openspec/changes/archive/2026-01-01-billing/roadmap.md': header('roadmap') });
  commitAll(t.main, 'archived slice');
  const b = body(startP(t.main, 'billing'));
  assert.deepEqual([b.mode, b.reply], ['project-done-already', CL.render('en', 'project-done-already', { id: 'billing' })]);
});

test('project-loop start: step 7 a change of that name is named as a change', () => {
  const t = loopProject();
  put(t.main, { 'openspec/changes/archive/2026-01-01-old-change/.openspec.yaml': 'schema: devkit\n' });
  commitAll(t.main, 'an archived change');
  const b = body(startP(t.main, 'old-change'));
  assert.deepEqual([b.mode, b.reply], ['is-change', CL.render('en', 'is-change', { id: 'old-change' })]);
  put(t.main, { 'openspec/changes/add-export/.openspec.yaml': 'schema: devkit\n' });
  commitAll(t.main, 'an active change');
  assert.equal(body(startP(t.main, 'add-export')).mode, 'is-change');
});

test('project-loop start: step 8 a design folder of that name on the default branch is refused', () => {
  const t = loopProject();
  put(t.main, { 'docs/design/billing/1-business-vision.md': 'x\n' });
  commitAll(t.main, 'a design folder');
  gitq(t.main, 'push', '-q', 'origin', 'main');
  const b = body(startP(t.main, 'billing'));
  assert.deepEqual([b.mode, b.reply], ['project-folder-exists', CL.render('en', 'project-folder-exists', { id: 'billing' })]);
  const local = loopProject();
  gitq(local.main, 'remote', 'remove', 'origin');
  put(local.main, { 'docs/design/invoices/STATE.md': 'x\n' });
  assert.equal(body(startP(local.main, 'invoices')).mode, 'project-folder-exists', 'the main checkout is read when there is no remote branch');
});

test('project-loop start: step 9 a new name gives new and creates nothing', () => {
  const t = loopProject();
  const before = state(t.main);
  const b = body(startP(t.main, 'billing'));
  assert.deepEqual([b.mode, b.slice, b.verb], ['new', null, 'project']);
  assert.equal(state(t.main), before);
});

test('project-loop start: a usage error exits 3 and creates nothing', () => {
  const t = loopProject();
  const before = state(t.main);
  const r = PL.main(['start', '--lang', 'en', '--bogus'], { cwd: t.main, env: ENV, stdin: 'billing', gh: OFFLINE });
  assert.equal(r.code, 3);
  assert.match(body(r).error, /unknown option --bogus/);
  assert.equal(body(r).reply, CL.render('en', 'project-unreadable'));
  assert.equal(state(t.main), before);
});

// ---------------------------------------------------------------- open (D-5)

test('project-loop start: open makes the slice\'s worktree, branch and change on the project script', () => {
  const t = loopProject();
  const r = lp(t.main, ['open', 'billing']);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const b = body(r);
  const wt = join(t.main, '.claude', 'worktrees', 'billing');
  assert.deepEqual([b.slice, b.worktree, b.branch, b.base], ['billing', wt, 'billing', 'origin/main']);
  assert.equal(b.reply, CL.render('en', 'project-opened', { id: 'billing' }));
  assert.equal(gitq(wt, 'symbolic-ref', '--short', 'HEAD').trim(), 'billing');
  const meta = readFileSync(join(wt, 'openspec', 'changes', 'billing', '.openspec.yaml'), 'utf8');
  assert.match(meta, /^schema: devkit-project$/m);
  assert.deepEqual(readdirSync(join(wt, 'openspec', 'changes', 'billing')), ['.openspec.yaml'], 'no first file: the slice has no requirements');
  assert.equal(gitq(t.main, 'status', '--porcelain'), '', 'the main checkout stays clean');
  assert.doesNotMatch(r.stdout, /devkit-run:|devkit-end:/, 'no run line: no lock holds a project run');
});

test('project-loop start: open refuses a taken or invalid name and a failed open leaves nothing', () => {
  const t = loopProject();
  openIn(t, 'billing');
  const before = state(t.main);
  for (const [id, key] of [['billing', 'name-taken'], ['Bad Name', 'name-invalid'], ['archive', 'name-invalid']]) {
    const r = lp(t.main, ['open', id]);
    assert.equal(r.code, 3, id);
    assert.equal(body(r).reply, CL.render('en', key, { id }), id);
  }
  assert.equal(state(t.main), before);
  const failing = () => ({ status: 1, stdout: '', stderr: 'boom', missing: false, timedOut: false });
  const r = lp(t.main, ['open', 'invoices'], { openspec: failing });
  assert.equal(r.code, 3);
  assert.equal(state(t.main), before, 'the worktree, its registration and the branch are gone');
  assert.equal(gitq(t.main, 'branch', '--list', 'invoices').trim(), '');
});

test('project-loop start: unfinishedSlices lists an active slice and one archived on its branch, not one archived on the default branch', () => {
  const t = loopProject();
  const a = openIn(t, 'alpha');
  const b = archivedSlice(t, 'beta', { commit: true });
  put(t.main, { 'openspec/changes/archive/2026-01-01-gamma/.openspec.yaml': 'schema: devkit-project\n' });
  commitAll(t.main, 'gamma is archived on the default branch');
  const list = PL.unfinishedSlices(t.main, { env: ENV, gh: OFFLINE });
  assert.deepEqual(list.map((u) => [u.id, u.root, u.branch]), [['alpha', a, 'alpha'], ['beta', b, 'beta']]);
  assert.deepEqual(PL.unfinishedSlices(a, { env: ENV, gh: OFFLINE }).map((u) => u.id), ['alpha', 'beta'], 'the same from a worktree');
});
