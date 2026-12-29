// The screens' builders, pure (coordination-panels D-5, D-7, D-11, D-13, D-15; panel-readable-roadmap D-8). Suite: `plugin test
// plugins/panel` under the desktop app's bundled binary. Invariants: the roadmap panel draws one roadmap at a time, its open lines by
// title and state, the lines listed apart, the delivered ones folded and the changes no roadmap lists; the banner counts every
// roadmap, an id once; a line whose state was never read says it is in progress and has no stage and no Open press; every press
// carries its mark; the band draws the session's change line, else the roadmap line, else `◐ devkit`; the change panel (D-8), the
// stage detail (D-9) and the help panel (D-10) draw every element of their tables from the state, the stage results, `tasks.md`, the
// proposal's summary and the project's config, and a change whose state was not read draws one line and no stage rows; both
// languages. Layer: `roadmap-panel.ts`, `band.tsx`, `change-panel.ts`, `stage-detail.ts`, `help-panel.ts` and `rows.tsx`
// (`rowsText`), called directly on the fixtures.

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
import { stageCount } from './model'
import type { Board, Parsed, StateEntry } from './model'
import { readPhases } from './phases'
import { readProject } from './project'
import { roadmapRows, sinceLabel } from './roadmap-panel'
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

// ---------------------------------------------------------------- D-7 #1: the title

test('D-7 #1 the title bar reads devkit · roadmaps with the Refresh button, in both languages', () => {
  expect(textOf(FIXTURE_VIEW)[0]).toBe('devkit · roadmaps › Atualizar')
  expect(textOf(FIXTURE_VIEW, EN)[0]).toBe('devkit · roadmaps › Refresh')
  const [title] = roadmapRows(FIXTURE_VIEW, PT_BR, CTX)
  expect(title?.kind === 'title' ? title.button?.press.action : undefined).toEqual({ kind: 'refresh' })
})

// ---------------------------------------------------------------- D-7 #20, and the lines with no board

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

// The help link's invariants of D-7 #19 go on with the new row kind (a press): once, after the last section, opening the help panel.
test('D-7 #19 the help link is drawn once, after the selected roadmap\'s sections and the outside block, in both languages', () => {
  const lines = textOf(FIXTURE_VIEW)
  expect(lines.filter(l => l === '› Como usar · comandos')).toHaveLength(1)
  expect(lines.indexOf('› Como usar · comandos')).toBeGreaterThan(lines.indexOf('Fora dos roadmaps · 1'))
  expect(textOf(FIXTURE_VIEW, EN)).toContain('› How to use · commands')
})

test('D-7 #19 the roadmap panel\'s help press opens the help panel', () => {
  const help = roadmapRows(FIXTURE_VIEW, PT_BR, CTX).find(r => r.key === 'help')
  expect(help?.kind === 'press' ? help.press.action : undefined).toEqual({ kind: 'help' })
})

test('D-7 before any read the panel is its title and the not-read footer', () => {
  expect(textOf({ kind: 'report', errors: { states: {} } })).toEqual(['devkit · roadmaps › Atualizar', '', 'Nada lido ainda.'])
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
  expect(textOf(v).slice(1, 4)).toEqual(['Não foi possível ler o roadmap: boom', '', '2 changes esperam você · 1 em andamento'])
  expect(textOf(v, EN)[1]).toBe('Could not read the roadmap: boom')
})

test('D-7 a state\'s error line is drawn right above that change\'s line, which keeps its last good state, in both languages', () => {
  const board = boardOf([rm('default', ['a', 'b'], { groups: { inProgress: [{ id: 'a', machine: null }, { id: 'b', machine: null }] } })])
  const v = viewOf(board, { a: stateOf('a'), b: stateOf('b') }, { errors: { states: { b: { kind: 'failed', line: 'boom' } } } })
  const lines = textOf(v)
  const at = lines.indexOf('› b')
  expect(lines[at - 1]).toBe('Não foi possível ler o estado de b: boom')
  expect(textOf(v, EN)).toContain('Could not read the state of b: boom')
})

// ---------------------------------------------------------------- the roadmap screen: one roadmap at a time (panel-readable-roadmap D-8, D-9)
// Invariants: one choice per roadmap and the sections of the selected one only, in the order of D-8; the count is the board's `left`;
// every open line is drawn by its title with its state in words and unfolds at a press; every press carries one mark and no text
// does; no round, group heading or empty group is drawn. Layer: `roadmap-panel.ts` and `rows.tsx` (`rowsText`), called directly.

