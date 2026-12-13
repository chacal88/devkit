// node --test plugins/core/skills/review-change/scripts/review-round.test.mjs
// Run by `node scripts/test-suite.mjs`, in a process of its own; alone: `node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { execGit } from './git-seam.mjs';
import {
  loadRules, validateArgs, validateStage1, needsVerification, isRefutation, decide, oneLine, findingLine,
  outcomeOf, consensusOf, reviewerPrompt, verifierPrompt, writerPrompt, routeLine, consolidate,
  VERIFIERS, verifyJobs, groupVotes, writeMismatch,
  STAGE1_SCHEMA, VOTE_SCHEMA, WRITE_SCHEMA, writeJobs, isHeaderLine, withoutHeaderLines, withoutSummary, summaryLine,
} from './review-round.mjs';
import { fakeGitFile, spawnNodeSync } from '../../../../../scripts/git-fake.mjs';
import { parseStageHeader } from '../../../../openspec/hooks/guard.mjs';

fakeGitFile();

const here = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(here, 'review-round.workflow.js');
const CLI = join(here, 'review-round.mjs');
const SHA = 'a'.repeat(40);
const SHA2 = 'b'.repeat(40);

const bench = (...names) => names.map((reviewer) => ({ reviewer, previous: null, range: null }));
const baseArgs = (over = {}) => ({
  change: 'demo', changeDir: 'openspec/changes/demo', round: 1, path: 'workflow', range: 'origin/main..HEAD',
  structural: 'PASS', preamble: '', bench: bench('code-quality-reviewer'), head: SHA, dirty: [], ...over,
});
const finding = (over = {}) => ({ id: 'F1', severity: 'important', location: 'a.mjs:1', text: 'a thing is wrong', disposition: null, ...over });
const stage1Of = (reviewer, findings, over = {}) => ({
  declined: false, commit: SHA, uncommitted: false, heading: `## ${reviewer} - demo`, read: ['a.mjs'], notRead: [], findings, sections: 'Some section.', ...over,
});
const refute = (evidence = 'a.mjs:1 shows it is fine') => ({ refuted: true, evidence });
const keep = () => ({ refuted: false, evidence: '' });

// ---- rules -------------------------------------------------------------

test('review round: the rules section loads and exports every name', () => {
  const rules = loadRules();
  for (const name of ['STAGE1_SCHEMA', 'VOTE_SCHEMA', 'WRITE_SCHEMA', 'validateArgs', 'validateStage1', 'needsVerification', 'isRefutation', 'decide', 'oneLine', 'findingLine', 'outcomeOf', 'consensusOf', 'reviewerPrompt', 'verifierPrompt', 'writerPrompt', 'routeLine', 'consolidate', 'writeJobs', 'isHeaderLine', 'withoutHeaderLines', 'withoutSummary', 'summaryLine', 'withReviewSection']) {
    assert.ok(rules[name] !== undefined, name);
  }
  assert.ok(STAGE1_SCHEMA.required.includes('findings'));
  assert.ok(VOTE_SCHEMA.required.includes('evidence') && WRITE_SCHEMA.required.includes('verdict'));
});

test('review round: loadRules names the file when a marker or a name is missing', () => {
  const dir = tmpFolder('devkit-review-round-');
  const noMarker = join(dir, 'a.js');
  writeFileSync(noMarker, 'const x = 1;\n');
  assert.throws(() => loadRules(noMarker), (e) => e.message === `review usage: rules section not found in ${noMarker}`);
  const noName = join(dir, 'b.js');
  writeFileSync(noName, '// ---- rules: begin\nconst x = 1;\n// ---- rules: end\n');
  assert.throws(() => loadRules(noName), /^Error: review usage: rules section not found in /);
});

test('review round: needsVerification holds for blocking and important findings without a disposition only', () => {
  for (const [severity, want] of [['blocking', true], ['important', true], ['nit', false], ['praise', false]]) {
    assert.equal(needsVerification(finding({ severity })), want, severity);
    assert.equal(needsVerification(finding({ severity, disposition: 'fixed in abc1234' })), false, `${severity} fixed`);
    assert.equal(needsVerification(finding({ severity, disposition: 'refuted: x' })), false, `${severity} refuted`);
  }
});

test('review round: decide refutes at 2 of 3 with evidence, never at 1 or 0', () => {
  assert.deepEqual(decide([refute('e1'), refute('e2'), refute('e3')]), { refuted: true, refutations: 3, evidence: 'e1 / e2 / e3' });
  assert.deepEqual(decide([refute('e1'), keep(), refute('e3')]), { refuted: true, refutations: 2, evidence: 'e1 / e3' });
  assert.equal(decide([refute('e1'), keep(), keep()]).refuted, false);
  assert.deepEqual(decide([keep(), keep(), keep()]), { refuted: false, refutations: 0, evidence: '' });
});

test('review round: decide counts a refutation with blank evidence and a null vote as not refuted', () => {
  const blank = decide([refute('e1'), { refuted: true, evidence: '   ' }, keep()]);
  assert.equal(blank.refuted, false);
  assert.equal(blank.refutations, 1);
  assert.equal(decide([refute('e1'), null, null]).refuted, false);
  assert.equal(decide([refute('e1'), refute('e2'), null]).refuted, true);
  assert.equal(isRefutation(null), false);
  assert.equal(isRefutation({ refuted: true }), false);
});

test('review round: oneLine joins lines, turns the middle dot into a dash and caps the length', () => {
  assert.equal(oneLine('a\n b\r\n\tc'), 'a b c');
  assert.equal(oneLine('x · fixed in abcdef1'), 'x - fixed in abcdef1');
  const long = oneLine('y'.repeat(500));
  assert.equal(long.length, 400);
  assert.ok(long.endsWith('…'));
  assert.equal(oneLine('abcdef', 4), 'abc…');
  assert.equal(oneLine(null), '');
});

test('review round: findingLine gives the line deliver-check reads, with and without a disposition', () => {
  assert.equal(findingLine(finding()), '- [important] a.mjs:1 — a thing is wrong');
  assert.equal(findingLine(finding({ disposition: 'refuted: e' })), '- [important] a.mjs:1 — a thing is wrong · refuted: e');
  assert.equal(findingLine(finding({ disposition: 'fixed in abc1234' })), '- [important] a.mjs:1 — a thing is wrong · fixed in abc1234');
  assert.equal(findingLine(finding({ location: '' })), '- [important] a thing is wrong');
});

test('review round: outcomeOf approves when only nits and praise are listed', () => {
  const s = validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding({ severity: 'nit' }), finding({ id: 'F2', severity: 'praise' })]), SHA);
  const o = outcomeOf(baseArgs(), s, {});
  assert.equal(o.verdict, 'approved');
  assert.deepEqual([o.verified, o.refuted], [0, 0]);
  assert.equal(o.lines.length, 2);
});

test('review round: outcomeOf rejects while an important or blocking finding survives', () => {
  const s = validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding(), finding({ id: 'F2', severity: 'blocking' })]), SHA);
  const o = outcomeOf(baseArgs(), s, { F1: [refute(), refute(), keep()], F2: [refute(), keep(), keep()] });
  assert.equal(o.verdict, 'rejected');
  assert.deepEqual(o.findings.map((f) => f.status), ['refuted', 'open']);
  assert.equal(o.lines[0], '- [important] a.mjs:1 — a thing is wrong · refuted: a.mjs:1 shows it is fine / a.mjs:1 shows it is fine');
  assert.equal(o.lines[1], '- [blocking] a.mjs:1 — a thing is wrong');
  assert.deepEqual([o.verified, o.refuted], [2, 1]);
});

test('review round: outcomeOf approves when every finding is refuted and keeps the refuted line visible', () => {
  const s = validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding()]), SHA);
  const o = outcomeOf(baseArgs(), s, { F1: [refute('e1'), refute('e2'), refute('e3')] });
  assert.equal(o.verdict, 'approved');
  assert.match(o.lines[0], / · refuted: e1 \/ e2 \/ e3$/);
  assert.equal(o.findings[0].refutations, 3);
});

test('review round: outcomeOf leaves a disposed previous finding neither open nor verified', () => {
  const s = validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [
    finding({ disposition: 'fixed in abc1234' }), finding({ id: 'F2', severity: 'blocking', disposition: 'refuted: earlier evidence' }),
  ]), SHA);
  const o = outcomeOf(baseArgs({ round: 2 }), s, {});
  assert.deepEqual(o.findings.map((f) => f.status), ['disposed', 'disposed']);
  assert.deepEqual([o.verified, o.refuted, o.verdict], [0, 0, 'approved']);
  assert.equal(o.lines[0], '- [important] a.mjs:1 — a thing is wrong · fixed in abc1234');
});

test('review round: outcomeOf keeps declined and counts the verifiers that did not answer', () => {
  const s = validateStage1('security-reviewer', stage1Of('security-reviewer', [], { declined: true }), SHA);
  assert.equal(outcomeOf(baseArgs({ bench: bench('security-reviewer') }), s, {}).verdict, 'declined');
  const t = validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding()]), SHA);
  assert.equal(outcomeOf(baseArgs(), t, { F1: [refute(), null, null] }).voteFailures, 2);
  assert.equal(outcomeOf(baseArgs(), t, {}).voteFailures, 3);
});

test('review round: consensusOf is PASS only when every outcome is approved or declined and nothing failed', () => {
  const o = (verdict) => ({ verdict });
  assert.equal(consensusOf([o('approved'), o('declined')], []), 'PASS');
  assert.equal(consensusOf([o('approved'), o('rejected')], []), 'FAIL');
  assert.equal(consensusOf([o('approved')], [{ reviewer: 'x', stage: 'write', error: 'e' }]), 'FAIL');
  assert.equal(consensusOf([o('approved')]), 'PASS');
});

test('review round: validateArgs accepts the contract and rejects with the review input invalid prefix', () => {
  const ok = baseArgs();
  assert.equal(validateArgs(ok), ok);
  const bad = [
    null, [], { ...ok, change: '' }, { ...ok, round: 3 }, { ...ok, path: 'x' }, { ...ok, structural: 'FAIL' }, { ...ok, preamble: 1 },
    { ...ok, bench: [] }, { ...ok, bench: bench('nobody-reviewer') },
    { ...ok, bench: bench('code-quality-reviewer', 'code-quality-reviewer') },
    { ...ok, bench: [{ reviewer: 'code-quality-reviewer', previous: 3, range: null }] },
    { ...ok, bench: bench('code-quality-reviewer', 'test-coverage-reviewer', 'architecture-reviewer', 'security-reviewer', 'adr-reviewer', 'spec-reviewer', 'code-quality-reviewer') },
    { ...ok, head: undefined }, { ...ok, head: SHA.slice(0, 7) },
  ];
  for (const a of bad) assert.throws(() => validateArgs(a), /^Error: review input invalid: /, JSON.stringify(a));
  assert.equal(validateArgs({ ...ok, bench: bench('code-quality-reviewer', 'test-coverage-reviewer', 'architecture-reviewer', 'security-reviewer', 'adr-reviewer', 'spec-reviewer') }).bench.length, 6);
});

test('review round: validateStage1 gives ids F1.. to findings without one and makes text one line', () => {
  const s = validateStage1('adr-reviewer', stage1Of('adr-reviewer', [
    { severity: 'blocking', location: 'x', text: 'one\ntwo · three' },
    { severity: 'nit', location: 'y', text: 'n', id: 'F9' },
    { severity: 'praise', text: 'p' },
  ]), SHA);
  assert.deepEqual(s.findings.map((f) => f.id), ['F1', 'F9', 'F3']);
  assert.equal(s.findings[0].text, 'one two - three');
  assert.equal(s.findings[0].disposition, null);
  assert.equal(s.reviewer, 'adr-reviewer');
});

test('review round: validateStage1 rejects a malformed return with the review input invalid prefix', () => {
  const good = stage1Of('adr-reviewer', [finding()]);
  const bad = [
    null, 'text', [], { ...good, declined: 'no' }, { ...good, commit: 'abc' }, { ...good, heading: '' },
    { ...good, findings: 'x' }, { ...good, sections: null }, { ...good, findings: [finding({ severity: 'huge' })] },
    { ...good, findings: [finding({ text: '  ' })] }, { ...good, findings: [finding(), finding()] },
    { ...good, findings: [finding({ disposition: 'maybe later' })] },
  ];
  for (const v of bad) assert.throws(() => validateStage1('adr-reviewer', v, SHA), /^Error: review input invalid: /, JSON.stringify(v));
  assert.throws(() => validateStage1('nobody-reviewer', good, SHA), /^Error: review input invalid: /);
});

test('review round: every prompt starts with the worktree preamble and stage 1 says to write no file', () => {
  const args = baseArgs({ preamble: 'WORKTREE PREAMBLE' });
  const entry = args.bench[0];
  const s = validateStage1(entry.reviewer, stage1Of(entry.reviewer, [finding()]), SHA);
  const o = outcomeOf(args, s, {});
  for (const p of [reviewerPrompt(args, entry), verifierPrompt(args, entry, s.findings[0]), writerPrompt(args, o)]) {
    assert.ok(p.startsWith('WORKTREE PREAMBLE\n\n'), p.slice(0, 60));
  }
  const r = reviewerPrompt(baseArgs(), entry);
  assert.match(r, /stage 1/);
  assert.match(r, /write no file/);
  assert.match(r, /origin\/main\.\.HEAD/);
  assert.ok(r.startsWith('This is stage 1'));
});

test('review round: reviewerPrompt names the previous verdict file and the reviewer own range', () => {
  const entry = { reviewer: 'code-quality-reviewer', previous: 'openspec/changes/demo/reviews/code-quality-reviewer.md', range: `${SHA}..HEAD` };
  const p = reviewerPrompt(baseArgs({ round: 2, bench: [entry] }), entry);
  assert.match(p, /reviews\/code-quality-reviewer\.md/);
  assert.match(p, new RegExp(`${SHA}\\.\\.HEAD`));
});

test('review round: verifierPrompt holds only its finding, the range and the word refute', () => {
  const args = baseArgs({ bench: bench('code-quality-reviewer') });
  const entry = args.bench[0];
  const s = validateStage1(entry.reviewer, stage1Of(entry.reviewer, [finding(), finding({ id: 'F2', text: 'another distinct problem' })]), SHA);
  const p = verifierPrompt(args, entry, s.findings[0]);
  assert.ok(p.includes(findingLine(s.findings[0])));
  assert.ok(!p.includes('another distinct problem'));
  assert.match(p, /refute/i);
  assert.ok(p.includes('origin/main..HEAD'));
  assert.ok(!/Verdict:/.test(p));
});

test('review round: writerPrompt holds every line verbatim and the commit line', () => {
  const args = baseArgs({ dirty: ['src/a.mjs'] });
  const s = validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding(), finding({ id: 'F2', severity: 'nit', text: 'a nit' })]), SHA);
  const o = outcomeOf(args, s, { F1: [refute('e1'), refute('e2'), keep()] });
  const p = writerPrompt(args, o);
  for (const line of o.lines) assert.ok(p.includes(line), line);
  assert.ok(p.includes(`Commit: ${SHA} (uncommitted changes)`));
  assert.ok(p.includes('openspec/changes/demo/reviews/code-quality-reviewer.md'));
});

test('review round: writerPrompt names the verdict the round computed on line 1', () => {
  const args = baseArgs();
  const line1 = (p) => p.split('\n').find((l) => l.startsWith('line 1:'));
  const open = outcomeOf(args, validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding()]), SHA), { F1: [keep(), keep(), keep()] });
  assert.equal(open.verdict, 'rejected');
  assert.match(line1(writerPrompt(args, open)), /^line 1: exactly Verdict: rejected\b/);
  const clean = outcomeOf(args, validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding({ severity: 'nit', text: 'a nit' })]), SHA), {});
  assert.equal(clean.verdict, 'approved');
  assert.match(line1(writerPrompt(args, clean)), /^line 1: exactly Verdict: approved\b/);
});

test('delivery-models P15 review round: the writer is told reviews/resolution/<reviewer>.md with a verdictDir, and reviews/<reviewer>.md without one', () => {
  const outcomeFor = (args) => outcomeOf(args, validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding({ severity: 'nit', text: 'a nit' })]), SHA), {});
  const resolution = baseArgs({ verdictDir: 'reviews/resolution' });
  const named = writerPrompt(resolution, outcomeFor(resolution));
  assert.ok(named.includes('openspec/changes/demo/reviews/resolution/code-quality-reviewer.md'), named);
  assert.ok(!named.includes('openspec/changes/demo/reviews/code-quality-reviewer.md'), 'the plain path is not named');
  const plain = baseArgs();
  const unnamed = writerPrompt(plain, outcomeFor(plain));
  assert.ok(unnamed.includes('openspec/changes/demo/reviews/code-quality-reviewer.md'), unnamed);
  assert.ok(!unnamed.includes('reviews/resolution/'), 'neg: no resolution path without verdictDir');
});

test('delivery-models P15 review round: verdictDir must be a string when it is given', () => {
  assert.equal(validateArgs(baseArgs({ verdictDir: 'reviews/resolution' })).verdictDir, 'reviews/resolution');
  assert.equal(validateArgs(baseArgs()).verdictDir, undefined, 'optional');
  assert.throws(() => validateArgs(baseArgs({ verdictDir: 5 })), /review input invalid: args\.verdictDir must be a non-empty string/);
  assert.throws(() => validateArgs(baseArgs({ verdictDir: '' })), /review input invalid: args\.verdictDir must be a non-empty string/);
});

test('review round: consolidate writes the table, the counts, the consensus line and the path', () => {
  const args = baseArgs({ round: 2, path: 'agents', bench: bench('code-quality-reviewer', 'test-coverage-reviewer') });
  const a = outcomeOf(args, validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', [finding()]), SHA), { F1: [refute('e1'), refute('e2'), keep()] });
  const b = outcomeOf(args, validateStage1('test-coverage-reviewer', stage1Of('test-coverage-reviewer', [finding({ text: 'survives' })], { commit: SHA2 }), SHA2), { F1: [keep(), keep(), keep()] });
  const { consensus, text } = consolidate({ args, outcomes: [a, b], failed: [], notes: ['verifiers failed: 1'] });
  assert.equal(consensus, 'FAIL');
  assert.match(text, /^# Review: demo, round 2$/m);
  assert.match(text, /^Path: agents · range `origin\/main\.\.HEAD` · structural: PASS$/m);
  assert.match(text, /^\| code-quality-reviewer \| approved \| 0 \| 0 \| 1 \| 1 \| aaaaaaa \|$/m);
  assert.match(text, /^\| test-coverage-reviewer \| rejected \| 0 \| 1 \| 1 \| 0 \| bbbbbbb \|$/m);
  assert.match(text, /^Consensus: FAIL \(round 2\/2\)$/m);
  assert.match(text, /^- test-coverage-reviewer — \[important\] a\.mjs:1 — survives$/m);
  assert.match(text, /^- code-quality-reviewer — \[important\] .* · refuted: e1 \/ e2 \(2 of 3\)$/m);
  assert.match(text, /^- verifiers failed: 1$/m);
  assert.match(text, /Consensus deadlock after round 2/);
  const pass = consolidate({ args: baseArgs(), outcomes: [outcomeOf(baseArgs(), validateStage1('code-quality-reviewer', stage1Of('code-quality-reviewer', []), SHA), {})], failed: [], notes: [] });
  assert.match(pass.text, /^Consensus: PASS \(round 1\/2\)$/m);
  assert.match(pass.text, /^Ready to ship\.$/m);
  assert.match(pass.text, /^Path: workflow /m);
  const failedRound1 = consolidate({ args: baseArgs(), outcomes: [], failed: [{ reviewer: 'code-quality-reviewer', stage: 'write', error: 'e' }], notes: [] });
  assert.match(failedRound1.text, /round 2\)\.$/m);
  assert.match(failedRound1.text, /failed \(write\)/);
});

// ---- static ------------------------------------------------------------

test('review round: the script holds no module loading, clock, randomness, process or fs use, and a literal meta', () => {
  const src = readFileSync(SCRIPT, 'utf8');
  assert.ok(src.startsWith('export const meta = {'));
  for (const bad of [/\bimport\s/, /require\(/, /Date\.now/, /Math\.random/, /\bprocess\./, /\bfs\./]) assert.ok(!bad.test(src), String(bad));
  const meta = src.slice(0, src.indexOf('\n')).replace(/^export const meta = /, '');
  assert.ok(!meta.includes('('), 'meta holds only literals');
  assert.match(meta, /phases: \['review', 'verify', 'write'\]/);
});

// ---- the script under a harness ---------------------------------------

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;

// Runs the script body as the Workflow tool is assumed to: the leading `export ` removed, an async
// function body with the tool globals as parameters, recording stubs and a parallel that never rejects.
function harness({ respond, hold = false }) {
  const calls = [];
  const phases = [];
  const logs = [];
  const held = [];
  const agent = (prompt, opts) => {
    const call = { prompt, ...opts, order: calls.length };
    calls.push(call);
    if (hold && opts.phase === 'review') return new Promise((resolve, reject) => held.push(() => { try { resolve(respond(call)); } catch (e) { reject(e); } }));
    return Promise.resolve().then(() => respond(call));
  };
  const parallel = (thunks) => Promise.all(thunks.map(async (t) => { try { return await t(); } catch { return null; } }));
  const pipeline = () => { throw new Error('the script does not use pipeline'); };
  const body = readFileSync(SCRIPT, 'utf8').replace(/^export /, '');
  const fn = new AsyncFunction('agent', 'parallel', 'pipeline', 'phase', 'log', 'args', body);
  const run = (args) => fn(agent, parallel, pipeline, (name) => phases.push(name), (m) => logs.push(m), args);
  return { calls, phases, logs, held, run };
}

// stage1: { reviewer: object | null }, votes: { 'reviewer F1': [vote x3] }
function responder({ stage1, votes = {}, writes = {} }) {
  return (call) => {
    if (call.phase === 'review') return stage1[call.label];
    if (call.phase === 'verify') {
      const m = call.label.match(/^(\S+) (F\d+) v(\d)$/);
      return (votes[`${m[1]} ${m[2]}`] || [])[Number(m[3]) - 1] ?? null;
    }
    const w = writes[call.label.replace(/ write$/, '')];
    if (w !== undefined) return w;
    // an honest writer: the commit on line 2 of the file it is told to write, and a verdict from the open lines
    const commit = call.prompt.match(/^line 2: Commit: ([0-9a-f]{40})/m)[1];
    const open = /^- \[(blocking|important)\](?!.* · (fixed in|refuted:))/m.test(call.prompt);
    return { written: true, verdict: open ? 'rejected' : 'approved', commit };
  };
}

const cq = 'code-quality-reviewer';
const tc = 'test-coverage-reviewer';
const ar = 'architecture-reviewer';
const mixed = () => [
  finding({ id: 'F1', severity: 'blocking', text: 'blocking one' }),
  finding({ id: 'F2', severity: 'important', text: 'important two' }),
  finding({ id: 'F3', severity: 'nit', text: 'nit three' }),
  finding({ id: 'F4', severity: 'praise', text: 'praise four' }),
  finding({ id: 'F5', severity: 'important', text: 'old five', disposition: 'fixed in abc1234' }),
];

test('review round: workflow starts every reviewer of the bench before any returns (AC-1)', async () => {
  const names = [cq, tc, ar];
  const h = harness({ hold: true, respond: responder({ stage1: Object.fromEntries(names.map((n) => [n, stage1Of(n, [])])) }) });
  const done = h.run(baseArgs({ bench: bench(...names) }));
  await new Promise((r) => setImmediate(r));
  assert.equal(h.calls.length, 3, 'all three started while none has returned');
  assert.deepEqual(h.calls.map((c) => c.agentType), names.map((n) => `devkit-core:${n}`));
  for (const c of h.calls) {
    assert.equal(c.phase, 'review');
    assert.equal(typeof c.schema, 'object');
    assert.equal(c.label, c.agentType.replace('devkit-core:', ''));
  }
  h.held.forEach((release) => release());
  const result = await done;
  assert.equal(result.consensus, 'PASS');
  assert.deepEqual(h.phases, ['review', 'verify', 'write']);
});

test('review round: workflow sends exactly 6 verifier calls for a blocking and an important finding and none for the rest (AC-2)', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, mixed()) } }) });
  await h.run(baseArgs());
  const verifiers = h.calls.filter((c) => c.phase === 'verify');
  assert.equal(verifiers.length, 6);
  assert.ok(verifiers.every((c) => c.agentType === 'devkit-core:finding-verifier' && typeof c.schema === 'object'));
  assert.deepEqual(verifiers.map((c) => c.label), ['F1 v1', 'F1 v2', 'F1 v3', 'F2 v1', 'F2 v2', 'F2 v3'].map((l) => `${cq} ${l}`));
  const prompts = verifiers.map((c) => c.prompt).join('\n');
  assert.ok(!prompts.includes('nit three') && !prompts.includes('praise four') && !prompts.includes('old five'));
});

