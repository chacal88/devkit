# review-round Specification

## Purpose
Says what the review round's script (`review-round.mjs` and its Workflow script) asks of each
reviewer, which stage-1 answers it accepts, what it gives the session to write the verdict files, and
what its file check refuses, so that both paths of the round refuse the same answers.

## Requirements

### Requirement: The outcomes command gives the writer prompts
`review-round.mjs outcomes` SHALL print, besides `outcomes`, `failed` and `verifiersFailed`, a `jobs`
list with one entry per outcome, in the order of `outcomes`: `{ reviewer, agentType:
"devkit-core:<reviewer>", prompt }`, where `prompt` is the stage-3 writer prompt the `workflow` path
sends that reviewer for the same outcome. A reviewer listed in `failed` SHALL have no job.

#### Scenario: Two outcomes give two writer jobs
- **WHEN** `review-round.mjs outcomes` runs with a bench of `code-quality-reviewer` and `test-coverage-reviewer`, both stage-1 answers usable
- **THEN** it exits 0 and `jobs` holds two entries, in the order of `outcomes`, with the agent types `devkit-core:code-quality-reviewer` and `devkit-core:test-coverage-reviewer`, and each `prompt` is the prompt the Workflow script's write stage sends that reviewer for the same fixtures

#### Scenario: A failed reviewer gets no writer job
- **WHEN** the stage-1 answer of one reviewer of the bench is unusable
- **THEN** that reviewer is in `failed` and in no entry of `jobs`

#### Scenario: The other keys keep their shape
- **WHEN** `review-round.mjs outcomes` runs on the fixtures of the existing suite
- **THEN** `outcomes`, `failed` and `verifiersFailed` hold what they held before this change

### Requirement: The stage-1 prompt names one sha per disposition
The stage-1 prompt SHALL say that a disposition is either `fixed in <sha>`, naming exactly one sha
(the commit that holds the fix), or `refuted: <evidence>`. A disposition that names two shas SHALL
make the stage-1 answer unusable, as before this change.

#### Scenario: The prompt states the rule
- **WHEN** `review-round.mjs stage1` prints the prompt of a reviewer
- **THEN** the prompt says that `fixed in` names exactly one sha, the commit that holds the fix, and that the other form is `refuted: <evidence>`

#### Scenario: Two shas are refused
- **WHEN** a stage-1 answer carries the disposition `fixed in abc1234 and def5678`
- **THEN** that reviewer is listed in `failed` as `review stage failed: <reviewer> review`

### Requirement: The stage-1 prompt asks for HEAD and the files read
The stage-1 prompt SHALL ask for `commit` as `git rev-parse HEAD` prints it in the worktree, for a
`read` list of the repo-relative paths the reviewer opened and a `notRead` list of the paths of its
remit it did not open, and SHALL say that `sections` holds no `Verdict:` and no `Commit:` line. The
prompt SHALL NOT carry the value of `args.head`.

#### Scenario: The prompt asks for the commit and both lists
- **WHEN** `review-round.mjs stage1` prints the prompt of a reviewer
- **THEN** the prompt names `git rev-parse HEAD`, `read` and `notRead`, its JSON shape holds the keys `read` and `notRead`, and it says that `sections` holds neither a `Verdict:` line nor a `Commit:` line

#### Scenario: The prompt does not give the answer away
- **WHEN** the prompt is built for `args` whose `head` is a given sha
- **THEN** the prompt does not contain that sha

### Requirement: A review round needs the head sha
The `args` of a review round SHALL hold `head`, the full 40-hex sha `git rev-parse HEAD` prints in
the change's worktree. Every command of `review-round.mjs` that takes `args` SHALL refuse `args`
without such a `head` as an input error (exit 3, `review input invalid:`), and the Workflow script
SHALL refuse it before any agent runs.

#### Scenario: A command without head
- **WHEN** `review-round.mjs stage1`, `verify`, `outcomes` or `consolidate` runs with `args` that have no `head`, or a `head` of 7 hex characters
- **THEN** it exits 3 and stderr starts with `review input invalid:`

#### Scenario: The Workflow script without head
- **WHEN** the Workflow script runs with `args` that have no `head`
- **THEN** it throws an error starting `review input invalid:` and starts no agent

### Requirement: A stage-1 answer at another commit fails its review stage
A stage-1 answer whose `commit` is not equal to `args.head` SHALL be unusable, on both paths: the
reviewer SHALL be listed in `failed` as `review stage failed: <reviewer> review` and SHALL get no
verifier job and no outcome, before the verify stage.

#### Scenario: A padded short sha on the agents path
- **WHEN** `review-round.mjs verify` runs with `args.head` set and a stage-1 answer whose `commit` is the first 7 characters of `args.head` followed by 33 zeros
- **THEN** that reviewer is in `failed` as `review stage failed: <reviewer> review` and no job of `jobs` names it

#### Scenario: The same answer on the workflow path
- **WHEN** the Workflow script receives that stage-1 answer
- **THEN** its result lists the reviewer in `failed` with the same error, no verifier and no writer call names it, and `reviewMd` is null

#### Scenario: The commit of HEAD passes
- **WHEN** a stage-1 answer's `commit` equals `args.head`
- **THEN** the reviewer is not in `failed`

### Requirement: A partial stage-1 answer fails its review stage
A stage-1 answer SHALL hold a `read` list and a `notRead` list of paths. An answer whose `notRead` is
not empty, whose `read` is empty while `declined` is `false`, or that lacks either list SHALL be
unusable, on both paths, with the same failure as a wrong commit. A declined answer with an empty
`read` SHALL be usable.

