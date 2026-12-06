# Proof 2.8 (a): overlaps and overlap-record on a scratch roadmap run

Scratch project: /private/tmp/ovl-proof (git repo, outside the worktree). Queue of the run file: a, b, c.
a and b each have `plugins/x/f.mjs#go` in tasks.md; c edits only `docs/c.md`. Run file made with emptyRun() and runFilePath() of run-file.mjs.

## overlaps

$ cd /private/tmp/ovl-proof && node roadmap-loop.mjs overlaps --change a --lang en --load-limit 80
{
  "version": 1,
  "change": "a",
  "groups": [
    {
      "key": "a+b",
      "members": [
        "a",
        "b"
      ],
      "shared": {
        "functions": [
          "plugins/x/f.mjs#go"
        ],
        "requirements": [],
        "tests": [],
        "keys": []
      },
      "edits": {
        "a": {
          "functions": [
            "plugins/x/f.mjs#go"
          ],
          "requirements": [],
          "tests": [],
          "keys": []
        },
        "b": {
          "functions": [
            "plugins/x/f.mjs#go"
          ],
          "requirements": [],
          "tests": [],
          "keys": []
        }
      },
      "mediate": true,
      "why": "new",
      "moved": [],
      "prior": null
    }
  ],
  "removed": []
}
exit code: 0

$ cd /private/tmp/ovl-proof && node roadmap-loop.mjs overlaps --change b --lang en --load-limit 80
{
  "version": 1,
  "change": "b",
  "groups": [
    {
      "key": "a+b",
      "members": [
        "a",
        "b"
      ],
      "shared": {
        "functions": [
          "plugins/x/f.mjs#go"
        ],
        "requirements": [],
        "tests": [],
        "keys": []
      },
      "edits": {
        "a": {
          "functions": [
            "plugins/x/f.mjs#go"
          ],
          "requirements": [],
          "tests": [],
          "keys": []
        },
        "b": {
          "functions": [
            "plugins/x/f.mjs#go"
          ],
          "requirements": [],
          "tests": [],
          "keys": []
        }
      },
      "mediate": true,
      "why": "new",
      "moved": [],
      "prior": null
    }
  ],
  "removed": []
}
exit code: 0

$ cd /private/tmp/ovl-proof && node roadmap-loop.mjs overlaps --change c --lang en --load-limit 80
{
  "version": 1,
  "change": "c",
  "groups": [],
  "removed": []
}
exit code: 0

## overlap-record with a sample reply

reply-ok.md:
## Overlap map
- plugins/x/f.mjs#go: a, b

## Landing order
a first

Outcome: mediated

$ cd /private/tmp/ovl-proof && node roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-proof/reply-ok.md --lang en --load-limit 80
{
  "version": 1,
  "change": "a",
  "group": "a+b",
  "recorded": true
}
exit code: 0

Run file `overlaps` after the record:
{
  "a+b": {
    "members": [
      "a",
      "b"
    ],
    "fingerprints": {
      "a": "e681c934a3fb9cb1",
      "b": "e681c934a3fb9cb1"
    },
    "map": "## Overlap map\n- plugins/x/f.mjs#go: a, b\n\n## Landing order\na first",
    "at": "2026-12-06T12:56:33.288Z"
  }
}

## overlaps --change b after a recorded (same key, mediate false)

$ cd /private/tmp/ovl-proof && node roadmap-loop.mjs overlaps --change b --lang en --load-limit 80
{
  "version": 1,
  "change": "b",
  "groups": [
    {
      "key": "a+b",
      "members": [
        "a",
        "b"
      ],
      "shared": {
        "functions": [
          "plugins/x/f.mjs#go"
        ],
        "requirements": [],
        "tests": [],
        "keys": []
      },
      "edits": {
        "a": {
          "functions": [
            "plugins/x/f.mjs#go"
          ],
          "requirements": [],
          "tests": [],
          "keys": []
        },
        "b": {
          "functions": [
            "plugins/x/f.mjs#go"
          ],
          "requirements": [],
          "tests": [],
          "keys": []
        }
      },
      "mediate": false,
      "why": null,
      "moved": [],
      "prior": "## Overlap map\n- plugins/x/f.mjs#go: a, b\n\n## Landing order\na first"
    }
  ],
  "removed": []
}
exit code: 0

## overlap-record with a cut-short reply (last line is not `Outcome: mediated`)

reply-cut.md:
## Overlap map
- plugins/x/f.mjs#go: a, b

Outcome: failure — unreadable

$ cd /private/tmp/ovl-proof && node roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-proof/reply-cut.md --lang en --load-limit 80
{"version":1,"error":"overlap-record: the last line of the file must be exactly Outcome: mediated","reply":"I could not read that request. Type /devkit change and what you want done, or /devkit change alone to continue."}
[stderr] roadmap-loop: overlap-record: the last line of the file must be exactly Outcome: mediated
exit code: 3

Run file before: 829 bytes; after: 829 bytes; byte-equal: true
