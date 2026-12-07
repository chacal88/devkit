// The real stdout of `node plugins/openspec/hooks/flow-check.mjs <id> --json --lang <lang>` (task 4.3, after task 2.1), each run
// with cwd the change's worktree as the pane runs it (D-4), each change taken twice back to back with the same answer:
// `coordination-panels` (the change of fixtures/state.ts, at its implementation stage) and `compozy-driver-gaps` (its `mockup`
// stage `not-applicable`). `FLOW_STDOUT` and `FLOW_NOT_APPLICABLE_STDOUT` with `--lang pt-BR`, the `_EN` ones with `--lang en`:
// each stage's `titleText` and `reasonText`, and `next.reasonText`, are in that language (D-19); `title` and `reason` stay English.
// The panel no longer runs `flow-check` (change-state-stage-results): it reads each stage's result in the state command's `stageResults`.
// These captures stay as the `flow-check --json` outputs the tests project stage results from, with `resultsOfCapture` below, so the
// state entries the tests build carry what the state command prints for the same change and stage.

import type { PanelsStageResult } from '../../types'

export const FLOW_STDOUT = String.raw`{
  "version": 1,
  "change": "coordination-panels",
  "schema": "devkit",
  "script": "current",
  "head": "42b684bef216396eb3e7e9c53719a0611e83f3ab",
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
      "id": "mockup",
      "title": "Screen mock-up",
      "file": "mockup.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "100d2730c1ce7818d22392f84e3829ca2084f378",
      "role": "screen-designer",
      "skills": [
        "screen-mockup"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Mock-up de tela",
      "reasonText": "passou"
    },
    {
      "n": 4,
      "id": "decisions",
      "title": "Decisions and ADRs",
      "file": "decisions.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "100d2730c1ce7818d22392f84e3829ca2084f378",
      "role": "adr-author",
      "skills": [
        "adr-authoring"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Decisões e ADRs",
      "reasonText": "passou"
    },
    {
      "n": 5,
      "id": "proposal",
      "title": "Proposal",
      "file": "proposal.md",
      "state": "passed",
      "result": "passed",
      "attempt": 13,
      "commit": "3145a6fd5b4f0ec8b5137208c149a08d33c454eb",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 13
      },
      "reason": "passed at attempt 13",
      "titleText": "Proposta",
      "reasonText": "passou na tentativa 13"
    },
    {
      "n": 6,
      "id": "specs",
      "title": "Specs",
      "file": "specs/**/*.md",
      "state": "passed",
      "result": "passed",
      "attempt": 13,
      "commit": "3145a6fd5b4f0ec8b5137208c149a08d33c454eb",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 13
      },
      "reason": "passed at attempt 13",
      "titleText": "Specs",
      "reasonText": "passou na tentativa 13"
    },
    {
      "n": 7,
      "id": "design",
      "title": "Design",
      "file": "design.md",
      "state": "passed",
      "result": "passed",
      "attempt": 13,
      "commit": "3145a6fd5b4f0ec8b5137208c149a08d33c454eb",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 13
      },
      "reason": "passed at attempt 13",
      "titleText": "Design",
      "reasonText": "passou na tentativa 13"
    },
    {
      "n": 8,
      "id": "tasks",
      "title": "Tasks",
      "file": "tasks.md",
      "state": "passed",
      "result": "passed",
      "attempt": 13,
      "commit": "3145a6fd5b4f0ec8b5137208c149a08d33c454eb",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 13
      },
      "reason": "passed at attempt 13",
      "titleText": "Tarefas",
      "reasonText": "passou na tentativa 13"
    },
    {
      "n": 9,
      "id": "readiness",
      "title": "Plan readiness",
      "file": "readiness.md",
      "state": "passed",
      "result": "passed",
      "attempt": 17,
      "commit": "e87d8a608c3710fec95f51a417fa321365027eae",
      "role": "plan-readiness-reviewer",
      "skills": [
        "plan-readiness-review"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 17
      },
      "reason": "passed at attempt 17",
      "titleText": "Revisão do plano",
      "reasonText": "passou na tentativa 17"
    },
    {
      "n": 10,
      "id": "approval",
      "title": "Owner's approval",
      "file": "approval.md",
      "state": "passed",
      "result": "passed",
      "attempt": 6,
      "commit": "ba0c406a2eae0dd9bce0c1bf6945304945dfb2fb",
      "role": "owner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 6
      },
      "reason": "passed at attempt 6",
      "titleText": "Aprovação do dono",
      "reasonText": "passou na tentativa 6"
    },
    {
      "n": 11,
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
        "count": 12,
        "ids": [
          "4.1",
          "4.2",
          "4.3",
          "4.9",
          "5.1",
          "5.2",
          "5.3",
          "5.4",
          "5.9",
          "6.1",
          "6.2",
          "6.9"
        ]
      },
      "reason": "12 tasks pending (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)",
      "titleText": "Implementação",
      "reasonText": "12 tarefas pendentes (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)"
    },
    {
      "n": 12,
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
        "n": 11
      },
      "reason": "waits for stage 11",
      "titleText": "Testes unitários",
      "reasonText": "espera a etapa 11"
    },
    {
      "n": 13,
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
        "n": 12
      },
      "reason": "waits for stage 12",
      "titleText": "Testes E2E",
      "reasonText": "espera a etapa 12"
    },
    {
      "n": 14,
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
        "n": 13
      },
      "reason": "waits for stage 13",
      "titleText": "Demonstração",
      "reasonText": "espera a etapa 13"
    },
    {
      "n": 15,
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
        "n": 14
      },
      "reason": "waits for stage 14",
      "titleText": "Revisão de código",
      "reasonText": "espera a etapa 14"
    },
    {
      "n": 16,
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
        "n": 15
      },
      "reason": "waits for stage 15",
      "titleText": "Entrega",
      "reasonText": "espera a etapa 15"
    },
    {
      "n": 17,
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
        "n": 16
      },
      "reason": "waits for stage 16",
      "titleText": "Retro e arquivo",
      "reasonText": "espera a etapa 16"
    }
  ],
  "next": {
    "n": 11,
    "stage": "implementation",
    "role": "tdd-implementer",
    "skills": [
      "test-driven-development",
      "systematic-debugging"
    ],
    "reasonCode": "tasks-pending",
    "params": {
      "count": 12,
      "ids": [
        "4.1",
        "4.2",
        "4.3",
        "4.9",
        "5.1",
        "5.2",
        "5.3",
        "5.4",
        "5.9",
        "6.1",
        "6.2",
        "6.9"
      ]
    },
    "reason": "12 tasks pending (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)",
    "progressKey": "implementation@85ddfcab9e73",
    "reasonText": "12 tarefas pendentes (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)"
  },
  "end": null,
  "previous": null,
  "flow": {
    "version": 2,
    "installed": 2,
    "pinned": true
  }
}`

