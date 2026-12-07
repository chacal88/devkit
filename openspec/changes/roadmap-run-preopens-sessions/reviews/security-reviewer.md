Verdict: approved
Commit: adbf983c9c1e581782bf2175439638967cafa4ac

## Security audit — roadmap-run-preopens-sessions (round 1)

### Findings

- [praise] plugins/openspec/hooks/guard.mjs inDrive/writerViolation/ask — An item's session is held to the same or stricter locks than a tick (no AskUserQuestion, no delegated gate file, no standing-answers write, no train PR); the item marker only adds restrictions, so spoofing it gains nothing.

Triaged scope: high: guard.mjs (locks, writer rules, ask refusal, conductedOf), roadmap-loop.mjs (item-turn claim, conduct, started, lost, run), run-file.mjs (readSessions, orderReady, wakeDue); medium: change-loop.mjs messages and OUTLIVES, SKILL.md rules; low: docs, tests, test-map.

Categories walked: injection, authn/authz/IDOR, exposure, crypto, secret, config.

Discarded false positives:
- injection: the item prompt and the order message put the change id unquoted on a command line the model runs; the id comes from the roadmap line regex `[A-Za-z0-9][\w.-]*` and isChangeId, the roadmap name from isRoadmapName, lang from normalizeLang, limit from limitOf, the hooks path is quoted, so no shell metacharacter can reach it.
- authz: item-turn trusts the marker and `--session` passed by the caller; the marker is not a secret and lives in the local run file, but the trust boundary is the local clone (a tick's claim has the same model) and a spoofed item session is only more restricted by inDrive.
- authz: itemOfMessage reads the first message of any session; a user who types the marker line gets a session refused AskUserQuestion and delegated gate writes, which is a restriction, not an escalation; conductedAgent still needs a live claim of that session id.
- weak crypto: the marker is randomBytes(8), an identity token for stale-session detection, not an authentication secret; sha256 only shortens a session name.
- config: the run no longer creates a task; the file-only conductedOf copy of isConducted is pinned by a test against run-file.mjs; ended.task null is read whole, no fail-open default added.
- exposure: refused errors from the host are echoed to the owner line only; no credential or token is logged or written.
- removed code: the `--after task=...` report parsing and `isTaskIdOf` check were removed with the task creation they guarded; no remaining caller accepts a task id from input.

No exploitable TRUE POSITIVE found. Tests were not run (given results: gates 0 fail).

### Findings (TRUE POSITIVE)
None.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 1 praise; open: none; fixed: none; refuted: none
