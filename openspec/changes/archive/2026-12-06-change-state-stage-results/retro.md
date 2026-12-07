<!-- devkit-stage retro result=passed attempt=1 commit=bcd821919cfb5cef0691d878a1d36bb2e67b9177 -->
## Retro: change-state-stage-results

1. Went wrong: three frictions. (a) The change was opened on `devkit-lite` by the coordinator's order, and the grill's honest classification (`contract`) made the loop ask for the full script; by then the plan was written and `change-loop.mjs script` refused the switch, so the change stayed on `devkit-lite` with a `contract` flag. (b) The first implementer wrote a 1581-line raw transcript of the red run (106 KB, home paths inside) as `proof/red-1.txt`, and the verifier's train-head step wrote a 4969-line raw output as `proof/train-head.txt`; the proof-files rule (extracted lines only, home written `~`) is in no repository document, so neither the plan nor the step knew it, and the red file was trimmed by hand. (c) A desktop restart stopped the phase 1 implementer mid-run and left an interrupted red run on disk; it was resumed through its agent id after checking `git status` and the proof file.
2. Better next time: say the script and the contract flag at the grill, before the plan is written; write the proof-file rule in `CONTRIBUTING.md` so every plan and brief inherits it; after a restart, read `git status` and the last proof file before resuming a stage agent.
3. Remember: a proof file holds the extracted lines (header, failing names, `selected`, `suite:`, exit), never the raw output.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The script choice and a `contract` flag are settled at the grill: `script` refuses a switch once the plan is written | process-friction | followup | project |
| 2 | Proof files hold extracted lines only, and this is written nowhere in the repository | doc-gap | doc-update | project |
| 3 | `train-head.mjs --output` writes the whole 4969-line output, against the proof-file rule | tooling | followup | project |
| 4 | A desktop restart stops a running stage agent: check `git status` and the interrupted proof, then resume it | environment | memory-only | user |

## Proposed updates

### `CONTRIBUTING.md` (doc-gap)
Write the proof-file rule where the real-run rules already live, so a plan and a stage brief inherit it.
- before: (no paragraph says what a file under a change's `proof/` holds)
+ after: A file under a change's `proof/` holds extracted lines only: a first line `# <command> at <git rev-parse HEAD>`, the failing test names, the `selected` and `suite:` lines and a last line `# exit <code>`, with the home folder written `~`; never a raw transcript. Save the raw output outside the repository and extract from it.
- Answer: approved
delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
A desktop restart stops a running stage agent: read `git status` and the last proof file first (an interrupted run has no `# exit` line), then resume the agent by its id.
- Answer: approved
delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