export const FLOW_NOT_APPLICABLE_STDOUT = String.raw`{
  "version": 1,
  "change": "compozy-driver-gaps",
  "schema": "devkit",
  "script": "current",
  "head": "ddb051b5bc8897e96306107ff57be8a8a8ec6793",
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
      "id": "mockup",
      "title": "Screen mock-up",
      "file": "mockup.md",
      "state": "not-applicable",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "screen-designer",
      "skills": [
        "screen-mockup"
      ],
      "reasonCode": "past-point",
      "params": {
        "after": "proposal"
      },
      "reason": "the change was already past the proposal when this stage arrived",
      "titleText": "Mock-up de tela",
      "reasonText": "a change já tinha passado da etapa proposta quando esta etapa chegou"
    },
    {
      "n": 4,
      "id": "decisions",
      "title": "Decisions and ADRs",
      "file": "decisions.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "fdcf621b9e142861eddf27d48bb85ab173d3bf48",
      "role": "adr-author",
      "skills": [
        "adr-authoring"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Decisões e ADRs",
      "reasonText": "passou"
    },
    {
      "n": 5,
      "id": "proposal",
      "title": "Proposal",
      "file": "proposal.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "00482f8ce9c65560be890373f2dac9336e19d93d",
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
      "n": 6,
      "id": "specs",
      "title": "Specs",
      "file": "specs/**/*.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "00482f8ce9c65560be890373f2dac9336e19d93d",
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
      "n": 7,
      "id": "design",
      "title": "Design",
      "file": "design.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "00482f8ce9c65560be890373f2dac9336e19d93d",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Design",
      "reasonText": "passou"
    },
    {
      "n": 8,
      "id": "tasks",
      "title": "Tasks",
      "file": "tasks.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "00482f8ce9c65560be890373f2dac9336e19d93d",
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
      "n": 9,
      "id": "readiness",
      "title": "Plan readiness",
      "file": "readiness.md",
      "state": "passed",
      "result": "passed",
      "attempt": 2,
      "commit": "86eb85563a481ad9cd7670d53b71f9e8d69dc726",
      "role": "plan-readiness-reviewer",
      "skills": [
        "plan-readiness-review"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 2
      },
      "reason": "passed at attempt 2",
      "titleText": "Revisão do plano",
      "reasonText": "passou na tentativa 2"
    },
    {
      "n": 10,
      "id": "approval",
      "title": "Owner's approval",
      "file": "approval.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "05bb74178ee5e4ad0f1effce8d8b4f359fdca94b",
      "role": "owner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Aprovação do dono",
      "reasonText": "passou"
    },
    {
      "n": 11,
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
        "count": 2,
        "ids": [
          "5.1",
          "5.2"
        ]
      },
      "reason": "2 tasks pending (5.1, 5.2)",
      "titleText": "Implementação",
      "reasonText": "2 tarefas pendentes (5.1, 5.2)"
    },
    {
      "n": 12,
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
        "n": 11
      },
      "reason": "waits for stage 11",
      "titleText": "Testes unitários",
      "reasonText": "espera a etapa 11"
    },
    {
      "n": 13,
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
        "n": 12
      },
      "reason": "waits for stage 12",
      "titleText": "Testes E2E",
      "reasonText": "espera a etapa 12"
    },
    {
      "n": 14,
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
        "n": 13
      },
      "reason": "waits for stage 13",
      "titleText": "Demonstração",
      "reasonText": "espera a etapa 13"
    },
    {
      "n": 15,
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
        "n": 14
      },
      "reason": "waits for stage 14",
      "titleText": "Revisão de código",
      "reasonText": "espera a etapa 14"
    },
    {
      "n": 16,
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
        "n": 15
      },
      "reason": "waits for stage 15",
      "titleText": "Entrega",
      "reasonText": "espera a etapa 15"
    },
    {
      "n": 17,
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
        "n": 16
      },
      "reason": "waits for stage 16",
      "titleText": "Retro e arquivo",
      "reasonText": "espera a etapa 16"
    }
  ],
  "next": {
    "n": 11,
    "stage": "implementation",
    "role": "tdd-implementer",
    "skills": [
      "test-driven-development",
      "systematic-debugging"
    ],
    "reasonCode": "tasks-pending",
    "params": {
      "count": 2,
      "ids": [
        "5.1",
        "5.2"
      ]
    },
    "reason": "2 tasks pending (5.1, 5.2)",
    "progressKey": "implementation@1fbd7b35ec71",
    "reasonText": "2 tarefas pendentes (5.1, 5.2)"
  },
  "end": null,
  "previous": null,
  "flow": {
    "version": 2,
    "installed": 2,
    "pinned": true
  }
}`

