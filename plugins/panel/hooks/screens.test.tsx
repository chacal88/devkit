// The screens' builders, pure (coordination-panels D-5, D-7, D-11, D-13, D-15). Suite: `plugin test plugins/panel` under the desktop
// app's bundled binary. Invariants: the roadmap panel draws every element of D-7 from the board and the states read, one board per
// roadmap with the Now box once in the first; every figure for the whole project sums every board; a line whose state was never read
// has no dots, no stage count and no who-acts text; the band draws the session's change line, else the roadmap line, else `◐ devkit`;
// the change panel (D-8), the stage detail (D-9) and the help panel (D-10) draw every element of their tables from the state, the
// stage results, `tasks.md`, the proposal's summary and the project's config, and a change whose state was not read draws one line
// and no stage rows; both languages. Layer: `roadmap-panel.ts`, `band.tsx`, `change-panel.ts`, `stage-detail.ts`, `help-panel.ts`
// and `rows.tsx` (`rowsText`), called directly on the fixtures.

import { expect, test } from 'claude-code/testing'

import type { PanelsChange, PanelsPhases, PanelsProject, PanelsStageResult, PanelsView } from '../types'
import { bandLine } from './band'
import { changeRows } from './change-panel'
import { BOARD_STDOUT } from './fixtures/board'
import { CONFIG_E2E_TWO_PRS_TEXT, CONFIG_TEXT } from './fixtures/config'
import { FLOW_NOT_APPLICABLE_STDOUT, FLOW_NOT_APPLICABLE_STDOUT_EN, resultsOfCapture } from './fixtures/flow'
import { TASKS_TEXT } from './fixtures/phases'
import { REAL_FLOW_STDOUT, REAL_STATE_STDOUT } from './fixtures/real-run'
import { REMOTE_BOARD_STDOUT } from './fixtures/remote-run'
import { STATE_STDOUT } from './fixtures/state'
import { helpRows } from './help-panel'
import type { Lang } from './i18n'
import { MOCK } from './look'
import { parseBoard, parseState } from './model'
import { actingCount, boardCounts, stageCount, stageMarks } from './model'
import type { Board, Parsed, StateEntry } from './model'
import { readPhases } from './phases'
import { readProject } from './project'
import { changePress, openPress, roadmapRows, sinceLabel } from './roadmap-panel'
import type { RoadmapCtx } from './roadmap-panel'
import { rowsText } from './rows'
import type { Row } from './rows'
import { stageRows } from './stage-detail'
import { EN, PT_BR } from './text'

const AT = 1_000_000
const MINUTE = 60_000

const valueOf = <T,>(parsed: Parsed<T>): T => {
  if (!parsed.isRead) throw new Error(`not read: ${parsed.why}`)
  return parsed.value
}

const FIXTURE = valueOf(parseBoard(BOARD_STDOUT))
const PANELS = valueOf(parseState(STATE_STDOUT['coordination-panels']))
const NO_STAGES = valueOf(parseState(STATE_STDOUT['compozy-driver-gaps']))

/** A board from roadmap objects, through the parser (every missing field its default). */
const boardOf = (roadmaps: unknown[]): Board => valueOf(parseBoard(JSON.stringify({ version: 1, roadmaps, invalid: [] })))
/** A state entry: the fixture's `coordination-panels` with these fields changed. */
const stateOf = (change: string, fields: Partial<StateEntry> = {}): StateEntry => ({ ...PANELS, change, root: `/w/${change}`, branch: change, ...fields })

/** A view after one read at `AT`: the board, the states by id and anything else given. */
const viewOf = (board: Board | undefined, states: Record<string, StateEntry> = {}, extra: Partial<PanelsView> = {}): PanelsView => ({
  kind: 'report',
  ...(board !== undefined ? { boards: { at: AT, value: board } } : {}),
  states: Object.fromEntries(Object.entries(states).map(([id, s]) => [id, { at: AT, value: s }])),
  errors: { states: {} },
  refreshedAt: AT,
  nextAt: AT + 5 * MINUTE,
  ...extra,
})
const CTX: RoadmapCtx = { now: AT, busy: false, unfolded: {} }
const textOf = (v: PanelsView, text = PT_BR, ctx: RoadmapCtx = CTX): string[] => rowsText(roadmapRows(v, text, ctx))
/** The fixture's six boards with `coordination-panels` read. */
const FIXTURE_VIEW = viewOf(FIXTURE, { 'coordination-panels': PANELS })

/** Every row, the box's rows included, in drawn order. */
const flat = (rows: readonly Row[]): Row[] => rows.flatMap(r => (r.kind === 'box' ? [r, ...flat(r.rows)] : [r]))
/** The lines from the one that equals `from` (exclusive) up to the one that equals `to` (exclusive). */
const between = (lines: readonly string[], from: string, to: string): string[] => {
  const start = lines.indexOf(from)
  const end = lines.indexOf(to, start + 1)
  return lines.slice(start + 1, end)
}

/** One board holding the given groups (and nothing else). */
const ONE = (groups: Record<string, unknown>, more: Record<string, unknown> = {}) =>
  boardOf([{ name: 'default', file: 'openspec/roadmap.md', archived: 1, total: 3, places: null, rounds: [], groups, ...more }])

// ---------------------------------------------------------------- D-7 #1 to #5: the title and each board's header

test('D-7 #1 the title bar reads devkit · manager with the Refresh button, in both languages', () => {
  expect(textOf(FIXTURE_VIEW)[0]).toBe('devkit · manager ↻ Atualizar')
  expect(textOf(FIXTURE_VIEW, EN)[0]).toBe('devkit · manager ↻ Refresh')
  const [title] = roadmapRows(FIXTURE_VIEW, PT_BR, CTX)
  expect(title?.kind === 'title' ? title.button?.press.action : undefined).toEqual({ kind: 'refresh' })
})

test('D-7 #2 #3 the first board has the caption of the roadmap conversation and its name, in both languages', () => {
  expect(textOf(FIXTURE_VIEW).slice(1, 3)).toEqual(['Esta conversa cuida do roadmap', 'default'])
  expect(textOf(FIXTURE_VIEW, EN).slice(1, 3)).toEqual(['This conversation looks after the roadmap', 'default'])
})

test('D-7 #4 each board has its own count line, in both languages', () => {
  const lines = textOf(FIXTURE_VIEW)
  expect(lines).toContain('69 de 74 changes arquivadas. Faltam 5.')
  expect(lines).toContain('0 de 3 changes arquivadas. Faltam 3.')
  expect(textOf(FIXTURE_VIEW, EN)).toContain('69 of 74 changes archived. 5 left.')
})

test('D-7 #5 the places line with a run file, in both languages', () => {
  expect(textOf(FIXTURE_VIEW)[4]).toBe('até 4 changes ao mesmo tempo, nesta execução')
  expect(textOf(FIXTURE_VIEW, EN)[4]).toBe('up to 4 changes at a time, in this run')
})

test('D-7 #5 the places line with no run file, in both languages', () => {
  const v = viewOf(ONE({}))
  expect(textOf(v)[4]).toBe('sem execução em andamento')
  expect(textOf(v, EN)[4]).toBe('no run under way')
})

// ---------------------------------------------------------------- D-7 #6 to #8: the Now box (D-13)

test('D-7 #6 the Now box is drawn once, as a box, in the first board between its places line and its rounds', () => {
  const rows = roadmapRows(FIXTURE_VIEW, PT_BR, CTX)
  expect(flat(rows).filter(r => r.kind === 'box')).toHaveLength(1)
  const lines = textOf(FIXTURE_VIEW)
  expect(lines.indexOf('Agora · você age')).toBe(5)
  expect(lines.indexOf('Agora · você age')).toBeLessThan(lines.indexOf('Rodadas · 54 de 58 completas'))
})

test('D-7 #6 #7 #8 with nothing waiting the box reads Claude acts, nothing waits and the in-progress sum over every board, in pt-BR', () => {
  const v = viewOf(boardOf([
    { name: 'default', places: 4, groups: { inProgress: [{ id: 'a' }] } },
    { name: 'named', groups: { inProgress: [{ id: 'b' }, { id: 'a' }] } },
  ]), { a: stateOf('a'), b: stateOf('b') })
  expect(textOf(v).slice(5, 9)).toEqual([
    'Agora · Claude age',
    'Nada espera a sua aprovação',
    'As 2 changes em andamento seguem sozinhas. Quando uma precisar de você, ela aparece aqui.',
    'Responda na conversa. O painel só mostra.',
  ])
})

test('D-7 #6 #7 #8 with nothing waiting the box reads in English', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'a' }] }), { a: stateOf('a') })
  expect(textOf(v, EN).slice(5, 9)).toEqual([
    'Now · Claude acts',
    'Nothing waits for your approval',
    'The 1 changes in progress go on by themselves. When one needs you, it shows here.',
    'Answer in the conversation. The panel only shows.',
  ])
})

test('D-7 #6 #7 one change waiting: the box reads you act, names it and carries its state\'s reason, in both languages', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'a' }, { id: 'b' }] }), {
    a: stateOf('a'),
    b: stateOf('b', { state: 'waiting-for-owner', reason: { code: 'approval', text: 'espera a aprovação do plano' } }),
  })
  expect(textOf(v).slice(5, 8)).toEqual(['Agora · você age', 'b espera você', 'espera a aprovação do plano'])
  expect(textOf(v, EN).slice(5, 8)).toEqual(['Now · you act', 'b waits for you', 'espera a aprovação do plano'])
})

test('D-7 #6 #7 several waiting: the box counts them and names the first with its reason, in both languages', () => {
  const lines = textOf(FIXTURE_VIEW)
  expect(lines.slice(5, 8)).toEqual(['Agora · você age', '2 changes esperam você', 'compozy-driver-gaps: a pasta dela está num branch com outro nome'])
  expect(textOf(FIXTURE_VIEW, EN).slice(5, 7)).toEqual(['Now · you act', '2 changes wait for you'])
})

test('D-13 the Now box names the stuck line of default before an in-progress change waiting on a named board; the never-read line counts for nobody', () => {
  const v = viewOf(
    boardOf([
      { name: 'default', groups: { inProgress: [{ id: 'unread' }], stuck: [{ id: 'k', reason: 'a step of the archive failed' }] } },
      { name: 'named', groups: { inProgress: [{ id: 'w' }] } },
    ]),
    { w: stateOf('w', { state: 'waiting-for-owner', reason: { code: 'x', text: 'waits for the plan' } }) },
  )
  expect(textOf(v).slice(5, 8)).toEqual(['Agora · você age', '2 changes esperam você', 'k: a step of the archive failed'])
})

test('D-13 on one board an in-progress line waiting comes before a stuck line, each with its own reason', () => {
  const groups = { inProgress: [{ id: 'w' }], stuck: [{ id: 'k', reason: 'a step of the archive failed' }] }
  const v = viewOf(ONE(groups), { w: stateOf('w', { state: 'blocked', reason: { code: 'x', text: 'the merge setup is missing' } }) })
  const lines = textOf(v)
  expect(lines[7]).toBe('w: the merge setup is missing')
  expect(between(lines, 'Travadas · 1', '')).toEqual(['◐ k', '  a step of the archive failed'])
})

// ---------------------------------------------------------------- D-7 #9: the rounds

test('D-7 #9 the rounds strip: its heading counts the complete rounds of the rounds with lines, one chip per open round with its glyph and counts', () => {
  const rows = roadmapRows(FIXTURE_VIEW, PT_BR, CTX)
  const strip = rows.find(r => r.kind === 'wagons')
  const chips = strip?.kind === 'wagons' ? strip.chips : []
  expect(chips).toHaveLength(4)
  expect(chips).toEqual(['◐ 17i 1/2', '◐ 25d 4/6', '○ 20b 0/1', '○ 28j 0/1'])
  expect(textOf(FIXTURE_VIEW)).toContain('Rodadas · 54 de 58 completas')
  expect(textOf(FIXTURE_VIEW, EN)).toContain('Rounds · 54 of 58 complete')
})

/** The rows of the rounds strip of a one-board view with these rounds: its heading's text form and its chips, if any. */
const stripOf = (rounds: unknown[], text = PT_BR): { lines: string[]; chips: string[][] } => {
  const rows = roadmapRows(viewOf(ONE({}, { rounds })), text, CTX)
  return {
    lines: rowsText(rows).filter(l => /^(Rodadas|Rounds)\b|completas\.$|complete\.$/.test(l)),
    chips: rows.flatMap(r => (r.kind === 'wagons' ? [r.chips] : [])),
  }
}
const round = (label: string, delivered: number, total: number) => ({ label, title: `Round ${label}`, delivered, total })

test('D-7 #9 a board with no round draws neither heading nor chip row', () => {
  expect(stripOf([])).toEqual({ lines: [], chips: [] })
})

test('D-7 #9 a round with no line is neither a wagon nor counted in either number of the heading, in both languages', () => {
  const rounds = [round('1', 1, 1), round('2', 1, 3), round('Notes', 0, 0)]
  expect(stripOf(rounds)).toEqual({ lines: ['Rodadas · 1 de 2 completas'], chips: [['◐ 2 1/3']] })
  expect(stripOf(rounds, EN)).toEqual({ lines: ['Rounds · 1 of 2 complete'], chips: [['◐ 2 1/3']] })
})

test('D-7 #9 a board whose rounds all have no line draws neither heading nor chip row', () => {
  expect(stripOf([round('Notes', 0, 0), round('Later', 0, 0)])).toEqual({ lines: [], chips: [] })
})

test('D-7 #9 a board whose every round with lines is complete draws the all-complete line and no wagon, in both languages', () => {
  const rounds = [round('1', 1, 1), round('Notes', 0, 0), round('2', 2, 2)]
  expect(stripOf(rounds)).toEqual({ lines: ['Rodadas · 2 de 2 completas', 'Todas as rodadas completas.'], chips: [] })
  expect(stripOf(rounds, EN)).toEqual({ lines: ['Rounds · 2 of 2 complete', 'Every round complete.'], chips: [] })
})

test('D-7 #4 the count line with one line left reads Falta 1., in English 1 left.', () => {
  const v = viewOf(boardOf([{ name: 'default', archived: 73, total: 74, groups: {} }]))
  expect(textOf(v)).toContain('73 de 74 changes arquivadas. Falta 1.')
  expect(textOf(v, EN)).toContain('73 of 74 changes archived. 1 left.')
})

test('D-7 #4 the count line with two lines left reads Faltam 2.', () => {
  const v = viewOf(boardOf([{ name: 'default', archived: 72, total: 74, groups: {} }]))
  expect(textOf(v)).toContain('72 de 74 changes arquivadas. Faltam 2.')
})

// ---------------------------------------------------------------- D-7 #10 to #13: In progress

test('D-7 #10 the In progress heading: its count of the run\'s places, or its count alone with no run file, in both languages', () => {
  expect(textOf(FIXTURE_VIEW)).toContain('Em andamento · 0 de 4')
  expect(textOf(viewOf(ONE({ inProgress: [{ id: 'a' }] }), { a: stateOf('a') }))).toContain('Em andamento · 1')
  expect(textOf(FIXTURE_VIEW, EN)).toContain('In progress · 0 of 4')
})

test('D-7 #11 #12 an in-progress line: id, stage count, stage title with its phase, who acts, and one dot per stage', () => {
  const lines = textOf(FIXTURE_VIEW)
  const at = lines.indexOf('◐ coordination-panels · 10 de 15 etapas ›')
  expect(at).toBeGreaterThan(0)
  expect(lines.slice(at + 1, at + 3)).toEqual(['  implementação, fase 2 de 6 · Claude age', '  ✓✓✓✓✓✓✓✓✓✓●○○○○'])
})

test('D-7 #11 an in-progress line in English', () => {
  const v = viewOf(boardOf([{ name: 'panels', groups: { inProgress: [{ id: 'coordination-panels', phases: 6 }] } }]), {
    'coordination-panels': stateOf('coordination-panels', { stageTitle: 'Implementation' }),
  })
  const lines = textOf(v, EN)
  const at = lines.indexOf('◐ coordination-panels · 10 of 15 stages ›')
  expect(lines[at + 1]).toBe('  implementation, phase 2 of 6 · Claude acts')
})

