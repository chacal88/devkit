// The devkit-panel contract: the view the pane draws and the `$.state` values
// the pack keeps for the session (design D5, D11). Parsed tolerantly from the
// checkers' JSON: every field optional, unknown values kept as text.

// ---------------------------------------------------------------- the old pane's (pane.tsx, report.ts, steps.ts, sessions.ts)
// The types below, down to the new pane's section, are the old pane's: register.tsx no longer uses them; they stay for the old
// modules and report.test.tsx until coordination-cleanup deletes them (coordination-panels D-3).

/** `conduct-check --json` (version 2): the parse target of a `--change <id>` run (one row). */
export type RoundReport = {
  version: number
  base?: string
  round?: { n: number; title: string; done: number; total: number }
  roadmapDone: boolean
  changes: ChangeRow[]
  dispatch: string[]
  owner: string[]
  github: string[]
  stopped: string[]
  busy: string[]
  end: boolean
}

/** One change of the round as `conduct-check` reports it. */
export type ChangeRow = {
  id: string
  round?: number
  after?: string
  text?: string
  schema?: string
  worktree?: string
  branch?: string
  sessionPrefix?: string
  next: { step: string; actor: string; reason?: string; askable?: boolean; phase?: number; item?: number; round?: number }
  state: string
  deliver?: { summary: string; met: number; next: string } | null
  session?: { name: string; title: string; phase: number }
}

/** What `deliver-check` says about the things an item lacks (design D21); each field is read only when it has the expected type. */
export type DeliverDetails = {
  /** Item 1: the unticked task ids, and the gate commands with no passing row in `evidence.md`. */
  unticked?: string[]
  missingGates?: string[]
  /** Items 1 and 4: `missing`, `stale` or `current`. */
  evidence?: string
  /** Item 2 (reviewers) and item 4 (criteria ids): the ones with no review or no proof. */
  missing?: string[]
  rejected?: string[]
  stale?: string[]
  /** Item 4: every criterion id, the proven ones, the failing ones and the ones the owner weighs. */
  ids?: string[]
  proven?: string[]
  defects?: string[]
  noProof?: string[]
  /** Item 6: the failing and the pending checks. */
  failing?: { name: string }[]
  pending?: string[]
}

/** One of the eight items of `deliver-check <id> --json`. */
export type DeliverItem = {
  id: number
  name: string
  status: 'met' | 'open' | 'blocked'
  reason?: string
  details?: DeliverDetails
}

/** One phase of `deliver-check`'s `phases`: its open tasks and its gate (null when the phase has none). */
export type Phase = {
  n: number
  title: string
  open: string[]
  gate: { id: string; done: boolean } | null
}

/** One checkbox of `tasks.md` (design D27). `tag` is who the task waits on: the owner (an owner-run task or section), a gate, or Claude. */
export type Task = {
  id: string
  done: boolean
  isGate: boolean
  /** Its text after the id up to the first ` (`, `:` or `;`, without backticks, at most 40 cells. */
  title: string
  /** The first sentence of the lines under it (a gate's: its command labels), at most 120 characters. */
  sentence: string
  /** The task line and the lines under it, as written. */
  text: string
  tag: 'owner' | 'claude' | 'gate'
}

/** One numbered section (`## <n>. <title>`) of `tasks.md`: the checker's phase. `short` drops the trailing parenthesis, at most 32 cells. */
export type TaskSection = { n: number; title: string; short: string; tasks: Task[] }

/** `readTasks`' answer (design D27). */
export type TaskSections = { sections: TaskSection[] }

/** `deliver-check <id> --json` (version 1), the part the pane draws. */
export type DeliverReport = {
  change: string
  summary: string
  met: number
  items: DeliverItem[]
  next: { step: string; [k: string]: unknown }
  approval?: { ok: boolean }
  /** The change's pull request, or null before there is one. */
  pr: { number: number; url: string } | null
  phases: Phase[]
}

/** One row of the app's `list_sessions`, read defensively (the shape is the app's). */
export type SessionRow = {
  sessionId: string
  name?: string
  title: string
  cwd: string
  isRunning: boolean
  isArchived: boolean
  startedBy?: string
  lastActivityAt?: string
}

/** What the checker last said about one change in progress (design D7). `row` is the last good row. */
export type ChangeEntry = {
  id: string
  row?: ChangeRow
  error?: string
  checkedAt: number
  source: 'folder' | 'branch' | 'command'
  dropped?: 'archived' | 'not-a-change'
}