export const FLOW_STDOUT_EN = String.raw`{
  "version": 1,
  "change": "coordination-panels",
  "schema": "devkit",
  "script": "current",
  "head": "42b684bef216396eb3e7e9c53719a0611e83f3ab",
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
      "titleText": "Open the change",
      "reasonText": "passed"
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
      "titleText": "Requirements (grill)",
      "reasonText": "passed"
    },
    {
      "n": 3,
      "id": "mockup",
      "title": "Screen mock-up",
      "file": "mockup.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "100d2730c1ce7818d22392f84e3829ca2084f378",
      "role": "screen-designer",
      "skills": [
        "screen-mockup"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Screen mock-up",
      "reasonText": "passed"
    },
    {
      "n": 4,
      "id": "decisions",
      "title": "Decisions and ADRs",
      "file": "decisions.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "100d2730c1ce7818d22392f84e3829ca2084f378",
      "role": "adr-author",
      "skills": [
        "adr-authoring"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Decisions and ADRs",
      "reasonText": "passed"
    },
    {
      "n": 5,
      "id": "proposal",
      "title": "Proposal",
      "file": "proposal.md",
      "state": "passed",
      "result": "passed",
      "attempt": 13,
      "commit": "3145a6fd5b4f0ec8b5137208c149a08d33c454eb",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 13
      },
      "reason": "passed at attempt 13",
      "titleText": "Proposal",
      "reasonText": "passed at attempt 13"
    },
    {
      "n": 6,
      "id": "specs",
      "title": "Specs",
      "file": "specs/**/*.md",
      "state": "passed",
      "result": "passed",
      "attempt": 13,
      "commit": "3145a6fd5b4f0ec8b5137208c149a08d33c454eb",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 13
      },
      "reason": "passed at attempt 13",
      "titleText": "Specs",
      "reasonText": "passed at attempt 13"
    },
    {
      "n": 7,
      "id": "design",
      "title": "Design",
      "file": "design.md",
      "state": "passed",
      "result": "passed",
      "attempt": 13,
      "commit": "3145a6fd5b4f0ec8b5137208c149a08d33c454eb",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 13
      },
      "reason": "passed at attempt 13",
      "titleText": "Design",
      "reasonText": "passed at attempt 13"
    },
    {
      "n": 8,
      "id": "tasks",
      "title": "Tasks",
      "file": "tasks.md",
      "state": "passed",
      "result": "passed",
      "attempt": 13,
      "commit": "3145a6fd5b4f0ec8b5137208c149a08d33c454eb",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 13
      },
      "reason": "passed at attempt 13",
      "titleText": "Tasks",
      "reasonText": "passed at attempt 13"
    },
    {
      "n": 9,
      "id": "readiness",
      "title": "Plan readiness",
      "file": "readiness.md",
      "state": "passed",
      "result": "passed",
      "attempt": 17,
      "commit": "e87d8a608c3710fec95f51a417fa321365027eae",
      "role": "plan-readiness-reviewer",
      "skills": [
        "plan-readiness-review"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 17
      },
      "reason": "passed at attempt 17",
      "titleText": "Plan readiness",
      "reasonText": "passed at attempt 17"
    },
    {
      "n": 10,
      "id": "approval",
      "title": "Owner's approval",
      "file": "approval.md",
      "state": "passed",
      "result": "passed",
      "attempt": 6,
      "commit": "ba0c406a2eae0dd9bce0c1bf6945304945dfb2fb",
      "role": "owner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 6
      },
      "reason": "passed at attempt 6",
      "titleText": "Owner's approval",
      "reasonText": "passed at attempt 6"
    },
    {
      "n": 11,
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
        "count": 12,
        "ids": [
          "4.1",
          "4.2",
          "4.3",
          "4.9",
          "5.1",
          "5.2",
          "5.3",
          "5.4",
          "5.9",
          "6.1",
          "6.2",
          "6.9"
        ]
      },
      "reason": "12 tasks pending (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)",
      "titleText": "Implementation",
      "reasonText": "12 tasks pending (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)"
    },
    {
      "n": 12,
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
        "n": 11
      },
      "reason": "waits for stage 11",
      "titleText": "Unit tests",
      "reasonText": "waits for stage 11"
    },
    {
      "n": 13,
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
        "n": 12
      },
      "reason": "waits for stage 12",
      "titleText": "E2E tests",
      "reasonText": "waits for stage 12"
    },
    {
      "n": 14,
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
        "n": 13
      },
      "reason": "waits for stage 13",
      "titleText": "Demonstration",
      "reasonText": "waits for stage 13"
    },
    {
      "n": 15,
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
        "n": 14
      },
      "reason": "waits for stage 14",
      "titleText": "Code review",
      "reasonText": "waits for stage 14"
    },
    {
      "n": 16,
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
        "n": 15
      },
      "reason": "waits for stage 15",
      "titleText": "Delivery",
      "reasonText": "waits for stage 15"
    },
    {
      "n": 17,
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
        "n": 16
      },
      "reason": "waits for stage 16",
      "titleText": "Retro and archive",
      "reasonText": "waits for stage 16"
    }
  ],
  "next": {
    "n": 11,
    "stage": "implementation",
    "role": "tdd-implementer",
    "skills": [
      "test-driven-development",
      "systematic-debugging"
    ],
    "reasonCode": "tasks-pending",
    "params": {
      "count": 12,
      "ids": [
        "4.1",
        "4.2",
        "4.3",
        "4.9",
        "5.1",
        "5.2",
        "5.3",
        "5.4",
        "5.9",
        "6.1",
        "6.2",
        "6.9"
      ]
    },
    "reason": "12 tasks pending (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)",
    "progressKey": "implementation@85ddfcab9e73",
    "reasonText": "12 tasks pending (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)"
  },
  "end": null,
  "previous": null,
  "flow": {
    "version": 2,
    "installed": 2,
    "pinned": true
  }
}`

