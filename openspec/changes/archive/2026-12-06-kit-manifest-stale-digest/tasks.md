<!-- devkit-stage tasks result=passed attempt=1 commit=8b94aa6e56fab6487d147763a1b9801215c3f9e9 -->
# Tasks

Change: `kit-manifest-stale-digest` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/compozy-kit-setup/spec.md`, `release.md`). Plan base: `8b94aa6`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Edited: `plugins/compozy/kit/scripts/gen-agents.mjs`,
`plugins/compozy/kit/scripts/gen-agents.test.mjs`, `docs/compozy-kit.md`, and files under
`openspec/changes/kit-manifest-stale-digest/proof/`. Not edited: `plugins/compozy/kit/scripts/install-kit.mjs`,
every file under `.compozy/` (the manifest included), every file under `plugins/compozy/kit/templates/`,
`scripts/test-map.json`, `.github/workflows/ci.yml`, `CLAUDE.md`, `plugins/compozy/README.md`, and every
existing test (no existing assertion changes; the new tests are appended). No test file is added or
moved. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md`
carries the release (ADR 0034). Every new test's name starts `kit-manifest-stale-digest AC-`. Run every
test file through `node scripts/test-suite.mjs`, never bare `node --test`; on the Avell prefix every test
command with `TMPDIR=/var/tmp` and put fnm v26's `bin` first on `PATH` for `openspec`. Run the gate as a
background command of the tool (never with a shell `&`), with no other suite running on the machine,
and save each output, as printed, under `openspec/changes/kit-manifest-stale-digest/proof/`. Leave no
scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `stale-digest-refused` | 1.1, 1.2, 1.3, 1.5, 1.6 |
| AC-2 | `agent-differs-from-template` | 1.1, 1.2, 1.3, 1.6 |
| AC-3 | `clean-repo-passes` | 1.1, 1.2, 1.5, 1.6 |
| AC-4 | `check-only-reads` | 1.1, 1.2, 1.5, 1.6 |
| AC-5 | `one-test-per-guard` | 1.1, 1.3, 1.6 |
| AC-6 | `docs-state-it` | 1.4, 1.6 |

## The how

**H-1 The check** (`plugins/compozy/kit/scripts/gen-agents.mjs`). Four edits, nothing else; the
generator's write path and its exit 2 path are not touched.

- Imports: add `import { createHash } from 'node:crypto';`. No other import; nothing spawns a process
  (the scanner of `plugins/openspec/hooks/git-seam.test.mjs` reads this file, ADR 0041).
- Constants, after `SELF`:
  `const INSTALLER = 'plugins/compozy/kit/scripts/install-kit.mjs';`,
  `const KIT_DIR = '.compozy';`, `const MANIFEST = 'kit-manifest.json';`, and
  `const sha256 = (bytes) => \`sha256:${createHash('sha256').update(bytes).digest('hex')}\`;` (the digest
  form `install-kit.mjs` writes).
