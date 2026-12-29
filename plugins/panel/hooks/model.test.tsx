// The new pane's model, pure (coordination-panels D-3, D-6, D-10, D-13, D-15). Suite: `plugin test plugins/panel` under the desktop
// app's bundled binary. Invariants: the two parsers read version 1 and decline a newer version and broken JSON; who acts and the stage
// count come from one change's state; every figure for the whole project sums every board, an id once;
// `readPhases` counts a `tasks.md` as `deliver-check.mjs` does (fences included); `readProject` never throws and gives each key it
// cannot read its default; `changeOfBranch` names a change only for a change folder; both label tables have the same keys, no value
// empty. Layer: `model.ts`, `phases.ts`, `project.ts` and `text.ts`, called directly.

import type { FsEntry } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { BOARD_STDOUT } from './fixtures/board'
import { CONFIG_E2E_TWO_PRS_TEXT, CONFIG_TEXT } from './fixtures/config'
import { FLOW_NOT_APPLICABLE_STDOUT, FLOW_NOT_APPLICABLE_STDOUT_EN, FLOW_STDOUT, resultsOfCapture } from './fixtures/flow'
import { TASKS_TEXT } from './fixtures/phases'
import { STATE_STDOUT } from './fixtures/state'
import {
  actingCount,
  archivedCut,
  archivedSum,
  bannerFigures,
  choicesOf,
  inlineTitle,
  inProgressSum,
  owedIds,
  parseBoard,
  parseState,
  selectedOf,
  stageCount,
  totalSum,
  whoActs,
} from './model'
import type { Board, Parsed, StateEntry } from './model'
import type { PanelsStageResult } from '../types'
import { readPhases } from './phases'
import { summaryOf, checkerError } from './lines'
import { changeOfBranch, locateChecker, readProject } from './project'
import type { PanelFs } from './project'
import { PROPOSAL_TEXT } from './fixtures/proposal'
import { EN, PT_BR } from './text'

/** The value of a parse that must have read. */
const valueOf = <T,>(parsed: Parsed<T>): T => {
  if (!parsed.isRead) throw new Error(`not read: ${parsed.why}`)
  return parsed.value
}

/** A board from roadmap objects, through the parser (the defaults of every missing field). */
const boardOf = (roadmaps: unknown[]): Board => valueOf(parseBoard(JSON.stringify({ version: 1, roadmaps, invalid: [] })))
/** One change's state entry with only its id and state, through the parser. */
const stateOf = (change: string, state: string): StateEntry => valueOf(parseState(JSON.stringify({ version: 1, changes: [{ change, state }] })))

const FIXTURE_BOARD = valueOf(parseBoard(BOARD_STDOUT))
const PANELS = valueOf(parseState(STATE_STDOUT['coordination-panels']))
const NO_STAGES = valueOf(parseState(STATE_STDOUT['compozy-driver-gaps']))
const STAGES = PANELS.stages ?? []

// ---------------------------------------------------------------- the parsers (D-1, D-4)

test('parseBoard reads version 1: six roadmaps, default first, with their counts, places, rounds and groups', () => {
  expect(FIXTURE_BOARD.roadmaps.map(r => r.name)).toEqual(['default', 'compozy', 'coordinator', 'panels', 'suite', 'train'])
  const [first] = FIXTURE_BOARD.roadmaps
  expect(first).toMatchObject({ name: 'default', file: 'openspec/roadmap.md', archived: 69, total: 74, places: 4 })
  expect(first?.rounds.at(-1)).toEqual({ label: '30', title: 'Round 30: loop fixes found in round 29', delivered: 1, total: 1 })
  expect(first?.groups.ready).toEqual([{ id: 'jira-entry-live' }])
  expect(first?.groups.archived).toHaveLength(69)
  expect(first?.groups.archived.slice(0, 2)).toEqual(['split-roadmaps', 'multi-roadmaps'])
  const panels = FIXTURE_BOARD.roadmaps.find(r => r.name === 'panels')
  expect(panels?.places).toBeNull()
  // the row carries the state entry composed into the fixture from a real `state --change` run (D-22)
  expect(panels?.groups.inProgress).toEqual([{ id: 'coordination-panels', machine: null, phases: 6, state: valueOf(parseState(JSON.stringify({ version: 1, changes: [JSON.parse(BOARD_STDOUT).roadmaps[3].groups.inProgress[0].state] }))) }])
  expect(panels?.groups.inProgress[0]?.state).toMatchObject({ change: 'coordination-panels', state: 'running', stage: 'implementation', phase: 5, root: '/w/coordination-panels' })
  const coordinator = FIXTURE_BOARD.roadmaps.find(r => r.name === 'coordinator')
  expect(coordinator?.groups.waiting).toEqual([{ id: 'coordination-cleanup', waitsFor: 'coordination-panels' }])
  expect(coordinator?.groups.stuck).toEqual([{ id: 'helper-conductor', reason: 'a pasta dela está num branch com outro nome' }])
  expect(FIXTURE_BOARD.invalid).toEqual([])
  expect(first).toMatchObject({ left: 1, title: 'General', about: 'The history of the first rounds.' })
  expect(first?.openLines.map(l => l.id)).toEqual(['jira-entry-live'])
  expect(first?.outsideLines).toHaveLength(4)
})

test('parseBoard reads a line on another machine with its machine, no phases and no state', () => {
  const board = boardOf([{ name: 'default', groups: { inProgress: [{ id: 's', machine: 'avell', phases: null, state: null }] } }])
  expect(board.roadmaps[0]?.groups.inProgress).toEqual([{ id: 's', machine: 'avell', phases: null, state: null }])
})

test('change-state-other-machine parseBoard reads a remote row\'s state as an entry, stageResults null and root null, in a group and under outside', () => {
  const remote = { change: 's', state: 'running', reason: { code: '', text: '' }, stage: 'implementation', stageTitle: 'Implementation', phase: 2, title: 't', since: null, script: 'devkit', root: null, branch: 's', stages: ['open', 'implementation'] }
  const board = valueOf(
    parseBoard(
      JSON.stringify({
        version: 1,
        roadmaps: [{ name: 'default', groups: { inProgress: [{ id: 's', machine: 'avell', phases: 6, state: remote }] } }],
        invalid: [],
        outside: [{ id: 'o', machine: 'avell', phases: null, state: { ...remote, change: 'o', branch: 'o' } }],
      }),
    ),
  )
  const [row] = board.roadmaps[0]?.groups.inProgress ?? []
  expect(row).toMatchObject({ id: 's', machine: 'avell', phases: 6 })
  expect(row?.state).toMatchObject({ change: 's', state: 'running', stage: 'implementation', stageTitle: 'Implementation', phase: 2, root: null, stageResults: null })
  expect(board.outside[0]?.state).toMatchObject({ change: 'o', root: null, stageResults: null })
  expect(board.outside[0]?.lastCommit).toBeNull()
})

