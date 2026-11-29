// devkit-panel: the read-only panels of the devkit flow (coordination-panels, ADR [coordination-panels]). It draws the roadmap panel
// (D-7), the band (D-11) and, in the second pane opened only on a press, the help panel (D-10) from the reads of D-4: on open the session's branch; then, every read, the session's change's state with
// the board, the state of each in-progress change of the boards on this clone once the board lands, and the session's change's
// `tasks.md` once its state lands; on open, on Refresh, at a main-loop turn's end and every 5 minutes, each only while the pane is
// open, one read at a time, under one cap of 4 processes, and paused 15 minutes after a rate-limit line (D-12). Nothing here submits
// or fills a prompt, calls a tool, reads a transcript, opens a session or writes a file; nothing is kept outside `$.state`.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { PanelsDetail, PanelsView as PanelView } from '../types'
import { bandLine, renderBand } from './band'
import { helpRows } from './help-panel'
import { langOf } from './i18n'
import type { Lang } from './i18n'
import { stateIdsOf } from './model'
import { isDevkitProject, locateChecker, readProject } from './project'
import { READS_AT_ONCE, readBoard, readChangePhases, readSessionChange, readState, readStates, slotsOf } from './reads'
import { roadmapRows } from './roadmap-panel'
import { renderRows, rowsText } from './rows'
import type { Press, Row } from './rows'
import { panelText } from './text'
import type { PanelText } from './text'

const PANE = 'devkit-panel'
/** The second pane: the stage detail or the help panel, opened only on a press (D-6). */
const DETAIL = 'devkit-panel-detail'
/** The tick, and how long after a read the next one is due (D-12). */
const TICK_MS = 5 * 60_000
/** A rate-limit line pauses the reads for a quarter of GitHub's hourly window (D-12). */
const PAUSE_MS = 15 * 60_000

const EMPTY: PanelView = { kind: 'report', errors: { states: {} } }

// Change the tag when the view's fields change: it declines what an earlier version stored (the old pane's `view-4` included).
const view = atom({ plugin: 'devkit-panel', key: 'view' } as const, EMPTY, { shape: 'panels-1' })
const isReading = atom({ plugin: 'devkit-panel', key: 'isReading' } as const, false)
/** The change of the session's branch, read when the pane opens (D-6); null on no change's branch. */
const sessionChange = atom({ plugin: 'devkit-panel', key: 'sessionChange' } as const, null)
/** The lists a press unfolded (`archived:<roadmap>`, D-5). */
const unfolded = atom({ plugin: 'devkit-panel', key: 'unfolded' } as const, {})
/** The second pane's subject (D-5, D-6): set by the press that opens it, cleared by its close. */
const detail = atom({ plugin: 'devkit-panel', key: 'detail' } as const, null, { shape: 'panels-1' })

/** The read under way, if any: a trigger during it gets its promise (D-12). Reset by a reload. */
let inFlight: Promise<void> | undefined

/** The session root's `openspec/config.yaml` when it selects a devkit schema (the opt-in); undefined anywhere else. */
const devkitConfig = async ($: EngineInterface, root: string): Promise<string | undefined> => {
  const config = `${root}/openspec/config.yaml`
  try {
    if (!(await $.fs.exists(config))) return undefined
    const configText = await $.fs.read(config)
    return isDevkitProject(configText) ? configText : undefined
  } catch {
    return undefined
  }
}

const isDevkitRoot = async ($: EngineInterface, root: string): Promise<boolean> => (await devkitConfig($, root)) !== undefined

const isPaneUp = async ($: EngineInterface): Promise<boolean> => (await $.ui.panes()).some(pane => pane.id === PANE)

/**
 * One read (D-4): the opt-in, the scripts' folder, then, unless paused, the branch when the pane opens, the session's change's state
 * with the board (step 1), each other in-progress id's state once the board lands (step 2), and the session's change's `tasks.md` once
 * its state lands (step 3), every process in one cap of 4.
 */
