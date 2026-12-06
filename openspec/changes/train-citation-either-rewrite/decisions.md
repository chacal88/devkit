<!-- devkit-stage decisions result=not-applicable attempt=1 commit=90a2c25ab26c4edc279c3d9b1335555b69ae1f27 -->
# Decisions and ADRs

No record needed: the change fixes the train's line check in two functions of `plugins/openspec/hooks/deliver-check.mjs` so it accepts what the join already writes under ADR 0034 decision 3 and ADR 0040 decision 1 (whose folder boundary it keeps), and builds the earlier records lazily; it is easy to reverse, crosses no boundary, picks no technology and contradicts no accepted record.
