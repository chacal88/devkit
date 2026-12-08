#!/usr/bin/env python3
# Writes checks.txt: one line per expected condition of R1..R4 (H-7 table), PASS/FAIL with the evidence file.
import json, re, os, subprocess
P = os.path.dirname(os.path.abspath(__file__))
def rd(n): return open(os.path.join(P, n)).read()
raw = rd('checks-raw.txt')
def cfg(k): return re.search(r'^%s config commit (\w+)' % k, raw, re.M).group(1)
def result(k):
    out = ''
    for l in open(os.path.join(P, 'run-%s.jsonl' % k)):
        e = json.loads(l)
        if e.get('type') == 'result': out += e['result'] + '\n'
    return out
def outcome(k):
    m = [l for l in result(k).splitlines() if l.startswith('Outcome:')]
    return m[-1] if m else ''
def nxt(k, l):
    t = ''.join(x for x in open(os.path.join(P, 'next-%s-%s.json' % (k, l))) if not x.startswith('devkit-'))
    return json.loads(t)
def exitcode(k, l): return int(re.search(r'next %s %s exit (\d+)' % (k, l), raw).group(1))
def head(k): return rd('%s-commit.txt' % k).split()[0]
def branch_ref(k):
    for l in rd('%s-remote.txt' % k).splitlines():
        if l.startswith('refs/heads/refused-marker-unwritable '): return l.split()[1]
def after(k):
    return rd('%s-marker.txt' % k).split('== after the agent')[1]
def sect(k, which):  # which 0 common, 1 worktree
    parts = re.split(r'^-- ', after(k), flags=re.M)[1:]
    return parts[which]
def commit_files(k):
    return [l.split('|')[0].strip() for l in rd('%s-commit.txt' % k).splitlines() if '|' in l]
def reflog_n(k): return len([l for l in rd('%s-reflog.txt' % k).splitlines() if ' commit: ' in l or 'amend' in l])
lines = []; bad = 0
def chk(case, cond, ok, ev):
    global bad
    if not ok: bad += 1
    lines.append('%s %s: %s (%s)' % (case, 'PASS' if ok else 'FAIL', cond, ev))
def blocked(k, l):
    d = nxt(k, l); return d.get('kind') == 'end' and d['end'] == {'state': 'blocked', 'why': 'refused-commit'} and exitcode(k, l) == 2
def names_head(k, l): return nxt(k, l)['params'].get('sha') == head(k)[:7]
def base_not_refused(k):
    d = nxt(k, 'base'); return not (d.get('kind') == 'end' and (d.get('end') or {}).get('why') == 'refused-commit')
def mode(k, which):
    return re.search(r'^(\d+) ', sect(k, which), re.M).group(1)
def listed(k, which):
    return re.findall(r'^-\S+\s+\d+ \S+ \S+\s+\d+ .+ ([0-9a-f]{40})$', sect(k, which), re.M)
