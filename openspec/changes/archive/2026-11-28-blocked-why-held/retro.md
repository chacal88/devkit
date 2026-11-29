<!-- devkit-stage retro result=passed attempt=1 commit=0b144291cc0170a54fd7ad3a68aa9a45cbc6da96 -->
## Retro: blocked-why-held

1. Went wrong:
   - The grill's first answer to Q4 gave a `held` end the place wait's ⏳ title, which ADR 0020 decision 8 keeps for the place wait alone; the triage was not asked to check the ADRs for that question, so the planner's first run escalated and a second planner run was needed (about 6 minutes).
   - The first run of the phase gate used psim-kernel's `openspec` shim on PATH (the index line of the machine's memory names it), and `flow-check AC-9` failed on it; the full gate ran again with fnm's v26 `openspec` (about 27 more minutes). The memory's body already said to use the fnm copy for a gate.
   - The implementer checked whole files with a bare `node --test` inside a nested session, where dozens of tests fail on the base too, so it returned `Outcome: failure` with only one task ticked; the coordinating session re-ran the checks through `node scripts/test-suite.mjs` (green) and the implementer ticked them.
   - The review left four nits: a long line in `devkit-session/SKILL.md` item 3, the fixed "opens or merges" phrase, AC-5 contrasting only hold versus no end, and literal skill-text assertions.
2. Better next time:
   - When a grill answer sets a title, an icon or a state, grep `docs/adr/` for that literal before answering.
   - Run a phase gate on this machine with fnm's v26 `openspec` first on PATH; the memory's index line says so.
   - Tell implementers to run their test files through `node scripts/test-suite.mjs <file>`, never a bare `node --test`.
3. Remember: a gate's environment (the `openspec` on PATH, the test runner) decides whether a red is the change's. The answers below were given by the coordinator's session on the owner's delegation of 2026-11-28.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A grill answer on a title or icon contradicted an ADR the triage was not asked to check | process-friction | memory-only | user |
| 2 | The memory index named psim-kernel's openspec, which fails a gate's flow-check AC-9 | environment | memory-only | user |
| 3 | A bare node --test in a nested session fails on the base too | environment | memory-only | user |
| 4 | The review's four nits | bug-class | followup | project |

## Proposed updates

### user memory (memory-only)
Before a grill answer sets a title, an icon or a state, grep docs/adr/ for that literal; ADR 0020 decision 8 keeps the ⏳ title for the place wait alone.
- Answer: approved
- Applied: yes

### user memory (memory-only)
On the Avell a test gate runs with fnm's v26 openspec first on PATH, not psim-kernel's shim (flow-check AC-9 fails on it); the index line of avell-openspec-path says so.
- Answer: approved
- Applied: yes

### user memory (memory-only)
Implementers run their test files through node scripts/test-suite.mjs <file>; a bare node --test in a nested Claude session fails dozens of tests on the base too.
- Answer: approved
- Applied: yes

### `openspec/roadmap.md` (bug-class)
A follow-up line for the review's nits of this change.
- before: (no line for them)
+ after: - [ ] blocked-why-held-followups (after: blocked-why-held) — split devkit-session item 3 into sub-bullets, and give AC-5 a contrast with another declared blocked reason.
- Answer: rejected: review nits, no cost seen in this change (answered by the coordinator's session on the owner's delegation of 2026-11-28)
