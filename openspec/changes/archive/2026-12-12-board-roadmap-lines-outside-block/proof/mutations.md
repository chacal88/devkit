{ 3.27 4.66 7.62 }

Task 1.6: green run, then the mutations of design.md as scratch edits of boardJsonOf (applied and restored by the tdd-implementer, the only agent the guard lets edit product code). Extracted lines only.

## Green
```
ℹ tests 148
ℹ pass 148
ℹ fail 0
suite: 1 files, 148 tests, 148 pass, 0 fail, 147.4s, concurrency 3
# exit 0
```

## M-1: the condition without `p.block === 'outside' &&`
```
suite: 1 files, 7 tests, 6 pass, 1 fail, 5.2s, concurrency 3
# exit 1
✖ outside lines L-4 the run's end line naming a ticked line's id adds no row: the line once, with its outside words (0.737625ms)
```

## M-2: the condition as `p.block === 'outside'` alone
```
✖ outside lines L-1 (en) boardJsonOf lists t, p and d2 of the plain world with their kinds and the words of their text rows (3.05275ms)
✖ outside lines L-1 (pt-BR) boardJsonOf lists t, p and d2 of the plain world with their kinds and the words of their text rows (0.461292ms)
✖ outside lines L-5 (en) status --board lists a ticked, an archived-unticked and a previous-script line with the words of status (36.091042ms)
✖ outside lines L-5 (pt-BR) status --board lists a ticked, an archived-unticked and a previous-script line with the words of status (20.424542ms)
suite: 1 files, 7 tests, 3 pass, 4 fail, 0.2s, concurrency 3
# exit 1
```

M-2 fails both L-1 tests, as the table expects, and also both L-5 tests, which the table does not name.
After M-2 the line was restored: the diff of roadmap-loop.mjs against HEAD is the one of task 1.5 (8 lines added, 1 changed). The comparison is against HEAD, since origin/main has moved past the plan base.
