# AC-4: the pane's argv on the real board, merged head, no suite running (lock absent), 2026-12-07
# DEVKIT_HOST=app perl -e 'alarm 120; exec @ARGV' node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR
# before = origin/main's merge-setup.mjs and roadmap-loop.mjs; after = this change's; alternated, back to back
pair1 before wall=88s rc=0 load_before=38.44 35.02 33.41 load_after=41.78 36.56 34.13
pair1 after  wall=51s rc=0 load_before=41.78 36.56 34.13 load_after=30.59 34.63 33.58
pair2 before wall=91s rc=0 load_before=30.59 34.63 33.58 load_after=31.14 33.77 33.35
pair2 after  wall=57s rc=0 load_before=31.14 33.77 33.35 load_after=21.39 30.64 32.21
JSON_SAME_1 JSON_SAME_2 (cmp of the board JSON of each pair: identical bytes)
# gh calls of one run (a child_process spy counting the synchronous gh runs)
before gh_calls=93 distinct_by_args=36 gh_ms=59052
after  gh_calls=40 distinct_by_args=36 gh_ms=25137
# reference readings: base 96.4 s and revision A 80.8 s at load 2-3 (head before train 83); first reading 57 s at load 12
