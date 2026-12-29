// The row model of the new pane (coordination-panels D-5): each screen's builder returns `Row[]`, one model drawn twice, by
// `renderRows` as the mod's elements and by `rowsText` as the plain lines of `/devkit-panel status`. On the desktop surface a Box
// takes `backgroundColor` and nothing clips, so a tint is a Box's background, a chip a Text's, and a divider is spacing: an empty Box
// of one or two rows, never a run of glyphs sized to a column count (CONTRIBUTING.md, "Testing a mod pack"). Text on a tint carries
// its own ink, so a dark theme stays readable.

import type { BoxProps, ButtonProps, CodeProps, ElementConstructor, MarkdownProps, RenderElement, TextProps } from 'claude-code'

import { MOCK } from './look'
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
  | { kind: 'pick'; name: string }
  | { kind: 'document'; file: string; from: 'change' | 'stage' }
/** A press: the element's key and its action. */
export type Press = { key: string; action: Action }

/** How a state under a press is tinted: running here or elsewhere, waiting for the owner, stuck, or any other. */
export type Tone = 'running' | 'owner' | 'stuck' | 'quiet'
/** One roadmap's choice: its label with its mark, its press, and whether it is the selected one. */
export type Choice = { label: string; press: Press; selected: boolean }

/**
 * One row of a screen. `title` the title bar with its button; `caption` a dim line; `text` a body line, in the warning ink with `warn`;
 * `heading` a left and a right text (a pill, or a press); `line` a glyph, a text, a right text and a line under it (tinted by `tone`), on a
 * tint when it is acting, its text a press or plain (no link: the pane draws no Link, D-20); `press` a button whose label starts with its
 * mark, a right text beside it and a state under it; `choices` buttons in a wrapping row, the selected one on a fill; `markdown` a
 * document's text, drawn with the Markdown element; `bar` a share done as two Boxes, with its label; `code` a command; `box` rows on a
 * tint; `space` a divider of `rows` rows; `foot` the footer. `under` indents a row under the press that unfolded it.
 */
export type Row =
  | { kind: 'title'; key: string; text: string; button?: { label: string; press: Press } }
  | { kind: 'caption'; key: string; text: string; under?: boolean }
  | { kind: 'text'; key: string; text: string; strong?: boolean; size?: 'heading'; under?: boolean; warn?: boolean }
  | { kind: 'heading'; key: string; text: string; right?: string; pill?: { text: string; who: Who }; press?: Press; dim?: boolean; time?: string }
  | { kind: 'line'; key: string; glyph?: Glyph; text: string; strong?: boolean; right?: string; sub?: string; tone?: Tone; tint?: boolean; press?: Press }
  | { kind: 'press'; key: string; label: string; press: Press; right?: string; state?: { text: string; tone: Tone }; tint?: boolean; under?: boolean }
  | { kind: 'choices'; key: string; choices: Choice[] }
  | { kind: 'markdown'; key: string; text: string }
  | { kind: 'bar'; key: string; percent: number; label: string }
  | { kind: 'code'; key: string; text: string }
  | { kind: 'box'; key: string; rows: Row[]; warn?: boolean }
  | { kind: 'space'; key: string; rows: number }
  | { kind: 'foot'; key: string; text: string }

/** The colours of a state's chip by its tone: the text ink and the fill. */
const TONE: Record<Tone, { color: string; backgroundColor: string }> = {
  running: { color: MOCK.white, backgroundColor: MOCK.done },
  owner: { color: MOCK.white, backgroundColor: MOCK.accent },
  stuck: { color: MOCK.warnInk, backgroundColor: MOCK.warnBg },
  quiet: { color: MOCK.body, backgroundColor: MOCK.chipBg },
}
/** A pill's colour by who acts: green when Claude does, the accent when the owner does (D-11). */
const WHO_COLOR: Record<Who, string> = { claude: MOCK.done, owner: MOCK.accent }