#### Scenario: A path of its remit not read
- **WHEN** a stage-1 answer has `notRead: ["src/b.ts"]`
- **THEN** that reviewer is in `failed` as `review stage failed: <reviewer> review` and gets no verifier job

#### Scenario: Nothing read and not declined
- **WHEN** a stage-1 answer has `read: []` and `declined: false`
- **THEN** that reviewer is in `failed` the same way

#### Scenario: A declined reviewer that read nothing
- **WHEN** a stage-1 answer has `read: []`, `notRead: []` and `declined: true`
- **THEN** the reviewer is not in `failed` and its outcome's verdict is `declined`

#### Scenario: A list missing
- **WHEN** a stage-1 answer has no `read` key, or no `notRead` key
- **THEN** that reviewer is in `failed` the same way

### Requirement: A verdict file carries one Verdict line and one Commit line
Before it builds an outcome, the round SHALL remove from the stage-1 `sections` text every line that
begins, after optional spaces, with `Verdict:` or `Commit:`, so that neither the outcome's `sections`
nor the writer prompt carries such a line besides the writer prompt's own line 1 and line 2.

#### Scenario: A stage-1 text with its own lines
- **WHEN** a stage-1 `sections` text is `Verdict: approved\nCommit: <sha>\n\n## Notes\nBody`
- **THEN** the outcome's `sections` holds `## Notes` and `Body` and no line beginning with `Verdict:` or `Commit:`, and the writer prompt names `Verdict:` only in its `line 1:` instruction and `Commit:` only in its `line 2:` instruction

#### Scenario: The file written from it
- **WHEN** a verdict file is written as that writer prompt says
- **THEN** it has exactly one line beginning with `Verdict:` (line 1) and one beginning with `Commit:` (line 2), and `check-file` exits 0 for it

#### Scenario: An indented line
- **WHEN** a stage-1 `sections` text holds the line `  Verdict: rejected`
- **THEN** the outcome's `sections` does not hold it

### Requirement: The file check refuses a second Verdict or Commit line
`review-round.mjs check-file` SHALL exit 2 with stderr starting `review file mismatch: <file>:` when
any line after line 2 of the verdict file begins, after optional spaces, with `Verdict:` or
`Commit:`. Its other checks SHALL stay as they are.

#### Scenario: A second Verdict line
- **WHEN** a verdict file matches its outcome on lines 1 and 2 and holds `Verdict: rejected` further down
- **THEN** `check-file` exits 2 and stderr starts with `review file mismatch: <file>:` and names that line's number

#### Scenario: A second Commit line
- **WHEN** a verdict file matches its outcome on lines 1 and 2 and holds `Commit: <sha>` further down
- **THEN** `check-file` exits 2 with the same prefix

#### Scenario: A clean file
- **WHEN** a verdict file holds no line beginning with `Verdict:` or `Commit:` after line 2 and matches its outcome otherwise
- **THEN** `check-file` exits 0

### Requirement: The review skill fills the head and sends the writer jobs
The `review-change` skill SHALL tell its caller to fill `args.head` with the full sha that
`git rev-parse HEAD` prints in the change's worktree, and its `agents` path SHALL send, in stage 3,
the `jobs` prompts of `review-round.mjs outcomes`. The `ship-change` `review` row SHALL say how
`args.head` is filled.

#### Scenario: The skill text
- **WHEN** `plugins/core/skills/review-change/SKILL.md` is read
- **THEN** its `args` sentence names `head` and `git rev-parse HEAD`, and its third `agents` step names the `jobs` of `review-round.mjs outcomes` as the prompts it sends

#### Scenario: The ship-change review row
- **WHEN** the `review` row of `plugins/openspec/skills/ship-change/SKILL.md` is read
- **THEN** it names `args.head` and `git rev-parse HEAD`

### Requirement: The round reads the uncommitted paths from git
`review-round.mjs tree` SHALL print the worktree's head sha and the uncommitted paths that count: a
tracked path outside `openspec/` with a staged or unstaged change (both paths of a rename or copy),
and an untracked path outside `openspec/` and outside `.claude/`. A path under `openspec/` SHALL
never count. The `args` of a round SHALL hold those paths as `dirty`; every command that takes
`args`, and the Workflow script, SHALL refuse `args` without a `dirty` list.

#### Scenario: Only openspec files are uncommitted
- **WHEN** `review-round.mjs tree` runs in a worktree where `openspec/changes/<id>/evidence.md` and `openspec/changes/<id>/design.md` are edited and not committed, and `openspec/changes/<id>/notes.md` is untracked
- **THEN** it prints the head sha and an empty `dirty` list

#### Scenario: Paths that count
- **WHEN** `src/a.mjs` is edited, `src/b.mjs` is staged, `src/new.mjs` is untracked, `.claude/settings.json` is tracked and edited, and `src/old.mjs` is renamed to `openspec/moved.mjs`
- **THEN** `dirty` lists `src/a.mjs`, `src/b.mjs`, `src/new.mjs`, `.claude/settings.json` and `src/old.mjs`, and no `openspec/` path

#### Scenario: An untracked path under .claude
- **WHEN** the only uncommitted path is the untracked `.claude/worktrees/x/a.txt`
- **THEN** `dirty` is empty

#### Scenario: The same rule as the delivery check
- **WHEN** `review-round.mjs tree` and `deliver-check.mjs` read the same worktree, for each tree of the scenarios above
- **THEN** the round's `dirty` list holds exactly the paths the delivery check counts as uncommitted

#### Scenario: A root that is not a git worktree with a commit
- **WHEN** `review-round.mjs tree` runs with a `root` that is a folder with no git, or a git repository with no commit yet
- **THEN** it exits 3, prints nothing on stdout, and stderr is `review input invalid: <root> is not a git worktree with a commit`

