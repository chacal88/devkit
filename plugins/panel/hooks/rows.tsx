// The row model of the new pane (coordination-panels D-5): each screen's builder returns `Row[]`, one model drawn twice, by
// `renderRows` as the mod's elements and by `rowsText` as the plain lines of `/devkit-panel status`. On the desktop surface a Box
// takes `backgroundColor` and nothing clips, so a tint is a Box's background, a chip a Text's, and a divider is spacing: an empty Box
// of one or two rows, never a run of glyphs sized to a column count (CONTRIBUTING.md, "Testing a mod pack"). Text on a tint carries
// its own ink, so a dark theme stays readable.

import type { BoxProps, ButtonProps, CodeProps, ElementConstructor, MarkdownProps, RenderElement, TextProps } from 'claude-code'

import { MOCK } from './look'
import type { StageMark } from './model'
import type { Who } from './text'

/** A glyph and its colour (who acts, or a mark's state). */
export type Glyph = { char: string; color: string }
/**
 * What a press does: a read, unfolding a list, opening the help panel, the stage detail or a document of the change shown in the
 * second pane (D-20: `file` under the change's folder, `from` the screen it was pressed on), closing it, showing the roadmap panel, or
 * showing the change panel of the change `id` (D-6). Nothing else is pressable (the pane is read-only).
 */
export type Action =
  | { kind: 'refresh' }
  | { kind: 'unfold'; key: string }
  | { kind: 'help' }
  | { kind: 'stage' }
  | { kind: 'close' }
  | { kind: 'roadmap' }
  | { kind: 'change'; id: string }
  | { kind: 'document'; file: string; from: 'change' | 'stage' }
/** A press: the element's key and its action. */
export type Press = { key: string; action: Action }

/**
 * One row of a screen. `title` the title bar with its button; `caption` a dim line; `text` a body line; `heading` a left and a right
 * text (a pill, or a press); `line` a glyph, a text, a right text, a line under it and the stage marks, on a tint when it is acting,
 * its text a press or plain (no link: the pane draws no Link, D-20), and, under a card of this clone, its `machine` row: the machine's
 * name and, with `open`, a plain button that shows that change's panel; `markdown` a document's text, drawn with the Markdown element;
 * `wagons` chips in a wrapping row; `bar` a share done as two Boxes, with its label; `code` a command; `box` rows on the Now box's
 * tint; `space` a divider of `rows` rows; `foot` the footer.
 */
export type Row =
  | { kind: 'title'; key: string; text: string; button?: { label: string; press: Press } }
  | { kind: 'caption'; key: string; text: string }
  | { kind: 'text'; key: string; text: string; strong?: boolean; size?: 'heading' }
  | { kind: 'heading'; key: string; text: string; right?: string; pill?: { text: string; who: Who }; press?: Press; dim?: boolean; time?: string }
  | {
      kind: 'line'
      key: string
      glyph?: Glyph
      text: string
      strong?: boolean
      right?: string
      sub?: string
      time?: { text: string; who: Who }
      marks?: StageMark[]
      tint?: boolean
      press?: Press
      machine?: { text: string; open?: { label: string; press: Press } }
    }
  | { kind: 'markdown'; key: string; text: string }
  | { kind: 'wagons'; key: string; chips: string[] }
  | { kind: 'bar'; key: string; percent: number; label: string }
  | { kind: 'code'; key: string; text: string }
  | { kind: 'box'; key: string; rows: Row[] }
  | { kind: 'space'; key: string; rows: number }
  | { kind: 'foot'; key: string; text: string }

/** The glyph of each stage mark (D-7 #12). */
const MARK_GLYPH: Record<StageMark, string> = { done: '✓', now: '●', todo: '○' }
/** The colour of each stage mark: the mock's green, the accent and the pending grey. */
const MARK_COLOR: Record<StageMark, string> = { done: MOCK.done, now: MOCK.accent, todo: MOCK.pending }
/** A pill's colour by who acts: green when Claude does, the accent when the owner does (D-11). */
const WHO_COLOR: Record<Who, string> = { claude: MOCK.done, owner: MOCK.accent }

/** The marks as runs of equal marks, in order: one Text each when drawn. */
const runsOf = (marks: readonly StageMark[]): { mark: StageMark; n: number }[] => {
  const runs: { mark: StageMark; n: number }[] = []
  for (const mark of marks) {
    const last = runs[runs.length - 1]
    if (last !== undefined && last.mark === mark) last.n++
    else runs.push({ mark, n: 1 })
  }
  return runs
}
const marksText = (marks: readonly StageMark[]): string => marks.map(m => MARK_GLYPH[m]).join('')

