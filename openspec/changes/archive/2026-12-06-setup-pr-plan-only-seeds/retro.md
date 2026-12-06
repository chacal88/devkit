<!-- devkit-stage retro result=passed attempt=1 commit=6b28ee5f01ca4c408e502ffee74a85873614f9fa -->
## Retro: setup-pr-plan-only-seeds

### What went wrong

- The grill answer that first set the scope (let a plan-only pull request of roadmap seeds pass) contradicted decision 2 of ADR 0012. The planner caught it before any code, and the scope was reset to a refusal that carries one more sentence. The cost was one escalation round; no code was written against the wrong scope.
- A merge of the base (train 66, touching `deliver-check.mjs`) landed after the first evidence run, so the evidence and the reviews were rebuilt at the new head.
- The `--own-files` gate took about 20 minutes on the Mac, and most of the three hours went to waiting for the whole-suite lock and for the load to drop.

### How to do it better

- A scope that changes what a check accepts is read against the ADR that owns the check before the plan is approved; the existing memory notes on grill answers already cover the habit.
- A merge of the base that touches the change's own files is expected on a long Mac run; the existing rule (merge the base before the final verify) already covers it.

### What to remember

- Nothing new beyond the rules already in the project documents and the owner's memory: no proposal below changes a rule or a document.

## Proposed updates

None: no learning needs a document or rule change, so there is no proposal for the owner to answer.