const readOnce = async ($: EngineInterface, lang: Lang, isOpening: boolean): Promise<void> => {
  const root = await $.session.root()
  const configText = await devkitConfig($, root)
  if (configText === undefined) {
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
    if (isOpening) {
      const found = await readSessionChange($, root)
      await update($, sessionChange, () => found)
    }
    const own = await read($, sessionChange)
    const slots = slotsOf(READS_AT_ONCE)
    // step 1 and step 3: the session's change's state, started with the board, then its tasks.md under the root it names
    const ownRead =
      own === null
        ? undefined
        : readState($, scripts.dir, root, own, lang, slots).then(async answer => {
            const stateRoot = answer.value?.root ?? null
            // a failed read, or one that names no root, reads no file (D-4 step 3)
            return { answer, phases: stateRoot === null ? undefined : await readChangePhases($, stateRoot, own) }
          })
    const board = await readBoard($, scripts.dir, root, lang, slots)
    // step 2: with no board answer there are no ids to read; the session's change is read once
    const ids = board.value !== undefined ? stateIdsOf(board.value) : []
    const answers = board.value !== undefined ? await readStates($, scripts.dir, root, ids.filter(id => id !== own), lang, slots) : undefined
    const ownDone = ownRead === undefined ? undefined : await ownRead
    if (answers !== undefined && own !== null && ownDone !== undefined && ids.includes(own)) answers[own] = ownDone.answer
    const at = await $.clock.now()
    const isLimited = board.isLimited || Object.values(answers ?? {}).some(a => a.isLimited) || ownDone?.answer.isLimited === true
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
      // the session's change: its last good state kept; its phases only from this read (a failed read draws no phase part)
      const lastOwn = prev.own?.id === own ? prev.own?.state : undefined
      const ownState = ownDone?.answer.value !== undefined ? { at, value: ownDone.answer.value } : lastOwn
      const ownPhases = ownDone?.phases
      const ownError = ownDone?.answer.error
      return {
        kind: 'report',
        ...(boards !== undefined ? { boards } : {}),
        ...(states !== undefined ? { states } : {}),
        ...(own !== null ? { own: { id: own, ...(ownState !== undefined ? { state: ownState } : {}), ...(ownPhases !== undefined ? { phases: ownPhases } : {}) } } : {}),
        // the project's settings, for the help panel's "This project" (D-10)
        project: readProject(configText),
        errors: { ...(board.error !== undefined ? { board: board.error } : {}), states: stateErrors, ...(ownError !== undefined ? { own: ownError } : {}) },
        refreshedAt: at,
        nextAt: at + TICK_MS,
        ...(isLimited ? { pausedUntil: at + PAUSE_MS } : {}),
      }
    })
  } finally {
    await update($, isReading, () => false)
  }
}

/** A read now, or the one under way (D-12: one read at a time). `isOpening`: the pane opens, so the branch is read first. */
const readNow = ($: EngineInterface, lang: Lang, isOpening = false): Promise<void> => {
  if (inFlight !== undefined) return inFlight
  const promise = readOnce($, lang, isOpening)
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
  void readNow($, lang, true)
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

/** Opens the second pane on a subject, on a press only (D-6): focused, closed by Esc. Nothing else opens it. */
async function openDetail($: EngineInterface, subject: PanelsDetail, title: string): Promise<void> {
  await update($, detail, () => subject)
  await $.ui.open({ id: DETAIL, title, focus: true, closeOnEscape: true })
}

/** A press of the pane: a read, unfolding a list, or the help panel in the second pane; nothing else (read-only). */
const pressed = ($: EngineInterface, press: Press, lang: Lang, text: PanelText): void => {
  const action = press.action
  if (action.kind === 'refresh') void readNow($, lang)
  else if (action.kind === 'unfold') void update($, unfolded, (prev): Record<string, boolean> => ({ ...prev, [action.key]: prev[action.key] !== true }))
  else if (action.kind === 'help') void openDetail($, { kind: 'help' }, text.help.title)
}

/** The main pane's rows: one line outside a devkit project or with no scripts, else the roadmap panel (D-7). */
const mainRows = async ($: EngineInterface, text: PanelText): Promise<Row[]> => {
  const [current, busy, now, open] = await Promise.all([read($, view), read($, isReading), $.clock.now(), read($, unfolded)])
  if (current.kind === 'not-devkit') return [{ kind: 'text', key: 'not-devkit', text: text.notDevkit }]
  if (current.kind === 'no-scripts') return [{ kind: 'text', key: 'no-scripts', text: text.noScripts }]
  return roadmapRows(current, text, { now, busy, unfolded: open })
}

/** The text of `/devkit-panel status` and the tool: the shown screen as plain lines; before any read, the one not-read line. */
const statusText = async ($: EngineInterface, text: PanelText): Promise<string> => {
  const [current, busy] = await Promise.all([read($, view), read($, isReading)])
  if (current.kind === 'report' && current.refreshedAt === undefined && !busy) return text.footer.notRead
  return rowsText(await mainRows($, text)).join('\n')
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
    const { Box, Text, Button, Link, Code } = $.ui.resolve(e)
    return renderRows({ Box, Text, Button, Link, Code }, await mainRows($, text), press => pressed($, press, lang, text))
  })

  // the second pane (D-6): the help panel from the last read's project settings; with no subject (closed) it holds nothing
  on('ui.render', { component: 'Pane', requestId: DETAIL }, async ($, e) => {
    const { Box, Text, Button, Link, Code } = $.ui.resolve(e)
    const [subject, current] = await Promise.all([read($, detail), read($, view)])
    const rows = subject?.kind === 'help' && current.project !== undefined ? helpRows(current.project, text, lang) : []
    return renderRows({ Box, Text, Button, Link, Code }, rows, press => pressed($, press, lang, text))
  })

  // the band (D-11): the engine's under a survey and outside a devkit project; else its line and the button that only opens the pane
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    if (!(await isDevkitRoot($, await $.session.root()))) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    return renderBand({ Box, Text, Button }, bandLine(await read($, view), text), text.band.open, () => void openPane($, text, lang))
  })
}
