# Real run of the departure (task 3.14)

Worktree at `029e5c1c1e433d82236e6e2bc289c22911823582` plus the uncommitted work of phase 3. A script outside the tree builds one scratch project per case with `delivery-train-fixtures.mjs` and calls `depart` of this worktree's `train-loop.mjs`: git and the file system are real, GitHub is the fixtures' stand-in. Cases (i) and (j) act on the project of (b).

## (a) A red leaver with a report on a train that departs (`.gitignore` ignores `*.tap`)

Exit code: 0

### Output

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-suite/real/devkit-deliver-EATvlE/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "head": "82c12734c9bae8d01f2aacff76f4332fc7a3010e",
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

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `8cc1894f0932ee37a8869d53568a89ed84283090`
- Suite: `sh /var/tmp/devkit-suite/real/devkit-train-suite-sKj37t/suite.sh`
- Ran at: `ff3bf57be999bf2d98ba03ad30560060e55bc3c6`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `82c12734c9bae8d01f2aacff76f4332fc7a3010e` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `b6de8a1b31f1e7d387434086f1defcf817dd3c6a` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `1c219db8d55a60e36133df5a611f4ede82a56f65` | failed |
| 2 | alpha | `ff3bf57be999bf2d98ba03ad30560060e55bc3c6` | passed |
| 3 | alpha | `ff3bf57be999bf2d98ba03ad30560060e55bc3c6` | passed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha, beta` at `1c219db8d55a60e36133df5a611f4ede82a56f65`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap`
~~~~~~~~

### `openspec/trains/1/` on `train/1`

~~~~~~~~text
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### `git log --stat -1 train/1`

~~~~~~~~text
commit 151965663ea2771fdb9233fd7c7fbc5bd4b95d6b
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 07:03:59 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md                                          | 49 +++++++++++++++++++++++++++++++++++++++++++++++++
 openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap |  2 ++
 2 files changed, 51 insertions(+)
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (b) A held entry beside a red leaver

Exit code: 0

