// The language of the panels: the pack's `language` option read as pt-BR or en. The panels' texts live in text.ts. Pure.

import type { PluginOptions } from 'claude-code'

export type Lang = 'pt-BR' | 'en'

/** `options.language` of the manifest's `userConfig`; `pt-BR` when absent or unknown. */
export const langOf = (options: PluginOptions): Lang => (options.language === 'en' ? 'en' : 'pt-BR')
