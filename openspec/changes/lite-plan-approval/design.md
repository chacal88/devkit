<!-- devkit-stage design result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Design

Change: `lite-plan-approval` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, the record `docs/adr/lite-plan-approval.md`, cited
`ADR [lite-plan-approval]`, status proposed).

## Context

See `proposal.md` (Why). The state this design starts from, read at `4cdd24e1`:

- `devkit-lite` is at flow version 2 (`plugins/openspec/schemas/devkit-lite/flow.json` equals
  `flows/2.json`; `scripts/released-flows.json` pins `"1"` and `"2"`; `FLOW_VERSIONS` in
  `plugins/openspec/hooks/guard.mjs` is `{ devkit: 2, 'devkit-lite': 2, 'devkit-project': 1 }`). A change
  records its version in `.openspec.yaml` (`x-devkit-flow`); no record reads as version 1 (ADR 0021).
- The full script's `approval` stage (`role: owner`, `owner: true`, `part: plan`,
  `staleAfter: ["readiness"]`) and its reader `approvalState(dir, { release })` in
  `plugins/openspec/hooks/deliver-check.mjs` tie the approval to `readiness.md`: `ok` needs
  `- Readiness:` to equal the readiness hash, and `planRevision(dir)` compares the `- Plan:` digest
  only once the work started (ADR 0024 decision 4, ADR 0034 for the release note).
- Every reader that asks for the approval gates it on a `readiness` stage:
  `collectState` (`needsReadiness`), `planFacts` in `conduct-check.mjs`, `recordApproval` in
  `change-loop.mjs` (refuses "the plan has no readiness.md to approve"), `violationFor` in `guard.mjs`
  (returns `null` when the change declares no `readiness`, so a lite change has code open from the
  start), and the loop's `planPart` (reaches `waiting-approval` only after `readiness`).
- The roadmap loop's gates (`gateOf`, `GATE_OF_WHY`) and the CompozyOS kit (`loop.yaml`:
  `kind == "approval"` → `ask_approval` → `record-approval` or `record-answer --gate approval`) read
  the loop's `why`, not the script, so they follow whatever `next` answers.
- Sibling changes under way edit the same files: `evidence-variant-needs-test`,
  `flow-readout-openspec-only`, `implementer-hand-off-end`, `multi-roadmaps-live-proof`,
  `guard-adrs-line-pin-order` (none has a committed diff on `main` at `4cdd24e1`). Every edit below is a
  narrow addition inside the named function; no code moves between functions or files.

## Goals / Non-Goals

**Goals:**

- One new flow version for the short script with an owner `approval` stage, and every reader taught
  the approval of the short script's flow only (D-0), without changing any result for flows 1 and 2
  of the short script, for the full script, or for any other flow that declares `approval` and no
  `readiness` (such as the `flowV2()` fixture of `version-pin.test.mjs`, a `devkit` flow with the
  readiness removed, whose code stays open and whose approval stays unread as today).
- Each edit fits inside one function, so the siblings' merges meet small, local hunks.

**Non-Goals:**

- No `readinessless` variant of the full script, no `readiness` stage on the short one.
- No change to `deliver-check --ci` (the `devkit-reviews` check), the pull-request gate, the CompozyOS
  kit files or `roadmap-loop.mjs` code.
- No migration of open changes: moving a change to flow 3 stays the owner's `change-loop.mjs flow <id>`.

## Decisions

### D-0. The rule's reach: the short script's flow only

