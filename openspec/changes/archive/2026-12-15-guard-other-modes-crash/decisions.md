<!-- devkit-stage decisions result=passed attempt=1 commit=0712f742614410be23ea95100314a1acdedcd430 -->
# Decisions and ADRs

- ADR: `docs/adr/guard-edit-agent-crash-fails-closed.md` — A crash of the guard's edit or agent mode blocks the call as a crash of its bash mode does; its ask mode keeps letting the question through (drafted as `proposed`, accepted by the owner in the plan approval; applies ADR 0058's rule and does not reverse or amend it; relies on ADR 0004 and does not amend it; leaves ADR 0011's fail-open reads unchanged; declared limit: an `edit` crash judges the session's project, so a crash in a session outside devkit editing into a devkit project is not blocked)
