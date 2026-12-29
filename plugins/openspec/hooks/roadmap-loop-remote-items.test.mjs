// node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs --test-name-pattern="^remote-items"
// item-sessions-other-machines (design D-1 to D-11 and D-13 to D-19, tests T-1 to T-70 and the three of `proof/notes-phase-2.md`: 73 tests): the typed run starts the waiting session of an item that a listed machine holds, on that
// machine, through the app's SSH connection; the probe's two verbs (`item-facts`, `item-order`) read and write that machine's run file; the run file records the machine of a remote item.
// No test runs `ssh`, starts a session or sends a message: the other machine is this machine, reached through the fixture `localSsh` (its pack installed by a fixture file), and the host of the
// setting is `far`. Every fixture builds its folders in the test's temporary folder. Each test states its invariant, its layer and its suite in its comment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, realpathSync, unlinkSync, chmodSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { join, basename, dirname } from 'node:path';
import { tmpFolder } from './test-tmp.mjs';
import { cleanEnvLoop as cleanEnv, cmd, doRun, jsonOf, putRun, projectWith, roadmapText, addOpen, FLAGS, git, commitAll } from './test-fixtures.mjs';
import { ITEM, MARKER, HERE } from './roadmap-loop-fixtures.mjs';
import { remoteProject, silentSsh, localSsh, placedOn } from './roadmap-loop-upfront-fixtures.mjs';
import { fakeGitFile, spawnNodeSync } from '../../../scripts/git-fake.mjs';
import { useGit, spawnGit, execGit, conductedOf } from './guard.mjs';
import { openChange, render, MESSAGES, thisMachine, sessionTitleOf, TITLE_MARK, HOOKS_DIR } from './change-loop.mjs';
import { emptyRun, readRun, runFilePath } from './run-file.mjs';
import * as RUN_FILE from './run-file.mjs';
import * as LOOP from './roadmap-loop.mjs';

fakeGitFile();

// The names this change adds are read through the module namespaces above, so a missing one fails its own test with a TypeError and not the file's whole link.
const PACK = JSON.parse(readFileSync(join(HERE, '..', '.claude-plugin', 'plugin.json'), 'utf8')).version;
const FAR = 'far';
const NEAR = 'near';
const entryAt = (folder, places = 2) => ({ host: FAR, folder, places });
const machinesAt = (folder, places = 2) => JSON.stringify([entryAt(folder, places)]);
const machinesUnlisted = JSON.stringify([{ host: NEAR, folder: '/srv/near', places: 1 }]);
const ago = (ms) => new Date(Date.now() - ms).toISOString();
// The nine keys of the input `start-session` is given for an item that is local: the remote input is these, then `target`, `host` and `cwd` (design D-3).
const LOCAL_KEYS = ['initiation', 'title', 'name', 'prompt', 'background', 'context', 'use_worktree', 'model', 'wake_when_done'];

const fileOf = (root) => readRun(runFilePath(root));
const rawOf = (root) => (existsSync(runFilePath(root)) ? readFileSync(runFilePath(root), 'utf8') : null);
const startsOf = (r) => jsonOf(r.stdout).actions.filter((a) => a.kind === 'start-session');
const probeVerbs = (calls) => calls.map((c) => c.argv[3]);
// An ssh that answers nothing and records the verb of each call: a run that must ask no machine leaves `calls` empty.
const spyOf = (calls = []) => (host, argv) => { calls.push({ host, argv }); return silentSsh(); };
// The ssh of a machine whose pack lives in `hooks`, not where this machine's pack does: the answer of `item-facts` names that folder.
const reporting = (inner, hooks) => (host, argv, options) => {
  const r = inner(host, argv, options);
  if (argv[3] !== 'item-facts' || r.status !== 0) return r;
  const data = JSON.parse(r.stdout);
  return { ...r, stdout: `${JSON.stringify({ ...data, pack: { ...data.pack, hooks } })}\n` };
};
// A project with a claim on `origin` for each id of `claims` (the other machine's clone is `t.other`), and the run typed on it.
const projectOf = (lines, claims) => remoteProject(lines, claims);
const runOn = (t, { word = '', ssh, machines = machinesAt(t.other), extra = [], lang = 'en' } = {}) => cmd(t.main, ['run', '--lang', lang, '--load-limit', '80', '--session', 'S1', '--machines', machines, ...extra], { stdin: word, ssh });
const packSsh = (calls = []) => localSsh(calls, { version: PACK });
// A call of `verb` whose answer is lost: the real verb runs on the other clone (unless it does not arrive) and the `ssh` then fails. Every other verb answers as `inner` does.
const RESET = 'ssh: connection reset by peer';
const lost = (inner, verb, { arrives = true } = {}) => (host, argv, options) => {
  if (argv[3] !== verb) return inner(host, argv, options);
  if (arrives) inner(host, argv, options);
  return { status: 255, stdout: '', stderr: `${RESET}\n` };
};
// A folder with no project in it: the loop there answers with its own error.
const emptyFolder = () => realpathSync(tmpFolder('devkit-remote-items-empty-'));

// ---------------------------------------------------------------- D-1: the place of an item

const MACHINES = [{ host: FAR, folder: '/srv/far', places: 2 }];
const never = () => { throw new Error('the claim on origin was asked'); };
const runWith = (patch = {}) => ({ ...emptyRun(), ...patch });
const placeOf = (run, id, over = {}) => LOOP.itemPlaceOf(run, id, { open: new Set(), machines: MACHINES, here: 'mac', remote: () => ({ kind: 'free' }), ...over });
const REMOTE_RECORD = { host: FAR, folder: '/srv/far', places: 2 };

// Invariant (AC-9): a folder of the change in a checkout of this clone makes the item local, whatever a record says. Layer: `itemPlaceOf` (rule 1). Suite: this file.
test('remote-items AC-1 place: a folder here wins over every record', () => {
  const run = runWith({ items: { e: ITEM({ session: null, remote: REMOTE_RECORD }) }, placed: { e: { machine: FAR, at: null } } });
  assert.deepEqual(placeOf(run, 'e', { open: new Set(['e']), remote: never }), { kind: 'here' });
  // The negative: the same records with no folder here name the listed machine.
  assert.equal(placeOf(run, 'e', { open: new Set() }).kind, 'remote');
});

// Invariant (AC-1): the run's own record, a placed record and a claim that name a listed host each make the item remote, with the listed entry. Layer: `itemPlaceOf` (rules 2, 3, 4). Suite: this file.
test('remote-items AC-1 place: the run\'s own record, a placed record and a claim naming a listed host are remote', () => {
  const byRecord = runWith({ items: { e: ITEM({ session: null, remote: REMOTE_RECORD }) } });
  assert.deepEqual(placeOf(byRecord, 'e', { remote: never }), { kind: 'remote', entry: MACHINES[0] }, 'rule 2: the run file\'s own record');
  const byPlaced = runWith({ placed: { e: { machine: FAR, at: null } } });
  assert.deepEqual(placeOf(byPlaced, 'e', { remote: never }), { kind: 'remote', entry: MACHINES[0] }, 'rule 3: a placed record');
  assert.deepEqual(placeOf(runWith(), 'e', { remote: () => ({ kind: 'elsewhere', machine: FAR }) }), { kind: 'remote', entry: MACHINES[0] }, 'rule 4: a claim on origin');
  assert.deepEqual(placeOf(runWith(), 'e', { remote: () => ({ kind: 'take' }) }), { kind: 'here' }, 'a claim that is ours or free is rule 5');
});

// Invariant (AC-2): a record or a claim that names a host the setting does not list gives `machine-unlisted` with that host; a placed record of this machine's own name is not remote. Layer: `itemPlaceOf` (rules 2, 3, 4). Suite: this file.
test('remote-items AC-2 place: a record, a placed record or a claim naming an unlisted host is machine-unlisted', () => {
  const unlisted = { kind: 'none', why: 'machine-unlisted', machine: NEAR };
  const byRecord = runWith({ items: { e: ITEM({ session: null, remote: { ...REMOTE_RECORD, host: NEAR } }) } });
  assert.deepEqual(placeOf(byRecord, 'e', { remote: never }), unlisted, 'rule 2');
  assert.deepEqual(placeOf(runWith({ placed: { e: { machine: NEAR, at: null } } }), 'e', { remote: never }), unlisted, 'rule 3');
  assert.deepEqual(placeOf(runWith(), 'e', { remote: () => ({ kind: 'elsewhere', machine: NEAR }) }), unlisted, 'rule 4');
  assert.deepEqual(placeOf(runWith({ placed: { e: { machine: 'mac', at: null } } }), 'e'), { kind: 'here' }, 'a placed record naming this machine is no other machine');
});

// Invariant (AC-2): a claim that names no machine gives `machine-unnamed`, with no machine in the answer. Layer: `itemPlaceOf` (rule 4). Suite: this file.
test('remote-items AC-2 place: a claim that names no machine is machine-unnamed', () => {
  assert.deepEqual(placeOf(runWith(), 'e', { remote: () => ({ kind: 'elsewhere', machine: null }) }), { kind: 'none', why: 'machine-unnamed' });
  assert.deepEqual(placeOf(runWith(), 'e', { machines: [], remote: () => ({ kind: 'elsewhere', machine: null }) }), { kind: 'none', why: 'machine-unnamed' }, 'with no machines listed too');
});

// Invariant (AC-9): with the `machines` setting unset every record and claim reads as an unlisted machine and nothing is asked over SSH. Layer: `runCmd` over `itemPlaceOf`. Suite: this file.
test('remote-items AC-9 place: with no machines setting nothing is asked over SSH', () => {
  const calls = [];
  const unlisted = [{ change: 'ee', why: 'machine-unlisted' }];
  // The run file's own record (rule 2).
  const byRecord = projectWith(roadmapText('[ ] ee'));
  putRun(byRecord, { queue: ['ee'], items: { ee: ITEM({ session: null, remote: REMOTE_RECORD }) } });
  assert.deepEqual(jsonOf(doRun(byRecord, '', { ssh: spyOf(calls) }).stdout).noSession, unlisted, 'a run file record');
  // A placed record (rule 3).
  const byPlaced = projectWith(roadmapText('[ ] ee'));
  putRun(byPlaced, { placed: { ee: { machine: FAR, at: ago(5 * 60_000) } } });
  assert.deepEqual(jsonOf(doRun(byPlaced, '', { ssh: spyOf(calls) }).stdout).noSession, unlisted, 'a placed record');
  // A claim on origin (rule 4).
  const byClaim = projectOf(['[ ] ee'], { ee: FAR });
  assert.deepEqual(jsonOf(cmd(byClaim.main, ['run', ...FLAGS, '--session', 'S1'], { ssh: spyOf(calls) }).stdout).noSession, unlisted, 'a claim');
  assert.deepEqual(calls, [], 'no call to any machine');
});

// ---------------------------------------------------------------- D-2, D-3: the typed run starts the session on the listed machine

const REMOTE_INPUT_KEYS = [...LOCAL_KEYS, 'target', 'host', 'cwd'];

// Invariant (AC-1): an item whose claim names a listed host gets a start with `target: ssh`, that host and that machine's clone, stays out of `noSession`, and its record keeps the machine. Layer: `runCmd`, `startInputOf`. Suite: this file.
test('remote-items AC-1 run: a listed claim gives a start with target ssh, host and cwd, and leaves noSession', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const calls = [];
  const r = runOn(t, { ssh: packSsh(calls) });
  assert.equal(r.code, 0, r.stdout);
  const out = jsonOf(r.stdout);
  assert.deepEqual(out.noSession, []);
  const [s] = startsOf(r);
  assert.equal(s.change, 'ee');
  assert.deepEqual(Object.keys(s.input), REMOTE_INPUT_KEYS);
  assert.deepEqual([s.input.target, s.input.host, s.input.cwd], ['ssh', FAR, t.other]);
  assert.equal(s.input.use_worktree, false, 'the session makes its own worktree by its own open');
  const item = fileOf(t.main).items.ee;
  assert.deepEqual({ ...item, marker: 'm', at: 'x' }, { session: null, marker: 'm', at: 'x', refused: null, lost: null, remote: entryAt(t.other) });
  assert.match(item.marker, /^[0-9a-f]{16}$/);
  assert.deepEqual(calls.map((c) => [c.host, c.argv.slice(0, 4)]), [[FAR, ['node', '--input-type=module', '-', 'item-facts']]], 'the machine is asked once, for its facts');
});

// Invariant (AC-9): a local item beside a remote one gets today's input and entry, with no `target`, `host` or `cwd`, and its prompt has no `--remote`. Layer: `runCmd`, `startInputOf`. Suite: this file.
test('remote-items AC-9 run: a local item beside a remote one has today\'s input, no target, host or cwd', () => {
  const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
  const r = runOn(t, { ssh: packSsh() });
  assert.equal(r.code, 0, r.stdout);
  const starts = startsOf(r);
  assert.deepEqual(starts.map((s) => s.change), ['ee', 'll']);
  const local = starts.find((s) => s.change === 'll');
  assert.deepEqual(Object.keys(local.input), LOCAL_KEYS);
  assert.equal(local.input.title, sessionTitleOf({ mark: TITLE_MARK.waiting, machine: thisMachine(), stage: 'open', id: 'll', lang: 'en' }));
  assert.ok(local.input.prompt.includes(`node "${HOOKS_DIR}/roadmap-loop.mjs" item-turn `), local.input.prompt);
  assert.ok(!local.input.prompt.includes('--remote'), local.input.prompt);
  const run = fileOf(t.main);
  assert.deepEqual({ ...run.items.ll, marker: 'm', at: 'x' }, { session: null, marker: 'm', at: 'x', refused: null, lost: null });
  assert.equal(Object.hasOwn(run.items.ll, 'remote'), false);
  assert.equal(Object.hasOwn(run.items.ee, 'remote'), true);
});

// A git runner that refuses the fetch of one branch of `origin` (remoteVerdict's own `+refs/heads/<id>:...` refspec) and passes every other call to the runner in place: the claim of that branch cannot be refreshed.
const withoutFetchOf = (fn) => {
  const key = Symbol.for('devkit.git-runner');
  const before = globalThis[key];
  const refused = (args) => args.some((a) => typeof a === 'string' && a.startsWith('+refs/heads/'));
  // The call the runner in place would have served, made through the seam with that runner put back for its length.
  const through = (call) => { const mine = globalThis[key]; globalThis[key] = before; try { return call(); } finally { globalThis[key] = mine; } };
  const restore = useGit({
    spawnSync: (args, options) => (refused(args) ? { status: 128, stdout: '', stderr: 'fatal: unable to access origin', error: undefined } : through(() => spawnGit(args, options))),
    execFileSync: (args, options) => {
      if (refused(args)) throw Object.assign(new Error('fatal: unable to access origin'), { status: 128, stdout: '', stderr: 'fatal: unable to access origin' });
      return through(() => execGit(args, options));
    },
  });
  try { return fn(); } finally { restore(); }
};

// Invariant (AC-2): an item of an unlisted machine and one whose claim cannot be read are listed in `noSession` with their reasons and one line each, nothing is recorded, and no machine is asked. Layer: `runCmd`. Suite: this file.
test('remote-items AC-2 run: an unlisted and an unnamed item are in noSession with their reasons and one line each, nothing recorded, no SSH to the unlisted machine', () => {
  const t = projectOf(['[ ] ee', '[ ] uu'], { ee: FAR });
  // `u` is opened on the other machine after the project's own fetch, and the fetch of its branch fails: its claim is read through GitHub, which is offline, so the claim names no machine.
  openChange(t.other, 'uu', { script: 'devkit', why: 'doubt', request: 'Do u\n', lang: 'en', env: cleanEnv, machine: FAR });
  const calls = [];
  const r = withoutFetchOf(() => runOn(t, { ssh: spyOf(calls), machines: machinesUnlisted }));
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'ee', why: 'machine-unlisted' }, { change: 'uu', why: 'machine-unnamed' }]);
  assert.equal(r.stdout.split(render('en', 'roadmap-no-session-unlisted', { id: 'ee', machine: FAR })).length - 1, 1);
  assert.equal(r.stdout.split(render('en', 'roadmap-no-session-unnamed', { id: 'uu' })).length - 1, 1);
  assert.deepEqual(startsOf(r), []);
  assert.deepEqual(Object.keys(fileOf(t.main).items), [], 'nothing is recorded for them');
  assert.deepEqual(calls, [], 'no call to any machine');
});

// Invariant (AC-4): a machine that does not answer, one with no pack and one with another pack version each give their own reason and line, the item gets no start, and the other items keep theirs. Layer: `runCmd`, `remoteAnswersOf`, `packVerdictOf`. Suite: this file.
test('remote-items AC-4 run: a silent machine, a missing pack and another pack version each give their own reason, and the other items their actions', () => {
  const variants = [
    ['silent', () => silentSsh, 'machine-silent', (id) => render('en', 'roadmap-no-session-silent', { id, machine: FAR, error: 'ssh: connect to host avel port 22: no route to host' })],
    ['pack missing', () => localSsh([], { installed: false }), 'pack-missing', (id) => render('en', 'roadmap-no-session-pack-missing', { id, machine: FAR })],
    ['pack version', () => localSsh([], { version: '9.9.9' }), 'pack-version', (id) => render('en', 'roadmap-no-session-pack-version', { id, machine: FAR, installed: '9.9.9' })],
    ['no pack in the answer', () => reporting(packSsh(), undefined), 'machine-silent', (id) => render('en', 'roadmap-no-session-silent', { id, machine: FAR, error: 'the answer names no pack' })],
    ['machine error', () => packSsh(), 'machine-failed', (id, folder) => render('en', 'roadmap-no-session-failed', { id, machine: FAR, error: `no openspec/ folder found from ${folder}` }), emptyFolder()],
  ];
  for (const [name, sshOf, why, line, folder] of variants) {
    const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
    const r = runOn(t, { ssh: sshOf(), ...(folder ? { machines: machinesAt(folder) } : {}) });
    assert.equal(r.code, 0, `${name}: ${r.stdout}`);
    assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'ee', why }], name);
    assert.equal(r.stdout.split(line('ee', folder)).length - 1, 1, `${name}: one line`);
    assert.deepEqual(startsOf(r).map((s) => s.change), ['ll'], `${name}: the other item keeps its action`);
  }
});

// Invariant (AC-4): the host's refusal of a remote start is recorded with the host's words and no title, as for a local one, and the local item beside it is kept. Layer: `startedCmd`. Suite: this file.
test('remote-items AC-4 started: a refused remote start is recorded with the host\'s words and no title, the local one kept', () => {
  const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
  assert.equal(runOn(t, { ssh: packSsh() }).code, 0);
  const r = cmd(t.main, ['started', '--roadmap', 'default', ...FLAGS], { stdin: JSON.stringify([{ change: 'ee', refused: 'no such connection' }, { change: 'll', session: 'local_l' }]) });
  assert.equal(r.code, 0, r.stdout);
  const run = fileOf(t.main);
  assert.equal(run.items.ee.refused, 'no such connection');
  assert.equal(run.items.ee.session, null);
  assert.deepEqual(run.items.ee.remote, entryAt(t.other), 'the machine stays recorded');
  assert.equal(Object.hasOwn(run.titles, 'ee'), false, 'no title for a session that does not exist');
  assert.equal(run.items.ll.session, 'local_l');
  assert.equal(run.titles.ll.session, 'local_l');
  assert.ok(jsonOf(r.stdout).lines.includes(render('en', 'roadmap-no-session-refused', { id: 'ee', error: 'no such connection' })));
});

// Invariant (AC-5): the prompt of a remote item names the hooks folder the machine's pack reported, never this machine's, and its turn runs `item-turn --remote`. Layer: `itemPromptOf`, `startInputOf`. Suite: this file.
test('remote-items AC-5 run: the remote prompt names the hooks folder the probe reported, never this machine\'s, and runs item-turn --remote', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const r = runOn(t, { ssh: reporting(packSsh(), '/far/pack/hooks') });
  assert.equal(r.code, 0, r.stdout);
  const [s] = startsOf(r);
  const { marker } = fileOf(t.main).items.ee;
  const prompt = s.input.prompt.split('\n');
  assert.equal(prompt.length, 3);
  assert.equal(prompt[0], `devkit-roadmap-item: default ee ${marker}`);
  assert.ok(prompt[2].startsWith('Run: node "/far/pack/hooks/roadmap-loop.mjs" item-turn --roadmap default --change ee --marker '), prompt[2]);
  assert.match(prompt[2], / --remote\b/);
  assert.ok(prompt[2].includes('"An item\'s session" of /far/pack/hooks/../skills/devkit/SKILL.md'), prompt[2]);
  assert.ok(!s.input.prompt.includes(HOOKS_DIR), 'this machine\'s hooks folder is nowhere in it');
});

// Invariant (AC-6): the waiting title of a remote item names its host, in both languages, and `started` records it; a local item's title still names this machine. Layer: `waitingTitleOf`, `startInputOf`, `startedCmd`. Suite: this file.
test('remote-items AC-6 run and started: the waiting title names the listed host in en and pt-BR, and started records it', () => {
  for (const lang of ['en', 'pt-BR']) {
    const titleOf = (machine, id) => sessionTitleOf({ mark: TITLE_MARK.waiting, machine, stage: 'open', id, lang });
    const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
    const r = runOn(t, { ssh: packSsh(), lang });
    assert.equal(r.code, 0, `${lang}: ${r.stdout}`);
    const inputs = Object.fromEntries(startsOf(r).map((s) => [s.change, s.input]));
    assert.equal(inputs.ee.title, titleOf(FAR, 'ee'), lang);
    assert.ok(inputs.ee.title.includes(FAR), lang);
    assert.equal(inputs.ll.title, titleOf(thisMachine(), 'll'), `${lang}: a local item names this machine`);
    const started = cmd(t.main, ['started', '--roadmap', 'default', '--lang', lang, '--load-limit', '80'], { stdin: JSON.stringify([{ change: 'ee', session: 'local_e' }, { change: 'll', session: 'local_l' }]) });
    assert.equal(started.code, 0, started.stdout);
    const run = fileOf(t.main);
    assert.equal(run.titles.ee.title, titleOf(FAR, 'ee'), `${lang}: started records the remote title`);
    assert.equal(run.titles.ll.title, titleOf(thisMachine(), 'll'), lang);
    assert.equal(RUN_FILE.itemMachineOf(run, 'ee'), FAR);
    assert.equal(RUN_FILE.itemMachineOf(run, 'll'), thisMachine());
  }
});

// Invariant (AC-1): two remote items on one host ask that host once, for both ids. Layer: `remoteAnswersOf`. Suite: this file.
test('remote-items AC-1 run: two remote items on one host ask that host once', () => {
  const t = projectOf(['[ ] e1', '[ ] e2'], { e1: FAR, e2: FAR });
  const calls = [];
  const r = runOn(t, { ssh: packSsh(calls) });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(startsOf(r).map((s) => s.change), ['e1', 'e2']);
  assert.deepEqual(probeVerbs(calls), ['item-facts'], 'one call');
  assert.deepEqual(calls[0].argv.slice(4).map(String), [t.other, PACK, 'default', '80', 'e1', 'e2']);
});

