<!-- devkit-stage specs result=passed attempt=1 commit=292674cc396d76c43ee300561a9763c6b41911d7 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The lists of names the record holds are bounded
The names of the TAP files not kept and the lines of the reports not read SHALL each take at most 4,000 characters per list, measured as the length of the list's written items joined by their separator, label and count excluded. Over one record, those lists of every owner together SHALL take at most 12,000 characters by the same measure: the lists a record's kept raw sections already write spend that budget first, and the lists the record writes anew spend what is left in the order the record writes them. The record SHALL name whole items only and SHALL count the items it does not name: a list its own limit cuts says `(the list's limit of 4000 characters)`, and a list the record's budget cuts, an item past it still within its own limit, says `(the record's limit of 12000 characters)`. Every owner SHALL keep its failure section and its row in the record whatever the budget leaves of its lists.

#### Scenario: The list of TAP files not kept at its limit
- **WHEN** the names of the TAP files not kept, as written and joined by `, `, take 3,999 characters, exactly 4,000 characters, or 4,001 characters with the last name
- **THEN** the record names every file in the first two cases, and in the third names all but the last and adds `and 1 more (the list's limit of 4000 characters)`

#### Scenario: The list of reports not read at its limit
- **WHEN** the lines of the reports not read, joined by newlines, take 3,999 characters, exactly 4,000 characters, or 4,001 characters with the last line
- **THEN** the record writes every line in the first two cases, and in the third all but the last and a last line `- 1 more reports not read (the list's limit of 4000 characters)`

#### Scenario: Ten owners over the record's budget
- **WHEN** a red train's record has ten owners, each leaving 4,000 characters of names of TAP files not kept and 4,000 characters of lines of reports not read
- **THEN** the two kinds of list of all ten owners together take at most 12,000 characters, every owner still has its `Failure of` section and its `## Left` row, and each owner whose list the budget cut writes that list's line with the count of items not named and `(the record's limit of 12000 characters)`

#### Scenario: The record's budget at its edge
- **WHEN** the lists of one record take, in the order written, 4,000, 4,000 and 1,000 characters, then a last list of reports not read takes 2,999 characters, exactly 3,000 characters, or 3,001 characters with its last line
- **THEN** the record writes every list whole in the first two cases, and in the third writes the last list's first line and a last line `- 1 more reports not read (the record's limit of 12000 characters)`

#### Scenario: A kept run section spends the budget first
- **WHEN** a red `depart --update` rewrites a record whose kept run section already names 8,000 characters of TAP files not kept and reports not read, and the new run leaves 4,000 characters of TAP names not kept and one report not read
- **THEN** the kept section is written back unchanged, the new run names its TAP files whole, and its report is counted with `(the record's limit of 12000 characters)`
