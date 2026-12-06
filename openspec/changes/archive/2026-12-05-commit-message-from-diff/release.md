# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## the commit agent writes the message from the staged diff

- **devkit-core**: `commit-and-pr` reads the whole staged list and the staged content before it
  writes a commit message, and every statement of the title or body about what changed is found in the
  staged diff: the change's `proposal.md` gives the why only, and the change id and the branch name
  give the title's scope only. A log under a `proof/` folder may be named without being described. A
  commit that stages only the change's own folder (its evidence, logs or plan) says so, is neither
  `feat` nor `fix` and claims no product change. A caller can hand a complete body between the lines
  `Commit body (from the caller):` and `End of commit body (from the caller).`, before the attribution
  block: it is committed byte for byte (`--cleanup=verbatim`), followed only by the attribution lines,
  and a missing label line or an empty body is refused with nothing committed. A why summary without
  those lines is motivation only. The `commit-message-guidelines` skill gains the section
  `Write from the staged diff`.
- **devkit-compozy**: the kit's `commit-and-pr` agent is regenerated from the core one.