### Output

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-suite/real/devkit-deliver-Zp5aQn/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "gamma",
      "number": 13,
      "head": "cc14ae1ac60b0bf851aadedff51fc313514e5b2f",
      "at": "2026-11-23T10:20:00Z"
    }
  ],
  "left": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "why": "held",
      "detail": "not today"
    },
    {
      "kind": "change",
      "id": "beta",
      "number": 12,
      "why": "red",
      "detail": "Failure of `beta`, below"
    }
  ],
  "runs": 4
}
~~~~~~~~

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `806f7e93ff055639ac60859e6c5ff17328b1c1a2`
- Suite: `sh /var/tmp/devkit-suite/real/devkit-train-suite-i5Sj2P/suite.sh`
- Ran at: `1f02014147ca88a04c390c56db03c87456a9abf5`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `gamma` | #13 | `cc14ae1ac60b0bf851aadedff51fc313514e5b2f` | 2026-11-23T10:20:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `alpha` | #11 | `644a970edad9cb1ff59d894229af964644afe751` | held | not today |
| change | `beta` | #12 | `1fae0b214c591605b0d730473a580b45fbc7f50a` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | beta, gamma | `04b907b2dc55bd8959d92c9bee21dc89d608e12b` | failed |
| 2 | beta | `0b001ecb925a120d0188331f3a55b31f38211521` | failed |
| 3 | main | `806f7e93ff055639ac60859e6c5ff17328b1c1a2` | passed |
| 4 | gamma | `1f02014147ca88a04c390c56db03c87456a9abf5` | passed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `beta` at `0b001ecb925a120d0188331f3a55b31f38211521`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap`
~~~~~~~~

### `openspec/trains/1/` on `train/1`

~~~~~~~~text
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### `git log --stat -1 train/1`

~~~~~~~~text
commit 81cab520e20d1bafa7755964c8aee3bee6933bb2
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 07:04:02 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md                                          | 51 +++++++++++++++++++++++++++++++++++++++++++++++++++
 openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap |  2 ++
 2 files changed, 53 insertions(+)
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (c) An emptied train with TAP files

Exit code: 1

### Output

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "result": "empty",
  "record": "/var/tmp/devkit-suite/real/devkit-deliver-ernYgZ/.git/devkit-trains/1.md",
  "boarded": [],
  "left": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "why": "red",
      "detail": "Failure of `alpha`, below",
      "failure": "the suite is red"
    },
    {
      "kind": "change",
      "id": "beta",
      "number": 12,
      "why": "red",
      "detail": "Failure of `beta`, below",
      "failure": "the suite is red"
    }
  ],
  "runs": 5,
  "reply": "The train emptied: every boarded change left it, so nothing was boarded and no train branch was created. Why each change left, with the failing output, is in /var/tmp/devkit-suite/real/devkit-deliver-ernYgZ/.git/devkit-trains/1.md."
}
~~~~~~~~

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=empty -->
# Train 1

- Base: `main` at `f2b2f22dba2ec23aa87c20d6c115021eb5a82d59`
- Suite: `sh /var/tmp/devkit-suite/real/devkit-train-suite-veVOCg/suite.sh`
- Ran at: `f2b2f22dba2ec23aa87c20d6c115021eb5a82d59`
- Result: empty

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `alpha` | #11 | `e0c81b6b2346810dfe58ad2a31be40073b44155d` | red | Failure of `alpha`, below |
| change | `beta` | #12 | `27d7b6e6365412f9405a3c025c01f6528d2f86e8` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `7c6462bb4f55273bb97da8b24d6942f3a1a6988a` | failed |
| 2 | alpha | `07179cc764d545b09c49b40540a96d159ac59849` | failed |
| 3 | main | `f2b2f22dba2ec23aa87c20d6c115021eb5a82d59` | passed |
| 4 | beta | `27d4f2cd81e0f7deb0949c0c2481ef92f1ebe937` | failed |
| 5 | main | `f2b2f22dba2ec23aa87c20d6c115021eb5a82d59` | passed |

## Failure of `alpha`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `alpha` at `07179cc764d545b09c49b40540a96d159ac59849`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `/var/tmp/devkit-suite/real/devkit-deliver-ernYgZ/.git/devkit-trains/1/change-alpha__plugins.x.hooks.x.test.mjs.tap`

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `beta` at `27d4f2cd81e0f7deb0949c0c2481ef92f1ebe937`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `/var/tmp/devkit-suite/real/devkit-deliver-ernYgZ/.git/devkit-trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap`
~~~~~~~~

### `devkit-trains/`

~~~~~~~~text
1
1.md
~~~~~~~~

### `devkit-trains/1/`

~~~~~~~~text
change-alpha__plugins.x.hooks.x.test.mjs.tap
change-beta__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (d) A train emptied by held entries only, with a stale `devkit-trains/1/`

Exit code: 1

### Output

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "result": "empty",
  "record": "/var/tmp/devkit-suite/real/devkit-deliver-nbDqzT/.git/devkit-trains/1.md",
  "boarded": [],
  "left": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "why": "held",
      "detail": "not today",
      "failure": null
    },
    {
      "kind": "change",
      "id": "beta",
      "number": 12,
      "why": "held",
      "detail": "not today",
      "failure": null
    }
  ],
  "runs": 0,
  "reply": "The train emptied: every boarded change left it, so nothing was boarded and no train branch was created. Why each change left, with the failing output, is in /var/tmp/devkit-suite/real/devkit-deliver-nbDqzT/.git/devkit-trains/1.md. Taken off on your request, #11 (alpha), #12 (beta) stay boarded for the next departure."
}
~~~~~~~~

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=empty -->
# Train 1

- Base: `main` at `54421833423655e06562e65db05612738780f01c`
- Suite: `sh /var/tmp/devkit-suite/real/devkit-train-suite-QmF3Zb/suite.sh`
- Ran at: `54421833423655e06562e65db05612738780f01c`
- Result: empty

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `alpha` | #11 | `7873847280dd4891a813db87d5acfb074f1a030a` | held | not today |
| change | `beta` | #12 | `3f017bebb144c6e99d50004ec4a80c4d1620f7c5` | held | not today |
~~~~~~~~

### `devkit-trains/`

~~~~~~~~text
1.md
~~~~~~~~

### `devkit-trains/1/`

~~~~~~~~text
(no such folder)
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (e) Drafts only (a stale `devkit-trains/1/` planted)

Exit code: 1

### Output

~~~~~~~~json
{
  "version": 1,
  "result": "nothing",
  "boarded": [],
  "left": [],
  "skipped": [
    {
      "number": 11,
      "branch": "alpha",
      "why": "its pull request is a draft"
    },
    {
      "number": 12,
      "branch": "beta",
      "why": "its pull request is a draft"
    }
  ],
  "reply": "Nothing is boarded: no change or archive is waiting for a train. Nothing was created."
}
~~~~~~~~

### Record

No record.

### `devkit-trains/`

~~~~~~~~text
1
~~~~~~~~

### `devkit-trains/1/`

~~~~~~~~text
stale.tap
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (f) A red base with a report

Exit code: 2

### Output

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "result": "base-red",
  "record": "/var/tmp/devkit-suite/real/devkit-deliver-I9fgzt/.git/devkit-trains/1.md",
  "boarded": [],
  "left": [],
  "runs": 3,
  "reply": "The suite fails on main itself, so no train departs and no change was taken off: fix main first. What failed is in /var/tmp/devkit-suite/real/devkit-deliver-I9fgzt/.git/devkit-trains/1.md."
}
~~~~~~~~

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=base-red -->
# Train 1

- Base: `main` at `5b838b3a75b1beccb8de8e12fd481ebd84efa27e`
- Suite: `sh /var/tmp/devkit-suite/real/devkit-train-suite-XluwAN/suite.sh`
- Ran at: `5b838b3a75b1beccb8de8e12fd481ebd84efa27e`
- Result: base-red

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `e51650d263cbbb8b4d738d0035e0a8305572cf81` | failed |
| 2 | alpha | `84e1d76fee7e3996a070d516c6d099f460db2f38` | failed |
| 3 | main | `5b838b3a75b1beccb8de8e12fd481ebd84efa27e` | failed |

## Failure of the base `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `main` at `5b838b3a75b1beccb8de8e12fd481ebd84efa27e`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `/var/tmp/devkit-suite/real/devkit-deliver-I9fgzt/.git/devkit-trains/1/base__plugins.x.hooks.x.test.mjs.tap`
~~~~~~~~