test('review round: workflow votes decide each finding: two refutations, a blank one, a null (AC-2)', async () => {
  const votes = {
    [`${cq} F1`]: [refute('e1'), refute('e2'), keep()],
    [`${cq} F2`]: [refute('e1'), { refuted: true, evidence: ' ' }, keep()],
  };
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, mixed()) }, votes }) });
  const r = await h.run(baseArgs());
  const o = r.outcomes[0];
  assert.deepEqual(o.findings.map((f) => f.status), ['refuted', 'open', 'open', 'open', 'disposed']);
  assert.equal(o.verdict, 'rejected');
  assert.deepEqual([o.verified, o.refuted], [2, 1]);

  const h2 = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, mixed()) }, votes: { [`${cq} F1`]: [refute('e1'), refute('e2'), null], [`${cq} F2`]: [refute('e1'), null, null] } }) });
  const r2 = await h2.run(baseArgs());
  assert.deepEqual(r2.outcomes[0].findings.map((f) => f.status).slice(0, 2), ['refuted', 'open']);
  assert.equal(r2.verifiersFailed, 3);
  assert.match(r2.reviewMd, /^- verifiers failed: 3$/m);
});

test('review round: workflow writes one prompt per reviewer with its own agent type, the lines and the commit (AC-3)', async () => {
  const votes = { [`${cq} F1`]: [refute('e1'), refute('e2'), keep()] };
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, [finding({ id: 'F1', text: 'one' }), finding({ id: 'F2', severity: 'nit', text: 'two' })]), [tc]: stage1Of(tc, []) }, votes }) });
  const r = await h.run(baseArgs({ bench: bench(cq, tc) }));
  const writers = h.calls.filter((c) => c.phase === 'write');
  assert.deepEqual(writers.map((c) => c.agentType), [`devkit-core:${cq}`, `devkit-core:${tc}`]);
  assert.ok(writers.every((c) => typeof c.schema === 'object'));
  assert.ok(writers[0].prompt.includes('- [important] a.mjs:1 — one · refuted: e1 / e2'));
  assert.ok(writers[0].prompt.includes('- [nit] a.mjs:1 — two\n'));
  assert.ok(writers[0].prompt.includes(`Commit: ${SHA}`));
  assert.ok(writers[1].prompt.includes(`Commit: ${SHA}`));
  assert.ok(writers.every((c) => c.prompt.includes('line 1: exactly Verdict: approved')));
  assert.equal(r.outcomes[0].verdict, 'approved', 'all refuted');
});

test('review round: workflow outcome verdict is rejected while an important stays open (AC-3)', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, [finding()]) }, votes: { [`${cq} F1`]: [keep(), keep(), refute()] } }) });
  const r = await h.run(baseArgs());
  assert.equal(r.outcomes[0].verdict, 'rejected');
  assert.equal(r.consensus, 'FAIL');
});

test('review round: workflow reviewMd holds the verdicts, the counts, the consensus with its round and the path (AC-4)', async () => {
  const votes = { [`${cq} F1`]: [refute('e1'), refute('e2'), keep()] };
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, [finding()]), [tc]: stage1Of(tc, [finding({ text: 'stays' })]) }, votes: { ...votes, [`${tc} F1`]: [keep(), keep(), keep()] } }) });
  const r = await h.run(baseArgs({ round: 2, bench: bench(cq, tc) }));
  assert.match(r.reviewMd, /^\| code-quality-reviewer \| approved \| 0 \| 0 \| 1 \| 1 \|/m);
  assert.match(r.reviewMd, /^\| test-coverage-reviewer \| rejected \| 0 \| 1 \| 1 \| 0 \|/m);
  assert.match(r.reviewMd, /^Consensus: FAIL \(round 2\/2\)$/m);
  assert.match(r.reviewMd, /^Path: workflow /m);
});

test('review round: workflow resolves to the result object the skill checks', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, []) } }) });
  const r = await h.run(baseArgs({ change: 'other', round: 2, path: 'agents' }));
  assert.equal(r.version, 1);
  assert.equal(r.path, 'workflow', 'the script is the workflow path whatever args.path says');
  assert.equal(r.change, 'other');
  assert.equal(r.round, 2);
  assert.ok(Array.isArray(r.outcomes) && Array.isArray(r.failed));
  assert.equal(typeof r.reviewMd, 'string');
  assert.match(r.reviewMd, /^Path: workflow /m);
  assert.deepEqual(r.failed, []);
});

test('review round: workflow reports a failed stage 1 and leaves that reviewer out of the later stages', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: null, [tc]: stage1Of(tc, []) } }) });
  const r = await h.run(baseArgs({ bench: bench(cq, tc) }));
  assert.deepEqual(r.failed, [{ reviewer: cq, stage: 'review', error: `review stage failed: ${cq} review` }]);
  assert.equal(r.reviewMd, null);
  assert.equal(r.consensus, 'FAIL');
  assert.deepEqual(r.outcomes.map((o) => o.reviewer), [tc]);
  assert.ok(h.calls.every((c) => c.phase === 'review' || c.label.startsWith(tc)));
});

test('review round: workflow treats a malformed stage 1 return as a failed stage', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: { declined: false } } }) });
  const r = await h.run(baseArgs());
  assert.equal(r.failed[0].error, `review stage failed: ${cq} review`);
  assert.equal(h.calls.length, 1);
});

test('review round: workflow reports a writer that returned null or wrote nothing', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, []), [tc]: stage1Of(tc, []) }, writes: { [cq]: null, [tc]: { written: false, verdict: 'approved', commit: SHA } } }) });
  const r = await h.run(baseArgs({ bench: bench(cq, tc) }));
  assert.deepEqual(r.failed.map((f) => f.error), [`review stage failed: ${cq} write`, `review stage failed: ${tc} write`]);
  assert.ok(r.failed.every((f) => f.stage === 'write'));
  assert.equal(r.reviewMd, null);
  assert.equal(r.outcomes.length, 2, 'the outcomes stay, so the session can rerun stage 3');
});

test('review round: workflow fails a writer whose returned verdict or commit differs from the outcome', async () => {
  const stage1 = { [cq]: stage1Of(cq, [finding()]), [tc]: stage1Of(tc, [finding()]), [ar]: stage1Of(ar, []) };
  const votes = { [`${cq} F1`]: [keep(), keep(), keep()], [`${tc} F1`]: [keep(), keep(), keep()] };
  const writes = {
    [cq]: { written: true, verdict: 'approved', commit: SHA },
    [tc]: { written: true, verdict: 'rejected', commit: SHA2 },
    [ar]: { written: true, verdict: 'approved', commit: SHA },
  };
  const h = harness({ respond: responder({ stage1, votes, writes }) });
  const r = await h.run(baseArgs({ bench: bench(cq, tc, ar) }));
  assert.deepEqual(r.failed.map((f) => [f.reviewer, f.stage, f.error]), [
    [cq, 'write', `review stage failed: ${cq} write`],
    [tc, 'write', `review stage failed: ${tc} write`],
  ]);
  assert.match(r.failed[0].reason, /verdict/);
  assert.match(r.failed[1].reason, /commit/);
  assert.equal(r.reviewMd, null);
  assert.equal(r.consensus, 'FAIL');
});

test('review round: writeMismatch accepts the outcome as written and names a wrong verdict or commit', () => {
  const o = { reviewer: cq, verdict: 'rejected', commit: SHA };
  assert.equal(writeMismatch(o, { written: true, verdict: 'rejected', commit: SHA }), null);
  assert.match(writeMismatch(o, { written: true, verdict: 'approved', commit: SHA }), /verdict/);
  assert.match(writeMismatch(o, { written: true, verdict: 'rejected', commit: SHA2 }), /commit/);
});

test('review round: VERIFIERS lives once in the rules section: verifyJobs, groupVotes, decide and the wording follow it', async () => {
  assert.equal(VERIFIERS, 3);
  const args = baseArgs();
  const passed = [{ entry: args.bench[0], stage1: validateStage1(cq, stage1Of(cq, [finding(), finding({ id: 'F2', severity: 'nit' })]), SHA) }];
  const jobs = verifyJobs(args, passed);
  assert.deepEqual(jobs.map((j) => `${j.reviewer} ${j.id} ${j.k}`), [1, 2, 3].map((k) => `${cq} F1 ${k}`));
  assert.deepEqual(groupVotes(jobs, ['a', 'b', 'c']), { [cq]: { F1: ['a', 'b', 'c'] } });

  const source = readFileSync(SCRIPT, 'utf8');
  const five = join(tmpFolder('devkit-review-round-five-'), 'five.js');
  writeFileSync(five, source.replace('const VERIFIERS = 3;', 'const VERIFIERS = 5;'));
  const rules = loadRules(five);
  assert.equal(rules.VERIFIERS, 5);
  assert.equal(rules.verifyJobs(args, passed).length, 5);
  const votes = (n) => Array.from({ length: 5 }, (_, i) => (i < n ? refute(`e${i}`) : keep()));
  assert.equal(rules.decide(votes(2)).refuted, false);
  assert.equal(rules.decide(votes(3)).refuted, true);
  const outcome = rules.outcomeOf(args, passed[0].stage1, { F1: votes(3) });
  assert.equal(outcome.voteFailures, 0);
  const text = rules.consolidate({ args, outcomes: [outcome], failed: [], notes: [] }).text;
  assert.match(text, /\(3 of 5\)/);

  // nothing outside the rules section holds the count, the job loop or the majority
  const outside = (text) => text.replace(/\/\/ ---- rules: begin[\s\S]*\/\/ ---- rules: end/, '');
  for (const file of [SCRIPT, CLI]) {
    const rest = outside(readFileSync(file, 'utf8'));
    assert.ok(!/<=\s*3\b|>=\s*2\b|\bof 3\b/.test(rest), `${file} holds the verifier count outside the rules section`);
  }
});

test('review round: workflow rejects invalid args with the review input invalid prefix before any agent runs', async () => {
  const h = harness({ respond: responder({ stage1: {} }) });
  await assert.rejects(h.run(baseArgs({ structural: 'FAIL' })), /^Error: review input invalid: /);
  await assert.rejects(h.run(undefined), /^Error: review input invalid: /);
  assert.equal(h.calls.length, 0);
});

// ---- the CLI of the agents path ---------------------------------------

const scratch = tmpFolder('devkit-review-round-cli-');
let seq = 0;
function cli(sub, input, { raw = false, cwd, env } = {}) {
  const file = join(scratch, `in-${seq += 1}.json`);
  writeFileSync(file, raw ? input : JSON.stringify(input));
  const r = spawnNodeSync(process.execPath, [CLI, sub, '--input', file], { encoding: 'utf8', cwd, env });
  let json = null;
  try { json = JSON.parse(r.stdout); } catch { /* not JSON */ }
  return { status: r.status, stdout: r.stdout, stderr: r.stderr, json };
}
const fenced = (value, prose = 'Reviewed.') => `${prose}\n\n\`\`\`json\n${JSON.stringify(value)}\n\`\`\`\n`;

test('review round: cli stage1 gives one job per bench entry with its agent type and prompt', () => {
  const args = baseArgs({ preamble: 'PRE', bench: bench(cq, tc, ar) });
  const r = cli('stage1', { args });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json.jobs.map((j) => [j.reviewer, j.agentType]), [cq, tc, ar].map((n) => [n, `devkit-core:${n}`]));
  assert.ok(r.json.jobs.every((j) => j.prompt.startsWith('PRE\n\n') && /write no file/.test(j.prompt)));
});

test('review round: cli verify makes three jobs per finding to verify and reports a reviewer without a usable block', () => {
  const args = baseArgs({ bench: bench(cq, tc, ar) });
  const r = cli('verify', { args, stage1: { [cq]: stage1Of(cq, mixed()), [tc]: fenced(stage1Of(tc, [finding()])), [ar]: 'I reviewed it and found nothing to say.' } });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json.jobs.map((j) => `${j.reviewer} ${j.id} ${j.k}`), [
    ...['F1', 'F2'].flatMap((id) => [1, 2, 3].map((k) => `${cq} ${id} ${k}`)),
    ...[1, 2, 3].map((k) => `${tc} F1 ${k}`),
  ]);
  assert.ok(r.json.jobs.every((j) => j.agentType === 'devkit-core:finding-verifier' && /refute/i.test(j.prompt)));
  assert.deepEqual(r.json.failed, [{ reviewer: ar, stage: 'review', error: `review stage failed: ${ar} review` }]);
});

test('review round: cli reads the last fenced json block of a text value', () => {
  const first = stage1Of(cq, [finding({ text: 'FIRST' })]);
  const last = stage1Of(cq, [finding({ text: 'LAST' })]);
  const text = `${fenced(first, 'draft')}\nmore prose\n${fenced(last, 'final')}`;
  const r = cli('outcomes', { args: baseArgs(), stage1: { [cq]: text }, votes: {} });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.json.outcomes[0].lines[0], /LAST/);
});

test('review round: cli outcomes decides from objects, text and null votes and counts the verifiers that failed', () => {
  const args = baseArgs();
  const r = cli('outcomes', { args, stage1: { [cq]: stage1Of(cq, [finding(), finding({ id: 'F2', text: 'two' })]) }, votes: {
    [`${cq}#F1`]: [refute('e1'), fenced(refute('e2')), null],
    [`${cq}#F2`]: [null, 'no block here', keep()],
  } });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json.outcomes[0].findings.map((f) => f.status), ['refuted', 'open']);
  assert.equal(r.json.outcomes[0].verdict, 'rejected');
  assert.equal(r.json.verifiersFailed, 3);
  assert.deepEqual(r.json.failed, []);
});

test('review round: cli outcomes lists a reviewer whose stage 1 is unusable as failed', () => {
  const r = cli('outcomes', { args: baseArgs({ bench: bench(cq, tc) }), stage1: { [cq]: null, [tc]: stage1Of(tc, []) }, votes: {} });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json.failed.map((f) => f.error), [`review stage failed: ${cq} review`]);
  assert.deepEqual(r.json.outcomes.map((o) => o.reviewer), [tc]);
});

test('review round: cli consolidate returns the consensus and the review.md section', () => {
  const args = baseArgs({ path: 'agents' });
  const outcome = outcomeOf(args, validateStage1(cq, stage1Of(cq, []), SHA), {});
  const r = cli('consolidate', { args, outcomes: [outcome], failed: [], notes: ['completed with the Agent tool: x'] });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.json.consensus, 'PASS');
  assert.match(r.json.text, /^Path: agents /m);
  assert.match(r.json.text, /^- completed with the Agent tool: x$/m);
});

test('review round: cli usage errors exit 3 with the review usage prefix', () => {
  const unknown = spawnNodeSync(process.execPath, [CLI, 'explode', '--input', 'x.json'], { encoding: 'utf8' });
  assert.equal(unknown.status, 3);
  assert.match(unknown.stderr, /^review usage: /);
  const none = spawnNodeSync(process.execPath, [CLI], { encoding: 'utf8' });
  assert.equal(none.status, 3);
  assert.match(none.stderr, /^review usage: /);
  const noInput = spawnNodeSync(process.execPath, [CLI, 'stage1'], { encoding: 'utf8' });
  assert.equal(noInput.status, 3);
  assert.match(noInput.stderr, /^review usage: .*--input/);
  const missing = spawnNodeSync(process.execPath, [CLI, 'stage1', '--input', join(scratch, 'nope.json')], { encoding: 'utf8' });
  assert.equal(missing.status, 3);
  assert.match(missing.stderr, /^review usage: /);
});

test('review round: cli input errors exit 3 with the review input invalid prefix', () => {
  for (const [sub, input] of [
    ['stage1', { args: baseArgs({ round: 9 }) }],
    ['verify', { args: baseArgs({ bench: [] }), stage1: {} }],
    ['outcomes', { args: baseArgs(), stage1: { [cq]: stage1Of(cq, [finding()]) }, votes: { [`${cq}#F1`]: [7, 8, 9] } }],
    ['consolidate', { args: baseArgs({ structural: 'FAIL' }), outcomes: [], failed: [], notes: [] }],
    ['stage1', {}],
  ]) {
    const r = cli(sub, input);
    assert.equal(r.status, 3, `${sub}: ${r.stderr}`);
    assert.match(r.stderr, /^review input invalid: /, sub);
  }
  const bad = cli('stage1', '{ not json', { raw: true });
  assert.equal(bad.status, 3);
  assert.match(bad.stderr, /^review input invalid: /);
});

test('review round: cli check-file exits 0 for a file written from the outcome', () => {
  const o = fileOutcome();
  const file = writeVerdictFile(o);
  const r = cli('check-file', { file, outcome: o });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json, { ok: true });
});

function fileOutcome() {
  const args = baseArgs();
  return outcomeOf(args, validateStage1(cq, stage1Of(cq, [finding(), finding({ id: 'F2', severity: 'blocking', text: 'two' }), finding({ id: 'F3', severity: 'nit', text: 'n' })]), SHA), { F1: [refute('e1'), refute('e2'), keep()], F2: [keep(), keep(), keep()] });
}
function writeVerdictFile(o, { verdict = o.verdict, commit = `Commit: ${o.commit}`, lines = o.lines } = {}) {
  const file = join(scratch, `verdict-${seq += 1}.md`);
  writeFileSync(file, `Verdict: ${verdict}\n${commit}\n\n${o.heading}\n\n### Findings\n${lines.join('\n')}\n\n${o.sections}\n`);
  return file;
}

