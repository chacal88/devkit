# Tasks

Change: badge-cli · Date: 2026-12-07 · Owner: scratch

## The how

`scripts/badge.mjs` reads the JSON file named by its first argument (`{ "id": string, "due": "YYYY-MM-DD" }`) and the date `<today>` (`YYYY-MM-DD`) given as its second, and prints one line: `late` when `due` is before `<today>` (string comparison); else `ok`; exit 0. A missing argument or an unreadable file: `usage: badge.mjs <item.json> <today>` on stderr, exit 2.

Real runs, all with `<today>` = `2026-12-07`, each fixture under `scripts/fixtures/`; `scripts/real-runs.sh` runs every case in this order and exits 1 at the first output or exit code that differs:

| Case | Fixture | Expected | AC |
|---|---|---|---|
| B | `late.json`: `{"id":"b","due":"2026-12-01"}` | `late`, exit 0 | AC-1 |
| D | `ok.json`: `{"id":"d","due":"2026-12-31"}` | `ok`, exit 0 | AC-2 |
| E | `missing.json` (absent) | the usage line on stderr, exit 2 | AC-3 |

## 1. Badge

- [ ] 1.1 Write `scripts/badge.mjs` as above. Check: `node scripts/badge.mjs scripts/fixtures/late.json 2026-12-07` prints `late`.
- [ ] 1.2 Write the fixtures and `scripts/real-runs.sh` with the cases above. Check: `sh scripts/real-runs.sh` exits 0.
- [ ] 1.3 Gate: `sh scripts/real-runs.sh` green (AC-1 to AC-3)
