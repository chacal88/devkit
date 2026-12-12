<!-- devkit-stage proposal result=passed attempt=2 commit=04750d072a507a8460c57aa4d108b4f0e8641ed9 -->
# Proposal

Change: `rewrite-citations-wrapped-adr` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`; found by coordination-cleanup, commit `6f8533a4` on PR 271). Plan base: `321c1503` on `main` (`5728575d`).
Depends on the sibling `train-citation-scan-added-lines`, which lands first (task 1.1).

## Why

The readers of an unnumbered ADR citation match the word `ADR`, one space and the bracketed slug on one
line. A citation that wraps after `ADR` (the word ends one line, the bracketed slug starts the next) is
never numbered: `rewriteCitations` splits on the one-line text, and the two `git grep -F` lists of
`release-merge.mjs` never open a file whose only citation is wrapped. Commit `6f8533a4` numbered three such
citations by hand (in ADR 0009, ADR 0042 and a design of coordination-cleanup). The scan of a change's
citations, the "still cited" check, the number mask and the train's line rule miss the same form.

## What Changes

One shared definition of the separator after `ADR` serves the rewrite, the number mask and the scan: one
space, or a line break (`\n` or `\r\n`) with optional spaces or tabs on both sides and at most one prefix
`//`, `#`, `*` or `>` with its spaces after the break. A blank line (empty or spaces only) between the two
parts is no separator. `ADR` is a whole token on its left, as `adrNumberRe` already reads it. The number
takes the bracketed slug's place and the separator is kept, so no line is added or removed.

The functions touched, by file (the coordinator orders this change after the sibling by this list):