#### Scenario: A missing or malformed root
- **WHEN** `review-round.mjs tree` runs with input that has no `root`, or a `root` that is not a non-empty string
- **THEN** it exits 3 and stderr is `review input invalid: root must be a path`

#### Scenario: A relative root
- **WHEN** `review-round.mjs tree` runs with `root` `.` from inside the worktree
- **THEN** it prints the same `head` and `dirty` as with the worktree's absolute path

#### Scenario: A command without dirty
- **WHEN** `review-round.mjs stage1`, `verify`, `outcomes` or `consolidate` runs with `args` that have no `dirty`, or a `dirty` that is not a list of non-empty strings
- **THEN** it exits 3 and stderr starts with `review input invalid:`

#### Scenario: The Workflow script without dirty
- **WHEN** the Workflow script runs with `args` that have no `dirty`
- **THEN** it throws an error starting `review input invalid:` and starts no agent

### Requirement: The round marks a verdict's Commit line from git
Line 2 of every verdict file a round asks for SHALL be `Commit: <args.head>` followed by
` (uncommitted changes)` exactly when `args.dirty` is not empty. The stage-1 prompt SHALL NOT ask the
reviewer whether the tree is dirty, SHALL say that the round marks the line from git and by which
rule, and an `uncommitted` key in a stage-1 answer SHALL change nothing.

#### Scenario: A round with only openspec files uncommitted
- **WHEN** a round runs with `args.dirty` empty while `openspec/changes/<id>/evidence.md` is not committed, and its reviewers approve
- **THEN** each writer prompt's line 2 is `Commit: <args.head>` with no marker, and `deliver-check.mjs <id>` reads those verdicts as current

#### Scenario: A round with a product file uncommitted
- **WHEN** a round runs with `args.dirty` holding `src/a.mjs`
- **THEN** each writer prompt's line 2 is `Commit: <args.head> (uncommitted changes)`, `check-file` expects that line, and `deliver-check.mjs <id>` lists the written verdicts as stale, recorded with uncommitted changes

#### Scenario: A reviewer's own flag
- **WHEN** a stage-1 answer carries `uncommitted: true` and `args.dirty` is empty
- **THEN** the outcome's writer prompt has line 2 with no marker, and the answer is not refused for the key

#### Scenario: The stage-1 prompt
- **WHEN** `review-round.mjs stage1` prints the prompt of a reviewer
- **THEN** its JSON shape holds no `uncommitted` key, and it says that the round marks the `Commit:` line from git when a path outside `openspec/` is uncommitted

#### Scenario: The skill text
- **WHEN** `plugins/core/skills/review-change/SKILL.md` and the `review` row of `plugins/openspec/skills/ship-change/SKILL.md` are read
- **THEN** both say that `args.head` and `args.dirty` come from `review-round.mjs tree`, run in the change's worktree right before the round

### Requirement: A round beyond the second runs within the authorized limit
The round script SHALL accept an optional `limit` argument, a whole number of 2 or more, 2 when
absent, and a round from 1 to that limit; a round above 2 SHALL also need the owner's recorded words
(requirement "A round beyond the second needs the owner's recorded words"). The prompts and
`review.md` SHALL name the round as `round <n> of <limit>` and `(round <n>/<limit>)`, and a failed
round at the limit SHALL say the owner decides.

#### Scenario: A third round with its limit
- **WHEN** the round runs with `round: 3`, `limit: 3` and the owner's words recorded for round 3 in `args.owner`
- **THEN** the arguments are accepted and `review.md` reads `Consensus: FAIL (round 3/3)` on a failure, with the deadlock sentence after round 3

#### Scenario: A third round with no limit
- **WHEN** the round runs with `round: 3` and no `limit`
- **THEN** the arguments are refused, as before

#### Scenario: A round above its limit
- **WHEN** the round runs with `round: 4` and `limit: 3`
- **THEN** the arguments are refused

#### Scenario: A limit below two
- **WHEN** the round runs with `limit: 1`, or a limit that is not a whole number
- **THEN** the arguments are refused

#### Scenario: No limit
- **WHEN** the round runs with `round: 2` and no `limit`
- **THEN** the texts are those of today: `round 2 of 2`, `(round 2/2)` and the deadlock after round 2

### Requirement: A disposition keeps its whole text
A finding's disposition SHALL reach its outcome line and the writer prompt whole, on both paths: a
reviewer's own `refuted: <evidence>` or `fixed in <sha>`, and the `refuted: <e1> / <e2>` the round
builds from each refuting verifier's evidence, with no length cap and no `…`. A disposition SHALL stay
one line: runs of whitespace become one space and `·` becomes `-`, as before this change.

#### Scenario: A reviewer's own long refutation
- **WHEN** a stage-1 answer lists a finding with the disposition `refuted: ` followed by 600 characters of evidence
- **THEN** the finding's outcome line ends with ` · refuted: ` and the whole 600 characters, the writer prompt holds that line, and neither ends the evidence with `…`

#### Scenario: Long evidence of the verifiers
- **WHEN** two of the three verifiers of an `important` finding refute it, each with evidence longer than 400 characters
- **THEN** the finding's outcome line ends with ` · refuted: <first evidence> / <second evidence>`, each evidence whole, and the writer prompt holds that line

#### Scenario: Still one line
- **WHEN** a reviewer's own disposition holds a line break and a `·`
- **THEN** its outcome line holds one space for the line break and `-` for the `·`

### Requirement: The writer prompt leaves out the reviewer's own summary
The writer prompt SHALL leave out every summary section of a stage-1 `sections` text. A summary
section is a line `## Summary` or `### Summary`, in any case, with no text after the word but spaces.
The text under it, up to the next heading of the same or a higher level or the end, goes too. A line
inside a fenced code block is no heading, and an unclosed fence runs to the end. The rest of `sections`
SHALL reach the writer prompt verbatim.

