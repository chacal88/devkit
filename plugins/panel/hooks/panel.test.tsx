// The pane through register.tsx and the mod harness (coordination-panels D-4 to D-7, D-11 to D-13, D-15). Suite: `plugin test
// plugins/panel` under the desktop app's bundled binary. Invariants: the pane draws only in a devkit project and runs nothing
// elsewhere; on open it reads the session's branch; it runs the session's change's state with the board, then one `state --change
// <id>` per in-progress id of the boards on this clone (each once, at most 4 processes at once, none without a board), and the
// session's change's `tasks.md` under the root its state names, with the pack's language and nothing else of the old pane
// (`conduct-check`, `deliver-check`, a tool, the prompt, the transcript); it reads on open, on Refresh, at a main-loop turn's end and
// every 5 minutes, each only while open, one read at a time, and pauses 15 minutes after a rate-limit line; a read that fails or
// passes its time limit keeps that read's last good answer; the roadmap panel and the band draw from the last read; the second pane
// opens only on a press, focused and closed by Esc, and draws the help panel from the project's config.

import { expect, mock, test } from 'claude-code/testing'
import type { Engine, MockClock, TestBody } from 'claude-code/testing'

import { BOARD_STDOUT } from './fixtures/board'
import { MOCK } from './look'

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
/** One change's state, in the shape of `change-loop.mjs state --change <id>` (the real ones are captured in task 2.1). */
const stateOf = (id: string, state = 'running', fields: Record<string, unknown> = {}): string =>
  JSON.stringify({
    version: 1,
    changes: [{ change: id, state, reason: null, stage: 'implementation', stageTitle: 'Implementation', phase: 1, title: 'x', script: 'devkit', root: `/w/.claude/worktrees/${id}`, branch: id, stages: ['requirements', 'implementation'], ...fields }],
  })
const ok = (stdout: string): Run => ({ exitCode: 0, stdout, stderr: '' })
const timedOut = (ms = READ_LIMIT_MS): Answer => ({ reject: `timed out after ${ms} ms` })
/** A board of version 1 whose roadmaps hold these in-progress lines (and, when given, ready and stuck ones). */
const boardWith = (roadmaps: { name: string; inProgress?: { id: string; machine?: string }[]; ready?: string[]; stuck?: string[]; archived?: number; total?: number }[]): string =>
  JSON.stringify({
    version: 1,
    roadmaps: roadmaps.map(r => ({
      name: r.name,
      file: r.name === 'default' ? 'openspec/roadmap.md' : `openspec/roadmaps/${r.name}.md`,
      archived: r.archived ?? 0,
      total: r.total ?? 1,
      places: null,
      rounds: [],
      groups: {
        inProgress: (r.inProgress ?? []).map(l => ({ id: l.id, machine: l.machine ?? null, phases: null })),
        ready: (r.ready ?? []).map(id => ({ id })),
        waiting: [],
        stuck: (r.stuck ?? []).map(id => ({ id, reason: 'a step of the archive failed' })),
        archived: [],
      },
    })),
    invalid: [],
  })

