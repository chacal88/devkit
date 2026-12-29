// The roadmap panel (panel-readable-roadmap D-8, the approved `mock/roadmap.html`), element by element: the title with Refresh, the
// read's error and invalid files, the banner over every roadmap, one choice per roadmap, then the selected one's sentence, count, open
// lines by title and state, the lines listed apart and the delivered ones, the block of the changes no roadmap lists, the help press and
// the footer. A read that failed draws its error line above its last good answer (D-4). Every press carries its mark in its label. Pure:
// the view and the labels in, rows out.

import type { PanelsOpenLine, PanelsOutside, PanelsReadError, PanelsRoadmap, PanelsState, PanelsView } from '../types'
import { archivedCut, bannerFigures, choicesOf, selectedOf, stageCount, whoActs } from './model'
import type { Board, StateEntry } from './model'
import type { Press, Row, Tone } from './rows'
import type { PanelText } from './text'

/** What the builder needs besides the view: the pane's clock, whether a read is under way, the rows unfolded, the roadmap picked by a press and the session's change. */
export type RoadmapCtx = { now: number; busy: boolean; unfolded: Readonly<Record<string, boolean>>; picked?: string | null; session?: string | null }

/** How long after a read the next one is due (D-12), for a view that does not say. */
const TICK_MS = 5 * 60_000
const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
/** The archived ids an unfolded list shows. */
const ARCHIVED_SHOWN = 20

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

const space = (key: string, rows = 1): Row => ({ kind: 'space', key, rows })
/** A press's label with its mark: `⌄` when unfolded or selected. */
const marked = (label: string, isOpen: boolean): string => `${isOpen ? '⌄' : '›'} ${label}`
const unfoldPress = (key: string): Press => ({ key: `fold:${key}`, action: { kind: 'unfold', key } })
const under = (key: string, text: string): Row => ({ kind: 'caption', key, text, under: true })

/** The press that shows a change's panel (D-6): drawn only on the unfolded line of a change in progress on this clone with a state, and on the unfolded outside row of a change of this clone whose state the pane holds. */
export const changePress = (id: string): Press => ({ key: `change:${id}`, action: { kind: 'change', id } })

const openRow = (key: string, id: string, text: PanelText): Row => ({ kind: 'press', key, label: marked(text.roadmap.open, false), press: changePress(id), under: true })

/** A state's stage line: its stage title, with the phase when known, and the stages done of all; none for a state with no readable stage. */
const stageLine = (state: StateEntry, phases: number | null, text: PanelText): string | undefined => {
  const done = stageCount(state.stages, state.stage)
  if (done === undefined || state.stages === null || state.stageTitle === null) return undefined
  const phase = state.phase !== null && phases !== null ? `, ${text.roadmap.phase(state.phase, phases)}` : ''
  return text.roadmap.stageLine(`${state.stageTitle}${phase}`, done, state.stages.length)
}

/** What an open line says about itself: its words, their tint, its place in the drawing order, its in-progress row and, to draw, its state. */
type Said = { words: string; tone: Tone; order: number; progress?: PanelsRoadmap['groups']['inProgress'][number]; state?: PanelsState }

/** The words of an open line, first match wins (D-8, "State words of an open line"). `titleOf` names the line another one waits for. */
const saidOf = (r: PanelsRoadmap, id: string, states: Readonly<Record<string, StateEntry>>, titleOf: (id: string) => string, text: PanelText): Said => {
  const t = text.roadmap
  const progress = r.groups.inProgress.find(l => l.id === id)
  // a line of this clone takes the state the pane read; one on another machine only the state its machine answered
  const state = progress === undefined ? undefined : progress.machine === null ? states[id] : (progress.state ?? undefined)
  const of = (words: string, tone: Tone, order: number): Said => ({
    words,
    tone,
    order,
    ...(progress !== undefined ? { progress } : {}),
    ...(state !== undefined ? { state } : {}),
  })
  const kind = r.outsideLines.find(l => l.id === id)?.kind
  if (kind === 'previous') return of(t.previousState, 'quiet', 6)
  if (kind === 'archived-unticked') return of(t.untickedState, 'quiet', 6)
  if (progress !== undefined) {
    if (progress.machine !== null) return of(progress.machine === '' ? t.working : t.onMachine(progress.machine), 'running', 2)
    if (whoActs(state) === 'owner') return of(t.waitsYou, 'owner', 1)
    return of(state === undefined ? t.working : `${t.working} · ${t.thisMachine}`, 'running', 2)
  }
  const stuck = r.groups.stuck.find(l => l.id === id)
  if (stuck !== undefined) return of(t.stuckFor(stuck.reason), 'stuck', 3)
  if (r.groups.ready.some(l => l.id === id)) return of(t.isReady, 'quiet', 4)
  const waits = r.groups.waiting.find(l => l.id === id)
  if (waits !== undefined) return of(t.waitsFor(titleOf(waits.waitsFor)), 'quiet', 5)
  return of(t.archiving, 'quiet', 6)
}