export const FLOW_NOT_APPLICABLE_STDOUT_EN = String.raw`{
  "version": 1,
  "change": "compozy-driver-gaps",
  "schema": "devkit",
  "script": "current",
  "head": "ddb051b5bc8897e96306107ff57be8a8a8ec6793",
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
      "titleText": "Open the change",
      "reasonText": "passed"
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
      "titleText": "Requirements (grill)",
      "reasonText": "passed"
    },
    {
      "n": 3,
      "id": "mockup",
      "title": "Screen mock-up",
      "file": "mockup.md",
      "state": "not-applicable",
      "result": null,
      "attempt": null,
      "commit": null,
      "role": "screen-designer",
      "skills": [
        "screen-mockup"
      ],
      "reasonCode": "past-point",
      "params": {
        "after": "proposal"
      },
      "reason": "the change was already past the proposal when this stage arrived",
      "titleText": "Screen mock-up",
      "reasonText": "the change was already past the proposal when this stage arrived"
    },
    {
      "n": 4,
      "id": "decisions",
      "title": "Decisions and ADRs",
      "file": "decisions.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "fdcf621b9e142861eddf27d48bb85ab173d3bf48",
      "role": "adr-author",
      "skills": [
        "adr-authoring"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Decisions and ADRs",
      "reasonText": "passed"
    },
    {
      "n": 5,
      "id": "proposal",
      "title": "Proposal",
      "file": "proposal.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "00482f8ce9c65560be890373f2dac9336e19d93d",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Proposal",
      "reasonText": "passed"
    },
    {
      "n": 6,
      "id": "specs",
      "title": "Specs",
      "file": "specs/**/*.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "00482f8ce9c65560be890373f2dac9336e19d93d",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Specs",
      "reasonText": "passed"
    },
    {
      "n": 7,
      "id": "design",
      "title": "Design",
      "file": "design.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "00482f8ce9c65560be890373f2dac9336e19d93d",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Design",
      "reasonText": "passed"
    },
    {
      "n": 8,
      "id": "tasks",
      "title": "Tasks",
      "file": "tasks.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "00482f8ce9c65560be890373f2dac9336e19d93d",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Tasks",
      "reasonText": "passed"
    },
    {
      "n": 9,
      "id": "readiness",
      "title": "Plan readiness",
      "file": "readiness.md",
      "state": "passed",
      "result": "passed",
      "attempt": 2,
      "commit": "86eb85563a481ad9cd7670d53b71f9e8d69dc726",
      "role": "plan-readiness-reviewer",
      "skills": [
        "plan-readiness-review"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 2
      },
      "reason": "passed at attempt 2",
      "titleText": "Plan readiness",
      "reasonText": "passed at attempt 2"
    },
    {
      "n": 10,
      "id": "approval",
      "title": "Owner's approval",
      "file": "approval.md",
      "state": "passed",
      "result": "passed",
      "attempt": 1,
      "commit": "05bb74178ee5e4ad0f1effce8d8b4f359fdca94b",
      "role": "owner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 1
      },
      "reason": "passed",
      "titleText": "Owner's approval",
      "reasonText": "passed"
    },
    {
      "n": 11,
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
        "count": 2,
        "ids": [
          "5.1",
          "5.2"
        ]
      },
      "reason": "2 tasks pending (5.1, 5.2)",
      "titleText": "Implementation",
      "reasonText": "2 tasks pending (5.1, 5.2)"
    },
    {
      "n": 12,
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
        "n": 11
      },
      "reason": "waits for stage 11",
      "titleText": "Unit tests",
      "reasonText": "waits for stage 11"
    },
    {
      "n": 13,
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
        "n": 12
      },
      "reason": "waits for stage 12",
      "titleText": "E2E tests",
      "reasonText": "waits for stage 12"
    },
    {
      "n": 14,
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
        "n": 13
      },
      "reason": "waits for stage 13",
      "titleText": "Demonstration",
      "reasonText": "waits for stage 13"
    },
    {
      "n": 15,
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
        "n": 14
      },
      "reason": "waits for stage 14",
      "titleText": "Code review",
      "reasonText": "waits for stage 14"
    },
    {
      "n": 16,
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
        "n": 15
      },
      "reason": "waits for stage 15",
      "titleText": "Delivery",
      "reasonText": "waits for stage 15"
    },
    {
      "n": 17,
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
        "n": 16
      },
      "reason": "waits for stage 16",
      "titleText": "Retro and archive",
      "reasonText": "waits for stage 16"
    }
  ],
  "next": {
    "n": 11,
    "stage": "implementation",
    "role": "tdd-implementer",
    "skills": [
      "test-driven-development",
      "systematic-debugging"
    ],
    "reasonCode": "tasks-pending",
    "params": {
      "count": 2,
      "ids": [
        "5.1",
        "5.2"
      ]
    },
    "reason": "2 tasks pending (5.1, 5.2)",
    "progressKey": "implementation@1fbd7b35ec71",
    "reasonText": "2 tasks pending (5.1, 5.2)"
  },
  "end": null,
  "previous": null,
  "flow": {
    "version": 2,
    "installed": 2,
    "pinned": true
  }
}`

/** The fields of a capture's stage that a state's `stageResults` item keeps. */
type CaptureStage = {
  id: string
  titleText: string
  file: string | null
  state: string
  result: string | null
  attempt: number | null
  role: string
  skills: string[]
  reasonCode: string
  reasonText: string
}

/** The stage results of a capture for the stage ids `ids`: the capture's stages whose id is in `ids`, in the capture's order, as the state command prints them. */
export const resultsOfCapture = (stdout: string, ids: readonly string[]): PanelsStageResult[] =>
  (JSON.parse(stdout) as { stages: CaptureStage[] }).stages
    .filter(s => ids.includes(s.id))
    .map(s => ({
      id: s.id,
      title: s.titleText,
      file: s.file,
      state: s.state,
      result: s.result,
      attempt: s.attempt,
      role: s.role,
      skills: s.skills,
      reasonCode: s.reasonCode,
      reason: s.reasonText,
    }))
