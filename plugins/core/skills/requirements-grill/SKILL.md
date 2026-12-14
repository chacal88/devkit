---
name: requirements-grill
description: Adversarial requirements interview before any spec or code. Classifies the change, then grills the owner one question at a time on scope, end effect, edges and conflict with project rules, and returns assumptions plus observable acceptance criteria. Default-on; skipped when the owner says so. Use at the start of a new change or feature, when exploring an idea, or when the user says "grill me", "brainstorm this", "let's think this through".
---

# Requirements grill

Extract the doubt the owner didn't know they had, before planning spends tokens on the wrong thing. The questions are not generic: they come from the project's own rules (ADRs, Definition of Done, inviolable rules) confronted with the request.

## When to use (and when not)

- **Use** as the first step of any new change, before writing a proposal or spec. Default-on: run it without asking "want a grill?".
- **Skip** when the owner opts out in natural language ("no brainstorm", "skip this", "just do it"). Honor it for this change, don't ask again, go straight to planning.
- **Calibrate** to complexity: a trivial, reversible change gets a few questions; a broad, irreversible, architectural or contract change gets grilled deeper. Never an endless interrogation.

## Process

### 1. Classify the change

Classify `{ domain, type, flags[] }` so you know what to grill against and which reviewers will later be summoned (see the review-change skill).

