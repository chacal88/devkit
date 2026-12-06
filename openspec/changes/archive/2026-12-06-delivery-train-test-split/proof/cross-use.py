import re
D='/home/kaue/repos/devkit/.claude/worktrees/delivery-train-test-split/plugins/openspec/hooks/'
groups=[['delivery-train-after','delivery-train-after-citations','delivery-train-after-real-run'],['delivery-train-depart','delivery-train-depart-failures']]
def code(t):
    t=re.sub(r'(?m)^\s*//.*$','',t)
    t=re.sub(r'(?<=[\[(,])\s*/(?:[^/\n\\]|\\.)+/[a-z]*','',t)
    t=re.sub(r"'(?:[^'\\\n]|\\.)*'",'""',t)
    return t
DEF=re.compile(r'^(?:const|let|function|async function|class)\s+([A-Za-z_$][\w$]*)',re.M)
for g in groups:
    raw={f:open(D+f+'.test.mjs').read() for f in g}
    def topdefs(t):
        out=set(); depth=0
        for l in t.split('\n'):
            if depth%2==0:
                m=DEF.match(l)
                if m: out.add(m.group(1))
            depth+=len(re.findall(r'(?<!\\)`',l))
        return out
    defs={f:topdefs(t) for f,t in raw.items()}
    for f,t in raw.items():
        for f2,ns in defs.items():
            if f2==f: continue
            c=code(t)
            for n in sorted(ns):
                if re.search(r'(?<![\w$.])'+re.escape(n)+r'(?![\w$])',c) and n not in defs[f]:
                    print('CROSS',n,'defined in',f2,'used in',f)