/** An in-progress row's `state` as parseBoard reads it. */
const rowStateOf = (state: unknown): StateEntry | null | undefined => {
  const row: Record<string, unknown> = { id: 'a', machine: null, phases: null }
  if (state !== undefined) row.state = state
  return boardOf([{ name: 'default', groups: { inProgress: [row] } }]).roadmaps[0]?.groups.inProgress[0]?.state
}
const ENTRY = { change: 'a', state: 'waiting-for-owner', reason: { code: 'waiting-approval', text: 'your approval' }, stage: 'approval', stageTitle: 'Approval', phase: 2, title: 't', script: 'devkit', root: '/w/a', branch: 'a', stages: ['open', 'approval'] }

test('parseBoard reads a row\'s state with the field mapping of parseState', () => {
  expect(rowStateOf(ENTRY)).toEqual(valueOf(parseState(JSON.stringify({ version: 1, changes: [ENTRY] }))))
  // the defaults of the missing fields are parseState's too
  expect(rowStateOf({ change: 'a', state: 'running' })).toEqual(stateOf('a', 'running'))
})

test('parseBoard reads a row with state null as null', () => expect(rowStateOf(null)).toBeNull())
test('parseBoard reads a row with no state as null', () => expect(rowStateOf(undefined)).toBeNull())
test('parseBoard reads a row whose state is not an object as null: a string, a number, an array', () => {
  expect([rowStateOf('running'), rowStateOf(3), rowStateOf([ENTRY])]).toEqual([null, null, null])
})

// Invariant (board-change-outside-roadmaps AC-5): `outside` holds the board's rows no roadmap lists, read as an in-progress row is;
// a board with no such key, or one that is not an array, reads as an empty list. Layer: `parseBoard`, called directly.
/** A board with the given `outside` value (left out when undefined), through the parser. */
const outsideOf = (outside: unknown) => {
  const raw: Record<string, unknown> = { version: 1, roadmaps: [], invalid: [] }
  if (outside !== undefined) raw.outside = outside
  return valueOf(parseBoard(JSON.stringify(raw))).outside
}

test('outside P-1 parseBoard reads the outside rows with the in-progress row mapping', () => {
  const rows = outsideOf([
    { id: 'o1', machine: null, phases: 3, state: ENTRY },
    { id: 's', machine: 'avell', phases: null, state: null },
    { machine: null, phases: null, state: null },
  ])
  expect(rows).toEqual([
    { id: 'o1', machine: null, phases: 3, state: valueOf(parseState(JSON.stringify({ version: 1, changes: [ENTRY] }))), lastCommit: null },
    { id: 's', machine: 'avell', phases: null, state: null, lastCommit: null },
  ])
  expect(FIXTURE_BOARD.outside).toEqual([{ id: 'roadmap-run-preopens-sessions', machine: null, phases: null, state: null, lastCommit: null }])
})

test('outside P-2 parseBoard reads a board with no outside key, or one that is not an array, as an empty list', () => {
  expect([outsideOf(undefined), outsideOf('o1'), outsideOf({ id: 'o1' }), outsideOf(null)]).toEqual([[], [], [], []])
})

test('parseBoard declines a version 2 answer as newer', () => {
  expect(parseBoard(JSON.stringify({ version: 2, roadmaps: [] }))).toEqual({ isRead: false, why: 'newer' })
})

test('parseBoard declines broken JSON as not JSON', () => {
  expect(parseBoard('{"version": 1, "roadmaps": [')).toEqual({ isRead: false, why: 'not-json' })
})

test('parseState reads version 1: the state, reason, stage, phase, root, branch and the 15 stages', () => {
  expect(PANELS).toMatchObject({
    change: 'coordination-panels',
    state: 'running',
    reason: { code: 'ready', text: 'pronta, esperando alguém continuar' },
    stage: 'implementation',
    stageTitle: 'Implementação',
    phase: 2,
    script: 'devkit',
    root: '/w/coordination-panels',
    branch: 'coordination-panels',
  })
  expect(STAGES).toHaveLength(15)
  expect(STAGES[0]).toBe('open')
  expect(STAGES[14]).toBe('retro')
})

test('parseState reads a change with no stages as null stages, null stage and null phase', () => {
  expect(NO_STAGES).toMatchObject({ change: 'compozy-driver-gaps', stage: null, stageTitle: null, phase: null, stages: null, root: '/w/compozy-driver-gaps-mac-proof' })
})

// ---------------------------------------------------------------- `since`, the time a state began (change-state-time D-6)
// Invariant: a state entry's `since` is the string the command printed, else null. Layer: `parseState` and `parseBoard`, called directly.

/** The `since` of the entry `parseState` reads from a `state --change` answer whose entry holds `since` as given (absent when `undefined`). */
const sinceOfState = (since: unknown): string | null | undefined => {
  const entry: Record<string, unknown> = { change: 'a', state: 'running' }
  if (since !== undefined) entry.since = since
  return valueOf(parseState(JSON.stringify({ version: 1, changes: [entry] }))).since
}

test('parseState reads a string since as it is', () => expect(sinceOfState('2026-12-06T10:00:00.000Z')).toBe('2026-12-06T10:00:00.000Z'))
test('parseState reads a missing since as null', () => expect(sinceOfState(undefined)).toBeNull())
test('parseState reads a null since as null', () => expect(sinceOfState(null)).toBeNull())
test('parseState reads a number since as null', () => expect(sinceOfState(1_000_000)).toBeNull())
test('parseState reads an object since as null', () => expect(sinceOfState({ at: '2026-12-06T10:00:00.000Z' })).toBeNull())
test('parseState reads an array since as null', () => expect(sinceOfState(['2026-12-06T10:00:00.000Z'])).toBeNull())

test('parseBoard reads a row\'s since with the mapping of parseState: a string as it is, anything else null', () => {
  const at = '2026-12-06T10:00:00.000Z'
  expect(rowStateOf({ ...ENTRY, since: at })?.since).toBe(at)
  expect(rowStateOf(ENTRY)?.since).toBeNull()
  expect(rowStateOf({ ...ENTRY, since: 5 })?.since).toBeNull()
  expect(rowStateOf({ ...ENTRY, since: { at } })?.since).toBeNull()
  expect(rowStateOf({ ...ENTRY, since: [at] })?.since).toBeNull()
})

test('parseState declines a version 2 answer as newer', () => {
  expect(parseState(JSON.stringify({ version: 2, changes: [{ change: 'a', state: 'running' }] }))).toEqual({ isRead: false, why: 'newer' })
})

test('parseState declines broken JSON as not JSON', () => {
  expect(parseState('{"version": 1, "changes": [{')).toEqual({ isRead: false, why: 'not-json' })
})

