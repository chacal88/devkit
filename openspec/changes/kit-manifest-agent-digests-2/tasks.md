<!-- devkit-stage tasks result=passed attempt=1 commit=dcb98de3c0b098994f077ed8b7eda21e2a19608d -->
# Tasks

Change: `kit-manifest-agent-digests-2` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/compozy-kit-setup/spec.md`, `release.md`). Plan base: `dcb98de`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Edited: `plugins/compozy/kit/scripts/gen-agents.mjs`,
`plugins/compozy/kit/scripts/gen-agents.test.mjs`, `docs/compozy-kit.md`, and files under
`openspec/changes/kit-manifest-agent-digests-2/proof/`. Not edited: `plugins/compozy/kit/scripts/install-kit.mjs`,
every file under `.compozy/` (the manifest included; it matches its templates on the plan base), every
file under `plugins/compozy/kit/templates/` and `plugins/core/agents/`, `scripts/test-map.json`,
`.github/workflows/ci.yml`, `CLAUDE.md`, the two kit `README.md` files, and every existing test (no
existing assertion changes; the new tests are appended). No test file is added or moved, so the map
needs no edit (`gen-agents.mjs` already maps to `gen-agents.test.mjs` and
`plugins/openspec/hooks/git-seam.test.mjs`). No task bumps a version, edits a `CHANGELOG.md` line or a
CI pin, or writes an ADR: `release.md` carries the release (ADR 0034). Every new test's name starts
`kit-manifest-agent-digests-2 AC-`. Run every test file through `node scripts/test-suite.mjs`, never
bare `node --test`, and only under the coordinator's slot (a machine lock covers every test run); run a
gate as a background command of the tool (never with a shell `&`), with no other suite on the machine,
under `env TMPDIR=/var/tmp/ds` on macOS (CONTRIBUTING.md), and save each output under
`openspec/changes/kit-manifest-agent-digests-2/proof/` as extracted lines only, with home paths
redacted. Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.5, 2.2, 2.5, 2.6 |
| AC-2 | 1.1, 1.2, 1.3, 1.5, 2.5, 2.6 |
| AC-3 | 1.1, 1.2, 1.3, 1.5, 2.4, 2.5, 2.6 |
| AC-4 | 1.1, 1.2, 1.5, 2.6 |

## The how

**H-1 The refresh** (`plugins/compozy/kit/scripts/gen-agents.mjs`). Three edits, nothing else; the
`--check` block, `installedKitProblems`, the exit 2 path and the imports are not touched (`dirname`,
`mkdirSync`, `writeFileSync`, `createHash` are already imported; nothing new spawns a process, ADR 0041).

- A new function, not exported, after `installedKitProblems`:
  `function refreshInstalledAgents(root, want)`, with a one-line comment naming what it returns. Steps:
  1. `manifestPath = join(root, KIT_DIR, MANIFEST)`. Return `null`, writing nothing, when that file does
     not exist, when `JSON.parse(readFileSync(manifestPath, 'utf8'))` throws, or when the result or its
     `files` is not `isPlainObject` (the reader `installedKitProblems` already uses). A root with no
     `.compozy/` has no manifest, so it takes this path.
  2. `files = { ...manifest.files }`, `refreshed = []`, `edited = []`, `changed = false`. For every
     `[role, text]` of `want` (its keys are sorted), `key` is the string `agents/<role>/AGENT.md`,
     `path = join(root, KIT_DIR, 'agents', role, 'AGENT.md')`, `wanted = Buffer.from(text)`,
     `digest = sha256(wanted)`:
     - B1 absent (`!existsSync(path)`): `mkdirSync(dirname(path), { recursive: true })`,
       `writeFileSync(path, wanted)`, the role refreshed.
     - B2 present and `readFileSync(path).equals(wanted)`: no write; the role refreshed only when
       `files[key] !== digest`.
     - B3 present and `files[key] === sha256(installed)` (unedited): `writeFileSync(path, wanted)`, the
       role refreshed.
     - B4 otherwise (edited by the project, or no entry and different from the template, as the
       installer judges it): `edited.push(role)`; neither the file nor `files[key]` changes.
     - In B1 to B3, when `files[key] !== digest`: `files[key] = digest` and `changed = true`.
  3. When `changed`: write to `manifestPath` the text `JSON.stringify({ ...manifest, files: sorted }, null, 2)`
     followed by one newline, where `sorted` is `files` with its keys sorted
     (`Object.fromEntries(Object.keys(files).sort().map(...))`), the installer's own format; `version`, `pack`, `inputs` and any other key keep their value and order.
  4. Return `{ refreshed, edited }`.
- `main`, the write path only (after the `rmSync` loop of the roles no longer in `PACKS`): call
  `const kit = refreshInstalledAgents(root, want);`, keep the existing line
  `${want.size} CompozyOS agents written`, then write line R1 for each role of `kit.refreshed`, then
  line E1 for each role of `kit.edited`, in that order, all on `out`, each with a final newline; when
  `kit` is `null` nothing more is written. The exit code stays 0. An installed agent whose role left
  `PACKS` is not visited (non-goal).
- The header comment: replace the sentence that reads "It writes nothing under `.compozy/`." (line 13
  to 14) with the comment lines of this block, wrapped as the comment is, keeping the backticks shown:

```
`--check` writes nothing under `.compozy/`. Without `--check`, when `.compozy/kit-manifest.json` can
be read, each installed agent that is absent, equal to its recorded digest or already equal to its
template is written from the template and its digest set in the manifest (rewritten only when a digest
changes), and one the project edited is left with its digest and named.
```

  The `Exports` sentence is unchanged.

**H-2 The lines** (exact text on stdout; `<role>` filled in):

| Id | When | Line |
|---|---|---|
| W | every write run (unchanged) | `21 CompozyOS agents written` (the count is `want.size`) |
| R1 | a role of `refreshed` | `.compozy/agents/<role>/AGENT.md: refreshed from its template, kit-manifest.json records its digest` |
| E1 | a role of `edited` | `.compozy/agents/<role>/AGENT.md: edited by the project, left in place with its kit-manifest.json digest; run node plugins/compozy/kit/scripts/install-kit.mjs . to see its difference` |

**H-3 The tests** (`plugins/compozy/kit/scripts/gen-agents.test.mjs`, appended after the last test;
existing tests unchanged). The file's header comment gains one sentence after the
`kit-manifest-stale-digest` one: `kit-manifest-agent-digests-2 pins the write mode's refresh of the
installed agents and their digests, on the same copy.` New helpers, after `TEMPLATE_OF`:

- `kitSnapshotOf(root)`: the lines of `snapshotOf(root)` that start with `.compozy/`.
- `editSource(root, role)`: appends `\n\nOne more line the owner added to the source.\n` to the trimmed
  text of `sourcePath(root, role)`, as the existing AC-7 test does.
- `installReport(root)`: `spawnSync('node', ['plugins/compozy/kit/scripts/install-kit.mjs', '.', '--json'], { cwd: root, encoding: 'utf8' })`,
  asserts status 0, returns the parsed `files` array (`{ path, state }` entries).
- `R1_OF(role)` and `E1_OF(role)`: the lines of H-2.

| Test | Setup on `copyOfKit()` (or `copyOfPlugins()`) | Asserts | Invariant / branch / AC |
|---|---|---|---|
| T1 `kit-manifest-agent-digests-2 AC-1 an unedited installed agent is refreshed with its digest after its source changes` | `editSource(root, 'spec-reviewer')`; keep the manifest object before | `gen()` exits 0 with stdout exactly W and `R1_OF('spec-reviewer')`; the installed copy equals the new template byte for byte; `files['agents/spec-reviewer/AGENT.md']` equals `digestOf` of the copy; every other `files` entry, `version`, `pack` and `inputs` equal the ones before; the manifest text equals `JSON.stringify(parsed, null, 2)` plus a newline with `Object.keys(files)` sorted; `gen('--check')` exits 0; `installReport(root)` has no `.compozy/agents/` entry in state `edited`, and spec-reviewer's state is `same` | the write mode keeps an unedited copy and its digest with its template; B3; AC-1 |
| T2 `kit-manifest-agent-digests-2 AC-1 an installed agent copied by hand gets its template's digest` | `files['agents/commit-and-pr/AGENT.md'] = STALE` (the copy already equals its template) | `gen()` exits 0 with stdout exactly W and `R1_OF('commit-and-pr')`; that entry equals `digestOf` of the copy; the copy's bytes are unchanged; `gen('--check')` exits 0 | the roadmap line's own case; B2; AC-1 |
| T3 `kit-manifest-agent-digests-2 AC-1 a missing installed agent is written from its template` | remove the folder `.compozy/agents/test-runner` (its entry kept) | `gen()` exits 0 with stdout exactly W and `R1_OF('test-runner')`; the copy exists and equals its template; its entry equals its `digestOf`; `gen('--check')` exits 0 | B1; AC-1 |
| T4 `kit-manifest-agent-digests-2 AC-2 an installed agent the project edited is left with its digest and named` | append `One line the project added.\n` to `.compozy/agents/spec-reviewer/AGENT.md` (its entry not updated); `editSource(root, 'spec-reviewer')`; keep the copy's and the manifest's bytes | `gen()` exits 0 with stdout exactly W and `E1_OF('spec-reviewer')`; the copy's bytes and the manifest's bytes are unchanged; `installReport(root)` gives spec-reviewer's entry the state `edited` | the write mode never overwrites a project edit; B4; AC-2 |
| T5 `kit-manifest-agent-digests-2 AC-3 a root with no .compozy/, no manifest, an unreadable manifest or nothing to refresh is left as it is` | case a: `copyOfPlugins()`; case b: `copyOfKit()`, manifest removed, `editSource(root, 'spec-reviewer')`; case c: `copyOfKit()`, manifest written as `{`, `editSource(root, 'spec-reviewer')`; case d: `copyOfKit()`, the manifest rewritten compact (`JSON.stringify(m)`, no newline), nothing else changed; each case on its own copy | in each case `gen()` exits 0 with stdout exactly W; a: `.compozy` does not exist after; b, c: `kitSnapshotOf` before and after equal; d: the manifest's bytes are unchanged (the compact form proves no rewrite) and `kitSnapshotOf` is unchanged | step 1's `null` path and step 3's `changed` condition; AC-3 |
| T6 `kit-manifest-agent-digests-2 AC-4 --check after a source change writes nothing under .compozy/ or the templates` | `editSource(root, 'spec-reviewer')` | `gen('--check')` exits 1; `snapshotOf` (`.compozy/` and the templates) before and after equal | `--check` stays read-only on the write mode's trigger; AC-4 |

