// node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs
// change-loop.test.mjs, part 1 of 5 (fast-suite D-6): its sections "settings (D-9)" to "/devkit setup (project-setup D-1, D-2, D-8)", lines 1 to 1244 of the file before the split, in the same order, no test renamed and none moved out of its section. What more than one part uses is in change-loop-fixtures.mjs.
// The header of the file before the split: change-coordinator, part 1 of 3 (suite-speed D-11; the other parts are change-loop-compozy.test.mjs and change-loop-remote.test.mjs): the loop, its commands and its locks (phase 1: settings, replies and the decision; phase 2: start, open, script, wait; phase 3: the locks). What the three parts share is in change-loop-fixtures.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpFolder, tmpRoot } from './test-tmp.mjs';
import { spawnSync } from 'node:child_process';
import {
  gitRepo, put, commitAll, git, roundRepo, cleanEnvLoop as cleanEnv, FLOWS, stageOf, nextOf, endOf, reportOf, rowOf, run, planChange, shipRepo,
} from './test-fixtures.mjs';
import { shipConfig, collectState, buildReport, parseTasks } from './deliver-check.mjs';
import { actorOf, deliveryRow } from './delivery-row.mjs';
import { TEXT } from './flow-check.mjs';
import * as changeLoopModule from './change-loop.mjs';
import {
  readDevkitSettings, normalizeLang, MESSAGES, render, exitCodeOf, ROW_STEPS, main, HOOKS_DIR, LoopUsageError, runCommand,
} from './change-loop.mjs';
import {
  HERE, LOOP, TDD, COMMIT, PLANNER, read, configRepo, shape, says, build, next, parsed, check, deliveredChange, startRun, body, titleEn, whereNext,
  snapshot, addChange, devkitRepo, WAIT, waited, PLAN_UP_TO_TASKS, IDENT, READINESS, VERIFIER, buildRep, pmvFacts,
} from './change-loop-fixtures.mjs';
import { fakeGitFile, spawnNodeSync, fakeGitEnv, afterChild } from '../../../scripts/git-fake.mjs';

fakeGitFile();

// The same git identity the whole file had when it was one file (see IDENT in change-loop-fixtures.mjs).
for (const [k, v] of Object.entries(IDENT)) process.env[k] ??= v;

// ---------------------------------------------------------------- settings (D-9)

test('change-loop settings: no block gives en and claude', () => {
  for (const text of ['schema: devkit\n', 'schema: devkit\ndevkit:\n', 'schema: devkit\ndevkit:\n  driver:\n', null]) {
    assert.deepEqual(readDevkitSettings(configRepo(text)), { driver: 'claude', language: 'en', unknown: [] }, JSON.stringify(text));
  }
});

test('change-loop settings: a block with both keys, quoted and with a comment', () => {
  const plain = readDevkitSettings(configRepo('schema: devkit\ndevkit:\n  language: pt-BR\n  driver: compozy\n'));
  assert.deepEqual(plain, { driver: 'compozy', language: 'pt-BR', unknown: [] });
  const dressed = readDevkitSettings(configRepo('schema: devkit\ndevkit:   # the settings\n  language: "en-GB"   # the files\n  driver: \'script\'  # who runs it\nship:\n  devkit: pr\n'));
  assert.deepEqual(dressed, { driver: 'script', language: 'en-GB', unknown: [] });
});

test('change-loop settings: an unknown driver and a value that is not a language tag are flagged', () => {
  const s = readDevkitSettings(configRepo('devkit:\n  language: "not a tag"\n  driver: robot\n'));
  assert.deepEqual(s.unknown.map((u) => [u.setting, u.value]), [['driver', 'robot'], ['language', 'not a tag']]);
  assert.match(s.unknown.find((u) => u.setting === 'driver').accepted, /claude.*compozy.*script/);
  assert.deepEqual(readDevkitSettings(configRepo('devkit:\n  language: english\n')).unknown.map((u) => u.setting), ['language']);
});

test('change-loop settings: other keys of the block and keys of other blocks are ignored', () => {
  const s = readDevkitSettings(configRepo('devkit:\n  mockups: always\n  driver: claude\nship:\n  language: fr\n  driver: robot\n'));
  assert.deepEqual(s, { driver: 'claude', language: 'en', unknown: [] });
});

test('change-loop settings: shipConfig of deliver-check gives the same with and without the block', () => {
  const base = 'schema: devkit\nship:\n  devkit: pr\nmerge_method: squash\n';
  const withBlock = `${base}devkit:\n  language: pt-BR\n  driver: claude\n`;
  assert.deepEqual(shipConfig(configRepo(withBlock), 'devkit'), shipConfig(configRepo(base), 'devkit'));
  assert.equal(shipConfig(configRepo(withBlock), 'devkit').ship, 'pr');
});

// ---------------------------------------------------------------- replies (D-9)

const SAMPLE = {
  id: 'add-csv-export', n: 2, list: 'add-csv-export', verb: 'roadmap', round: 18, value: 'fr', accepted: 'claude, compozy, script',
  number: 12, url: 'https://github.com/o/r/pull/12', error: 'timeout', attempt: 3, phase: 2, where: 'the next step', stage: 'Code review',
  places: 3, count: 2, open: 2, load: 92, limit: 80, queue: 5, archived: 9, word: 'many', after: 'add-csv-import', gate: 'approval', phases: 4,
  version: 1, state: 'github', machine: 'avel', taken: 1, entry: 'avel', field: 'folder', fix: 'compozy daemon start', run: 'looprun-1',
  branch: 'develop', base: 'master', default: 'main', installed: '2.46.0', minimum: '2.50.0', key: 'PROJ-482', name: 'In Review', choices: 'move it to "In Review"; only comment; no',
  spent: 2100000, cap: 2000000, reason: 'red on its own head', tag: 'v1.3.0', at: 'd4e5f60', sha: 'a1b2c3d', models: 'opus 3210, sonnet 1105', tokens: 4315, from: 'haiku', to: 'sonnet',
  file: '/work/repo/.claude/worktrees/add-csv-export/openspec/changes/add-csv-export/.openspec.yaml', decision: 'the dependency upgrade',
  total: 15, all: 6, running: 3, waiting: 2, blocked: 1, blockedWord: 'blocked', done: 12, task: 'devkit-roadmap-tick-repo-1a2b3c4d',
  command: '/devkit roadmap alpha',
};
// The replies that name a file: the budget stop names the change's settings file, where the owner raises the cap, and the lost stage
// marker names the stage file whose first line is restored, also as the reason inside the keys that hold `{why}`.
const NAMES_ITS_FILE = ['waiting-budget', 'blocked-why.marker-missing', 'blocked-why.slice-marker-missing', 'slice-unreadable'];
const WHY_NAMES_ITS_FILE = ['marker-missing', 'slice-marker-missing'];
const STAGE_SAMPLE = { en: 'Code review', 'pt-BR': 'Revisão de código' };
const tokensOf = (template) => [...new Set([...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))];
const codes = (lang, prefix) => Object.keys(MESSAGES[lang]).filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length));

// The keys whose `{why}` is a blocked reason (`blocked-why.` codes); written out here so the test pins the list of `render`.
const BLOCKED_WHY_KEYS = ['blocked', 'roadmap-blocked', 'roadmap-blocked-others', 'need.blocked'];

// Every combination the table can render: a key, and for a parameter that names a code, each code of its family.
function renderings(lang) {
  const out = [];
  for (const [key, template] of Object.entries(MESSAGES[lang])) {
    const base = { ...SAMPLE, stage: STAGE_SAMPLE[lang], title: STAGE_SAMPLE[lang], script: 'devkit', other: 'devkit-lite', setting: 'driver', driver: 'compozy', what: 'checks', why: 'small' };
    const tokens = tokensOf(template);
    const family = tokens.includes('why') ? (BLOCKED_WHY_KEYS.includes(key) ? codes(lang, 'blocked-why.') : codes(lang, 'why.'))
      : tokens.includes('what') ? codes(lang, 'what.')
        : tokens.includes('driver') ? codes(lang, 'driver.')
          : tokens.includes('setting') ? codes(lang, 'setting.')
            : tokens.includes('gate') ? codes(lang, 'gate.')
              : tokens.includes('script') ? codes(lang, 'script.') : [null];
    const slot = ['why', 'what', 'driver', 'setting', 'gate', 'script'].find((t) => tokens.includes(t));
    for (const code of family) out.push({ key, code: slot === 'why' ? code : null, text: render(lang, key, slot && code ? { ...base, [slot]: code } : base) });
  }
  return out;
}

const hyphenated = (names) => names.filter((n) => n.includes('-'));
const wordRe = (name) => new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`);

test('change-loop replies: no internal term in either language', () => {
  const ids = Object.values(FLOWS).flatMap((f) => f.stages.flatMap((s) => [s.id, s.role, ...(s.helpers ?? [])]));
  const deliverSteps = [...read('deliver-check.mjs').matchAll(/\bstep\('([a-z][a-z-]*)'/g)].map((m) => m[1]);
  // One-word ids, steps and reason codes (review, retro, archived) are English words the owner uses and stay allowed.
  const refusedIds = [...new Set([...hyphenated(ids), ...hyphenated(deliverSteps), ...hyphenated(Object.keys(TEXT.en))])];
  assert.ok(codes('en', 'blocked-why.').includes('marker-missing'), 'the lost marker is a blocked reason');
  const refusedWords = ['flow-check', 'deliver-check', 'conduct-check', 'change-loop', 'roadmap-loop', 'load_limit', 'devkit-core', 'devkit-openspec', 'devkit-lite', 'subagent', 'progressKey', 'reasonCode', 'onFail'];
  assert.ok(refusedIds.length > 20 && refusedIds.includes('code-quality-reviewer') && refusedIds.includes('stop-branch') && refusedIds.includes('no-progress'));
  assert.deepEqual(Object.keys(MESSAGES.en).sort(), Object.keys(MESSAGES['pt-BR']).sort(), 'the same keys in both languages');
  // Parameter texts the design table gives identically in both languages (a product name and a word that is the same).
  const EXEMPT_EQUAL = ['driver.compozy', 'setting.driver', 'roadmap-stayed', 'need.owner', 'running.stage', 'setting.budget'];
  for (const lang of ['en', 'pt-BR']) {
    for (const { key, code, text } of renderings(lang)) {
      assert.ok(typeof text === 'string' && text.length > 0 && !/undefined|NaN|\[object|\{\w+\}/.test(text), `${lang} ${key}: ${text}`);
      assert.ok(!text.includes('`'), `${lang} ${key} has a backtick: ${text}`);
      if (NAMES_ITS_FILE.includes(key) || WHY_NAMES_ITS_FILE.includes(code)) assert.ok(text.includes(SAMPLE.file), `${lang} ${key} does not name the file: ${text}`);
      else assert.ok(!/[\w.-]+\.(md|json|mjs|js|ts|ya?ml)\b/.test(text), `${lang} ${key} names a file: ${text}`);
      assert.ok(!/\b[a-z][\w-]*=\S/i.test(text), `${lang} ${key} has a name=value shape: ${text}`);
      for (const name of [...refusedIds, ...refusedWords]) assert.ok(!wordRe(name).test(text), `${lang} ${key} holds ${name}: ${text}`);
      assert.ok(!/(^|\s)--[a-z]/i.test(text), `${lang} ${key} holds an option: ${text}`);
      assert.ok(!/(^|\s)\?(\s|$)/.test(text), `${lang} ${key} holds a lone ?: ${text}`);
    }
  }
  // The usage error's reply (exit 3 of main on an unknown option, a missing change) is one more message of the table.
  for (const lang of ['en', 'pt-BR']) {
    for (const argv of [['next', '--lang', lang, '--bogus'], ['next', '--lang', lang], ['open', '--lang', lang, '--script', 'devkit'], ['reply', 'no-such-key', '--lang', lang], ['teleport', '--lang', lang]]) {
      const r = main(argv, { cwd: tmpRoot(), env: cleanEnv });
      const { reply, error } = JSON.parse(r.stdout);
      assert.equal(r.code, 3, argv.join(' '));
      assert.equal(reply, MESSAGES[lang]['request-unreadable'], `${lang}: ${argv.join(' ')}`);
      assert.ok(!/(^|\s)--[a-z]/i.test(reply) && !/(^|\s)\?(\s|$)/.test(reply) && !/change-loop|\.mjs/.test(reply), reply);
      assert.ok(error.length > 0, 'the raw message stays in the error field');
    }
  }
  assert.ok(MESSAGES.en['request-unreadable'] && MESSAGES['pt-BR']['request-unreadable'], 'the key is in both languages');
  // The two checks above refuse what the old reply held: an option and a lone question mark.
  assert.ok(/(^|\s)--[a-z]/i.test('stopped (unknown option --bogus; usage: change-loop.mjs next --change x)'));
  assert.ok(/(^|\s)\?(\s|$)/.test('The change ? stopped'));
  for (const key of Object.keys(MESSAGES.en)) {
    if (EXEMPT_EQUAL.includes(key)) continue;
    assert.notEqual(MESSAGES.en[key], MESSAGES['pt-BR'][key], `${key} is translated`);
  }
});

test('jira-entry AC-3 the replies for no connector and an unreadable task name the key, ask for text and hold no internal term, in both languages', () => {
  for (const key of ['task-no-connector', 'task-unreadable']) {
    const said = {};
    for (const lang of ['en', 'pt-BR']) {
      const r = main(['reply', key, '--lang', lang, '--param', 'key=PROJ-482'], { env: cleanEnv });
      assert.equal(r.code, 0, `${lang} ${key}: ${r.stderr}`);
      assert.match(r.stdout, /PROJ-482/, `${lang} ${key} names the key`);
      assert.match(r.stdout, /\/devkit change/, `${lang} ${key} asks for text`);
      assert.doesNotMatch(r.stdout, /devkit-end:/, `${lang} ${key} ends no run`);
      assert.doesNotMatch(r.stdout, /change-loop|\.mjs|connector tool|getJiraIssue/, `${lang} ${key} holds no internal term`);
      said[lang] = r.stdout;
    }
    assert.notEqual(said.en, said['pt-BR'], `${key} is translated`);
  }
});

test('change-loop replies: an unset or unknown language is Brazilian Portuguese, en stays English', () => {
  for (const v of [undefined, '', '${user_config.language}', 'fr', 'EN']) assert.equal(normalizeLang(v), 'pt-BR', String(v));
  assert.equal(normalizeLang('en'), 'en');
  assert.equal(normalizeLang('pt-BR'), 'pt-BR');
  assert.equal(render('en', 'nothing-to-resume', {}), 'There is no unfinished change to continue: type /devkit change and what you want done.');
  assert.match(render('pt-BR', 'nothing-to-resume', {}), /^Não há change por terminar/);
});

