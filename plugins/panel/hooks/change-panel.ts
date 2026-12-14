// The change panel (coordination-panels D-8, `mock/Main.dc.html`), element by element, for the change the panel shows (`change` of
// D-5): the title with Refresh, the header (whose conversation it is, the id, the proposal's summary, the repository and branch, the
// driver and the delivery), the Now box, one row per stage of the state's `stages` marked from its stage results, the agents the flow
// names, the documents present (each a press that opens its text, D-20), "› Roadmap" with the figures of every board (D-13), the help
// link and the footer. A change whose state
// read failed, passed its limit or named no worktree draws one line and no stage rows (D-4 step 3); a state that lists no stages draws,
// in their place, one line that names its cause. Also the helpers the stage detail draws with. Pure: the view and the labels in, rows out.

import type { PanelsChange, PanelsPhases, PanelsReadError, PanelsStageResult, PanelsState, PanelsView } from '../types'
import { deliveryWord, driverWord } from './help-panel'
import { MOCK } from './look'
import { archivedSum, inlineTitle, stageCount, totalSum, whoActs } from './model'
import { projectAbove } from './project'
import { errorLine, footerLine, sinceLabel } from './roadmap-panel'
import type { RoadmapCtx } from './roadmap-panel'
import type { Glyph, Row } from './rows'
import type { PanelText } from './text'

/** The stages whose file is one of the change panel's documents, in the mock's order (D-8 #14). */
export const DOC_STAGES = ['requirements', 'decisions', 'proposal', 'design', 'tasks'] as const
type DocStage = (typeof DOC_STAGES)[number]
const isDocStage = (id: string): id is DocStage => (DOC_STAGES as readonly string[]).includes(id)
/** The agents listed before the rest fold (D-8 #13). */
const AGENTS_SHOWN = 3

/** A stage's mark on the change panel: done, not applicable, the current one, or any other. */
type Mark = 'done' | 'na' | 'now' | 'todo'
const MARK: Record<Mark, Glyph> = {
  done: { char: '✓', color: MOCK.done },
  na: { char: '–', color: MOCK.dim },
  now: { char: '●', color: MOCK.accent },
  todo: { char: '○', color: MOCK.pending },
}

/** A stage title and its trailing `(x)`: the title, and `x` as a fact (`Requirements (grill)`). */
export const titleParts = (title: string): { title: string; fact?: string } => {
  const found = /^(.*\S)\s*\(([^()]+)\)$/.exec(title)
  return found?.[1] === undefined || found[2] === undefined ? { title } : { title: found[1], fact: found[2] }
}

/** The state's stage result of one stage. */
export const stageResultOf = (state: PanelsState, id: string | null): PanelsStageResult | undefined =>
  id === null ? undefined : state.stageResults?.find(s => s.id === id)

/** The repository's name: the last folder of the project above a worktree, or of the root itself. */
export const repoOf = (root: string): string => projectAbove(root).split('/').filter(part => part !== '').at(-1) ?? root

/** The change's folder in the worktree its state names. */
export const folderOf = (root: string, id: string): string => `${root}/openspec/changes/${id}`

/**
 * The one line of a change whose state cannot be drawn (D-4 step 3, D-8): its state read failed, passed its limit or is newer than the
 * panel, or its answer names no worktree on this clone; none when its state was read with a root, or is not read yet.
 */
export const unreadLine = (change: PanelsChange, error: PanelsReadError | undefined, text: PanelText): string | undefined => {
  if (error !== undefined) return error.kind === 'failed' ? text.change.notRead(change.id, error.line) : errorLine(text, error, change.id)
  return change.state?.value.root === null ? text.change.noRoot(change.id) : undefined
}

/**
 * The line in place of the stage rows, naming why the stages cannot be read: an archived change first (its state, or its own archive
 * branch), then the state's reason code; with no known cause, or with stages listed, the line that names none.
 */
export const noStagesLine = (state: PanelsState, text: PanelText): string => {
  const n = text.change.noStages
  if (state.stages !== null) return n.unknown
  if (state.state === 'archived' || state.branch === `chore/archive-${state.change}`) return n.archived
  switch (state.reason.code) {
    case 'wrong-branch':
      return n.branch
    case 'previous-script':
      return n.previous
    case 'marker-missing':
      return n.marker
    default:
      return n.unknown
  }
}

const space = (key: string): Row => ({ kind: 'space', key, rows: 1 })