type World = {
  files: Map<string, string>
  dirs: Set<string>
  clock: MockClock
  /** Every `$.process.run`: its argv and init. */
  runs: { argv: readonly string[]; cwd?: string; env?: Record<string, string>; timeoutMs?: number }[]
  /** What the branch read (`git rev-parse --abbrev-ref HEAD`) answers. */
  branch: Answer
  /** What the board answers, and what `state --change <id>` answers for each id. */
  board: Answer
  state: (id: string) => Answer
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
    state: id => ok(stateOf(id)),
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
      if (script.endsWith('/roadmap-loop.mjs')) return ran(w.board)
      const at = e.argv.indexOf('--change')
      if (script.endsWith('/change-loop.mjs') && at > 0) return ran(w.state(String(e.argv[at + 1])))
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
const statusLines = async ($: Engine): Promise<string[]> => String((await command($, 'status')).text ?? '').split('\n')

/** The six boards of fixtures/board.ts (the merged tree), by the line of each board's name, and their count lines. */
const BOARD_NAMES = ['default', 'compozy', 'coordinator', 'panels', 'suite', 'train']
const COUNT_LINES = ['69 de 74 changes arquivadas. Faltam 5.', '0 de 1 changes arquivadas. Faltam 1.', '0 de 3 changes arquivadas. Faltam 3.', '0 de 2 changes arquivadas. Faltam 2.', '0 de 4 changes arquivadas. Faltam 4.', '0 de 2 changes arquivadas. Faltam 2.']
const TITLE = 'devkit · manager ↻ Atualizar'
const FOOTER = 'Atualizado agora · próxima em 5 min'
/** The lines of a list that are one of `wanted`, in order. */
const only = (lines: readonly string[], wanted: readonly string[]): string[] => lines.filter(l => wanted.includes(l))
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

test('AC-12 on open the pane reads the branch, then runs the board, then the state of its one in-progress change, online, in pt-BR by default, from the session root, and nothing else', async ($, on) => {
  const w = world(on)
  await start($)
  expect(w.registered).toEqual(['/devkit-panel', 'tool:status'])
  await openPane($, w)
  expect(w.runs).toEqual([
    { argv: ['git', '-C', '/w', 'rev-parse', '--abbrev-ref', 'HEAD'], cwd: '/w', env: { DEVKIT_HOST: 'app' }, timeoutMs: 10_000 },
    { argv: ['node', `${SCRIPTS}/roadmap-loop.mjs`, 'status', '--board', '--lang', 'pt-BR'], cwd: '/w', env: { DEVKIT_HOST: 'app' }, timeoutMs: READ_LIMIT_MS },
    { argv: ['node', `${SCRIPTS}/change-loop.mjs`, 'state', '--change', 'coordination-panels', '--lang', 'pt-BR'], cwd: '/w', env: { DEVKIT_HOST: 'app' }, timeoutMs: STATE_LIMIT_MS },
  ])
})

test('AC-12 with the pack\'s language en every process the pane runs gets --lang en', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(nodeRuns(w).map(r => r.argv.slice(-2))).toEqual([['--lang', 'en'], ['--lang', 'en']])
})

test('AC-12 the roadmap panel alone runs no flow-check and reads no tasks.md or proposal.md', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(nodeRuns(w).some(r => String(r.argv[1]).endsWith('/flow-check.mjs'))).toBe(false)
  expect(w.reads.some(p => p.endsWith('/tasks.md') || p.endsWith('/proposal.md'))).toBe(false)
})

// ---------------------------------------------------------------- the per-change state reads (AC-12, AC-13, D-4, task 1.6c)

test('D-4 one state read per in-progress id of every board, in board order: a line on two boards once, none for a line on another machine, a ready or a stuck line', async ($, on) => {
  const w = world(on)
  w.board = ok(
    boardWith([
      { name: 'default', inProgress: [{ id: 'a' }, { id: 'b' }], ready: ['r'], stuck: ['k'] },
      { name: 'named', inProgress: [{ id: 'a' }, { id: 's', machine: 'avell' }, { id: 'c' }] },
    ]),
  )
  await start($)
  await openPane($, w)
  expect(stateIds(w)).toEqual(['a', 'b', 'c'])
})

test('D-4 a board with no in-progress line runs no state read', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', ready: ['r'], stuck: ['k'] }]))
  await start($)
  await openPane($, w)
  expect(stateRuns(w)).toEqual([])
})

test('D-4 the state reads start only after the board lands', async ($, on) => {
  const w = world(on)
  const held = gate()
  w.hold = argv => (String(argv[1]).endsWith('/roadmap-loop.mjs') ? held.promise : undefined)
  await start($)
  await openPane($, w)
  expect(stateRuns(w)).toEqual([])
  w.hold = undefined
  held.release()
  await settle(w)
  expect(stateIds(w)).toEqual(['coordination-panels'])
})

test('D-4 never more than 4 processes at once: six in-progress ids start four, the rest as those answer', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id })) }]))
  const held = gate()
  w.hold = argv => (String(argv[1]).endsWith('/change-loop.mjs') ? held.promise : undefined)
  await start($)
  await openPane($, w)
  expect(stateIds(w)).toEqual(['a', 'b', 'c', 'd'])
  held.release()
  await settle(w)
  expect(stateIds(w)).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
  expect(w.maxActive).toBe(4)
  expect((await statusLines($)).filter(l => l === '  implementation · Claude age')).toHaveLength(6)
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
  expect(stateRuns(w)).toHaveLength(8)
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
  expect(only(all, BOARD_NAMES)).toEqual(BOARD_NAMES)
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

