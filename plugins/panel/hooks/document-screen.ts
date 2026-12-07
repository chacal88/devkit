// The document screen (coordination-panels D-20), drawn in the second pane: one document of the change shown, opened by a press on
// its name (the change panel's Documents, the stage detail's file). Its back link with the Esc hint, its label, its text drawn with the
// Markdown element as cut at the press (its first 400 lines and at most `BODY_CHARS` characters) with the line saying where it goes
// on, or the one line of a file that cannot be read, and its path as text in the footer. No link is drawn. Pure.

import type { PanelsDetail, PanelsView } from '../types'
import { docLabel, titleParts } from './change-panel'
import type { Row } from './rows'
import type { PanelText } from './text'

/** The lines of a document drawn at most (D-20 #3). */
export const BODY_LINES = 400
/**
 * The characters of a document's body drawn at most: below the host's 100,000 characters of one drawing (the Markdown element's
 * note), leaving room for the back link, the title, the cut line and the footer.
 */
export const BODY_CHARS = 90_000

/** The control characters the Markdown element refuses: every one but tab and newline (a carriage return included). */
const CONTROL_RE = /[\u0000-\u0008\u000b-\u001f\u007f]/g

/** A document's body as drawn (D-20 #3): its control characters dropped, a final newline ending its last line, cut at 400 lines and at `BODY_CHARS`. */
export const documentBody = (raw: string): { text: string; isCut: boolean } => {
  const clean = raw.replace(CONTROL_RE, '')
  const whole = clean.endsWith('\n') ? clean.slice(0, -1) : clean
  const lines = whole.split('\n')
  const byLines = lines.length > BODY_LINES ? lines.slice(0, BODY_LINES).join('\n') : whole
  const text = byLines.length > BODY_CHARS ? byLines.slice(0, BODY_CHARS) : byLines
  return { text, isCut: text.length < whole.length }
}

/** A document's label (D-20 #2): the change panel's name of its stage, else that stage's title, else the file's name. */
export const documentLabel = (v: PanelsView, file: string, text: PanelText): string => {
  const stage = v.change?.state?.value.stageResults?.find(s => s.file === file)
  if (stage === undefined) return file
  return docLabel(stage.id, text) ?? titleParts(stage.title).title
}

type DocumentSubject = Extract<PanelsDetail, { kind: 'document' }>

/** The document screen's rows (D-20): its back link (to the stage detail when opened there, else closing the pane), label, body and path. */
export const documentRows = (v: PanelsView, subject: DocumentSubject, text: PanelText): Row[] => {
  const id = v.change?.id ?? ''
  const back: Row = {
    kind: 'heading',
    key: 'document:back',
    text: text.stage.back(id),
    right: text.stage.esc,
    dim: true,
    press: { key: 'document:back', action: subject.from === 'stage' ? { kind: 'stage' } : { kind: 'close' } },
  }
  const rows: Row[] = [back, { kind: 'text', key: 'document:title', text: documentLabel(v, subject.file, text), strong: true, size: 'heading' }]
  if (subject.text === undefined || subject.error === true) rows.push({ kind: 'text', key: 'document:unreadable', text: text.document.unreadable(subject.path) })
  else {
    rows.push({ kind: 'markdown', key: 'document:body', text: subject.text })
    if (subject.isCut === true) rows.push({ kind: 'caption', key: 'document:cut', text: text.document.cut(subject.path) })
  }
  return [...rows, { kind: 'space', key: 'document:footer:before', rows: 1 }, { kind: 'foot', key: 'document:footer', text: subject.path }]
}
