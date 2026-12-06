# plan <id> : writes + commits the plan files in worktree of change <id>
. /var/tmp/lpa/env.sh
plan() { id=$1; d=$P/.claude/worktrees/$id; c=$(git -C $d rev-parse HEAD); c=$(git -C $d rev-parse HEAD)
  hd() { printf '<!-- devkit-stage %s result=passed attempt=1 commit=%s -->\n' "$1" "$c"; }
  cd=$d/openspec/changes/$id; mkdir -p $cd/specs/s
  { hd requirements; cat $cd/requirements.md | grep -v '^<!-- devkit-stage'; } > $cd/r.tmp && mv $cd/r.tmp $cd/requirements.md
  { hd proposal; printf '# Proposal\n\n## Why\n\nx\n\n## What Changes\n\n- a CSV export\n\n## Acceptance criteria\n\n- AC-1: a thing\n'; } > $cd/proposal.md
  { hd specs; printf '# Spec\n\n## ADDED Requirements\n\n### Requirement: Export\nThe system SHALL export CSV.\n\n#### Scenario: a\n- **WHEN** x\n- **THEN** y\n'; } > $cd/specs/s/spec.md
  { hd tasks; printf '# Tasks\n\n## 1. First\n\n- [ ] 1.1 write the export\n- [ ] 1.2 test it\n'; } > $cd/tasks.md
  git -C $d add openspec/changes/$id && git -C $d commit -q -m "plan $id"
}