test('AC-13 a rate-limit line in a state read\'s stdout pauses the reads for 15 minutes', pausedBy(w => {
  w.state = () => ({ exitCode: 3, stdout: '{"version":1,"error":"gh: API rate limit exceeded for user ID 1"}', stderr: '' })
}))
test('AC-13 a rate-limit line in a state read\'s error pauses the reads for 15 minutes', pausedBy(w => {
  w.state = () => ({ reject: 'API rate limit exceeded' })
}))
test('AC-13 a rate-limit line in a read\'s stderr pauses the reads for 15 minutes', pausedBy(w => {
  w.board = { exitCode: 1, stdout: '', stderr: 'GraphQL: rate limited\n' }
}))
test('AC-13 a rate-limit line in a run\'s error pauses the reads for 15 minutes', pausedBy(w => {
  w.board = { reject: 'secondary rate limit' }
}))

// ---------------------------------------------------------------- a read that fails (D-4)

test('D-4 a board read past its time limit keeps the earlier boards and the earlier states drawn under its line, and runs no state read', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  w.board = timedOut()
  await turn($)
  await settle(w)
  expect(boardRuns(w)).toHaveLength(2)
  expect(stateRuns(w)).toHaveLength(1)
  const lines = await statusLines($)
  expect(lines.slice(0, 2)).toEqual([TITLE, 'A leitura do roadmap passou do limite de 120 s'])
  expect(only(lines, COUNT_LINES)).toEqual(COUNT_LINES)
  expect(after(lines, '◐ coordination-panels · 1 de 2 etapas ›')).toBe('  implementation, fase 1 de 6 · Claude age')
})

/** Two in-progress lines read once, then `b`'s read answers `failure`: its line names `b`, `b` keeps its last good state, `a` is read again. */
const keptAfter = (failure: Answer, line: string): TestBody => async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 'b' }] }]))
  await start($)
  await openPane($, w)
  expect(between(await statusLines($), 'Em andamento · 2', '')).toEqual(['◐ a · 1 de 2 etapas ›', '  implementation · Claude age', '  ✓●', '◐ b · 1 de 2 etapas ›', '  implementation · Claude age', '  ✓●'])
  w.state = id => (id === 'b' ? failure : ok(stateOf(id, 'blocked')))
  await turn($)
  await settle(w)
  expect(stateIds(w)).toEqual(['a', 'b', 'a', 'b'])
  expect(between(await statusLines($), 'Em andamento · 2', '')).toEqual(['◐ a · 1 de 2 etapas ›', '  implementation · você age', '  ✓●', line, '◐ b · 1 de 2 etapas ›', '  implementation · Claude age', '  ✓●'])
}
test('D-4 a failed state read keeps that change\'s last good state under a line naming it, and the other states stay', keptAfter({ exitCode: 1, stdout: '', stderr: 'boom\n' }, 'Não foi possível ler o estado de b: boom'))
test('D-4 a state read past its time limit keeps that change\'s last good state under a line naming it and the 30 s limit', keptAfter(timedOut(STATE_LIMIT_MS), 'A leitura do estado de b passou do limite de 30 s'))

test('D-4 D-13 with no earlier answer a failed state read draws its line above that change\'s line, which has no dots, no stage count and no who-acts text', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 'b' }] }]))
  w.state = id => (id === 'b' ? { reject: 'spawn node ENOENT' } : ok(stateOf(id)))
  await start($)
  await openPane($, w)
  // the host names the noun of a rejected run before its message
  const error = 'Não foi possível ler o estado de b: devkit-panel: $.process.run: spawn node ENOENT'
  const text = await statusLines($)
  expect(text.slice(text.indexOf(error), text.indexOf(error) + 3)).toEqual([error, '◐ b', ''])
  // in the pane a divider is spacing, so the next row is the next group's heading
  const pane = await paneLines($)
  expect(pane.slice(pane.indexOf(error), pane.indexOf(error) + 3)).toEqual([error, '◐ b', 'Prontas para começar 0'])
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
  expect((await statusLines($)).filter(l => l.startsWith('◐ '))).toEqual(['◐ a · 1 de 2 etapas ›'])
})

