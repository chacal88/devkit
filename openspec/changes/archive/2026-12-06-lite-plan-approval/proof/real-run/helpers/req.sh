. /var/tmp/lpa/env.sh
writereq() { id=$1; d=$P/.claude/worktrees/$id; c=$(git -C $d rev-parse HEAD)
printf '<!-- devkit-stage requirements result=passed attempt=1 commit=%s -->\n# Requirements\n\n## Request\n\n> Add a CSV export\n\n## Assumptions\n\n- CSV only.\n\n## Acceptance criteria\n\n- AC-1: a CSV file is written.\n\n## Out of scope\n\n- XLS.\n' "$c" > $d/openspec/changes/$id/requirements.md; }
