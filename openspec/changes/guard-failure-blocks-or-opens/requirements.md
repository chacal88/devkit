<!-- devkit-stage requirements result=passed attempt=1 commit=a4eaf059995202d8bd6d10736224aba364e3675e -->
# Requirements

## Request

> guard-failure-blocks-or-opens (after: guard-bash-dispatch-rejection-message) — declared by the retro of guard-bash-dispatch-rejection-message (2026-12-10): a crash of `guardBash` now prints `devkit guard: <err>` and exits 1, which a PreToolUse hook treats as non-blocking, so the command that hit the crash runs unguarded; decide in an ADR whether the guard fails open (exit 1) or closed (exit 2) for the `bash` mode, and pin it with a test.

## Owner's decision

The owner's answer of 2026-12-12, relayed by the coordinator: the guard fails closed in `bash` mode. A crash of `guardBash` blocks the command (the hook exits 2) and prints the error; `DEVKIT_BYPASS=1` stays the owner's way out. The coordinator's question, as relayed: `Aceita as três recomendações (guarda bloqueia, mapa fica como está, sessão solta o trem)?` The owner's answer: `Aceito as três`. The ADR is drafted with status `proposed`; only the owner sets it accepted.

## Coordinator's answer

2026-12-12, by the conservative reading of the owner's decision, to the question how the decision meets ADR 0004: the guard blocks (exit 2) on a crash when the session's project adopted devkit or adoption cannot be told; in a project that clearly did not adopt it stays exit 1. ADR 0004 stands and is not amended. The narrow gap is a declared limit. The message stays the single line `devkit guard: <err>`.

## Plan approval, in full

`approval.md` cuts the recorded words short, so they are kept here. On 2026-12-12 the owner was asked, through the coordinator, `aceita o ADR do guarda com as cinco decisões acima?` (a crash blocks in a project that adopted devkit; it blocks when adoption cannot be told; it still lets the command through in a project that clearly did not adopt, ADR 0004 unchanged; message and bypass unchanged; declared limit: a session outside devkit writing into a devkit project, with a crash, is not blocked). He typed `aceito`. The approval was recorded a second time after a wording-only correction of the plan files (the record's status, `proposed` to accepted), made on the coordinator's instruction; no decision, code or test changed and the owner was not asked again.

## Assumptions

- The only code that changes behaviour is the `.catch` of the `else if (mode === 'bash')` dispatch at the end of `plugins/openspec/hooks/guard.mjs`.
- "The session's project" is `findRoot(input.cwd)` with `optedIn(root)`, the test `guardBash` already makes. No project root, or a root that is not opted in, is "clearly did not adopt"; a throw while asking is "cannot be told".
- The message stays the single line `devkit guard: <err>`; it gains no text about the bypass.
- The `edit`, `agent`, `ask`, `session`, `stop`, `subagent-stop` and `ci` modes keep their behaviour on a crash.
- A stdin payload that is not valid JSON stays what it is today (`readStdin` reads it as `{}`, so there is no crash and nothing is blocked).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `crash-blocks-when-unknown`: `guard.mjs bash` given a payload whose crash leaves adoption untold (`{"cwd":5,"tool_input":{"command":"ls"}}`) exits 2.
- AC-2 `crash-blocks-when-adopted`: a crash or a rejection while judging a command of a session in an adopted project exits 2.
- AC-3 `crash-stays-open-when-not-adopted`: a crash while judging a command of a session in a project that clearly did not adopt exits 1.
- AC-4 `crash-prints-the-error`: in all three cases stderr is one line, `devkit guard: <err>`, with no stack trace.
- AC-5 `bypass-stays-the-way-out`: with `DEVKIT_BYPASS=1` a crashing payload exits 0.
- AC-6 `normal-verdicts-unchanged`: no behaviour changes for a command the guard refuses the normal way (its own message, exit 2) or lets through (exit 0).
- AC-7 `decision-recorded`: an ADR under `docs/adr/`, drafted as `proposed` and accepted by the owner in the plan approval, records the decision for `bash` mode and its declared limit.

## Out of scope

- The behaviour on a crash of every mode other than `bash`.
- A hook timeout or a `guard.mjs` that fails to load: neither reaches the dispatch's catch.
- Declared limit: a crash in a session outside devkit that is writing into a devkit project is not blocked (exit 1).
- Amending ADR 0004.

## Answered by triage

1. [scope] Do the other modes change what they do on a crash? → No, only `bash` (source: `openspec/roadmaps/train.md:232`)
2. [edges] Is a payload that is not valid JSON a crash that must block? → No, `readStdin` returns `{}` (source: `plugins/openspec/hooks/guard.mjs:86-88`)
3. [edges] Does a crash with `DEVKIT_BYPASS=1` still exit 0? → Yes, the bypass exits before the `bash` branch (source: `plugins/openspec/hooks/guard.mjs:2487`)
4. [project rules] Do the fail-open locks of ADR 0011 bind the `bash` mode's crash? → No, they cover the locks' own reads, which `bash` mode already catches (source: `docs/adr/0011-the-change-coordinator-is-the-owners-session.md:69-71`)
5. [edges] Does any caller of `guard.mjs bash` depend on exit 1? → None outside the tests (source: `plugins/openspec/hooks/hooks.json:28`)
