// The roadmap panel (coordination-panels D-7, `mock/Manager.dc.html`), element by element: the title with Refresh, one board per
// roadmap of the read (`default` first, each next one under a two-row space and the caption `Roadmap`), the Now box once in the first
// board with the figures of every board (D-13), each board's rounds strip and its groups, the block of the changes no roadmap lists
// after the last board (drawn as In-progress lines, absent when empty), the who-owes line, the help link and the
// footer. A read that failed draws its error line above its last good answer (D-4). Pure: the view and the labels in, rows out.

import type { PanelsReadError, PanelsRoadmap, PanelsRound, PanelsView } from '../types'
import { MOCK } from './look'
import { actingCount, archivedCut, boardCounts, inlineTitle, inProgressSum, owesCounts, stageCount, stageMarks, whoActs } from './model'
import type { Board, StateEntry } from './model'
import type { Glyph, Press, Row } from './rows'
import type { PanelText } from './text'

/** What the builder needs besides the view: the pane's clock, whether a read is under way, and the lists unfolded. */
export type RoadmapCtx = { now: number; busy: boolean; unfolded: Readonly<Record<string, boolean>>; machine?: string }

/** How long after a read the next one is due (D-12), for a view that does not say. */
const TICK_MS = 5 * 60_000
const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
/** The archived ids an unfolded list shows (D-7 #17). */
const ARCHIVED_SHOWN = 20
/** The glyph of a line in progress: green when Claude acts, the accent when the owner does, grey when its state was never read. */
const IN_PROGRESS = '◐'
const PENDING = '○'
const DONE = '✓'

/** A read's error line: the board's, or with `id` that change's state read's (D-4). */
export const errorLine = (text: PanelText, error: PanelsReadError, id?: string): string => {
  if (error.kind === 'timeout') return id === undefined ? text.timeout.board(error.seconds) : text.timeout.state(id, error.seconds)
  if (error.kind === 'failed') return id === undefined ? text.failed.board(error.line) : text.failed.state(id, error.line)
  return error.kind === 'newer' ? text.newer : text.noBoard
}

/** The footer from the pane's own clock, in whole minutes (D-12): under way, paused, not read yet, or updated and next. */
export const footerLine = (v: PanelsView, text: PanelText, now: number, busy: boolean): string => {
  if (busy) return text.footer.reading
  if (v.pausedUntil !== undefined && now < v.pausedUntil) return text.footer.paused(Math.ceil((v.pausedUntil - now) / MINUTE_MS))
  if (v.refreshedAt === undefined) return text.footer.notRead
  const next = v.nextAt ?? v.refreshedAt + TICK_MS
  return text.footer.updated(Math.floor((now - v.refreshedAt) / MINUTE_MS), Math.max(0, Math.ceil((next - now) / MINUTE_MS)))
}

/** How long a state has lasted (change-state-time D-7): none for no or an unreadable `since`; `agora`/`now` under a minute, then whole minutes, hours, days. */
export const sinceLabel = (since: string | null, now: number, text: PanelText): string | undefined => {
  if (since === null) return undefined
  const began = Date.parse(since)
  if (Number.isNaN(began)) return undefined
  const elapsed = now - began
  if (elapsed < MINUTE_MS) return text.since.now
  if (elapsed < HOUR_MS) return text.since.minutes(Math.floor(elapsed / MINUTE_MS))
  if (elapsed < DAY_MS) return text.since.hours(Math.floor(elapsed / HOUR_MS))
  return text.since.days(Math.floor(elapsed / DAY_MS))
}

/** The states of the view by id, without the time each was read. */
export const statesOf = (v: PanelsView): Record<string, StateEntry> =>
  Object.fromEntries(Object.entries(v.states ?? {}).map(([id, kept]) => [id, kept.value]))

/** The first change waiting for the owner (D-13): the boards in drawn order, inside one its in-progress lines before its stuck lines. */
const firstWaiting = (board: Board, states: Readonly<Record<string, StateEntry>>): { id: string; reason: string } | undefined => {
  for (const r of board.roadmaps) {
    for (const l of r.groups.inProgress) {
      const state = states[l.id]
      if (state !== undefined && whoActs(state) === 'owner') return { id: l.id, reason: state.reason.text }
    }
    const stuck = r.groups.stuck[0]
    if (stuck !== undefined) return { id: stuck.id, reason: stuck.reason }
  }
  return undefined
}

