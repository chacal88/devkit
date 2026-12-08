# Design

Change: `train-record-list-budget` · Date: 2026-12-07 · Owner: the repository owner · PRD / tech spec:
n/a (sources: [proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)).
The `devkit-lite` script has no design stage; this file holds the how the proposal leaves out, so the
implementer makes no design choice. Every path and line number was read at the plan base `292674cc`
(`main` `a272fc01`). Paths outside this folder are written in backticks, not linked.

## Context

**What bounds the lists today.** `plugins/openspec/hooks/train-loop.mjs` holds the limits beside each
other (`:50`-`:58`): `TESTS_TEXT_CHARS = 40000` (one budget per record, ADR 0047 decision 5, rule D-9 of
`train-failure-record`) and `NAMES_LIST_CHARS = 4000` (per list and owner, D-5). `namesWithin(items,
joiner)` (`:267`) names whole items while their join takes at most `NAMES_LIST_CHARS` and answers
`{ named, rest }`; `restOfList(count, what)` (`:272`) writes `<count> <what> (the list's limit of 4000
characters)`. `tapsNotKept(files)` (`:275`) writes the `### Left out` line `- TAP files not kept (limit
20): <named>, and <rest>` (joiner `, `), `reportsNotRead(unread)` (`:282`) the `### Reports not read`
lines (joiner a newline, a last line `- <rest>`). `renderDetails(details, budget)` (`:289`) calls them in
that order, after spending `budget.left` on the failing tests through `namedWithin` (`:243`).
`writeTrainRecord(record)` (`:320`) builds one `budget = { left }` per record (`:337`), the kept raw text
having spent it first through `namedChars` (`:386`), and hands it to every owner's `renderDetails` in the
order the record writes the owners: the left entries, then the run failures (`:343`-`:350`).

**Where kept raw text comes from.** `depart --update` (`updateTrain`, `:774`) reads the record back with
`readFailureDetails` (`:400`): each left entry's text after its tail and each `## Failure of run ...`
section whole, written back unchanged (D-8); only the new red run's details are rendered anew (`:807`).
A departure, an emptied train and a `base-red` end render every owner anew and keep no raw text.

**The scope sentence of ADR 0047 decision 5, which this change amends.** "The failing-test text written
in one record, every owner's together and the kept raw text included, stops at 40,000 characters [...]
The TAP files not kept and the reports not read are named up to 4,000 characters per list and owner, the
rest counted [...]. The limits are constants of the departure, not settings." The change sits on the
second sentence's side: it adds a record-wide bound to the per-list one and keeps "constants, not
settings". ADR 0047's rejected alternatives (more tail lines, parsing the runner's output, TAP inside the
record, artifacts only, a flag, inheriting the variable) do not touch a names budget; none is taken here.

**What a record of many leavers measures.** A planning measure at the base (a scratch script importing
`train-loop.mjs`, no suite file) of the record that the `train-record-body-bound` test of
`delivery-train-next.test.mjs` builds (three leavers, 1,500 TAP files not kept and 1,500 reports not read
each) gives 69,473 characters, 23,892 of them the six name lists (3,983 and 3,981 per owner). Under the
budget the lists take at most 12,000, so that record drops to about 57,600 characters, under the 65,536
the test's premise asserts (T-5).

## Decisions

**D-1 The constant and the budget field.** Beside `NAMES_LIST_CHARS`:
`const NAMES_TEXT_CHARS = 12000; // every list that names items one by one, over one record (train-record-list-budget)`.
`writeTrainRecord` builds
`const budget = { left: TESTS_TEXT_CHARS - ..., names: Math.max(0, NAMES_TEXT_CHARS - raw.reduce((sum, text) => sum + listedChars(text), 0)) };`
with the same `raw` list it builds today (`:336`). The comment above it says both budgets are one per
record, spent first by the kept raw text. The record's other lines are unchanged.

**D-2 The two limits in one helper.** `namesWithin(items, joiner, budget)` (the third argument the
object `renderDetails` received, A-4):

- `room = Math.min(NAMES_LIST_CHARS, budget.names ?? Infinity)`; `count` grows while
  `items.slice(0, count + 1).join(joiner).length <= room`, as today against `NAMES_LIST_CHARS`.
- `named = items.slice(0, count).join(joiner)`; when `budget.names !== undefined`,
  `budget.names -= named.length` (never below 0, since `named.length <= room`).
- `by` is `'record'` when an item is left (`count < items.length`) and the first item left would still
  fit the list's own limit (`items.slice(0, count + 1).join(joiner).length <= NAMES_LIST_CHARS`), else
  `'list'`. It answers `{ named, rest: items.length - count, by }`.
- `restOfList(count, what, by)` writes `(the record's limit of ${NAMES_TEXT_CHARS} characters)` for
  `by === 'record'` and `(the list's limit of ${NAMES_LIST_CHARS} characters)` otherwise.
