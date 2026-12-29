// The pane through register.tsx and the mod harness (coordination-panels D-4 to D-7, D-11 to D-13, D-15). Suite: `plugin test
// plugins/panel` under the desktop app's bundled binary. Invariants: the pane draws only in a devkit project and runs nothing
// elsewhere; on open it reads the session's branch; it runs the session's change's state with the board, whose in-progress rows carry
// their own state entries (D-22: no `state --change` for a board id; at most 4 processes at once), and the
// session's change's `tasks.md` under the root its state names, with the pack's language and nothing else of the old pane
// (`conduct-check`, `deliver-check`, a tool, the prompt, the transcript); it reads on open, on Refresh, at a main-loop turn's end and
// every 5 minutes, each only while open, one read at a time, and pauses 15 minutes after a rate-limit line; a read that fails or
// passes its time limit keeps that read's last good answer; the roadmap panel and the band draw from the last read; the second pane
// opens only on a press, focused and closed by Esc, and draws the help panel from the project's config. Since task 5.1: a session on a
// change's branch opens on that change's panel, the Open press of an unfolded line shows that change's and "› Roadmap" the roadmap panel;
// the change shown gets its `tasks.md` and `proposal.md` only after its state names their root, and its stage results come in that
// state (no `flow-check` is ever run); the stage detail's
// back link clears its subject and closes it; `/devkit-panel status [roadmap [<name>]|change|stage|help]` prints a screen from the last read,
// runs nothing and switches nothing; no press, trigger or render fills, submits, calls a tool or writes.

import { expect, mock, test } from 'claude-code/testing'
import type { Engine, MockClock, TestBody } from 'claude-code/testing'

import { BOARD_STDOUT } from './fixtures/board'
import { FLOW_NOT_APPLICABLE_STDOUT, FLOW_NOT_APPLICABLE_STDOUT_EN, resultsOfCapture } from './fixtures/flow'
import { PROPOSAL_TEXT } from './fixtures/proposal'
import { MOCK } from './look'
import { rowsText } from './rows'

type On = Parameters<TestBody>[1]

const PLUGIN = 'devkit-panel'
const SURFACES = ['terminal', 'desktop'] as const
const TICK_MS = 5 * 60_000
const PAUSE_MS = 15 * 60_000
const READ_LIMIT_MS = 120_000
const STATE_LIMIT_MS = 30_000

const PANE = {
  plugin: PLUGIN,
  component: 'Pane',
  requestId: 'devkit-panel',
  props: { title: 'devkit', isFocused: false, bodyColumns: 100, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

const BAND = {
  plugin: PLUGIN,
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 140, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const

type Run = { exitCode: number; stdout: string; stderr: string }
/** What a mocked run answers: a run, or a rejection with this message (a time limit, `node` missing). */
type Answer = Run | { reject: string }

const MARKET = JSON.stringify({ name: 'devkit', plugins: [{ name: 'devkit-openspec', source: './plugins/openspec' }] })
const SCRIPTS = '/w/plugins/openspec/hooks'
/** The capture of a language (fixtures/flow.ts), and its stage ids. */
const captureIn = (lang: string): string => (lang === 'en' ? FLOW_NOT_APPLICABLE_STDOUT_EN : FLOW_NOT_APPLICABLE_STDOUT)
/** The stage results of the capture of `lang`: the whole capture, as the old flow answer was (the rows still follow the state's `stages`). */
const resultsFor = (lang: string): unknown[] => resultsOfCapture(captureIn(lang), (JSON.parse(captureIn(lang)) as { stages: { id: string }[] }).stages.map(s => s.id))
/**
 * One change's state, in the shape of `change-loop.mjs state --change <id>` (the real ones are captured in task 2.1), its `stageResults`
 * the capture's in `lang` unless `fields` gives them (`null`: a state of an older devkit-openspec, which carries none).
 */
const stateOf = (id: string, state = 'running', fields: Record<string, unknown> = {}, lang = 'pt-BR'): string => {
  const stages = Array.isArray(fields.stages) ? (fields.stages as string[]) : ['requirements', 'implementation']
  return JSON.stringify({
    version: 1,
    changes: [{ change: id, state, reason: null, stage: 'implementation', stageTitle: 'Implementation', phase: 1, title: 'x', script: 'devkit', root: `/w/.claude/worktrees/${id}`, branch: id, stages, stageResults: resultsFor(lang), ...fields }],
  })
}
const ok = (stdout: string): Run => ({ exitCode: 0, stdout, stderr: '' })
const timedOut = (ms = READ_LIMIT_MS): Answer => ({ reject: `timed out after ${ms} ms` })
/** A board of version 1 whose roadmaps hold these in-progress lines (and, when given, ready and stuck ones), each of them an open line. */
const boardWith = (roadmaps: { name: string; inProgress?: { id: string; machine?: string; state?: unknown }[]; ready?: string[]; stuck?: string[]; archived?: number; total?: number }[]): string =>
  JSON.stringify({
    version: 1,
    roadmaps: roadmaps.map(r => ({
      name: r.name,
      title: null,
      about: null,
      left: [...(r.inProgress ?? []).map(l => l.id), ...(r.ready ?? []), ...(r.stuck ?? [])].length,
      openLines: [...(r.inProgress ?? []).map(l => l.id), ...(r.ready ?? []), ...(r.stuck ?? [])].map(id => ({ id, title: null, description: null, text: '' })),
      outsideLines: [],
      file: r.name === 'default' ? 'openspec/roadmap.md' : `openspec/roadmaps/${r.name}.md`,
      archived: r.archived ?? 0,
      total: r.total ?? Math.max(1, [...(r.inProgress ?? []).map(l => l.id), ...(r.ready ?? []), ...(r.stuck ?? [])].length),
      places: null,
      rounds: [],
      groups: {
        inProgress: (r.inProgress ?? []).map(l => ({ id: l.id, machine: l.machine ?? null, phases: null, ...(l.state !== undefined ? { state: l.state } : {}) })),
        ready: (r.ready ?? []).map(id => ({ id })),
        waiting: [],
        stuck: (r.stuck ?? []).map(id => ({ id, reason: 'a step of the archive failed' })),
        archived: [],
      },
    })),
    invalid: [],
  })

/** The entry a `state --change <id>` answer gives a board row (D-22): its `changes[0]` when it ran, is JSON of version 1 and names a change; else null. */
const rowStateOf = (answer: Answer): unknown => {
  if ('reject' in answer || answer.exitCode !== 0) return null
  try {
    const parsed: unknown = JSON.parse(answer.stdout)
    if (typeof parsed !== 'object' || parsed === null) return null
    const { version, changes } = parsed as { version?: unknown; changes?: unknown }
    const first: unknown = Array.isArray(changes) ? changes[0] : undefined
    if (version !== 1 || typeof first !== 'object' || first === null) return null
    // a board row is the state command's entry less its stage results (change-state-stage-results D-4)
    const { stageResults: _results, ...row } = first as Record<string, unknown>
    return row
  } catch {
    return null
  }
}
/**
 * The board answer as the pane gets it (D-22): each in-progress row of this clone carries the entry `w.state(id)` gives at the run, a
 * row on another machine the state the board gave it (the entry its machine answered), else `state: null` (change-state-other-machine).
 * An answer that did not run or is not a JSON board is given as it is.
 */
const filledBoard = (board: Answer, state: (id: string) => Answer): Answer => {
  if ('reject' in board || board.exitCode !== 0) return board
  let parsed: unknown
  try {
    parsed = JSON.parse(board.stdout)
  } catch {
    return board
  }
  const roadmaps = typeof parsed === 'object' && parsed !== null ? (parsed as { roadmaps?: unknown }).roadmaps : undefined
  if (!Array.isArray(roadmaps)) return board
  for (const r of roadmaps as { groups?: { inProgress?: { id: string; machine: string | null; state?: unknown }[] } }[]) {
    for (const row of r.groups?.inProgress ?? []) row.state = row.machine === null ? rowStateOf(state(row.id)) : (row.state ?? null)
  }
  return { ...board, stdout: JSON.stringify(parsed) }
}

type World = {
  files: Map<string, string>
  dirs: Set<string>
  clock: MockClock
  /** Every `$.process.run`: its argv and init. */
  runs: { argv: readonly string[]; cwd?: string; env?: Record<string, string>; timeoutMs?: number }[]
  /** What the branch read (`git rev-parse --abbrev-ref HEAD`) answers. */
  branch: Answer
  /** What the board answers (its in-progress rows filled from `state`, `filledBoard`), and what `state --change <id>` answers for each id. */
  board: Answer
  state: (id: string, lang: string) => Answer
  /** The runs started and not yet answered, and the most at once. */
  active: number
  maxActive: number
  /** A run the mock holds before answering: the promise it awaits, or nothing to answer at once. */
  hold?: (argv: readonly string[]) => Promise<void> | undefined
  /** Every path `$.fs.read` read. */
  reads: string[]
  /** Every `$.tool.call` input. */
  calls: Record<string, unknown>[]
  toasts: string[]
  /** The ids `$.ui.panes()` lists as open; `ui.open` adds its id and `ui.close` removes it. */
  panes: string[]
  registered: string[]
  opens: string[]
  openArgs: Record<string, unknown>[]
  closes: string[]
  isPlaced: boolean
  /** Every call of a noun the pane must never use: the prompt, the transcript, a message, a write. */
  forbidden: string[]
}

/** A devkit project at /w with the repository's own scripts, a disk in memory and an engine that answers every noun. */
const world = (on: On, { devkit = true, scripts = true, schema = 'devkit-lite' }: { devkit?: boolean; scripts?: boolean; schema?: string } = {}): World => {
  mock.store(on)
  const clock = mock.clock(on, { now: 1_000_000 })
  const w: World = {
    files: new Map(),
    dirs: new Set(['/w', '/w/openspec', '/w/openspec/changes']),
    clock,
    runs: [],
    branch: ok('main\n'),
    board: ok(BOARD_STDOUT),
    state: (id, lang) => ok(stateOf(id, 'running', {}, lang)),
    active: 0,
    maxActive: 0,
    reads: [],
    calls: [],
    toasts: [],
    panes: [],
    registered: [],
    opens: [],
    openArgs: [],
    closes: [],
    isPlaced: true,
    forbidden: [],
  }
  if (devkit) w.files.set('/w/openspec/config.yaml', `schema: ${schema}\nship:\n  devkit-lite: merge\n`)
  if (scripts) w.files.set('/w/.claude-plugin/marketplace.json', MARKET)
  const exists = (path: string) => w.files.has(path) || w.dirs.has(path)
  on('env.get', ($, e) => ({ value: e.name === 'HOME' ? '/h' : undefined }))
  on('session.root', () => ({ value: '/w' }))
  on('session.messages', () => {
    w.forbidden.push('session.messages')
    return { value: [] }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.exists', ($, e) => ({ value: exists(e.path) }))
  on('fs.read', ($, e) => {
    w.reads.push(e.path)
    return w.files.has(e.path) ? { value: w.files.get(e.path) ?? '' } : { deny: `no such file: ${e.path}` }
  })
  on('fs.list', ($, e) => {
    if (!w.dirs.has(e.path)) return { deny: `no such directory: ${e.path}` }
    const names = [...w.files.keys(), ...w.dirs].filter(k => k.startsWith(`${e.path}/`) && !k.slice(e.path.length + 1).includes('/'))
    return { value: names.map(k => ({ name: k.slice(e.path.length + 1), kind: w.dirs.has(k) ? 'dir' : 'file', size: 0, mtimeMs: 0, isLink: false })) }
  })
  on('process.run', async ($, e) => {
    w.runs.push({ argv: e.argv, cwd: e.init?.cwd, env: e.init?.env, timeoutMs: e.init?.timeoutMs })
    w.active += 1
    w.maxActive = Math.max(w.maxActive, w.active)
    try {
      const held = w.hold?.(e.argv)
      if (held !== undefined) await held
      const script = String(e.argv[1] ?? '')
      const ran = (answer: Answer) => ('reject' in answer ? { deny: answer.reject } : { value: { ...answer, isStdoutTruncated: false, isStderrTruncated: false } })
      if (e.argv[0] === 'git') return ran(w.branch)
      // the language the run asks for: the state's stage results are the capture's in it
      const lang = String(e.argv[e.argv.indexOf('--lang') + 1])
      if (script.endsWith('/roadmap-loop.mjs')) return ran(filledBoard(w.board, id => w.state(id, lang)))
      const at = e.argv.indexOf('--change')
      if (script.endsWith('/change-loop.mjs') && at > 0) return ran(w.state(String(e.argv[at + 1]), lang))
      return { deny: `unexpected command: ${e.argv.join(' ')}` }
    } finally {
      w.active -= 1
    }
  })
  on('tool.list', () => ({ value: [] }))
  on('tool.call', ($, e) => {
    w.calls.push(e as unknown as Record<string, unknown>)
    return { result: 'ok', text: 'ok' }
  })
  for (const noun of ['prompt.read', 'prompt.fill', 'prompt.submit'] as const) {
    on(noun, () => {
      w.forbidden.push(noun)
      return { deny: 'the panel never touches the prompt' }
    })
  }
  on('session.send', () => {
    w.forbidden.push('session.send')
    return { isDelivered: false, reason: 'the panel never sends' } as const
  })
  on('fs.write', () => {
    w.forbidden.push('fs.write')
    return { deny: 'the panel never writes' }
  })
  on('ui.toast', ($, e) => {
    w.toasts.push(e.text)
    return { value: undefined }
  })
  on('ui.open', ($, e) => {
    w.opens.push(e.id)
    w.openArgs.push(e as unknown as Record<string, unknown>)
    if (w.isPlaced && !w.panes.includes(e.id)) w.panes.push(e.id)
    return { value: w.isPlaced ? { isPlaced: true } : { isPlaced: false, reason: 'under the floor of 110 columns: 80 now' } }
  })
  on('ui.close', ($, e) => {
    w.closes.push(e.id)
    w.panes = w.panes.filter(id => id !== e.id)
    return { value: undefined }
  })
  // the engine beneath: what a band the panel leaves alone draws, and a command it hands on. The matcher names the panel: a bare hook
  // is read as the test file's own plugin (`test`) and adds a band row of its own beside the panel's, instead of sitting beneath it.
  on('ui.render', { plugin: PLUGIN }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  on('command.run', () => ({ text: 'engine' }))
  on('ui.panes', () => ({ value: w.panes.map(id => ({ id, title: id, isShown: true, isFocused: false, isPlaced: true })) }))
  on('command.register', ($, e) => {
    w.registered.push(`/${e.name}`)
    return { value: { command: e.name } }
  })
  on('tool.register', ($, e) => {
    w.registered.push(`tool:${e.name}`)
    return { value: { tool: `mcp__${PLUGIN}__${e.name}` } }
  })
  on('turn.complete', (_, e) => ({ text: e.answer }))
  return w
}

const start = ($: Engine) => $.session.start({ cwd: '/w', surface: 'desktop', isInteractive: true })
/** `/devkit-panel <args>` as the person types it. */
const command = ($: Engine, args = '') =>
  $.command.run({ command: 'devkit-panel', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
const turn = ($: Engine, agentId?: string) =>
  $.turn.complete({ answer: 'done', durationMs: 10, isAborted: false, turnId: 't1', reason: 'answer', ...(agentId === undefined ? {} : { agentId }) })
const nodeRuns = (w: World) => w.runs.filter(r => r.argv[0] === 'node')
const boardRuns = (w: World) => nodeRuns(w).filter(r => String(r.argv[1]).endsWith('/roadmap-loop.mjs'))
const stateRuns = (w: World) => nodeRuns(w).filter(r => String(r.argv[1]).endsWith('/change-loop.mjs'))
/** The ids the state reads asked for, in the order they started. */
const stateIds = (w: World) => stateRuns(w).map(r => String(r.argv[r.argv.indexOf('--change') + 1]))
/** Lets the read a hook left running settle: the mocked clock's event loop, a few turns over. */
const settle = async (w: World) => {
  for (let i = 0; i < 5; i++) await w.clock.settle()
}
/** Opens the pane with `/devkit-panel` and lets its read land. */
const openPane = async ($: Engine, w: World) => {
  await command($)
  await settle(w)
}
/** A promise a `process.run` mock can be held on, and the hand that releases it. */
const gate = () => {
  let release = (): void => {}
  const promise = new Promise<void>(resolve => {
    release = resolve
  })
  return { promise, release }
}
type Drawn = { type?: string; props?: Record<string, unknown>; children?: unknown[] }
const isNode = (n: unknown): n is Drawn => typeof n === 'object' && n !== null
/** The text a drawn node shows, leaf by leaf in document order: a Button's label, a Link's label, a Text's strings. */
const leaves = (n: unknown): string[] => {
  if (typeof n === 'string') return [n]
  if (!isNode(n)) return []
  if (n.type === 'Button' && n.props?.label !== undefined) return [String(n.props.label)]
  const kids = (n.children ?? []).flatMap(leaves)
  if (n.type === 'Link') return kids.length > 0 ? kids : [String(n.props?.label ?? n.props?.href ?? '')]
  return kids
}
/** One line per keyed row Box (`row:...`) of the mounted tree. */
const lines = async (ui: { drawn: () => Promise<unknown> }): Promise<string[]> => {
  const out: string[] = []
  const walk = (n: unknown): void => {
    if (!isNode(n)) return
    const key = n.props?.key
    if (n.type === 'Box' && typeof key === 'string' && key.startsWith('row:')) {
      out.push(leaves(n).map(l => l.trim()).filter(l => l !== '').join(' '))
      return
    }
    for (const child of n.children ?? []) walk(child)
  }
  walk(await ui.drawn())
  return out
}
/** Every Text of a mounted tree, one string each. */
const texts = async (ui: { findAll: (q: { type: string }) => Promise<{ text?: string }[]> }): Promise<string[]> => (await ui.findAll({ type: 'Text' })).map(t => t.text ?? '')
const paneLines = async ($: Engine, surface: (typeof SURFACES)[number] = 'desktop'): Promise<string[]> => {
  const ui = await $.ui.mount({ ...PANE, surface })
  const all = await lines(ui)
  await ui.unmount()
  return all
}
/** The lines `/devkit-panel status` prints, or `/devkit-panel status <word>` with a screen word. */
const statusLines = async ($: Engine, word?: string): Promise<string[]> =>
  String((await command($, word === undefined ? 'status' : `status ${word}`)).text ?? '').split('\n')

/** The choices line of the six boards of fixtures/board.ts: more open lines first, the first of them selected. */
const CHOICES = '⌄ suite 4 · › Coordination 3 · › Panel 2 · › Deliveries 2 · › General 1 · › CompozyOS 1'
const TITLE = 'devkit · roadmaps › Atualizar'
const FOOTER = 'Atualizado agora · próxima em 5 min'
/** The lines after the one that equals `from` up to the next one that equals `to`. */
const between = (lines: readonly string[], from: string, to: string): string[] => {
  const start = lines.indexOf(from)
  return lines.slice(start + 1, lines.indexOf(to, start + 1))
}
/** The line after the one that equals `line`. */
const after = (lines: readonly string[], line: string): string | undefined => lines[lines.indexOf(line) + 1]
/** The roadmap panel of a read that gave no board: the title, the one line and the footer. */
const oneLine = (line: string): string[] => [TITLE, line, '', FOOTER]

// ---------------------------------------------------------------- where the pane draws (D4, changed: devkit-panel spec, "The pane draws only in a devkit project")

test('D4 outside a devkit project the pane is one line and no process runs on any trigger', async ($, on) => {
  const w = world(on, { devkit: false })
  await start($)
  await openPane($, w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' }).catch(() => undefined)
  await ui.unmount()
  await turn($)
  await w.clock.advance(TICK_MS)
  await settle(w)
  expect(w.runs).toEqual([])
  for (const surface of SURFACES) expect(await paneLines($, surface)).toEqual(['Não é um projeto OpenSpec devkit.'])
})

test('D4 a project whose config selects another schema is the same one line, no process, and the engine band', async ($, on) => {
  const w = world(on, { schema: 'spec-driven' })
  await start($)
  await openPane($, w)
  expect(w.runs).toEqual([])
  for (const surface of SURFACES) {
    expect(await paneLines($, surface)).toEqual(['Não é um projeto OpenSpec devkit.'])
    const band = await $.ui.mount({ ...BAND, surface })
    expect(await texts(band)).toEqual(['engine'])
    await band.unmount()
  }
})

test('D4 a devkit project with no scripts folder (no repository hooks, no installed devkit-openspec) is one line and no process', async ($, on) => {
  const w = world(on, { scripts: false })
  await start($)
  await openPane($, w)
  expect(w.runs).toEqual([])
  expect(await paneLines($)).toEqual(['Sem devkit-openspec: instale devkit-openspec@devkit --scope project.'])
})

// ---------------------------------------------------------------- what the pane runs (AC-12, D-4)

test('AC-12 on open the pane reads the branch, then runs the board, whose in-progress row carries its state, online, in pt-BR by default, from the session root, and nothing else', async ($, on) => {
  const w = world(on)
  await start($)
  expect(w.registered).toEqual(['/devkit-panel', 'tool:status'])
  await openPane($, w)
  expect(w.runs).toEqual([
    { argv: ['git', '-C', '/w', 'rev-parse', '--abbrev-ref', 'HEAD'], cwd: '/w', env: { DEVKIT_HOST: 'app' }, timeoutMs: 10_000 },
    { argv: ['node', `${SCRIPTS}/roadmap-loop.mjs`, 'status', '--board', '--lang', 'pt-BR'], cwd: '/w', env: { DEVKIT_HOST: 'app' }, timeoutMs: READ_LIMIT_MS },
  ])
})

test('AC-12 with the pack\'s language en every process the pane runs gets --lang en', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(nodeRuns(w).map(r => r.argv.slice(-2))).toEqual([['--lang', 'en']])
})

test('AC-12 the roadmap panel alone runs no flow-check and reads no tasks.md or proposal.md', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(nodeRuns(w).some(r => String(r.argv[1]).endsWith('/flow-check.mjs'))).toBe(false)
  expect(w.reads.some(p => p.endsWith('/tasks.md') || p.endsWith('/proposal.md'))).toBe(false)
})

// ---------------------------------------------------------------- the per-change state reads (AC-12, AC-13, D-4, task 1.6c)

test('D-4 a board with no in-progress line runs no state read', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', ready: ['r'], stuck: ['k'] }]))
  await start($)
  await openPane($, w)
  expect(stateRuns(w)).toEqual([])
})

/** A board read that gives no board answer runs no state read. */
const noStatesWhen = (board: Answer): TestBody => async ($, on) => {
  const w = world(on)
  w.board = board
  await start($)
  await openPane($, w)
  expect(boardRuns(w)).toHaveLength(1)
  expect(stateRuns(w)).toEqual([])
}
test('D-4 no state read when the board read fails', noStatesWhen({ exitCode: 1, stdout: '', stderr: 'boom\n' }))
test('D-4 no state read when the board read passes its time limit', noStatesWhen(timedOut()))
test('D-4 no state read when the board answer is of version 2', noStatesWhen(ok(JSON.stringify({ version: 2, roadmaps: [] }))))
test('D-4 no state read when the board answers its usage error', noStatesWhen({ exitCode: 3, stdout: '', stderr: 'usage: roadmap-loop.mjs ...\n' }))

test('D-4 no argv on any trigger is state without --change, and none is offline', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 'b' }] }]))
  await start($)
  await openPane($, w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  await settle(w)
  await turn($)
  await settle(w)
  await w.clock.advance(TICK_MS)
  await settle(w)
  await ui.unmount()
  // the session's change once per trigger; the board's rows carry a's and b's states
  expect(stateIds(w)).toEqual(['feat', 'feat', 'feat', 'feat'])
  expect(nodeRuns(w).filter(r => r.argv.includes('state') && !r.argv.includes('--change'))).toEqual([])
  expect(nodeRuns(w).filter(r => r.argv.includes('--offline'))).toEqual([])
})

