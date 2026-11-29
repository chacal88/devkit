// devkit-panel: the read-only panels of the devkit flow (coordination-panels, ADR [coordination-panels]). Phase 1 draws a skeleton from
// the real reads: one line per board, the number of states read and the footer (D-5); the screens come in later phases. It reads the
// board, then the state of each in-progress change of the boards on this clone (D-4), on open, on Refresh, at a main-loop turn's end
// and every 5 minutes, each only while the pane is open, one read at a time, and pauses 15 minutes after a rate-limit line (D-12). Nothing here submits or fills a prompt, calls a tool,
// reads a transcript, opens a session or writes a file; nothing is kept outside `$.state`.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { PanelsReadError as ReadError, PanelsView as PanelView } from '../types'
import { langOf } from './i18n'
import type { Lang } from './i18n'
import { stateIdsOf } from './model'
import { isDevkitProject, locateChecker } from './project'
import { readBoard, readStates } from './reads'
import { panelText } from './text'
import type { PanelText } from './text'

const PANE = 'devkit-panel'
/** The tick, and how long after a read the next one is due (D-12). */
const TICK_MS = 5 * 60_000
/** A rate-limit line pauses the reads for a quarter of GitHub's hourly window (D-12). */
const PAUSE_MS = 15 * 60_000
const MINUTE_MS = 60_000

const EMPTY: PanelView = { kind: 'report', errors: { states: {} } }

// Change the tag when the view's fields change: it declines what an earlier version stored (the old pane's `view-4` included).
const view = atom({ plugin: 'devkit-panel', key: 'view' } as const, EMPTY, { shape: 'panels-1' })
const isReading = atom({ plugin: 'devkit-panel', key: 'isReading' } as const, false)

/** The read under way, if any: a trigger during it gets its promise (D-12). Reset by a reload. */
let inFlight: Promise<void> | undefined

const isDevkitRoot = async ($: EngineInterface, root: string): Promise<boolean> => {
  const config = `${root}/openspec/config.yaml`
  try {
    return (await $.fs.exists(config)) && isDevkitProject(await $.fs.read(config))
  } catch {
    return false
  }
}

const isPaneUp = async ($: EngineInterface): Promise<boolean> => (await $.ui.panes()).some(pane => pane.id === PANE)

/** One read (D-4): the opt-in, the scripts' folder, the board, then the state of each in-progress id; nothing runs during a pause. */
const readOnce = async ($: EngineInterface, lang: Lang): Promise<void> => {
  const root = await $.session.root()
  if (!(await isDevkitRoot($, root))) {
    await update($, view, (): PanelView => ({ kind: 'not-devkit', errors: { states: {} } }))
    return
  }
  const scripts = await locateChecker($, root)
  if (scripts === undefined) {
    await update($, view, (): PanelView => ({ kind: 'no-scripts', errors: { states: {} } }))
    return
  }
  const before = await read($, view)
  if (before.pausedUntil !== undefined && (await $.clock.now()) < before.pausedUntil) return
  await update($, isReading, () => true)
  try {
    const board = await readBoard($, scripts.dir, root, lang)
    // with no board answer there are no ids to read (D-4)
    const ids = board.value !== undefined ? stateIdsOf(board.value) : []
    const answers = board.value !== undefined ? await readStates($, scripts.dir, root, ids, lang) : undefined
    const at = await $.clock.now()
    const isLimited = board.isLimited || Object.values(answers ?? {}).some(a => a.isLimited)
    await update($, view, (prev): PanelView => {
      const boards = board.value !== undefined ? { at, value: board.value } : prev.boards
      // each id read keeps its last good state; an id no longer in progress is dropped; with no board the last states stay
      const states: PanelView['states'] = answers === undefined ? prev.states : {}
      const stateErrors: PanelView['errors']['states'] = {}
      if (answers !== undefined && states !== undefined) {
        for (const id of ids) {
          const answer = answers[id]
          const last = prev.states?.[id]
          if (answer?.value !== undefined) states[id] = { at, value: answer.value }
          else if (last !== undefined) states[id] = last
          if (answer?.error !== undefined) stateErrors[id] = answer.error
        }
      }
      return {
        kind: 'report',
        ...(boards !== undefined ? { boards } : {}),
        ...(states !== undefined ? { states } : {}),
        errors: { ...(board.error !== undefined ? { board: board.error } : {}), states: stateErrors },
        refreshedAt: at,
        nextAt: at + TICK_MS,
        ...(isLimited ? { pausedUntil: at + PAUSE_MS } : {}),
      }
    })
  } finally {
    await update($, isReading, () => false)
  }
}

