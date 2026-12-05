# Real runs of the review-round-1 fixes (task 6.9)

Worktree at `27dd34124154176efc8987b7c6540d4e33707a38`. A node script kept outside the tree builds one scratch project per case with `delivery-train-fixtures.mjs` (`project`, `addChange`, `addArchive`, `reportingSuite`) and spawns this worktree's `plugins/openspec/hooks/train-loop.mjs depart` as a process in the project's root: git and the file system are real, GitHub is the fixtures' stand-in. Pull requests are opened and branches pushed by running the actions `train-loop.mjs next` answers. Nothing is created outside the machine; every scratch project lived under `/var/tmp/devkit-real-6/tmp` and is removed. Runs on node v22.23.5. No test file of the repository was run. Case (i) of the runner's report is in `report-run.txt`.

## (a) A departure whose leaver's TAP path holds 300 characters

### Command

Project with changes `alpha` and `beta`; the suite is `reportingSuite` of the fixtures, red while `src/beta.txt` exists, its report naming one test and one TAP file whose `file` is a 300-character path (`plugins/` + seven folders of 40 `a` + `x.mjs`).

Departure:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-2NkBpZ && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en
~~~~~~~~

### Observed

Exit code: 0

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-real-6/tmp/devkit-deliver-2NkBpZ/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "head": "a1aa7da1818cff12c25bbaf9d5697c59ec032bc8",
      "at": "2026-11-23T10:00:00Z"
    }
  ],
  "left": [
    {
      "kind": "change",
      "id": "beta",
      "number": 12,
      "why": "red",
      "detail": "Failure of `beta`, below"
    }
  ],
  "runs": 3
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
?? .claude/
~~~~~~~~

After:

~~~~~~~~text
?? .claude/
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (1735 characters, 1735 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `322fdd7c6b6191701a65ddef123b114e8acc27f5`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-nmKPRO/suite.sh`
- Ran at: `557972770fc4411b083a4d22fdac15c5f790ab96`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `a1aa7da1818cff12c25bbaf9d5697c59ec032bc8` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `a365acb0169b319f8ae27ca26a22fd38f485e892` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `ad152c643847f83938168dca8165e18a0de68ff0` | failed |
| 2 | alpha | `d54694a5f538be1cfd580919ee0b8354d3ae0030` | passed |
| 3 | alpha | `557972770fc4411b083a4d22fdac15c5f790ab96` | passed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha, beta` at `ad152c643847f83938168dca8165e18a0de68ff0`.

#### 1. `plugins/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/x.mjs`

```text
test: long
AssertionError: long
    at long
```

### TAP files

- `openspec/trains/1/change-beta__plugins.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aa-c88389e7.tap`
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob ce25cf10e3becd552058f78944db2e6ec949630f    1736	openspec/trains/1.md
100644 blob 9f0d7062a54480c73d492c1a65e8d42992a209a1      31	openspec/trains/1/change-beta__plugins.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aa-c88389e7.tap
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit 10722d78ebfcca4c20a92c0524cb29e1c90e1c6a
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:48:36 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md                                                                                                                                                                                                       | 49 +++++++++++++++++++++++++++++++++++++++++++++++++
 openspec/trains/1/change-beta__plugins.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aa-c88389e7.tap |  2 ++
 2 files changed, 51 insertions(+)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-4: the departure passes with `beta` left red; the TAP is kept under a hashed name of 200 bytes (`<head>-<8 hex of SHA-256 of the path>.tap`), committed with the record and named in it.

### Result

- pass: exit 0, result `passed`, `beta` left red
- pass: the expected name is 200 bytes
- pass: the record commit holds the record and that file
- pass: the file holds the TAP
- pass: the record lists the hashed name under `### TAP files`
- pass: the record names the failing test with its 300-character file
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (b) The same on a red update

### Command

The suite of (a), red while `src/beta.txt` exists or the base is broken. The train departs (`beta` leaves), is pushed and gets its pull request through the actions `next` answers; then a commit adds `src/base-broke.txt` to `origin/main`, the pull request is set `BEHIND`, and the update runs.

Update:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-0xiccX && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en --update
~~~~~~~~

### Observed

Exit code: 2

~~~~~~~~json
{
  "version": 1,
  "result": "blocked",
  "error": "the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red",
  "reply": "The train stopped: the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red. Nothing more runs until this is sorted out."
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
(clean)
~~~~~~~~

After:

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (2587 characters, 2587 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=failed -->
# Train 1

- Base: `main` at `702de140d59bd80ffa540d641943fb95463e38f0`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-306qLc/suite.sh`
- Ran at: `9ad3e94de5be4376c60e60bc40313684a4bbcf19`
- Result: failed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `ef95e8348489182f17bc5f81f4069f2404062b00` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `9c616af766e29bfa7913f89a5a411f7bbf7a3901` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `8fa30864519b22ee31fe8ea4d7e26ed7b63553e2` | failed |
| 2 | alpha | `32e8f751e6bb109e6064cb52bfc4d1004d04296b` | passed |
| 3 | alpha | `722ccec0842f125ef9f266276355bd82ec24e011` | passed |
| 4 | alpha | `9ad3e94de5be4376c60e60bc40313684a4bbcf19` | failed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha, beta` at `8fa30864519b22ee31fe8ea4d7e26ed7b63553e2`.

#### 1. `plugins/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/x.mjs`

```text
test: long
AssertionError: long
    at long
```

### TAP files

- `openspec/trains/1/change-beta__plugins.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aa-c88389e7.tap`

## Failure of run 4 after merging `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha` at `9ad3e94de5be4376c60e60bc40313684a4bbcf19`.

#### 1. `plugins/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/x.mjs`

```text
test: long
AssertionError: long
    at long
```

### TAP files

- `openspec/trains/1/run-4__plugins.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaa-c88389e7.tap`
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob 08b043ffb7589dcae707aec86d78143e944ced6f    2588	openspec/trains/1.md
100644 blob 9f0d7062a54480c73d492c1a65e8d42992a209a1      31	openspec/trains/1/change-beta__plugins.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aa-c88389e7.tap
100644 blob 9f0d7062a54480c73d492c1a65e8d42992a209a1      31	openspec/trains/1/run-4__plugins.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaa-c88389e7.tap
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit d4876b9b3ec4d7f3d6d050ac132567ee5591a026
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:48:42 2026 -0300

    chore(train): record train 1 after merging main

 openspec/trains/1.md                                                                                                                                                                                                       | 31 +++++++++++++++++++++++++++----
 openspec/trains/1/run-4__plugins.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaa-c88389e7.tap |  2 ++
 2 files changed, 29 insertions(+), 4 deletions(-)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-4, D-8: exit 2 `blocked` naming the merge of `main` (never a thrown copy error); the run's TAP committed under its 200-byte hashed name; the leaver's file unchanged; the record says `failed`.

### Result

- pass: exit 2, result `blocked`, the error says `after merging main`
- pass: the expected name is 200 bytes
- pass: the update's record commit holds the record and that file
- pass: the leaver's TAP file is still in the tree
- pass: the run's section lists the hashed name
- pass: the record's result is `failed`
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (c) A departure keeping `a.b.test.mjs` and `a/b.test.mjs`

### Command

The report names two failing tests and two TAP files, `plugins/x/a.b.test.mjs` and `plugins/x/a/b.test.mjs` (listed slash first in the report), which flatten to one name; the suite is red while `src/beta.txt` exists.

Departure:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-IhnFfX && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en
~~~~~~~~

### Observed

Exit code: 0

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-real-6/tmp/devkit-deliver-IhnFfX/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "head": "76d4f09ae3fb103fbf09377316f67f174bf5c6e9",
      "at": "2026-11-23T10:00:00Z"
    }
  ],
  "left": [
    {
      "kind": "change",
      "id": "beta",
      "number": 12,
      "why": "red",
      "detail": "Failure of `beta`, below"
    }
  ],
  "runs": 3
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
?? .claude/
~~~~~~~~

After:

~~~~~~~~text
?? .claude/
~~~~~~~~

`git show` of the two kept files:

~~~~~~~~text
== openspec/trains/1/change-beta__plugins.x.a.b.test.mjs.tap
TAP version 13
not ok 1 - dot
== openspec/trains/1/change-beta__plugins.x.a.b.test.mjs-b8f8f12e.tap
TAP version 13
not ok 1 - slash
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (1409 characters, 1409 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `af3b950f44298320e11b913e4b368c45da2e3b87`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-IO877d/suite.sh`
- Ran at: `8ab3f247e90ce466035990db0aa6158a3a05647e`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `76d4f09ae3fb103fbf09377316f67f174bf5c6e9` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `032303fee88c67918e6a7e6d648e17ffac312531` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `2993bdb2ed09a78fefe5d11689777df313a5fa47` | failed |
| 2 | alpha | `8ab3f247e90ce466035990db0aa6158a3a05647e` | passed |
| 3 | alpha | `8ab3f247e90ce466035990db0aa6158a3a05647e` | passed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

2 failing tests in the run of `alpha, beta` at `2993bdb2ed09a78fefe5d11689777df313a5fa47`.

#### 1. `plugins/x/a.b.test.mjs`

```text
test: dot
E: dot
```

#### 2. `plugins/x/a/b.test.mjs`

```text
test: slash
E: slash
```

### TAP files

- `openspec/trains/1/change-beta__plugins.x.a.b.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.x.a.b.test.mjs-b8f8f12e.tap`
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob d4b5636a87ab7c536e4f1cd7a7916618ad65aee1    1410	openspec/trains/1.md
100644 blob f7b632de1dd05a721935536da94d4cdbeff9b8ff      32	openspec/trains/1/change-beta__plugins.x.a.b.test.mjs-b8f8f12e.tap
100644 blob ff6ef1110aea6dd577e7e97962a25d443703b97c      30	openspec/trains/1/change-beta__plugins.x.a.b.test.mjs.tap
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit b9203947621e27e1c00ca2c5e592f1367037c99f
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:48:46 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md                                               | 56 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 openspec/trains/1/change-beta__plugins.x.a.b.test.mjs-b8f8f12e.tap |  2 ++
 openspec/trains/1/change-beta__plugins.x.a.b.test.mjs.tap          |  2 ++
 3 files changed, 60 insertions(+)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-4: two files; in sorted file order `plugins/x/a.b.test.mjs` keeps the plain name and `plugins/x/a/b.test.mjs` is hashed (8 hex of its path's SHA-256); each holds its own TAP; the record lists both once.

### Result

- pass: exit 0, result `passed`
- pass: the commit holds the record and exactly the two files
- pass: the plain file holds the TAP of the dot path
- pass: the hashed file holds the TAP of the slash path
- pass: the record lists each name once, plain first
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (d) A departure whose TAP folder path is held by a file

### Command

The base commits a regular file at `openspec/trains/1`; changes `alpha` and `beta`; the suite is red while `src/beta.txt` exists, its report naming one test and one TAP file.

Departure:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-D5lPHj && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en
~~~~~~~~

### Observed

Exit code: 0

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-real-6/tmp/devkit-deliver-D5lPHj/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "head": "0fbcc0edeadb09159a1448c4fb9f458e68e977f3",
      "at": "2026-11-23T10:00:00Z"
    }
  ],
  "left": [
    {
      "kind": "change",
      "id": "beta",
      "number": 12,
      "why": "red",
      "detail": "Failure of `beta`, below"
    }
  ],
  "runs": 3
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
?? .claude/
~~~~~~~~

After:

~~~~~~~~text
?? .claude/
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (1301 characters, 1301 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `7c301823eaf048bbea6fbf03a899211a0fa22f30`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-PBjdX5/suite.sh`
- Ran at: `6767e12b7e94c929ab0c25f48fce35c5a909a9b7`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `0fbcc0edeadb09159a1448c4fb9f458e68e977f3` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `4fa517c04e43f031e899546a1744f63df634b692` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `cfa0380cd8d59093fe3fe810cd059ea7141ab20e` | failed |
| 2 | alpha | `6767e12b7e94c929ab0c25f48fce35c5a909a9b7` | passed |
| 3 | alpha | `6767e12b7e94c929ab0c25f48fce35c5a909a9b7` | passed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha, beta` at `cfa0380cd8d59093fe3fe810cd059ea7141ab20e`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `plugins/x/hooks/x.test.mjs` (not kept: the copy failed)
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob aeca7ab2628c6177e7d21b3ab020ce523f6484e6      11	openspec/trains/1
100644 blob 4a8bd16a47728266357e027e7ae3c42365040e09    1302	openspec/trains/1.md
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit f6eeb57c318db1b502ecdb09dc634cb453ca2982
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:48:51 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md | 49 +++++++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 49 insertions(+)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-4: the copy error is that file's alone: the departure passes, the record names the test file as `(not kept: the copy failed)`, the commit holds the record only and the file in the way is left as it was.

### Result

- pass: exit 0, result `passed`, `beta` left red
- pass: the record names the file as not kept
- pass: the record still names the failing test
- pass: the record commit holds the record only
- pass: `openspec/trains/1` on the train branch is the file, unchanged
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (e) The same on a red update

### Command

A train of `alpha` alone departs green, is pushed and gets its pull request; then one commit on `origin/main` adds `src/base-broke.txt` and a regular file at `openspec/trains/1`, and the update runs.

Update:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-tMzrih && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en --update
~~~~~~~~

### Observed

Exit code: 2

~~~~~~~~json
{
  "version": 1,
  "result": "blocked",
  "error": "the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red",
  "reply": "The train stopped: the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red. Nothing more runs until this is sorted out."
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
(clean)
~~~~~~~~

After:

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (1034 characters, 1034 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=failed -->
# Train 1

- Base: `main` at `fa9aca1cb1a15ef39c6f3b6e6112478ce3c190d5`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-Hg0Cct/suite.sh`
- Ran at: `003c7abc075e5294a7a5620b68378341095107f6`
- Result: failed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `7e053f3c4754cbc872f73e1ab76f4bfadec3c4b2` | 2026-11-23T10:00:00Z |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha | `e215cb98bc37c40a80903d0c87ae0c1fd52ccb87` | passed |
| 2 | alpha | `003c7abc075e5294a7a5620b68378341095107f6` | failed |

## Failure of run 2 after merging `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha` at `003c7abc075e5294a7a5620b68378341095107f6`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `plugins/x/hooks/x.test.mjs` (not kept: the copy failed)
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob aeca7ab2628c6177e7d21b3ab020ce523f6484e6      11	openspec/trains/1
100644 blob 6345f311ab1da374cbf23931d981b85bc930b7cf    1035	openspec/trains/1.md
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit b90500dfd04b19bc52ed258b654e8b6d08767581
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:48:55 2026 -0300

    chore(train): record train 1 after merging main

 openspec/trains/1.md | 31 +++++++++++++++++++++++++++----
 1 file changed, 27 insertions(+), 4 deletions(-)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-4, D-8: exit 2 `blocked` naming the merge of `main`; the run's section names the file as `(not kept: the copy failed)`; the record commit holds the record only; the train worktree is clean.

### Result

- pass: exit 2, result `blocked`, the error says `after merging main`
- pass: the run's section names the file as not kept
- pass: the record commit holds the record only
- pass: the file in the way is unchanged
- pass: the record's result is `failed`
- pass: the train worktree is clean
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (f) A red update whose output holds an indented fence line, then a second update after the base is fixed

### Command

The suite prints `actual:`, a line of three blanks and three backticks, and `suite: 1 fail`, and exits 1 while the base is broken. A train of `alpha` departs green and gets its pull request; `origin/main` gets `src/base-broke.txt` (first update), then `src/base-fixed.txt` (second update).

First update (red):

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-fKMc8M && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en --update
~~~~~~~~

### Observed

Exit code: 2

~~~~~~~~json
{
  "version": 1,
  "result": "blocked",
  "error": "the suite fails on train 1 after merging main; what broke is what main brought:\nactual:\n   ```\nsuite: 1 fail",
  "reply": "The train stopped: the suite fails on train 1 after merging main; what broke is what main brought:\nactual:\n   ```\nsuite: 1 fail. Nothing more runs until this is sorted out."
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
(clean)
~~~~~~~~

After:

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

Second update (base fixed):

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-fKMc8M && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en --update
~~~~~~~~

### Observed

Exit code: 0

~~~~~~~~json
{
  "version": 1,
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-real-6/tmp/devkit-deliver-fKMc8M/.claude/worktrees/train-1",
  "result": "passed",
  "runs": 3
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
(clean)
~~~~~~~~

After:

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

Record after the first update:

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=failed -->
# Train 1

- Base: `main` at `73af71fabc598dce513b9b8de74c09f1bd868a6f`
- Suite: `if test -e src/base-broke.txt && ! test -e src/base-fixed.txt; then printf 'actual:\n   ```\nsuite: 1 fail\n'; exit 1; fi`
- Ran at: `1bce7582c2c0e990412ac9a0e7f5549b688eb909`
- Result: failed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `9ecc8005bc702dc9557997f50ba530a866007b6e` | 2026-11-23T10:00:00Z |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha | `edcecf37d78237270060ebbeac59d9b4e22cb503` | passed |
| 2 | alpha | `1bce7582c2c0e990412ac9a0e7f5549b688eb909` | failed |

## Failure of run 2 after merging `main`

````text
actual:
   ```
suite: 1 fail
````
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (895 characters, 895 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `e4c2583b5f3105667406ef5ac4b9fd0fba529455`
- Suite: `if test -e src/base-broke.txt && ! test -e src/base-fixed.txt; then printf 'actual:\n   ```\nsuite: 1 fail\n'; exit 1; fi`
- Ran at: `2e03067f83fa3e0548bb1f0b77fb84d989b0febc`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `9ecc8005bc702dc9557997f50ba530a866007b6e` | 2026-11-23T10:00:00Z |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha | `edcecf37d78237270060ebbeac59d9b4e22cb503` | passed |
| 2 | alpha | `1bce7582c2c0e990412ac9a0e7f5549b688eb909` | failed |
| 3 | alpha | `2e03067f83fa3e0548bb1f0b77fb84d989b0febc` | passed |

## Failure of run 2 after merging `main`

````text
actual:
   ```
suite: 1 fail
````
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob 4a4a7ba47737234b8218a20805d2680bbc53014e     896	openspec/trains/1.md
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit f85aed605d97489be5389040bb00449caa649817
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:48:59 2026 -0300

    chore(train): record train 1 after merging main

 openspec/trains/1.md | 9 +++++----
 1 file changed, 5 insertions(+), 4 deletions(-)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-6: the tail's fence is longer than the indented one (four backticks), so the first record parses; the second update reads it, runs the suite, ends `passed` with exit 0 and writes the red run's section back verbatim.

### Result

- pass: first update: exit 2 `blocked`
- pass: the first record parses, result `failed`
- pass: its section fences the tail with four backticks and holds it whole
- pass: second update: exit 0, result `passed`
- pass: the red run's section is written back verbatim, and no new one
- pass: the final record's result is `passed`
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (g) A red update whose suite writes no report

### Command

The suite is `if test -e src/base-broke.txt; then echo base-broke-it; exit 1; fi`: it writes nothing into `DEVKIT_TRAIN_REPORT_DIR`. A train of `alpha` departs green, gets its pull request, and the base breaks.

Update:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-3r9NR7 && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en --update
~~~~~~~~

### Observed

Exit code: 2

~~~~~~~~json
{
  "version": 1,
  "result": "blocked",
  "error": "the suite fails on train 1 after merging main; what broke is what main brought:\nbase-broke-it",
  "reply": "The train stopped: the suite fails on train 1 after merging main; what broke is what main brought:\nbase-broke-it. Nothing more runs until this is sorted out."
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
(clean)
~~~~~~~~

After:

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (755 characters, 755 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=failed -->
# Train 1

- Base: `main` at `8b7d5754bf42c6f91ba0e154bbdd253440aa159e`
- Suite: `if test -e src/base-broke.txt; then echo base-broke-it; exit 1; fi`
- Ran at: `a6e5bd1ac5e898b42177b5d9ec9dd69c3731d81f`
- Result: failed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `cc9085156dee70731f3ce5771ac6b014fc9c519f` | 2026-11-23T10:00:00Z |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha | `3c8613e61b425af8fced152fd6a67c3624d5d34c` | passed |
| 2 | alpha | `a6e5bd1ac5e898b42177b5d9ec9dd69c3731d81f` | failed |

## Failure of run 2 after merging `main`

```text
base-broke-it
```
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob bab5dcc92396c14b289eb8299740016f19211fdf     756	openspec/trains/1.md
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit 649946ee8f39b2e1fd99d64e20166640689c4dfd
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:49:02 2026 -0300

    chore(train): record train 1 after merging main

 openspec/trains/1.md | 15 +++++++++++----
 1 file changed, 11 insertions(+), 4 deletions(-)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-8, AC-5, AC-8: exit 2; the record gets `## Failure of run <k> after merging `main`` with the fenced tail and nothing after it; no `openspec/trains/1/` folder.

### Result

- pass: exit 2, result `blocked`
- pass: the section is the heading and the fenced tail alone
- pass: the record commit holds the record only
- pass: no `openspec/trains/1/` folder
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (h) A red update in a project whose `.gitignore` holds `*.tap`

### Command

The base commits `.gitignore` with `*.tap`; changes `alpha` and `beta` (`beta` leaves red at the departure); after the push and the pull request the base breaks.

Update:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-5XbXr1 && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en --update
~~~~~~~~

### Observed

Exit code: 2

~~~~~~~~json
{
  "version": 1,
  "result": "blocked",
  "error": "the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red",
  "reply": "The train stopped: the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red. Nothing more runs until this is sorted out."
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
(clean)
~~~~~~~~

After:

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

`git check-ignore --no-index -v openspec/trains/1/run-4__plugins.x.hooks.x.test.mjs.tap` in the train worktree (exit 0):

~~~~~~~~text
.gitignore:1:*.tap	openspec/trains/1/run-4__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (1727 characters, 1727 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=failed -->
# Train 1

- Base: `main` at `85e109f0a874f3c6b11343c832aa6329a5bd596f`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-0wh63m/suite.sh`
- Ran at: `9194a5e04c6e8b04260b44a8d47d018056f780cf`
- Result: failed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `514b1eaa549d15e9578ea6f5a4564ba72649b9fd` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `750b77846cf1a31d3ef907ddd925f19370305cac` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `1f4b4ab04d5d812cb8ff93726f2345a7a9fab1a5` | failed |
| 2 | alpha | `0d39573bbea1a222bb771ea2967a044e6be6deed` | passed |
| 3 | alpha | `0d39573bbea1a222bb771ea2967a044e6be6deed` | passed |
| 4 | alpha | `9194a5e04c6e8b04260b44a8d47d018056f780cf` | failed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha, beta` at `1f4b4ab04d5d812cb8ff93726f2345a7a9fab1a5`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap`

## Failure of run 4 after merging `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha` at `9194a5e04c6e8b04260b44a8d47d018056f780cf`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `openspec/trains/1/run-4__plugins.x.hooks.x.test.mjs.tap`
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob 54e1fbc306b2bd109f79c054845904807ab3956d    1728	openspec/trains/1.md
100644 blob a535bb18f203ab5e477d84f7d2b88c776f20d3a1      32	openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
100644 blob a535bb18f203ab5e477d84f7d2b88c776f20d3a1      32	openspec/trains/1/run-4__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit 0bf08f40774b5c2cbeb212f9343349e4637dc718
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:49:09 2026 -0300

    chore(train): record train 1 after merging main

 openspec/trains/1.md                                    | 31 +++++++++++++++++++++++++++----
 openspec/trains/1/run-4__plugins.x.hooks.x.test.mjs.tap |  2 ++
 2 files changed, 29 insertions(+), 4 deletions(-)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-4: the ignore rule matches the path, and the TAP file is still in the update's record commit (`git add -f`); the record names it.

### Result

- pass: exit 2, result `blocked`
- pass: the ignore rule matches the file
- pass: the update's record commit holds the record and the run's TAP
- pass: the record lists it
- pass: the train worktree is clean
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (i) A departure whose report names 1,500 failing files

### Command

The report of the red run names 1,500 failing tests, one per file (`plugins/pack/hooks/f0001.test.mjs` to `f1500`), each with an error of 25 lines of 88 characters, and 1,500 TAP files; the suite is red while `src/beta.txt` exists. After the departure the two actions of `next` push the branch and open the pull request on the GitHub stand-in.

Departure:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-AAONFT && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en
~~~~~~~~

### Observed

Exit code: 0

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-real-6/tmp/devkit-deliver-AAONFT/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "head": "9849cbf75a08e129cf73d578465e4a3b1eaf1852",
      "at": "2026-11-23T10:00:00Z"
    }
  ],
  "left": [
    {
      "kind": "change",
      "id": "beta",
      "number": 12,
      "why": "red",
      "detail": "Failure of `beta`, below"
    }
  ],
  "runs": 3
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
?? .claude/
~~~~~~~~

After:

~~~~~~~~text
?? .claude/
~~~~~~~~

Counted in the whole record: 21 `####` entries; 20 TAP files committed; 108 files named in the not-kept list, 1372 counted; the list's names take 3994 characters. The pull request body on the stand-in holds 46207 characters.

Record `openspec/trains/1.md` on `train/1` (46206 characters, 46248 bytes), elided where marked:

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `16b4452bd4bc53ba6fff9409052a3c180b3beb69`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-Nm7BO6/suite.sh`
- Ran at: `7bfefd4dbf343f473ecc29c1fd830ccc62261334`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `9849cbf75a08e129cf73d578465e4a3b1eaf1852` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `208c38919112aa98b831db05140377560fd59786` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `8c81f3dc127e383f32a104e5b8819d460b9a553a` | failed |
| 2 | alpha | `96fb75db0a59ec04e9e5a21b0d8c90080ea5797b` | passed |
| 3 | alpha | `7bfefd4dbf343f473ecc29c1fd830ccc62261334` | passed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1500 failing tests in the run of `alpha, beta` at `8c81f3dc127e383f32a104e5b8819d460b9a553a`.

#### 1. `plugins/pack/hooks/f0001.test.mjs`

```text
test: fails
line 01 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 02 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 03 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 04 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 05 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 06 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 07 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 08 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 09 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 10 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 11 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 12 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 13 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 14 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 15 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 16 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 17 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 18 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 19 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 20 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
… 5 more lines left out
```

#### 2. `plugins/pack/hooks/f0002.test.mjs`

```text
test: fails
line 01 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 02 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 03 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 04 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 05 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 06 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 07 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 08 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 09 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 10 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 11 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 12 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 13 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 14 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 15 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 16 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 17 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 18 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 19 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 20 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
… 5 more lines left out
```

[… the entries #### 3 to #### 20 elided by the script]

#### 21. `plugins/pack/hooks/f0021.test.mjs`

```text
test: fails
line 01 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 02 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 03 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 04 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 05 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 06 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 07 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 08 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 09 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 10 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 11 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 12 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 13 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 14 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 15 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 16 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 17 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 18 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 19 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
line 20 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
… 5 more lines left out
```

### TAP files

- `openspec/trains/1/change-beta__plugins.pack.hooks.f0001.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0002.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0003.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0004.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0005.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0006.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0007.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0008.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0009.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0010.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0011.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0012.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0013.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0014.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0015.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0016.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0017.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0018.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0019.test.mjs.tap`
- `openspec/trains/1/change-beta__plugins.pack.hooks.f0020.test.mjs.tap`

### Left out

- 1450 more failing tests are not named (limit 50).
- 29 more failing tests are not named (the record's size limit of 40000 characters).
- TAP files not kept (limit 20): `plugins/pack/hooks/f0021.test.mjs`, `plugins/pack/hooks/f0022.test.mjs`, `plugins/pack/hooks/f0023.test.mjs`, `plugins/pack/hooks/f0024.test.mjs`, `plugins/pack/hooks/f0025.test.mjs`, `plugins/pack/hooks/f0026.test.mjs`, `plugins/pack/hooks/f0027.test.mjs`, `plugins [… 3480 characters of this line elided by the script …] ack/hooks/f0122.test.mjs`, `plugins/pack/hooks/f0123.test.mjs`, `plugins/pack/hooks/f0124.test.mjs`, `plugins/pack/hooks/f0125.test.mjs`, `plugins/pack/hooks/f0126.test.mjs`, `plugins/pack/hooks/f0127.test.mjs`, `plugins/pack/hooks/f0128.test.mjs`, and 1372 more (the list's limit of 4000 characters)
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob 2816379fd727b57fb1c05b4ae7c1a797a7c5d065   46249	openspec/trains/1.md
100644 blob 31e5447c1ed259ce5e72dfbf44432cb8628191bc      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0001.test.mjs.tap
100644 blob e6bd4bfc244156601adbdc1b426dad1ab569fa06      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0002.test.mjs.tap
100644 blob 0b14771a8d85aa48f8949f6bc321b0d4e2e4d67f      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0003.test.mjs.tap
100644 blob ce1a3a728bb8a722a12e7f5163554af1ca9b2aca      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0004.test.mjs.tap
100644 blob 6b865b8c3bf0df3fa0be1104da43c5882c672c43      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0005.test.mjs.tap
100644 blob 87ec3bb5780e0353312ea6ec73ae06eb67152aa2      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0006.test.mjs.tap
100644 blob 2ed0fa5806a79edfdf5389bbe293dca688b3a746      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0007.test.mjs.tap
100644 blob fee69cbfe17ecb900054a0edff90ed900d66848f      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0008.test.mjs.tap
100644 blob 247f99c4a2cf83fa99a583763474335caa46cb7b      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0009.test.mjs.tap
100644 blob e75005adca00d2e54ce2efed79e927882f737633      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0010.test.mjs.tap
100644 blob 230f20ac47f0bc226db2c68a475e6387c0c1a2a9      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0011.test.mjs.tap
100644 blob c279579220aa6e12078e136d6fba759297de9090      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0012.test.mjs.tap
100644 blob 028a2be9f7ff34b6ddd0fd00b750796ed96deefe      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0013.test.mjs.tap
100644 blob c86e0f8f4410b8360eb511bfc6969da455f0d89f      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0014.test.mjs.tap
100644 blob 4fe302cf5e29397400ffd3348fdb68a90d47dbb1      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0015.test.mjs.tap
100644 blob 3c4d090571fcf6d7d25269d8a7290d4c48c94de4      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0016.test.mjs.tap
100644 blob 576deb6124ac86e206d88e87a586c2b3c636e3ad      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0017.test.mjs.tap
100644 blob e6dc98193108c534e261099bdd32dbace6cb4e51      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0018.test.mjs.tap
100644 blob 45f21c302f3c0328c1fb8726b9a78c54691f5ad4      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0019.test.mjs.tap
100644 blob 186a9ec42544ee554e88c66d8530c6be6eeecc68      60	openspec/trains/1/change-beta__plugins.pack.hooks.f0020.test.mjs.tap
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit 43012eacf544005a9d58c84bc10cda16b3c49ce7
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:49:14 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md                                                 | 633 +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0001.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0002.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0003.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0004.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0005.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0006.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0007.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0008.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0009.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0010.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0011.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0012.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0013.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0014.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0015.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0016.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0017.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0018.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0019.test.mjs.tap |   2 ++
 openspec/trains/1/change-beta__plugins.pack.hooks.f0020.test.mjs.tap |   2 ++
 21 files changed, 673 insertions(+)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-5, D-9: the count line says 1,500; at most 50 tests are named and their text stays within 40,000 characters; 20 TAP files are kept; the not-kept list stays within 4,000 characters and counts the rest; the record is under 65,536 characters.

### Result

- pass: exit 0, result `passed`
- pass: the record's length (46206) is under 65,536 characters
- pass: the count line says 1500
- pass: `1450 more failing tests are not named (limit 50).`
- pass: the budget names 21 of the first 50 and counts the other 29
- pass: 20 TAP files committed
- pass: the not-kept list is within 4,000 characters and its named plus counted are 1480
- pass: the pull request body is the record and under 65,536 characters
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (j) A red update of a record holding a kept run section of 40,000 characters of named tests

### Command

The report names one test whose `####` heading and block take exactly 40,000 characters (an error of 39942 times `e`). A train of `alpha` departs green; the first update (the base breaks) writes the run section that holds it; a second commit on `origin/main`, the base still broken, and a second update.

First update (writes the 40,000-character section):

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-DMy7kV && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en --update
~~~~~~~~

### Observed

Exit code: 2

~~~~~~~~json
{
  "version": 1,
  "result": "blocked",
  "error": "the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red",
  "reply": "The train stopped: the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red. Nothing more runs until this is sorted out."
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
(clean)
~~~~~~~~

After:

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

Second update (the run under test):

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-DMy7kV && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en --update
~~~~~~~~

### Observed

Exit code: 2

~~~~~~~~json
{
  "version": 1,
  "result": "blocked",
  "error": "the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red",
  "reply": "The train stopped: the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red. Nothing more runs until this is sorted out."
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
(clean)
~~~~~~~~

After:

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

After the first update the record has 40938 characters; its named entry is 40000 characters long and in the record: true.

Record `openspec/trains/1.md` on `train/1` (41357 characters, 41357 bytes), elided where marked:

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=failed -->
# Train 1

- Base: `main` at `ea4abff6d2efb94a9ef97153693d9092b8fac04a`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-iBTzxb/suite.sh`
- Ran at: `9577772abf7e30c340630d76c6448685f92db6d4`
- Result: failed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `880f0524299144b8373be8d11c26757ed99b928b` | 2026-11-23T10:00:00Z |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha | `eacf76d72f181835c7cf4031229ed6ebc53c856d` | passed |
| 2 | alpha | `81c97005611967c8107da77f815bdcde9ff19906` | failed |
| 3 | alpha | `9577772abf7e30c340630d76c6448685f92db6d4` | failed |

## Failure of run 2 after merging `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha` at `81c97005611967c8107da77f815bdcde9ff19906`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: t
[39942 times e]
```

### TAP files

- `openspec/trains/1/run-2__plugins.x.hooks.x.test.mjs.tap`

## Failure of run 3 after merging `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha` at `9577772abf7e30c340630d76c6448685f92db6d4`.

### TAP files

- `openspec/trains/1/run-3__plugins.x.hooks.x.test.mjs.tap`

### Left out

- 1 more failing tests are not named (the record's size limit of 40000 characters).
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob 2c57e27908cd6636ccd9228cdc2789bfc6a423d4   41358	openspec/trains/1.md
100644 blob 2601040ceeb4caf5ee54deb53274089931a1a317      28	openspec/trains/1/run-2__plugins.x.hooks.x.test.mjs.tap
100644 blob 2601040ceeb4caf5ee54deb53274089931a1a317      28	openspec/trains/1/run-3__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit b2e68e8f4f2cd65270a6ddfee4e7ec11cf0c2ff6
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:49:21 2026 -0300

    chore(train): record train 1 after merging main

 openspec/trains/1.md                                    | 23 +++++++++++++++++++++--
 openspec/trains/1/run-3__plugins.x.hooks.x.test.mjs.tap |  2 ++
 2 files changed, 23 insertions(+), 2 deletions(-)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-9: the kept raw section is written back verbatim and spends the whole budget; the new run section names no test, counts it in the count line and in the size-limit line, still lists its TAP file, and the record stays under 65,536 characters.

### Result

- pass: both updates exit 2 `blocked`
- pass: the first section holds the 40,000-character entry
- pass: it is kept verbatim after the second update
- pass: the new section counts the test and names none
- pass: it says the size limit left one out
- pass: it lists its own TAP file, committed beside the first
- pass: the record (41357) is under 65,536 characters
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## (k) An archive taken off red

### Command

Change `alpha` and the archive pull request of `gamma` (`chore/archive-gamma`) are boarded; the suite is red while `openspec/changes/archive/2026-11-23-gamma/retro.md` exists, its report naming one test and one TAP file.

Departure:

~~~~~~~~sh
cd /var/tmp/devkit-real-6/tmp/devkit-deliver-n1XaD8 && node /home/kaue/repos/devkit/.claude/worktrees/train-failure-record/plugins/openspec/hooks/train-loop.mjs depart --lang en
~~~~~~~~

### Observed

Exit code: 0

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-real-6/tmp/devkit-deliver-n1XaD8/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 13,
      "head": "7ec2a28c1f78970563fac71fa0060d9bd8d0503c",
      "at": "2026-11-23T10:00:00Z"
    }
  ],
  "left": [
    {
      "kind": "archive",
      "id": "gamma",
      "number": 12,
      "why": "red",
      "detail": "Failure of `gamma`, below"
    }
  ],
  "runs": 3
}
~~~~~~~~

`git status --porcelain` of the root, before:

~~~~~~~~text
?? .claude/
~~~~~~~~

After:

~~~~~~~~text
?? .claude/
~~~~~~~~

Record `openspec/trains/1.md` on `train/1` (1340 characters, 1340 bytes):

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `5459eb67a2836788b692d216932c3bd6c815cc5b`
- Suite: `sh /var/tmp/devkit-real-6/tmp/devkit-train-suite-qWyKNk/suite.sh`
- Ran at: `9fd0c581ddfcc328ba267fcd521fbb105d67ab12`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #13 | `7ec2a28c1f78970563fac71fa0060d9bd8d0503c` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| archive | `gamma` | #12 | `9b6812b6e62e16a8aee64fa49448a4c664b9e4b2` | red | Failure of `gamma`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, gamma | `66cc7dbbd6f6a35d6a1d9aa9d61e8f0ffdcbc60b` | failed |
| 2 | alpha | `9fd0c581ddfcc328ba267fcd521fbb105d67ab12` | passed |
| 3 | alpha | `9fd0c581ddfcc328ba267fcd521fbb105d67ab12` | passed |

## Failure of `gamma`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha, gamma` at `66cc7dbbd6f6a35d6a1d9aa9d61e8f0ffdcbc60b`.

#### 1. `plugins/x/hooks/archive.test.mjs`

```text
test: gamma archive clash
AssertionError: archived
    at x
```

### TAP files

- `openspec/trains/1/archive-gamma__plugins.x.hooks.archive.test.mjs.tap`
~~~~~~~~

`git ls-tree -r -l train/1 openspec/trains/`:

~~~~~~~~text
100644 blob 7c523f6d14bb31c2b753cac85440c6328917ae58    1341	openspec/trains/1.md
100644 blob 6a13271126b3c281dcfa57971a738b62af7e8121      46	openspec/trains/1/archive-gamma__plugins.x.hooks.archive.test.mjs.tap
~~~~~~~~

`git log --stat -1 train/1`:

~~~~~~~~text
commit 9a06a8211e5d350f60f6a838e586bf2a1ddc2cfb
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 09:49:26 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md                                                  | 49 +++++++++++++++++++++++++++++++++++++++++++++++++
 openspec/trains/1/archive-gamma__plugins.x.hooks.archive.test.mjs.tap |  2 ++
 2 files changed, 51 insertions(+)
~~~~~~~~

`git status --porcelain` of the train worktree afterwards:

~~~~~~~~text
(clean)
~~~~~~~~

### Expected

D-4: the archive leaves red; its section `## Failure of `gamma`` names the test, and its TAP is kept under the prefix `archive-gamma`, committed with the record.

### Result

- pass: exit 0, result `passed`, `alpha` boarded
- pass: `gamma` left, kind `archive`, why `red`
- pass: the record commit holds the record and the `archive-gamma` TAP
- pass: the section names the test and the file
- pass: `parseTrainRecord` reads the committed record
- pass: the departure's scratch folder is empty afterwards

Result: **pass**

## Defects

| Case | Result | Defect |
|---|---|---|
| (a) | pass | none |
| (b) | pass | none |
| (c) | pass | none |
| (d) | pass | none |
| (e) | pass | none |
| (f) | pass | none |
| (g) | pass | none |
| (h) | pass | none |
| (i) | pass | none |
| (j) | pass | none |
| (k) | pass | none |
| report-run (i) | pass | none |

No defect was found in the eleven departure cases or in case (i) of the runner's report. No product file was changed.
