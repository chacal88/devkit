#!/usr/bin/env python3
"""Sweep of coordination-cleanup (design.md, "Test readers of the phase 4 and 5 edits"): for every line range
phases 4 and 5 delete or reword, find each test-file string literal or regex literal that matches text in that
range, and say whether the same literal also matches the file's lines outside every touched range.
Run from the worktree root: python3 <this> > sweep.txt"""
import re, subprocess, sys
from pathlib import Path

ROOT = Path('.')
DELETED = ['plugins/panel/hooks/' + f for f in ['pane.tsx', 'commands.ts', 'conducted.ts', 'report.test.tsx', 'detail.ts',
           'steps.ts', 'report.ts', 'sessions.ts']] + ['plugins/panel/hooks/fixtures/%s.ts' % f for f in
           ['change', 'deliver', 'deliver-open', 'messages', 'sessions', 'tasks', 'worktrees']]
# file -> touched line ranges at HEAD (inclusive); phase 4 then phase 5
TOUCHED = {
    'plugins/panel/hooks/grammar.ts': [(9, 9), (15, 17)],
    'plugins/panel/hooks/look.ts': [(1, 1), (21, 25)],
    'plugins/panel/hooks/lines.ts': [(1, 2)],
    'plugins/panel/hooks/i18n.ts': [(1, 4), (9, 555)],
    'plugins/panel/hooks/project.ts': [(94, 159), (239, 257)],
    'plugins/panel/types/index.d.ts': [(5, 186), (320, 320)],
    'plugins/panel/.claude-plugin/plugin.json': [(4, 4)],
    '.claude-plugin/marketplace.json': [(50, 50)],
    'docs/catalog.md': [(115, 115)],
    'plugins/panel/README.md': [(38, 38)],
    'docs/coordination-design.md': [(19, 22), (163, 166), (357, 359), (391, 391), (453, 466), (502, 506), (569, 571), (573, 573)],
    'docs/openspec-flow.md': [(277, 327), (332, 332), (349, 354), (200, '`conduct-check`'), (234, '`conduct-check`'),
                              (329, 'Once planning and dependencies pass'), (333, 'the conductor first looks')],
    'docs/adr/0024-' : [(34, 34)],
}
for f in DELETED:
    TOUCHED[f] = [(1, 10**6)]

def resolve(name):
    if name.endswith('-'):
        return next(str(p) for p in sorted(ROOT.glob(name + '*.md')))
    return name

tests = [l for l in subprocess.run(['git', 'ls-files'], capture_output=True, text=True).stdout.split('\n')
         if re.search(r'\.test\.(mjs|tsx|ts|js)$|(^|/)test_[^/]*\.py$', l)]
STR = re.compile(r"'((?:[^'\\\n]|\\.){12,})'|\"((?:[^\"\\\n]|\\.){12,})\"|`((?:[^`\\$]|\\.|\$(?!\{)){12,})`")
RX = re.compile(r"(?:\(|,|=|:|\[)\s*/((?:[^/\\\n\[]|\\.|\[(?:[^\]\\\n]|\\.)*\]){6,})/([gimsuy]*)")

def unescape(s):
    return s.replace("\\'", "'").replace('\\"', '"').replace('\\`', '`').replace('\\n', '\n').replace('\\\\', '\\')

def js_to_py(rx):
    return rx.replace('(?<', '(?P<') if '(?<' in rx and '(?<=' not in rx and '(?<!' not in rx else rx

hits = []
readers = {}
for name, ranges in TOUCHED.items():
    path = resolve(name)
    if not Path(path).exists():
        print(f'MISSING TARGET {path}'); continue
    lines = Path(path).read_text(encoding='utf-8').split('\n')
    inside = set()
    phrase = {}
    for a, b in ranges:
        if isinstance(b, str):
            inside.add(a); phrase[a] = b
        else:
            inside.update(range(a, min(b, len(lines)) + 1))
    touched_lines = [(i, lines[i - 1]) for i in sorted(inside)]
    def overlaps(i, start, end):
        if i not in phrase:
            return True
        line = lines[i - 1]; k = line.find(phrase[i])
        return k >= 0 and start < k + len(phrase[i]) and end > k
    kept_text = '\n'.join((l.replace(phrase[i], '\u0000') if i in phrase else l) for i, l in enumerate(lines, 1) if i not in inside or i in phrase)
    base = Path(path).name
    stem = base.split('.')[0]
    if base in ('README.md', 'plugin.json'):
        reader = re.compile(r"panel['\"/,\s]+(README\.md|\.claude-plugin)|plugins/panel/(README\.md|\.claude-plugin)")
    else:
      reader = re.compile(re.escape(base) + '|' + r"[./]" + re.escape(stem) + r"(\.tsx?|\.d\.ts)?['\"]" + ('|0024-' if '0024' in base else '') + ("|'plugin\\.json'|plugin\\.json" if base.endswith('.json') else ''))
    for t in tests:
        if t == path:
            continue
        src = Path(t).read_text(encoding='utf-8', errors='replace')
        if not reader.search(src):
            continue
        readers.setdefault(path, set()).add(t)
        for m in STR.finditer(src):
            lit = unescape(next(g for g in m.groups() if g is not None))
            if len(lit.strip()) < 12 or '\n' in lit:
                continue
            where = [i for i, l in touched_lines if lit in l and any(overlaps(i, m_.start(), m_.end()) for m_ in re.finditer(re.escape(lit), l))]
            if where:
                hits.append((t, src.count('\n', 0, m.start()) + 1, 'string', lit[:110], path, where[:3], lit in kept_text))
        for m in RX.finditer(src):
            body, flags = m.group(1), m.group(2)
            try:
                rx = re.compile(js_to_py(body), (re.I if 'i' in flags else 0) | (re.M if 'm' in flags else 0) | (re.S if 's' in flags else 0))
            except re.error:
                continue
            if rx.search('') :
                continue
            where = [i for i, l in touched_lines if any(overlaps(i, m_.start(), m_.end()) for m_ in rx.finditer(l))]
            if where and len(body) >= 10:
                hits.append((t, src.count('\n', 0, m.start()) + 1, 'regex', '/' + body[:100] + '/', path, where[:3], bool(rx.search(kept_text))))

for t, ln, kind, lit, path, where, kept in sorted(set((h[0], h[1], h[2], h[3], h[4], tuple(h[5]), h[6]) for h in hits)):
    print(f'{t}:{ln} {kind} {"also-outside" if kept else "ONLY-IN-TOUCHED"} {path}:{",".join(map(str, where))} {lit!r}')
for p_, r_ in sorted(readers.items()):
    print(f'READERS {p_}: {" ".join(sorted(r_))}')
print(f'hits: {len(set((h[0], h[1], h[4]) for h in hits))}; test files read: {len(tests)}')
