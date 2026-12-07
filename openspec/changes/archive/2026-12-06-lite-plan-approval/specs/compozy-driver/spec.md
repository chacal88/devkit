<!-- devkit-stage specs result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The plan approval is the owner's answer in CompozyOS
When the plan waits for the owner's approval, the run SHALL ask it as a CompozyOS human request
naming where the plan is. An approval SHALL be written to `approval.md` by the kit's record step,
from the owner's answer, in the form the Claude driver writes; a request for changes SHALL send the
owner's words to `change-planner` and SHALL write no approval. On the short script from its flow
version 3 the same request and record step SHALL serve, with no readiness hash.

#### Scenario: The owner approves
- **WHEN** the owner answers the approval request with approve and a sentence
- **THEN** `approval.md` holds `- Status: APPROVED`, the readiness hash and the owner's sentence, and the next turn hands the implementation

#### Scenario: The owner asks for changes
- **WHEN** the owner answers with changes and a note
- **THEN** no `approval.md` is written, `change-planner` receives the note, and the approval is asked again after the plan is reviewed again

#### Scenario: The owner approves a short-script plan
- **WHEN** a `devkit-lite` change on flow version 3 waits for its approval, the run's view is `approval`, and the owner answers approve and a sentence
- **THEN** the kit's `record-approval` writes `approval.md` with `- Status: APPROVED`, the plan's digest in `- Plan:` and the owner's sentence, no `- Readiness:` line, and the next turn hands the implementation

#### Scenario: The owner asks for changes to a short-script plan
- **WHEN** that change's owner answers with changes and a note
- **THEN** no `approval.md` is written, `change-planner` receives the note, and the approval is asked again once the plan is revised, with no readiness review between
