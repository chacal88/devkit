Verdict: approved
Commit: 2af57c94a048ece7cf33ffe839cc47bc9a9180a5

## Coverage analysis — train-leave-argument-checks (round 2, `git diff origin/main...HEAD -- plugins`)

In-scope surfaces: plugins/openspec (`hooks/train-loop.mjs`: `parseDepart`, `leaveProblem`; `hooks/delivery-train-after.test.mjs`)
Blocking gaps (8-10 without a plan): 0
Seams checked (re-review: round 1 findings and the lines changed since `b55309e6`): the only `plugins` change since round 1 is the `parseDepart` comment (`train-loop.mjs:1005`), no behavior, nothing to protect; the round 1 seams are unchanged and still caught on the merged head (merge-base equals `origin/main` `5cd90fd8`): `parseDepart` `--why` guard → T22a, `leaveProblem` duplicate check through `depart()` → T22b, trailing `--why` usage error → T22; all three pass in `proof/gate-2.txt` (lines 688-690 and 818-820; `suite: 1 files, 109 tests, 109 pass, 0 fail`), and the own-files gate row in `evidence.md` names its nine `selected` lines and the `suite:` line. (mutation runs: 0; red-first stays in `proof/red.txt`)

### Findings
- [nit] [3] still open from round 1: T22's usage-error loop (`plugins/openspec/hooks/delivery-train-after.test.mjs:385-387`) pins only `code === 3` for `--leave 12 --why`; a regression that made a trailing `--why` a different usage error stays green. Asserting `out.error` starts with `--why needs a value` would pin it · write in: the same loop, same file.
- [nit] [3] still open from round 1, inherited: `leaveProblem` compares `earlier.number === number` with no type check, so an API caller passing `{ number: '12' }` and `{ number: 12 }` is not refused as a repeat; `depart()` never validated the type of `number` before this change. Backlog.

### Well covered
- `depart --leave 12 --why <option>` refused with the option named, option not read as the reason, before git/gh/lock — T22a (`delivery-train-after.test.mjs:393`), passing in `proof/gate-2.txt` on the merged head.
- A free reason starting with `--` stays a reason — T22a's `--force-it` case.
- `depart()` refusing a repeated number with the command line's text, in leave order — T22b (`delivery-train-after.test.mjs:423`), passing in `proof/gate-2.txt`.
