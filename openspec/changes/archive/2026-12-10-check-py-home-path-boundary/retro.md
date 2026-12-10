<!-- devkit-stage retro result=passed attempt=1 commit=200540164c54fe276afba4d49ee9610c301ce10f -->
## Retro: check-py-home-path-boundary

1. Went wrong: the first anchor set the roadmap line asked for (line start, space, quote, backtick, `=`,
   `C:`) would have stopped the check from reporting 2090 archived lines (stack-trace URLs that start
   with `file://` and lines that start with a `host:` prefix); only a run of the new pattern over every
   tracked file on main showed it, before the plan was approved. The grill's own `requirements.md` held
   literal sample paths and a host that the home-path check refused, so the planner had to stop and the
   file was rewritten with placeholders. The plan expected 6 and 19 selected files and the runs selected
   7 and 20: `CONTRIBUTING.md` is a key of the map and selects `forced-failure-recipe.test.mjs`.
2. Better next time: a change that narrows or anchors a detection pattern lists the lines it stops
   reporting as well as the ones it newly reports, from a run over every tracked file on main; path and
   host examples in a change's own files use `<name>` and `<host>` placeholders; the planner brief states
   the expected `selected` count by reading `selectTests` over every own file, documents included.
3. Remember: the anchor set lacks `(`, `[`, `<`, `,` and `;` (reviewer nit); no archive line is affected
   today, and the scrub's rule rewrites a home folder anywhere.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A pattern-narrowing change lists the lines it stops reporting, from a run over main | process-friction | rule | project |
| 2 | Path and host examples in a change's files use placeholders | process-friction | rule | project |
| 3 | The planner brief states the expected selected count over every own file | process-friction | memory-only | project |

## Proposed updates

### `docs/conventions.md` (rule)
One line under the plan rules: a change that narrows or anchors a detection pattern lists the lines it stops reporting as well as the ones it newly reports, from a run over every tracked file on main at a named commit.
- Answer: approved
- Applied: yes

### `docs/conventions.md` (rule)
One line: path and host examples in a change's own files use `<name>` and `<host>` placeholders, never a literal sample, because the home-path check reads the change folder.
- Answer: approved
- Applied: yes

### Brief notes (coordinator's memory)
Proposal 3 is a note in the coordinator's memory; no repository file changes: the planner brief states the expected `selected` count by reading `selectTests` over every own file, documents included.
- Answer: approved
- Scope: memory scope, no repository file
- Applied: yes