#### Scenario: A summary between two sections
- **WHEN** `sections` is `### Notes\nKept.\n\n### Summary\n- 2 findings; F1 is open\n\n### Next\nKept too.`
- **THEN** the writer prompt holds `### Notes\nKept.\n\n` followed by `### Next\nKept too.`, and not the line `- 2 findings; F1 is open`

#### Scenario: A second-level summary in another case
- **WHEN** `sections` holds `## SUMMARY` followed by a `### Detail` heading, its text, and then a `## Notes` heading
- **THEN** the writer prompt holds neither `## SUMMARY` nor `### Detail` nor its text, and holds `## Notes` and what follows it

#### Scenario: No summary section
- **WHEN** `sections` holds no summary heading, or only a `#### Summary` or `# Summary` heading
- **THEN** the writer prompt holds `sections` byte for byte

#### Scenario: A summary heading inside a fence
- **WHEN** the line `### Summary` of `sections` sits between two fence lines
- **THEN** the writer prompt holds `sections` byte for byte

#### Scenario: An unclosed fence under a summary
- **WHEN** a `### Summary` heading of `sections` is followed by a fence line that no later line closes, and then by a `### Notes` heading
- **THEN** the writer prompt holds nothing of `sections` from the `### Summary` line to the end

### Requirement: The writer prompt asks for the round's summary
The writer prompt SHALL ask, as the file's last section, for the line `### Summary`, then one line built
from the outcome: `- N findings (B blocking, I important, T nit) + P praise; open: <ids>; fixed: <ids>;
refuted: <ids>`. B, I, T and P count the findings of each severity and N is B + I + T. The id lists hold
blocking, important and nit findings, in the outcome's order, joined by `, `. An empty list reads `none`.

#### Scenario: Every list filled
- **WHEN** an outcome holds F1 blocking refuted by the verifiers, F2 important open, F3 nit open, F4 praise, F5 important with `fixed in abc1234` and F6 nit with the reviewer's own `refuted: <evidence>`
- **THEN** the writer prompt asks for `### Summary` and then `- 5 findings (1 blocking, 2 important, 2 nit) + 1 praise; open: F2, F3; fixed: F5; refuted: F1, F6`, after the `sections` text

#### Scenario: No findings
- **WHEN** an outcome holds no finding
- **THEN** the line is `- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none`

#### Scenario: A refuted blocking finding on both paths
- **WHEN** a round's only finding is a `blocking` one that two of its three verifiers refute, each with evidence longer than 400 characters, and the reviewer's `sections` holds a `### Summary` that calls it open
- **THEN** on the `workflow` path and in the `jobs` of `review-round.mjs outcomes` the outcome's verdict is `approved`. Its line ends with ` · refuted: ` and both pieces of evidence whole. The writer prompt holds `open: none` and `refuted: F1` and not the reviewer's summary line

#### Scenario: The prompt names no second header line
- **WHEN** the writer prompt is built for any outcome
- **THEN** it names `Verdict:` only in its `line 1:` instruction and `Commit:` only in its `line 2:` instruction

### Requirement: A round beyond the second needs the owner's recorded words
The Workflow script and every `review-round.mjs` command that takes `args` SHALL refuse a round
above 2 whose `args.owner` does not hold the owner's words for that round and for the review's scope
(`resolution` when `args.verdictDir` is set, `review` otherwise), with an error starting
`review input invalid:` that names the missing authorization, before any agent starts. A round of 1
or 2 SHALL take no `args.owner`.

#### Scenario: A third round without the owner's words, on the Workflow path
- **WHEN** the Workflow script runs with `round: 3`, `limit: 3` and no `args.owner`
- **THEN** it throws `review input invalid: round 3 needs the owner's authorization: args.owner holds no words recorded for round 3 of scope review (change-loop.mjs declare <change> review-round)`, starts no agent, and returns no section for `review.md`

#### Scenario: A third round without the owner's words, on the agents path
- **WHEN** `review-round.mjs stage1`, `verify`, `outcomes` or `consolidate` runs with `args` of `round: 3`, `limit: 3` and no `owner`
- **THEN** it exits 3, prints nothing on stdout, and stderr starts with `review input invalid: round 3 needs the owner's authorization:`

#### Scenario: An owner that is not an object
- **WHEN** a round of `round: 3` and `limit: 3` gets `args.owner` as an array or a string
- **THEN** the arguments are refused with `review input invalid: args.owner must be an object`, on the Workflow path and by every `review-round.mjs` command that takes `args`

#### Scenario: Words of another round or scope
- **WHEN** a round of `round: 4` gets an `args.owner` whose `round` is 3, or a code review gets one whose `scope` is `resolution`
- **THEN** the arguments are refused, the error naming the round or the scope they must hold

#### Scenario: Words that are not the owner's words
- **WHEN** `args.owner.words` is not a string, is empty or blank, or is longer than 200 characters
- **THEN** the arguments are refused with `review input invalid: args.owner.words must be the owner's words, 1 to 200 characters`

#### Scenario: Words on an early round
- **WHEN** a round of `round: 1` or `round: 2` gets an `args.owner` object
- **THEN** the arguments are refused with `review input invalid: args.owner is only for a round above 2`, and an absent or `null` `owner` is accepted

### Requirement: The owner command reads the owner's words from the record
`review-round.mjs owner`, given `{ changeDir, scope, round }`, SHALL print `{ owner: null }` for a
round of 1 or 2 without reading anything, and for a round above 2 `{ owner: { round, scope, words } }`
with the words of the last `review-round` entry of `<changeDir>/declared.json` for that round and
scope, an entry with no scope reading as `review`. It SHALL read the record by the rules of the
delivery check and exit 3 when no words are recorded.

