// What the pane runs (coordination-panels D-4): each read is one `$.process.run` of a devkit-openspec script in the session's root,
// with `DEVKIT_HOST=app`, `--lang` and its time limit, and answers its parsed value or one error, and whether a line in it says GitHub
// limited the calls; every process of one refresh shares one cap of 4 at once. Besides, when the pane opens: the session's branch
// (`git rev-parse`) and this machine's name (`hostname`, outside the slots, kept in memory and drawn only on the pane); under the root a change's state names, the shown change's `flow-check`, `tasks.md` and `proposal.md`, or the
// `tasks.md` alone of the session's change behind another panel (D-4 step 3); and one document at its press (D-20). Nothing here
// writes, calls a tool or touches the prompt.

import type { EngineInterface } from 'claude-code'

import type { PanelsPhases, PanelsReadError } from '../types'
import { checkerError, isRateLimited, summaryOf } from './lines'
import type { CheckerRun } from './lines'
import { machineOf, parseBoard, parseFlow, parseState } from './model'
import type { Board, Flow, Parsed, StateEntry } from './model'
import { readPhases } from './phases'
import { changeOfBranch } from './project'

/** The time limit of the board (D-4). */
export const READ_LIMIT_MS = 120_000
/** The time limit of each change's state read (D-4). */
export const STATE_LIMIT_MS = 30_000
/** The time limit of the shown change's stage results (D-4). */
export const FLOW_LIMIT_MS = 30_000
/** The time limit of the branch read (D-4). */
export const BRANCH_LIMIT_MS = 10_000
/** The time limit of the machine's name read. */
export const MACHINE_LIMIT_MS = 10_000
/** The most processes running at once in one refresh (D-4). */
export const READS_AT_ONCE = 4

/** Why a read gave no answer: it passed its time limit, it failed (its one error line), it is newer than the panel, or the board is unknown. */
export type ReadError = PanelsReadError

/** A read's answer: its value or its error, and whether GitHub limited the calls. */
export type ReadAnswer<T> = { value?: T; error?: ReadError; isLimited: boolean }

/** The part of `$` a read uses. */
export type ReadHost = Pick<EngineInterface, 'process'>
/** The part of `$` the session's change reads use: the processes and the disk. */
export type OwnHost = Pick<EngineInterface, 'process' | 'fs'>

/** The cap of one refresh: `take` waits for a free place and gives the hand that frees it. */
export type Slots = { take: () => Promise<() => void> }

/** A cap of `n` places at once, shared by every process of one refresh (D-4). */
export const slotsOf = (n: number): Slots => {
  let free = n
  const waiting: (() => void)[] = []
  const release = (): void => {
    free++
    const next = waiting.shift()
    if (next !== undefined) next()
  }
  return {
    take: () =>
      new Promise(resolve => {
        const grant = (): void => {
          free--
          resolve(release)
        }
        if (free > 0) grant()
        else waiting.push(grant)
      }),
  }
}

/** The one line a rejected run gives: the error's message, or the value as text. */
const reasonOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))
/** A rejection that says the run passed its time limit. */
const TIMED_OUT_RE = /timed? ?out/i
/** The error line of an answer that parsed to no value. */
const UNREAD_LINE = { 'not-json': 'the answer is not JSON', 'no-change': 'the answer names no change' } as const

export const boardArgv = (dir: string, lang: string): string[] => ['node', `${dir}/roadmap-loop.mjs`, 'status', '--board', '--lang', lang]
/** One change's state, online (no `--offline`, D-4). */
export const stateArgv = (dir: string, id: string, lang: string): string[] => ['node', `${dir}/change-loop.mjs`, 'state', '--change', id, '--lang', lang]
/** The stage results of the change the change panel shows (D-4 step 3), run in the worktree its state names. */
export const flowArgv = (dir: string, id: string, lang: string): string[] => ['node', `${dir}/flow-check.mjs`, id, '--json', '--lang', lang]
/** The session's branch (D-4, D-6). */
export const branchArgv = (root: string): string[] => ['git', '-C', root, 'rev-parse', '--abbrev-ref', 'HEAD']

/** This machine's name (read when the pane opens). */
export const machineArgv = (): string[] => ['hostname']

/** One run, parsed by `parse`, cut at `limitMs`, in a place of `slots`. `isBoard`: an exit 3 whose text holds `usage:` is a devkit-openspec with no board. */
async function readJson<T>(
  $: ReadHost,
  argv: string[],
  root: string,
  limitMs: number,
  parse: (stdout: string) => Parsed<T>,
  isBoard: boolean,
  slots: Slots,
): Promise<ReadAnswer<T>> {
  let run: CheckerRun
  const free = await slots.take()
  try {
    run = await $.process.run(argv, { cwd: root, env: { DEVKIT_HOST: 'app' }, timeoutMs: limitMs })
  } catch (error) {
    const line = reasonOf(error)
    const failure: ReadError = TIMED_OUT_RE.test(line) ? { kind: 'timeout', seconds: limitMs / 1000 } : { kind: 'failed', line }
    return { error: failure, isLimited: isRateLimited(line) }
  } finally {
    free()
  }
  const isLimited = isRateLimited(run.stdout) || isRateLimited(run.stderr)
  if (run.exitCode !== 0) {
    if (isBoard && run.exitCode === 3 && /usage:/.test(`${run.stdout}\n${run.stderr}`)) return { error: { kind: 'no-board' }, isLimited }
    return { error: { kind: 'failed', line: checkerError(run) }, isLimited }
  }
  const parsed = parse(run.stdout)
  if (parsed.isRead) return { value: parsed.value, isLimited }
  return { error: parsed.why === 'newer' ? { kind: 'newer' } : { kind: 'failed', line: UNREAD_LINE[parsed.why] }, isLimited }
}

