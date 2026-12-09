<!-- devkit-stage requirements result=passed attempt=1 commit=09fb8ab747164af86274b9161eb17e8b37011394 -->
# Requirements

## Request

> declared by the retro of test-map-adr-amendments (2026-12-08): the planner left an absolute home path in `tasks.md`, which the public-repo rule forbids, and its removal changed the plan hash, so the loop asked for approval a second time; `scripts/check.py` refuses a home path in any file under `openspec/changes/`; its test: a file there that holds a home path fails the check, red when the rule is removed

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Confirmed by the owner's coordinator (delegated), 2026-12-08.
- `scripts/check.py` gets one check that scans every file, of any extension, under `openspec/changes/`
  except `openspec/changes/archive/`.
- Refused forms: a name after `/Users/`, after `/home/`, or after `C:\Users\` (also `C:/Users/`), where
  a name starts with a letter or digit. Kept forms: `$HOME`, `~`, and a placeholder in angle brackets
  such as `/Users/<name>/`.
- The archive is excluded: 537 archived files already hold a home path and history is not rewritten
  by this change.
- The check reports `path:line: absolute home path (write $HOME)` and fails the run.
- The test file is `plugins/openspec/hooks/check-home-path.test.mjs`; it runs `check.py --root` on a
  scratch root. `scripts/test-map.json` lists it under the `scripts/check.py` key and as its own
  direct entry.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: a file under an active change that holds a refused form fails the check with exit code 1 and
  the line above, one case per form.
- AC-2: a file that holds `$HOME`, `~` or an angle-bracket placeholder passes.
- AC-3: a file under `openspec/changes/archive/`, and a file outside `openspec/changes/`, is not refused.
- AC-4: the test of AC-1 is red when the check is removed from `main()`.
- AC-5: `python3 scripts/check.py` on this repository ends with `all checks passed`.

## Out of scope

- Scrubbing the 537 archived files: a roadmap line the retro declares.
- Other public-repo rules (hostnames, other projects' names). 