/** A read now, or the one under way (D-12: one read at a time). */
const readNow = ($: EngineInterface, lang: Lang): Promise<void> => {
  if (inFlight !== undefined) return inFlight
  const promise = readOnce($, lang)
  inFlight = promise
  const free = (): void => {
    if (inFlight === promise) inFlight = undefined
  }
  promise.then(free, free)
  return promise
}

/** A read when the pane is up: the turn's end and the tick (D-12). */
const readIfUp = async ($: EngineInterface, lang: Lang): Promise<void> => {
  if (await isPaneUp($)) await readNow($, lang)
}

/** Opens the pane when it is closed, and reads (the band's button and `/devkit-panel`, D-12); an open pane is left as it is. */
const openPane = async ($: EngineInterface, text: PanelText, lang: Lang): Promise<'opened' | 'waiting' | 'open'> => {
  if (await isPaneUp($)) return 'open'
  const opened = await $.ui.open({ id: PANE, title: text.title })
  void readNow($, lang)
  return opened.isPlaced ? 'opened' : 'waiting'
}

/** `/devkit-panel`: closes the pane when it is up, else opens it and reads. */
const togglePane = async ($: EngineInterface, text: PanelText, lang: Lang): Promise<'opened' | 'closed' | 'waiting'> => {
  if (await isPaneUp($)) {
    await $.ui.close({ id: PANE })
    return 'closed'
  }
  const answer = await openPane($, text, lang)
  return answer === 'open' ? 'opened' : answer
}

// ---------------------------------------------------------------- the skeleton (D-5, task 1.6)

/** One line of the skeleton: its key, its text and, on the title line, the Refresh button. */
type Row = { key: string; text: string; tone?: 'dim'; button?: { key: string; label: string } }

/** A read's error line: the board's, or with `id` that change's state read's. */
const errorLine = (text: PanelText, error: ReadError, id?: string): string => {
  if (error.kind === 'timeout') return id === undefined ? text.timeout.board(error.seconds) : text.timeout.state(id, error.seconds)
  if (error.kind === 'failed') return id === undefined ? text.failed.board(error.line) : text.failed.state(id, error.line)
  return error.kind === 'newer' ? text.newer : text.noBoard
}

/** The footer from the pane's own clock, in whole minutes (D-12). */
const footerLine = (v: PanelView, text: PanelText, now: number, busy: boolean): string => {
  if (busy) return text.footer.reading
  if (v.pausedUntil !== undefined && now < v.pausedUntil) return text.footer.paused(Math.ceil((v.pausedUntil - now) / MINUTE_MS))
  if (v.refreshedAt === undefined) return text.footer.notRead
  const next = v.nextAt ?? v.refreshedAt + TICK_MS
  return text.footer.updated(Math.floor((now - v.refreshedAt) / MINUTE_MS), Math.max(0, Math.ceil((next - now) / MINUTE_MS)))
}

