<!-- devkit-stage proposal result=passed attempt=1 commit=152509db24219de229a45babdf64675e1c83f0c0 -->
# Proposal

Change: `train-citation-scan-added-lines` · Date: 2026-12-11 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`; train 121 refused PR 577, train 70 refused PR 318). Plan base: `152509db` on `main` (`88c6e65b`).

## Why

`citationsOf` in `plugins/openspec/hooks/deliver-check.mjs` (line 2936 at the plan base) reads the whole text
(`reader.file(head, path)`) of every file the branch changed that holds citations, so a branch that edits a file
already holding an illustrative citation on the base is refused, by the delivery checker and the step without a
train and by the train's join with one, for a citation it never wrote. Four canonical specs hold such examples
(train 121 refused PR 577 for them; train 70 refused PR 318 the same way).

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs`, `citationsOf` only: the citations of a change are read on the
  lines the branch adds, `git diff -U0 --no-renames <merge-base> <head> -- <path>` of each changed file that
  `holdsCitations` (the name list and its filter as today), the lines that start with `+` inside a hunk; a
  file whose `--numstat` row starts `-<tab>-<tab>` (binary) is skipped, and so is an added text holding a NUL byte, as the
  whole text is today. The note's changelog title and body (`noteText`) are still read whole. `citedAt`,
  `maskRelease`, the rewrite and the give-back of `release-merge.mjs` and every other function are unchanged;
  the comment above `citationsOf` says the added lines.
- `docs/openspec-flow.md`: the sentence of the `--assign` paragraph that says where citations are read names
  the added lines for the change's own citations and the whole files for the other readers (the only copy of
  the claim outside the code and the canonical spec, by `git grep`).
- Tests: ten new tests in four existing files (no new test file, so `scripts/test-map.json` is not edited);
  no existing test changes (the next section).
- Spec delta: `change-delivery`, the requirement "A citation lives in every text file but tests and fixtures"
  MODIFIED (the added lines; every scenario kept word for word, one added).

Non-goals (requirements.md, Out of scope): any other reader of citations (`citedAt`, the rewrite, the
give-back, `maskRelease`); an edit of a canonical spec or a doc holding illustrative examples; the train's
other scans; `contentTouched`, the other `-U0` reader of the file.

## Acceptance criteria

- AC-1: A branch that edits a file already holding `ADR [feat]` on the base, adding only an unrelated line, has no unlanded citation (the step does not block, the join does not refuse).
- AC-2: A branch that adds a line citing `ADR [other]`, with no `docs/adr/NNNN-other.md` on the base, is still refused with `ADR [other] is cited but has not landed on main`.
- AC-3: A citation only on a line the branch removes is not read.
- AC-4: `citedAt`, the rewrite and the numbers given back still read whole files; the existing scanner tests stay green (the four test files named above).
- AC-5: The `change-delivery` requirement names the added lines and keeps every scenario, with one new scenario.

## The tests that pin the scan

Searched with `grep -rnE "unlanded|citationsOf|cited but has not landed|citations:|has not landed|\.citations\b"`
over the `*.test.mjs` and `*-fixtures.mjs` files of `plugins/` and `scripts/`, then every test whose fixture
puts an `ADR [<x>]` on `main` (`initial`, `main:`, `files:` of `noteShip`/`noteRepo`, `commitOrigin`,
`baseReleases`, `relLand`) read by hand. The four patterns hit 15 lines in four files (16 with
`has not landed`); the coordinator's "19" is not reproduced as a line count, so the table lists every test
that reads `citationsOf`'s answer (`unlanded` through a refusal or a block, `cited` through the rewrite of a
landed slug), 20 tests. Fixtures that build the changed files: `noteShip` and `noteRepo`
(`deliver-check-fixtures.mjs`; the branch's `extra` files and the files put after `noteShip` are committed on
the branch), `notedRepo`/`notedChange` (`release-merge.test.mjs`; `files` on the branch, `main` on the base),
`notedJoinRepo` (`delivery-train-boarding.test.mjs`; each change's files on its own branch, `initial` on
`main`), `addChange` (`delivery-train-fixtures.mjs`, on the branch).

