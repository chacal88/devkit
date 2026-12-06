# Proof 3.5 (c): the moved case, and the superseded map kept when the group key changes

Redo for the file split: the earlier version read `prior` from the run file; this one reads it from the overlaps file beside the run file.

Result: PASS. `overlaps --change a` gives `why: moved`, `moved: ["b"]` and `prior` equal to the map recorded in (b) (compared as strings by the build script: true); the second real run replies with `## What moved` naming the new entry `plugins/x/f.mjs#stop` and ends `Outcome: mediated`; `overlap-record` exits 0 and rewrites the entry in the overlaps file. The F2 case also passes (last section): when a third change joins and the mediator's reply is cut short, the next `overlaps` call still shows the superseded map as `prior` and the overlaps file is byte-equal.

Scratch project: /private/tmp/ovl-redo-abc (the one of (b)). State before: the overlaps file holds the entry of (b) (key a+b, fingerprints a e681c934a3fb9cb1 and b e681c934a3fb9cb1, the map of (b)'s reply); the run file is untouched (489 bytes, sha256 4991daf2...). Raw files: /private/tmp/ovl-redo-out/.

## b's tasks gain a second function

$ printf -- '- [ ] 1.3 edit `plugins/x/f.mjs#stop`\n' >> /private/tmp/ovl-redo-abc/openspec/changes/b/tasks.md

openspec/changes/b/tasks.md now:

```
# Tasks

- [ ] 1.1 edit `plugins/x/f.mjs#go`
- [ ] 1.2 edit `docs/b.md`
- [ ] 1.3 edit `plugins/x/f.mjs#stop`
```

The shared entry is still `#go`; `#stop` is a function of b alone: the fingerprint of b changes.

## overlaps with the recorded map as prior

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change a --lang en --load-limit 80 > /private/tmp/ovl-redo-out/group-c.json   (exit 0)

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
            "plugins/x/f.mjs#go",
            "plugins/x/f.mjs#stop"
          ],
          "requirements": [],
          "tests": [],
          "keys": []
        }
      },
      "mediate": true,
      "why": "moved",
      "moved": [
        "b"
      ],
      "prior": "## Overlap map\n\n`plugins/x/f.mjs#go`: members a, b\n\n## Landing order\n\na first: single-purpose focus on the function.\nb second: extends scope to include documentation; can depend on a's intent.\n\n## Shared helper\n\nnone\n\n## What moved\n\nnothing: first map"
    }
  ],
  "removed": []
}

Claims: `why` is `moved`, `moved` is ["b"], `mediate` is true, and `prior` is the string recorded in (b) (equal as strings: true).

## The second real run

Brief (brief-c.txt, 915 characters): the first line `Change a (devkit script), stage overlap: mediate group a+b.` and `groups[0]` of the output above.

$ cd /private/tmp/ovl-redo-abc && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat /private/tmp/ovl-redo-out/brief-c.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku --max-turns 20 --output-format stream-json --verbose > /private/tmp/ovl-redo-out/run-c.jsonl   (exit 0; session 8d705590-c3d0-4fcc-b577-b9fbacbf01e1)

$ node check-reply.mjs /private/tmp/ovl-redo-out/reply-c.md /private/tmp/ovl-redo-out/run-c.jsonl
starts with "## Overlap map" (offset 0): true
heading offsets [0,52,210,234] in order: true
last non-blank line: "Outcome: mediated"
init: model claude-haiku-4-5-20251001 tools ["Read","Glob","Grep"] agents/slash omitted
tool calls: 9 {"Read":6,"Glob":3} Write/Edit/Bash calls: 0
result: subtype success is_error false turns 10 session 8d705590-c3d0-4fcc-b577-b9fbacbf01e1

Reply, verbatim (reply-c.md):

```
## Overlap map

`plugins/x/f.mjs#go`: members a, b

## Landing order

a first: single-purpose focus on the go function.
b second: extends scope to include stop and documentation; depends on a's intent for go.

## Shared helper

none

## What moved

b: added `plugins/x/f.mjs#stop` to its scope beyond the shared `go`.

Outcome: mediated
```

Claims: the reply starts with `## Overlap map`, has the four headings in order, its `## What moved` names b and the new entry `plugins/x/f.mjs#stop` (it does not say "nothing"), the last line is `Outcome: mediated`, and the run made no Write, Edit or Bash call.

## overlap-record

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-redo-out/reply-c.md --lang en --load-limit 80
{
  "version": 1,
  "change": "a",
  "group": "a+b",
  "recorded": true
}
exit code: 0