/** A change's state error, right above its line or row. */
const errorRows = (v: PanelsView, id: string, key: string, text: PanelText): Row[] => {
  const error = v.errors.states[id]
  return error === undefined ? [] : [{ kind: 'caption', key: `${key}:error`, text: errorLine(text, error, id) }]
}

/** One open line: its press with its state under it and, unfolded, its description, stage, Open, own text and id. */
const lineRows = (key: string, line: PanelsOpenLine, said: Said, v: PanelsView, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const t = text.roadmap
  const isOpen = ctx.unfolded[key] === true
  const local = said.progress?.machine === null
  const rows: Row[] = local ? errorRows(v, line.id, key, text) : []
  rows.push({
    kind: 'press',
    key,
    label: marked(line.title ?? line.id, isOpen),
    press: unfoldPress(key),
    state: { text: said.words, tone: said.tone },
    ...(said.order === 1 ? { tint: true } : {}),
  })
  if (!isOpen) return rows
  if (line.description !== null) rows.push({ kind: 'text', key: `${key}:description`, text: line.description, under: true })
  const stage = said.state === undefined ? undefined : stageLine(said.state, said.progress?.phases ?? null, text)
  if (stage !== undefined) rows.push(under(`${key}:stage`, stage))
  if (local && said.state !== undefined) rows.push(openRow(`${key}:open`, line.id, text))
  if (line.text !== '') rows.push(under(`${key}:text-label`, t.fullText), under(`${key}:text`, line.text))
  rows.push(under(`${key}:id`, t.id(line.id)))
  return rows
}

/** A folded row and, unfolded, the rows under it. */
const foldRows = (key: string, label: string, ctx: RoadmapCtx, body: () => Row[]): Row[] => {
  const isOpen = ctx.unfolded[key] === true
  return [{ kind: 'press', key, label: marked(label, isOpen), press: unfoldPress(key) }, ...(isOpen ? body() : [])]
}

/** The selected roadmap's sections: its sentence, its count, its open lines, the lines listed apart and the delivered ones. */
const roadmapSections = (r: PanelsRoadmap, left: number, board: Board, v: PanelsView, states: Readonly<Record<string, StateEntry>>, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const t = text.roadmap
  const rows: Row[] = r.about === null ? [] : [{ kind: 'text', key: 'about', text: r.about }]
  const count = r.total === 0 ? t.noLine : left === 0 ? t.allDone(r.total) : t.leftOf(left, r.total)
  rows.push({ kind: 'heading', key: 'count', text: count, right: t.file(r.file.slice(r.file.lastIndexOf('/') + 1)) })
  if (left === 0 && r.total > 0) rows.push({ kind: 'caption', key: 'nothing', text: t.nothingOpen })

  const titleOf = (id: string): string => board.roadmaps.flatMap(b => b.openLines).find(l => l.id === id)?.title ?? id
  const lines = r.openLines.map(line => ({ line, said: saidOf(r, line.id, states, titleOf, text) })).sort((a, b) => a.said.order - b.said.order)
  for (const { line, said } of lines) rows.push(...lineRows(`line:${r.name}:${line.id}`, line, said, v, text, ctx))

  const idsOf = (kind: string): string[] => r.outsideLines.filter(l => l.kind === kind).map(l => l.id)
  for (const [kind, words] of [['ticked', t.ticked], ['archived-unticked', t.unticked], ['previous', t.previous]] as const) {
    const ids = idsOf(kind)
    const key = `${kind}:${r.name}`
    if (ids.length > 0) rows.push(...foldRows(key, words.label(ids.length), ctx, () => [under(`${key}:note`, words.note), ...ids.map(id => under(`${key}:${id}`, id))]))
  }

  // delivered: the archived ids whose line is ticked, and the lines ticked with no archive
  const unticked = new Set(idsOf('archived-unticked'))
  const archived = r.groups.archived.filter(id => !unticked.has(id))
  const ticked = idsOf('ticked').length
  const delivered = archived.length + ticked
  const key = `archived:${r.name}`
  if (delivered > 0)
    rows.push(
      ...foldRows(key, t.seeDelivered(delivered), ctx, () => {
        const cut = archivedCut(archived, ARCHIVED_SHOWN)
        return [
          ...(archived.length > 0 ? [under(`${key}:header`, t.withArchived(archived.length))] : []),
          ...cut.shown.map(id => under(`${key}:${id}`, id)),
          ...(cut.more > 0 ? [under(`${key}:more`, t.more(cut.more))] : []),
          ...(ticked > 0 ? [under(`${key}:others`, t.others(ticked))] : []),
        ]
      }),
    )
  return rows
}

/** A branch's last commit day (`YYYY-MM-DD`) in the pane's words, with its year when that is not the year of the pane's clock. */
const dayLabel = (day: string | null, now: number, text: PanelText): string | undefined => {
  const [, year, month, date] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day ?? '') ?? []
  if (year === undefined) return undefined
  return text.roadmap.day(Number(date), Number(month), Number(year) === new Date(now).getFullYear() ? undefined : Number(year))
}

/**
 * One row no roadmap lists. With a machine or a day it is a branch that is not merged, with no press (nothing of it is checked out
 * here). With neither, a state (the board's or the pane's own) tells a change of this clone, a press that unfolds its stage, id and
 * Open; with no state either, nothing says where it is, so it is a plain line in progress, with no press (D-8).
 */