test('change-loop replies: a stage reads as a noun phrase in each language', () => {
  assert.equal(render('en', 'where.next', { stage: 'Plan readiness' }), 'next is the plan readiness');
  assert.equal(render('en', 'where.next', { stage: 'E2E tests' }), 'next is the E2E tests');
  assert.equal(render('pt-BR', 'where.next', { stage: 'Revisão do plano' }), 'a próxima é a etapa Revisão do plano');
  assert.equal(render('en', 'waiting-unrun-stage', { id: 'x', stage: 'Screen mock-up' }), 'The screen mock-up of x has an unfinished file that no role of this version can finish: tell me its result, or remove it.');
  assert.equal(render('pt-BR', 'blocked', { id: 'x', why: 'ceiling', stage: 'Revisão do plano', attempt: 3 }), 'A change x parou: a etapa Revisão do plano chegou ao limite de falhas seguidas (3). Nada mais roda até isso ser resolvido.');
});

// ---------------------------------------------------------------- the decision, synthetic (D-5)

test('change-loop decide: P1 a folder that was never opened ends blocked', () => {
  const a = run({ rep: { next: nextOf(FLOWS.devkit, 'open', 'no-file', { file: '.openspec.yaml' }), stages: { open: { state: 'pending', reasonCode: 'no-file' } } } });
  assert.deepEqual(shape(a), ['end', 'blocked', 'not-opened', 2]);
  assert.equal(a.reply, says('blocked', { why: 'not-opened' }));
  assert.equal(a.version, 1);
  assert.deepEqual([a.change, a.script, a.root, a.branch, a.filesLanguage], ['feat', 'devkit', '/w/feat', 'feat', 'en']);
});

test('change-loop decide: P2 the requirements, whatever the reason, and a wait for the owner there, are the grill', () => {
  for (const [rep, label] of [
    [{ next: nextOf(FLOWS.devkit, 'requirements', 'no-file') }, 'no file'],
    [{ next: nextOf(FLOWS.devkit, 'requirements', 'not-judged') }, 'not judged'],
    [{ end: endOf('waiting-for-owner', 'requirements', 'owner-pending') }, 'waiting for the owner'],
  ]) {
    const a = run({ rep });
    assert.deepEqual([a.kind, a.stage, a.role, exitCodeOf(a)], ['grill', 'requirements', 'change-coordinator', 0], label);
    assert.deepEqual(a.skills, ['requirements-grill']);
    assert.equal(a.agent, undefined);
  }
});

test('change-loop decide: P3 a flag found by the grill on the short script switches to the full one', () => {
  const lite = FLOWS['devkit-lite'];
  const facts = (flags, hasProposal = false) => ({ flags, hasProposal });
  const rep = { flow: lite, ctx: { script: 'devkit-lite' }, rep: { schema: 'devkit-lite', next: nextOf(lite, 'proposal', 'no-file') } };
  const a = run({ ...rep, flow: lite, report: reportOf(lite, rep.rep), facts: facts(['ui', 'architecture']) });
  assert.deepEqual([a.kind, a.step, exitCodeOf(a)], ['session', 'switch-script', 0]);
  assert.deepEqual(a.detail.command.slice(0, 1), ['node']);
  assert.ok(a.detail.command[1].endsWith('change-loop.mjs') && a.detail.command[1].startsWith(HOOKS_DIR));
  assert.deepEqual(a.detail.command.slice(2), ['script', 'feat', 'devkit', '--why', 'architecture', '--lang', 'en']);
  assert.equal(a.reply, says('script-switched', { script: 'devkit', why: 'architecture' }));
  // No flag, a proposal already written, or the full script: the plan stage goes to the planner as usual.
  for (const f of [facts([]), facts(['ui'], true), facts(['other'])]) {
    assert.equal(run({ ...rep, flow: lite, report: reportOf(lite, rep.rep), facts: f }).agent, PLANNER);
  }
  assert.equal(run({ rep: { next: nextOf(FLOWS.devkit, 'proposal', 'no-file') }, facts: facts(['ui']) }).agent, PLANNER, 'the full script has nothing to switch to');
});

test('change-loop decide: P4 a plan stage with a missing, unjudged or stale file goes to the role the declaration names', () => {
  const cases = [
    ['proposal', 'no-file', PLANNER], ['specs', 'no-header', PLANNER], ['design', 'bad-header', PLANNER], ['tasks', 'header-other-stage', PLANNER],
    ['proposal', 'not-judged', PLANNER], ['tasks', 'stale-plan', PLANNER], ['proposal', 'rerun-after-fix', PLANNER],
    ['readiness', 'no-file', READINESS], ['readiness', 'not-judged', READINESS], ['readiness', 'stale-plan', READINESS],
  ];
  for (const [stage, reason, agent] of cases) {
    const a = run({ rep: { next: nextOf(FLOWS.devkit, stage, reason), stages: { [stage]: { state: 'pending', reasonCode: reason } } } });
    assert.deepEqual([a.kind, a.agent, a.stage, exitCodeOf(a)], ['agent', agent, stage, 0], `${stage} ${reason}`);
    assert.equal(a.role, stageOf(FLOWS.devkit, stage).role);
    assert.equal(a.progressKey, `${stage}/${stage}@abc123`);
    assert.equal(a.stageTitle, stageOf(FLOWS.devkit, stage).title.en);
  }
});

test('change-loop decide: P5 a stage offered because the readiness failed goes to the planner, naming the failure', () => {
  const next = nextOf(FLOWS.devkit, 'proposal', 'fix-after-failure', { failed: 'readiness', attempt: 1, failures: 1, ceiling: 3 });
  const a = run({ rep: { next, stages: { readiness: { state: 'failed', reasonCode: 'header-failed' } } } });
  assert.deepEqual([a.kind, a.agent, a.stage], ['agent', PLANNER, 'proposal']);
  assert.match(a.brief, /readiness failed at attempt 1 \(failures in a row: 1 of 3\): revise the plan from its findings/);
});

test('change-loop decide: P6 the approval awaited ends waiting for the owner with the readiness hash', () => {
  const a = run({ rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') } });
  assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-approval', 1]);
  assert.equal(a.reply, says('waiting-approval'));
  assert.equal(a.detail.readiness, 'sha256:abcdef012345');
  assert.equal(a.stage, 'approval');
});

test('change-loop decide: P7 an approval gone stale is asked again', () => {
  const a = run({ rep: { end: endOf('waiting-for-owner', 'approval', 'approval-stale') } });
  assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-approval-again', 1]);
  assert.equal(a.reply, says('waiting-approval-again'));
  assert.equal(a.detail.readiness, 'sha256:abcdef012345');
});

test('change-loop decide: P8 a stage no shipped role can finish waits for the owner', () => {
  const a = run({ rep: { end: endOf('waiting-for-owner', 'mockup', 'unshipped-role-pending', { stage: 'mockup' }) } });
  assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-unrun-stage', 1]);
  assert.equal(a.reply, says('waiting-unrun-stage', { stage: 'Screen mock-up' }));
});

test('change-loop decide: P9 a ceiling and the other blocked ends of the plan', () => {
  const ceiling = run({ rep: { end: endOf('blocked', 'readiness', 'ceiling-reached', { stage: 'readiness', attempt: 3, ceiling: 3 }) } });
  assert.deepEqual(shape(ceiling), ['end', 'blocked', 'ceiling', 2]);
  assert.equal(ceiling.reply, says('blocked', { why: 'ceiling', stage: 'Plan readiness', attempt: 3 }));
  const pt = run({ ctx: { lang: 'pt-BR' }, rep: { end: endOf('blocked', 'readiness', 'ceiling-reached', { stage: 'readiness', attempt: 3, ceiling: 3 }) } });
  assert.equal(pt.reply, says('blocked', { why: 'ceiling', stage: 'Revisão do plano', attempt: 3 }, 'pt-BR'));
  assert.equal(pt.stageTitle, 'Revisão do plano');
  const other = run({ rep: { end: endOf('blocked', 'proposal', 'no-progress', { stage: 'proposal' }) } });
  assert.equal(other.end.why, 'no-progress');
});

test('change-loop decide: P10 a change begun under the previous script ends blocked', () => {
  const rep = { ...reportOf(FLOWS.devkit, {}), script: 'previous', stages: [], previous: { finishedBy: 'ship-change' } };
  const a = run({ report: rep });
  assert.deepEqual(shape(a), ['end', 'blocked', 'previous-script', 2]);
  assert.equal(a.reply, says('blocked', { why: 'previous-script' }));
  assert.match(a.reply, /\/ship-change feat/);
  assert.equal(a.stage, null);
});

test('change-loop decide: A0 an archived change with no archive branch ends archived and reads nothing more', () => {
  const rep = { ...reportOf(FLOWS.devkit, { end: endOf('archived', null, 'archived') }), stages: [] };
  const a = run({ report: rep });
  assert.deepEqual(shape(a), ['end', 'archived', 'archived', 0]);
  assert.equal(a.reply, says('archived'));
});

test('change-loop decide: B0 the blocked ends of the stage checker win over the delivery step', () => {
  const cases = [
    ['ceiling-reached', { stage: 'review', attempt: 3, ceiling: 3 }, 'ceiling'],
    ['no-progress', { stage: 'review' }, 'no-progress'],
    ['pr-closed', { number: 12 }, 'pr-closed'],
  ];
  for (const [reason, params, why] of cases) {
    const a = run({ rep: { end: endOf('blocked', 'delivery', reason, params) }, facts: { row: rowOf('implement', { phase: 1 }) } });
    assert.deepEqual(shape(a), ['end', 'blocked', why, 2], reason);
    if (why === 'pr-closed') assert.equal(a.reply, says('blocked', { why, number: 12 }));
  }
});

// ---- gh-version: a gh older than 2.50.0 ends with its own reason (AC-2, AC-5)

const OLD_GH_END = (installed = '2.46.0', ctx) => run({ ctx, rep: { end: endOf('blocked', 'delivery', 'gh-too-old', { installed, minimum: '2.50.0' }) }, facts: { row: rowOf('implement', { phase: 1 }) } });

test('gh-version 12: a blocked gh-too-old names both versions and the way out in either language (AC-2, AC-5)', () => {
  const a = OLD_GH_END();
  assert.deepEqual(shape(a), ['end', 'blocked', 'gh-too-old', 2]);
  assert.deepEqual([a.params.installed, a.params.minimum, a.params.verb], ['2.46.0', '2.50.0', 'change']);
  for (const [lang, update, unreadable] of [['en', 'update gh', /GitHub cannot be read/], ['pt-BR', 'atualize o gh', /não foi possível ler o GitHub/]]) {
    const reply = OLD_GH_END('2.46.0', { lang }).reply;
    for (const part of ['2.46.0', '2.50.0', update, '/devkit change feat']) assert.ok(reply.includes(part), `${lang}: ${reply}`);
    assert.doesNotMatch(reply, unreadable);
  }
  const unknown = OLD_GH_END(null);
  assert.ok(unknown.reply.includes('unknown version'), unknown.reply);
  assert.ok(OLD_GH_END(null, { lang: 'pt-BR' }).reply.includes('versão desconhecida'));
  for (const lang of ['en', 'pt-BR']) {
    const line = render(lang, 'roadmap-blocked', a.params);
    assert.ok(line.includes('2.46.0') && line.includes('2.50.0'), `${lang}: ${line}`);
  }
});

test('gh-version 13: next over a delivered change with an old gh exits 2 with the own reason (AC-2)', () => {
  const { t, gh, env } = deliveredChange();
  gh.set('pr-checks', { exit: 1, stderr: 'unknown flag: --json\n\nUsage:  gh pr checks [<number> | <url> | <branch>] [flags]\n' });
  gh.set('version', { stdout: 'gh version 2.46.0 (2024-03-18)\n' });
  const r = next(t.main, [], env);
  assert.equal(r.code, 2, r.stdout + r.stderr);
  const { action } = parsed(r);
  assert.equal(action.end.why, 'gh-too-old');
  assert.equal(action.reply, render('en', 'blocked', { id: 'feat', why: 'gh-too-old', installed: '2.46.0', minimum: '2.50.0', verb: 'change' }));
});

test('gh-version 14: waitLoop ends at once on a gh-too-old poll', async () => {
  const old = OLD_GH_END();
  const r = await waited([WAIT, old]);
  assert.deepEqual(r.action, old);
  assert.equal(r.polls, 2);
});

test('change-loop decide: B1 implementation and fixes go to the implementer', () => {
  for (const step of ['implement', 'fix-review', 'fix-defect', 'fix-checks', 'apply-proposals']) {
    const a = build(rowOf(step, { phase: 2, reviewers: ['code-quality-reviewer'] }));
    assert.deepEqual([a.kind, a.agent, a.step, a.stage, a.role, exitCodeOf(a)], ['agent', TDD, step, 'implementation', 'tdd-implementer', 0], step);
    assert.equal(a.detail.phase, 2);
    assert.equal(a.detail.actor, undefined, 'the checker-internal actor is not part of the detail');
    assert.ok(a.brief.includes(`step ${step}`) && a.brief.includes('"phase":2'), step);
    assert.equal(a.progressKey, `implementation/${step}@abc123`);
  }
});

test('change-loop decide: B1a a conflict only in release files goes to the implementer with the command and the paths', () => {
  const command = ['node', '/hooks/release-merge.mjs', '--base', 'main', '--json'];
  const a = build(rowOf('resolve-release-conflict', { number: 12, paths: ['.claude-plugin/marketplace.json', 'CHANGELOG.md'], base: 'main', command }));
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], ['agent', TDD, 'resolve-release-conflict', 'implementation']);
  assert.deepEqual(a.detail.command, command);
  assert.deepEqual(a.detail.paths, ['.claude-plugin/marketplace.json', 'CHANGELOG.md']);
});

test('change-loop decide: B1a a conflict elsewhere ends blocked, a clean merge in merge mode is the session step update-branch', () => {
  const elsewhere = build(rowOf('blocked', { item: 5, reason: 'item 5 (conflict in README.md)' }));
  assert.deepEqual(shape(elsewhere), ['end', 'blocked', 'pr-problem', 2]);
  assert.equal(elsewhere.reply, says('blocked', { why: 'pr-problem' }));
  const clean = build(rowOf('update-branch', { number: 12 }));
  assert.deepEqual([clean.kind, clean.step, exitCodeOf(clean)], ['session', 'update-branch', 0]);
  assert.equal(clean.detail.number, 12);
});

test('change-loop decide: B2 commits and pull requests go to the commit agent', () => {
  for (const step of ['commit', 'open-pr', 'push', 'open-archive-pr']) {
    const a = build(rowOf(step, { paths: ['src/a.ts'] }));
    assert.deepEqual([a.kind, a.agent, a.step, a.stage, a.role], ['agent', COMMIT, step, 'delivery', 'commit-and-pr'], step);
    assert.deepEqual(a.skills, ['commit-message-guidelines']);
  }
});

