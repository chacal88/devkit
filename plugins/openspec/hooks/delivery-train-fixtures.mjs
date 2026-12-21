// What the two parts of delivery-train.test.mjs share (suite-speed D-11, second round): paths, builders and helpers both use. No test lives here and nothing is made when the module is
// imported: a folder, a spawn or a git call happens only when one of its functions runs. The one load at import is `train`, the departure script, imported the way the original file imported it. A test file never imports another test file.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, utimesSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { spawnNodeSync } from '../../../scripts/git-fake.mjs';
import { execGit, spawnGit } from './guard.mjs';
import { fileURLToPath } from 'node:url';
import { tmpFolder } from './test-tmp.mjs';
import { put, commitAll, roundRepo, simGitHub, head as stageHead } from './test-fixtures.mjs';
import * as deliver from './deliver-check.mjs';
import { main } from './change-loop.mjs';

// The env fixture of this suite: the variables a CI run sets for a pull request are blanked together.
export const SET = { DEVKIT_BYPASS: '', DEVKIT_BRANCH: '', DEVKIT_CHANGE: '', GITHUB_HEAD_REF: '', GITHUB_BASE_REF: '', GITHUB_EVENT_PATH: '' };
export const trainEnv = { ...process.env, ...SET };

export const GIT_ENV = {
  ...trainEnv,
  GIT_AUTHOR_NAME: 'devkit test', GIT_AUTHOR_EMAIL: 'test@devkit.invalid',
  GIT_COMMITTER_NAME: 'devkit test', GIT_COMMITTER_EMAIL: 'test@devkit.invalid',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_EDITOR: 'true',
};
export const git = (root, ...args) => execGit(['-C', root, ...args], { encoding: 'utf8', env: GIT_ENV, stdio: ['ignore', 'pipe', 'pipe'] }).trim();

export const SUITE = 'node scripts/test-suite.mjs && python3 scripts/check.py';
export const block = (delivery, extra = '') => `devkit:\n  delivery:\n${delivery}${extra}`;
export const trunkAuto = (train) => block('    model: trunk-auto\n', train === undefined ? '' : `    train: ${train}\n`);

export function configRepo(text) {
  const root = tmpFolder('devkit-train-cfg-');
  mkdirSync(join(root, 'openspec', 'changes'), { recursive: true });
  if (text !== null) writeFileSync(join(root, 'openspec', 'config.yaml'), text);
  return root;
}

export function startRun(cwd, text, lang = 'en') {
  const r = main(['start', '--lang', lang], { cwd, env: trainEnv, stdin: text });
  return { code: r.code, body: JSON.parse(r.stdout) };
}
export const optedIn = (devkit) => `schema: devkit\n${devkit}`;
export const json = (obj) => `${JSON.stringify(obj, null, 2)}\n`;
export const pluginJson = (name, version) => json({ name, version, description: `pack ${name}` });
export const marketplace = (metadata, packs) => json({ name: 'devkit', metadata: { description: 'd', version: metadata }, plugins: Object.entries(packs).map(([name, version]) => ({ name, description: `pack ${name}`, version })) });
export const entry = (v, title, body = '- x') => `## ${v} — ${title}\n\n${body}\n\n`;
export const CL = (...entries) => `# Changelog\n\n${entries.join('')}`.replace(/\n+$/, '\n');

export const H = (c) => c.repeat(40);
export const projectConfig = (model, train = null) => `schema: devkit-lite\ndevkit:\n  delivery:\n${model ? `    model: ${model}\n` : ''}${train === null ? '' : `    train: "${train}"\n`}`;
export const WORKFLOW = { '.github/workflows/devkit-reviews.yml': 'name: devkit-reviews\n' };
export const PROPOSAL = '<!-- devkit-stage proposal result=passed attempt=1 commit=none -->\n# Proposal\n\n## Acceptance criteria\n\n- AC-1: something\n';
export const bodyOf = (id) => `${id}\n- AC-1\nopenspec/changes/${id}/evidence.md\n`;
export const CHECK = (name, bucket) => ({ name, state: bucket.toUpperCase(), bucket, link: 'https://github.com/o/r/actions/runs/77/job/1' });
export const GREEN = [CHECK('check', 'pass'), CHECK('devkit-reviews', 'pass')];
export const PENDING = [CHECK('check', 'pending'), CHECK('devkit-reviews', 'pass')];
export const REVIEWS = ['code-quality-reviewer', 'test-coverage-reviewer'];
export const PARTS = SUITE.split('&&').map((c) => c.trim());