/** The Now box (D-7 #6 to #8): who acts, what waits for the owner, and the changes in progress, over every board. */
const nowBox = (board: Board, states: Readonly<Record<string, StateEntry>>, text: PanelText): Row => {
  const waiting = actingCount(board, states)
  const first = firstWaiting(board, states)
  const who = waiting > 0 ? 'owner' : 'claude'
  const headline = waiting === 0 || first === undefined ? text.now.nothingWaits : waiting === 1 ? text.now.oneWaits(first.id) : text.now.manyWait(waiting)
  // one waiting: the headline names it and the text is its reason; several: the text names the first with its reason
  const body = waiting === 0 || first === undefined ? text.now.goesOn(inProgressSum(board)) : waiting === 1 ? first.reason : `${first.id}: ${first.reason}`
  return {
    kind: 'box',
    key: 'now',
    rows: [
      { kind: 'heading', key: 'now:caption', text: text.now.caption, pill: { text: text.now.who[who], who } },
      { kind: 'text', key: 'now:headline', text: headline, strong: true },
      { kind: 'text', key: 'now:text', text: body },
      { kind: 'caption', key: 'now:foot', text: text.now.foot },
    ],
  }
}

/** An open round's wagon glyph (D-7 #9): some of its lines archived, or none. */
const roundGlyph = (r: PanelsRound): string => (r.delivered > 0 ? IN_PROGRESS : PENDING)

const space = (key: string, rows = 1): Row => ({ kind: 'space', key, rows })
const pending = (char: string): Glyph => ({ char, color: MOCK.pending })

/** The press of a line of this clone under In progress: that change's panel (D-6). A line on another machine has none, whatever its state says (change-state-other-machine D-4). */
export const changePress = (id: string): Press => ({ key: `change:${id}`, action: { kind: 'change', id } })

/** The Open press of a card of this clone: the same panel its id's press shows (the pane has no way to switch sessions). */
export const openPress = (id: string): Press => ({ key: `open:${id}`, action: { kind: 'change', id } })

type InProgressLine = PanelsRoadmap['groups']['inProgress'][number]
type LineRow = Extract<Row, { kind: 'line' }>
/** What a state gives a line (D-4): the glyph and tint that follow who acts, the stage count, the stage with its phase and who acts, the time and the dots. */
type StateLine = Required<Pick<LineRow, 'glyph' | 'sub'>> & Partial<Pick<LineRow, 'right' | 'time' | 'marks' | 'tint'>>

/** The fields a line takes from a state, the same for a line of this clone and for one open on another machine whose machine answered with its state (change-state-other-machine D-4). */
const stateLine = (state: StateEntry, line: InProgressLine, text: PanelText, ctx: RoadmapCtx): StateLine => {
  const who = whoActs(state) ?? 'claude'
  const done = stageCount(state.stages, state.stage)
  const phase = state.phase !== null && line.phases !== null ? `, ${text.roadmap.phase(state.phase, line.phases)}` : ''
  const stage = state.stageTitle === null ? '' : `${inlineTitle(state.stageTitle)}${phase} · `
  const marks = stageMarks(state.stages, state.stage)
  const since = sinceLabel(state.since, ctx.now, text)
  return {
    glyph: { char: IN_PROGRESS, color: who === 'owner' ? MOCK.accent : MOCK.done },
    ...(done !== undefined && state.stages !== null ? { right: text.roadmap.stages(done, state.stages.length) } : {}),
    sub: `${stage}${text.now.who[who]}`,
    ...(since !== undefined ? { time: { text: since, who } } : {}),
    ...(marks.length > 0 ? { marks } : {}),
    ...(who === 'owner' ? { tint: true } : {}),
  }
}

/**
 * One line under In progress (D-7 #11 to #13), its state's error line above it; a line of this clone presses to its change's panel and carries its machine row.
 * A line open on another machine says so and, when its row carries the state that machine answered, draws it after the words (`open on avell · implementation · Claude acts`)
 * from the row's own state only, never the pane's `states`; it has no press, no machine row and no error line (change-state-other-machine D-4).
 */