/** A roadmap of the board: its name, its open lines (`[id, title]`, or an object) and anything else. */
const rm = (name: string, open: (string | Record<string, unknown>)[] = [], more: Record<string, unknown> = {}): Record<string, unknown> => ({
  name,
  file: name === 'default' ? 'openspec/roadmap.md' : `openspec/roadmaps/${name}.md`,
  total: open.length + 2,
  left: open.length,
  title: null,
  about: null,
  openLines: open.map(l => (typeof l === 'string' ? { id: l, title: null, description: null, text: '' } : { title: null, description: null, text: '', ...l })),
  outsideLines: [],
  ...more,
  groups: { inProgress: [], ready: [], waiting: [], stuck: [], archived: [], ...(more.groups as Record<string, unknown> | undefined) },
})
const boardWithOutside = (roadmaps: unknown[], outside: unknown[] = []): Board => valueOf(parseBoard(JSON.stringify({ version: 1, roadmaps, invalid: [], outside })))
/** The keys of the drawn rows but the spaces. */
const keysOf = (v: PanelsView, ctx: RoadmapCtx = CTX): string[] => roadmapRows(v, PT_BR, ctx).filter(r => r.kind !== 'space').map(r => r.key)
/** The lines of the screen with no empty one. */
const screen = (v: PanelsView, text = PT_BR, ctx: RoadmapCtx = CTX): string[] => textOf(v, text, ctx).filter(l => l !== '')
const unfoldedCtx = (...keys: string[]): RoadmapCtx => ({ ...CTX, unfolded: Object.fromEntries(keys.map(k => [k, true])) })
const rowOf = (v: PanelsView, key: string, ctx: RoadmapCtx = CTX, text = PT_BR): Row | undefined => flat(roadmapRows(v, text, ctx)).find(r => r.key === key)
const pressRow = (v: PanelsView, key: string, ctx: RoadmapCtx = CTX, text = PT_BR): Extract<Row, { kind: 'press' }> | undefined => {
  const row = rowOf(v, key, ctx, text)
  return row?.kind === 'press' ? row : undefined
}