// The train record of D-4, written by hand here (the departure's writer is phase 3).
export function recordText({ n = 4, base = 'main', baseSha = H('a'), suite = SUITE, ranAt = H('b'), result = 'passed', boarded = [], left = [], runs = [], failures = {} } = {}) {
  const row = (cells) => `| ${cells.join(' | ')} |`;
  const out = [
    `<!-- devkit-train n=${n} base=${base} result=${result} -->`, `# Train ${n}`, '',
    `- Base: \`${base}\` at \`${baseSha}\``, `- Suite: \`${suite}\``, `- Ran at: \`${ranAt}\``, `- Result: ${result}`, '',
    '## Boarded', '', row(['Order', 'Kind', 'Change', 'Pull request', 'Head', 'Boarded at']), row(['---', '---', '---', '---', '---', '---']),
    ...boarded.map((b, i) => row([i + 1, b.kind ?? 'change', `\`${b.id}\``, `#${b.number}`, `\`${b.head}\``, b.at ?? '2026-11-23T10:00:00Z'])), '',
  ];
  if (left.length) {
    out.push('## Left', '', row(['Kind', 'Change', 'Pull request', 'Head', 'Why', 'Detail']), row(['---', '---', '---', '---', '---', '---']),
      ...left.map((l) => row([l.kind ?? 'change', `\`${l.id}\``, `#${l.number}`, `\`${l.head}\``, l.why, l.detail ?? (l.why === 'red' ? `Failure of \`${l.id}\`, below` : '`x`')])), '');
  }
  if (runs.length) out.push('## Runs', '', row(['Run', 'Changes', 'Head', 'Result']), row(['---', '---', '---', '---']), ...runs.map((r, i) => row([i + 1, r.changes, `\`${r.head}\``, r.result])), '');
  for (const [id, text] of Object.entries(failures)) out.push(`## Failure of \`${id}\``, '', '```text', text, '```', '');
  return out.join('\n');
}

// A commit made at `at` (an ISO time) for the order of boarding, which reads the committer time of the newest review commit.
export function commitAt(wt, message, at = null) {
  if (!at) return commitAll(wt, message);
  git(wt, 'add', '-A');
  execGit(['-C', wt, 'commit', '-q', '--allow-empty', '-m', message], { encoding: 'utf8', env: { ...GIT_ENV, GIT_COMMITTER_DATE: at, GIT_AUTHOR_DATE: at }, stdio: ['ignore', 'pipe', 'pipe'] });
  return git(wt, 'rev-parse', 'HEAD');
}

export function prove(wt, id, gates = [], at = null, { staged = false } = {}) {
  const sha = git(wt, 'rev-parse', 'HEAD');
  const stage = (name, text) => (staged ? `${stageHead(name, sha)}${text}` : text);
  const gateTable = gates.length ? `\n### Gates\n| gate | command | result |\n|---|---|---|\n${gates.map((g) => `| 1.2 | \`${g}\` | pass: green |`).join('\n')}\n` : '';
  put(wt, {
    [`openspec/changes/${id}/evidence.md`]: stage('evidence', `Commit: ${sha}\n\n# Evidence\n\n### Acceptance\n| AC | proof | result |\n|---|---|---|\n| AC-1 | proof | pass: t |\n${gateTable}`),
    ...(staged ? { [`openspec/changes/${id}/review.md`]: stage('review', 'Consensus: PASS (round 1/2)\n\n# Review\n') } : {}),
    ...Object.fromEntries(REVIEWS.map((r) => [`openspec/changes/${id}/reviews/${r}.md`, `Verdict: approved\nCommit: ${sha}\n\n# Review\n`])),
  });
  return commitAt(wt, `evidence and reviews of ${id}`, at);
}

