Verdict: approved
Commit: 5bfefb9a22505967d9aea727ba63f79d9e6f65d3

## Spec review — test-map-documents-scanner

### Findings

In-scope specs: openspec/specs/test-suite/spec.md (no requirement names the scanner list; change declares skip_specs), openspec/changes/test-map-documents-scanner/requirements.md (AC-1..AC-3).

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1: scanners names test-map-documents.test.mjs, pin passes | covered (scripts/test-map.json, test-suite.test.mjs pin edited to six names in map order) |
| AC-2: pin red when entry dropped | covered by the deepEqual pin; mutation proof in proof/mutation.txt |
| AC-3: --own-files --direct selects the documents test | covered by proof/gate-direct.txt (not re-run here) |

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
