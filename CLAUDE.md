# devkit

> Project instructions for Claude Code (CLAUDE.md), Codex (AGENTS.md links here) and every agent
> CompozyOS starts in this workspace. The rules themselves live in the documents below; this file
> only says where they are and what every session must respect.

## What this project is

A Claude Code plugin marketplace: the packs under `plugins/` (core, openspec, panel, design,
stack, ai-engineering) give any project the devkit flow: OpenSpec changes, hooks that keep product
code closed until the plan is ready, reviewer agents, checkers and a side panel.

## Where the rules are

| Topic | Document |
| --- | --- |
| How to contribute, test and release (version bumps, tags) | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Conventions (names, commits, language) | [docs/conventions.md](docs/conventions.md) |
| The OpenSpec flow, its checkers and CI | [docs/openspec-flow.md](docs/openspec-flow.md) |
| The CompozyOS driver and its kit (`devkit-compozy`) | [docs/compozy-kit.md](docs/compozy-kit.md) |
| The coordination design (ADR 0010) and its build order | [docs/coordination-design.md](docs/coordination-design.md) |
| The roles each stage names | [docs/roles.md](docs/roles.md) |
| Decisions | [docs/adr/](docs/adr/) |
| Context and rules the agents get in every artifact | [openspec/config.yaml](openspec/config.yaml) |

## Commands

| Action | Command |
| --- | --- |
| Catalog is up to date | `python3 scripts/gen-catalog.py --check` |
| CompozyOS agents are up to date | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` |
| Names, descriptions, links, language | `python3 scripts/check.py` |
| The suite's test files, each in its own process, several at once, no more than three quarters of the cores and holding new files while the machine's load is at or above its core count (about 6 minutes on an idle 14-core machine on the fake git, as measured; 12:39 on real git, which the train and `main` use; the train and `main` run it, a change runs it only where `CONTRIBUTING.md` asks; run it as a background command of the tool, never with a shell `&`) | `node scripts/test-suite.mjs` |
| The tests the change's own files map to (the last phase's gate, which is the evidence gate, the proof, after a base merge; about 5 minutes for a change on `change-loop.mjs` on the fake git, about 8 on real git; `scripts/test-map.json`; the `unit-tests` stage runs the declared `devkit.tests.unit`, none here) | `node scripts/test-suite.mjs --own-files` |
| The own tests of the change's own files, the map's `direct` entries (every phase gate but the last; about 3 minutes for a change on `change-loop.mjs` on the fake git, about 4 on real git, as measured: a run cannot end before its largest selected test file; `scripts/test-map.json`) | `node scripts/test-suite.mjs --own-files --direct` |
| The same selection or the whole suite on real git instead of the fake (the train and a push to `main` set it; a change runs it only where the plan asks) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs [--own-files [--direct]]` |
| Validate the marketplace | `claude plugin validate .` |

## Working rules

- Conversation with the owner in Brazilian Portuguese; every file in this repository in English
  (`scripts/check.py` refuses Portuguese prose in Markdown).
- Every code change happens in a worktree named after its change; the root checkout stays clean.
- Nobody pushes to `main`: the `devkit` ruleset requires a pull request with the `check` and
  `devkit-reviews` checks, and the repository ships in `merge` mode (ADR 0002, ADR 0003).
- Destructive Git (`reset`, `checkout --`, `clean`, `rm`, `stash`) only with explicit authorization.
- Commits: conventional (`<type>(<scope>): <description>`), as `docs/conventions.md` states.
- Before changing a test, name its invariant, the layer that owns it and the suite it lives in. A time or a count the documents state (the suite's minutes, its tests) is measured again after the last merge of the base, with no other suite running on the machine. A plan that adds a field to an output or a key to a message table searches the tests that pin it by field and key names too (helpers that compare by field lists, sample tables that render every key), not only by the literal output.
- When the installed devkit-openspec cannot read `main`'s `flow.json` (`unknown key ...`), drive the change with the worktree's own `plugins/openspec/hooks/change-loop.mjs` until the plugin is updated.
- When a change alters what an agent writes, its real-run proof covers every case the plan declares (each input variant, and the conducting session's own part), not one case plus prose tests, and is in `evidence.md` before the first review round; only a line the round itself produces is added after it.
- When a merge of the base supersedes a decision the plan states (a moved file, a renamed helper), the same commit edits `proposal.md` and `tasks.md`: the review reads those files as claims about the code.
- When a merge of the base joins a rule of the branch and a rule of the base into one condition (a guard one side adds to a rule the other brought), a test for each side of that condition lands before the next review round: the review reads the joined condition as new behaviour.
- A plan rule that reacts to a stage agent's failure names the hook that sees the failure (the stop hook refuses a first stop without a stage file) and the files the agent leaves, and its real run proves the failure path as well as the success path.
- Each selective gate part (`node scripts/test-suite.mjs --own-files --direct` at a phase gate, `node scripts/test-suite.mjs --own-files` at the evidence gate; full `devkit` script, a devkit-lite plan: see `docs/conventions.md`) is its own `pass` row in `evidence.md`, never a whole-suite pass: the row's summary copies the run's `selected` lines, or names the file under `proof/` that holds them, together with the `suite:` line. A run that selected nothing reads `pass: selected no test file (<n> own files)`. A gate part run with `DEVKIT_SUITE_GIT=real` is its own row too, with its own `selected` and `suite:` lines.
- A change that adds or moves a script or a test under the suite's folders edits `scripts/test-map.json` in the same commit: `node scripts/test-suite.mjs --own-files` refuses a map that misses the file, so the gate of that change fails until the map is edited.
- A plan whose message or scenario says something happens later names what wakes it (the hook, the verb or the turn), checked against the newest ADR of the command; with nothing that wakes it, the text says when the next look happens instead.

## Gates

- No code before the plan is approved: spec-sized work is an OpenSpec change
  (`openspec new change <id> --schema devkit-lite|devkit`), and the owner approves the plan
  before `implement`.
- Every delivery passes the independent review bench (`review-change`) before it is ready; the
  implementer never approves its own work.
- `.compozy/` holds the CompozyOS agents and the four loops (`devkit-change`, `devkit-review`,
  `devkit-roadmap`, `devkit-train`) that run this flow on CompozyOS; see
  [.compozy/README.md](.compozy/README.md).
