// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs
// slow-files-split-2: part 2 of 2 of change-loop-declared.test.mjs, split at its section headings: AC-7, one more review round on the owner's word. The other part is change-loop-declared-ends.test.mjs; what they share is in test-fixtures.mjs, change-loop-fixtures.mjs and change-loop-declared-fixtures.mjs.
// The header of the file before the split: coordinator-loop-fixes: the loop-level tests of the steps and ends the session declares outside the stage gates (design
// D-1 to D-16): the `reply` and `declare` commands of change-loop.mjs and roadmap-loop.mjs, the stop hook on a transcript that
// holds their output, the state a declared end gives, and the devkit skills' text. Every test is named
// `coordinator-loop-fixes AC-<n> T<k> ...` after the design's D-16 table. Run by `node scripts/test-suite.mjs`, in a process of
// its own; alone: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs`.
//
// This file imports only fixtures modules, never a test file. It reads the modules under test through namespace imports, so it
// loads before an export it tests exists; every folder it makes goes through test-tmp.mjs (by the fixtures' helpers).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  git, put, putRun, commitAll, head as stageHead, rowOf, run, endOf, scenario, conflictOnTest, mergeIntoSupport, resolveSupport, reviewResolution,
} from './test-fixtures.mjs';
import { skillText, section, deliveredChange, check, next as loopNext, parsed, build, TDD, REPO_ROOT } from './change-loop-fixtures.mjs';
import * as CL from './change-loop.mjs';
import { tmpFolder } from './test-tmp.mjs';
import { errorOf, declare, linesOf, recordOf, stepsOf, withTasks } from './change-loop-declared-fixtures.mjs';
import { fakeGitFile, realGit, fakeGitEnv, afterChild } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// ---------------------------------------------------------------- AC-7: one more review round on the owner's word (D-4)
// Invariant: at the code review's deadlock (the blocked `ceiling` end of the `review` stage) or the resolution review's (the
// `waiting-review-dispute` end with `detail.resolution`), `declare review-round` with the owner's words (`--stdin words` or `--param words`) records one round of that
// review's scope and prints the action that follows, which then runs exactly one more round; away from a deadlock, or without the
// owner's words, it refuses and records nothing. Layer: the loop CLI on a delivered change in a worktree, `decide`, and
// `deadlockScope`. Suite: change-loop-declared-rounds.

const WORDS = 'one more round';
// A delivered change whose code review failed at rounds 1 and 2, `code-quality-reviewer` rejecting at the head the reviews were
// written on (only the review record is committed after it, so the rejection stays current): the `review` stage's header
// `result=failed attempt=2`, committed after a `result=failed attempt=1` take.
function deadlocked() {
  const d = deliveredChange({ checks: [check('build', 'pass')] });
  const sha = git(d.wt, 'rev-parse', 'HEAD');
  const rejected = (at) => `Verdict: rejected\nCommit: ${at}\n\n# Review\n\n### Findings\n- [blocking] F1 src/feat.ts:1 a thing is wrong\n`;
  put(d.wt, {
    'openspec/changes/feat/reviews/code-quality-reviewer.md': rejected(sha),
    'openspec/changes/feat/review.md': `${stageHead('review', sha, 'failed', 1)}Consensus: FAIL (round 1/2)\n`,
  });
  commitAll(d.wt, 'review round 1');
  put(d.wt, { 'openspec/changes/feat/review.md': `${stageHead('review', sha, 'failed', 2)}Consensus: FAIL (round 1/2)\n\nConsensus: FAIL (round 2/2)\n` });
  commitAll(d.wt, 'review round 2');
  return { ...d, sha, rejected };
}
const isCeilingOfReview = (action) => action.kind === 'end' && action.end.state === 'blocked' && action.end.why === 'ceiling' && action.stage === 'review';

test('coordinator-loop-fixes AC-7 T38 at the code review\'s deadlock declare review-round records round 3 and hands fix-review', () => {
  const { t, wt, env } = deadlocked();
  assert.ok(isCeilingOfReview(parsed(loopNext(t.main, [], env)).action), 'the deadlock first');
  const r = declare(t.main, env, 'review-round', [`words=${WORDS}`]);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(linesOf(r)[0], 'devkit-run: feat');
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.step, action.agent], ['agent', 'fix-review', TDD]);
  assert.deepEqual(action.declared, { key: 'review-round', reply: CL.render('en', 'review-round-authorized', { id: 'feat', round: 3 }) });
  const steps = stepsOf(wt);
  assert.equal(steps.length, 1);
  assert.deepEqual([steps[0].key, steps[0].scope, steps[0].round, steps[0].words], ['review-round', 'review', 3, WORDS]);
});

