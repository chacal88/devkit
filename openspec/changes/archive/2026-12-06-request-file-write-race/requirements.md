<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> request-file-write-race (after: helper-conductor) — found by helper-conductor's review round 1 (2026-11-30): `writeAnswer` checked `existsSync` then wrote, and was fixed at `e00f608c` with an exclusive `wx` create; `writeRequest` (`plugins/openspec/hooks/request-file.mjs`) still takes the next number from the folder's listing and writes `<n>-<gate>.md` with a plain `writeFileSync`, so two writers (two ticks, or a tick and a typed session) can take the same number and the second overwrites the first. Create the file with `wx` and take the next number on `EEXIST`, with a two-process race test in `request-file.test.mjs` like the one `writeAnswer` has.

## Assumptions

- Confirmed by the coordinator under the owner's standing delegation (2026-12-06).
- Two writers racing both keep their request: one gets `n`, the other `n+1`; neither is overwritten.
- A number is unique across gates: `writeRequest` first claims it with an exclusive (`wx`) create of `requests/.<n>.claim`, then creates `requests/<n>-<gate>.md` with `wx`.
- `EEXIST` on either create takes the next number and tries again, with no ceiling; any other error is thrown as today.
- `REQUEST_FILE` (`request-file.mjs:28`) requires a leading digit, so `listRequests` and `writeAnswer` already ignore a dot-prefixed claim file; the next-number scan (`request-file.mjs:112`) must be taught to read the claims.

## Acceptance criteria

- AC-1: Two processes writing a request of the same gate at once leave two request files with different numbers; neither draft is lost.
- AC-2: Two processes writing requests of different gates at once never produce the same number.
- AC-3: `listRequests` and `writeAnswer` ignore claim files.
- AC-4: A claim left without a request (a writer that died) only skips that number and breaks no reader.
- AC-5: The next number is taken above both the requests and the claims.
- AC-6: An error other than `EEXIST` is thrown as before.

## Out of scope

- Other writers of `requests/` and any change to the request or answer file formats.
