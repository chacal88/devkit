// devkit-panel: the read-only panels of the devkit flow (coordination-panels, ADR 0042). The main pane shows the
// roadmap panel (panel-readable-roadmap D-8) or the change panel of one change (D-8): on open the session's branch picks it (D-6), the
// Open press, drawn only on the unfolded line of a change in progress on this clone with a state and on the unfolded outside row of a
// change of this clone whose state the pane holds, shows that change's panel and "› Roadmap" the roadmap panel again. The
// roadmap panel shows one roadmap: the one a press on a choice picked, held until the pane opens again or a read board drops it. The band (D-11) sits above the prompt
// box; the second pane, opened only on a press, shows the stage detail (D-9), one document of the change shown read at its press
// (D-20), or the help panel (D-10); a back link clears its subject itself, and a close the person raises clears it too. No link is
// drawn. The reads of D-4: on open the session's branch; then, every read, the state of the session's change and of the change
// shown with the board, whose in-progress rows carry every other change's state (D-22), and, once a state names its root, the shown change's `tasks.md` and `proposal.md`, or the `tasks.md` alone of the session's change
// behind another panel; on open, on Refresh, at a main-loop turn's end and every 5 minutes, each only while the pane is open, one
// read at a time, under one cap of 4 processes, and paused 15 minutes after a rate-limit line (D-12). `/devkit-panel status
// [roadmap [<name>]|change|stage|help]` and the tool print a screen from the last read. Nothing here submits or fills a prompt, calls a tool,
// reads a transcript, opens a session or writes a file; nothing is kept outside `$.state`.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { PanelsChange, PanelsDetail, PanelsShown, PanelsState, PanelsView as PanelView } from '../types'
import { bandLine, renderBand } from './band'
import { changeRows, folderOf } from './change-panel'
import { documentBody, documentLabel, documentRows } from './document-screen'
import { helpRows } from './help-panel'
import { langOf } from './i18n'
import type { Lang } from './i18n'
import type { Board } from './model'
import { isDevkitProject, locateChecker, readProject } from './project'
import { READS_AT_ONCE, readBoard, readChange, readDocument, readSessionChange, slotsOf } from './reads'
import type { ChangeReads, ReadAnswer } from './reads'
import { roadmapRows } from './roadmap-panel'
import type { RoadmapCtx } from './roadmap-panel'
import { renderRows, rowsText } from './rows'
import type { Press, Row } from './rows'
import { stageRows } from './stage-detail'
import { panelText } from './text'
import type { PanelText } from './text'

const PANE = 'devkit-panel'
/** The second pane: the stage detail or the help panel, opened only on a press (D-6). */
const DETAIL = 'devkit-panel-detail'
/** The tick, and how long after a read the next one is due (D-12). */
const TICK_MS = 5 * 60_000
/** A rate-limit line pauses the reads for a quarter of GitHub's hourly window (D-12). */
const PAUSE_MS = 15 * 60_000
/** The words of `/devkit-panel status <word>`, one per screen (D-12). */
const SCREEN_WORDS = ['roadmap', 'change', 'stage', 'help'] as const
type ScreenWord = (typeof SCREEN_WORDS)[number]
const isScreenWord = (word: string): word is ScreenWord => (SCREEN_WORDS as readonly string[]).includes(word)

const EMPTY: PanelView = { kind: 'report', errors: { states: {} } }
const ROADMAP: PanelsShown = { kind: 'roadmap' }

// Change the tag when the view's fields change: it declines what an earlier version stored (the old pane's `view-4` included).
const view = atom({ plugin: 'devkit-panel', key: 'view' } as const, EMPTY, { shape: 'panels-2' })
const isReading = atom({ plugin: 'devkit-panel', key: 'isReading' } as const, false)
/** The change of the session's branch, read when the pane opens (D-6); null on no change's branch. */
const sessionChange = atom({ plugin: 'devkit-panel', key: 'sessionChange' } as const, null)
/** The panel the main pane shows (D-5, D-6). */
const shown = atom({ plugin: 'devkit-panel', key: 'shown' } as const, ROADMAP)
/** The rows a press unfolded (`line:<roadmap>:<id>`, `archived:<roadmap>`, `agents`, D-5). */
const unfolded = atom({ plugin: 'devkit-panel', key: 'unfolded' } as const, {})
/** The roadmap a press on a choice picked (panel-readable-roadmap D-7); null until one, and again when the pane opens or a read board no longer lists it. */
const picked = atom({ plugin: 'devkit-panel', key: 'picked' } as const, null)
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

