<!-- devkit-stage decisions result=passed attempt=1 commit=24de934c7afeee7ec8068a148e8d41d6107efb12 -->
# Decisions and ADRs

- ADR: `docs/adr/session-titles-show-stage.md` — A change session's title shows a mark, the machine, the stage word and the change id, and the run's session renames the idle item sessions (status `proposed`; the loop marks it accepted with the plan approval)

The record is written by the adr-author agent and checked by the adr-reviewer agent before the plan
approval: the guard keeps `docs/adr/` closed to every other writer of a `devkit-lite` change until then.
The planner's draft is handed to the adr-author by the coordinator.

Owner's decision, asked with the plan approval: the proposed record amends five accepted records, ADR 0013
decision 4, ADR 0014 decision 3, ADR 0017 decision 4, ADR 0020 decision 8 and ADR 0054 decision 7 (and the
reading of its header). No decision text of those records is edited. Approving the plan approves the edits
`design.md` D-12 fixes for them, word for word: one Context Note and one `- Amended by
ADR [session-titles-show-stage] (session-titles-show-stage.md)` header line each, as the project adds to an
amended record (ADR 0002, 0003, 0026). ADR 0013's Note is needed by the run-file field test (`design.md`
E-9), which reads every field of the run file from decision 4 and its Notes.