test('loop-evidence 15: a commit row with no paths goes to the commit agent, as one with paths does', () => {
  const none = build(rowOf('commit', { paths: [] }));
  const some = build(rowOf('commit', { paths: ['src/a.ts'] }));
  for (const a of [none, some]) {
    assert.deepEqual([a.kind, a.agent, a.step, a.stage, a.role], ['agent', COMMIT, 'commit', 'delivery', 'commit-and-pr']);
    assert.deepEqual(a.skills, ['commit-message-guidelines']);
  }
  assert.deepEqual(none.detail.paths, []);
});

test('release-merge-conflict 14: a push row with a plain command goes to the commit agent', () => {
  const command = ['git', 'push', 'origin', 'feat'];
  const a = build(rowOf('push', { number: 12, branch: 'feat', command }));
  assert.deepEqual([a.kind, a.agent, a.step, a.stage], ['agent', COMMIT, 'push', 'delivery']);
  assert.deepEqual(a.detail.command, command);
});

// pr-ready-before-owed-steps: the hand-offs that open or update the pull request say when the change is ready.
const ONLY_END_IS_READY = 'The change is not ready when this agent returns: nobody calls the pull request ready until `change-loop.mjs next` returns an action of kind `end`, and that action says where the change stands (`ready` in `pr` mode, `boarded` with a delivery train).';

// The sentence of the four two-pull-request hand-offs, which name other ends (delivered-change-release-asked-again D-4).
const TWO_PRS_ONLY_END_IS_READY = 'The change is not ready when this agent returns: nobody calls a pull request of the change ready until `change-loop.mjs next` returns an action of kind `end`, and that action says where the change stands (`ready-test-branch` while the pull request to the test branch waits for the owner\'s merge, `ready-base` once only the pull request to the base branch does).';
const SAYS_NOT_READY = ['open-pr', 'push', 'open-prs', 'open-test-pr', 'push-support', 'move-test-pr'];
const builtStep = (step) => build(rowOf(step, { phase: 1, number: 12, paths: ['src/a.ts'], branch: 'develop', base: 'main', list: '#12 to main' }));
// The steps of the row table the commit agent gets, read from the built action.
const commitSteps = () => ROW_STEPS.filter((step) => builtStep(step).agent === COMMIT);

const saysOnlyEndIsReady = (step) => {
  const a = build(rowOf(step, { paths: ['src/a.ts'] }));
  assert.equal(a.brief.split(ONLY_END_IS_READY).length - 1, 1, a.brief);
  assert.ok(a.brief.endsWith(changeLoopModule.ATTRIBUTION_ASK), a.brief);
  for (const other of commitSteps().filter((s) => !SAYS_NOT_READY.includes(s))) {
    const b = builtStep(other);
    assert.ok(!b.brief.includes(ONLY_END_IS_READY), `${other}: ${b.brief}`);
    assert.ok(!b.brief.includes(TWO_PRS_ONLY_END_IS_READY), `${other}: ${b.brief}`);
  }
};

test('delivered-change-release-asked-again AC-4 the commit-agent steps of the row table are the nine the not-ready rule classifies', () => {
  assert.deepEqual(commitSteps().sort(), [...SAYS_NOT_READY, 'commit', 'open-archive-pr', 'open-test-archive-pr'].sort());
});

test('change-loop brief: the open-pr hand-off says only an end of next is ready', () => {
  saysOnlyEndIsReady('open-pr');
});

test('change-loop brief: the push hand-off says only an end of next is ready', () => {
  saysOnlyEndIsReady('push');
});

test('pr-ready skills: the open-pr row asks for the criterion ids and both skills forbid an early ready', () => {
  const skill = (name) => readFileSync(join(HERE, '..', 'skills', name, 'SKILL.md'), 'utf8');
  const section = (text, title) => {
    const start = text.indexOf(`\n## ${title}\n`);
    assert.ok(start >= 0, `no section ${title}`);
    const end = text.indexOf('\n## ', start + 1);
    return text.slice(start, end < 0 ? text.length : end);
  };
  const row = skill('ship-change').split('\n').find((l) => l.startsWith('| `open-pr`, `push` |'));
  const dispatch = /"([^"]*)"/.exec(row ?? '')?.[1] ?? '';
  assert.ok(dispatch.includes('When it opens the pull request, the body carries each `AC-<n>` id of the change\'s acceptance criteria.'), row);
  const asksForIds = dispatch.split(/(?<=\.) /).filter((sentence) => sentence.includes('`AC-<n>`'));
  assert.ok(asksForIds.length > 0, row);
  for (const sentence of asksForIds) {
    assert.ok(sentence.startsWith('When it opens the pull request'), `a push to an open pull request must be asked for no body edit: ${sentence}`);
  }
  const never = 'Never report a pull request ready before an action of kind `end`';
  assert.ok(section(skill('ship-change'), 'Report').includes(never), 'ship-change, Report');
  assert.ok(section(skill('devkit'), 'Loop').includes(never), 'devkit, Loop');
});

test('change-loop decide: B3 the demonstration goes to the verifier', () => {
  const a = build(rowOf('verify'));
  assert.deepEqual([a.kind, a.agent, a.step, a.stage, a.role], ['agent', VERIFIER, 'verify', 'evidence', 'pr-verifier']);
});

test('change-loop decide: B4 the code review is a session step', () => {
  const a = build(rowOf('review', { reviewers: ['code-quality-reviewer'], round: 1 }));
  assert.deepEqual([a.kind, a.step, a.stage, a.role, a.agent, exitCodeOf(a)], ['session', 'review', 'review', 'review-bench', undefined, 0]);
  assert.deepEqual(a.skills, ['review-change']);
  assert.equal(a.detail.round, 1);
});

test('change-loop decide: B5 a phase gate is a session step with its command and task', () => {
  const a = build(rowOf('gate', { phase: 2, task: '2.3', command: 'node --test x' }));
  assert.deepEqual([a.kind, a.step, a.detail.command, a.detail.task, a.detail.phase], ['session', 'gate', 'node --test x', '2.3', 2]);
});

test('change-loop decide: B6 the pull request and archive steps of the session', () => {
  for (const step of ['edit-pr-body', 'enable-auto-merge', 'disable-auto-merge', 'update-branch', 'answer', 'retro', 'archive', 'tick-roadmap']) {
    const a = build(rowOf(step, { url: 'https://github.com/o/r/pull/12' }));
    assert.deepEqual([a.kind, a.step, a.agent, exitCodeOf(a)], ['session', step, undefined, 0], step);
    assert.equal(a.progressKey, `${a.stage}/${step}@abc123`);
  }
  assert.equal(build(rowOf('answer', { url: 'https://github.com/o/r/pull/12' })).detail.url, 'https://github.com/o/r/pull/12');
  assert.equal(build(rowOf('retro')).stage, 'retro');
});

// ---- forced-merge-path phase 2: an owner's forced merge (C1-C3, D1)

const FORCED = {
  number: 12, url: 'https://github.com/o/r/pull/12', head: 'aaa111', count: 2,
  items: [{ kind: 'task', id: '9.6', text: 'task 9.6 not ticked' }, { kind: 'check', id: 'devkit-reviews', text: 'devkit-reviews (FAILURE)' }],
};