- `tapsNotKept(files, budget)` and `reportsNotRead(unread, budget)` pass `budget` through and hand `by`
  to `restOfList`; `renderDetails` calls them with its own `budget`. The line shapes are unchanged.

A `budget` with no `names` field (every existing call of `renderDetails` in the tests, `{ left: 40000 }`)
gives `room = 4000`, spends nothing and never answers `'record'`: today's text exactly (AC-4). Whole
items only, so an item is never cut (AC-2). The order of spending is the order of writing: within an
owner the TAP line (in `### Left out`) before `### Reports not read`, as `renderDetails` writes them;
across owners the order of `writeTrainRecord`'s calls.

**D-3 Kept raw text spends the budget first.** A new internal reader beside `namedChars`,
`listedChars(raw)`: the characters of the names budget that a kept raw text already writes, by D-2's
measure. Over the lines of `raw` outside every fence (`fencedLines`, already imported):

- a line matching `^- TAP files not kept \(limit \d+\): ` counts the length of the rest of the line once a
  trailing count is removed: `(?:^|, and )\d+ more \(the (?:list|record)'s limit of \d+ characters\)$`;
- a line exactly `### Reports not read` opens a list: after its blank line, the following lines up to the
  first blank line or the end of `raw` are the list; a last line matching
  `^- \d+ more reports not read \(the (?:list|record)'s limit of \d+ characters\)$` is the count and
  is left out; the rest, joined by newlines, counts its length.

It reads a record written before this change (only `the list's limit` counts) and after it. Unterminated
input: an unclosed fence makes every line after it fenced, so nothing there counts; a `### Reports not
read` at the end of `raw` with no line after counts 0; an empty `raw` counts 0. A count the reader cannot
find (a hand-edited line) leaves that list's whole text counted, the conservative side: the new owners
name less, never more. This is the D-9 rule of the failing-test budget, applied to the names: kept text is
never rewritten, so it cannot be cut, and what the record writes anew takes what is left. Kept sections
come before the new run's section in every record `updateTrain` writes (the left entries and the kept
run sections first, the new run last, `:808`), so "kept first" and "in the order written" agree.

**D-4 Not changed.** `bodyOf`, `BODY_CHARS`, `BODY_FILE`, `namedWithin`, `namedChars`, `keepDetails`,
`copyTaps`, `tapItem`, `readFailureDetails`, `parseTrainRecord`, the failure tails and every other
section and limit (A-6). `listedChars` is not exported: its cases are proven through `writeTrainRecord`.

**D-5 The flow page.** `docs/openspec-flow.md`, "A red train" (`:714`), the sentence "The TAP files not
kept and the reports not read are named up to 4,000 characters per list, the rest counted;" becomes "The
TAP files not kept and the reports not read are named up to 4,000 characters per list and 12,000
characters over all the lists of a record, those a rewrite keeps spending it first, the rest counted;".
A grep of the test files for `characters per list` and `up to 4,000` finds no test that pins the page's
sentence.

**D-6 The amendment of ADR 0047 decision 5 (the owner's, task 1.7).** Accepted by the owner on 2026-12-07,
relayed by the coordinator, in the form "edit in place": the owner's word to "accept the amendment of
decision 5 of ADR 0047, editing it in place?" was `Sim, no lugar`. The sentence "The TAP
files not kept and the reports not read are named up to 4,000 characters per list and owner, the rest
counted," becomes "The TAP files not kept and the reports not read are named up to 4,000 characters per
list and owner and, every owner's lists together and the kept raw text included, 12,000 characters per
record, the rest counted, each count saying which limit left it out,". The ADR header gains the line
`- Amended: decision 5, the names budget of one record, by change train-record-list-budget, accepted by
the owner on 2026-12-07 ("Sim, no lugar")`. No new ADR is written and no other accepted ADR (ADR 0046
included) is edited. No test reads ADR 0047's text (grep of the test files for
`0047-train-failure-record` and `per list and owner`: none).

## Alternatives considered

| Option | Why not |
| --- | --- |
| Replace the per-list limit by the record's budget alone | One owner's first list could take all 12,000 characters and leave every other owner's lists empty; A-2 keeps the per-list limit first |
| A budget per owner (8,000) instead of per record | Still grows with the number of leavers, which is the line's problem |
| Count kept raw text as zero (new owners spend 12,000 afresh) | A record rewritten by several `depart --update` runs grows by up to 8,000 characters per red run, past the record-wide bound the spec states; decision 5 already counts kept raw text for the failing tests |
| Bound the whole record by one total | Out of scope (requirements): tails and the `## Left` table are not lists of names |
| A setting for the number | Decision 5: the limits are constants of the departure |

## Tests

