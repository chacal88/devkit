// The stage detail (coordination-panels D-9, `mock/Stage.dc.html`), drawn in the second pane from the same read as the change panel:
// the back link with the Esc hint, the current stage's place and title; for the implementation stage its phase and tasks, the bar,
// the phases, the gate with the current phase's command and the last green gate, and the current phase's open tasks; who is at the
// stage with its skills; for any other stage its own reason from the state; and the stage's file, a press that opens it (D-20), or
// the specs folder's path as text. A change whose state
// was not read draws the change panel's one line; one whose current stage cannot be placed draws the line that names its cause. Pure: the view and the labels in, rows out.

import type { PanelsPhase, PanelsPhases, PanelsView } from '../types'
import { docLabel, folderOf, noStagesLine, stageResultOf, titleParts, unreadLine } from './change-panel'
import { clip } from './lines'
import { MOCK } from './look'
import { stageCount } from './model'
import { footerLine } from './roadmap-panel'
import type { RoadmapCtx } from './roadmap-panel'
import type { Row } from './rows'
import type { PanelText } from './text'

/** The cells an open task keeps on its one line (D-9 #13). */
const OPEN_TASK_CELLS = 80

const space = (key: string): Row => ({ kind: 'space', key, rows: 1 })

/** The current phase: the state's phase when `tasks.md` has it, else the first with a task left, else the last. */
const currentPhase = (phases: PanelsPhases, phase: number | null): PanelsPhase | undefined =>
  phases.phases.find(p => p.n === phase) ?? phases.phases.find(p => p.done < p.total) ?? phases.phases.at(-1)

/** The implementation's phases, gate and open tasks (D-9 #4 to #7 and #10 to #13), in two parts: above who is at the stage, and below. */
const implementationRows = (phases: PanelsPhases, current: PanelsPhase, text: PanelText): { above: Row[]; below: Row[] } => {
  const s = text.stage
  const count = phases.phases.length
  const closed = phases.phases.filter(p => p.done === p.total).length
  const above: Row[] = [
    { kind: 'text', key: 'stage:tasks', text: s.phaseTasks(current.n, count, phases.done, phases.total) },
    { kind: 'bar', key: 'stage:bar', percent: phases.total === 0 ? 0 : Math.round((100 * phases.done) / phases.total), label: s.bar(phases.done, phases.total) },
    space('stage:phases:before'),
    { kind: 'heading', key: 'stage:phases', text: s.phases, right: s.closed(closed, count) },
  ]
  for (const p of phases.phases) {
    const isCurrent = p.n === current.n
    const isClosed = p.done === p.total
    above.push({
      kind: 'line',
      key: `stage:phase:${p.n}`,
      glyph: isCurrent ? { char: '●', color: MOCK.accent } : isClosed ? { char: '✓', color: MOCK.done } : { char: '○', color: MOCK.pending },
      text: s.phaseRow(p.n, p.title),
      right: s.doneOf(p.done, p.total),
      ...(isCurrent ? { sub: s.inProgress, strong: true, tint: true } : isClosed ? { sub: s.gateGreen } : {}),
    })
  }
  const command = current.gate?.command ?? null
  const green = [...phases.phases].reverse().find(p => p.gate?.done === true)
  const below: Row[] = [
    space('stage:gate:before'),
    { kind: 'heading', key: 'stage:gate', text: s.gate },
    { kind: 'text', key: 'stage:gate:text', text: s.gateText },
    ...(command !== null ? [{ kind: 'code', key: 'stage:gate:command', text: command } satisfies Row] : []),
    ...(green !== undefined ? [{ kind: 'caption', key: 'stage:gate:green', text: s.lastGreen(green.n) } satisfies Row] : []),
  ]
  if (current.open.length > 0) {
    below.push(space('stage:open:before'), { kind: 'heading', key: 'stage:open', text: s.openTasks(current.n) })
    for (const t of current.open) below.push({ kind: 'line', key: `stage:open:${t.id}`, glyph: { char: '○', color: MOCK.pending }, text: clip(`${t.id} ${t.text}`, OPEN_TASK_CELLS) })
  }
  return { above, below }
}

/** The stage detail's rows (D-9) for the change the panel shows; with none read, its one line. */
export const stageRows = (v: PanelsView, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const s = text.stage
  const footer: Row[] = [space('footer'), { kind: 'foot', key: 'footer', text: footerLine(v, text, ctx.now, ctx.busy) }]
  const change = v.change
  if (change === undefined) return [{ kind: 'text', key: 'no-change', text: text.status.noChange }, ...footer]
  const rows: Row[] = [{ kind: 'heading', key: 'stage:back', text: s.back(change.id), right: s.esc, dim: true, press: { key: 'stage:back', action: { kind: 'close' } } }]
  const state = change.state?.value
  const unread = unreadLine(change, v.errors.change, text)
  if (unread !== undefined) return [...rows, { kind: 'text', key: 'unread', text: unread }, ...footer]
  if (state === undefined || state.root === null) return [...rows, ...footer]
  const at = stageCount(state.stages, state.stage)
  if (state.stages === null || at === undefined) return [...rows, { kind: 'text', key: 'stages:none', text: noStagesLine(state, text) }, ...footer]
  const stage = stageResultOf(state, state.stage)
  rows.push(
    { kind: 'caption', key: 'stage:place', text: s.place(at + 1, state.stages.length) },
    { kind: 'text', key: 'stage:title', text: stage?.title ?? state.stageTitle ?? state.stage ?? '', strong: true, size: 'heading' },
  )
  const isImplementation = state.stage === 'implementation'
  const phases = change.phases
  const current = isImplementation && phases !== undefined ? currentPhase(phases, state.phase) : undefined
  const parts = phases !== undefined && current !== undefined ? implementationRows(phases, current, text) : { above: [], below: [] }
  rows.push(...parts.above)
  if (stage !== undefined) {
    rows.push(space('stage:who:before'), { kind: 'heading', key: 'stage:who', text: s.who })
    rows.push({
      kind: 'line',
      key: 'stage:who:role',
      glyph: { char: '●', color: MOCK.accent },
      text: stage.role,
      right: s.running,
      ...(stage.skills.length > 0 ? { sub: s.skills(stage.skills) } : {}),
    })
  }
  const reason = stage?.reason
  if (!isImplementation && reason !== undefined && reason !== '') rows.push(space('stage:reason:before'), { kind: 'text', key: 'stage:reason', text: reason })
  rows.push(...parts.below)
  // the implementation's file is tasks.md (its own `file` is null), a press that opens it in place of the detail (D-20); a glob names
  // a folder, no one document, drawn as its path with no press; another stage with no file has none
  const file = isImplementation ? 'tasks.md' : (stage?.file ?? null)
  if (stage !== undefined && file !== null) {
    rows.push(space('stage:file:before'), { kind: 'heading', key: 'stage:file', text: s.file })
    if (file.includes('*')) rows.push({ kind: 'line', key: 'stage:file:folder', text: `${folderOf(state.root, change.id)}/${file.split('/')[0] ?? file}` })
    else {
      const label = docLabel(isImplementation ? 'tasks' : stage.id, text) ?? titleParts(stage.title).title
      rows.push({ kind: 'line', key: 'stage:file:document', text: label, press: { key: 'stage:file', action: { kind: 'document', file, from: 'stage' } } })
    }
  }
  return [...rows, ...footer]
}
