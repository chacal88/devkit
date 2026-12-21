<!-- devkit-stage retro result=passed attempt=1 commit=9fe09f8ce03c5eb6c8ba307929af0cea81c91aa1 -->
## Retro: delivery-live-config-readers

1. Went wrong:
   - Round 1 of the review failed once: `requirements.md` said 11 tests were added and that the new test was
     already in the map; the change adds 12 files and one map line, and edits one line of `guard.test.mjs`.
     The plan files stated both edits, the requirements did not. The fix was a text edit and a second round of
     one reviewer; no code moved.
   - Two plan expectations were wrong when run: the plan said the `live` grep (c) prints one line (it printed
     ten, none pinning the command), and an assumption said the two extra entries are under neither map key
     (both are under `files["openspec/roadmap.md"]`). Each was caught and noted, none broke a gate.
   - The after command prints a `nested run root:` notice even with `TMPDIR=/var/tmp/d`, because that path
     resolves to `/private/var/tmp/d` (18 bytes). The run is green; the notice is only a notice.
   - Two runs were started with a shell `&` instead of a background command of the tool. They ended clean and
     were waited on by their exit line.
   - The AC-3 time was measured at machine load 8 to 14 with another suite running (169 s for 9 files, 412 s
     and 308 s for 21), so it is a same-load pair, not an idle absolute.
2. Better next time: before the first approval, count every file the plan adds or edits against the
   requirements' own sentences (the words "already lists" and "the N tests" are claims to check with a
   command); run a plan's grep expectation once before writing it down.
3. Remember: a count or an "already in the map" line in `requirements.md` is a claim about the diff; the spec
   reviewer reads it as one.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A requirements count or an "already listed" claim is checked against the diff by command before approval | process-friction | memory | user |
| 2 | The `nested run root:` notice still prints with `TMPDIR=/var/tmp/d`; the run is green | doc-gap | memory | user |

## Proposed updates

### user memory: requirements counts are claims (process-friction)
Add a feedback memory: before asking the plan's approval, check each count and each "already in the map/command" sentence of `requirements.md` against the diff or the map with a command; the spec reviewer reads them as claims.
- before: (no rule)
- after: a feedback memory `requirements-counts-are-claims`.
- recommendation: accept; it cost one review round here.
- Answer: approved
  (Answer delegated to the coordinator in openspec/standing-answers.md: "the coordinator answers every retro proposal of a coordinated change"; applied by the coordinator)
- Applied: yes

### user memory: the nested-run-root notice (doc-gap)
Extend the memory on the suite socket path: with `env TMPDIR=/var/tmp/d` the run still prints a `nested run root:` notice because the real path is 18 bytes; it is not a failure, the run's exit and `suite:` line decide.
- before: the memory says a gate TMPDIR's real path is 11 bytes or fewer, with `/var/tmp/d` as the example.
- after: the same memory also says the notice still prints and is harmless for a run that ends exit 0.
- recommendation: accept.
- Answer: approved
  (Answer delegated to the coordinator in openspec/standing-answers.md: "the coordinator answers every retro proposal of a coordinated change"; applied by the coordinator)
- Applied: yes