/** The state entry of a `state --change` answer for the stage ids `ids`, its `stageResults` the projection of `stdout`'s capture, through the parser. */
const stateWithResults = (stdout: string, ids: string[]): StateEntry =>
  valueOf(parseState(JSON.stringify({ version: 1, changes: [{ change: 'a', state: 'running', stages: ids, stageResults: resultsOfCapture(stdout, ids) }] })))
const resultOf = (entry: StateEntry, id: string): PanelsStageResult | undefined => entry.stageResults?.find(s => s.id === id)

test('parseState reads the capture\'s 15 stage results with title, file, state, result, attempt, role, skills, reason code and reason', () => {
  const results = PANELS.stageResults ?? []
  expect(results).toHaveLength(15)
  expect(results.map(s => s.id)).toEqual(STAGES)
  // the title in the panel's language (D-19); the attempt is the capture's own
  const attempt: unknown = JSON.parse(FLOW_STDOUT).stages.find((s: { id: string }) => s.id === 'proposal').attempt
  expect(resultOf(PANELS, 'proposal')).toMatchObject({ id: 'proposal', title: 'Proposta', file: 'proposal.md', state: 'passed', result: 'passed', attempt, role: 'change-planner' })
  expect(resultOf(PANELS, 'implementation')).toEqual({
    id: 'implementation',
    title: 'Implementação',
    file: null,
    state: 'pending',
    result: null,
    attempt: null,
    role: 'tdd-implementer',
    skills: ['test-driven-development', 'systematic-debugging'],
    reasonCode: 'tasks-pending',
    reason: '12 tarefas pendentes (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)',
  })
})

test('parseState reads a not-applicable stage\'s reason as the state prints it, in pt-BR', () => {
  const entry = stateWithResults(FLOW_NOT_APPLICABLE_STDOUT, STAGES)
  const reason: unknown = JSON.parse(FLOW_NOT_APPLICABLE_STDOUT).stages.find((s: { id: string }) => s.id === 'mockup').reasonText
  expect(reason).toBe('a change já tinha passado da etapa proposta quando esta etapa chegou')
  expect(resultOf(entry, 'mockup')).toMatchObject({ id: 'mockup', state: 'not-applicable', reason })
  expect(resultOf(entry, 'readiness')).toMatchObject({ id: 'readiness', attempt: 2 })
})

test('parseState reads a not-applicable stage\'s reason as the state prints it, in English', () => {
  const entry = stateWithResults(FLOW_NOT_APPLICABLE_STDOUT_EN, STAGES)
  expect(resultOf(entry, 'mockup')).toMatchObject({ id: 'mockup', title: 'Screen mock-up', state: 'not-applicable', reason: 'the change was already past the proposal when this stage arrived' })
})

/** The `stageResults` of the entry `parseState` reads from a `state --change` answer whose entry holds `stageResults` as given (absent when `undefined`). */
const resultsOfState = (stageResults: unknown): StateEntry['stageResults'] => {
  const entry: Record<string, unknown> = { change: 'a', state: 'running' }
  if (stageResults !== undefined) entry.stageResults = stageResults
  return valueOf(parseState(JSON.stringify({ version: 1, changes: [entry] }))).stageResults
}

test('parseState reads stageResults missing, null, a string, a number or an object as null; drops an item that is not an object; reads a missing or ill-typed field as its default', () => {
  expect(resultsOfState(undefined)).toBeNull()
  expect(resultsOfState(null)).toBeNull()
  expect(resultsOfState('passed')).toBeNull()
  expect(resultsOfState(3)).toBeNull()
  expect(resultsOfState({ id: 'open' })).toBeNull()
  expect(resultsOfState([])).toEqual([])
  expect(resultsOfState(['open', 3, null, [], { id: 'open' }])).toEqual([
    { id: 'open', title: '', file: null, state: '', result: null, attempt: null, role: '', skills: [], reasonCode: '', reason: '' },
  ])
  expect(resultsOfState([{ id: 5, title: 7, file: 1, state: [], result: {}, attempt: '2', role: null, skills: 'x', reasonCode: 4, reason: false }])).toEqual([
    { id: '', title: '', file: null, state: '', result: null, attempt: null, role: '', skills: [], reasonCode: '', reason: '' },
  ])
  expect(resultsOfState([{ id: 'a', skills: ['x', 2, 'y'], attempt: 2, file: 'f.md' }])?.[0]).toMatchObject({ id: 'a', skills: ['x', 'y'], attempt: 2, file: 'f.md' })
})

test('parseBoard reads a row\'s state with stageResults null', () => {
  expect(rowStateOf(ENTRY)?.stageResults).toBeNull()
})

// ---------------------------------------------------------------- who acts and the stage count (D-13)

test('whoActs: waiting-for-owner is the owner', () => expect(whoActs(stateOf('a', 'waiting-for-owner'))).toBe('owner'))
test('whoActs: blocked is the owner', () => expect(whoActs(stateOf('a', 'blocked'))).toBe('owner'))
test('whoActs: running is Claude', () => expect(whoActs(stateOf('a', 'running'))).toBe('claude'))
test('whoActs: waiting-on-github is Claude', () => expect(whoActs(stateOf('a', 'waiting-on-github'))).toBe('claude'))
test('whoActs: archived is Claude', () => expect(whoActs(stateOf('a', 'archived'))).toBe('claude'))
test('whoActs: an id with no state entry has no who-acts text', () => expect(whoActs(undefined)).toBeUndefined())

test('stageCount at the first stage is 0', () => expect(stageCount(STAGES, 'open')).toBe(0))
test('stageCount at a middle stage is the stages done before it', () => expect(stageCount(STAGES, 'implementation')).toBe(10))
test('stageCount at the last stage is the stage count less one', () => expect(stageCount(STAGES, 'retro')).toBe(14))
test('stageCount with no stages is undefined', () => expect(stageCount(NO_STAGES.stages, NO_STAGES.stage)).toBeUndefined())
test('stageCount with a stage the list does not hold is undefined', () => expect(stageCount(STAGES, 'unit-tests')).toBeUndefined())

// ---------------------------------------------------------------- the figures for the whole project (D-13)

const TWO_BOARDS_ONE_ID = boardOf([
  { name: 'default', archived: 3, total: 5, groups: { inProgress: [{ id: 'a', machine: null }] } },
  { name: 'alpha', archived: 1, total: 4, groups: { inProgress: [{ id: 'a', machine: null }, { id: 'b', machine: null }] } },
])

