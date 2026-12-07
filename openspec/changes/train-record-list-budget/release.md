# Release note

packs:
- devkit-openspec: patch

## a train record bounds its name lists over the whole record

- **devkit-openspec**: `/devkit train` now bounds the lists of a train record that name items one by one,
  the TAP files not kept and the reports not read, to 12,000 characters over the whole record, every
  leaver's lists together, on top of the 4,000 characters each list already had. A record of many red
  leavers no longer grows by 8,000 characters of names per leaver: once the budget is spent, a leaver's
  list says how many items it does not name, with `(the record's limit of 12000 characters)`, and every
  leaver keeps its failure section and its row. A record rewritten by `depart --update` counts the lists
  its kept sections already hold first. A record within both limits is written exactly as before.