/** The change this session conducts, and which signal found it (design D3). */
export type Conducted = {
  id: string
  via: 'command' | 'children'
  /** The other ids whose stored session prefix is the same: this change's children cannot be told apart. */
  sharedWith?: string[]
  deliver?: DeliverReport | { error: string }
  /** The change's folder: its worktree's `openspec/changes/<id>` when that exists, else the root's (design D23). */
  folder: string
  summary?: string
  /** The change folder's documents that exist, as the link and tab list (`specs` stands for every `specs/<capability>/spec.md`). */
  docs: { file: string; path: string }[]
  /** `approval.md`'s `Date:`, as written. */
  approvedOn?: string
  tasks?: TaskSections
}

/** What the detail pane shows (design D20): the pending list (one section of it), a step, a document, another change, an error line. */
export type DetailSubject =
  | { kind: 'pending'; section?: number }
  | { kind: 'step'; key: string }
  | { kind: 'doc'; file: string }
  | { kind: 'change'; id: string }
  | { kind: 'error'; key: string }

/** The view the pane, the band and the `status` text draw from (design D7). */
export type PanelView = {
  kind: 'not-devkit' | 'no-checker' | 'old-checker' | 'report'
  /** `repo`, or `devkit-openspec <version>` (design D4). */
  checker?: string
  /** The last path segment of the main checkout (design D23). */
  repo?: string
  conducted?: Conducted
  /** The stored entry of every candidate, by change id. */
  changes: Record<string, ChangeEntry>
  /** The tasks' progress of every candidate but the conducted change: `done` of `total` checkboxes (design D27). */
  progress: Record<string, { done: number; total: number }>
  /** The changes in progress, ordered by who acts, the conducted id excluded. */
  inProgress: string[]
  /** The linked family from `list_sessions`. */
  sessions: SessionRow[]
  /** Whether `open_session_in` is listed (a name check, no dialog). */
  canOpen: boolean
  /** The tool to allow, when `list_sessions` is not allowed (the `mayList` path). */
  permission?: string
  /** Why an allowed `list_sessions` call was refused or failed: drawn as an error line, never a silent empty list. */
  listError?: string
  error?: string
  refreshedAt?: number
  nextAt?: number
  /** Until when a rate-limited `gh` pauses the checks (design D5). */
  backoffUntil?: number
}

// ---------------------------------------------------------------- the new pane (coordination-panels D-5)

/** One line of a board's `groups.inProgress`: its id, the machine it is open on (`null` for this clone), its phase count, if known, and its change's state entry (`null` on another machine or with no readable action, D-22). */
export type PanelsInProgress = { id: string; machine: string | null; phases: number | null; state: PanelsState | null }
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
/** One roadmap of `status --board` (D-1): its name and file, its archived and total line counts, the run's places (`null`: no run), its rounds and groups. */
export type PanelsRoadmap = {
  name: string
  file: string
  archived: number
  total: number
  places: number | null
  rounds: PanelsRound[]
  groups: PanelsGroups
}
/** The board: every valid roadmap, `default` first, and the invalid roadmap files by path. */
export type PanelsBoard = { roadmaps: PanelsRoadmap[]; invalid: string[] }
/** One change of `change-loop.mjs state --change <id>` (version 1): its state and reason, its stage, phase, worktree root and branch, and its stages (`null` when they cannot be read). */
export type PanelsState = {
  change: string
  state: string
  reason: { code: string; text: string }
  stage: string | null
  stageTitle: string | null
  phase: number | null
  title: string | null
  script: string | null
  root: string | null
  branch: string | null
  stages: string[] | null
}
/** One stage of `flow-check.mjs <id> --json` (version 1). */
export type PanelsFlowStage = {
  n: number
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
/** `flow-check.mjs <id> --json` (version 1), the part the change panel and the stage detail draw: every stage, and the next one. */
export type PanelsFlow = {
  change: string
  schema: string
  stages: PanelsFlowStage[]
  next: { stage: string; role: string; skills: string[]; reason: string } | null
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

/** The reads of the change the change panel shows (D-4 step 3, D-5): its state, stage results, `tasks.md` phases and proposal summary. */
export type PanelsChange = {
  id: string
  isSession: boolean
  state?: PanelsKept<PanelsState>
  flow?: PanelsKept<PanelsFlow>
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
      /** The new pane's view (`panels-1`); the old pane's `PanelView` above is no longer stored. */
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
      /** The second pane's subject (coordination-panels D-5, D-6): the stage detail or the help panel; null while it is closed. */
      detail: Shaped<PanelsDetail | null>
    }
  }
}
