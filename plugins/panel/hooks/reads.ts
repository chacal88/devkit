// What the pane runs (coordination-panels D-4): each read is one `$.process.run` of a devkit-openspec script in the session's root,
// with `DEVKIT_HOST=app`, `--lang` and its time limit, and answers its parsed value or one error, and whether a line in it says GitHub
// limited the calls; every process of one refresh shares one cap of 4 at once. Besides the scripts: the session's branch (`git
// rev-parse`, when the pane opens) and the session's change's `tasks.md` under the root its state names. Nothing here writes, calls a
// tool or touches the prompt.

import type { EngineInterface } from 'claude-code'

import type { PanelsPhases, PanelsReadError } from '../types'
import { checkerError, isRateLimited } from './lines'
import type { CheckerRun } from './lines'
import { parseBoard, parseState } from './model'
import type { Board, Parsed, StateEntry } from './model'
import { readPhases } from './phases'
import { changeOfBranch } from './project'

/** The time limit of the board (D-4). */
export const READ_LIMIT_MS = 120_000
/** The time limit of each change's state read (D-4). */
export const STATE_LIMIT_MS = 30_000
/** The time limit of the branch read (D-4). */
export const BRANCH_LIMIT_MS = 10_000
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
/** The session's branch (D-4, D-6). */
export const branchArgv = (root: string): string[] => ['git', '-C', root, 'rev-parse', '--abbrev-ref', 'HEAD']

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

/** The state of each id, one `change-loop.mjs state --change <id>` each, in the places of `slots`; the answers by id. */
export async function readStates(
  $: ReadHost,
  dir: string,
  root: string,
  ids: string[],
  lang: string,
  slots: Slots = slotsOf(READS_AT_ONCE),
): Promise<Record<string, ReadAnswer<StateEntry>>> {
  const answers: Record<string, ReadAnswer<StateEntry>> = {}
  await Promise.all(
    ids.map(async id => {
      answers[id] = await readState($, dir, root, id, lang, slots)
    }),
  )
  return answers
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

/** A change's `tasks.md` phases under the root its state names (D-4 step 3), or none when the file cannot be read. */
export async function readChangePhases($: OwnHost, root: string, id: string): Promise<PanelsPhases | undefined> {
  try {
    return readPhases(await $.fs.read(`${root}/openspec/changes/${id}/tasks.md`))
  } catch {
    return undefined
  }
}