test('review round: cli check-file exits 2 with the mismatch prefix for a missing file, line 1, line 2 and a missing refuted line', () => {
  const o = fileOutcome();
  assert.equal(o.verdict, 'rejected');
  const cases = {
    missing: join(scratch, 'does-not-exist.md'),
    'line 1': writeVerdictFile(o, { verdict: 'approved' }),
    'line 2': writeVerdictFile(o, { commit: `Commit: ${SHA2}` }),
    'uncommitted marker': writeVerdictFile(o, { commit: `Commit: ${SHA} (uncommitted changes)` }),
    'refuted line': writeVerdictFile(o, { lines: o.lines.filter((l) => !/refuted:/.test(l)) }),
    'reworded blocking line': writeVerdictFile(o, { lines: o.lines.map((l) => l.replace('two', 'TWO')) }),
  };
  for (const [what, file] of Object.entries(cases)) {
    const r = cli('check-file', { file, outcome: o });
    assert.equal(r.status, 2, `${what}: ${r.stderr}`);
    assert.match(r.stderr, new RegExp(`^review file mismatch: ${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}: `), what);
  }
  const nit = writeVerdictFile(o, { lines: o.lines.filter((l) => !l.startsWith('- [nit]')) });
  assert.equal(cli('check-file', { file: nit, outcome: o }).status, 0, 'a nit is not checked');
});

test('review round: cli equals the workflow for the same fixtures, except the path (AC-5)', async () => {
  const stage1 = { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding({ text: 'tc finding' }), finding({ id: 'F2', severity: 'nit', text: 'tc nit' })]) };
  const votes = {
    [`${cq} F1`]: [refute('e1'), refute('e2'), keep()],
    [`${cq} F2`]: [refute('e1'), { refuted: true, evidence: '' }, null],
    [`${tc} F1`]: [null, null, null],
  };
  const h = harness({ respond: responder({ stage1, votes }) });
  const viaWorkflow = await h.run(baseArgs({ bench: bench(cq, tc) }));

  const args = baseArgs({ bench: bench(cq, tc), path: 'agents' });
  assert.equal(cli('stage1', { args }).status, 0);
  const verify = cli('verify', { args, stage1 });
  assert.equal(verify.status, 0, verify.stderr);
  assert.equal(verify.json.jobs.length, h.calls.filter((c) => c.phase === 'verify').length);
  const asVotes = {};
  for (const [key, list] of Object.entries(votes)) asVotes[key.replace(' ', '#')] = list;
  const outcomes = cli('outcomes', { args, stage1, votes: asVotes });
  assert.equal(outcomes.status, 0, outcomes.stderr);
  assert.deepEqual(outcomes.json.outcomes, JSON.parse(JSON.stringify(viaWorkflow.outcomes)));
  assert.equal(outcomes.json.verifiersFailed, viaWorkflow.verifiersFailed);
  const notes = outcomes.json.verifiersFailed ? [`verifiers failed: ${outcomes.json.verifiersFailed}`] : [];
  const consolidated = cli('consolidate', { args, outcomes: outcomes.json.outcomes, failed: outcomes.json.failed, notes });
  assert.equal(consolidated.status, 0, consolidated.stderr);
  assert.match(consolidated.json.text, /^Path: agents /m);
  assert.equal(consolidated.json.text.replace('Path: agents', 'Path: workflow'), viaWorkflow.reviewMd);
  assert.equal(consolidated.json.consensus, viaWorkflow.consensus);
});

// ---- review-writer-prompt: the head and a complete stage-1 answer (AC-4, AC-5) ----

const PADDED = `${SHA.slice(0, 7)}${'0'.repeat(33)}`;
const failedAs = (reviewer) => ({ reviewer, stage: 'review', error: `review stage failed: ${reviewer} review` });

test('review-writer-prompt AC-4 every command that takes args exits 3 without a head or with a 7-character one', () => {
  const noHead = baseArgs();
  delete noHead.head;
  const inputs = (args) => ({
    stage1: { args },
    verify: { args, stage1: { [cq]: stage1Of(cq, []) } },
    outcomes: { args, stage1: { [cq]: stage1Of(cq, []) }, votes: {} },
    consolidate: { args, outcomes: [], failed: [], notes: [] },
  });
  for (const args of [noHead, baseArgs({ head: SHA.slice(0, 7) })]) {
    for (const [sub, input] of Object.entries(inputs(args))) {
      const r = cli(sub, input);
      assert.equal(r.status, 3, `${sub} ${JSON.stringify(args.head)}: ${r.stderr}`);
      assert.match(r.stderr, /^review input invalid: /, sub);
    }
  }
});

test('review-writer-prompt AC-4 validateArgs and validateStage1 refuse a head that is not 40 hex', () => {
  const noHead = baseArgs();
  delete noHead.head;
  assert.throws(() => validateArgs(noHead), /^Error: review input invalid: args\.head/);
  assert.throws(() => validateArgs(baseArgs({ head: SHA.toUpperCase() })), /^Error: review input invalid: args\.head/);
  assert.throws(() => validateStage1(cq, stage1Of(cq, []), SHA.slice(0, 7)), /^Error: review input invalid: head must be a full 40 hex sha/);
  assert.throws(() => validateStage1(cq, stage1Of(cq, [])), /^Error: review input invalid: head must be a full 40 hex sha/);
  assert.equal(validateStage1(cq, stage1Of(cq, []), SHA).commit, SHA);
});

test('review-writer-prompt AC-4 the workflow throws before any agent runs when args have no head', async () => {
  const h = harness({ respond: responder({ stage1: {} }) });
  const noHead = baseArgs();
  delete noHead.head;
  await assert.rejects(h.run(noHead), /^Error: review input invalid: /);
  assert.equal(h.calls.length, 0);
});

test('review-writer-prompt AC-4 a commit that is not HEAD names both shas and fails the stage', () => {
  assert.throws(() => validateStage1(cq, stage1Of(cq, [], { commit: SHA2 }), SHA), (e) => e.message === `review input invalid: ${cq}: commit ${SHA2} is not HEAD ${SHA}`);
});

test('review-writer-prompt AC-4 a padded short sha fails stage 1 on cli verify and cli outcomes, with no job and no outcome', () => {
  const args = baseArgs({ bench: bench(cq, tc) });
  const stage1 = { [cq]: stage1Of(cq, [finding()], { commit: PADDED }), [tc]: stage1Of(tc, [finding()]) };
  const verify = cli('verify', { args, stage1 });
  assert.equal(verify.status, 0, verify.stderr);
  assert.deepEqual(verify.json.failed, [failedAs(cq)]);
  assert.ok(verify.json.jobs.every((j) => j.reviewer === tc));
  const outcomes = cli('outcomes', { args, stage1, votes: {} });
  assert.equal(outcomes.status, 0, outcomes.stderr);
  assert.deepEqual(outcomes.json.failed, [failedAs(cq)]);
  assert.deepEqual(outcomes.json.outcomes.map((o) => o.reviewer), [tc]);
});

test('review-writer-prompt AC-4 a padded short sha fails stage 1 on the workflow, with no verifier, no writer and no review.md', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, [finding()], { commit: PADDED }), [tc]: stage1Of(tc, []) } }) });
  const r = await h.run(baseArgs({ bench: bench(cq, tc) }));
  assert.deepEqual(r.failed, [failedAs(cq)]);
  assert.equal(r.reviewMd, null);
  assert.ok(h.calls.every((c) => c.phase === 'review' || c.label.startsWith(tc)));
  assert.deepEqual(r.outcomes.map((o) => o.reviewer), [tc]);
});

test('review-writer-prompt AC-4 the commit of HEAD passes on both paths', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, []) } }) });
  assert.deepEqual((await h.run(baseArgs())).failed, []);
  assert.deepEqual(cli('verify', { args: baseArgs(), stage1: { [cq]: stage1Of(cq, []) } }).json.failed, []);
});

const partials = {
  'a path in notRead': { notRead: ['src/b.ts'] },
  'an empty read while not declined': { read: [] },
  'no read key': { read: undefined },
  'no notRead key': { notRead: undefined },
  'a blank path in read': { read: ['a.mjs', ' '] },
  'a read that is not a list': { read: 'a.mjs' },
  'a notRead that is not a list': { notRead: 'none' },
};

test('review-writer-prompt AC-5 a partial answer is refused with the matching message', () => {
  const message = (over) => { try { validateStage1(cq, stage1Of(cq, [], over), SHA); return null; } catch (e) { return e.message; } };
  assert.equal(message(partials['a path in notRead']), `review input invalid: ${cq}: partial review: not read src/b.ts`);
  assert.equal(message({ notRead: ['a', 'b', 'c', 'd'] }), `review input invalid: ${cq}: partial review: not read a, b, c`);
  assert.equal(message(partials['an empty read while not declined']), `review input invalid: ${cq}: partial review: nothing read`);
  assert.equal(message(partials['no read key']), `review input invalid: ${cq}: read must be a list of paths`);
  assert.equal(message(partials['no notRead key']), `review input invalid: ${cq}: notRead must be a list of paths`);
  assert.equal(message(partials['a blank path in read']), `review input invalid: ${cq}: read must be a list of paths`);
});

test('review-writer-prompt AC-5 a partial answer fails its review stage on the cli, before the verify stage', () => {
  for (const [what, over] of Object.entries(partials)) {
    const args = baseArgs({ bench: bench(cq, tc) });
    const stage1 = { [cq]: stage1Of(cq, [finding()], over), [tc]: stage1Of(tc, [finding()]) };
    const verify = cli('verify', { args, stage1 });
    assert.equal(verify.status, 0, `${what}: ${verify.stderr}`);
    assert.deepEqual(verify.json.failed, [failedAs(cq)], what);
    assert.ok(verify.json.jobs.every((j) => j.reviewer === tc), what);
    const outcomes = cli('outcomes', { args, stage1, votes: {} });
    assert.deepEqual(outcomes.json.failed, [failedAs(cq)], what);
    assert.deepEqual(outcomes.json.outcomes.map((o) => o.reviewer), [tc], what);
  }
});

test('review-writer-prompt AC-5 a partial answer fails its review stage on the workflow, with no verifier and no writer', async () => {
  for (const [what, over] of Object.entries(partials)) {
    const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, [finding()], over), [tc]: stage1Of(tc, []) } }) });
    const r = await h.run(baseArgs({ bench: bench(cq, tc) }));
    assert.deepEqual(r.failed, [failedAs(cq)], what);
    assert.equal(r.reviewMd, null, what);
    assert.ok(h.calls.every((c) => c.phase === 'review' || c.label.startsWith(tc)), what);
  }
});

test('review-writer-prompt AC-5 a declined reviewer that read nothing passes as declined on both paths', async () => {
  const declined = stage1Of(cq, [], { declined: true, read: [], notRead: [] });
  const viaCli = cli('outcomes', { args: baseArgs(), stage1: { [cq]: declined }, votes: {} });
  assert.deepEqual(viaCli.json.failed, []);
  assert.equal(viaCli.json.outcomes[0].verdict, 'declined');
  const h = harness({ respond: responder({ stage1: { [cq]: declined }, writes: { [cq]: { written: true, verdict: 'declined', commit: SHA } } }) });
  const r = await h.run(baseArgs());
  assert.deepEqual(r.failed, []);
  assert.equal(r.outcomes[0].verdict, 'declined');
});

test('review-writer-prompt AC-5 read and notRead are not kept in the outcome', () => {
  const s = validateStage1(cq, stage1Of(cq, []), SHA);
  assert.ok(!('read' in s) && !('notRead' in s));
});

// ---- review-writer-prompt: what the stage-1 prompt asks (AC-2, AC-3) ----

test('review-writer-prompt AC-2 the stage-1 prompt says fixed in names exactly one sha and the other form is refuted', () => {
  const entry = bench(cq)[0];
  const p = reviewerPrompt(baseArgs(), entry);
  assert.match(p, /fixed in <sha>, naming exactly one sha, the commit that holds the fix, or refuted: <evidence>; never name two shas\./);
  assert.match(p, /disposition: null or "fixed in <one sha>" or "refuted: <evidence>"/);
  const withPrevious = reviewerPrompt(baseArgs({ round: 2 }), { reviewer: cq, previous: 'x/reviews/cq.md', range: null });
  assert.match(withPrevious, /\(fixed in <one sha>, the commit that holds the fix, or refuted: <evidence>\)/);
  assert.equal(STAGE1_SCHEMA.properties.findings.items.properties.disposition.description, 'null, "fixed in <one sha>" or "refuted: <evidence>"');
});

test('review-writer-prompt AC-2 two shas in a disposition fail stage 1 on both paths', async () => {
  const two = stage1Of(cq, [finding({ disposition: 'fixed in abc1234 and def5678' })]);
  assert.throws(() => validateStage1(cq, two, SHA), /^Error: review input invalid: /);
  assert.deepEqual(cli('verify', { args: baseArgs(), stage1: { [cq]: two } }).json.failed, [failedAs(cq)]);
  const h = harness({ respond: responder({ stage1: { [cq]: two } }) });
  assert.deepEqual((await h.run(baseArgs())).failed, [failedAs(cq)]);
});

test('review-writer-prompt AC-3 the stage-1 prompt asks for git rev-parse HEAD, read, notRead and a sections without Verdict or Commit lines', () => {
  const p = reviewerPrompt(baseArgs(), bench(cq)[0]);
  assert.match(p, /Run git rev-parse HEAD in the worktree and put the full sha it prints in commit; the round refuses any other value, a short sha padded with zeros included\./);
  assert.match(p, /List in read every repo-relative path you opened, and in notRead every path of your remit you did not open/);
  assert.match(p, /sections holds neither a Verdict: line nor a Commit: line: stage 3 writes both\./);
  assert.match(p, /commit: "<the full sha git rev-parse HEAD printed>"/);
  assert.match(p, /read: \["<repo-relative path you opened>"\], notRead: \["<path of your remit you did not open>"\]/);
  assert.match(p, /sections: "<the rest of your output as Markdown, without the findings list and without a Verdict: or Commit: line>"/);
  assert.ok(p.indexOf('write no file') < p.indexOf('Run git rev-parse HEAD') && p.indexOf('sections holds neither') < p.indexOf('End your reply'));
});

test('review round: the stage-1 prompt tells the reviewer to run tests in the foreground and leave no background command', () => {
  const p = reviewerPrompt(baseArgs(), bench(cq)[0]);
  assert.match(p, /write no file: a later stage writes your verdict file\. Run every test in the foreground and give your answer when it ends: start no background command and leave none running\./);
  assert.ok(p.indexOf('Run every test in the foreground') < p.indexOf('Run git rev-parse HEAD'));
});

test('review-writer-prompt AC-3 the stage-1 prompt does not carry args.head', () => {
  const head = 'c0ffee'.repeat(6) + 'abcd';
  assert.equal(head.length, 40);
  const p = reviewerPrompt(baseArgs({ head }), bench(cq)[0]);
  assert.ok(!p.includes(head));
  assert.ok(!p.includes(head.slice(0, 7)));
});

test('review-writer-prompt AC-3 STAGE1_SCHEMA requires both lists and describes commit and sections', () => {
  assert.ok(STAGE1_SCHEMA.required.includes('read') && STAGE1_SCHEMA.required.includes('notRead'));
  for (const k of ['read', 'notRead']) {
    assert.equal(STAGE1_SCHEMA.properties[k].type, 'array');
    assert.deepEqual(STAGE1_SCHEMA.properties[k].items, { type: 'string' });
  }
  assert.equal(STAGE1_SCHEMA.properties.commit.description, 'the full 40 hex sha git rev-parse HEAD prints');
  assert.match(STAGE1_SCHEMA.properties.sections.description, /without a Verdict: or Commit: line$/);
});

// ---- review-writer-prompt: one Verdict line and one Commit line (AC-6, AC-7) ----

const OWN_LINES = `Verdict: approved\nCommit: ${SHA}\n\n## Notes\nBody`;
const headerLinesOf = (text) => text.split('\n').filter((l) => /^\s*(Verdict|Commit):/.test(l));

test('review-writer-prompt AC-6 isHeaderLine and withoutHeaderLines remove plain and indented lines and nothing else', () => {
  assert.equal(isHeaderLine('Verdict: approved'), true);
  assert.equal(isHeaderLine('  Commit: abc'), true);
  assert.equal(isHeaderLine('\tVerdict: x'), true);
  assert.equal(isHeaderLine('verdict: approved'), false);
  assert.equal(isHeaderLine('- Verdict: approved'), false);
  assert.equal(isHeaderLine('The Verdict: is'), false);
  assert.equal(withoutHeaderLines(OWN_LINES), '\n## Notes\nBody');
  const clean = 'one\n\n  two  \nthree\n';
  assert.equal(withoutHeaderLines(clean), clean, 'a text without such lines stays byte-identical');
});