// Invariant (AC-2): an item whose recorded host left the setting is dropped from the run and listed `machine-unlisted`: its item, order, wake and title go. Layer: `runCmd`. Suite: this file.
test('remote-items AC-2 run: an item whose recorded host left the setting is dropped and listed machine-unlisted', () => {
  const root = projectWith(roadmapText('[ ] ee', '[ ] ll'));
  putRun(root, {
    queue: ['ee', 'll'], places: 2,
    items: { ee: ITEM({ session: 'local_e', remote: REMOTE_RECORD }), ll: ITEM({ session: 'local_l', marker: 'bbbbbbbbbbbbbbbb' }) },
    orders: { ee: { at: ago(9 * 60_000), session: 'local_e', claimedAt: null } },
    wakes: { ee: { at: ago(8 * 60_000), key: 'k' } },
    titles: { ee: { session: 'local_e', title: 'a title', at: ago(10 * 60_000) } },
  });
  const calls = [];
  const r = doRun(root, '2', { extra: ['--machines', machinesUnlisted, '--live', 'local_e', '--live', 'local_l'], ssh: spyOf(calls) });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'ee', why: 'machine-unlisted' }]);
  assert.equal(r.stdout.split(render('en', 'roadmap-no-session-unlisted', { id: 'ee', machine: FAR })).length - 1, 1);
  const run = fileOf(root);
  for (const key of ['items', 'orders', 'wakes', 'titles']) assert.equal(Object.hasOwn(run[key], 'ee'), false, `${key} no longer holds e`);
  assert.equal(run.items.ll.session, 'local_l', 'the local item beside it is kept');
  assert.deepEqual(calls, [], 'no call to any machine');
});

// Invariant (AC-8): a remote session a `--live` flag names is kept, `--live-unknown` keeps it and says so, neither gives it a new start on its host, and a kept session never turns into `noSession` when its host is silent. Layer: `sessionNeed`, `runCmd`. Suite: this file.
test('remote-items AC-8 run: a remote session --live names is kept, --live-unknown keeps it and says so, and with neither it gets a new start on its host', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const seed = () => putRun(t.main, { queue: ['ee'], places: 1, items: { ee: ITEM({ session: 'local_e', remote: entryAt(t.other) }) } });
  // 1. `--live` names it: kept, and the machine is not asked (a kept session needs no hooks folder).
  seed();
  let calls = [];
  let r = runOn(t, { ssh: packSsh(calls), extra: ['--live', 'local_e'] });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).noSession], [[], []], '--live');
  assert.equal(fileOf(t.main).items.ee.session, 'local_e');
  assert.deepEqual(calls, [], '--live: no call');
  // 2. `--live-unknown`: kept and said once.
  seed();
  calls = [];
  r = runOn(t, { ssh: packSsh(calls), extra: ['--live-unknown'] });
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).noSession], [[], []], '--live-unknown');
  assert.equal(r.stdout.split(render('en', 'roadmap-sessions-kept')).length - 1, 1);
  assert.equal(fileOf(t.main).items.ee.session, 'local_e');
  // 3. Neither: the recorded session counts as closed, and a new start is for its host.
  seed();
  r = runOn(t, { ssh: packSsh() });
  const [s] = startsOf(r);
  assert.deepEqual([s.change, s.input.target, s.input.host, s.input.cwd], ['ee', 'ssh', FAR, t.other], 'neither flag');
  assert.notEqual(fileOf(t.main).items.ee.marker, MARKER);
  assert.equal(fileOf(t.main).items.ee.session, null);
  // 4. Kept, with the machine silent: still kept, out of `noSession`, no start.
  seed();
  r = runOn(t, { ssh: silentSsh, extra: ['--live', 'local_e'] });
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).noSession], [[], []], 'kept with far silent');
  assert.equal(fileOf(t.main).items.ee.session, 'local_e');
});

// ---------------------------------------------------------------- D-6, D-7: the probe's two verbs and the verbs it runs

// The run file at `t.other` in the form a clone holds it. `session: null` is a run file no run was typed on.
const putFar = (t, patch = {}) => putRun(t.other, { session: null, ...patch });
const askFacts = (t, ssh, ids = ['e']) => LOOP.askMachine(entryAt(t.other), 'item-facts', [t.other, PACK, 'default', '80', ...ids], { ssh });
const askOrder = (t, ssh, { marker = MARKER, session = 'local_e', places = '2', id = 'e' } = {}) => LOOP.askMachine(entryAt(t.other), 'item-order', [t.other, PACK, 'default', id, marker, session, places], { ssh });
const farRun = (t) => readRun(runFilePath(t.other));

// Invariant (AC-5): `item-facts` with the pack at this machine's version answers with the hooks folder and version of that pack, one entry per id, and writes nothing. Layer: `machine-probe.mjs`, `itemFactsCmd`. Suite: this file.
test('remote-items AC-5 probe: item-facts with the pack at this version answers with the pack\'s hooks and writes nothing', () => {
  const t = projectOf(['[ ] e'], {});
  putFar(t, { queue: ['e'], items: { e: ITEM({ session: 'local_e' }) }, orders: { e: { at: ago(60_000), session: 'local_e', claimedAt: null } } });
  const before = rawOf(t.other);
  const calls = [];
  const r = askFacts(t, packSsh(calls), ['e', 'zz']);
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.data.version, 1);
  assert.deepEqual(r.data.pack, { hooks: join(HERE, '..', 'hooks'), version: PACK });
  assert.equal(typeof r.data.load, 'number');
  assert.equal(r.data.ran, false);
  assert.equal(r.data.items.e.marker, MARKER);
  assert.deepEqual([r.data.items.zz.marker, r.data.items.zz.wake], [null, null], 'an id the file does not record');
  assert.equal(rawOf(t.other), before, 'the run file is byte for byte as it was');
  assert.deepEqual([calls[0].host, calls[0].argv.slice(0, 4)], [FAR, ['node', '--input-type=module', '-', 'item-facts']]);
});

// Invariant (AC-4): no installation of the pack is `pack-missing` and another version is `pack-version` with the installed one, for both verbs, and neither writes. Layer: `machine-probe.mjs#packFor`. Suite: this file.
test('remote-items AC-4 probe: no pack is pack-missing and another version is pack-version with the installed one, for item-facts and item-order', () => {
  const t = projectOf(['[ ] e'], {});
  const cases = [
    ['item-facts, no pack', askFacts(t, localSsh([], { installed: false })), 'pack-missing', undefined],
    ['item-facts, other version', askFacts(t, localSsh([], { version: '9.9.9' })), 'pack-version', '9.9.9'],
    ['item-order, no pack', askOrder(t, localSsh([], { installed: false })), 'pack-missing', undefined],
    ['item-order, other version', askOrder(t, localSsh([], { version: '9.9.9' })), 'pack-version', '9.9.9'],
  ];
  for (const [name, r, code, installed] of cases) {
    assert.equal(r.ok, false, name);
    assert.equal(r.code, code, name);
    assert.equal(r.installed, installed, name);
    assert.equal(typeof r.error, 'string', name);
  }
  assert.equal(existsSync(runFilePath(t.other)), false, 'an order refused for its pack writes nothing');
  // An installation that records no version is another version, with no `installed`: the run says the probe's own words, never "another version".
  const error = `the devkit-openspec pack installed here is at an unknown version, not at ${PACK}`;
  const unnamed = askFacts(t, localSsh([], { version: null }));
  assert.deepEqual(unnamed, { ok: false, code: 'pack-version', error });
  assert.deepEqual(LOOP.packVerdictOf(unnamed), { ok: false, why: 'machine-failed', params: { error } });
  const said = projectOf(['[ ] ee'], { ee: FAR });
  const r = runOn(said, { ssh: localSsh([], { version: null }), lang: 'pt-BR' });
  assert.equal(r.code, 0, r.stdout);
  assert.ok(r.stdout.includes(render('pt-BR', 'roadmap-no-session-failed', { id: 'ee', machine: FAR, error })), r.stdout);
  assert.ok(!r.stdout.includes('another version'), r.stdout);
});

// Invariant (AC-3): `item-order` writes the queue entry, the item, the order and the places on that machine, and the same marker and session again keeps the order as it is, `claimedAt` included. Layer: `itemOrderCmd`. Suite: this file.
test('remote-items AC-3 item-order: writes the queue, the item, the order and the places, and a repeat keeps claimedAt', () => {
  const t = projectOf(['[ ] e'], {});
  const ssh = packSsh();
  const first = askOrder(t, ssh);
  assert.equal(first.ok, true, JSON.stringify(first));
  assert.equal(first.data.ordered, 'e');
  const run = farRun(t);
  assert.deepEqual(run.queue, ['e']);
  assert.deepEqual({ ...run.items.e, at: 'x' }, { session: 'local_e', marker: MARKER, at: 'x', refused: null, lost: null });
  assert.deepEqual({ ...run.orders.e, at: 'x' }, { at: 'x', session: 'local_e', claimedAt: null });
  assert.equal(run.places, 2, 'the file records no run session, so the places are the machine\'s entry');
  assert.deepEqual(Object.keys(run.items), ['e'], 'no other item');
  // The session took the order up; the same order again changes nothing.
  const taken = ago(30_000);
  LOOP.updateRun(runFilePath(t.other), (cur) => { cur.orders.e.claimedAt = taken; return cur; });
  const kept = farRun(t).orders.e;
  assert.equal(kept.claimedAt, taken);
  const again = askOrder(t, ssh);
  assert.equal(again.ok, true, JSON.stringify(again));
  assert.deepEqual(farRun(t).orders.e, kept, 'the order, its claimedAt included, is as it was');
});

// Invariant (AC-3): a run typed on that machine and not ended refuses the write, through the probe and on the verb itself, and the file is left as it was; an ended run does not refuse. Layer: `itemOrderCmd`. Suite: this file.
test('remote-items AC-3 item-order: a run typed there and not ended refuses the write and leaves the file as it was', () => {
  const t = projectOf(['[ ] e'], {});
  putRun(t.other, { places: 1 }); // `session: S1`, no `ended`: a run typed there
  const before = rawOf(t.other);
  const r = askOrder(t, packSsh());
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.code, 'refused');
  assert.ok(r.error.includes(basename(runFilePath(t.other))), r.error);
  assert.match(r.error, /\/devkit roadmap stop/);
  const direct = cmd(t.other, ['item-order', '--roadmap', 'default', '--change', 'e', '--marker', MARKER, '--session', 'local_e', '--places', '2']);
  assert.equal(direct.code, 3);
  assert.equal(JSON.parse(direct.stdout).refused, 'run-typed-there');
  assert.equal(rawOf(t.other), before, 'the file is byte for byte as it was');
  // The negative: the same file, ended, takes the order.
  putRun(t.other, { places: 1, ended: { why: 'done', at: ago(60_000), task: null } });
  assert.equal(askOrder(t, packSsh()).ok, true);
  const run = farRun(t);
  assert.deepEqual([RUN_FILE.isConducted(run), run.places], [true, 2], 'the ended file is a run under way with the order\'s places');
});

// Invariant (AC-7): `item-facts` reads that clone's own file and facts: its load, the places its live claims and untaken orders hold, and the wake key `wakeDue` gives each id there. Layer: `itemFactsCmd`. Suite: this file.
test('remote-items AC-7 item-facts: load, taken and the wake key read that clone\'s own file and facts', () => {
  const t = projectOf(['[ ] e'], {});
  const HOLD_AT = ago(20 * 60_000);
  putFar(t, {
    queue: ['e', 'f'], places: 3,
    items: { e: ITEM({ session: 'local_e', marker: 'eeeeeeeeeeeeeeee' }), f: ITEM({ session: 'local_f', marker: 'ffffffffffffffff' }) },
    orders: {
      e: { at: ago(60_000), session: 'local_e', claimedAt: null }, // not taken up: a place
      f: { at: ago(30 * 60_000), session: 'local_f', claimedAt: ago(25 * 60_000) },
    },
    holds: { f: { kind: 'github', at: HOLD_AT, recheckAt: null, params: {} } }, // ready there
    claims: { g: { session: 'sg', at: ago(3_600_000), heartbeat: ago(60_000) } }, // a live claim: a place
  });
  const facts = (load) => JSON.parse(cmd(t.other, ['item-facts', '--roadmap', 'default', '--load-limit', '80', '--change', 'e', '--change', 'f', '--change', 'zz'], { load }).stdout);
  const data = facts(10);
  assert.equal(data.version, 1);
  assert.equal(data.load, 10);
  assert.equal(data.taken, 2, 'one live claim and one order not taken up');
  assert.equal(data.ran, false);
  assert.deepEqual(data.items.e, { marker: 'eeeeeeeeeeeeeeee', claimedAt: null, wake: null, live: false, counted: true }, 'an order not taken up is its own turn\'s message: no wake');
  assert.equal(data.items.f.marker, 'ffffffffffffffff');
  assert.equal(data.items.f.wake, `local_f|github@${HOLD_AT}`, 'a hold ready there gives its key');
  assert.deepEqual([data.items.zz.marker, data.items.zz.wake], [null, null]);
  assert.equal(facts(55).load, 55, 'the load is this call\'s own');
});

// ---------------------------------------------------------------- D-4, D-5: the run file's record and the messages

// Invariant (AC-2): an item keeps a whole `remote` record and is dropped when `remote` is there and is not whole, so a broken record never makes a remote item local. Layer: `readSessions`. Suite: this file.
test('remote-items AC-2 readRun: an item keeps a whole remote, and an item whose remote is not whole is dropped', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, {
    items: {
      a: ITEM({ remote: REMOTE_RECORD }),
      b: ITEM(),
      c: ITEM({ remote: { host: 'bad host', folder: '/srv/far', places: 2 } }),
      d: ITEM({ remote: { host: FAR, folder: 'srv/far', places: 2 } }),
      e: ITEM({ remote: { host: FAR, folder: '/srv/far', places: 0 } }),
      f: ITEM({ remote: FAR }),
    },
  });
  const { items } = fileOf(root);
  assert.deepEqual(Object.keys(items), ['a', 'b'], 'whole items only');
  assert.deepEqual(items.a.remote, REMOTE_RECORD);
  assert.equal(Object.hasOwn(items.b, 'remote'), false, 'a local item has no remote key');
});

// The board `status` prints, and each of its rows as { id: [block, words] }.
const boardText = (root, lang, { extra = [], ssh } = {}) => {
  const r = cmd(root, ['status', '--lang', lang, '--load-limit', '80', ...extra], { ssh });
  assert.equal(r.code, 0, r.stdout + r.stderr);
  return r.stdout;
};
const rowsOf = (root, lang, options) => placedOn(boardText(root, lang, options), lang);
const rowOf = (root, lang, id) => rowsOf(root, lang)[id]?.[1];

// Invariant (AC-1): a ready item of a conducted run whose record holds `remote` reads that it has a session on its host, or none and the command; a local item's rows are as before. Layer: the board's `boardPlaces` and `stateRow`. Suite: this file.
test('remote-items AC-1 board: a remote item reads has a session on its host, or none with the command; a local item\'s rows are as before', () => {
  const project = (items) => {
    const root = projectWith(roadmapText('[ ] a', '[ ] b'));
    addOpen(root, 'b');
    putRun(root, { queue: ['a', 'b'], places: 2, items });
    return root;
  };
  const withSession = project({ a: ITEM({ session: 'local_a', remote: REMOTE_RECORD }), b: ITEM({ session: 'local_b', marker: 'bbbbbbbbbbbbbbbb' }) });
  const without = project({ a: ITEM({ session: null, remote: REMOTE_RECORD }), b: ITEM({ session: null, marker: 'bbbbbbbbbbbbbbbb' }) });
  for (const lang of ['en', 'pt-BR']) {
    assert.equal(rowOf(withSession, lang, 'a'), render(lang, 'running.item-session-on', { machine: FAR }), `${lang}: a session on the host`);
    assert.equal(rowOf(withSession, lang, 'b'), render(lang, 'running.item-session'), `${lang}: a local item`);
    assert.equal(rowOf(without, lang, 'a'), render(lang, 'running.item-no-session-on', { machine: FAR, command: '/devkit roadmap' }), `${lang}: no session on the host`);
    assert.equal(rowOf(without, lang, 'b'), render(lang, 'running.item-no-session', { command: '/devkit roadmap' }), `${lang}: a local item with none`);
  }
});

// The texts of D-5 and D-19 in `en`. The existing `roadmap-machine-silent` (the legacy `next`'s) stays as it is with its own text: the new silent-machine key of `conduct` is `roadmap-order-machine-silent`.
const NEW_KEYS = {
  'roadmap-no-session-unlisted': '{id} has no session: {machine} holds it, and that machine is not in your machines setting.',
  'roadmap-no-session-unnamed': '{id} has no session: another machine holds it, and its claim names no machine.',
  'roadmap-no-session-silent': '{id} has no session: {machine} did not answer ({error}).',
  'roadmap-no-session-pack-missing': '{id} has no session: the pack is not installed on {machine}.',
  'roadmap-no-session-pack-version': '{id} has no session: {machine} has the pack at {installed}, not at this machine\'s version.',
  'roadmap-order-unwritten': '{id} was not ordered: its order could not be written on {machine} ({error}); the next turn tries again.',
  'roadmap-order-machine-silent': '{machine} gave no usable answer ({error}): its items get no order and no wake-up on this turn.',
  'running.item-session-on': 'has a session on {machine}',
  'running.item-no-session-on': 'has no session on {machine}: type {command} again to start one',
  'roadmap-stop-unsent': '{machine} did not confirm the stop ({error}): {list} may go on there. To stop it there, type {command} on that machine; the next turn asks again.',
  'roadmap-anyway-unsent': '{machine} did not confirm start anyway ({error}): {list} may still be held there. Say it again to try again.',
  'roadmap-order-unconfirmed': '{machine} did not confirm the order of {id} ({error}): it may hold it. No message was sent; the next turn asks that machine first, and a stop asks it too.',
  'roadmap-stop-in-flight': 'An order may still be on its way to {machine}: {list}. The run keeps stopping; the next turn asks again, and so does {command}.',
  'roadmap-no-session-failed': '{id} has no session: {machine} answered with an error ({error}).',
  'roadmap-machine-left': '{machine} is no longer in your machines setting: {list} gets no order and no wake-up. Type {command} to go on without it.',
  'running.item-stopping-on': 'waits: the run is stopping on {machine}',
};
const PARAMS = { id: 'a', machine: FAR, error: 'boom', installed: '1.2.3', command: '/devkit roadmap', list: 'a, b' };
const filled = (text) => text.replace(/\{(\w+)\}/g, (_, name) => PARAMS[name]);
// The old key, spelled in two parts so that no file of the pack holds its name once the key is gone.
const GONE = ['roadmap-no-session', 'elsewhere'].join('-');

// Invariant (AC-2): the new keys exist in both languages, the en ones as D-5 states them, with the same parameters in pt-BR; the old key is gone from both. Layer: `MESSAGES`, `render`. Suite: this file.
test('remote-items AC-2 messages: the new keys in en as D-5 states, pt-BR present and different, and roadmap-no-session-elsewhere gone from both', () => {
  for (const [key, text] of Object.entries(NEW_KEYS)) {
    assert.equal(MESSAGES.en[key], text, key);
    assert.equal(typeof MESSAGES['pt-BR'][key], 'string', `${key} in pt-BR`);
    assert.notEqual(MESSAGES['pt-BR'][key], text, `${key} is translated`);
    for (const [, name] of text.matchAll(/\{(\w+)\}/g)) assert.ok(MESSAGES['pt-BR'][key].includes(`{${name}}`), `${key} in pt-BR keeps {${name}}`);
    assert.equal(render('en', key, PARAMS), filled(text), key);
    assert.ok(!/^(blocked-why\.|waiting-|gate\.|why\.)/.test(key), key);
  }
  assert.equal(Object.hasOwn(MESSAGES.en, GONE), false);
  assert.equal(Object.hasOwn(MESSAGES['pt-BR'], GONE), false);
});

// ---------------------------------------------------------------- D-6: askMachine

// Invariant (AC-4): `askMachine` returns the `code` and `installed` a probe answer carries, and a `state` answer is read exactly as before. Layer: `askMachine`. Suite: this file.
test('remote-items AC-4 askMachine: code and installed pass through, and a state answer is read as before', () => {
  const t = projectOf(['[ ] e'], {});
  const missing = askFacts(t, localSsh([], { installed: false }));
  assert.deepEqual([missing.ok, missing.code], [false, 'pack-missing']);
  const other = askFacts(t, localSsh([], { version: '9.9.9' }));
  assert.deepEqual([other.ok, other.code, other.installed], [false, 'pack-version', '9.9.9']);
  // A `state` answer: the same object as before, no `code`, whatever the pack's version.
  const state = LOOP.askMachine(entryAt(t.other), 'state', [t.other, 'en'], { ssh: localSsh() });
  assert.equal(state.ok, true, JSON.stringify(state));
  assert.equal(state.data.machine, thisMachine());
  assert.equal(Object.hasOwn(state, 'code'), false);
  const failed = LOOP.askMachine(entryAt(t.other), 'state', [t.other, 'en'], { ssh: () => ({ status: 3, stdout: '{"version":1,"error":"no pack"}', stderr: '' }) });
  assert.deepEqual(failed, { ok: false, error: 'no pack' });
  assert.deepEqual(LOOP.askMachine(entryAt(t.other), 'state', [t.other, 'en'], { ssh: silentSsh }), { ok: false, error: 'ssh: connect to host avel port 22: no route to host' });
});

// ---------------------------------------------------------------- D-1: the restart of an item

// Invariant (AC-8): a remote item the typed run starts again drops its order and wake in this clone's run file and records the new marker; a local item started again keeps its order. Layer: `runCmd`. Suite: this file.
test('remote-items AC-8 run: a remote item started again drops its order and wake here and records the new marker; a local item started again keeps its order', () => {
  const t = projectOf(['[ ] ee', '[ ] ll'], { ee: FAR });
  const order = (session) => ({ at: ago(9 * 60_000), session, claimedAt: null });
  putRun(t.main, {
    queue: ['ee', 'll'], places: 2,
    items: { ee: ITEM({ session: 'local_e', marker: 'eeeeeeeeeeeeeeee', remote: entryAt(t.other) }), ll: ITEM({ session: 'local_l', marker: 'bbbbbbbbbbbbbbbb' }) },
    orders: { ee: order('local_e'), ll: order('local_l') },
    wakes: { ee: { at: ago(8 * 60_000), key: 'k' } },
  });
  const localOrder = fileOf(t.main).orders.ll;
  const r = runOn(t, { ssh: packSsh() }); // neither live flag: both recorded sessions count as closed
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(startsOf(r).map((s) => s.change), ['ee', 'll']);
  const run = fileOf(t.main);
  assert.notEqual(run.items.ee.marker, 'eeeeeeeeeeeeeeee');
  assert.equal(run.items.ee.session, null);
  assert.deepEqual(run.items.ee.remote, entryAt(t.other), 'the machine is recorded again');
  assert.equal(Object.hasOwn(run.orders, 'ee'), false, 'the old order of the remote item is dropped');
  assert.equal(Object.hasOwn(run.wakes, 'ee'), false, 'and its old wake');
  assert.notEqual(run.items.ll.marker, 'bbbbbbbbbbbbbbbb');
  assert.deepEqual(run.orders.ll, localOrder, 'a local item keeps its order over its new session');
});