// A project on the simulated GitHub: `p.t` is roundRepo's fixture (bare origin, main checkout), `p.sim` the fake gh.
export function project({ model = 'trunk-auto', train = SUITE, roadmap = '# Roadmap\n', files = {}, config = null } = {}) {
  const t = roundRepo({ roadmap, config: config ?? projectConfig(model, train), files: { ...WORKFLOW, ...files } });
  const sim = simGitHub({ origin: t.originDir });
  const env = { ...process.env, ...sim.env, ...SET };
  const p = { t, sim, env, changes: {}, archives: {}, scratch: tmpFolder('devkit-train-scratch-') };
  p.state = (id) => deliver.collectState(p.changes[id].wt, id, { env });
  p.next = (id) => deliver.nextStep(p.state(id));
  return p;
}

export const DEFAULT_TASKS = '# Tasks\n\n## 1. Phase\n\n- [x] 1.1 code\n';

// A change with its work, evidence and reviews at its head, pushed, with an open pull request and green checks.
// `staged` writes every stage file of the devkit-lite flow with its header (the change has passed every stage up to its delivery), for a drive that must reach the retro.
export function addChange(p, id, { tasks = DEFAULT_TASKS, gates = [], pr = true, files = {}, at = null, branch = id, staged = false } = {}) {
  const wt = p.t.addWt(id, { branch });
  put(wt, {
    [`openspec/changes/${id}/.openspec.yaml`]: 'schema: devkit-lite\n',
    [`openspec/changes/${id}/proposal.md`]: PROPOSAL,
    [`openspec/changes/${id}/tasks.md`]: tasks,
    [`src/${id}.txt`]: `${id}\n`,
    ...(staged ? { [`openspec/changes/${id}/requirements.md`]: `${stageHead('requirements', 'none')}# Requirements\n`, [`openspec/changes/${id}/specs/s/spec.md`]: `${stageHead('specs', 'none')}# Spec\n`, [`openspec/changes/${id}/tasks.md`]: `${stageHead('tasks', 'none')}${tasks}` } : {}),
    ...files,
  });
  commitAll(wt, `code of ${id}`);
  prove(wt, id, gates, at, { staged });
  git(wt, 'push', '-q', 'origin', branch);
  const entry = { wt, number: null, branch };
  if (pr) {
    entry.number = p.sim.create({ base: 'main', head: branch, body: bodyOf(id) });
    p.sim.setChecks(entry.number, GREEN);
  }
  p.changes[id] = entry;
  return entry;
}

// The pull request head of a change: what a train record lists as its head.
export const headOf = (p, id) => git(p.changes[id].wt, 'rev-parse', 'HEAD');

// A train: the branch train/<n> on origin holding its record, and its pull request. `merged` and `closed` end the pull request.
export function launchTrain(p, n, record, { merged = false, closed = false } = {}) {
  const dir = tmpFolder('devkit-train-wt-');
  const wt = join(dir, 'w');
  git(p.t.main, 'worktree', 'add', '-q', '-b', `train/${n}`, wt, 'origin/main');
  put(wt, { [`openspec/trains/${n}.md`]: recordText({ n, ...record }) });
  const head = commitAll(wt, `chore(train): record train ${n}`);
  git(wt, 'push', '-q', 'origin', `train/${n}`);
  git(p.t.main, 'worktree', 'remove', '--force', wt);
  const number = p.sim.create({ base: 'main', head: `train/${n}`, body: '' });
  if (merged) p.sim.merge(number);
  else if (closed) p.sim.close(number);
  return { number, head, n };
}
export const boardedOf = (p, id, kind = 'change') => ({ kind, id, number: p.changes[id].number, head: headOf(p, id) });
export const SPEC = 'openspec/specs/change-coordination/spec.md';

// The departure script is imported on the side so that, before it exists, each test of this phase fails on its own call
// and the tests of the earlier phases still run.
export const train = await import('./train-loop.mjs').catch(() => ({}));