test('review-writer-prompt AC-6 the outcome sections hold no Verdict or Commit line, plain or indented', () => {
  for (const sections of [OWN_LINES, `## Notes\n  Verdict: rejected\nBody\n\tCommit: ${SHA}`]) {
    const s = validateStage1(cq, stage1Of(cq, [], { sections }), SHA);
    assert.deepEqual(headerLinesOf(s.sections), []);
    assert.match(s.sections, /## Notes/);
    const o = outcomeOf(baseArgs(), s, {});
    assert.deepEqual(headerLinesOf(o.sections), []);
  }
});

test('review-writer-prompt AC-6 the writer prompt names Verdict only on line 1 and Commit only on line 2', () => {
  const s = validateStage1(cq, stage1Of(cq, [finding({ severity: 'nit' })], { sections: OWN_LINES }), SHA);
  const o = outcomeOf(baseArgs(), s, {});
  const prompt = writerPrompt(baseArgs(), o);
  const named = prompt.split('\n').filter((l) => /Verdict:|Commit:/.test(l));
  assert.deepEqual(named.map((l) => l.split(':')[0]), ['line 1', 'line 2']);
  assert.ok(prompt.includes('## Notes\nBody'));
});

test('review-writer-prompt AC-6 a file written from the writer prompt has one of each line and passes check-file', () => {
  const s = validateStage1(cq, stage1Of(cq, [finding({ severity: 'nit' })], { sections: OWN_LINES }), SHA);
  const o = outcomeOf(baseArgs(), s, {});
  const file = writeVerdictFile(o);
  const text = readFileSync(file, 'utf8');
  assert.equal(text.split('\n').filter((l) => l.startsWith('Verdict:')).length, 1);
  assert.equal(text.split('\n').filter((l) => l.startsWith('Commit:')).length, 1);
  assert.equal(cli('check-file', { file, outcome: o }).status, 0);
});

// ---- review-writer-isolated-worktree: the heredoc route when the Write tool refuses the path ----

// The prompt of the fixed outcome below, as the plan base built it (before the route line), as a literal.
const PROMPT_BEFORE_ROUTE = [
  'This is stage 3 of a staged review round for change demo (round 1 of 2). Do not review again.',
  'Write your verdict file openspec/changes/demo/reviews/code-quality-reviewer.md, overwriting it, and write nothing else.',
  'Do not change, add or drop a finding, and do not reword a line. The file is, in this order:',
  'line 1: exactly Verdict: approved (the round computed it: approved only when no blocking or important finding is left open)',
  'line 2: Commit: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  'a blank line, then this heading line:',
  '## code-quality-reviewer - demo',
  'a blank line, then the line: ### Findings',
  'then these lines, verbatim:',
  '- [nit] a.mjs:1 — a thing is wrong',
  'then a blank line, then this text, verbatim:',
  'Some section.',
  'then a blank line, then the line: ### Summary',
  'then this line, verbatim, as the last line of the file:',
  '- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none',
  'End your reply with one fenced json block: { written: boolean, verdict: "<the verdict you wrote>", commit: "<the sha on line 2>" }.',
  '',
].join('\n');

// Invariant: every writer prompt gives the heredoc route on the line right after its verdict path line, once, and the rest of the prompt is the one the round gave before.
// Layer: the rules' writerPrompt, outcomeOf and the check-file subcommand, loaded through review-round.mjs. Suite: review-round.test.mjs, run by `node scripts/test-suite.mjs`.
test('review-writer-isolated-worktree AC-1 AC-3 the writer prompt gives the heredoc route right after the verdict path, for every outcome', () => {
  const sec = 'security-reviewer';
  const cases = [
    ['approved', baseArgs(), outcomeOf(baseArgs(), validateStage1(cq, stage1Of(cq, [finding({ severity: 'nit' })]), SHA), {}), cq, 'reviews'],
    ['rejected', baseArgs(), outcomeOf(baseArgs(), validateStage1(cq, stage1Of(cq, [finding()]), SHA), {}), cq, 'reviews'],
    ['declined', baseArgs({ bench: bench(sec) }), outcomeOf(baseArgs({ bench: bench(sec) }), validateStage1(sec, stage1Of(sec, [], { declined: true }), SHA), {}), sec, 'reviews'],
    ['approved', baseArgs({ verdictDir: 'reviews/resolution' }), outcomeOf(baseArgs({ verdictDir: 'reviews/resolution' }), validateStage1(cq, stage1Of(cq, []), SHA), {}), cq, 'reviews/resolution'],
  ];
  for (const [verdict, args, o, reviewer, dir] of cases) {
    assert.equal(o.verdict, verdict);
    const file = `openspec/changes/demo/${dir}/${reviewer}.md`;
    const prompt = writerPrompt(args, o);
    const lines = prompt.split('\n');
    const at = lines.indexOf(`Write your verdict file ${file}, overwriting it, and write nothing else.`);
    assert.ok(at >= 0, `${verdict} ${dir}: the verdict path line is missing`);
    assert.equal(lines[at + 1], routeLine(file), `${verdict} ${dir}: the route line is not right after the verdict path line`);
    assert.equal(lines.filter((l) => l === routeLine(file)).length, 1);
    assert.ok(!/Verdict:|Commit:/.test(lines[at + 1]));
    if (dir === 'reviews/resolution') assert.ok(!prompt.includes(`demo/reviews/${reviewer}.md`));
  }
  const o = outcomeOf(baseArgs(), validateStage1(cq, stage1Of(cq, [finding({ severity: 'nit' })]), SHA), {});
  const file = 'openspec/changes/demo/reviews/code-quality-reviewer.md';
  assert.equal(writerPrompt(baseArgs(), o).replace(routeLine(file) + '\n', ''), PROMPT_BEFORE_ROUTE);
  const written = writeVerdictFile(o);
  assert.equal(cli('check-file', { file: written, outcome: o }).status, 0);
});

// Invariant: the test file holds no copy of the route sentence and declares no routeLine of its own.
// Layer: the test file's own text. Suite: review-round.test.mjs, run by `node scripts/test-suite.mjs`.
test('review-round-route-wording AC-3 the test file holds no copy of the route sentence', () => {
  const text = readFileSync(fileURLToPath(import.meta.url), 'utf8');
  assert.ok(!text.includes(['refuses', 'that', 'path'].join(' ')), 'the test file holds the route phrase');
  const own = new RegExp('\\b(?:const|let|var|function)\\s+' + 'route' + 'Line\\b');
  assert.ok(!text.split('\n').some((l) => own.test(l)), 'the test file declares its own routeLine');
});

// Invariant: the route line says the heredoc delimiter is quoted and the redirection target is that same path, unquoted; the heredoc opening comes once, before its closing instruction.
// Layer: the rules' routeLine, loaded through review-round.mjs. Suite: review-round.test.mjs, run by `node scripts/test-suite.mjs`.
test('review-round-route-prompt-wording AC-1 AC-2 the route line says the delimiter is quoted and the target unquoted, the heredoc opening once before its closing', () => {
  const f = 'openspec/changes/demo/reviews/code-quality-reviewer.md';
  const route = routeLine(f);
  const opening = `cat > ${f} <<'DEVKIT_VERDICT_EOF'`;
  const closing = 'then DEVKIT_VERDICT_EOF alone on its line';
  const target = 'whose redirection target is that same path, unquoted';
  assert.equal(route.split(opening).length - 1, 1, 'the heredoc opening is not there exactly once');
  assert.equal(route.split(closing).length - 1, 1, 'the closing instruction is not there exactly once');
  assert.ok(route.indexOf(closing) > route.indexOf(opening) + opening.length - 1, 'the closing instruction is not after the opening');
  assert.ok(route.includes('whose delimiter is quoted'), 'the line does not say the delimiter is quoted');
  assert.ok(route.includes(target), 'the line does not say the target is that same path, unquoted');
  assert.ok(route.indexOf(target) < route.indexOf(opening), 'the target wording is not before the opening');
  assert.ok(!route.includes('one quoted heredoc'), 'the line still says one quoted heredoc');
});

// Invariant: routeLine(file) is the line right after the verdict path line of a writer prompt, and holds the heredoc's opening and closing instructions for that file only.
// Layer: the rules' writerPrompt and routeLine. Suite: review-round.test.mjs, run by `node scripts/test-suite.mjs`.
test('review-round-route-wording AC-3 routeLine is the line right after the verdict path line of a writer prompt', () => {
  for (const dir of ['reviews', 'reviews/resolution']) {
    const args = baseArgs(dir === 'reviews' ? {} : { verdictDir: dir });
    const o = outcomeOf(args, validateStage1(cq, stage1Of(cq, dir === 'reviews' ? [finding({ severity: 'nit' })] : []), SHA), {});
    const file = `openspec/changes/demo/${dir}/${cq}.md`;
    const lines = writerPrompt(args, o).split('\n');
    const at = lines.indexOf(`Write your verdict file ${file}, overwriting it, and write nothing else.`);
    assert.ok(at >= 0, `${dir}: the verdict path line is missing`);
    assert.equal(lines[at + 1], routeLine(file), dir);
    const route = routeLine(file);
    assert.equal(route.split(`cat > ${file} <<'DEVKIT_VERDICT_EOF'`).length - 1, 1, dir);
    assert.ok(route.includes('then DEVKIT_VERDICT_EOF alone on its line'), dir);
    assert.ok(!route.endsWith('\n'), dir);
    assert.ok(!/Verdict:|Commit:/.test(route), dir);
    if (dir === 'reviews/resolution') assert.ok(!route.includes('demo/reviews/code-quality-reviewer.md'));
  }
});

// Invariant: the workflow write stage and the outcomes jobs carry the same route line for each reviewer, with and without a preamble.
// Layer: the Workflow script under the test harness and the outcomes CLI of review-round.mjs. Suite: review-round.test.mjs, run by `node scripts/test-suite.mjs`.
test('review-writer-isolated-worktree AC-2 the workflow write stage and the outcomes jobs carry the same heredoc route, with and without a preamble', async () => {
  const stage1 = { [cq]: stage1Of(cq, []), [tc]: stage1Of(tc, [finding({ text: 'tc finding' })]) };
  const votes = { [`${tc} F1`]: [keep(), keep(), keep()] };
  const asVotes = { [`${tc}#F1`]: votes[`${tc} F1`] };
  const routeOf = (prompt, reviewer) => {
    const lines = prompt.split('\n');
    const file = `openspec/changes/demo/reviews/${reviewer}.md`;
    const at = lines.indexOf(`Write your verdict file ${file}, overwriting it, and write nothing else.`);
    assert.ok(at >= 0, `${reviewer}: the verdict path line is missing`);
    return lines[at + 1];
  };
  for (const preamble of ['', 'PRE']) {
    const args = baseArgs({ bench: bench(cq, tc), preamble });
    const h = harness({ respond: responder({ stage1, votes }) });
    await h.run({ ...args, path: 'workflow' });
    const writers = h.calls.filter((c) => c.phase === 'write');
    const r = cli('outcomes', { args: { ...args, path: 'agents' }, stage1, votes: asVotes });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(writers.map((c) => c.agentType), [cq, tc].map((n) => `devkit-core:${n}`));
    assert.deepEqual(r.json.jobs.map((j) => j.reviewer), [cq, tc]);
    assert.deepEqual(r.json.outcomes.map((o) => o.verdict), ['approved', 'rejected']);
    [cq, tc].forEach((reviewer, i) => {
      const expected = routeLine(`openspec/changes/demo/reviews/${reviewer}.md`);
      assert.equal(routeOf(writers[i].prompt, reviewer), expected, `workflow ${reviewer} preamble ${JSON.stringify(preamble)}`);
      assert.equal(routeOf(r.json.jobs[i].prompt, reviewer), expected, `agents ${reviewer} preamble ${JSON.stringify(preamble)}`);
    });
    if (preamble) [...writers.map((c) => c.prompt), ...r.json.jobs.map((j) => j.prompt)].forEach((p) => assert.ok(p.startsWith('PRE\n\n')));
  }
});

test('review-writer-prompt AC-6 the workflow and the cli strip the same lines', async () => {
  const stage1 = { [cq]: stage1Of(cq, [], { sections: OWN_LINES }) };
  const h = harness({ respond: responder({ stage1 }) });
  const viaWorkflow = await h.run(baseArgs());
  const viaCli = cli('outcomes', { args: baseArgs(), stage1, votes: {} });
  assert.deepEqual(headerLinesOf(viaWorkflow.outcomes[0].sections), []);
  assert.equal(viaCli.json.outcomes[0].sections, viaWorkflow.outcomes[0].sections);
});

function checkWith(extra) {
  const o = fileOutcome();
  const file = join(scratch, `verdict-${seq += 1}.md`);
  writeFileSync(file, `Verdict: ${o.verdict}\nCommit: ${o.commit}\n\n${o.heading}\n\n### Findings\n${o.lines.join('\n')}\n\n${o.sections}\n${extra}`);
  return { file, r: cli('check-file', { file, outcome: o }) };
}

test('review-writer-prompt AC-7 check-file exits 2 for a later Verdict line and names its line number', () => {
  const { file, r } = checkWith('Verdict: rejected\n');
  assert.equal(r.status, 2, r.stderr);
  assert.ok(r.stderr.startsWith(`review file mismatch: ${file}: `), r.stderr);
  assert.match(r.stderr, /line \d+ begins with Verdict:, which only lines 1 and 2 may/);
  const n = readFileSync(file, 'utf8').split('\n').lastIndexOf('Verdict: rejected') + 1;
  assert.ok(r.stderr.includes(`line ${n} begins`), r.stderr);
});

test('review-writer-prompt AC-7 check-file exits 2 for a later Commit line, also when indented', () => {
  const plain = checkWith(`Commit: ${SHA}\n`);
  assert.equal(plain.r.status, 2, plain.r.stderr);
  assert.match(plain.r.stderr, /^review file mismatch: .*: line \d+ begins with Commit:, which only lines 1 and 2 may/);
  const indented = checkWith('  Commit: x\n');
  assert.equal(indented.r.status, 2, indented.r.stderr);
});

test('review-writer-prompt AC-7 check-file exits 0 for a file with no such line after line 2', () => {
  const { r } = checkWith('A line that mentions Verdict: in the middle.\n');
  assert.equal(r.status, 0, r.stderr);
});

// ---- review-writer-prompt: the writer jobs (AC-1) ----

test('review-writer-prompt AC-1 cli outcomes gives one writer job per outcome, in order, equal to the workflow write calls', async () => {
  const stage1 = { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding({ text: 'tc finding' })]) };
  const votes = { [`${cq} F1`]: [refute('e1'), refute('e2'), keep()], [`${tc} F1`]: [keep(), keep(), keep()] };
  const args = baseArgs({ bench: bench(cq, tc), path: 'agents', preamble: 'PRE' });
  const asVotes = Object.fromEntries(Object.entries(votes).map(([k, v]) => [k.replace(' ', '#'), v]));
  const r = cli('outcomes', { args, stage1, votes: asVotes });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json.jobs.map((j) => [j.reviewer, j.agentType]), [cq, tc].map((n) => [n, `devkit-core:${n}`]));
  assert.deepEqual(r.json.jobs.map((j) => j.reviewer), r.json.outcomes.map((o) => o.reviewer));
  r.json.jobs.forEach((j, i) => assert.equal(j.prompt, writerPrompt(args, r.json.outcomes[i])));
  const h = harness({ respond: responder({ stage1, votes }) });
  await h.run({ ...args, path: 'workflow' });
  const writers = h.calls.filter((c) => c.phase === 'write');
  assert.deepEqual(writers.map((c) => c.prompt), r.json.jobs.map((j) => j.prompt.replace('Path: agents', 'Path: workflow')));
  assert.deepEqual(writers.map((c) => c.agentType), r.json.jobs.map((j) => j.agentType));
});

test('review-writer-prompt AC-1 a failed reviewer has no writer job', () => {
  const r = cli('outcomes', { args: baseArgs({ bench: bench(cq, tc) }), stage1: { [cq]: null, [tc]: stage1Of(tc, []) }, votes: {} });
  assert.deepEqual(r.json.failed, [failedAs(cq)]);
  assert.deepEqual(r.json.jobs.map((j) => j.reviewer), [tc]);
});

test('review-writer-prompt AC-1 the other keys of cli outcomes keep their shape', () => {
  const r = cli('outcomes', { args: baseArgs(), stage1: { [cq]: stage1Of(cq, [finding()]) }, votes: { [`${cq}#F1`]: [keep(), null, null] } });
  assert.deepEqual(Object.keys(r.json), ['outcomes', 'failed', 'verifiersFailed', 'jobs']);
  assert.equal(r.json.verifiersFailed, 2);
  assert.deepEqual(r.json.jobs[0], { reviewer: cq, agentType: `devkit-core:${cq}`, prompt: writerPrompt(baseArgs(), r.json.outcomes[0]) });
});

test('review-writer-prompt AC-1 writeJobs maps outcomes to jobs and gives none for none', () => {
  assert.deepEqual(writeJobs(baseArgs(), []), []);
  const o = outcomeOf(baseArgs(), validateStage1(cq, stage1Of(cq, []), SHA), {});
  assert.deepEqual(writeJobs(baseArgs(), [o]), [{ reviewer: cq, agentType: `devkit-core:${cq}`, prompt: writerPrompt(baseArgs(), o) }]);
});

// ---- text (agents, skills, docs) ---------------------------------------

const ROOT = join(here, '..', '..', '..', '..', '..');
const readRoot = (p) => readFileSync(join(ROOT, p), 'utf8');
const REVIEWERS = ['code-quality', 'test-coverage', 'architecture', 'security', 'adr', 'spec'];

test('review round: text all six reviewer agents have the Staged round paragraph', () => {
  for (const r of REVIEWERS) {
    const body = readRoot(`plugins/core/agents/${r}-reviewer.md`);
    assert.match(body, /^### Staged round$/m, r);
    assert.ok(body.indexOf('### Staged round') < body.indexOf('\n## Output'), `${r}: inside the Verdict file section`);
  }
});

test('review round: text finding-verifier exists and its tools hold neither Write nor Edit', () => {
  const body = readRoot('plugins/core/agents/finding-verifier.md');
  const tools = /^tools:\s*(.*)$/m.exec(body)?.[1] ?? '';
  assert.match(body, /^name: finding-verifier$/m);
  assert.match(body, /^description: .*Use when/m);
  assert.match(body, /^model: sonnet$/m);
  assert.ok(tools.length > 0);
  assert.doesNotMatch(tools, /\bWrite\b|\bEdit\b/);
});

test('review round: text review-change names the script, the two paths and check-file', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  assert.match(s, /scripts\/review-round\.workflow\.js/);
  assert.match(s, /scriptPath/);
  assert.match(s, /`agents` path/);
  assert.match(s, /subagent_type: devkit-core:<reviewer>/);
  assert.match(s, /one message per stage/);
  assert.match(s, /check-file/);
  for (const sub of ['stage1', 'verify', 'outcomes', 'consolidate']) assert.ok(s.includes(`review-round.mjs ${sub}`), sub);
  const desc = /^description: (.*)$/m.exec(s)[1];
  assert.ok(desc.length < 520, `description is ${desc.length} characters`);
  assert.match(desc, /Use after/);
  assert.match(desc, /verif/);
  assert.doesNotMatch(s, /ADR 000\d|adr\/000\d/);
});

test('review round: text review-change holds the result-check row and runs the whole round on the agents path', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  const i = s.indexOf('Workflow result invalid');
  assert.ok(i > 0);
  assert.match(s.slice(i - 600, i + 600), /whole round[^.]*`agents` path|`agents` path[^.]*whole round/);
});

test('review round: text review-change holds the lost-round row and drops the busy mark', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  const i = s.indexOf('Workflow lost: no completion notice');
  assert.ok(i > 0);
  assert.match(s.slice(i - 900, i + 600), /busy mark/);
  assert.match(s.slice(i - 900, i + 600), /drop/);
});

test('review round: text the ship-change review row and the devkit skill review sentence name the Workflow tool, the agents path and the lost round', () => {
  const ship = readRoot('plugins/openspec/skills/ship-change/SKILL.md');
  const row = ship.split('\n').find((l) => l.startsWith('| `review` |'));
  assert.ok(row);
  assert.match(row, /Workflow tool/);
  assert.match(row, /`agents` path/);
  assert.match(row, /declares the round lost/);
  const fixRow = ship.split('\n').find((l) => l.startsWith('| `fix-review`'));
  assert.match(fixRow, /approved review/);
  const devkit = readRoot('plugins/openspec/skills/devkit/SKILL.md');
  const item = devkit.split('\n').find((l) => l.startsWith('- `review`'));
  assert.ok(item);
  assert.match(item, /`ship-change` `review` row/);
  assert.match(item, /Workflow tool/);
  assert.match(item, /`agents` path/);
  assert.match(item, /declared lost/);
});

test('review round: text docs/openspec-flow.md has the review round section and links ADR 0008', () => {
  const d = readRoot('docs/openspec-flow.md');
  assert.match(d, /^## The review round$/m);
  assert.ok(d.indexOf('## The review round') < d.indexOf('## The delivery contract'));
  assert.ok(d.includes('adr/0008-reviews-as-a-workflow.md'));
  assert.match(d.split('\n').find((l) => l.startsWith('| One writer per gate file')), /finding-verifier/);
  assert.match(d, /`Path: agents` on a typed turn|Path: agents.*typed turn/);
  assert.match(readRoot('plugins/core/README.md').split('\n').find((l) => l.startsWith('| Review |')), /verif/);
});

test('review-writer-prompt AC-3 text the six reviewer agents hold the same Stage 1 bullet, naming git rev-parse HEAD and no verdict line', () => {
  const bullets = REVIEWERS.map((r) => readRoot(`plugins/core/agents/${r}-reviewer.md`).split('\n').find((l) => l.startsWith('- **Stage 1 (review):**')));
  assert.ok(bullets.every((b) => b), 'every agent has the bullet');
  assert.equal(new Set(bullets).size, 1, 'the same text in all six');
  assert.match(bullets[0], /`git rev-parse HEAD`/);
  assert.match(bullets[0], /without your verdict line/);
  assert.match(bullets[0], /`fixed in` names one sha/);
  assert.doesNotMatch(bullets[0], /the verdict and the commit as you would write them/);
});

test('review-writer-prompt AC-4 text the review skill and the ship-change review row fill args.head from git rev-parse HEAD', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  const argsLine = s.split('\n').find((l) => l.startsWith('Build `args` first'));
  assert.ok(argsLine);
  assert.match(argsLine, /\bhead\b[^.]*`git rev-parse HEAD`/);
  assert.match(argsLine, /structural: "PASS"/);
  assert.match(s, /`args\.head`/);
  assert.match(s, /review stage failed: <r> review/);
  const row = readRoot('plugins/openspec/skills/ship-change/SKILL.md').split('\n').find((l) => l.startsWith('| `review` |'));
  assert.match(row, /`args\.head`/);
  assert.match(row, /`git rev-parse HEAD`/);
});

// Invariant: the `agents` path sends the jobs `outcomes` returns and never builds a writer prompt by hand; the file check refuses a `Verdict:` or `Commit:` line after line 2. Layer: the review-change skill's text (plugins/core/skills/review-change/SKILL.md). Suite: review-round. (helper-conductor-nits AC-3: marks, not sentences)
test('review-writer-prompt AC-1 text the review skill agents path sends the jobs of the outcomes command', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  const step = s.split('\n').find((l) => l.startsWith('3. `node <skill-dir>/scripts/review-round.mjs outcomes'));
  assert.ok(step);
  assert.match(step, /\{ outcomes, failed, verifiersFailed, jobs: \[\{ reviewer, agentType, prompt \}\] \}/);
  for (const m of ['never', 'writer', 'prompt', 'hand']) assert.ok(step.includes(m), m);
  const check = s.split('\n').find((l) => l.includes('review-round.mjs check-file --input <json>'));
  assert.ok(check, 'the check-file line');
  assert.match(check, /`Verdict:` or `Commit:` line after line 2/);
  const flow = readRoot('docs/openspec-flow.md');
  assert.match(flow, /no `Verdict:` or `Commit:` line after line 2/);
  assert.match(flow, /git rev-parse HEAD/);
});

// ---- jira-entry-followups: the round reads the uncommitted paths from git (AC-1, AC-2) ----

// Commits must not depend on a global git identity.
const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'devkit test', GIT_AUTHOR_EMAIL: 'test@devkit.invalid',
  GIT_COMMITTER_NAME: 'devkit test', GIT_COMMITTER_EMAIL: 'test@devkit.invalid',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
};
const gitIn = (root, ...args) => execGit(['-C', root, ...args], { encoding: 'utf8', env: GIT_ENV, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const putFiles = (root, files) => {
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), body);
  }
};
// A git worktree with one commit holding `files` (repo-relative path -> content).
function treeRepo(files) {
  const root = tmpFolder('devkit-review-round-tree-');
  gitIn(root, 'init', '-q', '-b', 'main');
  putFiles(root, files);
  gitIn(root, 'add', '-A');
  gitIn(root, 'commit', '-q', '-m', 'initial');
  return root;
}
const CHANGE = 'openspec/changes/demo';
const treeFiles = () => ({
  [`${CHANGE}/evidence.md`]: 'e\n', [`${CHANGE}/design.md`]: 'd\n', 'src/a.mjs': 'a\n', 'src/b.mjs': 'b\n', 'src/old.mjs': 'o\n', '.claude/settings.json': '{}\n',
});

test('jira-entry-followups AC-1 review-round tree lists no openspec path', () => {
  const root = treeRepo(treeFiles());
  putFiles(root, { [`${CHANGE}/evidence.md`]: 'e2\n', [`${CHANGE}/design.md`]: 'd2\n', [`${CHANGE}/notes.md`]: 'new\n' });
  const r = cli('tree', { root });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json, { head: gitIn(root, 'rev-parse', 'HEAD'), dirty: [] });
  assert.match(r.json.head, /^[0-9a-f]{40}$/);
});

test('jira-entry-followups AC-2 review-round tree lists every path that counts', () => {
  const root = treeRepo(treeFiles());
  putFiles(root, { 'src/a.mjs': 'a2\n', 'src/b.mjs': 'b2\n', 'src/new.mjs': 'n\n', '.claude/settings.json': '{"x":1}\n', [`${CHANGE}/evidence.md`]: 'e2\n' });
  gitIn(root, 'add', 'src/b.mjs');
  gitIn(root, 'mv', 'src/old.mjs', 'openspec/moved.mjs');
  const r = cli('tree', { root });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual([...r.json.dirty].sort(), ['.claude/settings.json', 'src/a.mjs', 'src/b.mjs', 'src/new.mjs', 'src/old.mjs']);
  assert.ok(r.json.dirty.every((p) => !p.startsWith('openspec/')), 'no openspec path');
  // neg: an untracked path under .claude/ alone does not count
  const only = treeRepo(treeFiles());
  putFiles(only, { '.claude/worktrees/x/a.txt': 'x\n' });
  assert.deepEqual(cli('tree', { root: only }).json.dirty, []);
});

