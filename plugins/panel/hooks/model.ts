// The new pane's model (coordination-panels D-3, D-13): the parsers of what it reads, version 1 and tolerant of missing fields (the
// JSON board of `roadmap-loop.mjs status --board` and one change's state of `change-loop.mjs state --change <id>`, stage results included), the board's `outside` rows (the changes no roadmap lists), who acts, the stage count and marks, and the figures for the whole project. Pure.

import type { PanelsBoard, PanelsGroups, PanelsInProgress, PanelsRoadmap, PanelsRound, PanelsStageResult, PanelsState } from '../types'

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
    }),
  )
  return { isRead: true, value: { roadmaps, invalid: strings(read.value.invalid), outside: inProgressOf(read.value.outside) } }
}

/** `change-loop.mjs state --change <id>` (version 1): its one entry, `changes[0]`. */
export const parseState = (stdout: string): Parsed<StateEntry> => {
  const read = readObject(stdout)
  if (!read.isRead) return read
  const first = objects(read.value.changes)[0]
  if (first === undefined) return { isRead: false, why: 'no-change' }
  return { isRead: true, value: stateEntryOf(first) }
}

// ---------------------------------------------------------------- who acts, the stage count and the marks (D-13)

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

export type StageMark = 'done' | 'now' | 'todo'

/** One mark per stage: done before `stage`, now at it, todo after; none when the count cannot be read. */
export const stageMarks = (stages: readonly string[] | null, stage: string | null): StageMark[] => {
  const at = stageCount(stages, stage)
  if (stages === null || at === undefined) return []
  return stages.map((_, i): StageMark => (i < at ? 'done' : i === at ? 'now' : 'todo'))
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

export type BoardCounts = { delivered: number; working: number; forYou: number; inLine: number; afterAnother: number }

/** The five counts of the roadmap panel over every board, an id on two boards once: `working` is the in-progress ids not owed to the owner. */
export const boardCounts = (board: Board, states: Readonly<Record<string, StateEntry>>): BoardCounts => {
  const owed = owedIds(board, states)
  const idsOf = (pick: (r: Board['roadmaps'][number]) => readonly { id: string }[]): Set<string> => new Set(board.roadmaps.flatMap(r => pick(r).map(l => l.id)))
  const working = [...idsOf(r => r.groups.inProgress)].filter(id => !owed.has(id)).length
  return { delivered: archivedSum(board), working, forYou: owed.size, inLine: idsOf(r => r.groups.ready).size, afterAnother: idsOf(r => r.groups.waiting).size }
}

/**
 * The who-owes line's figures: `boardCounts`' forYou and working, plus each outside row (an id once, none already in a board's in-progress
 * or stuck group): an archived one adds nothing, one waiting for the owner adds to `you`, any other (running, never read, on another machine) to `agents`.
 */
export const owesCounts = (board: Board, states: Readonly<Record<string, StateEntry>>): { you: number; agents: number } => {
  const c = boardCounts(board, states)
  const onBoards = new Set(board.roadmaps.flatMap(r => [...r.groups.inProgress, ...r.groups.stuck].map(l => l.id)))
  let you = c.forYou
  let agents = c.working
  for (const id of new Set(board.outside.map(l => l.id))) {
    if (onBoards.has(id) || states[id]?.state === 'archived') continue
    if (whoActs(states[id]) === 'owner') you += 1
    else agents += 1
  }
  return { you, agents }
}

/** The first `n` ids, and how many more there are. */
export const archivedCut = (ids: readonly string[], n: number): { shown: string[]; more: number } => ({
  shown: ids.slice(0, n),
  more: Math.max(0, ids.length - n),
})

// ---------------------------------------------------------------- this machine's name (panels-board-extras)

/** The name `change-loop.mjs` gives a claim's machine: a letter or digit first, then letters, digits, dot, underscore and dash, 64 at most. */
const MACHINE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/

/**
 * This machine's name from the output of `hostname`, by the rule `thisMachine` of `change-loop.mjs` names a claim's machine by: the
 * first line, trimmed, up to its first dot, each run of outside characters one dash, cut at 64; none when the result is no name
 * (where the claim falls back to `machine`).
 */
export const machineOf = (stdout: string): string | undefined => {
  const name = (stdout.split('\n')[0] ?? '').trim().split('.')[0]?.replace(/[^A-Za-z0-9._-]+/g, '-').slice(0, 64) ?? ''
  return MACHINE_NAME.test(name) ? name : undefined
}

/** A stage title inside a line: its first letter lowered (D-11). */
export const inlineTitle = (title: string): string => title.charAt(0).toLowerCase() + title.slice(1)
