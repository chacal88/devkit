# Gate 2.9: the one failing test

`gate-2.9.txt` (`node scripts/test-suite.mjs --own-files --concurrency=2`, load 0.77 at the start)
ends `suite: 34 files, 3745 tests, 3744 pass, 1 fail, 1872.9s, concurrency 2`. The one failure is
`flow-check AC-9: it runs with only node, git, openspec and a fake gh on PATH`
(`plugins/openspec/hooks/flow-check.test.mjs:1545`), which this change does not touch.

Cause: the run had `/home/kaue/repos/psim-kernel/node_modules/.bin` first on PATH, whose `openspec`
is a `#!/bin/sh` shim calling `dirname` and `sed`; the test links only `node`, `git`, `openspec`
and `gh` into its PATH, so the shim prints no version. The same test passes with the openspec
installed under fnm's node v26 (a plain node script) linked first on PATH.

Rerun of the whole file with that openspec: `gate-2.9-flow-check-rerun.txt`,
`# tests 177`, `# pass 177`, `# fail 0` (load 1.68 at the start). `python3 scripts/check.py`
was not reached by the `&&` of the gate and was run on its own: all checks passed.