/** A row's plain lines: a line's text under it and its marks are indented two spaces; a space is one empty line. */
const rowText = (row: Row): string[] => {
  switch (row.kind) {
    case 'title':
      return [row.button === undefined ? row.text : `${row.text} ${row.button.label}`]
    case 'caption':
    case 'text':
    case 'foot':
      return [row.text]
    case 'markdown':
      return row.text.split('\n')
    case 'heading': {
      const right = row.pill?.text ?? row.right
      return [[row.text, ...(row.time === undefined ? [] : [row.time]), ...(right === undefined ? [] : [right])].join(' · ')]
    }
    case 'line': {
      const head = `${row.glyph === undefined ? '' : `${row.glyph.char} `}${row.text}${row.right === undefined ? '' : ` · ${row.right}`}`
      return [head, ...(row.sub === undefined ? [] : [`  ${row.sub}${row.time === undefined ? '' : ` · ${row.time.text}`}`]), ...(row.marks === undefined || row.marks.length === 0 ? [] : [`  ${marksText(row.marks)}`]), ...(row.machine === undefined ? [] : [`  ${row.machine.text}${row.machine.open === undefined ? '' : ` · ${row.machine.open.label}`}`])]
    }
    case 'wagons':
      return [row.chips.join(' · ')]
    case 'bar':
      return [row.label]
    case 'code':
      return [row.text]
    case 'box':
      return row.rows.flatMap(rowText)
    case 'space':
      return ['']
  }
}

/** The plain lines of a screen (`/devkit-panel status`). */
export const rowsText = (rows: readonly Row[]): string[] => rows.flatMap(rowText)

/** The elements `renderRows` draws with. */
export type RowElements = {
  Box: ElementConstructor<BoxProps>
  Text: ElementConstructor<TextProps>
  Button: ElementConstructor<ButtonProps>
  Code: ElementConstructor<CodeProps>
  Markdown: ElementConstructor<MarkdownProps>
}