test('forced-merge-path 2: C1 a retro row with forced is a session step carrying the forced object and its reply, in both languages', () => {
  for (const lang of ['en', 'pt-BR']) {
    const a = build(rowOf('retro', { number: 12, forced: FORCED }), {}, { lang });
    assert.deepEqual([a.kind, a.step, a.stage, a.agent, exitCodeOf(a)], ['session', 'retro', 'retro', undefined, 0], lang);
    assert.deepEqual(a.detail.forced, FORCED, lang);
    assert.equal(a.reply, says('forced-merge', { number: 12, count: 2 }, lang), lang);
    assert.match(a.reply, /#12/, lang);
    assert.match(a.reply, /\b2\b/, lang);
    assert.ok(!a.reply.includes('{'), lang);
  }
  assert.notEqual(MESSAGES.en['forced-merge'], MESSAGES['pt-BR']['forced-merge']);
  assert.match(says('forced-merge', { number: 12, count: 2 }), /You merged pull request #12 of feat with 2 items still open/);
});

test('forced-merge-path 2: C2 a unit-tests stage next does not replace a forced retro row', () => {
  const rep = { next: nextOf(FLOWS.devkit, 'unit-tests', 'no-file', { stage: 'unit-tests' }) };
  const a = run({ rep, facts: { row: rowOf('retro', { number: 12, forced: FORCED }), tests: { unit: 'npm test', coverage: { command: null, target: null } } } });
  assert.deepEqual([a.kind, a.step, a.stage, a.agent], ['session', 'retro', 'retro', undefined]);
  assert.deepEqual(a.detail.forced, FORCED);
  assert.equal(a.reply, says('forced-merge', { number: 12, count: 2 }));
  // The same stage next still goes to its role when the row is not forced.
  const plain = run({ rep, facts: { row: rowOf('commit'), tests: { unit: 'npm test', coverage: { command: null, target: null } } } });
  assert.deepEqual([plain.kind, plain.step], ['agent', 'unit-tests']);
});

test('forced-merge-path 2: C3 a retro row without forced carries no reply, as before', () => {
  const a = build(rowOf('retro', { number: 12 }));
  assert.deepEqual([a.kind, a.step, a.stage, exitCodeOf(a)], ['session', 'retro', 'retro', 0]);
  assert.equal(a.reply, undefined);
  assert.equal(a.detail.forced, undefined);
});

test('change-loop decide: B7 pending checks end waiting on GitHub', () => {
  const a = build(rowOf('wait-checks', { pending: ['build'] }));
  assert.deepEqual(shape(a), ['end', 'waiting-on-github', 'waiting-github', 1]);
  assert.equal(a.reply, says('waiting-github', { what: 'checks' }));
  assert.match(a.reply, /no time limit/);
});

test('change-loop decide: B8 a merge on GitHub, or the archive pull request\'s merge, ends waiting on GitHub', () => {
  const merge = build(rowOf('wait-merge', { number: 12, waitingFor: 'GitHub to merge' }));
  assert.deepEqual(shape(merge), ['end', 'waiting-on-github', 'waiting-github', 1]);
  assert.equal(merge.reply, says('waiting-github', { what: 'merge' }));
  const archive = build(rowOf('wait-merge', { number: 13 }), { archiving: true }, { branch: 'chore/archive-feat' });
  assert.equal(archive.reply, says('waiting-github', { what: 'archive-merge' }));
});

test('change-loop decide: B9 a pull request ready is the owner\'s to merge', () => {
  const ready = build(rowOf('ready', { number: 12 }));
  assert.deepEqual(shape(ready), ['end', 'waiting-for-owner', 'waiting-merge', 1]);
  assert.equal(ready.reply, says('waiting-merge', { number: 12 }));
  const archive = build(rowOf('archive-pr-ready', { number: 13 }));
  assert.equal(archive.end.why, 'waiting-archive-merge');
  assert.equal(archive.reply, says('waiting-archive-merge', { number: 13 }));
});

test('change-loop decide: B10 a review deadlock waits for the owner', () => {
  const a = build(rowOf('stop-review-deadlock', { reviewers: ['code-quality-reviewer'] }));
  assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-review-dispute', 1]);
  assert.equal(a.reply, says('waiting-review-dispute'));
});

test('change-loop decide: B11 the retro answers wait for the owner', () => {
  const a = build(rowOf('stop-retro-answers', { proposals: [] }));
  assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-retro', 1]);
  assert.equal(a.reply, says('waiting-retro'));
});

test('change-loop decide: B12 the plan approval at the delivery checker waits for the owner, with the hash', () => {
  const first = build(rowOf('stop-plan-approval', { readiness: 'sha256:abcdef012345' }));
  assert.deepEqual(shape(first), ['end', 'waiting-for-owner', 'waiting-approval', 1]);
  assert.equal(first.detail.readiness, 'sha256:abcdef012345');
  const again = build(rowOf('stop-plan-approval', { readiness: 'sha256:abcdef012345' }), { approval: { status: 'APPROVED', recorded: 'sha256:111111111111', readiness: 'sha256:abcdef012345', ok: false } });
  assert.deepEqual(shape(again), ['end', 'waiting-for-owner', 'waiting-approval-again', 1]);
  assert.equal(again.reply, says('waiting-approval-again'));
});

test('change-loop decide: B13 a project that delivers by hand waits for the owner', () => {
  const a = build(rowOf('stop-plan-mode', { schema: 'devkit' }));
  assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-by-hand', 1]);
  assert.equal(a.reply, says('waiting-by-hand'));
});

test('change-loop decide: B14 the stops of the delivery checker end blocked with the matching reason', () => {
  const rows = [['stop-branch', 'wrong-branch'], ['stop-merge-setup', 'merge-setup'], ['stop-archive', 'archive-failed'], ['stop-not-approved', 'plan-not-approved'], ['blocked', 'pr-problem']];
  for (const [step, why] of rows) {
    const a = build(rowOf(step));
    assert.deepEqual(shape(a), ['end', 'blocked', why, 2], step);
    assert.equal(a.reply, says('blocked', { why }));
  }
});

// Invariant (run-status-bar D-4, the offline read of the merge setup): with GitHub offline only the merge-setup stop reads as GitHub
// silent, carrying the checker's reason; every other stop of the delivery checker still ends blocked with its own reason.
test('change-loop decide: B14b offline, only the merge-setup stop reads as GitHub silent; the other stops stay blocked', () => {
  const rows = [['stop-branch', 'wrong-branch'], ['stop-archive', 'archive-failed'], ['stop-not-approved', 'plan-not-approved'], ['blocked', 'pr-problem']];
  for (const [step, why] of rows) {
    const a = build(rowOf(step), { offline: true });
    assert.deepEqual(shape(a), ['end', 'blocked', why, 2], step);
    assert.equal(a.reply, says('blocked', { why }), step);
  }
  const reason = 'gh api repos/o/r: HTTP 403';
  const setup = build(rowOf('stop-merge-setup', { reason }), { offline: true });
  assert.deepEqual(shape(setup), ['end', 'waiting-on-github', 'waiting-github', 1]);
  assert.equal(setup.params.what, 'silent');
  assert.equal(setup.detail.error, reason);
});

// push-after-refused-commit D-10. Invariant: a delivery row that holds a refused commit ends the run blocked, naming the commit, before
// any action of the build part. Layer: `decide`. Suite: this file.
const REFUSED_SHA = `a1b2c3d${'0'.repeat(33)}`;
const refusedRow = () => rowOf('blocked', { why: 'refused-commit', sha: REFUSED_SHA });
const heldBy = (a, label) => assert.deepEqual(shape(a), ['end', 'blocked', 'refused-commit', 2], label);

test('push-after-refused-commit T16 a refused commit ends blocked, and the reply names the commit in each language with no command', () => {
  const replies = ['en', 'pt-BR'].map((lang) => {
    const a = build(refusedRow(), {}, { lang });
    heldBy(a, lang);
    assert.equal(a.reply, says('blocked', { why: 'refused-commit', sha: 'a1b2c3d' }, lang), lang);
    assert.doesNotMatch(a.reply, /`|\bgit /, lang);
    return a.reply;
  });
  assert.notEqual(replies[0], replies[1]);
});

test('push-after-refused-commit T17 the refused commit wins over a unit-tests stage, over taking a place and over the check of a merge', () => {
  const unit = { rep: buildRep({ next: nextOf(FLOWS.devkit, 'unit-tests', 'no-file', { stage: 'unit-tests' }) }) };
  heldBy(run({ ...unit, facts: { row: refusedRow() } }), 'unit-tests');
  const place = { place: { taken: false, held: 0, places: 2, machine: 'avel' } };
  heldBy(build(refusedRow(), place), 'take-place');
  heldBy(build(refusedRow(), pmvFacts()), 'merge-check');
  const over = (step) => ({ ...rowOf(step), delivered: { next: refusedRow().next } });
  heldBy(build(over('implement'), place), 'take-place, under an override of the row');
  heldBy(build(over('push'), pmvFacts()), 'merge-check, under an override of the row');
});

test('push-after-refused-commit T18 a refused commit under an override of the delivery row still holds, and a blocked row with no why stays a pull request problem', () => {
  heldBy(build({ ...rowOf('renumber-adr'), delivered: { next: refusedRow().next } }), 'renumber-adr');
  assert.deepEqual(shape(build(rowOf('blocked'))), ['end', 'blocked', 'pr-problem', 2]);
});

// refused-commit-auto-merge-on D-3. Invariant: a delivery row that turns off auto-merge because a refused commit is held goes to the session
// ahead of a test stage; a disable-auto-merge row without that why keeps its place behind it. Layer: `decide`. Suite: this file.
const UNIT_TESTS = { unit: 'npm test', coverage: { command: null, target: null } };
const unitRun = (row, facts = {}) => run({ rep: buildRep({ next: nextOf(FLOWS.devkit, 'unit-tests', 'no-file', { stage: 'unit-tests' }) }), facts: { row, tests: UNIT_TESTS, ...facts } });

test('refused-commit-auto-merge-on L-1 a disable-auto-merge row held by a refused commit goes to the session ahead of a unit-tests stage, a place and the check of a merge', () => {
  const row = () => rowOf('disable-auto-merge', { number: 12, why: 'refused-commit', sha: REFUSED_SHA });
  const cases = { 'unit-tests': {}, 'take-place': { place: { taken: false, held: 0, places: 2, machine: 'm' } }, 'merge-check': pmvFacts() };
  for (const [label, facts] of Object.entries(cases)) {
    const a = unitRun(row(), facts);
    assert.deepEqual([a.kind, a.step, a.stage, a.detail?.number, exitCodeOf(a)], ['session', 'disable-auto-merge', 'delivery', 12, 0], label);
  }
});

test('refused-commit-auto-merge-on L-2 a disable-auto-merge row with no why keeps its place behind a unit-tests stage', () => {
  const a = unitRun(rowOf('disable-auto-merge', { number: 12 }));
  assert.deepEqual([a.kind, a.step, a.stage], ['agent', 'unit-tests', 'unit-tests']);
});

// refused-commit-auto-merge-on D-1 and D-3, collected. Invariant: the row deliveryRow builds from the collected state of a merge-mode change
// whose refused commit is held and whose open pull request has auto-merge on carries the step's `why`, so the loop hands the session
// disable-auto-merge ahead of a pending unit-tests stage; once auto-merge is off, the run ends blocked on the commit. Layer: collectState ->
// buildReport -> deliveryRow -> `decide`. Suite: this file.
// The collected setup of L-3 (and of refused-commit-auto-merge-budget B-7): a merge-mode change whose commit above the pushed head is
// refused; the returned pass sets the open pull request's auto-merge, collects the state and hands the row to a unit-tests run.
const refusedShip = () => {
  const t = shipRepo({ ship: 'merge' });
  const pushedHead = git(t.root, 'rev-parse', 'HEAD');
  git(t.root, 'update-ref', 'refs/remotes/origin/ship/feat', 'HEAD');
  put(t.root, { 'src/work.ts': 'work\n' });
  const sha = commitAll(t.root, 'work');
  const markers = join(git(t.root, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'devkit-refused');
  mkdirSync(markers, { recursive: true });
  writeFileSync(join(markers, sha), 'Co-Authored-By: First <first@example.invalid>\n');
  return (autoMergeRequest, facts = {}) => {
    t.gh.set('pr-view', { stdout: {
      number: 12, url: 'https://github.com/o/r/pull/12', state: 'OPEN', headRefOid: pushedHead, baseRefName: 'main', mergeable: 'MERGEABLE',
      body: '', autoMergeRequest, mergeStateStatus: 'CLEAN',
    } });
    const state = collectState(t.root, 'feat', { env: t.env });
    const row = deliveryRow({ ref: 'origin/main', base: 'main' }, { id: 'feat', worktree: t.root }, { state, report: buildReport(state, t.env) });
    return unitRun(row, facts);
  };
};

test('refused-commit-auto-merge-on L-3 collected: a held refused commit with auto-merge on hands disable-auto-merge for PR 12 ahead of a unit-tests stage, then ends blocked once it is off', () => {
  const pass = refusedShip();
  const on = pass({ enabledAt: '2026-12-07T00:00:00Z' });
  assert.deepEqual([on.kind, on.step, on.stage, on.detail?.number, exitCodeOf(on)], ['session', 'disable-auto-merge', 'delivery', 12, 0]);
  heldBy(pass(null), 'auto-merge off');
});

// refused-commit-auto-merge-pr-mode D-1, collected. Invariant: the same chain as refused-commit-auto-merge-on L-3 for a pr-mode change
// without a train: while a refused commit is held the checker reads the change pull request's auto-merge, so the loop hands the session
// disable-auto-merge for PR 12 ahead of a pending unit-tests stage; once auto-merge is off, the run ends blocked on the commit. Layer:
// collectState -> buildReport -> deliveryRow -> `decide`. Suite: this file.
test('refused-commit-auto-merge-pr-mode L-4 collected in pr mode: a held refused commit with auto-merge on hands disable-auto-merge for PR 12 ahead of a unit-tests stage, then ends blocked once it is off', () => {
  const t = shipRepo();
  const pushedHead = git(t.root, 'rev-parse', 'HEAD');
  git(t.root, 'update-ref', 'refs/remotes/origin/ship/feat', 'HEAD');
  put(t.root, { 'src/work.ts': 'work\n' });
  const sha = commitAll(t.root, 'work');
  const markers = join(git(t.root, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'devkit-refused');
  mkdirSync(markers, { recursive: true });
  writeFileSync(join(markers, sha), 'Co-Authored-By: First <first@example.invalid>\n');
  const pass = (autoMergeRequest) => {
    t.gh.set('pr-view', { stdout: {
      number: 12, url: 'https://github.com/o/r/pull/12', state: 'OPEN', headRefOid: pushedHead, baseRefName: 'main', mergeable: 'MERGEABLE',
      body: '', autoMergeRequest, mergeStateStatus: 'CLEAN',
    } });
    const state = collectState(t.root, 'feat', { env: t.env });
    const row = deliveryRow({ ref: 'origin/main', base: 'main' }, { id: 'feat', worktree: t.root }, { state, report: buildReport(state, t.env) });
    return unitRun(row);
  };
  const on = pass({ enabledAt: '2026-12-07T00:00:00Z' });
  assert.deepEqual([on.kind, on.step, on.stage, on.detail?.number, exitCodeOf(on)], ['session', 'disable-auto-merge', 'delivery', 12, 0]);
  heldBy(pass(null), 'auto-merge off');
});

// refused-commit-auto-merge-budget D-1 and D-2. Invariant: at or above the token budget's cap, the session step disable-auto-merge of a held
// refused commit is still handed (the same action as with no cap), so GitHub merges nothing while the run waits; every other hand-off and
// session step ends the run at the budget as before, the refused blocked end is unchanged, and below the cap or with no cap nothing changes.
// Layer: `decide` (and `passesBudgetHold`). Suite: this file.
const CAP_FILE = '/w/feat/openspec/changes/feat/.openspec.yaml';
const budgetAt = (spent, cap = 2000000) => ({ budget: { cap, file: CAP_FILE, spent } });
const offRow = (extra = {}) => rowOf('disable-auto-merge', { number: 12, why: 'refused-commit', sha: REFUSED_SHA, ...extra });
const atBudget = (a, label) => assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-budget', 1], label);
const handed = (a) => [a.kind, a.step, a.stage, a.detail?.number, exitCodeOf(a)];

test('refused-commit-auto-merge-budget B-1 at or above the cap a disable-auto-merge row of a refused commit is handed to the session, alone or ahead of a unit-tests stage, as with no cap', () => {
  for (const spent of [2000000, 2100000]) {
    assert.deepEqual(handed(build(offRow(), budgetAt(spent))), ['session', 'disable-auto-merge', 'delivery', 12, 0], `build at ${spent}`);
    assert.deepEqual(handed(unitRun(offRow(), budgetAt(spent))), ['session', 'disable-auto-merge', 'delivery', 12, 0], `unit-tests at ${spent}`);
    assert.deepEqual(build(offRow(), budgetAt(spent)), build(offRow()), `the same action as with no cap at ${spent}`);
  }
});

test('refused-commit-auto-merge-budget B-2 at the cap a disable-auto-merge row with no why or another why still ends at the budget', () => {
  const held = { kind: 'session', stage: 'delivery', step: 'disable-auto-merge', agent: null };
  const cases = { 'no why': rowOf('disable-auto-merge', { number: 12 }), 'why contract': offRow({ why: 'contract' }) };
  for (const [label, row] of Object.entries(cases)) {
    const a = build(row, budgetAt(2000000));
    atBudget(a, label);
    assert.deepEqual(a.detail.held, held, label);
  }
  const unit = unitRun(rowOf('disable-auto-merge', { number: 12 }), budgetAt(2000000));
  atBudget(unit, 'no why, behind a unit-tests stage');
  assert.equal(unit.detail.held.kind, 'agent');
});

test('refused-commit-auto-merge-budget B-3 at the cap an enable-auto-merge row carrying why refused-commit still ends at the budget', () => {
  const a = build(rowOf('enable-auto-merge', { number: 12, why: 'refused-commit', sha: REFUSED_SHA }), budgetAt(2000000));
  atBudget(a, 'enable-auto-merge');
  assert.equal(a.detail.held.step, 'enable-auto-merge');
});

test('refused-commit-auto-merge-budget B-4 passesBudgetHold is true only for the session step disable-auto-merge with why refused-commit', () => {
  const { passesBudgetHold } = changeLoopModule;
  const step = { kind: 'session', step: 'disable-auto-merge', detail: { why: 'refused-commit' } };
  assert.equal(passesBudgetHold(step), true, 'the session step');
  assert.equal(passesBudgetHold({ ...step, kind: 'agent' }), false, 'an agent action');
  assert.equal(passesBudgetHold({ kind: 'session', step: 'disable-auto-merge' }), false, 'no detail');
  assert.equal(passesBudgetHold({ ...step, detail: { why: 'contract' } }), false, 'another why');
  assert.equal(passesBudgetHold({ ...step, step: 'enable-auto-merge' }), false, 'another step');
});

test('refused-commit-auto-merge-budget B-5 above the cap the refused blocked row still ends blocked on the commit', () => {
  heldBy(build(refusedRow(), budgetAt(2100000)), 'build');
  heldBy(unitRun(refusedRow(), budgetAt(2100000)), 'unit-tests');
});

test('refused-commit-auto-merge-budget B-6 below the cap, with a spend of null or with no budget every row gives the action of no cap', () => {
  const rows = {
    'disable-auto-merge refused-commit': offRow(),
    'disable-auto-merge no why': rowOf('disable-auto-merge', { number: 12 }),
    'disable-auto-merge why contract': offRow({ why: 'contract' }),
    'enable-auto-merge refused-commit': rowOf('enable-auto-merge', { number: 12, why: 'refused-commit', sha: REFUSED_SHA }),
    'blocked refused-commit': refusedRow(),
  };
  const facts = { 'below the cap': budgetAt(1999999), 'spend null': budgetAt(null), 'no budget': { budget: null } };
  for (const [rowLabel, row] of Object.entries(rows)) {
    for (const [factLabel, f] of Object.entries(facts)) assert.deepEqual(build(row, f), build(row), `${rowLabel}, ${factLabel}`);
  }
});

test('refused-commit-auto-merge-budget B-7 collected above the cap: a held refused commit with auto-merge on hands disable-auto-merge for PR 12, then ends blocked once it is off', () => {
  const pass = refusedShip();
  assert.deepEqual(handed(pass({ enabledAt: '2026-12-07T00:00:00Z' }, budgetAt(2100000))), ['session', 'disable-auto-merge', 'delivery', 12, 0]);
  heldBy(pass(null, budgetAt(2100000)), 'auto-merge off');
});

// refused-commit-auto-merge-one-predicate D-1 to D-3. Invariant: the rule "the row is a refused-commit disable-auto-merge" has one home,
// `isRefusedCommitOff(step, why)`, and both of its readers, `passesBudgetHold` and `buildPart`'s `refusedOff`, answer through it and keep
// no literal of their own. Layer: `isRefusedCommitOff`, `passesBudgetHold`, `decide`, and the source text of change-loop.mjs. Suite: this file.
const OFF_CASES = [
  ['the refused-commit disable-auto-merge step', 'disable-auto-merge', 'refused-commit', true],
  ['another step', 'enable-auto-merge', 'refused-commit', false],
  ['another why', 'disable-auto-merge', 'contract', false],
  ['a missing why', 'disable-auto-merge', undefined, false],
  ['a missing step', undefined, 'refused-commit', false],
];

test('refused-commit-auto-merge-one-predicate P-1 isRefusedCommitOff is true only for step disable-auto-merge with why refused-commit', () => {
  const { isRefusedCommitOff } = changeLoopModule;
  for (const [label, step, why, expected] of OFF_CASES) assert.equal(isRefusedCommitOff(step, why), expected, label);
  assert.equal(isRefusedCommitOff(), false, 'no argument');
});

test('refused-commit-auto-merge-one-predicate P-2 passesBudgetHold and refusedOff answer through isRefusedCommitOff and keep no literal of their own', () => {
  const { passesBudgetHold } = changeLoopModule;
  // The source half. A line holds the rule when it holds both quoted literals; message keys and comments do not quote them alone.
  const lines = readFileSync(LOOP, 'utf8').split('\n');
  const only = (re, label) => {
    const found = lines.filter((l) => re.test(l));
    assert.equal(found.length, 1, `one line of change-loop.mjs is ${label}`);
    return found[0];
  };
  const quotesRule = (l) => l.includes("'disable-auto-merge'") && l.includes("'refused-commit'");
  const definition = only(/^export const isRefusedCommitOff = /, 'the predicate');
  assert.deepEqual(lines.filter(quotesRule), [definition], 'the predicate is the one line that holds both literals');
  for (const [label, re] of [['passesBudgetHold', /^export const passesBudgetHold = /], ['refusedOff', /^\s+const refusedOff = /]]) {
    const site = only(re, label);
    assert.ok(site.includes('isRefusedCommitOff('), `${label} calls the predicate`);
    assert.ok(!site.includes("'disable-auto-merge'") && !site.includes("'refused-commit'"), `${label} keeps no literal of its own`);
  }
  // The behaviour half. On the same inputs, each site answers as the predicate's table says.
  for (const [label, step, why, expected] of OFF_CASES) {
    const action = { kind: 'session', ...(step ? { step } : {}), detail: why ? { why } : {} };
    assert.equal(passesBudgetHold(action), expected, `passesBudgetHold: ${label}`);
    if (!step) continue; // a delivery row always names its step
    const a = unitRun(rowOf(step, { number: 12, sha: REFUSED_SHA, ...(why ? { why } : {}) }));
    const ahead = [a.kind, a.step, a.stage];
    assert.deepEqual(ahead, expected ? ['session', step, 'delivery'] : ['agent', 'unit-tests', 'unit-tests'], `refusedOff: ${label}`);
  }
});

// merge-refused-commit-in-progress H-4. Invariant: a delivery row holding a commit for a merge in progress ends the run blocked with its own
// reason in both languages, and nothing else of the build part reads differently. Layer: `decide`. Suite: this file.
const MERGE_SHA = `a1b2c3d${'0'.repeat(33)}`;
const mergeRow = () => rowOf('blocked', { why: 'merge-in-progress', sha: MERGE_SHA, paths: ['src/a.ts'] });
const mergeHeld = (a, label) => assert.deepEqual(shape(a), ['end', 'blocked', 'merge-in-progress', 2], label);

test('merge-refused-commit-in-progress T10 a merge in progress ends blocked, and the reply names the merge in each language with no command', () => {
  const replies = ['en', 'pt-BR'].map((lang) => {
    const a = build(mergeRow(), {}, { lang });
    mergeHeld(a, lang);
    assert.equal(a.reply, says('blocked', { why: 'merge-in-progress', sha: 'a1b2c3d' }, lang), lang);
    assert.doesNotMatch(a.reply, /`|\bgit /, lang);
    assert.deepEqual(a.detail, { sha: MERGE_SHA, paths: ['src/a.ts'] }, lang);
    return a.reply;
  });
  assert.notEqual(replies[0], replies[1]);
});

test('merge-refused-commit-in-progress T11 the hold wins under an override of the delivery row and over the check of a merge', () => {
  mergeHeld(build({ ...rowOf('renumber-adr'), delivered: { next: mergeRow().next } }), 'renumber-adr, under an override of the row');
  mergeHeld(build(mergeRow(), pmvFacts()), 'merge-check');
});

test('merge-refused-commit-in-progress T12 a unit-tests stage keeps its place under the hold, and the other blocked rows read as before', () => {
  const unit = { rep: buildRep({ next: nextOf(FLOWS.devkit, 'unit-tests', 'no-file', { stage: 'unit-tests' }) }) };
  const tests = { unit: 'npm test', coverage: { command: null, target: null } };
  const handed = run({ ...unit, facts: { row: mergeRow(), tests } });
  assert.deepEqual([handed.kind, handed.step], ['agent', 'unit-tests'], 'the unit-tests agent is handed');
  heldBy(run({ ...unit, facts: { row: refusedRow() } }), 'the refused-commit row still holds');
  assert.deepEqual(shape(build(rowOf('blocked'))), ['end', 'blocked', 'pr-problem', 2]);
});

test('change-loop decide: B15 an archived change at the delivery checker ends archived', () => {
  const rep = { ...reportOf(FLOWS.devkit, { end: endOf('archived', null, 'archived') }), stages: [] };
  const a = run({ report: rep, facts: { archiving: true, row: rowOf('archived') } });
  assert.deepEqual(shape(a), ['end', 'archived', 'archived', 0]);
});

test('change-loop decide: B16 a step with no row ends blocked as unknown', () => {
  const a = build(rowOf('teleport'));
  assert.deepEqual(shape(a), ['end', 'blocked', 'unknown-step', 2]);
  assert.equal(a.reply, says('blocked', { why: 'unknown-step' }));
});

test('change-loop decide: B17 a delivery checker that throws ends blocked and exits 3', () => {
  const a = build({ error: 'merge_method: bogus is not one of squash, merge, rebase' });
  assert.deepEqual(shape(a), ['end', 'blocked', 'unreadable', 3]);
  assert.match(a.reply, /bogus/);
});

test('change-loop decide: the B rows are exactly the steps the checkers can return', () => {
  const stepsIn = (source) => new Set([...source.matchAll(/\bstep\('([a-z][a-z-]*)'/g)].map((m) => m[1]));
  const conduct = read('delivery-row.mjs');
  const overrides = conduct.slice(conduct.indexOf('the overrides (design D9)'), conduct.indexOf('function deliveryRow('));
  assert.ok(overrides.length > 500, 'the overrides section was found');
  const returnable = new Set([...stepsIn(read('deliver-check.mjs')), ...stepsIn(overrides)]);
  for (const name of ['resolve-release-conflict', 'update-branch', 'blocked']) assert.ok(returnable.has(name), `the scan sees ${name}`);
  assert.equal(returnable.has('push-rebased'), false, 'the rebase push is gone');
  assert.doesNotMatch(overrides, /--force/);
  assert.ok(returnable.size > 30, `the scan found ${returnable.size} steps`);
  const rows = new Set(ROW_STEPS);
  assert.deepEqual([...returnable].filter((s) => !rows.has(s)), [], 'a returnable step with no row');
  assert.deepEqual([...rows].filter((s) => !returnable.has(s)), [], 'a row naming a step no checker returns');
});

test('change-loop decide: the agent of a delivery hand-off is the one the checker\'s row names, and the loop\'s own map only when the row names none', () => {
  for (const step of ['implement', 'commit', 'verify', 'resolve-release-conflict', 'push']) {
    const named = build(rowOf(step, { agent: 'devkit-core:named-by-the-row', paths: [] }));
    assert.equal(named.kind, 'agent', step);
    assert.equal(named.agent, 'devkit-core:named-by-the-row', `${step}: from the row`);
    assert.equal(named.detail.agent, undefined, 'the agent is not part of the detail');
    const unnamed = build(rowOf(step, { paths: [] }));
    assert.equal(unnamed.agent, actorOf(step).agent, `${step}: the loop's map says what the checker says when the row names none`);
  }
});

test('change-loop decide: the loop\'s step agents match delivery-row\'s actorOf', () => {
  // `retro` is the one step actorOf gives to an agent (general-purpose) that the loop runs in the session (B6, D-8).
  const stated = { retro: 'general-purpose' };
  let handedOff = 0;
  for (const step of ROW_STEPS) {
    const a = build(rowOf(step, { phase: 1, number: 12, paths: [], branch: 'develop', base: 'main', list: '#12 to main' })); // branch, base and list: the owner ends of two-prs name them
    const checker = actorOf(step).agent;
    if (a.kind === 'agent') {
      handedOff += 1;
      assert.equal(a.agent, checker, `${step}: the loop hands it to ${a.agent}, the checker to ${checker}`);
    } else if (checker) {
      assert.equal(stated[step], checker, `${step}: the checker names an agent the loop runs in the session`);
      assert.equal(a.kind, 'session', step);
    }
  }
  assert.ok(handedOff >= 11, `the loop hands ${handedOff} steps to an agent`);
});

test('change-loop decide: K1 the same action back with nothing changed ends blocked', () => {
  const next = nextOf(FLOWS.devkit, 'proposal', 'no-file');
  const stages = { proposal: { state: 'pending', reasonCode: 'no-file' } };
  const a = run({ rep: { next, stages }, facts: { after: 'proposal/proposal@abc123' } });
  assert.deepEqual(shape(a), ['end', 'blocked', 'no-progress', 2]);
  assert.equal(a.reply, says('blocked', { why: 'no-progress', stage: 'Proposal' }));
  const moved = run({ rep: { next, stages }, facts: { after: 'proposal/proposal@zzz999' } });
  assert.equal(moved.kind === 'end' ? moved.end.why : moved.kind, 'not-delivered', 'a changed tree with the file still missing is K2, not K1');
  // A build step answers to the same rule, keyed on the step.
  assert.equal(build(rowOf('implement', { phase: 1 }), { after: 'implementation/implement@abc123' }).end.why, 'no-progress');
  assert.equal(build(rowOf('implement', { phase: 1 }), { after: 'implementation/implement@old' }).kind, 'agent');
});

// helper-conductor D-37 (b), task 7.18. Invariant: an implement re-hand that changed nothing is read by the open tasks it handed
// (change-coordination, "An unchanged re-hand whose tasks read a commit hands the commit"). Layer: `decide`'s guard, through `facts.handed`
// ({ tasks: [{ id, text }], dirty }). Suite: change-loop-next.
const IMPLEMENT_AGAIN = 'implementation/implement@abc123';
const READS_A_COMMIT = [{ id: '1.1', text: 'Check that `git diff origin/main...HEAD --name-only` lists the file' }];

test('change-loop decide: K1 an implement re-hand whose handed tasks all read a commit, with work left uncommitted, hands the commit', () => {
  const a = build(rowOf('implement', { phase: 1 }), { after: IMPLEMENT_AGAIN, handed: { tasks: READS_A_COMMIT, dirty: ['src/a.js', 'src/b.js'] } });
  assert.equal(a.kind, 'agent');
  assert.equal(a.agent, 'devkit-core:commit-and-pr');
  assert.equal(a.stage, 'delivery');
  assert.equal(a.step, 'commit');
  assert.deepEqual(a.detail.paths, ['src/a.js', 'src/b.js']);
  assert.equal(a.detail.phase, 1);
  assert.deepEqual(a.detail.tasks, ['1.1']);
});

test('change-loop decide: K1 an implement re-hand whose handed tasks all read a commit, with nothing uncommitted, still ends no-progress', () => {
  const a = build(rowOf('implement', { phase: 1 }), { after: IMPLEMENT_AGAIN, handed: { tasks: READS_A_COMMIT, dirty: [] } });
  assert.deepEqual(shape(a), ['end', 'blocked', 'no-progress', 2]);
});

test('change-loop decide: K1 an implement re-hand with one plain task among the handed ones still ends no-progress', () => {
  const tasks = [...READS_A_COMMIT, { id: '1.2', text: 'Write the parser, test first' }];
  const a = build(rowOf('implement', { phase: 1 }), { after: IMPLEMENT_AGAIN, handed: { tasks, dirty: ['src/a.js'] } });
  assert.deepEqual(shape(a), ['end', 'blocked', 'no-progress', 2]);
});

test('change-loop decide: K1 an implement re-hand whose open task starts with Gate but not Gate: ends blocked gate-form, naming the task', () => {
  const tasks = [{ id: '1.9', text: 'Gate (no test command is declared): run the checks' }];
  const a = build(rowOf('implement', { phase: 1 }), { after: IMPLEMENT_AGAIN, handed: { tasks, dirty: ['src/a.js'] } });
  assert.deepEqual(shape(a), ['end', 'blocked', 'gate-form', 2]);
  assert.equal(a.reply, says('blocked', { why: 'gate-form', stage: 'Implementation', task: '1.9' }));
  assert.match(a.reply, /1\.9/);
});

// Invariant: a no-progress implement re-hand of a task that starts with the word gate in any case, not with Gate:, ends gate-form naming it; Gate: and a longer word do not; the checker reads only Gate: as a gate. Layer: change-loop.mjs#readsAsGate through handedOutcome, deliver-check.mjs#parseTasks. Suite: change-loop-next.
const reHanded = (text) => build(rowOf('implement', { phase: 1 }), { after: IMPLEMENT_AGAIN, handed: { tasks: [{ id: '1.9', text }], dirty: ['src/a.js'] } });

test('helper-conductor-nits AC-2 G1 a re-hand whose open task starts gate: or GATE: ends blocked gate-form, naming the task', () => {
  for (const text of ['gate: run the checks', 'GATE: run the checks']) {
    const a = reHanded(text);
    assert.deepEqual(shape(a), ['end', 'blocked', 'gate-form', 2], text);
    assert.equal(a.reply, says('blocked', { why: 'gate-form', stage: 'Implementation', task: '1.9' }), text);
  }
});

test('helper-conductor-nits AC-2 G2 a re-hand whose open task starts Gate : ends blocked gate-form, as before this change', () => {
  const a = reHanded('Gate : run the checks');
  assert.deepEqual(shape(a), ['end', 'blocked', 'gate-form', 2]);
  assert.equal(a.reply, says('blocked', { why: 'gate-form', stage: 'Implementation', task: '1.9' }));
});

test('helper-conductor-nits AC-2 G3 a re-hand whose open task starts Gate: ends no-progress, not gate-form', () => {
  assert.deepEqual(shape(reHanded('Gate: `node -e 0` green')), ['end', 'blocked', 'no-progress', 2]);
});

test('helper-conductor-nits AC-2 G4 a re-hand whose open task starts Gatehouse ends no-progress, as before this change', () => {
  assert.deepEqual(shape(reHanded('Gatehouse rules are written')), ['end', 'blocked', 'no-progress', 2]);
});

test('helper-conductor-nits AC-2 G5 the checker reads neither near-miss as a gate', () => {
  const tasks = parseTasks('## 1. x\n\n- [ ] 1.7 gate: run the checks\n- [ ] 1.8 Gate : run the checks\n- [ ] 1.9 Gate: `node -e 0` green\n');
  assert.deepEqual(tasks.map((t) => [t.id, t.isGate, t.done]), [['1.7', false, false], ['1.8', false, false], ['1.9', true, false]]);
});

test('change-loop decide: K1 a conductor-task row, or an implement row of the next phase at a new fingerprint, after an implement hand-off is not no-progress', () => {
  const handed = { tasks: READS_A_COMMIT, dirty: ['src/a.js'] };
  const conductor = build(rowOf('conductor-task', { phase: 1, tasks: ['1.2'] }), { after: IMPLEMENT_AGAIN, handed });
  assert.equal(conductor.kind, 'session');
  const nextPhase = build(rowOf('implement', { phase: 2 }), { after: 'implementation/implement@old', handed: { tasks: [{ id: '2.1', text: 'Write it' }], dirty: [] } });
  assert.equal(nextPhase.kind, 'agent');
  assert.equal(nextPhase.step, 'implement');
});

test('change-loop needsCommit: ranges and ancestors of HEAD read a commit; git diff origin/main, git status and the untracked files do not', () => {
  const { needsCommit } = changeLoopModule;
  assert.equal(typeof needsCommit, 'function');
  for (const text of ['`git diff origin/main...HEAD`', 'git log origin/main..HEAD', 'git diff HEAD~1', 'git show HEAD^', 'git diff origin/main...', 'git diff origin/release/1.2..']) {
    assert.equal(needsCommit(text), true, text);
  }
  for (const text of ['`git diff origin/main --name-only`', 'git status --short', 'git ls-files --others --exclude-standard', 'git diff HEAD', 'compare origin/main with the tree']) {
    assert.equal(needsCommit(text), false, text);
  }
});

test('change-loop decide: K2 a stage handed to its agent that is still missing or pending ends blocked as not delivered', () => {
  for (const reason of ['no-file', 'not-judged', 'no-header', 'bad-header', 'header-other-stage']) {
    const rep = { next: nextOf(FLOWS.devkit, 'tasks', reason), stages: { tasks: { state: 'pending', reasonCode: reason } } };
    const a = run({ rep, facts: { after: 'tasks/tasks@before' } });
    assert.deepEqual(shape(a), ['end', 'blocked', 'not-delivered', 2], reason);
    assert.equal(a.reply, says('blocked', { why: 'not-delivered', stage: 'Tasks' }));
  }
  // Another stage, a stale file (it was delivered once) and a stage with no agent are not K2.
  const stale = { next: nextOf(FLOWS.devkit, 'tasks', 'stale-plan'), stages: { tasks: { state: 'stale', reasonCode: 'stale-plan' } } };
  assert.equal(run({ rep: stale, facts: { after: 'tasks/tasks@before' } }).kind, 'agent');
  const other = { next: nextOf(FLOWS.devkit, 'tasks', 'no-file'), stages: { tasks: { state: 'pending', reasonCode: 'no-file' } } };
  assert.equal(run({ rep: other, facts: { after: 'specs/specs@before' } }).kind, 'agent');
});

test('change-loop replies: the owner\'s settings, English files and replies in Portuguese', () => {
  const ctx = { lang: 'pt-BR', filesLanguage: 'en' };
  const agent = run({ ctx, rep: { next: nextOf(FLOWS.devkit, 'proposal', 'no-file') } });
  assert.equal(agent.filesLanguage, 'en');
  assert.match(agent.brief, /Write the change's files in English\./);
  const wait = run({ ctx, rep: { end: endOf('waiting-for-owner', 'approval', 'owner-pending') } });
  assert.equal(wait.reply, 'O plano de feat está escrito e revisado. Leia e me diga se aprova; eu sigo assim que você responder.');
  const grillPt = run({ ctx: { ...ctx, filesLanguage: 'pt-BR' }, rep: { next: nextOf(FLOWS.devkit, 'tasks', 'no-file') } });
  assert.match(grillPt.brief, /Write the change's files in Brazilian Portuguese\./);
  const tagged = run({ ctx: { ...ctx, filesLanguage: 'es' }, rep: { next: nextOf(FLOWS.devkit, 'tasks', 'no-file') } });
  assert.match(tagged.brief, /files in es\./);
});

test('change-loop brief: names the role, the change and the stage and holds no skill text', () => {
  const root = join(HERE, '..', '..', 'core', 'skills');
  const skillLines = (skills) => skills.flatMap((s) => readFileSync(join(root, s, 'SKILL.md'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l.length >= 25));
  const briefs = [
    ['readiness', run({ rep: { next: nextOf(FLOWS.devkit, 'readiness', 'no-file') } })],
    ['proposal', run({ rep: { next: nextOf(FLOWS.devkit, 'proposal', 'no-file') } })],
    ['implementation', build(rowOf('implement', { phase: 1 }))],
    ['delivery', build(rowOf('commit', { paths: [] }))],
  ];
  for (const [stage, a] of briefs) {
    assert.ok(a.brief.startsWith('Change feat (devkit script), stage '), a.brief);
    assert.ok(a.brief.includes(`stage ${stage}`), a.brief);
    assert.ok(a.brief.includes('Work only in /w/feat on branch feat;') && a.brief.includes('start every Bash command with cd /w/feat &&'), a.brief);
    assert.ok(a.brief.includes('do not fetch.'), a.brief);
    const base = a.agent === COMMIT ? a.brief.slice(0, -changeLoopModule.ATTRIBUTION_ASK.length) : a.brief;
    assert.ok(base.endsWith("Write the change's files in English."), a.brief);
    if (a.agent === COMMIT) assert.ok(a.brief.endsWith(changeLoopModule.ATTRIBUTION_ASK), 'the commit agent\'s brief ends with the attribution request');
    assert.equal(a.agent.endsWith(a.role), true, 'the agent is the role\'s agent');
    const lines = skillLines(stageOf(FLOWS.devkit, stage).skills ?? []);
    assert.equal(lines.length > 0 || stage === 'proposal', true, `the skills of ${stage} were read`);
    assert.deepEqual(lines.filter((l) => a.brief.includes(l)), [], `the brief of ${stage} holds a skill line`);
  }
  assert.match(briefs[0][1].brief, /review the plan/);
  assert.match(briefs[1][1].brief, /write the plan files the script still lacks, from proposal on, each from `openspec instructions <artifact> --change feat`/);
  const stale = run({ rep: { next: nextOf(FLOWS.devkit, 'tasks', 'stale-plan') } });
  assert.match(stale.brief, /tasks is out of date: bring it up to date/);
});

// ---------------------------------------------------------------- reply (the endings the session decides)

test('change-loop reply: renders a key in both languages and an unknown key exits 3', () => {
  const en = main(['reply', 'waiting-merge', '--lang', 'en', '--param', 'id=add-csv-export', '--param', 'number=12'], { env: cleanEnv, cwd: tmpRoot() });
  assert.deepEqual([en.code, en.stdout], [0, 'Pull request #12 of add-csv-export is ready: in this project, merging it is up to you.\n']);
  const pt = main(['reply', 'blocked', '--lang', 'pt-BR', '--param', 'id=x', '--param', 'why=tests-red', '--param', 'phase=2'], { env: cleanEnv, cwd: tmpRoot() });
  assert.deepEqual([pt.code, pt.stdout], [0, 'devkit-end: x blocked\nA change x parou: os testes da fase 2 falharam. Nada mais roda até isso ser resolvido.\n'], 'a key that ends the run starts with its end line');
  const odd = main(['reply', 'waiting-merge', '--lang', '${user_config.language}', '--param', 'id=x', '--param', 'number=1'], { env: cleanEnv, cwd: tmpRoot() });
  assert.match(odd.stdout, /^O pull request #1 de x está pronto/);
  const unknown = main(['reply', 'no-such-key', '--lang', 'en'], { env: cleanEnv, cwd: tmpRoot() });
  assert.equal(unknown.code, 3);
  assert.match(unknown.stderr, /no-such-key/);
  assert.equal(main(['reply', 'waiting-merge', '--lang', 'en', '--param', 'id=x'], { env: cleanEnv, cwd: tmpRoot() }).code, 3, 'a missing parameter is a usage error');
  assert.equal(main(['reply'], { env: cleanEnv, cwd: tmpRoot() }).code, 3);
  assert.equal(main(['teleport'], { env: cleanEnv, cwd: tmpRoot() }).code, 3);
  assert.throws(() => render('en', 'waiting-merge', { id: 'x' }), LoopUsageError);
});

test('change-loop reply: the keys that end the run print the end line first, every other key the reply alone', () => {
  const blocked = main(['reply', 'blocked', '--lang', 'en', '--param', 'id=feat', '--param', 'why=role-failed', '--param', 'stage=Code review'], { env: cleanEnv, cwd: tmpRoot() });
  assert.equal(blocked.stdout, `devkit-end: feat blocked\n${render('en', 'blocked', { id: 'feat', why: 'role-failed', stage: 'Code review' })}\n`);
  const decision = main(['reply', 'waiting-pr-decision', '--lang', 'pt-BR', '--param', 'id=feat', '--param', 'url=https://github.com/o/r/pull/1'], { env: cleanEnv, cwd: tmpRoot() });
  assert.equal(decision.stdout, `devkit-end: feat waiting-for-owner\n${render('pt-BR', 'waiting-pr-decision', { id: 'feat', url: 'https://github.com/o/r/pull/1' })}\n`);
  for (const [key, params] of [['waiting-merge', ['id=feat', 'number=3']], ['script-locked', ['id=feat']], ['nothing-to-resume', []]]) {
    const r = main(['reply', key, '--lang', 'en', ...params.flatMap((p) => ['--param', p])], { env: cleanEnv, cwd: tmpRoot() });
    assert.doesNotMatch(r.stdout, /devkit-(run|end):/, key);
  }
  // The other commands print no end line unless the action is an end: open, start, a stage hand-off.
  assert.doesNotMatch(startRun(devkitRepo(), 'roadmap').stdout, /devkit-end:/);
  assert.doesNotMatch(next(planChange({ have: ['requirements', 'decisions'] })).stdout, /devkit-end:/, 'a stage hand-off is not an end');
});

test('change-loop next and wait: an end prints devkit-end as the second line, after the run line, with the end\'s state', async () => {
  const waiting = planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'] });
  const n = next(waiting);
  assert.equal(n.code, 1);
  assert.deepEqual(n.stdout.split('\n').slice(0, 2), ['devkit-run: feat', 'devkit-end: feat waiting-for-owner']);
  assert.equal(parsed(n).action.end.state, 'waiting-for-owner');
  const archived = gitRepo({ config: 'schema: devkit\n', changes: { 'archive/2026-11-19-feat': { '.openspec.yaml': 'schema: devkit\n' } } });
  assert.deepEqual(next(archived).stdout.split('\n').slice(0, 2), ['devkit-run: feat', 'devkit-end: feat archived']);
  const ceiling = planChange({ have: [...PLAN_UP_TO_TASKS, 'readiness'], results: { readiness: 'failed' }, attempts: { readiness: 3 } });
  assert.deepEqual(next(ceiling).stdout.split('\n').slice(0, 2), ['devkit-run: feat', 'devkit-end: feat blocked']);
  const w = await runCommand(['wait', '--change', 'feat', '--lang', 'en'], { cwd: waiting, env: cleanEnv, sleep: async () => {} });
  assert.equal(w.stdout, n.stdout, 'wait prints the end exactly as next does');
  const { t, env } = deliveredChange();
  assert.deepEqual(next(t.main, [], env).stdout.split('\n').slice(0, 2), ['devkit-run: feat', 'devkit-end: feat waiting-on-github']);
});

test('change-loop reply: the script runs from its file and prints nothing when imported', () => {
  const r = spawnNodeSync(process.execPath, [LOOP, 'reply', 'waiting-approval', '--lang', 'en', '--param', 'id=x'], { env: cleanEnv, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, 'The plan of x is written and reviewed. Read it and tell me whether you approve it; I go on as soon as you answer.\n');
  assert.equal(spawnNodeSync(process.execPath, [LOOP, 'next'], { env: cleanEnv, encoding: 'utf8' }).status, 3);
});

// ---------------------------------------------------------------- next, on real repositories (D-5)

test('change-loop next: the approval awaited exits 1 and carries the readiness hash', () => {
  const root = planChange({ have: ['requirements', 'proposal', 'specs', 'design', 'tasks', 'readiness'] });
  const r = next(root);
  assert.equal(r.code, 1, r.stderr);
  const { first, action } = parsed(r);
  assert.equal(first, 'devkit-run: feat');
  const hash = `sha256:${createHash('sha256').update(readFileSync(join(root, 'openspec', 'changes', 'feat', 'readiness.md'))).digest('hex').slice(0, 12)}`;
  assert.deepEqual([action.kind, action.end.state, action.end.why, action.detail.readiness, action.stage], ['end', 'waiting-for-owner', 'waiting-approval', hash, 'approval']);
  assert.equal(action.reply, render('en', 'waiting-approval', { id: 'feat' }));
  assert.deepEqual([action.change, action.script, action.filesLanguage, action.branch], ['feat', 'devkit', 'en', 'main']);
});

test('change-loop next: a readiness failed at its ceiling exits 2', () => {
  const root = planChange({ have: ['requirements', 'proposal', 'specs', 'design', 'tasks', 'readiness'], results: { readiness: 'failed' }, attempts: { readiness: 3 } });
  const r = next(root);
  assert.equal(r.code, 2, r.stderr);
  const { first, action } = parsed(r);
  assert.equal(first, 'devkit-run: feat');
  assert.deepEqual([action.end.state, action.end.why], ['blocked', 'ceiling']);
  assert.equal(action.reply, render('en', 'blocked', { id: 'feat', why: 'ceiling', stage: 'Plan readiness', attempt: 3 }));
});

test('change-loop next: an archived change exits 0 and reads no GitHub', () => {
  const root = gitRepo({ config: 'schema: devkit\n', changes: { 'archive/2026-11-19-feat': { '.openspec.yaml': 'schema: devkit\n' } } });
  const asked = [];
  const spy = (what) => (args) => { asked.push(`${what} ${args[0]}`); return { status: 1, stdout: '', stderr: '' }; };
  const r = next(root, [], cleanEnv, { openspec: spy('openspec'), gh: spy('gh') });
  assert.equal(r.code, 0, r.stderr);
  assert.deepEqual(asked, [], 'neither OpenSpec nor GitHub was asked');
  const { first, action } = parsed(r);
  assert.equal(first, 'devkit-run: feat');
  assert.deepEqual([action.end.state, action.end.why, action.script], ['archived', 'archived', 'devkit']);
  assert.equal(action.reply, render('en', 'archived', { id: 'feat' }));
});

test('change-loop next: a change with no stage header exits 2 as begun under the previous script', () => {
  const root = planChange({ have: ['requirements', 'proposal'], headerless: true });
  const r = next(root);
  assert.equal(r.code, 2, r.stderr);
  const { first, action } = parsed(r);
  assert.equal(first, 'devkit-run: feat');
  assert.deepEqual([action.end.state, action.end.why], ['blocked', 'previous-script']);
  assert.match(action.reply, /\/ship-change feat/);
});

test('change-loop next: a plan stage is handed to its agent, and its key ends the run when nothing changed', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  const r = next(root);
  assert.equal(r.code, 0, r.stderr);
  const { action } = parsed(r);
  assert.deepEqual([action.kind, action.agent, action.stage, action.role], ['agent', PLANNER, 'proposal', 'change-planner']);
  assert.match(action.progressKey, /^proposal\/proposal@[0-9a-f]{12}$/);
  assert.ok(action.brief.includes(`Work only in ${action.root} on branch main;`));
  const again = next(root, ['--after', action.progressKey]);
  assert.equal(again.code, 2);
  assert.deepEqual([parsed(again).action.end.state, parsed(again).action.end.why], ['blocked', 'no-progress']);
  const moved = next(root, ['--after', action.progressKey.replace(/@.*/, '@000000000000')]);
  assert.equal(parsed(moved).action.end.why, 'not-delivered', 'the tree changed and the file is still missing');
});

test('change-loop next: an unknown change, an unknown option and a missing change exit 3 with no run line', () => {
  const root = planChange({ have: ['requirements', 'decisions'] });
  for (const argv of [['next', '--change', 'nope', '--lang', 'en'], ['next', '--lang', 'en'], ['next', '--change', 'feat', '--lang', 'en', '--bogus']]) {
    const r = main(argv, { cwd: root, env: cleanEnv });
    assert.equal(r.code, 3, argv.join(' '));
    const body = JSON.parse(r.stdout);
    assert.equal(body.version, 1);
    assert.ok(body.error.length > 0);
    assert.equal(body.reply, render('en', 'request-unreadable'), argv.join(' '));
    assert.doesNotMatch(body.reply, /change-loop|--|\?/, 'no script name, option or placeholder');
  }
  assert.equal(main(['next', '--change', 'feat', '--lang', 'en'], { cwd: tmpRoot(), env: cleanEnv }).code, 3, 'no openspec folder above');
});

// ---- from the implementation on, over a real repository and a fake gh

test('change-loop next: checks pending on the pull request exit 1 as waiting on GitHub', () => {
  const { t, env } = deliveredChange();
  const r = next(t.main, [], env);
  assert.equal(r.code, 1, r.stdout + r.stderr);
  const { first, action } = parsed(r);
  assert.equal(first, 'devkit-run: feat');
  assert.deepEqual([action.end.state, action.end.why, action.script, action.root.endsWith('/feat')], ['waiting-on-github', 'waiting-github', 'devkit-lite', true]);
  assert.equal(action.reply, render('en', 'waiting-github', { id: 'feat', what: 'checks' }));
  assert.equal(next(t.main, [], env, {}).stdout, r.stdout, 'the same files give the same answer');
});

test('change-loop next: DEVKIT_BRANCH in the caller\'s environment does not stop the loop with stop-branch', () => {
  const { t, wt, gh, env } = deliveredChange();
  const leaked = { ...env, DEVKIT_BRANCH: 'other', DEVKIT_CHANGE: 'other', GITHUB_HEAD_REF: 'other', GITHUB_BASE_REF: 'other', DEVKIT_BYPASS: '1' };
  // The fixture can tell the two apart: the delivery checker alone, in that environment, stops on the branch.
  const direct = buildReport(collectState(wt, 'feat', { env: leaked, gh: undefined }), leaked);
  assert.equal(direct.next.step, 'stop-branch');
  const r = next(t.main, [], leaked);
  assert.equal(r.code, 1, r.stdout + r.stderr);
  assert.equal(parsed(r).action.end.why, 'waiting-github');
  assert.notEqual(parsed(r).action.end.why, 'wrong-branch');
  assert.ok(gh.calls().length > 0, 'GitHub was read through the cleaned environment');
});

test('change-loop next: a pull request conflicting only in release files hands resolve-release-conflict to the implementer', () => {
  const { t, env } = deliveredChange({ conflicts: ['CHANGELOG.md', '.claude-plugin/marketplace.json'], mergeable: 'CONFLICTING', checks: [check('build', 'pass')] });
  const r = next(t.main, [], env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { first, action } = parsed(r);
  assert.equal(first, 'devkit-run: feat');
  assert.deepEqual([action.kind, action.agent, action.step, action.stage], ['agent', TDD, 'resolve-release-conflict', 'implementation']);
  assert.deepEqual(action.detail.paths, ['.claude-plugin/marketplace.json', 'CHANGELOG.md']);
  assert.equal(action.detail.base, 'main');
  assert.match(action.detail.command[1], /release-merge\.mjs$/);
  assert.ok(action.brief.includes('resolve-release-conflict'));
});

test('change-loop next: a pull request conflicting in another file hands resolve-base-conflict to the implementer', () => {
  const { t, env } = deliveredChange({ conflicts: ['CHANGELOG.md', 'README.md'], mergeable: 'CONFLICTING', checks: [check('build', 'pass')] });
  const r = next(t.main, [], env);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const { first, action } = parsed(r);
  assert.equal(first, 'devkit-run: feat');
  assert.deepEqual([action.kind, action.agent, action.step, action.stage], ['agent', TDD, 'resolve-base-conflict', 'implementation']);
  assert.deepEqual([action.detail.paths, action.detail.others, action.detail.base], [['CHANGELOG.md', 'README.md'], ['README.md'], 'main']);
});

test('change-loop next: the change is found in its worktree whatever the working directory, and the brief points at it', () => {
  const { t, wt, env } = deliveredChange({ checks: [check('build', 'pass')], mergeable: 'MERGEABLE' });
  const fromMain = next(t.main, [], env);
  const fromWorktree = next(wt, [], env);
  assert.equal(fromMain.stdout, fromWorktree.stdout);
  const action = parsed(fromMain).action;
  assert.equal(action.root, wt);
  assert.equal(action.branch, 'feat');
  assert.equal(existsSync(join(wt, 'openspec', 'changes', 'feat')), true);
  assert.equal(action.end.state, 'waiting-for-owner', 'in pr mode a green pull request is the owner\'s to merge');
  assert.equal(action.end.why, 'waiting-merge');
  assert.equal(action.reply, render('en', 'waiting-merge', { id: 'feat', number: 12 }));
});

// ================================================================ phase 2: start, open, script and wait

test('change-loop start: S0 a usage error exits 3 and creates nothing', () => {
  const root = devkitRepo();
  const before = snapshot(root);
  const bogus = startRun(root, 'change add x', { args: ['--bogus'] });
  assert.equal(bogus.code, 3);
  const b = body(bogus);
  assert.equal(b.version, 1);
  assert.ok(b.error.length > 0);
  assert.equal(b.reply, render('en', 'request-unreadable'));
  assert.match(b.error, /unknown option --bogus/, 'the raw message stays in the error field');
  assert.equal(main(['start'], { cwd: root, env: cleanEnv, stdin: 'change x' }).code, 0, 'no --lang is not an error: the language is Brazilian Portuguese');
  // An unreadable openspec/config.yaml (a directory in its place) is a usage error even for a verb of a later round.
  const broken = tmpFolder('devkit-change-loop-broken-');
  mkdirSync(join(broken, 'openspec', 'changes'), { recursive: true });
  mkdirSync(join(broken, 'openspec', 'config.yaml'));
  for (const text of ['change add x', 'roadmap']) assert.equal(startRun(broken, text).code, 3, text);
  assert.equal(snapshot(root), before);
});

test('change-loop start: S1 a verb of a later round says its round and creates nothing', () => {
  const root = devkitRepo();
  const before = snapshot(root);
  for (const [verb, round] of [['help', 23]]) {
    const r = startRun(root, `${verb.toUpperCase()} now please`);
    assert.equal(r.code, 0, verb);
    const b = body(r);
    assert.deepEqual([b.mode, b.verb, b.text, b.change], ['not-built', verb, 'now please', null], verb);
    assert.equal(b.reply, render('en', 'verb-not-built', { verb, round }));
  }
  const bare = tmpFolder('devkit-change-loop-bare-');
  assert.equal(body(startRun(bare, 'help')).mode, 'not-built', 'the verb is read before the project is');
  assert.equal(snapshot(root), before);
});

test('change-loop start: S2 no verb or an unknown verb names the commands that exist', () => {
  const root = devkitRepo();
  for (const text of ['', '   \n', 'frobnicate the thing', 'add a csv export']) {
    const b = body(startRun(root, text));
    assert.equal(b.mode, 'unknown-verb', JSON.stringify(text));
    assert.equal(b.reply, render('en', 'verb-unknown'));
  }
  assert.match(body(startRun(root, '', { lang: 'pt-BR' })).reply, /^Por enquanto existem \/devkit change, \/devkit roadmap, \/devkit status, \/devkit setup, \/devkit project e \/devkit train/);
  assert.match(render('en', 'verb-unknown'), /\/devkit change.*\/devkit roadmap.*\/devkit status.*\/devkit project/);
  assert.equal(body(startRun(root, '', { lang: '${user_config.language}' })).reply, render('pt-BR', 'verb-unknown'));
});

test('change-loop start: S3 a folder with no openspec, or another schema, is not set up', () => {
  const bare = tmpFolder('devkit-change-loop-bare-');
  const other = gitRepo({ config: 'schema: spec-driven\n' });
  const none = gitRepo({ config: null });
  for (const cwd of [bare, other, none]) {
    const before = existsSync(join(cwd, 'openspec')) ? snapshot(cwd) : null;
    const r = startRun(cwd, 'change add an export');
    assert.equal(r.code, 0);
    const b = body(r);
    assert.equal(b.mode, 'not-set-up', cwd);
    assert.equal(b.reply, render('en', 'not-set-up'));
    assert.match(b.reply, /\/devkit setup/);
    assert.doesNotMatch(b.reply, new RegExp('openspec' + '-setup'), 'the removed skill is not named (project-setup D-9)');
    if (before) assert.equal(snapshot(cwd), before);
  }
});

test('change-loop start: S4 an unknown driver or a language that is not a tag names the setting', () => {
  for (const [block, setting, value] of [['driver: robot', 'driver', 'robot'], ['language: "not a tag"', 'language', 'not a tag']]) {
    const root = devkitRepo(`schema: devkit\ndevkit:\n  ${block}\n`);
    const b = body(startRun(root, 'change add an export'));
    assert.equal(b.mode, 'setting-unknown');
    const accepted = readDevkitSettings(root).unknown[0].accepted;
    assert.equal(b.reply, render('en', 'setting-unknown', { setting, value, accepted }));
    assert.ok(b.reply.includes(value) && b.reply.includes(accepted));
  }
  const both = devkitRepo('schema: devkit\ndevkit:\n  driver: compozy\n  language: "no tag"\n');
  assert.equal(body(startRun(both, 'change x')).mode, 'setting-unknown', 'S4 comes before S5');
});

// Invariant: an unbuilt driver runs nothing. Layer: projectGate (through startMode). Suite: guard. compozy-driver (ADR 0017) built the
// compozy driver, so it moves to the `change-loop compozy ...` tests below; the script driver (round 22) stays unbuilt.
test('change-loop start: S5 the script driver is not built and runs nothing', () => {
  for (const [driver, round] of [['script', 22]]) {
    const root = devkitRepo(`schema: devkit\ndevkit:\n  driver: ${driver}\n`);
    addChange(root, 'feat');
    const before = snapshot(root);
    const b = body(startRun(root, 'change add an export'));
    assert.equal(b.mode, 'driver-not-built', driver);
    assert.equal(b.reply, render('en', 'driver-not-built', { driver, round }));
    assert.equal(snapshot(root), before);
  }
  const claude = devkitRepo('schema: devkit\ndevkit:\n  driver: claude\n');
  assert.equal(body(startRun(claude, 'change add an export')).mode, 'new', 'claude runs');
  assert.equal(body(startRun(devkitRepo(), 'change add an export')).mode, 'new', 'no block runs as claude');
});

// ---------------------------------------------------------------- /devkit setup (project-setup D-1, D-2, D-8)

// Every file under `root` but `.git/`, sorted: what a start that "creates nothing" leaves as it was, in a folder with no openspec.
const filesOf = (root) => readdirSync(root, { recursive: true }).map(String).filter((f) => f !== '.git' && !f.startsWith(`.git/`)).sort();
// A git repository with no openspec folder and one subfolder, where `/devkit setup` is typed.
function plainGitRepo() {
  const root = realpathSync(tmpFolder('devkit-change-loop-setup-'));
  git(root, 'init', '-q', '-b', 'main');
  mkdirSync(join(root, 'src', 'app'), { recursive: true });
  return root;
}

// Invariant: setup answers its own mode with the project's root, even before the project is set up, and creates nothing.
// Layer: startMode (the setup branch). Suite: change-loop.
test('setup AC-1 start: setup in a folder with no openspec answers the setup mode with the git root and creates nothing', () => {
  const root = plainGitRepo();
  const before = filesOf(root);
  for (const [cwd, text] of [[root, 'setup'], [join(root, 'src', 'app'), 'SETUP please'], [root, '  setup  \n']]) {
    const r = startRun(cwd, text);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const b = body(r);
    assert.deepEqual([b.mode, b.verb, b.root, b.reply, b.change], ['setup', 'setup', root, null, null], JSON.stringify(text));
  }
  assert.equal(body(startRun(root, 'setup the project now')).text, 'the project now', 'the words after the verb are carried, unused');
  assert.deepEqual(filesOf(root), before);
  const opted = devkitRepo();
  assert.deepEqual([body(startRun(opted, 'setup')).mode, body(startRun(opted, 'setup')).root], ['setup', opted], 'a set-up project answers the same: the root findRoot gives');
});

// Invariant: no settings check stops setup, since the step is what repairs the settings. Layer: startMode (the setup branch runs
// before the project gate). Suite: change-loop.
test('setup AC-1 start: setup with an unknown setting, a missing delivery setting or a driver not built still answers the setup mode', () => {
  for (const [config, refused] of [
    ['schema: devkit\ndevkit:\n  driver: robot\n', 'setting-unknown'],
    ['schema: devkit\ndevkit:\n  delivery:\n    model: two-prs\n    test_branch: develop\n', 'setting-missing'],
    ['schema: devkit\ndevkit:\n  driver: script\n', 'driver-not-built'],
  ]) {
    const root = devkitRepo(config);
    assert.equal(body(startRun(root, 'change add an export')).mode, refused, `the fixture is refused for change: ${config}`);
    const before = snapshot(root);
    const r = startRun(root, 'setup');
    assert.equal(r.code, 0, config);
    assert.deepEqual([body(r).mode, body(r).root, body(r).reply], ['setup', root, null], config);
    assert.equal(snapshot(root), before, config);
  }
});

// Invariant: outside a git repository setup runs nothing and says so in the person's language. Layer: startMode. Suite: change-loop.
test('setup AC-1 start: setup outside a git repository answers setup-no-repo in both languages and runs nothing', () => {
  const bare = tmpFolder('devkit-change-loop-setup-bare-');
  for (const lang of ['en', 'pt-BR']) {
    const r = startRun(bare, 'setup', { lang });
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const b = body(r);
    assert.equal(b.mode, 'setup-no-repo', lang);
    assert.equal(b.reply, render(lang, 'setup-no-repo'), lang);
    assert.match(b.reply, /\/devkit setup/, lang);
  }
  assert.notEqual(render('en', 'setup-no-repo'), render('pt-BR', 'setup-no-repo'), 'translated');
  assert.deepEqual(readdirSync(bare), [], 'nothing was created');
  // A folder that holds openspec/changes, so findRoot finds it, is still in no git repository (spec: change-coordination).
  const opened = tmpFolder('devkit-change-loop-setup-bare-openspec-');
  mkdirSync(join(opened, 'openspec', 'changes'), { recursive: true });
  writeFileSync(join(opened, 'openspec', 'config.yaml'), 'schema: devkit\n');
  const before = filesOf(opened);
  for (const lang of ['en', 'pt-BR']) {
    const b = body(startRun(opened, 'setup', { lang }));
    assert.deepEqual([b.mode, b.reply, b.root], ['setup-no-repo', render(lang, 'setup-no-repo'), undefined], `openspec/changes outside git: ${lang}`);
  }
  assert.deepEqual(filesOf(opened), before, 'nothing was created under the openspec folder');
});

// Invariant: setup's root is never above the git repository where the command was typed, even when findRoot climbs to an outer
// folder holding openspec/changes (code-quality F6, review round 2). Layer: startMode (the setup branch). Suite: change-loop.
test('setup AC-1 start: setup in a git repository nested in a folder holding openspec/changes answers the inner repository as root', () => {
  const outerBare = realpathSync(tmpFolder('devkit-change-loop-setup-nested-bare-'));
  mkdirSync(join(outerBare, 'openspec', 'changes'), { recursive: true });
  writeFileSync(join(outerBare, 'openspec', 'config.yaml'), 'schema: devkit\n');
  const outerRepo = realpathSync(devkitRepo());
  for (const [label, outer] of [['outer folder in no git repository', outerBare], ['outer devkit project with a nested repository', outerRepo]]) {
    const inner = join(outer, 'inner');
    mkdirSync(join(inner, 'src'), { recursive: true });
    git(inner, 'init', '-q', '-b', 'main');
    const before = filesOf(outer);
    for (const cwd of [inner, join(inner, 'src')]) {
      const r = startRun(cwd, 'setup');
      assert.equal(r.code, 0, r.stdout + r.stderr);
      const b = body(r);
      assert.deepEqual([b.mode, b.root], ['setup', inner], `${label}, typed in ${cwd}`);
    }
    assert.deepEqual(filesOf(outer), before, `${label}: nothing was created`);
  }
});

// Invariant: a folder holding openspec/changes strictly inside the git top level stays setup's root, typed there or below it;
// the top level is not taken in its place (design D-1; test-coverage F8, review round 4). Layer: startMode (the setup branch).
// Suite: change-loop.
test('setup AC-1 start: setup in a subfolder holding openspec/changes inside the repository answers that subfolder as root', () => {
  const root = plainGitRepo();
  const app = join(root, 'app');
  mkdirSync(join(app, 'openspec', 'changes'), { recursive: true });
  mkdirSync(join(app, 'src'), { recursive: true });
  const before = filesOf(root);
  for (const cwd of [app, join(app, 'src')]) {
    const r = startRun(cwd, 'setup');
    assert.equal(r.code, 0, r.stdout + r.stderr);
    const b = body(r);
    assert.deepEqual([b.mode, b.root], ['setup', app], `typed in ${cwd}`);
  }
  assert.deepEqual(filesOf(root), before, 'nothing was created');
});

// Invariant: only the exact verb is setup; a near miss is an unknown verb, in the same folder where setup answers. Layer: startMode
// (the verb). Suite: change-loop.
test('setup AC-1 start: setups is an unknown verb', () => {
  for (const cwd of [devkitRepo(), plainGitRepo()]) {
    assert.equal(body(startRun(cwd, 'setup')).mode, 'setup', 'the exact verb answers in this folder');
    const b = body(startRun(cwd, 'setups'));
    assert.deepEqual([b.mode, b.reply], ['unknown-verb', render('en', 'verb-unknown')]);
    assert.equal(b.root, undefined);
  }
});

// Invariant: a settings file that exists and cannot be read ends setup with the shared usage error, as it ends every verb: the step
// cannot repair a file it cannot read. Layer: startMode (readDevkitSettings, before the verb). Suite: change-loop. Passes on the base.
test('setup AC-1 start: setup with an openspec/config.yaml that cannot be read ends with the usage error and exit 3, as the other verbs do', () => {
  const broken = tmpFolder('devkit-change-loop-setup-broken-');
  git(broken, 'init', '-q', '-b', 'main');
  mkdirSync(join(broken, 'openspec', 'changes'), { recursive: true }); // so findRoot finds the root
  mkdirSync(join(broken, 'openspec', 'config.yaml'));
  for (const lang of ['en', 'pt-BR']) {
    const r = startRun(broken, 'setup', { lang });
    assert.equal(r.code, 3, r.stdout + r.stderr);
    const b = body(r);
    assert.equal(b.reply, render(lang, 'request-unreadable'), lang);
    assert.match(b.error, /openspec\/config\.yaml cannot be read/);
    assert.equal(startRun(broken, 'change add x', { lang }).code, 3, 'as the change verb');
  }
  assert.deepEqual(readdirSync(join(broken, 'openspec', 'changes')), [], 'nothing was created');
});

// Invariant: the driver question offers only the drivers that run. Layer: change-loop.mjs's driver list. Suite: change-loop.
test('setup AC-6 drivers: BUILT_DRIVERS is claude and compozy and holds no driver with a round', () => {
  const built = changeLoopModule.BUILT_DRIVERS;
  assert.deepEqual(built, ['claude', 'compozy']);
  for (const driver of changeLoopModule.DRIVERS) {
    const mode = body(startRun(devkitRepo(`schema: devkit\ndevkit:\n  driver: ${driver}\n`), 'change add an export')).mode;
    assert.equal(built.includes(driver), mode !== 'driver-not-built', `${driver}: ${mode}`);
  }
});

// Invariant: no reply names the removed setup skills, and the replies that send the owner to the setup name /devkit setup.
// Layer: the reply table of change-loop.mjs. Suite: change-loop.
// The removed skills' names are built by concatenation, the test's name included, so no source line holds them (project-setup D-9).
const REMOVED_SETUP_SKILLS = ['openspec' + '-setup', 'compozy' + '-setup'];
test(`setup AC-2 replies: no reply key renders ${REMOVED_SETUP_SKILLS[0]} or ${REMOVED_SETUP_SKILLS[1]} in either language, and not-set-up, design-pack-missing and both merge-setup reasons name /devkit setup`, () => {
  const removed = REMOVED_SETUP_SKILLS;
  for (const lang of ['en', 'pt-BR']) {
    for (const { key, text } of renderings(lang)) {
      for (const name of removed) assert.ok(!text.includes(name), `${lang} ${key} names ${name}: ${text}`);
    }
    for (const [key, params] of [['not-set-up', {}], ['design-pack-missing', {}], ['blocked-why.merge-setup', {}], ['blocked-why.merge-setup-missing', { list: 'auto-merge is not allowed' }]]) {
      assert.match(render(lang, key, params), /\/devkit setup/, `${lang} ${key}`);
    }
  }
});

// Invariant (T-23, D-13): the resume reply names the change and says where it stopped, and nothing else; layer: startMode (the resume); suite: change-loop.
// The change records flow 2, as an open with this release does: with no pin it follows flow 1 under the installed flow 2 and the reply gains the newer-flow line.
test('change-loop start: S6 one token naming a change resumes it and says where it stopped', () => {
  const root = devkitRepo();
  addChange(root, 'feat', undefined, { flow: 2 });
  addChange(root, 'other', ['requirements', 'proposal']);
  put(root, { 'openspec/changes/archive/2026-11-19-old/.openspec.yaml': 'schema: devkit\nx-devkit-flow: 2\n' });
  commitAll(root, 'archived old');
  const r = startRun(root, 'change feat');
  assert.equal(r.code, 0);
  const b = body(r);
  assert.deepEqual([b.mode, b.verb, b.text, b.change], ['resume', 'change', 'feat', 'feat']);
  assert.equal(b.reply, render('en', 'resumed', { id: 'feat', where: whereNext('proposal') }));
  assert.deepEqual(b.unfinished.map((u) => [u.id, u.root]), [['feat', realpathSync(root)], ['other', realpathSync(root)]]);
  const old = body(startRun(root, 'change old'));
  assert.deepEqual([old.mode, old.change], ['resume', 'old'], 'an archived change resumes too');
  assert.equal(old.reply, render('en', 'resumed', { id: 'old', where: render('en', 'where.archived') }));
  assert.equal(body(startRun(root, 'change old', { lang: 'pt-BR' })).reply, render('pt-BR', 'resumed', { id: 'old', where: render('pt-BR', 'where.archived') }));
  const spaced = body(startRun(root, '  CHANGE   feat  \n'));
  assert.deepEqual([spaced.mode, spaced.change], ['resume', 'feat']);
  assert.equal(body(startRun(root, 'change two words')).mode, 'ask-unfinished', 'two tokens are a request, not an id');
  // Through the form the skill uses: a quoted heredoc on standard input.
  const viaSkill = spawnSync('/bin/sh', ['-c', `${JSON.stringify(process.execPath)} ${JSON.stringify(LOOP)} start --lang en <<'DEVKIT_ARGS'\nchange feat\nDEVKIT_ARGS\n`], { cwd: root, env: fakeGitEnv(cleanEnv), encoding: 'utf8' });
  afterChild();
  assert.equal(viaSkill.status, 0, viaSkill.stderr);
  assert.deepEqual([JSON.parse(viaSkill.stdout).mode, JSON.parse(viaSkill.stdout).change], ['resume', 'feat']);
});

// (T-23, D-13: the change records flow 2.)
test('change-loop start: S6 a change that lives only in a worktree resumes there', () => {
  const t = roundRepo({ roadmap: '# Roadmap\n', config: 'schema: devkit\n' });
  const wt = t.addWt('wt-change');
  addChange(wt, 'wt-change', ['requirements', 'decisions'], { commit: false, flow: 2 });
  const b = body(startRun(t.main, 'change wt-change'));
  assert.deepEqual([b.mode, b.change], ['resume', 'wt-change']);
  assert.equal(b.unfinished[0].root, wt);
  assert.equal(b.reply, render('en', 'resumed', { id: 'wt-change', where: whereNext('proposal') }));
});

// (T-23, D-13: the change records flow 2.)
test('change-loop start: S7 no text and one unfinished change resumes it', () => {
  const root = devkitRepo();
  addChange(root, 'feat', ['requirements', 'proposal', 'specs', 'design', 'tasks', 'readiness'], { flow: 2 });
  put(root, { 'openspec/changes/archive/2026-11-19-old/.openspec.yaml': 'schema: devkit\n' });
  const b = body(startRun(root, 'change'));
  assert.deepEqual([b.mode, b.change, b.text], ['resume', 'feat', '']);
  assert.equal(b.reply, render('en', 'resumed', { id: 'feat', where: render('en', 'where.owner', { stage: titleEn('approval') }) }));
  assert.deepEqual(b.unfinished.map((u) => u.id), ['feat'], 'an archived change is not unfinished');
  assert.deepEqual(b.settings, { driver: 'claude', filesLanguage: 'en', personLanguage: 'en' });
});

test('change-loop start: S8 no text and several unfinished changes lists each with where it stopped', () => {
  const t = roundRepo({ roadmap: '# Roadmap\n', config: 'schema: devkit\n' });
  addChange(t.main, 'feat');
  const wt = t.addWt('arch', { branch: 'chore/archive-arch' });
  put(wt, { 'openspec/changes/archive/2026-11-20-arch/.openspec.yaml': 'schema: devkit\n' });
  const before = snapshot(t.main);
  const b = body(startRun(t.main, 'change'));
  assert.deepEqual([b.mode, b.change], ['choose', null]);
  const list = `arch (${render('en', 'where.archiving')}); feat (${whereNext('proposal')})`;
  assert.equal(b.reply, render('en', 'choose', { n: 2, list }));
  assert.deepEqual(b.unfinished.map((u) => [u.id, u.where]), [['arch', render('en', 'where.archiving')], ['feat', whereNext('proposal')]]);
  assert.equal(snapshot(t.main), before);
});

test('change-loop start: S9 no text and nothing unfinished says there is nothing to continue', () => {
  const root = devkitRepo();
  put(root, { 'openspec/changes/archive/2026-11-19-old/.openspec.yaml': 'schema: devkit\n' });
  const b = body(startRun(root, 'change'));
  assert.deepEqual([b.mode, b.change, b.unfinished], ['nothing', null, []]);
  assert.equal(b.reply, render('en', 'nothing-to-resume'));
  assert.match(body(startRun(root, 'change', { lang: 'pt-BR' })).reply, /^Não há change por terminar/);
});

test('change-loop start: S10 a new request while a change is unfinished asks first and creates nothing', () => {
  const t = roundRepo({ roadmap: '# Roadmap\n', config: 'schema: devkit\n' });
  addChange(t.main, 'feat');
  const before = snapshot(t.main);
  const one = body(startRun(t.main, 'change add a csv export'));
  assert.deepEqual([one.mode, one.change, one.text], ['ask-unfinished', null, 'add a csv export']);
  assert.equal(one.reply, render('en', 'ask-unfinished', { list: `feat (${whereNext('proposal')})` }));
  assert.equal(snapshot(t.main), before);
  const wt = t.addWt('arch', { branch: 'chore/archive-arch' });
  put(wt, { 'openspec/changes/archive/2026-11-20-arch/.openspec.yaml': 'schema: devkit\n' });
  const before2 = snapshot(t.main);
  const many = body(startRun(t.main, 'change add a csv export'));
  assert.equal(many.mode, 'ask-unfinished');
  assert.equal(many.reply, render('en', 'ask-unfinished-many', { list: `arch (${render('en', 'where.archiving')}); feat (${whereNext('proposal')})` }));
  assert.deepEqual(many.unfinished.map((u) => u.id), ['arch', 'feat']);
  assert.equal(snapshot(t.main), before2, 'nothing was created: branches, worktrees and folders are as they were');
  assert.equal(body(startRun(t.main, 'change refactor-it')).mode, 'ask-unfinished', 'one token that names no change is a request');
});

test('change-loop start: S11 a request with no unfinished change is new and carries no reply', () => {
  const root = devkitRepo('schema: devkit\ndevkit:\n  language: pt-BR\n  driver: claude\n');
  const b = body(startRun(root, 'change add a csv export', { lang: '${user_config.language}' }));
  assert.deepEqual([b.mode, b.verb, b.text, b.change, b.unfinished, b.version], ['new', 'change', 'add a csv export', null, [], 1]);
  assert.equal('reply' in b, false);
  assert.deepEqual(b.settings, { driver: 'claude', filesLanguage: 'pt-BR', personLanguage: 'pt-BR' });
  assert.deepEqual(body(startRun(devkitRepo(), 'change refactor', { lang: 'en' })).settings, { driver: 'claude', filesLanguage: 'en', personLanguage: 'en' });
});

test('change-loop start: S11 a request with quotes, backticks and a command substitution is read as text through the quoted heredoc', () => {
  const root = devkitRepo();
  const request = 'fix $(touch PWNED) `touch PWNED2` "double" \'single\' ; echo $HOME\nand a second line';
  const script = `${JSON.stringify(process.execPath)} ${JSON.stringify(LOOP)} start --lang en <<'DEVKIT_ARGS'\nchange ${request}\nDEVKIT_ARGS\n`;
  const r = spawnSync('/bin/sh', ['-c', script], { cwd: root, env: fakeGitEnv(cleanEnv), encoding: 'utf8' });
  afterChild();
  assert.equal(r.status, 0, r.stderr);
  const b = JSON.parse(r.stdout);
  assert.deepEqual([b.mode, b.text], ['new', request]);
  assert.deepEqual([existsSync(join(root, 'PWNED')), existsSync(join(root, 'PWNED2'))], [false, false]);
});