/** The Now box (D-8 #7 to #9): who acts, the stage with its phase, the role at it and the next three stages, or the state's reason. */
const nowBox = (state: PanelsState, phases: PanelsPhases | undefined, text: PanelText, now: number): Row => {
  const c = text.change
  const who = whoActs(state) ?? 'claude'
  const phase = state.phase !== null && phases !== undefined && phases.phases.length > 0 ? `, ${text.roadmap.phase(state.phase, phases.phases.length)}` : ''
  const headline = state.stageTitle === null ? state.reason.text : `${state.stageTitle}${phase}`
  const current = stageResultOf(state, state.stage)
  let body: string | undefined
  if (who === 'owner') body = state.stageTitle === null ? undefined : state.reason.text
  else if (current !== undefined && state.stages !== null && state.stage !== null) {
    const at = state.stages.indexOf(state.stage)
    const next = state.stages
      .slice(at + 1, at + 4)
      .flatMap(id => {
        const s = stageResultOf(state, id)
        return s === undefined ? [] : [inlineTitle(titleParts(s.title).title)]
      })
    body = next.length === 0 ? c.atStage(current.role) : `${c.atStage(current.role)} ${c.then(next)}`
  }
  const since = sinceLabel(state.since, now, text)
  return {
    kind: 'box',
    key: 'now',
    rows: [
      { kind: 'heading', key: 'now:caption', text: text.now.caption, ...(since !== undefined ? { time: since } : {}), pill: { text: text.now.who[who], who } },
      { kind: 'text', key: 'now:headline', text: headline, strong: true },
      ...(body === undefined ? [] : [{ kind: 'text', key: 'now:text', text: body } satisfies Row]),
      { kind: 'caption', key: 'now:foot', text: who === 'owner' ? text.now.foot : c.footClaude },
    ],
  }
}

/** A stage row's fact (D-8 #11): the current implementation's phase and tasks, a stage that does not apply, failed or stale, the tasks' totals, an attempt, or the title's `(x)`. */
const stageFact = (id: string, s: PanelsStageResult | undefined, isCurrent: boolean, state: PanelsState, phases: PanelsPhases | undefined, text: PanelText): string | undefined => {
  const c = text.change
  const hasPhases = phases !== undefined && phases.phases.length > 0
  if (isCurrent && id === 'implementation' && state.phase !== null && hasPhases) return c.current(state.phase, phases.phases.length, phases.done, phases.total)
  if (s?.state === 'not-applicable') return s.reason
  if (s?.state === 'failed' || s?.state === 'stale') return c.stateWord[s.state]
  if (id === 'tasks' && hasPhases) return c.phasesTasks(phases.phases.length, phases.total)
  if (s?.state === 'passed' && s.attempt !== null && s.attempt > 1) return c.attempt(s.attempt)
  return s === undefined ? undefined : titleParts(s.title).fact
}

/** The stage rows (D-8 #10, #11): one per stage of the state, marked from the stage results, or from the state alone before they are read. */
const stageRowsOf = (state: PanelsState, phases: PanelsPhases | undefined, text: PanelText): Row[] => {
  const c = text.change
  if (state.stages === null) return [{ kind: 'heading', key: 'stages', text: c.stagesHeading }, { kind: 'text', key: 'stages:none', text: noStagesLine(state, text) }]
  const done = stageCount(state.stages, state.stage)
  const rows: Row[] = [{ kind: 'heading', key: 'stages', text: c.stagesHeading, ...(done !== undefined ? { right: c.count(done, state.stages.length) } : {}) }]
  state.stages.forEach((id, i) => {
    const s = stageResultOf(state, id)
    const isCurrent = id === state.stage
    const byState: Mark = done !== undefined && i < done ? 'done' : 'todo'
    const mark: Mark = isCurrent ? 'now' : s === undefined ? byState : s.state === 'passed' ? 'done' : s.state === 'not-applicable' ? 'na' : 'todo'
    const fact = stageFact(id, s, isCurrent, state, phases, text)
    rows.push({
      kind: 'line',
      key: `stage:${id}`,
      glyph: MARK[mark],
      text: s === undefined ? id : titleParts(s.title).title,
      ...(fact !== undefined ? { right: fact } : {}),
      ...(isCurrent ? { strong: true, tint: true, press: { key: 'stage:row', action: { kind: 'stage' } } } : {}),
    })
  })
  return rows
}