// ---------------------------------------------------------------- D-6, D-7: the arguments, and what the probe reads of the verb

// The answer of a verb called in a way its usage does not allow: exit 3 with the usage words and no `refused`.
function usageError(r, name) {
  assert.equal(r.code, 3, `${name}: ${r.stdout}`);
  const body = JSON.parse(r.stdout);
  assert.match(body.error, /usage:/, name);
  assert.equal(Object.hasOwn(body, 'refused'), false, name);
}
// A `lockSleep` for a call that finds `root`'s run file locked: what another call wrote is put in the file and the lock is released, so the verb's next look is under its own lock.
function writtenWhileLocked(root, write) {
  writeFileSync(RUN_FILE.runLockPath(runFilePath(root)), '');
  return () => { write(); unlinkSync(RUN_FILE.runLockPath(runFilePath(root))); };
}
const orderArgv = (over = {}) => {
  const given = { '--roadmap': 'default', '--change': 'e', '--marker': MARKER, '--session': 'local_e', '--places': '2', ...over };
  return ['item-order', ...Object.entries(given).flat()];
};
const factsArgv = (over = {}) => {
  const given = { '--roadmap': 'default', '--load-limit': '80', '--change': 'e', ...over };
  return ['item-facts', ...Object.entries(given).flat()];
};
// The probe run by itself against an installation whose `roadmap-loop.mjs` is `script`: its exit status and the parsed answer.
function probeAgainst(script, folder) {
  const pack = tmpFolder('devkit-remote-items-pack-');
  mkdirSync(join(pack, 'hooks'), { recursive: true });
  writeFileSync(join(pack, 'hooks', 'roadmap-loop.mjs'), script);
  const home = tmpFolder('devkit-remote-items-home-');
  mkdirSync(join(home, '.claude', 'plugins'), { recursive: true });
  writeFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify({ version: 2, plugins: { 'devkit-openspec@devkit': [{ scope: 'user', installPath: pack, version: PACK }] } }));
  const r = spawnNodeSync(process.execPath, [join(HERE, 'machine-probe.mjs'), 'item-facts', folder, PACK, 'default', '80', 'e'], { encoding: 'utf8', env: { ...cleanEnv, HOME: home }, cwd: HERE });
  return { status: r.status, out: JSON.parse(r.stdout) };
}
const printing = (object, status) => [`process.stdout.write(JSON.stringify(${JSON.stringify(object)}) + '\\n');`, `process.exit(${status});`].join('\n');

// Invariant (AC-4): an invalid id, roadmap, marker, session or places is refused with exit 3 and `refused: invalid-argument`, and nothing is written; an error of the installed loop passes through as `failed` with its words cut before the usage text (a build with no such verb says so), and a refusal of the verb passes through as `refused`. Layer: `itemFactsCmd`, `itemOrderCmd`, `machine-probe.mjs`. Suite: this file.
test('remote-items AC-4 item-facts and item-order: an invalid id, roadmap, marker, session or places is refused with exit 3 and nothing written; the loop\'s own error passes through as failed', () => {
  const t = projectOf(['[ ] e'], {});
  const refused = [
    ['item-order, id', orderArgv({ '--change': 'Bad Id!' })],
    ['item-order, roadmap', orderArgv({ '--roadmap': 'Bad Name!' })],
    ['item-order, marker too short', orderArgv({ '--marker': 'abc' })],
    ['item-order, marker not lowercase hexadecimal', orderArgv({ '--marker': 'ABCDEF0123456789' })],
    ['item-order, empty session', orderArgv({ '--session': '' })],
    ['item-order, places 0', orderArgv({ '--places': '0' })],
    ['item-order, places 100', orderArgv({ '--places': '100' })],
    ['item-order, places not a number', orderArgv({ '--places': 'many' })],
    ['item-facts, id', factsArgv({ '--change': 'Bad Id!' })],
    ['item-facts, roadmap', factsArgv({ '--roadmap': 'Bad Name!' })],
  ];
  for (const [name, argv] of refused) {
    const r = cmd(t.other, argv);
    assert.equal(r.code, 3, `${name}: ${r.stdout}`);
    const body = JSON.parse(r.stdout);
    assert.equal(body.version, 1, name);
    assert.equal(body.refused, 'invalid-argument', name);
    assert.equal(typeof body.error, 'string', name);
    assert.equal(existsSync(runFilePath(t.other)), false, `${name}: nothing is written`);
  }
  // A word, or a call short of a needed flag, is the loop's usage error, never a refusal of an argument.
  for (const [name, argv] of [['item-facts, a word', [...factsArgv(), 'word']], ['item-order, a word', [...orderArgv(), 'word']], ['item-order, no marker', ['item-order', '--change', 'e', '--session', 'local_e', '--places', '2']]]) {
    usageError(cmd(t.other, argv), name);
    assert.equal(existsSync(runFilePath(t.other)), false, `${name}: nothing is written`);
  }
  // The negative: the same call with every argument valid is accepted.
  assert.equal(cmd(t.other, orderArgv()).code, 0);
  // An error of the loop there is `failed` with its words, cut before the usage text; a build with no such verb answers with the bare usage text.
  for (const [error, said] of [
    ['usage: roadmap-loop.mjs run ...', `the pack installed here, at ${PACK}, does not run item-facts`],
    ['unknown option --x; usage: roadmap-loop.mjs run ...', 'unknown option --x'],
    ['the run file is locked by another call', 'the run file is locked by another call'],
  ]) {
    const own = probeAgainst(printing({ version: 1, error, reply: 'x' }, 3), t.other);
    assert.equal(own.status, 3);
    assert.deepEqual(own.out, { version: 1, error: said, code: 'failed' }, error);
  }
  // A refusal of the verb carries `refused`: the probe passes it on as `code: refused` with its words.
  const passed = probeAgainst(printing({ version: 1, error: 'bad id', refused: 'invalid-argument' }, 3), t.other);
  assert.equal(passed.status, 3);
  assert.deepEqual([passed.out.code, passed.out.error], ['refused', 'bad id']);
});

// Invariant (AC-8): a new marker written over another one deletes that id's claim there (the old session's), and the same marker keeps it. Layer: `itemOrderCmd`. Suite: this file.
test('remote-items AC-8 item-order: a new marker over another deletes that id\'s claim there, and the same marker keeps it', () => {
  const t = projectOf(['[ ] e'], {});
  const OLD = 'eeeeeeeeeeeeeeee';
  const seed = () => putFar(t, {
    queue: ['e'], places: 2,
    items: { e: ITEM({ session: 'old', marker: OLD }) },
    orders: { e: { at: ago(60_000), session: 'old', claimedAt: ago(30_000) } },
    claims: { e: { session: 'old', at: ago(3_600_000), heartbeat: ago(30_000) } },
  });
  // The same marker and session: the claim stays.
  seed();
  const same = cmd(t.other, orderArgv({ '--marker': OLD, '--session': 'old' }));
  assert.equal(same.code, 0, same.stdout);
  assert.equal(farRun(t).claims.e?.session, 'old', 'the same marker keeps the claim');
  // A new marker: the old session's claim is deleted, and the order is the new session's.
  seed();
  const other = cmd(t.other, orderArgv({ '--marker': MARKER, '--session': 'new' }));
  assert.equal(other.code, 0, other.stdout);
  const run = farRun(t);
  assert.equal(Object.hasOwn(run.claims, 'e'), false, 'the old claim is deleted');
  assert.equal(run.items.e.marker, MARKER);
  assert.equal(run.items.e.session, 'new');
  assert.deepEqual({ ...run.orders.e, at: 'x' }, { at: 'x', session: 'new', claimedAt: null });
});

// ---------------------------------------------------------------- D-8: the remote item's turn

const turnArgv = (id, marker, extra = []) => ['item-turn', '--roadmap', 'default', '--change', id, '--marker', marker, '--session', 'local_a', ...FLAGS, ...extra];
const turnOut = (r) => { assert.equal(r.code, 0, r.stdout + r.stderr); return jsonOf(r.stdout); };
const OLD_MARKER = 'ffffffffffffffff';

// Invariant (AC-3): `item-turn --remote` reads a run file with no entry for the id as waiting for the order and writes nothing; without the flag the same file reads `replaced`. Layer: `itemTurnCmd`. Suite: this file.
test('remote-items AC-3 item-turn: with --remote and no entry the session waits and writes nothing; without --remote it reads replaced', () => {
  const absent = projectWith(roadmapText('[ ] a'));
  const unrelated = projectWith(roadmapText('[ ] a', '[ ] b'));
  putRun(unrelated, { queue: ['b'], items: { b: ITEM({ session: 'local_b' }) } });
  for (const [name, root] of [['no run file', absent], ['a file with no entry for the id', unrelated]]) {
    const before = rawOf(root);
    const waits = turnOut(cmd(root, turnArgv('a', MARKER, ['--remote'])));
    assert.deepEqual([waits.wait, waits.reply], ['order', render('en', 'roadmap-session-waiting', { id: 'a' })], `${name}: --remote`);
    assert.equal(rawOf(root), before, `${name}: --remote writes nothing`);
    const replaced = turnOut(cmd(root, turnArgv('a', MARKER)));
    assert.deepEqual([replaced.wait, replaced.reply], ['replaced', render('en', 'roadmap-session-replaced', { id: 'a' })], `${name}: without --remote`);
    assert.equal(rawOf(root), before, `${name}: without --remote writes nothing`);
  }
});

// Invariant (AC-3): with `--remote` a marker the file does not record waits and writes nothing (without the flag it reads `replaced`), and the recorded marker with its order gives the claim. Layer: `itemTurnCmd`. Suite: this file.
test('remote-items AC-3 item-turn: with --remote another marker waits and writes nothing, and the recorded marker with its order gives the claim', () => {
  const root = projectWith(roadmapText('[ ] a'));
  putRun(root, { queue: ['a'], places: 1, items: { a: ITEM({ marker: OLD_MARKER }) }, orders: { a: { at: ago(60_000), session: 'local_a', claimedAt: null } } });
  const before = rawOf(root);
  const waits = turnOut(cmd(root, turnArgv('a', MARKER, ['--remote'])));
  assert.deepEqual([waits.wait, waits.reply], ['order', render('en', 'roadmap-session-waiting', { id: 'a' })]);
  assert.equal(waits.claim, undefined);
  assert.equal(rawOf(root), before, 'another marker writes nothing');
  assert.equal(turnOut(cmd(root, turnArgv('a', MARKER))).wait, 'replaced', 'without --remote the same marker reads replaced');
  assert.equal(rawOf(root), before);
  // The recorded marker, with its order, claims.
  const claimed = turnOut(cmd(root, turnArgv('a', OLD_MARKER, ['--remote'])));
  assert.equal(claimed.claim?.change, 'a', JSON.stringify(claimed));
  const run = fileOf(root);
  assert.equal(run.claims.a.session, 'local_a');
  assert.equal(typeof run.orders.a.claimedAt, 'string');
});

// ---------------------------------------------------------------- D-10: orderReady and wakeDue for a remote id

const UNIT_NOW = Date.parse('2026-12-06T12:00:00.000Z');
const inMinutes = (n) => new Date(UNIT_NOW + n * 60_000).toISOString();
const unitRun = (over = {}) => ({ ...emptyRun(), places: 1, queue: ['a'], items: { a: ITEM() }, ...over });
const unitFacts = (over = {}) => ({ archived: new Set(), open: new Set(), load: 10, limit: 80, heldPlaces: 0, escalationsAnswered: new Set(), train: null, trainOwnerWait: false, boarded: false, waiting: new Set(), trainFirst: false, ...over });
// The facts of one remote id: `remote` maps the id to its machine's answer (`null` for a machine that did not answer); an id the map does not hold is local.
const farFacts = (id, over = {}) => ({ host: FAR, load: 10, free: 1, claimedAt: null, wake: null, ...over });
const remoteOf = (entries) => new Map(Object.entries(entries));
const READY_OF = (run, facts) => RUN_FILE.orderReady(run, unitFacts(facts), UNIT_NOW);
const WOKEN_OF = (run, facts) => RUN_FILE.wakeDue(run, unitFacts(facts), UNIT_NOW);
const LIVE_CLAIM = { session: 's1', at: inMinutes(-5), heartbeat: inMinutes(-1) };

// Invariant (AC-7): the five rules of D-10 for a remote id, each with its negative: r1 a silent machine orders nothing (over start anyway), r2 the load rule reads that machine's load, r3 the place rule reads its free places less the remote orders already picked there, r4 its pending order takes no place of this machine and adds none, r5 the redo of an order not taken up reads that machine's `claimedAt`. Layer: `orderReady`. Suite: this file.
test('remote-items AC-7 orderReady: r1 to r5, each with its negative', () => {
  const remote = (over) => ({ remote: remoteOf({ a: farFacts('a', over) }) });
  assert.deepEqual(READY_OF(unitRun(), remote({})), ['a'], 'the baseline: a remote id with a free place and a free machine is ordered');
  // r1: a silent machine gives no order, start anyway included.
  assert.deepEqual(READY_OF(unitRun(), { remote: remoteOf({ a: null }) }), [], 'r1: silent');
  assert.deepEqual(READY_OF(unitRun({ anyway: ['a'] }), { remote: remoteOf({ a: null }) }), [], 'r1: silent wins over start anyway');
  assert.deepEqual(READY_OF(unitRun({ anyway: ['a'] }), remote({})), ['a'], 'r1 negative: an answer with start anyway');
  // r2: the load rule reads the remote machine's load, never this one's.
  assert.deepEqual(READY_OF(unitRun(), { ...remote({ load: 10 }), load: 99 }), ['a'], 'r2: loaded here, free there');
  assert.deepEqual(READY_OF(unitRun(), { ...remote({ load: 80 }), load: 10 }), [], 'r2: loaded there');
  assert.deepEqual(READY_OF(unitRun({ anyway: ['a'] }), { ...remote({ load: 90 }), load: 10 }), ['a'], 'r2: start anyway wins over the load there');
  assert.deepEqual(READY_OF(unitRun(), { load: 99 }), [], 'r2 negative: the same run with a local id reads this machine\'s load');
  // r3: the place rule reads the remote machine's free places, never this clone's `places`.
  const full = { places: 1, claims: { x: LIVE_CLAIM } };
  assert.deepEqual(READY_OF(unitRun(full), remote({ free: 1 })), ['a'], 'r3: no place here, one there');
  assert.deepEqual(READY_OF(unitRun(), remote({ free: 0 })), [], 'r3: one place here, none there');
  assert.deepEqual(READY_OF(unitRun(full), {}), [], 'r3 negative: a local id with no place here');
  const two = unitRun({ queue: ['a', 'b'], places: 3, items: { a: ITEM(), b: ITEM({ session: 'local_b' }) } });
  assert.deepEqual(READY_OF(two, { remote: remoteOf({ a: farFacts('a', { free: 1 }), b: farFacts('b', { free: 1 }) }) }), ['a'], 'r3: two ids on one machine with one free place give one order');
  assert.deepEqual(READY_OF(two, { remote: remoteOf({ a: farFacts('a', { free: 2 }), b: farFacts('b', { free: 2 }) }) }), ['a', 'b'], 'r3: two free places give both');
  assert.deepEqual(READY_OF(two, { remote: remoteOf({ a: farFacts('a', { free: 1 }), b: farFacts('b', { host: NEAR, free: 1 }) }) }), ['a', 'b'], 'r3: ids on two machines each have their own place');
  // r4: a remote id's pending order takes no place of this machine and its order adds none.
  const mixed = { queue: ['a', 'b'], places: 1, items: { a: ITEM(), b: ITEM({ session: 'local_b' }) } };
  assert.deepEqual(READY_OF(unitRun({ ...mixed, orders: { a: { at: inMinutes(-1), session: 'local_a', claimedAt: null } } }), remote({})), ['b'], 'r4: a pending remote order leaves the one place here to b');
  assert.deepEqual(READY_OF(unitRun(mixed), remote({})), ['a', 'b'], 'r4: ordering a remote id leaves the one place here to b');
  assert.deepEqual(READY_OF(unitRun(mixed), {}), ['a'], 'r4 negative: with a local, the one place goes to a');
  // r5: the redo of an order not taken up reads the remote machine's `claimedAt`.
  const stale = { orders: { a: { at: inMinutes(-40), session: 'local_a', claimedAt: null } } };
  assert.deepEqual(READY_OF(unitRun(stale), remote({ claimedAt: null })), ['a'], 'r5: not taken up there after 30 minutes: given again');
  assert.deepEqual(READY_OF(unitRun(stale), remote({ claimedAt: inMinutes(-35) })), [], 'r5: taken up there: not given again');
  assert.deepEqual(READY_OF(unitRun({ orders: { a: { at: inMinutes(-40), session: 'local_a', claimedAt: inMinutes(-35) } } }), remote({ claimedAt: null })), ['a'], 'r5: the local claimedAt is not read');
  assert.deepEqual(READY_OF(unitRun({ orders: { a: { at: inMinutes(-10), session: 'local_a', claimedAt: null } } }), remote({ claimedAt: null })), [], 'r5: under 30 minutes it is not given again');
  assert.deepEqual(READY_OF(unitRun(stale), {}), ['a'], 'r5 negative: a local id\'s rule is as before');
  // The rules the remote id keeps.
  assert.deepEqual(READY_OF(unitRun(), { ...remote({}), archived: new Set(['a']) }), [], 'archived');
  assert.deepEqual(READY_OF(unitRun({ stopping: true }), remote({})), [], 'stopping');
  // A first order whose answer was lost, with no marker of the item's there, reads as none (design D-20, U5); with no mark it is not given again.
  const at = inMinutes(-1);
  const first = { orders: { a: { at, session: 'local_a', claimedAt: null, unconfirmed: at } } };
  for (const marker of [null, 'ffffffffffffffff']) assert.deepEqual(READY_OF(unitRun(first), remote({ marker })), ['a'], `U5: marker there ${marker}`);
  assert.deepEqual(READY_OF(unitRun(first), remote({ marker: MARKER })), [], 'U5 negative: the marker there is the item\'s');
  assert.deepEqual(READY_OF(unitRun({ orders: { a: { at, session: 'local_a', claimedAt: null } } }), remote({ marker: null })), [], 'U5 negative: the same order with no mark');
  assert.deepEqual(READY_OF(unitRun({ ...first, places: 3 }), {}), [], 'U5 negative: a local id reads no mark');
  // A redo whose answer was lost, its first write older than a stale claim: the order the machine counts under the item's marker is the item's own share.
  const redo = { orders: { a: { at: inMinutes(-180), session: 'local_a', claimedAt: null, unconfirmed: inMinutes(-1) } } };
  assert.deepEqual(READY_OF(unitRun(redo), remote({ free: 0, marker: MARKER, counted: true })), ['a'], 'D-20: the own share of a lost redo is free');
  assert.deepEqual(READY_OF(unitRun(redo), remote({ free: 0, marker: MARKER, counted: false })), [], 'negative: the machine does not count it');
});

// Invariant (AC-7): r3 counts the item's own order not taken up as a free place of its machine, because that machine's `taken` already counts it: on a machine with one place (`free` 0 in the answer) the redo of that order is still given, only for the item that owns the order, only while the order is not taken up there, and only while it is fresher than a stale claim. Layer: `orderReady`. Suite: this file.
test('remote-items AC-7 orderReady: r3 counts the item\'s own order not taken up as free (places 1)', () => {
  const remote = (over) => ({ remote: remoteOf({ a: farFacts('a', over) }) });
  const pending = (minutes, claimedAt = null) => ({ orders: { a: { at: inMinutes(minutes), session: 'local_a', claimedAt } } });
  assert.deepEqual(READY_OF(unitRun(pending(-40)), remote({ free: 0, claimedAt: null })), ['a'], 'its own order is the place the machine counts as taken: given again');
  assert.deepEqual(READY_OF(unitRun(), remote({ free: 0 })), [], 'negative: with no order of its own, no free place there is no order');
  assert.deepEqual(READY_OF(unitRun(pending(-180)), remote({ free: 0, claimedAt: null })), [], 'negative: an order older than a stale claim is no longer counted there, so it adds no place');
  assert.deepEqual(READY_OF(unitRun(pending(-40)), remote({ free: 0, claimedAt: inMinutes(-35) })), [], 'negative: an order taken up there is not given again');
  assert.deepEqual(READY_OF(unitRun(pending(-10)), remote({ free: 0, claimedAt: null })), [], 'negative: under 30 minutes it is not given again');
  // The place is the owner's only: a second id on the same machine gets none of it.
  const two = unitRun({ queue: ['a', 'b'], places: 2, items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, ...pending(-40) });
  assert.deepEqual(READY_OF(two, { remote: remoteOf({ a: farFacts('a', { free: 0 }), b: farFacts('b', { free: 0 }) }) }), ['a'], 'another id does not take the owner\'s place');
});

// Invariant (AC-3): the three rules of D-10 for the wake of a remote id, each with its negative: w1 a silent machine wakes nothing, w2 the key is that machine's own and none when it has none, w3 the same key is given once and again after 30 minutes; a local id's rule is unchanged. Layer: `wakeDue`. Suite: this file.
test('remote-items AC-3 wakeDue: w1 to w3, each with its negative, and a local id\'s rule unchanged', () => {
  const taken = { orders: { a: { at: inMinutes(-30), session: 'local_a', claimedAt: inMinutes(-20) } } };
  const remote = (over) => ({ remote: remoteOf({ a: farFacts('a', over) }) });
  // w1
  assert.deepEqual(WOKEN_OF(unitRun(taken), { remote: remoteOf({ a: null }) }), [], 'w1: silent');
  assert.deepEqual(WOKEN_OF(unitRun(taken), remote({ wake: 'k1' })), [{ id: 'a', key: 'k1' }], 'w1 negative: an answer with a key');
  // w2
  assert.deepEqual(WOKEN_OF(unitRun(taken), remote({ wake: null })), [], 'w2: the machine gives no key');
  assert.deepEqual(WOKEN_OF(unitRun(taken), remote({ wake: 'k2' })), [{ id: 'a', key: 'k2' }], 'w2: the key is the machine\'s own, not the local `free@` one');
  // w3
  assert.deepEqual(WOKEN_OF(unitRun({ ...taken, wakes: { a: { at: inMinutes(-10), key: 'k1' } } }), remote({ wake: 'k1' })), [], 'w3: the same key under 30 minutes');
  assert.deepEqual(WOKEN_OF(unitRun({ ...taken, wakes: { a: { at: inMinutes(-31), key: 'k1' } } }), remote({ wake: 'k1' })), [{ id: 'a', key: 'k1' }], 'w3: the same key after 30 minutes');
  assert.deepEqual(WOKEN_OF(unitRun({ ...taken, wakes: { a: { at: inMinutes(-1), key: 'k0' } } }), remote({ wake: 'k1' })), [{ id: 'a', key: 'k1' }], 'w3: another key at once');
  // A local id beside a remote one keeps today's rule and key.
  const both = unitRun({ queue: ['a', 'b'], items: { a: ITEM(), b: ITEM({ session: 'local_b' }) }, orders: { a: taken.orders.a, b: { at: inMinutes(-30), session: 'local_b', claimedAt: inMinutes(-20) } } });
  assert.deepEqual(WOKEN_OF(both, { remote: remoteOf({ a: farFacts('a', { wake: 'ka' }) }) }), [{ id: 'a', key: 'ka' }, { id: 'b', key: `local_b|free@${inMinutes(-20)}` }], 'a local id keeps its key');
  assert.deepEqual(WOKEN_OF(unitRun(taken), {}), [{ id: 'a', key: `local_a|free@${inMinutes(-20)}` }], 'a local id alone');
});

