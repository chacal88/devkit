# Release note

packs:
- devkit-openspec: minor
- devkit-core: minor
- devkit-compozy: patch

## A delivered change is left alone, and an ADR is accepted only with the owner's words

- **devkit-openspec**: a further pull request of a change whose release note the base already holds is no
  longer asked to assign its release again. The project loop's and the two-pull-request hand-offs now say
  that only an end of `next` says the work is ready, and the two-pull-request rows ask for each acceptance
  criterion id. `accept-decisions` now takes `--approved-by owner|delegate`: only the owner's approval, or
  the owner's own words given later with `--words`, marks a decision record accepted. A delegated or
  standing approval leaves the record proposed and says so in `approval.md`. A proposed record never holds
  the delivery.
- **devkit-core**: the commit agent takes the pull request's acceptance criteria from `requirements.md` on
  the short script and from `proposal.md` on the full one. A review round now writes `review.md` with its
  stage header on line 1 through the new `review-round.mjs review-md` command, on both review paths.
- **devkit-compozy**: the CompozyOS copy of the commit agent follows the new criteria rule.