test('coordinator-loop-fixes AC-7 T39 without the owner\'s words declare review-round records nothing and the deadlock stays', () => {
  const { t, wt, env } = deadlocked();
  for (const params of [[], ['words=']]) {
    const r = declare(t.main, env, 'review-round', params);
    assert.equal(r.code, 3, r.stdout);
    assert.equal(errorOf(r), 'declare-no-words');
    assert.equal(JSON.parse(r.stdout).reply, CL.render('en', 'declare-no-words', { id: 'feat' }));
  }
  assert.equal(existsSync(recordOf(wt)), false);
  assert.ok(isCeilingOfReview(parsed(loopNext(t.main, [], env)).action));
});

test('coordinator-loop-fixes AC-7 T40 away from a deadlock, and a second call right after the first, declare review-round is refused', () => {
  const away = withTasks(['## 1. First', '- [ ] 1.1 code']);
  const r = declare(away.t.main, away.env, 'review-round', [`words=${WORDS}`]);
  assert.equal(r.code, 3, r.stdout);
  assert.equal(errorOf(r), 'declare-not-at-deadlock');
  assert.equal(JSON.parse(r.stdout).reply, CL.render('en', 'declare-not-at-deadlock', { id: 'feat' }));
  assert.equal(existsSync(recordOf(away.wt)), false);
  const { t, wt, env } = deadlocked();
  assert.equal(declare(t.main, env, 'review-round', [`words=${WORDS}`]).code, 0);
  const before = readFileSync(recordOf(wt), 'utf8');
  const again = declare(t.main, env, 'review-round', [`words=${WORDS}`]);
  assert.equal(again.code, 3, again.stdout);
  assert.equal(errorOf(again), 'declare-not-at-deadlock');
  assert.equal(readFileSync(recordOf(wt), 'utf8'), before);
});

// `deadlocked()` with a product fix committed on top, so the round-2 rejection has gone stale.
function fixedPastDeadlock() {
  const d = deadlocked();
  put(d.wt, { 'src/fix.ts': 'fixed\n' });
  commitAll(d.wt, 'fix');
  return d;
}

// Invariant: at the round limit a rejecting verdict, current or stale, stops for the owner until one more round is recorded. Layer:
// the loop CLI on a delivered change in a worktree. Suite: change-loop-declared-rounds.
test('review-round-limit-record AC-4 after a fix committed past the round-2 failure the loop waits at the deadlock, and declare review-round records round 3 with the owner\'s words', () => {
  const { t, wt, env } = fixedPastDeadlock();
  const stuck = parsed(loopNext(t.main, [], env)).action;
  assert.equal(CL.deadlockScope(stuck), 'review', JSON.stringify(stuck));
  assert.notEqual(stuck.step, 'review', 'no review is handed');
  const r = declare(t.main, env, 'review-round', [`words=${WORDS}`]);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { action } = parsed(r);
  assert.deepEqual(action.declared, { key: 'review-round', reply: CL.render('en', 'review-round-authorized', { id: 'feat', round: 3 }) });
  const last = stepsOf(wt).at(-1);
  assert.deepEqual([last.key, last.scope, last.round, last.words], ['review-round', 'review', 3, WORDS]);
  assert.ok(!(action.step === 'review' && action.detail?.round === 1), `no round 1 is handed: ${JSON.stringify(action)}`);
});

// Invariant: at the round limit a rejecting verdict, current or stale, stops for the owner until one more round is recorded. Layer:
// the loop CLI on a delivered change in a worktree. Suite: change-loop-declared-rounds.
test('review-round-limit-record AC-4 after that fix declare review-round without the owner\'s words records nothing and the deadlock stays', () => {
  const { t, wt, env } = fixedPastDeadlock();
  const before = existsSync(recordOf(wt)) ? readFileSync(recordOf(wt), 'utf8') : null;
  const r = declare(t.main, env, 'review-round');
  assert.equal(r.code, 3, r.stdout);
  assert.equal(existsSync(recordOf(wt)) ? readFileSync(recordOf(wt), 'utf8') : null, before);
  assert.equal(CL.deadlockScope(parsed(loopNext(t.main, [], env)).action), 'review');
});

