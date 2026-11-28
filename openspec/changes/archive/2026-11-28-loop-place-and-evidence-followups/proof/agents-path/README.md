# AC-8 real run (design D-11)

Run on head `077657e2` in a scratch clone (`git clone --no-hardlinks`, `origin/main` set to `3d620c1a`), with
`claude -p --plugin-dir <scratch>/lpe-clone/plugins/core` and `CLAUDE_CONFIG_DIR` set to the devkit config folder.
`<scratch>` stands for the session's scratch folder, `<worktree>` for this worktree and `<home>` for the home folder.

| File | What it holds |
| --- | --- |
| `sessions.txt` | Each session's `init` plugins line (`devkit-core@inline` from the clone, the only devkit-core) and its result |
| `tree-input.json` | The `tree` input of the round |
| `stage1-input.json`, `stage1-output.json` | `{ args, answerDir }` and the two jobs, each with its `answerFile` |
| `answers-ls.txt` | `ls -l` of the answer folder after stage 1: two files |
| `verify-input.json`, `verify-output.json` | `{ args, stage1Files }` (no `stage1` key) and the 9 verifier jobs, `failed` empty |
| `outcomes-input.json`, `outcomes-output.json` | `{ args, stage1Files, votes }` (no `stage1` key) and the outcomes with the writer jobs |
| `check-file-<reviewer>-input.json`, `-output.json` | Each writer's file checked: `{"ok":true}` |
| `review-<reviewer>.md` | The verdict file each writer wrote in the clone |
| `verify-missing.json` | `verify` with the test-coverage answer file removed: `failed` names it |
| `verify-notjson.json` | `verify` with that file holding `not json`: `failed` names it |
| `verify-rerun.json`, `verify-rerun-compare.txt` | `verify` after the job was sent once more by a second session: `failed` empty, same jobs |

The verdicts in the two review files belong to this proof run, not to the change's review round. Their blocking
finding is that the proof itself was missing at that head.
