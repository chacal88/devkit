// The one-line helpers both panes use (coordination-panels D-3): a clipped text, the proposal's summary line, a run's error line and
// whether a line says GitHub limited the calls. Moved here from detail.ts and report.ts, which re-export them. Pure.

/** The exit, stdout and stderr of a run, as `$.process.run` answers them. */
export type CheckerRun = { exitCode: number; stdout: string; stderr: string }

const ELLIPSIS = '…'

/** `s` cut to `columns` cells, an ellipsis closing a cut text. */
export const clip = (s: string, columns: number): string => (s.length <= columns ? s : `${s.slice(0, Math.max(0, columns - 1))}${ELLIPSIS}`)

const SUMMARY_CELLS = 200
const SUMMARY_LINE_RE = /^Summary:\s*(.+)$/

/**
 * The change's summary from `proposal.md` (design D23): the first `Summary:` line before the first `## ` heading; else the first
 * sentence of the `## Why` section (wrapped lines joined, up to the first `. ` or the paragraph's end); else none. Cut to 200.
 */
export const summaryOf = (proposal: string): string | undefined => {
  const lines = proposal.split(/\r?\n/)
  const firstHeading = lines.findIndex(l => l.startsWith('## '))
  const head = firstHeading === -1 ? lines : lines.slice(0, firstHeading)
  for (const line of head) {
    const found = SUMMARY_LINE_RE.exec(line)?.[1]?.trim()
    if (found !== undefined && found !== '') return clip(found, SUMMARY_CELLS)
  }
  const why = lines.findIndex(l => /^##\s+Why\s*$/.test(l))
  if (why === -1) return undefined
  const paragraph: string[] = []
  for (const line of lines.slice(why + 1)) {
    if (line.startsWith('## ')) break
    if (line.trim() === '') {
      if (paragraph.length > 0) break
      continue
    }
    paragraph.push(line.trim())
  }
  const text = paragraph.join(' ')
  if (text === '') return undefined
  const end = text.indexOf('. ')
  return clip(end === -1 ? text : text.slice(0, end + 1), SUMMARY_CELLS)
}

/** GitHub's `API rate limit exceeded`, `secondary rate limit` and `gh`'s `GraphQL: rate limited` (design D5). */
export const isRateLimited = (line: string): boolean => /rate limit/i.test(line)

const jsonError = (stdout: string): string | undefined => {
  try {
    const value: unknown = JSON.parse(stdout)
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined
    const error = (value as Record<string, unknown>).error
    return typeof error === 'string' ? error : undefined
  } catch {
    return undefined
  }
}

/** The one error line of a failed run: exit 3's JSON `error`, else stderr's first line, else the exit code. */
export const checkerError = (run: CheckerRun): string => {
  const fromJson = jsonError(run.stdout)
  if (fromJson !== undefined && fromJson !== '') return fromJson
  const line = run.stderr.split('\n').map(l => l.trim()).find(l => l !== '')
  return line ?? `exit ${run.exitCode}`
}
