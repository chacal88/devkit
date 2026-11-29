// The pane through register.tsx and the mod harness (coordination-panels D-4, D-5, D-12, D-15). Suite: `plugin test plugins/panel`
// under the desktop app's bundled binary. Invariants: the pane draws only in a devkit project and runs nothing elsewhere; it runs the
// board and the state listing with the pack's language and nothing else of the old pane (`conduct-check`, `deliver-check`, a tool, the
// prompt, the transcript); it reads on open, on Refresh, at a main-loop turn's end and every 5 minutes, each only while open, one read at
// a time, and pauses 15 minutes after a rate-limit line; a read that fails or passes its time limit keeps that read's last good answer.

import { expect, mock, test } from 'claude-code/testing'
import type { Engine, MockClock, TestBody } from 'claude-code/testing'

import { BOARD_STDOUT } from './fixtures/board'

type On = Parameters<TestBody>[1]

const PLUGIN = 'devkit-panel'
const SURFACES = ['terminal', 'desktop'] as const
const TICK_MS = 5 * 60_000
const PAUSE_MS = 15 * 60_000
const READ_LIMIT_MS = 120_000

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
/** A state listing of three changes, in the shape of `change-loop.mjs state --offline` (the real one is captured in task 2.1). */
const STATES_STDOUT = JSON.stringify({
  version: 1,
  changes: [
    { change: 'coordination-panels', state: 'running', reason: null, stage: 'implementation', stageTitle: 'Implementation', phase: 1, title: 'x', script: 'devkit', root: '/w/.claude/worktrees/coordination-panels', branch: 'coordination-panels', stages: ['requirements', 'implementation'] },
    { change: 'helper-conductor', state: 'blocked', reason: { code: 'wrong-branch', text: 'its folder is on a branch with another name' }, stage: null, stageTitle: null, phase: null, title: 'x', script: 'devkit', root: '/w', branch: 'main' },
    { change: 'jira-entry-live', state: 'running', reason: { code: 'ready', text: 'ready' }, stage: null, stageTitle: null, phase: null, title: 'x', script: 'devkit', root: '/w', branch: 'main' },
  ],
})
const ok = (stdout: string): Run => ({ exitCode: 0, stdout, stderr: '' })
const timedOut = (): Answer => ({ reject: `timed out after ${READ_LIMIT_MS} ms` })

type World = {
  files: Map<string, string>
  dirs: Set<string>
  clock: MockClock
  /** Every `$.process.run`: its argv and init. */
  runs: { argv: readonly string[]; cwd?: string; env?: Record<string, string>; timeoutMs?: number }[]
  /** What the board and the state listing answer. */
  board: Answer
  states: Answer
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
    board: ok(BOARD_STDOUT),
    states: ok(STATES_STDOUT),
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
    const held = w.hold?.(e.argv)
    if (held !== undefined) await held
    const script = String(e.argv[1] ?? '')
    const ran = (answer: Answer) => ('reject' in answer ? { deny: answer.reject } : { value: { ...answer, isStdoutTruncated: false, isStderrTruncated: false } })
    if (script.endsWith('/roadmap-loop.mjs')) return ran(w.board)
    if (script.endsWith('/change-loop.mjs')) return ran(w.states)
    return { deny: `unexpected command: ${e.argv.join(' ')}` }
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

/** The skeleton of the six boards of fixtures/board.ts (the merged tree). */
const SIX_BOARDS = ['default · 69 de 74', 'compozy · 0 de 1', 'coordinator · 0 de 3', 'panels · 0 de 2', 'suite · 0 de 4', 'train · 0 de 2']
const SKELETON = ['devkit ↻ Atualizar', ...SIX_BOARDS, 'Estados lidos: 3', 'Atualizado agora · próxima em 5 min']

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

test('AC-12 on open the pane runs the board and the state listing, in pt-BR by default, from the session root, and nothing else', async ($, on) => {
  const w = world(on)
  await start($)
  expect(w.registered).toEqual(['/devkit-panel', 'tool:status'])
  await openPane($, w)
  expect(w.runs).toEqual([
    { argv: ['node', `${SCRIPTS}/roadmap-loop.mjs`, 'status', '--board', '--lang', 'pt-BR'], cwd: '/w', env: { DEVKIT_HOST: 'app' }, timeoutMs: READ_LIMIT_MS },
    { argv: ['node', `${SCRIPTS}/change-loop.mjs`, 'state', '--offline', '--lang', 'pt-BR'], cwd: '/w', env: { DEVKIT_HOST: 'app' }, timeoutMs: READ_LIMIT_MS },
  ])
})

test('AC-12 with the pack\'s language en every process the pane runs gets --lang en', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(nodeRuns(w).map(r => r.argv.slice(-2))).toEqual([['--lang', 'en'], ['--lang', 'en']])
})

