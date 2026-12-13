<!-- devkit-stage decisions result=not-applicable attempt=1 commit=3bd026db3040c588bc64196388a8513d9d380231 -->
# Decisions and ADRs

No record needed: the `outsideLines` key adds rows to the JSON board from the one classifier the text board reads. ADR 0042 already decided that (one classifier for text and JSON, a versioned board contract between the openspec and panel packs). No reader uses the key yet, `version` stays 1, and the spec delta on `roadmap-coordination` fixes the shape, so the key is cheap to change or remove.