export const IDENT = Object.fromEntries(Object.entries(GIT_ENV).filter(([k]) => k.startsWith('GIT_')));
// The env of a departure: the simulated GitHub on PATH, a git identity, and a TMPDIR of the project's own scratch folder.
// Runs the command of a session action the way the session does, in the main checkout, against the simulated GitHub.
// A `git` command goes through the seam, a `node` one through the wrapper that carries the fake, any other as it did.
export const perform = (p, action) => {
  const [program, ...args] = action.detail.command;
  const options = { cwd: p.t.main, env: depEnv(p), encoding: 'utf8' };
  if (program === 'git') return spawnGit(args, options);
  if (program === 'node' || program === process.execPath) return spawnNodeSync(program, args, options);
  return spawnSync(program, args, options);
};
export const depEnv = (p) => ({ ...p.env, ...IDENT, TMPDIR: p.scratch });
export const departIn = (p, opts = {}) => train.depart(p.t.main, { env: depEnv(p), tmp: p.scratch, lang: 'en', ...opts });
export const nextIn = (p, opts = {}) => train.next(p.t.main, { env: depEnv(p), tmp: p.scratch, lang: 'en', ...opts });

export const roadmapOfIds = (...ids) => `# Roadmap\n\n## Round 1\n${ids.map((i) => `- [ ] ${i}`).join('\n')}\n`;
export const RELEASE_BASE = {
  'plugins/a/.claude-plugin/plugin.json': pluginJson('a', '0.6.0'),
  'plugins/b/.claude-plugin/plugin.json': pluginJson('b', '0.5.0'),
  '.claude-plugin/marketplace.json': marketplace('0.6.0', { a: '0.6.0', b: '0.5.0' }),
  'CHANGELOG.md': CL(entry('0.6.0', 'first')),
};
// A change's release bump: devkit pack `a` to `version`, with its CHANGELOG entry.
export const bumpFiles = (version, title) => ({
  'plugins/a/.claude-plugin/plugin.json': pluginJson('a', version),
  '.claude-plugin/marketplace.json': marketplace(version, { a: version, b: '0.5.0' }),
  'CHANGELOG.md': CL(entry(version, title), entry('0.6.0', 'first')),
});
export const RETRO = '# Retro: x\n\n## Proposed updates\n\nNone.\n';
export const gitOf = (p, ...args) => git(p.t.main, ...args);
export const showOn = (p, rev, path) => git(p.t.main, 'show', `${rev}:${path}`);

// The archive of change `id`: the change merged by the simulated GitHub, its folder moved and the roadmap ticked on
// `branch` (chore/archive-<id> unless the option names archive-<id>), pushed, with an open pull request and green checks. Its head commit is made at `at`; `files` are
// written on the archive branch with the move and the tick (a canonical spec the archive syncs, for one), and `changeFiles` are
// files of the change's own folder (the spec delta that makes that canonical spec the archive's own).
export function addArchive(p, id, { at = null, retro = RETRO, files = {}, changeFiles = {}, branch = `chore/archive-${id}` } = {}) {
  const own = addChange(p, id, { files: { [`openspec/changes/${id}/retro.md`]: retro, ...changeFiles } });
  p.sim.merge(own.number);
  git(p.t.main, 'fetch', '-q', 'origin');
  const wt = p.t.addWt(`archive-${id}`, { branch, from: 'origin/main' });
  mkdirSync(join(wt, 'openspec', 'changes', 'archive'), { recursive: true });
  git(wt, 'mv', `openspec/changes/${id}`, `openspec/changes/archive/2026-11-23-${id}`);
  put(wt, { 'openspec/roadmap.md': readFileSync(join(wt, 'openspec', 'roadmap.md'), 'utf8').replace(`- [ ] ${id}`, `- [x] ${id}`), ...files });
  commitAt(wt, `archive ${id}`, at);
  git(wt, 'push', '-q', 'origin', branch);
  const number = p.sim.create({ base: 'main', head: branch, body: `Archive ${id}.\n` });
  p.sim.setChecks(number, GREEN);
  p.archives[id] = { wt, number };
  return p.archives[id];
}

