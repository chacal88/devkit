<!-- devkit-stage specs result=passed attempt=1 commit=331ed714ace1eb2242e63beb651ed1a9cde3fb52 -->
# Spec Delta

## ADDED Requirements

### Requirement: Every owner wait's gate can be asked as a request
The run's `request` command SHALL accept every gate an owner wait of a change's drive records, the
train's aside, and the grill: it SHALL write the request file and name it on the change's line for the
owner. A gate that no delegation may name SHALL be recorded as a line for the owner, never as a
delegated hold, whatever the standing answers say. A gate a request does not accept SHALL be refused,
naming every gate a request accepts, and SHALL write nothing.

#### Scenario: A delivery by hand
- **WHEN** `a`'s drive ends waiting for a delivery by hand and its session runs `request --change a --gate by-hand --file <draft>`
- **THEN** the command exits 0, `openspec/changes/a/requests/1-by-hand.md` holds the request, and `a`'s line for the owner names `1-by-hand`

#### Scenario: Every gate of an owner wait
- **WHEN** a request is written for any gate an owner wait records, the train's aside, or for the grill
- **THEN** its file is written and read back with that gate, and an owner wait added later whose gate a request refuses fails a test

#### Scenario: A gate no delegation names
- **WHEN** the standing answers list `by-hand` under `## Delegations` and `a`'s session writes a `by-hand` request
- **THEN** `a` gets a line for the owner naming the request, and no delegated hold

#### Scenario: A gate a request does not accept
- **WHEN** a request names the gate `train`, or a gate no list holds
- **THEN** it is refused `unknown-gate` with every gate a request accepts named, and no request file and no line for the owner are written