const inProgressRows = (
  p: string,
  line: InProgressLine,
  v: PanelsView,
  states: Readonly<Record<string, StateEntry>>,
  text: PanelText,
  ctx: RoadmapCtx,
): Row[] => {
  const key = `${p}:line:${line.id}`
  if (line.machine !== null) {
    const where = line.machine === '' ? text.roadmap.anotherMachine : text.roadmap.otherMachine(line.machine)
    if (line.state === null) return [{ kind: 'line', key, glyph: { char: IN_PROGRESS, color: MOCK.done }, text: line.id, strong: true, sub: where }]
    const fields = stateLine(line.state, line, text, ctx)
    return [{ kind: 'line', key, text: line.id, strong: true, ...fields, sub: `${where} · ${fields.sub}` }]
  }
  const error = v.errors.states[line.id]
  const rows: Row[] = error === undefined ? [] : [{ kind: 'caption', key: `${key}:error`, text: errorLine(text, error, line.id) }]
  const state = states[line.id]
  const press = changePress(line.id)
  const machine = { text: ctx.machine ?? text.roadmap.thisMachine, open: { label: text.roadmap.open, press: openPress(line.id) } }
  // a line whose state was never read: no dots, no stage count, no who-acts text (D-13)
  if (state === undefined) return [...rows, { kind: 'line', key, glyph: pending(IN_PROGRESS), text: line.id, strong: true, press, machine }]
  rows.push({ kind: 'line', key, text: line.id, strong: true, ...stateLine(state, line, text, ctx), press, machine })
  return rows
}

/** One board (D-7 #2 to #17): its header, the Now box when it is the first, its strip and its five groups. */
const boardRows = (r: PanelsRoadmap, i: number, board: Board, v: PanelsView, states: Readonly<Record<string, StateEntry>>, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const t = text.roadmap
  const p = `board:${r.name}`
  const rows: Row[] =
    i === 0 ? [{ kind: 'caption', key: `${p}:caption`, text: t.caption }] : [space(`${p}:before`, 2), { kind: 'caption', key: `${p}:caption`, text: t.nextCaption }]
  rows.push(
    { kind: 'text', key: `${p}:name`, text: r.name, strong: true, size: 'heading' },
    { kind: 'text', key: `${p}:count`, text: t.count(r.archived, r.total) },
    { kind: 'caption', key: `${p}:places`, text: r.places === null ? t.noRun : t.places(r.places) },
  )
  if (i === 0) {
    const c = boardCounts(board, states)
    rows.push(nowBox(board, states, text), { kind: 'text', key: 'counts', text: t.counts(c.delivered, c.working, c.forYou, c.inLine, c.afterAnother) }, space(`${p}:after-now`))
  }
  // the strip (D-7 #9): a round with no line is a note and is dropped; the heading counts the complete rounds of those left, and a
  // wagon is drawn for each open one in file order, or one line when none is open; no round left draws neither heading nor strip
  const withLines = r.rounds.filter(round => round.total > 0)
  const open = withLines.filter(round => round.delivered < round.total)
  if (withLines.length > 0) {
    rows.push({ kind: 'heading', key: `${p}:rounds`, text: t.rounds, right: t.roundsComplete(withLines.length - open.length, withLines.length) })
    if (open.length === 0) rows.push({ kind: 'caption', key: `${p}:rounds:complete`, text: t.allComplete })
    else rows.push({ kind: 'wagons', key: `${p}:wagons`, chips: open.map(round => `${roundGlyph(round)} ${round.label} ${round.delivered}/${round.total}`) })
  }

  const g = r.groups
  const n = g.inProgress.length
  rows.push(space(`${p}:in-progress`), { kind: 'heading', key: `${p}:in-progress:heading`, text: t.inProgress, right: r.places === null ? `${n}` : t.ofPlaces(n, r.places) })
  for (const line of g.inProgress) rows.push(...inProgressRows(p, line, v, states, text, ctx))

  rows.push(space(`${p}:ready`), { kind: 'heading', key: `${p}:ready:heading`, text: t.ready, right: `${g.ready.length}` })
  g.ready.forEach((l, j) => rows.push({ kind: 'line', key: `${p}:ready:${l.id}`, glyph: pending(PENDING), text: l.id, ...(j === 0 ? { right: t.nextInLine } : {}) }))

  rows.push(space(`${p}:waiting`), { kind: 'heading', key: `${p}:waiting:heading`, text: t.waiting, right: `${g.waiting.length}` })
  for (const l of g.waiting) rows.push({ kind: 'line', key: `${p}:waiting:${l.id}`, glyph: pending(PENDING), text: l.id, sub: t.after(l.waitsFor) })

  rows.push(space(`${p}:stuck`), { kind: 'heading', key: `${p}:stuck:heading`, text: t.stuck, right: `${g.stuck.length}` })
  if (g.stuck.length === 0) rows.push({ kind: 'caption', key: `${p}:stuck:none`, text: t.noneStuck })
  // a stuck line waits for the owner whatever its state (D-13): its glyph has the accent
  for (const l of g.stuck) rows.push({ kind: 'line', key: `${p}:stuck:${l.id}`, glyph: { char: IN_PROGRESS, color: MOCK.accent }, text: l.id, sub: l.reason })

  const fold = `archived:${r.name}`
  rows.push(space(`${p}:archived`), { kind: 'heading', key: `${p}:archived:heading`, text: t.archived, right: `${r.archived}`, dim: true, press: { key: `fold:${fold}`, action: { kind: 'unfold', key: fold } } })
  if (ctx.unfolded[fold] === true) {
    const cut = archivedCut(g.archived, ARCHIVED_SHOWN)
    for (const id of cut.shown) rows.push({ kind: 'line', key: `${p}:archived:${id}`, glyph: { char: DONE, color: MOCK.done }, text: id })
    if (cut.more > 0) rows.push({ kind: 'caption', key: `${p}:archived:more`, text: t.more(cut.more) })
  }
  return rows
}