A change is asked the short script's approval exactly when the flow it follows (`changeFlow`) has
`"script": "devkit-lite"` and declares an `approval` stage: flow version 3 on (D-1), since versions 1 and
2 declare none. Every shipped and kept flow file carries `script`, and a project's renamed copy of the
short script keeps it. A flow of another script that declares `approval` and no `readiness` (the
`devkit` flow that `flowV2()` builds in `version-pin.test.mjs:49-60`) is not reached: the guard keeps
its code open, the delivery checker reads no approval for it (`approval: null`), the conductor answers
no `approve` row and the loop's reply stays `waiting-approval`, as the tests at
`version-pin.test.mjs:314-318`, `:345-352` and `:354-363` pin today. The generic rule ("any flow with
an approval and no readiness") was refused: no requirement asks for it, `ADR [lite-plan-approval]`
decides for the short script only, and it would change the gate of flows the grill never discussed.

Two exported helpers in `plugins/openspec/hooks/guard.mjs`, right after `changeDeclaresOrInstalled`:

- `isLiteApprovalFlow(flow)`: `flow?.script === 'devkit-lite' && flow.stages.some((s) => s.id === 'approval')`.
  Pure; for the readers that already hold the flow (`artifactState` in `flow-check.mjs`, `nextAction`
  and `decide` in `change-loop.mjs`).
- `asksLiteApproval(root, dir)`: `isLiteApprovalFlow(changeFlow(root, dir).flow)`, and `false` on a
  `FlowUsageError` (fail open, ADR 0011: an unreadable flow reads as no approval stage). For the
  readers that hold only the folder (`violationFor` in `guard.mjs`, `collectState` in
  `deliver-check.mjs`, `planFacts` in `conduct-check.mjs`, `recordApproval` and `acceptDecisions` in
  `change-loop.mjs`).

Imports: `flow-check.mjs` (line 10) adds `isLiteApprovalFlow`; `deliver-check.mjs` (line 18) and
`conduct-check.mjs` (line 12) add `asksLiteApproval`; `change-loop.mjs` (line 43) adds both.

### D-1. Flow version 3 of `devkit-lite`

`plugins/openspec/schemas/devkit-lite/flows/3.json` is `flows/2.json` with `"version": 3` and one stage
inserted after `tasks`:

```json
{ "id": "approval", "source": "artifact", "file": "approval.md", "role": "owner", "owner": true, "skills": [], "part": "plan", "staleAfter": ["proposal", "specs", "tasks"], "title": { "en": "Owner's approval", "pt-BR": "Aprovação do dono" } }
```

`flow.json` becomes byte-identical to `flows/3.json`; `openspec/schemas/devkit-lite/` gets the same two
files. `scripts/released-flows.json` gains `"devkit-lite": { ..., "3": "sha256:<digest of flows/3.json>" }`
and `FLOW_VERSIONS['devkit-lite']` becomes `3`, so `change-loop.mjs open` records `x-devkit-flow: 3`.
`staleAfter` names the plan stages the short script has (the full script's approval names
`readiness`, which carries them); the mtime rule only applies before the work starts, and D-4 covers
after. ADR 0021 (a change follows the flow it records), ADR 0010 decision 6 (stages are declared, not
coded).

Alternatives: (a) edit `flows/2.json` in place: refused, it breaks the recorded digest and changes the
flow of every open lite change (AC-5). (b) a readiness stage on the short script: the owner refused it
in the grill (`requirements.md`), it is the full script.

### D-2. The schema and its template (both copies)

`schemas/devkit-lite/schema.yaml` gains an `approval` artifact after `tasks` (`generates: approval.md`,
`template: approval.md`, `requires: [ tasks ]`). Its instruction: Role owner; the conducting session
writes it only from the owner's own message; the summary shown before asking (What Changes, the
acceptance criteria, the phases, the files touched, the risks; at most 12 lines); the file's lines
`- Status: APPROVED`, `- Plan: <the plan digest the loop prints>`, `- Release note:` when the change
has one, `- Date:`, `- Owner's words:`; no `- Readiness:` line; it applies to a change on flow version
3 or later (the instruction says so, since OpenSpec lists the artifact for every lite change). The
`description` drops "no separate plan approval" and says the plan approval is asked from flow
version 3. New `templates/approval.md` with header `<!-- devkit-stage approval result=pending attempt=1 commit=none -->`,
`# Plan approval: <change-id>`, `- Status: APPROVED | not approved yet`,
`- Plan: <the plan digest the loop prints>`, `- Date:`, `- Owner's words:`.

`apply.requires` stays `[ tasks ]`. Alternative refused: `apply.requires: [ approval ]` would block
`openspec instructions apply` on every flow 1 and 2 change (OpenSpec cannot read `x-devkit-flow`); the
loop and the guard enforce the stage by flow.

### D-3. The approval reader: `approvalState(dir, { release, byPlan })`

New option `byPlan` (default `false`). With `byPlan: true` it returns
`{ status, recorded: null, readiness: null, plan, recordedPlan, [release, recordedRelease], ok }` with
`ok = status === 'APPROVED' && recordedPlan !== null && recordedPlan === plan && <release covered as today>`,
where `plan` is `planDigest(dir)` and `recordedPlan` the `- Plan:` value. The comparison holds before
and after the start, since the short script has no readiness to link plan and approval
(ADR [lite-plan-approval] decision 4). A tick changes no digest (`planDigest` already reads tasks
without their boxes) and `evidence.md` is not a plan file. A new exported helper
`planApprovalReason(a)` returns `'no recorded owner approval'` (not APPROVED, or no `- Plan:`), then
`'plan changed after approval'`, then `'release note changed after approval'`, else `null`.
The default call is untouched (the key lists pinned at `deliver-check-records.test.mjs:71` keep
holding).

Alternative refused: a new function `liteApprovalState`: duplicates the release-note and parse code
that siblings also touch; an option keeps one reader.

### D-4. The stage checker: `artifactState` in `flow-check.mjs`

One rule after the readiness `plan-revised` rule: on a flow `isLiteApprovalFlow(flow)` accepts (D-0;
`artifactState` already receives `flow`), the `approval` stage of a started change is stale
(`{ code: 'plan-revised' }`, the existing text) when `facts.planRevision?.changed` and not
`facts.postMerge`. Any other flow, `flowV2()`'s included, reads as today. Before the start, the mtime
`staleAfter` of D-1 holds as for every stage (the `tasks` entry also reads the note files, so a
`release.md` edit before the start stales it too); `computeFlow` already turns an owner stage into
`owner-pending` or `approval-stale`. `collectFlow` needs no change: it already computes `approvalOk`
and `planRevision` for any flow with an `approval` stage.

### D-5. The delivery checker: `collectState` and `nextStep` in `deliver-check.mjs`