/** The skeleton's rows: the title with Refresh, each read's error line above its last good answer, and the footer. */
const skeletonRows = (v: PanelView, text: PanelText, now: number, busy: boolean): Row[] => {
  if (v.kind === 'not-devkit') return [{ key: 'not-devkit', text: text.notDevkit }]
  if (v.kind === 'no-scripts') return [{ key: 'no-scripts', text: text.noScripts }]
  const rows: Row[] = [{ key: 'title', text: text.title, button: { key: 'refresh', label: text.refresh } }]
  if (v.errors.board !== undefined) rows.push({ key: 'error:board', text: errorLine(text, v.errors.board) })
  if (v.boards !== undefined) {
    const { roadmaps } = v.boards.value
    if (roadmaps.length === 0) rows.push({ key: 'no-roadmap', text: text.noRoadmap })
    for (const r of roadmaps) rows.push({ key: `board:${r.name}`, text: text.board(r.name, r.archived, r.total) })
  }
  for (const [id, error] of Object.entries(v.errors.states)) rows.push({ key: `error:state:${id}`, text: errorLine(text, error, id) })
  if (v.states !== undefined) rows.push({ key: 'states', text: text.states(Object.keys(v.states).length) })
  rows.push({ key: 'footer', text: footerLine(v, text, now, busy), tone: 'dim' })
  return rows
}

/** The text of `/devkit-panel status` and the tool: the same rows as plain lines; before any read, the one not-read line. */
const statusText = async ($: EngineInterface, text: PanelText): Promise<string> => {
  const [current, busy, now] = await Promise.all([read($, view), read($, isReading), $.clock.now()])
  if (current.kind === 'report' && current.refreshedAt === undefined && !busy) return text.footer.notRead
  return skeletonRows(current, text, now, busy)
    .map(r => (r.button === undefined ? r.text : `${r.text} ${r.button.label}`))
    .join('\n')
}

export const register: Register = (on, options) => {
  const lang = langOf(options)
  const text = panelText(lang)

  // the registrations; nothing is read at session start (D-12)
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'devkit-panel', description: 'Toggle the devkit panel (status: print it as text)', argumentHint: '[status]' })
    await $.tool.register({
      name: 'status',
      description: 'The devkit panel as text, from its last read: every roadmap and the changes in progress. Read-only; runs nothing.',
    })
    $.clock.every(TICK_MS, () => {
      void readIfUp($, lang)
    })
    // a hot reload resets `inFlight` but keeps the state: nothing is under way now
    await update($, isReading, () => false)
    return next(e)
  })

  // the end of a main-loop turn reads while the pane is up; a subagent's turn does not (D-12)
  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) void readIfUp($, lang)
    return next(e)
  })

  // `/devkit-panel` toggles the pane; `/devkit-panel status` prints the last read and runs nothing. A hook that fails hands the command on.
  on('command.run', { command: 'devkit-panel' }, async ($, e) => {
    if (e.args.trim() === 'status') return { text: await statusText($, text) }
    return { text: text.command[await togglePane($, text, lang)] }
  }).catch(($, e, next) => (next.called ? undefined : next(e)))

  // the model's view: the same text, from the last read; nothing runs. A hook that fails names itself.
  // @ts-ignore TS2589 on the 2.1.321 types only (the matcher over every tool's input is too deep there); the 2.1.317 types accept it
  on('tool.call', { tool: 'mcp__devkit-panel__status' }, async $ => ({ result: await statusText($, text) })).catch(($, e, next) =>
    next.called ? undefined : { deny: `${$.plugin.name}: status failed: ${next.error.message ?? next.error.kind}` },
  )

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const [current, busy, now] = await Promise.all([read($, view), read($, isReading), $.clock.now()])
    const rows = skeletonRows(current, text, now, busy)
    return (
      <Box flexDirection="column" rowGap={0}>
        {rows.map(r => (
          <Box key={`row:${r.key}`} flexDirection="row" columnGap={1}>
            <Text dimColor={r.tone === 'dim'}>{r.text}</Text>
            {r.button !== undefined && <Button key={r.button.key} plain label={r.button.label} onPress={() => void readNow($, lang)} />}
          </Box>
        ))}
      </Box>
    )
  })

  // the band (D-11): the engine's under a survey and outside a devkit project; else its line and the button that only opens the pane
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    if (!(await isDevkitRoot($, await $.session.root()))) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    return (
      <Box key="row:band" flexDirection="row" columnGap={1}>
        <Text dimColor>{text.band.line}</Text>
        <Button key="band:open" plain dimColor label={text.band.open} onPress={() => void openPane($, text, lang)} />
      </Box>
    )
  })
}
