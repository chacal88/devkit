<!-- devkit-stage retro result=passed attempt=1 commit=cb5f73ebf03e00e01acf23c435d5e1fee71bb54a -->
## Retro: train-head-doc-nits

1. Went wrong: the plan held nit 2 (the edit of accepted ADR 0046) until the owner allowed it, so the change shipped twice in one PR: the first evidence and review round at `6692cfb3`, then a second after the owner's words `Pode editar a 0046`, with a new test (C-4), a base merge, two own-files gates and four reviewers again. The plan's first edit order (template first) was also wrong: the kit template is generated from the core agent file, and the planner found it from the file's own header.
2. Better next time: when a nit needs a decision that is the owner's alone, ask for it with the plan, before the first gate, so the change runs one cycle. Read the "generated from" header of every copy before a plan says which copy to edit first.
3. Remember: a verifier-agent bullet lives in three copies (core agent, kit template, installed `.compozy` copy with its manifest digest); edit the core file, then `gen-agents.mjs` and `install-kit.mjs .`.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Ask the owner's decision on an accepted-record edit with the plan, not after the gates | process-friction | none: already covered by the coordinator's delegation note and the "Review fix on a spec delta" memory | this change |
| 2 | The kit template of an agent is generated; edit the core file first | local | none: the generated file's own header says it | this change |

## Proposed updates

None.