/** The id of the change the change panel shows, or null with the roadmap panel shown. */
const shownIdOf = (s: PanelsShown): string | null => (s.kind === 'change' ? s.id : null)

/**
 * The change panel's view of one change (D-5): `change` from this read, its state kept from the last good read of the same id when
 * this one gave none (an earlier `change` or `own` of it), its stage results with it; its `tasks.md` phases and summary only
 * from this read (a failed or rootless read draws no phase part).
 */
const changeOf = (id: string, isSession: boolean, reads: ChangeReads, prev: PanelView, at: number): PanelsChange => {
  const last = prev.change?.id === id ? prev.change : undefined
  const lastState = last?.state ?? (prev.own?.id === id ? prev.own.state : undefined)
  const state = reads.state.value !== undefined ? { at, value: reads.state.value } : lastState
  return {
    id,
    isSession,
    ...(state !== undefined ? { state } : {}),
    ...(reads.phases !== undefined ? { phases: reads.phases } : {}),
    ...(reads.summary !== undefined ? { summary: reads.summary } : {}),
  }
}

/** The state entry of each in-progress row of this clone, by id in board order, an id on two boards once (its first row); null for a row that carries none (D-22). The board's `outside` rows of this clone follow, kept the same way. */
const rowStatesOf = (board: Board): Map<string, PanelsState | null> => {
  const rows = new Map<string, PanelsState | null>()
  for (const r of board.roadmaps) for (const l of r.groups.inProgress) if (l.machine === null && !rows.has(l.id)) rows.set(l.id, l.state)
  for (const l of board.outside) if (l.machine === null && !rows.has(l.id)) rows.set(l.id, l.state)
  return rows
}

/**
 * One read (D-4): the opt-in, the scripts' folder, then, unless paused, the branch when the pane opens (which also sets the panel
 * shown first, D-6), the state of the change shown and of the session's change with the board (step 1), the board whose in-progress
 * rows carry every other change's state (step 2, D-22), and the reads under the root each step-1 state names (step 3), every process in
 * one cap of 4.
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
      await update($, shown, (): PanelsShown => (found === null ? ROADMAP : { kind: 'change', id: found }))
    }
    const own = await read($, sessionChange)
    const shownId = shownIdOf(await read($, shown))
    const slots = slotsOf(READS_AT_ONCE)
    // step 1 and step 3: the change shown, and the session's change when it is not the one shown, started with the board
    const shownRead = shownId === null ? undefined : readChange($, scripts.dir, root, shownId, lang, true, slots)
    const ownRead = own === null || own === shownId ? undefined : readChange($, scripts.dir, root, own, lang, false, slots)
    const board = await readBoard($, scripts.dir, root, lang, slots)
    // step 2: the board's in-progress rows carry their states; with no board answer there are none
    const rows = board.value !== undefined ? rowStatesOf(board.value) : undefined
    const [shownDone, ownDone] = await Promise.all([shownRead, ownRead])
    // the change shown and the session's change: their own read wins over their row's entry (D-5)
    const ownAnswer = (id: string): ReadAnswer<PanelsState> | undefined =>
      id === shownId ? shownDone?.state : id === own ? ownDone?.state : undefined
    const at = await $.clock.now()
    const isLimited = board.isLimited || [shownDone, ownDone].some(d => d?.state.isLimited === true)
    await update($, view, (prev): PanelView => {
      const boards = board.value !== undefined ? { at, value: board.value } : prev.boards
      // a board id takes its row's entry (none for a null row: the board is its one source); the change shown and the session's change
      // keep their own read's last good state; an id no longer in progress is dropped; with no board the last states stay
      const states: PanelView['states'] = rows === undefined ? prev.states : {}
      const stateErrors: PanelView['errors']['states'] = {}
      if (rows !== undefined && states !== undefined) {
        for (const [id, entry] of rows) {
          const answer = ownAnswer(id)
          if (answer === undefined) {
            if (entry !== null) states[id] = { at, value: entry }
            continue
          }
          const last = prev.states?.[id]
          if (answer.value !== undefined) states[id] = { at, value: answer.value }
          else if (last !== undefined) states[id] = last
          if (answer.error !== undefined) stateErrors[id] = answer.error
        }
      }
      // the change shown (the session's or a pressed one), and the session's change behind another panel (D-5)
      const change = shownId !== null && shownDone !== undefined ? changeOf(shownId, shownId === own, shownDone, prev, at) : undefined
      const lastOwn = prev.own?.id === own ? prev.own?.state : prev.change?.id === own ? prev.change?.state : undefined
      const ownState = ownDone?.state.value !== undefined ? { at, value: ownDone.state.value } : lastOwn
      const changeError = shownDone?.state.error
      const ownError = ownDone?.state.error
      return {
        kind: 'report',
        ...(boards !== undefined ? { boards } : {}),
        ...(states !== undefined ? { states } : {}),
        ...(change !== undefined ? { change } : {}),
        ...(own !== null && ownDone !== undefined
          ? { own: { id: own, ...(ownState !== undefined ? { state: ownState } : {}), ...(ownDone.phases !== undefined ? { phases: ownDone.phases } : {}) } }
          : {}),
        // the project's settings, for the change panel's header and the help panel's "This project" (D-8, D-10)
        project: readProject(configText),
        errors: {
          ...(board.error !== undefined ? { board: board.error } : {}),
          states: stateErrors,
          ...(changeError !== undefined ? { change: changeError } : {}),
          ...(ownError !== undefined ? { own: ownError } : {}),
        },
        refreshedAt: at,
        nextAt: at + TICK_MS,
        ...(isLimited ? { pausedUntil: at + PAUSE_MS } : {}),
      }
    })
    // a board that was read without the picked roadmap drops the pick, so the roadmap's return does not bring it back (D-7)
    if (board.value !== undefined) {
      const names = board.value.roadmaps.map(r => r.name)
      await update($, picked, choice => (choice !== null && names.includes(choice) ? choice : null))
    }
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
  await update($, picked, () => null)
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

/** An Open press (D-6): that change's panel, then a read of it, after the read under way if one is. */
async function showChange($: EngineInterface, id: string, lang: Lang): Promise<void> {
  await update($, shown, (): PanelsShown => ({ kind: 'change', id }))
  await inFlight?.catch(() => undefined)
  await readNow($, lang)
}

