# Proof 3.5 (a): overlaps and overlap-record on a scratch roadmap run

Redo for the file split: the earlier version of this proof read the map in the run file; this one reads it in the overlaps file beside the run file.

Scratch project: /private/tmp/ovl-redo-abc (fresh git repo, outside the worktree). Queue of the run file: a, b, c. a and b each have `plugins/x/f.mjs#go` in tasks.md (b also `docs/b.md`); c edits only `docs/c.md`. The run file was made with `emptyRun()` and `runFilePath()` of run-file.mjs (setup script /private/tmp/ovl-redo-tools/setup-abc.mjs). The overlaps file is `<git common dir>/devkit/roadmap-overlaps.json`, here /private/tmp/ovl-redo-abc/.git/devkit/roadmap-overlaps.json. "show" below is /private/tmp/ovl-redo-tools/show.mjs (lists the folder, the run file's JSON keys, `runFiles(cwd)`, the overlaps file and the size and SHA-256 of both files). Raw outputs: /private/tmp/ovl-redo-out/.

Result: PASS (every claim below has its output).

## The two files before anything is recorded

$ node show.mjs /private/tmp/ovl-redo-abc
listing of /private/tmp/ovl-redo-abc/.git/devkit : ["roadmap-run.json"]
run file JSON keys (26): version, session, places, stopping, asking, inflight, declared, announced, starting, held, holding, placed, updatedAt, occupied, queued, anyway, waits, task, ended, queue, claims, holds, ownerWaits, train, capacity, liveChecked
run file has an `overlaps` key: false
runFiles(cwd): [{"name":"default","file":"<project>/.git/devkit/roadmap-run.json"}]
runFiles lists the overlaps file as a run: false
overlaps file top-level keys: (missing)
hashes:
  run file      489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
  overlaps file missing

## overlaps (reads, writes nothing here: no stale entry)

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change a --lang en --load-limit 80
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

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change b --lang en --load-limit 80
(saved as /private/tmp/ovl-redo-out/a-overlaps-b.json; exit code 0) groups: [{"key":"a+b","mediate":true,"why":"new","moved":[],"prior":null}] (the same group, same key a+b, with the same shared and edits as for a)

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change c --lang en --load-limit 80
{
  "version": 1,
  "change": "c",
  "groups": [],
  "removed": []
}
exit code: 0

## overlap-record with a cut-short reply, before any map exists

reply-cut.md:
## Overlap map
- plugins/x/f.mjs#go: a, b

Outcome: failure — unreadable

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-redo-out/reply-cut.md --lang en --load-limit 80
{"version":1,"error":"overlap-record: the last line of the file must be exactly Outcome: mediated","reply":"I could not read that request. Type /devkit change and what you want done, or /devkit change alone to continue."}
roadmap-loop: overlap-record: the last line of the file must be exactly Outcome: mediated
exit code: 3

This call was made before the two files were hashed (a slip of order); the byte-equal check with both files present, hashed before and after, is the last section.

## overlap-record with a sample reply

reply-ok.md:
## Overlap map
- plugins/x/f.mjs#go: a, b

## Landing order
a first

Outcome: mediated

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-redo-out/reply-ok.md --lang en --load-limit 80
{
  "version": 1,
  "change": "a",
  "group": "a+b",
  "recorded": true
}
exit code: 0

## Both files after the record: the map is in the overlaps file, the run file is untouched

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
      "map": "## Overlap map\n- plugins/x/f.mjs#go: a, b\n\n## Landing order\na first",
      "at": "2026-12-06T15:34:03.971Z"
    }
  },
  "updatedAt": "2026-12-06T15:34:03.972Z"
}

hashes:
  run file      489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
  overlaps file 380 bytes, sha256 3f2caf3658e240e86ac96d449bc809263bfef75daca62e6a6b76f361cd7bf01f

Claims: the folder lists `roadmap-overlaps.json` beside `roadmap-run.json`; the run file's 26 JSON keys hold NO `overlaps` key; `runFiles(cwd)` lists only the default run, not the overlaps file; the run file's size and SHA-256 are the same as before the record (489 bytes, 4991daf2...): `overlap-record` wrote only the overlaps file.

## overlaps --change b after a recorded (same key, mediate false, prior from the overlaps file)

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlaps --change b --lang en --load-limit 80
(groups, other fields as before) [{"key":"a+b","members":["a","b"],"mediate":false,"why":null,"moved":[],"prior":"## Overlap map\n- plugins/x/f.mjs#go: a, b\n\n## Landing order\na first"}], "removed": []

## overlap-record with a cut-short reply, both files existing: exit 3, both byte-equal

$ node show.mjs /private/tmp/ovl-redo-abc digest   (before)
run file      /private/tmp/ovl-redo-abc/.git/devkit/roadmap-run.json: 489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
overlaps file /private/tmp/ovl-redo-abc/.git/devkit/roadmap-overlaps.json: 380 bytes, sha256 3f2caf3658e240e86ac96d449bc809263bfef75daca62e6a6b76f361cd7bf01f

$ cd /private/tmp/ovl-redo-abc && node /Users/kauesantos/Documents/devkit/.claude/worktrees/overlap-mediator/plugins/openspec/hooks/roadmap-loop.mjs overlap-record --change a --group a+b --file /private/tmp/ovl-redo-out/reply-cut.md --lang en --load-limit 80
{"version":1,"error":"overlap-record: the last line of the file must be exactly Outcome: mediated","reply":"I could not read that request. Type /devkit change and what you want done, or /devkit change alone to continue."}
roadmap-loop: overlap-record: the last line of the file must be exactly Outcome: mediated
exit code: 3

$ node show.mjs /private/tmp/ovl-redo-abc digest   (after)
run file      /private/tmp/ovl-redo-abc/.git/devkit/roadmap-run.json: 489 bytes, sha256 4991daf2edc081e3bbae869f819fc3844f6273e48cd7e86d42ef694178549dbf
overlaps file /private/tmp/ovl-redo-abc/.git/devkit/roadmap-overlaps.json: 380 bytes, sha256 3f2caf3658e240e86ac96d449bc809263bfef75daca62e6a6b76f361cd7bf01f

Both files: same sizes, same SHA-256 before and after: byte-equal. Nothing was recorded.
