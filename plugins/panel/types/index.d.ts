// The devkit-panel contract: the view the pane draws and the `$.state` values
// the pack keeps for the session (design D5, D11). Parsed tolerantly from the
// checkers' JSON: every field optional, unknown values kept as text.

// ---------------------------------------------------------------- the new pane (coordination-panels D-5)

/** One line of a board's `groups.inProgress`: its id, the machine it is open on (`null` for this clone), its phase count, if known, and its change's state entry (`null` with no readable action, D-22, and on another machine when that machine did not answer or printed no state; a remote row's entry has no `stageResults` and a null `root`, change-state-other-machine D-6). */
export type PanelsInProgress = { id: string; machine: string | null; phases: number | null; state: PanelsState | null }
/** One row of the board's `outside`: an in-progress row and the day (`YYYY-MM-DD`) of its branch's last commit, null when unknown or the change is checked out here (panel-readable-roadmap D-4). */
export type PanelsOutside = PanelsInProgress & { lastCommit: string | null }
/** One unticked line of a roadmap (`openLines`): its names, null when none, and its own text in the roadmap file. */
export type PanelsOpenLine = { id: string; title: string | null; description: string | null; text: string }
/** One line a roadmap lists apart (`outsideLines`): `ticked`, `archived-unticked` or `previous`, with the board's words. */
export type PanelsOutsideLine = { id: string; kind: string; text: string }
/** One round of a roadmap (one `## ` heading): its label, its title, its archived lines and all its lines. */
export type PanelsRound = { label: string; title: string; delivered: number; total: number }
/** A roadmap's lines by group (D-2): in progress, ready, waiting for another change, stuck with a reason, and the archived ids, newest first. */
export type PanelsGroups = {
  inProgress: PanelsInProgress[]
  ready: { id: string }[]
  waiting: { id: string; waitsFor: string }[]
  stuck: { id: string; reason: string }[]
  archived: string[]
}
/** One roadmap of `status --board` (D-1): its name and file, its archived and total line counts, the run's places (`null`: no run), its rounds and groups, and, from panel-readable-roadmap, the count of unticked lines (`null` from an older devkit-openspec), its names and its open and outside lines. */
export type PanelsRoadmap = {
  name: string
  file: string
  archived: number
  total: number
  places: number | null
  rounds: PanelsRound[]
  groups: PanelsGroups
  left: number | null
  title: string | null
  about: string | null
  openLines: PanelsOpenLine[]
  outsideLines: PanelsOutsideLine[]
}
/** The board: every valid roadmap, `default` first, the invalid roadmap files by path, and the rows of the unfinished changes no roadmap lists (`outside`). */
export type PanelsBoard = { roadmaps: PanelsRoadmap[]; invalid: string[]; outside: PanelsOutside[] }
/** One change of `change-loop.mjs state --change <id>` (version 1): its state and reason, its stage, phase, worktree root and branch, its stages (`null` when they cannot be read) and each stage's result (`null` when the state carries none: a board row, or an older devkit-openspec). */
export type PanelsState = {
  change: string
  state: string
  reason: { code: string; text: string }
  stage: string | null
  stageTitle: string | null
  phase: number | null
  title: string | null
  /** The ISO time the state began, as the state command prints it (change-state-time); null when the command gives none. */
  since: string | null
  script: string | null
  root: string | null
  branch: string | null
  stages: string[] | null
  stageResults: PanelsStageResult[] | null
}
/** One stage's result as the state command prints it in `stageResults` (version 1), its title and reason in the call's language. */
export type PanelsStageResult = {
  id: string
  title: string
  file: string | null
  state: string
  result: string | null
  attempt: number | null
  role: string
  skills: string[]
  reasonCode: string
  reason: string
}
/** One phase of `tasks.md` as `readPhases` reads it (D-3): its tasks done and total (its gate task included), its open tasks and its first gate task. */
export type PanelsPhase = {
  n: number
  title: string
  done: number
  total: number
  open: { id: string; text: string }[]
  gate: { id: string; done: boolean; command: string | null } | null
}
/** `readPhases`' answer: the phases in order, and the tasks done and total over all of them. */
export type PanelsPhases = { phases: PanelsPhase[]; done: number; total: number }
/** The project settings of `openspec/config.yaml` the pane draws (D-10); a key it cannot read is its default or absent. */
export type PanelsProject = {
  schema?: string
  ship: Record<string, string>
  language: string
  driver: string
  deliveryModel?: string
  e2e?: string
}
/** Why a read gave no answer (D-4): its time limit, its one error line, a newer devkit-openspec, or no board in an older one. */
export type PanelsReadError = { kind: 'timeout'; seconds: number } | { kind: 'failed'; line: string } | { kind: 'newer' } | { kind: 'no-board' }
/** A read's last good answer and when it was read (D-4). */
export type PanelsKept<T> = { at: number; value: T }