/** A press of the pane: a read, unfolding a list, switching the panel shown, or the stage detail or help panel in the second pane, or its close; nothing else (read-only). */
function pressed($: EngineInterface, press: Press, lang: Lang, text: PanelText): void {
  const action = press.action
  if (action.kind === 'refresh') void readNow($, lang)
  else if (action.kind === 'unfold') void update($, unfolded, (prev): Record<string, boolean> => ({ ...prev, [action.key]: prev[action.key] !== true }))
  else if (action.kind === 'help') void openDetail($, { kind: 'help' }, text.help.title)
  else if (action.kind === 'change') void showChange($, action.id, lang)
  else if (action.kind === 'pick') void update($, picked, () => action.name)
  else if (action.kind === 'roadmap') void update($, shown, () => ROADMAP)
  else if (action.kind === 'stage') void openStage($)
  else if (action.kind === 'document') void openDocument($, action.file, action.from, text)
  else void closeDetail($)
}

/**
 * A press on a document's name (D-20): the file under the shown change's folder, in the worktree its state names, read now and only
 * now, its body cut as drawn, in the second pane in place of what it showed. With no root read there is no document to press.
 */
async function openDocument($: EngineInterface, file: string, from: 'change' | 'stage', text: PanelText): Promise<void> {
  const v = shownView(await drawnNow($))
  const root = v.change?.state?.value.root ?? null
  if (v.change === undefined || root === null) return
  const path = `${folderOf(root, v.change.id)}/${file}`
  const raw = await readDocument($, path)
  const subject: PanelsDetail = raw === undefined ? { kind: 'document', file, from, path, error: true } : { kind: 'document', file, from, path, ...documentBody(raw) }
  await openDetail($, subject, `${v.change.id} · ${documentLabel(v, file, text)}`)
}

/**
 * The stage detail's back link: clears the second pane's subject, then closes it. The panel's own `$.ui.close` is not heard by its
 * own `ui.close` hook (the host runs a plugin's call beneath it), so the press clears the subject itself; the hook clears it on a
 * close the person raises (Esc, the close mark).
 */
