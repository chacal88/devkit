. /var/tmp/lpa/env.sh
# g <id> <label> <edit|bash> <file-or-command> [agent]
g() { id=$1; label=$2; mode=$3; arg=$4; ag=$5; d=$P/.claude/worktrees/$id
  if [ $mode = edit ]; then tool=Write; ti=$(node -e 'console.log(JSON.stringify({file_path:process.argv[1]}))' "$d/$arg"); else tool=Bash; ti=$(node -e 'console.log(JSON.stringify({command:process.argv[1]}))' "$arg"); fi
  extra=''; [ -n "$ag" ] && extra=",\"agent_type\":\"devkit-core:$ag\",\"agent_id\":\"x1\""
  payload="{\"cwd\":\"$d\",\"tool_name\":\"$tool\",\"tool_input\":$ti$extra}"
  echo "\$ cd $d && echo '$payload' | timeout 60 node \$H/guard.mjs $mode"
  out=$(cd $d && echo "$payload" | timeout 60 node $H/guard.mjs $mode 2>&1); rc=$?
  echo "$out"; echo "[$label] exit=$rc"; echo
}