test('AC-12 AC-9 no conduct-check, no deliver-check, no tool call, no prompt and no transcript on any trigger or press', async ($, on) => {
  const w = world(on)
  await start($)
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'band:open' })
  await settle(w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  await turn($)
  await w.clock.advance(TICK_MS)
  await settle(w)
  await command($, 'status')
  await $.tool.call({ tool: 'mcp__devkit-panel__status' })
  await command($)
  await settle(w)
  await ui.unmount()
  await band.unmount()
  expect(nodeRuns(w).some(r => /\/(conduct|deliver)-check\.mjs$/.test(String(r.argv[1])))).toBe(false)
  expect(w.calls.filter(c => c.tool !== 'mcp__devkit-panel__status')).toEqual([])
  expect(w.forbidden).toEqual([])
})

// ---------------------------------------------------------------- when it reads (AC-13, D-12)

test('AC-13 session start reads nothing; a turn end and the tick read nothing while the pane is closed', async ($, on) => {
  const w = world(on)
  await start($)
  await settle(w)
  await turn($)
  await w.clock.advance(TICK_MS)
  await settle(w)
  expect(w.runs).toEqual([])
})

test('AC-13 the pane reads on open, on Refresh, at a main-loop turn\'s end and at the 5-minute tick while open; never for a subagent\'s turn', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(boardRuns(w)).toHaveLength(1)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  await settle(w)
  expect(boardRuns(w)).toHaveLength(2)
  await turn($)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(3)
  await turn($, 'agent-1')
  await settle(w)
  expect(boardRuns(w)).toHaveLength(3)
  await w.clock.advance(TICK_MS)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(4)
  await ui.unmount()
  // closed again: neither the turn's end nor the tick reads
  await command($)
  await turn($)
  await w.clock.advance(TICK_MS)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(4)
})

test('AC-13 two triggers during a read make one read: Refresh twice, then a turn end, while the board is held', async ($, on) => {
  const w = world(on)
  await start($)
  const held = gate()
  w.hold = argv => (String(argv[1]).endsWith('/roadmap-loop.mjs') ? held.promise : undefined)
  await command($)
  await settle(w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  await ui.press({ key: 'refresh' })
  await turn($)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(1)
  w.hold = undefined
  held.release()
  await settle(w)
  expect(boardRuns(w)).toHaveLength(1)
  await ui.unmount()
})

test('AC-13 while a read is under way the footer reads Atualizando… and the last read stays drawn', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const held = gate()
  w.hold = () => held.promise
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  await settle(w)
  await ui.redraw()
  const all = await lines(ui)
  expect(all.at(-1)).toBe('Atualizando…')
  expect(all).toContain(CHOICES.replaceAll(' · ', ' '))
  w.hold = undefined
  held.release()
  await settle(w)
  await ui.redraw()
  expect((await lines(ui)).at(-1)).toBe('Atualizado agora · próxima em 5 min')
  await ui.unmount()
})

