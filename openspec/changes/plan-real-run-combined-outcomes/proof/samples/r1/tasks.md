# Tasks

Change: badge-cli · Date: 2026-12-07 · Owner: scratch

## The how

`scripts/badge.mjs` reads the JSON file named by its first argument (`{ "id": string, "onHold": boolean, "due": "YYYY-MM-DD" }`) and the date `<today>` (`YYYY-MM-DD`) given as its second, and prints one line: `held` when `onHold` is `true`; else `late` when `due` is before `<today>` (string comparison); else `ok`; exit 0. A missing argument or an unreadable file: `usage: badge.mjs <item.json> <today>` on stderr, exit 2.

Ordering rule: an item both on hold and past due prints `held`; `held` wins over `late`.

Real runs, all with `<today>` = `2026-12-07`, each fixture under `scripts/fixtures/`; `scripts/real-runs.sh` runs every case in this order and exits 1 at the first output or exit code that differs:

| Case | Fixture | Expected | AC |
|---|---|---|---|
| A | `held.json`: `{"id":"a","onHold":true,"due":"2026-12-31"}` | `held`, exit 0 | AC-1 |
| B | `late.json`: `{"id":"b","onHold":false,"due":"2026-12-01"}` | `late`, exit 0 | AC-2 |
| C | `held-late.json`: `{"id":"c","onHold":true,"due":"2026-12-01"}` | `held`, exit 0 (the ordering rule) | AC-1, AC-2 |
| D | `ok.json`: `{"id":"d","onHold":false,"due":"2026-12-31"}` | `ok`, exit 0 | AC-3 |
| E | `missing.json` (absent) | the usage line on stderr, exit 2 | AC-4 |

## 1. Badge

- [ ] 1.1 Write `scripts/badge.mjs` as above. Check: `node scripts/badge.mjs scripts/fixtures/held.json 2026-12-07` prints `held`.
- [ ] 1.2 Write the fixtures and `scripts/real-runs.sh` with the cases above. Check: `sh scripts/real-runs.sh` exits 0.
- [ ] 1.3 Gate: `sh scripts/real-runs.sh` green (AC-1 to AC-4)
