<!-- devkit-stage specs result=passed attempt=1 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Spec Delta

## ADDED Requirements

### Requirement: The status board names the roadmap of a named roadmap's open change
When a named roadmap lists an unfinished change that `openspec/roadmap.md` does not, `/devkit
status` SHALL list it in the block its state gives (waiting for the owner, under way or blocked), on
a line that ends by naming that roadmap, and not outside the roadmap. The line of a default
roadmap's change SHALL be unchanged, a change no roadmap lists SHALL stay outside the roadmap with
its text, and `status --json` SHALL be unchanged.

#### Scenario: A named roadmap's change under way
- **WHEN** `openspec/roadmaps/alpha.md` lists `a1`, `a1` is open at its design stage, and the language is English
- **THEN** the block "Under way" holds the row `a1` with the text `Design · roadmap alpha`, and no row `a1` is under "Outside the roadmap"

#### Scenario: A named roadmap's change waiting for the owner
- **WHEN** `a1` waits for the owner's plan approval
- **THEN** its row is in the block "Waiting for you", its text the reason that block gives today followed by ` · roadmap alpha`

#### Scenario: The default roadmap's change
- **WHEN** `openspec/roadmap.md` lists `d2`, which is open, beside the named roadmap `alpha`
- **THEN** the row of `d2` is byte for byte the row it had before this rule

#### Scenario: A change no roadmap lists
- **WHEN** an unfinished change `loose` is on no roadmap
- **THEN** it is listed under "Outside the roadmap" with the text `not on the roadmap: <where>`, as before

#### Scenario: In Portuguese
- **WHEN** the language is pt-BR
- **THEN** the row of `a1` ends with ` · do roadmap alpha`