Each test states its invariant, owner layer and suite in a comment, as the file's tests do. CLAUDE.md's
rule before changing a test: the new cases' invariant is "the lists that name items one by one take at
most 12,000 characters per record, every owner still in the record, each list saying which limit cut
it"; the owner layer is `train-loop.mjs`'s `writeTrainRecord` and `renderDetails`, unit level; the suite
is the delivery-train files, `plugins/openspec/hooks/delivery-train-archives.test.mjs`, a new section
at the end of the file,
`// ---------------------------------------------------------------- the record's names budget (train-record-list-budget)`.
Each case measures the written lists with its own regular expressions over the record (never with
`listedChars`), and asserts the measure of every list it builds before using it, as the D-5 tests do
(`taking`).

- **T-1** `delivery-train train-record-list-budget AC-1 AC-2 AC-6 ten owners: the lists of ten leavers take at most 12000 characters together and every owner keeps its section and row`.
  `train.writeTrainRecord` of the `tailed` shape with ten left entries `c0` to `c9` (`why: 'red'`, a
  tail, `details` whose `bounded` has no tests, two TAP names not kept measuring 4,000 and two reports
  not read measuring 4,000). Asserts: every `## Failure of \`c<i>\`` heading and every `## Left` row;
  `c0`'s two lists and `c1`'s TAP list whole; `c1`'s reports `- 2 more reports not read (the record's
  limit of 12000 characters)`; `c2` to `c9`: `- TAP files not kept (limit 20): 2 more (the record's
  limit of 12000 characters)` and the same reports line; the measured total is 12,000 and at most
  12,000. Red at the base: every owner names its lists whole (80,000 characters).
- **T-2** `delivery-train train-record-list-budget AC-3 edge: lists of 11999 and 12000 characters are written whole, one of 12001 loses its last item to the record's count`.
  Two owners: the first with a TAP list of 4,000 and reports of 4,000, the second with a TAP list of
  1,000 (one name) and two report lines measuring 2,999, 3,000, then 3,001. Whole in the first two
  cases; in the third the second owner's first report line, then `- 1 more reports not read (the
  record's limit of 12000 characters)`. Red at the base in the third case.
- **T-3** `delivery-train train-record-list-budget AC-4 within: one owner within both limits is written as before, and a budget with no names field changes nothing`.
  One owner with lists of 4,000 and 4,000: `renderDetails(d, { left: 40000 })` equals
  `renderDetails(d, { left: 40000, names: 12000 })`, that budget's `names` is 4,000 afterwards, and the
  record `writeTrainRecord` writes holds that text. Red at the base on the spent `names` only.
- **T-4** `delivery-train train-record-list-budget D-3 kept: a kept run section's lists spend the budget before the new run's`.
  `runFailures: [kept, added]`: `kept` a `## Failure of run 2 ...` raw section whose `### Left out` TAP
  line names 4,000 characters and ends `, and 3 more (the list's limit of 4000 characters)`, whose
  `### Reports not read` list measures 4,000 and ends `- 2 more reports not read (the list's limit of
  4000 characters)`, and whose fenced tail holds a decoy line `- TAP files not kept (limit 20): \`zz\``;
  `added` a new run with a TAP list of 4,000 and one report. Asserts: `kept` written whole; the new run's
  TAP list whole; its report `- 1 more reports not read (the record's limit of 12000 characters)`. A
  second record, whose kept section opens a fence it never closes before its two lists, counts neither:
  the new run's TAP list and its report are written whole. Red at the base on the record's count.