test('D-7 #11 a line with no phase count on the board has no phase part', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'a', phases: null }] }), { a: stateOf('a') })
  expect(textOf(v)).toContain('  implementação · Claude age')
})

test('D-7 #11 a line whose state gives no phase has no phase part', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'a', phases: 6 }] }), { a: stateOf('a', { phase: null, stage: 'design', stageTitle: 'Design' }) })
  expect(textOf(v)).toContain('  design · Claude age')
})

test('D-7 #11 an acting line reads you act, is tinted and its glyph has the accent; a Claude line is not tinted and green', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'w' }, { id: 'c' }] }), { w: stateOf('w', { state: 'waiting-for-owner' }), c: stateOf('c') })
  const lines = roadmapRows(v, PT_BR, CTX).filter((r): r is Extract<Row, { kind: 'line' }> => r.kind === 'line')
  const w = lines.find(l => l.text === 'w')
  const c = lines.find(l => l.text === 'c')
  expect(w?.sub).toBe('implementação · você age')
  expect(w?.tint).toBe(true)
  expect(w?.glyph?.color).toBe(MOCK.accent)
  expect(c?.tint).toBeUndefined()
  expect(c?.glyph?.color).toBe(MOCK.done)
})

test('D-7 #12 a change with no stage list has no dots and no stage count, and still says who acts', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'compozy-driver-gaps' }] }), { 'compozy-driver-gaps': NO_STAGES })
  const lines = textOf(v)
  const at = lines.indexOf('◐ compozy-driver-gaps')
  expect(lines.slice(at + 1, at + 4)).toEqual(['  Claude age', '  esta máquina · Abrir', ''])
})

test('D-13 an in-progress line whose state was never read is drawn without dots, stage count or who-acts text', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'unread' }] }))
  const lines = textOf(v)
  const at = lines.indexOf('◐ unread')
  expect(at).toBeGreaterThan(0)
  expect(lines[at + 1]).toBe('  esta máquina · Abrir')
  const line = roadmapRows(v, PT_BR, CTX).find(r => r.kind === 'line')
  expect(line?.kind === 'line' ? [line.right, line.sub, line.marks, line.glyph?.color] : []).toEqual([undefined, undefined, undefined, MOCK.pending])
})

test('D-7 #13 a line on another machine reads open on it, with no dots, no stage count and no press, in both languages', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 's', machine: 'avell' }] }))
  const lines = textOf(v)
  expect(between(lines, 'Em andamento · 1', '')).toEqual(['◐ s', '  aberta em avell'])
  expect(between(textOf(v, EN), 'In progress · 1', '')).toEqual(['◐ s', '  open on avell'])
})

test('D-7 #13 a line on a machine with no name reads open on another machine, in both languages', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 's', machine: '' }] }))
  expect(textOf(v)).toContain('  aberta em outra máquina')
  expect(textOf(v, EN)).toContain('  open on another machine')
})

// ---------------------------------------------------------------- a line on another machine with its state (change-state-other-machine D-4, D-5)
// Invariants: a line open on another machine whose row carries the state its machine answered reads `open on <machine>` and then its stage,
// who acts, the stage count, the marks and the time, drawn from the row's own state only (never the pane's `states` map), with no press, no
// machine row and no error line; its glyph and tint follow who acts, but the Now box, the counts, the owes line and the band never count it as
// waiting for the owner. Layer: `roadmap-panel.ts` and `rows.tsx` (`rowsText`), called directly.

/** The state a remote row carries: the entry its machine answered, with no stage results and no folder, 12 minutes old at the pane's clock. */
const remoteStateOf = (id: string, fields: Partial<StateEntry> = {}): StateEntry =>
  stateOf(id, { root: null, stageResults: null, since: new Date(AT - 12 * MINUTE).toISOString(), ...fields })
const remoteView = (state: StateEntry | null, states: Record<string, StateEntry> = {}, machine = 'avell'): PanelsView =>
  viewOf(ONE({ inProgress: [{ id: 's', machine, phases: 6, state }] }), states)

test('change-state-other-machine AC-5 a line on another machine with a state reads open on it, then its stage and who acts, with the stage count, the marks and the time, in both languages', () => {
  const pt = remoteStateOf('s')
  const card = cardOf(remoteView(pt), CTX, 's')
  expect(card?.sub).toBe('aberta em avell · implementação, fase 2 de 6 · Claude age')
  expect(card?.right).toBe(PT_BR.roadmap.stages(stageCount(pt.stages, pt.stage) ?? -1, pt.stages?.length ?? -1))
  expect(card?.marks).toEqual(stageMarks(pt.stages, pt.stage))
  expect(card?.marks?.length).toBeGreaterThan(0)
  expect(card?.time).toEqual({ text: '12 min', who: 'claude' })
  expect(card?.press).toBeUndefined()
  expect(card?.machine).toBeUndefined()
  const en = remoteStateOf('s', { stageTitle: 'Implementation' })
  const enCard = roadmapRows(remoteView(en), EN, CTX).find((r): r is Extract<Row, { kind: 'line' }> => r.kind === 'line' && r.text === 's')
  expect(enCard?.sub).toBe('open on avell · implementation, phase 2 of 6 · Claude acts')
  expect(enCard?.time).toEqual({ text: '12 min', who: 'claude' })
})

test('change-state-other-machine AC-5 AC-6 a line on another machine waiting for the owner has the accent and the tint, and the Now box, the counts and the owes line do not count it', () => {
  const owner = remoteStateOf('s', { state: 'waiting-for-owner' })
  const withState = remoteView(owner, { a: stateOf('a') })
  const withoutState = remoteView(null, { a: stateOf('a') })
  const card = cardOf(withState, CTX, 's')
  expect(card?.glyph?.color).toBe(MOCK.accent)
  expect(card?.tint).toBe(true)
  expect(card?.sub?.endsWith('você age')).toBe(true)
  const figures = (v: PanelsView): string[] => textOf(v).filter(l => l.startsWith('entregues ') || l.startsWith('quem deve'))
  const lines = textOf(withState)
  expect(lines).toContain(PT_BR.now.nothingWaits)
  expect(figures(withState).some(l => l.includes('esperando você 0'))).toBe(true)
  expect(figures(withState).some(l => l.startsWith('quem deve: você (0)'))).toBe(true)
  expect(figures(withState)).toEqual(figures(withoutState))
  expect(bandLine(withState, PT_BR)).toEqual(bandLine(withoutState, PT_BR))
})

test('change-state-other-machine AC-5 a line on a machine with no name and a state reads open on another machine first', () => {
  const card = cardOf(remoteView(remoteStateOf('s'), {}, ''), CTX, 's')
  expect(card?.sub?.startsWith('aberta em outra máquina · ')).toBe(true)
  const en = roadmapRows(remoteView(remoteStateOf('s'), {}, ''), EN, CTX).find((r): r is Extract<Row, { kind: 'line' }> => r.kind === 'line' && r.text === 's')
  expect(en?.sub?.startsWith('open on another machine · ')).toBe(true)
})

test('change-state-other-machine AC-5 a line on another machine draws its row\'s state only, never the pane\'s states map', () => {
  const row = remoteStateOf('s', { stage: 'proposal', stageTitle: 'Proposta' })
  const card = cardOf(remoteView(row, { s: stateOf('s') }), CTX, 's')
  const alone = cardOf(remoteView(row), CTX, 's')
  expect(card?.sub).toContain('proposta')
  expect(card?.sub).not.toContain('implementação')
  expect(card).toEqual(alone)
})

test('change-state-other-machine AC-5 the real board of D-10 draws the remote cards of aaa and zzz from avel\'s answer', () => {
  const board = valueOf(parseBoard(REMOTE_BOARD_STDOUT))
  const view = viewOf(board)
  const roadmapRow = board.roadmaps[0]?.groups.inProgress.find(r => r.id === 'aaa')
  const outsideRow = board.outside.find(r => r.id === 'zzz')
  for (const [id, row] of [['aaa', roadmapRow], ['zzz', outsideRow]] as const) {
    const state = row?.state
    expect(row?.machine).toBe('avel')
    if (state === null || state === undefined) throw new Error(`the capture carries no state for ${id}`)
    const card = roadmapRows(view, EN, CTX).find((r): r is Extract<Row, { kind: 'line' }> => r.kind === 'line' && r.text === id)
    expect(card?.sub?.startsWith('open on avel · ')).toBe(true)
    expect(card?.sub?.endsWith('you act')).toBe(true)
    expect(card?.right).toBe(EN.roadmap.stages(stageCount(state.stages, state.stage) ?? -1, state.stages?.length ?? -1))
    expect(card?.marks).toEqual(stageMarks(state.stages, state.stage))
    expect(card?.marks?.length).toBeGreaterThan(0)
    expect(card?.press).toBeUndefined()
  }
})

// ---------------------------------------------------------------- the machine row of a card (panels-board-extras 2.4)
// Invariants: every card of this clone under In progress carries a machine row (the name the pane was given, else `this machine`) with
// an Open press that shows that change's panel; its id's press stays `changePress`; a card on another machine has neither; the age is
// the `since` label as before (no new field is read). Layer: `roadmap-panel.ts` and `rows.tsx` (`rowsText`), called directly.

const MESA: RoadmapCtx = { ...CTX, machine: 'mesa-7' }
const cardOf = (v: PanelsView, ctx: RoadmapCtx, id: string): Extract<Row, { kind: 'line' }> | undefined =>
  roadmapRows(v, PT_BR, ctx).find((r): r is Extract<Row, { kind: 'line' }> => r.kind === 'line' && r.text === id)

test('panels-board-extras 2.4 a card of this clone reads its head, sub and marks as before, then its machine and Open, in both languages', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'coordination-panels', phases: 6 }] }), { 'coordination-panels': PANELS })
  const without = textOf(v, PT_BR, CTX)
  const at = without.indexOf('◐ coordination-panels · 10 de 15 etapas ›')
  expect(at).toBeGreaterThan(0)
  const card = (lines: string[]): string[] => lines.slice(at, at + 4)
  const withName = textOf(v, PT_BR, MESA)
  expect(card(withName).slice(0, 3)).toEqual(card(without).slice(0, 3))
  expect(card(withName)[3]).toBe('  mesa-7 · Abrir')
  const en = textOf(v, EN, MESA)
  expect(en[en.findIndex(l => l.startsWith('◐ coordination-panels')) + 3]).toBe('  mesa-7 · Open')
})

test('panels-board-extras 2.4 a card keeps its id\'s change press and its Open press is open:<id> with the same action', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'coordination-panels' }] }), { 'coordination-panels': PANELS })
  const card = cardOf(v, MESA, 'coordination-panels')
  expect(card?.press).toEqual(changePress('coordination-panels'))
  expect(card?.machine?.open?.press).toEqual({ key: 'open:coordination-panels', action: { kind: 'change', id: 'coordination-panels' } })
  expect(openPress('a')).toEqual({ key: 'open:a', action: { kind: 'change', id: 'a' } })
  expect(card?.machine).toMatchObject({ text: 'mesa-7', open: { label: 'Abrir' } })
})

test('panels-board-extras 2.4 with no machine in the context a card reads this machine, in both languages', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'coordination-panels' }] }), { 'coordination-panels': PANELS })
  expect(textOf(v)).toContain('  esta máquina · Abrir')
  expect(textOf(v, EN)).toContain('  this machine · Open')
  expect(cardOf(v, CTX, 'coordination-panels')?.machine?.text).toBe('esta máquina')
})

test('panels-board-extras 2.4 a card whose state was never read carries the row and its press, and no right, sub or marks', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'unread' }] }))
  const card = cardOf(v, MESA, 'unread')
  expect(card?.machine).toEqual({ text: 'mesa-7', open: { label: 'Abrir', press: openPress('unread') } })
  expect([card?.right, card?.sub, card?.marks]).toEqual([undefined, undefined, undefined])
  expect(card?.press).toEqual(changePress('unread'))
})

test('panels-board-extras 2.4 a card on another machine, named or not, has no machine row and no press', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 's', machine: 'avell' }, { id: 't', machine: '' }] }))
  for (const id of ['s', 't']) {
    const card = cardOf(v, MESA, id)
    expect(card).toBeDefined()
    expect(card?.machine).toBeUndefined()
    expect(card?.press).toBeUndefined()
  }
  expect(between(textOf(v, PT_BR, MESA), 'Em andamento · 2', '')).toEqual(['◐ s', '  aberta em avell', '◐ t', '  aberta em outra máquina'])
})

test('panels-board-extras 2.4 AC-5 a card whose state began 12 minutes ago reads the same sub line and time with and without a machine', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'a' }] }), { a: stateOf('a', { since: new Date(AT - 12 * MINUTE).toISOString() }) })
  const bare = cardOf(v, CTX, 'a')
  const named = cardOf(v, MESA, 'a')
  expect(named?.sub).toBe(bare?.sub)
  expect(named?.time).toEqual({ text: '12 min', who: 'claude' })
  expect(named?.time).toEqual(bare?.time)
})

// ---------------------------------------------------------------- D-7 #14 to #17: the other groups

test('D-7 #14 Ready to start: its count, one line per change, the first next in line, in both languages', () => {
  const suite = viewOf(boardOf([{ name: 'suite', groups: { ready: [{ id: 'a' }, { id: 'b' }] } }]))
  expect(between(textOf(suite), 'Prontas para começar · 2', '')).toEqual(['○ a · próxima da fila', '○ b'])
  expect(between(textOf(suite, EN), 'Ready to start · 2', '')).toEqual(['○ a · next in line', '○ b'])
})

test('D-7 #14 an empty group draws its heading with 0 and no line', () => {
  expect(between(textOf(viewOf(ONE({}))), 'Prontas para começar · 0', 'Esperando outra change · 0')).toEqual([''])
})

test('D-7 #15 Waiting for another change: its count and each line with the change it waits for, in both languages', () => {
  const v = viewOf(ONE({ waiting: [{ id: 'coordination-cleanup', waitsFor: 'coordination-panels' }] }))
  expect(between(textOf(v), 'Esperando outra change · 1', '')).toEqual(['○ coordination-cleanup', '  depois de coordination-panels'])
  expect(between(textOf(v, EN), 'Waiting for another change · 1', '')).toEqual(['○ coordination-cleanup', '  after coordination-panels'])
})

test('D-7 #16 Stuck with a line carries its reason, in both languages', () => {
  const v = viewOf(ONE({ stuck: [{ id: 'helper-conductor', reason: 'a pasta dela está num branch com outro nome' }] }))
  expect(between(textOf(v), 'Travadas · 1', '')).toEqual(['◐ helper-conductor', '  a pasta dela está num branch com outro nome'])
  expect(between(textOf(v, EN), 'Stuck · 1', '')).toEqual(['◐ helper-conductor', '  a pasta dela está num branch com outro nome'])
})

test('D-7 #16 an empty Stuck draws its empty line, in both languages', () => {
  expect(between(textOf(viewOf(ONE({}))), 'Travadas · 0', '')).toEqual(['Nenhuma. Uma change travada aparece aqui com o motivo.'])
  expect(between(textOf(viewOf(ONE({})), EN), 'Stuck · 0', '')).toEqual(['None. A stuck change shows here with its reason.'])
})

test('D-7 #17 the Archived fold is folded by default: its count and no id, and its press unfolds that board', () => {
  const lines = textOf(FIXTURE_VIEW)
  expect(lines).toContain('› Arquivadas · 69')
  expect(lines).not.toContain('✓ split-roadmaps')
  const fold = roadmapRows(FIXTURE_VIEW, PT_BR, CTX).find(r => r.kind === 'heading' && r.text === '› Arquivadas' && r.right === '69')
  expect(fold?.kind === 'heading' ? fold.press?.action : undefined).toEqual({ kind: 'unfold', key: 'archived:default' })
})