- A new exported function, after `present(root)`:
  `export function installedKitProblems(root = DEFAULT_ROOT)`. It returns `null` when
  `join(root, KIT_DIR)` does not exist (AC-4: a root with no installed kit is not judged), else
  `{ problems, files, agents }`: the problem lines in the order below, the number of manifest entries
  read, the number of template roles compared. It only reads (`existsSync`, `readFileSync`, `present`).
  1. The manifest, `join(root, KIT_DIR, MANIFEST)`. Absent: line L1. Present but `JSON.parse` throws, or
     its `files` is not a plain object: line L2, with the error's `message` or `no "files" object` as
     the reason. In both cases steps 2 and the entry test of step 3 are skipped (`files` counts 0); an
     unterminated or empty manifest is the `JSON.parse` case.
  2. Every `[file, recorded]` of `manifest.files`, keys sorted: the file `join(root, KIT_DIR, file)`
     absent gives L3; present, `sha256(readFileSync(path))` (the bytes, no encoding) other than
     `recorded` gives L4.
  3. Every role of `present(root)` (the folders of `plugins/compozy/kit/templates/agents/`, sorted, as
     the installer lists them) whose template `AGENT.md` exists (a missing template is the generator
     part's `missing` line): the installed `join(root, KIT_DIR, 'agents', role, 'AGENT.md')` absent gives
     L5; present and not byte-equal to the template (`Buffer.equals`) gives L6; and, when the manifest
     was read, no key `agents/<role>/AGENT.md` in `files` gives L7. An installed agent folder with no
     template is not judged (non-goal; `adoption.test.mjs` pins this repository's set).
- `main`, the `if (check)` block only, becomes, in this order: `const kit = installedKitProblems(root);`
  and `const kitProblems = kit ? kit.problems : [];`. Both lists empty: write the existing line
  `${want.size} CompozyOS agents are up to date` and, when `kit` is not `null`, line S1; return 0.
  Otherwise write to `err` `run: node ${SELF}` when the generator's `problems` is not empty, then
  `run: node ${INSTALLER} .` when `kitProblems` is not empty, write to `out` the generator's lines then
  the kit's lines, joined by `\n` with a final `\n`, and return 1. Without `.compozy/`, every output of
  `--check` is byte for byte what it is today.
- The header comment: after the sentence on `--check`, add `When the root holds \`.compozy/\`, \`--check\`
  also reads it: every file \`.compozy/kit-manifest.json\` lists must exist with its recorded digest, and
  each installed agent must equal its template and have a manifest entry; a difference exits 1 naming the
  file and \`run: node plugins/compozy/kit/scripts/install-kit.mjs .\`, the repair. It writes nothing under
  \`.compozy/\`.`; and the `Exports` sentence names `installedKitProblems` too.

**H-2 The lines** (exact text; `<role>`, `<file>`, `<digest>`, `<actual>` and `<reason>` filled in):

| Id | Guard | Line on stdout |
|---|---|---|
| L1 | manifest missing | `.compozy/kit-manifest.json: missing` |
| L2 | manifest unreadable | `.compozy/kit-manifest.json: cannot be read (<reason>)` |
| L3 | listed file missing | `.compozy/<file>: missing, kit-manifest.json records <digest>` |
| L4 | stale digest | `.compozy/<file>: kit-manifest.json records <digest>, the file is <actual>` |
| L5 | installed agent missing | `.compozy/agents/<role>/AGENT.md: the installed agent <role> is missing, its template is plugins/compozy/kit/templates/agents/<role>/AGENT.md` |
| L6 | agent differs from its template | `.compozy/agents/<role>/AGENT.md: the installed agent <role> differs from its template plugins/compozy/kit/templates/agents/<role>/AGENT.md` |
| L7 | agent without a manifest entry | `.compozy/agents/<role>/AGENT.md: kit-manifest.json has no entry for the agent <role>` |
| S1 | success, `.compozy/` present | `.compozy/: <files> files match kit-manifest.json and <agents> agents match their templates` |
| R | repair, on stderr | `run: node plugins/compozy/kit/scripts/install-kit.mjs .` |

The digests are printed whole (`sha256:` and 64 hex characters). An installed agent that is missing
while its entry exists gives L3 and L5; each test below asserts its own guard's line.

**H-3 The tests** (`plugins/compozy/kit/scripts/gen-agents.test.mjs`, appended after the last test;
existing tests unchanged). The file's header comment gains one sentence: `kit-manifest-stale-digest
pins the second part of --check: this repository's .compozy/ against its manifest and the templates;
those tests work on a copy of plugins/ and .compozy/.` New imports: `createHash` from `node:crypto`.
New helpers, after `copyOfPlugins`:

- `copyOfKit()`: `copyOfPlugins()`, then `cpSync(join(REPO, '.compozy'), join(root, '.compozy'), { recursive: true })`;
  returns `{ root, gen }`.
- `digestOf(path)`: `sha256:` and the hex sha256 of the file's bytes.
- `manifestOf(root)` / `writeManifest(root, m)`: read and write `.compozy/kit-manifest.json`
  (`JSON.stringify(m, null, 2)` and a final newline).
- `snapshotOf(root)`: a sorted list of `<relative path> <digest>` for every file under `.compozy/` and
  `plugins/compozy/kit/templates/` of the copy (`readdirSync(dir, { recursive: true, withFileTypes: true })`).
- `STALE = \`sha256:8f543499${'0'.repeat(56)}\`` (the prefix the roadmap line recorded; a fixture, never
  read from git history).

| Test | Setup on `copyOfKit()` (or the repository) | Asserts | Guard / AC |
|---|---|---|---|
| T1 `kit-manifest-stale-digest AC-1 a stale digest exits 1 naming the file, both digests and the installer, and writes nothing` | `files['agents/commit-and-pr/AGENT.md'] = STALE` | exit 1; stdout holds L4 for `agents/commit-and-pr/AGENT.md` with `STALE` and `digestOf` of the installed file; stderr holds R and no `gen-agents.mjs`; `snapshotOf` before and after the run equal | L4; AC-1, AC-4 |
| T2 `kit-manifest-stale-digest AC-1 a file the manifest lists that is missing exits 1 naming it` | delete `.compozy/loops/devkit-train/loop.yaml` | exit 1; stdout holds L3 for it with its recorded digest; stderr holds R; snapshot unchanged | L3; AC-1, AC-4 |
| T3 `kit-manifest-stale-digest AC-2 an installed agent that differs from its template exits 1 naming the role and the installer` | append `One line edited in the installed copy.\n` to `.compozy/agents/spec-reviewer/AGENT.md`, set its entry to the new `digestOf` | exit 1; stdout is exactly L6 for `spec-reviewer` and a newline (no L4); stderr holds R; snapshot unchanged | L6; AC-2, AC-4 |
| T4 `kit-manifest-stale-digest AC-2 a template with no installed agent exits 1 naming the role` | delete the folder `.compozy/agents/test-runner` | exit 1; stdout holds L5 for `test-runner`; stderr holds R | L5; AC-2 |
| T5 `kit-manifest-stale-digest AC-2 an installed agent with no manifest entry exits 1 naming the role` | delete the key `agents/adr-author/AGENT.md` | exit 1; stdout is exactly L7 for `adr-author` and a newline; stderr holds R | L7; AC-2 |
| T6 `kit-manifest-stale-digest AC-1 a missing or an unreadable manifest exits 1 naming it` | case a: delete the manifest; case b: write `{` to it (each on its own copy) | exit 1; stdout holds L1 (a) and a line starting `.compozy/kit-manifest.json: cannot be read (` (b); stderr holds R; snapshot unchanged | L1, L2; AC-1, AC-4 |
| T7 `kit-manifest-stale-digest AC-4 a root with no .compozy/ passes as before and gets none` | `copyOfPlugins()` | `--check` and `--check --root <root>` exit 0 with stdout exactly `21 CompozyOS agents are up to date\n`; `.compozy` absent after | AC-4, AC-3 |
| T8 `kit-manifest-stale-digest AC-1 the named repair repairs a stale digest and an outdated agent` | case a: T1's setup; case b: T3's setup, its entry set to the edited file's digest, so the installer takes the file as unedited (`update`) | `--check` exits 1, then `node plugins/compozy/kit/scripts/install-kit.mjs .` run with `cwd` the copy exits 0, then `--check` exits 0 | R; AC-1, AC-2 |
| T9 `kit-manifest-stale-digest AC-3 this repository passes and says its installed kit matches` | the repository (`run(['--check'])`) | exit 0; stdout matches `/^21 CompozyOS agents are up to date\n\.compozy\/: \d+ files match kit-manifest\.json and 21 agents match their templates\n$/` | S1; AC-3 |

Existing tests read against this change (searched by message text: `agents are up to date`,
`differs from its source`, `no role of PACKS`, `agents written`, `run: node` and `install-kit.mjs .`
over every `*.mjs`, `*.py`, `*.json` and `*.yml` outside `openspec/changes/archive/`): no test pins the
`--check` output by its text; the only other hit is CI's step name `CompozyOS agents are up to date`,
a label, unchanged. In `gen-agents.test.mjs`, `compozy-agents check: the repository is up to date`
(exit code only) now also runs the new part on this repository and still passes (AC-3); every other
`--check` test works on `copyOfPlugins()`, which holds no `.compozy/`, so the new part returns `null`
there and their outputs are unchanged, `doesNotMatch(/code-quality-reviewer/)` included. Overlapping
invariants left as they are: `plugins/compozy/kit/scripts/adoption.test.mjs` (this repository's installed
agents equal their templates, run when its map keys are touched) and T13 of
`plugins/openspec/hooks/refused-commit.test.mjs` (one digest, `agents/commit-and-pr/AGENT.md`); the new
part makes the same comparison on every pull request, in CI's whole `--check` step (ADR 0036 decision 4).

**H-4 The page** (`docs/compozy-kit.md`, section `## The agents and the seat`). After the paragraph
that ends `the body is the source's.`, add this paragraph (wrapped as the page is, near 100 columns),
and edit no other sentence (`plugins/openspec/hooks/change-loop-declared-ends.test.mjs` pins two
sentences of this page elsewhere):

```
The same check, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, also holds this
repository's own `.compozy/` to its manifest: every file `.compozy/kit-manifest.json` lists must exist
with the digest recorded for it, and each `.compozy/agents/<role>/AGENT.md` must equal its template
under `plugins/compozy/kit/templates/agents/` and have an entry in the manifest. The check only reads:
it names each file that differs and the repair, `node plugins/compozy/kit/scripts/install-kit.mjs .`,
which rewrites `.compozy/` and the manifest together (a file the installer reports `edited` is replaced
only with `--accept <path>`). A template copied into `.compozy/` by hand leaves its digest stale, so a
changed template is installed with the installer. A root with no `.compozy/` skips this part.
```

**H-5 The mutation proofs** (AC-5). For each guard L1 to L7, remove its `problems.push` line by hand,
run `node scripts/test-suite.mjs --test-name-pattern="^kit-manifest-stale-digest" plugins/compozy/kit/scripts/gen-agents.test.mjs`,
see the guard's test (T6 for L1 and L2, T2 for L3, T1 for L4, T4 for L5, T3 for L6, T5 for L7) fail,
and restore the line. Append each run's guard id and the failing test names to
`proof/mutations.txt`. `git diff -- plugins/compozy/kit/scripts/gen-agents.mjs` after the last restore
equals the diff before the first removal.

**H-6 The real run** (AC-1, AC-3, AC-4), outside the tree: `node plugins/compozy/kit/scripts/gen-agents.mjs --check`
on this worktree (exit 0, S1 printed); then a scratch folder made with `mktemp -d` under `$TMPDIR`,
holding `cp -r plugins .compozy` of this worktree; in it the digest of `agents/commit-and-pr/AGENT.md`
set to `STALE` with a `node -e` one-liner; `node plugins/compozy/kit/scripts/gen-agents.mjs --check --root <scratch>`
(exit 1, L4 and R); `sha256sum` of every file under the scratch's `.compozy/` before and after that run,
equal; `cd <scratch> && node plugins/compozy/kit/scripts/install-kit.mjs .`; the `--check --root` again
(exit 0, S1); then `rm -rf <scratch>`. Each command, its exit code and its output go to
`proof/real-run.txt`.

## 1. The check of the installed kit

- [x] 1.1 Write the tests of H-3 (helpers, T1 to T9, the header sentence) in
  `plugins/compozy/kit/scripts/gen-agents.test.mjs`, before any edit of `gen-agents.mjs`. Check (the red
  half, not a gate): `node scripts/test-suite.mjs --test-name-pattern="^kit-manifest-stale-digest" plugins/compozy/kit/scripts/gen-agents.test.mjs`
  fails with T1, T2, T3, T4, T5, T6, T8 and T9 failing and T7 passing; output saved as `proof/red.txt`.
- [x] 1.2 Implement H-1 in `plugins/compozy/kit/scripts/gen-agents.mjs`: the import, the constants and
  `sha256`, `installedKitProblems(root)`, the `--check` block of `main(argv, out, err)`, the header
  comment, with the lines of H-2 exactly. Check: the command of 1.1 passes (saved as `proof/green.txt`),
  `node scripts/test-suite.mjs plugins/compozy/kit/scripts/gen-agents.test.mjs` passes (every existing
  test included), and `git status --short` lists nothing under `.compozy/` or
  `plugins/compozy/kit/templates/`.
- [x] 1.3 The mutation proofs of H-5, one per guard L1 to L7. Check: `proof/mutations.txt` holds seven
  guard ids, each with its own test failing, and `git diff --stat -- plugins/compozy/kit/scripts/gen-agents.mjs`
  is the same as after 1.2.
- [x] 1.4 Add the paragraph of H-4 to `docs/compozy-kit.md`. Check: `grep -F 'install-kit.mjs .' docs/compozy-kit.md`
  and `grep -F 'kit-manifest.json' docs/compozy-kit.md` each print a line of the new paragraph, and
  `python3 scripts/check.py` passes.
- [x] 1.5 The real run of H-6. Check: `proof/real-run.txt` shows exit 0 with S1 on the worktree, exit 1
  with L4 and R on the stale scratch copy, equal digests before and after that run, exit 0 after the
  installer, and the scratch folder removed (`ls` of its path fails).
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && git diff --exit-code -- scripts/test-map.json .compozy && openspec validate kit-manifest-stale-digest --type change --strict`
  green; the `selected` lines name `plugins/compozy/kit/scripts/gen-agents.test.mjs`; output saved as
  `proof/gate.txt`. Covers AC-1, AC-2, AC-3, AC-4, AC-5, AC-6.

## Workflow follow-up

- The pr-verifier writes `evidence.md` from `proof/`, then `review-change` runs the review bench.
- After the merge, the archive steps of `ship-change`; tick the roadmap line of `kit-manifest-stale-digest`.