`collectState`: `byPlan = !needsReadiness && asksLiteApproval(root, dir)` (D-0; an unreadable flow
already stops the checker at the `changeDeclares(root, dir, 'readiness')` call before it, as today);
`approval: needsReadiness ? approvalState(dir, { release }) : byPlan ? approvalState(dir, { release, byPlan: true }) : null`,
and `plan` set for either. No new state key. `nextStep`: one block after the readiness approval
block, `if (!state.needsReadiness && state.approval && !state.approval.ok) return step('stop-plan-approval', planApprovalReason(state.approval), { readiness: null, ...release, plan: state.plan?.plan ?? null, file })`;
`state.approval` is not null there only for the short script's flow, so a `flowV2()` change keeps
`approval: null`, `plan: null` and its steps.
No "work started" exemption: the short script's approval is the only link (AC-4, AC-7). The
`--ci` path (line 4192) is unchanged (non-goal).

### D-6. The conductor's planning row: `planFacts` and `planningStep` in `conduct-check.mjs`

`planFacts` reads the approval in `byPlan` mode when `asksLiteApproval(root, dir)` (D-0, fail open:
an unreadable flow reads as no approval stage); otherwise `approval` stays `needsReadiness ? approvalState(dir) : null`
as today, so a `flowV2()` change gets no `approve` row (`version-pin.test.mjs:345-352`).
`planningStep` adds `if (!f.needsReadiness && f.approval && !f.approval.ok) return step('approve', planApprovalReason(f.approval), { readiness: null, ...release, file })`.
The change-delivery spec names this row as a reader (`specs/change-delivery/spec.md`).

`planArtifactsOf` (line 160): its flow branch already leaves `approval` out of the plan files (line
167). Its schema fallback, taken when the change's flow cannot be read, leaves out only
`requirements` and `readiness` (line 178); with the new `schema.yaml` it would list `approval.md` as a
plan file the planner still owes for a lite change with an unreadable pin, and the conductor would
answer `plan`. The fallback also leaves out `approval` when `schema` is `devkit-lite` (one condition
in that filter); the fallback of every other schema lists what it lists today.

### D-7. The loop: `change-loop.mjs`