Red run expected before H-1: T1, T2, T3 and T4 fail (no refresh, no R1 or E1 line); T5 and T6 pass
(they pin behaviour that stays).

Existing tests read against this change (searched by message text and field names: `agents written`,
`writes nothing under`, `only reads`, `kit-manifest.json`, `refreshed`, `gen-agents`, `install-kit.mjs .`
over every `*.mjs`, `*.py`, `*.json` and `*.yml` outside `openspec/changes/archive/`):

- No test pins the write mode's stdout: the write-mode calls of `gen-agents.test.mjs` (`compozy-agents
  check: a changed source line ...`, `... a missing agent and an extra agent ...`, `compozy-agents
  sources: each of the four unreadable sources ...`, `... an agent holding the full long description
  ...`, `... changing the first words of a source description ...`) assert exit codes and template
  files, all on `copyOfPlugins()`, which holds no `.compozy/`, so step 1 returns `null` and their
  behaviour is unchanged; the exit 2 test fails before any write, as today.
- The `--check` tests (`compozy-agents check: the repository is up to date` and the nine
  `kit-manifest-stale-digest` tests) run no write mode, so they are unchanged; T8 of those runs the
  installer, not the generator.
- `writes nothing under`: only the header of `gen-agents.mjs` (edited by H-1);
  `plugins/openspec/hooks/compozy-driver.test.mjs` line 324 is another invariant (the train record).
- `docs/compozy-kit.md`: `plugins/openspec/hooks/change-loop-declared-ends.test.mjs` line 1133 pins two
  other sentences of the page (the ADR 0024 limit and the dated Note), not touched by H-4.
- Tests reading this repository's `.compozy/kit-manifest.json` (`adoption.test.mjs`,
  `refused-commit.test.mjs` T13, `kit-installer.test.mjs`) read files this change does not edit.

**H-4 The page** (`docs/compozy-kit.md`, section `## The agents and the seat`). In the paragraph that
starts "The same check, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`", delete the sentence
"A template copied into `.compozy/` by hand leaves its digest stale, so a changed template is installed
with the installer." and keep the rest. After that paragraph add this one (wrapped as the page is, near
100 columns); edit no other sentence:

```
The generator without `--check` keeps this repository's installed agents with their templates: when
`.compozy/kit-manifest.json` can be read, each `.compozy/agents/<role>/AGENT.md` that is absent, still
has the digest the manifest records for it, or already equals its new template is written from the
template, and its digest in the manifest is set to the template's. A change that edits a Claude agent
file and runs the generator therefore leaves `--check` green and the installer reporting no agent
`edited`. An installed agent the project edited is left in place with its recorded digest and named,
with the installer as the way to see its difference. The manifest is rewritten only when a digest
changes, and no other file under `.compozy/` is written; a root with no `.compozy/` or no readable
manifest is written as before.
```

**H-5 The mutation proofs.** For each mutation below, edit `gen-agents.mjs` by hand on the green tree of
1.3, run `node scripts/test-suite.mjs --test-name-pattern="^kit-manifest-agent-digests-2" plugins/compozy/kit/scripts/gen-agents.test.mjs`,
see the named test fail, and restore the line. Append each mutation id and the failing test names to
`proof/mutations.txt`.

| Id | Mutation | Test that turns red |
|---|---|---|
| M1 | drop `files[key] = digest` (the digest refresh) | T1 (`--check` exits 1 on the stale digest) |
| M2 | drop the copy write of B3 | T1 (the copy differs from its template) |
| M3 | drop B2 (equal bytes fall to B3/B4) | T2 |
| M4 | drop the `files[key] === sha256(installed)` condition of B3, so B4 is never reached | T4 |
| M5 | drop B1 (an absent copy reaches `readFileSync`) | T3 |
| M6 | drop the `changed` condition of step 3 (always rewrite) | T5 case d |
| M7 | let a `JSON.parse` error propagate instead of returning `null` | T5 case c |