// Invariant (AC-3): the far wake key decides the wake of a remote id even while this clone's order `claimedAt` is null (its session took the order up on that machine, so this clone never records the claim); a local id with the same order stays held by its own message. Layer: `wakeDue`. Suite: this file.
test('remote-items AC-3 wakeDue: a remote id is woken by the far wake key while this clone\'s order claimedAt is null', () => {
  const notTakenUpHere = { orders: { a: { at: inMinutes(-30), session: 'local_a', claimedAt: null } } };
  const remote = (over) => ({ remote: remoteOf({ a: farFacts('a', over) }) });
  assert.deepEqual(WOKEN_OF(unitRun(notTakenUpHere), remote({ wake: 'k1' })), [{ id: 'a', key: 'k1' }], 'the far key wakes it');
  assert.deepEqual(WOKEN_OF(unitRun(notTakenUpHere), remote({ wake: null })), [], 'negative: no far key, no wake');
  assert.deepEqual(WOKEN_OF(unitRun({ ...notTakenUpHere, wakes: { a: { at: inMinutes(-10), key: 'k1' } } }), remote({ wake: 'k1' })), [], 'negative: the same key under 30 minutes');
  assert.deepEqual(WOKEN_OF(unitRun(notTakenUpHere), {}), [], 'negative: a local id with the same order is held, its own message is the turn\'s');
  const permitted = { ...notTakenUpHere, holds: { a: loadHold() }, anyway: ['a'] };
  assert.deepEqual(WOKEN_OF(unitRun({ ...permitted, session: 'S1' }), {}), [], 'negative: a run typed here keeps that rule under start anyway');
  assert.deepEqual(WOKEN_OF(unitRun({ ...permitted, anyway: [] }), {}), [], 'negative: another machine\'s order, no start anyway');
  assert.deepEqual(WOKEN_OF(unitRun(permitted), {}).map((w) => w.id), ['a'], 'another machine\'s order, held by load, under start anyway');
});

// ---------------------------------------------------------------- D-9: the order and the wake of a remote item in `conduct`