test('jira-entry-followups AC-2 review-round tree refuses a root it cannot read', () => {
  const noRoot = 'review input invalid: root must be a path\n';
  for (const input of [{}, { root: 7 }, { root: '' }]) {
    const r = cli('tree', input);
    assert.equal(r.status, 3, JSON.stringify(input));
    assert.equal(r.stderr, noRoot, JSON.stringify(input));
    assert.equal(r.stdout, '', JSON.stringify(input));
  }
  // a folder under a ceiling, so no git repository above it is found
  const env = { ...GIT_ENV, GIT_CEILING_DIRECTORIES: dirname(scratch) };
  const noGit = tmpFolder('devkit-review-round-nogit-');
  const noCommit = tmpFolder('devkit-review-round-nocommit-');
  gitIn(noCommit, 'init', '-q', '-b', 'main');
  for (const root of [noGit, noCommit]) {
    const r = cli('tree', { root }, { env });
    assert.equal(r.status, 3, root);
    assert.equal(r.stderr, `review input invalid: ${root} is not a git worktree with a commit\n`, root);
    assert.equal(r.stdout, '', root);
  }
});

test('jira-entry-followups AC-2 review-round tree resolves a relative root', () => {
  const root = treeRepo(treeFiles());
  putFiles(root, { 'src/a.mjs': 'a2\n' });
  const absolute = cli('tree', { root });
  const relative = cli('tree', { root: '.' }, { cwd: root });
  assert.equal(relative.status, 0, relative.stderr);
  assert.deepEqual(relative.json, absolute.json);
  assert.deepEqual(relative.json.dirty, ['src/a.mjs']);
});

const dirtyMessage = /^Error: review input invalid: args\.dirty must be a list of paths$/;
const line2Of = (prompt) => prompt.split('\n').find((l) => l.startsWith('line 2:'));

test('jira-entry-followups AC-1 validateArgs refuses args without a dirty list', () => {
  assert.deepEqual(validateArgs(baseArgs({ dirty: ['src/a.mjs', 'src/b.mjs'] })).dirty, ['src/a.mjs', 'src/b.mjs']);
  assert.deepEqual(validateArgs(baseArgs()).dirty, []);
  const noDirty = baseArgs();
  delete noDirty.dirty;
  const wrong = [undefined, null, 'src/a.mjs', {}, 7, ['src/a.mjs', ''], ['  '], [7], [null]];
  for (const dirty of wrong) assert.throws(() => validateArgs({ ...noDirty, dirty }), dirtyMessage, JSON.stringify(dirty));
  assert.throws(() => validateArgs(noDirty), dirtyMessage, 'missing');
  const inputs = {
    stage1: (args) => ({ args }),
    verify: (args) => ({ args, stage1: { [cq]: stage1Of(cq, []) } }),
    outcomes: (args) => ({ args, stage1: { [cq]: stage1Of(cq, []) }, votes: {} }),
    consolidate: (args) => ({ args, outcomes: [], failed: [] }),
  };
  for (const [sub, build] of Object.entries(inputs)) {
    assert.equal(cli(sub, build(baseArgs())).status, 0, `${sub} with dirty`);
    for (const dirty of [undefined, 'src/a.mjs', ['']]) {
      const r = cli(sub, build({ ...noDirty, dirty }));
      assert.equal(r.status, 3, `${sub} ${JSON.stringify(dirty)}`);
      assert.equal(r.stderr, 'review input invalid: args.dirty must be a list of paths\n', sub);
      assert.equal(r.stdout, '', sub);
    }
  }
});

test('jira-entry-followups AC-1 a reviewer\'s uncommitted flag changes nothing', () => {
  assert.ok(!STAGE1_SCHEMA.required.includes('uncommitted'));
  assert.ok(!('uncommitted' in STAGE1_SCHEMA.properties));
  for (const flag of [true, 1]) {
    const s = validateStage1(cq, stage1Of(cq, [], { uncommitted: flag }), SHA);
    assert.ok(!('uncommitted' in s), `the key ${flag} is not copied`);
    const o = outcomeOf(baseArgs(), s, {});
    assert.equal(o.uncommitted, false);
    assert.equal(line2Of(writerPrompt(baseArgs(), o)), `line 2: Commit: ${SHA}`);
    const r = cli('outcomes', { args: baseArgs(), stage1: { [cq]: stage1Of(cq, [], { uncommitted: flag }) }, votes: {} });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(line2Of(r.json.jobs[0].prompt), `line 2: Commit: ${SHA}`);
  }
  // neg: an answer without the key is read the same, and the round's list alone marks the line
  const without = stage1Of(cq, []);
  delete without.uncommitted;
  const marked = outcomeOf(baseArgs({ dirty: ['src/a.mjs'] }), validateStage1(cq, without, SHA), {});
  assert.equal(marked.uncommitted, true);
  assert.equal(line2Of(writerPrompt(baseArgs({ dirty: ['src/a.mjs'] }), marked)), `line 2: Commit: ${SHA} (uncommitted changes)`);
});

test('jira-entry-followups AC-2 a dirty list marks line 2 of the writer prompt on both paths, whatever the answer says', async () => {
  for (const flag of [false, true]) {
    const args = baseArgs({ dirty: ['src/a.mjs'] });
    const stage1 = stage1Of(cq, [], { uncommitted: flag });
    const h = harness({ respond: responder({ stage1: { [cq]: stage1 } }) });
    await h.run(args);
    assert.equal(line2Of(h.calls.find((c) => c.phase === 'write').prompt), `line 2: Commit: ${SHA} (uncommitted changes)`, `workflow ${flag}`);
    const r = cli('outcomes', { args: { ...args, path: 'agents' }, stage1: { [cq]: stage1 }, votes: {} });
    assert.equal(line2Of(r.json.jobs[0].prompt), `line 2: Commit: ${SHA} (uncommitted changes)`, `cli ${flag}`);
    const file = writeVerdictFile(r.json.outcomes[0], { commit: `Commit: ${SHA} (uncommitted changes)` });
    assert.equal(cli('check-file', { file, outcome: r.json.outcomes[0] }).status, 0, `check-file ${flag}`);
    assert.equal(cli('check-file', { file: writeVerdictFile(r.json.outcomes[0]), outcome: r.json.outcomes[0] }).status, 2, `a plain line is refused ${flag}`);
  }
});

test('jira-entry-followups AC-1 the stage-1 prompt asks no uncommitted flag and states the rule', () => {
  const p = reviewerPrompt(baseArgs(), bench(cq)[0]);
  const shape = p.split('\n').find((l) => l.startsWith('End your reply with one fenced json block'));
  assert.ok(shape);
  assert.doesNotMatch(shape, /uncommitted/);
  const rule = 'The round writes your Commit line itself, from git: it adds (uncommitted changes) only when a path outside openspec/ is uncommitted (an untracked path under .claude/ does not count); report nothing about it.';
  assert.ok(p.includes(rule), p);
  assert.ok(p.indexOf('git rev-parse HEAD') < p.indexOf(rule), 'after the git rev-parse HEAD sentence');
  assert.equal(p.split('uncommitted:').length, 1, 'no uncommitted: key anywhere');
});

test('jira-entry-followups AC-1 the Workflow script refuses args without dirty', async () => {
  const noDirty = baseArgs();
  delete noDirty.dirty;
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, []) } }) });
  await assert.rejects(h.run(noDirty), dirtyMessage);
  assert.equal(h.calls.length, 0, 'no agent started');
});

// Invariant: `args.head` and `args.dirty` come from `review-round.mjs tree`, `dirty` being the uncommitted paths outside `openspec/` that mark each verdict's `Commit:` line, and the review row passes both as it prints them. Layer: the review-change skill's text and the ship-change `review` row (plugins/openspec/skills/ship-change/SKILL.md). Suite: review-round. (helper-conductor-nits AC-3: marks, not sentences)
test('jira-entry-followups docs: the review skill and the ship-change review row fill args.dirty from review-round.mjs tree', () => {
  const skill = readRoot('plugins/core/skills/review-change/SKILL.md');
  const argsLine = skill.split('\n').find((l) => l.startsWith('Build `args` first'));
  assert.ok(argsLine);
  assert.match(argsLine, /\{ change, changeDir, round, path, range, head, dirty, structural: "PASS"/);
  assert.match(argsLine, /`node <skill-dir>\/scripts\/review-round\.mjs tree --input <json>` with `\{ root \}`/);
  const order7 = ['review-round.mjs tree --input <json>', '`dirty`', 'uncommitted', '`openspec/`', '`Commit:`'];
  for (const m of order7) assert.ok(argsLine.includes(m), m);
  for (let i = 1; i < order7.length; i++) assert.ok(argsLine.indexOf(order7[i - 1]) < argsLine.indexOf(order7[i]), `${order7[i - 1]} before ${order7[i]}`);
  const row = readRoot('plugins/openspec/skills/ship-change/SKILL.md').split('\n').find((l) => l.startsWith('| `review` |'));
  assert.ok(row);
  assert.ok(row.includes('prints'), 'prints');
  for (const m of ['`args.dirty`', '`review-round.mjs tree`']) assert.ok(row.includes(m), m);
  assert.ok(row.indexOf('`args.dirty`') < row.indexOf('`review-round.mjs tree`'), '`args.dirty` before `review-round.mjs tree`');
  const flow = readRoot('docs/openspec-flow.md');
  assert.match(flow, /`review-round\.mjs tree`[^.]*`args`/);
  assert.match(flow, /\(uncommitted changes\)` only when `dirty` is not empty/);
});

// ---- coordinator-loop-fixes: one more round on the owner's word (D-4) ----
// Invariant: `args.limit` (optional, a whole number of 2 or more, 2 when absent) bounds `args.round`, and every text that counts
// rounds counts to it. Layer: the round's rules (validateArgs, the prompts, consolidate). Suite: review-round.

test("coordinator-loop-fixes AC-7 T41 validateArgs: round 3 under a limit of 3 is accepted with the owner's words", () => {
  const args = baseArgs({ round: 3, limit: 3, owner: { round: 3, scope: 'review', words: 'Sim, libera' } });
  assert.equal(validateArgs(args), args);
});

test('coordinator-loop-fixes AC-7 T42 validateArgs: a round past the limit and a limit that is not a whole number of 2 or more are refused', () => {
  const cases = [
    [baseArgs({ round: 4, limit: 3 }), /args\.round must be from 1 to 3/],
    [baseArgs({ round: 1, limit: 1 }), /args\.limit must be a whole number of 2 or more/],
    [baseArgs({ round: 1, limit: 2.5 }), /args\.limit must be a whole number of 2 or more/],
    [baseArgs({ round: 1, limit: '3' }), /args\.limit must be a whole number of 2 or more/],
  ];
  for (const [args, why] of cases) {
    assert.throws(() => validateArgs(args), (e) => /^review input invalid: /.test(e.message) && why.test(e.message), JSON.stringify({ round: args.round, limit: args.limit }));
  }
  assert.throws(() => validateArgs(baseArgs({ round: 3 })), /args\.round must be from 1 to 2/, 'no limit is 2');
});

test('coordinator-loop-fixes AC-7 T43 the texts count to the limit: the consensus line, the deadlock sentence and both stage prompts', () => {
  const args = baseArgs({ round: 3, limit: 3 });
  const entry = args.bench[0];
  const s = validateStage1(entry.reviewer, stage1Of(entry.reviewer, [finding()]), SHA);
  const o = outcomeOf(args, s, { F1: [keep(), keep(), keep()] });
  const { consensus, text } = consolidate({ args, outcomes: [o], failed: [], notes: [] });
  assert.equal(consensus, 'FAIL');
  assert.match(text, /^Consensus: FAIL \(round 3\/3\)$/m);
  assert.match(text, /^Consensus deadlock after round 3: the owner decides\.$/m);
  assert.match(reviewerPrompt(args, entry), /\(round 3 of 3\)/);
  assert.match(writerPrompt(args, o), /\(round 3 of 3\)/);
  const two = consolidate({ args: baseArgs({ round: 2, limit: 3 }), outcomes: [outcomeOf(baseArgs({ round: 2, limit: 3 }), s, { F1: [keep(), keep(), keep()] })], failed: [], notes: [] });
  assert.match(two.text, /^Consensus: FAIL \(round 2\/3\)$/m);
  assert.match(two.text, /run review-change again \(round 3\)\.$/m, 'round 2 of 3 is no deadlock');
});

// ---- loop-place-and-evidence-followups AC-7: stage-1 answers read from files ----

const ANSWER_LINE = (file) => `On this path the round reads your stage-1 object from a file: before you reply, write the same object, as JSON alone, to ${file} with the Write tool; it is the one file you write in this stage.`;
const answerFolder = () => join(scratch, `answers-${seq += 1}`);
function answerFiles(dir, answers) {
  mkdirSync(dir, { recursive: true });
  const files = {};
  for (const [reviewer, text] of Object.entries(answers)) {
    files[reviewer] = join(dir, `${reviewer}.json`);
    writeFileSync(files[reviewer], typeof text === 'string' ? text : JSON.stringify(text));
  }
  return files;
}

test('loop-place-and-evidence-followups AC-7 cli stage1 with an absolute answerDir gives each job its answerFile and the answer line', () => {
  const args = baseArgs({ preamble: 'PRE', bench: bench(cq, tc) });
  const answerDir = answerFolder();
  const withDir = cli('stage1', { args, answerDir });
  const plainRun = cli('stage1', { args });
  assert.equal(withDir.status, 0, withDir.stderr);
  assert.deepEqual(withDir.json.jobs.map((j) => j.answerFile), [cq, tc].map((n) => join(answerDir, `${n}.json`)));
  withDir.json.jobs.forEach((j, i) => {
    assert.equal(j.prompt, `${plainRun.json.jobs[i].prompt}\n${ANSWER_LINE(j.answerFile)}`);
    assert.equal(j.reviewer, plainRun.json.jobs[i].reviewer);
    assert.equal(j.agentType, plainRun.json.jobs[i].agentType);
  });
});

test('loop-place-and-evidence-followups AC-7 cli stage1 without answerDir gives the jobs of today, with no answerFile', () => {
  const r = cli('stage1', { args: baseArgs({ bench: bench(cq, tc) }) });
  assert.equal(r.status, 0, r.stderr);
  for (const j of r.json.jobs) {
    assert.deepEqual(Object.keys(j), ['reviewer', 'agentType', 'prompt']);
    assert.doesNotMatch(j.prompt, /reads your stage-1 object from a file/);
  }
});

test('loop-place-and-evidence-followups AC-7 cli stage1 exits 3 for a relative, empty or non-text answerDir', () => {
  for (const answerDir of ['answers', '', '   ', 7, null]) {
    const r = cli('stage1', { args: baseArgs(), answerDir });
    assert.equal(r.status, 3, JSON.stringify(answerDir));
    assert.match(r.stderr, /^review input invalid: answerDir must be an absolute folder/, JSON.stringify(answerDir));
  }
});

test('loop-place-and-evidence-followups AC-7 cli verify and outcomes with stage1Files equal the same answers inline (object file and fenced text file)', () => {
  const args = baseArgs({ bench: bench(cq, tc) });
  const objects = { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding()]) };
  const files = answerFiles(answerFolder(), { [cq]: objects[cq], [tc]: fenced(objects[tc]) });
  const verifyInline = cli('verify', { args, stage1: objects });
  const verifyFiles = cli('verify', { args, stage1Files: files });
  assert.equal(verifyFiles.status, 0, verifyFiles.stderr);
  assert.deepEqual(verifyFiles.json, verifyInline.json);
  const votes = { [`${cq}#F1`]: [keep(), keep(), keep()], [`${cq}#F2`]: [refute(), refute(), keep()], [`${tc}#F1`]: [keep(), keep(), keep()] };
  const outcomesInline = cli('outcomes', { args, stage1: objects, votes });
  const outcomesFiles = cli('outcomes', { args, stage1Files: files, votes });
  assert.equal(outcomesFiles.status, 0, outcomesFiles.stderr);
  assert.deepEqual(outcomesFiles.json, outcomesInline.json);
});

test('loop-place-and-evidence-followups AC-7 a missing file, an unparseable file and a reviewer missing from the map fail that reviewer review on verify and outcomes', () => {
  const args = baseArgs({ bench: bench(cq, tc, ar) });
  const dir = answerFolder();
  const files = answerFiles(dir, { [tc]: 'not json at all' });
  files[cq] = join(dir, 'missing.json');
  const failed = [cq, tc, ar].map((reviewer) => ({ reviewer, stage: 'review', error: `review stage failed: ${reviewer} review` }));
  for (const sub of ['verify', 'outcomes']) {
    const r = cli(sub, { args, stage1Files: files });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(r.json.failed, failed, sub);
  }
});

test('loop-place-and-evidence-followups AC-7 cli verify and outcomes exit 3 for both stage1 and stage1Files, a relative path or a non-object map', () => {
  const args = baseArgs();
  const abs = answerFiles(answerFolder(), { [cq]: stage1Of(cq, [finding()]) });
  for (const sub of ['verify', 'outcomes']) {
    const both = cli(sub, { args, stage1: {}, stage1Files: abs });
    assert.equal(both.status, 3, sub);
    assert.match(both.stderr, /^review input invalid: give stage1 or stage1Files, not both/, sub);
    for (const stage1Files of [{ [cq]: 'answers/cq.json' }, { [cq]: 7 }, [abs[cq]], 'x', null]) {
      const r = cli(sub, { args, stage1Files });
      assert.equal(r.status, 3, `${sub} ${JSON.stringify(stage1Files)}`);
      assert.match(r.stderr, /^review input invalid: stage1Files must map each reviewer to an absolute path/, sub);
    }
  }
});

test('loop-place-and-evidence-followups AC-7 the Workflow script prompts name no answer file', () => {
  const script = readFileSync(SCRIPT, 'utf8');
  assert.doesNotMatch(script, /answerFile|answerDir|stage1Files/);
  const prompt = reviewerPrompt(baseArgs(), baseArgs().bench[0]);
  assert.doesNotMatch(prompt, /reads your stage-1 object from a file/);
});

// Invariant: stage 1 writes no file but its stage-1 answer file on the `agents` path. Layer: the review-change skill's text (plugins/core/skills/review-change/SKILL.md). Suite: review-round. (helper-conductor-nits AC-3: marks, not sentences)
test('loop-place-and-evidence-followups AC-7 text SKILL.md names answerDir, answerFile and stage1Files and says stage 1 writes only its answer file', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  for (const word of ['answerDir', 'answerFile', 'stage1Files']) assert.ok(s.includes(word), word);
  const stage1 = s.split('\n').find((l) => l.startsWith('1. **review**:'));
  assert.ok(stage1, 'the stage 1 line');
  for (const m of ['no file', 'except', 'stage-1 answer file', '`agents` path']) assert.ok(stage1.includes(m), m);
  assert.doesNotMatch(s, /It writes no file\./);
  const flow = readRoot('docs/openspec-flow.md');
  assert.ok(flow.includes('It writes no file except its stage-1 answer file on the `agents` path.'));
  assert.doesNotMatch(flow, /It writes no file\./);
  assert.match(flow, /stage-1 answers? (are|as) files|answers are files/);
});

test('loop-place-and-evidence-followups AC-7 text each of the six reviewer agents names the stage-1 answer file', () => {
  for (const r of ['adr', 'spec', 'code-quality', 'test-coverage', 'security', 'architecture']) {
    const body = readRoot(`plugins/core/agents/${r}-reviewer.md`);
    assert.ok(body.includes('write no file but the stage-1 answer file the caller names, if it names one: your stage-1 object as JSON alone.'), r);
    assert.doesNotMatch(body, /review as usual but write no file\./, r);
  }
});

// ---- review-writer-prompt-by-file: each job's prompt is a file under answerDir (AC-1 to AC-4) ----

// Invariant: with answerDir, each stage-1 job's promptFile holds the job's printed prompt (answer-file line included) byte for byte. Layer: the `stage1` CLI, real process. Suite: review-round.
test('review-writer-prompt-by-file AC-1 cli stage1 with answerDir writes each job\'s prompt to its promptFile, byte for byte', () => {
  const args = baseArgs({ preamble: 'PRE', bench: bench(cq, tc) });
  const answerDir = answerFolder();
  assert.equal(existsSync(answerDir), false);
  const r = cli('stage1', { args, answerDir });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json.jobs.map((j) => j.promptFile), [cq, tc].map((n) => join(answerDir, `${n}.stage1.prompt.md`)));
  for (const j of r.json.jobs) {
    assert.deepEqual(readFileSync(j.promptFile), Buffer.from(j.prompt, 'utf8'), j.reviewer);
    assert.ok(j.prompt.endsWith(ANSWER_LINE(j.answerFile)), j.reviewer);
  }
});