async function closeDetail($: EngineInterface): Promise<void> {
  await update($, detail, () => null)
  await $.ui.close({ id: DETAIL })
}

/** The stage detail of the change shown, in the second pane (D-9), on the press of the current stage row or of the running agent. */
async function openStage($: EngineInterface): Promise<void> {
  const id = shownIdOf(await read($, shown))
  await openDetail($, { kind: 'stage' }, id ?? DETAIL)
}

/** What the screens draw from: the last read, the panel shown, the session's change, the clock, a read under way, the folds and the pick. */
type Drawn = { v: PanelView; show: PanelsShown; own: string | null; ctx: RoadmapCtx }

async function drawnNow($: EngineInterface): Promise<Drawn> {
  const [v, busy, now, open, show, own, choice] = await Promise.all([
    read($, view),
    read($, isReading),
    $.clock.now(),
    read($, unfolded),
    read($, shown),
    read($, sessionChange),
    read($, picked),
  ])
  return { v, show, own, ctx: { now, busy, unfolded: open, picked: choice, session: own } }
}

/**
 * The view the change panel and the stage detail draw (D-5): `change` is the change shown; before its first read it holds only its
 * id, and with the roadmap panel shown there is none, so both draw the no-change line.
 */
const shownView = (d: Drawn): PanelView => {
  const id = shownIdOf(d.show)
  if (id !== null && d.v.change?.id === id) return d.v
  // another change's reads are not this one's: its error goes with it
  const errors = { ...d.v.errors }
  delete errors.change
  const v: PanelView = { ...d.v, errors }
  if (id === null) delete v.change
  else v.change = { id, isSession: id === d.own }
  return v
}

/** Whether the change shown has a state read that answered or failed (D-12: else `change` and `stage` print the no-change line). */
const isShownRead = (d: Drawn): boolean => {
  const id = shownIdOf(d.show)
  return id !== null && d.v.change?.id === id && (d.v.change.state !== undefined || d.v.errors.change !== undefined)
}

/** The main pane's rows: one line outside a devkit project or with no scripts, else the panel shown (D-6). */
const mainRows = (d: Drawn, text: PanelText): Row[] => {
  if (d.v.kind === 'not-devkit') return [{ kind: 'text', key: 'not-devkit', text: text.notDevkit }]
  if (d.v.kind === 'no-scripts') return [{ kind: 'text', key: 'no-scripts', text: text.noScripts }]
  return d.show.kind === 'change' ? changeRows(shownView(d), text, d.ctx) : roadmapRows(d.v, text, d.ctx)
}

/** The second pane's rows: the stage detail of the change shown, one of its documents, or the help panel; with no subject (closed) nothing. */
const detailRows = (d: Drawn, subject: PanelsDetail | null, text: PanelText, lang: Lang): Row[] => {
  if (subject?.kind === 'stage') return stageRows(shownView(d), text, d.ctx)
  if (subject?.kind === 'document') return documentRows(shownView(d), subject, text)
  if (subject?.kind === 'help' && d.v.project !== undefined) return helpRows(d.v.project, text, lang)
  return []
}

/** One screen by its word (D-12): from the last read, switching nothing. */
const screenRows = (d: Drawn, word: ScreenWord, text: PanelText, lang: Lang): Row[] => {
  if (word === 'roadmap') return roadmapRows(d.v, text, d.ctx)
  if (word === 'help') return d.v.project === undefined ? [{ kind: 'text', key: 'not-read', text: text.footer.notRead }] : helpRows(d.v.project, text, lang)
  if (!isShownRead(d)) return [{ kind: 'text', key: 'no-change', text: text.status.noChange }]
  return word === 'change' ? changeRows(shownView(d), text, d.ctx) : stageRows(shownView(d), text, d.ctx)
}

/**
 * The text of `/devkit-panel status [<word> [<name>]]` and the tool, as plain lines from the last read; nothing runs. With no word the
 * screen the main pane shows; before any read, the one not-read line; outside a devkit project or with no scripts, its one line. With a
 * roadmap's name (`status roadmap <name>`) that roadmap is drawn in the place of the selected one, the pane's choice left as it is.
 */
