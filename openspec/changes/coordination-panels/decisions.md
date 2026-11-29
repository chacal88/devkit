<!-- devkit-stage decisions result=passed attempt=1 commit=100d2730c1ce7818d22392f84e3829ca2084f378 -->
# Decisions and ADRs

- ADR: `docs/adr/0042-coordination-panels.md` — The panels read the change state, a JSON board of every roadmap and the files of the change shown and of the session's own change

Numbering: the record is numbered 0042 by hand, the coordinator's exception of 2026-11-29 under the owner's delegation (`Você tem que responder. Eu não vou responder.`), the same as ADR 0041's: a train join that numbers a record rewrites its citations inside the change's folder, and the train's own pull request then fails its `devkit-reviews` check (train 32, pull request 206: `66dda83 (chore(train): join a1bb10e and renumber its release above the train) changes openspec/changes/git-seam-tests/evidence.md, openspec/changes/git-seam-tests/proof/train-head.txt: the train's own commits change only release files, the CI pin, the roadmap files and openspec/trains/32.md`); numbered, it is nothing for the delivery to number, and the exception ends with the roadmap line `train-ci-citation-allowlist` (`openspec/roadmaps/train.md`).

Decisions that need no record of their own: who acts (`waiting-for-owner` and `blocked` the owner's, every other state Claude's) is a reading of ADR 0017's states inside the pane, easy to reverse and crossing no boundary; the new pane replacing the old one in this change is already set by ADR 0010 decision 7 and D-11 of `docs/coordination-design.md`.
