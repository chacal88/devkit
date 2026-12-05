# Mutation proofs beside D-14: two guards of `copyTaps` with no row in its table

| test | file#function | edit | failing run | passing run |
| --- | --- | --- | --- | --- |
| `train-failure-record D-4 both taken: a file whose plain and hashed names are both in the folder is answered as not kept, both stay as they were and the next one is copied` | `train-loop.mjs#tapName` | the hashed name answered even when taken | `suite: 1 files, 1 tests, 0 pass, 1 fail, 0.3s, concurrency 6` | `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.2s, concurrency 6` |
| `train-failure-record D-4 partial: a copy that fails halfway leaves no file of its name, is answered as not kept and the next one is copied` | `train-loop.mjs#copyTaps` | the removal of what the failed copy left at its name removed | `suite: 1 files, 1 tests, 0 pass, 1 fail, 0.3s, concurrency 6` | `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.3s, concurrency 6` |
