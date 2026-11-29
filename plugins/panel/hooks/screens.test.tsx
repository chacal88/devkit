// The screens' builders, pure (coordination-panels D-5, D-7, D-11, D-13, D-15). Suite: `plugin test plugins/panel` under the desktop
// app's bundled binary. Invariants: the roadmap panel draws every element of D-7 from the board and the states read, one board per
// roadmap with the Now box once in the first; every figure for the whole project sums every board; a line whose state was never read
// has no dots, no stage count and no who-acts text; the band draws the session's change line, else the roadmap line, else `◐ devkit`;
// both languages. Layer: `roadmap-panel.ts`, `band.tsx` and `rows.tsx` (`rowsText`), called directly on the fixtures.

import { expect, test } from 'claude-code/testing'

import type { PanelsPhases, PanelsView } from '../types'
import { bandLine } from './band'
import { BOARD_STDOUT } from './fixtures/board'
import { STATE_STDOUT } from './fixtures/state'
import { MOCK } from './look'
import { parseBoard, parseState } from './model'
import type { Board, Parsed, StateEntry } from './model'
import { roadmapRows } from './roadmap-panel'
import type { RoadmapCtx } from './roadmap-panel'
import { rowsText } from './rows'
import type { Row } from './rows'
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
  expect(lines.indexOf('Agora · você age')).toBeLessThan(lines.indexOf('Rodadas · 54 de 65 completas'))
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

test('D-7 #9 the rounds strip: its heading counts complete rounds of all rounds, one chip per round with its glyph and counts', () => {
  const rows = roadmapRows(FIXTURE_VIEW, PT_BR, CTX)
  const strip = rows.find(r => r.kind === 'wagons')
  const chips = strip?.kind === 'wagons' ? strip.chips : []
  expect(chips).toHaveLength(65)
  expect(chips.slice(0, 2)).toEqual(['✓ 1 1/1', '✓ 2 1/1'])
  expect(chips[20]).toBe('◐ 17i 1/2')
  expect(chips[36]).toBe('○ 20b 0/1')
  expect(chips[38]).toBe('– 22 0/0')
  expect(textOf(FIXTURE_VIEW)).toContain('Rodadas · 54 de 65 completas')
  expect(textOf(FIXTURE_VIEW, EN)).toContain('Rounds · 54 of 65 complete')
})

test('D-7 #9 a board with no round draws the heading and no chip row', () => {
  const rows = roadmapRows(viewOf(ONE({})), PT_BR, CTX)
  expect(rows.filter(r => r.kind === 'wagons')).toEqual([])
  expect(rowsText(rows)).toContain('Rodadas · 0 de 0 completas')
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
  expect(lines.slice(at + 1, at + 3)).toEqual(['  Claude age', ''])
})

test('D-13 an in-progress line whose state was never read is drawn without dots, stage count or who-acts text', () => {
  const v = viewOf(ONE({ inProgress: [{ id: 'unread' }] }))
  const lines = textOf(v)
  const at = lines.indexOf('◐ unread')
  expect(at).toBeGreaterThan(0)
  expect(lines[at + 1]).toBe('')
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
