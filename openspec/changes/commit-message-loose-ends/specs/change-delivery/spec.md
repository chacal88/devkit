<!-- devkit-stage specs result=passed attempt=1 commit=e37404eed59e1c5dbd75505ede9b50f0b2c84f30 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The commit agent writes the message from the staged diff
Before it writes a commit message, the commit agent SHALL read the whole staged list and the whole
staged content. Every statement of the title or body about what changed SHALL be found in the staged
diff. The change's proposal SHALL be read for the why only, and the change id and the branch name
SHALL give the title's scope only. A remark of the caller's prompt about the call's timing (that
review comes next, that the commit comes before review, when or how fast the caller wants it) is a
fact about the call, not about the change: the agent SHALL NOT state it in the title or in a body it
writes, and a caller's body SHALL still be written byte for byte, whatever it says.

#### Scenario: The proposal promises more than the staged diff holds
- **WHEN** a pre-review commit-only call names one product file to ship, and the change's `proposal.md` also promises a release note and ADR citations that no staged file holds
- **THEN** the commit message states what the staged file changes and states nothing about a release note or an ADR citation

#### Scenario: A why summary is motivation only
- **WHEN** the caller gives a one- or two-sentence summary of the why and neither labelled line of a caller's body
- **THEN** the body may state that why, and every statement in the title or body about what changed is found in the staged diff

#### Scenario: A log under proof/ is named, not described
- **WHEN** the staged diff holds a log file under the change's `proof/` folder
- **THEN** the message may name that file and does not describe what the log says

#### Scenario: A timing remark stays out of a message the agent writes
- **WHEN** the caller's prompt says that this is a pre-review commit, that review runs next and that the caller wants it done quickly, and holds neither labelled line of a caller's body
- **THEN** neither the title nor the body states when review runs, that the commit comes before review, or how soon the caller wants it

#### Scenario: A caller's body is kept even when it speaks of timing
- **WHEN** the caller's prompt holds the same timing remark outside the labelled lines, and a caller's body between them holds a line about when review runs
- **THEN** the committed body is the caller's body byte for byte, that line included, and the title states no timing remark

### Requirement: A caller's body with a missing label or no line is refused
The commit agent SHALL refuse a caller's body whose label line appears twice, whose end line has no
start line before it (an end line that comes before the start line included), whose start line has no
end line after it, or whose two labelled lines enclose no line. It SHALL check these faults in that
order and refuse at the first that holds, with the reason `repeated label`, `no start line`,
`no end line` or `empty`. It SHALL commit nothing, push nothing and return the outcome `refused` with
that reason, and it SHALL leave the index, the files and the remote as they were.

#### Scenario: No end line
- **WHEN** the prompt holds the line `Commit body (from the caller):` and no line `End of commit body (from the caller).` after it
- **THEN** the agent returns `Outcome: refused — commit body: no end line`, and the branch's head, its remote and the staged files are as before the call

#### Scenario: No start line
- **WHEN** the prompt holds the line `End of commit body (from the caller).` and no line `Commit body (from the caller):` before it
- **THEN** the agent returns `Outcome: refused — commit body: no start line`, and nothing is committed or pushed

#### Scenario: An empty body
- **WHEN** the line `End of commit body (from the caller).` directly follows the line `Commit body (from the caller):`
- **THEN** the agent returns `Outcome: refused — commit body: empty`, and nothing is committed or pushed

#### Scenario: A repeated label line
- **WHEN** the prompt holds the line `Commit body (from the caller):` twice, or the line `End of commit body (from the caller).` twice, each alone on its line
- **THEN** the agent returns `Outcome: refused — commit body: repeated label`, and the branch's head, its remote, the staged files and the working tree are as before the call

#### Scenario: An end line before the start line
- **WHEN** the line `End of commit body (from the caller).` comes before the line `Commit body (from the caller):`, each appearing once
- **THEN** the agent returns `Outcome: refused — commit body: no start line`, not `no end line`, and the branch's head, its remote, the staged files and the working tree are as before the call

#### Scenario: Two faults at once
- **WHEN** the prompt holds the line `Commit body (from the caller):` twice and no line `End of commit body (from the caller).`
- **THEN** the agent returns `Outcome: refused — commit body: repeated label`, the first fault in the order, and nothing is committed or pushed
