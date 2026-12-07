// The real stdout of `node plugins/openspec/hooks/change-loop.mjs state --change <id> --lang pt-BR` in this repository on the merged
// tree of coordination-panels (task 2.1), keyed by id as the view holds them (D-5); every `root` rewritten to `/w/<name>`.
// `coordination-panels` is the one id of fixtures/board.ts's `groups.inProgress` and has `stages`; `compozy-driver-gaps` (a stuck
// line of the `compozy` board, its worktree on branch `compozy-driver-gaps-mac-proof`) is the tree's change with no `stages`.
// `stageResults` was added in change-state-stage-results: the tree these were taken from is archived, so the field is the projection of
// `FLOW_STDOUT` (fixtures/flow.ts, the `flow-check` capture of the same change at the same stage) for the entry's 15 `stages`, in the ten
// keys of the state command (`titleText` as `title`, `reasonText` as `reason`); `compozy-driver-gaps` has none, so its field is null.
export const STATE_STDOUT: Readonly<Record<'coordination-panels' | 'compozy-driver-gaps', string>> = {
  'coordination-panels': String.raw`{
  "version": 1,
  "changes": [
    {
      "change": "coordination-panels",
      "state": "running",
      "reason": {
        "code": "ready",
        "text": "pronta, esperando alguém continuar"
      },
      "stage": "implementation",
      "stageTitle": "Implementação",
      "phase": 2,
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
          "id": "mockup",
          "title": "Mock-up de tela",
          "file": "mockup.md",
          "state": "passed",
          "result": "passed",
          "attempt": 1,
          "role": "screen-designer",
          "skills": [
            "screen-mockup"
          ],
          "reasonCode": "passed",
          "reason": "passou"
        },
        {
          "id": "decisions",
          "title": "Decisões e ADRs",
          "file": "decisions.md",
          "state": "passed",
          "result": "passed",
          "attempt": 1,
          "role": "adr-author",
          "skills": [
            "adr-authoring"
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
          "attempt": 13,
          "role": "change-planner",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou na tentativa 13"
        },
        {
          "id": "specs",
          "title": "Specs",
          "file": "specs/**/*.md",
          "state": "passed",
          "result": "passed",
          "attempt": 13,
          "role": "change-planner",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou na tentativa 13"
        },
        {
          "id": "design",
          "title": "Design",
          "file": "design.md",
          "state": "passed",
          "result": "passed",
          "attempt": 13,
          "role": "change-planner",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou na tentativa 13"
        },
        {
          "id": "tasks",
          "title": "Tarefas",
          "file": "tasks.md",
          "state": "passed",
          "result": "passed",
          "attempt": 13,
          "role": "change-planner",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou na tentativa 13"
        },
        {
          "id": "readiness",
          "title": "Revisão do plano",
          "file": "readiness.md",
          "state": "passed",
          "result": "passed",
          "attempt": 17,
          "role": "plan-readiness-reviewer",
          "skills": [
            "plan-readiness-review"
          ],
          "reasonCode": "passed",
          "reason": "passou na tentativa 17"
        },
        {
          "id": "approval",
          "title": "Aprovação do dono",
          "file": "approval.md",
          "state": "passed",
          "result": "passed",
          "attempt": 6,
          "role": "owner",
          "skills": [],
          "reasonCode": "passed",
          "reason": "passou na tentativa 6"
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
          "reason": "12 tarefas pendentes (4.1, 4.2, 4.3, 4.9, 5.1, 5.2, 5.3, 5.4, 5.9, 6.1, 6.2, 6.9)"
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
          "reason": "espera a etapa 13"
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
          "reason": "espera a etapa 14"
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
          "reason": "espera a etapa 15"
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
          "reason": "espera a etapa 16"
        }
      ]
    }
  ]
}`,
  'compozy-driver-gaps': String.raw`{
  "version": 1,
  "changes": [
    {
      "change": "compozy-driver-gaps",
      "state": "running",
      "reason": {
        "code": "ready",
        "text": "pronta, esperando alguém continuar"
      },
      "stage": null,
      "stageTitle": null,
      "phase": null,
      "stageIcon": null,
      "stateIcon": null,
      "title": null,
      "since": null,
      "script": null,
      "root": "/w/compozy-driver-gaps-mac-proof",
      "branch": "compozy-driver-gaps-mac-proof",
      "stages": null,
      "stageResults": null
    }
  ]
}`,
}