### `devkit-trains/`

~~~~~~~~text
1
1.md
~~~~~~~~

### `devkit-trains/1/`

~~~~~~~~text
base__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (g) A red base after a held, a conflicted and an earlier red entry

Exit code: 2

### Output

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "result": "base-red",
  "record": "/var/tmp/devkit-suite/real/devkit-deliver-qO2V8S/.git/devkit-trains/1.md",
  "boarded": [],
  "left": [],
  "runs": 4,
  "reply": "The suite fails on main itself, so no train departs and no change was taken off: fix main first. What failed is in /var/tmp/devkit-suite/real/devkit-deliver-qO2V8S/.git/devkit-trains/1.md."
}
~~~~~~~~

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=base-red -->
# Train 1

- Base: `main` at `13f580ead9a5ed00efdc552e3123818aef8feb7d`
- Suite: `sh /var/tmp/devkit-suite/real/devkit-train-suite-U6EL4Q/suite.sh`
- Ran at: `13f580ead9a5ed00efdc552e3123818aef8feb7d`
- Result: base-red

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | beta, delta | `57d6cc7175c05288e0e24b99ae68a371f1f7114d` | failed |
| 2 | beta | `b35e5634c10b3c5540a84e7c1f0056bfa367144e` | passed |
| 3 | beta | `5605ee5f518089b3fd9157234785fa776a7e7299` | failed |
| 4 | main | `13f580ead9a5ed00efdc552e3123818aef8feb7d` | failed |

## Failure of the base `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `main` at `13f580ead9a5ed00efdc552e3123818aef8feb7d`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `/var/tmp/devkit-suite/real/devkit-deliver-qO2V8S/.git/devkit-trains/1/base__plugins.x.hooks.x.test.mjs.tap`
~~~~~~~~

### `devkit-trains/`