test('actingCount counts an id on two boards once', () => {
  expect(actingCount(TWO_BOARDS_ONE_ID, { a: stateOf('a', 'waiting-for-owner'), b: stateOf('b', 'running') })).toBe(1)
})
test('actingCount counts an in-progress id whose state is blocked', () => {
  expect(actingCount(TWO_BOARDS_ONE_ID, { a: stateOf('a', 'blocked'), b: stateOf('b', 'running') })).toBe(1)
})
test('actingCount counts no in-progress id whose state is Claude\'s', () => {
  expect(actingCount(TWO_BOARDS_ONE_ID, { a: stateOf('a', 'running'), b: stateOf('b', 'waiting-on-github') })).toBe(0)
})
test('actingCount counts an in-progress line never read for nobody', () => {
  expect(actingCount(TWO_BOARDS_ONE_ID, {})).toBe(0)
})
test('actingCount counts every stuck line, whatever its state, each id once', () => {
  const board = boardOf([
    { name: 'default', groups: { stuck: [{ id: 'x', reason: 'r' }] } },
    { name: 'alpha', groups: { stuck: [{ id: 'x', reason: 'r' }, { id: 'y', reason: 'q' }] } },
  ])
  expect(actingCount(board, { x: stateOf('x', 'running') })).toBe(2)
})
test('actingCount counts an id stuck on one board and waiting for the owner on another once', () => {
  const board = boardOf([
    { name: 'default', groups: { stuck: [{ id: 'a', reason: 'r' }] } },
    { name: 'alpha', groups: { inProgress: [{ id: 'a', machine: null }] } },
  ])
  expect(actingCount(board, { a: stateOf('a', 'waiting-for-owner') })).toBe(1)
})
test('actingCount on the six boards of the fixture: the two stuck lines', () => {
  expect(actingCount(FIXTURE_BOARD, { 'coordination-panels': PANELS })).toBe(2)
})

// ---------------------------------------------------------------- the owed ids and the figures over every board

const TWO_BOARDS = boardOf([
  {
    name: 'default',
    archived: 3,
    groups: {
      inProgress: [{ id: 'a', machine: null }, { id: 'w', machine: null }, { id: 's', machine: 'avell' }, { id: 'u', machine: null }],
      ready: [{ id: 'r1' }, { id: 'r2' }],
      waiting: [{ id: 'x', waitsFor: 'a' }],
      stuck: [{ id: 'k', reason: 'r' }],
    },
  },
  { name: 'alpha', archived: 2, groups: { inProgress: [{ id: 'a', machine: null }], ready: [{ id: 'r1' }, { id: 'r3' }] } },
])
const TWO_BOARDS_STATES = { a: stateOf('a', 'running'), w: stateOf('w', 'waiting-for-owner') }

test('owedIds holds every in-progress id whose state says the owner acts and every stuck id, each once', () => {
  expect([...owedIds(TWO_BOARDS, TWO_BOARDS_STATES)].sort()).toEqual(['k', 'w'])
})

const ONE_BOARD = boardOf([{ name: 'default', archived: 68, total: 86, groups: { inProgress: [{ id: 'a', machine: null }, { id: 's', machine: 'avell' }] } }])

test('inProgressSum on one board is its in-progress lines, another machine\'s included', () => expect(inProgressSum(ONE_BOARD)).toBe(2))
test('inProgressSum on the six boards of the fixture is not 0: the default board has none', () => expect(inProgressSum(FIXTURE_BOARD)).toBe(1))
test('inProgressSum counts an id on two boards once', () => expect(inProgressSum(TWO_BOARDS_ONE_ID)).toBe(2))

test('archivedSum on one board is its archived count', () => expect(archivedSum(ONE_BOARD)).toBe(68))
test('archivedSum on the six boards of the fixture sums every board', () => expect(archivedSum(FIXTURE_BOARD)).toBe(69))
test('archivedSum with an id on two boards sums each board\'s count', () => expect(archivedSum(TWO_BOARDS_ONE_ID)).toBe(4))

test('totalSum on one board is its total', () => expect(totalSum(ONE_BOARD)).toBe(86))
test('totalSum on the six boards of the fixture sums every board: 74 + 1 + 3 + 2 + 4 + 2', () => expect(totalSum(FIXTURE_BOARD)).toBe(86))
test('totalSum with an id on two boards sums each board\'s total', () => expect(totalSum(TWO_BOARDS_ONE_ID)).toBe(9))

const ids = (n: number): string[] => Array.from({ length: n }, (_, i) => `c${i + 1}`)

test('archivedCut at 0: nothing shown, nothing more', () => expect(archivedCut([], 20)).toEqual({ shown: [], more: 0 }))
test('archivedCut at 20: every id, nothing more', () => expect(archivedCut(ids(20), 20)).toEqual({ shown: ids(20), more: 0 }))
test('archivedCut at 21: the first 20, one more', () => expect(archivedCut(ids(21), 20)).toEqual({ shown: ids(20), more: 1 }))

test('inlineTitle lowers the first letter', () => expect(inlineTitle('Implementação')).toBe('implementação'))
test('inlineTitle keeps the rest of the title', () => expect(inlineTitle('Mock-up de tela')).toBe('mock-up de tela'))
test('inlineTitle of an empty title is empty', () => expect(inlineTitle('')).toBe(''))

// ---------------------------------------------------------------- readPhases (D-3: as deliver-check.mjs reads tasks.md)

test('readPhases on the real fixture: five phases, 21 of 23 tasks, phase 5 open with its ticked gate', () => {
  const read = readPhases(TASKS_TEXT)
  expect(read.done).toBe(21)
  expect(read.total).toBe(23)
  expect(read.phases.map(p => [p.n, p.done, p.total])).toEqual([
    [1, 5, 5],
    [2, 4, 4],
    [3, 7, 7],
    [4, 3, 3],
    [5, 2, 4],
  ])
  const last = read.phases[4]
  expect(last?.title).toBe('Validation')
  expect(last?.open.map(t => t.id)).toEqual(['5.1', '5.2'])
  expect(last?.open[0]?.text.startsWith('Conductor: real run on CompozyOS.')).toBe(true)
  expect(last?.gate).toEqual({
    id: '5.9',
    done: true,
    command: 'node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check',
  })
  expect(read.phases[0]?.title).toBe('The view and the run record (devkit-openspec, `change-loop.mjs`)')
})

test('readPhases on a file with no Gate: task gives the phase no gate', () => {
  const read = readPhases('## 1. One\n- [x] 1.1 a\n- [ ] 1.2 b\n')
  expect(read.phases).toEqual([{ n: 1, title: 'One', done: 1, total: 2, open: [{ id: '1.2', text: 'b' }], gate: null }])
})

test('readPhases files a task before any heading under phase 1', () => {
  const read = readPhases('- [x] 0.1 first\n## 2. Two\n- [ ] 2.1 b\n')
  expect(read.phases.map(p => [p.n, p.title, p.done, p.total])).toEqual([
    [1, '', 1, 1],
    [2, 'Two', 0, 1],
  ])
})

test('readPhases on an empty text gives no phases', () => expect(readPhases('')).toEqual({ phases: [], done: 0, total: 0 }))
test('readPhases on a whitespace-only text gives no phases', () => expect(readPhases('  \n\t\n')).toEqual({ phases: [], done: 0, total: 0 }))