// The owner's words reach the record through standard input, so no character of them reaches the shell (review round 1,
// code-quality F1; the `--stdin` of reply, jira-entry-followups D-5). `--param words` stays for a caller with no shell between.
const SHELL_WORDS = 'yes, one more: `touch y` and $(touch x), the owner\'s "last" round';
const declareStdin = (cwd, env, stdin, extra = []) => CL.main(['declare', 'feat', 'review-round', '--lang', 'en', ...extra, '--stdin', 'words'], { cwd, env, stdin });

test('coordinator-loop-fixes AC-7 T143 declare review-round --stdin words records the owner\'s words byte for byte, as --param words does', () => {
  const viaStdin = deadlocked();
  const r = declareStdin(viaStdin.t.main, viaStdin.env, `${SHELL_WORDS}\n`);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(parsed(r).action.step, 'fix-review');
  assert.equal(stepsOf(viaStdin.wt)[0].words, SHELL_WORDS, 'one final line break removed, every other byte kept');
  const viaParam = deadlocked();
  assert.equal(declare(viaParam.t.main, viaParam.env, 'review-round', [`words=${SHELL_WORDS}`]).code, 0);
  assert.equal(stepsOf(viaParam.wt)[0].words, SHELL_WORDS, '--param words still records the words');
});

test('coordinator-loop-fixes AC-7 T144 a spawned declare review-round --stdin words reads the words from a quoted heredoc', () => {
  const { t, wt, env } = deadlocked();
  const script = `node '${join(REPO_ROOT, 'plugins', 'openspec', 'hooks', 'change-loop.mjs')}' declare feat review-round --stdin words --lang en <<'DEVKIT_ARGS'\n${SHELL_WORDS}\nDEVKIT_ARGS\n`;
  const r = spawnSync('bash', ['-c', script], { cwd: t.main, encoding: 'utf8', env: fakeGitEnv(env) });
  afterChild();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(linesOf({ stdout: r.stdout })[0], 'devkit-run: feat');
  assert.equal(stepsOf(wt)[0].words, SHELL_WORDS);
  for (const f of ['x', 'y']) assert.equal(existsSync(join(t.main, f)), false, `no command of the words ran: no file ${f} in the shell's folder`);
});

test('coordinator-loop-fixes AC-7 T145 declare --stdin refuses another name, the words named twice and an empty input, recording nothing', () => {
  const { t, wt, env } = deadlocked();
  const cases = [
    { name: 'another name', extra: [], stdin: 'text', args: ['declare', 'feat', 'review-round', '--lang', 'en', '--stdin', 'decision'], message: 'declare --stdin reads only words' },
    { name: 'a bad name', extra: [], stdin: 'text', args: ['declare', 'feat', 'review-round', '--lang', 'en', '--stdin', 'Words'], message: '--stdin needs a parameter name of letters, starting with a lower-case one' },
    { name: 'the words twice', extra: ['--param', 'words=x'], stdin: 'text', message: '--param words and --stdin words name the same parameter' },
    { name: 'an empty input', extra: [], stdin: '\n', message: 'declare --stdin words needs the text on standard input' },
  ];
  for (const c of cases) {
    const r = c.args ? CL.main(c.args, { cwd: t.main, env, stdin: c.stdin }) : declareStdin(t.main, env, c.stdin, c.extra);
    assert.equal(r.code, 3, `${c.name}: ${r.stdout}`);
    assert.ok(r.stderr.includes(c.message), `${c.name}: ${r.stderr}`);
    assert.doesNotMatch(r.stdout, /devkit-(run|end):/, c.name);
  }
  assert.equal(existsSync(recordOf(wt)), false, 'nothing recorded');
  assert.ok(isCeilingOfReview(parsed(loopNext(t.main, [], env)).action), 'the deadlock stays');
});

