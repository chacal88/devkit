# Release note

packs:
- devkit-openspec: minor
- devkit-core: minor
- devkit-compozy: patch

marketplace: minor

## a change that adds an ADR runs its own files' tests on a simulated train head before its pull request

- **devkit-openspec**: a new optional setting, `devkit.delivery.train_head` in `openspec/config.yaml`,
  one command, read only while `devkit.delivery.train` is on. With it, a change whose branch adds a
  decision record under `docs/adr/` or `docs/decisions/` reaches no pull request and boards no train
  until the `## Gates` table of its `evidence.md` holds a current `pass` row whose first cell starts
  `train head` and that names the declared command; that row does not stand for the change's own gate
  rows. A new step, `hooks/train-head.mjs`, builds that head: a worktree at `origin/<base>` with the
  branch's committed head joined as the train joins it (the record numbered and its citations
  rewritten), runs the declared command there and removes the worktree and its folder whether the run
  passes, fails, conflicts or is interrupted; a worktree a killed run left is removed by the next run.
  The `verify` hand-off carries the step until the row is there; a row that records a red run or a
  join conflict hands the change to the implementer as the new step `fix-train-head`, naming the
  command, or the conflicting paths and the merge of the base into the branch; such a row is set
  aside, and the step asked again, once the branch has merged the base it failed on. A join that
  refuses the change's release note or manifests is an error of the step, never a conflict. A
  command holding a `|` is refused, since no evidence cell can hold it. The train's build joins
  each boarded head through the same helper, with no change to what it runs or records. The row goes
  stale with the rest of the evidence; the base moving alone asks for no new run. `devkit-reviews`
  asks for no `train head` row; for a change that needs one, such a row stands for no gate row there
  either. A project without the key, a project without a train and a change that adds no
  record behave as before.
- **devkit-core**: the `pr-verifier` agent runs the simulated-head step the `verify` hand-off names and
  records its row, with the base and branch commits of the run, and its output under `proof/`; an
  answer other than passed, failed or conflict writes no row and is reported as a defect.
- **devkit-compozy**: the kit's `pr-verifier` agent is regenerated from the core one.
- Repository: `openspec/config.yaml` declares `train_head: "node scripts/test-suite.mjs --own-files"`;
  the flow page, `CONTRIBUTING.md` and the pack README describe the step; ADR 0022 is amended by
  ADR [train-head-gate].
