<!-- devkit-stage decisions result=passed attempt=1 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Decisions and ADRs

- ADR: `docs/adr/round-29-link-and-criteria-fixes.md` — The numbering of an unnumbered ADR also rewrites its citations in the folder of the change being delivered

Fix 1 contradicts ADR 0034 decision 3 ("every change folder ... keeps its citations as written"), so it is a new record amending it. Fixes 2 to 4 need none: the archive link rewrite edits only files under `openspec/changes/**`, which ADR 0003 already exempts in the archive pull request, and the criteria-id reading and the status line are easy to reverse and cross no boundary or accepted record (ADR 0039 does not fix where `/devkit status` lists a named roadmap's open change).
