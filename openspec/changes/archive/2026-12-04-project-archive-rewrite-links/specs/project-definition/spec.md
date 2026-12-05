<!-- devkit-stage specs result=passed attempt=1 commit=200455df14d1229dd69d8a57056084cc2fa0e0b9 -->
# Spec Delta

## ADDED Requirements

### Requirement: The slice archive rewrites the links that leave the moved folder
Right after `openspec archive` moves a slice's folder from `openspec/changes/<slice>/` to
`openspec/changes/archive/<date>-<slice>/`, the slice's archive command SHALL run the same link
rewrite the change archive step runs on the moved folder: a link that left the folder gains one
leading `../`, every other link stays as written. Its successful output SHALL stay as it was.

#### Scenario: A link that leaves the slice folder
- **WHEN** the slice `billing`'s `business.md` links `[vision](../../../docs/design/billing/1-business-vision.md)`, that file exists, and `project-loop.mjs archive billing` exits 0
- **THEN** the archived `business.md` links `../../../../docs/design/billing/1-business-vision.md`, which resolves from the archived folder

#### Scenario: Links the rewrite leaves alone
- **WHEN** the same file also links `[roadmap](roadmap.md)` and `https://example.com/x.md`
- **THEN** both are as written after the archive

#### Scenario: The output of a successful archive
- **WHEN** the archive of `billing` succeeds, whether or not a link was rewritten
- **THEN** it prints a JSON body with exactly the keys `version`, `slice`, `result` and `reply`, `result` `archived` and the `archived-slice` reply, as before, and lists no rewritten link

#### Scenario: The rewrite fails after the move
- **WHEN** `openspec archive` has moved `billing` and the rewrite fails, as when a second folder `openspec/changes/archive/2020-01-01-billing/` exists
- **THEN** the command exits 3, its error message holds the rewrite's own message and says the slice folder was already moved, the move is not undone, and no file of either archived folder is written