const FAR_HOOKS = '/far/pack/hooks';
// The ssh of the other machine for a `conduct` test: its pack lives in `hooks` and its load is `load` (the probe's own subprocess would read this machine's real load, which a test cannot set).
// `onOrder(argv)` sees each `item-order` call before it is made; `orderFails` is the words of an ssh that cannot write the order. Every call is recorded in `calls`.
function farSsh({ calls = [], load = 10, hooks = FAR_HOOKS, onOrder = null, orderFails = null } = {}) {
  const inner = packSsh(calls);
  return (host, argv, options) => {
    if (argv[3] === 'item-order') {
      onOrder?.(argv);
      if (orderFails !== null) { calls.push({ host, argv }); return { status: 255, stdout: '', stderr: `${orderFails}\n` }; }
    }
    const r = inner(host, argv, options);
    if (argv[3] !== 'item-facts' || r.status !== 0) return r;
    const data = JSON.parse(r.stdout);
    return { ...r, stdout: `${JSON.stringify({ ...data, load, pack: { ...data.pack, hooks } })}\n` };
  };
}
const idOf = (line) => line.replace(/^\[ \] /, '').replace(/ \(after:.*$/, '');
// A project whose roadmap holds `lines`, a claim on `origin` for each id of `remoteIds` (the other machine's clone is `t.other`), and this clone's run file as a typed run left it: one item per line with its session
// `local_<id>`, the remote ones recording `far`. `items` patches an item, `over` the run file.
function conductProject(lines, remoteIds, { items = {}, ...over } = {}) {
  const t = projectOf(lines, Object.fromEntries(remoteIds.map((id) => [id, FAR])));
  const ids = lines.map(idOf);
  putRun(t.main, {
    queue: ids, places: 2,
    items: Object.fromEntries(ids.map((id) => [id, ITEM({ session: `local_${id}`, ...(remoteIds.includes(id) ? { remote: entryAt(t.other) } : {}), ...(items[id] ?? {}) })])),
    ...over,
  });
  return t;
}
const patchMain = (t, fn) => LOOP.updateRun(runFilePath(t.main), (run) => { fn(run); return run; });
// `id` archived on `origin` only: this clone fetched it and its working tree holds no folder of it.
function archiveOnOrigin(t, id) {
  const dir = join(t.other, 'openspec', 'changes', 'archive', `2026-01-01-${id}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'proposal.md'), '# archived\n');
  commitAll(t.other, `archive ${id}`);
  git(t.other, 'push', '-q', 'origin', 'main');
  git(t.main, 'fetch', '-q', 'origin');
}
const conductOn = (t, { ssh = spyOf(), load = 10, machines = machinesAt(t.other) } = {}) => cmd(t.main, ['conduct', '--roadmap', 'default', '--session', 'S1', ...FLAGS, '--machines', machines], { load, ssh });
const conducted = (r) => { assert.equal(r.code, 0, r.stdout + r.stderr); return jsonOf(r.stdout); };
const ordersOf = (out) => out.actions.filter((a) => a.kind === 'order').map((a) => a.change);
const UNIT_MARK = ago(10 * 60_000);
// The mark of the unconfirmed order of `ee` made 61 s old, past the time an order may still be on its way; a first order's time goes with it.
const ageMark = (t) => patchMain(t, (run) => {
  const order = run.orders.ee;
  const first = order.unconfirmed === order.at;
  order.unconfirmed = ago(61_000);
  if (first) order.at = order.unconfirmed;
});
const ofKind = (out, kind) => out.actions.filter((a) => a.kind === kind);
// The message of an order or a wake-up as D-8 states it: the item's own call, `--remote` last, and the hooks folder of the machine that runs it.
const newsOf = (id, marker, { hooks = HOOKS_DIR, remote = false } = {}) => `The devkit roadmap run has news for ${id}: read your files again with your item turn.\nRun: node "${hooks}/roadmap-loop.mjs" item-turn --roadmap default --change ${id} --marker ${marker} --session "$CLAUDE_CODE_SESSION_ID" --lang en --load-limit 80${remote ? ' --remote' : ''}, then do what the part "An item's session" of ${hooks}/../skills/devkit/SKILL.md says for its output.`;
const SUMMARY = (id) => `devkit: ${id} may go on`;
const tookPlace = () => ({ g: { session: 'sg', at: ago(3_600_000), heartbeat: ago(60_000) } });

// Invariant (AC-3, AC-5): the order of a ready remote item is in that machine's run file when its action is printed, this clone's file records it before the machine is asked, and the message names the hooks folder the machine reported with `--remote`. Layer: `conductCmd`, `orderRemote`. Suite: this file.
test('remote-items AC-3 conduct: a ready remote item\'s order is in that clone\'s run file when its order is printed, and this clone records it first', () => {
  const t = conductProject(['[ ] ee', '[ ] ll'], ['ee']);
  const calls = [];
  let hereAtCall = null;
  const r = conductOn(t, { ssh: farSsh({ calls, onOrder: () => { hereAtCall = fileOf(t.main).orders.ee; } }) });
  const out = conducted(r);
  assert.deepEqual({ ...hereAtCall, at: 'x', unconfirmed: 'x' }, { at: 'x', session: 'local_ee', claimedAt: null, unconfirmed: 'x' }, 'this clone had recorded the order, marked unconfirmed, when the machine was asked');
  assert.equal(hereAtCall.unconfirmed, hereAtCall.at, 'a first order\'s time is its mark\'s');
  assert.deepEqual(out.actions, [
    { kind: 'order', change: 'ee', to: 'local_ee', message: newsOf('ee', MARKER, { hooks: FAR_HOOKS, remote: true }), summary: SUMMARY('ee') },
    { kind: 'order', change: 'll', to: 'local_ll', message: newsOf('ll', MARKER), summary: SUMMARY('ll') },
  ]);
  const far = farRun(t);
  assert.deepEqual(far.queue, ['ee']);
  assert.deepEqual({ ...far.orders.ee, at: 'x' }, { at: 'x', session: 'local_ee', claimedAt: null }, 'the order is there');
  assert.deepEqual([far.items.ee.marker, far.items.ee.session], [MARKER, 'local_ee']);
  assert.deepEqual(probeVerbs(calls), ['item-facts', 'item-order']);
  assert.deepEqual(calls[1].argv.slice(4).map(String), [t.other, PACK, 'default', 'ee', MARKER, 'local_ee', '2']);
  assert.deepEqual({ ...fileOf(t.main).orders.ee, at: 'x' }, { at: 'x', session: 'local_ee', claimedAt: null }, 'and it stays recorded here');

  // A stop recorded between the pick and the write of an order: that order is not written and goes back.
  const two = conductProject(['[ ] e1', '[ ] e2'], ['e1', 'e2']);
  const asked = [];
  const cut = conducted(conductOn(two, { ssh: farSsh({ calls: asked, onOrder: () => patchMain(two, (run) => { run.stopping = true; }) }) }));
  assert.deepEqual(probeVerbs(asked), ['item-facts', 'item-order', 'item-stop'], 'one write only');
  assert.deepEqual([ordersOf(cut), Object.keys(fileOf(two.main).orders), cut.end?.why], [[], ['e1'], 'stopped']);

  // Each write stamps its own mark right before it, not the call's start: with the first write delayed, the second item's mark is later by at least that delay.
  const slow = conductProject(['[ ] e1', '[ ] e2'], ['e1', 'e2']);
  const marks = [];
  conducted(conductOn(slow, { ssh: farSsh({ onOrder: (argv) => {
    marks.push(Date.parse(fileOf(slow.main).orders[argv[7]].unconfirmed));
    if (marks.length === 1) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
  } }) }));
  assert.equal(marks.length, 2);
  assert.ok(marks[1] - marks[0] >= 100, `stamped before its own write: ${marks[1] - marks[0]} ms apart`);

  // A second `conduct` while the first one's write is under way: one message between the two.
  const twice = conductProject(['[ ] ee'], ['ee']);
  let inside = null;
  const outside = conducted(conductOn(twice, { ssh: farSsh({ onOrder: () => { inside ??= conducted(conductOn(twice, { ssh: farSsh() })); } }) }));
  assert.deepEqual([...ordersOf(inside), ...ordersOf(outside)], ['ee'], 'one order action');
  assert.equal(Object.hasOwn(fileOf(twice.main).orders.ee, 'unconfirmed'), false);

  // A stop typed while the order is written: no end from that stop, and the same `conduct` sends the flag after the order.
  const stopIn = (project) => { let said = null; return { onOrder: () => { said = stopOn(project); }, said: () => said }; };
  const inFlight = prefixOf('roadmap-stop-in-flight', { machine: FAR }, 'list');
  const stopped = conductProject(['[ ] ee'], ['ee']);
  const typed = stopIn(stopped);
  const done = conducted(conductOn(stopped, { ssh: farSsh({ onOrder: typed.onOrder }) }));
  assert.equal(jsonOf(typed.said().stdout).end, null, 'no end from the stop');
  assert.ok(typed.said().stdout.includes(inFlight), typed.said().stdout);
  assert.deepEqual([ordersOf(done), done.end?.why, farRun(stopped).stopping], [[], 'stopped', true]);
  assert.equal(Object.hasOwn(fileOf(stopped.main).orders.ee, 'unconfirmed'), false);
  // The stop sent after the order is lost: the run stays stopping and the next turn sends it again.
  const unsent = conductProject(['[ ] ee'], ['ee']);
  const again = stopIn(unsent);
  const kept = conducted(conductOn(unsent, { ssh: lost(farSsh({ onOrder: again.onOrder }), 'item-stop', { arrives: false }) }));
  assert.deepEqual([ordersOf(kept), kept.end, fileOf(unsent.main).ended, farRun(unsent).stopping], [[], null, null, false]);
  assert.equal(conducted(conductOn(unsent, { ssh: farSsh() })).end?.why, 'stopped');
  assert.equal(farRun(unsent).stopping, true);
});

// Invariant (AC-3): an order whose answer is lost prints no order, stays in this clone's file marked unconfirmed and is said once; the next turn asks that machine first, confirms with no write a first order found there, and orders only by the usual rules one that is not; a stop typed meanwhile records no end while the order may still arrive. Layer: `conductCmd`, `orderRemote`. Suite: this file.
test('remote-items AC-3 conduct: an order whose answer is lost prints no order, stays here unconfirmed and says why, and a local item is still ordered', () => {
  const unconfirmed = (id = 'ee') => render('en', 'roadmap-order-unconfirmed', { id, machine: FAR, error: RESET });
  const times = (out, line) => out.lines.filter((said) => said === line).length;
  const marked = (t) => { const o = fileOf(t.main).orders.ee; return o?.unconfirmed !== undefined; };
  const calledOn = (t, options = {}) => { const calls = []; const out = conducted(conductOn(t, { ssh: farSsh({ calls, ...options }), ...(options.machines ? { machines: options.machines } : {}) })); return { out, verbs: probeVerbs(calls) }; };
  // A first order whose answer is lost, arrived (`arrives`) or not, beside a local item.
  const lose = ({ arrives, lines = ['[ ] ee', '[ ] ll'], ...over }) => {
    const t = conductProject(lines, ['ee'], over);
    const out = conducted(conductOn(t, { ssh: lost(farSsh(), 'item-order', { arrives }) }));
    return { t, out };
  };
  for (const arrives of [true, false]) {
    const { t, out } = lose({ arrives });
    assert.deepEqual(ordersOf(out), ['ll'], `arrived ${arrives}: no order for the remote item`);
    assert.equal(times(out, unconfirmed()), 1, JSON.stringify(out.lines));
    const { orders } = fileOf(t.main);
    assert.equal(orders.ee.unconfirmed, orders.ee.at, 'kept, marked');
    assert.equal(Object.hasOwn(orders.ll, 'unconfirmed'), false);
    assert.equal(existsSync(runFilePath(t.other)), arrives);
  }

  // Arrived: the next turn confirms it with no write, whatever the load and places.
  const found = lose({ arrives: true }).t;
  const before = rawOf(found.other);
  const calls = [];
  const confirmed = conducted(conductOn(found, { ssh: farSsh({ calls, load: 95 }), machines: machinesAt(found.other, 1) }));
  assert.deepEqual([ordersOf(confirmed), probeVerbs(calls), marked(found)], [['ee'], ['item-facts'], false]);
  assert.equal(rawOf(found.other), before, 'that file is as it was');
  assert.deepEqual(ordersOf(calledOn(found).out), [], 'once');
  // With a live claim there, no message.
  const driven = lose({ arrives: true }).t;
  LOOP.updateRun(runFilePath(driven.other), (cur) => { cur.claims.ee = { ...FAR_CLAIM(), session: 'local_ee' }; cur.orders.ee.claimedAt = ago(1000); return cur; });
  assert.deepEqual([ordersOf(calledOn(driven).out), marked(driven)], [[], false]);
  // With a wake-up due there: the order's message is that turn's.
  const due = lose({ arrives: true }).t;
  LOOP.updateRun(runFilePath(due.other), (cur) => { cur.orders.ee.claimedAt = ago(25 * 60_000); cur.holds.ee = { kind: 'github', at: ago(20 * 60_000), recheckAt: null, params: {} }; return cur; });
  const woken = calledOn(due).out;
  assert.deepEqual([ordersOf(woken), ofKind(woken, 'wake')], [['ee'], []]);
  // A stop typed on that machine while its session drives: confirmed with no write, that file still stopping.
  const halted = lose({ arrives: true }).t;
  LOOP.updateRun(runFilePath(halted.other), (cur) => { cur.claims.ee = { ...FAR_CLAIM(), session: 'local_ee' }; return cur; });
  assert.equal(cmd(halted.other, ['run', ...FLAGS, '--session', 'S9'], { stdin: 'stop' }).code, 0);
  assert.equal(farRun(halted).stopping, true);
  const there = rawOf(halted.other);
  assert.deepEqual(calledOn(halted).verbs, ['item-facts']);
  assert.equal(rawOf(halted.other), there);

  // Not arrived: loaded there, nothing is written and the mark stays; below the limit it is ordered.
  const absent = lose({ arrives: false }).t;
  const held = calledOn(absent, { load: 95 });
  assert.deepEqual([ordersOf(held.out), held.verbs, marked(absent)], [[], ['item-facts'], true]);
  assert.deepEqual([ordersOf(calledOn(absent).out), marked(absent)], [['ee'], false]);
  assert.equal(farRun(absent).orders.ee.session, 'local_ee');
  // Both marks on a first order with no marker there, loaded: no write.
  const both = conductProject(['[ ] ee'], ['ee'], { orders: { ee: orderOf('local_ee', { at: UNIT_MARK, unconfirmed: UNIT_MARK, resend: true }) } });
  const waits = calledOn(both, { load: 95 });
  assert.deepEqual([ordersOf(waits.out), waits.verbs], [[], ['item-facts']]);
  assert.deepEqual([fileOf(both.main).orders.ee.unconfirmed, fileOf(both.main).orders.ee.resend], [UNIT_MARK, true]);

  // A lost redo: the first order there, the redo not arrived.
  const old = orderOf('local_ee', { at: ago(40 * 60_000) });
  const redo = orderedProject({ orders: { ee: old }, far: { orders: { ee: old }, holds: { ee: loadHold() }, anyway: ['ee'] } });
  const failed = conducted(conductOn(redo, { ssh: farSsh({ orderFails: RESET }) }));
  assert.deepEqual([ordersOf(failed), ofKind(failed, 'wake'), times(failed, unconfirmed())], [[], [], 1], JSON.stringify(failed.lines));
  assert.equal(Object.hasOwn(fileOf(redo.main).wakes, 'ee'), false);
  assert.ok(fileOf(redo.main).orders.ee.at === old.at && marked(redo), 'the earlier order with the mark');
  LOOP.updateRun(runFilePath(redo.other), (cur) => { delete cur.holds.ee; cur.anyway = []; return cur; });
  const still = calledOn(redo, { load: 95 });
  assert.deepEqual([ordersOf(still.out), still.verbs, marked(redo)], [[], ['item-facts'], true]);
  assert.deepEqual([ordersOf(calledOn(redo).out), marked(redo)], [['ee'], false]);

  // Silent or off the setting: no write, the mark kept, the line of each; a stop is not confirmed and records no end.
  for (const [name, options, key] of [['silent', { ssh: silentSsh }, 'roadmap-order-machine-silent'], ['off the setting', { machines: machinesUnlisted }, 'roadmap-machine-left']]) {
    const t = lose({ arrives: true, lines: ['[ ] ee'] }).t;
    const asked = [];
    const inner = options.ssh ?? farSsh();
    const out = conducted(conductOn(t, { ssh: (host, argv, o) => { asked.push(argv[3]); return inner(host, argv, o); }, ...(options.machines ? { machines: options.machines } : {}) }));
    assert.deepEqual([ordersOf(out), asked.includes('item-order'), marked(t)], [[], false, true], name);
    assert.ok(out.lines.some((line) => line.includes(prefixOf(key, { machine: FAR }, key === 'roadmap-machine-left' ? 'list' : 'error'))), `${name}: ${JSON.stringify(out.lines)}`);
    const stop = stopOn(t, options);
    assert.ok(stop.stdout.includes(prefixOf('roadmap-stop-unsent', { machine: FAR }, 'error')), `${name}: ${stop.stdout}`);
    assert.deepEqual([jsonOf(stop.stdout).end, fileOf(t.main).ended], [null, null], name);
  }

  // A stop typed while the order is written, the order arrived and its answer lost: the flag follows it there, and no end is recorded for 60 s.
  const late = conductProject(['[ ] ee'], ['ee']);
  let said = null;
  const out = conducted(conductOn(late, { ssh: lost(farSsh({ onOrder: () => { said = stopOn(late); } }), 'item-order') }));
  assert.equal(jsonOf(said.stdout).end, null);
  assert.deepEqual([ordersOf(out), out.end, farRun(late).stopping], [[], null, true]);
  assert.equal(conducted(conductOn(late, { ssh: farSsh() })).end, null, 'within 60 s');
  ageMark(late);
  LOOP.updateRun(runFilePath(late.other), (cur) => { cur.stopping = false; return cur; });
  assert.equal(conducted(conductOn(late, { ssh: farSsh() })).end?.why, 'stopped');
  assert.equal(farRun(late).stopping, true, 'the flag was sent again');

  // Start anyway's permission outlives a write that fails, and ends with the one that starts.
  const anyway = conductProject(['[ ] ee'], ['ee'], { anyway: ['ee'] });
  assert.deepEqual(ordersOf(conducted(conductOn(anyway, { ssh: farSsh({ load: 95, orderFails: RESET }) }))), []);
  assert.deepEqual(fileOf(anyway.main).anyway, ['ee'], 'the permission stays');
  assert.deepEqual(ordersOf(conducted(conductOn(anyway, { ssh: farSsh({ load: 95 }) }))), ['ee']);
  assert.deepEqual(fileOf(anyway.main).anyway, []);

  // An order another call wrote while the machine was asked is not touched.
  const other = conductProject(['[ ] ee'], ['ee']);
  const theirs = orderOf('local_ee', { at: ago(1000) });
  conducted(conductOn(other, { ssh: farSsh({ orderFails: RESET, onOrder: () => patchMain(other, (run) => { run.orders.ee = theirs; }) }) }));
  assert.deepEqual(fileOf(other.main).orders.ee, theirs);
});

// Invariant (AC-7): the remote item is ordered by the load and the places of its own machine: loaded here and free there orders it; loaded there, or no place there, does not; start anyway does. Layer: `conductCmd`, `orderReady`. Suite: this file.
test('remote-items AC-7 conduct: loaded here and free there orders the remote item; loaded there, or no place there, does not; start anyway does', () => {
  const attempt = ({ here = 10, there = 10, places = 2, held = false, anyway = false }) => {
    const t = conductProject(['[ ] ee'], ['ee'], anyway ? { anyway: ['ee'] } : {});
    patchMain(t, (run) => { run.items.ee.remote.places = places; });
    if (held) putFar(t, { claims: tookPlace() });
    return { t, out: conducted(conductOn(t, { ssh: farSsh({ load: there }), load: here, machines: machinesAt(t.other, places) })) };
  };
  const loadedHere = attempt({ here: 95 });
  assert.deepEqual(ordersOf(loadedHere.out), ['ee'], 'loaded here, free there');
  assert.equal(farRun(loadedHere.t).orders.ee.session, 'local_ee');
  const loadedThere = attempt({ there: 95 });
  assert.deepEqual(ordersOf(loadedThere.out), [], 'loaded there');
  assert.equal(Object.hasOwn(fileOf(loadedThere.t.main).orders, 'ee'), false);
  assert.equal(existsSync(runFilePath(loadedThere.t.other)), false, 'loaded there: nothing is written there');
  const noPlace = attempt({ places: 1, held: true });
  assert.deepEqual(ordersOf(noPlace.out), [], 'no place there');
  assert.equal(Object.hasOwn(fileOf(noPlace.t.main).orders, 'ee'), false);
  const anyway = attempt({ there: 95, anyway: true });
  assert.deepEqual(ordersOf(anyway.out), ['ee'], 'start anyway over the load there');
  assert.equal(farRun(anyway.t).orders.ee.session, 'local_ee');
});

// Invariant (AC-7): a remote order takes no place of this machine: with one place here the remote item and the local item are both ordered. Layer: `conductCmd`, `orderReady`. Suite: this file.
test('remote-items AC-7 conduct: a remote order takes no place of this machine', () => {
  const t = conductProject(['[ ] ee', '[ ] ll'], ['ee'], { places: 1 });
  const out = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(ordersOf(out), ['ee', 'll']);
  assert.deepEqual(Object.keys(fileOf(t.main).orders), ['ee', 'll']);
});

// Invariant (AC-4): a machine that does not answer as the run needs gives one line for all its items, and each gets no order and no wake-up on that turn, start anyway included; a local item is still ordered. Layer: `conductCmd`, `remoteAnswersOf`. Suite: this file.
test('remote-items AC-4 conduct: a silent machine gives one line, and its items no order and no wake on that turn', () => {
  const t = conductProject(['[ ] e1', '[ ] e2', '[ ] ll'], ['e1', 'e2'], {
    anyway: ['e1'],
    orders: { e2: { at: ago(40 * 60_000), session: 'local_e2', claimedAt: ago(30 * 60_000) } }, // taken up: a wake-up is due for a local item
  });
  const calls = [];
  const out = conducted(conductOn(t, { ssh: (host, argv, options) => { calls.push({ host, argv }); return silentSsh(options); } }));
  assert.deepEqual(ordersOf(out), ['ll'], 'only the local item is ordered');
  assert.deepEqual(ofKind(out, 'wake'), [], 'no wake-up');
  const line = render('en', 'roadmap-order-machine-silent', { machine: FAR, error: 'ssh: connect to host avel port 22: no route to host' });
  assert.equal(JSON.stringify(out).split(JSON.stringify(line).slice(1, -1)).length - 1, 1, 'one line for the machine');
  assert.deepEqual(probeVerbs(calls), ['item-facts'], 'the machine is asked once');
  const run = fileOf(t.main);
  assert.deepEqual([Object.hasOwn(run.orders, 'e1'), Object.hasOwn(run.wakes, 'e2')], [false, false]);
  assert.equal(existsSync(runFilePath(t.other)), false);

  // A machine with no pack, or another version of it, is said with the probe's own words.
  for (const [name, options, error] of [
    ['pack missing', { installed: false }, 'the devkit-openspec pack is not installed here'],
    ['pack version', { version: '9.9.9' }, `the devkit-openspec pack installed here is at 9.9.9, not at ${PACK}`],
  ]) {
    const unfit = conductProject(['[ ] ee', '[ ] ll'], ['ee']);
    const said = conducted(conductOn(unfit, { ssh: localSsh([], options) }));
    assert.deepEqual(ordersOf(said), ['ll'], name);
    assert.ok(said.lines.includes(render('en', 'roadmap-order-machine-silent', { machine: FAR, error })), `${name}: ${JSON.stringify(said.lines)}`);
  }

  // A machine whose loop answers with an error is said with that error.
  const folder = emptyFolder();
  const errored = conductProject(['[ ] ee', '[ ] ll'], ['ee']);
  const told = conducted(conductOn(errored, { ssh: packSsh(), machines: machinesAt(folder) }));
  assert.deepEqual(ordersOf(told), ['ll']);
  assert.ok(told.lines.includes(render('en', 'roadmap-order-machine-silent', { machine: FAR, error: `no openspec/ folder found from ${folder}` })), JSON.stringify(told.lines));
});

// Invariant (AC-4): an answer whose `load` or `taken` is not a number is a silent machine, as one that does not answer: its items get no order and no wake-up, one line names the machine with the words "the answer holds no load and places", and a local item is still ordered. Layer: `conductCmd`, `remoteFactsOf`. Suite: this file.
test('remote-items AC-4 conduct: an answer with a non-numeric load or places is a silent machine', () => {
  // The same machine's answer with one key set to a value that is not a number.
  const garbled = (patch) => {
    const inner = farSsh();
    return (host, argv, options) => {
      const r = inner(host, argv, options);
      if (argv[3] !== 'item-facts' || r.status !== 0) return r;
      return { ...r, stdout: `${JSON.stringify({ ...JSON.parse(r.stdout), ...patch })}\n` };
    };
  };
  const taken = { at: ago(40 * 60_000), session: 'local_e2', claimedAt: ago(30 * 60_000) }; // taken up: a wake-up is due for a local item
  const line = render('en', 'roadmap-order-machine-silent', { machine: FAR, error: 'the answer holds no load and places' });
  const attempt = (patch) => {
    const t = conductProject(['[ ] e1', '[ ] e2', '[ ] ll'], ['e1', 'e2'], { anyway: ['e1'], orders: { e2: taken } });
    return { t, out: conducted(conductOn(t, { ssh: garbled(patch) })) };
  };
  for (const [name, patch] of [['load', { load: 'high' }], ['taken', { taken: 'two' }]]) {
    const { t, out } = attempt(patch);
    assert.deepEqual(ordersOf(out), ['ll'], `${name}: only the local item is ordered, start anyway included`);
    assert.deepEqual(ofKind(out, 'wake'), [], `${name}: no wake-up`);
    assert.equal(JSON.stringify(out).split(JSON.stringify(line).slice(1, -1)).length - 1, 1, `${name}: one line for the machine`);
    const run = fileOf(t.main);
    assert.deepEqual([Object.hasOwn(run.orders, 'e1'), Object.hasOwn(run.wakes, 'e2')], [false, false], `${name}: nothing recorded here`);
    assert.equal(existsSync(runFilePath(t.other)), false, `${name}: nothing written there`);
  }
  // The negative: the same run with an answer whose numbers are numbers orders the remote item.
  const whole = conductProject(['[ ] e1', '[ ] ll'], ['e1']);
  assert.deepEqual(ordersOf(conducted(conductOn(whole, { ssh: garbled({}) }))), ['e1', 'll'], 'negative: a whole answer orders it');
});

// Invariant (AC-3, AC-5): the wake-up of a remote item is the key its machine gives, sent with the remote hooks and `--remote`, not given again for the same key before 30 minutes and given after them. Layer: `conductCmd`, `wakeDue`. Suite: this file.
test('remote-items AC-3 conduct: a wake key there gives one wake with the remote hooks, none again for the same key before 30 minutes, one after', () => {
  const taken = { at: ago(40 * 60_000), session: 'local_ee', claimedAt: ago(25 * 60_000) };
  const t = conductProject(['[ ] ee'], ['ee'], { orders: { ee: taken } });
  const HOLD_AT = ago(20 * 60_000);
  putFar(t, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) }, orders: { ee: taken }, holds: { ee: { kind: 'github', at: HOLD_AT, recheckAt: null, params: {} } } });
  const key = `local_ee|github@${HOLD_AT}`;
  const wake = { kind: 'wake', change: 'ee', to: 'local_ee', message: newsOf('ee', MARKER, { hooks: FAR_HOOKS, remote: true }), summary: SUMMARY('ee') };
  const first = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(ordersOf(first), []);
  assert.deepEqual(ofKind(first, 'wake'), [wake], 'the first moment: one wake');
  assert.equal(fileOf(t.main).wakes.ee.key, key);
  assert.deepEqual(ofKind(conducted(conductOn(t, { ssh: farSsh() })), 'wake'), [], 'the same key at once: none');
  patchMain(t, (run) => { run.wakes.ee.at = ago(31 * 60_000); });
  assert.deepEqual(ofKind(conducted(conductOn(t, { ssh: farSsh() })), 'wake'), [wake], 'the same key after 30 minutes: one');
  assert.equal(fileOf(t.main).wakes.ee.key, key);
});

// Invariant (AC-7): an order the item's session took up on its machine is not given again after 30 minutes, and one it did not take up is given again; under 30 minutes none is. Layer: `conductCmd`, `orderReady` (r5). Suite: this file.
test('remote-items AC-7 conduct: an order taken up there is not given again after 30 minutes', () => {
  const attempt = (orderAge, farClaimedAt) => {
    const t = conductProject(['[ ] ee'], ['ee'], { orders: { ee: { at: ago(orderAge), session: 'local_ee', claimedAt: null } } });
    putFar(t, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) }, orders: { ee: { at: ago(orderAge), session: 'local_ee', claimedAt: farClaimedAt } } });
    return ordersOf(conducted(conductOn(t, { ssh: farSsh() })));
  };
  assert.deepEqual(attempt(40 * 60_000, ago(35 * 60_000)), [], 'taken up there: not given again');
  assert.deepEqual(attempt(40 * 60_000, null), ['ee'], 'not taken up there: given again');
  assert.deepEqual(attempt(10 * 60_000, null), [], 'under 30 minutes: not given again');

  // What the machine holds under another marker is an old session's: its `claimedAt` and its wake key say nothing of this item.
  const underOld = (orderHere) => {
    const t = conductProject(['[ ] ee'], ['ee'], { orders: { ee: orderHere } });
    putFar(t, {
      queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_old', marker: OLD_MARKER }) },
      orders: { ee: orderOf('local_old', { claimedAt: ago(35 * 60_000) }) },
      holds: { ee: { kind: 'github', at: ago(20 * 60_000), recheckAt: null, params: {} } },
    });
    return conducted(conductOn(t, { ssh: farSsh() }));
  };
  assert.deepEqual(ordersOf(underOld(orderOf('local_ee', { at: ago(40 * 60_000) }))), ['ee'], 'its claimedAt is not read');
  const taken = underOld(orderOf('local_ee', { at: ago(10 * 60_000), claimedAt: ago(9 * 60_000) }));
  assert.deepEqual([ordersOf(taken), ofKind(taken, 'wake')], [[], []], 'its wake key is not read');
});

// Invariant (AC-6): the waiting rename of an idle remote item's session and the done rename of an archived one name its host, a local item's rename still names this machine. Layer: `conductCmd`, `titlesOf`. Suite: this file.
test('remote-items AC-6 conduct: the waiting and the done renames of a remote item name its host', () => {
  const record = (id) => ({ session: `local_${id}`, title: `devkit: ${id}`, at: ago(10 * 60_000) });
  const waiting = (machine, id) => sessionTitleOf({ mark: TITLE_MARK.waiting, machine, stage: 'open', id, lang: 'en' });
  const t = conductProject(['[ ] ee', '[ ] ll'], ['ee'], { titles: { ee: record('ee'), ll: record('ll') } });
  const out = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(ofKind(out, 'rename'), [
    { kind: 'rename', change: 'ee', to: 'local_ee', title: waiting(FAR, 'ee') },
    { kind: 'rename', change: 'll', to: 'local_ll', title: waiting(thisMachine(), 'll') },
  ], 'the waiting titles');
  assert.ok(waiting(FAR, 'ee').includes(FAR));
  assert.equal(fileOf(t.main).titles.ee.title, waiting(FAR, 'ee'), 'recorded');
  // The same item archived: the done title names its host.
  const over = conductProject(['[ ] ee', '[ ] ll'], ['ee'], { titles: { ee: record('ee') } });
  mkdirSync(join(over.main, 'openspec', 'changes', 'archive', '2026-12-12-ee'), { recursive: true });
  writeFileSync(join(over.main, 'openspec', 'changes', 'archive', '2026-12-12-ee', 'proposal.md'), '# ee\n');
  const done = conducted(conductOn(over, { ssh: farSsh() }));
  assert.deepEqual(ofKind(done, 'rename'), [{ kind: 'rename', change: 'ee', to: 'local_ee', title: sessionTitleOf({ mark: TITLE_MARK.done, machine: FAR, stage: 'retro', key: null, id: 'ee', lang: 'en' }) }], 'the done title');
});

// Invariant (AC-9): no machine is asked when no item of the run is remote, whatever else the run holds: a run of local items, a run typed with no machines setting (its items record no machine) and a remote item that is over. Layer: `conductCmd`, `remoteAnswersOf`. Suite: this file.
test('remote-items AC-9 conduct: with no remote item, or no machines setting, no machine is asked', () => {
  const calls = [];
  const local = conductProject(['[ ] a', '[ ] b'], []);
  assert.deepEqual(ordersOf(conducted(conductOn(local, { ssh: spyOf(calls) }))), ['a', 'b'], 'local items are ordered as before');
  // A run typed with no `machines` setting records no machine, whatever claims origin holds.
  const unset = projectOf(['[ ] ee'], { ee: FAR });
  putRun(unset.main, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) } });
  conducted(conductOn(unset, { ssh: spyOf(calls) }));
  // A remote item that is over has no live session to order or wake.
  const over = conductProject(['[ ] ee', '[ ] ll'], ['ee']);
  mkdirSync(join(over.main, 'openspec', 'changes', 'archive', '2026-12-12-ee'), { recursive: true });
  writeFileSync(join(over.main, 'openspec', 'changes', 'archive', '2026-12-12-ee', 'proposal.md'), '# ee\n');
  conducted(conductOn(over, { ssh: spyOf(calls) }));
  assert.deepEqual(calls, [], 'no call to any machine');
});

// ---------------------------------------------------------------- D-1, D-7, D-8: the restart of a remote item, end to end

// Invariant (AC-3): after the typed run gave a remote item a new session (its order and wake dropped here), `conduct` orders it again, `item-order` writes the new marker and order over the old ones there, the new session claims and the old one only waits. Layer: `conductCmd`, `itemOrderCmd`, `itemTurnCmd`. Suite: this file.
test('remote-items AC-3 conduct and item-turn: the restarted remote item is ordered again, the new marker and order are written there, the new session claims and the old one waits', () => {
  const NEW_MARKER = 'aaaaaaaaaaaaaaaa';
  const t = conductProject(['[ ] ee'], ['ee'], { items: { ee: { session: 'local_new', marker: NEW_MARKER } } });
  // The machine still holds the old session's marker, order and live claim.
  putFar(t, {
    queue: ['ee'], places: 2,
    items: { ee: ITEM({ session: 'local_old', marker: OLD_MARKER }) },
    orders: { ee: { at: ago(60 * 60_000), session: 'local_old', claimedAt: ago(50 * 60_000) } },
    claims: { ee: { session: 'local_old', at: ago(3_600_000), heartbeat: ago(60_000) } },
  });
  // 1. conduct orders the item again, by the new marker.
  const out = conducted(conductOn(t, { ssh: farSsh() }));
  assert.deepEqual(out.actions, [{ kind: 'order', change: 'ee', to: 'local_new', message: newsOf('ee', NEW_MARKER, { hooks: FAR_HOOKS, remote: true }), summary: SUMMARY('ee') }]);
  const far = farRun(t);
  assert.deepEqual([far.items.ee.marker, far.items.ee.session], [NEW_MARKER, 'local_new'], 'the new marker is written there');
  assert.deepEqual({ ...far.orders.ee, at: 'x' }, { at: 'x', session: 'local_new', claimedAt: null }, 'and the new order');
  assert.equal(Object.hasOwn(far.claims, 'ee'), false, 'the old session\'s claim is gone');
  // 2. The new session's first turn on that machine claims.
  const turn = (marker, session) => turnOut(cmd(t.other, ['item-turn', '--roadmap', 'default', '--change', 'ee', '--marker', marker, '--session', session, ...FLAGS, '--remote']));
  const claim = turn(NEW_MARKER, 'local_new');
  assert.equal(claim.claim?.change, 'ee', JSON.stringify(claim));
  assert.equal(farRun(t).claims.ee.session, 'local_new');
  assert.equal(typeof farRun(t).orders.ee.claimedAt, 'string');
  // 3. The old session's turn only waits and writes nothing.
  const before = rawOf(t.other);
  const old = turn(OLD_MARKER, 'local_old');
  assert.deepEqual([old.wait, old.claim], ['order', undefined]);
  assert.equal(rawOf(t.other), before);
});

// ---------------------------------------------------------------- the real-run cases on the fake host (ADR [item-sessions-other-machines-remote-proof])

// Invariant (AC-8): typed again, a refused and a lost remote record each get a new start on their host; `lost` keeps the record's `remote`, and the run drops the lost item's order and wake here. Layer: `lostCmd`, `runCmd`. Suite: this file.
test('remote-items AC-8 run: a refused and a lost remote record typed again each get a new start on its host, and the lost one\'s order and wake here are dropped', () => {
  const t = projectOf(['[ ] lo', '[ ] rf'], {});
  putRun(t.main, {
    queue: ['lo', 'rf'], places: 2,
    items: {
      lo: ITEM({ session: 'local_lo', remote: entryAt(t.other) }),
      rf: ITEM({ session: null, marker: 'bbbbbbbbbbbbbbbb', refused: 'no such connection', remote: entryAt(t.other) }),
    },
    orders: { lo: { at: ago(9 * 60_000), session: 'local_lo', claimedAt: null } },
    wakes: { lo: { at: ago(8 * 60_000), key: 'k' } },
  });
  assert.equal(cmd(t.main, ['lost', '--change', 'lo', '--lang', 'en']).code, 0);
  const lost = fileOf(t.main).items.lo;
  assert.equal(typeof lost.lost, 'string');
  assert.deepEqual(lost.remote, entryAt(t.other), '`lost` keeps the machine');
  const r = runOn(t, { ssh: packSsh(), extra: ['--live', 'local_lo'] }); // a lost session is started again even when the host lists it
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(startsOf(r).map((s) => [s.change, s.input.target, s.input.host, s.input.cwd]), [['lo', 'ssh', FAR, t.other], ['rf', 'ssh', FAR, t.other]]);
  const run = fileOf(t.main);
  for (const id of ['lo', 'rf']) assert.deepEqual([run.items[id].session, run.items[id].lost, run.items[id].refused, run.items[id].remote], [null, null, null, entryAt(t.other)], id);
  assert.notEqual(run.items.lo.marker, MARKER);
  assert.notEqual(run.items.rf.marker, 'bbbbbbbbbbbbbbbb');
  assert.deepEqual([Object.hasOwn(run.orders, 'lo'), Object.hasOwn(run.wakes, 'lo')], [false, false]);
});

// Invariant (AC-8): typed again while the machine of a kept remote session is silent, a `--live` flag naming it keeps it with no call to the machine and no silent line. Layer: `runCmd`, `sessionNeed`. Suite: this file.
test('remote-items AC-8 run: typed again with --live naming a kept remote session while its machine is silent, nothing is asked and no silent line is said', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  assert.equal(runOn(t, { ssh: packSsh() }).code, 0);
  assert.equal(cmd(t.main, ['started', '--roadmap', 'default', ...FLAGS], { stdin: JSON.stringify([{ change: 'ee', session: 'local_e' }]) }).code, 0);
  const calls = [];
  const r = runOn(t, { ssh: spyOf(calls), extra: ['--live', 'local_e'] });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(calls, [], 'no call to any machine');
  const line = render('en', 'roadmap-no-session-silent', { id: 'ee', machine: FAR, error: 'ssh: connect to host avel port 22: no route to host' });
  assert.ok(!r.stdout.includes(line), r.stdout);
  assert.ok(!r.stdout.includes('did not answer'), r.stdout);
  assert.deepEqual([startsOf(r), jsonOf(r.stdout).noSession], [[], []]);
  assert.equal(fileOf(t.main).items.ee.session, 'local_e', 'the session stays kept');
});

// Invariant (AC-2): an item of an unlisted machine typed twice gets the same line each time, and neither run records it or asks a machine. Layer: `runCmd`. Suite: this file.
test('remote-items AC-2 run: an unlisted item typed twice gets the same unlisted line each time and nothing recorded', () => {
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const calls = [];
  const line = render('en', 'roadmap-no-session-unlisted', { id: 'ee', machine: FAR });
  for (const attempt of ['first', 'second']) {
    const r = runOn(t, { ssh: spyOf(calls), machines: machinesUnlisted });
    assert.equal(r.code, 0, `${attempt}: ${r.stdout}`);
    assert.deepEqual(jsonOf(r.stdout).noSession, [{ change: 'ee', why: 'machine-unlisted' }], attempt);
    assert.equal(r.stdout.split(line).length - 1, 1, `${attempt}: one line`);
    assert.deepEqual(startsOf(r), [], attempt);
    assert.deepEqual(Object.keys(fileOf(t.main).items), [], `${attempt}: nothing recorded`);
  }
  assert.deepEqual(calls, [], 'no call to any machine');
});

// Invariant (AC-1): with the host listed, a placed record naming it gives way to a folder of the change here (a local start) and, with no folder, gives a start on that host. Layer: `runCmd` over `itemPlaceOf`. Suite: this file.
test('remote-items AC-1 run: with the host listed, a placed record naming it and a folder here give a local start, and with no folder a start on that host', () => {
  const attempt = (folderHere) => {
    const t = projectOf(['[ ] ee'], {});
    if (folderHere) addOpen(t.main, 'ee');
    putRun(t.main, { placed: { ee: { machine: FAR, at: ago(5 * 60_000) } } });
    const calls = [];
    const r = runOn(t, { ssh: packSsh(calls) });
    assert.equal(r.code, 0, r.stdout);
    const [s] = startsOf(r);
    assert.equal(s.change, 'ee');
    return { t, input: s.input, calls, item: fileOf(t.main).items.ee };
  };
  const local = attempt(true);
  assert.deepEqual(Object.keys(local.input), LOCAL_KEYS, 'folder here: no target, host or cwd');
  assert.equal(Object.hasOwn(local.item, 'remote'), false);
  assert.deepEqual(local.calls, [], 'folder here: no machine is asked');
  const remote = attempt(false);
  assert.deepEqual([remote.input.target, remote.input.host, remote.input.cwd], ['ssh', FAR, remote.t.other], 'no folder: a start on the host');
  assert.deepEqual(remote.item.remote, entryAt(remote.t.other));
});

// Invariant (AC-6): the board reads a remote item whose session is marked lost as having no session on its host, with the command; the same record not lost has one. Layer: the board's `boardPlaces`. Suite: this file.
test('remote-items AC-6 board: a remote item whose session is lost reads has no session on its host with the command', () => {
  const project = (lost) => {
    const t = projectOf(['[ ] aa'], { aa: FAR });
    putRun(t.main, { queue: ['aa'], places: 1, items: { aa: ITEM({ session: 'local_a', lost, remote: entryAt(t.other) }) } });
    return t.main;
  };
  const lost = project(ago(60_000));
  const kept = project(null);
  for (const lang of ['en', 'pt-BR']) {
    const there = render(lang, 'remote.open', { machine: FAR });
    assert.equal(rowOf(lost, lang, 'aa'), `${there} · ${render(lang, 'running.item-no-session-on', { machine: FAR, command: '/devkit roadmap' })}`, `${lang}: lost`);
    assert.equal(rowOf(kept, lang, 'aa'), `${there} · ${render(lang, 'running.item-session-on', { machine: FAR })}`, `${lang}: not lost`);
  }
});

// Invariant (AC-3): an order the machine refuses because a run is typed there prints no order, stays out of this clone's file, leaves that machine's file as it was, and the unwritten line carries the refusal's run file and stop command. Layer: `conductCmd`, `orderRemote`, `itemOrderCmd`. Suite: this file.
test('remote-items AC-3 conduct: an order write refused because a run is typed there prints no order, keeps none here, and the unwritten line names that run file and the stop command', () => {
  const t = conductProject(['[ ] ee'], ['ee']);
  putRun(t.other, { places: 1 }); // `session: S1`, no `ended`: a run typed there
  const before = rawOf(t.other);
  const calls = [];
  const out = conducted(conductOn(t, { ssh: farSsh({ calls }) }));
  assert.deepEqual(probeVerbs(calls), ['item-facts', 'item-order'], 'the write was tried');
  assert.deepEqual(ordersOf(out), []);
  assert.equal(Object.hasOwn(fileOf(t.main).orders, 'ee'), false, 'no order kept here');
  const [start] = render('en', 'roadmap-order-unwritten', { id: 'ee', machine: FAR, error: '\0' }).split('\0');
  const said = out.lines.filter((line) => line.startsWith(start));
  assert.equal(said.length, 1, JSON.stringify(out.lines));
  assert.ok(said[0].includes(basename(runFilePath(t.other))), said[0]);
  assert.match(said[0], /\/devkit roadmap stop/);
  assert.equal(rawOf(t.other), before, 'the file there is byte for byte as it was');

  // After another order, the earlier one is kept, its mark included: its own write is still unknown.
  const earlier = orderOf('local_ee', { at: ago(40 * 60_000), unconfirmed: ago(20 * 60_000) });
  const redo = conductProject(['[ ] ee'], ['ee'], { orders: { ee: earlier } });
  putRun(redo.other, { places: 1 });
  const kept = conducted(conductOn(redo, { ssh: farSsh() }));
  assert.deepEqual([ordersOf(kept), fileOf(redo.main).orders.ee], [[], earlier]);
  // A file there that another call holds locked: nothing was written, so no order is kept.
  const locked = conductProject(['[ ] ee'], ['ee']);
  mkdirSync(dirname(runFilePath(locked.other)), { recursive: true });
  writeFileSync(RUN_FILE.runLockPath(runFilePath(locked.other)), '');
  const busy = conducted(conductOn(locked, { ssh: farSsh() }));
  assert.equal(Object.hasOwn(fileOf(locked.main).orders, 'ee'), false);
  assert.ok(busy.lines.some((line) => line.startsWith(start) && line.includes('locked by another call')), JSON.stringify(busy.lines));
});

// Invariant (AC-1): the run's own record of an item's machine wins over a placed record naming another host, listed or not (D-1, rule 2 over rule 3). Layer: `itemPlaceOf`. Suite: this file.
test('remote-items AC-1 place: the run\'s own record wins over a placed record naming another host', () => {
  const machines = [MACHINES[0], { host: NEAR, folder: '/srv/near', places: 1 }];
  const both = (recorded, placed) => runWith({ items: { e: ITEM({ session: null, remote: { ...REMOTE_RECORD, host: recorded } }) }, placed: { e: { machine: placed, at: null } } });
  const place = (recorded, placed) => placeOf(both(recorded, placed), 'e', { machines, remote: never });
  assert.deepEqual(place(FAR, NEAR), { kind: 'remote', entry: machines[0] });
  assert.deepEqual(place(NEAR, FAR), { kind: 'remote', entry: machines[1] });
  assert.deepEqual(place(FAR, 'other'), { kind: 'remote', entry: machines[0] }, 'an unlisted placed record is not read');
});

// ---------------------------------------------------------------- phase 5 (review round 1, design D-13 to D-19): helpers

const FAR_CLAIM = () => ({ session: 'sg', at: ago(3_600_000), heartbeat: ago(60_000) });
const STALE_CLAIM = () => ({ session: 'sg', at: ago(6 * 3_600_000), heartbeat: ago(3 * 3_600_000) });
const ENDED = () => ({ why: 'done', at: ago(60_000), task: null });
const loadHold = () => ({ kind: 'load', at: ago(20 * 60_000), recheckAt: null, params: {} });
const orderOf = (session, over = {}) => ({ at: ago(60_000), session, claimedAt: null, ...over });
// The start of a message up to `param`: the ids of `{list}` and the command are matched apart from it.
const prefixOf = (key, params, param) => render('en', key, { list: '', command: '', ...params, [param]: '\0' }).split('\0')[0];
const archiveHere = (root, id) => {
  mkdirSync(join(root, 'openspec', 'changes', 'archive', `2026-12-12-${id}`), { recursive: true });
  writeFileSync(join(root, 'openspec', 'changes', 'archive', `2026-12-12-${id}`, 'proposal.md'), `# ${id}\n`);
};
// The owner's typed stop, the run typed again and the owner's start anyway, in this clone.
const stopOn = (t, { ssh = packSsh(), machines = machinesAt(t.other) } = {}) => cmd(t.main, ['run', ...FLAGS, '--session', 'S1', '--machines', machines], { stdin: 'stop', ssh });
const againOn = (t, { ssh = packSsh(), extra = [] } = {}) => cmd(t.main, ['run', ...FLAGS, '--session', 'S1', '--machines', machinesAt(t.other), ...extra], { ssh });
const anywayOn = (t, { ssh, machines = machinesAt(t.other) }) => cmd(t.main, ['next', ...FLAGS, '--machines', machines, '--start-anyway'], { ssh });
// The other machine with a load a test sets, for the verbs whose answer the probe cannot be told the load of: the probe runs against an installation whose loop only says what it was called with, and that call is then made in-process.
function atLoad(load, calls = []) {
  const pack = tmpFolder('devkit-remote-items-echo-');
  mkdirSync(join(pack, 'hooks'), { recursive: true });
  writeFileSync(join(pack, 'hooks', 'roadmap-loop.mjs'), "process.stdout.write(JSON.stringify({ version: 1, argv: process.argv.slice(2) }) + '\\n');\n");
  const echo = localSsh([], { version: PACK, installPath: pack });
  const real = packSsh();
  return (host, argv, options) => {
    calls.push({ host, argv });
    if (argv[3] !== 'item-anyway') return real(host, argv, options);
    const said = echo(host, argv, options);
    if (said.status !== 0) return said;
    const r = cmd(argv[4], JSON.parse(said.stdout).argv, { load });
    if (r.code !== 0) return { status: r.code, stdout: r.stdout, stderr: r.stderr };
    return { status: 0, stdout: `${JSON.stringify({ ...JSON.parse(r.stdout), pack: { hooks: FAR_HOOKS, version: PACK } })}\n`, stderr: '' };
  };
}

// ---------------------------------------------------------------- D-13, D-14: an ended run file, the item's own share and no wake beside an order

// Invariant (AC-3): an order over an ended run's file makes a run under way with the order's places and nothing of the old run, keeps the train's record and another id's live claim, drops the ordered id's own claim, and a second order is not refused. Layer: `run-file.mjs#afterEnd`, `itemOrderCmd`. Suite: this file.
test('remote-items AC-3 item-order: an ended run\'s file becomes a run under way with the order\'s places and nothing of the old run', () => {
  const t = projectOf(['[ ] e'], {});
  const train = { claim: { session: 'tr', at: ago(3_600_000), heartbeat: ago(60_000) }, hold: null };
  putRun(t.other, {
    places: 5, stopping: true, anyway: ['e'], ended: ENDED(), queue: ['old', 'e'], train,
    items: { old: ITEM({ session: 'local_old' }), e: ITEM({ session: 'local_old', marker: 'eeeeeeeeeeeeeeee' }) },
    orders: { old: orderOf('local_old') }, holds: { e: loadHold() }, claims: { g: FAR_CLAIM(), e: FAR_CLAIM() },
  });
  const trainBefore = farRun(t).train;
  const r = askOrder(t, packSsh());
  assert.equal(r.ok, true, JSON.stringify(r));
  const run = farRun(t);
  assert.deepEqual([RUN_FILE.isConducted(run), conductedOf(t.other)], [true, true]);
  assert.deepEqual([run.places, run.session, run.ended, run.stopping], [2, null, null, false]);
  assert.deepEqual([run.holds, run.anyway, run.queue], [{}, [], ['e']]);
  assert.deepEqual([Object.keys(run.items), Object.keys(run.orders), run.items.e.marker], [['e'], ['e'], MARKER]);
  assert.deepEqual(run.train, trainBefore, 'the train\'s record is kept');
  assert.deepEqual(Object.keys(run.claims), ['g'], 'another id\'s live claim is kept and the ordered id\'s is dropped');
  assert.equal(askOrder(t, packSsh(), { id: 'f' }).ok, true, 'a second order is not refused as run-typed-there');
});

// Invariant (AC-7): an ended file reads as a fresh one, and `item-facts` says for each id whether its claim is live and whether it is counted in `taken`. Layer: `itemFactsCmd`. Suite: this file.
test('remote-items AC-7 item-facts: an ended file reads as fresh, and live and counted say what the id holds', () => {
  const t = projectOf(['[ ] e'], {});
  const facts = () => JSON.parse(cmd(t.other, ['item-facts', '--roadmap', 'default', '--load-limit', '80', '--change', 'c', '--change', 'p', '--change', 's', '--change', 'n'], {}).stdout);
  putFar(t, { places: 3, queue: ['p'], ended: ENDED(), items: { p: ITEM({ session: 'local_p' }) }, orders: { p: orderOf('local_p') } });
  const over = facts();
  assert.deepEqual([over.taken, over.ran], [0, false], 'a leftover pending order of the ended run is not counted');
  assert.deepEqual([over.items.p.marker, over.items.p.counted], [null, false]);
  putFar(t, {
    places: 3, queue: ['c', 'p', 's', 'n'],
    items: { c: ITEM({ session: 'local_c' }), p: ITEM({ session: 'local_p' }), s: ITEM({ session: 'local_s' }) },
    orders: { p: orderOf('local_p') }, claims: { c: FAR_CLAIM(), s: STALE_CLAIM() },
  });
  const { items, taken } = facts();
  assert.equal(taken, 2);
  const said = (id) => [items[id].live, items[id].counted];
  assert.deepEqual(said('c'), [true, true], 'a live claim');
  assert.deepEqual(said('p'), [false, true], 'a pending order');
  assert.deepEqual(said('s'), [false, false], 'a stale claim');
  assert.deepEqual(said('n'), [false, false], 'no record');
});

// Invariant (AC-3): the same order again leaves one queue entry and the live claim, and clears `stopping`. Layer: `itemOrderCmd`. Suite: this file.
test('remote-items AC-3 item-order: a repeat leaves one queue entry and a live claim, and clears stopping', () => {
  const t = projectOf(['[ ] e'], {});
  assert.equal(askOrder(t, packSsh()).ok, true);
  LOOP.updateRun(runFilePath(t.other), (cur) => { cur.claims.e = { ...FAR_CLAIM(), session: 'local_e' }; cur.stopping = true; return cur; });
  assert.equal(askOrder(t, packSsh()).ok, true);
  const run = farRun(t);
  assert.deepEqual([run.queue, run.claims.e?.session, run.stopping], [['e'], 'local_e', false]);
});

// Invariant (AC-1): the row of a remote item with no folder here names its machine, claimed or only placed, also while the run stops; a wait for `after:` wins, a lost session wins, and block, group and machine stay. Layer: `boardPlaces`, `stateRow`. Suite: this file.
test('remote-items AC-1 board: a remote item with no folder here, claimed or only placed, names its machine while the run stops, keeps queue.after while it waits, and keeps its block and group', () => {
  const jsonRowOf = (root, lang, id) => {
    const out = JSON.parse(boardText(root, lang, { extra: ['--board'] }));
    for (const [group, rows] of Object.entries(out.roadmaps.find((x) => x.name === 'default').groups)) {
      const row = rows.find((x) => x.id === id);
      if (row) return [group, row.machine ?? null];
    }
    return null;
  };
  const words = (lang, key) => render(lang, key, { machine: FAR, command: '/devkit roadmap' });
  const stoppingAndNot = [[false, 'running.item-session-on'], [true, 'running.item-stopping-on']];

  // Only placed: no claim and no folder.
  const placed = projectWith(roadmapText('[ ] ee', '[ ] ll', '[ ] ww (after: ee)'));
  addOpen(placed, 'll');
  const record = (over = {}) => ITEM({ session: 'local_ee', remote: REMOTE_RECORD, ...over });
  const seed = (items, stopping) => putRun(placed, { queue: ['ee', 'll', 'ww'], places: 2, stopping, items: { ll: ITEM({ session: 'local_l', marker: 'bbbbbbbbbbbbbbbb' }), ...items } });
  for (const lang of ['en', 'pt-BR']) {
    seed({}, false);
    const base = { block: rowsOf(placed, lang).ee[0], json: jsonRowOf(placed, lang, 'ee') };
    for (const [stopping, key] of stoppingAndNot) {
      seed({ ee: record(), ww: record({ session: 'local_w' }) }, stopping);
      const rows = rowsOf(placed, lang);
      assert.deepEqual(rows.ee, [base.block, words(lang, key)], `${lang}: only placed, stopping ${stopping}`);
      assert.deepEqual(jsonRowOf(placed, lang, 'ee'), base.json, `${lang}: group and machine`);
      assert.equal(rows.ww[1], render(lang, 'queue.after', { after: 'ee' }), `${lang}: the wait wins`);
      assert.equal(rows.ll[1], render(lang, stopping ? 'running.item-stopping' : 'running.item-session'), `${lang}: a local item`);
    }
    for (const over of [{ lost: ago(60_000) }, { session: null }]) {
      seed({ ee: record(over) }, true);
      assert.equal(rowOf(placed, lang, 'ee'), words(lang, 'running.item-no-session-on'), `${lang}: ${JSON.stringify(Object.keys(over))} wins over the stop`);
    }
  }

  // Claimed on origin, with the machine's stage.
  const t = projectOf(['[ ] ee'], { ee: FAR });
  const withMachine = { extra: ['--machines', machinesAt(t.other)], ssh: localSsh() };
  for (const lang of ['en', 'pt-BR']) {
    putRun(t.main, { queue: ['ee'], places: 1, items: {} });
    const base = rowsOf(t.main, lang, withMachine).ee;
    const where = base[1].replace(new RegExp(` · ${FAR}$`), '');
    for (const [stopping, key] of stoppingAndNot) {
      putRun(t.main, { queue: ['ee'], places: 1, stopping, items: { ee: ITEM({ session: 'local_ee', remote: entryAt(t.other) }) } });
      assert.deepEqual(rowsOf(t.main, lang, withMachine).ee, [base[0], `${where} · ${words(lang, key)}`], `${lang}: claimed, stopping ${stopping}`);
    }
  }

  // A folder brought here after the start.
  const here = projectWith(roadmapText('[ ] ee'));
  addOpen(here, 'ee');
  for (const lang of ['en', 'pt-BR']) {
    for (const [stopping, key] of stoppingAndNot) {
      putRun(here, { queue: ['ee'], places: 1, stopping, items: { ee: ITEM({ session: 'local_ee', remote: REMOTE_RECORD }) } });
      assert.equal(rowOf(here, lang, 'ee'), words(lang, key), `${lang}: a folder here, stopping ${stopping}`);
    }
  }
});

// Invariant (AC-8): with one place there, a restarted item is ordered over its own old live claim, and not when another item holds the place, alone or beside the old claim. Layer: `orderReady`, `remoteFactsOf`. Suite: this file.
test('remote-items AC-8 conduct: with one place there, a restarted item is ordered over its old live claim, and not when another item holds the place', () => {
  const NEW_MARKER = 'aaaaaaaaaaaaaaaa';
  const attempt = (claims) => {
    const t = conductProject(['[ ] ee'], ['ee'], { items: { ee: { session: 'local_new', marker: NEW_MARKER } } });
    putFar(t, { queue: ['ee'], places: 1, items: { ee: ITEM({ session: 'local_old', marker: OLD_MARKER }) }, claims });
    return ordersOf(conducted(conductOn(t, { ssh: farSsh(), machines: machinesAt(t.other, 1) })));
  };
  const old = { session: 'local_old', at: ago(3_600_000), heartbeat: ago(60_000) };
  assert.deepEqual(attempt({ ee: old }), ['ee'], 'its own old claim');
  assert.deepEqual(attempt({ g: FAR_CLAIM() }), [], 'another\'s claim alone');
  assert.deepEqual(attempt({ g: FAR_CLAIM(), ee: old }), [], 'another\'s claim beside the old one');
});

// Invariant (AC-3): a restarted item gets its order and no wake-up in that call, whether the old claim there is stale or released. Layer: `conductCmd`, `remoteFactsOf`. Suite: this file.
test('remote-items AC-3 conduct: a restarted item gets its order and no wake, its old claim stale or released', () => {
  const NEW_MARKER = 'aaaaaaaaaaaaaaaa';
  for (const [name, claims] of [['stale', { ee: { ...STALE_CLAIM(), session: 'local_old' } }], ['released', {}]]) {
    const t = conductProject(['[ ] ee'], ['ee'], { items: { ee: { session: 'local_new', marker: NEW_MARKER } } });
    putFar(t, {
      queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_old', marker: OLD_MARKER }) },
      orders: { ee: { at: ago(60 * 60_000), session: 'local_old', claimedAt: ago(50 * 60_000) } }, claims,
    });
    const out = conducted(conductOn(t, { ssh: farSsh() }));
    assert.deepEqual(out.actions, [{ kind: 'order', change: 'ee', to: 'local_new', message: newsOf('ee', NEW_MARKER, { hooks: FAR_HOOKS, remote: true }), summary: SUMMARY('ee') }], name);
  }
});

// Invariant (AC-3, AC-7): a named roadmap and the load limit of the call reach the machine in both verbs, and the order is written in that roadmap's file there. Layer: `runCmd`, `conductCmd`, `machine-probe.mjs`. Suite: this file.
test('remote-items AC-3 run and conduct: a named roadmap and a load limit of 70 reach the machine', () => {
  const t = projectOf(['[ ] ll'], { ee: FAR });
  mkdirSync(join(t.main, 'openspec', 'roadmaps'), { recursive: true });
  writeFileSync(join(t.main, 'openspec', 'roadmaps', 'alpha.md'), roadmapText('[ ] ee'));
  commitAll(t.main, 'alpha');
  const flags = ['--lang', 'en', '--load-limit', '70'];
  const factsCall = [t.other, PACK, 'alpha', '70', 'ee'];
  const argvOf = (calls) => calls.map((c) => [c.argv[3], ...c.argv.slice(4).map(String)]);
  let calls = [];
  const r = cmd(t.main, ['run', ...flags, '--session', 'S1', '--machines', machinesAt(t.other)], { stdin: 'alpha', ssh: packSsh(calls) });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(argvOf(calls), [['item-facts', ...factsCall]]);
  assert.equal(cmd(t.main, ['started', '--roadmap', 'alpha', ...flags], { stdin: JSON.stringify([{ change: 'ee', session: 'local_e' }]) }).code, 0);
  const conductAt = (limit) => {
    calls = [];
    return conducted(cmd(t.main, ['conduct', '--roadmap', 'alpha', '--session', 'S1', '--lang', 'en', '--load-limit', limit, '--machines', machinesAt(t.other)], { load: 10, ssh: farSsh({ calls, load: 75 }) }));
  };
  assert.deepEqual(ordersOf(conductAt('70')), [], 'a load of 75 there holds at 70');
  assert.deepEqual(argvOf(calls), [['item-facts', ...factsCall]]);
  assert.deepEqual(ordersOf(conductAt('80')), ['ee'], 'and orders at 80');
  const { marker } = readRun(runFilePath(t.main, 'alpha')).items.ee;
  assert.deepEqual(argvOf(calls), [['item-facts', t.other, PACK, 'alpha', '80', 'ee'], ['item-order', t.other, PACK, 'alpha', 'ee', marker, 'local_e', '2']]);
  assert.equal(readRun(runFilePath(t.other, 'alpha')).orders.ee.session, 'local_e');
  assert.equal(existsSync(runFilePath(t.other)), false, 'nothing in the default roadmap\'s file');
  calls = [];
  const anyway = cmd(t.main, ['next', ...flags, '--roadmap', 'alpha', '--machines', machinesAt(t.other), '--start-anyway'], { ssh: packSsh(calls) });
  assert.equal(anyway.code, 0, anyway.stdout);
  assert.deepEqual(argvOf(calls).filter(([verb]) => verb === 'item-anyway'), [['item-anyway', t.other, PACK, 'alpha', '70', '2', 'ee', '-']]);
  calls = [];
  const stopped = cmd(t.main, ['run', ...flags, '--session', 'S1', '--machines', machinesAt(t.other)], { stdin: 'alpha stop', ssh: packSsh(calls) });
  assert.equal(stopped.code, 0, stopped.stdout);
  assert.deepEqual(argvOf(calls), [['item-stop', t.other, PACK, 'alpha', 'ee']]);
});

// ---------------------------------------------------------------- D-15: the stop

// A conducted run of the remote item `ee` with its order, and `ee` under way on its machine.
function orderedProject({ lines = ['[ ] ee'], remote = ['ee'], far = {}, ...over } = {}) {
  const t = conductProject(lines, remote, { orders: { ee: orderOf('local_ee', { claimedAt: ago(30_000) }) }, ...over });
  putFar(t, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) }, orders: { ee: orderOf('local_ee') }, ...far });
  return t;
}
const liveThere = () => ({ ee: { ...FAR_CLAIM(), session: 'local_ee' } });