test('coordinator-loop-fixes AC-7 T111 one authorized round runs a round 3 through the loop, and its failure is the deadlock again', () => {
  const { t, wt, env, rejected } = deadlocked();
  const stuck = loopNext(t.main, [], env);
  assert.equal(stuck.code, 2, stuck.stdout);
  assert.ok(isCeilingOfReview(parsed(stuck).action));
  assert.equal(parsed(declare(t.main, env, 'review-round', [`words=${WORDS}`])).action.step, 'fix-review', 'the record is no plan fix');
  put(wt, { 'src/feat.ts': 'fixed\n' });
  git(wt, 'commit', '-q', '-m', 'fix', '--', 'src/feat.ts');
  const fix = git(wt, 'rev-parse', 'HEAD');
  put(wt, { 'openspec/changes/feat/evidence.md': `${stageHead('evidence', fix)}Commit: ${fix}\n\n# Evidence\n\n### Acceptance\n| AC | proof | result |\n|---|---|---|\n| AC-1 | proof | pass: t |\n` });
  const commit = parsed(loopNext(t.main, [], env)).action;
  assert.deepEqual([commit.kind, commit.step], ['agent', 'commit'], JSON.stringify(commit));
  commitAll(wt, 'the record and the evidence');
  const review = parsed(loopNext(t.main, [], env)).action;
  assert.deepEqual([review.kind, review.step, review.detail.round, review.detail.limit], ['session', 'review', 3, 3]);
  const at = git(wt, 'rev-parse', 'HEAD');
  put(wt, {
    'openspec/changes/feat/reviews/code-quality-reviewer.md': rejected(at),
    'openspec/changes/feat/reviews/test-coverage-reviewer.md': `Verdict: approved\nCommit: ${at}\n\n# Review\n`,
    'openspec/changes/feat/review.md': `${stageHead('review', at, 'failed', 3)}Consensus: FAIL (round 2/2)\n\nConsensus: FAIL (round 3/3)\n`,
  });
  commitAll(wt, 'review round 3');
  const again = loopNext(t.main, [], env);
  assert.equal(again.code, 2, again.stdout);
  const end = parsed(again).action;
  assert.ok(isCeilingOfReview(end), JSON.stringify(end));
  assert.equal(end.params.attempt, 3);
});

test('coordinator-loop-fixes AC-7 T112 deadlockScope names the review the owner\'s word answers, and nothing else', () => {
  const dispute = (extra) => build(rowOf('stop-review-deadlock', { reviewers: ['code-quality-reviewer'], ...extra }));
  assert.equal(CL.deadlockScope(dispute({ resolution: true })), 'resolution');
  assert.equal(CL.deadlockScope(dispute()), 'review');
  const ceiling = (stage, flow) => run({ ...(flow ? { flow } : {}), rep: { end: endOf('blocked', stage, 'ceiling-reached', { stage, attempt: 2, failures: 2, ceiling: 2 }) } });
  const codeReview = ceiling('review');
  assert.deepEqual([codeReview.end.why, codeReview.role], ['ceiling', 'review-bench']);
  assert.equal(CL.deadlockScope(codeReview), 'review');
  const project = JSON.parse(readFileSync(join(REPO_ROOT, 'plugins', 'openspec', 'schemas', 'devkit-project', 'flow.json'), 'utf8'));
  const adr = ceiling('review', project);
  assert.equal(adr.role, 'adr-reviewer');
  for (const [what, action] of [
    ['the readiness at its ceiling', ceiling('readiness')], ['the evidence at its ceiling', ceiling('evidence')], ['an ADR review at its ceiling', adr],
    ['a review with no progress', run({ rep: { end: endOf('blocked', 'review', 'no-progress', { stage: 'review' }) } })],
    ['an agent step', build(rowOf('implement', { phase: 1 }))],
  ]) assert.equal(CL.deadlockScope(action), null, what);
});

test('coordinator-loop-fixes AC-7 T95 decide on a resolution deadlock carries detail.resolution; the code review\'s carries no detail', () => {
  const res = build(rowOf('stop-review-deadlock', { reviewers: ['code-quality-reviewer'], resolution: true }));
  assert.deepEqual([res.kind, res.end.state, res.end.why, res.detail], ['end', 'waiting-for-owner', 'waiting-review-dispute', { resolution: true }]);
  const code = build(rowOf('stop-review-deadlock', { reviewers: ['code-quality-reviewer'] }));
  assert.equal(code.end.why, 'waiting-review-dispute');
  assert.equal(Object.hasOwn(code, 'detail'), false);
});