/** A rate-limit line in one place of one read pauses the reads 15 minutes, says so in the footer, and the next trigger after them reads. */
const pausedBy = (set: (w: World) => void): TestBody => async ($, on) => {
  const w = world(on)
  set(w)
  await start($)
  await openPane($, w)
  expect(boardRuns(w)).toHaveLength(1)
  w.board = ok(BOARD_STDOUT)
  w.state = id => ok(stateOf(id))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  await turn($)
  await w.clock.advance(TICK_MS)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(1)
  await ui.redraw()
  expect((await lines(ui)).at(-1)).toBe('Leituras pausadas: o GitHub limitou as chamadas. Voltam em 10 min.')
  // just before the 15 minutes end the tick still reads nothing; the tick at their end reads
  await w.clock.advance(PAUSE_MS - TICK_MS - 1_000)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(1)
  await w.clock.advance(1_000)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(2)
  await ui.redraw()
  expect((await lines(ui)).at(-1)).toBe('Atualizado agora · próxima em 5 min')
  await ui.unmount()
}

test('AC-13 a rate-limit line in the session\'s change\'s state read\'s stdout pauses the reads for 15 minutes', pausedBy(w => {
  onFeat(w)
  w.state = id => (id === 'feat' ? { exitCode: 3, stdout: '{"version":1,"error":"gh: API rate limit exceeded for user ID 1"}', stderr: '' } : ok(stateOf(id)))
}))
test('AC-13 a rate-limit line in the session\'s change\'s state read\'s error pauses the reads for 15 minutes', pausedBy(w => {
  onFeat(w)
  w.state = id => (id === 'feat' ? { reject: 'API rate limit exceeded' } : ok(stateOf(id)))
}))
test('AC-13 a rate-limit line in a read\'s stderr pauses the reads for 15 minutes', pausedBy(w => {
  w.board = { exitCode: 1, stdout: '', stderr: 'GraphQL: rate limited\n' }
}))
test('AC-13 a rate-limit line in a run\'s error pauses the reads for 15 minutes', pausedBy(w => {
  w.board = { reject: 'secondary rate limit' }
}))

// ---------------------------------------------------------------- a read that fails (D-4)

test('D-4 a board read past its time limit keeps the earlier boards and the earlier states, the earlier board\'s entries, drawn under its line, and runs no state read', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  w.board = timedOut()
  await turn($)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(2)
  expect(stateRuns(w)).toHaveLength(0)
  await unfoldPanels($, w)
  const lines = await statusLines($)
  expect(lines.slice(0, 2)).toEqual([TITLE, 'A leitura do roadmap passou do limite de 120 s'])
  expect(lines).toContain(CHOICES.replace('⌄ suite 4', '› suite 4').replace('› Panel 2', '⌄ Panel 2'))
  expect(lines).toContain('  Etapa: Implementation, fase 1 de 6 · 1 de 2 etapas feitas')
})

/**
 * The session's change `feat` read once, then its read answers `failure` on the turn: the change panel draws a line naming `feat`, the
 * band keeps feat's last good stage and who acts (D-11 #1), and the board's rows give the other states anew.
 */
const keptAfter = (failure: Answer, line: string): TestBody => async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  expect(await bandLines($)).toEqual(['◐ feat · implementation, fase 1 de 2 · 3 de 5 tarefas · Claude age Abrir painel'])
  w.state = id => (id === 'feat' ? failure : ok(stateOf(id, 'blocked')))
  await turn($)
  await settle(w)
  expect(stateIds(w)).toEqual(['feat', 'feat'])
  const text = await statusLines($)
  // the change panel draws the line and no stage rows (D-4 step 3); the last good state is the band's
  expect(text).toContain(line)
  expect(await bandLines($)).toEqual(['◐ feat · implementation · Claude age Abrir painel'])
  await pressPane($, w, 'roadmap')
  await unfoldPanels($, w)
  const roadmap = await statusLines($)
  expect(after(roadmap, '⌄ Read-only panels')).toBe('  espera você')
  expect(roadmap).toContain('  Etapa: Implementation, fase 1 de 6 · 1 de 2 etapas feitas')
}
test('D-4 a failed state read keeps that change\'s last good state under a line naming it, and the other states stay', keptAfter({ exitCode: 1, stdout: '', stderr: 'boom\n' }, 'Não foi possível ler a change feat: boom'))
test('D-4 a state read past its time limit keeps that change\'s last good state under a line naming it and the 30 s limit', keptAfter(timedOut(STATE_LIMIT_MS), 'A leitura do estado de feat passou do limite de 30 s'))

test('D-4 D-13 D-22 a board row with state null draws its line with no dots, no stage count and no who-acts text, and no error line', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 'b' }] }]))
  w.state = id => (id === 'b' ? { reject: 'spawn node ENOENT' } : ok(stateOf(id)))
  await start($)
  await openPane($, w)
  expect(stateRuns(w)).toEqual([])
  await pressPane($, w, 'fold:line:default:b')
  const text = await statusLines($)
  expect(between(text, 'Faltam 2 de 2 · arquivo roadmap.md', '')).toEqual(['› a', '  em andamento · esta máquina', '⌄ b', '  em andamento', '  id: b'])
  expect(text.filter(l => l.includes('Não foi possível') || l.includes('passou do limite'))).toEqual([])
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ key: 'change:b' })).toBeUndefined()
  await ui.unmount()
})

test('D-4 with no earlier answer a timed-out board draws only its line: no board, no state read', async ($, on) => {
  const w = world(on)
  w.board = timedOut()
  await start($)
  await openPane($, w)
  expect(await statusLines($)).toEqual(oneLine('A leitura do roadmap passou do limite de 120 s'))
  expect(stateRuns(w)).toEqual([])
})

test('D-4 a change no longer in progress is no longer drawn', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 'b' }] }]))
  await start($)
  await openPane($, w)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }] }]))
  await turn($)
  await settle(w)
  expect((await statusLines($)).filter(l => /^› [ab]$/.test(l))).toEqual(['› a'])
})

test('D-4 a board answer of version 2 is one line saying devkit-openspec is newer than the panel', async ($, on) => {
  const w = world(on)
  w.board = ok(JSON.stringify({ version: 2, roadmaps: [] }))
  await start($)
  await openPane($, w)
  expect(await statusLines($)).toEqual(oneLine('O devkit-openspec é mais novo que este painel.'))
})

test('D-4 a state answer of version 2 of the session\'s change is the same one line', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => (id === 'feat' ? ok(JSON.stringify({ version: 2, changes: [] })) : ok(stateOf(id)))
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('O devkit-openspec é mais novo que este painel.')
})

test('D-4 a state answer of the session\'s change that names no change is the failed line of that change', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => (id === 'feat' ? ok(JSON.stringify({ version: 1, changes: [] })) : ok(stateOf(id)))
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('Não foi possível ler a change feat: the answer names no change')
})

test('D-4 the board\'s usage error (an older devkit-openspec) is one line saying to update it', async ($, on) => {
  const w = world(on)
  w.board = { exitCode: 3, stdout: '{"version":1,"error":"unknown option --board; usage: roadmap-loop.mjs run ...","reply":"x"}', stderr: 'roadmap-loop: unknown option --board; usage: roadmap-loop.mjs run ...\n' }
  await start($)
  await openPane($, w)
  expect(await statusLines($)).toEqual(oneLine('Este devkit-openspec não tem o quadro: atualize-o.'))
})

test('D-4 in English a failed and a timed-out state read each name their change: the session\'s change and a pressed one', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'feat' }, { id: 'a' }] }]))
  // a's read answers until its Open is pressed (a row with no state has no Open press), and a then keeps its last good state (D-4)
  let isLate = false
  w.state = id => (id === 'feat' ? { exitCode: 1, stdout: '', stderr: 'boom\n' } : isLate ? timedOut(STATE_LIMIT_MS) : ok(stateOf(id)))
  await start($)
  await openPane($, w)
  // the pane opens on feat's panel; a's line is pressed on the roadmap panel
  await pressPane($, w, 'roadmap')
  await pressPane($, w, 'fold:line:default:a')
  isLate = true
  await pressPane($, w, 'change:a')
  expect(between(await statusLines($, 'roadmap'), '2 left of 2 · file roadmap.md', '').filter(l => !l.startsWith('  id:'))).toEqual(['Could not read the state of feat: boom', '› feat', '  in progress', 'The read of the state of a passed its 30 s limit', '⌄ a', '  in progress · this machine', '  Stage: Implementation · 1 of 2 stages done', '  › Open the change'])
})

test('D-4 a board answer that is not JSON is the error line of the run', async ($, on) => {
  const w = world(on)
  w.board = { exitCode: 0, stdout: 'not json', stderr: '' }
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('Não foi possível ler o roadmap: the answer is not JSON')
})

// ---------------------------------------------------------------- the roadmap panel through register.tsx (D-5, D-7, task 3.1)

test('D-7 a project with no roadmap file reads that it has no roadmap', async ($, on) => {
  const w = world(on)
  w.board = ok(JSON.stringify({ version: 1, roadmaps: [], invalid: [] }))
  await start($)
  await openPane($, w)
  expect((await paneLines($)).slice(0, 2)).toEqual([TITLE, 'Este projeto não tem roadmap'])
})

type Node = { type?: string; props?: Record<string, unknown>; children?: unknown[] }
/** Every node of a drawn tree, in document order. */
const nodesOf = (n: unknown): Node[] => (isNode(n) ? [n, ...(n.children ?? []).flatMap(nodesOf)] : [])
/** The drawn tree of the pane on the desktop at this body width. */
const treeAt = async ($: Engine, bodyColumns: number): Promise<Node[]> => {
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, bodyColumns } })
  const all = nodesOf(await ui.drawn())
  await ui.unmount()
  return all
}

/** The first lines of the roadmap panel on the fixture's six boards: the title, the banner and the choices. */
const HEAD = [TITLE, '', '2 changes esperam você · 1 em andamento', '', CHOICES]

// ---------------------------------------------------------------- the band through register.tsx (D-4 step 3, D-6, D-11, task 3.1)

/** A `tasks.md` of two phases, 3 of 5 tasks done. */
const TASKS = '## 1. One\n\n- [x] 1.1 a\n- [x] 1.2 b\n- [x] 1.9 Gate: `x`\n\n## 2. Two\n\n- [ ] 2.1 c\n- [ ] 2.9 Gate: `y`\n'
const FEAT_TASKS = '/w/.claude/worktrees/feat/openspec/changes/feat/tasks.md'
const FEAT_PROPOSAL = '/w/.claude/worktrees/feat/openspec/changes/feat/proposal.md'
/** The session's worktree on branch `feat`, whose folder is there, and `feat`'s `tasks.md` and `proposal.md` under the root its state names. */
const onFeat = (w: World): void => {
  w.branch = ok('feat\n')
  w.dirs.add('/w/openspec/changes/feat')
  w.files.set(FEAT_TASKS, TASKS)
  w.files.set(FEAT_PROPOSAL, PROPOSAL_TEXT)
}
const bandLines = async ($: Engine): Promise<string[]> => {
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const all = await lines(band)
  await band.unmount()
  return all
}
/** The colour of the band's glyph. */
const bandGlyphColor = async ($: Engine): Promise<unknown> => {
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const glyph = nodesOf(await band.drawn()).find(n => n.type === 'Text' && leaves(n).join('') === '◐')
  await band.unmount()
  return glyph?.props?.color
}

test('D-11 #1 a session on a change\'s branch: the band reads its change line with its phase and tasks from its own tasks.md, its glyph green', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  expect(await bandLines($)).toEqual(['◐ feat · implementation, fase 1 de 2 · 3 de 5 tarefas · Claude age Abrir painel'])
  expect(await bandGlyphColor($)).toBe(MOCK.done)
})

test('D-11 #1 in English the change line reads in English', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  expect(await bandLines($)).toEqual(['◐ feat · implementation, phase 1 of 2 · 3 of 5 tasks · Claude acts Open panel'])
})

test('D-4 step 3 the session\'s change behind the roadmap panel: its state and tasks.md on every refresh, no flow-check, no proposal.md', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  // the pane opened on feat's change panel; "› Roadmap" shows the roadmap panel, and the reads after that press are counted
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'roadmap' })
  const runsBefore = w.runs.length
  const readsBefore = w.reads.length
  await ui.press({ key: 'refresh' })
  await settle(w)
  await ui.unmount()
  const runs = w.runs.slice(runsBefore)
  const reads = w.reads.slice(readsBefore)
  expect(stateIds(w).filter(id => id === 'feat')).toHaveLength(2)
  expect(w.reads.filter(p => p === FEAT_TASKS)).toHaveLength(2)
  expect(runs.some(r => String(r.argv[1]).endsWith('/flow-check.mjs'))).toBe(false)
  expect(reads.some(p => p.endsWith('/proposal.md'))).toBe(false)
  // the branch is read when the pane opens, not on every refresh
  expect(w.runs.filter(r => r.argv[0] === 'git')).toHaveLength(1)
  // the band draws feat's counts from its own reads behind the roadmap panel
  expect(await bandLines($)).toEqual(['◐ feat · implementation, fase 1 de 2 · 3 de 5 tarefas · Claude age Abrir painel'])
})