// Invariant: with answerDir, each stage-3 writer job's promptFile holds the job's printed prompt byte for byte, and nothing else of the output changes. Layer: the `outcomes` CLI, real process. Suite: review-round.
test('review-writer-prompt-by-file AC-2 cli outcomes with answerDir writes each writer job\'s prompt to its promptFile, byte for byte', () => {
  const args = baseArgs({ bench: bench(cq, tc) });
  const answerDir = answerFolder();
  const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding()]) });
  const withDir = cli('outcomes', { args, stage1Files, votes: {}, answerDir });
  const plainRun = cli('outcomes', { args, stage1Files, votes: {} });
  assert.equal(withDir.status, 0, withDir.stderr);
  assert.equal(plainRun.status, 0, plainRun.stderr);
  assert.ok(withDir.json.jobs.length > 0);
  for (const j of withDir.json.jobs) {
    assert.equal(j.promptFile, join(answerDir, `${j.reviewer}.stage3.prompt.md`));
    assert.deepEqual(readFileSync(j.promptFile), Buffer.from(j.prompt, 'utf8'), j.reviewer);
  }
  assert.deepEqual(withDir.json.jobs.map(({ promptFile, ...rest }) => rest), plainRun.json.jobs);
  assert.deepEqual(withDir.json.outcomes, plainRun.json.outcomes);
  assert.deepEqual(withDir.json.failed, plainRun.json.failed);
  assert.equal(withDir.json.verifiersFailed, plainRun.json.verifiersFailed);
});

// Invariant: without answerDir neither command writes a file or gives a promptFile. Layer: both CLIs, real process. Suite: review-round.
test('review-writer-prompt-by-file AC-3 without answerDir neither stage1 nor outcomes writes a file or gives a promptFile', () => {
  const cwd = tmpFolder('devkit-review-round-nodir-');
  const args = baseArgs({ bench: bench(cq) });
  const answerDir = answerFolder();
  const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()) });
  const before = readdirSync(answerDir);
  assert.deepEqual(readdirSync(cwd), []);
  const s = cli('stage1', { args }, { cwd });
  const o = cli('outcomes', { args, stage1Files, votes: {} }, { cwd });
  for (const r of [s, o]) {
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.json.jobs.length > 0);
    for (const j of r.json.jobs) assert.deepEqual(Object.keys(j), ['reviewer', 'agentType', 'prompt']);
  }
  assert.deepEqual(readdirSync(cwd), []);
  assert.deepEqual(readdirSync(answerDir), before);
});

// Invariant: a relative, empty or non-text answerDir on outcomes is refused (exit 3) before any file is read or made. Layer: the `outcomes` CLI. Suite: review-round.
test('review-writer-prompt-by-file AC-3 cli outcomes exits 3 for a relative, empty or non-text answerDir and creates nothing', () => {
  const args = baseArgs({ bench: bench(cq) });
  const stage1Files = answerFiles(answerFolder(), { [cq]: stage1Of(cq, mixed()) });
  for (const answerDir of ['answers', '', '   ', 7, null]) {
    const cwd = tmpFolder('devkit-review-round-refused-');
    const r = cli('outcomes', { args, stage1Files, votes: {}, answerDir }, { cwd });
    assert.equal(r.status, 3, JSON.stringify(answerDir));
    assert.match(r.stderr, /^review input invalid: answerDir must be an absolute folder/, JSON.stringify(answerDir));
    assert.equal(existsSync(join(cwd, 'answers')), false, JSON.stringify(answerDir));
    assert.deepEqual(readdirSync(cwd), [], JSON.stringify(answerDir));
  }
});

// Invariant: the agents path of SKILL.md and the flow page tell the session to hand each reviewer and writer its promptFile. Layer: the review-change skill's text and docs/openspec-flow.md. Suite: review-round. (helper-conductor-nits AC-3: marks, not sentences)
test('review-writer-prompt-by-file AC-4 text the agents path hands each reviewer and writer its promptFile', () => {
  const lines = readRoot('plugins/core/skills/review-change/SKILL.md').split('\n');
  const step1 = lines.find((l) => l.startsWith('1. `node <skill-dir>/scripts/review-round.mjs stage1'));
  const step3 = lines.find((l) => l.startsWith('3. `node <skill-dir>/scripts/review-round.mjs outcomes'));
  assert.ok(step1, 'step 1');
  assert.ok(step3, 'step 3');
  for (const m of ['promptFile', 'Read this file and follow it exactly']) assert.ok(step1.includes(m), `step 1: ${m}`);
  for (const m of ['answerDir', 'promptFile', 'Read this file and follow it exactly']) assert.ok(step3.includes(m), `step 3: ${m}`);
  const flow = readRoot('docs/openspec-flow.md').split('\n').find((l) => l.startsWith('- the `agents` path runs'));
  assert.ok(flow, 'the flow page line');
  assert.ok(flow.includes('`promptFile`'));
});

// ---- review-owner-rounds: the owner's words in the round (D-1 to D-3) ----
// Invariant: a round above 2 passes only with the words the owner recorded for its round and scope (args.owner), the section
// quotes them once, and rounds 1 and 2 stay as they are. Layer: the round's rules (validateArgs, consolidate), the CLI that
// reads the record (`owner`), and the Workflow script. Suite: review-round.

const ownerOf = (round, words = 'Sim, libera', scope = 'review') => ({ round, scope, words });
const roundOutcome = (args) => {
  const s = validateStage1(cq, stage1Of(cq, [finding()]), SHA);
  return outcomeOf(args, s, { F1: [keep(), keep(), keep()] });
};
const sectionOf = (args) => consolidate({ args, outcomes: [roundOutcome(args)], failed: [], notes: [] });
const refusedWith = (args, message) => assert.throws(() => validateArgs(args), (e) => e.message === `review input invalid: ${message}`, message);

test("review-owner-rounds AC-1 consolidate quotes the owner's words under the Consensus line of round 3", () => {
  const args = baseArgs({ round: 3, limit: 3, owner: ownerOf(3) });
  const lines = sectionOf(args).text.split('\n');
  const at = lines.indexOf('Consensus: FAIL (round 3/3)');
  assert.ok(at >= 0);
  assert.deepEqual(lines.slice(at, at + 5), ['Consensus: FAIL (round 3/3)', '', 'Owner\'s words for round 3: "`Sim, libera`"', '', '## Open findings']);
  assert.equal(lines.filter((l) => l.startsWith("Owner's words")).length, 1);
  const spaced = sectionOf(baseArgs({ round: 3, limit: 3, owner: ownerOf(3, 'a\n  b') })).text;
  assert.match(spaced, /^Owner's words for round 3: "`a b`"$/m);
  const ticked = sectionOf(baseArgs({ round: 3, limit: 3, owner: ownerOf(3, 'a `b` c') })).text;
  assert.match(ticked, /^Owner's words for round 3: "`a 'b' c`"$/m);
});

test("review-owner-rounds AC-1 the Workflow script returns the owner's line in reviewMd", async () => {
  const args = baseArgs({ round: 3, limit: 3, owner: ownerOf(3) });
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, [finding({ severity: 'nit' })]) } }) });
  const result = await h.run(args);
  assert.match(result.reviewMd, /^Owner's words for round 3: "`Sim, libera`"$/m);
  assert.equal(result.reviewMd, consolidate({ args: { ...args, path: 'workflow' }, outcomes: result.outcomes, failed: [], notes: [] }).text);
  const cliText = cli('consolidate', { args, outcomes: result.outcomes });
  assert.equal(cliText.status, 0);
  assert.match(cliText.json.text, /^Owner's words for round 3: "`Sim, libera`"$/m);
});