test('D-7 #17 unfolded with 69 archived: the 20 newest ids, then … and 49 more, in both languages', () => {
  const ctx = { ...CTX, unfolded: { 'archived:default': true } }
  const lines = between(textOf(FIXTURE_VIEW, PT_BR, ctx), '› Arquivadas · 69', '')
  expect(lines).toHaveLength(21)
  expect(lines[0]).toBe('✓ split-roadmaps')
  expect(lines[19]).toBe('✓ stage-ceiling-consecutive')
  expect(lines[20]).toBe('… e 49 mais')
  expect(between(textOf(FIXTURE_VIEW, EN, ctx), '› Archived · 69', '').at(-1)).toBe('… and 49 more')
})

test('D-7 #17 unfolded with 20 archived: every id and no more line', () => {
  const ids = Array.from({ length: 20 }, (_, i) => `c${i}`)
  const v = viewOf(ONE({ archived: ids }, { archived: 20, total: 20 }))
  const lines = between(textOf(v, PT_BR, { ...CTX, unfolded: { 'archived:default': true } }), '› Arquivadas · 20', '')
  expect(lines).toEqual(ids.map(id => `✓ ${id}`))
})

test('D-7 #17 unfolded with 21 archived: 20 ids and … e 1 mais', () => {
  const ids = Array.from({ length: 21 }, (_, i) => `c${i}`)
  const v = viewOf(ONE({ archived: ids }, { archived: 21, total: 21 }))
  const lines = between(textOf(v, PT_BR, { ...CTX, unfolded: { 'archived:default': true } }), '› Arquivadas · 21', '')
  expect(lines).toHaveLength(21)
  expect(lines.at(-1)).toBe('… e 1 mais')
})

// ---------------------------------------------------------------- D-7 #18 to #20, and the lines with no board

test('D-7 #18 every board of the read in order, each next one under a two-row space and the caption Roadmap, in both languages', () => {
  const rows = roadmapRows(FIXTURE_VIEW, PT_BR, CTX)
  const names = ['default', 'compozy', 'coordinator', 'panels', 'suite', 'train']
  const titleAt = names.map(name => rows.findIndex(r => r.kind === 'text' && r.text === name))
  expect(titleAt.every(i => i > 0)).toBe(true)
  expect(titleAt).toEqual([...titleAt].sort((a, b) => a - b))
  for (const at of titleAt.slice(1)) {
    expect(rows[at - 1]).toMatchObject({ kind: 'caption', text: 'Roadmap' })
    expect(rows[at - 2]).toMatchObject({ kind: 'space', rows: 2 })
  }
  expect(rowsText(roadmapRows(FIXTURE_VIEW, EN, CTX)).filter(l => l === 'Roadmap')).toHaveLength(5)
})

test('D-7 #19 the help link is drawn once, after the last board, in both languages', () => {
  const lines = textOf(FIXTURE_VIEW)
  expect(lines.filter(l => l === '› Como usar · comandos')).toHaveLength(1)
  expect(lines.indexOf('› Como usar · comandos')).toBeGreaterThan(lines.lastIndexOf('› Arquivadas · 0'))
  expect(textOf(FIXTURE_VIEW, EN)).toContain('› How to use · commands')
})

// ---------------------------------------------------------------- panels-board-extras 1.3: the counts line and the who-owes line
// Invariants: the counts line is drawn once, over every board, right after the Now box and before the first rounds strip; the who-owes
// line is drawn once, after the last board and an empty line, then the help link's own space; its figures are the Now box's count and
// the working count; with no roadmap neither is drawn.

/** The spec delta's "Two boards": `default` and `alpha`. */
const TWO_BOARDS_VIEW = viewOf(
  boardOf([
    {
      name: 'default',
      archived: 3,
      total: 12,
      groups: {
        inProgress: [{ id: 'a' }, { id: 'w' }, { id: 's', machine: 'avell' }, { id: 'u' }],
        ready: [{ id: 'r1' }, { id: 'r2' }],
        waiting: [{ id: 'x', waitsFor: 'a' }],
        stuck: [{ id: 'k', reason: 'r' }],
      },
    },
    { name: 'alpha', archived: 2, total: 5, groups: { inProgress: [{ id: 'a' }], ready: [{ id: 'r1' }, { id: 'r3' }] } },
  ]),
  { a: stateOf('a'), w: stateOf('w', { state: 'waiting-for-owner' }) },
)
const COUNTS_PT = 'entregues 5 · trabalhando 3 · esperando você 2 · na fila 3 · esperando outra change 1'
const COUNTS_EN = 'delivered 5 · working 3 · waiting for you 2 · in line 3 · waiting on another change 1'

test('panels-board-extras the counts line of two boards reads right after the Now box and before an empty line, in both languages', () => {
  const pt = textOf(TWO_BOARDS_VIEW)
  expect(pt.slice(8, 11)).toEqual(['Responda na conversa. O painel só mostra.', COUNTS_PT, ''])
  expect(pt.filter(l => l === COUNTS_PT)).toHaveLength(1)
  const en = textOf(TWO_BOARDS_VIEW, EN)
  expect(en.slice(8, 11)).toEqual(['Answer in the conversation. The panel only shows.', COUNTS_EN, ''])
  expect(en.filter(l => l === COUNTS_EN)).toHaveLength(1)
})

test('panels-board-extras on the fixture\'s six boards the counts line is line 9, drawn once, before the rounds, and lines 0 to 8 read as before', () => {
  const lines = textOf(FIXTURE_VIEW)
  expect(lines[9]).toBe('entregues 69 · trabalhando 1 · esperando você 2 · na fila 9 · esperando outra change 1')
  expect(lines.filter(l => l.startsWith('entregues '))).toHaveLength(1)
  expect(lines.indexOf(lines[9] ?? '')).toBeLessThan(lines.indexOf('Rodadas · 54 de 58 completas'))
  expect(lines.slice(0, 9)).toEqual([
    'devkit · manager ↻ Atualizar',
    'Esta conversa cuida do roadmap',
    'default',
    '69 de 74 changes arquivadas. Faltam 5.',
    'até 4 changes ao mesmo tempo, nesta execução',
    'Agora · você age',
    '2 changes esperam você',
    'compozy-driver-gaps: a pasta dela está num branch com outro nome',
    'Responda na conversa. O painel só mostra.',
  ])
})

test('panels-board-extras the who-owes line of two boards follows alpha\'s last line and an empty line, then the help link\'s space and the link', () => {
  const pt = textOf(TWO_BOARDS_VIEW)
  const at = pt.indexOf('quem deve: você (2) · agentes (3)')
  expect(at).toBeGreaterThan(0)
  expect(pt[at - 1]).toBe('')
  expect(pt[at - 2]).not.toBe('')
  expect(pt[at + 1]).toBe('')
  expect(pt[at + 2]).toBe('› Como usar · comandos')
  expect(textOf(TWO_BOARDS_VIEW, EN)).toContain('who owes: you (2) · agents (3)')
})

test('panels-board-extras nothing waits: the who-owes line reads you (0) and the two running changes as agents', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'a' }, { id: 'b' }] }), { a: stateOf('a'), b: stateOf('b') })
  expect(textOf(v, EN)).toContain('who owes: you (0) · agents (2)')
})

test('panels-board-extras on the fixture the who-owes figures equal actingCount and the working count', () => {
  const states = { 'coordination-panels': PANELS }
  const counts = boardCounts(FIXTURE, states)
  expect(counts.forYou).toBe(actingCount(FIXTURE, states))
  // the fixture's one outside row is never read: it adds one to the agents figure and nothing to the owner's
  expect(textOf(FIXTURE_VIEW)).toContain(`quem deve: você (${actingCount(FIXTURE, states)}) · agentes (${counts.working + 1})`)
})

test('panels-board-extras a board list with no roadmap draws neither the counts line nor the who-owes line', () => {
  const lines = textOf(viewOf(boardOf([])))
  expect(lines.filter(l => l.startsWith('entregues ') || l.startsWith('quem deve'))).toEqual([])
  const en = textOf(viewOf(boardOf([])), EN)
  expect(en.filter(l => l.startsWith('delivered ') || l.startsWith('who owes'))).toEqual([])
})

// ---------------------------------------------------------------- board-change-outside-roadmaps 2.3: the block of the changes no roadmap lists
// Invariants (AC-6): the block is drawn once, after the last board and before the who-owes line, its heading counting its rows and
// followed by its note; each row is drawn as an In-progress line under its own key, so a row of this clone presses to its change's
// panel and carries the machine row, and a row on another machine reads `aberta em <machine>` with none; with no row nothing is drawn.
// Layer: `roadmap-panel.ts` and `rows.tsx` (`rowsText`), called directly.

/** `TWO_BOARDS_VIEW`'s boards with these rows under `outside`, and its states read with these more. */
const OUTSIDE_BOARD = TWO_BOARDS_VIEW.boards?.value
const outsideViewOf = (outside: Board['outside'], states: Record<string, StateEntry> = {}): PanelsView => {
  if (OUTSIDE_BOARD === undefined) throw new Error('no board')
  return viewOf({ ...OUTSIDE_BOARD, outside }, { a: stateOf('a'), w: stateOf('w', { state: 'waiting-for-owner' }), ...states })
}
const LOOSE = { id: 'o1', machine: null, phases: null, state: null }
const AVELL = { id: 'av', machine: 'avell', phases: null, state: null }
const OWES_PT = 'quem deve: você (2) · agentes (5)'

test('outside P-4 the block follows alpha\'s last line and precedes the who-owes line, its heading counting the rows, in both languages', () => {
  const v = outsideViewOf([LOOSE, { ...LOOSE, id: 'o2' }])
  const pt = textOf(v)
  const at = pt.indexOf('Fora dos roadmaps · 2')
  expect(at).toBeGreaterThan(0)
  expect(pt.slice(at - 2, at)).toEqual(['› Arquivadas · 2', ''])
  expect(pt.slice(at, at + 4)).toEqual(['Fora dos roadmaps · 2', 'Changes não terminadas que nenhum roadmap lista', '◐ o1', '  esta máquina · Abrir'])
  expect(pt.indexOf(OWES_PT)).toBeGreaterThan(pt.indexOf('◐ o2'))
  expect(pt.filter(l => l.startsWith('Fora dos roadmaps'))).toHaveLength(1)
  const en = textOf(v, EN)
  expect(en.slice(en.indexOf('Outside the roadmaps · 2'), en.indexOf('Outside the roadmaps · 2') + 2)).toEqual(['Outside the roadmaps · 2', 'Unfinished changes that no roadmap lists'])
  expect(en.indexOf('who owes: you (2) · agents (5)')).toBeGreaterThan(en.indexOf('Outside the roadmaps · 2'))
  const heading = roadmapRows(v, PT_BR, CTX).find(r => r.kind === 'heading' && r.key === 'outside:heading')
  expect(heading?.kind === 'heading' ? heading.right : undefined).toBe('2')
})

test('outside P-5 a row of this clone is the line In progress gives, but its key: a read card, a never-read card and the machine row', () => {
  const read = stateOf('o1', { state: 'waiting-for-owner' })
  const v = outsideViewOf([LOOSE, { ...LOOSE, id: 'o2' }], { o1: read })
  const outside = cardOf(v, CTX, 'o1')
  const onBoard = cardOf(viewOf(ONE({ inProgress: [{ id: 'o1' }] }), { o1: read }), CTX, 'o1')
  expect(outside).toBeDefined()
  expect(outside?.key).toBe('outside:line:o1')
  expect({ ...outside, key: '' }).toEqual({ ...onBoard, key: '' })
  expect(outside?.tint).toBe(true)
  const unread = cardOf(v, CTX, 'o2')
  expect(unread?.key).toBe('outside:line:o2')
  expect(unread?.machine).toEqual({ text: 'esta máquina', open: { label: 'Abrir', press: openPress('o2') } })
  expect([unread?.right, unread?.sub, unread?.marks]).toEqual([undefined, undefined, undefined])
})

test('outside P-6 the outside line and its Abrir press show that change\'s panel', () => {
  const card = cardOf(outsideViewOf([LOOSE]), CTX, 'o1')
  expect(card?.press).toEqual(changePress('o1'))
  expect(card?.press).toEqual({ key: 'change:o1', action: { kind: 'change', id: 'o1' } })
  expect(card?.machine?.open?.press).toEqual({ key: 'open:o1', action: { kind: 'change', id: 'o1' } })
})

test('outside P-7 a row on avell reads aberta em avell with no press and no machine row, in both languages', () => {
  const v = outsideViewOf([AVELL])
  const card = cardOf(v, CTX, 'av')
  expect(card?.key).toBe('outside:line:av')
  expect([card?.press, card?.machine]).toEqual([undefined, undefined])
  expect(between(textOf(v), 'Fora dos roadmaps · 1', '')).toEqual(['Changes não terminadas que nenhum roadmap lista', '◐ av', '  aberta em avell'])
  expect(between(textOf(v, EN), 'Outside the roadmaps · 1', '')).toEqual(['Unfinished changes that no roadmap lists', '◐ av', '  open on avell'])
})

test('outside P-8 with outside empty or missing no row of the block is drawn and the text is the text without it', () => {
  const without = valueOf(parseBoard(JSON.stringify({ version: 1, roadmaps: [{ name: 'default', groups: {} }], invalid: [] })))
  const empty = valueOf(parseBoard(JSON.stringify({ version: 1, roadmaps: [{ name: 'default', groups: {} }], invalid: [], outside: [] })))
  for (const board of [without, empty]) {
    const v = viewOf(board)
    expect(roadmapRows(v, PT_BR, CTX).filter(r => r.key.startsWith('outside'))).toEqual([])
    expect(textOf(v).filter(l => l.startsWith('Fora dos roadmaps') || l.startsWith('Changes não terminadas'))).toEqual([])
  }
  expect(textOf(viewOf(without))).toEqual(textOf(viewOf(empty)))
})

// Invariants (AC-7): the who-owes line counts the outside changes too (one waiting for the owner in n, any other in m, an archived one in
// neither); the five counts, the Now box and the band count the roadmaps only. Layer: `roadmapRows` and `bandLine`, called directly.

/** `TWO_BOARDS_VIEW`'s four outside rows: o1 waits for the owner, o2 runs, o3 was never read, o4 is open on avell. */
const OWING = [LOOSE, { ...LOOSE, id: 'o2' }, { ...LOOSE, id: 'o3' }, { ...LOOSE, id: 'o4', machine: 'avell' }]
const OWING_STATES = { o1: stateOf('o1', { state: 'waiting-for-owner' }), o2: stateOf('o2', { state: 'running' }) }

test('outside P-19 the who-owes line of Two boards with o1 to o4 reads you (3) and agents (6), in both languages', () => {
  const v = outsideViewOf(OWING, OWING_STATES)
  expect(textOf(v)).toContain('quem deve: você (3) · agentes (6)')
  expect(textOf(v, EN)).toContain('who owes: you (3) · agents (6)')
})

test('change-state-other-machine AC-5 AC-6 an outside row on avell waiting for the owner draws its state, and the owes line counts it among the agents', () => {
  const owner = remoteStateOf('av', { state: 'waiting-for-owner' })
  const av = { ...AVELL, phases: 6, state: owner }
  const v = outsideViewOf([av], OWING_STATES)
  const card = cardOf(v, CTX, 'av')
  expect(card?.sub?.startsWith('aberta em avell · ')).toBe(true)
  expect(card?.sub?.endsWith('você age')).toBe(true)
  expect(card?.glyph?.color).toBe(MOCK.accent)
  expect(card?.tint).toBe(true)
  expect(card?.press).toBeUndefined()
  expect(card?.machine).toBeUndefined()
  // the owes line of Two boards with that row alone reads you (2) and agents (4): the row is an agent whatever its state says
  expect(textOf(v)).toContain('quem deve: você (2) · agentes (4)')
  // the same row among the four of OWING, only o4 (on avell) carrying that state
  const four = outsideViewOf(OWING.map(o => (o.id === 'o4' ? { ...o, phases: 6, state: remoteStateOf('o4', { state: 'waiting-for-owner' }) } : o)), OWING_STATES)
  const bare = outsideViewOf(OWING, OWING_STATES)
  const figures = (view: PanelsView): string[] => textOf(view).filter(l => l.startsWith('entregues ') || l.startsWith('quem deve'))
  expect(figures(four)).toEqual(figures(bare))
  expect(textOf(four).slice(0, 9)).toEqual(textOf(bare).slice(0, 9))
  expect(bandLine(four, PT_BR)).toEqual(bandLine(bare, PT_BR))
})

