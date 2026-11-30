// The phases of a change's `tasks.md` (coordination-panels D-3, D-9), read as `deliver-check.mjs` reads them (`parseTasks`,
// `fencedLines`), so the stage detail's counts equal the delivery checker's: the headings and task lines of `grammar.ts`, every line
// inside a fenced block skipped, a task before any heading in phase 1. Pure.

import type { PanelsPhase, PanelsPhases } from '../types'
import { SECTION_RE, TASK_RE } from './grammar'

/** A fence line: three or more backticks or tildes at the start. */
const FENCE_RE = /^\s*(`{3,}|~{3,})/
/** A gate task's command: the first backticked text after `Gate:`. */
const GATE_COMMAND_RE = /^Gate:[^`]*`([^`]+)`/

/**
 * The indexes of the lines inside a fenced block, the fence lines included (deliver-check.mjs#fencedLines): a fence line opens a
 * fence that the next fence line of at least as many of the same character closes; a fence with no closing line opens none, and the
 * lines after it are read again.
 */
const fencedLines = (lines: readonly string[]): Set<number> => {
  const inside = new Set<number>()
  let from = 0
  for (;;) {
    let open: { char: string; len: number } | undefined
    let openedAt = -1
    const added: number[] = []
    for (let i = from; i < lines.length; i++) {
      const fence = FENCE_RE.exec(lines[i] ?? '')?.[1]
      if (open !== undefined) {
        added.push(i)
        if (fence !== undefined && fence.charAt(0) === open.char && fence.length >= open.len) open = undefined
      } else if (fence !== undefined) {
        added.push(i)
        open = { char: fence.charAt(0), len: fence.length }
        openedAt = i
      }
    }
    if (open === undefined) {
      for (const i of added) inside.add(i)
      return inside
    }
    // unclosed: keep the fences closed before it, and read again from the line after its opening line
    for (const i of added) if (i < openedAt) inside.add(i)
    from = openedAt + 1
  }
}

/** The phases of a `tasks.md` text in order, each with its tasks done and total (its gate task included), its open tasks and its first gate. */
export const readPhases = (text: string): PanelsPhases => {
  const lines = text.split(/\r?\n/)
  const fenced = fencedLines(lines)
  const titles = new Map<number, string>()
  const phases = new Map<number, PanelsPhase>()
  let n = 1
  for (const [i, line] of lines.entries()) {
    if (fenced.has(i)) continue
    const heading = SECTION_RE.exec(line)
    if (heading !== null) {
      n = Number(heading[1])
      if (!titles.has(n)) titles.set(n, (heading[2] ?? '').trim())
      continue
    }
    const task = TASK_RE.exec(line)
    if (task === null) continue
    const id = task[2] ?? ''
    const description = (task[3] ?? '').trim()
    const done = task[1] !== ' '
    let phase = phases.get(n)
    if (phase === undefined) {
      phase = { n, title: '', done: 0, total: 0, open: [], gate: null }
      phases.set(n, phase)
    }
    phase.total++
    if (done) phase.done++
    if (description.startsWith('Gate:')) phase.gate ??= { id, done, command: GATE_COMMAND_RE.exec(description)?.[1] ?? null }
    else if (!done) phase.open.push({ id, text: description })
  }
  const list = [...phases.values()].map(p => ({ ...p, title: titles.get(p.n) ?? '' })).sort((a, b) => a.n - b.n)
  return { phases: list, done: list.reduce((sum, p) => sum + p.done, 0), total: list.reduce((sum, p) => sum + p.total, 0) }
}