// A two-prs change (`scenario`) whose stage files all passed at its code commit, both pull requests open, the test branch in conflict
// and the resolution on the support branch still rejected after round 2: the loop's next action is the resolution's deadlock.
function resolutionDeadlock() {
  const s = scenario();
  const code = git(s.wt, 'rev-parse', 'HEAD~1');
  const dir = 'openspec/changes/feat/';
  put(s.wt, {
    [`${dir}requirements.md`]: `${stageHead('requirements', code)}# Requirements\n`,
    [`${dir}specs/s/spec.md`]: `${stageHead('specs', code)}# Spec\n`,
    [`${dir}tasks.md`]: `${stageHead('tasks', code)}# Tasks\n\n## 1. Phase\n\n- [x] 1.1 code\n`,
    [`${dir}evidence.md`]: `${stageHead('evidence', code)}${readFileSync(join(s.wt, dir, 'evidence.md'), 'utf8')}`,
    [`${dir}review.md`]: `${stageHead('review', code)}Consensus: PASS (round 1/2)\n`,
  });
  commitAll(s.wt, 'stage headers');
  git(s.wt, 'push', '-q', 'origin', 'feat');
  s.openBoth();
  conflictOnTest(s);
  mergeIntoSupport(s, s.next());
  const resolved = resolveSupport(s.next());
  reviewResolution(s, resolved, {
    verdict: { 'code-quality-reviewer': 'rejected' }, findings: { 'code-quality-reviewer': '- [blocking] F1 src/a.ts:1 a line of the task branch was lost\n' }, consensus: 'FAIL (round 2/2)',
  });
  return s;
}