// Invariant (AC-11): a live claim on the machine keeps the run stopping, and the first `conduct` after its release ends it; a local live claim keeps it too when the machine has none. Layer: `stopRemote`, `runCmd`, `conductCmd`. Suite: this file.
test('remote-items AC-11 stop: a live claim there keeps the run stopping, and the first conduct after its release ends it', () => {
  const t = orderedProject({ far: { claims: liveThere() } });
  const r = stopOn(t);
  assert.equal(r.code, 0, r.stdout);
  assert.equal(farRun(t).stopping, true);
  assert.deepEqual([jsonOf(r.stdout).end, fileOf(t.main).ended, fileOf(t.main).stopping], [null, null, true]);
  assert.equal(conducted(conductOn(t, { ssh: farSsh() })).end, null, 'still claimed there');
  LOOP.updateRun(runFilePath(t.other), (cur) => { delete cur.claims.ee; return cur; });
  assert.equal(conducted(conductOn(t, { ssh: farSsh() })).end?.why, 'stopped');
  assert.equal(fileOf(t.main).ended.why, 'stopped');
  const local = orderedProject({ lines: ['[ ] ee', '[ ] ll'], claims: { ll: { ...FAR_CLAIM(), session: 'local_ll' } } });
  const kept = stopOn(local);
  assert.deepEqual([jsonOf(kept.stdout).end, farRun(local).stopping], [null, true], 'a local live claim');

  // A stop within 60 s of an order not confirmed records no end; past them the end is recorded at once.
  const marked = (ms) => { const at = ago(ms); return orderedProject({ orders: { ee: orderOf('local_ee', { at, unconfirmed: at }) } }); };
  const fresh = marked(1000);
  const early = stopOn(fresh);
  assert.deepEqual([jsonOf(early.stdout).end, fileOf(fresh.main).ended], [null, null]);
  assert.ok(early.stdout.includes(render('en', 'roadmap-stop-in-flight', { machine: FAR, list: 'ee', command: '/devkit roadmap stop' })), early.stdout);
  assert.equal(jsonOf(stopOn(marked(61_000)).stdout).end?.why, 'stopped');
  // The order's answer lost and that session claims: the stop reaches it, and the end waits for the claim and the mark.
  const unheard = conductProject(['[ ] ee'], ['ee']);
  conducted(conductOn(unheard, { ssh: lost(farSsh(), 'item-order') }));
  const turn = turnOut(cmd(unheard.other, ['item-turn', '--roadmap', 'default', '--change', 'ee', '--marker', MARKER, '--session', 'local_ee', ...FLAGS, '--remote']));
  assert.equal(turn.claim?.change, 'ee', JSON.stringify(turn));
  assert.equal(jsonOf(stopOn(unheard).stdout).end, null);
  assert.equal(farRun(unheard).stopping, true);
  LOOP.updateRun(runFilePath(unheard.other), (cur) => { delete cur.claims.ee; return cur; });
  ageMark(unheard);
  assert.equal(conducted(conductOn(unheard, { ssh: farSsh() })).end?.why, 'stopped');
});

