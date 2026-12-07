// The real stdout of `node plugins/openspec/hooks/change-loop.mjs state --change change-state-stage-results --lang pt-BR` and of
// `node plugins/openspec/hooks/flow-check.mjs change-state-stage-results --json --lang pt-BR`, taken back to back (each twice, with the
// same answer) in this change's own worktree during its implementation stage (task 2.1, 2026-12-06), every root and home folder rewritten to
// `/w/change-state-stage-results`. The state's `stageResults` and the flow's stages are of the same moment (AC-7).
export const REAL_STATE_STDOUT = String.raw`{
  "version": 1,
  "changes": [
    {
      "change": "change-state-stage-results",
      "state": "running",
      "reason": null,
      "stage": "implementation",
      "stageTitle": "Implementação",
      "phase": 2,
      "stageIcon": "🛠️",
      "stateIcon": null,
      "title": "🛠️ change-state-stage-results",
      "since": null,
      "script": "devkit-lite",
      "root": "/w/change-state-stage-results",
      "branch": "change-state-stage-results",
      "stages": [
        "open",
        "requirements",
        "proposal",
        "specs",
        "tasks",
        "implementation",
        "evidence",
        "review",
        "delivery",
        "retro"
      ],
      "stageResults": [
        {
          "id": "open",
          "title": "Abrir a change",
          "file": null,
          "state": "passed",
          "result": null,
          "attempt": null,
          "role": "change-coordinator",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou"
        },
        {
          "id": "requirements",
          "title": "Requisitos (grill)",
          "file": "requirements.md",
          "state": "passed",
          "result": "passed",
          "attempt": 1,
          "role": "change-coordinator",
          "skills": [
            "requirements-grill"
          ],
          "reasonCode": "passed",
          "reason": "passou"
        },
        {
          "id": "proposal",
          "title": "Proposta",
          "file": "proposal.md",
          "state": "passed",
          "result": "passed",
          "attempt": 1,
          "role": "change-planner",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou"
        },
        {
          "id": "specs",
          "title": "Specs",
          "file": "specs/**/*.md",
          "state": "passed",
          "result": "passed",
          "attempt": 1,
          "role": "change-planner",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou"
        },
        {
          "id": "tasks",
          "title": "Tarefas",
          "file": "tasks.md",
          "state": "passed",
          "result": "passed",
          "attempt": 1,
          "role": "change-planner",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou"
        },
        {
          "id": "implementation",
          "title": "Implementação",
          "file": null,
          "state": "pending",
          "result": null,
          "attempt": null,
          "role": "tdd-implementer",
          "skills": [
            "test-driven-development",
            "systematic-debugging"
          ],
          "reasonCode": "tasks-pending",
          "reason": "7 tarefas pendentes (2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.9)"
        },
        {
          "id": "evidence",
          "title": "Demonstração",
          "file": "evidence.md",
          "state": "blocked",
          "result": null,
          "attempt": null,
          "role": "pr-verifier",
          "skills": [],
          "reasonCode": "waits-for",
          "reason": "espera a etapa 8"
        },
        {
          "id": "review",
          "title": "Revisão de código",
          "file": "review.md",
          "state": "blocked",
          "result": null,
          "attempt": null,
          "role": "review-bench",
          "skills": [
            "review-change"
          ],
          "reasonCode": "waits-for",
          "reason": "espera a etapa 9"
        },
        {
          "id": "delivery",
          "title": "Entrega",
          "file": null,
          "state": "blocked",
          "result": null,
          "attempt": null,
          "role": "commit-and-pr",
          "skills": [
            "commit-message-guidelines"
          ],
          "reasonCode": "waits-for",
          "reason": "espera a etapa 10"
        },
        {
          "id": "retro",
          "title": "Retro e arquivo",
          "file": "retro.md",
          "state": "blocked",
          "result": null,
          "attempt": null,
          "role": "change-coordinator",
          "skills": [
            "retro"
          ],
          "reasonCode": "waits-for",
          "reason": "espera a etapa 11"
        }
      ]
    }
  ]
}`
export const REAL_FLOW_STDOUT = String.raw`{
  "version": 1,
  "change": "change-state-stage-results",
  "schema": "devkit-lite",
  "script": "current",
  "head": "2bcfe2d418ef161a30cd187bbcdb7b3218020ceb",
  "stages": [
    {
      "n": 1,
      "id": "open",
      "title": "Open the change",
      "file": null,
      "state": "passed",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "change-coordinator",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Abrir a change",
      "reasonText": "passou"
    },
    {
      "n": 2,
      "id": "requirements",
      "title": "Requirements (grill)",
      "file": "requirements.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "none",
      "role": "change-coordinator",
      "skills": [
        "requirements-grill"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Requisitos (grill)",
      "reasonText": "passou"
    },
    {
      "n": 3,
      "id": "proposal",
      "title": "Proposal",
      "file": "proposal.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "a4b3617a89d92ce44f5ec5128d0c3bca288e0500",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Proposta",
      "reasonText": "passou"
    },
    {
      "n": 4,
      "id": "specs",
      "title": "Specs",
      "file": "specs/**/*.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "a4b3617a89d92ce44f5ec5128d0c3bca288e0500",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Specs",
      "reasonText": "passou"
    },
    {
      "n": 5,
      "id": "tasks",
      "title": "Tasks",
      "file": "tasks.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "a4b3617a89d92ce44f5ec5128d0c3bca288e0500",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Tarefas",
      "reasonText": "passou"
    },
    {
      "n": 6,
      "id": "implementation",
      "title": "Implementation",
      "file": null,
      "state": "pending",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "tdd-implementer",
      "skills": [
        "test-driven-development",
        "systematic-debugging"
      ],
      "reasonCode": "tasks-pending",
      "params": {
        "count": 7,
        "ids": [
          "2.1",
          "2.2",
          "2.3",
          "2.4",
          "2.5",
          "2.6",
          "2.9"
        ]
      },
      "reason": "7 tasks pending (2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.9)",
      "titleText": "Implementação",
      "reasonText": "7 tarefas pendentes (2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.9)"
    },
    {
      "n": 7,
      "id": "unit-tests",
      "title": "Unit tests",
      "file": "unit-tests.md",
      "state": "blocked",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "test-runner",
      "skills": [
        "test-and-coverage",
        "systematic-debugging"
      ],
      "reasonCode": "waits-for",
      "params": {
        "n": 6
      },
      "reason": "waits for stage 6",
      "titleText": "Testes unitários",
      "reasonText": "espera a etapa 6"
    },
    {
      "n": 8,
      "id": "e2e-tests",
      "title": "E2E tests",
      "file": "e2e-tests.md",
      "state": "blocked",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "e2e-tester",
      "skills": [
        "e2e-testing"
      ],
      "reasonCode": "waits-for",
      "params": {
        "n": 7
      },
      "reason": "waits for stage 7",
      "titleText": "Testes E2E",
      "reasonText": "espera a etapa 7"
    },
    {
      "n": 9,
      "id": "evidence",
      "title": "Demonstration",
      "file": "evidence.md",
      "state": "blocked",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "pr-verifier",
      "skills": [],
      "reasonCode": "waits-for",
      "params": {
        "n": 8
      },
      "reason": "waits for stage 8",
      "titleText": "Demonstração",
      "reasonText": "espera a etapa 8"
    },
    {
      "n": 10,
      "id": "review",
      "title": "Code review",
      "file": "review.md",
      "state": "blocked",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "review-bench",
      "skills": [
        "review-change"
      ],
      "reasonCode": "waits-for",
      "params": {
        "n": 9
      },
      "reason": "waits for stage 9",
      "titleText": "Revisão de código",
      "reasonText": "espera a etapa 9"
    },
    {
      "n": 11,
      "id": "delivery",
      "title": "Delivery",
      "file": null,
      "state": "blocked",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "commit-and-pr",
      "skills": [
        "commit-message-guidelines"
      ],
      "reasonCode": "waits-for",
      "params": {
        "n": 10
      },
      "reason": "waits for stage 10",
      "titleText": "Entrega",
      "reasonText": "espera a etapa 10"
    },
    {
      "n": 12,
      "id": "retro",
      "title": "Retro and archive",
      "file": "retro.md",
      "state": "blocked",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "change-coordinator",
      "skills": [
        "retro"
      ],
      "reasonCode": "waits-for",
      "params": {
        "n": 11
      },
      "reason": "waits for stage 11",
      "titleText": "Retro e arquivo",
      "reasonText": "espera a etapa 11"
    }
  ],
  "next": {
    "n": 6,
    "stage": "implementation",
    "role": "tdd-implementer",
    "skills": [
      "test-driven-development",
      "systematic-debugging"
    ],
    "reasonCode": "tasks-pending",
    "params": {
      "count": 7,
      "ids": [
        "2.1",
        "2.2",
        "2.3",
        "2.4",
        "2.5",
        "2.6",
        "2.9"
      ]
    },
    "reason": "7 tasks pending (2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.9)",
    "progressKey": "implementation@dbc73b805721",
    "reasonText": "7 tarefas pendentes (2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.9)"
  },
  "end": null,
  "previous": null,
  "flow": {
    "version": 2,
    "installed": 3,
    "pinned": true
  }
}`
