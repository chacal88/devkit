// node scripts/test-suite.mjs plugins/openspec/hooks/request-file.test.mjs
// helper-conductor D-17 and D-19: the request files a helper writes in a change's folder (`requests/<n>-<slug>.md`) and the answers
// beside them (`requests/<n>-<slug>.answer.md`): their shape, the refusals, the 12-line summary, the 200-character cut of an
// approval's words. Every fixture is a folder of the test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs, { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, symlinkSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import {
  RequestError, SUMMARY_LINES, APPROVAL_WORDS_MAX, parseRequest, writeRequest, writeAnswer, readAnswer, listRequests, cutApprovalWords,
  REQUEST_GATE_IDS,
} from './request-file.mjs';
import { GATE_IDS } from './standing-answers.mjs';

const AT = new Date('2026-11-28T16:00:00.000Z');

const draft = ({ title = 'Which base?', question = 'Rebase or merge?', facts = 'The base moved.', recommendation = 'Merge.', section = 'Facts' } = {}) =>
  `# Request: ${title}\n\n## Question\n${question}\n\n## ${section}\n${facts}\n\n## Recommendation\n${recommendation}\n`;

function fixture() {
  const dir = tmpFolder('devkit-request-');
  const change = join(dir, 'openspec', 'changes', 'feat');
  mkdirSync(change, { recursive: true });
  const scratch = join(dir, 'scratch');
  mkdirSync(scratch);
  let k = 0;
  const put = (text) => { const file = join(scratch, `draft-${k++}.md`); writeFileSync(file, text); return file; };
  return { change, put, requests: join(change, 'requests') };
}

const refusal = (fn) => { try { fn(); } catch (e) { return e; } assert.fail('expected a refusal'); };