test('D-4 a board answer of version 2 is one line saying devkit-openspec is newer than the panel', async ($, on) => {
  const w = world(on)
  w.board = ok(JSON.stringify({ version: 2, roadmaps: [] }))
  await start($)
  await openPane($, w)
  expect(await statusLines($)).toEqual(oneLine('O devkit-openspec é mais novo que este painel.'))
})

test('D-4 a state answer of version 2 is the same one line', async ($, on) => {
  const w = world(on)
  w.state = () => ok(JSON.stringify({ version: 2, changes: [] }))
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('O devkit-openspec é mais novo que este painel.')
})

test('D-4 a state answer that names no change is the failed line of that change', async ($, on) => {
  const w = world(on)
  w.state = () => ok(JSON.stringify({ version: 1, changes: [] }))
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('Não foi possível ler o estado de coordination-panels: the answer names no change')
})

test('D-4 the board\'s usage error (an older devkit-openspec) is one line saying to update it', async ($, on) => {
  const w = world(on)
  w.board = { exitCode: 3, stdout: '{"version":1,"error":"unknown option --board; usage: roadmap-loop.mjs run ...","reply":"x"}', stderr: 'roadmap-loop: unknown option --board; usage: roadmap-loop.mjs run ...\n' }
  await start($)
  await openPane($, w)
  expect(await statusLines($)).toEqual(oneLine('Este devkit-openspec não tem o quadro: atualize-o.'))
})

test('D-4 in English a failed and a timed-out state read each name their change', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'a' }, { id: 'b' }] }]))
  w.state = id => (id === 'a' ? { exitCode: 1, stdout: '', stderr: 'boom\n' } : timedOut(STATE_LIMIT_MS))
  await start($)
  await openPane($, w)
  expect(between(await statusLines($), 'In progress · 2', '')).toEqual(['Could not read the state of a: boom', '◐ a', 'The read of the state of b passed its 30 s limit', '◐ b'])
})

test('D-4 a board answer that is not JSON is the error line of the run', async ($, on) => {
  const w = world(on)
  w.board = { exitCode: 0, stdout: 'not json', stderr: '' }
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('Não foi possível ler o roadmap: the answer is not JSON')
})

// ---------------------------------------------------------------- the roadmap panel through register.tsx (D-5, D-7, D-13, task 3.1)

/** The first lines of the roadmap panel on the fixture's six boards: the title, the default board's header and the Now box. */
const HEAD = [
  TITLE,
  'Esta conversa cuida do roadmap',
  'default',
  '69 de 74 changes arquivadas. Faltam 5.',
  'até 4 changes ao mesmo tempo, nesta execução',
  'Agora · você age',
  '2 changes esperam você',
  'compozy-driver-gaps: a pasta dela está num branch com outro nome',
  'Responda na conversa. O painel só mostra.',
]

test('D-7 the roadmap panel replaces the skeleton: the title, the first board\'s header, the Now box, every board in order and the footer, on both surfaces', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const text = await statusLines($)
  expect(text.slice(0, HEAD.length)).toEqual(HEAD)
  expect(only(text, BOARD_NAMES)).toEqual(BOARD_NAMES)
  expect(text.at(-1)).toBe(FOOTER)
  for (const surface of SURFACES) {
    const pane = await paneLines($, surface)
    // a row of the pane joins its texts with a space where the text form puts ` · `
    expect(pane.slice(0, HEAD.length)).toEqual(HEAD.map(l => (l === 'Agora · você age' ? 'Agora você age' : l)))
    expect(only(pane, BOARD_NAMES)).toEqual(BOARD_NAMES)
    expect(pane.at(-1)).toBe(FOOTER)
  }
})

