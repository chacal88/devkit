# Release note

packs:
- devkit-openspec: patch

## a readiness that failed after the work started runs again once the plan is fixed

- **devkit-openspec**: once a task of `tasks.md` is ticked, a plan readiness that ran again and
  failed is counted as fixed when a commit since the commit of the failed `readiness.md` changes the
  plan digest (proposal, design, tasks with every checkbox blanked, spec deltas), whatever the
  owner's approval records. `change-loop.mjs next` then hands the readiness reviewer again instead of
  the planner on every call, and once that readiness passes the owner is asked to approve the plan
  again. A tick alone, a plan edit not yet committed, or a failed `readiness.md` not yet committed
  is no fix, as before. The passed-readiness rule and the rule before the start are unchanged.
