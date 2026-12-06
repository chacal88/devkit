# Proof 2.8 (b): the overlap-mediator for real, and overlap-record records it

Result: PASS on the four criteria of the task line (reply starts with the first heading, four sections in order, ends with `Outcome: mediated`; no Write/Edit/Bash call; `overlap-record` exits 0 and records a map that starts with `## Overlap map`).

First run (earlier, superseded): the reply had a preamble and a `**Key findings:**` list before `## Overlap map`, so the recorded map began with that preamble. Fix in plugins/openspec/agents/overlap-mediator.md: the Output section now says "Start your reply with the first heading: no greeting, no summary and no list before it." This run is against the fixed file.

Scratch project: /private/tmp/ovl-proof (queue a, b, c; a and b both edit `plugins/x/f.mjs#go`; the run file's `overlaps` empty, so the group is `why: new`). Raw files: /private/tmp/ovl-proof-out2/.

## The group and the brief

$ cd /private/tmp/ovl-proof && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change a --lang en --load-limit 80 > /private/tmp/ovl-proof-out2/group-b.json   (exit 0)

Group key a+b, members [a, b], shared functions [plugins/x/f.mjs#go], mediate true, why "new", moved [], prior null.

brief-b.txt: the first line `Change a (devkit script), stage overlap: mediate group a+b.` and groups[0] of that output, pretty-printed JSON.

## The real run

$ cd /private/tmp/ovl-proof && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat /private/tmp/ovl-proof-out2/brief-b.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku --max-turns 8 --output-format stream-json --verbose > /private/tmp/ovl-proof-out2/run-b.jsonl   (exit 0; session 52c499eb-76ad-480e-a15c-26ed322c1b9a)

init event: model claude-haiku-4-5-20251001, tools ["Read","Glob","Grep"]. result event: subtype success, is_error false, turns 12.

11 tool calls, names used: Read, Glob (6 Read: tasks.md of a and b twice over two path forms, roadmap.md, c/tasks.md; 5 Glob). No Write, Edit or Bash call: the names are only Read and Glob, and the init event lists only Read, Glob and Grep.

## The reply, verbatim (reply-b.md)

```
## Overlap map

| Entry | Members |
|-------|---------|
| `plugins/x/f.mjs#go` | a, b |

## Landing order

1. **a** — owns the shared function edit.
2. **b** — depends on a's implementation to extend or build on it.

Reason: a establishes the function baseline; b integrates its own requirements with a's work.

## Shared helper

`plugins/x/f.mjs#go` owned by **a**; reused by **b**.

## What moved

nothing: first map

Outcome: mediated
```

Claims, checked with a node one-liner on reply-b.md: it starts with `## Overlap map` (offset 0); the four headings are at offsets 0, 89, 312, 385 (Overlap map, Landing order, Shared helper, What moved), in the order H-10 states; the last non-blank line is `Outcome: mediated`.

## overlap-record

$ cd /private/tmp/ovl-proof && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-proof-out2/reply-b.md --lang en --load-limit 80
```
{
  "version": 1,
  "change": "a",
  "group": "a+b",
  "recorded": true
}
```
exit code: 0

The run file's `overlaps` right after it, before (c) ran (read with a node one-liner):

```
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
    "map": "## Overlap map\n\n| Entry | Members |\n|-------|---------|\n| `plugins/x/f.mjs#go` | a, b |\n\n## Landing order\n\n1. **a** — owns the shared function edit.\n2. **b** — depends on a's implementation to extend or build on it.\n\nReason: a establishes the function baseline; b integrates its own requirements with a's work.\n\n## Shared helper\n\n`plugins/x/f.mjs#go` owned by **a**; reused by **b**.\n\n## What moved\n\nnothing: first map",
    "at": "2026-12-06T14:26:44.248Z"
  }
}
```

Claim: the recorded `map` starts with `## Overlap map` (checked: startsWith is true) and ends with the What moved text; the outcome line is not stored, as before.
