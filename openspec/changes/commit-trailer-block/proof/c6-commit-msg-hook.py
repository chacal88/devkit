#!/usr/bin/env python3
import sys
p=sys.argv[1]
parts=open(p).read().rstrip('\n').split('\n\n')
if len(parts)>1:
    last=parts.pop(); parts[-1]+='\n'+last
open(p,'w').write('\n\n'.join(parts)+'\n')