**H-6 The real run** (AC-1, AC-2, AC-3), each command run on its own (no compound shell), its exit
code and extracted output in `proof/real-run.txt`, home paths redacted:

1. On this worktree: `node plugins/compozy/kit/scripts/gen-agents.mjs` (exit 0, stdout exactly W),
   `git status --short -- .compozy plugins/compozy/kit/templates` (prints nothing),
   `node plugins/compozy/kit/scripts/gen-agents.mjs --check` (exit 0).
2. A scratch folder made with `mktemp -d` under `$TMPDIR`, holding `cp -R` of this worktree's `plugins`
   and `.compozy`; append a line to its `plugins/core/agents/spec-reviewer.md`; from the scratch folder
   `node plugins/compozy/kit/scripts/gen-agents.mjs` (exit 0, W and R1 for spec-reviewer), `--check`
   (exit 0), `node plugins/compozy/kit/scripts/install-kit.mjs . --json` (no agent `edited`).
3. In the same scratch folder: append a line to `.compozy/agents/spec-reviewer/AGENT.md` and another to
   `plugins/core/agents/spec-reviewer.md`; `shasum -a 256` of that copy and of the manifest; the
   generator (exit 0, W and E1 for spec-reviewer); the same `shasum` (equal);
   `node plugins/compozy/kit/scripts/install-kit.mjs . --json` (spec-reviewer `edited`).
4. A second scratch folder with only `plugins`: the generator (exit 0, W), `ls .compozy` there fails.
5. `rm -rf` both scratch folders; `ls` of each path fails.

Estimate: optimistic 2 h, likely 3 h, pessimistic 5 h.

| Component | Hours | Type | Risk |
|---|---|---|---|
| T1 to T6 and helpers (1.1) | 1 | Testing | LOW |
| H-1 refresh and output (1.2) | 0.75 | Core | LOW |
| Mutation proofs (1.3) | 0.5 | Testing | LOW |
| Page and header (1.4) | 0.25 | Documentation | LOW |
| Real run and gates (2.x) | 0.5 | Testing | MEDIUM (slot wait) |

