// The parsers of what the pane reads (coordination-panels D-3): the JSON board of `roadmap-loop.mjs status --board` and the state
// listing of `change-loop.mjs state`, version 1, tolerant of missing fields. Pure.

import type { PanelsBoard, PanelsRoadmap, PanelsState } from '../types'

/** The JSON version this panel reads of the board and of the state; a higher one is not drawn (D-4). */
export const READ_VERSION = 1

export type BoardRoadmap = PanelsRoadmap
export type Board = PanelsBoard
export type StateEntry = PanelsState

/** A parsed answer, or why it could not be read: not a JSON object, or a version above the one this panel reads. */
export type Parsed<T> = { isRead: true; value: T } | { isRead: false; why: 'not-json' | 'newer' }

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

/** `roadmap-loop.mjs status --board` (version 1). */
export const parseBoard = (stdout: string): Parsed<Board> => {
  const read = readObject(stdout)
  if (!read.isRead) return read
  const roadmaps = objects(read.value.roadmaps).map((r): BoardRoadmap => ({ name: str(r.name), file: str(r.file), archived: num(r.archived), total: num(r.total) }))
  return { isRead: true, value: { roadmaps, invalid: strings(read.value.invalid) } }
}

/** `change-loop.mjs state` (version 1): its entries. */
export const parseStates = (stdout: string): Parsed<StateEntry[]> => {
  const read = readObject(stdout)
  if (!read.isRead) return read
  return { isRead: true, value: objects(read.value.changes).map((c): StateEntry => ({ change: str(c.change), state: str(c.state) })) }
}
