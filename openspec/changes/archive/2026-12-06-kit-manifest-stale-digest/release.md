# Release note

packs:
- devkit-compozy: patch

## the agents' check also holds the installed kit to its manifest

- **devkit-compozy**: `gen-agents.mjs --check`, when the repository holds `.compozy/`, also checks that
  every file `.compozy/kit-manifest.json` lists exists with its recorded digest, and that each installed
  agent equals its template and has a manifest entry; a missing or unreadable manifest is named too. It
  only reads: each difference is named with the file (and, for a stale digest, the recorded and the
  actual digest), and the repair `node plugins/compozy/kit/scripts/install-kit.mjs .` is printed. A root
  with no `.compozy/` is checked as before.
- Repository: `docs/compozy-kit.md` states what the check verifies and what repairs it; tests in
  `gen-agents.test.mjs`.
