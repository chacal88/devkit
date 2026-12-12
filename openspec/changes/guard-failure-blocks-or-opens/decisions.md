<!-- devkit-stage decisions result=passed attempt=1 commit=a4eaf059995202d8bd6d10736224aba364e3675e -->
# Decisions and ADRs

- ADR: `docs/adr/guard-bash-crash-fails-closed.md` — A crash of the guard's bash mode blocks the command in a project that adopted devkit or whose adoption cannot be told (status `proposed`; relies on ADR 0004 and does not amend it; leaves ADR 0011's locks unchanged; declared limit: a crash in a session outside devkit writing into a devkit project is not blocked; the owner's acceptance comes with the plan approval)
