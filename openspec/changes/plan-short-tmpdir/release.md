# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## The planner writes a short TMPDIR into a task's command

- **devkit-core**: the `change-planner` agent writes a `TMPDIR` into a task's command only as a short folder such as
  `/var/tmp/d`, never one built from the change id, and writes none where the project's command needs none. Before,
  a plan could name a `TMPDIR` built from the change id, long enough to push the socket paths a test makes under it
  past their length limit, and the plan's first gate failed for that cause alone.
- **devkit-compozy**: the generated `change-planner` seat carries the agent's new sentence.
- Repository: one test in `deliver-check-records.test.mjs` fails when the agent or one of its copies holds the long
  prefix or does not name the short folder.
