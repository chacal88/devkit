# Setup of the real run

Places, all new and named for this change, under `~/devkit-proof/`: `wrefused-market` (marketplace `devkit-wrefused`,
its `core` and `openspec` folders symlinks to this worktree's `plugins/core` and `plugins/openspec`, versions copied
from their `plugin.json`: 0.20.4 and 0.62.5), `wrefused-origin.git` (a local bare origin; no GitHub repository),
`wrefused-scratch` (the project), `wrefused-seed` (the two seeded plans before they were committed on their branches) and
`wrefused-log` (the raw streams). The sibling `preopen-*` folders were only read for their form.

The packs were added with `claude plugin marketplace add` and `claude plugin install ... --scope project`, in the scratch
only; `claude plugin list` there shows `devkit-core@devkit-wrefused` 0.20.4 and `devkit-openspec@devkit-wrefused` 0.62.5 enabled.

The scratch's `openspec/config.yaml` has `schema: devkit-lite`, the language `en` and, after the first tick ended
`waiting-by-hand`, `ship: devkit-lite: pr` (a project that declares no ship mode delivers by hand, and the loop stops there).
`.claude/settings.local.json` (not committed) sets `DEVKIT_HOOK_LOG` to `~/devkit-proof/wrefused-log/hook.jsonl`, the
plugin options language `en`, load limit `400`, machines `[]`.

Round 1 (items `wr-refused`, `wr-allowed`) ran the ticks with the bare stored prompt; its files are in `bare-prompt/` and
`diagnosis*.txt` there explains why it recorded nothing. Round 2 (items `wr-denied`, `wr-permitted`, seeded on branches of
their own name, `openspec/changes/<id>/` with `requirements.md`, `proposal.md` and `tasks.md`, each `result=passed`) ran
with the envelope and is the proof. `flow-check.mjs <id>` on a seeded branch names the implementation stage as the next one.

A first tick was started by mistake with `--permission-mode bypassPermissions` and stopped within seconds: it claimed the
item and made its worktree, wrote nothing else, and its output was set aside and not used. The ticks that count run with
`--permission-mode acceptEdits` and the `--allowedTools` list in `run.md`.