test('D-4 step 1 the session\'s change is read with the board, before the board lands, and once when it is also in progress', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'feat' }, { id: 'a' }] }]))
  const held = gate()
  w.hold = argv => (String(argv[1]).endsWith('/roadmap-loop.mjs') ? held.promise : undefined)
  await start($)
  await openPane($, w)
  expect(stateIds(w)).toEqual(['feat'])
  w.hold = undefined
  held.release()
  await settle(w)
  expect(stateIds(w)).toEqual(['feat'])
  await pressPane($, w, 'roadmap')
  await pressPane($, w, 'fold:line:default:feat')
  expect(await statusLines($)).toContain('  Etapa: Implementation · 1 de 2 etapas feitas')
})

test('D-4 the session\'s change and the board share the cap of 4 processes at once: the board and feat, no read for the board\'s rows', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.board = ok(boardWith([{ name: 'default', inProgress: ['a', 'b', 'c', 'd', 'e'].map(id => ({ id })) }]))
  const held = gate()
  w.hold = argv => (String(argv[1]).endsWith('/change-loop.mjs') ? held.promise : undefined)
  await start($)
  await openPane($, w)
  expect(w.maxActive).toBe(2)
  held.release()
  await settle(w)
  expect(stateIds(w)).toEqual(['feat'])
  expect(w.maxActive).toBe(2)
})

test('D-11 #1 a state answer with no root reads no tasks.md, and the change line leaves the phase and task part out', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => ok(stateOf(id, 'running', { root: null }))
  await start($)
  await openPane($, w)
  expect(w.reads.some(p => p.endsWith('/tasks.md'))).toBe(false)
  expect(await bandLines($)).toEqual(['◐ feat · implementation · Claude age Abrir painel'])
})

test('D-11 #1 a failed state read of the session\'s change keeps the last good stage and who acts, without the phase and task part', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => ok(stateOf(id, 'waiting-for-owner'))
  await start($)
  await openPane($, w)
  expect(await bandLines($)).toEqual(['◐ feat · implementation, fase 1 de 2 · 3 de 5 tarefas · você age Abrir painel'])
  expect(await bandGlyphColor($)).toBe(MOCK.accent)
  w.state = () => ({ exitCode: 1, stdout: '', stderr: 'boom\n' })
  await turn($)
  await settle(w)
  expect(await bandLines($)).toEqual(['◐ feat · implementation · você age Abrir painel'])
})

test('D-11 #1 a failed state read of the session\'s change with no earlier answer shows ◐ and its id alone', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = () => timedOut(STATE_LIMIT_MS)
  await start($)
  await openPane($, w)
  expect(await bandLines($)).toEqual(['◐ feat Abrir painel'])
})

test('D-11 #2 a session on a branch with no change folder: the roadmap line, and no state read for the branch', async ($, on) => {
  const w = world(on)
  w.branch = ok('feat\n')
  await start($)
  await openPane($, w)
  expect(stateIds(w)).toEqual([])
  expect(await bandLines($)).toEqual(['◐ roadmap · 1 em andamento · 2 esperam você · 69 de 86 arquivadas Abrir painel'])
  expect(await bandGlyphColor($)).toBe(MOCK.accent)
})

test('D-11 #2 a branch read that exits non-zero names no change, even when its stdout is a change folder\'s name', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.branch = { exitCode: 128, stdout: 'feat\n', stderr: 'fatal: bad revision\n' }
  await start($)
  await openPane($, w)
  expect(stateIds(w)).toEqual([])
  expect(await bandLines($)).toEqual(['◐ roadmap · 1 em andamento · 2 esperam você · 69 de 86 arquivadas Abrir painel'])
})

test('D-11 #2 a failed branch read: the roadmap line, in English', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  w.branch = { reject: 'fatal: not a git repository' }
  await start($)
  await openPane($, w)
  expect(await bandLines($)).toEqual(['◐ roadmap · 1 in progress · 2 wait for you · 69 of 86 archived Open panel'])
})

test('D-11 #2 with nothing waiting the roadmap line says so, its glyph green', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }], archived: 68, total: 86 }]))
  await start($)
  await openPane($, w)
  expect(await bandLines($)).toEqual(['◐ roadmap · 1 em andamento · nada espera você · 68 de 86 arquivadas Abrir painel'])
  expect(await bandGlyphColor($)).toBe(MOCK.done)
})

test('D-11 before any read the band is ◐ devkit with its button, in English', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  await start($)
  expect(await bandLines($)).toEqual(['◐ devkit Open panel'])
  expect(w.runs).toEqual([])
})

test('D-12 the footer counts whole minutes since the read and until the next one', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  await w.clock.advance(2 * 60_000 + 5_000)
  expect((await paneLines($)).at(-1)).toBe('Atualizado há 2 min · próxima em 3 min')
})

test('D-12 /devkit-panel status prints the roadmap panel of the last read and runs nothing; before any read, the not-read line', async ($, on) => {
  const w = world(on)
  await start($)
  expect(await statusLines($)).toEqual(['Nada lido ainda.'])
  await openPane($, w)
  const before = w.runs.length
  expect((await statusLines($)).slice(0, HEAD.length)).toEqual(HEAD)
  expect(await statusLines($)).toContain(CHOICES)
  expect(w.runs).toHaveLength(before)
})

test('D-12 the status tool answers the same text and runs nothing, with the pane closed', async ($, on) => {
  const w = world(on)
  await start($)
  const answer = await $.tool.call({ tool: 'mcp__devkit-panel__status' })
  expect(String(answer.result)).toBe('Nada lido ainda.')
  expect(w.runs).toEqual([])
})

// ---------------------------------------------------------------- the second pane: the help panel (D-6, D-10, task 4.1)

const DETAIL = 'devkit-panel-detail'
const DETAIL_PANE = { ...PANE, requestId: DETAIL } as const
/** The lines of the second pane as it is drawn now. */
const detailLines = async ($: Engine): Promise<string[]> => {
  const ui = await $.ui.mount({ ...DETAIL_PANE, surface: 'desktop' })
  const all = await lines(ui)
  await ui.unmount()
  return all
}
/** Presses `› Como usar` on the roadmap panel. */
const pressHelp = async ($: Engine): Promise<void> => {
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'help' })
  await ui.unmount()
}

test('D-6 D-10 a press on › Como usar opens the help panel in the second pane with focus and closeOnEscape, from the project\'s config, and runs nothing', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const before = w.runs.length
  await pressHelp($)
  expect(w.openArgs.at(-1)).toMatchObject({ id: DETAIL, title: 'devkit · como usar', focus: true, closeOnEscape: true })
  const all = await detailLines($)
  expect(all[0]).toBe('devkit · como usar Esc fecha')
  // the world's config: devkit-lite shipped by merge, no devkit block (files in English, the default)
  expect(all.slice(all.indexOf('Este projeto') + 1)).toEqual([
    'Motor: Claude',
    'Entrega: com merge automático',
    'Arquivos em inglês, conversa em português',
    'Tarefas do Jira: pelo conector da sessão',
    'Testes E2E: não roda',
  ])
  expect(w.runs).toHaveLength(before)
  expect(w.forbidden).toEqual([])
})

test('D-10 in English the help panel reads in English, the conversation in English', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  await pressHelp($)
  const all = await detailLines($)
  expect(all[0]).toBe('devkit · how to use Esc closes')
  expect(all).toContain('Files in English, conversation in English')
})

test('D-6 the second pane opens only on a press: no read, Refresh, turn end, tick or render of either pane opens it', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  await settle(w)
  await turn($)
  await w.clock.advance(TICK_MS)
  await settle(w)
  await ui.redraw()
  await ui.unmount()
  // drawn with no subject, the second pane holds nothing
  expect(await detailLines($)).toEqual([])
  await bandLines($)
  expect(w.opens).toEqual(['devkit-panel'])
})

// ---------------------------------------------------------------- the band (D-11; the engine's band kept)

test('the band passes to the engine outside a devkit project', async ($, on) => {
  const w = world(on, { devkit: false })
  await start($)
  await settle(w)
  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await texts(ui)).toEqual(['engine'])
    expect(await ui.find({ key: 'band:open' })).toBeUndefined()
    await ui.unmount()
  }
})

test('the band passes to the engine under a survey; before any read it draws ◐ devkit with its button', async ($, on) => {
  const w = world(on)
  await start($)
  await settle(w)
  for (const surface of SURFACES) {
    const survey = await $.ui.mount({ ...BAND, surface, props: { ...BAND.props, hasSurvey: true } })
    expect(await texts(survey)).toEqual(['engine'])
    await survey.unmount()
    const band = await $.ui.mount({ ...BAND, surface })
    expect(await texts(band)).toContain('◐ devkit')
    expect((await band.find({ key: 'band:open' })) !== undefined).toBe(true)
    expect(await lines(band)).toEqual(['◐ devkit Abrir painel'])
    await band.unmount()
  }
  expect(w.runs).toEqual([])
})

// ---------------------------------------------------------------- which panel, the switches and the text form (D-4, D-6, D-8, D-9, D-12, task 5.1)

const CHANGE_TITLE = 'devkit · tech lead › Atualizar'
const SESSION_HEAD = [CHANGE_TITLE, 'Esta conversa conduz', 'feat']
const NOTHING_READ = 'Nada lido ainda.'
const NO_CHANGE = 'Nenhuma change lida.'
const USAGE = '/devkit-panel [status [roadmap [<name>]|change|stage|help]]'
const PANELS_ROOT = '/w/.claude/worktrees/coordination-panels'
const PANELS_TASKS = `${PANELS_ROOT}/openspec/changes/coordination-panels/tasks.md`
const PANELS_PROPOSAL = `${PANELS_ROOT}/openspec/changes/coordination-panels/proposal.md`
const flowRuns = (w: World) => nodeRuns(w).filter(r => String(r.argv[1]).endsWith('/flow-check.mjs'))
type MountArgs = Parameters<Engine['ui']['mount']>[0]
/** Presses the Button keyed `key` on the main pane, and lets what it started settle. */
const pressPane = async ($: Engine, w: World, key: string): Promise<void> => {
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key })
  await ui.unmount()
  await settle(w)
}
/** Selects the roadmap of the fixture's line of this clone and unfolds that line, so its Open press is drawn; a second call folds nothing. */
const unfoldPanels = async ($: Engine, w: World): Promise<void> => {
  await pressPane($, w, 'pick:panels')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const isOpen = (await ui.find({ key: 'change:coordination-panels' })) !== undefined
  await ui.unmount()
  if (!isOpen) await pressPane($, w, 'fold:line:panels:coordination-panels')
}
/** The runs and the reads after this point: call what it returns to get them. */
const mark = (w: World) => {
  const runs = w.runs.length
  const reads = w.reads.length
  return () => ({ runs: w.runs.slice(runs), reads: w.reads.slice(reads) })
}
/** The change id a state read or a flow-check run asks for. */
const idOf = (r: { argv: readonly string[] }): string => {
  const at = r.argv.indexOf('--change')
  return at > 0 ? String(r.argv[at + 1]) : String(r.argv[2])
}

/** The first panel by the session's branch (D-6): the branch `set` gives, then the first lines of the text form and of the pane. */
const firstPanel = (set: (w: World) => void, head: string[]): TestBody => async ($, on) => {
  const w = world(on)
  set(w)
  await start($)
  await openPane($, w)
  expect((await statusLines($)).slice(0, head.length)).toEqual(head)
  expect((await paneLines($)).slice(0, head.length)).toEqual(head)
}
const ROADMAP_HEAD = [TITLE]
test('D-6 a session on a change\'s branch whose folder is in its worktree opens on that change\'s panel', firstPanel(onFeat, SESSION_HEAD))
test('D-6 a session on main opens on the roadmap panel', firstPanel(() => undefined, ROADMAP_HEAD))
test('D-6 a session on a detached head opens on the roadmap panel', firstPanel(w => {
  onFeat(w)
  w.branch = ok('HEAD\n')
}, ROADMAP_HEAD))
test('D-6 a session on a branch with no change folder opens on the roadmap panel', firstPanel(w => {
  w.branch = ok('feat\n')
}, ROADMAP_HEAD))
test('D-6 a failed branch read opens on the roadmap panel', firstPanel(w => {
  onFeat(w)
  w.branch = { reject: 'fatal: not a git repository' }
}, ROADMAP_HEAD))

test('D-6 a press on an in-progress line shows that change\'s panel and › Roadmap the roadmap panel again, with no tool call and no other pane', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  await unfoldPanels($, w)
  await pressPane($, w, 'change:coordination-panels')
  expect((await statusLines($)).slice(0, 3)).toEqual([CHANGE_TITLE, 'Change', 'coordination-panels'])
  expect((await paneLines($)).slice(0, 3)).toEqual([CHANGE_TITLE, 'Change', 'coordination-panels'])
  await pressPane($, w, 'roadmap')
  expect((await statusLines($)).slice(0, 1)).toEqual(ROADMAP_HEAD)
  expect(w.calls).toEqual([])
  expect(w.opens).toEqual(['devkit-panel'])
  expect(w.forbidden).toEqual([])
})