#### Scenario: The words of an authorized round
- **WHEN** `declared.json` holds a `review-round` entry of scope `review`, round 3 and words `Sim, libera`, and `owner` runs with scope `review` and round 3
- **THEN** it exits 0 and prints `{ "owner": { "round": 3, "scope": "review", "words": "Sim, libera" } }`

#### Scenario: No words recorded for the round
- **WHEN** `owner` runs with round 3 and the record is missing, or holds entries only for another round or the other scope
- **THEN** it exits 3, prints nothing on stdout, and stderr starts with `review input invalid: round 3 needs the owner's authorization:` and names the record's path

#### Scenario: An unreadable record
- **WHEN** `declared.json` is empty, is not JSON, holds no object, has a version other than 1 or no list of steps
- **THEN** `owner` exits 3 and stderr names the record's path and the delivery check's reason for it

#### Scenario: An early round
- **WHEN** `owner` runs with round 1 or 2, with or without a record
- **THEN** it exits 0 and prints `{ "owner": null }`

#### Scenario: A malformed input
- **WHEN** `owner` runs with no `changeDir`, a `scope` other than `review` or `resolution`, or a `round` that is not a whole number of 1 or more
- **THEN** it exits 3 and stderr starts with `review input invalid:`

#### Scenario: The same reading as the delivery check
- **WHEN** `owner` and `deliver-check.mjs` read the same `declared.json`, for each record of the scenarios above
- **THEN** `owner` refuses an unreadable record exactly when the delivery check reads it as unreadable, and finds words for a round and scope exactly when the delivery check lists a `review-round` entry of that round and scope

### Requirement: The round's section quotes the owner's words
For a round above 2, the section the round consolidates for `review.md`, or for `resolution.md` in a
resolution call, SHALL hold one line `` Owner's words for round <n>: "`<words>`" `` after its
`Consensus:` line: the words of `args.owner`, with each run of white space made one space and each
backtick printed as `'`, inside a backtick span within the double quotes. A round of 1 or 2 SHALL
print the section it prints today, with no such line.

#### Scenario: An authorized third round
- **WHEN** a round runs with `round: 3`, `limit: 3` and `args.owner` holding `Sim, libera`
- **THEN** its section reads `Consensus: <PASS|FAIL> (round 3/3)`, then a blank line, then `` Owner's words for round 3: "`Sim, libera`" ``, and holds no other line starting `Owner's words`

#### Scenario: A backtick inside the words
- **WHEN** a round runs with `round: 3`, `limit: 3` and `args.owner` holding `` Sim, `libera` ``
- **THEN** its line reads `` Owner's words for round 3: "`Sim, 'libera'`" ``, with no backtick inside the span

#### Scenario: Two authorized rounds
- **WHEN** round 3 runs with the words recorded for round 3 and round 4 runs with the words recorded for round 4, each appending its section
- **THEN** the section of round 3 quotes only the words of round 3 and the section of round 4 quotes only the words of round 4

#### Scenario: A resolution round
- **WHEN** a resolution call runs with `round: 3`, `limit: 3`, `verdictDir: "reviews/resolution"` and the words recorded for round 3 of scope `resolution`
- **THEN** the section for `resolution.md` quotes those words, never the words of scope `review`

#### Scenario: Rounds one and two
- **WHEN** a round runs with `round: 1` or `round: 2`
- **THEN** its section is byte for byte the one the round script of the base prints for the same input, with no line starting `Owner's words`

#### Scenario: The deadlock reading is unchanged
- **WHEN** a `review.md` holds an authorized round's section whose quoted words contain `Consensus: PASS (round 9/9)`
- **THEN** the delivery check reads the section's own `Consensus:` line, its round and its result

### Requirement: The review skill fills the owner's words from the record
The `review-change` skill SHALL tell its caller to fill `args.owner`, for a round above 2, with the
`owner` that `review-round.mjs owner` prints, unchanged, and SHALL NOT ask the session to copy the
owner's words into the section's notes. The `review` and `review-resolution` rows of the
`ship-change` skill SHALL say how `args.owner` is filled.

#### Scenario: The skill text
- **WHEN** `plugins/core/skills/review-change/SKILL.md` is read
- **THEN** its `args` sentence names `owner` and `review-round.mjs owner` with `{ changeDir, scope, round }`, and its rounds rule no longer says to quote the owner's words in the notes

#### Scenario: The ship-change rows
- **WHEN** the `review` and `review-resolution` rows of `plugins/openspec/skills/ship-change/SKILL.md` are read
- **THEN** each names `args.owner` and `review-round.mjs owner`, with the scope `review` or `resolution`

### Requirement: On the agents path each reviewer is given a stage-1 answer file
`review-round.mjs stage1` given `answerDir`, an absolute folder, SHALL give each job an `answerFile`,
`<answerDir>/<reviewer>.json`. Its prompt SHALL ask the reviewer to write its stage-1 object there as JSON. Without
`answerDir` the jobs SHALL be as before. A relative or empty `answerDir` SHALL be an input error. The Workflow
script's prompts SHALL not change.

#### Scenario: Stage 1 with an answer folder
- **WHEN** `review-round.mjs stage1` runs with `args` and `answerDir: "/tmp/round"` for a bench of two reviewers
- **THEN** each job holds `answerFile: "/tmp/round/<reviewer>.json"` and its prompt names that file

#### Scenario: Stage 1 without an answer folder
- **WHEN** `review-round.mjs stage1` runs with `args` alone
- **THEN** its jobs and prompts are the ones it gave before this change

