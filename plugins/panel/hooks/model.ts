// The new pane's model (coordination-panels D-3, D-13): the parsers of what it reads, version 1 and tolerant of missing fields (the
// JSON board of `roadmap-loop.mjs status --board` and one change's state of `change-loop.mjs state --change <id>`, stage results included), the board's `outside` rows (the changes no roadmap lists), who acts, the stage count, and the figures for the whole project. Pure.

import type { PanelsBoard, PanelsGroups, PanelsInProgress, PanelsOpenLine, PanelsOutsideLine, PanelsRoadmap, PanelsRound, PanelsStageResult, PanelsState } from '../types'

/** The JSON version this panel reads of the board and the state; a higher one is not drawn (D-4). */
export const READ_VERSION = 1

export type BoardRoadmap = PanelsRoadmap
export type Board = PanelsBoard
export type StateEntry = PanelsState

/** A parsed answer, or why it could not be read: not a JSON object, a version above the one this panel reads, or a state answer naming no change. */
export type Parsed<T> = { isRead: true; value: T } | { isRead: false; why: 'not-json' | 'newer' | 'no-change' }

type Json = Record<string, unknown>

const asObject = (value: unknown): Json | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : undefined
const str = (value: unknown): string => (typeof value === 'string' ? value : '')
const strOrNull = (value: unknown): string | null => (typeof value === 'string' ? value : null)
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const num = (value: unknown): number => (isNumber(value) ? value : 0)
const numOrNull = (value: unknown): number | null => (isNumber(value) ? value : null)
const objects = (value: unknown): Json[] => (Array.isArray(value) ? value.map(asObject).filter((v): v is Json => v !== undefined) : [])
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [])
/** The items of a list that carry an id. */
const withId = (value: unknown): Json[] => objects(value).filter(l => str(l.id) !== '')

/** The JSON object of a run's stdout with a version this panel reads, or why not. */
const readObject = (stdout: string): { isRead: true; value: Json } | { isRead: false; why: 'not-json' | 'newer' } => {
  let value: Json | undefined
  try {
    value = asObject(JSON.parse(stdout))
  } catch {
    value = undefined
  }
  if (value === undefined) return { isRead: false, why: 'not-json' }
  if (num(value.version) > READ_VERSION) return { isRead: false, why: 'newer' }
  return { isRead: true, value }
}

/** One stage's result as the state command prints it, each missing or ill-typed field its default. */
const stageResultOf = (s: Json): PanelsStageResult => ({
  id: str(s.id),
  title: str(s.title),
  file: strOrNull(s.file),
  state: str(s.state),
  result: strOrNull(s.result),
  attempt: numOrNull(s.attempt),
  role: str(s.role),
  skills: strings(s.skills),
  reasonCode: str(s.reasonCode),
  reason: str(s.reason),
})

/** One change's state entry, the same fields for a `state --change` answer and a board row (D-22), each missing one its default. */
const stateEntryOf = (o: Json): StateEntry => {
  const reason = asObject(o.reason)
  return {
    change: str(o.change),
    state: str(o.state),
    reason: { code: str(reason?.code), text: str(reason?.text) },
    stage: strOrNull(o.stage),
    stageTitle: strOrNull(o.stageTitle),
    phase: numOrNull(o.phase),
    title: strOrNull(o.title),
    since: strOrNull(o.since),
    script: strOrNull(o.script),
    root: strOrNull(o.root),
    branch: strOrNull(o.branch),
    stages: Array.isArray(o.stages) ? strings(o.stages) : null,
    stageResults: Array.isArray(o.stageResults) ? objects(o.stageResults).map(stageResultOf) : null,
  }
}

/** A roadmap's in-progress lines that carry an id; `machine` is null unless the line names one; `state` is the row's state entry, null when it carries none or no object (D-22). */
const inProgressOf = (lines: unknown): PanelsInProgress[] =>
  withId(lines).map(l => {
    const state = asObject(l.state)
    return { id: str(l.id), machine: strOrNull(l.machine), phases: numOrNull(l.phases), state: state === undefined ? null : stateEntryOf(state) }
  })

const groupsOf = (value: unknown): PanelsGroups => {
  const g = asObject(value)
  return {
    inProgress: inProgressOf(g?.inProgress),
    ready: withId(g?.ready).map(l => ({ id: str(l.id) })),
    waiting: withId(g?.waiting).map(l => ({ id: str(l.id), waitsFor: str(l.waitsFor) })),
    stuck: withId(g?.stuck).map(l => ({ id: str(l.id), reason: str(l.reason) })),
    archived: strings(g?.archived),
  }
}

const openLineOf = (l: Json): PanelsOpenLine => ({ id: str(l.id), title: str(l.title) || null, description: str(l.description) || null, text: str(l.text) })
const outsideLineOf = (l: Json): PanelsOutsideLine => ({ id: str(l.id), kind: str(l.kind), text: str(l.text) })

const roundOf = (r: Json): PanelsRound => ({ label: str(r.label), title: str(r.title), delivered: num(r.delivered), total: num(r.total) })