- **T-6** `delivery-train train-record-list-budget AC-2 exhausted: an owner reached with the budget at zero writes only the count line, with the record's wording, and still keeps its section`.
- **T-7** `delivery-train train-record-list-budget AC-2 which limit: a list cut by its own 4000 characters says the list's limit, and one cut by the record's budget says the record's limit`.
- **T-5, a fixture edit, no new test.** `plugins/openspec/hooks/delivery-train-next.test.mjs`, the test
  `delivery-train P9 N3 train-record-body-bound AC-1 AC-4: a record of three leavers past 65,536 characters ...`
  (`:107`). Invariant, unchanged: a red record too long for GitHub opens its pull request with a cut body
  of at most 65,000 characters while the record on the branch stays whole; owner layer `train-loop.mjs`'s
  `next` (`open-train-pr`, `clean-train`); suite the delivery-train files, that file. Its premise
  `text.length > 65536` (`:129`) holds today only through the name lists (D-1's measure): each tail line
  `not ok ${i} - ${id}` (`:123`) gains ` ${'x'.repeat(100)}`, which the planning measure puts at about
  93,700 characters before the budget and 81,800 after. Its assertions stay as they are.

**Tests that pin the changed text, by grep** (`list's limit`, `NAMES_LIST_CHARS`, `renderDetails`,
`tapsLeftOut`, `unread:`, `Reports not read`, `not kept (limit`, and the budget's field names `left` and
`names` in the files that build a budget):

| Test | File | After the change |
| --- | --- | --- |
| `train-failure-record D-5 D-9 keepDetails, copyTaps and renderDetails ...` (`:711`) | `delivery-train-archives.test.mjs` | green unchanged: budgets `{ left }`, lists of 5 names and 1 report |
| `train-failure-record D-6 renderDetails writes a subsection only when it has an item` (`:774`) | same | green unchanged: `{ left: 40000 }` |
| the D-4 copy-failed case (`:894`) and the tail-fence case (`:810`) | same | green unchanged: `{ left: 40000 }` |
| `train-failure-record D-5 not kept list ...` (`:982`), `... reports list ...` (`:997`) | same | green unchanged (AC-4): no `names` field, so `the list's limit` as today |
| `train-failure-record D-9 kept runs ...` (`:1017`) | same | green unchanged: its kept section has no list, `listedChars` counts 0 |
| `train-failure-record AC-7 tap files ...` (`:130`), `AC-8 unread ...` (`:183`) | `delivery-train-depart-failures.test.mjs` | green unchanged: one owner, 5 names and 1 report, far under both limits |
| `delivery-train P9 N3 train-record-body-bound AC-1 AC-4 ...` (`:107`) | `delivery-train-next.test.mjs` | red on its premise without T-5's fixture edit; green with it |

No test compares a budget object by its field list, and no message table holds the list's wording.
`scripts/test-map.json` maps `plugins/openspec/hooks/train-loop.mjs` to both edited test files in `files`
and `direct`; an edited suite test also selects itself (`scripts/test-suite.mjs`, rule S1). No test or
script is added or moved, so the map is not edited.

## Implementation plan

**Per surface.** One surface, `devkit-openspec`: the hook module `train-loop.mjs` (D-1 to D-3), two of
its test files, the flow page, the delivery-train spec delta and ADR 0047.
No agent, skill, message table or CLI output changes.

**File structure.**

| Action | Path |
| --- | --- |
| Modify | `plugins/openspec/hooks/train-loop.mjs` |
| Modify | `plugins/openspec/hooks/delivery-train-archives.test.mjs` |
| Modify | `plugins/openspec/hooks/delivery-train-next.test.mjs` (fixture only) |
| Modify | `docs/openspec-flow.md` |
| Modify | `docs/adr/0047-train-failure-record.md` (task 1.7) |
| Create | `openspec/changes/train-record-list-budget/proof/` (the saved runs) |

**Estimate.** Optimistic 2 h, likely 3.5 h, pessimistic 6 h (a base merge that brings
`train-record-failures-first` and a second selective gate).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| T-1 to T-4 and their red run | 1.0 | Testing | LOW |
| T-5 fixture edit and its runs | 0.5 | Testing | LOW |
| D-1 to D-3 in `train-loop.mjs` | 1.0 | Core | MEDIUM |
| D-5 flow page, D-6 ADR amendment | 0.3 | Documentation | LOW |
| Phase gate and evidence gate | 0.7 | Testing | LOW |

**Risks.**

| Id | Risk | Probability × impact | Mitigation |
| --- | --- | --- | --- |
| R-1 | `listedChars` misreads a kept line and the new run names more than the budget allows | LOW × MEDIUM | D-3's conservative side (an unreadable count counts the whole line); T-4 covers both wordings, the decoy in a fence and an unclosed fence |
| R-2 | Another test builds a large record from name lists and loses its premise, as T-5's does | LOW × MEDIUM | The grep table above; the phase gate runs every `direct` test of `train-loop.mjs` |
| R-3 | `train-record-failures-first` (open on `openspec/roadmaps/train.md`) edits `writeTrainRecord`'s failure sections before this lands | MEDIUM × LOW | Task 1.1 merges `origin/main` and corrects this plan in the same commit; D-1 touches only the budget line |

**Assumptions.**

- The owner accepts the amendment of decision 5 before the plan's approval (A-1, `requirements.md`).
- `NAMES_TEXT_CHARS = 12000` and the measure (A-2), the wording `(the record's limit of 12000
  characters)` (A-3) and the optional field (A-4) are as `requirements.md` states.
- `updateTrain` writes kept sections before the new run's (`train-loop.mjs:805`-`:808` at the base); a
  change to that order re-opens D-3's last sentence.

**Dependencies.** `train-failure-record` (delivered: the limits, D-8, D-9); `train-record-body-bound`
(delivered: `bodyOf`, unchanged, and the test T-5 edits). None open.

## Rollback

Revert the change's commit: the constant, the reader and the helpers' third argument go, records are
written with the per-list limit only, as before. Records already written under the budget stay readable:
`parseTrainRecord` reads neither list, and `listedChars` is gone with the revert. The ADR text, if
amended in place, is reverted in the same commit.