// Invariant (AC-11): with nothing live on the machine the end is recorded at once, and an order not taken up there is not claimed. Layer: `runCmd`, `itemStopCmd`, `itemTurnCmd`. Suite: this file.
test('remote-items AC-11 stop: with nothing live there the end is recorded at once, and an order not taken up there is not claimed', () => {
  const t = orderedProject();
  const r = stopOn(t);
  assert.equal(r.code, 0, r.stdout);
  assert.equal(jsonOf(r.stdout).end?.why, 'stopped');
  assert.equal(farRun(t).stopping, true);
  const turn = turnOut(cmd(t.other, ['item-turn', '--roadmap', 'default', '--change', 'ee', '--marker', MARKER, '--session', 'local_ee', ...FLAGS, '--remote']));
  assert.deepEqual([turn.wait, turn.claim], ['stopping', undefined]);
  assert.equal(Object.hasOwn(farRun(t).claims, 'ee'), false);

  // A run typed again while the machine was asked cleared `stopping`: this stop records no end.
  const retyped = orderedProject();
  const inner = packSsh();
  const meanwhile = stopOn(retyped, { ssh: (host, argv, options) => { patchMain(retyped, (run) => { run.stopping = false; }); return inner(host, argv, options); } });
  assert.equal(meanwhile.code, 0, meanwhile.stdout);
  assert.deepEqual([jsonOf(meanwhile.stdout).end, fileOf(retyped.main).ended], [null, null]);
});

// Invariant (AC-11): a machine that is silent, has a run typed there, holds another pack or left the setting is named, the run stays stopping and that file is unchanged; `conduct` sends the flag again. Layer: `stopRemote`. Suite: this file.
test('remote-items AC-11 stop: a silent machine, a run typed there, another pack and a machine off the setting are each named, and conduct sends the flag again', () => {
  const variants = [
    ['silent', { ssh: silentSsh }],
    ['run typed there', {}],
    ['another pack', { ssh: localSsh([], { version: '9.9.9' }) }],
    ['off the setting', { machines: machinesUnlisted }],
  ];
  for (const [name, options] of variants) {
    const t = orderedProject();
    if (name === 'run typed there') putRun(t.other, { places: 1 });
    const before = rawOf(t.other);
    const r = stopOn(t, options);
    assert.equal(r.code, 0, `${name}: ${r.stdout}`);
    const start = prefixOf('roadmap-stop-unsent', { machine: FAR }, 'error');
    assert.ok(r.stdout.includes(start), `${name}: ${r.stdout}`);
    assert.deepEqual([jsonOf(r.stdout).end, fileOf(t.main).ended, fileOf(t.main).stopping], [null, null, true], name);
    assert.equal(rawOf(t.other), before, `${name}: that file is unchanged`);
    const again = conducted(conductOn(t, { ssh: options.ssh ?? farSsh(), ...(options.machines ? { machines: options.machines } : {}) }));
    const said = again.lines.filter((line) => line.includes(start));
    assert.equal(said.length, 1, `${name}: said again on conduct: ${JSON.stringify(again.lines)}`);
    assert.ok(said[0].includes('ee') && said[0].includes('/devkit roadmap'), said[0]);
    assert.equal(again.end, null, name);
    if (name !== 'silent') continue;
    const answered = conducted(conductOn(t, { ssh: farSsh() }));
    assert.equal(answered.end?.why, 'stopped', 'the silent machine answers');
    assert.equal(farRun(t).stopping, true);
  }

  // An answer that exits 0 without the list of live claims is not a stop: the run keeps stopping.
  const listless = orderedProject();
  const real = packSsh();
  const said = stopOn(listless, { ssh: (host, argv, options) => (argv[3] === 'item-stop' ? { status: 0, stdout: '{"version":1}\n', stderr: '' } : real(host, argv, options)) });
  assert.equal(said.code, 0, said.stdout);
  assert.deepEqual([jsonOf(said.stdout).end, fileOf(listless.main).ended], [null, null]);
  assert.ok(said.stdout.includes(render('en', 'roadmap-stop-unsent', { machine: FAR, error: 'the answer of item-stop holds no live', list: 'ee', command: '/devkit roadmap stop' })), said.stdout);

  // The stop's answer lost: the flag is there, the run keeps stopping and the next turn ends it.
  const unheard = orderedProject();
  const half = stopOn(unheard, { ssh: lost(packSsh(), 'item-stop') });
  assert.deepEqual([jsonOf(half.stdout).end, fileOf(unheard.main).ended, farRun(unheard).stopping], [null, null, true]);
  assert.ok(half.stdout.includes(`${FAR} did not confirm the stop (${RESET})`), half.stdout);
  assert.equal(conducted(conductOn(unheard, { ssh: farSsh() })).end?.why, 'stopped');
});

// Invariant (AC-11, AC-9): a machine whose only items are archived or unordered is not asked, and a run with no remote item stops as before. Layer: `stopRemote`. Suite: this file.
test('remote-items AC-11 stop: a machine with only archived or unordered items is not asked, and a run with no remote item stops as before', () => {
  const archived = orderedProject();
  archiveHere(archived.main, 'ee');
  const unordered = conductProject(['[ ] ee'], ['ee']);
  const local = conductProject(['[ ] ll'], [], { orders: { ll: orderOf('local_ll') } });
  for (const [name, t] of [['archived', archived], ['unordered', unordered], ['no remote item', local]]) {
    const calls = [];
    const r = stopOn(t, { ssh: spyOf(calls) });
    assert.equal(r.code, 0, `${name}: ${r.stdout}`);
    assert.equal(jsonOf(r.stdout).end?.why, 'stopped', name);
    assert.deepEqual(calls, [], name);
  }
  const onOrigin = orderedProject();
  archiveOnOrigin(onOrigin, 'ee');
  const asked = [];
  const said = stopOn(onOrigin, { ssh: spyOf(asked) });
  assert.deepEqual([jsonOf(said.stdout).end?.why, asked], ['stopped', []], `archived on origin: ${said.stdout}`);
});

// Invariant (AC-11): `item-stop` follows each row of D-15's table, writes only when it sets `stopping`, and refuses an invalid id or roadmap. Layer: `itemStopCmd`, `machine-probe.mjs`. Suite: this file.
test('remote-items AC-11 item-stop: each row of D-15\'s table, and an invalid id or roadmap refused', () => {
  const t = projectOf(['[ ] e'], {});
  const stop = (argv = ['--roadmap', 'default', '--change', 'e', '--change', 'f']) => cmd(t.other, ['item-stop', ...argv]);
  const answered = (r) => { assert.equal(r.code, 0, r.stdout); return JSON.parse(r.stdout); };
  const underWay = { queue: ['e', 'f'], places: 2, items: { e: ITEM({ session: 'local_e' }) } };
  // A run typed there and not ended.
  putRun(t.other, { places: 1 });
  let before = rawOf(t.other);
  const typed = stop();
  assert.deepEqual([typed.code, JSON.parse(typed.stdout).refused], [3, 'run-typed-there']);
  assert.equal(rawOf(t.other), before);
  // Under way, records a named id.
  putFar(t, { ...underWay, claims: { e: FAR_CLAIM(), g: FAR_CLAIM() } });
  assert.deepEqual(answered(stop()), { version: 1, live: ['e'] });
  assert.equal(farRun(t).stopping, true);
  // Already stopping, ended, with none of the ids: nothing is written.
  for (const [name, patch, live] of [
    ['already stopping', { ...underWay, stopping: true, claims: { e: FAR_CLAIM() } }, ['e']],
    ['ended', { ...underWay, ended: ENDED() }, []],
    ['none of the ids', { queue: ['g'], items: { g: ITEM() } }, []],
  ]) {
    putFar(t, patch);
    before = rawOf(t.other);
    assert.deepEqual(answered(stop()), { version: 1, live }, name);
    assert.equal(rawOf(t.other), before, name);
  }
  for (const [name, argv] of [['id', ['--roadmap', 'default', '--change', 'Bad Id!']], ['roadmap', ['--roadmap', 'Bad Name!', '--change', 'e']]]) {
    const r = stop(argv);
    assert.deepEqual([r.code, JSON.parse(r.stdout).refused], [3, 'invalid-argument'], name);
    assert.equal(rawOf(t.other), before, name);
  }
  usageError(stop(['--roadmap', 'default', '--change', 'e', 'word']), 'a word');
  assert.equal(rawOf(t.other), before);
  // What another call wrote between the first read and the lock is judged again under it.
  const argv = ['item-stop', '--roadmap', 'default', '--change', 'e'];
  putFar(t, underWay);
  const typedMeanwhile = cmd(t.other, argv, { lockSleep: writtenWhileLocked(t.other, () => putRun(t.other, { places: 1 })) });
  assert.deepEqual([typedMeanwhile.code, JSON.parse(typedMeanwhile.stdout).refused], [3, 'run-typed-there']);
  assert.equal(farRun(t).stopping, false);
  putFar(t, underWay);
  answered(cmd(t.other, argv, { lockSleep: writtenWhileLocked(t.other, () => putFar(t, { ...underWay, ended: ENDED() })) }));
  assert.equal(farRun(t).stopping, false, 'the run ended meanwhile takes no flag');
  putFar(t, { queue: ['g'], items: { g: ITEM() } });
  const probed = LOOP.askMachine(entryAt(t.other), 'item-stop', [t.other, PACK, 'default', 'e'], { ssh: packSsh() });
  assert.deepEqual([probed.ok, probed.data?.live], [true, []], JSON.stringify(probed));
});

// Invariant (AC-11): a run typed again after a stop writes a kept item's order again, which clears the flag there, and sends one message; a live claim there gets none, a silent machine keeps the mark, and a lost, archived or unlisted item gets nothing. Layer: `runCmd`, `conductCmd`, `readSessions`. Suite: this file.
test('remote-items AC-11 conduct: typed again after a stop, a kept item\'s order is written again, the flag goes and its session gets one message', () => {
  const message = () => ({ kind: 'order', change: 'ee', to: 'local_ee', message: newsOf('ee', MARKER, { hooks: FAR_HOOKS, remote: true }), summary: SUMMARY('ee') });
  const typedAgain = (t, options = { extra: ['--live', 'local_ee'] }) => { const r = againOn(t, options); assert.equal(r.code, 0, r.stdout); };
  const turn = (t) => conducted(conductOn(t, { ssh: farSsh() }));
  const unmarked = (t) => assert.equal(Object.hasOwn(fileOf(t.main).orders.ee, 'resend'), false, 'the mark is gone');

  // Ended: written again, one message, the flag and the mark go.
  const ended = orderedProject();
  assert.equal(jsonOf(stopOn(ended).stdout).end?.why, 'stopped');
  typedAgain(ended);
  assert.equal(fileOf(ended.main).orders.ee.resend, true);
  assert.deepEqual(turn(ended).actions.filter((a) => a.kind !== 'rename'), [message()]);
  assert.equal(farRun(ended).stopping, false);
  unmarked(ended);
  assert.ok(Date.now() - Date.parse(fileOf(ended.main).orders.ee.at) < 30_000, 'the order\'s time is now');
  assert.deepEqual(ordersOf(turn(ended)), [], 'once');

  // Still stopping, with a live claim there: written, no message.
  const claimed = orderedProject({ far: { claims: liveThere() } });
  assert.equal(jsonOf(stopOn(claimed).stdout).end, null);
  typedAgain(claimed);
  assert.deepEqual(ordersOf(turn(claimed)), []);
  assert.equal(farRun(claimed).stopping, false);
  unmarked(claimed);

  // Silent: the mark is kept, then sent.
  const silent = orderedProject();
  stopOn(silent);
  typedAgain(silent);
  assert.deepEqual(ordersOf(conducted(conductOn(silent, { ssh: silentSsh }))), []);
  assert.equal(fileOf(silent.main).orders.ee.resend, true);
  assert.deepEqual(ordersOf(turn(silent)), ['ee']);
  unmarked(silent);

  // No stop, no mark: nothing is written.
  const plain = orderedProject();
  typedAgain(plain);
  unmarked(plain);
  const before = rawOf(plain.other);
  assert.deepEqual(ordersOf(turn(plain)), []);
  assert.equal(rawOf(plain.other), before);

  // Stopped, then typed again with the session closed and the machine silent: lost wins over the resend.
  const lostOne = orderedProject();
  stopOn(lostOne);
  typedAgain(lostOne, { ssh: silentSsh });
  assert.equal(typeof fileOf(lostOne.main).items.ee.lost, 'string');
  unmarked(lostOne);
  const stopped = rawOf(lostOne.other);
  assert.deepEqual(ordersOf(turn(lostOne)), []);
  assert.equal(rawOf(lostOne.other), stopped, 'nothing is written');

  // A marked item that is then lost, archived or off the setting.
  const marked = () => orderedProject({ orders: { ee: orderOf('local_ee', { resend: true }) }, far: { stopping: true } });
  for (const [name, change, machines] of [
    ['lost', (t) => patchMain(t, (run) => { run.items.ee.lost = ago(1000); })],
    ['archived', (t) => archiveHere(t.main, 'ee')],
    ['off the setting', () => {}, machinesUnlisted],
  ]) {
    const t = marked();
    assert.equal(fileOf(t.main).orders.ee.resend, true, `${name}: the mark is read`);
    change(t);
    const there = rawOf(t.other);
    const out = conducted(conductOn(t, { ssh: farSsh(), ...(machines ? { machines } : {}) }));
    assert.deepEqual(ordersOf(out), [], name);
    assert.equal(rawOf(t.other), there, `${name}: nothing is written there`);
  }

  // A rewrite that fails sends nothing and keeps the mark.
  const failing = marked();
  const orderFails = 'ssh: connection reset by peer';
  const failed = conducted(conductOn(failing, { ssh: farSsh({ orderFails }) }));
  assert.deepEqual(failed.actions.filter((a) => a.kind !== 'rename'), []);
  assert.equal(fileOf(failing.main).orders.ee.resend, true);
  assert.equal(typeof fileOf(failing.main).orders.ee.unconfirmed, 'string');
  assert.ok(failed.lines.includes(render('en', 'roadmap-order-unconfirmed', { id: 'ee', machine: FAR, error: orderFails })), JSON.stringify(failed.lines));
  // A rewrite whose answer is lost is made again on the next turn, whatever the load.
  assert.deepEqual(conducted(conductOn(failing, { ssh: farSsh({ load: 95 }) })).actions.filter((a) => a.kind !== 'rename'), [message()]);
  unmarked(failing);
  assert.equal(Object.hasOwn(fileOf(failing.main).orders.ee, 'unconfirmed'), false);
  // A refused rewrite keeps the order and its mark as they were.
  const refused = marked();
  putRun(refused.other, { places: 1 });
  const held = fileOf(refused.main).orders.ee;
  const no = conducted(conductOn(refused, { ssh: farSsh() }));
  assert.deepEqual(fileOf(refused.main).orders.ee, held);
  assert.ok(no.lines.some((line) => line.startsWith(prefixOf('roadmap-order-unwritten', { id: 'ee', machine: FAR }, 'error'))), JSON.stringify(no.lines));

  // A first order that arrived, with `resend`: it is written again, so the flag of the stop goes.
  const stale = conductProject(['[ ] ee'], ['ee']);
  conducted(conductOn(stale, { ssh: lost(farSsh(), 'item-order') }));
  ageMark(stale);
  assert.equal(jsonOf(stopOn(stale).stdout).end?.why, 'stopped');
  typedAgain(stale);
  assert.equal(fileOf(stale.main).orders.ee.resend, true);
  const calls = [];
  const rewrite = conducted(conductOn(stale, { ssh: farSsh({ calls, load: 95 }) }));
  assert.deepEqual([probeVerbs(calls), ordersOf(rewrite), farRun(stale).stopping], [['item-facts', 'item-order'], ['ee'], false]);
  unmarked(stale);
  assert.equal(Object.hasOwn(fileOf(stale.main).orders.ee, 'unconfirmed'), false);

  // An id being rewritten is not also ordered, though its order is old and untaken, and gets no wake-up beside the rewrite, written or not.
  const due = () => orderedProject({
    orders: { ee: orderOf('local_ee', { at: ago(40 * 60_000), resend: true }) },
    far: { stopping: true, orders: { ee: orderOf('local_ee', { at: ago(40 * 60_000) }) }, holds: { ee: loadHold() }, anyway: ['ee'] },
  });
  assert.deepEqual(conducted(conductOn(due(), { ssh: farSsh() })).actions.filter((a) => a.kind !== 'rename'), [message()]);
  const unwritten = due();
  assert.deepEqual(conducted(conductOn(unwritten, { ssh: farSsh({ orderFails }) })).actions.filter((a) => a.kind !== 'rename'), []);
  assert.equal(Object.hasOwn(fileOf(unwritten.main).wakes, 'ee'), false);
});

// ---------------------------------------------------------------- D-16: start anyway

// Invariant (AC-12): an ordered item its machine's load holds goes on after start anyway, and one held for a place does not. Layer: `recordStartAnyway`, `itemAnywayCmd`, `conductCmd`. Suite: this file.
test('remote-items AC-12 start anyway: an ordered item its machine\'s load holds goes on, one held for a place does not', () => {
  const t = conductProject(['[ ] ee', '[ ] ff'], ['ee', 'ff'], { orders: { ee: orderOf('local_ee'), ff: orderOf('local_ff') } });
  putFar(t, {
    queue: ['ee', 'ff'], places: 2,
    items: { ee: ITEM({ session: 'local_ee' }), ff: ITEM({ session: 'local_ff' }) },
    orders: { ee: orderOf('local_ee', { claimedAt: ago(30_000) }), ff: orderOf('local_ff') }, // ee's drive had claimed before the load held it
    holds: { ee: loadHold() }, queued: { ff: { at: ago(60_000), why: 'place' } },
  });
  const r = anywayOn(t, { ssh: packSsh() });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(farRun(t).anyway, ['ee']);
  assert.deepEqual(fileOf(t.main).anyway, []);
  const out = conducted(conductOn(t, { ssh: farSsh({ load: 95 }) }));
  assert.deepEqual(ofKind(out, 'wake').map((a) => a.change), ['ee']);
  const turn = turnOut(cmd(t.other, ['item-turn', '--roadmap', 'default', '--change', 'ee', '--marker', MARKER, '--session', 'local_ee', ...FLAGS, '--remote'], { load: 95 }));
  assert.equal(turn.claim?.change, 'ee', JSON.stringify(turn));
  // One never claimed there is woken too.
  const never = conductProject(['[ ] ee'], ['ee'], { orders: { ee: orderOf('local_ee') } });
  putFar(never, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) }, orders: { ee: orderOf('local_ee') }, holds: { ee: loadHold() } });
  assert.equal(anywayOn(never, { ssh: packSsh() }).code, 0);
  assert.deepEqual(ofKind(conducted(conductOn(never, { ssh: farSsh({ load: 95 }) })), 'wake').map((a) => a.change), ['ee'], 'never claimed');
  const first = turnOut(cmd(never.other, ['item-turn', '--roadmap', 'default', '--change', 'ee', '--marker', MARKER, '--session', 'local_ee', ...FLAGS, '--remote'], { load: 95 }));
  assert.equal(first.claim?.change, 'ee', JSON.stringify(first));

  // A first order whose answer was lost and that arrived is named in both lists, and once on that machine.
  const unheard = conductProject(['[ ] ee'], ['ee']);
  conducted(conductOn(unheard, { ssh: lost(farSsh(), 'item-order') }));
  LOOP.updateRun(runFilePath(unheard.other), (cur) => {
    cur.orders.ee.claimedAt = ago(30_000);
    cur.holds.ee = loadHold();
    Object.assign(cur.claims, { g: FAR_CLAIM(), h: FAR_CLAIM() });
    return cur;
  });
  const calls = [];
  assert.equal(anywayOn(unheard, { ssh: atLoad(95, calls) }).code, 0);
  assert.deepEqual(calls.filter((c) => c.argv[3] === 'item-anyway').map((c) => c.argv.slice(-2)), [['ee', 'ee']]);
  assert.deepEqual(farRun(unheard).anyway, ['ee']);
  const silent = anywayOn(unheard, { ssh: silentSsh });
  assert.ok(silent.stdout.includes(render('en', 'roadmap-anyway-unsent', { machine: FAR, error: 'ssh: connect to host avel port 22: no route to host', list: 'ee' })), silent.stdout);
});

