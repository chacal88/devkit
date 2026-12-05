<!-- devkit-stage specs result=passed attempt=1 commit=330bb1cb1c627a6ba7b22bb1bf14ad9662a47677 -->
# Spec Delta

## ADDED Requirements

### Requirement: The commit agent writes the message from the staged diff
Before it writes a commit message, the commit agent SHALL read the whole staged list and the whole
staged content. Every statement of the title or body about what changed SHALL be found in the staged
diff. The change's proposal SHALL be read for the why only, and the change id and the branch name
SHALL give the title's scope only.

#### Scenario: The proposal promises more than the staged diff holds
- **WHEN** a pre-review commit-only call names one product file to ship, and the change's `proposal.md` also promises a release note and ADR citations that no staged file holds
- **THEN** the commit message states what the staged file changes and states nothing about a release note or an ADR citation

#### Scenario: A why summary is motivation only
- **WHEN** the caller gives a one- or two-sentence summary of the why and neither labelled line of a caller's body
- **THEN** the body may state that why, and every statement in the title or body about what changed is found in the staged diff

#### Scenario: A log under proof/ is named, not described
- **WHEN** the staged diff holds a log file under the change's `proof/` folder
- **THEN** the message may name that file and does not describe what the log says

### Requirement: A commit of the change's own folder claims no product change
A commit that stages only files of the change's own folder (`openspec/changes/<id>/`: its evidence,
its `proof/` logs, its plan) SHALL say that it records those files and nothing more, in the title
as in the body, and SHALL claim no product change.

#### Scenario: Only evidence files are staged
- **WHEN** a commit stages only `openspec/changes/<id>/evidence.md` and a log under `openspec/changes/<id>/proof/`, and the log mentions a product feature
- **THEN** the title's type is neither `feat` nor `fix`, and neither the title nor the body claims a product change or describes the log's feature

### Requirement: A caller's body between the two labelled lines is kept as given
When the caller's prompt holds the line `Commit body (from the caller):`, then body lines, then the
line `End of commit body (from the caller).`, before the attribution block, the commit agent SHALL
write those lines byte for byte as the commit body, followed only by the attribution lines, and
SHALL write only the title itself, from the staged diff.

#### Scenario: The body is kept byte for byte
- **WHEN** the two labelled lines enclose a body that holds a line with trailing spaces, two empty lines in a row, a line starting `#`, a line `EOF`, a line holding `$HOME` and backticks, and the line `Commit trailer: inside the body`, and the attribution block that follows gives one commit-trailer line
- **THEN** the committed message is the title, an empty line and that body byte for byte, followed only by the attribution lines the block gives, and the line `Commit trailer: inside the body` stays in the body and is not written as an attribution line

#### Scenario: Text without the labelled lines is not a body
- **WHEN** the caller's prompt holds a paragraph that reads as a complete commit body but neither labelled line
- **THEN** the agent writes the body itself from the staged diff, using that paragraph for the why only

### Requirement: A caller's body with a missing label or no line is refused
The commit agent SHALL refuse a caller's body whose start line has no end line after it, whose end
line has no start line before it, or whose two labelled lines enclose no line: it SHALL commit
nothing, push nothing and return the outcome `refused` with a reason that names the fault.

#### Scenario: No end line
- **WHEN** the prompt holds the line `Commit body (from the caller):` and no line `End of commit body (from the caller).` after it
- **THEN** the agent returns `Outcome: refused — commit body: no end line`, and the branch's head, its remote and the staged files are as before the call

#### Scenario: No start line
- **WHEN** the prompt holds the line `End of commit body (from the caller).` and no line `Commit body (from the caller):` before it
- **THEN** the agent returns `Outcome: refused — commit body: no start line`, and nothing is committed or pushed

#### Scenario: An empty body
- **WHEN** the line `End of commit body (from the caller).` directly follows the line `Commit body (from the caller):`
- **THEN** the agent returns `Outcome: refused — commit body: empty`, and nothing is committed or pushed