| # | File:line, test (short) | What it pins (invariant · layer · suite) | Where the cited token sits | Verdict |
|---|---|---|---|---|
| E1 | `deliver-check-own-files.test.mjs:504` row N4 blocks naming the slug and the base | unlanded citation blocks the delivery with no train, not in a train project · `nextStep` · fake git | `docs/y.md` added on the branch | added line; green untouched |
| E2 | `deliver-check-own-files.test.mjs:516` row N4 once the base numbers it | `citations.unlanded` empty once landed · `collectState` · fake | same | added; green |
| E3 | `delivery-train-boarding.test.mjs:647` join exits 2 naming the slug | the join refuses an unlanded citation and leaves the train · `--merge` · real git | `docs/beta.md` added on beta | added; green |
| E4 | `delivery-train-boarding.test.mjs:662` an earlier join's number is rewritten | `cited` feeds the rewrite of a slug the train numbered · `--merge` · real | `docs/beta.md` added on beta | added; green |
| E5 | `delivery-train-boarding.test.mjs:575` own link rewritten, no other folder | own-folder rewrite · `--merge` · real | `initial` holds `openspec/changes/gamma/design.md`, outside `holdsCitations` | not read by the scan; green |
| E6 | `delivery-train-boarding.test.mjs:591` `openspec/config.yaml` follows the number | own slug rewritten in a base file · `--merge` · real | base line, but the change's own slug (never in `cited`; the rewrite takes `computed.adrs`) | not read by the scan; green |
| E7 | `release-merge.test.mjs:1062` assign exits 2 naming the slug | the step refuses an unlanded citation · `--assign` · child process | `docs/y.md` on the branch | added; green |
| E8 | `release-note.test.mjs:756` refused, nothing changes | step refusal and an untouched tree · `--assign` · fake | `docs/y.md` (`extra`, branch) | added; green |
| E9 | `release-note.test.mjs:767` landed citation rewritten | `cited` feeds the rewrite · `--assign` · fake | branch | added; green |
| E10 | `release-note.test.mjs:783` test-file literal neither cited nor rewritten | `holdsCitations` excludes test files · `--assign` + state · fake | branch | added (excluded file); green |
| E11 | `release-note.test.mjs:793` same token in `.md` refused, then rewritten | refusal and rewrite · `--assign` · fake | branch | added; green |
| E12, E13 | `release-note.test.mjs:807` (two tests, `.yaml` and `.yml`) | YAML files hold citations · `--assign` · fake | branch | added; green |
| E14 | `release-note.test.mjs:822` source file refused, binary blob not read | source files hold citations; a binary file holds none · `--assign` · fake | branch (`x.mjs` and a blob with a NUL) | added; green, and pins the new binary skip (the fake refuses a patch of a binary file) |
| E15 | `release-note.test.mjs:737` binary file skipped | the rewrite skips a binary · `--assign` · fake | branch blob, own slug | added; green, the same skip |
| E16 | `release-note.test.mjs:848` test files, fixtures, test folders never cited | `holdsCitations` scope · `--assign` + state · fake | branch | added (excluded files); green |
| E17 | `release-note.test.mjs:860` `holdsCitations` equals `CITATION_PATHSPEC` | the scope rule · pure + `git grep` · fake | n/a | unaffected; green |
| E18 | `release-note.test.mjs:891` changelog body cites a landed ADR | `noteText` read whole · `--assign` + state · fake | the note | note read whole as today; green |
| E19 | `release-note.test.mjs:900` changelog body cites an unlanded ADR | `noteText` read whole · `--assign` · fake | the note | note read whole; green |
| E20 | `delivery-train-after-citations.test.mjs:557` either-rewrite J1 | the real join's mixed lines pass `devkit-reviews`; `gamma` landed is rewritten through `cited` · departure + `--ci` · real | alpha's files, on its branch | added; green |

No test pins the whole-file read: in every fixture the foreign slug the scan reads sits on a line the branch
adds (most files are new on the branch), and the base-side citations are the change's own slug or under
`openspec/changes/`. So no existing test moves; the four files run green before and after the edit (task 1.10).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: the requirement "A citation lives in every text file but tests and fixtures" reads the
  citations of a change on the lines its branch adds, and gains the scenario "An illustrative citation the base
  already holds". Its body is 498 characters (strict limit 500, measured on the post-archive text by
  `openspec validate change-delivery --type spec --strict` in a scratch copy: the requirement is not flagged).
  The related requirement "The numbering refuses a slug taken and a citation not landed" (its scenarios say
  "the change cites") is read, not changed.

## Impact

- `devkit-openspec` (patch): `deliver-check.mjs` (`citationsOf` and its comment) and `docs/openspec-flow.md`
  (one line). `release-merge.mjs` reads `state.citations` as before; its two uses (the refusal at line 492, the
  landed slugs at line 619) get the narrowed lists. The landed-slug list only loses a slug the branch did not
  write, on a line the base holds as written; the merge brings the base's number for it (test A-l).
- Every changed file's scan costs two `git diff` calls (`--numstat`, then `-U0`) instead of one `git show`.
- This change's own pull request is joined by the old scanner: its files that hold citations
  (`deliver-check.mjs`, `docs/openspec-flow.md`; `release.md`'s changelog text is read too) hold no
  `ADR [` followed by a letter or digit at the plan base (`git grep -nE 'ADR \[[A-Za-z0-9]'` prints nothing), and
  the plan keeps it so (tasks 1.5, 1.9). Deltas under `openspec/changes/` are not scanned; the delta's own new
  lines name the example in words, so its archive adds no such token to the canonical spec.
- Exit criteria: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` pass, each its own
  `evidence.md` row; `npx --no-install openspec validate train-citation-scan-added-lines --type change --strict`
  passes.
- Decisions cited: ADR 0034 decision 3 ("A citation of another open change's unnumbered ADR resolves once that
  ADR has landed; while it has not, the step refuses, naming the slug": a citation the change itself writes;
  an example the base already holds is none of the change's, so the decision holds unchanged); ADR 0040
  decision 1 (the rewrite in the change's own folder, unchanged); ADR 0035 (the give-back, unchanged);
  ADR 0022 (the join); ADR 0036 and ADR 0025 decision 1 (the own-files gate and the own files); ADR 0041
  decisions 1 and 3 (git through the seam; the fake answers only its table, so the scan uses `-U0`, which the
  fake holds, rather than `--unified=0`, which it refuses). No open decision inherited; no new ADR.
- Dependencies: none. The sibling `specs-strict-validation` (PR 577) splits other requirements of
  `change-delivery` in the canonical spec itself; on its branch head as last fetched (`fd90b2fc`) the block of
  this requirement, header to the next requirement, is byte-identical to this branch's (it moves from line 989
  to line 1005 only), so the delta applies whichever lands first.