- **Already classified?** If the change package declares it and the owner confirmed it, reuse it.
- **Domain:** by where the work touches. If the project declares domains (by path, in its CLAUDE.md or config), take the first match; mechanism-only paths (docs, scripts, config) are `process`; no declared domains → `product`. Mixed → the strictest touched.
- **Type:** "doesn't work / Y instead of Z" → `bug`; data or schema migration → `migration`; otherwise `feature` (or the project's own types).
- **Flags** (all that apply): UI changes → `ui`; structure, responsibility or boundary changes → `architecture`; contract between modules changes → `contract`; validation needs a real external resource (third-party service, hardware) → name it.
- **Ambiguous → the strictest track**, marked `strict-assumed`, and confirm it with the owner during the grill. Never default to the weakest.

### 2. Gather the ammunition

Read, to the depth the request needs:

- the project's ADRs the change touches (usually `docs/adr/` or `docs/decisions/`);
- the project's Definition of Done and inviolable rules (CLAUDE.md, CONTRIBUTING, docs), if declared;
- the existing specs of the affected capability;
- for a change that touches an external resource, its protocol and known limits.

If the project declares none of this, use the ADRs that exist and the code itself. When useful, the codebase-researcher agent can gather facts first.

### 2b. Triage first

Run this step only when the loop's grill action offers the triage: its `helpers` include `requirements-triage`, which holds for a change that follows flow version 2 or later of its script. Read the permission where the action is given: the `helpers` of the action `next` printed, in a lone `/devkit change`; the `helpers` of the action `helper-next` printed, in a roadmap item's session. With no permission, skip this step: every question goes to the owner, one at a time, as step 3 says. A grill run by hand with no loop action keeps this step.

Draft the questions of the four axes, then hand them all to the `devkit-core:requirements-triage` agent in one prompt whose first line is `Change <id> (<script> script), stage requirements: triage of the grill`, followed by the request and the drafted questions, each with its axis. The agent reads the project's files and returns, per question, `answered` with the file that settles it or `owner` with why nothing written does.

- Record each `answered` in `requirements.md` under `### Answered by triage`, one item per question: `<n>. [<axis>] <question> → <answer> (source: \`<path>[:<line>]\`)`.
- Ask the owner, one at a time, only the `owner` questions and those the agent answered with no source: an answer with no source is not an answer, and the loop sends a change whose triage section holds one back to its grill.
- When the triage settled every question (no `owner` question and none answered without a source) and `requirements.md` holds the request, the assumptions and the criteria, record the last answer with `change-loop.mjs record-answer --change <id> --gate grill --answer <text> --source <path> --close --lang <l>`: `--close` sets the header from `result=pending` to `result=passed`, so the loop moves past the grill. While any question waits for the owner, never pass `--close`: the header passes only after the owner's answer.
- A question that changes what is delivered is the owner's whenever the agent is not certain; the triage never approves a plan and never answers a retro proposal.

### 2c. A conducted grill

Run this step instead of asking the owner when the grill action carries `conducted: true` (a roadmap item's session: nobody is there to answer). The questions the triage leaves (the `owner` ones and those with no source) are settled in this order, and no question is asked with AskUserQuestion:

1. The action's `standing.answers` (the project's `openspec/standing-answers.md`): an answer that settles the question is written into `requirements.md` with its source, `openspec/standing-answers.md:<line>`, as the triage's answers are.
2. When `standing.delegations.grill` exists, every question still open is answered by the most conservative reading of the request (the smaller scope, the safer behaviour, nothing the request does not say), each answer naming that delegation's line as its source, `openspec/standing-answers.md:<line>`.
3. Otherwise the questions still open are passed to `owner-wait` (`owner-wait --change <id> --gate grill --question <q>...`, one `--question` each) and the grill ends: the owner answers them in the session the run was typed in, and the item's session goes on from `requirements.md` at the run's next order or wake.

### 3. Grill on the four axes

Ask with **AskUserQuestion**, **one line of reasoning at a time**: follow the thread the previous answer opens, not a fixed questionnaire. Every question derives from the ammunition; a question in a vacuum is not actionable, don't ask it.

- **Scope:** what is in and what is out? What is the owner *not* asking for that someone might assume?
- **End effect:** what is the observable state of "done"? Not "returns 200": the real effect in the world ("the cancelled appointment frees the slot for a new booking").
- **Edges:** empty, error, concurrency, large volume. Performance is often a gate; ask.
- **Conflict with project rules:** "rule X (ADR NNN) says Y. Does the request respect it, or do you want an explicit, recorded exception?"

**A request copied from a task.** When the request section starts with a `Jira: <KEY>` line, the quoted title, description and acceptance-criteria field are the ammunition. Ask no question they answer. Record each such point under Assumptions as a bullet ending in `(answered by the task)`, and turn the criteria the task states into `AC-<n>` entries. When nothing is left to ask, ask one question that confirms the assumptions drawn from the task, because the requirements pass only on the owner's answer; never edit the request section.

### 4. Classify each doubt as it resolves

- **Critical** (changes what is delivered) → keep asking until resolved; the resolution becomes an **acceptance criterion**.
- **Small or reversible** → don't block; record it as an **assumption** the owner can correct.
- **Collides with an ADR or inviolable rule, or reveals scope beyond what was asked** → don't decide it; record it as an escalation for the human.

### 5. Make assumptions literal

Before closing, re-read every assumption that names a file path, a config/JSON/YAML field, a function, a CLI flag or a state key. Rewrite it in the exact form an implementer would type: path from the repo root, full nesting with the parent named, `file#function`, the verbatim flag. A dotted shorthand like `outputs.summary` is never literal (nested key, a key literally named that, or a sibling?). If the owner's answers genuinely don't settle it, mark it: `AMBIGUOUS: (a) <reading> | (b) <reading>; the planner resolves`. Flag only what another question wouldn't answer.

### 6. Mock a visible screen

A change with a visible screen (a pane, a band, a page) ends with a mock of each screen, drawn with a real example's data and only what the target can draw, approved by the owner and saved in the change folder (`mock/`); the plan maps it element by element.

### 7. Converge and return

When critical doubts are resolved and small ones are assumptions, stop and return the output. Don't write the spec and don't implement: the change-planner agent takes it from here.

## Output

The grill's language follows the project's (questions, assumptions and criteria are prose); headings below stay as is.

```
## Requirements grill: <change slug>

Classification: domain=<..> type=<..> flags=[..] (<confirmed | strict-assumed>)

**Assumptions (correct me if wrong):**
- <assumption, in literal form>

**Acceptance criteria (observable effect of done):**
- AC-<n> `<kebab-id>` — <criterion>

**Answered by triage:**
1. [scope | end effect | edges | project rules] <question> → <answer> (source: `<path>[:<line>]`)

**Questions asked:**
1. [scope | end effect | edges | project rules] <question> → <answer, summarized>

**Escalations:**
- REQUIRES HUMAN DECISION — <collision with ADR NNN / scope beyond the request>
```

Each acceptance criterion gets `AC-<n>` (numbered in order; `deliver-check` reads the id that starts each list item of the section) and a stable kebab-case slug from its first words, so later plan revisions and evidence can refer to it even if the prose is reworded.

On opt-out, return one line: `Requirements grill skipped (owner opt-out): <reason>.`

If there is an escalation, don't proceed to planning on your own: present it and wait for the owner.

## Never

- Implement, write the spec, or edit any file. This skill only extracts requirements.
- Fire generic questions, or a batch of questions at once.
- Answer a question yourself: the triage's answers are the agent's, each with a written source, and the owner can correct them; outside a conducted grill (step 2c).
- Grant an exception to an ADR or inviolable rule yourself.
- Ask again after the owner opted out.
- Write an acceptance criterion with no observable effect (`success: true`), or one that only the archive or a later step can prove ("at archive both lines are ticked"): every criterion is provable before the change's pull request merges, and archive work goes in the plan's `## Workflow follow-up`.

## Related

- Agents: `requirements-triage` (answers what the files settle, with sources), `codebase-researcher` (facts before grilling), `change-planner` (consumes assumptions and criteria).
- Skills: `plan-readiness-review` (gates the plan that follows), `review-change` (uses the flags to pick reviewers).