test('review-owner-rounds AC-2 rounds 3 and 4 each quote their own words', () => {
  const three = sectionOf(baseArgs({ round: 3, limit: 4, owner: ownerOf(3, 'words three') })).text;
  const four = sectionOf(baseArgs({ round: 4, limit: 4, owner: ownerOf(4, 'words four') })).text;
  const joined = `${three}\n${four}`;
  assert.equal(joined.split('\n').filter((l) => l.startsWith("Owner's words")).length, 2);
  assert.match(three, /^Owner's words for round 3: "`words three`"$/m);
  assert.ok(!three.includes('words four'));
  assert.match(four, /^Owner's words for round 4: "`words four`"$/m);
  assert.ok(!four.includes('words three'));
});

test("review-owner-rounds AC-3 validateArgs refuses a round above 2 without the owner's words", () => {
  const none = (round, scope = 'review', change = 'demo') => `round ${round} needs the owner's authorization: args.owner holds no words recorded for round ${round} of scope ${scope} (change-loop.mjs declare ${change} review-round)`;
  refusedWith(baseArgs({ round: 3, limit: 3 }), none(3));
  refusedWith(baseArgs({ round: 3, limit: 3, owner: null }), none(3));
  refusedWith(baseArgs({ round: 3, limit: 3, verdictDir: 'reviews/resolution' }), none(3, 'resolution'));
  refusedWith(baseArgs({ round: 3, limit: 3, owner: 'Sim' }), 'args.owner must be an object');
  refusedWith(baseArgs({ round: 3, limit: 3, owner: [ownerOf(3)] }), 'args.owner must be an object');
  refusedWith(baseArgs({ round: 3, limit: 3, owner: ownerOf(4) }), 'args.owner.round must be 3, the round');
  refusedWith(baseArgs({ round: 3, limit: 3, owner: ownerOf(3, 'x', 'resolution') }), 'args.owner.scope must be review');
  const words = "args.owner.words must be the owner's words, 1 to 200 characters";
  for (const bad of [undefined, 7, '', '   \n', 'x'.repeat(201)]) {
    refusedWith(baseArgs({ round: 3, limit: 3, owner: { round: 3, scope: 'review', words: bad } }), words);
  }
  const edge = baseArgs({ round: 3, limit: 3, owner: ownerOf(3, 'x'.repeat(200)) });
  assert.equal(validateArgs(edge), edge);
  assert.throws(() => validateArgs(baseArgs({ round: 3 })), /^Error: review input invalid: args\.round must be from 1 to 2$/);
});

test('review-owner-rounds AC-3 the Workflow script starts no agent without the owner\'s words', async () => {
  const h = harness({ respond: responder({ stage1: { [cq]: stage1Of(cq, []) } }) });
  await assert.rejects(h.run(baseArgs({ round: 3, limit: 3 })), (e) => /^review input invalid: round 3 needs the owner's authorization: args\.owner holds no words recorded for round 3 of scope review \(change-loop\.mjs declare demo review-round\)$/.test(e.message));
  assert.equal(h.calls.length, 0);
  assert.deepEqual(h.phases, []);
});

test("review-owner-rounds AC-3 every args command exits 3 without the owner's words", () => {
  const args = baseArgs({ round: 4, limit: 4 });
  const message = "review input invalid: round 4 needs the owner's authorization: args.owner holds no words recorded for round 4 of scope review (change-loop.mjs declare demo review-round)";
  const inputs = { stage1: { args }, verify: { args, stage1: {} }, outcomes: { args, stage1: {} }, consolidate: { args, outcomes: [] } };
  for (const [sub, input] of Object.entries(inputs)) {
    const r = cli(sub, input);
    assert.equal(r.status, 3, sub);
    assert.equal(r.stdout, '', sub);
    assert.equal(r.stderr.trim(), message, sub);
  }
});

function ownerRecord(entries, over = {}) {
  const dir = tmpFolder('devkit-review-owner-');
  writeFileSync(join(dir, 'declared.json'), JSON.stringify({ version: 1, steps: entries, ...over }));
  return dir;
}
const declaredEntry = (round, words, scope, over = {}) => ({ key: 'review-round', ...(scope === undefined ? {} : { scope }), round, words, at: '2026-11-28T00:00:00Z', ...over });
const ownerCli = (changeDir, scope, round) => cli('owner', { changeDir, scope, round });

test('review-owner-rounds AC-3 the owner command reads the record and refuses a round with no words', () => {
  const found = (r, round, scope, words) => { assert.equal(r.status, 0, r.stderr); assert.deepEqual(r.json, { owner: { round, scope, words } }); };
  const refused = (r, text) => { assert.equal(r.status, 3); assert.equal(r.stdout, ''); assert.equal(r.stderr.trim(), `review input invalid: ${text}`); };
  const dir = ownerRecord([
    declaredEntry(3, 'old three', 'review'), declaredEntry(3, 'last three'), declaredEntry(3, 'resolution three', 'resolution'),
    declaredEntry(4, '   ', 'review'), declaredEntry(5, undefined, 'review'), { key: 'gate-red', round: 6, words: 'not a round' }, 'text',
  ]);
  const file = join(dir, 'declared.json');
  const base = dir.split('/').at(-1);
  const none = (round, scope) => `round ${round} needs the owner's authorization: ${file} records no words for round ${round} of scope ${scope} (change-loop.mjs declare ${base} review-round)`;
  found(ownerCli(dir, 'review', 3), 3, 'review', 'last three');
  found(ownerCli(dir, 'resolution', 3), 3, 'resolution', 'resolution three');
  refused(ownerCli(dir, 'review', 4), none(4, 'review'));
  refused(ownerCli(dir, 'review', 5), none(5, 'review'));
  refused(ownerCli(dir, 'review', 6), none(6, 'review'));
  refused(ownerCli(dir, 'resolution', 4), none(4, 'resolution'));
  const empty = tmpFolder('devkit-review-owner-empty-');
  assert.deepEqual(ownerCli(empty, 'review', 1).json, { owner: null });
  assert.deepEqual(ownerCli(empty, 'resolution', 2).json, { owner: null });
  refused(ownerCli(empty, 'review', 3), `round 3 needs the owner's authorization: ${join(empty, 'declared.json')} records no words for round 3 of scope review (change-loop.mjs declare ${empty.split('/').at(-1)} review-round)`);
  const unreadable = (content, reason) => {
    const d = tmpFolder('devkit-review-owner-bad-');
    writeFileSync(join(d, 'declared.json'), content);
    refused(ownerCli(d, 'review', 3), `${join(d, 'declared.json')}: ${reason}`);
  };
  unreadable('', 'declared.json is empty');
  unreadable('{nope', 'declared.json is not JSON');
  unreadable('[]', 'declared.json holds no object');
  unreadable('{"version":2,"steps":[]}', 'declared.json has version 2, not 1');
  unreadable('{"version":1,"steps":"x"}', 'declared.json has no list of steps');
  const badInput = [
    [{ scope: 'review', round: 3 }, 'changeDir must be a path'],
    [{ changeDir: '', scope: 'review', round: 3 }, 'changeDir must be a path'],
    [{ changeDir: dir, scope: 'other', round: 3 }, 'scope must be review or resolution'],
    [{ changeDir: dir, scope: 'review', round: 0 }, 'round must be a whole number of 1 or more'],
    [{ changeDir: dir, scope: 'review', round: 2.5 }, 'round must be a whole number of 1 or more'],
    [{ changeDir: dir, scope: 'review', round: '3' }, 'round must be a whole number of 1 or more'],
  ];
  for (const [input, text] of badInput) refused(cli('owner', input), text);
});

test('review-owner-rounds AC-4 rounds 1 and 2 print no owner\'s line and refuse an owner', () => {
  for (const round of [1, 2]) {
    const plain = sectionOf(baseArgs({ round })).text;
    assert.equal(sectionOf(baseArgs({ round, owner: null })).text, plain);
    assert.ok(!plain.includes("Owner's words"));
    refusedWith(baseArgs({ round, owner: ownerOf(round) }), 'args.owner is only for a round above 2');
  }
});

test('review-owner-rounds AC-5 a resolution round takes and quotes the words of scope resolution', () => {
  const resolution = { verdictDir: 'reviews/resolution', round: 3, limit: 3 };
  const ok = baseArgs({ ...resolution, owner: ownerOf(3, 'resolution words', 'resolution') });
  assert.equal(validateArgs(ok), ok);
  assert.match(sectionOf(ok).text, /^Owner's words for round 3: "`resolution words`"$/m);
  refusedWith(baseArgs({ ...resolution, owner: ownerOf(3, 'review words', 'review') }), 'args.owner.scope must be resolution');
  const dir = ownerRecord([declaredEntry(3, 'review words', 'review')]);
  const r = ownerCli(dir, 'resolution', 3);
  assert.equal(r.status, 3);
  assert.match(r.stderr, /records no words for round 3 of scope resolution/);
});

// Invariant: a round above 2 gets `owner` from `review-round.mjs owner` with `{ changeDir, scope, round }`, put in `args` unchanged; the section quotes the owner's words itself on its own line and the notes never copy them; both review rows pass `args.owner` with their scope. Layer: the review-change skill's text and the ship-change `review` and `review-resolution` rows. Suite: review-round. (helper-conductor-nits AC-3: marks, not sentences)
test('review-owner-rounds AC-1 text the review skill, the ship-change rows and the flow page name review-round.mjs owner', () => {
  const skill = readRoot('plugins/core/skills/review-change/SKILL.md');
  const argsLine = skill.split('\n').find((l) => l.startsWith('Build `args` first'));
  const order9 = ['above 2', '`owner`', 'review-round.mjs owner --input <json>', '`{ changeDir, scope, round }`'];
  for (const m of order9) assert.ok(argsLine.includes(m), m);
  for (let i = 1; i < order9.length; i++) assert.ok(argsLine.indexOf(order9[i - 1]) < argsLine.indexOf(order9[i]), `${order9[i - 1]} before ${order9[i]}`);
  const order9b = ['review-round.mjs owner --input <json>', 'unchanged', 'never', 'hand'];
  for (let i = 1; i < order9b.length; i++) assert.ok(argsLine.indexOf(order9b[i - 1]) < argsLine.indexOf(order9b[i]), `${order9b[i - 1]} before ${order9b[i]}`);
  assert.match(argsLine, /the scope `review`, or `resolution` in a resolution call/);
  const bullet = skill.split('\n').find((l) => l.includes("Owner's words for round N:"));
  assert.ok(bullet, 'the owner words bullet');
  for (const m of ['`args.owner`', 'Owner\'s words for round N: "`<words>`"', "`'`", 'notes', 'never', 'copy']) assert.ok(bullet.includes(m), m);
  assert.ok(!skill.includes("quoting the owner's words"), 'the session no longer copies the words');
  const ship = readRoot('plugins/openspec/skills/ship-change/SKILL.md').split('\n');
  const review = ship.find((l) => l.startsWith('| `review` |'));
  for (const m of ['`args.owner`', '`review-round.mjs owner`', 'scope `review`', 'above 2']) assert.ok(review.includes(m), m);
  const resolution = ship.find((l) => l.startsWith('| `review-resolution` |'));
  for (const m of ['`args.owner`', '`review-round.mjs owner`', 'scope `resolution`', 'above 2']) assert.ok(resolution.includes(m), m);
  const flow = readRoot('docs/openspec-flow.md');
  assert.match(flow, /`Consensus: PASS \| FAIL \(round N\/<limit>\)` line, for a round above 2 one line quoting the owner's words recorded for it \(`review-round\.mjs owner` reads them from `declared\.json` into `args\.owner`, and a round above 2 without them is refused\), the open findings,/);
  assert.ok(!flow.includes('round N/2'));
});

// ---- review-writer-text -------------------------------------------------

test('review-writer-text AC-1 a reviewer\'s own refutation of 600 characters stays whole', () => {
  const evidence = 'x'.repeat(250) + '\nline two · dot ' + 'y'.repeat(350);
  const whole = 'refuted: ' + evidence.replace(/\s+/g, ' ').replace(/·/g, '-');
  assert.ok(whole.length > 600);
  const s = validateStage1(cq, stage1Of(cq, [finding({ disposition: 'refuted: ' + evidence })]), SHA);
  assert.equal(s.findings[0].disposition, whole);
  assert.ok(findingLine(s.findings[0]).endsWith(' · ' + whole));
  assert.ok(!findingLine(s.findings[0]).includes('…'));
  const o = outcomeOf(baseArgs(), s, {});
  assert.ok(o.lines[0].endsWith(' · ' + whole));
  assert.ok(writerPrompt(baseArgs(), o).split('\n').includes(o.lines[0]));
  assert.ok(!writerPrompt(baseArgs(), o).includes('…'));
});

test('review-writer-text AC-2 two refuting verifiers keep their whole evidence', () => {
  const e1 = 'first ' + 'a'.repeat(500);
  const e2 = 'second ' + 'b'.repeat(500);
  const d = decide([refute(e1), refute(e2), keep()]);
  assert.equal(d.evidence, e1 + ' / ' + e2);
  const s = validateStage1(cq, stage1Of(cq, [finding()]), SHA);
  const o = outcomeOf(baseArgs(), s, { F1: [refute(e1), refute(e2), keep()] });
  assert.ok(o.lines[0].endsWith(' · refuted: ' + e1 + ' / ' + e2));
  const prompt = writerPrompt(baseArgs(), o);
  assert.ok(prompt.split('\n').includes(o.lines[0]));
  assert.ok(!prompt.includes('…'));
});

test('review-writer-text AC-3 withoutSummary leaves out a summary section and nothing else', () => {
  const cases = [
    ['a ### summary between sections', '### Notes\nKept.\n\n### Summary\n- x\n\n### Next\nKept too.', '### Notes\nKept.\n\n### Next\nKept too.'],
    ['a ## SUMMARY with a deeper heading', '## SUMMARY\ntext\n### Detail\nd\n\n## Notes\nn', '## Notes\nn'],
    ['a higher heading ends it', '## Summary\nx\n# Top\ny', '# Top\ny'],
    ['two summaries', '### Notes\na\n### Summary\nb\n### Summary\nc\n### Z\nz', '### Notes\na\n### Z\nz'],
    ['a summary at the end', '### Notes\na\n\n### Summary\nb\n', '### Notes\na\n'],
    ['no summary', '### Notes\na\n\n### Other\nb\n', '### Notes\na\n\n### Other\nb\n'],
    ['# and #### are not summary headings', '# Summary\nx\n#### Summary\ny\n', '# Summary\nx\n#### Summary\ny\n'],
    ['a fenced heading', '```\n### Summary\nx\n```\nafter', '```\n### Summary\nx\n```\nafter'],
    ['a fence inside a summary', '### Summary\n```\n### Notes\n```\n### Next\nz', '### Next\nz'],
    ['an unclosed fence under a summary', '### Notes\na\n### Summary\n```\nx\n### Notes\ny', '### Notes\na'],
    ['an unclosed fence before a summary', '```\n### Summary\nx', '```\n### Summary\nx'],
    ['crlf', '### Notes\r\na\r\n### Summary\r\nb\r\n### Next\r\nc', '### Notes\r\na\r\n### Next\r\nc'],
    ['empty', '', ''],
  ];
  for (const [name, input, expected] of cases) assert.equal(withoutSummary(input), expected, name);
});

test('review-writer-text AC-3 the writer prompt holds the rest of sections verbatim and not the reviewer\'s summary', () => {
  const sections = '### Notes\nKept.\n\n### Summary\n- 2 findings; F1 is open\n\n### Next\nKept too.';
  const s = validateStage1(cq, stage1Of(cq, [], { sections }), SHA);
  const prompt = writerPrompt(baseArgs(), outcomeOf(baseArgs(), s, {}));
  assert.ok(prompt.includes('### Notes\nKept.\n\n### Next\nKept too.'));
  assert.ok(!prompt.includes('F1 is open'));
});

const summaryOutcome = () => {
  const s = validateStage1(cq, stage1Of(cq, [
    finding({ severity: 'blocking' }),
    finding({ id: 'F2' }),
    finding({ id: 'F3', severity: 'nit' }),
    finding({ id: 'F4', severity: 'praise' }),
    finding({ id: 'F5', disposition: 'fixed in abc1234' }),
    finding({ id: 'F6', severity: 'nit', disposition: 'refuted: because' }),
  ]), SHA);
  return outcomeOf(baseArgs(), s, { F1: [refute('e1'), refute('e2'), keep()] });
};

test('review-writer-text AC-4 summaryLine fills every list in the outcome\'s order', () => {
  assert.equal(summaryLine(summaryOutcome()), '- 5 findings (1 blocking, 2 important, 2 nit) + 1 praise; open: F2, F3; fixed: F5; refuted: F1, F6');
  const none = outcomeOf(baseArgs(), validateStage1(cq, stage1Of(cq, []), SHA), {});
  assert.equal(summaryLine(none), '- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none');
  const praise = outcomeOf(baseArgs(), validateStage1(cq, stage1Of(cq, [finding({ severity: 'praise', disposition: 'fixed in abc1234' })]), SHA), {});
  assert.equal(summaryLine(praise), '- 0 findings (0 blocking, 0 important, 0 nit) + 1 praise; open: none; fixed: none; refuted: none');
});

test('review-writer-text AC-4 the writer prompt asks for the round\'s summary as the last section', () => {
  const o = summaryOutcome();
  const prompt = writerPrompt(baseArgs(), o);
  const at = (t) => prompt.indexOf(t);
  assert.ok(at(o.sections) >= 0 && at(o.sections) < at('then a blank line, then the line: ### Summary\n'));
  assert.ok(at('then a blank line, then the line: ### Summary\n') < at('then this line, verbatim, as the last line of the file:\n' + summaryLine(o) + '\n'));
  assert.ok(at(summaryLine(o)) < at('End your reply'));
  const named = prompt.split('\n').filter((l) => /Verdict:|Commit:/.test(l));
  assert.deepEqual(named.map((l) => l.split(':')[0]), ['line 1', 'line 2']);
});

const VERBATIM = 'then a blank line, then this text, verbatim:\n';
const SUMMARY_HEAD = 'then a blank line, then the line: ### Summary';
const nitPrompt = (reviewer, sections) => {
  const s = validateStage1(reviewer, stage1Of(reviewer, [finding({ severity: 'nit' })], { sections }), SHA);
  return writerPrompt(baseArgs(), outcomeOf(baseArgs(), s, {}));
};

// Invariant: a writer prompt carries the "this text, verbatim:" block only when sections hold text besides the round's summary; the rest of the prompt stays byte for byte.
// Layer: writerPrompt of review-round.workflow.js. Suite: review-round.test.mjs, run by `node scripts/test-suite.mjs`.
test('review-round-outcomes-empty-verbatim AC-1 a writer prompt drops the verbatim block when sections hold only the summary', () => {
  const withText = nitPrompt(cq, 'Some section.');
  for (const sections of ['### Summary\n- 2 findings; F1 is open', '## SUMMARY\n### Detail\nGone.\n', '', '\n\n### Summary\n- x', '  \n### Summary\n- x']) {
    const prompt = nitPrompt(cq, sections);
    const lines = prompt.split('\n');
    assert.ok(!prompt.includes('then this text, verbatim:'), JSON.stringify(sections));
    const last = lines.indexOf('- [nit] a.mjs:1 — a thing is wrong');
    assert.ok(last >= 0, JSON.stringify(sections));
    assert.equal(lines[last + 1], SUMMARY_HEAD, JSON.stringify(sections));
    assert.ok(lines.slice(0, -1).every((l) => l !== ''), JSON.stringify(sections));
    assert.equal(prompt, withText.replace(VERBATIM + 'Some section.\n', ''), JSON.stringify(sections));
  }
});

// Invariant: the verbatim block stays, with its text, when sections hold text besides the round's summary.
// Layer: writerPrompt of review-round.workflow.js. Suite: review-round.test.mjs, run by `node scripts/test-suite.mjs`.
test('review-round-outcomes-empty-verbatim AC-2 a writer prompt keeps the verbatim block when sections hold text besides the summary', () => {
  const sections = '### Notes\nKept.\n\n### Summary\n- x';
  const prompt = nitPrompt(cq, sections);
  assert.ok(prompt.includes(VERBATIM + withoutSummary(sections) + '\n' + SUMMARY_HEAD + '\n'));
});

// Invariant: the Workflow path and the outcomes command build the writer prompt with the same rule for the block.
// Layer: the Workflow script under the test harness and the outcomes CLI of review-round.mjs. Suite: review-round.test.mjs, run by `node scripts/test-suite.mjs`.
test('review-round-outcomes-empty-verbatim AC-3 both paths drop the empty block and keep the block with text', async () => {
  const stage1 = {
    [cq]: stage1Of(cq, [finding({ severity: 'nit' })], { sections: '### Summary\n- 0 findings' }),
    [tc]: stage1Of(tc, [finding({ severity: 'nit' })], { sections: '### Notes\nKept.\n\n### Summary\n- x' }),
  };
  const args = baseArgs({ bench: bench(cq, tc) });
  const h = harness({ respond: responder({ stage1 }) });
  await h.run({ ...args, path: 'workflow' });
  const writers = h.calls.filter((c) => c.phase === 'write');
  const r = cli('outcomes', { args: { ...args, path: 'agents' }, stage1, votes: {} });
  assert.equal(r.status, 0, r.stderr);
  for (const [path, prompts] of [['workflow', writers.map((c) => c.prompt)], ['agents', r.json.jobs.map((j) => j.prompt)]]) {
    assert.equal(prompts.length, 2, path);
    assert.ok(!prompts[0].includes('then this text, verbatim:'), path + ' ' + cq);
    assert.ok(prompts[1].includes(VERBATIM + '### Notes\nKept.\n'), path + ' ' + tc);
  }
});

test('review-writer-text AC-5 a blocking finding refuted with long evidence is approved, under refuted, on both paths', async () => {
  const e1 = 'first ' + 'a'.repeat(500);
  const e2 = 'second ' + 'b'.repeat(500);
  const stage1 = stage1Of(cq, [finding({ severity: 'blocking' })], { sections: '### Notes\nKept.\n\n### Summary\n- 1 findings; F1 is open\n' });
  const h = harness({ respond: responder({ stage1: { [cq]: stage1 }, votes: { [`${cq} F1`]: [refute(e1), refute(e2), keep()] } }) });
  await h.run(baseArgs());
  const call = h.calls.find((c) => c.phase === 'write');
  const r = cli('outcomes', { args: { ...baseArgs(), path: 'agents' }, stage1: { [cq]: stage1 }, votes: { [`${cq}#F1`]: [refute(e1), refute(e2), keep()] } });
  assert.equal(r.status, 0, r.stderr);
  const o = r.json.outcomes[0];
  assert.equal(o.verdict, 'approved');
  assert.ok(o.lines[0].endsWith(' · refuted: ' + e1 + ' / ' + e2));
  for (const prompt of [call.prompt, r.json.jobs[0].prompt]) {
    assert.ok(prompt.includes(o.lines[0]));
    assert.ok(prompt.includes('open: none; fixed: none; refuted: F1'));
    assert.ok(!prompt.includes('F1 is open'));
  }
  assert.equal(r.json.jobs[0].prompt, call.prompt);
});

// ---- the join of review-owner-rounds and review-writer-text (a merge of the base) ----

test('review-owner-rounds with review-writer-text: a round 3 quotes the owner and its writer prompt still ends on the summary', () => {
  const args = baseArgs({ round: 3, limit: 3, owner: { round: 3, scope: 'review', words: 'Sim, libera' } });
  const s = validateStage1(cq, stage1Of(cq, [finding()], { sections: '### Notes\nKept.\n\n### Summary\n- 1 findings; F1 is open\n' }), SHA);
  const o = outcomeOf(args, s, { F1: [keep(), keep(), keep()] });
  const text = consolidate({ args, outcomes: [o], failed: [], notes: [] }).text.split('\n');
  assert.ok(text[text.indexOf('Consensus: FAIL (round 3/3)') + 2].includes('Sim, libera'));
  const prompt = writerPrompt(args, o);
  assert.match(prompt, /\(round 3 of 3\)/);
  assert.ok(prompt.indexOf(summaryLine(o) + '\n') > prompt.indexOf('then a blank line, then the line: ### Summary\n'));
  assert.ok(!prompt.includes('F1 is open'));
});

// ---- helper-conductor: the review round in a tick's session (D-7, D-9) ----
// Invariant: the Workflow path also runs on the scheduled prompt of a conducted /devkit roadmap run, in that run's tick session
// (probe 2 ran the Workflow there), and the skill still uses the Workflow tool for nothing but this round. Layer: the review-change
// skill's text. Suite: review-round.
// Invariant: the `workflow` path also runs on the scheduled prompt of a conducted `/devkit roadmap` run in its tick session, besides the owner's typed message,
// and the Never list keeps the Workflow tool for this round only and the `workflow` path off untyped turns except that tick session. Layer: the
// review-change skill's text (plugins/core/skills/review-change/SKILL.md). Suite: review-round. (helper-conductor-nits AC-3: marks, not sentences)
test('review-round conductor text: Which path runs counts the scheduled prompt of a conducted roadmap run, and Never keeps the Workflow tool for this round only', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  const para = s.split('\n').find((l) => l.startsWith('**Which path runs.**'));
  assert.ok(para);
  for (const m of ['`/devkit roadmap`', 'scheduled prompt', 'conducted', 'tick session', 'typed']) assert.ok(para.includes(m), m);
  assert.match(para, /`devkit-roadmap-tick: <root>`/);
  const never = s.slice(s.indexOf('\n## Never'));
  const rules = never.split('\n').filter((l) => l.startsWith('- '));
  assert.equal(rules.filter((l) => l.includes('Workflow tool') && l.includes('this round')).length, 1, 'one rule keeps the Workflow tool for this round');
  assert.equal(rules.filter((l) => ['`workflow` path', 'except', 'tick session', 'conducted'].every((m) => l.includes(m))).length, 1, 'one rule keeps the workflow path off untyped turns');
});

// ---- review-round-agents-path-input-helper: the agents path inputs written by the script (AC-1 to AC-7) ----

// `cli`'s spawn on an input file given as it is (the file `inputs` wrote), not one the test builds.
function runOn(sub, file) {
  const r = spawnNodeSync(process.execPath, [CLI, sub, '--input', file], { encoding: 'utf8' });
  let json = null;
  try { json = JSON.parse(r.stdout); } catch { /* not JSON */ }
  return { status: r.status, stdout: r.stdout, stderr: r.stderr, json };
}
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const inputVotes = () => ({
  [`${cq}#F1`]: [keep(), keep(), keep()],
  [`${cq}#F2`]: [refute(), refute(), keep()],
  [`${tc}#F1`]: [keep(), keep(), refute()],
});

// Invariant: `inputs` with stage verify writes the file `verify` takes by hand, `{ args, stage1Files }` over every bench reviewer, and prints its path. Layer: the `inputs` and `verify` CLIs, real process. Suite: review-round.
test('review-round-agents-path-input-helper AC-1 inputs verify writes verify.json, the input verify takes by hand', () => {
  const args = baseArgs({ bench: bench(cq, tc) });
  const answerDir = answerFolder();
  const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: fenced(stage1Of(tc, [finding()])) });
  const r = cli('inputs', { stage: 'verify', args, answerDir });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.json, { files: { verify: join(answerDir, 'inputs', 'verify.json') } });
  const byHand = { args, stage1Files };
  assert.deepEqual(readJson(r.json.files.verify), byHand);
  const written = runOn('verify', r.json.files.verify);
  assert.equal(written.status, 0, written.stderr);
  assert.ok(written.json.jobs.length > 0);
  assert.deepEqual(written.json, cli('verify', byHand).json);
});

// Invariant: `inputs` with stage outcomes writes the file `outcomes` takes by hand, `votes` as given or `{}`, with the round's answerDir. Layer: the `inputs` and `outcomes` CLIs, real process. Suite: review-round.
test('review-round-agents-path-input-helper AC-2 inputs outcomes writes outcomes.json with the votes given or {}', () => {
  const args = baseArgs({ bench: bench(cq, tc) });
  const answerDir = answerFolder();
  const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: fenced(stage1Of(tc, [finding()])) });
  const votes = inputVotes();
  const withVotes = cli('inputs', { stage: 'outcomes', args, answerDir, votes });
  assert.equal(withVotes.status, 0, withVotes.stderr);
  assert.deepEqual(withVotes.json, { files: { outcomes: join(answerDir, 'inputs', 'outcomes.json') } });
  const byHand = { args, stage1Files, votes, answerDir };
  assert.deepEqual(readJson(withVotes.json.files.outcomes), byHand);
  const written = runOn('outcomes', withVotes.json.files.outcomes);
  assert.equal(written.status, 0, written.stderr);
  assert.ok(written.json.jobs.length > 0);
  assert.deepEqual(written.json, cli('outcomes', byHand).json);

  const without = cli('inputs', { stage: 'outcomes', args, answerDir });
  assert.equal(without.status, 0, without.stderr);
  const noVotes = { args, stage1Files, votes: {}, answerDir };
  assert.deepEqual(readJson(without.json.files.outcomes), noVotes);
  assert.deepEqual(runOn('outcomes', without.json.files.outcomes).json, cli('outcomes', noVotes).json);
});

// Invariant: `inputs` with stage finish writes one check-file input per reviewer with an outcome, its `file` the verdict path the writer prompt names (verdictDir included), and the check-file command accepts that file's content and refuses another verdict. Layer: the `inputs`, `outcomes` and `check-file` CLIs, real process. Suite: review-round.
test('review-round-agents-path-input-helper AC-3 inputs finish writes one check-file input per reviewer that accepts the verdict the writer prompt asks for', () => {
  const changeDir = tmpFolder('devkit-review-round-inputs-');
  const answerDir = answerFolder();
  const votes = inputVotes();
  for (const verdictDir of [undefined, 'reviews/resolution']) {
    const args = baseArgs({ changeDir, bench: bench(cq, tc), ...(verdictDir ? { verdictDir } : {}) });
    const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding()]) });
    const r = cli('inputs', { stage: 'finish', args, answerDir, votes });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(Object.keys(r.json.files).sort(), [`check-file-${cq}`, `check-file-${tc}`, 'consolidate']);
    const byHand = cli('outcomes', { args, stage1Files, votes });
    for (const reviewer of [cq, tc]) {
      const file = `${changeDir}/${verdictDir || 'reviews'}/${reviewer}.md`;
      const outcome = byHand.json.outcomes.find((o) => o.reviewer === reviewer);
      const written = r.json.files[`check-file-${reviewer}`];
      assert.deepEqual(readJson(written), { file, outcome });
      assert.ok(byHand.json.jobs.find((j) => j.reviewer === reviewer).prompt.includes(`Write your verdict file ${file}, overwriting it`), reviewer);
      mkdirSync(dirname(file), { recursive: true });
      const body = (o, verdict) => `Verdict: ${verdict}\nCommit: ${o.commit}\n\n${o.heading}\n\n### Findings\n${o.lines.join('\n')}\n\n${o.sections}\n`;
      writeFileSync(file, body(outcome, outcome.verdict));
      const ok = runOn('check-file', written);
      assert.equal(ok.status, 0, ok.stderr);
      writeFileSync(file, body(outcome, outcome.verdict === 'approved' ? 'rejected' : 'approved'));
      const bad = runOn('check-file', written);
      assert.equal(bad.status, 2, reviewer);
      assert.match(bad.stderr, /^review file mismatch:/);
    }
    assert.deepEqual(readdirSync(answerDir).filter((n) => n.endsWith('.prompt.md')), []);
  }
});

// Invariant: `inputs` with stage finish writes the file `consolidate` takes by hand, a reviewer whose answer does not parse in `failed` and with no check-file input. Layer: the `inputs`, `outcomes` and `consolidate` CLIs, real process. Suite: review-round.
test('review-round-agents-path-input-helper AC-4 inputs finish writes consolidate.json, the input consolidate takes by hand', () => {
  const args = baseArgs({ bench: bench(cq, tc, ar) });
  const answerDir = answerFolder();
  const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding()]), [ar]: 'not json at all' });
  const votes = inputVotes();
  const r = cli('inputs', { stage: 'finish', args, answerDir, votes });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.json.files[`check-file-${ar}`], undefined);
  const { outcomes, failed } = cli('outcomes', { args, stage1Files, votes }).json;
  const byHand = { args, outcomes, failed, notes: [] };
  assert.deepEqual(failed.map((f) => f.error), [`review stage failed: ${ar} review`]);
  assert.deepEqual(readJson(r.json.files.consolidate), byHand);
  const written = runOn('consolidate', r.json.files.consolidate);
  assert.equal(written.status, 0, written.stderr);
  assert.ok(written.json.text.length > 0);
  assert.deepEqual(written.json, cli('consolidate', byHand).json);
});

// Invariant: `inputs` refuses an unknown stage, a missing or relative answerDir and votes `outcomes` refuses, exit 3, before it writes anything. Layer: the `inputs` CLI, real process. Suite: review-round.
test('review-round-agents-path-input-helper AC-5 inputs refuses an unknown stage and a bad answerDir, and writes nothing', () => {
  const args = baseArgs({ bench: bench(cq) });
  const cases = [
    [{ stage: 'write' }, /^review input invalid: stage must be verify, outcomes or finish/],
    [{}, /^review input invalid: stage must be verify, outcomes or finish/],
    [{ stage: 7 }, /^review input invalid: stage must be verify, outcomes or finish/],
    [{ stage: 'verify', answerDir: 'answers' }, /^review input invalid: answerDir must be an absolute folder/],
    [{ stage: 'verify', answerDir: '' }, /^review input invalid: answerDir must be an absolute folder/],
    [{ stage: 'verify', answerDir: null }, /^review input invalid: answerDir must be an absolute folder/],
    [{ stage: 'verify', omitAnswerDir: true }, /^review input invalid: answerDir must be an absolute folder/],
    [{ stage: 'outcomes', votes: [] }, /^review input invalid: votes must be an object/],
  ];
  for (const [over, pattern] of cases) {
    const cwd = tmpFolder('devkit-review-round-inputs-');
    const answerDir = answerFolder();
    answerFiles(answerDir, { [cq]: stage1Of(cq, [finding()]) });
    const { omitAnswerDir, ...rest } = over;
    const input = { args, ...(omitAnswerDir ? {} : { answerDir }), ...rest };
    const r = cli('inputs', input, { cwd });
    assert.equal(r.status, 3, JSON.stringify(over));
    assert.match(r.stderr, pattern, JSON.stringify(over));
    assert.equal(existsSync(join(answerDir, 'inputs')), false, JSON.stringify(over));
    assert.deepEqual(readdirSync(cwd), [], JSON.stringify(over));
  }
});

