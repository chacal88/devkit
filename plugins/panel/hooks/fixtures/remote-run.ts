// The real stdout of node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang en --machines <the other clone> run on 2026-12-07
// for change-state-other-machine (task 1.7, run 1 of design D-10): a project with two clones on one host, the main clone with bbb open
// and the other clone with aaa (on the roadmap) and zzz (on no roadmap) open and claimed by this machine, the machine asked through
// the real machine-probe.mjs piping the real status --json of the other clone (an ssh stand-in running it locally). Every folder is
// rewritten to /w/... and this machine's name to avel, which is what the remote cards read as. Both cards carry the state their
// machine answered (no stage results, no folder).
// Composed, not captured (panel-readable-roadmap task 3.7): `left`, `title`, `about`, `openLines`, `outsideLines` and the outside row's
// `lastCommit`.
export const REMOTE_BOARD_STDOUT = String.raw`{
  "version": 1,
  "roadmaps": [
    {
      "name": "default",
      "file": "openspec/roadmap.md",
      "archived": 0,
      "total": 2,
      "left": 2,
      "title": null,
      "about": null,
      "openLines": [
        { "id": "aaa", "title": null, "description": null, "text": "" },
        { "id": "bbb", "title": null, "description": null, "text": "" }
      ],
      "outsideLines": [],
      "places": null,
      "rounds": [
        {
          "label": "1",
          "title": "Round 1: flags",
          "delivered": 0,
          "total": 2
        }
      ],
      "groups": {
        "inProgress": [
          {
            "id": "aaa",
            "machine": "avel",
            "phases": null,
            "state": {
              "change": "aaa",
              "state": "waiting-for-owner",
              "reason": {
                "code": "grill",
                "text": "your answers about its request"
              },
              "stage": "requirements",
              "stageTitle": "Requirements (grill)",
              "phase": null,
              "stageIcon": "❓",
              "stateIcon": "🙋",
              "title": "🙋 ❓ aaa",
              "since": null,
              "script": "devkit",
              "root": null,
              "branch": "aaa",
              "stages": [
                "open",
                "requirements",
                "decisions",
                "proposal",
                "specs",
                "design",
                "tasks",
                "readiness",
                "approval",
                "implementation",
                "evidence",
                "review",
                "delivery",
                "retro"
              ]
            }
          },
          {
            "id": "bbb",
            "machine": null,
            "phases": null,
            "state": {
              "change": "bbb",
              "state": "waiting-for-owner",
              "reason": {
                "code": "grill",
                "text": "your answers about its request"
              },
              "stage": "requirements",
              "stageTitle": "Requirements (grill)",
              "phase": null,
              "stageIcon": "❓",
              "stateIcon": "🙋",
              "title": "🙋 ❓ bbb",
              "since": null,
              "script": "devkit",
              "root": "/w/bbb",
              "branch": "bbb",
              "stages": [
                "open",
                "requirements",
                "decisions",
                "proposal",
                "specs",
                "design",
                "tasks",
                "readiness",
                "approval",
                "implementation",
                "evidence",
                "review",
                "delivery",
                "retro"
              ]
            }
          }
        ],
        "ready": [],
        "waiting": [],
        "stuck": [],
        "archived": []
      }
    }
  ],
  "invalid": [],
  "outside": [
    {
      "id": "zzz",
      "machine": "avel",
      "phases": null,
      "lastCommit": "2026-12-07",
      "state": {
        "change": "zzz",
        "state": "waiting-for-owner",
        "reason": {
          "code": "grill",
          "text": "your answers about its request"
        },
        "stage": "requirements",
        "stageTitle": "Requirements (grill)",
        "phase": null,
        "stageIcon": "❓",
        "stateIcon": "🙋",
        "title": "🙋 ❓ zzz",
        "since": null,
        "script": "devkit",
        "root": null,
        "branch": "zzz",
        "stages": [
          "open",
          "requirements",
          "decisions",
          "proposal",
          "specs",
          "design",
          "tasks",
          "readiness",
          "approval",
          "implementation",
          "evidence",
          "review",
          "delivery",
          "retro"
        ]
      }
    }
  ]
}`
