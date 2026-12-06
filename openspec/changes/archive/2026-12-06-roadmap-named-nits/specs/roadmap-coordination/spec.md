<!-- devkit-stage specs result=passed attempt=1 commit=79ab2044ce18966bffb61267adecb12985e474c7 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A dependency may name another roadmap
An `after:` entry SHALL be a bare id, resolved in every roadmap, or `<roadmap>/<id>`, `default/<id>`
naming the default. A `<roadmap>/<id>` whose roadmap does not exist, or does not list that id, SHALL show
its line blocked with that reason, and no run SHALL start it. An entry that is neither form SHALL show
its line blocked naming that entry, and no run SHALL start it.

#### Scenario: A dependency on the default roadmap
- **WHEN** a line of `alpha` names `after: default/x` and `x` is a line of `openspec/roadmap.md`
- **THEN** the line waits while `x` is not archived, and may start once it is

#### Scenario: An unknown roadmap
- **WHEN** a line of `alpha` names `after: beta/x` and no `openspec/roadmaps/beta.md` exists
- **THEN** the line is shown blocked saying roadmap `beta` does not exist, and it is never started

#### Scenario: An id the roadmap does not list
- **WHEN** a line of `alpha` names `after: beta/x`, `beta` exists and lists no `x`
- **THEN** the line is shown blocked saying `beta` does not list `x`, and it is never started

#### Scenario: An entry that is neither form
- **WHEN** a line of `alpha` names `after: Alpha/x`, an entry that is neither a bare id nor `<roadmap>/<id>`
- **THEN** the line is shown blocked naming `Alpha/x`, the run says so once, and it is never started; a line whose entries are all of the two forms is never blocked for this reason
