# Release note

packs:
- devkit-openspec: patch

## the owner's roadmap-line pull request passes the hook on its files, whatever changes are active

- **devkit-openspec**: the `gh pr create` hook lets through a pull request whose head differs from the
  default branch only by roadmap files (`openspec/roadmap.md`, `openspec/roadmaps/<name>.md`), with
  several active change folders, one or none. An empty diff, any other changed file, or a head that
  cannot be compared with the default branch keeps the previous judgement (the several-changes refusal,
  or the one active change's reviews). Train heads, slice heads and change branches are judged as
  before.
- Repository: `docs/openspec-flow.md` states the rule in the "Review and evidence before the PR" row of
  its gate table; six tests `roadmap line pr: ...` in `guard.test.mjs`.
