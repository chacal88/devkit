# Conventions

Rules every agent, skill and command in this repository follows. A file that breaks one of them is a bug.

## Layout

`plugins/` holds independent packs. Each pack is a Claude Code plugin, so a project installs only the packs it needs (every installed skill's description costs context on every turn).

```
plugins/<pack>/
  .claude-plugin/plugin.json
  agents/<name>.md          # optional
  skills/<name>/SKILL.md    # + references/, templates/, scripts/ only when the body uses them
```

| Pack | What goes in it |
|---|---|
| `core` | Stack-agnostic dev workflow: research, plan, implement, review, ship, debug, test |
| `openspec` | The devkit flow on top of OpenSpec: workflow schemas, project config template, guard hooks, structural validator |
| `design` | Greenfield design in four DDD phases (business, domain model, architecture, implementation plan) |
| `stack` | Technology references: Postgres, React, Vitest, multi-tenant SaaS, threat modeling |
| `ai-engineering` | Building with LLMs: evaluation, multi-agent patterns, tool design, context, skill vetting |
| `panel` | A Claude Code mod for the desktop app: a read-only side pane over the devkit-openspec scripts (the change state, `status --board`), the band above the prompt, and the roadmap panel, the change panel, the stage detail, a document and the help panel. Hooks modules only: no agents or skills |
| `compozy` | The CompozyOS driver of the devkit flow: `/devkit setup` installs `.compozy/` (twenty-one agents generated from the Claude agents, the loops `devkit-change`, `devkit-review` and `devkit-roadmap`, the resolver) into a project; `screen-design` and `screen-demo` stay shipped for a project's own screens |

## Naming

- English, kebab-case, `<noun>` or `<domain>-<role>` (`security-reviewer`, `plan-readiness-review`).
- No project or kit prefixes (`acme-`, `myproj:`). The plugin namespace already scopes them.
- File/folder name == frontmatter `name`.
- Prefer a skill over a command: skills are invocable as `/<name>`. Add a command only when it does something a skill can't.

## Frontmatter

Agents:
```yaml
---
name: security-reviewer
description: <What it does, one sentence>. Use when <concrete triggers>.
tools: Read, Glob, Grep, Bash        # least privilege; reviewers get Write only for their verdict file
model: opus | sonnet | haiku         # opus for judgment, sonnet for execution, haiku for mechanical
---
```

Skills:
```yaml
---
name: plan-readiness-review
description: <What it does>. Use when <concrete triggers, including phrases a user would say>.
---
```

- `description` is what makes the asset trigger: say what it does and when, in under ~500 characters. No marketing, no history.
- Only keys Claude Code reads. Documentation-only keys (`inputs`, `outputs`, `related_adrs`, `forbidden_paths`, ...) go in the body if they matter, or go away.

## Content

- Self-contained and project-agnostic. No references to a specific project, product, ADR number, private CLI, ledger, validator script, flow engine or doc file that only exists in one repository.
- Where the asset needs a project convention, name the common defaults and tell the agent to discover the real one: "the project's ADRs (usually `docs/adr/` or `docs/decisions/`)", "the project's test command (from `package.json`, `Makefile`, CI config)".
- Cross-references use library names only (`see the plan-readiness-review skill`).
- Agents state, in the body: what they receive, what they return (a parseable verdict line when they gate something), and a short **Never** list.
- Reviewers report; they don't fix, don't merge, don't approve with an open blocker. Their only `Write` is their own verdict file (`reviews/<name>.md`), which the devkit hooks enforce.
- Gate files have one writer: `readiness.md` ← `plan-readiness-reviewer`, `reviews/<reviewer>.md` ← that reviewer, `evidence.md` ← `pr-verifier`. Don't add an asset that writes them.
- Cut bloat, keep method. Don't invent rules the sources didn't have.
- Body in English.
- A study's recommendation marks each decision that rests on an open point as `(provisional until O-n)`, and any command output pasted into it is scrubbed of personal paths and e-mails when it is pasted.
- A plan that quotes a count or a time measured on the base (a warning count, a suite's minutes) states the rule against the base's value at a named commit, never a bare number, and the evidence row names the commit and the value.
- A change that ticks a roadmap line of a block a sibling change also ticks resolves a join conflict by keeping every tick; no tick is ever dropped.
- A devkit-lite plan names one selective gate, `node scripts/test-suite.mjs --own-files`; every gate row of `tasks.md` holds one literal command, never two joined by `&&`, and `python3 scripts/check.py` is its own task line; the `--own-files --direct` phase gate belongs to the full `devkit` script, and a devkit-lite plan has the one `--own-files` gate row.
- A regex or predicate guard gets a test line that fails when its anchor or boundary is lost, proven once by removing the anchor on a scratch edit.
- A change that narrows or anchors a detection pattern lists the lines it stops reporting as well as the ones it newly reports, from a run over every tracked file on main at a named commit.
- Path and host examples in a change's own files use `<name>` and `<host>` placeholders, never a literal sample, because the home-path check reads the change folder.
- A plan that adds a guard predicate reading a command lists the ways around the rule (chained segments, flags such as `-a`, pathspecs, quoting) and covers each with a test or names it as a declared limit.
- A hook that reads `git diff` output as data passes `--no-ext-diff --no-textconv`, turns colour off and treats a failing `git` as an error, never as an empty result.
- A plan of a check that blocks does not list a way to pass it unread as an accepted limit: it closes that way, or asks the owner or their delegate by name before the plan approval.
- When the mutated line of a scratch edit exists in more than one function, the mutation row names the function and the test that must go red.
- A plan's list of scratch mutations is a floor, not an exact set; the implementer may add one per guard it finds, and the evidence row lists the mutations actually run.
- A mutation row of a plan names the literal replacement text of the scratch edit, and states its expected result only in what the extracted proof lines carry (test names and the `suite:` line), never the case inside an assertion.
- The command cell of a gate row in `evidence.md` is the literal command between backticks in `tasks.md`; the `env` prefix and the flags the run used go in the result column, because `deliver-check` finds a gate's row by that literal command.
- A task that adds a test which is already green at the base says so in its line, so a reader does not look for a red run.

## Tests

- A change that adds or alters a `nextStep` or `decide` step proves it by a real run of the scripts with the fake `gh`, its observed output is in `evidence.md`, and the plan carries that task before the first review round.
- A change that adds a test file under the suite's folders checks, after its last merge of the base, the file-count thresholds the suite's tests pin (`nestedTmpLimit` is 12 up to 100 files and 11 from 101); a test that pins a number derived from that count calls the function, never a literal.
- A new test is mapped in `scripts/test-map.json` under the key of the files it reads, never under a hub key whose kept readers `plugins/openspec/hooks/test-suite.test.mjs` pins (the `plugins/openspec/hooks/deliver-check.mjs` key is one). The change runs the new test file alone, under its slot, right after the map edit, so a pinned key is found before the gate.
- A test under `plugins/` that cannot hold as root guards itself with an early return and `t.diagnostic`, never `skip` (ADR 0026): `scripts/check.py` refuses a skip option there.
- A test that depends on the error code of a failed filesystem call (`chmod`, delete or rename) accepts the error code of every platform the trains run on, Linux and macOS, or asserts the effect of the call instead of its code: the file still there, the mode unchanged. The same failed delete of a folder that holds a read-only subfolder ends with `EACCES` or `EPERM` on Linux and with `ENOTEMPTY` on macOS, so a test that names one code passes on one platform and fails on the other. A test that relies on file permissions gets a one-file Mac run, `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`, before the change boards.
- A test of a timeout path injects the spawner and a fake timeout result; it never runs a real child process with a short timeout, and never counts what the child logs on its own.