test('D-7 in English the roadmap panel reads in English', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const text = await statusLines($)
  expect(text.slice(0, 7)).toEqual([
    'devkit · manager ↻ Refresh',
    'This conversation looks after the roadmap',
    'default',
    '69 of 74 changes archived. 5 left.',
    'up to 4 changes at a time, in this run',
    'Now · you act',
    '2 changes wait for you',
  ])
  expect(text.at(-1)).toBe('Updated now · next in 5 min')
})

test('D-7 a project with no roadmap file reads that it has no roadmap', async ($, on) => {
  const w = world(on)
  w.board = ok(JSON.stringify({ version: 1, roadmaps: [], invalid: [] }))
  await start($)
  await openPane($, w)
  expect((await paneLines($)).slice(0, 2)).toEqual([TITLE, 'Este projeto não tem roadmap'])
})

test('D-13 several boards: the Now box once above the first board with every board\'s counts, each board\'s own count line, and the band\'s sums', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const pane = await paneLines($)
  expect(pane.filter(l => l === 'Agora você age')).toHaveLength(1)
  expect(pane.indexOf('Agora você age')).toBeLessThan(pane.indexOf('Rodadas 54 de 65 completas'))
  expect(pane.indexOf('2 changes esperam você')).toBe(6)
  expect(only(pane, COUNT_LINES)).toEqual(COUNT_LINES)
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await lines(band)).toEqual(['◐ roadmap · 1 em andamento · 2 esperam você · 69 de 86 arquivadas Abrir painel'])
  await band.unmount()
})

test('D-13 a stuck line and a line never read: two wait for you, the never-read line counts for nobody, and the box names the stuck line of default', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([
    { name: 'default', inProgress: [{ id: 'unread' }], stuck: ['k'] },
    { name: 'named', inProgress: [{ id: 'w' }] },
  ]))
  w.state = id => (id === 'unread' ? { reject: 'spawn node ENOENT' } : ok(stateOf(id, 'waiting-for-owner', { reason: { code: 'x', text: 'waits for the plan' } })))
  await start($)
  await openPane($, w)
  const text = await statusLines($)
  expect(text.slice(5, 8)).toEqual(['Agora · você age', '2 changes esperam você', 'k: a step of the archive failed'])
  expect(after(text, '◐ unread')).toBe('')
  expect(after(text, '◐ w · 1 de 2 etapas ›')).toBe('  implementation · você age')
})

test('D-13 on one board an in-progress line waiting for you comes before a stuck line, each with its own reason', async ($, on) => {
  const w = world(on)
  w.board = ok(boardWith([{ name: 'default', inProgress: [{ id: 'w' }], stuck: ['k'] }]))
  w.state = id => ok(stateOf(id, 'blocked', { reason: { code: 'x', text: 'the merge setup is missing' } }))
  await start($)
  await openPane($, w)
  const text = await statusLines($)
  expect(text.slice(5, 8)).toEqual(['Agora · você age', '2 changes esperam você', 'w: the merge setup is missing'])
  expect(between(text, 'Travadas · 1', '')).toEqual(['◐ k', '  a step of the archive failed'])
})

test('D-7 the Archived press unfolds that board\'s 20 newest ids and its rest, folds again, and runs nothing', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const before = w.runs.length
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'fold:archived:default' })
  await ui.redraw()
  const unfolded = await lines(ui)
  expect(after(unfolded, '› Arquivadas 69')).toBe('✓ split-roadmaps')
  expect(unfolded).toContain('… e 49 mais')
  await ui.press({ key: 'fold:archived:default' })
  await ui.redraw()
  expect(await lines(ui)).not.toContain('… e 49 mais')
  await ui.unmount()
  expect(w.runs).toHaveLength(before)
  expect(w.opens).toEqual(['devkit-panel'])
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