/** `roadmap-loop.mjs status --board` (version 1). */
export const parseBoard = (stdout: string): Parsed<Board> => {
  const read = readObject(stdout)
  if (!read.isRead) return read
  const roadmaps = objects(read.value.roadmaps).map(
    (r): BoardRoadmap => ({
      name: str(r.name),
      file: str(r.file),
      archived: num(r.archived),
      total: num(r.total),
      places: numOrNull(r.places),
      rounds: objects(r.rounds).map(roundOf),
      groups: groupsOf(r.groups),
      left: numOrNull(r.left),
      title: str(r.title) || null,
      about: str(r.about) || null,
      openLines: withId(r.openLines).map(openLineOf),
      outsideLines: withId(r.outsideLines).map(outsideLineOf),
    }),
  )
  // the day of a row's branch is matched by id to the row `inProgressOf` read
  const days = new Map(withId(read.value.outside).map(l => [str(l.id), strOrNull(l.lastCommit)]))
  const outside = inProgressOf(read.value.outside).map(row => ({ ...row, lastCommit: days.get(row.id) ?? null }))
  return { isRead: true, value: { roadmaps, invalid: strings(read.value.invalid), outside } }
}

/** `change-loop.mjs state --change <id>` (version 1): its one entry, `changes[0]`. */
export const parseState = (stdout: string): Parsed<StateEntry> => {
  const read = readObject(stdout)
  if (!read.isRead) return read
  const first = objects(read.value.changes)[0]
  if (first === undefined) return { isRead: false, why: 'no-change' }
  return { isRead: true, value: stateEntryOf(first) }
}

// ---------------------------------------------------------------- who acts and the stage count (D-13)

/** The states that wait for the owner; every other one is Claude's. */
const OWNER_STATES: readonly string[] = ['waiting-for-owner', 'blocked']

/** Who acts on a change by its state; no state entry gives no who-acts text. */
export const whoActs = (entry: StateEntry | undefined): 'owner' | 'claude' | undefined =>
  entry === undefined ? undefined : OWNER_STATES.includes(entry.state) ? 'owner' : 'claude'

/** The stages done before `stage`: its index in `stages`; undefined with no stages or a stage the list does not hold. */
export const stageCount = (stages: readonly string[] | null, stage: string | null): number | undefined => {
  if (stages === null || stage === null) return undefined
  const at = stages.indexOf(stage)
  return at < 0 ? undefined : at
}

// ---------------------------------------------------------------- the figures for the whole project (D-13: every board, an id once)

/** The ids waiting for the owner: every in-progress id whose state says so and every stuck id, each once; a line never read counts for nobody. */
export const owedIds = (board: Board, states: Readonly<Record<string, StateEntry>>): Set<string> => {
  const owed = new Set<string>()
  for (const r of board.roadmaps) {
    for (const l of r.groups.inProgress) if (whoActs(states[l.id]) === 'owner') owed.add(l.id)
    for (const l of r.groups.stuck) owed.add(l.id)
  }
  return owed
}

/** The changes waiting for the owner over every board, each id once. */
export const actingCount = (board: Board, states: Readonly<Record<string, StateEntry>>): number => owedIds(board, states).size

/** The changes in progress over every board, an id on two boards once. */
export const inProgressSum = (board: Board): number => new Set(board.roadmaps.flatMap(r => r.groups.inProgress.map(l => l.id))).size
/** The archived lines over every board: the sum of each board's count. */
export const archivedSum = (board: Board): number => board.roadmaps.reduce((sum, r) => sum + r.archived, 0)
/** The lines over every board: the sum of each board's total. */
export const totalSum = (board: Board): number => board.roadmaps.reduce((sum, r) => sum + r.total, 0)

/** The banner's figures (panel-readable-roadmap D-9): the changes waiting for the owner, and every other one in progress, each id once. */
export const bannerFigures = (board: Board, states: Readonly<Record<string, StateEntry>>): { waiting: number; working: number } => {
  const owed = owedIds(board, states)
  const progress = new Set(board.roadmaps.flatMap(r => r.groups.inProgress.map(l => l.id)))
  return { waiting: owed.size, working: [...progress].filter(id => !owed.has(id)).length }
}

// ---------------------------------------------------------------- the choices and the selected roadmap (panel-readable-roadmap D-7)

/** The roadmaps as the choices draw them: more open lines first, ties in the board's order. */
export const choicesOf = (board: Board): BoardRoadmap[] => [...board.roadmaps].sort((a, b) => (b.left ?? 0) - (a.left ?? 0))

/** Whether a roadmap lists the change `id`: among its groups, its open lines or its outside lines. */
const listsChange = (r: BoardRoadmap, id: string): boolean => {
  const g = r.groups
  return g.archived.includes(id) || [g.inProgress, g.ready, g.waiting, g.stuck, r.openLines, r.outsideLines].some(rows => rows.some(l => l.id === id))
}

/** The roadmap drawn: the picked one, else the session change's, else the first choice with an open line, else `default`, else the first choice. */
export const selectedOf = (board: Board, picked: string | null, session: string | null): BoardRoadmap | undefined => {
  const choices = choicesOf(board)
  return (
    board.roadmaps.find(r => r.name === picked) ??
    (session === null ? undefined : board.roadmaps.find(r => listsChange(r, session))) ??
    choices.find(r => (r.left ?? 0) > 0) ??
    choices.find(r => r.name === 'default') ??
    choices[0]
  )
}

/** The first `n` ids, and how many more there are. */
export const archivedCut = (ids: readonly string[], n: number): { shown: string[]; more: number } => ({
  shown: ids.slice(0, n),
  more: Math.max(0, ids.length - n),
})

/** A stage title inside a line: its first letter lowered (D-11). */
export const inlineTitle = (title: string): string => title.charAt(0).toLowerCase() + title.slice(1)
