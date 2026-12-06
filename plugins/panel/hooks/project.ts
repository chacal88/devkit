// Where the panel is on and which checker runs (design D3, D4), and what the
// project's configuration and the branch say. The readers take the slice of `$`
// they use, so a test hands them a disk in memory.

import type { EngineInterface } from 'claude-code'

import type { PanelsProject } from '../types'
import { isChangeId } from './grammar'

/** The part of `$.fs` the panel reads (never writes). */
export type PanelFs = Pick<EngineInterface['fs'], 'exists' | 'read' | 'list'>

/** The part of `$` the checker location reads: the disk and `HOME`. */
export type PanelHost = { fs: PanelFs; env: Pick<EngineInterface['env'], 'get'> }

/** Where the checkers are: the repository's own hooks, or an installed devkit-openspec. */
export type CheckerLocation = { dir: string; label: string }

const OPENSPEC = 'devkit-openspec'
const INSTALLED_KEY = `${OPENSPEC}@devkit`

// guard.mjs's own opt-in (ADR 0004): the first top-level `schema:` of openspec/config.yaml.
const SCHEMA_RE = /^schema:\s*["']?([\w.-]+)/m
const DEVKIT_SCHEMAS: readonly string[] = ['devkit', 'devkit-lite']

/** Whether a project's `openspec/config.yaml` text selects a devkit schema. */
export const isDevkitProject = (configText: string): boolean => {
  const schema = SCHEMA_RE.exec(configText)?.[1]
  return schema !== undefined && DEVKIT_SCHEMAS.includes(schema)
}

type Json = Record<string, unknown>

const asObject = (value: unknown): Json | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Json) : undefined

/** The file's JSON object, or undefined when missing, unreadable or not an object. */
async function readJson($: PanelHost, path: string): Promise<Json | undefined> {
  try {
    if (!(await $.fs.exists(path))) return undefined
    return asObject(JSON.parse(await $.fs.read(path)))
  } catch {
    return undefined
  }
}

/** The project a `.claude/worktrees/<name>` checkout belongs to; the root itself otherwise. */
export const projectAbove = (root: string): string => root.replace(/\/\.claude\/worktrees\/[^/]+\/?$/, '')

type Installed = { scope: string; projectPath?: string; installPath: string; version: string }

const installedEntries = (json: Json | undefined): Installed[] => {
  const plugins = asObject(json?.plugins)
  const list = plugins?.[INSTALLED_KEY]
  if (!Array.isArray(list)) return []
  return list.flatMap((raw): Installed[] => {
    const e = asObject(raw)
    if (e === undefined || typeof e.scope !== 'string' || typeof e.installPath !== 'string') return []
    return [
      {
        scope: e.scope,
        installPath: e.installPath,
        version: typeof e.version === 'string' ? e.version : '',
        ...(typeof e.projectPath === 'string' ? { projectPath: e.projectPath } : {}),
      },
    ]
  })
}

/** The `installed_plugins.json` entry for this root: project scope matching the root or its project, else user scope. */
export const installedChecker = (json: Json | undefined, root: string): CheckerLocation | undefined => {
  const entries = installedEntries(json)
  const projects = [root, projectAbove(root)]
  const entry =
    entries.find(e => e.scope === 'project' && e.projectPath !== undefined && projects.includes(e.projectPath)) ??
    entries.find(e => e.scope === 'user')
  if (entry === undefined) return undefined
  return { dir: `${entry.installPath}/hooks`, label: `${OPENSPEC} ${entry.version}`.trim() }
}

/**
 * Which checker runs for `root` (design D4): the repository's own `plugins/openspec/hooks` when its
 * marketplace names devkit-openspec, else the installed pack, else undefined (`no-checker`).
 */
export async function locateChecker($: PanelHost, root: string): Promise<CheckerLocation | undefined> {
  const market = await readJson($, `${root}/.claude-plugin/marketplace.json`)
  const plugins = Array.isArray(market?.plugins) ? market.plugins.map(asObject) : []
  if (plugins.some(p => p?.name === OPENSPEC)) return { dir: `${root}/plugins/openspec/hooks`, label: 'repo' }
  const home = await $.env.get('HOME')
  if (home === undefined || home === '') return undefined
  return installedChecker(await readJson($, `${home}/.claude/plugins/installed_plugins.json`), root)
}

