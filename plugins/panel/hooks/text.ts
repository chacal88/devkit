// Every label the new pane draws, in pt-BR and en (coordination-panels D-13): one type, two tables. Phase 1 holds the skeleton's
// labels; the five screens add theirs (task 2.3). Pure.

import type { Lang } from './i18n'

/** The labels of the pane, one table per language. */
export type PanelText = {
  /** The pane's title and its Refresh button. */
  title: string
  refresh: string
  /** The one line outside a devkit project, and in one with no devkit-openspec scripts. */
  notDevkit: string
  noScripts: string
  /** The skeleton (task 1.6): one line per board, the line of a project with no roadmap, the number of states read. */
  board: (name: string, archived: number, total: number) => string
  noRoadmap: string
  states: (n: number) => string
  /** A read that failed (its error line), passed its time limit, is newer than the panel, or found no board; a state read names its change. */
  failed: { board: (line: string) => string; state: (id: string, line: string) => string }
  timeout: { board: (seconds: number) => string; state: (id: string, seconds: number) => string }
  newer: string
  noBoard: string
  /** The footer: the pane's own clock in whole minutes. */
  footer: { updated: (agoMinutes: number, nextMinutes: number) => string; reading: string; paused: (minutes: number) => string; notRead: string }
  /** The band above the prompt box and its one button. */
  band: { line: string; open: string }
  /** What `/devkit-panel` answers. */
  command: { opened: string; closed: string; waiting: string }
}

export const PT_BR: PanelText = {
  title: 'devkit',
  refresh: '↻ Atualizar',
  notDevkit: 'Não é um projeto OpenSpec devkit.',
  noScripts: 'Sem devkit-openspec: instale devkit-openspec@devkit --scope project.',
  board: (name, archived, total) => `${name} · ${archived} de ${total}`,
  noRoadmap: 'Este projeto não tem roadmap',
  states: n => `Estados lidos: ${n}`,
  failed: { board: line => `Não foi possível ler o roadmap: ${line}`, state: (id, line) => `Não foi possível ler o estado de ${id}: ${line}` },
  timeout: { board: s => `A leitura do roadmap passou do limite de ${s} s`, state: (id, s) => `A leitura do estado de ${id} passou do limite de ${s} s` },
  newer: 'O devkit-openspec é mais novo que este painel.',
  noBoard: 'Este devkit-openspec não tem o quadro: atualize-o.',
  footer: {
    updated: (ago, next) => `Atualizado ${ago < 1 ? 'agora' : `há ${ago} min`} · próxima em ${next < 1 ? 'agora' : `${next} min`}`,
    reading: 'Atualizando…',
    paused: m => `Leituras pausadas: o GitHub limitou as chamadas. Voltam em ${m} min.`,
    notRead: 'Nada lido ainda.',
  },
  band: { line: '◐ devkit', open: 'Abrir painel' },
  command: { opened: 'painel devkit aberto', closed: 'painel devkit fechado', waiting: 'painel devkit aguardando espaço' },
}

export const EN: PanelText = {
  title: 'devkit',
  refresh: '↻ Refresh',
  notDevkit: 'Not an OpenSpec devkit project.',
  noScripts: 'No devkit-openspec: install devkit-openspec@devkit --scope project.',
  board: (name, archived, total) => `${name} · ${archived} of ${total}`,
  noRoadmap: 'This project has no roadmap',
  states: n => `States read: ${n}`,
  failed: { board: line => `Could not read the roadmap: ${line}`, state: (id, line) => `Could not read the state of ${id}: ${line}` },
  timeout: { board: s => `The read of the roadmap passed its ${s} s limit`, state: (id, s) => `The read of the state of ${id} passed its ${s} s limit` },
  newer: 'devkit-openspec is newer than this panel.',
  noBoard: 'This devkit-openspec has no board: update it.',
  footer: {
    updated: (ago, next) => `Updated ${ago < 1 ? 'now' : `${ago} min ago`} · next in ${next < 1 ? 'now' : `${next} min`}`,
    reading: 'Updating…',
    paused: m => `Reads paused: GitHub limited the calls. Back in ${m} min.`,
    notRead: 'Nothing read yet.',
  },
  band: { line: '◐ devkit', open: 'Open panel' },
  command: { opened: 'devkit panel opened', closed: 'devkit panel closed', waiting: 'devkit panel waiting for room' },
}

/** The labels of the pack's language. */
export const panelText = (lang: Lang): PanelText => (lang === 'en' ? EN : PT_BR)