test('AC-3 AC-12 the drawn roadmap panel: the Now box a Box with its tint, the wagons chips in a wrapping row, dividers spacing, nothing sized to the width', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  const tree = await treeAt($, 100)
  const now = tree.filter(n => n.type === 'Box' && n.props?.backgroundColor === MOCK.nowBg)
  expect(now).toHaveLength(1)
  expect(leaves(now[0])).toContain('Agora')
  const isChip = (c: unknown): boolean => isNode(c) && c.type === 'Text' && c.props?.backgroundColor === MOCK.chipBg
  const strips = tree.filter(n => n.type === 'Box' && n.props?.flexWrap === 'wrap' && (n.children ?? []).length > 0 && (n.children ?? []).every(isChip))
  expect(strips.map(s => (s.children ?? []).length)).toEqual([65, 1, 2, 2, 2, 1])
  const spaces = tree.filter(n => n.type === 'Box' && typeof n.props?.key === 'string' && String(n.props.key).startsWith('space:'))
  expect(spaces.length).toBeGreaterThan(0)
  expect(spaces.every(n => (n.children ?? []).length === 0 && typeof n.props?.height === 'number')).toBe(true)
  // no divider drawn as a run of glyphs, and the same tree at any width: nothing is sized to a column count
  expect(tree.filter(n => n.type === 'Text').flatMap(leaves).filter(t => /[─━—_=-]{3,}/.test(t))).toEqual([])
  // a press's handle is new on every mount, so the trees are compared without it
  const shape = (tree: Node[]): string => JSON.stringify(tree, (k, v: unknown) => (k === 'press' ? undefined : v))
  expect(shape(await treeAt($, 40))).toBe(shape(await treeAt($, 140)))
})

// ---------------------------------------------------------------- the band through register.tsx (D-4 step 3, D-6, D-11, task 3.1)

/** A `tasks.md` of two phases, 3 of 5 tasks done. */
const TASKS = '## 1. One\n\n- [x] 1.1 a\n- [x] 1.2 b\n- [x] 1.9 Gate: `x`\n\n## 2. Two\n\n- [ ] 2.1 c\n- [ ] 2.9 Gate: `y`\n'
const FEAT_TASKS = '/w/.claude/worktrees/feat/openspec/changes/feat/tasks.md'
/** The session's worktree on branch `feat`, whose folder is there, and `feat`'s `tasks.md` under the root its state names. */
const onFeat = (w: World): void => {
  w.branch = ok('feat\n')
  w.dirs.add('/w/openspec/changes/feat')
  w.files.set(FEAT_TASKS, TASKS)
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
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'refresh' })
  await settle(w)
  await ui.unmount()
  expect(stateIds(w).filter(id => id === 'feat')).toHaveLength(2)
  expect(w.reads.filter(p => p === FEAT_TASKS)).toHaveLength(2)
  expect(nodeRuns(w).some(r => String(r.argv[1]).endsWith('/flow-check.mjs'))).toBe(false)
  expect(w.reads.some(p => p.endsWith('/proposal.md'))).toBe(false)
  // the branch is read when the pane opens, not on every refresh
  expect(w.runs.filter(r => r.argv[0] === 'git')).toHaveLength(1)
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
  expect(stateIds(w)).toEqual(['feat', 'a'])
  expect(after(await statusLines($), '◐ feat · 1 de 2 etapas ›')).toBe('  implementation · Claude age')
})

test('D-4 the session\'s change and the board share the cap of 4 processes at once', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.board = ok(boardWith([{ name: 'default', inProgress: ['a', 'b', 'c', 'd', 'e'].map(id => ({ id })) }]))
  const held = gate()
  w.hold = argv => (String(argv[1]).endsWith('/change-loop.mjs') ? held.promise : undefined)
  await start($)
  await openPane($, w)
  expect(w.maxActive).toBe(4)
  held.release()
  await settle(w)
  expect(stateIds(w)).toEqual(['feat', 'a', 'b', 'c', 'd', 'e'])
  expect(w.maxActive).toBe(4)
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
  expect(stateIds(w)).toEqual(['coordination-panels'])
  expect(await bandLines($)).toEqual(['◐ roadmap · 1 em andamento · 2 esperam você · 69 de 86 arquivadas Abrir painel'])
  expect(await bandGlyphColor($)).toBe(MOCK.accent)
})

test('D-11 #2 a branch read that exits non-zero names no change, even when its stdout is a change folder\'s name', async ($, on) => {
  const w = world(on)
  onFeat(w)
  w.branch = { exitCode: 128, stdout: 'feat\n', stderr: 'fatal: bad revision\n' }
  await start($)
  await openPane($, w)
  expect(stateIds(w)).toEqual(['coordination-panels'])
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