const SIX = boardOf([
  rm('default', ['d1']),
  rm('compozy'),
  rm('coordinator', ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'], { title: 'Coordenação' }),
  rm('panels', ['p1', 'p2', 'p3'], { title: 'Painel' }),
  rm('suite'),
  rm('train'),
])
const choicesRow = (v: PanelsView, ctx: RoadmapCtx = CTX): Extract<Row, { kind: 'choices' }> | undefined => {
  const row = rowOf(v, 'choices', ctx)
  return row?.kind === 'choices' ? row : undefined
}

test('S-1 one choice per roadmap with its count, more open lines first, the selected one marked ⌄, and only its sections', () => {
  const v = viewOf(SIX)
  expect(choicesRow(v)?.choices.map(c => c.label)).toEqual(['⌄ Coordenação 9', '› Painel 3', '› default 1', '› compozy 0', '› suite 0', '› train 0'])
  expect(choicesRow(v)?.choices.map(c => c.selected)).toEqual([true, false, false, false, false, false])
  expect(choicesRow(v)?.choices[1]?.press).toEqual({ key: 'pick:panels', action: { kind: 'pick', name: 'panels' } })
  expect(keysOf(v).filter(k => k.startsWith('line:')).every(k => k.startsWith('line:coordinator:'))).toBe(true)
  const picked = viewOf(SIX)
  expect(choicesRow(picked, { ...CTX, picked: 'panels' })?.choices.map(c => c.label)[1]).toBe('⌄ Painel 3')
  expect(keysOf(picked, { ...CTX, picked: 'panels' }).filter(k => k.startsWith('line:'))).toEqual(['line:panels:p1', 'line:panels:p2', 'line:panels:p3'])
})

test('S-1 the session\'s change picks the first roadmap that lists it', () => {
  expect(keysOf(viewOf(SIX), { ...CTX, session: 'p2' }).filter(k => k.startsWith('line:'))[0]).toBe('line:panels:p1')
})

test('S-1 one roadmap draws its one choice and its sections; no roadmap draws no banner, choice or section', () => {
  const one = viewOf(boardOf([rm('default', ['a'])]))
  expect(choicesRow(one)?.choices.map(c => c.label)).toEqual(['⌄ default 1'])
  expect(keysOf(one)).toContain('line:default:a')
  expect(keysOf(viewOf(boardOf([])))).toEqual(['title', 'no-roadmap', 'help', 'footer'])
})

/** Every section of D-8 at once: an about, one open line in each kind of apart list, delivered ids and an outside row. */
const EVERY = boardWithOutside(
  [
    rm('default', ['a', 'u', 'p'], {
      total: 9,
      about: 'O que cobre.',
      groups: { inProgress: [{ id: 'a', machine: null }], archived: ['u', 'z1'] },
      outsideLines: [
        { id: 't1', kind: 'ticked' },
        { id: 'u', kind: 'archived-unticked' },
        { id: 'p', kind: 'previous' },
      ],
    }),
  ],
  [{ id: 'loose', machine: null }],
)

test('S-2 the whole screen in the order of D-8, by key', () => {
  const v = viewOf(EVERY, {}, { errors: { board: { kind: 'failed', line: 'boom' }, states: {} } })
  expect(keysOf(v)).toEqual([
    'title',
    'error:board',
    'banner',
    'choices',
    'about',
    'count',
    'line:default:a',
    'line:default:u',
    'line:default:p',
    'ticked:default',
    'archived-unticked:default',
    'previous:default',
    'archived:default',
    'outside:heading',
    'outside:note',
    'outside:loose',
    'help',
    'footer',
  ])
})

test('S-2 with no sentence, nothing apart, nothing delivered and nothing outside, those rows are not drawn', () => {
  const v = viewOf(boardOf([rm('default', ['a'], { total: 1, groups: { ready: [{ id: 'a' }] } })]))
  expect(keysOf(v)).toEqual(['title', 'banner', 'choices', 'count', 'line:default:a', 'help', 'footer'])
})

test('S-2 the screen as lines, in pt-BR and en, with the title, the banner and the refresh label', () => {
  const v = viewOf(boardOf([rm('default', ['a'], { total: 2, groups: { ready: [{ id: 'a' }] }, about: 'About it.' })]))
  expect(screen(v)).toEqual(['devkit · roadmaps › Atualizar', 'Nada espera você · nada em andamento', '⌄ default 1', 'About it.', 'Falta 1 de 2 · arquivo roadmap.md', '› a', '  pronta para começar', '› Como usar · comandos', 'Atualizado agora · próxima em 5 min'])
  expect(screen(v, EN)).toEqual(['devkit · roadmaps › Refresh', 'Nothing waits for you · nothing in progress', '⌄ default 1', 'About it.', '1 left of 2 · file roadmap.md', '› a', '  ready to start', '› How to use · commands', 'Updated now · next in 5 min'])
  expect(textOf(v).slice(0, 3)).toEqual(['devkit · roadmaps › Atualizar', '', 'Nada espera você · nada em andamento'])
})

test('S-2 an empty group draws no heading, count or line of it', () => {
  const v = viewOf(boardOf([rm('default', ['a'], { groups: { ready: [{ id: 'a' }] } })]))
  expect(screen(v).filter(l => /Travadas|Esperando|Em andamento|Prontas|Nenhuma|Arquivadas/.test(l))).toEqual([])
})

const countOf = (roadmap: Record<string, unknown>, text = PT_BR): string => {
  const row = rowOf(viewOf(boardOf([roadmap])), 'count', CTX, text)
  return row?.kind === 'heading' ? row.text : ''
}

test('S-3 the count line reads many, one, none and no line at all, in both languages', () => {
  const many = rm('default', ['a'], { left: 9, total: 101 })
  const one = rm('default', ['a'], { total: 74 })
  const none = rm('default', [], { total: 21 })
  const empty = rm('default', [], { total: 0 })
  expect([countOf(many), countOf(one), countOf(none), countOf(empty)]).toEqual(['Faltam 9 de 101', 'Falta 1 de 74', 'Tudo entregue · 21 de 21', 'Nenhuma linha ainda'])
  expect([countOf(many, EN), countOf(one, EN), countOf(none, EN), countOf(empty, EN)]).toEqual(['9 left of 101', '1 left of 74', 'All delivered · 21 of 21', 'No line yet'])
  expect(screen(viewOf(boardOf([none])))).toContain('Nada em aberto neste roadmap.')
  expect(screen(viewOf(boardOf([none])), EN)).toContain('Nothing open on this roadmap.')
  for (const roadmap of [many, empty]) expect(keysOf(viewOf(boardOf([roadmap])))).not.toContain('nothing')
})

test('S-3 the archived and total counts that disagree with left change nothing, and the file name is on the right', () => {
  const v = viewOf(boardOf([rm('coordinator', ['a'], { left: 9, total: 101, archived: 53 })]))
  expect(rowOf(v, 'count')).toMatchObject({ text: 'Faltam 9 de 101', right: 'arquivo coordinator.md' })
})

test('S-3 a board with no left draws the update line in place of the choices and the sections, keeping the banner and the outside block', () => {
  const v = viewOf(boardWithOutside([{ name: 'default', file: 'openspec/roadmap.md', total: 4, groups: { ready: [{ id: 'a' }] } }], [{ id: 'loose', machine: null }]))
  expect(keysOf(v)).toEqual(['title', 'banner', 'no-board', 'outside:heading', 'outside:note', 'outside:loose', 'help', 'footer'])
  expect(screen(v)).toContain(PT_BR.noBoard)
})

/** One open line of each kind on `default`, in file order unlike the drawn order, and the line one waits for on `alpha`. */
const STATES_BOARD = boardOf([
  rm('default', [
    { id: 'gone', title: 'Gone' },
    { id: 'wait', title: 'Waits' },
    { id: 'ready', title: 'Ready' },
    { id: 'stuck', title: 'Stuck' },
    { id: 'far', title: 'Far' },
    { id: 'here', title: 'Here' },
    { id: 'owner', title: 'Owner' },
    { id: 'blank', title: 'Blank' },
    { id: 'unticked', title: 'Unticked' },
    { id: 'previous', title: 'Previous' },
  ], {
    groups: {
      inProgress: [
        { id: 'here', machine: null },
        { id: 'owner', machine: null },
        { id: 'far', machine: 'linux-box', state: { change: 'far', state: 'waiting-for-owner' } },
        { id: 'blank', machine: null },
        { id: 'unticked', machine: null },
        { id: 'previous', machine: null },
      ],
      ready: [{ id: 'ready' }],
      waiting: [{ id: 'wait', waitsFor: 'second' }],
      stuck: [{ id: 'stuck', reason: 'os testes falharam' }],
      archived: ['unticked'],
    },
    outsideLines: [
      { id: 'unticked', kind: 'archived-unticked' },
      { id: 'previous', kind: 'previous' },
    ],
  }),
  rm('alpha', [{ id: 'second', title: 'Prova ao vivo: segunda rodada' }]),
])
const STATES = { here: stateOf('here'), owner: stateOf('owner', { state: 'waiting-for-owner' }), unticked: stateOf('unticked'), previous: stateOf('previous') }
const linesDrawn = (text = PT_BR, board: Board = STATES_BOARD, states: Record<string, StateEntry> = STATES): [string, string | undefined][] =>
  rowsOfKind(roadmapRows(viewOf(board, states), text, { ...CTX, picked: 'default' }), 'press')
    .filter(r => r.key.startsWith('line:'))
    .map(r => [r.label, r.state?.text])

test('S-4 each state in words, the waiting-for-you line first, then in progress, stuck, ready, waiting and the rest, in file order inside', () => {
  expect(linesDrawn()).toEqual([
    ['› Owner', 'espera você'],
    ['› Far', 'em andamento · linux-box'],
    ['› Here', 'em andamento · esta máquina'],
    ['› Blank', 'em andamento'],
    ['› Stuck', 'travada: os testes falharam'],
    ['› Ready', 'pronta para começar'],
    ['› Waits', 'esperando “Prova ao vivo: segunda rodada”'],
    ['› Gone', 'arquivamento em andamento'],
    ['› Unticked', 'arquivada, falta marcar a linha'],
    ['› Previous', 'começada no roteiro anterior'],
  ])
})

test('S-4 the same states in English', () => {
  expect(linesDrawn(EN).map(([, state]) => state)).toEqual([
    'waits for you',
    'in progress · linux-box',
    'in progress · this machine',
    'in progress',
    'stuck: os testes falharam',
    'ready to start',
    'waiting for “Prova ao vivo: segunda rodada”',
    'being archived',
    'archived, its line not ticked yet',
    'begun under the previous script',
  ])
})

test('S-4 a line with no title shows its id, a wait for a line with no title or none on a board shows the id, and an unnamed machine reads in progress', () => {
  const board = boardOf([rm('default', ['w', 'x', 'y', 'u'], { groups: { waiting: [{ id: 'w', waitsFor: 'x' }, { id: 'y', waitsFor: 'nowhere' }], inProgress: [{ id: 'u', machine: '' }] } })])
  expect(linesDrawn(PT_BR, board, {})).toEqual([
    ['› u', 'em andamento'],
    ['› w', 'esperando “x”'],
    ['› y', 'esperando “nowhere”'],
    ['› x', 'arquivamento em andamento'],
  ])
})

test('S-4 a waiting-for-you line is tinted and toned as the owner\'s, a far one is not', () => {
  const v = viewOf(STATES_BOARD, STATES)
  const ctx = { ...CTX, picked: 'default' }
  expect(pressRow(v, 'line:default:owner', ctx)).toMatchObject({ tint: true, state: { tone: 'owner' } })
  expect(pressRow(v, 'line:default:far', ctx)?.tint).toBeUndefined()
  expect([pressRow(v, 'line:default:far', ctx)?.state?.tone, pressRow(v, 'line:default:stuck', ctx)?.state?.tone, pressRow(v, 'line:default:ready', ctx)?.state?.tone]).toEqual(['running', 'stuck', 'quiet'])
})

test('S-4 the banner counts the far line as in progress and not as waiting', () => {
  expect(screen(viewOf(STATES_BOARD, STATES))).toContain('2 changes esperam você · 5 em andamento')
})

const DETAILED = (line: Record<string, unknown>, groups: Record<string, unknown>): Board => boardOf([rm('default', [{ id: 'a', title: 'A', description: 'O que faz.', text: 'the text of it', ...line }], { groups })])
const HERE = { inProgress: [{ id: 'a', machine: null, phases: 6 }] }
const under = (board: Board, states: Record<string, StateEntry> = {}, text = PT_BR): string[] => {
  const lines = textOf(viewOf(board, states), text, unfoldedCtx('line:default:a'))
  const at = lines.indexOf('⌄ A')
  return lines.slice(at + 2, lines.indexOf('', at))
}

test('S-5 a line of this clone unfolds to its description, its stage with the phase and count, Open, its text and its id, in both languages', () => {
  const state = stateOf('a', { stageTitle: 'Implementação', phase: 2 })
  expect(under(DETAILED({}, HERE), { a: state })).toEqual([
    '  O que faz.',
    '  Etapa: Implementação, fase 2 de 6 · 9 de 15 etapas feitas'.replace('9 de 15', `${stageCount(state.stages, state.stage)} de 15`),
    '  › Abrir a change',
    '  Texto completo da linha:',
    '  the text of it',
    '  id: a',
  ])
  const en = under(DETAILED({}, HERE), { a: stateOf('a', { stageTitle: 'Implementation', phase: null }) }, EN)
  expect(en).toEqual(['  O que faz.', '  Stage: Implementation · 10 of 15 stages done', '  › Open the change', '  Full text of the line:', '  the text of it', '  id: a'])
  expect(rowOf(viewOf(DETAILED({}, HERE), { a: state }), 'line:default:a:open', unfoldedCtx('line:default:a'))).toMatchObject({ press: { key: 'change:a', action: { kind: 'change', id: 'a' } } })
})

test('S-5 a state with no readable stage draws no stage line and still has Open', () => {
  const state = stateOf('a', { stages: null, stage: null, stageTitle: null })
  expect(under(DETAILED({}, HERE), { a: state })).toEqual(['  O que faz.', '  › Abrir a change', '  Texto completo da linha:', '  the text of it', '  id: a'])
})

test('S-5 a line on another machine has its stage and no Open', () => {
  const state = { change: 'a', state: 'running', stage: 'implementation', stageTitle: 'Implementação', stages: ['open', 'implementation'] }
  const board = DETAILED({}, { inProgress: [{ id: 'a', machine: 'linux-box', state }] })
  expect(under(board)).toEqual(['  O que faz.', '  Etapa: Implementação · 1 de 2 etapas feitas', '  Texto completo da linha:', '  the text of it', '  id: a'])
})

test('S-5 machine and state both null, and a ready line, draw no stage and no Open', () => {
  const plain = ['  O que faz.', '  Texto completo da linha:', '  the text of it', '  id: a']
  expect(under(DETAILED({}, HERE))).toEqual(plain)
  expect(under(DETAILED({}, { ready: [{ id: 'a' }] }), { a: stateOf('a') })).toEqual(plain)
})

test('S-5 with no description, no title or an empty text those lines are not drawn', () => {
  const ready = { ready: [{ id: 'a' }] }
  expect(under(DETAILED({ description: null }, ready))).toEqual(['  Texto completo da linha:', '  the text of it', '  id: a'])
  expect(under(DETAILED({ text: '' }, ready))).toEqual(['  O que faz.', '  id: a'])
  expect(pressRow(viewOf(DETAILED({ title: null }, ready)), 'line:default:a')?.label).toBe('› a')
})

test('S-5 a folded line draws none of its detail', () => {
  expect(screen(viewOf(DETAILED({}, HERE))).filter(l => l.includes('O que faz') || l.includes('id: a'))).toEqual([])
})

/** The labels that start with a press mark in the text form, in order. */
const markedIn = (lines: readonly string[]): string[] => lines.flatMap(l => l.trim().split(' · ').flatMap(part => /(?:^| )([›⌄] .*)$/.exec(part)?.[1] ?? []))
/** Every button's label of the rows, in drawn order. */
const buttonsIn = (rows: readonly Row[]): string[] =>
  flat(rows).flatMap(r =>
    r.kind === 'press' ? [r.label] : r.kind === 'choices' ? r.choices.map(c => c.label) : r.kind === 'title' && r.button !== undefined ? [r.button.label] : r.kind === 'heading' && r.press !== undefined ? [r.text] : [],
  )
const textsIn = (rows: readonly Row[]): string[] => flat(rows).flatMap(r => (r.kind === 'text' || r.kind === 'caption' || r.kind === 'foot' ? [r.text] : r.kind === 'line' ? [r.text, r.sub ?? ''] : r.kind === 'heading' && r.press === undefined ? [r.text, r.right ?? ''] : []))

test('S-6 every button\'s label starts with a mark, no text does, and the text form prints the same marked labels in order', () => {
  const v = viewOf(EVERY, { a: stateOf('a') })
  for (const ctx of [CTX, unfoldedCtx('line:default:a', 'ticked:default', 'archived:default', 'outside:loose')]) {
    const rows = roadmapRows(v, PT_BR, ctx)
    const buttons = buttonsIn(rows)
    expect(buttons.length).toBeGreaterThan(5)
    expect(buttons.filter(l => !/^[›⌄] /.test(l))).toEqual([])
    expect(textsIn(rows).filter(l => /^[›⌄]/.test(l))).toEqual([])
    expect(markedIn(rowsText(rows))).toEqual(buttons)
  }
})

test('S-6 the row kinds print their press marks, state and indent in the text form', () => {
  const press = (key: string) => ({ key, action: { kind: 'unfold' as const, key } })
  const rows: Row[] = [
    { kind: 'title', key: 'title', text: 'T', button: { label: '› Atualizar', press: press('r') } },
    { kind: 'choices', key: 'choices', choices: [{ label: '⌄ a 1', press: press('a'), selected: true }, { label: '› b 0', press: press('b'), selected: false }] },
    { kind: 'press', key: 'p', label: '⌄ Line', press: press('p'), state: { text: 'ready', tone: 'quiet' } },
    { kind: 'text', key: 't', text: 'detail', under: true },
    { kind: 'press', key: 'o', label: '› Open', press: press('o'), under: true },
    { kind: 'caption', key: 'c', text: 'id: x', under: true },
    { kind: 'press', key: 'help', label: '› Help', press: press('help'), right: 'commands' },
  ]
  expect(rowsText(rows)).toEqual(['T › Atualizar', '⌄ a 1 · › b 0', '⌄ Line', '  ready', '  detail', '  › Open', '  id: x', '› Help · commands'])
})

test('S-6 an unfolded row\'s label and the selected choice\'s carry ⌄, the others ›', () => {
  const v = viewOf(EVERY, { a: stateOf('a') })
  const ctx = unfoldedCtx('line:default:a')
  expect(pressRow(v, 'line:default:a', ctx)?.label).toBe('⌄ a')
  expect(pressRow(v, 'line:default:u', ctx)?.label).toBe('› u')
  expect(buttonsIn(roadmapRows(v, PT_BR, ctx)).filter(l => l.startsWith('⌄'))).toEqual(['⌄ default 3', '⌄ a'])
})

const APART = (ticked: string[], unticked: string[], previous: string[]): Board =>
  boardOf([
    rm('default', [...unticked, ...previous], {
      groups: { archived: unticked },
      outsideLines: [...ticked.map(id => ({ id, kind: 'ticked' })), ...unticked.map(id => ({ id, kind: 'archived-unticked' })), ...previous.map(id => ({ id, kind: 'previous' }))],
    }),
  ])
const apartLabels = (board: Board, text = PT_BR): string[] =>
  rowsOfKind(roadmapRows(viewOf(board), text, CTX), 'press')
    .filter(r => /^(ticked|archived-unticked|previous):/.test(r.key))
    .map(r => r.label)

test('S-7 each kind has one folded row with its number, in the singular and the plural, in both languages', () => {
  const one = APART(['t'], ['u'], ['p'])
  const two = APART(['t', 't2'], ['u', 'u2'], ['p', 'p2'])
  expect(apartLabels(one)).toEqual(['› 1 entregue sem registro próprio', '› 1 arquivada, falta marcar a linha', '› 1 começada no roteiro anterior'])
  expect(apartLabels(two)).toEqual(['› 2 entregues sem registro próprio', '› 2 arquivadas, falta marcar a linha', '› 2 começadas no roteiro anterior'])
  expect(apartLabels(one, EN)).toEqual(['› 1 delivered with no record of its own', '› 1 archived, its line not ticked yet', '› 1 begun under the previous script'])
  expect(apartLabels(two, EN)).toEqual(['› 2 delivered with no record of their own', '› 2 archived, their lines not ticked yet', '› 2 begun under the previous script'])
})

test('S-7 a kind unfolds to its explanation and its ids, and the other kinds stay folded', () => {
  const v = viewOf(APART(['t', 't2'], ['u'], ['p']))
  const lines = textOf(v, PT_BR, unfoldedCtx('ticked:default'))
  const at = lines.indexOf('⌄ 2 entregues sem registro próprio')
  expect(lines.slice(at + 1, at + 5)).toEqual([
    '  Contam como entregues: estão marcadas no roadmap, mas nenhuma change arquivada tem esse nome (por exemplo, foram feitas dentro de outra).',
    '  t',
    '  t2',
    '› 1 arquivada, falta marcar a linha',
  ])
  const unticked = textOf(v, PT_BR, unfoldedCtx('archived-unticked:default', 'previous:default'))
  expect(unticked).toContain('  A change já foi arquivada, mas a linha segue em aberto no arquivo do roadmap; por isso ainda conta em “Faltam”.')
  expect(unticked).toContain('  Foi começada com o processo antigo do devkit e termina por ele.')
  const en = textOf(v, EN, unfoldedCtx('ticked:default', 'archived-unticked:default', 'previous:default'))
  expect(en).toContain('  They count as delivered: ticked on the roadmap, but no archived change has that name (done inside another one, for example).')
  expect(en).toContain('  The change is archived, but its line is still open in the roadmap file, so it still counts as left.')
  expect(en).toContain("  It began with devkit's older process and ends by it.")
})

test('S-7 with none of the three kinds none of the rows is drawn', () => {
  expect(apartLabels(APART([], [], []))).toEqual([])
})

const ids20 = (n: number): string[] => Array.from({ length: n }, (_, i) => `c${i + 1}`)
const DELIVERED = (archived: string[], ticked: string[]): Board =>
  boardOf([rm('default', [], { total: archived.length + ticked.length, groups: { archived }, outsideLines: ticked.map(id => ({ id, kind: 'ticked' })) })])
const deliveredOf = (board: Board, text = PT_BR): string[] => {
  const lines = textOf(viewOf(board), text, unfoldedCtx('archived:default'))
  const at = lines.findIndex(l => l.startsWith('⌄ Ver') || l.startsWith('⌄ See'))
  return at < 0 ? [] : lines.slice(at, lines.indexOf('', at))
}

test('S-8 nothing delivered draws no row', () => expect(deliveredOf(DELIVERED([], []))).toEqual([]))

test('S-8 one delivered reads in the singular, in both languages', () => {
  expect(deliveredOf(DELIVERED(['c1'], []))).toEqual(['⌄ Ver a 1 já entregue', '  1 com change arquivada:', '  c1'])
  expect(deliveredOf(DELIVERED(['c1'], []), EN)).toEqual(['⌄ See the 1 delivered', '  1 with an archived change:', '  c1'])
})

test('S-8 20 archived are all listed, 21 list 20 and how many more', () => {
  expect(deliveredOf(DELIVERED(ids20(20), []))).toEqual(['⌄ Ver as 20 já entregues', '  20 com change arquivada:', ...ids20(20).map(i => `  ${i}`)])
  expect(deliveredOf(DELIVERED(ids20(21), [])).slice(-2)).toEqual(['  c20', '  … e 1 mais'])
})

test('S-8 the ticked and the archived count together, and the ticked are said to be on their own row', () => {
  const many = deliveredOf(DELIVERED(ids20(54), ids20(38).map(i => `t-${i}`)))
  expect([many[0], many.at(-2), many.at(-1)]).toEqual(['⌄ Ver as 92 já entregues', '  … e 34 mais', '  As outras 38 estão na linha “sem registro próprio”.'])
  expect(deliveredOf(DELIVERED(['c1'], ['t'])).at(-1)).toBe('  A outra está na linha “sem registro próprio”.')
  expect(deliveredOf(DELIVERED(['c1'], ['t', 't2']), EN).at(-1)).toBe('  The other 2 are on the row “no record of their own”.')
  expect(deliveredOf(DELIVERED(['c1'], ['t']), EN).at(-1)).toBe('  The other one is on the row “no record of their own”.')
})

test('S-8 with every delivered line ticked and none archived, no archived header is drawn, only the row that holds them, in both languages', () => {
  expect(deliveredOf(DELIVERED([], ['t', 't2']))).toEqual(['⌄ Ver as 2 já entregues', '  As outras 2 estão na linha “sem registro próprio”.'])
  expect(deliveredOf(DELIVERED([], ['t', 't2']), EN)).toEqual(['⌄ See the 2 delivered', '  The other 2 are on the row “no record of their own”.'])
})

test('S-8 an archived, unticked id is not counted as delivered', () => {
  const board = boardOf([rm('default', ['u'], { total: 2, groups: { archived: ['u', 'c1'] }, outsideLines: [{ id: 'u', kind: 'archived-unticked' }] })])
  expect(pressRow(viewOf(board), 'archived:default')?.label).toBe('› Ver a 1 já entregue')
})

/** 2026-12-28, the pane's clock of the outside tests. */
const DAY_CTX: RoadmapCtx = { ...CTX, now: Date.UTC(2026, 11, 28, 12) }
const OUTSIDE_ROWS = [
  { id: 'loose', machine: null, state: null },
  { id: 'read', machine: null, state: null },
  { id: 'over', machine: null, state: null },
  { id: 'far', machine: 'linux-box', lastCommit: '2026-11-24', state: { change: 'far', state: 'waiting-for-owner' } },
  { id: 'noday', machine: 'linux-box', lastCommit: null },
  { id: 'nomachine', machine: null, lastCommit: '2026-11-24' },
  { id: 'old', machine: 'mac-box', lastCommit: '2025-03-02' },
]
const OUTSIDE_STATES = { read: stateOf('read'), over: stateOf('over', { state: 'archived' }) }
const outsideOfView = (roadmaps: unknown[] = [rm('default')], states: Record<string, StateEntry> = OUTSIDE_STATES): PanelsView =>
  viewOf(boardWithOutside(roadmaps, OUTSIDE_ROWS), states)
const outsideBlock = (v: PanelsView, text = PT_BR, ctx: RoadmapCtx = DAY_CTX): string[] => {
  const lines = textOf(v, text, ctx)
  const at = lines.findIndex(l => l.startsWith('Fora dos roadmaps') || l.startsWith('Outside the roadmaps'))
  return lines.slice(at, lines.indexOf('', at))
}

test('S-9 the outside block: its count, its note, and each row\'s words, in both languages', () => {
  expect(outsideBlock(outsideOfView())).toEqual([
    'Fora dos roadmaps · 7',
    'Changes começadas que nenhum roadmap lista: o branch existe e ainda não foi mesclado.',
    'loose',
    '  em andamento',
    '› read',
    '  em andamento · esta máquina',
    '› over',
    '  arquivada',
    'far',
    '  branch sem mescla · linux-box · parado desde 24/11',
    'noday',
    '  branch sem mescla · linux-box',
    'nomachine',
    '  branch sem mescla · parado desde 24/11',
    'old',
    '  branch sem mescla · mac-box · parado desde 02/03/2025',
  ])
  expect(outsideBlock(outsideOfView(), EN)).toEqual([
    'Outside the roadmaps · 7',
    'Changes begun that no roadmap lists: the branch exists and is not merged yet.',
    'loose',
    '  in progress',
    '› read',
    '  in progress · this machine',
    '› over',
    '  archived',
    'far',
    '  branch not merged · linux-box · no commit since Nov 24',
    'noday',
    '  branch not merged · linux-box',
    'nomachine',
    '  branch not merged · no commit since Nov 24',
    'old',
    '  branch not merged · mac-box · no commit since Mar 2, 2025',
  ])
})

test('S-9 a row of this clone that waits for the owner reads so, a far one has no press and counts in no figure', () => {
  const v = outsideOfView([rm('default')], { read: stateOf('read', { state: 'waiting-for-owner' }) })
  // Invariant: a row of this clone that waits for the owner reads so in both languages, tinted.
  expect(pressRow(v, 'outside:read', DAY_CTX)).toMatchObject({ state: { text: 'espera você', tone: 'owner' }, tint: true })
  expect(pressRow(v, 'outside:read', DAY_CTX, EN)).toMatchObject({ state: { text: 'waits for you', tone: 'owner' }, tint: true })
  expect(rowOf(v, 'outside:far', DAY_CTX)?.kind).toBe('line')
  expect(screen(v, PT_BR, DAY_CTX)).toContain('Nada espera você · nada em andamento')
})

test('S-9 a press on a row of this clone unfolds its stage, id and, with a state, Open', () => {
  const v = outsideOfView([rm('default')], { read: stateOf('read', { stageTitle: 'Implementação' }) })
  const ctx = { ...DAY_CTX, unfolded: { 'outside:read': true, 'outside:loose': true } }
  expect(outsideBlock(v, PT_BR, ctx).slice(2, 8)).toEqual([
    'loose',
    '  em andamento',
    '⌄ read',
    '  em andamento · esta máquina',
    '  Etapa: Implementação · 10 de 15 etapas feitas',
    '  id: read',
  ])
  expect(rowOf(v, 'outside:read:open', ctx)).toMatchObject({ label: '› Abrir a change', press: { key: 'change:read', action: { kind: 'change', id: 'read' } } })
  expect(rowOf(v, 'outside:loose:open', ctx)).toBeUndefined()
})

/** The outside block's rows of one change `loose` of the board, with no machine and no day. */
const LOOSE = (row: Record<string, unknown> = {}): unknown => ({ id: 'loose', machine: null, state: null, lastCommit: null, ...row })
const looseView = (row: unknown, states: Record<string, StateEntry> = {}, extra: Partial<PanelsView> = {}): PanelsView =>
  viewOf(boardWithOutside([rm('default')], [row]), states, extra)
const LOOSE_OPEN: RoadmapCtx = { ...DAY_CTX, unfolded: { 'outside:loose': true } }
const LOOSE_ERROR: Partial<PanelsView> = { errors: { states: { loose: { kind: 'failed', line: 'boom' } } } }

for (const [text, words, error] of [
  [PT_BR, 'em andamento', 'Não foi possível ler o estado de loose: boom'],
  [EN, 'in progress', 'Could not read the state of loose: boom'],
] as const) {
  test(`S-9 a row with no machine, no day and no state is a plain line that unfolds to nothing, its state error above it, reading ${words}`, () => {
    const v = looseView(LOOSE(), {}, LOOSE_ERROR)
    expect(rowOf(v, 'outside:loose', LOOSE_OPEN, text)).toEqual({ kind: 'line', key: 'outside:loose', text: 'loose', sub: words, tone: 'running' })
    expect(outsideBlock(v, text, LOOSE_OPEN).slice(2)).toEqual([error, 'loose', `  ${words}`])
  })

  test(`S-9 a row with a state whose own read failed is a press reading ${words}, with the error above and no Open`, () => {
    const v = looseView(LOOSE({ state: { change: 'loose', state: 'running' } }), {}, LOOSE_ERROR)
    expect(rowOf(v, 'outside:loose', LOOSE_OPEN, text)).toMatchObject({ kind: 'press', label: '⌄ loose', state: { text: words, tone: 'running' } })
    expect(outsideBlock(v, text, LOOSE_OPEN).slice(2)).toEqual([error, '⌄ loose', `  ${words}`, '  id: loose'])
    expect(rowOf(v, 'outside:loose:open', LOOSE_OPEN, text)).toBeUndefined()
  })
}

test('S-9 the same row with the pane\'s own read is a press with Open', () => {
  const v = looseView(LOOSE(), { loose: stateOf('loose') })
  expect(rowOf(v, 'outside:loose', LOOSE_OPEN)).toMatchObject({ kind: 'press', label: '⌄ loose' })
  expect(rowOf(v, 'outside:loose:open', LOOSE_OPEN)).toMatchObject({ press: { key: 'change:loose', action: { kind: 'change', id: 'loose' } } })
})

test('S-9 a blocked row of this clone reads as one that waits for the owner, tinted', () => {
  const v = looseView(LOOSE(), { loose: stateOf('loose', { state: 'blocked' }) })
  expect(rowOf(v, 'outside:loose', DAY_CTX)).toMatchObject({ kind: 'press', state: { text: 'espera você', tone: 'owner' }, tint: true })
})

test('S-9 the block is the same under each selected roadmap, and not drawn with no outside row', () => {
  const v = outsideOfView([rm('default', ['a']), rm('alpha', ['b', 'c'])])
  expect(outsideBlock(v, PT_BR, { ...DAY_CTX, picked: 'default' })).toEqual(outsideBlock(v, PT_BR, { ...DAY_CTX, picked: 'alpha' }))
  expect(keysOf(viewOf(boardOf([rm('default')]))).filter(k => k.startsWith('outside'))).toEqual([])
})

test('S-9 the real board of the remote run draws aaa as in progress on avel and zzz as an unmerged branch of it', () => {
  const v = viewOf(valueOf(parseBoard(REMOTE_BOARD_STDOUT)))
  const lines = screen(v, PT_BR, DAY_CTX)
  expect(lines[lines.findIndex(l => l.endsWith(' aaa')) + 1]).toBe('  em andamento · avel')
  expect(lines[lines.indexOf('zzz') + 1]).toBe('  branch sem mescla · avel · parado desde 07/12')
})

test('S-10 a board with open rounds draws no round\'s label, title or count', () => {
  const rounds = [{ label: '30', title: 'Round 30: loop fixes', delivered: 0, total: 3 }]
  const v = viewOf(boardOf([rm('default', ['a'], { rounds, places: 4 })]))
  for (const text of [PT_BR, EN]) expect(screen(v, text).filter(l => /Round|Rodada|loop fixes|30|até|up to/.test(l))).toEqual([])
})

test('S-11 the sentence of the selected roadmap is drawn once under the choices, and none draws no line', () => {
  const v = viewOf(boardOf([rm('panels', ['a'], { about: 'O painel lateral.' }), rm('suite', [])]))
  const lines = screen(v)
  expect(lines.filter(l => l === 'O painel lateral.')).toHaveLength(1)
  expect(lines.indexOf('O painel lateral.')).toBe(lines.indexOf('⌄ panels 1 · › suite 0') + 1)
  const without = screen(viewOf(boardOf([rm('panels', ['a'])])))
  expect(without[without.indexOf('⌄ panels 1') + 1]).toBe('Falta 1 de 3 · arquivo panels.md')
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
  expect(changeText(changeView())[0]).toBe('devkit · tech lead › Atualizar')
  expect(changeText(changeViewEn(), EN)[0]).toBe('devkit · tech lead › Refresh')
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
    'devkit · tech lead › Atualizar',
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
  expect(changeText(viewOf(FIXTURE))).toEqual(['devkit · tech lead › Atualizar', 'Nenhuma change lida.', '', 'Atualizado agora · próxima em 5 min'])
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
