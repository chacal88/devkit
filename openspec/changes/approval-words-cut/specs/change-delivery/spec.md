<!-- devkit-stage specs result=passed attempt=1 commit=6f1de1bbb7271cec0818c3b03e3e3f8e11dd7883 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The review round limit is two plus the rounds the owner authorized
The delivery checker SHALL stop at `stop-review-deadlock` when a review rejects, at the current commit or
gone stale after a later commit, and `review.md`'s last consensus is a failure at the round limit: 2 plus
the code-review rounds the owner authorized, a round authorized for a conflict resolution's review not
counted. Below the limit, a re-review after a failed round SHALL be the next round, carrying the limit
when above 2.

#### Scenario: No authorization
- **WHEN** nothing is recorded and `review.md` ends at `Consensus: FAIL (round 2/2)` with a current rejected review
- **THEN** the next step is `stop-review-deadlock`, and no `review` step carries a `limit`

#### Scenario: One authorization
- **WHEN** one authorized round is recorded and `review.md` ends at `Consensus: FAIL (round 2/2)` with a current rejected review
- **THEN** the next step is `fix-review`, and once the fix stales the rejected review, `review` with round 3 and limit 3

#### Scenario: The authorized round failed too
- **WHEN** one authorized round is recorded and `review.md` ends at `Consensus: FAIL (round 3/3)` with a current rejected review
- **THEN** the next step is `stop-review-deadlock`

#### Scenario: A round authorized for the resolution
- **WHEN** one round authorized for a conflict resolution's review is recorded and `review.md` ends at `Consensus: FAIL (round 2/2)` with a current rejected review
- **THEN** the next step is `stop-review-deadlock`

#### Scenario: A record that cannot be read
- **WHEN** the record of declared steps cannot be read
- **THEN** the limit is 2

#### Scenario: A fix committed after the last round failed
- **WHEN** nothing is recorded, `review.md` ends at `Consensus: FAIL (round 2/2)`, and a later product commit makes the rejected review stale
- **THEN** the next step is `stop-review-deadlock` naming that reviewer, and no `review` step is given until the owner's words for one more round are recorded

#### Scenario: Stale approvals after the last round failed
- **WHEN** `review.md` ends at `Consensus: FAIL (round 2/2)` and every verdict, now stale, approves or declines
- **THEN** the next step is `review` at round 1, as before
