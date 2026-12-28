// The real stdout of `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR` in this repository on the merged tree
// of coordination-panels (task 1.4): six roadmaps. Its two backticks (in round titles) are written as JSON's \u0060 escape, so the
// literal stays one String.raw template and JSON.parse gives the same value. roadmap-board.test.mjs (T-20) checks that its key paths
// are the ones boardJsonOf prints.
// Composed, not captured (task 5.7d): the `state` of its one in-progress row (`coordination-panels` on `panels`, D-22) is the entry of
// one real `node plugins/openspec/hooks/change-loop.mjs state --change coordination-panels --lang pt-BR` run of 2026-11-29, its root
// rewritten to /w/coordination-panels; every other value is still the capture of task 1.4 (the board before the merge of e1a8a7b7).
// Composed, not captured (board-change-outside-roadmaps task 1.5): the `outside` key is the one row of the one unfinished change no roadmap
// listed in this repository on 2026-12-06, with the keys `status --board` prints for a row whose next step it cannot read (state null).
// Composed, not captured (board-roadmap-lines-outside-block task 1.2): the default board's four `outsideLines` rows are the ticked lines with no archive folder
// of the default roadmap on this repository at the plan base; the other five boards take [], their older capture's counts leaving no line outside their groups.
// Composed, not captured (panel-readable-roadmap task 1.4): each board's `left`, `title`, `about` and `openLines` (one row per line its groups hold,
// in an order and with names made up for the panel's tests, `suite` with no name and `compozy` with `about` null) and the outside row's `lastCommit`.
export const BOARD_STDOUT = String.raw`{
  "version": 1,
  "roadmaps": [
    {
      "name": "default",
      "file": "openspec/roadmap.md",
      "archived": 69,
      "total": 74,
      "left": 1,
      "places": 4,
      "rounds": [
        {
          "label": "1",
          "title": "Round 1: ready PR without the owner in between",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "2",
          "title": "Round 2: auto-merge, opt-in per repository",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "3",
          "title": "Round 3: archive after merge",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "4",
          "title": "Round 4: conduct roadmap rounds",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "6",
          "title": "Round 6: phases as child sessions",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "7",
          "title": "Round 7: one change on request",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "8",
          "title": "Round 8: release-rebase and the CI pin",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "9",
          "title": "Round 9: reviews as a workflow, and the panel",
          "delivered": 2,
          "total": 2
        },
        {
          "label": "10",
          "title": "Round 10: evidence before review",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "12",
          "title": "Round 12: the CompozyOS loop as a kit",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "14",
          "title": "Round 14: the script and the checker",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "15",
          "title": "Round 15: the change coordinator and \u0060/devkit change\u0060",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "18b",
          "title": "Round 18b: follow-ups of the roadmap coordinator",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "18d",
          "title": "Round 18d: every session open at the start",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "17c",
          "title": "Round 17c: field fixes of 0.16.0, the rest",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "17d",
          "title": "Round 17d: merge staleness",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "17e",
          "title": "Round 17e: release conflicts at the merge of the base",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "17f",
          "title": "Round 17f: a review fixed in the plan files",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "17g",
          "title": "Round 17g: test fixtures that clean up after themselves",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "17h",
          "title": "Round 17h: delivery against a moving base",
          "delivered": 3,
          "total": 3
        },
        {
          "label": "17i",
          "title": "Round 17i: the release merge, live",
          "delivered": 1,
          "total": 2
        },
        {
          "label": "25",
          "title": "Round 25: review round tooling",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "25b",
          "title": "Round 25b: what Managed Agents teaches the engine",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "25c",
          "title": "Round 25c: a change pinned to its devkit version",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "25d",
          "title": "Round 25d: one state per change",
          "delivered": 4,
          "total": 6
        },
        {
          "label": "25e",
          "title": "Round 25e: a budget per run of a change",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "25f",
          "title": "Round 25f: a model per stage",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "16",
          "title": "Round 16: the new stage roles",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "16b",
          "title": "Round 16b: the coordinator loop fixes",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "17",
          "title": "Round 17: the delivery models",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "17b",
          "title": "Round 17b: field fixes of 0.16.0",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "18",
          "title": "Round 18: the roadmap coordinator and \u0060/devkit roadmap\u0060",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "19",
          "title": "Round 19: defining a project",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "19b",
          "title": "Round 19b: follow-ups of the project flow",
          "delivered": 3,
          "total": 3
        },
        {
          "label": "20",
          "title": "Round 20: the Jira entry",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "20c",
          "title": "Round 20c: follow-ups of the Jira entry",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "20b",
          "title": "Round 20b: live proof of the Jira entry",
          "delivered": 0,
          "total": 1
        },
        {
          "label": "21",
          "title": "Round 21: the CompozyOS driver",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "22",
          "title": "Round 22: the script driver",
          "delivered": 0,
          "total": 0
        },
        {
          "label": "22b",
          "title": "Round 22b: a study of the roadmap pane",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "23b",
          "title": "Round 23b: the delivery train",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "23c",
          "title": "Round 23c: a status bar for the run",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "26",
          "title": "Round 26: project setup",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "27",
          "title": "Round 27: debts",
          "delivered": 2,
          "total": 2
        },
        {
          "label": "28",
          "title": "Round 28: remote worker",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28b",
          "title": "Round 28b: live checks of a change on another machine",
          "delivered": 0,
          "total": 0
        },
        {
          "label": "28c",
          "title": "Round 28c: the claim of a project slice",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28d",
          "title": "Round 28d: the evidence ceiling counts consecutive failures",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28e",
          "title": "Round 28e: a fast test suite",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28f",
          "title": "Round 28f: live checks of the sessions per change on two machines",
          "delivered": 0,
          "total": 0
        },
        {
          "label": "28g",
          "title": "Round 28g: the owner's forced merge",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28h",
          "title": "Round 28h: live checks of a model per stage",
          "delivered": 0,
          "total": 0
        },
        {
          "label": "28i",
          "title": "Round 28i: the first live train",
          "delivered": 0,
          "total": 0
        },
        {
          "label": "28k",
          "title": "Round 28k: follow-ups of loop-place-and-evidence",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28j",
          "title": "Round 28j: private temp folders in tests",
          "delivered": 0,
          "total": 1
        },
        {
          "label": "28l",
          "title": "Round 28l: the openspec CLI by item type",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28n",
          "title": "Round 28n: follow-ups of run-status-bar",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28o",
          "title": "Round 28o: follow-ups of forced-merge-path",
          "delivered": 0,
          "total": 0
        },
        {
          "label": "28m",
          "title": "Round 28m: redacted real-run proofs",
          "delivered": 0,
          "total": 0
        },
        {
          "label": "28p",
          "title": "Round 28p: follow-ups of coordinator-loop-fixes",
          "delivered": 3,
          "total": 3
        },
        {
          "label": "28q",
          "title": "Round 28q: follow-ups of project-setup",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28r",
          "title": "Round 28r: follow-ups of release-at-merge",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "28s",
          "title": "Round 28s: follow-ups of selective-tests-by-map",
          "delivered": 1,
          "total": 1
        },
        {
          "label": "29",
          "title": "Round 29: a fast suite, named roadmaps, and a conductor that needs no session per change",
          "delivered": 3,
          "total": 3
        },
        {
          "label": "30",
          "title": "Round 30: loop fixes found in round 29",
          "delivered": 1,
          "total": 1
        }
      ],
      "groups": {
        "inProgress": [],
        "ready": [
          {
            "id": "jira-entry-live"
          }
        ],
        "waiting": [],
        "stuck": [],
        "archived": [
          "split-roadmaps",
          "multi-roadmaps",
          "fast-suite",
          "readiness-after-plan-fix",
          "test-map-hub-links",
          "forced-merge-release-edit",
          "review-owner-rounds",
          "review-writer-text",
          "release-merge-manifest-fields",
          "train-empty-failure-text",
          "state-listing-speed",
          "openspec-type-flag",
          "loop-place-and-evidence-followups",
          "blocked-why-held",
          "project-setup",
          "coordinator-loop-fixes",
          "archive-release-pin",
          "forced-merge-path",
          "suite-speed",
          "stage-ceiling-consecutive",
          "project-slice-claim",
          "run-status-bar",
          "delivery-train",
          "roadmap-panel-study",
          "compozy-driver",
          "jira-entry-followups",
          "loop-place-and-evidence",
          "own-pr-archive-paths",
          "stage-models",
          "state-skips-unlocated",
          "stale-only-on-own-files",
          "release-merge-leftovers",
          "post-merge-validate",
          "fresh-base-check",
          "remote-worker",
          "gh-version-check",
          "commit-attribution",
          "jira-entry",
          "delivery-models",
          "change-budget",
          "change-state",
          "change-version-pin",
          "test-fixture-cleanup",
          "review-openspec-fix",
          "release-merge-conflict",
          "roadmap-sessions-upfront",
          "project-phases-followups",
          "project-phases",
          "stage-roles",
          "managed-agents-study",
          "review-writer-prompt",
          "merge-staleness-first-parent",
          "roadmap-coordinator-followups",
          "roadmap-coordinator",
          "coordinator-field-fixes",
          "merge-setup-field-fixes",
          "change-coordinator",
          "flow-script-checker",
          "compozy-loop-v2",
          "evidence-before-review",
          "panel-conduct-view",
          "review-workflow",
          "release-rebase-pin",
          "conduct-one-change",
          "conduct-sessions",
          "conduct-rounds",
          "archive-after-merge",
          "auto-merge",
          "ship-modes"
        ]
      },
      "outsideLines": [
        {
          "id": "evidence-attempts-by-failure",
          "kind": "ticked",
          "text": "marcada no roadmap, mas não arquivada"
        },
        {
          "id": "own-files-by-content",
          "kind": "ticked",
          "text": "marcada no roadmap, mas não arquivada"
        },
        {
          "id": "release-pin-is-a-release-file",
          "kind": "ticked",
          "text": "marcada no roadmap, mas não arquivada"
        },
        {
          "id": "test-private-tmpdir",
          "kind": "ticked",
          "text": "marcada no roadmap, mas não arquivada"
        }
      ],
      "title": "General",
      "about": "The history of the first rounds.",
      "openLines": [
        {"id": "jira-entry-live", "title": "Live proof: the Jira entry", "description": "Read a real Jira task and write once on a test task you name.", "text": "read a real Jira task through the session's connector"}
      ]
    },
    {
      "name": "compozy",
      "file": "openspec/roadmaps/compozy.md",
      "archived": 0,
      "total": 1,
      "left": 1,
      "places": null,
      "rounds": [
        {
          "label": "21b",
          "title": "Round 21b: the CompozyOS driver's dogfood",
          "delivered": 0,
          "total": 1
        }
      ],
      "groups": {
        "inProgress": [],
        "ready": [],
        "waiting": [],
        "stuck": [
          {
            "id": "compozy-driver-gaps",
            "reason": "a pasta dela está num branch com outro nome"
          }
        ],
        "archived": []
      },
      "outsideLines": [],
      "title": "CompozyOS",
      "about": null,
      "openLines": [
        {"id": "compozy-driver-gaps", "title": null, "description": null, "text": "the gaps the dogfood found"}
      ]
    },
    {
      "name": "coordinator",
      "file": "openspec/roadmaps/coordinator.md",
      "archived": 0,
      "total": 3,
      "left": 3,
      "places": null,
      "rounds": [
        {
          "label": "24",
          "title": "Round 24: the cleanup",
          "delivered": 0,
          "total": 1
        },
        {
          "label": "29",
          "title": "Round 29: a fast suite, named roadmaps, and a conductor that needs no session per change",
          "delivered": 0,
          "total": 2
        }
      ],
      "groups": {
        "inProgress": [],
        "ready": [
          {
            "id": "roadmap-named-nits"
          }
        ],
        "waiting": [
          {
            "id": "coordination-cleanup",
            "waitsFor": "coordination-panels"
          }
        ],
        "stuck": [
          {
            "id": "helper-conductor",
            "reason": "a pasta dela está num branch com outro nome"
          }
        ],
        "archived": []
      },
      "outsideLines": [],
      "title": "Coordination",
      "about": "Running several changes at once.",
      "openLines": [
        {"id": "helper-conductor", "title": null, "description": null, "text": ""},
        {"id": "coordination-cleanup", "title": null, "description": null, "text": ""},
        {"id": "roadmap-named-nits", "title": null, "description": null, "text": ""}
      ]
    },
    {
      "name": "panels",
      "file": "openspec/roadmaps/panels.md",
      "archived": 0,
      "total": 2,
      "left": 2,
      "places": null,
      "rounds": [
        {
          "label": "23",
          "title": "Round 23: the panels",
          "delivered": 0,
          "total": 1
        },
        {
          "label": "29",
          "title": "Round 29: a fast suite, named roadmaps, and a conductor that needs no session per change",
          "delivered": 0,
          "total": 1
        }
      ],
      "groups": {
        "inProgress": [
          {
            "id": "coordination-panels",
            "machine": null,
            "phases": 6,
            "state": {
              "change": "coordination-panels",
              "state": "running",
              "reason": {
                "code": "ready",
                "text": "pronta, esperando alguém continuar"
              },
              "stage": "implementation",
              "stageTitle": "Implementação",
              "phase": 5,
              "stageIcon": "🛠️",
              "stateIcon": null,
              "title": "🛠️ coordination-panels",
              "since": null,
              "script": "devkit",
              "root": "/w/coordination-panels",
              "branch": "coordination-panels",
              "stages": [
                "open",
                "requirements",
                "mockup",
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
        "ready": [
          {
            "id": "status-roadmap-of-open-change"
          }
        ],
        "waiting": [],
        "stuck": [],
        "archived": []
      },
      "outsideLines": [],
      "title": "Panel",
      "about": "The side panel.",
      "openLines": [
        {"id": "coordination-panels", "title": "Read-only panels", "description": null, "text": "read-only panels for the coordinator"},
        {"id": "status-roadmap-of-open-change", "title": null, "description": null, "text": ""}
      ]
    },
    {
      "name": "suite",
      "file": "openspec/roadmaps/suite.md",
      "archived": 0,
      "total": 4,
      "left": 4,
      "places": null,
      "rounds": [
        {
          "label": "28t",
          "title": "Round 28t: follow-ups of state-listing-speed",
          "delivered": 0,
          "total": 1
        },
        {
          "label": "29",
          "title": "Round 29: a fast suite, named roadmaps, and a conductor that needs no session per change",
          "delivered": 0,
          "total": 3
        }
      ],
      "groups": {
        "inProgress": [],
        "ready": [
          {
            "id": "own-files-scan-tests"
          },
          {
            "id": "slow-files-split-2"
          },
          {
            "id": "acceptance-ids-from-list-items"
          },
          {
            "id": "test-map-named-roadmaps"
          }
        ],
        "waiting": [],
        "stuck": [],
        "archived": []
      },
      "outsideLines": [],
      "title": null,
      "about": null,
      "openLines": [
        {"id": "own-files-scan-tests", "title": null, "description": null, "text": ""},
        {"id": "slow-files-split-2", "title": null, "description": null, "text": ""},
        {"id": "acceptance-ids-from-list-items", "title": null, "description": null, "text": ""},
        {"id": "test-map-named-roadmaps", "title": null, "description": null, "text": ""}
      ]
    },
    {
      "name": "train",
      "file": "openspec/roadmaps/train.md",
      "archived": 0,
      "total": 2,
      "left": 2,
      "places": null,
      "rounds": [
        {
          "label": "29",
          "title": "Round 29: a fast suite, named roadmaps, and a conductor that needs no session per change",
          "delivered": 0,
          "total": 2
        }
      ],
      "groups": {
        "inProgress": [],
        "ready": [
          {
            "id": "train-renumber-links"
          },
          {
            "id": "archive-rewrite-links"
          }
        ],
        "waiting": [],
        "stuck": [],
        "archived": []
      },
      "outsideLines": [],
      "title": "Deliveries",
      "about": "The delivery train.",
      "openLines": [
        {"id": "train-renumber-links", "title": null, "description": null, "text": ""},
        {"id": "archive-rewrite-links", "title": null, "description": null, "text": ""}
      ]
    }
  ],
  "invalid": [],
  "outside": [
    { "id": "roadmap-run-preopens-sessions", "machine": null, "phases": null, "state": null, "lastCommit": null }
  ]
}
`
