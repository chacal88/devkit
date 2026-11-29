// The parsers of what the pane reads (coordination-panels D-3): the JSON board of `roadmap-loop.mjs status --board` and one change's
// state of `change-loop.mjs state --change <id>`, version 1, tolerant of missing fields. Pure.

import type { PanelsBoard, PanelsInProgress, PanelsRoadmap, PanelsState } from '../types'

/** The JSON version this panel reads of the board and of the state; a higher one is not drawn (D-4). */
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
const num = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0)
const objects = (value: unknown): Json[] => (Array.isArray(value) ? value.map(asObject).filter((v): v is Json => v !== undefined) : [])
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [])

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

/** A roadmap's in-progress lines that carry an id; `machine` is null unless the line names one. */
const inProgressOf = (groups: unknown): PanelsInProgress[] =>
  objects(asObject(groups)?.inProgress)
    .filter(l => str(l.id) !== '')
    .map(l => ({ id: str(l.id), machine: typeof l.machine === 'string' ? l.machine : null }))

/** `roadmap-loop.mjs status --board` (version 1). */
export const parseBoard = (stdout: string): Parsed<Board> => {
  const read = readObject(stdout)
  if (!read.isRead) return read
  const roadmaps = objects(read.value.roadmaps).map(
    (r): BoardRoadmap => ({ name: str(r.name), file: str(r.file), archived: num(r.archived), total: num(r.total), groups: { inProgress: inProgressOf(r.groups) } }),
  )
  return { isRead: true, value: { roadmaps, invalid: strings(read.value.invalid) } }
}

/** `change-loop.mjs state --change <id>` (version 1): its one entry, `changes[0]`. */
export const parseState = (stdout: string): Parsed<StateEntry> => {
  const read = readObject(stdout)
  if (!read.isRead) return read
  const first = objects(read.value.changes)[0]
  if (first === undefined) return { isRead: false, why: 'no-change' }
  return { isRead: true, value: { change: str(first.change), state: str(first.state) } }
}

/** The ids whose state is read once the board lands (D-4 step 2): every board's in-progress lines open on this clone, each id once, in board order. */
export const stateIdsOf = (board: Board): string[] => [
  ...new Set(board.roadmaps.flatMap(r => r.groups.inProgress.filter(l => l.machine === null).map(l => l.id))),
]