test('AC-12 the roadmap panel alone runs no flow-check, no one change\'s state, and reads no tasks.md or proposal.md', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(nodeRuns(w).some(r => String(r.argv[1]).endsWith('/flow-check.mjs') || r.argv.includes('--change'))).toBe(false)
  expect(w.reads.some(p => p.endsWith('/tasks.md') || p.endsWith('/proposal.md'))).toBe(false)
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
  expect(all.slice(1, 7)).toEqual(SIX_BOARDS)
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
  w.states = ok(STATES_STDOUT)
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

test('AC-13 a rate-limit line in a read\'s stdout pauses the reads for 15 minutes', pausedBy(w => {
  w.states = { exitCode: 3, stdout: '{"version":1,"error":"gh: API rate limit exceeded for user ID 1"}', stderr: '' }
}))
test('AC-13 a rate-limit line in a read\'s stderr pauses the reads for 15 minutes', pausedBy(w => {
  w.board = { exitCode: 1, stdout: '', stderr: 'GraphQL: rate limited\n' }
}))
test('AC-13 a rate-limit line in a run\'s error pauses the reads for 15 minutes', pausedBy(w => {
  w.board = { reject: 'secondary rate limit' }
}))

// ---------------------------------------------------------------- a read that fails (D-4)

test('D-4 a board read past its time limit keeps the earlier boards drawn under its line, and the states of the same read are drawn', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  w.board = timedOut()
  w.states = ok(JSON.stringify({ version: 1, changes: [] }))
  await turn($)
  await settle(w)
  expect(await paneLines($)).toEqual(['devkit ↻ Atualizar', 'A leitura do roadmap passou do limite de 120 s', ...SIX_BOARDS, 'Estados lidos: 0', 'Atualizado agora · próxima em 5 min'])
})

test('D-4 a failed states read keeps the earlier states drawn under its line, and the boards of the same read are drawn', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  w.board = ok(JSON.stringify({ version: 1, roadmaps: [{ name: 'default', file: 'openspec/roadmap.md', archived: 1, total: 2 }], invalid: [] }))
  w.states = { exitCode: 1, stdout: '', stderr: 'boom\n' }
  await turn($)
  await settle(w)
  expect(await paneLines($)).toEqual(['devkit ↻ Atualizar', 'default · 1 de 2', 'Não foi possível ler os estados: boom', 'Estados lidos: 3', 'Atualizado agora · próxima em 5 min'])
})

test('D-4 with no earlier answer a timed-out board and a failed states read draw only their lines', async ($, on) => {
  const w = world(on)
  w.board = timedOut()
  w.states = { reject: 'spawn node ENOENT' }
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toEqual([
    'devkit ↻ Atualizar',
    'A leitura do roadmap passou do limite de 120 s',
    // the host names the noun of a rejected run before its message
    'Não foi possível ler os estados: devkit-panel: $.process.run: spawn node ENOENT',
    'Atualizado agora · próxima em 5 min',
  ])
})

