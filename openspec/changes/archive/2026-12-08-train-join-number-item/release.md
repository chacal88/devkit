# Release note

packs:
- devkit-openspec: patch

## the train's join states the number it gives in the record's header

- **devkit-openspec**: when a delivery train's join numbers a decision record whose header holds an
  item starting `- Number: none`, it now rewrites that item, continuation lines included, to
  `- Number: <NNNN>, given by the delivery train at the join of change <id>`, adding ` (train <n>)`
  when the join runs on a branch named `train/<n>`. Any other `Number:` form, and every record the
  join does not number, stays as it is. A record that already holds the item the join wrote gets its
  original item back before it is numbered again, and the train's `devkit-reviews` check accepts the
  item in the record the join numbered. The release step, a join of a head with no note and the
  branch's own check behave as before.