~~~~~~~~text
1
1.md
~~~~~~~~

### `devkit-trains/1/`

~~~~~~~~text
base__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (h) A suite that writes no report

Exit code: 0

### Output

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-suite/real/devkit-deliver-gewGWp/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "head": "c047e6176b54aeb2d9ba76bdbbccd0113d361cb1",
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

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `08db643321c7a0e31ae6553cb6367f169896420d`
- Suite: `if test -e src/beta.txt; then echo beta-is-red; exit 1; fi`
- Ran at: `0f82aee111b878a1c074902db66de9ba45a1100b`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `c047e6176b54aeb2d9ba76bdbbccd0113d361cb1` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `7c6b6e6770c0d52a19381c54911e87dd860251b8` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `f25acb9ebdd95389198ed49181984e85dc07c845` | failed |
| 2 | alpha | `0f82aee111b878a1c074902db66de9ba45a1100b` | passed |
| 3 | alpha | `0f82aee111b878a1c074902db66de9ba45a1100b` | passed |

## Failure of `beta`

```text
beta-is-red
```
~~~~~~~~

### `openspec/trains/1/` on `train/1`

~~~~~~~~text
(no such folder)
~~~~~~~~

### `git log --stat -1 train/1`

~~~~~~~~text
commit dc2fc64dfcf2a6bb3368e772ae1c6f150fd161e9
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 07:04:17 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md | 33 +++++++++++++++++++++++++++++++++
 1 file changed, 33 insertions(+)
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (i) A red update of the train of (b)

Exit code: 2

### Output

~~~~~~~~json
{
  "version": 1,
  "result": "blocked",
  "error": "the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red",
  "reply": "The train stopped: the suite fails on train 1 after merging main; what broke is what main brought:\nthe suite is red. Nothing more runs until this is sorted out."
}
~~~~~~~~

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=failed -->
# Train 1

- Base: `main` at `61e5c5dd5738e583f3a8d77cf65fc6d3aa988b15`
- Suite: `sh /var/tmp/devkit-suite/real/devkit-train-suite-i5Sj2P/suite.sh`
- Ran at: `47025b3d7230dfdd99554e08705186a70da81007`
- Result: failed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `gamma` | #13 | `cc14ae1ac60b0bf851aadedff51fc313514e5b2f` | 2026-11-23T10:20:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `alpha` | #11 | `644a970edad9cb1ff59d894229af964644afe751` | held | not today |
| change | `beta` | #12 | `1fae0b214c591605b0d730473a580b45fbc7f50a` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | beta, gamma | `04b907b2dc55bd8959d92c9bee21dc89d608e12b` | failed |
| 2 | beta | `0b001ecb925a120d0188331f3a55b31f38211521` | failed |
| 3 | main | `806f7e93ff055639ac60859e6c5ff17328b1c1a2` | passed |
| 4 | gamma | `1f02014147ca88a04c390c56db03c87456a9abf5` | passed |
| 5 | gamma | `47025b3d7230dfdd99554e08705186a70da81007` | failed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `beta` at `0b001ecb925a120d0188331f3a55b31f38211521`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap`

## Failure of run 5 after merging `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `gamma` at `47025b3d7230dfdd99554e08705186a70da81007`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `openspec/trains/1/run-5__plugins.x.hooks.x.test.mjs.tap`
~~~~~~~~

### `openspec/trains/1/` on `train/1`

~~~~~~~~text
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
openspec/trains/1/run-5__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### `git log --stat -1 train/1`

~~~~~~~~text
commit 4607bd33fa3022ee99f73a547b8f4c6c9c1bb0f2
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 07:04:18 2026 -0300

    chore(train): record train 1 after merging main

 openspec/trains/1.md                                    | 31 +++++++++++++++++++++++++++----
 openspec/trains/1/run-5__plugins.x.hooks.x.test.mjs.tap |  2 ++
 2 files changed, 29 insertions(+), 4 deletions(-)
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
(clean)
~~~~~~~~

### After

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (j) A green update of the train of (b)

Exit code: 0

### Output