Risks: (a) the installer's `--json` run in T1/T4 reaches `git diff --no-index` for an `edited` file,
which the suite may serve with its fake git: LOW × LOW; the tests read only `state`, never `diff`.
(b) A later change that edits a Claude agent now sees `.compozy/` files in its diff: MEDIUM × LOW, the
intended outcome; those files already have keys in `scripts/test-map.json`. (c) The repository's
`.compozy/` drifts from its templates before the merge: LOW × LOW; `copyOfKit()` normalizes the copy,
and step 1 of H-6 shows the state of the merged tree. Assumptions: the installer's manifest format is
`JSON.stringify({ version, pack, inputs, files }, null, 2)` plus a newline with sorted `files`
(`install-kit.mjs` line 185) and its `edited` rule is "differs from the rendering and from the recorded
digest" (lines 147 to 161); agents are written verbatim (`isVerbatim`, line 41). Dependency:
`kit-manifest-stale-digest` (archived 2026-12-06) delivered `installedKitProblems`, `sha256`, `KIT_DIR`,
`MANIFEST` and the test helpers this plan reuses.

## 1. The refresh of the installed agents (one phase, test first)

- [x] 1.1 Red. Write the helpers, T1 to T6 and the header sentence of H-3 in
  `plugins/compozy/kit/scripts/gen-agents.test.mjs`, before any edit of `gen-agents.mjs`. Check (the red
  half, not a gate): `node scripts/test-suite.mjs --test-name-pattern="^kit-manifest-agent-digests-2" plugins/compozy/kit/scripts/gen-agents.test.mjs`
  fails with T1, T2, T3 and T4 failing and T5 and T6 passing; output saved as `proof/red.txt`.
- [x] 1.2 Green. Implement H-1 in `plugins/compozy/kit/scripts/gen-agents.mjs` (`refreshInstalledAgents`,
  the write path of `main`, the header comment) with the lines of H-2 exactly. Check: the command of 1.1
  passes (saved as `proof/green.txt`), `node scripts/test-suite.mjs plugins/compozy/kit/scripts/gen-agents.test.mjs`
  passes (every existing test included), and `git status --short` lists nothing under `.compozy/` or
  `plugins/compozy/kit/templates/`.
- [x] 1.3 The mutation proofs of H-5, M1 to M7. Check: `proof/mutations.txt` holds the seven ids, each
  with its named test failing, and `git diff --stat -- plugins/compozy/kit/scripts/gen-agents.mjs` is the
  same as after 1.2.
- [x] 1.4 Edit `docs/compozy-kit.md` as H-4 says. Check: `grep -F 'The generator without' docs/compozy-kit.md`
  prints the new paragraph's first line, `grep -cF 'by hand leaves its digest stale' docs/compozy-kit.md`
  prints 0, and `python3 scripts/check.py` passes.
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-1, AC-2, AC-3, AC-4); the `selected` lines name `plugins/compozy/kit/scripts/gen-agents.test.mjs`, and they and the `suite:` line are their own `pass` row in `evidence.md`.

## 2. Evidence

- [x] 2.1 `openspec validate kit-manifest-agent-digests-2 --type change --strict` passes on the working tree.
- [x] 2.2 The real run of H-6, steps 1 to 5. Check: `proof/real-run.txt` shows each command with its
  exit code as H-6 states, and both scratch paths removed.
- [x] 2.3 `python3 scripts/check.py` and `python3 scripts/gen-catalog.py --check` pass; output saved as
  `proof/checks.txt`.
- [x] 2.4 `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0 on the working tree and
  prints `.compozy/: <n> files match kit-manifest.json and 21 agents match their templates`; output saved
  as `proof/gen-agents-check.txt`.
- [x] 2.5 `git diff --exit-code -- .compozy scripts/test-map.json plugins/compozy/kit/templates plugins/compozy/kit/scripts/install-kit.mjs`
  exits 0 (no file the plan leaves alone changed).
- [x] 2.6 Gate: `node scripts/test-suite.mjs --own-files` green after the last merge of `origin/main` (AC-1, AC-2, AC-3, AC-4); the run's `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, handed to the pr-verifier.

## Workflow follow-up

- The pr-verifier writes `evidence.md` from `proof/`, then `review-change` runs the review bench.
- After the merge, the archive steps of `ship-change`; tick the roadmap line of `kit-manifest-agent-digests-2`.