// Invariant: a bench reviewer whose answer file is missing stays in every written file, so `verify` and `outcomes` count it as a failed review as they do on the hand-built input; `inputs` exits 0 and prints one stderr warning line. Layer: the `inputs`, `verify`, `outcomes` and `consolidate` CLIs, real process. Suite: review-round.
test('review-round-agents-path-input-helper AC-7 inputs keeps a reviewer whose answer file is missing, as verify and outcomes do, with one warning line', () => {
  const args = baseArgs({ changeDir: tmpFolder('devkit-review-round-inputs-'), bench: bench(cq, tc) });
  const votes = { [`${cq}#F1`]: [keep(), keep(), keep()], [`${cq}#F2`]: [refute(), refute(), keep()] };
  const warning = /^review inputs warning: no stage-1 answer file for test-coverage-reviewer \(.*test-coverage-reviewer\.json\)/;
  const failedTc = `review stage failed: ${tc} review`;
  for (const stage of ['verify', 'outcomes', 'finish']) {
    const answerDir = answerFolder();
    const present = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()) });
    const stage1Files = { [cq]: present[cq], [tc]: join(answerDir, `${tc}.json`) };
    const r = cli('inputs', { stage, args, answerDir, ...(stage === 'verify' ? {} : { votes }) });
    assert.equal(r.status, 0, `${stage}: ${r.stderr}`);
    const lines = r.stderr.split('\n').filter((l) => l.trim());
    assert.equal(lines.length, 1, `${stage}: ${r.stderr}`);
    assert.match(lines[0], warning, stage);
    if (stage === 'verify') {
      assert.deepEqual(readJson(r.json.files.verify), { args, stage1Files });
      const written = runOn('verify', r.json.files.verify);
      assert.deepEqual(written.json, cli('verify', { args, stage1Files }).json);
      assert.deepEqual(written.json.failed.map((f) => f.error), [failedTc]);
    } else if (stage === 'outcomes') {
      const byHand = { args, stage1Files, votes, answerDir };
      assert.deepEqual(readJson(r.json.files.outcomes), byHand);
      const written = runOn('outcomes', r.json.files.outcomes);
      assert.deepEqual(written.json, cli('outcomes', byHand).json);
      assert.deepEqual(written.json.failed.map((f) => f.error), [failedTc]);
    } else {
      assert.equal(r.json.files[`check-file-${tc}`], undefined);
      const { outcomes, failed } = cli('outcomes', { args, stage1Files, votes }).json;
      const byHand = { args, outcomes, failed, notes: [] };
      assert.deepEqual(readJson(r.json.files.consolidate), byHand);
      const written = runOn('consolidate', r.json.files.consolidate);
      assert.deepEqual(written.json, cli('consolidate', byHand).json);
      assert.deepEqual(failed.map((f) => f.error), [failedTc]);
    }
  }
});

// Invariant: the agents path text names `inputs`, its three stages and its warning, the verify and outcomes steps pass the files it writes, and the flow page's agents line names it. Layer: the review-change skill's text and the flow page. Suite: review-round. (helper-conductor-nits AC-3: marks, not sentences)
test('review-round-agents-path-input-helper AC-6 text the agents path names the inputs command and its three stages', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  for (const m of ['review-round.mjs inputs --input <json>', 'stage: "verify"', 'stage: "outcomes"', 'stage: "finish"', 'review inputs warning:', 'run `inputs` as is']) assert.ok(s.includes(m), m);
  assert.ok(!s.includes('answer file missing'));
  const lineOf = (start) => s.split('\n').find((l) => l.startsWith(start));
  assert.ok(lineOf('2. `node <skill-dir>/scripts/review-round.mjs verify ')?.includes('verify.json'));
  assert.ok(lineOf('3. `node <skill-dir>/scripts/review-round.mjs outcomes ')?.includes('outcomes.json'));
  const flow = readRoot('docs/openspec-flow.md').split('\n').find((l) => l.startsWith('- the `agents` path runs '));
  assert.ok(flow?.includes('`review-round.mjs inputs`'));
});

// ---- review-round-inputs-notes: a round's notes passed to inputs at the finish stage (AC-1 to AC-5) ----

// Invariant: `inputs` with stage finish writes the notes given into `consolidate.json`, and `consolidate` on it prints each as a `- <note>` line, the output it gives on the hand-built input. Layer: the `inputs`, `outcomes` and `consolidate` CLIs, real process. Suite: review-round.
test('review-round-inputs-notes AC-1 inputs finish writes the notes given into consolidate.json and consolidate prints them', () => {
  const args = baseArgs({ bench: bench(cq, tc) });
  const answerDir = answerFolder();
  const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding()]) });
  const votes = inputVotes();
  const notes = ['Workflow result invalid: no reviewMd', 'Workflow lost: no completion notice before the re-run'];
  const r = cli('inputs', { stage: 'finish', args, answerDir, votes, notes });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stderr, '');
  const { outcomes, failed } = cli('outcomes', { args, stage1Files, votes }).json;
  const byHand = { args, outcomes, failed, notes };
  assert.deepEqual(readJson(r.json.files.consolidate), byHand);
  const written = runOn('consolidate', r.json.files.consolidate);
  assert.equal(written.status, 0, written.stderr);
  assert.deepEqual(written.json, cli('consolidate', byHand).json);
  assert.match(written.json.text, /^- Workflow result invalid: no reviewMd$/m);
  assert.match(written.json.text, /^- Workflow lost: no completion notice before the re-run$/m);
});

// Invariant: `inputs` with stage finish and no `notes` key writes `notes: []` into `consolidate.json`. Layer: the `inputs` and `outcomes` CLIs, real process. Suite: review-round.
test('review-round-inputs-notes AC-2 inputs finish without notes writes notes []', () => {
  const args = baseArgs({ bench: bench(cq, tc) });
  const answerDir = answerFolder();
  const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding()]) });
  const votes = inputVotes();
  const r = cli('inputs', { stage: 'finish', args, answerDir, votes });
  assert.equal(r.status, 0, r.stderr);
  const written = readJson(r.json.files.consolidate);
  assert.ok(Object.hasOwn(written, 'notes'));
  assert.deepEqual(written.notes, []);
  const { outcomes, failed } = cli('outcomes', { args, stage1Files, votes }).json;
  assert.deepEqual(written, { args, outcomes, failed, notes: [] });
});

// A fresh empty cwd and a fresh answer folder holding a usable cq answer, as the AC-5 test of review-round-agents-path-input-helper sets up.
function refusedInputs(over, pattern) {
  const cwd = tmpFolder('devkit-review-round-notes-');
  const answerDir = answerFolder();
  answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()) });
  const r = cli('inputs', { args: baseArgs({ bench: bench(cq) }), answerDir, ...over }, { cwd });
  const label = JSON.stringify(over);
  assert.equal(r.status, 3, label);
  assert.match(r.stderr, pattern, label);
  assert.equal(existsSync(join(answerDir, 'inputs')), false, label);
  assert.deepEqual(readdirSync(cwd), [], label);
}

// Invariant: a `notes` key at stage verify or outcomes, whatever its value, is refused with exit 3 and the stage message before anything is written, the stage check running before the value check. Layer: the `inputs` CLI, real process. Suite: review-round.
test('review-round-inputs-notes AC-3 inputs refuses notes at the verify and outcomes stages and writes nothing', () => {
  const cqVotes = Object.fromEntries(Object.entries(inputVotes()).filter(([k]) => k.startsWith(`${cq}#`)));
  const pattern = /^review input invalid: notes belong to stage finish/;
  refusedInputs({ stage: 'verify', notes: ['a note'] }, pattern);
  refusedInputs({ stage: 'outcomes', votes: cqVotes, notes: ['a note'] }, pattern);
  refusedInputs({ stage: 'verify', notes: [] }, pattern);
  refusedInputs({ stage: 'outcomes', notes: 7 }, pattern);
});

// Invariant: at stage finish, a `notes` value that is not a list of strings each holding a non-blank character is refused with exit 3 before anything is written. Layer: the `inputs` CLI, real process. Suite: review-round.
test('review-round-inputs-notes AC-4 inputs refuses notes that are not a list of non-blank strings and writes nothing', () => {
  const votes = inputVotes();
  const pattern = /^review input invalid: notes must be a list of strings/;
  for (const notes of ['a note', {}, null, [''], ['  '], ['\t'], [7], ['ok', null]]) {
    refusedInputs({ stage: 'finish', votes, notes }, pattern);
  }
});

// Invariant: the line of the skill that runs `inputs` with stage finish names the `notes` key, the same votes and `consolidate.json`, says no input is edited by hand, and no longer says a note goes into that file. Layer: the review-change skill's text. Suite: review-round. (helper-conductor-nits AC-3: marks, not sentences)
test('review-round-inputs-notes AC-5 text the finish call passes the round\'s notes in the notes key', () => {
  const s = readRoot('plugins/core/skills/review-change/SKILL.md');
  const line = s.split('\n').find((l) => l.startsWith('Then run `inputs` with `stage: "finish"`'));
  assert.ok(line, 'the finish line');
  for (const m of ['`notes` key', 'leave the key out', 'the same votes', 'consolidate.json', 'no input is edited by hand']) assert.ok(line.includes(m), m);
  assert.ok(!s.includes('goes into that file'));
});

// ---- review-round-verdict-path-one-source: one verdict path rule for the writer prompt and the inputs (AC-1 to AC-4) ----

const VERDICT_RULE = /^function verdictFileOf\(args, reviewer\) \{\n[^\n]*\n\}$/m;
const MARKED_RULE = "function verdictFileOf(args, reviewer) {\n  return args.changeDir + '/marker-verdicts/' + reviewer + '.md';\n}";
const markerOf = (args, reviewer) => `${args.changeDir}/marker-verdicts/${reviewer}.md`;
// A copy of the workflow file in `dir` whose verdict path rule returns the marker path; returns the copy's path.
function markedWorkflow(dir) {
  const text = readFileSync(SCRIPT, 'utf8');
  const marked = text.replace(VERDICT_RULE, () => MARKED_RULE);
  assert.notEqual(marked, text, 'the rules section holds function verdictFileOf(args, reviewer) in its three-line form');
  const file = join(dir, 'review-round.workflow.js');
  writeFileSync(file, marked);
  return file;
}

// Invariant: the verdict path rule is defined once, in the rules section, and exported by the script: `<changeDir>/reviews/<reviewer>.md`, or under `verdictDir` when given; the script holds no copy. Layer: the module's exports and the text of the two files. Suite: review-round.
test('review-round-verdict-path-one-source AC-1 verdictFileOf is exported from the rules section, with and without verdictDir, and review-round.mjs holds no copy', async () => {
  const mod = await import('./review-round.mjs');
  assert.equal(typeof mod.verdictFileOf, 'function', 'verdictFileOf is exported');
  assert.equal(mod.verdictFileOf(baseArgs(), cq), 'openspec/changes/demo/reviews/code-quality-reviewer.md');
  assert.equal(
    mod.verdictFileOf(baseArgs({ verdictDir: 'reviews/resolution' }), cq),
    'openspec/changes/demo/reviews/resolution/code-quality-reviewer.md',
  );
  assert.equal(loadRules().verdictFileOf(baseArgs(), tc), mod.verdictFileOf(baseArgs(), tc));
  const text = readFileSync(SCRIPT, 'utf8');
  const section = text.slice(text.indexOf('rules: begin'), text.indexOf('rules: end'));
  assert.match(section, VERDICT_RULE, 'the rules section holds the rule');
  assert.equal(text.match(/^function verdictFileOf\(/gm)?.length, 1, 'the workflow file defines it once');
  assert.doesNotMatch(readFileSync(CLI, 'utf8'), /\b(?:const|let|var|function)\s+verdictFileOf\b/, 'review-round.mjs holds no copy');
});

// Invariant: the writer prompt names the verdict file the rule returns, not a path of its own: with the rule returning a marker, the path line and the route line name the marker. Layer: `loadRules` on a scratch copy of the workflow file, `writerPrompt`. Suite: review-round.
test('review-round-verdict-path-one-source AC-2 the writer prompt names the path the rule returns, a marker in a scratch copy, with and without verdictDir', () => {
  const rules = loadRules(markedWorkflow(tmpFolder('devkit-review-round-verdict-')));
  for (const over of [{}, { verdictDir: 'reviews/resolution' }]) {
    const message = JSON.stringify(over);
    const args = baseArgs(over);
    const outcome = rules.outcomeOf(args, rules.validateStage1(cq, stage1Of(cq, [finding({ severity: 'nit', text: 'a nit' })]), SHA), {});
    assert.equal(rules.verdictFileOf(args, cq), markerOf(args, cq), message);
    const prompt = rules.writerPrompt(args, outcome);
    assert.ok(prompt.includes(`Write your verdict file ${markerOf(args, cq)}, overwriting it`), message);
    assert.ok(prompt.includes(`cat > ${markerOf(args, cq)} <<'DEVKIT_VERDICT_EOF'`), message);
    assert.ok(!prompt.includes('openspec/changes/demo/reviews/'), message);
  }
});

// Invariant: `inputs` with stage finish writes, as the `file` of each check-file input, the path the rule returns: from a scratch copy beside a workflow file whose rule returns a marker it writes the marker, while the real CLI writes the rule's real path. Layer: the `inputs` and `outcomes` CLIs, real process, scratch copy. Suite: review-round.
test('review-round-verdict-path-one-source AC-3 inputs finish writes the path the rule returns as each check-file file, a marker in a scratch copy, with and without verdictDir', () => {
  const dir = tmpFolder('devkit-review-round-verdict-');
  markedWorkflow(dir);
  for (const name of ['review-round.mjs', 'git-seam.mjs']) writeFileSync(join(dir, name), readFileSync(join(here, name)));
  const changeDir = tmpFolder('devkit-review-round-verdict-');
  const votes = inputVotes();
  const rules = loadRules();
  for (const over of [{}, { verdictDir: 'reviews/resolution' }]) {
    const args = baseArgs({ changeDir, bench: bench(cq, tc), ...over });
    const answerDir = answerFolder();
    const stage1Files = answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding()]) });
    const input = join(dir, `in-${seq += 1}.json`);
    writeFileSync(input, JSON.stringify({ stage: 'finish', args, answerDir, votes }));
    const scratchRun = spawnNodeSync(process.execPath, [join(dir, 'review-round.mjs'), 'inputs', '--input', input], { encoding: 'utf8' });
    assert.equal(scratchRun.status, 0, `${JSON.stringify(over)}: ${scratchRun.stderr}`);
    assert.equal(scratchRun.stderr, '', JSON.stringify(over));
    const marked = Object.fromEntries([cq, tc].map((reviewer) => [reviewer, readJson(JSON.parse(scratchRun.stdout).files[`check-file-${reviewer}`])]));
    const byHand = cli('outcomes', { args, stage1Files, votes }).json;
    const real = cli('inputs', { stage: 'finish', args, answerDir, votes });
    assert.equal(real.status, 0, real.stderr);
    for (const reviewer of [cq, tc]) {
      const message = `${JSON.stringify(over)} ${reviewer}`;
      const outcome = byHand.outcomes.find((o) => o.reviewer === reviewer);
      assert.deepEqual(marked[reviewer], { file: markerOf(args, reviewer), outcome }, message);
      assert.deepEqual(readJson(real.json.files[`check-file-${reviewer}`]), { file: rules.verdictFileOf(args, reviewer), outcome }, message);
      assert.notEqual(rules.verdictFileOf(args, reviewer), markerOf(args, reviewer), message);
    }
  }
});

// ---- review.md and its stage header ---------------------------------------
// Invariant: one command writes the round's section and the `devkit-stage review` header the stage checker reads, on both paths of a
// round (delivered-change-release-asked-again D-5). Layer: `review-round.mjs review-md` and the two skills' text. Suite: review-round.

const stageHeader = (result, round) => `<!-- devkit-stage review result=${result} attempt=${round} commit=${SHA} -->`;
const reviewSection = (round, body) => `# Review: demo, round ${round}\n\n${body}\n`;
const reviewFile = (existing) => {
  const file = join(tmpFolder('devkit-review-round-md-'), 'review.md');
  if (existing !== undefined) writeFileSync(file, existing);
  return file;
};
const writeReviewMd = (file, over = {}) => cli('review-md', { file, args: baseArgs(), consensus: 'PASS', text: reviewSection(1, 'first'), ...over });

test('delivered-change-release-asked-again AC-6 review-md writes a new review.md with the stage header on line 1, passed on PASS, then the round\'s section', () => {
  const file = reviewFile();
  const r = writeReviewMd(file);
  assert.equal(r.status, 0, r.stderr);
  const header = stageHeader('passed', 1);
  assert.deepEqual(r.json, { file, header });
  const written = readFileSync(file, 'utf8');
  assert.equal(written.split('\n')[0], header);
  assert.equal(written.slice(header.length).trim(), reviewSection(1, 'first').trim());
});

test('delivered-change-release-asked-again AC-6 review-md on FAIL writes result=failed with the round as attempt and the head as commit', () => {
  const file = reviewFile(`${stageHeader('passed', 1)}\n\n${reviewSection(1, 'first')}`);
  const r = writeReviewMd(file, { args: baseArgs({ round: 2 }), consensus: 'FAIL', text: reviewSection(2, 'second') });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(file, 'utf8').split('\n')[0], stageHeader('failed', 2));
});

test('delivered-change-release-asked-again AC-6 review-md replaces a header on line 1, inserts one over a file with none, a malformed one or an empty file, and keeps every earlier section', () => {
  const earlier = reviewSection(1, 'first');
  const cases = {
    'a header': `<!-- devkit-stage review result=failed attempt=1 commit=abcdef1 -->\n${earlier}`,
    'no header': earlier,
    'a malformed header': `<!-- devkit-stage review result=maybe -->\n${earlier}`,
    'an empty file': '',
  };
  const header = stageHeader('passed', 2);
  for (const [label, existing] of Object.entries(cases)) {
    const file = reviewFile(existing);
    const r = writeReviewMd(file, { args: baseArgs({ round: 2 }), text: reviewSection(2, 'second') });
    assert.equal(r.status, 0, `${label}: ${r.stderr}`);
    const written = readFileSync(file, 'utf8');
    assert.equal(written.split('\n')[0], header, label);
    assert.equal(written.split('<!-- devkit-stage').length - 1, 1, `${label}: one header\n${written}`);
    assert.ok(written.includes(reviewSection(2, 'second')), `${label}: ${written}`);
    if (existing !== '') assert.ok(written.includes(`${earlier}\n${reviewSection(2, 'second')}`), `${label}: the earlier section, one blank line, the new one\n${written}`);
  }
});

test('delivered-change-release-asked-again AC-6 the reader: parseStageHeader reads what review-md writes from the Workflow result\'s reviewMd and from the agents path\'s consolidate text as stage review with the round\'s result, attempt and commit', () => {
  const outcomesFor = (args, findings, votes) => [outcomeOf(args, validateStage1(cq, stage1Of(cq, findings), SHA), votes)];
  const failing = baseArgs({ round: 2 });
  const workflow = consolidate({ args: failing, outcomes: outcomesFor(failing, [finding()], { F1: [keep(), keep(), keep()] }), failed: [], notes: [] });
  const workflowResult = { consensus: workflow.consensus, reviewMd: workflow.text };
  const passing = baseArgs();
  const agents = cli('consolidate', { args: passing, outcomes: outcomesFor(passing, [], {}), failed: [], notes: [] });
  assert.equal(agents.status, 0, agents.stderr);
  const cases = [
    ['workflow', failing, workflowResult.consensus, workflowResult.reviewMd, { stage: 'review', result: 'failed', attempt: 2, commit: SHA }],
    ['agents', passing, agents.json.consensus, agents.json.text, { stage: 'review', result: 'passed', attempt: 1, commit: SHA }],
  ];
  for (const [path, args, consensus, text, want] of cases) {
    const file = reviewFile();
    const r = writeReviewMd(file, { args, consensus, text });
    assert.equal(r.status, 0, `${path}: ${r.stderr}`);
    assert.deepEqual(parseStageHeader(readFileSync(file, 'utf8')), want, path);
  }
});

test('delivered-change-release-asked-again AC-6 review-md refuses a consensus other than PASS or FAIL, a text that is not a string and invalid args, and writes nothing', () => {
  const control = writeReviewMd(reviewFile());
  assert.equal(control.status, 0, control.stderr);
  const cases = [
    ['a consensus', { consensus: 'MAYBE' }, /consensus/],
    ['a text', { text: 7 }, /text/],
    ['args', { args: { change: 'demo' } }, /args/],
  ];
  for (const [label, over, named] of cases) {
    for (const existing of [undefined, reviewSection(1, 'kept')]) {
      const file = reviewFile(existing);
      const r = writeReviewMd(file, over);
      assert.equal(r.status, 3, `${label}: ${r.stderr}`);
      assert.match(r.stderr, named, label);
      assert.equal(existsSync(file) ? readFileSync(file, 'utf8') : undefined, existing, label);
    }
  }
});

test('delivered-change-release-asked-again AC-6 review-change names review-md on both paths and the ship-change review row leaves the header to it', () => {
  const bullet = readRoot('plugins/core/skills/review-change/SKILL.md').split('\n').find((l) => l.startsWith('- Append this skill\'s consolidated report')) ?? '';
  for (const part of ['review-round.mjs review-md --input <json>', '{ file, args, consensus, text }', '`agents` path', 'Workflow path', '`consolidate`', '`reviewMd`']) {
    assert.ok(bullet.includes(part), part);
  }
  const row = readRoot('plugins/openspec/skills/ship-change/SKILL.md').split('\n').find((l) => l.startsWith('| `review` |')) ?? '';
  assert.ok(row.includes('The `review-change` skill\'s `review-md` command writes the round\'s section and the stage header on line 1 of `review.md`.'), row);
  assert.ok(!row.includes('set its line 1'), row);
  for (const part of ['`review-round.mjs review-md --input <json>`', '`devkit-kit review-round review-md --input <json>`', '`{ file, args, consensus, text }`', '`consensus` and `text` come from `consolidate`']) assert.ok(row.includes(part), part);
});