#### Scenario: A relative answer folder
- **WHEN** `review-round.mjs stage1` runs with `answerDir: "round"`
- **THEN** it exits 3 and stderr starts with `review input invalid:`

#### Scenario: The Workflow script
- **WHEN** the Workflow script builds its stage-1 prompts
- **THEN** no prompt names an answer file

### Requirement: The verify and outcomes commands read the stage-1 answers from files
`verify` and `outcomes` given `stage1Files`, an object from reviewer to absolute path, SHALL read each reviewer's
stage-1 answer from its file, as JSON or as a text whose last fenced `json` block holds it. They SHALL give the same
jobs, `failed`, outcomes and writer jobs as the same answers passed in `stage1`. A missing, unreadable or unparseable
file SHALL be `review stage failed: <reviewer> review`. Passing both inputs SHALL be an input error.

#### Scenario: The same answers from files and inline
- **WHEN** `verify` and `outcomes` run once with `stage1` holding two answers and once with `stage1Files` naming files that hold the same answers
- **THEN** both runs give the same output

#### Scenario: A reviewer that left no file
- **WHEN** `verify` runs with `stage1Files` naming a path that does not exist for one reviewer
- **THEN** that reviewer is in `failed` as `review stage failed: <reviewer> review` and no job names it

#### Scenario: A file that does not parse
- **WHEN** a reviewer's file holds text that is neither JSON nor a text with a fenced `json` block
- **THEN** that reviewer is in `failed` the same way

#### Scenario: Both inputs
- **WHEN** `verify` runs with both `stage1` and `stage1Files`
- **THEN** it exits 3 and stderr starts with `review input invalid:`

#### Scenario: A relative path
- **WHEN** `stage1Files` maps a reviewer to `answers/cq.json`
- **THEN** it exits 3 and stderr starts with `review input invalid:`

### Requirement: The writer prompt names a shell route to the same path when the Write tool refuses it
The writer prompt SHALL say, on the line right after the one naming the verdict file's path, that when the
Write tool refuses that path the writer writes the same file, with the same content, through the Bash tool
as one heredoc whose delimiter is quoted (`<<'DEVKIT_VERDICT_EOF'`) and whose redirection target is that
same path, unquoted, and never to another folder. The line SHALL be
the same on both paths of the round, with or without a preamble, and SHALL name neither `Verdict:` nor
`Commit:`.

#### Scenario: Every kind of outcome carries the route (AC-1)
- **WHEN** the writer prompt is built for an `approved`, a `rejected` and a `declined` outcome of a round whose change folder is `openspec/changes/demo`
- **THEN** in each prompt the line after `Write your verdict file openspec/changes/demo/reviews/<reviewer>.md, overwriting it, and write nothing else.` is the route line naming `cat > openspec/changes/demo/reviews/<reviewer>.md <<'DEVKIT_VERDICT_EOF'`, and the prompt holds that line once

#### Scenario: A resolution round names its own folder (AC-1)
- **WHEN** the round's `args` set `verdictDir: "reviews/resolution"`
- **THEN** the route line names `openspec/changes/demo/reviews/resolution/<reviewer>.md`, the same path as the line before it, and no other path

#### Scenario: Both paths, with and without a preamble (AC-2)
- **WHEN** a round runs once on the `workflow` path and once through `review-round.mjs outcomes` on the `agents` path, each with an empty preamble and with the preamble `PRE`
- **THEN** every writer call of the `workflow` path and every entry of `jobs` holds the same route line right after its verdict path line, and the prompts with a preamble start with `PRE` followed by a blank line

#### Scenario: The other lines are unchanged (AC-3)
- **WHEN** the route line is taken out of the writer prompt of a fixed outcome
- **THEN** the rest equals the prompt this round gave before the route line was added, byte for byte; the prompt still names `Verdict:` only in its `line 1:` instruction and `Commit:` only in its `line 2:` instruction, and a file written from it passes `review-round.mjs check-file`

### Requirement: On the agents path each job's prompt is also a file
`review-round.mjs stage1` and `review-round.mjs outcomes`, given `answerDir`, an absolute folder, SHALL write each
job's printed `prompt` to a file, byte for byte, and give its path as the job's `promptFile`:
`<answerDir>/<reviewer>.stage1.prompt.md` for `stage1`, `<answerDir>/<reviewer>.stage3.prompt.md` for `outcomes`.
The folder SHALL be created when missing.

#### Scenario: Stage 1 with an answer folder
- **WHEN** `review-round.mjs stage1` runs with `args` and `answerDir: "/tmp/round"`, a folder that does not exist, for a bench of two reviewers
- **THEN** each job holds `promptFile: "/tmp/round/<reviewer>.stage1.prompt.md"`, and that file's bytes equal the job's `prompt`, answer-file line included

#### Scenario: Stage 3 with an answer folder
- **WHEN** `review-round.mjs outcomes` runs with `args`, `stage1Files`, `votes` and `answerDir: "/tmp/round"` for a bench of two reviewers
- **THEN** each entry of `jobs` holds `promptFile: "/tmp/round/<reviewer>.stage3.prompt.md"`, that file's bytes equal the entry's `prompt`, and `outcomes`, `failed`, `verifiersFailed` and every other key of `jobs` equal the output of the same call without `answerDir`

### Requirement: Without an answer folder no prompt file is written
Without `answerDir`, `review-round.mjs stage1` and `review-round.mjs outcomes` SHALL write no file and give no
`promptFile`; their output SHALL be the one they gave before this change. A relative, empty or non-text
`answerDir` SHALL be an input error on both, refused before any file is read or written.

