// What the pane runs (coordination-panels D-4): each read is one `$.process.run` of a devkit-openspec script in the session's root,
// with `DEVKIT_HOST=app`, `--lang` and its time limit, and answers its parsed value or one error, and whether a line in it says GitHub
// limited the calls. Nothing here writes, calls a tool or touches the prompt.

import type { EngineInterface } from 'claude-code'

import type { PanelsReadError } from '../types'
import { checkerError, isRateLimited } from './lines'
import type { CheckerRun } from './lines'
import { parseBoard, parseStates } from './model'
import type { Board, Parsed, StateEntry } from './model'

/** The time limit of the board and of the state listing (D-4). */
export const READ_LIMIT_MS = 120_000

/** Why a read gave no answer: it passed its time limit, it failed (its one error line), it is newer than the panel, or the board is unknown. */
export type ReadError = PanelsReadError

/** A read's answer: its value or its error, and whether GitHub limited the calls. */
export type ReadAnswer<T> = { value?: T; error?: ReadError; isLimited: boolean }

/** The part of `$` a read uses. */
export type ReadHost = Pick<EngineInterface, 'process'>

/** The one line a rejected run gives: the error's message, or the value as text. */
const reasonOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))
/** A rejection that says the run passed its time limit. */
const TIMED_OUT_RE = /timed? ?out/i

export const boardArgv = (dir: string, lang: string): string[] => ['node', `${dir}/roadmap-loop.mjs`, 'status', '--board', '--lang', lang]
export const statesArgv = (dir: string, lang: string): string[] => ['node', `${dir}/change-loop.mjs`, 'state', '--offline', '--lang', lang]

/** One run, parsed by `parse`. `isBoard`: an exit 3 whose text holds `usage:` is a devkit-openspec with no board. */
async function readJson<T>($: ReadHost, argv: string[], root: string, parse: (stdout: string) => Parsed<T>, isBoard: boolean): Promise<ReadAnswer<T>> {
  let run: CheckerRun
  try {
    run = await $.process.run(argv, { cwd: root, env: { DEVKIT_HOST: 'app' }, timeoutMs: READ_LIMIT_MS })
  } catch (error) {
    const line = reasonOf(error)
    const failure: ReadError = TIMED_OUT_RE.test(line) ? { kind: 'timeout', seconds: READ_LIMIT_MS / 1000 } : { kind: 'failed', line }
    return { error: failure, isLimited: isRateLimited(line) }
  }
  const isLimited = isRateLimited(run.stdout) || isRateLimited(run.stderr)
  if (run.exitCode !== 0) {
    if (isBoard && run.exitCode === 3 && /usage:/.test(`${run.stdout}\n${run.stderr}`)) return { error: { kind: 'no-board' }, isLimited }
    return { error: { kind: 'failed', line: checkerError(run) }, isLimited }
  }
  const parsed = parse(run.stdout)
  if (parsed.isRead) return { value: parsed.value, isLimited }
  return { error: parsed.why === 'newer' ? { kind: 'newer' } : { kind: 'failed', line: 'the answer is not JSON' }, isLimited }
}

// The readers that take `$` are function declarations: the host follows `$` past an import only into one.

/** Every roadmap's board: `roadmap-loop.mjs status --board`. */
export async function readBoard($: ReadHost, dir: string, root: string, lang: string): Promise<ReadAnswer<Board>> {
  return readJson($, boardArgv(dir, lang), root, parseBoard, true)
}

/** Every change's state, offline: `change-loop.mjs state --offline`. */
export async function readStates($: ReadHost, dir: string, root: string, lang: string): Promise<ReadAnswer<StateEntry[]>> {
  return readJson($, statesArgv(dir, lang), root, parseStates, false)
}
