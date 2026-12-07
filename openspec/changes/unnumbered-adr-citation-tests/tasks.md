<!-- devkit-stage tasks result=passed attempt=1 commit=6c41380032e20b020346f02e35adf19d3aef3706 -->
# Tasks

Change: `unnumbered-adr-citation-tests` · Date: 2026-12-07 · Script: `devkit-lite` (no `design.md`) · Plan base: `origin/main` 1f341437 · Requirements: [requirements.md](requirements.md) · Proposal: [proposal.md](proposal.md) · Spec delta: [specs/test-suite/spec.md](specs/test-suite/spec.md).

Files: new `plugins/openspec/hooks/unnumbered-adr-citations.test.mjs`; edited `scripts/test-map.json` and `plugins/openspec/hooks/test-suite.test.mjs`. Read only, none edited: `holdsCitations`, `rewriteCitations` and `ADR_DIRS` of `plugins/openspec/hooks/deliver-check.mjs`; `tmpFolder` of `plugins/openspec/hooks/test-tmp.mjs` (every fixture folder, as `test-tmp.test.mjs` requires). No product script, document, schema or ADR changes; no ADR is needed (the change applies ADR 0034 decision 3 and ADR 0040 decision 1 and amends neither). The guard spawns no git: it reads the tree with `node:fs`, so it runs the same on the fake and on real git.

