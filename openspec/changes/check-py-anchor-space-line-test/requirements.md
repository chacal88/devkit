<!-- devkit-stage requirements result=passed attempt=1 commit=8b10f9bbe2e78b933d325ea6e561c489665b847c -->
# Requirements

## Request

> check-py-anchor-space-line-test (after: check-py-anchor-blank-tail-test) — review nit of check-py-anchor-blank-tail-test (2026-12-12): add an edit to the loop of the anchor test in plugins/openspec/hooks/guard.test.mjs, the cut text plus a line break and a line of spaces, to pin the `.strip()` of the blank-only condition of scripts/check.py.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Scope widened by the coordinator's message (2026-12-13), relaying the owner's decision to group the small open lines by area: `Your change keeps its id (check-py-anchor-space-line-test) and now also delivers these open lines` (`dashed-home-boundary-gaps`, `dashed-home-login-outside-changes`, `removed-reader-prose-nits`, `conducted-parity-malformed-first`, `root-constant-same-line`, `fixtures-key-floor-nits`, `live-reader-guard-outside-families`, `guard-crash-exit-nits`), with `If one of them turns out not small, drop it from the package and tell me which.`
- `live-reader-guard-outside-families` is dropped from the package as not small: guarding every live read of `docs/adr` needs a decision on what the map must list for slow tests and folder listings.
- The change is no longer test-only: `scripts/check.py` refuses more dashed home folder names, and a spec, test fixtures and `docs/openspec-flow.md` change their text. No pack behaviour changes.
- The anchor line: the loop of the test `check.py panel parity: a deliver-check.mjs that ends at the locateChange anchor is a NOT_IDS problem, named` gains a fourth edit, `(t) => cut(t) + '\n   '`, and the comment above it names that variant (V4). The blank-only condition of `scripts/check.py` does not change.
- The spec is edited directly, with `skip_specs: true` kept: only an example path changes, no requirement.
- The archived `approval.md` of `guard-failure-blocks-or-opens` stays as recorded; the full words are in that change's `requirements.md`.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: the anchor test runs four edits, the fourth being the cut text plus a line break and a line of spaces, and passes on the current blank-only condition of `scripts/check.py`.
- AC-2: with that condition temporarily changed by an edit from `not any(line.strip() for line in after)` to `not any(line for line in after)`, the anchor test goes red; the line is then put back by an edit, and the red run is kept under `proof/`.
- AC-3: in the anchor test, only its comment and its loop's list change.
- AC-4: `scripts/check.py` refuses a dashed home folder name in a change's files after a literal backslash-n and after `[`, `{`, `,`, `|` and `*`, and a name that starts with a digit; each has a test that goes red, under `proof/`, when its part of the pattern is removed; `python3 scripts/check.py` still passes on the tree.
- AC-5: the machines example of the `roadmap-coordination` spec and the fixtures of `roadmap-loop-upfront-check.test.mjs` hold no home path with a real login, and the tests that read them stay green.
- AC-6: in `removed-reader-prose.test.mjs`, the excuse of "the conductor's tick" ends at a word boundary; a case covers the backslash skip of `trailingComment` and a mixed block for "conductor reads"; the header's limits name a trailing comment with no space before it and a template line that starts a block comment; dropping the test from the `docs/openspec-flow.md` entry of `scripts/test-map.json` fails a test. Each new pin has a red run by mutation under `proof/`.
- AC-7: the parity test of `conductedOf` and `isConducted` has a case with the malformed item first, red by a mutation of each predicate that reads only the first item.
- AC-8: the root finder of `guard.test.mjs` finds the root declared as a second declarator and after another declaration on the same line, each form with a case that is red by mutation.
- AC-9: dropping the `guard.test.mjs` entry under `scripts/test-suite.mjs` in `scripts/test-map.json` fails a test, and the fixtures-key floor reads the `-fixtures.mjs` modules of every suite folder, each pinned with a red run by mutation.
- AC-10: the comment of `guard.test.mjs` cites its record in a form the delivery rewrites or by number; the Troubleshooting row of `docs/openspec-flow.md` says a guard defect may refuse only some commands; the crash tests assert one `devkit guard:` line instead of the internal message of the crash, red when the prefix is removed.

## Out of scope

- `live-reader-guard-outside-families`, the archived `approval.md`, the `locateChange` rule, and any bare author or owner name that is not a home path.

### Answered by triage

1. [scope] Is `plugins/openspec/hooks/guard.test.mjs` the only code or test file of the anchor line, with `scripts/check.py`'s condition unchanged? → Yes; the roadmap line asks only for one more edit in the loop (source: `openspec/roadmaps/coordinator.md:103`)
2. [scope] Does `scripts/test-map.json` or a pack version need an edit for the anchor line? → No: no script or test is added or moved (source: `CLAUDE.md:55`)
3. [end effect] What does the new variant expect? → The named problem of the loop and no `Traceback` or `IndexError` (source: `plugins/openspec/hooks/guard.test.mjs:1023`)
4. [edges] Green on the current code and red without `.strip()`? → Yes, by reading: a line of spaces is blank only through `.strip()` (source: `scripts/check.py:265`)
5. [project rules] What proof does the red run keep? → A file under `proof/` with extracted lines only (source: `CONTRIBUTING.md:23`)