/** A row's plain lines: what is under a line, a press or its unfolded form is indented two spaces; a space is one empty line. */
const rowText = (row: Row): string[] => {
  switch (row.kind) {
    case 'title':
      return [row.button === undefined ? row.text : `${row.text} ${row.button.label}`]
    case 'caption':
    case 'text':
      return [row.under === true ? `  ${row.text}` : row.text]
    case 'foot':
      return [row.text]
    case 'press': {
      const pad = row.under === true ? '  ' : ''
      const head = `${pad}${row.label}${row.right === undefined ? '' : ` · ${row.right}`}`
      return [head, ...(row.state === undefined ? [] : [`${pad}  ${row.state.text}`])]
    }
    case 'choices':
      return [row.choices.map(c => c.label).join(' · ')]
    case 'markdown':
      return row.text.split('\n')
    case 'heading': {
      const right = row.pill?.text ?? row.right
      return [[row.text, ...(row.time === undefined ? [] : [row.time]), ...(right === undefined ? [] : [right])].join(' · ')]
    }
    case 'line': {
      const head = `${row.glyph === undefined ? '' : `${row.glyph.char} `}${row.text}${row.right === undefined ? '' : ` · ${row.right}`}`
      return [head, ...(row.sub === undefined ? [] : [`  ${row.sub}`])]
    }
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
  const indent = (under: boolean | undefined): BoxProps => (under === true ? { paddingLeft: 2 } : {})
  const rowEl = (row: Row, isOnTint: boolean): RenderElement => {
    const key = `row:${row.key}`
    switch (row.kind) {
      case 'title':
        return (
          <Box key={key} flexDirection="row" justifyContent="space-between" alignItems="center" columnGap={1} width="100%" minWidth={0}>
            <Text weight="semibold" wrap="truncate-end">
              {row.text}
            </Text>
            {row.button !== undefined && <Button key={row.button.press.key} label={row.button.label} onPress={() => row.button && onPress(row.button.press)} />}
          </Box>
        )
      case 'caption':
        return (
          <Box key={key} flexDirection="row" width="100%" minWidth={0} {...indent(row.under)}>
            <Text size="caption" wrap="wrap" {...dim(isOnTint)}>
              {row.text}
            </Text>
          </Box>
        )
      case 'text':
        return (
          <Box key={key} flexDirection="row" width="100%" minWidth={0} {...indent(row.under)}>
            <Text wrap="wrap" {...(row.warn === true ? { color: MOCK.warnInk } : ink(isOnTint))} {...(row.strong === true ? { weight: 'semibold' as const } : {})} {...(row.size !== undefined ? { size: row.size } : {})}>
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
                <Text size="caption" wrap="wrap" {...(row.tone === undefined ? dim(onTint) : TONE[row.tone])}>
                  {row.sub}
                </Text>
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
      case 'press': {
        const isTint = row.tint === true
        return (
          <Box key={`press:${row.key}`} flexDirection="column" width="100%" minWidth={0} {...indent(row.under)} {...(isTint ? { backgroundColor: MOCK.stepBg, paddingX: 1 } : {})}>
            <Box key={key} flexDirection="row" justifyContent="space-between" alignItems="center" columnGap={1} width="100%" minWidth={0}>
              <Button key={row.press.key} label={row.label} onPress={() => onPress(row.press)} />
              {row.right !== undefined && (
                <Text size="caption" {...dim(isTint)}>
                  {row.right}
                </Text>
              )}
            </Box>
            {row.state !== undefined && (
              <Box key={`${key}:state`} flexDirection="row" paddingLeft={2} width="100%" minWidth={0}>
                <Text size="caption" wrap="wrap" {...TONE[row.state.tone]}>
                  {row.state.text}
                </Text>
              </Box>
            )}
          </Box>
        )
      }
      case 'choices':
        // the selected choice on a fill (its Box), and the host's filled button, so the difference holds in both themes
        return (
          <Box key={key} flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={0} width="100%" minWidth={0}>
            {row.choices.map(c => (
              <Box key={`choice:${c.press.key}`} flexShrink={0} {...(c.selected ? { backgroundColor: MOCK.chipBg } : {})}>
                <Button key={c.press.key} label={c.label} {...(c.selected ? { variant: 'primary' as const } : {})} onPress={() => onPress(c.press)} />
              </Box>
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
          <Box key={`box:${row.key}`} flexDirection="column" backgroundColor={row.warn === true ? MOCK.warnBg : MOCK.nowBg} paddingX={1} paddingY={1} rowGap={0} width="100%" minWidth={0}>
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
