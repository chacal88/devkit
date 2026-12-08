// The fence cases of `phases.test.tsx` (panel-fence-reader D-2): one row per rule of the CommonMark fence reading that `deliver-check.mjs`
// (`fenceBlocks`, `parseTasks`) applies to a `tasks.md`. `blocks` are the fenced blocks (0-based line indexes, `close` null for a fence
// that never closes); `done`, `total` and `open` are the counts and the open task ids of the lines outside every block. Imports nothing
// and uses only syntax Node erases, so `node` can load it to compare the rows with the checker.

export type FenceCase = {
  name: string
  text: string
  blocks: { open: number; close: number | null }[]
  done: number
  total: number
  open: string[]
}

const B = '```'
const T = '~~~'
const lines = (...rows: string[]): string => rows.join('\n') + '\n'

export const FENCE_CASES: FenceCase[] = [
  {
    name: 'F1-0 an opening of 0 spaces opens',
    text: lines('- [x] 1.1 a', '' + B, '- [ ] 1.2 q'),
    blocks: [{ open: 1, close: null }],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F1-1 an opening of 1 spaces opens',
    text: lines('- [x] 1.1 a', ' ' + B, '- [ ] 1.2 q'),
    blocks: [{ open: 1, close: null }],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F1-2 an opening of 2 spaces opens',
    text: lines('- [x] 1.1 a', '  ' + B, '- [ ] 1.2 q'),
    blocks: [{ open: 1, close: null }],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F1-3 an opening of 3 spaces opens',
    text: lines('- [x] 1.1 a', '   ' + B, '- [ ] 1.2 q'),
    blocks: [{ open: 1, close: null }],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F2 an opening of 4 spaces opens nothing',
    text: lines('    ' + B, '- [ ] 1.1 q', '    ' + B, '- [x] 1.2 a'),
    blocks: [],
    done: 1,
    total: 2,
    open: ['1.1'],
  },
  {
    name: 'F3 a tab before the run opens nothing',
    text: lines('\t' + B, '- [ ] 1.1 q', '\t' + B, '- [x] 1.2 a'),
    blocks: [],
    done: 1,
    total: 2,
    open: ['1.1'],
  },
  {
    name: 'F4 a tilde run opens',
    text: lines('- [x] 1.1 a', T, '- [ ] 1.2 q'),
    blocks: [{ open: 1, close: null }],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F5 a run of two opens nothing',
    text: lines('``', '- [ ] 1.1 q', B, '- [ ] 1.2 r'),
    blocks: [{ open: 2, close: null }],
    done: 0,
    total: 1,
    open: ['1.1'],
  },
  {
    name: 'F6 a backtick opening whose info string holds a backtick opens nothing',
    text: lines(B + 'a`b', '- [ ] 1.1 q', B, '- [x] 1.2 a'),
    blocks: [{ open: 2, close: null }],
    done: 0,
    total: 1,
    open: ['1.1'],
  },
  {
    name: 'F7 a tilde opening with a backtick in its info string opens',
    text: lines('- [x] 1.1 a', T + ' a`b', '- [ ] 1.2 q'),
    blocks: [{ open: 1, close: null }],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F8 a longer run of the same character closes',
    text: lines(B, '- [ ] 1.1 q', '````', '- [x] 1.2 a', B, '- [ ] 1.3 r'),
    blocks: [
      { open: 0, close: 2 },
      { open: 4, close: null },
    ],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F9 a shorter run does not close',
    text: lines('````', '- [ ] 1.1 q', B, '- [ ] 1.2 r'),
    blocks: [{ open: 0, close: null }],
    done: 0,
    total: 0,
    open: [],
  },
  {
    name: 'F10a a tilde run does not close a backtick fence',
    text: lines(B, '- [ ] 1.1 q', T, '- [ ] 1.2 r'),
    blocks: [{ open: 0, close: null }],
    done: 0,
    total: 0,
    open: [],
  },
  {
    name: 'F10b a backtick run does not close a tilde fence',
    text: lines(T, '- [ ] 1.1 q', B, '- [ ] 1.2 r'),
    blocks: [{ open: 0, close: null }],
    done: 0,
    total: 0,
    open: [],
  },
  {
    name: 'F11 a closing line with text after the run closes nothing',
    text: lines(B, '- [ ] 1.1 q', B + ' x', '- [ ] 1.2 r'),
    blocks: [{ open: 0, close: null }],
    done: 0,
    total: 0,
    open: [],
  },
  {
    name: 'F12 spaces and tabs after the closing run still close',
    text: lines(B, '- [ ] 1.1 q', B + ' \t', '- [x] 1.2 a', B, '- [ ] 1.3 r'),
    blocks: [
      { open: 0, close: 2 },
      { open: 4, close: null },
    ],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F13a a closing line of 3 spaces closes',
    text: lines(B, '- [ ] 1.1 q', '   ' + B, '- [x] 1.2 a', B, '- [ ] 1.3 r'),
    blocks: [
      { open: 0, close: 2 },
      { open: 4, close: null },
    ],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F13b a closing line of 4 spaces closes nothing',
    text: lines(B, '- [ ] 1.1 q', '    ' + B, '- [ ] 1.2 r'),
    blocks: [{ open: 0, close: null }],
    done: 0,
    total: 0,
    open: [],
  },
  {
    name: 'F14 a fence that never closes runs to the end, a heading included',
    text: lines('## 1. One', '- [x] 1.1 a', B, '- [ ] 1.2 after', '## 2. Two', '- [ ] 2.1 c'),
    blocks: [{ open: 2, close: null }],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F15 CRLF lines read as LF lines',
    text: lines(B, '- [ ] 1.1 q', B, '- [x] 1.2 a', B, '- [ ] 1.3 r').replace(/\n/g, '\r\n'),
    blocks: [
      { open: 0, close: 2 },
      { open: 4, close: null },
    ],
    done: 1,
    total: 1,
    open: [],
  },
  {
    name: 'F16 the fence lines themselves are inside their block',
    text: lines('- [x] 1.1 a', B, '- [ ] 1.2 q', B, '- [x] 1.3 b', T, '- [ ] 1.4 r'),
    blocks: [
      { open: 1, close: 3 },
      { open: 5, close: null },
    ],
    done: 2,
    total: 2,
    open: [],
  },
  {
    name: 'F17 a run that mixes the two characters opens nothing',
    text: lines('- [x] 1.1 a', '``' + '~', '- [ ] 1.2 q'),
    blocks: [],
    done: 1,
    total: 2,
    open: ['1.2'],
  },
]