test('outside P-20 the counts line, the Now box and the band read the same with outside changes', () => {
  const without = outsideViewOf([], OWING_STATES)
  const withRows = outsideViewOf(OWING, OWING_STATES)
  const countsOf = (v: PanelsView): string[] => textOf(v).filter(l => l.startsWith('entregues '))
  expect(countsOf(withRows)).toEqual([COUNTS_PT])
  expect(countsOf(withRows)).toEqual(countsOf(without))
  expect(textOf(withRows).slice(0, 9)).toEqual(textOf(without).slice(0, 9))
  expect(bandLine(withRows, PT_BR)).toEqual(bandLine(without, PT_BR))
})

test('outside P-11 on the fixture the block sits after the last board and before the who-owes line', () => {
  const lines = textOf(FIXTURE_VIEW)
  const at = lines.indexOf('Fora dos roadmaps · 1')
  const lastBoardEnd = lines.map(l => l.startsWith('› Arquivadas')).lastIndexOf(true)
  expect(at).toBeGreaterThan(lastBoardEnd)
  expect(lines.slice(at, at + 3)).toEqual(['Fora dos roadmaps · 1', 'Changes não terminadas que nenhum roadmap lista', '◐ roadmap-run-preopens-sessions'])
  expect(lines.findIndex(l => l.startsWith('quem deve'))).toBeGreaterThan(at + 2)
})

test('panels-board-extras one board with its Archived unfolded lists its ids, an empty line, then the who-owes line', () => {
  const v = viewOf(ONE({ archived: ['c1', 'c2'], inProgress: [{ id: 'a' }] }, { archived: 2, total: 3 }), { a: stateOf('a') })
  const lines = textOf(v, PT_BR, { ...CTX, unfolded: { 'archived:default': true } })
  const at = lines.indexOf('quem deve: você (0) · agentes (1)')
  expect(at).toBeGreaterThan(0)
  expect(lines.slice(at - 3, at)).toEqual(['✓ c1', '✓ c2', ''])
})

test('D-7 #20 the footer: updated and next, in whole minutes, in both languages', () => {
  expect(textOf(FIXTURE_VIEW).at(-1)).toBe('Atualizado agora · próxima em 5 min')
  expect(textOf(FIXTURE_VIEW, PT_BR, { ...CTX, now: AT + 2 * MINUTE + 5_000 }).at(-1)).toBe('Atualizado há 2 min · próxima em 3 min')
  expect(textOf(FIXTURE_VIEW, EN, { ...CTX, now: AT + 2 * MINUTE + 5_000 }).at(-1)).toBe('Updated 2 min ago · next in 3 min')
})

test('D-7 #20 the footer while a read is under way, and while the reads are paused, in both languages', () => {
  expect(textOf(FIXTURE_VIEW, PT_BR, { ...CTX, busy: true }).at(-1)).toBe('Atualizando…')
  expect(textOf(FIXTURE_VIEW, EN, { ...CTX, busy: true }).at(-1)).toBe('Updating…')
  const paused = { ...FIXTURE_VIEW, pausedUntil: AT + 15 * MINUTE }
  expect(textOf(paused).at(-1)).toBe('Leituras pausadas: o GitHub limitou as chamadas. Voltam em 15 min.')
  expect(textOf(paused, EN).at(-1)).toBe('Reads paused: GitHub limited the calls. Back in 15 min.')
})

test('D-7 before any read the panel is its title and the not-read footer', () => {
  expect(textOf({ kind: 'report', errors: { states: {} } })).toEqual(['devkit · manager ↻ Atualizar', '', 'Nada lido ainda.'])
})

test('D-7 a project with no roadmap reads it has none, in both languages', () => {
  const v = viewOf(boardOf([]))
  expect(textOf(v)[1]).toBe('Este projeto não tem roadmap')
  expect(textOf(v, EN)[1]).toBe('This project has no roadmap')
})

test('D-7 an invalid roadmap file is one line naming it, in both languages', () => {
  const v = viewOf(valueOf(parseBoard(JSON.stringify({ version: 1, roadmaps: [], invalid: ['openspec/roadmaps/Beta.md'] }))))
  expect(textOf(v)).toContain('Roadmap inválido: openspec/roadmaps/Beta.md')
  expect(textOf(v, EN)).toContain('Invalid roadmap: openspec/roadmaps/Beta.md')
})

test('D-7 the board\'s error line is drawn under the title, above the last good boards, in both languages', () => {
  const v = { ...FIXTURE_VIEW, errors: { board: { kind: 'failed', line: 'boom' }, states: {} } } satisfies PanelsView
  expect(textOf(v).slice(1, 3)).toEqual(['Não foi possível ler o roadmap: boom', 'Esta conversa cuida do roadmap'])
  expect(textOf(v, EN)[1]).toBe('Could not read the roadmap: boom')
})

test('D-7 a state\'s error line is drawn right above that change\'s line, which keeps its last good state, in both languages', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'a' }, { id: 'b' }] }), { a: stateOf('a'), b: stateOf('b') }, { errors: { states: { b: { kind: 'failed', line: 'boom' } } } })
  const lines = textOf(v)
  const at = lines.indexOf('◐ b · 10 de 15 etapas ›')
  expect(lines[at - 1]).toBe('Não foi possível ler o estado de b: boom')
  expect(textOf(v, EN)).toContain('Could not read the state of b: boom')
})

// ---------------------------------------------------------------- D-11: the band

/** `tasks.md` read as five phases, 21 of 23 tasks done. */
const PHASES: PanelsPhases = {
  phases: [1, 2, 3, 4, 5].map(n => ({ n, title: `p${n}`, done: n === 5 ? 2 : 5, total: n === 5 ? 4 : 5, open: [], gate: null })),
  done: 21,
  total: 23,
}

test('D-11 #1 the change line: id, stage, phase of the phases, tasks done of total and who acts, its glyph green, in both languages', () => {
  const own = { id: 'feat', state: { at: AT, value: stateOf('feat', { phase: 5 }) }, phases: PHASES }
  const v = viewOf(FIXTURE, {}, { own })
  expect(bandLine(v, PT_BR)).toEqual({ glyph: { char: '◐', color: MOCK.done }, text: 'feat · implementação, fase 5 de 5 · 21 de 23 tarefas · Claude age' })
  const en = viewOf(FIXTURE, {}, { own: { ...own, state: { at: AT, value: stateOf('feat', { phase: 5, stageTitle: 'Implementation' }) } } })
  expect(bandLine(en, EN).text).toBe('feat · implementation, phase 5 of 5 · 21 of 23 tasks · Claude acts')
})

test('D-11 #1 the change line of a change waiting for the owner reads you act, its glyph the accent', () => {
  const own = { id: 'feat', state: { at: AT, value: stateOf('feat', { phase: 5, state: 'waiting-for-owner' }) }, phases: PHASES }
  expect(bandLine(viewOf(FIXTURE, {}, { own }), PT_BR)).toEqual({ glyph: { char: '◐', color: MOCK.accent }, text: 'feat · implementação, fase 5 de 5 · 21 de 23 tarefas · você age' })
})

test('D-11 #1 without the phases (a failed or rootless read) the change line leaves the bracket out, in both languages', () => {
  const own = { id: 'feat', state: { at: AT, value: stateOf('feat', { phase: 5, stageTitle: 'Implementation' }) } }
  expect(bandLine(viewOf(FIXTURE, {}, { own }), PT_BR).text).toBe('feat · implementation · Claude age')
  expect(bandLine(viewOf(FIXTURE, {}, { own }), EN).text).toBe('feat · implementation · Claude acts')
})

test('D-11 #1 a state with no phase leaves the bracket out', () => {
  const own = { id: 'feat', state: { at: AT, value: stateOf('feat', { phase: null, stage: 'design', stageTitle: 'Design' }) }, phases: PHASES }
  expect(bandLine(viewOf(FIXTURE, {}, { own }), PT_BR).text).toBe('feat · design · Claude age')
})

test('D-11 #1 a state with no stage title reads its reason in the stage\'s place', () => {
  const own = { id: 'feat', state: { at: AT, value: stateOf('feat', { phase: null, stage: null, stageTitle: null, stages: null }) } }
  expect(bandLine(viewOf(FIXTURE, {}, { own }), PT_BR).text).toBe('feat · pronta, esperando alguém continuar · Claude age')
})

test('D-11 #1 the session\'s change with no state read is its glyph and id alone', () => {
  expect(bandLine(viewOf(FIXTURE, {}, { own: { id: 'feat' } }), PT_BR)).toEqual({ glyph: { char: '◐', color: MOCK.pending }, text: 'feat' })
})

test('D-11 #2 the roadmap line sums every board of the fixture: in progress, waiting for you and archived of total, its glyph the accent', () => {
  expect(bandLine(FIXTURE_VIEW, PT_BR)).toEqual({ glyph: { char: '◐', color: MOCK.accent }, text: 'roadmap · 1 em andamento · 2 esperam você · 69 de 86 arquivadas' })
  expect(bandLine(FIXTURE_VIEW, EN).text).toBe('roadmap · 1 in progress · 2 wait for you · 69 of 86 archived')
})

test('D-11 #2 with nothing waiting the roadmap line says so and its glyph is green, in both languages', () => {
  const v = viewOf(boardOf([{ name: 'default', archived: 68, total: 86, groups: { inProgress: [{ id: 'a' }] } }]), { a: stateOf('a') })
  expect(bandLine(v, PT_BR)).toEqual({ glyph: { char: '◐', color: MOCK.done }, text: 'roadmap · 1 em andamento · nada espera você · 68 de 86 arquivadas' })
  expect(bandLine(v, EN).text).toBe('roadmap · 1 in progress · nothing waits for you · 68 of 86 archived')
})

test('D-11 #2 one change waiting reads 1 waits for you, in both languages', () => {
  const v = viewOf(ONE({ stuck: [{ id: 'k', reason: 'r' }] }))
  expect(bandLine(v, PT_BR).text).toBe('roadmap · 0 em andamento · 1 espera você · 1 de 3 arquivadas')
  expect(bandLine(v, EN).text).toBe('roadmap · 0 in progress · 1 waits for you · 1 of 3 archived')
})

test('D-11 before any read the band is ◐ devkit with no glyph of its own', () => {
  expect(bandLine({ kind: 'report', errors: { states: {} } }, PT_BR)).toEqual({ text: '◐ devkit' })
  expect(bandLine({ kind: 'report', errors: { states: {} } }, EN)).toEqual({ text: '◐ devkit' })
})

test('D-11 after a read that gave no board, with no session change, the band stays ◐ devkit', () => {
  expect(bandLine(viewOf(undefined), PT_BR)).toEqual({ text: '◐ devkit' })
})

// ---------------------------------------------------------------- D-8: the change panel

/** compozy-driver-gaps's stage results in each language (D-19), for the 15 stages of the state: titles and reasons in pt-BR, and in English. */
const RESULTS_NA = resultsOfCapture(FLOW_NOT_APPLICABLE_STDOUT, PANELS.stages ?? [])
const RESULTS_NA_EN = resultsOfCapture(FLOW_NOT_APPLICABLE_STDOUT_EN, PANELS.stages ?? [])
/** The results of the panel's language: no case renders one language over the other's capture. */
const resultsIn = (lang: Lang): PanelsStageResult[] => (lang === 'en' ? RESULTS_NA_EN : RESULTS_NA)
/** The pt-BR capture's own reason of its not-applicable stage, and of its review stage. */
const NA_REASON = RESULTS_NA.find(s => s.id === 'mockup')?.reason ?? ''
const REVIEW_REASON = RESULTS_NA.find(s => s.id === 'review')?.reason ?? ''
/** compozy-driver-gaps's `tasks.md`: five phases, 21 of 23 tasks, phase 5 open with 5.1 and 5.2, its gate 5.9 ticked. */
const TASKS = readPhases(TASKS_TEXT)
const PROJECT = readProject(CONFIG_TEXT)
const GAPS_ROOT = '/w/.claude/worktrees/compozy-driver-gaps-mac-proof'
const GAPS_FOLDER = `${GAPS_ROOT}/openspec/changes/compozy-driver-gaps`
/** The mock's change: compozy-driver-gaps at its implementation, phase 5, in its worktree of another branch name, its stage results the pt-BR capture's. */
const GAPS = stateOf('compozy-driver-gaps', { phase: 5, root: GAPS_ROOT, branch: 'compozy-driver-gaps-mac-proof', stageResults: RESULTS_NA })
const SUMMARY = 'carries on the CompozyOS driver what compozy-driver left out'
/** The stage results of compozy-driver-gaps with these stages' fields changed. */
const resultsWith = (changes: Record<string, Partial<PanelsStageResult>>, base: PanelsStageResult[] = RESULTS_NA): PanelsStageResult[] =>
  base.map(s => ({ ...s, ...(changes[s.id] ?? {}) }))
/** What a test changes of the shown change; `stageResults` are those of the state it reads (`null`: a state that carries none). */
type ChangeArg = Partial<PanelsChange> & { stageResults?: PanelsStageResult[] | null }
/** The fixture's six boards with the shown change read: the session's own by default, every read of D-4 step 3 landed, its stage
 * results, which come in its state, the capture of `lang`. */
const changeView = (change: ChangeArg = {}, extra: Partial<PanelsView> = {}, lang: Lang = 'pt-BR'): PanelsView => {
  const { stageResults, ...rest } = change
  const given = rest.state
  const state =
    'state' in rest
      ? given !== undefined && stageResults !== undefined
        ? { ...given, value: { ...given.value, stageResults } }
        : given
      : { at: AT, value: { ...GAPS, stageResults: stageResults === undefined ? resultsIn(lang) : stageResults } }
  return viewOf(FIXTURE, {}, { project: PROJECT, change: { id: 'compozy-driver-gaps', isSession: true, phases: TASKS, summary: SUMMARY, ...rest, state }, ...extra })
}
const changeText = (v: PanelsView, text = PT_BR, ctx: RoadmapCtx = CTX): string[] => rowsText(changeRows(v, text, ctx))
/** The change view over the English capture, for an English render. */
const changeViewEn = (change: ChangeArg = {}, extra: Partial<PanelsView> = {}): PanelsView => changeView(change, extra, 'en')
/** The change view of a change whose state was not read: no state, and the read's error. */
const unreadView = (error: PanelsView['errors']['change'] = { kind: 'failed', line: 'boom' }): PanelsView => ({
  ...changeView({ state: undefined, phases: undefined, summary: undefined }),
  errors: { states: {}, ...(error !== undefined ? { change: error } : {}) },
})
/** The rows of a kind, the box's rows included. */
const rowsOfKind = <K extends Row['kind']>(rows: readonly Row[], kind: K): Extract<Row, { kind: K }>[] =>
  flat(rows).filter((r): r is Extract<Row, { kind: K }> => r.kind === kind)
const lineOf = (rows: readonly Row[], text: string): Extract<Row, { kind: 'line' }> | undefined => rowsOfKind(rows, 'line').find(l => l.text === text)
/** The line of `text` whose press opens a document (D-8 #14, D-9 #14, D-20). */
const docLineOf = (rows: readonly Row[], text: string): Extract<Row, { kind: 'line' }> | undefined =>
  rowsOfKind(rows, 'line').find(l => l.text === text && l.press?.action.kind === 'document')
/** No line of the rows carries a `link` field (D-20: the pane draws no Link). */
const linkFields = (rows: readonly Row[]): unknown[] => flat(rows).filter(r => 'link' in r)

test('D-8 #1 the title bar reads devkit · tech lead with the Refresh button, in both languages', () => {
  expect(changeText(changeView())[0]).toBe('devkit · tech lead ↻ Atualizar')
  expect(changeText(changeViewEn(), EN)[0]).toBe('devkit · tech lead ↻ Refresh')
  const [title] = changeRows(changeView(), PT_BR, CTX)
  expect(title?.kind === 'title' ? title.button?.press.action : undefined).toEqual({ kind: 'refresh' })
})