// A suite command that leaves a version 1 report in DEVKIT_TRAIN_REPORT_DIR (train-failure-record D-14): a shell script outside the project,
// so that a large report or TAP file stays out of the record's Suite line. A run is red when the shell test `fail` holds, unless its number
// (counted in `counter`) is in `passRuns`. A red run prints `the suite is red` and reports `tests` ([{ file, name, error }], `{run}` in a name
// or an error being the run's number) and `taps` ([{ file, text }]); a green run writes the empty report.
export function reportingSuite({ fail, tests = [], taps = [], counter = null, passRuns = [] }) {
  const folder = tmpFolder('devkit-train-suite-');
  const quoted = (text) => `'${String(text).replaceAll("'", `'\\''`)}'`;
  const write = (text, name, filter = '') => `  printf '%s' ${quoted(text)}${filter} > "$DEVKIT_TRAIN_REPORT_DIR/${name}"`;
  const report = (failed, kept) => JSON.stringify({ version: 1, tests: failed, taps: kept.map((t, i) => ({ file: t.file, path: `${i}.tap` })) });
  const runs = counter ?? join(folder, 'runs.txt');
  const script = join(folder, 'suite.sh');
  writeFileSync(script, [
    `: "\${DEVKIT_TRAIN_REPORT_DIR:=${folder}}"`, // run by hand, with no departure, it writes into its own folder
    `echo run >> ${quoted(runs)}`,
    `n=$(($(wc -l < ${quoted(runs)})))`,
    'red=no',
    `if ${fail}; then red=yes; fi`,
    `case " ${passRuns.join(' ')} " in *" $n "*) red=no ;; esac`,
    'if [ "$red" = yes ]; then',
    ...taps.map((t, i) => write(t.text, `${i}.tap`)),
    write(report(tests, taps), 'report.json', ' | sed "s/{run}/$n/g"'),
    "  echo 'the suite is red'",
    '  exit 1',
    'fi',
    write(report([], []), 'report.json'),
    'exit 0',
    '',
  ].join('\n'));
  return `sh ${script}`;
}

export const SUITE_COUNTER = () => join(tmpFolder('devkit-train-count-'), 'runs.txt');
export const countRuns = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).length : 0);
export const recordOn = (p, rev, n) => deliver.parseTrainRecord(showOn(p, rev, `openspec/trains/${n}.md`));
export const noScratch = (p) => {
  assert.deepEqual(readdirSync(p.scratch), [], 'every scratch worktree and folder of the departure is removed');
  assert.deepEqual(git(p.t.main, 'worktree', 'list', '--porcelain').split('\n').filter((l) => l.startsWith('worktree ') && l.includes(p.scratch)), [], 'no scratch worktree stays registered');
};

// A train on origin with its record (cut from origin/main, ranAt the base) and its pull request: launchTrain of phase 2.
export const liveTrain = (p, n = 4, record = {}, ending = {}) => launchTrain(p, n, { boarded: [boardedOf(p, 'alpha')], ranAt: p.t.originSha(), baseSha: p.t.originSha(), ...record }, ending);
export const trainLoopFile = join(dirname(fileURLToPath(import.meta.url)), 'train-loop.mjs');
export const endOf = (r) => [r.code, r.action.kind, r.action.end.state, r.action.end.why];

// ---------------------------------------------------------------- devkit-reviews on a train

export const reviewsCli = join(dirname(fileURLToPath(import.meta.url)), 'deliver-check.mjs');
// `deliver-check.mjs --ci` as a pull-request run on CI starts it, in `cwd`, with a TMPDIR of the test's own: a scratch
// worktree the check makes must be gone when it returns, in the folder and in the repository's list.
export function ciIn(cwd, { head, base = 'main', json = false, cli = reviewsCli, env = {} } = {}) {
  const tmp = tmpFolder('devkit-train-ci-tmp-');
  const r = spawnNodeSync(process.execPath, [cli, '--ci', ...(json ? ['--json'] : [])], { cwd, encoding: 'utf8', env: { ...GIT_ENV, TMPDIR: tmp, GITHUB_HEAD_REF: head, GITHUB_BASE_REF: base, ...env } });
  assert.deepEqual(readdirSync(tmp), [], 'the check removes every scratch worktree it makes');
  assert.deepEqual(git(cwd, 'worktree', 'list', '--porcelain').split('\n').filter((l) => l.startsWith('worktree ') && l.includes(tmp)), [], 'no scratch worktree stays registered');
  return { code: r.status, out: r.stdout, err: r.stderr, json: () => JSON.parse(r.stdout) };
}

// ---- moved from delivery-train.test.mjs by fast-suite D-6 (what more than one of its parts uses)

export const lockOf = (p) => join(gitOf(p, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'devkit', 'train.lock');
export function holdLock(p, hoursAgo) {
  const file = lockOf(p);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${process.pid}\n`);
  const when = new Date(Date.now() - hoursAgo * 3_600_000);
  utimesSync(file, when, when);
  return file;
}