// ---------------------------------------------------------------- the new pane (coordination-panels D-6, D-10)

/** A key line of `openspec/config.yaml`: its indentation in spaces, its key and what follows the colon. */
const KEY_RE = /^( *)([A-Za-z0-9_.-]+):(?:[ \t]+(.*))?$/
/** A block scalar's header (`|`, `>`, with their modifiers), before any comment. */
const BLOCK_RE = /^[|>][0-9+-]*(?:\s+#.*)?$/

/** A plain or quoted word, or undefined when it cannot be read as one: a quote that never closes, a mapping or a list. */
const scalarOf = (raw: string): string | undefined => {
  const quote = raw.charAt(0)
  if (quote === '"' || quote === "'") {
    const end = raw.indexOf(quote, 1)
    if (end < 0) return undefined
    const rest = raw.slice(end + 1).trim()
    return rest === '' || rest.startsWith('#') ? raw.slice(1, end) : undefined
  }
  if (raw.startsWith('{') || raw.startsWith('[')) return undefined
  const comment = raw.search(/\s#/)
  const value = (comment < 0 ? raw : raw.slice(0, comment)).trim()
  return value.includes(': ') ? undefined : value
}

/** Every scalar key of a YAML text by its dotted path, the first of each path; read by indentation, never throwing (D-10). */
const scalarsOf = (text: string): Map<string, string> => {
  const found = new Map<string, string>()
  const path: { indent: number; key: string }[] = []
  let blockAt: number | undefined
  for (const line of text.split(/\r?\n/)) {
    const indent = line.length - line.trimStart().length
    if (blockAt !== undefined) {
      if (line.trim() === '' || indent > blockAt) continue
      blockAt = undefined
    }
    const trimmed = line.trim()
    if (trimmed === '' || trimmed.startsWith('#')) continue
    const key = KEY_RE.exec(line)
    // a line that is no key (a tab-indented line, a list item, text that is not YAML) is no key and holds none
    if (key === null) continue
    const at = (key[1] ?? '').length
    while (path.length > 0 && (path[path.length - 1]?.indent ?? 0) >= at) path.pop()
    path.push({ indent: at, key: key[2] ?? '' })
    const raw = (key[3] ?? '').trim()
    if (BLOCK_RE.test(raw)) {
      blockAt = at
      continue
    }
    if (raw === '' || raw.startsWith('#')) continue
    const value = scalarOf(raw)
    const dotted = path.map(p => p.key).join('.')
    if (value !== undefined && value !== '' && !found.has(dotted)) found.set(dotted, value)
  }
  return found
}

/**
 * The settings the pane draws from `openspec/config.yaml` (D-10): the top-level `schema:` and `ship:` map, and in the `devkit:` block
 * `language` (default `en`), `driver` (default `claude`), `delivery.model` and `tests.e2e`. A key it cannot read is its default.
 */
export const readProject = (configText: string): PanelsProject => {
  const keys = scalarsOf(configText)
  const ship: Record<string, string> = {}
  for (const [dotted, value] of keys) {
    const schema = /^ship\.([^.]+)$/.exec(dotted)?.[1]
    if (schema !== undefined) ship[schema] = value
  }
  const schema = keys.get('schema')
  const deliveryModel = keys.get('devkit.delivery.model')
  const e2e = keys.get('devkit.tests.e2e')
  return {
    ...(schema !== undefined ? { schema } : {}),
    ship,
    language: keys.get('devkit.language') ?? 'en',
    driver: keys.get('devkit.driver') ?? 'claude',
    ...(deliveryModel !== undefined ? { deliveryModel } : {}),
    ...(e2e !== undefined ? { e2e } : {}),
  }
}

/** The change of the session's branch (D-6): the branch when it is a change id whose folder exists; a detached head and a failed read are none. */
export const changeOfBranch = (branch: string | undefined, exists: boolean): string | null =>
  branch !== undefined && branch !== 'HEAD' && isChangeId(branch) && exists ? branch : null
