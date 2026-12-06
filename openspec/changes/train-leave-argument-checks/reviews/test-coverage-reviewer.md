Verdict: approved
Commit: b55309e670f19d3014490a4a087944cd20d29da2

## Coverage analysis — train-leave-argument-checks (round 1, `git diff origin/main...HEAD -- plugins`)

In-scope surfaces: plugins/openspec (`hooks/train-loop.mjs`: `parseDepart`, `leaveProblem`; `hooks/delivery-train-after.test.mjs`)
Blocking gaps (8-10 without a plan): 0
Seams checked: `parseDepart` `--why` guard (option not consumed) → caught by T22a (`--leave 12 --why --lang pt-BR` deep-equals the pt-BR reply, so consuming the option or losing `--lang` goes red); guard's option set (`DEPART_OPTIONS` vs any `--` prefix) → caught by T22a's `--force-it` case answering `[1, 'running']`; guard's two texts (`open === null` vs open `--leave`) → caught by T22a's exact `error` per case, five cases x two langs x two cwds; refusal before git/gh/lock → caught by T22a (no-git cwd, `calls` empty, held lock still present); `--why` as last argument stays usage error → caught by T22's edited loop (`--lang en` moved first, exit 3); `leaveProblem` duplicate check through `depart()` (the API seam, which the CLI's own parse-time check cannot mask) → caught by T22b's `train.depart(...)` deep-equal in en and pt-BR; duplicate check order vs reason checks and vs the `--update` check → caught by T22b's three ordered `leaveProblem` asserts; no false positive on distinct numbers → caught by T22b's `null` assert. (mutation runs: 0; red-first shown in `proof/red.txt`: T22a and T22b fail, T22 passes before the fix)

### Findings
- [nit] [3] T22's usage-error loop (`plugins/openspec/hooks/delivery-train-after.test.mjs:385-387`) pins only `code === 3` for `--leave 12 --why`; a regression that made a trailing `--why` a different usage error (any exit-3 message) stays green. Asserting `out.error` starts with `--why needs a value` would pin the H-2 claim exactly · write in: the same loop, same file.
- [nit] [3] inherited, not a gap of this change: `leaveProblem` compares `earlier.number === number` with no type check, so an API caller passing `{ number: '12' }` and `{ number: 12 }` is not refused as a repeat; `depart()` never validated the type of `number` before this change either (`train-loop.mjs:438` keys the Map by the raw value). Backlog, if the API is meant to be as strict as the command line.

### Well covered
- `depart --leave 12 --why <option>` refused with the option named, option not read as the reason, before git/gh/lock — T22a (`delivery-train-after.test.mjs:393`), exact `[code, out]` deep-equals including the rendered reply.
- A free reason starting with `--` stays a reason — T22a's `--force-it` case reaching the held lock.
- `depart()` refusing a repeated number with the command line's text, in leave order — T22b (`delivery-train-after.test.mjs:423`), cross-checked against `departMain`'s error.