test('D-8 #2 to #6 the session\'s change: caption, id, summary, repository and branch, driver and delivery, in both languages', () => {
  expect(changeText(changeView()).slice(1, 6)).toEqual([
    'Esta conversa conduz',
    'compozy-driver-gaps',
    SUMMARY,
    'w · branch compozy-driver-gaps-mac-proof',
    'motor Claude · entrega trunk com merge automático',
  ])
  expect(changeText(changeViewEn(), EN).slice(1, 6)).toEqual([
    'This conversation runs',
    'compozy-driver-gaps',
    SUMMARY,
    'w · branch compozy-driver-gaps-mac-proof',
    'Claude driver · trunk with automatic merge delivery',
  ])
})

test('D-8 #2 a pressed change, not the session\'s, has the caption Change, in both languages', () => {
  expect(changeText(changeView({ isSession: false }))[1]).toBe('Change')
  expect(changeText(changeViewEn({ isSession: false }), EN)[1]).toBe('Change')
})

test('D-8 #4 with no summary in the proposal there is no summary line', () => {
  expect(changeText(changeView({ summary: undefined })).slice(1, 5)).toEqual([
    'Esta conversa conduz',
    'compozy-driver-gaps',
    'w · branch compozy-driver-gaps-mac-proof',
    'motor Claude · entrega trunk com merge automático',
  ])
})

test('D-8 #5 the repository is the project above a worktree, and the root itself outside one', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, root: '/src/devkit', branch: 'feat' } } })
  expect(changeText(v)[4]).toBe('devkit · branch feat')
})

test('D-8 #6 the driver and delivery words follow the config: CompozyOS and two pull requests, in both languages', () => {
  const v = changeView({}, { project: readProject(CONFIG_E2E_TWO_PRS_TEXT) })
  expect(changeText(v)[5]).toBe('motor CompozyOS · entrega dois pull requests')
  expect(changeText(changeViewEn({}, { project: readProject(CONFIG_E2E_TWO_PRS_TEXT) }), EN)[5]).toBe('CompozyOS driver · two pull requests delivery')
})

test('D-8 #7 to #9 the Now box when Claude acts: the stage with its phase, the role and the next three stages, nothing waits, in pt-BR', () => {
  const lines = changeText(changeView())
  const at = lines.indexOf('Agora · Claude age')
  expect(at).toBeGreaterThan(0)
  expect(lines.slice(at + 1, at + 4)).toEqual([
    'Implementação, fase 5 de 5',
    'O tdd-implementer está nesta etapa. Depois: demonstração, revisão de código e entrega.',
    'Nada espera você agora.',
  ])
  expect(rowsOfKind(changeRows(changeView(), PT_BR, CTX), 'box')).toHaveLength(1)
})

test('D-8 #7 to #9 the Now box when Claude acts, in English', () => {
  const v = changeViewEn({ state: { at: AT, value: { ...GAPS, stageTitle: 'Implementation' } }, stageResults: RESULTS_NA_EN })
  const lines = changeText(v, EN)
  const at = lines.indexOf('Now · Claude acts')
  expect(lines.slice(at + 1, at + 4)).toEqual([
    'Implementation, phase 5 of 5',
    'The tdd-implementer is at this stage. Then: demonstration, code review and delivery.',
    'Nothing waits for you now.',
  ])
})

test('D-8 #7 to #9 the Now box when the owner acts: you act, the state\'s reason and the answer-in-the-conversation foot, in both languages', () => {
  const owner = { at: AT, value: { ...GAPS, state: 'waiting-for-owner', reason: { code: 'x', text: 'espera a aprovação do plano' } } }
  const lines = changeText(changeView({ state: owner }))
  const at = lines.indexOf('Agora · você age')
  expect(lines.slice(at + 1, at + 4)).toEqual(['Implementação, fase 5 de 5', 'espera a aprovação do plano', 'Responda na conversa. O painel só mostra.'])
  const en = changeText(changeViewEn({ state: owner }), EN)
  expect(en.slice(en.indexOf('Now · you act') + 2, en.indexOf('Now · you act') + 4)).toEqual(['espera a aprovação do plano', 'Answer in the conversation. The panel only shows.'])
})

test('D-8 #8 a state with no phase has no phase part in the Now headline', () => {
  const lines = changeText(changeView({ state: { at: AT, value: { ...GAPS, phase: null } } }))
  expect(lines[lines.indexOf('Agora · Claude age') + 1]).toBe('Implementação')
})

test('D-8 #10 #11 one stage row per stage of the state: ✓ passed, – not applicable with its reason, ● the current with its phase and tasks, ○ the rest', () => {
  expect(between(changeText(changeView()), 'Etapas · 10 de 15', '')).toEqual([
    '✓ Abrir a change',
    '✓ Requisitos · grill',
    `– Mock-up de tela · ${NA_REASON}`,
    '✓ Decisões e ADRs',
    '✓ Proposta',
    '✓ Specs',
    '✓ Design',
    '✓ Tarefas · 5 fases, 23 tarefas',
    '✓ Revisão do plano · na 2ª tentativa',
    '✓ Aprovação do dono',
    '● Implementação · fase 5 de 5 · 21 de 23 tarefas ›',
    '○ Demonstração',
    '○ Revisão de código',
    '○ Entrega',
    '○ Retro e arquivo',
  ])
})

test('D-8 #10 #11 the stage rows in English', () => {
  const rows = between(changeText(changeViewEn(), EN), 'Stages · 10 of 15', '')
  expect(rows[7]).toBe('✓ Tasks · 5 phases, 23 tasks')
  expect(rows[8]).toBe('✓ Plan readiness · on attempt 2')
  expect(rows[10]).toBe('● Implementation · phase 5 of 5 · 21 of 23 tasks ›')
})

test('D-8 #11 D-19 in English a not-applicable stage reads the English capture\'s title and reason', () => {
  const rows = between(changeText(changeViewEn(), EN), 'Stages · 10 of 15', '')
  expect(rows[2]).toBe('– Screen mock-up · the change was already past the proposal when this stage arrived')
  expect(rows[1]).toBe('✓ Requirements · grill')
})

test('D-8 #11 the current stage row is tinted, its glyph the accent, and its press opens the stage detail; the others are not pressable', () => {
  const rows = changeRows(changeView(), PT_BR, CTX)
  const current = lineOf(rows, 'Implementação')
  expect(current?.tint).toBe(true)
  expect(current?.glyph?.color).toBe(MOCK.accent)
  expect(current?.press?.action).toEqual({ kind: 'stage' })
  expect(lineOf(rows, 'Design')?.press).toBeUndefined()
  expect(lineOf(rows, 'Design')?.glyph?.color).toBe(MOCK.done)
  expect(lineOf(rows, 'Mock-up de tela')?.glyph?.color).toBe(MOCK.dim)
  expect(lineOf(rows, 'Entrega')?.glyph?.color).toBe(MOCK.pending)
})

test('D-8 #11 a current stage that is not the implementation has no phase fact, and its row still opens the stage detail', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, stage: 'review', stageTitle: 'Revisão', phase: null } } })
  const rows = changeRows(v, PT_BR, CTX)
  expect(between(rowsText(rows), 'Etapas · 12 de 15', '')[12]).toBe('● Revisão de código')
  expect(lineOf(rows, 'Revisão de código')?.press?.action).toEqual({ kind: 'stage' })
})

test('D-8 #11 a failed and a stale stage read their state word, in both languages', () => {
  const v = changeView({ stageResults: resultsWith({ design: { state: 'failed' }, specs: { state: 'stale' } }) })
  expect(changeText(v)).toContain('○ Design · falhou')
  expect(changeText(v)).toContain('○ Specs · desatualizada')
  const en = changeViewEn({ stageResults: resultsWith({ design: { state: 'failed' }, specs: { state: 'stale' } }, RESULTS_NA_EN) })
  expect(changeText(en, EN)).toContain('○ Design · failed')
  expect(changeText(en, EN)).toContain('○ Specs · stale')
})

test('D-8 #11 a stage the stage results list and the state does not has no row', () => {
  const lines = changeText(changeView())
  expect(lines.some(l => l.includes('Testes unitários') || l.includes('Testes E2E'))).toBe(false)
})

test('D-8 #11 before the stage results are read the rows follow the state alone, titled by their ids', () => {
  const rows = between(changeText(changeView({ stageResults: null })), 'Etapas · 10 de 15', '')
  expect(rows.slice(7, 12)).toEqual(['✓ tasks · 5 fases, 23 tarefas', '✓ readiness', '✓ approval', '● implementation · fase 5 de 5 · 21 de 23 tarefas ›', '○ evidence'])
})

test('D-8 a change with no stage list draws the line that its stages cannot be read and no count, in both languages', () => {
  const v = changeView({ state: { at: AT, value: NO_STAGES } })
  const lines = changeText(v)
  expect(lines).toContain('As etapas desta change não podem ser lidas.')
  expect(lines.some(l => /^Etapas · /.test(l))).toBe(false)
  expect(lines.some(l => l.startsWith('✓ ') || l.startsWith('● '))).toBe(false)
  expect(changeText(changeViewEn({ state: { at: AT, value: NO_STAGES } }), EN)).toContain("This change's stages cannot be read.")
})

/** The panel of a change whose state was not read: its header, the one line, the roadmap and help links, the footer; no stage row. */
const unreadLines = (v: PanelsView, text = PT_BR): string[] => changeText(v, text)
test('D-8 a failed state read draws the failed-read line and no Now box, stage rows, agents or documents, in both languages', () => {
  const lines = unreadLines(unreadView())
  expect(lines).toContain('Não foi possível ler a change compozy-driver-gaps: boom')
  expect(lines.some(l => l.startsWith('Agora') || l.startsWith('Etapas') || l.startsWith('Subagentes') || l === 'Documentos')).toBe(false)
  expect(lines).toContain('› Roadmap · 69 de 86 arquivadas')
  expect(unreadLines(unreadView(), EN)).toContain('Could not read the change compozy-driver-gaps: boom')
})

test('D-8 a state read past its time limit draws the line naming the change and the limit, and no stage rows, in both languages', () => {
  const lines = unreadLines(unreadView({ kind: 'timeout', seconds: 30 }))
  expect(lines).toContain('A leitura do estado de compozy-driver-gaps passou do limite de 30 s')
  expect(lines.some(l => l.startsWith('Etapas'))).toBe(false)
  expect(unreadLines(unreadView({ kind: 'timeout', seconds: 30 }), EN)).toContain('The read of the state of compozy-driver-gaps passed its 30 s limit')
})

test('D-8 a state answer of a newer devkit-openspec draws the newer line and no stage rows', () => {
  const lines = unreadLines(unreadView({ kind: 'newer' }))
  expect(lines).toContain('O devkit-openspec é mais novo que este painel.')
  expect(lines.some(l => l.startsWith('Etapas'))).toBe(false)
})

test('D-8 a failed state read with an earlier answer still draws the failed-read line and no stage rows', () => {
  const v: PanelsView = { ...changeView(), errors: { states: {}, change: { kind: 'failed', line: 'boom' } } }
  const lines = changeText(v)
  expect(lines).toContain('Não foi possível ler a change compozy-driver-gaps: boom')
  expect(lines.some(l => l.startsWith('Etapas') || l.startsWith('Agora'))).toBe(false)
})

test('D-8 a state answer with no root draws that the change has no worktree on this clone, and no stage rows, in both languages', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, root: null } }, stageResults: null, phases: undefined })
  const lines = changeText(v)
  expect(lines).toContain('A change compozy-driver-gaps não tem worktree neste clone.')
  expect(lines.some(l => l.startsWith('Etapas') || l.startsWith('Agora'))).toBe(false)
  expect(changeText(changeViewEn({ state: { at: AT, value: { ...GAPS, root: null } }, stageResults: null, phases: undefined }), EN)).toContain('The change compozy-driver-gaps has no worktree on this clone.')
})

test('D-8 #12 #13 the agents: the three newest roles with their stage and state, the rest folded, the owner never listed, in pt-BR', () => {
  const rows = changeRows(changeView(), PT_BR, CTX)
  expect(between(rowsText(rows), 'Subagentes · 1 rodando', '')).toEqual([
    '● tdd-implementer · implementação · rodando ›',
    '✓ plan-readiness-reviewer · revisão do plano · aprovou na 2ª',
    '✓ change-planner · tarefas · entregou',
    '› 3 que já entregaram',
  ])
  expect(rowsText(rows).some(l => l.includes('owner ·'))).toBe(false)
  expect(lineOf(rows, 'tdd-implementer · implementação')?.press?.action).toEqual({ kind: 'stage' })
  const fold = rows.find(r => r.kind === 'heading' && r.text === '› 3 que já entregaram')
  expect(fold?.kind === 'heading' ? fold.press?.action : undefined).toEqual({ kind: 'unfold', key: 'agents' })
})

test('D-8 #12 #13 the agents in English', () => {
  expect(between(changeText(changeViewEn(), EN), 'Subagents · 1 running', '')).toEqual([
    '● tdd-implementer · implementation · running ›',
    '✓ plan-readiness-reviewer · plan readiness · approved on attempt 2',
    '✓ change-planner · tasks · delivered',
    '› 3 that already delivered',
  ])
})

test('D-8 #13 unfolded, the agents beyond the three newest are listed: a role whose stages do not apply reads so, in both languages', () => {
  const ctx = { ...CTX, unfolded: { agents: true } }
  expect(between(changeText(changeView(), PT_BR, ctx), '› 3 que já entregaram', '')).toEqual([
    '✓ adr-author · decisões e ADRs · entregou',
    '– screen-designer · mock-up de tela · não se aplica',
    '✓ change-coordinator · requisitos · entregou',
  ])
  expect(between(changeText(changeViewEn(), EN, ctx), '› 3 that already delivered', '')[1]).toBe('– screen-designer · screen mock-up · does not apply')
})

test('D-8 #13 three roles or fewer have no fold', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, stage: 'decisions', stageTitle: 'Decisões' } } })
  const lines = changeText(v)
  expect(between(lines, 'Subagentes · 1 rodando', '')).toEqual([
    '● adr-author · decisões e ADRs · rodando ›',
    '– screen-designer · mock-up de tela · não se aplica',
    '✓ change-coordinator · requisitos · entregou',
  ])
})

test('D-8 #13 a role whose newest stage failed reads its state word; one whose newest stage has not passed reads none', () => {
  const v = changeView({ stageResults: resultsWith({ readiness: { state: 'failed' }, design: { state: 'pending' }, tasks: { state: 'pending' } }) })
  const lines = changeText(v, PT_BR, { ...CTX, unfolded: { agents: true } })
  expect(lines).toContain('○ plan-readiness-reviewer · revisão do plano · falhou')
  expect(lines).toContain('○ change-planner · tarefas')
})

test('D-8 #12 #13 before the stage results are read there is no agent section', () => {
  expect(changeText(changeView({ stageResults: null })).some(l => l.startsWith('Subagentes'))).toBe(false)
})

test('D-8 #8 before the stage results are read the Now box has its headline and foot, and no role sentence', () => {
  const lines = changeText(changeView({ stageResults: null }))
  const at = lines.indexOf('Agora · Claude age')
  expect(lines.slice(at + 1, at + 3)).toEqual(['Implementação, fase 5 de 5', 'Nada espera você agora.'])
})

test('D-8 #8 at the last stage the Now box names the role and no next stage', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, stage: 'retro', stageTitle: 'Retro e arquivo', phase: null } } })
  const lines = changeText(v)
  expect(lines[lines.indexOf('Agora · Claude age') + 2]).toBe('O change-coordinator está nesta etapa.')
})

test('D-8 #8 a change with no stage list reads its state\'s reason as the headline, once, when the owner acts', () => {
  const v = changeView({ state: { at: AT, value: { ...NO_STAGES, state: 'blocked', reason: { code: 'x', text: 'the merge setup is missing' } } } })
  const lines = changeText(v)
  const at = lines.indexOf('Agora · você age')
  expect(lines.slice(at + 1, at + 3)).toEqual(['the merge setup is missing', 'Responda na conversa. O painel só mostra.'])
})