// A real train of `alpha` and `beta`: the departure, the push and the pull request of the session steps, green checks; `number` is
// the train's pull request. Nothing has merged yet. `roadmap` is the project's roadmap text (project's own default when not given); `staged` gives each change every stage file of its flow.
export function bothOnTrain(model = 'trunk-auto', { roadmap, staged = false } = {}) {
  const p = project({ model, train: 'true', ...(roadmap === undefined ? {} : { roadmap }) });
  addChange(p, 'alpha', { staged });
  addChange(p, 'beta', { staged });
  const r = departIn(p);
  assert.equal(r.code, 0, JSON.stringify(r.out));
  for (const step of ['push-train', 'open-train-pr']) {
    const action = nextIn(p).action;
    assert.equal(action.step, step);
    assert.equal(perform(p, action).status, 0, step);
  }
  const number = p.sim.prs().find((pr) => pr.head === `train/${r.out.n}`).number;
  p.sim.setChecks(number, GREEN);
  return { p, number, n: r.out.n };
}

// The train's pull request merges with its merge commit; GitHub marks `alpha`'s pull request merged and leaves `beta`'s open. The
// stub reads a pull request's files when it merges it, so the ones GitHub marks merged go first and the train's merge is the newest.
export function mergeTrain({ p, number }, { markMerged = ['alpha'] } = {}) {
  for (const id of markMerged) p.sim.merge(p.changes[id].number);
  p.sim.merge(number);
  git(p.t.main, 'fetch', '-q', 'origin');
  for (const c of Object.values(p.changes)) git(c.wt, 'fetch', '-q', 'origin');
  return p.sim.pr(number).mergeCommit;
}

// Helpers that the tests of more than one part of a split file use (delivery-train-test-split); the bodies are the ones the file had.
const here = dirname(fileURLToPath(import.meta.url));