/** The agents (D-8 #12, #13): one per role the flow names up to the current stage, the owner left out, newest first, three before the fold. */
const agentRows = (state: PanelsState, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const c = text.change
  const at = stageCount(state.stages, state.stage)
  // before the stage results are read no stage has a role, so no agent is listed
  if (state.stages === null || at === undefined) return []
  const byRole = new Map<string, PanelsStageResult[]>()
  for (const id of state.stages.slice(0, at + 1).reverse()) {
    const s = stageResultOf(state, id)
    if (s === undefined || s.role === '' || s.role === 'owner') continue
    byRole.set(s.role, [...(byRole.get(s.role) ?? []), s])
  }
  const entries = [...byRole].map(([role, list]): Row => {
    // a role is labelled by its newest stage that applies; a role none of whose stages applies, by its newest one
    const s = list.find(x => x.state !== 'not-applicable') ?? list[0]
    const label = `${role} · ${inlineTitle(titleParts(s?.title ?? '').title)}`
    const key = `agent:${role}`
    if (s?.id === state.stage) return { kind: 'line', key, glyph: MARK.now, text: label, right: c.agentRunning, press: { key: 'stage:agent', action: { kind: 'stage' } } }
    if (s?.state === 'not-applicable') return { kind: 'line', key, glyph: MARK.na, text: label, right: c.notApplicable }
    if (s?.state === 'passed') return { kind: 'line', key, glyph: MARK.done, text: label, right: s.attempt !== null && s.attempt > 1 ? c.approvedOn(s.attempt) : c.delivered }
    if (s?.state === 'failed' || s?.state === 'stale') return { kind: 'line', key, glyph: MARK.todo, text: label, right: c.stateWord[s.state] }
    return { kind: 'line', key, glyph: MARK.todo, text: label }
  })
  if (entries.length === 0) return []
  const role = stageResultOf(state, state.stage)?.role
  const isRunning = role !== undefined && role !== 'owner' && state.state === 'running'
  const rows: Row[] = [space('agents:before'), { kind: 'heading', key: 'agents', text: c.subagents, ...(isRunning ? { right: c.running(1) } : {}) }, ...entries.slice(0, AGENTS_SHOWN)]
  const rest = entries.slice(AGENTS_SHOWN)
  if (rest.length > 0) {
    rows.push({ kind: 'heading', key: 'agents:fold', text: c.foldDelivered(rest.length), dim: true, press: { key: 'fold:agents', action: { kind: 'unfold', key: 'agents' } } })
    if (ctx.unfolded.agents === true) rows.push(...rest)
  }
  return rows
}

/** The documents (D-8 #14): each stage of the five whose result is not null, its name a press that opens its file in the second pane (D-20). */
const documentRows = (state: PanelsState, text: PanelText): Row[] => {
  const docs = DOC_STAGES.flatMap((id): Row[] => {
    const s = stageResultOf(state, id)
    if (s === undefined || s.result === null || s.file === null) return []
    return [{ kind: 'line', key: `doc:${id}`, text: text.change.docs[id], press: { key: `doc:${id}`, action: { kind: 'document', file: s.file, from: 'change' } } }]
  })
  return docs.length === 0 ? [] : [space('documents:before'), { kind: 'heading', key: 'documents', text: text.change.documents }, ...docs]
}

/** A document stage's label (D-8 #14), or none for another stage. */
export const docLabel = (id: string, text: PanelText): string | undefined => (isDocStage(id) ? text.change.docs[id] : undefined)

/** The rows under the panel: "› Roadmap" with the figures of every board, the help link and the footer (D-8 #15 to #17). */
const tailRows = (v: PanelsView, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const c = text.change
  const board = v.boards?.value
  const right = board === undefined ? undefined : board.roadmaps.length === 0 ? c.noRoadmap : c.roadmapCount(archivedSum(board), totalSum(board))
  return [
    space('roadmap:before'),
    { kind: 'heading', key: 'roadmap', text: c.roadmapLink, ...(right !== undefined ? { right } : {}), dim: true, press: { key: 'roadmap', action: { kind: 'roadmap' } } },
    space('help:before'),
    { kind: 'heading', key: 'help', text: text.helpLink.label, right: text.helpLink.hint, dim: true, press: { key: 'help', action: { kind: 'help' } } },
    space('footer'),
    { kind: 'foot', key: 'footer', text: footerLine(v, text, ctx.now, ctx.busy) },
  ]
}

/** The change panel's rows (D-8) for the change the panel shows; with none read, its one line. */
export const changeRows = (v: PanelsView, text: PanelText, ctx: RoadmapCtx): Row[] => {
  const c = text.change
  const title: Row = { kind: 'title', key: 'title', text: c.title, button: { label: text.refresh, press: { key: 'refresh', action: { kind: 'refresh' } } } }
  const change = v.change
  if (change === undefined) return [title, { kind: 'text', key: 'no-change', text: text.status.noChange }, space('footer'), { kind: 'foot', key: 'footer', text: footerLine(v, text, ctx.now, ctx.busy) }]
  const state = change.state?.value
  const rows: Row[] = [
    title,
    { kind: 'caption', key: 'caption', text: change.isSession ? c.captionSession : c.caption },
    { kind: 'text', key: 'id', text: change.id, strong: true, size: 'heading' },
  ]
  if (change.summary !== undefined) rows.push({ kind: 'text', key: 'summary', text: change.summary })
  if (state !== undefined && state.root !== null && state.branch !== null) rows.push({ kind: 'caption', key: 'repo', text: c.repoBranch(repoOf(state.root), state.branch) })
  if (v.project !== undefined) rows.push({ kind: 'caption', key: 'driver', text: c.driverDelivery(driverWord(v.project, text), deliveryWord(v.project, text)) })
  rows.push(space('header'))
  const unread = unreadLine(change, v.errors.change, text)
  if (unread !== undefined) rows.push({ kind: 'text', key: 'unread', text: unread })
  else if (state !== undefined && state.root !== null) {
    rows.push(nowBox(state, change.phases, text, ctx.now), space('now'), ...stageRowsOf(state, change.phases, text))
    rows.push(...agentRows(state, text, ctx), ...documentRows(state, text))
  }
  return [...rows, ...tailRows(v, text, ctx)]
}
