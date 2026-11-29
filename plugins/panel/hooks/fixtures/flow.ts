// The real stdout of `node plugins/openspec/hooks/flow-check.mjs <id> --json --lang pt-BR` (task 2.1), each run with cwd the change's
// worktree as the pane runs it (D-4): `coordination-panels` (the change of fixtures/state.ts, at its implementation stage) and
// `compozy-driver-gaps` (its `mockup` stage `not-applicable`).
export const FLOW_STDOUT = String.raw`{
  "version": 1,
  "change": "coordination-panels",
  "schema": "devkit",
  "script": "current",
  "head": "33710f0e8a96b51659486f3f31172e845d7af960",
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
      "reason": "passed"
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
      "reason": "passed"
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
      "reason": "passed"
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
      "reason": "passed"
    },
    {
      "n": 5,
      "id": "proposal",
      "title": "Proposal",
      "file": "proposal.md",
      "state": "passed",
      "result": "passed",
      "attempt": 8,
      "commit": "6285ecc341d99094f2772cd59935cde872e02b7a",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 8
      },
      "reason": "passed at attempt 8"
    },
    {
      "n": 6,
      "id": "specs",
      "title": "Specs",
      "file": "specs/**/*.md",
      "state": "passed",
      "result": "passed",
      "attempt": 8,
      "commit": "6285ecc341d99094f2772cd59935cde872e02b7a",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 8
      },
      "reason": "passed at attempt 8"
    },
    {
      "n": 7,
      "id": "design",
      "title": "Design",
      "file": "design.md",
      "state": "passed",
      "result": "passed",
      "attempt": 8,
      "commit": "6285ecc341d99094f2772cd59935cde872e02b7a",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 8
      },
      "reason": "passed at attempt 8"
    },
    {
      "n": 8,
      "id": "tasks",
      "title": "Tasks",
      "file": "tasks.md",
      "state": "passed",
      "result": "passed",
      "attempt": 8,
      "commit": "6285ecc341d99094f2772cd59935cde872e02b7a",
      "role": "change-planner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 8
      },
      "reason": "passed at attempt 8"
    },
    {
      "n": 9,
      "id": "readiness",
      "title": "Plan readiness",
      "file": "readiness.md",
      "state": "passed",
      "result": "passed",
      "attempt": 12,
      "commit": "9f67b94df0ef671d44d4747f1214703e5173378c",
      "role": "plan-readiness-reviewer",
      "skills": [
        "plan-readiness-review"
      ],
      "reasonCode": "passed",
      "params": {
        "attempt": 12
      },
      "reason": "passed at attempt 12"
    },
    {
      "n": 10,
      "id": "approval",
      "title": "Owner's approval",
      "file": "approval.md",
      "state": "passed",
      "result": "passed",
      "attempt": 4,
      "commit": "1f6d63c2b720ffabcfe16ad1501a449e6a186d40",
      "role": "owner",
      "skills": [],
      "reasonCode": "passed",
      "params": {
        "attempt": 4
      },
      "reason": "passed at attempt 4"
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
        "count": 17,
        "ids": [
          "2.1",
          "2.2",
          "2.3",
          "2.9",
          "3.1",
          "3.2",
          "3.9",
          "4.1",
          "4.2",
          "4.9",
          "5.1",
          "5.2",
          "5.3",
          "5.9",
          "6.1",
          "6.2",
          "6.9"
        ]
      },
      "reason": "17 tasks pending (2.1, 2.2, 2.3, 2.9, 3.1, 3.2, 3.9, 4.1, 4.2, 4.9, 5.1, 5.2, 5.3, 5.9, 6.1, 6.2, 6.9)"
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
      "reason": "waits for stage 11"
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
      "reason": "waits for stage 12"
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
      "reason": "waits for stage 13"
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
      "reason": "waits for stage 14"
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
      "reason": "waits for stage 15"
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
      "reason": "waits for stage 16"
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
      "count": 17,
      "ids": [
        "2.1",
        "2.2",
        "2.3",
        "2.9",
        "3.1",
        "3.2",
        "3.9",
        "4.1",
        "4.2",
        "4.9",
        "5.1",
        "5.2",
        "5.3",
        "5.9",
        "6.1",
        "6.2",
        "6.9"
      ]
    },
    "reason": "17 tasks pending (2.1, 2.2, 2.3, 2.9, 3.1, 3.2, 3.9, 4.1, 4.2, 4.9, 5.1, 5.2, 5.3, 5.9, 6.1, 6.2, 6.9)",
    "progressKey": "implementation@9c10cf5974e3"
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
      "reason": "passed"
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
      "reason": "passed"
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
      "reason": "the change was already past the proposal when this stage arrived"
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
      "reason": "passed"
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
      "reason": "passed"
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
      "reason": "passed"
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
      "reason": "passed"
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
      "reason": "passed"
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
      "reason": "passed at attempt 2"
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
      "reason": "passed"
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
      "reason": "2 tasks pending (5.1, 5.2)"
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
      "reason": "waits for stage 11"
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
      "reason": "waits for stage 12"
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
      "reason": "waits for stage 13"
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
      "reason": "waits for stage 14"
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
      "reason": "waits for stage 15"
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
      "reason": "waits for stage 16"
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
    "progressKey": "implementation@1fbd7b35ec71"
  },
  "end": null,
  "previous": null,
  "flow": {
    "version": 2,
    "installed": 2,
    "pinned": true
  }
}`
