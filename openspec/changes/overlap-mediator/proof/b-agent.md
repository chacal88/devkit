# Proof 3.5 (b): the overlap-mediator for real, and overlap-record records it in the overlaps file

Redo for the file split: the earlier version recorded the map in the run file; this one records it in the overlaps file beside the run file.

Result: PASS on the criteria of the task line (reply starts with the first heading, the four sections in order, ends with `Outcome: mediated`; no Write, Edit or Bash call; `overlap-record` exits 0 and the map is in `roadmap-overlaps.json`, not in the run file). One earlier attempt of this same run is kept below, not softened: it stopped at the harness's `--max-turns 8`.

Scratch project: /private/tmp/ovl-redo-abc, freshly made again for this proof (queue a, b, c; a and b both edit `plugins/x/f.mjs#go`; no overlaps file yet, so the group is `why: new`). Raw files: /private/tmp/ovl-redo-out/.

Login probe first (one short run): `env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "Reply with the single word: ready" --model haiku --max-turns 1` printed `ready`.

## The group and the brief

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change a --lang en --load-limit 80 > /private/tmp/ovl-redo-out/group-b.json   (exit 0)

Group key a+b, members [a, b], shared functions [plugins/x/f.mjs#go], mediate true, why "new", moved [], prior null (the same output as proof (a)).

brief-b.txt (/private/tmp/ovl-redo-tools/make-brief.mjs): the first line `Change a (devkit script), stage overlap: mediate group a+b.` and groups[0] of that output, pretty-printed JSON (606 characters):

Change a (devkit script), stage overlap: mediate group a+b.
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

## Attempt 1 (not the proof): the harness's turn cap

$ cd /private/tmp/ovl-redo-abc && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat /private/tmp/ovl-redo-out/brief-b.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku --max-turns 8 --output-format stream-json --verbose > /private/tmp/ovl-redo-out/run-b1.jsonl   (exit 1)

The result event: `"subtype":"error_max_turns","errors":["Reached maximum number of turns (8)"],"num_turns":9,"terminal_reason":"max_turns"`, session 2fc9bf16-b486-46cb-b278-f572affc721f; 14 tool calls (Read, Glob), no reply. Haiku looked for files that do not exist (readiness.md, plan.md, spec folders) until the cap of the flag `--max-turns 8` stopped it. The cap is a flag of this proof (the earlier proof ran under the same cap and finished in 12 turns), not the product's: the next run raised it to 20 and changed nothing else.

## The real run (attempt 2, the proof)

$ cd /private/tmp/ovl-redo-abc && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat /private/tmp/ovl-redo-out/brief-b.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku --max-turns 20 --output-format stream-json --verbose > /private/tmp/ovl-redo-out/run-b.jsonl   (exit 0; session 2356d282-10ac-4c88-bbdc-3da9a0413aca)

$ node check-reply.mjs /private/tmp/ovl-redo-out/reply-b.md /private/tmp/ovl-redo-out/run-b.jsonl   (/private/tmp/ovl-redo-tools/check-reply.mjs)
starts with "## Overlap map" (offset 0): true
heading offsets [0,52,194,218] in order: true
last non-blank line: "Outcome: mediated"
init: model claude-haiku-4-5-20251001 tools ["Read","Glob","Grep"] agents/slash omitted
tool calls: 16 {"Read":8,"Glob":8} Write/Edit/Bash calls: 0
result: subtype success is_error false turns 17 session 2356d282-10ac-4c88-bbdc-3da9a0413aca

Transcript evidence: the init event lists only Read, Glob and Grep; the 16 tool calls are 8 Read and 8 Glob by name; no Write, Edit or Bash call. (The first three Reads named paths under the worktree and got `File does not exist`; the run then read /private/tmp/ovl-redo-abc/openspec/changes/a/tasks.md, b/tasks.md, plugins/x/f.mjs and roadmap.md, and its Read of docs/b.md also got `File does not exist`: file errors of read-only calls, nothing written.)

## The reply, verbatim (reply-b.md; the result event's text)

```
## Overlap map

`plugins/x/f.mjs#go`: members a, b

## Landing order

a first: single-purpose focus on the function.
b second: extends scope to include documentation; can depend on a's intent.

## Shared helper

none

## What moved

nothing: first map

Outcome: mediated
```

## overlap-record

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-redo-out/reply-b.md --lang en --load-limit 80
{
  "version": 1,
  "change": "a",
  "group": "a+b",
  "recorded": true
}
exit code: 0

## The overlaps file holds the map; the run file is untouched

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
        "b": "e681c934a3fb9cb1"
      },
      "map": "## Overlap map\n\n`plugins/x/f.mjs#go`: members a, b\n\n## Landing order\n\na first: single-purpose focus on the function.\nb second: extends scope to include documentation; can depend on a's intent.\n\n## Shared helper\n\nnone\n\n## What moved\n\nnothing: first map",
      "at": "2026-12-06T15:35:21.877Z"
    }
  },
  "updatedAt": "2026-12-06T15:35:21.877Z"
}

hashes:
  run file      489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
  overlaps file 575 bytes, sha256 95bd0adfe0f102af1feac15c5c286ca9c5ed24d002b7c8a6e2c837fd965378e9

The recorded `map` starts with `## Overlap map` and is the reply without its outcome line; the run file's SHA-256 is the one it had before the run (4991daf2...).