#### Scenario: No answer folder
- **WHEN** `review-round.mjs stage1` or `review-round.mjs outcomes` runs without `answerDir`
- **THEN** no job holds `promptFile` and the command writes no file

#### Scenario: A relative answer folder on outcomes
- **WHEN** `review-round.mjs outcomes` runs with `answerDir: "answers"`
- **THEN** it exits 3, stderr starts with `review input invalid: answerDir must be an absolute folder`, and no folder `answers` is created

### Requirement: The review skill hands each agent its prompt file
On the `agents` path the `review-change` skill SHALL pass the round's `answerDir` to `stage1` and to `outcomes`,
and SHALL send each stage-1 reviewer and each stage-3 writer an `Agent` call whose prompt names the job's
`promptFile` and tells the agent to read it and follow it exactly, never the printed prompt pasted or retyped.

#### Scenario: The skill text
- **WHEN** `plugins/core/skills/review-change/SKILL.md` is read
- **THEN** its first and third `agents` steps name `promptFile` and `Read this file and follow it exactly`, and its third step names `answerDir`

#### Scenario: The flow page
- **WHEN** the line on the `agents` path in `docs/openspec-flow.md` is read
- **THEN** it names `promptFile` beside `answerDir`, `answerFile` and `stage1Files`

### Requirement: The inputs command writes the verify input from the answer folder
`review-round.mjs inputs` given `stage: "verify"`, `args` and `answerDir`, the round's absolute answer folder, SHALL
write `<answerDir>/inputs/verify.json` holding `{ args, stage1Files }`, `stage1Files` mapping every bench reviewer
to `<answerDir>/<reviewer>.json`, and SHALL print `{ files }`, each written file's name to its absolute path.

#### Scenario: The verify input
- **WHEN** `review-round.mjs inputs` runs with `stage: "verify"`, `args` for a bench of two reviewers and `answerDir: "/tmp/round"` holding both answer files
- **THEN** it prints `files.verify: "/tmp/round/inputs/verify.json"`, that file holds `args` and `stage1Files` mapping each reviewer to `/tmp/round/<reviewer>.json`, and `review-round.mjs verify` run on it prints what it prints on the same input built by hand

### Requirement: The inputs command writes the outcomes input from the answer folder
With `stage: "outcomes"`, `review-round.mjs inputs` SHALL write `<answerDir>/inputs/outcomes.json` holding
`{ args, stage1Files, votes, answerDir }`, `stage1Files` as for `verify`, `votes` as given or `{}` when absent, and
SHALL print its path in `files`.

#### Scenario: The outcomes input with votes
- **WHEN** `review-round.mjs inputs` runs with `stage: "outcomes"` and the verifiers' `votes`
- **THEN** `/tmp/round/inputs/outcomes.json` holds those `votes` and `answerDir: "/tmp/round"`, and `review-round.mjs outcomes` run on it prints what it prints on the same input built by hand

#### Scenario: The outcomes input without votes
- **WHEN** `review-round.mjs inputs` runs with `stage: "outcomes"` and no `votes`
- **THEN** `/tmp/round/inputs/outcomes.json` holds `votes: {}`, and `review-round.mjs outcomes` run on it prints what it prints on the same input built by hand

### Requirement: The inputs command writes the check-file and consolidate inputs of a finished round
With `stage: "finish"`, `review-round.mjs inputs` SHALL compute the outcomes as `review-round.mjs outcomes` does on
the same answers and votes, writing no prompt file, then write `<answerDir>/inputs/check-file-<reviewer>.json`
holding `{ file, outcome }` for each reviewer with an outcome, `file` being the verdict path its writer prompt
names, and `<answerDir>/inputs/consolidate.json` holding `{ args, outcomes, failed, notes }`, `notes` as the call
gives it, `[]` when it gives none.

#### Scenario: The check-file inputs
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` for a bench whose two reviewers both left a usable answer
- **THEN** it writes one `check-file-<reviewer>.json` per reviewer, and `review-round.mjs check-file` run on it exits 0 for the verdict file the writer prompt asks for and exits 2 for a file with another `Verdict:` line

#### Scenario: A verdict folder of a resolution call
- **WHEN** `args.verdictDir` is `reviews/resolution`
- **THEN** each `check-file-<reviewer>.json` names `<args.changeDir>/reviews/resolution/<reviewer>.md`

#### Scenario: The consolidate input
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` for a bench where one reviewer's answer file does not parse
- **THEN** `consolidate.json` holds that reviewer in `failed`, no `check-file` file names it, and `review-round.mjs consolidate` run on it prints the text it prints on the same input built by hand

#### Scenario: The notes of the round
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and `notes: ["Workflow result invalid: x", "Workflow lost: y"]`
- **THEN** it exits 0, `consolidate.json` holds `notes` equal to that list, and `review-round.mjs consolidate` run on it prints the lines `- Workflow result invalid: x` and `- Workflow lost: y`

#### Scenario: A round without notes
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and no `notes` key
- **THEN** `consolidate.json` holds `notes: []`

### Requirement: The inputs command refuses a bad call and writes nothing
`review-round.mjs inputs` SHALL exit 3 with `review input invalid:` and write no file when `stage` is not `verify`,
`outcomes` or `finish`, when `answerDir` is missing, relative or empty, or when `outcomes` would refuse the same
`args` or `votes`.

#### Scenario: An unknown stage
- **WHEN** `review-round.mjs inputs` runs with `stage: "write"`
- **THEN** it exits 3, stderr starts with `review input invalid: stage must be verify, outcomes or finish`, and no folder `inputs` is created

#### Scenario: A relative answer folder
- **WHEN** `review-round.mjs inputs` runs with `answerDir: "round"`
- **THEN** it exits 3, stderr starts with `review input invalid: answerDir must be an absolute folder`, and no folder `round` is created