Run rule: every test runs through `node scripts/test-suite.mjs` (never bare `node --test`), as a background command, with `TMPDIR=/var/tmp/<dir>` on the Avell and `--concurrency=3` at most, no other suite on the machine; save each gate's output with `uptime` under `openspec/changes/unnumbered-adr-citation-tests/proof/`. Each new test's name starts `unnumbered-adr-citation-tests T<n>` and the file opens with a comment naming its invariant (a test file that reads a document citing an unnumbered ADR holds the numbered form beside the slug form), its layer (the text of the repository's test files and documents) and its suite (this file).

The guard, written in the test file as a local function of a root (the repository's, or a fixture's):

1. Records: in each folder of `ADR_DIRS` under the root (an absent folder holds none), each `.md` file directly in it whose name matches neither `^\d{4}-` nor `^(readme|index)\.md$` (case-insensitive); its slug is the name without `.md`. No record: the list is empty.
2. Test files: every file whose name holds `.test.` under `<root>/plugins` and `<root>/scripts` (recursive, `node_modules` skipped), as root-relative paths.
3. A test file holds a record's slug form when its text holds `[<slug>]` or `\[<slug>\]`; it holds the numbered form when its text holds `rewriteCitations(` or `\d{4}`. A file with both forms, or no slug form, is skipped.
4. Otherwise each quoted string literal of the file (`'...'`, `"..."` or a template literal without `${`) that is a root-relative path of an existing file, for which `holdsCitations(path)` is true, whose text holds `ADR [<slug>]` and no NUL byte, is one entry `{ test, slug, document }`.
5. The line of an entry: `<test>: pins ADR [<slug>] of <document> in its slug form only; the train's join rewrites the document to ADR <NNNN> (ADR 0034 decision 3, ADR 0040 decision 1), so the test fails on the train's head: hold both forms (rewriteCitations, or a \d{4} alternative)`. The list is sorted by test, slug, document. Unterminated input: an unreadable or binary file is skipped; an empty file holds no form.

Tests changed beside the new file (grep of the suite for `scanners` and `KEPT_HUB_READERS`):

| Test | Invariant | Layer | Suite | Edit |
|---|---|---|---|---|
| `fast-suite AC-8 the repository's map lists the scanners, ...` | the map's `scanners` list is exactly the files that read every test file under `plugins/` | data of `scripts/test-map.json` | `test-suite.test.mjs` | the `deepEqual` of `map.scanners` takes `${HOOKS}/unnumbered-adr-citations${TEST_EXT}`, last |
| `test-map-hub-links AC-4 the map links plugins/openspec/hooks/deliver-check.mjs to exactly its kept readers` | the `deliver-check.mjs` key lists exactly the tests that import, spawn or read it | data of `scripts/test-map.json` | `test-suite.test.mjs` | `KEPT_HUB_READERS['plugins/openspec/hooks/deliver-check.mjs']` takes `'unnumbered-adr-citations'` |

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2 |
| AC-2 | 1.1, 1.2 |
| AC-3 | 1.1, 1.2 |
| AC-4 | 1.1, 1.2, 2.2 |
| AC-5 | 1.1, 1.2 |
| AC-6 | 1.3, 1.4, 1.5, 2.2 |

## 1. The guard and its map entries

- [x] 1.1 Red: create `plugins/openspec/hooks/unnumbered-adr-citations.test.mjs` with the guard as a stub that returns `[]` and the fixture cases, each on a `tmpFolder('devkit-unnumbered-adr-')` tree holding `docs/adr/0001-old.md`, an unnumbered `docs/adr/<slug>.md`, a `docs/<page>.md` that holds `ADR [<slug>]` and one test file under `plugins/x/`: T1 (AC-1) a test naming `docs/<page>.md` and holding `ADR [<slug>]` only is the one entry, and the failure line names the test file, the slug and the document; T2 (AC-2) the same test with a `rewriteCitations(` call, and again with the pattern `(?:\[<slug>\]|\d{4})`, is not listed; T3 (AC-3) a test naming the document and holding only `ADR 0099` is not listed; T4 (AC-4) the tree with only numbered records, and a tree with no `docs/adr` folder, list nothing; T5 (AC-5) a test that writes `ADR [<slug>]` into a fixture file of its own and names no file of the tree that cites the record is not listed, nor is a test naming a document that `holdsCitations` keeps out of scope (a path under `openspec/changes/`). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/unnumbered-adr-citations.test.mjs` fails T1 only.
- [x] 1.2 Green: write the guard as the plan's steps 1 to 5 state, importing `ADR_DIRS` and `holdsCitations` from `./deliver-check.mjs`; T1 also imports `rewriteCitations` and asserts the hazard its entry names: `rewriteCitations(<document text>, <slug>, '9999', <document>)` holds `ADR 9999` and no `ADR [<slug>]`; add T6 (AC-4), the repository case: the guard on the repository's root lists nothing, and on failure the assertion message is the entries' lines joined. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/unnumbered-adr-citations.test.mjs` green, T1 to T6.
- [x] 1.3 In `scripts/test-map.json`, add `plugins/openspec/hooks/unnumbered-adr-citations.test.mjs` to `files["plugins/openspec/hooks/deliver-check.mjs"]` and to `scanners`, each in sorted position (last in `scanners`); no `slow`, `shared` or `direct` entry. Check: `node scripts/test-suite.mjs --own-files --direct` prints no map problem (M1 to M8).
- [x] 1.4 In `plugins/openspec/hooks/test-suite.test.mjs`, the two rows of the test table: `fast-suite AC-8 ...` and `KEPT_HUB_READERS` take the new file. Check: `node scripts/test-suite.mjs --test-name-pattern="^(fast-suite AC-8|test-map-hub-links AC-4)"` green.
- [x] 1.5 `git diff --stat origin/main` and `git status --short` list only the three files of this plan and the change's own folder; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` is empty.
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green; covers AC-1 to AC-6; the `--direct` part is its own `pass` row of `evidence.md` with its `selected` lines and `suite:` line (the new file is selected by itself and as a scanner).

## 2. Evidence

- [x] 2.1 Conductor: merge `origin/main` into the branch right before the evidence gate; if the merge brings an unnumbered ADR, a new test file or an edit of `scanners` or of the `deliver-check.mjs` key, rerun 1.2 and 1.4 and edit `proposal.md` and `tasks.md` in the merge's commit where a stated fact moved.
- [ ] 2.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green after 2.1; covers AC-4 (T6 on the merged repository) and AC-6; the `--own-files` part is its own `pass` row of `evidence.md` with its `selected` lines and `suite:` line, again after any later base merge that stales the evidence.

## Workflow follow-up

- `release.md` releases no pack (`packs: []`); the delivery writes no version, CHANGELOG line or ADR number for this change.
- Archive after the review bench passes.