// The readers that take `$` are function declarations: the host follows `$` past an import only into one.

/** Every roadmap's board: `roadmap-loop.mjs status --board`. */
export async function readBoard($: ReadHost, dir: string, root: string, lang: string, slots: Slots = slotsOf(READS_AT_ONCE)): Promise<ReadAnswer<Board>> {
  return readJson($, boardArgv(dir, lang), root, READ_LIMIT_MS, parseBoard, true, slots)
}

/** One change's state: `change-loop.mjs state --change <id>`. */
export async function readState($: ReadHost, dir: string, root: string, id: string, lang: string, slots: Slots = slotsOf(READS_AT_ONCE)): Promise<ReadAnswer<StateEntry>> {
  return readJson($, stateArgv(dir, id, lang), root, STATE_LIMIT_MS, parseState, false, slots)
}

/** The change of the session's branch (D-6): the branch when it is a change id whose folder is in the root; a failed read is none. */
export async function readSessionChange($: OwnHost, root: string): Promise<string | null> {
  let branch: string | undefined
  try {
    const run = await $.process.run(branchArgv(root), { cwd: root, env: { DEVKIT_HOST: 'app' }, timeoutMs: BRANCH_LIMIT_MS })
    branch = run.exitCode === 0 ? run.stdout.trim() : undefined
  } catch {
    branch = undefined
  }
  if (changeOfBranch(branch, true) === null) return null
  let exists = false
  try {
    exists = await $.fs.exists(`${root}/openspec/changes/${branch ?? ''}`)
  } catch {
    exists = false
  }
  return changeOfBranch(branch, exists)
}

/** This machine's name, read when the pane opens: `hostname`, cut by `machineOf`; none on another exit, a rejection or a name `machineOf` refuses. */
export async function readMachine($: ReadHost, root: string): Promise<string | undefined> {
  try {
    const run = await $.process.run(machineArgv(), { cwd: root, env: { DEVKIT_HOST: 'app' }, timeoutMs: MACHINE_LIMIT_MS })
    return run.exitCode === 0 ? machineOf(run.stdout) : undefined
  } catch {
    return undefined
  }
}

/** A change's `tasks.md` phases under the root its state names (D-4 step 3), or none when the file cannot be read. */
export async function readChangePhases($: OwnHost, root: string, id: string): Promise<PanelsPhases | undefined> {
  try {
    return readPhases(await $.fs.read(`${root}/openspec/changes/${id}/tasks.md`))
  } catch {
    return undefined
  }
}

/** A change's summary line from its `proposal.md` under the root its state names (D-8 #4), or none when it has none or cannot be read. */
export async function readChangeSummary($: OwnHost, root: string, id: string): Promise<string | undefined> {
  try {
    return summaryOf(await $.fs.read(`${root}/openspec/changes/${id}/proposal.md`))
  } catch {
    return undefined
  }
}

/** One document of a change, read at its press (D-20): its text, or none when it cannot be read (no file, a refusal). */
export async function readDocument($: OwnHost, path: string): Promise<string | undefined> {
  try {
    return await $.fs.read(path)
  } catch {
    return undefined
  }
}

/** The stage results of a change: `flow-check.mjs <id> --json`, with cwd the root its state names. */
export async function readFlow($: ReadHost, dir: string, root: string, id: string, lang: string, slots: Slots = slotsOf(READS_AT_ONCE)): Promise<ReadAnswer<Flow>> {
  return readJson($, flowArgv(dir, id, lang), root, FLOW_LIMIT_MS, parseFlow, false, slots)
}

/** What one change's reads gave (D-4 steps 1 and 3): its state answer, and the reads its root allowed. */
export type ChangeReads = { state: ReadAnswer<StateEntry>; flow?: ReadAnswer<Flow>; phases?: PanelsPhases; summary?: string }

/**
 * One change's reads in D-4's order: its state (in the session's root), then, only when that answer names a root, the reads under
 * it. `isShown`: the change the change panel shows, so its stage results, `tasks.md` and `proposal.md`; else the session's change
 * behind another panel, so its `tasks.md` only. A failed, timed-out, newer or rootless state answer starts none of them.
 */
export async function readChange($: OwnHost, dir: string, root: string, id: string, lang: string, isShown: boolean, slots: Slots): Promise<ChangeReads> {
  const state = await readState($, dir, root, id, lang, slots)
  const at = state.value?.root ?? null
  if (at === null) return { state }
  if (!isShown) {
    const phases = await readChangePhases($, at, id)
    return { state, ...(phases !== undefined ? { phases } : {}) }
  }
  const [flow, phases, summary] = await Promise.all([readFlow($, dir, at, id, lang, slots), readChangePhases($, at, id), readChangeSummary($, at, id)])
  return { state, flow, ...(phases !== undefined ? { phases } : {}), ...(summary !== undefined ? { summary } : {}) }
}
