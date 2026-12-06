// The real stdout of `node plugins/openspec/hooks/change-loop.mjs state --change <id> --lang pt-BR` in this repository on the merged
// tree of coordination-panels (task 2.1), keyed by id as the view holds them (D-5); every `root` rewritten to `/w/<name>`.
// `coordination-panels` is the one id of fixtures/board.ts's `groups.inProgress` and has `stages`; `compozy-driver-gaps` (a stuck
// line of the `compozy` board, its worktree on branch `compozy-driver-gaps-mac-proof`) is the tree's change with no `stages`.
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
      "stages": null
    }
  ]
}`,
}
