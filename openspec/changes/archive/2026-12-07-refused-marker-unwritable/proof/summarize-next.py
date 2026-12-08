#!/usr/bin/env python3
# one line per `next` output: kind, step/end, why; used by checks
import json, sys
def load(p):
    t = ''.join(l for l in open(p) if not l.startswith('devkit-'))
    return json.loads(t)
if __name__ == '__main__':
    for p in sys.argv[1:]:
        d = load(p)
        print(p.split('/')[-1], 'kind=%s' % d.get('kind'), 'step=%s' % d.get('step'), 'end=%s' % json.dumps(d.get('end')), 'stage=%s' % d.get('stage'))
