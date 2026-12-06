Verdict: approved
Commit: fbd1eadbb9e871c607aa5950f26e9d66633bb360

## Security audit — push-after-refused-commit (round 1)

### Findings

Triaged scope: high: plugins/openspec/hooks/deliver-check.mjs (reads a marker folder in the git common dir, feeds the loop's hold), plugins/openspec/hooks/change-loop.mjs, plugins/core/agents/commit-and-pr.md (agent shell command that writes the marker). Medium: ship-change SKILL.md. Low: tests, docs, proof files, test-map.json.

Categories walked: injection, authn/authz/IDOR, exposure, crypto, secret, config

Discarded false positives:
- injection (path): marker names are filtered by FULL_SHA (/^[0-9a-f]{40|64}$/) before join, so there is no traversal through readdir names. The sha passed on is a validated name.
- injection (shell): the agent's heredoc delimiter is quoted ('DEVKIT_REFUSED_EOF'), so there is no expansion of the missing-line text. A line equal to the delimiter only truncates the marker, which is harmless.
- injection (git args): refs passed to rev-parse are fixed or derived from the change id and the test-branch name, run through execFile-style git with `--verify`; rev-list gets only shas from rev-parse and for-each-ref.
- exposure: the marker holds only missing attribution trailer lines, which are commit message text, and they go only to the loop's blocked reason.
- config (fail-open): a marker that cannot be read still holds, and a folder that cannot be listed throws. Both fail closed. The hold lifts only by owner action, and nothing in the diff deletes a marker.
- authz: the marker lives in .git, so an attacker who can write there already controls the repo. Marker presence only blocks pushes and gives no privilege.

No exploitable vulnerability found in the diff. Approved.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