test('D-8 a shown change whose state read has not landed yet draws its header, the links and the footer, and no line of a failed read', () => {
  const v: PanelsView = { ...changeView({ state: undefined, phases: undefined, summary: undefined }), errors: { states: {} } }
  expect(changeText(v)).toEqual([
    'devkit · tech lead ↻ Atualizar',
    'Esta conversa conduz',
    'compozy-driver-gaps',
    'motor Claude · entrega trunk com merge automático',
    '',
    '',
    '› Roadmap · 69 de 86 arquivadas',
    '',
    '› Como usar · comandos',
    '',
    'Atualizado agora · próxima em 5 min',
  ])
})

test('D-8 #12 the Subagents heading has no running count when the owner acts', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, state: 'waiting-for-owner' } } })
  const lines = changeText(v)
  expect(lines).toContain('Subagentes')
  expect(lines).not.toContain('Subagentes · 1 rodando')
})

test('D-8 #12 the Subagents heading has no running count when the current stage is the owner\'s, and the owner is not an agent', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, stage: 'approval', stageTitle: 'Sua aprovação' } } })
  const lines = between(changeText(v), 'Subagentes', '')
  expect(lines[0]).toBe('✓ plan-readiness-reviewer · revisão do plano · aprovou na 2ª')
})

test('D-8 #14 D-20 the documents whose stage has a result are presses that open the document screen, with no link, in both languages', () => {
  const rows = changeRows(changeView(), PT_BR, CTX)
  expect(between(rowsText(rows), 'Documentos', '')).toEqual(['Requisitos', 'Decisões', 'Proposta', 'Design', 'Tarefas'])
  // the document lines, not the stage rows of the same pt-BR titles (`Requisitos · grill`, `Tarefas · ...`): the lines with a document press
  expect(docLineOf(rows, 'Requisitos')?.press?.action).toEqual({ kind: 'document', file: 'requirements.md', from: 'change' })
  expect(docLineOf(rows, 'Tarefas')?.press?.action).toEqual({ kind: 'document', file: 'tasks.md', from: 'change' })
  expect(linkFields(rows)).toEqual([])
  expect(between(changeText(changeViewEn(), EN), 'Documents', '')).toEqual(['Requirements', 'Decisions', 'Proposal', 'Design', 'Tasks'])
})

test('D-8 #14 a document whose stage has no result is not listed, and with none the section is not drawn', () => {
  const some = changeView({ stageResults: resultsWith({ decisions: { result: null } }) })
  expect(between(changeText(some), 'Documentos', '')).toEqual(['Requisitos', 'Proposta', 'Design', 'Tarefas'])
  const none = resultsWith(Object.fromEntries(['requirements', 'decisions', 'proposal', 'design', 'tasks'].map(id => [id, { result: null }])))
  expect(changeText(changeView({ stageResults: none }))).not.toContain('Documentos')
})

test('D-8 #15 › Roadmap reads the archived of the total lines over every board of the fixture, and its press shows the roadmap panel, in both languages', () => {
  const rows = changeRows(changeView(), PT_BR, CTX)
  expect(rowsText(rows)).toContain('› Roadmap · 69 de 86 arquivadas')
  expect(changeText(changeViewEn(), EN)).toContain('› Roadmap · 69 of 86 archived')
  const link = rows.find(r => r.kind === 'heading' && r.text === '› Roadmap')
  expect(link?.kind === 'heading' ? link.press?.action : undefined).toEqual({ kind: 'roadmap' })
})

test('D-8 #15 › Roadmap with one board reads that board\'s figures', () => {
  expect(changeText(changeView({}, { boards: { at: AT, value: ONE({}) } }))).toContain('› Roadmap · 1 de 3 arquivadas')
})

test('D-8 #15 › Roadmap with no roadmap reads so, in both languages', () => {
  expect(changeText(changeView({}, { boards: { at: AT, value: boardOf([]) } }))).toContain('› Roadmap · sem roadmap')
  expect(changeText(changeViewEn({}, { boards: { at: AT, value: boardOf([]) } }), EN)).toContain('› Roadmap · no roadmap')
})

test('D-8 #16 #17 the help link opens the help panel, and the footer closes the panel, in both languages', () => {
  const rows = changeRows(changeView(), PT_BR, CTX)
  const help = rows.find(r => r.kind === 'heading' && r.text === '› Como usar')
  expect(help?.kind === 'heading' ? [help.right, help.press?.action] : []).toEqual(['comandos', { kind: 'help' }])
  expect(rowsText(rows).at(-1)).toBe('Atualizado agora · próxima em 5 min')
  expect(changeText(changeViewEn(), EN).at(-1)).toBe('Updated now · next in 5 min')
})

test('D-8 no change read: the title, the no-change line and the footer', () => {
  expect(changeText(viewOf(FIXTURE))).toEqual(['devkit · tech lead ↻ Atualizar', 'Nenhuma change lida.', '', 'Atualizado agora · próxima em 5 min'])
})

test('D-7 #19 the roadmap panel\'s help link opens the help panel', () => {
  const help = roadmapRows(FIXTURE_VIEW, PT_BR, CTX).find(r => r.kind === 'heading' && r.text === '› Como usar')
  expect(help?.kind === 'heading' ? help.press?.action : undefined).toEqual({ kind: 'help' })
})

test('D-11 #1 with the session\'s change shown the band reads the change panel\'s reads', () => {
  const v = changeView()
  expect(bandLine(v, PT_BR)).toEqual({ glyph: { char: '◐', color: MOCK.done }, text: 'compozy-driver-gaps · implementação, fase 5 de 5 · 21 de 23 tarefas · Claude age' })
})

test('D-11 #1 with a pressed change shown the band reads the session\'s own change, not the pressed one', () => {
  const v = changeView({ isSession: false }, { own: { id: 'feat', state: { at: AT, value: stateOf('feat', { phase: 5 }) }, phases: PHASES } })
  expect(bandLine(v, PT_BR).text).toBe('feat · implementação, fase 5 de 5 · 21 de 23 tarefas · Claude age')
})

// ---------------------------------------------------------------- D-9: the stage detail

const stageText = (v: PanelsView, text = PT_BR, ctx: RoadmapCtx = CTX): string[] => rowsText(stageRows(v, text, ctx))

test('D-9 #1 the back link closes the detail, with the Esc hint, in both languages', () => {
  const rows = stageRows(changeView(), PT_BR, CTX)
  expect(rowsText(rows)[0]).toBe('‹ compozy-driver-gaps · Esc fecha')
  expect(stageText(changeViewEn(), EN)[0]).toBe('‹ compozy-driver-gaps · Esc closes')
  const [back] = rows
  expect(back?.kind === 'heading' ? back.press?.action : undefined).toEqual({ kind: 'close' })
})

test('D-9 #2 to #5 the place, the title, the phase and tasks and the bar of the implementation stage, in both languages', () => {
  const rows = stageRows(changeView(), PT_BR, CTX)
  expect(rowsText(rows).slice(1, 5)).toEqual(['Etapa 11 de 15', 'Implementação', 'Fase 5 de 5 · 21 de 23 tarefas', '21 de 23 tarefas feitas'])
  expect(rowsOfKind(rows, 'bar').map(b => b.percent)).toEqual([91])
  expect(stageText(changeViewEn(), EN).slice(1, 5)).toEqual(['Stage 11 of 15', 'Implementation', 'Phase 5 of 5 · 21 of 23 tasks', '21 of 23 tasks done'])
})

test('D-9 #6 #7 the phases: closed ones with the gate green, the current one in progress and tinted, in pt-BR', () => {
  const rows = stageRows(changeView(), PT_BR, CTX)
  expect(between(rowsText(rows), 'Fases · 4 de 5 fechadas', '')).toEqual([
    '✓ 1 · The view and the run record (devkit-openspec, `change-loop.mjs`) · 5 de 5',
    '  portão verde',
    '✓ 2 · The train commands (devkit-openspec, `compozy-driver.mjs`) · 4 de 4',
    '  portão verde',
    '✓ 3 · The kit and its docs (devkit-compozy) · 7 de 7',
    '  portão verde',
    '✓ 4 · The records and the config · 3 de 3',
    '  portão verde',
    '● 5 · Validation · 2 de 4',
    '  em andamento',
  ])
  expect(lineOf(rows, '5 · Validation')?.tint).toBe(true)
  expect(lineOf(rows, '4 · The records and the config')?.tint).toBeUndefined()
})

test('D-9 #6 #7 the phases in English', () => {
  const lines = between(stageText(changeViewEn(), EN), 'Phases · 4 of 5 closed', '')
  expect(lines.slice(6, 10)).toEqual(['✓ 4 · The records and the config · 3 of 3', '  gate green', '● 5 · Validation · 2 of 4', '  in progress'])
})

test('D-9 #7 with no phase in the state the current phase is the first with an open task, and a later phase has no word', () => {
  const tasks = readPhases('## 1. One\n\n- [x] 1.1 a\n\n## 2. Two\n\n- [ ] 2.1 b\n\n## 3. Three\n\n- [ ] 3.1 c\n')
  const v = changeView({ state: { at: AT, value: { ...GAPS, phase: null } }, phases: tasks })
  const lines = stageText(v)
  expect(lines[3]).toBe('Fase 2 de 3 · 1 de 3 tarefas')
  expect(between(lines, 'Fases · 1 de 3 fechadas', '')).toEqual(['✓ 1 · One · 1 de 1', '  portão verde', '● 2 · Two · 0 de 1', '  em andamento', '○ 3 · Three · 0 de 1'])
})

test('D-9 #8 #9 who is at the stage: its role running and its skills, in both languages', () => {
  expect(between(stageText(changeView()), 'Quem está nesta etapa', '')).toEqual(['● tdd-implementer · rodando', '  skills: test-driven-development, systematic-debugging'])
  expect(between(stageText(changeViewEn(), EN), 'Who is at this stage', '')).toEqual(['● tdd-implementer · running', '  skills: test-driven-development, systematic-debugging'])
})

test('D-9 #9 a role with no skills has no skills line', () => {
  const v = changeView({ stageResults: resultsWith({ implementation: { skills: [] } }) })
  expect(between(stageText(v), 'Quem está nesta etapa', '')).toEqual(['● tdd-implementer · rodando'])
})

test('D-9 #10 to #12 the gate: its heading and text, the current phase\'s gate command as code, and the last green gate, in both languages', () => {
  const rows = stageRows(changeView(), PT_BR, CTX)
  const command = 'node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check'
  expect(between(rowsText(rows), 'Portão desta etapa', '')).toEqual(['O comando de teste de cada fase precisa sair verde.', command, 'Último portão verde: fase 5.'])
  expect(rowsOfKind(rows, 'code').map(c => c.text)).toEqual([command])
  expect(between(stageText(changeViewEn(), EN), "This stage's gate", '')).toEqual(["Each phase's test command must exit green.", command, 'Last green gate: phase 5.'])
})

test('D-9 #11 #12 a current phase with no gate task draws no command, and with no ticked gate no last green line', () => {
  const v = changeView({ phases: readPhases('## 1. One\n\n- [x] 1.1 a\n- [ ] 1.2 b\n') })
  const rows = stageRows(v, PT_BR, CTX)
  expect(between(rowsText(rows), 'Portão desta etapa', '')).toEqual(['O comando de teste de cada fase precisa sair verde.'])
  expect(rowsOfKind(rows, 'code')).toEqual([])
})

test('D-9 #12 the last green gate is the newest phase whose gate is ticked', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, phase: 3 } }, phases: readPhases('## 1. A\n\n- [x] 1.9 Gate: `a`\n\n## 2. B\n\n- [x] 2.9 Gate: `b`\n\n## 3. C\n\n- [ ] 3.1 x\n- [ ] 3.9 Gate: `c`\n') })
  expect(between(stageText(v), 'Portão desta etapa', '')).toEqual(['O comando de teste de cada fase precisa sair verde.', 'c', 'Último portão verde: fase 2.'])
})

test('D-9 #13 the open tasks of the current phase, each clipped to one line, in both languages', () => {
  const lines = between(stageText(changeView()), 'Tarefas abertas da fase 5', '')
  expect(lines[0]).toBe("○ 5.1 Conductor: real run on CompozyOS. On the owner's Mac (CompozyOS 0.6.2 at")
  expect(lines[1]?.startsWith('○ 5.2 Conductor: the evidence.')).toBe(true)
  expect(lines[1]?.endsWith('…')).toBe(true)
  expect(lines[1]?.length).toBe(82)
  expect(lines).toHaveLength(2)
  expect(stageText(changeViewEn(), EN)).toContain('Open tasks of phase 5')
})

test('D-9 #13 a current phase with no open task draws no open-task section', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, phase: 1 } }, phases: readPhases('## 1. A\n\n- [x] 1.1 a\n\n## 2. B\n\n- [ ] 2.1 b\n') })
  expect(stageText(v).some(l => l.startsWith('Tarefas abertas'))).toBe(false)
})

test('D-9 #14 D-20 the implementation stage\'s file is tasks.md, a press that opens it from the stage detail, with no link, in both languages', () => {
  const rows = stageRows(changeView(), PT_BR, CTX)
  expect(between(rowsText(rows), 'Arquivo desta etapa', '')).toEqual(['Tarefas'])
  expect(lineOf(rows, 'Tarefas')?.press?.action).toEqual({ kind: 'document', file: 'tasks.md', from: 'stage' })
  expect(linkFields(rows)).toEqual([])
  expect(between(stageText(changeViewEn(), EN), "This stage's file", '')).toEqual(['Tasks'])
})

test('D-9 #15 the footer', () => {
  expect(stageText(changeView()).at(-1)).toBe('Atualizado agora · próxima em 5 min')
})

test('D-9 an empty tasks.md: the place, the title, who and the file, and no phase, gate or open-task section', () => {
  const lines = stageText(changeView({ phases: readPhases('') }))
  expect(lines.slice(1, 3)).toEqual(['Etapa 11 de 15', 'Implementação'])
  expect(lines).toContain('Quem está nesta etapa')
  expect(lines).toContain('Arquivo desta etapa')
  expect(lines.some(l => /^(Fase |Fases|Portão|Tarefas abertas)/.test(l))).toBe(false)
})

test('D-9 another stage: its place, title, who, its own reason from the state and its file, and no phase, gate or open task', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, stage: 'review', stageTitle: 'Revisão', phase: null } } })
  const rows = stageRows(v, PT_BR, CTX)
  const lines = rowsText(rows)
  expect(lines.slice(1, 3)).toEqual(['Etapa 13 de 15', 'Revisão de código'])
  expect(between(lines, 'Quem está nesta etapa', '')).toEqual(['● review-bench · rodando', '  skills: review-change'])
  expect(REVIEW_REASON).toBe('espera a etapa 14')
  expect(lines).toContain(REVIEW_REASON)
  expect(lines).not.toContain('2 tarefas pendentes (5.1, 5.2)')
  expect(between(lines, 'Arquivo desta etapa', '')).toEqual(['Revisão de código'])
  expect(lineOf(rows, 'Revisão de código')?.press?.action).toEqual({ kind: 'document', file: 'review.md', from: 'stage' })
  expect(linkFields(rows)).toEqual([])
  expect(lines.some(l => /^(Fase |Fases|Portão|Tarefas abertas)/.test(l))).toBe(false)
})

test('D-9 D-19 in English another stage reads the English capture\'s title and its own reason', () => {
  const v = changeViewEn({ state: { at: AT, value: { ...GAPS, stage: 'review', stageTitle: 'Code review', phase: null } }, stageResults: RESULTS_NA_EN })
  const lines = stageText(v, EN)
  expect(lines.slice(1, 3)).toEqual(['Stage 13 of 15', 'Code review'])
  expect(lines).toContain('waits for stage 14')
  expect(lines).not.toContain(REVIEW_REASON)
})

test('D-9 #14 a stage with no file has no file section', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, stage: 'delivery', stageTitle: 'Entrega', phase: null } } })
  expect(stageText(v)).not.toContain('Arquivo desta etapa')
})