~~~~~~~~json
{
  "version": 1,
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-suite/real/devkit-deliver-Zp5aQn/.claude/worktrees/train-1",
  "result": "passed",
  "runs": 6
}
~~~~~~~~

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `55512071fda1c723510533bedc583673e6166ab8`
- Suite: `sh /var/tmp/devkit-suite/real/devkit-train-suite-i5Sj2P/suite.sh`
- Ran at: `ed4d0fea72f870dc1f7bcabc9c0334021a48dc0a`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `gamma` | #13 | `cc14ae1ac60b0bf851aadedff51fc313514e5b2f` | 2026-11-23T10:20:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `alpha` | #11 | `644a970edad9cb1ff59d894229af964644afe751` | held | not today |
| change | `beta` | #12 | `1fae0b214c591605b0d730473a580b45fbc7f50a` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | beta, gamma | `04b907b2dc55bd8959d92c9bee21dc89d608e12b` | failed |
| 2 | beta | `0b001ecb925a120d0188331f3a55b31f38211521` | failed |
| 3 | main | `806f7e93ff055639ac60859e6c5ff17328b1c1a2` | passed |
| 4 | gamma | `1f02014147ca88a04c390c56db03c87456a9abf5` | passed |
| 5 | gamma | `47025b3d7230dfdd99554e08705186a70da81007` | failed |
| 6 | gamma | `ed4d0fea72f870dc1f7bcabc9c0334021a48dc0a` | passed |

## Failure of `beta`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `beta` at `0b001ecb925a120d0188331f3a55b31f38211521`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap`

## Failure of run 5 after merging `main`

```text
the suite is red
```

### Failing tests

1 failing test in the run of `gamma` at `47025b3d7230dfdd99554e08705186a70da81007`.

#### 1. `plugins/x/hooks/x.test.mjs`

```text
test: beta clash
AssertionError: clash
    at x
```

### TAP files

- `openspec/trains/1/run-5__plugins.x.hooks.x.test.mjs.tap`
~~~~~~~~

### `openspec/trains/1/` on `train/1`

~~~~~~~~text
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
openspec/trains/1/run-5__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### `git log --stat -1 train/1`

~~~~~~~~text
commit c1a9e3b8de4a432742413d19b771b9b06b95ebd2
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 07:04:18 2026 -0300

    chore(train): record train 1 after merging main

 openspec/trains/1.md | 9 +++++----
 1 file changed, 5 insertions(+), 4 deletions(-)
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
(clean)
~~~~~~~~

### After

~~~~~~~~text
M .claude/worktrees/train-1
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## (k) The command a copy of devkit's own runner

Exit code: 0

### Output