async function statusText($: EngineInterface, text: PanelText, lang: Lang, word?: ScreenWord, name?: string): Promise<string> {
  const d = await drawnNow($)
  if (d.v.kind === 'report' && d.v.refreshedAt === undefined && !d.ctx.busy) return text.footer.notRead
  if (word === undefined || d.v.kind !== 'report') return rowsText(mainRows(d, text)).join('\n')
  const board = d.v.boards?.value
  if (name === undefined || board === undefined || board.roadmaps.length === 0) return rowsText(screenRows(d, word, text, lang)).join('\n')
  const names = board.roadmaps.map(r => r.name)
  if (!names.includes(name)) return text.status.noRoadmapCalled(name, names)
  return rowsText(screenRows({ ...d, ctx: { ...d.ctx, picked: name } }, word, text, lang)).join('\n')
}

/** `/devkit-panel [status [roadmap [<name>]|change|stage|help]]`: no word toggles the pane, `status` prints a screen, anything else the usage line. */
async function commandText($: EngineInterface, args: string, text: PanelText, lang: Lang): Promise<string> {
  const words = args.trim().split(/\s+/).filter(w => w !== '')
  if (words.length === 0) return text.command[await togglePane($, text, lang)]
  const word = words[1]
  const name = words[2]
  if (words[0] !== 'status' || words.length > 3 || (word !== undefined && !isScreenWord(word)) || (name !== undefined && word !== 'roadmap')) return text.status.usage
  return statusText($, text, lang, word, name)
}

export const register: Register = (on, options) => {
  const lang = langOf(options)
  const text = panelText(lang)

  // the registrations; nothing is read at session start (D-12)
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'devkit-panel',
      description: 'Toggle the devkit panel (status [roadmap [<name>]|change|stage|help]: print a screen as text)',
      argumentHint: '[status [roadmap [<name>]|change|stage|help]]',
    })
    await $.tool.register({
      name: 'status',
      description: 'The devkit panel the pane shows, as text, from its last read: the roadmap panel or the change panel. Read-only; runs nothing.',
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

  // `/devkit-panel` toggles the pane; `/devkit-panel status [<word>]` prints a screen of the last read and runs nothing. A hook that
  // fails hands the command on.
  on('command.run', { command: 'devkit-panel' }, async ($, e) => ({ text: await commandText($, e.args, text, lang) })).catch(($, e, next) =>
    next.called ? undefined : next(e),
  )

  // the model's view: the screen the pane shows, from the last read; nothing runs. A hook that fails names itself.
  // @ts-ignore TS2589 on the 2.1.321 types only (the matcher over every tool's input is too deep there); the 2.1.317 types accept it
  on('tool.call', { tool: 'mcp__devkit-panel__status' }, async $ => ({ result: await statusText($, text, lang) })).catch(($, e, next) =>
    next.called ? undefined : { deny: `${$.plugin.name}: status failed: ${next.error.message ?? next.error.kind}` },
  )

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Code, Markdown } = $.ui.resolve(e)
    return renderRows({ Box, Text, Button, Code, Markdown }, mainRows(await drawnNow($), text), press => pressed($, press, lang, text))
  })

  // the second pane (D-6): the stage detail of the change shown or the help panel; with no subject (closed) it holds nothing
  on('ui.render', { component: 'Pane', requestId: DETAIL }, async ($, e) => {
    const { Box, Text, Button, Code, Markdown } = $.ui.resolve(e)
    const [d, subject] = await Promise.all([drawnNow($), read($, detail)])
    return renderRows({ Box, Text, Button, Code, Markdown }, detailRows(d, subject, text, lang), press => pressed($, press, lang, text))
  })

  // the second pane closed by the person (Esc, its close mark): its subject goes, and the close is never refused. The back link's own
  // `$.ui.close` does not reach this hook; its press clears the subject itself (closeDetail)
  on('ui.close', { id: DETAIL }, async ($, e, next) => {
    await update($, detail, () => null)
    return next(e)
  })

  // the band (D-11): the engine's under a survey and outside a devkit project; else its line and the button that only opens the pane
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    if (!(await isDevkitRoot($, await $.session.root()))) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    return renderBand({ Box, Text, Button }, bandLine(await read($, view), text), text.band.open, () => void openPane($, text, lang))
  })
}
