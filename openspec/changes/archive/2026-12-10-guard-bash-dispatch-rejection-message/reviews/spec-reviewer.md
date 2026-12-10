Verdict: approved
Commit: 92feff2e507c2ffa9128924cd0a8adacc28e0f72

## Spec review — guard-bash-dispatch-rejection-message

### Findings

In-scope specs: openspec/changes/guard-bash-dispatch-rejection-message/requirements.md (the change is `devkit-lite` with `skip_specs`; no canonical spec under `openspec/specs/` covers this behavior).

### Coverage
| Requirement | Status |
|---|---|
| AC-1: a throwing payload exits 1 and stderr starts with `devkit guard: ` plus the message | covered (the numeric-`cwd` test and the stubbed-reader rejection test) |
| AC-2: no stack trace in stderr | covered (both tests assert no `at ` line; the synchronous test also asserts exactly one line) |
| AC-3: a normal refusal keeps its message and exit code | covered (the normal-refusal test checks both the synchronous and the awaited path; the dispatch's catch cannot reach a refusal) |
| Out of scope: other modes and existing refusal wording | respected (only the `bash` dispatch line changed) |

The release note, `release.md`, describes the same behavior as `requirements.md`. Nothing is in the change that no requirement asks for.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