test('request AC-14 write: a draft becomes requests/1-<gate>.md with the header, the numbered title and its three sections', () => {
  const { change, put, requests } = fixture();
  const done = writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  assert.deepEqual({ n: done.n, file: done.file }, { n: 1, file: join(requests, '1-merge.md') });
  const text = readFileSync(done.file, 'utf8');
  assert.match(text, /^<!-- devkit-request gate=merge at=2026-11-28T16:00:00\.000Z -->\n# Request 1: Which base\?\n/);
  const parsed = parseRequest(text);
  assert.equal(parsed.ok, true);
  assert.deepEqual(
    { gate: parsed.gate, at: parsed.at, title: parsed.title, question: parsed.question, facts: parsed.facts, recommendation: parsed.recommendation },
    { gate: 'merge', at: '2026-11-28T16:00:00.000Z', title: 'Which base?', question: 'Rebase or merge?', facts: 'The base moved.', recommendation: 'Merge.' },
  );
});

test('request AC-14 write: a draft that already holds a header and a numbered title is stamped once, not twice', () => {
  const { change, put } = fixture();
  const own = `<!-- devkit-request gate=grill at=2020-01-01T00:00:00.000Z -->\n# Request 9: Old\n${draft().split('\n').slice(1).join('\n')}`;
  const done = writeRequest({ change, gate: 'decision', file: put(own), now: AT });
  const text = readFileSync(done.file, 'utf8');
  assert.equal(text.match(/devkit-request/g).length, 1);
  assert.match(text, /^<!-- devkit-request gate=decision at=2026-11-28T16:00:00\.000Z -->\n# Request 1: Old\n/);
});

test('request AC-14 write: n counts from 1 in the folder and the slug is the gate id', () => {
  const { change, put, requests } = fixture();
  writeRequest({ change, gate: 'grill', file: put(draft()), now: AT });
  writeRequest({ change, gate: 'decision', file: put(draft()), now: AT });
  assert.deepEqual(readdirSync(requests).sort(), ['.1.claim', '.2.claim', '1-grill.md', '2-decision.md']);
});

test('request AC-14 write: a missing heading is refused with exit 3 and the heading it lacks, and nothing is written', () => {
  const { change, put, requests } = fixture();
  for (const heading of ['Question', 'Facts', 'Recommendation']) {
    const e = refusal(() => writeRequest({ change, gate: 'merge', file: put(draft().replace(`## ${heading}`, `## Other`)), now: AT }));
    assert.ok(e instanceof RequestError);
    assert.deepEqual({ code: e.code, exit: e.exit, heading: e.heading }, { code: 'missing-heading', exit: 3, heading: heading });
  }
  assert.equal(existsSync(requests), false);
});

test('request AC-14 write: a heading inside a fenced block does not count', () => {
  const { change, put } = fixture();
  const text = draft().replace('## Facts\nThe base moved.', '## Facts\n```\n## Recommendation\n```\nThe base moved.').replace('\n## Recommendation\nMerge.\n', '\n');
  const e = refusal(() => writeRequest({ change, gate: 'merge', file: put(text), now: AT }));
  assert.equal(e.heading, 'Recommendation');
});

test('request AC-14 write: an unclosed fence is refused', () => {
  const { change, put } = fixture();
  const e = refusal(() => writeRequest({ change, gate: 'merge', file: put(`${draft()}\n\`\`\`\nopen\n`), now: AT }));
  assert.deepEqual({ code: e.code, exit: e.exit }, { code: 'unclosed-fence', exit: 3 });
});

test('request AC-14 write: an unknown gate, a missing draft and a draft with no title are refused, with exit 3', () => {
  const { change, put } = fixture();
  assert.equal(refusal(() => writeRequest({ change, gate: 'coffee', file: put(draft()), now: AT })).code, 'unknown-gate');
  assert.equal(refusal(() => writeRequest({ change, gate: 'merge', file: join(change, 'nope.md'), now: AT })).code, 'no-draft');
  const e = refusal(() => writeRequest({ change, gate: 'merge', file: put(draft().replace(/^# Request: .*\n/, '')), now: AT }));
  assert.deepEqual({ code: e.code, heading: e.heading, exit: e.exit }, { code: 'missing-heading', heading: '# Request', exit: 3 });
});

test('request AC-16 summary: an approval request holds a Summary in place of Facts, at most 12 non-blank lines', () => {
  const { change, put } = fixture();
  assert.equal(SUMMARY_LINES, 12);
  const twelve = Array.from({ length: 12 }, (_, i) => `line ${i + 1}`).join('\n\n');
  const done = writeRequest({ change, gate: 'approval', file: put(draft({ section: 'Summary', facts: twelve })), now: AT });
  assert.equal(parseRequest(readFileSync(done.file, 'utf8')).summary, twelve);
});

test('request AC-16 summary: 13 non-blank lines are refused with summary-too-long and the count, exit 3', () => {
  const { change, put, requests } = fixture();
  const thirteen = Array.from({ length: 13 }, (_, i) => `line ${i + 1}`).join('\n');
  const e = refusal(() => writeRequest({ change, gate: 'approval', file: put(draft({ section: 'Summary', facts: thirteen })), now: AT }));
  assert.deepEqual({ code: e.code, exit: e.exit, count: e.count }, { code: 'summary-too-long', exit: 3, count: 13 });
  assert.equal(existsSync(requests), false);
});

test('request AC-16 summary: an approval request with Facts and no Summary lacks the Summary heading', () => {
  const { change, put } = fixture();
  assert.equal(refusal(() => writeRequest({ change, gate: 'approval', file: put(draft()), now: AT })).heading, 'Summary');
});

test('request AC-14 parse: a text with no header or a gate that is not one reads as not ok', () => {
  assert.equal(parseRequest('# Request 1: x\n').ok, false);
  assert.equal(parseRequest('<!-- devkit-request gate=coffee at=2026-11-28T16:00:00.000Z -->\n# Request 1: x\n').ok, false);
});

test('owner-line-by-hand AC-2 request gates: REQUEST_GATE_IDS is GATE_IDS then dispute, stage, by-hand, pause and draft, and a request of each is written and read back with its gate', () => {
  assert.deepEqual(REQUEST_GATE_IDS, [...GATE_IDS, 'dispute', 'stage', 'by-hand', 'pause', 'draft']);
  const { change, put, requests } = fixture();
  REQUEST_GATE_IDS.forEach((gate, i) => {
    const done = writeRequest({ change, gate, file: put(draft({ section: gate === 'approval' ? 'Summary' : 'Facts' })), now: AT });
    assert.deepEqual({ n: done.n, file: done.file }, { n: i + 1, file: join(requests, `${i + 1}-${gate}.md`) }, gate);
    const parsed = parseRequest(readFileSync(done.file, 'utf8'));
    assert.deepEqual({ ok: parsed.ok, gate: parsed.gate }, { ok: true, gate }, gate);
  });
  assert.deepEqual(listRequests(change).map((r) => r.gate), REQUEST_GATE_IDS);
});

test('owner-line-by-hand AC-3 delegable gates: GATE_IDS still holds the ten ids of the plan base, in order', () => {
  assert.deepEqual(GATE_IDS, ['grill', 'mockup', 'approval', 'retro', 'review-round', 'pr-decision', 'merge', 'decision', 'budget', 'task-left']);
});

test('owner-line-by-hand AC-4 unknown gate: train and coffee are refused unknown-gate with exit 3 naming every request gate, nothing is written, and parseRequest reads each as unknown-gate', () => {
  const { change, put, requests } = fixture();
  for (const gate of ['train', 'coffee']) {
    const e = refusal(() => writeRequest({ change, gate, file: put(draft()), now: AT }));
    assert.deepEqual(
      { code: e.code, exit: e.exit, message: e.message },
      { code: 'unknown-gate', exit: 3, message: `${gate} is not a gate id (${REQUEST_GATE_IDS.join(', ')})` },
    );
    assert.equal(existsSync(requests), false, gate);
    assert.deepEqual(parseRequest(`<!-- devkit-request gate=${gate} at=2026-11-28T16:00:00.000Z -->\n# Request 1: x\n`), { ok: false, code: 'unknown-gate' }, gate);
  }
});

test('request AC-14 answer: writes requests/<n>-<slug>.answer.md with its header and words, and readAnswer reads it back', () => {
  const { change, put, requests } = fixture();
  writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  const done = writeAnswer({ change, n: 1, by: 'delegated', line: 7, words: 'Merge the base.', now: AT });
  assert.equal(done.file, join(requests, '1-merge.answer.md'));
  assert.equal(readFileSync(done.file, 'utf8'), '<!-- devkit-answer by=delegated line=7 at=2026-11-28T16:00:00.000Z -->\n## Answer\nMerge the base.\n');
  assert.deepEqual(readAnswer({ change, n: 1 }), { by: 'delegated', line: 7, at: '2026-11-28T16:00:00.000Z', words: 'Merge the base.' });
});

test('request AC-14 answer: an owner answer with no line records line=none and reads back with a null line', () => {
  const { change, put } = fixture();
  writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  writeAnswer({ change, n: 1, by: 'owner', words: 'Go.', now: AT });
  assert.match(readFileSync(join(change, 'requests', '1-merge.answer.md'), 'utf8'), /^<!-- devkit-answer by=owner line=none at=/);
  assert.equal(readAnswer({ change, n: 1 }).line, null);
});

test('request AC-14 answer: no request, a second answer, another author and a line that is no number are refused with exit 3', () => {
  const { change, put } = fixture();
  assert.equal(refusal(() => writeAnswer({ change, n: 1, by: 'owner', words: 'x', now: AT })).code, 'no-request');
  writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  assert.equal(refusal(() => writeAnswer({ change, n: 1, by: 'tick', words: 'x', now: AT })).code, 'bad-author');
  assert.equal(refusal(() => writeAnswer({ change, n: 1, by: 'owner', line: 'x', words: 'x', now: AT })).code, 'bad-line');
  assert.equal(refusal(() => writeAnswer({ change, n: 1, by: 'owner', words: '  ', now: AT })).code, 'no-words');
  writeAnswer({ change, n: 1, by: 'owner', words: 'x', now: AT });
  const e = refusal(() => writeAnswer({ change, n: 1, by: 'owner', words: 'y', now: AT }));
  assert.deepEqual({ code: e.code, exit: e.exit }, { code: 'already-answered', exit: 3 });
});

test('request AC-14 answer: a file that does not parse reads as no answer', () => {
  const { change, put, requests } = fixture();
  writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  assert.equal(readAnswer({ change, n: 1 }), null);
  const file = join(requests, '1-merge.answer.md');
  for (const text of ['', 'words only\n', '<!-- devkit-answer by=tick line=none at=x -->\n## Answer\nx\n', '<!-- devkit-answer by=owner line=none at=x -->\nno heading\n', '<!-- devkit-answer by=owner line=none at=x -->\n## Answer\n\n']) {
    writeFileSync(file, text);
    assert.equal(readAnswer({ change, n: 1 }), null, JSON.stringify(text));
  }
});

test('request AC-16 words: an approval answer is cut at 200 characters and another gate keeps its words', () => {
  const { change, put } = fixture();
  assert.equal(APPROVAL_WORDS_MAX, 200);
  assert.equal(cutApprovalWords('x'.repeat(250)).length, 200);
  assert.equal(cutApprovalWords('short'), 'short');
  writeRequest({ change, gate: 'approval', file: put(draft({ section: 'Summary' })), now: AT });
  writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  writeAnswer({ change, n: 1, by: 'owner', words: 'a'.repeat(250), now: AT });
  writeAnswer({ change, n: 2, by: 'owner', words: 'b'.repeat(250), now: AT });
  assert.equal(readAnswer({ change, n: 1 }).words.length, 200);
  assert.equal(readAnswer({ change, n: 2 }).words.length, 250);
});

test('request AC-14 list: the requests in order, each with its gate and whether its answer exists', () => {
  const { change, put } = fixture();
  assert.deepEqual(listRequests(change), []);
  writeRequest({ change, gate: 'grill', file: put(draft()), now: AT });
  writeRequest({ change, gate: 'decision', file: put(draft()), now: AT });
  writeAnswer({ change, n: 2, by: 'owner', words: 'x', now: AT });
  assert.deepEqual(listRequests(change).map(({ n, gate, answered }) => ({ n, gate, answered })), [
    { n: 1, gate: 'grill', answered: false },
    { n: 2, gate: 'decision', answered: true },
  ]);
});

test('request AC-14 answer race: the write itself is exclusive, so an answer file the check cannot see is never overwritten', () => {
  const { change, put, requests } = fixture();
  writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  // A dangling link is invisible to `existsSync` but occupied for an exclusive create: the check passes and only the write can refuse.
  const target = join(requests, 'elsewhere.md');
  symlinkSync(target, join(requests, '1-merge.answer.md'));
  assert.equal(existsSync(join(requests, '1-merge.answer.md')), false);
  const e = refusal(() => writeAnswer({ change, n: 1, by: 'owner', words: 'x', now: AT }));
  assert.deepEqual({ code: e.code, exit: e.exit }, { code: 'already-answered', exit: 3 });
  assert.equal(existsSync(target), false);
});

const MODULE = fileURLToPath(new URL('./request-file.mjs', import.meta.url));

// Spawns `node --input-type=module -e <script> <args>` and resolves with its trimmed stdout and its exit code (null when killed).
// `kill` (ms, optional) ends a child still running by then with SIGTERM, so a child that never stops fails its test instead of hanging.
const runAt = (script, args, kill) => new Promise((resolve) => {
  let out = '';
  const child = spawn(process.execPath, ['--input-type=module', '-e', script, ...args], { stdio: ['ignore', 'pipe', 'inherit'], ...(kill ? { timeout: kill } : {}) });
  child.stdout.on('data', (d) => { out += d; });
  child.on('close', (code) => resolve({ out: out.trim(), code }));
});

// Runs `fn` with `fs.writeFileSync` wrapped: `intercept(path)` returns an error code to throw or null to write for real.
function withWrite(intercept, fn) {
  const real = fs.writeFileSync;
  fs.writeFileSync = (file, ...rest) => {
    const code = intercept(String(file));
    if (code) throw Object.assign(new Error(`${code}: ${file}`), { code });
    return real(file, ...rest);
  };
  syncBuiltinESMExports();
  try { return fn(); } finally { fs.writeFileSync = real; syncBuiltinESMExports(); }
}

// Throws `code` for the first write to a path ending in `name` only.
const failOnce = (name, code) => { let done = false; return (path) => (!done && path.endsWith(name) && (done = true) ? code : null); };

test('request AC-14 answer race: two processes answering the same request at once leave exactly one winner and one already-answered', async () => {
  const script = `
    const [module, change, by, start] = process.argv.slice(1);
    const { writeAnswer } = await import(module);
    while (Date.now() < Number(start)) { /* both children leave the line together */ }
    try { writeAnswer({ change, n: 1, by, words: by }); console.log('won'); } catch (e) { console.log(e.code ?? 'error'); }`;
  const run = (change, by, start) => runAt(script, [MODULE, change, by, String(start)]).then((r) => r.out);
  for (let round = 0; round < 15; round++) {
    const { change, put } = fixture();
    writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
    const start = Date.now() + 400;
    const results = (await Promise.all([run(change, 'owner', start), run(change, 'delegated', start)])).sort();
    assert.deepEqual(results, ['already-answered', 'won'], `round ${round}`);
    assert.equal(readAnswer({ change, n: 1 }).by, readAnswer({ change, n: 1 }).words);
  }
});

// Two children write a request each, leaving a barrier together: each drops a ready file and waits for the other's, so the overlap
// does not depend on how fast either process starts. They print the number they got. A child that has not seen the other's ready
// file `bound` ms after writing its own (10 s, the ceiling for a sibling's process start) prints `barrier-timeout` and exits 2; the
// parent kills a child still running `bound` + 20 s after its spawn. With `quits`, the second child exits 3 before its ready file.
async function race(change, drafts, gates, round, { bound = 10_000, quits = false } = {}) {
  const script = `
    const [module, change, gate, file, mine, theirs, bound] = process.argv.slice(1);
    const { writeFileSync, existsSync } = await import('node:fs');
    const { writeRequest } = await import(module);
    writeFileSync(mine, '');
    const until = Date.now() + Number(bound);
    while (!existsSync(theirs) && Date.now() <= until) { /* wait for the other child, at most bound ms */ }
    if (existsSync(theirs)) console.log(writeRequest({ change, gate, file }).n);
    else { console.log('barrier-timeout'); process.exitCode = 2; }`;
  const dir = join(change, '..', `barrier-${round}`);
  mkdirSync(dir);
  const [a, b] = [join(dir, 'a'), join(dir, 'b')];
  const kill = bound + 20_000;
  const runs = await Promise.all([
    runAt(script, [MODULE, change, gates[0], drafts[0], a, b, String(bound)], kill),
    runAt(quits ? 'process.exit(3);' : script, [MODULE, change, gates[1], drafts[1], b, a, String(bound)], kill),
  ]);
  return { printed: runs.map((r) => r.out).sort(), codes: runs.map((r) => r.code) };
}

test('request write race: two processes writing a request of the same gate at once keep both, numbered 1 and 2', async () => {
  for (let round = 0; round < 15; round++) {
    const { change, put, requests } = fixture();
    const { printed, codes } = await race(change, [put(draft({ title: 'A' })), put(draft({ title: 'B' }))], ['merge', 'merge'], round);
    assert.deepEqual(codes, [0, 0], `round ${round}`);
    assert.deepEqual(printed, ['1', '2'], `round ${round}`);
    assert.deepEqual(readdirSync(requests).filter((f) => !f.startsWith('.')).sort(), ['1-merge.md', '2-merge.md'], `round ${round}`);
    const titles = [1, 2].map((n) => {
      const text = readFileSync(join(requests, `${n}-merge.md`), 'utf8');
      assert.match(text.split('\n')[1], new RegExp(`^# Request ${n}: `), `round ${round}`);
      return parseRequest(text).title;
    });
    assert.deepEqual(titles.sort(), ['A', 'B'], `round ${round}`);
    assert.deepEqual(listRequests(change).map((r) => r.n), [1, 2], `round ${round}`);
  }
});

test('request write race: two processes writing requests of different gates at once never share a number', async () => {
  for (let round = 0; round < 15; round++) {
    const { change, put } = fixture();
    const { printed, codes } = await race(change, [put(draft()), put(draft())], ['merge', 'grill'], round);
    assert.deepEqual(codes, [0, 0], `round ${round}`);
    assert.deepEqual(printed, ['1', '2'], `round ${round}`);
    const listed = listRequests(change);
    assert.deepEqual(listed.map((r) => r.n), [1, 2], `round ${round}`);
    assert.deepEqual(listed.map((r) => r.gate).sort(), ['grill', 'merge'], `round ${round}`);
  }
});

test('request write race: a barrier child whose sibling exits before its ready file stops at the bound and exits 2', async () => {
  const { change, put, requests } = fixture();
  const { printed, codes } = await race(change, [put(draft()), put(draft())], ['merge', 'merge'], 0, { bound: 500, quits: true });
  assert.deepEqual(codes, [2, 3]);
  assert.deepEqual(printed, ['', 'barrier-timeout']);
  assert.equal(existsSync(requests), false);
});

test('request write race: the readers ignore a claim file', () => {
  const { change, put, requests } = fixture();
  writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  writeRequest({ change, gate: 'grill', file: put(draft()), now: AT });
  writeFileSync(join(requests, '.7.claim'), '');
  assert.deepEqual(listRequests(change).map((r) => r.n), [1, 2]);
  assert.equal(existsSync(writeAnswer({ change, n: 1, by: 'owner', words: 'x', now: AT }).file), true);
  assert.equal(refusal(() => writeAnswer({ change, n: 7, by: 'owner', words: 'x', now: AT })).code, 'no-request');
  assert.equal(readAnswer({ change, n: 7 }), null);
});

test('request write race: a claim left without a request only skips its number', () => {
  const { change, put, requests } = fixture();
  mkdirSync(requests);
  writeFileSync(join(requests, '.1.claim'), '');
  const done = writeRequest({ change, gate: 'merge', file: put(draft()), now: AT });
  assert.deepEqual({ n: done.n, file: done.file }, { n: 2, file: join(requests, '2-merge.md') });
  assert.match(readFileSync(done.file, 'utf8').split('\n')[1], /^# Request 2:/);
  assert.deepEqual(listRequests(change).map((r) => r.n), [2]);
  assert.equal(readAnswer({ change, n: 1 }), null);
  writeAnswer({ change, n: 2, by: 'owner', words: 'x', now: AT });
  assert.deepEqual(readdirSync(requests).sort(), ['.1.claim', '.2.claim', '2-merge.answer.md', '2-merge.md']);
});

test('request write race: the next number is above both the requests and the claims, and other entries count for nothing', () => {
  const next = (files) => {
    const { change, put, requests } = fixture();
    mkdirSync(requests);
    for (const name of files) writeFileSync(join(requests, name), name.endsWith('.md') ? `<!-- devkit-request gate=grill at=${AT.toISOString()} -->\n# Request 1: x\n` : '');
    return writeRequest({ change, gate: 'merge', file: put(draft()), now: AT }).n;
  };
  assert.equal(next(['1-grill.md', '.4.claim']), 5);
  assert.equal(next(['.2.claim', '6-merge.md', '6-merge.answer.md']), 7);
  assert.equal(next(['.DS_Store', '.x.claim']), 1);
});

test('request write race: EEXIST on the claim takes the next number', () => {
  const { change, put, requests } = fixture();
  const file = put(draft());
  const done = withWrite(failOnce('.1.claim', 'EEXIST'), () => writeRequest({ change, gate: 'merge', file, now: AT }));
  assert.deepEqual({ n: done.n, file: done.file }, { n: 2, file: join(requests, '2-merge.md') });
  assert.match(readFileSync(done.file, 'utf8').split('\n')[1], /^# Request 2:/);
  assert.equal(existsSync(join(requests, '1-merge.md')), false);
});

test('request write race: EEXIST on the request takes the next number', () => {
  const { change, put, requests } = fixture();
  const file = put(draft());
  const done = withWrite(failOnce('1-merge.md', 'EEXIST'), () => writeRequest({ change, gate: 'merge', file, now: AT }));
  assert.equal(done.n, 2);
  assert.deepEqual(readdirSync(requests).sort(), ['.1.claim', '.2.claim', '2-merge.md']);
});

test('request write race: an error other than EEXIST on the claim is thrown as it is', () => {
  const { change, put, requests } = fixture();
  const file = put(draft());
  const e = refusal(() => withWrite((path) => (path.endsWith('.1.claim') ? 'EIO' : null), () => writeRequest({ change, gate: 'merge', file, now: AT })));
  assert.equal(e.code, 'EIO');
  assert.equal(e instanceof RequestError, false);
  assert.deepEqual(readdirSync(requests).filter((f) => !f.startsWith('.')), []);
});

test('request write race: an error other than EEXIST on the request is thrown, leaves its claim, and the next write skips it', () => {
  const { change, put, requests } = fixture();
  const file = put(draft());
  const e = refusal(() => withWrite((path) => (path.endsWith('1-merge.md') ? 'EIO' : null), () => writeRequest({ change, gate: 'merge', file, now: AT })));
  assert.equal(e.code, 'EIO');
  assert.equal(e instanceof RequestError, false);
  assert.deepEqual(readdirSync(requests), ['.1.claim']);
  assert.equal(writeRequest({ change, gate: 'merge', file, now: AT }).n, 2);
});