test('D-6 a line open on another machine has no press; a line of this clone has one', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 's', machine: 'avell' }] }]))
  await start($)
  await openPane($, w)
  await pressPane($, w, 'fold:line:default:a')
  await pressPane($, w, 'fold:line:default:s')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ key: 'change:a' })).toBeDefined()
  expect(await ui.find({ key: 'change:s' })).toBeUndefined()
  await ui.unmount()
  expect(between(await statusLines($), '⌄ s', '')).toEqual(['  em andamento · avell', '  id: s'])
})

test('change-state-other-machine AC-5 AC-6 the pane draws a remote row\'s state without a state read, no press, and the Now box and the band count nothing waiting', async ($, on) => {
  const w = world(on)
  const remote = rowStateOf(ok(stateOf('s', 'waiting-for-owner', { root: null })))
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 's', machine: 'avell', state: remote }] }]))
  await start($)
  await openPane($, w)
  expect(stateIds(w)).not.toContain('s')
  await pressPane($, w, 'fold:line:default:s')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ key: 'change:s' })).toBeUndefined()
  await ui.unmount()
  const text = await statusLines($, 'roadmap')
  expect(text).toContain('  em andamento · avell')
  expect(text).toContain('  Etapa: Implementation, fase 1 de 6 · 1 de 2 etapas feitas'.replace(', fase 1 de 6', ''))
  expect(text).toContain('Nada espera você · 2 changes em andamento')
  expect((await bandLines($))[0]).toContain('nada espera você')
  expect(await bandGlyphColor($)).toBe(MOCK.done)
})

test('D-11 #3 the band\'s button opens the pane when it is closed and leaves it open when it is open, and does nothing else', async ($, on) => {
  const w = world(on)
  await start($)
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'band:open' })
  await settle(w)
  expect(w.panes).toEqual(['devkit-panel'])
  const runs = w.runs.length
  await band.press({ key: 'band:open' })
  await settle(w)
  await band.redraw()
  expect(w.panes).toEqual(['devkit-panel'])
  expect(w.opens).toEqual(['devkit-panel'])
  expect(w.closes).toEqual([])
  expect(w.runs).toHaveLength(runs)
  // the button only opens: its label stays the open label, never a close one
  expect((await band.findAll({ type: 'Button' })).map(b => b.props.label)).toEqual(['Abrir painel'])
  await band.unmount()
})

test('D-12 /devkit-panel toggles the pane: it opens it when closed and closes it when open', async ($, on) => {
  const w = world(on)
  await start($)
  expect((await command($)).text).toBe('painel devkit aberto')
  await settle(w)
  expect(w.panes).toEqual(['devkit-panel'])
  expect((await command($)).text).toBe('painel devkit fechado')
  expect(w.panes).toEqual([])
  expect(w.closes).toEqual(['devkit-panel'])
})

test('D-12 /devkit-panel status and the tool print the shown screen from the last read and run nothing: the change panel on a change\'s branch', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  expect(await statusLines($)).toEqual([NOTHING_READ])
  await openPane($, w)
  const runs = w.runs.length
  const text = await statusLines($)
  expect(text.slice(0, 3)).toEqual(SESSION_HEAD)
  const answer = await $.tool.call({ tool: 'mcp__devkit-panel__status' })
  expect(String(answer.result)).toBe(text.join('\n'))
  expect(w.runs).toHaveLength(runs)
})

test('D-12 /devkit-panel status roadmap, change, stage and help each print that screen from the last read, run nothing and switch nothing', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  const runs = w.runs.length
  expect((await statusLines($, 'roadmap')).slice(0, 1)).toEqual(ROADMAP_HEAD)
  expect((await statusLines($, 'change')).slice(0, 3)).toEqual(SESSION_HEAD)
  expect((await statusLines($, 'stage')).slice(0, 3)).toEqual(['‹ feat · Esc fecha', 'Etapa 2 de 2', 'Implementação'])
  expect((await statusLines($, 'help'))[0]).toBe('devkit · como usar · Esc fecha')
  // nothing switched: the main pane still shows feat's panel and the second pane is not open
  expect((await statusLines($)).slice(0, 3)).toEqual(SESSION_HEAD)
  expect((await paneLines($)).slice(0, 3)).toEqual(SESSION_HEAD)
  expect(await detailLines($)).toEqual([])
  expect(w.opens).toEqual(['devkit-panel'])
  expect(w.runs).toHaveLength(runs)
})

test('D-12 change and stage with no change read print the no-change line: a session on main', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(await statusLines($, 'change')).toEqual([NO_CHANGE])
  expect(await statusLines($, 'stage')).toEqual([NO_CHANGE])
})

test('D-12 change and stage with the roadmap panel shown in a session on a change\'s branch print the no-change line', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  await pressPane($, w, 'roadmap')
  expect(await statusLines($, 'change')).toEqual([NO_CHANGE])
  expect(await statusLines($, 'stage')).toEqual([NO_CHANGE])
})

test('D-12 change and stage while the shown change\'s state read has neither answered nor failed print the no-change line', async ($, on) => {
  const w = world(on)
  onFeat(w)
  const held = gate()
  w.hold = argv => (String(argv[1]).endsWith('/change-loop.mjs') ? held.promise : undefined)
  await start($)
  await openPane($, w)
  expect(await statusLines($, 'change')).toEqual([NO_CHANGE])
  expect(await statusLines($, 'stage')).toEqual([NO_CHANGE])
  w.hold = undefined
  held.release()
  await settle(w)
})

test('D-12 with the shown change\'s state read failed, change prints the change panel with its failed-read line and stage the same line', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => (id === 'feat' ? { exitCode: 1, stdout: '', stderr: 'boom\n' } : ok(stateOf(id)))
  await start($)
  await openPane($, w)
  const change = await statusLines($, 'change')
  expect(change.slice(0, 3)).toEqual(SESSION_HEAD)
  expect(change).toContain('Não foi possível ler a change feat: boom')
  const stage = await statusLines($, 'stage')
  expect(stage).toContain('Não foi possível ler a change feat: boom')
  expect(stage).not.toContain(NO_CHANGE)
})

test('D-12 an unknown word prints the usage line and runs nothing', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const runs = w.runs.length
  expect(await statusLines($, 'board')).toEqual([USAGE])
  expect(w.runs).toHaveLength(runs)
})

test('D-12 a screen word before any read prints the not-read line and runs nothing', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  for (const word of ['roadmap', 'change', 'stage', 'help']) expect(await statusLines($, word)).toEqual([NOTHING_READ])
  expect(w.runs).toEqual([])
})

test('D-12 the bare status while the second pane shows the stage detail prints the main pane\'s screen; stage prints the detail', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  await pressPane($, w, 'stage:row')
  expect(w.opens).toEqual(['devkit-panel', DETAIL])
  expect((await statusLines($)).slice(0, 3)).toEqual(SESSION_HEAD)
  expect((await statusLines($, 'stage'))[0]).toBe('‹ feat · Esc fecha')
})

/** The keys of every Button a mounted screen draws. */
const buttonKeys = async ($: Engine, mount: MountArgs): Promise<string[]> => {
  const ui = await $.ui.mount(mount)
  const keys = (await ui.findAll({ type: 'Button' })).flatMap(b => (b.key === undefined ? [] : [b.key]))
  await ui.unmount()
  return keys
}
/** The presses that open the second pane: the help panel, the stage detail and a document (D-20); no other press opens any pane. */
const OPENS_DETAIL = ['help', 'stage:row', 'stage:agent', 'stage:file', 'doc:requirements', 'doc:decisions', 'doc:proposal', 'doc:design', 'doc:tasks']

test('AC-11 AC-14 read-only: session start, open, turn end, tick, the text form and every press of the five screens and the band fill nothing, submit nothing, call no tool, write nothing, and open a pane only on the press that asks for it', async ($, on) => {
  const w = world(on)
  onFeat(w)
  // the outside row of the fixture's board gets a state entry, so it is a press and stays in the sweep
  if (!('reject' in w.board)) {
    const board = JSON.parse(w.board.stdout) as { outside: { id: string; state: unknown }[] }
    w.board = ok(JSON.stringify({ ...board, outside: board.outside.map(o => ({ ...o, state: rowStateOf(ok(stateOf(o.id))) })) }))
  }
  await start($)
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'band:open' })
  await band.unmount()
  await settle(w)
  await turn($)
  await w.clock.advance(TICK_MS)
  await settle(w)
  for (const word of [undefined, 'roadmap', 'change', 'stage', 'help']) await statusLines($, word)
  expect(w.opens).toEqual(['devkit-panel'])
  const pressed: string[] = []
  /** Presses every Button of a screen, each on a fresh mount after `reset` put the screen back, and checks what opened. */
  const pressEvery = async (mount: MountArgs, reset: () => Promise<void>): Promise<void> => {
    await reset()
    for (const key of await buttonKeys($, mount)) {
      await reset()
      const before = w.opens.length
      const ui = await $.ui.mount(mount)
      await ui.press({ key })
      await ui.unmount()
      await settle(w)
      expect([key, w.opens.slice(before)]).toEqual([key, OPENS_DETAIL.includes(key) ? [DETAIL] : []])
      pressed.push(key)
    }
  }
  const isShown = async (title: string): Promise<boolean> => (await statusLines($))[0] === title
  const showChange = async (): Promise<void> => {
    if (!(await isShown(CHANGE_TITLE))) {
      await command($)
      await command($)
      await settle(w)
    }
  }
  const showRoadmap = async (): Promise<void> => {
    if (!(await isShown(TITLE))) await pressPane($, w, 'roadmap')
    await pressPane($, w, 'pick:default')
    // the outside row stays unfolded, so that its Open press is among the buttons
    const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
    const isOpen = (await ui.find({ key: 'change:roadmap-run-preopens-sessions' })) !== undefined
    await ui.unmount()
    if (!isOpen) await pressPane($, w, 'fold:outside:roadmap-run-preopens-sessions')
  }
  // the other roadmap, with its line of this clone unfolded, so that its Open press is among the buttons
  const showPanels = async (): Promise<void> => {
    await showRoadmap()
    await unfoldPanels($, w)
  }
  await pressEvery({ ...PANE, surface: 'desktop' }, showChange)
  await pressEvery({ ...PANE, surface: 'desktop' }, showRoadmap)
  await pressEvery({ ...PANE, surface: 'desktop' }, showPanels)
  const showStage = async (): Promise<void> => {
    await showChange()
    await pressPane($, w, 'stage:row')
  }
  await pressEvery({ ...DETAIL_PANE, surface: 'desktop' }, showStage)
  await pressEvery({ ...DETAIL_PANE, surface: 'desktop' }, () => pressPane($, w, 'help'))
  // a document opened from the change panel: its back link closes the second pane and opens nothing
  const showDocument = async (): Promise<void> => {
    await showChange()
    await pressPane($, w, 'doc:proposal')
  }
  await pressEvery({ ...DETAIL_PANE, surface: 'desktop' }, showDocument)
  await pressEvery({ ...BAND, surface: 'desktop' }, async () => undefined)
  for (const key of ['refresh', 'stage:row', 'roadmap', 'help', 'change:coordination-panels', 'pick:default', 'pick:panels', 'fold:line:panels:coordination-panels', 'fold:archived:default', 'fold:ticked:default', 'fold:outside:roadmap-run-preopens-sessions', 'change:roadmap-run-preopens-sessions', 'stage:back', 'stage:file', 'doc:proposal', 'document:back', 'band:open']) expect(pressed).toContain(key)
  expect(w.calls).toEqual([])
  expect(w.forbidden).toEqual([])
})

/** A time of day (`10:31`, `10h31`) or a duration (`4 min`, `30 s`, `há 2`) in a line; a round's label (`17h`) is neither. */
const TIME_RE = /\b\d{1,2}[:h]\d{2}\b|\b\d+ (?:min|s|h)\b|\bhá \d/

test('AC-11 no row of any screen holds a time of day or a duration but the footer', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  for (const word of ['roadmap', 'change', 'stage', 'help']) {
    const text = await statusLines($, word)
    expect([word, text.filter(l => l !== FOOTER && TIME_RE.test(l))]).toEqual([word, []])
  }
  expect((await bandLines($)).filter(l => TIME_RE.test(l))).toEqual([])
  // the footer is the one line that reads a time
  await w.clock.advance(2 * 60_000)
  expect((await statusLines($, 'roadmap')).filter(l => TIME_RE.test(l))).toEqual(['Atualizado há 2 min · próxima em 3 min'])
})

/** The old pane's button labels (`i18n.ts`): its owner buttons that filled the prompt, its close toggle, its copy and editor marks. */
const OLD_LABELS = ['Conduzir', 'Continuar aqui', 'Aprovar plano', 'Responder retro', 'Fechar painel', 'Copiar', '✓ Copiado', '✕', 'Abrir no editor ↗']