### Requirement: The inputs command mirrors a missing answer file with a warning
When a bench reviewer's answer file does not exist, `review-round.mjs inputs` SHALL still write its files, keeping
that reviewer's path in `stage1Files`, so that `verify` and `outcomes` count it as a failed review as they do on
the hand-built input. It SHALL exit 0 and print one warning line on stderr naming that reviewer.

#### Scenario: A missing answer file
- **WHEN** `review-round.mjs inputs` runs with `stage: "verify"` for a bench of two reviewers and the answer folder holds one answer file
- **THEN** it exits 0, stderr holds one line starting `review inputs warning:` that names the other reviewer, `verify.json` maps both reviewers to their answer paths, and `review-round.mjs verify` run on it prints what it prints on the same input built by hand, that reviewer in `failed` as `review stage failed: <reviewer> review`

#### Scenario: A missing answer file at the end of the round
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and one bench reviewer's answer file absent
- **THEN** it exits 0 with the one warning line, writes no `check-file` file for that reviewer, and `consolidate.json` equals the hand-built input, that reviewer in `failed`

### Requirement: The review skill passes the files the inputs command writes
On the `agents` path the `review-change` skill SHALL run `review-round.mjs inputs` with `stage` `verify`, `outcomes`
and `finish` and pass the files it writes to `verify`, `outcomes`, `check-file` and `consolidate`, building by hand
only `args`, the `stage1` input, the verifiers' votes and the round's notes (the `notes` key of the `finish`
call). On the missing-answer warning it SHALL tell the session to redo that reviewer's stage 1 once if it
wants its verdict, else to run `inputs` as is.

#### Scenario: The skill text
- **WHEN** `plugins/core/skills/review-change/SKILL.md` is read
- **THEN** its `agents` path names `review-round.mjs inputs`, the stages `verify`, `outcomes` and `finish`, and `review inputs warning:`

#### Scenario: The flow page
- **WHEN** the line on the `agents` path in `docs/openspec-flow.md` is read
- **THEN** it names `review-round.mjs inputs`

#### Scenario: The notes of the round in the skill text
- **WHEN** the line of `plugins/core/skills/review-change/SKILL.md` that runs `inputs` with `stage: "finish"` is read
- **THEN** it tells the session to pass the round's notes in the `notes` key of that call, and the skill no longer says that a note goes into the `notes` list of `consolidate.json`

### Requirement: The inputs command takes a round's notes at the finish stage only
`review-round.mjs inputs` SHALL exit 3 and write no file when its input holds a `notes` key, whatever its value,
with a `stage` other than `finish`, stderr starting `review input invalid: notes belong to stage finish`. With
`stage: "finish"` it SHALL exit 3 and write no file when `notes` is not a list of strings each holding a non-blank
character, stderr starting `review input invalid: notes must be a list of strings`.

#### Scenario: Notes at the verify stage
- **WHEN** `review-round.mjs inputs` runs with `stage: "verify"` and `notes: ["a note"]`
- **THEN** it exits 3, stderr starts with `review input invalid: notes belong to stage finish`, and no folder `inputs` is created

#### Scenario: Notes at the outcomes stage
- **WHEN** `review-round.mjs inputs` runs with `stage: "outcomes"`, votes and `notes: ["a note"]`
- **THEN** it exits 3, stderr starts with `review input invalid: notes belong to stage finish`, and no folder `inputs` is created

#### Scenario: Notes that are not a list
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and `notes` a string, an object or `null`
- **THEN** it exits 3, stderr starts with `review input invalid: notes must be a list of strings`, and no folder `inputs` is created

#### Scenario: An empty or blank note
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and `notes` holding `""`, a string of spaces or a tab
- **THEN** it exits 3, stderr starts with `review input invalid: notes must be a list of strings`, and no folder `inputs` is created

#### Scenario: A note that is not a string
- **WHEN** `review-round.mjs inputs` runs with `stage: "finish"` and `notes` holding a number or `null` beside a string
- **THEN** it exits 3, stderr starts with `review input invalid: notes must be a list of strings`, and no folder `inputs` is created

### Requirement: The round writes review.md with its stage header
On both review paths, one command of the review script SHALL append the round's section to `review.md`
and leave line 1 as `<!-- devkit-stage review result=<r> attempt=<n> commit=<sha> -->`, where `<r>` is
`passed` on a PASS consensus and `failed` on FAIL, `<n>` the round and `<sha>` the reviewed head. Every
earlier section SHALL be kept, and an input the command cannot use SHALL write nothing.

#### Scenario: The first round passes
- **WHEN** round 1 of a change with no `review.md` consolidates to PASS at head `<sha>`
- **THEN** `review.md` starts with `<!-- devkit-stage review result=passed attempt=1 commit=<sha> -->` followed by the round's section, and the stage checker reads the review stage as passed at that commit

#### Scenario: A later round fails
- **WHEN** round 2 consolidates to FAIL and `review.md` holds round 1 under a header
- **THEN** line 1 becomes the header with `result=failed attempt=2` and the new head, and round 1's section is still in the file

#### Scenario: A file written without the header
- **WHEN** `review.md` holds sections and no stage header, or a malformed one, on line 1
- **THEN** the header is inserted or replaces that line, and no section is lost

#### Scenario: Both paths
- **WHEN** the round ran as a Workflow and its result carries the section text, or on the `agents` path from the consolidate command's text
- **THEN** the same command writes the file in the same form

#### Scenario: A bad input
- **WHEN** the consensus is neither PASS nor FAIL, the text is not a string, or the round's arguments are invalid
- **THEN** the command exits with the script's input error and writes nothing