/** A screen's rows as the mod's elements; a press calls `onPress` with the row's press. */
export const renderRows = ({ Box, Text, Button, Code, Markdown }: RowElements, rows: readonly Row[], onPress: (press: Press) => void): RenderElement => {
  /** A dim text: the theme's dim off a tint, the mock's ink on one. */
  const dim = (isOnTint: boolean): TextProps => (isOnTint ? { color: MOCK.dim } : { dimColor: true })
  const ink = (isOnTint: boolean): TextProps => (isOnTint ? { color: MOCK.ink } : {})
  const rowEl = (row: Row, isOnTint: boolean): RenderElement => {
    const key = `row:${row.key}`
    switch (row.kind) {
      case 'title':
        return (
          <Box key={key} flexDirection="row" justifyContent="space-between" alignItems="center" columnGap={1} width="100%" minWidth={0}>
            <Text weight="semibold" wrap="truncate-end">
              {row.text}
            </Text>
            {row.button !== undefined && <Button key={row.button.press.key} plain dimColor label={row.button.label} onPress={() => row.button && onPress(row.button.press)} />}
          </Box>
        )
      case 'caption':
        return (
          <Box key={key} flexDirection="row" width="100%" minWidth={0}>
            <Text size="caption" wrap="wrap" {...dim(isOnTint)}>
              {row.text}
            </Text>
          </Box>
        )
      case 'text':
        return (
          <Box key={key} flexDirection="row" width="100%" minWidth={0}>
            <Text wrap="wrap" {...ink(isOnTint)} {...(row.strong === true ? { weight: 'semibold' as const } : {})} {...(row.size !== undefined ? { size: row.size } : {})}>
              {row.text}
            </Text>
          </Box>
        )
      case 'heading': {
        const press = row.press
        return (
          <Box key={key} flexDirection="row" justifyContent="space-between" alignItems="center" columnGap={1} width="100%" minWidth={0}>
            {press !== undefined ? (
              <Button key={press.key} plain dimColor={row.dim === true} label={row.text} onPress={() => onPress(press)} />
            ) : (
              <Text wrap="truncate-end" {...(row.dim === true ? dim(isOnTint) : { weight: 'semibold' as const, ...ink(isOnTint) })}>
                {row.text}
              </Text>
            )}
            {row.pill !== undefined ? (
              row.time !== undefined ? (
                <Box flexDirection="row" alignItems="center" columnGap={1}>
                  <Text size="caption" {...dim(isOnTint)}>
                    {row.time}
                  </Text>
                  <Text size="caption" backgroundColor={WHO_COLOR[row.pill.who]} color={MOCK.white}>
                    {` ${row.pill.text} `}
                  </Text>
                </Box>
              ) : (
                <Text size="caption" backgroundColor={WHO_COLOR[row.pill.who]} color={MOCK.white}>
                  {` ${row.pill.text} `}
                </Text>
              )
            ) : (
              row.right !== undefined && (
                <Text size="caption" {...dim(isOnTint)}>
                  {row.right}
                </Text>
              )
            )}
          </Box>
        )
      }
      case 'line': {
        const isTint = row.tint === true
        const onTint = isOnTint || isTint
        const press = row.press
        const open = row.machine?.open
        // the line's text: a press (a change, the stage detail, a document) or plain text
        const label =
          press !== undefined ? (
            <Button key={press.key} plain label={row.text} onPress={() => onPress(press)} />
          ) : (
            <Text wrap="truncate-end" {...ink(onTint)} {...(row.strong === true ? { weight: 'semibold' as const } : {})}>
              {row.text}
            </Text>
          )
        return (
          <Box key={`line:${row.key}`} flexDirection="column" width="100%" minWidth={0} {...(isTint ? { backgroundColor: MOCK.stepBg, paddingX: 1 } : {})}>
            <Box key={key} flexDirection="row" justifyContent="space-between" alignItems="center" columnGap={1} width="100%" minWidth={0}>
              <Box flexDirection="row" columnGap={1} flexShrink={1} minWidth={0}>
                {row.glyph !== undefined && <Text color={row.glyph.color}>{row.glyph.char}</Text>}
                {label}
              </Box>
              {row.right !== undefined && (
                <Text size="caption" {...dim(onTint)}>
                  {row.right}
                </Text>
              )}
            </Box>
            {row.sub !== undefined && (
              <Box key={`${key}:sub`} flexDirection="row" paddingLeft={2} width="100%" minWidth={0}>
                <Text size="caption" wrap="wrap" {...dim(onTint)}>
                  {row.sub}
                </Text>
                {row.time !== undefined && (
                  <Text size="caption" color={row.time.who === 'owner' ? MOCK.accent : MOCK.body}>
                    {` · ${row.time.text}`}
                  </Text>
                )}
              </Box>
            )}
            {row.marks !== undefined && row.marks.length > 0 && (
              <Box key={`${key}:dots`} flexDirection="row" paddingLeft={2} width="100%" minWidth={0}>
                {runsOf(row.marks).map((run, i) => (
                  <Text key={`dots:${i}`} size="caption" color={MARK_COLOR[run.mark]}>
                    {MARK_GLYPH[run.mark].repeat(run.n)}
                  </Text>
                ))}
              </Box>
            )}
            {row.machine !== undefined && (
              <Box key={`${key}:machine`} flexDirection="row" columnGap={1} paddingLeft={2} width="100%" minWidth={0}>
                <Text size="caption" wrap="wrap" {...dim(onTint)}>
                  {row.machine.text}
                </Text>
                {open !== undefined && <Button key={open.press.key} plain label={open.label} onPress={() => onPress(open.press)} />}
              </Box>
            )}
          </Box>
        )
      }
      case 'markdown':
        return (
          <Box key={key} flexDirection="column" width="100%" minWidth={0}>
            <Markdown text={row.text} />
          </Box>
        )
      case 'wagons':
        return (
          <Box key={key} flexDirection="row" flexWrap="wrap" columnGap={1} width="100%" minWidth={0}>
            {row.chips.map((chip, i) => (
              <Text key={`chip:${i}`} size="caption" backgroundColor={MOCK.chipBg} color={MOCK.body}>
                {` ${chip} `}
              </Text>
            ))}
          </Box>
        )
      case 'bar':
        // no glyph run: a filled Box as wide as the share done, then a Box that takes the rest, in a row that never wraps
        return (
          <Box key={key} flexDirection="row" flexWrap="nowrap" width="100%" height={1} overflow="hidden" flexShrink={0}>
            <Box width={`${row.percent}%`} height={1} flexShrink={0} backgroundColor={MOCK.done} />
            <Box flexGrow={1} height={1} backgroundColor={MOCK.rule} />
          </Box>
        )
      case 'code':
        return (
          <Box key={key} flexDirection="row" width="100%" minWidth={0}>
            <Code source={row.text} />
          </Box>
        )
      case 'box':
        return (
          <Box key={`box:${row.key}`} flexDirection="column" backgroundColor={MOCK.nowBg} paddingX={1} paddingY={1} rowGap={0} width="100%" minWidth={0}>
            {row.rows.map(r => rowEl(r, true))}
          </Box>
        )
      case 'space':
        return <Box key={`space:${row.key}`} height={row.rows} width="100%" />
      case 'foot':
        return (
          <Box key={key} flexDirection="row" width="100%" minWidth={0}>
            <Text size="caption" dimColor>
              {row.text}
            </Text>
          </Box>
        )
    }
  }
  return (
    <Box flexDirection="column" width="100%" minWidth={0} paddingX={1} rowGap={0}>
      {rows.map(r => rowEl(r, false))}
    </Box>
  )
}
