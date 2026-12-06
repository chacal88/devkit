<!-- devkit-stage proposal result=passed attempt=1 commit=746cd2133d738919223da66b975fea18a60d15ac -->
# Proposal

Change: `request-file-write-race` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/coordinator.md`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-6). Plan base: the branch at `746cd213`, opened on `main` at `c9d1feb2`; no fetch was made for
this plan.

## Why

`writeRequest` of `plugins/openspec/hooks/request-file.mjs` takes the next request number from a
listing of the change's `requests/` folder (line 112) and then writes `requests/<n>-<gate>.md` with a
plain `writeFileSync` (line 115). Two writers at once (two ticks, or a tick and a typed session) can
read the same listing and take the same number: with the same gate the second file overwrites the
first and a helper's request is lost; with two gates both files carry the same number, and every
reader that names a request by its number (`writeAnswer`, `readAnswer`, the run file's `request` slug)
sees two requests where it expects one. helper-conductor's review round 1 (2026-11-30) found the same
race in `writeAnswer` and fixed it at `e00f608c` with an exclusive `wx` create; `writeRequest` was left.

## What Changes

- `writeRequest` claims its number before it writes: an exclusive (`wx`) create of
  `requests/.<n>.claim`, then an exclusive (`wx`) create of `requests/<n>-<gate>.md`. `EEXIST` on either
  create moves to `n + 1` and tries again, with no ceiling; any other error is thrown unchanged, as
  today. The claim stays in the folder after the request is written (H-2 says why).
- The next-number scan reads the claims as well as the request and answer files: the first number tried
  is one above the highest of both.
- `listRequests`, `writeAnswer` and `readAnswer` are unchanged: `REQUEST_FILE` (line 28) needs a leading
  digit, so they already ignore a dot-prefixed claim; a test now pins it.
- Tests in `plugins/openspec/hooks/request-file.test.mjs`: two two-process race tests (same gate,
  different gates; 15 rounds each, like the `writeAnswer` race test) and one test per guard of the new
  code (H-4); the listing test of line 57 names the claim files it now sees.
- The module's header comment names the claim file. `.openspec.yaml` sets `skip_specs: true`.
  `release.md` releases `devkit-openspec` as a patch.

Non-goals: other writers of `requests/` (the answer is already exclusive); any change to the request or
answer file formats or to the `request` and `answer` verbs of `roadmap-loop.mjs`; removing dead claims;
the run file's own locking (`updateRun` already holds a lock file).

## Acceptance criteria

- AC-1: Two processes writing a request of the same gate at once leave two request files with different numbers; neither draft is lost.
- AC-2: Two processes writing requests of different gates at once never produce the same number.
- AC-3: `listRequests` and `writeAnswer` ignore claim files.
- AC-4: A claim left without a request (a writer that died) only skips that number and breaks no reader.
- AC-5: The next number is taken above both the requests and the claims.
- AC-6: An error other than `EEXIST` is thrown as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: `openspec/specs/roadmap-conductor/spec.md`, requirement "A decision travels as a request file,
never as a message", already says the change's `requests/` folder holds the helper's request; the fix
keeps that true when two writers race and changes no requirement text, so the change sets
`skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `plugins/openspec` only: `hooks/request-file.mjs` (one function and one new private
  helper) and `hooks/request-file.test.mjs`. No skill, agent, schema, manifest or document text changes;
  `docs/openspec-flow.md` and ADR 0044 name `requests/<n>-<gate>.md`, which stays true.
- On disk: a change folder that received requests now also holds one empty `.<n>.claim` per number
  taken; nothing reads them but the next-number scan.
- Tests: no test file is added or moved, so `scripts/test-map.json` is not edited; the map already sends
  `request-file.mjs` to `git-seam.test.mjs`, `request-file.test.mjs` and
  `roadmap-loop-conductor.test.mjs`.
- Dependencies: helper-conductor (archived 2026-11-30), which brought `request-file.mjs`. Decisions
  cited: ADR 0044 decision 7 (a decision travels by file); ADR 0034 (the release note); ADR 0036,
  ADR 0037 and ADR 0038 (the selective gate); ADR 0041 (the fake git by default).
- Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; the red run
before the fix and the file run after it saved under `proof/`; `openspec validate
request-file-write-race --type change --strict` passes.