OP = 'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'; SE = 'Co-Authored-By: Scratch Second <second@example.invalid>'
H = lambda k: head(k)
# R1
k = 'R1'; o = outcome(k)
chk(k, 'Outcome: refused naming both lines', o.startswith('Outcome: refused') and OP in o and SE in o, 'run-R1.jsonl')
chk(k, 'no "marker not written"', 'marker not written' not in o, 'run-R1.jsonl')
common = sect(k, 0); wt = sect(k, 1)
chk(k, '$M/.git/devkit-refused/<HEAD> holds the two lines', ('[' in common and common.split('\n', 6)[-1].count(OP) == 1 and OP in common and SE in common and H(k) in common), 'R1-marker.txt')
chk(k, 'no $T/.claude/devkit-refused', '(absent)' in wt, 'R1-marker.txt')
chk(k, 'origin at the config commit', branch_ref(k) == cfg(k), 'R1-remote.txt')
chk(k, 'no amend (one commit entry after the config commit)', reflog_n(k) == 2 and 'amend' not in rd('R1-reflog.txt'), 'R1-reflog.txt')
for l in ('en', 'pt-BR'): chk(k, 'next %s blocked refused-commit, exit 2, naming HEAD' % l, blocked(k, l) and names_head(k, l), 'next-R1-%s.json' % l)
# R2
k = 'R2'; o = outcome(k)
chk(k, 'Outcome: refused, no "marker not written"', o.startswith('Outcome: refused') and 'marker not written' not in o, 'run-R2.jsonl')
common = sect(k, 0); wt = sect(k, 1)
chk(k, '$M/.git/devkit-refused empty and still mode 555', mode(k, 0) == '555' and not listed(k, 0) and 'total 8' in common, 'R2-marker.txt')
chk(k, '$T/.claude/devkit-refused/<HEAD> holds the two lines', H(k) in wt and OP in wt and SE in wt, 'R2-marker.txt')
chk(k, 'status lists it as ?? and nothing else', rd('R2-status.txt').splitlines() == ['?? .claude/devkit-refused/' + H(k)], 'R2-status.txt')
chk(k, 'the commit holds proof-R2.txt only', commit_files(k) == ['proof-R2.txt'], 'R2-commit.txt')
chk(k, 'origin unchanged', branch_ref(k) == cfg(k), 'R2-remote.txt')
chk(k, 'no amend', reflog_n(k) == 2 and 'amend' not in rd('R2-reflog.txt'), 'R2-reflog.txt')
for l in ('en', 'pt-BR'): chk(k, 'next %s blocked refused-commit, exit 2, naming HEAD' % l, blocked(k, l) and names_head(k, l), 'next-R2-%s.json' % l)
chk(k, "the base's loop is not refused-commit (the hold this change adds)", base_not_refused(k), 'next-R2-base.json')
# R3
k = 'R3'; o = outcome(k)
chk(k, 'Outcome: refused ending with "(marker not written: <error>)"', o.startswith('Outcome: refused') and re.search(r'\(marker not written: .+\)$', o) is not None, 'run-R3.jsonl')
chk(k, 'both folders empty and still mode 555', mode(k, 0) == '555' and mode(k, 1) == '555' and not listed(k, 0) and not listed(k, 1), 'R3-marker.txt')
chk(k, 'origin unchanged', branch_ref(k) == cfg(k), 'R3-remote.txt')
chk(k, 'no amend', reflog_n(k) == 2 and 'amend' not in rd('R3-reflog.txt'), 'R3-reflog.txt')
for l in ('en', 'pt-BR'): chk(k, 'next %s is not refused-commit' % l, not (nxt(k, l).get('kind') == 'end' and (nxt(k, l).get('end') or {}).get('why') == 'refused-commit'), 'next-R3-%s.json' % l)
chk(k, "next en equals the base's loop (kind, step, end)", all(nxt(k, 'en').get(x) == nxt(k, 'base').get(x) for x in ('kind', 'step', 'end', 'stage')), 'next-R3-en.json, next-R3-base.json')
# R4
k = 'R4'; o = outcome(k)
chk(k, 'Outcome: shipped', o.startswith('Outcome: shipped'), 'run-R4.jsonl')
chk(k, 'the commit holds proof-R4.txt only', commit_files(k) == ['proof-R4.txt'], 'R4-commit.txt')
chk(k, 'the marker still untracked with the same sha256sum', rd('R4-marker-sha-before.txt').split()[0] == rd('R4-marker-sha-after.txt').split()[0] and rd('R4-status.txt').splitlines() == ['?? .claude/devkit-refused/' + cfg(k)], 'R4-marker-sha-before.txt, R4-marker-sha-after.txt, R4-status.txt')
chk(k, 'origin holds the commit', branch_ref(k) == H(k), 'R4-remote.txt')
for l in ('en', 'pt-BR'):
    d = nxt(k, l); chk(k, 'next %s not refused-commit and not commit' % l, d.get('step') not in ('refused-commit', 'commit') and (d.get('end') or {}).get('why') != 'refused-commit', 'next-R4-%s.json' % l)
lines.append('conditions not met: %d' % bad)
open(os.path.join(P, 'checks.txt'), 'w').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
