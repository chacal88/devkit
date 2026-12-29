<!-- devkit-stage evidence result=passed attempt=3 commit=954ac51012116e5159e7963555319a343828fd52 -->
Commit: 954ac51012116e5159e7963555319a343828fd52

# Evidence: panel-readable-roadmap

## Verification

This file was rewritten after the fixes of review round 1 (tasks.md, phase 5), and brought up to date after the
wording and test fixes that a claim check found before review round 2.

How this file was made: the verifier ran no test suite, no test file, no `claude plugin test` and no
train head step, because the conducting session had already run every gate. Those rows are read from the saved
output under `proof/`. At the verified commit the verifier ran only read-only commands:
`python3 scripts/check.py`, `openspec validate panel-readable-roadmap --strict`, `claude plugin validate .`,
`git` and `grep`. The base is `116aa349`. The rows of phases 1 to 4 are of the code before the round 1 fixes; the
phase 5 rows and the train head row are of the fixed code with the added tests.

Since `6e94ce8b` product behaviour has not changed: `git diff 6e94ce8b HEAD` over
`plugins/panel/hooks/register.tsx`, `plugins/panel/hooks/roadmap-panel.ts`,
`plugins/openspec/hooks/roadmap-loop.mjs` and `plugins/openspec/hooks/board-reads.mjs` shows changes only in two
comments (one in each of the first two files) on when the Open press is drawn. `7dc4015d` also added or changed
tests (`panel.test.tsx`, `screens.test.tsx`, `board-reads.test.mjs`) and two documents
(`docs/openspec-flow.md`, `plugins/panel/README.md`), and `3bcb8569` changed plan wording (release.md, the
change's ADR, design.md, the devkit-panel spec delta). The real runs (head `6e94ce8b`) were therefore **not made
again**.

`python3 scripts/check.py` is a part of the command of `devkit.delivery.train`, so its gate rows are the
train's to prove. The conducting session's phase 5 run of it ended `all checks passed`, `check-exit: 0`
(proof/gate-5-panel.txt), and the verifier's run at `954ac510` also printed `all checks passed`, exit 0.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 phase 1, part 1 | `claude plugin test plugins/panel` | pass: 500 pass, 0 fail, 4 files, exit 0; proof/gate-1-panel.txt |
| 1.7 phase 1, part 2 | `node scripts/test-suite.mjs --own-files --direct` | pass: the 37 `selected` lines are in proof/gate-1-direct.txt; `suite: 37 files, 3030 tests, 3030 pass, 0 fail, 779.5s, concurrency 3`, exit 0 |
| 1.7 phase 1, part 3 | `python3 scripts/check.py` | train: proven by the train record |
| 2.4 phase 2, part 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: the 39 `selected` lines are in proof/gate-2-direct.txt; `suite: 39 files, 3267 tests, 3267 pass, 0 fail, 719.1s, concurrency 3`, exit 0 |
| 2.4 phase 2, part 2 | `python3 scripts/check.py` | train: proven by the train record |
| 3.13 phase 3, part 1 | `claude plugin test plugins/panel` | pass: 436 pass, 0 fail, 4 files, exit 0; proof/gate-3-panel.txt |
| 3.13 phase 3, part 2 | `node scripts/test-suite.mjs --own-files --direct` | pass: the 39 `selected` lines are in proof/gate-3-direct.txt; `suite: 39 files, 3267 tests, 3267 pass, 0 fail, 714.8s, concurrency 3`, exit 0 |
| 3.13 phase 3, part 3 | `python3 scripts/check.py` | train: proven by the train record |
| 4.4 evidence gate, part 1 | `claude plugin test plugins/panel` | pass: 436 pass, 0 fail, 4 files, exit 0; proof/gate-4-panel.txt |
| 4.4 evidence gate, part 2 | `node scripts/test-suite.mjs --own-files` | pass: fake git, head `6c02e042`; the 88 `selected` lines are in proof/gate-4-own-files.txt; `suite: 88 files, 6069 tests, 6069 pass, 0 fail, 1540.9s, concurrency 3`, exit 0. The file notes that another `--own-files` run of the same checkout ran beside it for about a minute, so its time is not a measurement |
| 4.4 evidence gate, part 3 | `python3 scripts/check.py` | train: proven by the train record |
| 4.4 evidence gate, part 4 | `openspec validate panel-readable-roadmap --strict` | pass: `Change 'panel-readable-roadmap' is valid`, exit 0, run by the verifier at `85804599` |
| 5.8 phase 5, part 1 | `claude plugin test plugins/panel` | pass: 446 pass, 0 fail, 4 files, `panel-exit: 0`; proof/gate-5-panel.txt |
| 5.8 phase 5, part 2 | `node scripts/test-suite.mjs --own-files` | pass: fake git, head `a0af2058`; the 88 `selected` lines are in proof/gate-5-own-files.txt; `suite: 88 files, 6072 tests, 6072 pass, 0 fail, 1557.8s, concurrency 3`, `own-files-exit: 0` |
| 5.8 phase 5, part 3 | `python3 scripts/check.py` | train: proven by the train record |
| 5.8 phase 5, part 4 | `openspec validate panel-readable-roadmap --strict` | pass: `Change 'panel-readable-roadmap' is valid`, exit 0; proof/gate-5-panel.txt, and run again by the verifier at `954ac510` |
| train head | `node scripts/test-suite.mjs --own-files` | pass: proof/train-head.txt, `result: passed`, `head: 4c6075a3a024fa44bbde18db90399cc5c93d3bc4`, 88 `selected` lines in that file, `suite: 88 files, 6072 tests, 6072 pass, 0 fail, 1018.8s, concurrency 6` (base 116aa349b3109488f47fbdf25c32eecff15c17e2, branch c19781e537e7a7fb71a4fc08f688003b0349c6c2) |

### Acceptance criteria

The test ids below are in `plugins/openspec/hooks/{board-reads,roadmap-board}.test.mjs` (B, R) and
`plugins/panel/hooks/{model,screens,panel}.test.tsx` (M, S, P). The verifier read their names; they ran in the
gates above. N-cases are real run 1 (this repository, proof/real-run-pt.txt and proof/real-run-en.txt), C-cases
are real run 2 (the scratch project, proof/scratch-run-pt.txt, proof/scratch-run-en.txt, proof/scratch-text.txt).
Both real runs were made again on head `6e94ce8b`, with the same cases N-1 to N-8 and C-1 to C-12.

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `one-roadmap-at-a-time`: one choice per valid roadmap with its count, only the selected one's sections, a press selects | One choice each with counts and only the selected sections: S-1, M-3; run 1 `⌄ Coordenação 9 · › Painel 3 · › Geral 1 · › CompozyOS 0 · › Testes 0 · › Entregas 0`; C-9: "`status roadmap` draws beta, the session's roadmap; `status roadmap default` draws default, 7 left of 8". A press selects: S-1 and P-1 "the pane opens on the roadmap of the session's change, and a press on another choice draws it, running no process"; the pick holds and is dropped with its roadmap: P-1 "the pick holds over a refresh and a failed board read, is gone once a board drops its roadmap, the return included, and is cleared on opening again" (tests only, the text form takes no press). With no roadmap on the board a name answers as `status roadmap` does: P-6 "on a board with no roadmap a name answers what status roadmap answers", both languages; with no board read, P-6 "with no board in the last read a name answers what status roadmap answers", both languages. In en, a name the board has draws that roadmap with its choice marked: P-6 "status roadmap <name> the board has prints that roadmap, in en"; an unknown name and the other refusals: P-6 "nothing read yet, a name no roadmap has, a name after another word and a second name", both languages. A name at the 120-character limit is printed whole: B-3 "a name of exactly 120 characters is printed whole". Real runs on head `6e94ce8b` | pass |
| AC-2 | `count-equals-the-file`: left in the JSON board and on the panel equals the unticked lines, a test per kind of line | Ticked and archived: `readable R-1`. Ticked with no archive folder: `readable R-2`. Archived and unticked: `readable R-3`. Open in a checkout: `readable R-4`. Claimed by another machine: `readable R-5`. Waiting: `readable R-6`. Stuck: `readable R-7`. Ready: `readable R-8`. Begun under the previous script: `readable R-9`. Default and named file, repeated id: `readable R-10`. On the panel: M-1, S-3. Mutation 1 (left counted from the archived count) failed R-2 and R-3 (4 fail of 181). The real runs on head `6e94ce8b` print these counts, and the verifier's `grep -c '^- \[ \]'` at `954ac510` gave 1, 0, 9, 3, 0, 0 for default, compozy, coordinator, panels, suite, train | pass |
| AC-3 | `left-lines-by-name`: the open lines with title, state in words, a press that unfolds description and id; no title shows the id | Title and state: S-4; run 1 `› Abrir a sessão de um item na outra máquina` with `em andamento · mac-box`; C-6 "prev reads begun under the previous script"; C-7 "reads archived, the line still needs its tick". Unfold with description and id: S-5, P-2 (tests only). A line's own long text is not cut: B-3 "a long line text is not cut". No title shows its id: S-4, B-4; scratch `› rdy` with `ready to start` | pass |
| AC-4 | `roadmap-sentence`: one sentence, in the person's language when the translation exists | Translated: `readable R-12`, S-11, N-6 ("names, sentences and titles come from the data file in pt-BR and from the leads in en"), C-2 (`A frase do arquivo de dados.` in pt-BR, `The lead's sentence.` in en). No translation, the file's lead: B-4, R-12, C-1 (`First sentence.` in both). No sentence draws no line: S-11 | pass |
| AC-5 | `press-marks`: every pressable element carries the same mark, no other does | Every button marked, no text is: S-6, P-7 (no button is plain); `⌄` on unfolded or selected, `›` on the rest: S-6. Run 1 on head `6e94ce8b` prints `› Atualizar`, `› Como usar · comandos`, the choices and line presses marked, and the far outside rows (no press) with no mark. Mutation 5 (mark left out of an open line's press) failed S-6 (414 pass, 21 fail). How the desktop pane outlines a button was not seen | pass |
| AC-6 | `no-rounds-strip`: no chip per round | S-10: "a board with open rounds draws no round's label, title or count"; the screens of both real runs hold no round | pass |
| AC-7 | `figures-in-their-place`: summed figure once and outside any section; selected figures count own rows; empty group not drawn; one reads singular | Summed figure once, in the banner: M-2, S-2; run 1 `Nada espera você · 1 change em andamento`, same under panels and suite (run 1, head `6e94ce8b`). A far outside row counts in no figure: S-9 "a row of this clone that waits for the owner reads so, a far one has no press and counts in no figure". Own rows: S-3 (run 1 `Faltam 3 de 17 · arquivo panels.md`). Empty group not drawn: S-2; N-4 `All delivered · 21 of 21 · file suite.md`. Singular: S-3, S-7, S-8, M-4; C-8 `1 change espera você · 4 em andamento`, `Falta 1 de 1 · arquivo beta.md`, `1 change waits for you` | pass |
| AC-8 | `other-machine-row`: claimed by another machine reads in progress on it, no Open, with a worktree here | B-5, `readable R-14` to `R-17`; no Open: S-5 ("a line on another machine has its stage and no Open"). Run 1 N-7: "item-sessions-other-machines, claimed by mac-box with a worktree here and no place held, is in progress on mac-box". Run 2 C-4: "far, claimed by linux-box with a worktree here and no place, is in progress on linux-box". A held place wins: C-3, R-16, on the outside row too: `readable R-16 not moved: a change no roadmap lists, claimed by another machine, with a place held in the default run file` (mutation 6 failed it). Outside rows of this clone and of another are told apart in S-9: "a row with no machine, no day and no state is a plain line that unfolds to nothing", "a row with a state whose own read failed is a press ..., with the error above and no Open", "the same row with the pane's own read is a press with Open", "a blocked row of this clone reads as one that waits for the owner, tinted". Real runs on head `6e94ce8b`; mutation 2 failed B-5 and R-16, mutation 3 failed R-17. C-11: the text board places far open on linux-box; C-12: with only a named roadmap the text keeps the no-roadmap reply and the JSON board moves bsess | pass |
| AC-9 | `outside-lines-drawn`: ticked not archived, archived not ticked, begun under the previous script, in plain words | Ticked, not archived: S-7; run 1 `› 39 entregues sem registro próprio` (N-8). Archived, not ticked: S-7, R-3; C-7, scratch `› 1 arquivada, falta marcar a linha`. Previous script: S-7, R-9; C-6, scratch `› 1 começada no roteiro anterior`. Explanations and ids when unfolded: S-7 (tests only). The outside block's words, both languages: S-9 "the outside block: its count, its note, and each row's words". Real runs on head `6e94ce8b` | pass |
| AC-10 | `labels-in-both-languages`: every added label exists in `pt-BR` and `en` | pt-BR: M-4, S-2, S-4, S-9 and both real runs in pt-BR. en: M-4, S-2, the English S-4 and P-6 tests (P-6 "status roadmap <name> the board has prints that roadmap, in en" and the P-6 cases run per language), the S-9 cases in both languages ("a row of this clone that waits for the owner reads so ..." now asserts `espera você` and `waits for you`) and both real runs in en (head `6e94ce8b`). "the two label tables have the same keys" and "no label of either table is empty" (model.test.tsx) | pass |
| AC-11 | `real-run-counts`: the headless run prints the six counts equal to the files' unticked lines | proof/real-run-counts.txt (counted again on head `6e94ce8b`), recounted by the verifier with `grep -c '^- \[ \]'`: `openspec/roadmap.md` 1 (`Geral 1` / `General 1`), `coordinator.md` 9 (`Coordenação 9` / `Coordination 9`), `panels.md` 3 (`Painel 3` / `Panel 3`), `suite.md` 0 (`Testes 0` / `Tests 0`), `train.md` 0 (`Entregas 0` / `Deliveries 0`), `compozy.md` 0 (`CompozyOS 0` / `CompozyOS 0`). Run lines: `⌄ Coordenação 9 · › Painel 3 · › Geral 1 · › CompozyOS 0 · › Testes 0 · › Entregas 0` and `⌄ Coordination 9 · › Panel 3 · › General 1 · › CompozyOS 0 · › Tests 0 · › Deliveries 0`; N-1 | pass |

### Mutations

proof/mutations.txt holds six: `left` counted from the archived count (R-2, R-3 failed), the away rule without
its run-file part (B-5, R-16), `claimsPlace` true by default (R-17), two rows of the screen swapped (S-2), the
mark left out of an open line's press (S-6), and, on head `6e94ce8b`, the held places left out of the outside
rows (`held: new Set()` in the call of `awayIds` in `statusBoard`), which failed the new R-16 case for an
unlisted change (`suite: 1 files, 182 tests, 181 pass, 1 fail, 285.7s, concurrency 3`), then reverted. Mutations
1 to 5 were not made again after the round 1 fixes. The tree is clean of all six.

### Not verified, and where the screen deviates

- The desktop pane was not seen (proof/desktop-look.txt): whether a button is outlined and whether a long title
  wraps there is unknown.
- Proved by tests alone, as design.md says: a picked roadmap winning over the session's change (M-3, P-1); a
  pick dropped with its roadmap (P-1); a name on a board with no roadmap (P-6); a line on another machine whose
  state waits for the owner (S-4, M-2); an archived, unticked line also given in progress (S-4); an unfolded row
  (S-5 to S-9, P-2); an outside row with no machine, day or state, one whose own state read failed and a blocked
  one (S-9).
- The first run of the phase 5 gate, at `6e94ce8b`, was red on one test
  (`plugins/openspec/hooks/specs-strict.test.mjs`, delta-strict-canonical-length AC-5: a requirement text of the
  devkit-panel delta was over 500 characters). `bfc81cfa` and `862dac5b` fixed it in the spec delta with no
  product change, and the gate was run again whole and was green at `41c160b5` (6070 tests). No file under `proof/`
  holds the red run: this is the conducting session's account; the verifier saw only the two commits.
- The gate was run a third time after the claim-check fixes (`3bcb8569`, `7dc4015d`), at `a0af2058`; that run
  (the phase 5 rows above, 6072 tests) replaces the one at `41c160b5`.
- A choice reads `› Painel 3` (design D-8); the approved mock draws `› Painel · 3`.
- A delivered fold with no archived id draws no header (S-8), where the mock would draw
  `0 com change arquivada`.
- The outside row of this machine's own unmerged branch names the machine (run 1: `delivery-merge-hold`,
  `linux-box`, which is this machine there) instead of `esta máquina`.
- `scripts/test-map.json` keeps `board-reads.test.mjs` out of the `direct` entry of `roadmap-loop.mjs` (the map
  test's `DIRECT_ENTRIES` pins that entry); the new module has its own direct entry.
- The real runs are printed with machine names replaced (`linux-box`, `mac-box`, `this-box`).