test('AC-14 none of the old pane\'s button labels is drawn on any screen or on the band', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  const labels = async (mount: MountArgs): Promise<string[]> => {
    const ui = await $.ui.mount(mount)
    const all = (await ui.findAll({ type: 'Button' })).map(b => String(b.props.label ?? ''))
    await ui.unmount()
    return all
  }
  const drawn = [...(await labels({ ...PANE, surface: 'desktop' })), ...(await labels({ ...BAND, surface: 'desktop' }))]
  await pressPane($, w, 'stage:row')
  drawn.push(...(await labels({ ...DETAIL_PANE, surface: 'desktop' })))
  await pressPane($, w, 'roadmap')
  drawn.push(...(await labels({ ...PANE, surface: 'desktop' })))
  await pressPane($, w, 'help')
  drawn.push(...(await labels({ ...DETAIL_PANE, surface: 'desktop' })))
  expect(drawn).toContain('› Roadmap')
  expect(drawn.filter(l => OLD_LABELS.includes(l))).toEqual([])
})

test('D-8 #15 D-13 the change panel\'s › Roadmap reads the archived of the total lines over the six boards', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  expect(await statusLines($)).toContain('› Roadmap · 69 de 86 arquivadas')
})

test('D-4 the session\'s change shown: its state read first, with the board, then its tasks.md and proposal.md under the root its state names, and no flow-check', async ($, on) => {
  const w = world(on)
  onFeat(w)
  const held = gate()
  w.hold = argv => (String(argv[1]).endsWith('/change-loop.mjs') && argv.includes('feat') ? held.promise : undefined)
  await start($)
  await openPane($, w)
  expect(stateIds(w)).toEqual(['feat'])
  expect(w.reads.filter(p => p === FEAT_TASKS || p === FEAT_PROPOSAL)).toEqual([])
  w.hold = undefined
  held.release()
  await settle(w)
  expect(flowRuns(w)).toEqual([])
  expect(w.reads).toContain(FEAT_TASKS)
  expect(w.reads).toContain(FEAT_PROPOSAL)
  const text = await statusLines($)
  // the proposal's summary line, and the current stage row from the state's stage results and tasks.md
  expect(text[3]).toBe('The devkit pane shows the change this conversation conducts (what it is, where it stands in the flow, what is pending, its documents) and the other open changes, as the owner\'s approved mock draws it.')
  expect(text).toContain('● Implementação · fase 1 de 2 · 3 de 5 tarefas ›')
})

test('D-4 D-19 in English the state read runs with --lang en and its stage results draw the English rows', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  expect(flowRuns(w)).toEqual([])
  expect(stateRuns(w).map(r => r.argv.slice(-2))).toEqual([['--lang', 'en']])
  const text = await statusLines($)
  expect(text.slice(0, 3)).toEqual(['devkit · tech lead › Refresh', 'This conversation runs', 'feat'])
  expect(text).toContain('● Implementation · phase 1 of 2 · 3 of 5 tasks ›')
})

test('D-4 a pressed change: its state read first, on the press and once, then its tasks.md and proposal.md in the other worktree its state names, and no flow-check', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const since = mark(w)
  await unfoldPanels($, w)
  await pressPane($, w, 'change:coordination-panels')
  const { runs, reads } = since()
  const nodes = runs.filter(r => r.argv[0] === 'node')
  expect(nodes.filter(r => String(r.argv[1]).endsWith('/change-loop.mjs')).map(idOf)).toEqual(['coordination-panels'])
  expect(nodes.findIndex(r => String(r.argv[1]).endsWith('/change-loop.mjs'))).toBe(0)
  expect(nodes.filter(r => String(r.argv[1]).endsWith('/flow-check.mjs'))).toEqual([])
  expect(reads).toContain(PANELS_TASKS)
  expect(reads).toContain(PANELS_PROPOSAL)
})

/** The shown change's state read answers `answer`: no file of its worktree read, its failed-read line, no stage rows and no flow-check. */
const unreadShown = (answer: Answer, line: string): TestBody => async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => (id === 'feat' ? answer : ok(stateOf(id)))
  await start($)
  await openPane($, w)
  expect(flowRuns(w)).toEqual([])
  expect(w.reads.filter(p => p.startsWith('/w/.claude/worktrees/feat/'))).toEqual([])
  const text = await statusLines($)
  expect(text).toContain(line)
  expect(text.filter(l => l.startsWith('Etapas') || l.startsWith('● '))).toEqual([])
}
test('D-4 step 3 a state read of the shown change that fails starts none of its reads and draws its failed-read line with no stage rows', unreadShown({ exitCode: 1, stdout: '', stderr: 'boom\n' }, 'Não foi possível ler a change feat: boom'))
test('D-4 step 3 a state read of the shown change past its time limit starts none of its reads and draws its line with no stage rows', unreadShown(timedOut(STATE_LIMIT_MS), 'A leitura do estado de feat passou do limite de 30 s'))
test('D-4 step 3 a state answer of the shown change of a newer version starts none of its reads and draws the newer line with no stage rows', unreadShown(ok(JSON.stringify({ version: 2, changes: [] })), 'O devkit-openspec é mais novo que este painel.'))
test('D-4 step 3 a state answer of the shown change with no root starts none of its reads and draws its no-worktree line with no stage rows', unreadShown(ok(stateOf('feat', 'running', { root: null })), 'A change feat não tem worktree neste clone.'))

test('D-4 proposal.md only for the change the change panel shows, and flow-check for none', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 'b' }] }]))
  await start($)
  await openPane($, w)
  expect(stateIds(w)).toEqual(['feat'])
  expect(flowRuns(w)).toEqual([])
  expect(w.reads.filter(p => p.endsWith('/proposal.md'))).toEqual([FEAT_PROPOSAL])
  expect(w.reads.filter(p => p.endsWith('/tasks.md'))).toEqual([FEAT_TASKS])
})

test('D-4 D-5 a pressed change that differs is read while shown, the session\'s change\'s state and tasks.md beside it, and no longer after › Roadmap', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  await pressPane($, w, 'roadmap')
  const shownSince = mark(w)
  await unfoldPanels($, w)
  await pressPane($, w, 'change:coordination-panels')
  const shown = shownSince()
  const nodes = shown.runs.filter(r => r.argv[0] === 'node')
  expect(nodes.filter(r => String(r.argv[1]).endsWith('/change-loop.mjs')).map(idOf).sort()).toEqual(['coordination-panels', 'feat'])
  expect(nodes.filter(r => String(r.argv[1]).endsWith('/flow-check.mjs'))).toEqual([])
  expect(shown.reads.filter(p => p.endsWith('.md')).sort()).toEqual([FEAT_TASKS, PANELS_PROPOSAL, PANELS_TASKS].sort())
  // `change` and `own` held at once: the panel shows the pressed change, the band the session's own
  expect((await statusLines($)).slice(0, 3)).toEqual([CHANGE_TITLE, 'Change', 'coordination-panels'])
  expect(await bandLines($)).toEqual(['◐ feat · implementation, fase 1 de 2 · 3 de 5 tarefas · Claude age Abrir painel'])
  await pressPane($, w, 'roadmap')
  const laterSince = mark(w)
  await pressPane($, w, 'refresh')
  const later = laterSince()
  const laterNodes = later.runs.filter(r => r.argv[0] === 'node')
  // coordination-panels is in progress, so its line's state comes from its board row; nothing of it is read
  expect(laterNodes.filter(r => String(r.argv[1]).endsWith('/change-loop.mjs')).map(idOf)).toEqual(['feat'])
  expect(laterNodes.filter(r => String(r.argv[1]).endsWith('/flow-check.mjs'))).toEqual([])
  expect(later.reads.filter(p => p.endsWith('.md'))).toEqual([FEAT_TASKS])
})

test('AC-5 no flow-check on open, Refresh, a turn\'s end and the timer, and the change panel draws the stage rows, Now box, agents and documents of its state\'s results', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  const drawn = ['✓ Requisitos · grill', '● Implementação · fase 1 de 2 · 3 de 5 tarefas ›', 'Subagentes · 1 rodando', '● tdd-implementer · implementação · rodando ›', '✓ change-coordinator · requisitos · entregou', 'Documentos']
  const after = async (): Promise<void> => {
    await settle(w)
    expect(flowRuns(w)).toEqual([])
    const text = await statusLines($)
    for (const line of drawn) expect(text).toContain(line)
  }
  await after()
  await pressPane($, w, 'refresh')
  await after()
  await turn($)
  await after()
  await w.clock.advance(TICK_MS)
  await after()
  expect(stateIds(w).filter(id => id === 'feat').length).toBeGreaterThanOrEqual(4)
})

test('AC-6 an older devkit-openspec\'s state with no stageResults draws the change panel by position, with no error line and no flow-check', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => ok(stateOf(id, 'running', { stages: ['requirements', 'implementation'], stageResults: undefined }))
  await start($)
  await openPane($, w)
  const text = await statusLines($)
  expect(flowRuns(w)).toEqual([])
  expect(text.slice(0, 3)).toEqual(['devkit · tech lead › Atualizar', 'Esta conversa conduz', 'feat'])
  expect(text).toContain('✓ requirements')
  expect(text).toContain('● implementation · fase 1 de 2 · 3 de 5 tarefas ›')
  expect(text.some(l => l.startsWith('Subagentes') || l === 'Documentos' || l.startsWith('Não foi possível'))).toBe(false)
})

test('D-9 D-6 the current stage row opens the stage detail in the second pane, focused and closed by Esc; its bar is two Boxes with a percentage width', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  const runs = w.runs.length
  await pressPane($, w, 'stage:row')
  expect(w.openArgs.at(-1)).toMatchObject({ id: DETAIL, focus: true, closeOnEscape: true })
  expect(w.runs).toHaveLength(runs)
  expect((await detailLines($)).slice(0, 3)).toEqual(['‹ feat Esc fecha', 'Etapa 2 de 2', 'Implementação'])
  const ui = await $.ui.mount({ ...DETAIL_PANE, surface: 'desktop' })
  const tree = nodesOf(await ui.drawn())
  await ui.unmount()
  const bars = tree.filter(n => n.type === 'Box' && (n.children ?? []).some(c => isNode(c) && c.props?.width === '60%'))
  expect(bars).toHaveLength(1)
  const parts = (bars[0]?.children ?? []).filter(isNode)
  expect(parts.map(p => [p.type, p.props?.backgroundColor])).toEqual([['Box', MOCK.done], ['Box', MOCK.rule]])
})

test('D-6 D-9 the stage detail\'s back link ‹ feat clears its subject and closes the second pane through $.ui.close', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  await pressPane($, w, 'stage:row')
  const ui = await $.ui.mount({ ...DETAIL_PANE, surface: 'desktop' })
  await ui.press({ key: 'stage:back' })
  await ui.unmount()
  await settle(w)
  expect(w.closes).toEqual([DETAIL])
  expect(await detailLines($)).toEqual([])
  // the main pane stays as it was
  expect((await paneLines($)).slice(0, 3)).toEqual(SESSION_HEAD)
})

// The `ui.close` hook that clears the second pane's subject on a close the person raises (Esc, the close mark) is not tested here:
// the test engine's `$.ui` has no `close` to raise one (it offers render, scroll, focus, press, input, select and mount), and the
// panel's own `$.ui.close` is not heard by its own hook, so the back link's press clears the subject itself (the case above).

// ---------------------------------------------------------------- the document screen (D-8 #14, D-9 #14, D-20, task 5.1)

const FEAT_DIR = '/w/.claude/worktrees/feat/openspec/changes/feat'
/** The five documents of the change panel (the stage results' fixture has a result for each), by press key: label and file. */
const DOCUMENTS = [
  ['doc:requirements', 'Requisitos', 'requirements.md'],
  ['doc:decisions', 'Decisões', 'decisions.md'],
  ['doc:proposal', 'Proposta', 'proposal.md'],
  ['doc:design', 'Design', 'design.md'],
  ['doc:tasks', 'Tarefas', 'tasks.md'],
] as const
/** feat's documents on its worktree's disk, each a text naming its file. */
const withDocuments = (w: World): void => {
  onFeat(w)
  for (const file of ['requirements.md', 'decisions.md', 'design.md']) w.files.set(`${FEAT_DIR}/${file}`, `# ${file}\n\nThe text of ${file}.\n`)
}
/** The second pane as drawn now: its lines, and the text of each Markdown element. */
const detailDrawn = async ($: Engine, surface: (typeof SURFACES)[number] = 'desktop'): Promise<{ lines: string[]; markdown: string[] }> => {
  const ui = await $.ui.mount({ ...DETAIL_PANE, surface })
  const all = await lines(ui)
  const markdown = nodesOf(await ui.drawn()).filter(n => n.type === 'Markdown').map(n => String(n.props?.text ?? ''))
  await ui.unmount()
  return { lines: all.filter(l => l !== ''), markdown }
}
/** A document of `n` lines (`line 1` ...), ending in a newline when `isEnded`. */
const linesText = (n: number, isEnded: boolean): string => Array.from({ length: n }, (_, i) => `line ${i + 1}`).join('\n') + (isEnded ? '\n' : '')