- `nextAction` (facts, about line 1745): `approval: approvalState(dir, { release, byPlan: isLiteApprovalFlow(flow) })`.
- `decide`: `approvalReply = isLiteApprovalFlow(flow) ? 'short-plan-written' : 'waiting-approval'` (not
  "no readiness stage", which would give a `flowV2()` change the short script's reply; D-0).
  `planPart` (line 1436): `finish('waiting-for-owner', 'waiting-approval', approvalReply, {}, 'approval', approvalDetail())`;
  the `why` stays `waiting-approval`, so `GATE_OF_WHY`, the roadmap loop and the CompozyOS kit route it
  as today (ADR [lite-plan-approval] decision 5). `buildPart` (lines 1545–1548):
  `again = status === 'APPROVED' && Boolean(isLiteApprovalFlow(flow) ? recordedPlan : recorded)`; the
  not-again reply uses `approvalReply`. `approvalDetail` gives `plan` and `readiness: null` on such a
  flow.
- `MESSAGES`: one key `short-plan-written` in `en` and `pt-BR` (table below). It does not start with
  `waiting-`, so `roadmap-loop.test.mjs`'s rule that every `waiting-` key is in `GATE_OF_WHY` holds.
- `recordApproval` (line 3274): `byPlan = asksLiteApproval(st.action.root, dir)` (D-0); it refuses
  "the plan has no readiness.md to approve" only when `!byPlan && !hash`, so a `flowV2()` change with
  no `readiness.md` is refused as today; it passes `readiness: byPlan ? null : hash`. `approvalText`
  (line 3252) omits `- Readiness:` when that is null.
- `acceptDecisions` (lines 2000–2009): the same `byPlan` mode, and `planApprovalReason` when it refuses.
- The guard import list (line 43) adds `isLiteApprovalFlow` and `asksLiteApproval`.

| Key | en | pt-BR |
| --- | --- | --- |
| `short-plan-written` | The plan of {id} is written. Read it and tell me whether you approve it; I go on as soon as you answer. | the same sentence in Brazilian Portuguese, with the same `{id}` |

### D-8. The guard: `violationFor` in `guard.mjs`

The helpers of D-0 (`isLiteApprovalFlow`, `asksLiteApproval`) live here, after
`changeDeclaresOrInstalled`. Line 788
(`if (!changeDeclaresOrInstalled(root, changeDir(root, ch.name), 'readiness')) return null;`) becomes
`... return liteApprovalViolation(root, ch.name);`, a new function right after `violationFor`: `null`
unless `asksLiteApproval(root, changeDir(root, ch.name))` and `readValue(approval.md, 'Status') !== 'APPROVED'`
(so a `flowV2()` change and a lite change on flow 1 or 2, or with an unreadable pin, keep code open);
otherwise the reason
`change "<id>" has no recorded plan approval (Status: <s|missing>). Product code stays closed until the owner's approval is recorded in openspec/changes/<id>/approval.md. Run: openspec status --change <id>`.
It applies to the main session and every agent (AC-2); after the approval the short script's rule of
today holds (no implementer-only limit). The `adr-author`'s early allowance for its records and the
`mainInRun` rule are untouched. The guard reads `Status` only, not the digest: staleness is the loop's
and the checkers' (ADR [lite-plan-approval] decision 3; ADR 0016 decision 2 amended). One line in the
header comment (lines 15–30).

`FLOW_VERSIONS['devkit-lite']` (line 544) becomes `3` (D-1).

### D-9. Roadmap loop and CompozyOS: no code

`roadmap-loop.mjs` asks, delegates (`record-delegated`) and records by the loop's `why`; the
CompozyOS driver routes `kind == "approval"`. Both get tests (T9, T10) and real-run cases (D-11), no
edit. The summary content of a short-script approval (no records line) is the `devkit` skill's text
(D-10).

### D-10. Documents and skills

| File | Edit |
| --- | --- |
| `docs/openspec-flow.md` | line 19 (choosing); lines 85–89 (the lite section's diagram and stage paragraph); line 91 (the lite decisions, pinned by T83); line 123 (`readerRelease` rule) and line 125 (released versions), both pinned by `guard.test.mjs:1722-1736`; the texts of all five are below. Line 519 (plan approval on disk: the lite variant, `- Plan:` only); 687 (Go-ahead); the troubleshooting table (863: a row for `has no recorded plan approval`); Limits (928) |
| `docs/roles.md` | line 49: `approval` (`devkit`, and `devkit-lite` from flow version 3) |
| `docs/compozy-kit.md` | line 147: the approval step names the short script's record (no Readiness) |
| `CONTRIBUTING.md` | line 92: a new flow version shipped by a change with a release note names no `readerRelease` (D-13) |
| `plugins/openspec/README.md` | line 19: the lite row lists `tasks` → `approval` → apply from flow version 3 |
| `plugins/openspec/skills/ship-change/SKILL.md` | line 21 (Go-ahead): flow 3 lite go-ahead is `approval.md` at `stop-plan-approval`; flows 1 and 2 keep the owner's message. Line 52 (the `stop-plan-approval` row): a lite variant (summary in five parts, no `- Readiness:` line when `next.readiness` is null), keeping every phrase the tests pin (below) |
| `plugins/openspec/skills/devkit/SKILL.md` | line 153 (Owner gates: `detail.readiness` is null on the short script, record `- Plan:` only); line 307 (the roadmap request's `## Summary` of a short-script plan names no records) |
| `docs/adr/0016-stage-roles-write-their-own-files.md` | header line `- Amended by ADR [lite-plan-approval] (lite-plan-approval.md)` and a Note in Context, as ADR 0022 carries for `train-draft-boarding` |
| `openspec/config.yaml` | line 43 (ADR list): append before the closing `)` `; ADR [lite-plan-approval] the short script asks the owner's plan approval from its flow version 3, and product code stays closed until it is recorded, amends 0016` |

The flow page's new texts (the flows 1/2 wording kept beside the flow 3 rule; none says "no separate
plan approval" or "has no plan approval of its own", which T11 and task 2.5 refuse):

- Line 19, the end of the sentence "…you choose `devkit` when the change also needs an independent plan
  review, the owner's plan approval and implementation by a dedicated agent." becomes "…you choose
  `devkit` when the change also needs an independent plan review and implementation by a dedicated
  agent; both scripts ask the owner's plan approval before the implementation, `devkit-lite` from its
  flow version 3."
- Lines 85–87, the diagram: `requirements ─▶ proposal ─▶ specs (optional) ─▶ tasks ─▶ approval (owner) ─▶ apply`,
  and one line under the fence: "The `approval` stop is in flow version 3 and later; a change on flow
  version 1 or 2 goes from `tasks` to `apply`."
- Line 89, its first sentence becomes: "The same stages as `devkit` without `mockup`, `decisions`,
  `design` and `readiness`: it has no mock-up and no decisions stage, runs the unit and E2E tests when
  the project declares their commands, starts with the requirements grill and has no readiness gate.
  From flow version 3 on it stops for the owner's plan approval once the tasks are written: the
  approval is recorded in `approval.md` from the owner's own message, with the plan's digest and no
  readiness line, product code stays closed to every agent and to the main session until it is
  recorded, and after it the main session may write the code itself. A change on flow version 1 or 2
  asks no plan approval: its go-ahead is the owner's message to ship, and the main session may write
  the code from the start." The rest of the paragraph (spec delta, `skip_specs`, evidence and reviews,
  `--schema devkit`) is unchanged.
- Line 91 (T83's sentence), its first two sentences become: "Two decisions about the short script
  were recorded here (coordinator-loop-fixes). The first, that the short script asks no plan approval
  and takes the owner's message that sends the change as its go-ahead, holds for flow versions 1 and 2
  only: from flow version 3 the short script asks the owner's plan approval (ADR [lite-plan-approval])."
  The first-spec sentence and "`devkit-lite` already accepts a capability delta." are unchanged.
- Line 123, the paragraph's last sentence gains, in the same paragraph (no blank line, so the test at
  `guard.test.mjs:1722-1736` still finds exactly two paragraphs from "A change to a `flow.json` raises
  its `version`" to "## Adopting it in a project"): "A version shipped by a change that carries a
  release note names no `readerRelease`: the change cannot name its release before the merge (ADR
  0034), and the kept file cannot change after its digest is recorded; an older reader then says to
  update devkit-openspec without naming the release." (D-13)
- Line 125, the "Released flow versions" paragraph keeps every sentence (the pinned literal "`devkit`
  and `devkit-lite` are at version 2 from devkit-openspec 0.33.0 on" stays true as the dated record of
  when both reached version 2, the way the page dates other steps "from the release of the change
  `jira-entry-followups` on") and gains, in the same paragraph, before "`devkit-project` stays at
  version 1": "`devkit-lite` is at version 3 from the release of the change `lite-plan-approval` on:
  version 3 adds the owner's `approval` stage after `tasks`, and every other stage is as in version 2;
  a `devkit-lite` change opened from that release on records `x-devkit-flow: 3`, and one on version 1
  or 2 is asked no plan approval until it is moved with `change-loop.mjs flow <id>`." The test at
  `guard.test.mjs:1722-1736` is not edited: its four pinned parts stay in the paragraph, and it gains
  no part for version 3 (T11 checks the new sentence).

Pinned phrases the `ship-change` row keeps (`guard.test.mjs:1124`, `:1628`,
`roadmap-loop-conductor.test.mjs:2195`, the sections pinned at
`deliver-check-archive-summary.test.mjs:265`): "only when the owner's own message approves",
`approval.md`, `next.readiness`, "the records `decisions.md` lists, which the approval accepts",
`accept-decisions`, "In a conducted roadmap run the summary is the request's `## Summary`", the
delegated-words sentence, the Siblings line, "up to 200 characters". Also pinned, found by searching
every `*.test.mjs` for the row's and the skills' text: the row stays one line and the only
`| \`stop-plan-approval\` |` row (`deliver-check-cli.test.mjs:784-789`), with the
`stop-mockup-approval` row right after it (`guard.test.mjs:1591-1598`); it keeps
"`- Readiness: <next.readiness>`, `- Plan: <next.plan>` (omitted when `next.plan` is null), "
(`change-loop-declared-ends.test.mjs:411`) and the order `- Readiness:` < `- Release note: <next.release>`
< `- Date: <YYYY-MM-DD>` < "right after it when `next.release` is set", read at each part's first
occurrence (`deliver-check-cli.test.mjs:787-789`), so the lite variant is a sentence appended at the
end of the row and names none of those parts before them; the skill keeps "A change whose tasks are
already ticked is resumed without it, unless its approval records a plan the plan files no longer
match." (`change-loop-declared-ends.test.mjs:413`). The `devkit` skill keeps "Plan approval and retro
answers are written only from the owner's own message" (`change-loop-compozy.test.mjs:141`) and, in "The
typed command", "`detail.readiness` and `detail.plan`" (`change-loop-declared-ends.test.mjs:416`).

The numbering at the merge rewrites `ADR [lite-plan-approval]` and `lite-plan-approval.md` links
(ADR 0034), so no test pins the placeholder: tests accept `ADR [lite-plan-approval]` or `ADR \d{4}`.

### D-11. The real run (AC-9)

In `/var/tmp/devkit-lite-plan-approval/real-run/`, nothing outside this machine: a local bare repository
as `origin`, a scratch project whose `openspec/schemas/` is a copy of this worktree's
`plugins/openspec/schemas/`, `openspec/config.yaml` with `schema: devkit-lite`,
`ship: { devkit-lite: pr }` and `devkit.release_tag: package.json`, `PATH` with the fnm v26 bin first,
every hook run as `node <worktree>/plugins/openspec/hooks/<file>.mjs` and every long command under
`timeout` (60 s for a hook, 600 s for a host run). Outputs stay under `real-run/out/`; the
`pr-verifier` copies them into `proof/` and writes the rows of `evidence.md` before review round 1.

| # | Case (call kind) | Shows | AC |
| --- | --- | --- | --- |
| 1 | `change-loop.mjs open lite-a --script devkit-lite` and the plan files written | `.openspec.yaml` records `x-devkit-flow: 3` | AC-1 |
| 2 | `change-loop.mjs next lite-a --json` | `waiting-for-owner`, `why` `waiting-approval`, the `short-plan-written` reply, `detail.plan` set, `detail.readiness` null, no agent | AC-1 |
| 3 | `guard.mjs edit` / `bash` with hook JSON on stdin: main session, `tdd-implementer`, `e2e-tester` on a test file, a Bash redirect into product code; then a host run `claude -p` with `--plugin-dir` on this worktree's `plugins/core` and `plugins/openspec` (main-session Write, an Agent `tdd-implementer` write) | each refused with `has no recorded plan approval` | AC-2 |
| 4 | Record, two call kinds: the session's `ship-change` form (a subagent write of `approval.md` refused first) on `lite-a`; `change-loop.mjs record-approval lite-b` on a second change; then `next` and the same guard payloads | `approval.md` with Status and Plan, no Readiness; `next` hands `implement` to `tdd-implementer`; the writes allowed | AC-2, AC-3 |
| 5 | Stale: a `proposal.md` edit before the start; a tick; a task line added after the start; a `release.md` edit; an `evidence.md` write | `next` asks again on the plan and note edits, not on the tick or evidence | AC-4 |
| 6 | A lite change pinned `x-devkit-flow: 2` and one with no pin | `next` hands `implement`, the guard allows code, no approval asked | AC-5 |
| 7 | `deliver-check.mjs lite-c --json` (the `ship-change` call) before and after `record-approval` | `stop-plan-approval`, `no recorded owner approval`, `readiness: null`; then the implementation step | AC-7 |
| 8 | CompozyOS: `next --view compozy`, `confirm`, `record-answer --gate approval`, `record-approval` | `kind: approval`, the answer recorded, then the planner or implementer brief | AC-6 |
| 9 | Roadmap: `roadmap-loop.mjs helper-next` on a conducted run file, with a standing-answers delegation and `record-delegated` | the approval asked with the short summary, delegated and recorded | AC-6 |

### D-12. The edits, function by function

| File | Function / place | What changes |
| --- | --- | --- |
| `plugins/openspec/schemas/devkit-lite/flow.json`, `flows/3.json` (+ `openspec/schemas/devkit-lite/` copies) | file | D-1 |
| `plugins/openspec/schemas/devkit-lite/schema.yaml`, `templates/approval.md` (+ copies) | `description`, `artifacts` | D-2 |
| `scripts/released-flows.json` | `devkit-lite` | key `"3"` |
| `plugins/openspec/hooks/guard.mjs` | `FLOW_VERSIONS` | lite 3 |
| `plugins/openspec/hooks/guard.mjs` | new exported `isLiteApprovalFlow` and `asksLiteApproval` (after `changeDeclaresOrInstalled`) | D-0 helpers |
| `plugins/openspec/hooks/guard.mjs` | `violationFor` line 788 | returns `liteApprovalViolation(...)` instead of `null` |
| `plugins/openspec/hooks/guard.mjs` | new `liteApprovalViolation` (after `violationFor`) | D-8 rule |
| `plugins/openspec/hooks/guard.mjs` | header comment | one line |
| `plugins/openspec/hooks/deliver-check.mjs` | import line 18 | `asksLiteApproval` |
| `plugins/openspec/hooks/deliver-check.mjs` | `approvalState` | `byPlan` option (D-3) |
| `plugins/openspec/hooks/deliver-check.mjs` | new exported `planApprovalReason` (after `approvalState`) | D-3 |
| `plugins/openspec/hooks/deliver-check.mjs` | `collectState` | `byPlan` approval and plan (D-5) |
| `plugins/openspec/hooks/deliver-check.mjs` | `nextStep` | one block after the readiness approval block (D-5) |
| `plugins/openspec/hooks/flow-check.mjs` | import line 10 | `isLiteApprovalFlow` |
| `plugins/openspec/hooks/flow-check.mjs` | `artifactState` | one rule after the readiness `plan-revised` rule (D-4) |
| `plugins/openspec/hooks/conduct-check.mjs` | import line 12 | `asksLiteApproval` |
| `plugins/openspec/hooks/conduct-check.mjs` | `planArtifactsOf` (schema fallback filter) | leaves out `approval` for `devkit-lite` (D-6) |
| `plugins/openspec/hooks/conduct-check.mjs` | `planFacts`, `planningStep` | D-6 |
| `plugins/openspec/hooks/change-loop.mjs` | import line 43 | `isLiteApprovalFlow`, `asksLiteApproval` |
| `plugins/openspec/hooks/change-loop.mjs` | `MESSAGES.en`, `MESSAGES['pt-BR']` | `short-plan-written` |
| `plugins/openspec/hooks/change-loop.mjs` | `decide` (`approvalDetail`, `planPart`, `buildPart`) | D-7 |
| `plugins/openspec/hooks/change-loop.mjs` | `nextAction` (facts) | `byPlan` |
| `plugins/openspec/hooks/change-loop.mjs` | `acceptDecisions`, `approvalText`, `recordApproval` | D-7 |
| docs and skills | as D-10 | text only |

Untouched: `roadmap-loop.mjs`, `plugins/compozy/kit/`, `deliver-check --ci`, `scripts/test-map.json`
(see Assumptions).

### D-13. `readerRelease` on the new flow file

`CONTRIBUTING.md:92` and `docs/openspec-flow.md:123` say a new flow version names the
release that reads it (`readerRelease`). This change cannot write that number: ADR 0034 and the release
note forbid naming this change's version before the merge, and a kept `flows/3.json` cannot change
after its digest is pinned. Decision: `flows/3.json` names no `readerRelease` (the version-pin test
already asserts no shipped flow names one), and both documents say that a change with a release note
leaves it out (the flow page's sentence is in D-10, inside its paragraph). Flagged for the owner at
the plan approval; not blocking.

### Tests

Existing tests changed (each named with its invariant, owning layer and suite before the edit; found by
`grep -n "devkit-lite\|flows/2.json\|LITE_STAGES\|no plan approval\|no separate plan approval\|x-devkit-flow" plugins/openspec/hooks/*.test.mjs`,
then by the searches that reach the rule without naming the script: synthetic flows that drop
`readiness` (`grep -n "!== 'readiness'" plugins/openspec/hooks/*.test.mjs`, which finds `flowV2()` at
`version-pin.test.mjs:52`), the shared installed flows (`FLOWS['devkit-lite']` of `test-fixtures.mjs:807`,
used at `change-loop-next.test.mjs:206`, `change-loop-compozy.test.mjs:1617` and
`change-loop-remote-state-budget.test.mjs:687`, each on a report at `proposal` or earlier, so the new
stage is never reached), the tests that open a lite change through `open` and so record the installed
version (`change-loop-open.test.mjs:109`, `change-loop-remote-worker.test.mjs:86`, `guard.test.mjs:2071`,
`version-pin.test.mjs:695`, each stopping at the open or the grill), and the texts this change rewrites
on the flow page, the skills, the pack README and `CONTRIBUTING.md`, searched line by line in every
`*.test.mjs`):

| Test (file:line) | Invariant | Layer | Suite | Edit |
| --- | --- | --- | --- | --- |
| `version-pin.test.mjs:505` `jira-entry-followups AC-5 the shipped flow.json files stay byte-identical to flows/2.json` | each shipped `flow.json` equals its own version's kept file | the shipped schemas | version-pin | lite compares to `flows/3.json` |
| `version-pin.test.mjs:669` `upfront AC-5 open` | `open` records the installed version | `change-loop.mjs open` | version-pin | lite records `3` |
| `version-pin.test.mjs` helpers `installRelease1`, `openProject` | the "release 1" fixture has only release 1's files | test fixture | version-pin | also remove lite `flows/3.json`; `checkScratch` (`:945-955`) also deletes `devkit-lite`'s `"3"` digest from the scratch's `released-flows.json` |
| `change-loop-compozy-triage.test.mjs:239` | version 2 adds the triage helper | the shipped flows | change-loop-compozy-triage | read `flows/2.json` for v2; v3 keeps the helper |
| `change-loop-declared-ends.test.mjs:820-835` AC-15 T83 | the lite section records its decisions | the flow page | change-loop-declared-ends | the plan-approval assertion reads D-10's new line 91 sentence (the first decision, held for flows 1 and 2, and the flow 3 rule); the first-spec assertion and the comment's layer and suite are unchanged, the comment's invariant names the flows 1/2 scope |
| `guard.test.mjs:1722-1736` `upfront AC-5 docs` | the flow page names the released flow versions in the paragraph after "A change to a `flow.json` raises its `version`", exactly two paragraphs before "## Adopting it in a project" | the flow page | guard | no edit: D-10 keeps the four pinned parts and adds no paragraph (the line 123 and line 125 additions stay inside their paragraphs) |
| `version-pin.test.mjs:314-318`, `:345-352`, `:354-363` (on `flowV2()`, `:49-60`) | a `devkit` flow with the readiness removed asks no readiness: code open, no `approve` row, `approval` null | guard, conductor, delivery checker | version-pin | no edit: D-0 keeps them green, and they become the proof that the rule does not reach another script |
| `change-loop-declared-ends.test.mjs` AC-16 T84 | the lite stages are the declared list | the shipped flows | change-loop-declared-ends | `flows/2.json` keeps the old list; `flow.json` adds `approval` after `tasks` |
| `flow-check.test.mjs:121` `LITE_STAGES` and its users (`AC-8 a new devkit-lite change lists the short script` :154, the templates test AC-3) | the lite status lists its stages | `flow-check` through OpenSpec | flow-check | keep `approval`; `applyRequires` stays `['tasks']` |
| `flow-check.test.mjs:1913` `the lite status lists no mock-up and no decisions` | the exact lite artifact ids | the schema through OpenSpec | flow-check | add `approval` after `tasks` |
| `flow-check.test.mjs:2896` `readiness-after-plan-fix AC-4` | the synthetic lite flow has no approval | test fixture | flow-check | build it from `flows/2.json` |
| `deliver-check-items.test.mjs:1664` `devkit-lite never gets this row` | flows 1/2 lite get no approval row | `nextStep` | deliver-check-items | title says flow 1 or 2 |

New tests, all in existing files with local helpers (no new test file, no fixture module):

| Id | File | Shows | AC |
| --- | --- | --- | --- |
| T1 | `flow-check.test.mjs` | a flow 3 lite change stops at `approval` (`owner-pending`) after `tasks` | AC-1 |
| T2 | `flow-check.test.mjs` | approval stale on a plan edit before and after the start; not on a tick or `evidence.md` | AC-4 |
| T3 | `flow-check.test.mjs` | flow 2 and unpinned lite: no approval stage | AC-5 |
| T4 | `deliver-check-records.test.mjs` | `approvalState(..., { byPlan: true })` shapes and `planApprovalReason`; default keys unchanged | AC-3, AC-4 |
| T5 | `deliver-check-items.test.mjs` | `stop-plan-approval` for each reason, the JSON `approval` object, `readiness: null`; flows 1/2 never | AC-4, AC-5, AC-7 |
| T6 | `conduct-check-rows.test.mjs` | the `approve` row on flow 3 lite; a lite change with an unreadable pin gets no `approve` row and `approval.md` is not among its missing plan files | AC-6 |
| T7 | `guard.test.mjs` | code closed to main session and agents before, open after; flow 2 open; an unreadable pin opens | AC-2, AC-5 |
| T8 | `change-loop-guard-modes.test.mjs` | `next` ends `waiting-approval` with `short-plan-written`, `detail.plan`; `implement` after; `waiting-approval-again` after a plan edit and after a `release.md` edit, each both before the first tick and after it | AC-1, AC-3, AC-4 |
| T9 | `change-loop-compozy-record.test.mjs` | `record-approval` with no Readiness; `record-answer --gate approval`; `accept-decisions` on lite | AC-3, AC-6 |
| T10 | `roadmap-loop-followups.test.mjs` | `helper-next` on lite flow 3, delegated and recorded | AC-6 |
| T11 | `change-loop-declared-ends.test.mjs` | the docs and schemas state the rule; no shipped file says a new short-script change has no plan approval (accepts `ADR [lite-plan-approval]` or `ADR \d{4}`) | AC-8 |

The `MESSAGES` parity and no-internal-term tests (`change-loop-next.test.mjs` "change-loop replies",
`project-loop-rounds.test.mjs`) cover the new key without an edit.

## Risks / Trade-offs

| Risk | P × I | Mitigation |
| --- | --- | --- |
| A sibling merge conflicts in `change-loop.mjs`, `deliver-check.mjs`, `flow-check.mjs` or `guard.mjs` | MEDIUM × MEDIUM | D-12 edits are new blocks inside one function each; on a base merge, the CLAUDE.md rule on joined conditions adds a test per side before the next round |
| A project's `devkit-reviews` pin, older than this release, reads `flows/3.json` and refuses `unknown` | LOW × MEDIUM | the CI pin moves with the release at the merge (ADR 0034); `--ci` itself is unchanged |
| A plan file only touched (mtime) stales the approval before the start | LOW × LOW | the loop asks again with the same summary; after the start only the digest counts |
| `openspec archive` of a flow 1/2 lite change now that the schema lists `approval` | LOW × MEDIUM | `apply.requires` stays `[ tasks ]`; real-run case 6 and the flow-check tests read such a change |
| `conduct-check` with an unreadable flow | LOW × LOW | `asksLiteApproval` reads it as no approval stage (ADR 0011), and the schema fallback of `planArtifactsOf` leaves `approval.md` out for `devkit-lite` (D-6); T6 |
| The rule reaches a flow of another script with an approval and no readiness | LOW × HIGH | D-0 keys every reader on `script: devkit-lite`; the three `flowV2()` tests of `version-pin.test.mjs` stay unedited in the phase 1 gate |
| `claude -p` host run not available on the machine | MEDIUM × LOW | the hook-payload runs of case 3 are the deterministic proof; the host run is recorded when it runs |
| A pinned `ship-change` phrase lost in the row edit | LOW × MEDIUM | D-10 lists every pinned phrase and order; task 2.2 runs the pinning tests by name |

## Migration Plan

Nothing migrates: changes open on flow 1 or 2 keep them (ADR 0021); new lite changes open on 3. A
project moves an open change only by the owner's `change-loop.mjs flow <id>`. Rollback: revert the
merge; changes opened on flow 3 meanwhile read `unknown flow version` from an older reader and the
owner moves them back with `change-loop.mjs flow <id>` (the kept `flows/2.json` is untouched).

## Implementation plan

Dependency order: flow and schemas → readers and checkers → loop, record and guard → documents → real run.

- **Schemas** (`plugins/openspec/schemas/devkit-lite/`, `openspec/schemas/devkit-lite/`): D-1, D-2.
- **Hooks** (`plugins/openspec/hooks/`): D-3 to D-8; no worker, no frontend.
- **Integrations**: roadmap loop and CompozyOS kit, tests only (D-9).
- **Documents**: D-10.

File structure: create `plugins/openspec/schemas/devkit-lite/flows/3.json`,
`plugins/openspec/schemas/devkit-lite/templates/approval.md` and their `openspec/schemas/devkit-lite/`
copies; modify the files of D-12 and D-10 and the tests of the test tables; delete nothing.

Estimate: optimistic 14 h, likely 20 h, pessimistic 30 h.

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| Flow v3, schemas, template, digest, `FLOW_VERSIONS` | 2 | Core | LOW |
| Flow-pinning test edits (version-pin, triage, declared-ends T84, flow-check lists) | 2 | Testing | MEDIUM |
| `approvalState` `byPlan`, `planApprovalReason`, `collectState`, `nextStep` + T4, T5 | 3 | Core | MEDIUM |
| `artifactState` rule + T1–T3 | 1.5 | Core | LOW |
| `planFacts`, `planningStep` + T6 | 1 | Core | LOW |
| `change-loop.mjs` (facts, decide, MESSAGES, record, accept) + T8, T9 | 3.5 | Core | MEDIUM |
| `guard.mjs` + T7 | 1.5 | Core | MEDIUM |
| Roadmap test T10 | 1 | Integration | LOW |
| Documents, skills, ADR 0016 Note, config line + T11, T83 | 2 | Documentation | LOW |
| Real run (D-11) | 2.5 | Testing | MEDIUM |

Assumptions (where the plan breaks if reality differs):

- `scripts/test-map.json` covers every edited file: the hooks have `files` and `direct` entries,
  `plugins/openspec/schemas/` is a folder key (the new `flows/3.json` and template fall under it),
  `plugins/openspec/schemas/devkit-lite/schema.yaml`, `scripts/released-flows.json` and the edited docs
  have keys or select nothing by rule (S5, S6); no test file or fixture module is added, so no map
  edit (CLAUDE.md working rules).
- `planDigest` reads the task list without its boxes (`deliver-check.mjs` about line 3060), so a tick
  does not stale the approval.
- The roadmap loop and the CompozyOS kit route by `why` and `kind` only (`GATE_OF_WHY`, `loop.yaml`).

Dependencies: ADR 0010 decision 6, ADR 0011, ADR 0016 decision 2 (amended by ADR [lite-plan-approval]),
ADR 0021, ADR 0024 decision 4, ADR 0034, ADR 0036/0037 (gates), ADR 0046 (the `train head` row); the
specs `change-stages`, `change-coordination`, `change-delivery`, `compozy-driver`, `roadmap-conductor`,
`file-writers` (deltas under `specs/`).