const outsideRow = (row: PanelsOutside, v: PanelsView, states: Readonly<Record<string, StateEntry>>, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const t = text.roadmap
  const key = `outside:${row.id}`
  if (row.machine !== null || row.lastCommit !== null) {
    const day = dayLabel(row.lastCommit, ctx.now, text)
    const sub = [t.unmerged, ...(row.machine ? [row.machine] : []), ...(day === undefined ? [] : [t.idleSince(day)])].join(' · ')
    return [{ kind: 'line', key, text: row.id, sub, tone: 'quiet' }]
  }
  const state = states[row.id]
  if (row.state === null && state === undefined) return [...errorRows(v, row.id, key, text), { kind: 'line', key, text: row.id, sub: t.working, tone: 'running' }]
  const said: { text: string; tone: Tone } =
    state?.state === 'archived'
      ? { text: t.archivedState, tone: 'quiet' }
      : whoActs(state) === 'owner'
        ? { text: t.waitsYou, tone: 'owner' }
        : { text: state === undefined ? t.working : `${t.working} · ${t.thisMachine}`, tone: 'running' }
  const isOpen = ctx.unfolded[key] === true
  const rows: Row[] = [...errorRows(v, row.id, key, text), { kind: 'press', key, label: marked(row.id, isOpen), press: unfoldPress(key), state: said, ...(said.tone === 'owner' ? { tint: true } : {}) }]
  if (!isOpen) return rows
  const stage = state === undefined ? undefined : stageLine(state, row.phases, text)
  if (stage !== undefined) rows.push(under(`${key}:stage`, stage))
  rows.push(under(`${key}:id`, t.id(row.id)))
  if (state !== undefined) rows.push(openRow(`${key}:open`, row.id, text))
  return rows
}

/** The block of the unfinished changes no roadmap lists: its heading with the count, its note, then its rows. None when there is none. */
const outsideRows = (board: Board, v: PanelsView, states: Readonly<Record<string, StateEntry>>, text: PanelText, ctx: RoadmapCtx): Row[] => {
  if (board.outside.length === 0) return []
  return [
    space('outside', 2),
    { kind: 'heading', key: 'outside:heading', text: text.roadmap.outside, right: `${board.outside.length}` },
    { kind: 'caption', key: 'outside:note', text: text.roadmap.outsideNote },
    ...board.outside.flatMap(row => outsideRow(row, v, states, text, ctx)),
  ]
}

/** The banner and the choices with the selected roadmap's sections; a board with no count of what is left asks for a newer devkit-openspec. */
const boardRows = (board: Board, v: PanelsView, states: Readonly<Record<string, StateEntry>>, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const selected = selectedOf(board, ctx.picked ?? null, ctx.session ?? null)
  if (selected === undefined) return []
  const { waiting, working } = bannerFigures(board, states)
  const warn = waiting > 0 ? { warn: true } : {}
  const rows: Row[] = [
    space('banner:before'),
    { kind: 'box', key: 'banner', ...warn, rows: [{ kind: 'text', key: 'banner:text', text: text.roadmap.banner(waiting, working), ...warn }] },
    space('banner:after'),
  ]
  if (selected.left === null) return [...rows, { kind: 'text', key: 'no-board', text: text.noBoard }]
  const choices = choicesOf(board).map(r => {
    const isSelected = r.name === selected.name
    return {
      label: marked(`${r.title ?? r.name} ${r.left ?? 0}`, isSelected),
      press: { key: `pick:${r.name}`, action: { kind: 'pick', name: r.name } } satisfies Press,
      selected: isSelected,
    }
  })
  rows.push({ kind: 'choices', key: 'choices', choices }, space('choices:after'))
  return [...rows, ...roadmapSections(selected, selected.left, board, v, states, text, ctx)]
}

/** The roadmap panel's rows. */
export const roadmapRows = (v: PanelsView, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const rows: Row[] = [{ kind: 'title', key: 'title', text: text.roadmap.title, button: { label: text.refresh, press: { key: 'refresh', action: { kind: 'refresh' } } } }]
  if (v.errors.board !== undefined) rows.push({ kind: 'text', key: 'error:board', text: errorLine(text, v.errors.board) })
  const board = v.boards?.value
  if (board !== undefined) {
    for (const file of board.invalid) rows.push({ kind: 'caption', key: `invalid:${file}`, text: text.roadmap.invalid(file) })
    if (board.roadmaps.length === 0) rows.push({ kind: 'text', key: 'no-roadmap', text: text.noRoadmap })
    const states = statesOf(v)
    rows.push(...boardRows(board, v, states, text, ctx), ...outsideRows(board, v, states, text, ctx))
    rows.push(space('help:before', 2), { kind: 'press', key: 'help', label: text.helpLink.label, press: { key: 'help', action: { kind: 'help' } }, right: text.helpLink.hint })
  }
  rows.push(space('footer:before'), { kind: 'foot', key: 'footer', text: footerLine(v, text, ctx.now, ctx.busy) })
  return rows
}
