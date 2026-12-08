// The phases of a change's `tasks.md` (coordination-panels D-3, D-9), read as `deliver-check.mjs` reads them (`parseTasks`, over
// `fenceBlocks`), so the stage detail's counts equal the delivery checker's: the headings and task lines of `grammar.ts`, every line
// inside a fenced block skipped, a task before any heading in phase 1. Pure.
//
// The fence rule is ported from `deliver-check.mjs#fenceBlocks` (panel-fence-reader D-1), not imported: `plugin test` refuses an import
// outside the plugin's folder (`proof/import-probe.txt` of the change), the desktop app loads the panel pack apart from the openspec pack,
// so a runtime import of another pack's `.mjs` breaks when the two are installed apart or at other versions, and ADR 0042 decision 4
// has the pane run no `deliver-check`. The two literals below are the checker's, character for character.

import type { PanelsPhase, PanelsPhases } from '../types'
import { SECTION_RE, TASK_RE } from './grammar'

/** A gate task's command: the first backticked text after `Gate:`. */
const GATE_COMMAND_RE = /^Gate:[^`]*`([^`]+)`/

type Opening = { char: string; len: number }

/** The fence an opening line opens, as CommonMark reads one at the top level of the text: 0 to 3 spaces, then three or more backticks or tildes; a backtick run's info string holds no backtick. */
const fenceOpening = (line: string): Opening | null => {
  const m = /^ {0,3}(([`~])\2{2,})(.*)$/.exec(line)
  if (m === null || (m[2] === '`' && (m[3] ?? '').includes('`'))) return null
  return { char: m[2] ?? '', len: (m[1] ?? '').length }
}

/** Whether `line` closes the fence `opening` opened: 0 to 3 spaces, a run of its character at least as long, then only spaces or tabs. */
const closesFence = (line: string, opening: Opening): boolean => {
  const m = /^ {0,3}(([`~])\2{2,})[ \t]*$/.exec(line)
  return m !== null && m[2] === opening.char && (m[1] ?? '').length >= opening.len
}

/** A fenced block: 0-based line indexes of the split on `/\r?\n/`; `close` is null for a fence that never closes, which runs to the end of the text. */
export type FenceBlock = { open: number; close: number | null }

/** The fenced blocks of `text`, in order. Fences nested in a list item or a block quote are not read. */
export const fenceBlocks = (text: string): FenceBlock[] => {
  const blocks: FenceBlock[] = []
  let opening: Opening | null = null
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    if (opening !== null) {
      if (closesFence(line, opening)) {
        const block = blocks.at(-1)
        if (block !== undefined) block.close = i
        opening = null
      }
    } else {
      opening = fenceOpening(line)
      if (opening !== null) blocks.push({ open: i, close: null })
    }
  }
  return blocks
}

/** The phases of a `tasks.md` text in order, each with its tasks done and total (its gate task included), its open tasks and its first gate. */
export const readPhases = (text: string): PanelsPhases => {
  const lines = text.split(/\r?\n/)
  // Expands each block into its line indexes, as `fencedLines` of `deliver-check.mjs` does.
  const fenced = new Set<number>()
  for (const { open, close } of fenceBlocks(text)) for (let i = open; i <= (close ?? lines.length - 1); i++) fenced.add(i)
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
