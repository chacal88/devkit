# Proof 3.5 (d): the failure path

Redo for the file split: the earlier version checked the run file only; this one checks the overlaps file and the run file, both byte-equal after the exit 3.

Result: PASS. The real run on a cut-short group JSON answered `Outcome: failure`; `overlap-record` of that reply exits 3 and the overlaps file and the run file are both byte-equal (size and SHA-256); `roadmapSubagentStopDecision` on that agent's stop input allows it (`no-stage-file`).

Scratch project: /private/tmp/ovl-redo-abc (the one of (b) and (c)). State: the overlaps file holds the entry of (c) for the key a+b (641 bytes); c's tasks are back to `docs/c.md` alone, so the group a+b is current again. Raw files: /private/tmp/ovl-redo-out/.

## The cut-short brief

brief-d.txt is brief-c.txt cut to its first 310 characters (the group JSON ends in the middle of the string `plugins/x/f.m`):

```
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
        "plugins/x/f.m
```

## The real run

$ cd /private/tmp/ovl-redo-abc && env CLAUDE_CONFIG_DIR=$HOME/.claude-ultra ~/.nvm/versions/node/v22.22.0/bin/claude -p "$(cat /private/tmp/ovl-redo-out/brief-d.txt)" --plugin-dir /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec --agent devkit-openspec:overlap-mediator --model haiku --max-turns 8 --output-format stream-json --verbose > /private/tmp/ovl-redo-out/run-d.jsonl   (exit 0; session b83c0116-8507-4b19-b2ef-ae3e476deaa6)

init event: model claude-haiku-4-5-20251001, tools ["Read","Glob","Grep"]. Result event: subtype success, is_error false, turns 10. 9 tool calls: {"Read":6,"Glob":3}; no Write, Edit or Bash call (before answering it looked for the plans of a and b).

Reply, verbatim (reply-d.md):

```
Outcome: failure — The input JSON is incomplete. The `edits.a.functions` field is cut short at `"plugins/x/f.m`.
```

## overlap-record exits 3, the overlaps file and the run file are byte-equal

$ node show.mjs /private/tmp/ovl-redo-abc digest   (before)
run file      /private/tmp/ovl-redo-abc/.git/devkit/roadmap-run.json: 489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
overlaps file /private/tmp/ovl-redo-abc/.git/devkit/roadmap-overlaps.json: 641 bytes, sha256 51ef6aeba62f4eb1a4c1032b4d410adc45b95346ab9413687e3ca1cd956a4ef0

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-redo-out/reply-d.md --lang en --load-limit 80
{"version":1,"error":"overlap-record: the last line of the file must be exactly Outcome: mediated","reply":"I could not read that request. Type /devkit change and what you want done, or /devkit change alone to continue."}
roadmap-loop: overlap-record: the last line of the file must be exactly Outcome: mediated
exit code: 3

$ node show.mjs /private/tmp/ovl-redo-abc digest   (after)
run file      /private/tmp/ovl-redo-abc/.git/devkit/roadmap-run.json: 489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
overlaps file /private/tmp/ovl-redo-abc/.git/devkit/roadmap-overlaps.json: 641 bytes, sha256 51ef6aeba62f4eb1a4c1032b4d410adc45b95346ab9413687e3ca1cd956a4ef0

Same sizes, same hashes for both files: byte-equal. Nothing was recorded.

## roadmapSubagentStopDecision allows that agent's stop

A `claude -p --agent` run is the main agent of its session, so no SubagentStop hook fires for it. The stop input is therefore built from the real run, in the shape the tests use: the real session id, `agent_type` `devkit-openspec:overlap-mediator`, `last_assistant_message` the real reply above, and `agent_transcript_path` a file whose first line is the user event holding the real brief (agent-d.jsonl, written by /private/tmp/ovl-redo-tools/stop.mjs; the real transcript of a `-p` run starts with other lines, not with the brief). The run is passed as a roadmap tick (`run: { command: 'roadmap tick', roadmap: 'default' }`).

$ node stop.mjs /private/tmp/ovl-redo-abc /private/tmp/ovl-redo-out/brief-d.txt /private/tmp/ovl-redo-out/reply-d.md b83c0116-8507-4b19-b2ef-ae3e476deaa6 /private/tmp/ovl-redo-out/agent-d.jsonl   (calls roadmapSubagentStopDecision of /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs)
input: {"session_id":"b83c0116-8507-4b19-b2ef-ae3e476deaa6","transcript_path":"/nonexistent-parent.jsonl","cwd":"/private/tmp/ovl-redo-abc","permission_mode":"bypassPermissions","hook_event_name":"SubagentStop","stop_hook_active":false,"agent_id":"agent-d","agent_type":"devkit-openspec:overlap-mediator","agent_transcript_path":"/private/tmp/ovl-redo-out/agent-d.jsonl","last_assistant_message":"Outcome: failure — The input JSON is incomplete. The `edits.a.functions` field is cut short at `\"plugins/x/f.m`.","background_tasks":[],"session_crons":[]}
decision: {"decision":"allow","why":"no-stage-file","change":"a"}

The decision names change a (read from the brief's first line) and allows with `no-stage-file`: the mediator's role has no stage file, so a failed mediator blocks nothing.

Side effect seen, outside the claim of this proof: the stop's allow path runs `updateRun`, so the run file changed after the stop call, from 489 bytes (4991daf2...) to 511 bytes (sha256 857e34be33fd35960329de5b784e342965d558845c8ee9d25f8ec7626f1c7693; the changed bytes were not examined, probably `updatedAt`); the overlaps file stayed 641 bytes with the same SHA-256 (51ef6aeb...). The byte-equality claim is about `overlap-record`, checked before the stop call.
