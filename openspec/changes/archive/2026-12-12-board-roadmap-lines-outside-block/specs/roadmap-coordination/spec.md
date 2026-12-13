<!-- devkit-stage specs result=passed attempt=2 commit=3bd026db3040c588bc64196388a8513d9d380231 -->
# Spec Delta

## ADDED Requirements

### Requirement: The JSON board lists the roadmap lines its text board files outside the roadmap
`roadmap-loop.mjs status --board` SHALL give every roadmap's board, named ones included, an
`outsideLines` array beside `groups`: one row `{ "id", "kind", "text" }` per line of that roadmap
that is ticked but not archived (`ticked`), archived with its line unticked (`archived-unticked`) or
begun under the previous script (`previous`), `text` the words the text board prints for that class
in the run's language, in file order; `[]` with none, `version` still 1.

#### Scenario: A line ticked but not archived
- **WHEN** the default roadmap holds `[x] tk`, `tk`'s change is unfinished in this clone, and `status --board --lang en` runs
- **THEN** the default board's `outsideLines` holds `{ "id": "tk", "kind": "ticked", "text": "ticked on the roadmap but not archived" }`, the words of `tk`'s row under "Outside the roadmap" in `status --lang en`

#### Scenario: In Portuguese
- **WHEN** the same project runs `status --board --lang pt-BR`
- **THEN** `tk`'s row carries the text `marcada no roadmap, mas não arquivada`, the words of its row in `status --lang pt-BR`

#### Scenario: A line archived with its line unticked
- **WHEN** the default roadmap holds `[ ] d1` and `d1`'s change is archived on the default branch
- **THEN** `outsideLines` holds `{ "id": "d1", "kind": "archived-unticked", "text": "archived, its line not ticked yet" }` and `d1` is still in `groups.archived`

#### Scenario: A line begun under the previous script
- **WHEN** the default roadmap holds `[ ] p1` and `p1`'s change is unfinished with no stage header on any of its files
- **THEN** `outsideLines` holds `{ "id": "p1", "kind": "previous", "text": "began under the previous script" }` and `p1` is in no group

#### Scenario: A named roadmap's line
- **WHEN** the named roadmap `alpha` holds `[x] a2`, `a2`'s change is unfinished in this clone, and `status --board --lang en` runs
- **THEN** `alpha`'s board's `outsideLines` holds `{ "id": "a2", "kind": "ticked", "text": "ticked on the roadmap but not archived" }`, though the text `status`, which lists the default roadmap's lines only, prints no row for `a2`'s line

#### Scenario: A roadmap with none of the three
- **WHEN** a roadmap holds only lines under way, ready, waiting, stuck or archived with their lines ticked
- **THEN** its board's `outsideLines` is `[]` and the board's `version` is 1

#### Scenario: Only the text board's outside rows
- **WHEN** the run's end line of a conducted run names the id of a ticked line, and a change no roadmap lists is unfinished in this clone
- **THEN** `outsideLines` holds that ticked line once, with the outside row's words, and holds no row for the run's end line or for the change no roadmap lists

#### Scenario: The rest of the board is unchanged
- **WHEN** `status` and `status --board` run on a project whose roadmaps hold the three kinds of line
- **THEN** the text `status` prints what it printed before this requirement, and every board's groups and the top-level `outside` array are the ones printed before it