// Invariant (AC-12): a ready item not yet ordered is ordered over its machine's load once; one waiting for its `after:` is not named, one place names the first in the queue, and a stop or a ready train wins. Layer: `recordStartAnyway`, `itemAnywayCmd`, `conductCmd`. Suite: this file.
test('remote-items AC-12 start anyway: a ready item not yet ordered is ordered over the load once, and one that waits for its after is not named', () => {
  const loaded = (t) => conducted(conductOn(t, { ssh: farSsh({ load: 95 }) }));
  const say = (t) => { const r = anywayOn(t, { ssh: atLoad(95) }); assert.equal(r.code, 0, r.stdout); };

  const t = conductProject(['[ ] e1', '[ ] ww (after: e1)'], ['e1', 'ww']);
  assert.deepEqual(ordersOf(loaded(t)), [], 'held by the load there');
  say(t);
  assert.deepEqual([farRun(t).anyway, fileOf(t.main).anyway], [['e1'], ['e1']]);
  assert.deepEqual(ordersOf(loaded(t)), ['e1']);
  assert.deepEqual(fileOf(t.main).anyway, [], 'the id leaves with the order');
  patchMain(t, (run) => { run.queue.push('e2'); run.items.e2 = ITEM({ session: 'local_e2', remote: entryAt(t.other) }); });
  assert.deepEqual(ordersOf(loaded(t)), [], 'a later item stays held');

  const one = conductProject(['[ ] e1', '[ ] e2'], ['e1', 'e2']);
  const r = anywayOn(one, { ssh: atLoad(95), machines: machinesAt(one.other, 1) });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual([farRun(one).anyway, fileOf(one.main).anyway], [['e1'], ['e1']], 'one place: the first in the queue');

  const merged = conductProject(['[ ] e1', '[ ] ww (after: e1)'], ['ww']);
  archiveOnOrigin(merged, 'e1');
  say(merged);
  assert.deepEqual(farRun(merged).anyway, ['ww'], 'a dependency archived on origin is done');

  const stopped = conductProject(['[ ] e1'], ['e1']);
  say(stopped);
  assert.equal(stopOn(stopped).code, 0);
  const out = loaded(stopped);
  assert.deepEqual([ordersOf(out), ofKind(out, 'wake')], [[], []], 'the stop wins over the permission');

  const stopping = conductProject(['[ ] e1'], ['e1'], { stopping: true });
  const calls = [];
  assert.equal(anywayOn(stopping, { ssh: atLoad(95, calls) }).code, 0);
  assert.ok(!probeVerbs(calls).includes('item-anyway'), 'a stopping run asks no machine');
  assert.deepEqual(ordersOf(loaded(stopping)), []);

  const train = conductProject(['[ ] e1', '[ ] tb'], ['e1'], { holds: { tb: { kind: 'boarded', at: ago(60_000), recheckAt: null, params: {} } } });
  say(train);
  const departing = loaded(train);
  assert.deepEqual([departing.actions.map((a) => a.kind).includes('train'), ordersOf(departing)], [true, []], 'the train wins');
  assert.deepEqual(fileOf(train.main).anyway, ['e1'], 'kept until the order is written');
  assert.deepEqual(ordersOf(loaded(train)), ['e1']);

  // An unconfirmed first order that did not arrive is named too, and ordered on the next turn.
  const absent = conductProject(['[ ] e1'], ['e1']);
  conducted(conductOn(absent, { ssh: farSsh({ orderFails: RESET }) }));
  assert.equal(typeof fileOf(absent.main).orders.e1?.unconfirmed, 'string', 'kept, marked');
  say(absent);
  assert.deepEqual(farRun(absent).anyway, ['e1']);
  assert.deepEqual(ordersOf(loaded(absent)), ['e1']);
  // One that arrived: the permission leaves this clone with the confirmation.
  const arrived = conductProject(['[ ] e1'], ['e1']);
  conducted(conductOn(arrived, { ssh: lost(farSsh(), 'item-order') }));
  patchMain(arrived, (run) => { run.anyway = ['e1']; });
  const calls2 = [];
  assert.deepEqual(ordersOf(conducted(conductOn(arrived, { ssh: farSsh({ calls: calls2, load: 95 }) }))), ['e1']);
  assert.deepEqual(probeVerbs(calls2), ['item-facts'], 'confirmed with no write');
  assert.deepEqual(fileOf(arrived.main).anyway, []);
});

// Invariant (AC-12): a silent machine, a run typed there and a machine off the setting are named, nothing is kept and nothing starts later. Layer: `recordStartAnyway`. Suite: this file.
test('remote-items AC-12 start anyway: a silent machine, a run typed there and a machine off the setting are named, and nothing is kept', () => {
  for (const [name, options] of [['silent', { ssh: silentSsh }], ['run typed there', { ssh: packSsh() }], ['off the setting', { ssh: packSsh(), machines: machinesUnlisted }]]) {
    const t = conductProject(['[ ] ee'], ['ee']);
    if (name === 'run typed there') putRun(t.other, { places: 1 });
    const before = rawOf(t.other);
    const r = anywayOn(t, options);
    assert.equal(r.code, 0, `${name}: ${r.stdout}`);
    const said = r.stdout.split('\n').filter((line) => line.startsWith(`▸ ${prefixOf('roadmap-anyway-unsent', { machine: FAR }, 'error')}`));
    assert.equal(said.length, 1, `${name}: ${r.stdout}`);
    assert.ok(said[0].includes('ee'), said[0]);
    assert.deepEqual(fileOf(t.main).anyway, [], name);
    assert.equal(rawOf(t.other), before, `${name}: nothing there`);
    assert.deepEqual(ordersOf(conducted(conductOn(t, { ssh: farSsh({ load: 95 }) }))), [], `${name}: nothing starts later`);
  }

  // An answer that exits 0 without the list is named like a machine that did not answer.
  const listless = conductProject(['[ ] ee'], ['ee']);
  const said = anywayOn(listless, { ssh: () => ({ status: 0, stdout: '{"version":1}\n', stderr: '' }) });
  assert.equal(said.code, 0, said.stdout);
  assert.ok(said.stdout.includes(render('en', 'roadmap-anyway-unsent', { machine: FAR, error: 'the answer of item-anyway holds no anyway', list: 'ee' })), said.stdout);
  assert.deepEqual(fileOf(listless.main).anyway, []);

  // The answer lost: said, nothing kept here, and the ordered item held there is woken on the next turn.
  const unheard = conductProject(['[ ] ee'], ['ee'], { orders: { ee: orderOf('local_ee') } });
  putFar(unheard, { queue: ['ee'], places: 2, items: { ee: ITEM({ session: 'local_ee' }) }, orders: { ee: orderOf('local_ee') }, holds: { ee: loadHold() } });
  const half = anywayOn(unheard, { ssh: lost(packSsh(), 'item-anyway') });
  assert.ok(half.stdout.includes(`▸ ${FAR} did not confirm start anyway (${RESET}): ee may still be held there.`), half.stdout);
  assert.deepEqual([fileOf(unheard.main).anyway, farRun(unheard).anyway], [[], ['ee']]);
  assert.deepEqual(ofKind(conducted(conductOn(unheard, { ssh: farSsh({ load: 95 }) })), 'wake').map((a) => a.change), ['ee']);
});

// Invariant (AC-12): `item-anyway` sets `anyway` to the named ids that load holds there now, within its places, over an ended file too, and refuses invalid arguments. Layer: `itemAnywayCmd`, `machine-probe.mjs`. Suite: this file.
test('remote-items AC-12 item-anyway: only the ids that load holds, replacing the list, over an ended file too', () => {
  const t = projectOf(['[ ] e'], {});
  const ask = ({ load = 95, places = '2', ordered = '-', unordered = '-', roadmap = 'default', ssh = atLoad(load) } = {}) =>
    LOOP.askMachine(entryAt(t.other), 'item-anyway', [t.other, PACK, roadmap, '80', places, ordered, unordered], { ssh });
  const named = (options) => { const r = ask(options); assert.equal(r.ok, true, JSON.stringify(r)); return [...r.data.anyway].sort(); };
  const item = (id) => ITEM({ session: `local_${id}` });
  const seed = (patch = {}) => putFar(t, { queue: [], places: 2, items: { a: item('a'), b: item('b'), c: item('c') }, ...patch });

  seed({ anyway: ['z'], holds: { a: loadHold(), c: { kind: 'github', at: ago(60_000), recheckAt: null, params: {} } }, queued: { b: { at: ago(60_000), why: 'load' } } });
  assert.deepEqual(named({ ordered: 'a,b,c' }), ['a', 'b']);
  assert.deepEqual([...farRun(t).anyway].sort(), ['a', 'b'], 'the list is replaced');

  seed();
  assert.deepEqual(named({ load: 10, unordered: 'd,f' }), [], 'below the limit');
  assert.deepEqual(named({ unordered: 'd,f' }), ['d', 'f']);
  assert.deepEqual(named({}), []);

  seed({ claims: { g: FAR_CLAIM() } });
  assert.deepEqual(named({ places: '1', unordered: 'd' }), [], 'no place left: another item\'s claim');
  seed({ holds: { a: loadHold() } });
  assert.deepEqual(named({ places: '1', ordered: 'a', unordered: 'd' }), ['a'], 'an ordered id takes the place first');
  seed({ holds: { a: loadHold() }, orders: { a: orderOf('local_a') } });
  assert.deepEqual(named({ ordered: 'a', unordered: 'd' }), ['a', 'd'], 'an ordered id already counted as a pending order is taken off once');
  seed({ holds: { a: loadHold() }, claims: { a: FAR_CLAIM() } });
  assert.deepEqual(named({ ordered: 'a', unordered: 'd' }), ['a', 'd'], 'and one already counted as a live claim');
  seed({ claims: { d: FAR_CLAIM() } });
  assert.deepEqual(named({ places: '1', unordered: 'd' }), ['d'], 'its own old live claim');
  seed({ items: { d: item('d') }, orders: { d: orderOf('local_d') } });
  assert.deepEqual(named({ places: '1', unordered: 'd' }), ['d'], 'its own old pending order');

  // An id in both lists is named once, as ordered when its hold is there, else by the load and the places.
  seed({ holds: { a: loadHold() } });
  assert.deepEqual(named({ ordered: 'a', unordered: 'a,d' }), ['a', 'd'], 'once, and one place only');
  assert.deepEqual(named({ load: 10, ordered: 'a', unordered: 'a' }), ['a'], 'as ordered, whatever the load');
  seed();
  assert.deepEqual(named({ ordered: 'a', unordered: 'a' }), ['a'], 'else by the load and the places');
  assert.deepEqual(named({ load: 10, ordered: 'a', unordered: 'a' }), []);
  seed({ claims: { g: FAR_CLAIM() } });
  assert.deepEqual(named({ places: '1', ordered: 'a', unordered: 'a' }), []);

  seed({ ended: ENDED(), anyway: ['a'], holds: { a: loadHold() } });
  assert.deepEqual(named({ ordered: 'a' }), [], 'the ended run\'s hold is gone');
  seed({ ended: ENDED() });
  assert.deepEqual(named({ unordered: 'd' }), ['d']);
  assert.deepEqual([farRun(t).ended, farRun(t).anyway], [null, ['d']]);

  seed();
  const before = rawOf(t.other);
  for (const [name, options] of [['places 0', { places: '0' }], ['ordered id', { ordered: 'Bad Id!' }], ['unordered id', { unordered: 'Bad Id!' }], ['roadmap', { roadmap: 'Bad Name!' }]]) {
    const r = ask({ ...options, ssh: packSsh() });
    assert.deepEqual([r.ok, r.code], [false, 'refused'], `${name}: ${JSON.stringify(r)}`);
  }
  assert.equal(rawOf(t.other), before);

  const argv = (over = []) => ['item-anyway', '--roadmap', 'default', '--load-limit', '80', '--places', '2', '--ordered', 'a', '--unordered', '-', ...over];
  usageError(cmd(t.other, argv(['word'])), 'a word');
  usageError(cmd(t.other, ['item-anyway', '--roadmap', 'default', '--load-limit', '80', '--places', '2', '--ordered', 'a']), 'no --unordered');
  assert.equal(rawOf(t.other), before);
  // A run typed there between the first read and the lock refuses the write.
  seed({ holds: { a: loadHold() } });
  const typed = cmd(t.other, argv(), { lockSleep: writtenWhileLocked(t.other, () => putRun(t.other, { places: 1 })) });
  assert.deepEqual([typed.code, JSON.parse(typed.stdout).refused], [3, 'run-typed-there']);
  assert.deepEqual(farRun(t).anyway, []);
});

// ---------------------------------------------------------------- D-17: the machines setting on every turn

// Invariant (AC-2, AC-9): a host the setting does not hold is not asked and is named once; a changed entry of the same host is used; a malformed setting writes nothing. Layer: `conductCmd`, `machinesOf`. Suite: this file.
test('remote-items AC-2 conduct: a machine off the setting is not asked and is named once, and a changed entry is used', () => {
  for (const [name, machines] of [['no setting', ''], ['another host', machinesUnlisted]]) {
    const t = conductProject(['[ ] e1', '[ ] e2'], ['e1', 'e2']);
    const calls = [];
    const out = conducted(conductOn(t, { ssh: spyOf(calls), machines }));
    assert.deepEqual([ordersOf(out), calls], [[], []], name);
    const start = prefixOf('roadmap-machine-left', { machine: FAR }, 'list');
    assert.equal(out.lines.filter((line) => line.includes(start)).length, 1, `${name}: ${JSON.stringify(out.lines)}`);
    assert.ok(out.lines.includes(render('en', 'roadmap-machine-left', { machine: FAR, list: 'e1, e2', command: '/devkit roadmap' })), `${name}: ${JSON.stringify(out.lines)}`);
  }
  const moved = conductProject(['[ ] ee'], ['ee'], { items: { ee: { remote: { host: FAR, folder: '/srv/old', places: 1 } } } });
  putFar(moved, { claims: { g: FAR_CLAIM() } });
  const calls = [];
  assert.deepEqual(ordersOf(conducted(conductOn(moved, { ssh: farSsh({ calls }), machines: machinesAt(moved.other, 2) }))), ['ee'], 'the entry\'s folder and places');
  assert.deepEqual(calls.map((c) => String(c.argv[4])), [moved.other, moved.other]);
  assert.equal(String(calls[1].argv.at(-1)), '2');

  const bad = conductProject(['[ ] ee'], ['ee']);
  const before = rawOf(bad.main);
  const reply = cmd(bad.main, ['status', ...FLAGS, '--machines', 'nope']);
  const asked = [];
  const r = conductOn(bad, { ssh: spyOf(asked), machines: 'nope' });
  assert.deepEqual([r.code, r.stdout], [reply.code, reply.stdout]);
  assert.deepEqual([rawOf(bad.main), asked], [before, []]);
});

// Invariant (AC-8): a closed session whose machine cannot take a new one is marked lost, its order and machine kept, and `conduct` sends it nothing; a kept live session is not marked. Layer: `runCmd`. Suite: this file.
test('remote-items AC-8 run: a closed session whose machine cannot take a new one is marked lost, and conduct sends it nothing', () => {
  for (const [name, sshOf] of [['silent', () => silentSsh], ['pack missing', () => localSsh([], { installed: false })]]) {
    const t = orderedProject({ orders: { ee: orderOf('local_ee', { at: ago(40 * 60_000) }) } });
    assert.equal(againOn(t, { ssh: sshOf() }).code, 0);
    const run = fileOf(t.main);
    assert.equal(typeof run.items.ee.lost, 'string', name);
    assert.deepEqual([run.items.ee.session, run.items.ee.remote, run.orders.ee.session], ['local_ee', entryAt(t.other), 'local_ee'], name);
    assert.equal(rowOf(t.main, 'en', 'ee'), `${render('en', 'remote.open', { machine: FAR })} · ${render('en', 'running.item-no-session-on', { machine: FAR, command: '/devkit roadmap' })}`, name);
    const there = rawOf(t.other);
    const out = conducted(conductOn(t, { ssh: farSsh() }));
    assert.deepEqual([ordersOf(out), ofKind(out, 'wake')], [[], []], name);
    assert.equal(rawOf(t.other), there, name);
  }
  const live = orderedProject();
  assert.equal(againOn(live, { ssh: silentSsh, extra: ['--live', 'local_ee'] }).code, 0);
  assert.equal(fileOf(live.main).items.ee.lost, null, 'a kept live session');
});

// ---------------------------------------------------------------- what the reviewers found untested

// Invariant (AC-1, AC-4): two listed machines are each asked once, each order is written in its own clone's file, and a silent one holds only its items. Layer: `runCmd`, `conductCmd`, `remoteAnswersOf`. Suite: this file.
test('remote-items AC-1 run and conduct: two listed machines are each asked once, each order is in its own file, and a silent one holds only its items', () => {
  const t = projectOf(['[ ] ee', '[ ] nn'], { ee: FAR, nn: NEAR });
  const dir = tmpFolder('devkit-remote-items-near-');
  git(dir, 'clone', '-q', t.originDir, join(dir, 'clone'));
  const near = realpathSync(join(dir, 'clone'));
  mkdirSync(join(near, 'openspec', 'changes', 'archive'), { recursive: true });
  const machines = JSON.stringify([entryAt(t.other), { host: NEAR, folder: near, places: 2 }]);
  let calls = [];
  const r = runOn(t, { ssh: packSsh(calls), machines });
  assert.equal(r.code, 0, r.stdout);
  assert.deepEqual(calls.map((c) => [c.host, c.argv[3]]), [[FAR, 'item-facts'], [NEAR, 'item-facts']]);
  assert.equal(cmd(t.main, ['started', '--roadmap', 'default', ...FLAGS], { stdin: JSON.stringify([{ change: 'ee', session: 'local_e' }, { change: 'nn', session: 'local_n' }]) }).code, 0);
  const oneSilent = (inner) => (host, argv, options) => (host === NEAR ? silentSsh(options) : inner(host, argv, options));
  calls = [];
  assert.deepEqual(ordersOf(conducted(conductOn(t, { ssh: oneSilent(farSsh({ calls })), machines }))), ['ee'], 'a silent machine holds only its item');
  assert.equal(existsSync(runFilePath(near)), false);
  calls = [];
  assert.deepEqual(ordersOf(conducted(conductOn(t, { ssh: farSsh({ calls }), machines }))), ['nn']);
  assert.deepEqual(calls.filter((c) => c.argv[3] === 'item-facts').map((c) => c.host).sort(), [FAR, NEAR]);
  assert.deepEqual([Object.keys(farRun(t).orders), Object.keys(readRun(runFilePath(near)).orders)], [['ee'], ['nn']]);
});

// Invariant (AC-4): an `item-order` answer that exits 0 without confirming the item is an unconfirmed order, for a first order and for a redo, and a stop reaches that machine. Layer: `orderRemote`, `readSessions`. Suite: this file.
test('remote-items AC-4 conduct: an order answer that does not confirm the item is an unconfirmed order', () => {
  const t = conductProject(['[ ] ee'], ['ee']);
  let atCall = null;
  const unconfirming = (project) => {
    const inner = farSsh();
    return (host, argv, options) => {
      if (argv[3] !== 'item-order') return inner(host, argv, options);
      atCall = fileOf(project.main).orders.ee;
      return { status: 0, stdout: '{"version":1}\n', stderr: '' };
    };
  };
  const line = render('en', 'roadmap-order-unconfirmed', { id: 'ee', machine: FAR, error: 'the machine did not confirm the order' });
  const out = conducted(conductOn(t, { ssh: unconfirming(t) }));
  assert.deepEqual(ordersOf(out), []);
  assert.ok(out.lines.includes(line), JSON.stringify(out.lines));
  assert.equal(fileOf(t.main).orders.ee.unconfirmed, fileOf(t.main).orders.ee.at);
  // A redo keeps the earlier order's time, with a later mark.
  const old = orderOf('local_ee', { at: ago(40 * 60_000) });
  const redo = orderedProject({ orders: { ee: old }, far: { orders: { ee: old } } });
  const unheard = conducted(conductOn(redo, { ssh: unconfirming(redo) }));
  assert.deepEqual(ordersOf(unheard), []);
  assert.ok(unheard.lines.includes(line), JSON.stringify(unheard.lines));
  assert.equal(atCall.at, old.at);
  assert.ok(Date.parse(atCall.unconfirmed) > Date.parse(old.at), JSON.stringify(atCall));
  assert.deepEqual(fileOf(redo.main).orders.ee, atCall, 'the marked order stays');
  assert.equal(stopOn(redo).code, 0);
  assert.equal(farRun(redo).stopping, true, 'the stop reaches it');
  // A mark that is no time is dropped by the read.
  putRun(t.main, { orders: { ee: { ...old, unconfirmed: 'soon' }, ll: { ...old, unconfirmed: old.at } } });
  assert.deepEqual([fileOf(t.main).orders.ee, fileOf(t.main).orders.ll], [old, { ...old, unconfirmed: old.at }]);
});

// Invariant (AC-4): an installed loop that crashes is a failure of that verb with no `code`, read as a silent machine, for each of the four verbs. Layer: `machine-probe.mjs#itemVerb`, `packVerdictOf`. Suite: this file.
test('remote-items AC-4 probe: an installed loop that crashes is a failure of that verb, read as a silent machine', () => {
  // A folder that cannot serve the verb, and a pack list that cannot be read, are errors the probe names (design D-21); a crash of the loop keeps no `code`.
  const t = projectOf(['[ ] e'], {});
  const bare = emptyFolder();
  const missing = join(bare, 'gone');
  const file = join(bare, 'file');
  writeFileSync(file, '');
  const argsOf = { 'item-facts': ['default', '80', 'e'], 'item-order': ['default', 'e', MARKER, 'local_e', '2'], 'item-stop': ['default', 'e'], 'item-anyway': ['default', '80', '2', 'e', '-'] };
  const ask = (verb, where) => LOOP.askMachine(entryAt(where), verb, [where, PACK, ...argsOf[verb]], { ssh: packSsh() });
  for (const verb of Object.keys(argsOf)) {
    const none = ask(verb, bare);
    assert.deepEqual([none.ok, none.code], [false, 'failed'], `${verb}: ${JSON.stringify(none)}`);
    assert.ok(none.error.includes('no openspec/ folder found'), none.error);
  }
  for (const where of [missing, file]) {
    const r = ask('item-facts', where);
    assert.deepEqual([r.ok, r.code], [false, 'failed'], JSON.stringify(r));
    assert.ok(r.error.includes(where), r.error);
  }
  const home = tmpFolder('devkit-remote-items-broken-home-');
  mkdirSync(join(home, '.claude', 'plugins'), { recursive: true });
  writeFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), 'not json');
  const broken = spawnNodeSync(process.execPath, [join(HERE, 'machine-probe.mjs'), 'item-facts', t.other, PACK, 'default', '80', 'e'], { encoding: 'utf8', env: { ...cleanEnv, HOME: home }, cwd: HERE });
  assert.equal(JSON.parse(broken.stdout).code, 'failed', broken.stdout);
  if (process.getuid?.() !== 0) {
    const dir = dirname(runFilePath(t.other));
    mkdirSync(dir, { recursive: true });
    chmodSync(dir, 0o500);
    try {
      const denied = ask('item-order', t.other);
      assert.deepEqual([denied.code, denied.error.includes('EACCES')], ['failed', true], JSON.stringify(denied));
    } finally { chmodSync(dir, 0o700); }
  }

  const pack = tmpFolder('devkit-remote-items-crash-');
  mkdirSync(join(pack, 'hooks'), { recursive: true });
  writeFileSync(join(pack, 'hooks', 'roadmap-loop.mjs'), "process.stderr.write('boom\\n');\nprocess.exit(1);\n");
  const folder = tmpFolder('devkit-remote-items-folder-');
  const ssh = localSsh([], { version: PACK, installPath: pack });
  const verbs = {
    'item-facts': ['default', '80', 'e'],
    'item-order': ['default', 'e', MARKER, 'local_e', '2'],
    'item-stop': ['default', 'e'],
    'item-anyway': ['default', '80', '2', 'e', '-'],
  };
  for (const [verb, args] of Object.entries(verbs)) {
    const r = LOOP.askMachine(entryAt(folder), verb, [folder, PACK, ...args], { ssh });
    assert.deepEqual(r, { ok: false, error: `${verb} failed in ${folder}: boom` }, verb);
    assert.equal(LOOP.packVerdictOf(r).why, 'machine-silent', verb);
  }
});