test('D-4 a states read past its time limit is its own line', async ($, on) => {
  const w = world(on)
  w.states = timedOut()
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('A leitura dos estados passou do limite de 120 s')
})

test('D-4 a board answer of version 2 is one line saying devkit-openspec is newer than the panel', async ($, on) => {
  const w = world(on)
  w.board = ok(JSON.stringify({ version: 2, roadmaps: [] }))
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toEqual(['devkit ↻ Atualizar', 'O devkit-openspec é mais novo que este painel.', 'Estados lidos: 3', 'Atualizado agora · próxima em 5 min'])
})

test('D-4 a state answer of version 2 is the same one line', async ($, on) => {
  const w = world(on)
  w.states = ok(JSON.stringify({ version: 2, changes: [] }))
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('O devkit-openspec é mais novo que este painel.')
})

test('D-4 the board\'s usage error (an older devkit-openspec) is one line saying to update it', async ($, on) => {
  const w = world(on)
  w.board = { exitCode: 3, stdout: '{"version":1,"error":"unknown option --board; usage: roadmap-loop.mjs run ...","reply":"x"}', stderr: 'roadmap-loop: unknown option --board; usage: roadmap-loop.mjs run ...\n' }
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toEqual(['devkit ↻ Atualizar', 'Este devkit-openspec não tem o quadro: atualize-o.', 'Estados lidos: 3', 'Atualizado agora · próxima em 5 min'])
})

test('D-4 a board answer that is not JSON is the error line of the run', async ($, on) => {
  const w = world(on)
  w.board = { exitCode: 0, stdout: 'not json', stderr: '' }
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toContain('Não foi possível ler o roadmap: the answer is not JSON')
})

// ---------------------------------------------------------------- the skeleton (D-5, task 1.6)

test('D-5 the skeleton draws one line per board, default first, the number of states read and the footer, on both surfaces', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  for (const surface of SURFACES) expect(await paneLines($, surface)).toEqual(SKELETON)
})

test('D-5 in English the skeleton reads in English', { options: { language: 'en' } }, async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toEqual(['devkit ↻ Refresh', 'default · 69 of 74', 'compozy · 0 of 1', 'coordinator · 0 of 3', 'panels · 0 of 2', 'suite · 0 of 4', 'train · 0 of 2', 'States read: 3', 'Updated now · next in 5 min'])
})

test('D-5 a project with no roadmap file reads that it has no roadmap', async ($, on) => {
  const w = world(on)
  w.board = ok(JSON.stringify({ version: 1, roadmaps: [], invalid: [] }))
  await start($)
  await openPane($, w)
  expect(await paneLines($)).toEqual(['devkit ↻ Atualizar', 'Este projeto não tem roadmap', 'Estados lidos: 3', 'Atualizado agora · próxima em 5 min'])
})

test('D-5 the footer counts whole minutes since the read and until the next one', async ($, on) => {
  const w = world(on)
  await start($)
  await openPane($, w)
  await w.clock.advance(2 * 60_000 + 5_000)
  expect((await paneLines($)).at(-1)).toBe('Atualizado há 2 min · próxima em 3 min')
})

test('D-5 /devkit-panel status prints the skeleton of the last read and runs nothing; before any read, the not-read line', async ($, on) => {
  const w = world(on)
  await start($)
  expect(await statusLines($)).toEqual(['Nada lido ainda.'])
  await openPane($, w)
  const before = w.runs.length
  expect(await statusLines($)).toEqual(SKELETON)
  expect(w.runs).toHaveLength(before)
})

test('D-5 the status tool answers the same text and runs nothing, with the pane closed', async ($, on) => {
  const w = world(on)
  await start($)
  const answer = await $.tool.call({ tool: 'mcp__devkit-panel__status' })
  expect(String(answer.result)).toBe('Nada lido ainda.')
  expect(w.runs).toEqual([])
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