test('D-20 each of the five documents opens from the change panel in the second pane: its text drawn with the Markdown element, its path as text in the footer', async ($, on) => {
  const w = world(on)
  withDocuments(w)
  await start($)
  await openPane($, w)
  for (const [key, label, file] of DOCUMENTS) {
    await pressPane($, w, key)
    expect(w.openArgs.at(-1)).toMatchObject({ id: DETAIL, title: `feat · ${label}`, focus: true, closeOnEscape: true })
    const drawn = await detailDrawn($)
    expect([key, drawn.lines[0], drawn.lines[1], drawn.lines.at(-1)]).toEqual([key, '‹ feat Esc fecha', label, `${FEAT_DIR}/${file}`])
    expect([key, drawn.markdown]).toEqual([key, [w.files.get(`${FEAT_DIR}/${file}`)?.replace(/\n$/, '')]])
  }
})

test('D-20 the stage file opens from the stage detail in its place, and its back link shows the stage detail again', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  await pressPane($, w, 'stage:row')
  const ui = await $.ui.mount({ ...DETAIL_PANE, surface: 'desktop' })
  await ui.press({ key: 'stage:file' })
  await ui.unmount()
  await settle(w)
  expect(w.openArgs.at(-1)).toMatchObject({ id: DETAIL, title: 'feat · Tarefas' })
  const drawn = await detailDrawn($)
  expect(drawn.lines.slice(0, 2)).toEqual(['‹ feat Esc fecha', 'Tarefas'])
  expect(drawn.markdown).toEqual([TASKS.replace(/\n$/, '')])
  const doc = await $.ui.mount({ ...DETAIL_PANE, surface: 'desktop' })
  await doc.press({ key: 'document:back' })
  await doc.unmount()
  await settle(w)
  expect((await detailLines($)).slice(0, 2)).toEqual(['‹ feat Esc fecha', 'Etapa 2 de 2'])
  expect(w.closes).toEqual([])
})

test('D-20 a document opened from the change panel: its back link clears the subject and closes the second pane', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  await pressPane($, w, 'doc:proposal')
  const ui = await $.ui.mount({ ...DETAIL_PANE, surface: 'desktop' })
  await ui.press({ key: 'document:back' })
  await ui.unmount()
  await settle(w)
  expect(w.closes).toEqual([DETAIL])
  expect(await detailLines($)).toEqual([])
})

/** The second pane after a press on Proposta, whose file holds `text`. */
const proposalDrawn = async ($: Engine, on: On, text: string): Promise<{ lines: string[]; markdown: string[] }> => {
  const w = world(on)
  onFeat(w)
  w.files.set(FEAT_PROPOSAL, text)
  await start($)
  await openPane($, w)
  await pressPane($, w, 'doc:proposal')
  return detailDrawn($)
}
const CUT = `… continua em ${FEAT_PROPOSAL}`

test('D-20 a document of 400 lines has no cut line', async ($, on) => {
  const drawn = await proposalDrawn($, on, linesText(400, false))
  expect(drawn.markdown).toEqual([linesText(400, false)])
  expect(drawn.lines).not.toContain(CUT)
})

test('D-20 a document of 400 lines ending in a newline is 400 lines: no cut line', async ($, on) => {
  const drawn = await proposalDrawn($, on, linesText(400, true))
  expect(drawn.markdown).toEqual([linesText(400, false)])
  expect(drawn.lines).not.toContain(CUT)
})

test('D-20 a document of 401 lines is cut at 400 with the line saying where it continues', async ($, on) => {
  const drawn = await proposalDrawn($, on, linesText(401, true))
  expect(drawn.markdown).toEqual([linesText(400, false)])
  expect(drawn.lines.slice(-2)).toEqual([CUT, FEAT_PROPOSAL])
})

test('D-20 a document of 401 lines in English is cut with its English line', { options: { language: 'en' } }, async ($, on) => {
  const drawn = await proposalDrawn($, on, linesText(401, false))
  expect(drawn.lines).toContain(`… continues in ${FEAT_PROPOSAL}`)
})

/** The body the second pane draws at most, below the host's 100,000 characters of one drawing, room left for the rest (D-20 #3). */
const BODY_LIMIT = 90_000

test('D-20 a body over its character limit is cut there with the same line, under 400 lines', async ($, on) => {
  const text = `${'a'.repeat(60_000)}\n${'b'.repeat(45_000)}\n`
  const drawn = await proposalDrawn($, on, text)
  expect(drawn.markdown.map(t => t.length)).toEqual([BODY_LIMIT])
  expect(drawn.markdown[0]).toBe(text.slice(0, BODY_LIMIT))
  expect(drawn.lines).toContain(CUT)
})

test('D-20 a body of exactly its character limit has no cut line', async ($, on) => {
  const drawn = await proposalDrawn($, on, 'c'.repeat(BODY_LIMIT))
  expect(drawn.markdown.map(t => t.length)).toEqual([BODY_LIMIT])
  expect(drawn.lines).not.toContain(CUT)
})

test('D-20 a document\'s carriage returns and other control characters are dropped: the Markdown element takes tab and newline alone', async ($, on) => {
  const drawn = await proposalDrawn($, on, '# Title\r\n\r\nA\tline\u0007 here.\r\n')
  expect(drawn.markdown).toEqual(['# Title\n\nA\tline here.'])
})

test('D-20 an unreadable document draws one line with its path, and no Markdown', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  await pressPane($, w, 'doc:design')
  const drawn = await detailDrawn($)
  expect(drawn.markdown).toEqual([])
  expect(drawn.lines).toContain(`Não foi possível ler ${FEAT_DIR}/design.md.`)
})

test('D-20 no document is read without its press, on a refresh or on a tick; a press reads it once', async ($, on) => {
  const w = world(on)
  withDocuments(w)
  await start($)
  await openPane($, w)
  const REQUIREMENTS = `${FEAT_DIR}/requirements.md`
  await pressPane($, w, 'refresh')
  await w.clock.advance(TICK_MS)
  await settle(w)
  expect(w.reads.filter(p => p === REQUIREMENTS)).toEqual([])
  await pressPane($, w, 'doc:requirements')
  await detailDrawn($)
  await pressPane($, w, 'refresh')
  await w.clock.advance(TICK_MS)
  await settle(w)
  await detailDrawn($)
  expect(w.reads.filter(p => p === REQUIREMENTS)).toEqual([REQUIREMENTS])
})

test('D-20 a pressed change\'s document is read under the root its state names, in its other worktree', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  await unfoldPanels($, w)
  await pressPane($, w, 'change:coordination-panels')
  const since = mark(w)
  await pressPane($, w, 'doc:design')
  expect(since().reads).toEqual([`${PANELS_ROOT}/openspec/changes/coordination-panels/design.md`])
})

test('D-20 no drawn tree holds a Link or a file:// address, on the desktop and the terminal surface', async ($, on) => {
  const w = world(on)
  withDocuments(w)
  await start($)
  await openPane($, w)
  const trees: Node[] = []
  const draw = async (mount: typeof PANE | typeof DETAIL_PANE | typeof BAND): Promise<void> => {
    for (const surface of SURFACES) {
      const ui = await $.ui.mount({ ...mount, surface })
      trees.push(...nodesOf(await ui.drawn()))
      await ui.unmount()
    }
  }
  await draw(PANE)
  await pressPane($, w, 'stage:row')
  await draw(DETAIL_PANE)
  await pressPane($, w, 'doc:requirements')
  await draw(DETAIL_PANE)
  await pressPane($, w, 'help')
  await draw(DETAIL_PANE)
  await pressPane($, w, 'roadmap')
  await draw(PANE)
  await draw(BAND)
  expect(trees.filter(n => n.type === 'Link')).toEqual([])
  expect(trees.filter(n => JSON.stringify(n.props ?? {}).includes('file://'))).toEqual([])
})

test('D-9 #14 D-20 the specs stage\'s folder is drawn as its path with no press', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => ok(stateOf(id, 'running', { stage: 'specs', stageTitle: 'Specs', phase: null, stages: ['requirements', 'specs'] }))
  await start($)
  await openPane($, w)
  await pressPane($, w, 'stage:row')
  const all = await detailLines($)
  expect(all).toContain(`${FEAT_DIR}/specs`)
  const ui = await $.ui.mount({ ...DETAIL_PANE, surface: 'desktop' })
  expect((await ui.findAll({ type: 'Button' })).map(b => b.key)).toEqual(['stage:back'])
  await ui.unmount()
})

// ---------------------------------------------------------------- the time a state began, drawn (change-state-time D-8, D-9)
// Invariants: a card under In progress draws its time as a second caption Text after its sub text, in the body ink when Claude acts and
// the accent when the owner does; the change panel's Now box draws its time as a dim Text before its pill; a row with no time draws no
// time Text, and a line with a time and no sub draws none either; the plain lines (`rowsText`) carry the same time. Layer: the pane
// through register.tsx and the mod harness (`renderRows`, `rowsText`). Suite: `plugin test plugins/panel` under the desktop app's binary.

/** The harness clock's start (`world`), and a `since` that began `ms` before it. */
const CLOCK_START = 1_000_000
const sinceAgo = (ms: number): string => new Date(CLOCK_START - ms).toISOString()

/** The Boxes of a drawn tree whose key satisfies `matches`, each with the Texts under it in document order. */
const boxTexts = (tree: Node[], matches: (key: string) => boolean): { key: string; texts: Node[] }[] =>
  tree
    .filter(n => n.type === 'Box' && typeof n.props?.key === 'string' && matches(String(n.props.key)))
    .map(n => ({ key: String(n.props?.key), texts: nodesOf(n).slice(1).filter(c => c.type === 'Text') }))
const isPanelsSub = (key: string): boolean => key.endsWith(':line:coordination-panels:sub')
const textOfNode = (n: Node): string => leaves(n).join('')

test('change-state-time D-8 the Now box of the change panel draws its time as a dim Text before the pill, the pill unchanged', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.state = id => ok(stateOf(id, 'running', { since: sinceAgo(12 * 60_000 + 20_000) }))
  await start($)
  await openPane($, w)
  const heading = boxTexts(await treeAt($, 100), k => k === 'row:now:caption')[0]?.texts ?? []
  expect(heading.map(t => textOfNode(t).trim())).toEqual(['Agora', '12 min', 'Claude age'])
  expect(heading[1]?.props?.backgroundColor).toBeUndefined()
  expect(heading[1]?.props?.size).toBe('caption')
  expect(heading[2]?.props?.backgroundColor).toBe(MOCK.done)
  expect(await statusLines($)).toContain('Agora · 12 min · Claude age')
})

test('change-state-time D-8 the Now box with no since draws its heading with no time Text', async ($, on) => {
  const w = world(on)
  onFeat(w)
  await start($)
  await openPane($, w)
  const heading = boxTexts(await treeAt($, 100), k => k === 'row:now:caption')[0]?.texts ?? []
  expect(heading.map(t => textOfNode(t).trim())).toEqual(['Agora', 'Claude age'])
  expect(await statusLines($)).toContain('Agora · Claude age')
})

test('change-state-time D-8 rowsText prints a heading\'s time before its pill', () => {
  expect(rowsText([{ kind: 'heading', key: 'h', text: 'Agora', time: '12 min', pill: { text: 'Claude age', who: 'claude' } }])).toEqual(['Agora · 12 min · Claude age'])
  expect(rowsText([{ kind: 'heading', key: 'h', text: 'Agora', pill: { text: 'Claude age', who: 'claude' } }])).toEqual(['Agora · Claude age'])
})

// ---------------------------------------------------------------- board-change-outside-roadmaps 2.4: the rows no roadmap lists, in the pane
// Invariants (AC-6): an `outside` row of this clone carries its state entry like a board row, so its line is drawn from the board and no
// `state --change` runs for it; its id's press and its Open press show that change's panel and run what a press on a board line runs;
// a row on another machine has neither press and no state read. Layer: the mounted pane and `/devkit-panel status roadmap`.

/** A board answer with these `outside` rows added to `boardWith`'s: a row of this clone carries the entry the state command gives it, one on another machine none (the fixture's own outside row is left as it is). */
const withOutside = (board: string, outside: { id: string; machine: string | null }[]): string =>
  JSON.stringify({
    ...(JSON.parse(board) as Record<string, unknown>),
    outside: outside.map(o => ({ ...o, phases: null, state: o.machine === null ? rowStateOf(ok(stateOf(o.id))) : null })),
  })
const LOOSE_BOARD = withOutside(boardWith([{ name: 'default', inProgress: [{ id: 'bl1' }] }]), [
  { id: 'loose', machine: null },
  { id: 's', machine: 'avell' },
])

test('outside P-10 an outside row\'s state is drawn from the board and no state --change runs for it', async ($, on) => {
  const w = world(on)
  w.board = ok(LOOSE_BOARD)
  await start($)
  await openPane($, w)
  expect(stateIds(w)).not.toContain('loose')
  expect(stateIds(w)).not.toContain('s')
  const text = await statusLines($, 'roadmap')
  expect(between(text, 'Fora dos roadmaps · 2', '')).toEqual([
    'Changes começadas que nenhum roadmap lista: o branch existe e ainda não foi mesclado.',
    '› loose',
    '  em andamento · esta máquina',
    's',
    '  branch sem mescla · avell',
  ])
  await pressPane($, w, 'fold:outside:loose')
  expect(await statusLines($)).toContain('  Etapa: Implementation · 1 de 2 etapas feitas')
})

