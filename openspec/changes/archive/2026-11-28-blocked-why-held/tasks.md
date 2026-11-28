<!-- devkit-stage tasks result=passed attempt=1 commit=59ef37cb63ac916199d2108f520c1fe5ecf9b970 -->
# Tasks

Change: `blocked-why-held` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/change-coordination/spec.md`, `release.md`). Plan base:
`59ef37c`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. No logic of `change-loop.mjs` changes, and `guard.mjs`, `roadmap-loop.mjs`, the
CompozyOS agents and the docs are not edited. No existing test is edited. No task bumps a version,
edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR
0034). Every new test's name starts `blocked-why-held AC-<n> `, and every folder a new test makes goes
through `tmpFolder`/`tmpRoot` of `plugins/openspec/hooks/test-tmp.mjs` (directly, or through the
fixtures helpers that already use it: `projectWith`, `planChange`, `sandbox`). On the Avell, prefix
every test command with `TMPDIR=/var/tmp`. Leave no scratch file in the tree, and end every task with
`git status --short`.

The gate is one backticked command, run as written, as a background command of the tool (never with
a shell `&`), with no other suite running on the machine: the `--own-files` selection of this change
holds most slow files, because `change-loop.mjs` maps to 24 test files. The implementer's own checks
run the three named test files only.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `reply-held-both-languages` | 1.1, 1.2, 1.6 |
| AC-2 | `held-key-in-both-tables` | 1.1, 1.2, 1.6 |
| AC-3 | `stop-after-held` | 1.1, 1.2, 1.6 |
| AC-4 | `state-held-blocked-title` | 1.1, 1.2, 1.6 |
| AC-5 | `no-wake-for-held` | 1.1, 1.6 |
| AC-6 | `skills-declare-held` | 1.1, 1.3, 1.6 |

## The how

**H-1 The reason** (`plugins/openspec/hooks/change-loop.mjs`, the two message tables only). After
the line `'blocked-why.pr-problem': ...` of each table (line 416 in English, line 721 in Brazilian
Portuguese), add one line:

- English: `'blocked-why.held': 'it waits for the coordinator\'s word before it opens or merges its pull request',`
- Brazilian Portuguese: `'blocked-why.held': 'espera a palavra do coordenador antes de abrir ou fazer o merge do pull request',`

No parameter, no backtick, no file name, no hyphenated id: the texts pass the existing "no internal
term" test of `change-loop.test.mjs` as written. `render`, `blockedReason`, `declaredEnd`,
`changeState`, `stageIcon`, `STATE_ICON`, `WAIT_ICON` and `HELD_TEXT` are not edited: a declared
`blocked` end with `why: held` already derives the state `blocked`, the reason
`{ code: 'held', text }`, the state icon ⛔ and the title `⛔ <stage icon> <id>` (`changeState`,
`change-loop.mjs:962-1000`); `HELD_TEXT`'s `held-place`, `held-load` and `held-after` are other codes,
so the ⏳ stays theirs and the place wait's.

**H-2 The skills.** Each gets one sentence, added where named, nothing else changed.

- `plugins/openspec/skills/devkit/SKILL.md`, the Loop bullet that starts `- A pause or a decision
  outside the gates:` (line 120): after its last sentence, `Show the reply and end the turn.`, append
  this sentence on the same line, one space before it:

  ```text
  When the coordinator holds the run before it opens or merges its pull request, run `node <skill-dir>/../../hooks/change-loop.mjs reply blocked --param id=<id> --param why=held --lang ${user_config.language}`, show the reply and end the turn; the coordinator's word resumes the run with `next`.
  ```

- `plugins/openspec/skills/devkit-session/SKILL.md`, Loop item 3: right after the clause that ends
  `and when the wait ends run step 1 again;`, insert this clause on the same line, one space before
  it (the `merge-base` clause follows it, one space after):

  ```text
  a hold by the coordinator before the change's pull request is opened or merged is the blocked reason `why=held`, apart from the `held` action kind: run `node <skill-dir>/../../hooks/change-loop.mjs reply blocked --param id=<id> --param why=held --lang ${user_config.language}`, show its reply and end the turn, and the turn the coordinator's word starts runs step 1 again;
  ```

**H-3 The test map** (`scripts/test-map.json`, `files` only, keys kept in sorted order). Add the key
`plugins/openspec/skills/devkit-session/SKILL.md` (right before `plugins/openspec/skills/devkit/SKILL.md`)
with the three test files that read that skill: `plugins/openspec/hooks/change-loop-declared.test.mjs`,
`plugins/openspec/hooks/roadmap-loop-followups.test.mjs`, `plugins/openspec/hooks/roadmap-loop-upfront.test.mjs`.
Add `plugins/openspec/hooks/change-loop-declared.test.mjs` to the value of
`plugins/openspec/skills/devkit/SKILL.md`, in sorted order (T-6 reads that skill). Without the first
key, a change of the session skill selects the whole suite (`selectTests`, S7, `scripts/test-suite.mjs:110-141`).

**H-4 The tests.** New tests only, each in the existing file that owns its layer. The grep the plan
ran (`blocked-why`, `BLOCKED_PARAMS`, `Object.keys(MESSAGES`, `pr-problem`, the two skills' readers)
found these tests that pin what this change touches; none is edited:

| Existing test (file) | What it pins | Effect of this change |
|---|---|---|
| `change-loop replies: no internal term in either language` (`change-loop.test.mjs`) | key parity of the two tables; every rendering of every key, `blocked` with every `blocked-why.` code (`renderings`); each key translated | renders `blocked-why.held` in both languages; passes unchanged |
| `roadmap-loop replies: a blocked line renders every blocked reason in both languages` (`roadmap-loop.test.mjs`) | `roadmap-blocked`, `roadmap-blocked-others` and `need.blocked` render every `blocked-why.` code with `BLOCKED_PARAMS` | renders `held` (no parameter needed); passes unchanged |
| project-loop key list (`project-loop.test.mjs:1601-1621`) | a fixed list of project-loop keys, and key parity | `held` is not in the list; key parity holds |
| `change-loop skill: an end the session declares goes through reply ... (F1)` (`change-loop-compozy.test.mjs`) | the Loop paragraph `An end the session declares itself (...)` and its four keys | that paragraph is not edited |
| `coordinator-loop-fixes AC-1 T12` (`change-loop-declared.test.mjs`) | the Loop names `reply waiting-pause` and `reply waiting-owner-decision` | still named |
| `coordinator-loop-fixes AC-11 T82` (`change-loop-declared.test.mjs`) | devkit-session item 3 from `` `waiting-on-github` starts `` on | H-2 inserts before that clause |
| `upfront AC-8 skill` (`roadmap-loop-upfront.test.mjs`) | item 3 names `reply blocked ... why=base-conflict` | not edited |
| `upfront AC-1 skill` (`roadmap-loop-followups.test.mjs`) | every line calling `roadmap-loop.mjs session-next/session-wait/wait` carries `--lang` and `--load-limit` | item 3 keeps both |

The new tests:

| T | Name (after `blocked-why-held `) | AC | Invariant | Layer | Suite (file) |
|---|---|---|---|---|---|
| T-1 | `AC-1 reply blocked why=held prints the end line first, then the held reply, in both languages` | AC-1 | `CL.main(['reply', 'blocked', '--param', 'id=x', '--param', 'why=held', '--lang', lang])` in a `tmpFolder` exits 0; its first line is `devkit-end: x blocked`; the rest is `render(lang, 'blocked', { id: 'x', why: 'held' })` plus a newline and holds `render(lang, 'blocked-why.held')`; the English and Brazilian Portuguese replies differ | the loop CLI (`main` of `change-loop.mjs`) | `change-loop-declared.test.mjs` |
| T-2 | `AC-2 both tables hold blocked-why.held with no parameter, and the blocked reply renders it` | AC-2 | `MESSAGES.en['blocked-why.held']` and `MESSAGES['pt-BR']['blocked-why.held']` equal H-1's two texts exactly and hold no `{` | the message tables | `change-loop.test.mjs` |
| T-3 | `AC-3 the stop is allowed after the session declared a hold` | AC-3 | with a planner stage of `feat` ready (`readyChange()`), the stop hook on a transcript whose last tool result is T-1's output for `id=feat` exits 0 with the log reason `end-recorded` (the file's `stopAfter` helper) | `guard.mjs stop` on a transcript | `change-loop-declared.test.mjs` |
| T-4 | `AC-4 roadmap-loop reply blocked why=held records the hold, and changeState reads it blocked, held, under the blocked title` | AC-4 | (a) `cmd(root, ['reply', 'blocked', ...FLAGS, '--param', 'id=a', '--param', 'why=held'])` on the file's `roadmapRun()` exits 0, prints `devkit-end: a blocked` first and records `declared.a` as `{ state: 'blocked', why: 'held', params: {} }`; (b) for each language and for `sessionMode` false and true, `CL.changeState({ kind: 'session', change: 'feat', stage: 'delivery', stageTitle: 'Delivery', step: 'open-pr' }, facts)` with that record as `declared` gives `state` `blocked`, `reason` `{ code: 'held', text: CL.render(lang, 'blocked-why.held') }`, `stateIcon` `⛔` and `title` `⛔ 🚀 feat`, the title holding no ⏳ | the loop CLI of `roadmap-loop.mjs` and its run file; `changeState` (ADR 0017) | `change-loop-declared.test.mjs` |
| T-5 | `AC-5 a freed place wakes no change whose hold the run file records` | AC-5 | the `local` world of `remote AC-11 next` (`w0` ended `no-place` on `mac`, a free place) gives one `wake` for `w0`; the same world with `declared: { w0: { state: 'blocked', why: 'held', params: {} } }` gives no `wake` and no `roadmap-woken` line | `decideRoadmap` (pure, no folder) | `roadmap-loop-upfront.test.mjs` |
| T-6 | `AC-6 the devkit and devkit-session skills declare a hold with reply blocked why=held` | AC-6 | the devkit Loop (`section(skillText(), '## Loop', '## Owner gates')`) has a line holding `change-loop.mjs reply blocked --param id=<id> --param why=held --lang ${user_config.language}`, `coordinator` and `end the turn`; devkit-session's Loop item 3 holds the same command, `` `why=held` ``, `apart from the` `` `held` `` `action kind` and still its `` `held`: start `` clause with `roadmap-loop.mjs session-wait` | the skills' text | `change-loop-declared.test.mjs` |

Each new block in `change-loop-declared.test.mjs` opens with the file's comment form: `// Invariant:
... Layer: ... Suite: change-loop-declared.` (in `change-loop.test.mjs`: `Suite: change-loop`; in
`roadmap-loop-upfront.test.mjs`: `Suite: roadmap-loop`), as the table says.

## 1. The held reason, its skill sentences and its tests

- [x] 1.1 Write T-1 to T-6 (H-4) and run them on the code as it is:
  `node scripts/test-suite.mjs --test-name-pattern="^blocked-why-held " plugins/openspec/hooks/change-loop-declared.test.mjs plugins/openspec/hooks/change-loop.test.mjs plugins/openspec/hooks/roadmap-loop-upfront.test.mjs`.
  Save its output, as printed, to `openspec/changes/blocked-why-held/proof/red-1.txt`. Check: T-1,
  T-2, T-3, T-4 and T-6 fail (T-1, T-3 and T-4 on the refused key `blocked-why.held`, exit 3; T-2 on
  the missing key; T-6 on the missing sentences); T-5 passes, since it pins behaviour the base already
  has (a recorded end is no `own` entry, so it is never woken). This run is the task's check, never a
  gate. Files: the three test files.
- [x] 1.2 Add the two message lines (H-1). Check: the command of 1.1 passes T-1 to T-5, and the files
  `change-loop.test.mjs` and `roadmap-loop.test.mjs` pass whole:
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs`
  (the key-parity, `renderings` and `BLOCKED_PARAMS` tests render the new key). Files:
  `plugins/openspec/hooks/change-loop.mjs` (AC-1, AC-2, AC-3, AC-4).
- [x] 1.3 Add the two skill sentences (H-2). Check: the command of 1.1 passes T-6, the files
  `change-loop-declared.test.mjs`, `change-loop-compozy.test.mjs`, `roadmap-loop-followups.test.mjs`
  and `roadmap-loop-upfront.test.mjs` pass whole (the skill tests of H-4's first table), and
  `python3 scripts/check.py` passes. Files: `plugins/openspec/skills/devkit/SKILL.md`,
  `plugins/openspec/skills/devkit-session/SKILL.md` (AC-6).
- [x] 1.4 Edit the test map (H-3). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`
  passes, and `node scripts/test-suite.mjs --own-files --test-name-pattern="^blocked-why-held "`
  prints no `refused:` line and no `selected the whole suite` line. Files: `scripts/test-map.json`.
- [x] 1.5 The spec delta and the release note. Check: `openspec validate blocked-why-held --type change --strict`
  passes, `git diff --quiet origin/main -- openspec/specs/` exits 0 (the canonical spec is synced by
  the archive, never edited here), and `release.md` names `devkit-openspec` alone. Files:
  `openspec/changes/blocked-why-held/specs/change-coordination/spec.md`,
  `openspec/changes/blocked-why-held/release.md` (written with the plan; edited only if a check fails).
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1,
  AC-2, AC-3, AC-4, AC-5, AC-6).

## 2. The real run

- [x] 2.1 Conductor: run the shipped commands of this branch's worktree for each case the plan
  declares, and save each output, as printed, under `openspec/changes/blocked-why-held/proof/`:
  `node plugins/openspec/hooks/change-loop.mjs reply blocked --param id=blocked-why-held --param why=held --lang en`
  and the same with `--lang pt-BR` (`reply-held.txt`: exit 0, `devkit-end: blocked-why-held blocked`
  first, then the `held` text of that language); in a scratch project under the session's scratchpad
  with a roadmap run file, `node <worktree>/plugins/openspec/hooks/roadmap-loop.mjs reply blocked --param id=<the scratch change> --param why=held --lang en`
  and the run file's `declared` entry after it (`roadmap-held.txt`); and the stop hook
  (`node plugins/openspec/hooks/guard.mjs stop`) on a transcript whose last tool result is the first
  output, with a stage ready (`stop-held.txt`: exit 0). These land before the first review round
  (CLAUDE.md, the real-run rule). Check: the three files exist, and `git status --short` shows only
  them under `proof/` (AC-1, AC-3, AC-4).

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/change-coordination/spec.md` into `openspec/specs/change-coordination/spec.md`.