test('readPhases skips a checkbox and a ## N. line inside a backtick fence', () => {
  const read = readPhases('## 1. One\n- [x] 1.1 a\n```\n- [ ] 1.2 quoted\n## 2. Quoted\n```\n- [ ] 1.3 b\n')
  expect(read.phases.map(p => [p.n, p.done, p.total, p.open.map(t => t.id)])).toEqual([[1, 1, 2, ['1.3']]])
})

test('readPhases skips the lines inside a tilde fence', () => {
  const read = readPhases('## 1. One\n~~~\n- [ ] 1.2 quoted\n## 2. Quoted\n~~~\n- [x] 1.1 a\n')
  expect(read.phases.map(p => [p.n, p.done, p.total])).toEqual([[1, 1, 1]])
})

test('readPhases reads no line after a fence that never closes', () => {
  const read = readPhases('## 1. One\n- [x] 1.1 a\n```\n- [ ] 1.2 after\n## 2. Two\n- [ ] 2.1 c\n')
  expect(read.done).toBe(1)
  expect(read.total).toBe(1)
  expect(read.phases.map(p => [p.n, p.open.map(t => t.id)])).toEqual([[1, []]])
})

test('readPhases closes a fence on a longer run of the same character', () => {
  const read = readPhases('## 1. One\n```\n- [ ] 1.2 quoted\n````\n- [x] 1.1 a\n')
  expect(read.phases.map(p => [p.n, p.done, p.total])).toEqual([[1, 1, 1]])
})

// ---------------------------------------------------------------- readProject (D-10)

test('readProject on this repository\'s config: devkit-lite, its ship map, en, claude, trunk-auto, no E2E command', () => {
  expect(readProject(CONFIG_TEXT)).toEqual({
    schema: 'devkit-lite',
    ship: { 'devkit-lite': 'merge', devkit: 'merge', 'devkit-project': 'merge' },
    language: 'en',
    driver: 'claude',
    deliveryModel: 'trunk-auto',
  })
})

test('readProject on a config with tests.e2e and two-prs: each key present', () => {
  expect(readProject(CONFIG_E2E_TWO_PRS_TEXT)).toEqual({
    schema: 'devkit',
    ship: {},
    language: 'pt-BR',
    driver: 'compozy',
    deliveryModel: 'two-prs',
    e2e: 'npx playwright test',
  })
})

test('readProject with no schema: key has no schema', () => expect(readProject('devkit:\n  driver: script\n').schema).toBeUndefined())
test('readProject with no ship: map has an empty ship map', () => expect(readProject('schema: devkit\n').ship).toEqual({}))
test('readProject with no language: key reads en', () => expect(readProject('schema: devkit\ndevkit:\n  driver: script\n').language).toBe('en'))
test('readProject with no driver: key reads claude', () => expect(readProject('schema: devkit\ndevkit:\n  language: pt-BR\n').driver).toBe('claude'))
test('readProject with no delivery.model has no delivery model', () => expect(readProject('schema: devkit\ndevkit:\n  delivery:\n    base: main\n').deliveryModel).toBeUndefined())
test('readProject with no tests.e2e has no E2E command', () => expect(readProject('schema: devkit\ndevkit:\n  tests:\n    unit: "npm test"\n').e2e).toBeUndefined())

const DEFAULTS = { ship: {}, language: 'en', driver: 'claude' }

test('readProject on an empty text gives every default', () => expect(readProject('')).toEqual(DEFAULTS))
test('readProject on a text that is not YAML gives every default', () => {
  expect(readProject('{"schema": "devkit", "devkit": {"driver": "compozy"}}\n<<< not yaml >>>\n')).toEqual(DEFAULTS)
})

test('readProject reads a quote that never closes as that key\'s default, and the other keys', () => {
  expect(readProject('schema: devkit\ndevkit:\n  driver: "compozy\n  language: pt-BR\n')).toEqual({ ...DEFAULTS, schema: 'devkit', language: 'pt-BR' })
})

test('readProject reads a mapping where a word is expected as that key\'s default', () => {
  expect(readProject('schema: devkit\ndevkit:\n  driver:\n    name: compozy\n  language: pt-BR\n')).toMatchObject({ driver: 'claude', language: 'pt-BR' })
})

test('readProject reads a flow mapping where a word is expected as that key\'s default', () => {
  expect(readProject('schema: devkit\ndevkit:\n  driver: { name: compozy }\n').driver).toBe('claude')
})

test('readProject reads a tab-indented block as its keys\' defaults', () => {
  expect(readProject('schema: devkit\ndevkit:\n\tdriver: compozy\n').driver).toBe('claude')
})

test('readProject reads no key inside a block scalar', () => {
  expect(readProject('schema: devkit\ndevkit:\n  note: |\n    driver: compozy\n  language: pt-BR\n')).toMatchObject({ driver: 'claude', language: 'pt-BR' })
})

test('readProject ends a value at a # after a space', () => {
  expect(readProject('schema: devkit # the full flow\ndevkit:\n  driver: compozy # who runs\n')).toMatchObject({ schema: 'devkit', driver: 'compozy' })
})

// ---------------------------------------------------------------- changeOfBranch (D-6)

test('changeOfBranch names the branch when its change folder exists', () => expect(changeOfBranch('feat', true)).toBe('feat'))
test('changeOfBranch names no change for main with no folder', () => expect(changeOfBranch('main', false)).toBeNull())
test('changeOfBranch names no change for a detached head (HEAD)', () => expect(changeOfBranch('HEAD', true)).toBeNull())
test('changeOfBranch names no change for a branch with no folder', () => expect(changeOfBranch('feat', false)).toBeNull())
test('changeOfBranch names no change for archive, which is no change id', () => expect(changeOfBranch('archive', true)).toBeNull())
test('changeOfBranch names no change when the branch read failed', () => expect(changeOfBranch(undefined, false)).toBeNull())

// ---------------------------------------------------------------- the label tables (D-13)