/** The reads of the change the change panel shows (D-4 step 3, D-5): its state (the stage results come in it), `tasks.md` phases and proposal summary. */
export type PanelsChange = {
  id: string
  isSession: boolean
  state?: PanelsKept<PanelsState>
  phases?: PanelsPhases
  summary?: string
}
/** The session's own change while another panel is shown (D-5): its state and `tasks.md` phases, for the band. */
export type PanelsOwn = { id: string; state?: PanelsKept<PanelsState>; phases?: PanelsPhases }

/**
 * What the second pane `devkit-panel-detail` shows (D-5, D-6, D-20): the stage detail of the change shown, the help panel, or one of
 * that change's documents: its file under the change's folder, the screen it was pressed on, its path, and its text as cut at the
 * press (`isCut` when the body was cut) or `error` when it could not be read. The text is held only while the pane shows it.
 */
export type PanelsDetail =
  | { kind: 'stage' }
  | { kind: 'help' }
  | { kind: 'document'; file: string; from: 'change' | 'stage'; path: string; text?: string; isCut?: boolean; error?: boolean }

/** The panel the main pane shows (D-5, D-6): the roadmap panel, or the change panel of one change. */
export type PanelsShown = { kind: 'roadmap' } | { kind: 'change'; id: string }

/** The view the new pane, the band and the `status` text draw from (D-5), stored under the `panels-1` shape. */
export type PanelsView = {
  kind: 'not-devkit' | 'no-scripts' | 'report'
  boards?: PanelsKept<PanelsBoard>
  /** One entry per id read, by id, each kept from its last good read (absent before the first board answer). */
  states?: Record<string, PanelsKept<PanelsState>>
  /** The change the change panel shows, and the session's change when it is not the one shown (D-4 step 3). */
  change?: PanelsChange
  own?: PanelsOwn
  /** The session root's `openspec/config.yaml`, as `readProject` reads it. */
  project?: PanelsProject
  /** The board's error, each state read's by id, and the shown change's and the session's change's failed-read lines. */
  errors: { board?: PanelsReadError; states: Record<string, PanelsReadError>; change?: PanelsReadError; own?: PanelsReadError }
  /** The pane's own clock: the last read, the next one due, and the end of a rate-limit pause (D-12). */
  refreshedAt?: number
  nextAt?: number
  pausedUntil?: number
}

declare module 'claude-code' {
  interface PluginState {
    'devkit-panel': {
      /** The panels' view (`panels-1`). */
      view: Shaped<PanelsView>
      /** Fold keys: `in-progress`, `more`, `archived`; absent = the default. */
      collapsed: Record<string, boolean>
      isRefreshing: boolean
      /** The new pane's read under way (coordination-panels D-5). */
      isReading: boolean
      /** The change of the session's branch, read when the pane opens; null on no change's branch (coordination-panels D-5, D-6). */
      sessionChange: string | null
      /** The panel the main pane shows: set on open by the branch, then by a press on a line or on "› Roadmap" (coordination-panels D-6). */
      shown: PanelsShown
      /** The lists a press unfolded, by key (`archived:<roadmap>`, coordination-panels D-5); absent = folded. */
      unfolded: Record<string, boolean>
      /** The owner button whose text sits in the prompt box (design D10). */
      filled: { key: string; text: string } | null
      /** The roadmap the person picked by a press (panel-readable-roadmap D-7); null until then and again when the pane opens or a read board no longer lists it. */
      picked: string | null
      /** The second pane's subject (coordination-panels D-5, D-6): the stage detail or the help panel; null while it is closed. */
      detail: Shaped<PanelsDetail | null>
    }
  }
}