test('coordinator-loop-fixes AC-7 T96 declare review-round answers the deadlock in front of the owner: the resolution\'s, or the code review\'s', (t) => {
  realGit(t);
  const s = resolutionDeadlock();
  const stuck = parsed(loopNext(s.wt, [], s.env)).action;
  assert.deepEqual([stuck.kind, stuck.end?.why, stuck.detail], ['end', 'waiting-review-dispute', { resolution: true }], JSON.stringify(stuck));
  const r = declare(s.wt, s.env, 'review-round', [`words=${WORDS}`]);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  // D-1 (plan revision of 2026-11-24): the uncommitted record is a change-folder file the pull request lacks, so the
  // delivery checker's item 5 gives `push` first; the push is the resolution path's commit of the owner's words.
  const pushed = parsed(r).action;
  assert.equal(pushed.step, 'push', JSON.stringify(pushed));
  assert.match(pushed.brief, /uncommitted files in the change folder: [^"]*openspec\/changes\/feat\/declared\.json/, 'the push names the record');
  const steps = stepsOf(s.wt);
  assert.deepEqual(steps.map((x) => [x.key, x.scope, x.round]), [['review-round', 'resolution', 3]]);
  assert.equal(parsed(loopNext(s.wt, [], s.env)).action.step, 'push', 'push while the record is uncommitted');
  git(s.wt, 'add', 'openspec/changes/feat/declared.json');
  git(s.wt, 'commit', '-q', '-m', 'the owner\'s words', '--', 'openspec/changes/feat/declared.json');
  git(s.wt, 'push', '-q', 'origin', 'feat');
  assert.equal(parsed(loopNext(s.wt, [], s.env)).action.step, 'fix-resolution', 'fix-resolution once the record is committed and pushed');
  const code = deadlocked();
  assert.equal(declare(code.t.main, code.env, 'review-round', [`words=${WORDS}`]).code, 0);
  assert.deepEqual(stepsOf(code.wt).map((x) => [x.scope, x.round]), [['review', 3]]);
});

test('coordinator-loop-fixes AC-7 T97 collectState on a two-prs change: the resolution\'s limit counts only its own authorized rounds', (t) => {
  realGit(t);
  const s = scenario();
  s.openBoth();
  const write = (scope) => writeFileSync(recordOf(s.wt), JSON.stringify({ version: 1, steps: [{ key: 'review-round', scope, round: 3, words: WORDS, at: '2026-11-24T10:00:00.000Z' }] }));
  assert.equal(s.state().twoPrs.resolution.limit, 2, 'no record');
  write('resolution');
  assert.equal(s.state().twoPrs.resolution.limit, 3, 'one resolution entry');
  write('review');
  assert.equal(s.state().twoPrs.resolution.limit, 2, 'only a review entry');
});

test('coordinator-loop-fixes AC-7 T44 the skills name declare review-round from the owner\'s own typed message, and pass the limit', () => {
  const ship = readFileSync(join(REPO_ROOT, 'plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md'), 'utf8').split('\n');
  const row = (step) => ship.find((l) => l.startsWith(`| \`${step}\` |`));
  const deadlock = row('stop-review-deadlock');
  assert.ok(deadlock.includes("change-loop.mjs declare <id> review-round --stdin words` with their words on standard input, through the quoted heredoc `<<'DEVKIT_ARGS'` and its terminator rule"), deadlock);
  assert.doesNotMatch(deadlock, /--param words/, 'the words never go on the command line');
  assert.ok(deadlock.includes("the owner's own typed message"), deadlock);
  assert.ok(deadlock.includes('`declared.reply`'), deadlock);
  assert.ok(deadlock.includes('after its last round (2 unless the owner authorized more)'), deadlock);
  for (const step of ['review', 'review-resolution']) assert.ok(row(step).includes('`next.limit`'), `${step} passes next.limit`);
  const gates = section(skillText(), '## Owner gates', '## Waiting on GitHub');
  assert.ok(gates.includes("hooks/change-loop.mjs declare <id> review-round --stdin words --lang ${user_config.language} <<'DEVKIT_ARGS'` with their words as the heredoc body, through its terminator rule"), 'the Owner gates pass the words through the quoted heredoc');
  assert.doesNotMatch(gates, /--param words/, 'the words never go on the command line');
  assert.ok(gates.includes("the owner's own typed message"), 'the Owner gates name the owner\'s own typed message');
  assert.ok(gates.includes('A `blocked` end whose `end.why` is `ceiling` and whose `stage` is `review` is the code review\'s deadlock'), gates);
  const review = readFileSync(join(REPO_ROOT, 'plugins', 'core', 'skills', 'review-change', 'SKILL.md'), 'utf8');
  const args = review.split('\n').find((l) => l.startsWith('Build `args` first'));
  assert.match(args, /\blimit\b/, 'review-change\'s args name limit');
  assert.match(review, /Consensus: PASS \| FAIL \(round N\/<limit>\)/);
});

// Invariant (AC-4): both skills say a delegated review round is recorded by the run's session in its sweep, never in the drive that reached the deadlock. Layer: the skills' text. Suite: change-loop-declared-rounds.
test('dispute-delegation AC-4 the skills: the stop-review-deadlock row and the Owner gates record a delegated review round in a conducted run\'s sweep, never in the drive that reached it', () => {
  const ship = readFileSync(join(REPO_ROOT, 'plugins', 'openspec', 'skills', 'ship-change', 'SKILL.md'), 'utf8').split('\n');
  const row = ship.find((l) => l.startsWith('| `stop-review-deadlock` |'));
  const gates = section(skillText(), '## Owner gates', '## Waiting on GitHub');
  const exception = 'The one exception is a conducted roadmap run whose standing answers delegate `review-round`';
  const never = 'never in the drive that reached the deadlock';
  for (const phrase of [exception, 'after its `record-delegated` action of the gate `dispute`', never, 'delegated to <who> in openspec/standing-answers.md:<line>: "<quote>"']) assert.ok(row.includes(phrase), `the row: ${phrase}`);
  for (const phrase of [exception, never, 'after the `record-delegated` action of the gate `dispute`']) assert.ok(gates.includes(phrase), `the Owner gates: ${phrase}`);
});

// Invariant (AC-4): a delegated dispute request leaves nothing uncommitted in the change folder, so the delegated round is declared at the deadlock itself. Layer: `requestCmd` (spawned), then the `declare` command of change-loop.mjs. Suite: change-loop-declared-rounds.
test('dispute-delegation AC-4 a delegated dispute request writes no file and declare review-round passes right after', (t) => {
  realGit(t);
  const s = resolutionDeadlock();
  put(s.main, { 'openspec/standing-answers.md': '## Delegations\n- review-round: delegated to Kaue: "one more round at a deadlock"\n' });
  putRun(s.main, { queue: ['feat'] });
  const drafts = tmpFolder('devkit-declared-draft-');
  put(drafts, { 'draft.md': '# Request: one more round?\n\n## Question\n- One more review round?\n\n## Facts\nThe resolution review is at its deadlock.\n\n## Recommendation\nOne more round.\n' });
  const loop = join(REPO_ROOT, 'plugins', 'openspec', 'hooks', 'roadmap-loop.mjs');
  const r = spawnSync(process.execPath, [loop, 'request', '--change', 'feat', '--gate', 'dispute', '--file', join(drafts, 'draft.md'), '--lang', 'en'], { cwd: s.main, encoding: 'utf8', env: fakeGitEnv(s.env) });
  afterChild();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = JSON.parse(r.stdout);
  assert.deepEqual([out.delegated, out.request], [true, null]);
  assert.equal(existsSync(join(s.wt, 'openspec', 'changes', 'feat', 'requests')), false);
  const declared = declare(s.wt, s.env, 'review-round', [`words=${WORDS}`]);
  assert.equal(declared.code, 0, declared.stdout + declared.stderr);
  assert.deepEqual(stepsOf(s.wt).map((x) => [x.key, x.scope, x.round]), [['review-round', 'resolution', 3]]);
});
