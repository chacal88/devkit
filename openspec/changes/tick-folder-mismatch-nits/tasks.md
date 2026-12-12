<!-- devkit-stage tasks result=passed attempt=1 commit=737f222b9779be21216c9800467ada00d4182972 -->
# Tasks

## 1. The hook and its tests

- [ ] 1.1 In `plugins/openspec/hooks/tick-gate.test.mjs`, in the form loop beside the folder-mismatch tests, add a test that fires a root with no run file from another project and from a folder in no project and asserts `MISMATCH` (AC-1). It passes on the current code; prove it can fail by running it once with the folder block moved after the run-file listing, then restore `tick-gate.mjs`.
- [ ] 1.2 Add a test that sends a `rawPayload` with `cwd: ''`: from a folder in no project it asserts `MISMATCH` of that folder, from the root's own folder the tick note (AC-2). It fails on the current code (the reason names an empty folder).
- [ ] 1.3 In `gate` of `plugins/openspec/hooks/tick-gate.mjs`, take `payload.cwd` only when it is a non-empty string, else `process.cwd()` (AC-2). `tick-gate.test.mjs` alone passes.

## 2. Records and release note

- [ ] 2.1 (waiting for the owner's word) In `docs/adr/0051-tick-firing-in-another-folder.md`, rename the heading `## Alternatives` to `## Alternatives considered`; `git diff origin/main --numstat` for the file reads 1 added, 1 removed (AC-3).
- [ ] 2.2 In the archived `design.md` and `proposal.md` of `2026-12-06-tick-firing-in-another-folder`, add the acceptance of 2026-12-06 to every place that calls the record `proposed`; `grep -n proposed` over both shows no line without it (AC-4).
- [ ] 2.3 Add `openspec/changes/tick-folder-mismatch-nits/release.md` with `devkit-openspec: patch`.

## 3. Gate

- [ ] 3.1 Gate: `env TMPDIR=/var/tmp/tf node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py && openspec validate tick-folder-mismatch-nits --type change --strict && claude plugin validate .`
