. /var/tmp/lpa/env.sh
nx() { id=$1; d=$P/.claude/worktrees/$id; echo "\$ (cd $d && timeout 60 node \$H/change-loop.mjs next --change $id --lang en)  [summary]"
 (cd $d; timeout 60 node $H/change-loop.mjs next --change $id --lang en > /var/tmp/lpa/nx.out 2>&1; rc=$?; node -e 'let s=require("fs").readFileSync("/var/tmp/lpa/nx.out","utf8");try{const j=JSON.parse(s.slice(s.indexOf("{")));console.log(JSON.stringify({kind:j.kind,stage:j.stage,agent:j.agent,step:j.step,end:j.end,detail:j.detail}))}catch(e){console.log(s.slice(0,600))}'; echo "exit $rc"); }