$ node show.mjs /private/tmp/ovl-redo-abc
listing of /private/tmp/ovl-redo-abc/.git/devkit : ["roadmap-overlaps.json","roadmap-run.json"]
run file JSON keys (26): version, session, places, stopping, asking, inflight, declared, announced, starting, held, holding, placed, updatedAt, occupied, queued, anyway, waits, task, ended, queue, claims, holds, ownerWaits, train, capacity, liveChecked
run file has an `overlaps` key: false
runFiles(cwd): [{"name":"default","file":"<project>/.git/devkit/roadmap-run.json"}]
runFiles lists the overlaps file as a run: false
overlaps file top-level keys: version, overlaps, updatedAt
overlaps file content:
{
  "version": 1,
  "overlaps": {
    "a+b": {
      "members": [
        "a",
        "b"
      ],
      "fingerprints": {
        "a": "e681c934a3fb9cb1",
        "b": "35a2350b39a41dc7"
      },
      "map": "## Overlap map\n\n`plugins/x/f.mjs#go`: members a, b\n\n## Landing order\n\na first: single-purpose focus on the go function.\nb second: extends scope to include stop and documentation; depends on a's intent for go.\n\n## Shared helper\n\nnone\n\n## What moved\n\nb: added `plugins/x/f.mjs#stop` to its scope beyond the shared `go`.",
      "at": "2026-12-06T15:36:08.657Z"
    }
  },
  "updatedAt": "2026-12-06T15:36:08.658Z"
}

hashes:
  run file      489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
  overlaps file 641 bytes, sha256 51ef6aeba62f4eb1a4c1032b4d410adc45b95346ab9413687e3ca1cd956a4ef0

The fingerprint of b changed from e681c934a3fb9cb1 to 35a2350b39a41dc7 (a unchanged); the map is the reply without its outcome line; the run file is byte-equal to before (same SHA-256).

## F2: a third change joins, the mediator's reply is cut short, the superseded map is kept

A third change, c, now also edits `plugins/x/f.mjs#go`, so the group's key changes from a+b to a+b+c.

$ printf -- '- [ ] 1.2 edit `plugins/x/f.mjs#go`\n' >> /private/tmp/ovl-redo-abc/openspec/changes/c/tasks.md

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change a --lang en --load-limit 80 > /private/tmp/ovl-redo-out/group-f2.json   (exit 0)
the one group, fields other than shared and edits: {"key":"a+b+c","members":["a","b","c"],"mediate":true,"why":"moved","moved":["c"],"prior":<the map recorded for a+b above>}, "removed": [] (prior equal to the a+b map as strings: true). The entry a+b is not deleted: no current group has that key, but the group a+b+c has no entry of its own and holds both members of it.

Digest of both files after that call (no write happened):
run file      /private/tmp/ovl-redo-abc/.git/devkit/roadmap-run.json: 489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
overlaps file /private/tmp/ovl-redo-abc/.git/devkit/roadmap-overlaps.json: 641 bytes, sha256 51ef6aeba62f4eb1a4c1032b4d410adc45b95346ab9413687e3ca1cd956a4ef0

The brief of that group (brief-f2.txt) cut to its first 310 characters, ending in the middle of a string:

```
Change a (devkit script), stage overlap: mediate group a+b+c.
{
  "key": "a+b+c",
  "members": [
    "a",
    "b",
    "c"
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
        "
```

$ cd /private/tmp/ovl-redo-abc && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat /private/tmp/ovl-redo-out/brief-f2-cut.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku --max-turns 8 --output-format stream-json --verbose > /private/tmp/ovl-redo-out/run-f2.jsonl   (exit 0; session 1892152a-73c1-4015-8d41-3444dbc529ee; success, 1 turn)

Reply (reply-f2.md): Outcome: failure — JSON input is incomplete; edits for member a cut short

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b+c --file /private/tmp/ovl-redo-out/reply-f2.md --lang en --load-limit 80
{"version":1,"error":"overlap-record: the last line of the file must be exactly Outcome: mediated","reply":"I could not read that request. Type /devkit change and what you want done, or /devkit change alone to continue."}
roadmap-loop: overlap-record: the last line of the file must be exactly Outcome: mediated
exit code: 3

$ node show.mjs /private/tmp/ovl-redo-abc digest
run file      /private/tmp/ovl-redo-abc/.git/devkit/roadmap-run.json: 489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
overlaps file /private/tmp/ovl-redo-abc/.git/devkit/roadmap-overlaps.json: 641 bytes, sha256 51ef6aeba62f4eb1a4c1032b4d410adc45b95346ab9413687e3ca1cd956a4ef0

Both files byte-equal. The NEXT `overlaps` call:

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change a --lang en --load-limit 80
{"key":"a+b+c","members":["a","b","c"],"mediate":true,"why":"moved","moved":["c"],"prior":"## Overlap map\n\n`plugins/x/f.mjs#go`: members a, b\n\n## Landing order\n\na first: single-purpose focus on the go function.\nb second: extends scope to include stop and documentation; depends on a's intent for go.\n\n## Shared helper\n\nnone\n\n## What moved\n\nb: added `plugins/x/f.mjs#stop` to its scope beyond the shared `go`."}, "removed": []

The superseded map of a+b is still the `prior` of a+b+c, nothing was removed, and the digests of both files after it are the same as above (489 bytes, 4991daf2...; 641 bytes, 51ef6aeb...). (The two outputs above were printed through a one-line node filter of the call's JSON; the complete JSON of the first call is /private/tmp/ovl-redo-out/group-f2.json.)

After this section the scratch project's c tasks were put back to `docs/c.md` alone (printf of the original file) so that proof (d) starts from group a+b; `overlaps --change a` then gave `{"key":"a+b","mediate":false,"why":null,"moved":[]}`, "removed": [] and both files were still byte-equal (same digests).