/** Every leaf of a label table by its path: a string as is, a function called with one sample per parameter, an array by index. */
const leaves = (value: unknown, path: string): [string, string][] => {
  if (typeof value === 'string') return [[path, value]]
  if (typeof value === 'function') {
    const fn = value as (...args: unknown[]) => unknown
    return [[path, String(fn(...Array.from({ length: fn.length }, () => ['x'])))]]
  }
  if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${path}[${i}]`))
  if (typeof value === 'object' && value !== null) return Object.entries(value).flatMap(([k, v]) => leaves(v, `${path}.${k}`))
  return [[path, '']]
}

test('the count line with one line left is singular in pt-BR, and reads 1 left of in English', () => {
  expect(PT_BR.roadmap.leftOf(1, 74)).toBe('Falta 1 de 74')
  expect(EN.roadmap.leftOf(1, 74)).toBe('1 left of 74')
})

test('outside P-3 the block\'s labels in each language', () => {
  expect([PT_BR.roadmap.outside, PT_BR.roadmap.outsideNote]).toEqual(['Fora dos roadmaps', 'Changes começadas que nenhum roadmap lista: o branch existe e ainda não foi mesclado.'])
  expect([EN.roadmap.outside, EN.roadmap.outsideNote]).toEqual(['Outside the roadmaps', 'Changes begun that no roadmap lists: the branch exists and is not merged yet.'])
})

test('M-4 the banner of D-9 reads every row of its table, in both languages', () => {
  const rows: [number, number, string, string][] = [
    [0, 0, 'Nada espera você · nada em andamento', 'Nothing waits for you · nothing in progress'],
    [0, 1, 'Nada espera você · 1 change em andamento', 'Nothing waits for you · 1 change in progress'],
    [0, 2, 'Nada espera você · 2 changes em andamento', 'Nothing waits for you · 2 changes in progress'],
    [1, 1, '1 change espera você · 1 em andamento', '1 change waits for you · 1 in progress'],
    [1, 0, '1 change espera você · nada em andamento', '1 change waits for you · nothing in progress'],
    [2, 0, '2 changes esperam você · nada em andamento', '2 changes wait for you · nothing in progress'],
  ]
  for (const [waiting, working, pt, en] of rows) expect([PT_BR.roadmap.banner(waiting, working), EN.roadmap.banner(waiting, working)]).toEqual([pt, en])
})

test('M-4 the usage line and the refusal of an unknown roadmap name, in both languages, the name cut at 40 characters', () => {
  expect([PT_BR.status.usage, EN.status.usage]).toEqual(['/devkit-panel [status [roadmap [<name>]|change|stage|help]]', '/devkit-panel [status [roadmap [<name>]|change|stage|help]]'])
  expect(PT_BR.status.noRoadmapCalled('nope', ['default', 'beta'])).toBe('Nenhum roadmap se chama “nope”. Os deste projeto: default, beta.')
  expect(EN.status.noRoadmapCalled('nope', ['default', 'beta'])).toBe('No roadmap is called “nope”. This project has: default, beta.')
  expect(EN.status.noRoadmapCalled('n'.repeat(41), ['default'])).toBe(`No roadmap is called “${'n'.repeat(40)}”. This project has: default.`)
})

test('the two label tables have the same keys', () => {
  expect(leaves(EN, '').map(([p]) => p)).toEqual(leaves(PT_BR, '').map(([p]) => p))
})

test('no label of either table is empty', () => {
  expect([...leaves(PT_BR, 'pt-BR'), ...leaves(EN, 'en')].filter(([, v]) => v.trim() === '').map(([p]) => p)).toEqual([])
})

test('the time labels read agora and now under a minute, then minutes, hours and days, in each language (change-state-time D-7)', () => {
  expect([PT_BR.since.now, PT_BR.since.minutes(12), PT_BR.since.hours(5), PT_BR.since.days(2)]).toEqual(['agora', '12 min', '5 h', '2 d'])
  expect([EN.since.now, EN.since.minutes(12), EN.since.hours(5), EN.since.days(2)]).toEqual(['now', '12 min', '5 h', '2 d'])
})

test('the label tables hold the five screens\' labels (D-7 to D-11)', () => {
  const screens = ['roadmap', 'now', 'change', 'stage', 'help', 'band', 'delivery', 'drivers', 'languages', 'status']
  expect(screens.filter(k => !Object.keys(PT_BR).includes(k))).toEqual([])
  expect(PT_BR.roadmap.leftOf(18, 86)).toBe('Faltam 18 de 86')
  expect(EN.roadmap.leftOf(18, 86)).toBe('18 left of 86')
  // the band's glyph is drawn apart (its colour says who acts, D-11), so its lines carry none
  expect(PT_BR.band.roadmap(4, 0, 68, 86)).toBe('roadmap · 4 em andamento · nada espera você · 68 de 86 arquivadas')
  expect(EN.band.change('feat', 'implementation', { phase: 5, phases: 5, done: 21, total: 23 }, 'claude')).toBe(
    'feat · implementation, phase 5 of 5 · 21 of 23 tasks · Claude acts',
  )
  expect(PT_BR.status.noChange).toBe('Nenhuma change lida.')
  expect(EN.status.usage).toBe('/devkit-panel [status [roadmap [<name>]|change|stage|help]]')
})

test('D-8 #13 the agents fold counts the roles beyond the three newest, in the singular and the plural, in both languages', () => {
  expect(PT_BR.change.foldDelivered(1)).toBe('› 1 que já entregou')
  expect(PT_BR.change.foldDelivered(3)).toBe('› 3 que já entregaram')
  expect(EN.change.foldDelivered(1)).toBe('› 1 that already delivered')
  expect(EN.change.foldDelivered(3)).toBe('› 3 that already delivered')
})

// ---------------------------------------------------------------- the checker location and the one-line helpers (restored from the removed pane's test file)
// Invariants: the repository's own hooks come first, then an installed devkit-openspec at project scope on the root or on the project
// above its `.claude/worktrees/<name>` root, then the user scope, else no checker (a broken or empty `installed_plugins.json` too);
// the summary is the `Summary:` line, else the first sentence of `## Why`, else none, cut to 200 cells; a failed run's error line is
// the JSON `error`, else stderr's first line, else `exit N`. Layer: `project.ts` and `lines.ts`, called directly. Suite: `plugin test plugins/panel`.

/** An in-memory disk: files by path, directories by path (a trailing name list). The panel reads text only, so `read` is its text overload. */
const disk = (files: Record<string, string>, dirs: Record<string, string[]> = {}): PanelFs => {
  const read = async (path: string): Promise<string> => {
    const text = files[path]
    if (text === undefined) throw new Error(`no such file: ${path}`)
    return text
  }
  const list = async (path: string): Promise<FsEntry[]> => {
    const names = dirs[path]
    if (names === undefined) throw new Error(`no such directory: ${path}`)
    return names.map(name => ({ name, kind: name.includes('.') ? 'file' : 'dir', size: 0, mtimeMs: 0, isLink: false }))
  }
  return { exists: async path => path in files || path in dirs, read: read as PanelFs['read'], list: list as PanelFs['list'] }
}

const MARKET = JSON.stringify({ name: 'devkit', plugins: [{ name: 'devkit-core' }, { name: 'devkit-openspec', source: './plugins/openspec' }] })
const INSTALLED = JSON.stringify({
  version: 2,
  plugins: {
    'devkit-openspec@devkit': [
      { scope: 'user', installPath: '/h/.claude/plugins/cache/devkit/devkit-openspec/0.8.0', version: '0.8.0' },
      { scope: 'project', projectPath: '/elsewhere', installPath: '/h/.claude/plugins/cache/devkit/devkit-openspec/0.7.0', version: '0.7.0' },
      { scope: 'project', projectPath: '/w', installPath: '/h/.claude/plugins/cache/devkit/devkit-openspec/0.9.1', version: '0.9.1' },
    ],
  },
})
const home = { get: async (name: string) => (name === 'HOME' ? '/h' : undefined) }

test("the repository's own hooks come first: a marketplace naming devkit-openspec", async () => {
  const fs = disk({ '/w/.claude-plugin/marketplace.json': MARKET, '/h/.claude/plugins/installed_plugins.json': INSTALLED })
  expect(await locateChecker({ fs, env: home }, '/w')).toEqual({ dir: '/w/plugins/openspec/hooks', label: 'repo' })
  const other = disk({ '/w/.claude-plugin/marketplace.json': JSON.stringify({ plugins: [{ name: 'other' }] }) })
  expect(await locateChecker({ fs: other, env: home }, '/w')).toBeUndefined()
})

test('then the installed pack at project scope, the root or the project above its worktree', async () => {
  const fs = disk({ '/h/.claude/plugins/installed_plugins.json': INSTALLED })
  expect(await locateChecker({ fs, env: home }, '/w')).toEqual({ dir: '/h/.claude/plugins/cache/devkit/devkit-openspec/0.9.1/hooks', label: 'devkit-openspec 0.9.1' })
  expect(await locateChecker({ fs, env: home }, '/w/.claude/worktrees/devkit-panel')).toEqual({
    dir: '/h/.claude/plugins/cache/devkit/devkit-openspec/0.9.1/hooks',
    label: 'devkit-openspec 0.9.1',
  })
})

test('then the user scope, else no checker', async () => {
  const fs = disk({ '/h/.claude/plugins/installed_plugins.json': INSTALLED })
  expect(await locateChecker({ fs, env: home }, '/other')).toEqual({ dir: '/h/.claude/plugins/cache/devkit/devkit-openspec/0.8.0/hooks', label: 'devkit-openspec 0.8.0' })
  const none = disk({ '/h/.claude/plugins/installed_plugins.json': JSON.stringify({ version: 2, plugins: {} }) })
  expect(await locateChecker({ fs: none, env: home }, '/w')).toBeUndefined()
  expect(await locateChecker({ fs: disk({}), env: home }, '/w')).toBeUndefined()
  const broken = disk({ '/h/.claude/plugins/installed_plugins.json': '{ not json' })
  expect(await locateChecker({ fs: broken, env: home }, '/w')).toBeUndefined()
})

test('the summary is the Summary: line, else the first sentence of ## Why, else none, cut to 200 characters', () => {
  expect(summaryOf(PROPOSAL_TEXT)).toBeDefined()
  expect(summaryOf('# Proposal\n\nSummary: One line.\n\n## Why\n\nIgnored.\n')).toBe('One line.')
  const why = '# Proposal\n\nChange: x\n\n## Why\n\nThe operator sees the settings\nof each device. A second sentence follows.\n\nAnother paragraph.\n\n## What Changes\n\n- a\n'
  expect(summaryOf(why)).toBe('The operator sees the settings of each device.')
  expect(summaryOf('# Proposal\n\n## Why\n\nOne sentence only\n\n## What Changes\n')).toBe('One sentence only')
  expect(summaryOf('# Proposal\n\nNothing here\n')).toBeUndefined()
  expect(summaryOf('')).toBeUndefined()
  // a Summary: after the first ## heading is not the summary line
  expect(summaryOf('# P\n\n## Why\n\nFirst. Second.\n\n## More\n\nSummary: late\n')).toBe('First.')
  expect(summaryOf(`Summary: ${'x'.repeat(300)}\n`)).toHaveLength(200)
})

test("a failed run's error line is the JSON error, else stderr's first line, else the exit code", () => {
  expect(checkerError({ exitCode: 3, stdout: '{"error":"bad flow"}', stderr: 'ignored' })).toBe('bad flow')
  expect(checkerError({ exitCode: 1, stdout: 'not json', stderr: '\n  first line  \nsecond' })).toBe('first line')
  expect(checkerError({ exitCode: 7, stdout: '', stderr: '  \n' })).toBe('exit 7')
})

test('outside lines P-1 parseBoard keeps the outsideLines of each roadmap: the fixture\'s four and a row of each kind', () => {
  expect(FIXTURE_BOARD.roadmaps[0]?.outsideLines.map(l => l.kind)).toEqual(['ticked', 'ticked', 'ticked', 'ticked'])
  expect(boardOf([{ name: 'default', groups: {}, outsideLines: OUTSIDE_LINES }]).roadmaps[0]?.outsideLines).toEqual(OUTSIDE_LINES)
})

// ---------------------------------------------------------------- the board's names and open lines (panel-readable-roadmap M-1)

// Invariant: `parseBoard` keeps each roadmap's `left`, `title`, `about`, `openLines` and `outsideLines` and an outside row's
// `lastCommit`; a missing or ill-typed one is its default, and a missing `left` is null, never 0. Layer: `parseBoard`, called directly.

const OUTSIDE_LINES = [
  { id: 't', kind: 'ticked', text: 'ticked on the roadmap but not archived' },
  { id: 'd', kind: 'archived-unticked', text: 'archived, its line not ticked yet' },
  { id: 'p', kind: 'previous', text: 'began under the previous script' },
]

test('M-1 parseBoard keeps left, title, about, the open lines and an outside row\'s lastCommit', () => {
  const openLines = [{ id: 'a', title: 'A title', description: 'what it does', text: 'the line' }, { id: 'b', title: null, description: null, text: '' }]
  const board = valueOf(
    parseBoard(
      JSON.stringify({
        version: 1,
        roadmaps: [{ name: 'default', left: 2, title: 'General', about: 'All of it.', openLines }],
        outside: [{ id: 'o', machine: 'linux-box', phases: null, state: null, lastCommit: '2026-11-24' }],
      }),
    ),
  )
  expect(board.roadmaps[0]).toMatchObject({ left: 2, title: 'General', about: 'All of it.', openLines })
  expect(board.outside[0]?.lastCommit).toBe('2026-11-24')
})

test('M-1 parseBoard reads a missing or ill-typed new key as its default, and a missing left as null, not 0', () => {
  const [bare] = boardOf([{ name: 'default' }]).roadmaps
  expect(bare).toMatchObject({ left: null, title: null, about: null, openLines: [], outsideLines: [] })
  const [bad] = boardOf([{ name: 'default', left: '3', title: 5, about: {}, openLines: ['a', { title: 'no id' }, { id: 'b', title: 7, description: [], text: 3 }], outsideLines: 'x' }]).roadmaps
  expect(bad).toMatchObject({ left: null, title: null, about: null, openLines: [{ id: 'b', title: null, description: null, text: '' }], outsideLines: [] })
  expect(boardOf([{ name: 'default', left: 0 }]).roadmaps[0]?.left).toBe(0)
  const outside = valueOf(parseBoard(JSON.stringify({ version: 1, roadmaps: [], outside: [{ id: 'o', lastCommit: 24 }] }))).outside
  expect(outside[0]?.lastCommit).toBeNull()
})

// ---------------------------------------------------------------- the banner's figures (M-2)

// Invariant: over every roadmap, `waiting` is the in-progress lines of this clone whose state waits for the owner and every stuck
// line, each id once; `working` every other in-progress id, those of other machines among them, each once; an outside row counts in
// neither. Layer: `bannerFigures`, called directly.

const progress = (id: string, machine: string | null = null) => ({ id, machine })
const inProgress = (...ids: string[]) => ({ groups: { inProgress: ids.map(id => progress(id)) } })
const waitsOwner = (id: string) => stateOf(id, 'waiting-for-owner')

test('M-2 each row of the banner\'s table: nothing, one and two in progress, one or two waiting', () => {
  expect(bannerFigures(boardOf([{ name: 'default' }]), {})).toEqual({ waiting: 0, working: 0 })
  expect(bannerFigures(boardOf([{ name: 'default', ...inProgress('a') }]), {})).toEqual({ waiting: 0, working: 1 })
  expect(bannerFigures(boardOf([{ name: 'default', ...inProgress('a', 'b') }]), {})).toEqual({ waiting: 0, working: 2 })
  expect(bannerFigures(boardOf([{ name: 'default', ...inProgress('a', 'b') }]), { a: waitsOwner('a') })).toEqual({ waiting: 1, working: 1 })
  expect(bannerFigures(boardOf([{ name: 'default', ...inProgress('a') }]), { a: waitsOwner('a') })).toEqual({ waiting: 1, working: 0 })
  expect(bannerFigures(boardOf([{ name: 'default', ...inProgress('a', 'b') }]), { a: waitsOwner('a'), b: stateOf('b', 'blocked') })).toEqual({ waiting: 2, working: 0 })
})

test('M-2 an id in progress on two roadmaps counts once', () => {
  expect(bannerFigures(boardOf([{ name: 'default', ...inProgress('a') }, { name: 'alpha', ...inProgress('a') }]), {})).toEqual({ waiting: 0, working: 1 })
})

test('M-2 a change both in progress and waiting for the owner counts once, as waiting', () => {
  const board = boardOf([{ name: 'default', ...inProgress('a') }, { name: 'alpha', ...inProgress('a') }])
  expect(bannerFigures(board, { a: waitsOwner('a') })).toEqual({ waiting: 1, working: 0 })
})

test('M-2 a change in progress on one roadmap and stuck on another counts once, as waiting', () => {
  const board = boardOf([{ name: 'default', ...inProgress('a') }, { name: 'alpha', groups: { stuck: [{ id: 'a', reason: 'r' }] } }])
  expect(bannerFigures(board, { a: stateOf('a', 'running') })).toEqual({ waiting: 1, working: 0 })
})

test('M-2 a line on another machine whose row waits for the owner counts as in progress', () => {
  const remote = { change: 's', state: 'waiting-for-owner' }
  const board = boardOf([{ name: 'default', groups: { inProgress: [{ id: 's', machine: 'linux-box', state: remote }] } }])
  expect(bannerFigures(board, {})).toEqual({ waiting: 0, working: 1 })
})

test('M-2 an outside row counts in neither figure, waiting for the owner or not', () => {
  const board = valueOf(parseBoard(JSON.stringify({ version: 1, roadmaps: [{ name: 'default' }], outside: [{ id: 'o', machine: null }] })))
  expect(bannerFigures(board, { o: waitsOwner('o') })).toEqual({ waiting: 0, working: 0 })
})

// ---------------------------------------------------------------- the choices and the selection (M-3)

// Invariant: the choices have more open lines first, ties in the board's order; the selection is the picked roadmap when the board
// has it, else the first that lists the session's change, else the first choice with an open line, else `default`, else the first
// choice. Layer: `choicesOf` and `selectedOf`, called directly.

const roadmap = (name: string, left: number, more: Record<string, unknown> = {}) => ({ name, left, ...more })
/** `default` 1 open, `alpha` 9, `beta` 3 (the session's change `b1`), `gamma` 0. */
const FOUR = boardOf([
  roadmap('default', 1),
  roadmap('alpha', 9),
  roadmap('beta', 3, { openLines: [{ id: 'b1' }] }),
  roadmap('gamma', 0),
])
const picked = (name: string | null, session: string | null, board: Board = FOUR): string | undefined => selectedOf(board, name, session)?.name

test('M-3 the choices have more open lines first and ties in the board\'s order', () => {
  const board = boardOf([roadmap('default', 1), roadmap('compozy', 0), roadmap('coordinator', 9), roadmap('panels', 3), roadmap('suite', 0), roadmap('train', 0)])
  expect(choicesOf(board).map(r => r.name)).toEqual(['coordinator', 'panels', 'default', 'compozy', 'suite', 'train'])
})

test('M-3 the picked roadmap wins over the session\'s and over the one with most open lines', () => {
  expect(picked('gamma', 'b1')).toBe('gamma')
})

test('M-3 with none picked the roadmap that lists the session\'s change wins over the one with most open lines', () => {
  expect(picked(null, 'b1')).toBe('beta')
})

test('M-3 a picked roadmap that left the board gives way to the session\'s', () => {
  expect(picked('nope', 'b1')).toBe('beta')
})

test('M-3 the session\'s change is found in the groups, the archived ids, the open lines and the outside lines', () => {
  const listing = (more: Record<string, unknown>) => boardOf([roadmap('alpha', 9), roadmap('beta', 0, more)])
  for (const more of [
    { groups: { inProgress: [progress('b1')] } },
    { groups: { ready: [{ id: 'b1' }] } },
    { groups: { waiting: [{ id: 'b1', waitsFor: 'x' }] } },
    { groups: { stuck: [{ id: 'b1', reason: 'r' }] } },
    { groups: { archived: ['b1'] } },
    { openLines: [{ id: 'b1' }] },
    { outsideLines: [{ id: 'b1', kind: 'ticked' }] },
  ])
    expect(picked(null, 'b1', listing(more))).toBe('beta')
})

test('M-3 with no change of the session listed the first choice with an open line is selected', () => {
  expect(picked(null, null)).toBe('alpha')
  expect(picked(null, 'unlisted')).toBe('alpha')
})

test('M-3 with nothing open the default roadmap is selected, and with no default the first choice', () => {
  expect(picked(null, null, boardOf([roadmap('alpha', 0), roadmap('default', 0)]))).toBe('default')
  expect(picked(null, null, boardOf([roadmap('alpha', 0), roadmap('beta', 0)]))).toBe('alpha')
  expect(picked(null, null, boardOf([]))).toBeUndefined()
})