test('D-9 #14 D-20 the specs stage\'s file is the specs folder\'s path as text, with no press and no link', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, stage: 'specs', stageTitle: 'Specs', phase: null } } })
  const rows = stageRows(v, PT_BR, CTX)
  expect(between(rowsText(rows), 'Arquivo desta etapa', '')).toEqual([`${GAPS_FOLDER}/specs`])
  const line = rowsOfKind(rows, 'line').find(l => l.text === `${GAPS_FOLDER}/specs`)
  expect(line?.press).toBeUndefined()
  expect(linkFields(rows)).toEqual([])
})

test('D-9 before the stage results are read: the state\'s stage title, and no who or file section', () => {
  const lines = stageText(changeView({ stageResults: null }))
  expect(lines.slice(1, 3)).toEqual(['Etapa 11 de 15', 'Implementação'])
  expect(lines).not.toContain('Quem está nesta etapa')
  expect(lines).not.toContain('Arquivo desta etapa')
})

test('D-9 a change whose state was not read shows the same failed-read line as its panel, and no stage', () => {
  const lines = stageText(unreadView())
  expect(lines).toContain('Não foi possível ler a change compozy-driver-gaps: boom')
  expect(lines.some(l => l.startsWith('Etapa '))).toBe(false)
  const noRoot = stageText(changeView({ state: { at: AT, value: { ...GAPS, root: null } } }))
  expect(noRoot).toContain('A change compozy-driver-gaps não tem worktree neste clone.')
})

test('D-9 a change with no stage list shows that its stages cannot be read', () => {
  expect(stageText(changeView({ state: { at: AT, value: NO_STAGES } }))).toContain('As etapas desta change não podem ser lidas.')
})

/** The sentence of each cause of an absent stage list, as each language draws it. */
const NO_STAGES_PT = {
  branch: 'As etapas desta change não podem ser lidas: a pasta dela está num branch com outro nome.',
  previous: 'As etapas desta change não podem ser lidas: ela começou no roteiro anterior.',
  marker: 'As etapas desta change não podem ser lidas: um arquivo dela perdeu a primeira linha, o comentário devkit-stage.',
  archived: 'As etapas desta change não podem ser lidas: ela está arquivada.',
  unknown: 'As etapas desta change não podem ser lidas.',
}
const NO_STAGES_EN: typeof NO_STAGES_PT = {
  branch: "This change's stages cannot be read: its folder is on a branch with another name.",
  previous: "This change's stages cannot be read: it began under the previous script.",
  marker: "This change's stages cannot be read: one of its files lost its first line, the devkit-stage comment.",
  archived: "This change's stages cannot be read: it is archived.",
  unknown: "This change's stages cannot be read.",
}
/** The change panel and the stage detail of `NO_STAGES` with these fields changed: pt-BR both, then English both. */
const noStagesRenders = (fields: Partial<StateEntry>): [string[], string[], string[], string[]] => {
  const v = changeView({ state: { at: AT, value: { ...NO_STAGES, ...fields } } })
  return [changeText(v), stageText(v), changeText(v, EN), stageText(v, EN)]
}
/** Each of the four renders holds the sentence of `cause` in its language, and none of the other four. */
const expectCause = (fields: Partial<StateEntry>, cause: keyof typeof NO_STAGES_PT): void => {
  const [change, stage, changeEn, stageEn] = noStagesRenders(fields)
  const renders = [
    { lines: change, sentences: NO_STAGES_PT },
    { lines: stage, sentences: NO_STAGES_PT },
    { lines: changeEn, sentences: NO_STAGES_EN },
    { lines: stageEn, sentences: NO_STAGES_EN },
  ]
  for (const { lines, sentences } of renders) {
    expect(lines).toContain(sentences[cause])
    expect(Object.values(sentences).filter(sentence => lines.includes(sentence))).toEqual([sentences[cause]])
  }
}

test('null-stages AC-1 wrong branch: the change panel and the stage detail say the folder is on a branch with another name, in both languages', () => {
  expectCause({ state: 'blocked', reason: { code: 'wrong-branch', text: 'its folder is on a branch with another name' } }, 'branch')
})

test('null-stages AC-1 previous script: the change panel and the stage detail say the change began under the previous script, in both languages', () => {
  expectCause({ state: 'blocked', reason: { code: 'previous-script', text: 'it began under the previous script' } }, 'previous')
})

test('null-stages AC-1 lost marker: the change panel and the stage detail say a file lost its devkit-stage line, in both languages', () => {
  expectCause({ state: 'blocked', reason: { code: 'marker-missing', text: 'the first line is missing' } }, 'marker')
})

test('null-stages AC-1 archived: the state archived or the change\'s own archive branch says it is archived, before any reason code, in both languages', () => {
  expectCause({ state: 'archived', reason: { code: '', text: '' } }, 'archived')
  expectCause({ branch: 'chore/archive-compozy-driver-gaps', state: 'waiting-on-github', reason: { code: 'merge', text: 'x' } }, 'archived')
  expectCause({ branch: 'chore/archive-compozy-driver-gaps', state: 'blocked', reason: { code: 'wrong-branch', text: 'x' } }, 'archived')
  expectCause({ state: 'archived', reason: { code: 'marker-missing', text: 'x' } }, 'archived')
})

test('null-stages AC-1 no known cause: a run fact, an unknown code or another change\'s archive branch says only that the stages cannot be read, never the branch sentence', () => {
  expectCause({}, 'unknown')
  expectCause({ state: 'waiting-for-owner', reason: { code: 'waiting-approval', text: 'x' } }, 'unknown')
  expectCause({ reason: { code: 'held-place', text: 'x' } }, 'unknown')
  expectCause({ state: 'blocked', reason: { code: 'x', text: 'x' } }, 'unknown')
  expectCause({ state: 'blocked', reason: { code: 'toString', text: 'x' } }, 'unknown')
  expectCause({ branch: 'chore/archive-other', reason: { code: 'ready', text: 'x' } }, 'unknown')
})

test('null-stages AC-1 the stage detail of a state that lists stages but not the current one says only that the stages cannot be read, in both languages', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, stage: 'not-a-stage' } } })
  expect(stageText(v)).toContain(NO_STAGES_PT.unknown)
  expect(stageText(v, EN)).toContain(NO_STAGES_EN.unknown)
})

test('D-9 a shown change whose state read has not landed yet: the back link and the footer only', () => {
  const v: PanelsView = { ...changeView({ state: undefined, phases: undefined }), errors: { states: {} } }
  expect(stageText(v)).toEqual(['‹ compozy-driver-gaps · Esc fecha', '', 'Atualizado agora · próxima em 5 min'])
})

test('D-9 another stage whose own reason is empty draws no reason line', () => {
  const v = changeView({
    state: { at: AT, value: { ...GAPS, stage: 'review', stageTitle: 'Revisão', phase: null } },
    stageResults: resultsWith({ review: { reason: '' } }),
  })
  expect(between(stageText(v), '  skills: review-change', 'Arquivo desta etapa')).toEqual([''])
})

test('D-9 no change read: the no-change line', () => {
  expect(stageText(viewOf(FIXTURE))).toContain('Nenhuma change lida.')
})

// ---------------------------------------------------------------- the stage results come in the state (change-state-stage-results)

test('AC-7 the real state of change-state-stage-results draws the dots flow-check gives for it', () => {
  const state = valueOf(parseState(REAL_STATE_STDOUT))
  const flow = JSON.parse(REAL_FLOW_STDOUT) as { stages: { id: string; state: string }[]; next: { stage: string } | null }
  // the state's results are the flow-check capture's stages of the state's stage ids, as printed
  expect(state.stageResults).toEqual(resultsOfCapture(REAL_FLOW_STDOUT, state.stages ?? []))
  expect(state.stage).toBe(flow.next?.stage)
  const rows = rowsOfKind(changeRows(changeView({ state: { at: AT, value: state } }), PT_BR, CTX), 'line')
  const drawn = (state.stages ?? []).map(id => rows.find(r => r.key === `stage:${id}`)?.glyph?.char)
  const given = (state.stages ?? []).map(id => {
    const s = flow.stages.find(f => f.id === id)
    return id === flow.next?.stage ? '●' : s?.state === 'passed' ? '✓' : s?.state === 'not-applicable' ? '–' : '○'
  })
  expect(drawn).toEqual(given)
  expect(drawn).toContain('✓')
  expect(drawn).toContain('●')
  expect(drawn).toContain('○')
})

test('AC-6 a state with no stageResults draws its rows by position, no agent, no document, no error line, in both languages', () => {
  const lines = changeText(changeView({ stageResults: null }))
  expect(between(lines, 'Etapas · 10 de 15', '').slice(7, 12)).toEqual(['✓ tasks · 5 fases, 23 tarefas', '✓ readiness', '✓ approval', '● implementation · fase 5 de 5 · 21 de 23 tarefas ›', '○ evidence'])
  const en = changeText(changeViewEn({ stageResults: null }), EN)
  expect(between(en, 'Stages · 10 of 15', '').slice(7, 12)).toEqual(['✓ tasks · 5 phases, 23 tasks', '✓ readiness', '✓ approval', '● implementation · phase 5 of 5 · 21 of 23 tasks ›', '○ evidence'])
  for (const [rows, words] of [[lines, ['Subagentes', 'Documentos', 'Não foi possível']], [en, ['Subagents', 'Documents', 'Could not read']]] as const) {
    expect(rows.some(l => words.some(w => l.startsWith(w)))).toBe(false)
  }
})

// ---------------------------------------------------------------- D-10: the help panel

const helpText = (project: PanelsProject = PROJECT, text = PT_BR, lang: 'pt-BR' | 'en' = 'pt-BR'): string[] => rowsText(helpRows(project, text, lang))

test('D-10 #1 #2 the title with the Esc hint and the intro, in both languages', () => {
  expect(helpText().slice(0, 2)).toEqual(['devkit · como usar · Esc fecha', 'Você digita o comando na caixa de texto da conversa, com o pedido junto. O painel só mostra.'])
  expect(helpText(PROJECT, EN, 'en').slice(0, 2)).toEqual(['devkit · how to use · Esc closes', "You type the command in the conversation's text box, with your request. The panel only shows."])
})

test('D-10 #3 to #8 Start some work: five commands as code, each with its line, in pt-BR', () => {
  const rows = helpRows(PROJECT, PT_BR, 'pt-BR')
  expect(between(rowsText(rows), 'Começar um trabalho', '')).toEqual([
    '/devkit change <tarefa ou link>',
    'Uma tarefa só, pelo código ou pelo link do Jira.',
    '/devkit change <texto>',
    'Uma tarefa só, descrita em texto.',
    '/devkit roadmap [<nome>]',
    'Um roadmap inteiro, uma change por vez: sem nome, o default.',
    '/devkit roadmap [<nome>] <n>',
    'Um roadmap inteiro, com até n changes ao mesmo tempo.',
    '/devkit project <fatia>',
    'Planejar a fundo nas quatro fases. Termina no roadmap.',
  ])
  expect(rowsOfKind(rows, 'code').map(c => c.text)).toEqual([
    '/devkit change <tarefa ou link>',
    '/devkit change <texto>',
    '/devkit roadmap [<nome>]',
    '/devkit roadmap [<nome>] <n>',
    '/devkit project <fatia>',
    '/devkit status',
    '/devkit train',
    '/devkit setup',
  ])
})

test('D-10 #3 to #8 Start some work, in English', () => {
  expect(between(helpText(PROJECT, EN, 'en'), 'Start some work', '')).toEqual([
    '/devkit change <task or link>',
    'One task, by its key or its Jira link.',
    '/devkit change <text>',
    'One task, described in text.',
    '/devkit roadmap [<name>]',
    'A whole roadmap, one change at a time: with no name, the default one.',
    '/devkit roadmap [<name>] <n>',
    'A whole roadmap, up to n changes at once.',
    '/devkit project <slice>',
    'Plan in depth in the four phases. It ends in the roadmap.',
  ])
})

test('D-10 #9 #10 Follow, and Deliver and prepare; no /devkit help, in both languages', () => {
  const lines = helpText()
  expect(between(lines, 'Acompanhar', '')).toEqual(['/devkit status', 'Onde está cada coisa e o que espera você.'])
  expect(between(lines, 'Entregar e preparar', '')).toEqual([
    '/devkit train',
    'Despacha juntas, num trem de entrega, as changes revisadas.',
    '/devkit setup',
    'Deixa o projeto pronto para o /devkit change, ou atualiza o que já está.',
  ])
  const en = helpText(PROJECT, EN, 'en')
  expect(between(en, 'Follow', '')).toEqual(['/devkit status', 'Where everything is and what waits for you.'])
  expect(between(en, 'Deliver and prepare', '')).toEqual([
    '/devkit train',
    'Sends the reviewed changes together, on a delivery train.',
    '/devkit setup',
    'Gets the project ready for /devkit change, or updates what is there.',
  ])
  expect([...lines, ...en].some(l => l.includes('/devkit help'))).toBe(false)
})

test('D-10 #11 #12 When it waits for you, and the five symbols, in both languages', () => {
  const lines = helpText()
  expect(between(lines, 'Quando ele espera você', '')).toEqual(['Responda na conversa, no seu idioma. Se a conversa fechou, chame o mesmo comando de novo: ele continua de onde parou.'])
  expect(between(lines, 'Os símbolos', '')).toEqual(['✓ feita', '● é o que está acontecendo agora', '◐ em andamento, sem precisar de você', '○ ainda não começou', '– não se aplica a esta change ou a este projeto'])
  const en = helpText(PROJECT, EN, 'en')
  expect(between(en, 'When it waits for you', '')).toEqual(['Answer in the conversation, in your language. If the conversation closed, call the same command again: it goes on where it stopped.'])
  expect(between(en, 'The symbols', '')).toEqual(['✓ done', '● what is happening now', '◐ in progress, not needing you', '○ not started yet', '– does not apply to this change or project'])
})

test('D-10 #12 each symbol has the colour the screens draw it in: done green, now the accent, in progress green, not started grey, does not apply dim', () => {
  const symbols = rowsOfKind(helpRows(PROJECT, PT_BR, 'pt-BR'), 'line').map(l => [l.glyph?.char, l.glyph?.color])
  expect(symbols).toEqual([['✓', MOCK.done], ['●', MOCK.accent], ['◐', MOCK.done], ['○', MOCK.pending], ['–', MOCK.dim]])
})

test('D-10 #13 This project on this repository\'s config with the pack in pt-BR: Claude, trunk with automatic merge, files in English, no E2E', () => {
  expect(helpText().slice(helpText().indexOf('Este projeto') + 1)).toEqual([
    'Motor: Claude',
    'Entrega: trunk com merge automático',
    'Arquivos em inglês, conversa em português',
    'Tarefas do Jira: pelo conector da sessão',
    'Testes E2E: não roda',
  ])
})

test('D-10 #13 This project with the pack in English', () => {
  const lines = helpText(PROJECT, EN, 'en')
  expect(lines.slice(lines.indexOf('This project') + 1)).toEqual([
    'Driver: Claude',
    'Delivery: trunk with automatic merge',
    'Files in English, conversation in English',
    "Jira tasks: through the session's connector",
    'E2E tests: not run',
  ])
})

test('D-10 #13 This project on a config with an E2E command, two pull requests, CompozyOS and files in pt-BR', () => {
  const lines = helpText(readProject(CONFIG_E2E_TWO_PRS_TEXT))
  expect(lines.slice(lines.indexOf('Este projeto') + 1)).toEqual([
    'Motor: CompozyOS',
    'Entrega: dois pull requests',
    'Arquivos em português, conversa em português',
    'Tarefas do Jira: pelo conector da sessão',
    'Testes E2E: npx playwright test',
  ])
})

