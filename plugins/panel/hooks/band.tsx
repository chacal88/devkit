// The band above the prompt box (coordination-panels D-11, `mock/Band.dc.html`): one line and the button that only opens the pane.
// On a change's branch the change line, from the session's change's own state and `tasks.md` (`own`, D-5; while the change panel
// shows that change, `change`); elsewhere the roadmap line with the figures of every board (D-13); before any read
// `◐ devkit`. The glyph is drawn apart from the line: green when Claude acts, the accent when the owner does.

import type { BoxProps, ButtonProps, ElementConstructor, RenderElement, TextProps } from 'claude-code'

import type { PanelsView } from '../types'
import { MOCK } from './look'
import { actingCount, archivedSum, inlineTitle, inProgressSum, totalSum, whoActs } from './model'
import { statesOf } from './roadmap-panel'
import type { Glyph } from './rows'
import type { PanelText } from './text'

/** The band's line: its glyph (none before any read: the label carries it) and its text. */
export type BandLine = { glyph?: Glyph; text: string }

const GLYPH = '◐'

/** The band's line from the last read (D-11). */
export const bandLine = (v: PanelsView, text: PanelText): BandLine => {
  if (v.kind !== 'report' || v.refreshedAt === undefined) return { text: text.band.line }
  // the session's change: the change panel's reads while it shows that change, else its own reads behind another panel (D-5)
  const own = v.change?.isSession === true ? v.change : v.own
  if (own !== undefined) {
    const state = own.state?.value
    // the session's change with no state read: its glyph and id alone
    if (state === undefined) return { glyph: { char: GLYPH, color: MOCK.pending }, text: own.id }
    const who = whoActs(state) ?? 'claude'
    const phases = own.phases
    // without the phases (a failed or rootless read) or with no phase in the state, the bracket is left out
    const part = phases !== undefined && state.phase !== null ? { phase: state.phase, phases: phases.phases.length, done: phases.done, total: phases.total } : undefined
    const stage = inlineTitle(state.stageTitle ?? state.reason.text)
    return { glyph: { char: GLYPH, color: who === 'owner' ? MOCK.accent : MOCK.done }, text: text.band.change(own.id, stage, part, who) }
  }
  const board = v.boards?.value
  if (board === undefined) return { text: text.band.line }
  const waiting = actingCount(board, statesOf(v))
  return {
    glyph: { char: GLYPH, color: waiting > 0 ? MOCK.accent : MOCK.done },
    text: text.band.roadmap(inProgressSum(board), waiting, archivedSum(board), totalSum(board)),
  }
}

/** The elements the band draws with. */
export type BandElements = { Box: ElementConstructor<BoxProps>; Text: ElementConstructor<TextProps>; Button: ElementConstructor<ButtonProps> }

/** The band: its glyph, its line and the one button, whose press only opens the pane. */
export const renderBand = ({ Box, Text, Button }: BandElements, line: BandLine, label: string, onOpen: () => void): RenderElement => (
  <Box key="row:band" flexDirection="row" alignItems="center" columnGap={1} width="100%" minWidth={0}>
    {line.glyph !== undefined && <Text color={line.glyph.color}>{line.glyph.char}</Text>}
    <Box flexGrow={1} flexShrink={1} minWidth={0}>
      <Text dimColor wrap="truncate-end">
        {line.text}
      </Text>
    </Box>
    <Button key="band:open" plain dimColor label={label} onPress={onOpen} />
  </Box>
)