~~~~~~~~json
{
  "version": 1,
  "base": "main",
  "skipped": [],
  "n": 1,
  "branch": "train/1",
  "worktree": "/var/tmp/devkit-suite/real/devkit-deliver-xGFlPA/.claude/worktrees/train-1",
  "result": "passed",
  "boarded": [
    {
      "kind": "change",
      "id": "alpha",
      "number": 11,
      "head": "71b8e47c60c7f565ceb212b5200fd6069f816e97",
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

### Record

~~~~~~~~markdown
<!-- devkit-train n=1 base=main result=passed -->
# Train 1

- Base: `main` at `468acc39e2d6cd5d12a01ab748e4ecb73dd2eeb2`
- Suite: `node scripts/test-suite.mjs`
- Ran at: `308ad4cfea385163d4b473ddf15be31a963e1332`
- Result: passed

## Boarded

| Order | Kind | Change | Pull request | Head | Boarded at |
| --- | --- | --- | --- | --- | --- |
| 1 | change | `alpha` | #11 | `71b8e47c60c7f565ceb212b5200fd6069f816e97` | 2026-11-23T10:00:00Z |

## Left

| Kind | Change | Pull request | Head | Why | Detail |
| --- | --- | --- | --- | --- | --- |
| change | `beta` | #12 | `9421b314b1e0b99c0575aae2b74b44428b7ca45d` | red | Failure of `beta`, below |

## Runs

| Run | Changes | Head | Result |
| --- | --- | --- | --- |
| 1 | alpha, beta | `9a0e9eda1f1d9c6c29a92005fb97ca1023230b4b` | failed |
| 2 | alpha | `cdaf0e361c31c2a7774e8bf6bf3e36f5bb50d0eb` | passed |
| 3 | alpha | `308ad4cfea385163d4b473ddf15be31a963e1332` | passed |

## Failure of `beta`

```text
start plugins/openspec/hooks/red.test.mjs
=== plugins/openspec/hooks/red.test.mjs
(node:3333720) MaxListenersExceededWarning: Possible EventEmitter memory leak detected. 11 end listeners added to [TestsStream]. MaxListeners is 10. Use emitter.setMaxListeners() to increase limit
(Use `node --trace-warnings ...` to show where the warning was created)
✖ beta clash (1.4715ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 82.000864

✖ failing tests:

test at plugins/openspec/hooks/red.test.mjs:4:1
✖ beta clash (1.4715ms)
  AssertionError [ERR_ASSERTION]: the clash of beta
      at TestContext.<anonymous> (file:///var/tmp/devkit-suite/real/devkit-train-scratch-sPuYqr/devkit-train-ifxWnp/train-1-run-1/plugins/openspec/hooks/red.test.mjs:4:33)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.start (node:internal/test_runner/test:1262:17)
      at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: false,
    expected: true,
    operator: '==',
    diff: 'simple'
  }
=== plugins/openspec/hooks/red.test.mjs: FAIL 0.1s
FAIL 0.1s plugins/openspec/hooks/red.test.mjs
suite: 1 files, 1 tests, 0 pass, 1 fail, 0.1s, concurrency 6
```

### Failing tests

1 failing test in the run of `alpha, beta` at `9a0e9eda1f1d9c6c29a92005fb97ca1023230b4b`.

#### 1. `plugins/openspec/hooks/red.test.mjs`

```text
test: beta clash
AssertionError [ERR_ASSERTION]: the clash of beta
    at TestContext.<anonymous> (file:///var/tmp/devkit-suite/real/devkit-train-scratch-sPuYqr/devkit-train-ifxWnp/train-1-run-1/plugins/openspec/hooks/red.test.mjs:4:33)
    at Test.runInAsyncScope (node:async_hooks:226:14)
    at Test.run (node:internal/test_runner/test:1402:25)
    at Test.start (node:internal/test_runner/test:1262:17)
    at startSubtestAfterBootstrap (node:internal/test_runner/harness:387:17)
```

### TAP files

- `openspec/trains/1/change-beta__plugins.openspec.hooks.red.test.mjs.tap`
~~~~~~~~

### `openspec/trains/1/` on `train/1`

~~~~~~~~text
openspec/trains/1/change-beta__plugins.openspec.hooks.red.test.mjs.tap
~~~~~~~~

### `git log --stat -1 train/1`

~~~~~~~~text
commit c507d20a9f7a8a16bbced96cbb30f58c1499018d
Author: devkit test <test@devkit.invalid>
Date:   Sat Dec 5 07:04:21 2026 -0300

    chore(train): record train 1

 openspec/trains/1.md                                                   | 86 ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
 openspec/trains/1/change-beta__plugins.openspec.hooks.red.test.mjs.tap | 30 ++++++++++++++++++++++++++++++
 2 files changed, 116 insertions(+)
~~~~~~~~

### `git status --porcelain` of the root, before

~~~~~~~~text
?? .claude/
~~~~~~~~

### After

~~~~~~~~text
?? .claude/
~~~~~~~~

### Scratch folder of the departure, after

~~~~~~~~text
(empty)
~~~~~~~~

## Defects

| # | Case | Defect |
| --- | --- | --- |
| none | (a) to (k) | no defect found |

Two readings that are not defects of this change:

- (i) and (j) show ` M .claude/worktrees/train-1` after the update and a clean root before it. The fixture's
  `commitOrigin` commits the main checkout with `git add -A`, so the train worktree is recorded there as a
  gitlink; the update's record commit then moves that worktree's head. The status "before" is read after
  `commitOrigin`.
- (d) replies with the landed `train-empty` text, which speaks of "the failing output" also when every
  change left held and no run happened. The message is the base's; this change does not edit it for this case.