export const X_TEST = 'plugins/x/hooks/x.test.mjs';
export const X_FLAT = 'plugins.x.hooks.x.test.mjs';
export const CLASH = { file: X_TEST, name: 'beta clash', error: 'AssertionError: clash\n    at x' };
export const BASE_BREAKS = { 'src/base-broke.txt': 'broke\n' };
// Red with `beta` on the train, and on a base that broke until it is fixed; the report names `tests` and keeps one TAP file.
export const updateSuite = (tests = [CLASH]) => reportingSuite({ fail: 'test -e src/beta.txt || { test -e src/base-broke.txt && ! test -e src/base-fixed.txt; }', tests, taps: [{ file: X_TEST, text: 'TAP version 13\nnot ok 1 - clash\n' }] });
export const lastCommit = (p) => gitOf(p, 'diff-tree', '--no-commit-id', '--name-only', '-r', 'train/1').split('\n').sort();
// A departure of `ids` in that order with `red` left red (`beta`), its train pushed and on a pull request.
export function openTrain(ids, { suite = updateSuite(), leave = [], red = ['beta'], files } = {}) {
  const p = project({ train: suite, files });
  ids.forEach((id, i) => addChange(p, id, { at: `2026-11-23T10:${i}0:00Z` }));
  const r = departIn(p, { leave: leave.map((id) => ({ number: p.changes[id].number, why: 'not today' })) });
  assert.equal(r.code, 0, JSON.stringify(r.out));
  assert.deepEqual(r.out.left.map((l) => l.id), [...leave, ...red]);
  assert.equal(perform(p, nextIn(p).action).status, 0); // push
  assert.equal(perform(p, nextIn(p).action).status, 0); // open the pull request
  return { p, number: p.sim.prs().find((pr) => pr.head === 'train/1').number, runs: r.out.runs };
}
// The base moves by `files` and the train, now behind, is brought up to date.
export function updateWith({ p, number }, files) {
  p.t.commitOrigin(files, 'an unboarded change merged');
  p.sim.setPr(number, { mergeStateStatus: 'BEHIND' });
  return departIn(p, { update: true });
}
export const repoFile = (...parts) => readFileSync(join(here, '..', '..', '..', ...parts), 'utf8');
export const sliceOf = (text, from, to) => text.slice(text.indexOf(from), to ? text.indexOf(to, text.indexOf(from) + from.length) : undefined);
export const entryOf = (p, e) => {
  const x = typeof e === 'string' ? { id: e } : e;
  const kind = x.kind ?? 'change';
  const own = kind === 'archive' ? p.archives[x.id] : p.changes[x.id];
  return { kind, id: x.id, number: own.number, head: x.head ?? git(own.wt, 'rev-parse', 'HEAD') };
};
// A train built by hand, the way the departure builds one: cut from origin/main, one merge commit per entry, then the record
// (committed, so the head the suite "ran at" is the last join). `record` overrides what the record says; `branch` names the
// branch (a train's by default).
export function handTrain(p, n, ids, { branch = `train/${n}`, record = {}, writeRecord = true } = {}) {
  const wt = join(tmpFolder('devkit-train-hand-'), 'w');
  git(p.t.main, 'worktree', 'add', '-q', '-b', branch, wt, 'origin/main');
  const boarded = ids.map((e) => entryOf(p, e));
  for (const b of boarded) git(wt, 'merge', '--no-ff', '-q', '-m', `chore(train): join ${b.id}`, b.head);
  const ranAt = git(wt, 'rev-parse', 'HEAD');
  if (writeRecord) {
    put(wt, { [`openspec/trains/${n}.md`]: recordText({ n, baseSha: git(wt, 'rev-parse', 'origin/main'), ranAt, boarded, ...record }) });
    commitAll(wt, `chore(train): record train ${n}`);
  }
  return { wt, boarded, ranAt, branch };
}
export const ciOf = (t, opts = {}) => ciIn(t.wt, { head: t.branch, ...opts });
export const trainLines = (r) => r.out.split('\n');
// ---------------------------------------------------------------- departure scenarios
export const trainWorktree = (p, n) => join(p.t.main, '.claude', 'worktrees', `train-${n}`);
export const heads = (p, ...ids) => ids.map((id) => git(p.t.main, 'rev-parse', `origin/${id}`));
// the text of one `## <name>` section of a record, up to the next `## ` heading
export const sectionOf = (text, head) => { const from = text.indexOf(head); const next = text.indexOf('\n## ', from + head.length); return text.slice(from, next === -1 ? undefined : next); };
export const CONFLICT_BASE = { 'plugins/x/hooks/a.mjs': 'line 1\nline 2\nline 3\n', ...RELEASE_BASE };
// A commit on origin/main that writes `text` into the file of CONFLICT_BASE.
export function mainEdits(p, text) {
  const wt = join(tmpFolder('devkit-train-main-'), 'w');
  git(p.t.main, 'worktree', 'add', '-q', '--detach', wt, 'origin/main');
  put(wt, { 'plugins/x/hooks/a.mjs': text });
  commitAll(wt, 'main edits the same line');
  git(wt, 'push', '-q', 'origin', 'HEAD:main');
  git(p.t.main, 'worktree', 'remove', '--force', wt);
}
export const taken = (p, id, why) => ({ number: p.changes[id].number, why });
export const refsOf = (p) => gitOf(p, 'for-each-ref', '--format=%(refname) %(objectname)', 'refs/heads');
export const recordFolder = (p) => join(gitOf(p, 'rev-parse', '--path-format=absolute', '--git-common-dir'), 'devkit-trains');
