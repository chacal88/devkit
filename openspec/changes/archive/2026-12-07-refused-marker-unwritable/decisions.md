<!-- devkit-stage decisions result=passed attempt=1 commit=6d689fbdd709cbf21afec9e10c1d0a5d012f8c26 -->
# Decisions and ADRs

- ADR: `docs/adr/refused-marker-unwritable.md` — A refusal whose common-directory marker cannot be written leaves a fallback marker in the working tree, and the loop reads both

Owner's decision, not made here: the proposed record amends ADR 0048 decision 1 (the cross-pack marker contract gains a second path) and narrows its first "Negative (known limit)" consequence. ADR 0048's text is not edited. Two edits to that accepted record would be needed to keep it current, and only the owner can decide them: the `- Amended by ADR ...` status line the project adds to an amended record (as on ADR 0002, 0003, 0026), and the known-limit line, which after this change no longer holds as written ("a refusal whose marker the agent could not write still lives only in its reply").