/** The block of the unfinished changes no roadmap lists (board-change-outside-roadmaps): its heading with the count, its note, then each row drawn as an In-progress line under its own key. None when `board.outside` is empty. */
const outsideRows = (board: Board, v: PanelsView, states: Readonly<Record<string, StateEntry>>, text: PanelText, ctx: RoadmapCtx): Row[] => {
  if (board.outside.length === 0) return []
  const rows: Row[] = [
    space('outside', 2),
    { kind: 'heading', key: 'outside:heading', text: text.roadmap.outside, right: `${board.outside.length}` },
    { kind: 'caption', key: 'outside:note', text: text.roadmap.outsideNote },
  ]
  for (const row of board.outside) rows.push(...inProgressRows('outside', row, v, states, text, ctx))
  return rows
}

/** The roadmap panel's rows (D-7). */
export const roadmapRows = (v: PanelsView, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const rows: Row[] = [{ kind: 'title', key: 'title', text: text.roadmap.title, button: { label: text.refresh, press: { key: 'refresh', action: { kind: 'refresh' } } } }]
  if (v.errors.board !== undefined) rows.push({ kind: 'text', key: 'error:board', text: errorLine(text, v.errors.board) })
  const board = v.boards?.value
  if (board !== undefined) {
    for (const file of board.invalid) rows.push({ kind: 'caption', key: `invalid:${file}`, text: text.roadmap.invalid(file) })
    if (board.roadmaps.length === 0) rows.push({ kind: 'text', key: 'no-roadmap', text: text.noRoadmap })
    const states = statesOf(v)
    board.roadmaps.forEach((r, i) => rows.push(...boardRows(r, i, board, v, states, text, ctx)))
    rows.push(...outsideRows(board, v, states, text, ctx))
    if (board.roadmaps.length > 0) {
      const owes = owesCounts(board, states)
      rows.push(space('owes'), { kind: 'text', key: 'owes', text: text.roadmap.owes(owes.you, owes.agents) })
    }
    rows.push(space('help', 2), { kind: 'heading', key: 'help', text: text.helpLink.label, right: text.helpLink.hint, dim: true, press: { key: 'help', action: { kind: 'help' } } })
  }
  rows.push(space('footer'), { kind: 'foot', key: 'footer', text: footerLine(v, text, ctx.now, ctx.busy) })
  return rows
}