test('outside P-10 in English an outside row\'s state is drawn from the board and no state --change runs for it', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  w.board = ok(LOOSE_BOARD)
  await start($)
  await openPane($, w)
  expect(stateIds(w)).not.toContain('loose')
  const text = await statusLines($, 'roadmap')
  expect(between(text, 'Outside the roadmaps · 2', '').slice(0, 3)).toEqual(['Changes begun that no roadmap lists: the branch exists and is not merged yet.', '› loose', '  in progress · this machine'])
})

test('change-state-other-machine AC-5 the pane draws an outside row on avell from its state with no state read and no press', async ($, on) => {
  const w = world(on)
  const board = JSON.parse(LOOSE_BOARD) as { outside: { id: string; state: unknown }[] }
  const row = board.outside.find(o => o.id === 's')
  if (row === undefined) throw new Error('no outside row s')
  row.state = rowStateOf(ok(stateOf('s', 'running', { root: null })))
  w.board = ok(JSON.stringify(board))
  await start($)
  await openPane($, w)
  expect(stateIds(w)).not.toContain('s')
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ key: 'fold:outside:s' })).toBeUndefined()
  expect(await ui.find({ key: 'change:s' })).toBeUndefined()
  await ui.unmount()
  const text = await statusLines($, 'roadmap')
  expect(between(text, 'Fora dos roadmaps · 2', '')).toContain('  branch sem mescla · avell')
})

test('outside P-9 a press on an outside line in the pane shows its change panel and runs no session', async ($, on) => {
  const w = world(on)
  w.board = ok(LOOSE_BOARD)
  await start($)
  await openPane($, w)
  const normalized = (from: number, id: string): string[] => w.runs.slice(from).map(r => r.argv.join(' ').split(id).join('<id>'))
  // what a press on a board line's Open runs
  await pressPane($, w, 'fold:line:default:bl1')
  let from = w.runs.length
  await pressPane($, w, 'change:bl1')
  const onBoardLine = normalized(from, 'bl1')
  await pressPane($, w, 'roadmap')
  await pressPane($, w, 'fold:outside:loose')
  from = w.runs.length
  await pressPane($, w, 'change:loose')
  expect(normalized(from, 'loose')).toEqual(onBoardLine)
  expect((await statusLines($)).slice(0, 3)).toEqual([CHANGE_TITLE, 'Change', 'loose'])
  await pressPane($, w, 'roadmap')
  expect(w.calls).toEqual([])
  expect(w.forbidden).toEqual([])
  expect(w.opens).toEqual(['devkit-panel'])
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ key: 'change:loose' })).toBeDefined()
  expect(await ui.find({ key: 'change:s' })).toBeUndefined()
  await ui.unmount()
})

// ---------------------------------------------------------------- one roadmap at a time, in the pane (panel-readable-roadmap P-1 to P-7)
// Invariants: a press on a choice draws that roadmap, runs no process and holds until the pane opens again or the roadmap leaves; a
// press unfolds a line and a second folds it; opening runs no `hostname`; the text form prints the choice line and the selected
// roadmap, and `status roadmap <name>` prints that one and switches nothing. Layer: the mounted pane and `/devkit-panel status`.

/** A board of `default`, `alpha` (4 open), `beta` (the session's change `feat` and one more) and `gamma` (1 open). */
const THREE = (names: readonly string[] = ['default', 'alpha', 'beta', 'gamma']): string => {
  const roadmaps: Parameters<typeof boardWith>[0] = [
    { name: 'default', ready: ['d1'] },
    { name: 'alpha', ready: ['a1', 'a2', 'a3', 'a4'] },
    { name: 'beta', inProgress: [{ id: 'feat' }], ready: ['b2'] },
    { name: 'gamma', ready: ['g1'] },
  ]
  return boardWith(roadmaps.filter(r => names.includes(r.name)))
}
/** The pane opened on feat's change panel, then back on the roadmap panel of `THREE`. */
const onBeta = async ($: Engine, w: World): Promise<void> => {
  onFeat(w)
  w.board = ok(THREE())
  await start($)
  await openPane($, w)
  await pressPane($, w, 'roadmap')
}
/** The choice line of the text form. */
const choiceLine = (lines: readonly string[]): string => lines.find(l => /^[›⌄] .* · [›⌄] /.test(l)) ?? ''
const BETA = '› alpha 4 · ⌄ beta 2 · › default 1 · › gamma 1'
const GAMMA = '› alpha 4 · › beta 2 · › default 1 · ⌄ gamma 1'

test('P-1 the pane opens on the roadmap of the session\'s change, and a press on another choice draws it, running no process', async ($, on) => {
  const w = world(on)
  await onBeta($, w)
  expect(choiceLine(await statusLines($))).toBe(BETA)
  const since = mark(w)
  await pressPane($, w, 'pick:gamma')
  expect(since().runs).toEqual([])
  expect(since().reads).toEqual([])
  const text = await statusLines($)
  expect(choiceLine(text)).toBe(GAMMA)
  expect(text).toContain('› g1')
  expect(text).not.toContain('› b2')
})

test('P-1 the pick holds over a refresh and a failed board read, is gone once a board drops its roadmap, the return included, and is cleared on opening again', async ($, on) => {
  const w = world(on)
  await onBeta($, w)
  await pressPane($, w, 'pick:gamma')
  await pressPane($, w, 'refresh')
  expect(choiceLine(await statusLines($))).toBe(GAMMA)
  w.board = timedOut()
  await pressPane($, w, 'refresh')
  expect(choiceLine(await statusLines($))).toBe(GAMMA)
  w.board = ok(THREE(['default', 'alpha', 'beta']))
  await pressPane($, w, 'refresh')
  expect(choiceLine(await statusLines($))).toBe('› alpha 4 · ⌄ beta 2 · › default 1')
  w.board = ok(THREE())
  await pressPane($, w, 'refresh')
  expect(choiceLine(await statusLines($))).toBe(BETA)
  await pressPane($, w, 'pick:gamma')
  expect(choiceLine(await statusLines($))).toBe(GAMMA)
  await command($)
  await command($)
  await settle(w)
  await pressPane($, w, 'roadmap')
  expect(choiceLine(await statusLines($))).toBe(BETA)
})

test('P-2 a press unfolds a line and a second folds it; Open shows the change panel and › Roadmap the same choice', async ($, on) => {
  const w = world(on)
  await onBeta($, w)
  await pressPane($, w, 'pick:gamma')
  await pressPane($, w, 'fold:line:gamma:g1')
  expect(await statusLines($)).toContain('  id: g1')
  await pressPane($, w, 'fold:line:gamma:g1')
  expect(await statusLines($)).not.toContain('  id: g1')
  await pressPane($, w, 'pick:beta')
  await pressPane($, w, 'fold:line:beta:feat')
  await pressPane($, w, 'change:feat')
  expect((await statusLines($)).slice(0, 3)).toEqual(SESSION_HEAD)
  await pressPane($, w, 'roadmap')
  const text = await statusLines($)
  expect(choiceLine(text)).toBe(BETA)
  expect(text).toContain('  id: feat')
  expect(w.calls).toEqual([])
  expect(w.forbidden).toEqual([])
})

test('P-4 opening the pane runs no hostname, on any trigger', async ($, on) => {
  const w = world(on)
  await onBeta($, w)
  await turn($)
  await w.clock.advance(TICK_MS)
  await settle(w)
  expect(w.runs.filter(r => r.argv[0] === 'hostname')).toEqual([])
})

test('P-5 status roadmap and the status tool print the choice line and the selected roadmap', async ($, on) => {
  const w = world(on)
  await onBeta($, w)
  await pressPane($, w, 'pick:gamma')
  const text = await statusLines($, 'roadmap')
  expect(choiceLine(text)).toBe(GAMMA)
  expect(text).toContain('› g1')
  expect(await statusLines($)).toEqual(text)
  expect(String((await $.tool.call({ tool: 'mcp__devkit-panel__status' })).result)).toBe(text.join('\n'))
})

test('P-6 status roadmap <name> prints that roadmap, its choice marked, and leaves the pane\'s choice and unfolded rows as they were', async ($, on) => {
  const w = world(on)
  await onBeta($, w)
  await pressPane($, w, 'pick:gamma')
  await pressPane($, w, 'fold:line:gamma:g1')
  const runs = w.runs.length
  const before = await statusLines($)
  const alpha = await statusLines($, 'roadmap alpha')
  expect(choiceLine(alpha)).toBe('⌄ alpha 4 · › beta 2 · › default 1 · › gamma 1')
  expect(alpha).toContain('› a1')
  expect(alpha).not.toContain('› g1')
  expect(await statusLines($)).toEqual(before)
  expect((await paneLines($)).join('\n')).toContain('⌄ g1')
  expect(w.runs).toHaveLength(runs)
})

// Invariant: every row of the table of D-7 answers in the pack's language; the usage line is the same in both.
for (const [language, nothingRead, unknown] of [
  ['pt-BR', NOTHING_READ, 'Nenhum roadmap se chama “nope”. Os deste projeto: default, alpha, beta, gamma.'],
  ['en', 'Nothing read yet.', 'No roadmap is called “nope”. This project has: default, alpha, beta, gamma.'],
] as const)
  test(`P-6 nothing read yet, a name no roadmap has, a name after another word and a second name, in ${language}`, { options: { language } }, async ($, on) => {
    const w = world(on)
    expect(await statusLines($, 'roadmap alpha')).toEqual([nothingRead])
    await onBeta($, w)
    const runs = w.runs.length
    expect(await statusLines($, 'roadmap nope')).toEqual([unknown])
    expect(await statusLines($, 'change alpha')).toEqual([USAGE])
    expect(await statusLines($, 'help alpha')).toEqual([USAGE])
    expect(await statusLines($, 'roadmap alpha beta')).toEqual([USAGE])
    expect(w.runs).toHaveLength(runs)
  })

// Invariant: with the pack in English too, a name the board has answers that roadmap's screen, its choice marked, and runs nothing.
test('P-6 status roadmap <name> the board has prints that roadmap, in en', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  await onBeta($, w)
  const runs = w.runs.length
  const alpha = await statusLines($, 'roadmap alpha')
  expect(alpha[0]).toBe('devkit · roadmaps › Refresh')
  expect(choiceLine(alpha)).toBe('⌄ alpha 4 · › beta 2 · › default 1 · › gamma 1')
  expect(alpha).toContain('› a1')
  expect(alpha).not.toContain('› b2')
  expect(w.runs).toHaveLength(runs)
})

for (const [language, none] of [['pt-BR', 'Este projeto não tem roadmap'], ['en', 'This project has no roadmap']] as const)
  test(`P-6 on a board with no roadmap a name answers what status roadmap answers, in ${language}`, { options: { language } }, async ($, on) => {
    const w = world(on)
    w.board = ok(JSON.stringify({ version: 1, roadmaps: [], invalid: [] }))
    await start($)
    await openPane($, w)
    const plain = await statusLines($, 'roadmap')
    expect(plain).toContain(none)
    expect(await statusLines($, 'roadmap alpha')).toEqual(plain)
  })

// Invariant: with no board in the last read, a name answers the read's own line, as `status roadmap` does, in the pack's language.
for (const [language, title, error, footer] of [
  ['pt-BR', TITLE, 'A leitura do roadmap passou do limite de 120 s', FOOTER],
  ['en', 'devkit · roadmaps › Refresh', 'The read of the roadmap passed its 120 s limit', 'Updated now · next in 5 min'],
] as const)
  test(`P-6 with no board in the last read a name answers what status roadmap answers, in ${language}`, { options: { language } }, async ($, on) => {
    const w = world(on)
    w.board = timedOut()
    await start($)
    await openPane($, w)
    const plain = await statusLines($, 'roadmap')
    expect(plain).toEqual([title, error, '', footer])
    expect(await statusLines($, 'roadmap alpha')).toEqual(plain)
  })

test('P-7 the drawn roadmap panel: no button is plain, the choices wrap with the selected one on a fill, and nothing is sized to the width', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const tree = await treeAt($, 100)
  const buttons = tree.filter(n => n.type === 'Button')
  expect(buttons.length).toBeGreaterThan(6)
  expect(buttons.filter(b => b.props?.plain === true)).toEqual([])
  const row = tree.find(n => n.type === 'Box' && n.props?.key === 'row:choices')
  expect(row?.props?.flexWrap).toBe('wrap')
  const choices = (row?.children ?? []).filter(isNode)
  expect(choices).toHaveLength(6)
  expect(choices.map(c => c.props?.backgroundColor)).toEqual([MOCK.chipBg, undefined, undefined, undefined, undefined, undefined])
  const spaces = tree.filter(n => n.type === 'Box' && typeof n.props?.key === 'string' && String(n.props.key).startsWith('space:'))
  expect(spaces.length).toBeGreaterThan(0)
  expect(spaces.every(n => (n.children ?? []).length === 0 && typeof n.props?.height === 'number')).toBe(true)
  expect(tree.filter(n => n.type === 'Text').flatMap(leaves).filter(t => /[─━—_=-]{3,}/.test(t))).toEqual([])
  // a press's handle is new on every mount, so the trees are compared without it
  const shape = (t: Node[]): string => JSON.stringify(t, (k, v: unknown) => (k === 'press' || k === 'onPress' ? undefined : v))
  expect(shape(await treeAt($, 40))).toBe(shape(await treeAt($, 140)))
})