/** The delivery line of a config. */
const deliveryOf = (config: string, text = PT_BR): string | undefined => rowsText(helpRows(readProject(config), text, 'pt-BR')).find(l => l.startsWith(text === PT_BR ? 'Entrega: ' : 'Delivery: '))
test('D-10 the delivery model trunk reads you merge, in both languages', () => {
  expect(deliveryOf('schema: devkit\ndevkit:\n  delivery:\n    model: trunk\n')).toBe('Entrega: trunk, você faz o merge')
  expect(deliveryOf('schema: devkit\ndevkit:\n  delivery:\n    model: trunk\n', EN)).toBe('Delivery: trunk, you merge')
})
test('D-10 with no model the schema\'s ship mode merge reads with automatic merge', () => expect(deliveryOf('schema: devkit\nship:\n  devkit: merge\n')).toBe('Entrega: com merge automático'))
test('D-10 with no model the schema\'s ship mode pr reads up to the pull request', () => expect(deliveryOf('schema: devkit\nship:\n  devkit: pr\n', EN)).toBe('Delivery: up to the pull request'))
test('D-10 with no model the schema\'s ship mode plan reads up to the plan', () => expect(deliveryOf('schema: devkit\nship:\n  devkit: plan\n')).toBe('Entrega: até o plano'))
test('D-10 with no model and no ship mode for the schema the delivery is not set, in both languages', () => {
  expect(deliveryOf('schema: devkit\nship:\n  devkit-lite: merge\n')).toBe('Entrega: não definida')
  expect(deliveryOf('schema: devkit\n', EN)).toBe('Delivery: not set')
})
test('D-10 a delivery model or a ship mode the panel does not know is drawn as written', () => {
  expect(deliveryOf('schema: devkit\ndevkit:\n  delivery:\n    model: release-train\n')).toBe('Entrega: release-train')
  expect(deliveryOf('schema: devkit\nship:\n  devkit: later\n')).toBe('Entrega: later')
})

test('D-10 the driver script, and a driver or a language the panel does not know, are drawn as written', () => {
  const lines = helpText(readProject('schema: devkit\ndevkit:\n  driver: script\n  language: fr\n'))
  expect(lines).toContain('Motor: script')
  expect(lines).toContain('Arquivos em fr, conversa em português')
  expect(helpText(readProject('schema: devkit\ndevkit:\n  driver: robot\n'))).toContain('Motor: robot')
})

test('D-10 a config value with a quote that never closes reads as its default, and the other values are drawn', () => {
  const lines = helpText(readProject('schema: devkit\ndevkit:\n  driver: "compozy\n  language: pt-BR\n  tests:\n    e2e: npm run e2e\n'))
  expect(lines).toContain('Motor: Claude')
  expect(lines).toContain('Arquivos em português, conversa em português')
  expect(lines).toContain('Testes E2E: npm run e2e')
})

// ---------------------------------------------------------------- the time a state began (change-state-time D-7, D-9)
// Invariants: `sinceLabel` turns a state's `since` and the pane's clock into one label (`agora`/`now` under a minute, then whole
// minutes, hours, days) or none; a card under In progress and the change panel's Now box carry that label apart from their text, only
// for a state of this clone that has a readable `since`; nothing else draws a time. Layer: `sinceLabel`, `roadmapRows`, `changeRows`,
// `bandLine` and `stageRows`, called directly. Suite: `plugin test plugins/panel`.

const T0 = Date.parse('2026-12-06T12:00:00.000Z')
const SEC = 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
/** The `since` of a state that began `ms` before the pane's clock `T0`. */
const ago = (ms: number): string => new Date(T0 - ms).toISOString()
const CTX_T0: RoadmapCtx = { ...CTX, now: T0 }

test('change-state-time D-7 sinceLabel gives none for a null since and for a string Date.parse cannot read', () => {
  expect(sinceLabel(null, T0, PT_BR)).toBeUndefined()
  expect(sinceLabel('not a time', T0, PT_BR)).toBeUndefined()
  expect(sinceLabel('', T0, EN)).toBeUndefined()
})

test('change-state-time D-7 sinceLabel gives agora / now under a minute: 30 seconds, and a record a few milliseconds after the clock', () => {
  expect(sinceLabel(ago(30 * SEC), T0, PT_BR)).toBe('agora')
  expect(sinceLabel(ago(30 * SEC), T0, EN)).toBe('now')
  expect(sinceLabel(new Date(T0 + 5).toISOString(), T0, PT_BR)).toBe('agora')
  expect(sinceLabel(new Date(T0 + 5).toISOString(), T0, EN)).toBe('now')
  expect(sinceLabel(ago(59 * SEC), T0, EN)).toBe('now')
})

test('change-state-time D-7 sinceLabel gives whole minutes from 60 seconds up to 59 minutes 59 seconds', () => {
  expect(sinceLabel(ago(MINUTE), T0, PT_BR)).toBe('1 min')
  expect(sinceLabel(ago(MINUTE), T0, EN)).toBe('1 min')
  expect(sinceLabel(ago(12 * MINUTE), T0, PT_BR)).toBe('12 min')
  expect(sinceLabel(ago(59 * MINUTE + 59 * SEC), T0, PT_BR)).toBe('59 min')
  expect(sinceLabel(ago(59 * MINUTE + 59 * SEC), T0, EN)).toBe('59 min')
})

test('change-state-time D-7 sinceLabel gives whole hours from 60 minutes up to 23 hours 59 minutes', () => {
  expect(sinceLabel(ago(HOUR), T0, PT_BR)).toBe('1 h')
  expect(sinceLabel(ago(HOUR), T0, EN)).toBe('1 h')
  expect(sinceLabel(ago(5 * HOUR), T0, PT_BR)).toBe('5 h')
  expect(sinceLabel(ago(23 * HOUR + 59 * MINUTE), T0, PT_BR)).toBe('23 h')
  expect(sinceLabel(ago(23 * HOUR + 59 * MINUTE), T0, EN)).toBe('23 h')
})

test('change-state-time D-7 sinceLabel gives whole days from 24 hours: 1 d at 24 hours, 2 d at 48 hours (the mock-up\'s format example)', () => {
  expect(sinceLabel(ago(DAY), T0, PT_BR)).toBe('1 d')
  expect(sinceLabel(ago(DAY), T0, EN)).toBe('1 d')
  expect(sinceLabel(ago(48 * HOUR), T0, PT_BR)).toBe('2 d')
  expect(sinceLabel(ago(48 * HOUR), T0, EN)).toBe('2 d')
})

/** The roadmap panel's line of `id` under In progress, from a board of that one line and the state given. */
const progressLine = (id: string, state: StateEntry | undefined, text = PT_BR, line: Record<string, unknown> = {}): Extract<Row, { kind: 'line' }> | undefined => {
  const v = viewOf(ONE({ inProgress: [{ id, phases: 6, ...line }] }), state === undefined ? {} : { [id]: state })
  return rowsOfKind(roadmapRows(v, text, CTX_T0), 'line').find(l => l.text === id)
}
/** The text lines of the roadmap panel of that one line. */
const progressText = (id: string, state: StateEntry | undefined, text = PT_BR): string[] => {
  const v = viewOf(ONE({ inProgress: [{ id, phases: 6 }] }), state === undefined ? {} : { [id]: state })
  return textOf(v, text, CTX_T0)
}

test('change-state-time D-9 a card of Claude at 30 seconds reads the stage, who acts and agora, as the mock draws coordination-panels', () => {
  const state = stateOf('coordination-panels', { since: ago(30 * SEC) })
  expect(progressLine('coordination-panels', state)?.time).toEqual({ text: 'agora', who: 'claude' })
  expect(progressText('coordination-panels', state)).toContain('  implementação, fase 2 de 6 · Claude age · agora')
})

test('change-state-time D-9 a card of Claude at 12 minutes reads 12 min, as the mock draws compozy-driver-gaps', () => {
  const state = stateOf('compozy-driver-gaps', { since: ago(12 * MINUTE) })
  expect(progressLine('compozy-driver-gaps', state)?.time).toEqual({ text: '12 min', who: 'claude' })
  expect(progressText('compozy-driver-gaps', state)).toContain('  implementação, fase 2 de 6 · Claude age · 12 min')
})

test('change-state-time D-9 a card waiting for the owner at 5 hours reads você age and 5 h, with who owner, as the mock draws helper-conductor', () => {
  const state = stateOf('helper-conductor', { state: 'waiting-for-owner', reason: { code: 'waiting-approval', text: 'prontidão, aprovação do plano' }, since: ago(5 * HOUR) })
  expect(progressLine('helper-conductor', state)?.time).toEqual({ text: '5 h', who: 'owner' })
  expect(progressText('helper-conductor', state)).toContain('  implementação, fase 2 de 6 · você age · 5 h')
})

test('change-state-time D-9 the same three cards in English read now, 12 min and 5 h', () => {
  const claude = stateOf('coordination-panels', { stageTitle: 'Implementation', since: ago(30 * SEC) })
  const gaps = stateOf('compozy-driver-gaps', { stageTitle: 'Implementation', since: ago(12 * MINUTE) })
  const owner = stateOf('helper-conductor', { stageTitle: 'Implementation', state: 'waiting-for-owner', since: ago(5 * HOUR) })
  expect(progressText('coordination-panels', claude, EN)).toContain('  implementation, phase 2 of 6 · Claude acts · now')
  expect(progressText('compozy-driver-gaps', gaps, EN)).toContain('  implementation, phase 2 of 6 · Claude acts · 12 min')
  expect(progressText('helper-conductor', owner, EN)).toContain('  implementation, phase 2 of 6 · you act · 5 h')
})

test('change-state-time D-9 a card whose state has a null since has no time key and the sub it had before', () => {
  const line = progressLine('a', stateOf('a', { since: null }))
  expect(line).toBeDefined()
  expect(line !== undefined && 'time' in line).toBe(false)
  expect(line?.sub).toBe('implementação, fase 2 de 6 · Claude age')
})

test('change-state-time D-9 a card whose state has a since Date.parse cannot read has no time key and the sub it had before', () => {
  const line = progressLine('a', stateOf('a', { since: 'yesterday' }))
  expect(line).toBeDefined()
  expect(line !== undefined && 'time' in line).toBe(false)
  expect(line?.sub).toBe('implementação, fase 2 de 6 · Claude age')
})

test('change-state-time D-9 a card on another machine with no state on its row carries no time, whatever the pane\'s states map says', () => {
  const line = progressLine('s', stateOf('s', { since: ago(12 * MINUTE) }), PT_BR, { machine: 'avell' })
  expect(line).toBeDefined()
  expect(line !== undefined && 'time' in line).toBe(false)
  expect(line?.sub).toBe('aberta em avell')
})

test('change-state-time D-9 a card whose state was never read carries no time', () => {
  const line = progressLine('a', undefined)
  expect(line).toBeDefined()
  expect(line !== undefined && 'time' in line).toBe(false)
  expect(line?.sub).toBeUndefined()
})

test('change-state-time D-9 the board\'s Now box carries no time, with the since of every state set', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'a', phases: 6 }, { id: 'b', phases: 6 }] }), {
    a: stateOf('a', { since: ago(12 * MINUTE) }),
    b: stateOf('b', { state: 'waiting-for-owner', since: ago(5 * HOUR) }),
  })
  const box = rowsOfKind(roadmapRows(v, PT_BR, CTX_T0), 'box')[0]
  expect(box).toBeDefined()
  expect(box === undefined ? [] : flat(box.rows).filter(r => 'time' in r)).toEqual([])
  expect(textOf(v, PT_BR, CTX_T0)).toContain('Agora · você age')
})

/** The change panel's Now box heading of the mock's compozy-driver-gaps with its state's fields changed. */
const nowHeading = (fields: Partial<StateEntry>, text = PT_BR, lang: Lang = 'pt-BR'): Extract<Row, { kind: 'heading' }> | undefined => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, ...fields } } }, {}, lang)
  return rowsOfKind(changeRows(v, text, CTX_T0), 'heading').find(h => h.key === 'now:caption')
}
const nowText = (fields: Partial<StateEntry>, text = PT_BR, lang: Lang = 'pt-BR'): string[] =>
  changeText(changeView({ state: { at: AT, value: { ...GAPS, ...fields } } }, {}, lang), text, CTX_T0)

test('change-state-time D-9 Now box case A: Claude running 12 minutes reads Agora · 12 min · Claude age, with the time left of the pill', () => {
  expect(nowHeading({ since: ago(12 * MINUTE) })?.time).toBe('12 min')
  expect(nowText({ since: ago(12 * MINUTE) })).toContain('Agora · 12 min · Claude age')
})

test('change-state-time D-9 Now box case B: waiting for the owner 5 hours reads Agora · 5 h · você age', () => {
  const owner = { state: 'waiting-for-owner', reason: { code: 'waiting-approval', text: 'A prontidão passou. Aprove o plano para a implementação começar.' }, since: ago(5 * HOUR) }
  expect(nowHeading(owner)?.time).toBe('5 h')
  expect(nowText(owner)).toContain('Agora · 5 h · você age')
})

test('change-state-time D-9 Now box case C: a null since reads Agora · Claude age with no time key', () => {
  const heading = nowHeading({ since: null })
  expect(heading).toBeDefined()
  expect(heading !== undefined && 'time' in heading).toBe(false)
  expect(nowText({ since: null })).toContain('Agora · Claude age')
})

test('change-state-time D-9 Now box: a since Date.parse cannot read draws no time', () => {
  const heading = nowHeading({ since: 'yesterday' })
  expect(heading).toBeDefined()
  expect(heading !== undefined && 'time' in heading).toBe(false)
  expect(nowText({ since: 'yesterday' })).toContain('Agora · Claude age')
})

test('change-state-time D-9 the Now box in English reads Now · 12 min · Claude acts, Now · 5 h · you act and Now · Claude acts', () => {
  expect(nowText({ since: ago(12 * MINUTE) }, EN, 'en')).toContain('Now · 12 min · Claude acts')
  expect(nowText({ state: 'waiting-for-owner', since: ago(5 * HOUR) }, EN, 'en')).toContain('Now · 5 h · you act')
  expect(nowText({ since: null }, EN, 'en')).toContain('Now · Claude acts')
})

test('change-state-time D-9 the change panel draws a time on the Now box heading only: no stage row, agent row or other heading carries one', () => {
  const v = changeView({ state: { at: AT, value: { ...GAPS, since: ago(12 * MINUTE) } } })
  expect(flat(changeRows(v, PT_BR, CTX_T0)).filter(r => 'time' in r).map(r => r.key)).toEqual(['now:caption'])
})

test('change-state-time D-9 the band line gives what it gives with a null since, with since set', () => {
  const own = (since: string | null) => ({ id: 'feat', state: { at: AT, value: stateOf('feat', { phase: 5, since }) }, phases: PHASES })
  expect(bandLine(viewOf(FIXTURE, {}, { own: own(ago(12 * MINUTE)) }), PT_BR)).toEqual(bandLine(viewOf(FIXTURE, {}, { own: own(null) }), PT_BR))
})

test('change-state-time D-9 the stage detail rows give what they give with a null since, with since set, and carry no time', () => {
  const withSince = stageRows(changeView({ state: { at: AT, value: { ...GAPS, since: ago(12 * MINUTE) } } }), PT_BR, CTX_T0)
  const without = stageRows(changeView({ state: { at: AT, value: { ...GAPS, since: null } } }), PT_BR, CTX_T0)
  expect(withSince).toEqual(without)
  expect(flat(withSince).filter(r => 'time' in r)).toEqual([])
})

// ---------------------------------------------------------------- outside lines: the pane draws nothing from a roadmap's `outsideLines`

// Invariant: the pane draws nothing from `outsideLines`. Layer: roadmap-panel.ts#roadmapRows. Suite: the panel's tests, `plugin test plugins/panel`.
test('outside lines P-2 the roadmap panel draws the same rows for the fixture with and without outsideLines, in pt-BR and en', () => {
  const raw: { roadmaps: Record<string, unknown>[] } = JSON.parse(BOARD_STDOUT)
  const without = { ...raw, roadmaps: raw.roadmaps.map(({ outsideLines, ...r }) => r) }
  const bare = viewOf(valueOf(parseBoard(JSON.stringify(without))), { 'coordination-panels': PANELS })
  for (const text of [PT_BR, EN]) expect(roadmapRows(FIXTURE_VIEW, text, CTX)).toEqual(roadmapRows(bare, text, CTX))
})
