<!-- devkit-stage requirements result=passed attempt=2 commit=04750d072a507a8460c57aa4d108b4f0e8641ed9 -->
# Requirements

## Request

> rewrite-citations-wrapped-adr (after: coordination-cleanup) — found by coordination-cleanup (2026-12-06): `rewriteCitations` in `plugins/openspec/hooks/release-merge.mjs` rewrites a citation of the form ADR, a space and a bracketed slug only when the word ADR and the bracketed slug are on one line, so a citation that wraps after `ADR` stays unnumbered (ADR 0009 and ADR 0042 needed a second commit on PR 271); rewrite the wrapped form too, with a test for each form.

## Assumptions

<!-- No owner question was asked: the owner types nothing in this session. Each item is the triage's answer with its source, or the conductor's reading, which the coordinator sees in the plan summary. -->

Classification: domain=process type=bug flags=[] (the coordinator keeps the short script: no signature, citation form or file format changes)

- The function is `plugins/openspec/hooks/deliver-check.mjs#rewriteCitations`; `plugins/openspec/hooks/release-merge.mjs` re-exports it.
- A wrapped citation is `ADR`, optional spaces or tabs, one line break (`\n` or `\r\n`), optional spaces or tabs, an optional one-line comment or quote prefix (`//`, `#`, `*`, `>`) with its spaces, then `[<slug>]`. A blank line between the two is not a citation.
- The numbering keeps the break, the indentation and the prefix as written, so the line count does not change.
- The sibling change `train-citation-scan-added-lines` lands first; this change then widens the pattern inside `citationsOf`, on top of it.

### Answered by triage

1. [end effect] Is a wrapped numbered citation read back to the slug form? → Yes: the rewritten citations are release edits, read with the numbers masked back, and the step's tokens go back to their unnumbered form (source: `docs/adr/0040-round-29-link-and-criteria-fixes.md:55`)
2. [end effect] Do the other readers of the unnumbered form see the wrapped form too? → Yes: the files that hold citations are read for a change's citations, for one still standing, and by the rewrite, give-back and release edit (source: `openspec/specs/change-delivery/spec.md:1008`)
3. [edges] Does the numbering keep the line count? → Yes: the train's check refuses an added or removed line (source: `plugins/openspec/hooks/deliver-check.mjs:2741`)
4. [project rules] Does a record or spec fix a one-line form? → No: the form is `ADR [<slug>]` and nothing limits it to one line (source: `openspec/specs/change-delivery/spec.md:975`)

## Acceptance criteria

- AC-1 `rewrite-wrapped-forms` — `rewriteCitations` turns a citation that wraps after `ADR` into `ADR` and the number, with the break, indentation and prefix unchanged, for each form: plain newline, newline with indentation, `\r\n`, and each of the prefixes `//`, `#`, `*`, `>`; a blank line between `ADR` and `[<slug>]` leaves the text unchanged. `ADR` glued to a letter or a digit on its left is left as written, on one line or wrapped, while `ADR` after any other character is numbered.
- AC-2 `numbering-opens-wrapped-only` — the delivery step numbers a file whose only citation of the slug is wrapped, both outside `openspec/changes/` and in the change's own folder, where a `- ADR:` line stays as written.
- AC-3 `wrapped-number-reads-back` — after the numbering, a wrapped numbered citation stales no evidence, passes the train's join check and is given back as `ADR [<slug>]` with its break kept.
- AC-4 `wrapped-foreign-citation` — a wrapped citation of another change's ADR whose two lines the branch adds is numbered too when the base numbered that ADR, and refused as the one-line form is when it has not landed; a wrapped citation of which the branch adds only one line is not read as the change's (a declared limit: the scan reads the lines the branch adds).
- AC-5 `wrapped-still-cited` — a numbered head that still holds a wrapped `ADR [<slug>]` reads as `still cited`.

## Out of scope

- A citation that breaks anywhere else (inside `[<slug>]`, or `ADR` itself).
- Which lines `citationsOf` reads, which the sibling change decides.
- Numbering citations already on the base.
