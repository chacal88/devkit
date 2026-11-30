// The help panel (coordination-panels D-10, `mock/Help.dc.html`), drawn in the second pane: its title with the Esc hint, the intro,
// the commands that work (each a code line with what it does), what to do when it waits, the symbols, and "This project" from the
// session root's `openspec/config.yaml` as `readProject` reads it. Also the one reading of the driver and the delivery words, which
// the change panel's header draws too. Pure: the project and the labels in, rows out.

import type { PanelsProject } from '../types'
import type { Lang } from './i18n'
import { MOCK } from './look'
import type { Row } from './rows'
import type { HelpCommand, PanelText } from './text'

/** The delivery models and ship modes the labels name (D-10); any other is drawn as written. */
const DELIVERY_KEYS = ['trunk-auto', 'trunk', 'two-prs', 'merge', 'pr', 'plan'] as const
type DeliveryKey = (typeof DELIVERY_KEYS)[number]
const isDeliveryKey = (value: string): value is DeliveryKey => (DELIVERY_KEYS as readonly string[]).includes(value)
const DRIVER_KEYS = ['claude', 'compozy', 'script'] as const
type DriverKey = (typeof DRIVER_KEYS)[number]
const isDriverKey = (value: string): value is DriverKey => (DRIVER_KEYS as readonly string[]).includes(value)
const isLanguageKey = (value: string): value is 'en' | 'pt-BR' => value === 'en' || value === 'pt-BR'

/** The delivery word (D-10): by `delivery.model`, else by the schema's `ship:` mode, else not set. */
export const deliveryWord = (project: PanelsProject, text: PanelText): string => {
  const ship = project.schema === undefined ? undefined : project.ship[project.schema]
  const key = project.deliveryModel ?? ship
  if (key === undefined) return text.delivery.unset
  return isDeliveryKey(key) ? text.delivery[key] : key
}

/** The driver's name (D-10 #13); any other driver is drawn as written. */
export const driverWord = (project: PanelsProject, text: PanelText): string => (isDriverKey(project.driver) ? text.drivers[project.driver] : project.driver)

/** A language's name (D-10 #13); any other tag is drawn as written. */
const languageWord = (tag: string, text: PanelText): string => (isLanguageKey(tag) ? text.languages[tag] : tag)

/** Each symbol's colour as the screens draw it (the mock's): done green, now the accent, in progress green, not started grey. */
const SYMBOL_COLOR: Readonly<Record<string, string>> = { '✓': MOCK.done, '●': MOCK.accent, '◐': MOCK.done, '○': MOCK.pending }

const space = (key: string): Row => ({ kind: 'space', key, rows: 1 })

/** A section of commands: its heading, then each command as code with its line. */
const commandRows = (key: string, heading: string, commands: readonly HelpCommand[]): Row[] => [
  space(`${key}:before`),
  { kind: 'heading', key, text: heading },
  ...commands.flatMap((c, i): Row[] => [
    { kind: 'code', key: `${key}:${i}`, text: c.command },
    { kind: 'text', key: `${key}:${i}:text`, text: c.text },
  ]),
]

/** The help panel's rows (D-10); `lang` is the pack's language, the conversation's. */
export const helpRows = (project: PanelsProject, text: PanelText, lang: Lang): Row[] => {
  const h = text.help
  return [
    { kind: 'heading', key: 'help:title', text: h.title, right: h.esc },
    { kind: 'text', key: 'help:intro', text: h.intro },
    ...commandRows('help:start', h.start, h.startCommands),
    ...commandRows('help:follow', h.follow, h.followCommands),
    ...commandRows('help:deliver', h.deliver, h.deliverCommands),
    space('help:waits:before'),
    { kind: 'heading', key: 'help:waits', text: h.waits },
    { kind: 'text', key: 'help:waits:text', text: h.waitsText },
    space('help:symbols:before'),
    { kind: 'heading', key: 'help:symbols', text: h.symbols },
    ...h.symbolRows.map((s, i): Row => ({ kind: 'line', key: `help:symbol:${i}`, glyph: { char: s.glyph, color: SYMBOL_COLOR[s.glyph] ?? MOCK.dim }, text: s.text })),
    space('help:project:before'),
    { kind: 'heading', key: 'help:project', text: h.project },
    { kind: 'text', key: 'help:driver', text: h.driver(driverWord(project, text)) },
    { kind: 'text', key: 'help:delivery', text: h.delivery(deliveryWord(project, text)) },
    { kind: 'text', key: 'help:files', text: h.files(languageWord(project.language, text), languageWord(lang, text)) },
    { kind: 'text', key: 'help:jira', text: h.jira },
    { kind: 'text', key: 'help:e2e', text: project.e2e === undefined ? h.noE2e : h.e2e(project.e2e) },
  ]
}
