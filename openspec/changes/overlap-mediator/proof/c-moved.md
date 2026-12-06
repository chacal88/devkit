# Proof 2.8 (c): the moved case

Result: PASS. `overlaps --change a` gives `why: moved`, `moved: ["b"]` and `prior` equal to the recorded map; the second real run of the mediator replies with `## What moved` naming the new entry `plugins/x/f.mjs#stop` and ends `Outcome: mediated`; `overlap-record` exits 0.

First run (earlier, superseded): in two attempts out of two the mediator answered `Outcome: failure`, because it took `prior` (a string, the text of the recorded map) for an invalid value (it expected a JSON object or null). Fix in plugins/openspec/agents/overlap-mediator.md: Receives now says `prior` is "the text of the map recorded before, a string, or null when there is none; it is never JSON". This run is against the fixed file, once (no re-run was needed). Raw files: /private/tmp/ovl-proof-out2/.

Scratch project: /private/tmp/ovl-proof. State before: the run file holds the entry recorded in (b) (key a+b, fingerprints of a and b, the map text of (b)'s reply, which starts with `## Overlap map`).

## b's tasks gain a second function

$ cd /private/tmp/ovl-proof && printf -- '- [ ] 1.3 edit `plugins/x/f.mjs#stop`\n' >> openspec/changes/b/tasks.md

openspec/changes/b/tasks.md now:

```
# Tasks

- [ ] 1.1 edit `plugins/x/f.mjs#go`
- [ ] 1.2 edit `docs/b.md`
- [ ] 1.3 edit `plugins/x/f.mjs#stop`
```

The shared entry is still `#go`; `#stop` is a function of b alone. What the fingerprint sees is that b's set of functions changed.

## overlaps with the recorded map as prior

$ cd /private/tmp/ovl-proof && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change a --lang en --load-limit 80 > /private/tmp/ovl-proof-out2/group-c.json   (exit 0)

```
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
      "prior": "## Overlap map\n\n| Entry | Members |\n|-------|---------|\n| `plugins/x/f.mjs#go` | a, b |\n\n## Landing order\n\n1. **a** — owns the shared function edit.\n2. **b** — depends on a's implementation to extend or build on it.\n\nReason: a establishes the function baseline; b integrates its own requirements with a's work.\n\n## Shared helper\n\n`plugins/x/f.mjs#go` owned by **a**; reused by **b**.\n\n## What moved\n\nnothing: first map"
    }
  ],
  "removed": []
}
```

Claims: `why` is `moved`, `moved` is ["b"], `mediate` is true, and `prior` is the recorded map of (b), a string that starts `## Overlap map`.

## The second real run

Brief (brief-c.txt): the first line `Change a (devkit script), stage overlap: mediate group a+b.` and `groups[0]` of the output above.

$ cd /private/tmp/ovl-proof && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat /private/tmp/ovl-proof-out2/brief-c.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku --max-turns 8 --output-format stream-json --verbose > /private/tmp/ovl-proof-out2/run-c.jsonl   (exit 0; session bd8b0b98-5579-4c85-9d37-e8af8a301826)

init event: model claude-haiku-4-5-20251001, tools ["Read","Glob","Grep"]. result event: subtype success, is_error false, turns 12.

11 tool calls, names used: Read, Glob only (7 Read: tasks.md of a and b over two path forms, f.mjs over two path forms, roadmap.md; 4 Glob). No Write, Edit or Bash call.

Reply, verbatim (reply-c.md):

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

**b**: added `plugins/x/f.mjs#stop` to its edits; `plugins/x/f.mjs#go` remains a point of overlap with a.

Outcome: mediated
```

Claims: the reply starts with `## Overlap map` (offset 0), has the four headings at offsets 0, 89, 312, 385 in order, its `## What moved` names b and the new entry `plugins/x/f.mjs#stop` (it does not say "nothing"), and its last line is `Outcome: mediated`.

## overlap-record

$ cd /private/tmp/ovl-proof && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-proof-out2/reply-c.md --lang en --load-limit 80

```
{
  "version": 1,
  "change": "a",
  "group": "a+b",
  "recorded": true
}
```

exit code: 0

The run file's `overlaps` after it: fingerprint of b changed from `e681c934a3fb9cb1` to `35a2350b39a41dc7` (a unchanged), `at` is `2026-12-06T14:27:25.973Z`, and `map` is the reply without its outcome line, ending `## What moved\n\n**b**: added `plugins/x/f.mjs#stop` to its edits; `plugins/x/f.mjs#go` remains a point of overlap with a.`