- `plugins/openspec/hooks/deliver-check.mjs`:
  - `ADR_WORD` (new, unexported constant): the token `ADR` with its left boundary and the separator as group 1;
  - `adrNumberRe`: built on `ADR_WORD`, so it matches a wrapped number too (group 1 the separator);
  - `adrCitationRe` (new, exported): the slug form on `ADR_WORD`, one slug or any slug (group 2);
  - `rewriteCitations`: replaces through `adrCitationRe`, keeping the separator; the file form is unchanged;
  - `maskNumbers`: gives the number back as the slug form with the separator kept;
  - `sharedNumberMatch`: keeps the separator beside its placeholder;
  - `citationLinesNumbered`: judges each changed line rewritten together with the line before it;
  - `citedAt`: lists the files holding the bracketed slug, then tests their text with `adrCitationRe`;
  - `addedLinesOf` (the sibling's helper): an empty line at each hunk header, so no citation is read across two hunks;
  - `citationsOf`: its match through `adrCitationRe` (any slug); the lines it reads are the sibling's;
  - `releaseStateAt` (review round 1): the note's changelog title and body handed to `citationsOf` are joined
    with a blank line, as `release.md` holds them, so a title ending in the word `ADR` and a body starting with a
    bracketed slug are no wrapped citation (a false citation the wrapped reading would otherwise add).
- `plugins/openspec/hooks/release-merge.mjs`:
  - `givenBackBySpan`: the number form's give-back keeps the separator;
  - `numberRelease`: the two `git grep -F` lists search the bracketed slug alone (a superset; a file the
    rewrite leaves equal is skipped as today), and the own-folder rewrite runs on the whole text, then puts
    back every line that `ADR_LINES` matches in the text before.
- `plugins/openspec/hooks/unnumbered-adr-citations.test.mjs` (review round 1), `slugOnlyCitations`: a citing
  document is found through `adrCitationRe(slug)` (unchanged, imported) instead of the one-line text, so a test
  pinning the slug form of a document whose only citation is wrapped is listed too.
- Tests: 15 new tests (T1 to T14, T7 in two cases) in round 0, and 7 more in review round 1 (T15 to T20 and U1),
  in three existing files, and one changed test (P, the pin of the one builder, which counts the shared prefix
  too); no new test file, so `scripts/test-map.json` is not edited (`tasks.md`, H-2 and H-7).
- Spec delta: `change-delivery` gains one requirement (ADDED); the sibling's MODIFIED requirement is not
  touched.

A consequence of the one definition: a one-line citation glued to a letter or a digit on its left (`x`
before `ADR`) is no longer rewritten, scanned or counted as still cited, the boundary the number mask
already applies; the rewrite and the mask agree there for the first time.

A declared limit (review round 1, not fixed here): the scan of a change's citations reads the lines the
branch adds (the sibling's rule), so a wrapped citation of another change's ADR of which the branch adds only
one line (the other is on the base) is neither refused while its ADR has not landed nor numbered once it has.
A wrapped citation of the change's own ADR is numbered either way, since the rewrite reads whole files. Reading
the neighbouring line would be a new reading rule; the spec delta and `release.md` state the limit and test
T20 pins it.

Non-goals (requirements.md, Out of scope): a break inside the brackets or inside `ADR`; which lines
`citationsOf` reads (and so the limit above); numbering citations already on the base (`CHANGELOG.md` holds one wrapped unnumbered
citation of the ADR of push-after-refused-commit, left as it is); `scripts/check.py`, which reads record
titles, not citations; any doc (no document says a citation is on one line).

## Acceptance criteria

- AC-1 `rewrite-wrapped-forms` — `rewriteCitations` turns a citation that wraps after `ADR` into `ADR` and the number, with the break, indentation and prefix unchanged, for each form: plain newline, newline with indentation, `\r\n`, and each of the prefixes `//`, `#`, `*`, `>`; a blank line between `ADR` and `[<slug>]` leaves the text unchanged. `ADR` glued to a letter or a digit on its left is left as written, on one line or wrapped, while `ADR` after any other character is numbered.
- AC-2 `numbering-opens-wrapped-only` — the delivery step numbers a file whose only citation of the slug is wrapped, both outside `openspec/changes/` and in the change's own folder, where a `- ADR:` line stays as written.
- AC-3 `wrapped-number-reads-back` — after the numbering, a wrapped numbered citation stales no evidence, passes the train's join check and is given back as `ADR [<slug>]` with its break kept.
- AC-4 `wrapped-foreign-citation` — a wrapped citation of another change's ADR whose two lines the branch adds is numbered too when the base numbered that ADR, and refused as the one-line form is when it has not landed; a wrapped citation of which the branch adds only one line is not read as the change's (a declared limit: the scan reads the lines the branch adds).
- AC-5 `wrapped-still-cited` — a numbered head that still holds a wrapped `ADR [<slug>]` reads as `still cited`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: the requirement "A citation that wraps after the word ADR is read as one citation" is ADDED; the requirements
  "An unnumbered ADR is numbered at the delivery" and the sibling's "A citation lives in every text file but tests and
  fixtures" are read, not changed.

## Impact

- `devkit-openspec` (patch, `release.md`): `deliver-check.mjs` and `release-merge.mjs`, the functions above.
  Every caller keeps its signature and its output shape; `rewriteCitations` keeps its arguments.
- `citedAt` reads the text of each file holding the bracketed slug at the revision (one `git grep -l` and
  one read per hit) instead of one `git grep -q`.
- This change's own pull request is joined by the installed scanner: no added line of a file that holds
  citations (`deliver-check.mjs`, `release-merge.mjs`, `release.md`'s changelog text) holds the one-line
  form with a slug, and no added line ends with the word `ADR` (task 1.12).
- Exit criteria: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` pass, each its own
  `evidence.md` row; `npx --no-install openspec validate rewrite-citations-wrapped-adr --type change --strict` passes.
- Decisions cited: ADR 0034 decision 3 (the citation form `ADR [<slug>]`, rewritten outside
  `openspec/changes/`; a citation of an ADR not landed is refused): unchanged, its form now read when it wraps;
  ADR 0040 decision 1 (the own folder's rewrite keeps the `- ADR:` lines) and decision 2 (those rewrites are
  release edits, read with the numbers masked): unchanged; ADR 0035 decision 5 (the give-back of what the
  step wrote, through the masked text): unchanged; ADR 0041 decisions 1 and 3 (git through the seam; the
  fake answers its table: `git grep -I -l -z -F` with a revision is in it). The declared limit leaves ADR 0034
  decision 3's refusal where the sibling's reading puts it (the lines the branch adds); the half a branch adds to a
  line of the base is not read, as no one-line citation on a line the branch keeps is. No open decision inherited;
  no new ADR.
- Dependencies: `train-citation-scan-added-lines` (its `citationsOf` and `addedLinesOf`); task 1.1 merges the
  base that holds it before any code task.
